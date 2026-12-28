// Interoperability with JavaScript, Python and C++.
import { privateDir } from "./tmpdir.js";
import { R, rt, str, veloMaps } from "./core.js";

function need(name) {
  if (!R.node) throw new Error(rt("webOnlyNode", name));
  return R.node;
}

// ---------- JavaScript ----------
// a package that only has a default export gives that value
export function unwrapJs(m) {
  const ks = Object.keys(m);
  if (m.default !== undefined && (ks.length === 1 || (ks.length === 2 && ks.includes("module.exports")))) return m.default;
  return m;
}
export async function importJs(spec, whole = false) {
  const unwrap = whole ? (m) => m : unwrapJs;
  // packages bundled into a native executable by `velo build --exe`
  if (R.jsModules && Object.prototype.hasOwnProperty.call(R.jsModules, spec)) return unwrap(R.jsModules[spec]);
  if (!R.node) {
    // browser: bare names come from esm.sh
    const url = /^(https?:|\.|\/)/.test(spec) ? spec : `https://esm.sh/${spec}`;
    // without a version, the page gets whatever esm.sh serves today: pin one, like "lodash@4.17.21"
    if (!/^(https?:|\.|\/)/.test(spec) && !/^(@[^/]+\/)?[^@/]+@\d/.test(spec) && typeof console !== "undefined") console.warn(`use js "${spec}": add a version (like "${spec}@1.2.3") so the page always loads the same code`);
    return unwrap(await import(/* @vite-ignore */ url));
  }
  try {
    return unwrap(await import(spec));
  } catch (e) {
    // resolve npm packages from the user's project folder
    const { module: mod, url } = R.node;
    const req = mod.createRequire(R.node.path.join(process.cwd(), "noop.js"));
    let resolved;
    try { resolved = req.resolve(spec); } catch { throw e; }
    return unwrap(await import(url.pathToFileURL(resolved).href));
  }
}

export async function importVelo(rel, base) {
  if (R.modules[rel]) return R.modules[rel];
  if (rel.startsWith("velo-lib:")) {
    // a library that comes with VelloScript: compiled next to the program (velo-libs/), or compiled now in the browser
    const p = rel.slice(9);
    const load = R.loadLib ? R.loadLib(p) : R.libBase ? importOut(new URL("velo-libs/" + p + ".mjs", R.libBase).href) : Promise.reject(new Error(`use: the library ${p} is not available here`));
    R.modules[rel] = load;
    return load;
  }
  if (!base && R.node) base = R.libBase; // a line of the interactive editor: its files were compiled there
  if (!base) throw new Error(`use "${rel}": local files are only available in the terminal and in pages made with velo build --web --precompile`);
  const u = new URL(rel + ".mjs", base);
  return importOut(u.href);
}
// Inside an executable the compiled files are bundled in it: the launcher lists them in R.bundled
function importOut(href) {
  if (R.libBase && href.startsWith(R.libBase)) {
    const rel = decodeURIComponent(href.slice(R.libBase.length));
    if (R.bundled) { const f = R.bundled[rel]; if (f) return f(); }
    // a parallel worker runs outside the executable and cannot import its files: it gets their source
    // from the launcher (R.bundledSrc) and loads it as a module of its own
    if (R.bundledSrc && R.bundledSrc[rel] !== undefined) return importSource(rel, R.bundledSrc[rel]);
  }
  return import(href);
}
const sourceModules = new Map();
function importSource(rel, src) {
  if (!sourceModules.has(rel)) {
    const b64 = typeof Buffer !== "undefined" ? Buffer.from(src, "utf8").toString("base64") : btoa(unescape(encodeURIComponent(src)));
    sourceModules.set(rel, import("data:text/javascript;base64," + b64));
  }
  return sourceModules.get(rel);
}

