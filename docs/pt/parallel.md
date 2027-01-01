<!-- translated from docs/parallel.md, sha256 eb820e03162c5deb -->

# Programas paralelos

Esta página mostra como rodar um programa VelloScript em todos os núcleos da CPU, e em vários computadores ao mesmo tempo, com o módulo `parallel`. Os exemplos levam até o modelo de Ising, uma simulação clássica da física.

## A resposta curta

```velo
use parallel

print("This computer has {parallel.cpus()} CPU cores")

# roda uma função em muitos itens de uma vez; os resultados mantêm a ordem dos itens
let squares = await parallel.map(fn(x) => x * x, [1, 2, 3, 4, 5, 6, 7, 8])
print(squares)
```

`parallel.map` divide a lista entre *workers*. Um worker é uma cópia separada do ambiente da VelloScript, que roda no seu próprio núcleo da CPU. Assim, quatro workers fazem quatro coisas no mesmo instante.

As chamadas devolvem promessas, então você escreve `await` antes delas (veja [Programação assíncrona](async.html)).

## A única regra: mande tudo pelos parâmetros

Uma função que você passa para `parallel` roda dentro de um worker, que tem a sua própria memória. Ela pode usar:

- os parâmetros dela,
- os módulos padrão (`math`, `random`, `text`, `lists` e os outros),
- os módulos que o arquivo traz com `use`: as bibliotecas da própria VelloScript (`use velloscience`, `use physics`, `use velloquantum`) e os seus arquivos (`use "./tools" as tools`),
- funções embutidas como `len`, `sum` e `rand`, e funções que ela define dentro de si mesma.

Ela não enxerga variáveis nem funções definidas fora dela, porque elas estão na memória de outro worker. Passe-as como argumentos:

```velo
use parallel

let factor = 10
# os argumentos extras depois da função chegam a cada parte do trabalho
let parts = await parallel.ranges(0, 100, fn(start, end, factor) {
  var total = 0
  for i in start..end { total += i * factor }
  return total
}, factor)
print(sum(parts))
```

Se você esquecer, o erro diz o nome da variável e manda passá-la como argumento.

Os valores vão para o worker por cópia. Uma lista que o worker muda é uma lista diferente da sua. Para dividir a mesma memória, use os vetores compartilhados abaixo.

## Bibliotecas dentro de um worker

Uma função enviada a um worker pode usar as bibliotecas que o arquivo traz com `use`. O próprio worker carrega a mesma biblioteca, então nada precisa viajar com a função:

```velo
use parallel
use physics as ph

# a magnetização do modelo de Ising em seis temperaturas, uma por núcleo
let curve = await parallel.map(fn(T) = ph.ising_2d(32, T, 400).magnetization,
                               [2.0, 2.1, 2.2, 2.3, 2.4, 2.5])
```

Os seus arquivos funcionam do mesmo jeito neste computador. Em um cluster, só as bibliotecas da própria VelloScript funcionam, porque os outros computadores não têm os arquivos do seu programa. Uma função que usa um dos seus arquivos em um cluster avisa isso, em vez de falhar em outro lugar.

Os números aleatórios não pedem nada especial: depois de `random.seed(n)` no programa, cada item de `parallel.map` recebe números próprios, iguais em toda execução e com qualquer quantidade de núcleos. Veja [Pesquisa confiável](research.html).

## Dividir um intervalo de números: `parallel.ranges`

A maior parte do cálculo pesado é um laço de `start` até `end`. `parallel.ranges(start, end, f, ...args)` corta esse intervalo em uma parte por worker. Cada worker roda `f(part_start, part_end, ...args)` e devolve um valor. Você recebe a lista desses valores:

```velo
use parallel

# conta os primos abaixo de 200 000, divididos entre todos os núcleos
fn count_primes(start, end) {
  var count = 0
  for n in start..end {
    if n < 2 { continue }
    var prime = true
    var d = 2
    while d * d <= n {
      if n % d == 0 {
        prime = false
        break
      }
      d += 1
    }
    if prime { count += 1 }
  }
  return count
}

let parts = await parallel.ranges(0, 200000, count_primes)
print("{len(parts)} parts, {sum(parts)} primes")
```

Uma função com nome, como `count_primes`, também funciona, desde que siga a regra acima.

## Memória compartilhada: `parallel.floats`, `ints`, `bytes`

`parallel.floats(n)`, `parallel.ints(n)` e `parallel.bytes(n)` criam um bloco de `n` números que todos os workers deste computador leem e escrevem direto, sem cópia. Use como listas:

```velo
use parallel

let grid = parallel.floats(8)
await parallel.ranges(0, 8, fn(start, end, g) {
  for i in start..end { g[i] = i * 1.5 }
  return nil
}, grid)
print(list(grid))
```

