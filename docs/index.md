# VelloScript Documentation

VelloScript is a modern, compiled, high-level programming language designed from scratch to be **easy for beginners** and **powerful for professionals**.

```velo
fn greet(name: str) -> str {
  return "Hello, {name}!"
}
print(greet("world"))
```

## Why VelloScript?

- **Readable syntax.** No semicolons, no `new`, no boilerplate. Code reads like plain English: `for n in 1..10`, `if x is str`, `not done`.
- **Compiled.** The VelloScript compiler checks your whole program before it runs. Typos, undefined names and changes to constants are caught with a clear message, the line, and a suggestion.
- **Fast.** VelloScript compiles to optimized JavaScript, which runs on a JIT engine (V8 or JavaScriptCore). `velo build --exe` produces a single native executable.
- **Works with the languages you know.** Use any JavaScript or npm library directly, run Python code and modules, and embed C++ for heavy work (see [Interoperability](interop.html) and [Using libraries](libraries.html)).
- **Its own AI library.** Neural networks with training, machine learning, text tools and language model clients in `use ai`. See [Artificial intelligence](ai.html).
- **Apps, 3D and web pages in VelloScript.** `ui` for windows and apps, `g3d` for 3D written from scratch, and `velo.js` to use VelloScript in web pages in place of JavaScript.
- **Batteries included.** 52 standard modules: ai, ui, g3d, dom, math, text, json, csv, http, fs, regex, dates, stats, matrices, graphs, testing and more.
- **Runs everywhere.** Terminal on Windows, Linux and macOS, plus the browser playground.
- **Speaks your language.** Compiler and CLI messages in English, Portuguese and Spanish.

## Contents

1. [Getting started](getting-started.html)
2. [What VelloScript has](features.html)
3. [Basics: values, variables and operators](basics.html)
4. [Control flow](control-flow.html)
5. [Functions](functions.html)
6. [Collections: lists, maps and sets](collections.html)
7. [Classes and enums](classes.html)
8. [Pattern matching](pattern-matching.html)
9. [Errors](errors.html)
10. [Async programming](async.html)
11. [Parallel programs: all CPU cores and clusters](parallel.html)
12. [Memory](memory.html)
13. [Modules](modules.html)
14. [Circular modules](circular-modules.html)
15. [Interoperability: JavaScript, Python and C++](interop.html)
16. [Using libraries from other languages](libraries.html)
17. [Python and C++ in the same program](python-and-cpp.html)
18. [Artificial intelligence (ai)](ai.html)
19. [Computer vision and OCR](vision.html)
20. [Graphical interfaces (ui)](ui.html)
21. [3D graphics (g3d)](3d.html)
22. [Web pages in VelloScript (velo.js)](web.html)
23. [Styles for pages: VelloCSS](css.html)
24. [Apps for Android and iPhone](mobile.html)
25. [Games for computers and phones](games.html)
26. [LaTeX: formulas and documents](latex.html)
27. [PDF: open, show, edit and make](pdf.html)
28. [A secure server](server.html)
29. [Standard library reference](stdlib.html)
30. [Post-quantum cryptography: ML-KEM, ML-DSA, SLH-DSA](post-quantum.html)
31. [Libraries written in VelloScript: games, mobile apps, quantum circuits, science and more](velo-libs.html)
32. [Reference of the VelloScript libraries](libs-reference.html)
33. [Reliable research](research.html)
34. [Native functions](native.html)
35. [Optimizations and benchmarks](benchmarks.html)
36. [Making executables](executables.html)
37. [Making programs faster](optimizing.html)
38. [Command line (CLI)](cli.html)
39. [How the compiler works](compiler.html)
40. [Language specification](spec.html)
41. [Cheat sheet](cheatsheet.html)
42. [How to cite VelloScript](citing.html)
