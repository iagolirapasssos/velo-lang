# Native functions: `@native`

`@native` above a function that works with numbers compiles it to WebAssembly instead of JavaScript. Loops over numbers and lists become faster, in the same program, with no compiler to install, on Node.js, in executables and in the browser.

```velo
@native
fn heat(u: [[float]], w: [[float]], steps: int) {
  let n = len(u)
  for _ in 0..steps {
    for i in 1..n - 1 { for j in 1..n - 1 {
      w[i][j] = u[i][j] + 0.2 * (u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4 * u[i][j])
    } }
    for i in 1..n - 1 { for j in 1..n - 1 { u[i][j] = w[i][j] } }
  }
}

let plate = [[i == 5 ? 100.0 : 0.0 for j in 0..11] for i in 0..11]
heat(plate, [[0.0 for _ in 0..11] for _ in 0..11], 50)
print(plate[5][5])
```

## It gives the same result

An ordinary version of the function is made too. The WebAssembly one works on a copy of the lists, and when it meets something it does not do in exactly the same way (an index outside the list, a whole number past 2^53, a `throw`), the copy is dropped and the ordinary version runs from the start. So the results, the changed lists and the errors, with their lines, are the ones the function has without `@native`. The same happens where WebAssembly is not available.

The tests of the project compare the two versions of hundreds of random functions, digit by digit.

## Loops that need no mark

Since 1.13.0, `for` and `while` loops over numbers and lists of numbers get a WebAssembly version by themselves, anywhere in the program: outside functions, in functions and in methods, and with no types written. This program does not need `@native`:

```velo
fn matmul(a, b) {
  let out = [[0.0 for _ in b[0]] for _ in a]
  for i in 0..len(a) {
    for j in 0..len(b[0]) {
      var s = 0
      for k in 0..len(b) { s += a[i][k] * b[k][j] }
      out[i][j] = s
    }
  }
  return out
}
print(matmul([[1, 2], [3, 4]], [[5, 6], [7, 8]]))
```

The compiler guesses the types from how each variable is used, and the values are checked before the loop starts. The WebAssembly version runs only when there is enough work to pay for copying the lists; otherwise, and whenever something is not what was expected, the ordinary loop runs. The results and the errors are the same, and the order of the sums never changes.

A loop stays in JavaScript when it has text, maps, `print`, `return`, new items in a list, or calls to functions that do these things. Mark a function with `@native` when you want to be sure: the compiler then says what does not fit. It is also the way to allow sums in another order, and to speed up functions with no loop, such as a recursive one.

`VELO_AUTO=0 velo run program.velo` turns these loops off, to compare the time.

## What it can use

- Parameters and result with a type: `int`, `float`, `bool`, `[int]`, `[float]` and, as a parameter, `[[float]]` and `[[int]]` (rows of the same size). `Float64Array` works as a `[float]`.
- `let`, `var`, `if`, `while`, `loop`, `for` over ranges and lists, `break`, `continue`, `return`, `throw`, and `[a, b] = [b, a]`.
- Math, comparisons, `and`, `or`, `not`, `a ? b : c`, `len`, `min`, `max`, `abs`, `sqrt`, `int`, `float`, `round`, the functions of `Math` and `math`, `rand()` and `random.float()`.
- Other `@native` functions of the same file, itself included, and `let NAME = number` from the top of the file.
- Lists made inside: `Float64Array(n)` and `[0.0 for _ in 0..n]`. They can be the result.

Text, maps, classes, `print` and ordinary functions cannot be used: the compiler says where. Keep those outside, and leave only the calculation in the `@native` function.

## SIMD, and sums in another order

A simple loop over floats (`for i in a..b`, with items at `i`, `i + 1`, `i * n + j`...) works on two numbers at a time when that cannot change the result. A sum depends on the order of its terms in the last digits, so it stays one by one, unless you allow another order:

```velo
@native(reorder: true)
fn dot(x: [float], y: [float]) -> float {
  var s = 0.0
  for i in 0..len(x) { s += x[i] * y[i] }
  return s
}
print(dot([1.0, 2.0], [3.0, 4.0]))
```

The last digits of `dot` can then differ from the ones of the ordinary function.

## How fast

Milliseconds, Node.js 22 and g++ 13 on a Linux x64 computer. Other computers give other numbers; measure your own program.

| Program | C++ `-O2` | C++ fast | JavaScript | VelloScript | with `@native` |
|---|---|---|---|---|---|
| Mandelbrot set | 209 | 225 | 224 | 229 | 225 |
| recursive `fib(38)` | 91 | 71 | 307 | 465 | 293 |
| 5 bodies and gravity | 104 | 111 | 166 | 201 | 204 |
| 500 x 500 matrices | 60 | 29 | 186 | 46 | 43 |
| heat on a grid, lists of lists | 102 | 63 | 459 | 101 | 98 |
| Ising model | 214 | 203 | 415 | 615 | 571 |
| integral of sin and exp | 198 | 44 | 248 | 219 | 259 |
| dot product, `reorder: true` | 197 | 49 | 293 | 262 | 88 |
| Collatz, whole numbers | 221 | 227 | 1454 | 177 | 204 |

On average `@native` took 1.24 times the time of C++ `-O2`, and the ordinary function 1.45 times. It helps most with lists and whole numbers, and little where the program already was simple math on a few variables. How each number was measured, more about each program, and the programs themselves: [Optimizations and benchmarks](benchmarks.html).

## When it does not help

- **Short functions that get long lists.** The lists are copied in, and back when they change. Reading one item of a list with a million is slower than before. `Float64Array` is copied much faster than a list.
- **Functions that always stop half way**, as one that reads past the end of the list, or whose whole numbers pass 2^53. After 8 times in a row only the ordinary version is used.
- **The first calls in a browser.** Browsers compile WebAssembly quickly and badly at first, so the first 10 calls of a short function use the ordinary version. After one call that takes long, the next ones go to WebAssembly.

`VELO_NATIVE=0 velo run program.velo` runs only the ordinary versions, to compare the time.
