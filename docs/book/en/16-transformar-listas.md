# Transforming lists

In the chapter about loops you saw recipes: counting, accumulating, building. They are so common that they got names and short forms. Whoever knows them writes in one line what used to take five, and the line reads almost like a sentence.

## map: transforming each item

```velo
let prices = [10, 25, 40]
let with_tax = prices.map(p => p * 1.1)
print(with_tax.map(p => p.round(2)))
print(["ana", "beto"].map(n => n.capitalize()))
```

```out
[11, 27.5, 44]
["Ana", "Beto"]
```

`map` returns a list **of the same size**, with each item transformed.

## filter: choosing items

```velo
let ages = [12, 18, 35, 9, 60]
print(ages.filter(a => a >= 18))
print(["sun", "", "moon", ""].filter(s => s != ""))
```

```out
[18, 35, 60]
["sun", "moon"]
```

`filter` returns only the items that pass the test. The items themselves do not change.

## reduce: gathering everything into one value

```velo
let numbers = [3, 8, 2, 5]
print(numbers.reduce((so_far, n) => so_far + n, 0))
print(numbers.reduce((so_far, n) => so_far * n, 1))
print(numbers.reduce((so_far, n) => max(so_far, n), -inf))
```

```out
18
240
8
```

The last argument is the initial value. Step by step, the first line does 0+3, then 3+8, then 11+2, then 13+5.

For sum, smallest and largest there are already `sum`, `min` and `max`. Keep `reduce` for what has no ready-made name.

## Chaining

```velo
let sales = [
  {product: "notebook", price: 18.5, quantity: 4},
  {product: "pen", price: 2.0, quantity: 30},
  {product: "backpack", price: 150.0, quantity: 1},
  {product: "eraser", price: 1.5, quantity: 5},
]

let total_of_the_big_ones = sales
  .map(s => s.price * s.quantity)
  .filter(t => t >= 50)
  .reduce((sum, t) => sum + t, 0)

print(total_of_the_big_ones)
```

```out
284
```

Read from top to bottom: work out the total of each sale, keep the ones of 50 and up, add them. Each line is a step.

## Comprehensions

The same idea has an even more direct form, inspired by mathematics: **[what I want, for each item, if it passes the test]**.

```velo
print([n ** 2 for n in 1..=10])
print([n for n in 1..=30 if n % 7 == 0])
print([w.upper() for w in ["sun", "moon", "sea"] if w != "moon"])
```

```out
[1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
[7, 14, 21, 28]
["SUN", "SEA"]
```

One comprehension inside another builds tables:

```velo
let table = [[i * j for j in 1..=5] for i in 1..=5]
for row in table { print(row) }
```

```out
[1, 2, 3, 4, 5]
[2, 4, 6, 8, 10]
[3, 6, 9, 12, 15]
[4, 8, 12, 16, 20]
[5, 10, 15, 20, 25]
```

And, undoing the rows with `flatten`, you get all the combinations in a single list:

```velo
print([["{letter}{n}" for n in 1..=3] for letter in "abc"].flatten())
```

```out
["a1", "a2", "a3", "b1", "b2", "b3", "c1", "c2", "c3"]
```

### Which one to use?

- For transforming or choosing, comprehensions are usually the most readable.
- When there are several steps, chained `map` and `filter` show the order better.
- When the body has more than one action, or needs to show something halfway, an ordinary `for` is the clearest.

No form is more "professional" than the others. The best one is the one you would understand quickly six months from now.

## Other useful tools

```velo
let names = ["Ana", "Beto", "Caio"]
let grades = [9, 7, 8]
print(zip(names, grades))                     # joins in pairs
for name, grade in zip(names, grades) { print(name, grade) }

print([1, 2, 3, 4, 5, 6, 7].chunk(3))         # in groups of 3
print([[1, 2], [3], []].flatten())            # undoes one level
print([5, 3, 8, 1].take(2), [5, 3, 8, 1].skip(2))
print(["plum", "pear", "fig", "peach"].group_by(f => f[0]))
```

```out
[["Ana", 9], ["Beto", 7], ["Caio", 8]]
Ana 9
Beto 7
Caio 8
[[1, 2, 3], [4, 5, 6], [7]]
[1, 2, 3]
[5, 3] [8, 1]
{p: ["plum", "pear", "peach"], f: ["fig"]}
```

Notice `group_by`: it sorts things into drawers. The key is the first letter, and the value is the list of what fell in there.

## Example: the class report

```velo
let students = [
  {name: "Ana", grades: [9, 8.5, 10]},
  {name: "Beto", grades: [5, 4, 6.5]},
  {name: "Caio", grades: [7, 8, 7.5]},
  {name: "Duda", grades: [3, 5, 4]},
]

let report = [{name: s.name, average: s.grades.avg()} for s in students]
let passed = report.filter(s => s.average >= 6)

for s in sorted(report, key: s => -s.average) {
  print("{s.name:<6}{s.average:>5.1f}  {"#" * round(s.average)}")
}
print("Passed:", passed.map(s => s.name).join(", "))
print("Class average: {report.map(s => s.average).avg():.2f}")
```

```out
Ana     9.2  #########
Caio    7.5  ########
Beto    5.2  #####
Duda    4.0  ####
Passed: Ana, Caio
Class average: 6.46
```

## Exercises

**1.** Given a list of temperatures in Celsius, make one in Fahrenheit with only those above 25 °C.

<details><summary>See the answer</summary>

```velo
let temperatures = [18, 27, 31, 22, 26]
print([c * 9 / 5 + 32 for c in temperatures if c > 25])
```

```out
[80.6, 87.8, 78.8]
```

</details>

**2.** Make a function that returns the words of a sentence with more than 4 letters, in alphabetical order and without repeating.

<details><summary>See the answer</summary>

```velo
fn long_words(sentence) = sorted(sentence.lower().words().filter(w => w.len() > 4).unique())
print(long_words("Those who dance often sing and those who sing often smile"))
```

```out
["dance", "often", "smile", "those"]
```

</details>

**3.** An identity matrix has 1 on the diagonal and 0 everywhere else. Create a 4 by 4 one in one line.

<details><summary>See the answer</summary>

```velo
for row in [[i == j ? 1 : 0 for j in 0..4] for i in 0..4] { print(row) }
```

```out
[1, 0, 0, 0]
[0, 1, 0, 0]
[0, 0, 1, 0]
[0, 0, 0, 1]
```

</details>

**4.** Without using `map`, write your own function `my_map(xs, f)`. Then `my_filter` and `my_reduce`.

<details><summary>See the answer</summary>

```velo
fn my_map(xs, f) = [f(x) for x in xs]
fn my_filter(xs, f) = [x for x in xs if f(x)]
fn my_reduce(xs, f, start) {
  var result = start
  for x in xs { result = f(result, x) }
  return result
}
let xs = [1, 2, 3, 4]
print(my_map(xs, x => x * 10), my_filter(xs, x => x > 2), my_reduce(xs, (a, b) => a + b, 0))
```

```out
[10, 20, 30, 40] [3, 4] 10
```

Writing again what already exists is a great exercise: it takes the magic out of the tools.

</details>

## Summary

- `map` transforms, `filter` chooses, `reduce` gathers.
- A comprehension does the first two in one line: `[expression for x in xs if test]`.
- `zip`, `chunk`, `flatten` and `group_by` solve common tidying jobs.
