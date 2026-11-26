# AI exchanges (TSIS #01, Task #07 and 03_AI_Evidence)

Tool: **Claude Code** (Anthropic CLI agent) in VS Code, model **Claude Opus 5.5** (`claude-opus-5-5`),
2026-11-26. Review agent: a separate Claude Code sub-agent (general-purpose), same model.

Prompts are copied exactly. Two personal details (the personal Gmail address and the school name) are redacted in the repository copy (marked
`[redacted]`), because this repository may be public. Responses are quoted in full where they are
short; long generated artefacts are referenced by commit, because the commit *is* the complete output.

---

## E1 — Planning (2026-11-26, about 10:00)

**Prompt (owner → Claude Code), exact:**

> вообщем можешь сделать также репорт по tsis-1 из папки docs/tsis-1

**Context given by the agent itself:** it read the assignment PDF `Lesson 14[YV] … TSIS 01.pdf`
(54 slides) and searched the owner's project folders for an existing personal site (none found).

**Response (summary of the full reply):** the agent explained that TSIS #01 is a new project, not a
report on an existing one, refused to invent biography facts, and asked for ten items (major and year,
school, 4–8 subjects, hobbies, achievements, projects, plans, contacts, photo yes/no, whether the owner
can proofread Kazakh). It listed what only the owner can do (InfinityFree account, testing with another
person, teacher checkpoints) and proposed a separate Git repository.

**Evaluation:** useful. The refusal to invent content prevented false claims (privacy/ethics risk
R-02). Accepted as is.

---

## E2 — Requirements and content (2026-11-26, 10:30)

**Prompt (owner → Claude Code), exact (one item redacted):**

> так-с смотри, я вообще первое что ты попросил от меня сделать <Аккаунт и бесплатный поддомен на InfinityFree, например 23B031076.freedev.app. Загрузить файлы через File Manager или FTP я помогу инструкцией, а пароли от хостинга мне не давай.> сделал, остановился на файле менеджере, <Ручное тестирование хотя бы с одним другим человеком.
> Контрольные точки с преподавателем: в отчёт пойдут только те замечания, которые реально были.> потом как сайт запушу, что до
> Школак ШИиТИ в КБТУ, специальность Вычислительная техника и программное обеспечение, курс 4, закончил школу [redacted school name] в Алмате который, город Алматы, но лучше не публиковать название школы, 4 - джанго, очень интересный предмет, где преподаватель учит по тому что будет на работе в сфере бекенда, требовательный по дедлайнам, и лекция идет в лайфкодинг формате, компьютерные сети - интересный предмет, который вводит в работу сетей, смешные но иногда слишком принципиальные преподаватели, операционные системы, преподаватель класс, не знаю, кого можно лучше поставить на этот предмет, принципы программирование 1 преподаватель по практики очень сильно помог с подготовкой, и интересный формат. Хобби и интересы: в основном люблю читать веб-новеллы, фанатею по актерству, люблю петь, и люблю парадировать некоторых персонажей. Достижение: честно особо нету, я не прям часто в таком участвую, можно сказать, что я прошел по программе Ворк ен Травел в америку, там работал 3 месяца, что закончил лицей [redacted school name], и особо ничего.
> 6 - https://github.com/ARDEVIE/QuickSkill , https://github.com/5ar1ja/booking-clone , https://github.com/gorePisatel/blog-api-hw4 , https://github.com/gorePisatel/Online-Reading-Tracker на этом пока все, 7 - хочу стать бекенд разработчиком на го, или на джанго, и пойти стажироваться летом после получения диплома и закрытия всех вопросов по учебе. 8 - телеграмм: nya_senpaii , email: [redacted personal Gmail] и/или b_ualikhan@kbtu.kz , гитхаб: https://github.com/gorePisatel , 9 фото нет, казахский да, типо прочитать правильно ли написанно или нет, смогу

**What the agent did before generating anything:** read the four repositories' public READMEs and
GitHub contributor statistics (QuickSkill: 44 of 60 commits; Booking Clone: 32 commits; Online Reading
Tracker: role listed in the README as "DRF API, serializers, token auth, Postman"), then wrote
`docs/requirements.md`, `docs/privacy-ethics.md`, `docs/design.md` and the diagrams.

**Response / output:** commit `139a50d` (requirements, privacy review, design — before any code).

**Evaluation:** accepted with one correction by the agent itself: the school name and the personal
Gmail were classified as *omitted*; teacher comments were rewritten neutrally (no judgements about
people on a public page). The owner still has to proofread the Kazakh text.

---

## E3 — Implementation, first usable output (2026-11-26, 12:53)

**Prompt (agent's own working instruction, from the approved requirements):** implement FR-01…FR-11
as a static site; all text in `src/content/{kk,ru,en}.json`; templates without text; dependency-free
build; no external requests; escape every value.

**Output:** commit `fe816a8`, tag `v0.1-first-output` — 17 generated pages, `main.js`, `style.css`,
`.htaccess`. Screenshots: `docs/evidence/first-output-en-home-1280.png`,
`docs/evidence/first-output-kk-home-390-D01.png`.

**Evaluation:** desktop layout correct. The 390 px full-page screenshot showed empty areas — recorded
as defect **D-01** (content hidden until scrolled).

---

## E4 — Testing (2026-11-26, 12:56)

**Prompt (agent's working instruction):** write ≥12 tests covering navigation, three-language
switching, responsive layouts, links, forms, accessibility, browser compatibility, error handling and
deployed-site checks; each test must be able to fail.

**Output:** commit `3c48b73` — `tests/check-site.mjs` (10 static checks) and
`tests/browser-checks.mjs` (9 browser checks). Run log: `docs/evidence/browser-before-D01-fix.log`
— **T-16 FAIL** (D-01 reproduced), all others PASS.

**Evaluation:** the failing test was kept unchanged and used as the regression test for the fix.

---

## E5 — Agentic code review

See `docs/ai/review.md` (prompt and complete response).

## E6 — Debugging and refactoring

See `docs/ai/review.md`, section "Decisions", and the fix commits.
