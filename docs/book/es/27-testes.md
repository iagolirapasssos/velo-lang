# Pruebas: la red de seguridad

Cambias una línea para mejorar una cosa. ¿Cómo saber que no rompiste otras diez? Probándolas todas, en cada cambio. Nadie tiene paciencia para eso. La computadora sí.

## La primera prueba

Una **prueba automática** es un programa que usa tu programa y comprueba la respuesta:

```velo
use test

fn descuento(precio, porcentaje) = precio * (1 - porcentaje / 100)

test.run("quita el porcentaje del precio", fn() {
  test.equal(descuento(200, 10), 180)
})
test.run("cero por ciento no cambia nada", fn() {
  test.equal(descuento(50, 0), 50)
})
test.summary()
```

```out
  PASS quita el porcentaje del precio
  PASS cero por ciento no cambia nada

2 passed, 0 failed
```

Cada `test.run` tiene un nombre que dice lo que se espera, y un cuerpo que lo comprueba. Veamos fallar una prueba, para reconocer su cara:

```velo
use test
fn mayor(a, b) = a < b ? a : b     # defecto a propósito
test.run("mayor de dos números", fn() {
  test.equal(mayor(3, 8), 8)
})
test.summary()
```

```out
  FAIL mayor de dos números - expected 8 but got 3

0 passed, 1 failed
```

El mensaje dice qué llegó y qué se esperaba. El arreglo queda a la vista.

Las comprobaciones disponibles:

| Función | Pasa cuando |
|---|---|
| `test.equal(obtenido, esperado)` | los dos son iguales |
| `test.not_equal(a, b)` | son diferentes |
| `test.ok(x)` | cuenta como verdadero |
| `test.close(a, b)` | son casi iguales, para los decimales |
| `test.throws(f)` | `f` lanza un error |

## Qué probar

No se puede probar todo. Elige bien:

1. **El caso común.** El uso normal, del día a día.
2. **Los extremos.** Vacío, uno solo, cero, negativo, el mayor posible.
3. **Las fronteras.** Si la regla cambia en 18, prueba 17, 18 y 19.
4. **Lo que debe fallar.** Comprobar que el error ocurre también es probar.
5. **Cada defecto ya encontrado.** Escribe primero la prueba que falla por su culpa, y después arréglalo. Nunca volverá sin avisar.

```velo
use test

fn precio_entrada(edad) {
  if edad < 0 { throw Error("edad negativa") }
  if edad < 6 { return 0 }
  if edad < 18 or edad >= 60 { return 20 }
  return 40
}

test.run("un adulto paga entera", fn() { test.equal(precio_entrada(30), 40) })
test.run("fronteras de las franjas", fn() {
  test.equal([5, 6, 17, 18, 59, 60].map(precio_entrada), [0, 20, 20, 40, 40, 20])
})
test.run("la edad negativa se rechaza", fn() { test.throws(fn() { precio_entrada(-1) }) })
test.summary()
```

```out
  PASS un adulto paga entera
  PASS fronteras de las franjas
  PASS la edad negativa se rechaza

3 passed, 0 failed
```

La prueba de las fronteras vale por diez. La mayoría de los defectos en reglas así es un `<` donde debería haber `<=`.

## Probar primero

Hay quien escribe la prueba **antes** del código. Parece raro, y funciona, porque obliga a decidir qué debe hacer la función antes de pensar en cómo. El ciclo tiene tres pasos cortos:

1. **Rojo:** escribe una prueba de lo que todavía no existe. Falla.
2. **Verde:** escribe el código más simple que la haga pasar.
3. **Limpieza:** mejora el código, con las pruebas garantizando que nada se rompió.

Vamos a hacer así un conversor de números romanos. Primero, lo que queremos:

```velo
use test

fn romano(n) {
  let tabla = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
               [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
  var resto = n
  var salida = ""
  for [valor, letras] in tabla {
    while resto >= valor { salida += letras; resto -= valor }
  }
  return salida
}

test.run("cifras simples", fn() { test.equal([1, 5, 10, 50].map(romano), ["I", "V", "X", "L"]) })
test.run("repetición", fn() { test.equal(romano(3), "III") })
test.run("resta", fn() { test.equal([4, 9, 40, 90].map(romano), ["IV", "IX", "XL", "XC"]) })
test.run("todo junto", fn() { test.equal([1994, 2027].map(romano), ["MCMXCIV", "MMXXVII"]) })
test.summary()
```

```out
  PASS cifras simples
  PASS repetición
  PASS resta
  PASS todo junto

4 passed, 0 failed
```

La primera versión de esta función solo tenía las letras simples, y la prueba de la resta falló. Incluir `CM`, `XC` y compañía en la tabla, en el orden correcto, lo resolvió sin ningún `if` más. Las pruebas mostraron el camino.

