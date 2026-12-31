# Drawing and animation

A cartoon is a gentle lie: still images, swapped so fast that the eye sees movement. In this chapter you will tell that lie with a little geometry.

## The sheet

The **canvas** is a sheet of points. The top left corner is (0, 0). The x grows to the right, and the y grows **downwards**.

```velo app
use ui

ui.app("House", fn() => ui.canvas(fn(c) {
  c.clear("#bfe3ff")                                   # sky
  c.circle(330, 60, 30, "#ffd84d")                     # sun
  c.rect(0, 220, 400, 80, "#7ccf6b")                   # grass
  c.rect(130, 130, 130, 100, "#f4e3c8")                # wall
  c.polygon([[115, 130], [195, 70], [275, 130]], "#b5533c")  # roof
  c.rect(180, 170, 30, 60, "#7a4a2b")                  # door
  c.text("home, sweet home", 135, 280, "#24401c")
}, width: 400, height: 300))
```

The order matters: what comes later goes on top, as in a collage.

## Drawings with loops

```velo app
use ui
use math

ui.app("Mandala", fn() => ui.canvas(fn(c) {
  c.clear("#12121a")
  let colors = ["#7c5cff", "#4cc9f0", "#f72585", "#ffd166"]
  for i in 0..180 {
    let angle = i * 137.5 * pi / 180
    let radius = 10.5 * sqrt(i)
    c.circle(200 + radius * math.cos(angle), 200 + radius * math.sin(angle), 2 + i / 40, colors[i % 4])
  }
}, width: 400, height: 400))
```

Two lines of mathematics do almost all the work in computer graphics: a point at a distance `radius` from the center, in the direction `angle`, is at `(radius * cos(angle), radius * sin(angle))`.

The angle of 137.5 degrees is that of the seeds of a sunflower. Change it to 137 or 140 and watch nature lose its charm.

## Movement

To animate, keep the position, change it a little at each frame and draw again:

```velo app
use ui

var ball = {x: 60.0, y: 60.0, vx: 170.0, vy: 0.0}
let R = 18
let frame = ui.state(0)

fn step_forward(dt) {
  ball.vy += 600 * dt                                   # gravity changes the velocity
  ball.x += ball.vx * dt                                # the velocity changes the position
  ball.y += ball.vy * dt
  if ball.y > 280 - R { ball.y = 280 - R; ball.vy = -ball.vy * 0.85 }     # bounces and loses strength
  if ball.x > 400 - R or ball.x < R { ball.vx = -ball.vx; ball.x = clamp(ball.x, R, 400 - R) }
}

ui.app("Ball", fn() {
  frame.value
  return ui.canvas(fn(c) {
    c.clear("#12121a")
    c.rect(0, 280, 400, 20, "#2a2a3a")
    c.circle(ball.x, ball.y, R, "#ff6b6b")
  }, width: 400, height: 300)
})
ui.every(1 / 60, fn() { step_forward(1 / 60); frame.value += 1 })
```

Two lines simulate physics: **acceleration changes velocity, and velocity changes position**. That is how it is in flight simulators, in films and in games.

`dt` is the time that has passed since the last frame. Multiplying by it makes the ball move the same way on fast and slow computers.

## Many at the same time

One particle is silly. Three hundred are a firework:

```velo app
use ui
use math
use random

var sparks = []
let frame = ui.state(0)
let colors = ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0", "#c77dff"]

fn burst(x, y) {
  let color = random.choice(colors)
  for _ in 0..70 {
    let a = random.float(0, 2 * pi)
    let v = random.float(20, 170)
    sparks.append({x, y, vx: v * math.cos(a), vy: v * math.sin(a), life: 1.0, color})
  }
}

fn step_forward(dt) {
  if random.bool(0.02) or len(sparks) == 0 { burst(random.float(60, 340), random.float(50, 160)) }
  for s in sparks {
    s.x += s.vx * dt
    s.y += s.vy * dt
    s.vy += 90 * dt
    s.life -= dt * 0.7
  }
  sparks = sparks.filter(s => s.life > 0)
}

ui.app("Fireworks", fn() {
  frame.value
  return ui.canvas(fn(c) {
    c.clear("#0b0b14")
    for s in sparks { c.circle(s.x, s.y, 3 * s.life, s.color) }
  }, width: 400, height: 300)
})
ui.every(1 / 60, fn() { step_forward(1 / 60); frame.value += 1 })
```

