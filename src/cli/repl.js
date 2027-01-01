// The interactive editor of the terminal: `velo` (or `vello`) with nothing after it, like `python`.
// It keeps what you typed between sessions, completes names with Tab, and waits for the rest of a block.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline";
import { parse, VeloError, BUILTINS, STD_MODULES, VELO_LIBS, t } from "../compiler/index.js";
import { KEYWORDS } from "../compiler/lexer.js";

const PROMPT = "velo> ", MORE = "  ... ";
const HISTORY_SIZE = 1000;

// Is this only the beginning of something? True when the parser wanted more and the text ended first,
// or a text, comment or extern block was left open.
export function isUnfinished(src) {
  try { parse(src, "<repl>"); return false; }
  catch (e) {
    if (!(e instanceof VeloError)) return false;
    if (e.message === t("unterminatedExtern") || e.message === t("unterminatedComment")) return true;
    const lines = src.split("\n");
    if (e.message === t("unterminatedString")) return /^\w?("""|''')/.test((lines[e.line - 1] || "").slice(e.col - 1));
    return e.line >= lines.length;
  }
}

// how many brackets are open at the end, to indent the next line of a block
function openBrackets(src) {
  const code = src.replace(/#.*$/gm, "").replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, "");
  return Math.max(0, (code.match(/[{([]/g) || []).length - (code.match(/[})\]]/g) || []).length);
}

// ---------- history: ~/.velo_history, or the file in VELO_HISTORY; VELO_HISTORY=off keeps nothing ----------
function historyStore() {
  const where = process.env.VELO_HISTORY;
  if (where === "off" || where === "0") return { lines: [], add() {} };
  const file = where || path.join(os.homedir(), ".velo_history");
  let lines = [];
  try {
    lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean);
    if (lines.length > HISTORY_SIZE * 2) { lines = lines.slice(-HISTORY_SIZE); fs.writeFileSync(file, lines.join("\n") + "\n", { mode: 0o600 }); }
  } catch {}
  let last = lines[lines.length - 1];
  return {
    lines: lines.slice(-HISTORY_SIZE).reverse(), // the newest first, as readline wants them
    add(line) { if (!line.trim() || line === last) return; last = line; try { fs.appendFileSync(file, line + "\n", { mode: 0o600 }); } catch {} },
  };
}

// ---------- Tab ----------
function membersOf(v) {
  const out = new Set();
  const ok = (k) => /^[\p{ID_Start}_][\p{ID_Continue}]*$/u.test(k) && !k.startsWith("__") && k !== "constructor";
  for (let o = Object(v); o && o !== Object.prototype && o !== Function.prototype; o = Object.getPrototypeOf(o)) for (const k of Object.getOwnPropertyNames(o)) if (ok(k)) out.add(k);
  return [...out];
}
export function completions(line, known) {
  const starts = (names, part) => [[...new Set(names)].filter((n) => n.startsWith(part)).sort(), part];
  let m = /^\s*use\s+([\w.]*)$/.exec(line);
  if (m) return starts([...STD_MODULES, ...Object.keys(VELO_LIBS)], m[1]);
  if (/^\s*:\w*$/.test(line)) return starts([":help", ":vars", ":clear", ":quit"], line.trim());
  m = /["']\.([\p{ID_Continue}]*)$/u.exec(line);
  if (m) return starts(membersOf(""), m[1]);
  m = /([\p{ID_Start}_][\p{ID_Continue}]*(?:\.[\p{ID_Start}_][\p{ID_Continue}]*)*)\.([\p{ID_Continue}]*)$/u.exec(line);
  if (m) {
    const names = m[1].split(".");
    if (!Object.hasOwn(known, names[0])) return [[], ""];
    let v = globalThis[names[0]];
    for (const n of names.slice(1)) {
      // only plain fields: reading a getter could run the person's code
      const d = v === null || v === undefined ? null : Object.getOwnPropertyDescriptor(Object(v), n);
      if (!d || !("value" in d)) return [[], ""];
      v = d.value;
    }
    return v === null || v === undefined ? [[], ""] : starts(membersOf(v), m[2]);
  }
  m = /[\p{ID_Start}_][\p{ID_Continue}]*$/u.exec(line);
  if (!m) return [[], ""];
  return starts([...KEYWORDS, ...BUILTINS, ...Object.keys(known)], m[0]);
}

// input() inside the editor. The editor reads the keyboard key by key; the line is read here in the same way, with
// the keys shown, Backspace and Ctrl+C, so it does not depend on the terminal going back to whole lines in time.
export function readTyped({ readByte, write }) {
  const bytes = [];
  const text = () => Buffer.from(bytes).toString("utf8");
  for (;;) {
    const b = readByte();
    if (b === null || (b === 4 && !bytes.length)) { write("\r\n"); return text(); } // the end, or Ctrl+D
    if (b === 13 || b === 10) { write("\r\n"); return text(); }
    if (b === 3) { write("^C\r\n"); throw new Error(t("replStopped")); }
    if (b === 127 || b === 8) {
      if (!bytes.length) continue;
      while ((bytes.pop() & 0xc0) === 0x80); // a letter with an accent has more than one byte
      write("\b \b");
    } else if (b === 27) { // an arrow or another special key: skip it
      const next = readByte();
      if (next === 91 || next === 79) for (let c = readByte(); c !== null && (c < 64 || c > 126); c = readByte());
    } else if (b >= 32 || b === 9) { bytes.push(b); write(Buffer.from([b])); }
  }
}
function readKeyboard() {
  const buf = Buffer.alloc(1);
  process.stdin.setRawMode(true);
  try {
    return readTyped({
      readByte() { for (;;) { try { return fs.readSync(0, buf, 0, 1, null) ? buf[0] : null; } catch (e) { if (e.code !== "EAGAIN") return null; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10); } } },
      write: (s) => fs.writeSync(1, s),
    });
  } finally { process.stdin.setRawMode(false); }
}

// session: { run(src, known) -> value, repr, showError(e, src), color: { cyan, dim }, version }
export async function repl(session) {
  const { cyan, dim } = session.color;
  const tty = !!(process.stdin.isTTY && process.stdout.isTTY);
  const out = (s) => process.stdout.write(s);
  out(cyan(t("replHello", session.version)) + "\n");
  const known = {};
  if (tty && process.platform !== "win32") session.setReadLine(readKeyboard, () => process.stdin.setRawMode(true));
  const history = tty ? historyStore() : { lines: [], add() {} };
  const rl = readline.createInterface({
    input: process.stdin, output: process.stdout, terminal: tty, prompt: PROMPT,
    history: history.lines, historySize: HISTORY_SIZE, removeHistoryDuplicates: true, tabSize: 2,
    completer: tty ? (line) => completions(line, known) : undefined,
  });

  let buffer = "";     // the lines of a block that is not finished yet
  const waiting = [];  // lines that arrived while a program was running (pasted text)
  let busy = false, closed = false;
  let finish;
  const done = new Promise((ok) => { finish = ok; });

  const prompt = () => {
    rl.setPrompt(buffer ? MORE : PROMPT);
    rl.prompt();
    if (!tty || !buffer) return;
    // indent the next line, unless more text is already arriving (pasted code brings its own spaces)
    const now = buffer;
    setImmediate(() => { if (!busy && !closed && buffer === now && rl.line === "" && !/("""|''')/.test(now)) rl.write("  ".repeat(openBrackets(now))); });
  };
  const leave = () => { closed = true; rl.close(); finish(); };

  // help, exit, quit and clear are commands only while no variable has that name
  function command(line) {
    const word = /^(?::(\w+)|(help|exit|quit|clear)(?:\(\))?)$/.exec(line.trim());
    if (!word) return false;
    const cmd = word[1] || word[2];
    if (word[2] && Object.hasOwn(known, word[2])) return false;
    if (["quit", "q", "exit"].includes(cmd)) { leave(); return true; }
    if (cmd === "help") out(t("replHelp") + "\n");
    else if (cmd === "clear") out("\x1b[2J\x1b[3J\x1b[H");
    else if (cmd === "vars") { for (const k of Object.keys(known)) out(`  ${k} = ${short(globalThis[k])}\n`); }
    else out(t("replNoCommand", ":" + cmd) + "\n");
    return true;
  }
  const short = (v) => { const s = session.repr(v); return s.length > 200 ? s.slice(0, 200) + "..." : s; };

  // one more line: the text to run now, or null when there is nothing to run yet
  function read(line) {
    history.add(line);
    if (!buffer && (!line.trim() || command(line))) return null;
    buffer += line + "\n";
    if (isUnfinished(buffer)) return null;
    const src = buffer;
    buffer = "";
    return src;
  }
  async function runAll(src) {
    busy = true;
    while (src !== null) {
      // while the program runs the terminal goes back to normal, so input() and Ctrl+C work as in any program
      if (tty) { rl.pause(); process.stdin.setRawMode?.(false); await new Promise((ok) => setImmediate(ok)); }
      try {
        const value = await session.run(src, known);
        if (value !== undefined && value !== null) out(cyan(session.repr(value)) + "\n");
      } catch (e) { session.showError(e, src); }
      if (tty) { process.stdin.setRawMode?.(true); rl.resume(); }
      src = null;
      while (src === null && waiting.length && !closed) src = read(waiting.shift());
    }
    busy = false;
    if (closed) return;
    if (ended) end(); else prompt();
  }

  let ended = false; // the input ended (Ctrl+D, or the end of a file)
  // a block left open at the end of the input: show what is missing
  const end = () => { if (!buffer.trim()) return leave(); const src = buffer; buffer = ""; runAll(src); };
  rl.on("line", (line) => {
    if (closed) return;
    if (busy) { waiting.push(line); return; }
    const src = read(line);
    if (src !== null) runAll(src); else if (!closed) prompt();
  });
  rl.on("close", () => {
    ended = true;
    if (closed) return;
    if (tty) out("\n");
    if (!busy) end(); // or when the program that is running ends
  });
  // Ctrl+C throws away what is being typed
  rl.on("SIGINT", () => {
    const typing = buffer || rl.line;
    out("^C\n" + (typing ? "" : dim(t("replLeave")) + "\n"));
    buffer = "";
    rl.line = ""; rl.cursor = 0;
    prompt();
  });
  // an error in a timer or a server started here does not end the session
  const late = (e) => { out("\n"); session.showError(e, ""); if (!busy && !closed) prompt(); };
  process.on("uncaughtException", late);
  process.on("unhandledRejection", late);

  prompt();
  await done;
  if (tty) process.exit(0); // timers and servers started here end with the session
  return 0;
}
