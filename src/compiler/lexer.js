// Velo lexer: turns source text into tokens.
import { t } from "./i18n.js";

export class VeloError extends Error {
  constructor(message, line, col, file) {
    super(message);
    this.name = "VeloError";
    this.line = line;
    this.col = col;
    this.file = file;
  }
}

export const KEYWORDS = new Set([
  "let", "var", "fn", "return", "if", "else", "while", "for", "in", "break", "continue",
  "match", "class", "extends", "self", "super", "true", "false", "nil", "and", "or", "not",
  "try", "catch", "finally", "throw", "use", "as", "async", "await", "enum", "pub", "is",
  "static", "extern", "loop", "defer", "yield", "type", "new",
]);

// Longest first.
const OPERATORS = [
  "..=", "**=", "//=", "...", "?.", "??", "|>", "=>", "->", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=",
  "%=", "**", "//", "..", "<<", ">>", "&&", "||",
  "+", "-", "*", "/", "%", "=", "<", ">", "(", ")", "[", "]", "{", "}", ",", ".", ":", ";",
  "!", "&", "|", "^", "~", "?", "@",
];

// Tokens after which a newline does not end the statement.
const CONTINUE_AFTER = new Set([
  "+", "-", "*", "/", "%", "**", "//", "=", "==", "!=", "<", ">", "<=", ">=", "+=", "-=", "*=", "/=", "%=",
  "**=", "//=", "and", "or", "not", ",", ".", "?.", "??", "|>", "=>", "->", "(", "[", "{", ":", "&", "|", "^",
  "<<", ">>", "&&", "||", "..", "..=", "in", "is",
]);