The ones that go out leave the list. If they did not, the program would become slower and slower, without any warning. That is a **memory leak**, and chapter 49 talks about it.

## Smoothing

Real movements do not start and stop suddenly. A one-line trick: at each frame, move a **fraction** of what is left.

```velo app
use ui
let target = ui.state(60)
var x = 60.0
let frame = ui.state(0)

ui.app("Smooth", fn() {
  frame.value
  return ui.column([
    ui.canvas(fn(c) {
      c.clear("#12121a")
      c.circle(target.value, 50, 5, "#555566")
      c.circle(x, 50, 16, "#7c5cff")
    }, width: 400, height: 100),
    ui.row([ui.button("Left", fn() { target.value = 60 }), ui.button("Middle", fn() { target.value = 200 }), ui.button("Right", fn() { target.value = 340 })]),
  ])
})
ui.every(1 / 60, fn() { x += (target.value - x) * 0.12; frame.value += 1 })
```

Far away, it goes fast. Close by, it slows down. Change 0.12 to 0.02 and to 0.5 and feel the difference.

## One more dimension

The `g3d` module makes scenes in three dimensions, with a camera and lights. Drag with the mouse or a finger:

```velo app
use ui
use g3d

let scene = g3d.scene(background: "#10121c")
scene.add(g3d.light("ambient", intensity: 0.4))
scene.add(g3d.light("directional", direction: [-1, -2, -1]))
let cube = g3d.box(1.2, 1.2, 1.2, color: "#7c5cff")
let ground = g3d.plane(8, 8, color: "#39405e")
ground.position.y = -1
scene.add(cube)
scene.add(ground)
let camera = g3d.camera(position: [2.5, 2, 3.5], target: [0, 0, 0])
let view = g3d.view(scene, camera, width: 400, height: 300, controls: true)
view.loop(fn(dt) { cube.rotation.y += dt })

ui.app("Cube", fn() => ui.element(view))
```

The [3D guide](../3d.html) goes much further.

## Exercises

**1.** Make a clock with hands that shows the right time.

<details><summary>See the answer</summary>

```velo app
use ui
use math
use date
let frame = ui.state(0)
fn hand(c, turn, length, color) {
  let a = turn * 2 * pi - pi / 2
  c.line(150, 150, 150 + length * math.cos(a), 150 + length * math.sin(a), color)
}
ui.app("Clock", fn() {
  frame.value
  return ui.canvas(fn(c) {
    c.clear("#12121a")
    for h in 0..12 { let a = h * pi / 6; c.circle(150 + 125 * math.cos(a), 150 + 125 * math.sin(a), h % 3 == 0 ? 5 : 2, "#888899") }
    let now = date.now()
    let m = date.minute(now)
    hand(c, (date.hour(now) % 12 + m / 60) / 12, 65, "#ffffff")
    hand(c, m / 60, 100, "#4cc9f0")
    hand(c, floor(date.timestamp(now) / 1000) % 60 / 60, 110, "#ff6b6b")
  }, width: 300, height: 300)
})
ui.every(1, fn() { frame.value += 1 })
```

The `- pi / 2` puts zero at the top, and not on the right.

</details>

**2.** Draw a tree with recursion: each branch has two smaller branches.

<details><summary>See the answer</summary>

```velo app
use ui
use math
fn branch(c, x, y, angle, length) {
  if length < 5 { c.circle(x, y, 2.5, "#7ccf6b"); return }
  let x2 = x + length * math.cos(angle)
  let y2 = y + length * math.sin(angle)
  c.line(x, y, x2, y2, "#b08968")
  branch(c, x2, y2, angle - 0.45, length * 0.74)
  branch(c, x2, y2, angle + 0.38, length * 0.74)
}
ui.app("Tree", fn() => ui.canvas(fn(c) { c.clear("#12121a"); branch(c, 200, 340, -pi / 2, 85) }, width: 400, height: 350))
```

</details>

**3.** In the bouncing ball, put ten balls with random colors and velocities.

<details><summary>Hint</summary>

Replace `ball` with a list `balls`, make `step_forward` and the drawing go through the list, and create the balls with a comprehension. Almost nothing else changes.

</details>

## Summary

- The sheet has (0, 0) at the top left, and the y grows downwards.
- Sine and cosine place points on circles.
- Animation: change a little, draw everything, repeat. Acceleration changes velocity, which changes position.
- Take off the list whatever no longer appears.
