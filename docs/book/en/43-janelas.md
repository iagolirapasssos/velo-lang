# Windows, buttons and fields

So far, your programs talked through text. Now they get a face. With the `ui` module, you describe the screen in VelloScript, and it works on computers, on pages and on phones.

The programs in this chapter open the app inside the result window itself. Click Run and use it.

## The first screen

```velo app
use ui

ui.app("Hello", fn() => ui.card([
  ui.title("My first screen"),
  ui.text("Made with nothing but VelloScript."),
  ui.button("Click here", fn() { ui.toast("It worked!") }, icon: "celebration"),
]))
```

`ui.app` receives a title and a function that returns the drawing of the screen: a card with three things, one below the other. The button receives a text and **a function**, which runs when someone clicks. These are the functions as values from chapter 14, at work.

## State: the screen follows the data

Here is the great idea of modern interfaces. You do **not** tell the screen to change. You change the data, and the screen redraws itself:

```velo app
use ui
let clicks = ui.state(0)

ui.app("Counter", fn() => ui.card([
  ui.stat("Clicks", clicks.value),
  ui.row([
    ui.button("Less", fn() { clicks.value -= 1 }, icon: "remove", kind: "outline", disabled: clicks.value == 0),
    ui.button("More", fn() { clicks.value += 1 }, icon: "add"),
  ]),
  ui.text(clicks.value >= 10 ? "Ten or more, what energy!" : "Keep clicking", muted: true),
]))
```

`ui.state(0)` holds a value that the screen watches. Read it and change it through `.value`. The text and the disabled button are only **consequences** of the number. There is no line that "enables the button". That avoids the most common bug of old screens: forgetting to update a piece.

Always think like this: **screen = function(state)**.

## Fields

`bind:` ties a field to a state. Whoever types changes the state, and whoever reads the state sees what was typed:

```velo app
use ui
let weight = ui.state("70")
let height = ui.state("1.75")

fn read(s) { try { return float(s.value.replace(",", ".")) } catch e { return nil } }

fn answer() {
  let w = read(weight)
  let h = read(height)
  if w == nil or h == nil or w <= 0 or h <= 0 { return "Fill in both fields with numbers." }
  return "Index: {w / h ** 2:.1f}"
}

ui.app("Body mass index", fn() => ui.card([
  ui.heading("Weight and height"),
  ui.input("Weight, in kg", bind: weight),
  ui.input("Height, in meters", bind: height),
  ui.text(answer(), size: 20, bold: true),
]))
```

A field always delivers **text**. And, while the person types, that text goes through strange forms, such as `1.` or nothing. A polite screen does not break or argue: it just waits.

There are other ways of choosing:

```velo app
use ui
let size = ui.state(40)
let color = ui.state("blue")
let bold = ui.state(false)
let colors = {blue: "#4c8dff", green: "#3fb950", orange: "#f0883e"}

ui.app("Controls", fn() => ui.card([
  ui.slider("Size", size, min: 10, max: 90),
  ui.select("Color", keys(colors), color),
  ui.checkbox("Bold", bold),
  ui.text("Abc", size: size.value, color: colors[color.value], bold: bold.value),
  ui.progress(size.value, 90),
]))
```

## A real app: a task list

```velo app
use ui
use storage

let tasks = ui.state(storage.get("book_tasks") ?? [{text: "Read chapter 43", done: true}, {text: "Do the exercises", done: false}])
let draft = ui.state("")
let filter = ui.state(0)

fn change(list) {
  tasks.value = list
  storage.set("book_tasks", list)
}
fn add() {
  let text = draft.value.strip()
  if text == "" { return }
  change([...tasks.value, {text, done: false}])
  draft.value = ""
}
fn toggle(target) { change(tasks.value.map(t => same(t, target) ? {...t, done: not t.done} : t)) }
fn delete(target) { change(tasks.value.filter(t => not same(t, target))) }

fn visible() = match filter.value {
  1 => tasks.value.filter(t => not t.done)
  2 => tasks.value.filter(t => t.done)
  _ => tasks.value
}

ui.app("Tasks", fn() => ui.card([
  ui.title("Tasks"),
  ui.row([
    ui.input("New task", bind: draft, placeholder: "What needs to be done?", on_enter: add),
    ui.button("Add to the list", add, icon: "add"),
  ]),
  ui.tabs(["All", "To do", "Done"], filter),
  ui.list(visible(), fn(t, i) => ui.row([
    ui.button("", fn() { toggle(t) }, icon: t.done ? "check_circle" : "radio_button_unchecked", kind: "ghost"),
    ui.text(t.text, muted: t.done),
    ui.button("", fn() { delete(t) }, icon: "delete", kind: "ghost"),
  ])),
  ui.progress(tasks.value.filter(t => t.done).len(), max(1, len(tasks.value))),
]))
```

