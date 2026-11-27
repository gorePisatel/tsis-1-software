// Browser checks with Playwright: widths, language switching, contact form, keyboard, menu,
// reveal visibility, 404 and cross-browser smoke tests. Works against the local server or the
// deployed site.
//
//   npm run serve                       # in another terminal (local check)
//   PLAYWRIGHT_DIR=<node_modules with playwright> node tests/browser-checks.mjs
//   SITE_URL=https://<subdomain>/ PLAYWRIGHT_DIR=... node tests/browser-checks.mjs   # deployed check
//
// Writes tests/results/browser-<label>.json and prints one PASS/FAIL line per check.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS, PAGES } from "../src/templates.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(process.env.PLAYWRIGHT_DIR ?? process.cwd(), "noop.js"));
const pw = require("playwright");
const BASE = (process.env.SITE_URL ?? "http://127.0.0.1:8080/").replace(/\/?$/, "/");
const LABEL = process.env.RUN_LABEL ?? (BASE.includes("127.0.0.1") ? "local" : "deployed");
const SHOTS = process.env.SHOT_DIR;
const url = (lang, page) => `${BASE}${lang}/${page === "index" ? "" : `${page}.html`}`;

// InfinityFree's free plan answers the first request of a new browser with a JavaScript anti-bot
// page (aes.js, status 200, sets the cookie "__test") and only then serves the real page. Checks that
// look at status codes or headers must first pass that page, like a real visitor's browser does.
async function warmContext() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE);
  await page.waitForLoadState("networkidle");
  return { ctx, page };
}

const results = [];
async function check(id, name, fn) {
  const problems = [];
  const notes = [];
  try {
    await fn(problems, notes);
  } catch (e) {
    problems.push(`exception: ${e.message.split("\n")[0]}`);
  }
  results.push({ id, name, ok: problems.length === 0, problems, notes });
  console.log(`${problems.length ? "FAIL" : "PASS"}  ${id}  ${name}${notes.length ? `  (${notes.join("; ")})` : ""}`);
  for (const p of problems.slice(0, 8)) console.log(`        - ${p}`);
}

const browser = await pw.chromium.launch();
const newPage = (width, height = 900) => browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });

await check("T-08", "no horizontal scrolling at 360/390/768/1280/1440 px on every page", async (bad, notes) => {
  let n = 0;
  for (const width of [360, 390, 768, 1280, 1440]) {
    const page = await newPage(width);
    for (const l of LANGS) {
      for (const p of PAGES) {
        await page.goto(url(l, p));
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (over > 1) bad.push(`${l}/${p} at ${width}px overflows by ${over}px`);
        n++;
      }
    }
    await page.close();
  }
  notes.push(`${n} page loads`);
});

await check("T-09", "language switching keeps the page, sets lang, and the root remembers the choice", async (bad) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(url("kk", "projects"));
  await page.locator('.lang-switch a[data-lang="en"]').click();
  await page.waitForLoadState();
  if (!page.url().endsWith("/en/projects.html")) bad.push(`KK→EN on projects went to ${page.url()}`);
  if ((await page.getAttribute("html", "lang")) !== "en") bad.push("lang is not en after switching");
  await page.locator('.lang-switch a[data-lang="ru"]').click();
  await page.waitForLoadState();
  if (!page.url().endsWith("/ru/projects.html")) bad.push(`EN→RU on projects went to ${page.url()}`);
  await page.goto(BASE);
  await page.waitForURL(/\/ru\/$/, { timeout: 5000 }).catch(() => bad.push(`root did not redirect to remembered ru, at ${page.url()}`));
  await ctx.close();
  const fresh = await browser.newContext();
  const p2 = await fresh.newPage();
  await p2.goto(BASE);
  await p2.waitForTimeout(500);
  if ((await p2.locator(".choice").count()) !== 3) bad.push("first visit: chooser does not show 3 languages");
  await fresh.close();
});

