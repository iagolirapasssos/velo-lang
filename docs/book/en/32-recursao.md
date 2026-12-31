# Recursion

To understand recursion, you must first understand recursion. The joke is old, and the idea is beautiful: solving a problem using the solution to a **smaller version of itself**.

## The first recursion

The factorial of 5 is 5 × 4 × 3 × 2 × 1. But look: 4 × 3 × 2 × 1 is the factorial of 4. So the factorial of 5 is 5 times the factorial of 4.

```velo
fn factorial(n) {
  if n <= 1 { return 1 }         # base case
  return n * factorial(n - 1)    # recursive case
}
print(factorial(5), factorial(10))
```

```out
120 3628800
```

Every recursion has two parts:

- The **base case**, so simple that the answer is immediate. That is where it stops.
- The **recursive case**, which makes the problem smaller and calls itself.

Without a base case, the function calls itself forever, until the memory runs out:

```velo fail
fn endless(n) = endless(n + 1)
print(endless(0))
```

```out
Runtime error: Maximum call stack size exceeded
  --> main.velo:1
```

## What happens inside

Each call waits for the next one to finish. The calls pile up and then unwind in the opposite order:

```velo
fn factorial(n, level = 0) {
  let margin = "  " * level
  print("{margin}factorial({n})")
  let answer = if n <= 1 { 1 } else { n * factorial(n - 1, level + 1) }
  print("{margin}= {answer}")
  return answer
}
factorial(4)
```

```out
factorial(4)
  factorial(3)
    factorial(2)
      factorial(1)
      = 1
    = 2
  = 6
= 24
```

This pile of calls has a limit, of a few thousand levels. To go through a list of a million items, use a loop.

## The leap of faith

The secret of **writing** a recursion is not trying to follow all the calls in your head. Instead, take a leap of faith: **suppose that the function already works for smaller cases** and ask only how to use that answer.

Turning a text backwards: suppose I already know how to turn everything except the first letter. Then I just put the first one at the end.

```velo
fn reverse(s) = len(s) <= 1 ? s : reverse(s[1:]) + s[0]
print(reverse("recursion"))
```

```out
noisrucer
```

Adding the numbers of a list that has lists inside, at any depth. An ordinary loop gets tangled here, because we do not know how many levels there are. The recursion does not even notice:

```velo
fn deep_sum(x) {
  if x is list { return x.map(deep_sum).sum() }
  return x
}
print(deep_sum([1, [2, 3], [4, [5, [6]]], 7]))
```

```out
28
```

That is the clue for when to use it: **data that contains data of the same kind**. Folders inside folders, comments with replies, parts made of parts.

## The towers of Hanoi

Three pegs and a pile of discs. Move the pile to another peg, one disc at a time, never putting a larger one on a smaller one.

It looks like a difficult puzzle. With the leap of faith, it is three sentences. To move n discs from A to C:

1. move the n - 1 on top from A to B;
2. move the largest from A to C;
3. move the n - 1 from B to C.

```velo
fn hanoi(n, from, to, spare) {
  if n == 0 { return 0 }
  let before = hanoi(n - 1, from, spare, to)
  print("disc {n}: {from} -> {to}")
  return before + 1 + hanoi(n - 1, spare, to, from)
}
print(hanoi(3, "A", "C", "B"), "moves")
```

```out
disc 1: A -> C
disc 2: A -> B
disc 1: C -> B
disc 3: A -> C
disc 1: B -> A
disc 2: B -> C
disc 1: A -> C
7 moves
```

That is 2ⁿ - 1 moves. Legend says that monks are moving 64 discs and that the world ends when they finish. At one move per second, there are over 500 billion years to go.

## When recursion goes too far

The Fibonacci sequence seems made for this: each number is the sum of the two before it.

```velo
var calls = 0
fn fib(n) {
  calls += 1
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}
for n in [10, 20, 25] {
  calls = 0
  print("fib({n}) = {fib(n)} with {calls} calls")
}
```

```out
fib(10) = 55 with 177 calls
fib(20) = 6765 with 21891 calls
fib(25) = 75025 with 242785 calls
```

A disaster. `fib(25)` calculates `fib(5)` again thousands of times. But it is enough to remember the answers, as in the chapter about maps:

