# T2 — Content, privacy and ethical review

## 1. Content inventory (all three languages)

Every text item exists in `src/content/en.json`, `ru.json` and `kk.json` under the same key. The test
T-03 fails if a key is missing in one language.

| Section | Items | Source | Owner |
|---|---|---|---|
| Home | name, one-line intro, goal, quick facts, section links | owner's own answers (2026-11-26) | Ualikhan Bisenev |
| Education | KBTU, School of IT and Engineering, major, 4th year, "a lyceum in Almaty" | owner's answers | Ualikhan Bisenev |
| Subjects | Django, Computer Networks, Operating Systems, Principles of Programming 1 — one sentence each | owner's answers, rewritten neutrally (no teacher names, no personal judgements) | Ualikhan Bisenev |
| Projects | QuickSkill, Booking Clone, Online Reading Tracker, Blog API | public GitHub READMEs and contributor statistics (checked 2026-11-26) | repository authors; descriptions written by the owner |
| About | hobbies (web novels, acting, singing, character parodies), Work and Travel USA (3 months), lyceum graduation | owner's answers | Ualikhan Bisenev |
| Plans | backend developer (Go or Django), summer internship after graduation | owner's answers | Ualikhan Bisenev |
| Contact | KBTU e-mail, Telegram, GitHub, privacy statement | owner's answers | Ualikhan Bisenev |
| Graphics | monogram favicon and decorative shapes, written as inline SVG/CSS for this site | created for this site | Ualikhan Bisenev, MIT licence |
| Fonts | system font stack only — no downloaded fonts | operating system of the visitor | — |
| Photographs, icons from libraries, certificates | none used | — | — |

## 2. Personal-detail classification

| Detail | Class | Reason |
|---|---|---|
| Full name | Public | Needed for a personal site |
| University, school, major, year | Public | Required by the brief |
| High-school name | **Omitted** | Owner's choice; replaced by "a lyceum in Almaty" |
| City (Almaty) | Public | Low risk, already implied by KBTU |
| Completed subjects | Public | Required by the brief |
| Grades, transcripts, diplomas, ID documents | **Omitted** | Forbidden by the brief |
| Student ID | **Omitted** from the site | Not needed by visitors (it may appear in the subdomain only if the owner chose it) |
| KBTU e-mail | Public | Institutional, purpose-made for study contact |
| Personal Gmail | **Omitted** | One e-mail is enough; keeps a personal account private |
| Telegram username | Public | Owner's chosen contact channel; no phone number is shown |
| GitHub profile | Public | Evidence of skills |
| Phone number, home address | **Omitted** | Forbidden by the brief |
| Photographs of the owner or others | **Omitted** | No photo provided; no permission issues |
| Information about other people | Public only as names already in public READMEs (team members are not named on the site) | No permission needed for "team project" wording |
| Work and Travel employer, dates | **Omitted** | Not provided; not needed |

## 3. Privacy and ethical risk assessment

| Risk | Assessment | Control |
|---|---|---|
| Oversharing | Medium: a personal site invites extra detail. | Classification above; automated test T-11 searches the built site for phone-number patterns, the personal Gmail address and the school name. |
| Copyright | Low: all text written for the site; no third-party images, icons or fonts. | Inventory above; MIT licence for code; content © owner. |
| False claims | Medium: AI-generated text tends to inflate achievements. | Achievements limited to what the owner stated ("I don't take part in many competitions"); project roles checked against GitHub contributor data; no invented awards, percentages or job titles. |
| Bias in generated text | Low–medium: AI wording may judge teachers or sound boastful. | Subject descriptions rewritten neutrally; no teacher names; owner reviews all three languages. |
| Account security | Medium: hosting and GitHub accounts protect the site. | Owner uses unique passwords and 2FA where offered; no passwords in the repository, report or `04_Demo.txt`; static site has no admin panel to attack. |
| Spam to the published e-mail | Low–medium. | Only the institutional address is published; the form adds no server-side mail relay. |
| Tracking visitors | None by the site itself. | No cookies or analytics; InfinityFree may log requests and may inject ads on its own error pages — stated in the privacy statement. |

## 4. Contact method

The Contact page offers the KBTU e-mail, Telegram (username only) and GitHub. The form does not send
data to any server: it opens the visitor's own e-mail app with the text prefilled, so no visitor data
is stored by the site.
