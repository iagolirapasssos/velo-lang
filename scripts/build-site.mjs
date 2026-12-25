// Builds the website (home, playground, docs) into _site/ for GitHub Pages.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";
import { createRuntime } from "../src/runtime/runtime.js";
import { VERSION } from "../src/compiler/index.js";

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

// standard library reference, generated from the runtime itself
const v = createRuntime();
const ABOUT = {
  ai: "Artificial intelligence: tensors, neural networks, machine learning, text, language models.", ml: "Same as ai.",
  ui: "Graphical interfaces: windows, buttons, inputs, lists, tables, charts, state.", g3d: "3D graphics written from scratch: scenes, meshes, lights, cameras, animation.", dom: "Web pages: elements, events and timers, in place of JavaScript.",
  math: "Numbers: roots, powers, trigonometry, primes, combinatorics.", text: "Text tools: case, slugs, wrapping, distance, and text.escape_html for text that visitors sent.", string: "Same as text.",
  lists: "List helpers.", maps: "Map helpers.", sets: "Set operations.", json: "Read and write JSON.", time: "Clocks, timers and measuring.", parallel: "Parallel programs: every CPU core (worker threads), shared memory, and many computers (velo worker).", mem: "Memory: see how much is used, free it now, pools, number blocks, weak references.", memory: "Same as mem.",
  date: "Dates: create, format, compare. `date.parse(\"2026-03-05\")` and `date.today()` use the calendar of the computer (its time zone): a date without a time is that day, wherever you are.", random: "Random numbers, choices, shuffling, seeds.", regex: "Regular expressions.",
  fs: "Files and folders (terminal).", path: "File paths.", os: "System information and running commands.", env: "Environment variables.",
  process: "The running process.", http: "HTTP client and a small web server: http.serve(port, handler, max_body: bytes, host: \"0.0.0.0\"); it listens only on this computer unless you pass host: \"0.0.0.0\"; bodies over 10 MB get 413, errors in the handler get 500, and answers carry safe headers (nosniff, frame and referrer policies). A text answer is sent as HTML: put text that visitors sent through text.escape_html, or answer {body: ..., type: \"text/plain\"}.", url: "Parse and build URLs.", crypto: "Hashes, secure tokens, password hashing (scrypt), post-quantum cryptography in crypto.pq (ML-KEM, ML-DSA, SLH-DSA, X-Wing) and AES-256-GCM encryption (crypto.encrypt(text, password) slows down guessing with scrypt and a random salt). md5 and sha1 are legacy: not for passwords or signatures.",
  base64: "Base64 encoding.", uuid: "Unique ids.", csv: "Read and write CSV.", color: "Colors: hex, RGB, HSL, mixing.",
  vector: "Math vectors with + - * operators.", matrix: "Matrices: multiply, determinant, inverse, solve.", stats: "Statistics.",
  test: "Unit tests. A program with a failed test ends with exit code 1, so `velo test` and CI tools see the failure.", log: "Leveled logging.", term: "Terminal colors, tables and progress bars.", queue: "First-in first-out queue.",
  stack: "Last-in first-out stack.", heap: "Priority queue.", graph: "Graphs: BFS, DFS, shortest path.", collections: "Queue, Stack, Heap, Graph and Counter.",
  bits: "Bit operations.", iter: "Lazy sequences, permutations, combinations.", async: "Run tasks at the same time, timeouts, retries.",
  events: "Event emitters.", format: "Format bytes, durations, ordinals, roman numerals.", sort: "Sorting algorithms and helpers.",
  geometry: "Areas, volumes, distances.", units: "Convert units (length, mass, time, temperature, data).", money: "Currency formatting and safe money math.",
  storage: "Save small values between runs (localStorage on the web, ~/.velo in the terminal).",
};
let md = `# Standard library reference\n\nVelloScript comes with ${Object.keys(v.STD).length} standard modules. Import one with \`use name\`.\n\n`;
md += "| Module | What it is for |\n|---|---|\n" + Object.keys(v.STD).map((m) => `| [\`${m}\`](#${m}) | ${ABOUT[m] || ""} |`).join("\n") + "\n\n";
md += "## Built-in functions\n\nThese work without `use`:\n\n" + Object.keys(v.b).map((k) => `\`${k}\``).join(", ") + "\n\n";
for (const [m, mod] of Object.entries(v.STD)) {
  const names = Object.keys(mod).sort();
  md += `## ${m}\n\n${ABOUT[m] || ""}\n\n\`\`\`velo\nuse ${m}\n\`\`\`\n\n${names.map((n) => `\`${m}.${n}${typeof mod[n] === "function" ? "()" : ""}\``).join(" &middot; ")}\n\n`;
}
fs.writeFileSync(path.join(root, "docs/stdlib.md"), md);

// docs
const ORDER = ["index", "getting-started", "features", "basics", "control-flow", "functions", "collections", "classes", "pattern-matching", "errors", "async", "parallel", "memory", "modules", "interop", "libraries", "ai", "ui", "3d", "web", "stdlib", "post-quantum", "velo-libs", "executables", "optimizing", "cli", "compiler", "spec", "cheatsheet"];
const titles = {};
for (const d of ORDER) titles[d] = fs.readFileSync(path.join(root, "docs", d + ".md"), "utf8").match(/^#\s+(.*)/m)[1];
const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  const id = text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `<h${depth} id="${id}">${text}</h${depth}>\n`;
};
renderer.code = function ({ text, lang }) {
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const tryBtn = lang === "velo" ? `<button class="btn try" data-i18n="tryIt">Try it</button>` : "";
  return `<pre class="${lang === "velo" ? "hl-src velo" : ""}">${tryBtn}<code>${esc}</code></pre>\n`;
};
marked.use({ renderer });
ORDER.forEach((d, i) => {
  const html = marked.parse(fs.readFileSync(path.join(root, "docs", d + ".md"), "utf8"));
  const side = ORDER.map((x) => `<a href="${x}.html" class="${x === d ? "active" : ""}">${titles[x]}</a>`).join("\n");
  const prev = i > 0 ? `<a class="btn" href="${ORDER[i - 1]}.html"><span class="material-symbols-rounded">arrow_back</span>${titles[ORDER[i - 1]]}</a>` : "<span></span>";
  const next = i < ORDER.length - 1 ? `<a class="btn" href="${ORDER[i + 1]}.html">${titles[ORDER[i + 1]]}<span class="material-symbols-rounded">arrow_forward</span></a>` : "<span></span>";
  const doc = `<!doctype html><html lang="en"><head>${fill(head, { root: "../" })}<title>${titles[d]} - VelloScript docs</title></head><body>
