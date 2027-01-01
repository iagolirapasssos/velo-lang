<!-- translated from docs/vision.md, sha256 6fb5d9b9c3707f9a -->

# Visión por computadora y OCR

VelloScript ve imágenes sin instalar nada: `vellocv` tiene las funciones de OpenCV que más se usan, con los mismos nombres, y `ocr` lee texto impreso. Están escritas en VelloScript, así que funcionan en la terminal, en páginas, en el teléfono y en ejecutables, y las imágenes nunca salen del dispositivo.

## `vellocv`: los nombres de OpenCV

Quien conoce `cv2` de Python ya conoce `vellocv`. Los colores van en el orden azul, verde, rojo, las constantes tienen los mismos nombres, y los resultados se compararon con los de OpenCV 5.0 en casi 300 casos. Las [diferencias conocidas](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/vellocv) son pequeñas.

```velo
use vellocv as cv

let img = cv.full([300, 400, 3], [255, 255, 255])
cv.circle(img, [200, 150], 80, [0, 0, 255], 4, cv.LINE_AA)
cv.putText(img, "Olá!", [160, 165], cv.FONT_HERSHEY_SIMPLEX, 1.2, [60, 60, 60], 2, cv.LINE_AA)
let gray = cv.cvtColor(img, cv.COLOR_BGR2GRAY)
let edges = cv.Canny(cv.GaussianBlur(gray, [5, 5], 0), 50, 150)
print(cv.countNonZero(edges))
```

| Qué cambia | En Python | En VelloScript |
|---|---|---|
| Un tamaño o un punto | `(5, 5)` | `[5, 5]` |
| Un punto de la imagen | `img[y, x]` | `img.at(y, x)` y `img.set(y, x, [b, g, r])` |
| Una parte | `img[10:50, 20:80]` | `img.roi(20, 10, 60, 40)` |
| El tamaño | `img.shape` | `img.rows`, `img.cols`, `img.channels` |
| El menor o el mayor | `cv2.min`, `cv2.max` | `cv.min_`, `cv.max_` |
| Acentos en `putText` | se vuelven `??` | funcionan |

