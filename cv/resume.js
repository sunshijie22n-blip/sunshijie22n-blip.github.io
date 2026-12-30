// Read only the CV commands defined in main.tex. Treat all arguments as text.
function renderResume(source, lang = "en") {
  const body = source.match(/^\s*\\begin\{document\}([\s\S]*?)^\s*\\end\{document\}/m)?.[1];
  if (!body) throw new Error("Missing CV body");
  const plain = value => value.replace(/\\([%&#_$])/g, "$1").replace(/~/g, " ").trim();
  const escape = value => value.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const result = [];
  let list = false;
  let paper = false;
  const closeList = () => {
    if (list) result.push("</ul>");
    list = false;
  };
  const closePaper = () => {
    closeList();
    if (paper) result.push("</article>");
    paper = false;
  };
  for (const line of body.split(/\r?\n/)) {
    const match = line.trim().match(/^\\cv([a-zA-Z]+)(.*)$/);
    if (!match) continue;
    const tag = match[1];
    const fields = Array.from(match[2].matchAll(/\{([^{}]*)\}/g), part => escape(plain(part[1])));
    const [a,b,c] = fields;
    const count = {Name:2, Contact:3, Section:1, Entry:2, Text:1, Point:1, Skill:2, Paper:3, Code:2,
      Topic:1, Status:2, Detail:2}[tag];
    if (fields.length !== count) throw new Error("Bad CV command: " + tag);
    if (tag !== "Point" && tag !== "Detail") closePaper();
    if (tag === "Topic") result.push('<p class="topic">' + a + '</p>');
    if (tag === "Status") result.push('<div class="row"><span>' + a + '</span><a href="mailto:' + b + '">' + b + '</a></div>');
    if (tag === "Detail") {
      closeList();
      result.push('<div class="finding"><strong>' + a + '</strong> ' + b + '</div>');
    }
    if (tag === "Name") result.push('<header class="row"><h1>' + a + '</h1><p class="role">' + b + '</p></header>');
    if (tag === "Contact") {
      const links = fields.map((field,i) => field && '<a href="' + (i ? "https://" : "mailto:") + field + '">' + field + '</a>');
      result.push('<address>' + links.filter(Boolean).join('') + '</address>');
    }
    if (tag === "Section") result.push('<h2>' + a + '</h2>');
    if (tag === "Code") result.push('<p class="code-link">' + a + ' <a href="https://' + b + '">' + b + '</a></p>');
    if (tag === "Entry") result.push('<div class="row entry"><h3>' + a + '</h3><span>' + b + '</span></div>');
    if (tag === "Text") result.push('<p>' + a + '</p>');
    if (tag === "Skill") result.push('<p class="skill"><strong>' + a + '</strong> ' + b + '</p>');
    if (tag === "Point") {
      if (!list) result.push('<ul>');
      list = true;
      result.push('<li>' + a + '</li>');
    }
    if (tag === "Paper") {
      paper = true;
      result.push("<article>");
      if (lang === "zh" || lang === "ja") {
        result.push('<div class="row"><h3>' + a + '</h3><span>' + b + '</span></div><p lang="en"><i>' + c + '</i></p>');
      } else {
        result.push('<h3>' + c + '</h3><div class="row"><i>' + a + '</i><span>' + b + '</span></div>');
      }
    }
  }
  closePaper();
  if (!result.length) throw new Error("Empty CV");
  return result.join("\n");
}

if (typeof document === "undefined") {
  module.exports = renderResume;
} else {
  const lang = document.documentElement.lang.split("-")[0];
  const file = document.body.dataset.document === "research" ? "research.tex" : "main.tex";
  // Switching CVs should not change the language of the Japanese homepage.
  const fromJa = new URLSearchParams(location.search).get("from") === "ja";
  if (fromJa && lang !== "ja") {
    const home = document.querySelector(".home-link");
    if (home) {
      home.href = "../ja/index.html?v=tpr5";
      home.lang = "ja";
      home.textContent = "← 日本語のホームに戻る";
    }
    for (const alternate of document.querySelectorAll(".languages a:not([lang=ja])")) {
      alternate.href += "?from=ja";
    }
  } else {
    try { localStorage.setItem("academic-language",lang); } catch {}
  }
  // Local files and browsers without JavaScript use the pre-rendered copy.
  if (/^https?:$/.test(location.protocol)) {
    fetch("./" + lang + "/" + file, {cache:"no-cache"})
      .then(response => {
        if (!response.ok) throw new Error("Cannot read source");
        return response.text();
      })
      .then(tex => {
        const markup = renderResume(tex, lang);
        const main = document.querySelector("main");
        if (main.innerHTML.trim() !== markup) main.innerHTML = markup;
      })
      .catch(() => { /* Keep the readable HTML if the source is unavailable. */ });
  }
}
