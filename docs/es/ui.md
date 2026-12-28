<!-- translated from docs/ui.md, sha256 93ddc8fd6d025c81 -->

# Interfaces gráficas (ui)

`ui` es la biblioteca de VelloScript para ventanas y aplicaciones. Describes la pantalla con componentes en VelloScript, y la biblioteca la dibuja y la actualiza cuando cambian tus datos. No hace falta HTML, CSS ni JavaScript.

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

## Dónde funciona

| Dónde | Cómo |
|---|---|
| Terminal | `velo run app.velo` abre la aplicación en su propia ventana (modo aplicación de Chrome o Edge, o tu navegador predeterminado) |
| Página web | `velo build app.velo --web` escribe `index.html` y `velo.js`, listos para cualquier sitio |
| Playground | la aplicación aparece encima de la salida |

## Estado

`ui.state(value)` guarda datos que muestra la pantalla. Cambia `.value` y la pantalla se actualiza sola. Para listas que se cambian en el lugar, usa `items.push(x)`, `items.remove_at(i)` o llama a `items.refresh()`.

## La aplicación

`ui.app(title, render, theme: "dark" | "light", accent: "#7c5cff", background: "#0f1218")`. La función `render` devuelve los componentes y se ejecuta otra vez siempre que cambia el estado. Los campos de texto mantienen el foco y el cursor entre una actualización y otra.

## Componentes

| Componente | Ejemplo |
|---|---|
| Organización | `ui.column([...])`, `ui.row([...])`, `ui.grid([...], cols: 3)`, `ui.card([...])`, `ui.spacer(16)`, `ui.divider()` (opciones: `gap`, `align`, `justify`, `padding`, `width`) |
| Texto | `ui.title("Hi")`, `ui.heading("Part", 2)`, `ui.text("...", muted: true, size: 18, bold: true, color: "#f00")`, `ui.badge("new")`, `ui.icon("home")`, `ui.stat("Users", 120)`, `ui.link("Docs", url)`, `ui.image(url)` |
| Botones | `ui.button("Save", on_click, kind: "outline" \| "ghost" \| "danger", icon: "save", disabled: true)` |
| Campos | `ui.input("Name", bind: name, placeholder: "...", type: "number", on_enter: f)`, `ui.textarea("Notes", bind: notes)` |
| Opciones | `ui.checkbox("Done", done)`, `ui.slider("Volume", vol, min: 0, max: 100)`, `ui.select("Color", ["red", "blue"], color)`, `ui.tabs(["A", "B"], tab)` |
| Datos | `ui.list(items, fn(x, i) => ...)`, `ui.table(rows)`, `ui.chart(values, kind: "bar" \| "line", labels: [...])`, `ui.progress(40, 100)` |
| Dibujo | `ui.canvas(fn(c) { c.clear("#000"); c.circle(50, 50, 20, "red") }, width: 300, height: 200)` con `rect`, `circle`, `line`, `text`, `polygon` |
| 3D | `ui.element(view)` pone una vista [g3d](3d.html) dentro de la aplicación |
| Avisos | `ui.toast("Saved")`, `ui.every(1, f)` (temporizador que se detiene junto con la aplicación) |

Los iconos vienen de Google Material Symbols: usa cualquier nombre de fonts.google.com/icons.

## Una aplicación de tareas

Mira `examples/17_ui_todo.velo` en el repositorio, o abre el ejemplo en el playground.
