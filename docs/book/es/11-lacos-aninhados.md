# Bucles dentro de bucles

Un reloj tiene una aguja dentro de la otra: por cada hora, los minutos dan la vuelta entera. Los bucles pueden hacer lo mismo.

## Filas y columnas

```velo
for fila in 1..=3 {
  for columna in 1..=4 {
    print("({fila},{columna})", end: " ")
  }
  print()
}
```

```out
(1,1) (1,2) (1,3) (1,4)
(2,1) (2,2) (2,3) (2,4)
(3,1) (3,2) (3,3) (3,4)
```

Por **cada** vuelta del bucle de fuera, el de dentro se ejecuta **entero**. Aquí son 3 × 4 = 12 vueltas. El `print()` vacío, fuera del bucle de dentro, salta de línea.

## La tabla de multiplicar entera

```velo
for i in 1..=9 {
  for j in 1..=9 { print("{i * j:>3}", end: " ") }
  print()
}
```

```out
  1   2   3   4   5   6   7   8   9
  2   4   6   8  10  12  14  16  18
  3   6   9  12  15  18  21  24  27
  4   8  12  16  20  24  28  32  36
  5  10  15  20  25  30  35  40  45
  6  12  18  24  30  36  42  48  54
  7  14  21  28  35  42  49  56  63
  8  16  24  32  40  48  56  64  72
  9  18  27  36  45  54  63  72  81
```

Dos líneas de código hicieron 81 cuentas. Pero cuidado: los bucles anidados crecen rápido. Mil por mil ya es un millón de vueltas.

## Dibujar con texto

Los dibujos son un gran entrenamiento, porque el ojo ve el error al momento. La pregunta es siempre la misma: **en la fila número tal, ¿cuántos espacios y cuántos símbolos?**

```velo
let altura = 5
for i in 1..=altura {
  print("*" * i)
}
```

```out
*
**
***
****
*****
```

Un triángulo centrado. En la fila `i` hay `altura - i` espacios y `2 * i - 1` estrellas:

```velo
let altura = 5
for i in 1..=altura {
  print(" " * (altura - i) + "*" * (2 * i - 1))
}
print(" " * (altura - 1) + "|")
```

```out
    *
   ***
  *****
 *******
*********
    |
```

Un marco, en el que cada posición decide qué es:

```velo
let ancho = 12
let alto = 5
for y in 0..alto {
  var linea = ""
  for x in 0..ancho {
    let borde = x == 0 or y == 0 or x == ancho - 1 or y == alto - 1
    linea += borde ? "#" : "."
  }
  print(linea)
}
```

```out
############
#..........#
#..........#
#..........#
############
```

Esta última manera es la más poderosa. En vez de pensar cuántos símbolos vienen, le preguntamos a cada punto (x, y): "¿formas parte del dibujo?". Así pintan las pantallas las tarjetas gráficas. Mira un círculo, usando la distancia al centro:

```velo
let radio = 7
for y in -radio..=radio {
  var linea = ""
  for x in -radio..=radio {
    let distancia = sqrt(x ** 2 + y ** 2)
    linea += distancia <= radio + 0.3 ? "##" : "  "
  }
  print(linea)
}
```

```out
          ##########
      ##################
    ######################
  ##########################
  ##########################
##############################
##############################
##############################
##############################
##############################
  ##########################
  ##########################
    ######################
      ##################
          ##########
```

## Encontrar combinaciones

¿Qué números enteros positivos hasta 20 forman los lados de un triángulo rectángulo, con a² + b² = c²?

```velo
for a in 1..=20 {
  for b in a..=20 {
    for c in b..=20 {
      if a ** 2 + b ** 2 == c ** 2 { print(a, b, c) }
    }
  }
}
```

```out
3 4 5
5 12 13
6 8 10
8 15 17
9 12 15
12 16 20
```

El segundo bucle empieza en `a`, y el tercero en `b`. Así no repetimos el mismo trío en otro orden, y el programa da menos vueltas. Pensar **dónde empezar** un bucle de dentro es un ahorro que siempre se paga.

## Salir de dos bucles a la vez

`break` sale solo del bucle en el que está. Para salir de todos, una salida limpia es usar una función con `return`, que aprendes dentro de poco. Por ahora, una variable de aviso lo resuelve:

```velo
var encontrado = false
for a in 1..100 {
  for b in 1..100 {
    if a * b == 1147 {
      print("{a} x {b}")
      encontrado = true
      break
    }
  }
  if encontrado { break }
}
```

```out
31 x 37
```

## El conjunto de Mandelbrot

Este es uno de los dibujos más bellos de las matemáticas. Cada punto de la pantalla repite una cuenta, y lo que importa es si el resultado explota o se queda quieto. No hace falta entender la cuenta para disfrutarlo: tres bucles y unas pocas líneas hacen surgir una forma de complejidad infinita.

```velo
for fila in 0..21 {
  var texto = ""
  for columna in 0..61 {
    let cx = columna / 61 * 3.2 - 2.2
    let cy = fila / 20 * 2.4 - 1.2
    var x = 0.0
    var y = 0.0
    var vueltas = 0
    while x * x + y * y < 4 and vueltas < 60 {
      [x, y] = [x * x - y * y + cx, 2 * x * y + cy]
      vueltas += 1
    }
    texto += vueltas == 60 ? "#" : vueltas > 8 ? "+" : vueltas > 4 ? "." : " "
  }
  print(texto)
}
```

```out

                                    ......
                                   ....+++..
                                .....+++#++....
                             .......++####++......
                       .......++#+###########+++++..
                  ...........++#################++..
               ...++..++....++###################++..
            ......++#+###+++######################+..
          .....++++###############################...
    ###########################################++....
          .....++++###############################...
            ......++#+###+++######################+..
               ...++..++....++###################++..
                  ...........++#################++..
                       .......++#+###########+++++..
                             .......++####++......
                                .....+++#++....
                                   ....+++..
                                    ......
```

Disminuye el `3.2` y el `2.4` para acercarte, y cambia el `2.2` y el `1.2` para elegir dónde mirar. Siempre hay más detalle.

## Ejercicios

**1.** Dibuja un tablero de ajedrez de 8 por 8, alternando `██` y dos espacios.

<details><summary>Ver la respuesta</summary>

```velo
for y in 0..8 {
  var linea = ""
  for x in 0..8 { linea += (x + y) % 2 == 0 ? "██" : "  " }
  print(linea)
}
```

```out
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
```

La suma de la fila con la columna es par en un color e impar en el otro.

</details>

**2.** Muestra un rombo de altura 9.

<details><summary>Ver la respuesta</summary>

```velo
let medio = 4
for y in -medio..=medio {
  let espacios = abs(y)
  print(" " * espacios + "*" * (2 * (medio - espacios) + 1))
}
```

```out
    *
   ***
  *****
 *******
*********
 *******
  *****
   ***
    *
```

</details>

**3.** Muestra todos los números primos hasta 60.

<details><summary>Ver la respuesta</summary>

```velo
for n in 2..=60 {
  var primo = true
  var d = 2
  while d * d <= n {
    if n % d == 0 { primo = false; break }
    d += 1
  }
  if primo { print(n, end: " ") }
}
print()
```

```out
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59
```

Basta probar divisores hasta la raíz del número. Si `n = a × b`, uno de los dos es menor o igual que la raíz.

</details>

**4.** ¿De cuántas maneras se pueden pagar 100 centavos con monedas de 10, 25 y 50?

<details><summary>Ver la respuesta</summary>

```velo
var formas = 0
for m50 in 0..=2 {
  for m25 in 0..=4 {
    let falta = 100 - m50 * 50 - m25 * 25
    if falta >= 0 and falta % 10 == 0 {
      print("{m50} de 50, {m25} de 25, {falta // 10} de 10")
      formas += 1
    }
  }
}
print(formas, "formas")
```

```out
0 de 50, 0 de 25, 10 de 10
0 de 50, 2 de 25, 5 de 10
0 de 50, 4 de 25, 0 de 10
1 de 50, 0 de 25, 5 de 10
1 de 50, 2 de 25, 0 de 10
2 de 50, 0 de 25, 0 de 10
6 formas
```

No necesitamos un bucle para las monedas de 10: completan lo que falta.

</details>

## Resumen

- El bucle de dentro se ejecuta entero por cada vuelta del de fuera.
- Para dibujar, pregúntale a cada punto si forma parte del dibujo.
- Elige bien dónde empieza el bucle de dentro y evitas trabajo repetido.
