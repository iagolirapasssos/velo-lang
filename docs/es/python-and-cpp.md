<!-- translated from docs/python-and-cpp.md, sha256 6959a59ee042e78d -->

# Python y C++ en el mismo programa

Python tiene las bibliotecas de ciencia y de datos. C++ tiene la velocidad. Un programa en VelloScript puede usar los dos y pasar los valores de uno a otro. Esta página tiene cuatro programas completos, del más simple al que sirve para datos grandes.

Cómo funciona cada lenguaje por separado está en [Interoperabilidad](interop.html), y cómo instalar las bibliotecas, en [Usar bibliotecas de otros lenguajes](libraries.html).

## Cómo viajan los valores

| De | A | Cómo |
|---|---|---|
| VelloScript | Python | los nombres en `extern py(a, b)`: números, texto, verdadero/falso, listas y mapas |
| Python | VelloScript | la variable `result` |
| VelloScript | C++ | los nombres en `extern cpp(a, b)`: números, texto, verdadero/falso, y listas de números o de texto |
| C++ | VelloScript | lo que muestra el programa, como texto: `text.words()` y `float(x)` hacen los números |
| datos grandes, cualquier lado | cualquier lado | un archivo, como en el último programa |

Python y C++ nunca hablan directamente: VelloScript queda en el medio y sabe qué entregó cada uno.

