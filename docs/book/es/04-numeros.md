# Números y cuentas

La computadora nació para hacer cuentas. En este capítulo aprendes a pedírselas, y también a desconfiar de algunas respuestas.

## Los operadores

```velo
print(7 + 2)    # suma
print(7 - 2)    # resta
print(7 * 2)    # multiplicación
print(7 / 2)    # división
print(7 // 2)   # división entera: cuántas veces cabe
print(7 % 2)    # resto de la división entera
print(7 ** 2)   # potencia: 7 elevado a 2
```

```out
9
5
14
3.5
3
1
49
```

Las cuatro primeras las conoces. Las otras tres son menos famosas y muy útiles.

`//` responde "¿cuántas veces cabe entero?" y `%` responde "¿cuánto sobra?". Piensa en repartir 17 caramelos entre 5 niños:

```velo
let caramelos = 17
let ninos = 5
print("Cada uno recibe", caramelos // ninos)
print("Sobran", caramelos % ninos)
```

```out
Cada uno recibe 3
Sobran 2
```

El resto aparece en todas partes. Un número es par cuando el resto entre 2 es cero. La última cifra de un número es el resto entre 10. Las horas del reloj son un resto entre 24:

```velo
print(10 % 2, 11 % 2)
print(4738 % 10)
print("Dentro de 30 horas serán las", (18 + 30) % 24)
```

```out
0 1
8
Dentro de 30 horas serán las 0
```

## El orden de las cuentas

Vale la regla de la escuela: primero las potencias, después las multiplicaciones y divisiones, después las sumas y restas. Los paréntesis se saltan la fila.

```velo
print(2 + 3 * 4)
print((2 + 3) * 4)
print(10 - 4 - 3)
print(2 ** 3 ** 2)
```

```out
14
20
3
512
```

En operaciones del mismo nivel, la cuenta va de izquierda a derecha. La excepción es la potencia, que va de derecha a izquierda: `2 ** 3 ** 2` es `2 ** 9`. En la duda, pon paréntesis. No cuestan nada y ayudan a quien lee.

## Ejemplo: pasar segundos a horas

¿Cuánto tiempo son 10 mil segundos? Una hora tiene 3600 segundos, así que usamos `//` para las horas y `%` para lo que sobra:

```velo
let total = 10_000
let horas = total // 3600
let resto = total % 3600
let minutos = resto // 60
let segundos = resto % 60
print(horas, "h", minutos, "min", segundos, "s")
```

```out
2 h 46 min 40 s
```

Esa pareja, división entera y resto, resuelve también el cambio en billetes, la posición en una tabla y la conversión entre bases numéricas.

## Funciones para números

Algunas funciones ya vienen listas:

```velo
print(abs(-8))            # sin el signo
print(round(3.7))         # redondea
print(round(3.14159, 2))  # con 2 decimales
print(floor(3.7), ceil(3.2))  # hacia abajo, hacia arriba
print(min(4, 9, 2), max(4, 9, 2))
print(sqrt(81))           # raíz cuadrada
print(clamp(130, 0, 100)) # lo mantiene entre 0 y 100
```

```out
8
4
3.14
3 4
2 9
9
100
```

Otras viven en **módulos**, que son cajas de herramientas. Para abrir una caja, escribe `use` al comienzo del programa. El módulo `math` tiene las herramientas de matemáticas:

```velo
use math
print(math.pi)
print(math.hypot(3, 4))     # diagonal de un rectángulo de 3 por 4
print(math.gcd(24, 36))     # máximo común divisor
print(math.factorial(5))    # 1 * 2 * 3 * 4 * 5
print(math.is_prime(97))
```

```out
3.14159265358979
5
12
120
true
```

El punto de `math.pi` se lee "el `pi` que está dentro de `math`".

## La sorpresa de los decimales

Ejecuta este programa y asómbrate un poco:

```velo
print(0.1 + 0.2 == 0.3)
print("{0.1 + 0.2:.20f}")
```

```out
false
0.30000000000000004441
```

