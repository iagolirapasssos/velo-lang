# Elegir con match

Cuando un mismo valor tiene muchas posibilidades, una escalera de `else if` se vuelve repetitiva. Para eso existe `match`, que compara un valor con varios **patrones**.

## Lo básico

```velo in="3"
let dia = int(input("Día de la semana (1 a 7): "))
match dia {
  1 => print("Domingo")
  2 => print("Lunes")
  3 => print("Martes")
  4 => print("Miércoles")
  5 => print("Jueves")
  6 => print("Viernes")
  7 => print("Sábado")
  _ => print("Ese día no existe")
}
```

```out
Día de la semana (1 a 7): 3
Martes
```

El programa mira de arriba abajo y usa la primera línea que encaja. El `_` encaja con cualquier cosa: es el "si no" del `match`, y por eso va al final.

## Varias opciones en la misma línea

La barra `|` quiere decir "o". Y un intervalo como `1..=5` encaja con todos los números del 1 al 5:

```velo
let mes = 7
let estacion = match mes {
  12 | 1 | 2 => "verano"
  3..=5 => "otoño"
  6..=8 => "invierno"
  9..=11 => "primavera"
  _ => "mes inválido"
}
print("En el hemisferio sur, el mes {mes} es {estacion}")
```

```out
En el hemisferio sur, el mes 7 es invierno
```

(Las estaciones cambian cerca del día 21, así que esto es una aproximación.)

Fíjate en que el `match` **devolvió** un valor, guardado en `estacion`. Sirve de las dos maneras: para hacer algo o para elegir un valor.

Sobre los intervalos: `3..=5` incluye el 5, y `3..5` no lo incluye. El signo igual recuerda que el último entra.

## Condiciones

Pon un `if` después del patrón para exigir algo más. Un nombre en el lugar del patrón guarda el valor:

```velo
for edad in [-3, 8, 15, 40, 70] {
  let grupo = match edad {
    n if n < 0 => "edad inválida"
    n if n < 12 => "niñez"
    n if n < 18 => "adolescencia"
    n if n < 60 => "edad adulta"
    _ => "tercera edad"
  }
  print(edad, grupo)
}
```

```out
-3 edad inválida
8 niñez
15 adolescencia
40 edad adulta
70 tercera edad
```

## Por el tipo

El patrón también puede ser un tipo. Es útil cuando un valor puede ser varias cosas:

```velo
for valor in [42, "hola", 2.5, true, nil] {
  let descripcion = match valor {
    nil => "nada"
    bool b => "sí o no: {b}"
    int n => "el entero {n}"
    float f => "el decimal {f}"
    str s => "un texto de {s.len()} letras"
    _ => "otra cosa"
  }
  print(descripcion)
}
```

```out
el entero 42
un texto de 4 letras
el decimal 2.5
sí o no: true
nada
```

## Cuándo usar cada uno

- **`if`** cuando la pregunta es de sí o no, o cuando cada camino prueba una cosa diferente.
- **`match`** cuando miras **un** valor y hay varias formas que puede tener.

`match` sabe hacer más: mirar dentro de listas, mapas y objetos. Cuando lleguen esos temas, volveremos a él.

## Proyecto: calculadora

```velo in="12|/|5"
let a = float(input("Primer número: "))
let operacion = input("Operación (+ - * /): ")
let b = float(input("Segundo número: "))

let resultado = match operacion {
  "+" => a + b
  "-" => a - b
  "*" | "x" => a * b
  "/" if b == 0 => nil
  "/" => a / b
  _ => nil
}

if resultado == nil { print("No puedo hacer esa cuenta") }
else { print("{a} {operacion} {b} = {resultado}") }
```

```out
Primer número: 12
Operación (+ - * /): /
Segundo número: 5
12 / 5 = 2.4
```

Dos cosas para notar. La división tiene dos líneas: la primera, con la condición `b == 0`, impide dividir entre cero. Y `nil` funciona como señal de "no se pudo", que el `if` del final trata de una sola vez.

## Ejercicios

**1.** Pide una letra y di si es vocal, consonante u otra cosa.

<details><summary>Ver la respuesta</summary>

```velo in="E"
let letra = input("Una letra: ").lower()
match letra {
  "a" | "e" | "i" | "o" | "u" => print("Vocal")
  "a"..="z" | "ñ" => print("Consonante")
  _ => print("No es una letra sin acento")
}
```

```out
Una letra: E
Vocal
```

Los intervalos de letras también funcionan. Las vocales van primero, porque el intervalo encajaría con ellas también.

</details>

**2.** Piedra, papel o tijera: dadas dos jugadas, di quién ganó.

<details><summary>Ver la respuesta</summary>

```velo in="piedra|tijera"
let ana = input("Ana: ")
let bia = input("Bia: ")
let vence = match ana {
  "piedra" => "tijera"
  "papel" => "piedra"
  "tijera" => "papel"
  _ => nil
}
if ana == bia { print("Empate") }
else if vence == bia { print("Ganó Ana") }
else { print("Ganó Bia") }
```

```out
Ana: piedra
Bia: tijera
Ganó Ana
```

En vez de escribir las nueve combinaciones, guardamos qué vence cada jugada. Pensar un poco antes acorta el programa.

</details>

**3.** Muestra cuántos días tiene un mes, dado su número y si el año es bisiesto.

<details><summary>Ver la respuesta</summary>

```velo
let mes = 2
let bisiesto = true
let dias = match mes {
  2 => bisiesto ? 29 : 28
  4 | 6 | 9 | 11 => 30
  1..=12 => 31
  _ => nil
}
print(dias)
```

```out
29
```

</details>

## Resumen

- `match` compara un valor con patrones y usa el primero que sirve.
- `|` une opciones, `..=` cubre un intervalo, `_` toma el resto.
- Un patrón puede tener una condición con `if`, y puede ser un tipo.
