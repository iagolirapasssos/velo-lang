# Mapas: encontrar por el nombre

En una lista, encuentras las cosas por la posición. Pero nadie busca un teléfono por la posición en la agenda: lo busca por el nombre. Un **mapa** une cada **clave** con un **valor**.

## Crear y consultar

```velo
let edades = {"Ana": 30, "Beto": 25, "Caio": 41}
print(edades["Beto"])
print(len(edades))
print("Duda" in edades)
print(edades["Duda"])
```

```out
25
3
false
nil
```

La clave que no existe da `nil`, y no un error. Combínalo con `??` para tener un valor de reserva:

```velo
let existencias = {manzana: 12, pera: 0}
print(existencias["uva"] ?? "no vendemos")
print(existencias["pera"] ?? "no vendemos")
```

```out
no vendemos
0
```

En la segunda línea salió `0`. El `??` solo cambia `nil`, y cero es una respuesta de verdad.

## Mapas como fichas

Cuando las claves son nombres simples, deja las comillas y usa el punto. Así un mapa se convierte en una ficha con campos:

```velo
var alumno = {nombre: "Ana", edad: 15, notas: [8, 9.5]}
print(alumno.nombre, alumno.notas[1])
alumno.edad += 1
alumno.ciudad = "Natal"        # crea un campo nuevo
print(alumno)
```

```out
Ana 9.5
{nombre: "Ana", edad: 16, notas: [8, 9.5], ciudad: "Natal"}
```

Las fichas pueden tener fichas dentro. Para bajar con seguridad por algo que quizá no exista, usa `?.`:

```velo
let persona = {nombre: "Ana", direccion: {calle: "de las Flores", numero: 10}}
print(persona.direccion.calle)
print(persona?.trabajo?.telefono ?? "sin teléfono del trabajo")
```

```out
de las Flores
sin teléfono del trabajo
```

Sin el `?.`, leer `telefono` de algo que es `nil` detendría el programa.

## Recorrer

```velo
let precios = {cafe: 8.5, pastel: 12, jugo: 9}
for articulo, precio in precios {
  print("{articulo:<6} $ {precio:>6.2f}")
}
print(keys(precios), values(precios))
print("Todo:", sum(values(precios)))
```

```out
cafe   $   8.50
pastel $  12.00
jugo   $   9.00
["cafe", "pastel", "jugo"] [8.5, 12, 9]
Todo: 29.5
```

## Quitar

```velo
use maps
var agenda = {ana: "9999-1111", beto: "9999-2222"}
print(maps.remove(agenda, "ana"), maps.remove(agenda, "zeca"))
print(agenda)
```

```out
true false
{beto: "9999-2222"}
```

## Contar con mapas

Esta receta vale la pena memorizarla. ¿Cuántas veces aparece cada letra?

```velo
var conteo = {}
for letra in "arara azul" {
  if letra == " " { continue }
  conteo[letra] = (conteo[letra] ?? 0) + 1
}
print(conteo)
```

```out
{a: 4, r: 2, z: 1, u: 1, l: 1}
```

Lee la línea principal: "el nuevo total es lo que había, o cero si no había nada, más uno". En un solo bucle contamos todas las letras. Con listas, habría que buscar cada una todas las veces.

Por ser tan común, existe ya hecha:

```velo
use collections { Counter }
let c = Counter("cuanto más lees más sabes y cuanto más sabes más quieres leer".words())
print(c.most_common(3))
```

```out
[["más", 4], ["cuanto", 2], ["sabes", 2]]
```

## Agrupar

Otra receta clásica: separar en cajones. Compárala con la de contar y mira cuánto se parecen. Los corchetes en `for [nombre, grupo]` abren cada pareja de la lista en dos nombres. (Sin ellos, los dos nombres serían la posición y el elemento, como en el capítulo 10.)

```velo
let alumnos = [["Ana", "8A"], ["Beto", "8B"], ["Caio", "8A"], ["Duda", "8B"], ["Eva", "8A"]]
var grupos = {}
for [nombre, grupo] in alumnos {
  grupos[grupo] ??= []            # crea el cajón si todavía no existe
  grupos[grupo].append(nombre)
}
for grupo, nombres in grupos { print(grupo, nombres.join(", ")) }
```

```out
8A Ana, Caio, Eva
8B Beto, Duda
```

