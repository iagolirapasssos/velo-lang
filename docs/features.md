# What VelloScript has

A longer list of what comes with VelloScript. For a first look, see the [README](https://github.com/iagolirapasssos/velo-lang#readme) and [Getting started](getting-started.html).

- **Designed from scratch** for readability: no semicolons, no `new`, string interpolation with formats, ranges, `and`/`or`/`not`.
- **Compiled and checked** before it runs: undefined names (with "did you mean"), changes to constants, misplaced `break`/`return`/`await`, literal type mismatches and unknown modules are compile errors with a code frame.
- **Modern**: classes and inheritance, data classes, enums, pattern matching with guards, async/await, generators, decorators, `defer`, pipes (`|>`), comprehensions, destructuring, optional chaining (`?.`), nil default (`??`), named and default arguments, operator methods, optional types.
- **Fast**: compiles to optimized JavaScript run by a JIT engine, with source maps; `velo build --exe` makes a single native executable.
- **Interoperable**:
  - JavaScript: every JS global and npm package (`use js "lodash" as _`), inline `extern js { }`, and `velo run app.js`.
  - Python: `extern py(vars) { ... }` runs real Python and returns `result`; `use py "numpy" as np`; `velo run script.py`.
  - C++: `extern cpp(vars) { ... }` compiles real C++17 (cached); `use cpp "./fast.cpp"`; `velo run main.cpp`.
- **Its own AI library** (`use ai`): tensors, neural networks with backpropagation and Adam, dropout, saving models, linear regression, KNN, k-means, naive Bayes, TF-IDF, Markov text generation, and clients for OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter and Ollama.
- **Apps, 3D and the web, all in VelloScript**: `ui` (windows and apps with state, inputs, lists, tables, charts; `velo run` opens a window), `g3d` (3D engine written from scratch: WebGL with a software fallback, meshes, lights, orbit camera, .obj models) and `velo.js` (run `<script type="text/velo">` in web pages in place of JavaScript; ready example in the docs).
- **Libraries written in VelloScript**: `use velloquantum` (quantum circuits, based on Qiskit by IBM), `use vellogame` (2D games, based on pygame by Pete Shinners and community), `use vellomobile` (mobile apps, based on Capacitor by the Ionic team), and validate, fraction, complex, cache, markdown, cli and trie. Every function is in the [library reference](libs-reference.html). See [libs/](https://github.com/iagolirapasssos/velo-lang/tree/main/libs) and [THIRD-PARTY-NOTICES.md](https://github.com/iagolirapasssos/velo-lang/blob/main/THIRD-PARTY-NOTICES.md).
- **Apps for Android and iPhone**: `velo mobile` makes the APK, the AAB for the Play Store and the iOS project from a page, on your computer or on GitHub. See [apps](mobile.html).
- **LaTeX and PDF**: `use latex` shows formulas, chemistry and whole documents, and `use pdf` opens, shows, edits, fills in and makes PDF files. Both work without internet, in the terminal, in pages and in apps. See [LaTeX](latex.html) and [PDF](pdf.html).
- **Parallel programs**: `parallel` runs VelloScript functions on every CPU core with shared memory, and on many computers with `velo worker` (see the Ising model examples 20 and 21).
- **Post-quantum cryptography**: `crypto.pq` has ML-KEM (Kyber), ML-DSA (Dilithium), SLH-DSA (SPHINCS+) and X-Wing, the NIST standards, in the terminal, executables and web pages (see example 24 and [post-quantum](post-quantum.html)).
- **Materials**: `tightbinding` computes the electronic, optical, transport and mechanical properties of materials with the tight-binding method, from graphene and nanotubes to silicon, with published parameters. See [libs/tightbinding](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).
- **Science libraries**: `velloscience`, `physics`, `chemistry`, `biology` and `medicine`, transcribed from SciPy, Biopython, lifelines and chempy and checked against them, and usable inside `parallel` workers and clusters (see [Libraries written in VelloScript](velo-libs.html)).
- **52 standard modules**: ai, ui, g3d, dom, parallel, mem, math, text, lists, maps, sets, json, csv, time, date, random, regex, fs, path, os, env, process, http (client and server), url, crypto, base64, uuid, color, vector, matrix, stats, test, log, term, queue, stack, heap, graph, collections, bits, iter, async, events, format, sort, geometry, units, money, storage.
- **Everywhere**: executables for Windows, Linux (x64, ARM64) and macOS (Apple Silicon, Intel), plus a browser playground.
- **Multilingual**: compiler, runtime and CLI messages in English, Portuguese and Spanish (`--lang pt`, or `VELO_LANG`). The website is in all three.
- **Offline AI libraries written in VelloScript**: `learn` (trees, forests, nearest neighbours, regression), `neural`, `vision`, `hearing`, `language` and `agents`, with no internet (see [VelloScript libraries](velo-libs.html)).
