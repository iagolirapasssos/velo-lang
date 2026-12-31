# Inheritance and composition

A cat is an animal. A car has an engine. The two sentences look alike, but they describe the two ways of building classes from others: **is a** and **has a**.

## Inheritance: is a

With `extends`, a class starts with everything the other one has and adds or changes whatever is different:

```velo
class Animal {
  name = ""
  energy = 10
  fn eat() { self.energy += 5 }
  fn sound() = "..."
  fn introduce() = "{self.name} says {self.sound()} (energy {self.energy})"
}

class Cat extends Animal {
  fn sound() = "meow"
}

class Dog extends Animal {
  fn sound() = "woof"
  fn fetch(thing) {
    self.energy -= 3
    return "{self.name} brought {thing}"
  }
}

let mimi = Cat("Mimi")
let rex = Dog("Rex")
print(mimi.introduce())
print(rex.fetch("the ball"))
rex.eat()
print(rex.introduce())
```

```out
Mimi says meow (energy 10)
Rex brought the ball
Rex says woof (energy 12)
```

`Animal` is the **parent** class, and `Cat` and `Dog` are the **children**. They got `name`, `energy`, `eat` and `introduce` without repeating a line. And each one **replaced** `sound`.

Notice something subtle. `introduce` was written in the parent class, but it called the child's `sound`. The object knows what it is, and the right method is chosen on the spot.

## Polymorphism: treating different things alike

This long name, from the Greek for "many shapes", describes the best part:

```velo
class Shape {
  fn area() { throw Error("each shape calculates its own") }
  fn to_str() = "{type(self)} with area {self.area():.2f}"
}
class Circle extends Shape {
  radius = 1.0
  fn area() = pi * self.radius ** 2
}
class Square extends Shape {
  side = 1.0
  fn area() = self.side ** 2
}
class Triangle extends Shape {
  base = 1.0
  height = 1.0
  fn area() = self.base * self.height / 2
}

let shapes = [Circle(2), Square(3), Triangle(4, 5)]
for s in shapes { print(s) }
print("Total: {shapes.map(s => s.area()).sum():.2f}")
```

```out
Circle with area 12.57
Square with area 9.00
Triangle with area 10.00
Total: 31.57
```

The loop does not ask what type each shape is. It asks for the area, and each one knows how to answer. If tomorrow you create `Hexagon`, nothing in this loop changes. Compare that with the alternative, an `if` for each type in every part of the program.

## super: making use of what the parent does

Sometimes the child wants to do what the parent does **and something more**. `super` calls the parent's version:

```velo
class Employee {
  name = ""
  salary = 0.0
  fn init(name, salary) { self.name = name; self.salary = salary }
  fn payment() = self.salary
  fn to_str() = "{self.name}: $ {self.payment():.2f}"
}

class Salesperson extends Employee {
  sales = 0.0
  fn init(name, salary, sales) {
    super.init(name, salary)
    self.sales = sales
  }
  fn payment() = super.payment() + self.sales * 0.05
}

for e in [Employee("Ana", 3000), Salesperson("Beto", 2000, 40000)] { print(e) }
```

```out
Ana: $ 3000.00
Beto: $ 4000.00
```

## What type is it?

`is` answers whether an object belongs to that class or to one of its children:

```velo
class Animal { name = "" }
class Cat extends Animal {}
let mimi = Cat("Mimi")
print(mimi is Cat, mimi is Animal, mimi is str)
print(type(mimi))
```

```out
true true false
Cat
```

If you catch yourself writing many `is`, perhaps what is missing is a method that each class implements in its own way.

## Composition: has a

Now the second way. A car **is** not an engine. It **has** an engine:

```velo
class Engine {
  power = 75
  running = false
  fn start() { self.running = true; return "vroom ({self.power} hp)" }
}

class Tank {
  capacity = 50.0
  liters = 0.0
  fn fill(n) { self.liters = min(self.liters + n, self.capacity) }
  fn consume(n) {
    if n > self.liters { throw Error("out of fuel") }
    self.liters -= n
  }
}

class Car {
  model = ""
  engine = nil
  tank = nil
  km_per_liter = 12
  fn init(model, engine) {
    self.model = model
    self.engine = engine
    self.tank = Tank(45)
  }
  fn travel(km) {
    if not self.engine.running { print(self.engine.start()) }
    self.tank.consume(km / self.km_per_liter)
    return "{self.model} went {km} km, {self.tank.liters:.1f} liters left"
  }
}

let beetle = Car("Beetle", Engine(46))
beetle.tank.fill(20)
print(beetle.travel(120))
try { beetle.travel(1000) } catch e { print("It stopped:", e.message) }
```

