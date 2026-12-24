// Benchmarks: runs each program several times and prints the median time.
// Usage: node bench/run.mjs [path/to/other/velo.js]   (compares with another Velo build)
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
const dir = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(dir, "..", "src", "cli", "velo.js");
const other = process.argv[2];
const progs = ["fib", "loops", "lists", "nbody", "strings"];
const time = (args) => {
  const ts = [];
  for (let i = 0; i < 5; i++) {
    const r = spawnSync(process.execPath, args, { encoding: "utf8" });
    const m = /(\d+(?:\.\d+)?) ms/.exec(r.stdout);
    if (!m) throw new Error(r.stdout + r.stderr);
    ts.push(+m[1]);
  }
  return ts.sort((a, b) => a - b)[2];
};
const rows = [];
for (const p of progs) {
  const v = time([cli, "run", "--release", path.join(dir, p + ".velo")]);
  const js = time([path.join(dir, "js", p + ".js")]);
  const o = other ? time([other, "run", "--release", path.join(dir, p + ".velo")]) : null;
  rows.push({ program: p, velo_ms: v, plain_js_ms: js, ...(other ? { previous_ms: o } : {}) });
}
console.table(rows);
