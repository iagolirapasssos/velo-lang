# Escopo e funções como valores

Onde uma variável existe? E o que acontece quando uma função vira, ela mesma, um valor? As duas perguntas parecem técnicas, mas abrem as portas para um jeito muito mais poderoso de programar.

## Escopo: onde um nome vale

Uma variável criada dentro de um bloco só existe ali dentro:

```velo fail
fn calcular() {
  let segredo = 42
  return segredo
}
print(calcular())
print(segredo)
```

```out
error: 'segredo' não foi definido
  --> main.velo:6:7
   5 | print(calcular())
   6 | print(segredo)
     |       ^
   7 |
```

De dentro para fora não se vê, mas de dentro se vê o que está em volta:

```velo
let TAXA = 0.05

fn com_taxa(valor) = valor * (1 + TAXA)

print(com_taxa(200))
```

```out
210
```

Pense em janelas espelhadas: quem está na sala vê a rua, e quem está na rua não vê a sala. Isso é bom. Dois trechos podem usar o mesmo nome `i` ou `total` sem brigar, porque cada um vive no seu canto.

Se você criar dentro da função um nome que já existe fora, o de dentro **esconde** o de fora:

```velo
let cor = "azul"
fn mostrar() {
  let cor = "verde"
  print("dentro:", cor)
}
mostrar()
print("fora:", cor)
```

```out
dentro: verde
fora: azul
```

## O perigo de mudar o que está fora

Uma função **pode** mudar uma variável `var` de fora:

```velo
var total = 0
fn somar(valor) { total += valor }
somar(10)
somar(5)
print(total)
```

```out
15
```

Funciona, mas use com cautela. Se dez funções mudam `total`, e um dia ele aparece errado, qual foi? Funções que só dependem dos parâmetros e só devolvem um resultado se chamam **funções puras**. Elas são as mais fáceis de entender e de testar: com a mesma entrada, dão sempre a mesma saída.

## Uma função é um valor

Em VelloScript, uma função pode ser guardada em uma variável e entregue a outra função:

```velo
fn dobro(n) = n * 2
fn quadrado(n) = n * n

let operacao = quadrado        # sem parênteses: a própria função
print(operacao(5))

fn aplicar_duas_vezes(f, valor) = f(f(valor))
print(aplicar_duas_vezes(dobro, 3))
print(aplicar_duas_vezes(quadrado, 3))
```

```out
25
12
81
```

`quadrado` é a receita. `quadrado(5)` é o bolo pronto. A diferença são os parênteses.

## Funções sem nome

Para funções pequenas, usadas uma vez só, existe a forma `parametro => resultado`:

```velo
fn aplicar_duas_vezes(f, valor) = f(f(valor))

print(aplicar_duas_vezes(n => n + 10, 1))
print(aplicar_duas_vezes(t => t + "!", "Oi"))

let media = (a, b) => (a + b) / 2
print(media(7, 10))
```

```out
21
Oi!!
8.5
```

Leia `n => n + 10` como "n vira n mais 10".

Para que serve? Para dizer a uma função pronta **como** fazer algo. `sorted` põe uma lista em ordem. Mas em ordem de quê? Você diz:

```velo
let palavras = ["pera", "uva", "abacaxi", "figo"]
print(sorted(palavras))
print(sorted(palavras, key: p => p.len()))
print(sorted(palavras, key: p => p.len(), reverse: true))
print(max(palavras, key: p => p.len()))
```

```out
["abacaxi", "figo", "pera", "uva"]
["uva", "pera", "figo", "abacaxi"]
["abacaxi", "figo", "pera", "uva"]
abacaxi
```

## Closures: funções que lembram

Uma função criada dentro de outra continua enxergando as variáveis de onde nasceu, mesmo depois que a de fora terminou:

```velo
fn criar_contador() {
  var n = 0
  return fn() {
    n += 1
    return n
  }
}

let porta_a = criar_contador()
let porta_b = criar_contador()
print(porta_a(), porta_a(), porta_a())
print(porta_b())
```

