<!-- translated from docs/libraries.md, sha256 6380c9e4ccd59570 -->

# Usar bibliotecas de otros lenguajes

VelloScript tiene 52 módulos estándar propios (mira la [biblioteca estándar](stdlib.html)). Cuando necesites otra cosa, usa una biblioteca escrita para JavaScript, Python o C++. Esta página muestra cómo instalar y usar cada una, paso a paso. [Interoperabilidad](interop.html) explica cómo trabajan juntos los lenguajes.

## JavaScript (paquetes npm)

Hay más de dos millones de paquetes de JavaScript en [npm](https://www.npmjs.com).

1. Instala Node.js, que ya viene con `npm`.
2. En la carpeta de tu proyecto, instala el paquete:

   ```sh
   npm install dayjs
   ```

3. Usa el paquete con `use js`:

   ```velo
   use js "dayjs" as dayjs
   print(dayjs().add(7, "day").format("DD/MM/YYYY"))
   ```

Notas:

- Usa el nombre que está en la página del paquete. Los nombres con ámbito funcionan: `use js "@scope/name" as x`.
- Los módulos de Node.js no necesitan instalación: `use js "node:crypto" as crypto`.
- En el navegador (el playground y las páginas web), los paquetes se cargan desde esm.sh, así que no hay nada que instalar.
- `velo build --exe` pone los paquetes dentro del ejecutable.
- Las clases de JavaScript funcionan como las de VelloScript. VelloScript pone el `new` por ti: `let d = Date()`.
- Las funciones que devuelven una promesa necesitan `await`: `let data = await api.load()`.

## Python (paquetes pip)

1. Instala Python 3.
2. Instala el paquete con pip:

   ```sh
   pip install numpy
   ```

3. Usa el paquete con `use py`, o escribe Python dentro de un bloque `extern py`:

   ```velo
   use py "numpy" as np
   print(np.mean([1, 2, 3, 4]))

   let data = [3, 1, 4, 1, 5, 9]
   let stats = extern py(data) {
     import statistics
     result = {"mean": statistics.mean(data), "stdev": statistics.stdev(data)}
   }
   print(stats["mean"])
   ```

Notas:

- Los valores pasan entre VelloScript y Python como JSON: números, textos, verdadero/falso, listas y mapas. Para usar un objeto de Python que no sea uno de esos (un DataFrame, una imagen), haz el trabajo dentro de un solo bloque `extern py` y devuelve un valor simple en `result`.
- Para usar un entorno virtual o un Python específico, define `VELO_PYTHON`:

  ```sh
  python3 -m venv .venv
  .venv/bin/pip install pandas
  VELO_PYTHON=.venv/bin/python velo run app.velo        # Linux y macOS
  set VELO_PYTHON=.venv\Scripts\python.exe              # Windows
  ```

- En el navegador, Python se ejecuta con Pyodide, que incluye numpy, pandas y muchos más. Allí, pon `await` antes de las llamadas: `await np.mean([1, 2])`.

## C++

1. Instala un compilador: `g++` (Linux: `sudo apt install g++`; Windows: MSYS2 o MinGW) o `clang++` (macOS: `xcode-select --install`).
2. Escribe C++ dentro de VelloScript, o déjalo en un archivo `.cpp`.

Dentro de VelloScript:

```velo
let values = [5, 3, 8, 1]
let biggest = extern cpp(values) {
  cout << *max_element(values.begin(), values.end());
}
print(biggest)
```

En un archivo aparte, un programa con `main` que lee los argumentos que recibe:

```velo
use cpp "./tools.cpp" as tools
print(tools.run("hello", 3))
```

El texto que imprime el programa vuelve como resultado.

### Bibliotecas y opciones del compilador

Las bibliotecas de C++ se instalan con el gestor de paquetes de tu sistema y necesitan opciones para que el compilador las encuentre. Pon las opciones en `VELO_CXXFLAGS`:

```sh
sudo apt install libsqlite3-dev
VELO_CXXFLAGS="-lsqlite3" velo run app.velo
```

```velo
extern cpp {
  #include <sqlite3.h>
  int main() {
    cout << "SQLite " << sqlite3_libversion() << endl;
    return 0;
  }
}
```

Más opciones, todas en una sola línea: `-I/path/include` (cabeceras), `-L/path/lib` (carpeta de bibliotecas), `-lname` (biblioteca), `-O3` (más optimización). Elige el compilador con `CXX`, por ejemplo `CXX=clang++`.

Las bibliotecas que son solo cabeceras, como [nlohmann/json](https://github.com/nlohmann/json), solo necesitan la carpeta de cabeceras: `VELO_CXXFLAGS="-I./include"`.

## Cuál elegir

| Necesitas | Mejor opción |
|---|---|
| Web, archivos, fechas, red, interfaz | las bibliotecas de VelloScript, después npm |
| Ciencia de datos, aprendizaje automático, hojas de cálculo | `ai`, `stats` y `csv` de VelloScript, después Python (numpy, pandas, scikit-learn) |
| Cálculo pesado, juegos, hardware, la mayor velocidad | C++ |
| Un programa que funcione en cualquier lugar con un solo archivo | VelloScript y npm (los dos van dentro del ejecutable) |

Programas completos que usan los dos juntos: [Python y C++ en el mismo programa](python-and-cpp.html).
