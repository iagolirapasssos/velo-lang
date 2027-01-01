# Procesar textos

Con listas, mapas y funciones a mano, volvemos a los textos con otra fuerza. Limpiar, contar, buscar y transformar texto es el trabajo de los buscadores, los correctores, los traductores y buena parte de los programas de oficina.

## Partir y unir

`split` corta un texto en una lista. `join` hace lo contrario:

```velo
let linea = "Ana;15;Natal"
let partes = linea.split(";")
print(partes)
let [nombre, edad, ciudad] = partes
print("{nombre}, de {ciudad}, tiene {edad} años")
print(["2027", "01", "15"].join("-"))
```

```out
["Ana", "15", "Natal"]
Ana, de Natal, tiene 15 años
2027-01-15
```

`words()` separa en cualquier cantidad de espacios, y `lines()` separa las líneas. Los tres juntos pueden con casi todo texto organizado:

```velo
let datos = """
Ana;8;9
Beto;5;6
Caio;10;7
"""
for linea in datos.strip().lines() {
  let [nombre, n1, n2] = linea.split(";")
  let promedio = (float(n1) + float(n2)) / 2
  print("{nombre:<6}{promedio:.1f}")
}
```

```out
Ana   8.5
Beto  5.5
Caio  8.5
```

Este formato, con valores separados por un signo, es lo que exportan las hojas de cálculo. En el capítulo 37 verás el módulo `csv`, que se ocupa de los casos difíciles.

## Limpiar antes de comparar

Para una persona, "Bogotá", "bogota" y " BOGOTÁ " son la misma ciudad. Para la computadora, son tres textos. La salida es **normalizar**: llevar todo a una forma única antes de comparar.

```velo
use text
fn normalizar(s) = text.remove_accents(s).lower().words().join(" ")

print(normalizar(" CIUDAD  DE   MÉXICO ") == normalizar("ciudad de mexico"))

let ciudades = ["Lima", "lima ", "Quito", "QUITO", "Bogotá", "bogota"]
print(ciudades.unique().len(), ciudades.map(normalizar).unique().len())
```

```out
true
6 3
```

## Contar palabras

```velo
let fragmento = """
El tiempo le preguntó al tiempo cuánto tiempo tiene el tiempo.
El tiempo le respondió al tiempo que el tiempo tiene tanto tiempo
como tiempo tiene el tiempo.
"""

fn palabras_de(s) {
  var limpio = ""
  for letra in s.lower() { limpio += letra in ".,;:!?\n\"" ? " " : letra }
  return limpio.words()
}

var conteo = {}
for p in palabras_de(fragmento) { conteo[p] = (conteo[p] ?? 0) + 1 }

for [palabra, veces] in sorted(items(conteo), key: par => -par[1]).take(5) {
  print("{palabra:<10} {"█" * veces} {veces}")
}
```

```out
tiempo     ██████████ 10
el         █████ 5
tiene      ███ 3
le         ██ 2
al         ██ 2
```

Con este programa y un libro entero en lugar del trabalenguas, ya podrías hacer una nube de palabras.

## Buscar con patrones

¿Cómo encontrar todos los teléfonos de una página? No sabemos los números, pero sabemos la **forma**: dos cifras entre paréntesis, un espacio, cuatro cifras, un guion y cuatro más.

Para describir formas existe un pequeño lenguaje llamado **expresiones regulares**, o regex. Se usa en casi todos los lenguajes de programación.

| Escribe | Encaja con |
|---|---|
| `\d` | una cifra |
| `\w` | una letra, una cifra o `_` |
| `\s` | un espacio |
| `.` | cualquier carácter |
| `[abc]` | uno de estos |
| `[^abc]` | ninguno de estos |
| `x*` | cero o más veces x |
| `x+` | una o más veces |
| `x?` | cero o una vez |
| `x{2,5}` | de dos a cinco veces |
| `^` y `$` | el comienzo y el final del texto |
| `( )` | un grupo, para separar una parte |

Como la barra tiene un sentido especial en los textos, escribe los patrones con `r"..."`. La `r` dice "déjalo como está":

```velo
use regex
let pagina = "Llama al (55) 3222-1000 o al (33) 9888-7777. Pedido 12345."
print(regex.find_all(r"\(\d{2}\) \d{4}-\d{4}", pagina))
print(regex.find_all(r"\d+", pagina))
```

```out
["(55) 3222-1000", "(33) 9888-7777"]
["55", "3222", "1000", "33", "9888", "7777", "12345"]
```

Con paréntesis, tomas solo las partes que interesan:

