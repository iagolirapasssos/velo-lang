# Interoperability: JavaScript, Python and C++

VelloScript is its own language with its own syntax, compiler and standard library. It is also designed to work together with the three most used languages, so you can use what already exists.

| | JavaScript | Python | C++ |
|---|---|---|---|
| Use libraries | `use js "pkg"` (npm, Node built-ins, esm.sh on the web) | `use py "module"` | `use cpp "./file.cpp"` |
| Write code inline | `extern js { ... }` | `extern py(vars) { ... }` | `extern cpp(vars) { ... }` |
| Run whole programs | `velo run app.js` | `velo run script.py` | `velo run main.cpp` |
| Needs | nothing (built in) | Python 3 on the PATH (in the browser it loads Pyodide) | `g++` or `clang++` (terminal only) |

## JavaScript

VelloScript compiles to JavaScript, so JavaScript is native:

- Every JavaScript global works: `Math`, `JSON`, `Date`, `Promise`, `fetch`, `document` (in the browser) and more. VelloScript adds `new` for you when calling JavaScript classes like `Date()` and `Map()`; you can also write `new Thing()`.
- `use js "name" as x` imports any npm package (installed with `npm install` in your project folder) or Node.js module such as `"node:fs"`. In the browser, packages come from esm.sh.
- `extern js { ... }` inserts JavaScript code as is.
- `use js "pkg" { default as x }` takes the default export of a package that also has other names.
- `velo run file.js` runs a JavaScript program directly in the same engine.
- JavaScript files can use VelloScript ones through a bundler ([Vite](web.html)): `import { Box } from "./shapes.velo"`, and `new Box(3)` works as in any class.

```velo
use js "node:crypto" as nodecrypto
print(nodecrypto.randomUUID())

let shuffled = extern js { [1, 2, 3, 4].sort(() => Math.random() - 0.5) }
```

The value that `extern js` gives is the JavaScript value itself, not a copy: changing a field of a returned object changes it in JavaScript too, and getters keep working. Values that come from JSON, Python and `parallel` become VelloScript maps instead.

VelloScript maps have no `constructor` and are not `instanceof Object`, so a key can have any name. A few packages look at that; `to_js(x)` gives them ordinary JavaScript objects, all the way down: `finalize(to_js({kind: 1, tags: []}))`.

### Turning JavaScript into VelloScript

`velo convert app.js` writes `app.velo` next to it, and `velo convert src -o new_src` converts a folder. It keeps the comments and the layout, uses the short forms of VelloScript (`for i in 0..n`, `match`, `get`, `"{name}"`) and lists the lines to look at: the places where the two languages differ and the source alone does not say which one the program needs.

| In JavaScript | In VelloScript |
|---|---|
| `if (list)` is true for an empty list | an empty list, map or set is false: write `if list != nil` when you ask only whether there is one |
| `a === b` on objects asks if they are the same one | `==` compares what is inside; `same(a, b)` asks if they are the same one |
| `xs[99]` is `undefined`, `xs[-1]` too | `xs[99]` is an error (`xs?.[99]` is nil) and `xs[-1]` is the last item |
| `-1 % 5` is `-1` | `-1 % 5` is `4` |
| `null` and `undefined` | only `nil` |

After that, `use js "velo-lang/convert/watch"` as the first line of the converted program (with `npm install velo-lang` in its folder) writes a warning each time a line gives a different answer than JavaScript would, while the program runs. Take the line out when no warning shows up.

## Python

`extern py(a, b) { ... }` runs real Python code. The names in parentheses are passed into Python. If the code sets a variable called `result`, that becomes the value of the block. Anything the code prints is shown. The program waits for Python, so `extern py` (and `extern cpp`) can be used at the top level or inside an `async fn`; in a plain `fn` it is an error when the program is compiled.

```velo
let words = ["velo", "python", "cpp"]
let lengths = extern py(words) {
  result = {w: len(w) for w in words}
}
print(lengths)   # {velo: 4, python: 6, cpp: 3}
```

`use py "module" as m` lets you call Python functions like VelloScript functions:

```velo
use py "math" as pymath
print(pymath.factorial(20))
use py "numpy" as np          # any installed package
print(np.mean([1, 2, 3]))
```

In the terminal, values cross between the two languages as JSON (numbers, strings, booleans, lists, maps). `velo run script.py` runs a Python file with your installed Python. In the browser playground, Python runs with Pyodide; there, add `await` before module calls: `await pymath.factorial(5)`.

## C++

`extern cpp(a, b) { ... }` compiles and runs C++17 code with `g++` or `clang++`. Common headers are included and `using namespace std` is set. VelloScript values become C++ constants (`long long`, `double`, `std::string`, `bool`, `std::vector`). Compiled code is cached, so the second run is instant.

```velo
let n = 40
extern cpp(n) {
  long long a = 0, b = 1;
  for (int i = 0; i < n; i++) { long long t = a + b; a = b; b = t; }
  cout << "fib(" << n << ") = " << a << endl;
}

let sorted_text = extern cpp {
  vector<int> v = {5, 2, 9};
  sort(v.begin(), v.end());
  for (int x : v) cout << x << " ";
}
print(sorted_text.words())
```

When the block is used as a value, its printed output is the value (a string). If the code contains `int main()`, it is used as the whole program. `velo run main.cpp` compiles and runs a C++ file. Set the `CXX` environment variable to choose a compiler.

Complete programs that use the two together: [Python and C++ in the same program](python-and-cpp.html).

## What "compatible" means

VelloScript does not reinterpret JavaScript, Python or C++ syntax as VelloScript. Each language keeps its own syntax and runs with its own engine (the JavaScript engine inside VelloScript, your Python, your C++ compiler), and VelloScript connects them: same command to run them, values passed between them, and libraries usable from VelloScript code. This keeps every language's programs working exactly as their authors expect.
