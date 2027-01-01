# Sorting

Putting things in order is useful in itself and makes everything else easier: searching, joining, finding repeats, grouping. It is also the best laboratory for seeing how different ideas solve the same problem at very different costs.

In real life you will use `sorted`. But whoever understands what is inside chooses better.

## Selection: find the smallest, repeat

```velo
fn selection(items) {
  let xs = items.copy()
  for i in 0..len(xs) {
    var smallest = i
    for j in i + 1..len(xs) { if xs[j] < xs[smallest] { smallest = j } }
    [xs[i], xs[smallest]] = [xs[smallest], xs[i]]
    print(xs)
  }
  return xs
}
selection([5, 2, 8, 1, 9])
```

```out
[1, 2, 8, 5, 9]
[1, 2, 8, 5, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
```

It is like arranging books by always taking the shortest one left. Two nested loops: O(n²).

## Insertion: like cards in your hand

Take one card at a time and fit it into the right place among the ones already in your hand:

```velo
fn insertion(items) {
  let xs = items.copy()
  for i in 1..len(xs) {
    let card = xs[i]
    var j = i
    while j > 0 and xs[j - 1] > card {
      xs[j] = xs[j - 1]
      j -= 1
    }
    xs[j] = card
    print(xs)
  }
  return xs
}
insertion([5, 2, 8, 1, 9])
```

```out
[2, 5, 8, 1, 9]
[2, 5, 8, 1, 9]
[1, 2, 5, 8, 9]
[1, 2, 5, 8, 9]
```

This is also O(n²) in the worst case. But if the list is already almost in order, each card moves only a little, and the cost falls close to O(n). That is why it is still used today inside the fastest algorithms, to tidy small pieces.

## Merging: divide and conquer

Now a different idea. Joining two piles **that are already in order** is easy: compare the two cards on top, take the smaller, repeat. It costs O(n).

```velo
fn merge(a, b) {
  var result = []
  var i = 0
  var j = 0
  while i < len(a) and j < len(b) {
    if a[i] <= b[j] { result.append(a[i]); i += 1 }
    else { result.append(b[j]); j += 1 }
  }
  return result + a[i:] + b[j:]
}
print(merge([1, 4, 9], [2, 3, 10, 12]))
```

```out
[1, 2, 3, 4, 9, 10, 12]
```

And how do you get two halves in order? By sorting each one in the same way. A half with a single item is already in order, and that is where the dividing stops:

```velo
fn merge(a, b) {
  var result = []
  var i = 0
  var j = 0
  while i < len(a) and j < len(b) {
    if a[i] <= b[j] { result.append(a[i]); i += 1 }
    else { result.append(b[j]); j += 1 }
  }
  return result + a[i:] + b[j:]
}

fn sort(xs, level = 0) {
  if len(xs) <= 1 { return xs }
  let middle = len(xs) // 2
  let done = merge(sort(xs[:middle], level + 1), sort(xs[middle:], level + 1))
  print("  " * level + "{xs} -> {done}")
  return done
}
sort([5, 2, 8, 1, 9, 3])
```

```out
    [2, 8] -> [2, 8]
  [5, 2, 8] -> [2, 5, 8]
    [9, 3] -> [3, 9]
  [1, 9, 3] -> [1, 3, 9]
[5, 2, 8, 1, 9, 3] -> [1, 2, 3, 5, 8, 9]
```

The function called itself. That is called **recursion** and it is the subject of the next chapter. The cost: the list is cut in half log n times, and at each level we join n items. Total: O(n log n).

## Partition: quicksort

Choose any item, the **pivot**. Put the smaller ones on one side and the larger ones on the other. The pivot is already in the right place. Repeat on each side:

```velo
use random
random.seed(3)

fn quick(xs) {
  if len(xs) <= 1 { return xs }
  let pivot = random.choice(xs)
  let smaller = [x for x in xs if x < pivot]
  let equal = [x for x in xs if x == pivot]
  let larger = [x for x in xs if x > pivot]
  return quick(smaller) + equal + quick(larger)
}
print(quick([5, 2, 8, 1, 9, 3, 5]))
```

```out
[1, 2, 3, 5, 5, 8, 9]
```

On average it is O(n log n). If the pivot is always the worst possible one, it falls to O(n²). Drawing the pivot at random makes that bad luck practically impossible.

## The race

