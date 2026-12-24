// crypto.pq in Node.js, Bun and executables. Web pages use pq-load.web.js instead (velo-pq.mjs on demand).
// The algorithms come from npm packages (@noble/post-quantum, @noble/ciphers). If a copy of Velo was
// installed without them, every other program still runs and only crypto.pq explains what is missing.
import { Named, str } from "../core.js";
let impl = null, why = null;
try { impl = (await import("./pq.js")).createPq({ Named, str }); }
catch (e) { why = e && e.message ? e.message : String(e); }
export const pqReady = () => impl !== null;
export function installPq(createPq) { if (!impl) impl = createPq({ Named, str }); }
const need = () => {
  if (!impl) throw new Error(`crypto.pq is not available in this copy of Velo: its packages are missing (${why}). Install Velo with npm install -g velo-lang, or run npm install in the Velo folder.`);
  return impl;
};
export const pq = new Proxy({}, {
  get: (_, k) => (typeof k === "symbol" || k === "then" || k === "toJSON" ? undefined : need()[k]),
  has: (_, k) => k in need(),
  ownKeys: () => (impl ? Reflect.ownKeys(impl) : []),
  getOwnPropertyDescriptor: (_, k) => (impl ? Reflect.getOwnPropertyDescriptor(impl, k) : undefined),
});
