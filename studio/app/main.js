// VelloScript Studio: Electron main process.
// Creates windows, serves the app from the app:// scheme and answers the renderer's requests
// (files, search, running VelloScript programs, extensions, settings). The renderer never gets Node.
"use strict";
const { app, BrowserWindow, protocol, net, ipcMain, dialog, shell, Menu, nativeTheme, screen } = require("electron");
const path = require("node:path");
const fs = require("node:fs");

const files = require("./main/files");
const runner = require("./main/runner");
const extensions = require("./main/extensions");
const store = require("./main/store");

const DEV = process.argv.includes("--dev");
const APP_DIR = path.join(__dirname, "renderer");
const RES = app.isPackaged ? process.resourcesPath : path.join(__dirname, "..");
const VELO_DIR = app.isPackaged ? path.join(RES, "velo") : path.join(__dirname, "..", "vendor", "velo");
const BUILTIN_EXT = path.join(RES, "extensions");

// Tests start the app with their own data folder so they never touch the user's.
if (process.env.VELO_STUDIO_USER_DATA) app.setPath("userData", process.env.VELO_STUDIO_USER_DATA);
// settings and extensions stay in the folder they had before the editor was renamed from Velo Studio
else app.setPath("userData", path.join(app.getPath("appData"), "Velo Studio"));
const USER_EXT = process.env.VELO_STUDIO_EXTENSIONS || path.join(app.getPath("home"), ".velo-studio", "extensions");

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: false, codeCache: true } },
  // Files of an installed extension: velo-ext://<publisher.name>/<path>. The extension host imports them from here.
  { scheme: "velo-ext", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".map": "application/json" };

