// Compares every file of the local build (dist/) with the copy served by the deployed site.
// Usage: SITE_URL=https://<subdomain>/ PLAYWRIGHT_DIR=<node_modules with playwright> node tools/compare-deployed.mjs
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const BASE = process.env.SITE_URL.replace(/\/?$/, "/");
const { chromium } = createRequire(join(process.env.PLAYWRIGHT_DIR, "noop.js"))("playwright");
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(dist).map((f) => relative(dist, f)).filter((f) => f !== ".htaccess").sort();
const sha = (b) => createHash("sha256").update(b).digest("hex").slice(0, 12);
const b = await chromium.launch();
const ctx = await b.newContext();
const page = await ctx.newPage();
await page.goto(BASE);
await page.waitForLoadState("networkidle"); // pass the host's anti-bot page
let same = 0;
for (const f of files) {
  const local = readFileSync(join(dist, f));
  const r = await page.request.get(BASE + f);
  const remote = Buffer.from(await r.body());
  const ok = r.status() === 200 && Buffer.compare(local, remote) === 0;
  if (ok) same++;
  console.log(`${ok ? "SAME" : "DIFF"}  ${f.padEnd(22)} local ${sha(local)}  deployed ${sha(remote)} (HTTP ${r.status()})`);
}
console.log(`\n${same}/${files.length} files identical (.htaccess is not served by Apache and is excluded)`);
await b.close();
process.exit(same === files.length ? 0 : 1);
