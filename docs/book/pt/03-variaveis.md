# Variáveis: dar nome às coisas

Imagine um programa que calcula a conta de um restaurante. O valor da comida aparece na soma, na taxa de serviço e no total. Escrever o mesmo número três vezes é pedir para esquecer de mudar um deles. A solução é dar um **nome** ao valor.

```velo
let comida = 80
let taxa = comida * 0.1
let total = comida + taxa
print("Comida:", comida)
print("Serviço:", taxa)
print("Total:", total)
```

```out
Comida: 80
Serviço: 8
Total: 88
```

Mude o `80` para outro valor e rode: tudo se ajusta. Esse é o poder de um nome.

## let: um nome que não muda

`let comida = 80` se lê "seja comida igual a 80". A partir dali, `comida` vale 80 até o fim do programa. Quem tentar mudar recebe um aviso antes mesmo de o programa rodar:

```velo fail
let comida = 80
comida = 95
```

```out
error: Não é possível mudar 'comida' porque foi declarado com 'let'. Use 'var' para valores que mudam.
  --> main.velo:2:1
   1 | let comida = 80
   2 | comida = 95
     | ^
   3 |
```

Por que alguém iria querer um valor que não muda? Porque a maioria não muda mesmo. E, quando algo não pode mudar, há uma coisa a menos para dar errado.

## var: um nome que muda

Pontos em um jogo, dinheiro na carteira, o número de tentativas: tudo isso muda. Para isso existe `var`, de variável.

```velo
var pontos = 0
print("Começo:", pontos)

pontos = pontos + 10
print("Achou uma moeda:", pontos)

pontos = pontos + 50
print("Venceu a fase:", pontos)
```

```out
Começo: 0
Achou uma moeda: 10
Venceu a fase: 60
```

A linha `pontos = pontos + 10` assusta quem lembra das equações da escola. Mas `=` aqui não quer dizer "é igual a". Ele quer dizer **passa a valer**. O computador primeiro calcula o lado direito com o valor antigo (0 + 10) e depois guarda o resultado no nome da esquerda.

Somar algo a uma variável é tão comum que existe um atalho:

```velo
var pontos = 100
pontos += 10    # o mesmo que pontos = pontos + 10
pontos -= 30
pontos *= 2
pontos /= 4
print(pontos)
```

```out
40
```

> **Uma regra simples:** comece sempre com `let`. Se depois você precisar mudar o valor, troque por `var`. Assim, quem lê `var` já sabe que aquele valor vai mudar.

## Como escolher nomes

Um nome pode ter letras, números e `_`, mas não pode começar com número nem ter espaço. Letras maiúsculas e minúsculas são diferentes: `Total` e `total` são dois nomes.

Acentos funcionam, mas muita gente prefere evitá-los, porque nem todo teclado os tem. Neste livro os nomes vêm sem acento.

Compare os dois programas. Eles fazem a mesma coisa:

```velo
let a = 5
let b = 3
let c = a * b
print(c)
```

```out
15
```

```velo
let largura = 5
let altura = 3
let area = largura * altura
print(area)
```

```out
15
```

O segundo dispensa explicação. Um bom nome diz o que o valor **significa**. Alguns costumes ajudam:

- Use palavras inteiras: `quantidade`, e não `qtd`.
- Quando forem duas palavras, junte com `_`: `preco_total`.
- Para sim ou não, use uma pergunta: `esta_aberto`, `tem_desconto`.
- Valores fixos importantes costumam vir em maiúsculas: `VELOCIDADE_DA_LUZ`.

Algumas palavras pertencem à linguagem e não podem virar nome, como `let`, `if` e `for`:

```velo fail
let for = 10
```

```out
error: Esperava a name mas encontrou 'for'
  --> main.velo:1:5
   1 | let for = 10
     |     ^
   2 |
```

## Os tipos dos valores

Todo valor tem um **tipo**, que diz o que se pode fazer com ele. A função `type` conta qual é:

```velo
print(type(42))
print(type(3.14))
print(type("olá"))
print(type(true))
print(type(nil))
```

```out
int
float
str
bool
nil
```

