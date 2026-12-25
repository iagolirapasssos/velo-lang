// crypto.pq in Node.js, Bun and executables. Web pages use pq-load.web.js instead (velo-pq.mjs on demand).
// The algorithms come from npm packages (@noble/post-quantum, @noble/ciphers). If a copy of VelloScript was
// installed without them, every other program still runs and only crypto.pq explains what is missing.
import { Named, str } from "../core.js";
let impl = null, why = null;
// loaded only for programs that use crypto.pq (it is big, and every other program starts faster without it);
// no top-level await (a worker thread stopped while a module waits can crash Node): the velo command and the
// launchers call pqWait() before a program that uses crypto.pq starts
let loading = null;
export const pqWait = () => (loading ??= import("./pq.js").then((m) => { if (!impl) impl = m.createPq({ Named, str }); }, (e) => { why = e && e.message ? e.message : String(e); }));
export const pqReady = () => impl !== null;
export function installPq(createPq) { if (!impl) impl = createPq({ Named, str }); }
const need = () => {
  if (!impl && !why) { pqWait(); throw new Error("crypto.pq is still loading: try again a moment later"); }
  if (!impl) throw new Error(`crypto.pq is not available in this copy of VelloScript: its packages are missing (${why}). Install VelloScript with npm install -g velo-lang, or run npm install in the VelloScript folder.`);
  return impl;
};
export const pq = new Proxy({}, {
  get: (_, k) => (typeof k === "symbol" || k === "then" || k === "toJSON" ? undefined : need()[k]),
  has: (_, k) => k in need(),
  ownKeys: () => (impl ? Reflect.ownKeys(impl) : []),
  getOwnPropertyDescriptor: (_, k) => (impl ? Reflect.getOwnPropertyDescriptor(impl, k) : undefined),
});
