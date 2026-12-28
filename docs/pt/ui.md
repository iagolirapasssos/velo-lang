<!-- translated from docs/ui.md, sha256 93ddc8fd6d025c81 -->

# Interfaces gráficas (ui)

`ui` é a biblioteca da VelloScript para janelas e aplicativos. Você descreve a tela com componentes em VelloScript, e a biblioteca desenha e atualiza tudo quando os seus dados mudam. Não precisa de HTML, CSS nem JavaScript.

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

## Onde roda

| Onde | Como |
|---|---|
| Terminal | `velo run app.velo` abre o aplicativo em uma janela própria (modo aplicativo do Chrome ou do Edge, ou o seu navegador padrão) |
| Página web | `velo build app.velo --web` grava `index.html` e `velo.js`, prontos para qualquer site |
| Playground | o aplicativo aparece acima da saída |

## Estado

`ui.state(value)` guarda dados que a tela mostra. Mude `.value` e a tela se atualiza sozinha. Para listas alteradas no lugar, use `items.push(x)`, `items.remove_at(i)` ou chame `items.refresh()`.

## O aplicativo

`ui.app(title, render, theme: "dark" | "light", accent: "#7c5cff", background: "#0f1218")`. A função `render` devolve os componentes e roda de novo sempre que o estado muda. Os campos de texto mantêm o foco e o cursor entre uma atualização e outra.

## Componentes

| Componente | Exemplo |
|---|---|
| Organização | `ui.column([...])`, `ui.row([...])`, `ui.grid([...], cols: 3)`, `ui.card([...])`, `ui.spacer(16)`, `ui.divider()` (opções: `gap`, `align`, `justify`, `padding`, `width`) |
| Texto | `ui.title("Hi")`, `ui.heading("Part", 2)`, `ui.text("...", muted: true, size: 18, bold: true, color: "#f00")`, `ui.badge("new")`, `ui.icon("home")`, `ui.stat("Users", 120)`, `ui.link("Docs", url)`, `ui.image(url)` |
| Botões | `ui.button("Save", on_click, kind: "outline" \| "ghost" \| "danger", icon: "save", disabled: true)` |
| Campos | `ui.input("Name", bind: name, placeholder: "...", type: "number", on_enter: f)`, `ui.textarea("Notes", bind: notes)` |
| Escolhas | `ui.checkbox("Done", done)`, `ui.slider("Volume", vol, min: 0, max: 100)`, `ui.select("Color", ["red", "blue"], color)`, `ui.tabs(["A", "B"], tab)` |
| Dados | `ui.list(items, fn(x, i) => ...)`, `ui.table(rows)`, `ui.chart(values, kind: "bar" \| "line", labels: [...])`, `ui.progress(40, 100)` |
| Desenho | `ui.canvas(fn(c) { c.clear("#000"); c.circle(50, 50, 20, "red") }, width: 300, height: 200)` com `rect`, `circle`, `line`, `text`, `polygon` |
| 3D | `ui.element(view)` coloca uma visualização [g3d](3d.html) dentro do aplicativo |
| Avisos | `ui.toast("Saved")`, `ui.every(1, f)` (cronômetro que para junto com o aplicativo) |

Os ícones vêm do Google Material Symbols: use qualquer nome de fonts.google.com/icons.

## Um aplicativo de tarefas

Veja `examples/17_ui_todo.velo` no repositório, ou abra o exemplo no playground.
