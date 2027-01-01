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
| Mandelbrot set | 210 | 219 | 222 | 212 | 228 |
| recursive `fib(38)` | 92 | 87 | 392 | 456 | 294 |
| 5 bodies and gravity | 102 | 107 | 186 | 234 | 211 |
| 500 x 500 matrices | 55 | 26 | 183 | 346 | 40 |
| heat on a grid, lists of lists | 96 | 63 | 495 | 5381 | 96 |
| Ising model | 229 | 203 | 479 | 1344 | 681 |
| integral of sin and exp | 199 | 43 | 249 | 238 | 269 |
| dot product, `reorder: true` | 236 | 61 | 365 | 2164 | 88 |
| Collatz, whole numbers | 216 | 220 | 1455 | 1719 | 207 |

On average `@native` took 1.25 times the time of C++ `-O2`, and the ordinary function 5 times. It helps most with lists and whole numbers, and little where the program already was simple math on a few variables. How each number was measured, more about each program, and the programs themselves: [Optimizations and benchmarks](benchmarks.html).

## When it does not help

- **Short functions that get long lists.** The lists are copied in, and back when they change. Reading one item of a list with a million is slower than before. `Float64Array` is copied much faster than a list.
- **Functions that always stop half way**, as one that reads past the end of the list, or whose whole numbers pass 2^53. After 8 times in a row only the ordinary version is used.
- **The first calls in a browser.** Browsers compile WebAssembly quickly and badly at first, so the first 10 calls use the ordinary version. A function that is called once, and takes long, gains nothing there.

`VELO_NATIVE=0 velo run program.velo` runs only the ordinary versions, to compare the time.
