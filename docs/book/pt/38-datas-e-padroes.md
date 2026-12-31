# Datas e padrões de texto

Dois assuntos que parecem simples e enganam todo mundo: o calendário e os textos com formato. Este capítulo mostra as ferramentas e, principalmente, as armadilhas.

## Datas

```velo
use date

let natal = date.of(2027, 12, 25)
print(date.format(natal), date.format(natal, "DD/MM/YYYY"))
print(date.year(natal), date.month(natal), date.day(natal), date.weekday(natal))
print(date.format(date.add_days(natal, 10)))
print(date.diff_days("2027-01-01", "2027-12-25"), "dias")
print(date.is_leap(2028), date.days_in_month(2028, 2))
```

```out
2027-12-25 25/12/2027
2027 12 25 6
2028-01-04
358 dias
true 29
```

O formato `AAAA-MM-DD` não é capricho. Em ordem alfabética, ele fica em ordem de tempo. Guarde datas assim, e só mude o formato na hora de **mostrar**.

```velo
use date
let dias = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"]
let meses = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
fn por_extenso(d) = "{dias[date.weekday(d)]}, {date.day(d)} de {meses[date.month(d) - 1]} de {date.year(d)}"
print(por_extenso("2027-09-07"))
```

```out
terça, 7 de setembro de 2027
```

### Quantos anos você tem?

Subtrair os anos não basta: e se o aniversário ainda não chegou?

```velo
use date
fn idade(nascimento, hoje) {
  var anos = date.year(hoje) - date.year(nascimento)
  let ja_fez = [date.month(hoje), date.day(hoje)] >= [date.month(nascimento), date.day(nascimento)]
  return ja_fez ? anos : anos - 1
}
print(idade("2010-08-20", "2027-08-19"), idade("2010-08-20", "2027-08-20"))
```

```out
16 17
```

A função recebe `hoje` em vez de consultar o relógio. Assim dá para testá-la em qualquer dia.

### Um calendário

```velo
use date
fn calendario(ano, mes) {
  print("dom seg ter qua qui sex sáb")
  let comeco = date.weekday(date.of(ano, mes, 1))
  var linha = "    " * comeco
  for dia in 1..=date.days_in_month(ano, mes) {
    linha += "{dia:>3} "
    if (comeco + dia) % 7 == 0 { print(linha.rstrip()); linha = "" }
  }
  if linha { print(linha.rstrip()) }
}
calendario(2027, 2)
```

```out
dom seg ter qua qui sex sáb
      1   2   3   4   5   6
  7   8   9  10  11  12  13
 14  15  16  17  18  19  20
 21  22  23  24  25  26  27
 28
```

### Armadilhas do tempo

- **Fusos.** O mesmo instante é terça em Tóquio e segunda no Recife. Para registrar *quando algo aconteceu*, guarde `time.now()`, que é igual no mundo inteiro, e converta só ao mostrar.
- **Um mês não tem tamanho fixo.** O que é "daqui a um mês" em 31 de janeiro? Decida a regra e escreva-a.
- **Um dia pode ter 23 ou 25 horas**, onde há horário de verão. Some dias com `add_days`, e não multiplicando horas.

## Expressões regulares

No capítulo 19 você conheceu as expressões regulares. Agora vamos a fundo. Uma **expressão regular** descreve o *formato* de um texto:

| Peça | Combina com |
|---|---|
| `\d` `\w` `\s` | um algarismo, uma letra ou algarismo, um espaço |
| `.` | qualquer caractere |
| `[aeiou]` `[^0-9]` | um do grupo, um fora do grupo |
| `a+` `a*` `a?` | um ou mais, zero ou mais, zero ou um |
| `a{3}` `a{2,4}` | exatamente 3, de 2 a 4 |
| `^` `$` | o começo, o fim |
| `(...)` | um grupo, que pode ser lido depois |
| `a\|b` | um ou outro |

Escreva-as com `r"..."`, para que a barra e as chaves não tenham outro sentido:

```velo
use regex

let texto = "Ligue (86) 99999-1234 ou (11) 3333-4444, das 08:30 às 17:45."
print(regex.find_all(r"\(\d{2}\) \d{4,5}-\d{4}", texto))
print(regex.find_all(r"\d{2}:\d{2}", texto))
print(regex.replace(r"\d{4,5}-", texto, "*****-"))
```

```out
["(86) 99999-1234", "(11) 3333-4444"]
["08:30", "17:45"]
Ligue (86) *****-1234 ou (11) *****-4444, das 08:30 às 17:45.
```

