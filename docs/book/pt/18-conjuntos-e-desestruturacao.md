# Conjuntos e desestruturação

Duas ferramentas menores que, bem usadas, enxugam muito código: uma para grupos sem repetição e outra para abrir pacotes de dados.

## Conjuntos

Um **conjunto** guarda valores sem ordem definida e sem repetir:

```velo
var presentes = set(["Ana", "Beto", "Ana"])
presentes.add("Caio")
presentes.add("Beto")
print(len(presentes))
print("Ana" in presentes)
```

```out
3
true
```

Use um conjunto quando a pergunta principal é "está ou não está?". Como nos mapas, a resposta é quase instantânea, por maior que ele seja.

O exemplo mais simples é descobrir se há repetidos:

```velo
fn tem_repetido(xs) = len(set(xs)) != len(xs)
print(tem_repetido([3, 7, 1, 7]), tem_repetido([3, 7, 1]))
```

```out
true false
```

## Operações entre conjuntos

Lembra dos diagramas de círculos da escola? Aqui estão eles:

```velo
use sets
let futebol = set(["Ana", "Beto", "Caio"])
let xadrez = set(["Beto", "Duda"])

print("Fazem os dois:", sets.to_list(sets.intersection(futebol, xadrez)))
print("Fazem algum:", sorted(sets.to_list(sets.union(futebol, xadrez))))
print("Só futebol:", sets.to_list(sets.difference(futebol, xadrez)))
print("Só um deles:", sorted(sets.to_list(sets.symmetric_difference(futebol, xadrez))))
```

```out
Fazem os dois: ["Beto"]
Fazem algum: ["Ana", "Beto", "Caio", "Duda"]
Só futebol: ["Ana", "Caio"]
Só um deles: ["Ana", "Caio", "Duda"]
```

Um exemplo do dia a dia: a receita pede uns ingredientes, e a sua cozinha tem outros. O que falta comprar?

```velo
use sets
let receita = set(["farinha", "ovos", "leite", "fermento"])
let cozinha = set(["ovos", "leite", "sal", "arroz"])
print("Comprar:", sets.to_list(sets.difference(receita, cozinha)).join(", "))
```

```out
Comprar: farinha, fermento
```

## Qual coleção usar

| Preciso de... | Use |
|---|---|
| itens em ordem, com repetição | lista |
| achar algo por um nome ou código | mapa |
| saber se algo já apareceu, sem repetição | conjunto |

## Desestruturação: abrir o pacote

Muitas vezes você recebe vários valores juntos e quer um nome para cada um. Em vez de pegar um por um:

```velo
let ponto = [3, 7]
let [x, y] = ponto
print("x vale {x} e y vale {y}")
```

```out
x vale 3 e y vale 7
```

Funciona com mapas, pelos nomes dos campos:

```velo
let filme = {titulo: "Viagem à Lua", ano: 1902, pais: "França"}
let {titulo, ano} = filme
print("{titulo} é de {ano}")
```

```out
Viagem à Lua é de 1902
```

Você pode pular (`_`), dar valor de reserva (`=`), trocar o nome (`as`) e guardar o resto (`...`):

```velo
let [ouro, _, bronze] = ["Ana", "Beto", "Caio"]
let [primeiro, ...outros] = [10, 20, 30, 40]
let {nome as quem, papel = "visitante", ...resto} = {nome: "Duda", idade: 20, cidade: "Rio"}
print(ouro, bronze)
print(primeiro, outros)
print(quem, papel, resto)
```

```out
Ana Caio
10 [20, 30, 40]
Duda visitante {idade: 20, cidade: "Rio"}
```

E a troca de valores que você viu no capítulo 3 é isto: monta um par e abre na ordem contrária.

```velo
var a = 1
var b = 2
[a, b] = [b, a]
print(a, b)
```

```out
2 1
```

### Devolver mais de um valor

Uma função devolve um só valor. Mas esse valor pode ser um pacote, aberto na chegada:

```velo
fn estatisticas(xs) = {menor: min(xs), maior: max(xs), media: xs.avg()}

let {menor, maior, media} = estatisticas([4, 9, 5])
print(menor, maior, media)
```

```out
4 9 6
```

Com um mapa, quem lê sabe o que é cada coisa. Com uma lista, seria preciso lembrar da ordem. Para dois ou três valores de ordem óbvia, como x e y, a lista basta.

