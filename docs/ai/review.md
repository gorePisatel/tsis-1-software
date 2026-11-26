# E5 — Agentic code review (TSIS #01, Task #07)

Tool: Claude Code sub-agent (general-purpose), model Claude Opus 5.5, 2026-11-26 12:57–13:00.
Reviewed commit: `3c48b73`. The reviewer was read-only (no edits, no network, no state-changing git).

## Prompt (exact)

> You are reviewing a small static personal website for a university assignment (TSIS #01). READ-ONLY review: do not edit, create or delete any file, do not run git commands that change state, do not install anything, do not access the network.
>
> Repository: /Users/ualihanbisenev/Desktop/Work_in_progress/проекты/software/tsis-01-personal-site (commit 3c48b73).
>
> Context you must use:
> - Requirements with IDs FR-01..FR-11, NFR-01..NFR-08, AC-01..AC-10: docs/requirements.md
> - Privacy rules: docs/privacy-ethics.md ; design and decisions D1–D4: docs/design.md ; agent rules: AGENTS.md
> - Code: build.mjs, src/templates.mjs, src/assets/main.js, src/assets/style.css, src/.htaccess, src/content/{en,ru,kk}.json
> - Tests: tests/check-site.mjs (static), tests/browser-checks.mjs (Playwright). You may run `node build.mjs` and `node tests/check-site.mjs` from the repo root (they only write to dist/). Do not run the browser tests.
> - Constraints: hosting is InfinityFree free plan (Apache, static files, .htaccess); no backend, no dependencies, no external requests; text content must stay truthful (do not suggest adding achievements or facts).
> - Known issue already tracked as D-01: elements with class "reveal" stay at opacity 0 until scrolled into view (fails test T-16). You may comment on it but it is not a new finding.
>
> Review the code against: (1) the requirements and acceptance criteria, (2) security (XSS/injection, headers/CSP correctness, secrets, privacy leaks), (3) accessibility (WCAG 2.2 AA: semantics, keyboard, focus, contrast, language markup, forms), (4) maintainability (separation of content and presentation, duplication, test quality — e.g. tests that cannot fail or check the wrong thing).
>
> Verify each finding yourself by reading the exact code (and running the static build/tests if useful) before reporting it. Do not report style nits.
>
> Output format — a numbered list of findings, most important first, max 12. For each: ID (R-01, R-02, ...), severity (high/medium/low), category, file:line, what is wrong and the concrete evidence, a specific suggested fix, confidence (confirmed / plausible). End with one line: overall verdict.

## Response (complete; one quoted personal term replaced by `[school name]`)

The reviewer ran `node build.mjs` (17 pages) and `node tests/check-site.mjs` (10/10 passed) and checked
contrast with a WCAG luminance script. Findings:

1. **R-01 high, security (privacy leak)** — `tests/check-site.mjs:147`. The test meant to keep the high-school name off the site contains the name itself in a committed file: `if (/[school name]|.../i.test(text))`. The footer "Source code" link points at the GitHub account, so pushing the repo would publish it. The first and third alternatives are also duplicates. *Fix:* remove the literal; keep a hash, or read the terms from a git-ignored file or env var and fail if missing; if already pushed, rewrite history before the repo goes public. *Confirmed.*
2. **R-02 medium, security/requirements** — `src/content/en.json:170-176`, `docs/privacy-ethics.md:51`. `privacy-ethics.md` says possible ad injection is "stated in the privacy statement" but it is not. InfinityFree free accounts are known to serve a JavaScript anti-bot check that sets a `__test` cookie, which would contradict "This site sets no cookies and uses no third-party scripts" and NFR-04, and break `curl`/Playwright on the deployed site. *Fix:* check DevTools after deployment and reword truthfully in all three languages. *Confirmed for the document mismatch; plausible for the cookie.*
3. **R-03 medium, accessibility (WCAG 1.4.11)** — `style.css:7,144`. Input borders use `--line`: 1.36:1 on the light background, 1.42:1 on white panels, 1.51:1 in dark mode; 3:1 is required. *Fix:* `--field-border` light `#857f73`, dark `#6b7785`. *Confirmed.*
4. **R-04 medium, accessibility (WCAG 2.4.11)** — `style.css:70-75,186-188`. Sticky header without `scroll-padding-top`; focused content can end up under it; on mobile the open menu covers much of the viewport. *Fix:* `html { scroll-padding-top: 5rem }`; on mobile make the header static or close the menu on link activation and Escape. *Plausible.*
5. **R-05 medium, maintainability (tests that cannot fail)** — `browser-checks.mjs:95-103`, `check-site.mjs:95`. T-10's `#cf-status b` assertion can never be true; AC-06's mailto target and body are never checked; T-05 skips all external links, so AC-04's GitHub links are not covered. *Fix:* expose the built mailto in a fallback link and assert it; check project URLs. *Confirmed.*
6. **R-06 medium, maintainability** — `browser-checks.mjs:108-119`. T-14 says "moves focus to main" but only checks the URL hash. *Fix:* assert `document.activeElement.id === "main"`. *Confirmed.*
7. **R-07 medium, maintainability** — `check-site.mjs:54,92,125`. `SAME_OK` exempts every key ending in `.name`, so an untranslated subject name would pass; "≥4 subjects" is never asserted; `404.html` links are not resolved. *Fix:* narrow the exemption, assert ≥4 subjects, include `404.html` in T-05. *Confirmed.*
8. **R-08 low, requirements (truthfulness)** — `templates.mjs:13,55`. The "Source code" link goes to the GitHub profile, not to this site's repository. *Fix:* link the real repository once public, or label it "GitHub". *Confirmed.*
9. **R-09 low, accessibility (WCAG 2.5.3)** — `templates.mjs:35-38`. Language links are only "KK/RU/EN". *Fix:* keep the visible code and add the full name as visually hidden text (not `aria-label`). *Confirmed.*
10. **R-10 low, requirements** — `main.js:96-101`. mailto body uses `\n` (RFC 6068 wants CRLF); very long Cyrillic messages may exceed some mail handlers' URL limits. *Fix:* use `\r\n`; test a maximum-length message in a real client. *Plausible.*
11. **R-11 low, security** — `templates.mjs:160`, `.htaccess:9-15`. Project URLs are only HTML-escaped, so a `javascript:` URL would pass; no HSTS. *Fix:* reject non-`https://github.com/` URLs at build; add HSTS together with the HTTPS redirect. *Confirmed for the scheme check; HSTS a recommendation.*
12. **R-12 low, requirements (NFR-08)** — `templates.mjs:75`. `og:locale` should be `kk_KZ`/`ru_RU`/`en_US`. *Confirmed.*

On D-01 the reviewer confirmed the cause (`.js .reveal { opacity: 0 }` depends on IntersectionObserver
and also applies to print) and suggested limiting it to screen and revealing everything on print.

**Overall verdict (reviewer):** well structured, mostly meets FR-01..FR-11 and the NFRs; R-01 must be
fixed before the repository goes public; R-02 and R-03 before launch; R-05–R-07 give false confidence.

## Decisions (each finding verified by reading the code first)

| Finding | Decision | Reason and evidence |
|---|---|---|
| R-01 | **Accepted** | Confirmed in `check-site.mjs`. Terms now come from the git-ignored `.private-terms` or `PRIVATE_TERMS`; the check fails if neither is given (mutation M8 in `docs/evidence/mutation-check.log`). The literal is still in local commit `3c48b73`, which was never pushed — the owner must squash or rewrite that commit **before** pushing (needs his approval; see report). |
| R-03 | **Accepted** | `--field-border` added with the reviewer's values. |
| R-05 | **Accepted** | `main.js` now writes the mailto to a visible fallback link; T-10 asserts address, subject and the exact CRLF body in all three languages; impossible assertion removed; T-05 checks every project URL is rendered and is a GitHub repository URL. |
| R-06 | **Accepted** | T-14 asserts `document.activeElement.id === "main"`. |
| R-07 | **Accepted** | Exemption narrowed to project name/url/stack (first attempt used `[\d]` while the paths are `.items.1.name`; T-03 then failed on all project names, which exposed the mistake — fixed to `\.\d+\.`); ≥4 subjects asserted; `404.html` included in T-05 with root-relative links. |
| R-08 | **Accepted** | Footer link renamed "GitHub" and built from `CONTACT.github`; the separate `REPO_URL` constant was removed. |
| R-09 | **Accepted** | Visible "KK" + visually hidden "Қазақша" etc. |
| R-11 (scheme) | **Accepted** | `build.mjs` throws for any project URL that is not `https://github.com/<owner>/<repo>`. |
| R-12 | **Accepted** | `ogLocale` added to each content file. |
| R-10 | **Accepted** | CRLF line breaks; maximum-length Kazakh message in a real mail app stays a manual check (T-22). |
| R-02 | **Corrected** | The document mismatch was real, but the reviewer's cookie claim is unverified. Instead of asserting a cookie, the privacy statement now says the site's *own code* sets no cookies and that the host *may* set a technical security cookie and keep logs; this will be confirmed or removed after checking DevTools on the deployed site. |
| R-04 | **Corrected** | Accepted `scroll-padding-top: 5.5rem` and closing the menu on link activation and on Escape (focus returns to the button, tested in T-15). Rejected the alternative of making the mobile header non-sticky: the language selector must stay reachable on long pages (FR-02). |
| R-11 (HSTS) | **Rejected** | On a free InfinityFree subdomain the SSL certificate is managed by the host and must be renewed; if it ever lapses, HSTS would make browsers refuse the site for a year. The risk outweighs the benefit for a static site with no login or forms that send data. |
| D-01 | **Fixed differently from the suggestion** | Instead of hiding below-the-fold items from JS, the scroll-triggered reveal was removed; a 0.5 s CSS entrance animation runs on load, only on screens and only without reduced motion. Nothing depends on scrolling, so T-16 passes for both motion settings and for print. |
