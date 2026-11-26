# T6 — Requirements traceability

Every acceptance criterion maps to at least one executed test. Static checks: `tests/check-site.mjs`
(`npm test`). Browser checks: `tests/browser-checks.mjs` (`npm run test:browser`). Results come from
the saved logs in `docs/evidence/`; "Pending" means the check needs the deployed site or a person.

| AC | Requirement(s) | Test(s) | Local result | Deployed result |
|---|---|---|---|---|
| AC-01 intro above the fold | FR-01, US-01 | T-04 (title/description), T-20 manual visual check of `en-index-1280.png` | see final log | Pending |
| AC-02 switch language on any page | FR-02, NFR-08 | T-06 (all 15 pages × 3 links), T-09 (click KK→EN→RU on Projects), T-19 (Firefox, WebKit) | see final log | Pending |
| AC-03 root remembers language | FR-10 | T-09 (root redirects to remembered `ru`) | see final log | Pending |
| AC-04 project cards with role, stack, link | FR-05, US-03 | T-05 (links resolve), T-03 (parity), manual check of GitHub links (T-21) | see final log | Pending |
| AC-05 education and ≥4 subjects | FR-03, FR-04 | T-03 (4 subjects in every language), T-01 | see final log | Pending |
| AC-06 valid form opens e-mail app | FR-09 | T-10 (status after valid input), T-22 manual: real e-mail app opens | see final log | Pending (manual) |
| AC-07 invalid form → localized error + focus | FR-09, NFR-03 | T-10 (all three languages) | see final log | Pending |
| AC-08 no horizontal scroll at 390 px | NFR-01, US-06 | T-08 (5 widths × 15 pages), T-15 (mobile menu) | see final log | Pending |
| AC-09 no private data, privacy statement | NFR-04, US-07 | T-11 (phone, Gmail, school name, trackers, external resources) | see final log | Pending |
| AC-10 keyboard: skip link, visible focus, labels | NFR-03, US-08 | T-07 (structure), T-14 (Tab, Enter, outline) | see final log | Pending |
| — UTF-8 and Kazakh letters | NFR-08 | T-02, T-18 | see final log | Pending |
| — 404 page | FR-11 | T-12 (config), T-17 (behaviour) | see final log | Pending |
| — content visible without scroll events | NFR-03 | T-16 (regression test for D-01) | see final log | Pending |
| — performance budget, no unsafe sinks | NFR-05, NFR-06 | T-12, T-13 | see final log | Pending |
