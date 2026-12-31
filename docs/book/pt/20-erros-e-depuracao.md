# Erros e a arte de achá-los

Todo programa tem defeitos em algum momento da vida. A diferença entre quem começa e quem tem experiência não é errar menos: é achar o erro mais rápido. Este capítulo trata das duas metades do assunto, os erros que o programa deve **tratar** e os que você deve **caçar**.

## Três tipos de erro

**De compilação.** O texto não está certo: falta um parêntese, um nome não existe. O programa nem começa. É o mais fácil, porque o compilador aponta.

**De execução.** O texto está certo, mas algo impossível foi pedido no caminho: ler a posição 10 de uma lista de 3, converter "vinte" em número.

**De lógica.** O programa roda até o fim, sem reclamar, e responde errado. É o mais perigoso, porque ninguém avisa.

## Tratar erros de execução

Quando algo pode falhar por motivos fora do seu controle, tente e prepare-se para o pior:

```velo in="vinte"
try {
  let idade = int(input("Sua idade: "))
  print("Ano que vem você faz", idade + 1)
} catch e {
  print("Isso não é um número. O programa disse:", e.message)
}
print("E a vida segue.")
```

```out
Sua idade: vinte
Isso não é um número. O programa disse: int("vinte"): not a number
E a vida segue.
```

O bloco `try` é tentado. Se qualquer linha dele falhar, o programa pula para o `catch`, com o erro guardado em `e`, e continua depois. Sem falha, o `catch` é ignorado.

Combinado com um laço, você tem perguntas que não quebram:

```velo in="vinte|-3|20"
fn perguntar_inteiro(pergunta, minimo = -inf) {
  loop {
    try {
      let n = int(input(pergunta))
      if n >= minimo { return n }
      print("Precisa ser pelo menos {minimo}.")
    } catch {
      print("Digite um número inteiro.")
    }
  }
}
let idade = perguntar_inteiro("Sua idade: ", minimo: 0)
print("Anotado: {idade}")
```

```out
Sua idade: vinte
Digite um número inteiro.
Sua idade: -3
Precisa ser pelo menos 0.
Sua idade: 20
Anotado: 20
```

Guarde essa função. Ela serve em quase todo programa que conversa com alguém.

## Criar os seus erros

Uma função que recebe algo impossível deve avisar em vez de devolver bobagem. Use `throw`:

```velo
fn media(xs) {
  if len(xs) == 0 { throw Error("não há média de uma lista vazia") }
  return sum(xs) / len(xs)
}

for notas in [[8, 6], []] {
  try { print(media(notas)) }
  catch e { print("Problema:", e.message) }
}
```

```out
7
Problema: não há média de uma lista vazia
```

O erro sobe de função em função até encontrar um `try`. Se não encontrar nenhum, o programa para e mostra a mensagem. Isso é bom: um programa que para na hora do problema é mais fácil de consertar que um que segue com dados estragados.

### finally: aconteça o que acontecer

```velo
fn usar_recurso(falhar) {
  print("abriu")
  try {
    if falhar { throw Error("deu ruim no meio") }
    print("usou")
  } catch e {
    print("erro:", e.message)
  } finally {
    print("fechou")
  }
}
usar_recurso(false)
usar_recurso(true)
```

```out
abriu
usou
fechou
abriu
erro: deu ruim no meio
fechou
```

O `defer` faz o mesmo com menos cerimônia: agenda uma ação para o fim da função, haja o que houver.

```velo
fn tarefa() {
  print("abriu")
  defer print("fechou")
  print("trabalhando")
}
tarefa()
```

```out
abriu
trabalhando
fechou
```

## nil ou erro?

Há duas formas de dizer "não deu". Uma regra que funciona:

- Se **não achar** é um resultado normal, devolva `nil`. Procurar um contato na agenda é assim.
- Se **não era para acontecer**, lance um erro. Sacar mais do que há na conta é assim.

## Caçar erros de lógica

Este programa deveria dar a média das notas. Rode:

```velo
fn media(notas) {
  var soma = 0
  for i in 1..len(notas) {
    soma += notas[i]
  }
  return soma / len(notas)
}
print(media([10, 8, 6]))
```

```out
4.66666666666667
```

A média de 10, 8 e 6 é 8, e saiu 4,67. O que fazer?

**1. Encontre o menor caso que falha.** Com uma nota só, `media([10])` dá quanto? Quanto menor o caso, menos lugares onde procurar.

**2. Olhe os valores no caminho.** Coloque `print` nos pontos importantes. Mostre também o nome de cada valor, para não se perder:

```velo
fn media(notas) {
  var soma = 0
  for i in 1..len(notas) {
    soma += notas[i]
    print("i = {i}, nota = {notas[i]}, soma = {soma}")
  }
  return soma / len(notas)
}
print(media([10, 8, 6]))
```

