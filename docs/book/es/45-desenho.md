# Dibujo y animación

Un dibujo animado es una mentira amable: imágenes quietas, cambiadas tan deprisa que el ojo ve movimiento. En este capítulo vas a contar esa mentira con un poco de geometría.

## La hoja

El **canvas** es una hoja de puntos. La esquina de arriba, a la izquierda, es (0, 0). La x crece hacia la derecha, y la y crece **hacia abajo**.

```velo app
use ui

ui.app("Casa", fn() => ui.canvas(fn(c) {
  c.clear("#bfe3ff")                                   # cielo
  c.circle(330, 60, 30, "#ffd84d")                     # sol
  c.rect(0, 220, 400, 80, "#7ccf6b")                   # pasto
  c.rect(130, 130, 130, 100, "#f4e3c8")                # pared
  c.polygon([[115, 130], [195, 70], [275, 130]], "#b5533c")  # techo
  c.rect(180, 170, 30, 60, "#7a4a2b")                  # puerta
  c.text("hogar, dulce hogar", 135, 280, "#24401c")
}, width: 400, height: 300))
```

El orden importa: lo que viene después queda encima, como en un collage.

## Dibujos con bucles

```velo app
use ui
use math

ui.app("Mandala", fn() => ui.canvas(fn(c) {
  c.clear("#12121a")
  let colores = ["#7c5cff", "#4cc9f0", "#f72585", "#ffd166"]
  for i in 0..180 {
    let angulo = i * 137.5 * pi / 180
    let radio = 10.5 * sqrt(i)
    c.circle(200 + radio * math.cos(angulo), 200 + radio * math.sin(angulo), 2 + i / 40, colores[i % 4])
  }
}, width: 400, height: 400))
```

Dos líneas de matemáticas hacen casi todo el trabajo en la computación gráfica: un punto a una distancia `radio` del centro, en la dirección `angulo`, está en `(radio * cos(angulo), radio * sin(angulo))`.

El ángulo de 137,5 grados es el de las semillas del girasol. Cámbialo por 137 o 140 y mira cómo la naturaleza pierde el encanto.

## Movimiento

Para animar, guarda la posición, cámbiala un poco en cada cuadro y dibuja de nuevo:

```velo app
use ui

var pelota = {x: 60.0, y: 60.0, vx: 170.0, vy: 0.0}
let R = 18
let cuadro = ui.state(0)

fn paso(dt) {
  pelota.vy += 600 * dt                                 # la gravedad cambia la velocidad
  pelota.x += pelota.vx * dt                            # la velocidad cambia la posición
  pelota.y += pelota.vy * dt
  if pelota.y > 280 - R { pelota.y = 280 - R; pelota.vy = -pelota.vy * 0.85 }     # rebota y pierde fuerza
  if pelota.x > 400 - R or pelota.x < R { pelota.vx = -pelota.vx; pelota.x = clamp(pelota.x, R, 400 - R) }
}

ui.app("Pelota", fn() {
  cuadro.value
  return ui.canvas(fn(c) {
    c.clear("#12121a")
    c.rect(0, 280, 400, 20, "#2a2a3a")
    c.circle(pelota.x, pelota.y, R, "#ff6b6b")
  }, width: 400, height: 300)
})
ui.every(1 / 60, fn() { paso(1 / 60); cuadro.value += 1 })
```

Dos líneas simulan la física: la **aceleración cambia la velocidad, y la velocidad cambia la posición**. Así es en los simuladores de vuelo, en las películas y en los juegos.

`dt` es el tiempo que pasó desde el último cuadro. Multiplicar por él hace que la pelota se mueva igual en computadoras rápidas y lentas.

## Muchas al mismo tiempo

Una partícula es aburrida. Trescientas son un fuego artificial:

```velo app
use ui
use math
use random

var chispas = []
let cuadro = ui.state(0)
let colores = ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0", "#c77dff"]

fn estallar(x, y) {
  let color = random.choice(colores)
  for _ in 0..70 {
    let a = random.float(0, 2 * pi)
    let v = random.float(20, 170)
    chispas.append({x, y, vx: v * math.cos(a), vy: v * math.sin(a), vida: 1.0, color})
  }
}

fn paso(dt) {
  if random.bool(0.02) or len(chispas) == 0 { estallar(random.float(60, 340), random.float(50, 160)) }
  for f in chispas {
    f.x += f.vx * dt
    f.y += f.vy * dt
    f.vy += 90 * dt
    f.vida -= dt * 0.7
  }
  chispas = chispas.filter(f => f.vida > 0)
}

ui.app("Fuegos", fn() {
  cuadro.value
  return ui.canvas(fn(c) {
    c.clear("#0b0b14")
    for f in chispas { c.circle(f.x, f.y, 3 * f.vida, f.color) }
  }, width: 400, height: 300)
})
ui.every(1 / 60, fn() { paso(1 / 60); cuadro.value += 1 })
```

