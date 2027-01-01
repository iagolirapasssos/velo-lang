# Estadística y gráficos

Los números de una tabla no hablan solos. La estadística los resume, y un buen gráfico los muestra. Los dos también pueden mentir, y saber cómo es la mejor defensa.

## El centro

```velo
use stats
let sueldos = [2100, 2300, 2300, 2500, 2700, 2900, 48000]
print("promedio: {stats.mean(sueldos):.0f}")
print("mediana: ", stats.median(sueldos))
print("moda:    ", stats.mode(sueldos))
```

```out
promedio: 8971
mediana:  2500
moda:     2300
```

El promedio dice que se ganan casi nueve mil. Nadie gana eso. Un valor fuera de lo común arrastró el promedio entero. La **mediana**, el valor del medio, ni se enteró. Cuando leas "el ingreso promedio", pregunta por la mediana.

## La dispersión

Dos grupos con el mismo promedio pueden ser muy diferentes:

```velo
use stats
let grupo_a = [7, 7, 6.5, 7.5, 7, 7]
let grupo_b = [10, 4, 9.5, 3.5, 10, 5]
for [nombre, notas] in [["A", grupo_a], ["B", grupo_b]] {
  print("{nombre}: promedio {stats.mean(notas):.1f}, desviación {stats.stdev(notas):.2f}, de {min(notas)} a {max(notas)}")
}
```

```out
A: promedio 7.0, desviación 0.29, de 6.5 a 7.5
B: promedio 7.0, desviación 2.87, de 3.5 a 10
```

La **desviación estándar** mide cuánto suelen alejarse los valores del promedio. Es la raíz del promedio de los cuadrados de las distancias:

```velo
use stats
fn desviacion(xs) {
  let m = xs.avg()
  return sqrt(xs.map(x => (x - m) ** 2).avg())
}
print(desviacion([10, 4, 9.5, 3.5, 10, 5]).round(4), stats.stdev([10, 4, 9.5, 3.5, 10, 5]).round(4))
```

```out
2.8723 2.8723
```

## La forma: histogramas

¿Cuántos valores caen en cada franja? Vamos a sumar 3 dados, diez mil veces:

```velo
use random
random.seed(4)
var cuantos = {}
for _ in 0..10000 {
  let suma = random.int(1, 6) + random.int(1, 6) + random.int(1, 6)
  cuantos[suma] = (cuantos[suma] ?? 0) + 1
}
for suma in 3..=18 { print("{suma:>2} {"█" * round((cuantos[suma] ?? 0) / 40)}") }
```

```out
 3 █
 4 ███
 5 ███████
 6 ███████████
 7 █████████████████
 8 ████████████████████████
 9 ██████████████████████████████
10 ███████████████████████████████
11 ███████████████████████████████
12 █████████████████████████████
13 ████████████████████████
14 ██████████████████
15 ████████████
16 ███████
17 ███
18 █
```

Esa montaña es la **curva normal**. Aparece siempre que se suman muchos pequeños azares: alturas, errores de medida, notas.

## Relaciones

¿Quien estudia más saca mejores notas? La **correlación** va de -1 (uno sube, el otro baja) a 1 (suben juntos). Cerca de cero, no hay relación en línea recta.

```velo
use stats
let horas = [1, 2, 3, 4, 5, 6, 7, 8]
let notas = [4.0, 4.5, 5.5, 5.0, 6.5, 7.5, 7.0, 9.0]
print("correlación {stats.correlation(horas, notas):.3f}")
let recta = stats.linear_regression(horas, notas)
print("nota = {recta.intercept:.2f} + {recta.slope:.2f} x horas")
print("previsión para 9 horas: {recta.intercept + recta.slope * 9:.1f}")
```

```out
correlación 0.952
nota = 3.18 + 0.65 x horas
previsión para 9 horas: 9.1
```

La **regresión** encontró la recta más cercana a los puntos. Cuidado al usarla lejos de los datos: con 20 horas, prevé una nota de 16.

Y el aviso más importante de la estadística: **correlación no es causa**. En verano crecen las ventas de helado y los ahogamientos. El helado es inocente. El calor causa los dos.

## Gráficos

La biblioteca `charts` hace gráficos como imágenes. Aquí en la página, el resultado aparece dibujado:

```velo live
use charts
print(charts.bar(["ene", "feb", "mar", "abr", "may"], [12, 18, 9, 24, 21], {title: "Libros leídos por la clase"}))
```

```velo live
use charts
print(charts.line(["lun", "mar", "mié", "jue", "vie"], {"mañana": [18, 19, 21, 20, 22], tarde: [27, 29, 31, 28, 30]}, {title: "Temperatura"}))
```

