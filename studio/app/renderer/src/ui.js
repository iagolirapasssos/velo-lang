// Shared window parts: menus, the quick pick (Command Palette, Go to Anything), input boxes,
// confirmation dialogs and notifications.
import { h, icon, fuzzy, highlight, $ } from "./util.js";
import { t } from "./i18n.js";
import { formatKeys } from "./commands.js";

const overlay = () => $("#overlay");

// ---------- menus ----------
let openMenu = null;
export function closeMenu() {
  if (openMenu) { openMenu.el.remove(); openMenu.onClose && openMenu.onClose(); openMenu = null; }
  document.removeEventListener("mousedown", outside, true);
  document.removeEventListener("keydown", menuKeys, true);
}
function outside(e) { if (openMenu && !openMenu.el.contains(e.target) && !(openMenu.anchor && openMenu.anchor.contains(e.target))) closeMenu(); }
function menuKeys(e) {
  if (!openMenu) return;
  const items = [...openMenu.el.querySelectorAll(".menu-item:not(.disabled)")];
  let i = items.findIndex((x) => x.classList.contains("active"));
  if (e.key === "Escape") { closeMenu(); e.preventDefault(); e.stopPropagation(); return; }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    i = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
    items.forEach((x, k) => x.classList.toggle("active", k === i));
    e.preventDefault(); e.stopPropagation(); return;
  }
  if (e.key === "Enter" && items[i]) { items[i].click(); e.preventDefault(); e.stopPropagation(); return; }
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && openMenu.onArrow) { openMenu.onArrow(e.key === "ArrowLeft" ? -1 : 1); e.preventDefault(); e.stopPropagation(); }
}

/**
 * Shows a menu at {x, y}. Items: { label, icon, keys, run, checked, disabled } or "-" for a line. A "hint" item only tells keys.
 */
export function showMenu(items, pos, opts = {}) {
  closeMenu();
  const el = h("div.menu", { role: "menu" });
  for (const it of items) {
    if (it === "-" || it.separator) { if (el.lastChild && !el.lastChild.classList.contains("menu-sep")) el.append(h("div.menu-sep")); continue; }
    if (it.hidden) continue;
    const row = h("div.menu-item" + (it.disabled || it.hint ? ".disabled" : "") + (it.hint ? ".hint" : ""), { role: "menuitem" },
      it.checked !== undefined ? h("span.check", it.checked ? icon("check", "small") : "") : it.icon ? icon(it.icon, "small") : h("span.check"),
      h("span.mlabel", it.label),
      it.keys ? h("span.mkey", it.keys) : null);
    row.addEventListener("mouseenter", () => { el.querySelectorAll(".menu-item").forEach((x) => x.classList.remove("active")); row.classList.add("active"); });
    row.addEventListener("click", () => { closeMenu(); it.run && it.run(); });
    el.append(row);
  }
  while (el.lastChild && el.lastChild.classList.contains("menu-sep")) el.lastChild.remove();
  document.body.append(el);
  const r = el.getBoundingClientRect();
  el.style.left = Math.max(4, Math.min(pos.x, innerWidth - r.width - 4)) + "px";
  el.style.top = Math.max(4, pos.y + r.height > innerHeight - 4 ? pos.y - r.height : pos.y) + "px";
  openMenu = { el, anchor: opts.anchor, onClose: opts.onClose, onArrow: opts.onArrow };
  setTimeout(() => { document.addEventListener("mousedown", outside, true); document.addEventListener("keydown", menuKeys, true); });
  return el;
}
export const isMenuOpen = () => !!openMenu;

// ---------- quick pick ----------
let qp = null;
export const quickPickOpen = () => !!qp;

/**
 * A searchable list at the top of the window.
 * items: array or function(query) returning items { label, description, detail, icon, keys, positions, data, separator }
 * options: { placeholder, value, title, onChange(query) -> items, onAccept(item, query), onActive(item), matchDescription, keep, prefix }
 * Returns a promise with the chosen item (or undefined).
 */
