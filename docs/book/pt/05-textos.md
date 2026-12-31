# Textos

Nomes, mensagens, endereços, livros inteiros: boa parte do que os programas tratam é texto. Em programação, um texto se chama **string**, porque é uma fila de letras penduradas em um fio.

## Escrever textos

Aspas duplas ou simples, tanto faz, desde que a de fechar seja igual à de abrir. Ter as duas é útil quando o próprio texto tem aspas:

```velo
print("Olá")
print('Ela disse "sim"')
print("copo d'água")
```

```out
Olá
Ela disse "sim"
copo d'água
```

Textos de várias linhas usam três aspas:

```velo
let poema = """
O programa roda,
a tela responde.
Quem sabe o que esconde
a próxima linha?
"""
print(poema)
```

```out
O programa roda,
a tela responde.
Quem sabe o que esconde
a próxima linha?
```

## Caracteres especiais

Dentro de um texto, a barra invertida `\` muda o sentido da letra seguinte:

| Escreva | Para obter |
|---|---|
| `\n` | pular de linha |
| `\t` | uma tabulação, para alinhar colunas |
| `\"` | aspas dentro de aspas |
| `\\` | a própria barra |
| `\{` | uma chave de verdade |

```velo
print("Primeira\nSegunda")
print("Nome\tIdade\nAna\t30\nBeto\t8")
```

```out
Primeira
Segunda
Nome	Idade
Ana	30
Beto	8
```

## Juntar e repetir

O sinal `+` cola textos, e o `*` repete:

```velo
let nome = "Ana"
let sobrenome = "Souza"
print(nome + " " + sobrenome)
print("-" * 20)
print("ha" * 3 + "!")
```

```out
Ana Souza
--------------------
hahaha!
```

Colar muitos pedaços com `+` cansa. Existe um jeito melhor.

## Colocar valores dentro do texto

Escreva o que quiser entre chaves `{ }` e a VelloScript troca pelo valor. Isso se chama **interpolação**:

```velo
let nome = "Ana"
let idade = 30
print("{nome} tem {idade} anos.")
print("Ano que vem terá {idade + 1}.")
```

```out
Ana tem 30 anos.
Ano que vem terá 31.
```

Dentro das chaves cabe qualquer conta. Depois de dois-pontos, você diz **como** mostrar o valor:

```velo
let preco = 1234.5
print("[{preco:.2f}]")     # duas casas decimais
print("[{42:>8}]")         # 8 espaços, encostado à direita
print("[{42:<8}]")         # à esquerda
print("[{42:^8}]")         # no centro
print("[{7:03d}]")         # zeros à frente
print("[{0.256:.1%}]")     # porcentagem
```

```out
[1234.50]
[      42]
[42      ]
[   42   ]
[007]
[25.6%]
```

Com isso dá para fazer uma nota de compra alinhada:

```velo
print("{"Item":<12}{"Preço":>10}")
print("{"Caderno":<12}{18.5:>10.2f}")
print("{"Lápis":<12}{2:>10.2f}")
print("{"Mochila":<12}{149.9:>10.2f}")
```

```out
Item             Preço
Caderno          18.50
Lápis             2.00
Mochila         149.90
```

## Uma fila de caracteres

Cada caractere ocupa uma posição, e a contagem começa em **zero**:

```
 V  e  l  l  o
 0  1  2  3  4
-5 -4 -3 -2 -1
```

Com colchetes, você pega uma posição. Números negativos contam a partir do fim:

```velo
let palavra = "Vello"
print(palavra[0])
print(palavra[4])
print(palavra[-1])
print(len(palavra))
```

```out
V
o
o
5
```

Por que começar do zero? Porque o índice diz **quantos passos andar** desde o começo. A primeira letra está a zero passos. Com o tempo isso fica natural.

A consequência é que a última posição é o tamanho menos um. Pedir a posição 5 de uma palavra de 5 letras é um dos enganos mais famosos da programação. Ele tem até nome: erro por um.

## Fatias

Dois números separados por `:` pegam um pedaço. O primeiro entra, o segundo não:

```velo
let palavra = "programar"
print(palavra[0:4])
print(palavra[4:9])
print(palavra[:3])    # do começo
print(palavra[3:])    # até o fim
print(palavra[::-1])  # de trás para a frente
```

```out
prog
ramar
pro
gramar
ramargorp
```

O segundo número ficar de fora tem uma vantagem: `palavra[:3]` e `palavra[3:]` se encaixam sem repetir nem perder letra. E o tamanho da fatia é a diferença entre os dois números.

