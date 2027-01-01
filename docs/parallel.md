# Parallel programs

This page shows how to run one VelloScript program on every core of your CPU, and on many computers at once, with the `parallel` module. The examples build up to the Ising model, a classic physics simulation.

## The short answer

```velo
use parallel

print("This computer has {parallel.cpus()} CPU cores")

# run a function on many items at once; the results keep the order of the items
let squares = await parallel.map(fn(x) => x * x, [1, 2, 3, 4, 5, 6, 7, 8])
print(squares)
```

`parallel.map` splits the list among *workers*. A worker is a separate copy of the VelloScript runtime that runs on its own CPU core, so four workers can do four things at the same moment.

The calls return promises, so you write `await` in front of them (see [Async programming](async.html)).

## The one rule: send everything through the parameters

A function that you give to `parallel` runs inside a worker, which has its own memory. It can use:

- its parameters,
- the standard modules (`math`, `random`, `text`, `lists`, and the rest),
- the modules the file brings in with `use` — VelloScript's own libraries (`use velloscience`, `use physics`, `use velloquantum`) and your own files (`use "./tools" as tools`),
- built-in functions like `len`, `sum` and `rand`, and functions that it defines inside itself.

It cannot see variables or functions defined outside it, because those live in another worker's memory. Pass them as arguments instead:

```velo
use parallel

let factor = 10
# the extra arguments after the function reach every part of the work
let parts = await parallel.ranges(0, 100, fn(start, end, factor) {
  var total = 0
  for i in start..end { total += i * factor }
  return total
}, factor)
print(sum(parts))
```

If you forget, the error names the variable and tells you to pass it as an argument.

Values travel to the worker by copy, so a list that a worker changes is a different list from yours. To share memory, use the shared arrays below.

## Libraries inside a worker

A function sent to a worker can use the libraries the file brings in with `use`. The worker loads the same library itself, so nothing has to travel with the function:

```velo
use parallel
use physics as ph

# the magnetization of the Ising model at six temperatures, one per core
let curve = await parallel.map(fn(T) = ph.ising_2d(32, T, 400).magnetization,
                               [2.0, 2.1, 2.2, 2.3, 2.4, 2.5])
```

Your own files work the same way on this computer. On a cluster only VelloScript's own libraries do, because the other computers do not have the files of your program; a function that uses one of your files on a cluster says so instead of failing somewhere else.

Random numbers need nothing special: after `random.seed(n)` in the program, each item of `parallel.map` gets its own numbers, the same in every run and with any number of cores. See [Reliable research](research.html).

## Splitting a range of numbers: `parallel.ranges`

Most number crunching is a loop from `start` to `end`. `parallel.ranges(start, end, f, ...args)` cuts that range into one part per worker. Each worker runs `f(part_start, part_end, ...args)` and returns one value. You get the list of those values:

```velo
use parallel

# count the primes below 200 000, split among all cores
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

A named function like `count_primes` works too, as long as it follows the rule above.

## Shared memory: `parallel.floats`, `ints`, `bytes`

`parallel.floats(n)`, `parallel.ints(n)` and `parallel.bytes(n)` make a block of `n` numbers that every worker on this computer reads and writes directly, with no copying. Use them like lists:

```velo
use parallel

let grid = parallel.floats(8)
await parallel.ranges(0, 8, fn(start, end, g) {
  for i in start..end { g[i] = i * 1.5 }
  return nil
}, grid)
print(list(grid))
```

| Function | Each item | Range |
|---|---|---|
| `parallel.floats(n)` | 64-bit decimal number | any number |
| `parallel.ints(n)` | 32-bit whole number | -2 147 483 648 to 2 147 483 647 |
| `parallel.bytes(n)` | 8-bit whole number | 0 to 255 |

Two workers must not write the same item at the same time with `=`, or one change can be lost. Give each worker its own part of the block, as `ranges` does. When many workers must change the same number, like a counter, use the atomic functions, which never lose a change:

```velo
use parallel

let counter = parallel.ints(1)
await parallel.ranges(0, 10000, fn(start, end, c) {
  for i in start..end { parallel.add(c, 0, 1) }
  return nil
}, counter)
print(parallel.load(counter, 0))   # always 10000
```

## Pools: choosing the number of workers

`parallel.map`, `ranges` and `each` use one shared pool with one worker per core. Make your own pool to choose the size, or to keep heavy work away from the shared one:

```velo
use parallel

let pool = parallel.pool(2)              # two workers
print(pool)
print(await pool.each(fn(id, count) => "worker {id} of {count}"))
pool.close()                             # stop the workers when you are done
```

| Function | What it does |
|---|---|
| `parallel.cpus()` | number of CPU cores |
| `parallel.pool(n)` | a pool of `n` workers (default: one per core) |
| `pool.map(f, items)` | `f(item)` for every item, results in order |
| `pool.ranges(start, end, f, ...args)` | split `start..end`, one result per part |
| `pool.each(f, ...args)` | `f(worker_number, workers, ...args)` once on every worker |
| `pool.close()` | stop the workers |
| `parallel.add(a, i, v)`, `load(a, i)`, `store(a, i, v)` | atomic changes to shared `ints` |
| `parallel.in_worker()`, `parallel.worker_id()` | whether this code runs in a worker, and which |

Workers start the first time you use a pool, which takes a few milliseconds. A program ends normally when its work is done, even if a pool is still open.

## Example: the Ising model on every core

The Ising model is a grid of tiny magnets (spins), each pointing up (+1) or down (-1), at a temperature T. Neighbours that point the same way have less energy. The Metropolis algorithm visits each spin and flips it when that lowers the energy, or with probability e<sup>-ΔE/T</sup> when it raises it. Below T ≈ 2.27 the spins line up (a magnet); above it they are random.

To run it in parallel, colour the grid like a chess board. A white spin only touches black spins, so all white spins can be updated at the same time, then all black ones. The rows are split among the cores, and the grid lives in shared memory:

```velo
use parallel
use math

