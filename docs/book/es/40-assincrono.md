# Esperar sin detenerse

Hacer café y tostadas al mismo tiempo no exige dos personas. Enciendes la cafetera, pones el pan, y **mientras esperas** haces otra cosa. Los programas que hablan con internet, con discos o con relojes pasan casi todo el tiempo esperando. La programación **asíncrona** es el arte de aprovechar esa espera.

## async y await

Una función `async` puede esperar sin trabar el resto del programa. `await` marca el punto de espera:

```velo
async fn tostadas() {
  print("pan en la tostadora")
  await sleep(0.3)
  print("tostadas listas")
  return "tostadas"
}
async fn cafe() {
  print("cafetera encendida")
  await sleep(0.2)
  print("café listo")
  return "café"
}

print("--- uno a la vez")
await tostadas()
await cafe()

print("--- al mismo tiempo")
let mesa = await Promise.all([tostadas(), cafe()])
print(mesa)
```

```out
--- uno a la vez
pan en la tostadora
tostadas listas
cafetera encendida
café listo
--- al mismo tiempo
pan en la tostadora
cafetera encendida
café listo
tostadas listas
["tostadas", "café"]
```

En la segunda parte, la cafetera se encendió antes de que las tostadas estuvieran listas. El tiempo total fue el de la tarea más larga, y no la suma.

Llamar a una función `async` sin `await` devuelve una **promesa**: algo que tendrá un valor en el futuro. `await` espera a que la promesa se cumpla.

```velo live
use time
async fn tarea(n) { await sleep(0.2); return n * n }

let a = time.perf()
for n in 1..=4 { await tarea(n) }
let b = time.perf()
let juntas = await Promise.all([tarea(n) for n in 1..=4])
let c = time.perf()
print("en fila: {b - a:.0f} ms, juntas: {c - b:.0f} ms", juntas)
```

## No es paralelo

Atención: hay **una sola** persona en la cocina. Mientras una tarea espera, otra avanza, pero dos nunca calculan en el mismo instante. Eso ayuda en las esperas y no ayuda en las cuentas pesadas. Para usar varios núcleos del procesador, mira el capítulo 48.

## Cuando sale mal

Los errores de las tareas asíncronas aparecen en el `await`, y `try` funciona como siempre:

```velo
use async
async fn inestable(id) {
  await sleep(0.01)
  if id == 2 { throw Error("servidor {id} fuera de servicio") }
  return "respuesta {id}"
}

try {
  print(await Promise.all([inestable(1), inestable(2), inestable(3)]))
} catch e { print("Falló:", e.message) }

# uno por uno, cada uno con su resultado
async fn seguro(id) { try { return await inestable(id) } catch e { return nil } }
print(await Promise.all([seguro(1), seguro(2), seguro(3)]))
```

```out
Falló: servidor 2 fuera de servicio
["respuesta 1", nil, "respuesta 3"]
```

`Promise.all` se rinde si una falla. A veces es lo que se quiere. A veces no, y entonces cada tarea se ocupa de su propio error.

## Tres herramientas para el mundo real

Los servicios se traban, se caen y vuelven. Un programa serio cuenta con eso:

```velo
use async

# 1. no esperar para siempre
async fn lenta() { await sleep(2); return "por fin" }
try { print(await async.timeout(lenta(), 0.1)) } catch e { print("Me cansé de esperar") }

# 2. intentar de nuevo
var intentos = 0
async fn terca() {
  intentos += 1
  if intentos < 3 { throw Error("todavía no") }
  return "salió bien en el intento {intentos}"
}
print(await async.retry(fn() => terca(), 5, 0.01))

# 3. quedarse con la primera que responda
async fn servidor(nombre, demora) { await sleep(demora); return nombre }
print(await async.any([servidor("lejos", 0.2), servidor("cerca", 0.03)]))
```

```out
Me cansé de esperar
salió bien en el intento 3
cerca
```

Al intentar de nuevo, espera cada vez más entre los intentos. Si mil programas insisten sin parar con un servidor que acaba de volver, lo tumban otra vez.

### Limitar cuántas a la vez

Descargar mil archivos al mismo tiempo irrita a cualquier servidor. Un grupo de trabajadores que comparte una cola lo resuelve:

