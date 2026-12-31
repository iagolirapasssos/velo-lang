# Proyecto: un juego completo

Vamos a hacer un juego de principio a fin: **Lluvia de Estrellas**. Controlas una cesta, atrapas estrellas, huyes de las piedras, y todo va cada vez más rápido. El proyecto usa casi todo lo que aprendiste: clases, listas, tiempo, dibujo y estados.

## El bucle del juego

Todo juego, del más simple al más caro, es un bucle que repite tres pasos decenas de veces por segundo:

1. **Leer** lo que hizo el jugador.
2. **Actualizar** el mundo.
3. **Dibujar** todo de nuevo.

La biblioteca `vellogame` se ocupa del reloj, las teclas y la pantalla. Empieza con algo que se mueve:

```velo app
use vellogame

vellogame.init()
let pantalla = vellogame.display.set_mode([420, 320])
var x = 200.0

await vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() { if e.kind == vellogame.QUIT { return false } }

  if vellogame.key.is_down(vellogame.K_LEFT) { x -= 260 * dt }
  if vellogame.key.is_down(vellogame.K_RIGHT) { x += 260 * dt }
  x = clamp(x, 0, 380)

  pantalla.fill([18, 18, 26])
  vellogame.draw.rect(pantalla, [124, 92, 255], vellogame.Rect(int(x), 280, 40, 16), 0, 6)
  return true
})
```

Pulsa sobre el juego y usa las flechas. Acuérdate de multiplicar por `dt`, el tiempo del cuadro.

## El núcleo, separado de la pantalla

Un consejo que vale para juegos grandes: escribe las **reglas** sin ningún dibujo. Así se pueden probar:

```velo
class Cosa {
  x = 0.0
  y = 0.0
  velocidad = 100.0
  tipo = "estrella"
}

class Partida {
  ancho = 420
  alto = 320
  cesta = 190.0
  cosas = []
  puntos = 0
  vidas = 3
  tiempo = 0.0

  get termino() = self.vidas <= 0
  get nivel() = 1 + int(self.tiempo // 10)

  fn mover(direccion, dt) { self.cesta = clamp(self.cesta + direccion * 280 * dt, 0, self.ancho - 60) }

  fn atrapo(c) = c.y >= self.alto - 34 and c.y <= self.alto - 10 and c.x >= self.cesta - 8 and c.x <= self.cesta + 68

  fn paso(dt) {
    self.tiempo += dt
    var quedan = []
    for c in self.cosas {
      c.y += c.velocidad * dt
      if self.atrapo(c) {
        if c.tipo == "estrella" { self.puntos += 10 } else { self.vidas -= 1 }
      } else if c.y < self.alto { quedan.append(c) }
    }
    self.cosas = quedan
  }
}

use test
test.run("atrapar una estrella da puntos", fn() {
  let p = Partida()
  p.cosas = [Cosa(200, 280, 100)]
  for _ in 0..30 { p.paso(1 / 60) }
  test.equal([p.puntos, p.vidas, len(p.cosas)], [10, 3, 0])
})
test.run("tres piedras terminan el juego", fn() {
  let p = Partida()
  p.cosas = [Cosa(200, 290, 10, "piedra") for _ in 0..3]
  p.paso(1 / 60)
  test.ok(p.termino)
})
test.run("la cesta no sale de la pantalla", fn() {
  let p = Partida()
  for _ in 0..200 { p.mover(-1, 1 / 60) }
  test.equal(p.cesta, 0)
})
test.summary()
```

```out
  PASS atrapar una estrella da puntos
  PASS tres piedras terminan el juego
  PASS la cesta no sale de la pantalla

3 passed, 0 failed
```

Probamos el juego sin abrir ninguna ventana.

## El juego entero

