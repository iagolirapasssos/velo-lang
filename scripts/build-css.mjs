// VelloCSS outside of VelloScript: the npm package in packages/vellocss, for people who use any other tool,
// and web/vello.css, which goes in the velo-lang package and on the website. Everything comes from libs/vellocss/*.velo.
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { compile } from "../src/compiler/index.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WEB = { "aes.js": "aes.web.js", "pq-load.js": "pq-load.web.js", "parallel-worker.js": "parallel-worker.web.js" };
const velo = {
  name: "velo",
  setup(b) {
    b.onResolve({ filter: /^velo-lang\/runtime$/ }, () => ({ path: path.join(root, "src/runtime/esm.js") }));
    b.onResolve({ filter: /^\.\.?\/(.*\/)?(aes|pq-load|parallel-worker)\.js$/ }, (a) => ({ path: path.join(root, "src/runtime/std", WEB[path.basename(a.path)]) }));
    b.onLoad({ filter: /\.velo$/ }, (a) => ({
      contents: compile(fs.readFileSync(a.path, "utf8"), { file: path.relative(root, a.path), target: "esm", checks: true, typecheck: false }).code,
      loader: "js",
      resolveDir: path.dirname(a.path),
    }));
  },
};

export async function buildCss() {
  const pkg = path.join(root, "packages/vellocss");
  const version = JSON.parse(fs.readFileSync(path.join(pkg, "package.json"), "utf8")).version;
  await build({ entryPoints: [path.join(pkg, "src/index.js")], outfile: path.join(pkg, "index.js"), bundle: true, format: "esm", platform: "neutral", minify: true, legalComments: "none", plugins: [velo], logLevel: "error", banner: { js: "/* VelloCSS - https://github.com/iagolirapasssos/velo-lang - Apache-2.0. Made from libs/vellocss, which is written in VelloScript */" } });
  // the time in the address: a second build in the same process reads the new file
  const css = await import(pathToFileURL(path.join(pkg, "index.js")).href + "?" + Date.now());
  if (css.VERSION !== version) throw new Error(`VERSION in libs/vellocss/vellocss.velo is ${css.VERSION}, and packages/vellocss/package.json says ${version}`);
  const classes = css.commonClasses();
  fs.writeFileSync(path.join(pkg, "vello.css"), css.sheet({ classes }));
  const small = css.sheet({ classes, minify: true });
  fs.writeFileSync(path.join(pkg, "vello.min.css"), small);
  fs.writeFileSync(path.join(root, "web/vello.css"), small);
  fs.mkdirSync(path.join(pkg, "themes"), { recursive: true });
  for (const name of Object.keys(css.PRESETS)) fs.writeFileSync(path.join(pkg, "themes", name + ".css"), `/* VelloCSS theme "${name}": load it after vello.css */\n@layer vl.tokens {\n${css.tokens(name).trim()}\n}\n`);
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(pkg, "LICENSE"));
  return small.length;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(`vello.css (${((await buildCss()) / 1024).toFixed(0)} KB)`);
