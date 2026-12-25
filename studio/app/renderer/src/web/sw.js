// Service worker of the web version of VelloScript Studio:
// 1. lines typed for input(): a running program asks /__input/<run>/<n> and waits for the answer
// 2. files of installed extensions: /ext/<publisher.name>/<path>, read from the browser's storage
// 3. the editor keeps working offline (network first, then the saved copy)
const CACHE = "velo-studio-v1";
const scope = new URL(self.registration.scope);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const runs = new Map(); // run id -> { lines: [], waiting: [], eof }
const run = (id) => { if (!runs.has(id)) runs.set(id, { lines: [], waiting: [], eof: false }); return runs.get(id); };
const answer = (text, eof) => new Response(eof ? "" : text, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...(eof ? { "x-velo-eof": "1" } : {}) } });

self.addEventListener("message", (e) => {
  const m = e.data || {};
  if (m.t === "input") {
    const r = run(m.run);
    const w = r.waiting.shift();
    if (w) w(answer(m.text.replace(/\n$/, ""), false)); else r.lines.push(m.text.replace(/\n$/, ""));
  } else if (m.t === "eof") {
    const r = run(m.run);
    r.eof = true;
    for (const w of r.waiting.splice(0)) w(answer("", true));
  } else if (m.t === "end") {
    const r = runs.get(m.run);
    if (r) for (const w of r.waiting.splice(0)) w(answer("", true));
    runs.delete(m.run);
  }
});

function readExtFile(id, rel) {
  return new Promise((resolve) => {
    const name = id.split(".").slice(1).join(".") || id;
    const r = indexedDB.open("velo-studio", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("files"); r.result.createObjectStore("handles"); };
    r.onerror = () => resolve(null);
    r.onsuccess = () => {
      try {
        const g = r.result.transaction("files", "readonly").objectStore("files").get("/.extensions/" + name + "/" + rel);
        g.onsuccess = () => resolve(g.result && !g.result.dir ? g.result.data : null);
        g.onerror = () => resolve(null);
      } catch { resolve(null); }
    };
  });
}
const TYPES = { js: "text/javascript", mjs: "text/javascript", json: "application/json", css: "text/css", html: "text/html", svg: "image/svg+xml", png: "image/png", md: "text/markdown" };

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return;
  const path = u.pathname.slice(scope.pathname.length);
  let m;
  if ((m = /^__input\/([^/]+)\//.exec(path))) {
    const r = run(m[1]);
    if (r.lines.length) return e.respondWith(answer(r.lines.shift(), false));
    if (r.eof) return e.respondWith(answer("", true));
    return e.respondWith(new Promise((res) => r.waiting.push(res)));
  }
  if ((m = /^ext\/([^/]+)\/(.+)$/.exec(path))) {
    const rel = decodeURIComponent(m[2]).split("/").filter((s) => s && s !== "." && s !== "..").join("/");
    return e.respondWith(readExtFile(m[1], rel).then((data) => data == null ? new Response("Not found", { status: 404 })
      : new Response(data, { headers: { "content-type": TYPES[rel.split(".").pop()] || "text/plain", "cache-control": "no-store" } })));
  }
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then((r) => r || new Response("Offline", { status: 503 }))));
});
