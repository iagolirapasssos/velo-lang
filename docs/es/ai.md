<!-- translated from docs/ai.md, sha256 4be981fbcab892ab -->

# Inteligencia artificial (ai)

VelloScript tiene su propia biblioteca de IA, escrita desde cero y sin dependencias. Funciona en la terminal, en los ejecutables y en el navegador.

```velo
use ai
```

| Área | Lo que tienes |
|---|---|
| Tensores | `ai.tensor`, `zeros`, `ones`, `randn`, `eye`, `matmul`, y `+ - *` con tensores |
| Redes neuronales | `ai.model`, `ai.dense`, `ai.dropout`, entrenamiento con `fit`, `predict`, `classify`, `evaluate`, `summary`, `save` y `ai.load` |
| Aprendizaje automático clásico | `linear_regression`, `knn`, `kmeans`, `naive_bayes` |
| Datos | `train_test_split`, `one_hot`, `normalize`, `standardize`, `accuracy`, `confusion_matrix`, `seed` |
| Texto | `tokenize`, `bag_of_words`, `tfidf`, `cosine`, `markov` (generador de texto) |
| Modelos de lenguaje | `chat`, `conversation`, `embed` para OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter y Ollama local |

## Una red neuronal en diez líneas

```velo
use ai
ai.seed(7)   # los mismos resultados en cada ejecución

let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let net = ai.model([
  ai.dense(8, "tanh"),
  ai.dense(1, "sigmoid"),
], loss: "binary_crossentropy", optimizer: "adam", lr: 0.05)

net.fit(x, y, epochs: 500, batch: 4)
print(net.classify(x))     # [0, 1, 1, 0]
net.summary()
```

### Capas

`ai.dense(units, activation)` es una capa totalmente conectada. La cantidad de entradas se descubre con los datos la primera vez. Activaciones: `linear`, `relu`, `leaky_relu`, `sigmoid`, `tanh`, `softmax` (solo en la última capa, con `cross_entropy`). `ai.dropout(rate)` apaga una parte de los valores durante el entrenamiento para reducir el sobreajuste.

### Entrenamiento

```velo
use ai
let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let model = ai.model([ai.dense(8, "tanh"), ai.dense(1, "sigmoid")], loss: "binary_crossentropy")
model.fit(x, y, epochs: 100, batch: 32, verbose: true)
```

| Opción | Significado | Por defecto |
|---|---|---|
| `loss` (en `ai.model`) | `mse`, `mae`, `binary_crossentropy`, `cross_entropy` | `mse` |
| `optimizer` | `adam`, `sgd`, `momentum` | `adam` |
| `lr` | tasa de aprendizaje | 0.01 (0.1 para sgd) |
| `epochs` | pasadas por los datos | 100 |
| `batch` | muestras por actualización | 32 |
| `verbose` | muestra la pérdida durante el entrenamiento | false |
| `target_loss` | se detiene antes cuando la pérdida llega a este valor | ninguno |
| `on_epoch` | función que se llama con `(epoch, loss)` | ninguna |

`model.history` guarda la pérdida de cada época. `model.evaluate(x, y)` devuelve `{loss, accuracy}`.

### Clasificación con varias clases

```velo
use ai
let points = [[1, 1], [1.2, 0.9], [5, 5], [5.1, 4.9], [9, 1], [9.1, 1.2]]
let labels = ["red", "red", "green", "green", "blue", "blue"]
let clf = ai.model([ai.dense(16, "relu"), ai.dense(3, "softmax")], loss: "cross_entropy", lr: 0.05)
clf.fit(points, ai.one_hot(labels), epochs: 300)
let names = ["blue", "green", "red"]     # one_hot ordena los nombres de las clases
print([names[i] for i in clf.classify([[5, 5], [1, 1]])])
```

### Guardar

```velo
use ai
let model = ai.model([ai.dense(4, "relu"), ai.dense(1)])
model.fit([[1], [2], [3]], [2, 4, 6], epochs: 10)
model.save("model.json")        # en el navegador, queda en el almacenamiento local
let again = ai.load("model.json")
print(again.predict([[4]]))
```

## Aprendizaje automático clásico

```velo
use ai
let lr = ai.linear_regression([1, 2, 3, 4], [3, 5, 7, 9])
print(lr.coef, lr.intercept, lr.predict(10), lr.score([1, 2], [3, 5]))

let points = [[1, 1], [1, 2], [8, 8], [9, 8]]
let knn = ai.knn(3).fit(points, ["a", "a", "b", "b"])
print(knn.predict([8, 9]))

let groups = ai.kmeans(points, 2)
print(groups.labels, groups.centers)

let x = points
let y = ["a", "a", "b", "b"]
let [x_train, x_test, y_train, y_test] = ai.train_test_split(x, y, 0.25)
```

## Texto

```velo
use ai
let filter = ai.naive_bayes(["win money now", "meeting at noon"], ["spam", "ok"])
print(filter.predict("win a prize"))

let t = ai.tfidf(["the cat sat", "the dog sat"])
print(ai.cosine(t.vectors[0], t.vectors[1]))

let bot = ai.markov(2).train("the cat sat on the mat and the cat ran to the door")
print(bot.generate(8))
```

## Modelos de lenguaje

Estas funciones llaman a servicios en línea, así que son `async` y necesitan una clave de API. Pon la clave en una variable de entorno (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`) o pasa `key:`. Ollama se ejecuta en tu propia computadora y no necesita clave.

```velo
use ai
let answer = await ai.chat("Explain recursion in one sentence", provider: "openai")
print(answer)

let tutor = ai.conversation(provider: "anthropic", system: "You are a patient programming tutor.")
print(await tutor.ask("What is a variable?"))
print(await tutor.ask("Give me an example in VelloScript."))

let vector = await ai.embed("hello world")
```

Opciones: `provider`, `model`, `key`, `system`, `temperature`, `max_tokens`. Nunca pongas claves de API en código que publiques.

## Velocidad

Los tensores usan `Float64Array` y una multiplicación de matrices que aprovecha bien la caché. Entrenar una red 64-128-10 con 4.000 muestras durante 5 épocas tarda unos 0,6 segundos en una laptop. Para modelos muy grandes, usa `use py "torch"` u otra biblioteca mediante la [interoperabilidad](interop.html).
