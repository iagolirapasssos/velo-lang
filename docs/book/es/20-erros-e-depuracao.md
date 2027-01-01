# Los errores y el arte de encontrarlos

Todo programa tiene defectos en algún momento de su vida. La diferencia entre quien empieza y quien tiene experiencia no es equivocarse menos: es encontrar el error más rápido. Este capítulo trata las dos mitades del tema, los errores que el programa debe **tratar** y los que tú debes **cazar**.

## Tres tipos de error

**De compilación.** El texto no está bien: falta un paréntesis, un nombre no existe. El programa ni empieza. Es el más fácil, porque el compilador lo señala.

**De ejecución.** El texto está bien, pero se pidió algo imposible por el camino: leer la posición 10 de una lista de 3, convertir "veinte" en número.

**De lógica.** El programa llega hasta el final, sin quejarse, y responde mal. Es el más peligroso, porque nadie avisa.

## Tratar errores de ejecución

Cuando algo puede fallar por motivos que no controlas, inténtalo y prepárate para lo peor:

```velo in="veinte"
try {
  let edad = int(input("Tu edad: "))
  print("El año que viene cumples", edad + 1)
} catch e {
  print("Eso no es un número. El programa dijo:", e.message)
}
print("Y la vida sigue.")
```

```out
Tu edad: veinte
Eso no es un número. El programa dijo: int("veinte"): not a number
Y la vida sigue.
```

El bloque `try` se intenta. Si cualquier línea suya falla, el programa salta al `catch`, con el error guardado en `e`, y continúa después. Sin fallo, el `catch` se ignora.

Combinado con un bucle, tienes preguntas que no se rompen:

```velo in="veinte|-3|20"
fn preguntar_entero(pregunta, minimo = -inf) {
  loop {
    try {
      let n = int(input(pregunta))
      if n >= minimo { return n }
      print("Tiene que ser al menos {minimo}.")
    } catch {
      print("Escribe un número entero.")
    }
  }
}
let edad = preguntar_entero("Tu edad: ", minimo: 0)
print("Anotado: {edad}")
```

```out
Tu edad: veinte
Escribe un número entero.
Tu edad: -3
Tiene que ser al menos 0.
Tu edad: 20
Anotado: 20
```

Guarda esta función. Sirve en casi todo programa que conversa con alguien.

## Crear tus propios errores

Una función que recibe algo imposible debe avisar en vez de devolver una tontería. Usa `throw`:

```velo
fn promedio(xs) {
  if len(xs) == 0 { throw Error("una lista vacía no tiene promedio") }
  return sum(xs) / len(xs)
}

for notas in [[8, 6], []] {
  try { print(promedio(notas)) }
  catch e { print("Problema:", e.message) }
}
```

```out
7
Problema: una lista vacía no tiene promedio
```

El error sube de función en función hasta encontrar un `try`. Si no encuentra ninguno, el programa se detiene y muestra el mensaje. Eso es bueno: un programa que se detiene en el momento del problema es más fácil de arreglar que uno que sigue con datos estropeados.

### finally: pase lo que pase

```velo
fn usar_recurso(falla) {
  print("abrió")
  try {
    if falla { throw Error("algo salió mal a la mitad") }
    print("usó")
  } catch e {
    print("error:", e.message)
  } finally {
    print("cerró")
  }
}
usar_recurso(false)
usar_recurso(true)
```

```out
abrió
usó
cerró
abrió
error: algo salió mal a la mitad
cerró
```

`defer` hace lo mismo con menos ceremonia: programa una acción para el final de la función, pase lo que pase.

```velo
fn tarea() {
  print("abrió")
  defer print("cerró")
  print("trabajando")
}
tarea()
```

```out
abrió
trabajando
cerró
```

## ¿nil o error?

Hay dos formas de decir "no se pudo". Una regla que funciona:

- Si **no encontrar** es un resultado normal, devuelve `nil`. Buscar un contacto en la agenda es así.
- Si **no debía pasar**, lanza un error. Sacar más de lo que hay en la cuenta es así.

## Cazar errores de lógica

Este programa debería dar el promedio de las notas. Ejecútalo:

```velo
fn promedio(notas) {
  var suma = 0
  for i in 1..len(notas) {
    suma += notas[i]
  }
  return suma / len(notas)
}
print(promedio([10, 8, 6]))
```

```out
4.66666666666667
```

El promedio de 10, 8 y 6 es 8, y salió 4,67. ¿Qué hacer?

**1. Encuentra el caso más pequeño que falla.** Con una sola nota, ¿cuánto da `promedio([10])`? Cuanto más pequeño el caso, menos lugares donde buscar.

**2. Mira los valores por el camino.** Pon `print` en los puntos importantes. Muestra también el nombre de cada valor, para no perderte:

```velo
fn promedio(notas) {
  var suma = 0
  for i in 1..len(notas) {
    suma += notas[i]
    print("i = {i}, nota = {notas[i]}, suma = {suma}")
  }
  return suma / len(notas)
}
print(promedio([10, 8, 6]))
```

