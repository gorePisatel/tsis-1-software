// Renders docs/diagrams/*.mmd (Mermaid 10.9.1 from jsDelivr, build time only) and wireframes.html to docs/img/*.png.
// Usage: PLAYWRIGHT_DIR=<node_modules with playwright> node tools/render-diagrams.mjs
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(process.env.PLAYWRIGHT_DIR, "noop.js"));
const { chromium } = require("playwright");
const b = await chromium.launch();
for (const f of readdirSync(join(root, "docs", "diagrams")).filter((f) => f.endsWith(".mmd"))) {
  const src = readFileSync(join(root, "docs", "diagrams", f), "utf8");
  const page = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff"><div id="d" class="mermaid" style="display:inline-block;padding:16px">${src.replace(/</g, "&lt;")}</div>
  <script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script>
  <script>mermaid.initialize({ startOnLoad: true, theme: "neutral", fontFamily: "Arial", themeVariables: { fontSize: "20px" }, flowchart: { useMaxWidth: false }, sequence: { useMaxWidth: false } });</script>`);
  await page.waitForSelector("#d svg", { timeout: 20000 });
  await page.locator("#d").screenshot({ path: join(root, "docs", "img", f.replace(".mmd", ".png")) });
  console.log("rendered", f);
  await page.close();
}
const wf = await b.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
await wf.goto(pathToFileURL(join(root, "docs", "diagrams", "wireframes.html")).href);
await wf.locator("#w").screenshot({ path: join(root, "docs", "img", "wireframes.png") });
console.log("rendered wireframes.html");
await b.close();
