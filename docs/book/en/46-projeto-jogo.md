# Project: a complete game

Let us make a game from beginning to end: **Star Rain**. You control a basket, catch stars, dodge rocks, and everything gets faster and faster. The project uses almost everything you have learned: classes, lists, time, drawing and states.

## The game loop

Every game, from the simplest to the most expensive, is a loop that repeats three steps dozens of times per second:

1. **Read** what the player did.
2. **Update** the world.
3. **Draw** everything again.

The `vellogame` library takes care of the clock, the keys and the screen. Start with something that moves:

```velo app
use vellogame

vellogame.init()
let screen = vellogame.display.set_mode([420, 320])
var x = 200.0

await vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() { if e.kind == vellogame.QUIT { return false } }

  if vellogame.key.is_down(vellogame.K_LEFT) { x -= 260 * dt }
  if vellogame.key.is_down(vellogame.K_RIGHT) { x += 260 * dt }
  x = clamp(x, 0, 380)

  screen.fill([18, 18, 26])
  vellogame.draw.rect(screen, [124, 92, 255], vellogame.Rect(int(x), 280, 40, 16), 0, 6)
  return true
})
```

Click on the game and use the arrow keys. Remember to multiply by `dt`, the time of the frame.

## The core, separate from the screen

Advice that also applies to large games: write the **rules** without any drawing. That way they can be tested:

```velo
class Thing {
  x = 0.0
  y = 0.0
  speed = 100.0
  kind = "star"
}

class Match {
  width = 420
  height = 320
  basket = 190.0
  things = []
  points = 0
  lives = 3
  time = 0.0

  get over() = self.lives <= 0
  get level() = 1 + int(self.time // 10)

  fn move(direction, dt) { self.basket = clamp(self.basket + direction * 280 * dt, 0, self.width - 60) }

  fn caught(t) = t.y >= self.height - 34 and t.y <= self.height - 10 and t.x >= self.basket - 8 and t.x <= self.basket + 68

  fn advance(dt) {
    self.time += dt
    var left = []
    for t in self.things {
      t.y += t.speed * dt
      if self.caught(t) {
        if t.kind == "star" { self.points += 10 } else { self.lives -= 1 }
      } else if t.y < self.height { left.append(t) }
    }
    self.things = left
  }
}

use test
test.run("catching a star gives points", fn() {
  let m = Match()
  m.things = [Thing(200, 280, 100)]
  for _ in 0..30 { m.advance(1 / 60) }
  test.equal([m.points, m.lives, len(m.things)], [10, 3, 0])
})
test.run("three rocks end the game", fn() {
  let m = Match()
  m.things = [Thing(200, 290, 10, "rock") for _ in 0..3]
  m.advance(1 / 60)
  test.ok(m.over)
})
test.run("the basket does not leave the screen", fn() {
  let m = Match()
  for _ in 0..200 { m.move(-1, 1 / 60) }
  test.equal(m.basket, 0)
})
test.summary()
```

```out
  PASS catching a star gives points
  PASS three rocks end the game
  PASS the basket does not leave the screen

3 passed, 0 failed
```

We tested the game without opening any window.

## The whole game

