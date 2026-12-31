# Paralelismo: varios núcleos

El capítulo 40 enseñó a aprovechar las **esperas**. Este trata de las **cuentas**. Tu computadora tiene varios procesadores, los núcleos, y un programa común usa uno solo. Ocho cocineros, y siete mirando.

Los ejemplos con `parallel` se ejecutan en tu computadora, con `velo run`.

## Cuánto se puede ganar

Antes que nada, la cuenta que enfría los ánimos. Si el 10% del trabajo no se puede dividir, ni mil núcleos hacen el programa más de 10 veces más rápido. Es la **ley de Amdahl**:

```velo
fn ganancia(parte_paralela, nucleos) = 1 / ((1 - parte_paralela) + parte_paralela / nucleos)
print("{"núcleos":>8}{"50%":>8}{"90%":>8}{"99%":>8}")
for n in [1, 2, 4, 8, 64, 1000] {
  print("{n:>8}{ganancia(0.5, n):>8.1f}{ganancia(0.9, n):>8.1f}{ganancia(0.99, n):>8.1f}")
}
```

```out
 núcleos     50%     90%     99%
       1     1.0     1.0     1.0
       2     1.3     1.8     2.0
       4     1.6     3.1     3.9
       8     1.8     4.7     7.5
      64     2.0     8.8    39.3
    1000     2.0     9.9    91.0
```

Por lo tanto: primero el algoritmo (capítulo 29), después el código (capítulo 49), y solo entonces los núcleos.

## Dividir una lista

`parallel.map` funciona como `map`, con cada elemento yendo a un núcleo libre:

```velo term
use parallel

fn pesada(n) {
  var primos = 0
  for k in 2..n {
    var d = 2
    while d * d <= k and k % d != 0 { d += 1 }
    if d * d > k { primos += 1 }
  }
  return primos
}

print(await parallel.map(pesada, [1000, 5000, 10000, 20000]))
```

```out
[168, 669, 1229, 2262]
```

El resultado llega en el orden de la entrada, aunque los elementos terminen fuera de orden.

## Dividir un intervalo

```velo term
use parallel

let partes = await parallel.ranges(1, 1_000_001, fn(inicio, fin) {
  var suma = 0
  for i in inicio..fin { suma += i }
  return suma
})
print(sum(partes))
```

```out
500000500000
```

Cada núcleo recibe un pedazo, y al final juntamos las respuestas. **Dividir, calcular, juntar**: ese trío está detrás de los sistemas que procesan internet entera.

## La regla: nada se comparte

Cada trabajador vive en su propio mundo. La función que mandas **no ve** las variables de fuera. Lo que necesita va por los parámetros:

```velo term
use parallel
let factor = 10
let r = await parallel.ranges(0, 4, fn(a, b, factor) => [i * factor for i in a..b], factor)
print(r.flatten())
```

```out
[0, 10, 20, 30]
```

Parece una molestia y es una bendición. Si dos trabajadores no comparten nada, ninguno estorba al otro.

## Cuando hace falta compartir

A veces los datos son demasiado grandes para copiarlos. `parallel.ints` y `parallel.floats` crean bloques que todos ven. Y el peligro vuelve:

```velo term
use parallel
let c = parallel.ints(1)
await parallel.ranges(0, 10000, fn(a, b, c) {
  for _ in a..b { parallel.add(c, 0, 1) }
  return nil
}, c)
print(parallel.load(c, 0))
```

```out
10000
```

¿Por qué `parallel.add`, y no `c[0] += 1`? Porque sumar son tres pasos: leer, sumar y guardar. Si dos trabajadores leen 7 al mismo tiempo, los dos guardan 8, y una cuenta se pierde. `parallel.add` hace los tres de una vez, sin que nadie se meta en medio. Las operaciones así se llaman **atómicas**.

Veamos el accidente en cámara lenta, simulando dos trabajadores:

```velo
var c = 0
let pasos = [["A", "lee"], ["B", "lee"], ["A", "guarda"], ["B", "guarda"]]
var visto = {}
for [quien, accion] in pasos {
  if accion == "lee" { visto[quien] = c } else { c = visto[quien] + 1 }
  print("{quien} {accion:<6} contador = {c}")
}
print("dos sumas, resultado", c)
```

```out
A lee    contador = 0
B lee    contador = 0
A guarda contador = 1
B guarda contador = 1
dos sumas, resultado 1
```

Lo peor de esos defectos es que **casi nunca** ocurren. El programa pasa todas las pruebas y falla una vez al mes, en el peor día posible.

## Bloqueo mutuo

Otro clásico: Ana toma el tenedor y espera el cuchillo. Beto toma el cuchillo y espera el tenedor. Los dos esperan para siempre. Eso es un **deadlock**. La cura más simple: todos toman las cosas **en el mismo orden**.

## Cuándo vale la pena

| Situación | Usa |
|---|---|
| esperar por red, disco, reloj | `async` (capítulo 40) |
| muchas cuentas independientes y largas | `parallel.map` o `ranges` |
| cuentas pequeñas | nada: mandar el trabajo cuesta más que hacerlo |
| la pantalla se traba durante una cuenta | lleva la cuenta a un trabajador |

Mide siempre, con y sin:

```velo term live
use parallel
use time
fn cuenta(n) { var s = 0; for i in 0..n { s += i % 7 }; return s }
let entrada = [30_000_000] * 8
let uno = time.measure(fn() => entrada.map(cuenta)).ms
let inicio = time.perf()
await parallel.map(cuenta, entrada)
print("{parallel.cpus()} núcleos: {uno:.0f} ms en uno, {time.perf() - inicio:.0f} ms en todos")
```

## Ejercicios

**1.** Un programa tarda 60 segundos, y 45 de ellos se pueden dividir. ¿Cuánto tarda con 4 núcleos? ¿Y con infinitos?

<details><summary>Ver la respuesta</summary>

```velo
for n in [4, inf] { print(15 + 45 / n) }
```

```out
26.25
15
```

Con 4, baja a 26 segundos. Y nunca queda por debajo de 15.

</details>

**2.** Estima π con puntos al azar, dividiendo el trabajo. ¿Qué recibe cada trabajador y qué devuelve?

<details><summary>Ver la respuesta</summary>

Cada uno recibe cuántos puntos sortear y devuelve cuántos cayeron en el círculo. Solo al final se divide.

```velo term
use parallel
let n = 2_000_000
let dentro = sum(await parallel.ranges(0, n, fn(a, b) {
  var d = 0
  for _ in a..b { if rand() ** 2 + rand() ** 2 <= 1 { d += 1 } }
  return d
}))
print((4 * dentro / n).round(2))
```

```out
3.14
```

</details>

**3.** ¿Por qué se puede dividir la suma de los números de una lista, y no el cálculo de Fibonacci uno por uno?

<details><summary>Ver la respuesta</summary>

La suma de pedazos se puede juntar en cualquier orden. En Fibonacci, cada número necesita los anteriores: es una cadena, y no hay forma de empezar por el medio. Busca siempre la **dependencia** antes de paralelizar.

</details>

## Resumen

- La parte que no se divide manda en la ganancia.
- Manda todo por los parámetros y junta las respuestas al final.
- Compartir memoria exige operaciones atómicas.
- Mide: a veces un núcleo gana.
