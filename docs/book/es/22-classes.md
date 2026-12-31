# Clases: crear tus propios tipos

Los números saben sumarse, los textos saben ponerse en mayúsculas. ¿Y si pudieras crear un tipo nuevo, como Cuenta, Jugador o Receta, con sus propios datos y habilidades? Eso es lo que hace una **clase**.

## Datos y funciones que van juntos

Hasta aquí, una cuenta bancaria sería un mapa, y las funciones quedarían sueltas:

```velo
var cuenta = {titular: "Ana", saldo: 100}
fn depositar(c, valor) { c.saldo += valor }
depositar(cuenta, 50)
cuenta.saldo = -9999      # nadie lo impide
print(cuenta)
```

```out
{titular: "Ana", saldo: -9999}
```

Dos problemas. Nada dice que `depositar` pertenece a las cuentas. Y cualquiera puede dejar los datos en un estado absurdo. Con una clase:

```velo
class Cuenta {
  titular: str
  saldo = 0.0

  fn init(titular, inicial = 0) {
    self.titular = titular
    self.saldo = inicial
  }

  fn depositar(valor) {
    if valor <= 0 { throw Error("el depósito tiene que ser positivo") }
    self.saldo += valor
  }

  fn retirar(valor) {
    if valor > self.saldo { throw Error("saldo insuficiente") }
    self.saldo -= valor
  }

  fn to_str() = "{self.titular}: $ {self.saldo:.2f}"
}

let ana = Cuenta("Ana", 100)
let beto = Cuenta("Beto")
ana.depositar(50)
beto.depositar(20)
ana.retirar(30)
print(ana)
print(beto)
try { beto.retirar(500) } catch e { print("Banco:", e.message) }
```

```out
Ana: $ 120.00
Beto: $ 20.00
Banco: saldo insuficiente
```

Vamos por partes:

- **`class Cuenta`** es el plano de la casa. Dice qué tiene y qué sabe hacer toda cuenta.
- **`Cuenta("Ana", 100)`** construye una casa a partir del plano. Cada casa construida es un **objeto**.
- **`titular` y `saldo`** son los **campos**, los datos de cada objeto.
- **`init`** se ejecuta en la construcción y prepara los campos.
- **`self`** es "este objeto". Cuando llamas a `ana.retirar(30)`, dentro del método `self` es `ana`.
- **`to_str`** dice cómo aparece el objeto en `print`.

Cada objeto tiene sus propios datos. El retiro de Ana no toca el saldo de Beto.

## Clases de datos

Muchas clases solo guardan información. Si no escribes `init`, los campos se convierten en los parámetros, en orden o por el nombre:

```velo
class Libro {
  titulo: str
  autor: str
  paginas = 0
}

let a = Libro("Pedro Páramo", "Juan Rulfo", 124)
let b = Libro(autor: "Gabriela Mistral", titulo: "Desolación")
print(a)
print(b.titulo, b.paginas)
print(a == Libro("Pedro Páramo", "Juan Rulfo", 124))
```

```out
Libro(titulo: "Pedro Páramo", autor: "Juan Rulfo", paginas: 124)
Desolación 0
true
```

Un objeto así se muestra y se compara solo.

**¿Mapa o clase?** Para datos pasajeros, un mapa es excelente. Cuando la misma forma aparece en muchos lugares, o tiene reglas que respetar, crea una clase. Un campo mal escrito en un mapa se convierte en `nil` en silencio. En una clase, el compilador avisa.

## Valores calculados

No todo tiene que guardarse. El área de un rectángulo depende de los lados. Si guardas las tres cosas, un día no van a coincidir. Con `get`, el valor se calcula en cada lectura y se usa como si fuera un campo:

```velo
class Rectangulo {
  ancho = 1.0
  alto = 1.0
  get area() = self.ancho * self.alto
  get es_cuadrado() = self.ancho == self.alto
}
let r = Rectangulo(3, 4)
print(r.area, r.es_cuadrado)
r.ancho = 4
print(r.area, r.es_cuadrado)
```

```out
12 false
16 true
```

La regla general: **guarda cada información en un solo lugar** y calcula el resto.

## Lo que es de la clase, y no de cada objeto

`static` marca lo que pertenece a la clase entera. Sirve bien para otras formas de construir:

```velo
class Color {
  r = 0
  g = 0
  b = 0
  fn to_str() = "rgb({self.r}, {self.g}, {self.b})"
  fn aclarar(n) = Color(min(self.r + n, 255), min(self.g + n, 255), min(self.b + n, 255))
  static fn gris(n) = Color(n, n, n)
  static fn de_hex(h) = Color(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))
}
print(Color.gris(40))
print(Color.de_hex("#7c5cff"))
print(Color.de_hex("#7c5cff").aclarar(30))
```

