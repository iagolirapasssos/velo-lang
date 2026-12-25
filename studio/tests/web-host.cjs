// A plain browser window for tests/web-e2e.mjs: Electron's Chromium with no VelloScript Studio code, opening a web address.
const { app, BrowserWindow } = require("electron");
app.setPath("userData", process.env.VELO_WEB_PROFILE);
app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1400, height: 900 });
  w.loadURL(process.env.VELO_WEB_URL);
});
app.on("window-all-closed", () => app.quit());
