# Esperar sem parar

Fazer café e torradas ao mesmo tempo não exige duas pessoas. Você liga a cafeteira, põe o pão, e **enquanto espera** faz outra coisa. Programas que falam com a internet, com discos ou com relógios passam quase todo o tempo esperando. A programação **assíncrona** é a arte de aproveitar essa espera.

## async e await

Uma função `async` pode esperar sem travar o resto do programa. `await` marca o ponto de espera:

```velo
async fn torradas() {
  print("pão na torradeira")
  await sleep(0.3)
  print("torradas prontas")
  return "torradas"
}
async fn cafe() {
  print("cafeteira ligada")
  await sleep(0.2)
  print("café pronto")
  return "café"
}

print("--- um de cada vez")
await torradas()
await cafe()

print("--- ao mesmo tempo")
let mesa = await Promise.all([torradas(), cafe()])
print(mesa)
```

```out
--- um de cada vez
pão na torradeira
torradas prontas
cafeteira ligada
café pronto
--- ao mesmo tempo
pão na torradeira
cafeteira ligada
café pronto
torradas prontas
["torradas", "café"]
```

Na segunda parte, a cafeteira ligou antes de as torradas ficarem prontas. O tempo total foi o da tarefa mais longa, e não a soma.

Chamar uma função `async` sem `await` devolve uma **promessa**: algo que terá um valor no futuro. `await` espera a promessa se cumprir.

```velo live
use time
async fn tarefa(n) { await sleep(0.2); return n * n }

let a = time.perf()
for n in 1..=4 { await tarefa(n) }
let b = time.perf()
let juntos = await Promise.all([tarefa(n) for n in 1..=4])
let c = time.perf()
print("em fila: {b - a:.0f} ms, juntos: {c - b:.0f} ms", juntos)
```

## Não é paralelo

Atenção: há **uma só** pessoa na cozinha. Enquanto uma tarefa espera, outra anda, mas duas nunca calculam no mesmo instante. Isso ajuda em esperas e não ajuda em contas pesadas. Para usar vários núcleos do processador, veja o capítulo 48.

## Quando dá errado

Erros em tarefas assíncronas aparecem no `await`, e `try` funciona como sempre:

```velo
use async
async fn instavel(id) {
  await sleep(0.01)
  if id == 2 { throw Error("servidor {id} fora do ar") }
  return "resposta {id}"
}

try {
  print(await Promise.all([instavel(1), instavel(2), instavel(3)]))
} catch e { print("Falhou:", e.message) }

# um por um, cada um com o seu resultado
async fn seguro(id) { try { return await instavel(id) } catch e { return nil } }
print(await Promise.all([seguro(1), seguro(2), seguro(3)]))
```

```out
Falhou: servidor 2 fora do ar
["resposta 1", nil, "resposta 3"]
```

`Promise.all` desiste se uma falhar. Às vezes é o que se quer. Às vezes não, e aí cada tarefa cuida do próprio erro.

## Três ferramentas para o mundo real

Serviços travam, caem e voltam. Um programa sério conta com isso:

```velo
use async

# 1. não esperar para sempre
async fn lenta() { await sleep(2); return "finalmente" }
try { print(await async.timeout(lenta(), 0.1)) } catch e { print("Desisti de esperar") }

# 2. tentar de novo
var tentativas = 0
async fn teimosa() {
  tentativas += 1
  if tentativas < 3 { throw Error("ainda não") }
  return "deu certo na tentativa {tentativas}"
}
print(await async.retry(fn() => teimosa(), 5, 0.01))

# 3. ficar com a primeira que responder
async fn servidor(nome, demora) { await sleep(demora); return nome }
print(await async.any([servidor("longe", 0.2), servidor("perto", 0.03)]))
```

```out
Desisti de esperar
deu certo na tentativa 3
perto
```

Ao tentar de novo, espere cada vez mais entre as tentativas. Se mil programas insistirem sem parar com um servidor que acabou de voltar, eles o derrubam outra vez.

### Limitar quantas de uma vez

Baixar mil arquivos ao mesmo tempo irrita qualquer servidor. Um grupo de trabalhadores que divide uma fila resolve:

