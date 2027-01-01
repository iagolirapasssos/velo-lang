# Dividir el programa en archivos

Un programa de cien líneas cabe en un archivo. Uno de diez mil, no. Dividir bien es lo que permite que un proyecto crezca y que varias personas trabajen en él sin tropezar unas con otras.

Los ejemplos de este capítulo tienen varios archivos, así que ejecútalos en el [Studio](../../../studio/index.html) o en tu computadora.

## Un módulo es un archivo

Crea un archivo `medidas.velo`. Lo que vaya marcado con `pub`, de público, lo pueden usar otros. El resto es asunto interno:

```velo file="medidas.velo"
# medidas.velo
let KM_POR_MILLA = 1.609344

fn redondear(v) = v.round(2)

pub fn millas_a_km(m) = redondear(m * KM_POR_MILLA)
pub fn km_a_millas(k) = redondear(k / KM_POR_MILLA)
```

En otro archivo, en la misma carpeta:

```velo term
# main.velo
use "./medidas" as medidas

print(medidas.millas_a_km(26.2))
print(medidas.km_a_millas(100))
```

```out
42.16
62.14
```

El `./` quiere decir "en esta carpeta". También puedes traer solo algunos nombres:

```velo term
use "./medidas" { millas_a_km }
print(millas_a_km(1))
```

```out
1.61
```

Prefiere la primera forma en archivos grandes: `medidas.millas_a_km` cuenta de dónde vino.

## Por qué esconder

`redondear` no tiene `pub`. Quien usa el módulo ni sabe que existe. Eso da libertad: puedes cambiar, renombrar o borrar todo lo interno sin romper el programa de nadie. Lo que es `pub` es una promesa, y las promesas deben ser pocas.

## Cómo dividir

Junta lo que cambia por el mismo motivo. El control de gastos del capítulo 21 quedaría bien así:

```
gastos/
  main.velo         conversa con la persona
  gastos.velo       las cuentas: total, por_categoria, leer_gasto
  informe.velo      arma el texto del informe
  gastos_test.velo  las pruebas
```

Fíjate en las flechas de quién usa a quién. `main` usa los otros dos, `informe` usa `gastos`, y `gastos` no usa a nadie. Las flechas apuntan siempre hacia abajo, como los pisos de un edificio.

### Cuando las flechas cierran un círculo

Si `a.velo` usa `b.velo` y `b.velo` usa `a.velo`, ninguno se puede cargar primero. VelloScript se da cuenta y muestra el círculo entero. La salida más común es llevar lo que los dos comparten a un tercer archivo. El tema tiene [una guía solo para él](../circular-modules.html).

## Crear un proyecto

El comando `velo new` prepara una carpeta con lo esencial:

```sh
velo new mi-proyecto
cd mi-proyecto
velo run main.velo
velo test
```

## La biblioteca estándar

Ya usaste `math`, `text`, `random`, `date`, `regex` y `collections`. Son 52 módulos que vienen con el lenguaje. Antes de escribir algo común, busca en la [referencia](../stdlib.html). Algunos que sorprenden:

```velo
use money
use format
use units

print(money.format(1234.5, "EUR", "es-ES"))
print(money.split(100, 3))
print(format.bytes(5_368_709_120), format.roman(2027), format.duration(3_725_000))
print(units.convert(100, "km", "mi").round(1), units.convert(37, "c", "f"))
```

```out
1234,50 €
[33.34, 33.33, 33.33]
5.0 GB MMXXVII 1h 2m 5s
62.1 98.6
```

`money.split` divide la cuenta sin perder ningún centavo, algo en lo que todo el mundo se equivoca la primera vez.

Hay además bibliotecas escritas en VelloScript, que se usan de la misma manera: gráficos, hojas de cálculo, códigos QR, LaTeX, PDF, juegos y mucho más. La lista está en [Bibliotecas escritas en VelloScript](../velo-libs.html).

```velo
use qrcode
let q = qrcode.create("VelloScript")
print(q.to_text())
```

```out
█████████████████████████
██ ▄▄▄▄▄ █████ █ ▄▄▄▄▄ ██
██ █   █ █ ▀  ▄█ █   █ ██
██ █▄▄▄█ █ ▄▀▀▄█ █▄▄▄█ ██
██▄▄▄▄▄▄▄█ █ █▄█▄▄▄▄▄▄▄██
██▄█   ▄▄▀▀▀  ▀█▄▄   █▀██
██▄▀ ▀▄▀▄ ▄▀▄▀ ▀▄█▀  ▄▀██
██▄▄█▄▄▄▄▄▀█ █ █  ▀▀█ ███
██ ▄▄▄▄▄ █▀▄▀▄█ ██▀▀  ▀██
██ █   █ █ ▄▄▄▀▄▄▄█▀██▄██
██ █▄▄▄█ █▄▄▀█ ▀██▀▀ ████
██▄▄▄▄▄▄▄█▄██▄▄▄▄█▄██▄███
█████████████████████████
```

## Usar lo que otros hicieron

Programar hoy es, en gran parte, juntar piezas ya hechas. Pero cada pieza tiene un costo: alguien tiene que mantenerla, y tu programa pasa a depender de ella. Antes de adoptar una biblioteca, pregunta:

- ¿Resuelve algo difícil, o yo lo escribiría en veinte líneas?
- ¿Está cuidada? ¿Cuándo fue el último cambio?
- ¿La licencia permite mi uso?

## Ejercicios

**1.** Separa el cifrado de César en un módulo `cifrado.velo`, con `cifrar` y `descifrar` públicas y la función que gira una letra escondida.

<details><summary>Ver la respuesta</summary>

```velo file="cifrado.velo"
# cifrado.velo
fn girar(letra, clave, base) = chr((ord(letra) - ord(base) + clave) % 26 + ord(base))

pub fn cifrar(texto, clave) = texto.chars().map(l => match l {
  "a"..="z" => girar(l, clave, "a")
  "A"..="Z" => girar(l, clave, "A")
  _ => l
}).join("")

pub fn descifrar(texto, clave) = cifrar(texto, -clave)
```

```velo term
use "./cifrado" as cifrado
let s = cifrado.cifrar("Nos vemos en el faro", 7)
print(s, "|", cifrado.descifrar(s, 7))
```

```out
Uvz cltvz lu ls mhyv | Nos vemos en el faro
```

</details>

**2.** Toma un programa tuyo de más de 60 líneas y dibuja en papel qué archivos tendría y quién usaría a quién. ¿Alguna flecha apunta hacia arriba?

## Resumen

- Un archivo es un módulo. `pub` marca lo que otros pueden usar.
- Muestra poco: todo lo público es una promesa.
- Las dependencias deben apuntar en un solo sentido.
- Busca en la biblioteca estándar antes de escribir desde cero.
