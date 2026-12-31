# Arquivos, JSON e CSV

Tudo o que os seus programas sabiam até agora sumia quando eles terminavam. As variáveis moram na memória, que se apaga. Para lembrar, é preciso gravar em um **arquivo**.

Uma página da internet não pode mexer nos arquivos do seu computador, e ainda bem. Por isso os exemplos com `fs` deste capítulo rodam no seu computador, com `velo run`. Os que tratam só do formato dos dados rodam aqui mesmo.

## Escrever e ler

```velo term
use fs

fs.write("diario.txt", "Segunda: comecei o capítulo 37.\n")
fs.append("diario.txt", "Terça: gravei o meu primeiro arquivo.\n")

print(fs.read("diario.txt"))
print(fs.exists("diario.txt"), fs.size("diario.txt"), "bytes")
for i, linha in fs.read_lines("diario.txt") { print(i + 1, linha) }
```

```out
Segunda: comecei o capítulo 37.
Terça: gravei o meu primeiro arquivo.

true 72 bytes
1 Segunda: comecei o capítulo 37.
2 Terça: gravei o meu primeiro arquivo.
3
```

- `write` **apaga** o que havia e grava o novo. `append` acrescenta no fim.
- Um caminho como `diario.txt` é relativo à pasta em que o programa roda. `/home/ana/diario.txt` é absoluto.

O que pode dar errado? O arquivo não existe, você não tem permissão, o disco encheu. Arquivos são o mundo lá fora, e o mundo lá fora falha:

```velo term
use fs
fn ler_ou(arquivo, padrao) {
  try { return fs.read(arquivo) } catch e { return padrao }
}
print(ler_ou("nao_existe.txt", "(vazio)"))
```

```out
(vazio)
```

## Pastas e caminhos

```velo term
use fs
use path

fs.mkdir("fotos/2027")
fs.write(path.join("fotos", "2027", "praia.txt"), "imagine uma praia")
fs.write("fotos/capa.txt", "uma capa")

for arquivo in fs.walk("fotos") { print(arquivo, "|", path.base(arquivo), "|", path.ext(arquivo)) }
```

```out
fotos/2027/praia.txt | praia.txt | .txt
fotos/capa.txt | capa.txt | .txt
```

Use `path.join` em vez de colar textos com `/`. No Windows, a barra é outra.

Um cuidado: `fs.remove` apaga uma pasta com tudo dentro, sem perguntar e sem lixeira. Antes de escrever um programa que apaga, faça uma versão que só **mostra** o que apagaria.

## JSON: guardar dados com forma

Um texto solto serve para um diário. Para listas e mapas, use **JSON**, o formato que quase todos os programas do mundo entendem:

```velo
use json

let ficha = {nome: "Ana", idade: 31, linguas: ["pt", "en"], ativa: true, chefe: nil}
let texto = json.stringify(ficha)
print(texto)
print(json.pretty(ficha))

let de_volta = json.parse(texto)
print(de_volta.linguas[1], de_volta == ficha)
```

```out
{"nome":"Ana","idade":31,"linguas":["pt","en"],"ativa":true,"chefe":null}
{
  "nome": "Ana",
  "idade": 31,
  "linguas": [
    "pt",
    "en"
  ],
  "ativa": true,
  "chefe": null
}
en true
```

`stringify` transforma dados em texto. `parse` faz o caminho de volta. Entre os dois, o texto pode ter viajado por um arquivo, pela internet ou pelo tempo.

E se o texto estiver estragado?

```velo
use json
for t in ["\{\"a\": 1}", "\{a: 1", ""] {
  try { print("certo:", json.parse(t)) } catch e { print("JSON inválido:", repr(t)) }
}
```

```out
certo: {a: 1}
JSON inválido: "{a: 1"
JSON inválido: ""
```

JSON não tem datas nem classes. Uma data vira texto, e um objeto vira um mapa. Na volta, é com você reconstruir.

## Um programa que lembra

O padrão que se repete em muitos programas: ler ao começar, gravar a cada mudança.

```velo term
use fs
use json

let ARQUIVO = "contador.json"

fn carregar() = fs.exists(ARQUIVO) ? json.read(ARQUIVO) : {vezes: 0}
fn salvar(dados) { json.write(ARQUIVO, dados) }

for _ in 0..3 {               # finge que o programa foi aberto três vezes
  let dados = carregar()
  dados.vezes += 1
  salvar(dados)
  print("Você já abriu este programa {dados.vezes} vez(es).")
}
```

```out
Você já abriu este programa 1 vez(es).
Você já abriu este programa 2 vez(es).
Você já abriu este programa 3 vez(es).
```

### Não perder tudo por azar

Se a luz acabar **no meio** de uma gravação, sobra meio arquivo. A solução clássica: gravar em um arquivo novo e só então trocar os nomes. A troca é instantânea, então sempre existe um arquivo inteiro.

