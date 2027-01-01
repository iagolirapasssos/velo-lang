// Makes the two reference pages of the documentation, in English, Portuguese and Spanish:
//   stdlib.md           every built-in function, method and standard module (docs/reference/en.txt, pt.txt, es.txt)
//   libs-reference.md   every name of the libraries in libs/ (docs/reference/libs.txt and the libraries' own source)
// `missing()` lists the names that have no description yet; `npm test` fails when there is one.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { VELO_LIBS } from "../src/compiler/names.js";

const listNames = (o) => new Set(Object.getOwnPropertyNames(o));
const before = { list: listNames(Array.prototype), text: listNames(String.prototype), number: listNames(Number.prototype) };
const { createRuntime } = await import("../src/runtime/runtime.js");
const rt = createRuntime();
const added = (o, had) => Object.getOwnPropertyNames(o).filter((n) => !had.has(n) && !n.startsWith("_"));

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8").replace(/\r\n/g, "\n");
export const LANGS = ["en", "pt", "es"];

const T = {
  en: {
    std: "Standard library reference", stdIntro: (n) => `VelloScript comes with ${n} standard modules. Import one with \`use name\`. The [libraries written in VelloScript](velo-libs.html) have [their own reference](libs-reference.html).`,
    module: "Module", forWhat: "What it is for", call: "How to use it", does: "What it does",
    builtins: "Built-in functions", list: "Methods of lists", text: "Methods of text", number: "Methods of numbers",
    libs: "Reference of the VelloScript libraries", library: "Library",
    libsIntro: "Every function, class and value of the [libraries written in VelloScript](velo-libs.html), which you load by name: `use physics`. In the calls, `= value` marks an argument that you can leave out. `tightbinding` has [its own pages](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).",
  },
  pt: {
    std: "Referência da biblioteca padrão", stdIntro: (n) => `A VelloScript vem com ${n} módulos padrão. Importe um com \`use name\`. As [bibliotecas escritas em VelloScript](velo-libs.html) têm [a sua própria referência](libs-reference.html).`,
    module: "Módulo", forWhat: "Para que serve", call: "Como usar", does: "O que faz",
    builtins: "Funções prontas", list: "Métodos de listas", text: "Métodos de texto", number: "Métodos de números",
    libs: "Referência das bibliotecas da VelloScript", library: "Biblioteca",
    libsIntro: "Todas as funções, classes e valores das [bibliotecas escritas em VelloScript](velo-libs.html), que você carrega pelo nome: `use physics`. Nas chamadas, `= valor` marca um argumento que pode ficar de fora. A `tightbinding` tem [as suas próprias páginas](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).",
  },
  es: {
    std: "Referencia de la biblioteca estándar", stdIntro: (n) => `VelloScript viene con ${n} módulos estándar. Importa uno con \`use name\`. Las [bibliotecas escritas en VelloScript](velo-libs.html) tienen [su propia referencia](libs-reference.html).`,
    module: "Módulo", forWhat: "Para qué sirve", call: "Cómo se usa", does: "Qué hace",
    builtins: "Funciones listas", list: "Métodos de listas", text: "Métodos de texto", number: "Métodos de números",
    libs: "Referencia de las bibliotecas de VelloScript", library: "Biblioteca",
    libsIntro: "Todas las funciones, clases y valores de las [bibliotecas escritas en VelloScript](velo-libs.html), que cargas por su nombre: `use physics`. En las llamadas, `= valor` marca un argumento que puedes omitir. `tightbinding` tiene [sus propias páginas](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).",
  },
};

// { section: { about, items: Map(name -> [other columns]) } }
function parse(file, aboutColumns) {
  const out = {};
  let cur = null;
  for (const line of read(file).split("\n")) {
    if (!line.trim() || line.startsWith("# ") || line === "#") continue;
    if (line[0] === "@") {
      const [, name, rest] = aboutColumns ? /^@(\w+)\|(.*)$/.exec(line) : /^@(\w+) (.*)$/.exec(line);
      cur = out[name] = { about: aboutColumns ? rest.split("|") : rest, items: new Map() };
      continue;
    }
    const [key, ...cols] = line.split("|");
    if (cur.items.has(key)) throw new Error(`${file}: "${key}" twice in the same section`);
    cur.items.set(key, cols);
  }
  return out;
}
const std = Object.fromEntries(LANGS.map((l) => [l, parse(`docs/reference/${l}.txt`)]));
const libs = parse("docs/reference/libs.txt", true);

