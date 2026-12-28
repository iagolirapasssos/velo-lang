// velo convert: the converted program must do the same as the JavaScript one.
import assert from "node:assert";
import child_process from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { convertJs } from "../src/convert/js.js";
import { compile } from "../src/compiler/index.js";

const here = path.dirname(fileURLToPath(import.meta.url)), velo = path.join(here, "../src/cli/velo.js");
const run = (...args) => { const r = child_process.spawnSync(process.execPath, args, { encoding: "utf8" }); assert.equal(r.status, 0, r.stderr + r.stdout); return r.stdout; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-convert-"));
try {
  const js = path.join(here, "convert/sample.js"), out = path.join(tmp, "sample.velo");
  const shown = run(velo, "convert", js, "-o", out);
  assert.match(shown, /sample\.velo/);
  const code = fs.readFileSync(out, "utf8");
  // print() writes nil where console.log writes null and undefined, and -7 % 5 is 3 in VelloScript: the notes say so
  const norm = (s) => s.replace(/\b(null|undefined)\b/g, "nil").replace(/\bjs\b/, "velo");
  assert.equal(run(velo, "run", out), norm(run(js)));
  assert.match(shown, /% is never negative/);
  for (const c of ["# A stack.", "# full", "  get size() = self.items.length", "for i in 0..5", "fn init(max = 3, { name = ", "match x {", "fn* count(n)"]) assert.ok(code.includes(c), `missing: ${c}\n${code}`);
  assert.ok(!/\bconst\b|===|\bfunction\b/.test(code.replace(/"[^"\n]*"/g, "")), code);
  console.log("ok   a converted program does the same as the JavaScript one");

  // it never writes over a file, and a folder keeps its shape
  assert.equal(child_process.spawnSync(process.execPath, [velo, "convert", js, "-o", out]).status, 1);
  fs.mkdirSync(path.join(tmp, "app/lib"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "app/main.js"), "import two, { one as uno, Pt } from './lib/a.js';\nimport './side.css';\nconsole.log(uno(), two, new Pt(3).x);\nconst late = await import('./lib/a.js');\nconsole.log(late.one());\n");
  fs.writeFileSync(path.join(tmp, "app/lib/a.js"), "export function one() { return 1; }\nexport default 2;\nexport class Pt { constructor(x) { this.x = x; } }\n");
  run(velo, "convert", path.join(tmp, "app"));
  const main = fs.readFileSync(path.join(tmp, "app/main.velo"), "utf8");
  assert.match(main, /use "\.\/lib\/a" \{ main as two, one as uno, Pt \}\nuse js "\.\/side\.css"/);
  fs.writeFileSync(path.join(tmp, "app/main.velo"), main.replace(/use js.*\n/, ""));
  assert.equal(run(velo, "run", path.join(tmp, "app/main.velo")), "1 2 3\n1\n");
  console.log("ok   velo convert works on a folder");

  // what cannot be decided from the source is in the notes, with its line
  const { notes } = convertJs("let q = xs[i];\nif (box) go();\nif (a === b) go();\nlabel: for (const x of y) break label;\n");
  assert.deepEqual([...new Set(notes.map((n) => `${n.line} ${n.kind}`))], ["1 index", "2 truth", "3 equal", "4 label"]);
  // every name JavaScript allows gives a program that compiles
  const odd = convertJs("const $el = 1, type = 2, fn = { $x: $el, nil: type }; let self = fn.$x; self += fn.nil; const { match, or: use = 3, ...loop } = fn; addEventListener('x', () => { self = 0; });");
  compile(odd.code);
  assert.match(odd.code, /globalThis\.addEventListener/);
  console.log("ok   the notes say what to look at");
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
