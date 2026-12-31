// End-to-end tests: start the real VelloScript Studio app and use it like a person would.
// Needs a display (on Linux CI: xvfb-run). Screenshots go to test-results/.
import { _electron as electron } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import assert from "node:assert/strict";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const studio = path.resolve(here, "..");
const velo = path.resolve(studio, "..");
const results = path.join(studio, "test-results");
fs.mkdirSync(results, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "velo-studio-e2e-"));
const userData = path.join(tmp, "user-data");
const extDir = path.join(tmp, "extensions");
const project = path.join(tmp, "project");
fs.cpSync(path.join(here, "fixtures/project"), project, { recursive: true });
// no "a new version is available" message in the middle of a test (the released versions are newer than package.json)
fs.mkdirSync(userData, { recursive: true });
fs.writeFileSync(path.join(userData, "settings.json"), JSON.stringify({ "workbench.checkForUpdates": false }));
fs.copyFileSync(path.join(velo, "examples/17_ui_todo.velo"), path.join(project, "todo.velo"));
const primary = process.platform === "darwin" ? "Meta" : "Control";

const electronPath = (await import("electron")).default;
let app, win;
const pageErrors = [];
async function launch(args = []) {
  app = await electron.launch({
    executablePath: electronPath,
    args: [studio, ...(process.platform === "linux" ? ["--no-sandbox"] : []), ...args],
    env: { ...process.env, VELO_STUDIO_USER_DATA: userData, VELO_STUDIO_EXTENSIONS: extDir, ELECTRON_ENABLE_LOGGING: "0" },
  });
  win = await app.firstWindow();
  win.on("pageerror", (e) => pageErrors.push(e.stack || String(e)));
  win.on("console", (m) => { if (m.type() === "error" && !/Autofill|ERR_FILE_NOT_FOUND|net::/.test(m.text())) pageErrors.push(m.text()); });
  await win.waitForFunction(() => window.__veloStudioReady === true, null, { timeout: 60000 });
}
const shot = (name) => win.screenshot({ path: path.join(results, name + ".png") });
const evalIn = (fn, arg) => win.evaluate(fn, arg);
const activeText = () => evalIn(() => { const d = window.__veloStudio.editors.activeDoc(); return d && d.model ? d.model.getValue() : null; });
const wait = (ms) => win.waitForTimeout(ms);
async function until(fn, what, timeout = 15000) {
  const t0 = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - t0 > timeout) throw new Error("Timed out waiting for " + what);
    await wait(150);
  }
}
const output = () => evalIn(() => document.querySelector(".panel-page.active .output")?.innerText || "");

let passed = 0;
async function test(name, fn) {
  const t0 = Date.now();
  try { await fn(); passed++; console.log(`ok   ${name} (${Date.now() - t0} ms)`); }
  catch (e) { console.log(`FAIL ${name}\n     ${e.stack}`); await shot("FAIL-" + name.replace(/\W+/g, "-")).catch(() => {}); throw e; }
}

