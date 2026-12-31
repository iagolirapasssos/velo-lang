# Inteligencia artificial desde cero

Reconocer un rostro, traducir, separar mensajes no deseados: nadie sabe escribir las reglas para eso. La salida fue cambiar de estrategia. En vez de escribir las reglas, mostramos **ejemplos** y dejamos que el programa las encuentre. Eso se llama **aprendizaje automático**, y vas a construir uno, pieza por pieza.

## Aprender por semejanza

El método más simple que funciona: para clasificar algo nuevo, mira los ejemplos más parecidos y haz una votación.

```velo
# [peso en gramos, piel lisa de 0 a 1] -> fruta
let ejemplos = [
  [[150, 0.9], "manzana"], [[170, 0.95], "manzana"], [[140, 0.85], "manzana"],
  [[130, 0.2], "kiwi"], [[90, 0.1], "kiwi"], [[100, 0.15], "kiwi"],
]

fn distancia(a, b) = sqrt((a[0] / 100 - b[0] / 100) ** 2 + (a[1] - b[1]) ** 2)

fn clasificar(nuevo, k = 3) {
  let cercanos = sorted(ejemplos, key: e => distancia(e[0], nuevo)).take(k).map(e => e[1])
  return max(cercanos.unique(), key: f => cercanos.count(f))
}
print(clasificar([145, 0.8]), clasificar([110, 0.3]))
```

```out
manzana kiwi
```

Son los **k vecinos más cercanos**. Fíjate en el `/ 100`: sin él, el peso, con números grandes, dominaría la cuenta, y la piel no contaría nada. Poner las medidas en la misma escala es la mitad del trabajo.

## Aprender ajustando

Ahora la idea central de casi toda la inteligencia artificial actual. Queremos la recta `y = a * x + b` que mejor pasa por los puntos. Empezamos con cualquier recta, medimos el **error** y movemos un poquito los números, en la dirección en que el error disminuye. Repetimos muchas veces.

```velo
let xs = [1, 2, 3, 4, 5]
let ys = [3.1, 4.9, 7.2, 8.8, 11.1]      # cerca de 2x + 1

var a = 0.0
var b = 0.0
let ritmo = 0.02
for vuelta in 0..=2000 {
  var error = 0.0
  var da = 0.0
  var db = 0.0
  for i, x in xs {
    let d = a * x + b - ys[i]            # cuánto fallamos en este punto
    error += d ** 2 / 5
    da += 2 * d * x / 5                  # hacia dónde crece el error, moviendo a
    db += 2 * d / 5                      # y moviendo b
  }
  a -= ritmo * da                        # andamos en sentido contrario
  b -= ritmo * db
  if vuelta in [0, 10, 100, 2000] { print("vuelta {vuelta:>4}: error {error:.4f}, recta {a:.2f}x + {b:.2f}") }
}
```

```out
vuelta    0: error 57.2220, recta 1.00x + 0.28
vuelta   10: error 0.0557, recta 2.11x + 0.62
vuelta  100: error 0.0315, recta 2.05x + 0.82
vuelta 2000: error 0.0214, recta 1.99x + 1.05
```

Es como bajar una montaña en la niebla: siente con el pie hacia dónde baja y da un paso. El nombre es **descenso del gradiente**. Los mayores modelos del mundo se entrenan así, solo que con miles de millones de números en vez de dos.

Cambia `ritmo` por 0.2 y mira cómo explota el error: los pasos demasiado grandes saltan de una ladera a la otra.

## Una neurona

Una neurona artificial hace una suma con pesos y pasa el resultado por una curva que lo aprieta todo entre 0 y 1. Vamos a enseñarle a una a hacer el "o":

