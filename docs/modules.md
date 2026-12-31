# Modules

## Standard modules

```velo
use math
print(math.sqrt(2))

use math { sqrt, pi }        # import only some names
use collections { Queue as Q }
```

See the [standard library reference](stdlib.html) for every module.

## Your own files

Mark what other files may use with `pub`:

```velo
# geometry.velo
pub fn area(r) = pi * r * r
pub let UNIT = "cm"
```

```velo
# main.velo
use "./geometry" as geo
print(geo.area(2), geo.UNIT)
```

`velo run main.velo` and `velo build main.velo` compile every file the program uses.

### A file loaded only when it is needed

`use` at the top of a file loads the other file before the program starts. `await use "./editor"` as a value loads it when that line runs, and gives its `pub` names:

```velo
async fn open_editor(text) {
  let editor = await use "./editor"
  editor.open(text)
}
```

It works with JavaScript packages too (`await use js "three"`). In a page joined by [Vite](web.html), each file loaded this way becomes a download of its own.

### Files that use each other

Two files that use each other wait for each other. See [Circular modules](circular-modules.html) for the message and four ways to undo it.

## JavaScript, Python and C++ modules

```velo
use js "lodash" as _          # npm package (install with npm), or esm.sh in the browser
use js "node:fs" as nodefs    # Node.js built-in
use py "statistics" as st     # Python module
use cpp "./fast.cpp" as fast  # C++ program: fast.run(args...)
```

See [Interoperability](interop.html).
