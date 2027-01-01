# Funciones: enseñar palabras nuevas

Usas funciones desde la primera página: `print`, `len`, `round`. Ahora vas a crear las tuyas. Crear una función es enseñarle una palabra nueva a la computadora: la explicas una vez y después solo dices el nombre.

## La primera

```velo
fn saludar(nombre) {
  print("¡Hola, {nombre}!")
  print("Qué bueno verte.")
}

saludar("Ana")
saludar("Beto")
```

```out
¡Hola, Ana!
Qué bueno verte.
¡Hola, Beto!
Qué bueno verte.
```

- `fn` empieza la definición, y `saludar` es el nombre.
- `nombre`, entre paréntesis, es un **parámetro**: una variable que recibe el valor en el momento de la llamada.
- Las líneas entre llaves son el **cuerpo**. Solo se ejecutan cuando alguien llama a la función.
- `"Ana"` es el **argumento**, el valor entregado en esa llamada.

## Devolver un resultado

La función de arriba muestra algo. Otras calculan algo y **devuelven** el resultado, con `return`:

```velo
fn area_del_rectangulo(ancho, alto) {
  return ancho * alto
}

let sala = area_del_rectangulo(5, 4)
let cuarto = area_del_rectangulo(3, 3.5)
print("Total:", sala + cuarto, "m²")
```

```out
Total: 30.5 m²
```

Mostrar y devolver son cosas muy diferentes. Una función que **devuelve** se puede usar en cuentas, guardar, pasar adelante. Una función que solo muestra termina ahí. En la duda, prefiere devolver, y deja el `print` para quien llamó.

Cuando el cuerpo es una sola cuenta, hay una forma corta, con `=`:

```velo
fn area(ancho, alto) = ancho * alto
fn celsius(f) = (f - 32) * 5 / 9
fn es_par(n) = n % 2 == 0

print(area(5, 4), celsius(212), es_par(7))
```

```out
20 100 false
```

`return` también **termina** la función al instante. Eso permite salir pronto, sin escaleras de `else`:

```velo
fn concepto(nota) {
  if nota < 0 or nota > 10 { return "nota inválida" }
  if nota >= 9 { return "excelente" }
  if nota >= 6 { return "bien" }
  return "necesita mejorar"
}
print(concepto(9.5), concepto(6), concepto(11), sep: " | ")
```

```out
excelente | bien | nota inválida
```

Y resuelve el problema de salir de dos bucles del capítulo 11:

```velo
fn factores(n) {
  for a in 2..n {
    for b in a..n {
      if a * b == n { return [a, b] }
    }
  }
  return nil
}
print(factores(1147), factores(13))
```

```out
[31, 37] nil
```

## Valores por defecto y argumentos con nombre

Un parámetro puede tener un valor para cuando nadie diga nada:

```velo
fn cafe(tamano = "mediano", azucar = 1) = "Café {tamano} con {azucar} de azúcar"

print(cafe())
print(cafe("grande"))
print(cafe("grande", 0))
print(cafe(azucar: 3))
```

```out
Café mediano con 1 de azúcar
Café grande con 1 de azúcar
Café grande con 0 de azúcar
Café mediano con 3 de azúcar
```

En la última línea dijimos el **nombre** del parámetro. Eso permite saltarse los otros y deja la llamada más clara. Compara: ¿qué será `crear_ventana(300, 200, true, false)`? ¿Y `crear_ventana(ancho: 300, alto: 200, visible: true)`?

## Tantos argumentos como vengan

Tres puntos antes del último parámetro reúnen lo que venga en una lista:

```velo
fn mayor_de(...numeros) {
  var mayor = numeros[0]
  for n in numeros { if n > mayor { mayor = n } }
  return mayor
}
print(mayor_de(4, 19, 7))
print(mayor_de(3, 1))
```

```out
19
3
```

## Tipos en las funciones

Aquí los tipos empiezan a valer la pena. Le explican la función a quien lee y avisan pronto de un uso equivocado:

```velo
fn precio_con_descuento(precio: float, porcentaje: int = 10) -> float {
  return precio * (1 - porcentaje / 100)
}
print(precio_con_descuento(200))
print(precio_con_descuento(200, 25))
```

```out
180
150
```

El `-> float` dice el tipo de lo que devuelve la función. Y mira la protección en acción:

```velo fail
fn doble(n: int) -> int = n * 2
print(doble("7"))
```

```out
Runtime error: 'n' debería ser int pero recibió str "7"
  --> main.velo:1
```

Sin el tipo, `"7" * 2` daría `"77"`, porque un texto por un número repite el texto. Un resultado equivocado y silencioso es peor que un error.

## Por qué usar funciones

