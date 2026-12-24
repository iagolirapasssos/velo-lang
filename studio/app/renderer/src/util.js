// Small helpers shared by the whole window.
export const isMac = window.studio.platform === "darwin";
export const isWin = window.studio.platform === "win32";
export const SEP = isWin ? "\\" : "/";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/** Create an element: h("div.cls#id", {attrs, on: {click}}, children...) */
export function h(tag, attrs, ...children) {
  const m = /^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i.exec(tag) || [];
  const el = document.createElement(m[1] || "div");
  for (const part of (m[2] || "").match(/[.#][\w-]+/g) || []) {
    if (part[0] === ".") el.classList.add(part.slice(1));
    else el.id = part.slice(1);
  }
  if (attrs && (typeof attrs !== "object" || attrs instanceof Node || Array.isArray(attrs))) { children.unshift(attrs); attrs = null; }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else if (k === "text") el.textContent = v;
    else if (k === "html") el.innerHTML = v;
    else if (k in el && !["list", "form", "type"].includes(k) && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

/** A Google Material Symbols icon. */
export const icon = (name, cls = "") => h("span.icon" + String(cls).split(/\s+/).filter(Boolean).map((c) => "." + c).join(""), { "aria-hidden": "true", text: name });

export const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- paths ----------
export const basename = (p) => p.replace(/[\\/]+$/, "").split(/[\\/]/).pop();
export const dirname = (p) => { const s = p.replace(/[\\/]+$/, ""); const i = Math.max(s.lastIndexOf("/"), s.lastIndexOf("\\")); return i <= 0 ? (i === 0 ? s[0] : s) : s.slice(0, i) || SEP; };
export const extname = (p) => { const b = basename(p); const i = b.lastIndexOf("."); return i > 0 ? b.slice(i).toLowerCase() : ""; };
export const join = (...parts) => parts.filter(Boolean).join(SEP).replace(isWin ? /[\\/]+/g : /\/+/g, SEP);
export function relative(root, p) {
  if (!root) return p;
  const r = root.replace(/[\\/]+$/, "");
  const same = isWin ? p.toLowerCase().startsWith(r.toLowerCase()) : p.startsWith(r);
  return same && (p.length === r.length || /[\\/]/.test(p[r.length])) ? p.slice(r.length + 1) : p;
}
export const samePath = (a, b) => (isWin ? String(a).toLowerCase() === String(b).toLowerCase() : a === b);
export function resolveRelative(fromFile, rel) {
  const parts = dirname(fromFile).split(/[\\/]/);
  for (const seg of rel.split(/[\\/]/)) {
    if (seg === "..") parts.pop();
    else if (seg && seg !== ".") parts.push(seg);
  }
  return parts.join(SEP);
}

// ---------- JSON with comments ----------
/** Parses JSON that may have // and /* comments and trailing commas (settings files). */
export function parseJsonc(text) {
  let out = "", i = 0, inStr = false;
  while (i < text.length) {
    const c = text[i];
    if (inStr) { out += c; if (c === "\\") { out += text[i + 1] || ""; i += 2; continue; } if (c === '"') inStr = false; i++; continue; }
    if (c === '"') { inStr = true; out += c; i++; continue; }
    if (c === "/" && text[i + 1] === "/") { while (i < text.length && text[i] !== "\n") i++; continue; }
    if (c === "/" && text[i + 1] === "*") { i += 2; while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++; i += 2; continue; }
    out += c; i++;
  }
  out = out.replace(/,(\s*[}\]])/g, "$1");
  return out.trim() ? JSON.parse(out) : undefined;
}

// ---------- fuzzy matching (Goto Anything) ----------
/** Scores how well `query` matches `text` (higher is better) and returns matched positions, or null. */
export function fuzzy(query, text) {
  if (!query) return { score: 0, positions: [] };
  const q = query.toLowerCase(), t = text.toLowerCase();
  const positions = [];
  let score = 0, ti = 0, prev = -2, streak = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const ch = q[qi];
    if (ch === " ") continue;
    let found = -1;
    for (let k = ti; k < t.length; k++) if (t[k] === ch) { found = k; break; }
    if (found < 0) return null;
    const boundary = found === 0 || /[\\/_\-. ]/.test(text[found - 1]) || (text[found] !== t[found] && text[found - 1] === t[found - 1]);
    if (found === prev + 1) { streak++; score += 4 + streak; } else { streak = 0; score += 1; }
    if (boundary) score += 6;
    if (text[found] === query[qi]) score += 1;
    score -= Math.min(found - ti, 8) * 0.2;
    positions.push(found);
    prev = found; ti = found + 1;
  }
  // prefer matches in the file name
  const slash = Math.max(text.lastIndexOf("/"), text.lastIndexOf("\\"));
  if (positions.length && positions[0] > slash) score += 8;
  score -= text.length * 0.02;
  return { score, positions };
}

export function highlight(text, positions = []) {
  const set = new Set(positions);
  const frag = document.createDocumentFragment();
  let cur = "", on = false;
  const flush = () => { if (!cur) return; frag.append(on ? h("mark", cur) : document.createTextNode(cur)); cur = ""; };
  for (let i = 0; i < text.length; i++) {
    const hit = set.has(i);
    if (hit !== on) { flush(); on = hit; }
    cur += text[i];
  }
  flush();
  return frag;
}

export function debounce(fn, ms) {
  let t;
  const d = (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  d.flush = (...a) => { clearTimeout(t); fn(...a); };
  d.cancel = () => clearTimeout(t);
  return d;
}

/** A tiny event emitter. */
export class Emitter {
  constructor() { this.l = new Set(); }
  on(fn) { this.l.add(fn); return { dispose: () => this.l.delete(fn) }; }
  fire(v) { for (const fn of [...this.l]) { try { fn(v); } catch (e) { console.error(e); } } }
}

export const call = (name, ...args) => window.studio.call(name, ...args);

/** Turns a small subset of Markdown into safe HTML (extension READMEs, hover-like text). */
export function markdown(md) {
  const lines = String(md || "").replace(/\r/g, "").split("\n");
  let html = "", inCode = false, list = null, code = [];
  const inline = (s) => escapeHtml(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const closeList = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const l of lines) {
    if (/^```/.test(l)) {
      if (inCode) { html += `<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`; code = []; inCode = false; }
      else { closeList(); inCode = true; }
      continue;
    }
    if (inCode) { code.push(l); continue; }
    let m;
    if ((m = /^(#{1,4})\s+(.*)$/.exec(l))) { closeList(); html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; }
    else if ((m = /^\s*[-*]\s+(.*)$/.exec(l))) { if (list !== "ul") { closeList(); html += "<ul>"; list = "ul"; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = /^\s*\d+\.\s+(.*)$/.exec(l))) { if (list !== "ol") { closeList(); html += "<ol>"; list = "ol"; } html += `<li>${inline(m[1])}</li>`; }
    else if (/^\|.*\|$/.test(l.trim())) { closeList(); if (/^\|[\s:|-]+\|$/.test(l.trim())) continue; html += "<div class='md-row'>" + l.trim().slice(1, -1).split("|").map((c) => `<span>${inline(c.trim())}</span>`).join("") + "</div>"; }
    else if (!l.trim()) closeList();
    else { closeList(); html += `<p>${inline(l)}</p>`; }
  }
  if (inCode) html += `<pre><code>${escapeHtml(code.join("\n"))}</code></pre>`;
  closeList();
  return html;
}
