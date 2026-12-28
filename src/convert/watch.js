// A helper for programs converted from JavaScript: while the program runs, it says where VelloScript gives a different
// answer than JavaScript would. Import it first: `use js "velo-lang/convert/watch"`, and take it out when nothing shows up.
import { __v } from "../runtime/esm.js";

const seen = new Map();
export const found = [];
// The place in the program: the first lines of the stack that are not this helper or the runtime. In a bundle they
// all come from the same file, so the frames of this helper are counted instead.
const where = () => {
  const lines = String(new Error().stack).split("\n").slice(1).map((l) => l.trim());
  const mine = /convert\/watch|runtime\/(esm|core|builtins|runtime)|velo-runtime/;
  const out = lines.filter((l, i) => i > 1 && !mine.test(l) && !/^at (tell|where|wrap|__v\.\w+|Object\.\w+) /.test(l));
  return out.slice(0, 2).join("\n    ");
};
function tell(kind, detail) {
  const at = where(), key = kind + at;
  if (seen.has(key)) { seen.get(key).times++; return; }
  const item = { kind, detail, at, times: 1 };
  seen.set(key, item);
  found.push(item);
  console.warn(`[convert] ${kind}: ${detail}\n    ${at}`);
}
const emptyThing = (x) => x !== null && typeof x === "object" && !__v.b.bool(x);
const show = (x) => { try { return String(__v.repr(x)).slice(0, 80); } catch { return typeof x; } };
const wrap = (name, before) => { const old = __v[name]; __v[name] = (...a) => { before(...a); return old(...a); }; };

const truthy = __v.truthy, eq = __v.eq, and = __v.and, or = __v.or;
__v.truthy = (x) => { if (emptyThing(x)) tell("truth", `${show(x)} is false here and true in JavaScript`); return truthy(x); };
__v.and = (a, f) => { if (emptyThing(a)) tell("truth", `${show(a)} is false here and true in JavaScript`); return and(a, f); };
__v.or = (a, f) => { if (emptyThing(a)) tell("truth", `${show(a)} is false here and true in JavaScript`); return or(a, f); };
__v.eq = (a, b, s) => { const r = eq(a, b, s); if (r && a !== b && !(a == null && b == null)) tell("equal", `${show(a)} == ${show(b)}: equal inside, but not the same object`); return r; };
wrap("mod", (a, b) => { if (typeof a === "number" && typeof b === "number" && a < 0 && a % b !== 0) tell("mod", `${a} % ${b} is ${a % b} in JavaScript`); });
wrap("iter", (x) => { if (x instanceof Map) tell("iter", "for x in a Map gives the keys here, and [key, value] in JavaScript"); });
wrap("idx", (o, i) => { if (typeof i === "number" && i < 0 && (Array.isArray(o) || typeof o === "string")) tell("index", `[${i}] is undefined in JavaScript`); });
wrap("str", (x) => { if (x === null || x === undefined) tell("text", "nil inside a text: JavaScript writes null or undefined"); else if (Array.isArray(x) || (typeof x === "object" && Object.prototype.toString.call(x) === "[object Object]" && __v.isPlainObject(x))) tell("text", `${show(x)} inside a text is written in another way in JavaScript`); });
