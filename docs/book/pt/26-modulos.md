# Dividir o programa em arquivos

Um programa de cem linhas cabe em um arquivo. Um de dez mil, não. Dividir bem é o que permite que um projeto cresça e que várias pessoas trabalhem nele sem tropeçar umas nas outras.

Os exemplos deste capítulo têm vários arquivos, então rode-os no [Studio](../../../studio/index.html) ou no seu computador.

## Um módulo é um arquivo

Crie um arquivo `medidas.velo`. O que vier marcado com `pub`, de público, pode ser usado por outros. O resto é assunto interno:

```velo file="medidas.velo"
# medidas.velo
let KM_POR_MILHA = 1.609344

fn arredondar(v) = v.round(2)

pub fn milhas_para_km(m) = arredondar(m * KM_POR_MILHA)
pub fn km_para_milhas(k) = arredondar(k / KM_POR_MILHA)
```

Em outro arquivo, na mesma pasta:

```velo term
# main.velo
use "./medidas" as medidas

print(medidas.milhas_para_km(26.2))
print(medidas.km_para_milhas(100))
```

```out
42.16
62.14
```

O `./` quer dizer "nesta pasta". Você também pode trazer só alguns nomes:

```velo term
use "./medidas" { milhas_para_km }
print(milhas_para_km(1))
```

```out
1.61
```

Prefira a primeira forma em arquivos grandes: `medidas.milhas_para_km` conta de onde veio.

## Por que esconder

`arredondar` não tem `pub`. Quem usa o módulo nem sabe que ela existe. Isso dá liberdade: você pode mudar, renomear ou apagar tudo o que é interno sem quebrar o programa de ninguém. O que é `pub` é uma promessa, e promessas devem ser poucas.

## Como dividir

Junte o que muda pelo mesmo motivo. O controle de gastos do capítulo 21 ficaria bem assim:

```
gastos/
  main.velo         conversa com a pessoa
  gastos.velo       as contas: total, por_categoria, ler_gasto
  relatorio.velo    monta o texto do relatório
  gastos_test.velo  os testes
```

Repare nas setas de quem usa quem. `main` usa os outros dois, `relatorio` usa `gastos`, e `gastos` não usa ninguém. As setas apontam sempre para baixo, como os andares de um prédio.

### Quando as setas fecham um círculo

Se `a.velo` usa `b.velo` e `b.velo` usa `a.velo`, nenhum pode ser carregado primeiro. A VelloScript percebe e mostra o círculo inteiro. A saída mais comum é levar o que os dois dividem para um terceiro arquivo. O assunto tem [um guia só para ele](../circular-modules.html).

## Criar um projeto

O comando `velo new` prepara uma pasta com o essencial:

```sh
velo new meu-projeto
cd meu-projeto
velo run main.velo
velo test
```

## A biblioteca padrão

Você já usou `math`, `text`, `random`, `date`, `regex` e `collections`. São 52 módulos que vêm com a linguagem. Antes de escrever algo comum, procure na [referência](../stdlib.html). Alguns que surpreendem:

```velo
use money
use format
use units

print(money.format(1234.5, "BRL", "pt-BR"))
print(money.split(100, 3))
print(format.bytes(5_368_709_120), format.roman(2027), format.duration(3_725_000))
print(units.convert(100, "km", "mi").round(1), units.convert(37, "c", "f"))
```

```out
R$ 1.234,50
[33.34, 33.33, 33.33]
5.0 GB MMXXVII 1h 2m 5s
62.1 98.6
```

`money.split` divide a conta sem perder nenhum centavo, algo que todo mundo erra na primeira vez.

Há ainda bibliotecas escritas em VelloScript, que se usam do mesmo jeito: gráficos, planilhas, códigos QR, LaTeX, PDF, jogos e muito mais. A lista está em [Bibliotecas escritas em VelloScript](../velo-libs.html).

```velo
use qrcode
let q = qrcode.create("VelloScript")
print(q.to_text())
```

```out
█████████████████████████
██ ▄▄▄▄▄ █████ █ ▄▄▄▄▄ ██
██ █   █ █ ▀  ▄█ █   █ ██
██ █▄▄▄█ █ ▄▀▀▄█ █▄▄▄█ ██
██▄▄▄▄▄▄▄█ █ █▄█▄▄▄▄▄▄▄██
██▄█   ▄▄▀▀▀  ▀█▄▄   █▀██
██▄▀ ▀▄▀▄ ▄▀▄▀ ▀▄█▀  ▄▀██
██▄▄█▄▄▄▄▄▀█ █ █  ▀▀█ ███
██ ▄▄▄▄▄ █▀▄▀▄█ ██▀▀  ▀██
██ █   █ █ ▄▄▄▀▄▄▄█▀██▄██
██ █▄▄▄█ █▄▄▀█ ▀██▀▀ ████
██▄▄▄▄▄▄▄█▄██▄▄▄▄█▄██▄███
█████████████████████████
```

## Usar o que os outros fizeram

Programar hoje é, em grande parte, juntar peças prontas. Mas cada peça vem com um custo: alguém precisa mantê-la, e o seu programa passa a depender dela. Antes de adotar uma biblioteca, pergunte:

- Ela resolve algo difícil, ou eu escreveria em vinte linhas?
- É cuidada? Quando foi a última mudança?
- A licença permite o meu uso?

## Exercícios

**1.** Separe a cifra de César em um módulo `cifra.velo`, com `cifrar` e `decifrar` públicas e a função que gira uma letra escondida.

<details><summary>Ver resposta</summary>

```velo file="cifra.velo"
# cifra.velo
fn girar(letra, chave, base) = chr((ord(letra) - ord(base) + chave) % 26 + ord(base))

pub fn cifrar(texto, chave) = texto.chars().map(l => match l {
  "a"..="z" => girar(l, chave, "a")
  "A"..="Z" => girar(l, chave, "A")
  _ => l
}).join("")

pub fn decifrar(texto, chave) = cifrar(texto, -chave)
```

```velo term
use "./cifra" as cifra
let s = cifra.cifrar("Nos vemos no farol", 7)
print(s, "|", cifra.decifrar(s, 7))
```

```out
Uvz cltvz uv mhyvs | Nos vemos no farol
```

</details>

**2.** Pegue um programa seu com mais de 60 linhas e desenhe no papel que arquivos ele teria e quem usaria quem. Alguma seta aponta para cima?

## Resumo

- Um arquivo é um módulo. `pub` marca o que os outros podem usar.
- Mostre pouco: tudo o que é público é uma promessa.
- As dependências devem apontar em um só sentido.
- Procure na biblioteca padrão antes de escrever do zero.
