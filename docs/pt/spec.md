<!-- translated from docs/spec.md, sha256 253add3b2370dcb1 -->

# Especificação da linguagem

Esta página diz o que um programa VelloScript significa. Quando o compilador faz outra coisa, o erro é do compilador. Quando esta página não diz nada sobre um caso, o comportamento não é prometido e pode mudar em uma versão menor.

Ela descreve a VelloScript 1.7. As regras das versões estão no fim.

## 1. Texto do programa

Um programa é texto em UTF-8, em arquivos que terminam em `.velo` ou `.vello`.

**Linhas.** Uma instrução termina no fim da linha. A linha continua quando termina dentro de `(`, `[` ou `{`, depois de um operador, ou com `\` como último caractere.

**Comentários** começam com `#` e vão até o fim da linha.

**Nomes** começam com uma letra de qualquer idioma ou `_`, e seguem com letras, dígitos e `_` (as classes Unicode `ID_Start` e `ID_Continue`): `total`, `ação`, `π`. Emojis e outros símbolos não são permitidos em nomes. Estas palavras são reservadas:

`and as async await break catch class continue defer else enum extends extern false finally fn for if in is let loop match new nil not or pub return self static super throw true try type use var while yield`

**Números.** `42`, `1_000_000`, `0xff`, `0b1010`, `3.14`, `2.5e-3`. Um número inteiro escrito no código acima de 9007199254740991 (2^53 - 1) é um erro de compilação.

**Texto** fica entre `"` ou `'`, ou entre `"""` para várias linhas. `{expr}` dentro do texto é trocado pelo valor de `expr`, com um formato opcional depois de `:` (`{price:.2f}`, `{name:<10}`). Escapes: `\n \t \r \0 \\ \" \' \{ \}`. `r"..."` é texto bruto, sem escapes e sem `{}`.

## 2. Valores e tipos

| Tipo | Valores |
|---|---|
| `int` | números inteiros de -(2^53 - 1) a 2^53 - 1 |
| `float` | números de ponto flutuante de 64 bits, incluindo `inf` e `nan` |
| `bigint` | números inteiros de qualquer tamanho, feitos com `bigint(x)` |
| `str` | texto, uma sequência de caracteres Unicode |
| `bool` | `true`, `false` |
| `nil` | nenhum valor |
| `list` | sequência ordenada que pode mudar: `[1, 2, 3]` |
| `map` | chaves de texto para valores, na ordem em que entraram: `{name: "Ana"}` |
| `set` | valores sem repetição: `set([1, 2])` |
| `fn` | funções e lambdas |
| classes e enums | feitos com `class` e `enum` |

`int` e `float` são números; `type(3)` é `"int"` e `type(3.5)` é `"float"`.

**Verdade.** Em `if`, `while`, `not`, `and` e `or`, contam como falso: `false`, `nil`, `0`, `""` e listas, mapas e conjuntos vazios. Todo o resto conta como verdadeiro. `a or b` dá `a` se ele contar como verdadeiro, senão `b`; `a and b` dá `a` se ele contar como falso, senão `b`. O lado direito só é calculado quando é preciso.

## 3. Nomes e escopo

`let x = v` cria um nome que não pode receber outro valor. `var x = v` cria um que pode. Os dois existem até o fim do bloco (`{ ... }`) onde estão. Declarar o mesmo nome duas vezes em um bloco, usar um nome que não existe ou mudar um `let` é um erro de compilação.

Um tipo depois do nome (`var count: int = 0`) é conferido quando o valor é dado e a cada mudança, a menos que o programa rode com `--release`.

`var {a, b} = m` pega as chaves `a` e `b` de um mapa; `let [x, y] = xs` pega os itens de uma lista. Essas formas precisam de um valor.

## 4. Expressões

### 4.1 Ordem de cálculo

Uma expressão é calculada da esquerda para a direita: em `x + f()`, `x` é lido antes de `f()` rodar, e os argumentos de uma chamada são calculados na ordem em que estão escritos. Em uma atribuição, o lugar à esquerda é calculado antes do valor: em `f()[1] = g()`, `f()` roda primeiro. Em `x += v`, `x` é lido uma vez, antes de `v` ser calculado.

### 4.2 Operadores

Da menor prioridade para a maior:

| Prioridade | Operadores |
|---|---|
| 1 | `\|>` (pipe: `x \|> f` é `f(x)`) |
| 2 | `a ? b : c` |
| 3 | `??` (o lado direito quando o esquerdo é `nil`) |
| 4 | `or` `\|\|` |
| 5 | `and` `&&` |
| 6 | `==` `!=` |
| 7 | `<` `>` `<=` `>=` `is` `in` `not in` |
| 8 a 11 | `\|`, `^`, `&`, `<<` `>>` `>>>` |
| 12 | `..` `..=` (intervalos) |
| 13 | `+` `-` |
| 14 | `*` `/` `//` `%` |
| 15 | `-x` `not x` `~x` |
| 16 | `**` (da direita para a esquerda: `2 ** 3 ** 2` é `2 ** 9`) |
| 17 | chamadas `f()`, `x.name`, `x?.name`, `x[i]`, `x[a:b]` |

