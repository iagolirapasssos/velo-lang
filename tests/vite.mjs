// velo-lang/vite: a page and a worker written in VelloScript, joined by Vite.
import assert from "node:assert";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build, createServer } from "vite";
import velo from "../src/vite.js";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "velo-vite-"));
const write = (name, text) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), text); };
const common = { root, logLevel: "error", configFile: false };
const messages = (e) => [e.message, ...(e.errors || []).map((x) => x.message)].join("\n");
try {
  write("index.html", '<!doctype html><title>t</title><script type="module" src="/src/main.velo"></script>');
  write("src/main.velo", `use json
use vellogame { Rect }
use js "./plain.js" as plain
use js "./big.js" as big
use "./shapes" as s
use "./shapes" { Box, twice }
use js "./job.velo?worker" as Job

let b: s.Box = Box(3)
pub fn start() = Job()
let late = await use "./late"
globalThis.result = [b.area, twice(4), plain.hi(b), late.name, json.stringify({a: 1}), Rect(1, 2, 3, 4).w, big.used]
`);
  write("src/shapes.velo", "pub class Box {\n  fn init(w) { self.w = w }\n  get area() = self.w * self.w\n}\npub fn twice(x) = x * 2\n");
  write("src/plain.js", 'import { Box } from "./shapes.velo";\nexport const hi = (b) => "js " + (b instanceof Box) + new Box(5).area;\nexport const more = 1;\n');
  write("src/big.js", 'export const used = "small";\nexport const extra = "NOT USED ANYWHERE";\n');
  write("src/late.velo", 'pub let name = "late"\n');
  write("src/job.velo", "globalThis.onmessage = (e) => { globalThis.postMessage(e.data * 2) }\n");

  await build({ ...common, plugins: [velo()], build: { target: "es2022", rolldownOptions: { preserveEntrySignatures: "strict" }, modulePreload: false } });
  const assets = path.join(root, "dist/assets"), files = fs.readdirSync(assets);
  assert.ok(files.some((f) => /^late-/.test(f)), "await use makes a file of its own: " + files);
  assert.ok(files.some((f) => /^job-/.test(f)), "the worker is a file of its own: " + files);
  const all = files.map((f) => fs.readFileSync(path.join(assets, f), "utf8")).join("\n");
  assert.ok(!all.includes("NOT USED ANYWHERE"), "what is not used stays out");
  delete globalThis.__velo;
  await import(pathToFileURL(path.join(assets, files.find((f) => /^index-.*js$/.test(f)))).href);
  assert.deepEqual([...globalThis.result], [9, 8, "js true25", "late", '{"a":1}', 3, "small"]);
  console.log("ok   Vite builds a page in VelloScript, with a worker, JavaScript files and libraries");

  // development: the files one by one, with the checks and a source map
  const server = await createServer({ ...common, plugins: [velo()], server: { port: 0, host: "127.0.0.1" }, optimizeDeps: { noDiscovery: true } });
  try {
    await server.listen();
    const base = `http://127.0.0.1:${server.httpServer.address().port}`;
    const get = async (u) => { const r = await fetch(base + u); return { type: r.headers.get("content-type"), text: await r.text() }; };
    const page = await get("/src/main.velo");
    assert.match(page.type, /javascript/);
    assert.match(page.text, /__v\.check\(Box\(3\)/);
    assert.match(page.text, /sourceMappingURL/);
    assert.match((await get("/src/job.velo?worker_file&type=module")).text, /postMessage/);
  } finally { await server.close(); }
  console.log("ok   the Vite development server gives VelloScript files as modules");

  // errors say the file and the line; type problems stop the build with strict
  write("src/late.velo", "let x = 1\nx = 2\n");
  await assert.rejects(build({ ...common, plugins: [velo()] }), (e) => /let/.test(messages(e)) && /late\.velo/.test(messages(e)));
  write("src/late.velo", 'pub let name: int = "late"\n');
  await assert.rejects(build({ ...common, plugins: [velo({ strict: true })] }), (e) => /int/.test(messages(e)));
  console.log("ok   errors in VelloScript files stop the build and say where they are");
} finally { fs.rmSync(root, { recursive: true, force: true }); }
