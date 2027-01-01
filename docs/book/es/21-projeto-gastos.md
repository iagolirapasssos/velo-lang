# Proyecto: control de gastos

Vamos a reunir funciones, listas, mapas, textos y errores en un programa útil: anotar gastos, ver totales por categoría y compararlos con un límite.

Lo que hará que este proyecto salga bien no es ninguna línea en especial. Es el **orden** en que se hacen las cosas. Préstale atención.

## Paso 1: pensar en los datos

Antes de cualquier código, pregunta: **¿qué información guarda el programa, y en qué forma?** Elegir bien aquí simplifica todo lo demás.

Un gasto tiene descripción, valor y categoría. Varios gastos forman una lista:

```velo
let gastos = [
  {descripcion: "Almuerzo", valor: 28.5, categoria: "comida"},
  {descripcion: "Autobús", valor: 9.0, categoria: "transporte"},
]
print(len(gastos), "gastos")
```

```out
2 gastos
```

## Paso 2: las cuentas, sin conversación

Ahora las funciones que trabajan con esos datos. Ninguna pregunta ni muestra nada. Así se puede probar cada una por separado:

```velo
fn total(gastos) = gastos.map(g => g.valor).sum()

fn por_categoria(gastos) {
  var sumas = {}
  for {categoria, valor} in gastos { sumas[categoria] = (sumas[categoria] ?? 0) + valor }
  return sumas
}

let ejemplo = [
  {descripcion: "Almuerzo", valor: 28.5, categoria: "comida"},
  {descripcion: "Autobús", valor: 9.0, categoria: "transporte"},
  {descripcion: "Café", valor: 6.5, categoria: "comida"},
]
print(total(ejemplo))
print(por_categoria(ejemplo))
print(total([]), por_categoria([]))
```

```out
44
{comida: 35, transporte: 9}
0 {}
```

Probamos también la lista vacía. Los casos extremos, como vacío, uno solo y valores repetidos, son donde viven los defectos.

## Paso 3: entender lo que escribe la persona

Queremos algo rápido de escribir, como `28,50 comida Almuerzo en el centro`. Convertir un texto en datos organizados tiene nombre: **analizar** (en inglés, *parse*).

```velo
fn leer_gasto(linea) {
  let partes = linea.words()
  if len(partes) < 2 { throw Error("escribe: valor categoría descripción") }
  let [texto_valor, categoria, ...descripcion] = partes
  let valor = float(texto_valor.replace_all(",", "."))
  if valor <= 0 { throw Error("el valor tiene que ser mayor que cero") }
  return {valor, categoria: categoria.lower(), descripcion: descripcion.join(" ") or categoria}
}

print(leer_gasto("28,50 comida Almuerzo en el centro"))
print(leer_gasto("9 Transporte"))
for malo in ["", "abc comida", "-5 comida"] {
  try { print(leer_gasto(malo)) } catch e { print("rechazado:", e.message) }
}
```

```out
{valor: 28.5, categoria: "comida", descripcion: "Almuerzo en el centro"}
{valor: 9, categoria: "transporte", descripcion: "Transporte"}
rechazado: escribe: valor categoría descripción
rechazado: float("abc"): not a number
rechazado: el valor tiene que ser mayor que cero
```

## Paso 4: mostrar

```velo
fn dinero(v) = "$ {v:.2f}"

fn informe(sumas, limite) {
  let general = sum(values(sumas))
  var lineas = []
  for categoria, valor in sorted(items(sumas), key: par => -par[1]) {
    let parte = valor / general
    lineas.append("{categoria:<12}{dinero(valor):>12}  {"█" * round(parte * 20)} {parte:.0%}")
  }
  lineas.append("-" * 24)
  lineas.append("{"total":<12}{dinero(general):>12}")
  let sobra = limite - general
  lineas.append(sobra >= 0 ? "Todavía te quedan {dinero(sobra)}" : "Pasaste el límite por {dinero(-sobra)}")
  return lineas.join("\n")
}

print(informe({comida: 135, transporte: 45.5, ocio: 80}, 300))
```

```out
comida          $ 135.00  ██████████ 52%
ocio             $ 80.00  ██████ 31%
transporte       $ 45.50  ███ 17%
------------------------
total           $ 260.50
Todavía te quedan $ 39.50
```

La función devuelve el informe como texto, en vez de mostrarlo. Si un día va a un correo o a una página, ya está lista.

## Paso 5: juntar todo

El programa principal solo coordina. Compara su tamaño con lo que hace:

