# Performance and memory

Your program is right, clear and tested. But it is slow. This chapter is a method for solving that without spoiling what is good.

## The method

1. **Define what is good enough.** "Opens in one second" is a goal. "Faster" is not.
2. **Measure** and find out where the time goes.
3. **Change one thing.**
4. **Measure again.** No improvement? Undo it.
5. Stop when you reach the goal.

Almost always, 90% of the time is in 10% of the code. Touching the other 90% only brings bugs.

## Measuring

```velo live
use time

fn measure(name, f, times = 5) {
  let results = [time.measure(f).ms for _ in 0..times]
  print("{name:<16} {min(results):>8.2f} ms")
}

let xs = list(0..200000)
measure("loop", fn() { var s = 0; for x in xs { s += x }; return s })
measure("sum", fn() => sum(xs))
measure("map and sum", fn() => xs.map(x => x).sum())
```

We repeat and keep the **smallest** time, because the computer is doing other things at the same moment, and they only get in the way, never help. The command `velo bench` compares whole programs, even from different languages.

## The usual suspects

### 1. The algorithm

It is the first place to look and the one that gives the most. An `in` on a list inside a loop, a list sorted again at each turn, the same calculation done a thousand times.

```velo
var sums = 0
fn expensive(x) { sums += 1; return x * x }

let requests = [3, 7, 3, 3, 7, 5, 3]
sums = 0
requests.map(expensive)
print("without keeping:", sums)

sums = 0
var kept = {}
requests.map(fn(x) { kept[x] ??= expensive(x); return kept[x] })
print("keeping:", sums)
```

```out
without keeping: 7
keeping: 3
```

### 2. Work inside the loop that would fit outside

```velo static
for line in lines {
  let pattern = regex.compile(r"\d+")     # prepared again at each turn
  ...
}
```

### 3. Doing in advance what may not even be needed

Generators, reading little by little, images loaded only when they appear. The fastest work is the work that is not done.

### 4. Waiting in line

Ten requests to the internet, one after the other. Chapter 40 solves it.

## Memory

Each value takes up space. The one who gives back the space of what is no longer used is the **garbage collector**: from time to time, it looks for the values that nobody can reach and collects them. You almost never think about it. Almost.

### Leaks

If something can still be reached, the collector does not touch it, even if you never use it again. This is the case of memory that only grows:

```velo
var history = []
fn serve(request) {
  history.append(request)             # grows forever
  return "ok"
}
for i in 0..10000 { serve({id: i}) }
print(len(history), "requests still in memory")

var recent = []
fn serve_well(request) {
  recent.append(request)
  if len(recent) > 100 { recent.remove_at(0) }     # keeps only the last ones
  return "ok"
}
for i in 0..10000 { serve_well({id: i}) }
print(len(recent), "in memory")
```

```out
10000 requests still in memory
100 in memory
```

The usual culprits: global lists that only grow, memoization without a limit, clocks that nobody stops and events tied to elements that have already left the screen.

### A memory with a limit

An **LRU cache** keeps the last ones used and throws away whatever has been still for the longest time:

```velo
class Cache {
  limit = 3
  data = nil
  fn init(limit) { self.limit = limit; self.data = Map() }
  fn get_or(key, calculate) {
    if self.data.has(key) {
      let v = self.data.get(key)
      self.data.delete(key)                 # leaves and returns to the end: it was just used
      self.data.set(key, v)
      return v
    }
    let v = calculate(key)
    self.data.set(key, v)
    if self.data.size > self.limit { self.data.delete(list(self.data.keys())[0]) }
    return v
  }
}
let c = Cache(2)
let f = fn(x) { print("calculating", x); return x * 10 }
for x in [1, 2, 1, 3, 2] { c.get_or(x, f) }
```

```out
calculating 1
calculating 2
calculating 3
calculating 2
```

The 2 was calculated twice, because it left to make room for the 3. The 1, used recently, stayed.

### Numbers side by side

An ordinary list accepts anything, and so it spends space saying what each item is. For millions of numbers, a compact block is smaller and faster:

```velo
use mem
let heights = mem.floats(1_000_000)
heights[10] = 1.75
print(len(heights), heights[10], mem.size_of(heights) // 1_000_000, "bytes per number")
```

```out
1000000 1.75 10 bytes per number
```

## Helping the compiler

Types written on the parameters of heavily used functions allow more direct code. And `velo build --release` prepares the final version, smaller and faster. The [optimization guide](../optimizing.html) explains each option.

If a calculation is still too heavy, write **only that one** in C++, as in chapter 51.

## Exercises

**1.** What is wrong here, and how do you fix it?

```velo static
fn repeated(xs) = [x for x in xs if xs.count(x) > 1].unique()
```

<details><summary>See the answer</summary>

`count` goes through the whole list, for each item: O(n²). Count everything only once:

```velo
fn repeated(xs) {
  var n = {}
  for x in xs { n[x] = (n[x] ?? 0) + 1 }
  return keys(n).filter(x => n[x] > 1)
}
print(repeated(["a", "b", "a", "c", "b"]))
```

```out
["a", "b"]
```

</details>

**2.** A program shows a list of 50 thousand items and the screen stutters. Give two ways out that do not touch the speed of the code.

<details><summary>See the answer</summary>

Show only the ones that fit on the screen and swap them as it scrolls. Or show pages of 50, with a search. Nobody reads 50 thousand items.

</details>

**3.** Measure, on your computer, the difference between joining 20 thousand texts with `+=` and with `join`.

<details><summary>See the answer</summary>

```velo live
use time
let parts = ["line {i}" for i in 0..20000]
print("+=:   {time.measure(fn() { var t = ""; for p in parts { t += p + "\n" }; return len(t) }).ms:.2f} ms")
print("join: {time.measure(fn() => len(parts.join("\n"))).ms:.2f} ms")
```

The result may surprise you: modern engines have a trick for `+=`. That is why we measure.

</details>

## Summary

- Goal, measurement, one change, measurement.
- The algorithm gives more than the tricks.
- Memory that only grows is a leak: set limits.
- The fastest work is the work that is not done.
