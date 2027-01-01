# Páginas de internet

Una página está hecha de tres lenguajes, cada uno con su papel. **HTML** dice qué *son* las cosas. **CSS** dice cómo *se ven*. Y un lenguaje de programación dice qué *hacen*. Ese último suele ser JavaScript. Aquí, es VelloScript.

## HTML: la estructura

```html
<h1>Recetas de la abuela</h1>
<p>Tres recetas <strong>probadas</strong> por generaciones.</p>
<ul>
  <li><a href="arroz.html">Arroz con leche</a></li>
  <li><a href="empanadas.html">Empanadas</a></li>
</ul>
<button id="sorpresa">Sorpréndeme</button>
```

Cada **elemento** empieza con `<nombre>` y termina con `</nombre>`. Unos elementos quedan dentro de otros: es el árbol del capítulo 34. Los **atributos**, como `href` e `id`, van en la apertura.

Elige el elemento por el **significado**. Un título es `h1`, y no un párrafo con letra grande. Un botón es `button`, y no un dibujo que se puede pulsar. Los lectores de pantalla, los buscadores y los teclados dependen de eso.

## CSS: la apariencia

```css
body { font-family: system-ui; max-width: 40rem; margin: auto; padding: 1rem; }
h1 { color: #7c5cff; }
.tarjeta { padding: 1rem; border-radius: 12px; box-shadow: 0 2px 12px #0002; }
button:hover { filter: brightness(1.1); }
```

Un **selector** dice a quién se aplica la regla: `h1` a todos los títulos, `.tarjeta` a quien tiene `class="tarjeta"`, `#sorpresa` al elemento con ese `id`.

Para pantallas de todos los tamaños, deja que el contenido se acomode:

```css
.cuadricula { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
```

Esa línea pone cuantas columnas quepan: una en el celular, cuatro en la pantalla grande.

Si prefieres no empezar de cero, la hoja de estilos de VelloScript, [VelloCSS](../css.html), trae botones, tarjetas, formularios y modo oscuro ya hechos.

## VelloScript en la página

Con `dom`, el programa encuentra elementos, los cambia y reacciona a ellos:

```velo app
use dom

dom.style("""
  body \{ font-family: system-ui; padding: 1.5rem }
  button \{ font: inherit; padding: .6rem 1rem; border: 0; border-radius: 10px; background: #7c5cff; color: white; cursor: pointer }
  #plato \{ font-size: 1.4rem; margin: 1rem 0 }
""")

let platos = ["Arroz con leche", "Empanadas", "Ceviche", "Tamales", "Tortilla de papas"]
let plato = dom.create("p", {id: "plato"}, "¿Qué vamos a cocinar?")
let boton = dom.create("button", {}, "Sorpréndeme")
dom.mount(dom.create("h1", {}, "Recetas de la abuela"), plato, boton)

dom.on(boton, "click", fn(e) { dom.text(plato, elegir(platos)) })

fn elegir(xs) = xs[floor(rand() * len(xs))]
```

El navegador guarda la página como un árbol de objetos llamado **DOM**. Cambiar el árbol cambia la pantalla.

### Eventos

Casi todo en la página es una reacción a algo que pasó:

```velo app
use dom

dom.style("body \{ font-family: system-ui; padding: 1.5rem } input \{ font: inherit; padding: .5rem; width: 100%; box-sizing: border-box } .fuera \{ color: crimson }")

let campo = dom.create("input", {placeholder: "Escribe un mensaje de hasta 40 letras", "aria-label": "Mensaje"})
let cuenta = dom.create("p", {}, "0 de 40")
dom.mount(campo, cuenta)

dom.on(campo, "input", fn(e) {
  let n = len(dom.value(campo))
  dom.text(cuenta, "{n} de 40")
  if n > 40 { dom.add_class(cuenta, "fuera") } else { dom.remove_class(cuenta, "fuera") }
})
dom.on(campo, "keydown", fn(e) {
  if e.key == "Enter" { dom.text(cuenta, "Enviado: {dom.value(campo)}"); dom.value(campo, "") }
})
```

Los más usados: `click`, `input` (con cada letra), `change` (al terminar), `keydown`, `submit`, `pointerdown` y `pointermove`, que sirven para el ratón y el dedo.

