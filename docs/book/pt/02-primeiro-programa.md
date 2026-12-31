# O primeiro programa

É tradição que o primeiro programa em uma linguagem nova mostre uma saudação. Vamos respeitar a tradição e, no caminho, preparar o seu computador.

## Olá, mundo

```velo
print("Olá, mundo!")
```

```out
Olá, mundo!
```

Uma linha, e já há muito o que ver:

- `print` é uma **função**: um comando pronto que faz um trabalho. O trabalho desta é mostrar algo na tela.
- Os parênteses `( )` cercam o que entregamos à função. Isso se chama **argumento**.
- As aspas `" "` dizem que aquilo é um **texto**, para ser mostrado como está, e não uma instrução.

Sem as aspas, a VelloScript procuraria algo chamado `Olá` e não acharia:

```velo fail
print(Olá)
```

```out
error: 'Olá' não foi definido (você quis dizer 'all'?)
  --> main.velo:1:7
   1 | print(Olá)
     |       ^
   2 |
```

## Várias instruções

Um programa roda de cima para baixo, uma linha por vez:

```velo
print("Primeira linha")
print("Segunda linha")
print("Terceira linha")
```

```out
Primeira linha
Segunda linha
Terceira linha
```

Troque a ordem das linhas e a saída troca junto. Parece óbvio agora, mas metade dos defeitos de um programa vem de fazer a coisa certa na hora errada.

Uma chamada de `print` pode receber vários valores, separados por vírgula. Ela os mostra com um espaço no meio:

```velo
print("Eu tenho", 12, "anos")
print("Dois mais dois dá", 2 + 2)
```

```out
Eu tenho 12 anos
Dois mais dois dá 4
```

Repare que `12` e `2 + 2` estão sem aspas: são números, e o computador faz a conta antes de mostrar. Com aspas, `"2 + 2"` seria só um texto:

```velo
print(2 + 2)
print("2 + 2")
```

```out
4
2 + 2
```

## Comentários

Tudo o que vem depois de `#` é ignorado pelo compilador. Serve para deixar recados a quem lê o código, inclusive você daqui a um mês.

```velo
# Este programa mostra um cartão simples
print("+------------------+")
print("|  Feliz aniversário |")   # a borda ficou torta de propósito
print("+------------------+")

#[ Um comentário também pode
   ocupar várias linhas. ]#
```

```out
+------------------+
|  Feliz aniversário |
+------------------+
```

Bons comentários explicam **por que** algo foi feito. O que o código faz, o próprio código já diz.

## Onde escrever os seus programas

Você pode ler o livro inteiro usando só o botão **Executar**. Mas em algum momento vai querer guardar os seus programas. Há três jeitos:

**No navegador, sem instalar nada.** Abra o [VelloScript Studio](../../../studio/index.html), um editor feito para a linguagem, com cores, sugestões e botão de rodar.

**No computador, com o executável.** Na [página inicial](../../../index.html#install) há um comando para Windows, Linux e Mac que baixa e instala tudo.

**No computador, com o Node.js.** Se você já usa Node.js, digite no terminal:

```sh
npm install -g velo-lang
```

Depois de instalar, crie um arquivo de texto chamado `ola.velo` com a linha do `print`, abra o terminal na mesma pasta e digite:

```sh
velo run ola.velo
```

### O que é o terminal

O **terminal** é uma janela em que você conversa com o computador por escrito: digita um comando, aperta Enter e lê a resposta. No Windows, procure por "PowerShell" ou "Terminal". No Mac e no Linux, por "Terminal".

Três comandos bastam para começar:

| Comando | O que faz |
|---|---|
| `cd nome-da-pasta` | entra em uma pasta |
| `cd ..` | volta para a pasta de cima |
| `dir` (Windows) ou `ls` (Mac e Linux) | mostra o que há na pasta |

### O modo interativo

Digite só `velo` e aperte Enter. Aparece um convite em que você escreve uma linha e vê o resultado na hora:

```
velo> 7 * 6
42
velo> "Vello" + "Script"
VelloScript
velo> exit
```

É o melhor lugar para tirar dúvidas pequenas. "Será que isso funciona?" Digite e veja.

## Quando algo dá errado

Vamos errar de propósito, para você reconhecer as mensagens quando elas vierem sem convite. Aqui falta fechar as aspas:

```velo fail
print("Olá)
```

```out
error: Texto (string) sem fechamento
  --> main.velo:1:7
   1 | print("Olá)
     |       ^
   2 |
```

E aqui falta fechar o parêntese:

```velo fail
print("Olá"
```

```out
error: Esperava ')' mas encontrou end of file
  --> main.velo:2:1
   1 | print("Olá"
   2 |
     | ^
```

Toda mensagem tem a mesma forma. A primeira linha diz o que houve. A segunda diz o arquivo, a linha e a coluna. Embaixo vem o trecho do código, com um `^` apontando o lugar.

Às vezes o `^` aponta um pouco **depois** do engano. O compilador só percebe que falta um parêntese quando chega ao fim e ele não apareceu. Se a linha apontada parecer certa, olhe a de cima.

## Exercícios

**1.** Mostre o seu nome, a sua cidade e uma coisa de que você gosta, uma em cada linha.

**2.** Use `print` com símbolos para desenhar uma casa.

<details><summary>Ver uma resposta do 2</summary>

```velo
print("    /\\")
print("   /  \\")
print("  /____\\")
print("  | [] |")
print("  |____|")
```

```out
    /\
   /  \
  /____\
  | [] |
  |____|
```

A barra invertida `\` tem um uso especial dentro de textos, então para mostrar uma é preciso escrever duas. Você verá outros usos dela no capítulo sobre textos.

</details>

**3.** Este programa tem dois enganos. Descubra quais são antes de rodar.

```velo fail
prnt("Eu gosto de programar")
print("Mais um engano aqui")
```

```out
error: 'prnt' não foi definido (você quis dizer 'print'?)
  --> main.velo:1:1
   1 | prnt("Eu gosto de programar")
     | ^
   2 | print("Mais um engano aqui")
```

<details><summary>Ver resposta do 3</summary>

O nome da função está escrito errado: é `print`, e não `prnt`. E o segundo engano é o próprio texto do exercício: só há um erro. Desconfie sempre do que lhe contam sobre um programa e confira você mesmo.

</details>

## Resumo

- `print(...)` mostra valores. Textos vão entre aspas, números não.
- O programa roda de cima para baixo.
- `#` começa um comentário.
- Mensagens de erro dizem o que houve e onde. Leia antes de mexer.