## Probar con el azar

Una idea poderosa: en vez de elegir ejemplos, sortea cientos y comprueba una **propiedad** que debe cumplirse siempre. Por ejemplo, cifrar y descifrar devuelve el original:

```velo
use test
use random
random.seed(1)

fn cifrar(texto, clave) = texto.chars().map(l =>
  l in "a"..="z" ? chr((ord(l) - 97 + clave) % 26 + 97) : l).join("")

test.run("descifrar deshace cifrar", fn() {
  for _ in 0..500 {
    let original = random.string(random.int(0, 30))
    let clave = random.int(-100, 100)
    test.equal(cifrar(cifrar(original, clave), -clave), original)
  }
})
test.summary()
```

```out
  PASS descifrar deshace cifrar

1 passed, 0 failed
```

Quinientas pruebas en tres líneas, con casos que nunca se te ocurriría escribir.

## Pruebas en un proyecto

Pon las pruebas en archivos terminados en `_test.velo`, al lado de lo que prueban:

```velo file="medidas.velo"
# medidas.velo
pub fn celsius(f) = (f - 32) * 5 / 9
```

```velo term
# medidas_test.velo
use test
use "./medidas" as medidas
test.run("puntos conocidos", fn() {
  test.equal(medidas.celsius(32), 0)
  test.equal(medidas.celsius(212), 100)
})
```

```out
  PASS puntos conocidos
```

El comando `velo test` las encuentra y las ejecuta todas. Si alguna falla, termina con un código de error, y servicios como GitHub Actions lo usan para impedir que un cambio con defecto entre en el proyecto. El propio VelloScript se hace así: miles de pruebas se ejecutan en cada cambio, y todos los programas de este libro se ejecutan y se comprueban antes de cada publicación.

## Lo que las pruebas no hacen

Las pruebas muestran la presencia de defectos, nunca su ausencia. Si pasan, sabes que aquellos casos funcionan. Si tu propia comprensión del problema está mal, la prueba y el código estarán mal juntos, en perfecta armonía. Conversar con quien va a usar el programa sigue siendo insustituible.

## Ejercicios

**1.** Escribe pruebas para `es_palindromo(texto)`, que ignora espacios, acentos y mayúsculas. Después escribe la función.

<details><summary>Ver la respuesta</summary>

```velo
use test
use text

fn es_palindromo(s) {
  let limpio = [c for c in text.remove_accents(s).lower() if c in "a"..="z" or c.is_digit()].join("")
  return limpio == limpio.reverse()
}

test.run("palabras", fn() { test.ok(es_palindromo("reconocer")); test.ok(not es_palindromo("casa")) })
test.run("frase con acento y puntuación", fn() { test.ok(es_palindromo("Dábale arroz a la zorra el abad.")) })
test.run("vacío y una letra", fn() { test.ok(es_palindromo("")); test.ok(es_palindromo("x")) })
test.summary()
```

```out
  PASS palabras
  PASS frase con acento y puntuación
  PASS vacío y una letra

3 passed, 0 failed
```

</details>

**2.** La función de abajo pasa las pruebas, pero tiene un defecto. Escribe una prueba que lo revele.

```velo
use test
fn mediana(xs) = sorted(xs)[len(xs) // 2]
test.run("impar", fn() { test.equal(mediana([3, 1, 2]), 2) })
test.run("uno solo", fn() { test.equal(mediana([9]), 9) })
test.summary()
```

```out
  PASS impar
  PASS uno solo

2 passed, 0 failed
```

<details><summary>Ver la respuesta</summary>

Con una cantidad par, la mediana es el promedio de los dos del medio: `mediana([1, 2, 3, 4])` debería dar 2,5 y da 3. La lista vacía también se rompe.

```velo
use test
fn mediana(xs) {
  if len(xs) == 0 { throw Error("una lista vacía no tiene mediana") }
  let o = sorted(xs)
  let m = len(o) // 2
  return len(o) % 2 == 1 ? o[m] : (o[m - 1] + o[m]) / 2
}
test.run("impar", fn() { test.equal(mediana([3, 1, 2]), 2) })
test.run("par", fn() { test.equal(mediana([4, 1, 3, 2]), 2.5) })
test.run("vacía", fn() { test.throws(fn() { mediana([]) }) })
test.summary()
```

```out
  PASS impar
  PASS par
  PASS vacía

3 passed, 0 failed
```

</details>

## Resumen

- Una prueba usa tu código y comprueba la respuesta. La computadora repite cuantas veces quieras.
- Prueba lo común, los extremos, las fronteras, los errores y cada defecto ya visto.
- `velo test` ejecuta todos los archivos `_test.velo`.
