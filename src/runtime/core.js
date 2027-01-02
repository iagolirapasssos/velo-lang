// VelloScript runtime core. Works in Node.js, Bun and browsers.
// The compiler emits calls to these helpers as `__v.<name>`.

export const R = {
  out: (s) => { if (typeof process !== "undefined" && process.stdout) { try { process.stdout.write(s); } catch (e) { if (e.code === "EPIPE") process.exit(0); throw e; } } else console.log(s.replace(/\n$/, "")); },
  err: (s) => (typeof process !== "undefined" && process.stderr ? process.stderr.write(s) : console.error(s)),
  readLine: null, // set by host
  beforeRead: null, // set by the interactive editor
  node: null, // { fs, path, os, child_process, crypto, url, module } set by the CLI
  argv: [],
  lang: "en",
  web: typeof window !== "undefined" && typeof document !== "undefined",
  modules: {},
  useMods: {},   // alias -> { spec, base }: the VelloScript modules a worker may import (see parallel)
};

// `use velloscience as sp` at the top of a file records the alias here, so that a function sent to
// parallel can call sp.gamma(x) inside a worker: the worker imports the same module itself.
export function useMod(name, spec, base) { R.useMods[name] = { spec, base: base || null }; }
// the modules a function needs: the aliases that appear as whole words in its source
export function modsOf(src) {
  const out = [];
  for (const name of Object.keys(R.useMods)) {
    if (new RegExp("\\b" + name.replace(/[$]/g, "\\$&") + "\\b").test(src)) out.push({ name, ...R.useMods[name] });
  }
  return out;
}

