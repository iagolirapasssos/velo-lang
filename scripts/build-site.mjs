// Builds the website (home, playground, docs) into _site/ for GitHub Pages.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { VERSION } from "../src/compiler/index.js";
import { I18N } from "../web/assets/app.js";
import { writeReference } from "./docs-reference.mjs";
import { ORDER, TRANSLATIONS, pageIn, reportStale } from "./docs-i18n.mjs";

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
const slug = (html) => html.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;|&#\d+;/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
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
  if (now.lang !== "en" && to.startsWith("../")) to = "../" + to;
  now.links.push(to);
  return `<a href="${to.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"${title ? ` title="${title}"` : ""}>${this.parser.parseInline(tokens)}</a>`;
};
renderer.code = function ({ text, lang }) {
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
    const side = ORDER.map((x) => `<a href="${x}.html" class="${x === d ? "active" : ""}">${titles[x]}</a>`).join("\n");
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
// a link to a page or to a heading that does not exist stops the build
const broken = [];
for (const [name, { links, lang, page: p }] of Object.entries(written)) for (const to of links) {
  if (/^(https?|mailto):/.test(to)) continue;
  const [f, hash] = to.split("#");
  const target = path.posix.join(path.posix.dirname("docs/" + name), f || p + ".html");
  const known = written[target.replace(/^docs\//, "")];
  if (known ? hash && !known.ids.includes(hash) : !["playground.html", "velo.js", "downloads/velo-web-example.zip"].includes(target)) broken.push(`docs/${lang === "en" ? "" : lang + "/"}${p}.md: ${to}`);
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
const { spawnSync } = await import("node:child_process");
const z = spawnSync("zip", ["-qr", "../velo-web-example.zip", "."], { cwd: path.join(out, "downloads", "velo-web-example") });
if (z.status !== 0) console.log("zip is not installed: the example folder is published without a .zip");
// files that must be at the root of the site exactly as they are, such as the one that proves to Google who owns it
fs.cpSync(path.join(root, "web/root"), out, { recursive: true });
fs.writeFileSync(path.join(out, ".nojekyll"), "");
console.log(`site built: ${ORDER.length} docs pages in ${DOC_LANGS.length} languages, ${examples.length} playground examples`);
