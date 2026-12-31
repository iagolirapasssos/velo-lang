# Seguir em frente

Você começou mostrando "Olá, mundo" e terminou criando uma linguagem. No meio, contou, repetiu, ordenou, desenhou, testou e ensinou um programa a aprender. Este último capítulo é sobre o que não cabe em nenhum dos outros: o ofício.

## Código é para gente

O computador aceita qualquer coisa que esteja certa. As pessoas, não. E a pessoa que mais vai ler o seu código é você, daqui a seis meses, sem lembrar de nada.

Compare:

```velo
fn p(l) { var r = 0; for i in l { if i[1] > 0 { r += i[0] * i[1] } }; return r }
print(p([[10, 2], [5, 0], [3, 4]]))
```

```out
32
```

```velo
# itens com quantidade zero foram removidos do carrinho pelo cliente
fn total_do_carrinho(itens) = itens.filter(([_preco, quantidade]) => quantidade > 0).map(([preco, quantidade]) => preco * quantidade).sum()
print(total_do_carrinho([[10, 2], [5, 0], [3, 4]]))
```

```out
32
```

- **Nomes** dizem o que a coisa é. Se é difícil dar um nome, talvez ela faça coisas demais.
- **Funções** fazem uma coisa só.
- **Comentários** explicam o **porquê**. O código já diz o quê.
- **Apague** o que não se usa. O histórico guarda.
- **Siga o estilo** do lugar onde está, mesmo que prefira outro.

## Git: a máquina do tempo

`trabalho_final_v2_agora_vai.velo`. Todo mundo já fez isso. O **git** guarda cada versão do projeto, com data, autor e motivo:

```sh
git init                          # começar a acompanhar a pasta
git add .                         # escolher o que entra
git commit -m "Soma os gastos por categoria"
git log --oneline                 # a história
git diff                          # o que mudei desde a última versão?
```

E permite experimentar sem medo:

```sh
git switch -c ideia-maluca        # um ramo, para tentar
git switch main                   # voltar: a versão boa está intacta
git merge ideia-maluca            # deu certo? junte
```

Grave **pouco e sempre**, com mensagens que completem a frase "esta mudança...". Com um serviço como o GitHub, a cópia fica também fora do seu computador, e outras pessoas podem propor melhorias.

## Ler código dos outros

Escritores leem. Músicos ouvem. Programadores, estranhamente, leem pouco. Abra um projeto de que você gosta e procure onde começa, siga um caminho só, mude algo e veja o que quebra. A própria VelloScript é aberta, e muitas das bibliotecas dela [são escritas em VelloScript](https://github.com/iagolirapasssos/velo-lang/tree/main/libs).

## Trabalhar com assistentes de IA

Eles escrevem código depressa, e isso não diminui o valor do que você aprendeu. Aumenta. Alguém precisa saber **o que pedir**, perceber quando a resposta está errada e entender o que vai para o ar com o seu nome.

- Peça explicações, e não só respostas. "Por que isto é O(n²)?" ensina mais que "deixe rápido".
- Leia cada linha antes de aceitar. Se não entendeu, ainda não é seu.
- Rode os testes. Um texto confiante não é uma prova.
- Enquanto aprende, tente **antes** de perguntar. O esforço é o que fixa.

## Travar faz parte

Todo programador, com qualquer experiência, passa boa parte do dia sem saber por que algo não funciona. A diferença está no que faz com isso:

1. Leia a mensagem. De novo, devagar.
2. Diga em voz alta o que o programa **deveria** fazer, linha por linha. Muita gente explica a um pato de borracha. Funciona.
3. Divida ao meio: até onde está certo?
4. Saia. Tome água, caminhe. É espantoso quantos defeitos se resolvem longe da tela.
5. Peça ajuda, contando o que tentou.

## O que fazer agora

Escolha **um** projeto que importe para você. Não o mais impressionante: o que você usaria. Um controle para o seu time, um site para a loja da família, um jogo para o seu irmão. Projetos com dono de verdade ensinam o que nenhum livro ensina.

Algumas direções, se quiser ir fundo em uma:

| Se gostou de | Continue por |
|---|---|
| algoritmos (Parte 5) | olimpíadas e desafios de programação |
| dados (Parte 6) | estatística, bancos de dados, visualização |
| telas e jogos (Parte 7) | design, física, [3D](../3d.html), sons |
| o capô (Parte 8) | sistemas operacionais, redes, compiladores |
| máquinas | robótica e eletrônica, com a biblioteca `robotics` |
| ciência | as bibliotecas de [física, química e biologia](../velo-libs.html) |

E ensine. Explicar um laço a alguém que nunca viu um é a melhor prova de que você entendeu laços.

## Um último programa

```velo
let caminho = ["variáveis", "decisões", "laços", "funções", "estruturas", "algoritmos", "telas", "segurança", "linguagens"]
for i, passo in caminho { print("  " * i + "└ " + passo) }
print("\nE agora, o que você vai criar?")
```

```out
└ variáveis
  └ decisões
    └ laços
      └ funções
        └ estruturas
          └ algoritmos
            └ telas
              └ segurança
                └ linguagens

E agora, o que você vai criar?
```

Foi um prazer caminhar com você. Bons programas.
