<!-- translated from docs/collections.md, sha256 0810e845595798a7 -->

# Coleções

## Listas

```velo
var fruits = ["apple", "banana"]
fruits.append("cherry")
print(fruits[0], fruits[-1], len(fruits))   # apple cherry 3
print(fruits[1:3])                          # ["banana", "cherry"]
fruits[0] = "avocado"
print("banana" in fruits)                   # true
```

Ler um índice que não existe é um erro com mensagem clara (`Index 10 is out of range (size 3)`), então os defeitos não ficam escondidos.

Métodos de lista: `append(x)`, `extend(list)`, `insert(i, x)`, `remove(x)`, `remove_at(i)`, `pop()`, `clear()`, `first()`, `last()`, `contains(x)`, `count(x)`, `index_of(x)`, `sorted()`, `sort()` (muda a própria lista; `sort(x => x.age)` ordena por uma chave e `sort((a, b) => a - b)` compara), `sort_by(f)`, `reversed()`, `unique()`, `shuffled()`, `chunk(n)`, `take(n)`, `skip(n)`, `sum()`, `avg()`, `group_by(f)`, `flatten()`, `zip(other)`, `is_empty()`, `copy()`, e também todos os métodos de array do JavaScript, como `map`, `filter`, `reduce`, `find`, `some`, `every`, `join`, `includes`.

## Compreensões

```velo
let squares = [n * n for n in 1..=10]
let evens = [n for n in 1..=20 if n % 2 == 0]
let people = [{name: "Ana", age: 30}, {name: "Leo", age: 12}]
let names = [p.name for p in people if p.age >= 18]
print(squares, evens, names)
```

## Mapas

Mapas guardam valores por chave:

```velo
var user = {name: "Ana", age: 30, "favorite color": "blue"}
user.city = "Recife"
user["age"] += 1
print(user.name, user["favorite color"])
print("age" in user, keys(user), values(user))
for key, value in user { print(key, value) }
print(user.phone ?? "no phone")     # chaves que não existem dão nil
```

Forma curta: `{name, age}` é `{name: name, age: age}`. Espalhar: `{...defaults, ...options}`.

O módulo `maps` tem `get`, `merge`, `filter`, `map_values`, `invert`, `counter` e mais.

## Desestruturação

```velo
let [x, y] = [10, 20]
let user = {name: "Ana", age: 30}
let {name, age} = user
let [first, [second, third]] = [1, [2, 3]]    # listas dentro de listas
var a = 1
var b = 2
[a, b] = [b, a]     # troca
print(x, y, name, age, first, second, third, a, b)
```

Dê outro nome a um valor com `as`, um valor padrão com `=` e guarde o que sobrar com `...`:

```velo
let user = {name: "Ana", age: 30, city: "Natal", home: {zip: "59000"}}
let {name as who, role = "student", home as {zip}, ...others} = user
let [first, second = 0, ...tail] = [1]
let [_, month, _] = [2026, 12, 28]            # _ pula uma posição
print(who, role, zip, others, first, second, tail, month)

for [key, value] in {one: 1, two: 2} { print(key, value) }
for {id, name = "?"} in [{id: 1}, {id: 2, name: "B"}] { print(id, name) }
```

O valor padrão só é usado quando o nome não existe: um valor que é `nil` continua `nil`.

## Conjuntos

```velo
let tags = set(["a", "b", "a"])
tags.add("c")
print(len(tags), "a" in tags)
```

O módulo `sets` tem `union`, `intersection`, `difference` e `is_subset`. `+` e `-` também funcionam com conjuntos.

## Intervalos

`0..5` é 0, 1, 2, 3, 4 e `0..=5` inclui o 5. Intervalos funcionam em `for`, `in`, `list(1..4)` e `len(1..10)`. Intervalos de letras também funcionam: `"a"..="e"`.

## Funções prontas úteis

`len`, `sum`, `min`, `max`, `sorted(list, key: f, reverse: true)`, `reversed`, `enumerate`, `zip`, `keys`, `values`, `items`, `all`, `any`, `filter`, `reduce`, `join`, `copy`, `deepcopy`.
