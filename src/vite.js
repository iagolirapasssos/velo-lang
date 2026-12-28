// VelloScript for Vite: `import velo from "velo-lang/vite"` and `plugins: [velo()]`.
// Every .velo (or .vello) file becomes a module, so a page can start at <script type="module" src="/src/main.velo">,
// and VelloScript and JavaScript files can use each other.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compile, formatError, moduleRecord, parse, setLang, sourceMap, VeloError } from "./compiler/index.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const libRoot = path.resolve(here, "../libs");
const stdDir = path.join(here, "runtime/std");
// in a page: no worker threads and no Node.js crypto
const WEB = { "aes.js": "aes.web.js", "pq-load.js": "pq-load.web.js", "parallel-worker.js": "parallel-worker.web.js" };
const IS_VELO = /\.vell?o$/;
const clean = (id) => id.replace(/[?#].*$/, "");
const slashes = (p) => p.split(path.sep).join("/");

/**
 * @param {{checks?: boolean, lang?: "en"|"pt"|"es", typecheck?: boolean, strict?: boolean}} options
 * checks: the checks of types and fields while the program runs (on in development, off in the build)
 * typecheck: show what the type checker finds as warnings; strict: stop the build on them
 */
export default function velo(options = {}) {
  let build = false;
  const records = new Map();
  // what a file has with `pub`, so the type checker knows what comes from it
  const recordOf = (file) => {
    let time;
    try { time = fs.statSync(file).mtimeMs; } catch { return null; }
    const old = records.get(file);
    if (old && old.time === time) return old.record;
    let record = null;
    try { record = moduleRecord(parse(fs.readFileSync(file, "utf8"), file), file); } catch { /* the file has an error of its own: Vite shows it */ }
    records.set(file, { time, record });
    return record;
  };
  // packages with no default export can be imported as they are, and the bundler leaves out what is not used
  const plain = new Map();
  const isPlain = (file) => {
    if (!plain.has(file)) {
      let ok = false;
      try { ok = !/\bexport\s+default\b|\bas\s+default\b|\bmodule\.exports\b|\bexports\b\s*[.[]/.test(fs.readFileSync(file, "utf8")); } catch { /* not a file: a virtual module */ }
      plain.set(file, ok);
    }
    return plain.get(file);
  };
  return {
    name: "velo",
    enforce: "pre",
    config: (user) => ({
      resolve: { alias: [{ find: /^velo-lang\/runtime$/, replacement: slashes(path.join(here, "runtime/esm.js")) }] },
      optimizeDeps: { exclude: ["velo-lang"] },
      // workers written in VelloScript (use js "./worker.velo?worker") need the plugin too
      ...(user.worker && user.worker.plugins ? {} : { worker: { plugins: () => [velo(options)] } }),
    }),
    configResolved(c) { build = c.command === "build"; },
    configureServer(server) {
      // <script type="module" src="/src/main.velo">: tell Vite that it is code
      server.middlewares.use((req, _res, next) => {
        const [p, q] = String(req.url).split("?");
        if (IS_VELO.test(p) && q === undefined) req.url = p + "?import";
        else if (IS_VELO.test(p) && /(^|&)worker_file\b/.test(q)) req.url += "&import";
        next();
      });
    },
    resolveId(id, importer) {
      if (id.startsWith("velo-lib:")) return path.join(libRoot, id.slice(9));
      if (importer && id.startsWith(".") && WEB[path.basename(id)] && path.resolve(path.dirname(clean(importer)), id) === path.join(stdDir, path.basename(id))) return path.join(stdDir, WEB[path.basename(id)]);
      return null;
    },
    async transform(src, id) {
      const file = clean(id);
      if (!IS_VELO.test(file) || /[?&](raw|url|inline|worker|sharedworker)\b/.test(id)) return null;
      if (options.lang) setLang(options.lang);
      const inLib = slashes(file).startsWith(slashes(libRoot) + "/");
      try {
        const namespaces = [];
        if (build) for (const [, spec] of src.matchAll(/^\s*use\s+js\s+["']([^"']+)["']/gm)) {
          const r = await this.resolve(spec, id);
          if (r && !r.external && !/[?]/.test(r.id) && isPlain(r.id)) namespaces.push(spec);
        }
        const res = compile(src, {
          file: slashes(path.relative(process.cwd(), file)),
          target: "esm",
          checks: options.checks ?? !build,
          namespaces,
          typecheck: !inLib && options.typecheck !== false,
          ...(inLib ? { libPath: slashes(path.relative(libRoot, file)) } : {}),
          modules: (spec) => recordOf(path.resolve(path.dirname(file), IS_VELO.test(spec) ? spec : spec + ".velo")),
        });
        for (const w of res.warnings) {
          if (options.strict) throw w;
          this.warn(formatError(w, src, false, "warning").trimEnd().replace(/^warning: /, ""));
        }
        const pq = /\.pq\b/.test(res.code) ? 'import "velo-lang/src/runtime/esm-pq.js"; ' : "";
        return { code: pq + res.code, map: sourceMap(res.map, slashes(file), src) };
      } catch (e) {
        if (!(e instanceof VeloError)) throw e;
        this.error({ message: e.message, id: file, loc: { file, line: e.line, column: Math.max(0, e.col - 1) }, frame: formatError(e, src, false).trimEnd() });
      }
    },
  };
}
