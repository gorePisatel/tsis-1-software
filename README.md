# Ualikhan Bisenev — personal website (TSIS #01)

Trilingual (Қазақша / Русский / English) static personal website, built through a documented
AI-assisted ("vibe-coding") workflow with Claude Code and hosted on InfinityFree.

## Run locally

Requires Node.js 18+ and Python 3 (for the local server only).

```bash
npm run build     # generate dist/
npm test          # build + static checks
npm run serve     # open http://127.0.0.1:8080/
```

## Deploy to InfinityFree

1. Run `npm test` — it must pass.
2. In the InfinityFree client area: Hosting Accounts → Manage → File Manager → open `htdocs/`.
3. Delete InfinityFree's default `index2.html` if present, then upload **the contents** of `dist/`
   (`index.html`, `404.html`, `.htaccess`, `assets/`, `en/`, `ru/`, `kk/`). Do not upload `dist/` itself as a folder.
4. Issue the free SSL certificate for the subdomain (SSL Certificates), wait until it is active,
   then open the site with `https://`.
5. Run `npm run test:browser` with `SITE_URL=https://<subdomain>/` to check the hosted copy.

## Structure

See `AGENTS.md` for the repository map and rules, and `docs/` for requirements, design and tests.

## Licence

Code: MIT (see `LICENSE`). Text content: © Ualikhan Bisenev, all rights reserved.
