<!-- translated from docs/collections.md, sha256 0810e845595798a7 -->

# Colecciones

## Listas

```velo
var fruits = ["apple", "banana"]
fruits.append("cherry")
print(fruits[0], fruits[-1], len(fruits))   # apple cherry 3
print(fruits[1:3])                          # ["banana", "cherry"]
fruits[0] = "avocado"
print("banana" in fruits)                   # true
```

Leer un índice que no existe es un error con un mensaje claro (`Index 10 is out of range (size 3)`), así que los defectos no quedan escondidos.

Métodos de lista: `append(x)`, `extend(list)`, `insert(i, x)`, `remove(x)`, `remove_at(i)`, `pop()`, `clear()`, `first()`, `last()`, `contains(x)`, `count(x)`, `index_of(x)`, `sorted()`, `sort()` (cambia la propia lista; `sort(x => x.age)` ordena por una clave y `sort((a, b) => a - b)` compara), `sort_by(f)`, `reversed()`, `unique()`, `shuffled()`, `chunk(n)`, `take(n)`, `skip(n)`, `sum()`, `avg()`, `group_by(f)`, `flatten()`, `zip(other)`, `is_empty()`, `copy()`, y también todos los métodos de array de JavaScript, como `map`, `filter`, `reduce`, `find`, `some`, `every`, `join`, `includes`.

## Comprensiones

```velo
let squares = [n * n for n in 1..=10]
let evens = [n for n in 1..=20 if n % 2 == 0]
let people = [{name: "Ana", age: 30}, {name: "Leo", age: 12}]
let names = [p.name for p in people if p.age >= 18]
print(squares, evens, names)
```

## Mapas

Los mapas guardan valores por clave:

```velo
var user = {name: "Ana", age: 30, "favorite color": "blue"}
user.city = "Recife"
user["age"] += 1
print(user.name, user["favorite color"])
print("age" in user, keys(user), values(user))
for key, value in user { print(key, value) }
print(user.phone ?? "no phone")     # las claves que no existen dan nil
```

Forma corta: `{name, age}` es `{name: name, age: age}`. Expandir: `{...defaults, ...options}`.

El módulo `maps` tiene `get`, `merge`, `filter`, `map_values`, `invert`, `counter` y más.

## Desestructuración

```velo
let [x, y] = [10, 20]
let user = {name: "Ana", age: 30}
let {name, age} = user
let [first, [second, third]] = [1, [2, 3]]    # listas dentro de listas
var a = 1
var b = 2
[a, b] = [b, a]     # intercambio
print(x, y, name, age, first, second, third, a, b)
```

Da otro nombre a un valor con `as`, un valor por defecto con `=` y guarda lo que sobre con `...`:

```velo
let user = {name: "Ana", age: 30, city: "Natal", home: {zip: "59000"}}
let {name as who, role = "student", home as {zip}, ...others} = user
let [first, second = 0, ...tail] = [1]
let [_, month, _] = [2026, 12, 28]            # _ salta una posición
print(who, role, zip, others, first, second, tail, month)

for [key, value] in {one: 1, two: 2} { print(key, value) }
for {id, name = "?"} in [{id: 1}, {id: 2, name: "B"}] { print(id, name) }
```

El valor por defecto solo se usa cuando el nombre no existe: un valor que es `nil` sigue siendo `nil`.

## Conjuntos

```velo
let tags = set(["a", "b", "a"])
tags.add("c")
print(len(tags), "a" in tags)
```

El módulo `sets` tiene `union`, `intersection`, `difference` e `is_subset`. `+` y `-` también funcionan con conjuntos.

## Rangos

`0..5` es 0, 1, 2, 3, 4 y `0..=5` incluye el 5. Los rangos funcionan en `for`, `in`, `list(1..4)` y `len(1..10)`. Los rangos de letras también funcionan: `"a"..="e"`.

## Funciones listas y útiles

`len`, `sum`, `min`, `max`, `sorted(list, key: f, reverse: true)`, `reversed`, `enumerate`, `zip`, `keys`, `values`, `items`, `all`, `any`, `filter`, `reduce`, `join`, `copy`, `deepcopy`.