// ---------- messages ----------
const RT = {
  index: ["Index {0} is out of range (size {1})", "Índice {0} fora do intervalo (tamanho {1})", "Índice {0} fuera de rango (tamaño {1})"],
  parallelFn: ["parallel needs a VelloScript function (fn) that uses only its parameters and standard modules", "parallel precisa de uma função VelloScript (fn) que use só os seus parâmetros e módulos padrão", "parallel necesita una función VelloScript (fn) que use solo sus parámetros y módulos estándar"],
  mathType: ["Cannot do {1} {0} {2}.", "Não dá para fazer {1} {0} {2}.", "No se puede hacer {1} {0} {2}."],
  orderType: ["Cannot compare {1} {0} {2}.", "Não dá para comparar {1} {0} {2}.", "No se puede comparar {1} {0} {2}."],
  orderTextHint: ["Text is compared only with text: turn it into a number first with int(x) or float(x), or the number into text with str(x).", "Texto só se compara com texto: transforme antes com int(x) ou float(x), ou o número em texto com str(x).", "Un texto solo se compara con texto: conviértelo antes con int(x) o float(x), o el número en texto con str(x)."],
  argNilHint: ["The value is nil (no value): check where it should get its value, or use x ?? 0.", "O valor é nil (sem valor): veja onde ele deveria receber o valor, ou use x ?? 0.", "El valor es nil (sin valor): revisa dónde debería recibir su valor, o usa x ?? 0."],
  badDate: ["{0} is not a day on the calendar", "{0} não é um dia do calendário", "{0} no es un día del calendario"],
  parallelSend: ["parallel could not send a value to its workers ({0}). Send numbers, text, lists, maps and enum values", "parallel não conseguiu enviar um valor aos workers ({0}). Envie números, textos, listas, mapas e valores de enum", "parallel no pudo enviar un valor a sus workers ({0}). Envía números, textos, listas, mapas y valores de enum"],
  noType: ["'{0}' is not a type: check the name and that its file says pub", "'{0}' não é um tipo: confira o nome e se o arquivo dele diz pub", "'{0}' no es un tipo: revisa el nombre y que su archivo diga pub"],
  dateArg: ["date.{0}() needs a date (from date.now, date.parse or a text like \"2026-03-05\"), not {1}.", "date.{0}() precisa de uma data (de date.now, date.parse ou um texto como \"2026-03-05\"), não de {1}.", "date.{0}() necesita una fecha (de date.now, date.parse o un texto como \"2026-03-05\"), no {1}."],
  numArg: ["{0}() needs a number, not {1}.", "{0}() precisa de um número, não de {1}.", "{0}() necesita un número, no {1}."],
  mathNeg: ["Cannot do -{0}.", "Não dá para fazer -{0}.", "No se puede hacer -{0}."],
  mathNot: ["Cannot do ~{0}.", "Não dá para fazer ~{0}.", "No se puede hacer ~{0}."],
  mathTextHint: ["Text is not a number: turn it into one first with int(x) or float(x).", "Texto não é número: transforme antes com int(x) ou float(x).", "Un texto no es un número: conviértelo antes con int(x) o float(x)."],
  mathNilHint: ["One side is nil (no value): check where it should get its value, or use x ?? 0.", "Um dos lados é nil (sem valor): veja onde ele deveria receber o valor, ou use x ?? 0.", "Un lado es nil (sin valor): revisa dónde debería recibir su valor, o usa x ?? 0."],
  bigintWhole: ["bigint() needs a whole number, and {0} is not one. Use round() or floor() first", "bigint() precisa de um número inteiro, e {0} não é. Use round() ou floor() antes", "bigint() necesita un número entero, y {0} no lo es. Usa round() o floor() antes"],
  intTooBig: ["'{0}' should be an exact int, but {1} is past 9007199254740991, where numbers lose digits. Use bigint() for exact big numbers, or float if an approximate value is fine", "'{0}' deveria ser um int exato, mas {1} passou de 9007199254740991, onde os números perdem dígitos. Use bigint() para números grandes exatos, ou float se um valor aproximado servir", "'{0}' debería ser un int exacto, pero {1} pasó de 9007199254740991, donde los números pierden dígitos. Usa bigint() para números grandes exactos, o float si un valor aproximado sirve"],
  clusterLocalMod: ["another computer does not have the files of this program, so a function sent to a cluster cannot use '{0}': send what it needs as arguments, or use one of VelloScript's own libraries", "outro computador não tem os arquivos deste programa, então uma função enviada ao cluster não pode usar '{0}': envie o que ela precisa como argumentos, ou use uma biblioteca da própria VelloScript", "otra computadora no tiene los archivos de este programa, así que una función enviada al cluster no puede usar '{0}': envía lo que necesita como argumentos, o usa una biblioteca de la propia VelloScript"],
  parallelOutside: ["'{0}' is not known inside the worker: a function sent to parallel can use its parameters, the standard modules and the modules the file brings in with use, so pass '{0}' as an argument", "'{0}' não existe dentro do worker: uma função enviada ao parallel pode usar os seus parâmetros, os módulos padrão e os módulos que o arquivo traz com use, então passe '{0}' como argumento", "'{0}' no existe dentro del worker: una función enviada a parallel puede usar sus parámetros, los módulos estándar y los módulos que el archivo trae con use, así que pasa '{0}' como argumento"],
  parallelWorkerExit: ["A parallel worker stopped unexpectedly (exit code {0}); the pool was closed", "Um worker do parallel parou de repente (código {0}); o pool foi fechado", "Un worker de parallel se detuvo de repente (código {0}); el pool se cerró"],
  sameLength: ["{0} needs two lists of the same size, and these have {1} and {2} values", "{0} precisa de duas listas do mesmo tamanho, e estas têm {1} e {2} valores", "{0} necesita dos listas del mismo tamaño, y estas tienen {1} y {2} valores"],
  percentRange: ["stats.percentile() needs p from 0 to 100, not {0}", "stats.percentile() precisa de p entre 0 e 100, não {0}", "stats.percentile() necesita p entre 0 y 100, no {0}"],
  histFinite: ["stats.histogram() cannot place nan or inf in a slice: take them out first with stats.clean(xs)", "stats.histogram() não tem fatia para nan ou inf: tire-os antes com stats.clean(xs)", "stats.histogram() no tiene porción para nan o inf: quítalos antes con stats.clean(xs)"],
  matSquare: ["This operation needs a square matrix, with rows of the same size", "Esta operação precisa de uma matriz quadrada, com linhas do mesmo tamanho", "Esta operación necesita una matriz cuadrada, con filas del mismo tamaño"],
  matSingular: ["Matrix is not invertible", "A matriz não tem inversa", "La matriz no tiene inversa"],
  matShape: ["These sizes do not fit: {0} {1} {2}", "Estes tamanhos não combinam: {0} {1} {2}", "Estos tamaños no encajan: {0} {1} {2}"],
  sumText: ["sum() adds numbers. To join texts use join(list, \"\") or list.join(\"\")", "sum() soma números. Para juntar textos use join(lista, \"\") ou lista.join(\"\")", "sum() suma números. Para unir textos use join(lista, \"\") o lista.join(\"\")"],
  parallelClosed: ["The pool was closed before this task finished", "O pool foi fechado antes desta tarefa terminar", "El pool se cerró antes de que terminara esta tarea"],
  parallelNoRuntime: ["parallel could not find the VelloScript runtime for its workers; run the program with velo run", "parallel não encontrou o runtime da VelloScript para os workers; rode o programa com velo run", "parallel no encontró el runtime de VelloScript para sus workers; ejecuta el programa con velo run"],
  clusterNoHosts: ["parallel.cluster needs at least one address, like \"192.168.0.10:7070\"", "parallel.cluster precisa de pelo menos um endereço, como \"192.168.0.10:7070\"", "parallel.cluster necesita al menos una dirección, como \"192.168.0.10:7070\""],
  stepZero: ["The step cannot be 0", "O passo não pode ser 0", "El paso no puede ser 0"],
  chunkSize: ["chunk() needs a size of 1 or more, got {0}", "chunk() precisa de um tamanho 1 ou maior, recebeu {0}", "chunk() necesita un tamaño de 1 o más, recibió {0}"],
  notFn: ["{0} is not a function here", "{0} não é uma função aqui", "{0} no es una función aquí"],
  indexInt: ["Index {0} must be a whole number", "O índice {0} precisa ser um número inteiro", "El índice {0} debe ser un número entero"],
  type: ["'{0}' should be {1} but got {2}", "'{0}' deveria ser {1} mas recebeu {2}", "'{0}' debería ser {1} pero recibió {2}"],
  notIter: ["Cannot loop over {0}", "Não é possível percorrer {0}", "No se puede recorrer {0}"],
  assert: ["Assertion failed", "Verificação falhou", "Verificación fallida"],
  noTool: ["This needs '{0}' installed and on your PATH", "Isto precisa do '{0}' instalado e no PATH", "Esto necesita '{0}' instalado y en el PATH"],
  webOnlyNode: ["'{0}' is only available in the terminal (velo run), not in the browser", "'{0}' só funciona no terminal (velo run), não no navegador", "'{0}' solo funciona en la terminal (velo run), no en el navegador"],
  cppWeb: ["C++ blocks need the VelloScript CLI and a C++ compiler (g++ or clang++)", "Blocos C++ precisam do VelloScript no terminal e de um compilador C++ (g++ ou clang++)", "Los bloques C++ necesitan VelloScript en la terminal y un compilador C++ (g++ o clang++)"],
  divZero: ["Division by zero", "Divisão por zero", "División por cero"],
};
export function rt(key, ...a) {
  const row = RT[key];
  const i = Math.max(0, ["en", "pt", "es"].indexOf(R.lang));
  return (row[i] || row[0]).replace(/\{(\d)\}/g, (_, k) => String(a[+k]));
}

// ---------- values ----------
export class Named { constructor(o) { this.o = o; } }
export function named(o) { return new Named(o); }
export function args(arr, names) {
  const last = arr[arr.length - 1];
  if (last instanceof Named) {
    const out = arr.slice(0, -1);
    for (const [k, v] of Object.entries(last.o)) {
      const i = names.indexOf(k);
      if (i >= 0) out[i] = v;
    }
    return out;
  }
  return arr;
}
export function popNamed(arr) {
  const last = arr[arr.length - 1];
  if (last instanceof Named) { arr.pop(); return last.o; }
  return {};
}

export class Range {
  constructor(start, end, inclusive = false, step = 1) {
    this.start = start; this.end = end; this.inclusive = inclusive; this.step = step === undefined || step === null ? 1 : step;
    if (this.step === 0 || Number.isNaN(this.step)) throw new RangeError(rt("stepZero"));
  }
  *[Symbol.iterator]() {
    const { start, end, step } = this;
    if (typeof start === "string") {
      const a = start.codePointAt(0), b = end.codePointAt(0);
      for (let c = a; this.inclusive ? c <= b : c < b; c += step) yield String.fromCodePoint(c);
      return;
    }
    if (step > 0) for (let i = start; this.inclusive ? i <= end : i < end; i += step) yield i;
    else for (let i = start; this.inclusive ? i >= end : i > end; i += step) yield i;
  }
  get length() {
    const n = Math.ceil((this.end - this.start + (this.inclusive ? Math.sign(this.step) : 0)) / this.step);
    return Math.max(0, n);
  }
  includes(x) {
    if (this.step !== 1) return [...this].includes(x);
    return x >= this.start && (this.inclusive ? x <= this.end : x < this.end);
  }
  to_list() { return [...this]; }
  toString() { return `${this.start}${this.inclusive ? "..=" : ".."}${this.end}`; }
}
export function range(a, b, inclusive = false, step = 1) { return new Range(a, b, inclusive, step); }

