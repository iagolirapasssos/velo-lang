# Criar a sua própria linguagem

No primeiro capítulo, dissemos que um compilador traduz o que você escreve. Parecia mágica. Agora você tem tudo o que é preciso para fazer essa mágica: textos, listas, recursão, árvores, mapas e classes. Vamos criar uma linguagem em pouco mais de cem linhas.

## O plano

Toda linguagem passa por três etapas:

```
"2 + 3 * 4"  ->  [2, +, 3, *, 4]  ->     +      ->  14
   texto            palavras           2    *
                                          3   4
                                       árvore
```

1. O **analisador léxico** corta o texto em pedaços, os *tokens*.
2. O **analisador sintático** monta a árvore, respeitando a precedência.
3. O **interpretador** percorre a árvore e calcula.

## Etapa 1: cortar

```velo
use regex

fn cortar(fonte) {
  let pedacos = regex.find_all(r"\d+(?:\.\d+)?|[A-Za-z_]\w*|==|<=|>=|!=|[-+*/()<>={},]|\S", fonte)
  return pedacos.map(p => match p[0] {
    "0"..="9" => {tipo: "numero", valor: float(p)}
    "a"..="z" | "A"..="Z" | "_" => {tipo: "nome", valor: p}
    _ => {tipo: "simbolo", valor: p}
  })
}
print(cortar("area = 3.5 * (lado + 2)").map(t => t.valor))
print(cortar("x1 >= 10").map(t => t.tipo))
```

```out
["area", "=", 3.5, "*", "(", "lado", "+", 2, ")"]
["nome", "simbolo", "numero"]
```

A expressão regular é uma lista de formatos separados por `|`. O primeiro que combina ganha.

## Etapa 2: montar a árvore

O desafio é a precedência. A solução é elegante: **uma função para cada nível**. A soma é feita de multiplicações, e a multiplicação é feita de valores. Cada função chama a de baixo:

```velo
use regex
fn cortar(fonte) = regex.find_all(r"\d+(?:\.\d+)?|[-+*/()]", fonte)

class Leitor {
  ts = []
  i = 0
  fn ver() = self.i < len(self.ts) ? self.ts[self.i] : nil
  fn pegar() { let t = self.ver(); self.i += 1; return t }

  fn soma() {
    var esq = self.produto()
    while self.ver() in ["+", "-"] { esq = [self.pegar(), esq, self.produto()] }
    return esq
  }
  fn produto() {
    var esq = self.valor()
    while self.ver() in ["*", "/"] { esq = [self.pegar(), esq, self.valor()] }
    return esq
  }
  fn valor() {
    let t = self.pegar()
    if t == "(" {
      let dentro = self.soma()          # a recursão que permite parênteses dentro de parênteses
      if self.pegar() != ")" { throw Error("faltou fechar o parêntese") }
      return dentro
    }
    if t == "-" { return ["-", 0, self.valor()] }
    return float(t)
  }
}

print(Leitor(cortar("2 + 3 * 4")).soma())
print(Leitor(cortar("(2 + 3) * 4")).soma())
```

```out
["+", 2, ["*", 3, 4]]
["*", ["+", 2, 3], 4]
```

Olhe as duas árvores. A precedência virou **profundidade**: o que está mais fundo é calculado primeiro.

## Etapa 3: calcular

Percorrer a árvore é uma função recursiva de quatro linhas:

```velo
fn calcular(no) {
  if no is not list { return no }
  let a = calcular(no[1])
  let b = calcular(no[2])
  return match no[0] { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b }
}
print(calcular(["+", 2, ["*", 3, 4]]), calcular(["*", ["+", 2, 3], 4]))
```

```out
14 20
```

Você acaba de fazer uma calculadora melhor que as de bolso. Falta pouco para uma linguagem.

## A linguagem Miúda

Variáveis, condições, repetição e funções. Com isso, dá para calcular qualquer coisa que um computador possa calcular. Eis um programa em **Miúda**, a nossa linguagem:

```
funcao fatorial(n) {
  se n < 2 { devolva 1 }
  devolva n * fatorial(n - 1)
}
i = 1
enquanto i <= 5 {
  mostre fatorial(i)
  i = i + 1
}
```