### 4.3 Contas

As contas funcionam com números, bigints e booleanos (`true` é 1). Com qualquer outra coisa é erro, com uma exceção para cada operador abaixo:

| Expressão | Resultado |
|---|---|
| `a + b` com texto em um dos lados | os dois juntos como texto: `"n = " + 3` é `"n = 3"` |
| `a + b` com duas listas, dois conjuntos ou dois mapas | os dois juntos (nos mapas, o lado direito vence em chaves iguais) |
| `a * n` com texto ou lista e um número inteiro | repetido: `"ab" * 2` é `"abab"` |
| `a - b` com dois conjuntos ou duas listas | os itens de `a` que não estão em `b` |
| objetos com métodos de operador | `op_add`, `op_sub`, `op_mul`, `op_div`, `op_mod`, `op_pow`, `op_neg` |

Assim, `"5" - 2`, `"5" / 2`, `nil + 1` e `-nil` são erros de execução com uma dica.

- `/` dá o quociente exato: `7 / 2` é `3.5`, `bigint(7) / 2` é `3.5`. A divisão por zero dá `inf`, `-inf` ou `nan`.
- `//` dá a parte inteira na direção do menos infinito: `-7 // 2` é `-4`.
- `%` tem o sinal do lado direito: `-7 % 3` é `2`.
- `**` com um bigint e uma potência negativa dá um float: `bigint(2) ** -1` é `0.5`.
- As operações com bits (`& | ^ << >> >>> ~`) funcionam com números inteiros de 32 bits; `>>>` preenche com zeros.
- Um valor que um tipo chama de `int` (uma variável, um parâmetro, um campo ou um resultado com tipo) precisa continuar um número inteiro dentro de ±(2^53 - 1); além disso é um `OverflowError`.

### 4.4 Comparação

`==` e `!=` comparam pelo conteúdo: listas item por item, mapas chave por chave, `1 == 1.0` é verdadeiro, `bigint(3) == 3` é verdadeiro, e valores de tipos diferentes simplesmente não são iguais (sem erro).

`<`, `>`, `<=`, `>=` e a ordenação comparam números com números (bigints também), texto com texto (pela ordem dos códigos Unicode), listas item por item, datas pelo tempo e objetos com `op_cmp`. Qualquer outra coisa, como `nil < 1` ou `"5" < 6`, é erro.

`x in c` pergunta se `x` é um item de uma lista ou de um conjunto, uma chave de um mapa ou um pedaço de um texto.

`x is T` pergunta se `x` é do tipo `T`: `int`, `float`, `num`, `str`, `bool`, `list`, `map`, `set`, `fn`, `nil`, uma classe ou um enum.

### 4.5 Índices

`xs[i]` com um número inteiro lê um item; um `i` negativo conta a partir do fim. Um índice fora da lista é um `IndexError`. `m[key]` em um mapa dá `nil` para uma chave que não existe. `xs[a:b]` e `xs[a:b:step]` dão uma parte. Escrever `xs[i] = v` com `i` igual ao tamanho acrescenta um item; mais longe é um `IndexError`.

## 5. Instruções

- `if cond { } else if cond { } else { }`; `while cond { }`; `loop { }` (até `break`).
- `for x in iterable { }` percorre uma lista, um texto (caracteres), um conjunto, um intervalo, um mapa (chaves) ou um gerador. `for i, x in xs` dá o índice e o item. Quando o que se percorre é uma lista de pares feita por `zip`, `enumerate`, `items` ou `to_pairs` (também depois de `sorted`, `filter`, `reversed`, `list`, `copy`, fatias e `+`), `for a, b in` separa cada par. `for k, v in m` dá as chaves e os valores de um mapa.
- `break` e `continue` só dentro de um laço; `return` só dentro de uma função. Em outro lugar são erros de compilação.
- Um padrão depois de `let`, `var`, `for` ou em um parâmetro separa um valor: `[a, b = 1, ...rest]`, `{a, b as c, d = 1, ...rest}`, um dentro do outro. O valor padrão só substitui um nome que não está lá. Em um padrão de lista, `_` mais de uma vez pula posições. `for [k, v] in m` percorre as chaves de um mapa com os valores.
- `x ??= v` calcula `v` e o dá a `x` só quando `x` é nil.
- `use "./file"` e `use js "pkg"` como expressão dão uma promessa com os nomes do arquivo, que é carregado quando a expressão roda.
- `match x { pattern => result }` escolhe o primeiro ramo cujo padrão combina: um valor literal (um número inteiro também combina com o mesmo bigint), um tipo (`int`, `Point(x, y)`), o formato de uma lista ou de um mapa, `_`, ou `a | b`, com uma condição `if` opcional. Se nenhum ramo combina, o resultado é `nil`.
- `try { } catch e { } finally { }` e `throw value`. `defer expr` roda `expr` quando a função (ou o programa) termina, o último `defer` primeiro.

## 6. Funções

