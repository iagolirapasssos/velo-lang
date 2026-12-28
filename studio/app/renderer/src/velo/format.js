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
  let state = null; // null | { str: quote, triple, raw } | { interp: open braces } | { comment: n } | { extern: depth }, each with its parent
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
      const top = state && state.interp ? null : state;
      if (top && top.str) {
        if (c === "\\" && !top.raw) { i += 2; continue; }
        if (top.triple ? s.startsWith(top.str.repeat(3), i) : c === top.str) { i += top.triple ? 3 : 1; state = top.parent; continue; }
        // {code} inside the text: it may span lines and hold texts with {code} of their own
        if (c === "{" && !top.raw) state = { interp: 1, parent: top };
        i++;
        continue;
      }
      if (top && top.comment) {
        if (s.startsWith("#[", i)) { top.comment++; i += 2; continue; }
        if (s.startsWith("]#", i)) { top.comment--; i += 2; if (!top.comment) state = top.parent; continue; }
        i++;
        continue;
      }
      if (top && top.extern !== undefined) {
        if (c === '"' || c === "'" || c === "`") { const q = c; i++; while (i < s.length && s[i] !== q) { if (s[i] === "\\") i++; i++; } i++; continue; }
        if (c === "{") top.n++;
        if (c === "}") { top.n--; if (!top.n) { state = top.parent; } }
        i++;
        continue;
      }
      if (c === "#") {
        if (s[i + 1] === "[") { state = { comment: 1, parent: state }; i += 2; continue; }
        break; // line comment
      }
      if (c === '"' || c === "'") {
        const triple = s.startsWith(c.repeat(3), i);
        state = { str: c, triple, raw: i > 0 && s[i - 1] === "r" && !/\w/.test(s[i - 2] || ""), parent: state };
        i += triple ? 3 : 1;
        continue;
      }
      if (state) { // code inside a text: only its braces matter
        if (c === "{") state.interp++;
        else if (c === "}" && !--state.interp) state = state.parent;
        i++;
        continue;
      }
      if (s.startsWith("extern", i) && !/\w/.test(s[i - 1] || "") && !/\w/.test(s[i + 6] || "")) {
        const j = s.indexOf("{", i);
        if (j >= 0) { state = { extern: depth, n: 1, parent: null }; i = j + 1; continue; }
      }
      if ("([{".includes(c)) depth++;
      else if (")]}".includes(c)) depth--;
      if (depth < 0) return null;
      i++;
    }
    // a text in quotes ends with its line, also when the closing quote is missing
    while (state && state.str && !state.triple) { state = state.parent; if (state && state.interp) state = state.parent; }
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
