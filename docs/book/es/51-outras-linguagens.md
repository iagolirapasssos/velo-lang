# Trabajar con otros lenguajes

Ningún lenguaje vive solo. El mundo tiene décadas de código ya hecho en JavaScript, Python y C++, y VelloScript conversa con los tres. Este capítulo muestra cómo y, de paso, por qué existen tantos lenguajes.

## ¿Por qué tantos?

Cada lenguaje es una opinión sobre lo que importa:

| Lenguaje | Bueno en | El precio |
|---|---|---|
| C, C++ | velocidad, control de la memoria | es fácil equivocarse feo |
| Python | ciencia, claridad, bibliotecas | más lento en bucles |
| JavaScript | páginas, está en todas partes | muchas trampas históricas |
| Java, C# | sistemas grandes, equipos grandes | ceremonia |
| Rust | velocidad con seguridad | aprendizaje empinado |
| SQL | preguntar a bases de datos | solo hace eso |

Las ideas de este libro (variables, bucles, funciones, clases, costo, pruebas) existen en casi todos. Quien aprende bien el primero aprende el segundo en semanas.

El mismo programa en tres:

```python
def promedio(xs):
    return sum(xs) / len(xs) if xs else 0
print(promedio([7, 8, 9]))
```

```js
const promedio = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
console.log(promedio([7, 8, 9]));
```

```velo
fn promedio(xs) = xs ? sum(xs) / len(xs) : 0
print(promedio([7, 8, 9]))
```

```out
8
```

## JavaScript

VelloScript se convierte en JavaScript, así que todo lo suyo ya está a mano, sin ceremonia:

```velo
print(JSON.stringify({a: [1, 2]}))
print(Math.hypot(3, 4))
print(Intl.NumberFormat("es-MX", {style: "currency", currency: "MXN"}).format(1234.5).replace("\u00a0", " "))
```

```out
{"a":[1,2]}
5
$1,234.50
```

Un trozo de JavaScript dentro del programa:

```velo
let doble = extern js { (x) => x * 2 }
print(doble(21))
let suma = extern js { [1, 2, 3].reduce((a, b) => a + b, 0) }
print(suma)
```

```out
42
6
```

Para usar un paquete de npm, instálalo e impórtalo:

```velo static
use js "lodash" as _
print(_.chunk([1, 2, 3, 4, 5], 2))
```

## Python

Con Python instalado, los valores van y vuelven:

```velo static
let datos = [3, 1, 4, 1, 5, 9, 2, 6]

let r = extern py(datos) {
  import statistics
  result = {"promedio": statistics.mean(datos), "desviacion": round(statistics.stdev(datos), 3)}
}
print(r)

use py "math" as pymath
print(pymath.factorial(10))
```

Los nombres entre paréntesis entran, y `result` sale. Es el puente a bibliotecas de ciencia y de inteligencia artificial que solo existen allí.

## C++

Para el pedazo en el que cada nanosegundo cuenta:

```velo static
let limite = 5_000_000
extern cpp(limite) {
  vector<bool> criba(limite + 1, true);
  long long total = 0;
  for (long long i = 2; i <= limite; i++) {
    if (!criba[i]) continue;
    total++;
    for (long long j = i * i; j <= limite; j += i) criba[j] = false;
  }
  cout << total << " primos" << endl;
}
```

Hace falta un compilador, como `g++`. El programa se compila la primera vez y guarda el resultado para las siguientes.

## Traer código que ya existe

`velo convert` traduce archivos JavaScript a VelloScript:

```sh
velo convert antiguo.js -o nuevo.velo
```

El resultado funciona, pero lo escribió un traductor. Léelo, pruébalo y mejóralo.

Y están las traducciones que haces a mano, porque enseñan. Aquí hay un programa en C de 1978, en espíritu, y la versión actual:

```c
int i, s = 0;
for (i = 0; i < n; i++)
    if (v[i] > 0)
        s = s + v[i];
```

```velo
let v = [3, -1, 4, -1, 5]
print(sum([x for x in v if x > 0]))
```

```out
12
```

## Cuándo cruzar el puente

Cada lenguaje de más es una cosa más que instalar, aprender y mantener. Cruza cuando:

- la biblioteca que necesitas solo existe del otro lado;
- mediste, y un pedazo pequeño tiene que ser mucho más rápido;
- ya hay un programa hecho y probado, y reescribirlo sería arriesgado.

Y mantén el cruce **en un solo lugar**: un módulo con funciones comunes, que esconde lo que hay debajo. Si un día la pieza cambia, solo cambia él.

## Ejercicios

**1.** Lee el programa en Python de abajo y escríbelo en VelloScript.

```python
texto = "tres tristes tigres tragaban trigo en un trigal"
conteo = {}
for palabra in texto.split():
    letra = palabra[0]
    conteo[letra] = conteo.get(letra, 0) + 1
print(conteo)
```

<details><summary>Ver la respuesta</summary>

```velo
let texto = "tres tristes tigres tragaban trigo en un trigal"
var conteo = {}
for palabra in texto.words() { conteo[palabra[0]] = (conteo[palabra[0]] ?? 0) + 1 }
print(conteo)
```

```out
{t: 6, e: 1, u: 1}
```

</details>

**2.** Usa el `Intl.DateTimeFormat` de JavaScript para mostrar una fecha en palabras en japonés.

<details><summary>Ver la respuesta</summary>

```velo
print(Intl.DateTimeFormat("ja-JP", {dateStyle: "long", timeZone: "UTC"}).format(Date(Date.UTC(2027, 0, 15))))
```

```out
2027年1月15日
```

</details>

## Resumen

- Los lenguajes son opiniones. Las ideas se repiten.
- JavaScript está siempre a mano. Python y C++ entran con `extern`.
- Cruza el puente por un buen motivo, y en un solo lugar.