```velo term
use fs
use json
fn salvar_com_cuidado(arquivo, dados) {
  fs.write(arquivo + ".novo", json.pretty(dados))
  fs.rename(arquivo + ".novo", arquivo)
}
salvar_com_cuidado("dados.json", {pontos: 120})
print(fs.read("dados.json"))
```

```out
{
  "pontos": 120
}
```

## CSV: tabelas

Planilhas exportam **CSV**: uma linha por registro, valores separados por vírgula. É simples o bastante para abrir em qualquer lugar:

```velo
use csv

let texto = """
nome,turma,nota
Ana,A,9.5
Beto,B,7
"Silva, Caio",A,8.2
""".strip()

let alunos = csv.parse(texto)
print(alunos[0])
print(alunos[2].nome)
print("Média:", alunos.map(a => a.nota).avg().round(2))
print(csv.stringify([{produto: "caneta", preco: 2.5}, {produto: "papel, A4", preco: 30}]))
```

```out
{nome: "Ana", turma: "A", nota: 9.5}
Silva, Caio
Média: 8.23
produto,preco
caneta,2.5
"papel, A4",30
```

Repare nas aspas em `"Silva, Caio"`: a vírgula faz parte do nome. É por isso que `linha.split(",")` não basta e existe um módulo.

No Brasil, muitas planilhas usam ponto e vírgula, porque a vírgula separa os centavos: `csv.parse(texto, {sep: ";"})`.

## Os gastos, agora de verdade

O controle de gastos do capítulo 21 esquecia tudo. Com duas funções, ele passa a lembrar:

```velo term
use fs
use csv

let ARQUIVO = "gastos.csv"
fn carregar() = fs.exists(ARQUIVO) ? csv.read(ARQUIVO) : []
fn salvar(gastos) { csv.write(ARQUIVO, gastos) }

var gastos = carregar()
gastos.append({descricao: "mercado", valor: 182.4, categoria: "casa"})
gastos.append({descricao: "ônibus", valor: 9.6, categoria: "transporte"})
salvar(gastos)

print(fs.read(ARQUIVO))
print("Total: R$ {carregar().map(g => g.valor).sum():.2f}")
```

```out
descricao,valor,categoria
mercado,182.4,casa
ônibus,9.6,transporte
Total: R$ 192.00
```

E o arquivo abre direto na sua planilha favorita.

## Lembrar dentro de uma página

Em uma página ou em um aplicativo, `storage` guarda valores pequenos no próprio navegador:

```velo app
use storage
let vezes = (storage.get("livro_vezes") ?? 0) + 1
storage.set("livro_vezes", vezes)
print("Você rodou este exemplo {vezes} vez(es).")
```

## Exercícios

**1.** Escreva um programa que conta linhas, palavras e letras de um arquivo.

<details><summary>Ver resposta</summary>

```velo term
use fs
fs.write("poema.txt", "No meio da noite\numa janela acesa\n")
let t = fs.read("poema.txt")
print("{len(t.strip().lines())} linhas, {len(t.words())} palavras, {t.replace_all("\n", "").len()} caracteres")
```

```out
2 linhas, 7 palavras, 32 caracteres
```

</details>

**2.** Leia o CSV abaixo e mostre o total vendido por cidade, do maior para o menor.

```velo static
cidade;produto;valor
Recife;livro;40
Natal;livro;35
Recife;jogo;120
```

<details><summary>Ver resposta</summary>

```velo
use csv
let vendas = csv.parse("cidade;produto;valor\nRecife;livro;40\nNatal;livro;35\nRecife;jogo;120", {sep: ";"})
let totais = vendas.reduce(fn(t, v) { t[v.cidade] = (t[v.cidade] ?? 0) + v.valor; return t }, {})
for [cidade, total] in sorted(items(totais), key: p => -p[1]) { print("{cidade:<8} {total}") }
```

```out
Recife   160
Natal    35
```

</details>

**3.** Procure uma palavra em todos os arquivos `.txt` de uma pasta e mostre arquivo e linha.

<details><summary>Ver resposta</summary>

```velo term
use fs
use path
fs.mkdir("notas/velhas")
fs.write("notas/hoje.txt", "comprar pão\nligar para Ana")
fs.write("notas/velhas/junho.txt", "festa da Ana")
for arquivo in sorted(fs.walk("notas")) {
  if path.ext(arquivo) != ".txt" { continue }
  for i, linha in fs.read_lines(arquivo) { if "Ana" in linha { print("{arquivo}:{i + 1}: {linha}") } }
}
```

```out
notas/hoje.txt:2: ligar para Ana
notas/velhas/junho.txt:1: festa da Ana
```

</details>

## Resumo

- `fs` lê e grava. Trate os erros: o disco não é seu amigo.
- JSON para dados com forma, CSV para tabelas.
- Leia ao começar, grave a cada mudança, e grave com cuidado.
