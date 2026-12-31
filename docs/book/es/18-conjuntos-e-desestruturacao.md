# Conjuntos y desestructuración

Dos herramientas menores que, bien usadas, ahorran mucho código: una para grupos sin repetición y otra para abrir paquetes de datos.

## Conjuntos

Un **conjunto** guarda valores sin un orden definido y sin repetir:

```velo
var presentes = set(["Ana", "Beto", "Ana"])
presentes.add("Caio")
presentes.add("Beto")
print(len(presentes))
print("Ana" in presentes)
```

```out
3
true
```

Usa un conjunto cuando la pregunta principal es "¿está o no está?". Como en los mapas, la respuesta es casi instantánea, por grande que sea.

El ejemplo más simple es descubrir si hay repetidos:

```velo
fn tiene_repetidos(xs) = len(set(xs)) != len(xs)
print(tiene_repetidos([3, 7, 1, 7]), tiene_repetidos([3, 7, 1]))
```

```out
true false
```

## Operaciones entre conjuntos

¿Recuerdas los diagramas de círculos de la escuela? Aquí están:

```velo
use sets
let futbol = set(["Ana", "Beto", "Caio"])
let ajedrez = set(["Beto", "Duda"])

print("Hacen los dos:", sets.to_list(sets.intersection(futbol, ajedrez)))
print("Hacen alguno:", sorted(sets.to_list(sets.union(futbol, ajedrez))))
print("Solo fútbol:", sets.to_list(sets.difference(futbol, ajedrez)))
print("Solo uno de ellos:", sorted(sets.to_list(sets.symmetric_difference(futbol, ajedrez))))
```

```out
Hacen los dos: ["Beto"]
Hacen alguno: ["Ana", "Beto", "Caio", "Duda"]
Solo fútbol: ["Ana", "Caio"]
Solo uno de ellos: ["Ana", "Caio", "Duda"]
```

Un ejemplo del día a día: la receta pide unos ingredientes, y tu cocina tiene otros. ¿Qué falta comprar?

```velo
use sets
let receta = set(["harina", "huevos", "leche", "levadura"])
let cocina = set(["huevos", "leche", "sal", "arroz"])
print("Comprar:", sets.to_list(sets.difference(receta, cocina)).join(", "))
```

```out
Comprar: harina, levadura
```

## Qué colección usar

| Necesito... | Usa |
|---|---|
| elementos en orden, con repetición | lista |
| encontrar algo por un nombre o código | mapa |
| saber si algo ya apareció, sin repetición | conjunto |

## Desestructuración: abrir el paquete

Muchas veces recibes varios valores juntos y quieres un nombre para cada uno. En vez de tomarlos uno por uno:

```velo
let punto = [3, 7]
let [x, y] = punto
print("x vale {x} e y vale {y}")
```

```out
x vale 3 e y vale 7
```

Funciona con mapas, por los nombres de los campos:

```velo
let pelicula = {titulo: "Viaje a la Luna", anio: 1902, pais: "Francia"}
let {titulo, anio} = pelicula
print("{titulo} es de {anio}")
```

```out
Viaje a la Luna es de 1902
```

Puedes saltarte valores (`_`), dar un valor de reserva (`=`), cambiar el nombre (`as`) y guardar el resto (`...`):

```velo
let [oro, _, bronce] = ["Ana", "Beto", "Caio"]
let [primero, ...otros] = [10, 20, 30, 40]
let {nombre as quien, papel = "visitante", ...resto} = {nombre: "Duda", edad: 20, ciudad: "Río"}
print(oro, bronce)
print(primero, otros)
print(quien, papel, resto)
```

```out
Ana Caio
10 [20, 30, 40]
Duda visitante {edad: 20, ciudad: "Río"}
```

Y el intercambio de valores que viste en el capítulo 3 es esto: arma una pareja y la abre en el orden contrario.

```velo
var a = 1
var b = 2
[a, b] = [b, a]
print(a, b)
```

```out
2 1
```

### Devolver más de un valor

Una función devuelve un solo valor. Pero ese valor puede ser un paquete, abierto al llegar:

```velo
fn estadisticas(xs) = {menor: min(xs), mayor: max(xs), promedio: xs.avg()}

let {menor, mayor, promedio} = estadisticas([4, 9, 5])
print(menor, mayor, promedio)
```

```out
4 9 6
```

Con un mapa, quien lee sabe qué es cada cosa. Con una lista, habría que recordar el orden. Para dos o tres valores de orden obvio, como x e y, la lista basta.