```velo
use random
random.seed(1)

fn count_selection(items) {
  let xs = items.copy()
  var c = 0
  for i in 0..len(xs) {
    var smallest = i
    for j in i + 1..len(xs) { c += 1; if xs[j] < xs[smallest] { smallest = j } }
    [xs[i], xs[smallest]] = [xs[smallest], xs[i]]
  }
  return c
}
fn count_merging(xs) {
  if len(xs) <= 1 { return [xs, 0] }
  let [a, ca] = count_merging(xs[:len(xs) // 2])
  let [b, cb] = count_merging(xs[len(xs) // 2:])
  var result = []
  var i = 0
  var j = 0
  var c = ca + cb
  while i < len(a) and j < len(b) {
    c += 1
    if a[i] <= b[j] { result.append(a[i]); i += 1 } else { result.append(b[j]); j += 1 }
  }
  return [result + a[i:] + b[j:], c]
}

for n in [10, 100, 1000, 3000] {
  let xs = [random.int(0, 9999) for _ in 0..n]
  print("{n:>5} items: selection {count_selection(xs):>8} comparisons, merging {count_merging(xs)[1]:>6}")
}
```

```out
   10 items: selection       45 comparisons, merging     22
  100 items: selection     4950 comparisons, merging    540
 1000 items: selection   499500 comparisons, merging   8701
 3000 items: selection  4498500 comparisons, merging  30882
```

With ten items, it makes no difference. With three thousand, the gap is over a hundred times. It is the table from chapter 29 coming to life.

## Can we do better than n log n?

By comparing items, no. It has been proved: each comparison has two answers, and at least n log n of them are needed to tell apart all the possible orders.

But if you **know something** about the values, you can avoid comparing. Whole grades from 0 to 10? Count how many there are of each:

```velo
fn by_counting(xs, maximum) {
  var how_many = [0] * (maximum + 1)
  for x in xs { how_many[x] += 1 }
  var result = []
  for value, times in how_many { result += [value] * times }
  return result
}
print(by_counting([7, 3, 10, 7, 0, 3, 7], 10))
```

```out
[0, 3, 3, 7, 7, 7, 10]
```

O(n), without a single comparison between items. Knowing your data is worth more than any trick.

## Sorting in practice

```velo
let students = [
  {name: "Bia", group: "B", grade: 8}, {name: "Ana", group: "A", grade: 9},
  {name: "Caio", group: "B", grade: 9}, {name: "Duda", group: "A", grade: 7},
]
# by grade, from highest to lowest
print(sorted(students, key: s => -s.grade).map(s => s.name))

# by group and, inside the group, by grade
let order = sorted(students, key: s => [s.group, -s.grade])
for s in order { print(s.group, s.grade, s.name) }
```

```out
["Ana", "Caio", "Bia", "Duda"]
A 9 Ana
A 7 Duda
B 9 Caio
B 8 Bia
```

A list as the key compares the first item and, if there is a tie, the second.

### Stability

When two items tie, a **stable** sort keeps the order they were in. `sorted` is stable. That lets you sort by name and then by grade, and those who tie on the grade stay in alphabetical order.

### Accented text and numbers

```velo
use sort
use text
let names = ["Zeca", "Álvaro", "bruno", "Ana"]
print(sorted(names))
print(sorted(names, key: n => text.remove_accents(n).lower()))
print(sorted(["photo10", "photo2", "photo1"]), sort.natural(["photo10", "photo2", "photo1"]))
```

```out
["Ana", "Zeca", "bruno", "Álvaro"]
["Álvaro", "Ana", "bruno", "Zeca"]
["photo1", "photo10", "photo2"] ["photo1", "photo2", "photo10"]
```

The order of the numbers of the letters is not the order of a dictionary. Tell the program what you consider to be order.

## Exercises

**1.** Use a sorted list to find the smallest difference between any two numbers of a list.

<details><summary>See the answer</summary>

```velo
use iter
fn smallest_difference(xs) = min(list(iter.pairwise(sorted(xs))).map(([a, b]) => b - a))
print(smallest_difference([30, 5, 18, 26, 90]))
```

```out
4
```

After sorting, the closest ones are neighbors. What would cost O(n²) now costs O(n log n).

</details>

**2.** Write a function that says whether the list is in order.

<details><summary>See the answer</summary>

```velo
fn in_order(xs) {
  for i in 1..len(xs) { if xs[i - 1] > xs[i] { return false } }
  return true
}
print(in_order([1, 2, 2, 5]), in_order([3, 1]), in_order([]))
```

```out
true false true
```

</details>

**3.** Given meetings with a start and an end, what is the largest number of them that fits in a single room, without overlapping?

<details><summary>See the answer</summary>

```velo
fn fit(meetings) {
  var free_from = 0
  var chosen = []
  for [start, end] in sorted(meetings, key: m => m[1]) {
    if start >= free_from { chosen.append([start, end]); free_from = end }
  }
  return chosen
}
print(fit([[9, 12], [9, 10], [10, 11], [11, 13], [12, 14]]))
```

```out
[[9, 10], [10, 11], [11, 13]]
```

Always choosing the one that **ends** first leaves the most free time. Sorting by the right criterion solved the whole problem.

</details>

## Summary

- Selection and insertion are simple and O(n²). Merging and quicksort are O(n log n).
- Knowing the data can avoid the comparisons.
- In practice, use `sorted` with a good `key`.
