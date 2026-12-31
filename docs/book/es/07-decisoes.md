# Decidir: verdadero, falso e if

Un semáforo decide quién pasa. Un cajero automático decide si entrega el dinero. Decidir es comparar algo y elegir un camino.

## Preguntas de sí o no

Una comparación es una pregunta, y la respuesta es un valor de tipo `bool`: `true` (verdadero) o `false` (falso).

```velo
let edad = 15
print(edad > 18)     # mayor que
print(edad < 18)     # menor que
print(edad >= 15)    # mayor o igual
print(edad <= 10)    # menor o igual
print(edad == 15)    # igual
print(edad != 15)    # diferente
```

```out
false
true
true
false
true
false
```

Atención a la diferencia: `=` **guarda** un valor y `==` **pregunta** si dos valores son iguales.

Los textos también se comparan. El orden es el de los números de las letras, por eso todas las mayúsculas van antes que las minúsculas:

```velo
print("abeja" < "banana")
print("Zorro" < "abeja")
print("Ana" == "ana")
```

```out
true
true
false
```

Para comparar sin fijarse en las mayúsculas, iguala antes los dos lados: `a.lower() == b.lower()`.

## if: si

```velo
let temperatura = 34
if temperatura > 30 {
  print("¡Hace calor!")
  print("Bebe agua.")
}
print("Fin del pronóstico")
```

```out
¡Hace calor!
Bebe agua.
Fin del pronóstico
```

Se lee: "si la temperatura es mayor que 30, haz esto". Las llaves `{ }` marcan el **bloque**, las líneas que solo se ejecutan cuando la respuesta es verdadera. La última línea está fuera del bloque y se ejecuta siempre.

Los espacios al comienzo de las líneas del bloque se llaman **sangría**. El compilador no la exige, pero todo el mundo la usa: muestra a simple vista qué está dentro de qué.

## else: si no

```velo in="7"
let numero = int(input("Escribe un número: "))
if numero % 2 == 0 {
  print("{numero} es par")
} else {
  print("{numero} es impar")
}
```

```out
Escribe un número: 7
7 es impar
```

Se ejecuta uno de los dos bloques, nunca los dos.

## else if: varios caminos

```velo in="6.5"
let nota = float(input("Nota: "))
if nota >= 9 {
  print("Excelente")
} else if nota >= 7 {
  print("Aprobado")
} else if nota >= 5 {
  print("Recuperación")
} else {
  print("Reprobado")
}
```

```out
Nota: 6.5
Recuperación
```

El programa prueba de arriba abajo y se detiene en el **primero** que sea verdadero. El orden importa. Si `nota >= 5` estuviera antes, quien sacó un 10 iría a recuperación.

## Unir preguntas

| Operador | Es verdadero cuando |
|---|---|
| `a and b` | los dos son verdaderos |
| `a or b` | al menos uno es verdadero |
| `not a` | `a` es falso |

```velo
let edad = 16
let tiene_permiso = true
let es_socio = false

print(edad >= 18 or tiene_permiso)
print(es_socio and edad >= 12)
print(not es_socio)
```

```out
true
false
true
```

Un error común es escribir la frase como se habla. En español decimos "si x es 1 o 2". En código, cada lado tiene que ser una pregunta completa:

```velo
let x = 5
print(x == 1 or 2)          # mal: da 2, que cuenta como verdadero
print(x == 1 or x == 2)     # bien
print(x in [1, 2])          # también bien, y más corto
```

```out
2
false
false
```

### Parar antes

`and` y `or` son perezosos. Si el primer lado ya decide la respuesta, el segundo ni se calcula. Eso protege cuentas peligrosas:

```velo
let personas = 0
let gasto = 100
if personas > 0 and gasto / personas > 50 {
  print("Salió caro")
} else {
  print("Todo bien")
}
```

```out
Todo bien
```

## Qué cuenta como falso

En un `if`, algunos valores que no son `bool` también sirven. Cuentan como falso: `false`, `nil`, `0`, `""` y las colecciones vacías. El resto cuenta como verdadero.

```velo in=""
let nombre = input("Tu nombre: ")
if nombre {
  print("¡Hola, {nombre}!")
} else {
  print("No escribiste nada.")
}
```

```out
Tu nombre:
No escribiste nada.
```

## Un if que devuelve un valor

Muchas veces el `if` solo elige entre dos valores. En ese caso puede quedar al lado derecho del `=`:

