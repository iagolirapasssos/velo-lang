# Funções: ensinar palavras novas

Você já usa funções desde a primeira página: `print`, `len`, `round`. Agora vai criar as suas. Criar uma função é ensinar uma palavra nova ao computador: você explica uma vez e depois só diz o nome.

## A primeira

```velo
fn saudar(nome) {
  print("Olá, {nome}!")
  print("Que bom ver você.")
}

saudar("Ana")
saudar("Beto")
```

```out
Olá, Ana!
Que bom ver você.
Olá, Beto!
Que bom ver você.
```

- `fn` começa a definição, e `saudar` é o nome.
- `nome`, entre parênteses, é um **parâmetro**: uma variável que recebe o valor na hora da chamada.
- As linhas entre chaves são o **corpo**. Elas só rodam quando alguém chama a função.
- `"Ana"` é o **argumento**, o valor entregue naquela chamada.

## Devolver um resultado

A função acima mostra algo. Outras calculam algo e **devolvem** o resultado, com `return`:

```velo
fn area_do_retangulo(largura, altura) {
  return largura * altura
}

let sala = area_do_retangulo(5, 4)
let quarto = area_do_retangulo(3, 3.5)
print("Total:", sala + quarto, "m²")
```

```out
Total: 30.5 m²
```

Mostrar e devolver são coisas bem diferentes. Uma função que **devolve** pode ser usada em contas, guardada, passada adiante. Uma função que só mostra termina ali. Na dúvida, prefira devolver, e deixe o `print` para quem chamou.

Quando o corpo é uma única conta, há uma forma curta, com `=`:

```velo
fn area(largura, altura) = largura * altura
fn celsius(f) = (f - 32) * 5 / 9
fn e_par(n) = n % 2 == 0

print(area(5, 4), celsius(212), e_par(7))
```

```out
20 100 false
```

`return` também **encerra** a função na hora. Isso permite sair cedo, sem escadas de `else`:

```velo
fn conceito(nota) {
  if nota < 0 or nota > 10 { return "nota inválida" }
  if nota >= 9 { return "ótimo" }
  if nota >= 6 { return "bom" }
  return "precisa melhorar"
}
print(conceito(9.5), conceito(6), conceito(11), sep: " | ")
```

```out
ótimo | bom | nota inválida
```

E resolve o problema de sair de dois laços do capítulo 11:

```velo
fn fatores(n) {
  for a in 2..n {
    for b in a..n {
      if a * b == n { return [a, b] }
    }
  }
  return nil
}
print(fatores(1147), fatores(13))
```

```out
[31, 37] nil
```

## Valores padrão e argumentos com nome

Um parâmetro pode ter um valor para quando ninguém disser nada:

```velo
fn cafe(tamanho = "médio", acucar = 1) = "Café {tamanho} com {acucar} de açúcar"

print(cafe())
print(cafe("grande"))
print(cafe("grande", 0))
print(cafe(acucar: 3))
```

```out
Café médio com 1 de açúcar
Café grande com 1 de açúcar
Café grande com 0 de açúcar
Café médio com 3 de açúcar
```

Na última linha dissemos o **nome** do parâmetro. Isso permite pular os outros e deixa a chamada mais clara. Compare: o que será `criar_janela(300, 200, true, false)`? E `criar_janela(largura: 300, altura: 200, visivel: true)`?

## Quantos argumentos vierem

Três pontos antes do último parâmetro juntam o que vier em uma lista:

```velo
fn maior_de(...numeros) {
  var maior = numeros[0]
  for n in numeros { if n > maior { maior = n } }
  return maior
}
print(maior_de(4, 19, 7))
print(maior_de(3, 1))
```

```out
19
3
```

## Tipos nas funções

Aqui os tipos começam a valer a pena. Eles explicam a função a quem lê e avisam cedo de um uso errado:

```velo
fn preco_com_desconto(preco: float, porcento: int = 10) -> float {
  return preco * (1 - porcento / 100)
}
print(preco_com_desconto(200))
print(preco_com_desconto(200, 25))
```

```out
180
150
```

O `-> float` diz o tipo do que a função devolve. E veja a proteção em ação:

```velo fail
fn dobro(n: int) -> int = n * 2
print(dobro("7"))
```

```out
Runtime error: 'n' deveria ser int mas recebeu str "7"
  --> main.velo:1
```

Sem o tipo, `"7" * 2` daria `"77"`, porque texto vezes número repete o texto. Um resultado errado e silencioso é pior que um erro.

## Por que usar funções

