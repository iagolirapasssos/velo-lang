// velo.js: write web pages in Velo instead of JavaScript.
//   <script src="velo.js"></script>
//   <script type="text/velo"> print("Hello from Velo") </script>
// Scripts run in order when the page loads. `print` goes to the browser console and to an element
// with id="velo-output" if the page has one. Errors appear in a box at the bottom of the page.
import { run, compile, VERSION, setLang, setLibsUrl, setPqUrl } from "./velo-web.js";
// velo-libs.json (the libraries written in Velo) sits next to velo.js
try { if (document.currentScript && document.currentScript.src) { setLibsUrl(new URL("velo-libs.json?v=" + VERSION, document.currentScript.src).href); setPqUrl(new URL("velo-pq.mjs?v=" + VERSION, document.currentScript.src).href); } } catch {}

function showError(text) {
  let box = document.getElementById("velo-error");
  if (!box) {
    box = document.createElement("pre");
    box.id = "velo-error";
    box.setAttribute("role", "alert");
    box.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;max-height:40vh;overflow:auto;margin:0;padding:14px 16px;background:#2a1215;color:#ffb4b4;border:1px solid #e5484d;border-radius:12px;font:13px/1.5 ui-monospace,Menlo,Consolas,monospace;z-index:99999;white-space:pre-wrap";
    document.body.appendChild(box);
  }
  box.textContent += text;
}
function out(text) {
  const o = document.getElementById("velo-output");
  if (o) o.textContent += text;
  else console.log(text.replace(/\n$/, ""));
}

async function runAll() {
  const lang = (document.documentElement.lang || navigator.language || "en").slice(0, 2);
  const scripts = [...document.querySelectorAll('script[type="text/velo"]')];
  for (const s of scripts) {
    let src = s.textContent, file = "inline.velo";
    if (s.src) {
      file = s.getAttribute("src");
      try { src = await (await fetch(s.src)).text(); }
      catch { showError(`Could not load ${file}. Pages opened from a file on disk can only use inline Velo scripts; use a local server or put the code inside the script tag.\n`); continue; }
    }
    const target = s.dataset.target ? document.querySelector(s.dataset.target) : null;
    await run(src, { file, onOut: out, onErr: (t) => showError(t), lang: ["en", "pt", "es"].includes(lang) ? lang : "en", appRoot: target, keep: true, release: s.hasAttribute("data-release"), input: (p) => window.prompt(p || "") ?? "" });
  }
}

window.Velo = { run, compile, version: VERSION, setLang, runAll };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", runAll);
else runAll();
