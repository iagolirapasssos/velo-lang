# Números e contas

O computador nasceu para fazer contas. Neste capítulo você aprende a pedir contas a ele, e também a desconfiar de algumas respostas.

## Os operadores

```velo
print(7 + 2)    # soma
print(7 - 2)    # subtração
print(7 * 2)    # multiplicação
print(7 / 2)    # divisão
print(7 // 2)   # divisão inteira: quantas vezes cabe
print(7 % 2)    # resto da divisão inteira
print(7 ** 2)   # potência: 7 elevado a 2
```

```out
9
5
14
3.5
3
1
49
```

As quatro primeiras você conhece. As outras três são menos famosas e muito úteis.

`//` responde "quantas vezes cabe inteiro?" e `%` responde "quanto sobra?". Pense em distribuir 17 balas entre 5 crianças:

```velo
let balas = 17
let criancas = 5
print("Cada criança recebe", balas // criancas)
print("Sobram", balas % criancas)
```

```out
Cada criança recebe 3
Sobram 2
```

O resto aparece em todo lugar. Um número é par quando o resto por 2 é zero. O último algarismo de um número é o resto por 10. As horas do relógio são um resto por 24:

```velo
print(10 % 2, 11 % 2)
print(4738 % 10)
print("Daqui a 30 horas serão", (18 + 30) % 24, "horas")
```

```out
0 1
8
Daqui a 30 horas serão 0 horas
```

## A ordem das contas

Vale a regra da escola: primeiro potências, depois multiplicações e divisões, depois somas e subtrações. Parênteses furam a fila.

```velo
print(2 + 3 * 4)
print((2 + 3) * 4)
print(10 - 4 - 3)
print(2 ** 3 ** 2)
```

```out
14
20
3
512
```

Em operações do mesmo nível, a conta segue da esquerda para a direita. A exceção é a potência, que segue da direita para a esquerda: `2 ** 3 ** 2` é `2 ** 9`. Na dúvida, ponha parênteses. Eles não custam nada e ajudam quem lê.

## Exemplo: trocar segundos por horas

Quanto tempo são 10 mil segundos? Uma hora tem 3600 segundos, então usamos `//` para as horas e `%` para o que sobrou:

```velo
let total = 10_000
let horas = total // 3600
let resto = total % 3600
let minutos = resto // 60
let segundos = resto % 60
print(horas, "h", minutos, "min", segundos, "s")
```

```out
2 h 46 min 40 s
```

Esse par, dividir inteiro e pegar o resto, resolve também o troco em notas, a posição em uma tabela e a conversão entre bases numéricas.

## Funções para números

Algumas funções já vêm prontas:

```velo
print(abs(-8))            # sem o sinal
print(round(3.7))         # arredonda
print(round(3.14159, 2))  # com 2 casas
print(floor(3.7), ceil(3.2))  # para baixo, para cima
print(min(4, 9, 2), max(4, 9, 2))
print(sqrt(81))           # raiz quadrada
print(clamp(130, 0, 100)) # mantém entre 0 e 100
```

```out
8
4
3.14
3 4
2 9
9
100
```

Outras moram em **módulos**, que são caixas de ferramentas. Para abrir uma caixa, use `use` no começo do programa. O módulo `math` tem as ferramentas de matemática:

```velo
use math
print(math.pi)
print(math.hypot(3, 4))     # diagonal de um retângulo 3 por 4
print(math.gcd(24, 36))     # maior divisor comum
print(math.factorial(5))    # 1 * 2 * 3 * 4 * 5
print(math.is_prime(97))
```

```out
3.14159265358979
5
12
120
true
```

O ponto em `math.pi` se lê "o `pi` que está dentro de `math`".

## A surpresa das casas decimais

Rode este programa e se espante um pouco:

```velo
print(0.1 + 0.2 == 0.3)
print("{0.1 + 0.2:.20f}")
```

```out
false
0.30000000000000004441
```