Son más de 130 funciones: colores, tamaños y perspectiva, filtros, bordes, contornos, formas, rectas y círculos, esquinas, homografía, flujo óptico, lo que se mueve ante una cámara, dibujo, archivos PNG y JPEG. Todas están en la [referencia](libs-reference.html#vellocv).

No copia todo lo que tiene OpenCV: no hay archivos de video, cámara (en una página, usa la del navegador), `dnn` ni calibración. OpenCV pertenece a sus autores, y esta biblioteca no forma parte de ese proyecto.

## Un programa completo

El programa dibuja su propia imagen, así que funciona tal como está. Con una foto, solo cambian las primeras líneas.

```velo
# Computer vision without installing anything: draws a picture, finds the shapes, reads the text and the QR code.
# The same program works with a photo: let scene = cv.imread("photo.jpg")
use vellocv as cv
use ocr
use qrcode

# A table with colored pieces, a label and a QR code, seen from the side
let table = cv.full([480, 640, 3], [235, 240, 240])
cv.circle(table, [110, 110], 55, [40, 40, 210], -1, cv.LINE_AA)
cv.rectangle(table, [210, 60], [330, 160], [190, 110, 30], -1)
cv.fillPoly(table, [[[460, 55], [530, 165], [390, 165]]], [60, 150, 40])
cv.putText(table, "Lote 2027-A: 37 peças", [40, 270], cv.FONT_HERSHEY_SIMPLEX, 1, [30, 30, 30], 2, cv.LINE_AA)
cv.putText(table, "Preço: R$ 1.250,90", [40, 320], cv.FONT_HERSHEY_SIMPLEX, 1, [30, 30, 30], 2, cv.LINE_AA)
for y, row in qrcode.create("https://iagolirapasssos.github.io/velo-lang/").rows {
  for x, dark in row { if dark == 1 { cv.rectangle(table, [470 + x * 5, 300 + y * 5, 5, 5], [20, 20, 20], -1) } }
}
let corners = [[0, 0], [639, 0], [639, 479], [0, 479]]
let seen = [[70, 50], [700, 90], [670, 560], [40, 520]]
let scene = cv.warpPerspective(table, cv.getPerspectiveTransform(corners, seen), [760, 620], cv.INTER_LINEAR, cv.BORDER_CONSTANT, [60, 70, 80])

# 1. The sheet, as if it was seen from above
let page = cv.straighten(scene)
print("the sheet has {page.cols} x {page.rows} dots")

# 2. The shapes: what has a strong color is not paper
let saturation = cv.split(cv.cvtColor(page, cv.COLOR_BGR2HSV))[1]
let mask = cv.threshold(saturation, 90, 255, cv.THRESH_BINARY)[1]
let [contours, tree] = cv.findContours(cv.morphologyEx(mask, cv.MORPH_OPEN, cv.getStructuringElement(cv.MORPH_ELLIPSE, 5)), cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
for c in contours.filter(c => cv.contourArea(c) > 500).sorted(key: c => cv.boundingRect(c)[0]) {
  let sides = len(cv.approxPolyDP(c, 0.03 * cv.arcLength(c, true), true))
  let name = match sides {
    3 => "triangle"
    4 => "rectangle"
    _ => "circle"
  }
  let [b, g, r] = cv.mean(page, cv.drawContours(cv.zeros([page.rows, page.cols]), [c], 0, 255, -1))
  print("{name}: {round(cv.contourArea(c))} dots, color rgb({round(r)}, {round(g)}, {round(b)})")
}

# 3. The text and the code
for l in ocr.read(page).lines { if l.sure > 0.85 and len(l.text) > 5 { print("text:", l.text) } }
print("code:", cv.QRCodeDetector().detectAndDecode(scene)[0])
```

## `ocr`: texto en imágenes

Lee escaneos, capturas de pantalla y fotos, en portugués, inglés, español e idiomas con las mismas letras. Encuentra las líneas y las columnas, gira una página inclinada o al revés, y acepta letras claras sobre fondo oscuro.

```velo
use ocr

let page = ocr.read("receipt.jpg", {photo: true})
print(page.text)
for line in page.lines { print(line.sure, line.box, line.text) }
```

En una página, la imagen viene de un canvas:

```velo
use ocr

let canvas = document.querySelector("canvas")
let picture = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height)
print(ocr.read(picture).text)
```

`sure` va de 0 a 1. `box` es `[x, y, ancho, alto]`, y `words` tiene lo mismo para cada palabra. `{photo: true}` busca la hoja de papel y la endereza antes de leer.

La red se entrenó desde cero para VelloScript, con imágenes de texto hechas por computadora. No lee escritura a mano, y las letras de menos de unos 8 puntos de alto salen con errores. Revisa lo que lee antes de usarlo en algo importante.

## ¿Qué tan buena es?

Letras equivocadas en 60 páginas nuevas, en 12 familias de letras que la red nunca había visto. Tesseract 5, el OCR libre más conocido, leyó las mismas páginas (tesseract.js, datos "best" de portugués e inglés). Las páginas se hicieron por computadora: con las tuyas, los números serán distintos. El texto fuera de orden también cuenta como error: en los recibos, Tesseract leyó bien las letras, pero dio primero todos los nombres y después los precios, y dos páginas inclinadas no las leyó.

| Página | `ocr` | Tesseract |
|---|---|---|
| página limpia | 0,94% | 0,96% |
| dos columnas | 0,60% | 1,37% |
| recibo (nombre y precio) | 1,18% | 43,39% |
| girada hasta 12 grados | 0,50% | 20,87% |
| foto con perspectiva y sombra | 3,17% | 12,34% |
| letras claras sobre oscuro | 0,63% | 1,06% |

Una página tarda unos 1,6 segundos en `ocr`. Tesseract puede hacerlo mejor con ajustes elegidos para cada tipo de página; aquí los dos usaron los automáticos.

## Códigos QR en fotos

`cv.QRCodeDetector().detectAndDecode(img)` da el texto, las esquinas y los cuadrados. En 60 fotos simuladas, con giro, perspectiva, sombra y ruido, leyó 56 y el de OpenCV 5.0 leyó 39. El detector de `vellocv` tarda unos 70 ms en una foto de 900 x 700, y el de OpenCV, 34 ms.

## ¿Es más rápida que OpenCV?

No. OpenCV es C++ que usa muchos números en una instrucción y muchos núcleos, y se mejoró durante más de 20 años. `vellocv` funciona compilada a WebAssembly, con un núcleo. Estos son los tiempos en milisegundos para la misma imagen (1280 x 960), en la misma computadora, con OpenCV en un núcleo:

| Función | `vellocv` | OpenCV |
|---|---|---|
| `cvtColor` | 17 | 0,5 |
| `resize` | 46 | 0,4 |
| `GaussianBlur 5 x 5` | 33 | 0,8 |
| `medianBlur 5` | 136 | 1,6 |
| `Canny` | 54 | 2,5 |
| `adaptiveThreshold` | 29 | 1,2 |
| `dilate 5 x 5` | 49 | 0,2 |
| `findContours` | 25 | 0,3 |
| `warpPerspective` | 89 | 6,5 |
| `matchTemplate 48 x 32` | 668 | 14 |

Para fotos, escaneos y un video pequeño, es suficiente. Cuando cada milisegundo cuenta, llama al propio OpenCV desde VelloScript: [Python y C++ en el mismo programa](python-and-cpp.html) muestra cómo.

## Tablas y documentos más inteligentes

Las otras bibliotecas de IA sin internet también mejoraron. `learn.boost` une muchos árboles pequeños, y cada uno corrige los errores de los otros. En tres conjuntos de datos conocidos acierta tanto como scikit-learn:

| Datos | `learn.boost` | scikit-learn (`HistGradientBoosting`) |
|---|---|---|
| cáncer de mama (569 filas) | 97,0% | 97,2% |
| vinos (178 filas) | 98,3% | 95,5% |
| dígitos escritos a mano (1.797 filas) | 97,2% | 97,4% |

```velo
use learn

# size, rooms and age of a house -> price. One cell is missing, and that is not a problem
let rows = [[50, 2, 30], [80, 3, 10], [120, 4, nil], [65, 2, 5], [200, 5, 2], [45, 1, 40]]
let prices = [150, 310, 420, 240, 900, 110]
let model = learn.boost_numbers({least: 1}).fit(rows, prices)
print(round(model.predict([70, 2, 8])), model.matters())
```

`neural` ahora trabaja con muchos ejemplos a la vez: con los dígitos de arriba, entrena unas 6 veces más rápido, y la capa `neural.norm()` llevó los aciertos del 94% al 97%.

`language.notes` busca en tus documentos y responde con una frase copiada de ellos. No escribe frases nuevas, así que no inventa; cuando nada sirve, la respuesta queda vacía.

```velo
use language

let notes = language.notes()
notes.add("Teresina", "Teresina é a capital do Piauí. A cidade foi fundada em 1852.")
notes.add("Bees", "Bees live in colonies. A bee has five eyes.")
print(notes.ask("quando Teresina foi fundada?").text)
print(notes.ask("how many eyes does a bee have?").text)
print(notes.ask("who won the world cup?").sure)
```
