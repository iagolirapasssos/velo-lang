# Techniques for hard problems

There are problems in which the first idea works, but would take centuries. This chapter brings together four techniques that turn the impossible into the instant. They are the toolbox of people who compete in programming olympiads and of those who design systems.

## Brute force: the reference

Test every possibility. It is slow, but it is simple and right. Start here, if only to have something to compare with.

A backpack holds 10 kg. Which objects should you take to have the greatest value?

```velo
let objects = [
  {name: "laptop", weight: 3, value: 40}, {name: "camera", weight: 4, value: 50},
  {name: "tent", weight: 7, value: 70}, {name: "book", weight: 1, value: 10}, {name: "stove", weight: 5, value: 45},
]

fn best(i, capacity) {
  if i == len(objects) { return [0, []] }
  let {name, weight, value} = objects[i]
  let without = best(i + 1, capacity)
  if weight > capacity { return without }
  let [v, chosen] = best(i + 1, capacity - weight)
  return v + value > without[0] ? [v + value, [name, ...chosen]] : without
}
print(best(0, 10))
```

```out
[110, ["laptop", "tent"]]
```

For each object there are two choices, take it or not. With n objects, 2ⁿ combinations. With 5, fine. With 60, never.

## Greedy algorithms: the best choice right now

A **greedy** algorithm takes, at each step, what looks best, and never goes back. It is fast. Sometimes it is perfect, as in the exercise about meetings in chapter 31. Sometimes it is misleading:

```velo
fn greedy_change(amount, coins) {
  var missing = amount
  var used = []
  for c in sorted(coins, reverse: true) {
    while missing >= c { used.append(c); missing -= c }
  }
  return used
}
print(greedy_change(80, [50, 25, 10, 5, 1]))
print(greedy_change(30, [25, 10, 1]))
```

```out
[50, 25, 5]
[25, 1, 1, 1, 1, 1]
```

In the second case, it used six coins: 25 and five of 1. The best answer is three of 10. Being greedy requires **proving** that it never goes wrong. With the coins of most countries, it works. With others, it does not.

## Dynamic programming: never solve anything twice

The name is frightening, the idea is not: divide the problem into smaller ones, solve **each one only once** and keep the answer. You have already done it with Fibonacci.

Change again. To know the minimum number of coins for 30, suppose I already know it for all the smaller amounts. The last coin is 25, 10 or 1. So the answer is 1 plus the best among those for 5, 20 and 29:

```velo
fn minimum_change(amount, coins) {
  var best = [0] + [inf] * amount          # best[v]: fewest coins that add up to v
  var last = [0] * (amount + 1)
  for v in 1..=amount {
    for c in coins {
      if c <= v and best[v - c] + 1 < best[v] {
        best[v] = best[v - c] + 1
        last[v] = c
      }
    }
  }
  if best[amount] == inf { return nil }
  var used = []
  var v = amount
  while v > 0 { used.append(last[v]); v -= last[v] }
  return used
}
print(minimum_change(30, [25, 10, 1]))
print(minimum_change(63, [25, 21, 10, 5, 1]))
print(minimum_change(3, [2]))
```

```out
[10, 10, 10]
[21, 21, 21]
nil
```

The cost is the amount times the number of coins. Nothing exponential.

### How to recognize it

Two signs together ask for dynamic programming:

1. The answer to the large problem comes from the answers to smaller problems.
2. The same smaller problems appear many times.

The recipe: say in words what `answer[i]` means, write how it comes from the earlier ones, find the base cases and choose the order in which to fill it in.

### The distance between words

I promised it in chapter 19. How many one-letter changes lead from one word to another? Let `d[i][j]` be the distance between the first `i` letters of one and the first `j` of the other:

```velo
fn distance(a, b, show = false) {
  var d = [[0] * (len(b) + 1) for _ in 0..=len(a)]
  for i in 0..=len(a) { d[i][0] = i }         # delete everything
  for j in 0..=len(b) { d[0][j] = j }         # write everything
  for i in 1..=len(a) {
    for j in 1..=len(b) {
      let change = a[i - 1] == b[j - 1] ? 0 : 1
      d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + change)
    }
  }
  if show {
    print("      " + b.chars().join("  "))
    for i, row in d { print("{i == 0 ? " " : a[i - 1]} " + row.map(n => "{n:>2}").join(" ")) }
  }
  return d[len(a)][len(b)]
}
print(distance("boat", "goats", show: true))
print(distance("computer", "competition"))
```

```out
      g  o  a  t  s
   0  1  2  3  4  5
b  1  1  2  3  4  5
o  2  2  1  2  3  4
a  3  3  2  1  2  3
t  4  4  3  2  1  2
2
6
```

Each little square looks at three neighbors: delete, write or change a letter. The same table compares DNA sequences and shows the differences between two versions of a file.

## Backtracking: try, and give up early

Some problems have no known shortcut: you have to try. But you can **give up as soon as an attempt turns out to be bad**, instead of going to the end. This is called **backtracking**.

Place 8 queens on a chessboard so that none attacks another:

```velo
fn queens(n) {
  var columns = []
  var solutions = 0
  var first = nil
  fn is_safe(column) {
    let row = len(columns)
    for r, c in columns { if c == column or abs(c - column) == row - r { return false } }
    return true
  }
  fn place() {
    if len(columns) == n {
      solutions += 1
      first ??= columns.copy()
      return
    }
    for c in 0..n {
      if is_safe(c) {
        columns.append(c)      # tries
        place()
        columns.pop()          # goes back
      }
    }
  }
  place()
  return [solutions, first]
}
let [how_many, one] = queens(8)
for c in one { print(". " * c + "Q " + ". " * (7 - c)) }
print(how_many, "solutions")
```

