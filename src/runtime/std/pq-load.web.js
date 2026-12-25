// crypto.pq in web pages: velo-pq.mjs (about 125 KB) is loaded only when a program uses crypto.pq,
// so pages that do not use it stay small. installPq(createPq) is called by the loader.
import { Named, str } from "../core.js";
let impl = null;
export const pqReady = () => impl !== null;
export const pqWait = () => Promise.resolve();
export function installPq(createPq) { if (!impl) impl = createPq({ Named, str }); }
const need = () => {
  if (!impl) throw new Error("crypto.pq is not loaded in this page: put velo-pq.mjs next to the VelloScript runtime (velo build --web adds it)");
  return impl;
};
export const pq = new Proxy({}, {
  get: (_, k) => (typeof k === "symbol" || k === "then" || k === "toJSON" ? undefined : need()[k]),
  has: (_, k) => k in need(),
  ownKeys: () => (impl ? Reflect.ownKeys(impl) : []),
  getOwnPropertyDescriptor: (_, k) => (impl ? Reflect.getOwnPropertyDescriptor(impl, k) : undefined),
});
