# O que é programar

Programar é escrever instruções para que um computador faça algo por você. Só isso. O resto deste livro ensina a escrever boas instruções, primeiro bem pequenas, depois programas inteiros: jogos, análises de dados, páginas, aplicativos e até uma pequena linguagem de programação.

Você não precisa saber nada antes de começar. Também não precisa ser bom em matemática: quem soma, subtrai e tem paciência já tem o necessário. O que faltar aparece no caminho, na hora em que for útil.

## Um computador faz só três coisas

Por dentro, um computador guarda números, faz contas com eles e compara um com o outro. Ele faz isso bilhões de vezes por segundo e nunca se cansa, mas não entende nada do que está fazendo. Uma foto, uma música e uma mensagem são, para ele, longas filas de números.

A inteligência está em quem escreve as instruções. Quando um jogo parece esperto, é porque alguém pensou em cada situação e escreveu o que fazer em cada uma.

## Algoritmo: a receita

Um **algoritmo** é uma sequência de passos que resolve um problema. Uma receita de bolo é um algoritmo. O caminho da sua casa até a escola também.

Veja um algoritmo para achar o maior número de uma lista escrita no papel:

1. Olhe o primeiro número e guarde-o na memória como "o maior até agora".
2. Olhe o próximo número.
3. Se ele for maior que o guardado, guarde-o no lugar do anterior.
4. Se ainda houver números, volte ao passo 2.
5. Acabou: o número guardado é o maior.

Repare em três coisas. Cada passo é simples. A ordem importa. E os passos funcionam para qualquer lista, não só para uma. Um bom algoritmo tem essas três qualidades.

Agora veja a mesma receita em VelloScript. Não se preocupe em entender cada sinal: leia como quem lê uma placa em outra língua e tente reconhecer os passos. Depois aperte **Executar**.

```velo
let numeros = [12, 45, 7, 89, 23]
var maior = numeros[0]

for numero in numeros {
  if numero > maior {
    maior = numero
  }
}

print("O maior é", maior)
```

```out
O maior é 89
```

Você acabou de rodar o seu primeiro programa. Na janela que abriu, troque os números da primeira linha por outros e rode de novo. Mexer no código é a melhor forma de aprender, e nada que você faça ali estraga o livro.

## Uma história bem curta

Saber de onde as coisas vieram ajuda a entender por que elas são como são.

**Antes das máquinas.** A palavra algoritmo vem do nome de Al-Khwarizmi, um matemático que viveu em Bagdá no século 9 e escreveu sobre como fazer contas passo a passo.

**1843.** Ada Lovelace publicou notas sobre a Máquina Analítica, um computador mecânico que Charles Babbage projetou e que nunca foi terminado. Nas notas havia uma sequência de passos para a máquina calcular os números de Bernoulli. Muita gente a considera o primeiro programa publicado.

**1936.** Alan Turing descreveu, no papel, uma máquina imaginária capaz de executar qualquer algoritmo. Os computadores de hoje, do relógio ao servidor, seguem essa mesma ideia.

**Anos 1940.** Surgiram os primeiros computadores eletrônicos, que ocupavam salas inteiras. Programar era ligar cabos ou escrever números, um para cada instrução.

**1952.** Grace Hopper fez um programa que traduzia instruções escritas de um jeito mais humano para os números da máquina. Essa família de programas recebeu o nome de **compilador**.

**1957 em diante.** Vieram as linguagens de programação: Fortran, para cálculos, depois COBOL, C, Python, JavaScript e centenas de outras. Cada geração deixou as pessoas mais longe dos cabos e mais perto das ideias.

A VelloScript, que você vai usar aqui, faz parte dessa história. Ela é uma linguagem compilada, com regras simples para quem começa e recursos modernos para quem avança.

## O que acontece quando você roda um programa

O texto que você escreve se chama **código-fonte**. O computador não entende esse texto direto. Por isso existe um caminho:

1. Você escreve o código.
2. O **compilador** da VelloScript lê tudo e procura enganos. Se achar um, mostra a linha e explica.
3. Se estiver tudo certo, ele traduz o código para uma forma que a máquina consegue executar.
4. O programa roda e mostra o resultado.

Isso leva alguns milésimos de segundo. Veja o passo 2 em ação: neste programa falta uma letra no nome da variável.

```velo fail
let mensagem = "Bom dia"
print(mensagm)
```

```out
error: 'mensagm' não foi definido (você quis dizer 'mensagem'?)
  --> main.velo:2:7
   1 | let mensagem = "Bom dia"
   2 | print(mensagm)
     |       ^
   3 |
```

O compilador não só recusou como sugeriu o conserto. Mensagens de erro são ajuda, e não bronca. Quem programa todos os dias vê dezenas delas. O segredo é ler com calma: **o que** aconteceu, **em que linha** e **o que** ele sugere.

## Como estudar com este livro

Os capítulos seguem uma ordem. Cada um usa só o que os anteriores ensinaram, então vale a pena não pular. O caminho é este:

- **Partes 1 a 3:** valores, decisões, repetições, funções e coleções. Com elas você já resolve muitos problemas.
- **Partes 4 e 5:** objetos, organização de programas, algoritmos e estruturas de dados.
- **Partes 6 e 7:** arquivos, internet, dados, telas e jogos.
- **Parte 8:** assuntos avançados, como desempenho, paralelismo, inteligência artificial e criação de linguagens.

Três conselhos de quem já ensinou muita gente:

- **Digite os programas.** Copiar e colar é rápido, mas os dedos ensinam a cabeça.
- **Mude alguma coisa em cada exemplo.** Pergunte "e se?" e teste a resposta.
- **Tente os exercícios antes de abrir a resposta.** Errar e consertar é a parte em que se aprende.

## Exercícios

**1.** Escreva no papel, em português, o algoritmo para trocar uma lâmpada queimada. Depois peça para alguém seguir exatamente o que está escrito, sem adivinhar nada. O que faltou?

**2.** Escreva um algoritmo para achar o **menor** número de uma lista. Compare com o do maior: quantas palavras mudaram?

**3.** Mude o programa do começo do capítulo para mostrar o menor número.

<details><summary>Ver resposta do 3</summary>

```velo
let numeros = [12, 45, 7, 89, 23]
var menor = numeros[0]

for numero in numeros {
  if numero < menor {
    menor = numero
  }
}

print("O menor é", menor)
```

```out
O menor é 7
```

Só a comparação precisava mudar, de `>` para `<`. Trocar também o nome da variável deixa o programa honesto: `maior` guardando o menor número confundiria quem lesse.

</details>

## Resumo

- Programar é escrever instruções precisas.
- Um algoritmo é uma sequência de passos simples, em ordem, que resolve um tipo de problema.
- O compilador traduz o seu código e avisa dos enganos antes de o programa rodar.
