// Preview window of the web version: the program comes from the editor's page through localStorage.
const key = new URLSearchParams(location.search).get("key") || "";
window.studio = {
  web: true,
  platform: "web",
  windowKind: "preview",
  async call(channel) {
    if (channel !== "preview:payload") return null;
    try { return JSON.parse(localStorage.getItem("velo-studio-preview:" + key)); } catch { return null; }
  },
  on() { return () => {}; },
};
import("../preview.js");
