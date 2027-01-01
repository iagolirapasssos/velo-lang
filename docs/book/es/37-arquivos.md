# Archivos, JSON y CSV

Todo lo que tus programas sabían hasta ahora desaparecía cuando terminaban. Las variables viven en la memoria, que se borra. Para recordar, hay que guardar en un **archivo**.

Una página de internet no puede tocar los archivos de tu computadora, y menos mal. Por eso los ejemplos con `fs` de este capítulo se ejecutan en tu computadora, con `velo run`. Los que tratan solo del formato de los datos se ejecutan aquí mismo.

## Escribir y leer

```velo term
use fs

fs.write("diario.txt", "Lunes: empecé el capítulo 37.\n")
fs.append("diario.txt", "Martes: guardé mi primer archivo.\n")

print(fs.read("diario.txt"))
print(fs.exists("diario.txt"), fs.size("diario.txt"), "bytes")
for i, linea in fs.read_lines("diario.txt") { print(i + 1, linea) }
```

```out
Lunes: empecé el capítulo 37.
Martes: guardé mi primer archivo.

true 67 bytes
1 Lunes: empecé el capítulo 37.
2 Martes: guardé mi primer archivo.
3
```

- `write` **borra** lo que había y guarda lo nuevo. `append` agrega al final.
- Una ruta como `diario.txt` es relativa a la carpeta en la que se ejecuta el programa. `/home/ana/diario.txt` es absoluta.

¿Qué puede salir mal? El archivo no existe, no tienes permiso, el disco se llenó. Los archivos son el mundo de fuera, y el mundo de fuera falla:

```velo term
use fs
fn leer_o(archivo, reserva) {
  try { return fs.read(archivo) } catch e { return reserva }
}
print(leer_o("no_existe.txt", "(vacío)"))
```

```out
(vacío)
```

## Carpetas y rutas

```velo term
use fs
use path

fs.mkdir("fotos/2027")
fs.write(path.join("fotos", "2027", "playa.txt"), "imagina una playa")
fs.write("fotos/tapa.txt", "una tapa")

for archivo in fs.walk("fotos") { print(archivo, "|", path.base(archivo), "|", path.ext(archivo)) }
```

```out
fotos/2027/playa.txt | playa.txt | .txt
fotos/tapa.txt | tapa.txt | .txt
```

Usa `path.join` en vez de pegar textos con `/`. En Windows, la barra es otra.

Un cuidado: `fs.remove` borra una carpeta con todo lo que tiene dentro, sin preguntar y sin papelera. Antes de escribir un programa que borra, haz una versión que solo **muestra** lo que borraría.

## JSON: guardar datos con forma

Un texto suelto sirve para un diario. Para listas y mapas, usa **JSON**, el formato que casi todos los programas del mundo entienden:

```velo
use json

let ficha = {nombre: "Ana", edad: 31, idiomas: ["es", "en"], activa: true, jefe: nil}
let texto = json.stringify(ficha)
print(texto)
print(json.pretty(ficha))

let de_vuelta = json.parse(texto)
print(de_vuelta.idiomas[1], de_vuelta == ficha)
```

```out
{"nombre":"Ana","edad":31,"idiomas":["es","en"],"activa":true,"jefe":null}
{
  "nombre": "Ana",
  "edad": 31,
  "idiomas": [
    "es",
    "en"
  ],
  "activa": true,
  "jefe": null
}
en true
```

`stringify` convierte datos en texto. `parse` hace el camino de vuelta. Entre los dos, el texto puede haber viajado por un archivo, por internet o por el tiempo.

¿Y si el texto está estropeado?

```velo
use json
for t in ["\{\"a\": 1}", "\{a: 1", ""] {
  try { print("bien:", json.parse(t)) } catch e { print("JSON inválido:", repr(t)) }
}
```

```out
bien: {a: 1}
JSON inválido: "{a: 1"
JSON inválido: ""
```

JSON no tiene fechas ni clases. Una fecha se convierte en texto, y un objeto se convierte en un mapa. A la vuelta, te toca a ti reconstruir.

## Un programa que recuerda

El patrón que se repite en muchos programas: leer al empezar, guardar en cada cambio.

```velo term
use fs
use json

let ARCHIVO = "contador.json"

fn cargar() = fs.exists(ARCHIVO) ? json.read(ARCHIVO) : {veces: 0}
fn guardar(datos) { json.write(ARCHIVO, datos) }

for _ in 0..3 {               # finge que el programa se abrió tres veces
  let datos = cargar()
  datos.veces += 1
  guardar(datos)
  print("Ya abriste este programa {datos.veces} {datos.veces == 1 ? "vez" : "veces"}.")
}
```

```out
Ya abriste este programa 1 vez.
Ya abriste este programa 2 veces.
Ya abriste este programa 3 veces.
```

### No perderlo todo por mala suerte

Si se va la luz **en medio** de una escritura, queda medio archivo. La solución clásica: guardar en un archivo nuevo y solo entonces cambiar los nombres. El cambio es instantáneo, así que siempre existe un archivo entero.

