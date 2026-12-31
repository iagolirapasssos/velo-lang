# Projeto: investigar dados

Uma lanchonete da escola quer vender mais e jogar menos comida fora. Ela tem as vendas dos últimos dias em uma tabela. O que os números contam? Este projeto junta CSV, datas, estatística e gráficos, e mostra o ciclo de trabalho de quem analisa dados.

## 1. Conhecer os dados

Antes de qualquer conta, olhe. Quantas linhas? Que colunas? Há buracos?

```velo
use csv
let BRUTO = """
data;produto;quantidade;preco;clima
2027-03-01;suco;34;5,00;sol
2027-03-01;coxinha;41;6,50;sol
2027-03-02;suco;12;5,00;chuva
2027-03-02;coxinha;44;6,50;chuva
2027-03-02;chocolate;31;4,00;chuva
2027-03-03;Suco;38;5,00;sol
2027-03-03;coxinha;;6,50;sol
2027-03-03;chocolate;9;4,00;sol
2027-03-04;suco;15;5,00;chuva
2027-03-04;coxinha;47;6,50;chuva
2027-03-04;chocolate;28;4,00;chuva
2027-03-05;suco;41;5,00;sol
2027-03-05;coxinha;390;6,50;sol
2027-03-05;chocolate;11;4,00;sol
""".strip()

let linhas = csv.parse(BRUTO, {sep: ";"})
print(len(linhas), "linhas, colunas:", keys(linhas[0]).join(", "))
print(linhas[0])
print("produtos:", linhas.map(l => l.produto).unique())
print("sem quantidade:", linhas.filter(l => l.quantidade is not int).len())
print("maior quantidade:", max(linhas.map(l => l.quantidade is int ? l.quantidade : 0)))
```

```out
14 linhas, colunas: data, produto, quantidade, preco, clima
{data: "2027-03-01", produto: "suco", quantidade: 34, preco: "5,00", clima: "sol"}
produtos: ["suco", "coxinha", "chocolate", "Suco"]
sem quantidade: 1
maior quantidade: 390
```

Já achamos quatro problemas: o preço veio como texto com vírgula, "Suco" e "suco" são o mesmo produto, falta uma quantidade, e 390 coxinhas em um dia parece um zero a mais.

## 2. Limpar

Dados do mundo real são sujos. Limpar costuma levar mais tempo que analisar. A regra de ouro: **nunca altere o original e registre cada decisão**.

```velo
use csv
let BRUTO = """
data;produto;quantidade;preco;clima
2027-03-01;suco;34;5,00;sol
2027-03-03;Suco;38;5,00;sol
2027-03-03;coxinha;;6,50;sol
2027-03-05;coxinha;390;6,50;sol
""".strip()

var notas = []
fn limpar(linha, n) {
  let q = linha.quantidade
  if q is not int { notas.append("linha {n}: sem quantidade, descartada"); return nil }
  if q > 200 { notas.append("linha {n}: quantidade {q} suspeita, descartada"); return nil }
  return {
    data: linha.data, clima: linha.clima, produto: linha.produto.lower().strip(),
    quantidade: q, preco: float(str(linha.preco).replace(",", ".")),
  }
}
let vendas = csv.parse(BRUTO, {sep: ";"}).map((l, i) => limpar(l, i + 2)).filter(v => v != nil)
for v in vendas { print(v) }
for n in notas { print("NOTA", n) }
```

```out
{data: "2027-03-01", clima: "sol", produto: "suco", quantidade: 34, preco: 5}
{data: "2027-03-03", clima: "sol", produto: "suco", quantidade: 38, preco: 5}
NOTA linha 4: sem quantidade, descartada
NOTA linha 5: quantidade 390 suspeita, descartada
```

Descartar o 390 é uma **decisão**, não um fato. Trocar por 39 seria adivinhar. O melhor seria perguntar a quem anotou. Escrevendo a nota, quem ler o relatório pode discordar.

## 3. Perguntar

Com os dados limpos, a biblioteca `frame` agrupa e resume em uma linha o que faríamos com mapas:

```velo
use frame

let t = frame.parse_csv("""
data,produto,quantidade,preco,clima
2027-03-01,suco,34,5.0,sol
2027-03-01,coxinha,41,6.5,sol
2027-03-02,suco,12,5.0,chuva
2027-03-02,coxinha,44,6.5,chuva
2027-03-02,chocolate,31,4.0,chuva
2027-03-03,suco,38,5.0,sol
2027-03-03,chocolate,9,4.0,sol
2027-03-04,suco,15,5.0,chuva
2027-03-04,coxinha,47,6.5,chuva
2027-03-04,chocolate,28,4.0,chuva
2027-03-05,suco,41,5.0,sol
2027-03-05,chocolate,11,4.0,sol
""".strip())

print(t.group("produto").summary({vendidos: ["quantidade", "sum"], por_dia: ["quantidade", "mean"]}).sort("-vendidos"))
print(t.group(["produto", "clima"]).summary({por_dia: ["quantidade", "mean"]}))
```

```out
produto    vendidos  por_dia
suco            140       28
coxinha         132       44
chocolate        79    19.75
(3 rows)
produto    clima  por_dia
suco       sol    37.6667
coxinha    sol         41
suco       chuva     13.5
coxinha    chuva     45.5
chocolate  chuva     29.5
chocolate  sol         10
(6 rows)
```

A segunda tabela traz a descoberta: o suco vende três vezes mais com sol, o chocolate vende três vezes mais com chuva, e a coxinha nem liga para o tempo.

## 4. Mostrar

Uma descoberta, um gráfico. O título diz a conclusão, e não o assunto:

```velo live
use charts
print(charts.bar(["suco", "coxinha", "chocolate"], {sol: [37.7, 41, 10], chuva: [13.5, 45.5, 29.5]}, {
  title: "Com chuva, o chocolate toma o lugar do suco",
}))
```

## 5. Usar

Uma análise só vale se mudar uma decisão. Um pequeno ajudante sugere o que preparar amanhã:

```velo
let media = {
  suco: {sol: 37.7, chuva: 13.5},
  coxinha: {sol: 41, chuva: 45.5},
  chocolate: {sol: 10, chuva: 29.5},
}
fn sugerir(chance_de_chuva, folga = 0.1) {
  var plano = {}
  for produto, m in media {
    let esperado = m.chuva * chance_de_chuva + m.sol * (1 - chance_de_chuva)
    plano[produto] = ceil(esperado * (1 + folga))
  }
  return plano
}
for chance in [0.0, 0.5, 0.9] { print("chuva {chance * 100:.0f}%:", sugerir(chance)) }
```

```out
chuva 0%: {suco: 42, coxinha: 46, chocolate: 11}
chuva 50%: {suco: 29, coxinha: 48, chocolate: 22}
chuva 90%: {suco: 18, coxinha: 50, chocolate: 31}
```

## 6. Duvidar

Antes de comemorar, pergunte o que poderia estar errado:

- **Cinco dias é pouco.** Pode ter sido coincidência. Quantos dias mais seriam precisos?
- **Só vemos o que foi vendido.** Se o suco acabou às dez da manhã, a procura era maior do que o número mostra.
- **Algo mais mudou?** Se nos dias de chuva também houve jogo na escola, o clima pode ser inocente.

Escrever as dúvidas junto com o resultado não enfraquece o trabalho. É o que separa uma análise de um palpite com gráficos.

## O relatório

Por fim, um texto curto, com a conclusão na primeira linha:

```velo
let vendas = [{p: "suco", total: 700}, {p: "coxinha", total: 858}, {p: "chocolate", total: 316}]
let geral = vendas.map(v => v.total).sum()
print("""
Nos dias de chuva, prepare menos suco e mais chocolate.

Faturamento de 1 a 5 de março: R$ {geral:.2f}
{[" - {v.p}: R$ {v.total:.2f} ({v.total / geral * 100:.0f}%)" for v in vendas].join("\n")}

Limites: cinco dias de dados, duas linhas descartadas por erro de anotação.
""".strip())
```

```out
Nos dias de chuva, prepare menos suco e mais chocolate.

Faturamento de 1 a 5 de março: R$ 1874.00
 - suco: R$ 700.00 (37%)
 - coxinha: R$ 858.00 (46%)
 - chocolate: R$ 316.00 (17%)

Limites: cinco dias de dados, duas linhas descartadas por erro de anotação.
```

## Vá além

1. Procure dados abertos da sua cidade (ônibus, chuva, escolas), baixe um CSV e repita os seis passos.
2. Faça o programa ler o arquivo e gravar o relatório em um `.md`, para rodar toda semana.
3. Transforme o relatório em uma página, com `template` e `charts`.

## O que você aprendeu a fazer

- Olhar, limpar, perguntar, mostrar, usar e duvidar, nessa ordem.
- Registrar decisões em vez de escondê-las.
- Escrever a conclusão primeiro.

Fim da Parte 6. Na próxima, os seus programas ganham janelas, botões, cores e movimento.
