# Variables: dar nombre a las cosas

Imagina un programa que calcula la cuenta de un restaurante. El valor de la comida aparece en la suma, en el servicio y en el total. Escribir el mismo número tres veces es pedir a gritos olvidarse de cambiar uno. La solución es darle un **nombre** al valor.

```velo
let comida = 80
let servicio = comida * 0.1
let total = comida + servicio
print("Comida:", comida)
print("Servicio:", servicio)
print("Total:", total)
```

```out
Comida: 80
Servicio: 8
Total: 88
```

Cambia el `80` por otro valor y ejecútalo: todo se ajusta. Ese es el poder de un nombre.

## let: un nombre que no cambia

`let comida = 80` se lee "sea comida igual a 80". A partir de ahí, `comida` vale 80 hasta el final del programa. Quien intente cambiarla recibe un aviso antes de que el programa se ejecute:

```velo fail
let comida = 80
comida = 95
```

```out
error: No se puede cambiar 'comida' porque se declaró con 'let'. Usa 'var' para valores que cambian.
  --> main.velo:2:1
   1 | let comida = 80
   2 | comida = 95
     | ^
```

¿Por qué querría alguien un valor que no cambia? Porque la mayoría no cambia de todos modos. Y cuando algo no puede cambiar, hay una cosa menos que puede salir mal.

## var: un nombre que cambia

Los puntos de un juego, el dinero de la cartera, el número de intentos: todo eso cambia. Para eso existe `var`, de variable.

```velo
var puntos = 0
print("Comienzo:", puntos)

puntos = puntos + 10
print("Encontró una moneda:", puntos)

puntos = puntos + 50
print("Superó el nivel:", puntos)
```

```out
Comienzo: 0
Encontró una moneda: 10
Superó el nivel: 60
```

La línea `puntos = puntos + 10` asusta a quien recuerda las ecuaciones de la escuela. Pero aquí `=` no quiere decir "es igual a". Quiere decir **pasa a valer**. La computadora primero calcula el lado derecho con el valor antiguo (0 + 10) y después guarda el resultado en el nombre de la izquierda.

Sumarle algo a una variable es tan común que existe un atajo:

```velo
var puntos = 100
puntos += 10    # lo mismo que puntos = puntos + 10
puntos -= 30
puntos *= 2
puntos /= 4
print(puntos)
```

```out
40
```

> **Una regla simple:** empieza siempre con `let`. Si después necesitas cambiar el valor, cámbialo por `var`. Así, quien lee `var` ya sabe que ese valor va a cambiar.

## Cómo elegir nombres

Un nombre puede tener letras, números y `_`, pero no puede empezar con un número ni tener espacios. Las mayúsculas y las minúsculas son diferentes: `Total` y `total` son dos nombres.

Los acentos y la `ñ` funcionan, pero mucha gente prefiere evitarlos, porque no todos los teclados los tienen. En este libro los nombres van sin acentos.

Compara los dos programas. Hacen lo mismo:

```velo
let a = 5
let b = 3
let c = a * b
print(c)
```

```out
15
```

```velo
let ancho = 5
let alto = 3
let area = ancho * alto
print(area)
```

```out
15
```

El segundo no necesita explicación. Un buen nombre dice qué **significa** el valor. Algunas costumbres ayudan:

- Usa palabras enteras: `cantidad`, y no `cant`.
- Cuando sean dos palabras, únelas con `_`: `precio_total`.
- Para sí o no, usa una pregunta: `esta_abierto`, `tiene_descuento`.
- Los valores fijos importantes suelen ir en mayúsculas: `VELOCIDAD_DE_LA_LUZ`.

Algunas palabras pertenecen al lenguaje y no pueden ser nombres, como `let`, `if` y `for`:

```velo fail
let for = 10
```

```out
error: Se esperaba a name pero se encontró 'for'
  --> main.velo:1:5
   1 | let for = 10
     |     ^
```

## Los tipos de los valores

Todo valor tiene un **tipo**, que dice qué se puede hacer con él. La función `type` cuenta cuál es:

```velo
print(type(42))
print(type(3.14))
print(type("hola"))
print(type(true))
print(type(nil))
```

```out
int
float
str
bool
nil
```