export function tokenize(src, file = "<input>") {
  const toks = [];
  let i = 0, line = 1, col = 1;
  const depth = []; // stack of '(' '[' '{'
  const err = (msg, l = line, c = col) => { throw new VeloError(msg, l, c, file); };

  const push = (type, value, l, c, extra) => {
    const tk = { type, value, line: l, col: c, ...extra };
    toks.push(tk);
    return tk;
  };
  const adv = (n = 1) => {
    for (let k = 0; k < n; k++) {
      if (src[i] === "\n") { line++; col = 1; } else col++;
      i++;
    }
  };

  const lastSignificant = () => toks.length ? toks[toks.length - 1] : null;

  while (i < src.length) {
    const ch = src[i];
    // whitespace
    if (ch === " " || ch === "\t" || ch === "\r") { adv(); continue; }
    // line continuation with backslash
    if (ch === "\\" && src[i + 1] === "\n") { adv(2); continue; }
    if (ch === "\n") {
      const inParens = depth.length && depth[depth.length - 1] !== "{";
      const last = lastSignificant();
      // look ahead: next line starts with '.' (method chain) or '|>' => continue
      let j = i + 1;
      while (j < src.length && /[ \t\r\n]/.test(src[j])) j++;
      const nextChainDot = src[j] === "." && src[j + 1] !== ".";
      const nextPipe = src[j] === "|" && src[j + 1] === ">";
      const cont = last && last.type !== "newline" && (CONTINUE_AFTER.has(last.value) && last.type !== "string") ;
      if (!inParens && last && last.type !== "newline" && !cont && !nextChainDot && !nextPipe) {
        push("newline", "\n", line, col);
      }
      adv();
      continue;
    }
    // comments
    if (ch === "#") {
      if (src[i + 1] === "[") {
        const l0 = line, c0 = col;
        adv(2);
        let nest = 1;
        while (i < src.length && nest > 0) {
          if (src[i] === "#" && src[i + 1] === "[") { nest++; adv(2); continue; }
          if (src[i] === "]" && src[i + 1] === "#") { nest--; adv(2); continue; }
          adv();
        }
        if (nest > 0) err(t("unterminatedComment"), l0, c0);
        continue;
      }
      while (i < src.length && src[i] !== "\n") adv();
      continue;
    }
    const l0 = line, c0 = col;
    // numbers
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] || "") && lastSignificant()?.value !== ".")) {
      let s = "";
      if (ch === "0" && /[xXbBoO]/.test(src[i + 1] || "")) {
        s = src[i] + src[i + 1]; adv(2);
        while (i < src.length && /[0-9a-fA-F_]/.test(src[i])) { if (src[i] !== "_") s += src[i]; adv(); }
        push("number", Number(s), l0, c0, { raw: s });
        continue;
      }
      while (i < src.length && /[0-9_]/.test(src[i])) { if (src[i] !== "_") s += src[i]; adv(); }
      let isFloat = false;
      if (src[i] === "." && /[0-9]/.test(src[i + 1] || "")) {
        isFloat = true; s += "."; adv();
        while (i < src.length && /[0-9_]/.test(src[i])) { if (src[i] !== "_") s += src[i]; adv(); }
      }
      if (/[eE]/.test(src[i] || "") && /[0-9+-]/.test(src[i + 1] || "")) {
        isFloat = true; s += "e"; adv();
        if (src[i] === "+" || src[i] === "-") { s += src[i]; adv(); }
        while (i < src.length && /[0-9]/.test(src[i])) { s += src[i]; adv(); }
      }
      push("number", Number(s), l0, c0, { raw: s, float: isFloat });
      continue;
    }
    // identifiers / keywords
    if (/[A-Za-z_\u00C0-\uFFFF]/.test(ch)) {
      let s = "";
      while (i < src.length && /[A-Za-z0-9_\u00C0-\uFFFF]/.test(src[i])) { s += src[i]; adv(); }
      // raw string r"..."
      if (s === "r" && (src[i] === '"' || src[i] === "'")) {
        const q = src[i]; adv();
        let v = "";
        while (i < src.length && src[i] !== q) { v += src[i]; adv(); }
        if (i >= src.length) err(t("unterminatedString"), l0, c0);
        adv();
        push("string", [v], l0, c0, { raw: true });
        continue;
      }
      if (s === "extern") {
        push("keyword", s, l0, c0);
        // extern <lang> [(args)] { raw code }
        let j = i;
        while (src[j] === " " || src[j] === "\t") j++;
        let lang = "";
        while (j < src.length && /[A-Za-z+]/.test(src[j])) lang += src[j++];
        if (!lang) continue;
        while (i < j) adv();
        push("ident", lang, line, col);
        // optional argument list is tokenized normally; the raw block starts at the next '{'
        let k = i, d = 0;
        while (k < src.length) {
          if (src[k] === "(") d++;
          else if (src[k] === ")") d--;
          else if (src[k] === "{" && d === 0) break;
          else if (src[k] === "\n" && d === 0) break;
          k++;
        }
        if (src[k] !== "{") continue;
        // tokenize the part between lang and '{' (the args)
        const argSrc = src.slice(i, k);
        if (argSrc.trim()) {
          const sub = tokenize(argSrc, file).filter((x) => x.type !== "eof" && x.type !== "newline");
          for (const x of sub) { x.line += line - 1; toks.push(x); }
        }
        while (i < k) adv();
        // raw block with brace counting, aware of string literals
        const bl = line, bc = col;
        adv(); // '{'
        let nest = 1, code = "";
        while (i < src.length) {
          const c = src[i];
          if (c === '"' || c === "'" || c === "`") {
            const q = c; code += c; adv();
            while (i < src.length && src[i] !== q) {
              if (src[i] === "\\") { code += src[i]; adv(); }
              code += src[i]; adv();
            }
            code += src[i] || ""; adv();
            continue;
          }
          if (c === "{") nest++;
          if (c === "}") { nest--; if (nest === 0) break; }
          code += c; adv();
        }
        if (nest !== 0) err(t("unterminatedExtern"), bl, bc);
        adv(); // '}'
        push("rawblock", code, bl, bc);
        continue;
      }
      push(KEYWORDS.has(s) ? "keyword" : "ident", s, l0, c0);
      continue;
    }
    // strings with interpolation
    if (ch === '"' || ch === "'") {
      const triple = src.slice(i, i + 3) === ch.repeat(3);
      const q = triple ? ch.repeat(3) : ch;
      adv(q.length);
      const parts = []; // strings and {expr: tokens}
      let cur = "";
      let closed = false;
      while (i < src.length) {
        if (src.startsWith(q, i)) { adv(q.length); closed = true; break; }
        const c = src[i];
        if (!triple && c === "\n") break;
        if (c === "\\") {
          const n = src[i + 1];
          const map = { n: "\n", t: "\t", r: "\r", "0": "\0", "\\": "\\", '"': '"', "'": "'", "{": "{", "}": "}" };
          if (n === "u" && src[i + 2] === "{") {
            let k = i + 3, hex = "";
            while (src[k] !== "}") hex += src[k++];
            cur += String.fromCodePoint(parseInt(hex, 16));
            adv(k - i + 1);
            continue;
          }
          cur += n in map ? map[n] : n;
          adv(2);
          continue;
        }
        if (c === "{") {
          // interpolation: capture balanced expression text
          const il = line, ic = col;
          adv();
          let nest = 1, expr = "";
          while (i < src.length) {
            if (src[i] === "{") nest++;
            if (src[i] === "}") { nest--; if (nest === 0) break; }
            if (src[i] === '"' || src[i] === "'") {
              const qq = src[i]; expr += qq; adv();
              while (i < src.length && src[i] !== qq) { expr += src[i]; adv(); }
            }
            expr += src[i]; adv();
          }
          adv();
          if (cur) parts.push(cur);
          cur = "";
          // format spec: {value:.2f}
          let spec = null;
          const m = expr.match(/^(.*?):([<>^]?\d*(?:\.\d+)?[fdxXobe%]?)$/s);
          if (m && m[2] && !/["'(\[]/.test(m[2])) { expr = m[1]; spec = m[2]; }
          const sub = tokenize(expr, file).filter((x) => x.type !== "newline");
          for (const x of sub) { x.line += il - 1; if (x.line === il) x.col += ic; }
          parts.push({ tokens: sub, spec });
          continue;
        }
        cur += c;
        adv();
      }
      if (!closed) err(t("unterminatedString"), l0, c0);
      if (cur || !parts.length) parts.push(cur);
      if (triple) {
        // strip common indentation for triple-quoted strings
        if (typeof parts[0] === "string") parts[0] = parts[0].replace(/^\n/, "");
        if (parts.every((p) => typeof p === "string")) {
          const lines = parts.join("").split("\n");
          const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^[ \t]*/)[0].length));
          if (ind > 0 && ind < Infinity) parts.splice(0, parts.length, lines.map((l) => l.slice(ind)).join("\n"));
        }
      }
      push("string", parts, l0, c0);
      continue;
    }
    // operators
    let op = null;
    for (const o of OPERATORS) if (src.startsWith(o, i)) { op = o; break; }
    if (!op) err(t("unexpectedChar", ch));
    if (op === "(" || op === "[" || op === "{") depth.push(op);
    if (op === ")" || op === "]" || op === "}") depth.pop();
    // a newline right before a closing brace is not needed, but harmless
    adv(op.length);
    push("op", op, l0, c0);
  }
  if (toks.length && toks[toks.length - 1].type !== "newline") push("newline", "\n", line, col);
  push("eof", "end of file", line, col);
  return toks;
}