await check("T-10", "contact form: localized errors and focus; valid input builds mailto to the KBTU address with subject and CRLF body", async (bad) => {
  const content = { kk: "Атыңызды енгізіңіз.", ru: "Пожалуйста, введите имя.", en: "Please enter your name." };
  for (const l of LANGS) {
    const page = await newPage(1280);
    await page.goto(url(l, "contact"));
    await page.locator("#contact-form button[type=submit]").click();
    const err = (await page.locator("#cf-name-error").textContent()).trim();
    if (err !== content[l]) bad.push(`${l}: empty name error is "${err}"`);
    const focused = await page.evaluate(() => document.activeElement?.id);
    if (focused !== "cf-name") bad.push(`${l}: focus on ${focused}, expected cf-name`);
    if ((await page.getAttribute("#cf-name", "aria-invalid")) !== "true") bad.push(`${l}: aria-invalid not set`);
    await page.fill("#cf-name", "A");
    await page.fill("#cf-message", "short");
    await page.locator("#contact-form button[type=submit]").click();
    if (!(await page.locator("#cf-message-error").textContent()).trim()) bad.push(`${l}: short message accepted`);
    // Valid input (with markup in it): the status message appears and nothing is rendered as HTML.
    // Headless browsers have no mail app, so the mailto navigation itself is not observable here.
    await page.fill("#cf-name", "Test Visitor");
    await page.fill("#cf-message", "Hello, this is a test message <b>bold?</b>");
    await page.locator("#contact-form button[type=submit]").click();
    await page.waitForTimeout(300);
    const status = (await page.locator("#cf-status").textContent()).trim();
    if (!status) bad.push(`${l}: no status message after valid submit`);
    const href = await page.getAttribute("#cf-mailto", "href");
    const subject = await page.getAttribute("#contact-form", "data-subject");
    if (!href?.startsWith("mailto:b_ualikhan@kbtu.kz?")) bad.push(`${l}: mailto target is ${href}`);
    else {
      const q = new URLSearchParams(href.split("?")[1].replace(/\+/g, "%2B"));
      if (q.get("subject") !== subject) bad.push(`${l}: subject is "${q.get("subject")}"`);
      if (q.get("body") !== "Hello, this is a test message <b>bold?</b>\r\n\r\n— Test Visitor") bad.push(`${l}: body is ${JSON.stringify(q.get("body"))}`);
    }
    if (!(await page.locator("#cf-fallback").isVisible())) bad.push(`${l}: fallback link not shown`);
    if (await page.locator("#contact-form b").count()) bad.push(`${l}: visitor markup rendered as HTML`);
    await page.close();
  }
});

await check("T-14", "keyboard: first Tab reaches the skip link, which moves focus to main; focus is visible", async (bad) => {
  for (const l of LANGS) {
    const page = await newPage(1280);
    await page.goto(url(l, "education"));
    await page.keyboard.press("Tab");
    const cls = await page.evaluate(() => document.activeElement?.className);
    if (cls !== "skip-link") bad.push(`${l}: first Tab focused "${cls}"`);
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    if (outline === "none") bad.push(`${l}: no visible focus outline on skip link`);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    if (!page.url().endsWith("#main")) bad.push(`${l}: skip link did not go to #main`);
    const active = await page.evaluate(() => document.activeElement?.id);
    if (active !== "main") bad.push(`${l}: focus is on "${active}" after the skip link, expected main`);
    await page.close();
  }
});

await check("T-15", "mobile menu: toggles nav and aria-expanded, closes on Escape, language selector always visible", async (bad) => {
  const page = await newPage(390);
  await page.goto(url("ru", "index"));
  const nav = page.locator("#site-nav");
  if (await nav.isVisible()) bad.push("nav visible before opening the menu");
  if (!(await page.locator(".lang-switch").isVisible())) bad.push("language selector hidden on mobile");
  await page.locator(".menu-button").click();
  if (!(await nav.isVisible())) bad.push("nav not visible after opening the menu");
  if ((await page.getAttribute(".menu-button", "aria-expanded")) !== "true") bad.push("aria-expanded not true");
  await page.keyboard.press("Escape");
  if (await nav.isVisible()) bad.push("Escape did not close the menu");
  if ((await page.evaluate(() => document.activeElement?.className)) !== "menu-button") bad.push("focus not returned to the menu button");
  await page.locator(".menu-button").click();
  await page.locator("#site-nav a", { hasText: "Проекты" }).click();
  await page.waitForLoadState();
  if (!page.url().endsWith("/ru/projects.html")) bad.push(`menu link went to ${page.url()}`);
  await page.close();
});

await check("T-16", "all content is visible without scrolling events (full-page capture, print, reduced motion)", async (bad) => {
  for (const motion of ["no-preference", "reduce"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 700 }, reducedMotion: motion });
    for (const l of LANGS) {
      for (const p of PAGES) {
        await page.goto(url(l, p));
        await page.waitForTimeout(900); // longer than the 0.5 s + 0.18 s entrance animation; no scrolling
        const hidden = await page.evaluate(() =>
          [...document.querySelectorAll(".reveal")].filter((el) => getComputedStyle(el).opacity === "0").length
        );
        if (hidden) bad.push(`${motion}: ${l}/${p} has ${hidden} invisible blocks below the fold`);
      }
    }
    await page.close();
  }
  const page = await newPage(390);
  await page.emulateMedia({ media: "print" });
  await page.goto(url("en", "about"));
  const hiddenPrint = await page.evaluate(() =>
    [...document.querySelectorAll(".reveal")].filter((el) => getComputedStyle(el).opacity === "0").length
  );
  if (hiddenPrint) bad.push(`print: ${hiddenPrint} invisible blocks`);
  await page.close();
});

