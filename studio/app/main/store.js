// User files kept in the app's data folder: settings.json, keybindings.json, session and window state.
"use strict";
const { app } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const dir = () => app.getPath("userData");
const ALLOWED = new Set(["settings.json", "keybindings.json", "session.json", "extension-state.json", "recent.json"]);

function readState() {
  try { return JSON.parse(fs.readFileSync(path.join(dir(), "window.json"), "utf8")); } catch { return {}; }
}
let pending = null, timer = null;
function writeState(patch) {
  pending = { ...(pending || readState()), ...patch };
  clearTimeout(timer);
  timer = setTimeout(() => {
    try { fs.mkdirSync(dir(), { recursive: true }); fs.writeFileSync(path.join(dir(), "window.json"), JSON.stringify(pending)); } catch {}
    pending = null;
  }, 400);
}

function filePath(name) {
  if (!ALLOWED.has(name)) throw new Error("Unknown settings file: " + name);
  return path.join(dir(), name);
}

function register(handle) {
  handle("store:path", (e, name) => filePath(name));
  handle("store:read", (e, name) => {
    try { return fs.readFileSync(filePath(name), "utf8"); } catch { return null; }
  });
  handle("store:write", (e, name, text) => {
    fs.mkdirSync(dir(), { recursive: true });
    const p = filePath(name);
    const tmp = p + ".tmp";
    fs.writeFileSync(tmp, String(text));
    fs.renameSync(tmp, p);
    return true;
  });
}

module.exports = { register, readState, writeState };