## Métodos: perguntas e pedidos a um texto

Um **método** é uma função que pertence a um valor. Você a chama com um ponto:

```velo
let frase = "  Aprender é divertido  "
print("[{frase.strip()}]")          # tira espaços das pontas
print(frase.strip().upper())        # maiúsculas
print(frase.strip().lower())
print(frase.contains("divertido"))  # existe esse pedaço?
print(frase.strip().find("é"))      # em que posição?
print(frase.strip().replace_all("divertido", "poderoso"))
```

```out
[Aprender é divertido]
APRENDER É DIVERTIDO
aprender é divertido
true
9
Aprender é poderoso
```

Os métodos podem ser emendados, como em `frase.strip().upper()`: o resultado de um vira a entrada do próximo.

Um texto nunca muda. Os métodos devolvem um texto **novo** e deixam o original como estava:

```velo
let nome = "ana"
nome.upper()
print(nome)

let grande = nome.upper()
print(grande)
```

```out
ana
ANA
```

Alguns que você vai usar muito:

| Método | O que faz |
|---|---|
| `s.split(",")` | corta em pedaços, em cada vírgula |
| `s.words()` | separa as palavras |
| `s.lines()` | separa as linhas |
| `s.starts_with("a")` | começa com "a"? |
| `s.ends_with("z")` | termina com "z"? |
| `s.count("a")` | quantas vezes aparece |
| `s.is_digit()` | só tem algarismos? |
| `s.capitalize()` | primeira letra maiúscula |

## Texto que parece número

`"5"` e `5` são coisas diferentes. O primeiro é um desenho do algarismo, o segundo é uma quantidade. Misturar os dois dá erro:

```velo fail
print("5" - 2)
```

```out
Runtime error: Não dá para fazer text "5" - int. Texto não é número: transforme antes com int(x) ou float(x).
  --> main.velo:1
```

Para converter, use `int`, `float` e `str`:

```velo
print(int("5") - 2)
print(float("2.5") * 2)
print(str(100).len())    # quantos algarismos tem 100?
```

```out
3
5
3
```

Só o `+` aceita a mistura, porque com texto ele quer dizer "juntar":

```velo
print("5" + 2)
print(5 + 2)
```

```out
52
7
```

## Letras também são números

Por dentro, cada caractere tem um número, definido por um padrão mundial chamado **Unicode**. `ord` mostra o número e `chr` faz o caminho de volta:

```velo
print(ord("A"), ord("B"), ord("a"))
print(chr(65), chr(231), chr(937))
```

```out
65 66 97
A ç Ω
```

Como `A` é 65, `B` é 66 e assim por diante, dá para fazer contas com letras. Aqui, a terceira letra depois de C:

```velo
print(chr(ord("C") + 3))
```

```out
F
```

Guarde essa ideia. No capítulo sobre laços ela vira uma máquina de mensagens secretas.

## Exercícios

**1.** Dado um nome completo, mostre só o primeiro nome, em maiúsculas.

<details><summary>Ver resposta</summary>

```velo
let completo = "maria clara silva"
let primeiro = completo.words()[0]
print(primeiro.upper())
```

```out
MARIA
```

</details>

**2.** Um palíndromo é uma palavra que fica igual ao contrário, como "arara". Mostre `true` ou `false` para uma palavra.

<details><summary>Ver resposta</summary>

```velo
let palavra = "arara"
print(palavra == palavra[::-1])
```

```out
true
```

O sinal `==` pergunta se dois valores são iguais. Ele é o assunto do próximo bloco do livro.

</details>

**3.** Mostre um CPF guardado como `"12345678901"` no formato `123.456.789-01`.

<details><summary>Ver resposta</summary>

```velo
let cpf = "12345678901"
print("{cpf[0:3]}.{cpf[3:6]}.{cpf[6:9]}-{cpf[9:]}")
```

```out
123.456.789-01
```

</details>

**4.** Esconda um e-mail, mostrando só a primeira letra e o que vem depois do `@`.

<details><summary>Ver resposta</summary>

```velo
let email = "carolina@exemplo.com"
let arroba = email.find("@")
print(email[0] + "*" * (arroba - 1) + email[arroba:])
```

```out
c*******@exemplo.com
```

</details>

## Resumo

- `{ }` coloca valores dentro de um texto, e `:` escolhe o formato.
- As posições começam em zero. Fatias incluem o começo e excluem o fim.
- Métodos devolvem textos novos. O original não muda.
- Converta com `int`, `float` e `str`.