```out
i = 1, nota = 8, suma = 8
i = 2, nota = 6, suma = 14
4.66666666666667
```

Ahora salta a la vista: la primera nota nunca aparece. El bucle empezó en 1, y las posiciones empiezan en 0.

**3. Entiende antes de cambiar.** Cambiar cosas al azar hasta que funcione esconde el defecto en vez de quitarlo. Di la causa en voz alta: "el bucle se salta la posición 0". Si puedes explicarlo, puedes arreglarlo.

**4. Arregla y prueba de nuevo, también los casos que ya funcionaban.**

```velo
fn promedio(notas) {
  var suma = 0
  for nota in notas { suma += nota }
  return suma / len(notas)
}
print(promedio([10, 8, 6]), promedio([10]))
```

```out
8 10
```

El mejor arreglo eliminó la posición del todo. Sin índice, no hay índice equivocado.

### Dividir por la mitad

En un programa largo, no lo leas todo. Pon un `print` en el **medio**. Si ahí los valores están bien, el defecto está después. Si están mal, está antes. En pocas rondas llegas a la línea. Es la búsqueda binaria del juego de adivinar, aplicada a los defectos.

### El patito de goma

Muchos programadores tienen un patito de goma en la mesa. Cuando se atascan, le explican el código al patito, línea por línea. En medio de la explicación, casi siempre aparece un "espera un momento...". Puede ser un patito, un colega o una hoja de papel. Lo que funciona es verse obligado a explicar.

## assert: desconfiar de uno mismo

`assert` comprueba algo que **tú** crees que es verdad. Si no lo es, el programa se detiene ahí, cerca de la causa:

```velo fail
fn aplicar_descuento(precio, porcentaje) {
  assert(porcentaje >= 0 and porcentaje <= 100, "descuento fuera de lo normal: {porcentaje}")
  return precio * (1 - porcentaje / 100)
}
print(aplicar_descuento(200, 10))
print(aplicar_descuento(200, 110))
```

```out
180
Runtime error: descuento fuera de lo normal: 110
  --> main.velo:2
```

Sin el `assert`, la segunda cuenta daría un precio negativo, y la tienda pagaría por vender.

## Los errores más comunes

| Síntoma | Causa probable |
|---|---|
| índice fuera del intervalo | bucle hasta `len(xs)` incluyendo el final, o lista vacía |
| falta o sobra un elemento | `..` en lugar de `..=`, o al contrario |
| `"53"` donde esperabas 8 | faltó convertir el texto de `input` |
| algo cambió sin que nadie lo tocara | dos nombres para la misma lista |
| el programa no termina | nada en el bucle lleva al final |
| el `if` correcto no se ejecuta | una condición anterior, más amplia, llegó primero |

## Ejercicios

**1.** Encuentra y arregla el defecto. La función debería decir si todos los números son positivos.

```velo
fn todos_positivos(xs) {
  for x in xs {
    if x > 0 { return true }
    else { return false }
  }
}
print(todos_positivos([3, 5, -2]))
```

```out
true
```

<details><summary>Ver la respuesta</summary>

La función decide mirando solo el primer número. Un negativo basta para decir "no", pero solo después de ver **todos** se puede decir "sí":

```velo
fn todos_positivos(xs) {
  for x in xs {
    if x <= 0 { return false }
  }
  return true
}
print(todos_positivos([3, 5, -2]), todos_positivos([3, 5]))
```

```out
false true
```

</details>

**2.** Escribe `dividir(a, b)` que lanza un error claro cuando `b` es cero, y un programa que trata ese error.

<details><summary>Ver la respuesta</summary>

```velo
fn dividir(a, b) {
  if b == 0 { throw Error("no se puede dividir {a} entre cero") }
  return a / b
}
for par in [[10, 4], [1, 0]] {
  try { print(dividir(...par)) } catch e { print("Vaya:", e.message) }
}
```

```out
2.5
Vaya: no se puede dividir 1 entre cero
```

</details>

**3.** Este programa debería contar las palabras, pero a veces cuenta de más. ¿Cuándo? ¿Por qué?

```velo
fn contar(s) = s.split(" ").len()
print(contar("buenos días"), contar("buenos  días"), contar(""))
```

```out
2 3 1
```

<details><summary>Ver la respuesta</summary>

Con dos espacios seguidos, `split(" ")` encuentra un texto vacío entre ellos y lo cuenta como palabra. El texto vacío también da 1. El método `words()` ignora los espacios repetidos:

```velo
fn contar(s) = s.words().len()
print(contar("buenos días"), contar("buenos  días"), contar(""))
```

```out
2 2 0
```

</details>

## Resumen

- `try` y `catch` tratan lo que puede fallar. `throw` avisa de que se pidió algo imposible.
- Para cazar un defecto: el caso más pequeño que falla, mirar los valores, entender, arreglar, probar todo de nuevo.
- `assert` hace que el programa se detenga cerca de la causa, y no lejos de ella.
