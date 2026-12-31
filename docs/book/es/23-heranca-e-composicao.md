# Herencia y composición

Un gato es un animal. Un auto tiene un motor. Las dos frases se parecen, pero describen las dos formas de construir clases a partir de otras: **es un** y **tiene un**.

## Herencia: es un

Con `extends`, una clase empieza con todo lo que la otra tiene y agrega o cambia lo que sea diferente:

```velo
class Animal {
  nombre = ""
  energia = 10
  fn comer() { self.energia += 5 }
  fn sonido() = "..."
  fn presentar() = "{self.nombre} hace {self.sonido()} (energía {self.energia})"
}

class Gato extends Animal {
  fn sonido() = "miau"
}

class Perro extends Animal {
  fn sonido() = "guau"
  fn traer(cosa) {
    self.energia -= 3
    return "{self.nombre} trajo {cosa}"
  }
}

let mimi = Gato("Mimi")
let rex = Perro("Rex")
print(mimi.presentar())
print(rex.traer("la pelota"))
rex.comer()
print(rex.presentar())
```

```out
Mimi hace miau (energía 10)
Rex trajo la pelota
Rex hace guau (energía 12)
```

`Animal` es la clase **madre**, y `Gato` y `Perro` son las **hijas**. Recibieron `nombre`, `energia`, `comer` y `presentar` sin repetir una línea. Y cada una **sustituyó** `sonido`.

Fíjate en algo sutil. `presentar` se escribió en la clase madre, pero llamó al `sonido` de la hija. El objeto sabe qué es, y el método correcto se elige en el momento.

## Polimorfismo: tratar a los diferentes como iguales

Ese nombre largo, del griego "muchas formas", describe la mejor parte:

```velo
class Forma {
  fn area() { throw Error("cada forma calcula la suya") }
  fn to_str() = "{type(self)} de área {self.area():.2f}"
}
class Circulo extends Forma {
  radio = 1.0
  fn area() = pi * self.radio ** 2
}
class Cuadrado extends Forma {
  lado = 1.0
  fn area() = self.lado ** 2
}
class Triangulo extends Forma {
  base = 1.0
  altura = 1.0
  fn area() = self.base * self.altura / 2
}

let formas = [Circulo(2), Cuadrado(3), Triangulo(4, 5)]
for f in formas { print(f) }
print("Total: {formas.map(f => f.area()).sum():.2f}")
```

```out
Circulo de área 12.57
Cuadrado de área 9.00
Triangulo de área 10.00
Total: 31.57
```

El bucle no pregunta de qué tipo es cada forma. Pide el área, y cada una sabe responder. Si mañana creas `Hexagono`, nada de este bucle cambia. Compáralo con la alternativa, un `if` para cada tipo en todos los lugares del programa.

## super: aprovechar lo que hace la madre

A veces la hija quiere hacer lo que hace la madre **y algo más**. `super` llama a la versión de la madre:

```velo
class Empleado {
  nombre = ""
  sueldo = 0.0
  fn init(nombre, sueldo) { self.nombre = nombre; self.sueldo = sueldo }
  fn pago() = self.sueldo
  fn to_str() = "{self.nombre}: $ {self.pago():.2f}"
}

class Vendedor extends Empleado {
  ventas = 0.0
  fn init(nombre, sueldo, ventas) {
    super.init(nombre, sueldo)
    self.ventas = ventas
  }
  fn pago() = super.pago() + self.ventas * 0.05
}

for e in [Empleado("Ana", 3000), Vendedor("Beto", 2000, 40000)] { print(e) }
```

```out
Ana: $ 3000.00
Beto: $ 4000.00
```

## ¿De qué tipo es?

`is` responde si un objeto es de esa clase o de una hija suya:

```velo
class Animal { nombre = "" }
class Gato extends Animal {}
let mimi = Gato("Mimi")
print(mimi is Gato, mimi is Animal, mimi is str)
print(type(mimi))
```

```out
true true false
Gato
```

Si te descubres escribiendo muchos `is`, quizá lo que falte sea un método que cada clase implemente a su manera.

## Composición: tiene un

Ahora la segunda forma. Un auto no **es** un motor. **Tiene** un motor:

```velo
class Motor {
  potencia = 75
  encendido = false
  fn encender() { self.encendido = true; return "brum ({self.potencia} cv)" }
}

class Tanque {
  capacidad = 50.0
  litros = 0.0
  fn cargar(n) { self.litros = min(self.litros + n, self.capacidad) }
  fn gastar(n) {
    if n > self.litros { throw Error("sin combustible") }
    self.litros -= n
  }
}

class Auto {
  modelo = ""
  motor = nil
  tanque = nil
  km_por_litro = 12
  fn init(modelo, motor) {
    self.modelo = modelo
    self.motor = motor
    self.tanque = Tanque(45)
  }
  fn viajar(km) {
    if not self.motor.encendido { print(self.motor.encender()) }
    self.tanque.gastar(km / self.km_por_litro)
    return "{self.modelo} anduvo {km} km, quedan {self.tanque.litros:.1f} litros"
  }
}

let escarabajo = Auto("Escarabajo", Motor(46))
escarabajo.tanque.cargar(20)
print(escarabajo.viajar(120))
try { escarabajo.viajar(1000) } catch e { print("Se detuvo:", e.message) }
```