```velo
let saldo = -20
let situacion = if saldo >= 0 { "positivo" } else { "negativo" }
print("Saldo {situacion}")
```

```out
Saldo negativo
```

Hay además una forma cortita, llamada **ternario**: `pregunta ? si_sí : si_no`.

```velo
let articulos = 3
print("{articulos} {articulos == 1 ? "artículo" : "artículos"}")
```

```out
3 artículos
```

Usa la forma corta para cosas cortas. Cuando no quepa en una mirada, vuelve al `if` completo.

## Decisiones dentro de decisiones

Un `if` puede vivir dentro de otro. Pero muchos niveles se vuelven un laberinto:

```velo
let conectado = true
let tiene_saldo = true
let bloqueado = false

if conectado {
  if not bloqueado {
    if tiene_saldo {
      print("Compra hecha")
    } else { print("Sin saldo") }
  } else { print("Cuenta bloqueada") }
} else { print("Entra en tu cuenta") }
```

```out
Compra hecha
```

El mismo programa, tratando primero lo que impide:

```velo
let conectado = true
let tiene_saldo = true
let bloqueado = false

if not conectado { print("Entra en tu cuenta") }
else if bloqueado { print("Cuenta bloqueada") }
else if not tiene_saldo { print("Sin saldo") }
else { print("Compra hecha") }
```

```out
Compra hecha
```

El mismo resultado, mucho más fácil de leer.

## Ejemplo completo: año bisiesto

Un año es bisiesto cuando es divisible entre 4. Pero los que son divisibles entre 100 no lo son. A menos que sean divisibles entre 400. Las reglas llenas de excepciones son el pan de cada día de quien programa:

```velo
for anio in [2023, 2024, 1900, 2000] {
  let bisiesto = (anio % 4 == 0 and anio % 100 != 0) or anio % 400 == 0
  print(anio, bisiesto ? "es bisiesto" : "no es bisiesto")
}
```

```out
2023 no es bisiesto
2024 es bisiesto
1900 no es bisiesto
2000 es bisiesto
```

El `for` repite el bloque para cada año de la lista. Llega de verdad dentro de tres capítulos.

## Ejercicios

**1.** Pregunta dos números y muestra cuál es el mayor, o avisa que son iguales.

<details><summary>Ver la respuesta</summary>

```velo in="8|8"
let a = float(input("Primero: "))
let b = float(input("Segundo: "))
if a > b { print("El primero es mayor") }
else if b > a { print("El segundo es mayor") }
else { print("Son iguales") }
```

```out
Primero: 8
Segundo: 8
Son iguales
```

</details>

**2.** Arregla la batería del capítulo 3: al ganar 40, no puede pasar de 100.

<details><summary>Ver la respuesta</summary>

```velo
var bateria = 65
bateria += 40
if bateria > 100 { bateria = 100 }
print(bateria)
```

```out
100
```

`bateria = min(bateria + 40, 100)` hace lo mismo en una línea.

</details>

**3.** Pregunta tres lados y di si forman un triángulo. En un triángulo, cada lado es menor que la suma de los otros dos. Si lo forman, di si es equilátero (tres lados iguales), isósceles (dos) o escaleno (ninguno).

<details><summary>Ver la respuesta</summary>

```velo in="5|5|8"
let a = float(input("Lado 1: "))
let b = float(input("Lado 2: "))
let c = float(input("Lado 3: "))

if a >= b + c or b >= a + c or c >= a + b {
  print("No forman un triángulo")
} else if a == b and b == c {
  print("Equilátero")
} else if a == b or b == c or a == c {
  print("Isósceles")
} else {
  print("Escaleno")
}
```

```out
Lado 1: 5
Lado 2: 5
Lado 3: 8
Isósceles
```

</details>

**4.** Una tienda da 10% de descuento en compras de más de 200 y 15% en las de más de 500. Calcula el valor final.

<details><summary>Ver la respuesta</summary>

```velo in="350"
let compra = float(input("Valor de la compra: "))
let descuento = if compra > 500 { 0.15 } else if compra > 200 { 0.10 } else { 0 }
print("Descuento: {descuento:.0%}")
print("Total: $ {compra * (1 - descuento):.2f}")
```

```out
Valor de la compra: 350
Descuento: 10%
Total: $ 315.00
```

</details>

## Resumen

- Las comparaciones dan `true` o `false`.
- `if`, `else if` y `else` eligen un camino, y solo uno.
- `and`, `or` y `not` unen preguntas completas.
- Trata primero los casos que impiden, y el camino principal queda limpio.
