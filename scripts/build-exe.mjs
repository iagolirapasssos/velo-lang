// Builds the `velo` executable for every platform with Bun (cross-compiling from one machine).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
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
console.log("executables are in release/");