E eis a Miúda inteira:

```velo
use regex

# ---------- 1. cortar
fn cortar(fonte) = regex.find_all(r"\d+(?:\.\d+)?|[A-Za-z_]\w*|==|<=|>=|!=|\S", fonte) + ["<fim>"]

# ---------- 2. montar a árvore
class Leitor {
  ts = []
  i = 0
  fn ver() = self.ts[self.i]
  fn pegar() { self.i += 1; return self.ts[self.i - 1] }
  fn exigir(t) { let v = self.pegar(); if v != t { throw Error("esperava '{t}' e encontrei '{v}'") } }

  fn programa() {
    var comandos = []
    while self.ver() != "<fim>" { comandos.append(self.comando()) }
    return comandos
  }
  fn bloco() {
    self.exigir("\{")
    var comandos = []
    while self.ver() != "}" { comandos.append(self.comando()) }
    self.exigir("}")
    return comandos
  }
  fn comando() {
    let t = self.pegar()
    if t == "mostre" { return {op: "mostre", valor: self.comparacao()} }
    if t == "devolva" { return {op: "devolva", valor: self.comparacao()} }
    if t == "enquanto" { return {op: "enquanto", teste: self.comparacao(), corpo: self.bloco()} }
    if t == "se" {
      let teste = self.comparacao()
      let sim = self.bloco()
      var nao = []
      if self.ver() == "senao" { self.pegar(); nao = self.bloco() }
      return {op: "se", teste, sim, nao}
    }
    if t == "funcao" {
      let nome = self.pegar()
      return {op: "funcao", nome, parametros: self.lista(fn() => self.pegar()), corpo: self.bloco()}
    }
    if self.ver() == "=" { self.pegar(); return {op: "guardar", nome: t, valor: self.comparacao()} }
    throw Error("não entendi '{t}'")
  }
  fn lista(ler) {
    var itens = []
    self.exigir("(")
    while self.ver() != ")" { itens.append(ler()); if self.ver() == "," { self.pegar() } }
    self.exigir(")")
    return itens
  }
  fn nivel(simbolos, abaixo) {
    var esq = abaixo()
    while self.ver() in simbolos { esq = {op: "conta", sinal: self.pegar(), esq, dir: abaixo()} }
    return esq
  }
  fn comparacao() = self.nivel(["<", ">", "<=", ">=", "==", "!="], fn() => self.soma())
  fn soma() = self.nivel(["+", "-"], fn() => self.produto())
  fn produto() = self.nivel(["*", "/", "%"], fn() => self.valor())
  fn valor() {
    let t = self.pegar()
    if t == "(" { let v = self.comparacao(); self.exigir(")"); return v }
    if t[0] in "0"..="9" { return {op: "numero", valor: float(t)} }
    if self.ver() == "(" { return {op: "chamar", nome: t, argumentos: self.lista(fn() => self.comparacao())} }
    return {op: "nome", nome: t}
  }
}

# ---------- 3. rodar
class Devolver { valor = nil }

fn contar(sinal, a, b) = match sinal {
  "+" => a + b, "-" => a - b, "*" => a * b, "/" => a / b, "%" => a % b,
  "<" => a < b, ">" => a > b, "<=" => a <= b, ">=" => a >= b, "==" => a == b, _ => a != b
}

fn calcular(no, vars, funcoes) = match no.op {
  "numero" => no.valor
  "nome" => vars[no.nome] ?? falhar("'{no.nome}' ainda não tem valor")
  "conta" => contar(no.sinal, calcular(no.esq, vars, funcoes), calcular(no.dir, vars, funcoes))
  _ => chamar(no, vars, funcoes)
}
fn falhar(mensagem) { throw Error(mensagem) }

fn chamar(no, vars, funcoes) {
  let f = funcoes[no.nome] ?? falhar("não conheço a função '{no.nome}'")
  var locais = {}                                        # cada chamada tem as suas variáveis
  for i, p in f.parametros { locais[p] = calcular(no.argumentos[i], vars, funcoes) }
  let r = rodar(f.corpo, locais, funcoes)
  return r is Devolver ? r.valor : 0
}

fn rodar(comandos, vars, funcoes) {
  for c in comandos {
    if c.op == "guardar" { vars[c.nome] = calcular(c.valor, vars, funcoes) }
    else if c.op == "mostre" { print(calcular(c.valor, vars, funcoes)) }
    else if c.op == "devolva" { return Devolver(calcular(c.valor, vars, funcoes)) }
    else if c.op == "funcao" { funcoes[c.nome] = c }
    else if c.op == "se" {
      let r = rodar(calcular(c.teste, vars, funcoes) ? c.sim : c.nao, vars, funcoes)
      if r is Devolver { return r }
    } else if c.op == "enquanto" {
      while calcular(c.teste, vars, funcoes) {
        let r = rodar(c.corpo, vars, funcoes)
        if r is Devolver { return r }
      }
    }
  }
  return nil
}

fn miuda(fonte) {
  try { rodar(Leitor(cortar(fonte)).programa(), {}, {}) } catch e { print("Erro na Miúda:", e.message) }
}

miuda(r"""
funcao fatorial(n) {
  se n < 2 { devolva 1 }
  devolva n * fatorial(n - 1)
}
i = 1
enquanto i <= 5 {
  mostre fatorial(i)
  i = i + 1
}
""")
miuda("mostre 2 + x")
miuda("mostre (2 + 3")
```

