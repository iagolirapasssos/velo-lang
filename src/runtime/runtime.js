// Velo runtime entry point. Installs `globalThis.__velo`, used by compiled programs.
import * as core from "./core.js";
import { b, installMethods, truthy, cmp } from "./builtins.js";
import * as interop from "./interop.js";
import { STD } from "./std/index.js";

export const VERSION = "1.4.1";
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
  const and = (a, fb) => (truthy(a) ? fb() : a), or = (a, fb) => (truthy(a) ? a : fb());
  const v = { ...core, ...interop, b, std, truthy, cmp, and, or, R, VERSION, STD };
  globalThis.__velo = v;
  return v;
}
export { R, b, STD };
