"use strict";

// All five pages share the same navigation and data. This file also runs in Node
// to produce the HTML snapshots used by visitors without JavaScript.
const pages = {
  index: ["首页", "Home", "ホーム"],
  research: ["研究方向", "Research", "研究内容"],
  publications: ["论文", "Publications", "論文"],
  education: ["教育经历", "Education", "学歴"],
  contact: ["联系我", "Contact", "連絡先"]
};
const languages = {
  zh: { tag: "zh-CN", label: "中文", cv: "中文简历" },
  en: { tag: "en", label: "EN", cv: "English CV" },
  ja: { tag: "ja", label: "日本語", cv: "日本語の履歴書" }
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

function renderSite(config, page, lang, preview = false, inJaDir = false) {
  const en = lang === "en";
  const ja = lang === "ja";
  const t = (zh, english, japanese) => ja ? japanese : en ? english : zh;
  const raw = item => typeof item === "object" && item ? item[lang] || item.en || item.zh || item.ja || "" : item || "";
  const root = inJaDir ? "../" : "./";
  const cvUrl = key => {
    const url = resumeUrl(config.profile.cv?.[key]);
    if (!url.startsWith("./")) return url;
    const fromJa = ja && /^\.\/cv\/(zh|en)\.html$/.test(url);
    return root + url.slice(2) + (fromJa ? "?from=ja" : "");
  };
  const local = item => escapeHtml(raw(item));
  const profile = config.profile;
  const name = local(profile.name);
  const otherName = local(profile.secondaryName);
  const label = key => t(...pages[key]);
  const cvTarget = preview ? ' target="_blank" rel="noopener noreferrer"' : "";
  const cvLang = ja && !cvUrl("ja") ? "en" : lang;
  const cv = cvUrl(cvLang);
  const cvLabel = cvLang === "ja" ? "履歴書" : "英語版CV";
  const github = webUrl(profile.github);
  const project = webUrl(profile.repository);
  const email = /^[^\s@<>?&#%]+@[^\s@<>?&#%]+$/.test(profile.email) ? escapeHtml(profile.email) : "";
  const arrow = '<span aria-hidden="true">→</span>';
  const out = '<span class="out" aria-hidden="true">↗</span>';
  const href = (key, language = lang) => {
    const revision = key === "index" ? "v=tpr4" : "";
    if (language === "ja" && !preview) {
      const directory = inJaDir ? "./" : "./ja/";
      return directory + key + ".html" + (revision ? "?" + revision : "");
    }
    return `${root}${key}.html?${preview ? "preview=1&amp;" : ""}lang=${language}${revision ? "&amp;" + revision : ""}`;
  };
  const nav = Object.keys(pages).map(key =>
    `<a href="${href(key)}"${page === key ? ' aria-current="page"' : ""}>${label(key)}</a>`
  ).join("");
  const languageLinks = Object.entries(languages).map(([key, info]) =>
    `<a href="${href(page,key)}" lang="${info.tag}" hreflang="${info.tag}"${lang === key ? ' aria-current="true"' : ""}>${info.label}</a>`
  ).join('<span aria-hidden="true">/</span>');
  const ext = (url, text) => url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ${out}</a>` : "";
  const extraLinks = items => (items || []).map(link => {
    const url = webUrl(link.url);
    return ext(url, local(link.label) || url);
  }).join("");
  const paragraph = item => local(item) ? `<p>${local(item)}</p>` : "";
  const affiliation = [local(profile.institution),local(profile.lab)].filter(Boolean).join(ja ? "　" : " · ");
  const mail = email ? `<a href="mailto:${email}">${email}</a>` : "";
  const codeLink = ext(project, t("查看实验代码", "Experiment code", "実験コードを見る"));
  const work = config.works || [];
  const repository = project ? `<aside class="repository">
    <div><h2>${local(profile.repositoryTitle) || t("实验代码", "Research code", "実験コード")}</h2>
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
          <a class="primary" href="${href("publications")}">${t("查看论文","Publications","論文一覧")} ${arrow}</a>
          ${cv ? `<a href="${cv}"${cvTarget}>${t("查看简历","View CV",cvLabel)} ${arrow}</a>` : ""}
          <a href="${href("contact")}">${label("contact")} ${arrow}</a>
        </div>
        <a class="lab-jump" href="#tpr">${t("试试两阶段路由","Try two-phase routing","二段階ルーティングを試す")} ↓</a>
      </div>
      <div id="tpr" data-tpr data-research="${href("research")}" tabindex="-1">
        <div class="illustration">
        <img src="${root}assets/routing.svg" width="460" height="332" alt="${t("流量从源节点经两个中间节点分别到达目的节点", "Traffic takes two routes through different intermediate nodes from source to destination", "送信元から異なる中継ノードを経て宛先に至る二つの経路")}">
        <span class="caption"><span>${t("两阶段路由示意图", "Two-phase routing", "二段階ルーティングの例")}</span><a href="${href("index")}&amp;retry=1#tpr">${t("重新加载交互图","Reload demo","デモを再読み込み")} ↻</a></span>
        <noscript>${t("请启用 JavaScript 操作路由图。","Enable JavaScript to interact with the network.","操作するには JavaScript を有効にしてください。")}</noscript>
        </div>
      </div>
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
      ${cv ? `<a class="primary" href="${cv}"${cvTarget}>${t("查看完整简历","View full CV",cvLabel + "を見る")} ${arrow}</a>` : ""}`;
  }

  function contact() {
    const row = (title, value) => value ? `<div><dt>${title}</dt><dd class="links">${value}</dd></div>` : "";
    const cvs = Object.entries(languages).map(([key, info]) => {
      const url = cvUrl(key);
      const description = ja ? { zh: "中国語版CV", en: "英語版CV", ja: "日本語版CV" }[key] : info.cv;
      return url ? `<a href="${url}"${cvTarget} lang="${ja ? "ja" : info.tag}" hreflang="${info.tag}">${description} ${arrow}</a>` : "";
    }).join("");
    return `<div class="contact-note">${paragraph(profile.contactNote)}</div><dl class="addresses">
      ${row(t("邮箱","Email","メール"), mail)}
      ${row(t("所在单位","Affiliation","所属"), affiliation)}
      ${row("GitHub", ext(github, github.replace(/^https?:\/\/github\.com\//i, "")))}
      ${row(t("相关链接","Links","関連リンク"), extraLinks(config.links))}
      ${row(t("简历","CV","履歴書"), cvs)}
    </dl>`;
  }

  const views = {index: home, research, publications, education, contact};
  const heading = page === "index" ? "" :
    `<h1 class="heading">${label(page)}<span class="period" aria-hidden="true">.</span></h1>`;
  const content = `<a class="skip" href="#main">${t("跳至正文","Skip to content","本文へ移動")}</a>
  <header class="masthead">
    <a class="brand" href="${href("index")}" aria-label="${name} · ${label("index")}">
      <img src="${root}assets/favicon.svg" alt="" width="42" height="42"><span>${name}</span>
    </a>
    <nav aria-label="${t("主导航", "Main navigation", "メインメニュー")}">${nav}</nav>
    <div class="tools">
      ${cv ? `<a class="cv" href="${cv}"${cvTarget}>${t("简历", "CV",cvLabel)}</a>` : ""}
      <div class="language" role="group" aria-label="${t("语言", "Language", "表示言語")}">${languageLinks}</div>
    </div>
  </header>
  <main id="main" class="${page === "index" ? "cover" : "inner"}">
    ${config.draft ? `<p class="draft">${t("草稿 · 内容尚在更新中","Draft · Work in progress","下書き・更新中")}</p>` : ""}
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
  const inJaDir = document.body.dataset.locale === "ja";
  const lang = [params.get("lang"), inJaDir ? "ja" : null, saved, config.defaultLanguage, "zh"]
    .find(x => Object.hasOwn(languages, x));
  if (!preview && (inJaDir || params.get("lang") === lang)) {
    try { localStorage.setItem("academic-language",lang); } catch {}
  }
  const view = renderSite(config, page, lang, preview, inJaDir);
  document.documentElement.lang = languages[lang].tag;
  document.title = view.title;
  document.querySelector('meta[name="description"]').content = view.description;
  document.getElementById("site").innerHTML = view.content;
  if (page === "index" && typeof mountTPR === "function") {
    mountTPR(document.querySelector("[data-tpr]"), lang, preview);
    // When the demo was opened directly, keep it in view across languages.
    function syncExperimentLinks() {
      for (const link of document.querySelectorAll(".language a")) {
        link.hash = location.hash === "#tpr" ? "#tpr" : "";
      }
    }
    syncExperimentLinks();
    window.addEventListener("hashchange", syncExperimentLinks);
  }
}

if (typeof module !== "undefined" && module.exports) module.exports = {pages, languages, escapeHtml, renderSite};
else start();