```velo app
use vellogame
use random
use math
use storage

let W = 420
let H = 320

class Thing { x = 0.0; y = 0.0; speed = 100.0; kind = "star" }

class Match {
  basket = 180.0
  things = []
  sparkles = []
  points = 0
  lives = 3
  time = 0.0
  shake = 0.0
  next = 0.0

  get over() = self.lives <= 0
  get level() = 1 + int(self.time // 10)

  fn move(direction, dt) { self.basket = clamp(self.basket + direction * 300 * dt, 0, W - 60) }
  fn caught(t) = t.y >= H - 34 and t.y <= H - 10 and t.x >= self.basket - 8 and t.x <= self.basket + 68

  fn advance(dt) {
    self.time += dt
    self.shake = max(0, self.shake - dt)
    self.next -= dt
    if self.next <= 0 {
      let rock = random.bool(min(0.5, 0.15 + self.level * 0.05))
      self.things.append(Thing(random.float(15, W - 15), -12.0, random.float(90, 130) + self.level * 18, rock ? "rock" : "star"))
      self.next = max(0.22, 0.9 - self.level * 0.07)
    }
    var left = []
    for t in self.things {
      t.y += t.speed * dt
      if self.caught(t) {
        if t.kind == "star" {
          self.points += 10
          for _ in 0..8 { self.sparkles.append({x: t.x, y: t.y, vx: random.float(-90, 90), vy: random.float(-160, -30), life: 0.6}) }
        } else { self.lives -= 1; self.shake = 0.3 }
      } else if t.y < H + 12 { left.append(t) }
    }
    self.things = left
    for s in self.sparkles { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt; s.life -= dt }
    self.sparkles = self.sparkles.filter(s => s.life > 0)
  }
}

fn star(screen, x, y, radius, turn, color) {
  let tips = [[x + (i % 2 == 0 ? radius : radius * 0.45) * math.cos(turn + i * pi / 5), y + (i % 2 == 0 ? radius : radius * 0.45) * math.sin(turn + i * pi / 5)] for i in 0..10]
  vellogame.draw.polygon(screen, color, tips)
}

vellogame.init()
let screen = vellogame.display.set_mode([W, H])
vellogame.display.set_caption("Star Rain")
let small = vellogame.font.SysFont("monospace", 16)
let large = vellogame.font.SysFont("monospace", 34)
var game = Match()
var phase = "start"          # start, playing or end
var record = storage.get("book_stars") ?? 0

fn write(text, y, font, color = [235, 240, 250]) {
  screen.blit(font.render(text, true, color), [(W - font.size(text)[0]) / 2, y])
}

await vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() {
    if e.kind == vellogame.QUIT { return false }
    let begin = e.kind == vellogame.MOUSEBUTTONDOWN or (e.kind == vellogame.KEYDOWN and e.get("key") == vellogame.K_SPACE)
    if begin and phase != "playing" { game = Match(); phase = "playing" }
  }

  if phase == "playing" {
    if vellogame.key.is_down(vellogame.K_LEFT) { game.move(-1, dt) }
    if vellogame.key.is_down(vellogame.K_RIGHT) { game.move(1, dt) }
    if vellogame.mouse.get_pressed()[0] {
      let target = vellogame.mouse.get_pos()[0] - 30
      if abs(target - game.basket) > 6 { game.move(sign(target - game.basket), dt) }
    }
    game.advance(dt)
    if game.over {
      phase = "end"
      if game.points > record { record = game.points; storage.set("book_stars", record) }
    }
  }

  screen.fill([14, 16, 28])
  let dx = game.shake > 0 ? random.float(-4, 4) : 0
  for t in game.things {
    if t.kind == "star" { star(screen, t.x + dx, t.y, 11, game.time * 2 + t.x, [255, 214, 80]) }
    else { vellogame.draw.circle(screen, [130, 130, 150], [t.x + dx, t.y], 10) }
  }
  for s in game.sparkles { vellogame.draw.circle(screen, [255, 236, 160], [s.x, s.y], max(1, s.life * 5)) }
  vellogame.draw.rect(screen, [124, 92, 255], vellogame.Rect(int(game.basket + dx), H - 26, 60, 16), 0, 8)
  screen.blit(small.render("{game.points} points   level {game.level}   lives {game.lives}", true, [235, 240, 250]), [12, 10])

  if phase == "start" {
    write("Star Rain", 100, large, [255, 214, 80])
    write("Arrows or finger to move. Dodge the rocks.", 155, small)
    write("Click or press space to start", 185, small)
  }
  if phase == "end" {
    write("{game.points} points", 100, large, [255, 214, 80])
    write("Record: {record}", 155, small)
    write("Click or press space to play again", 185, small)
  }
  return true
})
```

Play a few rounds before you go on. You deserve it.

## Why is this fun?

Take away the sparkles, the shaking and the turning of the stars. The rules are the same, and the game becomes dull. These details that **answer** the player even have a name among people who make games: *juice*. A list for any game of yours:

- Every action has a visible answer, preferably with a sound too.
- The difficulty rises slowly: too easy is boring, too hard is frustrating.
- Losing teaches something, and starting again takes a second.
- The goal fits in one sentence.

The numbers in this game (speed 300, 3 lives, interval 0.9) did not come from any calculation. They came from playing, changing and playing again.

## Go further

1. A rare red star that is worth 50 and falls faster.
2. A heart that gives back a life.
3. Sounds, with `vellogame.Sound`.
4. The basket shrinks at each level.
5. Take the game to a phone or make an executable of it. Chapter 54 shows how.

<details><summary>Hint for 1</summary>

The field `kind` already exists. Draw `"ruby"` at random in `advance`, deal with the points when it is caught using a `match`, and choose the color when drawing. Three places, one line in each.

</details>

## What you have learned to do

- The loop of reading, updating and drawing.
- Rules separate from the drawing, with tests.
- The phases of the game as a state machine.
- Adjusting by use, and not only by logic.

End of Part 7. The last part opens the hood: how programs run fast and safely, learn from examples and become languages.