Las que se apagan salen de la lista. Si no salieran, el programa sería cada vez más lento, sin ningún aviso. Eso es una **fuga de memoria**, y el capítulo 49 habla de ella.

## Suavizar

Los movimientos reales no empiezan ni paran de golpe. Un truco de una línea: en cada cuadro, avanza una **fracción** de lo que falta.

```velo app
use ui
let destino = ui.state(60)
var x = 60.0
let cuadro = ui.state(0)

ui.app("Suave", fn() {
  cuadro.value
  return ui.column([
    ui.canvas(fn(c) {
      c.clear("#12121a")
      c.circle(destino.value, 50, 5, "#555566")
      c.circle(x, 50, 16, "#7c5cff")
    }, width: 400, height: 100),
    ui.row([ui.button("Izquierda", fn() { destino.value = 60 }), ui.button("Medio", fn() { destino.value = 200 }), ui.button("Derecha", fn() { destino.value = 340 })]),
  ])
})
ui.every(1 / 60, fn() { x += (destino.value - x) * 0.12; cuadro.value += 1 })
```

Lejos, va deprisa. Cerca, se va deteniendo. Cambia 0.12 por 0.02 y por 0.5 y siente la diferencia.

## Una dimensión más

El módulo `g3d` hace escenas en tres dimensiones, con cámara y luces. Arrastra con el ratón o el dedo:

```velo app
use ui
use g3d

let escena = g3d.scene(background: "#10121c")
escena.add(g3d.light("ambient", intensity: 0.4))
escena.add(g3d.light("directional", direction: [-1, -2, -1]))
let cubo = g3d.box(1.2, 1.2, 1.2, color: "#7c5cff")
let suelo = g3d.plane(8, 8, color: "#39405e")
suelo.position.y = -1
escena.add(cubo)
escena.add(suelo)
let camara = g3d.camera(position: [2.5, 2, 3.5], target: [0, 0, 0])
let vista = g3d.view(escena, camara, width: 400, height: 300, controls: true)
vista.loop(fn(dt) { cubo.rotation.y += dt })

ui.app("Cubo", fn() => ui.element(vista))
```

La [guía de 3D](../3d.html) va bastante más lejos.

## Ejercicios

**1.** Haz un reloj de agujas que muestre la hora correcta.

<details><summary>Ver la respuesta</summary>

```velo app
use ui
use math
use date
let cuadro = ui.state(0)
fn aguja(c, vuelta, largo, color) {
  let a = vuelta * 2 * pi - pi / 2
  c.line(150, 150, 150 + largo * math.cos(a), 150 + largo * math.sin(a), color)
}
ui.app("Reloj", fn() {
  cuadro.value
  return ui.canvas(fn(c) {
    c.clear("#12121a")
    for h in 0..12 { let a = h * pi / 6; c.circle(150 + 125 * math.cos(a), 150 + 125 * math.sin(a), h % 3 == 0 ? 5 : 2, "#888899") }
    let ahora = date.now()
    let m = date.minute(ahora)
    aguja(c, (date.hour(ahora) % 12 + m / 60) / 12, 65, "#ffffff")
    aguja(c, m / 60, 100, "#4cc9f0")
    aguja(c, floor(date.timestamp(ahora) / 1000) % 60 / 60, 110, "#ff6b6b")
  }, width: 300, height: 300)
})
ui.every(1, fn() { cuadro.value += 1 })
```

El `- pi / 2` hace que el cero quede arriba, y no a la derecha.

</details>

**2.** Dibuja un árbol con recursión: cada rama tiene dos ramas menores.

<details><summary>Ver la respuesta</summary>

```velo app
use ui
use math
fn rama(c, x, y, angulo, largo) {
  if largo < 5 { c.circle(x, y, 2.5, "#7ccf6b"); return }
  let x2 = x + largo * math.cos(angulo)
  let y2 = y + largo * math.sin(angulo)
  c.line(x, y, x2, y2, "#b08968")
  rama(c, x2, y2, angulo - 0.45, largo * 0.74)
  rama(c, x2, y2, angulo + 0.38, largo * 0.74)
}
ui.app("Árbol", fn() => ui.canvas(fn(c) { c.clear("#12121a"); rama(c, 200, 340, -pi / 2, 85) }, width: 400, height: 350))
```

</details>

**3.** En la pelota que rebota, pon diez pelotas con colores y velocidades al azar.

<details><summary>Pista</summary>

Cambia `pelota` por una lista `pelotas`, haz que `paso` y el dibujo recorran la lista, y crea las pelotas con una comprensión. Casi nada más cambia.

</details>

## Resumen

- La hoja tiene el (0, 0) arriba, a la izquierda, y la y crece hacia abajo.
- El seno y el coseno colocan puntos en círculos.
- Animación: cambia un poco, dibuja todo, repite. La aceleración cambia la velocidad, que cambia la posición.
- Quita de la lista lo que ya no aparece.