| Função | Cada item | Faixa |
|---|---|---|
| `parallel.floats(n)` | número decimal de 64 bits | qualquer número |
| `parallel.ints(n)` | número inteiro de 32 bits | -2 147 483 648 a 2 147 483 647 |
| `parallel.bytes(n)` | número inteiro de 8 bits | 0 a 255 |

Dois workers não podem escrever no mesmo item ao mesmo tempo com `=`, ou uma das mudanças pode se perder. Dê a cada worker a sua parte do bloco, como `ranges` faz. Quando vários workers precisam mudar o mesmo número, como um contador, use as funções atômicas, que nunca perdem uma mudança:

```velo
use parallel

let counter = parallel.ints(1)
await parallel.ranges(0, 10000, fn(start, end, c) {
  for i in start..end { parallel.add(c, 0, 1) }
  return nil
}, counter)
print(parallel.load(counter, 0))   # sempre 10000
```

## Pools: escolher a quantidade de workers

`parallel.map`, `ranges` e `each` usam um mesmo pool, com um worker por núcleo. Crie o seu pool para escolher o tamanho, ou para deixar o trabalho pesado longe do pool comum:

```velo
use parallel

let pool = parallel.pool(2)              # dois workers
print(pool)
print(await pool.each(fn(id, count) => "worker {id} of {count}"))
pool.close()                             # encerra os workers quando você terminar
```

| Função | O que faz |
|---|---|
| `parallel.cpus()` | quantidade de núcleos da CPU |
| `parallel.pool(n)` | um pool de `n` workers (padrão: um por núcleo) |
| `pool.map(f, items)` | `f(item)` para cada item, com os resultados em ordem |
| `pool.ranges(start, end, f, ...args)` | divide `start..end`, um resultado por parte |
| `pool.each(f, ...args)` | `f(worker_number, workers, ...args)` uma vez em cada worker |
| `pool.close()` | encerra os workers |
| `parallel.add(a, i, v)`, `load(a, i)`, `store(a, i, v)` | mudanças atômicas em `ints` compartilhados |
| `parallel.in_worker()`, `parallel.worker_id()` | se este código roda em um worker, e em qual |

Os workers começam na primeira vez que você usa um pool, e isso leva alguns milissegundos. O programa termina normalmente quando o trabalho acaba, mesmo com um pool ainda aberto.

## Exemplo: o modelo de Ising em todos os núcleos

O modelo de Ising é uma grade de ímãs minúsculos (spins), cada um apontando para cima (+1) ou para baixo (-1), a uma temperatura T. Vizinhos que apontam para o mesmo lado têm menos energia. O algoritmo de Metropolis visita cada spin e o inverte quando isso diminui a energia, ou com probabilidade e<sup>-ΔE/T</sup> quando aumenta. Abaixo de T ≈ 2,27 os spins se alinham (um ímã); acima disso ficam aleatórios.

Para rodar em paralelo, pinte a grade como um tabuleiro de xadrez. Um spin branco só encosta em spins pretos, então todos os brancos podem ser atualizados ao mesmo tempo, e depois todos os pretos. As linhas são divididas entre os núcleos, e a grade fica na memória compartilhada:

```velo
use parallel
use math

# uma cor das linhas start..end; roda dentro de um worker
fn update_rows(start: int, end: int, s: [int], n: int, color: int, beta: float) {
  let w4 = math.exp(-4.0 * beta)
  let w8 = math.exp(-8.0 * beta)
  for y in start..end {
    let row = y * n
    let up = ((y + n - 1) % n) * n
    let down = ((y + 1) % n) * n
    var x = (y + color) % 2
    while x < n {
      let i = row + x
      let de = 2 * s[i] * (s[row + (x + n - 1) % n] + s[row + (x + 1) % n] + s[up + x] + s[down + x])
      if de <= 0 or (de == 4 and rand() < w4) or (de == 8 and rand() < w8) { s[i] = -s[i] }
      x += 2
    }
  }
  return nil
}

let n = 64
let s = parallel.ints(n * n, 1)          # todos os spins para cima
for sweep in 0..50 {
  await parallel.ranges(0, n, update_rows, s, n, 0, 1.0 / 2.0)   # casas brancas
  await parallel.ranges(0, n, update_rows, s, n, 1, 1.0 / 2.0)   # casas pretas
}
print("magnetization: {abs(sum(s)) / len(s):.3f}")
```

O programa completo, que compara o tempo de um núcleo com o de todos, está no repositório em [examples/20_ising.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/20_ising.velo):

```
velo run --release examples/20_ising.velo 1024 50 2.0
```

Em um computador de 4 núcleos ele mostra algo assim:

```
Ising model: 1024 x 1024 grid, 50 sweeps, T = 2, 4 CPU cores
1 core:       1142.5 ms   magnetization 0.002
4 cores:       464.3 ms   magnetization 0.026
speed-up: 2.46x
```

