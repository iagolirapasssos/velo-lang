// Bridge between the window and the main process. Only these calls are available to the page.
"use strict";
const { contextBridge, ipcRenderer, webUtils } = require("electron");

const CHANNELS = new Set([
  "app:info", "app:take-open-files", "app:close-window", "app:quit", "app:new-window", "app:toggle-fullscreen", "app:set-fullscreen",
  "app:devtools", "app:reload", "app:set-title", "app:open-external", "app:show-in-folder", "app:check-update",
  "dialog:open-folder", "dialog:open-files", "dialog:save-as", "dialog:message",
  "fs:read-dir", "fs:read-file", "fs:write-file", "fs:stat", "fs:mkdir", "fs:create-file", "fs:rename", "fs:copy", "fs:trash",
  "fs:walk", "fs:search", "fs:replace", "fs:watch", "fs:unwatch", "fs:path-info",
  "run:start", "run:input", "run:end-input", "run:kill",
  "ext:list", "ext:read", "ext:install", "ext:uninstall", "ext:scaffold", "ext:dir",
  "store:path", "store:read", "store:write",
  "preview:open", "preview:payload",
]);
const EVENTS = new Set(["app:before-close", "app:command", "app:open-paths", "fs:changed", "run:data", "run:exit"]);

async function call(channel, ...args) {
  if (!CHANNELS.has(channel)) throw new Error("Unknown call: " + channel);
  const r = await ipcRenderer.invoke(channel, ...args);
  if (r.ok) return r.value;
  const err = new Error(r.error);
  err.code = r.code;
  throw err;
}

contextBridge.exposeInMainWorld("studio", {
  call,
  on(event, fn) {
    if (!EVENTS.has(event)) throw new Error("Unknown event: " + event);
    const h = (_e, data) => fn(data);
    ipcRenderer.on(event, h);
    return () => ipcRenderer.removeListener(event, h);
  },
  pathForFile: (file) => webUtils.getPathForFile(file),
  platform: process.platform,
  windowKind: (process.argv.find((a) => a.startsWith("--velo-window=")) || "--velo-window=main").split("=")[1],
});
