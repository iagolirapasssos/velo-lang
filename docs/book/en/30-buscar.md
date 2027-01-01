# Searching

Finding one thing among many is perhaps the most common task in computing. This chapter shows the three great strategies and when each one wins.

## Linear search: looking one by one

```velo
fn search(xs, target) {
  for i, x in xs { if x == target { return i } }
  return nil
}
print(search([40, 12, 77, 5], 77), search([40, 12], 99))
```

```out
2 nil
```

It costs O(n). It works on any list, in any order. If you search only once, or the list is small, it is the right choice.

## Binary search: cutting in half

You do not look up a word in the dictionary page by page. You open it in the middle, see whether you went past, and throw half away. That only works because the dictionary is **in order**.

```velo
fn binary_search(xs, target) {
  var start = 0
  var end = len(xs) - 1
  while start <= end {
    let middle = (start + end) // 2
    if xs[middle] == target { return middle }
    if xs[middle] < target { start = middle + 1 }   # it is in the right half
    else { end = middle - 1 }                       # it is in the left half
  }
  return nil
}
let xs = [3, 8, 15, 22, 31, 47, 58, 60, 79]
print(binary_search(xs, 47), binary_search(xs, 50))
```

```out
5 nil
```

Let us watch the cutting happen:

```velo
let xs = [3, 8, 15, 22, 31, 47, 58, 60, 79]
let target = 58
var start = 0
var end = len(xs) - 1
while start <= end {
  let middle = (start + end) // 2
  print([i < start or i > end ? "  ." : i == middle ? "{x:>3}".replace_all(" ", ">") : "{x:>3}" for i, x in xs].join(" "))
  if xs[middle] == target { print("found at position", middle); break }
  if xs[middle] < target { start = middle + 1 } else { end = middle - 1 }
}
```

```out
  3   8  15  22 >31  47  58  60  79
  .   .   .   .   .  47 >58  60  79
found at position 6
```

The cost is O(log n). Doubling the size of the list adds **one** comparison:

```velo
use math
for n in [1_000, 1_000_000, 1_000_000_000] {
  print("{n:>13} items: up to {n:>13} steps with linear, {ceil(math.log2(n + 1)):>2} with binary")
}
```

```out
         1000 items: up to          1000 steps with linear, 10 with binary
      1000000 items: up to       1000000 steps with linear, 20 with binary
   1000000000 items: up to    1000000000 steps with linear, 30 with binary
```

### What usually goes wrong

The idea of binary search dates from 1946, and the first published version without any bug only came out many years later. The mistakes live at the edges:

- `while start < end`, without the equals sign, forgets the case of a single item left.
- `start = middle`, without the `+ 1`, may never finish.

It is a great candidate for tests. And, in real life, use the ready-made version:

```velo
use lists
print(lists.binary_search([3, 8, 15, 22], 15))
```

```out
2
```

## Searching for an answer, not an item

Binary search is good for much more than lists. It works whenever there is a question whose answer goes "no, no, no, ..., yes, yes, yes". We look for the point where it changes.

The square root of a number, using only multiplication:

```velo
fn root(n, precision = 1e-9) {
  var low = 0.0
  var high = max(1.0, n)
  while high - low > precision {
    let middle = (low + high) / 2
    if middle * middle < n { low = middle } else { high = middle }
  }
  return high
}
print(root(2).round(6), root(144).round(6))
```

```out
1.414214 12
```

Another example. You have books with certain numbers of pages, which have to be read in order, in `d` days. What is the smallest number of pages per day that lets you finish? Testing whether a limit will do is easy. And, if one limit will do, all the larger ones will too. So, binary search:

```velo
fn days_needed(books, limit) {
  var days = 1
  var today = 0
  for pages in books {
    if today + pages > limit { days += 1; today = 0 }
    today += pages
  }
  return days
}
fn smallest_limit(books, days) {
  var low = max(books)
  var high = sum(books)
  while low < high {
    let middle = (low + high) // 2
    if days_needed(books, middle) <= days { high = middle } else { low = middle + 1 }
  }
  return low
}
print(smallest_limit([120, 80, 200, 150, 60, 90], 3))
```

```out
300
```

## Indexes: prepare once, find always

If you are going to search many times, it is worth organizing first. An **index** is a map that says where each thing is, like the one at the end of a book:

```velo
let students = [
  {number: 31, name: "Ana"}, {number: 7, name: "Beto"}, {number: 88, name: "Caio"},
]
var by_number = {}
for s in students { by_number[s.number] = s }

print(by_number[7].name)
```

```out
Beto
```

Building it costs O(n). Each search after that costs O(1).

## A text search engine

Internet search engines use an **inverted index**: for each word, the list of pages where it appears. Here is a toy one, which works on the same principle:

```velo
use text

let pages = {
  recipe: "carrot cake with chocolate frosting",
  garden: "how to grow carrot and lettuce at home",
  history: "the history of chocolate in america",
}

var index = {}
for page, content in pages {
  for word in text.remove_accents(content).lower().words().unique() {
    index[word] ??= []
    index[word].append(page)
  }
}

fn search(question) {
  var points = {}
  for w in text.remove_accents(question).lower().words() {
    for page in index[w] ?? [] { points[page] = (points[page] ?? 0) + 1 }
  }
  return sorted(items(points), key: pair => -pair[1]).map(pair => pair[0])
}

print(search("chocolate cake"))
print(search("grow carrot"))
print(search("dinosaur"))
```

```out
["recipe", "history"]
["garden", "recipe"]
[]
```

The page with the most words from the question comes first. Real search engines weigh many other things, but this index is still at the center.

## Which one to use

| Situation | Strategy | Cost per search |
|---|---|---|
| few searches, or a small list | linear | O(n) |
| a list that is already in order | binary | O(log n) |
| many searches by the same key | an index in a map | O(1) |
| "the largest up to", "the next one after" | binary on a sorted list | O(log n) |

## Exercises

**1.** In a sorted list with repeated values, find the **first** position of a value.

<details><summary>See the answer</summary>

```velo
fn first(xs, target) {
  var start = 0
  var end = len(xs)
  while start < end {
    let middle = (start + end) // 2
    if xs[middle] < target { start = middle + 1 } else { end = middle }
  }
  return start < len(xs) and xs[start] == target ? start : nil
}
print(first([1, 3, 3, 3, 7], 3), first([1, 3], 2))
```

```out
1 nil
```

</details>

**2.** Make the reversed guessing game for numbers from 1 to a million, and count the worst case with some random secrets.

<details><summary>See the answer</summary>

```velo
use random
random.seed(5)
fn tries(secret, maximum) {
  var low = 1
  var high = maximum
  var n = 0
  loop {
    n += 1
    let g = (low + high) // 2
    if g == secret { return n }
    if g < secret { low = g + 1 } else { high = g - 1 }
  }
}
print(max([tries(random.int(1, 1_000_000), 1_000_000) for _ in 0..5000]))
```

```out
20
```

</details>

**3.** In the search engine, very common words such as "of" and "the" get in the way. Ignore them.

<details><summary>See the answer</summary>

Keep a set of common words and skip them in both places, when building the index and when reading the question:

```velo
let COMMON = set(["the", "a", "an", "of", "and", "in", "to", "at", "with", "on"])
fn important(sentence) = [w for w in sentence.lower().words() if w not in COMMON]
print(important("the history of chocolate in america"))
```

```out
["history", "chocolate", "america"]
```

</details>

## Summary

- Linear search looks at everything. Binary search cuts in half, but it requires order.
- Binary search also finds the point where an answer changes from "no" to "yes".
- For many searches, build an index.
