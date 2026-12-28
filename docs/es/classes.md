<!-- translated from docs/classes.md, sha256 eeeb675dba0f30a8 -->

# Clases y enums

## Clases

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

- Crea objetos llamando a la clase como una función. No hace falta `new`.
- `init` se ejecuta cuando se crea el objeto. `self` es el objeto.
- `to_str` define cómo se ve el objeto al mostrarlo.
- `static fn` pertenece a la propia clase.

## Getters y setters

Un valor que se calcula en cada lectura y se usa como un campo:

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

Con solo `get`, darle un valor es un error. `static get` pertenece a la propia clase, y una clase hija puede llamar al de la clase padre con `super.name`.

## Tipos de los campos

Un campo con tipo se revisa cuando se crea el objeto y cada vez que recibe un valor nuevo. El tipo puede ser la propia clase, así que las listas de nodos y los árboles funcionan:

```velo
class Node {
  value: int = 0
  next: Node? = nil
}
let list = Node(1, Node(2, Node(3)))
print(list.next.next.value)     # 3
try { list.value = "a" } catch e { print(e.message) }
```

## Clases de datos

Si la clase no tiene `init`, sus campos forman el constructor, en orden o por nombre. Los objetos de estas clases se comparan por su valor.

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

## Herencia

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

Llama a la versión de un método de la clase padre con `super.method(...)`, por ejemplo `super.init(name)`.

## Métodos de operador

Define estos métodos para que tus clases funcionen con operadores: `op_add` (+), `op_sub` (-), `op_mul` (*), `op_mod` (%), `op_div` (/), `op_pow` (**), `op_neg` (-x), `op_eq` (==), `op_cmp` (`<`, `>` y ordenar), `op_index` (`x[i]`), `op_set_index` (`x[i] = v`), `op_in` (`in`) e `iter` (bucles for).

## Enums

```velo
enum Status { Active, Paused, Closed }
let s = Status.Paused
print(s, s.name, s.value)         # Status.Paused Paused 1
print(Status.values())
print(Status.from("Closed"))

enum Http { Ok = 200, NotFound = 404 }
```
