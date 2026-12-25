// A careful formatter for VelloScript: fixes indentation from the brackets, removes spaces at line ends,
// keeps at most two empty lines in a row and ends the file with one new line.
// It never changes the inside of strings, block comments or extern blocks (Python there needs its own indentation).

/**
 * @param {string} src
 * @param {{tabSize?: number, insertSpaces?: boolean}} opts
 * @returns {string|null} the formatted text, or null when the brackets do not balance
 */
export function formatVelo(src, opts = {}) {
  const unit = opts.insertSpaces === false ? "\t" : " ".repeat(opts.tabSize || 4);
  const eol = src.includes("\r\n") ? "\r\n" : "\n";
  const lines = src.split(/\r?\n/);
  const out = [];
  let depth = 0;
  let state = null; // null | { str: quote, triple } | { comment: n } | { extern: depth }
  let blank = 0;
  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li];
    const startsRaw = state !== null; // this line begins inside a string, comment or extern block
    const trimmed = raw.trim();
    // decide the indentation of this line from the state at its start
    let lineDepth = depth;
    if (!startsRaw && /^[}\])]/.test(trimmed)) {
      let k = 0;
      while (k < trimmed.length && "}])".includes(trimmed[k])) k++;
      lineDepth = Math.max(0, depth - k);
    }
    if (!startsRaw && /^(\.(?!\.)|\|>)/.test(trimmed)) lineDepth++;
    // scan the line to update depth and state
    let i = 0;
    const s = raw;
    while (i < s.length) {
      const c = s[i];
      if (state && state.str) {
        if (c === "\\" && !state.raw) { i += 2; continue; }
        if (state.triple ? s.startsWith(state.str.repeat(3), i) : c === state.str) { i += state.triple ? 3 : 1; state = state.interp ? state.parent : null; continue; }
        i++;
        continue;
      }
      if (state && state.comment) {
        if (s.startsWith("#[", i)) { state.comment++; i += 2; continue; }
        if (s.startsWith("]#", i)) { state.comment--; i += 2; if (!state.comment) state = null; continue; }
        i++;
        continue;
      }
      if (state && state.extern !== undefined) {
        if (c === '"' || c === "'" || c === "`") { const q = c; i++; while (i < s.length && s[i] !== q) { if (s[i] === "\\") i++; i++; } i++; continue; }
        if (c === "{") state.n++;
        if (c === "}") { state.n--; if (!state.n) { state = null; } }
        i++;
        continue;
      }
      if (c === "#") {
        if (s[i + 1] === "[") { state = { comment: 1 }; i += 2; continue; }
        break; // line comment
      }
      if (c === '"' || c === "'") {
        const triple = s.startsWith(c.repeat(3), i);
        if (i > 0 && s[i - 1] === "r" && !/\w/.test(s[i - 2] || "")) { // raw string
          if (triple) { state = { str: c, triple: true, raw: true }; i += 3; continue; } // r"""...""" may span lines
          const j = s.indexOf(c, i + 1);
          i = j < 0 ? s.length : j + 1;
          continue;
        }
        state = { str: c, triple };
        i += triple ? 3 : 1;
        // single-line strings: skip to the end, minding interpolation braces
        if (!triple) {
          while (i < s.length) {
            if (s[i] === "\\") { i += 2; continue; }
            if (s[i] === c) { i++; break; }
            if (s[i] === "{") { let n = 1; i++; while (i < s.length && n) { if (s[i] === "{") n++; else if (s[i] === "}") n--; else if (s[i] === '"' || s[i] === "'") { const q = s[i]; i++; while (i < s.length && s[i] !== q) { if (s[i] === "\\") i++; i++; } } i++; } continue; }
            i++;
          }
          state = null;
        }
        continue;
      }
      if (s.startsWith("extern", i) && !/\w/.test(s[i - 1] || "") && !/\w/.test(s[i + 6] || "")) {
        const j = s.indexOf("{", i);
        if (j >= 0) { state = { extern: depth, n: 1 }; i = j + 1; continue; }
      }
      if ("([{".includes(c)) depth++;
      else if (")]}".includes(c)) depth--;
      if (depth < 0) return null;
      i++;
    }
    if (state && state.str && !state.triple) state = null;
    let text;
    if (startsRaw) text = raw.replace(/[ \t]+$/, (m) => (state && state.str ? m : "")); // inside a string, keep spaces
    else if (!trimmed) text = "";
    else text = unit.repeat(lineDepth) + trimmed;
    if (!text.trim() && !startsRaw) {
      blank++;
      if (blank > 2) continue;
    } else blank = 0;
    out.push(text);
  }
  if (depth !== 0 || (state && !state.comment)) return null;
  while (out.length && out[out.length - 1] === "") out.pop();
  return out.join(eol) + eol;
}
