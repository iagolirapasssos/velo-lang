// dom: use the web page from Velo, so pages can be written in Velo instead of JavaScript.
import { R, str, toList, Named, isPlainObject } from "../core.js";
import { cleanupLater } from "./ui.js";
// Links and sources with javascript: or vbscript: would run code when clicked or loaded: refuse them
const URL_ATTRS = /^(href|src|action|formaction|xlink:href|poster|data)$/i;
// browsers ignore spaces and control characters inside the scheme, so they are removed before the check
const unsafeUrl = (v) => /^(javascript|vbscript):|^data:text\/html/i.test(String(v).replace(/[\u0000-\u0020]/g, ""));
export function safeAttr(k, v) {
  if (URL_ATTRS.test(k) && unsafeUrl(v)) throw new Error(`Blocked unsafe URL in ${k}: use http(s), mailto or a relative address`);
  return v;
}

const need = () => { if (typeof document === "undefined") throw new Error("dom works in a web page (velo.js, the playground or velo run with a page)"); };
const root = () => R.uiRoot || document.body;
const el = (x) => { need(); return typeof x === "string" ? (R.uiRoot && R.uiRoot.querySelector(x)) || document.querySelector(x) : x; };

export const dom = {
  get: (sel) => el(sel),
  all: (sel) => { need(); return [...(R.uiRoot || document).querySelectorAll(sel)]; },
  body: () => { need(); return root(); },
  create(tag, ...a) {
    need();
    const o = a.length && a[a.length - 1] instanceof Named ? a.pop().o : {};
    let props = isPlainObject(a[0]) ? a.shift() : {};
    props = { ...props, ...o };
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "text") node.textContent = str(v);
      else if (k === "class") node.className = v;
      else if (k === "style" && isPlainObject(v)) Object.assign(node.style, v);
      else if (k.startsWith("on_") || k.startsWith("on")) node.addEventListener(k.replace(/^on_?/, ""), v);
      else node.setAttribute(k, safeAttr(k, v === true ? "" : str(v)));
    }
    for (const c of a.flat()) if (c !== null && c !== undefined) node.append(c instanceof Node ? c : document.createTextNode(str(c)));
    return node;
  },
  add(parent, ...children) { const p = el(parent) || root(); for (const c of children.flat()) p.append(c instanceof Node ? c : document.createTextNode(str(c))); return p; },
  mount(...children) { return dom.add(root(), ...children); },
  remove: (x) => { const n = el(x); if (n) n.remove(); },
  text(x, s) { const n = el(x); if (s === undefined) return n.textContent; n.textContent = str(s); return n; },
  // dom.html puts raw HTML in the page: never pass it text that a user typed (use dom.text, or dom.safe_html)
  html(x, s) { const n = el(x); if (s === undefined) return n.innerHTML; n.innerHTML = String(s); return n; },
  // HTML without scripts, event handlers (onclick=...) or javascript: links
  safe_html(x, s) {
    const n = el(x);
    const t = document.createElement("template");
    t.innerHTML = String(s);
    for (const bad of t.content.querySelectorAll("script, iframe, object, embed, link, meta, style, base, form")) bad.remove();
    for (const e of t.content.querySelectorAll("*")) for (const a of [...e.attributes]) {
      if (/^on/i.test(a.name) || (URL_ATTRS.test(a.name) && unsafeUrl(a.value))) e.removeAttribute(a.name);
    }
    n.replaceChildren(t.content);
    return n;
  },
  value(x, v) { const n = el(x); if (v === undefined) return n.value; n.value = v; return n; },
  attr(x, k, v) { const n = el(x); if (v === undefined) return n.getAttribute(k); n.setAttribute(k, safeAttr(k, str(v))); return n; },
  css(x, styles) { const n = el(x); Object.assign(n.style, styles); return n; },
  add_class: (x, c) => el(x).classList.add(c),
  remove_class: (x, c) => el(x).classList.remove(c),
  toggle_class: (x, c) => el(x).classList.toggle(c),
  on(x, ev, f) { const n = x === "window" ? window : x === "document" ? document : el(x); const h = (e) => f(e); n.addEventListener(ev, h); cleanupLater(() => n.removeEventListener(ev, h)); return n; },
  ready(f) { need(); if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => f()); else f(); },
  style(css) { need(); const s = document.createElement("style"); s.textContent = String(css); document.head.appendChild(s); return s; },
  title(t) { need(); if (t === undefined) return document.title; document.title = str(t); },
  every(seconds, f) { const id = setInterval(f, seconds * 1000); cleanupLater(() => clearInterval(id)); return { stop: () => clearInterval(id) }; },
  frame(f) { let on = true, last = performance.now(); const t = (now) => { if (!on) return; f((now - last) / 1000); last = now; requestAnimationFrame(t); }; requestAnimationFrame(t); cleanupLater(() => (on = false)); return { stop: () => (on = false) }; },
  url: () => (typeof location !== "undefined" ? location.href : ""),
};
