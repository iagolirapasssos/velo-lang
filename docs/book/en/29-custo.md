# What an algorithm costs

Two programs give the same answer. One takes a second, the other takes a year. The computer is the same and so is the language. What changes is the **idea**. This part of the book is about ideas like that.

## Counting steps, not seconds

Measuring in seconds depends on the machine, on what else is open and on luck. So we count something else: **how many steps the algorithm takes as the input grows**.

Let us count the steps of two ways of finding out whether a list has anything repeated. The first compares each item with all the ones after it:

```velo
fn repeated_slow(xs) {
  var steps = 0
  for i in 0..len(xs) {
    for j in i + 1..len(xs) {
      steps += 1
      if xs[i] == xs[j] { return [true, steps] }
    }
  }
  return [false, steps]
}

fn repeated_fast(xs) {
  var steps = 0
  var seen = set([])
  for x in xs {
    steps += 1
    if x in seen { return [true, steps] }
    seen.add(x)
  }
  return [false, steps]
}

for n in [10, 100, 1000, 4000] {
  let xs = list(0..n)
  print("{n:>5} items: {repeated_slow(xs)[1]:>9} steps against {repeated_fast(xs)[1]:>5}")
}
```

```out
   10 items:        45 steps against    10
  100 items:      4950 steps against   100
 1000 items:    499500 steps against  1000
 4000 items:   7998000 steps against  4000
```

When the input grows ten times, the second takes ten times more steps. The first takes a **hundred** times more. With a million items, one finishes in the blink of an eye and the other would make five hundred billion comparisons.

## The O notation

To talk about this without getting lost in details, people use a notation that gives only the **shape** of the growth. `O(n)` reads "oh of n":

| Notation | Name | If the input doubles, the work... | Example |
|---|---|---|---|
| O(1) | constant | does not change | reading `xs[5]`, finding a key in a map |
| O(log n) | logarithmic | grows a tiny bit | binary search |
| O(n) | linear | doubles | going through a list |
| O(n log n) | | a little more than doubles | good sorting |
| O(n²) | quadratic | becomes 4 times larger | comparing all with all |
| O(2ⁿ) | exponential | **is squared** | testing every combination |

Constants are left out. An algorithm that takes 3n + 20 steps is O(n), because for large inputs it is the n that rules.

Look at the numbers to feel the abyss:

```velo fail
print("{"n":>8}{"log n":>8}{"n log n":>12}{"n²":>16}{"2ⁿ":>14}")
for n in [10, 20, 50, 1000, 1000000] {
  let logn = math.log2(n)
  let power = n <= 50 ? "{2.0 ** n:.1e}" : "no way"
  print("{n:>8}{logn:>8.1f}{n * logn:>12.0f}{n * n:>16}{power:>14}")
}
```

```out
error: 'math' is not defined (did you mean 'max'?)
  --> main.velo:3:14
   2 | for n in [10, 20, 50, 1000, 1000000] {
   3 |   let logn = math.log2(n)
     |              ^
   4 |   let power = n <= 50 ? "{2.0 ** n:.1e}" : "no way"
```

Did the program stop at the compiler? Read the message it gave and fix it yourself before you look at the answer.

<details><summary>See the fix</summary>

The toolbox was never opened with `use math`:

```velo
use math
print("{"n":>8}{"log n":>8}{"n log n":>12}{"n²":>16}{"2ⁿ":>14}")
for n in [10, 20, 50, 1000, 1000000] {
  let logn = math.log2(n)
  let power = n <= 50 ? "{2.0 ** n:.1e}" : "no way"
  print("{n:>8}{logn:>8.1f}{n * logn:>12.0f}{n * n:>16}{power:>14}")
}
```

```out
       n   log n     n log n              n²            2ⁿ
      10     3.3          33             100        1.0e+3
      20     4.3          86             400        1.0e+6
      50     5.6         282            2500       1.1e+15
    1000    10.0        9966         1000000        no way
 1000000    19.9    19931569   1000000000000        no way
```

