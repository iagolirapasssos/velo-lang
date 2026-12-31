// The book that teaches programming: docs/book/<language>/NN-name.md. Portuguese is the source of the translations.
//   node scripts/book.mjs write [chapter...]   runs every program of the book and writes what it shows below it
//   node scripts/book.mjs [chapter...]         only checks (the tests do this): fails when a result changed
//
// A program is a ```velo block. Words after "velo" say how it runs:
//   velo                 runs, here and on the page; what it shows goes in the ```out block that follows
//   velo in="Ana|30"     the answers for input(), one for each question
//   velo fail            ends with an error on purpose, and the error is shown
//   velo live            the result changes each time (random, time, the network): runs on the page, no result here
//   velo app             draws on the page (ui, dom, g3d): here it only has to compile
//   velo term            only in the terminal (files, servers): runs here with the velo command, no button on the page
//   velo term live       the same, with a result that changes each time: not shown
//   velo file="a.velo"   a file of a program with several files: saved for the "term" blocks that follow it
//   velo static          a piece of code to read: not run
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const BOOK = path.join(root, "docs/book");
export const BOOK_LANGS = ["pt", "en", "es"];
export const chaptersOf = (lang) => { try { return fs.readdirSync(path.join(BOOK, lang)).filter((f) => /^\d\d-.*\.md$/.test(f)).sort().map((f) => f.slice(0, -3)); } catch { return []; } };
export const readChapter = (lang, name) => { try { return fs.readFileSync(path.join(BOOK, lang, name + ".md"), "utf8").replace(/\r\n/g, "\n"); } catch { return null; } };
/** The parts of the book: the number of the first chapter of each one, its icon (Google Material Symbols) and its name. */
export const PARTS = [
  { first: 1, icon: "flag", pt: "Primeiros passos", en: "First steps", es: "Primeros pasos" },
  { first: 7, icon: "alt_route", pt: "Decidir e repetir", en: "Decide and repeat", es: "Decidir y repetir" },
  { first: 13, icon: "function", pt: "Funções e coleções", en: "Functions and collections", es: "Funciones y colecciones" },
  { first: 22, icon: "category", pt: "Objetos e organização", en: "Objects and organization", es: "Objetos y organización" },
  { first: 29, icon: "account_tree", pt: "Algoritmos e estruturas de dados", en: "Algorithms and data structures", es: "Algoritmos y estructuras de datos" },
  { first: 37, icon: "public", pt: "Dados e mundo real", en: "Data and the real world", es: "Datos y mundo real" },
  { first: 43, icon: "sports_esports", pt: "Telas e jogos", en: "Screens and games", es: "Pantallas y juegos" },
  { first: 47, icon: "rocket_launch", pt: "Debaixo do capô", en: "Under the hood", es: "Bajo el capó" },
];
/** What comes after ```velo: { mode, answers, file } */
export function blockInfo(info) {
  const words = info.replace(/\w+="[^"]*"/g, " ").trim().split(/\s+/);
  const get = (k) => new RegExp(`${k}="([^"]*)"`).exec(info)?.[1];
  const mode = words.find((w) => ["fail", "live", "app", "term", "static"].includes(w)) ?? (get("file") ? "file" : "run");
  return { mode, answers: get("in")?.split("|") ?? [], file: get("file") };
}
const FENCE = /^```velo([^\n]*)\n([\s\S]*?)^```\n(\n```out\n([\s\S]*?)^```\n)?/gm;

