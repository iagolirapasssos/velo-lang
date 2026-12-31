# Percorrer: for

Contar de um número a outro e passar por cada item de uma lista são as repetições mais comuns. O `for` faz as duas sem que você cuide do contador.

## De um número a outro

```velo
for i in 1..=5 {
  print("Volta", i)
}
```

```out
Volta 1
Volta 2
Volta 3
Volta 4
Volta 5
```

O `for` cria a variável `i`, dá a ela cada valor do intervalo e roda o bloco. Não há como esquecer o passo, nem como o laço ficar infinito.

| Escreva | Valores |
|---|---|
| `0..5` | 0, 1, 2, 3, 4 |
| `1..=5` | 1, 2, 3, 4, 5 |
| `0..=20 step 5` | 0, 5, 10, 15, 20 |
| `5..0 step -1` | 5, 4, 3, 2, 1 |

```velo
for i in 0..=20 step 5 { print(i, end: " ") }
print()
for i in 5..0 step -1 { print(i, end: " ") }
print("Fogo!")
```

```out
0 5 10 15 20
5 4 3 2 1 Fogo!
```

Compare com o `while` do capítulo passado. A soma de 1 a 100 fica assim:

```velo
var soma = 0
for n in 1..=100 { soma += n }
print(soma)
```

```out
5050
```

Quando você não usa o número, dê a ele o nome `_`, que quer dizer "não me importo":

```velo
for _ in 0..3 { print("Viva!") }
```

```out
Viva!
Viva!
Viva!
```

## Os itens de uma lista

Uma **lista** guarda vários valores entre colchetes. O `for` passa por todos:

```velo
let frutas = ["maçã", "banana", "caju"]
for fruta in frutas {
  print("Eu gosto de {fruta}")
}
```

```out
Eu gosto de maçã
Eu gosto de banana
Eu gosto de caju
```

Com dois nomes, você recebe também a posição:

```velo
let podio = ["Ana", "Beto", "Caio"]
for posicao, nome in podio {
  print("{posicao + 1}º lugar: {nome}")
}
```

```out
1º lugar: Ana
2º lugar: Beto
3º lugar: Caio
```

## As letras de um texto

Um texto também pode ser percorrido:

```velo
let frase = "programar é pensar"
var vogais = 0
for letra in frase {
  if letra in "aeiouáéíóúâêôãõ" { vogais += 1 }
}
print("{vogais} vogais")
```

```out
6 vogais
```

O operador `in` pergunta "está dentro?". Ele funciona com textos, listas e intervalos.

## Receitas com laços

Quase tudo o que se faz com um laço é uma destas receitas. Aprenda a reconhecê-las.

**Contar** os que passam em um teste:

```velo
let notas = [7.5, 4, 9, 6, 3.5]
var aprovados = 0
for nota in notas { if nota >= 6 { aprovados += 1 } }
print(aprovados)
```

```out
3
```

**Acumular** uma soma ou um produto:

```velo
var fatorial = 1
for i in 1..=6 { fatorial *= i }
print(fatorial)
```

```out
720
```

**Achar o melhor**, guardando o campeão até agora:

```velo
let palavras = ["sol", "computador", "rio", "algoritmo"]
var mais_longa = ""
for palavra in palavras {
  if len(palavra) > len(mais_longa) { mais_longa = palavra }
}
print(mais_longa)
```

```out
computador
```

**Procurar**, saindo assim que achar:

```velo
var achado = nil
for n in 2..100 {
  if n % 7 == 0 and n % 5 == 3 { achado = n; break }
}
print("Achei:", achado)
```

```out
Achei: 28
```

**Construir** algo novo, peça por peça:

```velo
var sem_vogais = ""
for letra in "linguagem" {
  if letra not in "aeiou" { sem_vogais += letra }
}
print(sem_vogais)
```

```out
lnggm
```

## Mensagens secretas

Júlio César mandava cartas trocando cada letra pela que vinha três posições adiante no alfabeto. A vira D, B vira E, e no final X vira A. Temos tudo o que é preciso:

```velo
let mensagem = "ATACAR AO AMANHECER"
let chave = 3
var cifrada = ""
for letra in mensagem {
  if letra in "A"..="Z" {
    let posicao = ord(letra) - ord("A")          # A é 0, B é 1...
    let nova = (posicao + chave) % 26            # depois do Z volta ao A
    cifrada += chr(ord("A") + nova)
  } else {
    cifrada += letra                             # espaços ficam como estão
  }
}
print(cifrada)
```

```out
DWDFDU DR DPDQKHFHU
```

O `% 26` faz o alfabeto dar a volta, como um relógio. Para decifrar, use a chave `-3`: o resto em VelloScript é sempre positivo quando o divisor é positivo, então a volta para trás também funciona.

Essa cifra é um brinquedo. Só há 25 chaves possíveis, e qualquer pessoa testa todas. No capítulo sobre segurança você verá como se protege uma mensagem de verdade.

## Exercícios

**1.** Mostre os números de 1 a 30. Para múltiplos de 3 mostre "Fizz", para múltiplos de 5 "Buzz" e para múltiplos dos dois "FizzBuzz". É a pergunta mais famosa das entrevistas de emprego.

<details><summary>Ver resposta</summary>

```velo
for n in 1..=30 {
  let texto = match [n % 3, n % 5] {
    [0, 0] => "FizzBuzz"
    [0, _] => "Fizz"
    [_, 0] => "Buzz"
    _ => str(n)
  }
  print(texto, end: " ")
}
print()
```

```out
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz 16 17 Fizz 19 Buzz Fizz 22 23 Fizz Buzz 26 Fizz 28 29 FizzBuzz
```

O caso dos dois precisa vir primeiro. Com `if` funciona do mesmo jeito.

</details>

**2.** Mostre todos os divisores de um número e diga se ele é primo.

<details><summary>Ver resposta</summary>

```velo
let n = 36
var quantos = 0
for d in 1..=n {
  if n % d == 0 { print(d, end: " "); quantos += 1 }
}
print()
print(quantos == 2 ? "É primo" : "Não é primo")
```

```out
1 2 3 4 6 9 12 18 36
Não é primo
```

</details>

**3.** Os números de Fibonacci começam com 0 e 1, e cada um é a soma dos dois anteriores. Mostre os 15 primeiros.

<details><summary>Ver resposta</summary>

```velo
var a = 0
var b = 1
for _ in 0..15 {
  print(a, end: " ")
  [a, b] = [b, a + b]
}
print()
```

```out
0 1 1 2 3 5 8 13 21 34 55 89 144 233 377
```

</details>

**4.** Conte quantas vezes cada vogal aparece em "abracadabra pé de cabra", sem se importar com acentos.

<details><summary>Ver resposta</summary>

```velo
use text
let frase = text.remove_accents("abracadabra pé de cabra")
for vogal in "aeiou" { print(vogal, frase.count(vogal)) }
```

```out
a 7
e 2
i 0
o 0
u 0
```

</details>

## Resumo

- `for x in ...` percorre intervalos, listas e textos.
- `..` não inclui o fim, `..=` inclui, `step` muda o passo.
- Contar, acumular, achar o melhor, procurar e construir: quase todo laço é um desses.
