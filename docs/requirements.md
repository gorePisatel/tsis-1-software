# T1 — Requirements baseline and Agile plan

Written on 2026-11-26, before any site code was generated. IDs are stable: later documents, tests
and commits refer to them.

## 1. Audience, goals, scope

| Item | Decision |
|---|---|
| Owner | Ualikhan Bisenev, 4th-year student, KBTU School of Information Technology and Engineering |
| Primary audience | Internship recruiters and backend team leads (Go / Django) |
| Secondary audience | KBTU teachers and classmates, the TSIS #01 instructor |
| User goals | Find out quickly who the owner is, what he studies, what he has built, and how to contact him — in Kazakh, Russian or English |
| Owner goals | Get a summer backend internship; show real projects with accurate descriptions |
| In scope | Static multi-page site: Home, Education, Projects, About, Contact; KK/RU/EN; desktop and mobile; mailto contact form; privacy statement |
| Constraints | Free InfinityFree hosting and free subdomain only; no purchases; no backend database; content must be truthful; deadline 2026-12-06 |
| Exclusions | Login/authentication (optional in the brief, not built — see design decision D3), blog, comments, analytics, cookies, photographs, grades, documents, phone number, home address, high-school name |

## 2. Risks

| ID | Risk | Mitigation |
|---|---|---|
| R-01 | Oversharing personal data | Privacy classification in `privacy-ethics.md`; automated check for phone numbers and the omitted Gmail address (T-11) |
| R-02 | Inaccurate claims about team projects | Project roles taken from GitHub contributor data and READMEs, not from AI text |
| R-03 | Poor Kazakh translation | Owner proofreads Kazakh; key-parity test so no string is missing (T-03) |
| R-04 | InfinityFree limits (no outgoing mail, ads on some pages, possible downtime) | Static files only; contact form uses `mailto:`; no server code |
| R-05 | HTTPS not active right after account creation | Deployment checklist: issue the free SSL certificate before enabling the HTTPS redirect |

## 3. Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | The Home page shows a short introduction (name, study, goal) and links to every other section. |
| FR-02 | Every page has a language selector with Kazakh, Russian and English; choosing a language opens **the same page** in that language. |
| FR-03 | The Education page shows KBTU, school, major, year of study, and the previous school as "a lyceum in Almaty" without its name. |
| FR-04 | The Education page lists completed subjects with a one-sentence description each. |
| FR-05 | The Projects page lists public projects with the owner's real role, the stack and a link to the repository. |
| FR-06 | The About page shows hobbies, achievements and extracurricular activities. |
| FR-07 | Future study / career plans are shown (Home and About). |
| FR-08 | The Contact page shows the KBTU e-mail, Telegram and GitHub, and a short privacy statement. |
| FR-09 | The Contact page has a form (name, message) that validates input and opens the visitor's e-mail app with a prepared message; validation messages are shown in the page language. |
| FR-10 | The site root lets a visitor choose a language and remembers the last choice on that device. |
| FR-11 | Unknown URLs show a trilingual 404 page with links back to each home page. |

## 4. Non-functional requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-01 | Responsiveness | Usable without horizontal scrolling from 360 px to 1440 px wide. |
| NFR-02 | Usability | Every page is reachable in at most one click from the top navigation; the current page is marked. |
| NFR-03 | Accessibility | Semantic landmarks, a skip link, visible focus, labelled form fields, `alt` on images, `lang` on every page, text contrast ≥ 4.5:1, works with keyboard only, respects `prefers-reduced-motion`. |
| NFR-04 | Privacy | No cookies, no analytics, no third-party requests; only the language choice is stored (localStorage); no phone, address, grades, documents or school name. |
| NFR-05 | Security | HTTPS on the public URL; no secrets in the repository; no user input is inserted as HTML; restrictive security headers where the host allows them. |
| NFR-06 | Performance | Each page loads with no external requests; total page weight below 100 KB. |
| NFR-07 | Maintainability | All text lives in one content file per language; HTML is generated from shared templates by a dependency-free build script; tests run with `npm test`. |
| NFR-08 | Internationalisation | UTF-8, correct `lang` attribute (`kk`, `ru`, `en`), translated page titles and meta descriptions, identical structure in all languages. |

## 5. User stories and acceptance criteria

**US-01** As a recruiter, I want a short introduction on the first page, so that I know in seconds who the owner is and what he is looking for.
- **AC-01** Given I open the English home page, When it loads, Then I see the owner's name, "KBTU", the major and the goal "backend developer" above the fold at 1280×800.

