# Project: a text adventure game

Before graphics cards, games were made of words. You read where you were, typed what you wanted to do and imagined the rest. Let us build one, using classes, enums, maps, patterns and tests.

## The plan

The person walks through connected rooms, picks up objects, opens locked doors and tries to leave with the treasure. Before programming, we list the **things** in the problem:

- a **room** has a name, a description, exits and items;
- a **game** has the map of the rooms, where the person is, what they carry and whether it is over.

A good question guides the project: **what is data and what is code?** The map of the castle is data. The rules for walking and taking are code. If we keep them apart, creating another adventure will only mean changing the data.

## The world as data

```velo
class Room {
  name: str
  description: str
  exits = {}       # direction -> key of the room
  items = []
  locked = false
}

fn create_world() = {
  gate: Room("Gate", "An iron gate creaks in the wind.", {north: "courtyard"}),
  courtyard: Room("Courtyard", "Dry leaves cover the ground.", {south: "gate", east: "tower", west: "kitchen"}, ["lantern"]),
  kitchen: Room("Kitchen", "Hanging pans and an old smell of bread.", {east: "courtyard"}, ["key", "apple"]),
  tower: Room("Tower", "A spiral staircase. At the top, something shines.", {west: "courtyard"}, ["treasure"], true),
}

let world = create_world()
for key, room in world { print("{key:<10} {keys(room.exits).join(", ")}") }
```

```out
gate       north
courtyard  south, east, west
kitchen    east
tower      west
```

`create_world` is a function so that each game starts with a new world, and not with whatever the previous game left in a mess.

## Testing the map

Maps written by hand have mistakes. An exit that leads to a room that does not exist would only be discovered by an unlucky player. We test the data too:

```velo
use test
let exits = {
  gate: {north: "courtyard"},
  courtyard: {south: "gate", east: "tower", west: "kitchen"},
  kitchen: {east: "courtyard"},
  tower: {west: "courtyard"},
}
let opposite = {north: "south", south: "north", east: "west", west: "east"}

test.run("every exit leads to a room that exists", fn() {
  for room, doors in exits { for direction, target in doors { test.ok(target in exits, "{room} -> {target}") } }
})
test.run("you can go back the way you came", fn() {
  for room, doors in exits {
    for direction, target in doors { test.equal(exits[target][opposite[direction]], room) }
  }
})
test.summary()
```

```out
  PASS every exit leads to a room that exists
  PASS you can go back the way you came

2 passed, 0 failed
```

## The complete game

The method `execute` receives a line and **returns** a text. It does not read or show anything. That way, the same game works for the terminal, for a page or for an automatic test:

