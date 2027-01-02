// VelloScript lexer: turns source text into tokens.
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
  ">>>=", "..=", "**=", "//=", "<<=", ">>=", ">>>", "??=", "...", "?.", "??", "|>", "=>", "->", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=",
  "%=", "&=", "|=", "^=", "**", "//", "..", "<<", ">>", "&&", "||",
  "+", "-", "*", "/", "%", "=", "<", ">", "(", ")", "[", "]", "{", "}", ",", ".", ":", ";",
  "!", "&", "|", "^", "~", "?", "@",
];

// Tokens after which a newline does not end the statement.
const CONTINUE_AFTER = new Set([
  "+", "-", "*", "/", "%", "**", "//", "=", "==", "!=", "<", ">", "<=", ">=", "+=", "-=", "*=", "/=", "%=",
  "**=", "//=", "<<=", ">>=", ">>>=", "&=", "|=", "^=", "??=", "and", "or", "not", ",", ".", "?.", "??", "|>", "=>", "->", "(", "[", "{", ":", "&", "|", "^",
  "<<", ">>", ">>>", "&&", "||", "..", "..=", "in", "is",
]);

// a piece of a line tokenized on its own (the code inside "{...}" in a text): an error in it points at the real line and column
function tokenizeAt(piece, file, line, col) {
  try { return tokenize(piece, file); }
  catch (e) {
    if (e instanceof VeloError) { if (e.line === 1) e.col += col; e.line += line - 1; }
    throw e;
  }
}
// where the "}" of an interpolation is: the code may hold texts, and those texts may hold {...} of their own,
// as in "<ul>{items.map(x => "<li>{x["name"]}</li>").join("")}</ul>"; -1 when it is never closed
function closingBrace(src, i) {
  let nest = 1;
  while (i < src.length) {
    const c = src[i];
    if (c === "{") nest++;
    else if (c === "}") { nest--; if (nest === 0) return i; }
    else if (c === '"' || c === "'") { i = endOfText(src, i); if (i < 0) return -1; continue; }
    i++;
  }
  return -1;
}
// the position after a text that starts at i
function endOfText(src, i) {
  const q = src.startsWith(src[i].repeat(3), i) ? src[i].repeat(3) : src[i];
  const raw = src[i - 1] === "r" && !/[\p{ID_Continue}]/u.test(src[i - 2] || " ");
  let k = i + q.length;
  while (k < src.length) {
    if (src.startsWith(q, k)) return k + q.length;
    // a quote that is never closed on its line: go on from there, the tokenizer explains the error
    if (q.length === 1 && src[k] === "\n") return k;
    if (!raw && src[k] === "\\") { k += 2; continue; }
    if (!raw && src[k] === "{") { const e = closingBrace(src, k + 1); if (e < 0) return -1; k = e + 1; continue; }
    k++;
  }
  return k;
}
const PLAIN = /[A-Za-z0-9_]+/y; // the letters of most names, read at once
const FIRST = {}; // the operators that begin with each character, the longest first
for (const o of OPERATORS) (FIRST[o[0]] ||= []).push(o);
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
    if (ch === " " || ch === "\t" || ch === "\r") { do { i++; col++; } while (src[i] === " "); continue; }
    // line continuation with backslash
    if (ch === "\\" && (src[i + 1] === "\n" || (src[i + 1] === "\r" && src[i + 2] === "\n"))) { adv(src[i + 1] === "\r" ? 3 : 2); continue; }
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
      const end = src.indexOf("\n", i), stop = end < 0 ? src.length : end;
      col += stop - i; i = stop;
      continue;
    }
    const l0 = line, c0 = col;
    // numbers
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] || "") && lastSignificant()?.value !== ".")) {
      let s = "";
      if (ch === "0" && /[xXbBoO]/.test(src[i + 1] || "")) {
        s = src[i] + src[i + 1]; adv(2);
        while (i < src.length && /[0-9a-zA-Z_]/.test(src[i])) { if (src[i] !== "_") s += src[i]; adv(); }
        const num = Number(s);
        if (Number.isNaN(num) || s.length < 3) err(t("badNumber", s), l0, c0);
        push("number", num, l0, c0, { raw: s });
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
        if (!/[0-9]/.test(src[i] || "")) err(t("badNumber", s), l0, c0);
        while (i < src.length && /[0-9]/.test(src[i])) { s += src[i]; adv(); }
      }
      push("number", Number(s), l0, c0, { raw: s, float: isFloat });
      continue;
    }
    // identifiers / keywords
    // names follow the rules of JavaScript names: letters of any language (ação, π), digits and _,
    // but not emoji or symbols, which would make the generated JavaScript invalid
    if (/[\p{ID_Start}_]/u.test(ch)) {
      let s = "";
      PLAIN.lastIndex = i;
      if (PLAIN.test(src)) { s = src.slice(i, PLAIN.lastIndex); col += s.length; i += s.length; }
      while (i < src.length && src.charCodeAt(i) > 127 && /[\p{ID_Continue}]/u.test(src[i])) { s += src[i]; adv(); PLAIN.lastIndex = i; if (PLAIN.test(src)) { const more = src.slice(i, PLAIN.lastIndex); s += more; col += more.length; i += more.length; } }
      // raw string r"..."
      if (s === "r" && (src[i] === '"' || src[i] === "'")) {
        const q = src.slice(i, i + 3) === src[i].repeat(3) ? src[i].repeat(3) : src[i];
        adv(q.length);
        let v = "";
        while (i < src.length && !src.startsWith(q, i) && (q.length === 3 || src[i] !== "\n")) { v += src[i]; adv(); }
        if (!src.startsWith(q, i)) err(t("unterminatedString"), l0, c0);
        adv(q.length);
        if (q.length === 3) v = v.replace(/\r\n/g, "\n");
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
          const sub = tokenizeAt(argSrc, file, line, 0).filter((x) => x.type !== "eof" && x.type !== "newline");
          for (const x of sub) { x.line += line - 1; toks.push(x); }
        }
        while (i < k) adv();
        // raw block with brace counting, aware of string literals
        const bl = line, bc = col;
        adv(); // '{'
        let nest = 1, code = "";
        const isPy = /^py/i.test(lang), isCpp = /^(cpp|c\+\+|c)$/i.test(lang);
        while (i < src.length) {
          const c = src[i];
          // comments may hold braces and quotes: copy them as they are
          const lineComment = isPy ? c === "#" : c === "/" && src[i + 1] === "/";
          if (lineComment) {
            while (i < src.length && src[i] !== "\n") { code += src[i]; adv(); }
            continue;
          }
          if (!isPy && c === "/" && src[i + 1] === "*") {
            while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) { code += src[i]; adv(); }
            if (i < src.length) { code += "*/"; adv(2); }
            continue;
          }
          // C++14 digit separators: 1'000'000
          if (isCpp && c === "'" && /[0-9A-Fa-f]/.test(src[i - 1] || "") && /[0-9A-Fa-f]/.test(src[i + 1] || "")) { code += c; adv(); continue; }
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
            while (k < src.length && src[k] !== "}" && src[k] !== "\n" && hex.length <= 8) hex += src[k++];
            const code = /^[0-9a-fA-F]{1,6}$/.test(hex) ? parseInt(hex, 16) : NaN;
            if (src[k] !== "}" || !(code <= 0x10ffff)) err(t("badEscape", "\\u{" + hex + (src[k] === "}" ? "}" : "")), line, col);
            cur += String.fromCodePoint(code);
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
          const stop = closingBrace(src, i);
          const expr0 = src.slice(i, stop < 0 ? src.length : stop);
          let expr = expr0;
          adv(expr0.length);
          if (stop < 0) err(t("openBrace"), il, ic);
          adv();
          if (cur) parts.push(cur);
          cur = "";
          // format spec: {value:.2f}
          let spec = null;
          const m = expr.match(/^(.*?):([<>^]?\d*(?:\.\d+)?[fdxXobe%]?)$/s);
          // a colon that closes a ternary (a ? 1:2) is not a format spec
          const ternaries = m ? (m[1].replace(/\?\?|\?\.|\?\[/g, "").match(/\?/g) || []).length : 0;
          const colons = m ? (m[1].match(/:/g) || []).length : 0;
          if (m && m[2] && !/["'(\[]/.test(m[2]) && ternaries <= colons) { expr = m[1]; spec = m[2]; }
          // the end of a line means nothing here, except inside the blocks of a function: {xs.map(x => { ... })}
          let open = 0;
          const sub = tokenizeAt(expr, file, il, ic).filter((x) => {
            if (x.type === "op") { if (x.value === "{") open++; else if (x.value === "}") open--; }
            return x.type !== "newline" || open > 0;
          });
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
    for (const o of FIRST[ch] || []) if (src.startsWith(o, i)) { op = o; break; }
    if (!op) err(t("unexpectedChar", String.fromCodePoint(src.codePointAt(i))) + (/[\uD800-\uDBFF]/.test(ch) ? t("emojiName") : ""));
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