```out
Q . . . . . . .
. . . . Q . . .
. . . . . . . Q
. . . . . Q . .
. . Q . . . . .
. . . . . . Q .
. Q . . . . . .
. . . Q . . . .
92 solutions
```

There are more than four billion ways of putting 8 queens on 64 squares. The program looks at a tiny fraction of them.

### A sudoku solver

The same skeleton, trying and going back, solves sudokus:

```velo
let game = """
53..7....
6..195...
.98....6.
8...6...3
4..8.3..1
7...2...6
.6....28.
...419..5
....8..79
""".strip().lines().map(l => l.chars().map(c => c == "." ? 0 : int(c)))

fn fits(g, y, x, n) {
  for i in 0..9 {
    if g[y][i] == n or g[i][x] == n { return false }
    if g[y // 3 * 3 + i // 3][x // 3 * 3 + i % 3] == n { return false }
  }
  return true
}
fn solve(g) {
  for y in 0..9 { for x in 0..9 {
    if g[y][x] == 0 {
      for n in 1..=9 {
        if fits(g, y, x, n) {
          g[y][x] = n
          if solve(g) { return true }
          g[y][x] = 0
        }
      }
      return false         # no number will do here: something before is wrong
    }
  } }
  return true
}
solve(game)
for y, row in game {
  print([row[0:3], row[3:6], row[6:9]].map(p => p.join(" ")).join(" | "))
  if y in [2, 5] { print("------+-------+------") }
}
```

```out
5 3 4 | 6 7 8 | 9 1 2
6 7 2 | 1 9 5 | 3 4 8
1 9 8 | 3 4 2 | 5 6 7
------+-------+------
8 5 9 | 7 6 1 | 4 2 3
4 2 6 | 8 5 3 | 7 9 1
7 1 3 | 9 2 4 | 8 5 6
------+-------+------
9 6 1 | 5 3 7 | 2 8 4
2 8 7 | 4 1 9 | 6 3 5
3 4 5 | 2 8 6 | 1 7 9
```

## When nobody knows the fast way

Finding the shortest route that visits 50 cities and returns home: nobody knows an algorithm that always solves it quickly, and nobody has proved that there is none either. There are thousands of problems like this, and they are all connected: a shortcut for one would be a shortcut for all of them. It is one of the great open questions of science, with a prize of a million dollars, known as **P versus NP**.

In practice, we settle for **good** answers. Always go to the nearest city, and then improve, undoing the crossings:

```velo
use random
random.seed(8)
let cities = [[random.int(0, 100), random.int(0, 100)] for _ in 0..25]
fn dist(a, b) = sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)
fn total(route) = [dist(route[i], route[(i + 1) % len(route)]) for i in 0..len(route)].sum()

fn nearest_neighbor(points) {
  var missing = points.copy()
  var route = [missing.remove_at(0)]
  while missing {
    let next = min(missing, key: c => dist(route.last(), c))
    missing.remove(next)
    route.append(next)
  }
  return route
}
fn improve(initial) {
  var route = initial
  var changed = true
  while changed {
    changed = false
    for i in 1..len(route) - 1 { for j in i + 1..len(route) {
      let attempt = route[:i] + route[i:j + 1].reversed() + route[j + 1:]
      if total(attempt) < total(route) - 1e-9 { route = attempt; changed = true }
    } }
  }
  return route
}
let first = nearest_neighbor(cities)
print("order given:        {total(cities):.0f}")
print("always the nearest: {total(first):.0f}")
print("undoing crossings:  {total(improve(first)):.0f}")
```

```out
order given:        1223
always the nearest: 483
undoing crossings:  445
```

It is not guaranteed to be the best, but it is good, and it came out in an instant. Delivery trucks use versions of this idea every day.

## Exercises

**1.** An ant goes from the top left corner to the bottom right corner of a grid, walking only right or down. How many paths are there on an 8 by 8 grid?

<details><summary>See the answer</summary>

```velo
let n = 8
var c = [[1] * n for _ in 0..n]
for y in 1..n { for x in 1..n { c[y][x] = c[y - 1][x] + c[y][x - 1] } }
print(c[n - 1][n - 1])
```

```out
3432
```

The paths to a square are the ones that arrive from above plus the ones that arrive from the left.

</details>

**2.** Find the largest sum of **neighboring** numbers in a list with negative values, in O(n).

<details><summary>See the answer</summary>

```velo
fn largest_sum(xs) {
  var here = xs[0]
  var best = xs[0]
  for x in xs[1:] {
    here = max(x, here + x)      # is it worth continuing, or starting again?
    best = max(best, here)
  }
  return best
}
print(largest_sum([-2, 3, 5, -1, 4, -9, 6]))
```

```out
11
```

`here` is the best sum that ends exactly at this item. Saying it in words is what unlocks the problem.

</details>

**3.** Solve the backpack from the beginning with dynamic programming: `m[c]` is the greatest value with capacity `c`.

<details><summary>See the answer</summary>

```velo
let objects = [[3, 40], [4, 50], [7, 70], [1, 10], [5, 45]]
var m = [0] * 11
for [weight, value] in objects {
  for c in 10..=weight step -1 { m[c] = max(m[c], m[c - weight] + value) }
}
print(m[10])
```

```out
110
```

The loop over the capacity goes backwards so as not to use the same object twice.

</details>

## Summary

- Start with brute force: simple and right.
- Greedy is fast, but it has to be proved.
- Dynamic programming keeps the answers to the smaller problems.
- Backtracking tries, gives up early and goes back.
- For some problems, a good and fast answer is the best that is known.

Part 5 was the most demanding of the book. If anything stayed hazy, move on and come back later: these ideas settle with use. Now let us take programs outside the memory.
