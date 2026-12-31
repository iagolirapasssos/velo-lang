# Enseñar operadores a tus objetos

Con números, escribes `a + b`. Con listas, usas `for`, `in` y corchetes. Tus propios tipos pueden aprender todo eso, y el código que los usa queda tan natural como el del propio lenguaje.

## Sumar, comparar, multiplicar

Un **vector** es una flecha en el plano, con un tanto hacia el lado y un tanto hacia arriba. Los vectores se suman, se multiplican por números y tienen longitud. Basta definir métodos con nombres especiales:

```velo
class Vector {
  x = 0.0
  y = 0.0
  fn op_add(o) = Vector(self.x + o.x, self.y + o.y)
  fn op_sub(o) = Vector(self.x - o.x, self.y - o.y)
  fn op_mul(k) = Vector(self.x * k, self.y * k)
  fn op_neg() = Vector(-self.x, -self.y)
  get longitud() = sqrt(self.x ** 2 + self.y ** 2)
  fn to_str() = "({self.x}, {self.y})"
}

let posicion = Vector(10, 5)
let velocidad = Vector(2, -1)
print(posicion + velocidad * 3)
print(-velocidad, (posicion - velocidad).longitud.round(2))
```

```out
(16, 2)
(-2, 1) 10
```

`posicion + velocidad * 3` se lee como la física en el papel. Compáralo con `posicion.sumar(velocidad.multiplicar(3))`.

| Método | Operador |
|---|---|
| `op_add`, `op_sub`, `op_mul`, `op_div` | `+` `-` `*` `/` |
| `op_mod`, `op_pow`, `op_neg` | `%` `**` y el signo menos |
| `op_eq` | `==` y `!=` |
| `op_cmp` | `<` `>` `<=` `>=` y el orden |
| `op_index`, `op_set_index` | `x[i]` y `x[i] = v` |
| `op_in` | `in` |
| `iter` | `for` |

Un aviso: usa operadores solo cuando el sentido sea evidente. Sumar dos vectores, sí. Sumar dos usuarios, no.

## Poner en orden

`op_cmp` devuelve un número negativo si el objeto va antes, cero si empata y positivo si va después. Con un solo método, funcionan `<`, `>`, `sorted`, `min` y `max`:

```velo
class Version {
  partes = []
  fn init(texto) { self.partes = texto.split(".").map(p => int(p)) }
  fn op_cmp(otra) {
    for i in 0..3 {
      if self.partes[i] != otra.partes[i] { return self.partes[i] - otra.partes[i] }
    }
    return 0
  }
  fn to_str() = self.partes.join(".")
}
let versiones = ["1.10.0", "1.9.3", "2.0.0", "1.9.12"].map(v => Version(v))
print(sorted(versiones).map(v => str(v)))
print(max(versiones), Version("1.10.0") > Version("1.9.9"))
print(sorted(["1.10.0", "1.9.3"]))
```

```out
["1.9.3", "1.9.12", "1.10.0", "2.0.0"]
2.0.0 true
["1.10.0", "1.9.3"]
```

La última línea muestra por qué esto importa. Como textos, `1.10` iría antes de `1.9`.

## Corchetes e in

```velo
class Matriz {
  filas = 0
  columnas = 0
  datos = []
  fn init(filas, columnas) {
    self.filas = filas
    self.columnas = columnas
    self.datos = [0] * (filas * columnas)
  }
  fn op_index(pos) = self.datos[pos[0] * self.columnas + pos[1]]
  fn op_set_index(pos, valor) { self.datos[pos[0] * self.columnas + pos[1]] = valor }
  fn op_in(valor) = valor in self.datos
  fn to_str() = [self.datos[i * self.columnas:(i + 1) * self.columnas].join(" ") for i in 0..self.filas].join("\n")
}
let m = Matriz(3, 4)
m[[1, 2]] = 7
m[[2, 0]] = 5
print(m)
print(m[[1, 2]], 7 in m, 9 in m)
```

```out
0 0 0 0
0 0 7 0
5 0 0 0
7 true false
```

Por dentro, la tabla es una sola fila larga, y una cuenta encuentra la posición. Quien la usa no necesita saberlo. Si un día cambias la forma de guardar, el resto del programa ni se entera. Esconder el "cómo" y mostrar solo el "qué" se llama **encapsulamiento**.

## Recorrer con for

El método `iter` devuelve algo que se pueda recorrer:

```velo
class Playlist {
  nombre = ""
  canciones = []
  fn iter() = self.canciones
}
for c in Playlist("Estudiar", ["Lluvia", "Piano", "Mar"]) { print("♪", c) }
```

