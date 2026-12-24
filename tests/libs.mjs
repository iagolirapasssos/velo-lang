// Runs the tests of the libraries written in Velo (libs/*/*_test.velo) and checks `use <library>` by name.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "src/cli/velo.js");
const env = { ...process.env, NO_COLOR: "1", VELO_LANG: "en", VELO_HEADLESS: "1" };
let bad = 0;
for (const dir of fs.readdirSync(path.join(root, "libs"), { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const f of fs.readdirSync(path.join(root, "libs", dir.name)).filter((f) => /_(test|demo)\.velo$/.test(f))) {
    const r = spawnSync(process.execPath, [cli, "run", f], { cwd: path.join(root, "libs", dir.name), encoding: "utf8", env, timeout: 120000 });
    const ok = r.status === 0 && !/ [1-9]\d* failed/.test(r.stdout);
    if (!ok) { bad++; console.log(`FAIL libs/${dir.name}/${f}\n${r.stdout}${r.stderr}`); }
    else console.log(`ok   libs/${dir.name}/${f}${(r.stdout.match(/(\d+) passed/) || [])[0] ? " (" + r.stdout.match(/(\d+) passed/)[0] + ")" : ""}`);
  }
}
console.log(bad ? `${bad} library test file(s) failed` : "library tests passed");
process.exit(bad ? 1 : 0);
