# How the compiler works

The VelloScript compiler is written from scratch. It has four stages:

1. **Lexer** (`src/compiler/lexer.js`) reads characters and produces tokens: names, numbers, strings with `{}` parts, operators and line ends. Newlines end statements, except inside brackets, after an operator, or before a line that starts with `.` or `|>`.
2. **Parser** (`src/compiler/parser.js`) is a hand-written recursive descent parser with operator precedence. It builds a syntax tree.
3. **Checker and code generator** (`src/compiler/codegen.js`) walks the tree with scopes. It reports undefined names (with suggestions), changes to `let` constants, duplicated names, `break` outside loops, `await` outside `async fn`, type mismatches in literals, and unknown modules. It then emits modern JavaScript.
4. **Runtime** (`src/runtime/`) provides the built-in functions, the 52 standard modules, structural equality, safe indexing, formatting and the bridges to Python and C++.

## Speed

The compiler works out the types of values when it can: numbers and text written in the code, variables that only ever receive numbers, loop counters, function parameters and results with a type, and class fields with a type (`x: float = 0.0`). Where the type is known, it emits plain machine-friendly arithmetic instead of general helpers.

Measured with `node bench/run.mjs` (median of 5 runs, Node.js 22, milliseconds):

| Program | VelloScript 1.0 first build | VelloScript now | Hand-written JavaScript |
|---|---|---|---|
| loops (20 million steps) | 129 | 49 | 48 |
| nbody physics (typed fields) | 240 | 21 | 19 |
| strings (300k items) | 128 | 109 | 79 |
| lists (1 million items) | 58 | 58 | 34 |
| fib(30) | 14 | 14 | 10 |
| neural network training (`bench/ai.velo`) | - | 594 | - |

To compare VelloScript with JavaScript, Python and C++ on your own computer, use [`velo bench`](cli.html#measuring-speed).

Tips for the fastest code:

- Give parameters and results a type when a function does math: `fn fib(n: int) -> int`.
- Give class fields a type: `x: float = 0.0`.
- Give running totals a type: `var total: float = 0.0`. A `var` with a type keeps fast arithmetic in every loop that changes it.
- Build with `--release` to remove the run-time type checks.

Other details:

- Numeric `for` loops over ranges become plain counting loops.
- Comparisons with literals become strict comparisons; other comparisons use structural equality.
- Generated code is run by a just-in-time compiler (V8 in Node.js and Chrome, JavaScriptCore in Bun and Safari) that compiles hot code to machine code.
- `--release` removes the run-time type checks.
- Source maps link the generated code back to VelloScript lines, so errors point at your code.

See the generated code at any time with `velo emit file.velo`, or with the "JS" button in the playground.

## Targets

| Target | How |
|---|---|
| Terminal | `velo run` compiles to a cache folder and runs immediately |
| Node.js files | `velo build` writes `.mjs` files and a runtime file |
| Native executable | `velo build --exe` bundles everything with Bun into one file |
| Browser | the playground compiles and runs code on the page |

## The VelloScript executable

The `velo` executables for Windows, Linux and macOS are built by GitHub Actions on every release (`.github/workflows/release.yml`). The web playground is built and published to GitHub Pages by `.github/workflows/pages.yml`.
