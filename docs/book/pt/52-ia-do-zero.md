# Inteligência artificial do zero

Reconhecer um rosto, traduzir, separar mensagens indesejadas: ninguém sabe escrever as regras para isso. A saída foi mudar de estratégia. Em vez de escrever as regras, mostramos **exemplos** e deixamos o programa encontrá-las. Isso se chama **aprendizado de máquina**, e você vai construir um, peça por peça.

## Aprender por semelhança

O método mais simples que funciona: para classificar algo novo, olhe os exemplos mais parecidos e faça uma votação.

```velo
# [peso em gramas, casca lisa de 0 a 1] -> fruta
let exemplos = [
  [[150, 0.9], "maçã"], [[170, 0.95], "maçã"], [[140, 0.85], "maçã"],
  [[130, 0.2], "kiwi"], [[90, 0.1], "kiwi"], [[100, 0.15], "kiwi"],
]

fn distancia(a, b) = sqrt((a[0] / 100 - b[0] / 100) ** 2 + (a[1] - b[1]) ** 2)

fn classificar(novo, k = 3) {
  let proximos = sorted(exemplos, key: e => distancia(e[0], novo)).take(k).map(e => e[1])
  return max(proximos.unique(), key: f => proximos.count(f))
}
print(classificar([145, 0.8]), classificar([110, 0.3]))
```

```out
maçã kiwi
```

São os **k vizinhos mais próximos**. Repare no `/ 100`: sem ele, o peso, com números grandes, dominaria a conta, e a casca não contaria nada. Pôr as medidas na mesma escala é metade do trabalho.

## Aprender ajustando

Agora a ideia central de quase toda a inteligência artificial atual. Queremos a reta `y = a * x + b` que melhor passa pelos pontos. Começamos com qualquer reta, medimos o **erro** e mexemos um pouquinho nos números, na direção em que o erro diminui. Repetimos muitas vezes.

```velo
let xs = [1, 2, 3, 4, 5]
let ys = [3.1, 4.9, 7.2, 8.8, 11.1]      # perto de 2x + 1

var a = 0.0
var b = 0.0
let ritmo = 0.02
for volta in 0..=2000 {
  var erro = 0.0
  var da = 0.0
  var db = 0.0
  for i, x in xs {
    let d = a * x + b - ys[i]            # quanto erramos neste ponto
    erro += d ** 2 / 5
    da += 2 * d * x / 5                  # para onde o erro cresce, mexendo em a
    db += 2 * d / 5                      # e mexendo em b
  }
  a -= ritmo * da                        # andamos no sentido contrário
  b -= ritmo * db
  if volta in [0, 10, 100, 2000] { print("volta {volta:>4}: erro {erro:.4f}, reta {a:.2f}x + {b:.2f}") }
}
```

```out
volta    0: erro 57.2220, reta 1.00x + 0.28
volta   10: erro 0.0557, reta 2.11x + 0.62
volta  100: erro 0.0315, reta 2.05x + 0.82
volta 2000: erro 0.0214, reta 1.99x + 1.05
```

É como descer uma montanha na neblina: sinta com o pé para onde desce e dê um passo. O nome é **descida do gradiente**. Os maiores modelos do mundo são treinados assim, só que com bilhões de números em vez de dois.

Troque `ritmo` por 0.2 e veja o erro explodir: passos grandes demais pulam de uma encosta à outra.

## Um neurônio

Um neurônio artificial faz uma soma com pesos e passa o resultado por uma curva que espreme tudo entre 0 e 1. Vamos ensinar um a fazer o "ou":

