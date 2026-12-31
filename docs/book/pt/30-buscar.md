# Buscar

Achar uma coisa no meio de muitas é talvez a tarefa mais comum da computação. Este capítulo mostra as três grandes estratégias e quando cada uma vence.

## Busca linear: olhar uma por uma

```velo
fn buscar(xs, alvo) {
  for i, x in xs { if x == alvo { return i } }
  return nil
}
print(buscar([40, 12, 77, 5], 77), buscar([40, 12], 99))
```

```out
2 nil
```

Custa O(n). Funciona em qualquer lista, em qualquer ordem. Se você procura uma vez só, ou a lista é pequena, é a escolha certa.

## Busca binária: cortar pela metade

Você não procura uma palavra no dicionário página por página. Abre no meio, vê se passou, e descarta metade. Isso só dá certo porque o dicionário está **em ordem**.

```velo
fn busca_binaria(xs, alvo) {
  var inicio = 0
  var fim = len(xs) - 1
  while inicio <= fim {
    let meio = (inicio + fim) // 2
    if xs[meio] == alvo { return meio }
    if xs[meio] < alvo { inicio = meio + 1 }   # está na metade da direita
    else { fim = meio - 1 }                    # está na da esquerda
  }
  return nil
}
let xs = [3, 8, 15, 22, 31, 47, 58, 60, 79]
print(busca_binaria(xs, 47), busca_binaria(xs, 50))
```

```out
5 nil
```

Vamos ver o corte acontecendo:

```velo
let xs = [3, 8, 15, 22, 31, 47, 58, 60, 79]
let alvo = 58
var inicio = 0
var fim = len(xs) - 1
while inicio <= fim {
  let meio = (inicio + fim) // 2
  print([i < inicio or i > fim ? "  ." : i == meio ? "{x:>3}" .replace_all(" ", ">") : "{x:>3}" for i, x in xs].join(" "))
  if xs[meio] == alvo { print("achei na posição", meio); break }
  if xs[meio] < alvo { inicio = meio + 1 } else { fim = meio - 1 }
}
```

```out
  3   8  15  22 >31  47  58  60  79
  .   .   .   .   .  47 >58  60  79
achei na posição 6
```

O custo é O(log n). Dobrar o tamanho da lista acrescenta **uma** comparação:

```velo
use math
for n in [1_000, 1_000_000, 1_000_000_000] {
  print("{n:>13} itens: até {n:>13} passos na linear, {ceil(math.log2(n + 1)):>2} na binária")
}
```

```out
         1000 itens: até          1000 passos na linear, 10 na binária
      1000000 itens: até       1000000 passos na linear, 20 na binária
   1000000000 itens: até    1000000000 passos na linear, 30 na binária
```

### O que costuma dar errado

A ideia da busca binária é de 1946, e a primeira versão publicada sem nenhum defeito só saiu muitos anos depois. Os enganos moram nas bordas:

- `while inicio < fim`, sem o igual, esquece o caso de sobrar um item só.
- `inicio = meio`, sem o `+ 1`, pode nunca terminar.

É um ótimo candidato a testes. E, na vida real, use a versão pronta:

```velo
use lists
print(lists.binary_search([3, 8, 15, 22], 15))
```

```out
2
```

## Buscar uma resposta, e não um item

A busca binária serve para muito mais que listas. Ela funciona sempre que existe uma pergunta cuja resposta é "não, não, não, ..., sim, sim, sim". Procuramos o ponto em que muda.

Raiz quadrada de um número, só com multiplicação:

```velo
fn raiz(n, precisao = 1e-9) {
  var baixo = 0.0
  var alto = max(1.0, n)
  while alto - baixo > precisao {
    let meio = (baixo + alto) / 2
    if meio * meio < n { baixo = meio } else { alto = meio }
  }
  return alto
}
print(raiz(2).round(6), raiz(144).round(6))
```

```out
1.414214 12
```

Outro exemplo. Você tem livros com certas quantidades de páginas, que precisam ser lidos em ordem, em `d` dias. Qual é o menor número de páginas por dia que permite terminar? Testar se um limite serve é fácil. E, se um limite serve, todos os maiores também servem. Logo, busca binária:

```velo
fn dias_necessarios(livros, limite) {
  var dias = 1
  var hoje = 0
  for paginas in livros {
    if hoje + paginas > limite { dias += 1; hoje = 0 }
    hoje += paginas
  }
  return dias
}
fn menor_limite(livros, dias) {
  var baixo = max(livros)
  var alto = sum(livros)
  while baixo < alto {
    let meio = (baixo + alto) // 2
    if dias_necessarios(livros, meio) <= dias { alto = meio } else { baixo = meio + 1 }
  }
  return baixo
}
print(menor_limite([120, 80, 200, 150, 60, 90], 3))
```

