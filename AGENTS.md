# AGENTS.md

Instructions for AI coding agents (and people) working on this repository.

## Scope

Static, trilingual (Kazakh, Russian, English) personal website of Ualikhan Bisenev for TSIS #01
(AI-driven Software Engineering, KBTU, Fall 2026). Hosted on InfinityFree (free plan, free subdomain).
No backend, no database, no login, no analytics, no cookies.

## Repository map

| Path | Purpose |
|---|---|
| `src/content/{en,ru,kk}.json` | All visible text, page titles and meta descriptions. Same keys in every file |
| `src/templates.mjs` | `layout()` and the five page renderers. No text literals except language-neutral symbols |
| `src/assets/` | `style.css`, `main.js` (language memory, menu, form validation, reveal animation), `favicon.svg` |
| `src/.htaccess` | Apache settings for InfinityFree (UTF-8, 404, security headers) |
| `build.mjs` | Generates `dist/` from content + templates + assets. Node.js only, no dependencies |
| `tests/check-site.mjs` | Static checks on `dist/` (`npm test`) |
| `tests/browser-checks.mjs` | Playwright checks: widths, language switching, form, keyboard (`npm run test:browser`) |
| `docs/` | Requirements, privacy review, design, diagrams, traceability, AI workflow |

## Commands

```bash
npm run build          # writes dist/
npm test               # build + static checks
npm run test:browser   # needs Playwright available (PLAYWRIGHT_DIR=<node_modules with playwright>)
npm run serve          # serves dist/ on http://127.0.0.1:8080 (python3 -m http.server)
```

## Conventions

- Never put visible text in templates or JS: add a key to all three content files.
- Every page must keep: `lang`, `<meta charset="utf-8">`, a unique `<title>`, a meta description,
  the skip link, `<main id="main">`, the language selector and `aria-current` on the active nav link.
- Never insert user input with `innerHTML`; use `textContent`.
- No external requests (fonts, CDNs, analytics). No new npm dependencies without approval.
- Plain, truthful wording. Do not add achievements, roles, dates or numbers the owner has not confirmed.

## Privacy rules (hard)

Never publish: phone numbers, home address, grades, documents, the high-school name, the personal Gmail
address, passwords or hosting credentials. Test T-11 enforces part of this.

## Acceptance criteria

AC-01 … AC-10 in `docs/requirements.md`. `docs/traceability.md` maps each one to a test.
A change is done when `npm test` and `npm run test:browser` pass and the owner has reviewed the text.
