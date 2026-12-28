// `velo update` and `velo upgrade`: get the newest VelloScript, the same way it was installed.
//  - from npm: npm install -g velo-lang@latest
//  - the executable: download the one of the latest release, check its SHA-256 and put it in place of this one
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import url from "node:url";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { t } from "../compiler/index.js";

const RELEASES = "https://github.com/iagolirapasssos/velo-lang/releases/latest/download/";
const NPM_LATEST = "npm install -g velo-lang@latest";

export function newer(a, b) {
  const n = (v) => String(v).split(/[.-]/).slice(0, 3).map((x) => parseInt(x, 10) || 0);
  const [x, y] = [n(a), n(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
export function assetName(platform = process.platform, arch = process.arch) {
  const sys = { linux: "linux", darwin: "macos", win32: "windows" }[platform];
  if (!sys || !["x64", "arm64"].includes(arch) || (sys === "windows" && arch !== "x64")) return null;
  return `velo-${sys}-${arch}${sys === "windows" ? ".exe" : ""}`;
}

export async function update({ version, checkOnly, say, fail, inExecutable, packageDir }) {
  if (inExecutable) return updateExecutable({ version, checkOnly, say, fail });
  if (fs.existsSync(path.join(packageDir, ".git"))) { say(t("updSource", packageDir)); say("  git pull && npm install && npm run bundle"); return 0; }
  return updateNpm({ version, checkOnly, say, fail, packageDir });
}

// ---------- npm ----------
function updateNpm({ version, checkOnly, say, fail, packageDir }) {
  const win = process.platform === "win32"; // npm is npm.cmd there, which needs a shell
  const npm = (args, opts = {}) => spawnSync("npm", args, { encoding: "utf8", shell: win, ...opts });
  const root = npm(["root", "-g"]);
  if (root.error || root.status !== 0) { fail(t("needTool", "npm")); say(`  ${NPM_LATEST}`); return 1; }
  const real = (p) => { try { return fs.realpathSync(p); } catch { return p; } };
  const globalDir = path.join(root.stdout.trim(), "velo-lang");
  if (real(globalDir) !== real(packageDir)) {
    // inside one project (npx velo), or put there by another package manager
    const inPnpm = /[\\/]\.?pnpm[\\/]/.test(packageDir) && /[\\/]global[\\/]/.test(packageDir);
    say(t("updNotGlobal", packageDir));
    say(inPnpm ? "  pnpm add -g velo-lang@latest" : "  npm install velo-lang@latest");
    return 1;
  }
  const view = npm(["view", "velo-lang", "version", "--prefer-online"]);
  const latest = (view.stdout || "").trim();
  if (view.error || view.status !== 0 || !/^\d+\.\d+\.\d+/.test(latest)) { fail(t("updNoAnswer", "npm")); if (view.stderr) fail(view.stderr.trim().split("\n")[0]); return 1; }
  if (!newer(latest, version)) { say(t("updNewest", version)); return 0; }
  say(t("updFound", latest, version));
  if (checkOnly) { say(t("updHow")); return 0; }
  const args = ["install", "-g", "velo-lang@latest"];
  let canWrite = true;
  try { fs.accessSync(path.dirname(globalDir), fs.constants.W_OK); fs.accessSync(globalDir, fs.constants.W_OK); } catch { canWrite = false; }
  let r;
  if (canWrite || win) r = npm(args, { stdio: "inherit" });
  else {
    say(t("updSudo", path.dirname(globalDir)));
    say(`  sudo ${NPM_LATEST}`);
    r = spawnSync("sudo", ["npm", ...args], { stdio: "inherit" });
  }
  if (r.error || r.status !== 0) { fail(t("updFailed", version)); say(`  ${canWrite || win ? "" : "sudo "}${NPM_LATEST}`); return 1; }
  let now = "";
  try { now = JSON.parse(fs.readFileSync(path.join(globalDir, "package.json"), "utf8")).version; } catch {}
  if (now !== latest) { fail(t("updFailed", now || version)); return 1; }
  say(t("updDone", now));
  return 0;
}

// ---------- the executable ----------
async function updateExecutable({ version, checkOnly, say, fail }) {
  const base = (process.env.VELO_UPDATE_URL || RELEASES).replace(/\/*$/, "/");
  const host = new URL(base);
  if (host.protocol !== "https:" && !["127.0.0.1", "localhost"].includes(host.hostname)) { fail(t("updHttps")); return 1; }
  const file = assetName();
  if (!file) { fail(t("updNoFile", `${process.platform} ${process.arch}`)); return 1; }
  let info;
  try {
    const res = await fetch(base + "release.json", { headers: { "cache-control": "no-cache" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    info = await res.json();
    if (!/^\d+\.\d+\.\d+$/.test(info.version)) throw new Error("release.json");
  } catch (e) { fail(t("updNoAnswer", host.hostname) + ` (${e.message})`); return 1; }
  if (!newer(info.version, version)) { say(t("updNewest", version)); return 0; }
  say(t("updFound", info.version, version));
  if (checkOnly) { say(t("updHow")); return 0; }
  const want = info.files && info.files[file];
  if (!want || !/^[0-9a-f]{64}$/.test(want.sha256)) { fail(t("updNoFile", file)); return 1; }

  const exe = fs.realpathSync(process.execPath), dir = path.dirname(exe);
  let canWrite = true;
  try { fs.accessSync(dir, fs.constants.W_OK); } catch { canWrite = false; }
  // next to the executable, so that taking its place is one step; or in a new private folder when only sudo can write there
  const tmpDir = canWrite ? dir : fs.mkdtempSync(path.join(os.tmpdir(), "velo-update-"));
  const fresh = path.join(tmpDir, `.velo-new-${process.pid}${path.extname(exe)}`);
  const clean = () => { try { fs.rmSync(fresh, { force: true }); if (!canWrite) fs.rmdirSync(tmpDir); } catch {} };
  try {
    // the files of this very version, even if another release comes out meanwhile
    const from = process.env.VELO_UPDATE_URL ? base : `https://github.com/iagolirapasssos/velo-lang/releases/download/v${info.version}/`;
    await download(from + file, fresh, want.sha256, file);
    fs.chmodSync(fresh, 0o755);
    // it has to start on this computer before it takes the place of the one that works
    const test = spawnSync(fresh, ["version"], { encoding: "utf8" });
    if (test.status !== 0 || !test.stdout.includes(info.version)) throw new Error(t("updNoStart"));
    if (!canWrite) {
      say(t("updSudo", dir));
      const r = spawnSync("sudo", ["sh", "-c", 'install -m 755 "$1" "$2.new" && mv -f "$2.new" "$2"', "sh", fresh, exe], { stdio: "inherit" });
      if (r.error || r.status !== 0) throw new Error(r.error ? r.error.message : "sudo");
    } else if (process.platform === "win32") {
      // Windows does not write over a program that is running, but lets it change its name
      const old = path.join(dir, "velo.old.exe");
      fs.rmSync(old, { force: true });
      fs.renameSync(exe, old);
      try { fs.renameSync(fresh, exe); } catch (e) { fs.renameSync(old, exe); throw e; }
    } else fs.renameSync(fresh, exe);
  } catch (e) {
    clean();
    fail(e.message);
    fail(t("updFailed", version));
    return 1;
  }
  clean();
  say(t("updDone", info.version));
  return 0;
}

async function download(from, to, sha256, name) {
  const res = await fetch(from);
  if (!res.ok || !res.body) throw new Error(`${name}: HTTP ${res.status}`);
  const total = Number(res.headers.get("content-length")) || 0;
  const hash = createHash("sha256"), fd = fs.openSync(to, "wx", 0o700);
  let got = 0, shown = -1;
  try {
    for await (const chunk of res.body) {
      hash.update(chunk);
      for (let at = 0; at < chunk.length;) at += fs.writeSync(fd, chunk, at);
      got += chunk.length;
      const pct = total ? Math.floor((got * 100) / total) : 0;
      if (process.stderr.isTTY && total && pct !== shown) { shown = pct; process.stderr.write(`\r${name}  ${String(pct).padStart(3)}%  ${(got / 1e6).toFixed(0)} / ${(total / 1e6).toFixed(0)} MB`); }
    }
  } finally { fs.closeSync(fd); if (shown >= 0) process.stderr.write("\n"); }
  if (hash.digest("hex") !== sha256) throw new Error(t("updBadFile", name));
}

// what velo update leaves behind on Windows: the old program, which could not be deleted while it was running
export function removeOld() {
  if (process.platform === "win32") try { fs.rmSync(path.join(path.dirname(process.execPath), "velo.old.exe"), { force: true }); } catch {}
}
export const packageRoot = (from) => path.resolve(path.dirname(url.fileURLToPath(from)), "..", "..");
