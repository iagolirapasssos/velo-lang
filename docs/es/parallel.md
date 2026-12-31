<!-- translated from docs/parallel.md, sha256 eb820e03162c5deb -->

# Programas paralelos

Esta página muestra cómo ejecutar un programa VelloScript en todos los núcleos de la CPU, y en varias computadoras a la vez, con el módulo `parallel`. Los ejemplos llevan hasta el modelo de Ising, una simulación clásica de la física.

## La respuesta corta

```velo
use parallel

print("This computer has {parallel.cpus()} CPU cores")

# ejecuta una función en muchos elementos a la vez; los resultados mantienen el orden de los elementos
let squares = await parallel.map(fn(x) => x * x, [1, 2, 3, 4, 5, 6, 7, 8])
print(squares)
```

`parallel.map` reparte la lista entre *workers*. Un worker es una copia separada del entorno de VelloScript que se ejecuta en su propio núcleo de la CPU. Así, cuatro workers hacen cuatro cosas en el mismo instante.

Las llamadas devuelven promesas, así que escribes `await` delante de ellas (mira [Programación asíncrona](async.html)).

## La única regla: envía todo por los parámetros

Una función que pasas a `parallel` se ejecuta dentro de un worker, que tiene su propia memoria. Puede usar:

- sus parámetros,
- los módulos estándar (`math`, `random`, `text`, `lists` y los demás),
- los módulos que el archivo trae con `use`: las bibliotecas de la propia VelloScript (`use velloscience`, `use physics`, `use velloquantum`) y tus archivos (`use "./tools" as tools`),
- funciones incorporadas como `len`, `sum` y `rand`, y funciones que define dentro de sí misma.

No ve variables ni funciones definidas fuera de ella, porque están en la memoria de otro worker. Pásalas como argumentos:

```velo
use parallel

let factor = 10
# los argumentos extra después de la función llegan a cada parte del trabajo
let parts = await parallel.ranges(0, 100, fn(start, end, factor) {
  var total = 0
  for i in start..end { total += i * factor }
  return total
}, factor)
print(sum(parts))
```

Si lo olvidas, el error dice el nombre de la variable y te indica que la pases como argumento.

Los valores viajan al worker por copia. Una lista que el worker cambia es una lista distinta de la tuya. Para compartir la memoria, usa los arreglos compartidos de más abajo.

## Bibliotecas dentro de un worker

Una función enviada a un worker puede usar las bibliotecas que el archivo trae con `use`. El propio worker carga la misma biblioteca, así que nada tiene que viajar con la función:

```velo
use parallel
use physics as ph

# la magnetización del modelo de Ising a seis temperaturas, una por núcleo
let curve = await parallel.map(fn(T) = ph.ising_2d(32, T, 400).magnetization,
                               [2.0, 2.1, 2.2, 2.3, 2.4, 2.5])
```

Tus archivos funcionan igual en esta computadora. En un clúster solo funcionan las bibliotecas de la propia VelloScript, porque las otras computadoras no tienen los archivos de tu programa. Una función que usa uno de tus archivos en un clúster lo dice, en lugar de fallar en otro lugar.

Los números aleatorios no piden nada especial: después de `random.seed(n)` en el programa, cada elemento de `parallel.map` recibe números propios, iguales en cada ejecución y con cualquier cantidad de núcleos. Mira [Investigación confiable](research.html).

## Repartir un rango de números: `parallel.ranges`

La mayor parte del cálculo pesado es un bucle de `start` a `end`. `parallel.ranges(start, end, f, ...args)` corta ese rango en una parte por worker. Cada worker ejecuta `f(part_start, part_end, ...args)` y devuelve un valor. Recibes la lista de esos valores:

```velo
use parallel

# cuenta los primos menores que 200 000, repartidos entre todos los núcleos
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

Una función con nombre, como `count_primes`, también funciona, siempre que siga la regla de arriba.

## Memoria compartida: `parallel.floats`, `ints`, `bytes`

`parallel.floats(n)`, `parallel.ints(n)` y `parallel.bytes(n)` crean un bloque de `n` números que todos los workers de esta computadora leen y escriben directamente, sin copias. Úsalos como listas:

```velo
use parallel