// ---------- Python ----------
function dedent(code) {
  const lines = code.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
  const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
  return lines.map((l) => l.slice(ind)).join("\n");
}
const MARK = "\u0000VELO_RESULT";
function pyWrap(code) {
  return [
    "import json as __json, sys as __sys",
    "globals().update(__json.loads(__sys.stdin.read() or '{}'))",
    dedent(code),
    "if 'result' in globals():",
    `    __sys.stdout.write('\\n${"\\x00"}VELO_RESULT' + __json.dumps(result, default=str))`,
  ].join("\n");
}
let pythonCmd = null;
function findPython(cp) {
  if (pythonCmd) return pythonCmd;
  for (const c of [process.env.VELO_PYTHON, "python3", "python", "py"].filter(Boolean)) {
    const r = cp.spawnSync(c, ["--version"], { encoding: "utf8" });
    if (r.status === 0) return (pythonCmd = c);
  }
  throw new Error(rt("noTool", "python3"));
}
function splitResult(out) {
  const i = out.lastIndexOf(MARK);
  if (i < 0) return { text: out, has: false };
  return { text: out.slice(0, i).replace(/\n$/, ""), has: true, value: JSON.parse(out.slice(i + MARK.length)) };
}
let pyodide = null;
async function loadPyodide() {
  if (pyodide) return pyodide;
  if (!globalThis.loadPyodide) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js";
      s.onload = res; s.onerror = () => rej(new Error("Could not load Python (Pyodide)"));
      document.head.appendChild(s);
    });
  }
  pyodide = await globalThis.loadPyodide();
  return pyodide;
}
export function py(code, vars = {}, echo = true) {
  if (!R.node) {
    return (async () => {
      const p = await loadPyodide();
      let buf = "";
      p.setStdout({ batched: (s) => { buf += s + "\n"; } });
      p.setStderr({ batched: (s) => { buf += s + "\n"; } });
      p.globals.set("__velo_vars", p.toPy(vars));
      await p.runPythonAsync("globals().update(__velo_vars.to_py() if hasattr(__velo_vars,'to_py') else dict(__velo_vars))\n" + dedent(code));
      if (echo && buf) R.out(buf);
      const r = p.globals.get("result");
      if (r !== undefined) { const v = r && r.toJs ? r.toJs({ dict_converter: Object.fromEntries }) : r; p.globals.delete("result"); return veloMaps(v); }
      return echo ? null : buf.replace(/\n$/, "");
    })();
  }
  const cp = need("py").child_process;
  const r = cp.spawnSync(findPython(cp), ["-c", pyWrap(code)], { input: JSON.stringify(vars), encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.error) throw r.error;
  const { text, has, value } = splitResult(r.stdout || "");
  if (echo && text) R.out(text.endsWith("\n") ? text : text + "\n");
  if (r.status !== 0) throw new Error("Python: " + (r.stderr || "").trim().split("\n").slice(-3).join("\n"));
  if (r.stderr && echo) R.err(r.stderr);
  if (has) return veloMaps(value);
  return echo ? null : text;
}
export function pyModule(name) {
  // the name goes into Python code, so only a dotted module name is allowed
  if (!/^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/.test(String(name))) throw new Error(`Invalid Python module name: ${name}`);
  const call = (attr, args) =>
    py(`import ${name} as __m\n__f = __m\nfor __p in ${JSON.stringify(attr)}.split('.'):\n    __f = getattr(__f, __p)\nresult = __f(*__args) if callable(__f) else __f`, { __args: args }, false);
  const make = (path) => new Proxy(function () {}, {
    get(_, prop) {
      if (prop === "then" || prop === "__ft") return undefined;
      if (prop === "get") return (a) => call(path ? path + "." + a : a, []);
      return make(path ? `${path}.${String(prop)}` : String(prop));
    },
    apply(_, __, args) { return call(path, args); },
  });
  return make("");
}

// ---------- C++ ----------
function cppNum(v, ints) {
  if (Number.isNaN(v)) return "std::nan(\"\")";
  if (v === Infinity) return "std::numeric_limits<double>::infinity()";
  if (v === -Infinity) return "(-std::numeric_limits<double>::infinity())";
  return ints ? `${v}LL` : Number.isInteger(v) ? `${v}.0` : String(v);
}
function cppLiteral(v) {
  if (typeof v === "number") return Number.isFinite(v) && Number.isInteger(v) ? `${v}LL` : cppNum(v, false);
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return `std::string(${JSON.stringify(v)})`;
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x === "number")) {
      const ints = v.every(Number.isInteger);
      return `std::vector<${ints ? "long long" : "double"}>{${v.map((x) => cppNum(x, ints)).join(", ")}}`;
    }
    if (v.every((x) => typeof x === "string")) return `std::vector<std::string>{${v.map((x) => JSON.stringify(x)).join(", ")}}`;
  }
  return `std::string(${JSON.stringify(JSON.stringify(v))})`;
}
const CPP_HEADERS = ["iostream", "vector", "string", "cmath", "map", "unordered_map", "set", "algorithm", "numeric", "sstream", "iomanip", "functional", "memory", "array", "chrono", "cstdint", "limits"]
  .map((h) => `#include <${h}>`).join("\n");
