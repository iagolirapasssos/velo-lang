// Draws build/icon.png (1024 px) from the VelloScript logo. electron-builder makes the
// Windows .ico and macOS .icns from it. Linux menus need the usual sizes, so build/icons/<n>x<n>.png too. Needs @napi-rs/canvas (a dev dependency of the VelloScript repository).
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { createRequire } from "node:module";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const velo = path.resolve(here, "../..");
const { createCanvas, loadImage } = createRequire(path.join(velo, "package.json"))("@napi-rs/canvas");
const svg = fs.readFileSync(path.join(velo, "web/assets/logo.svg"), "utf8");
const size = 1024, pad = 64; // macOS icons look right with a small margin
const img = await loadImage(Buffer.from(svg.replace("<svg ", `<svg width="${size}" height="${size}" `)));
const c = createCanvas(size, size);
const g = c.getContext("2d");
g.shadowColor = "rgba(0,0,0,0.25)";
g.shadowBlur = 24;
g.shadowOffsetY = 10;
g.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
fs.mkdirSync(path.join(here, "../build"), { recursive: true });
fs.writeFileSync(path.join(here, "../build/icon.png"), c.toBuffer("image/png"));
// Linux: desktops look for 16 to 512 px icons in the hicolor theme (a 1024 px icon alone shows no icon there)
fs.mkdirSync(path.join(here, "../build/icons"), { recursive: true });
for (const n of [16, 24, 32, 48, 64, 128, 256, 512]) {
  const s = createCanvas(n, n);
  const p = n >= 64 ? Math.round(n * pad / size) : 0;
  const im = await loadImage(Buffer.from(svg.replace("<svg ", `<svg width="${n}" height="${n}" `)));
  s.getContext("2d").drawImage(im, p, p, n - p * 2, n - p * 2);
  fs.writeFileSync(path.join(here, `../build/icons/${n}x${n}.png`), s.toBuffer("image/png"));
}
console.log("build/icon.png and build/icons/*.png written");
