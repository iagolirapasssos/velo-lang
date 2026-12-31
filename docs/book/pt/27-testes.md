# Testes: a rede de segurança

Você muda uma linha para melhorar uma coisa. Como saber que não quebrou outras dez? Testando todas, a cada mudança. Ninguém tem paciência para isso. O computador tem.

## O primeiro teste

Um **teste automático** é um programa que usa o seu programa e confere a resposta:

```velo
use test

fn desconto(preco, porcento) = preco * (1 - porcento / 100)

test.run("tira a porcentagem do preço", fn() {
  test.equal(desconto(200, 10), 180)
})
test.run("zero por cento não muda nada", fn() {
  test.equal(desconto(50, 0), 50)
})
test.summary()
```

```out
  PASS tira a porcentagem do preço
  PASS zero por cento não muda nada

2 passed, 0 failed
```

Cada `test.run` tem um nome que diz o que se espera, e um corpo que confere. Vamos ver um teste falhar, para reconhecer a cara dele:

```velo
use test
fn maior(a, b) = a < b ? a : b     # defeito de propósito
test.run("maior de dois números", fn() {
  test.equal(maior(3, 8), 8)
})
test.summary()
```

```out
  FAIL maior de dois números - expected 8 but got 3

0 passed, 1 failed
```

A mensagem diz o que veio e o que se esperava. O conserto fica óbvio.

As conferências disponíveis:

| Função | Passa quando |
|---|---|
| `test.equal(obtido, esperado)` | os dois são iguais |
| `test.not_equal(a, b)` | são diferentes |
| `test.ok(x)` | conta como verdadeiro |
| `test.close(a, b)` | são quase iguais, para casas decimais |
| `test.throws(f)` | `f` lança um erro |

## O que testar

Não dá para testar tudo. Escolha bem:

1. **O caso comum.** O uso normal, do dia a dia.
2. **Os extremos.** Vazio, um só, zero, negativo, o maior possível.
3. **As fronteiras.** Se a regra muda em 18, teste 17, 18 e 19.
4. **O que deve falhar.** Conferir que o erro acontece também é testar.
5. **Cada defeito já encontrado.** Escreva primeiro o teste que falha por causa dele, depois conserte. Ele nunca mais volta sem aviso.

```velo
use test

fn preco_ingresso(idade) {
  if idade < 0 { throw Error("idade negativa") }
  if idade < 6 { return 0 }
  if idade < 18 or idade >= 60 { return 20 }
  return 40
}

test.run("adulto paga inteira", fn() { test.equal(preco_ingresso(30), 40) })
test.run("fronteiras das faixas", fn() {
  test.equal([5, 6, 17, 18, 59, 60].map(preco_ingresso), [0, 20, 20, 40, 40, 20])
})
test.run("idade negativa é recusada", fn() { test.throws(fn() { preco_ingresso(-1) }) })
test.summary()
```

```out
  PASS adulto paga inteira
  PASS fronteiras das faixas
  PASS idade negativa é recusada

3 passed, 0 failed
```

O teste das fronteiras vale por dez. A maioria dos defeitos em regras assim é um `<` onde deveria haver `<=`.

## Testar primeiro

Há quem escreva o teste **antes** do código. Parece estranho, e funciona, porque obriga a decidir o que a função deve fazer antes de pensar em como. O ciclo tem três passos curtos:

1. **Vermelho:** escreva um teste do que ainda não existe. Ele falha.
2. **Verde:** escreva o código mais simples que o faça passar.
3. **Limpeza:** melhore o código, com os testes garantindo que nada quebrou.

Vamos fazer um conversor de números romanos assim. Primeiro, o que queremos:

```velo
use test

fn romano(n) {
  let tabela = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
                [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]
  var resto = n
  var saida = ""
  for [valor, letras] in tabela {
    while resto >= valor { saida += letras; resto -= valor }
  }
  return saida
}

test.run("algarismos simples", fn() { test.equal([1, 5, 10, 50].map(romano), ["I", "V", "X", "L"]) })
test.run("repetição", fn() { test.equal(romano(3), "III") })
test.run("subtração", fn() { test.equal([4, 9, 40, 90].map(romano), ["IV", "IX", "XL", "XC"]) })
test.run("tudo junto", fn() { test.equal([1994, 2027].map(romano), ["MCMXCIV", "MMXXVII"]) })
test.summary()
```

```out
  PASS algarismos simples
  PASS repetição
  PASS subtração
  PASS tudo junto

4 passed, 0 failed
```

A primeira versão desta função só tinha as letras simples, e o teste da subtração falhou. Incluir `CM`, `XC` e companhia na tabela, na ordem certa, resolveu sem nenhum `if` a mais. Os testes mostraram o caminho.

