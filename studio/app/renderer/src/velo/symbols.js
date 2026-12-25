// Finds the functions, classes, enums and variables of a VelloScript file, for the outline,
// Go to Symbol, completion, hover and Go to Definition. Uses the real VelloScript lexer,
// with a simpler line scan when the file does not tokenize (while typing).
import { tokenize } from "../../../../../src/compiler/lexer.js";

function docAbove(lines, line) {
  const out = [];
  for (let i = line - 2; i >= 0; i--) {
    const m = /^\s*#(?!\[)\s?(.*)$/.exec(lines[i]);
    if (!m) break;
    out.unshift(m[1]);
  }
  return out.join("\n").trim() || undefined;
}

/** Read a parameter list starting at toks[i] === "(", from the source text. Returns [params, indexAfter]. */
function readParams(toks, i, lines) {
  const open = toks[i];
  let depth = 0;
  for (let j = i; j < toks.length; j++) {
    const t = toks[j];
    if (t.type !== "op") continue;
    if ("([{".includes(t.value)) depth++;
    else if (")]}".includes(t.value) && --depth === 0) {
      let src;
      if (t.line === open.line) src = lines[open.line - 1].slice(open.col, t.col - 1);
      else src = [lines[open.line - 1].slice(open.col), ...lines.slice(open.line, t.line - 1), lines[t.line - 1].slice(0, t.col - 1)].join(" ");
      return [splitTop(src), j + 1];
    }
  }
  return [[], i + 1];
}
function splitTop(src) {
  const out = [];
  let depth = 0, cur = "", q = null;
  for (const c of src) {
    if (q) { cur += c; if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if ("([{".includes(c)) depth++;
    if (")]}".includes(c)) depth--;
    if (c === "," && depth === 0) { out.push(cur.trim().replace(/\s+/g, " ")); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur.trim().replace(/\s+/g, " "));
  return out;
}

export function scanSymbols(text) {
  const lines = text.split("\n");
  let toks;
  try { toks = tokenize(text, "<outline>"); } catch { return scanByLines(lines); }
  const root = [];
  const stack = [{ children: root, depth: -1, name: null }]; // open containers (class/enum bodies)
  let depth = 0;
  const top = () => stack[stack.length - 1];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.type === "op") {
      if (t.value === "{" || t.value === "(" || t.value === "[") depth++;
      else if (t.value === "}" || t.value === ")" || t.value === "]") {
        depth--;
        const c = top();
        if (c.sym && depth === c.depth) { c.sym.endLine = t.line; stack.pop(); }
        const f = c.fnOpen;
        if (f && depth === f.depth) { f.sym.endLine = t.line; c.fnOpen = null; }
      }
      continue;
    }
    if (t.type !== "keyword") {
      // fields inside a class body: name = value
      const c = top();
      if (c.sym && c.sym.kind === "class" && depth === c.depth + 1 && t.type === "ident" && toks[i + 1] && toks[i + 1].value === "=" && (!toks[i - 1] || toks[i - 1].type === "newline" || toks[i - 1].value === "{" || toks[i - 1].value === ";")) {
        c.sym.children.push({ name: t.value, kind: "field", line: t.line, col: t.col, parent: c.sym.name });
      }
      if (c.sym && c.sym.kind === "enum" && depth === c.depth + 1 && t.type === "ident" && (toks[i - 1].value === "{" || toks[i - 1].value === "," || toks[i - 1].type === "newline")) {
        c.sym.children.push({ name: t.value, kind: "member", line: t.line, col: t.col, parent: c.sym.name });
      }
      continue;
    }
    const kw = t.value;
    const next = toks[i + 1];
    if ((kw === "fn") && next && next.type === "ident") {
      const c = top();
      const inClass = c.sym && depth === c.depth + 1;
      if (depth !== 0 && !inClass) continue; // nested helper functions stay out of the outline
      let [params, j] = toks[i + 2] && toks[i + 2].value === "(" ? readParams(toks, i + 2, lines) : [[], i + 2];
      const isAsync = toks[i - 1] && toks[i - 1].value === "async";
      const sym = { name: next.value, kind: "function", line: next.line, col: next.col, params, signature: `${next.value}(${params.join(", ")})`, doc: docAbove(lines, t.line), async: isAsync, parent: inClass ? c.sym.name : undefined, endLine: next.line };
      (inClass ? c.sym.children : root).push(sym);
      // body: "{ ... }" or "= expr"
      if (toks[j] && toks[j].value === "->") { while (toks[j] && toks[j].value !== "{" && toks[j].value !== "=" && toks[j].type !== "newline") j++; }
      if (toks[j] && toks[j].value === "{") c.fnOpen = { sym, depth };
      i = j - 1;
      continue;
    }
    if ((kw === "class" || kw === "enum") && next && next.type === "ident" && depth === 0) {
      const sym = { name: next.value, kind: kw, line: next.line, col: next.col, children: [], doc: docAbove(lines, t.line), endLine: next.line };
      if (kw === "class" && toks[i + 2] && toks[i + 2].value === "extends" && toks[i + 3]) sym.signature = `class ${next.value} extends ${toks[i + 3].value}`;
      root.push(sym);
      let j = i + 2;
      while (toks[j] && toks[j].value !== "{" && toks[j].type !== "newline") j++;
      if (toks[j] && toks[j].value === "{") { stack.push({ children: sym.children, depth, sym }); }
      i = j - 1;
      continue;
    }
    if ((kw === "let" || kw === "var") && depth === 0 && next) {
      if (next.type === "ident") root.push({ name: next.value, kind: kw === "let" ? "constant" : "variable", line: next.line, col: next.col, doc: docAbove(lines, t.line), endLine: next.line });
      else if (next.value === "[" || next.value === "{") { // destructuring
        for (let j = i + 2; toks[j] && toks[j].value !== "=" && toks[j].type !== "newline"; j++) if (toks[j].type === "ident") root.push({ name: toks[j].value, kind: "variable", line: toks[j].line, col: toks[j].col, endLine: toks[j].line });
      }
    }
    if (kw === "type" && next && next.type === "ident" && depth === 0) root.push({ name: next.value, kind: "class", line: next.line, col: next.col, signature: `type ${next.value}`, endLine: next.line, children: [] });
  }
  return root;
}

