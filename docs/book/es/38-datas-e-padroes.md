# Fechas y patrones de texto

Dos temas que parecen simples y engañan a todo el mundo: el calendario y los textos con formato. Este capítulo muestra las herramientas y, sobre todo, las trampas.

## Fechas

```velo
use date

let navidad = date.of(2027, 12, 25)
print(date.format(navidad), date.format(navidad, "DD/MM/YYYY"))
print(date.year(navidad), date.month(navidad), date.day(navidad), date.weekday(navidad))
print(date.format(date.add_days(navidad, 10)))
print(date.diff_days("2027-01-01", "2027-12-25"), "días")
print(date.is_leap(2028), date.days_in_month(2028, 2))
```

```out
2027-12-25 25/12/2027
2027 12 25 6
2028-01-04
358 días
true 29
```

El formato `AAAA-MM-DD` no es un capricho. En orden alfabético, queda en orden de tiempo. Guarda así las fechas, y cambia el formato solo al **mostrarlas**.

```velo
use date
let dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
let meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
fn en_palabras(d) = "{dias[date.weekday(d)]}, {date.day(d)} de {meses[date.month(d) - 1]} de {date.year(d)}"
print(en_palabras("2027-09-07"))
```

```out
martes, 7 de septiembre de 2027
```

### ¿Cuántos años tienes?

Restar los años no basta: ¿y si el cumpleaños todavía no llegó?

```velo
use date
fn edad(nacimiento, hoy) {
  var anios = date.year(hoy) - date.year(nacimiento)
  let ya_cumplio = [date.month(hoy), date.day(hoy)] >= [date.month(nacimiento), date.day(nacimiento)]
  return ya_cumplio ? anios : anios - 1
}
print(edad("2010-08-20", "2027-08-19"), edad("2010-08-20", "2027-08-20"))
```

```out
16 17
```

La función recibe `hoy` en vez de consultar el reloj. Así se puede probar cualquier día.

### Un calendario

```velo
use date
fn calendario(anio, mes) {
  print("dom lun mar mié jue vie sáb")
  let comienzo = date.weekday(date.of(anio, mes, 1))
  var linea = "    " * comienzo
  for dia in 1..=date.days_in_month(anio, mes) {
    linea += "{dia:>3} "
    if (comienzo + dia) % 7 == 0 { print(linea.rstrip()); linea = "" }
  }
  if linea { print(linea.rstrip()) }
}
calendario(2027, 2)
```

```out
dom lun mar mié jue vie sáb
      1   2   3   4   5   6
  7   8   9  10  11  12  13
 14  15  16  17  18  19  20
 21  22  23  24  25  26  27
 28
```

### Trampas del tiempo

- **Husos horarios.** El mismo instante es martes en Tokio y lunes en Bogotá. Para registrar *cuándo pasó algo*, guarda `time.now()`, que es igual en todo el mundo, y convierte solo al mostrar.
- **Un mes no tiene un tamaño fijo.** ¿Qué es "dentro de un mes" el 31 de enero? Decide la regla y escríbela.
- **Un día puede tener 23 o 25 horas**, donde hay horario de verano. Suma días con `add_days`, y no multiplicando horas.

## Expresiones regulares

En el capítulo 19 conociste las expresiones regulares. Ahora vamos a fondo. Una **expresión regular** describe el *formato* de un texto:

| Pieza | Encaja con |
|---|---|
| `\d` `\w` `\s` | una cifra, una letra o cifra, un espacio |
| `.` | cualquier carácter |
| `[aeiou]` `[^0-9]` | uno del grupo, uno de fuera del grupo |
| `a+` `a*` `a?` | uno o más, cero o más, cero o uno |
| `a{3}` `a{2,4}` | exactamente 3, de 2 a 4 |
| `^` `$` | el comienzo, el final |
| `(...)` | un grupo, que se puede leer después |
| `a\|b` | uno u otro |

Escríbelas con `r"..."`, para que la barra y las llaves no tengan otro sentido:

```velo
use regex

let texto = "Llama al (55) 3222-1234 o al (33) 3333-4444, de 08:30 a 17:45."
print(regex.find_all(r"\(\d{2}\) \d{4}-\d{4}", texto))
print(regex.find_all(r"\d{2}:\d{2}", texto))
print(regex.replace(r"\d{4}-", texto, "****-"))
```

```out
["(55) 3222-1234", "(33) 3333-4444"]
["08:30", "17:45"]
Llama al (55) ****-1234 o al (33) ****-4444, de 08:30 a 17:45.
```

### Grupos