Hacen falta Python 3 y un compilador de C++. Los programas se ejecutan en la terminal, y no en el navegador, a causa de C++. Están en el repositorio, en [`examples/python-cpp`](https://github.com/iagolirapasssos/velo-lang/tree/main/examples/python-cpp).

```sh
pip install numpy matplotlib pandas
sudo apt install g++ libsqlite3-dev
velo run spring.velo
VELO_CXXFLAGS="-lsqlite3" velo run sensors.velo
```

## Dados: nada que instalar además de los dos lenguajes

C++ tira dos dados un millón de veces. Python compara las cuentas con fracciones exactas. VelloScript muestra la tabla.

```velo
# C++ and Python in the same program: C++ throws the dice, Python checks if they are fair.
# Needs g++ or clang++, and Python 3. Nothing else to install. (web: no)
let throws = 1_000_000

# 1. C++ does the heavy loop. What it prints is the value of the block
let text = extern cpp(throws) {
  #include <random>
  int main() {
    mt19937 dice(42);
    vector<long long> count(13, 0);
    for (long long i = 0; i < throws; i++) count[dice() % 6 + 1 + dice() % 6 + 1]++;
    for (int sum = 2; sum <= 12; sum++) cout << count[sum] << " ";
  }
}
let counts = [int(x) for x in text.words()]

# 2. Python gets the list and gives back a map
let answer = extern py(counts, throws) {
  from fractions import Fraction
  chance = [Fraction(6 - abs(s - 7), 36) for s in range(2, 13)]
  expected = [float(c * throws) for c in chance]
  chi2 = sum((n - e) ** 2 / e for n, e in zip(counts, expected))
  result = {"chance": [str(c) for c in chance], "expected": expected, "chi2": chi2}
}

# 3. VelloScript shows the two together
for i, n in counts.entries() {
  print("{i + 2:>3}  {n:>7}  expected {answer["expected"][i]:>9.1f}  ({answer["chance"][i]})")
}
print("chi-square {answer["chi2"]:.2f}:", answer["chi2"] < 18.31 ? "the dice look fair" : "the dice look loaded")
```

```text
  2    27843  expected   27777.8  (1/36)
  ...
 12    27749  expected   27777.8  (1/36)
chi-square 15.15: the dice look fair
```

## Un resorte: NumPy y Matplotlib

C++ resuelve la ecuación del movimiento paso a paso. NumPy encuentra la frecuencia con una transformada de Fourier, y Matplotlib guarda el gráfico.

```velo
# A spring that slows down: C++ solves the motion, NumPy finds its frequency, Matplotlib draws it.
# pip install numpy matplotlib
let mass = 0.5
let stiffness = 80.0
let friction = 0.4
let step = 0.001
let steps = 20000

# C++: Runge-Kutta, 20 seconds of motion, one position for every 10 steps
let text = extern cpp(mass, stiffness, friction, step, steps) {
  auto pull = [&](double x, double v) { return (-stiffness * x - friction * v) / mass; };
  double x = 1, v = 0;
  cout << setprecision(12);
  for (int i = 0; i < steps; i++) {
    if (i % 10 == 0) cout << x << " ";
    double x1 = v, v1 = pull(x, v);
    double x2 = v + step / 2 * v1, v2 = pull(x + step / 2 * x1, v + step / 2 * v1);
    double x3 = v + step / 2 * v2, v3 = pull(x + step / 2 * x2, v + step / 2 * v2);
    double x4 = v + step * v3, v4 = pull(x + step * x3, v + step * v3);
    x += step / 6 * (x1 + 2 * x2 + 2 * x3 + x4);
    v += step / 6 * (v1 + 2 * v2 + 2 * v3 + v4);
  }
}
let positions = [float(x) for x in text.words()]
let dt = step * 10

# Python: the strongest frequency of the signal, and a graph in a file
let found = extern py(positions, dt) {
  import numpy as np
  import matplotlib
  matplotlib.use("Agg")  # no window, only the file
  import matplotlib.pyplot as plt

  x = np.array(positions)
  size = 2 ** 18  # more points than the signal: a finer frequency
  strength = np.abs(np.fft.rfft(x, size))
  frequency = np.fft.rfftfreq(size, dt)[strength.argmax()]

  plt.figure(figsize=(8, 3))
  plt.plot(np.arange(len(x)) * dt, x)
  plt.xlabel("time (s)")
  plt.ylabel("position (m)")
  plt.tight_layout()
  plt.savefig("spring.png", dpi=120)
  result = float(frequency)
}

# VelloScript: the exact answer, to compare
let exact = sqrt(stiffness / mass - (friction / (2 * mass)) ** 2) / (2 * pi)
print("frequency found: {found:.3f} Hz")
print("exact answer:    {exact:.3f} Hz")
print("graph: spring.png")
```

```text
frequency found: 2.013 Hz
exact answer:    2.012 Hz
graph: spring.png
```

## Sensores: SQLite en C++ y pandas en Python

Una biblioteca de cada lado. El programa en C++ usa la biblioteca SQLite para escribir una base de datos, y pandas la lee. La opción `-lsqlite3` le dice al compilador que use la biblioteca.

```velo
# The SQLite library of C++ writes 200,000 readings in a database, and pandas makes the summary.
# pip install pandas, and the SQLite library: sudo apt install libsqlite3-dev
# Run: VELO_CXXFLAGS="-lsqlite3" velo run sensors.velo
let readings = 200_000

extern cpp(readings) {
  #include <random>
  #include <cstdio>
  #include <sqlite3.h>
  int main() {
    remove("sensors.db");
    sqlite3* db;
    if (sqlite3_open("sensors.db", &db) != SQLITE_OK) { cerr << sqlite3_errmsg(db); return 1; }
    sqlite3_exec(db, "CREATE TABLE reading (sensor TEXT, hour INTEGER, celsius REAL); BEGIN", 0, 0, 0);
    sqlite3_stmt* add;
    sqlite3_prepare_v2(db, "INSERT INTO reading VALUES (?, ?, ?)", -1, &add, 0);
    const char* names[] = {"kitchen", "garden", "roof"};
    mt19937 rng(7);
    for (long long i = 0; i < readings; i++) {
      int s = rng() % 3, hour = rng() % 24;
      double noise = (rng() % 2001) / 1000.0 - 1;
      double celsius = 22 + s * 3 + (2 + s * 2) * sin((hour - 9) * M_PI / 12) + noise;
      sqlite3_bind_text(add, 1, names[s], -1, SQLITE_STATIC);
      sqlite3_bind_int(add, 2, hour);
      sqlite3_bind_double(add, 3, celsius);
      if (sqlite3_step(add) != SQLITE_DONE) { cerr << sqlite3_errmsg(db); return 1; }
      sqlite3_reset(add);
    }
    sqlite3_finalize(add);
    sqlite3_exec(db, "COMMIT", 0, 0, 0);
    sqlite3_close(db);
  }
}

let summary = extern py {
  import sqlite3
  import pandas as pd
  db = sqlite3.connect("sensors.db")
  table = pd.read_sql("SELECT * FROM reading", db)
  by_hour = table.groupby(["sensor", "hour"])["celsius"].mean()
  result = [
      {"sensor": name, "readings": int(len(group)), "mean": float(group["celsius"].mean()), "hottest": int(by_hour[name].idxmax())}
      for name, group in table.groupby("sensor")
  ]
}
for s in summary {
  print("{s["sensor"]:<8} {s["readings"]:>6} readings   mean {s["mean"]:.1f} °C   hottest at {s["hottest"]}:00")
}
```

```text
garden    66996 readings   mean 25.0 °C   hottest at 15:00
kitchen   66443 readings   mean 22.0 °C   hottest at 15:00
roof      66561 readings   mean 28.0 °C   hottest at 15:00
```

## Una imagen grande: datos en archivos

NumPy hace una imagen con un millón de números, C++ la suaviza 50 veces, y Python guarda el resultado. Los números van en un archivo, tal como los guarda el ordenador, y nunca se convierten en texto.

```velo
# A large image goes from NumPy to C++ and back in files, without becoming text.
# pip install numpy matplotlib. The C++ program is in blur.cpp, next to this file.
use cpp "./blur.cpp" as blur
let side = 1000
let times = 50

# Python makes the image: three circles, with noise
let before = extern py(side) {
  import numpy as np
  y, x = np.mgrid[0:side, 0:side] / side
  image = np.zeros((side, side))
  for cx, cy, r in [(0.3, 0.3, 0.15), (0.7, 0.4, 0.2), (0.45, 0.75, 0.12)]:
      image[(x - cx) ** 2 + (y - cy) ** 2 < r * r] = 1
  image += np.random.default_rng(1).normal(0, 0.5, image.shape)
  image.tofile("noisy.raw")
  result = float(image[:100, :100].std())
}

# C++ makes it smooth
let points = int(blur.run("noisy.raw", "smooth.raw", side, times))

# Python opens the answer and saves the two images side by side
let after = extern py(side) {
  import numpy as np
  import matplotlib
  matplotlib.use("Agg")
  import matplotlib.pyplot as plt
  noisy, smooth = (np.fromfile(name).reshape(side, side) for name in ["noisy.raw", "smooth.raw"])
  plt.imsave("blur.png", np.hstack([noisy, smooth]), cmap="gray", vmin=-0.5, vmax=1.5)
  result = float(smooth[:100, :100].std())
}
print("{points / 1_000_000:.0f} million points worked out in C++")
print("noise before {before:.3f}, after {after:.3f}")
print("images: blur.png")
```

El programa en C++ es un archivo aparte, `blur.cpp`:

```cpp
// blur INPUT OUTPUT SIDE TIMES: smooths a square image of doubles, kept in a file with nothing but the numbers
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <vector>
int main(int argc, char** argv) {
  if (argc != 5) { std::cerr << "blur INPUT OUTPUT SIDE TIMES"; return 1; }
  const size_t n = std::atoi(argv[3]), times = std::atoi(argv[4]);
  std::vector<double> a(n * n), b;
  FILE* in = std::fopen(argv[1], "rb");
  if (!in || std::fread(a.data(), sizeof(double), n * n, in) != n * n) { std::cerr << "cannot read " << argv[1]; return 1; }
  std::fclose(in);
  b = a;
  for (size_t t = 0; t < times; t++) {
    for (size_t i = 1; i + 1 < n; i++)
      for (size_t j = 1; j + 1 < n; j++)
        b[i * n + j] = (4 * a[i * n + j] + a[(i - 1) * n + j] + a[(i + 1) * n + j] + a[i * n + j - 1] + a[i * n + j + 1]) / 8;
    std::swap(a, b);
  }
  FILE* out = std::fopen(argv[2], "wb");
  if (!out || std::fwrite(a.data(), sizeof(double), n * n, out) != n * n) { std::cerr << "cannot write " << argv[2]; return 1; }
  std::fclose(out);
  std::cout << n * n * times;
}
```

```text
50 million points worked out in C++
noise before 0.491, after 0.079
images: blur.png
```

## De qué forma pasar los datos

Los valores en `extern cpp(...)` pasan a ser parte del programa en C++, y por eso **cada conjunto nuevo de valores se compila de nuevo**. En un bucle, o con una lista larga, eso es lo que tarda. `use cpp "./archivo.cpp"` compila una sola vez y acepta cualquier argumento.

| Para pasar | C++, datos nuevos | C++, los mismos datos de antes | Python |
|---|---|---|---|
| 1.000 números | 456 ms | 3 ms | 24 ms |
| 10.000 números | 550 ms | 6 ms | 20 ms |
| 100.000 números | 767 ms | 35 ms | 48 ms |

Un millón de números en un archivo, ida y vuelta, con `use cpp`: unos 20 ms. Tiempos de una ejecución en un ordenador Linux con 2 núcleos; los tuyos serán distintos.

- **Pocos valores, que no cambian:** `extern cpp(a, b)`.
- **Valores que cambian cada vez:** `use cpp "./archivo.cpp" as herramienta` y `herramienta.run(a, b)`.
- **Datos grandes:** un archivo, con su nombre pasado en `run`.

Cada `extern py` abre Python de nuevo y vuelve a cargar las bibliotecas. Pon el trabajo de una etapa en un solo bloque, en lugar de llamar muchas veces a funciones pequeñas.

## Errores comunes

- **Un número de NumPy vuelve como texto.** Los enteros de NumPy y de pandas no son números comunes de Python. Escribe `int(x)` o `float(x)`, y `x.tolist()` para los vectores, antes de `result`.
- **Faltan dígitos en los números de C++.** `cout` muestra 6 dígitos. Escribe antes `cout << setprecision(17);`.
- **`undefined reference to sqlite3_open`.** Falta la opción de la biblioteca en `VELO_CXXFLAGS`.
- **El programa va a otro ordenador.** Python y sus bibliotecas tienen que estar allí, y también un compilador de C++, incluso para un [ejecutable](executables.html).

Si solo quieres velocidad, prueba antes [`@native`](native.html): números y listas en el propio VelloScript, sin nada que instalar.
