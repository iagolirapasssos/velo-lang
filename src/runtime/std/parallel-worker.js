// The source of the code that runs inside each worker thread (Node.js and Bun only).
// Pages made with velo build --web --precompile use parallel-worker.web.js instead: in a page,
// parallel runs in the page itself, so this code (and its new Function) is not needed there.
export const WORKER_SRC = `
import { parentPort, workerData } from "node:worker_threads";
import module from "node:module";
const rt = await import(workerData.runtime);
const req = module.createRequire(import.meta.url);
const node = {};
for (const m of ["fs", "path", "os", "url", "crypto", "child_process", "http", "module"]) Object.defineProperty(node, m, { get: () => req("node:" + m), enumerable: true });
const v = rt.createRuntime({ node, argv: [], lang: workerData.lang, inWorker: true, workerId: workerData.id, runtimeUrl: workerData.runtime, libBase: workerData.libBase || null, bundledSrc: workerData.bundledSrc || null });
const cache = new Map();
const NAMES = Object.keys(rt.STD).filter((n) => /^[A-Za-z_$][\\w$]*$/.test(n) && !["default", "function", "class", "new", "delete", "in", "do", "if", "for", "var", "let"].includes(n));
const make = async (src, mods) => {
  // the VelloScript libraries this function uses (use velloscience as sp): the worker imports them itself
  const list = Array.isArray(mods) ? mods : [];
  const key = src + "\u0000" + list.map((m) => m.name + "=" + m.spec).join(",");
  let f = cache.get(key);
  if (!f) {
    // inside an executable the bundler may rename a module (math -> math2): bind those names too
    const names = [...NAMES], values = NAMES.map((n) => rt.STD[n]);
    for (const m of Array.from(src.matchAll(/\\b(([A-Za-z_]\\w*?)\\d+)\\b/g))) { const base = m[2], all = m[1];
      if (!names.includes(all) && Object.hasOwn(rt.STD, base)) { names.push(all); values.push(rt.STD[base]); }
    }
    for (const m of list) {
      if (names.includes(m.name)) continue;
      names.push(m.name);
      values.push(await v.importVelo(m.spec, m.base || undefined));
    }
    const vName = (src.match(/\\b(__v\\d*)\\b/) || [, "__v"])[1];
    f = new Function(vName, ...names, '"use strict"; return (' + src + ");")(v, ...values);
    cache.set(key, f);
  }
  return f;
};
parentPort.on("message", async (m) => {
  try {
    for (const l of m.loops || []) v.loop(...l);
    const f = await make(m.src, m.mods);
    if (m.wire && v.fromWire) m = v.fromWire(m);
    let value;
    // each task starts its own random numbers: they depend on the seed of the program and on the place of the task
    const seeds = m.rng || { base: null, first: 0 };
    rt.rngTask(seeds.base, seeds.first);
    if (m.kind === "map") { value = []; for (const x of m.items) { rt.rngTask(seeds.base, seeds.first + value.length); value.push(await f(x)); } }
    else value = await f(m.start, m.end, ...m.args);
    const w = v.toWire ? v.toWire(value, true) : value;
    parentPort.postMessage({ id: m.id, ok: true, value: w, wire: w !== value });
  } catch (e) {
    let error = e && e.message !== undefined ? e.message : String(e);
    const free = e instanceof ReferenceError && /^(\\w+) is not defined/.exec(error);
    if (free) error = workerData.messages.outside.replaceAll("{0}", free[1].replace(/^__C_/, "").replace(/^\\$(?=__)/, ""));
    parentPort.postMessage({ id: m.id, ok: false, error, name: e && e.name });
  }
});
`;
