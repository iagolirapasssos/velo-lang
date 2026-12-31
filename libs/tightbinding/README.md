# tightbinding

The tight-binding method for materials, written in VelloScript: from a list of atoms to bands, densities of states, light absorption, currents, forces, elastic constants, phonons and a written paper.

```
use tightbinding as tb

# a sheet of graphene and its levels at one k-point
let sheet = tb.build({kind: "crystal", prototype: "honeycomb", a: 2.46, elements: ["C"]})
let sys = tb.assemble(sheet, tb.MODELS["graphene-pz"])
print(tb.levels_at(sys, [0, 0, 0]).e)

# a whole study, configured with a plain map
let r = await tb.study({
  model: "graphene-pz",
  structure: {
    build: {kind: "nanotube", n: 8, m: 0, cells: 1},
    steps: [{op: "substitute", with: "N", count: 1, seed: 1}]
  },
  terms: {scc: true}
}, tb.local_pool())
print(r.gap, r.fermi)
```

## What it has

| File | |
|---|---|
| `tb_elements`, `tb_orbitals` | elements; bases s, pz, sp2, sp3, sp3s\*, sp3d5, sp3d5s\*, sp3d5f7 or written by hand; Slater-Koster rules for any l up to 3 |
| `tb_lattice`, `tb_build`, `tb_defects` | cells and neighbours; crystals, ribbons, flakes, nanotubes, tori, coils, cones, C60, ribbons and sheets of opened C60, scrolls, twisted layers, slabs, wires, dots; doping, vacancies, adatoms, strain |
| `tb_hamiltonian` | H(k) and S(k); constant, Harrison, exponential, Goodwin-Skinner-Pettifor, polynomial, NRL and tabulated hoppings; screening, crystal fields, electric and magnetic fields, spin-orbit coupling; `add_hoppings` and `edit_hoppings` for anything else |
| `tb_linalg`, `tb_kspace`, `tb_scf`, `tb_kpm` | eigenvalues, meshes and paths, self-consistent charges and Hubbard U with Broyden mixing, Chebyshev expansion for thousands of atoms |
| `tb_analysis`, `tb_transport`, `tb_mechanics` | densities, masses, optics, the shift current (off by default), Chern numbers; Landauer conductance and thermopower; energies, forces, relaxation, elastic constants, phonons |
| `tb_maps` | states on the atoms, bands over the whole zone, sweeps of the gap |
| `tb_kp` | carbon nanotubes in the k·p theory, with a magnetic field across or along them |
| `tb_huckel` | hoppings and overlaps worked out from the orbitals of 62 elements (extended Hückel), off in every model of a paper |
| `tb_atom`, `tb_arpes` | an atom solved with density functional theory, and what a photoemission (ARPES) detector sees of the bands, off by default |
| `tb_values` | reads and writes hoppings that were calculated elsewhere, one to a line |
| `tb_models` | 40 parameter sets, each with its paper, and any element from its orbitals |
| `tb_dft` | input files for SIESTA, Quantum ESPRESSO and VASP, in one zip |
| `tb_io`, `tb_export`, `tb_compare`, `tb_article` | XYZ, CIF, POSCAR, Wannier90, SKF, Quantum ESPRESSO, VASP and SIESTA bands; CSV, JSON, HDF5; errors against DFT; papers |
| `tb_config`, `tb_jobs` | configuration files in YAML or JSON; studies cut into jobs for many cores |

`tb.study(config, pool)` takes the same configuration as the [VelloTB IDE](https://github.com/iagolirapasssos/vello-tb), where [every option is described](https://github.com/iagolirapasssos/vello-tb/blob/main/docs/configuration.md).

## Tests

`velo run tightbinding_test.velo` checks the numbers against the papers that the parameters come from: silicon and germanium of Boykin, Klimeck and Oyafuso (2004), the semiconductors of Vogl, Hjalmarson and Dow (1983), carbon of Xu, Wang, Chan and Ho (1992), silicon of Bernstein et al. (2000), MoS2 of Roldán et al. (2014), phosphorene of Rudenko and Katsnelson (2014), and exact results such as Landau levels, Haldane's Chern number and Madelung's constant.

Tight binding is as good as its parameters. The parameters are published scientific values; cite their papers, listed in `tb_models.velo`, when you use them.
