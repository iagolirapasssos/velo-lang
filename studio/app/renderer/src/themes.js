// Color themes: window colors (CSS variables) and code colors (Monaco theme).
import * as monaco from "./monaco.js";
import VELO_DARK from "../../../extensions/velo-themes/themes/velo-dark.json";
import { Emitter } from "./util.js";

const themes = new Map(); // label -> theme json
export const onDidChange = new Emitter();
let current = null;

export function register(theme) {
  if (!theme || !theme.name || !theme.colors) return;
  themes.set(theme.name, theme);
}
export const list = () => [...themes.values()];
export const currentTheme = () => current;
register(VELO_DARK);

const mix = (a, b, t) => {
  const p = (hx) => [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a.slice(0, 7)), [r2, g2, b2] = p(b.slice(0, 7));
  const f = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return "#" + f(r1, r2) + f(g1, g2) + f(b1, b2);
};

export function apply(name) {
  const th = themes.get(name) || themes.get("VelloScript Dark");
  current = th;
  const c = th.colors;
  const root = document.documentElement.style;
  const vars = {
    bg: c.background, side: c.sidebar, panel: c.panel, elev: c.elevated, fg: c.foreground, muted: c.muted, border: c.border,
    accent: c.accent, accent2: c.accent2 || c.accent, "accent-fg": c.accentForeground, hover: c.hover, active: c.active, selection: c.selection,
    "tab-active": c.tabActive, "tab-inactive": c.tabInactive, status: c.statusBar, "status-fg": c.statusBarForeground, input: c.input,
    error: c.error, warning: c.warning, info: c.info, success: c.success, scrollbar: c.scrollbar,
  };
  for (const [k, v] of Object.entries(vars)) if (v) root.setProperty("--" + k, v);
  document.documentElement.dataset.theme = th.type;
  const editorColors = {
    "editor.background": c.background,
    "editor.foreground": c.foreground,
    "editor.lineHighlightBackground": c.lineHighlight || c.hover,
    "editor.lineHighlightBorder": "#00000000",
    "editor.selectionBackground": c.selection,
    "editor.inactiveSelectionBackground": c.selection.length > 7 ? c.selection.slice(0, 7) + "26" : c.selection,
    "editorCursor.foreground": c.accent2 || c.accent,
    "editorLineNumber.foreground": c.muted + "99",
    "editorLineNumber.activeForeground": c.foreground,
    "editorIndentGuide.background1": c.border,
    "editorIndentGuide.activeBackground1": c.muted + "88",
    "editorWhitespace.foreground": c.muted + "55",
    "editorGutter.background": c.background,
    "editorWidget.background": c.elevated,
    "editorWidget.border": c.border,
    "editorSuggestWidget.background": c.elevated,
    "editorSuggestWidget.border": c.border,
    "editorSuggestWidget.selectedBackground": c.active,
    "editorHoverWidget.background": c.elevated,
    "editorHoverWidget.border": c.border,
    "input.background": c.input,
    "input.border": c.border,
    "focusBorder": c.accent + "aa",
    "list.hoverBackground": c.hover,
    "list.activeSelectionBackground": c.active,
    "list.focusBackground": c.active,
    "list.highlightForeground": c.accent2 || c.accent,
    "editorError.foreground": c.error,
    "editorWarning.foreground": c.warning,
    "editorInfo.foreground": c.info,
    "minimap.background": c.background,
    "scrollbarSlider.background": c.scrollbar,
    "scrollbarSlider.hoverBackground": c.scrollbar,
    "editorBracketMatch.background": c.selection,
    "editorBracketMatch.border": c.accent + "99",
    "editor.findMatchBackground": (c.warning || "#fbbf24") + "55",
    "editor.findMatchHighlightBackground": (c.warning || "#fbbf24") + "26",
    "editor.wordHighlightBackground": c.selection,
    "editorStickyScroll.background": c.background,
    "editorStickyScrollHover.background": c.hover,
    "peekViewEditor.background": c.sidebar,
    "peekViewResult.background": c.panel,
    "editorOverviewRuler.border": "#00000000",
    "editorRuler.foreground": c.border,
    "editorBracketHighlight.foreground1": c.accent2 || c.accent,
    "editorBracketHighlight.foreground2": mix(c.accent, "#ffffff", th.type === "light" ? 0 : 0.25),
    "editorBracketHighlight.foreground3": c.warning,
    ...(th.editorColors || {}),
  };
  monaco.editor.defineTheme("velo-theme", {
    base: th.type === "light" ? "vs" : th.type === "hc" ? "hc-black" : "vs-dark",
    inherit: true,
    rules: th.tokenColors || [],
    colors: editorColors,
  });
  monaco.editor.setTheme("velo-theme");
  try { localStorage.setItem("velo-studio.lastTheme", JSON.stringify(th)); } catch {}
  onDidChange.fire(th);
}

/** Use the last theme right away at start, before extensions load, so the window does not flash. */
export function applyCached() {
  try { const th = JSON.parse(localStorage.getItem("velo-studio.lastTheme")); if (th && th.name) register(th); return th && th.name; } catch { return null; }
}
