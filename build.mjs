// Generates dist/ from src/content/*.json, src/templates.mjs and src/assets/. No dependencies.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS, PAGES, RENDERERS, layout, render404, renderRoot } from "./src/templates.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, "dist");
const all = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(readFileSync(join(root, "src", "content", `${l}.json`), "utf8"))])
);

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
cpSync(join(root, "src", "assets"), join(dist, "assets"), { recursive: true });
cpSync(join(root, "src", ".htaccess"), join(dist, ".htaccess"));

let count = 0;
for (const lang of LANGS) {
  mkdirSync(join(dist, lang));
  for (const page of PAGES) {
    const html = layout(all[lang], page, RENDERERS[page](all[lang]));
    writeFileSync(join(dist, lang, `${page}.html`), html);
    count++;
  }
}
writeFileSync(join(dist, "index.html"), renderRoot(all));
writeFileSync(join(dist, "404.html"), render404(all));
console.log(`built ${count + 2} pages into dist/`);
