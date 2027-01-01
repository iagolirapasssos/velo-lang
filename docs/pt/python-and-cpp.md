<!-- translated from docs/python-and-cpp.md, sha256 6959a59ee042e78d -->

# Python e C++ no mesmo programa

O Python tem as bibliotecas de ciência e de dados. O C++ tem a velocidade. Um programa em VelloScript pode usar os dois e passar os valores de um para o outro. Esta página tem quatro programas completos, do mais simples ao que serve para dados grandes.

Como cada linguagem funciona sozinha está em [Interoperabilidade](interop.html), e como instalar as bibliotecas, em [Usar bibliotecas de outras linguagens](libraries.html).

## Como os valores viajam

| De | Para | Como |
|---|---|---|
| VelloScript | Python | os nomes em `extern py(a, b)`: números, texto, verdadeiro/falso, listas e mapas |
| Python | VelloScript | a variável `result` |
| VelloScript | C++ | os nomes em `extern cpp(a, b)`: números, texto, verdadeiro/falso, e listas de números ou de texto |
| C++ | VelloScript | o que o programa mostra, como texto: `text.words()` e `float(x)` fazem os números |
| dados grandes, qualquer lado | qualquer lado | um arquivo, como no último programa |

O Python e o C++ nunca conversam direto: a VelloScript fica no meio e sabe o que cada um entregou.

É preciso ter o Python 3 e um compilador de C++. Os programas rodam no terminal, e não no navegador, por causa do C++. Eles estão no repositório, em [`examples/python-cpp`](https://github.com/iagolirapasssos/velo-lang/tree/main/examples/python-cpp).

```sh
pip install numpy matplotlib pandas
sudo apt install g++ libsqlite3-dev
velo run spring.velo
VELO_CXXFLAGS="-lsqlite3" velo run sensors.velo
```

## Dados: nada para instalar além das duas linguagens

O C++ joga dois dados um milhão de vezes. O Python compara as contagens com frações exatas. A VelloScript mostra a tabela.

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

## Uma mola: NumPy e Matplotlib

O C++ resolve a equação do movimento passo a passo. O NumPy acha a frequência com uma transformada de Fourier, e o Matplotlib salva o gráfico.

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

## Sensores: SQLite no C++ e pandas no Python

Uma biblioteca de cada lado. O programa em C++ usa a biblioteca SQLite para gravar um banco de dados, e o pandas o lê. A opção `-lsqlite3` diz ao compilador para usar a biblioteca.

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

## Uma imagem grande: dados em arquivos

O NumPy faz uma imagem com um milhão de números, o C++ a suaviza 50 vezes, e o Python salva o resultado. Os números vão num arquivo, do jeito que o computador os guarda, e nunca viram texto.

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

O programa em C++ é um arquivo separado, `blur.cpp`:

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

## De que jeito passar os dados

Os valores em `extern cpp(...)` viram parte do programa em C++, e por isso **cada conjunto novo de valores compila de novo**. Num laço, ou com uma lista longa, é isso que demora. `use cpp "./arquivo.cpp"` compila uma vez só e aceita quaisquer argumentos.

| Para passar | C++, dados novos | C++, os mesmos dados de antes | Python |
|---|---|---|---|
| 1.000 números | 456 ms | 3 ms | 24 ms |
| 10.000 números | 550 ms | 6 ms | 20 ms |
| 100.000 números | 767 ms | 35 ms | 48 ms |

Um milhão de números num arquivo, ida e volta, com `use cpp`: cerca de 20 ms. Tempos de uma execução num computador Linux com 2 núcleos; os seus serão diferentes.

- **Poucos valores, que não mudam:** `extern cpp(a, b)`.
- **Valores que mudam a cada vez:** `use cpp "./arquivo.cpp" as ferramenta` e `ferramenta.run(a, b)`.
- **Dados grandes:** um arquivo, com o nome dele passado em `run`.

Cada `extern py` abre o Python de novo e carrega de novo as bibliotecas. Ponha o trabalho de uma etapa num bloco só, em vez de chamar funções pequenas muitas vezes.

## Erros comuns

- **Um número do NumPy volta como texto.** Os inteiros do NumPy e do pandas não são números comuns do Python. Escreva `int(x)` ou `float(x)`, e `x.tolist()` para os vetores, antes de `result`.
- **Faltam dígitos nos números do C++.** O `cout` mostra 6 dígitos. Escreva antes `cout << setprecision(17);`.
- **`undefined reference to sqlite3_open`.** Falta a opção da biblioteca em `VELO_CXXFLAGS`.
- **O programa vai para outro computador.** O Python e as bibliotecas dele precisam estar lá, e um compilador de C++ também, mesmo para um [executável](executables.html).

Se você só quer velocidade, experimente antes o [`@native`](native.html): números e listas na própria VelloScript, sem nada para instalar.
