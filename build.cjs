"use strict";

// Keep the default and Japanese pages readable without JavaScript.
// Ordinary edits to site.config.js are picked up by app.js directly.
const fs = require("node:fs");
const path = require("node:path");
const {pages, languages, escapeHtml, renderSite} = require("./app.js");
global.window = {};
require("./site.config.js");
const config = window.SITE_CONFIG;
const defaultLang = Object.hasOwn(languages, config.defaultLanguage) ? config.defaultLanguage : "zh";
const check = process.argv.includes("--check");
if (!check) fs.mkdirSync(path.join(__dirname, "ja"), {recursive:true});

for (const inJaDir of [false, true]) {
  const lang = inJaDir ? "ja" : defaultLang;
  const root = inJaDir ? "../" : "./";
  for (const key of Object.keys(pages)) {
    const view = renderSite(config, key, lang, false, inJaDir);
    const html = `<!doctype html>
<html lang="${languages[lang].tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f7f3">
  <meta name="description" content="${escapeHtml(view.description)}">
  <title>${escapeHtml(view.title)}</title>
  <link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
  <link rel="alternate" hreflang="zh-CN" href="${root}${key}.html?lang=zh">
  <link rel="alternate" hreflang="en" href="${root}${key}.html?lang=en">
  <link rel="alternate" hreflang="ja" href="${root}ja/${key === "index" ? "" : key+".html"}">
  <link rel="stylesheet" href="${root}styles.css?v=3">
  <script defer src="${root}site.config.js?v=4"></script>
  <script defer src="${root}app.js?v=3"></script>${key === "index" ? `
  <link rel="stylesheet" href="${root}tpr.css?v=1">
  <script defer src="${root}tpr-model.js?v=1"></script>
  <script defer src="${root}tpr.js?v=1"></script>` : ""}
</head>
<body data-page="${key}"${inJaDir ? ' data-locale="ja"' : ""}>
<div id="site">
  ${view.content}
</div>
</body>
</html>
`;
    const file = path.join(__dirname, inJaDir ? "ja" : "", key + ".html");
    if (check) {
      if (fs.readFileSync(file, "utf8") !== html) throw new Error(file + " needs a refresh");
    } else fs.writeFileSync(file, html);
  }
}