## Testar com o acaso

Uma ideia poderosa: em vez de escolher exemplos, sorteie centenas e confira uma **propriedade** que deve valer sempre. Por exemplo, cifrar e decifrar devolve o original:

```velo
use test
use random
random.seed(1)

fn cifrar(texto, chave) = texto.chars().map(l =>
  l in "a"..="z" ? chr((ord(l) - 97 + chave) % 26 + 97) : l).join("")

test.run("decifrar desfaz cifrar", fn() {
  for _ in 0..500 {
    let original = random.string(random.int(0, 30))
    let chave = random.int(-100, 100)
    test.equal(cifrar(cifrar(original, chave), -chave), original)
  }
})
test.summary()
```

```out
  PASS decifrar desfaz cifrar

1 passed, 0 failed
```

Quinhentos testes em três linhas, com casos que você nunca pensaria em escrever.

## Testes em um projeto

Coloque os testes em arquivos terminados em `_test.velo`, ao lado do que eles testam:

```velo file="medidas.velo"
# medidas.velo
pub fn celsius(f) = (f - 32) * 5 / 9
```

```velo term
# medidas_test.velo
use test
use "./medidas" as medidas
test.run("pontos conhecidos", fn() {
  test.equal(medidas.celsius(32), 0)
  test.equal(medidas.celsius(212), 100)
})
```

```out
  PASS pontos conhecidos
```

O comando `velo test` acha e roda todos. Se algum falhar, ele termina com um código de erro, e serviços como o GitHub Actions usam isso para impedir que uma mudança com defeito entre no projeto. A própria VelloScript é feita assim: milhares de testes rodam a cada mudança, e todos os programas deste livro são executados e conferidos antes de cada publicação.

## O que os testes não fazem

Testes mostram a presença de defeitos, nunca a ausência deles. Se passam, você sabe que aqueles casos funcionam. Se o próprio entendimento do problema estiver errado, o teste e o código estarão errados juntos, em perfeita harmonia. Conversar com quem vai usar o programa continua sendo insubstituível.

## Exercícios

**1.** Escreva testes para `e_palindromo(texto)`, que ignora espaços, acentos e maiúsculas. Depois escreva a função.

<details><summary>Ver resposta</summary>

```velo
use test
use text

fn e_palindromo(s) {
  let limpo = [c for c in text.remove_accents(s).lower() if c in "a"..="z" or c.is_digit()].join("")
  return limpo == limpo.reverse()
}

test.run("palavras", fn() { test.ok(e_palindromo("arara")); test.ok(not e_palindromo("casa")) })
test.run("frase com acento e pontuação", fn() { test.ok(e_palindromo("Socorram-me, subi no ônibus em Marrocos!")) })
test.run("vazio e uma letra", fn() { test.ok(e_palindromo("")); test.ok(e_palindromo("x")) })
test.summary()
```

```out
  PASS palavras
  PASS frase com acento e pontuação
  PASS vazio e uma letra

3 passed, 0 failed
```

</details>

**2.** A função abaixo passa nos testes, mas tem um defeito. Escreva um teste que o revele.

```velo
use test
fn mediana(xs) = sorted(xs)[len(xs) // 2]
test.run("ímpar", fn() { test.equal(mediana([3, 1, 2]), 2) })
test.run("um só", fn() { test.equal(mediana([9]), 9) })
test.summary()
```

```out
  PASS ímpar
  PASS um só

2 passed, 0 failed
```

<details><summary>Ver resposta</summary>

Com quantidade par, a mediana é a média dos dois do meio: `mediana([1, 2, 3, 4])` deveria dar 2,5 e dá 3. A lista vazia também quebra.

```velo
use test
fn mediana(xs) {
  if len(xs) == 0 { throw Error("lista vazia não tem mediana") }
  let o = sorted(xs)
  let m = len(o) // 2
  return len(o) % 2 == 1 ? o[m] : (o[m - 1] + o[m]) / 2
}
test.run("ímpar", fn() { test.equal(mediana([3, 1, 2]), 2) })
test.run("par", fn() { test.equal(mediana([4, 1, 3, 2]), 2.5) })
test.run("vazia", fn() { test.throws(fn() { mediana([]) }) })
test.summary()
```

```out
  PASS ímpar
  PASS par
  PASS vazia

3 passed, 0 failed
```

</details>

## Resumo

- Um teste usa o seu código e confere a resposta. O computador repete quantas vezes você quiser.
- Teste o comum, os extremos, as fronteiras, os erros e cada defeito já visto.
- `velo test` roda todos os arquivos `_test.velo`.
