// Builds the `velo` executable for every platform with Bun (cross-compiling from one machine).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createHash } from "node:crypto";
const targets = [
  ["bun-windows-x64", "velo-windows-x64.exe"],
  ["bun-linux-x64", "velo-linux-x64"],
  ["bun-linux-arm64", "velo-linux-arm64"],
  ["bun-darwin-arm64", "velo-macos-arm64"],
  ["bun-darwin-x64", "velo-macos-x64"],
];
const only = process.argv[2];
fs.mkdirSync("release", { recursive: true });
for (const [target, file] of targets) {
  if (only && !target.includes(only)) continue;
  const r = spawnSync("bun", ["build", "src/cli/velo.js", "--compile", "--minify", "--target", target, "--outfile", `release/${file}`], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status || 1);
}
// what `velo update` reads: the version and the SHA-256 of each executable
const files = {};
for (const [, file] of targets) if (fs.existsSync(`release/${file}`)) files[file] = { sha256: createHash("sha256").update(fs.readFileSync(`release/${file}`)).digest("hex") };
fs.writeFileSync("release/release.json", JSON.stringify({ version: JSON.parse(fs.readFileSync("package.json", "utf8")).version, files }, null, 2) + "\n");
// the browser file and the ready web example go in the release too
fs.copyFileSync("web/assets/velo.js", "release/velo.js");
fs.mkdirSync("release/velo-web-example", { recursive: true });
for (const f of ["index.html", "README.txt"]) fs.copyFileSync(`examples/web/${f}`, `release/velo-web-example/${f}`);
fs.copyFileSync("web/assets/velo.js", "release/velo-web-example/velo.js");
spawnSync("zip", ["-qr", "../velo-web-example.zip", "."], { cwd: "release/velo-web-example" });
fs.rmSync("release/velo-web-example", { recursive: true, force: true });
console.log("executables are in release/");