// The prototype of VelloScript maps: frozen, outside Object.prototype, with no text keys at all, so "constructor",
// "toString" or "__proto__" are ordinary keys and JSON cannot pollute other maps. Its only member, a symbol,
// keeps comparisons like `m > 5` false (as before) instead of an error.
export const MAP_PROTO = Object.freeze(Object.create(null, {
  [Symbol.toPrimitive]: { value(hint) { return hint === "number" ? NaN : "[object Object]"; } },
}));
function isPlainObject(x) {
  if (x === null || typeof x !== "object") return false;
  const p = Object.getPrototypeOf(x);
  return p === Object.prototype || p === MAP_PROTO || p === null;
}
export { isPlainObject };
// VelloScript maps use MAP_PROTO (above): a key like "constructor" or "__proto__" is just a key,
// and JSON from a visitor cannot change other maps (prototype pollution).
export const newMap = () => Object.create(MAP_PROTO);
// copy maps into a new VelloScript map, key by key (never Object.assign or {...}, which can carry a __proto__)
export function mapMerge(...ms) {
  const o = Object.create(MAP_PROTO);
  for (const m of ms) {
    if (m instanceof Map) { for (const [k, v] of m) o[k] = v; continue; }
    if (m == null || typeof m !== "object") continue;
    for (const k of Object.keys(m)) o[k] = m[k];
  }
  return o;
}
export function mapFrom(entries) { const o = Object.create(MAP_PROTO); for (const [k, v] of entries) o[k] = v; return o; }
// turn every plain object inside x (from JSON, structuredClone, ...) into a VelloScript map
export function veloMaps(x, seen) {
  if (x === null || typeof x !== "object") return x;
  if (Array.isArray(x)) {
    seen = seen || new Map();
    if (seen.has(x)) return x;
    seen.set(x, x);
    for (let i = 0; i < x.length; i++) x[i] = veloMaps(x[i], seen);
    return x;
  }
  if (Object.getPrototypeOf(x) === Object.prototype && !x.__enum) {
    seen = seen || new Map();
    if (seen.has(x)) return seen.get(x);
    const o = Object.create(MAP_PROTO);
    seen.set(x, o);
    for (const k of Object.keys(x)) o[k] = veloMaps(x[k], seen);
    return o;
  }
  return x;
}
export const parseJson = (s) => veloMaps(JSON.parse(s));

export function typeOf(x) {
  if (x === null || x === undefined) return "nil";
  switch (typeof x) {
    case "number": return Number.isInteger(x) ? "int" : "float";
    case "bigint": return "int";
    case "string": return "str";
    case "boolean": return "bool";
    case "function": return x.__veloClass ? "class" : "fn";
  }
  if (Array.isArray(x)) return "list";
  if (x instanceof Set) return "set";
  if (x instanceof Map || isPlainObject(x)) return "map";
  if (x instanceof Range) return "range";
  if (x instanceof Error) return (x.constructor && x.constructor.__veloName) || "error";
  if (x.__enum) return x.__enum;
  const c = x.constructor;
  return (c && (c.__veloName || c.name)) || "object";
}

// a type known by name (type Id = ..., t.Box from another file), worked out the first time a value is checked
export class TypeRef {
  constructor(get, label) { this.get = get; this.label = label; this.spec = undefined; }
  resolve() {
    if (this.spec === undefined) {
      const s = this.get();
      if (s === undefined || s === null) throw new TypeError(rt("noType", this.label));
      // type A in one file can stand for a type of another file, which stands for another one
      if (s instanceof TypeRef) { this.spec = "any"; this.spec = s.resolve(); } // "any" while it looks: two types that name each other end here
      else this.spec = s;
    }
    return this.spec;
  }
}
export const typeRef = (get, label) => new TypeRef(get, label);
export function isType(v, spec) {
  if (spec instanceof TypeRef) spec = spec.resolve();
  if (Array.isArray(spec)) return spec.some((s) => isType(v, s));
  // an enum as a type: one of its own values (Cor.Azul is Cor)
  if (spec && typeof spec === "object" && spec.__veloEnum) return !!v && typeof v === "object" && v.__enum === spec.__veloEnum && spec[v.name] === v;
  if (typeof spec === "function") {
    if (spec === Number) return typeof v === "number";
    if (spec === String) return typeof v === "string";
    return v instanceof spec;
  }
  switch (spec) {
    case "any": return true;
    case "nil": case "void": return v === null || v === undefined;
    case "int": return Number.isInteger(v) || typeof v === "bigint";
    case "float": case "num": return typeof v === "number";
    case "str": return typeof v === "string";
    case "bool": return typeof v === "boolean";
    case "list": return Array.isArray(v) || (ArrayBuffer.isView(v) && !(v instanceof DataView)); // number blocks (mem, parallel) count as lists
    case "map": case "dict": return v instanceof Map || isPlainObject(v);
    case "set": return v instanceof Set;
    case "fn": return typeof v === "function";
  }
  return typeOf(v) === spec;
}
// xs.sort(): the same order as sorted(xs). A function with one parameter gives the key (xs.sort(p => p.age));
// with two it compares, as in JavaScript.
export function sortIn(o, f) {
  if (!Array.isArray(o)) return f === undefined ? o.sort() : o.sort(f);
  if (f === undefined || f === null) return o.sort((a, b) => order(a, b));
  return typeof f === "function" && f.length === 1 ? o.sort((a, b) => order(f(a), f(b))) : o.sort(f);
}
// The field types of a class, kept on its prototype as __ft: {x: "float", next: [Node, "nil"]}.
// No parent, so a field called toString or constructor is only there when the class gives it a type.
class FieldTypes {}
delete FieldTypes.prototype.constructor;
Object.setPrototypeOf(FieldTypes.prototype, null);
// A type that is a class, looked up when it is first needed: class Node { next: Node? } names itself,
// and a field can use a class written further down.
class Late { constructor(get) { this.get = get; this.spec = null; } }
export const late = (get) => new Late(get);
// nil.name = v, with the message JavaScript gives
export function nilSet(k) { throw new TypeError(`Cannot set properties of null (setting '${k}')`); }
// obj.name = v where obj's class gives the field a type (spec); the right value of a common type passes at once
export function checkField(spec, v, o, k) {
  if (spec === undefined) return v;
  if (typeof v === "number" ? spec === "float" || spec === "num" || (spec === "int" && Number.isSafeInteger(v)) : typeof v === "string" && spec === "str") return v;
  if (!(o.__ft instanceof FieldTypes)) return v; // an object from another language that answers to any name
  return check(v, spec, `${(o.constructor && o.constructor.__veloName) || "object"}.${k}`);
}
export function check(v, spec, name) {
  if (spec instanceof Late) spec = spec.spec || (spec.spec = spec.get());
  if (spec instanceof TypeRef) spec = spec.resolve();
  // an int past 2^53 has already lost digits: say so instead of going on with a wrong number
  if ((spec === "int" || (Array.isArray(spec) && spec.includes("int"))) && typeof v === "number" && Number.isInteger(v) && !Number.isSafeInteger(v)) { const e = new RangeError(rt("intTooBig", name, String(v))); e.name = "OverflowError"; throw e; }
  if (isType(v, spec)) return v;
  const nameOf = (s) => (s instanceof TypeRef ? s.label : typeof s === "function" ? s.__veloName || s.name : s && typeof s === "object" && s.__veloEnum ? s.__veloEnum : s);
  const want = Array.isArray(spec) ? spec.map(nameOf).join(" | ") : nameOf(spec);
  const e = new TypeError(rt("type", name, want, v === null || v === undefined ? "nil" : `${typeOf(v)} ${repr(v)}`.slice(0, 80)));
  throw e;
}

