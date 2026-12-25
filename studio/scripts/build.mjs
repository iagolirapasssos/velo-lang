// Builds VelloScript Studio's window code and copies the VelloScript compiler next to it.
//   node scripts/build.mjs          production build (minified)
//   node scripts/build.mjs --dev    readable build with source maps
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { spawnSync } from "node:child_process";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const studio = path.resolve(here, "..");
const velo = path.resolve(studio, "..");
const dev = process.argv.includes("--dev");
const out = path.join(studio, "app/renderer/dist");

// 1. the VelloScript runtime bundle that `velo build` needs (made by the VelloScript repository's own script)
if (!fs.existsSync(path.join(velo, "src/cli/runtime-source.gen.js"))) {
  const r = spawnSync(process.execPath, [path.join(velo, "scripts/bundle.mjs")], { cwd: velo, stdio: "inherit" });
  if (r.status !== 0) { console.error("Run `npm install` in the VelloScript repository first (it needs esbuild)."); process.exit(1); }
}

// 2. the list of VelloScript names for completion
spawnSync(process.execPath, [path.join(here, "gen-api.mjs")], { stdio: "inherit" });

// 3. a copy of the VelloScript compiler and command line, run by VelloScript Studio's own Node.js
const vendor = path.join(studio, "vendor/velo");
fs.rmSync(vendor, { recursive: true, force: true });
fs.mkdirSync(vendor, { recursive: true });
fs.cpSync(path.join(velo, "src"), path.join(vendor, "src"), { recursive: true });
fs.writeFileSync(path.join(vendor, "package.json"), JSON.stringify({ name: "velo-lang-bundled", type: "module", private: true, version: JSON.parse(fs.readFileSync(path.join(velo, "package.json"), "utf8")).version }, null, 2));
for (const f of ["LICENSE"]) if (fs.existsSync(path.join(velo, f))) fs.copyFileSync(path.join(velo, f), path.join(vendor, f));
// the packages the VelloScript runtime imports (like @noble/post-quantum for crypto.pq), with what they need in turn
const veloDeps = JSON.parse(fs.readFileSync(path.join(velo, "package.json"), "utf8")).dependencies || {};
const copied = new Set();
const copyDep = (name) => {
  if (copied.has(name)) return;
  copied.add(name);
  const from = path.join(velo, "node_modules", name);
  if (!fs.existsSync(from)) { console.error(`The VelloScript package ${name} is missing: run \`npm ci\` in the VelloScript repository first.`); process.exit(1); }
  fs.cpSync(from, path.join(vendor, "node_modules", name), { recursive: true, filter: (p) => !/[\\/](test|tests|\.github)([\\/]|$)/.test(p.slice(from.length)) });
  for (const d of Object.keys(JSON.parse(fs.readFileSync(path.join(from, "package.json"), "utf8")).dependencies || {})) copyDep(d);
};
for (const d of Object.keys(veloDeps)) copyDep(d);

// 4. window code
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
const common = {
  bundle: true,
  minify: !dev,
  sourcemap: dev ? "inline" : false,
  legalComments: "none",
  target: "chrome130",
  logLevel: "warning",
  loader: { ".ttf": "file", ".woff2": "file", ".svg": "file", ".json": "json" },
  define: { "process.env.NODE_ENV": dev ? '"development"' : '"production"' },
};
await build({
  ...common,
  entryPoints: { main: path.join(studio, "app/renderer/src/main.js"), preview: path.join(studio, "app/renderer/src/preview.js") },
  outdir: out,
  format: "esm",
  splitting: true,
  chunkNames: "chunks/[name]-[hash]",
  assetNames: "assets/[name]-[hash]",
  external: ["../dist/fonts/*"],
});
for (const [entry, name] of [["app/renderer/src/editor.worker.js", "editor.worker.js"], ["app/renderer/src/ext/worker.js", "ext-worker.js"]]) {
  await build({ ...common, entryPoints: [path.join(studio, entry)], outfile: path.join(out, name), format: "esm" });
}

// 5. fonts and images
const nm = (p) => path.join(studio, "node_modules", p);
fs.copyFileSync(nm("material-symbols/material-symbols-rounded.woff2"), path.join(out, "fonts/material-symbols-rounded.woff2"));
fs.copyFileSync(nm("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2"), path.join(out, "fonts/jetbrains-mono-400.woff2"));
fs.copyFileSync(nm("@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2"), path.join(out, "fonts/jetbrains-mono-700.woff2"));
fs.copyFileSync(path.join(velo, "web/assets/logo.svg"), path.join(out, "logo.svg"));
if (fs.existsSync(path.join(studio, "build/icon.png"))) fs.copyFileSync(path.join(studio, "build/icon.png"), path.join(out, "icon.png"));

const size = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log(`VelloScript Studio built (${dev ? "dev" : "production"}): ${(size(out) / 1048576).toFixed(1)} MB in app/renderer/dist, VelloScript compiler in vendor/velo`);