Look at the organization, which works for any app:

1. **The state**, at the top: few variables, without repetition.
2. **The actions**, in the middle: functions named with verbs.
3. **The screen**, at the bottom: it only draws.

The visible tasks are not stored. They are calculated from the state, as chapter 22 says: each piece of information in a single place.

## Screens for people

A program can be right and still be bad to use. Some simple habits:

- **Say what the button does.** "Delete account" is better than "OK".
- **Answer at once.** If something takes time, show that you are working.
- **Allow undoing.** It is better than asking "are you sure?" at every step.
- **Do not depend on color alone.** About one man in twelve confuses some of them.
- **Remember people who use only the keyboard or a screen reader.** Icons on their own need a text.
- **Watch someone using it**, without helping. Five minutes teach more than a month of assumptions.

## Exercises

**1.** Make a temperature converter with a slider from -20 to 50 °C, which shows Fahrenheit and a word (cold, pleasant, hot).

<details><summary>See the answer</summary>

```velo app
use ui
let c = ui.state(22)
fn word() = match c.value { n if n < 15 => "cold", n if n < 28 => "pleasant", _ => "hot" }
ui.app("Temperature", fn() => ui.card([
  ui.slider("Celsius", c, min: -20, max: 50),
  ui.stat("Celsius", "{c.value} °C"),
  ui.stat("Fahrenheit", "{c.value * 9 / 5 + 32:.0f} °F"),
  ui.badge(word()),
]))
```

</details>

**2.** Make a stopwatch with start, stop and reset.

<details><summary>See the answer</summary>

```velo app
use ui
let tenths = ui.state(0)
let running = ui.state(false)
ui.app("Stopwatch", fn() => ui.card([
  ui.title("{tenths.value / 10:.1f} s"),
  ui.row([
    ui.button(running.value ? "Stop" : "Start", fn() { running.value = not running.value }, icon: running.value ? "pause" : "play_arrow"),
    ui.button("Reset", fn() { tenths.value = 0 }, kind: "outline"),
  ]),
]))
ui.every(0.1, fn() { if running.value { tenths.value += 1 } })
```

A single clock always runs, and the state `running` decides whether it counts. Creating a new clock at each click is the classic mistake in this exercise.

</details>

**3.** Make a quiz with three multiple choice questions that shows the score at the end.

<details><summary>See the answer</summary>

```velo app
use ui
let questions = [
  {text: "Which structure serves in order of arrival?", options: ["Stack", "Queue", "Tree"], right: 1},
  {text: "What is the cost of binary search?", options: ["O(1)", "O(n)", "O(log n)"], right: 2},
  {text: "What must a recursion never forget?", options: ["The base case", "The loop", "The print"], right: 0},
]
let current = ui.state(0)
let points = ui.state(0)
fn choose(i) {
  if i == questions[current.value].right { points.value += 1; ui.toast("Right!") } else { ui.toast("Not this time") }
  current.value += 1
}
ui.app("Quiz", fn() {
  if current.value == len(questions) {
    return ui.card([ui.title("{points.value} out of {len(questions)}"), ui.button("Again", fn() { current.value = 0; points.value = 0 })])
  }
  let q = questions[current.value]
  return ui.card([
    ui.progress(current.value, len(questions)),
    ui.heading(q.text),
    ui.column(q.options.map((o, i) => ui.button(o, fn() { choose(i) }, kind: "outline"))),
  ])
})
```

</details>

## Summary

- `ui.app` receives a function that draws the screen from the state.
- Change the data, not the screen.
- State at the top, actions in the middle, drawing at the bottom.
- Watch people using what you made.