// ---------- string conversion ----------
export function repr(x, depth = 0, seen) {
  if (typeof x === "string") return JSON.stringify(x);
  return str(x, depth, seen);
}
// repr(x) of a program: numbers with all their digits, inside lists and maps too (print shows 15)
let allDigits = false;
export function reprExact(x) { const was = allDigits; allDigits = true; try { return repr(x); } finally { allDigits = was; } }
export function fmtNum(n) {
  if (Number.isInteger(n)) return String(n);
  if (!isFinite(n)) return n > 0 ? "inf" : n < 0 ? "-inf" : "nan";
  const s = String(n);
  if (allDigits || s.includes("e")) return s;
  // trim floating point noise like 0.30000000000000004
  const r = Number(n.toPrecision(15));
  return String(r);
}
export function str(x, depth = 0, seen) {
  if (x === null || x === undefined) return "nil";
  switch (typeof x) {
    case "string": return x;
    case "number": return fmtNum(x);
    case "boolean": return x ? "true" : "false";
    case "bigint": return x.toString();
    case "function": return x.__veloClass ? `<class ${x.__veloName}>` : `<fn ${x.name || "anonymous"}>`;
    case "symbol": return x.toString();
  }
  if (depth > 6) return "...";
  seen = seen || new Set();
  if (seen.has(x)) return "<cycle>";
  seen.add(x);
  try {
    if (typeof x.to_str === "function") return String(x.to_str());
    if (Array.isArray(x)) return "[" + x.map((v) => repr(v, depth + 1, seen)).join(", ") + "]";
    if (x instanceof Set) return "set{" + [...x].map((v) => repr(v, depth + 1, seen)).join(", ") + "}";
    if (x instanceof Map) return "{" + [...x].map(([k, v]) => `${repr(k, depth + 1, seen)}: ${repr(v, depth + 1, seen)}`).join(", ") + "}";
    if (x instanceof Range) return x.toString();
    if (x instanceof Error) return `${x.name === "Error" ? "Error" : x.name}: ${x.message}`;
    if (x instanceof Promise) return "<promise>";
    if (x.__enum) return `${x.__enum}.${x.name}`;
    if (x instanceof Date) return x.toISOString();
    if (isPlainObject(x)) {
      const ks = Object.keys(x);
      if (!ks.length) return "{}";
      return "{" + ks.map((k) => `${/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? k : JSON.stringify(k)}: ${repr(x[k], depth + 1, seen)}`).join(", ") + "}";
    }
    const c = x.constructor;
    if (c && c.__veloName) {
      const fields = c.__veloFields || Object.keys(x);
      return `${c.__veloName}(${fields.map((f) => `${f}: ${repr(x[f], depth + 1, seen)}`).join(", ")})`;
    }
    if (typeof x.toString === "function" && x.toString !== Object.prototype.toString) return x.toString();
    try { return JSON.stringify(x); } catch { return "<object>"; }
  } finally {
    seen.delete(x);
  }
}

// {value:.2f}  {n:>8}  {n:08.3f}  {n:x}  {p:%}
export function fmt(x, spec) {
  const m = /^([<>^])?(0)?(\d+)?(?:\.(\d+))?([fdxXobe%])?$/.exec(spec || "");
  if (!m) return str(x);
  const [, align, zero, width, prec, kind] = m;
  let s;
  if (typeof x === "number") {
    switch (kind) {
      case "f": s = x.toFixed(prec !== undefined ? +prec : 6); break;
      case "d": s = String(Math.trunc(x)); break;
      case "x": s = Math.trunc(x).toString(16); break;
      case "X": s = Math.trunc(x).toString(16).toUpperCase(); break;
      case "o": s = Math.trunc(x).toString(8); break;
      case "b": s = Math.trunc(x).toString(2); break;
      case "e": s = x.toExponential(prec !== undefined ? +prec : 6); break;
      case "%": s = (x * 100).toFixed(prec !== undefined ? +prec : 0) + "%"; break;
      default: s = prec !== undefined ? x.toFixed(+prec) : fmtNum(x);
    }
  } else s = prec !== undefined ? str(x).slice(0, +prec) : str(x);
  const w = width ? +width : 0;
  if (s.length < w) {
    if (zero && typeof x === "number") s = (s.startsWith("-") ? "-" : "") + s.replace("-", "").padStart(w - (s.startsWith("-") ? 1 : 0), "0");
    else if (align === "<") s = s.padEnd(w);
    else if (align === "^") { const l = Math.floor((w - s.length) / 2); s = " ".repeat(l) + s + " ".repeat(w - s.length - l); }
    else s = typeof x === "number" || align === ">" ? s.padStart(w) : s.padEnd(w);
  }
  return s;
}

