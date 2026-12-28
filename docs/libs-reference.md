# Reference of the VelloScript libraries

Every function, class and value of the [libraries written in VelloScript](velo-libs.html), which you load by name: `use physics`. In the calls, `= value` marks an argument that you can leave out. `tightbinding` has [its own pages](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

| Library | What it is for |
|---|---|
| [`velloscience`](#velloscience) | Numerical methods for science, after SciPy. |
| [`physics`](#physics) | Physics: constants, mechanics, orbits, relativity, quantum and statistical mechanics, electromagnetism, waves. |
| [`chemistry`](#chemistry) | Chemistry: elements, formulas, reactions, thermodynamics, acids and bases, kinetics. |
| [`biology`](#biology) | Biology: sequences, proteins, alignment, trees, populations, gene expression, networks. |
| [`medicine`](#medicine) | Medical statistics, to study and research. |
| [`velloquantum`](#velloquantum) | Quantum circuits, after Qiskit. |
| [`vellogame`](#vellogame) | 2D games, after pygame. |
| [`vellomobile`](#vellomobile) | Mobile apps, after Capacitor. |
| [`learn`](#learn) | Learning from examples, without internet. |
| [`neural`](#neural) | Small neural networks for pictures, sounds and numbers. |
| [`vision`](#vision) | Movement, colors, gestures and drawings, from pictures. |
| [`hearing`](#hearing) | Notes, claps, and words and noises that you teach. |
| [`language`](#language) | Text in English, Portuguese and Spanish, without internet. |
| [`agents`](#agents) | Characters that learn by playing. |
| [`validate`](#validate) | Check e-mails, addresses, documents and forms. |
| [`fraction`](#fraction) | Exact fractions. |
| [`complex`](#complex) | Complex numbers. |
| [`cache`](#cache) | Keep results to use again. |
| [`markdown`](#markdown) | Markdown to HTML. |
| [`cli`](#cli) | Command line arguments. |
| [`trie`](#trie) | Find words by how they start. |

## velloscience

Numerical methods for science, after SciPy.

```velo
use velloscience
```

| How to use it | What it does |
|---|---|
| `velloscience.c` | speed of light in vacuum, m/s |
| `velloscience.h` | Planck constant, J s |
| `velloscience.hbar` | reduced Planck constant, J s |
| `velloscience.G` | constant of gravitation |
| `velloscience.e` | elementary charge, C |
| `velloscience.k` | Boltzmann constant, J/K |
| `velloscience.N_A` | Avogadro constant, 1/mol |
| `velloscience.R` | molar gas constant, J/(mol K) |
| `velloscience.F` | Faraday constant, C/mol |
| `velloscience.m_e` | electron mass, kg |
| `velloscience.m_p` | proton mass, kg |
| `velloscience.u` | atomic mass constant, kg |
| `velloscience.sigma` | Stefan-Boltzmann constant |
| `velloscience.epsilon_0` | vacuum permittivity, F/m |
| `velloscience.mu_0` | vacuum permeability, N/A² |
| `velloscience.g` | standard gravity, m/s² |
| `velloscience.atm` | standard atmosphere, Pa |
| `velloscience.zero_Celsius` | 0 °C in kelvin |
| `velloscience.physical_constant(name)` | any CODATA constant by name: `{value, unit, uncertainty}` |
| `velloscience.gamma(x)` | the gamma function |
| `velloscience.gammaln(x)` | logarithm of the gamma function |
| `velloscience.beta(a, b)` | the beta function |
| `velloscience.betaln(a, b)` | logarithm of the beta function |
| `velloscience.erf(x)` | the error function |
| `velloscience.erfc(a)` | 1 minus the error function, without losing digits |
| `velloscience.ndtr(a)` | area under the standard normal curve up to `a` |
| `velloscience.ndtri(y0)` | the point whose area `ndtr` is `y0` |
| `velloscience.gammainc(a, x)` | incomplete gamma function P(a, x) |
| `velloscience.gammaincc(a, x)` | its complement Q(a, x) = 1 - P(a, x) |
| `velloscience.betainc(aa, bb, xx)` | incomplete beta function |
| `velloscience.brentq(f, a, b, xtol = 2e-12, rtol = 8.881784197001252e-16, maxiter = 200)` | a root of `f` between `a` and `b`, where it changes sign |
| `velloscience.minimize(f, x0, xatol = 1e-4, fatol = 1e-4, maxiter = nil, adaptive = false)` | the smallest value of a function of several variables (Nelder-Mead) |
| `velloscience.solve(a, b)` | the `x` of a system of linear equations |
| `velloscience.det(a)` | determinant |
| `velloscience.inv(a)` | inverse of a matrix |
| `velloscience.matmul(a, b)` | matrix multiplication |
| `velloscience.eigh(a)` | eigenvalues and eigenvectors of a symmetric matrix |
| `velloscience.lstsq(a, b)` | the least squares solution of a system with more equations than unknowns |
| `velloscience.quad(f, a, b, epsabs = 1.49e-8, epsrel = 1.49e-8, limit = 1000)` | the integral of `f` from `a` to `b`, which can be `inf`: `{value, error, neval, success}` |
| `velloscience.trapezoid(y, x)` | the area under measured points |
| `velloscience.OdeResult` | what `solve_ivp` gives: `t`, `y`, `success`, `message`, `last()` and `series(i)` |
| `velloscience.solve_ivp(f, t_span, y0, method = "RK45", t_eval = nil, rtol = 1e-3, atol = 1e-6, max_step = inf, jac = nil)` | solve the differential equation `y' = f(t, y)`: `"RK45"` for ordinary problems, `"BDF"` for stiff ones |
| `velloscience.curve_fit(f, xs, ys, p0, sigma = nil, maxiter = 500)` | the parameters that bring a curve closest to the points: `{params, errors, cov, chi2, success}` |
| `velloscience.cubic_spline(x, y, bc = "not-a-knot")` | a smooth function that passes through the points |
| `velloscience.fft(re, im = nil)` | the discrete Fourier transform: `{re, im}` |
| `velloscience.ifft(re, im)` | the inverse transform |
| `velloscience.fftfreq(n, d = 1.0)` | the frequency of each item of `fft`, for samples `d` seconds apart |
| `velloscience.Distribution` | a probability distribution: `pdf`, `pmf`, `cdf`, `sf`, `ppf`, `isf`, `std`, `variance` |
| `velloscience.norm(loc = 0.0, scale = 1.0)` | normal distribution |
| `velloscience.t(df)` | Student's t distribution |
| `velloscience.chi2(df)` | chi-squared distribution |
| `velloscience.f(dfn, dfd)` | F distribution |
| `velloscience.gamma_dist(a, scale = 1.0)` | gamma distribution |
| `velloscience.expon(scale = 1.0)` | exponential distribution |
| `velloscience.beta_dist(a, b)` | beta distribution |
| `velloscience.binom(n, p)` | binomial distribution |
| `velloscience.poisson(mu)` | Poisson distribution |
| `velloscience.ttest_ind(a, b, equal_var = true)` | do two groups have the same mean? `equal_var: false` uses Welch's test |
| `velloscience.ttest_1samp(a, popmean)` | does a group have this mean? |
| `velloscience.ttest_rel(a, b)` | the same subjects measured twice |
| `velloscience.f_oneway(...groups)` | do several groups have the same mean? (analysis of variance) |
| `velloscience.rankdata(a)` | the rank of each value, from 1; equal values share the mean |
| `velloscience.mannwhitneyu(a, b)` | do two groups come from the same distribution? |
| `velloscience.kruskal(...groups)` | the same question for several groups |
| `velloscience.chi2_contingency(table, correction = true)` | are the rows and the columns of a table of counts independent? |
| `velloscience.fisher_exact(table)` | exact test for a 2x2 table: `{statistic, pvalue}` |
| `velloscience.linregress(x, y)` | the line closest to the points, with its correlation and p-value |
| `velloscience.pearsonr(x, y)` | correlation, and its p-value |
| `velloscience.spearmanr(x, y)` | correlation of the ranks, and its p-value |

## physics

Physics: constants, mechanics, orbits, relativity, quantum and statistical mechanics, electromagnetism, waves. SI units.

```velo
use physics
```

| How to use it | What it does |
|---|---|
| `physics.G` | constant of gravitation |
| `physics.g_earth` | standard gravity on Earth, m/s² |
| `physics.c` | speed of light in vacuum, m/s |
| `physics.h` | Planck constant, J s |
| `physics.k_B` | Boltzmann constant, J/K |
| `physics.N_A` | Avogadro constant, 1/mol |
| `physics.R` | molar gas constant, J/(mol K) |
| `physics.e_charge` | elementary charge, C |
| `physics.k_e` | Coulomb constant, N m²/C² |
| `physics.eps_0` | vacuum permittivity, F/m |
| `physics.hbar` | reduced Planck constant, J s |
| `physics.sigma_sb` | Stefan-Boltzmann constant |
| `physics.mu_0` | vacuum permeability, N/A² |
| `physics.m_e` | electron mass, kg |
| `physics.m_p` | proton mass, kg |
| `physics.u_mass` | atomic mass constant, kg |
| `physics.eV` | one electronvolt, in joules |
| `physics.mru_pos(s0, v, t)` | position at constant speed |
| `physics.mruv_pos(s0, v0, a, t)` | position at constant acceleration |
| `physics.mruv_vel(v0, a, t)` | speed at constant acceleration |
| `physics.torricelli_v(v0, a, delta_s)` | speed after a distance at constant acceleration |
| `physics.free_fall_time(height, gravity = 9.80665)` | how long a fall takes |
| `physics.free_fall_velocity(height, gravity = 9.80665)` | speed at the end of a fall |
| `physics.projectile(v0, angle_deg, gravity = 9.80665)` | range, height and time of a throw |
| `physics.force(mass, acc)` | mass times acceleration |
| `physics.weight(mass, gravity = 9.80665)` | the pull of gravity on a mass |
| `physics.momentum(mass, vel)` | mass times velocity |
| `physics.kinetic_energy(mass, vel)` | energy of motion |
| `physics.potential_energy(mass, height, gravity = 9.80665)` | energy of height |
| `physics.elastic_energy(k, x)` | energy in a spring |
| `physics.work(f, dist, angle_deg = 0.0)` | work of a force at an angle |
| `physics.power(w, t)` | work per second |
| `physics.gravitational_force(m1, m2, r)` | the pull between two masses |
| `physics.escape_velocity(mass, radius)` | the speed to leave a planet for good |
| `physics.orbital_velocity(mass, radius)` | the speed of a circular orbit |
| `physics.ohm_voltage(i, r)` | voltage from current and resistance |
| `physics.ohm_current(v, r)` | current from voltage and resistance |
| `physics.ohm_resistance(v, i)` | resistance from voltage and current |
| `physics.electric_power(v, i)` | voltage times current |
| `physics.rc_time_constant(r, cap)` | how fast a capacitor charges |
| `physics.resistors_series(values)` | resistors one after the other |
| `physics.resistors_parallel(values)` | resistors side by side |
| `physics.coulomb_force(q1, q2, r)` | the force between two charges |
| `physics.wave_speed(wavelength, freq)` | wavelength times frequency |
| `physics.snell_refraction(n1, theta1_deg, n2)` | the angle of refracted light, in degrees; `nil` when all of it is reflected |
| `physics.thin_lens_image(focal, obj_dist)` | where a thin lens makes the image, and how large |
| `physics.heat_sensible(mass, spec_heat, delta_t)` | the heat that changes a temperature |
| `physics.ideal_gas_pressure(moles, temp_k, volume_m3)` | pressure of an ideal gas |
| `physics.carnot_efficiency(t_cold_k, t_hot_k)` | the best efficiency of an engine between two temperatures |
| `physics.oscillator(omega, damping = 0.0, force = 0.0, drive = 0.0,` | a damped and driven oscillator over time |
| `physics.nbody(bodies, t_end, points = 100, softening = 0.0, big_g = 6.6743e-11)` | planets, or any bodies, pulling on each other: a list of `{mass, position, velocity}` |
| `physics.vis_viva(mu, r, semi_major)` | speed in an orbit at a distance `r` |
| `physics.orbital_period(mu, semi_major)` | how long one orbit takes |
| `physics.kepler_position(semi_major, eccentricity, mu, t)` | where a body is in its orbit at a time |
| `physics.hohmann_transfer(mu, r1, r2)` | the two burns that move a spacecraft between circular orbits |
| `physics.rocket_equation(exhaust_velocity, mass_ratio)` | the change of speed that a mass ratio allows (Tsiolkovsky) |
| `physics.lorentz_factor(velocity)` | the Lorentz factor of a speed |
| `physics.time_dilation(proper_time, velocity)` | the time that someone at rest measures |
| `physics.length_contraction(proper_length, velocity)` | the length that someone at rest measures |
| `physics.relativistic_energy(mass, velocity = 0.0)` | total energy of a mass at a speed |
| `physics.rest_energy(mass)` | the energy of a mass at rest, mc² |
| `physics.relativistic_momentum(mass, velocity)` | momentum at high speed |
| `physics.velocity_addition(u, v)` | add speeds without passing `c` |
| `physics.doppler_relativistic(rest_wavelength, velocity)` | the wavelength seen when the source moves away |
| `physics.schwarzschild_radius(mass)` | the radius from which light cannot escape |
| `physics.de_broglie_wavelength(mass, velocity)` | the wavelength of a moving particle |
| `physics.photon_energy(wavelength)` | the energy of light of a wavelength |
| `physics.particle_in_box(n, length, mass = 9.1093837139e-31)` | energy levels in a box, J |
| `physics.harmonic_level(n, omega)` | energy levels of a harmonic oscillator |
| `physics.hydrogen_level(n, z = 1)` | energy levels of a hydrogen-like atom, eV |
| `physics.hydrogen_transition(n_from, n_to, z = 1)` | the wavelength of light between two levels |
| `physics.tunneling_probability(energy, barrier, width, mass = 9.1093837139e-31)` | the chance that a particle passes a square barrier, below or above its top |
| `physics.heisenberg_momentum(position_uncertainty)` | the smallest uncertainty of the momentum |
| `physics.schrodinger_1d(potential, x_min, x_max, points = 200, levels = 3, mass = 9.1093837139e-31)` | energy levels and waves in any potential, a function of `x` in metres that gives joules |
| `physics.maxwell_speeds(temperature, molar_mass_kg)` | the usual speeds of the molecules of a gas |
| `physics.maxwell_distribution(speed, temperature, molar_mass_kg)` | how common a speed is in a gas |
| `physics.partition_function(energies, temperature, degeneracies = nil)` | how particles share the energy levels: probabilities, energy, entropy |
| `physics.boltzmann_fraction(energy_gap, temperature, degeneracy_ratio = 1.0)` | how crowded a level is next to the one below |
| `physics.planck_spectrum(wavelength, temperature)` | the light of a hot body at a wavelength |
| `physics.wien_peak(temperature)` | the wavelength where a hot body shines most |
| `physics.stefan_boltzmann_power(area, temperature, emissivity = 1.0)` | the power that a hot surface gives off |
| `physics.ising_2d(size, temperature, steps = 200, seed = 1, field = 0.0)` | the Ising model of a magnet: `{magnetization, energy, susceptibility, spins, ...}` |
| `physics.electric_field(charge, distance)` | the field of a point charge |
| `physics.electric_potential(charge, distance)` | the potential of a point charge |
| `physics.field_from_charges(charges, point)` | the field at a point from several charges |
| `physics.solenoid_field(turns_per_metre, current, relative_permeability = 1.0)` | the magnetic field inside a coil |
| `physics.lorentz_force(charge, velocity, magnetic_field, angle_deg = 90.0)` | the force on a charge that moves in a magnetic field |
| `physics.cyclotron_radius(mass, velocity, charge, magnetic_field)` | the radius of its circle |
| `physics.cyclotron_frequency(charge, mass, magnetic_field)` | how many turns per second |
| `physics.rlc_circuit(resistance, inductance, capacitance)` | where an RLC circuit resonates, and how sharply |
| `physics.diffraction_angle(order, wavelength, spacing)` | where light goes after a grating, in degrees |
| `physics.rayleigh_resolution(wavelength, aperture)` | the smallest detail that a telescope can see |
| `physics.brewster_angle(n1, n2)` | the angle at which reflected light is polarized |
| `physics.critical_angle(n1, n2)` | the angle from which all light is reflected |
| `physics.reynolds_number(density, velocity, length, viscosity)` | how smooth or turbulent a flow is |
| `physics.speed_of_sound(temperature, molar_mass_kg = 0.0289647, gamma = 1.4)` | the speed of sound in a gas |
| `physics.doppler_sound(frequency, source_speed, observer_speed = 0.0, sound_speed = 343.0)` | the pitch heard when the source or the listener moves |
| `physics.propagate_uncertainty(f, values, uncertainties)` | how the uncertainty of each measurement spreads into a result |
| `physics.weighted_line_fit(x, y, sigma)` | a line through points that have error bars |

## chemistry

Chemistry: elements, formulas, reactions, thermodynamics, acids and bases, kinetics.

```velo
use chemistry
```

| How to use it | What it does |
|---|---|
| `chemistry.ELEMENTS` | every element by its symbol: `[number, name, mass]` |
| `chemistry.element(name_or_symbol)` | an element by name or symbol |
| `chemistry.parse_formula(formula)` | the atoms of a formula, and its charge: `"Ca(OH)2"`, `"SO4-2"` |
| `chemistry.molar_mass(formula)` | the mass of one mole, in grams |
| `chemistry.mass_fractions(formula)` | the share of the mass of each element |
| `chemistry.empirical_formula(percentages)` | the simplest formula from the measured percentages |
| `chemistry.Reaction` | a balanced reaction, with `mass_balance()` |
| `chemistry.balance(reactants, products)` | balance a reaction with the smallest whole numbers |
| `chemistry.limiting_reagent(reaction, amounts, grams = false)` | which reactant runs out first, and how much product it allows |
| `chemistry.percent_yield(actual, theoretical)` | the yield of a reaction, in percent |
| `chemistry.moles(grams, formula)` | grams to moles |
| `chemistry.grams(moles, formula)` | moles to grams |
| `chemistry.molarity(moles, litres)` | moles per litre |
| `chemistry.dilution(c1, v1 = nil, c2 = nil, v2 = nil)` | the missing one of C1 V1 = C2 V2 |
| `chemistry.ideal_gas(pressure = nil, volume = nil, n = nil, temperature = nil)` | the missing one of pressure (Pa), volume (m³), moles and temperature (K) |
| `chemistry.van_der_waals_pressure(n, volume, temperature, a, b)` | pressure of a real gas |
| `chemistry.gibbs(enthalpy, entropy, temperature = 298.15)` | Gibbs free energy: below zero the reaction goes forward by itself |
| `chemistry.reaction_enthalpy(reaction, formation_enthalpies)` | the heat of a reaction, in kJ/mol (Hess's law) |
| `chemistry.equilibrium_constant(delta_g, temperature = 298.15)` | the equilibrium constant from the free energy |
| `chemistry.delta_g_from_k(k, temperature = 298.15)` | the free energy from the equilibrium constant |
| `chemistry.vant_hoff(k1, t1, enthalpy, t2)` | the equilibrium constant at another temperature |
| `chemistry.nernst(e0, n, reaction_quotient, temperature = 298.15)` | the voltage of a cell away from standard conditions |
| `chemistry.membrane_potential(inside, outside, charge = 1.0, temperature = 310.15)` | the voltage across a cell membrane |
| `chemistry.ph_of_strong_acid(concentration)` | pH of a strong acid |
| `chemistry.ph_of_strong_base(concentration)` | pH of a strong base |
| `chemistry.ph_of_weak_acid(concentration, ka)` | pH of a weak acid, without the usual approximation |
| `chemistry.ph_of_weak_base(concentration, kb)` | pH of a weak base |
| `chemistry.buffer_ph(acid, base, pka)` | pH of a buffer |
| `chemistry.buffer_capacity(acid, base, pka)` | how much a buffer resists a change |
| `chemistry.titration_curve(acid_concentration, acid_volume, base_concentration, ka, points = 100, max_ratio = 2.0)` | pH against the volume of strong base added to a weak acid |
| `chemistry.solubility(ksp, cation = 1, anion = 1)` | how much of a salt dissolves |
| `chemistry.ionic_strength(concentrations)` | the ionic strength of a solution |
| `chemistry.activity_coefficient(charge, ionic_strength_value, temperature = 298.15, ion_size = 4.0, model = "davies")` | how the salt around changes an ion |
| `chemistry.water_density(temperature = 298.15)` | density of water, kg/m³, 0 to 40 °C |
| `chemistry.water_viscosity(temperature = 298.15)` | viscosity of water, centipoise, 0 to 100 °C |
| `chemistry.water_permittivity(temperature = 298.15, pressure_bar = 1.0)` | relative permittivity of water |
| `chemistry.water_pkw(temperature = 298.15)` | pKw of water, 0 to 100 °C |
| `chemistry.water_kw(temperature = 298.15)` | Kw of water |
| `chemistry.arrhenius(a, activation_energy, temperature)` | the rate constant at a temperature |
| `chemistry.activation_energy(k1, t1, k2, t2)` | the activation energy from two measurements |
| `chemistry.eyring(delta_h, delta_s, temperature, kappa = 1.0)` | the rate from the transition state |
| `chemistry.integrated_rate(c0, k, t, order = 1)` | how much is left after a time, for order 0, 1 or 2 |
| `chemistry.half_life(c0, k, order = 1)` | the time until half is left |
| `chemistry.michaelis_menten(substrate, vmax, km)` | how fast an enzyme works |
| `chemistry.fit_michaelis_menten(substrate, rate)` | Vmax and Km from measurements |
| `chemistry.simulate_kinetics(species, reactions, initial, t_end, points = 100)` | a set of reactions over time |

## biology

Biology: sequences, proteins, alignment, trees, populations, gene expression, networks.

```velo
use biology
```

| How to use it | What it does |
|---|---|
| `biology.complement(seq, rna = false)` | the other strand |
| `biology.reverse_complement(seq, rna = false)` | the other strand, in reading order |
| `biology.transcribe(dna)` | DNA to RNA |
| `biology.back_transcribe(rna)` | RNA to DNA |
| `biology.gc_content(seq)` | the share of G and C |
| `biology.codon_table(table = 1)` | the genetic code, by NCBI number |
| `biology.translate(seq, table = 1, to_stop = false, cds = false, stop = "*")` | the protein of a coding sequence |
| `biology.Orf` | an open reading frame: `start`, `end`, `strand`, `protein`, `length()` |
| `biology.find_orfs(seq, table = 1, min_aa = 30, require_start = true)` | the open reading frames of both strands, longest first |
| `biology.kmer_counts(seq, k)` | how many times each word of `k` letters appears |
| `biology.melting_temp(seq, table = "DNA_NN3", dnac1 = 25.0, dnac2 = 25.0,` | the melting temperature of a primer, by nearest neighbours |
| `biology.salt_correction(length, gc, Na = 50.0, K = 0.0, Tris = 0.0,` | how salt changes the melting temperature |
| `biology.molecular_weight(seq, kind = "protein", circular = false, double_stranded = false)` | the mass of a protein, DNA or RNA, in daltons |
| `biology.ProteinAnalysis` | a protein: `aromaticity()`, `instability_index()`, `gravy()`, `charge_at_pH(ph)`, `isoelectric_point()` and more |
| `biology.blosum62(a, b)` | the BLOSUM62 score of two amino acids |
| `biology.Alignment` | two aligned sequences, with `identity()` |
| `biology.align(a, b, local = false, match_ = 1.0, mismatch = -1.0,` | align two sequences: `local: true` for the best matching piece, `matrix: "BLOSUM62"` for proteins |
| `biology.Motif` | a motif: `frequencies()`, `pwm()`, `information_content()`, `consensus()`, `scan(seq)` |
| `biology.motif(sequences, alphabet = nil)` | a motif from aligned sequences of the same length |
| `biology.p_distance(a, b)` | the share of positions that differ |
| `biology.jukes_cantor(a, b)` | substitutions per site (Jukes and Cantor, 1969) |
| `biology.kimura_2p(a, b)` | the same, with two rates (Kimura, 1980) |
| `biology.Tree` | a tree of species: `leaves()`, `is_leaf()`, `newick()` |
| `biology.upgma(names, distances)` | a tree where every leaf is as far from the root |
| `biology.neighbor_joining(names, distances)` | the tree that needs the fewest changes |
| `biology.distance_matrix(names, sequences, model = "kimura")` | the distances between all the sequences |
| `biology.hardy_weinberg(counts)` | do the counts `[AA, Aa, aa]` follow Hardy-Weinberg? |
| `biology.fst(allele_frequencies, sizes = nil)` | how much of the variation is between populations |
| `biology.nucleotide_diversity(sequences)` | the average difference between two sequences |
| `biology.tajima_d(sequences)` | Tajima's D: far from 0 when there is selection or a change of size |
| `biology.fdr_bh(pvalues)` | p-values adjusted by Benjamini and Hochberg |
| `biology.bonferroni(pvalues)` | p-values adjusted by Bonferroni |
| `biology.DiffExpression` | the result for a gene, with `significant(alpha, min_fold)` |
| `biology.differential_expression(expression, group_a, group_b, paired = false, log_input = false, prior_count = 1.0)` | which genes change between two groups |
| `biology.enrichment(hits, universe, gene_set)` | does a set of genes show up more than expected? |
| `biology.enrichment_many(hits, universe, gene_sets)` | the same for many sets, with q-values |
| `biology.Network` | a network: `nodes()`, `degree(n)`, `clustering(n)`, `shortest_paths(n)`, `betweenness()`, `components()` |
| `biology.network(edges)` | a network from pairs `[[a, b], ...]` |

## medicine

Medical statistics, to study and research. It does not diagnose anybody and does not decide treatment.

```velo
use medicine
```

| How to use it | What it does |
|---|---|
| `medicine.SurvivalCurve` | a survival curve: `at(t)`, `median()`, `rmst(t)` |
| `medicine.kaplan_meier(durations, observed)` | the survival curve; `observed` is true when the event happened |
| `medicine.nelson_aalen(durations, observed)` | the cumulative hazard |
| `medicine.logrank_test(durations_a, observed_a, durations_b, observed_b)` | do two groups have the same survival? |
| `medicine.CoxModel` | a Cox model: `hazard_ratios()`, `confidence_intervals()`, `pvalues()`, `risk_score(x)`, `summary()` |
| `medicine.cox_ph(durations, observed, covariates, names = nil, penalizer = 0.0, max_iter = 50, tol = 1e-9)` | which variables change the risk, and by how much |
| `medicine.concordance_index(durations, predicted_risk, observed = nil)` | how often a model puts two patients in the right order (0.5 is luck) |
| `medicine.DoseResponse` | a dose-response curve: `ic50`, `hill`, `at(dose)`, `dose_for(fraction)` |
| `medicine.dose_response(doses, response, bottom = nil, top = nil)` | fit the four-parameter curve of a drug's effect |
| `medicine.combination_index(dose_a, ic50_a, dose_b, ic50_b)` | two drugs together: below 1 they help each other |
| `medicine.percent_inhibition(treated, control_mean, blank = 0.0)` | how much a treatment holds back, next to the control |
| `medicine.PkResult` | a drug in the blood: `cmax`, `tmax`, `half_life`, `at(t)` |
| `medicine.pk_one_compartment(dose, ka, ke, volume, times, F = 1.0, infusion = false)` | the usual model of a pill |
| `medicine.pk_two_compartment(dose, ke, k12, k21, volume, t_end, points = 100)` | blood and tissue, as differential equations |
| `medicine.steady_state(dose, interval, ke, volume, F = 1.0)` | a drug taken at regular intervals |
| `medicine.pk_from_data(times, concentration, dose = nil)` | the same numbers from measured concentrations |
| `medicine.risk_ratio(table, level = 0.95)` | risk ratio of a 2x2 table `[[a, b], [c, d]]` |
| `medicine.odds_ratio(table, level = 0.95, correction = true)` | odds ratio of the same table |
| `medicine.diagnostic_test(table, prevalence = nil, level = 0.95)` | sensitivity, specificity and predictive values of a test |
| `medicine.roc_curve(scores, labels)` | the ROC curve, and the area under it |
| `medicine.logistic_regression(x, y, names = nil, max_iter = 50, tol = 1e-10, penalizer = 0.0)` | the chance of an outcome from several variables |
| `medicine.sample_size_proportions(p1, p2, power = 0.8, alpha = 0.05, ratio = 1.0)` | people needed to see a difference between two shares |
| `medicine.sample_size_means(difference, sd, power = 0.8, alpha = 0.05, ratio = 1.0)` | people needed to see a difference between two means |
| `medicine.sample_size_survival(hazard_ratio, power = 0.8, alpha = 0.05, event_rate = 1.0, allocation = 0.5)` | events that a survival trial needs |
| `medicine.power_means(difference, sd, n_per_group, alpha = 0.05)` | the chance that a trial of this size finds the difference |
| `medicine.meta_analysis(effects, errors, method = "random", level = 0.95)` | one estimate from several studies, `"fixed"` or `"random"` |
| `medicine.bland_altman(method_a, method_b, level = 0.95)` | do two ways of measuring agree? |
| `medicine.sir_model(beta, gamma, population, infected, days, recovered = 0.0, points = 200)` | an epidemic: susceptible, infected, recovered |
| `medicine.seir_model(beta, sigma, gamma, population, infected, days, points = 200)` | the same, with a period before passing it on |
| `medicine.effective_r(cases, generation_time = 5.0)` | the reproduction number from the new cases of each day |

## velloquantum

Quantum circuits, after Qiskit.

```velo
use velloquantum
```

| How to use it | What it does |
|---|---|
| `velloquantum.Complex` | a complex number |
| `velloquantum.cpx(re = 0.0, im = 0.0)` | make a complex number |
| `velloquantum.cpx_exp(theta)` | the point at an angle on the unit circle |
| `velloquantum.Statevector` | the exact state of the qubits: `probabilities()`, `expectation_z(q)`, `bloch_vector(q)`, `fidelity(other)` and more |
| `velloquantum.QuantumCircuit` | a circuit: gates such as `h`, `x`, `cx`, `rz` and `ccx`, `measure_all()`, `compose()`, `inverse()`, `depth()`, `draw()` |
| `velloquantum.Result` | what a run gives: `get_counts()`, `get_statevector()`, `probabilities()` |
| `velloquantum.AerSimulator` | the simulator: `run(circuit, shots, seed)` |
| `velloquantum.bell_state(kind = "phi+")` | two entangled qubits: `"phi+"`, `"phi-"`, `"psi+"`, `"psi-"` |
| `velloquantum.ghz_state(n)` | `n` entangled qubits |
| `velloquantum.qft(n, do_swaps = true)` | the quantum Fourier transform |
| `velloquantum.iqft(n, do_swaps = true)` | its inverse |
| `velloquantum.grover_search(target, iterations = nil)` | Grover's search for a text of bits such as `"101"` |
| `velloquantum.deutsch_jozsa(n, oracle_type = "balanced")` | the Deutsch-Jozsa algorithm: `"constant_0"`, `"constant_1"` or `"balanced"` |
| `velloquantum.quantum_teleportation(theta = 1.23, phi = 0.7)` | move a state from qubit 0 to qubit 2 |
| `velloquantum.circuit(num_qubits, num_clbits = 0, name = "circuit")` | a new `QuantumCircuit` |
| `velloquantum.simulator(method = "statevector")` | a new `AerSimulator` |

## vellogame

2D games, after pygame. Besides the names below: a constant for each key (`K_a` to `K_z`, `K_0` to `K_9`, `K_UP`, `K_DOWN`, `K_LEFT`, `K_RIGHT`, `K_SPACE`, `K_RETURN`, `K_ESCAPE`, `K_TAB`, `K_BACKSPACE`, `K_LSHIFT`, `K_RSHIFT`, `K_LCTRL`, `K_LALT`), each kind of event (`QUIT`, `KEYDOWN`, `KEYUP`, `MOUSEMOTION`, `MOUSEBUTTONDOWN`, `MOUSEBUTTONUP`, `MOUSEWHEEL`, `WINDOWRESIZED`, `USEREVENT`), the flags `SRCALPHA`, `RESIZABLE` and `FULLSCREEN`, and the colors `BLACK`, `WHITE`, `RED`, `GREEN`, `BLUE`, `YELLOW`, `CYAN`, `MAGENTA`, `ORANGE`, `PURPLE`, `GRAY`, `DARK_GRAY`, `LIGHT_GRAY` and `TRANSPARENT`.

```velo
use vellogame
```

| How to use it | What it does |
|---|---|
| `vellogame.init()` | start the library |
| `vellogame.quit()` | end it |
| `vellogame.get_init()` | whether it was started |
| `vellogame.run_loop(step_fn, max_headless_frames = 120)` | the game loop: `step(dt)` runs for each picture on the screen, until it gives `false` |
| `vellogame.Color` | a color, with `lerp`, `to_hex`, `to_css` and `correct_gamma` |
| `vellogame.Vector2` | a vector: `length()`, `normalize()`, `dot`, `cross`, `rotate`, `reflect`, `move_towards`, `distance_to` |
| `vellogame.Vector3` | a vector in three dimensions |
| `vellogame.Rect` | a rectangle: `move`, `inflate`, `clamp`, `clip`, `union`, `collidepoint`, `colliderect`, `collidelist` |
| `vellogame.Surface` | a picture to draw on: `fill`, `blit`, `copy`, `set_alpha`, `get_rect` |
| `vellogame.draw` | shapes: `rect`, `circle`, `ellipse`, `line`, `aaline`, `lines`, `polygon` |
| `vellogame.transform` | `scale`, `scale_by`, `rotate` and `flip` |
| `vellogame.Font` | a font: `render(text, antialias, color)` and `size(text)` |
| `vellogame.font` | `SysFont(name, size)` and `Font(name, size)` |
| `vellogame.Sprite` | a character or a thing of the game, with `image`, `rect`, `update(dt)` and `kill()` |
| `vellogame.Group` | many sprites: `add`, `remove`, `update(dt)`, `draw(surface)` |
| `vellogame.sprite` | collisions: `spritecollide`, `spritecollideany`, `groupcollide`, `collide_rect`, `collide_circle` |
| `vellogame.Mask` | collision point by point: `overlap`, `overlap_area`, `count` |
| `vellogame.Event` | an event, with its `type` and its data |
| `vellogame.event` | `get()`, `poll()`, `peek()`, `post(event)`, `clear()` |
| `vellogame.key` | the keyboard: `get_pressed()`, `is_down(key)` |
| `vellogame.mouse` | the mouse: `get_pos()`, `get_rel()`, `get_pressed()`, `set_visible(yes)` |
| `vellogame.Clock` | keeps the speed of the game: `tick(fps)`, `get_fps()` |
| `vellogame.time` | `Clock()` and `get_ticks()` |
| `vellogame.Sound` | a sound made of a frequency, a duration and a kind of wave: `play()`, `set_volume(v)` |
| `vellogame.mixer` | `init()` and `Sound(...)` |
| `vellogame.display` | the window: `set_mode([width, height])`, `set_caption(text)`, `flip()`, `update()` |

## vellomobile

Mobile apps, after Capacitor.

```velo
use vellomobile
```

| How to use it | What it does |
|---|---|
| `vellomobile.VERSION` | the version of the command line |
| `vellomobile.Capacitor` | the native bridge |
| `vellomobile.WebPlugin` | the class that a plugin extends |
| `vellomobile.CapacitorException` | the error of a plugin, with a `code` |
| `vellomobile.ExceptionCode` | the codes: `Unimplemented`, `Unavailable` |
| `vellomobile.Directory` | the folders of `Filesystem`, such as `Documents` |
| `vellomobile.Encoding` | the text formats of `Filesystem` |
| `vellomobile.register_plugin(name, impl)` | add a plugin of yours |
| `vellomobile.register_default_plugins(base_dir = "")` | the ready plugins, in a map: `App`, `Device`, `Preferences`, `Filesystem`, `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar`, `LocalNotifications` |
| `vellomobile.get_platform()` | `"web"`, `"android"` or `"ios"` |
| `vellomobile.is_native_platform()` | whether it runs in an app |
| `vellomobile.is_plugin_available(name)` | whether a plugin exists |
| `vellomobile.convert_file_src(file_path)` | an address that the app can load from a file path |
| `vellomobile.init_project(project_dir, app_name, app_id, web_dir = "dist")` | write the settings of a new app |
| `vellomobile.add_platform(project_dir, platform)` | create the `"android"` or `"ios"` project |
| `vellomobile.copy_web(project_dir, target_platform = nil)` | copy the web files into the projects |
| `vellomobile.update_plugins(project_dir, plugin_names = [])` | write the list of plugins |
| `vellomobile.sync(project_dir, target_platform = nil, plugin_names = [])` | copy and update at once |
| `vellomobile.ls(project_dir)` | the platforms and plugins of a project |
| `vellomobile.doctor(project_dir)` | check what is missing |

## learn

Learning from examples, without internet. Every model has `fit(rows, labels)`, `predict(row)`, `chances(row)` and `to_data()`.

```velo
use learn
```

| How to use it | What it does |
|---|---|
| `learn.nearest(k = 5)` | the `k` most similar examples decide |
| `learn.Nearest` | the class of `nearest` |
| `learn.tree(deep = 8, seed = 1)` | one question at a time; `rules(names)` shows them |
| `learn.Tree` | the class of `tree` |
| `learn.forest(n = 30, deep = 10, seed = 1)` | many trees that vote; `matters(rows, labels)` says which columns count |
| `learn.Forest` | the class of `forest` |
| `learn.weights(rounds = 200, rate = 0.5)` | logistic regression: small and fast, good with many columns |
| `learn.Weights` | the class of `weights` |
| `learn.scaler()` | bring all columns to the same size: `fit(rows)`, `all(rows)`, `one(row)` |
| `learn.Scaler` | the class of `scaler` |
| `learn.predict_number(rows, numbers, row, k = 5)` | a number from the examples around |
| `learn.groups(rows, k, seed = 1)` | split examples without labels: `{centers, groups, of(row)}` |
| `learn.squeeze(rows, n = 2)` | many columns into `n`: `{to(row), keeps}` |
| `learn.strange(rows, k = 4)` | a function that says how unlike the examples a row is; about 1 is normal |
| `learn.report(real, answers)` | how good the answers are: `{right, table, each}` |
| `learn.trial(make, rows, labels, parts = 5, seed = 1)` | train and test several times, always with examples not seen before |
| `learn.open(data)` | a model saved with `to_data()` |
| `learn.apart(a, b)` | the distance between two rows |
| `learn.soft(scores)` | turn scores into chances that add up to 1 |
| `learn.dice(seed = 1)` | random numbers that repeat with the same seed |
| `learn.shuffled(list, roll)` | a list in random order |

## neural

Small neural networks for pictures, sounds and numbers.

```velo
use neural
```

| How to use it | What it does |
|---|---|
| `neural.net(shape, layers, names, opts = {})` | a network from its input shape, its layers and the names of the answers |
| `neural.ready_for(size, names, opts = {})` | a ready network for a kind of thing: `[height, width, channels]` or a number of columns |
| `neural.Net` | the class of `net`: `lesson`, `predict(x)`, `chances(x)`, `features(x)`, `to_data()` |
| `neural.dense(n, act = "relu")` | a layer where everything is connected |
| `neural.conv(n, size = 3, act = "relu")` | a layer that looks for small shapes in a picture |
| `neural.pool(size = 2)` | a layer that makes the picture smaller |
| `neural.drop(share = 0.25)` | a layer that turns off a share of the values while it learns |
| `neural.open(d)` | a network saved with `to_data()` |
| `neural.pack(w)` | numbers in a compact text |
| `neural.unpack(p)` | undo `pack` |

## vision

Movement, colors, gestures and drawings, from pictures.

```velo
use vision
```

| How to use it | What it does |
|---|---|
| `vision.gray(pic)` | a picture in gray |
| `vision.resize(g, w, h)` | another size |
| `vision.middle(g)` | the square in the middle |
| `vision.even(list)` | make dark and light pictures alike |
| `vision.look(pic, size = 24)` | what a network receives from a picture, in gray |
| `vision.look_color(pic, size = 24)` | the same, in color |
| `vision.vary(x, size, roll, channels = 1, mirror = true)` | a little different each time, so that few examples teach more |
| `vision.lines(g, cells = 4)` | where the lines of a picture are, and their direction |
| `vision.movement(before, now, least = 0.09)` | what moved between two pictures: `{much, x, y}` |
| `vision.hex_color(text)` | a color from its code |
| `vision.hsv(r, g, b)` | hue, saturation and value |
| `vision.find_color(pic, color, loose = 1)` | the part of the picture with a color: `{much, x, y, box}` |
| `vision.palette(pic, n = 5)` | the `n` colors that fill most of the picture |
| `vision.even_points(pts, n = 48)` | `n` points at the same distance along a drawing |
| `vision.gestures(data = nil)` | learns gestures with one or a few examples: `learn(name, drawing)`, `guess(drawing)`, `forget(name)` |
| `vision.Gestures` | the class of `gestures` |
| `vision.shapes()` | knows simple drawings from the start: circle, square, star, heart, arrow... |
| `vision.ink(drawing, size = 28, thick = 1.3)` | a drawing as a small gray picture, for a network |

## hearing

Notes, claps, and words and noises that you teach. A sound is a list of samples, with `rate` samples per second.

```velo
use hearing
```

| How to use it | What it does |
|---|---|
| `hearing.loudness(x)` | how loud a sound is |
| `hearing.slower(x, from, to)` | the same sound with fewer samples per second |
| `hearing.spectrum(x)` | the strength of each frequency; the number of samples must be a power of 2 |
| `hearing.note(x, rate)` | the note of a voice, a whistle or an instrument, and how sure it is |
| `hearing.picture(x, rate, bands = 20, frames = nil)` | time and frequencies as a list of numbers, to compare or for a network |
| `hearing.trim(x, rate)` | without the silence before and after |
| `hearing.match_(a, b)` | how alike two sounds are, also at different speeds |
| `hearing.words(rate, data = nil)` | learns words and noises: `learn(name, sound)`, `guess(sound)`, `forget(name)` |
| `hearing.Words` | the class of `words` |
| `hearing.ear(rate, on_sound = nil, opts = {})` | receives the microphone piece by piece with `hear(samples)`, and calls `on_sound` after each sound |
| `hearing.Ear` | the class of `ear` |
| `hearing.is_clap(x, rate)` | whether a sound is a clap |

## language

Text in English, Portuguese and Spanish, without internet.

```velo
use language
```

| How to use it | What it does |
|---|---|
| `language.plain(text)` | small letters, without accents and marks |
| `language.words(text)` | the words, prepared to compare |
| `language.which(text, other = "en")` | the language: `"en"`, `"pt"` or `"es"` |
| `language.root(word)` | the beginning that a word shares with its relatives |
| `language.feeling(text)` | `{score, name, words}`: `"happy"`, `"sad"` or `"neutral"` |
| `language.alike(a, b)` | how alike two texts are, from 0 to 1; forgives small typing mistakes |
| `language.closest(text, options, least = 0.4)` | the option closest to a text, or `nil` |
| `language.topics(data = nil)` | learns to sort texts into subjects: `learn(text, name)`, `guess(text)`, `forget(name)` |
| `language.Topics` | the class of `topics` |
| `language.chat(data = nil)` | a bot that answers what you taught: `learn(question, answer)`, `answer(text)` |
| `language.Chat` | the class of `chat` |
| `language.shorten(text, n = 2)` | a long text in `n` sentences |

## agents

Characters that learn by playing.

```velo
use agents
```

| How to use it | What it does |
|---|---|
| `agents.learner(actions, opts = {})` | learns by rewards: `choose(state)`, `reward(points, next_state)`, `finish(points)` |
| `agents.Learner` | the class of `learner` |
| `agents.open_learner(d)` | a learner saved with `to_data()` |
| `agents.evolution(sizes, count = 30, opts = {})` | many brains, and the best ones have children: `think(i, inputs)`, `score(i, points)`, `next()`, `champion(inputs)` |
| `agents.Evolution` | the class of `evolution` |
| `agents.open_evolution(d, count = 30)` | an evolution saved with `to_data()` |
| `agents.think(genes, inputs, sizes)` | one brain: numbers go in, numbers from -1 to 1 come out |
| `agents.best_move(state, rules, deep = 4)` | look ahead in a game for two: `rules` is `{moves, play, score}` |
| `agents.tic_tac_toe(board, me = "X", deep = 9)` | the best move of tic-tac-toe, for a list of 9 squares |

## validate

Check e-mails, addresses, documents and forms.

```velo
use validate
```

| How to use it | What it does |
|---|---|
| `validate.only_digits(s)` | only the digits of a text |
| `validate.is_email(s)` | whether it looks like an e-mail |
| `validate.is_url(s)` | whether it is a web address |
| `validate.is_ipv4(s)` | whether it is an IPv4 address |
| `validate.is_uuid(s)` | whether it is a UUID |
| `validate.is_hex_color(s)` | whether it is a color such as `"#ff8800"` |
| `validate.is_strong_password(s, min_length = 8)` | whether it is long and has different kinds of characters |
| `validate.in_range(value, low, high)` | whether a number is between two limits |
| `validate.is_cpf(raw)` | Brazilian CPF, with its check digits |
| `validate.is_cnpj(raw)` | Brazilian CNPJ, also the new one with letters |
| `validate.is_cep(raw)` | Brazilian postal code |
| `validate.is_phone_br(raw)` | Brazilian phone number |
| `validate.format_cpf(raw)` | a CPF with dots and dash |
| `validate.format_cnpj(raw)` | a CNPJ with its marks |
| `validate.format_cep(raw)` | a CEP with its dash |
| `validate.schema(rules = {})` | the rules of a form: `field(name, spec)`, `validate(data)` |
| `validate.Schema` | the class of `schema` |

## fraction

Exact fractions.

```velo
use fraction
```

| How to use it | What it does |
|---|---|
| `fraction.create(num, den = 1)` | a fraction, already simplified |
| `fraction.parse(s)` | a fraction from text such as `"3/4"` |
| `fraction.from_float(value, max_den = 1000000)` | the fraction closest to a decimal number |
| `fraction.Fraction` | a fraction, with `+`, `-`, `*`, `div`, `pow`, `inv`, `to_float`, `is_integer` |

## complex

Complex numbers.

```velo
use complex
```

| How to use it | What it does |
|---|---|
| `complex.create(re = 0.0, im = 0.0)` | a complex number from its two parts |
| `complex.from_polar(r, theta)` | a complex number from its size and angle |
| `complex.Complex` | a complex number, with `+`, `-`, `*`, `div`, `conj`, `mag`, `arg`, `polar`, `pow`, `sqrt`, `exp` |
| `complex.I` | the imaginary unit |
| `complex.ZERO` | 0 |
| `complex.ONE` | 1 |

## cache

Keep results to use again.

```velo
use cache
```

| How to use it | What it does |
|---|---|
| `cache.memoize(f, max_size = 128)` | a function that remembers its results; works as `@memoize` |
| `cache.lru(capacity = 128)` | a cache that forgets what was used longest ago |
| `cache.ttl(default_ttl_ms = 60000)` | a cache that forgets after a time |
| `cache.LRUCache` | the class of `lru`: `get`, `set`, `has`, `remove`, `clear`, `stats` |
| `cache.TTLCache` | the class of `ttl`: `get`, `set(key, value, ttl_ms)`, `has`, `prune`, `clear` |

## markdown

Markdown to HTML.

```velo
use markdown
```

| How to use it | What it does |
|---|---|
| `markdown.to_html(md)` | Markdown as HTML |
| `markdown.toc(md)` | the headings: a list of `{level, text, slug}` |
| `markdown.strip(md)` | the text without the Markdown marks |
| `markdown.frontmatter(md)` | the `key: value` lines between `---` at the top |
| `markdown.escape_html(s)` | text made safe to put inside HTML |

## cli

Command line arguments.

```velo
use cli
```

| How to use it | What it does |
|---|---|
| `cli.parse(args, spec = nil)` | read arguments such as `--key=value`, `--no-flag` and `-abc` |
| `cli.app(name, description = "", version = "1.0.0")` | a program with options and a ready `--help`: `option(...)`, `flag(...)`, `parse(args)` |
| `cli.App` | the class of `app` |

## trie

Find words by how they start.

```velo
use trie
```

| How to use it | What it does |
|---|---|
| `trie.create(case_sensitive = false)` | a word tree: `insert(word)`, `has(word)`, `autocomplete(prefix, limit)`, `remove(word)`, `all_words()` |
| `trie.Trie` | the class of `create` |
| `trie.fuzzy_search(query, items, max_distance = 2)` | words close to what was typed, with its mistakes |