await check("T-17", "error handling: unknown page shows the trilingual 404 with links to every home page", async (bad, notes) => {
  const { ctx, page } = await warmContext();
  const missing = `${BASE}this-page-does-not-exist-${Date.now()}.html`;
  const resp = await page.request.get(missing);
  let html = await resp.text();
  if (BASE.includes("127.0.0.1")) {
    // python http.server ignores .htaccess, so check the 404 page directly and note the limitation.
    notes.push(`local server returned ${resp.status()}; .htaccess ErrorDocument is checked on the deployed site`);
    html = await (await page.request.get(`${BASE}404.html`)).text();
  } else {
    if (resp.status() !== 404) bad.push(`deployed site returned ${resp.status()} for a missing page`);
    notes.push(`deployed: ${resp.status()} for a missing page`);
  }
  for (const l of LANGS) if (!html.includes(`href="/${l}/"`)) bad.push(`404 page lacks link to /${l}/`);
  await ctx.close();
});

await check("T-18", "pages render Kazakh and Cyrillic text correctly (no replacement characters, UTF-8 served)", async (bad, notes) => {
  const { ctx, page } = await warmContext();
  for (const l of ["kk", "ru"]) {
    const resp = await page.request.get(url(l, "index"));
    const ctype = resp.headers()["content-type"] || "";
    await page.goto(url(l, "index"));
    const text = await page.evaluate(() => document.body.innerText);
    if (text.includes("\uFFFD") || /Ã|Ð|Ñ/.test(text)) bad.push(`${l}: mojibake in rendered text`);
    if (l === "kk" && !/[әғқңөұүі]/.test(text)) bad.push("kk: Kazakh letters not rendered");
    if (!BASE.includes("127.0.0.1")) {
      if (!/utf-8/i.test(ctype)) bad.push(`${l}: Content-Type "${ctype}" without UTF-8`);
      notes.push(`${l}: ${ctype}`);
    }
  }
  await ctx.close();
});

await check("T-24", "deployed site: HTTPS, every page and asset 200, security headers, cookies set by the host", async (bad, notes) => {
  if (BASE.includes("127.0.0.1")) {
    notes.push("Not run locally (needs the deployed site)");
    return;
  }
  if (!BASE.startsWith("https://")) bad.push(`base URL is not HTTPS: ${BASE}`);
  const { ctx, page } = await warmContext();
  const paths = ["", "404.html", "assets/style.css", "assets/main.js", "assets/favicon.svg", ...LANGS.flatMap((l) => PAGES.map((p) => `${l}/${p === "index" ? "" : `${p}.html`}`))];
  for (const p of paths) {
    const r = await page.request.get(BASE + p);
    if (r.status() !== 200) bad.push(`${p || "/"}: HTTP ${r.status()}`);
    if (p.endsWith(".html") || p.endsWith("/") || p === "") {
      const h = r.headers();
      for (const k of ["content-security-policy", "x-content-type-options", "x-frame-options", "referrer-policy"]) if (!h[k]) bad.push(`${p || "/"}: no ${k}`);
    }
  }
  notes.push(`${paths.length} URLs`);
  notes.push(`cookies after visit: ${(await ctx.cookies()).map((c) => c.name).join(", ") || "none"}`);
  await ctx.close();
});

await browser.close();

await check("T-19", "cross-browser smoke test: home, language switch and form errors in Firefox and WebKit", async (bad, notes) => {
  for (const name of ["firefox", "webkit"]) {
    let b;
    try {
      b = await pw[name].launch();
    } catch {
      notes.push(`${name}: Not run (browser not installed)`);
      continue;
    }
    const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(url("en", "index"));
    if ((await page.locator("h1").textContent()).trim() !== "Ualikhan Bisenev") bad.push(`${name}: wrong h1`);
    await page.locator('.lang-switch a[data-lang="kk"]').click();
    await page.waitForLoadState();
    if (!page.url().endsWith("/kk/")) bad.push(`${name}: language switch went to ${page.url()}`);
    await page.goto(url("en", "contact"));
    await page.locator("#contact-form button[type=submit]").click();
    if ((await page.locator("#cf-name-error").textContent()).trim() !== "Please enter your name.") bad.push(`${name}: form error missing`);
    notes.push(`${name} ${b.version()}`);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}-contact.png`) });
    await b.close();
  }
});

if (SHOTS) {
  const b = await pw.chromium.launch();
  for (const [l, p, w, file] of [
    ["en", "index", 1280, "en-index-1280.png"],
    ["kk", "index", 390, "kk-index-390.png"],
    ["ru", "projects", 1280, "ru-projects-1280.png"],
    ["kk", "education", 390, "kk-education-390.png"],
    ["en", "about", 1280, "en-about-1280.png"],
    ["ru", "contact", 1280, "ru-contact-1280.png"],
  ]) {
    const page = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(url(l, p));
    if (p === "contact") await page.locator("#contact-form button[type=submit]").click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: join(SHOTS, file), fullPage: true });
    await page.close();
  }
  await b.close();
}

mkdirSync(join(here, "results"), { recursive: true });
writeFileSync(join(here, "results", `browser-${LABEL}.json`), JSON.stringify({ base: BASE, date: new Date().toISOString(), results }, null, 1));
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} browser checks passed (${BASE})`);
process.exit(failed ? 1 : 0);
