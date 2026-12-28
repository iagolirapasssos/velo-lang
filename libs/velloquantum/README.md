# velloquantum — quantum computing in VelloScript

`use velloquantum` gives VelloScript the core of [Qiskit](https://www.ibm.com/quantum/qiskit) — `QuantumCircuit`, `Statevector`, `AerSimulator`, `Result` and a library of quantum algorithms — rewritten in VelloScript, with only the standard modules `math`, `random` and `text`.

## Credits

This library follows the design and the API of **Qiskit**, created by **IBM** and the Qiskit community: https://github.com/Qiskit/qiskit (Qiskit is released under the Apache License 2.0).

The code here is a new implementation written in VelloScript; it contains no code from Qiskit. "Qiskit" is a trademark of IBM. That is why this library has its own name. It is independent and is not made or endorsed by IBM or the Qiskit project.

## What is included

- **`Complex`**: complex numbers with `+`, `-`, `*`, `==`, conjugate, modulus and `cpx_exp`
- **`QuantumCircuit`**: 1-qubit gates `id`, `x`, `y`, `z`, `h`, `s`, `sdg`, `t`, `tdg`, `sx`, `sxdg`, `rx`, `ry`, `rz`, `p`, `u`; multi-qubit gates `cx`/`cnot`, `cy`, `cz`, `ch`, `cp`, `crx`, `cry`, `crz`, `swap`, `ccx`/`toffoli`, `cswap`/`fredkin`, `rzz`, `mcx`, `mcz`; `barrier`, `measure`, `measure_all`, `compose`, `inverse`, `depth`, `size` and `draw` (ASCII)
- **`Statevector`**: exact evolution of 2^n amplitudes (Qiskit's little-endian order), `probabilities`, `probabilities_dict`, `qubit_probabilities`, `expectation_z`, `bloch_vector`, `inner`, `fidelity`, `sample_counts`, `to_dirac`
- **`AerSimulator` and `Result`**: exact simulation and sampling by `shots` (`get_counts`, `get_statevector`, `probabilities`)
- **Algorithms**: `bell_state`, `ghz_state`, `qft`, `iqft`, `grover_search`, `deutsch_jozsa`, `quantum_teleportation`

## Use

```velo
use velloquantum

let qc = velloquantum.bell_state("phi+")
qc.measure_all()
print(qc.draw())
print(velloquantum.simulator().run(qc, 1024, 42).get_counts())
```

Tests and a tour: `velo run libs/velloquantum/velloquantum_test.velo` and `velo run libs/velloquantum/velloquantum_demo.velo`

Until version 1.6.9 this library was called `qiskit`; `use qiskit` still loads it.

The VelloScript version is part of VelloScript and uses the Apache License 2.0: see [LICENSE](../../LICENSE).
