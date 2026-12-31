# Sets and destructuring

Two smaller tools that, used well, save a lot of code: one for groups without repetition and another for opening packages of data.

## Sets

A **set** holds values in no particular order and without repeating:

```velo
var present = set(["Ana", "Beto", "Ana"])
present.add("Caio")
present.add("Beto")
print(len(present))
print("Ana" in present)
```

```out
3
true
```

Use a set when the main question is "is it there or not?". As with maps, the answer is almost instant, however large the set is.

The simplest example is finding out whether anything is repeated:

```velo
fn has_repeats(xs) = len(set(xs)) != len(xs)
print(has_repeats([3, 7, 1, 7]), has_repeats([3, 7, 1]))
```

```out
true false
```

## Operations between sets

Do you remember the circle diagrams from school? Here they are:

```velo
use sets
let football = set(["Ana", "Beto", "Caio"])
let chess = set(["Beto", "Duda"])

print("Do both:", sets.to_list(sets.intersection(football, chess)))
print("Do at least one:", sorted(sets.to_list(sets.union(football, chess))))
print("Only football:", sets.to_list(sets.difference(football, chess)))
print("Only one of them:", sorted(sets.to_list(sets.symmetric_difference(football, chess))))
```

```out
Do both: ["Beto"]
Do at least one: ["Ana", "Beto", "Caio", "Duda"]
Only football: ["Ana", "Caio"]
Only one of them: ["Ana", "Caio", "Duda"]
```

An everyday example: the recipe asks for some ingredients, and your kitchen has others. What do you need to buy?

```velo
use sets
let recipe = set(["flour", "eggs", "milk", "yeast"])
let kitchen = set(["eggs", "milk", "salt", "rice"])
print("Buy:", sets.to_list(sets.difference(recipe, kitchen)).join(", "))
```

```out
Buy: flour, yeast
```

## Which collection to use

| I need... | Use |
|---|---|
| items in order, possibly repeated | list |
| to find something by a name or code | map |
| to know whether something has appeared, without repetition | set |

## Destructuring: opening the package

Often you receive several values together and want a name for each one. Instead of taking them one by one:

```velo
let point = [3, 7]
let [x, y] = point
print("x is {x} and y is {y}")
```

```out
x is 3 and y is 7
```

It works with maps, by the names of the fields:

```velo
let film = {title: "A Trip to the Moon", year: 1902, country: "France"}
let {title, year} = film
print("{title} is from {year}")
```

```out
A Trip to the Moon is from 1902
```

You can skip (`_`), give a spare value (`=`), change the name (`as`) and keep the rest (`...`):

```velo
let [gold, _, bronze] = ["Ana", "Beto", "Caio"]
let [first, ...others] = [10, 20, 30, 40]
let {name as who, role = "visitor", ...rest} = {name: "Duda", age: 20, city: "Rio"}
print(gold, bronze)
print(first, others)
print(who, role, rest)
```

```out
Ana Caio
10 [20, 30, 40]
Duda visitor {age: 20, city: "Rio"}
```

And the swap of values that you saw in chapter 3 is just this: it builds a pair and opens it in the opposite order.

```velo
var a = 1
var b = 2
[a, b] = [b, a]
print(a, b)
```

```out
2 1
```

### Returning more than one value

A function returns a single value. But that value can be a package, opened on arrival:

```velo
fn statistics(xs) = {lowest: min(xs), highest: max(xs), average: xs.avg()}

let {lowest, highest, average} = statistics([4, 9, 5])
print(lowest, highest, average)
```

```out
4 9 6
```

With a map, whoever reads knows what each thing is. With a list, you would have to remember the order. For two or three values with an obvious order, like x and y, a list is enough.

### In parameters and in loops

```velo
fn distance([x1, y1], [x2, y2]) = sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
print(distance([0, 0], [3, 4]))

for {name, age} in [{name: "Ana", age: 30}, {name: "Beto", age: 8}] {
  print(name, age >= 18 ? "adult" : "child")
}
```

```out
5
Ana adult
Beto child
```

## match looking inside

Now `match` shows its strength. It recognizes the **shape** of the data and separates the parts at the same time:

```velo
fn describe(shape) = match shape {
  {kind: "circle", radius: r} => "circle with area {3.14159 * r ** 2:.1f}"
  {kind: "rectangle", w, h} if w == h => "square with side {w}"
  {kind: "rectangle", w, h} => "rectangle {w} by {h}"
  [] => "nothing"
  [only] => "a list with just {only}"
  [first, ...rest] => "a list that starts with {first} and has {len(rest)} more"
  _ => "I do not know what it is"
}

print(describe({kind: "circle", radius: 2}))
print(describe({kind: "rectangle", w: 5, h: 5}))
print(describe({kind: "rectangle", w: 5, h: 2}))
print(describe([]))
print(describe(["a", "b", "c"]))
print(describe(42))
```

```out
circle with area 12.6
square with side 5
rectangle 5 by 2
nothing
a list that starts with a and has 2 more
I do not know what it is
```

A good use is the commands of a program. Each line typed becomes a list of words, and `match` understands each format:

```velo
fn execute(line) = match line.words() {
  ["walk", direction] => "You walk {direction}."
  ["take", ...things] if len(things) > 0 => "You take the {things.join(" ")}."
  ["help"] => "Commands: walk, take, help"
  [] => "Say something."
  _ => "I did not understand: {line}"
}
for line in ["walk north", "take bronze key", "fly", ""] { print(execute(line)) }
```

```out
You walk north.
You take the bronze key.
I did not understand: fly
Say something.
```

There is the heart of an adventure game. It comes back in chapter 28.

## Exercises

**1.** Given two lists of students, show who is in both, in alphabetical order.

<details><summary>See the answer</summary>

```velo
let morning = ["Eva", "Ana", "Caio"]
let afternoon = ["Caio", "Duda", "Eva"]
let s = set(afternoon)
print(sorted([a for a in morning if a in s]))
```

```out
["Caio", "Eva"]
```

</details>

**2.** A sentence that uses every letter of the alphabet is called a pangram. Write `is_pangram(sentence)`.

<details><summary>See the answer</summary>

```velo
use text
fn is_pangram(sentence) {
  let letters = set([l for l in text.remove_accents(sentence).lower() if l in "a"..="z"])
  return len(letters) == 26
}
print(is_pangram("The quick brown fox jumps over the lazy dog"))
print(is_pangram("The quick brown fox jumped over the lazy dog"))
```

```out
true
false
```

The second one is a well-known slip: with "jumped" in place of "jumps", the letter S disappears.

</details>

**3.** Write a function that receives `{name, grades}` and returns `{name, average, situation}`, opening the map in the parameter.

<details><summary>See the answer</summary>

```velo
fn evaluate({name, grades}) {
  let average = grades.avg()
  return {name, average, situation: average >= 6 ? "passed" : "failed"}
}
print(evaluate({name: "Ana", grades: [8, 7]}))
```

```out
{name: "Ana", average: 7.5, situation: "passed"}
```

`{name, average}` is a shortcut for `{name: name, average: average}`.

</details>

## Summary

- Sets do not repeat and quickly answer "is it there or not?".
- Destructuring is opening a list or a map into names.
- `match` recognizes the shape of the data and separates the parts at the same time.
