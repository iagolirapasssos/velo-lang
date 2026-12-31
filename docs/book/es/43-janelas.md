# Ventanas, botones y campos

Hasta aquí, tus programas conversaban por texto. Ahora ganan rostro. Con el módulo `ui`, describes la pantalla en VelloScript, y funciona en la computadora, en páginas y en el celular.

Los programas de este capítulo abren la aplicación dentro de la propia ventana de resultado. Pulsa Ejecutar y úsalas.

## La primera pantalla

```velo app
use ui

ui.app("Hola", fn() => ui.card([
  ui.title("Mi primera pantalla"),
  ui.text("Hecha solo con VelloScript."),
  ui.button("Pulsa aquí", fn() { ui.toast("¡Funcionó!") }, icon: "celebration"),
]))
```

`ui.app` recibe un título y una función que devuelve el dibujo de la pantalla: una tarjeta con tres cosas, una debajo de la otra. El botón recibe un texto y **una función**, que se ejecuta cuando alguien pulsa. Son las funciones como valores del capítulo 14, trabajando.

## Estado: la pantalla sigue a los datos

Aquí está la gran idea de las interfaces modernas. Tú **no** le ordenas a la pantalla que cambie. Cambias los datos, y la pantalla se vuelve a dibujar sola:

```velo app
use ui
let pulsos = ui.state(0)

ui.app("Contador", fn() => ui.card([
  ui.stat("Pulsos", pulsos.value),
  ui.row([
    ui.button("Menos", fn() { pulsos.value -= 1 }, icon: "remove", kind: "outline", disabled: pulsos.value == 0),
    ui.button("Más", fn() { pulsos.value += 1 }, icon: "add"),
  ]),
  ui.text(pulsos.value >= 10 ? "¡Diez o más, qué ánimo!" : "Sigue pulsando", muted: true),
]))
```

`ui.state(0)` guarda un valor que la pantalla observa. Léelo y cámbialo en `.value`. El texto y el botón apagado son solo **consecuencias** del número. No existe una línea que "encienda el botón". Eso evita el defecto más común de las pantallas antiguas: olvidarse de actualizar un pedazo.

Piensa siempre así: **pantalla = función(estado)**.

## Campos

`bind:` ata un campo a un estado. Quien escribe cambia el estado, y quien lee el estado ve lo que se escribió:

```velo app
use ui
let peso = ui.state("70")
let altura = ui.state("1.75")

fn leer(s) { try { return float(s.value.replace(",", ".")) } catch e { return nil } }

fn respuesta() {
  let p = leer(peso)
  let a = leer(altura)
  if p == nil or a == nil or p <= 0 or a <= 0 { return "Completa los dos campos con números." }
  return "Índice: {p / a ** 2:.1f}"
}

ui.app("Índice de masa corporal", fn() => ui.card([
  ui.heading("Peso y altura"),
  ui.input("Peso, en kg", bind: peso),
  ui.input("Altura, en metros", bind: altura),
  ui.text(respuesta(), size: 20, bold: true),
]))
```

Un campo siempre entrega **texto**. Y, mientras la persona escribe, ese texto pasa por formas raras, como `1.` o nada. Una pantalla educada no se rompe ni regaña: solo espera.

Hay otras maneras de elegir:

```velo app
use ui
let tamano = ui.state(40)
let color = ui.state("azul")
let negrita = ui.state(false)
let colores = {azul: "#4c8dff", verde: "#3fb950", naranja: "#f0883e"}

ui.app("Controles", fn() => ui.card([
  ui.slider("Tamaño", tamano, min: 10, max: 90),
  ui.select("Color", keys(colores), color),
  ui.checkbox("Negrita", negrita),
  ui.text("Abc", size: tamano.value, color: colores[color.value], bold: negrita.value),
  ui.progress(tamano.value, 90),
]))
```

## Una aplicación de verdad: lista de tareas

```velo app
use ui
use storage

let tareas = ui.state(storage.get("libro_tareas") ?? [{texto: "Leer el capítulo 43", hecha: true}, {texto: "Hacer los ejercicios", hecha: false}])
let nueva = ui.state("")
let filtro = ui.state(0)

fn cambiar(lista) {
  tareas.value = lista
  storage.set("libro_tareas", lista)
}
fn agregar() {
  let texto = nueva.value.strip()
  if texto == "" { return }
  cambiar([...tareas.value, {texto, hecha: false}])
  nueva.value = ""
}
fn alternar(elegida) { cambiar(tareas.value.map(t => same(t, elegida) ? {...t, hecha: not t.hecha} : t)) }
fn borrar(elegida) { cambiar(tareas.value.filter(t => not same(t, elegida))) }

fn visibles() = match filtro.value {
  1 => tareas.value.filter(t => not t.hecha)
  2 => tareas.value.filter(t => t.hecha)
  _ => tareas.value
}

ui.app("Tareas", fn() => ui.card([
  ui.title("Tareas"),
  ui.row([
    ui.input("Nueva tarea", bind: nueva, placeholder: "¿Qué hay que hacer?", on_enter: agregar),
    ui.button("Poner en la lista", agregar, icon: "add"),
  ]),
  ui.tabs(["Todas", "Por hacer", "Hechas"], filtro),
  ui.list(visibles(), fn(t, i) => ui.row([
    ui.button("", fn() { alternar(t) }, icon: t.hecha ? "check_circle" : "radio_button_unchecked", kind: "ghost"),
    ui.text(t.texto, muted: t.hecha),
    ui.button("", fn() { borrar(t) }, icon: "delete", kind: "ghost"),
  ])),
  ui.progress(tareas.value.filter(t => t.hecha).len(), max(1, len(tareas.value))),
]))
```

