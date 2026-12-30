"use strict";

// Optional refresh for search engines, offline readers and browsers without JS.
// Ordinary edits to site.config.js are picked up by app.js directly.
const fs = require("node:fs");
const path = require("node:path");
const {pages, escapeHtml, renderSite} = require("./app.js");
global.window = {};
require("./site.config.js");
const config = window.SITE_CONFIG;
const lang = config.defaultLanguage === "en" ? "en" : "zh";
const check = process.argv.includes("--check");

for (const key of Object.keys(pages)) {
  const view = renderSite(config, key, lang);
  const html = `<!doctype html>
<html lang="${lang === "zh" ? "zh-CN" : "en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f7f3">
  <meta name="description" content="${escapeHtml(view.description)}">
  <title>${escapeHtml(view.title)}</title>
  <link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./styles.css?v=pages1">
  <script defer src="./site.config.js"></script>
  <script defer src="./app.js?v=pages1"></script>
</head>
<body data-page="${key}">
<div id="site">
  ${view.content}
</div>
</body>
</html>
`;
  const file = path.join(__dirname, key + ".html");
  if (check) {
    if (fs.readFileSync(file,"utf8") !== html) throw new Error(key + ".html needs a refresh");
  } else fs.writeFileSync(file, html);
}
