// The documentation in three languages: docs/*.md is the source, docs/pt/ and docs/es/ are its translations.
// The first line of a translation holds a fingerprint of the English page it was made from.
//   node scripts/docs-i18n.mjs          says which translations fell behind (never fails)
//   node scripts/docs-i18n.mjs stamp    writes the fingerprints, after the translations were updated
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const TRANSLATIONS = ["pt", "es"];
// the pages, in the order of the menu
export const ORDER = ["index", "getting-started", "features", "basics", "control-flow", "functions", "collections", "classes", "pattern-matching", "errors", "async", "parallel", "memory", "modules", "circular-modules", "interop", "libraries", "python-and-cpp", "ai", "vision", "ui", "3d", "web", "css", "mobile", "games", "latex", "pdf", "server", "stdlib", "post-quantum", "velo-libs", "libs-reference", "research", "native", "benchmarks", "executables", "optimizing", "cli", "compiler", "spec", "cheatsheet", "citing"];
export const GENERATED_PAGES = ["stdlib", "libs-reference"]; // made by scripts/docs-reference.mjs in every language
const MARK = /^<!-- translated from docs\/([\w-]+)\.md, sha256 (\w+) -->\n+/;

const file = (page, lang) => path.join(root, "docs", lang === "en" ? "" : lang, page + ".md");
export const readPage = (page, lang = "en") => { try { return fs.readFileSync(file(page, lang), "utf8").replace(/\r\n/g, "\n"); } catch { return null; } };
const fingerprint = (md) => crypto.createHash("sha256").update(md).digest("hex").slice(0, 16);

/** The page in a language: `{ md, stale }`. A page without a translation comes in English, as stale. */
export function pageIn(page, lang) {
  const en = readPage(page);
  if (lang === "en") return { md: en, stale: false };
  const md = readPage(page, lang);
  if (md === null) return { md: en, stale: true, missing: true };
  if (GENERATED_PAGES.includes(page)) return { md, stale: false };
  const m = MARK.exec(md);
  return { md: md.replace(MARK, ""), stale: !m || m[2] !== fingerprint(en) };
}

// the parts that must be the same in every language: the headings' levels and the code without its comments
const BLOCK = /^( *)```(\w*)\n([\s\S]*?)^\1```$/gm;
const noComments = (code) => code.replace(/#\[[\s\S]*?\]#/g, "").split("\n").map((l) => l.replace(/(^|\s)(#|\/\/)\s.*$/, "").trimEnd()).join("\n");
const words = (code) => (code.match(/(?<![\w-])--?[a-z][\w-]*|^velo \w+/gm) ?? []).join(" ");
const shape = (md) => ({
  headings: md.replace(BLOCK, "").split("\n").filter((l) => /^#{1,6} /.test(l)).map((l) => l.match(/^#+/)[0].length).join(""),
  blocks: [...md.matchAll(BLOCK)].map((m) => ({ lang: m[2], code: m[3] })),
  rows: md.replace(BLOCK, "").split("\n").filter((l) => /^ *\|/.test(l)).length,
});
/** What is different between an English page and its translation, or [] */
export function differences(page, lang) {
  const a = shape(readPage(page)), b = shape(pageIn(page, lang).md), out = [];
  if (a.headings !== b.headings) out.push("the headings are not the same");
  if (a.rows !== b.rows) out.push(`the tables have ${b.rows} lines instead of ${a.rows}`);
  if (a.blocks.length !== b.blocks.length) return [...out, `${b.blocks.length} code blocks instead of ${a.blocks.length}`];
  a.blocks.forEach((x, i) => {
    const y = b.blocks[i];
    if (x.lang === y.lang && noComments(x.code) === noComments(y.code)) return;
    // the summary of the command line has its descriptions translated: the commands and options must be the same
    if (!x.lang && !y.lang && words(x.code) && words(x.code) === words(y.code)) return;
    out.push(`code block ${i + 1} is not the same`);
  });
  return out;
}

export const stalePages = () => TRANSLATIONS.flatMap((lang) => ORDER.filter((p) => pageIn(p, lang).stale).map((page) => ({ page, lang })));

/** One line for each translation that fell behind. On GitHub Actions they show as warnings of the run. */
export function reportStale() {
  const old = stalePages();
  for (const { page, lang } of old) {
    const text = `docs/${lang}/${page}.md fell behind: docs/${page}.md changed after it was translated`;
    console.log(process.env.GITHUB_ACTIONS ? `::warning file=docs/${lang}/${page}.md,title=Translation behind::${text}` : "note: " + text);
  }
  return old.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "stamp") {
    for (const lang of TRANSLATIONS) for (const page of ORDER) {
      const md = readPage(page, lang);
      if (md === null || GENERATED_PAGES.includes(page)) continue;
      const next = `<!-- translated from docs/${page}.md, sha256 ${fingerprint(readPage(page))} -->\n\n${md.replace(MARK, "")}`;
      if (next !== md) { fs.writeFileSync(file(page, lang), next); console.log(`docs/${lang}/${page}.md`); }
    }
  } else if (!reportStale()) console.log("every page of the documentation is up to date in " + ["en", ...TRANSLATIONS].join(", "));
}
