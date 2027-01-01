// The programs of docs/benchmarks.md: C++, JavaScript, VelloScript, and VelloScript with @native.
//   node bench/native/run.mjs [processes] [program ...]
// Each program gives the best of 3 runs inside one process. This starts each one several times, in turns, and shows the
// middle time, and how far apart the times were. It also says when two versions do not give the same result.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";

const here = path.dirname(url.fileURLToPath(import.meta.url)), velo = path.join(here, "../../src/cli/velo.js");
const times = Number(process.argv[2]) || 5, asked = process.argv.slice(3);
const programs = fs.readdirSync(here).filter((f) => f.endsWith(".velo")).map((f) => f.slice(0, -5)).filter((f) => !asked.length || asked.includes(f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-native-"));
const run = (cmd, args, env = {}) => execFileSync(cmd, args, { encoding: "utf8", env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "inherit"] }).trim().split(/\s+/);
const cxx = ["g++", "clang++"].find((c) => { try { execFileSync(c, ["--version"], { stdio: "ignore" }); return true; } catch { return false; } });
const FAST = ["-O3", "-march=native", "-ffast-math"];
const middle = (xs) => xs.slice().sort((a, b) => a - b)[xs.length >> 1];
const all = {};
for (const p of programs) {
  // the ordinary version is the same file without the @native lines
  const plain = path.join(tmp, p + ".velo");
  fs.writeFileSync(plain, fs.readFileSync(path.join(here, p + ".velo"), "utf8").replace(/^@native.*\n/gm, ""));
  const kinds = { JavaScript: ["node", [path.join(here, p + ".mjs")]], VelloScript: ["node", [velo, "run", plain]], "@native": ["node", [velo, "run", path.join(here, p + ".velo")], { VELO_NATIVE: "must" }] };
  if (cxx) for (const [name, flags] of [["C++ -O2", ["-O2"]], ["C++ fast", FAST]]) {
    const exe = path.join(tmp, p + flags.length);
    execFileSync(cxx, [...flags, "-o", exe, path.join(here, p + ".cpp")]);
    kinds[name] = [exe, []];
  }
  const got = {}, results = {};
  for (let i = 0; i < times; i++) for (const [name, k] of Object.entries(kinds)) { const [ms, out] = run(...k); (got[name] ||= []).push(Number(ms)); results[name] = Number(out); }
  const right = results.JavaScript;
  for (const [name, out] of Object.entries(results)) if (Math.abs(out - right) > 1e-9 * Math.max(1, Math.abs(right)) && name !== "C++ fast") console.log(`${p}: ${name} gives ${out}, and JavaScript gives ${right}`);
  all[p] = Object.fromEntries(Object.entries(got).map(([name, xs]) => [name, { ms: middle(xs), low: Math.min(...xs), high: Math.max(...xs) }]));
  console.log(p.padEnd(12) + Object.entries(all[p]).map(([name, r]) => `${name} ${r.ms.toFixed(0)} (${r.low.toFixed(0)} to ${r.high.toFixed(0)})`).join("   "));
}
if (cxx) for (const name of ["JavaScript", "VelloScript", "@native"]) {
  const ratio = Math.exp(Object.values(all).reduce((s, r) => s + Math.log(r[name].ms / r["C++ -O2"].ms), 0) / programs.length);
  console.log(`${name}: ${ratio.toFixed(2)} times the time of C++ -O2, on average (geometric mean)`);
}
fs.writeFileSync(path.join(tmp, "results.json"), JSON.stringify(all, null, 1));
console.log(path.join(tmp, "results.json"));