```out
1 2 3
1
```

Cada contador carrega o seu próprio `n`, como uma mochila que ninguém mais abre. Essa combinação de função mais mochila se chama **closure**.

Com closures, funções fabricam funções:

```velo
fn multiplicador(vezes) = n => n * vezes

let dobro = multiplicador(2)
let triplo = multiplicador(3)
print(dobro(10), triplo(10))
```

```out
20 30
```

## Emendar funções

Quando o resultado de uma função alimenta a próxima, a leitura fica de trás para a frente: `c(b(a(x)))`. O operador `|>` põe na ordem natural:

```velo
use text

fn sem_espacos_duplos(s) = s.words().join(" ")
fn com_ponto(s) = s.ends_with(".") ? s : s + "."

let frase = "   eu   gosto de    PROGRAMAR  "
let arrumada = frase |> text.lower |> sem_espacos_duplos |> text.capitalize |> com_ponto
print(arrumada)
```

```out
Eu gosto de programar.
```

Leia `|>` como "e então passa por". O valor atravessa as funções como uma peça na linha de montagem.

## Um cardápio de operações

Funções como valores podem substituir uma longa escada de `if`. Aqui um mapa liga cada símbolo à sua função:

```velo
let operacoes = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "x": (a, b) => a * b,
  "/": (a, b) => b == 0 ? nil : a / b,
}

fn calcular(a, simbolo, b) {
  let f = operacoes[simbolo]
  if f == nil { return "não conheço {simbolo}" }
  return f(a, b) ?? "não dá para dividir por zero"
}

print(calcular(6, "x", 7))
print(calcular(6, "/", 0))
print(calcular(6, "?", 7))
```

```out
42
não dá para dividir por zero
não conheço ?
```

Para acrescentar uma operação basta uma linha no mapa, sem mexer em `calcular`. Mapas são assunto do capítulo 17.

## Exercícios

**1.** Escreva `repetir(vezes, f)`, que chama `f(i)` com `i` de 0 até `vezes - 1`.

<details><summary>Ver resposta</summary>

```velo
fn repetir(vezes, f) {
  for i in 0..vezes { f(i) }
}
repetir(3, i => print("Volta", i))
```

```out
Volta 0
Volta 1
Volta 2
```

</details>

**2.** Escreva `cofre(senha, segredo)`, que devolve uma função. Essa função recebe uma tentativa e devolve o segredo só se a senha estiver certa. Depois de três erros, ela para de responder.

<details><summary>Ver resposta</summary>

```velo
fn cofre(senha, segredo) {
  var erros = 0
  return fn(tentativa) {
    if erros >= 3 { return "cofre bloqueado" }
    if tentativa == senha { return segredo }
    erros += 1
    return "senha errada ({erros} de 3)"
  }
}
let abrir = cofre("1234", "o mapa do tesouro")
print(abrir("0000"))
print(abrir("1234"))
print(abrir("1111"))
print(abrir("2222"))
print(abrir("1234"))
```

```out
senha errada (1 de 3)
o mapa do tesouro
senha errada (2 de 3)
senha errada (3 de 3)
cofre bloqueado
```

De fora, não há como ler `segredo` nem zerar `erros`. A closure protege os dois.

</details>

**3.** Escreva `compor(f, g)`, que devolve uma função que aplica `f` e depois `g`.

<details><summary>Ver resposta</summary>

```velo
fn compor(f, g) = x => g(f(x))
let gritar = compor(s => s.upper(), s => s + "!!!")
print(gritar("gol"))
```

```out
GOL!!!
```

</details>

## Resumo

- Um nome vale no bloco em que nasceu e nos blocos dentro dele.
- Funções puras dependem só dos parâmetros e são as mais confiáveis.
- Funções são valores: podem ser guardadas, passadas e devolvidas.
- Uma closure lembra das variáveis de onde nasceu.
