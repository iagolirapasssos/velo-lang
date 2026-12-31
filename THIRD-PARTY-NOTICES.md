# Third-party notices

VelloScript's libraries in [libs/](libs/) follow the design and the API of these projects. Thanks to their authors.

- **Capacitor** (`libs/vellomobile`, `use vellomobile`): by the Ionic team (Drifty Co.) and contributors. https://github.com/ionic-team/capacitor. MIT License, Copyright (c) 2017-present Drifty Co. The license text is in [libs/vellomobile/README.md](libs/vellomobile/README.md). Capacitor and Ionic are trademarks of Drifty Co.
- **pygame** (`libs/vellogame`, `use vellogame`): by Pete Shinners and the pygame community. https://www.pygame.org. GNU LGPL 2.1. The VelloScript library is a new implementation and contains no pygame code.
- **SciPy** (`libs/science/velloscience.velo`, and the numerical parts of `physics`, `chemistry`, `biology` and `medicine`): by the SciPy developers. https://scipy.org. BSD-3-Clause, Copyright (c) 2001-2002 Enthought, Inc. and 2003-2025 SciPy Developers. The VelloScript library was transcribed from SciPy's algorithms and checked against SciPy 1.18.1; it contains no SciPy code.
- **Cephes** (the special functions of `libs/science/velloscience.velo`, through SciPy's `xsf`): by Stephen L. Moshier. https://www.netlib.org/cephes/. BSD-3-Clause. The coefficients were read out of SciPy's headers; see [libs/science/tools/README.md](libs/science/tools/README.md).
- **Biopython** (`libs/science/biology.velo`): by the Biopython Contributors. https://biopython.org. Biopython License Agreement (and parts under BSD-3-Clause). The codon tables, the nearest-neighbour thermodynamics, the ProtParam tables and BLOSUM62 came from Biopython 1.89, against which the library is checked; it contains no Biopython code.
- **lifelines** (`libs/science/medicine.velo`): by Cameron Davidson-Pilon and contributors. https://lifelines.readthedocs.io. MIT License, Copyright (c) 2014-2025 Cameron Davidson-Pilon. The survival analysis was transcribed from lifelines 0.30.3 and checked against it.
- **chempy** (`libs/science/chemistry.velo`): by Björn Dahlgren and contributors. https://github.com/bjodah/chempy. BSD-2-Clause, Copyright (c) 2015-2025 Björn Dahlgren. The periodic table, formula parsing, reaction balancing and the water properties were transcribed from chempy 0.10.2 and checked against it.
- **Qiskit** (`libs/velloquantum`, `use velloquantum`): by IBM and the Qiskit community. https://github.com/Qiskit/qiskit. Apache License 2.0. The VelloScript library is a new implementation and contains no Qiskit code. Qiskit is a trademark of IBM.
- **QR Code generator** (`libs/advanced/qrcode.velo`, `use qrcode`): by Project Nayuki. https://www.nayuki.io/page/qr-code-generator-library. MIT License, Copyright (c) Project Nayuki. The tables of the standard and the order of the steps follow it. "QR Code" is a registered trademark of Denso Wave Incorporated.
- **STIX Two Math** (the font inside `libs/latex/latex_font.velo`): Copyright 2001-2021 The STIX Fonts Project Authors (https://github.com/stipub/stixfonts), with Reserved Font Name "TM Math". SIL Open Font License 1.1: the text is in [libs/latex/OFL.txt](libs/latex/OFL.txt). It is a smaller, changed copy with another name, Vello Math, under the same license.
- **Adobe Glyph List** (names of letters in `libs/pdf/pdf_tables.velo`): Copyright 2002-2019 Adobe (http://www.adobe.com/). https://github.com/adobe-type-tools/agl-aglfn. BSD-3-Clause.

## Inside VelloScript's runtime

- **noble-post-quantum** (`crypto.pq`): by Paul Miller. https://github.com/paulmillr/noble-post-quantum. MIT License, Copyright (c) 2024 Paul Miller (https://paulmillr.com). ML-KEM, ML-DSA, SLH-DSA and the X-Wing hybrid.
- **noble-ciphers** (`crypto.pq.seal`): by Paul Miller. https://github.com/paulmillr/noble-ciphers. MIT License, Copyright (c) 2022 Paul Miller (https://paulmillr.com). AES-256-GCM.
- **noble-hashes** and **noble-curves** (used by the two above): by Paul Miller. MIT License.

- **acorn** (`velo convert`): by Marijn Haverbeke and other contributors. https://github.com/acornjs/acorn. MIT License, Copyright (C) 2012-2022 by various contributors. It reads the JavaScript.

These are bundled into VelloScript's runtime file and executables. The MIT License text: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

The VelloScript libraries are independent projects and are not made or endorsed by these authors.
