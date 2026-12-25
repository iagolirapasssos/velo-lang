// Public compiler API.
import { parse } from "./parser.js";
import { CodeGen } from "./codegen.js";
import { tokenize, VeloError } from "./lexer.js";
export { setLang, getLang, detectLang, t, LANGS } from "./i18n.js";
export { BUILTINS, STD_MODULES, VELO_LIBS } from "./names.js";
export { VeloError, tokenize, parse };

export const VERSION = "1.4.11";

/**
 * Compile Velo source to JavaScript.
 * @param {string} src Velo source code
 * @param {{file?: string, target?: "node"|"web", checks?: boolean}} opts
 * @returns {{code: string, map: number[], deps: string[]}}
 */
export function compile(src, opts = {}) {
  const ast = parse(src, opts.file || "<input>");
  const gen = new CodeGen(opts);
  return gen.compile(ast);
}

/** Format a VeloError with a code frame, like modern compilers do. */
export function formatError(err, src, color = false) {
  if (!(err instanceof VeloError) || !src) return String(err && err.message || err);
  const lines = src.split("\n");
  const l = err.line, c = Math.max(1, err.col);
  const red = (s) => (color ? `\x1b[31m${s}\x1b[0m` : s);
  const dim = (s) => (color ? `\x1b[2m${s}\x1b[0m` : s);
  const bold = (s) => (color ? `\x1b[1m${s}\x1b[0m` : s);
  let out = `${red(bold("error"))}: ${bold(err.message)}\n  ${dim("-->")} ${err.file}:${l}:${c}\n`;
  for (let i = Math.max(1, l - 1); i <= Math.min(lines.length, l + 1); i++) {
    const num = String(i).padStart(4);
    out += `${dim(num + " |")} ${lines[i - 1]}\n`;
    if (i === l) out += `${dim("     |")} ${" ".repeat(c - 1)}${red("^")}\n`;
  }
  return out;
}

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function vlq(n) {
  let v = n < 0 ? (-n << 1) | 1 : n << 1, out = "";
  do { let d = v & 31; v >>>= 5; if (v) d |= 32; out += B64[d]; } while (v);
  return out;
}
/** Build a source map (line to line) so stack traces point at Velo lines. */
export function sourceMap(map, sourceFile, sourceText) {
  let prev = 0;
  const mappings = map.map((line) => { const l = Math.max(0, (line || 1) - 1); const seg = "A" + "A" + vlq(l - prev) + "A"; prev = l; return seg; }).join(";");
  return { version: 3, sources: [sourceFile], sourcesContent: sourceText ? [sourceText] : undefined, names: [], mappings };
}
export function inlineSourceMap(map, sourceFile, sourceText) {
  const json = JSON.stringify(sourceMap(map, sourceFile, sourceText));
  const b64 = typeof Buffer !== "undefined" ? Buffer.from(json).toString("base64") : btoa(unescape(encodeURIComponent(json)));
  return "//# sourceMappingURL=data:application/json;base64," + b64;
}