// ---------- operators ----------
// math on values that are not numbers: an error with a hint, instead of JavaScript's guesses
// ("5" - 2 would give 3, nil + 1 would give 1). Numbers, bigints and booleans are math values.
const mathOk = (x) => { const t = typeof x; return t === "number" || t === "bigint" || t === "boolean"; };
function mathError(op, a, b, unary) {
  const shown = (x) => (x === null || x === undefined ? "nil" : typeof x === "string" ? `text ${repr(x).slice(0, 30)}` : typeOf(x));
  const hint = typeof a === "string" || typeof b === "string" ? "mathTextHint" : a == null || b == null ? "mathNilHint" : null;
  return new TypeError((unary ? rt(op === "~" ? "mathNot" : "mathNeg", shown(b)) : rt("mathType", op, shown(a), shown(b))) + (hint ? " " + rt(hint) : ""));
}
function num2(op, a, b) {
  if (!mathOk(a) || !mathOk(b)) throw mathError(op, a, b);
  if (typeof a === "bigint" || typeof b === "bigint") {
    if (typeof a === "number" && !Number.isInteger(a) || typeof b === "number" && !Number.isInteger(b)) return null;
    return [BigInt(a), BigInt(b)];
  }
  return [+a, +b];
}
// order of two values for < > <= >= and sorting: numbers with numbers (bigints too), text with text,
// lists item by item, dates by time, objects with op_cmp. Anything else (nil < 1, "5" < 6) is an error.
export function order(a, b, op = "<") {
  const ta = typeof a, tb = typeof b;
  if (ta === "number" && tb === "number") return a < b ? -1 : a > b ? 1 : a === b ? 0 : NaN;
  if (ta === "string" && tb === "string") return a < b ? -1 : a > b ? 1 : 0;
  if (mathOk(a) && mathOk(b) && ta !== "boolean" && tb !== "boolean") return a < b ? -1 : a > b ? 1 : 0; // bigint with number
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) { const c = order(a[i], b[i], op); if (c) return c; }
    return a.length - b.length;
  }
  if (a instanceof Date && b instanceof Date) return a - b;
  if (a && typeof a.op_cmp === "function") return a.op_cmp(b);
  if (ta === "boolean" && tb === "boolean") return a - b;
  const shown = (x) => (x === null || x === undefined ? "nil" : typeof x === "string" ? `text ${repr(x).slice(0, 30)}` : typeOf(x));
  const hint = ta === "string" || tb === "string" ? "orderTextHint" : a == null || b == null ? "mathNilHint" : null;
  throw new TypeError(rt("orderType", op, shown(a), shown(b)) + (hint ? " " + rt(hint) : ""));
}
export const lt = (a, b) => (typeof a === "number" && typeof b === "number" ? a < b : order(a, b, "<") < 0);
export const gt = (a, b) => (typeof a === "number" && typeof b === "number" ? a > b : order(a, b, ">") > 0);
export const le = (a, b) => (typeof a === "number" && typeof b === "number" ? a <= b : order(a, b, "<=") <= 0);
export const ge = (a, b) => (typeof a === "number" && typeof b === "number" ? a >= b : order(a, b, ">=") >= 0);
// a number for sqrt, abs, round...: text and nil are errors, not 0 or a guess
export function numArg(fname, x) {
  if (typeof x === "number") return x;
  if (typeof x === "bigint" || typeof x === "boolean") return Number(x);
  const shown = x === null || x === undefined ? "nil" : typeof x === "string" ? `text ${repr(x).slice(0, 30)}` : typeOf(x);
  const hint = typeof x === "string" ? "mathTextHint" : x == null ? "argNilHint" : null;
  throw new TypeError(rt("numArg", fname, shown) + (hint ? " " + rt(hint) : ""));
}
export function bits(op, a, b) {
  if (typeof a === "number" && typeof b === "number") {
    switch (op) { case "&": return a & b; case "|": return a | b; case "^": return a ^ b; case "<<": return a << b; case ">>": return a >> b; case ">>>": return a >>> b; }
  }
  const p = num2(op, a, b);
  const [x, y] = p === null ? [Number(a), Number(b)] : p;
  switch (op) { case "&": return x & y; case "|": return x | y; case "^": return x ^ y; case "<<": return x << y; case ">>": return x >> y; case ">>>": return Number(x) >>> Number(y); }
}
export function bnot(a) {
  if (typeof a === "number" || typeof a === "bigint") return ~a;
  if (typeof a === "boolean") return ~a;
  throw mathError("~", 0, a, true);
}
export function div(a, b) {
  if (typeof a === "number" && typeof b === "number") return a / b;
  if (a && typeof a.op_div === "function") return a.op_div(b);
  const p = num2("/", a, b);
  // / always gives the exact quotient (bigint(7) / 2 is 3.5); // gives the whole part
  if (p === null || typeof p[0] === "bigint") { if (typeof p?.[0] === "bigint" && p[1] !== 0n && p[0] % p[1] === 0n) return p[0] / p[1]; return Number(a) / Number(b); }
  return p[0] / p[1];
}
export function idiv(a, b) {
  if (typeof a === "number" && typeof b === "number") return Math.floor(a / b);
  const p = num2("//", a, b);
  if (p === null) return Math.floor(Number(a) / Number(b));
  if (typeof p[0] === "bigint") { const q = p[0] / p[1]; return (p[0] % p[1] !== 0n && (p[0] < 0n) !== (p[1] < 0n)) ? q - 1n : q; }
  return Math.floor(p[0] / p[1]);
}
export function pow(a, b) {
  if (typeof a === "number" && typeof b === "number") return a ** b;
  if (a && typeof a.op_pow === "function") return a.op_pow(b);
  const p = num2("**", a, b);
  if (p !== null && typeof p[0] === "bigint" && p[1] < 0n) return Number(a) ** Number(b); // bigint(2) ** -1 is 0.5
  return p === null ? Number(a) ** Number(b) : p[0] ** p[1];
}
export function neg(a) {
  if (typeof a === "number" || typeof a === "bigint") return -a;
  if (a && typeof a.op_neg === "function") return a.op_neg();
  if (typeof a === "boolean") return -a;
  throw mathError("-", 0, a, true);
}
export function add(a, b) {
  const ta = typeof a, tb = typeof b;
  if (ta === "number" && tb === "number") return a + b;
  if (ta === "string" || tb === "string") return str(a) + str(b);
  if (Array.isArray(a) && Array.isArray(b)) return a[PAIRS] && b[PAIRS] ? pairs(a.concat(b)) : a.concat(b);
  if (a && typeof a.op_add === "function") return a.op_add(b);
  if (a instanceof Set && b instanceof Set) return new Set([...a, ...b]);
  if (isPlainObject(a) && isPlainObject(b)) return mapMerge(a, b);
  const p = num2("+", a, b);
  return p === null ? Number(a) + Number(b) : p[0] + p[1];
}
export function sub(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a && typeof a.op_sub === "function") return a.op_sub(b);
  if (a instanceof Set && b instanceof Set) return new Set([...a].filter((x) => !b.has(x)));
  if (Array.isArray(a) && Array.isArray(b)) return a.filter((x) => !b.some((y) => eq(x, y)));
  const p = num2("-", a, b);
  return p === null ? Number(a) - Number(b) : p[0] - p[1];
}
export function mul(a, b) {
  const ta = typeof a, tb = typeof b;
  if (ta === "number" && tb === "number") return a * b;
  if (ta === "string" && tb === "number") return a.repeat(Math.max(0, b));
  if (tb === "string" && ta === "number") return b.repeat(Math.max(0, a));
  if (Array.isArray(a) && tb === "number") { let r = []; for (let i = 0; i < b; i++) r = r.concat(a); return r; }
  if (a && typeof a.op_mul === "function") return a.op_mul(b);
  const p = num2("*", a, b);
  return p === null ? Number(a) * Number(b) : p[0] * p[1];
}
export function mod(a, b) {
  if (typeof a === "number" && typeof b === "number") {
    const r = a % b;
    return r !== 0 && (r < 0) !== (b < 0) ? r + b : r;
  }
  if (a && typeof a.op_mod === "function") return a.op_mod(b);
  const p = num2("%", a, b);
  if (p === null) return mod(Number(a), Number(b));
  if (typeof p[0] === "bigint") { const r = p[0] % p[1]; return r !== 0n && (r < 0n) !== (p[1] < 0n) ? r + p[1] : r; }
  return mod(p[0], p[1]);
}
export function eq(a, b, seen) {
  if (a === b) return true;
  if (a == null || b == null) return a == null && b == null;
  // bigint(3) == 3: the same whole number
  if ((typeof a === "bigint" && typeof b === "number") || (typeof a === "number" && typeof b === "bigint")) return a == b;
  // operator overloading works with any right side, numbers too: V(42) == 42
  if (typeof a === "object" && typeof a.op_eq === "function") return !!a.op_eq(b);
  if (typeof b === "object" && typeof b.op_eq === "function" && typeof a !== "object") return !!b.op_eq(a);
  if (typeof a !== "object" || typeof b !== "object") return false;
  // lists and maps that contain themselves: a pair already being compared counts as equal
  if (seen) { for (const [x, y] of seen) if (x === a && y === b) return true; } else seen = [];
  seen.push([a, b]);
  try {
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) if (!eq(a[i], b[i], seen)) return false;
      return true;
    }
    if (a instanceof Set) return b instanceof Set && a.size === b.size && [...a].every((x) => b.has(x));
    if (a instanceof Map) return b instanceof Map && a.size === b.size && [...a].every(([k, v]) => b.has(k) && eq(v, b.get(k), seen));
    if (a instanceof Range && b instanceof Range) return a.start === b.start && a.end === b.end && a.inclusive === b.inclusive;
    if (isPlainObject(a) && isPlainObject(b)) {
      const ka = Object.keys(a), kb = Object.keys(b);
      if (ka.length !== kb.length) return false;
      return ka.every((k) => k in b && eq(a[k], b[k], seen));
    }
    const C = a.constructor;
    if (C && C === b.constructor && C.__veloData) {
      // every field the object has, also the ones that only init or a method gives it (self.x = x)
      const ka = Object.keys(a);
      return ka.length === Object.keys(b).length && ka.every((k) => k in b && eq(a[k], b[k], seen));
    }
    return false;
  } finally { seen.pop(); }
}
export function has(container, item) {
  if (container === null || container === undefined) return false;
  if (typeof item === "string" && typeof container === "object" && Object.getPrototypeOf(container) === MAP_PROTO) return Object.prototype.hasOwnProperty.call(container, item);
  if (typeof container === "string") return container.includes(str(item));
  if (Array.isArray(container)) {
    if (typeof item !== "object" || item === null) {
      if (container.includes(item)) return true;
      // 3 in [bigint(3)] and bigint(3) in [3]: the same whole number
      if (typeof item === "bigint" || (typeof item === "number" && Number.isInteger(item))) return container.some((x) => (typeof x === "bigint" || typeof item === "bigint") && x == item);
      return false;
    }
    return container.some((x) => eq(x, item));
  }
  if (container instanceof Set || container instanceof Map) return container.has(item);
  if (container instanceof Range) return container.includes(item);
  if (typeof container.op_in === "function") return !!container.op_in(item);
  if (typeof container === "object") return Object.prototype.hasOwnProperty.call(container, item);
  return false;
}

