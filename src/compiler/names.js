// Names known to the compiler: built-in functions and standard modules.
// Keep in sync with src/runtime/runtime.js (tests check this).

export const BUILTINS = [
  "bigint",
  "print", "println", "input", "len", "str", "int", "float", "num", "bool", "type", "range", "list", "dict", "set",
  "abs", "min", "max", "sum", "round", "floor", "ceil", "sqrt", "sorted", "reversed", "enumerate", "zip", "keys",
  "values", "items", "assert", "Error", "panic", "sleep", "repr", "chr", "ord", "hex", "bin", "all", "any",
  "filter", "reduce", "each", "copy", "deepcopy", "hash", "exit", "now", "rand", "isnil", "same", "is_object", "to_js",
  "format", "debug", "pi", "inf", "nan", "argv", "tuple", "freeze", "is_int", "is_float", "is_str", "is_list",
  "is_map", "is_fn", "join", "split", "char_list", "clamp", "lerp", "sign", "fetch_json", "fetch_text",
];

export const STD_MODULES = [
  "ai", "ml", "ui", "g3d", "dom", "math", "text", "lists", "maps", "sets", "json", "time", "date", "random", "regex", "fs", "path", "os", "env",
  "http", "url", "crypto", "base64", "uuid", "csv", "color", "vector", "matrix", "stats", "test", "log", "term",
  "queue", "stack", "heap", "graph", "bits", "iter", "async", "events", "format", "sort", "geometry", "units",
  "money", "storage", "process", "string", "collections", "mem", "memory", "parallel",
];

// Libraries written in VelloScript itself (folder libs/ of the repository): `use velloquantum` loads libs/velloquantum/velloquantum.velo.
// They come with the velo command, executables and the web playground.
export const VELO_LIBS = {
  vellomobile: "vellomobile/vellomobile.velo", vellogame: "vellogame/vellogame.velo", velloquantum: "velloquantum/velloquantum.velo",
  validate: "extra/validate.velo", fraction: "extra/fraction.velo", complex: "extra/complex.velo", cache: "extra/cache.velo",
  markdown: "extra/markdown.velo", cli: "extra/cli.velo", trie: "extra/trie.velo",
  // style sheets for web pages (libs/vellocss)
  vellocss: "vellocss/vellocss.velo",
  // small ones (libs/simple) and larger ones (libs/advanced)
  template: "simple/template.velo", i18n: "simple/i18n.velo", semver: "simple/semver.velo", router: "simple/router.velo",
  machine: "simple/machine.velo", diff: "simple/diff.velo", cron: "simple/cron.velo",
  charts: "advanced/charts.velo", qrcode: "advanced/qrcode.velo", frame: "advanced/frame.velo", symbolic: "advanced/symbolic.velo",
  solver: "advanced/solver.velo", robotics: "advanced/robotics.velo", search: "advanced/search.velo", zip: "advanced/zip.velo", png: "advanced/png.velo", jpeg: "advanced/jpeg.velo", latex: "latex/latex.velo", pdf: "pdf/pdf.velo",
  // science (libs/science): research tools transcribed from SciPy, Biopython, lifelines and chempy
  velloscience: "science/velloscience.velo", linalg: "science/linalg.velo", physics: "science/physics.velo", chemistry: "science/chemistry.velo",
  biology: "science/biology.velo", medicine: "science/medicine.velo",
  // materials (libs/tightbinding): the tight-binding method, from the bands to phonons
  tightbinding: "tightbinding/tightbinding.velo",
  learn: "offline-ai/learn.velo", neural: "offline-ai/neural.velo", vision: "offline-ai/vision.velo", hearing: "offline-ai/hearing.velo",
  language: "offline-ai/language.velo", agents: "offline-ai/agents.velo",
  // computer vision with the names of OpenCV (libs/vellocv), and text read from pictures
  vellocv: "vellocv/vellocv.velo", ocr: "offline-ai/ocr.velo",
  // the names these four had before 1.7.0 (those of the projects they follow): programs that use them keep working
  capacitor: "vellomobile/vellomobile.velo", pygame: "vellogame/vellogame.velo", qiskit: "velloquantum/velloquantum.velo", scipy: "science/velloscience.velo",
};

// JavaScript globals that VelloScript code may use directly (JS compatibility).
export const JS_GLOBALS = [
  "console", "JSON", "Math", "Date", "Promise", "Object", "Array", "Number", "String", "Boolean", "Symbol",
  "Map", "Set", "WeakMap", "WeakSet", "RegExp", "BigInt", "Infinity", "NaN", "globalThis", "setTimeout",
  "clearTimeout", "setInterval", "clearInterval", "fetch", "document", "window", "navigator", "localStorage",
  "process", "Buffer", "TextEncoder", "TextDecoder", "URL", "URLSearchParams", "queueMicrotask", "structuredClone",
  "Uint8Array", "Int32Array", "Float64Array", "Float32Array", "ArrayBuffer", "DataView", "Intl", "Reflect", "Proxy",
  "TypeError", "RangeError", "SyntaxError", "requestAnimationFrame", "performance", "crypto", "alert", "prompt",
  "Worker", "WebSocket", "Blob", "File", "FileReader", "Image", "Audio", "AbortController", "Response", "Request",
  "Headers", "atob", "btoa", "encodeURIComponent", "decodeURIComponent", "isNaN", "isFinite", "parseInt", "parseFloat",
  "cancelAnimationFrame", "location", "history", "screen", "Event", "CustomEvent", "EventTarget", "KeyboardEvent", "MouseEvent",
  "PointerEvent", "HTMLElement", "HTMLCanvasElement", "HTMLVideoElement", "Element", "Node", "DOMParser", "DOMException",
  "FormData", "ReadableStream", "WritableStream", "TransformStream", "CompressionStream", "DecompressionStream",
  "ResizeObserver", "IntersectionObserver", "MutationObserver", "OffscreenCanvas", "ImageData", "Path2D", "AudioContext",
  "MediaRecorder", "MediaStream", "RTCPeerConnection", "BroadcastChannel", "MessageChannel", "SharedWorker", "Notification",
  "Int8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array", "Uint32Array", "BigInt64Array", "BigUint64Array",
  "SharedArrayBuffer", "Atomics", "WeakRef", "AggregateError", "ReferenceError", "EvalError", "URIError",
];

export const TYPE_NAMES = ["int", "float", "num", "str", "bool", "list", "map", "fn", "any", "nil", "set", "void", "dict"];

export const JS_RESERVED = new Set([
  "new", "this", "function", "delete", "default", "switch", "case", "do", "const", "typeof", "instanceof", "void",
  "with", "export", "import", "package", "interface", "private", "protected", "public", "arguments", "eval",
  "undefined", "null", "implements", "debugger", "let", "var", "class", "enum", "extends", "super", "yield",
  "await", "static", "in", "of", "true", "false", "return", "throw", "try", "catch", "finally", "while", "for",
  "break", "continue", "if", "else",
]);