### Grupos

Parênteses separam as partes que interessam:

```velo
use regex
let linha = "2027-03-05 14:02:11 ERRO servidor: disco cheio"
let r = regex.match(r"^(\S+) (\S+) (\w+) (\w+): (.*)$", linha)
print(r[1:])
```

```out
["2027-03-05", "14:02:11", "ERRO", "servidor", "disco cheio"]
```

O item 0 é o texto inteiro que combinou. Os grupos vêm depois dele, a partir do 1.

### Conferir ou procurar?

Sem `^` e `$`, a expressão aceita o formato **em qualquer parte** do texto. É a causa de metade dos defeitos:

```velo
use regex
print(regex.test(r"\d{5}-\d{3}", "meu cep é 64000-000 ok"))
print(regex.test(r"^\d{5}-\d{3}$", "meu cep é 64000-000 ok"))
print(regex.test(r"^\d{5}-\d{3}$", "64000-000"))
```

```out
true
false
true
```

### Quanto é demais

`".*"` pega **o máximo** que conseguir. Com `?` depois, pega o mínimo:

```velo
use regex
let html = "<b>um</b> e <b>dois</b>"
print(regex.find_all(r"<b>.*</b>", html))
print(regex.find_all(r"<b>.*?</b>", html))
```

```out
["<b>um</b> e <b>dois</b>"]
["<b>um</b>", "<b>dois</b>"]
```

E saiba quando parar. Expressões regulares não entendem coisas dentro de coisas, como HTML ou contas com parênteses. Para isso existem analisadores, e no capítulo 53 você vai escrever um.

## Projeto rápido: ler o diário de um servidor

```velo
use regex

let registro = """
2027-03-05 14:02:11 INFO entrou ana 120ms
2027-03-05 14:02:15 ERRO pagamento beto 3050ms
2027-03-05 14:03:02 INFO entrou caio 98ms
2027-03-05 15:10:44 ERRO pagamento ana 2990ms
2027-03-05 15:12:01 INFO saiu ana 15ms
linha estragada
""".strip()

var por_nivel = {}
var lentos = []
var ruins = 0
for linha in registro.lines() {
  let r = regex.match(r"^(\S+) (\d\d):\d\d:\d\d (\w+) (\w+) (\w+) (\d+)ms$", linha)
  if r == nil { ruins += 1; continue }
  let [_tudo, _dia, hora, nivel, acao, quem, ms] = r
  por_nivel[nivel] = (por_nivel[nivel] ?? 0) + 1
  if int(ms) > 1000 { lentos.append("{acao} de {quem} às {hora}h: {int(ms) / 1000:.1f} s") }
}
print(por_nivel, "| linhas ruins:", ruins)
for l in lentos { print("LENTO", l) }
```

```out
{INFO: 3, ERRO: 2} | linhas ruins: 1
LENTO pagamento de beto às 14h: 3.0 s
LENTO pagamento de ana às 15h: 3.0 s
```

Note que as linhas estragadas são **contadas**, e não ignoradas em silêncio. Se um dia forem metade do arquivo, você vai querer saber.

## Exercícios

**1.** Quantas sextas-feiras 13 há em 2027?

<details><summary>Ver resposta</summary>

```velo
use date
print([m for m in 1..=12 if date.weekday(date.of(2027, m, 13)) == 5])
```

```out
[8]
```

</details>

**2.** Encontre todos os endereços de e-mail em um texto. Não busque a perfeição.

<details><summary>Ver resposta</summary>

```velo
use regex
print(regex.find_all(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "Fale com ana@exemplo.com ou vendas@loja.com.br."))
```

```out
["ana@exemplo.com", "vendas@loja.com.br"]
```

O `(?:...)` agrupa sem guardar: com um grupo comum, `find_all` devolveria só os grupos. A expressão completa para e-mails tem páginas. Para saber se um endereço existe mesmo, só mandando uma mensagem.

</details>

**3.** Troque datas do formato `05/03/2027` para `2027-03-05` dentro de um texto.

<details><summary>Ver resposta</summary>

```velo
use regex
print(regex.replace(r"(\d{2})/(\d{2})/(\d{4})", "De 05/03/2027 a 20/12/2027.", "$3-$2-$1"))
```

```out
De 2027-03-05 a 2027-12-20.
```

</details>

## Resumo

- Guarde datas como `AAAA-MM-DD` e formate só ao mostrar.
- Passe o "hoje" como parâmetro, para poder testar.
- Expressões regulares descrevem formatos. Use `^` e `$` para conferir o texto inteiro.
