// Page templates. All visible text comes from src/content/<lang>.json; nothing here is translated.
// Every value is HTML-escaped with esc() before it is placed in the markup.

export const LANGS = ["kk", "ru", "en"];
export const PAGES = ["index", "education", "projects", "about", "contact"];

// Language-neutral contact data (published on purpose — see docs/privacy-ethics.md).
export const CONTACT = {
  email: "b_ualikhan@kbtu.kz",
  telegram: "nya_senpaii",
  github: "gorePisatel",
};

// Full language names, used as hidden text next to the KK/RU/EN codes (set by build.mjs).
export const LANG_NAMES = {};

export function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const monogram = `<svg class="monogram" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true" focusable="false"><rect x="1" y="1" width="38" height="38" rx="10"/><text x="20" y="26" text-anchor="middle">UB</text></svg>`;

const file = (page) => (page === "index" ? "./" : `${page}.html`);

function header(t, page) {
  const nav = PAGES.map(
    (p) =>
      `<li><a href="${file(p)}"${p === page ? ' aria-current="page"' : ""}>${esc(t.nav[p])}</a></li>`
  ).join("");
  const langs = LANGS.map((l) => {
    const href = `../${l}/${page === "index" ? "" : `${page}.html`}`;
    const label = `${l.toUpperCase()}<span class="visually-hidden"> ${esc(LANG_NAMES[l] ?? "")}</span>`;
    return l === t.lang
      ? `<li><a href="${href}" lang="${l}" hreflang="${l}" aria-current="true" data-lang="${l}">${label}</a></li>`
      : `<li><a href="${href}" lang="${l}" hreflang="${l}" data-lang="${l}">${label}</a></li>`;
  }).join("");
  return `<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="./">${monogram}<span>${esc(t.site.name)}</span></a>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-nav">${esc(t.site.menu)}</button>
    <nav id="site-nav" class="site-nav" aria-label="${esc(t.site.navLabel)}"><ul>${nav}</ul></nav>
    <nav class="lang-switch" aria-label="${esc(t.site.langLabel)}"><ul>${langs}</ul></nav>
  </div>
</header>`;
}

function footer(t) {
  const year = 2026;
  return `<footer class="site-footer">
  <div class="wrap footer-row">
    <p>© ${year} ${esc(t.site.name)}. ${esc(t.site.footer)}</p>
    <p><a href="contact.html#privacy">${esc(t.site.privacyLink)}</a> · <a href="https://github.com/${CONTACT.github}" rel="noopener">${esc(t.site.sourceLink)}</a></p>
  </div>
</footer>`;
}

export function layout(t, page, body) {
  const p = t.pages[page];
  const alternates = LANGS.map(
    (l) => `<link rel="alternate" hreflang="${l}" href="../${l}/${page === "index" ? "" : `${page}.html`}">`
  ).join("\n  ");
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}">
  <meta name="color-scheme" content="light dark">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:locale" content="${esc(t.ogLocale)}">
  ${alternates}
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../assets/style.css">
  <script src="../assets/main.js"></script>
</head>
<body class="page-${page}">
<a class="skip-link" href="#main">${esc(t.site.skip)}</a>
${header(t, page)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(t)}
</body>
</html>
`;
}

const list = (items, cls = "") => `<ul${cls ? ` class="${cls}"` : ""}>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

export function renderIndex(t) {
  const p = t.pages.index;
  const cards = ["education", "projects", "about", "contact"]
    .map(
      (k) => `<li class="card reveal"><a class="card-link" href="${k}.html"><h3>${esc(t.nav[k])}</h3><p>${esc(p.cards[k])}</p></a></li>`
    )
    .join("");
  return `<section class="hero wrap" aria-labelledby="hero-title">
  <p class="kicker">${esc(p.kicker)}</p>
  <h1 id="hero-title">${esc(p.h1)}</h1>
  <p class="lead">${esc(p.intro)}</p>
  <p class="goal">${esc(p.goal)}</p>
  <p class="actions"><a class="button" href="projects.html">${esc(p.ctaProjects)}</a> <a class="button button-ghost" href="contact.html">${esc(p.ctaContact)}</a></p>
</section>
<div class="wrap grid-2">
  <section class="panel reveal" aria-labelledby="facts-title"><h2 id="facts-title">${esc(p.factsTitle)}</h2>${list(p.facts, "facts")}</section>
  <section class="panel panel-accent reveal" aria-labelledby="now-title"><h2 id="now-title">${esc(p.nowTitle)}</h2><p>${esc(p.now)}</p></section>
</div>
<section class="wrap" aria-labelledby="sections-title">
  <h2 id="sections-title">${esc(p.sectionsTitle)}</h2>
  <ul class="cards">${cards}</ul>
</section>`;
}

