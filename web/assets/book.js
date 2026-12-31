// The pages of the book: the window that runs a program, and the chapters already read.
import { tr, getLang, highlight } from "./app.js";

const icon = (name) => `<span class="material-symbols-rounded" aria-hidden="true">${name}</span>`;
const store = (key, value) => { try { if (value === undefined) return JSON.parse(localStorage.getItem(key)); localStorage.setItem(key, JSON.stringify(value)); } catch { return null; } };
const MAX = 200000; // characters of output

// Programs with screens, and the ones that save something in the browser, run in a page of their own inside the window
const needsPage = (code) => /^\s*use\s+(ui|g3d|dom|storage)\b/m.test(code) || (/^\s*use\s+(vellogame|pygame)\b/m.test(code) && /\brun_loop\s*\(/.test(code));

function makeRunner(version) {
  const box = document.createElement("dialog");
  box.className = "runner";
  box.setAttribute("aria-labelledby", "runner-title");
  box.innerHTML = `<div class="runner-head"><span class="runner-logo">${icon("play_circle")}</span><h2 id="runner-title">${tr("bookTitle")}</h2><span class="spacer"></span>
<button type="button" class="btn icon-btn" data-do="close" aria-label="${tr("bookClose")}" title="${tr("bookClose")}">${icon("close")}</button></div>
<div class="runner-body">
<section class="runner-code"><div class="runner-bar"><span>${icon("code")}${tr("bookCode")}</span><span class="spacer"></span>
<button type="button" class="btn icon-btn" data-do="reset" aria-label="${tr("reset")}" title="${tr("reset")}">${icon("restart_alt")}</button>
<button type="button" class="btn icon-btn" data-do="copy" aria-label="${tr("bookCopy")}" title="${tr("bookCopy")}">${icon("content_copy")}</button>
<a class="btn icon-btn" data-do="open" target="_blank" rel="noopener" aria-label="${tr("bookOpen")}" title="${tr("bookOpen")}">${icon("open_in_new")}</a></div>
<div class="runner-editor"><div class="layers"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${tr("bookCode")}"></textarea></div></div></section>
<section class="runner-result"><div class="runner-bar"><span>${icon("terminal")}${tr("output")}</span><span class="spacer"></span><span class="runner-state" role="status"></span>
<button type="button" class="btn primary" data-do="run"></button></div>
<div class="runner-screen"><div class="runner-app" hidden></div><div class="runner-out" tabindex="0" aria-label="${tr("output")}"><pre aria-live="polite"></pre>
<form class="runner-ask" hidden><label><span></span><input type="text" autocomplete="off" enterkeyhint="send" aria-label="${tr("bookAnswer")}"></label><button class="btn primary">${icon("send")}<span>${tr("bookSend")}</span></button></form></div></div></section>
</div><p class="runner-hint">${tr("bookRunHint")}</p>`;
  document.body.append(box);
  const $ = (s) => box.querySelector(s);
  const area = $("textarea"), paint = $(".layers pre"), out = $(".runner-out pre"), scroller = $(".runner-out"), app = $(".runner-app"), ask = $(".runner-ask"), field = ask.querySelector("input"), state = $(".runner-state"), runBtn = $('[data-do="run"]'), openLink = $('[data-do="open"]');
  const engine = new URL(`./velo.web.js?v=${version}`, import.meta.url).href;
  let first = "", worker = null, frame = null, answers = [], seed = 0, shown = 0, running = false;

  const render = () => {
    paint.innerHTML = highlight(area.value) + "\n";
    openLink.href = new URL("../playground.html", import.meta.url).href + "#code=" + encodeURIComponent(btoa(unescape(encodeURIComponent(area.value))));
  };
  const setState = (text, kind = "") => { state.textContent = text; state.className = "runner-state " + kind; };
  const button = (on) => { running = on; runBtn.innerHTML = on ? icon("stop") + `<span>${tr("bookStop")}</span>` : icon("play_arrow") + `<span>${tr("bookRun")}</span>`; runBtn.classList.toggle("stop", on); };
  function halt() {
    if (worker) worker.terminate();
    if (frame) frame.remove();
    worker = frame = null;
    ask.hidden = true;
  }
  function write(text, kind) {
    const last = out.lastElementChild;
    if (last && last.dataset.kind === kind) last.append(text);
    else { const span = document.createElement("span"); span.dataset.kind = kind; span.textContent = text; out.append(span); }
    shown += text.length;
    scroller.scrollTop = scroller.scrollHeight;
  }
  // a chart that the program printed as SVG shows as a picture. As the source of an <img> it can run nothing.
  function pictures() {
    for (const span of [...out.children]) {
      const text = span.textContent;
      if (!/<svg[\s>]/.test(text)) continue;
      const parts = text.split(/(<svg[\s>][\s\S]*?<\/svg>\n?)/);
      span.replaceWith(...parts.filter(Boolean).map((p) => {
        if (!p.startsWith("<svg")) { const s = document.createElement("span"); s.textContent = p; return s; }
        const img = new Image();
        img.className = "chart";
        img.alt = new DOMParser().parseFromString(p, "image/svg+xml").querySelector("title, desc")?.textContent ?? "";
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(p);
        return img;
      }));
    }
  }
  function end(ok, ms) {
    button(false);
    pictures();
    if (ok && !shown && app.hidden) write(tr("bookEmpty"), "note");
    setState(ok ? tr("compiledIn", ms < 10 ? ms.toFixed(1) : Math.round(ms)) : tr("failed"), ok ? "ok" : "bad");
  }
  function start() {
    halt();
    out.textContent = "";
    shown = 0;
    app.hidden = true;
    box.classList.remove("has-app");
    button(true);
    setState(tr("running"));
    if (needsPage(area.value)) return inFrame();

    const mine = (worker = new Worker(new URL(`./book-worker.js?v=${version}`, import.meta.url), { type: "module" }));
    mine.onmessage = ({ data }) => {
      if (mine !== worker) return;
      if (data.out) { for (const o of data.out) write(o.text, o.kind); }
      if (data.ask !== undefined) {
        mine.terminate(); worker = null;
        ask.querySelector("label span").textContent = data.ask;
        ask.hidden = false; field.value = "";
        setState(tr("bookAsk"), "ask");
        scroller.scrollTop = scroller.scrollHeight;
        field.focus();
      }
      if (data.cut) { mine.terminate(); worker = null; write("\n" + tr("bookCut"), "err"); button(false); setState(tr("bookStopped"), "bad"); }
      if (data.end) { mine.terminate(); worker = null; end(data.ok, data.ms); }
    };
    mine.onerror = (e) => { if (mine !== worker) return; write((e.message || "error") + "\n", "err"); end(false, 0); };
    mine.postMessage({ code: area.value, lang: getLang(), answers, seed, url: engine, max: MAX });
  }
  function inFrame() {
    box.classList.add("has-app");
    app.hidden = false;
    const mine = (frame = document.createElement("iframe"));
    mine.title = tr("output");
    const light = getComputedStyle(document.documentElement).colorScheme.includes("light");
    // the program reaches the page only through these messages
    mine.srcdoc = `<!doctype html><html lang="${getLang()}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>html,body{margin:0;min-height:100%}html{color-scheme:${light ? "light" : "dark"}}body{font-family:system-ui,sans-serif}#app .vu{min-height:100vh;box-sizing:border-box}</style><body><div id="app"></div><script type="module">
import { run } from ${JSON.stringify(engine)};
const send = (m) => parent.postMessage({ book: 1, ...m }, "*");
addEventListener("message", async ({ source, data }) => {
  if (source !== parent || !data || !data.code) return;
  const uses = /^\\s*use\\s+(ui|g3d|vellogame|pygame)\\b/m.test(data.code), root = document.getElementById("app");
  if (!uses) root.remove();
  window.focus();
  const r = await run(data.code, { lang: data.lang, appRoot: uses ? root : null, onOut: (t) => send({ text: t, kind: "" }), onErr: (t) => send({ text: t, kind: "err" }), input: (p) => prompt(p || "") ?? "" });
  send({ end: true, ok: r.ok, ms: r.ms ?? 0 });
});
addEventListener("keydown", (e) => { if (e.key === "Escape") send({ close: true }); });
send({ ready: true });
<\/script></body></html>`;
    app.append(mine);
  }
  addEventListener("message", ({ source, data }) => {
    if (!frame || source !== frame.contentWindow || !data || data.book !== 1) return;
    if (data.ready) { frame.contentWindow.postMessage({ code: area.value, lang: getLang() }, "*"); frame.contentWindow.focus(); }
    if (data.text !== undefined && shown < MAX) write(String(data.text), data.kind === "err" ? "err" : "");
    if (data.close) box.close(); // Escape also works while the program has the keyboard
    if (data.end) end(data.ok, data.ms);
  });
  const fresh = () => { answers = []; seed = (Math.random() * 2 ** 32) >>> 0; start(); };
  const stop = () => { halt(); app.hidden = true; box.classList.remove("has-app"); button(false); setState(tr("bookStopped")); };
  ask.addEventListener("submit", (e) => { e.preventDefault(); answers.push(field.value); start(); });
  area.addEventListener("input", render);
  area.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const line = area.value.slice(0, area.selectionStart).split("\n").at(-1);
      area.setRangeText("\n" + line.match(/^\s*/)[0] + (/[{\[(]\s*$/.test(line) ? "  " : ""), area.selectionStart, area.selectionEnd, "end");
      render();
    }
  });
  box.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); fresh(); } });
  box.addEventListener("click", async (e) => {
    if (e.target === box) return box.close();
    const what = e.target.closest("[data-do]")?.dataset.do;
    if (what === "close") box.close();
    if (what === "run") running ? stop() : fresh();
    if (what === "reset") { area.value = first; render(); fresh(); }
    if (what === "copy") {
      const mark = e.target.closest("[data-do]").firstElementChild;
      try { await navigator.clipboard.writeText(area.value); mark.textContent = "check"; } catch { area.select(); }
      setTimeout(() => { mark.textContent = "content_copy"; }, 1500);
    }
  });
  box.addEventListener("close", () => { if (box.open) return; halt(); document.documentElement.classList.remove("runner-open"); });
  return (code) => {
    first = code;
    area.value = code;
    render();
    document.documentElement.classList.add("runner-open");
    box.showModal();
    $(".runner-editor").scrollTop = 0;
    runBtn.focus({ preventScroll: true });
    fresh();
  };
}

