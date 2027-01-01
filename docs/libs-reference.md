# Reference of the VelloScript libraries

Every function, class and value of the [libraries written in VelloScript](velo-libs.html), which you load by name: `use physics`. In the calls, `= value` marks an argument that you can leave out. `tightbinding` has [its own pages](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

| Library | What it is for |
|---|---|
| [`velloscience`](#velloscience) | Numerical methods for science, after SciPy. |
| [`linalg`](#linalg) | Linear algebra on lists of rows: systems, decompositions, eigenvalues, the exponential of a matrix. |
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
| [`ocr`](#ocr) | Text in pictures: scans, screenshots and photos, without internet. |
| [`vellocv`](#vellocv) | Computer vision with the names of OpenCV. |
| [`jpeg`](#jpeg) | Open and save JPEG pictures. |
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
| [`vellocss`](#vellocss) | VelloCSS: a modern style sheet, themes from one color and utility classes. |
| [`template`](#template) | Pages, e-mails and other texts from a model with `{{ name }}`, `{% if %}` and `{% for %}`. |
| [`i18n`](#i18n) | Programs in more than one language: texts, plurals, numbers, money and dates. |
| [`semver`](#semver) | Version numbers: compare, sort, raise and check ranges. |
| [`router`](#router) | Which function answers each address, in a server and in a page. |
| [`machine`](#machine) | State machines: a program that is always in one known state. |
| [`diff`](#diff) | What changed between two texts or lists, and patches like those of git. |
| [`cron`](#cron) | Times that repeat, written as `"30 7 * * mon-fri"`: minute, hour, day, month and weekday. |
| [`charts`](#charts) | Charts as SVG pictures, for pages, reports and files. |
| [`qrcode`](#qrcode) | QR codes of every size, made on the device. |
| [`frame`](#frame) | Tables of data: read, filter, group, join and summarize. |
| [`symbolic`](#symbolic) | Algebra with letters, with exact fractions: simplify, derivatives, integrals, equations and LaTeX. |
| [`solver`](#solver) | The best answer: linear programs, whole numbers, assignments, knapsacks, routes and puzzles with rules. |
| [`robotics`](#robotics) | Control and movement for robots: PID, wheels, sensors, filters, paths and arms. |
| [`search`](#search) | A search engine for your own texts, which understands accents, typing mistakes and beginnings of words. |
| [`zip`](#zip) | Make and open `.zip` and `.gz` files, and compress data. |
| [`png`](#png) | Open, draw and save PNG pictures. |
| [`latex`](#latex) | LaTeX in pages and in apps, without internet: formulas, chemistry, units and whole documents. |
| [`pdf`](#pdf) | Open, show, edit and make PDF files, without internet and without other programs. |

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
| `velloscience.curve_fit(f, xs, ys, p0, sigma = nil, maxiter = 5000)` | the parameters that bring a curve closest to the points: `{params, errors, cov, chi2, success}` |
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
| `velloscience.bootstrap(data, f, samples = 9999, level = 0.95, seed = 1)` | the interval of any statistic, by drawing samples out of the data: `{value, low, high, stderr}` |
| `velloscience.permutation_test(a, b, f = nil, samples = 9999, seed = 1)` | how often chance alone gives a difference this large between two groups: `{statistic, pvalue}` |

## linalg

Linear algebra on lists of rows: systems, decompositions, eigenvalues, the exponential of a matrix.

```velo
use linalg
```

| How to use it | What it does |
|---|---|
| `linalg.use_simd(on = true)` | turn the SIMD loops on or off; the results agree to the last few digits |
| `linalg.matmul(a, b)` | matrix multiplication |
| `linalg.matvec(a, v)` | a matrix times a list of numbers |
| `linalg.transpose(a)` | the rows as columns |
| `linalg.identity(n)` | the identity matrix |
| `linalg.solve(a, b)` | the `x` of `a x = b`; `b` can be a matrix with one column for each system |
| `linalg.inv(a)` | inverse of a matrix |
| `linalg.det(a)` | determinant |
| `linalg.lu(a)` | two triangles and the order of the rows: `{l, u, perm}` |
| `linalg.cholesky(a)` | the triangle `l` with `l l^T = a`, for a positive definite matrix |
| `linalg.qr(a)` | perpendicular columns and a triangle: `{q, r}` |
| `linalg.lstsq(a, b)` | the least squares solution; the shortest one when there are many |
| `linalg.svd(a)` | singular values, from the largest: `{u, s, vt}` |
| `linalg.pinv(a, rtol = nil)` | the inverse in the sense of least squares, for any matrix |
| `linalg.rank(a, rtol = nil)` | how many rows are independent |
| `linalg.cond(a)` | how much an error in the data can grow in `solve` |
| `linalg.norm(a, kind = "fro")` | the size of a matrix or vector: `"fro"`, 1, 2 or `inf` |
| `linalg.eigh(a)` | eigenvalues and eigenvectors of a symmetric matrix: `{values, vectors}` |
| `linalg.eig(a)` | the same for any square matrix, with complex results: `{values, imag, vectors, vectors_imag}` |
| `linalg.expm(a)` | the exponential of a matrix |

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

2D games, after pygame. Besides the names below: a constant for each key (`K_a` to `K_z`, `K_0` to `K_9`, `K_UP`, `K_DOWN`, `K_LEFT`, `K_RIGHT`, `K_SPACE`, `K_RETURN`, `K_ESCAPE`, `K_TAB`, `K_BACKSPACE`, `K_LSHIFT`, `K_RSHIFT`, `K_LCTRL`, `K_LALT`), each kind of event (`QUIT`, `KEYDOWN`, `KEYUP`, `MOUSEMOTION`, `MOUSEBUTTONDOWN`, `MOUSEBUTTONUP`, `MOUSEWHEEL`, `WINDOWRESIZED`, `WINDOWFOCUSGAINED`, `WINDOWFOCUSLOST`, `FINGERDOWN`, `FINGERMOTION`, `FINGERUP`, `USEREVENT`), the flags `SRCALPHA`, `RESIZABLE`, `SCALED` and `FULLSCREEN`, and the colors `BLACK`, `WHITE`, `RED`, `GREEN`, `BLUE`, `YELLOW`, `CYAN`, `MAGENTA`, `ORANGE`, `PURPLE`, `GRAY`, `DARK_GRAY`, `LIGHT_GRAY` and `TRANSPARENT`.

```velo
use vellogame
```

| How to use it | What it does |
|---|---|
| `vellogame.init()` | start the library |
| `vellogame.quit()` | end it |
| `vellogame.get_init()` | whether it was started |
| `vellogame.run_loop(step_fn, max_headless_frames = 120, fps = 60)` | the game loop: `step(dt)` runs for each picture on the screen, until it gives `false` |
| `vellogame.Color` | a color, with `lerp`, `to_hex`, `to_css` and `correct_gamma` |
| `vellogame.Vector2` | a vector: `length()`, `normalize()`, `dot`, `cross`, `rotate`, `reflect`, `move_towards`, `distance_to` |
| `vellogame.Vector3` | a vector in three dimensions |
| `vellogame.Rect` | a rectangle: `move`, `inflate`, `clamp`, `clip`, `union`, `collidepoint`, `colliderect`, `collidelist` |
| `vellogame.Surface` | a picture to draw on: `fill`, `blit`, `subsurface`, `copy`, `set_alpha`, `get_rect` |
| `vellogame.image` | pictures from files: `await image.load("ship.png")` gives a `Surface` |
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
| `vellogame.mouse` | the mouse, or the first finger: `get_pos()`, `get_rel()`, `get_pressed()`, `set_visible(yes)` |
| `vellogame.touch` | the fingers: `get_fingers()`, `is_touch()`, and `pad(keys)`, buttons on the screen that press keys |
| `vellogame.Clock` | keeps the speed of the game: `tick(fps)`, `get_fps()` |
| `vellogame.time` | `Clock()` and `get_ticks()` |
| `vellogame.Sound` | a sound made of a frequency, a duration and a kind of wave: `play()`, `set_volume(v)` |
| `vellogame.mixer` | `init()` and `Sound(...)` |
| `vellogame.display` | the window: `set_mode([width, height])`, `set_caption(text)`, `flip()`, `update()`, `set_smoothing(yes)`, `toggle_fullscreen()` |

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
| `vellomobile.register_default_plugins(base_dir = "")` | the ready plugins, in a map: `App`, `Device`, `Preferences`, `Filesystem`, `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar`, `LocalNotifications`, `Files` and `Share` |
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
| `vellomobile.new_app(folder, app_name, app_id)` | make the folder of a new app, ready to open |
| `vellomobile.write_workflow(project_dir, version = "latest", platforms = ["android", "ios"], repo_dir = nil)` | write the GitHub workflow that builds the APK, the AAB and the iOS app |
| `vellomobile.app_platform()` | where the page runs now: `"web"`, `"android"` or `"ios"` |
| `vellomobile.call(plugin, method, options = {})` | call a method of a native plugin, also one of yours: `await call("Hello", "say", {name: "Ana"})` |
| `vellomobile.to_base64(data)` | bytes as base64 text |
| `vellomobile.from_base64(s)` | base64 text as bytes |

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
| `learn.boost(opts = {})` | trees that correct each other: usually the best for tables; `opts`: `{rounds: 120, rate: 0.1, deep: 4, hold: 0}` |
| `learn.boost_numbers(opts = {})` | the same, for numbers: prices, temperatures |
| `learn.Boost` | the class of `boost`; `matters()` says which columns helped |
| `learn.line(calm = 0)` | linear regression: `start` and `weights` can be read; `calm` keeps the weights small (ridge) |
| `learn.Line` | the class of `line` |
| `learn.scaler()` | bring all columns to the same size: `fit(rows)`, `all(rows)`, `one(row)` |
| `learn.Scaler` | the class of `scaler` |
| `learn.predict_number(rows, numbers, row, k = 5)` | a number from the examples around |
| `learn.groups(rows, k, seed = 1)` | split examples without labels: `{centers, groups, of(row)}` |
| `learn.squeeze(rows, n = 2)` | many columns into `n`: `{to(row), keeps}` |
| `learn.strange(rows, k = 4)` | a function that says how unlike the examples a row is; about 1 is normal |
| `learn.report(real, answers)` | how good the answers are: `{right, table, each}` |
| `learn.report_numbers(real, answers)` | how good the answers are, for numbers: `{far, rmse, fits}`; `fits` is R² |
| `learn.trial(make, rows, labels, parts = 5, seed = 1)` | train and test several times, always with examples not seen before |
| `learn.trial_numbers(make, rows, numbers, parts = 5, seed = 1)` | the same as `trial`, for numbers; gives a `report_numbers` |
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
| `neural.Net` | the class of `net`: `fit(xs, labels, opts)`, `predict(x)`, `predict_all(xs)`, `chances(x)`, `features(x)`, `to_data()` |
| `neural.dense(n, act = "relu")` | a layer where everything is connected |
| `neural.conv(n, size = 3, act = "relu")` | a layer that looks for small shapes in a picture |
| `neural.pool(size = 2)` | a layer that makes the picture smaller |
| `neural.drop(share = 0.25)` | a layer that turns off a share of the values while it learns |
| `neural.norm()` | a layer that keeps the values around 0: deeper networks learn faster |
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

## ocr

Text in pictures: scans, screenshots and photos, without internet.

```velo
use ocr
```

| How to use it | What it does |
|---|---|
| `ocr.read(img, opts = {})` | the whole page: `{text, sure, angle, lines}`; `opts`: `{photo: true}` straightens a sheet in a photo, `{least: 0.5}` leaves out doubtful lines |
| `ocr.read_line(img, opts = {})` | a picture with only one line: faster |

## vellocv

Computer vision with the names of OpenCV. Capital letters are the same constants of OpenCV, such as `COLOR_BGR2GRAY`.

```velo
use vellocv
```

| How to use it | What it does |
|---|---|
| `vellocv.Mat` | a picture: `rows`, `cols`, `channels`, `data`; `at(y, x)`, `set(y, x, value)`, `roi(x, y, w, h)`, `paste(other, x, y)`, `copy()`, `astype(kind)`, `tolist()` |
| `vellocv.imread(path, flags = 1)` | open a PNG or JPEG file (terminal) |
| `vellocv.imwrite(path, img, quality = 95)` | save as `.png` or `.jpg` |
| `vellocv.imdecode(bytes, flags = 1)` | a picture from the bytes of a file |
| `vellocv.imencode(ext, img, quality = 95)` | the bytes of a `".png"` or `".jpg"` file |
| `vellocv.from_rgba(pic, alpha = false)` | a picture from `{width, height, data}`, as in the `ImageData` of a canvas |
| `vellocv.to_rgba(src)` | the opposite, to show in a canvas |
| `vellocv.zeros(shape, kind = "uint8")` | a black picture: `[rows, cols]` or `[rows, cols, channels]` |
| `vellocv.ones(shape, kind = "uint8")` | a picture full of 1 |
| `vellocv.full(shape, value, kind = "uint8")` | a picture of one color |
| `vellocv.array(rows, kind = "uint8")` | a picture from lists of numbers |
| `vellocv.cvtColor(src, code)` | change the colors: gray, HSV, HLS, Lab, YCrCb, RGB |
| `vellocv.split(src)` | one picture for each channel |
| `vellocv.merge(parts)` | channels back into one picture |
| `vellocv.copyMakeBorder(src, top, bottom, left, right, kind = 4, value = 0)` | put a border around |
| `vellocv.resize(src, dsize, fx = 0, fy = 0, interpolation = 1)` | another size |
| `vellocv.flip(src, way)` | mirror: 0 up and down, 1 left and right, -1 both |
| `vellocv.transpose(src)` | rows become columns |
| `vellocv.rotate(src, code)` | turn by 90, 180 or 270 degrees |
| `vellocv.hconcat(list_)` | pictures side by side |
| `vellocv.vconcat(list_)` | pictures one over the other |
| `vellocv.getRotationMatrix2D(center, angle, scale = 1)` | the matrix that turns around a point |
| `vellocv.getAffineTransform(src, dst)` | the matrix that takes 3 points to other 3 |
| `vellocv.getPerspectiveTransform(src, dst)` | the matrix that takes 4 points to other 4 |
| `vellocv.invertAffineTransform(m)` | the matrix of the way back |
| `vellocv.warpAffine(src, m, dsize, flags = 1, border = 0, value = 0)` | turn, move, stretch with a 2 x 3 matrix |
| `vellocv.warpPerspective(src, m, dsize, flags = 1, border = 0, value = 0)` | the same, with perspective (3 x 3 matrix) |
| `vellocv.remap(src, mapx, mapy, interpolation = 1, border = 0, value = 0)` | each dot comes from the place that you say |
| `vellocv.perspectiveTransform(points, m)` | where points go with a matrix |
| `vellocv.transform` | the same as `perspectiveTransform` |
| `vellocv.add(a, b, mask = nil)` | sum, without passing 255 |
| `vellocv.subtract(a, b, mask = nil)` | difference, without going under 0 |
| `vellocv.addWeighted(a, alpha, b, beta, gamma = 0)` | mix two pictures |
| `vellocv.absdiff(a, b)` | how different each dot is |
| `vellocv.multiply(a, b, scale = 1)` | product, dot by dot |
| `vellocv.divide(a, b, scale = 1)` | division, dot by dot; by 0 gives 0 |
| `vellocv.LUT(src, table)` | changes each value for another, from a table of 256 |
| `vellocv.min_(a, b)` | the smaller of each dot (`cv.min` in Python) |
| `vellocv.max_(a, b)` | the bigger of each dot (`cv.max` in Python) |
| `vellocv.bitwise_and(a, b, mask = nil)` | what is in the two; with a mask, cuts a part |
| `vellocv.bitwise_or(a, b, mask = nil)` | what is in any of the two |
| `vellocv.bitwise_xor(a, b, mask = nil)` | what is in only one |
| `vellocv.bitwise_not(a, mask = nil)` | the negative |
| `vellocv.convertScaleAbs(src, alpha = 1, beta = 0)` | `alpha * x + beta`, positive and up to 255 |
| `vellocv.inRange(src, low, high)` | 255 where the color is between two colors |
| `vellocv.mean(src, mask = nil)` | the average of each channel |
| `vellocv.sumElems(src)` | the sum of each channel |
| `vellocv.meanStdDev(src, mask = nil)` | average and standard deviation |
| `vellocv.minMaxLoc(src, mask = nil)` | `[min, max, where the min is, where the max is]` |
| `vellocv.countNonZero(src)` | how many dots are not 0 |
| `vellocv.norm(src, other = nil, kind = 4)` | the size of a picture, or the distance between two |
| `vellocv.PSNR(a, b)` | how alike two pictures are, in dB: over 40, the eye sees no difference |
| `vellocv.normalize(src, alpha = 1, beta = 0, kind = 4)` | bring the values to a range |
| `vellocv.calcHist(src, channel = 0, mask = nil, bins = 256, range_ = [0, 256])` | how many dots there are of each value |
| `vellocv.equalizeHist(src)` | more contrast |
| `vellocv.createCLAHE(clipLimit = 40, tileGridSize = [8, 8])` | more contrast, part by part: `createCLAHE(2, [8, 8]).apply(img)` |
| `vellocv.CLAHE` | the class of `createCLAHE` |
| `vellocv.filter2D(src, ddepth, kernel, delta = 0, border = 4)` | a filter with the numbers that you give |
| `vellocv.sepFilter2D(src, ddepth, kx, ky, delta = 0, border = 4)` | a filter made of a row and a column: faster |
| `vellocv.blur(src, ksize, border = 4)` | average of the dots around |
| `vellocv.boxFilter(src, ddepth, ksize, normalize = true, border = 4)` | the same, or the sum with `normalize: false` |
| `vellocv.getGaussianKernel(size, sigma = 0)` | the numbers of a Gaussian filter |
| `vellocv.GaussianBlur(src, ksize, sigmaX = 0, sigmaY = 0, border = 4)` | a soft blur |
| `vellocv.medianBlur(src, size)` | take out specks |
| `vellocv.bilateralFilter(src, d, sigmaColor, sigmaSpace, border = 4)` | a blur that keeps the borders |
| `vellocv.Sobel(src, ddepth, dx, dy, ksize = 3, scale = 1, delta = 0, border = 4)` | how much the picture changes in a direction |
| `vellocv.Scharr(src, ddepth, dx, dy, scale = 1, delta = 0, border = 4)` | a more exact `Sobel` 3 x 3 |
| `vellocv.Laplacian(src, ddepth, ksize = 1, scale = 1, delta = 0, border = 4)` | where the picture changes fast, in any direction |
| `vellocv.Canny(src, low, high, apertureSize = 3, L2gradient = false)` | thin borders |
| `vellocv.threshold(src, thresh, maxval = 255, kind = 0)` | `[limit, picture]`: black and white; `THRESH_OTSU` finds the limit |
| `vellocv.adaptiveThreshold(src, maxval, method, kind, blockSize, C)` | black and white with a limit for each part: good with shadows |
| `vellocv.getStructuringElement(shape, ksize)` | the shape used by `erode` and `dilate` |
| `vellocv.erode(src, kernel = nil, iterations = 1)` | what is light gets thinner |
| `vellocv.dilate(src, kernel = nil, iterations = 1)` | what is light gets thicker |
| `vellocv.morphologyEx(src, op, kernel = nil, iterations = 1)` | open, close, gradient, top hat, black hat |
| `vellocv.distanceTransform(src, kind = 2, maskSize = 0)` | how far each dot is from the nearest 0 |
| `vellocv.pyrDown(src)` | half of the size, without rough borders |
| `vellocv.pyrUp(src)` | twice the size |
| `vellocv.integral(src)` | sums from the corner: the sum of any box in 4 steps |
| `vellocv.findContours(src, mode = 0, method = 2)` | `[contours, tree]`: the borders of each white shape, with the holes |
| `vellocv.connectedComponents(src, connectivity = 8)` | `[how many, labels]`: a number for each separate shape |
| `vellocv.connectedComponentsWithStats(src, connectivity = 8)` | the same, with box, area and center |
| `vellocv.floodFill(src, seed, color, loDiff = 0, upDiff = 0, connectivity = 4)` | paint from a dot to the borders |
| `vellocv.contourArea(c, oriented = false)` | area |
| `vellocv.arcLength(c, closed)` | length of the border |
| `vellocv.boundingRect(c)` | `[x, y, width, height]` |
| `vellocv.approxPolyDP(c, epsilon, closed)` | the same shape with fewer points |
| `vellocv.convexHull(points)` | the elastic band around the points |
| `vellocv.isContourConvex(c)` | does it have no dents? |
| `vellocv.minAreaRect(points)` | the smallest turned box: `[center, size, angle]` |
| `vellocv.boxPoints(rect)` | the 4 corners of that box |
| `vellocv.minEnclosingCircle(points)` | `[center, radius]` |
| `vellocv.pointPolygonTest(c, point, measure = false)` | inside, outside or on the border, or the distance |
| `vellocv.moments(src, binary = false)` | area, center and inclination of a shape |
| `vellocv.HuMoments(m)` | 7 numbers that do not change when the shape turns or grows |
| `vellocv.matchShapes(a, b, method = 1, _ = 0)` | how different two shapes are; 0 is equal |
| `vellocv.fitLine(points)` | the line that passes closest to the points |
| `vellocv.matchTemplate(src, templ, method = 5)` | how much each place looks like a smaller picture |
| `vellocv.HoughLines(src, rho, theta, threshold)` | straight lines: `[distance, angle]` |
| `vellocv.HoughLinesP(src, rho, theta, threshold, minLineLength = 0, maxLineGap = 0)` | pieces of lines: `[x1, y1, x2, y2]` |
| `vellocv.HoughCircles(src, method, dp, minDist, param1 = 100, param2 = 100, minRadius = 0, maxRadius = 0)` | circles: `[x, y, radius]` |
| `vellocv.cornerHarris(src, blockSize, ksize, k)` | how much of a corner each dot is |
| `vellocv.cornerMinEigenVal(src, blockSize, ksize = 3)` | the same, by Shi and Tomasi |
| `vellocv.goodFeaturesToTrack(src, maxCorners, qualityLevel, minDistance, mask = nil, blockSize = 3, useHarris = false, k = 0.04)` | the best corners to follow |
| `vellocv.FAST(src, threshold = 10, nonmaxSuppression = true)` | corners, very fast, for video |
| `vellocv.ORB_create(nfeatures = 500, scaleFactor = 1.2, nlevels = 8, fastThreshold = 20)` | finds and describes corners: `detectAndCompute(img)` |
| `vellocv.ORB` | the class of `ORB_create` |
| `vellocv.BFMatcher` | pairs of corners that look alike in two pictures |
| `vellocv.findHomography(src, dst, method = 0, limit = 3)` | `[matrix, which points fit]` between two photos of a flat thing; `RANSAC` ignores the wrong pairs |
| `vellocv.calcOpticalFlowPyrLK(prev, next, points, winSize = [21, 21], maxLevel = 3, iterations = 30, epsilon = 0.01)` | where each point went from one frame to the next |
| `vellocv.BackgroundSubtractor` | the class of `createBackgroundSubtractor` |
| `vellocv.createBackgroundSubtractor(history = 200, varThreshold = 16)` | what moves in front of a still camera: `apply(frame)` |
| `vellocv.kmeans(rows, k, iterations = 20, epsilon = 0.1, attempts = 3, seed = 1)` | rows into `k` groups |
| `vellocv.posterize(src, k)` | only the `k` main colors |
| `vellocv.line(img, a, b, color, thickness = 1, lineType = 8)` | a line |
| `vellocv.arrowedLine(img, a, b, color, thickness = 1, lineType = 8, tipLength = 0.1)` | an arrow |
| `vellocv.rectangle(img, a, b, color = nil, thickness = 1, lineType = 8)` | a box; `thickness: -1` fills it |
| `vellocv.circle(img, center, radius, color, thickness = 1, lineType = 8)` | a circle |
| `vellocv.ellipse(img, center, axes, angle = 0, from = 0, to = 360, color = 255, thickness = 1, lineType = 8)` | an ellipse, or a slice of it |
| `vellocv.ellipse2Poly(center, axes, angle, from, to, delta = 1)` | the points of an ellipse |
| `vellocv.polylines(img, shapes, closed, color, thickness = 1, lineType = 8)` | lines that join points |
| `vellocv.fillPoly(img, shapes, color, lineType = 8)` | paint the inside of shapes |
| `vellocv.fillConvexPoly` | the same, for one shape |
| `vellocv.drawContours(img, contours, contourIdx, color, thickness = 1, lineType = 8)` | draw what `findContours` found; -1 is all |
| `vellocv.drawMarker(img, at, color, markerType = 0, markerSize = 20, thickness = 1, lineType = 8)` | a cross, a star, a diamond, a square |
| `vellocv.putText(img, text, at, font = 0, scale = 1, color = 255, thickness = 1, lineType = 8)` | write; accents work |
| `vellocv.getTextSize(text, font = 0, scale = 1, thickness = 1)` | `[[width, height], what goes below the line]` |
| `vellocv.applyColorMap(src, kind)` | a map of heat: `COLORMAP_JET`, `COLORMAP_HOT`, `COLORMAP_VIRIDIS` |
| `vellocv.QRCodeDetector` | QR codes in photos: `detectAndDecode(img)`, `detectAndDecodeMulti(img)` |
| `vellocv.find_page(img)` | the 4 corners of a sheet of paper in a photo, or `nil` |
| `vellocv.straighten(img, corners = nil)` | the sheet as if it was seen from above |

## jpeg

Open and save JPEG pictures.

```velo
use jpeg
```

| How to use it | What it does |
|---|---|
| `jpeg.is_jpeg(data)` | is it the start of a JPEG file? |
| `jpeg.decode(data, turn = true)` | `{width, height, data}` with 4 numbers for each dot; `turn` obeys the camera position |
| `jpeg.encode(image, quality = 90)` | the bytes of a file; `quality` from 1 to 100 |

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
| `language.notes(data = nil)` | your documents: `add(title, text)`, `search(question)` and `ask(question)`, which gives the sentence that answers |
| `language.Notes` | the class of `notes` |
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

## vellocss

VelloCSS: a modern style sheet, themes from one color and utility classes. It has [its own page](css.html).

```velo
use vellocss
```

| How to use it | What it does |
|---|---|
| `vellocss.VERSION` | the version of VelloCSS |
| `vellocss.CLASSES` | the names of the component classes, by group |
| `vellocss.PRESETS` | the ready themes: velo, ocean, forest, sunset, rose, sun and graphite |
| `vellocss.contrast(a, b)` | how easy it is to read one color on the other, from 1 to 21; ordinary text needs 4.5 |
| `vellocss.readable_on(background)` | the text color, light or dark, that reads best on a background |
| `vellocss.palette(code)` | eleven shades of a color, from 50 to 950 |
| `vellocss.theme(options = nil)` | a theme from a few choices, such as `{primary: "#0b6bcb"}`, or from the name of a ready one |
| `vellocss.tokens(options = nil)` | the variables of a theme, as CSS |
| `vellocss.utility(name)` | the declarations of one utility class, or `nil` |
| `vellocss.utilities(names)` | the CSS of a list of utility classes, in the right order |
| `vellocss.classes_in(source)` | the words of a page or program that can be classes |
| `vellocss.minify(css)` | CSS without comments and spaces that nobody needs |
| `vellocss.sheet(options = nil, classes = [], small = false)` | the whole style sheet; `small: true` makes it compact |
| `vellocss.common_classes()` | the utility classes that come in `vello.css` |
| `vellocss.build(source, options = nil, small = true)` | the style sheet with only the utilities that a page uses |
| `vellocss.build_folder(folder, options = nil, small = true)` | the same for the files of a folder (terminal) |
| `vellocss.rules(styles)` | CSS written as maps, with rules inside rules |
| `vellocss.in_page()` | whether the program runs in a web page |
| `vellocss.install(options = nil, follow = true)` | put VelloCSS in this page and follow the classes that show up |
| `vellocss.set_mode(mode)` | `"light"`, `"dark"` or `"auto"`, remembered in this browser |
| `vellocss.mode()` | the mode of the page now |
| `vellocss.toggle_mode()` | change between light and dark |
| `vellocss.remember_mode()` | go back to the mode chosen the last time |
| `vellocss.toast(message, tone = "primary", seconds = 4)` | a short message in the corner, which leaves by itself |
| `vellocss.tabs(selector = ".vl-tabs")` | make the tabs of the page work with mouse and keyboard |

## template

Pages, e-mails and other texts from a model with `{{ name }}`, `{% if %}` and `{% for %}`.

```velo
use template
```

| How to use it | What it does |
|---|---|
| `template.safe(html)` | HTML that goes in the page as it is; never with what a visitor wrote |
| `template.Template` | a prepared template: `render(values)` |
| `template.compile(source, html = true, filters = {}, parts = {})` | prepare a template to use many times |
| `template.render(source, values = {}, filters = {}, parts = {})` | fill a template once, safe for HTML |
| `template.render_text(source, values = {}, filters = {}, parts = {})` | the same for texts that are not HTML |

## i18n

Programs in more than one language: texts, plurals, numbers, money and dates.

```velo
use i18n
```

| How to use it | What it does |
|---|---|
| `i18n.Translator` | the class of `translator`: `t(key, values, count)`, `use_lang`, `add`, `has`, `number`, `percent`, `money`, `date`, `ago`, `list_of`, `missing` |
| `i18n.translator(texts = {}, lang = nil, fallback = "en")` | the texts of each language, starting in the one of the computer |
| `i18n.system_lang()` | the language of the browser or computer, like `"pt-BR"` |
| `i18n.compare(t: Translator)` | the texts that are missing in each language |

## semver

Version numbers: compare, sort, raise and check ranges.

```velo
use semver
```

| How to use it | What it does |
|---|---|
| `semver.Version` | a version with `major`, `minor`, `patch`, `pre` and `build`; works with `<`, `>` and `==` |
| `semver.is_valid(s)` | whether the text is a version |
| `semver.parse(s)` | a `Version` from text |
| `semver.compare(a, b)` | -1, 0 or 1: older, the same or newer |
| `semver.is_newer(a, b)` | whether `a` is newer than `b` |
| `semver.sort(versions)` | from the oldest to the newest |
| `semver.latest(versions, pre = false)` | the newest one; betas only with `pre: true` |
| `semver.bump(version, part = "patch", name = "beta")` | the next version: `"major"`, `"minor"`, `"patch"` or `"pre"` |
| `semver.satisfies(version, range_text)` | whether a version is in a range such as `"^1.4"` or `">=1 <3"` |
| `semver.best(versions, range_text)` | the newest version of a list that is in the range |

## router

Which function answers each address, in a server and in a page.

```velo
use router
```

| How to use it | What it does |
|---|---|
| `router.Router` | the class of `router`: `get`, `post`, `put`, `patch`, `delete`, `any`, `group`, `before`, `otherwise`, `handle`, `link`, `start_page` |
| `router.router()` | a new router: `app.get("/users/:id", (req, p) => ...)` and `http.serve(8080, req => app.handle(req))` |

## machine

State machines: a program that is always in one known state.

```velo
use machine
```

| How to use it | What it does |
|---|---|
| `machine.Machine` | the class of `machine`: `send(event, value)`, `can`, `events`, `is_in`, `is_done`, `listen`, `history`, `diagram` |
| `machine.machine(states, start = nil, data = {})` | a machine from its states and arrows: `{red: {on: {NEXT: "green"}}, green: {...}}` |

## diff

What changed between two texts or lists, and patches like those of git.

```velo
use diff
```

| How to use it | What it does |
|---|---|
| `diff.compare(a, b)` | the changes of two lists: `[["same", x], ["add", y], ["remove", z]]` |
| `diff.lines(a, b)` | the changes line by line |
| `diff.words(a, b)` | the changes word by word |
| `diff.chars(a, b)` | the changes letter by letter |
| `diff.similarity(a, b)` | how much two texts have in common, from 0 to 1 |
| `diff.to_html(changes)` | the changes as safe HTML, with `<ins>` and `<del>` |
| `diff.patch(a, b, name = "file", around = 3)` | a patch as `git diff` writes it |
| `diff.apply(a, patch_text)` | put a patch in a text; an error if it does not fit |

## cron

Times that repeat, written as `"30 7 * * mon-fri"`: minute, hour, day, month and weekday.

```velo
use cron
```

| How to use it | What it does |
|---|---|
| `cron.Schedule` | the class of `parse`: `next(from)`, `upcoming(n)`, `matches(d)`, `run(f)` |
| `cron.parse(source)` | a schedule to use many times |
| `cron.is_valid(source)` | whether the text is a schedule |
| `cron.next(source, from = nil)` | the next time, in the time zone of the computer |
| `cron.upcoming(source, n = 5, from = nil)` | the next `n` times |
| `cron.matches(source, d)` | whether a date and time fits |
| `cron.every(source, f)` | run `f` at each time while the program is open; `.stop()` ends it |

## charts

Charts as SVG pictures, for pages, reports and files. Options: `title`, `subtitle`, `width`, `height`, `unit`, `digits`, `target`, `stacked`, `sideways`, `area`, `colors` and others.

```velo
use charts
```

| How to use it | What it does |
|---|---|
| `charts.ticks(low, high, count = 5)` | nice numbers for an axis |
| `charts.bar(labels, data, options = nil)` | columns or lying bars, side by side or stacked |
| `charts.line(labels, data, options = nil)` | lines through values in order; `nil` leaves a gap |
| `charts.scatter(data, options = nil)` | points: `[[x, y], ...]`, or groups of points |
| `charts.histogram(values, options = nil)` | how many values fall in each range |
| `charts.pie(labels, values, options = nil)` | parts of a whole, as a ring; `hole: 0` makes a pie |
| `charts.spark(values, width = 120, height = 32, color = nil)` | a tiny line to go beside a number |
| `charts.table(labels, data, options = nil)` | the same numbers as an HTML table |
| `charts.save(chart, file)` | write the chart in a `.svg` file (terminal) |

## qrcode

QR codes of every size, made on the device.

```velo
use qrcode
```

| How to use it | What it does |
|---|---|
| `qrcode.QRCode` | the code: `to_svg(dark, light, border, scale)`, `to_text()`, `is_dark(x, y)`, `rows`, `size`, `version` |
| `qrcode.create(content, level = "M", min_version = 1, mask = nil)` | a QR code from a text or bytes; `level` is how much can be dirty: `"L"`, `"M"`, `"Q"` or `"H"` |
| `qrcode.wifi(name, password = "", kind = "WPA", hidden = false)` | the content of a code that joins a Wi-Fi network |
| `qrcode.contact(name, phone = "", email = "", url = "")` | the content of a contact card |
| `qrcode.pix(key, name, city, amount = nil, id = "***", note = "")` | the content of a Pix code, the Brazilian payment |
| `qrcode.read(rows)` | what rows of 0 and 1 say: `{text, bytes, version, level, mask, fixed}`, or `nil`; for photos, use `vellocv.QRCodeDetector` |

## frame

Tables of data: read, filter, group, join and summarize.

```velo
use frame
```

| How to use it | What it does |
|---|---|
| `frame.Frame` | a table: `where`, `select`, `drop`, `rename`, `with_column`, `sort`, `group`, `pivot`, `join`, `describe`, `head`, `unique`, `drop_empty`, `fill_empty`, `rows`, `column`, `to_csv`, `to_html`, `save` |
| `frame.Groups` | what `group` gives: `summary({total: ["price", "sum"]})` and `each(f)` |
| `frame.from_columns(columns)` | a table from `{name: [values]}` |
| `frame.from_rows(rows)` | a table from a list of maps |
| `frame.parse_csv(source, sep = ",")` | a table from CSV text; codes such as `007` stay as text |
| `frame.read_csv(file, sep = ",")` | a table from a CSV file (terminal) |

## symbolic

Algebra with letters, with exact fractions: simplify, derivatives, integrals, equations and LaTeX.

```velo
use symbolic
```

| How to use it | What it does |
|---|---|
| `symbolic.Expr` | an expression: works with `+ - * / **`; `put`, `value`, `to_fn`, `diff`, `integrate`, `area`, `expand`, `equals`, `letters`, `to_latex` |
| `symbolic.symbol(name)` | a letter to do math with |
| `symbolic.symbols(names)` | several letters: `let [x, y] = symbols("x y")` |
| `symbolic.call(name, a)` | a function on an expression: `call("sin", x)` |
| `symbolic.parse(source)` | an expression from text such as `"3x^2 + sin(x)"` |
| `symbolic.expand(a)` | multiply everything out |
| `symbolic.coefficients(a, letter = nil)` | the numbers of a polynomial, from the power 0 up |
| `symbolic.solve(equation, letter = nil)` | the real answers of an equation: exact when possible, or as numbers |
| `symbolic.taylor(a, order = 5, around = 0, letter = nil)` | the first terms of the Taylor series |
| `symbolic.diff(a, letter = nil, times = 1)` | the derivative |
| `symbolic.integrate(a, letter = nil)` | the integral, or `nil` when the library does not know it |

## solver

The best answer: linear programs, whole numbers, assignments, knapsacks, routes and puzzles with rules.

```velo
use solver
```

| How to use it | What it does |
|---|---|
| `solver.maximize(goal, limits = [], whole = [], bounds = {})` | the largest value of a sum under limits: `{status, value, values}`; `whole` for whole numbers |
| `solver.minimize(goal, limits = [], whole = [], bounds = {})` | the smallest value, in the same way |
| `solver.assign(costs, largest = false)` | who does what with the smallest total: `{total, pairs}` |
| `solver.knapsack(things, capacity)` | what to take when not everything fits |
| `solver.round_trip(distances, start = 0)` | a short way through every place and back; good, not always the best |
| `solver.Puzzle` | the class of `puzzle`: `choice(name, values)`, `rule(names, f)`, `different(names)`, `solve()`, `solutions(limit)` |
| `solver.puzzle()` | a problem of choices and rules, such as a school timetable |
| `solver.sudoku(grid)` | solve a sudoku |

## robotics

Control and movement for robots: PID, wheels, sensors, filters, paths and arms.

```velo
use robotics
```

| How to use it | What it does |
|---|---|
| `robotics.PID` | PID control with limits: `update(target, measured, dt)`, `reset()` |
| `robotics.Ramp` | a value that changes slowly, so the wheels do not slip |
| `robotics.wrap_angle(a)` | an angle between -pi and pi |
| `robotics.turn(from, to)` | the short way to turn from one angle to another |
| `robotics.map_range(x, a1, a2, b1, b2)` | move a number from one scale to another |
| `robotics.TwoWheels` | where a robot with two wheels is, from the encoders: `update(left, right)`, `move`, `pose`, `wheels(speed, turn)` |
| `robotics.mecanum(forward, side, turn_speed)` | the four wheels of a robot that goes to every side |
| `robotics.line_position(values, threshold = 0.2)` | where the line is under the sensors, from -1 to 1, or `nil` |
| `robotics.Calibration` | learns the limits of each sensor: `learn(values)`, `read(values)` |
| `robotics.Average` | the average of the last readings |
| `robotics.Median` | the middle of the last readings: a wrong one alone changes nothing |
| `robotics.Kalman` | Kalman filter for one number |
| `robotics.Complementary` | joins a gyroscope with an accelerometer or compass |
| `robotics.find_path(grid, from, to, diagonal = true)` | the shortest way in a map with walls (A*), or `nil` |
| `robotics.simplify_path(path, grid)` | only the corners of a path |
| `robotics.follow(pose, path, ahead = 0.2, speed = 0.3, arrive = 0.05)` | follow a path by looking ahead (pure pursuit): `{speed, turn, done, target}` |
| `robotics.arm_angles(x, y, a, b, elbow_up = false)` | the angles of an arm with two parts to reach a point, or `nil` |
| `robotics.arm_position(lengths, angles)` | where the end of an arm is |

## search

A search engine for your own texts, which understands accents, typing mistakes and beginnings of words.

```velo
use search
```

| How to use it | What it does |
|---|---|
| `search.words(s)` | the words of a text, without accents and capitals |
| `search.Index` | the class of `index`: `add(id, content)`, `remove(id)`, `search(query, limit, all, typos, where)`, `suggest(start)`, `to_map()` |
| `search.index(weights = {})` | a new index; `{title: 3}` makes the title matter three times more |
| `search.from_map(saved)` | an index that was saved with `to_map` |
| `search.highlight(source, query, size = 160)` | a piece of the text with the found words in `<mark>`, safe for HTML |

## zip

Make and open `.zip` and `.gz` files, and compress data.

```velo
use zip
```

| How to use it | What it does |
|---|---|
| `zip.MAX_SIZE` | the most that is opened, in bytes, unless you pass `max_size` |
| `zip.crc32(data)` | the check number of zip and gzip files |
| `zip.inflate(data, max_size = MAX_SIZE, partial = false)` | undo `deflate` |
| `zip.deflate(data, effort = 6)` | compress bytes or text; `effort` from 1 to 9 |
| `zip.gzip(data, effort = 6)` | a `.gz` file, as bytes |
| `zip.gunzip(data, max_size = MAX_SIZE)` | the content of a `.gz` file |
| `zip.create(files, effort = 6)` | a `.zip` from `{name: content}`, as bytes |
| `zip.entries(data)` | what is in a `.zip`, without opening |
| `zip.read(data, text = false, only = nil, max_size = MAX_SIZE)` | the files of a `.zip`: `{name: bytes}`, or texts with `text: true` |
| `zip.to_text(data)` | bytes as text |
| `zip.pack(source, file, effort = 6)` | put a folder or files in a `.zip` (terminal) |
| `zip.unpack(file, folder = ".", max_size = MAX_SIZE)` | open a `.zip` in a folder, refusing names that leave it (terminal) |

## png

Open, draw and save PNG pictures. A picture is `{width, height, data}`, with four numbers (red, green, blue and opacity, 0 to 255) for each dot.

```velo
use png
```

| How to use it | What it does |
|---|---|
| `png.is_png(data)` | whether the bytes are a PNG |
| `png.decode(data)` | open a PNG of any kind |
| `png.encode(image, effort = 6)` | a picture as the bytes of a PNG; `effort` from 1 to 9 |
| `png.blank(width, height, color = "#00000000")` | a new picture of one color |
| `png.dot(image, x, y)` | the color of a dot, as `[red, green, blue, opacity]` |
| `png.draw(image, top, x = 0, y = 0)` | put a picture on another one |
| `png.crop(image, x, y, width, height)` | a piece of a picture |
| `png.resize(image, width, height)` | a picture in another size |
| `png.zlib(data, effort = 6)` | compress bytes in the zlib format, as PNG and PDF use |
| `png.unfilter(raw, line, step, height)` | undo the filters of the lines of a PNG |

## latex

LaTeX in pages and in apps, without internet: formulas, chemistry, units and whole documents. It has [its own page](latex.html).

```velo
use latex
```

| How to use it | What it does |
|---|---|
| `latex.math(source, display = false, macros = {})` | the MathML of one formula; `display: true` puts it alone, larger |
| `latex.text(source, options = {})` | a text with formulas between `$ $`, as safe HTML |
| `latex.to_html(source, options = {})` | a document as HTML; options: `lang`, `macros`, `page`, `images`, `font` |
| `latex.render(target = nil, macros = {}, font = nil)` | draw the formulas between `$ $` in a part of the page; says how many |
| `latex.install(font = nil)` | put the style and the font in the page |
| `latex.css(font = nil)` | the style and the font, to write in a file |
| `latex.font_bytes()` | the font of the formulas, as the bytes of a `.woff2` |
| `latex.problems(source)` | what could not be understood, in a list |

## pdf

Open, show, edit and make PDF files, without internet and without other programs. It has [its own page](pdf.html).

```velo
use pdf
```

| How to use it | What it does |
|---|---|
| `pdf.open(data, password = "")` | open the bytes of a file, with its password if it has one |
| `pdf.load(path, password = "")` | open a file of the disk (terminal) |
| `pdf.create(options = {})` | a new document; options: `size`, `landscape` |
| `pdf.merge(docs)` | several documents in one |
| `pdf.show(target, doc, options = {})` | a reader in a page: zoom, search, and tools to write, draw, mark and fill in forms |
| `pdf.Document` | a document: `pages`, `add_page`, `remove_page`, `move_page`, `append`, `extract`, `info`, `set_info`, `outline`, `set_outline`, `text`, `find`, `fields`, `fill`, `flatten`, `font`, `measure`, `flow`, `save`, `write` |
| `pdf.Page` | a page: `text`, `lines`, `find`, `svg`, `images`, `links`, `notes`, `width`, `height`, `rotate`, `crop`, `write`, `image`, `rect`, `line`, `circle`, `ellipse`, `path`, `draw`, `highlight`, `link`, `note` |
| `pdf.SIZES` | the sizes of paper, in points: `A3`, `A4`, `A5`, `A6`, `Letter`, `Legal`, `Tabloid` |
| `pdf.cm(n)` | centimeters in points |
| `pdf.mm(n)` | millimeters in points |
