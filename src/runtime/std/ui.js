// VelloScript's own graphical interface library. Programs describe the screen with widgets
// (columns, rows, buttons, inputs...) and state; the library draws it and keeps it up to date.
// It runs in the browser, in the playground, and from the terminal (velo run opens a window).
import { R, str, toList, Named, isPlainObject } from "../core.js";
import { safeAttr } from "./dom.js";

const opts = (args) => {
  const last = args[args.length - 1];
  if (last instanceof Named) return args.pop().o;
  return {};
};
const needDom = () => {
  if (typeof document === "undefined") throw new Error("The ui library draws in a browser window. Run this program with `velo run` (it opens one) or in the playground.");
};
const hostRoot = () => R.uiRoot || document.body;
export function cleanupLater(f) { (R.cleanups ||= []).push(f); }

// ---------------- state ----------------
const listeners = new Set();
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => { scheduled = false; for (const f of [...listeners]) f(); });
}
class State {
  constructor(v) { this._v = v; }
  get value() { return this._v; }
  set value(v) { this._v = v; schedule(); }
  set(v) { this.value = typeof v === "function" ? v(this._v) : v; return this; }
  get() { return this._v; }
  update(f) { this.value = f(this._v); return this; }
  // lists and maps changed in place: call refresh() or use these helpers
  push(x) { this._v.push(x); schedule(); return this; }
  remove_at(i) { this._v.splice(i, 1); schedule(); return this; }
  refresh() { schedule(); return this; }
  to_str() { return `State(${str(this._v)})`; }
  toString() { return str(this._v); }
}

// ---------------- virtual nodes ----------------
class VNode {
  constructor(tag, props = {}, children = []) { this.tag = tag; this.props = props; this.children = children; }
}
const h = (tag, props, children) => new VNode(tag, props || {}, flatten(children));
function flatten(c) {
  const out = [];
  const add = (x) => {
    if (x === null || x === undefined || x === false) return;
    if (Array.isArray(x)) x.forEach(add);
    else if (x instanceof VNode || (typeof Node !== "undefined" && x instanceof Node)) out.push(x);
    else if (x instanceof Widget) out.push(x.node());
    else out.push(String(typeof x === "string" ? x : str(x)));
  };
  add(c);
  return out;
}
class Widget { constructor(f) { this.f = f; } node() { return this.f(); } }

function setProp(el, k, v, old) {
  if (k === "key" || k === "xmlns" || k === "mounted" || k === "fresh") return;
  if (k.startsWith("on")) {
    const ev = k.slice(2);
    el.__handlers ||= {};
    if (!el.__handlers[ev]) el.addEventListener(ev, (e) => { const f = el.__handlers[ev]; if (f) f(e); });
    el.__handlers[ev] = v;
    return;
  }
  if (k === "style") { if (typeof v === "string") el.style.cssText = v; else { el.style.cssText = ""; Object.assign(el.style, v || {}); } return; }
  if (k === "value") { if (el.value !== String(v ?? "")) el.value = v ?? ""; return; }
  if (k === "checked") { el.checked = !!v; return; }
  if (k === "class") { el.className = v || ""; return; }
  if (v === false || v === null || v === undefined) el.removeAttribute(k);
  else el.setAttribute(k, safeAttr(k, v === true ? "" : String(v)));
}
function create(v) {
  if (typeof v === "string") return document.createTextNode(v);
  if (typeof Node !== "undefined" && v instanceof Node) return v;
  const el = v.tag === "svg" || v.props.xmlns ? document.createElementNS("http://www.w3.org/2000/svg", v.tag) : document.createElement(v.tag);
  for (const [k, val] of Object.entries(v.props)) setProp(el, k, val);
  for (const c of v.children) el.appendChild(create(c));
  if (v.props.mounted) queueMicrotask(() => v.props.mounted(el));
  el.__v = v;
  return el;
}
// keep the same elements when possible, so inputs keep focus and cursor position
function patch(parent, el, v) {
  if (!el) { const n = create(v); parent.appendChild(n); return n; }
  if (typeof v === "string") {
    if (el.nodeType === 3) { if (el.data !== v) el.data = v; return el; }
    const n = create(v); parent.replaceChild(n, el); return n;
  }
  if (typeof Node !== "undefined" && v instanceof Node) { if (el !== v) parent.replaceChild(v, el); return v; }
  const old = el.__v;
  if (!old || el.nodeType !== 1 || old.tag !== v.tag || old.props.key !== v.props.key || v.props.fresh) {
    const n = create(v); parent.replaceChild(n, el); return n;
  }
  const keys = new Set([...Object.keys(old.props), ...Object.keys(v.props)]);
  for (const k of keys) if (old.props[k] !== v.props[k] || k === "value" || k === "checked") setProp(el, k, v.props[k], old.props[k]);
  const kids = [...el.childNodes];
  for (let i = 0; i < v.children.length; i++) patch(el, kids[i], v.children[i]);
  for (let i = kids.length - 1; i >= v.children.length; i--) el.removeChild(kids[i]);
  el.__v = v;
  return el;
}

