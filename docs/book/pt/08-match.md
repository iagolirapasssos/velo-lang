# Escolher com match

Quando um mesmo valor tem muitas possibilidades, uma escada de `else if` fica repetitiva. Para isso existe o `match`, que compara um valor com vários **padrões**.

## O básico

```velo in="3"
let dia = int(input("Dia da semana (1 a 7): "))
match dia {
  1 => print("Domingo")
  2 => print("Segunda")
  3 => print("Terça")
  4 => print("Quarta")
  5 => print("Quinta")
  6 => print("Sexta")
  7 => print("Sábado")
  _ => print("Esse dia não existe")
}
```

```out
Dia da semana (1 a 7): 3
Terça
```

O programa olha de cima para baixo e usa a primeira linha que combina. O `_` combina com qualquer coisa: é o "senão" do `match`, e por isso vem por último.

## Várias opções na mesma linha

A barra `|` quer dizer "ou". E um intervalo como `1..=5` combina com todos os números de 1 a 5:

```velo
let mes = 7
let estacao = match mes {
  12 | 1 | 2 => "verão"
  3..=5 => "outono"
  6..=8 => "inverno"
  9..=11 => "primavera"
  _ => "mês inválido"
}
print("No hemisfério sul, o mês {mes} é {estacao}")
```

```out
No hemisfério sul, o mês 7 é inverno
```

(As estações mudam perto do dia 21, então isso é uma aproximação.)

Repare que o `match` **devolveu** um valor, guardado em `estacao`. Ele serve dos dois jeitos: para fazer algo ou para escolher um valor.

Sobre intervalos: `3..=5` inclui o 5, e `3..5` não inclui. O sinal de igual lembra que o último entra.

## Condições

Coloque um `if` depois do padrão para exigir algo mais. O nome no lugar do padrão guarda o valor:

```velo
for idade in [-3, 8, 15, 40, 70] {
  let grupo = match idade {
    n if n < 0 => "idade inválida"
    n if n < 12 => "criança"
    n if n < 18 => "adolescente"
    n if n < 60 => "adulto"
    _ => "pessoa idosa"
  }
  print(idade, grupo)
}
```

```out
-3 idade inválida
8 criança
15 adolescente
40 adulto
70 pessoa idosa
```

## Pelo tipo

O padrão também pode ser um tipo. É útil quando um valor pode ser várias coisas:

```velo
for valor in [42, "olá", 2.5, true, nil] {
  let descricao = match valor {
    nil => "nada"
    bool b => "sim ou não: {b}"
    int n => "o inteiro {n}"
    float f => "o decimal {f}"
    str s => "um texto de {s.len()} letras"
    _ => "outra coisa"
  }
  print(descricao)
}
```

```out
o inteiro 42
um texto de 3 letras
o decimal 2.5
sim ou não: true
nada
```

## Quando usar cada um

- **`if`** quando a pergunta é de sim ou não, ou quando cada caminho testa uma coisa diferente.
- **`match`** quando você olha para **um** valor e há várias formas que ele pode ter.

O `match` sabe fazer mais: olhar dentro de listas, mapas e objetos. Quando esses assuntos chegarem, voltaremos a ele.

## Projeto: calculadora

```velo in="12|/|5"
let a = float(input("Primeiro número: "))
let operacao = input("Operação (+ - * /): ")
let b = float(input("Segundo número: "))

let resultado = match operacao {
  "+" => a + b
  "-" => a - b
  "*" | "x" => a * b
  "/" if b == 0 => nil
  "/" => a / b
  _ => nil
}

if resultado == nil { print("Não consigo fazer essa conta") }
else { print("{a} {operacao} {b} = {resultado}") }
```

```out
Primeiro número: 12
Operação (+ - * /): /
Segundo número: 5
12 / 5 = 2.4
```

Duas coisas para notar. A divisão tem duas linhas: a primeira, com a condição `b == 0`, impede a divisão por zero. E `nil` funciona como sinal de "não deu", que o `if` do final trata de uma vez só.

## Exercícios

**1.** Peça uma letra e diga se é vogal, consoante ou outra coisa.

<details><summary>Ver resposta</summary>

```velo in="E"
let letra = input("Uma letra: ").lower()
match letra {
  "a" | "e" | "i" | "o" | "u" => print("Vogal")
  "a"..="z" => print("Consoante")
  _ => print("Não é uma letra sem acento")
}
```

```out
Uma letra: E
Vogal
```

Intervalos de letras também funcionam. As vogais vêm primeiro, porque o intervalo combinaria com elas também.

</details>

**2.** Pedra, papel e tesoura: dadas duas jogadas, diga quem ganhou.

<details><summary>Ver resposta</summary>

```velo in="pedra|tesoura"
let ana = input("Ana: ")
let bia = input("Bia: ")
let vence = match ana {
  "pedra" => "tesoura"
  "papel" => "pedra"
  "tesoura" => "papel"
  _ => nil
}
if ana == bia { print("Empate") }
else if vence == bia { print("Ana ganhou") }
else { print("Bia ganhou") }
```

```out
Ana: pedra
Bia: tesoura
Ana ganhou
```

Em vez de escrever as nove combinações, guardamos o que cada jogada vence. Pensar um pouco antes encurta o programa.

</details>

**3.** Mostre quantos dias tem um mês, dado o número dele e se o ano é bissexto.

<details><summary>Ver resposta</summary>

```velo
let mes = 2
let bissexto = true
let dias = match mes {
  2 => bissexto ? 29 : 28
  4 | 6 | 9 | 11 => 30
  1..=12 => 31
  _ => nil
}
print(dias)
```

```out
29
```

</details>

## Resumo

- `match` compara um valor com padrões e usa o primeiro que serve.
- `|` junta opções, `..=` cobre um intervalo, `_` pega o resto.
- Um padrão pode ter uma condição com `if`, e pode ser um tipo.