```velo
async fn com_limite(tarefas, limite) {
  var resultados = [nil] * len(tarefas)
  var proxima = 0
  var ativas = 0
  var pico = 0
  async fn trabalhador() {
    while proxima < len(tarefas) {
      let i = proxima
      proxima += 1
      ativas += 1
      pico = max(pico, ativas)
      resultados[i] = await tarefas[i]()
      ativas -= 1
    }
  }
  await Promise.all([trabalhador() for _ in 0..limite])
  print("no máximo {pico} ao mesmo tempo")
  return resultados
}
let tarefas = list(1..=10).map(n => async fn() { await sleep(0.01); return n * 10 })
print(await com_limite(tarefas, 3))
```

```out
no máximo 3 ao mesmo tempo
[10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
```

## Uma armadilha: a corrida

Entre um `await` e a linha seguinte, outra tarefa pode ter mudado tudo:

```velo
var saldo = 100
async fn sacar_errado(quem, valor) {
  if saldo >= valor {
    await sleep(0.01)          # consulta o banco... e nesse meio tempo...
    saldo -= valor
    print("{quem} sacou {valor}, saldo {saldo}")
  }
}
await Promise.all([sacar_errado("Ana", 80), sacar_errado("Beto", 80)])
```

```out
Ana sacou 80, saldo 20
Beto sacou 80, saldo -60
```

Os dois conferiram o saldo antes de alguém sacar. Isso se chama **condição de corrida**, e já custou dinheiro de verdade a muita gente. A regra: não deixe um `await` entre a **conferência** e a **mudança**.

```velo
var saldo = 100
async fn sacar(quem, valor) {
  if saldo < valor { print("{quem}: saldo insuficiente"); return }
  saldo -= valor                # confere e muda sem esperar no meio
  await sleep(0.01)
  print("{quem} sacou {valor}")
}
await Promise.all([sacar("Ana", 80), sacar("Beto", 80)])
print("saldo", saldo)
```

```out
Beto: saldo insuficiente
Ana sacou 80
saldo 20
```

## Relógios

```velo
use time
var tiques = 0
let relogio = time.every(0.2, fn() {
  tiques += 1
  print("tique", tiques)
  if tiques == 3 { relogio.stop() }
})
while tiques < 3 { await sleep(0.1) }
print("o relógio parou")
```

```out
tique 1
tique 2
tique 3
o relógio parou
```

## Exercícios

**1.** Faça uma contagem regressiva de 3 a 0, com meio segundo entre os números.

<details><summary>Ver resposta</summary>

```velo
for n in 3..=0 step -1 {
  print(n > 0 ? n : "Já!")
  if n > 0 { await sleep(0.5) }
}
```

```out
3
2
1
Já!
```

</details>

**2.** Escreva `esperar_ate(condicao, segundos)`, que confere a condição de tempos em tempos e falha se demorar demais.

<details><summary>Ver resposta</summary>

```velo
async fn esperar_ate(condicao, segundos) {
  for _ in 0..int(segundos / 0.02) {
    if condicao() { return true }
    await sleep(0.02)
  }
  throw Error("demorou demais")
}
var pronto = false
async fn preparar() { await sleep(0.1); pronto = true }
preparar()
print(await esperar_ate(fn() => pronto, 1))
try { await esperar_ate(fn() => false, 0.1) } catch e { print(e.message) }
```

```out
true
demorou demais
```

</details>

**3.** No exemplo do café, a mesa só fica pronta quando tudo termina. Mostre cada item assim que ele sair.

<details><summary>Ver resposta</summary>

Dê um passo a mais a cada tarefa, antes de juntar:

```velo
async fn preparar(nome, demora) { await sleep(demora); print("servido:", nome) }
await Promise.all([preparar("ovos", 0.09), preparar("café", 0.03), preparar("torradas", 0.06)])
print("bom apetite")
```

```out
servido: café
servido: torradas
servido: ovos
bom apetite
```

</details>

## Resumo

- `async` permite esperar, `await` espera. `Promise.all` espera várias juntas.
- Ajuda em esperas, não em contas.
- Conte com falhas: prazo, novas tentativas, limite.
- Nada de `await` entre conferir e mudar.