### En los parámetros y en los bucles

```velo
fn distancia([x1, y1], [x2, y2]) = sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
print(distancia([0, 0], [3, 4]))

for {nombre, edad} in [{nombre: "Ana", edad: 30}, {nombre: "Beto", edad: 8}] {
  print(nombre, edad >= 18 ? "mayor de edad" : "menor de edad")
}
```

```out
5
Ana mayor de edad
Beto menor de edad
```

## match mirando por dentro

Ahora `match` muestra su fuerza. Reconoce la **forma** de los datos y separa las partes al mismo tiempo:

```velo
fn describir(forma) = match forma {
  {tipo: "circulo", radio: r} => "círculo de área {3.14159 * r ** 2:.1f}"
  {tipo: "rectangulo", l, h} if l == h => "cuadrado de lado {l}"
  {tipo: "rectangulo", l, h} => "rectángulo de {l} por {h}"
  [] => "nada"
  [unico] => "una lista solo con {unico}"
  [primero, ...resto] => "una lista que empieza con {primero} y tiene {len(resto)} más"
  _ => "no sé qué es"
}

print(describir({tipo: "circulo", radio: 2}))
print(describir({tipo: "rectangulo", l: 5, h: 5}))
print(describir({tipo: "rectangulo", l: 5, h: 2}))
print(describir([]))
print(describir(["a", "b", "c"]))
print(describir(42))
```

```out
círculo de área 12.6
cuadrado de lado 5
rectángulo de 5 por 2
nada
una lista que empieza con a y tiene 2 más
no sé qué es
```

Un buen uso son los comandos de un programa. Cada línea escrita se convierte en una lista de palabras, y `match` entiende cada formato:

```velo
fn ejecutar(linea) = match linea.words() {
  ["andar", direccion] => "Andas hacia el {direccion}."
  ["tomar", ...cosas] if len(cosas) > 0 => "Tomas {cosas.join(" ")}."
  ["ayuda"] => "Comandos: andar, tomar, ayuda"
  [] => "Di algo."
  _ => "No entendí: {linea}"
}
for linea in ["andar norte", "tomar llave de bronce", "volar", ""] { print(ejecutar(linea)) }
```

```out
Andas hacia el norte.
Tomas llave de bronce.
No entendí: volar
Di algo.
```

Ahí está el corazón de un juego de aventura. Vuelve en el capítulo 28.

## Ejercicios

**1.** Dadas dos listas de alumnos, muestra quién está en las dos, en orden alfabético.

<details><summary>Ver la respuesta</summary>

```velo
let manana = ["Eva", "Ana", "Caio"]
let tarde = ["Caio", "Duda", "Eva"]
let s = set(tarde)
print(sorted([a for a in manana if a in s]))
```

```out
["Caio", "Eva"]
```

</details>

**2.** Una frase que usa todas las letras del alfabeto se llama pangrama. Escribe `es_pangrama(frase)`.

<details><summary>Ver la respuesta</summary>

```velo
use text
fn es_pangrama(frase) {
  let letras = set([l for l in text.remove_accents(frase).lower() if l in "a"..="z"])
  return len(letras) == 26 and "ñ" in frase.lower()
}
print(es_pangrama("El veloz murciélago hindú comía feliz cardillo y kiwi. La cigüeña tocaba el saxofón detrás del palenque de paja."))
print(es_pangrama("El murciélago comía kiwi"))
```

```out
true
false
```

La `ñ` se comprueba aparte, en la frase original, porque al quitar los acentos se convierte en `n`.

</details>

**3.** Escribe una función que recibe `{nombre, notas}` y devuelve `{nombre, promedio, situacion}`, abriendo el mapa en el parámetro.

<details><summary>Ver la respuesta</summary>

```velo
fn evaluar({nombre, notas}) {
  let promedio = notas.avg()
  return {nombre, promedio, situacion: promedio >= 6 ? "aprobado" : "reprobado"}
}
print(evaluar({nombre: "Ana", notas: [8, 7]}))
```

```out
{nombre: "Ana", promedio: 7.5, situacion: "aprobado"}
```

`{nombre, promedio}` es un atajo de `{nombre: nombre, promedio: promedio}`.

</details>

## Resumen

- Los conjuntos no repiten y responden rápido "¿está o no está?".
- Desestructurar es abrir una lista o un mapa en nombres.
- `match` reconoce la forma de los datos y separa las partes de una vez.
