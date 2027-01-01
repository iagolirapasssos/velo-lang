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
  if (/^use (ui|g3d|dom)\b/m.test(src) || (/^use (vellogame|pygame)\b/m.test(src) && /run_loop\s*\(/.test(src))) {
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
      const body = await get("http://127.0.0.1:8080/todos");
      if (!body.includes("Learn VelloScript")) throw new Error("bad body " + body);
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
// the guide of computer vision shows the same program
{
  const text = (...f) => fs.readFileSync(path.join(root, ...f), "utf8").replace(/\r\n/g, "\n").trimEnd(), p = text("examples", "28_computer_vision.velo");
  for (const l of ["", "pt", "es"]) if (!text("docs", l, "vision.md").includes("\n" + p + "\n```")) { bad++; console.log("FAIL", "28_computer_vision.velo is not the same in docs/vision.md", l); }
}
// Python and C++ together: the guide shows these same files, and they run where their libraries are installed
{
  const dir = path.join(root, "examples", "python-cpp"), text = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n").trimEnd();
  const pages = ["", "pt", "es"].map((l) => text(path.join(root, "docs", l, "python-and-cpp.md")));
  const files = [path.join(root, "examples", "27_python_and_cpp.velo"), ...fs.readdirSync(dir).map((f) => path.join(dir, f))];
  for (const f of files) if (pages.some((p) => !p.includes("\n" + text(f) + "\n```"))) { bad++; console.log("FAIL", path.basename(f), "is not the same in docs/python-and-cpp.md"); }
  const has = (c, a, input) => spawnSync(c, a, { input }).status === 0;
  const needs = { "spring.velo": ["numpy", "matplotlib"], "image.velo": ["numpy", "matplotlib"], "sensors.velo": ["pandas"] };
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-python-cpp-"));
  for (const [f, libs] of Object.entries(needs)) {
    if (!has("g++", ["--version"]) || !has("python3", ["-c", "import " + libs.join(", ")]) || (f === "sensors.velo" && !has("g++", ["-E", "-x", "c++", "-"], "#include <sqlite3.h>\n"))) { console.log("skip", f, "(a library is not installed)"); continue; }
    const r = spawnSync(process.execPath, [cli, "run", path.join(dir, f)], { cwd: tmp, encoding: "utf8", env: { ...env, ...(f === "sensors.velo" ? { VELO_CXXFLAGS: "-lsqlite3" } : {}) }, timeout: 120000 });
    const right = { "spring.velo": /found: 2\.01\d Hz/, "image.velo": /^50 million points[\s\S]*after 0\.0\d/, "sensors.velo": /(.*hottest at 1[456]:00\n){3}/ }[f];
    if (r.status !== 0 || !right.test(r.stdout)) { bad++; console.log("FAIL", f, "\n" + r.stdout + r.stderr); } else console.log("ok  ", f);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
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
  if (r.status !== 0 || !fs.existsSync(path.join(tmp, "bench-example", "primes.velo")) || !/VelloScript\s+primes\.velo/.test(r.stdout)) { bad++; console.log("FAIL velo bench --example\n" + r.stdout + r.stderr); }
  else console.log("ok   velo bench --example");
  fs.rmSync(tmp, { recursive: true, force: true });
}
// parallel on many computers: two `velo worker` servers on this computer
{
  const token = "test-token-" + Math.random().toString(36).slice(2);
  const servers = [7391, 7392].map((port) => spawn(process.execPath, [cli, "worker", "--host", "127.0.0.1", "--port", String(port), "--token", token, "--workers", "2"], { stdio: ["ignore", "pipe", "pipe"] }));
  await Promise.all(servers.map((p) => new Promise((ok) => { p.stdout.on("data", (d) => /ready/.test(d) && ok()); setTimeout(ok, 15000); })));
  const r = spawnSync(process.execPath, [cli, "run", path.join(root, "examples", "21_ising_cluster.velo"), token, "127.0.0.1:7391", "127.0.0.1:7392"], { encoding: "utf8", timeout: 120000 });
  const wrong = spawnSync(process.execPath, [cli, "run", path.join(root, "examples", "21_ising_cluster.velo"), "not-the-token-x", "127.0.0.1:7391"], { encoding: "utf8", timeout: 60000 });
  for (const p of servers) p.kill();
  if (r.status !== 0 || !/Cluster\(/.test(r.stdout) || (r.stdout.match(/T = /g) || []).length !== 16) { bad++; console.log("FAIL velo worker + parallel.cluster\n" + r.stdout + r.stderr); }
  else if (wrong.status === 0 || !/token/.test(wrong.stderr + wrong.stdout)) { bad++; console.log("FAIL velo worker accepted a wrong token\n" + wrong.stdout + wrong.stderr); }
  else console.log("ok   velo worker + parallel.cluster (2 servers, wrong token refused)");
}
// parallel inside an executable
if (spawnSync("bun", ["--version"]).status === 0) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-par-exe-"));
  fs.copyFileSync(path.join(root, "tests", "cases", "parallel.velo"), path.join(tmp, "par.velo"));
  fs.cpSync(path.join(root, "tests", "cases", "lib"), path.join(tmp, "lib"), { recursive: true });
  fs.copyFileSync(path.join(root, "tests", "cases", "velo_libs.velo"), path.join(tmp, "libs.velo"));
  const b = spawnSync(process.execPath, [cli, "build", "--exe", "par.velo"], { cwd: tmp, encoding: "utf8", timeout: 180000 });
  const exe = path.join(tmp, "dist", process.platform === "win32" ? "par.exe" : "par");
  const r = b.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 60000 }) : b;
  const want = fs.readFileSync(path.join(root, "tests", "cases", "parallel.out"), "utf8").replace(/\r/g, "");
  if (r.status !== 0 || r.stdout.replace(/\r/g, "") !== want) { bad++; console.log("FAIL parallel in an executable\n" + r.stdout + r.stderr); }
  else console.log("ok   parallel in an executable");
  // libraries written in Velo, inside an executable (the velo-libs folder is removed to prove it)
  const b2 = spawnSync(process.execPath, [cli, "build", "--exe", "libs.velo"], { cwd: tmp, encoding: "utf8", timeout: 180000 });
  fs.rmSync(path.join(tmp, "dist", "velo-libs"), { recursive: true, force: true });
  const r2 = b2.status === 0 ? spawnSync(path.join(tmp, "dist", process.platform === "win32" ? "libs.exe" : "libs"), [], { encoding: "utf8", timeout: 60000 }) : b2;
  const want2 = fs.readFileSync(path.join(root, "tests", "cases", "velo_libs.out"), "utf8").replace(/\r/g, "");
  if (r2.status !== 0 || r2.stdout.replace(/\r/g, "") !== want2) { bad++; console.log("FAIL Velo libraries in an executable\n" + r2.stdout + r2.stderr); }
  else console.log("ok   Velo libraries in an executable");
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(bad ? `${bad} example(s) failed` : "all examples ran");
process.exit(bad ? 1 : 0);
