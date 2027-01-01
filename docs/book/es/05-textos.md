# Textos

Nombres, mensajes, direcciones, libros enteros: buena parte de lo que tratan los programas es texto. En programación, un texto se llama **string**, porque es una fila de letras colgadas de un hilo.

## Escribir textos

Comillas dobles o simples, da igual, siempre que la de cerrar sea igual a la de abrir. Tener las dos es útil cuando el propio texto lleva comillas:

```velo
print("Hola")
print('Ella dijo "sí"')
print("O'Higgins")
```

```out
Hola
Ella dijo "sí"
O'Higgins
```

Los textos de varias líneas usan tres comillas:

```velo
let poema = """
El programa corre,
la pantalla responde.
¿Quién sabe qué esconde
la próxima línea?
"""
print(poema)
```

```out
El programa corre,
la pantalla responde.
¿Quién sabe qué esconde
la próxima línea?
```

## Caracteres especiales

Dentro de un texto, la barra invertida `\` cambia el sentido de la letra siguiente:

| Escribe | Para obtener |
|---|---|
| `\n` | un salto de línea |
| `\t` | una tabulación, para alinear columnas |
| `\"` | comillas dentro de comillas |
| `\\` | la propia barra |
| `\{` | una llave de verdad |

```velo
print("Primera\nSegunda")
print("Nombre\tEdad\nAna\t30\nBeto\t8")
```

```out
Primera
Segunda
Nombre	Edad
Ana	30
Beto	8
```

## Unir y repetir

El signo `+` pega textos, y `*` los repite:

```velo
let nombre = "Ana"
let apellido = "Souza"
print(nombre + " " + apellido)
print("-" * 20)
print("ja" * 3 + "!")
```

```out
Ana Souza
--------------------
jajaja!
```

Pegar muchos trozos con `+` cansa. Existe una forma mejor.

## Poner valores dentro del texto

Escribe lo que quieras entre llaves `{ }` y VelloScript lo cambia por el valor. Eso se llama **interpolación**:

```velo
let nombre = "Ana"
let edad = 30
print("{nombre} tiene {edad} años.")
print("El año que viene tendrá {edad + 1}.")
```

```out
Ana tiene 30 años.
El año que viene tendrá 31.
```

Dentro de las llaves cabe cualquier cuenta. Después de dos puntos, dices **cómo** mostrar el valor:

```velo
let precio = 1234.5
print("[{precio:.2f}]")    # dos decimales
print("[{42:>8}]")         # 8 espacios, pegado a la derecha
print("[{42:<8}]")         # a la izquierda
print("[{42:^8}]")         # en el centro
print("[{7:03d}]")         # ceros delante
print("[{0.256:.1%}]")     # porcentaje
```

```out
[1234.50]
[      42]
[42      ]
[   42   ]
[007]
[25.6%]
```

Con eso se puede hacer un recibo bien alineado:

```velo
print("{"Artículo":<12}{"Precio":>10}")
print("{"Cuaderno":<12}{18.5:>10.2f}")
print("{"Lápiz":<12}{2:>10.2f}")
print("{"Mochila":<12}{149.9:>10.2f}")
```

```out
Artículo        Precio
Cuaderno         18.50
Lápiz             2.00
Mochila         149.90
```

## Una fila de caracteres

Cada carácter ocupa una posición, y la cuenta empieza en **cero**:

```
 V  e  l  l  o
 0  1  2  3  4
-5 -4 -3 -2 -1
```

Con corchetes, tomas una posición. Los números negativos cuentan desde el final:

```velo
let palabra = "Vello"
print(palabra[0])
print(palabra[4])
print(palabra[-1])
print(len(palabra))
```

```out
V
o
o
5
```

¿Por qué empezar en cero? Porque el índice dice **cuántos pasos andar** desde el comienzo. La primera letra está a cero pasos. Con el tiempo se vuelve natural.

La consecuencia es que la última posición es el tamaño menos uno. Pedir la posición 5 de una palabra de 5 letras es uno de los errores más famosos de la programación. Hasta tiene nombre: error por uno.

## Rebanadas

Dos números separados por `:` toman un pedazo. El primero entra, el segundo no:

```velo
let palabra = "programar"
print(palabra[0:4])
print(palabra[4:9])
print(palabra[:3])    # desde el comienzo
print(palabra[3:])    # hasta el final
print(palabra[::-1])  # al revés
```

```out
prog
ramar
pro
gramar
ramargorp
```

Que el segundo número quede fuera tiene una ventaja: `palabra[:3]` y `palabra[3:]` encajan sin repetir ni perder letras. Y el tamaño de la rebanada es la diferencia entre los dos números.