## Recordar resultados

Un mapa también sirve de memoria. Si una cuenta tarda y se repite, guarda la respuesta:

```velo
var memoria = {}
var cuentas = 0
fn lento(n) {
  if n in memoria { return memoria[n] }
  cuentas += 1                    # imagina aquí una cuenta de diez segundos
  let respuesta = n ** 3 + 1
  memoria[n] = respuesta
  return respuesta
}
for n in [5, 8, 5, 5, 8] { print(lento(n), end: " ") }
print("\n{cuentas} cuentas hechas para 5 preguntas")
```

```out
126 513 126 126 513
2 cuentas hechas para 5 preguntas
```

Esta técnica se llama **memoización**. En el capítulo 36 convierte programas imposibles en instantáneos.

## Por qué son tan rápidos

Encontrar una clave en un mapa con un millón de elementos lleva casi el mismo tiempo que en uno con diez. ¿Cómo?

La clave pasa por una función que la convierte en un número, llamada **función hash**. Ese número dice en qué cajón guardar. A la hora de buscar, la misma cuenta apunta directo al cajón correcto, sin mirar los otros. Es como una biblioteca en la que el propio título dice el estante.

## Combinar mapas

```velo
let de_fabrica = {tema: "claro", letra: 14, sonido: true}
let elegido = {tema: "oscuro", letra: 18}
print({...de_fabrica, ...elegido})
```

```out
{tema: "oscuro", letra: 18, sonido: true}
```

Los tres puntos esparcen el contenido. Cuando la clave se repite, vale el último. Así junta la mayoría de los programas la configuración de fábrica con la tuya.

## Ejercicios

**1.** Haz un traductor: un mapa con palabras en español e inglés, que traduce una frase palabra por palabra y deja como está lo que no conoce.

<details><summary>Ver la respuesta</summary>

```velo
let diccionario = {los: "the", gatos: "cats", azules: "blue", comen: "eat", y: "and"}
fn traducir(frase) = frase.lower().words().map(p => diccionario[p] ?? p).join(" ")
print(traducir("Los gatos azules comen pescado y pan"))
```

```out
the cats blue eat pescado and pan
```

En inglés se dice "The blue cats". El resultado muestra por qué es difícil traducir: no basta con cambiar palabras.

</details>

**2.** Dadas las ventas `[["ana", 100], ["beto", 50], ["ana", 70]]`, muestra el total de cada persona, de mayor a menor.

<details><summary>Ver la respuesta</summary>

```velo
let ventas = [["ana", 100], ["beto", 50], ["ana", 70], ["caio", 90]]
var totales = {}
for [quien, valor] in ventas { totales[quien] = (totales[quien] ?? 0) + valor }
for quien, total in sorted(items(totales), key: par => -par[1]) { print(quien, total) }
```

```out
ana 170
caio 90
beto 50
```

</details>

**3.** Dos textos son anagramas cuando tienen las mismas letras en otro orden, como "amor" y "roma". Agrupa los anagramas de una lista.

<details><summary>Ver la respuesta</summary>

```velo
let palabras = ["amor", "gato", "roma", "toga", "ramo", "sol"]
let grupos = palabras.group_by(p => sorted(p.chars()).join(""))
for grupo in values(grupos) { print(grupo) }
```

```out
["amor", "roma", "ramo"]
["gato", "toga"]
["sol"]
```

Los anagramas quedan iguales cuando sus letras se ponen en orden, así que eso sirve de clave.

</details>

**4.** Invierte un mapa: los valores se vuelven claves. ¿Qué pasa cuando dos valores son iguales?

<details><summary>Ver la respuesta</summary>

```velo
fn invertir(m) {
  var nuevo = {}
  for clave, valor in m {
    nuevo[valor] ??= []
    nuevo[valor].append(clave)
  }
  return nuevo
}
print(invertir({ana: "azul", beto: "verde", caio: "azul"}))
```

```out
{azul: ["ana", "caio"], verde: ["beto"]}
```

Guardando listas, nadie se pierde.

</details>

## Resumen

- Un mapa une claves con valores, y encontrar por la clave es casi instantáneo.
- La clave que no existe da `nil`. Usa `??` para un valor de reserva y `?.` para bajar con seguridad.
- Contar, agrupar y recordar son las tres grandes recetas con mapas.
