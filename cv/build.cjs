// Refresh the readable HTML copies after changing the LaTeX sources.
const fs = require("node:fs");
const path = require("node:path");
const render = require("./resume.js");
const versions = {
  zh: {tag:"zh-CN", label:"中文", title:"孙时捷 · 求职简历", nav:"简历导航", back:"返回主页"},
  en: {tag:"en", label:"English", title:"Sun Shijie · Résumé", nav:"Résumé navigation", back:"Back to homepage"},
  ja: {tag:"ja", label:"日本語", title:"SUN Shijie · 履歴書", nav:"履歴書のナビゲーション", back:"ホームに戻る"}
};

for (const page of ["zh", "en", "ja", "ja-research"]) {
  const summary = page === "ja-research";
  const lang = summary ? "ja" : page;
  const info = versions[lang];
  const source = lang + (summary ? "/research.tex" : "/main.tex");
  const body = render(fs.readFileSync(path.join(__dirname,source), "utf8"),lang);
  const alternatives = Object.entries(versions).map(([code,v]) =>
    `  <link rel="alternate" hreflang="${v.tag}" href="./${code}.html">`).join("\n");
  const languageNav = Object.entries(versions).map(([code,v]) => {
    if (code === lang) return `<span lang="${v.tag}" aria-current="true">${v.label}</span>`;
    return `<a href="./${code}.html${lang === "ja" ? "?from=ja" : ""}" lang="${v.tag}" hreflang="${v.tag}">${v.label}</a>`;
  }).join("");
  const tabs = lang === "ja" ? `
    <div class="papers"><a href="./ja.html"${summary ? "" : ' aria-current="page"'}>履歴書</a><a href="./ja-research.html"${summary ? ' aria-current="page"' : ""}>研究概要</a></div>` : "";
  const html = `<!doctype html>
<html lang="${info.tag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${summary ? "SUN Shijie · 研究概要" : info.title}</title>
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./resume.css?v=4">
${summary ? '  <link rel="related" href="./ja.html" lang="ja" title="履歴書">' : alternatives}
  <script defer src="./resume.js?v=lab2"></script>
</head>
<body data-document="${summary ? "research" : "main"}">
  <nav aria-label="${info.nav}">
    <a class="home-link" href="${lang === "ja" ? "../ja/index.html?v=lab2" : "../index.html?v=lab2"}">← ${info.back}</a>${tabs}
    <div class="languages">${languageNav}</div>
  </nav>
  <main>
${body}
  </main>
</body>
</html>
`;
  const file=path.join(__dirname,page+".html");
  if (process.argv.includes("--check")) {
    if (fs.readFileSync(file,"utf8") !== html) throw new Error(page+".html needs a refresh");
  } else fs.writeFileSync(file,html);
}