`fn name(a, b = 1, ...rest) { }` ou `fn name(a) = expr`. Uma chamada pode dizer o nome dos argumentos: `f(b: 2, a: 1)`. Um parâmetro repetido, ou duas funções com o mesmo nome no mesmo bloco, é um erro de compilação. Lambdas: `fn(x) => x * 2` e `x => x * 2`. Uma função enxerga os nomes em volta do lugar onde foi escrita (closures).

Um parâmetro ou resultado com tipo (`fn f(n: int) -> int`) é conferido quando a função é chamada ou devolve, a menos que haja `--release`. Uma função com tipo de resultado que chega ao fim sem `return`, ou tem um `return` vazio, devolve `nil`, que também é conferido: `-> int` ali é erro, `-> int?` não é.

`fn*` e `yield` fazem geradores; `async fn` e `await` trabalham com promessas.

## 7. Classes e enums

```velo
class Point {
  x: float = 0.0
  y: float = 0.0
  fn length() = (self.x ** 2 + self.y ** 2) ** 0.5
}
```

`Point(1.0, 2.0)` dá os campos em ordem (ou pelo nome: `Point(y: 2.0)`), a menos que a classe tenha um método `init`, que então recebe os argumentos. Cada objeto recebe a sua própria cópia dos valores dos campos, calculada quando o objeto é criado. Um campo com tipo é conferido quando o objeto é criado e a cada novo valor (`p.x = "a"` em um campo `float` é erro), a menos que haja `--release`. `class B extends A` herda campos e métodos; `super.name()` chama o método da classe de cima. `get name() { }` e `set name(v) { }` fazem um campo que roda código quando é lido ou escrito. Um campo ou método chamado `constructor`, `prototype` ou `__proto__` é um erro de compilação.

`enum Color { Red, Green }` cria `Color.Red`, com `name`, `value`, `Color.values()` e `Color.from(v)`.

## 8. Módulos

`use name` carrega um módulo padrão ou uma biblioteca da VelloScript (`use math`, `use learn`). `use "./file.velo" as f` carrega um dos seus arquivos; de fora, só dá para usar os nomes marcados com `pub`. `use js "pkg"`, `use py "module"` e `use cpp "./file.cpp"` carregam código de outras linguagens (veja [interoperabilidade](interop.html)).

## 9. Erros

Os erros de compilação param o programa antes de ele começar e mostram o arquivo, a linha e o motivo. Os erros de execução param o programa onde acontecem, a menos que um `try` os capture, e mostram a linha em VelloScript. As mensagens saem em inglês, português ou espanhol (`--lang`).

## 10. `--release`

`--release` desliga a conferência dos tipos escritos no código (variáveis, parâmetros, campos e resultados com tipo) e confia neles. Um programa que está certo com a conferência dá os mesmos resultados com `--release`. Um programa que desrespeita um tipo escrito pode dar resultados errados com `--release`.

## 11. Problemas de tipo encontrados antes de rodar

Além das conferências durante a execução, o compilador procura problemas de tipo: uma expressão cujo valor nunca cabe no tipo escrito para ela, uma conta ou comparação que não funciona com nenhum valor que os operandos possam ter, uma chamada a uma função ou classe conhecida com um argumento que nunca serve, com argumentos a mais ou sem um argumento obrigatório, uma chamada a um valor que não é função, e um método que uma classe (que não é `pub` e cujas classes de cima são todas conhecidas) não tem. Os tipos dos itens das listas (`[int]`) são conferidos aqui, não durante a execução. Como os itens de uma lista podem mudar, o compilador só os conhece onde uma lista escrita no código encontra um tipo escrito (`let xs: [int] = ["a"]`) ou onde a lista vem de algo com tipo.

Um nome cujo tipo o compilador não pode saber tem o tipo `any`, que nunca causa problema. `velo check` mostra os problemas como erros. `velo run` e `velo build` mostram como avisos, ou como erros com `--strict`. A lista de problemas encontrados pode crescer em versões menores; um problema só é mostrado quando a linha com certeza falharia ou desrespeitaria um tipo escrito ao rodar.

## 12. Versões e estabilidade

A VelloScript usa três números, `major.minor.patch`:

- **patch** (1.5.0 para 1.5.1): correções. Um programa que segue esta página continua dando os mesmos resultados. Só podem mudar os programas que dependem de um erro do compilador.
- **minor** (1.4 para 1.5): recursos novos, e mudanças em casos que esta página não prometia ou que decidimos transformar em erro (como `"5" - 2` na 1.5.0). Cada uma aparece no topo do [registro de mudanças](https://github.com/iagolirapasssos/velo-lang/blob/main/CHANGELOG.md), em "A change that can stop old programs".
- **major** (1.x para 2.0): uma mudança em uma regra desta página.

Antes de cada versão, rodam todos os testes do projeto, com uma comparação de milhares de expressões aleatórias com o JavaScript, e os testes de programas escritos em VelloScript (Cordel e VeloGPT) precisam passar com o compilador novo. Para ficar em uma versão, instale pelo número: `npm install -g velo-lang@1.5.1`, ou `VELO_VERSION=v1.5.1` com o script de instalação.
