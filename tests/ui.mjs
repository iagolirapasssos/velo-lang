// Tests the ui, dom and g3d libraries in a simulated browser (jsdom).
import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
const win = new JSDOM("<!doctype html><html><head></head><body><div id=app></div></body></html>", { pretendToBeVisual: true }).window;
for (const k of ["window", "document", "Node", "HTMLElement", "requestAnimationFrame", "cancelAnimationFrame", "getComputedStyle"]) globalThis[k] = win[k];
Object.defineProperty(globalThis, "navigator", { value: win.navigator, configurable: true });
const { run, cleanup } = await import("../web/src/velo-web.js");
const app = document.getElementById("app");
let out = "", err = "";
const go = async (src) => { out = ""; err = ""; app.innerHTML = ""; const r = await run(src, { appRoot: app, onOut: (s) => (out += s), onErr: (s) => (err += s) }); assert.ok(r.ok, err); };
const tick = () => new Promise((r) => setTimeout(r, 10));

await go(`
use ui
var count = ui.state(0)
var name = ui.state("")
var items = ui.state(["a"])
ui.app("Test", fn() {
  return ui.column([
    ui.title("Count {count.value}"),
    ui.input("Name", bind: name, placeholder: "type"),
    ui.text("Hello {name.value}"),
    ui.button("Add", fn() { count.value += 1 }),
    ui.list(items.value, fn(x, i) => ui.text(x)),
    ui.table([{a: 1, b: 2}]),
    ui.chart([1, 3, 2]),
    ui.progress(40),
  ])
})
`);
assert.match(app.textContent, /Count 0/);
const input = app.querySelector("input");
app.querySelector("button").click();
await tick();
assert.match(app.textContent, /Count 1/);
assert.equal(app.querySelector("input"), input, "the input element is kept between renders");
input.value = "Ana"; input.dispatchEvent(new win.Event("input"));
await tick();
assert.match(app.textContent, /Hello Ana/);
assert.ok(app.querySelector("svg rect"), "chart draws bars");
console.log("ok   ui: state, events, inputs keep focus, lists, tables, charts");

await go(`
use dom
let b = dom.create("button", {id: "b"}, "Click")
var n = 0
dom.on(b, "click", fn(e) { n += 1; dom.text("#out", "clicked {n}") })
dom.mount(b, dom.create("p", {id: "out"}, "-"))
`);
app.querySelector("#b").click();
assert.equal(app.querySelector("#out").textContent, "clicked 1");
console.log("ok   dom: create, events, text");

await go(`
use g3d
let scene = g3d.scene(background: "#101010")
let cube = g3d.box(1, 1, 1, color: "#7c5cff")
scene.add(cube, g3d.sphere(0.5, color: "red").at(2, 0, 0), g3d.light("ambient"), g3d.light("directional"))
let cam = g3d.camera(position: [0, 2, 5])
let view = g3d.view(scene, cam, width: 320, height: 200, controls: "orbit")
cube.rotation.y += 0.5
view.draw()
print(view.renderer)
`);
assert.ok(app.querySelector("canvas"), "a canvas was added");
console.log("ok   g3d: scene, meshes, lights, camera, view (renderer: " + out.trim() + ")");
// the downloadable web example
import fs from "node:fs";
const page = fs.readFileSync(new URL("../examples/web/index.html", import.meta.url), "utf8");
const code = page.match(/<script type="text\/velo">([\s\S]*?)<\/script>/)[1];
app.innerHTML = '<div id="clock"></div>';
const r2 = await run(code, { appRoot: app, onOut: (s) => (out += s), onErr: (s) => (err += s) });
assert.ok(r2.ok, err);
assert.match(app.textContent, /You will have/);
assert.match(app.textContent, /162\.89/, "100 at 5% for 10 years");
console.log("ok   web example page");
for (const f of ["17_ui_todo.velo", "18_3d_scene.velo"]) {
  app.innerHTML = "";
  const rr = await run(fs.readFileSync(new URL("../examples/" + f, import.meta.url), "utf8"), { appRoot: app, onOut: () => {}, onErr: (s) => (err += s) });
  assert.ok(rr.ok, err);
  console.log("ok   example " + f);
}
const todo = () => app.textContent;
cleanup();
console.log("\nui tests passed");
process.exit(0);