// ---------- indexing ----------
// number blocks (mem.ints, parallel.floats, ...) are checked like lists
const isBlock = (o) => ArrayBuffer.isView(o) && !(o instanceof DataView);
export function idx(o, i) {
  // VelloScript maps first: one check, and a key named op_index stays an ordinary key
  if (typeof i === "string" && o !== null && typeof o === "object" && Object.getPrototypeOf(o) === MAP_PROTO) return o[i];
  if (typeof i === "number" && (Array.isArray(o) || typeof o === "string" || isBlock(o))) {
    const n = o.length;
    if (!Number.isInteger(i)) throw new RangeError(rt("indexInt", i));
    const j = i < 0 ? n + i : i;
    if (j < 0 || j >= n) throw new RangeError(rt("index", i, n));
    return o[j];
  }
  if (o instanceof Map) return o.get(i);
  if (o && typeof o.op_index === "function") return o.op_index(i);
  if (o === null || o === undefined) throw new TypeError(`nil[${repr(i)}]`);
  return o[i];
}
// obj[name](x): the function gets obj as its object, as in obj.name(x)
export function callAt(o, i, ...args) {
  const f = idx(o, i);
  if (typeof f !== "function") throw new TypeError(rt("notFn", repr(i)));
  return f.apply(o, args);
}
export function setIdx(o, i, v) {
  if (typeof i === "string" && o !== null && typeof o === "object" && Object.getPrototypeOf(o) === MAP_PROTO) { o[i] = v; return v; }
  if (typeof i === "number" && Array.isArray(o)) {
    if (!Number.isInteger(i)) throw new RangeError(rt("indexInt", i));
    const j = i < 0 ? o.length + i : i;
    // xs[len(xs)] = v adds an item; further out would leave holes in the list, so it is an error
    if (j < 0 || j > o.length) throw new RangeError(rt("index", i, o.length));
    o[j] = v;
    return v;
  }
  if (o instanceof Map) { o.set(i, v); return v; }
  if (o && typeof o.op_set_index === "function") { o.op_set_index(i, v); return v; }
  if (typeof i === "number" && isBlock(o)) {
    if (!Number.isInteger(i)) throw new RangeError(rt("indexInt", i));
    const j = i < 0 ? o.length + i : i;
    if (j < 0 || j >= o.length) throw new RangeError(rt("index", i, o.length)); // a block has a fixed size
    o[j] = v;
    return v;
  }
  // p["s"] = v is checked like p.s = v
  if (typeof i === "string" && o !== null && o !== undefined && o.__ft !== undefined) v = checkField(o.__ft[i], v, o, i);
  o[i] = v;
  return v;
}
export function stepOf(s) {
  if (typeof s !== "number" || s === 0 || Number.isNaN(s)) throw new RangeError(rt("stepZero"));
  return s;
}
export function slice(o, s, e, step) {
  const n = o.length;
  step = step ?? 1;
  if (step === 0) throw new RangeError(rt("stepZero"));
  const norm = (x, d) => (x === null || x === undefined ? d : x < 0 ? Math.max(0, n + x) : Math.min(n, x));
  let out;
  if (step > 0) {
    const a = norm(s, 0), b = norm(e, n);
    if (step === 1) return keepPairs(o, o.slice(a, b));
    out = [];
    for (let i = a; i < b; i += step) out.push(o[i]);
  } else {
    const a = s === null || s === undefined ? n - 1 : s < 0 ? n + s : Math.min(n - 1, s);
    const b = e === null || e === undefined ? -1 : e < 0 ? n + e : e;
    out = [];
    for (let i = a; i > b; i += step) out.push(o[i]);
  }
  return typeof o === "string" ? out.join("") : keepPairs(o, out);
}

