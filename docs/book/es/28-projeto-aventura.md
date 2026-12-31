# Proyecto: un juego de aventura en texto

Antes de las tarjetas de video, los juegos estaban hechos de palabras. Leías dónde estabas, escribías lo que querías hacer e imaginabas el resto. Vamos a construir uno, usando clases, enums, mapas, patrones y pruebas.

## El plan

La persona anda por salas unidas entre sí, toma objetos, abre puertas cerradas con llave e intenta salir con el tesoro. Antes de programar, listamos las **cosas** del problema:

- una **sala** tiene nombre, descripción, salidas y objetos;
- un **juego** tiene el mapa de las salas, dónde está la persona, qué lleva y si terminó.

Una buena pregunta guía el proyecto: **¿qué son datos y qué es código?** El mapa del castillo son datos. Las reglas de andar y tomar son código. Si los separamos, crear otra aventura será solo cambiar los datos.

## El mundo como datos

```velo
class Sala {
  nombre: str
  descripcion: str
  salidas = {}       # dirección -> clave de la sala
  objetos = []
  cerrada = false
}

fn crear_mundo() = {
  porton: Sala("Portón", "Un portón de hierro cruje con el viento.", {norte: "patio"}),
  patio: Sala("Patio", "Hojas secas cubren el suelo.", {sur: "porton", este: "torre", oeste: "cocina"}, ["linterna"]),
  cocina: Sala("Cocina", "Ollas colgadas y un viejo olor a pan.", {este: "patio"}, ["llave", "manzana"]),
  torre: Sala("Torre", "Una escalera de caracol. En lo alto, algo brilla.", {oeste: "patio"}, ["tesoro"], true),
}

let mundo = crear_mundo()
for clave, sala in mundo { print("{clave:<8} {keys(sala.salidas).join(", ")}") }
```

```out
porton   norte
patio    sur, este, oeste
cocina   este
torre    oeste
```

`crear_mundo` es una función para que cada partida empiece con un mundo nuevo, y no con lo que desordenó la partida anterior.

## Probar el mapa

Los mapas escritos a mano tienen errores. Una salida que lleva a una sala inexistente solo la descubriría un jugador con mala suerte. Probamos los datos también:

```velo
use test
let salidas = {
  porton: {norte: "patio"},
  patio: {sur: "porton", este: "torre", oeste: "cocina"},
  cocina: {este: "patio"},
  torre: {oeste: "patio"},
}
let contrario = {norte: "sur", sur: "norte", este: "oeste", oeste: "este"}

test.run("toda salida lleva a una sala que existe", fn() {
  for sala, puertas in salidas { for direccion, destino in puertas { test.ok(destino in salidas, "{sala} -> {destino}") } }
})
test.run("se puede volver por donde se vino", fn() {
  for sala, puertas in salidas {
    for direccion, destino in puertas { test.equal(salidas[destino][contrario[direccion]], sala) }
  }
})
test.summary()
```

```out
  PASS toda salida lleva a una sala que existe
  PASS se puede volver por donde se vino

2 passed, 0 failed
```

## El juego completo

El método `ejecutar` recibe una línea y **devuelve** un texto. No lee ni muestra nada. Así, el mismo juego sirve para la terminal, para una página o para una prueba automática:

```velo in="mirar|norte|tomar linterna|este|oeste|tomar llave|inventario|este|este|tomar tesoro|oeste|sur"
class Sala {
  nombre: str
  descripcion: str
  salidas = {}
  objetos = []
  cerrada = false
}

fn crear_mundo() = {
  porton: Sala("Portón", "Un portón de hierro cruje con el viento.", {norte: "patio"}),
  patio: Sala("Patio", "Hojas secas cubren el suelo.", {sur: "porton", este: "torre", oeste: "cocina"}, ["linterna"]),
  cocina: Sala("Cocina", "Ollas colgadas y un viejo olor a pan.", {este: "patio"}, ["llave", "manzana"]),
  torre: Sala("Torre", "Una escalera de caracol. En lo alto, algo brilla.", {oeste: "patio"}, ["tesoro"], true),
}

enum Fase { Jugando, Gano, Abandono }

class Juego {
  mundo = nil
  donde = "porton"
  mochila = []
  pasos = 0
  fase = Fase.Jugando

  fn init() { self.mundo = crear_mundo() }

  get sala() = self.mundo[self.donde]

  fn mirar() {
    let s = self.sala
    var lineas = ["== {s.nombre} ==", s.descripcion]
    if s.objetos { lineas.append("Ves: {s.objetos.join(", ")}.") }
    lineas.append("Salidas: {keys(s.salidas).join(", ")}.")
    return lineas.join("\n")
  }

  fn andar(direccion) {
    let destino = self.sala.salidas[direccion]
    if destino == nil { return "No hay camino hacia el {direccion}." }
    let nueva = self.mundo[destino]
    var aviso = ""
    if nueva.cerrada {
      if "llave" not in self.mochila { return "La puerta está cerrada con llave." }
      nueva.cerrada = false
      aviso = "La llave gira con un chasquido.\n"
    }
    self.donde = destino
    self.pasos += 1
    if destino == "porton" and "tesoro" in self.mochila {
      self.fase = Fase.Gano
      return "¡Saliste con el tesoro en {self.pasos} pasos!"
    }
    return aviso + self.mirar()
  }

  fn tomar(objeto) {
    if objeto not in self.sala.objetos { return "Aquí no hay {objeto}." }
    self.sala.objetos.remove(objeto)
    self.mochila.append(objeto)
    return "Tomaste: {objeto}."
  }

  fn ejecutar(linea) = match linea.lower().words() {
    [] => "Di algo. Prueba: ayuda"
    [direccion] if direccion in ["norte", "sur", "este", "oeste"] => self.andar(direccion)
    ["andar", direccion] => self.andar(direccion)
    ["tomar", ...cosa] if cosa => self.tomar(cosa.join(" "))
    ["mirar"] => self.mirar()
    ["inventario"] => "Llevas: {self.mochila.join(", ") or "nada"}."
    ["salir"] => { self.fase = Fase.Abandono; "Hasta la próxima." }
    ["ayuda"] => "Comandos: norte, sur, este, oeste, tomar <objeto>, mirar, inventario, salir"
    _ => "No entendí \"{linea}\"."
  }
}

let juego = Juego()
print("EL CASTILLO OLVIDADO\nEncuentra el tesoro y vuelve al portón.\n")
print(juego.mirar())
while juego.fase == Fase.Jugando {
  print(juego.ejecutar(input("\n> ")))
}
```