</details>

2⁵⁰ is over a quadrillion. A computer that takes a billion steps per second would need thirteen days. With n = 100, it would need longer than the age of the universe.

## Finding the cost by reading the code

Three rules solve almost everything:

1. **One loop** that goes through the n items: O(n).
2. **Loops one inside the other**: multiply. Two loops of n give O(n²).
3. **Loops one after the other**: the largest stays. O(n) followed by O(n²) is O(n²).

And a caution: some lines hide a loop. `x in list` goes through the list. So do `xs.remove(x)`, `xs.insert(0, x)` and slices. Inside another loop, they become O(n²) in disguise.

```velo
fn common_slow(a, b) = [x for x in a if x in b]        # O(n²): each "in" goes through b
fn common_fast(a, b) {
  let s = set(b)                                       # O(n) once
  return [x for x in a if x in s]                      # each "in" is O(1)
}
print(common_slow([1, 2, 3, 4], [3, 4, 5]), common_fast([1, 2, 3, 4], [3, 4, 5]))
```

```out
[3, 4] [3, 4]
```

## Measuring for real

Counting steps gives the shape. To know whether it is worth touching, measure the time:

```velo live
use time
fn common_slow(a, b) = [x for x in a if x in b]
fn common_fast(a, b) { let s = set(b); return [x for x in a if x in s] }

let a = list(0..6000)
let b = list(3000..9000)
print("slow: {time.measure(fn() => common_slow(a, b)).ms:.1f} ms")
print("fast: {time.measure(fn() => common_fast(a, b)).ms:.1f} ms")
```

## Memory is a cost too

The fast way used an extra set, the size of the input. It traded **memory** for **time**. This trade appears all the time: storing results so as not to redo calculations. It almost always pays off, but on small devices or with immense data it is worth thinking about.

## When not to worry

- If n is always small, anything will do. Sorting ten names with the worst algorithm takes microseconds.
- First make it work, then make it clear, and only then, **if necessary**, make it fast.
- Before you optimize, measure. The slow part is rarely the one you imagine.

The scientist Donald Knuth summed it up: optimizing before its time is the root of many evils. But choosing an O(n²) where an O(n) would fit, knowing that the data will grow, is not prudence. It is just waiting for the problem.

## Exercises

**1.** What is the cost of each function?

```velo static
fn a(xs) = xs[0] + xs[-1]
fn b(xs) { var s = 0; for x in xs { s += x }; for x in xs { s -= x }; return s }
fn c(xs) { for x in xs { for y in xs { for z in xs { print(x, y, z) } } } }
fn d(n) { var k = n; while k > 1 { k //= 2 } }
```

<details><summary>See the answer</summary>

`a` is O(1). `b` is O(n): two loops in a row are still linear. `c` is O(n³). `d` is O(log n): cutting in half at each turn is the mark of the logarithm.

</details>

**2.** Given a list and a target, say whether two numbers add up to the target. First in O(n²), then in O(n).

<details><summary>See the answer</summary>

```velo
fn two_sum(xs, target) {
  var seen = set([])
  for x in xs {
    if target - x in seen { return [target - x, x] }
    seen.add(x)
  }
  return nil
}
print(two_sum([8, 3, 11, 5, 14], 19), two_sum([1, 2], 10))
```

```out
[8, 11] nil
```

For each number, we know exactly which one is missing. It is enough to ask whether it has already gone by.

</details>

**3.** The program below joins texts in a loop. Why can it become slow with a hundred thousand pieces? How can it be improved?

```velo static
var everything = ""
for p in pieces { everything = everything + p + "\n" }
```

<details><summary>See the answer</summary>

Texts do not change, so each `+` may have to copy everything there was before. Adding up the copies gives O(n²). With `pieces.join("\n")` the text is built in one go.

</details>

## Summary

- Count steps and see how they grow with the input.
- O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ): in that order, from paradise to the abyss.
- Sets and maps trade memory for time.
- Measure before you optimize.
