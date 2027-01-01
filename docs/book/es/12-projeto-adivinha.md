# Proyecto: el juego de adivinar

Llegó la hora de hacer un juego de principio a fin. La computadora piensa un número del 1 al 100, y tú intentas descubrirlo con pistas de "mayor" y "menor".

Más importante que el juego es la **manera de construirlo**. Nadie escribe un programa entero de una vez. Hacemos una versión minúscula que funciona, la probamos y agregamos una cosa a la vez.

## Versión 1: un intento

```velo live
use random
let secreto = random.int(1, 100)
let intento = int(input("Tu número (1 a 100): "))
if intento == secreto { print("¡Acertaste!") }
else { print("Fallaste. Era {secreto}.") }
```

Ya es un juego, aunque muy injusto. Ejecútalo y mira que funcione antes de seguir.

## Versión 2: pistas

```velo live
use random
let secreto = random.int(1, 100)
let intento = int(input("Tu número (1 a 100): "))
if intento == secreto { print("¡Acertaste!") }
else if intento < secreto { print("El número es mayor.") }
else { print("El número es menor.") }
```

## Versión 3: hasta acertar

No sabemos cuántos intentos serán, así que `loop` con `break` viene bien. Aprovechamos para contarlos:

```velo live
use random
let secreto = random.int(1, 100)
var intentos = 0

print("Pensé un número del 1 al 100.")
loop {
  let intento = int(input("Tu número: "))
  intentos += 1
  if intento == secreto { break }
  print(intento < secreto ? "¡Mayor!" : "¡Menor!")
}
print("¡Acertaste en {intentos} intentos!")
```

## Versión 4: esmero

Ahora los detalles que separan un ejercicio de un programa: límite de intentos, pista de cercanía y un mensaje final que depende del desempeño.

```velo live
use random
let MAXIMO = 100
let LIMITE = 7
let secreto = random.int(1, MAXIMO)
var intentos = 0
var acerto = false

print("Pensé un número del 1 al {MAXIMO}. Tienes {LIMITE} intentos.")

while intentos < LIMITE and not acerto {
  let texto = input("Intento {intentos + 1}: ")
  if not texto.is_digit() {
    print("Escribe solo un número.")
    continue                          # no gasta el intento
  }
  let intento = int(texto)
  intentos += 1
  let distancia = abs(intento - secreto)
  if distancia == 0 { acerto = true }
  else {
    let direccion = intento < secreto ? "mayor" : "menor"
    let calor = distancia <= 5 ? "¡Te quemas!" : distancia <= 15 ? "Caliente." : "Frío."
    print("Es {direccion}. {calor}")
  }
}

if acerto {
  let elogio = match intentos {
    1 => "¿Me leíste la mente?"
    2..=4 => "¡Qué olfato!"
    _ => "¡Muy bien!"
  }
  print("Acertaste en {intentos}. {elogio}")
} else {
  print("Se acabaron los intentos. Era {secreto}.")
}
```

`MAXIMO` y `LIMITE` están arriba, con nombre. Para cambiar la dificultad basta tocar ahí. Los números sueltos en medio del código, sin explicación, hasta tienen apodo entre programadores: números mágicos. Dales nombre.

## ¿Existe una estrategia perfecta?

Existe. Di siempre el **medio**. Si el número está entre 1 y 100, di 50. Si es mayor, quedan del 51 al 100: di 75. Cada respuesta corta las posibilidades por la mitad.

Hagamos que la computadora juegue contra sí misma y miremos:

```velo
let secreto = 73
var bajo = 1
var alto = 100
var intentos = 0
loop {
  let intento = (bajo + alto) // 2
  intentos += 1
  print("Entre {bajo} y {alto}: digo {intento}")
  if intento == secreto { break }
  if intento < secreto { bajo = intento + 1 }
  else { alto = intento - 1 }
}
print("Lo encontré en {intentos}")
```

```out
Entre 1 y 100: digo 50
Entre 51 y 100: digo 75
Entre 51 y 74: digo 62
Entre 63 y 74: digo 68
Entre 69 y 74: digo 71
Entre 72 y 74: digo 73
Lo encontré en 6
```

¿Y en el peor caso, cuántos hacen falta? En vez de adivinar, probamos los cien secretos posibles:

```velo
var peor = 0
for secreto in 1..=100 {
  var bajo = 1
  var alto = 100
  var intentos = 0
  loop {
    let intento = (bajo + alto) // 2
    intentos += 1
    if intento == secreto { break }
    if intento < secreto { bajo = intento + 1 } else { alto = intento - 1 }
  }
  peor = max(peor, intentos)
}
print("En el peor caso:", peor)
```

```out
En el peor caso: 7
```

Siete, y por eso el límite de nuestro juego es 7: quien juega bien siempre gana. Esta técnica se llama **búsqueda binaria**, y reaparece en la Parte 5. Con ella, encontrar un número entre **mil millones** lleva como máximo 30 intentos.

## Ve más allá

Ideas para que sigas por tu cuenta:

1. Pregunta la dificultad: fácil (1 a 50), media (1 a 100) o difícil (1 a 500).
2. Invierte los papeles: la persona piensa el número y la computadora adivina.
3. Permite jugar de nuevo y guarda el récord.

<details><summary>Ver una respuesta del 2</summary>

```velo in="mayor|menor|mayor|sí"
print("Piensa un número del 1 al 100.")
var bajo = 1
var alto = 100
loop {
  let intento = (bajo + alto) // 2
  let respuesta = input("¿Es {intento}? (sí, mayor, menor) ")
  match respuesta {
    "sí" | "si" => { print("¡Lo sabía!"); break }
    "mayor" => { bajo = intento + 1 }
    "menor" => { alto = intento - 1 }
    _ => print("Responde sí, mayor o menor.")
  }
  if bajo > alto { print("¡Eh, te confundiste en las respuestas!"); break }
}
```

```out
Piensa un número del 1 al 100.
¿Es 50? (sí, mayor, menor) mayor
¿Es 75? (sí, mayor, menor) menor
¿Es 62? (sí, mayor, menor) mayor
¿Es 68? (sí, mayor, menor) sí
¡Lo sabía!
```

</details>

## Lo que aprendiste a hacer

- Construir poco a poco, siempre con algo que funciona.
- Dar nombre a los números importantes.
- Comprobar lo que escribe la persona.
- Usar la computadora para **probar una idea** en todos los casos, en vez de confiar en la intuición.

Terminaste la Parte 2. Con valores, decisiones y repeticiones ya es posible, en teoría, escribir cualquier programa. El resto del libro muestra cómo hacerlo sin perderse.