let grid = parallel.floats(8)
await parallel.ranges(0, 8, fn(start, end, g) {
  for i in start..end { g[i] = i * 1.5 }
  return nil
}, grid)
print(list(grid))
```

| Función | Cada elemento | Límites |
|---|---|---|
| `parallel.floats(n)` | número decimal de 64 bits | cualquier número |
| `parallel.ints(n)` | número entero de 32 bits | -2 147 483 648 a 2 147 483 647 |
| `parallel.bytes(n)` | número entero de 8 bits | 0 a 255 |

Dos workers no deben escribir en el mismo elemento al mismo tiempo con `=`, o uno de los cambios se puede perder. Da a cada worker su parte del bloque, como hace `ranges`. Cuando varios workers deben cambiar el mismo número, como un contador, usa las funciones atómicas, que nunca pierden un cambio:

```velo
use parallel

let counter = parallel.ints(1)
await parallel.ranges(0, 10000, fn(start, end, c) {
  for i in start..end { parallel.add(c, 0, 1) }
  return nil
}, counter)
print(parallel.load(counter, 0))   # siempre 10000
```

## Pools: elegir la cantidad de workers

`parallel.map`, `ranges` y `each` usan un mismo pool, con un worker por núcleo. Crea tu propio pool para elegir el tamaño, o para mantener el trabajo pesado lejos del pool común:

```velo
use parallel

let pool = parallel.pool(2)              # dos workers
print(pool)
print(await pool.each(fn(id, count) => "worker {id} of {count}"))
pool.close()                             # detiene los workers cuando termines
```

| Función | Qué hace |
|---|---|
| `parallel.cpus()` | cantidad de núcleos de la CPU |
| `parallel.pool(n)` | un pool de `n` workers (por defecto: uno por núcleo) |
| `pool.map(f, items)` | `f(item)` para cada elemento, con los resultados en orden |
| `pool.ranges(start, end, f, ...args)` | reparte `start..end`, un resultado por parte |
| `pool.each(f, ...args)` | `f(worker_number, workers, ...args)` una vez en cada worker |
| `pool.close()` | detiene los workers |
| `parallel.add(a, i, v)`, `load(a, i)`, `store(a, i, v)` | cambios atómicos en `ints` compartidos |
| `parallel.in_worker()`, `parallel.worker_id()` | si este código se ejecuta en un worker, y en cuál |

Los workers arrancan la primera vez que usas un pool, y eso tarda unos milisegundos. El programa termina normalmente cuando acaba su trabajo, aunque haya un pool abierto.

## Ejemplo: el modelo de Ising en todos los núcleos

El modelo de Ising es una cuadrícula de imanes diminutos (espines), cada uno apuntando hacia arriba (+1) o hacia abajo (-1), a una temperatura T. Los vecinos que apuntan al mismo lado tienen menos energía. El algoritmo de Metropolis visita cada espín y lo invierte cuando eso baja la energía, o con probabilidad e<sup>-ΔE/T</sup> cuando la sube. Por debajo de T ≈ 2,27 los espines se alinean (un imán); por encima quedan al azar.

Para ejecutarlo en paralelo, pinta la cuadrícula como un tablero de ajedrez. Un espín blanco solo toca espines negros, así que todos los blancos se pueden actualizar al mismo tiempo, y después todos los negros. Las filas se reparten entre los núcleos, y la cuadrícula está en la memoria compartida:

```velo
use parallel
use math