export function renderEducation(t) {
  const p = t.pages.education;
  const subjects = p.subjects
    .map((s) => `<li class="card reveal"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`)
    .join("");
  return `<div class="wrap">
  <h1>${esc(p.h1)}</h1>
  <p class="lead">${esc(p.lead)}</p>
  <section class="panel reveal" aria-labelledby="uni-title">
    <h2 id="uni-title">${esc(p.universityTitle)}</h2>
    <p class="strong">${esc(p.universityName)}</p>
    <dl class="facts-list">
      <div><dt>${esc(p.schoolLabel)}</dt><dd>${esc(p.schoolValue)}</dd></div>
      <div><dt>${esc(p.majorLabel)}</dt><dd>${esc(p.majorValue)}</dd></div>
      <div><dt>${esc(p.yearLabel)}</dt><dd>${esc(p.yearValue)}</dd></div>
    </dl>
  </section>
  <section class="panel reveal" aria-labelledby="prev-title">
    <h2 id="prev-title">${esc(p.previousTitle)}</h2>
    <p>${esc(p.previous)}</p>
  </section>
  <section aria-labelledby="subjects-title">
    <h2 id="subjects-title">${esc(p.subjectsTitle)}</h2>
    <ul class="cards">${subjects}</ul>
  </section>
</div>`;
}

export function renderProjects(t) {
  const p = t.pages.projects;
  const items = p.items
    .map(
      (it, i) => `<li class="project reveal">
      <article aria-labelledby="project-${i}">
        <h2 id="project-${i}">${esc(it.name)}</h2>
        <p class="tag">${esc(it.kind)}</p>
        <p>${esc(it.summary)}</p>
        <dl class="facts-list">
          <div><dt>${esc(p.roleLabel)}</dt><dd>${esc(it.role)}</dd></div>
          <div><dt>${esc(p.stackLabel)}</dt><dd>${esc(it.stack)}</dd></div>
        </dl>
        <p><a href="${esc(it.url)}" rel="noopener">${esc(p.repoLink)}<span class="visually-hidden">: ${esc(it.name)}</span></a></p>
      </article>
    </li>`
    )
    .join("\n    ");
  return `<div class="wrap">
  <h1>${esc(p.h1)}</h1>
  <p class="lead">${esc(p.lead)}</p>
  <ul class="projects">
    ${items}
  </ul>
</div>`;
}

export function renderAbout(t) {
  const p = t.pages.about;
  const interests = p.interests
    .map((i) => `<li class="card reveal"><h3>${esc(i.name)}</h3><p>${esc(i.text)}</p></li>`)
    .join("");
  return `<div class="wrap">
  <h1>${esc(p.h1)}</h1>
  <section aria-labelledby="interests-title">
    <h2 id="interests-title">${esc(p.interestsTitle)}</h2>
    <ul class="cards">${interests}</ul>
  </section>
  <section class="panel reveal" aria-labelledby="achievements-title">
    <h2 id="achievements-title">${esc(p.achievementsTitle)}</h2>
    <p class="muted">${esc(p.achievementsNote)}</p>
    ${list(p.achievements, "facts")}
  </section>
  <section class="panel panel-accent reveal" aria-labelledby="plans-title">
    <h2 id="plans-title">${esc(p.plansTitle)}</h2>
    <p>${esc(p.plans)}</p>
  </section>
</div>`;
}

