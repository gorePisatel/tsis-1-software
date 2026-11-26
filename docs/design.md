# T3 — Software design

## 1. Sitemap

Source: `diagrams/sitemap.mmd`. The root `/` is a language chooser. Each language has the same five
pages: `index.html` (Home), `education.html`, `projects.html`, `about.html`, `contact.html`. One
trilingual `404.html` serves unknown URLs.

## 2. Wireframes

Source: `diagrams/wireframes.html` (desktop 1280 px and mobile 390 px). The header holds the
monogram, the five navigation links and the KK/RU/EN selector. On mobile the navigation folds into a
menu button, but the language selector stays visible.

## 3. UML

- **Sequence diagram** — `diagrams/sequence-language-switch.mmd`: first visit, remembered choice and
  switching the language on an inner page.
- **Component diagram** — `diagrams/component-build.mmd`: content files + templates + assets → build
  script → `dist/` → tests and upload to InfinityFree.

## 4. Architecture

| Concern | Approach |
|---|---|
| Page structure | One shared `layout()` (head, header, nav, language selector, footer) and one renderer per page in `src/templates.mjs` |
| Content | All visible text, titles and meta descriptions in `src/content/{kk,ru,en}.json`, same keys in each |
| Build | `node build.mjs` writes plain HTML into `dist/`; no runtime framework, no npm dependencies |
| Navigation | Top navigation on every page; `aria-current="page"` marks the current page |
| Language switching | Each language has its own folder; the selector links to the same file name in the other folder; `main.js` stores the choice in `localStorage` |
| Storage | No database. Only the key `lang` in `localStorage` |
| Contact | `mailto:` form validated in the browser; messages come from the page's own language file |
| Hosting | InfinityFree Apache; `.htaccess` sets UTF-8, the 404 page and security headers |

## 5. Design decisions and trade-offs

**D1 — Separate pre-built pages per language instead of client-side translation.**
Chosen: `build.mjs` writes `/kk/`, `/ru/`, `/en/` copies of every page.
+ Each page has the right `lang`, title and description without JavaScript; works for search engines and screen readers; nothing flashes in the wrong language.
− Three copies of the HTML must be rebuilt after every change (solved by the build script); the folder is larger (still far under 1 MB).

**D2 — Hand-written CSS and no CSS framework.**
Chosen: one `style.css` with CSS custom properties.
+ No external requests (NFR-04, NFR-06), no licence to track, small size, full control of focus and contrast.
− More CSS to write than with Bootstrap or Tailwind; no ready-made components.

**D3 — No authentication.**
Authentication is optional in the brief, and the site has no private content to protect.
+ No cosmetic login page (which the brief says earns no credit) and no password storage to secure.
− Private photos cannot be shown; none are planned.

**D4 — `mailto:` contact form instead of a PHP mail script.**
+ InfinityFree's free plan is documented as not supporting PHP `mail()` (to be re-checked in its knowledge base before launch), so a server form would likely fail; the `mailto:` form stores no visitor data.
− It needs an e-mail app on the visitor's device; the e-mail address and Telegram are shown as a fallback.

## 6. Reuse and licences

| Component | Where | Licence |
|---|---|---|
| Own code and CSS | whole site | MIT (`LICENSE`) |
| Text content | `src/content/*.json` | © Ualikhan Bisenev, all rights reserved |
| Node.js | build and tests only, not shipped | MIT |
| Playwright | browser tests only, not shipped | Apache-2.0 |
| Third-party fonts, icons, images, CSS/JS libraries | none | — |
