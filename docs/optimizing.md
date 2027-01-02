# Making programs faster

Most VelloScript programs are fast without any work. When one is slow, follow these steps in order.

## 1. Measure first

Find out what is slow before changing code. Time a part of the program with `time.measure`:

```velo
use time

fn slow_part() {
  var total = 0
  for i in 0..1000000 { total += i % 7 }
  return total
}

let r = time.measure(slow_part)
print("{r.value} in {r.ms:.1f} ms")
```

Other tools:

- `velo run --time app.velo` shows how long compiling took.
- `velo bench app.velo app.js app.py app.cpp` compares the same program in four languages. See [Measuring speed](cli.html#measuring-speed).

## 2. Give types to numbers

When the compiler knows a value is a number, it writes plain arithmetic instead of general code that also handles text and lists. Give types to function parameters, results and class fields that do math:

```velo
fn distance(x: float, y: float) -> float {
  return (x * x + y * y) ** 0.5
}

class Particle {
  x: float = 0.0
  y: float = 0.0
  speed: float = 1.0
}
```

Variables that only ever receive numbers, and loop counters, are found by the compiler without help.

Lists of numbers work the same way. Write `[float]` or `[int]` on a parameter or a variable, and reading or changing its items (`c[i * n + j] += x`) becomes plain arithmetic, with a quick check that the index is inside the list:

```velo
fn matmul(a: [float], b: [float], n: int) -> [float] {
  var c: [float] = [0.0 for _ in 0..n * n]
  for i in 0..n { for k in 0..n {
    let aik = a[i * n + k]
    for j in 0..n { c[i * n + j] += aik * b[k * n + j] }
  } }
  return c
}
```

Objects of a class without `init` are built directly, so making many small objects (tree nodes, points) is fast.

Even without types, `+`, `-` and `*` on two numbers are plain arithmetic: the compiler adds a quick test, and only text, lists and objects go through the general code. Variables that a loop changes, like `x` and `y` in a Mandelbrot loop, are found to be numbers even when they depend on a `let` inside the loop.

## 3. Use the fast forms

| Slower | Faster | Why |
|---|---|---|
| `var i = 0` and `while i < n { ...; i += 1 }` over a list | `for i in 0..n { ... }` | becomes a plain counting loop |
| `list.push(x)` one by one for a fixed size | `[0 for _ in 0..n]` | made in one step |
| `text = text + piece` in a long loop | collect pieces in a list, then `pieces.join(", ")` | joining once copies less |
| searching a list with `x in big_list` many times | `let s = set(big_list)` then `x in s` | a set finds items at once |
| `sort` inside a loop | sort once after the loop | |
| calling Python or C++ inside a loop | one `extern` block that does the whole loop | each call starts the other language |

## 4. Build for release

The checks that catch wrong types while the program runs cost a little time. When the program is tested, remove them. With `--release` the compiler also trusts the types you wrote, so a `[float]` list really must hold only numbers:

```sh
velo run --release app.velo
velo build app.velo --exe --release
```

## 5. Move the hot part to C++

Loops over numbers and lists of numbers already go to WebAssembly [by themselves](native.html#loops-that-need-no-mark). Mark the function with [`@native`](native.html) to be sure of it, or when it has no loop: it often comes close to C++, without leaving VelloScript.

For heavy math on large data, write that one part in C++. C++ compiles to machine code and is the fastest of the languages VelloScript works with. Compiled C++ is kept in a cache, so it compiles only once:

```velo
let n = 50000000
let total = extern cpp(n) {
  long long s = 0;
  for (long long i = 0; i < n; i++) s += i % 7;
  cout << s;
}
print(total)
```

See [Using libraries from other languages](libraries.html#c) for C++ files and compiler flags.

## 6. Look at the generated code

`velo emit app.velo` prints the JavaScript that VelloScript writes. In the playground, the JS button shows it. Plain lines like `total += i % 7;` mean the compiler found the types. Lines with `__v.add(...)` or `__v.idx(...)` mean it did not: add a type there.

## How fast is VelloScript?

VelloScript compiles to JavaScript that runs on the V8 engine, which turns hot code into machine code. With types, most programs take about the same time as hand-written JavaScript. Long loops over numbers go to WebAssembly [by themselves](native.html#loops-that-need-no-mark), and are usually faster than that. [Optimizations and benchmarks](benchmarks.html) has the measurements. See the table in [How the compiler works](compiler.html#speed).
