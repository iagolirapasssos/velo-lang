# Parallelism: several cores

Chapter 40 taught you to make use of **waiting**. This one is about **calculating**. Your computer has several processors, the cores, and an ordinary program uses only one. Eight cooks, and seven of them watching.

The examples with `parallel` run on your computer, with `velo run`.

## How much there is to gain

First of all, the calculation that cools things down. If 10% of the work cannot be divided, not even a thousand cores make the program more than 10 times faster. It is **Amdahl's law**:

```velo
fn gain(parallel_part, cores) = 1 / ((1 - parallel_part) + parallel_part / cores)
print("{"cores":>8}{"50%":>8}{"90%":>8}{"99%":>8}")
for n in [1, 2, 4, 8, 64, 1000] {
  print("{n:>8}{gain(0.5, n):>8.1f}{gain(0.9, n):>8.1f}{gain(0.99, n):>8.1f}")
}
```

```out
   cores     50%     90%     99%
       1     1.0     1.0     1.0
       2     1.3     1.8     2.0
       4     1.6     3.1     3.9
       8     1.8     4.7     7.5
      64     2.0     8.8    39.3
    1000     2.0     9.9    91.0
```

So: first the algorithm (chapter 29), then the code (chapter 49), and only then the cores.

## Dividing a list

`parallel.map` works like `map`, with each item going to a free core:

```velo term
use parallel

fn heavy(n) {
  var primes = 0
  for k in 2..n {
    var d = 2
    while d * d <= k and k % d != 0 { d += 1 }
    if d * d > k { primes += 1 }
  }
  return primes
}

print(await parallel.map(heavy, [1000, 5000, 10000, 20000]))
```

```out
[168, 669, 1229, 2262]
```

The result comes in the order of the input, even if the items finish out of order.

## Dividing a range

```velo term
use parallel

let parts = await parallel.ranges(1, 1_000_001, fn(start, end) {
  var sum = 0
  for i in start..end { sum += i }
  return sum
})
print(sum(parts))
```

```out
500000500000
```

Each core receives a piece, and at the end we join the answers. **Divide, calculate, join**: this trio is behind the systems that process the whole internet.

## The rule: nothing is shared

Each worker lives in a world of its own. The function you send **does not see** the variables outside. What it needs goes through the parameters:

```velo term
use parallel
let factor = 10
let r = await parallel.ranges(0, 4, fn(a, b, factor) => [i * factor for i in a..b], factor)
print(r.flatten())
```

```out
[0, 10, 20, 30]
```

It looks like a nuisance and it is a blessing. If two workers share nothing, neither gets in the other's way.

## When sharing is necessary

Sometimes the data is too large to copy. `parallel.ints` and `parallel.floats` create blocks that everybody sees. And the danger returns:

```velo term
use parallel
let c = parallel.ints(1)
await parallel.ranges(0, 10000, fn(a, b, c) {
  for _ in a..b { parallel.add(c, 0, 1) }
  return nil
}, c)
print(parallel.load(c, 0))
```

```out
10000
```

Why `parallel.add`, and not `c[0] += 1`? Because adding is three steps: read, add and write. If two workers read 7 at the same time, both write 8, and one count is lost. `parallel.add` does all three at once, without anyone getting in between. Operations like this are called **atomic**.

Let us watch the accident in slow motion, simulating two workers:

```velo
var c = 0
let steps = [["A", "reads"], ["B", "reads"], ["A", "writes"], ["B", "writes"]]
var seen = {}
for [who, action] in steps {
  if action == "reads" { seen[who] = c } else { c = seen[who] + 1 }
  print("{who} {action:<6} counter = {c}")
}
print("two additions, result", c)
```

```out
A reads  counter = 0
B reads  counter = 0
A writes counter = 1
B writes counter = 1
two additions, result 1
```

The worst thing about these bugs is that they **almost never** happen. The program passes all the tests and fails once a month, on the worst possible day.

## Deadlock

Another classic: Ana takes the fork and waits for the knife. Beto takes the knife and waits for the fork. Both wait forever. That is a **deadlock**. The simplest cure: everybody takes things **in the same order**.

## When it is worth it

| Situation | Use |
|---|---|
| waiting for the network, the disk, a clock | `async` (chapter 40) |
| many independent and long calculations | `parallel.map` or `ranges` |
| small calculations | nothing: sending the work costs more than doing it |
| the screen freezes during a calculation | take the calculation to a worker |

Always measure, with and without:

```velo term live
use parallel
use time
fn work(n) { var s = 0; for i in 0..n { s += i % 7 }; return s }
let input_sizes = [30_000_000] * 8
let one = time.measure(fn() => input_sizes.map(work)).ms
let start = time.perf()
await parallel.map(work, input_sizes)
print("{parallel.cpus()} cores: {one:.0f} ms on one, {time.perf() - start:.0f} ms on all of them")
```

## Exercises

**1.** A program takes 60 seconds, and 45 of them can be divided. How long does it take with 4 cores? And with infinitely many?

<details><summary>See the answer</summary>

```velo
for n in [4, inf] { print(15 + 45 / n) }
```

```out
26.25
15
```

With 4, it falls to about 26 seconds. And it never goes below 15.

</details>

**2.** Estimate π with random points, dividing the work. What does each worker receive, and what does it return?

<details><summary>See the answer</summary>

Each one receives how many points to draw and returns how many fell inside the circle. The division comes only at the end.

```velo term
use parallel
let n = 2_000_000
let inside = sum(await parallel.ranges(0, n, fn(a, b) {
  var d = 0
  for _ in a..b { if rand() ** 2 + rand() ** 2 <= 1 { d += 1 } }
  return d
}))
print((4 * inside / n).round(2))
```

```out
3.14
```

</details>

**3.** Why can adding the numbers of a list be divided, while calculating Fibonacci one by one cannot?

<details><summary>See the answer</summary>

The sum of pieces can be joined in any order. In Fibonacci, each number needs the ones before it: it is a chain, and there is no way to start in the middle. Always look for the **dependency** before making something parallel.

</details>

## Summary

- The part that cannot be divided rules the gain.
- Send everything through the parameters and join the answers at the end.
- Sharing memory requires atomic operations.
- Measure: sometimes a single core wins.
