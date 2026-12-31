# Ámbito y funciones como valores

¿Dónde existe una variable? ¿Y qué pasa cuando una función se convierte, ella misma, en un valor? Las dos preguntas parecen técnicas, pero abren la puerta a una forma de programar mucho más poderosa.

## Ámbito: dónde vale un nombre

Una variable creada dentro de un bloque solo existe ahí dentro:

```velo fail
fn calcular() {
  let secreto = 42
  return secreto
}
print(calcular())
print(secreto)
```

```out
error: 'secreto' no está definido
  --> main.velo:6:7
   5 | print(calcular())
   6 | print(secreto)
     |       ^
```

Desde fuera no se ve hacia dentro, pero desde dentro se ve lo que hay alrededor:

```velo
let TASA = 0.05

fn con_tasa(valor) = valor * (1 + TASA)

print(con_tasa(200))
```

```out
210
```

Piensa en ventanas espejadas: quien está en la sala ve la calle, y quien está en la calle no ve la sala. Eso es bueno. Dos trozos de código pueden usar el mismo nombre `i` o `total` sin pelear, porque cada uno vive en su rincón.

Si creas dentro de la función un nombre que ya existe fuera, el de dentro **oculta** al de fuera:

```velo
let color = "azul"
fn mostrar() {
  let color = "verde"
  print("dentro:", color)
}
mostrar()
print("fuera:", color)
```

```out
dentro: verde
fuera: azul
```

## El peligro de cambiar lo que está fuera

Una función **puede** cambiar una variable `var` de fuera:

```velo
var total = 0
fn sumar(valor) { total += valor }
sumar(10)
sumar(5)
print(total)
```

```out
15
```

Funciona, pero úsalo con cautela. Si diez funciones cambian `total`, y un día aparece mal, ¿cuál fue? Las funciones que solo dependen de sus parámetros y solo devuelven un resultado se llaman **funciones puras**. Son las más fáciles de entender y de probar: con la misma entrada, dan siempre la misma salida.

## Una función es un valor

En VelloScript, una función se puede guardar en una variable y entregar a otra función:

```velo
fn doble(n) = n * 2
fn cuadrado(n) = n * n

let operacion = cuadrado       # sin paréntesis: la propia función
print(operacion(5))

fn aplicar_dos_veces(f, valor) = f(f(valor))
print(aplicar_dos_veces(doble, 3))
print(aplicar_dos_veces(cuadrado, 3))
```

```out
25
12
81
```

`cuadrado` es la receta. `cuadrado(5)` es el pastel listo. La diferencia son los paréntesis.

## Funciones sin nombre

Para funciones pequeñas, usadas una sola vez, existe la forma `parametro => resultado`:

```velo
fn aplicar_dos_veces(f, valor) = f(f(valor))

print(aplicar_dos_veces(n => n + 10, 1))
print(aplicar_dos_veces(t => t + "!", "Hola"))

let promedio = (a, b) => (a + b) / 2
print(promedio(7, 10))
```

```out
21
Hola!!
8.5
```

Lee `n => n + 10` como "n se convierte en n más 10".

¿Para qué sirve? Para decirle a una función ya hecha **cómo** hacer algo. `sorted` pone una lista en orden. ¿Pero en orden de qué? Tú lo dices:

```velo
let palabras = ["pera", "uva", "plátano", "higo"]
print(sorted(palabras))
print(sorted(palabras, key: p => p.len()))
print(sorted(palabras, key: p => p.len(), reverse: true))
print(max(palabras, key: p => p.len()))
```

```out
["higo", "pera", "plátano", "uva"]
["uva", "pera", "higo", "plátano"]
["plátano", "higo", "pera", "uva"]
plátano
```

## Closures: funciones que recuerdan

Una función creada dentro de otra sigue viendo las variables del lugar donde nació, incluso después de que la de fuera terminó:

```velo
fn crear_contador() {
  var n = 0
  return fn() {
    n += 1
    return n
  }
}

let puerta_a = crear_contador()
let puerta_b = crear_contador()
print(puerta_a(), puerta_a(), puerta_a())
print(puerta_b())
```

