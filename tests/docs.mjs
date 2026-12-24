// Every ```velo example in the docs must compile.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { compile, formatError } from "../src/compiler/index.js";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");
let n = 0, bad = 0;
// Each example must compile on its own, exactly as the "Try it" button runs it: no hidden names.
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const md = fs.readFileSync(path.join(dir, f), "utf8");
  for (const m of md.matchAll(/```velo\n([\s\S]*?)```/g)) {
    n++;
    const code = m[1];
    const src = code;
    try { compile(src, { file: f }); }
    catch (e) { bad++; console.log("FAIL", f, "\n" + formatError(e, src)); }
  }
}
console.log(`${n - bad}/${n} doc examples compile`);
process.exit(bad ? 1 : 0);