let cxx = null;
function findCxx(cp) {
  if (cxx) return cxx;
  for (const c of [process.env.CXX, "g++", "clang++", "c++"].filter(Boolean)) {
    const r = cp.spawnSync(c, ["--version"], { encoding: "utf8" });
    if (r.status === 0) return (cxx = c);
  }
  throw new Error(rt("noTool", "g++ / clang++"));
}
export function compileCpp(source, extraFlags = []) {
  const { child_process: cp, fs, path, os, crypto } = need("cpp");
  // extra compiler flags, for example include folders and libraries: VELO_CXXFLAGS="-I/opt/include -lsqlite3"
  extraFlags = [...extraFlags, ...String(process.env.VELO_CXXFLAGS || "").split(/\s+/).filter(Boolean)];
  const h = crypto.createHash("sha1").update(source + extraFlags.join(" ")).digest("hex").slice(0, 16);
  // one folder per user, that only this user can open, so another user of the computer cannot swap the program
  const dir = privateDir({ fs, path, os }, "velo-cpp");
  const exe = path.join(dir, h + (process.platform === "win32" ? ".exe" : ""));
  if (!fs.existsSync(exe)) {
    // compile to a temporary name, then rename: a half-written program is never run
    const tmp = path.join(dir, `${h}.${process.pid}.${Date.now()}`);
    const src = tmp + ".cpp", out = tmp + (process.platform === "win32" ? ".exe" : ".bin");
    fs.writeFileSync(src, source, { mode: 0o600 });
    const r = cp.spawnSync(findCxx(cp), ["-std=c++17", "-O2", src, "-o", out, ...extraFlags], { encoding: "utf8" });
    fs.rmSync(src, { force: true });
    if (r.status !== 0) { fs.rmSync(out, { force: true }); throw new Error("C++ compile error:\n" + (r.stderr || r.stdout)); }
    fs.renameSync(out, exe);
  }
  return exe;
}
export function cpp(code, vars = {}, echo = true) {
  if (!R.node) throw new Error(rt("cppWeb"));
  const { child_process: cp } = need("cpp");
  const decls = Object.entries(vars).map(([k, v]) => `const auto ${k} = ${cppLiteral(v)};`).join("\n");
  const body = dedent(code);
  const source = /\bmain\s*\(/.test(body)
    ? `${CPP_HEADERS}\nusing namespace std;\n${decls}\n${body}\n`
    : `${CPP_HEADERS}\nusing namespace std;\n${decls}\nint main() {\n${body}\nreturn 0;\n}\n`;
  const exe = compileCpp(source);
  const r = cp.spawnSync(exe, [], { encoding: "utf8", maxBuffer: 1 << 28, stdio: echo ? ["inherit", "pipe", "pipe"] : ["pipe", "pipe", "pipe"] });
  if (echo && r.stdout) R.out(r.stdout);
  if (r.status !== 0) throw new Error("C++ program failed: " + (r.stderr || "").trim());
  return echo ? null : (r.stdout || "").replace(/\n$/, "");
}
export function cppModule(file, base) {
  const { fs, url, path } = need("cpp");
  let p = file.startsWith(".") && base ? url.fileURLToPath(new URL(file, R.sourceBase || base)) : file;
  // an executable moved to another folder looks next to itself, then in the current folder
  if (!fs.existsSync(p) && !path.isAbsolute(file)) {
    p = [path.join(path.dirname(process.execPath), file), path.resolve(file)].find((c) => fs.existsSync(c)) || p;
  }
  return {
    path: p,
    run(...args) {
      const exe = compileCpp(fs.readFileSync(p, "utf8"));
      const r = R.node.child_process.spawnSync(exe, args.map(String), { encoding: "utf8" });
      if (r.status !== 0) throw new Error(r.stderr);
      return r.stdout.replace(/\n$/, "");
    },
  };
}
export { str as _str };