Los paréntesis separan las partes que interesan:

```velo
use regex
let linea = "2027-03-05 14:02:11 ERROR servidor: disco lleno"
let r = regex.match(r"^(\S+) (\S+) (\w+) (\w+): (.*)$", linea)
print(r[1:])
```

```out
["2027-03-05", "14:02:11", "ERROR", "servidor", "disco lleno"]
```

El elemento 0 es el texto entero que encajó. Los grupos vienen después de él, a partir del 1.

### ¿Comprobar o buscar?

Sin `^` y `$`, la expresión acepta el formato **en cualquier parte** del texto. Es la causa de la mitad de los defectos:

```velo
use regex
print(regex.test(r"\d{5}", "mi código postal es 28013 ok"))
print(regex.test(r"^\d{5}$", "mi código postal es 28013 ok"))
print(regex.test(r"^\d{5}$", "28013"))
```

```out
true
false
true
```

### Cuánto es demasiado

`".*"` toma **lo máximo** que puede. Con `?` después, toma lo mínimo:

```velo
use regex
let html = "<b>uno</b> y <b>dos</b>"
print(regex.find_all(r"<b>.*</b>", html))
print(regex.find_all(r"<b>.*?</b>", html))
```

```out
["<b>uno</b> y <b>dos</b>"]
["<b>uno</b>", "<b>dos</b>"]
```

Y aprende cuándo parar. Las expresiones regulares no entienden cosas dentro de cosas, como HTML o cuentas con paréntesis. Para eso existen los analizadores, y en el capítulo 53 vas a escribir uno.

## Proyecto rápido: leer el diario de un servidor

```velo
use regex

let registro = """
2027-03-05 14:02:11 INFO entrada ana 120ms
2027-03-05 14:02:15 ERROR pago beto 3050ms
2027-03-05 14:03:02 INFO entrada caio 98ms
2027-03-05 15:10:44 ERROR pago ana 2990ms
2027-03-05 15:12:01 INFO salida ana 15ms
línea estropeada
""".strip()

var por_nivel = {}
var lentos = []
var malas = 0
for linea in registro.lines() {
  let r = regex.match(r"^(\S+) (\d\d):\d\d:\d\d (\w+) (\w+) (\w+) (\d+)ms$", linea)
  if r == nil { malas += 1; continue }
  let [_todo, _dia, hora, nivel, accion, quien, ms] = r
  por_nivel[nivel] = (por_nivel[nivel] ?? 0) + 1
  if int(ms) > 1000 { lentos.append("{accion} de {quien} a las {hora}h: {int(ms) / 1000:.1f} s") }
}
print(por_nivel, "| líneas malas:", malas)
for l in lentos { print("LENTO", l) }
```

```out
{INFO: 3, ERROR: 2} | líneas malas: 1
LENTO pago de beto a las 14h: 3.0 s
LENTO pago de ana a las 15h: 3.0 s
```

Fíjate en que las líneas estropeadas se **cuentan**, y no se ignoran en silencio. Si un día son la mitad del archivo, querrás saberlo.

## Ejercicios

**1.** ¿Cuántos viernes 13 hay en 2027?

<details><summary>Ver la respuesta</summary>

```velo
use date
print([m for m in 1..=12 if date.weekday(date.of(2027, m, 13)) == 5])
```

```out
[8]
```

</details>

**2.** Encuentra todas las direcciones de correo en un texto. No busques la perfección.

<details><summary>Ver la respuesta</summary>

```velo
use regex
print(regex.find_all(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "Escribe a ana@ejemplo.com o a ventas@tienda.com.mx."))
```

```out
["ana@ejemplo.com", "ventas@tienda.com.mx"]
```

El `(?:...)` agrupa sin guardar: con un grupo común, `find_all` devolvería solo los grupos. La expresión completa para correos tiene páginas. Para saber si una dirección existe de verdad, solo enviando un mensaje.

</details>

**3.** Cambia fechas del formato `05/03/2027` a `2027-03-05` dentro de un texto.

<details><summary>Ver la respuesta</summary>

```velo
use regex
print(regex.replace(r"(\d{2})/(\d{2})/(\d{4})", "Del 05/03/2027 al 20/12/2027.", "$3-$2-$1"))
```

```out
Del 2027-03-05 al 2027-12-20.
```

</details>

## Resumen

- Guarda las fechas como `AAAA-MM-DD` y dales formato solo al mostrarlas.
- Pasa el "hoy" como parámetro, para poder probar.
- Las expresiones regulares describen formatos. Usa `^` y `$` para comprobar el texto entero.
