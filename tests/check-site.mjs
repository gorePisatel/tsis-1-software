// Static checks on the built site (dist/). No dependencies. Run with `npm test`.
// Each check has a stable ID that docs/traceability.md refers to.
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS, PAGES } from "../src/templates.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const content = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(readFileSync(join(root, "src", "content", `${l}.json`), "utf8"))])
);
const pagePaths = LANGS.flatMap((l) => PAGES.map((p) => `${l}/${p}.html`));
const read = (rel) => readFileSync(join(dist, rel), "utf8");

const results = [];
function check(id, name, fn) {
  const problems = [];
  try {
    fn(problems);
  } catch (e) {
    problems.push(`exception: ${e.message}`);
  }
  results.push({ id, name, ok: problems.length === 0, problems });
}

check("T-01", "every page exists in all three languages, plus root and 404", (bad) => {
  for (const rel of [...pagePaths, "index.html", "404.html", ".htaccess", "assets/style.css", "assets/main.js"]) {
    if (!existsSync(join(dist, rel))) bad.push(`missing ${rel}`);
  }
});

check("T-02", "lang attribute, UTF-8 and viewport on every page", (bad) => {
  for (const rel of pagePaths) {
    const html = read(rel);
    const lang = rel.split("/")[0];
    if (!html.includes(`<html lang="${lang}">`)) bad.push(`${rel}: lang is not "${lang}"`);
    if (!/<meta charset="utf-8">/i.test(html)) bad.push(`${rel}: no UTF-8 meta`);
    if (!html.includes('name="viewport"')) bad.push(`${rel}: no viewport meta`);
  }
});

function shape(value, path = "") {
  if (Array.isArray(value)) return [`${path}[${value.length}]`, ...value.flatMap((v, i) => shape(v, `${path}[${i}]`))];
  if (value && typeof value === "object") return Object.keys(value).sort().flatMap((k) => shape(value[k], `${path}.${k}`));
  return [path];
}
function strings(value, path = "", out = []) {
  if (typeof value === "string") out.push([path, value]);
  else if (value && typeof value === "object") for (const k of Object.keys(value)) strings(value[k], `${path}.${k}`, out);
  return out;
}
// Strings that are legitimately the same in every language (names, URLs, technologies).
const SAME_OK = /^\.pages\.projects\.items\.\d+\.(name|url|stack)$|^\.site\.sourceLink$|telegramLabel$|githubLabel$|^\.langName$|^\.lang$|^\.ogLocale$/;

check("T-03", "content files have the same keys, no empty and no untranslated strings; Kazakh letters present", (bad) => {
  const ref = shape(content.en).join("\n");
  for (const l of ["kk", "ru"]) {
    if (shape(content[l]).join("\n") !== ref) bad.push(`${l}.json structure differs from en.json`);
  }
  const en = Object.fromEntries(strings(content.en));
  for (const l of LANGS) {
    for (const [path, value] of strings(content[l])) {
      if (!value.trim()) bad.push(`${l}${path} is empty`);
      if (l !== "en" && value === en[path] && !SAME_OK.test(path) && /[A-Za-z]{4}/.test(value)) {
        bad.push(`${l}${path} is identical to English: "${value}"`);
      }
    }
  }
  for (const l of LANGS) {
    if (content[l].pages.education.subjects.length < 4) bad.push(`${l}.json: fewer than 4 subjects (AC-05)`);
  }
  const kkText = strings(content.kk).map(([, v]) => v).join(" ");
  if (!/[әғқңөұүі]/.test(kkText)) bad.push("kk.json contains no Kazakh-specific letters");
});

check("T-04", "unique non-empty <title> and a meta description on every page", (bad) => {
  for (const l of LANGS) {
    const titles = new Set();
    for (const p of PAGES) {
      const html = read(`${l}/${p}.html`);
      const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
      if (!title.trim()) bad.push(`${l}/${p}: empty title`);
      if (titles.has(title)) bad.push(`${l}/${p}: duplicate title "${title}"`);
      titles.add(title);
      if (!/<meta name="description" content="[^"]{30,}">/.test(html)) bad.push(`${l}/${p}: missing meta description`);
    }
  }
});

