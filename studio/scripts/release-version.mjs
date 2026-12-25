// Decides whether the VelloScript Studio workflow publishes new installers, and with which version.
// VelloScript Studio carries its own copy of the VelloScript compiler, so a new VelloScript means new installers too:
//   - studio/package.json has a version that was never released  -> release that version
//   - the newest release carries an older VelloScript than this commit     -> release the next patch version
// Prints version=..., velo=... and release=true|false (for $GITHUB_OUTPUT). Reads releases with the gh CLI.
import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import { execFileSync } from "node:child_process";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const studioVersion = JSON.parse(fs.readFileSync(path.join(here, "../package.json"), "utf8")).version;
const veloVersion = JSON.parse(fs.readFileSync(path.join(here, "../../package.json"), "utf8")).version;
const cmp = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };

let releases = [];
try {
  const repo = process.env.GITHUB_REPOSITORY || "iagolirapasssos/velo-lang";
  releases = JSON.parse(execFileSync("gh", ["api", `repos/${repo}/releases?per_page=100`], { encoding: "utf8" }))
    .filter((r) => /^studio-v\d+\.\d+\.\d+$/.test(r.tag_name) && !r.draft)
    .map((r) => ({ version: r.tag_name.slice(8), velo: (/Bundled VelloScript: (\d+\.\d+\.\d+)/.exec(r.body || "") || [])[1] || null }))
    .sort((a, b) => cmp(b.version, a.version));
} catch (e) { console.error("Could not read the releases: " + e.message); }

let version = studioVersion, release = false;
const latest = releases[0];
if (process.env.FORCE === "true") release = true;
if (!releases.some((r) => r.version === studioVersion)) release = true;
else if (latest && latest.velo !== veloVersion) {
  const [a, b, c] = latest.version.split(".").map(Number);
  version = `${a}.${b}.${c + 1}`;
  if (cmp(studioVersion, version) > 0) version = studioVersion;
  release = true;
}
if (release && latest && cmp(version, latest.version) < 0) version = latest.version.replace(/\d+$/, (n) => String(+n + 1));
console.log(`version=${version}\nvelo=${veloVersion}\nrelease=${release}`);
