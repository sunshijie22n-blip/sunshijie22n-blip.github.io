// Read only the CV commands defined in main.tex. Treat all arguments as text.
function renderResume(source) {
  const body = source.match(/^\s*\\begin\{document\}([\s\S]*?)^\s*\\end\{document\}/m)?.[1];
  if (!body) throw new Error("Missing CV body");
  const plain = value => value.replace(/\\([%&#_$])/g, "$1").replace(/~/g, " ").trim();
  const escape = value => value.replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const result = [];
  let list = false;
  const closeList = () => {
    if (list) result.push("</ul>");
    list = false;
  };
  for (const line of body.split(/\r?\n/)) {
    const match = line.trim().match(/^\\cv([a-zA-Z]+)(.*)$/);
    if (!match) continue;
    const tag = match[1];
    const fields = Array.from(match[2].matchAll(/\{([^{}]*)\}/g), part => escape(plain(part[1])));
    const [a,b,c] = fields;
    const count = {Name:2, Contact:3, Section:1, Entry:2, Text:1, Point:1, Skill:2, Paper:3}[tag];
    if (fields.length !== count) throw new Error("Bad CV command: " + tag);
    if (tag !== "Point") closeList();
    if (tag === "Name") result.push('<header class="row"><h1>' + a + '</h1><p class="role">' + b + '</p></header>');
    if (tag === "Contact") {
      const links = fields.map((field,i) => field && '<a href="' + (i ? "https://" : "mailto:") + field + '">' + field + '</a>');
      result.push('<address>' + links.filter(Boolean).join('') + '</address>');
    }
    if (tag === "Section") result.push('<h2>' + a + '</h2>');
    if (tag === "Entry") result.push('<div class="row entry"><h3>' + a + '</h3><span>' + b + '</span></div>');
    if (tag === "Text") result.push('<p>' + a + '</p>');
    if (tag === "Skill") result.push('<p class="skill"><strong>' + a + '</strong> ' + b + '</p>');
    if (tag === "Point") {
      if (!list) result.push('<ul>');
      list = true;
      result.push('<li>' + a + '</li>');
    }
    if (tag === "Paper") result.push('<article><div class="row"><h3>' + a + '</h3><span>' + b + '</span></div><p lang="en">' + c + '</p></article>');
  }
  closeList();
  if (!result.length) throw new Error("Empty CV");
  return result.join("\n");
}

if (typeof document === "undefined") {
  module.exports = renderResume;
} else {
  const lang = document.documentElement.lang.startsWith("zh") ? "zh" : "en";
  try { localStorage.setItem("academic-language",lang); } catch {}
  // Local files and browsers without JavaScript use the pre-rendered copy.
  if (/^https?:$/.test(location.protocol)) {
    fetch("./" + lang + "/main.tex", {cache:"no-cache"})
      .then(response => {
        if (!response.ok) throw new Error("Cannot read source");
        return response.text();
      })
      .then(tex => {
        const markup = renderResume(tex);
        const main = document.querySelector("main");
        if (main.innerHTML.trim() !== markup) main.innerHTML = markup;
      })
      .catch(() => { /* Keep the readable HTML if the source is unavailable. */ });
  }
}