```out
1
2
6
24
120
Erro na Miúda: 'x' ainda não tem valor
Erro na Miúda: esperava ')' e encontrei '<fim>'
```

Mude o programa em Miúda e rode. Você escreveu uma linguagem que tem recursão.

## O que falta para uma de verdade

- **Textos, listas e mapas.** Mais tipos de valor e mais casos em `valor` e `calcular`.
- **Mensagens com a linha e a coluna.** Basta guardar a posição em cada token. Boas mensagens de erro dão mais trabalho que o resto, e são o que faz alguém gostar de uma linguagem.
- **Conferir antes de rodar.** Uma passada pela árvore, procurando nomes que não existem.
- **Velocidade.** Em vez de percorrer a árvore a cada volta, traduza-a uma vez para outra linguagem. Um interpretador que **escreve** código em vez de calcular é um compilador:

```velo
fn traduzir(no) = no is list ? "({traduzir(no[1])} {no[0]} {traduzir(no[2])})" : str(no)
print(traduzir(["+", 2, ["*", 3, ["-", 10, 4]]]))
```

```out
(2 + (3 * (10 - 4)))
```

É o que a VelloScript faz: transforma a árvore em JavaScript. O [guia do compilador](../compiler.html) mostra as etapas dela, que são as mesmas três deste capítulo, com muito mais casos.

## Exercícios

**1.** Acrescente à Miúda a potência, com `^`, mais forte que a multiplicação. E `2 ^ 3 ^ 2` deve ser 2^(3^2).

<details><summary>Ver resposta</summary>

Crie um nível entre `produto` e `valor`. Como a potência agrupa à direita, ela chama **a si mesma** do lado direito:

```velo static
fn produto() = self.nivel(["*", "/", "%"], fn() => self.potencia())
fn potencia() {
  let base = self.valor()
  if self.ver() != "^" { return base }
  self.pegar()
  return {op: "conta", sinal: "^", esq: base, dir: self.potencia()}
}
```

E em `contar`, o caso `"^" => a ** b`.

</details>

**2.** Escreva em Miúda um programa que mostra os números primos até 30.

<details><summary>Ver resposta</summary>

```
funcao primo(n) {
  d = 2
  enquanto d * d <= n {
    se n % d == 0 { devolva 0 }
    d = d + 1
  }
  devolva 1
}
n = 2
enquanto n <= 30 {
  se primo(n) == 1 { mostre n }
  n = n + 1
}
```

</details>

**3.** A Miúda usa palavras em português. Troque-as por palavras do seu jeito de falar. Quantas linhas mudam?

## Resumo

- Cortar, montar a árvore, percorrer: as três etapas de qualquer linguagem.
- Uma função para cada nível de precedência.
- Interpretar é percorrer a árvore. Compilar é traduzi-la.
- Não há mágica. Há texto, árvore e recursão.
