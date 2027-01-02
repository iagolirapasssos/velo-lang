// The documentation: every ```velo example compiles, everything has a description, and the translations say the same as the English pages.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { compile, formatError } from "../src/compiler/index.js";
import { missing, GENERATED, LANGS } from "../scripts/docs-reference.mjs";
import { ORDER, TRANSLATIONS, GENERATED_PAGES, differences, pageIn, readPage, reportStale } from "../scripts/docs-i18n.mjs";

const docs = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");
let bad = 0;
const fail = (text) => { bad++; console.log("FAIL " + text); };

// Each example must compile on its own, exactly as the "Try it" button runs it: no hidden names.
for (const lang of LANGS) {
  const dir = lang === "en" ? docs : path.join(docs, lang);
  let n = 0, wrong = 0;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const md = fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
    for (const m of md.matchAll(/```velo\n([\s\S]*?)```/g)) {
      n++;
      try { compile(m[1], { file: f }); }
      catch (e) { wrong++; fail(`${lang} ${f}\n${formatError(e, m[1])}`); }
    }
  }
  console.log(`${n - wrong}/${n} doc examples compile (${lang})`);
}

// the complete page of docs/web.md is the one that the site opens, and its program compiles
{
  const page = fs.readFileSync(path.join(docs, "../examples/web/document-reader.html"), "utf8").replace(/\r\n/g, "\n");
  if (!fs.readFileSync(path.join(docs, "web.md"), "utf8").replace(/\r\n/g, "\n").includes("```html\n" + page + "```\n")) fail("docs/web.md and examples/web/document-reader.html are not the same");
  for (const f of ["document-reader.html", "games/index.html"]) {
    const code = /<script type="text\/velo"[^>]*>\r?\n([\s\S]*?)<\/script>/.exec(fs.readFileSync(path.join(docs, "../examples/web", f), "utf8"))[1];
    try { const { warnings } = compile(code, { target: "web" }); if (warnings.length) fail(`examples/web/${f}: ${warnings[0].message}`); }
    catch (e) { fail(`examples/web/${f}: ${e.message}`); }
  }
}

// every page of the folder is in the menu, and the other way round
for (const f of fs.readdirSync(docs).filter((f) => f.endsWith(".md"))) if (!ORDER.includes(f.slice(0, -3))) fail(`docs/${f} is not in ORDER (scripts/docs-i18n.mjs)`);
for (const p of ORDER) if (readPage(p) === null) fail(`docs/${p}.md does not exist`);

// every function, method and module has a description in the three languages
for (const m of missing()) fail(`no description: ${m}`);
for (const [page, make] of Object.entries(GENERATED)) for (const lang of LANGS) {
  if (readPage(page, lang) !== make(lang)) fail(`docs/${lang === "en" ? "" : lang + "/"}${page}.md is old: run node scripts/docs-reference.mjs`);
}

// the translations have the same headings, tables and code; one that fell behind only gives a warning
let same = 0;
for (const lang of TRANSLATIONS) for (const page of ORDER) {
  if (pageIn(page, lang).stale || GENERATED_PAGES.includes(page)) continue;
  const d = differences(page, lang);
  if (d.length) fail(`docs/${lang}/${page}.md: ${d.join("; ")}`); else same++;
}
console.log(`${same} translated pages match the English ones`);

// The citations. Each version has its own DOI, and Zenodo gives it only after the release: until then the pages go on citing
// the version before, with the DOI that belongs to it. The version and the DOI are always the same in every page.
{
  const { version, author } = JSON.parse(fs.readFileSync(path.join(docs, "..", "package.json"), "utf8"));
  const read = (f) => fs.readFileSync(path.join(docs, "..", f), "utf8");
  const cff = read("CITATION.cff"), cffDoi = /value: (10\.\S+)/.exec(cff)?.[1];
  if (/^version: (.+)$/m.exec(cff)?.[1] !== version) fail(`CITATION.cff should have the version ${version}: Zenodo copies it`);
  const year = /\((\d{4})\)\. \*VelloScript\*/.exec(read("README.md"))?.[1], seen = new Set(), dois = new Set();
  for (const f of ["README.md", "docs/citing.md", "docs/pt/citing.md", "docs/es/citing.md"]) {
    const text = read(f);
    const versions = f === "README.md" ? [...text.matchAll(/\(Version (\d+\.\d+\.\d+)\)/g)].map((m) => m[1]) : text.match(/\d+\.\d+\.\d+/g) ?? [];
    const found = [...text.matchAll(/10\.5281\/zenodo\.\d+/g)].map((m) => m[0]);
    if (!versions.length || !found.length) fail(`${f}: the citation should have a version and a DOI`);
    versions.forEach((x) => seen.add(x)); found.forEach((x) => dois.add(x));
    if (!year || !text.includes(year)) fail(`${f}: the citation should have the year ${year}`);
    if (f.startsWith("docs/") && !text.includes(author)) fail(`${f}: the author should be ${author}`);
  }
  if (seen.size !== 1 || dois.size !== 1) fail(`the citations should have one version and one DOI: ${[...seen, ...dois].join(", ")}`);
  if (cffDoi && (!dois.has(cffDoi) || !seen.has(version))) fail("the DOI of CITATION.cff should be the one of the pages, for the same version");
}
reportStale();
process.exit(bad ? 1 : 0);
