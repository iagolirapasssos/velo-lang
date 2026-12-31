# Recorrer: for

Contar de un número a otro y pasar por cada elemento de una lista son las repeticiones más comunes. `for` hace las dos sin que cuides del contador.

## De un número a otro

```velo
for i in 1..=5 {
  print("Vuelta", i)
}
```

```out
Vuelta 1
Vuelta 2
Vuelta 3
Vuelta 4
Vuelta 5
```

`for` crea la variable `i`, le da cada valor del intervalo y ejecuta el bloque. No hay manera de olvidar el paso, ni de que el bucle sea infinito.

| Escribe | Valores |
|---|---|
| `0..5` | 0, 1, 2, 3, 4 |
| `1..=5` | 1, 2, 3, 4, 5 |
| `0..=20 step 5` | 0, 5, 10, 15, 20 |
| `5..0 step -1` | 5, 4, 3, 2, 1 |

```velo
for i in 0..=20 step 5 { print(i, end: " ") }
print()
for i in 5..0 step -1 { print(i, end: " ") }
print("¡Despegue!")
```

```out
0 5 10 15 20
5 4 3 2 1 ¡Despegue!
```

Compáralo con el `while` del capítulo pasado. La suma del 1 al 100 queda así:

```velo
var suma = 0
for n in 1..=100 { suma += n }
print(suma)
```

```out
5050
```

Cuando no uses el número, dale el nombre `_`, que quiere decir "no me importa":

```velo
for _ in 0..3 { print("¡Viva!") }
```

```out
¡Viva!
¡Viva!
¡Viva!
```

## Los elementos de una lista

Una **lista** guarda varios valores entre corchetes. `for` pasa por todos:

```velo
let frutas = ["manzana", "banana", "mango"]
for fruta in frutas {
  print("Me gusta: {fruta}")
}
```

```out
Me gusta: manzana
Me gusta: banana
Me gusta: mango
```

Con dos nombres, recibes también la posición:

```velo
let podio = ["Ana", "Beto", "Caio"]
for posicion, nombre in podio {
  print("Puesto {posicion + 1}: {nombre}")
}
```

```out
Puesto 1: Ana
Puesto 2: Beto
Puesto 3: Caio
```

## Las letras de un texto

También se puede recorrer un texto:

```velo
let frase = "programar es pensar"
var vocales = 0
for letra in frase {
  if letra in "aeiouáéíóúü" { vocales += 1 }
}
print("{vocales} vocales")
```

```out
6 vocales
```

El operador `in` pregunta "¿está dentro?". Funciona con textos, listas e intervalos.

## Recetas con bucles

Casi todo lo que se hace con un bucle es una de estas recetas. Aprende a reconocerlas.

**Contar** los que pasan una prueba:

```velo
let notas = [7.5, 4, 9, 6, 3.5]
var aprobados = 0
for nota in notas { if nota >= 6 { aprobados += 1 } }
print(aprobados)
```

```out
3
```

**Acumular** una suma o un producto:

```velo
var factorial = 1
for i in 1..=6 { factorial *= i }
print(factorial)
```

```out
720
```

**Encontrar el mejor**, guardando el campeón hasta ahora:

```velo
let palabras = ["sol", "computadora", "río", "algoritmo"]
var mas_larga = ""
for palabra in palabras {
  if len(palabra) > len(mas_larga) { mas_larga = palabra }
}
print(mas_larga)
```

```out
computadora
```

**Buscar**, saliendo en cuanto se encuentra:

```velo
var hallado = nil
for n in 2..100 {
  if n % 7 == 0 and n % 5 == 3 { hallado = n; break }
}
print("Encontré:", hallado)
```

```out
Encontré: 28
```

**Construir** algo nuevo, pieza por pieza:

```velo
var sin_vocales = ""
for letra in "lenguaje" {
  if letra not in "aeiou" { sin_vocales += letra }
}
print(sin_vocales)
```

```out
lngj
```

## Mensajes secretos

Julio César enviaba cartas cambiando cada letra por la que venía tres posiciones más adelante en el alfabeto. La A se vuelve D, la B se vuelve E, y al final la X se vuelve A. Tenemos todo lo que hace falta:

```velo
let mensaje = "ATACAR AL AMANECER"
let clave = 3
var cifrado = ""
for letra in mensaje {
  if letra in "A"..="Z" {
    let posicion = ord(letra) - ord("A")         # A es 0, B es 1...
    let nueva = (posicion + clave) % 26          # después de la Z vuelve a la A
    cifrado += chr(ord("A") + nueva)
  } else {
    cifrado += letra                             # los espacios quedan como están
  }
}
print(cifrado)
```

```out
DWDFDU DO DPDQHFHU
```

El `% 26` hace que el alfabeto dé la vuelta, como un reloj. Para descifrar, usa la clave `-3`: el resto en VelloScript es siempre positivo cuando el divisor es positivo, así que la vuelta hacia atrás también funciona.

Este cifrado es un juguete. Solo hay 25 claves posibles, y cualquiera puede probarlas todas. En el capítulo sobre seguridad verás cómo se protege un mensaje de verdad.

## Ejercicios

**1.** Muestra los números del 1 al 30. Para los múltiplos de 3 muestra "Fizz", para los de 5 "Buzz" y para los de ambos "FizzBuzz". Es la pregunta más famosa de las entrevistas de trabajo.

<details><summary>Ver la respuesta</summary>

```velo
for n in 1..=30 {
  let texto = match [n % 3, n % 5] {
    [0, 0] => "FizzBuzz"
    [0, _] => "Fizz"
    [_, 0] => "Buzz"
    _ => str(n)
  }
  print(texto, end: " ")
}
print()
```

```out
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz 16 17 Fizz 19 Buzz Fizz 22 23 Fizz Buzz 26 Fizz 28 29 FizzBuzz
```

El caso de los dos tiene que ir primero. Con `if` funciona igual.

</details>

**2.** Muestra todos los divisores de un número y di si es primo.

<details><summary>Ver la respuesta</summary>

```velo
let n = 36
var cuantos = 0
for d in 1..=n {
  if n % d == 0 { print(d, end: " "); cuantos += 1 }
}
print()
print(cuantos == 2 ? "Es primo" : "No es primo")
```

```out
1 2 3 4 6 9 12 18 36
No es primo
```

</details>

**3.** Los números de Fibonacci empiezan con 0 y 1, y cada uno es la suma de los dos anteriores. Muestra los 15 primeros.

<details><summary>Ver la respuesta</summary>

```velo
var a = 0
var b = 1
for _ in 0..15 {
  print(a, end: " ")
  [a, b] = [b, a + b]
}
print()
```

```out
0 1 1 2 3 5 8 13 21 34 55 89 144 233 377
```

</details>

**4.** Cuenta cuántas veces aparece cada vocal en "el murciélago bebió café", sin importar los acentos.

<details><summary>Ver la respuesta</summary>

```velo
use text
let frase = text.remove_accents("el murciélago bebió café")
for vocal in "aeiou" { print(vocal, frase.count(vocal)) }
```

```out
a 2
e 4
i 2
o 2
u 1
```

</details>

## Resumen

- `for x in ...` recorre intervalos, listas y textos.
- `..` no incluye el final, `..=` lo incluye, `step` cambia el paso.
- Contar, acumular, encontrar el mejor, buscar y construir: casi todo bucle es uno de esos.
