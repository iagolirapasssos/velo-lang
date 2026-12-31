# Maps: finding by name

In a list, you find things by their position. But nobody looks up a phone number by its position in the address book: you look it up by name. A **map** connects each **key** to a **value**.

## Creating and reading

```velo
let ages = {"Ana": 30, "Beto": 25, "Caio": 41}
print(ages["Beto"])
print(len(ages))
print("Duda" in ages)
print(ages["Duda"])
```

```out
25
3
false
nil
```

A key that does not exist gives `nil`, not an error. Combine it with `??` to have a spare value:

```velo
let stock = {apple: 12, pear: 0}
print(stock["grape"] ?? "we do not sell it")
print(stock["pear"] ?? "we do not sell it")
```

```out
we do not sell it
0
```

The second line gave `0`. The `??` only replaces `nil`, and zero is a real answer.

## Maps as record cards

When the keys are simple names, leave out the quotes and use the point. That way a map becomes a card with fields:

```velo
var student = {name: "Ana", age: 15, grades: [8, 9.5]}
print(student.name, student.grades[1])
student.age += 1
student.city = "Natal"        # creates a new field
print(student)
```

```out
Ana 9.5
{name: "Ana", age: 16, grades: [8, 9.5], city: "Natal"}
```

Cards can have cards inside them. To go down safely into something that may not exist, use `?.`:

```velo
let person = {name: "Ana", address: {street: "Flower Street", number: 10}}
print(person.address.street)
print(person?.job?.phone ?? "no work phone")
```

```out
Flower Street
no work phone
```

Without the `?.`, reading `phone` from something that is `nil` would stop the program.

## Going through

```velo
let prices = {coffee: 8.5, cake: 12, juice: 9}
for item, price in prices {
  print("{item:<6} $ {price:>6.2f}")
}
print(keys(prices), values(prices))
print("Everything:", sum(values(prices)))
```

```out
coffee $   8.50
cake   $  12.00
juice  $   9.00
["coffee", "cake", "juice"] [8.5, 12, 9]
Everything: 29.5
```

## Removing

```velo
use maps
var contacts = {ana: "9999-1111", beto: "9999-2222"}
print(maps.remove(contacts, "ana"), maps.remove(contacts, "zeca"))
print(contacts)
```

```out
true false
{beto: "9999-2222"}
```

## Counting with maps

This recipe is worth learning by heart. How many times does each letter appear?

```velo
var count = {}
for letter in "red river" {
  if letter == " " { continue }
  count[letter] = (count[letter] ?? 0) + 1
}
print(count)
```

```out
{r: 3, e: 2, d: 1, i: 1, v: 1}
```

Read the main line: "the new total is what was there, or zero if there was nothing, plus one". In a single loop we count all the letters. With lists, we would have to look for each one every time.

Because it is so common, there is a ready-made one:

```velo
use collections { Counter }
let c = Counter("the more you read the more you know and the more you know the better".words())
print(c.most_common(3))
```

```out
[["the", 4], ["more", 3], ["you", 3]]
```

## Grouping

Another classic recipe: sorting into drawers. Compare it with the counting one and see how similar they are. The square brackets in `for [name, class]` open each pair of the list into two names. (Without them, the two names would be the position and the item, as in chapter 10.)

```velo
let students = [["Ana", "8A"], ["Beto", "8B"], ["Caio", "8A"], ["Duda", "8B"], ["Eva", "8A"]]
var groups = {}
for [name, group] in students {
  groups[group] ??= []            # creates the drawer if it does not exist yet
  groups[group].append(name)
}
for group, names in groups { print(group, names.join(", ")) }
```

```out
8A Ana, Caio, Eva
8B Beto, Duda
```

## Remembering results

A map also works as a memory. If a calculation takes long and is repeated, keep the answer:

```velo
var memory = {}
var sums = 0
fn slow(n) {
  if n in memory { return memory[n] }
  sums += 1                       # imagine a ten-second calculation here
  let answer = n ** 3 + 1
  memory[n] = answer
  return answer
}
for n in [5, 8, 5, 5, 8] { print(slow(n), end: " ") }
print("\n{sums} calculations made for 5 questions")
```

```out
126 513 126 126 513
2 calculations made for 5 questions
```

This technique is called **memoization**. In chapter 36 it turns impossible programs into instant ones.

## Why they are so fast

Finding a key in a map with a million items takes almost the same time as in one with ten. How?

The key goes through a function that turns it into a number, called a **hash function**. That number says which drawer to keep it in. When it is time to look, the same calculation points straight to the right drawer, without looking at the others. It is like a library in which the title itself tells you the shelf.

## Combining maps

```velo
let default = {theme: "light", font: 14, sound: true}
let choices = {theme: "dark", font: 18}
print({...default, ...choices})
```

```out
{theme: "dark", font: 18, sound: true}
```

The three dots spread out the contents. When the key is repeated, the last one wins. That is how most programs join the factory settings with yours.

## Exercises

**1.** Make a translator: a map with words in English and Portuguese, which translates a sentence word by word and leaves what it does not know as it is.

<details><summary>See the answer</summary>

```velo
let dictionary = {i: "eu", like: "gosto", blue: "azuis", cats: "gatos", and: "e"}
fn translate(sentence) = sentence.lower().words().map(w => dictionary[w] ?? w).join(" ")
print(translate("I like blue cats and candy"))
```

```out
eu gosto azuis gatos e candy
```

In Portuguese one says "Eu gosto de gatos azuis". The result shows why translating is hard: replacing words is not enough.

</details>

**2.** Given the sales `[["ana", 100], ["beto", 50], ["ana", 70]]`, show each person's total, from highest to lowest.

<details><summary>See the answer</summary>

```velo
let sales = [["ana", 100], ["beto", 50], ["ana", 70], ["caio", 90]]
var totals = {}
for [who, amount] in sales { totals[who] = (totals[who] ?? 0) + amount }
for who, total in sorted(items(totals), key: pair => -pair[1]) { print(who, total) }
```

```out
ana 170
caio 90
beto 50
```

</details>

**3.** Two texts are anagrams when they have the same letters in another order, like "listen" and "silent". Group the anagrams of a list.

<details><summary>See the answer</summary>

```velo
let words = ["listen", "stale", "silent", "least", "enlist", "sun"]
let groups = words.group_by(w => sorted(w.chars()).join(""))
for group in values(groups) { print(group) }
```

```out
["listen", "silent", "enlist"]
["stale", "least"]
["sun"]
```

Anagrams become equal when their letters are put in order, so that works as a key.

</details>

**4.** Invert a map: values become keys. What happens when two values are equal?

<details><summary>See the answer</summary>

```velo
fn invert(m) {
  var result = {}
  for key, value in m {
    result[value] ??= []
    result[value].append(key)
  }
  return result
}
print(invert({ana: "blue", beto: "green", caio: "blue"}))
```

```out
{blue: ["ana", "caio"], green: ["beto"]}
```

By keeping lists, nobody gets lost.

</details>

## Summary

- A map connects keys to values, and finding by key is almost instant.
- A key that does not exist gives `nil`. Use `??` for a spare value and `?.` to go down safely.
- Counting, grouping and remembering are the three great recipes with maps.