```velo app
use vellogame
use random
use math
use storage

let L = 420
let A = 320

class Cosa { x = 0.0; y = 0.0; velocidad = 100.0; tipo = "estrella" }

class Partida {
  cesta = 180.0
  cosas = []
  brillos = []
  puntos = 0
  vidas = 3
  tiempo = 0.0
  temblor = 0.0
  proxima = 0.0

  get termino() = self.vidas <= 0
  get nivel() = 1 + int(self.tiempo // 10)

  fn mover(direccion, dt) { self.cesta = clamp(self.cesta + direccion * 300 * dt, 0, L - 60) }
  fn atrapo(c) = c.y >= A - 34 and c.y <= A - 10 and c.x >= self.cesta - 8 and c.x <= self.cesta + 68

  fn paso(dt) {
    self.tiempo += dt
    self.temblor = max(0, self.temblor - dt)
    self.proxima -= dt
    if self.proxima <= 0 {
      let piedra = random.bool(min(0.5, 0.15 + self.nivel * 0.05))
      self.cosas.append(Cosa(random.float(15, L - 15), -12.0, random.float(90, 130) + self.nivel * 18, piedra ? "piedra" : "estrella"))
      self.proxima = max(0.22, 0.9 - self.nivel * 0.07)
    }
    var quedan = []
    for c in self.cosas {
      c.y += c.velocidad * dt
      if self.atrapo(c) {
        if c.tipo == "estrella" {
          self.puntos += 10
          for _ in 0..8 { self.brillos.append({x: c.x, y: c.y, vx: random.float(-90, 90), vy: random.float(-160, -30), vida: 0.6}) }
        } else { self.vidas -= 1; self.temblor = 0.3 }
      } else if c.y < A + 12 { quedan.append(c) }
    }
    self.cosas = quedan
    for b in self.brillos { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 400 * dt; b.vida -= dt }
    self.brillos = self.brillos.filter(b => b.vida > 0)
  }
}

fn estrella(pantalla, x, y, radio, giro, color) {
  let puntas = [[x + (i % 2 == 0 ? radio : radio * 0.45) * math.cos(giro + i * pi / 5), y + (i % 2 == 0 ? radio : radio * 0.45) * math.sin(giro + i * pi / 5)] for i in 0..10]
  vellogame.draw.polygon(pantalla, color, puntas)
}

vellogame.init()
let pantalla = vellogame.display.set_mode([L, A])
vellogame.display.set_caption("Lluvia de Estrellas")
let letra = vellogame.font.SysFont("monospace", 16)
let grande = vellogame.font.SysFont("monospace", 34)
var partida = Partida()
var fase = "inicio"          # inicio, jugando o fin
var record = storage.get("libro_estrellas") ?? 0

fn escribir(texto, y, fuente, color = [235, 240, 250]) {
  pantalla.blit(fuente.render(texto, true, color), [(L - fuente.size(texto)[0]) / 2, y])
}

await vellogame.run_loop(fn(dt) {
  for e in vellogame.event.get() {
    if e.kind == vellogame.QUIT { return false }
    let empezar = e.kind == vellogame.MOUSEBUTTONDOWN or (e.kind == vellogame.KEYDOWN and e.get("key") == vellogame.K_SPACE)
    if empezar and fase != "jugando" { partida = Partida(); fase = "jugando" }
  }

  if fase == "jugando" {
    if vellogame.key.is_down(vellogame.K_LEFT) { partida.mover(-1, dt) }
    if vellogame.key.is_down(vellogame.K_RIGHT) { partida.mover(1, dt) }
    if vellogame.mouse.get_pressed()[0] {
      let destino = vellogame.mouse.get_pos()[0] - 30
      if abs(destino - partida.cesta) > 6 { partida.mover(sign(destino - partida.cesta), dt) }
    }
    partida.paso(dt)
    if partida.termino {
      fase = "fin"
      if partida.puntos > record { record = partida.puntos; storage.set("libro_estrellas", record) }
    }
  }

  pantalla.fill([14, 16, 28])
  let dx = partida.temblor > 0 ? random.float(-4, 4) : 0
  for c in partida.cosas {
    if c.tipo == "estrella" { estrella(pantalla, c.x + dx, c.y, 11, partida.tiempo * 2 + c.x, [255, 214, 80]) }
    else { vellogame.draw.circle(pantalla, [130, 130, 150], [c.x + dx, c.y], 10) }
  }
  for b in partida.brillos { vellogame.draw.circle(pantalla, [255, 236, 160], [b.x, b.y], max(1, b.vida * 5)) }
  vellogame.draw.rect(pantalla, [124, 92, 255], vellogame.Rect(int(partida.cesta + dx), A - 26, 60, 16), 0, 8)
  pantalla.blit(letra.render("{partida.puntos} puntos   nivel {partida.nivel}   vidas {partida.vidas}", true, [235, 240, 250]), [12, 10])

  if fase == "inicio" {
    escribir("Lluvia de Estrellas", 100, grande, [255, 214, 80])
    escribir("Flechas o dedo para mover.", 155, letra)
    escribir("Huye de las piedras.", 178, letra)
    escribir("Pulsa o presiona espacio", 215, letra)
  }
  if fase == "fin" {
    escribir("{partida.puntos} puntos", 100, grande, [255, 214, 80])
    escribir("Récord: {record}", 155, letra)
    escribir("Pulsa o presiona espacio", 185, letra)
  }
  return true
})
```

Juega algunas partidas antes de continuar. Te lo mereces.

## ¿Por qué esto es divertido?

Quita los brillos, el temblor y el giro de las estrellas. Las reglas son las mismas, y el juego pierde la gracia. Esos detalles que le **responden** al jugador hasta tienen nombre entre quienes hacen juegos: *juice*, jugo. Una lista para cualquier juego tuyo:

- Toda acción tiene una respuesta visible, de preferencia también sonora.
- La dificultad sube despacio: demasiado fácil aburre, demasiado difícil frustra.
- Perder enseña algo, y volver a empezar lleva un segundo.
- El objetivo cabe en una frase.

Los números de este juego (velocidad 300, vidas 3, intervalo 0,9) no salieron de ninguna cuenta. Salieron de jugar, cambiar y volver a jugar.

## Ve más allá

1. Una estrella roja rara que vale 50 y cae más deprisa.
2. Un corazón que devuelve una vida.
3. Sonidos, con `vellogame.Sound`.
4. La cesta se encoge en cada nivel.
5. Lleva el juego al celular o conviértelo en un ejecutable. El capítulo 54 muestra cómo.

<details><summary>Pista para el 1</summary>

El campo `tipo` ya existe. Sortea `"rubi"` en `paso`, trata los puntos en `atrapo` con un `match`, y elige el color en el dibujo. Tres lugares, una línea en cada uno.

</details>

## Lo que aprendiste a hacer

- El bucle leer, actualizar, dibujar.
- Reglas separadas del dibujo, con pruebas.
- Las fases del juego como una máquina de estados.
- Ajustar por el uso, y no solo por la lógica.

Fin de la Parte 7. La última parte abre el capó: cómo los programas se ejecutan deprisa, con seguridad, aprenden con ejemplos y se convierten en lenguajes.