```out
rgb(40, 40, 40)
rgb(124, 92, 255)
rgb(154, 122, 255)
```

Fíjate en que `aclarar` no cambia el color: devuelve uno nuevo. Los objetos que nunca cambian son más confiables, por el mismo motivo que las funciones puras.

## Un ejemplo mayor: diario de entrenamientos

```velo
class Entreno {
  nombre: str
  minutos = 0
  calorias_por_minuto = 5
  get calorias() = self.minutos * self.calorias_por_minuto
}

class Diario {
  entrenos = []

  fn anotar(entreno) {
    self.entrenos.append(entreno)
    return self                     # permite encadenar llamadas
  }
  get total_minutos() = self.entrenos.map(t => t.minutos).sum()
  get total_calorias() = self.entrenos.map(t => t.calorias).sum()
  fn mejor() = max(self.entrenos, key: t => t.calorias)

  fn to_str() {
    let lineas = ["{t.nombre:<10}{t.minutos:>4} min {t.calorias:>5} kcal" for t in self.entrenos]
    return lineas.join("\n") + "\n{"total":<10}{self.total_minutos:>4} min {self.total_calorias:>5} kcal"
  }
}

let diario = Diario()
diario.anotar(Entreno("carrera", 30, 10))
  .anotar(Entreno("bicicleta", 45, 7))
  .anotar(Entreno("estirar", 15, 2))
print(diario)
print("Mejor:", diario.mejor().nombre)
```

```out
carrera     30 min   300 kcal
bicicleta   45 min   315 kcal
estirar     15 min    30 kcal
total       90 min   645 kcal
Mejor: bicicleta
```

`Diario` está hecho de objetos `Entreno`. Las clases que contienen otras clases son la manera normal de armar programas grandes: piezas pequeñas dentro de piezas mayores.

## Ejercicios

**1.** Crea la clase `Lampara`, con `encender()`, `apagar()`, `alternar()` y un contador de cuántas veces se encendió.

<details><summary>Ver la respuesta</summary>

```velo
class Lampara {
  encendida = false
  veces = 0
  fn encender() {
    if not self.encendida { self.encendida = true; self.veces += 1 }
  }
  fn apagar() { self.encendida = false }
  fn alternar() { if self.encendida { self.apagar() } else { self.encender() } }
}
let l = Lampara()
l.encender()
l.encender()
l.alternar()
l.alternar()
print(l.encendida, l.veces)
```

```out
true 2
```

Encender una lámpara ya encendida no cuenta otra vez. La regla vive dentro de la clase, y quien la usa no necesita recordarla.

</details>

**2.** Crea la clase `Baraja` con las 52 cartas, los métodos `barajar()` y `robar(n)`, y un `get` que dice cuántas quedan.

<details><summary>Ver la respuesta</summary>

```velo
use random
random.seed(7)

class Baraja {
  cartas = []
  fn init() {
    for palo in ["corazones", "diamantes", "tréboles", "picas"] {
      for valor in ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] {
        self.cartas.append("{valor} de {palo}")
      }
    }
  }
  fn barajar() { self.cartas = random.shuffle(self.cartas); return self }
  fn robar(n = 1) = [self.cartas.pop() for _ in 0..min(n, self.quedan)]
  get quedan() = len(self.cartas)
}
let b = Baraja().barajar()
print(b.robar(3))
print(b.quedan)
```

```out
["A de corazones", "4 de corazones", "10 de picas"]
49
```

</details>

**3.** Crea `Fraccion(numerador, denominador)` que se simplifica en la construcción y se muestra como `3/4`.

<details><summary>Ver la respuesta</summary>

```velo
use math
class Fraccion {
  n = 0
  d = 1
  fn init(n, d = 1) {
    if d == 0 { throw Error("denominador cero") }
    let g = math.gcd(n, d) * sign(d)
    self.n = n // g
    self.d = d // g
  }
  fn to_str() = self.d == 1 ? str(self.n) : "{self.n}/{self.d}"
}
print(Fraccion(6, 8), Fraccion(10, 5), Fraccion(3, -9))
```

```out
3/4 2 -1/3
```

En el capítulo 25 estas fracciones aprenderán a sumar.

</details>

## Resumen

- Una clase junta datos (campos) y habilidades (métodos). Un objeto es una unidad creada a partir de ella.
- `init` prepara, `self` es el propio objeto, `to_str` lo presenta.
- `get` calcula en vez de guardar. `static` pertenece a la clase.
- Las reglas sobre los datos quedan junto a los datos.