```out
300
```

## Índices: preparar uma vez, achar sempre

Se você vai procurar muitas vezes, vale a pena organizar antes. Um **índice** é um mapa que diz onde cada coisa está, como o do final de um livro:

```velo
let alunos = [
  {matricula: 31, nome: "Ana"}, {matricula: 7, nome: "Beto"}, {matricula: 88, nome: "Caio"},
]
var por_matricula = {}
for a in alunos { por_matricula[a.matricula] = a }

print(por_matricula[7].nome)
```

```out
Beto
```

Montar custa O(n). Cada busca depois custa O(1).

## Um buscador de textos

Buscadores da internet usam um **índice invertido**: para cada palavra, a lista das páginas onde ela aparece. Aqui está um de brinquedo, que funciona pelo mesmo princípio:

```velo
use text

let paginas = {
  receita: "bolo de cenoura com cobertura de chocolate",
  jardim: "como plantar cenoura e alface em casa",
  historia: "a história do chocolate na américa",
}

var indice = {}
for pagina, conteudo in paginas {
  for palavra in text.remove_accents(conteudo).lower().words().unique() {
    indice[palavra] ??= []
    indice[palavra].append(pagina)
  }
}

fn buscar(pergunta) {
  var pontos = {}
  for p in text.remove_accents(pergunta).lower().words() {
    for pagina in indice[p] ?? [] { pontos[pagina] = (pontos[pagina] ?? 0) + 1 }
  }
  return sorted(items(pontos), key: par => -par[1]).map(par => par[0])
}

print(buscar("bolo de chocolate"))
print(buscar("plantar cenoura"))
print(buscar("dinossauro"))
```

```out
["receita", "historia"]
["jardim", "receita"]
[]
```

A página com mais palavras da pergunta vem primeiro. Os buscadores de verdade pesam muitas outras coisas, mas esse índice continua no centro.

## Qual usar

| Situação | Estratégia | Custo por busca |
|---|---|---|
| poucas buscas, ou lista pequena | linear | O(n) |
| lista que já está em ordem | binária | O(log n) |
| muitas buscas pela mesma chave | índice em um mapa | O(1) |
| "o maior até tal", "o próximo depois de" | binária em lista ordenada | O(log n) |

## Exercícios

**1.** Em uma lista ordenada com repetidos, ache a **primeira** posição de um valor.

<details><summary>Ver resposta</summary>

```velo
fn primeira(xs, alvo) {
  var inicio = 0
  var fim = len(xs)
  while inicio < fim {
    let meio = (inicio + fim) // 2
    if xs[meio] < alvo { inicio = meio + 1 } else { fim = meio }
  }
  return inicio < len(xs) and xs[inicio] == alvo ? inicio : nil
}
print(primeira([1, 3, 3, 3, 7], 3), primeira([1, 3], 2))
```

```out
1 nil
```

</details>

**2.** Faça o jogo de adivinhação ao contrário para números de 1 a um milhão, e conte o pior caso com alguns segredos sorteados.

<details><summary>Ver resposta</summary>

```velo
use random
random.seed(5)
fn tentativas(segredo, maximo) {
  var baixo = 1
  var alto = maximo
  var n = 0
  loop {
    n += 1
    let p = (baixo + alto) // 2
    if p == segredo { return n }
    if p < segredo { baixo = p + 1 } else { alto = p - 1 }
  }
}
print(max([tentativas(random.int(1, 1_000_000), 1_000_000) for _ in 0..5000]))
```

```out
20
```

</details>

**3.** No buscador, palavras muito comuns como "de" e "a" atrapalham. Ignore-as.

<details><summary>Ver resposta</summary>

Guarde um conjunto de palavras comuns e pule-as nos dois lugares, ao montar o índice e ao ler a pergunta:

```velo
let COMUNS = set(["de", "a", "o", "e", "em", "do", "da", "com", "na", "no"])
fn importantes(frase) = [p for p in frase.lower().words() if p not in COMUNS]
print(importantes("bolo de cenoura com cobertura"))
```

```out
["bolo", "cenoura", "cobertura"]
```

</details>

## Resumo

- A busca linear olha tudo. A binária corta pela metade, mas exige ordem.
- A busca binária também encontra o ponto em que uma resposta muda de "não" para "sim".
- Para muitas buscas, monte um índice.
