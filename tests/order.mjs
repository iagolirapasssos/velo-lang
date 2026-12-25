// Order of evaluation: random expressions where functions change variables and list items,
// compared with the same program in JavaScript (which, like Python, works left to right).
// Checked with and without types, and with --release.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";

const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "velo-order-"));
let seed = 1;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = (xs) => xs[Math.floor(rnd() * xs.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const VARS = ["x", "y", "z"], FNS = ["f", "g", "h"];

function program(typed, n) {
  const fns = FNS.map((f) => [f, pick(VARS), int(-5, 9), int(1, 4)]);
  const atom = (d) => { const c = rnd(); if (c < 0.3) return pick(VARS); if (c < 0.55) return pick(FNS) + "()"; if (c < 0.7) return String(int(0, 9)); return d <= 0 ? pick(VARS) : "(" + expr(d - 1) + ")"; };
  const expr = (d) => { let e = atom(d); for (let k = int(1, 3); k > 0; k--) e += ` ${pick(["+", "-", "*"])} ${atom(d)}`; return e; };
  const ann = typed ? ": int" : "";
  const v = [...VARS.map((x) => `var ${x}${ann} = 1`), "var xs = [1, 2, 3]", "class Box { n = 1 }", "let box = Box()"];
  const j = [...VARS.map((x) => `let ${x} = 1;`), "const xs = [1, 2, 3];", "const box = { n: 1 };", "const out = [];"];
  for (const [f, x, val, r] of fns) {
    v.push(`fn ${f}()${typed ? " -> int" : ""} {\n  ${x} = ${val}\n  xs[1] = ${val}\n  box.n = ${val}\n  return ${r}\n}`);
    j.push(`function ${f}() { ${x} = ${val}; xs[1] = ${val}; box.n = ${val}; return ${r}; }`);
  }
  for (let k = 0; k < n; k++) {
    const e = expr(2), c = rnd(), op = pick(["+=", "-=", "*="]);
    v.push(...VARS.map((x) => `${x} = 1`), "xs[1] = 2", "box.n = 1");
    j.push(VARS.map((x) => `${x} = 1;`).join(" ") + " xs[1] = 2; box.n = 1;");
    if (c < 0.5) { v.push(`print(${e})`); j.push(`out.push(${e});`); }
    else if (c < 0.7) { const x = pick(VARS); v.push(`${x} ${op} ${e}`, `print(${x})`); j.push(`${x} ${op} ${e}; out.push(${x});`); }
    else if (c < 0.85) { v.push(`xs[1] ${op} ${e}`, "print(xs[1])"); j.push(`xs[1] ${op} ${e}; out.push(xs[1]);`); }
    else { v.push(`box.n ${op} ${e}`, "print(box.n)"); j.push(`box.n ${op} ${e}; out.push(box.n);`); }
  }
  j.push('console.log(out.join("\\n"));');
  return [v.join("\n") + "\n", j.join("\n") + "\n"];
}

let checked = 0, wrong = 0;
for (const typed of [false, true]) {
  for (let s = 1; s <= 3; s++) {
    seed = s * 7919 + (typed ? 1 : 0);
    const [velo, js] = program(typed, 200);
    fs.writeFileSync(path.join(dir, "p.velo"), velo);
    fs.writeFileSync(path.join(dir, "p.js"), js);
    const want = execFileSync(process.execPath, [path.join(dir, "p.js")], { encoding: "utf8" }).trim().split("\n");
    for (const flags of [[], ["--release"]]) {
      const got = execFileSync(process.execPath, [path.join(root, "src/cli/velo.js"), "run", ...flags, path.join(dir, "p.velo")], { encoding: "utf8" }).trim().split("\n");
      for (let i = 0; i < want.length; i++) { checked++; if (got[i] !== want[i]) { wrong++; if (wrong <= 5) console.log(`  wrong (${typed ? "typed" : "untyped"} ${flags.join(" ")}): line ${i + 1} gave ${got[i]}, expected ${want[i]}`); } }
    }
  }
}
fs.rmSync(dir, { recursive: true, force: true });
if (wrong) { console.log(`order of evaluation: ${wrong} of ${checked} wrong`); process.exit(1); }
console.log(`ok   order of evaluation: ${checked} results match JavaScript`);
