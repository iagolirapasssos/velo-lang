<!-- translated from docs/pdf.md, sha256 2f10bd4613b53151 -->

# PDF: abrir, mostrar, editar y crear

`use pdf` trabaja con archivos PDF en la terminal, en páginas web y en [aplicaciones](mobile.html), sin internet y sin ningún otro programa.

## Leer un archivo

```velo
use pdf

let doc = pdf.load("report.pdf")
print(len(doc.pages), doc.info().title)
print(doc.pages[0].text())
print(doc.find("robot"))
```

- `text()` da las palabras, `find()` dice dónde están, `images()` da las imágenes y `svg()` da la página como dibujo.
- En una página o en una aplicación, usa `pdf.open(bytes)`. Un archivo con contraseña la recibe como segundo valor: `pdf.open(bytes, "secret")`.
- Los archivos rotos se reparan cuando se puede.

## Un lector en tu página

```html
<div id="reader" style="height: 80vh"></div>
```

```velo
use pdf

let bytes = await (await fetch("report.pdf")).bytes()
pdf.show("#reader", bytes, {edit: true, name: "report.pdf"})
```

La persona puede ampliar, buscar, seleccionar palabras, seguir enlaces y rellenar formularios. Con `edit: true` también puede escribir, dibujar y marcar, y guardar el archivo nuevo.

| Opción | Qué hace |
|---|---|
| `edit` | muestra las herramientas para escribir, dibujar, marcar y deshacer |
| `on_save` | una función que recibe los bytes, en lugar de la descarga |
| `on_change` | una función que se llama después de cada cambio |
| `toolbar`, `search`, `forms` | `false` oculta esa parte |
| `password`, `name`, `lang` | la contraseña del archivo, el nombre de la descarga, el idioma de los botones |

`show` devuelve el lector, con `go(page)`, `set_zoom(2)`, `search("words")`, `use_tool("pen")`, `undo()` y `save()`.

## Escribir en las páginas

```velo
use pdf

let doc = pdf.load("report.pdf")
let page = doc.pages[0]
page.write("Approved", 72, 72, {size: 24, bold: true, color: "#0a7d33", angle: -8})
page.highlight(page.find("total"))
page.rect(60, 300, 200, 80, {stroke: "red", width: 2, radius: 8})
page.link(72, 72, 120, 24, "https://example.com")
page.note(500, 40, "Check this number")
doc.write("approved.pdf")
```

Los lugares van en puntos, desde la esquina de arriba a la izquierda: 72 puntos hacen una pulgada. `pdf.cm(2)` y `pdf.mm(20)` convierten. Un texto con `width` se parte en líneas solo.

## Unir, separar y girar

```velo
use pdf

let all = pdf.merge([pdf.load("cover.pdf"), pdf.load("report.pdf")])
all.move_page(0, 1)
all.pages[0].rotate(90)
all.write("complete.pdf")
all.extract([0, 1]).write("first-two.pdf")
```

## Formularios

```velo
use pdf

let doc = pdf.load("form.pdf")
for f in doc.fields() { print(f.name, f.type, f.value) }
doc.fill({name: "Ana", accept: true})
doc.flatten()
doc.write("filled.pdf")
```

`flatten` convierte las respuestas en parte de la página, para que nadie las cambie por error.

## Un documento desde cero

```velo
use pdf

let doc = pdf.create({size: "A4"})
doc.set_info({title: "Robots of 2027"})
doc.flow({margin: 60})
  .heading("Robots of 2027")
  .text("Each team built a robot that follows a line.")
  .list(["Carcará", "Asa Branca"])
  .table([["Team", "Points"], ["Carcará", 95], ["Asa Branca", 88]], {align: ["left", "right"]})
  .page_numbers()
doc.write("robots.pdf")
```

`flow` pasa a una página nueva cuando una se llena, y repite la cabecera de la tabla que continúa.

## Letras de cualquier idioma

Las fuentes comunes tienen las letras del español, del portugués, del inglés y de otras lenguas de Europa occidental. Para el resto, da una fuente. Solo las letras usadas van al archivo:

```velo
use pdf
use fs

let doc = pdf.create()
let font = doc.font(fs.read_bytes("NotoSans-Regular.ttf"))
doc.add_page().write("Привет, Γειά σου", 72, 72, {font: font, size: 20})
doc.write("hello.pdf")
```

## Límites

- Las imágenes en JPEG 2000 solo aparecen en Safari, y las imágenes en JBIG2 no aparecen. `page.problems()` avisa cuando eso ocurre.
- Un rectángulo sobre un texto solo lo cubre: las palabras siguen en el archivo. No lo uses para ocultar secretos.
- Cambia la página añadiendo cosas. No reescribe un párrafo que ya está ahí.
- No hace firmas digitales y no pone contraseñas en archivos nuevos.