// ---------------- styles ----------------
const CSS = `
.vu{--vu-accent:#7c5cff;--vu-bg:#0f1218;--vu-panel:#171b24;--vu-line:#2a3040;--vu-text:#eef1f7;--vu-muted:#9aa3b5;--vu-radius:12px;
 font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--vu-text);background:var(--vu-bg);padding:20px;min-height:100%;box-sizing:border-box;line-height:1.5}
.vu.light{--vu-bg:#f6f7fb;--vu-panel:#fff;--vu-line:#e2e5ee;--vu-text:#151821;--vu-muted:#5d6577}
.vu *{box-sizing:border-box}
.vu-col{display:flex;flex-direction:column;gap:var(--gap,12px)}
.vu-row{display:flex;flex-wrap:wrap;gap:var(--gap,10px);align-items:center}
.vu-grid{display:grid;gap:var(--gap,12px);grid-template-columns:repeat(var(--cols,3),minmax(0,1fr))}
.vu-card{background:var(--vu-panel);border:1px solid var(--vu-line);border-radius:var(--vu-radius);padding:18px}
.vu h1,.vu h2,.vu h3{margin:0;line-height:1.15}.vu h1{font-size:30px}.vu h2{font-size:22px}.vu h3{font-size:18px}
.vu p{margin:0}.vu .vu-muted{color:var(--vu-muted)}
.vu-btn{font:inherit;font-weight:600;border:0;border-radius:10px;padding:10px 16px;min-height:42px;cursor:pointer;background:var(--vu-accent);color:#fff;display:inline-flex;gap:8px;align-items:center;justify-content:center;transition:filter .15s,transform .08s}
.vu-btn:hover{filter:brightness(1.1)}.vu-btn:active{transform:scale(.97)}.vu-btn:focus-visible{outline:3px solid color-mix(in srgb,var(--vu-accent) 50%,transparent);outline-offset:2px}
.vu-btn.outline{background:transparent;color:var(--vu-text);border:1px solid var(--vu-line)}.vu-btn.danger{background:#e5484d}.vu-btn.ghost{background:transparent;color:var(--vu-accent)}
.vu-btn:disabled{opacity:.5;cursor:not-allowed}
.vu-input,.vu-select,.vu-textarea{font:inherit;font-size:16px;color:var(--vu-text);background:var(--vu-panel);border:1px solid var(--vu-line);border-radius:10px;padding:10px 12px;min-height:42px;width:100%}
.vu-input:focus,.vu-select:focus,.vu-textarea:focus{outline:2px solid var(--vu-accent);border-color:transparent}
.vu-label{display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--vu-muted)}
.vu-check{display:flex;gap:10px;align-items:center;cursor:pointer}.vu-check input{width:20px;height:20px;accent-color:var(--vu-accent)}
.vu-range{width:100%;accent-color:var(--vu-accent)}
.vu-divider{border:0;border-top:1px solid var(--vu-line);margin:4px 0;width:100%}
.vu-badge{display:inline-block;padding:2px 10px;border-radius:99px;background:color-mix(in srgb,var(--vu-accent) 20%,transparent);color:var(--vu-accent);font-size:13px;font-weight:600}
.vu-progress{height:10px;border-radius:99px;background:var(--vu-line);overflow:hidden;width:100%}.vu-progress>div{height:100%;background:var(--vu-accent);transition:width .3s}
.vu-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.vu-list li{background:var(--vu-panel);border:1px solid var(--vu-line);border-radius:10px;padding:10px 14px;display:flex;align-items:center;gap:10px}
.vu-table{border-collapse:collapse;width:100%}.vu-table th,.vu-table td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--vu-line)}.vu-table th{color:var(--vu-muted);font-weight:600}
.vu-tabs{display:flex;gap:4px;border-bottom:1px solid var(--vu-line)}.vu-tab{font:inherit;background:none;border:0;color:var(--vu-muted);padding:10px 14px;cursor:pointer;border-bottom:2px solid transparent}.vu-tab.on{color:var(--vu-text);border-color:var(--vu-accent)}
.vu-icon{font-family:"Material Symbols Rounded";font-size:20px;line-height:1;font-weight:normal;font-style:normal;letter-spacing:normal;text-transform:none;white-space:nowrap;-webkit-font-feature-settings:"liga";font-feature-settings:"liga"}
.vu-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#151821;color:#fff;padding:12px 18px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.3);z-index:9999;font:14px Inter,system-ui,sans-serif}
.vu-canvas{max-width:100%;border-radius:var(--vu-radius);display:block}
.vu-img{max-width:100%;border-radius:var(--vu-radius)}
.vu-stat{display:flex;flex-direction:column}.vu-stat b{font-size:28px}.vu-stat span{color:var(--vu-muted);font-size:14px}
`;
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === "undefined") return;
  cssDone = true;
  const st = document.createElement("style");
  st.textContent = CSS;
  document.head.appendChild(st);
  // <meta name="velo-offline"> in the page: no web font (icons then show their names)
  if (!document.querySelector('link[href*="Material+Symbols"]') && !document.querySelector('meta[name="velo-offline"]')) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400..600,0..1,0&display=block";
    document.head.appendChild(l);
  }
}

