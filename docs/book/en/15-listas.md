# Lists

A variable holds one value. But a class has thirty students, and a month has thirty-one days. A **list** holds many values, in order, under a single name.

## Creating and reading

```velo
let shopping = ["bread", "milk", "eggs"]
print(shopping)
print(len(shopping))
print(shopping[0], shopping[-1])
print(shopping[0:2])
print("milk" in shopping)
```

```out
["bread", "milk", "eggs"]
3
bread eggs
["bread", "milk"]
true
```

Everything you learned about positions and slices of texts applies here: the counting starts at zero, negative numbers count from the end, and the slice does not include the last number.

Asking for a position that does not exist stops the program with a clear message:

```velo fail
let shopping = ["bread", "milk", "eggs"]
print(shopping[3])
```

```out
Runtime error: Index 3 is out of range (size 3)
  --> main.velo:2
```

## Changing

Unlike texts, lists can change on the inside:

```velo
var queue = ["Ana", "Beto"]
queue.append("Caio")          # joins at the end
print(queue)
queue.insert(1, "Duda")       # joins at position 1
print(queue)
queue[0] = "Alice"            # replaces
print(queue)
let gone = queue.remove_at(0) # takes from position 0 and returns it
print(gone, "left. Remaining:", queue)
queue.remove("Beto")          # takes out by value
print(queue)
print(queue.pop(), queue)     # takes the last one
```

```out
["Ana", "Beto", "Caio"]
["Ana", "Duda", "Beto", "Caio"]
["Alice", "Duda", "Beto", "Caio"]
Alice left. Remaining: ["Duda", "Beto", "Caio"]
["Duda", "Caio"]
Caio ["Duda"]
```

A detail that confuses people at first: a list created with `let` can also change on the inside. `let` prevents the **name** from pointing to another list. The contents are another story. To lock the contents, use `freeze`:

```velo fail
let days = freeze(["Mon", "Tue", "Wed"])
days.append("Thu")
```

```out
Runtime error: Cannot add property 3, object is not extensible
  --> main.velo:2
```

## Two names, the same list

This is one of the most important subjects in the book. Think before you run it:

```velo
let a = [1, 2, 3]
let b = a
b.append(4)
print(a)
```

```out
[1, 2, 3, 4]
```

With numbers, `b = a` copies the value. With lists, `b = a` makes both names point to the **same** list. It is like a shared document on the internet: two addresses, a single document.

To have a separate list, ask for a copy:

```velo
let a = [1, 2, 3]
let b = a.copy()
b.append(4)
print(a, b)
```

```out
[1, 2, 3] [1, 2, 3, 4]
```

If there are lists inside the list, `copy` copies only the outer one. To copy everything, at every level, use `deepcopy`.

The same applies when you hand a list to a function. The function receives the list, not a copy:

```velo
fn double_in_place(xs) {
  for i in 0..len(xs) { xs[i] *= 2 }
}
fn doubled(xs) = xs.map(x => x * 2)

let values = [1, 2, 3]
print(doubled(values), "and the original:", values)
double_in_place(values)
print("now it changed:", values)
```

```out
[2, 4, 6] and the original: [1, 2, 3]
now it changed: [2, 4, 6]
```

Prefer functions like `doubled`, which return a new list. Surprises happen when something changes far from where you are looking.

## Sorting

```velo
let grades = [7, 9.5, 4, 8]
print(sorted(grades))
print(sorted(grades, reverse: true))
print(grades)                   # still as it was

var players = [["Ana", 120], ["Beto", 300], ["Caio", 80]]
players.sort_by(p => -p[1])     # changes the list itself
print(players)
```

```out
[4, 7, 8, 9.5]
[9.5, 8, 7, 4]
[7, 9.5, 4, 8]
[["Beto", 300], ["Ana", 120], ["Caio", 80]]
```

`sorted(xs)` returns a new list. `xs.sort()` and `xs.sort_by(f)` change the one you have. The `-p[1]` puts them from highest to lowest.

## Ready-made questions

```velo
let grades = [7, 9.5, 4, 8, 7]
print(sum(grades), min(grades), max(grades), grades.avg())
print(grades.count(7), grades.index_of(4), grades.unique())
print(grades.reversed(), grades.first(), grades.last())
print(any(grades, n => n < 5), all(grades, n => n >= 0))
```

