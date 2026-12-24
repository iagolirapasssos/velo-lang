// Names known to the compiler: built-in functions and standard modules.
// Keep in sync with src/runtime/runtime.js (tests check this).

export const BUILTINS = [
  "print", "println", "input", "len", "str", "int", "float", "num", "bool", "type", "range", "list", "dict", "set",
  "abs", "min", "max", "sum", "round", "floor", "ceil", "sqrt", "sorted", "reversed", "enumerate", "zip", "keys",
  "values", "items", "assert", "Error", "panic", "sleep", "repr", "chr", "ord", "hex", "bin", "all", "any",
  "filter", "reduce", "each", "copy", "deepcopy", "hash", "exit", "now", "rand", "isnil",
  "format", "debug", "pi", "inf", "nan", "argv", "tuple", "freeze", "is_int", "is_float", "is_str", "is_list",
  "is_map", "is_fn", "join", "split", "char_list", "clamp", "lerp", "sign", "fetch_json", "fetch_text",
];

export const STD_MODULES = [
  "ai", "ml", "ui", "g3d", "dom", "math", "text", "lists", "maps", "sets", "json", "time", "date", "random", "regex", "fs", "path", "os", "env",
  "http", "url", "crypto", "base64", "uuid", "csv", "color", "vector", "matrix", "stats", "test", "log", "term",
  "queue", "stack", "heap", "graph", "bits", "iter", "async", "events", "format", "sort", "geometry", "units",
  "money", "storage", "process", "string", "collections", "mem", "memory", "parallel",
];

// JavaScript globals that Velo code may use directly (JS compatibility).
export const JS_GLOBALS = [
  "console", "JSON", "Math", "Date", "Promise", "Object", "Array", "Number", "String", "Boolean", "Symbol",
  "Map", "Set", "WeakMap", "WeakSet", "RegExp", "BigInt", "Infinity", "NaN", "globalThis", "setTimeout",
  "clearTimeout", "setInterval", "clearInterval", "fetch", "document", "window", "navigator", "localStorage",
  "process", "Buffer", "TextEncoder", "TextDecoder", "URL", "URLSearchParams", "queueMicrotask", "structuredClone",
  "Uint8Array", "Int32Array", "Float64Array", "Float32Array", "ArrayBuffer", "DataView", "Intl", "Reflect", "Proxy",
  "TypeError", "RangeError", "SyntaxError", "requestAnimationFrame", "performance", "crypto", "alert", "prompt",
  "Worker", "WebSocket", "Blob", "File", "FileReader", "Image", "Audio", "AbortController", "Response", "Request",
  "Headers", "atob", "btoa", "encodeURIComponent", "decodeURIComponent", "isNaN", "isFinite", "parseInt", "parseFloat",
];

export const TYPE_NAMES = ["int", "float", "num", "str", "bool", "list", "map", "fn", "any", "nil", "set", "void", "dict"];

export const JS_RESERVED = new Set([
  "new", "this", "function", "delete", "default", "switch", "case", "do", "const", "typeof", "instanceof", "void",
  "with", "export", "import", "package", "interface", "private", "protected", "public", "arguments", "eval",
  "undefined", "null", "implements", "debugger", "let", "var", "class", "enum", "extends", "super", "yield",
  "await", "static", "in", "of", "true", "false", "return", "throw", "try", "catch", "finally", "while", "for",
  "break", "continue", "if", "else",
]);
