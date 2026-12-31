# Funções que transformam funções

Você já passou funções como argumentos e já devolveu funções. Agora vamos usar isso para dobrar a linguagem ao seu gosto: guardar respostas, medir tempo, repetir, encadear, tudo sem tocar no código original.

## Uma função que embrulha outra

```velo
fn com_aviso(f) = fn(...args) {
  print("chamando com", args)
  let r = f(...args)
  print("devolveu", r)
  return r
}

fn somar(a, b) = a + b
let somar_avisando = com_aviso(somar)
somar_avisando(2, 3)
```

```out
chamando com [2, 3]
devolveu 5
```

`...args` junta todos os argumentos em uma lista, e depois `f(...args)` os espalha de volta. Assim, o embrulho serve para funções com qualquer número de parâmetros.

## Decoradores

Embrulhar é tão útil que ganhou uma escrita própria. O `@nome` acima da função diz "passe esta função por aquela":

```velo
fn memorizar(f) {
  var respostas = {}
  return fn(...args) {
    let chave = str(args)
    if chave not in respostas { respostas[chave] = f(...args) }
    return respostas[chave]
  }
}

@memorizar
fn fib(n) = n < 2 ? n : fib(n - 1) + fib(n - 2)

print(fib(70))
```

```out
190392490709135
```

`fib` continua com o jeito ingênuo do capítulo 32, e ficou instantânea. A ideia de memorizar foi separada da ideia de Fibonacci, e serve para qualquer função pura.

Um decorador com opções é uma função que **devolve** um decorador:

```velo
fn repetir(vezes) = fn(f) = fn(...args) {
  for i in 1..=vezes {
    try { return f(...args) } catch e {
      print("tentativa {i} falhou: {e.message}")
      if i == vezes { throw e }
    }
  }
}

var n = 0
@repetir(3)
fn teimosa() {
  n += 1
  if n < 3 { throw Error("ainda não") }
  return "consegui"
}
print(teimosa())
```

```out
tentativa 1 falhou: ainda não
tentativa 2 falhou: ainda não
consegui
```

Use com moderação. Um decorador esconde comportamento, e quem lê a função pode se surpreender.

## Encadear com |>

Leia de dentro para fora: `maiusculas(sem_espacos(ler()))`. A primeira coisa que acontece é a última escrita. O operador `|>` põe na ordem em que as coisas acontecem:

```velo
use text
fn sem_acento(s) = text.remove_accents(s)
fn so_letras(s) = [c for c in s if c in "a"..="z" or c == " "].join("")
fn tracos(s) = s.words().join("-")

let endereco = "Pão de Queijo: a Receita!" |> (s => s.lower()) |> sem_acento |> so_letras |> tracos
print(endereco)
```

```out
pao-de-queijo-a-receita
```

### Compor

Também dá para juntar funções **antes** de ter o dado:

```velo
fn compor(...fs) = x => fs.reduce(fn(v, f) => f(v), x)

let preparar = compor(s => s.strip(), s => s.lower(), s => s.replace_all(" ", "_"))
print(["  Olá Mundo ", "BOM DIA"].map(preparar))
```

```out
["olá_mundo", "bom_dia"]
```

## Aplicação parcial

Fixe alguns argumentos agora e dê os outros depois:

```velo
fn com_taxa(taxa) = valor => (valor * (1 + taxa)).round(2)
let com_imposto = com_taxa(0.18)
let com_gorjeta = com_taxa(0.10)
print([100, 59.9].map(com_imposto), com_gorjeta(80))
```

```out
[118, 70.68] 88
```

## Geradores que conversam em linha

No capítulo 25 vimos geradores encadeados. Eles brilham com dados grandes, porque cada item passa pela linha inteira antes de o próximo ser lido:

```velo
fn* ler() { for l in ["10;ok", "xx;ok", "25;ok", "7;erro", "40;ok"] { print("  lendo", l); yield l } }
fn* separar(it) { for l in it { yield l.split(";") } }
fn* validos(it) { for [v, s] in it { if s == "ok" and v.is_digit() { yield int(v) } } }

for v in ler() |> separar |> validos {
  print("usando", v)
  if v > 20 { break }
}
```

```out
  lendo 10;ok
usando 10
  lendo xx;ok
  lendo 25;ok
usando 25
```

O valor 40 nunca foi lido. Com listas, tudo teria sido lido e separado antes de começar.

## Uma pequena linguagem de validação

Funções que devolvem funções permitem criar um vocabulário próprio. Repare como a última parte se lê quase como uma ficha:

```velo
fn obrigatorio(v) = (v ?? "") == "" ? "é obrigatório" : nil
fn minimo(n) = v => len(str(v)) < n ? "precisa de pelo menos {n} caracteres" : nil
fn entre(a, b) = v => v is int and v >= a and v <= b ? nil : "deve ficar entre {a} e {b}"

fn conferir(regras) = fn(dados) {
  var erros = {}
  for campo, testes in regras {
    for t in testes {
      let problema = t(dados[campo])
      if problema != nil { erros[campo] = problema; break }
    }
  }
  return erros
}

let conferir_cadastro = conferir({
  nome: [obrigatorio, minimo(3)],
  idade: [obrigatorio, entre(0, 130)],
})
print(conferir_cadastro({nome: "Jo", idade: 200}))
print(conferir_cadastro({nome: "Joana", idade: 34}))
```

```out
{nome: "precisa de pelo menos 3 caracteres", idade: "deve ficar entre 0 e 130"}
{}
```

## Exercícios

**1.** Escreva o decorador `contar`, que guarda quantas vezes cada função foi chamada em um mapa.

<details><summary>Ver resposta</summary>

```velo
var chamadas = {}
fn contar(nome) = fn(f) = fn(...args) {
  chamadas[nome] = (chamadas[nome] ?? 0) + 1
  return f(...args)
}
@contar("dobro")
fn dobro(x) = x * 2
@contar("ola")
fn ola() = "olá"
dobro(1); dobro(2); ola()
print(chamadas)
```

```out
{dobro: 2, ola: 1}
```

</details>

**2.** Escreva `uma_vez(f)`, que roda `f` só na primeira chamada e depois devolve sempre a mesma resposta.

<details><summary>Ver resposta</summary>

```velo
fn uma_vez(f) {
  var feita = false
  var resposta = nil
  return fn(...args) {
    if not feita { feita = true; resposta = f(...args) }
    return resposta
  }
}
let preparar = uma_vez(fn() { print("preparando..."); return 42 })
print(preparar(), preparar())
```

```out
preparando...
42 42
```

</details>

**3.** Escreva um gerador `janelas(xs, n)`, que entrega cada grupo de `n` itens vizinhos, e use-o para a média móvel de 3 dias.

<details><summary>Ver resposta</summary>

```velo
fn* janelas(xs, n) { for i in 0..=len(xs) - n { yield xs[i:i + n] } }
let chuva = [0, 12, 30, 6, 0, 0, 18]
print([j.avg().round(1) for j in janelas(chuva, 3)])
```

```out
[14, 16, 12, 2, 6]
```

</details>

## Resumo

- Um embrulho recebe uma função e devolve outra. `@` é uma escrita curta para isso.
- `|>` põe as etapas na ordem em que acontecem.
- Geradores encadeados processam um item por vez.
- Funções que devolvem funções criam vocabulários.