try {
  await launch([project, "--lang=pt-BR"]); // a Portuguese system: the interface must still start in English

  await test("starts with the folder open and no errors", async () => {
    assert.equal(await evalIn(() => window.__veloStudio.root()), project);
    await until(() => evalIn(() => document.querySelectorAll("#sidebar .row").length >= 3), "the file tree");
    await shot("01-start");
  });

  await test("Go to Anything opens a file", async () => {
    await win.keyboard.press(`${primary}+p`);
    await win.keyboard.type("main");
    await wait(300);
    await win.keyboard.press("Enter");
    await until(async () => (await activeText() || "").includes("class Point"), "main.velo");
  });

  await test("VelloScript code gets colors from the VelloScript grammar", async () => {
    const types = await evalIn(() => {
      const { monaco } = window.__veloStudio;
      return monaco.editor.tokenize('fn add(a) = a + 1 # hi\nprint("x {a:.2f}")', "velo").flat().map((t) => t.type);
    });
    for (const k of ["keyword.velo", "function.declaration.velo", "number.velo", "comment.velo", "predefined.function.velo", "string.velo", "delimiter.interpolation.velo", "string.format.velo"]) assert.ok(types.includes(k), "missing token " + k + " in " + types.join(","));
  });

  await test("completion lists module functions after math.", async () => {
    await win.click(".monaco-editor .view-lines");
    await win.keyboard.press(`${primary}+End`);
    await win.keyboard.type("\nlet r = math.sq");
    await win.keyboard.press(`Control+Space`);
    await until(() => evalIn(() => [...document.querySelectorAll(".suggest-widget .monaco-list-row")].some((r) => r.innerText.includes("sqrt"))), "sqrt in the suggestions");
    await shot("02-completion");
    await win.keyboard.press("Enter");
    await until(async () => (await activeText()).includes("math.sqrt("), "inserted sqrt");
  });

  await test("live errors come from the VelloScript compiler", async () => {
    await win.keyboard.press("Escape");
    await win.keyboard.press("End");
    await win.keyboard.type("2, ))");
    const markers = await until(() => evalIn(() => window.__veloStudio.monaco.editor.getModelMarkers({ owner: "velo" }).map((m) => m.message)).then((m) => (m.length ? m : null)), "an error marker");
    assert.ok(markers[0].length > 3);
    await shot("03-error");
    // undo until the error is gone
    for (let i = 0; i < 20 && (await evalIn(() => window.__veloStudio.monaco.editor.getModelMarkers({ owner: "velo" }).length)); i++) { await win.keyboard.press(`${primary}+z`); await wait(450); }
    await win.keyboard.press(`${primary}+z`);
    await until(() => evalIn(() => !window.__veloStudio.monaco.editor.getModelMarkers({ owner: "velo" }).length), "no error marker");
  });

  await test("hover and outline know the functions of the file", async () => {
    const r = await evalIn(async () => {
      const { editors } = window.__veloStudio;
      const ed = editors.activeEditor();
      const model = ed.getModel();
      const line = model.getLinesContent().findIndex((l) => l.startsWith("print(add")) + 1;
      ed.setPosition({ lineNumber: line, column: 8 });
      ed.focus();
      await ed.getAction("editor.action.showHover").run();
      await new Promise((r) => setTimeout(r, 800));
      return document.querySelector(".monaco-hover-content")?.innerText || "";
    });
    assert.match(r, /add\(a, b = 0\)/);
    assert.match(r, /Adds two numbers/);
    await shot("04-hover");
    await win.keyboard.press("Escape");
    await evalIn(() => window.__veloStudio.commands.execute("view.outline"));
    await until(() => evalIn(() => document.querySelector('#sidebar .view[data-view="outline"]').innerText.includes("Point")), "Point in the outline");
    await shot("05-outline");
    await evalIn(() => window.__veloStudio.commands.execute("view.explorer"));
  });

  await test("save and run with Ctrl+B, answering input()", async () => {
    await win.keyboard.press(`${primary}+s`);
    await until(() => evalIn(() => !window.__veloStudio.editors.isDirty(window.__veloStudio.editors.activeDoc())), "saved");
    assert.ok(fs.readFileSync(path.join(project, "main.velo"), "utf8").includes("math.sqrt("));
    await win.keyboard.press(`${primary}+b`);
    await until(async () => (await output()).includes("Name:"), "the program's question");
    // the input box gets the focus by itself
    await win.keyboard.type("Aril");
    await win.keyboard.press("Enter");
    await until(async () => (await output()).includes("Hi Aril"), "the answer");
    await until(async () => /Finished in/.test(await output()), "the end of the run");
    const out = await output();
    assert.match(out, /Length: 5\.00/);
    await shot("06-run");
  });

  await test("format document fixes indentation", async () => {
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "fn f(x) {\nif x > 1 {\nreturn 1\n}\nreturn 2   \n\n\n\n}\n" }));
    await wait(300);
    await evalIn(() => window.__veloStudio.commands.execute("editor.action.formatDocument"));
    await until(async () => (await activeText()) === "fn f(x) {\n  if x > 1 {\n    return 1\n  }\n  return 2\n\n\n}\n", "formatted text");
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
    await shot("06-column");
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

  await test("Command Palette finds commands", async () => {
    await win.keyboard.press(`${primary}+Shift+p`);
    await win.keyboard.type("two col");
    await until(() => evalIn(() => document.querySelector(".qp-item.active")?.innerText.includes("Two Columns")), "the layout command");
    await shot("07-palette");
    await win.keyboard.press("Enter");
    await until(() => evalIn(() => window.__veloStudio.editors.getGroups().length === 2), "two groups");
    await win.keyboard.press("Alt+Shift+1");
    await until(() => evalIn(() => window.__veloStudio.editors.getGroups().length === 1), "one group again");
  });

  await test("an empty column can be closed, and closing its last file closes it", async () => {
    const groups = () => evalIn(() => window.__veloStudio.editors.getGroups().length);
    const before = await evalIn(() => window.__veloStudio.editors.allDocs().length);
    assert.equal(await win.locator(".group-close:visible").count(), 0, "no close button with one group");
    await win.keyboard.press("Alt+Shift+2");
    await until(async () => (await groups()) === 2, "two groups");
    await shot("07-empty-column");
    await win.locator(".group-close").nth(1).click();
    await until(async () => (await groups()) === 1, "the empty column to close");
    // Ctrl+W on an empty column
    await win.keyboard.press("Alt+Shift+2");
    await evalIn(() => window.__veloStudio.editors.focusGroup(2));
    await win.keyboard.press(`${primary}+w`);
    await until(async () => (await groups()) === 1, "Ctrl+W to close the empty column");
    assert.equal(await evalIn(() => window.__veloStudio.editors.allDocs().length), before, "no file was closed");
    // the left group: its files move to the group that stays
    await win.keyboard.press("Alt+Shift+2");
    await until(async () => (await groups()) === 2, "two groups");
    await win.locator(".group-close").nth(0).click();
    await until(async () => (await groups()) === 1, "the left column to close");
    assert.equal(await evalIn(() => window.__veloStudio.editors.getGroups()[0].docs.length), before, "the files moved");
    // the settings open in two columns; closing the file of the right one closes the column
    await evalIn(() => window.__veloStudio.commands.execute("preferences.settings"));
    await until(async () => (await groups()) === 2 && (await evalIn(() => !!window.__veloStudio.editors.getGroups()[1].active)), "the settings in two columns");
    await evalIn(() => { const e = window.__veloStudio.editors; e.focusGroup(2); return e.closeActive(); });
    await until(async () => (await groups()) === 1, "the column to close with its last file");
    await evalIn(() => { const e = window.__veloStudio.editors; return e.closeDoc(e.allDocs().find((d) => d.key === "default-settings")); });
  });

  await test("Find in Files finds matches in the folder", async () => {
    await win.keyboard.press(`${primary}+Shift+f`);
    await win.keyboard.type("area");
    await win.keyboard.press("Enter");
    await until(() => evalIn(() => /results in 1 files|results in 2 files/.test(document.querySelector(".search-summary").innerText)), "search results");
    await shot("08-search");
    await evalIn(() => window.__veloStudio.commands.execute("view.explorer"));
  });

  await test("Go to Definition opens the other file", async () => {
    fs.writeFileSync(path.join(project, "use_shapes.velo"), 'use "./shapes" as shapes\nprint(area(2, 3))\n');
    await evalIn((p) => window.__veloStudio.openPath(p), path.join(project, "use_shapes.velo"));
    await wait(1500); // the folder index updates after the file appears
    await evalIn(async () => {
      const ed = window.__veloStudio.editors.activeEditor();
      ed.setPosition({ lineNumber: 2, column: 8 });
      ed.focus();
      ed.trigger("test", "editor.action.revealDefinition", null);
    });
    await until(async () => (await evalIn(() => window.__veloStudio.editors.activeDoc().path || "")).endsWith("shapes.velo") && (await evalIn(() => window.__veloStudio.editors.activeDoc().path)).includes("shapes.velo") && !(await evalIn(() => window.__veloStudio.editors.activeDoc().path)).endsWith("use_shapes.velo"), "shapes.velo");
  });

  await test("themes switch the whole window", async () => {
    await evalIn(() => window.__veloStudio.settings.update("workbench.colorTheme", "VelloScript Light"));
    await until(() => evalIn(() => document.documentElement.dataset.theme === "light"), "light theme");
    await shot("09-light-theme");
    await evalIn(() => window.__veloStudio.settings.update("workbench.colorTheme", "VelloScript Dark"));
    await until(() => evalIn(() => document.documentElement.dataset.theme === "dark"), "dark theme");
  });

  await test("a new extension adds a command, a status item, completion and snippets", async () => {
    await evalIn(() => window.studio.call("ext:scaffold", "hello-test", "Hello Test"));
    await evalIn(() => window.__veloStudio.extensions.reload());
    await until(() => evalIn(() => window.__veloStudio.extensions.extensions().some((x) => x.id === "local.hello-test" && x.active)), "the extension to start");
    await until(() => evalIn(() => document.querySelector("#statusbar").innerText.includes("Hello Test")), "its status bar item");
    // the command shows a message with a button; press it to insert a comment
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "print(1)\n" }));
    await wait(300);
    const p = evalIn(() => window.__veloStudio.commands.execute("hello-test.hello"));
    await until(() => evalIn(() => [...document.querySelectorAll(".toast")].some((x) => x.innerText.includes("Hello from Hello Test"))), "its message");
    await shot("10-extension");
    await win.locator(".toast", { hasText: "Hello from Hello Test" }).locator(".btn").first().click();
    await p;
    await until(async () => (await activeText()).startsWith("# written by Hello Test"), "the edit made by the extension");
    // completion from the extension and from its snippets file
    const labels = await evalIn(async () => {
      const ed = window.__veloStudio.editors.activeEditor();
      const m = ed.getModel();
      ed.setPosition({ lineNumber: m.getLineCount(), column: 1 });
      ed.focus();
      ed.trigger("t", "type", { text: "hel" });
      ed.trigger("t", "editor.action.triggerSuggest", {});
      await new Promise((r) => setTimeout(r, 1200));
      const a = [...document.querySelectorAll(".suggest-widget .monaco-list-row")].map((r) => r.innerText);
      ed.trigger("t", "hideSuggestWidget", {});
      return a.join("|");
    });
    assert.match(labels, /hello_world/);
    // turning it off removes the command
    await evalIn(() => window.__veloStudio.extensions.setEnabled("local.hello-test", false));
    await until(() => evalIn(() => !window.__veloStudio.commands.get("hello-test.hello")), "the command to go away");
    await evalIn(() => window.__veloStudio.commands.execute("view.extensions"));
    await wait(300);
    await shot("11-extensions-view");
    await evalIn(() => window.__veloStudio.commands.execute("view.explorer"));
  });

  await test("the example extensions install from a folder and work", async () => {
    for (const name of ["todo-highlights", "word-count", "python-runner"]) await evalIn((p) => window.__veloStudio.extensions.installFrom(p), path.join(studio, "examples/extensions", name));
    fs.writeFileSync(path.join(project, "todos.velo"), "# TODO: write tests\nprint(1)\n# FIXME: name\n");
    await evalIn((p) => window.__veloStudio.openPath(p), path.join(project, "todos.velo"));
    const msgs = await until(() => evalIn(() => window.__veloStudio.monaco.editor.getModelMarkers({}).filter((m) => m.source === "todo").map((m) => m.message)).then((m) => (m.length === 2 ? m : null)), "TODO markers");
    assert.deepEqual(msgs.sort(), ["FIXME: name", "TODO: write tests"]);
    await until(() => evalIn(() => /\d+ words/.test(document.querySelector("#statusbar").innerText)), "the word count");
    const systems = await evalIn(() => window.__veloStudio.extensions.buildSystems.map((b) => b.name));
    assert.ok(systems.includes("Run Python File"));
    await shot("12-example-extensions");
  });

  await test("programs with a window open in a preview window", async () => {
    await evalIn((p) => window.__veloStudio.openPath(p), path.join(project, "todo.velo"));
    await wait(500);
    const [preview] = await Promise.all([app.waitForEvent("window", { timeout: 20000 }), win.keyboard.press(`${primary}+b`)]);
    await preview.waitForLoadState();
    await preview.waitForFunction(() => document.body.innerText.includes("My tasks"), null, { timeout: 20000 });
    await preview.screenshot({ path: path.join(results, "13-preview.png") });
    await preview.close();
  });

  await test("English by default, Portuguese and Spanish from the status bar", async () => {
    assert.equal(await evalIn(() => document.documentElement.lang), "en");
    assert.ok((await evalIn(() => document.querySelector("#statusbar").innerText)).includes("EN"));
    const pick = async (name) => {
      await evalIn(() => [...document.querySelectorAll("#statusbar .sb-item")].find((e) => /\b(EN|PT|ES)$/.test(e.innerText.trim())).click());
      await win.waitForSelector(".quickpick input", { timeout: 5000 });
      await win.keyboard.type(name);
      await wait(200);
      await win.keyboard.press("Enter");
    };
    const shows = (lang, word) => evalIn(([l, w]) => window.__veloStudioReady === true && document.documentElement.lang === l && document.querySelector("#menubar").innerText.includes(w), [lang, word]).catch(() => false);
    await pick("Português");
    await until(() => shows("pt-BR", "Arquivo"), "the Portuguese interface", 30000);
    await shot("14-portuguese");
    await pick("Español");
    await until(() => shows("es", "Archivo"), "the Spanish interface", 30000);
    await pick("English");
    await until(() => shows("en", "File"), "the English interface", 30000);
  });

  await test("unsaved changes come back after a restart", async () => {
    await evalIn(() => window.__veloStudio.editors.newUntitled({ text: "print(\"kept after restart\")\n" }));
    await wait(2500); // the session is written after a short pause
    await evalIn(() => window.__veloStudio.commands.execute("view.extensions"));
    await app.evaluate(({ BrowserWindow }) => { for (const w of BrowserWindow.getAllWindows()) w.__allowClose = true; });
    await evalIn(() => window.__veloStudio.editors.setLayout("columns2")); // an empty column does not come back
    await evalIn(() => window.studio.call("store:read", "session.json"));
    await app.close();
    await launch([]);
    await until(() => evalIn(() => window.__veloStudio.editors.allDocs().some((d) => d.model && d.model.getValue().includes("kept after restart"))), "the unsaved text");
    assert.equal(await evalIn(() => window.__veloStudio.root()), project);
    await until(() => evalIn(() => window.__veloStudio.editors.getGroups().length === 1), "the empty column to be gone");
    await shot("15-restored");
    // new files get a name that no file from the last session has
    const titles = await evalIn(() => { const e = window.__veloStudio.editors; e.newUntitled({ title: "same.velo" }); e.newUntitled({ title: "same.velo" }); e.newUntitled(); e.newUntitled(); return e.allDocs().filter((d) => d.untitled).map((d) => d.title); });
    assert.ok(titles.includes("same-2.velo"), titles.join());
    assert.equal(new Set(titles).size, titles.length, titles.join());
  });

  assert.deepEqual(pageErrors.filter((e) => !/ResizeObserver|Canceled/.test(e)), [], "errors in the window");
  console.log(`\n${passed} end-to-end tests passed.`);
} finally {
  if (app) await app.close().catch(() => {});
  fs.rmSync(tmp, { recursive: true, force: true });
}
