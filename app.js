(() => {
  "use strict";
  const config = window.SITE_CONFIG;
  if (!config) return;
  const strings = {
    zh: {
      skip: "跳转至正文", profileLabel: "个人资料", navigationLabel: "主导航", filterLabel: "筛选作品",
      aboutNav: "关于我", researchNav: "研究兴趣", workNav: "论文与项目", educationNav: "教育经历", contactNav: "联系我",
      sidebarNote: "研究、学习与记录。", welcome: "欢迎来到我的个人主页", exploreWork: "查看论文与项目", downloadCV: "下载简历", cvTitle: "学术简历", getInTouch: "联系我",
      researchTitle: "研究兴趣", researchSubtitle: "RESEARCH INTERESTS", workTitle: "论文与项目", workSubtitle: "SELECTED WORK",
      educationTitle: "教育经历", educationSubtitle: "EDUCATION", contactTitle: "联系我", contactSubtitle: "GET IN TOUCH",
      allFilter: "全部", publicationsFilter: "论文", projectsFilter: "项目", contactNote: "欢迎交流研究与项目。", backToTop: "回到顶部",
      workEmpty: "论文与项目信息正在整理。", workEmptyNote: "核对后将在这里更新。", filterEmpty: "这个分类下暂时没有条目。",
      educationEmpty: "教育经历待补充。", educationEmptyNote: "学校、学位与在读时间核实后更新。",
      interestsEmpty: "研究兴趣待补充。", draftNote: "预览草稿：学校、经历及论文信息待核对。"
    },
    en: {
      skip: "Skip to content", profileLabel: "Profile", navigationLabel: "Main navigation", filterLabel: "Filter work",
      aboutNav: "About", researchNav: "Research", workNav: "Selected work", educationNav: "Education", contactNav: "Contact",
      sidebarNote: "Research, learning, and notes.", welcome: "WELCOME TO MY PERSONAL WEBSITE", exploreWork: "Explore my work", downloadCV: "Download CV", cvTitle: "Academic CV", getInTouch: "Get in touch",
      researchTitle: "Research interests", researchSubtitle: "", workTitle: "Selected work", workSubtitle: "",
      educationTitle: "Education", educationSubtitle: "", contactTitle: "Contact", contactSubtitle: "",
      allFilter: "All", publicationsFilter: "Publications", projectsFilter: "Projects", contactNote: "Always happy to discuss research and projects.", backToTop: "Back to top",
      workEmpty: "Publication and project details are being prepared.", workEmptyNote: "Details will be added after verification.", filterEmpty: "No entries in this category yet.",
      educationEmpty: "Education details to be added.", educationEmptyNote: "Institution, degree, and dates will be updated after verification.",
      interestsEmpty: "Research interests to be added.", draftNote: "Draft preview: institution, education, and publication details await verification."
    }
  };
  let language = config.defaultLanguage === "en" ? "en" : "zh";
  try { const saved = localStorage.getItem("academic-language"); if (saved === "zh" || saved === "en") language = saved; } catch { /* Local storage can be disabled. */ }
  let filter = "all";
  const localized = value => typeof value === "string" ? value : value?.[language] || value?.zh || value?.en || "";
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const setText = (id, value) => { document.getElementById(id).textContent = localized(value); };
  const safeURL = (value, allowRelative = false) => {
    if (typeof value !== "string" || !value.trim()) return null;
    const raw = value.trim();
    try {
      const url = new URL(raw, document.baseURI);
      if (/^https?:$/.test(url.protocol)) return url.href;
      if (allowRelative && url.protocol === "file:" && !/^[a-z][a-z0-9+.-]*:/i.test(raw)) return raw;
    } catch { /* Ignore invalid links. */ }
    return null;
  };
  const setCVDownload = (anchor, value, cvLanguage) => {
    const href = safeURL(value, true);
    anchor.hidden = !href;
    if (!href) { anchor.removeAttribute("href"); return false; }
    anchor.href = href;
    anchor.download = `Sun-Shijie-CV-${cvLanguage.toUpperCase()}.pdf`;
    anchor.type = "application/pdf";
    anchor.setAttribute("aria-label", cvLanguage === "zh" ? "下载中文简历（PDF）" : "Download English CV (PDF)");
    return true;
  };
  const link = (label, value) => {
    const href = safeURL(value);
    if (!href) return null;
    const a = el("a", "", localized(label));
    a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.append(el("span", "", "↗"));
    a.lastChild.setAttribute("aria-hidden", "true");
    return a;
  };
  const empty = (title, note) => {
    const box = el("div", "empty-state");
    box.append(el("p", "", title));
    if (note) box.append(el("span", "", note));
    return box;
  };
  function renderWork() {
    const root = document.getElementById("work-list");
    root.replaceChildren();
    const works = config.works || [];
    document.getElementById("work-filters").hidden = new Set(works.map(work => work.kind)).size < 2;
    document.querySelectorAll("[data-filter]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
    const selected = works.filter(work => filter === "all" || work.kind === filter);
    if (!selected.length) {
      root.append(empty(works.length ? strings[language].filterEmpty : strings[language].workEmpty, works.length ? "" : strings[language].workEmptyNote));
      return;
    }
    selected.forEach(work => {
      const article = el("article", "work-item");
      article.append(el("div", "work-year", work.year));
      const body = el("div", "work-body");
      body.append(el("h3", "", localized(work.title)));
      if (work.authors) body.append(el("p", "work-authors", localized(work.authors)));
      if (localized(work.venue)) body.append(el("p", "work-venue", localized(work.venue)));
      if (localized(work.description)) body.append(el("p", "work-description", localized(work.description)));
      const links = el("div", "work-links");
      (work.links || []).forEach(item => { const a = link(item.label, item.url); if (a) links.append(a); });
      if (links.children.length) body.append(links);
      article.append(body); root.append(article);
    });
  }
  function render() {
    const text = strings[language];
    const profile = config.profile;
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.title = `${localized(profile.name)} · ${language === "zh" ? "学术主页" : "Academic homepage"}`;
    document.querySelector('meta[name="description"]').content = `${localized(profile.name)} — ${localized(profile.field)}. ${localized(profile.intro)}`;
    document.querySelectorAll("[data-i18n]").forEach(node => { node.textContent = text[node.dataset.i18n] || ""; });
    document.querySelectorAll("[data-aria]").forEach(node => { node.setAttribute("aria-label", text[node.dataset.aria]); });
    document.querySelectorAll("[data-language]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === language)));
    setText("sidebar-name", profile.name); setText("sidebar-secondary", profile.secondaryName);
    setText("sidebar-field", profile.field); setText("sidebar-institution", profile.institution);
    document.getElementById("sidebar-institution").hidden = !localized(profile.institution);
    const name = document.getElementById("hero-name");
    name.textContent = localized(profile.name); name.append(el("span", "name-dot", "."));
    document.querySelector(".identity").setAttribute("aria-label", `${localized(profile.name)} · ${text.aboutNav}`);
    setText("hero-secondary", profile.secondaryName); setText("hero-field", profile.field); setText("hero-intro", profile.intro);
    const cvPaths = typeof profile.cv === "string" ? { zh: profile.cv, en: profile.cv } : profile.cv || {};
    setCVDownload(document.getElementById("cv-link"), cvPaths[language], language);
    const hasEnglishCV = setCVDownload(document.getElementById("cv-en-link"), cvPaths.en, "en");
    const hasChineseCV = setCVDownload(document.getElementById("cv-zh-link"), cvPaths.zh, "zh");
    document.getElementById("cv-downloads").hidden = !hasEnglishCV && !hasChineseCV;
    const research = document.getElementById("research-list"); research.replaceChildren();
    (config.interests || []).forEach(item => {
      const row = el("div", "interest-item");
      const mark = el("span", "interest-mark", "↗"); mark.setAttribute("aria-hidden", "true");
      const body = el("div"); body.append(el("h3", "", localized(item.title)));
      if (localized(item.description)) body.append(el("p", "", localized(item.description)));
      row.append(mark, body); research.append(row);
    });
    if (!research.children.length) research.append(empty(text.interestsEmpty));
    renderWork();
    const education = document.getElementById("education-list"); education.replaceChildren();
    (config.education || []).forEach(item => {
      const article = el("article", "education-item"); article.append(el("div", "education-period", localized(item.period)));
      const body = el("div"); body.append(el("h3", "", localized(item.institution)), el("p", "education-degree", localized(item.degree)));
      if (localized(item.note)) body.append(el("p", "education-note", localized(item.note)));
      article.append(body); education.append(article);
    });
    if (!education.children.length) education.append(empty(text.educationEmpty, text.educationEmptyNote));
    const email = document.getElementById("contact-email"); email.hidden = !profile.email;
    if (profile.email) { email.textContent = profile.email; email.href = `mailto:${profile.email}`; const arrow = el("span", "", "↗"); arrow.setAttribute("aria-hidden", "true"); email.append(arrow); }
    const contactLinks = document.getElementById("contact-links"); contactLinks.replaceChildren();
    const github = link("GitHub", profile.github);
    const sideGitHub = document.getElementById("sidebar-github"); sideGitHub.hidden = !github;
    if (github) { contactLinks.append(github); sideGitHub.href = github.href; }
    (config.links || []).forEach(item => { const a = link(item.label, item.url); if (a) contactLinks.append(a); });
    setText("footer-name", profile.name?.en || profile.name);
    document.getElementById("year").textContent = String(new Date().getFullYear());
    document.getElementById("draft-note").hidden = !config.draft;
  }
  document.querySelectorAll("[data-language]").forEach(button => button.addEventListener("click", () => {
    language = button.dataset.language;
    try { localStorage.setItem("academic-language", language); } catch { /* Continue without storage. */ }
    render();
  }));
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => { filter = button.dataset.filter; renderWork(); }));
  render();
  const sections = [...document.querySelectorAll("main > section")];
  const navLinks = [...document.querySelectorAll(".section-nav a")];
  let queued = false;
  function updateNavigation() {
    queued = false;
    let current = sections[0];
    sections.forEach(section => { if (section.getBoundingClientRect().top <= window.innerHeight * .32) current = section; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) current = sections[sections.length - 1];
    navLinks.forEach(a => {
      const active = a.hash === `#${current.id}`;
      a.classList.toggle("is-active", active);
      if (active) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(updateNavigation); } }, { passive: true });
  window.addEventListener("resize", updateNavigation);
  updateNavigation();
})();
