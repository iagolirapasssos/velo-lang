// The VelloScript language in the editor: colors, brackets, completion, hover, signatures,
// outline, go to definition, formatting and live errors from the real VelloScript compiler.
import { compile, tokenize, VeloError, setLang } from "../../../../../src/compiler/index.js";
import API from "../velo-api.gen.json";
import { BUILTIN_DOCS, KEYWORD_DOCS } from "./docs.js";
import { scanSymbols, flattenSymbols } from "./symbols.js";
import { formatVelo } from "./format.js";

export const LANG = "velo";
const BUILTIN_NAMES = API.builtins.map((b) => b.name);
const CONSTANTS = ["true", "false", "nil", "self", "super"];
const KEYWORDS = API.keywords.filter((k) => !CONSTANTS.includes(k));
const EMBED = { js: "javascript", javascript: "javascript", py: "python", python: "python", cpp: "cpp", "c++": "cpp", c: "cpp" };

export const monarch = {
  defaultToken: "",
  tokenPostfix: ".velo",
  keywords: KEYWORDS,
  constants: CONSTANTS,
  builtins: BUILTIN_NAMES,
  typeKeywords: API.types,
  operators: [">>>=", "..=", "**=", "//=", "<<=", ">>=", ">>>", "??=", "&=", "|=", "^=", "...", "?.", "??", "|>", "=>", "->", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "**", "//", "..", "<<", ">>", "&&", "||", "+", "-", "*", "/", "%", "=", "<", ">", "!", "&", "|", "^", "~", "?", "@", ":"],
  symbols: /[=><!~?:&|+\-*/^%.@]+/,
  escapes: /\\(?:[ntr0\\"'{}]|u\{[0-9a-fA-F]+\})/,
  brackets: [
    { open: "{", close: "}", token: "delimiter.curly" },
    { open: "[", close: "]", token: "delimiter.square" },
    { open: "(", close: ")", token: "delimiter.parenthesis" },
  ],
  tokenizer: {
    root: [
      { include: "@whitespace" },
      // extern <lang> { foreign code }: colored with that language
      [/(extern)(\s+)(js|javascript|py|python|cpp|c\+\+|c)(\s*)(\{)([^{}]*)(\})/, ["keyword", "", "namespace", "", "delimiter.curly", "string.embedded", "delimiter.curly"]],
      [/(extern)(\s+)(js|javascript)([^{\n]*)(\{)/, ["keyword", "", "namespace", "", { token: "delimiter.curly", next: "@externJs", nextEmbedded: "javascript" }]],
      [/(extern)(\s+)(py|python)([^{\n]*)(\{)/, ["keyword", "", "namespace", "", { token: "delimiter.curly", next: "@externPy", nextEmbedded: "python" }]],
      [/(extern)(\s+)(cpp|c\+\+|c)([^{\n]*)(\{)/, ["keyword", "", "namespace", "", { token: "delimiter.curly", next: "@externCpp", nextEmbedded: "cpp" }]],
      [/(use)(\s+)(js|py|cpp)(\s+)/, ["keyword", "", "namespace", ""]],
      [/(use)(\s+)([A-Za-z_][\w.]*)/, ["keyword", "", "namespace"]],
      [/(as)(\s+)([A-Za-z_]\w*)/, ["keyword", "", "namespace"]],
      [/(fn)(\s+)([A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*)/, ["keyword", "", "function.declaration"]],
      [/(class|enum|type)(\s+)([A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*)/, ["keyword", "", "type.declaration"]],
      [/(extends)(\s+)([A-Za-z_]\w*)/, ["keyword", "", "type.identifier"]],
      [/@[A-Za-z_]\w*/, "annotation"],
      // raw strings
      [/r"[^"]*"/, "string.raw"],
      [/r'[^']*'/, "string.raw"],
      // calls
      [/[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*(?=\s*\()/, { cases: { "@keywords": "keyword", "@constants": "constant.language", "@builtins": "predefined.function", "~[A-Z][\\w]*": "type.identifier", "@default": "function" } }],
      [/[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*/, { cases: { "@keywords": "keyword", "@constants": "constant.language", "@builtins": "predefined", "@typeKeywords": "type", "~[A-Z][A-Z0-9_]+": "constant", "~[A-Z][\\w]*": "type.identifier", "@default": "identifier" } }],
      // numbers
      [/0[xX][0-9a-fA-F_]+/, "number.hex"],
      [/0[bB][01_]+/, "number.binary"],
      [/0[oO][0-7_]+/, "number.octal"],
      [/\d[\d_]*\.\d[\d_]*(?:[eE][+-]?\d+)?/, "number.float"],
      [/\d[\d_]*(?:[eE][+-]?\d+)?/, "number"],
      // strings
      [/"""/, "string", "@tripleDq"],
      [/'''/, "string", "@tripleSq"],
      [/"/, "string", "@dq"],
      [/'/, "string", "@sq"],
      [/[{}()[\]]/, "@brackets"],
      [/@symbols/, { cases: { "@operators": "operator", "@default": "" } }],
      [/[;,.]/, "delimiter"],
    ],
    whitespace: [
      [/[ \t\r\n]+/, ""],
      [/#\[/, "comment", "@blockComment"],
      [/#.*$/, "comment"],
    ],
    blockComment: [
      [/#\[/, "comment", "@push"],
      [/\]#/, "comment", "@pop"],
      [/[^#\]]+/, "comment"],
      [/[#\]]/, "comment"],
    ],
    dq: [
      [/[^\\"{]+/, "string"],
      [/@escapes/, "string.escape"],
      [/\\./, "string.escape.invalid"],
      [/\{/, { token: "delimiter.interpolation", next: "@interp" }],
      [/"/, "string", "@pop"],
    ],
    sq: [
      [/[^\\'{]+/, "string"],
      [/@escapes/, "string.escape"],
      [/\\./, "string.escape.invalid"],
      [/\{/, { token: "delimiter.interpolation", next: "@interp" }],
      [/'/, "string", "@pop"],
    ],
    tripleDq: [
      [/"""/, "string", "@pop"],
      [/@escapes/, "string.escape"],
      [/\{/, { token: "delimiter.interpolation", next: "@interp" }],
      [/[^\\{"]+/, "string"],
      [/./, "string"],
    ],
    tripleSq: [
      [/'''/, "string", "@pop"],
      [/@escapes/, "string.escape"],
      [/\{/, { token: "delimiter.interpolation", next: "@interp" }],
      [/[^\\{']+/, "string"],
      [/./, "string"],
    ],
    interp: [
      [/\}/, { token: "delimiter.interpolation", next: "@pop" }],
      [/:[<>^]?\d*(?:\.\d+)?[fdxXobe%]?(?=\})/, "string.format"],
      [/\{/, { token: "delimiter.curly", next: "@interpNest" }],
      { include: "@root" },
    ],
    interpNest: [
      [/\}/, { token: "delimiter.curly", next: "@pop" }],
      { include: "@root" },
    ],
    externJs: [[/^\}/, { token: "delimiter.curly", next: "@pop", nextEmbedded: "@pop" }]],
    externPy: [[/^\}/, { token: "delimiter.curly", next: "@pop", nextEmbedded: "@pop" }]],
    externCpp: [[/^\}/, { token: "delimiter.curly", next: "@pop", nextEmbedded: "@pop" }]],
  },
};

export const configuration = {
  comments: { lineComment: "#", blockComment: ["#[", "]#"] },
  brackets: [["{", "}"], ["[", "]"], ["(", ")"]],
  autoClosingPairs: [
    { open: "{", close: "}" },
    { open: "[", close: "]" },
    { open: "(", close: ")" },
    { open: '"', close: '"', notIn: ["string", "comment"] },
    { open: "'", close: "'", notIn: ["string", "comment"] },
    { open: "#[", close: "]#", notIn: ["string"] },
  ],
  surroundingPairs: [
    { open: "{", close: "}" }, { open: "[", close: "]" }, { open: "(", close: ")" },
    { open: '"', close: '"' }, { open: "'", close: "'" },
  ],
  wordPattern: /(-?\d*\.\d\w*)|([^`~!@#%^&*()\-=+[{\]}\\|;:'",.<>/?\s]+)/g,
  indentationRules: {
    increaseIndentPattern: /^.*(\{[^}"'#]*|\([^)"'#]*|\[[^\]"'#]*)$/,
    decreaseIndentPattern: /^\s*[}\])]/,
  },
  folding: { markers: { start: /^\s*#\s*region\b/, end: /^\s*#\s*endregion\b/ } },
  onEnterRules: [],
};

// ---------- helpers ----------
export const moduleAliases = (text) => {
  const out = {};
  for (const m of text.matchAll(/^\s*use\s+([A-Za-z_][\w]*)(?:\s+as\s+([A-Za-z_]\w*))?/gm)) {
    if (["js", "py", "cpp"].includes(m[1])) continue;
    out[m[2] || m[1]] = m[1];
  }
  return out;
};
const sig = (name, params) => `${name}(${(params || []).join(", ")})`;

function findCallAt(text, offset) {
  // walk back to the unmatched "(" and count commas at depth 0
  let depth = 0, commas = 0, inStr = null;
  for (let i = offset - 1; i >= 0; i--) {
    const c = text[i];
    if (inStr) { if (c === inStr && text[i - 1] !== "\\") inStr = null; continue; }
    if (c === '"' || c === "'") { inStr = c; continue; }
    if (c === "\n" && depth === 0 && i < offset - 400) return null;
    if (c === ")" || c === "]" || c === "}") depth++;
    else if (c === "(" || c === "[" || c === "{") {
      if (depth === 0) {
        if (c !== "(") return null;
        const before = text.slice(Math.max(0, i - 120), i);
        const m = /([A-Za-z_][\w]*)(?:\s*\.\s*([A-Za-z_]\w*))?\s*$/.exec(before);
        if (!m) return null;
        return m[2] ? { obj: m[1], name: m[2], arg: commas } : { name: m[1], arg: commas };
      }
      depth--;
    } else if (c === "," && depth === 0) commas++;
  }
  return null;
}

function kindOf(monaco, k) {
  const K = monaco.languages.CompletionItemKind;
  return { function: K.Function, method: K.Method, class: K.Class, constant: K.Constant, variable: K.Variable, module: K.Module, keyword: K.Keyword, snippet: K.Snippet, field: K.Field, enum: K.Enum }[k] || K.Text;
}

export const SNIPPETS = [
  ["fn", "fn ${1:name}(${2:args}) {\n\t$0\n}", "Function"],
  ["fne", "fn ${1:name}(${2:args}) = ${0:expr}", "One-line function"],
  ["afn", "async fn ${1:name}(${2:args}) {\n\t$0\n}", "Async function"],
  ["if", "if ${1:condition} {\n\t$0\n}", "If"],
  ["ife", "if ${1:condition} {\n\t$2\n} else {\n\t$0\n}", "If / else"],
  ["for", "for ${1:x} in ${2:items} {\n\t$0\n}", "For loop"],
  ["fori", "for ${1:i} in ${2:0}..${3:10} {\n\t$0\n}", "For over a range"],
  ["forkv", "for ${1:k}, ${2:v} in ${3:map} {\n\t$0\n}", "For over a map"],
  ["while", "while ${1:condition} {\n\t$0\n}", "While loop"],
  ["loop", "loop {\n\t$0\n\tbreak\n}", "Loop"],
  ["match", "match ${1:value} {\n\t${2:0} => ${3:\"zero\"},\n\t_ => ${0:\"other\"}\n}", "Match"],
  ["class", "class ${1:Name} {\n\t${2:x} = ${3:0}\n\n\tfn init(${4}) {\n\t\t$0\n\t}\n}", "Class"],
  ["enum", "enum ${1:Name} { ${2:A}, ${0:B} }", "Enum"],
  ["try", "try {\n\t$1\n} catch e {\n\tprint(e.message)$0\n}", "Try / catch"],
  ["use", "use ${0:math}", "Import a module"],
  ["main", "fn main() {\n\t$0\n}\n\nmain()", "Main function"],
  ["test", "use test\n\ntest.run(\"${1:name}\", fn() {\n\ttest.equal(${2:1 + 1}, ${3:2})$0\n})\ntest.summary()", "Unit test"],
  ["print", "print(\"${1:text} {${2:value}}\")", "Print with interpolation"],
  ["extern", "extern ${1|js,py,cpp|} {\n\t$0\n}", "Code in another language"],
];

// ---------- registration ----------
export function registerVelo(monaco, host) {
  monaco.languages.register({ id: LANG, extensions: [".velo", ".vello"], aliases: ["VelloScript", "velo"], mimetypes: ["text/x-velo"] });
  monaco.languages.setMonarchTokensProvider(LANG, monarch);
  monaco.languages.setLanguageConfiguration(LANG, {
    ...configuration,
    onEnterRules: [
      { beforeText: /^\s*#(?!\[).*$/, afterText: /^\s*$/, action: { indentAction: monaco.languages.IndentAction.None } },
      { beforeText: /[{[(]\s*$/, afterText: /^\s*[}\])]/, action: { indentAction: monaco.languages.IndentAction.IndentOutdent } },
    ],
  });

  const symbolsCache = new WeakMap();
  const symbolsOf = (model) => {
    const v = model.getVersionId();
    const c = symbolsCache.get(model);
    if (c && c.v === v) return c.s;
    const s = scanSymbols(model.getValue());
    symbolsCache.set(model, { v, s });
    return s;
  };
  host.symbolsOf = symbolsOf;

  // completion
  monaco.languages.registerCompletionItemProvider(LANG, {
    triggerCharacters: [".", " ", "\"", "/"],
    provideCompletionItems(model, position) {
      const line = model.getLineContent(position.lineNumber);
      const before = line.slice(0, position.column - 1);
      const word = model.getWordUntilPosition(position);
      const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
      const items = [];
      const add = (label, kind, insertText, detail, documentation, opts = {}) => items.push({ label, kind: kindOf(monaco, kind), insertText: insertText ?? label, detail, documentation: documentation ? { value: documentation } : undefined, range, ...opts });

      // use "./file" : local modules
      const useStr = /^\s*use\s+"([^"]*)$/.exec(before);
      if (useStr && host.workspaceFiles) {
        for (const f of host.workspaceFiles(model.uri, useStr[1])) add(f, "module", f, "local module");
        return { suggestions: items };
      }
      // use <module>
      if (/^\s*use\s+[A-Za-z_]*$/.test(before)) {
        for (const [name, m] of Object.entries(API.modules)) add(name, "module", name, "standard module", m.description);
        add("js", "keyword", "js \"${1:package}\" as ${0:name}", "JavaScript package", "Use a JavaScript (npm) package.", { insertTextRules: 4 });
        add("py", "keyword", "py \"${1:module}\" as ${0:name}", "Python module", "Use a Python module (needs Python installed).", { insertTextRules: 4 });
        add("cpp", "keyword", "cpp \"${1:file.cpp}\" as ${0:name}", "C++ code", "Use C++ code (needs a C++ compiler).", { insertTextRules: 4 });
        return { suggestions: items };
      }
      // module.member  /  value.method
      const dot = /([A-Za-z_][\w]*)\s*\.\s*[A-Za-z_]*$/.exec(before);
      if (dot) {
        const aliases = moduleAliases(model.getValue());
        const mod = aliases[dot[1]];
        if (mod && API.modules[mod]) {
          for (const m of API.modules[mod].members) {
            if (m.kind === "constant") add(m.name, "constant", m.name, `${mod}.${m.name}`, m.value != null ? "`" + m.value + "`" : undefined);
            else add(m.name, m.kind === "class" ? "class" : "function", m.params && m.params.length ? `${m.name}($0)` : `${m.name}()`, `${mod}.${sig(m.name, m.params)}`, undefined, { insertTextRules: 4, command: { id: "editor.action.triggerParameterHints" } });
          }
          return { suggestions: items };
        }
        // class members of user classes, then list and string methods
        const syms = flattenSymbols(symbolsOf(model));
        const seen = new Set();
        for (const s of syms) if (s.parent && !seen.has(s.name)) { seen.add(s.name); add(s.name, s.kind === "function" ? "method" : "field", s.kind === "function" ? `${s.name}($0)` : s.name, s.parent + "." + (s.signature || s.name), undefined, { insertTextRules: 4 }); }
        for (const [group, list] of [["list", API.methods.list], ["str", API.methods.str]]) {
          for (const m of list) if (!seen.has(m.name)) { seen.add(m.name); add(m.name, "method", m.params.length ? `${m.name}($0)` : `${m.name}()`, `${group}.${sig(m.name, m.params)}`, undefined, { insertTextRules: 4, sortText: "z" + m.name }); }
        }
        return { suggestions: items };
      }
      // no keyword list inside strings and comments
      const toks = monaco.editor.tokenize(line, LANG)[0] || [];
      let here = "";
      for (const tk of toks) if (tk.offset < position.column - 1) here = tk.type;
      if (/^(string|comment)/.test(here) && !/interpolation/.test(here)) return { suggestions: [] };

      for (const [prefix, body, desc] of SNIPPETS) add(prefix, "snippet", body, desc, "```velo\n" + body.replace(/\$\{\d+(?::([^}]*))?\}/g, "$1").replace(/\$\{\d+\|([^,|]*)[^}]*\}/g, "$1").replace(/\$\d/g, "") + "\n```", { insertTextRules: 4, sortText: "b" + prefix });
      for (const k of API.keywords) add(k, "keyword", k, "keyword", KEYWORD_DOCS[k], { sortText: "c" + k });
      for (const b of API.builtins) {
        if (b.kind === "function") add(b.name, "function", b.params.length ? `${b.name}($0)` : `${b.name}()`, sig(b.name, b.params), BUILTIN_DOCS[b.name], { insertTextRules: 4, sortText: "d" + b.name, command: { id: "editor.action.triggerParameterHints" } });
        else add(b.name, "constant", b.name, "built-in", BUILTIN_DOCS[b.name], { sortText: "d" + b.name });
      }
      for (const alias of Object.keys(moduleAliases(model.getValue()))) add(alias, "module", alias, "module", undefined, { sortText: "a" + alias });
      // names from this file
      const seen = new Set([...API.keywords, ...BUILTIN_NAMES]);
      for (const s of flattenSymbols(symbolsOf(model))) {
        if (seen.has(s.name) || s.parent) continue;
        seen.add(s.name);
        const k = s.kind === "function" ? "function" : s.kind === "class" ? "class" : s.kind === "enum" ? "enum" : "variable";
        add(s.name, k, k === "function" ? `${s.name}($0)` : s.name, s.signature || k, s.doc, { insertTextRules: 4, sortText: "a" + s.name });
      }
      // other words in open files
      for (const w of host.documentWords ? host.documentWords(model) : []) {
        if (seen.has(w) || w === word.word) continue;
        seen.add(w);
        add(w, "text", w, undefined, undefined, { sortText: "y" + w });
      }
      return { suggestions: items };
    },
  });

  // hover
  monaco.languages.registerHoverProvider(LANG, {
    provideHover(model, position) {
      const w = model.getWordAtPosition(position);
      if (!w) return null;
      const line = model.getLineContent(position.lineNumber);
      const before = line.slice(0, w.startColumn - 1);
      const range = new monaco.Range(position.lineNumber, w.startColumn, position.lineNumber, w.endColumn);
      const md = (s) => ({ range, contents: s.map((v) => ({ value: v })) });
      const dot = /([A-Za-z_]\w*)\s*\.\s*$/.exec(before);
      if (dot) {
        const mod = moduleAliases(model.getValue())[dot[1]];
        const m = mod && API.modules[mod] && API.modules[mod].members.find((x) => x.name === w.word);
        if (m) return md(["```velo\n" + (m.kind === "constant" ? `${mod}.${m.name} = ${m.value}` : `${mod}.${sig(m.name, m.params)}`) + "\n```", `From the \`${mod}\` module.`]);
      }
      if (/^\s*use\s+$/.test(before) && API.modules[w.word]) return md([`**module ${w.word}**`, API.modules[w.word].description + `\n\n${API.modules[w.word].members.length} names.`]);
      const local = flattenSymbols(symbolsOf(model)).find((s) => s.name === w.word && (!dot || s.parent));
      if (local) return md(["```velo\n" + (local.signature ? (local.kind === "function" ? "fn " : "") + local.signature : `${local.kind} ${local.name}`) + "\n```", ...(local.doc ? [local.doc] : [])]);
      const b = API.builtins.find((x) => x.name === w.word);
      if (b && !dot) return md(["```velo\n" + (b.kind === "function" ? sig(b.name, b.params) : b.name) + "\n```", BUILTIN_DOCS[b.name] || "Built-in."]);
      if (KEYWORD_DOCS[w.word] && !dot) return md([`**${w.word}** (keyword)`, KEYWORD_DOCS[w.word]]);
      const ws = host.workspaceSymbol && host.workspaceSymbol(w.word, model.uri);
      if (ws) return md(["```velo\n" + (ws.signature ? (ws.kind === "function" ? "fn " : "") + ws.signature : `${ws.kind} ${ws.name}`) + "\n```", `Defined in \`${ws.rel}\`, line ${ws.line}.` + (ws.doc ? "\n\n" + ws.doc : "")]);
      return null;
    },
  });

  // signature help
  monaco.languages.registerSignatureHelpProvider(LANG, {
    signatureHelpTriggerCharacters: ["(", ","],
    signatureHelpRetriggerCharacters: [","],
    provideSignatureHelp(model, position) {
      const offset = model.getOffsetAt(position);
      const call = findCallAt(model.getValue(), offset);
      if (!call) return null;
      let label = null, params = [], doc = "";
      if (call.obj) {
        const mod = moduleAliases(model.getValue())[call.obj];
        const m = mod && API.modules[mod] && API.modules[mod].members.find((x) => x.name === call.name);
        if (m) { params = m.params || []; label = `${mod}.${sig(m.name, params)}`; }
        else {
          const meth = [...API.methods.list, ...API.methods.str].find((x) => x.name === call.name);
          const own = flattenSymbols(symbolsOf(model)).find((s) => s.name === call.name && s.parent && s.params);
          if (own) { params = own.params; label = own.signature; doc = own.doc || ""; }
          else if (meth) { params = meth.params; label = sig(meth.name, params); }
        }
      } else {
        const own = flattenSymbols(symbolsOf(model)).find((s) => s.name === call.name && s.params);
        const ws = !own && host.workspaceSymbol && host.workspaceSymbol(call.name, model.uri);
        const b = API.builtins.find((x) => x.name === call.name && x.kind === "function");
        const cls = flattenSymbols(symbolsOf(model)).find((s) => s.name === "init" && s.parent === call.name);
        if (own) { params = own.params; label = own.signature; doc = own.doc || ""; }
        else if (cls) { params = cls.params; label = `${call.name}(${params.join(", ")})`; }
        else if (ws && ws.params) { params = ws.params; label = ws.signature; doc = ws.doc || ""; }
        else if (b) { params = b.params; label = sig(b.name, params); doc = BUILTIN_DOCS[b.name] || ""; }
      }
      if (!label) return null;
      let pos = label.indexOf("(") + 1;
      const parameters = params.map((p) => { const start = label.indexOf(p, pos); const r = { label: start >= 0 ? [start, start + p.length] : p }; pos = start + p.length; return r; });
      const variadic = params.length && params[params.length - 1].startsWith("...");
      const active = variadic ? Math.min(call.arg, params.length - 1) : call.arg;
      return { value: { signatures: [{ label, documentation: doc ? { value: doc } : undefined, parameters }], activeSignature: 0, activeParameter: active }, dispose() {} };
    },
  });

  // outline, breadcrumbs and Go to Symbol (Ctrl+R / Ctrl+Shift+O)
  monaco.languages.registerDocumentSymbolProvider(LANG, {
    displayName: "VelloScript",
    provideDocumentSymbols(model) {
      const SK = monaco.languages.SymbolKind;
      const conv = (s) => ({
        name: s.name,
        detail: s.signature || "",
        kind: { function: s.parent ? SK.Method : SK.Function, class: SK.Class, enum: SK.Enum, variable: SK.Variable, constant: SK.Constant, field: SK.Field, member: SK.EnumMember }[s.kind] || SK.Variable,
        range: new monaco.Range(s.line, 1, s.endLine || s.line, model.getLineMaxColumn(s.endLine || s.line)),
        selectionRange: new monaco.Range(s.line, s.col, s.line, s.col + s.name.length),
        tags: [],
        children: (s.children || []).map(conv),
      });
      return symbolsOf(model).map(conv);
    },
  });

  // go to definition (F12, Ctrl+click)
  monaco.languages.registerDefinitionProvider(LANG, {
    provideDefinition(model, position) {
      const line = model.getLineContent(position.lineNumber);
      const useM = /^\s*use\s+"([^"]+)"/.exec(line);
      if (useM && host.resolveImport) {
        const target = host.resolveImport(model.uri, useM[1]);
        if (target) return { uri: target, range: new monaco.Range(1, 1, 1, 1) };
      }
      const w = model.getWordAtPosition(position);
      if (!w) return null;
      const before = line.slice(0, w.startColumn - 1);
      const isMember = /\.\s*$/.test(before);
      const local = flattenSymbols(symbolsOf(model)).filter((s) => s.name === w.word && (isMember ? s.parent : true));
      if (local.length) return local.map((s) => ({ uri: model.uri, range: new monaco.Range(s.line, s.col, s.line, s.col + s.name.length) }));
      let ws = host.workspaceSymbols ? host.workspaceSymbols(w.word) : [];
      const fit = ws.filter((s) => (isMember ? s.parent : !s.parent));
      if (fit.length) ws = fit;
      if (ws && ws.length) return ws.map((s) => ({ uri: s.uri, range: new monaco.Range(s.line, s.col, s.line, s.col + s.name.length) }));
      return null;
    },
  });

  // highlight the other uses of the name under the cursor
  monaco.languages.registerDocumentHighlightProvider(LANG, {
    provideDocumentHighlights(model, position) {
      const w = model.getWordAtPosition(position);
      if (!w || KEYWORDS.includes(w.word)) return [];
      return model.findMatches(`\\b${w.word.replace(/[$]/g, "\\$")}\\b`, false, true, true, null, false, 2000).map((m) => ({ range: m.range, kind: 0 }));
    },
  });

  // rename symbol (F2) inside the file
  monaco.languages.registerRenameProvider(LANG, {
    provideRenameEdits(model, position, newName) {
      const w = model.getWordAtPosition(position);
      if (!w) return null;
      if (!/^[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*$/.test(newName) || API.keywords.includes(newName)) return { edits: [], rejectReason: "Not a valid VelloScript name." };
      const edits = [];
      for (const m of model.findMatches(`\\b${w.word}\\b`, false, true, true, null, false, 10000)) {
        const tok = monaco.editor.tokenize(model.getLineContent(m.range.startLineNumber), LANG)[0] || [];
        let t = "";
        for (const tk of tok) if (tk.offset <= m.range.startColumn - 1) t = tk.type;
        if (/string|comment/.test(t)) continue;
        edits.push({ resource: model.uri, versionId: model.getVersionId(), textEdit: { range: m.range, text: newName } });
      }
      return { edits };
    },
    resolveRenameLocation(model, position) {
      const w = model.getWordAtPosition(position);
      if (!w || API.keywords.includes(w.word)) return { range: new monaco.Range(1, 1, 1, 1), text: "", rejectReason: "Place the cursor on a name to rename it." };
      return { range: new monaco.Range(position.lineNumber, w.startColumn, position.lineNumber, w.endColumn), text: w.word };
    },
  });

  // formatting (Ctrl+Alt+F / Shift+Alt+F)
  const formatter = {
    provideDocumentFormattingEdits(model, options) {
      const out = formatVelo(model.getValue(), { tabSize: options.tabSize, insertSpaces: options.insertSpaces });
      if (out == null || out === model.getValue()) return [];
      return [{ range: model.getFullModelRange(), text: out }];
    },
  };
  monaco.languages.registerDocumentFormattingEditProvider(LANG, formatter);

  // color decorators for hex colors in strings ("#ff8800")
  monaco.languages.registerColorProvider(LANG, {
    provideDocumentColors(model) {
      const out = [];
      for (const m of model.findMatches("[\"']#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})[\"']", false, true, false, null, true, 500)) {
        let h = m.matches[1];
        if (h.length === 3) h = h.split("").map((c) => c + c).join("");
        out.push({ color: { red: parseInt(h.slice(0, 2), 16) / 255, green: parseInt(h.slice(2, 4), 16) / 255, blue: parseInt(h.slice(4, 6), 16) / 255, alpha: 1 }, range: new monaco.Range(m.range.startLineNumber, m.range.startColumn + 1, m.range.endLineNumber, m.range.endColumn - 1) });
      }
      return out;
    },
    provideColorPresentations(model, info) {
      const hx = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
      return [{ label: "#" + hx(info.color.red) + hx(info.color.green) + hx(info.color.blue) }];
    },
  });

  return { formatter };
}

// ---------- live errors ----------
/** Compile the text with the real VelloScript compiler and return problems as editor markers. */
export function veloDiagnostics(text, file, lang) {
  setLang(lang || "en");
  try {
    compile(text, { file, checks: true });
    return [];
  } catch (e) {
    if (!(e instanceof VeloError) && !(e && e.line)) return [];
    const line = Math.max(1, e.line || 1), col = Math.max(1, e.col || 1);
    const lines = text.split("\n");
    const lt = lines[line - 1] || "";
    const m = /^[\w\u00C0-\uFFFF]+|^\S/.exec(lt.slice(col - 1));
    return [{ severity: 8, message: e.message, startLineNumber: line, startColumn: col, endLineNumber: line, endColumn: col + (m ? m[0].length : 1), source: "velo" }];
  }
}

export { tokenize, API };