```out
♪ Lluvia
♪ Piano
♪ Mar
```

## Generadores: valores por encargo

¿Y si la secuencia es enorme, o infinita? No se puede armar la lista entera. Un **generador**, marcado con `fn*`, entrega un valor a la vez, con `yield`, y se queda quieto hasta que piden el siguiente:

```velo
fn* contar(desde) {
  var n = desde
  loop {
    yield n
    n += 1
  }
}

for n in contar(10) {
  if n > 13 { break }
  print(n)
}
```

```out
10
11
12
13
```

El bucle dentro del generador es infinito, y el programa no se cuelga. El generador solo trabaja cuando alguien pide.

Los generadores encajan en fila, cada uno tomando del anterior:

```velo
use iter

fn* naturales() { var n = 1; loop { yield n; n += 1 } }
fn* solo_pares(it) { for n in it { if n % 2 == 0 { yield n } } }
fn* cuadrados(it) { for n in it { yield n * n } }

print(iter.take(cuadrados(solo_pares(naturales())), 6))
```

```out
[4, 16, 36, 64, 100, 144]
```

No se creó ninguna lista intermedia. Para procesar un archivo de muchos gigabytes línea por línea, esa es la técnica.

Una clase puede usar un generador en `iter`:

```velo
class Arbol {
  valor = 0
  izquierda = nil
  derecha = nil
  fn* iter() {
    if self.izquierda != nil { for v in self.izquierda { yield v } }
    yield self.valor
    if self.derecha != nil { for v in self.derecha { yield v } }
  }
}
let a = Arbol(5, Arbol(2, Arbol(1), Arbol(3)), Arbol(8))
print(list(a))
```

```out
[1, 2, 3, 5, 8]
```

No te preocupes si este último parece magia. Usa recursión y árboles, que llegan en los capítulos 32 y 34.

## Ejercicios

**1.** Completa la clase `Fraccion` del capítulo 22 con suma, multiplicación, igualdad y orden.

<details><summary>Ver la respuesta</summary>

```velo
use math
class Fraccion {
  n = 0
  d = 1
  fn init(n, d = 1) {
    let g = math.gcd(n, d) * sign(d)
    self.n = n // g
    self.d = d // g
  }
  fn op_add(o) = Fraccion(self.n * o.d + o.n * self.d, self.d * o.d)
  fn op_mul(o) = Fraccion(self.n * o.n, self.d * o.d)
  fn op_eq(o) = self.n == o.n and self.d == o.d
  fn op_cmp(o) = self.n * o.d - o.n * self.d
  fn to_str() = self.d == 1 ? str(self.n) : "{self.n}/{self.d}"
}
let medio = Fraccion(1, 2)
let tercio = Fraccion(1, 3)
print(medio + tercio, medio * tercio, medio > tercio, Fraccion(2, 4) == medio)
print(Fraccion(1, 10) + Fraccion(2, 10) == Fraccion(3, 10))
```

```out
5/6 1/6 true true
true
```

La última línea da `true`, al contrario que `0.1 + 0.2 == 0.3`. Las fracciones son exactas.

</details>

**2.** Escribe un generador de números primos, sin límite, y muestra los 12 primeros.

<details><summary>Ver la respuesta</summary>

```velo
use iter
fn* primos() {
  var hallados = []
  var n = 2
  loop {
    if all(hallados.filter(p => p * p <= n), p => n % p != 0) { hallados.append(n); yield n }
    n += 1
  }
}
print(iter.take(primos(), 12))
```

```out
[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]
```

</details>

**3.** Crea la clase `Polinomio([1, 0, 2])`, que representa 1 + 0x + 2x², con un método `en(x)` que calcula el valor, y la suma.

<details><summary>Ver la respuesta</summary>

```velo
class Polinomio {
  c = []
  fn en(x) {
    var total = 0
    for a in self.c.reversed() { total = total * x + a }
    return total
  }
  fn op_add(o) {
    let n = max(len(self.c), len(o.c))
    return Polinomio([(i < len(self.c) ? self.c[i] : 0) + (i < len(o.c) ? o.c[i] : 0) for i in 0..n])
  }
}
let p = Polinomio([1, 0, 2])
print(p.en(3), (p + Polinomio([0, 5])).c)
```

```out
19 [1, 5, 2]
```

La manera de calcular en `en` se llama método de Horner: evita las potencias y hace menos cuentas.

</details>

## Resumen

- Métodos como `op_add`, `op_cmp` y `op_index` enseñan operadores a tus tipos.
- `iter` permite usar el objeto en un `for`.
- Los generadores (`fn*` y `yield`) producen valores solo cuando se piden, incluso de secuencias infinitas.
