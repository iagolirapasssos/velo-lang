# Transformar listas

En el capítulo de los bucles viste recetas: contar, acumular, construir. Son tan comunes que recibieron nombres y formas cortas. Quien las conoce escribe en una línea lo que antes llevaba cinco, y la línea se lee casi como una frase.

## map: transformar cada elemento

```velo
let precios = [10, 25, 40]
let con_impuesto = precios.map(p => p * 1.1)
print(con_impuesto.map(p => p.round(2)))
print(["ana", "beto"].map(n => n.capitalize()))
```

```out
[11, 27.5, 44]
["Ana", "Beto"]
```

`map` devuelve una lista **del mismo tamaño**, con cada elemento transformado.

## filter: elegir elementos

```velo
let edades = [12, 18, 35, 9, 60]
print(edades.filter(e => e >= 18))
print(["sol", "", "luna", ""].filter(s => s != ""))
```

```out
[18, 35, 60]
["sol", "luna"]
```

`filter` devuelve solo los elementos que pasan la prueba. Los elementos en sí no cambian.

## reduce: juntar todo en un valor

```velo
let numeros = [3, 8, 2, 5]
print(numeros.reduce((hasta_aqui, n) => hasta_aqui + n, 0))
print(numeros.reduce((hasta_aqui, n) => hasta_aqui * n, 1))
print(numeros.reduce((hasta_aqui, n) => max(hasta_aqui, n), -inf))
```

```out
18
240
8
```

El último argumento es el valor inicial. Paso a paso, la primera línea hace 0+3, después 3+8, después 11+2, después 13+5.

Para suma, menor y mayor ya existen `sum`, `min` y `max`. Reserva `reduce` para lo que no tiene nombre ya hecho.

## Encadenar

```velo
let ventas = [
  {producto: "cuaderno", precio: 18.5, cantidad: 4},
  {producto: "bolígrafo", precio: 2.0, cantidad: 30},
  {producto: "mochila", precio: 150.0, cantidad: 1},
  {producto: "goma", precio: 1.5, cantidad: 5},
]

let total_de_las_grandes = ventas
  .map(v => v.precio * v.cantidad)
  .filter(t => t >= 50)
  .reduce((suma, t) => suma + t, 0)

print(total_de_las_grandes)
```

```out
284
```

Lee de arriba abajo: calcula el total de cada venta, quédate con las de 50 para arriba, súmalas. Cada línea es un paso.

## Comprensiones

La misma idea tiene una forma todavía más directa, inspirada en las matemáticas: **[lo que quiero, para cada elemento, si pasa la prueba]**.

```velo
print([n ** 2 for n in 1..=10])
print([n for n in 1..=30 if n % 7 == 0])
print([p.upper() for p in ["sol", "luna", "mar"] if p != "luna"])
```

```out
[1, 4, 9, 16, 25, 36, 49, 64, 81, 100]
[7, 14, 21, 28]
["SOL", "MAR"]
```

Una comprensión dentro de otra arma tablas:

```velo
let tabla = [[i * j for j in 1..=5] for i in 1..=5]
for fila in tabla { print(fila) }
```

```out
[1, 2, 3, 4, 5]
[2, 4, 6, 8, 10]
[3, 6, 9, 12, 15]
[4, 8, 12, 16, 20]
[5, 10, 15, 20, 25]
```

Y, deshaciendo las filas con `flatten`, da todas las combinaciones en una sola lista:

```velo
print([["{letra}{n}" for n in 1..=3] for letra in "abc"].flatten())
```

```out
["a1", "a2", "a3", "b1", "b2", "b3", "c1", "c2", "c3"]
```

### ¿Cuál usar?

- Para transformar o elegir, las comprensiones suelen ser las más legibles.
- Cuando hay varios pasos, `map` y `filter` encadenados muestran mejor el orden.
- Cuando el cuerpo tiene más de una acción, o necesita mostrar algo en medio, un `for` común es lo más claro.

Ninguna forma es más "profesional" que las otras. La mejor es la que entenderías rápido dentro de seis meses.

## Otras herramientas útiles

