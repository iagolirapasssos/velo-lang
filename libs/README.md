# Libraries written in VelloScript

These libraries are written in VelloScript itself. They come with the `velo` command, with executables made by `velo build --exe`, and with the web playground. Load one by name, like a standard module:

```velo
use velloquantum
use vellogame
use vellomobile
use validate
use neural
```

| Library | Folder | Based on | Original authors | Original license |
|---|---|---|---|---|
| `vellomobile` | [vellomobile/](vellomobile/) | [Capacitor](https://github.com/ionic-team/capacitor) | Ionic team (Drifty Co.) and contributors | MIT |
| `vellogame` | [vellogame/](vellogame/) | [pygame](https://github.com/pygame/pygame) | Pete Shinners and the pygame community | LGPL 2.1 |
| `velloquantum` | [velloquantum/](velloquantum/) | [Qiskit](https://github.com/Qiskit/qiskit) | IBM and the Qiskit community | Apache 2.0 |
| `vellocv` | [vellocv/](vellocv/) | the function names and the behavior of [OpenCV](https://opencv.org); written from scratch | A. V. Hershey (strokes of the letters, public domain) | |
| `learn`, `neural`, `vision`, `ocr`, `hearing`, `language`, `agents` | [offline-ai/](offline-ai/) | original: AI that runs on the device, without internet | | |
| `velloscience`, `physics`, `chemistry`, `biology`, `medicine` | [science/](science/) | [SciPy](https://scipy.org), [Cephes](https://www.netlib.org/cephes/), [Biopython](https://biopython.org), [lifelines](https://lifelines.readthedocs.io), [chempy](https://github.com/bjodah/chempy) | the SciPy, Biopython, lifelines and chempy communities; Stephen L. Moshier (Cephes) | BSD-3, BSD-2, MIT, Biopython License Agreement |
| `tightbinding` | [tightbinding/](tightbinding/) | original: the tight-binding method for materials, with published parameters credited in each model, and density functional theory in plane waves, written after [eminus](https://github.com/wangenau/eminus) (Apache-2.0) and [DFTK.jl](https://github.com/JuliaMolSim/DFTK.jl) (MIT) | | |
| `vellocss` | [vellocss/](vellocss/) | original: a style sheet, themes and utility classes | | |
| `template`, `router`, `i18n`, `machine`, `cron`, `diff`, `semver` | [simple/](simple/) | original | | |
| `charts`, `frame`, `symbolic`, `solver`, `robotics`, `search`, `qrcode`, `jpeg`, `zip` | [advanced/](advanced/) | original; `qrcode` follows [QR Code generator](https://www.nayuki.io/page/qr-code-generator-library) | Project Nayuki (`qrcode`) | MIT (`qrcode`) |
| `validate`, `fraction`, `complex`, `cache`, `markdown`, `cli`, `trie` | [extra/](extra/) | original | | |

`physics` moved from `extra/` to `science/`; `use physics` is unchanged.

Before 1.7.0, `vellomobile`, `vellogame`, `velloquantum` and `velloscience` had the names of the projects they follow: `capacitor`, `pygame`, `qiskit` and `scipy`. Programs that use the old names keep working.

Each folder's README has the credits, what is included and the tests. These libraries are independent projects: they are not made or endorsed by the authors of the originals. See also [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

In a web page, the libraries are read from `velo-libs.json`, which sits next to `velo.js`.
