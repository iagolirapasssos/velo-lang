# Conversar con la persona

Hasta ahora los valores estaban escritos en el código. Los programas de verdad reciben información de fuera: del teclado, de un archivo, de internet. Vamos a empezar por el teclado.

## Preguntar

La función `input` muestra una pregunta, espera a que la persona escriba y pulse Enter, y devuelve lo que se escribió:

```velo in="Ana"
let nombre = input("¿Cómo te llamas? ")
print("¡Mucho gusto, {nombre}!")
```

```out
¿Cómo te llamas? Ana
¡Mucho gusto, Ana!
```

Al ejecutarlo en el libro, la pregunta aparece en la propia ventana, con un lugar para responder. Debajo de cada programa ves un ejemplo de conversación.

## Todo lo que se escribe es texto

`input` siempre devuelve texto, incluso cuando la persona escribe un número. Este programa se equivoca en la cuenta de un modo clásico:

```velo in="5|3"
let a = input("Primer número: ")
let b = input("Segundo número: ")
print("Suma:", a + b)
```

```out
Primer número: 5
Segundo número: 3
Suma: 53
```

El `+` unió dos textos. Convierte antes de hacer cuentas:

```velo in="5|3"
let a = int(input("Primer número: "))
let b = int(input("Segundo número: "))
print("Suma:", a + b)
```

```out
Primer número: 5
Segundo número: 3
Suma: 8
```

`int(input(...))` funciona de dentro hacia fuera: primero pregunta, después convierte la respuesta.

Usa `int` para enteros y `float` para números que pueden tener decimales. En muchos países la gente escribe una coma, así que conviene cambiarla antes de convertir:

```velo in="1,75"
let respuesta = input("¿Cuánto mides, en metros? ")
let altura = float(respuesta.replace_all(",", "."))
print("Mides {altura * 100:.0f} centímetros.")
```

```out
¿Cuánto mides, en metros? 1,75
Mides 175 centímetros.
```

## ¿Y si la persona escribe mal?

La gente escribe "veinte" donde el programa espera 20. Mira lo que pasa:

```velo fail in="veinte"
let edad = int(input("Tu edad: "))
print("El año que viene:", edad + 1)
```

```out
Tu edad: veinte
Runtime error: int("veinte"): not a number
  --> main.velo:1
```

El programa se detiene. En el capítulo sobre errores aprenderás a pedirlo de nuevo con educación. Por ahora, guarda la lección: **todo lo que viene de fuera puede venir mal.**

## Mostrar mejor

`print` acepta dos ajustes. `sep` cambia lo que va entre los valores, y `end` cambia lo que va al final, que normalmente es un salto de línea:

```velo
print(2026, 12, 31, sep: "/")
print("Cargando", end: "")
print("...", end: "")
print(" ¡listo!")
```

```out
2026/12/31
Cargando... ¡listo!
```

## Entrada, proceso, salida

Casi todo programa tiene tres partes: recibe datos, trabaja con ellos y muestra un resultado. Separar las tres deja el código fácil de leer. Compáralo con una cocina: primero reúnes los ingredientes, después cocinas, y solo entonces sirves.

```velo in="70|1.75"
# entrada
let peso = float(input("Peso en kg: "))
let altura = float(input("Altura en m: "))

# proceso
let imc = peso / altura ** 2

# salida
print("El índice de masa corporal es {imc:.1f}")
```

```out
Peso en kg: 70
Altura en m: 1.75
El índice de masa corporal es 22.9
```

Si mañana el peso viene de una balanza conectada a la computadora, solo cambia la primera parte. Si el resultado va a una pantalla bonita, solo la última. La cuenta queda intacta.

## Proyecto: presupuesto de un viaje

Vamos a reunir lo que vimos. El programa pregunta la distancia, el consumo del auto y el precio del combustible, y calcula el gasto de un viaje de ida y vuelta repartido entre las personas:

```velo in="180|12|1.45|4"
print("=== Presupuesto de viaje ===")
let distancia = float(input("Distancia solo de ida (km): "))
let consumo = float(input("Km por litro del auto: "))
let precio = float(input("Precio del litro ($): "))
let personas = int(input("¿Cuántas personas? "))

let litros = distancia * 2 / consumo
let gasto = litros * precio

print()
print("Combustible: {litros:.1f} litros")
print("Gasto total: $ {gasto:.2f}")
print("Por persona: $ {gasto / personas:.2f}")
```

```out
=== Presupuesto de viaje ===
Distancia solo de ida (km): 180
Km por litro del auto: 12
Precio del litro ($): 1.45
¿Cuántas personas? 4

Combustible: 30.0 litros
Gasto total: $ 43.50
Por persona: $ 10.88
```

Lee el programa con calma y busca las tres partes. Después piensa: ¿qué más entra en un viaje? Peajes, comida. Agrega una pregunta e incluye el valor en la cuenta.

## Ejercicios

**1.** Pregunta el año de nacimiento y muestra la edad que la persona cumple en 2027.

<details><summary>Ver la respuesta</summary>

```velo in="2012"
let anio = int(input("¿En qué año naciste? "))
print("En 2027 cumples {2027 - anio} años.")
```

```out
¿En qué año naciste? 2012
En 2027 cumples 15 años.
```

</details>

**2.** Pregunta una palabra y muestra cuántas letras tiene, la primera, la última y la palabra al revés.

<details><summary>Ver la respuesta</summary>

```velo in="girasol"
let palabra = input("Escribe una palabra: ")
print("Letras:", len(palabra))
print("Primera:", palabra[0], " Última:", palabra[-1])
print("Al revés:", palabra[::-1])
```

```out
Escribe una palabra: girasol
Letras: 7
Primera: g  Última: l
Al revés: losarig
```

</details>

**3.** Haz un generador de historias: pregunta un nombre, un lugar, un animal y un número, y encaja todo en un texto divertido.

<details><summary>Ver una respuesta</summary>

```velo in="Caio|la biblioteca|pato|37"
let nombre = input("Un nombre: ")
let lugar = input("Un lugar: ")
let animal = input("Un animal: ")
let numero = input("Un número: ")

print("""
{nombre} entró en {lugar} sin hacer ruido.
Dentro, {numero} {animal}s usaban gafas oscuras.
"Cierra la puerta", dijo el más grande. "Estamos en una reunión."
""")
```

```out
Un nombre: Caio
Un lugar: la biblioteca
Un animal: pato
Un número: 37
Caio entró en la biblioteca sin hacer ruido.
Dentro, 37 patos usaban gafas oscuras.
"Cierra la puerta", dijo el más grande. "Estamos en una reunión."
```

</details>

## Resumen

- `input` devuelve siempre texto. Convierte con `int` o `float`.
- `sep` y `end` ajustan `print`.
- Separa el programa en entrada, proceso y salida.

Con esto termina la primera parte. Ya sabes guardar valores, hacer cuentas, armar textos y conversar. Falta lo que hace listo a un programa: **elegir** qué hacer.
