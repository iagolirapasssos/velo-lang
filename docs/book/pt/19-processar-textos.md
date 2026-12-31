# Processar textos

Com listas, mapas e funções na mão, voltamos aos textos com outra força. Limpar, contar, procurar e transformar texto é o trabalho de buscadores, corretores, tradutores e de boa parte dos programas de escritório.

## Quebrar e juntar

`split` corta um texto em uma lista. `join` faz o contrário:

```velo
let linha = "Ana;15;Natal"
let partes = linha.split(";")
print(partes)
let [nome, idade, cidade] = partes
print("{nome}, de {cidade}, tem {idade} anos")
print(["2027", "01", "15"].join("-"))
```

```out
["Ana", "15", "Natal"]
Ana, de Natal, tem 15 anos
2027-01-15
```

`words()` separa em qualquer quantidade de espaços, e `lines()` separa as linhas. Os três juntos dão conta de quase todo texto organizado:

```velo
let dados = """
Ana;8;9
Beto;5;6
Caio;10;7
"""
for linha in dados.strip().lines() {
  let [nome, n1, n2] = linha.split(";")
  let media = (float(n1) + float(n2)) / 2
  print("{nome:<6}{media:.1f}")
}
```

```out
Ana   8.5
Beto  5.5
Caio  8.5
```

Esse formato, com valores separados por um sinal, é o que planilhas exportam. No capítulo 37 você verá o módulo `csv`, que cuida dos casos difíceis.

## Limpar antes de comparar

Para uma pessoa, "São Paulo", "sao paulo" e " SÃO  PAULO " são a mesma cidade. Para o computador, são três textos. A saída é **normalizar**: levar tudo a uma forma única antes de comparar.

```velo
use text
fn normalizar(s) = text.remove_accents(s).lower().words().join(" ")

print(normalizar(" SÃO  PAULO ") == normalizar("sao paulo"))

let cidades = ["Natal", "natal ", "Recife", "RECIFE", "São Luís", "sao luis"]
print(cidades.unique().len(), cidades.map(normalizar).unique().len())
```

```out
true
6 3
```

## Contar palavras

```velo
let trecho = """
O tempo perguntou ao tempo quanto tempo o tempo tem.
O tempo respondeu ao tempo que o tempo tem tanto tempo
quanto tempo o tempo tem.
"""

fn palavras_de(s) {
  var limpo = ""
  for letra in s.lower() { limpo += letra in ".,;:!?\n\"" ? " " : letra }
  return limpo.words()
}

var contagem = {}
for p in palavras_de(trecho) { contagem[p] = (contagem[p] ?? 0) + 1 }

for [palavra, vezes] in sorted(items(contagem), key: par => -par[1]).take(5) {
  print("{palavra:<10} {"█" * vezes} {vezes}")
}
```

```out
tempo      ██████████ 10
o          █████ 5
tem        ███ 3
ao         ██ 2
quanto     ██ 2
```

Com esse programa e um livro inteiro no lugar do travalíngua, você já faria uma nuvem de palavras.

## Procurar com padrões

Como achar todos os telefones em uma página? Não sabemos os números, mas sabemos a **forma**: dois algarismos entre parênteses, um espaço, quatro ou cinco algarismos, um traço e mais quatro.

Para descrever formas existe uma pequena linguagem chamada **expressões regulares**, ou regex. Ela é usada em quase todas as linguagens de programação.

| Escreva | Combina com |
|---|---|
| `\d` | um algarismo |
| `\w` | uma letra, um algarismo ou `_` |
| `\s` | um espaço |
| `.` | qualquer caractere |
| `[abc]` | um destes |
| `[^abc]` | nenhum destes |
| `x*` | zero ou mais vezes x |
| `x+` | uma ou mais vezes |
| `x?` | zero ou uma vez |
| `x{2,5}` | de duas a cinco vezes |
| `^` e `$` | o começo e o fim do texto |
| `( )` | um grupo, para separar uma parte |

Como a barra tem um sentido especial nos textos, escreva os padrões com `r"..."`. O `r` diz "deixe como está":

```velo
use regex
let pagina = "Ligue para (84) 3222-1000 ou (11) 98888-7777. Pedido 12345."
print(regex.find_all(r"\(\d{2}\) \d{4,5}-\d{4}", pagina))
print(regex.find_all(r"\d+", pagina))
```

```out
["(84) 3222-1000", "(11) 98888-7777"]
["84", "3222", "1000", "11", "98888", "7777", "12345"]
```

Com parênteses, você pega só as partes que interessam:

```velo
use regex
let texto = "Prova em 12/03/2027 e entrega em 05/04/2027"
for [dia, mes, ano] in regex.find_all(r"(\d{2})/(\d{2})/(\d{4})", texto) {
  print("{ano}-{mes}-{dia}")
}
print(regex.replace(r"\d{4}", texto, "****"))
```

```out
2027-03-12
2027-04-05
Prova em 12/03/**** e entrega em 05/04/****
```

E para conferir se um texto tem **exatamente** a forma pedida, use `^` e `$`:

```velo
use regex
fn placa_valida(p) = regex.test(r"^[A-Z]{3}\d[A-Z0-9]\d{2}$", p)
print(placa_valida("ABC1D23"), placa_valida("ABC1234"), placa_valida("AB1234"))
```

```out
true true false
```

Um aviso de quem já sofreu: regex é ótima para formas simples e péssima para formas aninhadas, como páginas HTML. Quando o padrão ocupar duas linhas, provavelmente há um caminho melhor.

## Parecido, mas não igual

Como um buscador sabe que "progamação" era "programação"? Ele mede a **distância** entre as palavras: quantas letras é preciso trocar, colocar ou tirar para ir de uma à outra. No capítulo 36 você vai construir esse algoritmo. Por enquanto, use pronto:

```velo
use text
print(text.levenshtein("progamação", "programação"))

let dicionario = ["programa", "programação", "problema", "progresso", "computador"]
fn corrigir(palavra) = min(dicionario, key: d => text.levenshtein(palavra, d))
print(corrigir("progamação"), corrigir("conputadro"))
```

```out
1
programação computador
```

Em três linhas, um corretor ortográfico.

## Comprimir um texto

Textos com muitas repetições podem ser encurtados: em vez de `AAAAAABBB`, escreva `6A3B`.

```velo
fn comprimir(s) {
  var saida = ""
  var i = 0
  while i < len(s) {
    var j = i
    while j < len(s) and s[j] == s[i] { j += 1 }
    saida += "{j - i}{s[i]}"
    i = j
  }
  return saida
}

fn descomprimir(s) {
  var saida = ""
  var numero = ""
  for c in s {
    if c.is_digit() { numero += c }
    else { saida += c * int(numero); numero = "" }
  }
  return saida
}

let desenho = "AAAAAABBBCCCCCCCCCCD"
let menor = comprimir(desenho)
print(menor, descomprimir(menor) == desenho)
print(comprimir("abcdef"))
```

```out
6A3B10C1D true
1a1b1c1d1e1f
```

No último caso o "comprimido" ficou maior. Nenhum método encurta todos os textos: cada um aposta em um tipo de repetição. Imagens com grandes áreas de uma cor adoram este.

## Exercícios

**1.** Conte quantas palavras, frases e letras tem um texto, e qual é a palavra mais longa.

<details><summary>Ver resposta</summary>

```velo
use regex
let t = "Aprender leva tempo. Mas cada linha conta! Vamos continuar?"
let palavras = regex.find_all(r"[\p{L}]+", t, "gu")
print("Palavras:", len(palavras))
print("Frases:", len(regex.find_all(r"[.!?]", t)))
print("Letras:", palavras.map(p => p.len()).sum())
print("Mais longa:", max(palavras, key: p => p.len()))
```

```out
Palavras: 9
Frases: 3
Letras: 48
Mais longa: continuar
```

`\p{L}` combina com qualquer letra, inclusive com acento, quando se usa a opção `u`.

</details>

**2.** Escreva `validar_email(e)`: algo antes do `@`, algo depois, e pelo menos um ponto depois do `@`.

<details><summary>Ver resposta</summary>

```velo
use regex
fn validar_email(e) = regex.test(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", e)
for e in ["ana@exemplo.com", "ana.exemplo.com", "ana@exemplo", "a b@c.com"] { print(e, validar_email(e)) }
```

```out
ana@exemplo.com true
ana.exemplo.com false
ana@exemplo false
a b@c.com false
```

Só enviando uma mensagem se descobre se o endereço existe. O teste serve para pegar enganos de digitação.

</details>

**3.** A "língua do P" coloca "p" e repete a vogal depois de cada vogal: "casa" vira "capasapa". Escreva o tradutor.

<details><summary>Ver resposta</summary>

```velo
fn lingua_do_p(s) = s.chars().map(c => c.lower() in "aeiou" ? "{c}p{c.lower()}" : c).join("")
print(lingua_do_p("casa bonita"))
```

```out
capasapa boponipitapa
```

</details>

## Resumo

- `split`, `lines` e `words` quebram. `join` junta.
- Normalize antes de comparar textos digitados por pessoas.
- Expressões regulares descrevem a forma do que você procura.
