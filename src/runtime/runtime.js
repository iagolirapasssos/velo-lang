// VelloScript runtime entry point. Installs `globalThis.__velo`, used by compiled programs.
import * as core from "./core.js";
import { b, installMethods, truthy, cmp } from "./builtins.js";
import * as interop from "./interop.js";
import { task as rngTask } from "./std/rng.js";
import { NativeModule, loop, auto, num, many, size } from "./native.js";
import { STD } from "./std/index.js";

export const VERSION = "1.13.0";
const { R } = core;

export function std(name) {
  const base = name.split(".")[0];
  const m = STD[base];
  if (!m) throw new Error(`Unknown module '${name}'`);
  return m;
}

export function createRuntime(host = {}) {
  installMethods();
  Object.assign(R, host);
  // Node.js 18 has Web Crypto only as require("crypto").webcrypto: make it global, like Node 20+, Bun and browsers
  // look without reading globalThis.crypto: reading it makes Node load its whole crypto module
  if (!Object.getOwnPropertyDescriptor(globalThis, "crypto") && host.node && host.node.crypto && host.node.crypto.webcrypto) {
    Object.defineProperty(globalThis, "crypto", { value: host.node.crypto.webcrypto, configurable: true, writable: true });
  }
  const and = (a, fb) => (truthy(a) ? fb() : a), or = (a, fb) => (truthy(a) ? a : fb());
  const v = { ...core, ...interop, b, std, truthy, cmp, and, or, R, VERSION, STD, loop, auto, num, many, size, native: (code, names, specs) => new NativeModule(code, names, specs) };
  globalThis.__velo = v;
  return v;
}
export { R, b, STD, rngTask };
export { installPq, pqReady, pqWait } from "./std/pq-load.js";
