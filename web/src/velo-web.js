// Browser entry: the Velo compiler and runtime together.
import { compile, formatError, VeloError, setLang, VERSION } from "../../src/compiler/index.js";
import { createRuntime, R } from "../../src/runtime/runtime.js";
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
  createRuntime({ out: (s) => onOut(s), err: (s) => onErr(s, "error"), node: null, lang, readLine: input || null, uiRoot: appRoot });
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
export const usesPage = (src) => /^\s*use\s+(ui|g3d|dom)\b/m.test(src);

function mapLine(e, map) {
  const m = /<anonymous>:(\d+):\d+/.exec(String(e && e.stack));
  if (!m) return null;
  // new Function adds 2 lines before the body
  return map[+m[1] - 3] || null;
}
