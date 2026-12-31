#!/usr/bin/env node
// npx vellocss src -o app.css --primary "#0b6bcb"
import fs from "node:fs";
import path from "node:path";
import { build, PRESETS, VERSION } from "./index.js";

const HELP = `VelloCSS ${VERSION}

  npx vellocss <files or folders> -o app.css [options]

Reads HTML, JavaScript, JSX, Vue, Svelte, PHP, Python, Markdown and VelloScript files,
and writes a style sheet with the components and only the utility classes that they use.

  -o, --out <file>     where to write (without it, the sheet goes to the terminal)
  --theme <name>       ${Object.keys(PRESETS).join(", ")}
  --primary <color>    a color such as "#0b6bcb"; also --accent, --neutral, --success,
                       --warning, --danger, --info, --radius, --font, --wide...
  --pretty             easy to read, in place of small
  --watch              write again when a file changes
`;
const args = process.argv.slice(2);
const inputs = [], theme = {};
let out = null, name = null, pretty = false, watch = false;
const fail = (text) => { console.error("vellocss: " + text); process.exit(1); };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const [flag, given] = a.startsWith("--") && a.includes("=") ? [a.slice(0, a.indexOf("=")), a.slice(a.indexOf("=") + 1)] : [a, undefined];
  const value = () => given ?? args[++i] ?? fail(`${flag} needs a value`);
  if (flag === "-h" || flag === "--help") { console.log(HELP); process.exit(0); }
  else if (flag === "-v" || flag === "--version") { console.log(VERSION); process.exit(0); }
  else if (flag === "-o" || flag === "--out") out = value();
  else if (flag === "--theme") name = value();
  else if (flag === "--pretty") pretty = true;
  else if (flag === "--watch") watch = true;
  else if (flag.startsWith("--")) theme[flag.slice(2).replace(/-/g, "_")] = value();
  else if (a.startsWith("-")) fail(`there is no option ${a} (see npx vellocss --help)`);
  else inputs.push(a);
}
if (!inputs.length) { console.log(HELP); process.exit(args.length ? 1 : 0); }
if (name !== null && !Object.hasOwn(PRESETS, name)) fail(`there is no theme "${name}"; there are ${Object.keys(PRESETS).join(", ")}`);
if (watch && !out) fail("--watch needs -o");

const KNOWN = /\.(html?|[cm]?[jt]sx?|vue|svelte|astro|mdx?|php|py|rb|erb|ejs|hbs|twig|liquid|velo|vello)$/i;
const target = out && path.resolve(out);
function files(p) {
  const s = fs.statSync(p, { throwIfNoEntry: false });
  if (!s) fail(`${p} does not exist`);
  if (s.isFile()) return [p];
  return fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.name !== "node_modules" && !e.name.startsWith(".")).flatMap((e) => {
    const f = path.join(p, e.name);
    return e.isDirectory() ? files(f) : e.isFile() && KNOWN.test(e.name) && path.resolve(f) !== target ? [f] : [];
  }).sort();
}
function write() {
  const list = inputs.flatMap(files);
  const css = build(list.map((f) => fs.readFileSync(f, "utf8")), { theme: { ...(name ? PRESETS[name] : {}), ...theme }, minify: !pretty });
  if (!out) return process.stdout.write(css);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, css);
  console.log(`${out}: ${(Buffer.byteLength(css) / 1024).toFixed(1)} KB, from ${list.length} ${list.length === 1 ? "file" : "files"}`);
}
try { write(); } catch (e) { fail(e.message); }
if (watch) {
  let timer;
  for (const p of inputs) fs.watch(p, { recursive: fs.statSync(p).isDirectory() }, (_e, f) => {
    if (f && path.resolve(p, String(f)) === target) return;
    clearTimeout(timer);
    timer = setTimeout(() => { try { write(); } catch (e) { console.error("vellocss: " + e.message); } }, 80);
  });
}