```velo
var memory = {}
var calls = 0
fn fib(n) {
  calls += 1
  if n < 2 { return n }
  memory[n] ??= fib(n - 1) + fib(n - 2)
  return memory[n]
}
print(fib(25), "with", calls, "calls")
print(fib(78))
```

```out
75025 with 49 calls
8944394323791464
```

From O(2ⁿ) to O(n) with one line. When the same questions are repeated, keep the answers.

## Drawing with recursion

A ruler has a large mark in the middle, and each half is a smaller ruler:

```velo
fn ruler(n) = n == 0 ? [] : ruler(n - 1) + ["-" * n] + ruler(n - 1)
for mark in ruler(4) { print(mark) }
```

```out
-
--
-
---
-
--
-
----
-
--
-
---
-
--
-
```

The Sierpinski triangle is made of three copies of itself:

```velo
fn sierpinski(n) {
  if n == 0 { return ["*"] }
  let smaller = sierpinski(n - 1)
  let space = " " * (2 ** (n - 1))
  return smaller.map(l => space + l + space) + smaller.map(l => l + " " + l)
}
for line in sierpinski(4) { print(line) }
```

```out
               *
              * *
             *   *
            * * * *
           *       *
          * *     * *
         *   *   *   *
        * * * * * * * *
       *               *
      * *             * *
     *   *           *   *
    * * * *         * * * *
   *       *       *       *
  * *     * *     * *     * *
 *   *   *   *   *   *   *   *
* * * * * * * * * * * * * * * *
```

Shapes that contain themselves are called **fractals**. Ferns, lightning, coastlines and Romanesco broccoli are like that too.

## Generating every possibility

All the orders of a list: choose who comes first and join it with all the orders of the ones left.

```velo
fn orders(xs) {
  if len(xs) <= 1 { return [xs] }
  var all_orders = []
  for i, first in xs {
    let rest = xs[:i] + xs[i + 1:]
    for o in orders(rest) { all_orders.append([first, ...o]) }
  }
  return all_orders
}
for o in orders(["a", "b", "c"]) { print(o.join("")) }
print(len(orders([1, 2, 3, 4, 5, 6])))
```

```out
abc
acb
bac
bca
cab
cba
720
```

## Recursion or a loop?

Everything one does, the other can do too. Choose by the shape of the problem:

- A row of things: loop.
- Things inside things, or a division into parts that are like the whole: recursion.

## Exercises

**1.** Write `power(b, e)` in O(log e), using the fact that b⁸ = (b⁴)².

<details><summary>See the answer</summary>

```velo
fn power(b, e) {
  if e == 0 { return 1 }
  let half = power(b, e // 2)
  return e % 2 == 0 ? half * half : half * half * b
}
print(power(2, 10), power(3, 13))
```

```out
1024 1594323
```

</details>

**2.** Show a tree of folders with indentation. A folder is a map, and a file is a number with its size. Show the total size too.

<details><summary>See the answer</summary>

```velo
let disk = {photos: {beach: {a_jpg: 300, b_jpg: 250}, cover_png: 90}, notes_txt: 4}

fn show(folder, level = 0) {
  var total = 0
  for name, item in folder {
    if item is map {
      print("  " * level + name + "/")
      total += show(item, level + 1)
    } else {
      print("  " * level + "{name} ({item} KB)")
      total += item
    }
  }
  return total
}
print("Total:", show(disk), "KB")
```

```out
photos/
  beach/
    a_jpg (300 KB)
    b_jpg (250 KB)
  cover_png (90 KB)
notes_txt (4 KB)
Total: 644 KB
```

</details>

**3.** In how many ways can you climb a staircase of n steps, taking 1 or 2 at a time?

<details><summary>See the answer</summary>

The last move was of 1 or of 2. Add the ways of reaching the two steps before:

```velo
fn ways(n) = n <= 1 ? 1 : ways(n - 1) + ways(n - 2)
print([ways(n) for n in 1..=8])
```

```out
[1, 2, 3, 5, 8, 13, 21, 34]
```

Fibonacci again. It appears where you least expect it.

</details>

## Summary

- Recursion: a base case and a smaller version of the same problem.
- Take the leap of faith: suppose that it already solves the smaller ones.
- If the questions are repeated, memoize.
- It is the right tool for data inside data.
