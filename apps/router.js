// ============================================================================
// Apps Router & Lazy Loading
// ============================================================================

import { loadAppsCatalog } from "./shared/catalog.js";

/**
 * Returns true when an app should be visible on the site.
 * Defaults to true when the field is missing.
 * @param {object} app
 * @returns {boolean}
 */
function isAppPosted(app) {
  return app?.posted !== false;
}

/**
 * Catalog sections, in display order. Each item goes to the section named by
 * its `kind` field; items without `kind` are treated as "app".
 */
const SECTIONS = [
  {
    kind: "app",
    title: { pt: "Apps", en: "Apps" },
    intro: {
      pt: "Ferramentas interativas, como simuladores e exercícios.",
      en: "Interactive tools, such as simulators and exercises.",
    },
  },
  {
    kind: "dashboard",
    title: { pt: "Dashboards", en: "Dashboards" },
    intro: {
      pt: "Painéis com dados e resultados das minhas pesquisas.",
      en: "Dashboards presenting data and results from my research.",
    },
  },
];

/**
 * Section kind of a catalog item ("app" when missing or unknown).
 * @param {object} app
 * @returns {string}
 */
function appKind(app) {
  return SECTIONS.some(s => s.kind === app?.kind) ? app.kind : "app";
}

/**
 * Renders the Apps index page, with one section per kind (apps, dashboards).
 * @param {HTMLElement} mount
 * @param {{route: string}} ctx
 * @returns {Promise<void>}
 */
export async function renderAppsIndex(mount, { route }) {
  const lang = route.startsWith("/en") ? "en" : "pt";
  const apps = (await loadAppsCatalog()).filter(isAppPosted);

  const title = lang === "en" ? "Apps and dashboards" : "Apps e dashboards";
  const intro = lang === "en"
    ? "Interactive tools and research dashboards hosted inside this site."
    : "Ferramentas interativas e dashboards de pesquisa hospedados dentro deste site.";

  const sections = SECTIONS
    .map(s => ({ ...s, items: apps.filter(a => appKind(a) === s.kind) }))
    .filter(s => s.items.length)
    .map(s => `
      <section class="card apps-section" id="apps-${s.kind}">
        <h2 class="apps-section-title">${s.title[lang]}</h2>
        <p class="muted">${s.intro[lang]}</p>
        <ul class="list">${renderAppItems(s.items, lang)}</ul>
      </section>
    `)
    .join("");

  mount.innerHTML = `
    <section class="card">
      <h1>${title}</h1>
      <p>${intro}</p>
    </section>
    ${sections}
  `;
}

/**
 * Renders the list items of the Apps index.
 * @param {Array<object>} apps
 * @param {"pt"|"en"} lang
 * @returns {string}
 */
function renderAppItems(apps, lang) {
  return apps.map(a => `
    <li class="list-item stacked apps-item">
      <div class="apps-row">
        <div class="primary">
          <a href="#/${lang}/apps/${a.slug}">
            <strong>${a.title[lang] || a.title.pt}</strong>
          </a>
          <div class="muted">${a.description[lang] || a.description.pt}</div>
          <div class="badge-row">
            ${(a.tags?.[lang] || a.tags?.pt || [])
              .map(t => `<span class="badge">${t}</span>`)
              .join("")}
          </div>
        </div>
        <a class="apps-open-btn" href="#/${lang}/apps/${a.slug}">
          ${lang === "pt" ? "Abrir" : "Open"}
        </a>
      </div>
    </li>
  `).join("");
}

/**
 * Renders a specific app by slug.
 * @param {HTMLElement} mount
 * @param {{route: string}} ctx
 * @returns {Promise<void>}
 */
export async function renderAppRoute(mount, { route }) {
  const lang = route.startsWith("/en") ? "en" : "pt";
  const slug = route.split("/").pop();

  const catalog = await loadAppsCatalog();
  const app = catalog.find(a => a.slug === slug);
  if (!app || !isAppPosted(app)) {
    mount.innerHTML = `
      <section class="card">
        <h1>App not found</h1>
        <p>Slug: <code>${slug}</code></p>
        <p><a href="#/${lang}/apps">Back to Apps</a></p>
      </section>
    `;
    return;
  }

  // Lazy-load app entry.
  // Note: each app exports `mountApp(mount, { lang })`.
  try {
    const mod = await import(`./${slug}/index.js`);
    if (!mod?.mountApp) throw new Error("App entry must export mountApp()");
    await mod.mountApp(mount, { lang });
  } catch (err) {
    mount.innerHTML = `
      <section class="card">
        <h1>App not found</h1>
        <p>Slug: <code>${slug}</code></p>
        <p><a href="#/${lang}/apps">Back to Apps</a></p>
      </section>
    `;
    console.error(err);
  }
}