| Tipo | Qué es | Ejemplos |
|---|---|---|
| `int` | número entero | `42`, `-7`, `1_000_000` |
| `float` | número con decimales | `3.14`, `-0.5` |
| `str` | texto (del inglés *string*, "hilo" de letras) | `"hola"` |
| `bool` | verdadero o falso | `true`, `false` |
| `nil` | nada, la ausencia de valor | `nil` |

En muchos países se escribe 3,14 con coma. En los lenguajes de programación, los decimales se marcan con **punto**: `3.14`. La coma sirve para separar valores.

Para números largos, usa `_` como separador. No cambia el valor, solo facilita la lectura: `1_000_000`.

## Decir el tipo

Puedes escribir el tipo después del nombre. Es opcional:

```velo
let nombre: str = "Ana"
let edad: int = 30
var altura: float = 1.65
print(nombre, edad, altura)
```

```out
Ana 30 1.65
```

Cuando el tipo está escrito, VelloScript lo comprueba y protesta si algo no encaja:

```velo fail
let edad: int = "treinta"
```

```out
error: Tipo incompatible: 'edad' es int pero recibe str
  --> main.velo:1:17
   1 | let edad: int = "treinta"
     |                 ^
```

En programas pequeños, no escribir el tipo es más ligero. En programas grandes, los tipos funcionan como las etiquetas de las cajas en una mudanza. Más adelante, cuando importen, volveremos a ellos.

## nil: cuando no hay valor

A veces todavía no sabemos el valor. Para eso existe `nil`:

```velo
var ganadora = nil
print("Ganadora:", ganadora)
ganadora = "Bia"
print("Ganadora:", ganadora)
```

```out
Ganadora: nil
Ganadora: Bia
```

`nil` no es cero ni texto vacío. Cero es una cantidad conocida. `nil` quiere decir "aquí no hay nada". El signo `??` da un valor de reserva para usar en lugar de `nil`:

```velo
let apodo = nil
print("Hola,", apodo ?? "visitante")
```

```out
Hola, visitante
```

## Un programa paso a paso

Para entender un programa, finge que eres la computadora. Toma papel, haz una columna para cada variable y sigue línea por línea. Inténtalo con este antes de ejecutarlo:

```velo
var a = 3
var b = 5
a = a + b
b = a - b
a = a - b
print(a, b)
```

```out
5 3
```

| Después de la línea | a | b |
|---|---|---|
| `var a = 3` | 3 | |
| `var b = 5` | 3 | 5 |
| `a = a + b` | 8 | 5 |
| `b = a - b` | 8 | 3 |
| `a = a - b` | 5 | 3 |

Los valores cambiaron de lugar. Esta técnica se llama **prueba de escritorio** y vale oro: cuando un programa no hace lo que esperas, siguiéndolo línea por línea se descubre dónde se separó de tu idea.

Por cierto, en VelloScript intercambiar dos valores es más simple:

```velo
var a = 3
var b = 5
[a, b] = [b, a]
print(a, b)
```

```out
5 3
```

## Ejercicios

**1.** Crea variables para el precio de un cuaderno y la cantidad comprada. Muestra el total.

<details><summary>Ver la respuesta</summary>

```velo
let precio = 18.5
let cantidad = 4
print("Total:", precio * cantidad)
```

```out
Total: 74
```

</details>

**2.** Una batería empieza en 100. Pierde 15, después 20 más, y después gana 40. Haz que el programa muestre la carga después de cada cambio.

<details><summary>Ver la respuesta</summary>

```velo
var bateria = 100
bateria -= 15
print(bateria)
bateria -= 20
print(bateria)
bateria += 40
print(bateria)
```

```out
85
65
105
```

La batería pasó de 100. La computadora hizo exactamente lo que le pedimos. En el capítulo sobre decisiones aprenderás a impedirlo.

</details>

**3.** Sin ejecutarlo, di qué muestra este programa. Después compruébalo.

```velo
var x = 2
var y = x
x = 10
print(x, y)
```

```out
10 2
```

<details><summary>Ver la explicación</summary>

`y = x` copia el **valor** que `x` tenía en ese momento. Cambiar `x` después no cambia `y`. Los dos nombres no quedan atados entre sí.

</details>

## Resumen

- `let` da nombre a un valor que no cambia. `var`, a uno que cambia.
- `=` quiere decir "pasa a valer".
- Todo valor tiene un tipo: `int`, `float`, `str`, `bool`, `nil`.
- Los buenos nombres ahorran comentarios.
