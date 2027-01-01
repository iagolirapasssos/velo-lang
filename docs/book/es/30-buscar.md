# Buscar

Encontrar una cosa en medio de muchas es quizá la tarea más común de la computación. Este capítulo muestra las tres grandes estrategias y cuándo gana cada una.

## Búsqueda lineal: mirar una por una

```velo
fn buscar(xs, objetivo) {
  for i, x in xs { if x == objetivo { return i } }
  return nil
}
print(buscar([40, 12, 77, 5], 77), buscar([40, 12], 99))
```

```out
2 nil
```

Cuesta O(n). Funciona en cualquier lista, en cualquier orden. Si buscas una sola vez, o la lista es pequeña, es la elección correcta.

## Búsqueda binaria: cortar por la mitad

No buscas una palabra en el diccionario página por página. Lo abres por el medio, miras si te pasaste y descartas la mitad. Eso solo funciona porque el diccionario está **en orden**.

```velo
fn busqueda_binaria(xs, objetivo) {
  var inicio = 0
  var fin = len(xs) - 1
  while inicio <= fin {
    let medio = (inicio + fin) // 2
    if xs[medio] == objetivo { return medio }
    if xs[medio] < objetivo { inicio = medio + 1 }   # está en la mitad derecha
    else { fin = medio - 1 }                         # está en la izquierda
  }
  return nil
}
let xs = [3, 8, 15, 22, 31, 47, 58, 60, 79]
print(busqueda_binaria(xs, 47), busqueda_binaria(xs, 50))
```

```out
5 nil
```

Veamos cómo ocurre el corte:

```velo
let xs = [3, 8, 15, 22, 31, 47, 58, 60, 79]
let objetivo = 58
var inicio = 0
var fin = len(xs) - 1
while inicio <= fin {
  let medio = (inicio + fin) // 2
  print([i < inicio or i > fin ? "  ." : i == medio ? "{x:>3}" .replace_all(" ", ">") : "{x:>3}" for i, x in xs].join(" "))
  if xs[medio] == objetivo { print("encontrado en la posición", medio); break }
  if xs[medio] < objetivo { inicio = medio + 1 } else { fin = medio - 1 }
}
```

```out
  3   8  15  22 >31  47  58  60  79
  .   .   .   .   .  47 >58  60  79
encontrado en la posición 6
```

El costo es O(log n). Duplicar el tamaño de la lista agrega **una** comparación:

```velo
use math
for n in [1_000, 1_000_000, 1_000_000_000] {
  print("{n:>13} elementos: hasta {n:>13} pasos en la lineal, {ceil(math.log2(n + 1)):>2} en la binaria")
}
```

```out
         1000 elementos: hasta          1000 pasos en la lineal, 10 en la binaria
      1000000 elementos: hasta       1000000 pasos en la lineal, 20 en la binaria
   1000000000 elementos: hasta    1000000000 pasos en la lineal, 30 en la binaria
```

### Lo que suele salir mal

La idea de la búsqueda binaria es de 1946, y la primera versión publicada sin ningún defecto salió muchos años después. Los errores viven en los bordes:

- `while inicio < fin`, sin el igual, olvida el caso en que queda un solo elemento.
- `inicio = medio`, sin el `+ 1`, puede no terminar nunca.

Es una gran candidata a pruebas. Y, en la vida real, usa la versión ya hecha:

```velo
use lists
print(lists.binary_search([3, 8, 15, 22], 15))
```

```out
2
```

## Buscar una respuesta, y no un elemento

La búsqueda binaria sirve para mucho más que las listas. Funciona siempre que existe una pregunta cuya respuesta es "no, no, no, ..., sí, sí, sí". Buscamos el punto en que cambia.

La raíz cuadrada de un número, solo con multiplicación:

```velo
fn raiz(n, precision = 1e-9) {
  var bajo = 0.0
  var alto = max(1.0, n)
  while alto - bajo > precision {
    let medio = (bajo + alto) / 2
    if medio * medio < n { bajo = medio } else { alto = medio }
  }
  return alto
}
print(raiz(2).round(6), raiz(144).round(6))
```

```out
1.414214 12
```

Otro ejemplo. Tienes libros con ciertas cantidades de páginas, que hay que leer en orden, en `d` días. ¿Cuál es el menor número de páginas por día que permite terminar? Probar si un límite sirve es fácil. Y, si un límite sirve, todos los mayores también sirven. Entonces, búsqueda binaria:

```velo
fn dias_necesarios(libros, limite) {
  var dias = 1
  var hoy = 0
  for paginas in libros {
    if hoy + paginas > limite { dias += 1; hoy = 0 }
    hoy += paginas
  }
  return dias
}
fn menor_limite(libros, dias) {
  var bajo = max(libros)
  var alto = sum(libros)
  while bajo < alto {
    let medio = (bajo + alto) // 2
    if dias_necesarios(libros, medio) <= dias { alto = medio } else { bajo = medio + 1 }
  }
  return bajo
}
print(menor_limite([120, 80, 200, 150, 60, 90], 3))
```

```out
300
```

## Índices: preparar una vez, encontrar siempre

Si vas a buscar muchas veces, vale la pena organizar antes. Un **índice** es un mapa que dice dónde está cada cosa, como el del final de un libro:

```velo
let alumnos = [
  {matricula: 31, nombre: "Ana"}, {matricula: 7, nombre: "Beto"}, {matricula: 88, nombre: "Caio"},
]
var por_matricula = {}
for a in alumnos { por_matricula[a.matricula] = a }

print(por_matricula[7].nombre)
```

```out
Beto
```

Armarlo cuesta O(n). Cada búsqueda después cuesta O(1).

## Un buscador de textos

Los buscadores de internet usan un **índice invertido**: para cada palabra, la lista de las páginas donde aparece. Aquí hay uno de juguete, que funciona por el mismo principio:

```velo
use text

let paginas = {
  receta: "pastel de zanahoria con cobertura de chocolate",
  jardin: "cómo plantar zanahoria y lechuga en casa",
  historia: "la historia del chocolate en américa",
}

var indice = {}
for pagina, contenido in paginas {
  for palabra in text.remove_accents(contenido).lower().words().unique() {
    indice[palabra] ??= []
    indice[palabra].append(pagina)
  }
}

fn buscar(pregunta) {
  var puntos = {}
  for p in text.remove_accents(pregunta).lower().words() {
    for pagina in indice[p] ?? [] { puntos[pagina] = (puntos[pagina] ?? 0) + 1 }
  }
  return sorted(items(puntos), key: par => -par[1]).map(par => par[0])
}

print(buscar("pastel de chocolate"))
print(buscar("plantar zanahoria"))
print(buscar("dinosaurio"))
```

```out
["receta", "historia"]
["jardin", "receta"]
[]
```

La página con más palabras de la pregunta va primero. Los buscadores de verdad pesan muchas otras cosas, pero ese índice sigue en el centro.

## Cuál usar

| Situación | Estrategia | Costo por búsqueda |
|---|---|---|
| pocas búsquedas, o lista pequeña | lineal | O(n) |
| lista que ya está en orden | binaria | O(log n) |
| muchas búsquedas por la misma clave | índice en un mapa | O(1) |
| "el mayor hasta tal", "el siguiente después de" | binaria en lista ordenada | O(log n) |

## Ejercicios

**1.** En una lista ordenada con repetidos, encuentra la **primera** posición de un valor.

<details><summary>Ver la respuesta</summary>

```velo
fn primera(xs, objetivo) {
  var inicio = 0
  var fin = len(xs)
  while inicio < fin {
    let medio = (inicio + fin) // 2
    if xs[medio] < objetivo { inicio = medio + 1 } else { fin = medio }
  }
  return inicio < len(xs) and xs[inicio] == objetivo ? inicio : nil
}
print(primera([1, 3, 3, 3, 7], 3), primera([1, 3], 2))
```

```out
1 nil
```

</details>

**2.** Haz el juego de adivinar al revés para números de 1 a un millón, y cuenta el peor caso con algunos secretos sorteados.

<details><summary>Ver la respuesta</summary>

```velo
use random
random.seed(5)
fn intentos(secreto, maximo) {
  var bajo = 1
  var alto = maximo
  var n = 0
  loop {
    n += 1
    let p = (bajo + alto) // 2
    if p == secreto { return n }
    if p < secreto { bajo = p + 1 } else { alto = p - 1 }
  }
}
print(max([intentos(random.int(1, 1_000_000), 1_000_000) for _ in 0..5000]))
```

```out
20
```

</details>

**3.** En el buscador, palabras muy comunes como "de" y "la" estorban. Ignóralas.

<details><summary>Ver la respuesta</summary>

Guarda un conjunto de palabras comunes y sáltatelas en los dos lugares, al armar el índice y al leer la pregunta:

```velo
let COMUNES = set(["de", "la", "el", "y", "en", "del", "con", "los", "las", "un", "una"])
fn importantes(frase) = [p for p in frase.lower().words() if p not in COMUNES]
print(importantes("pastel de zanahoria con cobertura"))
```

```out
["pastel", "zanahoria", "cobertura"]
```

</details>

## Resumen

- La búsqueda lineal lo mira todo. La binaria corta por la mitad, pero exige orden.
- La búsqueda binaria también encuentra el punto en que una respuesta cambia de "no" a "sí".
- Para muchas búsquedas, arma un índice.