```velo
let nombres = ["Ana", "Beto", "Caio"]
let notas = [9, 7, 8]
print(zip(nombres, notas))                    # une en parejas
for nombre, nota in zip(nombres, notas) { print(nombre, nota) }

print([1, 2, 3, 4, 5, 6, 7].chunk(3))         # en grupos de 3
print([[1, 2], [3], []].flatten())            # deshace un nivel
print([5, 3, 8, 1].take(2), [5, 3, 8, 1].skip(2))
print(["pera", "papaya", "higo", "piña"].group_by(f => f[0]))
```

```out
[["Ana", 9], ["Beto", 7], ["Caio", 8]]
Ana 9
Beto 7
Caio 8
[[1, 2, 3], [4, 5, 6], [7]]
[1, 2, 3]
[5, 3] [8, 1]
{p: ["pera", "papaya", "piña"], h: ["higo"]}
```

Fíjate en `group_by`: separa en cajones. La clave es la primera letra, y el valor es la lista de lo que cayó ahí.

## Ejemplo: el informe de la clase

```velo
let clase = [
  {nombre: "Ana", notas: [9, 8.5, 10]},
  {nombre: "Beto", notas: [5, 4, 6.5]},
  {nombre: "Caio", notas: [7, 8, 7.5]},
  {nombre: "Duda", notas: [3, 5, 4]},
]

let boletin = [{nombre: a.nombre, promedio: a.notas.avg()} for a in clase]
let aprobados = boletin.filter(a => a.promedio >= 6)

for a in sorted(boletin, key: a => -a.promedio) {
  print("{a.nombre:<6}{a.promedio:>5.1f}  {"#" * round(a.promedio)}")
}
print("Aprobados:", aprobados.map(a => a.nombre).join(", "))
print("Promedio de la clase: {boletin.map(a => a.promedio).avg():.2f}")
```

```out
Ana     9.2  #########
Caio    7.5  ########
Beto    5.2  #####
Duda    4.0  ####
Aprobados: Ana, Caio
Promedio de la clase: 6.46
```

## Ejercicios

**1.** Dada una lista de temperaturas en Celsius, haz una en Fahrenheit solo con las superiores a 25 °C.

<details><summary>Ver la respuesta</summary>

```velo
let temperaturas = [18, 27, 31, 22, 26]
print([c * 9 / 5 + 32 for c in temperaturas if c > 25])
```

```out
[80.6, 87.8, 78.8]
```

</details>

**2.** Haz una función que devuelva las palabras de una frase con más de 4 letras, en orden alfabético y sin repetir.

<details><summary>Ver la respuesta</summary>

```velo
fn palabras_largas(frase) = sorted(frase.lower().words().filter(p => p.len() > 4).unique())
print(palabras_largas("Quien canta sus males espanta y quien canta reza dos veces"))
```

```out
["canta", "espanta", "males", "quien", "veces"]
```

</details>

**3.** Una matriz identidad tiene 1 en la diagonal y 0 en el resto. Crea una de 4 por 4 en una línea.

<details><summary>Ver la respuesta</summary>

```velo
for fila in [[i == j ? 1 : 0 for j in 0..4] for i in 0..4] { print(fila) }
```

```out
[1, 0, 0, 0]
[0, 1, 0, 0]
[0, 0, 1, 0]
[0, 0, 0, 1]
```

</details>

**4.** Sin usar `map`, escribe tu propia función `mapear(xs, f)`. Después `filtrar` y `reducir`.

<details><summary>Ver la respuesta</summary>

```velo
fn mapear(xs, f) = [f(x) for x in xs]
fn filtrar(xs, f) = [x for x in xs if f(x)]
fn reducir(xs, f, inicio) {
  var resultado = inicio
  for x in xs { resultado = f(resultado, x) }
  return resultado
}
let xs = [1, 2, 3, 4]
print(mapear(xs, x => x * 10), filtrar(xs, x => x > 2), reducir(xs, (a, b) => a + b, 0))
```

```out
[10, 20, 30, 40] [3, 4] 10
```

Escribir de nuevo lo que ya existe es un gran ejercicio: les quita la magia a las herramientas.

</details>

## Resumen

- `map` transforma, `filter` elige, `reduce` junta.
- Una comprensión hace las dos primeras en una línea: `[expresión for x in xs if prueba]`.
- `zip`, `chunk`, `flatten` y `group_by` resuelven arreglos comunes.