```velo
fn espremer(x) = 1 / (1 + 2.718281828 ** -x)

class Neuronio {
  pesos = []
  vies = 0.0
  fn responder(xs) = espremer(xs.zip(self.pesos).map(([x, p]) => x * p).sum() + self.vies)
  fn aprender(xs, certo, ritmo = 1.0) {
    let r = self.responder(xs)
    let ajuste = (certo - r) * ritmo
    self.pesos = self.pesos.map((p, i) => p + ajuste * xs[i])
    self.vies += ajuste
  }
}

fn treinar(tabela, voltas = 2000) {
  let n = Neuronio([0.0, 0.0])
  for _ in 0..voltas { for [xs, certo] in tabela { n.aprender(xs, certo) } }
  return n
}

let ou = [[[0, 0], 0], [[0, 1], 1], [[1, 0], 1], [[1, 1], 1]]
let n = treinar(ou)
for [xs, certo] in ou { print(xs, "->", n.responder(xs).round(2), "certo:", certo) }

let ou_exclusivo = [[[0, 0], 0], [[0, 1], 1], [[1, 0], 1], [[1, 1], 0]]
let m = treinar(ou_exclusivo)
print("ou exclusivo:", ou_exclusivo.map(([xs, _c]) => m.responder(xs).round(2)))
```

```out
[0, 0] -> 0 certo: 0
[0, 1] -> 1 certo: 1
[1, 0] -> 1 certo: 1
[1, 1] -> 1 certo: 1
ou exclusivo: [0.66, 0.5, 0.34, 0.21]
```

O "ou" foi aprendido. O "ou exclusivo", que é um **ou** outro mas não os dois, fica travado em respostas mornas. Não é falta de treino: um neurônio sozinho só traça **uma linha reta** entre as respostas, e aqui nenhuma reta serve. Em 1969, um livro mostrou isso, e a área quase parou por anos.

## Uma rede

A solução: camadas. A primeira aprende pedaços, e a segunda os combina. Escrever a conta à mão é instrutivo e longo. O módulo `ai` já a traz:

```velo
use ai
ai.seed(7)

let x = [[0, 0], [0, 1], [1, 0], [1, 1]]
let y = [0, 1, 1, 0]
let rede = ai.model([
  ai.dense(8, "tanh"),
  ai.dense(1, "sigmoid"),
], loss: "binary_crossentropy", optimizer: "adam", lr: 0.05)

rede.fit(x, y, epochs: 500, batch: 4)
print(rede.classify(x))
```

```out
[0, 1, 1, 0]
```

Oito neurônios no meio, um na saída, e o problema que parou a área cabe em dez linhas.

## O erro mais importante: decorar

Quem decora as respostas da prova antiga tira 10 nela e zero na nova. Modelos fazem o mesmo. Por isso, **nunca** se avalia com os exemplos do treino. Separe uma parte e esconda:

```velo
use random
use ai
random.seed(3)
ai.seed(3)

# pontos dentro de um círculo são "dentro", com 10% de respostas erradas de propósito
fn ponto() {
  let p = [random.float(-1, 1), random.float(-1, 1)]
  let certo = p[0] ** 2 + p[1] ** 2 < 0.5
  return [p, random.bool(0.1) ? not certo : certo]
}
let dados = [ponto() for _ in 0..400]
let treino = dados[:300]
let prova = dados[300:]

for k in [1, 5, 15] {
  let modelo = ai.knn(k).fit(treino.map(d => d[0]), treino.map(d => str(d[1])))
  fn acerto(parte) = parte.filter(d => modelo.predict(d[0]) == str(d[1])).len() / len(parte) * 100
  print("k = {k:>2}: treino {acerto(treino):>5.1f}%, prova {acerto(prova):.0f}%")
}
```

```out
k =  1: treino 100.0%, prova 80%
k =  5: treino  89.7%, prova 83%
k = 15: treino  87.3%, prova 83%
```

Com k = 1, ele acerta **tudo** no treino, porque decorou até os erros. Na prova, perde para quem decorou menos. O nome disso é **sobreajuste**.

## Ensinar a ler mensagens

Um filtro de mensagens indesejadas conta que palavras aparecem em cada tipo. Vamos fazer sem módulo nenhum:

```velo
use math
use text

let treino = [
  ["ganhe dinheiro facil agora", "ruim"], ["clique e ganhe um premio", "ruim"], ["oferta imperdivel ganhe agora", "ruim"],
  ["reuniao amanha as nove", "boa"], ["segue a ata da reuniao", "boa"], ["vamos almocar amanha", "boa"],
]
var contagem = {ruim: {}, boa: {}}
var totais = {ruim: 0, boa: 0}
for [frase, tipo] in treino {
  for p in frase.words() { contagem[tipo][p] = (contagem[tipo][p] ?? 0) + 1; totais[tipo] += 1 }
}

fn pontos(frase, tipo) {
  var total = 0.0
  for p in text.remove_accents(frase).lower().words() {
    total += math.log(((contagem[tipo][p] ?? 0) + 1) / (totais[tipo] + 20))
  }
  return total
}
fn classificar(frase) = max(["ruim", "boa"], key: t => pontos(frase, t))

for f in ["Ganhe um prêmio agora", "A reunião é amanhã"] { print(f, "->", classificar(f)) }
```

```out
Ganhe um prêmio agora -> ruim
A reunião é amanhã -> boa
```

O `+ 1` impede que uma palavra nunca vista zere tudo. Somar logaritmos em vez de multiplicar evita números minúsculos que o computador arredondaria para zero.

## Gerar texto

E os programas que escrevem? A semente da ideia é antiga: dado o que veio antes, qual é a próxima palavra mais provável?

```velo
use random
random.seed(12)
let texto = "o gato viu o rato e o rato viu o queijo e o gato correu e o rato correu para o buraco"
var seguintes = {}
let ps = texto.words()
for i in 0..len(ps) - 1 {
  seguintes[ps[i]] ??= []
  seguintes[ps[i]].append(ps[i + 1])
}
var palavra = "o"
var saida = [palavra]
for _ in 0..12 {
  if palavra not in seguintes { break }
  palavra = random.choice(seguintes[palavra])
  saida.append(palavra)
}
print(saida.join(" "))
```

```out
o rato e o buraco
```

Frases quase com sentido, a partir de uma linha de texto. Os grandes modelos de linguagem olham milhares de palavras para trás, e não uma, com redes de bilhões de pesos. Mas a pergunta que respondem continua a mesma: o que vem depois?

Isso também explica a maior fraqueza deles. Eles produzem o que é **provável**, e o provável nem sempre é **verdadeiro**. Confira o que importa.

## Usar com responsabilidade

- Um modelo aprende os **preconceitos** dos exemplos. Se no passado só contrataram homens, ele aprende que contratar mulheres é estranho.
- Pergunte quem se machuca quando ele erra. Sugerir uma música é uma coisa, negar um empréstimo é outra.
- Prefira o método mais simples que resolve. Uma regra clara vence uma rede misteriosa quando as duas acertam o mesmo.

## Exercícios

**1.** Mude `distancia` das frutas, tirando a divisão por 100, e veja o que acontece com `[110, 0.3]` e com `[140, 0.1]`.

**2.** Treine uma rede para somar dois números entre 0 e 1. Teste com valores fora dessa faixa. O que se aprende?

<details><summary>Ver resposta</summary>

```velo
use ai
use random
ai.seed(1)
random.seed(1)
let x = [[random.float(), random.float()] for _ in 0..200]
let rede = ai.model([ai.dense(8, "tanh"), ai.dense(1)], lr: 0.02)
rede.fit(x, x.map(p => p[0] + p[1]), epochs: 200, batch: 20)
for p in [[0.2, 0.5], [0.9, 0.9], [5, 5]] { print(p, "->", rede.predict([p])) }
```

```out
[0.2, 0.5] -> [0.700606699372013]
[0.9, 0.9] -> [1.79877729862418]
[5, 5] -> [3.95022369261078]
```

Dentro da faixa, quase perfeito. Com [5, 5], um desastre. A rede não descobriu **a soma**. Descobriu uma curva que se parece com ela onde havia exemplos.

</details>

**3.** No gerador de texto, use as **duas** palavras anteriores como chave e um texto maior, de sua autoria. O que melhora e o que piora?

<details><summary>Dica</summary>

A chave pode ser `"{a} {b}"`. As frases ficam mais corretas, mas, com pouco texto, passam a copiar trechos inteiros do original: é o sobreajuste, com outra roupa.

</details>

## Resumo

- Aprender é ajustar números para diminuir um erro, com exemplos.
- Um neurônio traça uma reta. Camadas fazem formas.
- Avalie sempre com exemplos que o modelo nunca viu.
- Modelos imitam o que viram, com os defeitos junto.