```out
i = 1, nota = 8, soma = 8
i = 2, nota = 6, soma = 14
4.66666666666667
```

Agora salta aos olhos: a primeira nota nunca aparece. O laço começou em 1, e as posições começam em 0.

**3. Entenda antes de mudar.** Mudar coisas ao acaso até funcionar esconde o defeito em vez de tirá-lo. Diga em voz alta a causa: "o laço pula a posição 0". Se você consegue explicar, consegue consertar.

**4. Conserte e teste de novo, inclusive os casos que já funcionavam.**

```velo
fn media(notas) {
  var soma = 0
  for nota in notas { soma += nota }
  return soma / len(notas)
}
print(media([10, 8, 6]), media([10]))
```

```out
8 10
```

O melhor conserto eliminou a posição de vez. Sem índice, não há índice errado.

### Dividir ao meio

Em um programa longo, não leia tudo. Coloque um `print` no **meio**. Se ali os valores estão certos, o defeito está depois. Se estão errados, está antes. Em poucas rodadas você chega à linha. É a busca binária do jogo de adivinhação, aplicada a defeitos.

### O pato de borracha

Muitos programadores têm um pato de borracha na mesa. Quando travam, explicam o código para o pato, linha por linha. No meio da explicação, quase sempre aparece um "espera aí...". Pode ser um pato, um colega ou uma folha de papel. O que resolve é ser obrigado a explicar.

## assert: desconfiar de si mesmo

`assert` confere algo que **você** acredita ser verdade. Se não for, o programa para ali, perto da causa:

```velo fail
fn aplicar_desconto(preco, porcento) {
  assert(porcento >= 0 and porcento <= 100, "desconto fora do normal: {porcento}")
  return preco * (1 - porcento / 100)
}
print(aplicar_desconto(200, 10))
print(aplicar_desconto(200, 110))
```

```out
180
Runtime error: desconto fora do normal: 110
  --> main.velo:2
```

Sem o `assert`, a segunda conta daria um preço negativo, e a loja pagaria para vender.

## Os enganos mais comuns

| Sintoma | Causa provável |
|---|---|
| índice fora do intervalo | laço até `len(xs)` incluindo o fim, ou lista vazia |
| falta ou sobra um item | `..` no lugar de `..=`, ou o contrário |
| `"53"` onde você esperava 8 | faltou converter o texto de `input` |
| algo mudou sem ninguém mexer | dois nomes para a mesma lista |
| o programa não termina | nada no laço leva ao fim |
| o `if` certo não roda | uma condição anterior, mais larga, veio primeiro |

## Exercícios

**1.** Ache e conserte o defeito. A função deveria dizer se todos os números são positivos.

```velo
fn todos_positivos(xs) {
  for x in xs {
    if x > 0 { return true }
    else { return false }
  }
}
print(todos_positivos([3, 5, -2]))
```

```out
true
```

<details><summary>Ver resposta</summary>

A função decide olhando só o primeiro número. Um negativo basta para dizer "não", mas só depois de ver **todos** se pode dizer "sim":

```velo
fn todos_positivos(xs) {
  for x in xs {
    if x <= 0 { return false }
  }
  return true
}
print(todos_positivos([3, 5, -2]), todos_positivos([3, 5]))
```

```out
false true
```

</details>

**2.** Escreva `dividir(a, b)` que lança um erro claro quando `b` é zero, e um programa que trata esse erro.

<details><summary>Ver resposta</summary>

```velo
fn dividir(a, b) {
  if b == 0 { throw Error("não dá para dividir {a} por zero") }
  return a / b
}
for par in [[10, 4], [1, 0]] {
  try { print(dividir(...par)) } catch e { print("Ops:", e.message) }
}
```

```out
2.5
Ops: não dá para dividir 1 por zero
```

</details>

**3.** Este programa deveria contar as palavras, mas às vezes conta demais. Quando? Por quê?

```velo
fn contar(s) = s.split(" ").len()
print(contar("bom dia"), contar("bom  dia"), contar(""))
```

```out
2 3 1
```

<details><summary>Ver resposta</summary>

Com dois espaços seguidos, `split(" ")` encontra um texto vazio entre eles e conta como palavra. O texto vazio também dá 1. O método `words()` ignora espaços repetidos:

```velo
fn contar(s) = s.words().len()
print(contar("bom dia"), contar("bom  dia"), contar(""))
```

```out
2 2 0
```

</details>

## Resumo

- `try` e `catch` tratam o que pode falhar. `throw` avisa que algo impossível foi pedido.
- Para caçar um defeito: menor caso que falha, olhar os valores, entender, consertar, testar tudo de novo.
- `assert` faz o programa parar perto da causa, e não longe dela.