// ---------- iteration ----------
export function iter(x) {
  if (x === null || x === undefined) throw new TypeError(rt("notIter", "nil"));
  if (Array.isArray(x) || typeof x === "string" || x instanceof Set) return x;
  if (x instanceof Map) return x.keys();
  if (typeof x === "number") return new Range(0, x);
  if (typeof x[Symbol.iterator] === "function") return x;
  if (typeof x.iter === "function") return iter(x.iter());
  if (typeof x[Symbol.asyncIterator] === "function") throw new TypeError(rt("notIter", "async stream"));
  if (typeof x === "object") return Object.keys(x);
  throw new TypeError(rt("notIter", typeOf(x)));
}
// for [a, b] in x: the items of a list, and the pairs of a map
export function iterPairs(x) {
  if (x instanceof Map) return x.entries();
  if (isPlainObject(x) && typeof x[Symbol.iterator] !== "function") return Object.entries(x);
  return iter(x);
}
// lists made by zip, enumerate, items and to_pairs remember it, so `for a, b in z` takes the pairs apart
// even when the list was kept in a variable first (let z = zip(xs, ys))
export const PAIRS = Symbol("velo.pairs");
export function pairs(list) { Object.defineProperty(list, PAIRS, { value: true }); return list; }
// a list made from a list of pairs (sorted, filter, reversed, a slice...) is a list of pairs too
export function keepPairs(from, list) { return from && from[PAIRS] && Array.isArray(list) && !list[PAIRS] ? pairs(list) : list; }
export function* entries(x) {
  if (x === null || x === undefined) throw new TypeError(rt("notIter", "nil"));
  if (Array.isArray(x) && x[PAIRS]) { for (const v of x) yield Array.isArray(v) ? v : [v]; return; }
  if (Array.isArray(x) || typeof x === "string") { for (let i = 0; i < x.length; i++) yield [i, x[i]]; return; }
  if (x instanceof Map) { yield* x.entries(); return; }
  if (isPlainObject(x)) { yield* Object.entries(x); return; }
  let i = 0;
  for (const v of iter(x)) {
    if (Array.isArray(v) && v.length === 2 && !(x instanceof Set) && !(x instanceof Range)) yield v;
    else yield [i++, v];
  }
}
// for i, x in xs: lists and maps are read by position, with no pair made for each item; the rest goes through entries()
class Each {
  constructor(k, v, it) { this.k = k; this.v = v; this.it = it; }
  next() {
    const n = this.it.next();
    if (n.done) { this.it = null; this.v = []; return false; }
    this.k = [n.value[0]]; this.v = [n.value[1]];
    return true;
  }
  close() { const it = this.it; if (it !== null) { this.it = null; it.return(); } }
}
export function each(x) {
  if (Array.isArray(x) && !x[PAIRS]) return new Each(null, x, null);
  if (isPlainObject(x)) return new Each(Object.keys(x), Object.values(x), null);
  return new Each(null, [], entries(x));
}
export function* stepIter(x, step) {
  let i = 0;
  for (const v of iter(x)) { if (i % step === 0) yield v; i++; }
}
export function toList(x) {
  if (Array.isArray(x)) return x;
  if (x === null || x === undefined) return [];
  if (typeof x === "string") return [...x];
  if (isPlainObject(x)) return Object.values(x);
  return Array.from(iter(x));
}