# un color de las filas start..end; se ejecuta dentro de un worker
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
let s = parallel.ints(n * n, 1)          # todos los espines hacia arriba
for sweep in 0..50 {
  await parallel.ranges(0, n, update_rows, s, n, 0, 1.0 / 2.0)   # casillas blancas
  await parallel.ranges(0, n, update_rows, s, n, 1, 1.0 / 2.0)   # casillas negras
}
print("magnetization: {abs(sum(s)) / len(s):.3f}")
```

El programa completo, que compara el tiempo de un núcleo con el de todos, está en el repositorio en [examples/20_ising.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/20_ising.velo):

```
velo run --release examples/20_ising.velo 1024 50 2.0
```

En una computadora de 4 núcleos muestra algo así:

```
Ising model: 1024 x 1024 grid, 50 sweeps, T = 2, 4 CPU cores
1 core:       1142.5 ms   magnetization 0.002
4 cores:       464.3 ms   magnetization 0.026
speed-up: 2.46x
```

Los tipos escritos en el código (`s: [int]`, `n: int`) le dicen al compilador que los números son números, y así genera código más rápido (mira [Hacer más rápidos los programas](optimizing.html)). La mejora no es exactamente 4, porque los workers se esperan entre un color y otro y comparten el acceso a la memoria. Las cuadrículas pequeñas van más lentas en paralelo: por debajo de unos 256 × 256, arrancar el trabajo cuesta más de lo que ahorra.

## Varias computadoras: `velo worker` y `parallel.cluster`

Para usar varias computadoras, inicia un servidor de trabajo en cada una:

```
velo worker --host 0.0.0.0 --token my-secret-token-123
```

Muestra su dirección y su token, y presta todos sus núcleos. Opciones:

| Opción | Significado |
|---|---|
| `--host 0.0.0.0` | escucha en todas las tarjetas de red. Sin ella, solo se conecta esta computadora (`127.0.0.1`) |
| `--port 7070` | el puerto (7070 por defecto) |
| `--token T` | el secreto, de al menos 12 caracteres; sin él, se crea uno al azar |
| `--cert cert.pem --key key.pem` | usa HTTPS, para que el token y los programas viajen cifrados |
| `--workers N` | cuántos núcleos prestar |

En la computadora principal, `parallel.cluster` recibe la lista de direcciones y el token, y tiene los mismos `map` y `ranges` que un pool. Cada computadora recibe una parte del trabajo y la reparte otra vez entre sus núcleos:

```velo
use parallel

fn run_on_cluster() {
  let cluster = parallel.cluster(["192.168.0.11:7070", "192.168.0.12:7070"], token: "my-secret-token-123")
  return cluster
}
print(run_on_cluster())
# después: await cluster.map(f, items), await cluster.ranges(0, n, f), await cluster.info()
```

La memoria no se comparte entre computadoras. Los arreglos compartidos se copian al enviarlos, y los cambios hechos en otra computadora no vuelven, así que devuelve los resultados desde la función. El trabajo que mejor se adapta a un clúster son muchas partes independientes, como la misma simulación a muchas temperaturas o con muchas semillas aleatorias. La función puede usar las bibliotecas de la propia VelloScript (`use velloscience`, `use chemistry`, `use medicine`, `use velloquantum`): toda computadora que ejecuta `velo worker` las tiene, y compila las que nombra una tarea antes de ejecutarla. [libs/science/science_cluster_demo.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/libs/science/science_cluster_demo.velo) recorre temperaturas, candidatos a fármaco y velocidades de reacción de esta forma.

[examples/21_ising_cluster.velo](https://github.com/iagolirapasssos/velo-lang/blob/main/examples/21_ising_cluster.velo) ejecuta el modelo de Ising a 16 temperaturas, una por tarea, y dibuja la curva de magnetización. Usa todos los núcleos de esta computadora, o un clúster cuando le das un token y direcciones:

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

### Seguridad

Un servidor de trabajo ejecuta cualquier función de VelloScript que reciba con el token correcto, con los mismos permisos de quien lo inició. Por eso:

- Un worker escucha solo en su propia computadora, a menos que pongas `--host`.
- Usa un token largo y secreto. Si no das ninguno, `velo worker` crea uno al azar. El token se compara en tiempo constante, y una dirección que envía 10 tokens equivocados en un minuto queda rechazada por un minuto.
- Usa `--cert` y `--key` (HTTPS) cuando el worker escucha en una red: sin ellos el token viaja sin cifrar. Después usa direcciones `https://` en `parallel.cluster`. Sin certificado, quédate en una red de confianza, una VPN o un túnel SSH.
- Detén el servidor (Ctrl+C) cuando termines.

Para un certificado de prueba: `openssl req -x509 -newkey rsa:2048 -nodes -keyout key.pem -out cert.pem -days 365 -subj "/CN=velo-worker"`. Un certificado autofirmado debe ser aceptado en la computadora principal (en Node.js: `NODE_EXTRA_CA_CERTS=cert.pem`).

## Dónde funciona parallel

| Dónde | Núcleos usados |
|---|---|
| `velo run` y programas hechos con `velo build` (Node.js) | todos |
| Ejecutables hechos con `velo build --exe` | todos |
| El playground y las páginas web (`velo.js`) | uno: el trabajo se hace en orden, con los mismos resultados |
| `parallel.cluster` | el cliente funciona donde funcione `fetch`; los servidores necesitan `velo worker` |

## Páginas relacionadas

- [Programación asíncrona](async.html): `await` y promesas
- [Memoria](memory.html): bloques de números con `mem`
- [Hacer más rápidos los programas](optimizing.html): tipos y `--release`