${fill(header, { root: "../", a_docs: "active" })}
<div class="docs"><nav class="side">${side}</nav><article>${html}<div class="pager">${prev}${next}</div></article></div>
<footer><span data-i18n="footer"></span></footer>
<script type="module">
import { setupChrome, highlight } from "../assets/app.js";
document.querySelectorAll("pre.velo code").forEach((el) => { el.innerHTML = highlight(el.textContent); });
document.querySelectorAll(".try").forEach((b) => b.addEventListener("click", () => {
  const code = b.parentElement.querySelector("code").textContent;
  location.href = "../playground.html#code=" + encodeURIComponent(btoa(unescape(encodeURIComponent(code))));
}));
setupChrome();
</script></body></html>`;
  fs.writeFileSync(path.join(out, "docs", d + ".html"), doc);
});
// install scripts: curl -fsSL .../install.sh | sh and irm .../install.ps1 | iex
for (const f of ["install.sh", "install.ps1"]) fs.copyFileSync(path.join(root, f), path.join(out, f));
// velo.js for web pages, and the downloadable web example
fs.copyFileSync(path.join(root, "web/assets/velo.js"), path.join(out, "velo.js"));
fs.copyFileSync(path.join(root, "web/assets/velo-libs.json"), path.join(out, "velo-libs.json"));
fs.copyFileSync(path.join(root, "web/assets/velo-pq.mjs"), path.join(out, "velo-pq.mjs"));
fs.mkdirSync(path.join(out, "downloads", "velo-web-example"), { recursive: true });
for (const f of ["index.html", "README.txt"]) fs.copyFileSync(path.join(root, "examples/web", f), path.join(out, "downloads", "velo-web-example", f));
fs.copyFileSync(path.join(root, "web/assets/velo.js"), path.join(out, "downloads", "velo-web-example", "velo.js"));
fs.copyFileSync(path.join(root, "web/assets/velo-libs.json"), path.join(out, "downloads", "velo-web-example", "velo-libs.json"));
fs.copyFileSync(path.join(root, "web/assets/velo-pq.mjs"), path.join(out, "downloads", "velo-web-example", "velo-pq.mjs"));
const { spawnSync } = await import("node:child_process");
const z = spawnSync("zip", ["-qr", "../velo-web-example.zip", "."], { cwd: path.join(out, "downloads", "velo-web-example") });
if (z.status !== 0) console.log("zip is not installed: the example folder is published without a .zip");
fs.writeFileSync(path.join(out, ".nojekyll"), "");
console.log(`site built: ${ORDER.length} docs pages, ${examples.length} playground examples`);
