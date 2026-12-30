(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const config = window.SITE_CONFIG;
  if (!config?.profile) {
    $("loading").textContent = "无法读取个人资料。请检查同目录下的 site.config.js 是否完整。";
    return;
  }
  $("loading").remove();
  const profile = config.profile;
  const languages = { zh: "中文", en: "English", ja: "日本語" };
  const pageLabels = { zh: "中文页", en: "英文页", ja: "日文页" };
  const codes = Object.keys(languages);
  const pageCode = lang => codes.find(code => code === lang?.split("-")[0]) || "zh";
  const previewKey = "ssj-preview-v1";
  let current, dirty = false;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(title, action, style) {
    const node = element("button", title, style);
    node.type = "button";
    node.onclick = action;
    return node;
  }

  // 简历可用站内路径，其余链接使用完整网址。
  function checkLink(value, kind) {
    if (!value) return "";
    if (kind === "cv" && /^(?:\.\/|\/)(?!\/)[^\s\\]+$/.test(value)) return "";
    if (/^https?:\/\/[^\s\\]+$/i.test(value)) {
      try {
        const url = new URL(value);
        if (!url.username && !url.password) {
          if (kind !== "repo") return "";
          if (url.hostname === "github.com" && /^\/[^/]+\/[^/]+/.test(url.pathname)) return "";
        }
      } catch { /* 下方统一提示 */ }
    }
    if (kind === "repo") return "请填写完整的 GitHub 项目网址，或留空。";
    if (kind === "cv") return "请填写以 ./ 或 / 开头的站内路径，或完整的 https:// 网址。";
    return "请填写以 https:// 或 http:// 开头的完整网址。";
  }

  function field(data, key, title, options = {}) {
    const { rows, lang, link, choices, type = "text", required = false } = options;
    const label = element("label", title);
    const input = element(rows ? "textarea" : choices ? "select" : "input");
    if (choices) {
      for (const [value, name] of Object.entries(choices)) input.append(new Option(name, value));
    } else if (rows) input.rows = rows;
    else input.type = type;
    if (lang) {
      label.append(element("small", pageLabels[lang]));
      input.lang = lang === "zh" ? "zh-CN" : lang;
    }
    input.required = required;
    input.autocomplete = "off";
    if (link) input.inputMode = "url";
    const read = () => link || type === "email" ? input.value.trim() : input.value;
    const validate = () => {
      if (required && !read().trim()) input.setCustomValidity("请填写此项或删除该条目。");
      else input.setCustomValidity(link ? checkLink(read(), link) : "");
    };
    input.value = data[key] ?? "";
    input.oninput = () => {
      validate();
      data[key] = read();
      dirty = true;
    };
    validate();
    label.append(input);
    return label;
  }

  const blank = (value = "") => Object.fromEntries(codes.map(code => [code, value]));
  function localized(item, key, title, options = {}) {
    // 旧配置可缺少日文，或为多种语言共用同一段文字。
    const prior = item[key];
    const text = typeof prior === "string" ? blank(prior) : prior || blank();
    const row = element("div", "", "localized");
    for (const lang of codes) row.append(field(text, lang, title, { ...options, lang }));
    const validate = () => {
      if (options.needsText) {
        const filled = codes.some(code => text[code]?.trim());
        row.querySelector("input,textarea").setCustomValidity(filled ? "" : "请至少填写一种语言的" + title + "。");
      }
    };
    row.oninput = () => { item[key] = text; validate(); };
    validate();
    return row;
  }

  function collection(items, title, create, fields) {
    const wrapper = element("div");
    const list = element("div");
    function render(focusAt) {
      list.replaceChildren();
      items.forEach((item, i) => {
        const box = element("section", "", "block");
        const heading = element("div", "", "row");
        const name = title + " " + (i + 1);
        const actions = element("div", "", "actions");
        function move(offset) {
          items.splice(i, 1);
          items.splice(i + offset, 0, item);
          dirty = true;
          render(i + offset);
        }
        const up = button("上移", () => move(-1));
        const down = button("下移", () => move(1));
        up.disabled = i === 0;
        down.disabled = i === items.length - 1;
        const remove = button("删除", () => {
          if (!confirm("确定删除“" + name + "”及其全部内容吗？")) return;
          items.splice(i, 1);
          dirty = true;
          render(Math.min(i, items.length - 1));
        }, "remove");
        for (const action of [up, down, remove]) {
          action.setAttribute("aria-label", action.textContent + name);
          actions.append(action);
        }
        heading.append(element("h3", name), actions);
        box.append(heading, ...fields(item));
        list.append(box);
      });
      if (focusAt !== undefined) {
        const target = list.children[focusAt]?.querySelector("input,textarea,select") || add;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "center" });
      }
    }
    const add = button("＋ 添加" + title, () => {
      items.push(create());
      dirty = true;
      render(items.length - 1);
    });
    wrapper.append(list, add);
    render();
    return wrapper;
  }

  function links(items, name) {
    return collection(items, name, () => ({ label: blank(), url: "" }), item => [
      localized(item, "label", "链接文字", { needsText: true }),
      field(item, "url", "网址", { link: "url", required: true })
    ]);
  }

  const sections = [];
  function select(section) {
    current = section;
    for (const s of sections) {
      s.tab.setAttribute("aria-pressed", String(s === current));
      s.panel.hidden = s !== current;
    }
  }
  function section(page, title, ...content) {
    const panel = element("section");
    panel.id = "edit-" + page;
    const tab = button(title, () => {
      select(entry);
      window.scrollTo(0, 0);
    });
    const entry = { page, title, panel, tab };
    sections.push(entry);
    tab.setAttribute("aria-controls", panel.id);
    panel.append(element("h2", title), ...content);
    $("sections").append(tab);
    $("panels").append(panel);
  }

  const bio = element("div", "", "block");
  bio.append(
    localized(profile, "name", "姓名", { needsText: true }),
    localized(profile, "secondaryName", "另一种语言的姓名"),
    localized(profile, "field", "身份与专业"),
    localized(profile, "institution", "学校与院系"),
    localized(profile, "lab", "实验室（可选）"),
    localized(profile, "intro", "个人简介", { rows: 5 })
  );
  const settings = element("div", "", "block");
  const draft = element("label", "显示草稿提示（提交后内容仍会公开）");
  const check = element("input");
  check.type = "checkbox";
  check.checked = Boolean(config.draft);
  check.onchange = () => { config.draft = check.checked; dirty = true; };
  draft.prepend(check);
  settings.append(
    element("h3", "网站设置"),
    field(config, "defaultLanguage", "首次访问时的语言", { choices: languages }),
    localized(profile, "cv", "简历页面地址", { link: "cv" }),
    element("p", "在这里修改三种语言的简历入口。简历正文在 cv 目录下，日文简历和研究概要分别对应 ja/main.tex 和 ja/research.tex。"),
    draft
  );
  section("index", "个人资料", bio, settings);
  const code = element("div", "", "block");
  code.append(
    element("h3", "实验代码（显示在研究方向与论文页）"),
    field(profile, "repository", "GitHub 项目网址（留空隐藏）", { link: "repo" }),
    localized(profile, "repositoryTitle", "项目名称"),
    localized(profile, "repositoryNote", "实验说明", { rows: 2 })
  );
  section("research", "研究方向", collection(config.interests ??= [], "研究方向",
    () => ({ title: blank(), description: blank() }), item => [
      localized(item, "title", "研究方向", { needsText: true }),
      localized(item, "description", "简介", { rows: 3 })
    ]), code);
  section("publications", "论文", collection(config.works ??= [], "论文",
    () => ({ kind: "publication", year: "", title: blank(), authors: "", venue: blank(), description: blank(), links: [] }),
    item => [
      field(item, "year", "年份"),
      localized(item, "title", "题目", { rows: 2, needsText: true }),
      field(item, "authors", "作者（按署名顺序）"),
      localized(item, "venue", "会议、期刊或投稿状态"),
      localized(item, "description", "研究问题、方法与结果", { rows: 4 }),
      links(item.links ??= [], "论文链接")
    ]));
  section("education", "教育经历", collection(config.education ??= [], "教育经历",
    () => ({ period: "", institution: blank(), degree: blank(), note: blank() }), item => [
      field(item, "period", "起止年月"),
      localized(item, "institution", "学校", { needsText: true }),
      localized(item, "degree", "学位与专业"),
      localized(item, "note", "补充说明", { rows: 2 })
    ]));
  const contact = element("div", "", "block");
  contact.append(
    field(profile, "email", "公开邮箱", { type: "email" }),
    field(profile, "github", "GitHub 个人主页", { link: "url" }),
    localized(profile, "contactNote", "联系说明", { rows: 3 })
  );
  section("contact", "联系方式", contact, links(config.links ??= [], "其他链接"));
  select(sections[0]);

  function valid() {
    for (const s of sections) {
      const invalid = s.panel.querySelector(":invalid");
      if (invalid) {
        select(s);
        invalid.focus();
        invalid.reportValidity();
        return false;
      }
    }
    return true;
  }
  document.querySelectorAll("[data-close]").forEach(b => {
    b.onclick = () => b.closest("dialog").close();
  });
  const preview = $("preview");
  const frame = preview.querySelector("iframe");
  let previewPage;
  function updatePreview(section, lang) {
    previewPage = section.page;
    $("preview-title").textContent = section.title + "预览";
    for (const code of codes) $(code).setAttribute("aria-pressed", String(code === lang));
  }
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    const section = sections.find(s => s.page === doc?.body?.dataset.page);
    if (section) updatePreview(section, pageCode(doc.documentElement.lang));
  });
  function showPage(lang) {
    frame.src = "./" + previewPage + ".html?preview=1&lang=" + lang + "&v=lab2";
  }
  for (const code of codes) $(code).onclick = () => showPage(code);
  $("view").onclick = () => {
    if (!valid()) return;
    try { sessionStorage.setItem(previewKey, JSON.stringify(config)); }
    catch {
      alert("浏览器阻止了临时存储，暂时无法预览。请在网站中打开编辑器并允许网站存储。");
      return;
    }
    const lang = pageCode(config.defaultLanguage);
    updatePreview(current, lang);
    showPage(lang);
    preview.showModal();
  };
  preview.onclose = () => {
    frame.removeAttribute("src");
    try { sessionStorage.removeItem(previewKey); } catch { /* 浏览器可能禁止存储。 */ }
  };

  const source = $("source");
  $("export").onclick = () => {
    if (!valid()) return;
    const json = JSON.stringify(config, null, 2).replaceAll("<", "\\u003c");
    source.value = "window.SITE_CONFIG = " + json + ";\n";
    $("result").textContent = "";
    $("publish").showModal();
  };
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(source.value);
      $("result").textContent = "已复制。请在 GitHub 替换文件内容并提交。";
      dirty = false;
    } catch {
      source.focus();
      source.select();
      $("result").textContent = "已选中全部内容。请按 ⌘C 或 Ctrl+C 复制，手机上可长按复制。";
    }
  };
  $("download").onclick = () => {
    const url = URL.createObjectURL(new Blob([source.value], { type: "text/javascript;charset=utf-8" }));
    const link = element("a");
    link.href = url;
    link.download = "site.config.js";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    dirty = false;
    $("result").textContent = "下载仅保存本地副本。要更新网站，请在 GitHub 提交文件。";
  };
  window.addEventListener("beforeunload", event => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });
  $("view").disabled = $("export").disabled = false;
})();
