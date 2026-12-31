# Trabalhar com outras linguagens

Nenhuma linguagem vive sozinha. O mundo tem décadas de código pronto em JavaScript, Python e C++, e a VelloScript conversa com os três. Este capítulo mostra como e, de quebra, por que existem tantas linguagens.

## Por que tantas?

Cada linguagem é uma opinião sobre o que importa:

| Linguagem | Boa em | O preço |
|---|---|---|
| C, C++ | velocidade, controle da memória | fácil errar feio |
| Python | ciência, clareza, bibliotecas | mais lenta em laços |
| JavaScript | páginas, está em todo lugar | muitas armadilhas históricas |
| Java, C# | sistemas grandes, times grandes | cerimônia |
| Rust | velocidade com segurança | aprendizado íngreme |
| SQL | perguntar a bancos de dados | só faz isso |

As ideias deste livro (variáveis, laços, funções, classes, custo, testes) existem em quase todas. Quem aprende bem a primeira aprende a segunda em semanas.

O mesmo programa em três:

```python
def media(xs):
    return sum(xs) / len(xs) if xs else 0
print(media([7, 8, 9]))
```

```js
const media = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
console.log(media([7, 8, 9]));
```

```velo
fn media(xs) = xs ? sum(xs) / len(xs) : 0
print(media([7, 8, 9]))
```

```out
8
```

## JavaScript

A VelloScript vira JavaScript, então tudo dele já está à mão, sem cerimônia:

```velo
print(JSON.stringify({a: [1, 2]}))
print(Math.hypot(3, 4))
print(Intl.NumberFormat("pt-BR", {style: "currency", currency: "BRL"}).format(1234.5).replace("\u00a0", " "))
```

```out
{"a":[1,2]}
5
R$ 1.234,50
```

Um trecho de JavaScript dentro do programa:

```velo
let dobro = extern js { (x) => x * 2 }
print(dobro(21))
let soma = extern js { [1, 2, 3].reduce((a, b) => a + b, 0) }
print(soma)
```

```out
42
6
```

Para usar um pacote do npm, instale-o e importe:

```velo static
use js "lodash" as _
print(_.chunk([1, 2, 3, 4, 5], 2))
```

## Python

Com o Python instalado, os valores vão e voltam:

```velo static
let dados = [3, 1, 4, 1, 5, 9, 2, 6]

let r = extern py(dados) {
  import statistics
  result = {"media": statistics.mean(dados), "desvio": round(statistics.stdev(dados), 3)}
}
print(r)

use py "math" as pymath
print(pymath.factorial(10))
```

Os nomes entre parênteses entram, e `result` sai. É a ponte para bibliotecas de ciência e de inteligência artificial que só existem lá.

## C++

Para o pedaço em que cada nanossegundo conta:

```velo static
let limite = 5_000_000
extern cpp(limite) {
  vector<bool> crivo(limite + 1, true);
  long long total = 0;
  for (long long i = 2; i <= limite; i++) {
    if (!crivo[i]) continue;
    total++;
    for (long long j = i * i; j <= limite; j += i) crivo[j] = false;
  }
  cout << total << " primos" << endl;
}
```

É preciso ter um compilador, como `g++`. O programa compila na primeira vez e guarda o resultado para as próximas.

## Trazer código que já existe

`velo convert` traduz arquivos JavaScript para VelloScript:

```sh
velo convert antigo.js -o novo.velo
```

O resultado funciona, mas foi escrito por um tradutor. Leia, teste e melhore.

E há as traduções que você faz à mão, por ser didático. Eis um programa em C de 1978, em espírito, e a versão atual:

```c
int i, s = 0;
for (i = 0; i < n; i++)
    if (v[i] > 0)
        s = s + v[i];
```

```velo
let v = [3, -1, 4, -1, 5]
print(sum([x for x in v if x > 0]))
```

```out
12
```

## Quando atravessar a ponte

Cada linguagem a mais é uma coisa a mais para instalar, aprender e manter. Atravesse quando:

- a biblioteca de que você precisa só existe do outro lado;
- você mediu, e um pedaço pequeno precisa ser muito mais rápido;
- já há um programa pronto e testado, e reescrever seria arriscado.

E mantenha a travessia **em um lugar só**: um módulo com funções comuns, que esconde o que há por baixo. Se um dia a peça mudar, só ele muda.

## Exercícios

**1.** Leia o programa em Python abaixo e escreva-o em VelloScript.

```python
texto = "o rato roeu a roupa do rei"
contagem = {}
for palavra in texto.split():
    letra = palavra[0]
    contagem[letra] = contagem.get(letra, 0) + 1
print(contagem)
```

<details><summary>Ver resposta</summary>

```velo
let texto = "o rato roeu a roupa do rei"
var contagem = {}
for palavra in texto.words() { contagem[palavra[0]] = (contagem[palavra[0]] ?? 0) + 1 }
print(contagem)
```

```out
{o: 1, r: 4, a: 1, d: 1}
```

</details>

**2.** Use o `Intl.DateTimeFormat` do JavaScript para mostrar uma data por extenso em japonês.

<details><summary>Ver resposta</summary>

```velo
print(Intl.DateTimeFormat("ja-JP", {dateStyle: "long", timeZone: "UTC"}).format(Date(Date.UTC(2027, 0, 15))))
```

```out
2027年1月15日
```

</details>

## Resumo

- Linguagens são opiniões. As ideias se repetem.
- JavaScript está sempre à mão. Python e C++ entram com `extern`.
- Atravesse a ponte por um bom motivo, e em um lugar só.