// the `pub` names of a library, with the way each one is called
const ALIASES = new Set(["scipy", "qiskit", "pygame", "capacitor"]); // names from before 1.7.0
const LIB_NAMES = Object.keys(VELO_LIBS).filter((n) => !ALIASES.has(n) && n !== "tightbinding");
const LIB_ORDER = [...Object.keys(libs), ...LIB_NAMES.filter((n) => !libs[n])];
function pubNames(lib) {
  const out = new Map();
  const src = read("libs/" + VELO_LIBS[lib]);
  // `pub let f = part.f`: the way to call it is in the file of that part
  const parts = Object.fromEntries([...src.matchAll(/^use "\.\/(\w+)" as (\w+)$/gm)].map((m) => [m[2], m[1]]));
  const sigs = {};
  const from = (part) => sigs[part] ??= pubNamesOf(read(path.join("libs", path.dirname(VELO_LIBS[lib]), parts[part] + ".velo")));
  for (const [n, sig] of pubNamesOf(src)) {
    const m = src.match(new RegExp(`^pub let ${n} = (\\w+)\\.${n}$`, "m"));
    out.set(n, m && parts[m[1]] ? from(m[1]).get(n) ?? "" : sig);
  }
  return out;
}
function pubNamesOf(src) {
  const out = new Map();
  for (const line of src.split("\n")) {
    const m = line.match(/^pub (?:async )?(fn\*?|class|let|var|enum|type) ([A-Za-z_]\w*)(.*)$/);
    if (!m) continue;
    let sig = "";
    if (m[1].startsWith("fn")) {
      let d = 0, k = 0;
      for (; k < m[3].length; k++) { if (m[3][k] === "(") d++; if (m[3][k] === ")" && --d === 0) break; }
      sig = m[3].slice(0, k + 1).replace(/: (?:float|int|num|str|bool|list|map|fn|any|\[[\w\[\]]+\])\??(?=[,)= ])/g, "");
    }
    out.set(m[2], sig);
  }
  return out;
}
// names that the About of the library explains as a group, or that only hold the parts of another name
const grouped = (lib, n) => lib === "vellocv" && /^[A-Z][A-Z_0-9a-z]*$/.test(n) && /^(COLOR|INTER|BORDER|THRESH|ADAPTIVE|MORPH|RETR|CHAIN|TM|HOUGH|NORM|DIST|CC|CV|FONT|LINE|MARKER|COLORMAP|IMREAD|ROTATE|WARP|RANSAC|FILLED|HISTCMP|CONTOURS|FM|KMEANS)(_|$)/.test(n) || lib === "vellogame" && (/^[A-Z][A-Z_0-9]*$/.test(n) || /^K_\w$/.test(n) || /[a-z]Module$/.test(n));

