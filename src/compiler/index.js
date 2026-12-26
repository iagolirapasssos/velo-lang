// Public compiler API.
import { parse } from "./parser.js";
import { CodeGen } from "./codegen.js";
import { tokenize, VeloError } from "./lexer.js";
import { typecheck } from "./typecheck.js";
import { t } from "./i18n.js";
export { setLang, getLang, detectLang, t, LANGS } from "./i18n.js";
export { BUILTINS, STD_MODULES, VELO_LIBS } from "./names.js";
export { VeloError, tokenize, parse, typecheck };

export const VERSION = "1.6.8";

/**
 * Compile VelloScript source to JavaScript.
 * @param {string} src VelloScript source code
 * @param {{file?: string, target?: "node"|"web", checks?: boolean}} opts
 * opts.typecheck: false skips the type checker; its findings are in `warnings` (VeloError objects)
 * @returns {{code: string, map: number[], deps: string[], warnings: VeloError[]}}
 */
// The compiler walks the program with recursion, so a very deep expression (a sum of thousands of terms on one
// line, or thousands of nested lists) would end with "Maximum call stack size exceeded". It is a clear
// VelloScript error instead, at the place where the program gets too deep.
const MAX_DEPTH = 1200;
function tooDeep(ast, file) {
  const stack = [[ast, 0]];
  let line = 1, col = 1;
  while (stack.length) {
    const [n, d] = stack.pop();
    if (n.line) { line = n.line; col = n.col || 1; }
    if (d > MAX_DEPTH) throw new VeloError(t("tooDeep", MAX_DEPTH), line, col, file);
    for (const k in n) {
      const v = n[k];
      if (v && typeof v === "object") {
        if (Array.isArray(v)) { for (const x of v) if (x && typeof x === "object" && typeof x.type === "string") stack.push([x, d + 1]); }
        else if (typeof v.type === "string") stack.push([v, d + 1]);
      }
    }
  }
}
/** The pub classes, enums and types of a file, for the type checker of the files that use it. */
export function moduleTypes(src, file = "<input>") {
  const out = {};
  let ast;
  try { ast = parse(src, file); } catch { return out; }
  for (const s of ast.body || []) {
    if (!s || !s.isPub) continue;
    if (s.type === "ClassDecl") out[s.name] = { kind: "class" };
    else if (s.type === "EnumDecl") out[s.name] = { kind: "enum" };
    else if (s.type === "TypeDecl") out[s.name] = { kind: "type", ann: s.ty };
  }
  return out;
}
export function compile(src, opts = {}) {
  let ast, res;
  try {
    ast = parse(src, opts.file || "<input>");
    tooDeep(ast, opts.file || "<input>");
    const gen = new CodeGen(opts);
    res = gen.compile(ast);
  } catch (e) {
    if (!(e instanceof RangeError) || !/call stack/i.test(e.message)) throw e;
    // too deep for the parser itself: point at the line with the most brackets and operators
    const lines = src.split("\n");
    let best = 0, score = -1;
    lines.forEach((l, i) => { const n = (l.match(/[-+*\/%([{<>=&|]/g) || []).length; if (n > score) { score = n; best = i; } });
    throw new VeloError(t("tooDeep", MAX_DEPTH), best + 1, 1, opts.file || "<input>");
  }
  let warnings = [];
  if (opts.typecheck !== false) {
    try { warnings = typecheck(ast, { file: opts.file || "<input>", modules: opts.modules }); }
    catch { warnings = []; } // the checker never stops a program that compiles
  }
  res.warnings = warnings;
  return res;
}

/** Format a VeloError with a code frame, like modern compilers do. */
export function formatError(err, src, color = false, kind = "error") {
  if (!(err instanceof VeloError) || !src) return String(err && err.message || err) + "\n";
  const lines = src.split("\n");
  const l = err.line, c = Math.max(1, err.col);
  const red = (s) => (color ? (kind === "error" ? `\x1b[31m${s}\x1b[0m` : `\x1b[33m${s}\x1b[0m`) : s);
  const dim = (s) => (color ? `\x1b[2m${s}\x1b[0m` : s);
  const bold = (s) => (color ? `\x1b[1m${s}\x1b[0m` : s);
  let out = `${red(bold(kind))}: ${bold(err.message)}\n  ${dim("-->")} ${err.file}:${l}:${c}\n`;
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
/** Build a source map (line to line) so stack traces point at VelloScript lines. */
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