### Nos parâmetros e nos laços

```velo
fn distancia([x1, y1], [x2, y2]) = sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
print(distancia([0, 0], [3, 4]))

for {nome, idade} in [{nome: "Ana", idade: 30}, {nome: "Beto", idade: 8}] {
  print(nome, idade >= 18 ? "adulto" : "criança")
}
```

```out
5
Ana adulto
Beto criança
```

## match olhando por dentro

Agora o `match` mostra a sua força. Ele reconhece a **forma** dos dados e já separa as partes:

```velo
fn descrever(forma) = match forma {
  {tipo: "circulo", raio: r} => "círculo de área {3.14159 * r ** 2:.1f}"
  {tipo: "retangulo", l, h} if l == h => "quadrado de lado {l}"
  {tipo: "retangulo", l, h} => "retângulo {l} por {h}"
  [] => "nada"
  [unico] => "uma lista só com {unico}"
  [primeiro, ...resto] => "uma lista que começa com {primeiro} e tem mais {len(resto)}"
  _ => "não sei o que é"
}

print(descrever({tipo: "circulo", raio: 2}))
print(descrever({tipo: "retangulo", l: 5, h: 5}))
print(descrever({tipo: "retangulo", l: 5, h: 2}))
print(descrever([]))
print(descrever(["a", "b", "c"]))
print(descrever(42))
```

```out
círculo de área 12.6
quadrado de lado 5
retângulo 5 por 2
nada
uma lista que começa com a e tem mais 2
não sei o que é
```

Um bom uso são os comandos de um programa. Cada linha digitada vira uma lista de palavras, e o `match` entende cada formato:

```velo
fn executar(linha) = match linha.words() {
  ["andar", direcao] => "Você anda para {direcao}."
  ["pegar", ...coisas] if len(coisas) > 0 => "Você pega {coisas.join(" ")}."
  ["ajuda"] => "Comandos: andar, pegar, ajuda"
  [] => "Diga algo."
  _ => "Não entendi: {linha}"
}
for linha in ["andar norte", "pegar chave de bronze", "voar", ""] { print(executar(linha)) }
```

```out
Você anda para norte.
Você pega chave de bronze.
Não entendi: voar
Diga algo.
```

Aí está o coração de um jogo de aventura. Ele volta no capítulo 28.

## Exercícios

**1.** Dadas duas listas de alunos, mostre quem está nas duas, em ordem alfabética.

<details><summary>Ver resposta</summary>

```velo
let manha = ["Eva", "Ana", "Caio"]
let tarde = ["Caio", "Duda", "Eva"]
let s = set(tarde)
print(sorted([a for a in manha if a in s]))
```

```out
["Caio", "Eva"]
```

</details>

**2.** Uma frase que usa todas as letras do alfabeto se chama pangrama. Escreva `e_pangrama(frase)`.

<details><summary>Ver resposta</summary>

```velo
use text
fn e_pangrama(frase) {
  let letras = set([l for l in text.remove_accents(frase).lower() if l in "a"..="z"])
  return len(letras) == 26
}
print(e_pangrama("Gazeta publica hoje no jornal uma breve nota de faxina na quermesse"))
print(e_pangrama("Um pequeno jabuti xereta viu dez cegonhas felizes"))
```

```out
false
false
```

As duas dão `false`, e não é defeito. São pangramas famosos em português, feitos quando o nosso alfabeto tinha 23 letras: faltam K, W e Y. Troque o 26 por 23 e confira.

</details>

**3.** Escreva uma função que recebe `{nome, notas}` e devolve `{nome, media, situacao}`, abrindo o mapa no parâmetro.

<details><summary>Ver resposta</summary>

```velo
fn avaliar({nome, notas}) {
  let media = notas.avg()
  return {nome, media, situacao: media >= 6 ? "aprovado" : "reprovado"}
}
print(avaliar({nome: "Ana", notas: [8, 7]}))
```

```out
{nome: "Ana", media: 7.5, situacao: "aprovado"}
```

`{nome, media}` é um atalho para `{nome: nome, media: media}`.

</details>

## Resumo

- Conjuntos não repetem e respondem rápido "está ou não está?".
- Desestruturar é abrir uma lista ou um mapa em nomes.
- `match` reconhece a forma dos dados e separa as partes de uma vez.
