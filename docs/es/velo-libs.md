<!-- translated from docs/velo-libs.md, sha256 ab4cc6a11a094fb5 -->

# Bibliotecas escritas en VelloScript

Además de los módulos estándar, VelloScript viene con bibliotecas escritas en la propia VelloScript. Están en la carpeta [libs/](https://github.com/iagolirapasssos/velo-lang/tree/main/libs) del repositorio, y las cargas por su nombre, como un módulo estándar. Funcionan con `velo run`, en programas hechos con `velo build` y `velo build --exe`, y en el playground.

| Biblioteca | Qué hace | Basada en |
|---|---|---|
| `velloscience` | funciones especiales, álgebra lineal, integración, ecuaciones diferenciales (RK45, BDF), ajuste de curvas, splines, FFT, distribuciones, pruebas estadísticas | [SciPy](https://scipy.org) y [Cephes](https://www.netlib.org/cephes/) (Stephen L. Moshier) |
| `physics` | constantes (CODATA 2022), mecánica, órbitas, relatividad, mecánica cuántica, mecánica estadística, electromagnetismo, ondas, incertidumbre | `scipy.constants` |
| `chemistry` | los 118 elementos, fórmulas y masas molares, balance de reacciones, termodinámica, ácidos y bases, cinética, enzimas | [chempy](https://github.com/bjodah/chempy) |
| `biology` | secuencias y código genético, temperatura de fusión, análisis de proteínas, alineamiento, filogenética, genética de poblaciones, expresión diferencial, redes | [Biopython](https://biopython.org) |
| `medicine` | análisis de supervivencia (Kaplan-Meier, Cox), dosis-respuesta, farmacocinética, epidemiología, pruebas diagnósticas, diseño de estudios, metaanálisis, epidemias | [lifelines](https://lifelines.readthedocs.io) |
| `tightbinding` | el método tight binding para materiales: bandas, óptica, transporte, fuerzas, fonones, dopaje, nanotubos, 23 conjuntos de parámetros publicados | |
| `velloquantum` | circuitos cuánticos, simulación del vector de estado, Grover, QFT, teletransporte | [Qiskit](https://github.com/Qiskit/qiskit), de IBM y la comunidad de Qiskit |
| `vellogame` | juegos 2D: superficies, dibujo, sprites, colisiones, teclado y ratón, bucle del juego | [pygame](https://www.pygame.org), de Pete Shinners y la comunidad de pygame |
| `vellomobile` | [aplicaciones para Android y iPhone](mobile.html): `velo mobile` y los plugins | [Capacitor](https://github.com/ionic-team/capacitor), del equipo de Ionic (Drifty Co.) |
| `learn` | árboles, bosques, ejemplos más parecidos, gradient boosting, regresión logística y lineal, grupos, informes | |
| `neural` | redes neuronales pequeñas para imágenes, sonidos y números | |
| `vision` | movimiento, colores, gestos y dibujos | |
| `vellocv` | [visión por computadora](vision.html) con los nombres de OpenCV: filtros, contornos, perspectiva, códigos QR, dibujo | nombres y resultados de [OpenCV](https://opencv.org) |
| `ocr` | [texto en imágenes](vision.html): escaneos, capturas de pantalla y fotos | |
| `hearing` | notas, palmadas, palabras y ruidos que tú enseñas | |
| `language` | sentimientos, idioma, bot de conversación, resúmenes, respuestas a partir de tus documentos (en, pt, es) | |
| `agents` | personajes que aprenden jugando: recompensas, evolución, pensar por adelantado | |
| `validate` | correo, URL, CPF, CNPJ (también el nuevo con letras, desde julio de 2026), CEP, teléfonos, esquemas | |
| `fraction` | fracciones exactas | |
| `complex` | números complejos | |
| `cache` | cachés LRU y con vencimiento, `memoize` | |
| `markdown` | Markdown a HTML, índice, texto simple | |
| `cli` | argumentos de la línea de comandos y `--help` | |
| `trie` | árbol de prefijos, autocompletar, búsqueda aproximada | |
| `vellocss` | [VelloCSS](css.html): una hoja de estilos moderna, temas a partir de un color, clases utilitarias | |
| `latex` | [LaTeX](latex.html): fórmulas, química, unidades y documentos, como MathML y HTML | |
| `pdf` | [PDF](pdf.html): abrir, mostrar, editar, rellenar y crear archivos | |
| `png` | abrir, dibujar y guardar imágenes PNG | |
| `jpeg` | abrir y guardar imágenes JPEG | ITU-T T.81 |
| `charts` | gráficos de barras, líneas, área, puntos, histograma y pastel en SVG, en claro y en oscuro | |
| `frame` | tablas de datos: CSV, filtros, grupos, uniones, tablas dinámicas, estadísticas | |
| `symbolic` | álgebra exacta: simplificar, derivadas, integrales, ecuaciones, LaTeX | |
| `solver` | programación lineal, números enteros, asignaciones, mochila, rutas, acertijos con reglas | |
| `robotics` | PID, odometría, sensores de línea, filtro de Kalman, caminos A*, pure pursuit, brazos | |
| `search` | un buscador para tus textos, con acentos y errores al escribir | BM25 |
| `qrcode` | códigos QR de todos los tamaños, Wi-Fi, contactos y Pix | ISO/IEC 18004, [Nayuki](https://www.nayuki.io/page/qr-code-generator-library) |
| `zip` | crear y abrir `.zip` y `.gz` | RFC 1951, RFC 1952 |
| `template` | páginas y correos a partir de un modelo con `{{ name }}` y `{% for %}` | |
| `router` | direcciones de un servidor o página: `/users/:id` | |
| `i18n` | textos, plurales, números y fechas en muchos idiomas | |
| `machine` | máquinas de estados | |
| `cron` | horarios que se repiten: `30 7 * * mon-fri` | |
| `diff` | cambios entre textos, y parches | |
| `semver` | números y rangos de versión | [semver.org](https://semver.org) |

Todas las funciones de estas bibliotecas, con lo que hace cada una: [Referencia de las bibliotecas de VelloScript](libs-reference.html). `tightbinding` tiene sus propias páginas en su carpeta.

Las cuatro bibliotecas que siguen a otro proyecto usaban su nombre antes de la 1.7.0: `scipy`, `qiskit`, `pygame` y `capacitor`. Ahora son `velloscience`, `velloquantum`, `vellogame` y `vellomobile`. Los nombres antiguos siguen funcionando.

## Nuevas en la 1.9: datos, álgebra, robots y páginas

Tablas y gráficos. Los gráficos son imágenes que funcionan en una página, en un archivo o en un correo:

```velo
use frame
use charts

let f = frame.parse_csv("""
city,month,sales
Teresina,Jan,10
Parnaíba,Jan,5
Teresina,Feb,12.5
""".strip())
let by_city = f.group("city").summary({total: ["sales", "sum"]})
print(by_city)
print(charts.bar(by_city["city"], by_city["total"], {title: "Sales"}))
```

Álgebra con respuestas exactas, y el mejor plan con límites:

```velo
use symbolic
use solver

print(symbolic.diff("x^3 * sin(2x)"))
print(symbolic.integrate("x * e^x"))
print(symbolic.solve("x^2 = 2"))

# 40 motors and 60 hours: how many robots of each kind?
print(solver.maximize({sumo: 50, rescue: 80}, [
  [{sumo: 2, rescue: 2}, "<=", 40],
  [{sumo: 2, rescue: 4}, "<=", 60]
], true))
```

El control de un seguidor de línea, y un camino alrededor de paredes:

```velo
use robotics

let pid = robotics.PID(0.8, 0.0, 0.1, -1, 1)
let line = robotics.line_position([0, 0.1, 0.9, 0.4, 0])
print(pid.update(0, line, 0.01))
print(robotics.find_path([[0, 0, 0], [1, 1, 0], [0, 0, 0]], [0, 0], [0, 2]))
```

Un sitio pequeño. La plantilla hace seguro lo que escribe un visitante:

```velo
use http
use router
use template

let app = router.router()
let page = template.compile(r"<h1>Hello, {{ name }}!</h1>")
app.get("/", req => "<a href='/hello/Ana'>Say hello</a>")
app.get("/hello/:name", (req, p) => page.render({name: p.name}))
http.serve(8080, req => app.handle(req))
```

## Ciencia: `velloscience`, `physics`, `chemistry`, `biology`, `medicine`

Estas cinco son herramientas de investigación: las cuentas de un estudio real, transcritas de bibliotecas en las que los científicos ya confían y comprobadas con ellas en unas 700 comparaciones. Describen datos; no diagnostican a nadie y no deciden tratamientos. [libs/science/README.md](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/science) nombra cada fuente, artículo y licencia, y `libs/science/tools/` tiene los programas que generan otra vez los valores de referencia.

```velo
use medicine as med
use biology as bio

let km = med.kaplan_meier([5.0, 6.0, 6.0, 2.5, 4.0], [true, false, true, true, true])
print("median survival: {km.median()}")

let doses = [1.0, 3.0, 10.0, 30.0, 100.0, 300.0, 1000.0]
let viability = doses.map(d => 5.0 + 95.0 / (1.0 + d / 50.0))
print("IC50 = {med.dose_response(doses, viability).ic50} nM")
print(bio.melting_temp("GTAAAACGACGGCCAGT"))
```

Una función enviada a [`parallel`](parallel.html) puede usar estas bibliotecas, así que un barrido de parámetros se ejecuta en todos los núcleos de la computadora, y en todas las computadoras de un clúster.

`velloquantum`, `vellogame` y `vellomobile` siguen el diseño y la API de los proyectos de la última columna, y dan crédito a sus autores en sus carpetas. Son implementaciones nuevas en VelloScript, y no están hechas ni respaldadas por esos autores.

## Materiales: `tightbinding`

Los electrones de cristales, láminas, cintas, nanotubos, toros y moléculas, con los parámetros de artículos publicados. La misma biblioteca es el motor de [VelloTB](https://github.com/iagolirapasssos/vello-tb), un IDE de investigación que funciona en el navegador.

```velo
use tightbinding as tb

# un nanotubo semiconductor y uno metálico
for m in [0, 8] {
  let r = await tb.study({
    model: "graphene-pz",
    structure: {build: {kind: "nanotube", n: 8, m: m, cells: 1}},
    study: {optics: false, transport: false, energy: false}
  }, tb.local_pool())
  print("(8, {m}): {r.gap.value.toFixed(2)} eV")
}
```

Todo lo que abarca, sus archivos y sus pruebas: [libs/tightbinding](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

## IA sin internet: `learn`, `neural`, `vision`, `hearing`, `language`, `agents`

Estas seis funcionan en la computadora, en el teléfono o en el navegador, y nunca envían nada. [`ocr`](vision.html), que lee texto en imágenes, está en la misma carpeta. Completan el módulo estándar [`ai`](ai.html).

```velo
use learn
use language
use agents

let model = learn.forest().fit([[1, 1], [1, 2], [8, 8], [9, 8]], ["low", "low", "high", "high"])
print(model.predict([8, 9]))

let bot = language.chat().learn("what is your name", "I am Bit.")
print(bot.answer("whats ur name?").text)

print(agents.tic_tac_toe(["X", "X", "", "O", "O", "", "", "", ""], "X"))
```

Todas las funciones, ejemplos, pruebas y créditos: [libs/offline-ai](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/offline-ai).

## Circuitos cuánticos: `velloquantum`

```velo
use velloquantum

let qc = velloquantum.bell_state("phi+")
qc.measure_all()
print(qc.draw())
print(velloquantum.simulator().run(qc, 1024, 42).get_counts())

let grover = velloquantum.grover_search("101")
print(velloquantum.simulator().run(grover, 1000, 1).get_counts())
```

## Juegos: `vellogame`

Un programa que llama a `vellogame.run_loop` abre una ventana con `velo run`, y dibuja en el playground. `await vellogame.run_loop(step)` espera hasta que `step` devuelva `false`. El juego completo es [examples/22_vellogame.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/22_vellogame.velo). Mira también [Juegos para computadora y celular](games.html).

```velo
use vellogame

let a = vellogame.Rect(0, 0, 50, 50)
let b = vellogame.Rect(40, 40, 50, 50)
print(a.colliderect(b), a.clip(b))
let v = vellogame.Vector2(3.0, 4.0)
print(v.length())
```

## Aplicaciones móviles: `vellomobile`

```velo
use vellomobile

let plugins = vellomobile.register_default_plugins()
plugins["Preferences"].set("theme", "dark")
print(plugins["Preferences"].get("theme"))
print(vellomobile.get_platform())
```

La línea de comandos `cap` crea los archivos de los proyectos de Android e iOS:

```
velo run libs/vellomobile/cap.velo init "My App" com.example.myapp dist
velo run libs/vellomobile/cap.velo add android
velo run libs/vellomobile/cap.velo sync
```

## Bibliotecas juntas

[examples/23_libraries_together.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/23_libraries_together.velo) usa `velloquantum` para números aleatorios cuánticos, el módulo estándar `stats` para comprobarlos, `fraction` para una proporción exacta y `markdown` para el informe:

```velo
use velloquantum
use fraction
use stats

let qc = velloquantum.circuit(3)
for q in 0..3 { qc.h(q) }
qc.measure_all()
let counts = velloquantum.simulator().run(qc, 800, 7).get_counts()
var numbers = []
for bits, n in counts {
  for i in 0..n { numbers.append(int("0b" + bits)) }
}
print("mean", stats.mean(numbers), "share of 7:", fraction.create(len([x for x in numbers if x == 7]), len(numbers)))
```

## En páginas web

Con [velo.js](web.html), las bibliotecas se leen de `velo-libs.json`, que debe estar junto a `velo.js` (el ejemplo web para descargar tiene los dos). Una página que no usa ninguna biblioteca nunca carga ese archivo.

## Escribir la tuya

Una biblioteca es un archivo `.velo` con funciones, clases y valores `pub`; cualquier programa la carga con `use "./my_lib"` (mira [Módulos](modules.html)). Para añadir una a la propia VelloScript, pon el archivo en `libs/`, añade su nombre en `VELO_LIBS`, en `src/compiler/names.js`, y un archivo `*_test.velo` a su lado: `npm test` lo ejecuta.
