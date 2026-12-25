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
| `validate`, `fraction`, `complex`, `cache`, `markdown`, `cli`, `physics`, `trie` | [extra/](extra/) | original | | |

Each folder's README has the credits, what is included and the tests. These libraries are independent projects: they are not made or endorsed by the authors of the originals. See also [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md).

In a web page, the libraries are read from `velo-libs.json`, which sits next to `velo.js`.
