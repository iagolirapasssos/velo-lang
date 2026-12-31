// Makes web/assets/share.png, the picture other sites show with the address of a page of the docs.
// Run by hand when it changes: node scripts/share-image.mjs <Inter-Bold.otf> <Inter-Medium.otf>
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import fs from "node:fs";
const [bold, medium] = process.argv.slice(2);
if (!medium) { console.error("node scripts/share-image.mjs <Inter-Bold.otf> <Inter-Medium.otf>"); process.exit(1); }
GlobalFonts.registerFromPath(bold, "B"); GlobalFonts.registerFromPath(medium, "M");
const c = createCanvas(1200, 630), g = c.getContext("2d");
g.fillStyle = "#0b0d12"; g.fillRect(0, 0, 1200, 630);
const grad = g.createLinearGradient(100, 170, 260, 330); grad.addColorStop(0, "#7c5cff"); grad.addColorStop(1, "#22d3ee");
g.fillStyle = grad; g.beginPath(); g.roundRect(100, 170, 160, 160, 40); g.fill();
// the V of logo.svg, 2.5 times larger
g.save(); g.translate(100, 170); g.scale(2.5, 2.5); g.fillStyle = "#fff"; g.beginPath();
[[17, 18], [25, 18], [32, 38], [39, 18], [47, 18], [36, 47], [28, 47]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); g.restore();
g.fillStyle = "#e8ebf2"; g.font = "112px B"; g.textBaseline = "middle"; g.fillText("VelloScript", 300, 254);
g.fillStyle = "#9aa3b5"; g.font = "38px M"; g.textBaseline = "alphabetic"; g.fillText("iagolirapasssos.github.io/velo-lang", 100, 440);
const line = g.createLinearGradient(0, 0, 1200, 0); line.addColorStop(0, "#7c5cff"); line.addColorStop(1, "#22d3ee");
g.fillStyle = line; g.fillRect(0, 618, 1200, 12);
fs.writeFileSync(new URL("../web/assets/share.png", import.meta.url), c.toBuffer("image/png"));
