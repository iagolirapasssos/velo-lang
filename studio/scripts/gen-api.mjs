// Writes app/renderer/src/velo-api.gen.json: the VelloScript keywords, built-in functions and standard modules,
// with parameter lists read from the runtime itself, so completion always matches the compiler next to it.
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import vm from "node:vm";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const velo = path.resolve(here, "../..");
const imp = (p) => import(url.pathToFileURL(path.join(velo, p)).href);
const { KEYWORDS } = await imp("src/compiler/lexer.js");
const { BUILTINS, STD_MODULES, TYPE_NAMES } = await imp("src/compiler/names.js");
const { VERSION } = await imp("src/compiler/index.js");
const { STD, b, createRuntime } = await imp("src/runtime/runtime.js");
createRuntime({ out: () => {}, err: () => {} });

function params(fn) {
  const s = Function.prototype.toString.call(fn);
  if (/\[native code\]/.test(s)) return fn.length ? Array.from({ length: fn.length }, (_, i) => "x" + (i ? i + 1 : "")) : [];
  let m = /^(?:async\s*)?(?:function\s*\*?\s*[\w$]*\s*|[\w$]+\s*)?\(([^)]*)\)/.exec(s) || /^(?:async\s*)?([\w$]+)\s*=>/.exec(s);
  if (!m) return [];
  return m[1].split(",").map((p) => p.trim()).filter(Boolean).map((p) => p.replace(/\s*=\s*/, " = ").replace(/^\.\.\./, "..."));
}

// module descriptions from the docs table
const docs = fs.readFileSync(path.join(velo, "docs/stdlib.md"), "utf8");
const desc = {};
for (const m of docs.matchAll(/^\| \[`(\w+)`\]\(#\w+\) \| (.+?) \|$/gm)) desc[m[1]] = m[2];

const modules = {};
for (const name of STD_MODULES) {
  const mod = STD[name];
  if (!mod) continue;
  const members = [];
  for (const k of Object.keys(mod).sort()) {
    if (k.startsWith("_")) continue;
    const v = mod[k];
    if (typeof v === "function") {
      const isClass = /^class\b/.test(Function.prototype.toString.call(v)) || /^[A-Z]/.test(k);
      members.push({ name: k, kind: isClass ? "class" : "function", params: params(v) });
    } else members.push({ name: k, kind: "constant", value: typeof v === "number" || typeof v === "string" ? String(v).slice(0, 40) : typeof v });
  }
  modules[name] = { description: desc[name] || "", members };
}

const builtins = BUILTINS.map((name) => {
  const v = b[name];
  return typeof v === "function" ? { name, kind: "function", params: params(v) } : { name, kind: "constant" };
});

// methods the runtime adds to lists, strings, sets and maps
const fresh = vm.runInNewContext("({ Array, String, Set, Map, Number })");
function added(proto, freshProto) {
  const base = new Set(Object.getOwnPropertyNames(freshProto));
  return Object.getOwnPropertyNames(proto).filter((k) => !base.has(k) && typeof proto[k] === "function" && !k.startsWith("_") && !k.startsWith("op_"))
    .sort().map((k) => ({ name: k, kind: "method", params: params(proto[k]) }));
}
const methods = {
  list: added(Array.prototype, fresh.Array.prototype),
  str: added(String.prototype, fresh.String.prototype),
  set: added(Set.prototype, fresh.Set.prototype),
  map: added(Map.prototype, fresh.Map.prototype),
  num: added(Number.prototype, fresh.Number.prototype),
};

const out = { version: VERSION, keywords: [...KEYWORDS].sort(), types: TYPE_NAMES, builtins, modules, methods };
const file = path.join(here, "../app/renderer/src/velo-api.gen.json");
fs.writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
console.log(`velo-api.gen.json: VelloScript ${VERSION}, ${builtins.length} built-ins, ${Object.keys(modules).length} modules, ${methods.list.length} list and ${methods.str.length} string methods`);
