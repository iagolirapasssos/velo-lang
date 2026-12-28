# Collections

## Lists

```velo
var fruits = ["apple", "banana"]
fruits.append("cherry")
print(fruits[0], fruits[-1], len(fruits))   # apple cherry 3
print(fruits[1:3])                          # ["banana", "cherry"]
fruits[0] = "avocado"
print("banana" in fruits)                   # true
```

Reading an index that does not exist is an error with a clear message (`Index 10 is out of range (size 3)`), so bugs do not hide.

List methods: `append(x)`, `extend(list)`, `insert(i, x)`, `remove(x)`, `remove_at(i)`, `pop()`, `clear()`, `first()`, `last()`, `contains(x)`, `count(x)`, `index_of(x)`, `sorted()`, `sort()` (changes the list; `sort(x => x.age)` sorts by a key and `sort((a, b) => a - b)` compares), `sort_by(f)`, `reversed()`, `unique()`, `shuffled()`, `chunk(n)`, `take(n)`, `skip(n)`, `sum()`, `avg()`, `group_by(f)`, `flatten()`, `zip(other)`, `is_empty()`, `copy()`, plus all JavaScript array methods such as `map`, `filter`, `reduce`, `find`, `some`, `every`, `join`, `includes`.

## Comprehensions

```velo
let squares = [n * n for n in 1..=10]
let evens = [n for n in 1..=20 if n % 2 == 0]
let people = [{name: "Ana", age: 30}, {name: "Leo", age: 12}]
let names = [p.name for p in people if p.age >= 18]
print(squares, evens, names)
```

## Maps

Maps store values by key:

```velo
var user = {name: "Ana", age: 30, "favorite color": "blue"}
user.city = "Recife"
user["age"] += 1
print(user.name, user["favorite color"])
print("age" in user, keys(user), values(user))
for key, value in user { print(key, value) }
print(user.phone ?? "no phone")     # missing keys are nil
```

Shorthand: `{name, age}` is `{name: name, age: age}`. Spread: `{...defaults, ...options}`.

The `maps` module has `get`, `merge`, `filter`, `map_values`, `invert`, `counter` and more.

## Destructuring

```velo
let [x, y] = [10, 20]
let user = {name: "Ana", age: 30}
let {name, age} = user
let [first, [second, third]] = [1, [2, 3]]    # lists inside lists
var a = 1
var b = 2
[a, b] = [b, a]     # swap
print(x, y, name, age, first, second, third, a, b)
```

Take a value under another name with `as`, give a default with `=` and keep what is left with `...`:

```velo
let user = {name: "Ana", age: 30, city: "Natal", home: {zip: "59000"}}
let {name as who, role = "student", home as {zip}, ...others} = user
let [first, second = 0, ...tail] = [1]
let [_, month, _] = [2026, 12, 28]            # _ skips a place
print(who, role, zip, others, first, second, tail, month)

for [key, value] in {one: 1, two: 2} { print(key, value) }
for {id, name = "?"} in [{id: 1}, {id: 2, name: "B"}] { print(id, name) }
```

A default is used only when the name is not there: a value that is `nil` stays `nil`.

## Sets

```velo
let tags = set(["a", "b", "a"])
tags.add("c")
print(len(tags), "a" in tags)
```

The `sets` module has `union`, `intersection`, `difference` and `is_subset`. `+` and `-` also work on sets.

## Ranges

`0..5` is 0, 1, 2, 3, 4 and `0..=5` includes 5. Ranges work in `for`, `in`, `list(1..4)` and `len(1..10)`. Character ranges work too: `"a"..="e"`.

## Useful built-ins

`len`, `sum`, `min`, `max`, `sorted(list, key: f, reverse: true)`, `reversed`, `enumerate`, `zip`, `keys`, `values`, `items`, `all`, `any`, `filter`, `reduce`, `join`, `copy`, `deepcopy`.