O computador errou? Não exatamente. Ele guarda os números em base 2, e 0,1 em base 2 é uma dízima que nunca termina, como 1/3 na nossa base 10. Ele guarda a melhor aproximação que cabe, e as pequenas sobras aparecem na soma. Isso acontece em quase todas as linguagens.

Na prática, duas atitudes resolvem:

**Para comparar,** pergunte se os números são quase iguais:

```velo
use math
print(math.is_close(0.1 + 0.2, 0.3))
```

```out
true
```

**Para dinheiro,** conte centavos, que são inteiros. Inteiros são exatos:

```velo
let preco_em_centavos = 1990
let quantidade = 3
let total = preco_em_centavos * quantidade
print("R$ {total / 100:.2f}")
```

```out
R$ 59.70
```

A parte `:.2f` dentro das chaves pede duas casas decimais. O próximo capítulo explica essa forma de montar textos.

## Números grandes

Inteiros comuns são exatos até pouco mais de 9 quatrilhões (9007199254740991). Para passar disso sem perder nenhum algarismo, use `bigint`:

```velo
print(2 ** 100)
print(bigint(2) ** bigint(100))
```

```out
1.2676506002282294e+30
1267650600228229401496703205376
```

O primeiro resultado é aproximado e aparece em **notação científica**: `1.26e+30` quer dizer 1,26 vezes 10 elevado a 30. O segundo tem todos os algarismos.

## Números ao acaso

Jogos e simulações precisam de sorte. O módulo `random` cuida disso:

```velo live
use random
print("Dado:", random.int(1, 6))
print("Moeda:", random.choice(["cara", "coroa"]))
print("Loteria:", random.sample(list(1..=60), 6))
```

Rode algumas vezes: cada vez sai um resultado. Quando você precisar repetir a mesma sorte, para testar um programa, dê uma **semente**:

```velo
use random
random.seed(42)
print(random.int(1, 6), random.int(1, 6), random.int(1, 6))
```

```out
4 3 6
```

Com a mesma semente, a sequência é sempre a mesma. No fundo, o computador não sorteia: ele faz contas embaralhadas a partir de um número inicial.

## Exercícios

**1.** Uma pizza tem 8 fatias. São 5 pessoas e 3 pizzas. Quantas fatias cada um come e quantas sobram?

<details><summary>Ver resposta</summary>

```velo
let fatias = 3 * 8
print("Cada um:", fatias // 5, "Sobram:", fatias % 5)
```

```out
Cada um: 4 Sobram: 4
```

</details>

**2.** Converta 86 graus Fahrenheit para Celsius. A fórmula é (F - 32) × 5 / 9.

<details><summary>Ver resposta</summary>

```velo
let f = 86
let c = (f - 32) * 5 / 9
print("{f} °F são {c} °C")
```

```out
86 °F são 30 °C
```

Sem os parênteses, o programa faria 32 × 5 / 9 primeiro e a resposta sairia errada.

</details>

**3.** Dado o número 4738, mostre cada algarismo separado, usando só `//` e `%`.

<details><summary>Ver resposta</summary>

```velo
let n = 4738
print(n // 1000, n // 100 % 10, n // 10 % 10, n % 10)
```

```out
4 7 3 8
```

</details>

**4.** Um caixa eletrônico tem notas de 100, 50, 20 e 10. Quantas notas de cada entregar para 280 reais, usando o menor número de notas?

<details><summary>Ver resposta</summary>

```velo
var valor = 280
print("100:", valor // 100)
valor %= 100
print("50:", valor // 50)
valor %= 50
print("20:", valor // 20)
valor %= 20
print("10:", valor // 10)
```

```out
100: 2
50: 1
20: 1
10: 1
```

</details>

## Resumo

- `//` diz quantas vezes cabe. `%` diz quanto sobra.
- Parênteses decidem a ordem.
- Casas decimais são aproximadas: compare com `math.is_close` e guarde dinheiro em centavos.
- Módulos se abrem com `use`.