// ---------------- widgets ----------------
const val = (x) => (x instanceof State ? x.value : x);
const gapStyle = (o) => ({ ...(o.gap !== undefined ? { "--gap": o.gap + "px" } : {}), ...(o.align ? { alignItems: o.align } : {}), ...(o.justify ? { justifyContent: o.justify } : {}), ...(o.padding !== undefined ? { padding: o.padding + "px" } : {}), ...(o.width ? { width: typeof o.width === "number" ? o.width + "px" : o.width } : {}) });
function container(cls) {
  return (...a) => { const o = opts(a); return h("div", { class: cls + (o.class ? " " + o.class : ""), style: { ...gapStyle(o), ...(o.cols ? { "--cols": o.cols } : {}), ...(o.style || {}) } }, a.length === 1 && Array.isArray(a[0]) ? a[0] : a); };
}
function bindInput(o, readValue) {
  return (e) => {
    const v = readValue(e.target);
    if (o.bind instanceof State) o.bind.value = v;
    if (o.on_change) o.on_change(v);
  };
}
let canvasCount = 0;
class Canvas2D {
  constructor(el) { this.el = el; this.ctx = el.getContext("2d"); this.width = el.width; this.height = el.height; }
  clear(c) { if (c) { this.ctx.fillStyle = c; this.ctx.fillRect(0, 0, this.width, this.height); } else this.ctx.clearRect(0, 0, this.width, this.height); return this; }
  rect(x, y, w, hh, c = "#7c5cff") { this.ctx.fillStyle = c; this.ctx.fillRect(x, y, w, hh); return this; }
  circle(x, y, r, c = "#7c5cff") { this.ctx.fillStyle = c; this.ctx.beginPath(); this.ctx.arc(x, y, r, 0, Math.PI * 2); this.ctx.fill(); return this; }
  line(x1, y1, x2, y2, c = "#fff", w = 2) { this.ctx.strokeStyle = c; this.ctx.lineWidth = w; this.ctx.beginPath(); this.ctx.moveTo(x1, y1); this.ctx.lineTo(x2, y2); this.ctx.stroke(); return this; }
  text(s, x, y, c = "#fff", size = 16) { this.ctx.fillStyle = c; this.ctx.font = `${size}px Inter, system-ui, sans-serif`; this.ctx.fillText(str(s), x, y); return this; }
  polygon(pts, c = "#7c5cff") { const p = toList(pts); this.ctx.fillStyle = c; this.ctx.beginPath(); p.forEach(([x, y], i) => (i ? this.ctx.lineTo(x, y) : this.ctx.moveTo(x, y))); this.ctx.closePath(); this.ctx.fill(); return this; }
}