if (!isMainThread) {
  // one program, in a thread of its own as on the page: nothing is left from the program before it
  const { lang, b, dir } = workerData;
  let out = "", ok = true;
  if (b.mode === "file") fs.writeFileSync(path.join(dir, b.file), b.code);
  else if (b.mode === "term") {
    fs.writeFileSync(path.join(dir, "main.velo"), b.code);
    const r = spawnSync(process.execPath, [path.join(root, "src/cli/velo.js"), "run", "main.velo"], { cwd: dir, encoding: "utf8", input: b.answers.join("\n") + "\n", timeout: 30000, env: { ...process.env, NO_COLOR: "1", VELO_LANG: lang } });
    ok = r.status === 0; out = r.stdout + r.stderr;
  } else {
    const web = await import(pathToFileURL(path.join(root, "web/assets/velo.web.js")).href);
    web.setLibSources(JSON.parse(fs.readFileSync(path.join(root, "web/assets/velo-libs.json"), "utf8")));
    if (b.mode === "app" || b.mode === "live") {
      try { web.setLang(lang); web.compile(b.code, { target: "web", file: "main.velo" }); } catch (e) { ok = false; out = web.formatError(e, b.code, false); }
    } else {
      const answers = [...b.answers];
      const r = await web.run(b.code, { lang, onOut: (s) => { out += s; }, onErr: (s) => { out += s; }, input: (p) => { if (!answers.length) throw new Error("no answer left for input()"); const a = answers.shift(); out += (p ?? "") + a + "\n"; return a; } });
      ok = r.ok === (b.mode !== "fail");
    }
  }
  parentPort.postMessage({ out, ok });
} else if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), write = args[0] === "write", only = write ? args.slice(1) : args;
  let bad = 0, programs = 0;
  const runOne = (lang, b, dir) => new Promise((done) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { lang, b, dir } });
    const end = (r) => { clearTimeout(timer); w.terminate(); done(r); };
    const timer = setTimeout(() => end({ ok: false, out: "takes more than 40 seconds" }), 40000);
    w.on("message", end);
    w.on("error", (e) => end({ ok: false, out: String(e && e.stack) }));
  });
  const one = async (lang, name) => {
    const md = readChapter(lang, name), blocks = [], results = [], dir = fs.mkdtempSync(path.join(os.tmpdir(), "velo-book-"));
    for (const m of md.matchAll(FENCE)) { const info = blockInfo(m[1]); if (info.mode !== "static") blocks.push({ ...info, code: m[2].replace(/\n$/, ""), line: md.slice(0, m.index).split("\n").length }); }
    programs += blocks.length;
    for (const b of blocks) results.push(await runOne(lang, b, dir));
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    const fail = (b, text) => { bad++; console.log(`FAIL ${lang}/${name}.md:${b.line}\n${text}\n`); };
    let n = 0;
    const next = md.replace(FENCE, (all, info, code, block) => {
      const b = blockInfo(info);
      if (b.mode === "static") return all;
      const r = results[n], mine = blocks[n++];
      if (!r.ok) { fail(mine, `${code}\n${r.out}`); return all; }
      const shown = ["app", "live", "file"].includes(b.mode) || /\blive\b/.test(info) ? "\n" : r.out.replace(/[ \t]+$/gm, "").replace(/\n*$/, "\n");
      const want = shown === "\n" ? "" : `\n\`\`\`out\n${shown}\`\`\`\n`;
      // the book shows the folders of Linux and macOS (a/b): on Windows these programs only have to run
      if (!write && want !== (block ?? "") && !(b.mode === "term" && process.platform === "win32")) fail(mine, `the result changed:\n${want}\ninstead of:\n${block ?? ""}`);
      return "```velo" + info + "\n" + code + "```\n" + want;
    });
    if (write && next !== md) fs.writeFileSync(path.join(BOOK, lang, name + ".md"), next);
  };
  const jobs = BOOK_LANGS.flatMap((l) => chaptersOf(l).filter((c) => !only.length || only.some((o) => c.startsWith(o) || o === l)).map((c) => [l, c]));
  const next = async () => { for (let j; (j = jobs.shift());) await one(...j); };
  await Promise.all(Array.from({ length: Math.max(2, Math.min(8, os.cpus().length)) }, next));
  console.log(bad ? `${bad} problems in the book` : `the book: ${programs} programs show what the text says`);
  process.exit(bad ? 1 : 0);
}
