// The Extensions view: installed extensions, turning them on and off, installing and creating new ones.
import { h, icon, call, markdown, fuzzy } from "../util.js";
import { t } from "../i18n.js";
import * as ext from "../ext/host.js";
import * as editors from "../editors.js";
import * as cmd from "../commands.js";

let el, listEl, filter;

export function create() {
  filter = h("input.field", { placeholder: t("Filter extensions"), spellcheck: false });
  listEl = h("div");
  el = h("div.view", { dataset: { view: "extensions" } },
    h("div.view-title", h("span.grow", t("Extensions")),
      h("button.tool", { title: t("Create a New Extension…"), on: { click: () => cmd.execute("extensions.create") } }, icon("add_box", "small")),
      h("button.tool", { title: t("Install from File…"), on: { click: () => cmd.execute("extensions.installFromFile") } }, icon("upload_file", "small")),
      h("button.tool", { title: t("Open Extensions Folder"), on: { click: () => cmd.execute("extensions.openFolder") } }, icon("folder_open", "small")),
      h("button.tool", { title: t("Reload Extensions"), on: { click: () => cmd.execute("extensions.reload") } }, icon("refresh", "small"))),
    h("div.search-form", filter),
    h("div.view-body", listEl));
  filter.addEventListener("input", render);
  ext.onDidChange.on(render);
  return el;
}

function render() {
  if (!listEl) return;
  listEl.textContent = "";
  const q = filter.value.trim();
  const items = ext.extensions().filter((x) => !q || fuzzy(q, (x.manifest ? (x.manifest.displayName || "") + " " + x.manifest.description : x.id) || ""));
  const groups = [[t("Installed"), items.filter((x) => !x.builtin)], [t("Built-in"), items.filter((x) => x.builtin)]];
  for (const [title, arr] of groups) {
    listEl.append(h("div.section-head", h("span.grow", title), h("span", String(arr.length))));
    if (!arr.length && title === t("Installed")) listEl.append(h("div.empty", t("No extensions installed yet. Create one with the + button, or install a .zip file."), h("button.btn", { on: { click: () => cmd.execute("help.extensionApi") } }, icon("menu_book"), t("Extension API"))));
    for (const x of arr) listEl.append(card(x));
  }
}

function card(x) {
  const m = x.manifest || {};
  const sw = h("button.switch" + (x.enabled ? ".on" : ""), { title: x.enabled ? t("Turn Off") : t("Turn On"), "aria-pressed": String(!!x.enabled) });
  sw.onclick = (e) => { e.stopPropagation(); ext.setEnabled(x.id, !x.enabled); };
  const el = h("div.ext-card" + (x.enabled ? "" : ".off"),
    h("div.ext-icon", icon(m.icon && /^[a-z_]+$/.test(m.icon) ? m.icon : "extension", "fill")),
    h("div.meta",
      h("div.name", m.displayName || m.name || x.id, m.version ? h("span.ver", "v" + m.version) : null, x.builtin ? h("span.tag", t("built-in")) : null),
      h("div.descr", m.description || ""),
      x.error ? h("div.err", x.error) : x.activationError ? h("div.err", t("Failed to start. See Output > Extensions.")) : null),
    x.error ? null : sw);
  el.onclick = () => openDetails(x);
  return el;
}

export function openDetails(x) {
  const m = x.manifest || {};
  editors.openHtml("ext:" + x.id, m.displayName || x.id, (host) => {
    const actions = h("div.actions",
      x.error ? null : h("button.btn" + (x.enabled ? "" : ".primary"), { on: { click: () => ext.setEnabled(x.id, !x.enabled).then(() => openDetails(ext.extensions().find((e) => e.id === x.id) || x)) } }, icon(x.enabled ? "toggle_off" : "toggle_on"), x.enabled ? t("Turn Off") : t("Turn On")),
      x.builtin ? null : h("button.btn.danger", { on: { click: () => ext.uninstall(x.id) } }, icon("delete"), t("Remove")),
      h("button.btn", { on: { click: () => call("app:show-in-folder", x.dir) } }, icon("folder_open"), t("Show Files")),
      m.repository ? h("button.btn", { on: { click: () => call("app:open-external", typeof m.repository === "string" ? m.repository : m.repository.url) } }, icon("open_in_new"), t("Source")) : null);
    const contrib = ext.describeContributions(m);
    host.append(h("div.page.ext-page",
      h("div.head", h("div.ext-icon", icon(m.icon && /^[a-z_]+$/.test(m.icon) ? m.icon : "extension", "fill")),
        h("div", h("h1", m.displayName || x.id), h("div.lead", `${x.id}  ·  v${m.version || "?"}${m.author ? "  ·  " + (m.author.name || m.author) : ""}`), h("div", m.description || ""), actions)),
      x.error ? h("p", { style: { color: "var(--error)" } }, x.error) : null,
      x.activationError ? h("pre", { style: { color: "var(--error)", whiteSpace: "pre-wrap" } }, x.activationError) : null,
      contrib.length ? h("h2", t("What it adds")) : null,
      contrib.length ? h("div.contrib-table", ...contrib.flatMap(([k, v]) => [h("div.k", k), h("div", v)])) : null,
      x.readme ? h("h2", t("Read me")) : null,
      x.readme ? h("div.md", { html: markdown(x.readme) }) : null));
  }, { icon: "extension", rerender: true });
}
