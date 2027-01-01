# Referencia de las bibliotecas de VelloScript

Todas las funciones, clases y valores de las [bibliotecas escritas en VelloScript](velo-libs.html), que cargas por su nombre: `use physics`. En las llamadas, `= valor` marca un argumento que puedes omitir. `tightbinding` tiene [sus propias páginas](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

| Biblioteca | Para qué sirve |
|---|---|
| [`velloscience`](#velloscience) | Métodos numéricos para ciencia, con base en SciPy. |
| [`linalg`](#linalg) | Álgebra lineal con listas de filas: sistemas, descomposiciones, valores propios, la exponencial de una matriz. |
| [`physics`](#physics) | Física: constantes, mecánica, órbitas, relatividad, mecánica cuántica y estadística, electromagnetismo, ondas. |
| [`chemistry`](#chemistry) | Química: elementos, fórmulas, reacciones, termodinámica, ácidos y bases, cinética. |
| [`biology`](#biology) | Biología: secuencias, proteínas, alineamiento, árboles, poblaciones, expresión génica, redes. |
| [`medicine`](#medicine) | Estadística médica, para estudio e investigación. |
| [`velloquantum`](#velloquantum) | Circuitos cuánticos, con base en Qiskit. |
| [`vellogame`](#vellogame) | Juegos 2D, con base en pygame. |
| [`vellomobile`](#vellomobile) | Aplicaciones móviles, con base en Capacitor. |
| [`learn`](#learn) | Aprender con ejemplos, sin internet. |
| [`neural`](#neural) | Redes neuronales pequeñas para imágenes, sonidos y números. |
| [`vision`](#vision) | Movimiento, colores, gestos y dibujos, a partir de imágenes. |
| [`ocr`](#ocr) | Texto en imágenes: escaneos, capturas de pantalla y fotos, sin internet. |
| [`vellocv`](#vellocv) | Visión por computadora con los nombres de OpenCV. |
| [`jpeg`](#jpeg) | Abrir y guardar imágenes JPEG. |
| [`hearing`](#hearing) | Notas, palmadas, y palabras y ruidos que tú enseñas. |
| [`language`](#language) | Texto en inglés, portugués y español, sin internet. |
| [`agents`](#agents) | Personajes que aprenden jugando. |
| [`validate`](#validate) | Revisar correos, direcciones, documentos y formularios. |
| [`fraction`](#fraction) | Fracciones exactas. |
| [`complex`](#complex) | Números complejos. |
| [`cache`](#cache) | Guardar resultados para usarlos de nuevo. |
| [`markdown`](#markdown) | Markdown a HTML. |
| [`cli`](#cli) | Argumentos de la línea de comandos. |
| [`trie`](#trie) | Encontrar palabras por su comienzo. |
| [`vellocss`](#vellocss) | VelloCSS: una hoja de estilos moderna, temas a partir de un color y clases utilitarias. |
| [`template`](#template) | Páginas, correos y otros textos a partir de un modelo con `{{ name }}`, `{% if %}` y `{% for %}`. |
| [`i18n`](#i18n) | Programas en más de un idioma: textos, plurales, números, dinero y fechas. |
| [`semver`](#semver) | Números de versión: comparar, ordenar, subir y comprobar rangos. |
| [`router`](#router) | Qué función responde a cada dirección, en un servidor y en una página. |
| [`machine`](#machine) | Máquinas de estados: un programa que siempre está en un estado conocido. |
| [`diff`](#diff) | Qué cambió entre dos textos o listas, y parches como los de git. |
| [`cron`](#cron) | Horarios que se repiten, escritos como `"30 7 * * mon-fri"`: minuto, hora, día, mes y día de la semana. |
| [`charts`](#charts) | Gráficos como imágenes SVG, para páginas, informes y archivos. |
| [`qrcode`](#qrcode) | Códigos QR de todos los tamaños, hechos en el dispositivo. |
| [`frame`](#frame) | Tablas de datos: leer, filtrar, agrupar, unir y resumir. |
| [`symbolic`](#symbolic) | Álgebra con letras, con fracciones exactas: simplificar, derivadas, integrales, ecuaciones y LaTeX. |
| [`solver`](#solver) | La mejor respuesta: programación lineal, números enteros, asignaciones, mochila, rutas y acertijos con reglas. |
| [`robotics`](#robotics) | Control y movimiento para robots: PID, ruedas, sensores, filtros, caminos y brazos. |
| [`search`](#search) | Un buscador para tus propios textos, que entiende acentos, errores al escribir y comienzos de palabras. |
| [`zip`](#zip) | Crear y abrir archivos `.zip` y `.gz`, y comprimir datos. |
| [`png`](#png) | Abrir, dibujar y guardar imágenes PNG. |
| [`latex`](#latex) | LaTeX en páginas y en aplicaciones, sin internet: fórmulas, química, unidades y documentos enteros. |
| [`pdf`](#pdf) | Abrir, mostrar, editar y crear archivos PDF, sin internet y sin otros programas. |

## velloscience

Métodos numéricos para ciencia, con base en SciPy.

```velo
use velloscience
```

| Cómo se usa | Qué hace |
|---|---|
| `velloscience.c` | velocidad de la luz en el vacío, m/s |
| `velloscience.h` | constante de Planck, J s |
| `velloscience.hbar` | constante de Planck reducida, J s |
| `velloscience.G` | constante de gravitación |
| `velloscience.e` | carga elemental, C |
| `velloscience.k` | constante de Boltzmann, J/K |
| `velloscience.N_A` | constante de Avogadro, 1/mol |
| `velloscience.R` | constante de los gases, J/(mol K) |
| `velloscience.F` | constante de Faraday, C/mol |
| `velloscience.m_e` | masa del electrón, kg |
| `velloscience.m_p` | masa del protón, kg |
| `velloscience.u` | unidad de masa atómica, kg |
| `velloscience.sigma` | constante de Stefan-Boltzmann |
| `velloscience.epsilon_0` | permitividad del vacío, F/m |
| `velloscience.mu_0` | permeabilidad del vacío, N/A² |
| `velloscience.g` | gravedad estándar, m/s² |
| `velloscience.atm` | atmósfera estándar, Pa |
| `velloscience.zero_Celsius` | 0 °C en kelvin |
| `velloscience.physical_constant(name)` | cualquier constante de CODATA por su nombre: `{value, unit, uncertainty}` |
| `velloscience.gamma(x)` | la función gamma |
| `velloscience.gammaln(x)` | logaritmo de la función gamma |
| `velloscience.beta(a, b)` | la función beta |
| `velloscience.betaln(a, b)` | logaritmo de la función beta |
| `velloscience.erf(x)` | la función error |
| `velloscience.erfc(a)` | 1 menos la función error, sin perder dígitos |
| `velloscience.ndtr(a)` | área bajo la curva normal estándar hasta `a` |
| `velloscience.ndtri(y0)` | el punto cuya área `ndtr` es `y0` |
| `velloscience.gammainc(a, x)` | función gamma incompleta P(a, x) |
| `velloscience.gammaincc(a, x)` | su complemento Q(a, x) = 1 - P(a, x) |
| `velloscience.betainc(aa, bb, xx)` | función beta incompleta |
| `velloscience.brentq(f, a, b, xtol = 2e-12, rtol = 8.881784197001252e-16, maxiter = 200)` | una raíz de `f` entre `a` y `b`, donde cambia de signo |
| `velloscience.minimize(f, x0, xatol = 1e-4, fatol = 1e-4, maxiter = nil, adaptive = false)` | el menor valor de una función de varias variables (Nelder-Mead) |
| `velloscience.solve(a, b)` | la `x` de un sistema de ecuaciones lineales |
| `velloscience.det(a)` | determinante |
| `velloscience.inv(a)` | inversa de una matriz |
| `velloscience.matmul(a, b)` | multiplicación de matrices |
| `velloscience.eigh(a)` | valores y vectores propios de una matriz simétrica |
| `velloscience.lstsq(a, b)` | la solución de mínimos cuadrados de un sistema con más ecuaciones que incógnitas |
| `velloscience.quad(f, a, b, epsabs = 1.49e-8, epsrel = 1.49e-8, limit = 1000)` | la integral de `f` de `a` a `b`, que puede ser `inf`: `{value, error, neval, success}` |
| `velloscience.trapezoid(y, x)` | el área bajo puntos medidos |
| `velloscience.OdeResult` | lo que devuelve `solve_ivp`: `t`, `y`, `success`, `message`, `last()` y `series(i)` |
| `velloscience.solve_ivp(f, t_span, y0, method = "RK45", t_eval = nil, rtol = 1e-3, atol = 1e-6, max_step = inf, jac = nil)` | resuelve la ecuación diferencial `y' = f(t, y)`: `"RK45"` para problemas normales, `"BDF"` para los rígidos |
| `velloscience.curve_fit(f, xs, ys, p0, sigma = nil, maxiter = 5000)` | los parámetros que acercan más una curva a los puntos: `{params, errors, cov, chi2, success}` |
| `velloscience.cubic_spline(x, y, bc = "not-a-knot")` | una función suave que pasa por los puntos |
| `velloscience.fft(re, im = nil)` | la transformada discreta de Fourier: `{re, im}` |
| `velloscience.ifft(re, im)` | la transformada inversa |
| `velloscience.fftfreq(n, d = 1.0)` | la frecuencia de cada elemento de `fft`, para muestras cada `d` segundos |
| `velloscience.Distribution` | una distribución de probabilidad: `pdf`, `pmf`, `cdf`, `sf`, `ppf`, `isf`, `std`, `variance` |
| `velloscience.norm(loc = 0.0, scale = 1.0)` | distribución normal |
| `velloscience.t(df)` | distribución t de Student |
| `velloscience.chi2(df)` | distribución ji cuadrado |
| `velloscience.f(dfn, dfd)` | distribución F |
| `velloscience.gamma_dist(a, scale = 1.0)` | distribución gamma |
| `velloscience.expon(scale = 1.0)` | distribución exponencial |
| `velloscience.beta_dist(a, b)` | distribución beta |
| `velloscience.binom(n, p)` | distribución binomial |
| `velloscience.poisson(mu)` | distribución de Poisson |
| `velloscience.ttest_ind(a, b, equal_var = true)` | ¿dos grupos tienen el mismo promedio? `equal_var: false` usa la prueba de Welch |
| `velloscience.ttest_1samp(a, popmean)` | ¿un grupo tiene este promedio? |
| `velloscience.ttest_rel(a, b)` | las mismas personas medidas dos veces |
| `velloscience.f_oneway(...groups)` | ¿varios grupos tienen el mismo promedio? (análisis de varianza) |
| `velloscience.rankdata(a)` | la posición de cada valor, desde 1; los valores iguales comparten el promedio |
| `velloscience.mannwhitneyu(a, b)` | ¿dos grupos vienen de la misma distribución? |
| `velloscience.kruskal(...groups)` | la misma pregunta para varios grupos |
| `velloscience.chi2_contingency(table, correction = true)` | ¿son independientes las filas y las columnas de una tabla de conteos? |
| `velloscience.fisher_exact(table)` | prueba exacta para una tabla 2x2: `{statistic, pvalue}` |
| `velloscience.linregress(x, y)` | la recta más cercana a los puntos, con su correlación y su valor p |
| `velloscience.pearsonr(x, y)` | correlación, y su valor p |
| `velloscience.spearmanr(x, y)` | correlación de las posiciones, y su valor p |
| `velloscience.bootstrap(data, f, samples = 9999, level = 0.95, seed = 1)` | el intervalo de cualquier estadística, sorteando muestras de los propios datos: `{value, low, high, stderr}` |
| `velloscience.permutation_test(a, b, f = nil, samples = 9999, seed = 1)` | con qué frecuencia el azar solo da una diferencia de este tamaño entre dos grupos: `{statistic, pvalue}` |

## linalg

Álgebra lineal con listas de filas: sistemas, descomposiciones, valores propios, la exponencial de una matriz.

```velo
use linalg
```

| Cómo se usa | Qué hace |
|---|---|
| `linalg.use_simd(on = true)` | activa o desactiva los bucles SIMD; los resultados coinciden hasta los últimos dígitos |
| `linalg.matmul(a, b)` | multiplicación de matrices |
| `linalg.matvec(a, v)` | una matriz por una lista de números |
| `linalg.transpose(a)` | las filas como columnas |
| `linalg.identity(n)` | la matriz identidad |
| `linalg.solve(a, b)` | la `x` de `a x = b`; `b` puede ser una matriz con una columna para cada sistema |
| `linalg.inv(a)` | inversa de una matriz |
| `linalg.det(a)` | determinante |
| `linalg.lu(a)` | dos triángulos y el orden de las filas: `{l, u, perm}` |
| `linalg.cholesky(a)` | el triángulo `l` con `l l^T = a`, para una matriz definida positiva |
| `linalg.qr(a)` | columnas perpendiculares y un triángulo: `{q, r}` |
| `linalg.lstsq(a, b)` | la solución de mínimos cuadrados; la más corta cuando hay muchas |
| `linalg.svd(a)` | valores singulares, desde el mayor: `{u, s, vt}` |
| `linalg.pinv(a, rtol = nil)` | la inversa en el sentido de los mínimos cuadrados, para cualquier matriz |
| `linalg.rank(a, rtol = nil)` | cuántas filas son independientes |
| `linalg.cond(a)` | cuánto puede crecer un error de los datos en `solve` |
| `linalg.norm(a, kind = "fro")` | el tamaño de una matriz o vector: `"fro"`, 1, 2 o `inf` |
| `linalg.eigh(a)` | valores y vectores propios de una matriz simétrica: `{values, vectors}` |
| `linalg.eig(a)` | lo mismo para cualquier matriz cuadrada, con resultados complejos: `{values, imag, vectors, vectors_imag}` |
| `linalg.expm(a)` | la exponencial de una matriz |

## physics

Física: constantes, mecánica, órbitas, relatividad, mecánica cuántica y estadística, electromagnetismo, ondas. Unidades del SI.

```velo
use physics
```

| Cómo se usa | Qué hace |
|---|---|
| `physics.G` | constante de gravitación |
| `physics.g_earth` | gravedad estándar en la Tierra, m/s² |
| `physics.c` | velocidad de la luz en el vacío, m/s |
| `physics.h` | constante de Planck, J s |
| `physics.k_B` | constante de Boltzmann, J/K |
| `physics.N_A` | constante de Avogadro, 1/mol |
| `physics.R` | constante de los gases, J/(mol K) |
| `physics.e_charge` | carga elemental, C |
| `physics.k_e` | constante de Coulomb, N m²/C² |
| `physics.eps_0` | permitividad del vacío, F/m |
| `physics.hbar` | constante de Planck reducida, J s |
| `physics.sigma_sb` | constante de Stefan-Boltzmann |
| `physics.mu_0` | permeabilidad del vacío, N/A² |
| `physics.m_e` | masa del electrón, kg |
| `physics.m_p` | masa del protón, kg |
| `physics.u_mass` | unidad de masa atómica, kg |
| `physics.eV` | un electronvoltio, en julios |
| `physics.mru_pos(s0, v, t)` | posición en movimiento uniforme |
| `physics.mruv_pos(s0, v0, a, t)` | posición con aceleración constante |
| `physics.mruv_vel(v0, a, t)` | velocidad con aceleración constante |
| `physics.torricelli_v(v0, a, delta_s)` | velocidad después de una distancia con aceleración constante |
| `physics.free_fall_time(height, gravity = 9.80665)` | cuánto dura una caída |
| `physics.free_fall_velocity(height, gravity = 9.80665)` | velocidad al final de una caída |
| `physics.projectile(v0, angle_deg, gravity = 9.80665)` | alcance, altura y tiempo de un lanzamiento |
| `physics.force(mass, acc)` | masa por aceleración |
| `physics.weight(mass, gravity = 9.80665)` | la fuerza de la gravedad sobre una masa |
| `physics.momentum(mass, vel)` | masa por velocidad |
| `physics.kinetic_energy(mass, vel)` | energía del movimiento |
| `physics.potential_energy(mass, height, gravity = 9.80665)` | energía de la altura |
| `physics.elastic_energy(k, x)` | energía en un resorte |
| `physics.work(f, dist, angle_deg = 0.0)` | trabajo de una fuerza en un ángulo |
| `physics.power(w, t)` | trabajo por segundo |
| `physics.gravitational_force(m1, m2, r)` | la atracción entre dos masas |
| `physics.escape_velocity(mass, radius)` | la velocidad para salir para siempre de un planeta |
| `physics.orbital_velocity(mass, radius)` | la velocidad de una órbita circular |
| `physics.ohm_voltage(i, r)` | tensión a partir de corriente y resistencia |
| `physics.ohm_current(v, r)` | corriente a partir de tensión y resistencia |
| `physics.ohm_resistance(v, i)` | resistencia a partir de tensión y corriente |
| `physics.electric_power(v, i)` | tensión por corriente |
| `physics.rc_time_constant(r, cap)` | qué tan rápido se carga un condensador |
| `physics.resistors_series(values)` | resistencias una tras otra |
| `physics.resistors_parallel(values)` | resistencias lado a lado |
| `physics.coulomb_force(q1, q2, r)` | la fuerza entre dos cargas |
| `physics.wave_speed(wavelength, freq)` | longitud de onda por frecuencia |
| `physics.snell_refraction(n1, theta1_deg, n2)` | el ángulo de la luz refractada, en grados; `nil` cuando toda se refleja |
| `physics.thin_lens_image(focal, obj_dist)` | dónde forma la imagen una lente delgada, y de qué tamaño |
| `physics.heat_sensible(mass, spec_heat, delta_t)` | el calor que cambia una temperatura |
| `physics.ideal_gas_pressure(moles, temp_k, volume_m3)` | presión de un gas ideal |
| `physics.carnot_efficiency(t_cold_k, t_hot_k)` | el mejor rendimiento de una máquina entre dos temperaturas |
| `physics.oscillator(omega, damping = 0.0, force = 0.0, drive = 0.0,` | un oscilador amortiguado y forzado a lo largo del tiempo |
| `physics.nbody(bodies, t_end, points = 100, softening = 0.0, big_g = 6.6743e-11)` | planetas, o cualquier cuerpo, que se atraen: una lista de `{mass, position, velocity}` |
| `physics.vis_viva(mu, r, semi_major)` | velocidad en una órbita a la distancia `r` |
| `physics.orbital_period(mu, semi_major)` | cuánto dura una vuelta |
| `physics.kepler_position(semi_major, eccentricity, mu, t)` | dónde está un cuerpo en su órbita en un instante |
| `physics.hohmann_transfer(mu, r1, r2)` | los dos encendidos que llevan una nave de una órbita circular a otra |
| `physics.rocket_equation(exhaust_velocity, mass_ratio)` | el cambio de velocidad que permite una razón de masas (Tsiolkovsky) |
| `physics.lorentz_factor(velocity)` | el factor de Lorentz de una velocidad |
| `physics.time_dilation(proper_time, velocity)` | el tiempo que mide alguien en reposo |
| `physics.length_contraction(proper_length, velocity)` | la longitud que mide alguien en reposo |
| `physics.relativistic_energy(mass, velocity = 0.0)` | energía total de una masa a una velocidad |
| `physics.rest_energy(mass)` | la energía de una masa en reposo, mc² |
| `physics.relativistic_momentum(mass, velocity)` | cantidad de movimiento a alta velocidad |
| `physics.velocity_addition(u, v)` | suma velocidades sin pasar de `c` |
| `physics.doppler_relativistic(rest_wavelength, velocity)` | la longitud de onda vista cuando la fuente se aleja |
| `physics.schwarzschild_radius(mass)` | el radio del que la luz no puede salir |
| `physics.de_broglie_wavelength(mass, velocity)` | la longitud de onda de una partícula en movimiento |
| `physics.photon_energy(wavelength)` | la energía de la luz de una longitud de onda |
| `physics.particle_in_box(n, length, mass = 9.1093837139e-31)` | niveles de energía en una caja, J |
| `physics.harmonic_level(n, omega)` | niveles de energía de un oscilador armónico |
| `physics.hydrogen_level(n, z = 1)` | niveles de energía de un átomo como el hidrógeno, eV |
| `physics.hydrogen_transition(n_from, n_to, z = 1)` | la longitud de onda de la luz entre dos niveles |
| `physics.tunneling_probability(energy, barrier, width, mass = 9.1093837139e-31)` | la probabilidad de que una partícula pase una barrera cuadrada, por debajo o por encima del tope |
| `physics.heisenberg_momentum(position_uncertainty)` | la menor incertidumbre de la cantidad de movimiento |
| `physics.schrodinger_1d(potential, x_min, x_max, points = 200, levels = 3, mass = 9.1093837139e-31)` | niveles de energía y ondas en cualquier potencial, una función de `x` en metros que da julios |
| `physics.maxwell_speeds(temperature, molar_mass_kg)` | las velocidades típicas de las moléculas de un gas |
| `physics.maxwell_distribution(speed, temperature, molar_mass_kg)` | qué tan común es una velocidad en un gas |
| `physics.partition_function(energies, temperature, degeneracies = nil)` | cómo se reparten las partículas entre los niveles de energía: probabilidades, energía, entropía |
| `physics.boltzmann_fraction(energy_gap, temperature, degeneracy_ratio = 1.0)` | qué tan ocupado está un nivel en relación con el de abajo |
| `physics.planck_spectrum(wavelength, temperature)` | la luz de un cuerpo caliente en una longitud de onda |
| `physics.wien_peak(temperature)` | la longitud de onda en la que un cuerpo caliente brilla más |
| `physics.stefan_boltzmann_power(area, temperature, emissivity = 1.0)` | la potencia que emite una superficie caliente |
| `physics.ising_2d(size, temperature, steps = 200, seed = 1, field = 0.0)` | el modelo de Ising de un imán: `{magnetization, energy, susceptibility, spins, ...}` |
| `physics.electric_field(charge, distance)` | el campo de una carga puntual |
| `physics.electric_potential(charge, distance)` | el potencial de una carga puntual |
| `physics.field_from_charges(charges, point)` | el campo en un punto, de varias cargas |
| `physics.solenoid_field(turns_per_metre, current, relative_permeability = 1.0)` | el campo magnético dentro de una bobina |
| `physics.lorentz_force(charge, velocity, magnetic_field, angle_deg = 90.0)` | la fuerza sobre una carga que se mueve en un campo magnético |
| `physics.cyclotron_radius(mass, velocity, charge, magnetic_field)` | el radio del círculo que hace |
| `physics.cyclotron_frequency(charge, mass, magnetic_field)` | cuántas vueltas por segundo |
| `physics.rlc_circuit(resistance, inductance, capacitance)` | dónde resuena un circuito RLC, y con qué nitidez |
| `physics.diffraction_angle(order, wavelength, spacing)` | adónde va la luz después de una red de difracción, en grados |
| `physics.rayleigh_resolution(wavelength, aperture)` | el menor detalle que puede ver un telescopio |
| `physics.brewster_angle(n1, n2)` | el ángulo en el que la luz reflejada queda polarizada |
| `physics.critical_angle(n1, n2)` | el ángulo a partir del cual toda la luz se refleja |
| `physics.reynolds_number(density, velocity, length, viscosity)` | qué tan suave o turbulento es un flujo |
| `physics.speed_of_sound(temperature, molar_mass_kg = 0.0289647, gamma = 1.4)` | la velocidad del sonido en un gas |
| `physics.doppler_sound(frequency, source_speed, observer_speed = 0.0, sound_speed = 343.0)` | el tono que se oye cuando se mueve la fuente o el oyente |
| `physics.propagate_uncertainty(f, values, uncertainties)` | cómo pasa a un resultado la incertidumbre de cada medida |
| `physics.weighted_line_fit(x, y, sigma)` | una recta por puntos que tienen barras de error |

## chemistry

Química: elementos, fórmulas, reacciones, termodinámica, ácidos y bases, cinética.

```velo
use chemistry
```

| Cómo se usa | Qué hace |
|---|---|
| `chemistry.ELEMENTS` | todos los elementos por su símbolo: `[número, nombre, masa]` |
| `chemistry.element(name_or_symbol)` | un elemento por su nombre o su símbolo |
| `chemistry.parse_formula(formula)` | los átomos de una fórmula, y su carga: `"Ca(OH)2"`, `"SO4-2"` |
| `chemistry.molar_mass(formula)` | la masa de un mol, en gramos |
| `chemistry.mass_fractions(formula)` | la parte de la masa de cada elemento |
| `chemistry.empirical_formula(percentages)` | la fórmula más simple a partir de los porcentajes medidos |
| `chemistry.Reaction` | una reacción balanceada, con `mass_balance()` |
| `chemistry.balance(reactants, products)` | balancea una reacción con los menores números enteros |
| `chemistry.limiting_reagent(reaction, amounts, grams = false)` | qué reactivo se acaba primero, y cuánto producto permite |
| `chemistry.percent_yield(actual, theoretical)` | el rendimiento de una reacción, en porcentaje |
| `chemistry.moles(grams, formula)` | gramos a moles |
| `chemistry.grams(moles, formula)` | moles a gramos |
| `chemistry.molarity(moles, litres)` | moles por litro |
| `chemistry.dilution(c1, v1 = nil, c2 = nil, v2 = nil)` | lo que falta en C1 V1 = C2 V2 |
| `chemistry.ideal_gas(pressure = nil, volume = nil, n = nil, temperature = nil)` | lo que falta entre presión (Pa), volumen (m³), moles y temperatura (K) |
| `chemistry.van_der_waals_pressure(n, volume, temperature, a, b)` | presión de un gas real |
| `chemistry.gibbs(enthalpy, entropy, temperature = 298.15)` | energía libre de Gibbs: por debajo de cero la reacción avanza sola |
| `chemistry.reaction_enthalpy(reaction, formation_enthalpies)` | el calor de una reacción, en kJ/mol (ley de Hess) |
| `chemistry.equilibrium_constant(delta_g, temperature = 298.15)` | la constante de equilibrio a partir de la energía libre |
| `chemistry.delta_g_from_k(k, temperature = 298.15)` | la energía libre a partir de la constante de equilibrio |
| `chemistry.vant_hoff(k1, t1, enthalpy, t2)` | la constante de equilibrio a otra temperatura |
| `chemistry.nernst(e0, n, reaction_quotient, temperature = 298.15)` | la tensión de una pila fuera de las condiciones estándar |
| `chemistry.membrane_potential(inside, outside, charge = 1.0, temperature = 310.15)` | la tensión entre los lados de una membrana celular |
| `chemistry.ph_of_strong_acid(concentration)` | pH de un ácido fuerte |
| `chemistry.ph_of_strong_base(concentration)` | pH de una base fuerte |
| `chemistry.ph_of_weak_acid(concentration, ka)` | pH de un ácido débil, sin la aproximación habitual |
| `chemistry.ph_of_weak_base(concentration, kb)` | pH de una base débil |
| `chemistry.buffer_ph(acid, base, pka)` | pH de una solución amortiguadora |
| `chemistry.buffer_capacity(acid, base, pka)` | cuánto resiste un cambio una solución amortiguadora |
| `chemistry.titration_curve(acid_concentration, acid_volume, base_concentration, ka, points = 100, max_ratio = 2.0)` | pH en función del volumen de base fuerte añadido a un ácido débil |
| `chemistry.solubility(ksp, cation = 1, anion = 1)` | cuánto de una sal se disuelve |
| `chemistry.ionic_strength(concentrations)` | la fuerza iónica de una solución |
| `chemistry.activity_coefficient(charge, ionic_strength_value, temperature = 298.15, ion_size = 4.0, model = "davies")` | cómo cambia a un ion la sal que lo rodea |
| `chemistry.water_density(temperature = 298.15)` | densidad del agua, kg/m³, de 0 a 40 °C |
| `chemistry.water_viscosity(temperature = 298.15)` | viscosidad del agua, centipoise, de 0 a 100 °C |
| `chemistry.water_permittivity(temperature = 298.15, pressure_bar = 1.0)` | permitividad relativa del agua |
| `chemistry.water_pkw(temperature = 298.15)` | pKw del agua, de 0 a 100 °C |
| `chemistry.water_kw(temperature = 298.15)` | Kw del agua |
| `chemistry.arrhenius(a, activation_energy, temperature)` | la constante de velocidad a una temperatura |
| `chemistry.activation_energy(k1, t1, k2, t2)` | la energía de activación a partir de dos medidas |
| `chemistry.eyring(delta_h, delta_s, temperature, kappa = 1.0)` | la velocidad a partir del estado de transición |
| `chemistry.integrated_rate(c0, k, t, order = 1)` | cuánto queda después de un tiempo, para orden 0, 1 o 2 |
| `chemistry.half_life(c0, k, order = 1)` | el tiempo hasta que queda la mitad |
| `chemistry.michaelis_menten(substrate, vmax, km)` | qué tan rápido trabaja una enzima |
| `chemistry.fit_michaelis_menten(substrate, rate)` | Vmax y Km a partir de medidas |
| `chemistry.simulate_kinetics(species, reactions, initial, t_end, points = 100)` | un conjunto de reacciones a lo largo del tiempo |

## biology

Biología: secuencias, proteínas, alineamiento, árboles, poblaciones, expresión génica, redes.

```velo
use biology
```

| Cómo se usa | Qué hace |
|---|---|
| `biology.complement(seq, rna = false)` | la otra hebra |
| `biology.reverse_complement(seq, rna = false)` | la otra hebra, en el orden de lectura |
| `biology.transcribe(dna)` | ADN a ARN |
| `biology.back_transcribe(rna)` | ARN a ADN |
| `biology.gc_content(seq)` | la proporción de G y C |
| `biology.codon_table(table = 1)` | el código genético, por su número del NCBI |
| `biology.translate(seq, table = 1, to_stop = false, cds = false, stop = "*")` | la proteína de una secuencia codificante |
| `biology.Orf` | un marco abierto de lectura: `start`, `end`, `strand`, `protein`, `length()` |
| `biology.find_orfs(seq, table = 1, min_aa = 30, require_start = true)` | los marcos abiertos de lectura de las dos hebras, del más largo al más corto |
| `biology.kmer_counts(seq, k)` | cuántas veces aparece cada palabra de `k` letras |
| `biology.melting_temp(seq, table = "DNA_NN3", dnac1 = 25.0, dnac2 = 25.0,` | la temperatura de fusión de un cebador, por los vecinos más cercanos |
| `biology.salt_correction(length, gc, Na = 50.0, K = 0.0, Tris = 0.0,` | cómo cambia la sal la temperatura de fusión |
| `biology.molecular_weight(seq, kind = "protein", circular = false, double_stranded = false)` | la masa de una proteína, de ADN o de ARN, en daltons |
| `biology.ProteinAnalysis` | una proteína: `aromaticity()`, `instability_index()`, `gravy()`, `charge_at_pH(ph)`, `isoelectric_point()` y más |
| `biology.blosum62(a, b)` | la puntuación BLOSUM62 de dos aminoácidos |
| `biology.Alignment` | dos secuencias alineadas, con `identity()` |
| `biology.align(a, b, local = false, match_ = 1.0, mismatch = -1.0,` | alinea dos secuencias: `local: true` para el mejor fragmento, `matrix: "BLOSUM62"` para proteínas |
| `biology.Motif` | un motivo: `frequencies()`, `pwm()`, `information_content()`, `consensus()`, `scan(seq)` |
| `biology.motif(sequences, alphabet = nil)` | un motivo a partir de secuencias alineadas del mismo largo |
| `biology.p_distance(a, b)` | la proporción de posiciones diferentes |
| `biology.jukes_cantor(a, b)` | sustituciones por posición (Jukes y Cantor, 1969) |
| `biology.kimura_2p(a, b)` | lo mismo, con dos tasas (Kimura, 1980) |
| `biology.Tree` | un árbol de especies: `leaves()`, `is_leaf()`, `newick()` |
| `biology.upgma(names, distances)` | un árbol en el que todas las hojas están a la misma distancia de la raíz |
| `biology.neighbor_joining(names, distances)` | el árbol que necesita menos cambios |
| `biology.distance_matrix(names, sequences, model = "kimura")` | las distancias entre todas las secuencias |
| `biology.hardy_weinberg(counts)` | ¿los conteos `[AA, Aa, aa]` siguen a Hardy-Weinberg? |
| `biology.fst(allele_frequencies, sizes = nil)` | cuánta de la variación está entre las poblaciones |
| `biology.nucleotide_diversity(sequences)` | la diferencia promedio entre dos secuencias |
| `biology.tajima_d(sequences)` | D de Tajima: lejos de 0 cuando hay selección o cambio de tamaño |
| `biology.fdr_bh(pvalues)` | valores p ajustados por Benjamini y Hochberg |
| `biology.bonferroni(pvalues)` | valores p ajustados por Bonferroni |
| `biology.DiffExpression` | el resultado de un gen, con `significant(alpha, min_fold)` |
| `biology.differential_expression(expression, group_a, group_b, paired = false, log_input = false, prior_count = 1.0)` | qué genes cambian entre dos grupos |
| `biology.enrichment(hits, universe, gene_set)` | ¿un conjunto de genes aparece más de lo esperado? |
| `biology.enrichment_many(hits, universe, gene_sets)` | lo mismo para muchos conjuntos, con valores q |
| `biology.Network` | una red: `nodes()`, `degree(n)`, `clustering(n)`, `shortest_paths(n)`, `betweenness()`, `components()` |
| `biology.network(edges)` | una red a partir de pares `[[a, b], ...]` |

## medicine

Estadística médica, para estudio e investigación. No diagnostica a nadie ni decide tratamientos.

```velo
use medicine
```

| Cómo se usa | Qué hace |
|---|---|
| `medicine.SurvivalCurve` | una curva de supervivencia: `at(t)`, `median()`, `rmst(t)` |
| `medicine.kaplan_meier(durations, observed)` | la curva de supervivencia; `observed` es verdadero cuando ocurrió el evento |
| `medicine.nelson_aalen(durations, observed)` | el riesgo acumulado |
| `medicine.logrank_test(durations_a, observed_a, durations_b, observed_b)` | ¿dos grupos tienen la misma supervivencia? |
| `medicine.CoxModel` | un modelo de Cox: `hazard_ratios()`, `confidence_intervals()`, `pvalues()`, `risk_score(x)`, `summary()` |
| `medicine.cox_ph(durations, observed, covariates, names = nil, penalizer = 0.0, max_iter = 50, tol = 1e-9)` | qué variables cambian el riesgo, y cuánto |
| `medicine.concordance_index(durations, predicted_risk, observed = nil)` | con qué frecuencia un modelo pone a dos pacientes en el orden correcto (0.5 es suerte) |
| `medicine.DoseResponse` | una curva dosis-respuesta: `ic50`, `hill`, `at(dose)`, `dose_for(fraction)` |
| `medicine.dose_response(doses, response, bottom = nil, top = nil)` | ajusta la curva de cuatro parámetros del efecto de un fármaco |
| `medicine.combination_index(dose_a, ic50_a, dose_b, ic50_b)` | dos fármacos juntos: por debajo de 1 se ayudan |
| `medicine.percent_inhibition(treated, control_mean, blank = 0.0)` | cuánto frena un tratamiento, en relación con el control |
| `medicine.PkResult` | un fármaco en la sangre: `cmax`, `tmax`, `half_life`, `at(t)` |
| `medicine.pk_one_compartment(dose, ka, ke, volume, times, F = 1.0, infusion = false)` | el modelo habitual de una pastilla |
| `medicine.pk_two_compartment(dose, ke, k12, k21, volume, t_end, points = 100)` | sangre y tejido, como ecuaciones diferenciales |
| `medicine.steady_state(dose, interval, ke, volume, F = 1.0)` | un fármaco tomado a intervalos regulares |
| `medicine.pk_from_data(times, concentration, dose = nil)` | los mismos números a partir de concentraciones medidas |
| `medicine.risk_ratio(table, level = 0.95)` | razón de riesgos de una tabla 2x2 `[[a, b], [c, d]]` |
| `medicine.odds_ratio(table, level = 0.95, correction = true)` | razón de momios de la misma tabla |
| `medicine.diagnostic_test(table, prevalence = nil, level = 0.95)` | sensibilidad, especificidad y valores predictivos de una prueba |
| `medicine.roc_curve(scores, labels)` | la curva ROC, y el área bajo ella |
| `medicine.logistic_regression(x, y, names = nil, max_iter = 50, tol = 1e-10, penalizer = 0.0)` | la probabilidad de un resultado a partir de varias variables |
| `medicine.sample_size_proportions(p1, p2, power = 0.8, alpha = 0.05, ratio = 1.0)` | personas necesarias para ver una diferencia entre dos proporciones |
| `medicine.sample_size_means(difference, sd, power = 0.8, alpha = 0.05, ratio = 1.0)` | personas necesarias para ver una diferencia entre dos promedios |
| `medicine.sample_size_survival(hazard_ratio, power = 0.8, alpha = 0.05, event_rate = 1.0, allocation = 0.5)` | eventos que necesita un estudio de supervivencia |
| `medicine.power_means(difference, sd, n_per_group, alpha = 0.05)` | la probabilidad de que un estudio de este tamaño encuentre la diferencia |
| `medicine.meta_analysis(effects, errors, method = "random", level = 0.95)` | una estimación a partir de varios estudios, `"fixed"` o `"random"` |
| `medicine.bland_altman(method_a, method_b, level = 0.95)` | ¿coinciden dos formas de medir? |
| `medicine.sir_model(beta, gamma, population, infected, days, recovered = 0.0, points = 200)` | una epidemia: susceptibles, infectados, recuperados |
| `medicine.seir_model(beta, sigma, gamma, population, infected, days, points = 200)` | lo mismo, con un período antes de transmitir |
| `medicine.effective_r(cases, generation_time = 5.0)` | el número de reproducción a partir de los casos nuevos de cada día |

## velloquantum

Circuitos cuánticos, con base en Qiskit.

```velo
use velloquantum
```

| Cómo se usa | Qué hace |
|---|---|
| `velloquantum.Complex` | un número complejo |
| `velloquantum.cpx(re = 0.0, im = 0.0)` | crea un número complejo |
| `velloquantum.cpx_exp(theta)` | el punto en un ángulo del círculo de radio 1 |
| `velloquantum.Statevector` | el estado exacto de los qubits: `probabilities()`, `expectation_z(q)`, `bloch_vector(q)`, `fidelity(other)` y más |
| `velloquantum.QuantumCircuit` | un circuito: puertas como `h`, `x`, `cx`, `rz` y `ccx`, `measure_all()`, `compose()`, `inverse()`, `depth()`, `draw()` |
| `velloquantum.Result` | lo que devuelve una ejecución: `get_counts()`, `get_statevector()`, `probabilities()` |
| `velloquantum.AerSimulator` | el simulador: `run(circuit, shots, seed)` |
| `velloquantum.bell_state(kind = "phi+")` | dos qubits entrelazados: `"phi+"`, `"phi-"`, `"psi+"`, `"psi-"` |
| `velloquantum.ghz_state(n)` | `n` qubits entrelazados |
| `velloquantum.qft(n, do_swaps = true)` | la transformada cuántica de Fourier |
| `velloquantum.iqft(n, do_swaps = true)` | su inversa |
| `velloquantum.grover_search(target, iterations = nil)` | la búsqueda de Grover de un texto de bits como `"101"` |
| `velloquantum.deutsch_jozsa(n, oracle_type = "balanced")` | el algoritmo de Deutsch-Jozsa: `"constant_0"`, `"constant_1"` o `"balanced"` |
| `velloquantum.quantum_teleportation(theta = 1.23, phi = 0.7)` | lleva un estado del qubit 0 al qubit 2 |
| `velloquantum.circuit(num_qubits, num_clbits = 0, name = "circuit")` | un `QuantumCircuit` nuevo |
| `velloquantum.simulator(method = "statevector")` | un `AerSimulator` nuevo |

## vellogame

Juegos 2D, con base en pygame. Además de los nombres de abajo: una constante para cada tecla (`K_a` a `K_z`, `K_0` a `K_9`, `K_UP`, `K_DOWN`, `K_LEFT`, `K_RIGHT`, `K_SPACE`, `K_RETURN`, `K_ESCAPE`, `K_TAB`, `K_BACKSPACE`, `K_LSHIFT`, `K_RSHIFT`, `K_LCTRL`, `K_LALT`), para cada tipo de evento (`QUIT`, `KEYDOWN`, `KEYUP`, `MOUSEMOTION`, `MOUSEBUTTONDOWN`, `MOUSEBUTTONUP`, `MOUSEWHEEL`, `WINDOWRESIZED`, `WINDOWFOCUSGAINED`, `WINDOWFOCUSLOST`, `FINGERDOWN`, `FINGERMOTION`, `FINGERUP`, `USEREVENT`), las opciones `SRCALPHA`, `RESIZABLE`, `SCALED` y `FULLSCREEN`, y los colores `BLACK`, `WHITE`, `RED`, `GREEN`, `BLUE`, `YELLOW`, `CYAN`, `MAGENTA`, `ORANGE`, `PURPLE`, `GRAY`, `DARK_GRAY`, `LIGHT_GRAY` y `TRANSPARENT`.

```velo
use vellogame
```

| Cómo se usa | Qué hace |
|---|---|
| `vellogame.init()` | inicia la biblioteca |
| `vellogame.quit()` | la termina |
| `vellogame.get_init()` | si se inició |
| `vellogame.run_loop(step_fn, max_headless_frames = 120, fps = 60)` | el bucle del juego: `step(dt)` se ejecuta en cada cuadro de la pantalla, hasta que devuelve `false` |
| `vellogame.Color` | un color, con `lerp`, `to_hex`, `to_css` y `correct_gamma` |
| `vellogame.Vector2` | un vector: `length()`, `normalize()`, `dot`, `cross`, `rotate`, `reflect`, `move_towards`, `distance_to` |
| `vellogame.Vector3` | un vector en tres dimensiones |
| `vellogame.Rect` | un rectángulo: `move`, `inflate`, `clamp`, `clip`, `union`, `collidepoint`, `colliderect`, `collidelist` |
| `vellogame.Surface` | una imagen donde se dibuja: `fill`, `blit`, `subsurface`, `copy`, `set_alpha`, `get_rect` |
| `vellogame.image` | imágenes de archivos: `await image.load("ship.png")` devuelve una `Surface` |
| `vellogame.draw` | formas: `rect`, `circle`, `ellipse`, `line`, `aaline`, `lines`, `polygon` |
| `vellogame.transform` | `scale`, `scale_by`, `rotate` y `flip` |
| `vellogame.Font` | una fuente: `render(text, antialias, color)` y `size(text)` |
| `vellogame.font` | `SysFont(name, size)` y `Font(name, size)` |
| `vellogame.Sprite` | un personaje o una cosa del juego, con `image`, `rect`, `update(dt)` y `kill()` |
| `vellogame.Group` | varios sprites: `add`, `remove`, `update(dt)`, `draw(surface)` |
| `vellogame.sprite` | colisiones: `spritecollide`, `spritecollideany`, `groupcollide`, `collide_rect`, `collide_circle` |
| `vellogame.Mask` | colisión punto por punto: `overlap`, `overlap_area`, `count` |
| `vellogame.Event` | un evento, con su `type` y sus datos |
| `vellogame.event` | `get()`, `poll()`, `peek()`, `post(event)`, `clear()` |
| `vellogame.key` | el teclado: `get_pressed()`, `is_down(key)` |
| `vellogame.mouse` | el ratón, o el primer dedo: `get_pos()`, `get_rel()`, `get_pressed()`, `set_visible(yes)` |
| `vellogame.touch` | los dedos: `get_fingers()`, `is_touch()`, y `pad(keys)`, botones en la pantalla que presionan teclas |
| `vellogame.Clock` | mantiene la velocidad del juego: `tick(fps)`, `get_fps()` |
| `vellogame.time` | `Clock()` y `get_ticks()` |
| `vellogame.Sound` | un sonido hecho de una frecuencia, una duración y un tipo de onda: `play()`, `set_volume(v)` |
| `vellogame.mixer` | `init()` y `Sound(...)` |
| `vellogame.display` | la ventana: `set_mode([width, height])`, `set_caption(text)`, `flip()`, `update()`, `set_smoothing(yes)`, `toggle_fullscreen()` |

## vellomobile

Aplicaciones móviles, con base en Capacitor.

```velo
use vellomobile
```

| Cómo se usa | Qué hace |
|---|---|
| `vellomobile.VERSION` | la versión de la línea de comandos |
| `vellomobile.Capacitor` | el puente nativo |
| `vellomobile.WebPlugin` | la clase que extiende un plugin |
| `vellomobile.CapacitorException` | el error de un plugin, con un `code` |
| `vellomobile.ExceptionCode` | los códigos: `Unimplemented`, `Unavailable` |
| `vellomobile.Directory` | las carpetas de `Filesystem`, como `Documents` |
| `vellomobile.Encoding` | los formatos de texto de `Filesystem` |
| `vellomobile.register_plugin(name, impl)` | añade un plugin tuyo |
| `vellomobile.register_default_plugins(base_dir = "")` | los plugins listos, en un mapa: `App`, `Device`, `Preferences`, `Filesystem`, `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar`, `LocalNotifications` |
| `vellomobile.get_platform()` | `"web"`, `"android"` o `"ios"` |
| `vellomobile.is_native_platform()` | si se ejecuta en una aplicación |
| `vellomobile.is_plugin_available(name)` | si existe un plugin |
| `vellomobile.convert_file_src(file_path)` | una dirección que la aplicación puede cargar, a partir de la ruta de un archivo |
| `vellomobile.init_project(project_dir, app_name, app_id, web_dir = "dist")` | escribe la configuración de una aplicación nueva |
| `vellomobile.add_platform(project_dir, platform)` | crea el proyecto `"android"` o `"ios"` |
| `vellomobile.copy_web(project_dir, target_platform = nil)` | copia los archivos web dentro de los proyectos |
| `vellomobile.update_plugins(project_dir, plugin_names = [])` | escribe la lista de plugins |
| `vellomobile.sync(project_dir, target_platform = nil, plugin_names = [])` | copia y actualiza a la vez |
| `vellomobile.ls(project_dir)` | las plataformas y los plugins de un proyecto |
| `vellomobile.doctor(project_dir)` | revisa qué falta |
| `vellomobile.new_app(folder, app_name, app_id)` | crea la carpeta de una aplicación nueva, lista para abrir |
| `vellomobile.write_workflow(project_dir, version = "latest", platforms = ["android", "ios"], repo_dir = nil)` | escribe el workflow de GitHub que construye el APK, el AAB y la aplicación de iOS |
| `vellomobile.app_platform()` | dónde se ejecuta la página ahora: `"web"`, `"android"` o `"ios"` |
| `vellomobile.call(plugin, method, options = {})` | llama a un método de un plugin nativo, también uno tuyo: `await call("Hello", "say", {name: "Ana"})` |
| `vellomobile.to_base64(data)` | bytes como texto base64 |
| `vellomobile.from_base64(s)` | texto base64 como bytes |

## learn

Aprender con ejemplos, sin internet. Todo modelo tiene `fit(rows, labels)`, `predict(row)`, `chances(row)` y `to_data()`.

```velo
use learn
```

| Cómo se usa | Qué hace |
|---|---|
| `learn.nearest(k = 5)` | deciden los `k` ejemplos más parecidos |
| `learn.Nearest` | la clase de `nearest` |
| `learn.tree(deep = 8, seed = 1)` | una pregunta a la vez; `rules(names)` las muestra |
| `learn.Tree` | la clase de `tree` |
| `learn.forest(n = 30, deep = 10, seed = 1)` | muchos árboles que votan; `matters(rows, labels)` dice qué columnas cuentan |
| `learn.Forest` | la clase de `forest` |
| `learn.weights(rounds = 200, rate = 0.5)` | regresión logística: pequeña y rápida, buena con muchas columnas |
| `learn.Weights` | la clase de `weights` |
| `learn.boost(opts = {})` | árboles que se corrigen entre sí: por lo general, lo mejor para tablas; `opts`: `{rounds: 120, rate: 0.1, deep: 4, hold: 0}` |
| `learn.boost_numbers(opts = {})` | lo mismo, para números: precios, temperaturas |
| `learn.Boost` | la clase de `boost`; `matters()` dice qué columnas ayudaron |
| `learn.line(calm = 0)` | regresión lineal: `start` y `weights` se pueden leer; `calm` mantiene los pesos pequeños (ridge) |
| `learn.Line` | la clase de `line` |
| `learn.scaler()` | lleva todas las columnas al mismo tamaño: `fit(rows)`, `all(rows)`, `one(row)` |
| `learn.Scaler` | la clase de `scaler` |
| `learn.predict_number(rows, numbers, row, k = 5)` | un número a partir de los ejemplos cercanos |
| `learn.groups(rows, k, seed = 1)` | separa ejemplos sin etiquetas: `{centers, groups, of(row)}` |
| `learn.squeeze(rows, n = 2)` | muchas columnas en `n`: `{to(row), keeps}` |
| `learn.strange(rows, k = 4)` | una función que dice cuán distinta de los ejemplos es una fila; cerca de 1 es normal |
| `learn.report(real, answers)` | qué tan buenas son las respuestas: `{right, table, each}` |
| `learn.report_numbers(real, answers)` | qué tan buenas son las respuestas, para números: `{far, rmse, fits}`; `fits` es el R² |
| `learn.trial(make, rows, labels, parts = 5, seed = 1)` | entrena y prueba varias veces, siempre con ejemplos no vistos |
| `learn.trial_numbers(make, rows, numbers, parts = 5, seed = 1)` | lo mismo que `trial`, para números; devuelve un `report_numbers` |
| `learn.open(data)` | un modelo guardado con `to_data()` |
| `learn.apart(a, b)` | la distancia entre dos filas |
| `learn.soft(scores)` | convierte puntuaciones en probabilidades que suman 1 |
| `learn.dice(seed = 1)` | números aleatorios que se repiten con la misma semilla |
| `learn.shuffled(list, roll)` | una lista en orden aleatorio |

## neural

Redes neuronales pequeñas para imágenes, sonidos y números.

```velo
use neural
```

| Cómo se usa | Qué hace |
|---|---|
| `neural.net(shape, layers, names, opts = {})` | una red a partir de la forma de la entrada, de sus capas y de los nombres de las respuestas |
| `neural.ready_for(size, names, opts = {})` | una red lista para un tipo de cosa: `[height, width, channels]` o una cantidad de columnas |
| `neural.Net` | la clase de `net`: `fit(xs, labels, opts)`, `predict(x)`, `predict_all(xs)`, `chances(x)`, `features(x)`, `to_data()` |
| `neural.dense(n, act = "relu")` | una capa en la que todo está conectado |
| `neural.conv(n, size = 3, act = "relu")` | una capa que busca formas pequeñas en una imagen |
| `neural.pool(size = 2)` | una capa que hace más pequeña la imagen |
| `neural.drop(share = 0.25)` | una capa que apaga una parte de los valores mientras aprende |
| `neural.norm()` | una capa que mantiene los valores alrededor de 0: las redes más profundas aprenden más rápido |
| `neural.open(d)` | una red guardada con `to_data()` |
| `neural.pack(w)` | números en un texto compacto |
| `neural.unpack(p)` | deshace `pack` |

## vision

Movimiento, colores, gestos y dibujos, a partir de imágenes.

```velo
use vision
```

| Cómo se usa | Qué hace |
|---|---|
| `vision.gray(pic)` | una imagen en gris |
| `vision.resize(g, w, h)` | otro tamaño |
| `vision.middle(g)` | el cuadrado del medio |
| `vision.even(list)` | hace parecidas las imágenes oscuras y las claras |
| `vision.look(pic, size = 24)` | lo que una red recibe de una imagen, en gris |
| `vision.look_color(pic, size = 24)` | lo mismo, en color |
| `vision.vary(x, size, roll, channels = 1, mirror = true)` | un poco distinta cada vez, para que pocos ejemplos enseñen más |
| `vision.lines(g, cells = 4)` | dónde están las líneas de una imagen, y su dirección |
| `vision.movement(before, now, least = 0.09)` | qué se movió entre dos imágenes: `{much, x, y}` |
| `vision.hex_color(text)` | un color a partir de su código |
| `vision.hsv(r, g, b)` | tono, saturación y valor |
| `vision.find_color(pic, color, loose = 1)` | la parte de la imagen que tiene un color: `{much, x, y, box}` |
| `vision.palette(pic, n = 5)` | los `n` colores que más ocupan la imagen |
| `vision.even_points(pts, n = 48)` | `n` puntos a la misma distancia a lo largo de un dibujo |
| `vision.gestures(data = nil)` | aprende gestos con uno o pocos ejemplos: `learn(name, drawing)`, `guess(drawing)`, `forget(name)` |
| `vision.Gestures` | la clase de `gestures` |
| `vision.shapes()` | ya conoce dibujos simples: círculo, cuadrado, estrella, corazón, flecha... |
| `vision.ink(drawing, size = 28, thick = 1.3)` | un dibujo como una imagen gris pequeña, para una red |

## ocr

Texto en imágenes: escaneos, capturas de pantalla y fotos, sin internet.

```velo
use ocr
```

| Cómo se usa | Qué hace |
|---|---|
| `ocr.read(img, opts = {})` | la página entera: `{text, sure, angle, lines}`; `opts`: `{photo: true}` endereza una hoja en una foto, `{least: 0.5}` omite las líneas dudosas |
| `ocr.read_line(img, opts = {})` | una imagen con una sola línea: más rápido |

## vellocv

Visión por computadora con los nombres de OpenCV. En mayúsculas están las mismas constantes de OpenCV, como `COLOR_BGR2GRAY`.

```velo
use vellocv
```

| Cómo se usa | Qué hace |
|---|---|
| `vellocv.Mat` | una imagen: `rows`, `cols`, `channels`, `data`; `at(y, x)`, `set(y, x, value)`, `roi(x, y, w, h)`, `paste(other, x, y)`, `copy()`, `astype(kind)`, `tolist()` |
| `vellocv.imread(path, flags = 1)` | abre un archivo PNG o JPEG (terminal) |
| `vellocv.imwrite(path, img, quality = 95)` | guarda como `.png` o `.jpg` |
| `vellocv.imdecode(bytes, flags = 1)` | una imagen a partir de los bytes de un archivo |
| `vellocv.imencode(ext, img, quality = 95)` | los bytes de un archivo `".png"` o `".jpg"` |
| `vellocv.from_rgba(pic, alpha = false)` | una imagen a partir de `{width, height, data}`, como el `ImageData` de un canvas |
| `vellocv.to_rgba(src)` | lo contrario, para mostrar en un canvas |
| `vellocv.zeros(shape, kind = "uint8")` | una imagen negra: `[rows, cols]` o `[rows, cols, channels]` |
| `vellocv.ones(shape, kind = "uint8")` | una imagen llena de 1 |
| `vellocv.full(shape, value, kind = "uint8")` | una imagen de un solo color |
| `vellocv.array(rows, kind = "uint8")` | una imagen a partir de listas de números |
| `vellocv.cvtColor(src, code)` | cambia los colores: gris, HSV, HLS, Lab, YCrCb, RGB |
| `vellocv.split(src)` | una imagen por cada canal |
| `vellocv.merge(parts)` | los canales de vuelta en una imagen |
| `vellocv.copyMakeBorder(src, top, bottom, left, right, kind = 4, value = 0)` | pone un borde alrededor |
| `vellocv.resize(src, dsize, fx = 0, fy = 0, interpolation = 1)` | otro tamaño |
| `vellocv.flip(src, way)` | refleja: 0 arriba y abajo, 1 izquierda y derecha, -1 los dos |
| `vellocv.transpose(src)` | las filas se vuelven columnas |
| `vellocv.rotate(src, code)` | gira 90, 180 o 270 grados |
| `vellocv.hconcat(list_)` | imágenes lado a lado |
| `vellocv.vconcat(list_)` | imágenes una sobre otra |
| `vellocv.getRotationMatrix2D(center, angle, scale = 1)` | la matriz que gira alrededor de un punto |
| `vellocv.getAffineTransform(src, dst)` | la matriz que lleva 3 puntos a otros 3 |
| `vellocv.getPerspectiveTransform(src, dst)` | la matriz que lleva 4 puntos a otros 4 |
| `vellocv.invertAffineTransform(m)` | la matriz del camino de vuelta |
| `vellocv.warpAffine(src, m, dsize, flags = 1, border = 0, value = 0)` | gira, mueve y estira con una matriz 2 x 3 |
| `vellocv.warpPerspective(src, m, dsize, flags = 1, border = 0, value = 0)` | lo mismo, con perspectiva (matriz 3 x 3) |
| `vellocv.remap(src, mapx, mapy, interpolation = 1, border = 0, value = 0)` | cada punto viene del lugar que indiques |
| `vellocv.perspectiveTransform(points, m)` | a dónde van los puntos con una matriz |
| `vellocv.transform` | lo mismo que `perspectiveTransform` |
| `vellocv.add(a, b, mask = nil)` | suma, sin pasar de 255 |
| `vellocv.subtract(a, b, mask = nil)` | diferencia, sin bajar de 0 |
| `vellocv.addWeighted(a, alpha, b, beta, gamma = 0)` | mezcla dos imágenes |
| `vellocv.absdiff(a, b)` | cuánto difiere cada punto |
| `vellocv.multiply(a, b, scale = 1)` | producto, punto a punto |
| `vellocv.divide(a, b, scale = 1)` | división, punto a punto; por 0 da 0 |
| `vellocv.LUT(src, table)` | cambia cada valor por otro, con una tabla de 256 |
| `vellocv.min_(a, b)` | el menor de cada punto (`cv.min` en Python) |
| `vellocv.max_(a, b)` | el mayor de cada punto (`cv.max` en Python) |
| `vellocv.bitwise_and(a, b, mask = nil)` | lo que está en las dos; con máscara, recorta una parte |
| `vellocv.bitwise_or(a, b, mask = nil)` | lo que está en cualquiera de las dos |
| `vellocv.bitwise_xor(a, b, mask = nil)` | lo que está en solo una |
| `vellocv.bitwise_not(a, mask = nil)` | el negativo |
| `vellocv.convertScaleAbs(src, alpha = 1, beta = 0)` | `alpha * x + beta`, positivo y hasta 255 |
| `vellocv.inRange(src, low, high)` | 255 donde el color está entre dos colores |
| `vellocv.mean(src, mask = nil)` | el promedio de cada canal |
| `vellocv.sumElems(src)` | la suma de cada canal |
| `vellocv.meanStdDev(src, mask = nil)` | promedio y desviación estándar |
| `vellocv.minMaxLoc(src, mask = nil)` | `[mínimo, máximo, dónde está el mínimo, dónde está el máximo]` |
| `vellocv.countNonZero(src)` | cuántos puntos no son 0 |
| `vellocv.norm(src, other = nil, kind = 4)` | el tamaño de una imagen, o la distancia entre dos |
| `vellocv.PSNR(a, b)` | cuánto se parecen dos imágenes, en dB: por encima de 40, el ojo no ve diferencia |
| `vellocv.normalize(src, alpha = 1, beta = 0, kind = 4)` | lleva los valores a un intervalo |
| `vellocv.calcHist(src, channel = 0, mask = nil, bins = 256, range_ = [0, 256])` | cuántos puntos hay de cada valor |
| `vellocv.equalizeHist(src)` | más contraste |
| `vellocv.createCLAHE(clipLimit = 40, tileGridSize = [8, 8])` | más contraste, parte por parte: `createCLAHE(2, [8, 8]).apply(img)` |
| `vellocv.CLAHE` | la clase de `createCLAHE` |
| `vellocv.filter2D(src, ddepth, kernel, delta = 0, border = 4)` | un filtro con los números que des |
| `vellocv.sepFilter2D(src, ddepth, kx, ky, delta = 0, border = 4)` | un filtro hecho de una fila y una columna: más rápido |
| `vellocv.blur(src, ksize, border = 4)` | promedio de los puntos de alrededor |
| `vellocv.boxFilter(src, ddepth, ksize, normalize = true, border = 4)` | lo mismo, o la suma con `normalize: false` |
| `vellocv.getGaussianKernel(size, sigma = 0)` | los números de un filtro gaussiano |
| `vellocv.GaussianBlur(src, ksize, sigmaX = 0, sigmaY = 0, border = 4)` | un desenfoque suave |
| `vellocv.medianBlur(src, size)` | quita puntitos |
| `vellocv.bilateralFilter(src, d, sigmaColor, sigmaSpace, border = 4)` | un desenfoque que mantiene los bordes |
| `vellocv.Sobel(src, ddepth, dx, dy, ksize = 3, scale = 1, delta = 0, border = 4)` | cuánto cambia la imagen en una dirección |
| `vellocv.Scharr(src, ddepth, dx, dy, scale = 1, delta = 0, border = 4)` | un `Sobel` 3 x 3 más exacto |
| `vellocv.Laplacian(src, ddepth, ksize = 1, scale = 1, delta = 0, border = 4)` | donde la imagen cambia rápido, en cualquier dirección |
| `vellocv.Canny(src, low, high, apertureSize = 3, L2gradient = false)` | bordes finos |
| `vellocv.threshold(src, thresh, maxval = 255, kind = 0)` | `[límite, imagen]`: blanco y negro; `THRESH_OTSU` halla el límite |
| `vellocv.adaptiveThreshold(src, maxval, method, kind, blockSize, C)` | blanco y negro con un límite para cada parte: bueno con sombras |
| `vellocv.getStructuringElement(shape, ksize)` | la forma que usan `erode` y `dilate` |
| `vellocv.erode(src, kernel = nil, iterations = 1)` | lo claro se hace más fino |
| `vellocv.dilate(src, kernel = nil, iterations = 1)` | lo claro se hace más grueso |
| `vellocv.morphologyEx(src, op, kernel = nil, iterations = 1)` | apertura, cierre, gradiente, top hat, black hat |
| `vellocv.distanceTransform(src, kind = 2, maskSize = 0)` | la distancia de cada punto al 0 más cercano |
| `vellocv.pyrDown(src)` | la mitad del tamaño, sin dientes de sierra |
| `vellocv.pyrUp(src)` | el doble del tamaño |
| `vellocv.integral(src)` | sumas desde la esquina: la suma de cualquier caja en 4 cuentas |
| `vellocv.findContours(src, mode = 0, method = 2)` | `[contornos, árbol]`: los bordes de cada forma blanca, con los agujeros |
| `vellocv.connectedComponents(src, connectivity = 8)` | `[cuántas, etiquetas]`: un número para cada forma separada |
| `vellocv.connectedComponentsWithStats(src, connectivity = 8)` | lo mismo, con caja, área y centro |
| `vellocv.floodFill(src, seed, color, loDiff = 0, upDiff = 0, connectivity = 4)` | pinta desde un punto hasta los bordes |
| `vellocv.contourArea(c, oriented = false)` | área |
| `vellocv.arcLength(c, closed)` | longitud del borde |
| `vellocv.boundingRect(c)` | `[x, y, ancho, alto]` |
| `vellocv.approxPolyDP(c, epsilon, closed)` | la misma forma con menos puntos |
| `vellocv.convexHull(points)` | la goma elástica alrededor de los puntos |
| `vellocv.isContourConvex(c)` | ¿no tiene entrantes? |
| `vellocv.minAreaRect(points)` | la menor caja girada: `[centro, tamaño, ángulo]` |
| `vellocv.boxPoints(rect)` | las 4 esquinas de esa caja |
| `vellocv.minEnclosingCircle(points)` | `[centro, radio]` |
| `vellocv.pointPolygonTest(c, point, measure = false)` | dentro, fuera o en el borde, o la distancia |
| `vellocv.moments(src, binary = false)` | área, centro e inclinación de una forma |
| `vellocv.HuMoments(m)` | 7 números que no cambian cuando la forma gira o crece |
| `vellocv.matchShapes(a, b, method = 1, _ = 0)` | cuánto difieren dos formas; 0 es igual |
| `vellocv.fitLine(points)` | la recta que pasa más cerca de los puntos |
| `vellocv.matchTemplate(src, templ, method = 5)` | cuánto se parece cada lugar a una imagen más pequeña |
| `vellocv.HoughLines(src, rho, theta, threshold)` | rectas: `[distancia, ángulo]` |
| `vellocv.HoughLinesP(src, rho, theta, threshold, minLineLength = 0, maxLineGap = 0)` | trozos de rectas: `[x1, y1, x2, y2]` |
| `vellocv.HoughCircles(src, method, dp, minDist, param1 = 100, param2 = 100, minRadius = 0, maxRadius = 0)` | círculos: `[x, y, radio]` |
| `vellocv.cornerHarris(src, blockSize, ksize, k)` | cuánto de esquina tiene cada punto |
| `vellocv.cornerMinEigenVal(src, blockSize, ksize = 3)` | lo mismo, de Shi y Tomasi |
| `vellocv.goodFeaturesToTrack(src, maxCorners, qualityLevel, minDistance, mask = nil, blockSize = 3, useHarris = false, k = 0.04)` | las mejores esquinas para seguir |
| `vellocv.FAST(src, threshold = 10, nonmaxSuppression = true)` | esquinas, muy rápido, para video |
| `vellocv.ORB_create(nfeatures = 500, scaleFactor = 1.2, nlevels = 8, fastThreshold = 20)` | halla y describe esquinas: `detectAndCompute(img)` |
| `vellocv.ORB` | la clase de `ORB_create` |
| `vellocv.BFMatcher` | pares de esquinas parecidas en dos imágenes |
| `vellocv.findHomography(src, dst, method = 0, limit = 3)` | `[matriz, qué puntos sirven]` entre dos fotos de algo plano; `RANSAC` ignora los pares equivocados |
| `vellocv.calcOpticalFlowPyrLK(prev, next, points, winSize = [21, 21], maxLevel = 3, iterations = 30, epsilon = 0.01)` | a dónde fue cada punto de un cuadro al siguiente |
| `vellocv.BackgroundSubtractor` | la clase de `createBackgroundSubtractor` |
| `vellocv.createBackgroundSubtractor(history = 200, varThreshold = 16)` | lo que se mueve ante una cámara quieta: `apply(frame)` |
| `vellocv.kmeans(rows, k, iterations = 20, epsilon = 0.1, attempts = 3, seed = 1)` | filas en `k` grupos |
| `vellocv.posterize(src, k)` | solo los `k` colores principales |
| `vellocv.line(img, a, b, color, thickness = 1, lineType = 8)` | una línea |
| `vellocv.arrowedLine(img, a, b, color, thickness = 1, lineType = 8, tipLength = 0.1)` | una flecha |
| `vellocv.rectangle(img, a, b, color = nil, thickness = 1, lineType = 8)` | una caja; `thickness: -1` la rellena |
| `vellocv.circle(img, center, radius, color, thickness = 1, lineType = 8)` | un círculo |
| `vellocv.ellipse(img, center, axes, angle = 0, from = 0, to = 360, color = 255, thickness = 1, lineType = 8)` | una elipse, o una porción de ella |
| `vellocv.ellipse2Poly(center, axes, angle, from, to, delta = 1)` | los puntos de una elipse |
| `vellocv.polylines(img, shapes, closed, color, thickness = 1, lineType = 8)` | líneas que unen puntos |
| `vellocv.fillPoly(img, shapes, color, lineType = 8)` | pinta el interior de formas |
| `vellocv.fillConvexPoly` | lo mismo, para una forma |
| `vellocv.drawContours(img, contours, contourIdx, color, thickness = 1, lineType = 8)` | dibuja lo que halló `findContours`; -1 son todos |
| `vellocv.drawMarker(img, at, color, markerType = 0, markerSize = 20, thickness = 1, lineType = 8)` | una cruz, una estrella, un rombo, un cuadrado |
| `vellocv.putText(img, text, at, font = 0, scale = 1, color = 255, thickness = 1, lineType = 8)` | escribe; los acentos funcionan |
| `vellocv.getTextSize(text, font = 0, scale = 1, thickness = 1)` | `[[ancho, alto], lo que baja de la línea]` |
| `vellocv.applyColorMap(src, kind)` | un mapa de calor: `COLORMAP_JET`, `COLORMAP_HOT`, `COLORMAP_VIRIDIS` |
| `vellocv.QRCodeDetector` | códigos QR en fotos: `detectAndDecode(img)`, `detectAndDecodeMulti(img)` |
| `vellocv.find_page(img)` | las 4 esquinas de una hoja de papel en una foto, o `nil` |
| `vellocv.straighten(img, corners = nil)` | la hoja como si se viera desde arriba |

## jpeg

Abrir y guardar imágenes JPEG.

```velo
use jpeg
```

| Cómo se usa | Qué hace |
|---|---|
| `jpeg.is_jpeg(data)` | ¿es el comienzo de un archivo JPEG? |
| `jpeg.decode(data, turn = true)` | `{width, height, data}` con 4 números para cada punto; `turn` obedece a la posición de la cámara |
| `jpeg.encode(image, quality = 90)` | los bytes de un archivo; `quality` de 1 a 100 |

## hearing

Notas, palmadas, y palabras y ruidos que tú enseñas. Un sonido es una lista de muestras, con `rate` muestras por segundo.

```velo
use hearing
```

| Cómo se usa | Qué hace |
|---|---|
| `hearing.loudness(x)` | qué tan fuerte es un sonido |
| `hearing.slower(x, from, to)` | el mismo sonido con menos muestras por segundo |
| `hearing.spectrum(x)` | la fuerza de cada frecuencia; la cantidad de muestras debe ser una potencia de 2 |
| `hearing.note(x, rate)` | la nota de una voz, un silbido o un instrumento, y cuánta certeza hay |
| `hearing.picture(x, rate, bands = 20, frames = nil)` | tiempo y frecuencias como una lista de números, para comparar o para una red |
| `hearing.trim(x, rate)` | sin el silencio de antes y de después |
| `hearing.match_(a, b)` | cuánto se parecen dos sonidos, incluso a distintas velocidades |
| `hearing.words(rate, data = nil)` | aprende palabras y ruidos: `learn(name, sound)`, `guess(sound)`, `forget(name)` |
| `hearing.Words` | la clase de `words` |
| `hearing.ear(rate, on_sound = nil, opts = {})` | recibe el micrófono por partes con `hear(samples)`, y llama a `on_sound` después de cada sonido |
| `hearing.Ear` | la clase de `ear` |
| `hearing.is_clap(x, rate)` | si un sonido es una palmada |

## language

Texto en inglés, portugués y español, sin internet.

```velo
use language
```

| Cómo se usa | Qué hace |
|---|---|
| `language.plain(text)` | en minúsculas, sin acentos ni signos |
| `language.words(text)` | las palabras, preparadas para comparar |
| `language.which(text, other = "en")` | el idioma: `"en"`, `"pt"` o `"es"` |
| `language.root(word)` | el comienzo que una palabra comparte con las de su familia |
| `language.feeling(text)` | `{score, name, words}`: `"happy"`, `"sad"` o `"neutral"` |
| `language.alike(a, b)` | cuánto se parecen dos textos, de 0 a 1; perdona pequeños errores al escribir |
| `language.closest(text, options, least = 0.4)` | la opción más cercana a un texto, o `nil` |
| `language.topics(data = nil)` | aprende a separar textos por tema: `learn(text, name)`, `guess(text)`, `forget(name)` |
| `language.Topics` | la clase de `topics` |
| `language.chat(data = nil)` | un bot que responde lo que le enseñaste: `learn(question, answer)`, `answer(text)` |
| `language.Chat` | la clase de `chat` |
| `language.notes(data = nil)` | tus documentos: `add(title, text)`, `search(question)` y `ask(question)`, que da la frase que responde |
| `language.Notes` | la clase de `notes` |
| `language.shorten(text, n = 2)` | un texto largo en `n` frases |

## agents

Personajes que aprenden jugando.

```velo
use agents
```

| Cómo se usa | Qué hace |
|---|---|
| `agents.learner(actions, opts = {})` | aprende con recompensas: `choose(state)`, `reward(points, next_state)`, `finish(points)` |
| `agents.Learner` | la clase de `learner` |
| `agents.open_learner(d)` | un aprendiz guardado con `to_data()` |
| `agents.evolution(sizes, count = 30, opts = {})` | muchos cerebros, y los mejores tienen hijos: `think(i, inputs)`, `score(i, points)`, `next()`, `champion(inputs)` |
| `agents.Evolution` | la clase de `evolution` |
| `agents.open_evolution(d, count = 30)` | una evolución guardada con `to_data()` |
| `agents.think(genes, inputs, sizes)` | un cerebro: entran números, salen números de -1 a 1 |
| `agents.best_move(state, rules, deep = 4)` | piensa por adelantado en un juego para dos: `rules` es `{moves, play, score}` |
| `agents.tic_tac_toe(board, me = "X", deep = 9)` | la mejor jugada del tres en raya, para una lista de 9 casillas |

## validate

Revisar correos, direcciones, documentos y formularios.

```velo
use validate
```

| Cómo se usa | Qué hace |
|---|---|
| `validate.only_digits(s)` | solo los dígitos de un texto |
| `validate.is_email(s)` | si parece un correo |
| `validate.is_url(s)` | si es una dirección web |
| `validate.is_ipv4(s)` | si es una dirección IPv4 |
| `validate.is_uuid(s)` | si es un UUID |
| `validate.is_hex_color(s)` | si es un color como `"#ff8800"` |
| `validate.is_strong_password(s, min_length = 8)` | si es larga y tiene tipos distintos de caracteres |
| `validate.in_range(value, low, high)` | si un número está entre dos límites |
| `validate.is_cpf(raw)` | CPF de Brasil, con sus dígitos de control |
| `validate.is_cnpj(raw)` | CNPJ de Brasil, también el nuevo con letras |
| `validate.is_cep(raw)` | código postal de Brasil |
| `validate.is_phone_br(raw)` | teléfono de Brasil |
| `validate.format_cpf(raw)` | un CPF con puntos y guion |
| `validate.format_cnpj(raw)` | un CNPJ con sus signos |
| `validate.format_cep(raw)` | un CEP con su guion |
| `validate.schema(rules = {})` | las reglas de un formulario: `field(name, spec)`, `validate(data)` |
| `validate.Schema` | la clase de `schema` |

## fraction

Fracciones exactas.

```velo
use fraction
```

| Cómo se usa | Qué hace |
|---|---|
| `fraction.create(num, den = 1)` | una fracción, ya simplificada |
| `fraction.parse(s)` | una fracción a partir de un texto como `"3/4"` |
| `fraction.from_float(value, max_den = 1000000)` | la fracción más cercana a un número decimal |
| `fraction.Fraction` | una fracción, con `+`, `-`, `*`, `div`, `pow`, `inv`, `to_float`, `is_integer` |

## complex

Números complejos.

```velo
use complex
```

| Cómo se usa | Qué hace |
|---|---|
| `complex.create(re = 0.0, im = 0.0)` | un número complejo a partir de sus dos partes |
| `complex.from_polar(r, theta)` | un número complejo a partir de su tamaño y su ángulo |
| `complex.Complex` | un número complejo, con `+`, `-`, `*`, `div`, `conj`, `mag`, `arg`, `polar`, `pow`, `sqrt`, `exp` |
| `complex.I` | la unidad imaginaria |
| `complex.ZERO` | 0 |
| `complex.ONE` | 1 |

## cache

Guardar resultados para usarlos de nuevo.

```velo
use cache
```

| Cómo se usa | Qué hace |
|---|---|
| `cache.memoize(f, max_size = 128)` | una función que recuerda sus resultados; funciona como `@memoize` |
| `cache.lru(capacity = 128)` | una caché que olvida lo que se usó hace más tiempo |
| `cache.ttl(default_ttl_ms = 60000)` | una caché que olvida después de un tiempo |
| `cache.LRUCache` | la clase de `lru`: `get`, `set`, `has`, `remove`, `clear`, `stats` |
| `cache.TTLCache` | la clase de `ttl`: `get`, `set(key, value, ttl_ms)`, `has`, `prune`, `clear` |

## markdown

Markdown a HTML.

```velo
use markdown
```

| Cómo se usa | Qué hace |
|---|---|
| `markdown.to_html(md)` | Markdown como HTML |
| `markdown.toc(md)` | los títulos: una lista de `{level, text, slug}` |
| `markdown.strip(md)` | el texto sin las marcas de Markdown |
| `markdown.frontmatter(md)` | las líneas `key: value` entre `---` al principio |
| `markdown.escape_html(s)` | texto seguro para poner dentro de HTML |

## cli

Argumentos de la línea de comandos.

```velo
use cli
```

| Cómo se usa | Qué hace |
|---|---|
| `cli.parse(args, spec = nil)` | lee argumentos como `--key=value`, `--no-flag` y `-abc` |
| `cli.app(name, description = "", version = "1.0.0")` | un programa con opciones y un `--help` listo: `option(...)`, `flag(...)`, `parse(args)` |
| `cli.App` | la clase de `app` |

## trie

Encontrar palabras por su comienzo.

```velo
use trie
```

| Cómo se usa | Qué hace |
|---|---|
| `trie.create(case_sensitive = false)` | un árbol de palabras: `insert(word)`, `has(word)`, `autocomplete(prefix, limit)`, `remove(word)`, `all_words()` |
| `trie.Trie` | la clase de `create` |
| `trie.fuzzy_search(query, items, max_distance = 2)` | palabras cercanas a lo que se escribió, incluso con errores |

## vellocss

VelloCSS: una hoja de estilos moderna, temas a partir de un color y clases utilitarias. Tiene [su propia página](css.html).

```velo
use vellocss
```

| Cómo se usa | Qué hace |
|---|---|
| `vellocss.VERSION` | la versión de VelloCSS |
| `vellocss.CLASSES` | los nombres de las clases de los componentes, por grupo |
| `vellocss.PRESETS` | los temas listos: velo, ocean, forest, sunset, rose, sun y graphite |
| `vellocss.contrast(a, b)` | lo fácil que es leer un color sobre otro, de 1 a 21; un texto normal necesita 4,5 |
| `vellocss.readable_on(background)` | el color de texto, claro u oscuro, más fácil de leer sobre un fondo |
| `vellocss.palette(code)` | once tonos de un color, de 50 a 950 |
| `vellocss.theme(options = nil)` | un tema a partir de pocas elecciones, como `{primary: "#0b6bcb"}`, o del nombre de uno listo |
| `vellocss.tokens(options = nil)` | las variables de un tema, en CSS |
| `vellocss.utility(name)` | las declaraciones de una clase utilitaria, o `nil` |
| `vellocss.utilities(names)` | el CSS de una lista de clases utilitarias, en el orden correcto |
| `vellocss.classes_in(source)` | las palabras de una página o programa que pueden ser clases |
| `vellocss.minify(css)` | CSS sin comentarios ni espacios innecesarios |
| `vellocss.sheet(options = nil, classes = [], small = false)` | la hoja de estilos completa; `small: true` la hace compacta |
| `vellocss.common_classes()` | las clases utilitarias que vienen en `vello.css` |
| `vellocss.build(source, options = nil, small = true)` | la hoja de estilos solo con las utilitarias que usa una página |
| `vellocss.build_folder(folder, options = nil, small = true)` | lo mismo para los archivos de una carpeta (terminal) |
| `vellocss.rules(styles)` | CSS escrito como mapas, con reglas dentro de reglas |
| `vellocss.in_page()` | si el programa se ejecuta en una página web |
| `vellocss.install(options = nil, follow = true)` | pone VelloCSS en esta página y sigue las clases que aparecen |
| `vellocss.set_mode(mode)` | `"light"`, `"dark"` o `"auto"`, recordado en este navegador |
| `vellocss.mode()` | el modo de la página ahora |
| `vellocss.toggle_mode()` | cambia entre claro y oscuro |
| `vellocss.remember_mode()` | vuelve al modo elegido la última vez |
| `vellocss.toast(message, tone = "primary", seconds = 4)` | un mensaje corto en la esquina, que se va solo |
| `vellocss.tabs(selector = ".vl-tabs")` | hace que las pestañas de la página funcionen con ratón y teclado |

## template

Páginas, correos y otros textos a partir de un modelo con `{{ name }}`, `{% if %}` y `{% for %}`.

```velo
use template
```

| Cómo se usa | Qué hace |
|---|---|
| `template.safe(html)` | HTML que entra en la página tal cual; nunca con lo que escribió un visitante |
| `template.Template` | una plantilla preparada: `render(values)` |
| `template.compile(source, html = true, filters = {}, parts = {})` | prepara una plantilla para usarla muchas veces |
| `template.render(source, values = {}, filters = {}, parts = {})` | rellena una plantilla una vez, segura para HTML |
| `template.render_text(source, values = {}, filters = {}, parts = {})` | lo mismo para textos que no son HTML |

## i18n

Programas en más de un idioma: textos, plurales, números, dinero y fechas.

```velo
use i18n
```

| Cómo se usa | Qué hace |
|---|---|
| `i18n.Translator` | la clase de `translator`: `t(key, values, count)`, `use_lang`, `add`, `has`, `number`, `percent`, `money`, `date`, `ago`, `list_of`, `missing` |
| `i18n.translator(texts = {}, lang = nil, fallback = "en")` | los textos de cada idioma, empezando por el de la computadora |
| `i18n.system_lang()` | el idioma del navegador o de la computadora, como `"pt-BR"` |
| `i18n.compare(t: Translator)` | los textos que faltan en cada idioma |

## semver

Números de versión: comparar, ordenar, subir y comprobar rangos.

```velo
use semver
```

| Cómo se usa | Qué hace |
|---|---|
| `semver.Version` | una versión con `major`, `minor`, `patch`, `pre` y `build`; funciona con `<`, `>` y `==` |
| `semver.is_valid(s)` | si el texto es una versión |
| `semver.parse(s)` | una `Version` a partir de texto |
| `semver.compare(a, b)` | -1, 0 o 1: más antigua, igual o más nueva |
| `semver.is_newer(a, b)` | si `a` es más nueva que `b` |
| `semver.sort(versions)` | de la más antigua a la más nueva |
| `semver.latest(versions, pre = false)` | la más nueva; betas solo con `pre: true` |
| `semver.bump(version, part = "patch", name = "beta")` | la próxima versión: `"major"`, `"minor"`, `"patch"` o `"pre"` |
| `semver.satisfies(version, range_text)` | si una versión está en un rango como `"^1.4"` o `">=1 <3"` |
| `semver.best(versions, range_text)` | la versión más nueva de una lista que está en el rango |

## router

Qué función responde a cada dirección, en un servidor y en una página.

```velo
use router
```

| Cómo se usa | Qué hace |
|---|---|
| `router.Router` | la clase de `router`: `get`, `post`, `put`, `patch`, `delete`, `any`, `group`, `before`, `otherwise`, `handle`, `link`, `start_page` |
| `router.router()` | un enrutador nuevo: `app.get("/users/:id", (req, p) => ...)` y `http.serve(8080, req => app.handle(req))` |

## machine

Máquinas de estados: un programa que siempre está en un estado conocido.

```velo
use machine
```

| Cómo se usa | Qué hace |
|---|---|
| `machine.Machine` | la clase de `machine`: `send(event, value)`, `can`, `events`, `is_in`, `is_done`, `listen`, `history`, `diagram` |
| `machine.machine(states, start = nil, data = {})` | una máquina a partir de sus estados y flechas: `{red: {on: {NEXT: "green"}}, green: {...}}` |

## diff

Qué cambió entre dos textos o listas, y parches como los de git.

```velo
use diff
```

| Cómo se usa | Qué hace |
|---|---|
| `diff.compare(a, b)` | los cambios de dos listas: `[["same", x], ["add", y], ["remove", z]]` |
| `diff.lines(a, b)` | los cambios línea por línea |
| `diff.words(a, b)` | los cambios palabra por palabra |
| `diff.chars(a, b)` | los cambios letra por letra |
| `diff.similarity(a, b)` | cuánto tienen en común dos textos, de 0 a 1 |
| `diff.to_html(changes)` | los cambios en HTML seguro, con `<ins>` y `<del>` |
| `diff.patch(a, b, name = "file", around = 3)` | un parche como lo escribe `git diff` |
| `diff.apply(a, patch_text)` | aplica un parche a un texto; da error si no encaja |

## cron

Horarios que se repiten, escritos como `"30 7 * * mon-fri"`: minuto, hora, día, mes y día de la semana.

```velo
use cron
```

| Cómo se usa | Qué hace |
|---|---|
| `cron.Schedule` | la clase de `parse`: `next(from)`, `upcoming(n)`, `matches(d)`, `run(f)` |
| `cron.parse(source)` | un horario para usarlo muchas veces |
| `cron.is_valid(source)` | si el texto es un horario |
| `cron.next(source, from = nil)` | la próxima vez, en la zona horaria de la computadora |
| `cron.upcoming(source, n = 5, from = nil)` | las próximas `n` veces |
| `cron.matches(source, d)` | si una fecha y hora encaja |
| `cron.every(source, f)` | ejecuta `f` en cada horario mientras el programa está abierto; `.stop()` lo termina |

## charts

Gráficos como imágenes SVG, para páginas, informes y archivos. Opciones: `title`, `subtitle`, `width`, `height`, `unit`, `digits`, `target`, `stacked`, `sideways`, `area`, `colors` y otras.

```velo
use charts
```

| Cómo se usa | Qué hace |
|---|---|
| `charts.ticks(low, high, count = 5)` | números redondos para un eje |
| `charts.bar(labels, data, options = nil)` | columnas o barras acostadas, lado a lado o apiladas |
| `charts.line(labels, data, options = nil)` | líneas por valores en orden; `nil` deja un hueco |
| `charts.scatter(data, options = nil)` | puntos: `[[x, y], ...]`, o grupos de puntos |
| `charts.histogram(values, options = nil)` | cuántos valores caen en cada rango |
| `charts.pie(labels, values, options = nil)` | partes de un todo, en anillo; `hole: 0` hace un pastel |
| `charts.spark(values, width = 120, height = 32, color = nil)` | una línea pequeña para poner junto a un número |
| `charts.table(labels, data, options = nil)` | los mismos números en una tabla HTML |
| `charts.save(chart, file)` | guarda el gráfico en un archivo `.svg` (terminal) |

## qrcode

Códigos QR de todos los tamaños, hechos en el dispositivo.

```velo
use qrcode
```

| Cómo se usa | Qué hace |
|---|---|
| `qrcode.QRCode` | el código: `to_svg(dark, light, border, scale)`, `to_text()`, `is_dark(x, y)`, `rows`, `size`, `version` |
| `qrcode.create(content, level = "M", min_version = 1, mask = nil)` | un código QR a partir de texto o bytes; `level` es cuánto puede estar sucio: `"L"`, `"M"`, `"Q"` o `"H"` |
| `qrcode.wifi(name, password = "", kind = "WPA", hidden = false)` | el contenido de un código que entra en una red Wi-Fi |
| `qrcode.contact(name, phone = "", email = "", url = "")` | el contenido de una tarjeta de contacto |
| `qrcode.pix(key, name, city, amount = nil, id = "***", note = "")` | el contenido de un código Pix, el pago brasileño |
| `qrcode.read(rows)` | lo que dicen filas de 0 y 1: `{text, bytes, version, level, mask, fixed}`, o `nil`; para fotos, usa `vellocv.QRCodeDetector` |

## frame

Tablas de datos: leer, filtrar, agrupar, unir y resumir.

```velo
use frame
```

| Cómo se usa | Qué hace |
|---|---|
| `frame.Frame` | una tabla: `where`, `select`, `drop`, `rename`, `with_column`, `sort`, `group`, `pivot`, `join`, `describe`, `head`, `unique`, `drop_empty`, `fill_empty`, `rows`, `column`, `to_csv`, `to_html`, `save` |
| `frame.Groups` | lo que devuelve `group`: `summary({total: ["price", "sum"]})` y `each(f)` |
| `frame.from_columns(columns)` | una tabla a partir de `{name: [values]}` |
| `frame.from_rows(rows)` | una tabla a partir de una lista de mapas |
| `frame.parse_csv(source, sep = ",")` | una tabla a partir de texto CSV; códigos como `007` siguen siendo texto |
| `frame.read_csv(file, sep = ",")` | una tabla a partir de un archivo CSV (terminal) |

## symbolic

Álgebra con letras, con fracciones exactas: simplificar, derivadas, integrales, ecuaciones y LaTeX.

```velo
use symbolic
```

| Cómo se usa | Qué hace |
|---|---|
| `symbolic.Expr` | una expresión: funciona con `+ - * / **`; `put`, `value`, `to_fn`, `diff`, `integrate`, `area`, `expand`, `equals`, `letters`, `to_latex` |
| `symbolic.symbol(name)` | una letra para hacer cuentas |
| `symbolic.symbols(names)` | varias letras: `let [x, y] = symbols("x y")` |
| `symbolic.call(name, a)` | una función sobre una expresión: `call("sin", x)` |
| `symbolic.parse(source)` | una expresión a partir de texto como `"3x^2 + sin(x)"` |
| `symbolic.expand(a)` | multiplica todo |
| `symbolic.coefficients(a, letter = nil)` | los números de un polinomio, desde la potencia 0 |
| `symbolic.solve(equation, letter = nil)` | las respuestas reales de una ecuación: exactas cuando se puede, o en números |
| `symbolic.taylor(a, order = 5, around = 0, letter = nil)` | los primeros términos de la serie de Taylor |
| `symbolic.diff(a, letter = nil, times = 1)` | la derivada |
| `symbolic.integrate(a, letter = nil)` | la integral, o `nil` cuando la biblioteca no la conoce |

## solver

La mejor respuesta: programación lineal, números enteros, asignaciones, mochila, rutas y acertijos con reglas.

```velo
use solver
```

| Cómo se usa | Qué hace |
|---|---|
| `solver.maximize(goal, limits = [], whole = [], bounds = {})` | el mayor valor de una suma con límites: `{status, value, values}`; `whole` para números enteros |
| `solver.minimize(goal, limits = [], whole = [], bounds = {})` | el menor valor, de la misma manera |
| `solver.assign(costs, largest = false)` | quién hace qué con el menor total: `{total, pairs}` |
| `solver.knapsack(things, capacity)` | qué llevar cuando no cabe todo |
| `solver.round_trip(distances, start = 0)` | un camino corto por todos los lugares y de vuelta; bueno, no siempre el mejor |
| `solver.Puzzle` | la clase de `puzzle`: `choice(name, values)`, `rule(names, f)`, `different(names)`, `solve()`, `solutions(limit)` |
| `solver.puzzle()` | un problema de elecciones y reglas, como un horario escolar |
| `solver.sudoku(grid)` | resuelve un sudoku |

## robotics

Control y movimiento para robots: PID, ruedas, sensores, filtros, caminos y brazos.

```velo
use robotics
```

| Cómo se usa | Qué hace |
|---|---|
| `robotics.PID` | control PID con límites: `update(target, measured, dt)`, `reset()` |
| `robotics.Ramp` | un valor que cambia poco a poco, para que las ruedas no patinen |
| `robotics.wrap_angle(a)` | un ángulo entre -pi y pi |
| `robotics.turn(from, to)` | el giro más corto de un ángulo a otro |
| `robotics.map_range(x, a1, a2, b1, b2)` | pasa un número de una escala a otra |
| `robotics.TwoWheels` | dónde está un robot de dos ruedas, por los encoders: `update(left, right)`, `move`, `pose`, `wheels(speed, turn)` |
| `robotics.mecanum(forward, side, turn_speed)` | las cuatro ruedas de un robot que va hacia todos los lados |
| `robotics.line_position(values, threshold = 0.2)` | dónde está la línea bajo los sensores, de -1 a 1, o `nil` |
| `robotics.Calibration` | aprende los límites de cada sensor: `learn(values)`, `read(values)` |
| `robotics.Average` | el promedio de las últimas lecturas |
| `robotics.Median` | el valor central de las últimas lecturas: una equivocada sola no cambia nada |
| `robotics.Kalman` | filtro de Kalman para un número |
| `robotics.Complementary` | une un giroscopio con un acelerómetro o brújula |
| `robotics.find_path(grid, from, to, diagonal = true)` | el camino más corto en un mapa con paredes (A*), o `nil` |
| `robotics.simplify_path(path, grid)` | solo las esquinas de un camino |
| `robotics.follow(pose, path, ahead = 0.2, speed = 0.3, arrive = 0.05)` | sigue un camino mirando adelante (pure pursuit): `{speed, turn, done, target}` |
| `robotics.arm_angles(x, y, a, b, elbow_up = false)` | los ángulos de un brazo de dos partes para alcanzar un punto, o `nil` |
| `robotics.arm_position(lengths, angles)` | dónde está la punta de un brazo |

## search

Un buscador para tus propios textos, que entiende acentos, errores al escribir y comienzos de palabras.

```velo
use search
```

| Cómo se usa | Qué hace |
|---|---|
| `search.words(s)` | las palabras de un texto, sin acentos ni mayúsculas |
| `search.Index` | la clase de `index`: `add(id, content)`, `remove(id)`, `search(query, limit, all, typos, where)`, `suggest(start)`, `to_map()` |
| `search.index(weights = {})` | un índice nuevo; `{title: 3}` hace que el título valga tres veces más |
| `search.from_map(saved)` | un índice guardado con `to_map` |
| `search.highlight(source, query, size = 160)` | un fragmento del texto con las palabras encontradas en `<mark>`, seguro para HTML |

## zip

Crear y abrir archivos `.zip` y `.gz`, y comprimir datos.

```velo
use zip
```

| Cómo se usa | Qué hace |
|---|---|
| `zip.MAX_SIZE` | lo máximo que se abre, en bytes, salvo que pases `max_size` |
| `zip.crc32(data)` | el número de control de los archivos zip y gzip |
| `zip.inflate(data, max_size = MAX_SIZE, partial = false)` | deshace `deflate` |
| `zip.deflate(data, effort = 6)` | comprime bytes o texto; `effort` de 1 a 9 |
| `zip.gzip(data, effort = 6)` | un archivo `.gz`, en bytes |
| `zip.gunzip(data, max_size = MAX_SIZE)` | el contenido de un archivo `.gz` |
| `zip.create(files, effort = 6)` | un `.zip` a partir de `{name: content}`, en bytes |
| `zip.entries(data)` | qué hay en un `.zip`, sin abrirlo |
| `zip.read(data, text = false, only = nil, max_size = MAX_SIZE)` | los archivos de un `.zip`: `{name: bytes}`, o textos con `text: true` |
| `zip.to_text(data)` | bytes como texto |
| `zip.pack(source, file, effort = 6)` | pone una carpeta o archivos en un `.zip` (terminal) |
| `zip.unpack(file, folder = ".", max_size = MAX_SIZE)` | abre un `.zip` en una carpeta y rechaza nombres que salen de ella (terminal) |

## png

Abrir, dibujar y guardar imágenes PNG. Una imagen es `{width, height, data}`, con cuatro números (rojo, verde, azul y opacidad, de 0 a 255) para cada punto.

```velo
use png
```

| Cómo se usa | Qué hace |
|---|---|
| `png.is_png(data)` | si los bytes son un PNG |
| `png.decode(data)` | abre un PNG de cualquier tipo |
| `png.encode(image, effort = 6)` | una imagen como los bytes de un PNG; `effort` de 1 a 9 |
| `png.blank(width, height, color = "#00000000")` | una imagen nueva de un color |
| `png.dot(image, x, y)` | el color de un punto, como `[rojo, verde, azul, opacidad]` |
| `png.draw(image, top, x = 0, y = 0)` | pone una imagen sobre otra |
| `png.crop(image, x, y, width, height)` | un trozo de una imagen |
| `png.resize(image, width, height)` | una imagen en otro tamaño |
| `png.zlib(data, effort = 6)` | comprime bytes en el formato zlib, usado por PNG y PDF |
| `png.unfilter(raw, line, step, height)` | deshace los filtros de las líneas de un PNG |

## latex

LaTeX en páginas y en aplicaciones, sin internet: fórmulas, química, unidades y documentos enteros. Tiene [su propia página](latex.html).

```velo
use latex
```

| Cómo se usa | Qué hace |
|---|---|
| `latex.math(source, display = false, macros = {})` | el MathML de una fórmula; `display: true` la pone sola, más grande |
| `latex.text(source, options = {})` | un texto con fórmulas entre `$ $`, como HTML seguro |
| `latex.to_html(source, options = {})` | un documento como HTML; opciones: `lang`, `macros`, `page`, `images`, `font` |
| `latex.render(target = nil, macros = {}, font = nil)` | dibuja las fórmulas entre `$ $` en una parte de la página; dice cuántas |
| `latex.install(font = nil)` | pone el estilo y la fuente en la página |
| `latex.css(font = nil)` | el estilo y la fuente, para escribir en un archivo |
| `latex.font_bytes()` | la fuente de las fórmulas, como los bytes de un `.woff2` |
| `latex.problems(source)` | lo que no se entendió, en una lista |

## pdf

Abrir, mostrar, editar y crear archivos PDF, sin internet y sin otros programas. Tiene [su propia página](pdf.html).

```velo
use pdf
```

| Cómo se usa | Qué hace |
|---|---|
| `pdf.open(data, password = "")` | abre los bytes de un archivo, con su contraseña si la tiene |
| `pdf.load(path, password = "")` | abre un archivo del disco (terminal) |
| `pdf.create(options = {})` | un documento nuevo; opciones: `size`, `landscape` |
| `pdf.merge(docs)` | varios documentos en uno |
| `pdf.show(target, doc, options = {})` | un lector en una página: zoom, búsqueda y herramientas para escribir, dibujar, marcar y rellenar formularios |
| `pdf.Document` | un documento: `pages`, `add_page`, `remove_page`, `move_page`, `append`, `extract`, `info`, `set_info`, `outline`, `set_outline`, `text`, `find`, `fields`, `fill`, `flatten`, `font`, `measure`, `flow`, `save`, `write` |
| `pdf.Page` | una página: `text`, `lines`, `find`, `svg`, `images`, `links`, `notes`, `width`, `height`, `rotate`, `crop`, `write`, `image`, `rect`, `line`, `circle`, `ellipse`, `path`, `draw`, `highlight`, `link`, `note` |
| `pdf.SIZES` | los tamaños de papel, en puntos: `A3`, `A4`, `A5`, `A6`, `Letter`, `Legal`, `Tabloid` |
| `pdf.cm(n)` | centímetros en puntos |
| `pdf.mm(n)` | milímetros en puntos |