```velo
async fn con_limite(tareas, limite) {
  var resultados = [nil] * len(tareas)
  var proxima = 0
  var activas = 0
  var pico = 0
  async fn trabajador() {
    while proxima < len(tareas) {
      let i = proxima
      proxima += 1
      activas += 1
      pico = max(pico, activas)
      resultados[i] = await tareas[i]()
      activas -= 1
    }
  }
  await Promise.all([trabajador() for _ in 0..limite])
  print("como máximo {pico} al mismo tiempo")
  return resultados
}
let tareas = list(1..=10).map(n => async fn() { await sleep(0.01); return n * 10 })
print(await con_limite(tareas, 3))
```

```out
como máximo 3 al mismo tiempo
[10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
```

## Una trampa: la carrera

Entre un `await` y la línea siguiente, otra tarea puede haberlo cambiado todo:

```velo
var saldo = 100
async fn retirar_mal(quien, valor) {
  if saldo >= valor {
    await sleep(0.01)          # consulta el banco... y mientras tanto...
    saldo -= valor
    print("{quien} retiró {valor}, saldo {saldo}")
  }
}
await Promise.all([retirar_mal("Ana", 80), retirar_mal("Beto", 80)])
```

```out
Ana retiró 80, saldo 20
Beto retiró 80, saldo -60
```

Los dos comprobaron el saldo antes de que alguien retirara. Eso se llama **condición de carrera**, y ya le costó dinero de verdad a mucha gente. La regla: no dejes un `await` entre la **comprobación** y el **cambio**.

```velo
var saldo = 100
async fn retirar(quien, valor) {
  if saldo < valor { print("{quien}: saldo insuficiente"); return }
  saldo -= valor                # comprueba y cambia sin esperar en medio
  await sleep(0.01)
  print("{quien} retiró {valor}")
}
await Promise.all([retirar("Ana", 80), retirar("Beto", 80)])
print("saldo", saldo)
```

```out
Beto: saldo insuficiente
Ana retiró 80
saldo 20
```

## Relojes

```velo
use time
var tics = 0
let reloj = time.every(0.2, fn() {
  tics += 1
  print("tic", tics)
  if tics == 3 { reloj.stop() }
})
while tics < 3 { await sleep(0.1) }
print("el reloj se detuvo")
```

```out
tic 1
tic 2
tic 3
el reloj se detuvo
```

## Ejercicios

**1.** Haz una cuenta atrás de 3 a 0, con medio segundo entre los números.

<details><summary>Ver la respuesta</summary>

```velo
for n in 3..=0 step -1 {
  print(n > 0 ? n : "¡Ya!")
  if n > 0 { await sleep(0.5) }
}
```

```out
3
2
1
¡Ya!
```

</details>

**2.** Escribe `esperar_hasta(condicion, segundos)`, que comprueba la condición cada cierto tiempo y falla si tarda demasiado.

<details><summary>Ver la respuesta</summary>

```velo
async fn esperar_hasta(condicion, segundos) {
  for _ in 0..int(segundos / 0.02) {
    if condicion() { return true }
    await sleep(0.02)
  }
  throw Error("tardó demasiado")
}
var listo = false
async fn preparar() { await sleep(0.1); listo = true }
preparar()
print(await esperar_hasta(fn() => listo, 1))
try { await esperar_hasta(fn() => false, 0.1) } catch e { print(e.message) }
```

```out
true
tardó demasiado
```

</details>

**3.** En el ejemplo del café, la mesa solo queda lista cuando todo termina. Muestra cada cosa en cuanto salga.

<details><summary>Ver la respuesta</summary>

Dale un paso más a cada tarea, antes de juntarlas:

```velo
async fn preparar(nombre, demora) { await sleep(demora); print("servido:", nombre) }
await Promise.all([preparar("huevos", 0.09), preparar("café", 0.03), preparar("tostadas", 0.06)])
print("buen provecho")
```

```out
servido: café
servido: tostadas
servido: huevos
buen provecho
```

</details>

## Resumen

- `async` permite esperar, `await` espera. `Promise.all` espera varias juntas.
- Ayuda en las esperas, no en las cuentas.
- Cuenta con los fallos: plazo, nuevos intentos, límite.
- Nada de `await` entre comprobar y cambiar.
