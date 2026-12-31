# Funciones que transforman funciones

Ya pasaste funciones como argumentos y ya devolviste funciones. Ahora vamos a usar eso para doblar el lenguaje a tu gusto: guardar respuestas, medir tiempo, repetir, encadenar, todo sin tocar el código original.

## Una función que envuelve a otra

```velo
fn con_aviso(f) = fn(...args) {
  print("llamando con", args)
  let r = f(...args)
  print("devolvió", r)
  return r
}

fn sumar(a, b) = a + b
let sumar_avisando = con_aviso(sumar)
sumar_avisando(2, 3)
```

```out
llamando con [2, 3]
devolvió 5
```

`...args` junta todos los argumentos en una lista, y después `f(...args)` los vuelve a esparcir. Así, el envoltorio sirve para funciones con cualquier número de parámetros.

## Decoradores

Envolver es tan útil que ganó una escritura propia. El `@nombre` encima de la función dice "pasa esta función por aquella":

```velo
fn memorizar(f) {
  var respuestas = {}
  return fn(...args) {
    let clave = str(args)
    if clave not in respuestas { respuestas[clave] = f(...args) }
    return respuestas[clave]
  }
}

@memorizar
fn fib(n) = n < 2 ? n : fib(n - 1) + fib(n - 2)

print(fib(70))
```

```out
190392490709135
```

`fib` sigue con la forma ingenua del capítulo 32, y quedó instantánea. La idea de memorizar se separó de la idea de Fibonacci, y sirve para cualquier función pura.

Un decorador con opciones es una función que **devuelve** un decorador:

```velo
fn repetir(veces) = fn(f) = fn(...args) {
  for i in 1..=veces {
    try { return f(...args) } catch e {
      print("el intento {i} falló: {e.message}")
      if i == veces { throw e }
    }
  }
}

var n = 0
@repetir(3)
fn terca() {
  n += 1
  if n < 3 { throw Error("todavía no") }
  return "lo logré"
}
print(terca())
```

```out
el intento 1 falló: todavía no
el intento 2 falló: todavía no
lo logré
```

Úsalos con moderación. Un decorador esconde comportamiento, y quien lee la función puede llevarse una sorpresa.

## Encadenar con |>

Lee de dentro hacia fuera: `mayusculas(sin_espacios(leer()))`. Lo primero que ocurre es lo último escrito. El operador `|>` lo pone en el orden en que ocurren las cosas:

```velo
use text
fn sin_acento(s) = text.remove_accents(s)
fn solo_letras(s) = [c for c in s if c in "a"..="z" or c == " "].join("")
fn guiones(s) = s.words().join("-")

let direccion = "Pan de Maíz: ¡la Receta!" |> (s => s.lower()) |> sin_acento |> solo_letras |> guiones
print(direccion)
```

```out
pan-de-maiz-la-receta
```

### Componer

También se pueden juntar funciones **antes** de tener el dato:

```velo
fn componer(...fs) = x => fs.reduce(fn(v, f) => f(v), x)

let preparar = componer(s => s.strip(), s => s.lower(), s => s.replace_all(" ", "_"))
print(["  Hola Mundo ", "BUENOS DÍAS"].map(preparar))
```

```out
["hola_mundo", "buenos_días"]
```

## Aplicación parcial

Fija algunos argumentos ahora y da los otros después:

```velo
fn con_tasa(tasa) = valor => (valor * (1 + tasa)).round(2)
let con_impuesto = con_tasa(0.18)
let con_propina = con_tasa(0.10)
print([100, 59.9].map(con_impuesto), con_propina(80))
```

```out
[118, 70.68] 88
```

## Generadores que conversan en fila

En el capítulo 25 vimos generadores encadenados. Brillan con datos grandes, porque cada elemento pasa por la fila entera antes de que se lea el siguiente:

```velo
fn* leer() { for l in ["10;ok", "xx;ok", "25;ok", "7;error", "40;ok"] { print("  leyendo", l); yield l } }
fn* separar(it) { for l in it { yield l.split(";") } }
fn* validos(it) { for [v, s] in it { if s == "ok" and v.is_digit() { yield int(v) } } }

for v in leer() |> separar |> validos {
  print("usando", v)
  if v > 20 { break }
}
```

```out
  leyendo 10;ok
usando 10
  leyendo xx;ok
  leyendo 25;ok
usando 25
```

El valor 40 nunca se leyó. Con listas, todo se habría leído y separado antes de empezar.

## Un pequeño lenguaje de validación

Las funciones que devuelven funciones permiten crear un vocabulario propio. Fíjate en cómo la última parte se lee casi como una ficha:

```velo
fn obligatorio(v) = (v ?? "") == "" ? "es obligatorio" : nil
fn minimo(n) = v => len(str(v)) < n ? "necesita al menos {n} caracteres" : nil
fn entre(a, b) = v => v is int and v >= a and v <= b ? nil : "debe estar entre {a} y {b}"

fn comprobar(reglas) = fn(datos) {
  var errores = {}
  for campo, pruebas in reglas {
    for p in pruebas {
      let problema = p(datos[campo])
      if problema != nil { errores[campo] = problema; break }
    }
  }
  return errores
}

let comprobar_registro = comprobar({
  nombre: [obligatorio, minimo(3)],
  edad: [obligatorio, entre(0, 130)],
})
print(comprobar_registro({nombre: "Jo", edad: 200}))
print(comprobar_registro({nombre: "Joana", edad: 34}))
```

```out
{nombre: "necesita al menos 3 caracteres", edad: "debe estar entre 0 y 130"}
{}
```

## Ejercicios

**1.** Escribe el decorador `contar`, que guarda en un mapa cuántas veces se llamó a cada función.

<details><summary>Ver la respuesta</summary>

```velo
var llamadas = {}
fn contar(nombre) = fn(f) = fn(...args) {
  llamadas[nombre] = (llamadas[nombre] ?? 0) + 1
  return f(...args)
}
@contar("doble")
fn doble(x) = x * 2
@contar("hola")
fn hola() = "hola"
doble(1); doble(2); hola()
print(llamadas)
```

```out
{doble: 2, hola: 1}
```

</details>

**2.** Escribe `una_vez(f)`, que ejecuta `f` solo en la primera llamada y después devuelve siempre la misma respuesta.

<details><summary>Ver la respuesta</summary>

```velo
fn una_vez(f) {
  var hecha = false
  var respuesta = nil
  return fn(...args) {
    if not hecha { hecha = true; respuesta = f(...args) }
    return respuesta
  }
}
let preparar = una_vez(fn() { print("preparando..."); return 42 })
print(preparar(), preparar())
```

```out
preparando...
42 42
```

</details>

**3.** Escribe un generador `ventanas(xs, n)`, que entrega cada grupo de `n` elementos vecinos, y úsalo para el promedio móvil de 3 días.

<details><summary>Ver la respuesta</summary>

```velo
fn* ventanas(xs, n) { for i in 0..=len(xs) - n { yield xs[i:i + n] } }
let lluvia = [0, 12, 30, 6, 0, 0, 18]
print([v.avg().round(1) for v in ventanas(lluvia, 3)])
```

```out
[14, 16, 12, 2, 6]
```

</details>

## Resumen

- Un envoltorio recibe una función y devuelve otra. `@` es una escritura corta para eso.
- `|>` pone las etapas en el orden en que ocurren.
- Los generadores encadenados procesan un elemento a la vez.
- Las funciones que devuelven funciones crean vocabularios.