Mira la organización, que sirve para cualquier aplicación:

1. **El estado**, arriba: pocas variables, sin repetición.
2. **Las acciones**, en medio: funciones con nombres de verbos.
3. **La pantalla**, abajo: solo dibuja.

Las tareas visibles no se guardan. Se calculan a partir del estado, como manda el capítulo 22: cada información en un solo lugar.

## Pantallas para personas

Un programa puede ser correcto y aun así ser malo de usar. Algunos hábitos simples:

- **Di qué hace el botón.** "Borrar cuenta" es mejor que "OK".
- **Responde al momento.** Si algo tarda, muestra que está trabajando.
- **Permite deshacer.** Es mejor que preguntar "¿estás seguro?" a cada paso.
- **No dependas solo del color.** Cerca de uno de cada doce hombres confunde algunos de ellos.
- **Acuérdate de quien usa solo el teclado o un lector de pantalla.** Los iconos solos necesitan un texto.
- **Mira a alguien usándolo**, sin ayudar. Cinco minutos enseñan más que un mes de suposiciones.

## Ejercicios

**1.** Haz un conversor de temperatura con un control deslizante de -20 a 50 °C, que muestra Fahrenheit y una palabra (frío, agradable, calor).

<details><summary>Ver la respuesta</summary>

```velo app
use ui
let c = ui.state(22)
fn palabra() = match c.value { n if n < 15 => "frío", n if n < 28 => "agradable", _ => "calor" }
ui.app("Temperatura", fn() => ui.card([
  ui.slider("Celsius", c, min: -20, max: 50),
  ui.stat("Celsius", "{c.value} °C"),
  ui.stat("Fahrenheit", "{c.value * 9 / 5 + 32:.0f} °F"),
  ui.badge(palabra()),
]))
```

</details>

**2.** Haz un cronómetro con empezar, detener y poner a cero.

<details><summary>Ver la respuesta</summary>

```velo app
use ui
let decimas = ui.state(0)
let andando = ui.state(false)
ui.app("Cronómetro", fn() => ui.card([
  ui.title("{decimas.value / 10:.1f} s"),
  ui.row([
    ui.button(andando.value ? "Detener" : "Empezar", fn() { andando.value = not andando.value }, icon: andando.value ? "pause" : "play_arrow"),
    ui.button("Poner a cero", fn() { decimas.value = 0 }, kind: "outline"),
  ]),
]))
ui.every(0.1, fn() { if andando.value { decimas.value += 1 } })
```

Un solo reloj funciona siempre, y el estado `andando` decide si cuenta. Crear un reloj nuevo con cada pulsación es el error clásico de este ejercicio.

</details>

**3.** Haz un cuestionario con tres preguntas de opción múltiple que muestra la nota al final.

<details><summary>Ver la respuesta</summary>

```velo app
use ui
let preguntas = [
  {texto: "¿Qué estructura atiende por orden de llegada?", opciones: ["Pila", "Cola", "Árbol"], correcta: 1},
  {texto: "¿Cuál es el costo de la búsqueda binaria?", opciones: ["O(1)", "O(n)", "O(log n)"], correcta: 2},
  {texto: "¿Qué no puede olvidar una recursión?", opciones: ["El caso base", "El bucle", "El print"], correcta: 0},
]
let actual = ui.state(0)
let puntos = ui.state(0)
fn responder(i) {
  if i == preguntas[actual.value].correcta { puntos.value += 1; ui.toast("¡Bien!") } else { ui.toast("Esta vez no") }
  actual.value += 1
}
ui.app("Cuestionario", fn() {
  if actual.value == len(preguntas) {
    return ui.card([ui.title("{puntos.value} de {len(preguntas)}"), ui.button("Otra vez", fn() { actual.value = 0; puntos.value = 0 })])
  }
  let p = preguntas[actual.value]
  return ui.card([
    ui.progress(actual.value, len(preguntas)),
    ui.heading(p.texto),
    ui.column(p.opciones.map((o, i) => ui.button(o, fn() { responder(i) }, kind: "outline"))),
  ])
})
```

</details>

## Resumen

- `ui.app` recibe una función que dibuja la pantalla a partir del estado.
- Cambia los datos, y no la pantalla.
- Estado arriba, acciones en medio, dibujo abajo.
- Mira a personas usando lo que hiciste.
