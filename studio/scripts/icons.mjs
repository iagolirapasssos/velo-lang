// Draws build/icon.png (1024 px) from the Velo logo. electron-builder makes the
// Windows .ico and macOS .icns from it. Needs @napi-rs/canvas (a dev dependency of the Velo repository).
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
console.log("build/icon.png written");