```velo in="look|north|take lantern|east|west|take key|inventory|east|east|take treasure|west|south"
class Room {
  name: str
  description: str
  exits = {}
  items = []
  locked = false
}

fn create_world() = {
  gate: Room("Gate", "An iron gate creaks in the wind.", {north: "courtyard"}),
  courtyard: Room("Courtyard", "Dry leaves cover the ground.", {south: "gate", east: "tower", west: "kitchen"}, ["lantern"]),
  kitchen: Room("Kitchen", "Hanging pans and an old smell of bread.", {east: "courtyard"}, ["key", "apple"]),
  tower: Room("Tower", "A spiral staircase. At the top, something shines.", {west: "courtyard"}, ["treasure"], true),
}

enum Phase { Playing, Won, GaveUp }

class Game {
  world = nil
  place = "gate"
  backpack = []
  steps = 0
  phase = Phase.Playing

  fn init() { self.world = create_world() }

  get room() = self.world[self.place]

  fn look() {
    let r = self.room
    var lines = ["== {r.name} ==", r.description]
    if r.items { lines.append("You see: {r.items.join(", ")}.") }
    lines.append("Exits: {keys(r.exits).join(", ")}.")
    return lines.join("\n")
  }

  fn walk(direction) {
    let target = self.room.exits[direction]
    if target == nil { return "There is no way {direction}." }
    let next = self.world[target]
    var notice = ""
    if next.locked {
      if "key" not in self.backpack { return "The door is locked." }
      next.locked = false
      notice = "The key turns with a click.\n"
    }
    self.place = target
    self.steps += 1
    if target == "gate" and "treasure" in self.backpack {
      self.phase = Phase.Won
      return "You left with the treasure in {self.steps} steps!"
    }
    return notice + self.look()
  }

  fn take(item) {
    if item not in self.room.items { return "There is no {item} here." }
    self.room.items.remove(item)
    self.backpack.append(item)
    return "You took: {item}."
  }

  fn execute(line) = match line.lower().words() {
    [] => "Say something. Try: help"
    [direction] if direction in ["north", "south", "east", "west"] => self.walk(direction)
    ["walk", direction] => self.walk(direction)
    ["take", ...thing] if thing => self.take(thing.join(" "))
    ["look"] => self.look()
    ["inventory"] => "You are carrying: {self.backpack.join(", ") or "nothing"}."
    ["quit"] => { self.phase = Phase.GaveUp; "See you next time." }
    ["help"] => "Commands: north, south, east, west, take <item>, look, inventory, quit"
    _ => "I did not understand \"{line}\"."
  }
}

let game = Game()
print("THE FORGOTTEN CASTLE\nFind the treasure and return to the gate.\n")
print(game.look())
while game.phase == Phase.Playing {
  print(game.execute(input("\n> ")))
}
```

```out
THE FORGOTTEN CASTLE
Find the treasure and return to the gate.

== Gate ==
An iron gate creaks in the wind.
Exits: north.

> look
== Gate ==
An iron gate creaks in the wind.
Exits: north.

> north
== Courtyard ==
Dry leaves cover the ground.
You see: lantern.
Exits: south, east, west.

> take lantern
You took: lantern.

> east
The door is locked.

> west
== Kitchen ==
Hanging pans and an old smell of bread.
You see: key, apple.
Exits: east.

> take key
You took: key.

> inventory
You are carrying: lantern, key.

> east
== Courtyard ==
Dry leaves cover the ground.
Exits: south, east, west.

> east
The key turns with a click.
== Tower ==
A spiral staircase. At the top, something shines.
You see: treasure.
Exits: west.

> take treasure
You took: treasure.

> west
== Courtyard ==
Dry leaves cover the ground.
Exits: south, east, west.

> south
You left with the treasure in 6 steps!
```

Run it and play. Then read the code again and look for what you already know: the state machine in `Phase`, the `get` in `room`, the patterns in `execute`, the composition between `Game` and `Room`.

## An automatic player

Since `execute` receives and returns text, you can play a whole game with nobody at the keyboard. That is how a game is tested:

```velo static
use test
use "./game" { Game, Phase }

test.run("the right path wins", fn() {
  let game = Game()
  for command in ["north", "west", "take key", "east", "east", "take treasure", "west", "south"] {
    game.execute(command)
  }
  test.equal(game.phase, Phase.Won)
})
test.run("without the key, the tower does not open", fn() {
  let game = Game()
  game.execute("north")
  game.execute("east")
  test.equal(game.place, "courtyard")
})
```

To run this test, move the game to a file `game.velo`, with `pub` in front of `Game` and `Phase`.

## Go further

1. Make the tower dark: without the lantern, the person does not see the treasure.
2. Add the command `drop`, which leaves an item in the room.
3. Create a character who asks a question and only lets people through with the right answer.
4. Write a whole other adventure changing **only** `create_world`. If you need to touch the rules, what does that say about the separation between data and code?

<details><summary>Hint for 1</summary>

Give the room a field `dark = false`. In `look`, if the room is dark and the lantern is not in the backpack, return only "It is too dark". And remember `take`: whoever cannot see cannot take either.

</details>

## What you have learned to do

- List the things in the problem before programming.
- Separate the data of the world from the rules of the game.
- Write the core without input or output, so that it can be tested and reused.

End of Part 4. You know how to organize a program. Now let us look inside the problems and learn to solve them **fast**.
