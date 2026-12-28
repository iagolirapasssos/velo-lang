<!-- translated from docs/ai.md, sha256 4be981fbcab892ab -->

# Inteligência artificial (ai)

A VelloScript tem a sua própria biblioteca de IA, escrita do zero e sem dependências. Ela funciona no terminal, nos executáveis e no navegador.

```velo
use ai
```

| Área | O que você tem |
|---|---|
| Tensores | `ai.tensor`, `zeros`, `ones`, `randn`, `eye`, `matmul`, e `+ - *` com tensores |
| Redes neurais | `ai.model`, `ai.dense`, `ai.dropout`, treinamento com `fit`, `predict`, `classify`, `evaluate`, `summary`, `save` e `ai.load` |
| Aprendizado de máquina clássico | `linear_regression`, `knn`, `kmeans`, `naive_bayes` |
| Dados | `train_test_split`, `one_hot`, `normalize`, `standardize`, `accuracy`, `confusion_matrix`, `seed` |
| Texto | `tokenize`, `bag_of_words`, `tfidf`, `cosine`, `markov` (gerador de texto) |
| Modelos de linguagem | `chat`, `conversation`, `embed` para OpenAI, Anthropic, Gemini, Groq, DeepSeek, OpenRouter e Ollama local |

## Uma rede neural em dez linhas

```velo
use ai
ai.seed(7)   # os mesmos resultados em toda execução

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

### Camadas

`ai.dense(units, activation)` é uma camada totalmente conectada. O número de entradas é descoberto pelos dados na primeira vez. Ativações: `linear`, `relu`, `leaky_relu`, `sigmoid`, `tanh`, `softmax` (só na última camada, com `cross_entropy`). `ai.dropout(rate)` desliga uma parte dos valores durante o treinamento para reduzir o sobreajuste.

### Treinamento

```velo
use ai
let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let model = ai.model([ai.dense(8, "tanh"), ai.dense(1, "sigmoid")], loss: "binary_crossentropy")
model.fit(x, y, epochs: 100, batch: 32, verbose: true)
```

| Opção | Significado | Padrão |
|---|---|---|
| `loss` (em `ai.model`) | `mse`, `mae`, `binary_crossentropy`, `cross_entropy` | `mse` |
| `optimizer` | `adam`, `sgd`, `momentum` | `adam` |
| `lr` | taxa de aprendizado | 0.01 (0.1 para sgd) |
| `epochs` | passagens pelos dados | 100 |
| `batch` | amostras por atualização | 32 |
| `verbose` | mostra a perda durante o treinamento | false |
| `target_loss` | para antes quando a perda chega a este valor | nenhum |
| `on_epoch` | função chamada com `(epoch, loss)` | nenhuma |

`model.history` guarda a perda de cada época. `model.evaluate(x, y)` devolve `{loss, accuracy}`.

### Classificação com várias classes

```velo
use ai
let points = [[1, 1], [1.2, 0.9], [5, 5], [5.1, 4.9], [9, 1], [9.1, 1.2]]
let labels = ["red", "red", "green", "green", "blue", "blue"]
let clf = ai.model([ai.dense(16, "relu"), ai.dense(3, "softmax")], loss: "cross_entropy", lr: 0.05)
clf.fit(points, ai.one_hot(labels), epochs: 300)
let names = ["blue", "green", "red"]     # one_hot ordena os nomes das classes
print([names[i] for i in clf.classify([[5, 5], [1, 1]])])
```

### Salvar

```velo
use ai
let model = ai.model([ai.dense(4, "relu"), ai.dense(1)])
model.fit([[1], [2], [3]], [2, 4, 6], epochs: 10)
model.save("model.json")        # no navegador, fica no armazenamento local
let again = ai.load("model.json")
print(again.predict([[4]]))
```

## Aprendizado de máquina clássico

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

## Modelos de linguagem

Estas funções chamam serviços online, então são `async` e precisam de uma chave de API. Coloque a chave em uma variável de ambiente (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `OPENROUTER_API_KEY`) ou passe `key:`. O Ollama roda no seu próprio computador e não precisa de chave.

```velo
use ai
let answer = await ai.chat("Explain recursion in one sentence", provider: "openai")
print(answer)

let tutor = ai.conversation(provider: "anthropic", system: "You are a patient programming tutor.")
print(await tutor.ask("What is a variable?"))
print(await tutor.ask("Give me an example in VelloScript."))

let vector = await ai.embed("hello world")
```

Opções: `provider`, `model`, `key`, `system`, `temperature`, `max_tokens`. Nunca coloque chaves de API em código que você publica.

## Velocidade

Os tensores usam `Float64Array` e uma multiplicação de matrizes que aproveita bem o cache. Treinar uma rede 64-128-10 com 4.000 amostras por 5 épocas leva cerca de 0,6 segundo em um notebook. Para modelos muito grandes, use `use py "torch"` ou outra biblioteca pela [interoperabilidade](interop.html).
