// Finds, installs and removes extensions, and reads files inside an extension's own folder.
// Extension code itself never runs here: it runs in the window's extension host (a Web Worker).
"use strict";
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const { unzipSync } = require("fflate");

const NAME_RE = /^[a-z0-9][a-z0-9-]{0,62}$/;

function readManifest(dir) {
  const file = path.join(dir, "package.json");
  const m = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!m.name || !NAME_RE.test(m.name)) throw new Error(`"name" must be lowercase letters, digits and dashes (in ${file})`);
  if (!m.version) throw new Error(`"version" is missing (in ${file})`);
  const publisher = m.publisher && NAME_RE.test(m.publisher) ? m.publisher : "local";
  return { ...m, publisher, id: `${publisher}.${m.name}` };
}

function scan(dir, builtin) {
  const out = [];
  let ents = [];
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const ent of ents) {
    if (!ent.isDirectory() || ent.name.startsWith(".")) continue;
    const extDir = path.join(dir, ent.name);
    try {
      const manifest = readManifest(extDir);
      let readme = null;
      for (const r of ["README.md", "readme.md", "README"]) { try { readme = fs.readFileSync(path.join(extDir, r), "utf8").slice(0, 60000); break; } catch {} }
      out.push({ id: manifest.id, dir: extDir, builtin, manifest, readme });
    } catch (err) {
      out.push({ id: "invalid:" + ent.name, dir: extDir, builtin, error: String(err.message || err) });
    }
  }
  return out;
}

/** Resolve a path inside an extension folder, refusing anything outside it. */
function inside(extDir, rel) {
  const p = path.normalize(path.join(extDir, rel));
  if (p !== extDir && !p.startsWith(extDir + path.sep)) throw new Error("Extensions can only read their own files.");
  return p;
}

const TEMPLATE_JS = `// {{displayName}}: a VelloScript Studio extension.
// The API reference is in the editor: Help > Extension API, or docs/EXTENSIONS.md in the VelloScript repository.

/** Called once, when the extension starts. */
export function activate(context) {
  // A command shows up in the Command Palette (Ctrl+Shift+P) under the title in package.json.
  context.subscriptions.push(
    velo.commands.registerCommand("{{name}}.hello", async () => {
      const editor = await velo.window.getActiveEditor();
      const where = editor ? editor.document.fileName : "no file";
      const pick = await velo.window.showInformationMessage("Hello from {{displayName}}! Active file: " + where, "Insert a comment");
      if (pick === "Insert a comment" && editor) {
        await editor.edit((b) => b.insert({ line: 1, column: 1 }, "# written by {{displayName}}\\n"));
      }
    })
  );

  // A status bar item.
  const item = velo.window.createStatusBarItem("right", 10);
  item.text = "{{displayName}}";
  item.icon = "extension";
  item.command = "{{name}}.hello";
  item.show();
  context.subscriptions.push(item);

  // Completion for VelloScript files.
  context.subscriptions.push(
    velo.languages.registerCompletionItemProvider("velo", {
      provideCompletionItems(document, position) {
        return [{ label: "hello_world", kind: "snippet", insertText: 'print("Hello, \${1:world}!")', documentation: "Prints a greeting." }];
      },
    })
  );
}

/** Called when the extension is turned off or the editor closes. */
export function deactivate() {}
`;

function scaffold(userDir, name, displayName) {
  if (!NAME_RE.test(name)) throw new Error("Use lowercase letters, digits and dashes for the name.");
  const dir = path.join(userDir, name);
  if (fs.existsSync(dir)) throw new Error("An extension with that name already exists.");
  fs.mkdirSync(dir, { recursive: true });
  const manifest = {
    name, displayName, version: "0.1.0", publisher: "local", description: "A new VelloScript Studio extension.",
    engines: { "velo-studio": "^1.0.0" },
    main: "extension.js",
    activationEvents: ["onStartup"],
    contributes: {
      commands: [{ command: `${name}.hello`, title: "Say Hello", category: displayName, icon: "waving_hand" }],
      keybindings: [{ command: `${name}.hello`, key: "ctrl+alt+h", mac: "cmd+alt+h" }],
      snippets: [{ language: "velo", path: "snippets.json" }],
    },
  };
  fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(manifest, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "extension.js"), TEMPLATE_JS.replaceAll("{{name}}", name).replaceAll("{{displayName}}", displayName));
  fs.writeFileSync(path.join(dir, "snippets.json"), JSON.stringify({ "Print a box": { prefix: "box", body: ['print("+" + "-" * ${1:10} + "+")'], description: "A line of dashes" } }, null, 2) + "\n");
  fs.writeFileSync(path.join(dir, "README.md"), `# ${displayName}\n\nA VelloScript Studio extension. Edit \`extension.js\`, then run **Developer: Reload Extensions** (Ctrl+Shift+P).\n`);
  return dir;
}

async function install(userDir, source) {
  let tmp = null, root;
  const st = await fsp.stat(source);
  if (st.isDirectory()) root = source;
  else {
    const files = unzipSync(new Uint8Array(await fsp.readFile(source)));
    tmp = path.join(userDir, ".installing-" + Date.now());
    for (const [name, data] of Object.entries(files)) {
      if (name.endsWith("/")) continue;
      const dest = inside(tmp, name.replace(/^\/+/, ""));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, data);
    }
    // a zip may hold the extension at its top or inside one folder
    root = tmp;
    if (!fs.existsSync(path.join(tmp, "package.json"))) {
      const subs = fs.readdirSync(tmp, { withFileTypes: true }).filter((d) => d.isDirectory());
      const hit = subs.find((d) => fs.existsSync(path.join(tmp, d.name, "package.json")));
      if (hit) root = path.join(tmp, hit.name);
    }
  }
  try {
    const m = readManifest(root);
    const dest = path.join(userDir, m.name);
    if (path.resolve(dest) === path.resolve(root)) return m.id;
    await fsp.rm(dest, { recursive: true, force: true });
    await fsp.mkdir(userDir, { recursive: true });
    await fsp.cp(root, dest, { recursive: true, filter: (p) => !/[\\/](node_modules|\.git)([\\/]|$)/.test(p.slice(root.length)) });
    return m.id;
  } finally {
    if (tmp) await fsp.rm(tmp, { recursive: true, force: true });
  }
}

function register(handle, { builtinDir, userDir }) {
  const all = () => [...scan(builtinDir, true), ...scan(userDir, false)];
  const find = (id) => {
    const ext = all().find((x) => x.id === id);
    if (!ext) throw new Error("No such extension: " + id);
    return ext;
  };
  handle("ext:list", () => {
    fs.mkdirSync(userDir, { recursive: true });
    return all();
  });
  handle("ext:read", (e, id, rel) => fs.readFileSync(inside(find(id).dir, rel), "utf8"));
  handle("ext:install", (e, source) => install(userDir, source));
  handle("ext:uninstall", async (e, id) => {
    const ext = find(id);
    if (ext.builtin) throw new Error("Built-in extensions can be turned off, not removed.");
    await fsp.rm(ext.dir, { recursive: true, force: true });
  });
  handle("ext:scaffold", (e, name, displayName) => scaffold(userDir, name, displayName || name));
  handle("ext:dir", () => { fs.mkdirSync(userDir, { recursive: true }); return userDir; });
}

module.exports = { register, scan, inside, install, scaffold, readManifest };