```out
brum (46 cv)
Escarabajo anduvo 120 km, quedan 10.0 litros
Se detuvo: sin combustible
```

El auto **delega**: del combustible se ocupa el tanque. Cada pieza tiene un trabajo y se puede cambiar. ¿Quieres un auto eléctrico? Entrega otro motor, con el mismo método `encender`.

## Cuál elegir

La herencia parece más lista, y por eso se usa demasiado. Ata las clases: cualquier cambio en la madre alcanza a todas las hijas. Y el mundo rara vez cabe en un árbol. Un pingüino es un ave, pero no vuela. ¿Dónde poner `volar`?

```velo
class Vuelo { fn mover() = "vuela" }
class Nado { fn mover() = "nada" }
class Caminata { fn mover() = "anda" }

class Ave {
  nombre = ""
  movimientos = []
  fn mover() = "{self.nombre} {self.movimientos.map(m => m.mover()).join(", ")}"
}

print(Ave("El pato", [Vuelo(), Nado(), Caminata()]).mover())
print(Ave("El pingüino", [Nado(), Caminata()]).mover())
```

```out
El pato vuela, nada, anda
El pingüino nada, anda
```

Aquí las habilidades son piezas que encajan. No hizo falta crear `AveQueNadaPeroNoVuela`.

Una buena regla: **usa herencia cuando la frase "es un" sea verdad siempre, en todos los detalles. En la duda, usa composición.**

## Ejercicios

**1.** Crea `Vehiculo` con `velocidad_maxima` y `describir()`, y las hijas `Bicicleta` y `Moto`, cada una con algo propio en la descripción.

<details><summary>Ver la respuesta</summary>

```velo
class Vehiculo {
  nombre = ""
  velocidad_maxima = 0
  fn describir() = "{self.nombre}, hasta {self.velocidad_maxima} km/h"
}
class Bicicleta extends Vehiculo {
  marchas = 21
  fn describir() = super.describir() + ", {self.marchas} marchas"
}
class Moto extends Vehiculo {
  cilindrada = 150
  fn describir() = super.describir() + ", {self.cilindrada} cc"
}
print(Bicicleta("Rayo", 30).describir())
print(Moto("Trueno", 120, 160).describir())
```

```out
Rayo, hasta 30 km/h, 21 marchas
Trueno, hasta 120 km/h, 160 cc
```

</details>

**2.** Una tienda tiene productos físicos, con peso y envío, y digitales, sin envío. Haz las clases y calcula el total de un carrito mixto sin preguntar el tipo de cada uno.

<details><summary>Ver la respuesta</summary>

```velo
class Producto {
  nombre = ""
  precio = 0.0
  fn envio() = 0
  fn total() = self.precio + self.envio()
}
class Fisico extends Producto {
  peso = 0.0
  fn envio() = 10 + self.peso * 4
}
class Digital extends Producto {}

let carrito = [Fisico("Libro", 50, 0.5), Digital("Curso", 120), Fisico("Taza", 30, 0.4)]
for p in carrito { print("{p.nombre:<8} $ {p.total():>7.2f}") }
print("Total: $ {carrito.map(p => p.total()).sum():.2f}")
```

```out
Libro    $   62.00
Curso    $  120.00
Taza     $   41.60
Total: $ 223.60
```

</details>

**3.** Los personajes de un juego tienen un arma, que se puede cambiar durante la partida. ¿Herencia o composición? Escríbelo.

<details><summary>Ver la respuesta</summary>

Composición: el personaje **tiene** un arma, y esta cambia. Con herencia, cambiar de arma exigiría cambiar de clase.

```velo
class Arma { nombre = "las manos"; danio = 1 }
class Personaje {
  nombre = ""
  arma = nil
  fn atacar() = "{self.nombre} ataca con {self.arma.nombre}: {self.arma.danio} de daño"
}
let heroina = Personaje("Lia", Arma())
print(heroina.atacar())
heroina.arma = Arma("la espada", 12)
print(heroina.atacar())
```

```out
Lia ataca con las manos: 1 de daño
Lia ataca con la espada: 12 de daño
```

</details>

## Resumen

- La herencia (`extends`) es para "es un". La composición es para "tiene un".
- Una hija sustituye métodos y llama a los de la madre con `super`.
- Polimorfismo es pedir lo mismo a objetos diferentes y dejar que cada uno responda a su manera.
- En la duda, prefiere la composición.