```velo in="28,50 comida Almuerzo|9 transporte Autobús|60 ocio Cine|patata|12 comida Merienda|deshacer|total|salir"
fn total(gastos) = gastos.map(g => g.valor).sum()

fn por_categoria(gastos) {
  var sumas = {}
  for {categoria, valor} in gastos { sumas[categoria] = (sumas[categoria] ?? 0) + valor }
  return sumas
}

fn leer_gasto(linea) {
  let partes = linea.words()
  if len(partes) < 2 { throw Error("escribe: valor categoría descripción") }
  let [texto_valor, categoria, ...descripcion] = partes
  let valor = float(texto_valor.replace_all(",", "."))
  if valor <= 0 { throw Error("el valor tiene que ser mayor que cero") }
  return {valor, categoria: categoria.lower(), descripcion: descripcion.join(" ") or categoria}
}

fn dinero(v) = "$ {v:.2f}"

fn informe(sumas, limite) {
  let general = sum(values(sumas))
  if general == 0 { return "Ningún gasto todavía." }
  var lineas = []
  for categoria, valor in sorted(items(sumas), key: par => -par[1]) {
    lineas.append("{categoria:<12}{dinero(valor):>12}  {"█" * round(valor / general * 20)}")
  }
  let sobra = limite - general
  lineas.append("{"total":<12}{dinero(general):>12}")
  lineas.append(sobra >= 0 ? "Todavía te quedan {dinero(sobra)}" : "Pasaste el límite por {dinero(-sobra)}")
  return lineas.join("\n")
}

let LIMITE = 100
var gastos = []
print("Escribe: valor categoría descripción. O: total, deshacer, salir.")

loop {
  let linea = input("> ").strip()
  match linea.lower() {
    "" => { continue }
    "salir" => { break }
    "total" => print(informe(por_categoria(gastos), LIMITE))
    "deshacer" => {
      let ultimo = gastos.pop()
      print(ultimo ? "Quité {ultimo.descripcion}." : "No hay nada que deshacer.")
    }
    _ => {
      try {
        let gasto = leer_gasto(linea)
        gastos.append(gasto)
        print("Anotado: {gasto.descripcion}, {dinero(gasto.valor)}. Total: {dinero(total(gastos))}")
      } catch e { print("No entendí. {e.message}") }
    }
  }
}
print("¡Hasta luego! Fueron {len(gastos)} gastos.")
```

```out
Escribe: valor categoría descripción. O: total, deshacer, salir.
> 28,50 comida Almuerzo
Anotado: Almuerzo, $ 28.50. Total: $ 28.50
> 9 transporte Autobús
Anotado: Autobús, $ 9.00. Total: $ 37.50
> 60 ocio Cine
Anotado: Cine, $ 60.00. Total: $ 97.50
> patata
No entendí. escribe: valor categoría descripción
> 12 comida Merienda
Anotado: Merienda, $ 12.00. Total: $ 109.50
> deshacer
Quité Merienda.
> total
ocio             $ 60.00  ████████████
comida           $ 28.50  ██████
transporte        $ 9.00  ██
total            $ 97.50
Todavía te quedan $ 2.50
> salir
¡Hasta luego! Fueron 3 gastos.
```

## Qué tiene de bueno esta organización

- **Los datos** en el centro, en una forma simple.
- **Las cuentas** en funciones puras, fáciles de probar.
- **La conversación** con la persona en un solo lugar.

Cuando esos tres papeles se mezclan, cada cambio lo toca todo. Separados, cada uno cambia por su cuenta. Casi todos los programas grandes del mundo, por debajo, siguen alguna versión de esta idea.

## Ve más allá

1. Permite un límite por categoría, con aviso cuando se pase.
2. Agrega la fecha de cada gasto y un informe por semana.
3. Crea el comando `borrar 2`, que quita el segundo gasto de la lista.

<details><summary>Pista para el 3</summary>

Separa el comando en palabras y usa la forma de lista en el `match`:

```velo
var gastos = ["Almuerzo", "Autobús", "Cine"]
fn ejecutar(linea) = match linea.words() {
  ["borrar", n] if n.is_digit() and int(n) in 1..=len(gastos) => "Quité {gastos.remove_at(int(n) - 1)}"
  ["borrar", ..._] => "Di un número del 1 al {len(gastos)}"
  _ => "No entendí"
}
print(ejecutar("borrar 2"), gastos)
print(ejecutar("borrar 9"))
```

```out
Quité Autobús ["Almuerzo", "Cine"]
Di un número del 1 al 2
```

</details>

Cuando el programa termina, los gastos desaparecen, porque estaban solo en la memoria. En el capítulo 37 los guardarás en un archivo.

Aquí termina la Parte 3. Ya escribes programas de verdad. La próxima parte enseña a mantener la casa en orden cuando crecen.
