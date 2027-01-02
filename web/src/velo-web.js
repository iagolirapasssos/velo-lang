// Browser entry: the Velo compiler and runtime together.
import { compile, formatError, VeloError, setLang, VERSION } from "../../src/compiler/index.js";
import { createRuntime, R, installPq, pqReady, pqWait } from "../../src/runtime/runtime.js";
import { str, repr } from "../../src/runtime/core.js";

export { compile, formatError, VeloError, setLang, VERSION, str, repr };
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

/** Stop timers, animation loops and windows left by the previous run. */
export function cleanup() {
  for (const f of (R.cleanups || []).splice(0)) { try { f(); } catch {} }
}

/** Compile and run Velo code in the browser. Output goes to onOut(text). */
export async function run(src, { onOut = (s) => console.log(s.replace(/\n$/, "")), onErr = (s) => console.error(s), lang = "en", input, appRoot = null, file = "main.velo", keep = false, release = false } = {}) {
  setLang(lang);
  if (!keep) cleanup();
  let res;
  try {
    res = compile(src, { file, target: "web", checks: !release });
  } catch (e) {
    onErr(formatError(e, src, false), "error");
    return { ok: false, compileError: e };
  }
  // crypto.pq comes from velo-pq.mjs, loaded the first time a program uses it
  if (/\bpq\s*\./.test(src)) await pqWait();
  if (/\bpq\s*\./.test(src) && !pqReady()) {
    try { const m = await import(/* @vite-ignore */ pqUrl); installPq(m.createPq); }
    catch (e) { onErr(`crypto.pq: could not load ${pqUrl} (${e.message}). Put velo-pq.mjs next to velo.js and open the page from a web server.\n`, "error"); return { ok: false }; }
  }
  createRuntime({ out: (s) => onOut(s), err: (s) => onErr(s, "error"), node: null, lang, readLine: input || null, uiRoot: appRoot, loadLib: (p) => loadLib(p, release) });
  const t0 = performance.now();
  try {
    await new AsyncFunction(res.code)();
  } catch (e) {
    const line = mapLine(e, res.map);
    onErr(`Runtime error: ${e && e.message !== undefined ? e.message : str(e)}${line ? `\n  --> ${file}:${line}` : ""}\n`, "error");
    return { ok: false, ms: performance.now() - t0 };
  }
  return { ok: true, ms: performance.now() - t0, js: res.code };
}

/** Does this program draw on the page (ui, g3d or dom)? */
export const usesPage = (src) => /^\s*use\s+(ui|g3d|dom)\b/m.test(src) || (/^\s*use\s+(vellogame|pygame)\b/m.test(src) && /\brun_loop\s*\(/.test(src));

function mapLine(e, map) {
  const m = /<anonymous>:(\d+):\d+/.exec(String(e && e.stack));
  if (!m) return null;
  // new Function adds 2 lines before the body
  return map[+m[1] - 3] || null;
}

// Libraries written in Velo (`use velloquantum`, `use vellogame`, ...): compiled here, the first time a program uses one
// The sources come from velo-libs.json, next to velo.js (or set them with setLibSources).
// ?v= makes browsers fetch the libraries again after each new Velo
let libsUrl = (() => { try { return new URL("velo-libs.json?v=" + VERSION, import.meta.url).href; } catch { return null; } })();
let libSources = null;
let pqUrl = (() => { try { return new URL("velo-pq.mjs?v=" + VERSION, import.meta.url).href; } catch { return "./velo-pq.mjs?v=" + VERSION; } })();
export function setPqUrl(u) { pqUrl = u; }
export function setLibsUrl(u) { libsUrl = u; libSources = null; }
export function setLibSources(obj) { libSources = Promise.resolve(obj); }
const fromDisk = (url) => new Promise((done, fail) => {
  const s = document.createElement("script");
  s.src = url;
  s.onload = () => (globalThis.VELO_LIBS ? done(globalThis.VELO_LIBS) : fail(new Error("empty file")));
  s.onerror = () => fail(new Error("velo-libs.js is not there"));
  document.head.append(s);
});
async function loadLib(p, release) {
  if (!libSources) {
    if (!libsUrl) throw new Error(`use: Velo libraries need velo-libs.json next to velo.js`);
    // a page opened with two clicks cannot read a file next to it, but it can load a script: velo-libs.js has the same libraries
    const script = () => fromDisk(libsUrl.replace("velo-libs.json", "velo-libs.js"));
    libSources = libsUrl.startsWith("file:") ? script()
      : fetch(libsUrl).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).catch((e) => (typeof document === "undefined" ? Promise.reject(e) : script().catch(() => { throw e; })));
    libSources = libSources.catch((e) => { libSources = null; throw new Error(`use: could not load the Velo libraries from ${libsUrl} (${e.message}); put velo-libs.js or velo-libs.json next to velo.js`); });
  }
  const src = (await libSources)[p];
  if (src === undefined) throw new Error(`use: library file ${p} is not in this build`);
  const res = compile(src, { file: "libs/" + p, target: "node", checks: !release, libPath: p });
  return import(/* @vite-ignore */ "data:text/javascript;charset=utf-8," + encodeURIComponent(res.code));
}
