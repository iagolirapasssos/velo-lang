# Velo Documentation

Velo is a modern, compiled, high-level programming language designed from scratch to be **easy for beginners** and **powerful for professionals**.

```velo
fn greet(name: str) -> str {
  return "Hello, {name}!"
}
print(greet("world"))
```

## Why Velo?

- **Readable syntax.** No semicolons, no `new`, no boilerplate. Code reads like plain English: `for n in 1..10`, `if x is str`, `not done`.
- **Compiled.** The Velo compiler checks your whole program before it runs. Typos, undefined names and changes to constants are caught with a clear message, the line, and a suggestion.
- **Fast.** Velo compiles to optimized JavaScript, which runs on a JIT engine (V8 or JavaScriptCore). `velo build --exe` produces a single native executable.
- **Works with the languages you know.** Use any JavaScript or npm library directly, run Python code and modules, and embed C++ for heavy work (see [Interoperability](interop.html)).
- **Its own AI library.** Neural networks with training, machine learning, text tools and language model clients in `use ai`. See [Artificial intelligence](ai.html).
- **Batteries included.** 46 standard modules: ai, math, text, json, csv, http, fs, regex, dates, stats, matrices, graphs, testing and more.
- **Runs everywhere.** Terminal on Windows, Linux and macOS, plus the browser playground.
- **Speaks your language.** Compiler and CLI messages in English, Portuguese and Spanish.

## Contents

1. [Getting started](getting-started.html)
2. [Basics: values, variables and operators](basics.html)
3. [Control flow](control-flow.html)
4. [Functions](functions.html)
5. [Collections: lists, maps and sets](collections.html)
6. [Classes and enums](classes.html)
7. [Pattern matching](pattern-matching.html)
8. [Errors](errors.html)
9. [Async programming](async.html)
10. [Modules](modules.html)
11. [Interoperability: JavaScript, Python and C++](interop.html)
12. [Artificial intelligence (ai)](ai.html)
13. [Standard library reference](stdlib.html)
14. [Command line (CLI)](cli.html)
15. [How the compiler works](compiler.html)
16. [Cheat sheet](cheatsheet.html)
