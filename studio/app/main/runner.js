// Runs VelloScript commands (run, check, emit, build, test, ...) and streams their output to the window.
// By default it uses the VelloScript compiler bundled with the editor, run by Electron's own Node.js,
// so nothing else has to be installed. The setting "velo.executable" can point to another velo.
"use strict";
const { spawn } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

const procs = new Map(); // id -> { child, wc }
let seq = 0;

function veloVersion(veloDir) {
  try {
    const src = fs.readFileSync(path.join(veloDir, "src", "compiler", "index.js"), "utf8");
    return (/VERSION = "([^"]+)"/.exec(src) || [])[1] || null;
  } catch { return null; }
}

function commandFor(veloDir, executable, args) {
  if (executable) return { cmd: executable, args, env: {} };
  return {
    cmd: process.execPath,
    args: [path.join(veloDir, "src", "cli", "velo.js"), ...args],
    env: { ELECTRON_RUN_AS_NODE: "1" },
  };
}

function register(handle, { veloDir, send }) {
  handle("run:start", (e, opts) => {
    const id = ++seq;
    const wc = e.sender;
    const { cmd, args, env } = opts.raw
      ? { cmd: opts.raw.cmd, args: opts.raw.args || [], env: {} }
      : commandFor(veloDir, opts.executable, opts.args || []);
    const child = spawn(cmd, args, {
      cwd: opts.cwd || process.cwd(),
      env: { ...process.env, ...env, VELO_LANG: opts.lang || process.env.VELO_LANG || "en", VELO_NO_OPEN: "1", ...(opts.env || {}) },
      windowsHide: true,
      shell: !!(opts.raw && opts.raw.shell),
    });
    procs.set(id, { child, wc });
    const t0 = Date.now();
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (d) => send(wc, "run:data", { id, stream: "out", text: d }));
    child.stderr.on("data", (d) => send(wc, "run:data", { id, stream: "err", text: d }));
    child.on("error", (err) => {
      send(wc, "run:data", { id, stream: "err", text: (err.code === "ENOENT" ? `Command not found: ${cmd}` : String(err.message)) + "\n" });
    });
    child.on("close", (code, signal) => {
      procs.delete(id);
      send(wc, "run:exit", { id, code, signal, ms: Date.now() - t0 });
    });
    return id;
  });
  handle("run:input", (e, id, text) => {
    const p = procs.get(id);
    if (!p || !p.child.stdin.writable) return false;
    p.child.stdin.write(text);
    return true;
  });
  handle("run:end-input", (e, id) => { const p = procs.get(id); if (p) p.child.stdin.end(); });
  handle("run:kill", (e, id) => {
    const p = procs.get(id);
    if (!p) return false;
    kill(p.child);
    return true;
  });
}

function kill(child) {
  if (process.platform === "win32") {
    try { spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { windowsHide: true }); } catch { child.kill(); }
  } else child.kill("SIGTERM");
  setTimeout(() => { try { child.kill("SIGKILL"); } catch {} }, 1500).unref();
}

function killAll() { for (const { child } of procs.values()) kill(child); }

module.exports = { register, killAll, veloVersion };
