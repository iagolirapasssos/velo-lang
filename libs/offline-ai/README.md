# Offline AI libraries

Seven libraries of machine learning and artificial intelligence, written from scratch in pure VelloScript. Nothing is sent anywhere: they train and run on the computer, on the phone and in the browser, without internet and without keys.

| Library | What it does |
|---|---|
| `learn` | Classic machine learning: most similar examples, decision trees that explain themselves, forests, gradient boosting, logistic and linear regression, groups, principal components, strange rows, reports and tests |
| `neural` | Small neural networks for pictures, sounds and numbers: convolutions, pooling, normalization, dropout, Adam. They train without freezing the page, and each weight takes one byte when saved |
| `vision` | Pictures: gray, sizes, movement, colors, palettes, lines, gestures and drawings (11 shapes ready) |
| `hearing` | Sound: loudness, notes, claps, the picture of a sound, words and noises that you teach, where a sound begins and ends |
| `language` | Short texts in English, Portuguese and Spanish: language, feelings, texts that are alike, topics, a chat bot that you teach, summaries, and a search that answers with a sentence of your documents |
| `ocr` | Printed text in pictures: scans, screenshots and photos, in Portuguese, English and Spanish |
| `agents` | Characters that learn by playing: rewards (Q-learning), evolution of small brains, thinking ahead (alpha-beta) |

They complete the standard module `ai`, which has tensors, dense networks and language models of online services.

```velo
use learn

let rows = [[5.1, 3.5], [4.9, 3.0], [6.7, 3.1], [6.3, 2.9]]
let kinds = ["small", "small", "big", "big"]
let tree = learn.tree().fit(rows, kinds)
print(tree.predict([6.5, 3.0]))
print(tree.rules(["length", "width"]))
```

```velo
use vision

let hand = vision.gestures()
hand.learn("up", [[0, 100], [0, 0]])
hand.learn("corner", [[0, 0], [100, 0], [100, 100]])
print(hand.guess([[3, 2], [90, 5], [95, 80]]).name)     # corner
```

```velo
use language

let bot = language.chat().learn("what is your name", "I am Bit.").learn("tell me a joke", "I am still learning!")
print(bot.answer("whats ur name?").text)
print(language.feeling("I really love this game").name)
```

```velo
use neural

let net = neural.net([28, 28, 1], [neural.conv(8), neural.pool(), neural.dense(32)], ["circle", "square"])
print(net.size())
# await net.fit(pictures, labels, {epochs: 20, on_step: s => print(s.right)})
```

Every model has `to_data()`, which gives plain data for `json.stringify`, and a way to open it again: `learn.open`, `neural.open`, `vision.gestures(data)`, `hearing.words(rate, data)`, `language.chat(data)`, `agents.open_learner`, `agents.open_evolution`.

## Tests

```
velo run offline_ai_test.velo
```

## Credits

The code is original, made for [Cordel Studio](https://github.com/iagolirapasssos/cordel) and for VelloScript. The ideas come from public research and from projects that are good references to learn more:

- Trees, forests and reports: L. Breiman's *Classification and Regression Trees* and *Random Forests*; the vocabulary of [scikit-learn](https://scikit-learn.org).
- Training: *Adam*, by D. Kingma and J. Ba; [TensorFlow.js](https://www.tensorflow.org/js) and [ConvNetJS](https://github.com/karpathy/convnetjs) as references of networks in the browser.
- Teaching with your own examples: Google's [Teachable Machine](https://teachablemachine.withgoogle.com).
- Gestures: the $1 and $P recognizers, by J. O. Wobbrock, A. D. Wilson, Y. Li, R.-D. Vatavu and L. Anthony.
- Notes and words: P. McLeod's pitch method, the mel scale and dynamic time warping (H. Sakoe and S. Chiba).
- Rewards: *Q-learning*, by C. Watkins; the book of R. Sutton and A. Barto.

These libraries are not made or endorsed by the authors above. No code of theirs was copied.

License: [Apache License 2.0](../../LICENSE).