```velo
use regex
let texto = "Examen el 12/03/2027 y entrega el 05/04/2027"
for [dia, mes, anio] in regex.find_all(r"(\d{2})/(\d{2})/(\d{4})", texto) {
  print("{anio}-{mes}-{dia}")
}
print(regex.replace(r"\d{4}", texto, "****"))
```

```out
2027-03-12
2027-04-05
Examen el 12/03/**** y entrega el 05/04/****
```

Y para comprobar si un texto tiene **exactamente** la forma pedida, usa `^` y `$`:

```velo
use regex
fn placa_valida(p) = regex.test(r"^[A-Z]{3}\d[A-Z0-9]\d{2}$", p)
print(placa_valida("ABC1D23"), placa_valida("ABC1234"), placa_valida("AB1234"))
```

```out
true true false
```

Un aviso de quien ya sufrió: regex es excelente para formas simples y pésima para formas anidadas, como páginas HTML. Cuando el patrón ocupe dos líneas, probablemente haya un camino mejor.

## Parecido, pero no igual

¿Cómo sabe un buscador que "progamación" era "programación"? Mide la **distancia** entre las palabras: cuántas letras hay que cambiar, poner o quitar para ir de una a otra. En el capítulo 36 construirás ese algoritmo. Por ahora, úsalo ya hecho:

```velo
use text
print(text.levenshtein("progamación", "programación"))

let diccionario = ["programa", "programación", "problema", "progreso", "computadora"]
fn corregir(palabra) = min(diccionario, key: d => text.levenshtein(palabra, d))
print(corregir("progamación"), corregir("conputadroa"))
```

```out
1
programación computadora
```

En tres líneas, un corrector ortográfico.

## Comprimir un texto

Los textos con muchas repeticiones se pueden acortar: en vez de `AAAAAABBB`, escribe `6A3B`.

```velo
fn comprimir(s) {
  var salida = ""
  var i = 0
  while i < len(s) {
    var j = i
    while j < len(s) and s[j] == s[i] { j += 1 }
    salida += "{j - i}{s[i]}"
    i = j
  }
  return salida
}

fn descomprimir(s) {
  var salida = ""
  var numero = ""
  for c in s {
    if c.is_digit() { numero += c }
    else { salida += c * int(numero); numero = "" }
  }
  return salida
}

let dibujo = "AAAAAABBBCCCCCCCCCCD"
let menor = comprimir(dibujo)
print(menor, descomprimir(menor) == dibujo)
print(comprimir("abcdef"))
```

```out
6A3B10C1D true
1a1b1c1d1e1f
```

En el último caso el "comprimido" quedó más largo. Ningún método acorta todos los textos: cada uno apuesta por un tipo de repetición. A las imágenes con grandes zonas de un color les encanta este.

## Ejercicios

**1.** Cuenta cuántas palabras, frases y letras tiene un texto, y cuál es la palabra más larga.

<details><summary>Ver la respuesta</summary>

```velo
use regex
let t = "Aprender lleva tiempo. ¡Pero cada línea cuenta! ¿Vamos a continuar?"
let palabras = regex.find_all(r"[\p{L}]+", t, "gu")
print("Palabras:", len(palabras))
print("Frases:", len(regex.find_all(r"[.!?]", t)))
print("Letras:", palabras.map(p => p.len()).sum())
print("Más larga:", max(palabras, key: p => p.len()))
```

```out
Palabras: 10
Frases: 3
Letras: 53
Más larga: continuar
```

`\p{L}` encaja con cualquier letra, incluso con acento, cuando se usa la opción `u`.

</details>

**2.** Escribe `validar_correo(c)`: algo antes de la `@`, algo después, y al menos un punto después de la `@`.

<details><summary>Ver la respuesta</summary>

```velo
use regex
fn validar_correo(c) = regex.test(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", c)
for c in ["ana@ejemplo.com", "ana.ejemplo.com", "ana@ejemplo", "a b@c.com"] { print(c, validar_correo(c)) }
```

```out
ana@ejemplo.com true
ana.ejemplo.com false
ana@ejemplo false
a b@c.com false
```

Solo enviando un mensaje se descubre si la dirección existe. La prueba sirve para atrapar errores de escritura.

</details>

**3.** El "idioma de la P" pone "p" y repite la vocal después de cada vocal: "casa" se convierte en "capasapa". Escribe el traductor.

<details><summary>Ver la respuesta</summary>

```velo
fn idioma_de_la_p(s) = s.chars().map(c => c.lower() in "aeiou" ? "{c}p{c.lower()}" : c).join("")
print(idioma_de_la_p("casa bonita"))
```

```out
capasapa boponipitapa
```

</details>

## Resumen

- `split`, `lines` y `words` parten. `join` une.
- Normaliza antes de comparar textos escritos por personas.
- Las expresiones regulares describen la forma de lo que buscas.
