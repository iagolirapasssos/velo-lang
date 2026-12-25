# Artificial intelligence (ai)

VelloScript has its own AI library, written from scratch with no dependencies. It works in the terminal, in executables and in the browser.

```velo
use ai
```

| Area | What you get |
|---|---|
| Tensors | `ai.tensor`, `zeros`, `ones`, `randn`, `eye`, `matmul`, and `+ - *` on tensors |
| Neural networks | `ai.model`, `ai.dense`, `ai.dropout`, training with `fit`, `predict`, `classify`, `evaluate`, `summary`, `save` and `ai.load` |
| Classic machine learning | `linear_regression`, `knn`, `kmeans`, `naive_bayes` |
| Data | `train_test_split`, `one_hot`, `normalize`, `standardize`, `accuracy`, `confusion_matrix`, `seed` |
| Text | `tokenize`, `bag_of_words`, `tfidf`, `cosine`, `markov` (text generator) |
| Language models | `chat`, `conversation`, `embed` for OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter and local Ollama |

## A neural network in ten lines

```velo
use ai
ai.seed(7)   # same results every run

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

### Layers

`ai.dense(units, activation)` is a fully connected layer. The number of inputs is found from the data the first time. Activations: `linear`, `relu`, `leaky_relu`, `sigmoid`, `tanh`, `softmax` (last layer only, with `cross_entropy`). `ai.dropout(rate)` turns off a fraction of values during training to reduce overfitting.

### Training

```velo
use ai
let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let model = ai.model([ai.dense(8, "tanh"), ai.dense(1, "sigmoid")], loss: "binary_crossentropy")
model.fit(x, y, epochs: 100, batch: 32, verbose: true)
```

| Option | Meaning | Default |
|---|---|---|
| `loss` (in `ai.model`) | `mse`, `mae`, `binary_crossentropy`, `cross_entropy` | `mse` |
| `optimizer` | `adam`, `sgd`, `momentum` | `adam` |
| `lr` | learning rate | 0.01 (0.1 for sgd) |
| `epochs` | passes over the data | 100 |
| `batch` | samples per update | 32 |
| `verbose` | print the loss as it trains | false |
| `target_loss` | stop early when the loss is this low | none |
| `on_epoch` | function called with `(epoch, loss)` | none |

`model.history` keeps the loss of every epoch. `model.evaluate(x, y)` returns `{loss, accuracy}`.

### Classification with several classes

```velo
use ai
let points = [[1, 1], [1.2, 0.9], [5, 5], [5.1, 4.9], [9, 1], [9.1, 1.2]]
let labels = ["red", "red", "green", "green", "blue", "blue"]
let clf = ai.model([ai.dense(16, "relu"), ai.dense(3, "softmax")], loss: "cross_entropy", lr: 0.05)
clf.fit(points, ai.one_hot(labels), epochs: 300)
let names = ["blue", "green", "red"]     # one_hot sorts the class names
print([names[i] for i in clf.classify([[5, 5], [1, 1]])])
```

### Saving

```velo
use ai
let model = ai.model([ai.dense(4, "relu"), ai.dense(1)])
model.fit([[1], [2], [3]], [2, 4, 6], epochs: 10)
model.save("model.json")        # in the browser it is kept in local storage
let again = ai.load("model.json")
print(again.predict([[4]]))
```

## Classic machine learning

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

## Text

```velo
use ai
let filter = ai.naive_bayes(["win money now", "meeting at noon"], ["spam", "ok"])
print(filter.predict("win a prize"))

let t = ai.tfidf(["the cat sat", "the dog sat"])
print(ai.cosine(t.vectors[0], t.vectors[1]))

let bot = ai.markov(2).train("the cat sat on the mat and the cat ran to the door")
print(bot.generate(8))
```

## Language models

These call online services, so they are `async` and need an API key. Put the key in an environment variable (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`) or pass `key:`. Ollama runs on your own computer and needs no key.

```velo
use ai
let answer = await ai.chat("Explain recursion in one sentence", provider: "openai")
print(answer)

let tutor = ai.conversation(provider: "anthropic", system: "You are a patient programming tutor.")
print(await tutor.ask("What is a variable?"))
print(await tutor.ask("Give me an example in VelloScript."))

let vector = await ai.embed("hello world")
```

Options: `provider`, `model`, `key`, `system`, `temperature`, `max_tokens`. Never put API keys in code you publish.

## Speed

Tensors use `Float64Array` and cache-friendly matrix multiplication. Training a 64-128-10 network on 4,000 samples for 5 epochs takes about 0.6 seconds on a laptop. For very large models, use `use py "torch"` or another library through [interoperability](interop.html).
