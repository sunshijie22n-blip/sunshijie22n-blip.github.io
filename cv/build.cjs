// Refresh the offline HTML snapshots after editing either main.tex.
const fs = require("node:fs");
const path = require("node:path");
const render = require("./resume.js");

for (const lang of ["zh", "en"]) {
  const zh = lang === "zh";
  const body = render(fs.readFileSync(path.join(__dirname, lang, "main.tex"), "utf8"), lang);
  const html = `<!doctype html>
<html lang="${zh ? "zh-CN" : "en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${zh ? "孙时捷 · 求职简历" : "Sun Shijie · Résumé"}</title>
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./resume.css?v=2">
  <link rel="alternate" hreflang="zh-CN" href="./zh.html">
  <link rel="alternate" hreflang="en" href="./en.html">
  <script defer src="./resume.js?v=3"></script>
</head>
<body>
  <nav aria-label="${zh ? "简历导航" : "Résumé navigation"}">
    <a href="../index.html">← ${zh ? "返回主页" : "Back to homepage"}</a>
    <a href="./${zh ? "en" : "zh"}.html" lang="${zh ? "en" : "zh-CN"}">${zh ? "English" : "中文"}</a>
  </nav>
  <main>
${body}
  </main>
</body>
</html>
`;
  fs.writeFileSync(path.join(__dirname,lang+".html"),html);
}
