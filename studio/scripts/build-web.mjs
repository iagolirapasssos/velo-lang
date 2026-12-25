// Builds the web version of VelloScript Studio (it runs in a browser, published on GitHub Pages next to the VelloScript website).
//   node scripts/build-web.mjs [out-folder]    default: web-dist
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const studio = path.resolve(here, "..");
const velo = path.resolve(studio, "..");
const require = createRequire(import.meta.url);
const out = path.resolve(process.argv[2] || path.join(studio, "web-dist"));
const dist = path.join(out, "dist");
// STUDIO_VERSION: the version the release workflow gives the installers (scripts/release-version.mjs)
const version = process.env.STUDIO_VERSION || JSON.parse(fs.readFileSync(path.join(studio, "package.json"), "utf8")).version;

spawnSync(process.execPath, [path.join(here, "gen-api.mjs")], { stdio: "inherit" });
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, "fonts"), { recursive: true });

const common = {
  bundle: true, minify: true, legalComments: "none", target: ["chrome110", "firefox115", "safari16"], logLevel: "warning",
  loader: { ".ttf": "file", ".woff2": "file", ".svg": "file", ".json": "json" },
  define: { "process.env.NODE_ENV": '"production"', __STUDIO_VERSION__: JSON.stringify(version), __VELO_VERSION__: JSON.stringify(JSON.parse(fs.readFileSync(path.join(velo, "package.json"), "utf8")).version) },
};
const src = (p) => path.join(studio, "app/renderer/src", p);
await build({
  ...common,
  entryPoints: { main: src("main.js"), preview: src("web/preview-entry.js") },
  outdir: dist, format: "esm", splitting: true, chunkNames: "chunks/[name]-[hash]", assetNames: "assets/[name]-[hash]",
  external: ["../dist/fonts/*"],
});
for (const [entry, name] of [["editor.worker.js", "editor.worker.js"], ["ext/worker.js", "ext-worker.js"], ["web/run-worker.js", "run-worker.js"]]) {
  await build({ ...common, entryPoints: [src(entry)], outfile: path.join(dist, name), format: "esm" });
}
// the browser back end runs first, as a plain script, so window.studio exists before any module of the workbench
await build({ ...common, entryPoints: [src("web/backend.js")], outfile: path.join(dist, "backend.js"), format: "iife" });
await build({ ...common, entryPoints: [src("web/sw.js")], outfile: path.join(out, "sw.js"), format: "iife" });

// fonts and images (the same as the desktop app)
const nm = (p) => path.join(studio, "node_modules", p);
fs.copyFileSync(nm("material-symbols/material-symbols-rounded.woff2"), path.join(dist, "fonts/material-symbols-rounded.woff2"));
fs.copyFileSync(nm("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2"), path.join(dist, "fonts/jetbrains-mono-400.woff2"));
fs.copyFileSync(nm("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2"), path.join(dist, "fonts/jetbrains-mono-700.woff2"));
fs.copyFileSync(path.join(velo, "web/assets/logo.svg"), path.join(dist, "logo.svg"));
fs.copyFileSync(path.join(studio, "build/icon.png"), path.join(out, "icon.png"));

// pages
const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; worker-src 'self' blob:; connect-src 'self' https:; frame-src 'self' blob: data:; child-src 'self' blob:";
let index = fs.readFileSync(path.join(studio, "app/renderer/index.html"), "utf8")
  .replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, `<meta http-equiv="Content-Security-Policy" content="${csp}">`)
  .replace("<title>VelloScript Studio</title>", `<title>VelloScript Studio</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="VelloScript Studio in your browser: the code editor made for the VelloScript programming language.">
<meta name="theme-color" content="#0f1218">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon.png">`)
  .replace("<body class=\"hide-panel\">", "<body class=\"hide-panel web\">")
  .replace('<script type="module" src="dist/main.js"></script>', '<script src="dist/backend.js"></script>\n<script type="module" src="dist/main.js"></script>');
fs.writeFileSync(path.join(out, "index.html"), index);
fs.copyFileSync(path.join(studio, "app/renderer/preview.html"), path.join(out, "preview.html"));
fs.writeFileSync(path.join(out, "manifest.webmanifest"), JSON.stringify({
  name: "VelloScript Studio", short_name: "VelloScript Studio", description: "The code editor made for the VelloScript programming language.",
  start_url: "./", scope: "./", display: "standalone", background_color: "#0f1218", theme_color: "#0f1218",
  icons: [{ src: "icon.png", sizes: "1024x1024", type: "image/png", purpose: "any" }],
}, null, 2));

// built-in extensions, the template of a new extension and the VelloScript examples for the first visit
const ext = require(path.join(studio, "app/main/extensions.js"));
const be = path.join(out, "builtin-ext");
fs.mkdirSync(be, { recursive: true });
const list = [];
for (const x of ext.scan(path.join(studio, "extensions"), true)) {
  if (x.error) throw new Error(x.error);
  const dir = path.basename(x.dir);
  fs.cpSync(x.dir, path.join(be, dir), { recursive: true });
  list.push({ dir, manifest: x.manifest, readme: x.readme });
}
fs.writeFileSync(path.join(be, "index.json"), JSON.stringify(list));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-studio-template-"));
const tdir = ext.scaffold(tmp, "zzname", "ZZDISPLAY");
const template = {};
for (const f of fs.readdirSync(tdir)) template[f] = fs.readFileSync(path.join(tdir, f), "utf8").replaceAll("zzname", "{{name}}").replaceAll("ZZDISPLAY", "{{displayName}}");
fs.rmSync(tmp, { recursive: true, force: true });
fs.writeFileSync(path.join(be, "template.json"), JSON.stringify(template));
const examples = fs.readdirSync(path.join(velo, "examples")).filter((f) => f.endsWith(".velo")).sort()
  .map((f) => ({ file: f, code: fs.readFileSync(path.join(velo, "examples", f), "utf8") }))
  .filter((e) => !/\(web: no\)/.test(e.code.split("\n")[0]));
fs.writeFileSync(path.join(out, "examples.json"), JSON.stringify(examples));

const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`VelloScript Studio for the web built: ${(size(out) / 1048576).toFixed(1)} MB in ${path.relative(process.cwd(), out) || out}`);
