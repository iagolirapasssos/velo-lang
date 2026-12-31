# Reliable research

This page is for people who will publish what a program gives: how VelloScript treats missing data, random numbers, digits and versions, what was checked, and what was not.

## Missing data

`nan` is a value that is not known, and a statistic of data that is not known is not known either. `stats.median`, `stats.percentile`, `min`, `max` and the tests of `velloscience` answer `nan` when there is one in the data. `sorted` puts `nan` after the numbers. To leave the missing values out, say so:

```velo
use stats
use velloscience as sp

let dose = [1.0, 2.0, nan, 4.0, 5.0]
let effect = [2.1, 3.9, 6.2, nil, 9.8]
let [x, y] = stats.clean(dose, effect)     # only the pairs in which both are there
print(len(x), sp.pearsonr(x, y).statistic)
print(stats.summary(dose).missing)
```

Write in the paper how many values were left out: `stats.summary(xs).missing` counts them.

## Random numbers that can be repeated

`random.seed` fixes every random number of the program, also `rand()`, `list.shuffled()` and the ones drawn inside `parallel.map`. A task gets numbers that depend on the seed and on its place in the list, not on which core ran it, so the result is the same on 2 cores and on 64:

```velo
use random
use parallel

random.seed("experiment 7")
let tries = await parallel.map(fn(i) => random.gauss(), [1, 2, 3, 4])
print(tries)
```

`parallel.ranges` and `pool.each` split the work by the number of cores, so there the numbers change with that number. For a long simulation use a generator of its own, whose state can be saved in a file and restored later:

```velo
use random

let g = random.generator(2026, 3)          # seed 2026, stream 3
let first = g.gausses(1000)
let saved = g.state()
let a = g.float()
print(g.restore(saved).float() == a)
```

`random.seed` with a whole number keeps the generator VelloScript always had (mulberry32, 32 bits of state), good for games and lessons. `random.generator`, seeds that are text and the tasks of `parallel` use sfc32, with 128 bits of state and 53 random bits in each number: prefer them for simulations.

## Digits

`print` and `str` show 15 digits, so `0.1 + 0.2` shows as `0.3`. Files keep every digit: `csv.write`, `json.write` and `frame.save` write numbers that are read back exactly the same. When you write a file yourself, use `repr(x)`.

## Which version made this result

A result belongs to a version of VelloScript and, when you run it from npm, to a version of Node.js. Write both in the paper, and install that version by number to repeat the work:

```sh
velo version
node --version
npm install -g velo-lang@VERSION
```

The language uses the elementary functions of the JavaScript engine (`Math.pow`, `Math.exp`), whose last digit can change between versions. `solve_ivp` avoids the one that was seen to change, but the last digits of your own formulas can still differ.

## What was checked

| Part | Compared with |
|---|---|
| special functions, distributions, statistical tests | SciPy 1.18 and mpmath, thousands of random values |
| `curve_fit` | the 26 nonlinear problems of NIST in the package NISTnls, from 2 starting points each: 50 of 52 give 6 or more right digits |
| `linalg` | NumPy and SciPy, sizes 1 to 200, singular, tall and wide matrices |
| `solve_ivp` | exact solutions, and SciPy with tighter tolerances |
| density functional theory in `tightbinding` | the total energies of eminus 3.3 for H2, CH4 and N2, within 0.01 eV |

The two fits that fail start very far from the answer. In one of them (MGH17) `curve_fit` stops in another valley and says `success: true`, as SciPy does: always try more than one start and look at the curve.

## What was not checked

- Nobody outside the project has reviewed these libraries yet. Repeat the main numbers of a paper in another program.
- The density functional theory was compared for small molecules, not for solids.
- `medicine`, `biology` and `chemistry` are compared with lifelines, Biopython and chempy in the project's own tests only. They are not medical devices.

## Citing

The file `CITATION.cff` in the repository says how to cite VelloScript, and GitHub shows it as "Cite this repository". Cite the source of the method too: the comments of each library name it.
