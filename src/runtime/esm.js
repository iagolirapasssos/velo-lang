// The VelloScript runtime for programs compiled with target "esm": files joined by a bundler such as Vite.
// Every compiled file imports `__v` from here, so the runtime starts before the first line of the program.
import { createRuntime, R } from "./runtime.js";

const lang = () => {
  const l = String((typeof document !== "undefined" && document.documentElement && document.documentElement.lang) || (typeof navigator !== "undefined" && navigator.language) || "en").slice(0, 2);
  return ["en", "pt", "es"].includes(l) ? l : "en";
};
// `velo run` and `velo test` already made a runtime (with files, input and the rest): use that one
export const __v = globalThis.__velo || createRuntime({
  node: null,
  lang: lang(),
  out: (s) => console.log(s.replace(/\n$/, "")),
  err: (s) => console.error(s.replace(/\n$/, "")),
  readLine: (p) => (typeof window !== "undefined" && window.prompt ? window.prompt(p || "") ?? "" : ""),
});
export { R };