function serveApp(request) {
  const u = new URL(request.url);
  const rel = decodeURIComponent(u.pathname).replace(/^\/+/, "") || "index.html";
  const file = path.normalize(path.join(APP_DIR, rel));
  if (!file.startsWith(APP_DIR + path.sep)) return new Response("Forbidden", { status: 403 });
  try {
    const data = fs.readFileSync(file);
    return new Response(data, { headers: { "content-type": MIME[path.extname(file)] || "application/octet-stream", "cache-control": "no-cache" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

function serveExtension(request) {
  const u = new URL(request.url);
  const id = u.hostname;
  const ext = extensions.scan(BUILTIN_EXT, true).concat(extensions.scan(USER_EXT, false)).find((x) => x.id.toLowerCase() === id.toLowerCase());
  if (!ext) return new Response("No such extension", { status: 404 });
  try {
    const file = extensions.inside(ext.dir, decodeURIComponent(u.pathname).replace(/^\/+/, ""));
    const data = fs.readFileSync(file);
    return new Response(data, { headers: { "content-type": MIME[path.extname(file)] || "text/plain", "access-control-allow-origin": "*", "cache-control": "no-store" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

// ---------- windows ----------
const windows = new Set();
let pendingOpen = []; // files given on the command line or by the OS before a window exists

function createWindow(opts = {}) {
  const state = store.readState();
  const b = state.bounds && screen.getAllDisplays().some((d) => {
    const a = d.workArea;
    return state.bounds.x < a.x + a.width && state.bounds.x + state.bounds.width > a.x && state.bounds.y < a.y + a.height && state.bounds.y + state.bounds.height > a.y;
  }) ? state.bounds : { width: 1280, height: 820 };
  const win = new BrowserWindow({
    ...b,
    minWidth: 640,
    minHeight: 420,
    show: false,
    title: "VelloScript Studio",
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#14161c" : "#f6f7fb",
    icon: path.join(__dirname, "renderer", "dist", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      additionalArguments: [`--velo-window=${opts.fresh ? "fresh" : "main"}`],
    },
  });
  win.__fresh = !!opts.fresh;
  win.__openOnReady = opts.open || [];
  windows.add(win);
  if (state.maximized && !opts.fresh) win.maximize();
  win.once("ready-to-show", () => win.show());
  win.on("closed", () => windows.delete(win));
  const saveBounds = () => {
    if (win.isDestroyed() || win.isMinimized()) return;
    store.writeState({ bounds: win.isMaximized() ? store.readState().bounds : win.getBounds(), maximized: win.isMaximized() });
  };
  win.on("resize", saveBounds);
  win.on("move", saveBounds);

  // The renderer decides whether the window may close (unsaved files).
  win.__allowClose = false;
  win.on("close", (e) => {
    if (win.__allowClose) return;
    e.preventDefault();
    win.webContents.send("app:before-close");
  });

  win.webContents.setWindowOpenHandler(({ url: u }) => {
    if (/^https?:\/\//.test(u)) shell.openExternal(u);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, u) => {
    if (!u.startsWith("app://studio/")) {
      e.preventDefault();
      if (/^https?:\/\//.test(u)) shell.openExternal(u);
    }
  });
  win.loadURL("app://studio/index.html");
  if (DEV) win.webContents.openDevTools({ mode: "detach" });
  return win;
}

const fromEvent = (e) => BrowserWindow.fromWebContents(e.sender);

// ---------- application menu ----------
// The window draws its own menu bar. macOS still needs a native menu for the app name,
// the clipboard keys in text fields and Quit.
function setMenu() {
  if (process.platform !== "darwin") { Menu.setApplicationMenu(null); return; }
  const send = (cmd) => () => { const w = BrowserWindow.getFocusedWindow(); if (w) w.webContents.send("app:command", cmd); };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: app.name, submenu: [
      { label: "About VelloScript Studio", click: send("help.about") },
      { type: "separator" },
      { label: "Settings…", click: send("preferences.settings") },
      { type: "separator" },
      { role: "hide" }, { role: "hideOthers" }, { role: "unhide" },
      { type: "separator" },
      { role: "quit" },
    ] },
    { label: "Edit", submenu: [{ role: "cut" }, { role: "copy" }, { role: "paste" }] },
    { role: "windowMenu" },
  ]));
}

// ---------- IPC ----------
function handle(name, fn) {
  ipcMain.handle(name, async (e, ...args) => {
    try { return { ok: true, value: await fn(e, ...args) }; }
    catch (err) { return { ok: false, error: String(err && err.message || err), code: err && err.code }; }
  });
}

handle("app:info", () => ({
  version: app.getVersion(),
  platform: process.platform,
  arch: process.arch,
  electron: process.versions.electron,
  veloVersion: runner.veloVersion(VELO_DIR),
  home: app.getPath("home"),
  userData: app.getPath("userData"),
  extensionsDir: USER_EXT,
  locale: app.getLocale(),
  dark: nativeTheme.shouldUseDarkColors,
}));
handle("app:take-open-files", (e) => {
  const w = fromEvent(e);
  const list = [...(w.__openOnReady || []), ...pendingOpen];
  w.__openOnReady = [];
  pendingOpen = [];
  return { files: list, fresh: !!w.__fresh };
});
handle("app:close-window", (e) => { const w = fromEvent(e); w.__allowClose = true; w.close(); });
handle("app:quit", () => { for (const w of windows) w.__allowClose = true; app.quit(); });
handle("app:new-window", () => { createWindow({ fresh: true }); });
handle("app:toggle-fullscreen", (e) => { const w = fromEvent(e); w.setFullScreen(!w.isFullScreen()); return w.isFullScreen(); });
handle("app:set-fullscreen", (e, on) => { const w = fromEvent(e); w.setFullScreen(!!on); });
handle("app:devtools", (e) => fromEvent(e).webContents.toggleDevTools());
handle("app:reload", (e) => fromEvent(e).webContents.reload());
handle("app:set-title", (e, t) => { fromEvent(e).setTitle(String(t).slice(0, 200)); });
handle("app:open-external", (e, u) => {
  if (!/^https?:\/\//i.test(String(u))) throw new Error("Only web links can be opened.");
  return shell.openExternal(String(u));
});
handle("app:show-in-folder", (e, p) => shell.showItemInFolder(path.resolve(String(p))));
handle("app:check-update", async () => {
  // Releases of the editor are tagged studio-vX.Y.Z in the VelloScript repository.
  const r = await net.fetch("https://api.github.com/repos/iagolirapasssos/velo-lang/releases?per_page=30", { headers: { accept: "application/vnd.github+json", "user-agent": "velo-studio" } });
  if (!r.ok) throw new Error("GitHub answered " + r.status);
  const list = await r.json();
  const rel = list.filter((x) => /^studio-v\d/.test(x.tag_name) && !x.draft && !x.prerelease)
    .sort((a, b) => cmpVer(b.tag_name.slice(8), a.tag_name.slice(8)))[0];
  if (!rel) return { latest: null, current: app.getVersion() };
  return { latest: rel.tag_name.slice(8), url: rel.html_url, current: app.getVersion(), newer: cmpVer(rel.tag_name.slice(8), app.getVersion()) > 0 };
});
function cmpVer(a, b) {
  const pa = a.split(/[.-]/).map(Number), pb = b.split(/[.-]/).map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  return 0;
}

handle("dialog:open-folder", async (e) => {
  const r = await dialog.showOpenDialog(fromEvent(e), { properties: ["openDirectory", "createDirectory"] });
  return r.canceled ? null : r.filePaths[0];
});
handle("dialog:open-files", async (e, opts = {}) => {
  const r = await dialog.showOpenDialog(fromEvent(e), {
    properties: ["openFile", "multiSelections"],
    filters: opts.filters || [{ name: "VelloScript", extensions: ["velo", "vello"] }, { name: "All files", extensions: ["*"] }],
  });
  return r.canceled ? [] : r.filePaths;
});
handle("dialog:save-as", async (e, opts = {}) => {
  const r = await dialog.showSaveDialog(fromEvent(e), { defaultPath: opts.defaultPath, filters: [{ name: "VelloScript", extensions: ["velo", "vello"] }, { name: "All files", extensions: ["*"] }] });
  return r.canceled ? null : r.filePath;
});
handle("dialog:message", async (e, opts) => {
  const r = await dialog.showMessageBox(fromEvent(e), {
    type: opts.type || "question",
    title: opts.title || "VelloScript Studio",
    message: String(opts.message || ""),
    detail: opts.detail ? String(opts.detail) : undefined,
    buttons: opts.buttons || ["OK"],
    defaultId: opts.defaultId ?? 0,
    cancelId: opts.cancelId ?? (opts.buttons ? opts.buttons.length - 1 : 0),
    noLink: true,
  });
  return r.response;
});

files.register(handle, { send: (wc, ch, data) => { if (!wc.isDestroyed()) wc.send(ch, data); } });
runner.register(handle, { veloDir: VELO_DIR, send: (wc, ch, data) => { if (!wc.isDestroyed()) wc.send(ch, data); } });
extensions.register(handle, { builtinDir: BUILTIN_EXT, userDir: USER_EXT, version: () => app.getVersion() });
store.register(handle);

// Preview windows run VelloScript programs that draw (use ui, g3d or dom) with the web runtime.
const previews = new Map();
handle("preview:open", (e, { code, title, lang, key }) => {
  let pw = previews.get(key);
  if (!pw || pw.isDestroyed()) {
    pw = new BrowserWindow({
      width: 960, height: 680, title: "Preview: " + title, backgroundColor: "#0f1218", autoHideMenuBar: true,
      icon: path.join(__dirname, "renderer", "dist", "icon.png"),
      webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, additionalArguments: ["--velo-window=preview"] },
    });
    pw.webContents.setWindowOpenHandler(({ url: u }) => { if (/^https?:\/\//.test(u)) shell.openExternal(u); return { action: "deny" }; });
    pw.webContents.on("will-navigate", (ev) => ev.preventDefault());
    previews.set(key, pw);
    pw.on("closed", () => previews.delete(key));
    pw.__payload = { code, title, lang };
    pw.loadURL("app://studio/preview.html");
  } else {
    pw.__payload = { code, title, lang };
    pw.setTitle("Preview: " + title);
    pw.webContents.reload();
    pw.focus();
  }
  return true;
});
handle("preview:payload", (e) => fromEvent(e).__payload || null);

// ---------- start ----------
function filesFromArgv(argv) {
  const self = path.resolve(app.getAppPath());
  return argv.slice(1).filter((a) => !a.startsWith("-") && a !== "." && fs.existsSync(a) && path.resolve(a) !== self && path.resolve(a) !== process.execPath).map((a) => path.resolve(a));
}

const gotLock = process.env.VELO_STUDIO_USER_DATA ? true : app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on("second-instance", (e, argv, cwd) => {
    const self = path.resolve(app.getAppPath());
    const list = argv.slice(1).filter((a) => !a.startsWith("-")).map((a) => path.resolve(cwd, a)).filter((a) => fs.existsSync(a) && a !== self && a !== process.execPath);
    const w = [...windows][0];
    if (w) {
      if (w.isMinimized()) w.restore();
      w.focus();
      if (list.length) w.webContents.send("app:open-paths", list);
    } else createWindow({ open: list });
  });
  app.on("open-file", (e, p) => { // macOS: files opened from Finder
    e.preventDefault();
    const w = [...windows][0];
    if (w && !w.webContents.isLoading()) w.webContents.send("app:open-paths", [p]);
    else pendingOpen.push(p);
  });
  app.whenReady().then(() => {
    protocol.handle("app", serveApp);
    protocol.handle("velo-ext", serveExtension);
    setMenu();
    createWindow({ open: filesFromArgv(process.argv) });
    app.on("activate", () => { if (!windows.size) createWindow(); });
  });
  app.on("window-all-closed", () => {
    runner.killAll();
    if (process.platform !== "darwin") app.quit();
  });
}

