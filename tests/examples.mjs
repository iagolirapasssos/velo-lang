import os from "node:os";
// Runs every program in examples/ and fails if any of them reports an error.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cli = path.join(root, "src", "cli", "velo.js");
const env = { ...process.env, NO_COLOR: "1", VELO_LANG: "en" };
let bad = 0;
const get = (url) => new Promise((res, rej) => http.get(url, (r) => { let b = ""; r.on("data", (c) => (b += c)); r.on("end", () => res(b)); }).on("error", rej));
for (const f of fs.readdirSync(path.join(root, "examples")).filter((f) => f.endsWith(".velo")).sort()) {
  const file = path.join(root, "examples", f);
  const src = fs.readFileSync(file, "utf8");
  if (/^use (ui|g3d|dom)\b/m.test(src)) {
    const r = spawnSync(process.execPath, [cli, "check", file], { encoding: "utf8", env });
    if (r.status !== 0) { bad++; console.log("FAIL", f, r.stderr); } else console.log("ok  ", f, "(checked; runs in the browser)");
    continue;
  }
  if (f.includes("server")) {
    const p = spawn(process.execPath, [cli, "run", file], { env });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    await new Promise((r) => setTimeout(r, 1500));
    try {
      const body = await get("http://localhost:8080/todos");
      if (!body.includes("Learn Velo")) throw new Error("bad body " + body);
      console.log("ok  ", f);
    } catch (e) { bad++; console.log("FAIL", f, e.message, out); }
    p.kill();
    continue;
  }
  const inFile = path.join(root, "tests", "example-inputs", f.replace(/\.velo$/, ".in"));
  const r = spawnSync(process.execPath, [cli, "run", file], { encoding: "utf8", env, input: fs.existsSync(inFile) ? fs.readFileSync(inFile, "utf8") : "", timeout: 60000 });
  const failed = r.status !== 0 || /error|FAIL/i.test(r.stderr) || /\b[1-9]\d* failed\b/.test(r.stdout) || !r.stdout.trim();
  if (failed) { bad++; console.log("FAIL", f, "\n" + r.stdout.slice(-500) + r.stderr.slice(-800)); }
  else console.log("ok  ", f);
}
// velo bench: compares the benchmark example with the same program in other languages
{
  const others = ["primes.js", "primes.py", "primes.cpp"].map((f) => path.join(root, "examples", "benchmark", f));
  const has = (c) => spawnSync(c, ["--version"]).status === 0;
  const files = [path.join(root, "examples", "19_benchmark.velo"), others[0], ...(has("python3") ? [others[1]] : []), ...(has("g++") ? [others[2]] : [])];
  const r = spawnSync(process.execPath, [cli, "bench", "--runs", "1", ...files], { encoding: "utf8", timeout: 120000 });
  const rows = (r.stdout.match(/ ms /g) || []).length;
  if (r.status !== 0 || rows < files.length || /different first lines/.test(r.stdout)) { bad++; console.log("FAIL velo bench\n" + r.stdout + r.stderr); }
  else console.log("ok   velo bench (" + files.length + " languages)");
}
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-bench-ex-"));
  const r = spawnSync(process.execPath, [cli, "bench", "--example", "--runs", "1"], { cwd: tmp, encoding: "utf8", timeout: 120000 });
  if (r.status !== 0 || !fs.existsSync(path.join(tmp, "bench-example", "primes.velo")) || !/Velo\s+primes\.velo/.test(r.stdout)) { bad++; console.log("FAIL velo bench --example\n" + r.stdout + r.stderr); }
  else console.log("ok   velo bench --example");
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(bad ? `${bad} example(s) failed` : "all examples ran");
process.exit(bad ? 1 : 0);