```out
EL CASTILLO OLVIDADO
Encuentra el tesoro y vuelve al portón.

== Portón ==
Un portón de hierro cruje con el viento.
Salidas: norte.

> mirar
== Portón ==
Un portón de hierro cruje con el viento.
Salidas: norte.

> norte
== Patio ==
Hojas secas cubren el suelo.
Ves: linterna.
Salidas: sur, este, oeste.

> tomar linterna
Tomaste: linterna.

> este
La puerta está cerrada con llave.

> oeste
== Cocina ==
Ollas colgadas y un viejo olor a pan.
Ves: llave, manzana.
Salidas: este.

> tomar llave
Tomaste: llave.

> inventario
Llevas: linterna, llave.

> este
== Patio ==
Hojas secas cubren el suelo.
Salidas: sur, este, oeste.

> este
La llave gira con un chasquido.
== Torre ==
Una escalera de caracol. En lo alto, algo brilla.
Ves: tesoro.
Salidas: oeste.

> tomar tesoro
Tomaste: tesoro.

> oeste
== Patio ==
Hojas secas cubren el suelo.
Salidas: sur, este, oeste.

> sur
¡Saliste con el tesoro en 6 pasos!
```

Ejecútalo y juega. Después relee el código y busca lo que ya conoces: la máquina de estados en `Fase`, el `get` en `sala`, los patrones en `ejecutar`, la composición entre `Juego` y `Sala`.

## Un jugador automático

Como `ejecutar` recibe y devuelve texto, se puede jugar una partida entera sin nadie en el teclado. Así se prueba un juego:

```velo static
use test
use "./juego" { Juego, Fase }

test.run("el camino correcto gana", fn() {
  let juego = Juego()
  for comando in ["norte", "oeste", "tomar llave", "este", "este", "tomar tesoro", "oeste", "sur"] {
    juego.ejecutar(comando)
  }
  test.equal(juego.fase, Fase.Gano)
})
test.run("sin la llave, la torre no se abre", fn() {
  let juego = Juego()
  juego.ejecutar("norte")
  juego.ejecutar("este")
  test.equal(juego.donde, "patio")
})
```

Para ejecutar esa prueba, separa el juego en el archivo `juego.velo`, con `pub` delante de `Juego` y `Fase`.

## Ve más allá

1. Haz que la torre esté oscura: sin la linterna, la persona no ve el tesoro.
2. Agrega el comando `soltar`, que deja un objeto en la sala.
3. Crea un personaje que hace una pregunta y solo deja pasar con la respuesta correcta.
4. Escribe otra aventura entera cambiando **solo** `crear_mundo`. Si necesitas tocar las reglas, ¿qué dice eso sobre la separación entre datos y código?

<details><summary>Pista para el 1</summary>

Dale a la sala un campo `oscura = false`. En `mirar`, si la sala es oscura y la linterna no está en la mochila, devuelve solo "Está demasiado oscuro". Y acuérdate de `tomar`: quien no ve tampoco toma.

</details>

## Lo que aprendiste a hacer

- Listar las cosas del problema antes de programar.
- Separar los datos del mundo de las reglas del juego.
- Escribir el núcleo sin entrada ni salida, para que se pueda probar y reaprovechar.

Fin de la Parte 4. Ya sabes organizar un programa. Ahora vamos a mirar dentro de los problemas y aprender a resolverlos **deprisa**.