function scanByLines(lines) {
  const root = [];
  let cls = null;
  lines.forEach((l, i) => {
    let m;
    if ((m = /^(\s*)(?:pub\s+)?(?:static\s+)?(?:async\s+)?fn\s+([A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*)\s*(?:\(([^)]*)\))?/.exec(l))) {
      const params = (m[3] || "").split(",").map((s) => s.trim()).filter(Boolean);
      const sym = { name: m[2], kind: "function", line: i + 1, col: l.indexOf(m[2]) + 1, params, signature: `${m[2]}(${params.join(", ")})`, doc: docAbove(lines, i + 1), endLine: i + 1 };
      if (m[1].length && cls) { sym.parent = cls.name; cls.children.push(sym); } else root.push(sym);
    } else if ((m = /^(?:pub\s+)?(class|enum)\s+([A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*)/.exec(l))) {
      cls = { name: m[2], kind: m[1], line: i + 1, col: l.indexOf(m[2]) + 1, children: [], endLine: i + 1 };
      root.push(cls);
    } else if ((m = /^(let|var)\s+([A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*)/.exec(l))) {
      root.push({ name: m[2], kind: m[1] === "let" ? "constant" : "variable", line: i + 1, col: l.indexOf(m[2]) + 1, endLine: i + 1 });
      cls = null;
    } else if (/^\S/.test(l) && !/^[}#]/.test(l)) cls = null;
  });
  return root;
}

export function flattenSymbols(tree) {
  const out = [];
  const walk = (list) => { for (const s of list) { out.push(s); if (s.children) walk(s.children); } };
  walk(tree);
  return out;
}
