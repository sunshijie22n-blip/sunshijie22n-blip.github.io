"use strict";

// All five pages share the same navigation and data. This file also runs in Node
// to produce the HTML snapshots used by visitors without JavaScript.
const pages = {
  index: ["首页", "Home"],
  research: ["研究方向", "Research"],
  publications: ["论文", "Publications"],
  education: ["教育经历", "Education"],
  contact: ["联系我", "Contact"]
};

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, c => entities[c]);
}

function webUrl(raw) {
  const url = String(raw || "").trim();
  if (!/^https?:\/\//i.test(url)) return "";
  try {
    const parsed = new URL(url);
    return parsed.username || parsed.password ? "" : escapeHtml(parsed.href);
  } catch { return ""; }
}

function resumeUrl(raw) {
  const url = String(raw || "").trim();
  if (/^(?:\.\/|\/)(?!\/)[^\s\\]+$/.test(url)) return escapeHtml(url);
  return webUrl(url);
}

function renderSite(config, page, lang, preview = false) {
  const en = lang === "en";
  const t = (zh, english) => en ? english : zh;
  const raw = item => typeof item === "object" && item ? item[lang] || item[en ? "zh" : "en"] || "" : item || "";
  const local = item => escapeHtml(raw(item));
  const profile = config.profile;
  const name = local(profile.name);
  const otherName = local(profile.secondaryName);
  const label = key => t(...pages[key]);
  const cvTarget = preview ? ' target="_blank" rel="noopener noreferrer"' : "";
  const cv = resumeUrl(profile.cv?.[lang]);
  const github = webUrl(profile.github);
  const project = webUrl(profile.repository);
  const email = /^[^\s@<>?&#%]+@[^\s@<>?&#%]+$/.test(profile.email) ? escapeHtml(profile.email) : "";
  const arrow = '<span aria-hidden="true">→</span>';
  const out = '<span class="out" aria-hidden="true">↗</span>';
  const href = (key, language = lang) => `./${key}.html?${preview ? "preview=1&amp;" : ""}lang=${language}`;
  const nav = Object.keys(pages).map(key =>
    `<a href="${href(key)}"${page === key ? ' aria-current="page"' : ""}>${label(key)}</a>`
  ).join("");
  const languages = ["zh","en"].map(key =>
    `<a href="${href(page,key)}" lang="${key === "zh" ? "zh-CN" : "en"}"${lang === key ? ' aria-current="true"' : ""}>${key === "zh" ? "中文" : "EN"}</a>`
  ).join('<span aria-hidden="true">/</span>');
  const ext = (url, text) => url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ${out}</a>` : "";
  const extraLinks = items => (items || []).map(link => {
    const url = webUrl(link.url);
    return ext(url, local(link.label) || url);
  }).join("");
  const paragraph = item => local(item) ? `<p>${local(item)}</p>` : "";
  const affiliation = [local(profile.institution),local(profile.lab)].filter(Boolean).join(" · ");
  const mail = email ? `<a href="mailto:${email}">${email}</a>` : "";
  const codeLink = ext(project, t("查看实验代码", "Experiment code"));
  const work = config.works || [];
  const repository = project ? `<aside class="repository">
    <div><h2>${local(profile.repositoryTitle) || t("实验代码", "Research code")}</h2>
      ${paragraph(profile.repositoryNote)}</div>
    ${codeLink}
  </aside>` : "";

  function home() {
    return `<div class="home">
      <div class="intro">
        <h1>${name}<span class="period" aria-hidden="true">.</span></h1>
        ${otherName ? `<p class="other-name" lang="${en ? "zh-CN" : "en"}">${otherName}</p>` : ""}
        <div class="affiliation">${paragraph(profile.field)}${affiliation ? `<p>${affiliation}</p>` : ""}</div>
        <div class="bio">${paragraph(profile.intro)}</div>
        <div class="actions">
          <a class="primary" href="${href("publications")}">${t("查看论文","Publications")} ${arrow}</a>
          ${cv ? `<a href="${cv}"${cvTarget}>${t("查看简历","View CV")} ${arrow}</a>` : ""}
          <a href="${href("contact")}">${t("联系我","Contact")} ${arrow}</a>
        </div>
      </div>
      <a class="illustration" href="${href("research")}">
        <img src="./assets/routing.svg" width="460" height="332" alt="${t("流量从源节点经两个中间节点分别到达目的节点", "Traffic takes two routes through different intermediate nodes from source to destination")}">
        <span class="caption"><span>${t("两阶段路由示意图", "Two-phase routing")}</span><span>${label("research")} ${arrow}</span></span>
      </a>
    </div>`;
  }

  function research() {
    const topics = (config.interests || []).map((item, index) =>
      `<li class="entry"><span class="marker" aria-hidden="true">${String(index + 1).padStart(2,"0")}</span>
      <div><h2>${local(item.title)}</h2>${paragraph(item.description)}</div></li>`
    ).join("");
    return `<ol class="entries topics">${topics}</ol>${repository}`;
  }

  function publications() {
    const papers = work.map(item => {
      const links = extraLinks(item.links);
      return `<li class="entry"><span class="marker">${escapeHtml(item.year)}</span>
        <article><h2>${local(item.title)}</h2>
        ${item.authors ? `<p class="authors">${local(item.authors)}</p>` : ""}
        ${local(item.venue) ? `<p class="venue">${local(item.venue)}</p>` : ""}
        ${paragraph(item.description)}
        ${links ? `<div class="links">${links}</div>` : ""}</article></li>`;
    }).join("");
    return `<ol class="entries papers">${papers}</ol>${repository}`;
  }

  function education() {
    const schools = (config.education || []).map(item =>
      `<li class="entry"><span class="marker">${escapeHtml(item.period).replace(" - ", " – ")}</span>
        <div><h2>${local(item.institution)}</h2>${paragraph(item.degree)}${paragraph(item.note)}</div></li>`
    ).join("");
    return `<ol class="entries schools">${schools}</ol>
      ${cv ? `<a class="primary" href="${cv}"${cvTarget}>${t("查看完整简历","View full CV")} ${arrow}</a>` : ""}`;
  }

  function contact() {
    const row = (title, value) => value ? `<div><dt>${title}</dt><dd class="links">${value}</dd></div>` : "";
    const cvs = ["zh", "en"].map(key => {
      const url = resumeUrl(profile.cv?.[key]);
      return url ? `<a href="${url}"${cvTarget} lang="${key}">${key === "zh" ? "中文简历" : "English CV"} ${arrow}</a>` : "";
    }).join("");
    return `<div class="contact-note">${paragraph(profile.contactNote)}</div><dl class="addresses">
      ${row(t("邮箱","Email"), mail)}
      ${row(t("所在单位","Affiliation"), affiliation)}
      ${row("GitHub", ext(github, github.replace(/^https?:\/\/github\.com\//i, "")))}
      ${row(t("相关链接","Links"), extraLinks(config.links))}
      ${row(t("简历","CV"), cvs)}
    </dl>`;
  }

  const views = {index: home, research, publications, education, contact};
  const heading = page === "index" ? "" :
    `<h1 class="heading">${label(page)}<span class="period" aria-hidden="true">.</span></h1>`;
  const content = `<a class="skip" href="#main">${t("跳至正文","Skip to content")}</a>
  <header class="masthead">
    <a class="brand" href="${href("index")}" aria-label="${name} · ${label("index")}">
      <img src="./assets/favicon.svg" alt="" width="42" height="42"><span>${name}</span>
    </a>
    <nav aria-label="${t("主导航", "Main navigation")}">${nav}</nav>
    <div class="tools">
      ${cv ? `<a class="cv" href="${cv}"${cvTarget}>${t("简历", "CV")}</a>` : ""}
      <div class="language" role="group" aria-label="${t("语言", "Language")}">${languages}</div>
    </div>
  </header>
  <main id="main" class="${page === "index" ? "cover" : "inner"}">
    ${config.draft ? `<p class="draft">${t("草稿 · 内容尚在更新中","Draft · Work in progress")}</p>` : ""}
    ${heading}${views[page]()}
  </main>
  <footer><span>© ${name}${otherName ? ` · ${otherName}` : ""}</span>
    <div class="links">${mail}${ext(github, "GitHub")}</div>
  </footer>`;
  const title = [page === "index" ? "" : label(page),raw(profile.name),raw(profile.secondaryName)].filter(Boolean).join(" · ");
  const descriptions = {index: profile.intro, research: config.interests?.[0]?.description,
    publications: work[0]?.title, education: config.education?.[0]?.degree, contact: profile.contactNote};
  return { title, description: raw(descriptions[page]) || title, content };
}

function start() {
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const legacy = { "#about": "index", "#research": "research", "#work": "publications",
    "#publications": "publications", "#education": "education", "#contact": "contact" };
  if (page === "index") {
    const redirect = () => {
      if (!Object.hasOwn(legacy, location.hash)) return false;
      location.replace("./" + legacy[location.hash] + ".html" + location.search);
      return true;
    };
    if (redirect()) return;
    window.addEventListener("hashchange", redirect);
  }
  const preview = window.self !== window.top && params.get("preview") === "1";
  let config = window.SITE_CONFIG;
  let saved;
  try {
    if (preview) config = JSON.parse(sessionStorage.getItem("ssj-preview-v1")) || config;
    else saved = localStorage.getItem("academic-language");
  } catch { /* Private tabs may block storage. */ }
  if (!config) return;
  const lang = [params.get("lang"), saved, config.defaultLanguage, "zh"].find(x => x === "zh" || x === "en");
  if (!preview && params.get("lang") === lang) {
    try { localStorage.setItem("academic-language",lang); } catch {}
  }
  const view = renderSite(config, page, lang, preview);
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.title = view.title;
  document.querySelector('meta[name="description"]').content = view.description;
  document.getElementById("site").innerHTML = view.content;
}

if (typeof module !== "undefined" && module.exports) module.exports = {pages, escapeHtml, renderSite};
else start();