**US-02** As a Kazakh- or Russian-speaking visitor, I want to switch the language on any page, so that I can read everything in my language without losing my place.
- **AC-02** Given I am on any page in any language, When I choose another language in the selector, Then the same page opens in that language with `lang` set correctly.
- **AC-03** Given I chose a language once, When I open the site root again, Then I am taken to the home page in that language.

**US-03** As a team lead, I want to see real projects with my candidate's role, so that I can judge his backend experience.
- **AC-04** Given I open Projects, When I read a project card, Then it shows the stack, the owner's role and a working link to a public GitHub repository.

**US-04** As a teacher, I want to see the study path and completed subjects, so that I can see what the student has learned.
- **AC-05** Given I open Education, When it loads, Then I see KBTU, the school, the major, the 4th year, the previous school (unnamed lyceum in Almaty) and at least four subjects with descriptions.

**US-05** As a visitor, I want to contact the owner without creating an account, so that I can send an internship offer or a question.
- **AC-06** Given I fill the contact form with a name of 2–60 characters and a message of 10–1000 characters, When I press Send, Then my e-mail app opens with the message addressed to the KBTU e-mail.
- **AC-07** Given I leave a field empty or too short, When I press Send, Then an error in the page language appears next to the field and focus moves to the first invalid field.

**US-06** As a mobile user, I want the site to work on my phone, so that I can read it on the go.
- **AC-08** Given a 390 px wide screen, When I open any page, Then there is no horizontal scrolling and the navigation is usable.

**US-07** As the owner, I want my private data kept off the site, so that publishing it is safe.
- **AC-09** Given the built site, When it is searched for phone numbers, the personal Gmail address and the school name, Then nothing is found; and the Contact page contains a privacy statement.

**US-08** As a keyboard or screen-reader user, I want to use the site without a mouse, so that it is accessible to me.
- **AC-10** Given I press Tab on any of the 15 content pages, When focus moves, Then the first stop is the skip link, every focus is visible, and all form fields have labels. (The root chooser and the 404 page have no repeated navigation, so WCAG 2.4.1 does not require a skip link there — clarified after review finding R-07.)

## 6. Prioritised backlog and iterations

| Priority | Item | Covers | Planned → actual iteration |
|---|---|---|---|
| 1 | Content file per language (truthful, reviewed) | FR-01…08, NFR-07/08 | 1 |
| 2 | Templates and build script → static pages ×3 languages | FR-01…08, FR-11 | 1 |
| 3 | Language selector on every page + root chooser with memory | FR-02, FR-10 | 1 |
| 4 | Responsive layout, focus styles, skip link | NFR-01…03 | 1 |
| 5 | Static test suite (links, lang, titles, key parity, privacy) | NFR-03/04/07/08 | 1 |
| 6 | Contact form with trilingual validation | FR-09 | 2 → 1 (generated with the first version) |
| 7 | Browser tests (390/1280 px, language switching, form, keyboard) | NFR-01/03 | 2 |
| 8 | Agentic code review and fixes | all | 2 |
| 9 | `.htaccess` (charset, 404, headers), deployment to InfinityFree, HTTPS | NFR-05, FR-11 | 2 |
| 10 | Subtle animations with reduced-motion fallback | brief "Enhancements" | 2 → 1 (scroll reveal), redone in 2 after D-01 |

## 7. What changed between iterations

| Iteration | Dates | Delivered | Changes caused by evidence |
|---|---|---|---|
| 1 | 2026-11-26 | Requirements, design, first usable site (`v0.1-first-output`), 19 tests | D-01 found in the first 390 px screenshot and reproduced by T-16 |
| 2 | 2026-11-26 | Agentic review (12 findings), fixes, stronger tests, mutation check | R-01…R-12 decisions in `docs/ai/review.md`; AC-10 scope clarified; privacy statement made more precise |

## 8. Teacher supervision checkpoints

The brief defines five checkpoints. This table is filled in only with feedback that was actually given. No checkpoint meeting with separate written or oral feedback on this project was recorded by the deadline, so no change was caused by a checkpoint.

| Checkpoint | Date | Feedback received | What changed |
|---|---|---|---|
| #01 Requirements approval | Not recorded | — | — |
| #02 Design approval | Not recorded | — | — |
| #03 Prototype review | Not recorded | — | — |
| #04 Quality review | Not recorded | — | — |
| #05 Launch review | Not recorded | — | — |