| Tipo | O que é | Exemplos |
|---|---|---|
| `int` | número inteiro | `42`, `-7`, `1_000_000` |
| `float` | número com casas decimais | `3.14`, `-0.5` |
| `str` | texto (do inglês *string*, "fio" de letras) | `"olá"` |
| `bool` | verdadeiro ou falso | `true`, `false` |
| `nil` | nada, a ausência de valor | `nil` |

No Brasil escrevemos 3,14 com vírgula. Nas linguagens de programação, a casa decimal é marcada com **ponto**: `3.14`. A vírgula serve para separar valores.

Para números longos, use `_` como separador. Ele não muda o valor, só facilita a leitura: `1_000_000`.

## Dizer o tipo

Você pode escrever o tipo depois do nome. É opcional:

```velo
let nome: str = "Ana"
let idade: int = 30
var altura: float = 1.65
print(nome, idade, altura)
```

```out
Ana 30 1.65
```

Quando o tipo está escrito, a VelloScript confere e reclama se algo não combinar:

```velo fail
let idade: int = "trinta"
```

```out
error: Tipo incompatível: 'idade' é int mas recebe str
  --> main.velo:1:18
   1 | let idade: int = "trinta"
     |                  ^
   2 |
```

Em programas pequenos, deixar sem tipo é mais leve. Em programas grandes, os tipos funcionam como etiquetas nas caixas de uma mudança. Mais adiante, quando fizerem diferença, voltaremos a eles.

## nil: quando não há valor

Às vezes ainda não sabemos o valor. Para isso existe `nil`:

```velo
var vencedor = nil
print("Vencedor:", vencedor)
vencedor = "Bia"
print("Vencedor:", vencedor)
```

```out
Vencedor: nil
Vencedor: Bia
```

`nil` não é zero nem texto vazio. Zero é uma quantidade conhecida. `nil` quer dizer "não há nada aqui". O sinal `??` dá um valor de reserva para usar no lugar de `nil`:

```velo
let apelido = nil
print("Olá,", apelido ?? "visitante")
```

```out
Olá, visitante
```

## Um programa passo a passo

Para entender um programa, finja que você é o computador. Pegue papel, faça uma coluna para cada variável e siga linha a linha. Tente com este antes de rodar:

```velo
var a = 3
var b = 5
a = a + b
b = a - b
a = a - b
print(a, b)
```

```out
5 3
```

| Depois da linha | a | b |
|---|---|---|
| `var a = 3` | 3 | |
| `var b = 5` | 3 | 5 |
| `a = a + b` | 8 | 5 |
| `b = a - b` | 8 | 3 |
| `a = a - b` | 5 | 3 |

Os valores trocaram de lugar. Essa técnica se chama **teste de mesa** e vale ouro: quando um programa não faz o que você espera, é seguindo linha por linha que se descobre onde ele se separou da sua ideia.

A propósito, em VelloScript trocar dois valores é mais simples:

```velo
var a = 3
var b = 5
[a, b] = [b, a]
print(a, b)
```

```out
5 3
```

## Exercícios

**1.** Crie variáveis para o preço de um caderno e a quantidade comprada. Mostre o total.

<details><summary>Ver resposta</summary>

```velo
let preco = 18.5
let quantidade = 4
print("Total:", preco * quantidade)
```

```out
Total: 74
```

</details>

**2.** Uma bateria começa em 100. Ela perde 15, depois mais 20, depois ganha 40. Faça o programa mostrar a carga depois de cada mudança.

<details><summary>Ver resposta</summary>

```velo
var bateria = 100
bateria -= 15
print(bateria)
bateria -= 20
print(bateria)
bateria += 40
print(bateria)
```

```out
85
65
105
```

A bateria passou de 100. O computador fez exatamente o que pedimos. No capítulo sobre decisões você vai aprender a impedir isso.

</details>

**3.** Sem rodar, diga o que este programa mostra. Depois confira.

```velo
var x = 2
var y = x
x = 10
print(x, y)
```

```out
10 2
```

<details><summary>Ver explicação</summary>

`y = x` copia o **valor** que `x` tinha naquele momento. Mudar `x` depois não muda `y`. Os dois nomes não ficam amarrados um ao outro.

</details>

## Resumo

- `let` dá nome a um valor que não muda. `var`, a um que muda.
- `=` quer dizer "passa a valer".
- Todo valor tem um tipo: `int`, `float`, `str`, `bool`, `nil`.
- Bons nomes evitam comentários.
