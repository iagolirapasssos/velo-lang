# Graphical interfaces (ui)

`ui` is VelloScript's own library for windows and apps. You describe the screen with widgets in VelloScript, and the library draws it and keeps it up to date when your data changes. No HTML, CSS or JavaScript is needed.

```velo
use ui

var count = ui.state(0)

ui.app("Counter", fn() {
  return ui.card([
    ui.title("Clicks: {count.value}"),
    ui.row([
      ui.button("Add", fn() { count.value += 1 }, icon: "add"),
      ui.button("Reset", fn() { count.value = 0 }, kind: "outline"),
    ]),
  ])
})
```

## Where it runs

| Where | How |
|---|---|
| Terminal | `velo run app.velo` opens the app in its own window (Chrome or Edge app mode, or your default browser) |
| Web page | `velo build app.velo --web` writes `index.html` and `velo.js`, ready to put on any website |
| Playground | the app appears above the output |

## State

`ui.state(value)` holds data that the screen shows. Change `.value` and the screen updates by itself. For lists changed in place, use `items.push(x)`, `items.remove_at(i)` or call `items.refresh()`.

## The app

`ui.app(title, render, theme: "dark" | "light", accent: "#7c5cff", background: "#0f1218")`. The `render` function returns the widgets and runs again whenever state changes. Input fields keep their focus and cursor between updates.

## Widgets

| Widget | Example |
|---|---|
| Layout | `ui.column([...])`, `ui.row([...])`, `ui.grid([...], cols: 3)`, `ui.card([...])`, `ui.spacer(16)`, `ui.divider()` (options: `gap`, `align`, `justify`, `padding`, `width`) |
| Text | `ui.title("Hi")`, `ui.heading("Part", 2)`, `ui.text("...", muted: true, size: 18, bold: true, color: "#f00")`, `ui.badge("new")`, `ui.icon("home")`, `ui.stat("Users", 120)`, `ui.link("Docs", url)`, `ui.image(url)` |
| Buttons | `ui.button("Save", on_click, kind: "outline" \| "ghost" \| "danger", icon: "save", disabled: true)` |
| Inputs | `ui.input("Name", bind: name, placeholder: "...", type: "number", on_enter: f)`, `ui.textarea("Notes", bind: notes)` |
| Choices | `ui.checkbox("Done", done)`, `ui.slider("Volume", vol, min: 0, max: 100)`, `ui.select("Color", ["red", "blue"], color)`, `ui.tabs(["A", "B"], tab)` |
| Data | `ui.list(items, fn(x, i) => ...)`, `ui.table(rows)`, `ui.chart(values, kind: "bar" \| "line", labels: [...])`, `ui.progress(40, 100)` |
| Drawing | `ui.canvas(fn(c) { c.clear("#000"); c.circle(50, 50, 20, "red") }, width: 300, height: 200)` with `rect`, `circle`, `line`, `text`, `polygon` |
| 3D | `ui.element(view)` puts a [g3d](3d.html) view inside the app |
| Feedback | `ui.toast("Saved")`, `ui.every(1, f)` (timer that stops with the app) |

Icons come from Google Material Symbols: use any name from fonts.google.com/icons.

## A to-do app

See `examples/17_ui_todo.velo` in the repository, or open it in the playground.