```velo
fn apretar(x) = 1 / (1 + 2.718281828 ** -x)

class Neurona {
  pesos = []
  sesgo = 0.0
  fn responder(xs) = apretar(xs.zip(self.pesos).map(([x, p]) => x * p).sum() + self.sesgo)
  fn aprender(xs, correcto, ritmo = 1.0) {
    let r = self.responder(xs)
    let ajuste = (correcto - r) * ritmo
    self.pesos = self.pesos.map((p, i) => p + ajuste * xs[i])
    self.sesgo += ajuste
  }
}

fn entrenar(tabla, vueltas = 2000) {
  let n = Neurona([0.0, 0.0])
  for _ in 0..vueltas { for [xs, correcto] in tabla { n.aprender(xs, correcto) } }
  return n
}

let tabla_o = [[[0, 0], 0], [[0, 1], 1], [[1, 0], 1], [[1, 1], 1]]
let n = entrenar(tabla_o)
for [xs, correcto] in tabla_o { print(xs, "->", n.responder(xs).round(2), "correcto:", correcto) }

let o_exclusivo = [[[0, 0], 0], [[0, 1], 1], [[1, 0], 1], [[1, 1], 0]]
let m = entrenar(o_exclusivo)
print("o exclusivo:", o_exclusivo.map(([xs, _c]) => m.responder(xs).round(2)))
```

```out
[0, 0] -> 0 correcto: 0
[0, 1] -> 1 correcto: 1
[1, 0] -> 1 correcto: 1
[1, 1] -> 1 correcto: 1
o exclusivo: [0.66, 0.5, 0.34, 0.21]
```

El "o" se aprendió. El "o exclusivo", que es uno **u** otro pero no los dos, queda atascado en respuestas tibias. No es falta de entrenamiento: una neurona sola solo traza **una línea recta** entre las respuestas, y aquí ninguna recta sirve. En 1969, un libro lo mostró, y el área casi se detuvo durante años.

## Una red

La solución: capas. La primera aprende pedazos, y la segunda los combina. Escribir la cuenta a mano es instructivo y largo. El módulo `ai` ya la trae:

```velo
use ai
ai.seed(7)

let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let red = ai.model([
  ai.dense(8, "tanh"),
  ai.dense(1, "sigmoid"),
], loss: "binary_crossentropy", optimizer: "adam", lr: 0.05)

red.fit(x, y, epochs: 500, batch: 4)
print(red.classify(x))
```

```out
[0, 1, 1, 0]
```

Ocho neuronas en medio, una a la salida, y el problema que detuvo al área cabe en diez líneas.

## El error más importante: memorizar

Quien se aprende de memoria las respuestas del examen anterior saca un 10 en ese y un cero en el nuevo. Los modelos hacen lo mismo. Por eso, **nunca** se evalúa con los ejemplos del entrenamiento. Separa una parte y escóndela:

```velo
use random
use ai
random.seed(3)
ai.seed(3)

# los puntos dentro de un círculo son "dentro", con 10% de respuestas equivocadas a propósito
fn punto() {
  let p = [random.float(-1, 1), random.float(-1, 1)]
  let correcto = p[0] ** 2 + p[1] ** 2 < 0.5
  return [p, random.bool(0.1) ? not correcto : correcto]
}
let datos = [punto() for _ in 0..400]
let entrenamiento = datos[:300]
let examen = datos[300:]

for k in [1, 5, 15] {
  let modelo = ai.knn(k).fit(entrenamiento.map(d => d[0]), entrenamiento.map(d => str(d[1])))
  fn acierto(parte) = parte.filter(d => modelo.predict(d[0]) == str(d[1])).len() / len(parte) * 100
  print("k = {k:>2}: entrenamiento {acierto(entrenamiento):>5.1f}%, examen {acierto(examen):.0f}%")
}
```

```out
k =  1: entrenamiento 100.0%, examen 80%
k =  5: entrenamiento  89.7%, examen 83%
k = 15: entrenamiento  87.3%, examen 83%
```

Con k = 1, acierta **todo** en el entrenamiento, porque memorizó hasta los errores. En el examen, pierde contra quien memorizó menos. El nombre de eso es **sobreajuste**.

## Enseñar a leer mensajes

Un filtro de mensajes no deseados cuenta qué palabras aparecen en cada tipo. Vamos a hacerlo sin ningún módulo:

```velo
use math
use text

let entrenamiento = [
  ["gane dinero facil ahora", "malo"], ["pulse y gane un premio", "malo"], ["oferta increible gane ahora", "malo"],
  ["reunion mañana a las nueve", "bueno"], ["aqui van las notas de la reunion", "bueno"], ["vamos a almorzar mañana", "bueno"],
].map(([frase, tipo]) => [text.remove_accents(frase), tipo])
var conteo = {malo: {}, bueno: {}}
var totales = {malo: 0, bueno: 0}
for [frase, tipo] in entrenamiento {
  for p in frase.words() { conteo[tipo][p] = (conteo[tipo][p] ?? 0) + 1; totales[tipo] += 1 }
}

fn puntos(frase, tipo) {
  var total = 0.0
  for p in text.remove_accents(frase).lower().words() {
    total += math.log(((conteo[tipo][p] ?? 0) + 1) / (totales[tipo] + 20))
  }
  return total
}
fn clasificar(frase) = max(["malo", "bueno"], key: t => puntos(frase, t))

for f in ["Gane un premio ahora", "La reunión es mañana"] { print(f, "->", clasificar(f)) }
```

```out
Gane un premio ahora -> malo
La reunión es mañana -> bueno
```

El `+ 1` impide que una palabra nunca vista lo ponga todo en cero. Sumar logaritmos en vez de multiplicar evita números minúsculos que la computadora redondearía a cero.

## Generar texto

¿Y los programas que escriben? La semilla de la idea es antigua: dado lo que vino antes, ¿cuál es la próxima palabra más probable?

```velo
use random
random.seed(12)
let texto = "el gato vio al perro y el perro vio el queso y el gato corrió y el perro corrió hacia el gato"
var siguientes = {}
let ps = texto.words()
for i in 0..len(ps) - 1 {
  siguientes[ps[i]] ??= []
  siguientes[ps[i]].append(ps[i + 1])
}
var palabra = "el"
var salida = [palabra]
for _ in 0..12 {
  if palabra not in siguientes { break }
  palabra = random.choice(siguientes[palabra])
  salida.append(palabra)
}
print(salida.join(" "))
```

```out
el perro y el gato vio al perro vio el perro y el
```

Frases casi con sentido, a partir de una línea de texto. Los grandes modelos de lenguaje miran miles de palabras hacia atrás, y no una, con redes de miles de millones de pesos. Pero la pregunta que responden sigue siendo la misma: ¿qué viene después?

Eso también explica su mayor debilidad. Producen lo que es **probable**, y lo probable no siempre es **verdadero**. Comprueba lo que importa.

## Usar con responsabilidad

- Un modelo aprende los **prejuicios** de los ejemplos. Si en el pasado solo contrataron hombres, aprende que contratar mujeres es raro.
- Pregunta quién sale lastimado cuando se equivoca. Sugerir una canción es una cosa, negar un préstamo es otra.
- Prefiere el método más simple que lo resuelva. Una regla clara le gana a una red misteriosa cuando las dos aciertan lo mismo.

## Ejercicios

**1.** Cambia `distancia` en las frutas, quitando la división entre 100, y mira qué pasa con `[110, 0.3]` y con `[140, 0.1]`.

**2.** Entrena una red para sumar dos números entre 0 y 1. Pruébala con valores fuera de esa franja. ¿Qué se aprende?

<details><summary>Ver la respuesta</summary>

```velo
use ai
use random
ai.seed(1)
random.seed(1)
let x = [[random.float(), random.float()] for _ in 0..200]
let red = ai.model([ai.dense(8, "tanh"), ai.dense(1)], lr: 0.02)
red.fit(x, x.map(p => p[0] + p[1]), epochs: 200, batch: 20)
for p in [[0.2, 0.5], [0.9, 0.9], [5, 5]] { print("{p} -> {red.predict([p])[0]:.2f}") }
```

```out
[0.2, 0.5] -> 0.70
[0.9, 0.9] -> 1.80
[5, 5] -> 3.95
```

Dentro de la franja, casi perfecto. Con [5, 5], un desastre. La red no descubrió **la suma**. Descubrió una curva que se le parece donde había ejemplos.

</details>

**3.** En el generador de texto, usa las **dos** palabras anteriores como clave y un texto mayor, escrito por ti. ¿Qué mejora y qué empeora?

<details><summary>Pista</summary>

La clave puede ser `"{a} {b}"`. Las frases quedan más correctas, pero, con poco texto, pasan a copiar trozos enteros del original: es el sobreajuste, con otra ropa.

</details>

## Resumen

- Aprender es ajustar números para disminuir un error, con ejemplos.
- Una neurona traza una recta. Las capas hacen formas.
- Evalúa siempre con ejemplos que el modelo nunca vio.
- Los modelos imitan lo que vieron, con los defectos incluidos.