## Métodos: preguntas y pedidos a un texto

Un **método** es una función que pertenece a un valor. Lo llamas con un punto:

```velo
let frase = "  Aprender es divertido  "
print("[{frase.strip()}]")          # quita los espacios de las puntas
print(frase.strip().upper())        # mayúsculas
print(frase.strip().lower())
print(frase.contains("divertido"))  # ¿existe ese pedazo?
print(frase.strip().find("es"))     # ¿en qué posición?
print(frase.strip().replace_all("divertido", "poderoso"))
```

```out
[Aprender es divertido]
APRENDER ES DIVERTIDO
aprender es divertido
true
9
Aprender es poderoso
```

Los métodos se pueden encadenar, como en `frase.strip().upper()`: el resultado de uno es la entrada del siguiente.

Un texto nunca cambia. Los métodos devuelven un texto **nuevo** y dejan el original como estaba:

```velo
let nombre = "ana"
nombre.upper()
print(nombre)

let grande = nombre.upper()
print(grande)
```

```out
ana
ANA
```

Algunos que usarás mucho:

| Método | Qué hace |
|---|---|
| `s.split(",")` | corta en pedazos, en cada coma |
| `s.words()` | separa las palabras |
| `s.lines()` | separa las líneas |
| `s.starts_with("a")` | ¿empieza con "a"? |
| `s.ends_with("z")` | ¿termina con "z"? |
| `s.count("a")` | cuántas veces aparece |
| `s.is_digit()` | ¿tiene solo cifras? |
| `s.capitalize()` | primera letra en mayúscula |

## Texto que parece número

`"5"` y `5` son cosas diferentes. El primero es un dibujo de la cifra, el segundo es una cantidad. Mezclar los dos da error:

```velo fail
print("5" - 2)
```

```out
Runtime error: No se puede hacer text "5" - int. Un texto no es un número: conviértelo antes con int(x) o float(x).
  --> main.velo:1
```

Para convertir, usa `int`, `float` y `str`:

```velo
print(int("5") - 2)
print(float("2.5") * 2)
print(str(100).len())    # ¿cuántas cifras tiene 100?
```

```out
3
5
3
```

Solo `+` acepta la mezcla, porque con texto quiere decir "unir":

```velo
print("5" + 2)
print(5 + 2)
```

```out
52
7
```

## Las letras también son números

Por dentro, cada carácter tiene un número, definido por un estándar mundial llamado **Unicode**. `ord` muestra el número y `chr` hace el camino de vuelta:

```velo
print(ord("A"), ord("B"), ord("a"))
print(chr(65), chr(241), chr(937))
```

```out
65 66 97
A ñ Ω
```

Como `A` es 65, `B` es 66 y así sucesivamente, se pueden hacer cuentas con letras. Aquí, la tercera letra después de C:

```velo
print(chr(ord("C") + 3))
```

```out
F
```

Guarda esta idea. En el capítulo sobre bucles se convierte en una máquina de mensajes secretos.

## Ejercicios

**1.** Dado un nombre completo, muestra solo el primer nombre, en mayúsculas.

<details><summary>Ver la respuesta</summary>

```velo
let completo = "maría clara silva"
let primero = completo.words()[0]
print(primero.upper())
```

```out
MARÍA
```

</details>

**2.** Un palíndromo es una palabra que queda igual al revés, como "reconocer". Muestra `true` o `false` para una palabra.

<details><summary>Ver la respuesta</summary>

```velo
let palabra = "reconocer"
print(palabra == palabra[::-1])
```

```out
true
```

El signo `==` pregunta si dos valores son iguales. Es el tema de la próxima parte del libro.

</details>

**3.** Muestra un teléfono guardado como `"5512345678"` con el formato `(55) 1234-5678`.

<details><summary>Ver la respuesta</summary>

```velo
let telefono = "5512345678"
print("({telefono[0:2]}) {telefono[2:6]}-{telefono[6:]}")
```

```out
(55) 1234-5678
```

</details>

**4.** Oculta un correo electrónico, mostrando solo la primera letra y lo que viene después de la `@`.

<details><summary>Ver la respuesta</summary>

```velo
let correo = "carolina@ejemplo.com"
let arroba = correo.find("@")
print(correo[0] + "*" * (arroba - 1) + correo[arroba:])
```

```out
c*******@ejemplo.com
```

</details>

## Resumen

- `{ }` pone valores dentro de un texto, y `:` elige el formato.
- Las posiciones empiezan en cero. Las rebanadas incluyen el comienzo y excluyen el final.
- Los métodos devuelven textos nuevos. El original no cambia.
- Convierte con `int`, `float` y `str`.
