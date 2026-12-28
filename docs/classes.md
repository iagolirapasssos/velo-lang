# Classes and enums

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

- Create objects by calling the class like a function. No `new` needed.
- `init` runs when the object is created. `self` is the object.
- `to_str` controls how the object prints.
- `static fn` belongs to the class itself.

## Getters and setters

A value worked out each time it is read, and used like a field:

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

With only `get`, giving it a value is an error. `static get` belongs to the class itself, and a child class can call the parent's with `super.name`.

## Types of fields

A field with a type is checked when the object is made and each time it gets a new value. The type can be the class itself, so lists of nodes and trees work:

```velo
class Node {
  value: int = 0
  next: Node? = nil
}
let list = Node(1, Node(2, Node(3)))
print(list.next.next.value)     # 3
try { list.value = "a" } catch e { print(e.message) }
```

## Data classes

If a class has no `init`, its fields become the constructor, in order or by name. Objects of such classes compare by value.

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

## Inheritance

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

Call the parent version of a method with `super.method(...)`, for example `super.init(name)`.

## Operator methods

Define these methods to make your classes work with operators: `op_add` (+), `op_sub` (-), `op_mul` (*), `op_mod` (%), `op_div` (/), `op_pow` (**), `op_neg` (-x), `op_eq` (==), `op_cmp` (`<`, `>` and sorting), `op_index` (`x[i]`), `op_set_index` (`x[i] = v`), `op_in` (`in`), and `iter` (for loops).

## Enums

```velo
enum Status { Active, Paused, Closed }
let s = Status.Paused
print(s, s.name, s.value)         # Status.Paused Paused 1
print(Status.values())
print(Status.from("Closed"))

enum Http { Ok = 200, NotFound = 404 }
```