```velo live
use charts
use random
random.seed(2)
let puntos = [[x, 2 + 0.8 * x + random.gauss(0, 1)] for x in 0..20]
print(charts.scatter(puntos, {title: "Horas de estudio y nota", x_title: "horas"}))
```

### Elegir el gráfico

| Pregunta | Gráfico |
|---|---|
| ¿Quién tiene más? | barras |
| ¿Cómo cambió con el tiempo? | línea |
| ¿Cómo se relacionan dos medidas? | puntos |
| ¿Cómo se reparten los valores? | histograma |
| ¿Qué parte del todo? | barras apiladas, o pastel con dos o tres porciones |

### Cómo miente un gráfico

El truco más común es cortar el eje. Mira los mismos dos números, 50 y 52, dibujados a partir de cero y a partir de 49:

```velo
for [titulo, base] in [["empezando en cero", 0], ["empezando en 49", 49]] {
  print(titulo)
  for [nombre, v] in [["marca A", 50], ["marca B", 52]] {
    print("  {nombre} {"█" * round((v - base) * 40 / (52 - base))} {v}")
  }
}
```

```out
empezando en cero
  marca A ██████████████████████████████████████ 50
  marca B ████████████████████████████████████████ 52
empezando en 49
  marca A █████████████ 50
  marca B ████████████████████████████████████████ 52
```

En el segundo, B parece el triple de A. Los números no cambiaron. En las barras, empieza siempre en cero.

## Simular para entender: el intervalo de confianza

Una encuesta preguntó a 400 personas, y el 52% prefiere el azul. ¿El azul va ganando? Vamos a suponer que la verdad fuera **50%** y ver qué suelen dar encuestas así:

```velo
use random
random.seed(9)
let resultados = sorted([[random.bool(0.5) ? 1 : 0 for _ in 0..400].sum() / 4 for _ in 0..2000])
print("95 de cada 100 encuestas darían entre {resultados[50]:.1f}% y {resultados[1949]:.1f}%")
print("darían 52% o más: {resultados.filter(r => r >= 52).len() / 20:.0f}% de las veces")
```

```out
95 de cada 100 encuestas darían entre 45.0% y 54.8%
darían 52% o más: 21% de las veces
```

Incluso con un empate de verdad, 52% aparecería con frecuencia. La encuesta no prueba nada. Eso es lo que quiere decir "margen de error de cinco puntos". Acabas de hacer una **prueba de hipótesis** sin ninguna fórmula.

## Ejercicios

**1.** ¿Qué probabilidad hay de que, en un grupo de 30 personas, dos cumplan años el mismo día? Simúlalo.

<details><summary>Ver la respuesta</summary>

```velo
use random
random.seed(6)
fn repite(n) {
  let dias = [random.int(1, 365) for _ in 0..n]
  return len(set(dias)) < n
}
for n in [10, 23, 30, 50] {
  print("{n} personas: {[repite(n) ? 1 : 0 for _ in 0..4000].avg() * 100:.0f}%")
}
```

```out
10 personas: 12%
23 personas: 50%
30 personas: 69%
50 personas: 97%
```

Con 23 personas ya es mitad y mitad. Casi nadie lo cree antes de verlo.

</details>

**2.** Calcula la mediana y el promedio de los tiempos de respuesta `[80, 95, 90, 100, 85, 4000]`. ¿Cuál le mostrarías a tu jefe? ¿Y qué esconderías mostrando solo esa?

<details><summary>Ver la respuesta</summary>

```velo
use stats
let t = [80, 95, 90, 100, 85, 4000]
print(stats.median(t), stats.mean(t), max(t))
```

```out
92.5 741.666666666667 4000
```

La mediana, 92,5, muestra la experiencia común. Pero esconde que una persona esperó cuatro segundos. Por eso quien cuida sistemas mira la mediana **y** los peores casos.

</details>

**3.** Estima π lanzando puntos al azar en un cuadrado y contando cuántos caen en el círculo.

<details><summary>Ver la respuesta</summary>

```velo
use random
random.seed(1)
let n = 200000
var dentro = 0
for _ in 0..n { if random.float() ** 2 + random.float() ** 2 <= 1 { dentro += 1 } }
print((4 * dentro / n).round(2))
```

```out
3.14
```

El cuarto de círculo ocupa π/4 del cuadrado.

</details>

## Resumen

- Mediana para datos con valores extremos, desviación para la dispersión.
- Correlación no es causa.
- Las barras empiezan en cero.
- En la duda, simula: el azar produce más patrones de lo que parece.