function hrefs(html) {
  return [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
}
check("T-05", "every internal link and asset resolves; every #anchor exists", (bad) => {
  for (const rel of [...pagePaths, "index.html", "404.html"]) {
    const html = read(rel);
    for (const h of hrefs(html)) {
      if (/^(https?:|mailto:)/.test(h)) continue;
      const [pathPart, anchor] = h.split("#");
      let target = !pathPart ? rel : pathPart.startsWith("/") ? normalize(pathPart.slice(1) || ".") : normalize(join(dirname(rel), pathPart));
      if (target.endsWith("/") || target === "." || existsSync(join(dist, target)) && statSync(join(dist, target)).isDirectory()) {
        target = join(target, "index.html");
      }
      if (!existsSync(join(dist, target))) {
        bad.push(`${rel}: broken link ${h}`);
        continue;
      }
      if (anchor && !read(target).includes(`id="${anchor}"`)) bad.push(`${rel}: missing anchor ${h}`);
    }
  }
  // AC-04: every project card links to a public GitHub repository URL (reachability: T-21 on the deployed site).
  for (const l of LANGS) {
    for (const item of content[l].pages.projects.items) {
      if (!/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(item.url)) bad.push(`${l}: bad project URL ${item.url}`);
      if (!read(`${l}/projects.html`).includes(`href="${item.url}"`)) bad.push(`${l}: project link ${item.url} not rendered`);
    }
  }
});

check("T-06", "the language selector on every page points to the same page in each language", (bad) => {
  for (const l of LANGS) {
    for (const p of PAGES) {
      const html = read(`${l}/${p}.html`);
      const nav = (html.match(/<nav class="lang-switch"[\s\S]*?<\/nav>/) || [""])[0];
      for (const other of LANGS) {
        const expected = `href="../${other}/${p === "index" ? "" : `${p}.html`}"`;
        if (!nav.includes(expected)) bad.push(`${l}/${p}: selector lacks ${expected}`);
      }
      if ((nav.match(/aria-current="true"/g) || []).length !== 1) bad.push(`${l}/${p}: current language not marked once`);
    }
  }
});

check("T-07", "accessibility structure: skip link, one h1, main landmark, labelled nav, aria-current, alt, labels", (bad) => {
  for (const rel of pagePaths) {
    const html = read(rel);
    const body = html.slice(html.indexOf("<body"));
    const firstLink = body.match(/<a [^>]*>/)?.[0] || "";
    if (!firstLink.includes('class="skip-link"') || !firstLink.includes('href="#main"')) bad.push(`${rel}: first link is not the skip link`);
    if ((html.match(/<h1[\s>]/g) || []).length !== 1) bad.push(`${rel}: not exactly one h1`);
    if (!html.includes('<main id="main"')) bad.push(`${rel}: no <main id="main">`);
    if (!/<nav id="site-nav"[^>]*aria-label="[^"]+"/.test(html)) bad.push(`${rel}: nav without aria-label`);
    if ((html.match(/aria-current="page"/g) || []).length !== 1) bad.push(`${rel}: aria-current="page" not exactly once`);
    for (const img of html.match(/<img\b[^>]*>/g) || []) if (!/\salt="/.test(img)) bad.push(`${rel}: <img> without alt`);
    for (const m of html.matchAll(/<(?:input|textarea)\b[^>]*id="([^"]+)"/g)) {
      if (!html.includes(`<label for="${m[1]}">`)) bad.push(`${rel}: field #${m[1]} has no label`);
    }
  }
});

// R-01: terms that must never be published (e.g. the school name) live in the git-ignored file
// .private-terms (one per line) or in PRIVATE_TERMS (comma-separated). Missing input fails the check.
function privateTerms() {
  const file = join(root, ".private-terms");
  const raw = process.env.PRIVATE_TERMS ?? (existsSync(file) ? readFileSync(file, "utf8") : "");
  return raw.split(/[\n,]/).map((x) => x.trim().toLowerCase()).filter(Boolean);
}

check("T-11", "privacy: no phone numbers, personal Gmail, school name, trackers or external scripts/styles/fonts", (bad) => {
  const terms = privateTerms();
  if (!terms.length) bad.push("no private terms given (.private-terms or PRIVATE_TERMS) — check cannot run");
  const files = [...pagePaths, "index.html", "404.html", "assets/main.js", "assets/style.css"];
  for (const rel of files) {
    const text = read(rel);
    if (/\+?7[\s(-]*7\d{2}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}|\b8\s?\(?7\d{2}/.test(text)) bad.push(`${rel}: looks like a phone number`);
    if (/gmail\.com/i.test(text)) bad.push(`${rel}: Gmail address published`);
    for (const term of terms) if (text.toLowerCase().includes(term)) bad.push(`${rel}: private term #${terms.indexOf(term) + 1} published`);
    if (/google-analytics|gtag\(|googletagmanager|yandex\.ru\/metrika|document\.cookie/i.test(text)) bad.push(`${rel}: tracker or cookie code`);
    if (/<(script|link)[^>]+(src|href)="(https?:)?\/\/(?!github\.com|t\.me)/i.test(text)) bad.push(`${rel}: external script or stylesheet`);
    if (/@import\s+url\(|fonts\.googleapis/i.test(text)) bad.push(`${rel}: external font`);
  }
  for (const l of LANGS) {
    if (!read(`${l}/contact.html`).includes('id="privacy"')) bad.push(`${l}/contact.html: no privacy statement`);
  }
});

check("T-12", "error handling and budget: 404 page configured, every page under 100 KB with its assets", (bad) => {
  const ht = read(".htaccess");
  if (!ht.includes("ErrorDocument 404 /404.html")) bad.push(".htaccess: no ErrorDocument 404");
  if (!/AddDefaultCharset UTF-8/.test(ht)) bad.push(".htaccess: no UTF-8 default charset");
  const nf = read("404.html");
  for (const l of LANGS) if (!nf.includes(`href="/${l}/"`)) bad.push(`404.html: no link to /${l}/`);
  const assets = ["assets/style.css", "assets/main.js", "assets/favicon.svg"].reduce((s, a) => s + statSync(join(dist, a)).size, 0);
  for (const rel of pagePaths) {
    const total = statSync(join(dist, rel)).size + assets;
    if (total > 100 * 1024) bad.push(`${rel}: ${total} bytes with assets`);
  }
});

check("T-13", "no unsafe sinks or placeholders: no innerHTML/eval in JS, no lorem/TODO in pages", (bad) => {
  const js = read("assets/main.js");
  if (/innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function/.test(js)) bad.push("main.js uses an HTML/JS injection sink");
  for (const rel of [...pagePaths, "index.html"]) {
    if (/lorem ipsum|TODO|FIXME|placeholder text|\[your/i.test(read(rel))) bad.push(`${rel}: placeholder text`);
  }
});

let failed = 0;
for (const r of results) {
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.id}  ${r.name}`);
  for (const p of r.problems.slice(0, 8)) console.log(`        - ${p}`);
  if (!r.ok) failed++;
}
console.log(`\n${results.length - failed}/${results.length} static checks passed`);
process.exit(failed ? 1 : 0);
