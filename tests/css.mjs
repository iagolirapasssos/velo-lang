// VelloCSS as other people get it: the sheet is valid CSS, and the npm package works on its own, in Node and from the command line.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = path.join(root, "packages/vellocss");
let bad = 0;
const check = (name, ok, more = "") => { if (ok) console.log("ok   " + name); else { bad++; console.log(`FAIL ${name} ${more}`); } };

const sheets = ["vello.css", "vello.min.css", ...fs.readdirSync(path.join(pkg, "themes")).map((f) => "themes/" + f)];
for (const f of sheets) {
  let warnings;
  try { warnings = transform({ filename: f, code: fs.readFileSync(path.join(pkg, f)), errorRecovery: true }).warnings.map((w) => `${w.message} at ${w.loc.line}:${w.loc.column}`); } catch (e) { warnings = [e.message]; }
  check(`${f} is valid CSS`, !warnings.length, warnings.join("; "));
}
// every class of the page of components exists
const css = await import("../packages/vellocss/index.js");
const known = new Set(fs.readFileSync(path.join(pkg, "vello.css"), "utf8").match(/\.(?:\\.|[\w-])+/g).map((c) => c.slice(1).replace(/\\/g, "")));
const used = [...new Set([...fs.readFileSync(path.join(root, "web/css.html"), "utf8").matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)))];
check("the page of components uses only classes of the sheet", used.every((c) => known.has(c)), used.filter((c) => !known.has(c)).join(" "));

// a copy with only what npm publishes, in an empty folder
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vellocss-"));
const manifest = JSON.parse(fs.readFileSync(path.join(pkg, "package.json"), "utf8"));
const home = path.join(tmp, "node_modules/vellocss");
for (const f of ["package.json", ...manifest.files]) fs.cpSync(path.join(pkg, f), path.join(home, f), { recursive: true });
const node = (...a) => spawnSync(process.execPath, a, { cwd: tmp, encoding: "utf8" });
const r = node("--input-type=module", "-e", `import { build, contrast, utility, sheet } from "vellocss"; console.log(contrast("#fff", "#000"), utility("p-4"), build("<i class='md:cols-3'>", { theme: { primary: "#1f7a4d" } }).includes("#1f7a4d"), sheet({ theme: "ocean" }).includes("#0b6bcb"), import.meta.resolve("vellocss/css").endsWith("vello.min.css"), import.meta.resolve("vellocss/themes/rose.css").endsWith("rose.css"))`);
check("the package works in JavaScript", r.stdout.trim() === "21 padding: 1rem true true true true", r.stdout + r.stderr);
fs.mkdirSync(path.join(tmp, "src"));
fs.writeFileSync(path.join(tmp, "src/App.jsx"), 'export default () => <div className="vl-card w-[33rem] md:p-8" />;\n');
const cli = path.join(home, "cli.js");
const c = node(cli, "src", "-o", "out/app.css", "--primary=#0b6bcb");
const made = fs.existsSync(path.join(tmp, "out/app.css")) ? fs.readFileSync(path.join(tmp, "out/app.css"), "utf8") : "";
check("npx vellocss writes only what the files use", c.status === 0 && made.includes("width:33rem") && made.includes("#0b6bcb") && !made.includes(".p-5{"), c.stdout + c.stderr);
const wrong = node(cli, "src", "--theme", "nowhere");
check("npx vellocss explains a mistake", wrong.status === 1 && /no theme "nowhere"/.test(wrong.stderr), wrong.stderr);
check("its version is the one of the library", css.VERSION === manifest.version);
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