export function quickPick(items, opts = {}) {
  closeQuickPick();
  return new Promise((resolve) => {
    const input = h("input", { type: "text", placeholder: opts.placeholder || "", spellcheck: false, "aria-label": opts.placeholder || "Search" });
    const list = h("div.qp-list", { role: "listbox" });
    const el = h("div.quickpick", opts.title ? h("div.qp-title", opts.title) : null, h("div.qp-input", icon(opts.icon || "search"), input), list);
    let shown = [], active = 0, done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      el.remove();
      overlay().classList.remove("on");
      overlay().onclick = null;
      qp = null;
      if (opts.onHide) opts.onHide(val);
      resolve(val);
      if (opts.restoreFocus !== false && opts.restoreFocusTo) opts.restoreFocusTo();
    };
    const render = () => {
      list.textContent = "";
      const q = input.value;
      let raw = typeof items === "function" ? items(q) : items;
      if (opts.onChange) raw = opts.onChange(q) || raw;
      Promise.resolve(raw).then((rawItems) => {
        if (done || q !== input.value) return;
        let res = rawItems || [];
        if (!opts.noFilter && q && !opts.onChange && typeof items !== "function") {
          res = res.map((it) => {
            if (it.separator) return null;
            const m = fuzzy(q, it.label) || (opts.matchDescription && it.description ? fuzzy(q, it.description) : null);
            return m ? { ...it, positions: fuzzy(q, it.label) ? m.positions : [], score: m.score + (it.boost || 0) } : null;
          }).filter(Boolean).sort((a, b) => b.score - a.score);
        }
        shown = res.slice(0, 400);
        if (!shown.filter((x) => !x.separator).length) { list.append(h("div.qp-empty", opts.emptyText || t("No results"))); active = -1; return; }
        active = Math.min(Math.max(0, active), shown.length - 1);
        if (shown[active] && shown[active].separator) active = shown.findIndex((x) => !x.separator);
        shown.forEach((it, i) => {
          if (it.separator) { list.append(h("div.qp-sep", it.label)); return; }
          const row = h("div.qp-item" + (i === active ? ".active" : ""), { role: "option" },
            it.icon ? icon(it.icon, it.iconClass || "") : null,
            h("div.qp-text", h("div.qp-label", highlight(it.label, it.positions)), it.description ? h("div.qp-desc", it.description) : null),
            it.detail ? h("div.qp-detail", it.detail) : null,
            it.keys ? h("div.qp-key", ...it.keys.split(" ").map((k) => h("kbd", k))) : null);
          row.addEventListener("mousedown", (e) => { e.preventDefault(); accept(i); });
          row.addEventListener("mousemove", () => { if (active !== i) { active = i; mark(); } });
          list.append(row);
        });
        if (opts.onActive && shown[active]) opts.onActive(shown[active], input.value);
      });
    };
    const mark = () => {
      [...list.querySelectorAll(".qp-item")].forEach((r) => r.classList.remove("active"));
      const rows = [...list.children];
      const row = rows[active];
      if (row) { row.classList.add("active"); row.scrollIntoView({ block: "nearest" }); }
      if (opts.onActive && shown[active]) opts.onActive(shown[active], input.value);
    };
    const accept = (i) => {
      const it = shown[i];
      if (opts.onAccept) { const r = opts.onAccept(it, input.value); if (r === false) return; }
      finish(it ? { ...it, query: input.value } : opts.acceptEmpty ? { query: input.value } : undefined);
    };
    const move = (d) => {
      if (!shown.length) return;
      let i = active;
      for (let k = 0; k < shown.length; k++) { i = (i + d + shown.length) % shown.length; if (!shown[i].separator) break; }
      active = i;
      mark();
    };
    input.addEventListener("input", () => { active = 0; render(); });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) { move(1); e.preventDefault(); }
      else if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p" && !opts.ctrlP)) { move(-1); e.preventDefault(); }
      else if (e.key === "PageDown") { move(10); e.preventDefault(); }
      else if (e.key === "PageUp") { move(-10); e.preventDefault(); }
      else if (e.key === "Enter") { accept(active); e.preventDefault(); }
      else if (e.key === "Escape") { finish(undefined); e.preventDefault(); }
      e.stopPropagation();
    });
    input.addEventListener("blur", () => setTimeout(() => { if (!done && document.activeElement !== input && !opts.keepOnBlur) finish(undefined); }, 120));
    document.body.append(el);
    overlay().classList.add("on");
    overlay().classList.remove("dim");
    overlay().onclick = () => finish(undefined);
    qp = { finish, input, render, el };
    input.value = opts.value || "";
    input.focus();
    if (opts.selectPrefix != null) input.setSelectionRange(opts.selectPrefix, input.value.length);
    render();
  });
}
export function closeQuickPick() { if (qp) qp.finish(undefined); }
export function quickPickSetValue(v) { if (qp) { qp.input.value = v; qp.render(); } }

