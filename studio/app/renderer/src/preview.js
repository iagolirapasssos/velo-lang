// Preview window: runs a VelloScript program that uses ui, g3d or dom with the VelloScript web runtime.
import { run } from "../../../../web/src/velo-web.js";

const out = document.getElementById("velo-output");
const write = (s, cls) => { const span = document.createElement("span"); if (cls) span.className = cls; span.textContent = s; out.append(span); };

(async () => {
  const r = await window.studio.call("preview:payload");
  if (!r) return;
  document.title = r.title;
  await run(r.code, {
    file: r.title,
    lang: r.lang || "en",
    onOut: (s) => write(s),
    onErr: (s) => write(s, "err"),
    input: (prompt) => window.prompt(prompt) ?? "",
    appRoot: document.getElementById("velo-app"),
  });
})();
