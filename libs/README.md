# Libraries written in Velo

These libraries are written in Velo itself. They come with the `velo` command, with executables made by `velo build --exe`, and with the web playground. Load one by name, like a standard module:

```velo
use qiskit
use pygame
use capacitor
use validate
use neural
```

| Library | Folder | Based on | Original authors | Original license |
|---|---|---|---|---|
| `capacitor` | [capacitor/](capacitor/) | [Capacitor](https://github.com/ionic-team/capacitor) | Ionic team (Drifty Co.) and contributors | MIT |
| `pygame` | [pygame/](pygame/) | [pygame](https://github.com/pygame/pygame) | Pete Shinners and the pygame community | LGPL 2.1 |
| `qiskit` | [qiskit/](qiskit/) | [Qiskit](https://github.com/Qiskit/qiskit) | IBM and the Qiskit community | Apache 2.0 |
| `learn`, `neural`, `vision`, `hearing`, `language`, `agents` | [offline-ai/](offline-ai/) | original: AI that runs on the device, without internet | | |
| `scipy`, `physics`, `chemistry`, `biology`, `medicine` | [science/](science/) | [SciPy](https://scipy.org), [Cephes](https://www.netlib.org/cephes/), [Biopython](https://biopython.org), [lifelines](https://lifelines.readthedocs.io), [chempy](https://github.com/bjodah/chempy) | the SciPy, Biopython, lifelines and chempy communities; Stephen L. Moshier (Cephes) | BSD-3, BSD-2, MIT, Biopython License Agreement |
| `tightbinding` | [tightbinding/](tightbinding/) | original: the tight-binding method for materials, with published parameters credited in each model | | |
| `validate`, `fraction`, `complex`, `cache`, `markdown`, `cli`, `trie` | [extra/](extra/) | original | | |

`physics` moved from `extra/` to `science/`; `use physics` is unchanged.

Each folder's README has the credits, what is included and the tests. These libraries are independent projects: they are not made or endorsed by the authors of the originals. See also [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

In a web page, the libraries are read from `velo-libs.json`, which sits next to `velo.js`.