```out
vroom (46 hp)
Beetle went 120 km, 10.0 liters left
It stopped: out of fuel
```

The car **delegates**: the tank is the one that looks after the fuel. Each piece has a job and can be replaced. Do you want an electric car? Hand it another engine, with the same `start` method.

## Which one to choose

Inheritance looks cleverer, and that is why it is overused. It ties the classes together: any change in the parent reaches all the children. And the world rarely fits in a tree. A penguin is a bird, but it does not fly. Where do you put `fly`?

```velo
class Flight { fn move() = "flies" }
class Swim { fn move() = "swims" }
class Walk { fn move() = "walks" }

class Bird {
  name = ""
  movements = []
  fn move() = "{self.name} {self.movements.map(m => m.move()).join(", ")}"
}

print(Bird("The duck", [Flight(), Swim(), Walk()]).move())
print(Bird("The penguin", [Swim(), Walk()]).move())
```

```out
The duck flies, swims, walks
The penguin swims, walks
```

Here the skills are pieces that fit together. There was no need to create `BirdThatSwimsButDoesNotFly`.

A good rule: **use inheritance when the sentence "is a" is always true, in every detail. When in doubt, use composition.**

## Exercises

**1.** Create `Vehicle` with `top_speed` and `describe()`, and the children `Bicycle` and `Motorcycle`, each with something of its own in the description.

<details><summary>See the answer</summary>

```velo
class Vehicle {
  name = ""
  top_speed = 0
  fn describe() = "{self.name}, up to {self.top_speed} km/h"
}
class Bicycle extends Vehicle {
  gears = 21
  fn describe() = super.describe() + ", {self.gears} gears"
}
class Motorcycle extends Vehicle {
  displacement = 150
  fn describe() = super.describe() + ", {self.displacement} cc"
}
print(Bicycle("City bike", 30).describe())
print(Motorcycle("Road runner", 120, 160).describe())
```

```out
City bike, up to 30 km/h, 21 gears
Road runner, up to 120 km/h, 160 cc
```

</details>

**2.** A shop has physical products, with weight and shipping, and digital ones, without shipping. Write the classes and work out the total of a mixed cart without asking the type of each one.

<details><summary>See the answer</summary>

```velo
class Product {
  name = ""
  price = 0.0
  fn shipping() = 0
  fn total() = self.price + self.shipping()
}
class Physical extends Product {
  weight = 0.0
  fn shipping() = 10 + self.weight * 4
}
class Digital extends Product {}

let cart = [Physical("Book", 50, 0.5), Digital("Course", 120), Physical("Mug", 30, 0.4)]
for p in cart { print("{p.name:<8} $ {p.total():>7.2f}") }
print("Total: $ {cart.map(p => p.total()).sum():.2f}")
```

```out
Book     $   62.00
Course   $  120.00
Mug      $   41.60
Total: $ 223.60
```

</details>

**3.** Characters in a game have a weapon, which can be changed during the match. Inheritance or composition? Write it.

<details><summary>See the answer</summary>

Composition: the character **has** a weapon, and it changes. With inheritance, changing weapons would mean changing class.

```velo
class Weapon { name = "bare hands"; damage = 1 }
class Character {
  name = ""
  weapon = nil
  fn attack() = "{self.name} attacks with {self.weapon.name}: {self.weapon.damage} damage"
}
let hero = Character("Lia", Weapon())
print(hero.attack())
hero.weapon = Weapon("a sword", 12)
print(hero.attack())
```

```out
Lia attacks with bare hands: 1 damage
Lia attacks with a sword: 12 damage
```

</details>

## Summary

- Inheritance (`extends`) is for "is a". Composition is for "has a".
- A child replaces methods and calls the parent's with `super`.
- Polymorphism is asking different objects for the same thing and letting each one answer in its own way.
- When in doubt, prefer composition.