export function renderContact(t) {
  const p = t.pages.contact;
  const e = p.errors;
  return `<div class="wrap">
  <h1>${esc(p.h1)}</h1>
  <p class="lead">${esc(p.lead)}</p>
  <div class="grid-2">
    <section class="panel reveal" aria-labelledby="channels-title">
      <h2 id="channels-title">${esc(p.channelsTitle)}</h2>
      <dl class="facts-list">
        <div><dt>${esc(p.emailLabel)}</dt><dd><a href="mailto:${CONTACT.email}">${CONTACT.email}</a></dd></div>
        <div><dt>${esc(p.telegramLabel)}</dt><dd><a href="https://t.me/${CONTACT.telegram}" rel="noopener">@${CONTACT.telegram}</a></dd></div>
        <div><dt>${esc(p.githubLabel)}</dt><dd><a href="https://github.com/${CONTACT.github}" rel="noopener">github.com/${CONTACT.github}</a></dd></div>
      </dl>
    </section>
    <section class="panel reveal" aria-labelledby="form-title">
      <h2 id="form-title">${esc(p.formTitle)}</h2>
      <p class="muted" id="form-note">${esc(p.formNote)}</p>
      <form id="contact-form" novalidate
        data-to="${CONTACT.email}"
        data-subject="${esc(p.mailSubject)}"
        data-name-required="${esc(e.nameRequired)}"
        data-name-length="${esc(e.nameLength)}"
        data-message-required="${esc(e.messageRequired)}"
        data-message-length="${esc(e.messageLength)}"
        data-opened="${esc(p.opened)}"
        aria-describedby="form-note">
        <div class="field">
          <label for="cf-name">${esc(p.nameLabel)}</label>
          <input id="cf-name" name="name" type="text" autocomplete="name" maxlength="60" required aria-describedby="cf-name-error">
          <p class="error" id="cf-name-error" aria-live="polite"></p>
        </div>
        <div class="field">
          <label for="cf-message">${esc(p.messageLabel)}</label>
          <textarea id="cf-message" name="message" rows="6" maxlength="1000" required aria-describedby="cf-message-error"></textarea>
          <p class="error" id="cf-message-error" aria-live="polite"></p>
        </div>
        <button class="button" type="submit">${esc(p.send)}</button>
        <p class="status" id="cf-status" role="status"></p>
        <p class="fallback" id="cf-fallback" hidden>${esc(p.mailtoFallback)} <a id="cf-mailto" href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
      </form>
    </section>
  </div>
  <section id="privacy" class="panel reveal" aria-labelledby="privacy-title">
    <h2 id="privacy-title">${esc(p.privacyTitle)}</h2>
    ${list(p.privacy)}
  </section>
</div>`;
}

export const RENDERERS = {
  index: renderIndex,
  education: renderEducation,
  projects: renderProjects,
  about: renderAbout,
  contact: renderContact,
};

// Root page: language chooser in all three languages.
export function renderRoot(all) {
  const links = LANGS.map(
    (l) =>
      `<li><a class="choice" href="${l}/" lang="${l}" hreflang="${l}" data-lang="${l}"><span class="choice-name">${esc(all[l].langName)}</span><span class="choice-title">${esc(all[l].pages.index.title)}</span></a></li>`
  ).join("\n      ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(all.kk.site.name)} · ${esc(all.ru.site.name)} · ${esc(all.en.site.name)}</title>
  <meta name="description" content="${esc(all.en.pages.index.description)}">
  <meta name="color-scheme" content="light dark">
  ${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${l}/">`).join("\n  ")}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="assets/style.css">
  <script src="assets/main.js" data-root="true"></script>
</head>
<body class="page-root">
<main id="main" class="wrap chooser">
  ${monogram}
  <h1><span lang="kk">${esc(all.kk.site.langLabel)}</span> · <span lang="ru">${esc(all.ru.site.langLabel)}</span> · <span lang="en">${esc(all.en.site.langLabel)}</span></h1>
  <ul class="choices">
      ${links}
  </ul>
</main>
</body>
</html>
`;
}

// 404 page: served from any path, so it uses root-relative URLs.
export function render404(all) {
  const blocks = LANGS.map(
    (l) => `<section lang="${l}" class="panel"><h2>${esc(all[l].notFound.title)}</h2><p>${esc(all[l].notFound.text)}</p><p><a class="button" href="/${l}/" hreflang="${l}">${esc(all[l].notFound.back)}</a></p></section>`
  ).join("\n  ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 — ${esc(all.kk.notFound.title)} · ${esc(all.ru.notFound.title)} · ${esc(all.en.notFound.title)}</title>
  <meta name="description" content="${esc(all.en.notFound.text)}">
  <meta name="robots" content="noindex">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body class="page-404">
<main id="main" class="wrap chooser">
  <h1>404</h1>
  ${blocks}
</main>
</body>
</html>
`;
}