// ---------- classes & enums ----------
export function makeClass(C, name, fields, types = null) {
  Object.defineProperty(C, "name", { value: name });
  C.__veloName = name;
  C.__veloClass = true;
  // fields of parents come first
  const parent = Object.getPrototypeOf(C);
  const parentFields = parent && parent.__veloFields ? parent.__veloFields : [];
  // class NotFound extends Error: its name shows in messages
  if (C.prototype instanceof Error) Object.defineProperty(C.prototype, "name", { value: name, writable: true, configurable: true });
  C.__veloFields = [...parentFields, ...fields.filter((f) => !parentFields.includes(f))];
  C.__veloData = true;
  if (types) Object.defineProperty(C.prototype, "__ft", { value: Object.assign(new FieldTypes(), Object.getPrototypeOf(C.prototype).__ft, types) });
  // a plain function instead of a Proxy: Node(...) makes an object much faster.
  // `new` (from a child class's super) still builds the real class, and statics and instanceof
  // reach C through the prototype chain.
  const fs = C.__veloFields;
  const own = (init) => typeof init === "function" && !init.__veloBase; // Error's own init only serves super.init(message)
  const hasInit = own(C.prototype.init);
  const anyTyped = "__ft" in C.prototype;
  const P = function (...argList) {
    // JavaScript code makes one with `new Point(1, 2)`: the same as Point(1, 2)
    if (new.target && new.target !== P) return Reflect.construct(C, argList, new.target);
    const o = new C();
    if (hasInit || own(o.init)) {
      const r = o.init(...argList);
      if (r instanceof Promise) return r.then(() => o);
      return o;
    }
    let n = argList.length;
    const nm = n && argList[n - 1] instanceof Named ? argList[--n].o : null;
    if (anyTyped && argList.length) {
      const T = C.prototype.__ft;
      for (let i = 0; i < n && i < fs.length; i++) o[fs[i]] = T[fs[i]] ? check(argList[i], T[fs[i]], fs[i]) : argList[i];
      if (nm) for (const k of Object.keys(nm)) o[k] = T[k] ? check(nm[k], T[k], k) : nm[k];
    } else {
      for (let i = 0; i < n && i < fs.length; i++) o[fs[i]] = argList[i];
      if (nm) for (const k of Object.keys(nm)) o[k] = nm[k];
    }
    return o;
  };
  Object.setPrototypeOf(P, C);
  P.prototype = C.prototype;
  Object.defineProperty(P, "name", { value: name });
  return P;
}
// Enum values sent to parallel workers and back keep being the same values. The main program gives a number to
// each value it sends, and the worker sends that number back. A value of an enum made inside a worker has no
// number: it is known by the place where the enum is declared, its name and its value (enum W { A = i } can have
// another value at each call). Nothing here keeps a value that the program no longer uses.
let wireCount = 0;
const WIRE_ID = new WeakMap(), BY_KEY = new Map(); // value -> number; number or place -> WeakRef of the value
const GONE = new FinalizationRegistry((k) => { const r = BY_KEY.get(k); if (r && !r.deref()) BY_KEY.delete(k); });
function remember(key, m) { BY_KEY.set(key, new WeakRef(m)); GONE.register(m, key); return m; }
function wireKey(y) {
  if (y.id !== undefined) return y.id;
  let v;
  try { v = typeof y.value === "object" && y.value !== null ? JSON.stringify(y.value) : String(y.value); } catch { return null; }
  return `${y.key}\u0000${y.name}\u0000${typeof y.value}:${v}`;
}
// index of the first item that is an object (a list of numbers or text gives its length)
export function firstObject(x, n) {
  for (let i = 0; i < n; i++) if (typeof x[i] === "object") return i;
  return n;
}
function hasEnum(x, seen) {
  if (x === null || typeof x !== "object") return false;
  if (x.__enum !== undefined && typeof x.__enum === "string") return true;
  if (seen.has(x)) return false;
  seen.add(x);
  if (Array.isArray(x)) {
    const n = x.length, start = firstObject(x, n);
    for (let i = start; i < n; i++) { const y = x[i]; if (y !== null && typeof y === "object" && hasEnum(y, seen)) return true; }
    return false;
  }
  if (isPlainObject(x)) { for (const k of Object.keys(x)) if (hasEnum(x[k], seen)) return true; }
  return false;
}
export function toWire(x, inWorker = false) {
  if (x === null || typeof x !== "object" || !hasEnum(x, new Set())) return x;
  const done = new Map();
  const conv = (y) => {
    if (y === null || typeof y !== "object") return y;
    if (typeof y.__enum === "string") {
      let id = WIRE_ID.get(y);
      if (id === undefined && !inWorker) { WIRE_ID.set(y, id = ++wireCount); remember(id, y); }
      return { __veloEnumRef: y.__enum, key: y.__ekey || y.__enum, name: y.name, value: y.value, id };
    }
    if (done.has(y)) return done.get(y);
    if (Array.isArray(y)) { const out = []; done.set(y, out); for (const z of y) out.push(conv(z)); return out; }
    if (isPlainObject(y)) { const out = {}; done.set(y, out); for (const k of Object.keys(y)) out[k] = conv(y[k]); return out; }
    return y;
  };
  return conv(x);
}
export function fromWire(x) {
  if (x === null || typeof x !== "object") return x;
  const done = new Set();
  const conv = (y) => {
    if (y === null || typeof y !== "object") return y;
    if (y.__veloEnumRef) {
      const key = wireKey(y), known = key !== null && BY_KEY.get(key);
      let m = known && known.deref();
      if (!m) {
        const n = y.__veloEnumRef, nm = y.name;
        m = Object.freeze(Object.defineProperty({ name: nm, value: y.value, __enum: n, toString() { return `${n}.${nm}`; } }, "__ekey", { value: y.key }));
        if (y.id !== undefined) WIRE_ID.set(m, y.id);
        if (key !== null) remember(key, m);
      }
      return m;
    }
    if (done.has(y)) return y;
    done.add(y);
    if (Array.isArray(y)) {
      const n = y.length;
      for (let i = firstObject(y, n); i < n; i++) { const z = y[i]; if (z !== null && typeof z === "object") y[i] = conv(z); }
      return y;
    }
    if (isPlainObject(y)) for (const k of Object.keys(y)) y[k] = conv(y[k]);
    return y;
  };
  return conv(x);
}
export function enumOf(name, pairs, site) {
  const E = {}, key = site ? name + "@" + site : name;
  const all = [];
  for (const [n, v] of pairs) {
    const m = Object.freeze(Object.defineProperty({ name: n, value: v, __enum: name, toString() { return `${name}.${n}`; } }, "__ekey", { value: key }));
    E[n] = m;
    all.push(m);
  }
  Object.defineProperty(E, "values", { value: () => all.slice() });
  Object.defineProperty(E, "from", { value: (v) => all.find((m) => m.value === v || m.name === v) ?? null });
  Object.defineProperty(E, "__veloEnum", { value: name });
  Object.freeze(E);
  return E;
}
export function toError(x) {
  if (x instanceof Error) return x;
  const e = new Error(str(x));
  e.value = x;
  return e;
}