export function setupBook(version) {
  let open = null;
  document.querySelectorAll(".run-block").forEach((b) => b.addEventListener("click", () => {
    open ??= makeRunner(version);
    open(b.closest(".book-block").querySelector("code").textContent.replace(/\n$/, ""));
  }));

  // ---------- the chapters already read, kept only in this browser ----------
  const links = [...document.querySelectorAll("a[data-chapter]")], names = [...new Set(links.map((a) => a.dataset.chapter))];
  const read = new Set((store("velo-book-read") ?? []).filter((n) => names.includes(n)));
  const here = document.querySelector("article[data-chapter]")?.dataset.chapter, done = document.getElementById("book-done");
  const show = () => {
    links.forEach((a) => a.classList.toggle("read", read.has(a.dataset.chapter)));
    if (done) {
      const on = read.has(here);
      done.setAttribute("aria-pressed", on);
      done.lastElementChild.textContent = tr(on ? "bookUndo" : "bookDone");
    }
    const line = document.getElementById("book-progress");
    if (!line) return;
    line.textContent = read.size ? tr("bookRead", read.size, names.length) : "";
    document.querySelector(".book-hero .bar i").style.width = (100 * read.size) / names.length + "%";
    const last = store("velo-book-last"), next = last && names.includes(last) && !read.has(last) ? last : names.find((n) => !read.has(n)) ?? names[0];
    if (last || read.size) {
      const go = document.getElementById("book-go");
      go.href = next + ".html";
      go.lastElementChild.textContent = tr("bookGo") + ": " + links.find((a) => a.dataset.chapter === next).querySelector(".t, span:last-child").textContent;
    }
  };
  const mark = (on) => { if (on) read.add(here); else read.delete(here); store("velo-book-read", [...read]); show(); };
  if (here) store("velo-book-last", here);
  done?.addEventListener("click", () => mark(!read.has(here)));
  document.querySelector("[data-next]")?.addEventListener("click", () => mark(true)); // going to the next chapter means this one was read
  show();
  document.querySelector("nav.side a.active[data-chapter]")?.scrollIntoView({ block: "nearest" });
  scrollTo({ top: location.hash ? scrollY : 0 });
}