¿Se equivocó la computadora? No exactamente. Guarda los números en base 2, y 0,1 en base 2 es un número periódico que nunca termina, como 1/3 en nuestra base 10. Guarda la mejor aproximación que cabe, y las pequeñas sobras aparecen en la suma. Esto pasa en casi todos los lenguajes.

En la práctica, dos actitudes lo resuelven:

**Para comparar,** pregunta si los números son casi iguales:

```velo
use math
print(math.is_close(0.1 + 0.2, 0.3))
```

```out
true
```

**Para el dinero,** cuenta centavos, que son enteros. Los enteros son exactos:

```velo
let precio_en_centavos = 1990
let cantidad = 3
let total = precio_en_centavos * cantidad
print("$ {total / 100:.2f}")
```

```out
$ 59.70
```

La parte `:.2f` dentro de las llaves pide dos decimales. El próximo capítulo explica esa forma de armar textos.

## Números grandes

Los enteros comunes son exactos hasta poco más de 9 mil billones (9007199254740991). Para pasar de ahí sin perder ninguna cifra, usa `bigint`:

```velo
print(2 ** 100)
print(bigint(2) ** bigint(100))
```

```out
1.2676506002282294e+30
1267650600228229401496703205376
```

El primer resultado es aproximado y aparece en **notación científica**: `1.26e+30` quiere decir 1,26 por 10 elevado a 30. El segundo tiene todas las cifras.

## Números al azar

Los juegos y las simulaciones necesitan suerte. El módulo `random` se encarga de eso:

```velo live
use random
print("Dado:", random.int(1, 6))
print("Moneda:", random.choice(["cara", "cruz"]))
print("Lotería:", random.sample(list(1..=60), 6))
```

Ejecútalo varias veces: cada vez sale un resultado. Cuando necesites repetir la misma suerte, para probar un programa, dale una **semilla**:

```velo
use random
random.seed(42)
print(random.int(1, 6), random.int(1, 6), random.int(1, 6))
```

```out
4 3 6
```

Con la misma semilla, la secuencia es siempre la misma. En el fondo, la computadora no sortea: hace cuentas enredadas a partir de un número inicial.

## Ejercicios

**1.** Una pizza tiene 8 porciones. Hay 5 personas y 3 pizzas. ¿Cuántas porciones come cada una y cuántas sobran?

<details><summary>Ver la respuesta</summary>

```velo
let porciones = 3 * 8
print("Cada una:", porciones // 5, "Sobran:", porciones % 5)
```

```out
Cada una: 4 Sobran: 4
```

</details>

**2.** Convierte 86 grados Fahrenheit a Celsius. La fórmula es (F - 32) × 5 / 9.

<details><summary>Ver la respuesta</summary>

```velo
let f = 86
let c = (f - 32) * 5 / 9
print("{f} °F son {c} °C")
```

```out
86 °F son 30 °C
```

Sin los paréntesis, el programa haría primero 32 × 5 / 9 y la respuesta saldría mal.

</details>

**3.** Dado el número 4738, muestra cada cifra por separado, usando solo `//` y `%`.

<details><summary>Ver la respuesta</summary>

```velo
let n = 4738
print(n // 1000, n // 100 % 10, n // 10 % 10, n % 10)
```

```out
4 7 3 8
```

</details>

**4.** Un cajero automático tiene billetes de 100, 50, 20 y 10. ¿Cuántos de cada uno debe entregar para 280, usando el menor número de billetes?

<details><summary>Ver la respuesta</summary>

```velo
var importe = 280
print("100:", importe // 100)
importe %= 100
print("50:", importe // 50)
importe %= 50
print("20:", importe // 20)
importe %= 20
print("10:", importe // 10)
```

```out
100: 2
50: 1
20: 1
10: 1
```

</details>

## Resumen

- `//` dice cuántas veces cabe. `%` dice cuánto sobra.
- Los paréntesis deciden el orden.
- Los decimales son aproximados: compara con `math.is_close` y guarda el dinero en centavos.
- Los módulos se abren con `use`.
