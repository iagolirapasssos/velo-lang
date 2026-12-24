// Runs every tests/cases/*.velo file and compares its output with the .out file next to it.
// Use `node tests/run.mjs --update` to write new expected output.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "cases");
const cli = path.join(dir, "..", "..", "src", "cli", "velo.js");
const update = process.argv.includes("--update");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
let pass = 0, fail = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".velo")).sort()) {
  if (only.length && !only.some((o) => f.includes(o))) continue;
  const file = path.join(dir, f);
  const stdinFile = file.replace(/\.velo$/, ".in");
  const r = spawnSync(process.execPath, [cli, "run", file], { encoding: "utf8", input: fs.existsSync(stdinFile) ? fs.readFileSync(stdinFile, "utf8") : "", env: { ...process.env, NO_COLOR: "1", VELO_LANG: "en" } });
  const got = (r.stdout + (r.stderr ? "[stderr]\n" + r.stderr : "")).replace(/\r/g, "");
  const expFile = file.replace(/\.velo$/, ".out");
  if (update || !fs.existsSync(expFile)) { fs.writeFileSync(expFile, got); console.log("wrote", f); continue; }
  const exp = fs.readFileSync(expFile, "utf8").replace(/\r/g, "");
  if (got === exp) { pass++; console.log("ok  ", f); }
  else { fail++; console.log("FAIL", f); console.log("--- expected\n" + exp + "--- got\n" + got); }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