// ---------- input box ----------
export function inputBox(opts = {}) {
  closeQuickPick();
  return new Promise((resolve) => {
    const input = h("input.field", { type: opts.password ? "password" : "text", value: opts.value || "", placeholder: opts.placeholder || "", spellcheck: false });
    const err = h("div.error-text");
    const ok = h("button.btn.primary", { text: opts.okLabel || t("OK") });
    const cancel = h("button.btn", { text: t("Cancel") });
    const el = h("div.dialog", { role: "dialog" }, h("h3", opts.title || ""), opts.prompt ? h("p", opts.prompt) : null, input, err, h("div.buttons", cancel, ok));
    const finish = (v) => { el.remove(); overlay().classList.remove("on", "dim"); overlay().onclick = null; resolve(v); if (opts.restoreFocusTo) opts.restoreFocusTo(); };
    const submit = () => {
      const v = input.value;
      const problem = opts.validate ? opts.validate(v) : null;
      if (problem) { err.textContent = problem; input.focus(); return; }
      finish(v);
    };
    ok.onclick = submit;
    cancel.onclick = () => finish(undefined);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { submit(); e.preventDefault(); }
      if (e.key === "Escape") { finish(undefined); e.preventDefault(); }
      e.stopPropagation();
    });
    input.addEventListener("input", () => { err.textContent = opts.validate ? opts.validate(input.value) || "" : ""; });
    overlay().classList.add("on", "dim");
    overlay().onclick = () => finish(undefined);
    document.body.append(el);
    input.focus();
    if (opts.selection) input.setSelectionRange(...opts.selection); else input.select();
  });
}

// ---------- notifications ----------
const ICONS = { info: "info", warning: "warning", error: "error", success: "check_circle" };
/** Shows a message in the corner. Returns a promise with the label of the button pressed (or undefined). */
export function notify(message, opts = {}) {
  const kind = opts.kind || "info";
  return new Promise((resolve) => {
    const btns = h("div.tbtns");
    const close = h("button.tool", { title: t("Close") }, icon("close", "small"));
    const el = h("div.toast." + kind, { role: kind === "error" ? "alert" : "status" }, icon(ICONS[kind] || "info", "fill"),
      h("div.tmsg", h("div", message), opts.source ? h("div.tsrc", opts.source) : null, (opts.buttons || []).length ? btns : null), close);
    let timer;
    const done = (v) => { clearTimeout(timer); el.remove(); resolve(v); };
    for (const b of opts.buttons || []) btns.append(h("button.btn" + (b === opts.primary ? ".primary" : ""), { text: b, on: { click: () => done(b) } }));
    close.onclick = () => done(undefined);
    $("#notifications").append(el);
    const keep = opts.sticky ?? ((opts.buttons || []).length > 0 || kind === "error");
    if (!keep) timer = setTimeout(() => done(undefined), opts.timeout || 4500);
    el.addEventListener("mouseenter", () => clearTimeout(timer));
    el.addEventListener("mouseleave", () => { if (!keep) timer = setTimeout(() => done(undefined), 2500); });
  });
}

/** Native question box: returns the index of the button. */
export const ask = (message, buttons, opts = {}) => window.studio.call("dialog:message", { message, buttons, ...opts });

export { formatKeys };