```out
35.5 4 9.5 7.1
2 2 [7, 9.5, 4, 8]
[7, 8, 4, 9.5, 7] 7 7
true true
```

## Lists inside lists

A table is a list of rows, and each row is a list:

```velo
var board = [
  [".", ".", "."],
  [".", "X", "."],
  ["O", ".", "."],
]
print(board[1][1])        # row 1, column 1
board[0][2] = "O"
for row in board { print(row.join(" ")) }
```

```out
X
. . O
. X .
O . .
```

There is a trap in creating a table of any size. Multiplying the list repeats the **same** row:

```velo
var wrong = [[0] * 3] * 2
wrong[0][0] = 9
print(wrong)

var right = [[0] * 3 for _ in 0..2]
right[0][0] = 9
print(right)
```

```out
[[9, 0, 0], [9, 0, 0]]
[[9, 0, 0], [0, 0, 0]]
```

The right way builds a new row at each turn. It is called a comprehension, and it is the subject of the next chapter.

## Example: tic-tac-toe

Who won? It is enough to look at the eight possible lines:

```velo
fn winner(t) {
  let lines = [
    [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
    [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]],
  ]
  for [[a, b], [c, d], [e, f]] in lines {
    let mark = t[a][b]
    if mark != "." and mark == t[c][d] and mark == t[e][f] { return mark }
  }
  return nil
}

print(winner([["X", "O", "O"], [".", "X", "O"], [".", ".", "X"]]))
print(winner([["X", "O", "."], [".", ".", "."], [".", ".", "."]]))
```

```out
X
nil
```

The `for [[a, b], [c, d], [e, f]]` already separates each line into six numbers. Chapter 18 explains this form.

## Exercises

**1.** Write `second_largest(xs)` without sorting the list.

<details><summary>See the answer</summary>

```velo
fn second_largest(xs) {
  var largest = -inf
  var second = -inf
  for x in xs {
    if x > largest { second = largest; largest = x }
    else if x > second and x != largest { second = x }
  }
  return second
}
print(second_largest([4, 9, 2, 9, 7]))
```

```out
7
```

`-inf` is minus infinity: any number is greater than it.

</details>

**2.** Write `rotate(xs, n)`, which moves the first `n` items to the end.

<details><summary>See the answer</summary>

```velo
fn rotate(xs, n) {
  let cut = n % len(xs)
  return xs[cut:] + xs[:cut]
}
print(rotate([1, 2, 3, 4, 5], 2), rotate([1, 2, 3], 4))
```

```out
[3, 4, 5, 1, 2] [2, 3, 1]
```

</details>

**3.** Simulate a queue at a bank: start with three people, serve two, let two more arrive, and show the queue after each event.

<details><summary>See the answer</summary>

```velo
var queue = ["Ana", "Beto", "Caio"]
print("Serving", queue.remove_at(0), "- queue:", queue)
print("Serving", queue.remove_at(0), "- queue:", queue)
for newcomer in ["Duda", "Eva"] {
  queue.append(newcomer)
  print("Arrived:", newcomer, "- queue:", queue)
}
```

```out
Serving Ana - queue: ["Beto", "Caio"]
Serving Beto - queue: ["Caio"]
Arrived: Duda - queue: ["Caio", "Duda"]
Arrived: Eva - queue: ["Caio", "Duda", "Eva"]
```

</details>

**4.** Write `transposed(table)`, which swaps rows and columns.

<details><summary>See the answer</summary>

```velo
fn transposed(table) {
  var result = []
  for column in 0..len(table[0]) {
    var row = []
    for r in table { row.append(r[column]) }
    result.append(row)
  }
  return result
}
for row in transposed([[1, 2, 3], [4, 5, 6]]) { print(row) }
```

```out
[1, 4]
[2, 5]
[3, 6]
```

</details>

## Summary

- Lists hold values in order and can change.
- `b = a` does not copy a list: both names point to the same one. Use `copy` or `deepcopy`.
- `sorted` returns a new one. `sort` and `sort_by` change the list itself.
- A table is a list of lists.
