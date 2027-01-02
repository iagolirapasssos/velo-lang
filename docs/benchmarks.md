# Optimizations and benchmarks

What makes VelloScript fast, how much each program gains, where it still loses, and how to repeat the measurements. To make your own program faster, start with [Making programs faster](optimizing.html).

## Summary

- A loop over numbers, written the ordinary way, took on average 1.45 times the time of C++ compiled with `-O2`, in 9 programs. In 1.11.0 it took 5 times. Since 1.13.0 the compiler makes a WebAssembly version of these loops [without being asked](native.html#loops-that-need-no-mark).
- A function marked [`@native`](native.html) took 1.24 times, and JavaScript written by hand, 2.3 times.
- Between programs it changes a lot: from about the same time as C++, or less, in the ones with lists and whole numbers, to 3 to 5 times the time in the recursive one and in the Ising model.
- C++ told to use everything the processor has (`-O3 -march=native -ffast-math`) is still faster in most of them, up to 6 times.
- In the `velloscience` library, eigenvalues of an 800 x 800 matrix went from 39 s to 0.7 s. NumPy does it in 0.12 s.

## Nine programs in four versions

Milliseconds; less is better.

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

*C++ fast* is `-O3 -march=native -ffast-math`, which may change the last digits of the results. The other versions gave the same results.

How to read it:

- **Heat, matrices and Collatz** gain the most, with or without `@native`. The checks of each index are made once, before the loop, and simple loops work on two numbers at a time. Collatz gains from real whole numbers: JavaScript works out the remainders with floats.
- **Mandelbrot, the integral and the 5 bodies** gain little or nothing. They are math on a few variables, which JavaScript already compiles well, and `sin` and `exp` are the same functions in every version.
- **Fibonacci** is only function calls, with no loop, so the ordinary version stays in JavaScript. **Ising** jumps around a list with indexes and random numbers that cannot be known before the loop: here JavaScript written by hand is still faster.
- **The dot product** with `reorder: true` is faster than C++ `-O2` because it allows the sum in another order, which C++ only does when asked. The ordinary loop never changes the order, so it keeps the same last digits.

## Everyday programs

Milliseconds of programs written as a beginner would, with no types and no `@native`. They are in [`bench/everyday`](https://github.com/iagolirapasssos/velo-lang/tree/main/bench/everyday).

| Program | 1.12.0 | 1.13.0 |
|---|---|---|
| product of 300 x 300 matrices, lists of lists | 278 | 74 |
| game of life, 400 x 400, 100 steps | 2453 | 454 |
| 300 bodies in a class, 100 steps | 312 | 42 |
| longest common part of two lists of 3,000 items | 363 | 286 |
| sum of the primes up to a million | 352 | 134 |
| pi with 20 million points, outside any function | 710 | 303 |
| bubble sort of 6,000 numbers | 127 | 85 |
| sieve of primes up to 5 million | 131 | 148 |

The sieve does not gain: it is one simple pass over a long list, and copying the list costs as much as the loop. Text, maps, objects and sorting were already close to JavaScript written by hand; what was behind now is too: `for i, x in xs` went from 13 ms to 1 ms for 300,000 items, and a queue of 200,000 steps, from 15 ms to 3 ms.

## Matrices

Milliseconds for the functions of `velloscience`, with random matrices. NumPy 2.5 uses OpenBLAS, written by hand for each processor.

| Rows | Operation | VelloScript 1.10.1 | VelloScript 1.11.0 | NumPy, 1 thread |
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

- A virtual machine with 2 cores of an Intel Xeon at 2.1 GHz, Linux x64, Node.js 22.24, g++ 13.3, on January 1, 2027, with the code of version 1.13.0. The tables of matrices are from 1.11.0.
- Nine programs: each process runs the work 3 times and keeps the best. The table has the middle of 7 processes, with the versions taking turns. This machine is shared, and between the fastest and the slowest of the 7 the difference was often 20% or more. The everyday programs: the middle of 5.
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
