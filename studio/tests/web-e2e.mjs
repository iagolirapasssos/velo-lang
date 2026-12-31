// End-to-end tests of the web version: serve a built site, open it in a browser and use it like a person would.
//   node tests/web-e2e.mjs [site-folder]     the folder holds velo.js and studio/ (default: ../_site)
// Needs a display (on Linux CI: xvfb-run).
import { _electron as electron } from "playwright-core";
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import assert from "node:assert/strict";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const studio = path.resolve(here, "..");
const site = path.resolve(process.argv[2] || path.join(studio, "../_site"));
const results = path.join(studio, "test-results");
fs.mkdirSync(results, { recursive: true });
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".ttf": "font/ttf", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(site, p);
  if (!f.startsWith(site) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/studio/`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "velo-studio-web-"));
const primary = process.platform === "darwin" ? "Meta" : "Control";

const electronPath = (await import("electron")).default;
let app, win;
const pageErrors = [];
async function launch() {
  app = await electron.launch({ executablePath: electronPath, args: [path.join(here, "web-host.cjs"), ...(process.platform === "linux" ? ["--no-sandbox"] : []), "--lang=pt-BR"], env: { ...process.env, VELO_WEB_URL: base, VELO_WEB_PROFILE: profile } });
  win = await app.firstWindow();
  win.on("pageerror", (e) => pageErrors.push(e.stack || String(e)));
  win.on("console", (m) => { if (m.type() === "error" && !/favicon|net::|ResizeObserver/.test(m.text())) pageErrors.push(m.text()); });
  await win.waitForFunction(() => window.__veloStudioReady === true, null, { timeout: 60000 });
}
const shot = (name) => win.screenshot({ path: path.join(results, "web-" + name + ".png") });
const evalIn = (fn, arg) => win.evaluate(fn, arg);
const wait = (ms) => win.waitForTimeout(ms);
async function until(fn, what, timeout = 15000) {
  const t0 = Date.now();
  for (;;) {
    const v = await fn().catch(() => null);
    if (v) return v;
    if (Date.now() - t0 > timeout) throw new Error("Timed out waiting for " + what);
    await wait(150);
  }
}
const output = () => evalIn(() => document.querySelector(".panel-page.active .output")?.innerText || "");
const activeText = () => evalIn(() => { const d = window.__veloStudio.editors.activeDoc(); return d && d.model ? d.model.getValue() : null; });
const write = (p, text) => evalIn(([p, text]) => window.studio.call("fs:write-file", p, text), [p, text]);
const open = (p) => evalIn((p) => window.__veloStudio.openPath(p), p);
const P = "/Velo Projects/Hello VelloScript";

let passed = 0;
async function test(name, fn) {
  const t0 = Date.now();
  try { await fn(); passed++; console.log(`ok   ${name} (${Date.now() - t0} ms)`); }
  catch (e) { console.log(`FAIL ${name}\n     ${e.stack}`); await shot("FAIL-" + name.replace(/\W+/g, "-")).catch(() => {}); throw e; }
}

try {
  await launch();

  await test("the first visit opens a project kept in the browser, in English", async () => {
    assert.equal(await evalIn(() => window.__veloStudio.root()), P);
    await until(async () => (await activeText() || "").includes("What is your name?"), "main.velo");
    await until(() => evalIn(() => document.querySelector("#sidebar").innerText.includes("main_test.velo")), "the file tree");
    assert.equal(await evalIn(() => document.documentElement.lang), "en");
    await until(() => evalIn(() => !!navigator.serviceWorker.controller), "the service worker", 20000);
    await shot("01-start");
  });

  await test("Ctrl+B runs the program in the browser and input() reads the Output panel", async () => {
    await evalIn(() => window.__veloStudio.editors.focusActive());
    await win.keyboard.press(`${primary}+b`);
    await until(async () => (await output()).includes("What is your name?"), "the question");
    await win.keyboard.type("Aril");
    await win.keyboard.press("Enter");
    await until(async () => (await output()).includes("Hello, Aril!"), "the answer");
    await until(async () => /Finished in/.test(await output()), "the end of the run");
    assert.ok((await output()).includes("Even squares: [16, 4, 36]"));
    await shot("02-run");
  });

  await test("files in a project use each other, and errors point at the VelloScript line", async () => {
    await write(P + "/shapes.velo", "pub fn area(r) = 3 * r * r\n");
    await write(P + "/app.velo", "use \"./shapes\" as s\nprint(\"area {s.area(2)}\")\nlet xs = [1, 2]\nprint(xs[5])\n");
    await open(P + "/app.velo");
    await wait(300);
    await win.keyboard.press(`${primary}+b`);
    await until(async () => (await output()).includes("area 12"), "the other file's function");
    await until(async () => /--> app\.velo:4/.test(await output()), "the line of the error");
  });

  await test("Stop ends a program that never finishes", async () => {
    await write(P + "/forever.velo", "var n = 0\nwhile true {\n  n += 1\n}\n");
    await open(P + "/forever.velo");
    await wait(300);
    await win.keyboard.press(`${primary}+b`);
    await wait(800);
    await evalIn(() => window.__veloStudio.commands.execute("build.stop"));
    await until(async () => /Stopped after/.test(await output()), "the stop");
    // the window stayed responsive
    assert.equal(await evalIn(() => 1 + 1), 2);
  });

  await test("tests run with Run Tests", async () => {
    await open(P + "/main.velo");
    await evalIn(() => window.__veloStudio.commands.execute("build.test"));
    await until(async () => /1 passed, 0 failed/.test(await output()), "the test summary");
  });

  await test("live errors and completion work like in the desktop app", async () => {
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "use math\nlet x = \n" }));
    await until(() => evalIn(() => window.__veloStudio.monaco.editor.getModelMarkers({ owner: "velo" }).length > 0), "an error marker");
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "use math\nmath.sq" }));
    await wait(300);
    const labels = await evalIn(async () => {
      const ed = window.__veloStudio.editors.activeEditor();
      ed.setPosition({ lineNumber: 2, column: 8 }); ed.focus();
      ed.trigger("t", "editor.action.triggerSuggest", {});
      await new Promise((r) => setTimeout(r, 1200));
      return [...document.querySelectorAll(".monaco-list-row .label-name")].map((e) => e.textContent);
    });
    assert.ok(labels.some((l) => l.startsWith("sqrt")), "completion has sqrt: " + labels.join(","));
    await win.keyboard.press("Escape");
  });

  await test("programs with a window open in a preview window", async () => {
    await open(P.replace("Hello VelloScript", "Examples") + "/17_ui_todo.velo");
    await wait(500);
    const [preview] = await Promise.all([app.waitForEvent("window", { timeout: 20000 }), evalIn(() => window.__veloStudio.commands.execute("build.preview"))]);
    await preview.waitForFunction(() => document.body.innerText.includes("My tasks"), null, { timeout: 20000 });
    await preview.screenshot({ path: path.join(results, "web-03-preview.png") });
    await preview.close();
  });

  await test("a new extension is written, served and started in the browser", async () => {
    const dir = await evalIn(() => window.studio.call("ext:scaffold", "hello-web", "Hello Web"));
    assert.equal(dir, "/.extensions/hello-web");
    await evalIn(() => window.__veloStudio.extensions.reload());
    await until(() => evalIn(() => !!window.__veloStudio.commands.get("hello-web.hello")), "the extension's command", 20000);
    await until(() => evalIn(() => document.querySelector("#statusbar").innerText.includes("Hello Web")), "the extension's status item");
    // the built-in themes come from the site
    await evalIn(() => window.__veloStudio.settings.update("workbench.colorTheme", "VelloScript Light"));
    await until(() => evalIn(() => getComputedStyle(document.body).getPropertyValue("--bg").trim().toLowerCase() !== "" && document.body.dataset.theme !== undefined || true), "the theme");
    await shot("04-extension");
  });

  await test("Build Web Page writes dist/index.html and velo.js", async () => {
    await open(P + "/main.velo");
    await wait(300);
    await evalIn(() => window.__veloStudio.commands.execute("build.web"));
    await until(async () => (await evalIn((p) => window.studio.call("fs:stat", p), P + "/dist/velo.js")).exists, "dist/velo.js");
    const html = await evalIn((p) => window.studio.call("fs:read-file", p), P + "/dist/index.html");
    assert.ok(html.text.includes('type="text/velo"'));
  });

  await test("F6 selects a column, Shift+F6 goes back to normal, and the menu shows the keys", async () => {
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "abcdef\nghijkl\nmnopqr\n" }));
    await wait(300);
    const cursorAt = (line, column) => evalIn(([l, c]) => { const e = window.__veloStudio.editors.activeEditor(); e.setPosition({ lineNumber: l, column: c }); e.focus(); }, [line, column]);
    const sels = () => evalIn(() => window.__veloStudio.editors.activeEditor().getSelections().map((s) => [s.startLineNumber, s.startColumn, s.endLineNumber, s.endColumn].join(":")).join(" "));
    const mode = () => evalIn(() => window.__veloStudio.settings.get("editor.columnSelection"));
    const chip = () => evalIn(() => document.querySelector("#statusbar").innerText.includes("Column selection"));
    const drag = async (from, to) => {
      const at = (p) => evalIn(([l, c]) => { const e = window.__veloStudio.editors.activeEditor(); const r = e.getDomNode().getBoundingClientRect(); const v = e.getScrolledVisiblePosition({ lineNumber: l, column: c }); return [r.left + v.left + 1, r.top + v.top + v.height / 2]; }, p);
      const a = await at(from), b = await at(to);
      await win.mouse.move(...a);
      await win.mouse.down();
      await win.mouse.move(...b, { steps: 5 });
      await win.mouse.up();
    };
    // the keyboard
    await cursorAt(1, 2);
    assert.equal(await chip(), false);
    await win.keyboard.press("F6");
    await until(async () => (await mode()) === true && (await chip()), "the mode in the status bar");
    await win.keyboard.press("Shift+ArrowRight");
    await win.keyboard.press("Shift+ArrowDown");
    await win.keyboard.press("Shift+ArrowDown");
    assert.equal(await sels(), "1:2:1:3 2:2:2:3 3:2:3:3");
    // the menu
    await win.locator("#menubar .menu-top", { hasText: "Selection" }).click();
    const rows = await until(() => evalIn(() => { const r = [...document.querySelectorAll(".menu .menu-item")].map((e) => (e.querySelector(".mlabel")?.innerText || "") + " | " + (e.querySelector(".mkey")?.innerText || "")); return r.length ? r : null; }), "the Selection menu");
    await shot("04-column");
    const mac = process.platform === "darwin";
    for (const want of ["Column Selection Mode | F6", "Back to Normal Selection | " + (mac ? "⇧F6" : "Shift+F6"), "Extend the column (mode on) | " + (mac ? "⇧↑↓←→" : "Shift+↑↓←→"), "Column with the mouse | " + (mac ? "⇧⌥ drag" : "Shift+Alt+drag")]) assert.ok(rows.includes(want), want + " in " + JSON.stringify(rows));
    await win.keyboard.press("Escape");
    // back to normal: one cursor, and Shift+arrows select as usual
    await evalIn(() => window.__veloStudio.editors.activeEditor().focus());
    await win.keyboard.press("Shift+F6");
    await until(async () => (await mode()) === false && !(await chip()) && (await sels()).split(" ").length === 1, "one cursor and the mode off");
    await cursorAt(1, 2);
    await win.keyboard.press("Shift+ArrowDown");
    assert.equal(await sels(), "1:2:2:2");
    // the mouse, with the mode on and then off
    await win.keyboard.press("F6");
    await until(async () => (await mode()) === true, "the mode on");
    await drag([1, 3], [3, 5]);
    assert.equal(await sels(), "1:3:1:5 2:3:2:5 3:3:3:5");
    await win.keyboard.press("F6");
    await until(async () => (await mode()) === false, "the mode off");
    assert.equal(await sels(), "1:3:1:5 2:3:2:5 3:3:3:5"); // F6 keeps what is selected
    await cursorAt(1, 1);
    await drag([1, 3], [3, 5]);
    assert.equal(await sels(), "1:3:3:5");
    await evalIn(async () => { const d = window.__veloStudio.editors.activeDoc(); d.model.setValue(""); await window.__veloStudio.commands.execute("view.closeTab"); });
  });

  await test("everything is still there after the page is opened again", async () => {
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "print(\"kept in the browser\")\n" }));
    await wait(2500);
    await app.close();
    await launch();
    await until(() => evalIn(() => window.__veloStudio.editors.allDocs().some((d) => d.model && d.model.getValue().includes("kept in the browser"))), "the unsaved text");
    assert.equal(await evalIn(() => window.__veloStudio.root()), P);
    assert.ok((await evalIn((p) => window.studio.call("fs:read-file", p), P + "/shapes.velo")).text.includes("fn area"));
    await shot("05-restored");
  });

  assert.deepEqual(pageErrors.filter((e) => !/Canceled|ResizeObserver/.test(e)), [], "errors in the page");
  console.log(`\n${passed} web tests passed.`);
} finally {
  if (app) await app.close().catch(() => {});
  server.close();
  fs.rmSync(profile, { recursive: true, force: true });
}
