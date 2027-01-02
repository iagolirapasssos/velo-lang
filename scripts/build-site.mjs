// Builds the website (home, playground, docs) into _site/ for GitHub Pages.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { VERSION } from "../src/compiler/index.js";
import { I18N } from "../web/assets/app.js";
import { writeReference } from "./docs-reference.mjs";
import { ORDER, TRANSLATIONS, pageIn, reportStale } from "./docs-i18n.mjs";
import { PARTS, blockInfo, chaptersOf, readChapter } from "./book.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "_site");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "docs"), { recursive: true });
fs.cpSync(path.join(root, "web/assets"), path.join(out, "assets"), { recursive: true });

const head = fs.readFileSync(path.join(root, "web/_head.html"), "utf8");
const header = fs.readFileSync(path.join(root, "web/_header.html"), "utf8");
const fill = (html, vars) => html.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? "");
const page = (src, vars) => fill(fill(src, { head, header, ...vars }), vars);

for (const [name, active] of [["index", "a_home"], ["playground", "a_pg"]]) {
  const src = fs.readFileSync(path.join(root, `web/${name}.src.html`), "utf8");
  fs.writeFileSync(path.join(out, `${name}.html`), page(src, { root: "", version: VERSION, [active]: "active" }));
}

// examples for the playground
const ICONS = ["waving_hand", "tag", "function", "category", "data_array", "error", "schedule", "code", "memory", "javascript", "casino", "table_chart", "dns", "check_circle", "alt_route", "psychology", "dashboard", "view_in_ar", "speed"];
const examples = fs.readdirSync(path.join(root, "examples")).filter((f) => f.endsWith(".velo")).sort().map((f, i) => {
  const code = fs.readFileSync(path.join(root, "examples", f), "utf8");
  const title = code.split("\n")[0].replace(/^#\s*/, "").replace(/\s*\(.*$/, "").replace(/[.:]$/, "");
  return { file: f, title, icon: ICONS[i % ICONS.length], code, web: !/\(web: no\)/.test(code.split("\n")[0]) };
}).filter((e) => e.web);
fs.writeFileSync(path.join(out, "assets/examples.js"), "export default " + JSON.stringify(examples) + ";\n");

// documentation: docs/*.md in English, docs/pt and docs/es, published in /docs/, /docs/pt/ and /docs/es/
writeReference(); // the two reference pages, made from the runtime, the libraries and docs/reference/
const SITE = "https://iagolirapasssos.github.io/velo-lang/";
const DOC_LANGS = ["en", ...TRANSLATIONS];
const TEXTS = {
  en: { suffix: "VelloScript docs" },
  pt: { suffix: "Documentação da VelloScript", stale: "Esta página ainda não tem as últimas mudanças da versão em inglês.", missing: "Esta página ainda não foi traduzida.", see: "Ver a página em inglês" },
  es: { suffix: "Documentación de VelloScript", stale: "Esta página todavía no tiene los últimos cambios de la versión en inglés.", missing: "Esta página todavía no está traducida.", see: "Ver la página en inglés" },
};
// the menus and buttons come already in the language of the page (app.js does the same in the other pages)
const inLang = (html, l) => html
  .replace(/(<[^>]*\sdata-i18n="(\w+)"[^>]*>)[^<]*/g, (all, tag, k) => (I18N[l][k] === undefined ? all : tag + I18N[l][k]))
  .replace(/data-i18n-title="(\w+)"/g, (all, k) => `${all} title="${I18N[l][k] ?? ""}"`);
const slug = (html) => html.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;|&#\d+;/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ids = {}; // the ids of the headings of each English page: the translations use the same ones, so a link works in all of them
let now = null; // the page being written
const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  let id;
  if (now.lang === "en" || now.missing) {
    id = slug(text);
    for (let n = 2; now.ids.includes(id); n++) id = slug(text) + "-" + n;
  } else id = ids[now.page][now.ids.length] ?? slug(text);
  now.ids.push(id);
  const link = depth > 1 ? `<a class="anchor" href="#${id}" data-i18n-title="shareSection" aria-label="${I18N[now.lang].shareSection}"><span class="material-symbols-rounded" aria-hidden="true">link</span></a>` : "";
  return `<h${depth} id="${id}">${text}${link}</h${depth}>\n`;
};
renderer.link = function ({ href, title, tokens }) {
  let to = href.replace(/^([\w-]+)\.md(?=#|$)/, "$1.html");
  if (now.book ? now.lang === "en" && to.startsWith("../../../") : now.lang !== "en" && to.startsWith("../")) to = now.book ? to.slice(3) : "../" + to;
  now.links.push(to);
  return `<a href="${to.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"${title ? ` title="${title}"` : ""}>${this.parser.parseInline(tokens)}</a>`;
};
renderer.code = function ({ text, lang }) {
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  if (now.book) return bookCode(esc, lang ?? "");
  // a server and the passwords only work in the terminal: no button there
  const tryBtn = lang === "velo" && !/\buse "\.\//.test(text) && !/\bhttp\.serve\(|\bcrypto\.hash_password\(/.test(text) ? `<button class="btn try" data-i18n="tryIt">Try it</button>` : "";
  return `<pre class="${lang === "velo" ? "hl-src velo" : ""}">${tryBtn}<code>${esc}</code></pre>\n`;
};
marked.use({ renderer });

// sharing: a menu of plain links, and what the other sites show when somebody pastes the address
const attr = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const BLOCKS = /^ *```[\s\S]*?^ *```$/gm;
const plain = (md) => md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").replace(/\s+/g, " ").trim();
/** The introduction of a page as one short text or, in a page without one, what its sections are about. */
function summary(md) {
  const intro = md.replace(/^#\s.*\n/m, "").split(/^## /m)[0].replace(BLOCKS, "").split(/\n{2,}/).map((p) => p.trim()).find((p) => /^[\p{L}\d`*[¿¡"]/u.test(p) && !/^(\d+\.|\* )/.test(p) && !/:$/.test(p));
  const text = plain(intro ?? md.replace(BLOCKS, "").split("\n").filter((l) => /^## /.test(l)).map((l) => l.slice(3)).join(", ")).replace(/[^.!?)]$/, "$&.");
  return text.length <= 200 ? text : text.slice(0, 200).replace(/\s+\S*$/, "") + "...";
}
function shareMenu(url, title) {
  const u = encodeURIComponent(url), n = encodeURIComponent(title), both = encodeURIComponent(`${title}\n${url}`);
  const items = [["WhatsApp", `https://wa.me/?text=${both}`], ["Telegram", `https://t.me/share/url?url=${u}&text=${n}`], ["X", `https://x.com/intent/post?text=${n}&url=${u}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`], ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`], ["Reddit", `https://www.reddit.com/submit?url=${u}&title=${n}`]];
  return `<details class="share" data-url="${attr(url)}" data-title="${attr(title)}"><summary class="btn"><span class="material-symbols-rounded" aria-hidden="true">share</span><span data-i18n="share">Share</span></summary><div class="share-menu">
<button type="button" class="share-copy"><span class="material-symbols-rounded" aria-hidden="true">content_copy</span><span data-i18n="shareCopy" aria-live="polite">Copy link</span></button>
${items.map(([name, to]) => `<a href="${attr(to)}" target="_blank" rel="noopener noreferrer"><span class="material-symbols-rounded" aria-hidden="true">open_in_new</span>${name}</a>`).join("\n")}
<a href="mailto:?subject=${n}&amp;body=${both}"><span class="material-symbols-rounded" aria-hidden="true">mail</span><span data-i18n="shareEmail">E-mail</span></a>
</div></details>`;
}
const LOCALE = { en: "en_US", pt: "pt_BR", es: "es_ES" };
const preview = (l, url, title, about) => `<meta name="description" content="${attr(about)}">` + Object.entries({
  "og:type": "article", "og:site_name": "VelloScript", "og:title": title, "og:description": about, "og:url": url, "og:locale": LOCALE[l],
  "og:image": SITE + "assets/share.png", "og:image:width": "1200", "og:image:height": "630", "og:image:alt": "VelloScript",
}).map(([k, v]) => `<meta property="${k}" content="${attr(v)}">`).join("") + `<meta name="twitter:card" content="summary_large_image">`;

// the two halves of the documentation, at the top of the menu: the guide of the language and the book that teaches programming
const tabs = (on, other) => `<div class="side-tabs">${[["guide", "menu_book"], ["book", "auto_stories"]].map(([k, icon]) => `<a href="${k === on ? "index.html" : other}" class="${k === on ? "active" : ""}"${k === on ? ' aria-current="true"' : ""}><span class="material-symbols-rounded" aria-hidden="true">${icon}</span><span data-i18n="${k}">${k}</span></a>`).join("")}</div>`;
const written = {}; // "pt/basics.html" -> { ids, links }
for (const lang of DOC_LANGS) {
  const T = TEXTS[lang], dir = lang === "en" ? "" : lang + "/", up = lang === "en" ? "../" : "../../";
  fs.mkdirSync(path.join(out, "docs", dir), { recursive: true });
  const src = Object.fromEntries(ORDER.map((d) => [d, pageIn(d, lang)]));
  const titles = Object.fromEntries(ORDER.map((d) => [d, src[d].md.match(/^#\s+(.*)/m)[1]]));
  ORDER.forEach((d, i) => {
    now = { lang, page: d, ids: [], links: [], missing: src[d].missing };
    const html = marked.parse(src[d].md);
    if (lang === "en") ids[d] = now.ids;
    written[`${dir}${d}.html`] = now;
    const side = tabs("guide", `book/index.html`) + ORDER.map((x) => `<a href="${x}.html" class="${x === d ? "active" : ""}">${titles[x]}</a>`).join("\n");
    const prev = i > 0 ? `<a class="btn" href="${ORDER[i - 1]}.html"><span class="material-symbols-rounded">arrow_back</span>${titles[ORDER[i - 1]]}</a>` : "<span></span>";
    const next = i < ORDER.length - 1 ? `<a class="btn" href="${ORDER[i + 1]}.html">${titles[ORDER[i + 1]]}<span class="material-symbols-rounded">arrow_forward</span></a>` : "<span></span>";
    const notice = src[d].stale ? `<p class="notice"><span class="material-symbols-rounded">info</span><span>${src[d].missing ? T.missing : T.stale} <a href="../${d}.html?lang=en">${T.see}</a></span></p>` : "";
    const alternates = DOC_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}docs/${l === "en" ? "" : l + "/"}${d}.html">`).join("");
    // someone who reads the site in Portuguese or Spanish goes from an English address to the same page in that language
    const go = lang === "en" ? `<script>try{var l=localStorage.getItem("velo-lang")||(navigator.language||"").slice(0,2);if((l==="pt"||l==="es")&&!/[?&]lang=en\b/.test(location.search))location.replace(l+"/${d}.html"+location.hash)}catch(e){}</script>` : "";
    const address = `${SITE}docs/${dir}${d}.html`, name = `${plain(titles[d])} - ${T.suffix}`;
    const headerHere = fill(header, { root: up, a_docs: "active" }).replace(`${up}docs/index.html`, `${up}docs/${dir}index.html`);
    const doc = `<!doctype html><html lang="${lang}" data-doc-lang="${lang}" data-doc-page="${d}" data-doc-root="${lang === "en" ? "" : "../"}"><head>${go}${fill(head, { root: up })}<title>${attr(name)}</title>${preview(lang, address, plain(titles[d]), summary(src[d].md) || name)}<link rel="canonical" href="${address}">${alternates}</head><body>
${headerHere}
<div class="docs"><nav class="side">${side}</nav><article>${shareMenu(address, name)}${notice}${html}<div class="pager">${prev}${next}</div></article></div>
<footer><span data-i18n="footer"></span></footer>
<script type="module">
import { setupChrome, setupShare, highlight } from "${up}assets/app.js";
document.querySelectorAll("pre.velo code").forEach((el) => { el.innerHTML = highlight(el.textContent); });
document.querySelectorAll(".try").forEach((b) => b.addEventListener("click", () => {
  const code = b.parentElement.querySelector("code").textContent;
  location.href = "${up}playground.html#code=" + encodeURIComponent(btoa(unescape(encodeURIComponent(code))));
}));
setupChrome();
setupShare();
</script></body></html>`;
    fs.writeFileSync(path.join(out, "docs", dir, d + ".html"), inLang(doc, lang));
  });
}
// ---------- the book: docs/book/<language>/NN-name.md, published in docs/book/, docs/pt/book/ and docs/es/book/ ----------
const BOOK_TEXTS = {
  en: { name: "Programming with VelloScript", sub: "A complete course, from zero to advanced. Every program runs on the page: change it and see what happens.", chapters: "chapters", programs: "programs to run", part: "Part", chapter: "Chapter {0} of {1}", minutes: "{0} min read", out: "Output", fail: "Output, with the error", term: "Run this one on your computer, with velo run", file: "File", only: "This chapter is only in Portuguese for now.", all: "The book is being translated. The chapters without a translation open in Portuguese.", suffix: "The VelloScript book" },
  pt: { name: "Programação com VelloScript", sub: "Um curso completo, do zero ao avançado. Todos os programas rodam na própria página: mude e veja o que acontece.", chapters: "capítulos", programs: "programas para rodar", part: "Parte", chapter: "Capítulo {0} de {1}", minutes: "{0} min de leitura", out: "Saída", fail: "Saída, com o erro", term: "Rode este no seu computador, com velo run", file: "Arquivo", suffix: "Livro da VelloScript" },
  es: { name: "Programación con VelloScript", sub: "Un curso completo, de cero a avanzado. Todos los programas se ejecutan en la página: cámbialos y mira qué pasa.", chapters: "capítulos", programs: "programas para ejecutar", part: "Parte", chapter: "Capítulo {0} de {1}", minutes: "{0} min de lectura", out: "Salida", fail: "Salida, con el error", term: "Ejecuta este en tu computadora, con velo run", file: "Archivo", only: "Este capítulo por ahora solo está en portugués.", all: "El libro se está traduciendo. Los capítulos sin traducción se abren en portugués.", suffix: "El libro de VelloScript" },
};
/** A piece of code of the book: a program with its button, what it shows, or code only to read. */
function bookCode(code, lang) {
  const [name] = lang.split(/\s/), T = BOOK_TEXTS[now.lang];
  if (name === "out") return `<div class="book-out"><span>${now.failed ? T.fail : T.out}</span><pre><code>${code}</code></pre></div>\n`;
  if (name !== "velo") return `<pre><code>${code}</code></pre>\n`;
  const { mode, answers, file } = blockInfo(lang.slice(4));
  now.failed = mode === "fail";
  const runs = ["run", "fail", "live", "app"].includes(mode);
  if (runs) now.programs++;
  const top = runs ? `<button type="button" class="btn run-block"><span class="material-symbols-rounded" aria-hidden="true">play_arrow</span><span data-i18n="bookRun">Run</span></button>`
    : mode === "term" ? `<span class="block-note"><span class="material-symbols-rounded" aria-hidden="true">terminal</span>${T.term}</span>` : mode === "file" ? `<span class="block-note"><span class="material-symbols-rounded" aria-hidden="true">draft</span>${T.file} ${file}</span>` : "";
  return `<div class="book-block${runs ? " runs" : ""}"${mode === "app" ? " data-app" : ""}${answers.length ? ` data-answers="${attr(answers.join("|"))}"` : ""}><pre class="hl-src velo"><code>${code}</code></pre>${top ? `<div class="block-bar">${top}</div>` : ""}</div>\n`;
}
const fmt = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[+i]);
const CHAPTERS = chaptersOf("pt");
let programsInBook = 0;
for (const lang of DOC_LANGS) {
  const T = BOOK_TEXTS[lang], dir = (lang === "en" ? "" : lang + "/") + "book/", up = lang === "en" ? "../../" : "../../../", toDocs = lang === "en" ? "../" : "../../";
  fs.mkdirSync(path.join(out, "docs", dir), { recursive: true });
  const chapters = CHAPTERS.map((name, i) => {
    const own = readChapter(lang, name), md = own ?? readChapter("pt", name);
    now = { lang, page: "book/" + name, book: true, ids: [], links: [], missing: true, programs: 0 };
    const html = marked.parse(md);
    written[dir + name + ".html"] = now;
    const words = md.replace(BLOCKS, "").split(/\s+/).length, code = md.split("\n").length;
    return { name, n: i + 1, md, html, translated: !!own, programs: now.programs, title: md.match(/^#\s+(.*)/m)[1], minutes: Math.max(3, Math.round(words / 180 + code / 60)) };
  });
  if (lang === "pt") programsInBook = chapters.reduce((n, c) => n + c.programs, 0);
  const parts = PARTS.map((p, i) => ({ ...p, n: i + 1, title: p[lang], chapters: chapters.filter((c) => c.n >= p.first && c.n < (PARTS[i + 1]?.first ?? Infinity)) }));
  const side = (at) => tabs("book", "../index.html") + parts.map((p) => `<details${p.chapters.some((c) => c.name === at) || (!at && p.n === 1) ? " open" : ""}><summary>${p.n}. ${p.title}</summary>${p.chapters.map((c) => `<a href="${c.name}.html" data-chapter="${c.name}" class="${c.name === at ? "active" : ""}"${c.name === at ? ' aria-current="page"' : ""}><span class="num">${c.n}</span><span>${c.title}</span></a>`).join("")}</details>`).join("\n");
  const save = (name, title, about, article, extra = "") => {
    const address = `${SITE}docs/${dir}${name}.html`, full = `${plain(title)} - ${T.suffix}`;
    const alternates = DOC_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}docs/${l === "en" ? "" : l + "/"}book/${name}.html">`).join("");
    const go = lang === "en" ? `<script>try{var l=localStorage.getItem("velo-lang")||(navigator.language||"").slice(0,2);if((l==="pt"||l==="es")&&!/[?&]lang=en\b/.test(location.search))location.replace("../"+l+"/book/${name}.html"+location.hash)}catch(e){}</script>` : "";
    const headerHere = fill(header, { root: up, a_docs: "active" }).replace(`${up}docs/index.html`, `${toDocs}${lang === "en" ? "" : lang + "/"}index.html`);
    fs.writeFileSync(path.join(out, "docs", dir, name + ".html"), inLang(`<!doctype html><html lang="${lang}" data-doc-lang="${lang}" data-doc-page="book/${name}" data-doc-root="${toDocs}"><head>${go}${fill(head, { root: up })}<title>${attr(full)}</title>${preview(lang, address, plain(title), about)}<link rel="canonical" href="${address}">${alternates}</head><body>
${headerHere}
<div class="docs book"><nav class="side">${side(name === "index" ? null : name)}</nav><article${extra}>${shareMenu(address, full)}${article}</article></div>
<footer><span data-i18n="footer"></span></footer>
<script type="module">
import { setupChrome, setupShare, highlight } from "${up}assets/app.js";
import { setupBook } from "${up}assets/book.js?v=${VERSION}";
document.querySelectorAll("pre.velo code").forEach((el) => { el.innerHTML = highlight(el.textContent); });
setupChrome();
setupShare();
setupBook("${VERSION}");
</script></body></html>`, lang));
  };
  chapters.forEach((c, i) => {
    const button = (x, back) => (x ? `<a class="btn" href="${x.name}.html"${back ? "" : " data-next"}>${back ? '<span class="material-symbols-rounded" aria-hidden="true">arrow_back</span>' : ""}<span>${x.title}</span>${back ? "" : '<span class="material-symbols-rounded" aria-hidden="true">arrow_forward</span>'}</a>` : "<span></span>");
    const part = parts.findLast((p) => p.first <= c.n);
    const notice = c.translated ? "" : `<p class="notice"><span class="material-symbols-rounded">info</span><span>${T.only}</span></p>`;
    save(c.name, c.title, summary(c.md) || c.title, `<p class="crumb">${T.part} ${part.n}: ${part.title}<br>${fmt(T.chapter, c.n, chapters.length)}, ${fmt(T.minutes, c.minutes)}</p>${notice}${c.translated ? "" : '<div lang="pt">'}${c.html}${c.translated ? "" : "</div>"}
<p class="done-row"><button type="button" class="btn" id="book-done" aria-pressed="false"><span class="material-symbols-rounded" aria-hidden="true">check_circle</span><span></span></button></p><div class="pager">${button(chapters[i - 1], true)}${button(chapters[i + 1], false)}</div>`, ` data-chapter="${c.name}"`);
  });
  const total = chapters.reduce((n, c) => n + c.programs, 0);
  save("index", T.name, T.sub, `<div class="book-hero"><h1>${T.name}</h1><p class="lead">${T.sub}</p><p class="facts"><span><b>${chapters.length}</b> ${T.chapters}</span><span><b>${total}</b> ${T.programs}</span></p>
<p class="book-go"><a class="btn primary" id="book-go" href="${chapters[0].name}.html"><span class="material-symbols-rounded" aria-hidden="true">auto_stories</span><span data-i18n="bookStart">Start reading</span></a><span id="book-progress" class="hint"></span></p><div class="bar"><i></i></div></div>
${chapters.some((c) => !c.translated) ? `<p class="notice"><span class="material-symbols-rounded">translate</span><span>${T.all}</span></p>` : ""}
${parts.map((p) => `<section class="part"><h2><span class="material-symbols-rounded" aria-hidden="true">${p.icon}</span>${T.part} ${p.n}: ${p.title}</h2><ol start="${p.first}">${p.chapters.map((c) => `<li><a href="${c.name}.html" data-chapter="${c.name}"><span class="num">${c.n}</span><span class="t">${c.title}</span><small>${fmt(T.minutes, c.minutes)}</small></a></li>`).join("")}</ol></section>`).join("\n")}`);
}
// a link to a page or to a heading that does not exist stops the build
const broken = [];
for (const [name, { links, lang, page: p }] of Object.entries(written)) for (const to of links) {
  if (/^(https?|mailto):/.test(to)) continue;
  const [f, hash] = to.split("#");
  const target = path.posix.join(path.posix.dirname("docs/" + name), f || path.posix.basename(p) + ".html");
  const known = target.startsWith("docs/") ? written[target.slice(5)] : undefined;
  if (known ? hash && !known.ids.includes(hash) : !["playground.html", "index.html", "css.html", "studio/index.html", "velo.js", "downloads/velo-web-example.zip", "examples/document-reader.html", "examples/arcade.html", "downloads/vello-arcade.zip"].includes(target)) broken.push(`docs/${lang === "en" ? "" : lang + "/"}${p}.md: ${to}`);
}
if (broken.length) { console.error("links that go nowhere:\n  " + broken.join("\n  ")); process.exit(1); }
reportStale();
// install scripts: curl -fsSL .../install.sh | sh and irm .../install.ps1 | iex
for (const f of ["install.sh", "install.ps1"]) fs.copyFileSync(path.join(root, f), path.join(out, f));
// velo.js for web pages, and the downloadable web example
fs.copyFileSync(path.join(root, "web/assets/velo.js"), path.join(out, "velo.js"));
fs.copyFileSync(path.join(root, "web/assets/velo-libs.json"), path.join(out, "velo-libs.json"));
fs.copyFileSync(path.join(root, "web/assets/velo-pq.mjs"), path.join(out, "velo-pq.mjs"));
// VelloCSS: the sheet and the page with every component
fs.copyFileSync(path.join(root, "web/vello.css"), path.join(out, "vello.css"));
fs.copyFileSync(path.join(root, "web/css.html"), path.join(out, "css.html"));
fs.mkdirSync(path.join(out, "downloads", "velo-web-example"), { recursive: true });
for (const f of ["index.html", "README.txt"]) fs.copyFileSync(path.join(root, "examples/web", f), path.join(out, "downloads", "velo-web-example", f));
fs.copyFileSync(path.join(root, "web/assets/velo.js"), path.join(out, "downloads", "velo-web-example", "velo.js"));
fs.copyFileSync(path.join(root, "web/assets/velo-libs.json"), path.join(out, "downloads", "velo-web-example", "velo-libs.json"));
fs.copyFileSync(path.join(root, "web/assets/velo-pq.mjs"), path.join(out, "downloads", "velo-web-example", "velo-pq.mjs"));
// the complete page of docs/web.md, working
fs.mkdirSync(path.join(out, "examples"), { recursive: true });
fs.copyFileSync(path.join(root, "examples/web/document-reader.html"), path.join(out, "examples/document-reader.html"));
// the page with six games: working in the site, and as a folder to download that works with two clicks
const libsJs = "globalThis.VELO_LIBS = " + fs.readFileSync(path.join(root, "web/assets/velo-libs.json"), "utf8") + ";\n";
const arcade = path.join(out, "downloads", "vello-arcade");
fs.mkdirSync(arcade, { recursive: true });
for (const f of ["index.html", "README.txt"]) fs.copyFileSync(path.join(root, "examples/web/games", f), path.join(arcade, f));
fs.copyFileSync(path.join(root, "web/assets/velo.js"), path.join(arcade, "velo.js"));
fs.copyFileSync(path.join(root, "web/vello.css"), path.join(arcade, "vello.css"));
for (const folder of [arcade, path.join(out, "downloads", "velo-web-example")]) fs.writeFileSync(path.join(folder, "velo-libs.js"), libsJs);
fs.writeFileSync(path.join(out, "examples/arcade.html"), fs.readFileSync(path.join(root, "examples/web/games/index.html"), "utf8").replace('href="vello.css"', 'href="../vello.css"').replace('src="velo.js"', `src="../velo.js?v=${VERSION}"`));
const { spawnSync } = await import("node:child_process");
for (const name of ["velo-web-example", "vello-arcade"]) {
  const z = spawnSync("zip", ["-qr", `../${name}.zip`, "."], { cwd: path.join(out, "downloads", name) });
  if (z.status !== 0) console.log(`zip is not installed: the folder ${name} is published without a .zip`);
}
// files that must be at the root of the site exactly as they are, such as the one that proves to Google who owns it
fs.cpSync(path.join(root, "web/root"), out, { recursive: true });
fs.writeFileSync(path.join(out, ".nojekyll"), "");
console.log(`site built: ${ORDER.length} docs pages in ${DOC_LANGS.length} languages, a book of ${CHAPTERS.length} chapters with ${programsInBook} programs to run, ${examples.length} playground examples`);
