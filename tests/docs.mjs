// Every ```velo example in the docs must compile.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { compile, formatError } from "../src/compiler/index.js";
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");
let n = 0, bad = 0;
// names used in snippets that come from the surrounding text
const prelude = "let x = 1\nlet ok = true\nlet day = \"sat\"\nlet n = 5\nlet age = 3\nlet temp = 20\nlet result = {}\nlet v = 1\nlet people = []\nlet items = [1]\nvar user = {}\nfn task_a() = 1\nfn task_b() = 2\nfn slow_task() = 3\nfn flaky() = 4\nlet model = nil\nlet y = 1\n";
const MODS = ["ai", "math", "text", "http", "log", "async", "time", "collections"];
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const md = fs.readFileSync(path.join(dir, f), "utf8");
  for (const m of md.matchAll(/```velo\n([\s\S]*?)```/g)) {
    n++;
    const code = m[1];
    if (/^# (geometry|main)\.velo/.test(code)) continue;
    const uses = MODS.filter((m) => new RegExp(`\\b${m}\\.`).test(code) && !new RegExp(`use ${m}\\b`).test(code)).map((m) => `use ${m}\n`).join("");
    const pre = prelude.split("\n").filter((l) => {
      const name = (l.match(/^(?:let|var|fn)\s+(\w+)/) || [])[1];
      return !name || !new RegExp(`(?:let|var)\\s+[\\[{]?[^=\\n]*\\b${name}\\b|fn\\s+${name}\\b`).test(code);
    }).join("\n") + "\n";
    const src = uses + pre + code;
    try { compile(src, { file: f }); }
    catch (e) { bad++; console.log("FAIL", f, "\n" + formatError(e, src)); }
  }
}
console.log(`${n - bad}/${n} doc examples compile`);
process.exit(bad ? 1 : 0);