## La página completa

Para publicar, un archivo HTML carga `velo.js` y trae tu programa:

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Recetas de la abuela</title>
  <script src="velo.js"></script>
</head>
<body>
  <h1>Recetas de la abuela</h1>
  <button id="sorpresa">Sorpréndeme</button>
  <p id="plato"></p>
  <script type="text/velo">
    use dom
    let platos = ["Arroz con leche", "Empanadas"]
    dom.on("#sorpresa", "click", fn(e) {
      dom.text("#plato", platos[floor(rand() * len(platos))])
    })
  </script>
</body>
</html>
```

O deja que el compilador lo arme todo:

```sh
velo build recetas.velo --web -o sitio
```

La carpeta `sitio` puede ir a cualquier alojamiento, incluso los gratuitos.

## Buscar datos y mostrarlos

Una página que consulta otro servidor, con todos los estados posibles: esperando, vacío, error y listo.

```velo app
use dom
use http

dom.style("body \{ font-family: system-ui; padding: 1.5rem } li \{ margin: .4rem 0 } small \{ opacity: .7 }")
let estado = dom.create("p", {}, "Buscando...")
let lista = dom.create("ul")
dom.mount(dom.create("h2", {}, "Proyectos de programación con más estrellas"), estado, lista)

try {
  let r = await http.get("https://api.github.com/search/repositories?q=topic:programming-language&sort=stars&per_page=5")
  if not r.ok { throw Error("el servidor respondió {r.status}") }
  for p in r.json.items {
    dom.add(lista, dom.create("li", {}, "{p.full_name} ", dom.create("small", {}, "{p.stargazers_count} estrellas")))
  }
  dom.text(estado, len(r.json.items) == 0 ? "No se encontró nada." : "")
} catch e { dom.text(estado, "No pude buscar: {e.message}") }
```

Usamos `dom.create` con texto, y no `dom.html`. Así, si el nombre de un proyecto tiene un `<script>`, aparece escrito en vez de ejecutarse.

## ¿Página común o `ui`?

- **`ui`** para aplicaciones: muchos estados, muchos botones, aspecto ya hecho.
- **`dom` con HTML** para páginas: textos, imágenes, un aspecto solo tuyo, mejor para los buscadores.

Los dos conviven: `ui.element` pone un elemento común dentro de una aplicación.

## Ejercicios

**1.** Haz un botón que alterna entre fondo claro y oscuro.

<details><summary>Ver la respuesta</summary>

```velo app
use dom
dom.style("body \{ font-family: system-ui; padding: 2rem; transition: .3s; background: white; color: #222 } body.oscuro \{ background: #14141c; color: #eee }")
let b = dom.create("button", {}, "Cambiar el tema")
dom.mount(dom.create("p", {}, "Lee donde te resulte más cómodo."), b)
dom.on(b, "click", fn(e) { dom.toggle_class(dom.body(), "oscuro") })
```

El programa solo cambia una clase. La apariencia sigue en el CSS, que es su lugar.

</details>

**2.** Haz una lista que se filtra mientras se escribe.

<details><summary>Ver la respuesta</summary>

```velo app
use dom
use text
dom.style("body \{ font-family: system-ui; padding: 1.5rem }")
let frutas = ["Piña", "Sandía", "Limón", "Lima", "Guayaba", "Maracuyá", "Manzana", "Mango", "Plátano"]
let campo = dom.create("input", {placeholder: "Buscar", "aria-label": "Buscar"})
let lista = dom.create("ul")
dom.mount(campo, lista)
fn simple(s) = text.remove_accents(s).lower()
fn mostrar() {
  dom.html(lista, "")
  for f in frutas { if simple(dom.value(campo)) in simple(f) { dom.add(lista, dom.create("li", {}, f)) } }
}
dom.on(campo, "input", fn(e) { mostrar() })
mostrar()
```

</details>

**3.** Dibuja en papel el árbol de elementos del primer ejemplo de HTML de este capítulo.

## Resumen

- HTML dice qué es, CSS dice cómo se ve, VelloScript dice qué hace.
- `dom` encuentra, crea y cambia elementos, y reacciona a los eventos.
- Trata los cuatro estados: esperando, vacío, error y listo.
- El texto de fuera entra como texto, nunca como HTML.
