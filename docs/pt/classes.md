<!-- translated from docs/classes.md, sha256 eeeb675dba0f30a8 -->

# Classes e enums

## Classes

```velo
class Account {
  owner: str
  balance = 0.0

  fn init(owner, balance = 0.0) {
    self.owner = owner
    self.balance = balance
  }

  fn deposit(amount) {
    self.balance += amount
    return self
  }

  fn to_str() = "{self.owner}: ${self.balance:.2f}"

  static fn empty(owner) = Account(owner)
}

let acc = Account("Ana", 100)
acc.deposit(50).deposit(25)
print(acc)                 # Ana: $175.00
```

- Crie objetos chamando a classe como uma função. Não precisa de `new`.
- `init` roda quando o objeto é criado. `self` é o objeto.
- `to_str` define como o objeto aparece ao ser mostrado.
- `static fn` pertence à própria classe.

## Getters e setters

Um valor calculado a cada leitura e usado como um campo:

```velo
class Temperature {
  celsius = 0.0
  get fahrenheit() = self.celsius * 9 / 5 + 32
  set fahrenheit(value) { self.celsius = (value - 32) * 5 / 9 }
}
let t = Temperature(100)
print(t.fahrenheit)      # 212
t.fahrenheit = 32
print(t.celsius)         # 0
```

Com apenas `get`, dar um valor a ele é erro. `static get` pertence à própria classe, e uma classe filha pode chamar o da classe pai com `super.name`.

## Tipos dos campos

Um campo com tipo é conferido quando o objeto é criado e cada vez que recebe um valor novo. O tipo pode ser a própria classe, então listas de nós e árvores funcionam:

```velo
class Node {
  value: int = 0
  next: Node? = nil
}
let list = Node(1, Node(2, Node(3)))
print(list.next.next.value)     # 3
try { list.value = "a" } catch e { print(e.message) }
```

## Classes de dados

Se a classe não tem `init`, os campos viram o construtor, em ordem ou pelo nome. Objetos dessas classes são comparados pelo valor.

```velo
class Point {
  x = 0
  y = 0
}
let p = Point(3, 4)
let q = Point(y: 9)
print(p)                   # Point(x: 3, y: 4)
print(p == Point(3, 4))    # true
```

## Herança

```velo
class Animal {
  name = ""
  fn speak() = "..."
  fn describe() = "{self.name} says {self.speak()}"
}
class Dog extends Animal {
  fn init(name) { self.name = name }
  fn speak() = "Woof"
}
print(Dog("Rex").describe())
print(Dog("Rex") is Animal)     # true
```

Chame a versão da classe pai de um método com `super.method(...)`, por exemplo `super.init(name)`.

## Métodos de operador

Defina estes métodos para as suas classes funcionarem com operadores: `op_add` (+), `op_sub` (-), `op_mul` (*), `op_mod` (%), `op_div` (/), `op_pow` (**), `op_neg` (-x), `op_eq` (==), `op_cmp` (`<`, `>` e ordenação), `op_index` (`x[i]`), `op_set_index` (`x[i] = v`), `op_in` (`in`) e `iter` (laços for).

## Enums

```velo
enum Status { Active, Paused, Closed }
let s = Status.Paused
print(s, s.name, s.value)         # Status.Paused Paused 1
print(Status.values())
print(Status.from("Closed"))

enum Http { Ok = 200, NotFound = 404 }
```