```out
1 2 3
1
```

Cada contador lleva su propio `n`, como una mochila que nadie más abre. Esa combinación de función más mochila se llama **closure**.

Con closures, las funciones fabrican funciones:

```velo
fn multiplicador(veces) = n => n * veces

let doble = multiplicador(2)
let triple = multiplicador(3)
print(doble(10), triple(10))
```

```out
20 30
```

## Encadenar funciones

Cuando el resultado de una función alimenta a la siguiente, la lectura queda al revés: `c(b(a(x)))`. El operador `|>` la pone en el orden natural:

```velo
use text

fn sin_espacios_dobles(s) = s.words().join(" ")
fn con_punto(s) = s.ends_with(".") ? s : s + "."

let frase = "   me   gusta     PROGRAMAR  "
let ordenada = frase |> text.lower |> sin_espacios_dobles |> text.capitalize |> con_punto
print(ordenada)
```

```out
Me gusta programar.
```

Lee `|>` como "y entonces pasa por". El valor atraviesa las funciones como una pieza en la línea de montaje.

## Un menú de operaciones

Las funciones como valores pueden sustituir una larga escalera de `if`. Aquí un mapa une cada símbolo con su función:

```velo
let operaciones = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "x": (a, b) => a * b,
  "/": (a, b) => b == 0 ? nil : a / b,
}

fn calcular(a, simbolo, b) {
  let f = operaciones[simbolo]
  if f == nil { return "no conozco {simbolo}" }
  return f(a, b) ?? "no se puede dividir entre cero"
}

print(calcular(6, "x", 7))
print(calcular(6, "/", 0))
print(calcular(6, "?", 7))
```

```out
42
no se puede dividir entre cero
no conozco ?
```

Para agregar una operación basta una línea en el mapa, sin tocar `calcular`. Los mapas son el tema del capítulo 17.

## Ejercicios

**1.** Escribe `repetir(veces, f)`, que llama a `f(i)` con `i` de 0 a `veces - 1`.

<details><summary>Ver la respuesta</summary>

```velo
fn repetir(veces, f) {
  for i in 0..veces { f(i) }
}
repetir(3, i => print("Vuelta", i))
```

```out
Vuelta 0
Vuelta 1
Vuelta 2
```

</details>

**2.** Escribe `caja_fuerte(clave, secreto)`, que devuelve una función. Esa función recibe un intento y devuelve el secreto solo si la clave es correcta. Después de tres errores, deja de responder.

<details><summary>Ver la respuesta</summary>

```velo
fn caja_fuerte(clave, secreto) {
  var errores = 0
  return fn(intento) {
    if errores >= 3 { return "caja bloqueada" }
    if intento == clave { return secreto }
    errores += 1
    return "clave equivocada ({errores} de 3)"
  }
}
let abrir = caja_fuerte("1234", "el mapa del tesoro")
print(abrir("0000"))
print(abrir("1234"))
print(abrir("1111"))
print(abrir("2222"))
print(abrir("1234"))
```

```out
clave equivocada (1 de 3)
el mapa del tesoro
clave equivocada (2 de 3)
clave equivocada (3 de 3)
caja bloqueada
```

Desde fuera no hay manera de leer `secreto` ni de poner `errores` a cero. La closure protege a los dos.

</details>

**3.** Escribe `componer(f, g)`, que devuelve una función que aplica `f` y después `g`.

<details><summary>Ver la respuesta</summary>

```velo
fn componer(f, g) = x => g(f(x))
let gritar = componer(s => s.upper(), s => s + "!!!")
print(gritar("gol"))
```

```out
GOL!!!
```

</details>

## Resumen

- Un nombre vale en el bloque donde nació y en los bloques de dentro.
- Las funciones puras dependen solo de sus parámetros y son las más confiables.
- Las funciones son valores: se pueden guardar, pasar y devolver.
- Una closure recuerda las variables del lugar donde nació.