/** The names without a description, as "file: name". */
export function missing() {
  const out = [];
  const need = (section, names) => {
    for (const l of LANGS) for (const n of names) if (!std[l][section]?.items.has(n)) out.push(`docs/reference/${l}.txt: ${n} (@${section})`);
  };
  need("builtins", Object.keys(rt.b).filter((n) => !n.startsWith("_")));
  need("list_methods", added(Array.prototype, before.list));
  need("text_methods", added(String.prototype, before.text));
  need("number_methods", added(Number.prototype, before.number));
  for (const [m, mod] of Object.entries(rt.STD)) {
    for (const l of LANGS) if (!std[l][m]) out.push(`docs/reference/${l}.txt: @${m}`);
    if (Object.keys(rt.STD).some((o) => o !== m && rt.STD[o] === mod && std.en[o]?.items.size)) continue; // another name of the same module
    need(m, Object.keys(mod).filter((n) => !n.startsWith("_") && !(m === "process" && n in rt.STD.os)));
  }
  // a name that is not in English, or that does not exist any more
  for (const l of ["pt", "es"]) for (const [s, { items }] of Object.entries(std[l])) for (const n of items.keys()) if (!std.en[s]?.items.has(n)) out.push(`docs/reference/en.txt: ${n} (@${s})`);
  for (const lib of LIB_NAMES) {
    if (!libs[lib]) { out.push(`docs/reference/libs.txt: @${lib}`); continue; }
    const names = pubNames(lib);
    for (const n of names.keys()) if (!libs[lib].items.has(n) && !grouped(lib, n)) out.push(`docs/reference/libs.txt: ${n} (@${lib})`);
    for (const [n, cols] of libs[lib].items) {
      if (!names.has(n)) out.push(`docs/reference/libs.txt: ${n} (@${lib}) does not exist in the library`);
      if (cols.length !== 3) out.push(`docs/reference/libs.txt: ${n} (@${lib}) needs the three languages`);
    }
  }
  return out;
}

const cell = (s) => s.replace(/\|/g, "\\|");
const table = (t, rows) => rows.length ? `| ${t.call} | ${t.does} |\n|---|---|\n${rows.map(([a, b]) => `| \`${cell(a)}\` | ${cell(b)} |`).join("\n")}\n\n` : "";

export function stdlibPage(l) {
  const t = T[l], d = std[l];
  const mods = Object.keys(rt.STD);
  const rows = (s) => [...std.en[s].items].map(([n, [sig]]) => [sig, d[s]?.items.get(n)?.at(-1) ?? std.en[s].items.get(n)[1]]);
  let md = `# ${t.std}\n\n${t.stdIntro(mods.length)}\n\n`;
  md += `| ${t.module} | ${t.forWhat} |\n|---|---|\n` + mods.map((m) => `| [\`${m}\`](#${m}) | ${cell(d[m]?.about ?? "")} |`).join("\n") + "\n\n";
  for (const [s, title] of [["builtins", t.builtins], ["list_methods", t.list], ["text_methods", t.text], ["number_methods", t.number]]) md += `## ${title}\n\n${d[s].about}\n\n${table(t, rows(s))}`;
  for (const m of mods) md += `## ${m}\n\n${d[m]?.about ?? ""}\n\n\`\`\`velo\nuse ${m}\n\`\`\`\n\n${std.en[m] ? table(t, rows(m)) : ""}`;
  return md.replace(/\n+$/, "\n");
}

export function libsPage(l) {
  const t = T[l], i = LANGS.indexOf(l);
  const order = LIB_ORDER.filter((n) => libs[n]);
  let md = `# ${t.libs}\n\n${t.libsIntro}\n\n| ${t.library} | ${t.forWhat} |\n|---|---|\n`;
  // the first sentence is enough in the table: the section has all of it
  md += order.map((n) => `| [\`${n}\`](#${n}) | ${cell(libs[n].about[i].split(/(?<=\.) (?=[A-ZÁÉÍÓÚÂÊÔ])/)[0])} |`).join("\n") + "\n\n";
  for (const n of order) {
    const sig = pubNames(n);
    md += `## ${n}\n\n${libs[n].about[i]}\n\n\`\`\`velo\nuse ${n}\n\`\`\`\n\n` + table(t, [...libs[n].items].map(([k, cols]) => [`${n}.${k}${sig.get(k) ?? ""}`, cols[i]]));
  }
  return md.replace(/\n+$/, "\n");
}

export const GENERATED = { stdlib: stdlibPage, "libs-reference": libsPage };
export const fileOf = (page, l) => path.join(root, "docs", l === "en" ? "" : l, page + ".md");
export function writeReference() {
  for (const [page, make] of Object.entries(GENERATED)) for (const l of LANGS) {
    fs.mkdirSync(path.dirname(fileOf(page, l)), { recursive: true });
    fs.writeFileSync(fileOf(page, l), make(l));
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { writeReference(); console.log("docs/stdlib.md and docs/libs-reference.md written in " + LANGS.join(", ")); process.exit(0); }