Os tipos escritos no código (`s: [int]`, `n: int`) dizem ao compilador que os números são números, e ele gera um código mais rápido (veja [Deixar os programas mais rápidos](optimizing.html)). O ganho não é exatamente 4, porque os workers esperam uns pelos outros entre as cores e dividem o acesso à memória. Grades pequenas ficam mais lentas em paralelo: abaixo de cerca de 256 × 256, começar o trabalho custa mais do que ele economiza.

## Vários computadores: `velo worker` e `parallel.cluster`

Para usar vários computadores, inicie um servidor de trabalho em cada um:

```
velo worker --host 0.0.0.0 --token my-secret-token-123
```

Ele mostra o endereço e o token, e empresta todos os núcleos. Opções:

| Opção | Significado |
|---|---|
| `--host 0.0.0.0` | escuta em todas as placas de rede. Sem isso, só este computador se conecta (`127.0.0.1`) |
| `--port 7070` | a porta (7070 por padrão) |
| `--token T` | o segredo, com pelo menos 12 caracteres; sem ele, um token aleatório é criado |
| `--cert cert.pem --key key.pem` | usa HTTPS, para o token e os programas viajarem criptografados |
| `--workers N` | quantos núcleos emprestar |

No computador principal, `parallel.cluster` recebe a lista de endereços e o token, e tem os mesmos `map` e `ranges` de um pool. Cada computador recebe uma parte do trabalho e a divide de novo entre os seus núcleos:

```velo
use parallel

fn run_on_cluster() {
  let cluster = parallel.cluster(["192.168.0.11:7070", "192.168.0.12:7070"], token: "my-secret-token-123")
  return cluster
}
print(run_on_cluster())
# depois: await cluster.map(f, items), await cluster.ranges(0, n, f), await cluster.info()
```

A memória não é compartilhada entre computadores. Os vetores compartilhados são copiados no envio, e as mudanças feitas em outro computador não voltam, então devolva os resultados pela função. O trabalho que mais combina com um cluster são muitas partes independentes, como a mesma simulação em muitas temperaturas ou com muitas sementes aleatórias. A função pode usar as bibliotecas da própria VelloScript (`use velloscience`, `use chemistry`, `use medicine`, `use velloquantum`): todo computador que roda `velo worker` tem essas bibliotecas, e compila as que uma tarefa cita antes de rodar. [libs/science/science_cluster_demo.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/libs/science/science_cluster_demo.velo) percorre temperaturas, candidatos a fármaco e velocidades de reação desse jeito.

[examples/21_ising_cluster.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/21_ising_cluster.velo) roda o modelo de Ising em 16 temperaturas, uma por tarefa, e desenha a curva de magnetização. Ele usa todos os núcleos deste computador, ou um cluster quando você passa um token e endereços:

```
velo run --release examples/21_ising_cluster.velo
velo run --release examples/21_ising_cluster.velo my-secret-token-123 192.168.0.11:7070 192.168.0.12:7070
```

```
T = 2.2   m = 0.798  ###############################
T = 2.3   m = 0.636  #########################
T = 2.4   m = 0.250  ##########
T = 2.5   m = 0.105  ####
```

### Segurança

Um servidor de trabalho roda qualquer função VelloScript que receber com o token certo, com as mesmas permissões de quem o iniciou. Por isso:

- Um worker escuta só no próprio computador, a menos que você coloque `--host`.
- Use um token longo e secreto. Se você não der nenhum, `velo worker` cria um aleatório. O token é comparado em tempo constante, e um endereço que manda 10 tokens errados em um minuto é recusado por um minuto.
- Use `--cert` e `--key` (HTTPS) quando o worker escuta em uma rede: sem eles o token viaja sem criptografia. Depois use endereços `https://` em `parallel.cluster`. Sem certificado, fique em uma rede de confiança, uma VPN ou um túnel SSH.
- Pare o servidor (Ctrl+C) quando terminar.

Para um certificado de teste: `openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 365 -subj "/CN=velo-worker"`. Um certificado autoassinado precisa ser aceito no computador principal (no Node.js: `NODE_EXTRA_CA_CERTS=cert.pem`).

## Onde o parallel funciona

| Onde | Núcleos usados |
|---|---|
| `velo run` e programas feitos com `velo build` (Node.js) | todos |
| Executáveis feitos com `velo build --exe` | todos |
| O playground e as páginas web (`velo.js`) | um: o trabalho roda em ordem, com os mesmos resultados |
| `parallel.cluster` | o cliente roda onde `fetch` funcionar; os servidores precisam de `velo worker` |

## Páginas relacionadas

- [Programação assíncrona](async.html): `await` e promessas
- [Memória](memory.html): blocos de números com `mem`
- [Deixar os programas mais rápidos](optimizing.html): tipos e `--release`