# one colour of the rows start..end; it runs inside a worker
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
let s = parallel.ints(n * n, 1)          # all spins up
for sweep in 0..50 {
  await parallel.ranges(0, n, update_rows, s, n, 0, 1.0 / 2.0)   # white squares
  await parallel.ranges(0, n, update_rows, s, n, 1, 1.0 / 2.0)   # black squares
}
print("magnetization: {abs(sum(s)) / len(s):.3f}")
```

The full program, which times one core against all of them, is in the repository as [examples/20_ising.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/20_ising.velo):

```
velo run --release examples/20_ising.velo 1024 50 2.0
```

On a 4-core computer it prints something like:

```
Ising model: 1024 x 1024 grid, 50 sweeps, T = 2, 4 CPU cores
1 core:       1142.5 ms   magnetization 0.002
4 cores:       464.3 ms   magnetization 0.026
speed-up: 2.46x
```

The type annotations (`s: [int]`, `n: int`) tell the compiler that the numbers are numbers, so it makes faster code (see [Making programs faster](optimizing.html)). The speed-up is not exactly 4, because the workers wait for each other between colours and share the memory bus. Small grids get slower in parallel: below about 256 × 256, starting the work costs more than it saves.

## Many computers: `velo worker` and `parallel.cluster`

To use several computers, start a worker server on each one:

```
velo worker --host 0.0.0.0 --token my-secret-token-123
```

It prints its address and token, and lends all its cores. Options:

| Option | Meaning |
|---|---|
| `--host 0.0.0.0` | listen on every network card. Without it, only this computer can connect (`127.0.0.1`) |
| `--port 7070` | the port (7070 by default) |
| `--token T` | the secret, at least 12 characters; without it, a random one is made |
| `--cert cert.pem --key key.pem` | use HTTPS, so the token and the programs travel encrypted |
| `--workers N` | how many cores to lend |

On the main computer, `parallel.cluster` takes the list of addresses and the token, and has the same `map` and `ranges` as a pool. Each computer gets a part of the work, and splits it again among its own cores:

```velo
use parallel

fn run_on_cluster() {
  let cluster = parallel.cluster(["192.168.0.11:7070", "192.168.0.12:7070"], token: "my-secret-token-123")
  return cluster
}
print(run_on_cluster())
# then: await cluster.map(f, items), await cluster.ranges(0, n, f), await cluster.info()
```

Memory is not shared between computers. Shared arrays are copied when sent, and changes made on another computer do not come back, so return the results from the function instead. The work that fits a cluster best is many independent pieces, like the same simulation at many temperatures or with many random seeds. The function may use VelloScript's own libraries (`use velloscience`, `use chemistry`, `use medicine`, `use velloquantum`): every computer that runs `velo worker` has them, and compiles the ones a job names before it runs. [libs/science/science_cluster_demo.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/libs/science/science_cluster_demo.velo) sweeps temperatures, drug candidates and reaction rates this way.

[examples/21_ising_cluster.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/21_ising_cluster.velo) runs the Ising model at 16 temperatures, one per job, and draws the magnetization curve. It uses every core of this computer, or a cluster when you give it a token and addresses:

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

### Security

A worker server runs any VelloScript function that it receives with the right token, with the same rights as the user who started it. So:

- A worker listens only on its own computer unless you add `--host`.
- Use a long, secret token. If you give none, `velo worker` makes a random one. The token is compared in constant time, and an address that sends 10 wrong tokens in a minute is refused for a minute.
- Use `--cert` and `--key` (HTTPS) when the worker listens on a network: without them the token travels unencrypted. Then use `https://` addresses in `parallel.cluster`. Without a certificate, keep to a network you trust, a VPN or an SSH tunnel.
- Stop the server (Ctrl+C) when you are done.

For a test certificate: `openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 365 -subj "/CN=velo-worker"`. A self-signed certificate must be trusted on the main computer (for Node.js: `NODE_EXTRA_CA_CERTS=cert.pem`).

## Where parallel works

| Where | Cores used |
|---|---|
| `velo run` and programs made with `velo build` (Node.js) | all |
| Executables made with `velo build --exe` | all |
| The web playground and web pages (`velo.js`) | one: the work runs in order, with the same results |
| `parallel.cluster` | the client runs anywhere `fetch` works; servers need `velo worker` |

## Related pages

- [Async programming](async.html): `await` and promises
- [Memory](memory.html): number blocks with `mem`
- [Making programs faster](optimizing.html): types and `--release`