export const ui = {
  // state and app
  state: (v) => new State(v),
  app(title, render, ...rest) {
    needDom();
    ensureCss();
    const o = opts(rest);
    if (typeof title === "function") { render = title; title = null; }
    if (title && !R.uiRoot) document.title = str(title);
    const root = document.createElement("div");
    root.className = "vu" + (o.theme === "light" ? " light" : "");
    if (o.accent) root.style.setProperty("--vu-accent", o.accent);
    if (o.background) root.style.setProperty("--vu-bg", o.background);
    hostRoot().appendChild(root);
    let el = null;
    const draw = () => {
      let v;
      try { v = flatten(render()); } catch (e) { R.err("ui: " + (e && e.message || e) + "\n"); return; }
      const node = v.length === 1 ? v[0] : h("div", { class: "vu-col" }, v);
      el = patch(root, el, node);
    };
    listeners.add(draw);
    cleanupLater(() => { listeners.delete(draw); root.remove(); });
    draw();
    return { refresh: schedule, element: root, close: () => { listeners.delete(draw); root.remove(); } };
  },
  refresh: () => schedule(),
  // layout
  column: container("vu-col"), col: container("vu-col"), row: container("vu-row"), grid: container("vu-grid"), card: container("vu-card"),
  spacer: (n = 12) => h("div", { style: { height: n + "px", width: n + "px" } }),
  divider: () => h("hr", { class: "vu-divider" }),
  // text
  title: (t, ...a) => { const o = opts(a); return h("h1", { style: o.color ? { color: o.color } : {} }, [str(val(t))]); },
  heading: (t, level = 2) => h("h" + Math.min(3, Math.max(1, level)), {}, [str(val(t))]),
  text: (t, ...a) => { const o = opts(a); return h("p", { class: o.muted ? "vu-muted" : "", style: { ...(o.size ? { fontSize: o.size + "px" } : {}), ...(o.color ? { color: o.color } : {}), ...(o.bold ? { fontWeight: 700 } : {}), ...(o.align ? { textAlign: o.align } : {}) } }, [str(val(t))]); },
  badge: (t) => h("span", { class: "vu-badge" }, [str(val(t))]),
  icon: (name, ...a) => { const o = opts(a); return h("span", { class: "vu-icon", "aria-hidden": "true", style: o.size ? { fontSize: o.size + "px" } : {} }, [name]); },
  stat: (label, value) => h("div", { class: "vu-stat" }, [h("b", {}, [str(val(value))]), h("span", {}, [str(label)])]),
  link: (t, href) => h("a", { href, target: "_blank", rel: "noopener", style: { color: "var(--vu-accent)" } }, [str(t)]),
  image: (src, ...a) => { const o = opts(a); return h("img", { class: "vu-img", src, alt: o.alt || "", style: o.width ? { width: o.width + "px" } : {} }); },
  // controls
  button(label, on_click, ...a) {
    const o = opts(a);
    if (on_click instanceof Named) { Object.assign(o, on_click.o); on_click = o.on_click; }
    return h("button", { class: "vu-btn " + (o.kind || ""), onclick: () => on_click && on_click(), disabled: !!val(o.disabled), title: o.title }, [o.icon ? h("span", { class: "vu-icon" }, [o.icon]) : null, str(val(label))]);
  },
  input(...a) {
    const o = opts(a);
    const label = a[0];
    const field = h("input", { class: "vu-input", type: o.type || "text", placeholder: o.placeholder || "", value: o.bind instanceof State ? o.bind.value : val(o.value) ?? "", oninput: bindInput(o, (t) => (o.type === "number" ? Number(t.value) : t.value)), onkeydown: (e) => { if (e.key === "Enter" && o.on_enter) o.on_enter(e.target.value); } });
    return label ? h("label", { class: "vu-label" }, [str(label), field]) : field;
  },
  textarea(...a) {
    const o = opts(a);
    const field = h("textarea", { class: "vu-textarea", rows: o.rows || 4, placeholder: o.placeholder || "", value: o.bind instanceof State ? o.bind.value : val(o.value) ?? "", oninput: bindInput(o, (t) => t.value) });
    return a[0] ? h("label", { class: "vu-label" }, [str(a[0]), field]) : field;
  },
  checkbox(label, ...a) {
    const o = opts(a);
    const st = a[0] instanceof State ? a[0] : o.bind;
    return h("label", { class: "vu-check" }, [h("input", { type: "checkbox", checked: st ? !!st.value : !!val(o.value), onchange: (e) => { if (st) st.value = e.target.checked; if (o.on_change) o.on_change(e.target.checked); } }), str(label)]);
  },
  slider(label, ...a) {
    const o = opts(a);
    const st = a[0] instanceof State ? a[0] : o.bind;
    const cur = st ? st.value : val(o.value) ?? o.min ?? 0;
    return h("label", { class: "vu-label" }, [`${str(label)}: ${str(cur)}`, h("input", { class: "vu-range", type: "range", min: o.min ?? 0, max: o.max ?? 100, step: o.step ?? 1, value: cur, oninput: (e) => { const v = Number(e.target.value); if (st) st.value = v; if (o.on_change) o.on_change(v); } })]);
  },
  select(label, options, ...a) {
    const o = opts(a);
    const st = a[0] instanceof State ? a[0] : o.bind;
    const cur = st ? st.value : val(o.value);
    const sel = h("select", { class: "vu-select", value: cur, onchange: (e) => { if (st) st.value = e.target.value; if (o.on_change) o.on_change(e.target.value); } }, toList(options).map((x) => h("option", { value: str(x), selected: str(x) === str(cur) }, [str(x)])));
    return h("label", { class: "vu-label" }, [str(label), sel]);
  },
  progress: (value, max = 100) => h("div", { class: "vu-progress", role: "progressbar", "aria-valuenow": val(value), "aria-valuemax": max }, [h("div", { style: { width: Math.max(0, Math.min(100, (val(value) / max) * 100)) + "%" } })]),
  // data
  list(items, render) { return h("ul", { class: "vu-list" }, toList(val(items)).map((x, i) => h("li", {}, flatten(render ? render(x, i) : str(x))))); },
  table(rows, ...a) {
    const o = opts(a);
    const rs = toList(val(rows));
    if (!rs.length) return h("p", { class: "vu-muted" }, ["(empty)"]);
    const cols = o.columns ? toList(o.columns) : isPlainObject(rs[0]) ? Object.keys(rs[0]) : rs[0].map((_, i) => String(i + 1));
    const cell = (r, c, i) => (isPlainObject(r) ? r[c] : r[i]);
    return h("table", { class: "vu-table" }, [h("thead", {}, [h("tr", {}, cols.map((c) => h("th", {}, [str(c)])))]), h("tbody", {}, rs.map((r) => h("tr", {}, cols.map((c, i) => h("td", {}, [str(cell(r, c, i))])))))]);
  },
  tabs(names, ...a) {
    const o = opts(a);
    const st = a[0] instanceof State ? a[0] : o.bind;
    const list = toList(names);
    const cur = st ? st.value : 0;
    return h("div", { class: "vu-tabs", role: "tablist" }, list.map((n, i) => h("button", { class: "vu-tab" + (i === cur ? " on" : ""), role: "tab", onclick: () => { if (st) st.value = i; if (o.on_change) o.on_change(i); } }, [str(n)])));
  },
  // drawing
  canvas(draw, ...a) {
    const o = opts(a);
    const id = "vu-canvas-" + (o.key || "c" + canvasCount);
    return h("canvas", { class: "vu-canvas", width: o.width || 400, height: o.height || 300, key: id, mounted: (el) => draw(new Canvas2D(el)), fresh: true });
  },
  chart(values, ...a) {
    const o = opts(a);
    const vs = toList(val(values)).map(Number), labels = o.labels ? toList(o.labels) : vs.map((_, i) => String(i + 1));
    const W = o.width || 480, H = o.height || 220, max = Math.max(...vs, 0) || 1, bw = W / Math.max(1, vs.length);
    const kind = o.kind || "bar";
    const kids = [];
    if (kind === "line") {
      const pts = vs.map((v, i) => `${i * bw + bw / 2},${H - 24 - (v / max) * (H - 40)}`).join(" ");
      kids.push(h("polyline", { points: pts, fill: "none", stroke: "var(--vu-accent)", "stroke-width": 3, xmlns: "svg" }, []));
    } else vs.forEach((v, i) => kids.push(h("rect", { x: i * bw + 6, y: H - 24 - (v / max) * (H - 40), width: Math.max(2, bw - 12), height: (v / max) * (H - 40), rx: 4, fill: "var(--vu-accent)", xmlns: "svg" }, [])));
    labels.forEach((l, i) => kids.push(h("text", { x: i * bw + bw / 2, y: H - 6, "text-anchor": "middle", fill: "var(--vu-muted)", "font-size": 12, xmlns: "svg" }, [str(l)])));
    return h("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", role: "img", "aria-label": o.title || "chart" }, kids);
  },
  element: (el) => (el && el.element ? el.element : el),
  html: (s) => { const d = document.createElement("div"); d.innerHTML = String(s); return d; },
  // feedback
  toast(msg, seconds = 2.5) {
    needDom(); ensureCss();
    const d = document.createElement("div");
    d.className = "vu-toast"; d.setAttribute("role", "status"); d.textContent = str(msg);
    document.body.appendChild(d);
    setTimeout(() => d.remove(), seconds * 1000);
  },
  every(seconds, f) { const id = setInterval(f, seconds * 1000); cleanupLater(() => clearInterval(id)); return { stop: () => clearInterval(id) }; },
};
export { State, VNode, h, patch };