```velo term
use fs
use json
fn guardar_con_cuidado(archivo, datos) {
  fs.write(archivo + ".nuevo", json.pretty(datos))
  fs.rename(archivo + ".nuevo", archivo)
}
guardar_con_cuidado("datos.json", {puntos: 120})
print(fs.read("datos.json"))
```

```out
{
  "puntos": 120
}
```

## CSV: tablas

Las hojas de cálculo exportan **CSV**: una línea por registro, valores separados por coma. Es lo bastante simple para abrirse en cualquier lugar:

```velo
use csv

let texto = """
nombre,grupo,nota
Ana,A,9.5
Beto,B,7
"Silva, Caio",A,8.2
""".strip()

let alumnos = csv.parse(texto)
print(alumnos[0])
print(alumnos[2].nombre)
print("Promedio:", alumnos.map(a => a.nota).avg().round(2))
print(csv.stringify([{producto: "bolígrafo", precio: 2.5}, {producto: "papel, A4", precio: 30}]))
```

```out
{nombre: "Ana", grupo: "A", nota: 9.5}
Silva, Caio
Promedio: 8.23
producto,precio
bolígrafo,2.5
"papel, A4",30
```

Fíjate en las comillas de `"Silva, Caio"`: la coma forma parte del nombre. Por eso `linea.split(",")` no basta y existe un módulo.

En muchos países, las hojas de cálculo usan punto y coma, porque la coma separa los decimales: `csv.parse(texto, {sep: ";"})`.

## Los gastos, ahora de verdad

El control de gastos del capítulo 21 lo olvidaba todo. Con dos funciones, empieza a recordar:

```velo term
use fs
use csv

let ARCHIVO = "gastos.csv"
fn cargar() = fs.exists(ARCHIVO) ? csv.read(ARCHIVO) : []
fn guardar(gastos) { csv.write(ARCHIVO, gastos) }

var gastos = cargar()
gastos.append({descripcion: "mercado", valor: 182.4, categoria: "casa"})
gastos.append({descripcion: "autobús", valor: 9.6, categoria: "transporte"})
guardar(gastos)

print(fs.read(ARCHIVO))
print("Total: $ {cargar().map(g => g.valor).sum():.2f}")
```

```out
descripcion,valor,categoria
mercado,182.4,casa
autobús,9.6,transporte
Total: $ 192.00
```

Y el archivo se abre directo en tu hoja de cálculo favorita.

## Recordar dentro de una página

En una página o en una aplicación, `storage` guarda valores pequeños en el propio navegador:

```velo app
use storage
let veces = (storage.get("libro_veces") ?? 0) + 1
storage.set("libro_veces", veces)
print("Ejecutaste este ejemplo {veces} {veces == 1 ? "vez" : "veces"}.")
```

## Ejercicios

**1.** Escribe un programa que cuente líneas, palabras y letras de un archivo.

<details><summary>Ver la respuesta</summary>

```velo term
use fs
fs.write("poema.txt", "En medio de la noche\nuna ventana encendida\n")
let t = fs.read("poema.txt")
print("{len(t.strip().lines())} líneas, {len(t.words())} palabras, {t.replace_all("\n", "").len()} caracteres")
```

```out
2 líneas, 8 palabras, 41 caracteres
```

</details>

**2.** Lee el CSV de abajo y muestra el total vendido por ciudad, de mayor a menor.

```velo static
ciudad;producto;valor
Lima;libro;40
Quito;libro;35
Lima;juego;120
```

<details><summary>Ver la respuesta</summary>

```velo
use csv
let ventas = csv.parse("ciudad;producto;valor\nLima;libro;40\nQuito;libro;35\nLima;juego;120", {sep: ";"})
let totales = ventas.reduce(fn(t, v) { t[v.ciudad] = (t[v.ciudad] ?? 0) + v.valor; return t }, {})
for [ciudad, total] in sorted(items(totales), key: p => -p[1]) { print("{ciudad:<8} {total}") }
```

```out
Lima     160
Quito    35
```

</details>

**3.** Busca una palabra en todos los archivos `.txt` de una carpeta y muestra archivo y línea.

<details><summary>Ver la respuesta</summary>

```velo term
use fs
use path
fs.mkdir("notas/viejas")
fs.write("notas/hoy.txt", "comprar pan\nllamar a Ana")
fs.write("notas/viejas/junio.txt", "fiesta de Ana")
for archivo in sorted(fs.walk("notas")) {
  if path.ext(archivo) != ".txt" { continue }
  for i, linea in fs.read_lines(archivo) { if "Ana" in linea { print("{archivo}:{i + 1}: {linea}") } }
}
```

```out
notas/hoy.txt:2: llamar a Ana
notas/viejas/junio.txt:1: fiesta de Ana
```

</details>

## Resumen

- `fs` lee y guarda. Trata los errores: el disco no es tu amigo.
- JSON para datos con forma, CSV para tablas.
- Lee al empezar, guarda en cada cambio, y guarda con cuidado.
