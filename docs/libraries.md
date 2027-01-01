# Using libraries from other languages

VelloScript has 52 standard modules of its own (see the [standard library](stdlib.html)). When you need something else, use a library written for JavaScript, Python or C++. This page shows how to install and use them, step by step. [Interoperability](interop.html) explains how the languages work together.

## JavaScript (npm packages)

There are more than two million JavaScript packages on [npm](https://www.npmjs.com).

1. Install Node.js, which comes with `npm`.
2. In your project folder, install the package:

   ```sh
   npm install dayjs
   ```

3. Use it with `use js`:

   ```velo
   use js "dayjs" as dayjs
   print(dayjs().add(7, "day").format("DD/MM/YYYY"))
   ```

Notes:

- Use the name from the package's page. Scoped names work: `use js "@scope/name" as x`.
- Node.js modules need no install: `use js "node:crypto" as crypto`.
- In the browser (the playground and web pages), packages load from esm.sh, so there is nothing to install.
- `velo build --exe` puts the packages inside the executable.
- Classes from JavaScript work like VelloScript classes. VelloScript adds `new` for you: `let d = Date()`.
- Functions that return a promise need `await`: `let data = await api.load()`.

## Python (pip packages)

1. Install Python 3.
2. Install the package with pip:

   ```sh
   pip install numpy
   ```

3. Use it with `use py`, or write Python inside an `extern py` block:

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

Notes:

- Values cross between VelloScript and Python as JSON: numbers, text, true/false, lists and maps. To use a Python object that is not one of these (a DataFrame, an image), do the work inside one `extern py` block and return a plain value in `result`.
- To use a virtual environment or a specific Python, set `VELO_PYTHON`:

  ```sh
  python3 -m venv .venv
  .venv/bin/pip install pandas
  VELO_PYTHON=.venv/bin/python velo run app.velo        # Linux and macOS
  set VELO_PYTHON=.venv\Scripts\python.exe              # Windows
  ```

- In the browser, Python runs with Pyodide, which includes numpy, pandas and many others. Add `await` before calls there: `await np.mean([1, 2])`.

## C++

1. Install a compiler: `g++` (Linux: `sudo apt install g++`; Windows: MSYS2 or MinGW) or `clang++` (macOS: `xcode-select --install`).
2. Write C++ inside VelloScript, or keep it in a `.cpp` file.

Inside VelloScript:

```velo
let values = [5, 3, 8, 1]
let biggest = extern cpp(values) {
  cout << *max_element(values.begin(), values.end());
}
print(biggest)
```

In a separate file, a program with `main` that reads its arguments:

```velo
use cpp "./tools.cpp" as tools
print(tools.run("hello", 3))
```

The text the program prints comes back as the result.

### Libraries and compiler flags

C++ libraries are installed with your system's package manager and need flags to find them. Put the flags in `VELO_CXXFLAGS`:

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

More flags, all in one line: `-I/path/include` (headers), `-L/path/lib` (library folder), `-lname` (library), `-O3` (more optimization). Choose the compiler with `CXX`, for example `CXX=clang++`.

Header-only libraries such as [nlohmann/json](https://github.com/nlohmann/json) need only the include folder: `VELO_CXXFLAGS="-I./include"`.

## Which one to choose

| You need | Best choice |
|---|---|
| Web, files, dates, network, user interface | VelloScript's own libraries, then npm |
| Data science, machine learning, spreadsheets | VelloScript's `ai`, `stats` and `csv`, then Python (numpy, pandas, scikit-learn) |
| Heavy math, games, hardware, the fastest speed | C++ |
| A program that runs anywhere from one file | VelloScript and npm (both go inside the executable) |

Complete programs that use the two together: [Python and C++ in the same program](python-and-cpp.html).
