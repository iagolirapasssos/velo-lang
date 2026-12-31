# Repetir: while y loop

Hacer una cuenta una vez no impresiona. Hacer un millón, sin errores ni quejas, sí. Repetir es lo que mejor hace una computadora.

## while: mientras

```velo
var cuenta = 5
while cuenta > 0 {
  print(cuenta)
  cuenta -= 1
}
print("¡Despegue!")
```

```out
5
4
3
2
1
¡Despegue!
```

Se lee: "**mientras** la cuenta sea mayor que cero, haz esto". El programa prueba la pregunta, ejecuta el bloque y vuelve a probar. Cuando la respuesta es falsa, sigue adelante. Cada vuelta se llama **iteración**.

Todo bucle de este tipo tiene tres piezas:

1. **El comienzo:** `var cuenta = 5`
2. **La pregunta:** `cuenta > 0`
3. **El paso que lleva al final:** `cuenta -= 1`

Olvida la tercera y el programa nunca termina. Eso se llama **bucle infinito**. Si te pasa en la terminal, pulsa Ctrl+C. Aquí en el libro, pulsa **Detener**.

## Acumular

Una de las recetas más usadas de la programación: una variable que va juntando resultados. ¿Cuánto da la suma del 1 al 100?

```velo
var suma = 0
var n = 1
while n <= 100 {
  suma += n
  n += 1
}
print(suma)
```

```out
5050
```

Se cuenta que el matemático Gauss, todavía niño, encontró esa respuesta en segundos al notar que 1+100, 2+99, 3+98 dan siempre 101. Son 50 parejas, entonces 50 × 101:

```velo
print(50 * 101)
```

```out
5050
```

La computadora gana por la fuerza, y la persona gana por la idea. Los mejores programas usan las dos cosas.

## Cuando no se sabe cuántas vueltas serán

`while` brilla cuando el número de repeticiones depende de lo que pasa. ¿Cuántos años hacen falta para duplicar un dinero que rinde 8% al año?

```velo
var dinero = 1000.0
var anios = 0
while dinero < 2000 {
  dinero *= 1.08
  anios += 1
}
print("{anios} años, con $ {dinero:.2f}")
```

```out
10 años, con $ 2158.92
```

## Repetir hasta que la respuesta sirva

Ahora podemos insistir con quien escribe mal:

```velo in="200|-5|35"
var edad = int(input("Tu edad: "))
while edad < 0 or edad > 130 {
  print("Esa edad no parece correcta.")
  edad = int(input("Tu edad: "))
}
print("¡Gracias! {edad} años.")
```

```out
Tu edad: 200
Esa edad no parece correcta.
Tu edad: -5
Esa edad no parece correcta.
Tu edad: 35
¡Gracias! 35 años.
```

## loop y break

A veces es más natural decidir la salida en **medio** del camino. `loop` repite para siempre, y `break` sale:

```velo in="pan|leche|café|"
var cuantos = 0
loop {
  let articulo = input("Artículo (vacío para terminar): ")
  if articulo == "" { break }
  cuantos += 1
  print("  {cuantos}. {articulo}")
}
print("{cuantos} artículos en la lista")
```

```out
Artículo (vacío para terminar): pan
  1. pan
Artículo (vacío para terminar): leche
  2. leche
Artículo (vacío para terminar): café
  3. café
Artículo (vacío para terminar):
3 artículos en la lista
```

## continue: saltar a la próxima vuelta

`continue` abandona la vuelta actual y empieza la siguiente:

```velo
var n = 0
while n < 10 {
  n += 1
  if n % 3 == 0 { continue }   # salta los múltiplos de 3
  print(n, end: " ")
}
print()
```

```out
1 2 4 5 7 8 10
```

Cuidado con el orden: `n += 1` tiene que venir **antes** del `continue`. Si viniera después, el programa quedaría atrapado en el 3 para siempre.

## La conjetura de Collatz

Elige un número. Si es par, divídelo entre 2. Si es impar, multiplícalo por 3 y súmale 1. Repite. ¿Llegas siempre a 1?

```velo in="27"
var n = int(input("Empieza con: "))
var pasos = 0
var mayor = n
while n != 1 {
  n = if n % 2 == 0 { n // 2 } else { 3 * n + 1 }
  pasos += 1
  mayor = max(mayor, n)
}
print("Llegó a 1 en {pasos} pasos. El mayor fue {mayor}.")
```

```out
Empieza con: 27
Llegó a 1 en 111 pasos. El mayor fue 9232.
```

Nadie en el mundo sabe demostrar que esto siempre termina. Ya se probó con números gigantescos y nunca falló, pero probar no es demostrar. Seis líneas de código y estás en la frontera de las matemáticas.

## Ejercicios

**1.** Muestra la tabla del 7 usando `while`.

<details><summary>Ver la respuesta</summary>

```velo
var i = 1
while i <= 10 {
  print("7 x {i} = {7 * i}")
  i += 1
}
```

```out
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

</details>

**2.** Pide números hasta que la persona escriba 0 y muestra su promedio.

<details><summary>Ver la respuesta</summary>

```velo in="7|8|9.5|0"
var suma = 0.0
var cuantos = 0
loop {
  let n = float(input("Número (0 termina): "))
  if n == 0 { break }
  suma += n
  cuantos += 1
}
if cuantos > 0 { print("Promedio: {suma / cuantos:.2f}") }
else { print("Ningún número") }
```

```out
Número (0 termina): 7
Número (0 termina): 8
Número (0 termina): 9.5
Número (0 termina): 0
Promedio: 8.17
```

El `if` del final evita dividir entre cero cuando la persona se rinde enseguida.

</details>

**3.** Cuenta cuántas cifras tiene un número, usando `//` entre 10.

<details><summary>Ver la respuesta</summary>

```velo
var n = 9035768
var cifras = 0
while n > 0 {
  n //= 10
  cifras += 1
}
print(cifras)
```

```out
7
```

</details>

**4.** El máximo común divisor de dos números sale de un algoritmo de 2300 años, el de Euclides: mientras el segundo no sea cero, cambia la pareja (a, b) por (b, resto de a entre b). Cuando b sea cero, la respuesta es a. Escríbelo.

<details><summary>Ver la respuesta</summary>

```velo
var a = 252
var b = 198
while b != 0 {
  print(a, b)
  [a, b] = [b, a % b]
}
print("MCD:", a)
```

```out
252 198
198 54
54 36
36 18
MCD: 18
```

</details>

## Resumen

- `while` repite mientras la pregunta sea verdadera.
- Asegúrate de que algo dentro del bucle lleve al final.
- `loop` con `break` sirve cuando la salida está en medio. `continue` salta a la próxima vuelta.
- Sumar en una variable en cada vuelta es acumular.