**Para no repetir.** Si la misma idea aparece dos veces en el código, un día vas a arreglar una y olvidar la otra.

**Para dar nombre a las ideas.** `if es_bisiesto(anio)` cuenta una historia. La cuenta con 4, 100 y 400 obliga a pensar.

**Para dividir el problema.** Un problema grande asusta. Diez pequeños, no. Este es el secreto más importante del oficio.

Veámoslo con un ejemplo: mostrar el calendario de un mes. Parece difícil. Dividido, cada parte cabe en la cabeza:

```velo
use date

fn encabezado(anio, mes) {
  let nombres = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                 "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
  return "{nombres[mes - 1]} de {anio}".center(27) + "\ndom lun mar mié jue vie sáb"
}

fn semanas(anio, mes) {
  var texto = "    " * date.weekday(date.of(anio, mes, 1))    # vacío hasta el día 1
  for dia in 1..=date.days_in_month(anio, mes) {
    texto += "{dia:>3} "
    if date.weekday(date.of(anio, mes, dia)) == 6 { texto += "\n" }
  }
  return texto
}

fn mostrar_calendario(anio, mes) {
  print(encabezado(anio, mes))
  print(semanas(anio, mes))
}

mostrar_calendario(2027, 1)
```

```out
       Enero de 2027
dom lun mar mié jue vie sáb
                      1   2
  3   4   5   6   7   8   9
 10  11  12  13  14  15  16
 17  18  19  20  21  22  23
 24  25  26  27  28  29  30
 31
```

Léelo de abajo arriba. La última línea dice la intención. `mostrar_calendario` dice las dos partes. Cada parte se ocupa de una sola cosa.

## Buenas funciones

- Hacen **una** cosa. Si el nombre pide una "y", como `calcular_y_mostrar`, quizá sean dos.
- Tienen un nombre que dice lo que hacen, en general un verbo: `calcular_envio`, `buscar_alumno`.
- Son cortas. Si no cabe en la pantalla, busca una parte para separar.
- Reciben lo que necesitan por parámetro, en vez de depender de variables esparcidas.

## Ejercicios

**1.** Escribe `es_primo(n)` y úsala para mostrar los primos hasta 40.

<details><summary>Ver la respuesta</summary>

```velo
fn es_primo(n) {
  if n < 2 { return false }
  var d = 2
  while d * d <= n {
    if n % d == 0 { return false }
    d += 1
  }
  return true
}
for n in 1..=40 { if es_primo(n) { print(n, end: " ") } }
print()
```

```out
2 3 5 7 11 13 17 19 23 29 31 37
```

</details>

**2.** Escribe `contar_vocales(texto)` sin importar mayúsculas ni acentos.

<details><summary>Ver la respuesta</summary>

```velo
use text
fn contar_vocales(frase) {
  var total = 0
  for letra in text.remove_accents(frase).lower() {
    if letra in "aeiou" { total += 1 }
  }
  return total
}
print(contar_vocales("El Árbol y Yo"))
```

```out
4
```

</details>

**3.** Escribe `cifrar(texto, clave)` con el cifrado de César, para mayúsculas y minúsculas. Descifra usando la propia función.

<details><summary>Ver la respuesta</summary>

```velo
fn girar(letra, clave, base) = chr((ord(letra) - ord(base) + clave) % 26 + ord(base))

fn cifrar(texto, clave) {
  var salida = ""
  for letra in texto {
    salida += match letra {
      "a"..="z" => girar(letra, clave, "a")
      "A"..="Z" => girar(letra, clave, "A")
      _ => letra
    }
  }
  return salida
}

let secreto = cifrar("Nos vemos en la plaza", 5)
print(secreto)
print(cifrar(secreto, -5))
```

```out
Stx ajrtx js qf uqfef
Nos vemos en la plaza
```

</details>

**4.** Escribe `en_letras(n)` para números de 0 a 99.

<details><summary>Ver la respuesta</summary>

```velo
fn en_letras(n: int) -> str {
  let hasta_29 = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
    "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve",
    "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"]
  let decenas = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"]
  if n < 30 { return hasta_29[n] }
  if n % 10 == 0 { return decenas[n // 10] }
  return "{decenas[n // 10]} y {hasta_29[n % 10]}"
}
for n in [7, 22, 40, 99] { print(n, en_letras(n)) }
```

```out
7 siete
22 veintidós
40 cuarenta
99 noventa y nueve
```

</details>

## Resumen

- `fn nombre(parametros) { ... }` crea una función. `return` devuelve un valor y termina.
- Los parámetros pueden tener un valor por defecto, y la llamada puede decir los nombres.
- Dividir un problema en funciones pequeñas es la habilidad central de quien programa.
