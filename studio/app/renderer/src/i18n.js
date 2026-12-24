// Interface languages. Texts are written in English in the code; this file has the
// Portuguese and Spanish versions: "English text": ["Português", "Español"].
// Write {0}, {1} for values. tests/unit.mjs checks that every t("...") text is here.
import DICT from "./i18n-dict.js";

export const LANGS = ["en", "pt", "es"];
export const LANG_NAMES = { en: "English", pt: "Português", es: "Español" };
let lang = "en";

export function detectLang(locale) {
  const l = String(locale || navigator.language || "en").toLowerCase();
  if (l.startsWith("pt")) return "pt";
  if (l.startsWith("es")) return "es";
  return "en";
}
export function setLang(l) {
  lang = LANGS.includes(l) ? l : "en";
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  return lang;
}
export const getLang = () => lang;

export function t(text, ...args) {
  let s = text;
  if (lang !== "en") {
    const e = DICT[text];
    if (e) s = e[lang === "pt" ? 0 : 1] || text;
  }
  return args.length ? s.replace(/\{(\d+)\}/g, (_, i) => (args[i] !== undefined ? args[i] : "")) : s;
}
