# qiskit — quantum computing in Velo

`use qiskit` gives Velo the core of [Qiskit](https://www.ibm.com/quantum/qiskit) — `QuantumCircuit`, `Statevector`, `AerSimulator`, `Result` and a library of quantum algorithms — rewritten in Velo, with only the standard modules `math`, `random` and `text`.

## Credits

This library follows the design and the API of **Qiskit**, created by **IBM** and the Qiskit community: https://github.com/Qiskit/qiskit (Qiskit is released under the Apache License 2.0).

The code here is a new implementation written in Velo; it contains no code from Qiskit. "Qiskit" is a trademark of IBM. This Velo library is independent and is not made or endorsed by IBM or the Qiskit project.

## What is included

- **`Complex`**: complex numbers with `+`, `-`, `*`, `==`, conjugate, modulus and `cpx_exp`
- **`QuantumCircuit`**: 1-qubit gates `id`, `x`, `y`, `z`, `h`, `s`, `sdg`, `t`, `tdg`, `sx`, `sxdg`, `rx`, `ry`, `rz`, `p`, `u`; multi-qubit gates `cx`/`cnot`, `cy`, `cz`, `ch`, `cp`, `crx`, `cry`, `crz`, `swap`, `ccx`/`toffoli`, `cswap`/`fredkin`, `rzz`, `mcx`, `mcz`; `barrier`, `measure`, `measure_all`, `compose`, `inverse`, `depth`, `size` and `draw` (ASCII)
- **`Statevector`**: exact evolution of 2^n amplitudes (Qiskit's little-endian order), `probabilities`, `probabilities_dict`, `qubit_probabilities`, `expectation_z`, `bloch_vector`, `inner`, `fidelity`, `sample_counts`, `to_dirac`
- **`AerSimulator` and `Result`**: exact simulation and sampling by `shots` (`get_counts`, `get_statevector`, `probabilities`)
- **Algorithms**: `bell_state`, `ghz_state`, `qft`, `iqft`, `grover_search`, `deutsch_jozsa`, `quantum_teleportation`

## Use

```velo
use qiskit

let qc = qiskit.bell_state("phi+")
qc.measure_all()
print(qc.draw())
print(qiskit.simulator().run(qc, 1024, 42).get_counts())
```

Tests and a tour: `velo run libs/qiskit/qiskit_test.velo` and `velo run libs/qiskit/qiskit_demo.velo`

The Velo version is part of Velo and uses the Velo license (PSF-2.0, adapted): see [LICENSE](../../LICENSE).
