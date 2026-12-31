// Runs one program of the book away from the page, so the page never freezes and "Stop" always works.
// A question (input) stops the program for good: the page shows a field and runs the program again from the start,
// with the answers so far. The random numbers start from the same seed, so everything before the question is the same.
const post = (m) => self.postMessage(m);
self.onmessage = async ({ data: { code, lang, answers, seed, url, max } }) => {
  let s = seed >>> 0;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let buffer = [], last = 0, size = 0;
  const flush = () => { if (buffer.length) post({ out: buffer }); buffer = []; last = performance.now(); };
  // the page ends this worker as soon as it reads the message; until then it sleeps, or counts in the browsers that cannot
  const wait = () => {
    try { Atomics.wait(new Int32Array(new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true }).buffer), 0, 0); } catch {}
    for (;;);
  };
  const write = (text, kind) => {
    size += text.length;
    const end = buffer.at(-1);
    if (end && end.kind === kind) end.text += text; else buffer.push({ text, kind });
    if (size > max) { flush(); post({ cut: true }); wait(); }
    if (performance.now() - last > 60) flush();
  };
  const timer = setInterval(flush, 60);
  try {
    const velo = await import(url);
    post({ loaded: true });
    const left = [...answers];
    const r = await velo.run(code, {
      lang, onOut: (t) => write(t, ""), onErr: (t) => write(t, "err"),
      input: (question) => {
        const q = question ?? "";
        if (left.length) { const a = left.shift(); write(q, ""); write(a + "\n", "answer"); return a; }
        flush();
        post({ ask: String(q) });
        wait();
      },
    });
    clearInterval(timer);
    flush();
    post({ end: true, ok: r.ok, ms: r.ms ?? 0 });
  } catch (e) {
    write(String((e && e.message) || e) + "\n", "err");
    flush();
    post({ end: true, ok: false, ms: 0 });
  }
};