**Para não repetir.** Se a mesma ideia aparece duas vezes no código, um dia você vai consertar uma e esquecer a outra.

**Para dar nome às ideias.** `if e_bissexto(ano)` conta uma história. A conta com 4, 100 e 400 obriga a pensar.

**Para dividir o problema.** Um problema grande assusta. Dez pequenos, não. Este é o segredo mais importante do ofício.

Vejamos com um exemplo: mostrar o calendário de um mês. Parece difícil. Dividindo, cada parte cabe na cabeça:

```velo
use date

fn cabecalho(ano, mes) {
  let nomes = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
               "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
  return "{nomes[mes - 1]} de {ano}".center(27) + "\ndom seg ter qua qui sex sáb"
}

fn semanas(ano, mes) {
  var texto = "    " * date.weekday(date.of(ano, mes, 1))    # vazio até o dia 1
  for dia in 1..=date.days_in_month(ano, mes) {
    texto += "{dia:>3} "
    if date.weekday(date.of(ano, mes, dia)) == 6 { texto += "\n" }
  }
  return texto
}

fn mostrar_calendario(ano, mes) {
  print(cabecalho(ano, mes))
  print(semanas(ano, mes))
}

mostrar_calendario(2027, 1)
```

```out
      Janeiro de 2027
dom seg ter qua qui sex sáb
                      1   2
  3   4   5   6   7   8   9
 10  11  12  13  14  15  16
 17  18  19  20  21  22  23
 24  25  26  27  28  29  30
 31
```

Leia de baixo para cima. A última linha diz a intenção. `mostrar_calendario` diz as duas partes. Cada parte cuida de uma coisa só.

## Boas funções

- Fazem **uma** coisa. Se o nome pede um "e", como `calcular_e_mostrar`, talvez sejam duas.
- Têm um nome que diz o que fazem, em geral um verbo: `calcular_frete`, `procurar_aluno`.
- São curtas. Se não cabe na tela, procure uma parte para separar.
- Recebem o que precisam por parâmetro, em vez de depender de variáveis espalhadas.

## Exercícios

**1.** Escreva `e_primo(n)` e use-a para mostrar os primos até 40.

<details><summary>Ver resposta</summary>

```velo
fn e_primo(n) {
  if n < 2 { return false }
  var d = 2
  while d * d <= n {
    if n % d == 0 { return false }
    d += 1
  }
  return true
}
for n in 1..=40 { if e_primo(n) { print(n, end: " ") } }
print()
```

```out
2 3 5 7 11 13 17 19 23 29 31 37
```

</details>

**2.** Escreva `contar_vogais(texto)` sem se importar com maiúsculas nem acentos.

<details><summary>Ver resposta</summary>

```velo
use text
fn contar_vogais(frase) {
  var total = 0
  for letra in text.remove_accents(frase).lower() {
    if letra in "aeiou" { total += 1 }
  }
  return total
}
print(contar_vogais("Água é Vida"))
```

```out
6
```

</details>

**3.** Escreva `cifrar(texto, chave)` com a cifra de César, para maiúsculas e minúsculas. Decifre usando a própria função.

<details><summary>Ver resposta</summary>

```velo
fn girar(letra, chave, base) = chr((ord(letra) - ord(base) + chave) % 26 + ord(base))

fn cifrar(texto, chave) {
  var saida = ""
  for letra in texto {
    saida += match letra {
      "a"..="z" => girar(letra, chave, "a")
      "A"..="Z" => girar(letra, chave, "A")
      _ => letra
    }
  }
  return saida
}

let segredo = cifrar("Encontro na praça", 5)
print(segredo)
print(cifrar(segredo, -5))
```

```out
Jshtsywt sf uwfçf
Encontro na praça
```

</details>

**4.** Escreva `por_extenso(n)` para números de 0 a 99.

<details><summary>Ver resposta</summary>

```velo
fn por_extenso(n: int) -> str {
  let ate_19 = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove",
    "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"]
  let dezenas = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"]
  if n < 20 { return ate_19[n] }
  if n % 10 == 0 { return dezenas[n // 10] }
  return "{dezenas[n // 10]} e {ate_19[n % 10]}"
}
for n in [7, 16, 40, 99] { print(n, por_extenso(n)) }
```

```out
7 sete
16 dezesseis
40 quarenta
99 noventa e nove
```

</details>

## Resumo

- `fn nome(parametros) { ... }` cria uma função. `return` devolve um valor e encerra.
- Parâmetros podem ter valor padrão, e a chamada pode dizer os nomes.
- Dividir um problema em funções pequenas é a habilidade central de quem programa.
