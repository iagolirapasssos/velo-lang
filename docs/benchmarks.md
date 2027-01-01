# Optimizations and benchmarks

What makes VelloScript fast, how much each program gains, where it still loses, and how to repeat the measurements. To make your own program faster, start with [Making programs faster](optimizing.html).

## Summary

- A function marked [`@native`](native.html) took on average 1.25 times the time of C++ compiled with `-O2`, in 9 programs. The same function without the mark took 5 times, and JavaScript written by hand 2.5 times.
- Between programs it changes a lot: from about the same time as C++, or less, in the ones with lists and whole numbers, to about 3 times the time in the recursive one and in the Ising model.
- C++ told to use everything the processor has (`-O3 -march=native -ffast-math`) is still faster in most of them, up to 6 times.
- In the `velloscience` library, eigenvalues of an 800 x 800 matrix went from 39 s to 0.7 s. NumPy does it in 0.12 s.

## Nine programs in four versions

Milliseconds; less is better.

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

*C++ fast* is `-O3 -march=native -ffast-math`, which may change the last digits of the results. The other versions gave the same results.

How to read it:

- **Heat, matrices, dot product and Collatz** gain the most. In the first three, the ordinary version checks each index in every step; `@native` checks most of them once, before the loop, and works on two numbers at a time. Collatz gains from real whole numbers: JavaScript works out the remainders with floats.
- **Mandelbrot, the integral and the 5 bodies** gain little or nothing. They are math on a few variables, which JavaScript already compiles well, and `sin` and `exp` are the same functions in both versions. In the integral, `@native` was a little slower.
- **Fibonacci and Ising** stay at about 3 times the time of C++: one is only function calls, and the other jumps around a list with indexes and random numbers that cannot be known before the loop.
- **The dot product** is faster than C++ `-O2` because `reorder: true` allows the sum in another order, which C++ only does when asked. The fast C++ is ahead again.

## Matrices

Milliseconds for the functions of `velloscience`, with random matrices. NumPy 2.5 uses OpenBLAS, written by hand for each processor.

| Rows | Operation | VelloScript 1.10.1 | VelloScript now | NumPy, 1 thread |
|---|---|---|---|---|
| 100 | `matmul` | 2.8 | 1.5 | 0.1 |
| 100 | `solve` | 8.0 | 3.8 | 0.1 |
| 100 | `eigh` | 126 | 8.5 | 0.8 |
| 200 | `matmul` | 21 | 3.2 | 0.4 |
| 200 | `solve` | 58 | 4.1 | 0.3 |
| 200 | `eigh` | 547 | 9.5 | 3.5 |
| 400 | `matmul` | 203 | 18 | 3.0 |
| 400 | `solve` | 253 | 27 | 1.9 |
| 400 | `eigh` | 4262 | 61 | 17 |
| 800 | `matmul` | 1703 | 109 | 23 |
| 800 | `solve` | 1957 | 115 | 13 |
| 800 | `eigh` | 39111 | 720 | 115 |

NumPy is still 5 to 9 times faster with 800 rows, and the distance is larger with small matrices. For larger matrices, or many of them, call NumPy with [`extern py`](interop.html).

## What was done

In the functions marked `@native`:

- **WebAssembly made by the compiler itself**, with no other program to install. The browser, Node.js and the executables turn it into machine code.
- **Real whole numbers.** An `int` is a 64-bit whole number, not a float. The check that it stays below 2^53 is made once for a whole expression such as `i * n + j`, and left out for counters that cannot get there.
- **Division and remainder by a fixed number** (`x % 2`, `x // 10`) use shorter code than the general ones.
- **Two numbers at a time (SIMD)** in simple loops over floats, when the lists do not overlap and the order does not matter. The limits of the lists are checked once, before the loop.
- **Fewer jumps**: the test of a loop is at its end, and `and` and `or` jump straight to where they lead.
- **The good version from the start** in Node.js, which would otherwise begin with a quick and slower one and never leave it in the middle of a long loop.
- **A way out instead of a wrong answer**: what WebAssembly would do differently stops it, and the ordinary version runs from the start. See [It gives the same result](native.html#it-gives-the-same-result).

In the libraries:

- **Matrices in one block of memory**, with SIMD loops. Products and systems go in pieces that fit the cache of the processor.
- **Libraries compiled once**: `velo run` keeps them in a private temporary folder. A program with `use velloscience` starts and ends in 82 ms; in 1.10.1 it took 252 ms.

## How it was measured

- A virtual machine with 2 cores of an Intel Xeon at 2.1 GHz, Linux x64, Node.js 22.24, g++ 13.3, on January 1, 2027, with the code that comes after version 1.10.1.
- Nine programs: each process runs the work 3 times and keeps the best. The table has the middle of 7 processes, with the versions taking turns. Between the fastest and the slowest of the 7 there was usually less than 15%, and up to 28%.
- Matrices: the middle of 5 runs. Start: the middle of 11.
- The averages are geometric means of the time divided by the one of C++ `-O2`.
- The time to compile is not included. C++ compiles before; VelloScript and JavaScript warm up in the first of the 3 runs.
- The programs are small and were chosen by who made `@native`. They show what each kind of loop gains, not how fast a whole application is. Browsers were not measured.

## Repeat it

The programs are in the repository, in [`bench/native`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/native) and [`bench/linalg`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/linalg). Without `g++` or `clang++`, the columns of C++ are left out.

```sh
git clone https://github.com/iagolirapasssos/velo-lang
cd velo-lang
npm install
node scripts/bundle.mjs
node bench/native/run.mjs 7
node bench/native/run.mjs 7 heat ising
node src/cli/velo.js run bench/linalg/linalg.velo
```

The number is how many processes to run for each version, and the names after it choose the programs. The script also says when two versions do not give the same result. To compare programs of your own, use [`velo bench`](cli.html#measuring-speed).
