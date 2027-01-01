# Proyecto: investigar datos

La cafetería de una escuela quiere vender más y tirar menos comida. Tiene las ventas de los últimos días en una tabla. ¿Qué cuentan los números? Este proyecto junta CSV, fechas, estadística y gráficos, y muestra el ciclo de trabajo de quien analiza datos.

## 1. Conocer los datos

Antes de cualquier cuenta, mira. ¿Cuántas líneas? ¿Qué columnas? ¿Hay huecos?

```velo
use csv
let BRUTO = """
fecha;producto;cantidad;precio;clima
2027-03-01;jugo;34;5,00;sol
2027-03-01;empanada;41;6,50;sol
2027-03-02;jugo;12;5,00;lluvia
2027-03-02;empanada;44;6,50;lluvia
2027-03-02;chocolate;31;4,00;lluvia
2027-03-03;Jugo;38;5,00;sol
2027-03-03;empanada;;6,50;sol
2027-03-03;chocolate;9;4,00;sol
2027-03-04;jugo;15;5,00;lluvia
2027-03-04;empanada;47;6,50;lluvia
2027-03-04;chocolate;28;4,00;lluvia
2027-03-05;jugo;41;5,00;sol
2027-03-05;empanada;390;6,50;sol
2027-03-05;chocolate;11;4,00;sol
""".strip()

let lineas = csv.parse(BRUTO, {sep: ";"})
print(len(lineas), "líneas, columnas:", keys(lineas[0]).join(", "))
print(lineas[0])
print("productos:", lineas.map(l => l.producto).unique())
print("sin cantidad:", lineas.filter(l => l.cantidad is not int).len())
print("mayor cantidad:", max(lineas.map(l => l.cantidad is int ? l.cantidad : 0)))
```

```out
14 líneas, columnas: fecha, producto, cantidad, precio, clima
{fecha: "2027-03-01", producto: "jugo", cantidad: 34, precio: "5,00", clima: "sol"}
productos: ["jugo", "empanada", "chocolate", "Jugo"]
sin cantidad: 1
mayor cantidad: 390
```

Ya encontramos cuatro problemas: el precio llegó como texto con coma, "Jugo" y "jugo" son el mismo producto, falta una cantidad, y 390 empanadas en un día parece un cero de más.

## 2. Limpiar

Los datos del mundo real están sucios. Limpiar suele llevar más tiempo que analizar. La regla de oro: **nunca cambies el original y registra cada decisión**.

```velo
use csv
let BRUTO = """
fecha;producto;cantidad;precio;clima
2027-03-01;jugo;34;5,00;sol
2027-03-03;Jugo;38;5,00;sol
2027-03-03;empanada;;6,50;sol
2027-03-05;empanada;390;6,50;sol
""".strip()

var notas = []
fn limpiar(linea, n) {
  let c = linea.cantidad
  if c is not int { notas.append("línea {n}: sin cantidad, descartada"); return nil }
  if c > 200 { notas.append("línea {n}: cantidad {c} sospechosa, descartada"); return nil }
  return {
    fecha: linea.fecha, clima: linea.clima, producto: linea.producto.lower().strip(),
    cantidad: c, precio: float(str(linea.precio).replace(",", ".")),
  }
}
let ventas = csv.parse(BRUTO, {sep: ";"}).map((l, i) => limpiar(l, i + 2)).filter(v => v != nil)
for v in ventas { print(v) }
for n in notas { print("NOTA", n) }
```

```out
{fecha: "2027-03-01", clima: "sol", producto: "jugo", cantidad: 34, precio: 5}
{fecha: "2027-03-03", clima: "sol", producto: "jugo", cantidad: 38, precio: 5}
NOTA línea 4: sin cantidad, descartada
NOTA línea 5: cantidad 390 sospechosa, descartada
```

Descartar el 390 es una **decisión**, no un hecho. Cambiarlo por 39 sería adivinar. Lo mejor sería preguntarle a quien lo anotó. Al escribir la nota, quien lea el informe puede no estar de acuerdo.

## 3. Preguntar

Con los datos limpios, la biblioteca `frame` agrupa y resume en una línea lo que haríamos con mapas:

```velo
use frame

let t = frame.parse_csv("""
fecha,producto,cantidad,precio,clima
2027-03-01,jugo,34,5.0,sol
2027-03-01,empanada,41,6.5,sol
2027-03-02,jugo,12,5.0,lluvia
2027-03-02,empanada,44,6.5,lluvia
2027-03-02,chocolate,31,4.0,lluvia
2027-03-03,jugo,38,5.0,sol
2027-03-03,chocolate,9,4.0,sol
2027-03-04,jugo,15,5.0,lluvia
2027-03-04,empanada,47,6.5,lluvia
2027-03-04,chocolate,28,4.0,lluvia
2027-03-05,jugo,41,5.0,sol
2027-03-05,chocolate,11,4.0,sol
""".strip())

print(t.group("producto").summary({vendidos: ["cantidad", "sum"], por_dia: ["cantidad", "mean"]}).sort("-vendidos"))
print(t.group(["producto", "clima"]).summary({por_dia: ["cantidad", "mean"]}))
```

```out
producto   vendidos  por_dia
jugo            140       28
empanada        132       44
chocolate        79    19.75
(3 rows)
producto   clima   por_dia
jugo       sol     37.6667
empanada   sol          41
jugo       lluvia     13.5
empanada   lluvia     45.5
chocolate  lluvia     29.5
chocolate  sol          10
(6 rows)
```

La segunda tabla trae el descubrimiento: el jugo vende casi tres veces más con sol, el chocolate vende casi tres veces más con lluvia, y a la empanada el tiempo no le importa.

## 4. Mostrar

Un descubrimiento, un gráfico. El título dice la conclusión, y no el tema:

```velo live
use charts
print(charts.bar(["jugo", "empanada", "chocolate"], {sol: [37.7, 41, 10], lluvia: [13.5, 45.5, 29.5]}, {
  title: "Con lluvia, el chocolate ocupa el lugar del jugo",
}))
```

## 5. Usar

Un análisis solo vale si cambia una decisión. Un pequeño ayudante sugiere qué preparar mañana:

```velo
let promedio = {
  jugo: {sol: 37.7, lluvia: 13.5},
  empanada: {sol: 41, lluvia: 45.5},
  chocolate: {sol: 10, lluvia: 29.5},
}
fn sugerir(prob_de_lluvia, margen = 0.1) {
  var plan = {}
  for producto, p in promedio {
    let esperado = p.lluvia * prob_de_lluvia + p.sol * (1 - prob_de_lluvia)
    plan[producto] = ceil(esperado * (1 + margen))
  }
  return plan
}
for prob in [0.0, 0.5, 0.9] { print("lluvia {prob * 100:.0f}%:", sugerir(prob)) }
```

```out
lluvia 0%: {jugo: 42, empanada: 46, chocolate: 11}
lluvia 50%: {jugo: 29, empanada: 48, chocolate: 22}
lluvia 90%: {jugo: 18, empanada: 50, chocolate: 31}
```

## 6. Dudar

Antes de celebrar, pregunta qué podría estar mal:

- **Cinco días es poco.** Pudo ser coincidencia. ¿Cuántos días más harían falta?
- **Solo vemos lo que se vendió.** Si el jugo se acabó a las diez de la mañana, la demanda era mayor de lo que muestra el número.
- **¿Cambió algo más?** Si en los días de lluvia también hubo partido en la escuela, el clima puede ser inocente.

Escribir las dudas junto al resultado no debilita el trabajo. Es lo que separa un análisis de una corazonada con gráficos.

## El informe

Por último, un texto corto, con la conclusión en la primera línea:

```velo
let ventas = [{p: "jugo", total: 700}, {p: "empanada", total: 858}, {p: "chocolate", total: 316}]
let general = ventas.map(v => v.total).sum()
print("""
En los días de lluvia, prepara menos jugo y más chocolate.

Ventas del 1 al 5 de marzo: $ {general:.2f}
{[" - {v.p}: $ {v.total:.2f} ({v.total / general * 100:.0f}%)" for v in ventas].join("\n")}

Límites: cinco días de datos, dos líneas descartadas por errores de anotación.
""".strip())
```

```out
En los días de lluvia, prepara menos jugo y más chocolate.

Ventas del 1 al 5 de marzo: $ 1874.00
 - jugo: $ 700.00 (37%)
 - empanada: $ 858.00 (46%)
 - chocolate: $ 316.00 (17%)

Límites: cinco días de datos, dos líneas descartadas por errores de anotación.
```

## Ve más allá

1. Busca datos abiertos de tu ciudad (autobuses, lluvia, escuelas), descarga un CSV y repite los seis pasos.
2. Haz que el programa lea el archivo y guarde el informe en un `.md`, para ejecutarlo cada semana.
3. Convierte el informe en una página, con `template` y `charts`.

## Lo que aprendiste a hacer

- Mirar, limpiar, preguntar, mostrar, usar y dudar, en ese orden.
- Registrar las decisiones en vez de esconderlas.
- Escribir la conclusión primero.

Fin de la Parte 6. En la próxima, tus programas ganan ventanas, botones, colores y movimiento.
