# Referência das bibliotecas da VelloScript

Todas as funções, classes e valores das [bibliotecas escritas em VelloScript](velo-libs.html), que você carrega pelo nome: `use physics`. Nas chamadas, `= valor` marca um argumento que pode ficar de fora. A `tightbinding` tem [as suas próprias páginas](https://github.com/iagolirapasssos/velo-lang/tree/main/libs/tightbinding).

| Biblioteca | Para que serve |
|---|---|
| [`velloscience`](#velloscience) | Métodos numéricos para ciência, com base no SciPy. |
| [`linalg`](#linalg) | Álgebra linear com listas de linhas: sistemas, decomposições, autovalores, a exponencial de uma matriz. |
| [`physics`](#physics) | Física: constantes, mecânica, órbitas, relatividade, mecânica quântica e estatística, eletromagnetismo, ondas. |
| [`chemistry`](#chemistry) | Química: elementos, fórmulas, reações, termodinâmica, ácidos e bases, cinética. |
| [`biology`](#biology) | Biologia: sequências, proteínas, alinhamento, árvores, populações, expressão gênica, redes. |
| [`medicine`](#medicine) | Estatística médica, para estudo e pesquisa. |
| [`velloquantum`](#velloquantum) | Circuitos quânticos, com base no Qiskit. |
| [`vellogame`](#vellogame) | Jogos 2D, com base no pygame. |
| [`vellomobile`](#vellomobile) | Aplicativos de celular, com base no Capacitor. |
| [`learn`](#learn) | Aprender com exemplos, sem internet. |
| [`neural`](#neural) | Redes neurais pequenas para imagens, sons e números. |
| [`vision`](#vision) | Movimento, cores, gestos e desenhos, a partir de imagens. |
| [`ocr`](#ocr) | Texto em imagens: digitalizações, capturas de tela e fotos, sem internet. |
| [`vellocv`](#vellocv) | Visão computacional com os nomes do OpenCV. |
| [`jpeg`](#jpeg) | Abrir e gravar imagens JPEG. |
| [`hearing`](#hearing) | Notas, palmas, e palavras e barulhos que você ensina. |
| [`language`](#language) | Texto em inglês, português e espanhol, sem internet. |
| [`agents`](#agents) | Personagens que aprendem jogando. |
| [`validate`](#validate) | Conferir e-mails, endereços, documentos e formulários. |
| [`fraction`](#fraction) | Frações exatas. |
| [`complex`](#complex) | Números complexos. |
| [`cache`](#cache) | Guardar resultados para usar de novo. |
| [`markdown`](#markdown) | Markdown para HTML. |
| [`cli`](#cli) | Argumentos da linha de comando. |
| [`trie`](#trie) | Achar palavras pelo começo. |
| [`vellocss`](#vellocss) | VelloCSS: uma folha de estilos moderna, temas a partir de uma cor e classes utilitárias. |
| [`template`](#template) | Páginas, e-mails e outros textos a partir de um modelo com `{{ name }}`, `{% if %}` e `{% for %}`. |
| [`i18n`](#i18n) | Programas em mais de um idioma: textos, plurais, números, dinheiro e datas. |
| [`semver`](#semver) | Números de versão: comparar, ordenar, subir e conferir faixas. |
| [`router`](#router) | Qual função responde a cada endereço, em um servidor e em uma página. |
| [`machine`](#machine) | Máquinas de estados: um programa que está sempre em um estado conhecido. |
| [`diff`](#diff) | O que mudou entre dois textos ou listas, e patches como os do git. |
| [`cron`](#cron) | Horários que se repetem, escritos como `"30 7 * * mon-fri"`: minuto, hora, dia, mês e dia da semana. |
| [`charts`](#charts) | Gráficos como imagens SVG, para páginas, relatórios e arquivos. |
| [`qrcode`](#qrcode) | QR codes de todos os tamanhos, feitos no aparelho. |
| [`frame`](#frame) | Tabelas de dados: ler, filtrar, agrupar, juntar e resumir. |
| [`symbolic`](#symbolic) | Álgebra com letras, com frações exatas: simplificar, derivadas, integrais, equações e LaTeX. |
| [`solver`](#solver) | A melhor resposta: programação linear, números inteiros, designações, mochila, rotas e quebra-cabeças com regras. |
| [`robotics`](#robotics) | Controle e movimento para robôs: PID, rodas, sensores, filtros, caminhos e braços. |
| [`search`](#search) | Um buscador para os seus próprios textos, que entende acentos, erros de digitação e começos de palavras. |
| [`zip`](#zip) | Criar e abrir arquivos `.zip` e `.gz`, e comprimir dados. |
| [`png`](#png) | Abrir, desenhar e gravar imagens PNG. |
| [`latex`](#latex) | LaTeX em páginas e em aplicativos, sem internet: fórmulas, química, unidades e documentos inteiros. |
| [`pdf`](#pdf) | Abrir, mostrar, editar e criar arquivos PDF, sem internet e sem outros programas. |

## velloscience

Métodos numéricos para ciência, com base no SciPy.

```velo
use velloscience
```

| Como usar | O que faz |
|---|---|
| `velloscience.c` | velocidade da luz no vácuo, m/s |
| `velloscience.h` | constante de Planck, J s |
| `velloscience.hbar` | constante de Planck reduzida, J s |
| `velloscience.G` | constante da gravitação |
| `velloscience.e` | carga elementar, C |
| `velloscience.k` | constante de Boltzmann, J/K |
| `velloscience.N_A` | constante de Avogadro, 1/mol |
| `velloscience.R` | constante dos gases, J/(mol K) |
| `velloscience.F` | constante de Faraday, C/mol |
| `velloscience.m_e` | massa do elétron, kg |
| `velloscience.m_p` | massa do próton, kg |
| `velloscience.u` | unidade de massa atômica, kg |
| `velloscience.sigma` | constante de Stefan-Boltzmann |
| `velloscience.epsilon_0` | permissividade do vácuo, F/m |
| `velloscience.mu_0` | permeabilidade do vácuo, N/A² |
| `velloscience.g` | gravidade padrão, m/s² |
| `velloscience.atm` | atmosfera padrão, Pa |
| `velloscience.zero_Celsius` | 0 °C em kelvin |
| `velloscience.physical_constant(name)` | qualquer constante do CODATA pelo nome: `{value, unit, uncertainty}` |
| `velloscience.gamma(x)` | a função gama |
| `velloscience.gammaln(x)` | logaritmo da função gama |
| `velloscience.beta(a, b)` | a função beta |
| `velloscience.betaln(a, b)` | logaritmo da função beta |
| `velloscience.erf(x)` | a função erro |
| `velloscience.erfc(a)` | 1 menos a função erro, sem perder dígitos |
| `velloscience.ndtr(a)` | área sob a curva normal padrão até `a` |
| `velloscience.ndtri(y0)` | o ponto cuja área `ndtr` é `y0` |
| `velloscience.gammainc(a, x)` | função gama incompleta P(a, x) |
| `velloscience.gammaincc(a, x)` | o complemento Q(a, x) = 1 - P(a, x) |
| `velloscience.betainc(aa, bb, xx)` | função beta incompleta |
| `velloscience.brentq(f, a, b, xtol = 2e-12, rtol = 8.881784197001252e-16, maxiter = 200)` | uma raiz de `f` entre `a` e `b`, onde ela muda de sinal |
| `velloscience.minimize(f, x0, xatol = 1e-4, fatol = 1e-4, maxiter = nil, adaptive = false)` | o menor valor de uma função de várias variáveis (Nelder-Mead) |
| `velloscience.solve(a, b)` | o `x` de um sistema de equações lineares |
| `velloscience.det(a)` | determinante |
| `velloscience.inv(a)` | inversa de uma matriz |
| `velloscience.matmul(a, b)` | multiplicação de matrizes |
| `velloscience.eigh(a)` | autovalores e autovetores de uma matriz simétrica |
| `velloscience.lstsq(a, b)` | a solução de mínimos quadrados de um sistema com mais equações do que incógnitas |
| `velloscience.quad(f, a, b, epsabs = 1.49e-8, epsrel = 1.49e-8, limit = 1000)` | a integral de `f` de `a` até `b`, que pode ser `inf`: `{value, error, neval, success}` |
| `velloscience.trapezoid(y, x)` | a área sob pontos medidos |
| `velloscience.OdeResult` | o que `solve_ivp` devolve: `t`, `y`, `success`, `message`, `last()` e `series(i)` |
| `velloscience.solve_ivp(f, t_span, y0, method = "RK45", t_eval = nil, rtol = 1e-3, atol = 1e-6, max_step = inf, jac = nil)` | resolve a equação diferencial `y' = f(t, y)`: `"RK45"` para problemas comuns, `"BDF"` para os rígidos |
| `velloscience.curve_fit(f, xs, ys, p0, sigma = nil, maxiter = 5000)` | os parâmetros que aproximam mais uma curva dos pontos: `{params, errors, cov, chi2, success}` |
| `velloscience.cubic_spline(x, y, bc = "not-a-knot")` | uma função suave que passa pelos pontos |
| `velloscience.fft(re, im = nil)` | a transformada discreta de Fourier: `{re, im}` |
| `velloscience.ifft(re, im)` | a transformada inversa |
| `velloscience.fftfreq(n, d = 1.0)` | a frequência de cada item de `fft`, para amostras a cada `d` segundos |
| `velloscience.Distribution` | uma distribuição de probabilidade: `pdf`, `pmf`, `cdf`, `sf`, `ppf`, `isf`, `std`, `variance` |
| `velloscience.norm(loc = 0.0, scale = 1.0)` | distribuição normal |
| `velloscience.t(df)` | distribuição t de Student |
| `velloscience.chi2(df)` | distribuição qui-quadrado |
| `velloscience.f(dfn, dfd)` | distribuição F |
| `velloscience.gamma_dist(a, scale = 1.0)` | distribuição gama |
| `velloscience.expon(scale = 1.0)` | distribuição exponencial |
| `velloscience.beta_dist(a, b)` | distribuição beta |
| `velloscience.binom(n, p)` | distribuição binomial |
| `velloscience.poisson(mu)` | distribuição de Poisson |
| `velloscience.ttest_ind(a, b, equal_var = true)` | dois grupos têm a mesma média? `equal_var: false` usa o teste de Welch |
| `velloscience.ttest_1samp(a, popmean)` | um grupo tem esta média? |
| `velloscience.ttest_rel(a, b)` | as mesmas pessoas medidas duas vezes |
| `velloscience.f_oneway(...groups)` | vários grupos têm a mesma média? (análise de variância) |
| `velloscience.rankdata(a)` | a posição de cada valor, a partir de 1; valores iguais dividem a média |
| `velloscience.mannwhitneyu(a, b)` | dois grupos vêm da mesma distribuição? |
| `velloscience.kruskal(...groups)` | a mesma pergunta para vários grupos |
| `velloscience.chi2_contingency(table, correction = true)` | as linhas e as colunas de uma tabela de contagens são independentes? |
| `velloscience.fisher_exact(table)` | teste exato para uma tabela 2x2: `{statistic, pvalue}` |
| `velloscience.linregress(x, y)` | a reta mais próxima dos pontos, com a correlação e o valor-p |
| `velloscience.pearsonr(x, y)` | correlação, e o valor-p dela |
| `velloscience.spearmanr(x, y)` | correlação das posições, e o valor-p dela |
| `velloscience.bootstrap(data, f, samples = 9999, level = 0.95, seed = 1)` | o intervalo de qualquer estatística, sorteando amostras dos próprios dados: `{value, low, high, stderr}` |
| `velloscience.permutation_test(a, b, f = nil, samples = 9999, seed = 1)` | com que frequência só o acaso dá uma diferença deste tamanho entre dois grupos: `{statistic, pvalue}` |

## linalg

Álgebra linear com listas de linhas: sistemas, decomposições, autovalores, a exponencial de uma matriz.

```velo
use linalg
```

| Como usar | O que faz |
|---|---|
| `linalg.use_simd(on = true)` | liga ou desliga os laços SIMD; os resultados são iguais até os últimos dígitos |
| `linalg.matmul(a, b)` | multiplicação de matrizes |
| `linalg.matvec(a, v)` | uma matriz vezes uma lista de números |
| `linalg.transpose(a)` | as linhas como colunas |
| `linalg.identity(n)` | a matriz identidade |
| `linalg.solve(a, b)` | o `x` de `a x = b`; `b` pode ser uma matriz com uma coluna para cada sistema |
| `linalg.inv(a)` | inversa de uma matriz |
| `linalg.det(a)` | determinante |
| `linalg.lu(a)` | dois triângulos e a ordem das linhas: `{l, u, perm}` |
| `linalg.cholesky(a)` | o triângulo `l` com `l l^T = a`, para uma matriz definida positiva |
| `linalg.qr(a)` | colunas perpendiculares e um triângulo: `{q, r}` |
| `linalg.lstsq(a, b)` | a solução de mínimos quadrados; a mais curta quando há muitas |
| `linalg.svd(a)` | valores singulares, a partir do maior: `{u, s, vt}` |
| `linalg.pinv(a, rtol = nil)` | a inversa no sentido dos mínimos quadrados, para qualquer matriz |
| `linalg.rank(a, rtol = nil)` | quantas linhas são independentes |
| `linalg.cond(a)` | quanto um erro nos dados pode crescer em `solve` |
| `linalg.norm(a, kind = "fro")` | o tamanho de uma matriz ou vetor: `"fro"`, 1, 2 ou `inf` |
| `linalg.eigh(a)` | autovalores e autovetores de uma matriz simétrica: `{values, vectors}` |
| `linalg.eig(a)` | o mesmo para qualquer matriz quadrada, com resultados complexos: `{values, imag, vectors, vectors_imag}` |
| `linalg.expm(a)` | a exponencial de uma matriz |

## physics

Física: constantes, mecânica, órbitas, relatividade, mecânica quântica e estatística, eletromagnetismo, ondas. Unidades do SI.

```velo
use physics
```

| Como usar | O que faz |
|---|---|
| `physics.G` | constante da gravitação |
| `physics.g_earth` | gravidade padrão na Terra, m/s² |
| `physics.c` | velocidade da luz no vácuo, m/s |
| `physics.h` | constante de Planck, J s |
| `physics.k_B` | constante de Boltzmann, J/K |
| `physics.N_A` | constante de Avogadro, 1/mol |
| `physics.R` | constante dos gases, J/(mol K) |
| `physics.e_charge` | carga elementar, C |
| `physics.k_e` | constante de Coulomb, N m²/C² |
| `physics.eps_0` | permissividade do vácuo, F/m |
| `physics.hbar` | constante de Planck reduzida, J s |
| `physics.sigma_sb` | constante de Stefan-Boltzmann |
| `physics.mu_0` | permeabilidade do vácuo, N/A² |
| `physics.m_e` | massa do elétron, kg |
| `physics.m_p` | massa do próton, kg |
| `physics.u_mass` | unidade de massa atômica, kg |
| `physics.eV` | um elétron-volt, em joules |
| `physics.mru_pos(s0, v, t)` | posição em movimento uniforme |
| `physics.mruv_pos(s0, v0, a, t)` | posição com aceleração constante |
| `physics.mruv_vel(v0, a, t)` | velocidade com aceleração constante |
| `physics.torricelli_v(v0, a, delta_s)` | velocidade depois de uma distância com aceleração constante |
| `physics.free_fall_time(height, gravity = 9.80665)` | quanto tempo dura uma queda |
| `physics.free_fall_velocity(height, gravity = 9.80665)` | velocidade no fim de uma queda |
| `physics.projectile(v0, angle_deg, gravity = 9.80665)` | alcance, altura e tempo de um lançamento |
| `physics.force(mass, acc)` | massa vezes aceleração |
| `physics.weight(mass, gravity = 9.80665)` | a força da gravidade sobre uma massa |
| `physics.momentum(mass, vel)` | massa vezes velocidade |
| `physics.kinetic_energy(mass, vel)` | energia do movimento |
| `physics.potential_energy(mass, height, gravity = 9.80665)` | energia da altura |
| `physics.elastic_energy(k, x)` | energia em uma mola |
| `physics.work(f, dist, angle_deg = 0.0)` | trabalho de uma força em um ângulo |
| `physics.power(w, t)` | trabalho por segundo |
| `physics.gravitational_force(m1, m2, r)` | a atração entre duas massas |
| `physics.escape_velocity(mass, radius)` | a velocidade para sair de vez de um planeta |
| `physics.orbital_velocity(mass, radius)` | a velocidade de uma órbita circular |
| `physics.ohm_voltage(i, r)` | tensão a partir de corrente e resistência |
| `physics.ohm_current(v, r)` | corrente a partir de tensão e resistência |
| `physics.ohm_resistance(v, i)` | resistência a partir de tensão e corrente |
| `physics.electric_power(v, i)` | tensão vezes corrente |
| `physics.rc_time_constant(r, cap)` | quão rápido um capacitor carrega |
| `physics.resistors_series(values)` | resistores um depois do outro |
| `physics.resistors_parallel(values)` | resistores lado a lado |
| `physics.coulomb_force(q1, q2, r)` | a força entre duas cargas |
| `physics.wave_speed(wavelength, freq)` | comprimento de onda vezes frequência |
| `physics.snell_refraction(n1, theta1_deg, n2)` | o ângulo da luz refratada, em graus; `nil` quando toda ela é refletida |
| `physics.thin_lens_image(focal, obj_dist)` | onde uma lente fina forma a imagem, e de que tamanho |
| `physics.heat_sensible(mass, spec_heat, delta_t)` | o calor que muda uma temperatura |
| `physics.ideal_gas_pressure(moles, temp_k, volume_m3)` | pressão de um gás ideal |
| `physics.carnot_efficiency(t_cold_k, t_hot_k)` | o melhor rendimento de uma máquina entre duas temperaturas |
| `physics.oscillator(omega, damping = 0.0, force = 0.0, drive = 0.0,` | um oscilador amortecido e forçado ao longo do tempo |
| `physics.nbody(bodies, t_end, points = 100, softening = 0.0, big_g = 6.6743e-11)` | planetas, ou quaisquer corpos, que se atraem: uma lista de `{mass, position, velocity}` |
| `physics.vis_viva(mu, r, semi_major)` | velocidade em uma órbita à distância `r` |
| `physics.orbital_period(mu, semi_major)` | quanto tempo dura uma volta |
| `physics.kepler_position(semi_major, eccentricity, mu, t)` | onde um corpo está na órbita em um instante |
| `physics.hohmann_transfer(mu, r1, r2)` | as duas queimas que levam uma nave de uma órbita circular a outra |
| `physics.rocket_equation(exhaust_velocity, mass_ratio)` | a mudança de velocidade que uma razão de massas permite (Tsiolkovsky) |
| `physics.lorentz_factor(velocity)` | o fator de Lorentz de uma velocidade |
| `physics.time_dilation(proper_time, velocity)` | o tempo que alguém parado mede |
| `physics.length_contraction(proper_length, velocity)` | o comprimento que alguém parado mede |
| `physics.relativistic_energy(mass, velocity = 0.0)` | energia total de uma massa a uma velocidade |
| `physics.rest_energy(mass)` | a energia de uma massa parada, mc² |
| `physics.relativistic_momentum(mass, velocity)` | quantidade de movimento em alta velocidade |
| `physics.velocity_addition(u, v)` | soma velocidades sem passar de `c` |
| `physics.doppler_relativistic(rest_wavelength, velocity)` | o comprimento de onda visto quando a fonte se afasta |
| `physics.schwarzschild_radius(mass)` | o raio de onde a luz não consegue sair |
| `physics.de_broglie_wavelength(mass, velocity)` | o comprimento de onda de uma partícula em movimento |
| `physics.photon_energy(wavelength)` | a energia da luz de um comprimento de onda |
| `physics.particle_in_box(n, length, mass = 9.1093837139e-31)` | níveis de energia em uma caixa, J |
| `physics.harmonic_level(n, omega)` | níveis de energia de um oscilador harmônico |
| `physics.hydrogen_level(n, z = 1)` | níveis de energia de um átomo como o hidrogênio, eV |
| `physics.hydrogen_transition(n_from, n_to, z = 1)` | o comprimento de onda da luz entre dois níveis |
| `physics.tunneling_probability(energy, barrier, width, mass = 9.1093837139e-31)` | a chance de uma partícula passar por uma barreira quadrada, abaixo ou acima do topo |
| `physics.heisenberg_momentum(position_uncertainty)` | a menor incerteza da quantidade de movimento |
| `physics.schrodinger_1d(potential, x_min, x_max, points = 200, levels = 3, mass = 9.1093837139e-31)` | níveis de energia e ondas em qualquer potencial, uma função de `x` em metros que dá joules |
| `physics.maxwell_speeds(temperature, molar_mass_kg)` | as velocidades típicas das moléculas de um gás |
| `physics.maxwell_distribution(speed, temperature, molar_mass_kg)` | quão comum é uma velocidade em um gás |
| `physics.partition_function(energies, temperature, degeneracies = nil)` | como as partículas se dividem entre os níveis de energia: probabilidades, energia, entropia |
| `physics.boltzmann_fraction(energy_gap, temperature, degeneracy_ratio = 1.0)` | quão ocupado um nível está em relação ao de baixo |
| `physics.planck_spectrum(wavelength, temperature)` | a luz de um corpo quente em um comprimento de onda |
| `physics.wien_peak(temperature)` | o comprimento de onda em que um corpo quente brilha mais |
| `physics.stefan_boltzmann_power(area, temperature, emissivity = 1.0)` | a potência que uma superfície quente emite |
| `physics.ising_2d(size, temperature, steps = 200, seed = 1, field = 0.0)` | o modelo de Ising de um ímã: `{magnetization, energy, susceptibility, spins, ...}` |
| `physics.electric_field(charge, distance)` | o campo de uma carga pontual |
| `physics.electric_potential(charge, distance)` | o potencial de uma carga pontual |
| `physics.field_from_charges(charges, point)` | o campo em um ponto, de várias cargas |
| `physics.solenoid_field(turns_per_metre, current, relative_permeability = 1.0)` | o campo magnético dentro de uma bobina |
| `physics.lorentz_force(charge, velocity, magnetic_field, angle_deg = 90.0)` | a força sobre uma carga que se move em um campo magnético |
| `physics.cyclotron_radius(mass, velocity, charge, magnetic_field)` | o raio do círculo que ela faz |
| `physics.cyclotron_frequency(charge, mass, magnetic_field)` | quantas voltas por segundo |
| `physics.rlc_circuit(resistance, inductance, capacitance)` | onde um circuito RLC ressoa, e com que nitidez |
| `physics.diffraction_angle(order, wavelength, spacing)` | para onde a luz vai depois de uma rede de difração, em graus |
| `physics.rayleigh_resolution(wavelength, aperture)` | o menor detalhe que um telescópio consegue ver |
| `physics.brewster_angle(n1, n2)` | o ângulo em que a luz refletida fica polarizada |
| `physics.critical_angle(n1, n2)` | o ângulo a partir do qual toda a luz é refletida |
| `physics.reynolds_number(density, velocity, length, viscosity)` | quão suave ou turbulento é um escoamento |
| `physics.speed_of_sound(temperature, molar_mass_kg = 0.0289647, gamma = 1.4)` | a velocidade do som em um gás |
| `physics.doppler_sound(frequency, source_speed, observer_speed = 0.0, sound_speed = 343.0)` | o tom ouvido quando a fonte ou o ouvinte se move |
| `physics.propagate_uncertainty(f, values, uncertainties)` | como a incerteza de cada medida passa para um resultado |
| `physics.weighted_line_fit(x, y, sigma)` | uma reta por pontos que têm barras de erro |

## chemistry

Química: elementos, fórmulas, reações, termodinâmica, ácidos e bases, cinética.

```velo
use chemistry
```

| Como usar | O que faz |
|---|---|
| `chemistry.ELEMENTS` | todos os elementos pelo símbolo: `[número, nome, massa]` |
| `chemistry.element(name_or_symbol)` | um elemento pelo nome ou pelo símbolo |
| `chemistry.parse_formula(formula)` | os átomos de uma fórmula, e a carga dela: `"Ca(OH)2"`, `"SO4-2"` |
| `chemistry.molar_mass(formula)` | a massa de um mol, em gramas |
| `chemistry.mass_fractions(formula)` | a parte da massa que cabe a cada elemento |
| `chemistry.empirical_formula(percentages)` | a fórmula mais simples a partir das porcentagens medidas |
| `chemistry.Reaction` | uma reação balanceada, com `mass_balance()` |
| `chemistry.balance(reactants, products)` | balanceia uma reação com os menores números inteiros |
| `chemistry.limiting_reagent(reaction, amounts, grams = false)` | qual reagente acaba primeiro, e quanto produto ele permite |
| `chemistry.percent_yield(actual, theoretical)` | o rendimento de uma reação, em porcentagem |
| `chemistry.moles(grams, formula)` | gramas para mols |
| `chemistry.grams(moles, formula)` | mols para gramas |
| `chemistry.molarity(moles, litres)` | mols por litro |
| `chemistry.dilution(c1, v1 = nil, c2 = nil, v2 = nil)` | o que falta em C1 V1 = C2 V2 |
| `chemistry.ideal_gas(pressure = nil, volume = nil, n = nil, temperature = nil)` | o que falta entre pressão (Pa), volume (m³), mols e temperatura (K) |
| `chemistry.van_der_waals_pressure(n, volume, temperature, a, b)` | pressão de um gás real |
| `chemistry.gibbs(enthalpy, entropy, temperature = 298.15)` | energia livre de Gibbs: abaixo de zero a reação acontece sozinha |
| `chemistry.reaction_enthalpy(reaction, formation_enthalpies)` | o calor de uma reação, em kJ/mol (lei de Hess) |
| `chemistry.equilibrium_constant(delta_g, temperature = 298.15)` | a constante de equilíbrio a partir da energia livre |
| `chemistry.delta_g_from_k(k, temperature = 298.15)` | a energia livre a partir da constante de equilíbrio |
| `chemistry.vant_hoff(k1, t1, enthalpy, t2)` | a constante de equilíbrio em outra temperatura |
| `chemistry.nernst(e0, n, reaction_quotient, temperature = 298.15)` | a tensão de uma pilha fora das condições padrão |
| `chemistry.membrane_potential(inside, outside, charge = 1.0, temperature = 310.15)` | a tensão entre os lados de uma membrana celular |
| `chemistry.ph_of_strong_acid(concentration)` | pH de um ácido forte |
| `chemistry.ph_of_strong_base(concentration)` | pH de uma base forte |
| `chemistry.ph_of_weak_acid(concentration, ka)` | pH de um ácido fraco, sem a aproximação de costume |
| `chemistry.ph_of_weak_base(concentration, kb)` | pH de uma base fraca |
| `chemistry.buffer_ph(acid, base, pka)` | pH de uma solução-tampão |
| `chemistry.buffer_capacity(acid, base, pka)` | quanto uma solução-tampão resiste a uma mudança |
| `chemistry.titration_curve(acid_concentration, acid_volume, base_concentration, ka, points = 100, max_ratio = 2.0)` | pH em função do volume de base forte posto em um ácido fraco |
| `chemistry.solubility(ksp, cation = 1, anion = 1)` | quanto de um sal se dissolve |
| `chemistry.ionic_strength(concentrations)` | a força iônica de uma solução |
| `chemistry.activity_coefficient(charge, ionic_strength_value, temperature = 298.15, ion_size = 4.0, model = "davies")` | como o sal em volta muda um íon |
| `chemistry.water_density(temperature = 298.15)` | densidade da água, kg/m³, de 0 a 40 °C |
| `chemistry.water_viscosity(temperature = 298.15)` | viscosidade da água, centipoise, de 0 a 100 °C |
| `chemistry.water_permittivity(temperature = 298.15, pressure_bar = 1.0)` | permissividade relativa da água |
| `chemistry.water_pkw(temperature = 298.15)` | pKw da água, de 0 a 100 °C |
| `chemistry.water_kw(temperature = 298.15)` | Kw da água |
| `chemistry.arrhenius(a, activation_energy, temperature)` | a constante de velocidade em uma temperatura |
| `chemistry.activation_energy(k1, t1, k2, t2)` | a energia de ativação a partir de duas medidas |
| `chemistry.eyring(delta_h, delta_s, temperature, kappa = 1.0)` | a velocidade a partir do estado de transição |
| `chemistry.integrated_rate(c0, k, t, order = 1)` | quanto sobra depois de um tempo, para ordem 0, 1 ou 2 |
| `chemistry.half_life(c0, k, order = 1)` | o tempo até sobrar a metade |
| `chemistry.michaelis_menten(substrate, vmax, km)` | quão rápido uma enzima trabalha |
| `chemistry.fit_michaelis_menten(substrate, rate)` | Vmax e Km a partir de medidas |
| `chemistry.simulate_kinetics(species, reactions, initial, t_end, points = 100)` | um conjunto de reações ao longo do tempo |

## biology

Biologia: sequências, proteínas, alinhamento, árvores, populações, expressão gênica, redes.

```velo
use biology
```

| Como usar | O que faz |
|---|---|
| `biology.complement(seq, rna = false)` | a outra fita |
| `biology.reverse_complement(seq, rna = false)` | a outra fita, na ordem de leitura |
| `biology.transcribe(dna)` | DNA para RNA |
| `biology.back_transcribe(rna)` | RNA para DNA |
| `biology.gc_content(seq)` | a proporção de G e C |
| `biology.codon_table(table = 1)` | o código genético, pelo número do NCBI |
| `biology.translate(seq, table = 1, to_stop = false, cds = false, stop = "*")` | a proteína de uma sequência codificante |
| `biology.Orf` | uma fase de leitura aberta: `start`, `end`, `strand`, `protein`, `length()` |
| `biology.find_orfs(seq, table = 1, min_aa = 30, require_start = true)` | as fases de leitura abertas das duas fitas, da maior para a menor |
| `biology.kmer_counts(seq, k)` | quantas vezes cada palavra de `k` letras aparece |
| `biology.melting_temp(seq, table = "DNA_NN3", dnac1 = 25.0, dnac2 = 25.0,` | a temperatura de fusão de um primer, pelos vizinhos mais próximos |
| `biology.salt_correction(length, gc, Na = 50.0, K = 0.0, Tris = 0.0,` | como o sal muda a temperatura de fusão |
| `biology.molecular_weight(seq, kind = "protein", circular = false, double_stranded = false)` | a massa de uma proteína, de DNA ou de RNA, em daltons |
| `biology.ProteinAnalysis` | uma proteína: `aromaticity()`, `instability_index()`, `gravy()`, `charge_at_pH(ph)`, `isoelectric_point()` e mais |
| `biology.blosum62(a, b)` | a pontuação BLOSUM62 de dois aminoácidos |
| `biology.Alignment` | duas sequências alinhadas, com `identity()` |
| `biology.align(a, b, local = false, match_ = 1.0, mismatch = -1.0,` | alinha duas sequências: `local: true` para o melhor trecho, `matrix: "BLOSUM62"` para proteínas |
| `biology.Motif` | um motivo: `frequencies()`, `pwm()`, `information_content()`, `consensus()`, `scan(seq)` |
| `biology.motif(sequences, alphabet = nil)` | um motivo a partir de sequências alinhadas do mesmo tamanho |
| `biology.p_distance(a, b)` | a proporção de posições diferentes |
| `biology.jukes_cantor(a, b)` | substituições por posição (Jukes e Cantor, 1969) |
| `biology.kimura_2p(a, b)` | o mesmo, com duas taxas (Kimura, 1980) |
| `biology.Tree` | uma árvore de espécies: `leaves()`, `is_leaf()`, `newick()` |
| `biology.upgma(names, distances)` | uma árvore em que todas as folhas ficam à mesma distância da raiz |
| `biology.neighbor_joining(names, distances)` | a árvore que precisa de menos mudanças |
| `biology.distance_matrix(names, sequences, model = "kimura")` | as distâncias entre todas as sequências |
| `biology.hardy_weinberg(counts)` | as contagens `[AA, Aa, aa]` seguem Hardy-Weinberg? |
| `biology.fst(allele_frequencies, sizes = nil)` | quanto da variação está entre as populações |
| `biology.nucleotide_diversity(sequences)` | a diferença média entre duas sequências |
| `biology.tajima_d(sequences)` | D de Tajima: longe de 0 quando há seleção ou mudança de tamanho |
| `biology.fdr_bh(pvalues)` | valores-p ajustados por Benjamini e Hochberg |
| `biology.bonferroni(pvalues)` | valores-p ajustados por Bonferroni |
| `biology.DiffExpression` | o resultado de um gene, com `significant(alpha, min_fold)` |
| `biology.differential_expression(expression, group_a, group_b, paired = false, log_input = false, prior_count = 1.0)` | quais genes mudam entre dois grupos |
| `biology.enrichment(hits, universe, gene_set)` | um conjunto de genes aparece mais do que o esperado? |
| `biology.enrichment_many(hits, universe, gene_sets)` | o mesmo para muitos conjuntos, com valores-q |
| `biology.Network` | uma rede: `nodes()`, `degree(n)`, `clustering(n)`, `shortest_paths(n)`, `betweenness()`, `components()` |
| `biology.network(edges)` | uma rede a partir de pares `[[a, b], ...]` |

## medicine

Estatística médica, para estudo e pesquisa. Não diagnostica ninguém e não decide tratamento.

```velo
use medicine
```

| Como usar | O que faz |
|---|---|
| `medicine.SurvivalCurve` | uma curva de sobrevivência: `at(t)`, `median()`, `rmst(t)` |
| `medicine.kaplan_meier(durations, observed)` | a curva de sobrevivência; `observed` é verdadeiro quando o evento aconteceu |
| `medicine.nelson_aalen(durations, observed)` | o risco acumulado |
| `medicine.logrank_test(durations_a, observed_a, durations_b, observed_b)` | dois grupos têm a mesma sobrevivência? |
| `medicine.CoxModel` | um modelo de Cox: `hazard_ratios()`, `confidence_intervals()`, `pvalues()`, `risk_score(x)`, `summary()` |
| `medicine.cox_ph(durations, observed, covariates, names = nil, penalizer = 0.0, max_iter = 50, tol = 1e-9)` | quais variáveis mudam o risco, e quanto |
| `medicine.concordance_index(durations, predicted_risk, observed = nil)` | com que frequência um modelo põe dois pacientes na ordem certa (0.5 é sorte) |
| `medicine.DoseResponse` | uma curva dose-resposta: `ic50`, `hill`, `at(dose)`, `dose_for(fraction)` |
| `medicine.dose_response(doses, response, bottom = nil, top = nil)` | ajusta a curva de quatro parâmetros do efeito de um fármaco |
| `medicine.combination_index(dose_a, ic50_a, dose_b, ic50_b)` | dois fármacos juntos: abaixo de 1 eles se ajudam |
| `medicine.percent_inhibition(treated, control_mean, blank = 0.0)` | quanto um tratamento segura, em relação ao controle |
| `medicine.PkResult` | um fármaco no sangue: `cmax`, `tmax`, `half_life`, `at(t)` |
| `medicine.pk_one_compartment(dose, ka, ke, volume, times, F = 1.0, infusion = false)` | o modelo comum de um comprimido |
| `medicine.pk_two_compartment(dose, ke, k12, k21, volume, t_end, points = 100)` | sangue e tecido, como equações diferenciais |
| `medicine.steady_state(dose, interval, ke, volume, F = 1.0)` | um fármaco tomado em intervalos regulares |
| `medicine.pk_from_data(times, concentration, dose = nil)` | os mesmos números a partir de concentrações medidas |
| `medicine.risk_ratio(table, level = 0.95)` | razão de riscos de uma tabela 2x2 `[[a, b], [c, d]]` |
| `medicine.odds_ratio(table, level = 0.95, correction = true)` | razão de chances da mesma tabela |
| `medicine.diagnostic_test(table, prevalence = nil, level = 0.95)` | sensibilidade, especificidade e valores preditivos de um teste |
| `medicine.roc_curve(scores, labels)` | a curva ROC, e a área sob ela |
| `medicine.logistic_regression(x, y, names = nil, max_iter = 50, tol = 1e-10, penalizer = 0.0)` | a chance de um desfecho a partir de várias variáveis |
| `medicine.sample_size_proportions(p1, p2, power = 0.8, alpha = 0.05, ratio = 1.0)` | pessoas necessárias para ver uma diferença entre duas proporções |
| `medicine.sample_size_means(difference, sd, power = 0.8, alpha = 0.05, ratio = 1.0)` | pessoas necessárias para ver uma diferença entre duas médias |
| `medicine.sample_size_survival(hazard_ratio, power = 0.8, alpha = 0.05, event_rate = 1.0, allocation = 0.5)` | eventos de que um estudo de sobrevivência precisa |
| `medicine.power_means(difference, sd, n_per_group, alpha = 0.05)` | a chance de um estudo deste tamanho achar a diferença |
| `medicine.meta_analysis(effects, errors, method = "random", level = 0.95)` | uma estimativa a partir de vários estudos, `"fixed"` ou `"random"` |
| `medicine.bland_altman(method_a, method_b, level = 0.95)` | duas formas de medir concordam? |
| `medicine.sir_model(beta, gamma, population, infected, days, recovered = 0.0, points = 200)` | uma epidemia: suscetíveis, infectados, recuperados |
| `medicine.seir_model(beta, sigma, gamma, population, infected, days, points = 200)` | o mesmo, com um período antes de transmitir |
| `medicine.effective_r(cases, generation_time = 5.0)` | o número de reprodução a partir dos casos novos de cada dia |

## velloquantum

Circuitos quânticos, com base no Qiskit.

```velo
use velloquantum
```

| Como usar | O que faz |
|---|---|
| `velloquantum.Complex` | um número complexo |
| `velloquantum.cpx(re = 0.0, im = 0.0)` | cria um número complexo |
| `velloquantum.cpx_exp(theta)` | o ponto em um ângulo no círculo de raio 1 |
| `velloquantum.Statevector` | o estado exato dos qubits: `probabilities()`, `expectation_z(q)`, `bloch_vector(q)`, `fidelity(other)` e mais |
| `velloquantum.QuantumCircuit` | um circuito: portas como `h`, `x`, `cx`, `rz` e `ccx`, `measure_all()`, `compose()`, `inverse()`, `depth()`, `draw()` |
| `velloquantum.Result` | o que uma execução devolve: `get_counts()`, `get_statevector()`, `probabilities()` |
| `velloquantum.AerSimulator` | o simulador: `run(circuit, shots, seed)` |
| `velloquantum.bell_state(kind = "phi+")` | dois qubits emaranhados: `"phi+"`, `"phi-"`, `"psi+"`, `"psi-"` |
| `velloquantum.ghz_state(n)` | `n` qubits emaranhados |
| `velloquantum.qft(n, do_swaps = true)` | a transformada quântica de Fourier |
| `velloquantum.iqft(n, do_swaps = true)` | a inversa dela |
| `velloquantum.grover_search(target, iterations = nil)` | a busca de Grover por um texto de bits como `"101"` |
| `velloquantum.deutsch_jozsa(n, oracle_type = "balanced")` | o algoritmo de Deutsch-Jozsa: `"constant_0"`, `"constant_1"` ou `"balanced"` |
| `velloquantum.quantum_teleportation(theta = 1.23, phi = 0.7)` | leva um estado do qubit 0 para o qubit 2 |
| `velloquantum.circuit(num_qubits, num_clbits = 0, name = "circuit")` | um `QuantumCircuit` novo |
| `velloquantum.simulator(method = "statevector")` | um `AerSimulator` novo |

## vellogame

Jogos 2D, com base no pygame. Além dos nomes abaixo: uma constante para cada tecla (`K_a` a `K_z`, `K_0` a `K_9`, `K_UP`, `K_DOWN`, `K_LEFT`, `K_RIGHT`, `K_SPACE`, `K_RETURN`, `K_ESCAPE`, `K_TAB`, `K_BACKSPACE`, `K_LSHIFT`, `K_RSHIFT`, `K_LCTRL`, `K_LALT`), para cada tipo de evento (`QUIT`, `KEYDOWN`, `KEYUP`, `MOUSEMOTION`, `MOUSEBUTTONDOWN`, `MOUSEBUTTONUP`, `MOUSEWHEEL`, `WINDOWRESIZED`, `WINDOWFOCUSGAINED`, `WINDOWFOCUSLOST`, `FINGERDOWN`, `FINGERMOTION`, `FINGERUP`, `USEREVENT`), as opções `SRCALPHA`, `RESIZABLE`, `SCALED` e `FULLSCREEN`, e as cores `BLACK`, `WHITE`, `RED`, `GREEN`, `BLUE`, `YELLOW`, `CYAN`, `MAGENTA`, `ORANGE`, `PURPLE`, `GRAY`, `DARK_GRAY`, `LIGHT_GRAY` e `TRANSPARENT`.

```velo
use vellogame
```

| Como usar | O que faz |
|---|---|
| `vellogame.init()` | inicia a biblioteca |
| `vellogame.quit()` | encerra a biblioteca |
| `vellogame.get_init()` | se ela foi iniciada |
| `vellogame.run_loop(step_fn, max_headless_frames = 120, fps = 60)` | o laço do jogo: `step(dt)` roda a cada quadro da tela, até devolver `false` |
| `vellogame.Color` | uma cor, com `lerp`, `to_hex`, `to_css` e `correct_gamma` |
| `vellogame.Vector2` | um vetor: `length()`, `normalize()`, `dot`, `cross`, `rotate`, `reflect`, `move_towards`, `distance_to` |
| `vellogame.Vector3` | um vetor em três dimensões |
| `vellogame.Rect` | um retângulo: `move`, `inflate`, `clamp`, `clip`, `union`, `collidepoint`, `colliderect`, `collidelist` |
| `vellogame.Surface` | uma imagem onde se desenha: `fill`, `blit`, `subsurface`, `copy`, `set_alpha`, `get_rect` |
| `vellogame.image` | imagens de arquivos: `await image.load("ship.png")` devolve uma `Surface` |
| `vellogame.draw` | formas: `rect`, `circle`, `ellipse`, `line`, `aaline`, `lines`, `polygon` |
| `vellogame.transform` | `scale`, `scale_by`, `rotate` e `flip` |
| `vellogame.Font` | uma fonte: `render(text, antialias, color)` e `size(text)` |
| `vellogame.font` | `SysFont(name, size)` e `Font(name, size)` |
| `vellogame.Sprite` | um personagem ou uma coisa do jogo, com `image`, `rect`, `update(dt)` e `kill()` |
| `vellogame.Group` | vários sprites: `add`, `remove`, `update(dt)`, `draw(surface)` |
| `vellogame.sprite` | colisões: `spritecollide`, `spritecollideany`, `groupcollide`, `collide_rect`, `collide_circle` |
| `vellogame.Mask` | colisão ponto a ponto: `overlap`, `overlap_area`, `count` |
| `vellogame.Event` | um evento, com o `type` e os dados dele |
| `vellogame.event` | `get()`, `poll()`, `peek()`, `post(event)`, `clear()` |
| `vellogame.key` | o teclado: `get_pressed()`, `is_down(key)` |
| `vellogame.mouse` | o mouse, ou o primeiro dedo: `get_pos()`, `get_rel()`, `get_pressed()`, `set_visible(yes)` |
| `vellogame.touch` | os dedos: `get_fingers()`, `is_touch()`, e `pad(keys)`, botões na tela que apertam teclas |
| `vellogame.Clock` | mantém a velocidade do jogo: `tick(fps)`, `get_fps()` |
| `vellogame.time` | `Clock()` e `get_ticks()` |
| `vellogame.Sound` | um som feito de uma frequência, uma duração e um tipo de onda: `play()`, `set_volume(v)` |
| `vellogame.mixer` | `init()` e `Sound(...)` |
| `vellogame.display` | a janela: `set_mode([width, height])`, `set_caption(text)`, `flip()`, `update()`, `set_smoothing(yes)`, `toggle_fullscreen()` |

## vellomobile

Aplicativos de celular, com base no Capacitor.

```velo
use vellomobile
```

| Como usar | O que faz |
|---|---|
| `vellomobile.VERSION` | a versão da linha de comando |
| `vellomobile.Capacitor` | a ponte nativa |
| `vellomobile.WebPlugin` | a classe que um plugin estende |
| `vellomobile.CapacitorException` | o erro de um plugin, com um `code` |
| `vellomobile.ExceptionCode` | os códigos: `Unimplemented`, `Unavailable` |
| `vellomobile.Directory` | as pastas de `Filesystem`, como `Documents` |
| `vellomobile.Encoding` | os formatos de texto de `Filesystem` |
| `vellomobile.register_plugin(name, impl)` | coloca um plugin seu |
| `vellomobile.register_default_plugins(base_dir = "")` | os plugins prontos, em um mapa: `App`, `Device`, `Preferences`, `Filesystem`, `Network`, `Haptics`, `Clipboard`, `Toast`, `StatusBar`, `LocalNotifications`, `Files` e `Share` |
| `vellomobile.get_platform()` | `"web"`, `"android"` ou `"ios"` |
| `vellomobile.is_native_platform()` | se roda em um aplicativo |
| `vellomobile.is_plugin_available(name)` | se um plugin existe |
| `vellomobile.convert_file_src(file_path)` | um endereço que o aplicativo consegue carregar, a partir do caminho de um arquivo |
| `vellomobile.init_project(project_dir, app_name, app_id, web_dir = "dist")` | grava as configurações de um aplicativo novo |
| `vellomobile.add_platform(project_dir, platform)` | cria o projeto `"android"` ou `"ios"` |
| `vellomobile.copy_web(project_dir, target_platform = nil)` | copia os arquivos web para dentro dos projetos |
| `vellomobile.update_plugins(project_dir, plugin_names = [])` | grava a lista de plugins |
| `vellomobile.sync(project_dir, target_platform = nil, plugin_names = [])` | copia e atualiza de uma vez |
| `vellomobile.ls(project_dir)` | as plataformas e os plugins de um projeto |
| `vellomobile.doctor(project_dir)` | confere o que está faltando |
| `vellomobile.new_app(folder, app_name, app_id)` | cria a pasta de um aplicativo novo, pronta para abrir |
| `vellomobile.write_workflow(project_dir, version = "latest", platforms = ["android", "ios"], repo_dir = nil)` | grava o workflow do GitHub que monta o APK, o AAB e o app de iOS |
| `vellomobile.app_platform()` | onde a página roda agora: `"web"`, `"android"` ou `"ios"` |
| `vellomobile.call(plugin, method, options = {})` | chama um método de um plugin nativo, também um seu: `await call("Hello", "say", {name: "Ana"})` |
| `vellomobile.to_base64(data)` | bytes como texto base64 |
| `vellomobile.from_base64(s)` | texto base64 como bytes |

## learn

Aprender com exemplos, sem internet. Todo modelo tem `fit(rows, labels)`, `predict(row)`, `chances(row)` e `to_data()`.

```velo
use learn
```

| Como usar | O que faz |
|---|---|
| `learn.nearest(k = 5)` | os `k` exemplos mais parecidos decidem |
| `learn.Nearest` | a classe de `nearest` |
| `learn.tree(deep = 8, seed = 1)` | uma pergunta de cada vez; `rules(names)` mostra as perguntas |
| `learn.Tree` | a classe de `tree` |
| `learn.forest(n = 30, deep = 10, seed = 1)` | muitas árvores que votam; `matters(rows, labels)` diz quais colunas contam |
| `learn.Forest` | a classe de `forest` |
| `learn.weights(rounds = 200, rate = 0.5)` | regressão logística: pequena e rápida, boa com muitas colunas |
| `learn.Weights` | a classe de `weights` |
| `learn.boost(opts = {})` | árvores que corrigem umas às outras: em geral, o melhor para tabelas; `opts`: `{rounds: 120, rate: 0.1, deep: 4, hold: 0}` |
| `learn.boost_numbers(opts = {})` | o mesmo, para números: preços, temperaturas |
| `learn.Boost` | a classe de `boost`; `matters()` diz quais colunas ajudaram |
| `learn.line(calm = 0)` | regressão linear: `start` e `weights` podem ser lidos; `calm` mantém os pesos pequenos (ridge) |
| `learn.Line` | a classe de `line` |
| `learn.scaler()` | leva todas as colunas ao mesmo tamanho: `fit(rows)`, `all(rows)`, `one(row)` |
| `learn.Scaler` | a classe de `scaler` |
| `learn.predict_number(rows, numbers, row, k = 5)` | um número a partir dos exemplos em volta |
| `learn.groups(rows, k, seed = 1)` | separa exemplos sem rótulos: `{centers, groups, of(row)}` |
| `learn.squeeze(rows, n = 2)` | muitas colunas em `n`: `{to(row), keeps}` |
| `learn.strange(rows, k = 4)` | uma função que diz quanto uma linha é diferente dos exemplos; perto de 1 é normal |
| `learn.report(real, answers)` | quão boas são as respostas: `{right, table, each}` |
| `learn.report_numbers(real, answers)` | quão boas são as respostas, para números: `{far, rmse, fits}`; `fits` é o R² |
| `learn.trial(make, rows, labels, parts = 5, seed = 1)` | treina e testa várias vezes, sempre com exemplos não vistos |
| `learn.trial_numbers(make, rows, numbers, parts = 5, seed = 1)` | o mesmo que `trial`, para números; devolve um `report_numbers` |
| `learn.open(data)` | um modelo salvo com `to_data()` |
| `learn.apart(a, b)` | a distância entre duas linhas |
| `learn.soft(scores)` | transforma pontuações em chances que somam 1 |
| `learn.dice(seed = 1)` | números aleatórios que se repetem com a mesma semente |
| `learn.shuffled(list, roll)` | uma lista em ordem aleatória |

## neural

Redes neurais pequenas para imagens, sons e números.

```velo
use neural
```

| Como usar | O que faz |
|---|---|
| `neural.net(shape, layers, names, opts = {})` | uma rede a partir do formato da entrada, das camadas e dos nomes das respostas |
| `neural.ready_for(size, names, opts = {})` | uma rede pronta para um tipo de coisa: `[height, width, channels]` ou uma quantidade de colunas |
| `neural.Net` | a classe de `net`: `fit(xs, labels, opts)`, `predict(x)`, `predict_all(xs)`, `chances(x)`, `features(x)`, `to_data()` |
| `neural.dense(n, act = "relu")` | uma camada em que tudo é conectado |
| `neural.conv(n, size = 3, act = "relu")` | uma camada que procura formas pequenas em uma imagem |
| `neural.pool(size = 2)` | uma camada que diminui a imagem |
| `neural.drop(share = 0.25)` | uma camada que desliga uma parte dos valores enquanto aprende |
| `neural.norm()` | uma camada que mantém os valores em torno de 0: redes mais fundas aprendem mais depressa |
| `neural.open(d)` | uma rede salva com `to_data()` |
| `neural.pack(w)` | números em um texto compacto |
| `neural.unpack(p)` | desfaz o `pack` |

## vision

Movimento, cores, gestos e desenhos, a partir de imagens.

```velo
use vision
```

| Como usar | O que faz |
|---|---|
| `vision.gray(pic)` | uma imagem em cinza |
| `vision.resize(g, w, h)` | outro tamanho |
| `vision.middle(g)` | o quadrado do meio |
| `vision.even(list)` | deixa parecidas as imagens escuras e as claras |
| `vision.look(pic, size = 24)` | o que uma rede recebe de uma imagem, em cinza |
| `vision.look_color(pic, size = 24)` | o mesmo, em cores |
| `vision.vary(x, size, roll, channels = 1, mirror = true)` | um pouco diferente a cada vez, para que poucos exemplos ensinem mais |
| `vision.lines(g, cells = 4)` | onde estão as linhas de uma imagem, e a direção delas |
| `vision.movement(before, now, least = 0.09)` | o que se moveu entre duas imagens: `{much, x, y}` |
| `vision.hex_color(text)` | uma cor a partir do código |
| `vision.hsv(r, g, b)` | matiz, saturação e valor |
| `vision.find_color(pic, color, loose = 1)` | a parte da imagem que tem uma cor: `{much, x, y, box}` |
| `vision.palette(pic, n = 5)` | as `n` cores que mais ocupam a imagem |
| `vision.even_points(pts, n = 48)` | `n` pontos à mesma distância ao longo de um desenho |
| `vision.gestures(data = nil)` | aprende gestos com um ou poucos exemplos: `learn(name, drawing)`, `guess(drawing)`, `forget(name)` |
| `vision.Gestures` | a classe de `gestures` |
| `vision.shapes()` | já conhece desenhos simples: círculo, quadrado, estrela, coração, seta... |
| `vision.ink(drawing, size = 28, thick = 1.3)` | um desenho como uma imagem cinza pequena, para uma rede |

## ocr

Texto em imagens: digitalizações, capturas de tela e fotos, sem internet.

```velo
use ocr
```

| Como usar | O que faz |
|---|---|
| `ocr.read(img, opts = {})` | a página inteira: `{text, sure, angle, lines}`; `opts`: `{photo: true}` endireita uma folha em uma foto, `{least: 0.5}` deixa de fora as linhas duvidosas |
| `ocr.read_line(img, opts = {})` | uma imagem com uma linha só: mais rápido |

## vellocv

Visão computacional com os nomes do OpenCV. Em maiúsculas estão as mesmas constantes do OpenCV, como `COLOR_BGR2GRAY`.

```velo
use vellocv
```

| Como usar | O que faz |
|---|---|
| `vellocv.Mat` | uma imagem: `rows`, `cols`, `channels`, `data`; `at(y, x)`, `set(y, x, value)`, `roi(x, y, w, h)`, `paste(other, x, y)`, `copy()`, `astype(kind)`, `tolist()` |
| `vellocv.imread(path, flags = 1)` | abre um arquivo PNG ou JPEG (terminal) |
| `vellocv.imwrite(path, img, quality = 95)` | grava como `.png` ou `.jpg` |
| `vellocv.imdecode(bytes, flags = 1)` | uma imagem a partir dos bytes de um arquivo |
| `vellocv.imencode(ext, img, quality = 95)` | os bytes de um arquivo `".png"` ou `".jpg"` |
| `vellocv.from_rgba(pic, alpha = false)` | uma imagem a partir de `{width, height, data}`, como o `ImageData` de um canvas |
| `vellocv.to_rgba(src)` | o contrário, para mostrar em um canvas |
| `vellocv.zeros(shape, kind = "uint8")` | uma imagem preta: `[rows, cols]` ou `[rows, cols, channels]` |
| `vellocv.ones(shape, kind = "uint8")` | uma imagem cheia de 1 |
| `vellocv.full(shape, value, kind = "uint8")` | uma imagem de uma cor só |
| `vellocv.array(rows, kind = "uint8")` | uma imagem a partir de listas de números |
| `vellocv.cvtColor(src, code)` | muda as cores: cinza, HSV, HLS, Lab, YCrCb, RGB |
| `vellocv.split(src)` | uma imagem para cada canal |
| `vellocv.merge(parts)` | os canais de volta em uma imagem |
| `vellocv.copyMakeBorder(src, top, bottom, left, right, kind = 4, value = 0)` | põe uma borda em volta |
| `vellocv.resize(src, dsize, fx = 0, fy = 0, interpolation = 1)` | outro tamanho |
| `vellocv.flip(src, way)` | espelha: 0 em cima e embaixo, 1 esquerda e direita, -1 os dois |
| `vellocv.transpose(src)` | as linhas viram colunas |
| `vellocv.rotate(src, code)` | gira 90, 180 ou 270 graus |
| `vellocv.hconcat(list_)` | imagens lado a lado |
| `vellocv.vconcat(list_)` | imagens uma sobre a outra |
| `vellocv.getRotationMatrix2D(center, angle, scale = 1)` | a matriz que gira em torno de um ponto |
| `vellocv.getAffineTransform(src, dst)` | a matriz que leva 3 pontos a outros 3 |
| `vellocv.getPerspectiveTransform(src, dst)` | a matriz que leva 4 pontos a outros 4 |
| `vellocv.invertAffineTransform(m)` | a matriz do caminho de volta |
| `vellocv.warpAffine(src, m, dsize, flags = 1, border = 0, value = 0)` | gira, move e estica com uma matriz 2 x 3 |
| `vellocv.warpPerspective(src, m, dsize, flags = 1, border = 0, value = 0)` | o mesmo, com perspectiva (matriz 3 x 3) |
| `vellocv.remap(src, mapx, mapy, interpolation = 1, border = 0, value = 0)` | cada ponto vem do lugar que você disser |
| `vellocv.perspectiveTransform(points, m)` | para onde vão os pontos com uma matriz |
| `vellocv.transform` | o mesmo que `perspectiveTransform` |
| `vellocv.add(a, b, mask = nil)` | soma, sem passar de 255 |
| `vellocv.subtract(a, b, mask = nil)` | diferença, sem ficar abaixo de 0 |
| `vellocv.addWeighted(a, alpha, b, beta, gamma = 0)` | mistura duas imagens |
| `vellocv.absdiff(a, b)` | quanto cada ponto é diferente |
| `vellocv.multiply(a, b, scale = 1)` | produto, ponto a ponto |
| `vellocv.divide(a, b, scale = 1)` | divisão, ponto a ponto; por 0 dá 0 |
| `vellocv.LUT(src, table)` | troca cada valor por outro, com uma tabela de 256 |
| `vellocv.min_(a, b)` | o menor de cada ponto (`cv.min` no Python) |
| `vellocv.max_(a, b)` | o maior de cada ponto (`cv.max` no Python) |
| `vellocv.bitwise_and(a, b, mask = nil)` | o que está nas duas; com máscara, recorta uma parte |
| `vellocv.bitwise_or(a, b, mask = nil)` | o que está em qualquer uma das duas |
| `vellocv.bitwise_xor(a, b, mask = nil)` | o que está em só uma |
| `vellocv.bitwise_not(a, mask = nil)` | o negativo |
| `vellocv.convertScaleAbs(src, alpha = 1, beta = 0)` | `alpha * x + beta`, positivo e até 255 |
| `vellocv.inRange(src, low, high)` | 255 onde a cor está entre duas cores |
| `vellocv.mean(src, mask = nil)` | a média de cada canal |
| `vellocv.sumElems(src)` | a soma de cada canal |
| `vellocv.meanStdDev(src, mask = nil)` | média e desvio padrão |
| `vellocv.minMaxLoc(src, mask = nil)` | `[mínimo, máximo, onde está o mínimo, onde está o máximo]` |
| `vellocv.countNonZero(src)` | quantos pontos não são 0 |
| `vellocv.norm(src, other = nil, kind = 4)` | o tamanho de uma imagem, ou a distância entre duas |
| `vellocv.PSNR(a, b)` | quanto duas imagens são parecidas, em dB: acima de 40, o olho não vê diferença |
| `vellocv.normalize(src, alpha = 1, beta = 0, kind = 4)` | leva os valores a um intervalo |
| `vellocv.calcHist(src, channel = 0, mask = nil, bins = 256, range_ = [0, 256])` | quantos pontos existem de cada valor |
| `vellocv.equalizeHist(src)` | mais contraste |
| `vellocv.createCLAHE(clipLimit = 40, tileGridSize = [8, 8])` | mais contraste, parte por parte: `createCLAHE(2, [8, 8]).apply(img)` |
| `vellocv.CLAHE` | a classe de `createCLAHE` |
| `vellocv.filter2D(src, ddepth, kernel, delta = 0, border = 4)` | um filtro com os números que você der |
| `vellocv.sepFilter2D(src, ddepth, kx, ky, delta = 0, border = 4)` | um filtro feito de uma linha e uma coluna: mais rápido |
| `vellocv.blur(src, ksize, border = 4)` | média dos pontos em volta |
| `vellocv.boxFilter(src, ddepth, ksize, normalize = true, border = 4)` | o mesmo, ou a soma com `normalize: false` |
| `vellocv.getGaussianKernel(size, sigma = 0)` | os números de um filtro gaussiano |
| `vellocv.GaussianBlur(src, ksize, sigmaX = 0, sigmaY = 0, border = 4)` | um desfoque suave |
| `vellocv.medianBlur(src, size)` | tira pontinhos |
| `vellocv.bilateralFilter(src, d, sigmaColor, sigmaSpace, border = 4)` | um desfoque que mantém as bordas |
| `vellocv.Sobel(src, ddepth, dx, dy, ksize = 3, scale = 1, delta = 0, border = 4)` | quanto a imagem muda em uma direção |
| `vellocv.Scharr(src, ddepth, dx, dy, scale = 1, delta = 0, border = 4)` | um `Sobel` 3 x 3 mais exato |
| `vellocv.Laplacian(src, ddepth, ksize = 1, scale = 1, delta = 0, border = 4)` | onde a imagem muda depressa, em qualquer direção |
| `vellocv.Canny(src, low, high, apertureSize = 3, L2gradient = false)` | bordas finas |
| `vellocv.threshold(src, thresh, maxval = 255, kind = 0)` | `[limite, imagem]`: preto e branco; `THRESH_OTSU` acha o limite |
| `vellocv.adaptiveThreshold(src, maxval, method, kind, blockSize, C)` | preto e branco com um limite para cada parte: bom com sombras |
| `vellocv.getStructuringElement(shape, ksize)` | a forma usada por `erode` e `dilate` |
| `vellocv.erode(src, kernel = nil, iterations = 1)` | o que é claro fica mais fino |
| `vellocv.dilate(src, kernel = nil, iterations = 1)` | o que é claro fica mais grosso |
| `vellocv.morphologyEx(src, op, kernel = nil, iterations = 1)` | abertura, fechamento, gradiente, top hat, black hat |
| `vellocv.distanceTransform(src, kind = 2, maskSize = 0)` | a distância de cada ponto ao 0 mais próximo |
| `vellocv.pyrDown(src)` | metade do tamanho, sem serrilhado |
| `vellocv.pyrUp(src)` | o dobro do tamanho |
| `vellocv.integral(src)` | somas desde o canto: a soma de qualquer caixa em 4 contas |
| `vellocv.findContours(src, mode = 0, method = 2)` | `[contornos, árvore]`: as bordas de cada forma branca, com os buracos |
| `vellocv.connectedComponents(src, connectivity = 8)` | `[quantas, rótulos]`: um número para cada forma separada |
| `vellocv.connectedComponentsWithStats(src, connectivity = 8)` | o mesmo, com caixa, área e centro |
| `vellocv.floodFill(src, seed, color, loDiff = 0, upDiff = 0, connectivity = 4)` | pinta de um ponto até as bordas |
| `vellocv.contourArea(c, oriented = false)` | área |
| `vellocv.arcLength(c, closed)` | comprimento da borda |
| `vellocv.boundingRect(c)` | `[x, y, largura, altura]` |
| `vellocv.approxPolyDP(c, epsilon, closed)` | a mesma forma com menos pontos |
| `vellocv.convexHull(points)` | o elástico em volta dos pontos |
| `vellocv.isContourConvex(c)` | ela não tem reentrâncias? |
| `vellocv.minAreaRect(points)` | a menor caixa girada: `[centro, tamanho, ângulo]` |
| `vellocv.boxPoints(rect)` | os 4 cantos dessa caixa |
| `vellocv.minEnclosingCircle(points)` | `[centro, raio]` |
| `vellocv.pointPolygonTest(c, point, measure = false)` | dentro, fora ou na borda, ou a distância |
| `vellocv.moments(src, binary = false)` | área, centro e inclinação de uma forma |
| `vellocv.HuMoments(m)` | 7 números que não mudam quando a forma gira ou cresce |
| `vellocv.matchShapes(a, b, method = 1, _ = 0)` | quanto duas formas são diferentes; 0 é igual |
| `vellocv.fitLine(points)` | a reta que passa mais perto dos pontos |
| `vellocv.matchTemplate(src, templ, method = 5)` | quanto cada lugar se parece com uma imagem menor |
| `vellocv.HoughLines(src, rho, theta, threshold)` | retas: `[distância, ângulo]` |
| `vellocv.HoughLinesP(src, rho, theta, threshold, minLineLength = 0, maxLineGap = 0)` | pedaços de retas: `[x1, y1, x2, y2]` |
| `vellocv.HoughCircles(src, method, dp, minDist, param1 = 100, param2 = 100, minRadius = 0, maxRadius = 0)` | círculos: `[x, y, raio]` |
| `vellocv.cornerHarris(src, blockSize, ksize, k)` | quanto cada ponto é um canto |
| `vellocv.cornerMinEigenVal(src, blockSize, ksize = 3)` | o mesmo, de Shi e Tomasi |
| `vellocv.goodFeaturesToTrack(src, maxCorners, qualityLevel, minDistance, mask = nil, blockSize = 3, useHarris = false, k = 0.04)` | os melhores cantos para seguir |
| `vellocv.FAST(src, threshold = 10, nonmaxSuppression = true)` | cantos, muito depressa, para vídeo |
| `vellocv.ORB_create(nfeatures = 500, scaleFactor = 1.2, nlevels = 8, fastThreshold = 20)` | acha e descreve cantos: `detectAndCompute(img)` |
| `vellocv.ORB` | a classe de `ORB_create` |
| `vellocv.BFMatcher` | pares de cantos parecidos em duas imagens |
| `vellocv.findHomography(src, dst, method = 0, limit = 3)` | `[matriz, quais pontos servem]` entre duas fotos de algo plano; `RANSAC` ignora os pares errados |
| `vellocv.calcOpticalFlowPyrLK(prev, next, points, winSize = [21, 21], maxLevel = 3, iterations = 30, epsilon = 0.01)` | para onde cada ponto foi de um quadro ao seguinte |
| `vellocv.BackgroundSubtractor` | a classe de `createBackgroundSubtractor` |
| `vellocv.createBackgroundSubtractor(history = 200, varThreshold = 16)` | o que se move na frente de uma câmera parada: `apply(frame)` |
| `vellocv.kmeans(rows, k, iterations = 20, epsilon = 0.1, attempts = 3, seed = 1)` | linhas em `k` grupos |
| `vellocv.posterize(src, k)` | só as `k` cores principais |
| `vellocv.line(img, a, b, color, thickness = 1, lineType = 8)` | uma linha |
| `vellocv.arrowedLine(img, a, b, color, thickness = 1, lineType = 8, tipLength = 0.1)` | uma seta |
| `vellocv.rectangle(img, a, b, color = nil, thickness = 1, lineType = 8)` | uma caixa; `thickness: -1` pinta por dentro |
| `vellocv.circle(img, center, radius, color, thickness = 1, lineType = 8)` | um círculo |
| `vellocv.ellipse(img, center, axes, angle = 0, from = 0, to = 360, color = 255, thickness = 1, lineType = 8)` | uma elipse, ou uma fatia dela |
| `vellocv.ellipse2Poly(center, axes, angle, from, to, delta = 1)` | os pontos de uma elipse |
| `vellocv.polylines(img, shapes, closed, color, thickness = 1, lineType = 8)` | linhas que ligam pontos |
| `vellocv.fillPoly(img, shapes, color, lineType = 8)` | pinta o interior de formas |
| `vellocv.fillConvexPoly` | o mesmo, para uma forma |
| `vellocv.drawContours(img, contours, contourIdx, color, thickness = 1, lineType = 8)` | desenha o que `findContours` achou; -1 são todos |
| `vellocv.drawMarker(img, at, color, markerType = 0, markerSize = 20, thickness = 1, lineType = 8)` | uma cruz, uma estrela, um losango, um quadrado |
| `vellocv.putText(img, text, at, font = 0, scale = 1, color = 255, thickness = 1, lineType = 8)` | escreve; os acentos funcionam |
| `vellocv.getTextSize(text, font = 0, scale = 1, thickness = 1)` | `[[largura, altura], o que passa da linha]` |
| `vellocv.applyColorMap(src, kind)` | um mapa de calor: `COLORMAP_JET`, `COLORMAP_HOT`, `COLORMAP_VIRIDIS` |
| `vellocv.QRCodeDetector` | QR codes em fotos: `detectAndDecode(img)`, `detectAndDecodeMulti(img)` |
| `vellocv.find_page(img)` | os 4 cantos de uma folha de papel em uma foto, ou `nil` |
| `vellocv.straighten(img, corners = nil)` | a folha como se fosse vista de cima |

## jpeg

Abrir e gravar imagens JPEG.

```velo
use jpeg
```

| Como usar | O que faz |
|---|---|
| `jpeg.is_jpeg(data)` | é o começo de um arquivo JPEG? |
| `jpeg.decode(data, turn = true)` | `{width, height, data}` com 4 números para cada ponto; `turn` obedece à posição da câmera |
| `jpeg.encode(image, quality = 90)` | os bytes de um arquivo; `quality` de 1 a 100 |

## hearing

Notas, palmas, e palavras e barulhos que você ensina. Um som é uma lista de amostras, com `rate` amostras por segundo.

```velo
use hearing
```

| Como usar | O que faz |
|---|---|
| `hearing.loudness(x)` | quão alto é um som |
| `hearing.slower(x, from, to)` | o mesmo som com menos amostras por segundo |
| `hearing.spectrum(x)` | a força de cada frequência; a quantidade de amostras deve ser uma potência de 2 |
| `hearing.note(x, rate)` | a nota de uma voz, um assobio ou um instrumento, e quanta certeza há |
| `hearing.picture(x, rate, bands = 20, frames = nil)` | tempo e frequências como uma lista de números, para comparar ou para uma rede |
| `hearing.trim(x, rate)` | sem o silêncio de antes e de depois |
| `hearing.match_(a, b)` | quanto dois sons se parecem, mesmo em velocidades diferentes |
| `hearing.words(rate, data = nil)` | aprende palavras e barulhos: `learn(name, sound)`, `guess(sound)`, `forget(name)` |
| `hearing.Words` | a classe de `words` |
| `hearing.ear(rate, on_sound = nil, opts = {})` | recebe o microfone aos pedaços com `hear(samples)`, e chama `on_sound` depois de cada som |
| `hearing.Ear` | a classe de `ear` |
| `hearing.is_clap(x, rate)` | se um som é uma palma |

## language

Texto em inglês, português e espanhol, sem internet.

```velo
use language
```

| Como usar | O que faz |
|---|---|
| `language.plain(text)` | em minúsculas, sem acentos e sinais |
| `language.words(text)` | as palavras, preparadas para comparar |
| `language.which(text, other = "en")` | o idioma: `"en"`, `"pt"` ou `"es"` |
| `language.root(word)` | o começo que uma palavra divide com as da mesma família |
| `language.feeling(text)` | `{score, name, words}`: `"happy"`, `"sad"` ou `"neutral"` |
| `language.alike(a, b)` | quanto dois textos se parecem, de 0 a 1; perdoa pequenos erros de digitação |
| `language.closest(text, options, least = 0.4)` | a opção mais próxima de um texto, ou `nil` |
| `language.topics(data = nil)` | aprende a separar textos por assunto: `learn(text, name)`, `guess(text)`, `forget(name)` |
| `language.Topics` | a classe de `topics` |
| `language.chat(data = nil)` | um robô de conversa que responde o que você ensinou: `learn(question, answer)`, `answer(text)` |
| `language.Chat` | a classe de `chat` |
| `language.notes(data = nil)` | os seus documentos: `add(title, text)`, `search(question)` e `ask(question)`, que dá a frase que responde |
| `language.Notes` | a classe de `notes` |
| `language.shorten(text, n = 2)` | um texto longo em `n` frases |

## agents

Personagens que aprendem jogando.

```velo
use agents
```

| Como usar | O que faz |
|---|---|
| `agents.learner(actions, opts = {})` | aprende com recompensas: `choose(state)`, `reward(points, next_state)`, `finish(points)` |
| `agents.Learner` | a classe de `learner` |
| `agents.open_learner(d)` | um aprendiz salvo com `to_data()` |
| `agents.evolution(sizes, count = 30, opts = {})` | vários cérebros, e os melhores têm filhos: `think(i, inputs)`, `score(i, points)`, `next()`, `champion(inputs)` |
| `agents.Evolution` | a classe de `evolution` |
| `agents.open_evolution(d, count = 30)` | uma evolução salva com `to_data()` |
| `agents.think(genes, inputs, sizes)` | um cérebro: entram números, saem números de -1 a 1 |
| `agents.best_move(state, rules, deep = 4)` | pensa à frente em um jogo para dois: `rules` é `{moves, play, score}` |
| `agents.tic_tac_toe(board, me = "X", deep = 9)` | a melhor jogada do jogo da velha, para uma lista de 9 casas |

## validate

Conferir e-mails, endereços, documentos e formulários.

```velo
use validate
```

| Como usar | O que faz |
|---|---|
| `validate.only_digits(s)` | só os dígitos de um texto |
| `validate.is_email(s)` | se parece um e-mail |
| `validate.is_url(s)` | se é um endereço da web |
| `validate.is_ipv4(s)` | se é um endereço IPv4 |
| `validate.is_uuid(s)` | se é um UUID |
| `validate.is_hex_color(s)` | se é uma cor como `"#ff8800"` |
| `validate.is_strong_password(s, min_length = 8)` | se é longa e tem tipos diferentes de caracteres |
| `validate.in_range(value, low, high)` | se um número está entre dois limites |
| `validate.is_cpf(raw)` | CPF, com os dígitos verificadores |
| `validate.is_cnpj(raw)` | CNPJ, também o novo com letras |
| `validate.is_cep(raw)` | CEP |
| `validate.is_phone_br(raw)` | telefone do Brasil |
| `validate.format_cpf(raw)` | um CPF com pontos e traço |
| `validate.format_cnpj(raw)` | um CNPJ com pontos, barra e traço |
| `validate.format_cep(raw)` | um CEP com o traço |
| `validate.schema(rules = {})` | as regras de um formulário: `field(name, spec)`, `validate(data)` |
| `validate.Schema` | a classe de `schema` |

## fraction

Frações exatas.

```velo
use fraction
```

| Como usar | O que faz |
|---|---|
| `fraction.create(num, den = 1)` | uma fração, já simplificada |
| `fraction.parse(s)` | uma fração a partir de um texto como `"3/4"` |
| `fraction.from_float(value, max_den = 1000000)` | a fração mais próxima de um número com casas decimais |
| `fraction.Fraction` | uma fração, com `+`, `-`, `*`, `div`, `pow`, `inv`, `to_float`, `is_integer` |

## complex

Números complexos.

```velo
use complex
```

| Como usar | O que faz |
|---|---|
| `complex.create(re = 0.0, im = 0.0)` | um número complexo a partir das duas partes |
| `complex.from_polar(r, theta)` | um número complexo a partir do tamanho e do ângulo |
| `complex.Complex` | um número complexo, com `+`, `-`, `*`, `div`, `conj`, `mag`, `arg`, `polar`, `pow`, `sqrt`, `exp` |
| `complex.I` | a unidade imaginária |
| `complex.ZERO` | 0 |
| `complex.ONE` | 1 |

## cache

Guardar resultados para usar de novo.

```velo
use cache
```

| Como usar | O que faz |
|---|---|
| `cache.memoize(f, max_size = 128)` | uma função que lembra os resultados; funciona como `@memoize` |
| `cache.lru(capacity = 128)` | um cache que esquece o que foi usado há mais tempo |
| `cache.ttl(default_ttl_ms = 60000)` | um cache que esquece depois de um tempo |
| `cache.LRUCache` | a classe de `lru`: `get`, `set`, `has`, `remove`, `clear`, `stats` |
| `cache.TTLCache` | a classe de `ttl`: `get`, `set(key, value, ttl_ms)`, `has`, `prune`, `clear` |

## markdown

Markdown para HTML.

```velo
use markdown
```

| Como usar | O que faz |
|---|---|
| `markdown.to_html(md)` | Markdown como HTML |
| `markdown.toc(md)` | os títulos: uma lista de `{level, text, slug}` |
| `markdown.strip(md)` | o texto sem as marcas do Markdown |
| `markdown.frontmatter(md)` | as linhas `key: value` entre `---` no topo |
| `markdown.escape_html(s)` | texto seguro para pôr dentro de HTML |

## cli

Argumentos da linha de comando.

```velo
use cli
```

| Como usar | O que faz |
|---|---|
| `cli.parse(args, spec = nil)` | lê argumentos como `--key=value`, `--no-flag` e `-abc` |
| `cli.app(name, description = "", version = "1.0.0")` | um programa com opções e `--help` pronto: `option(...)`, `flag(...)`, `parse(args)` |
| `cli.App` | a classe de `app` |

## trie

Achar palavras pelo começo.

```velo
use trie
```

| Como usar | O que faz |
|---|---|
| `trie.create(case_sensitive = false)` | uma árvore de palavras: `insert(word)`, `has(word)`, `autocomplete(prefix, limit)`, `remove(word)`, `all_words()` |
| `trie.Trie` | a classe de `create` |
| `trie.fuzzy_search(query, items, max_distance = 2)` | palavras próximas do que foi digitado, mesmo com erros |

## vellocss

VelloCSS: uma folha de estilos moderna, temas a partir de uma cor e classes utilitárias. Ela tem [página própria](css.html).

```velo
use vellocss
```

| Como usar | O que faz |
|---|---|
| `vellocss.VERSION` | a versão do VelloCSS |
| `vellocss.CLASSES` | os nomes das classes dos componentes, por grupo |
| `vellocss.PRESETS` | os temas prontos: velo, ocean, forest, sunset, rose, sun e graphite |
| `vellocss.contrast(a, b)` | o quanto é fácil ler uma cor sobre a outra, de 1 a 21; um texto comum precisa de 4,5 |
| `vellocss.readable_on(background)` | a cor de texto, clara ou escura, mais fácil de ler sobre um fundo |
| `vellocss.palette(code)` | onze tons de uma cor, de 50 a 950 |
| `vellocss.theme(options = nil)` | um tema a partir de poucas escolhas, como `{primary: "#0b6bcb"}`, ou do nome de um pronto |
| `vellocss.tokens(options = nil)` | as variáveis de um tema, em CSS |
| `vellocss.utility(name)` | as declarações de uma classe utilitária, ou `nil` |
| `vellocss.utilities(names)` | o CSS de uma lista de classes utilitárias, na ordem certa |
| `vellocss.classes_in(source)` | as palavras de uma página ou programa que podem ser classes |
| `vellocss.minify(css)` | CSS sem comentários e espaços desnecessários |
| `vellocss.sheet(options = nil, classes = [], small = false)` | a folha de estilos inteira; `small: true` deixa compacta |
| `vellocss.common_classes()` | as classes utilitárias que vêm em `vello.css` |
| `vellocss.build(source, options = nil, small = true)` | a folha de estilos só com as utilitárias que uma página usa |
| `vellocss.build_folder(folder, options = nil, small = true)` | o mesmo para os arquivos de uma pasta (terminal) |
| `vellocss.rules(styles)` | CSS escrito como mapas, com regras dentro de regras |
| `vellocss.in_page()` | se o programa roda em uma página web |
| `vellocss.install(options = nil, follow = true)` | põe o VelloCSS nesta página e acompanha as classes que aparecem |
| `vellocss.set_mode(mode)` | `"light"`, `"dark"` ou `"auto"`, lembrado neste navegador |
| `vellocss.mode()` | o modo da página agora |
| `vellocss.toggle_mode()` | troca entre claro e escuro |
| `vellocss.remember_mode()` | volta ao modo escolhido na última vez |
| `vellocss.toast(message, tone = "primary", seconds = 4)` | uma mensagem curta no canto, que some sozinha |
| `vellocss.tabs(selector = ".vl-tabs")` | faz as abas da página funcionarem com mouse e teclado |

## template

Páginas, e-mails e outros textos a partir de um modelo com `{{ name }}`, `{% if %}` e `{% for %}`.

```velo
use template
```

| Como usar | O que faz |
|---|---|
| `template.safe(html)` | HTML que entra na página como está; nunca com o que um visitante escreveu |
| `template.Template` | um modelo preparado: `render(values)` |
| `template.compile(source, html = true, filters = {}, parts = {})` | prepara um modelo para usar muitas vezes |
| `template.render(source, values = {}, filters = {}, parts = {})` | preenche um modelo uma vez, seguro para HTML |
| `template.render_text(source, values = {}, filters = {}, parts = {})` | o mesmo para textos que não são HTML |

## i18n

Programas em mais de um idioma: textos, plurais, números, dinheiro e datas.

```velo
use i18n
```

| Como usar | O que faz |
|---|---|
| `i18n.Translator` | a classe de `translator`: `t(key, values, count)`, `use_lang`, `add`, `has`, `number`, `percent`, `money`, `date`, `ago`, `list_of`, `missing` |
| `i18n.translator(texts = {}, lang = nil, fallback = "en")` | os textos de cada idioma, começando no do computador |
| `i18n.system_lang()` | o idioma do navegador ou do computador, como `"pt-BR"` |
| `i18n.compare(t: Translator)` | os textos que faltam em cada idioma |

## semver

Números de versão: comparar, ordenar, subir e conferir faixas.

```velo
use semver
```

| Como usar | O que faz |
|---|---|
| `semver.Version` | uma versão com `major`, `minor`, `patch`, `pre` e `build`; funciona com `<`, `>` e `==` |
| `semver.is_valid(s)` | se o texto é uma versão |
| `semver.parse(s)` | uma `Version` a partir de texto |
| `semver.compare(a, b)` | -1, 0 ou 1: mais antiga, igual ou mais nova |
| `semver.is_newer(a, b)` | se `a` é mais nova que `b` |
| `semver.sort(versions)` | da mais antiga para a mais nova |
| `semver.latest(versions, pre = false)` | a mais nova; betas só com `pre: true` |
| `semver.bump(version, part = "patch", name = "beta")` | a próxima versão: `"major"`, `"minor"`, `"patch"` ou `"pre"` |
| `semver.satisfies(version, range_text)` | se uma versão está em uma faixa como `"^1.4"` ou `">=1 <3"` |
| `semver.best(versions, range_text)` | a versão mais nova de uma lista que está na faixa |

## router

Qual função responde a cada endereço, em um servidor e em uma página.

```velo
use router
```

| Como usar | O que faz |
|---|---|
| `router.Router` | a classe de `router`: `get`, `post`, `put`, `patch`, `delete`, `any`, `group`, `before`, `otherwise`, `handle`, `link`, `start_page` |
| `router.router()` | um roteador novo: `app.get("/users/:id", (req, p) => ...)` e `http.serve(8080, req => app.handle(req))` |

## machine

Máquinas de estados: um programa que está sempre em um estado conhecido.

```velo
use machine
```

| Como usar | O que faz |
|---|---|
| `machine.Machine` | a classe de `machine`: `send(event, value)`, `can`, `events`, `is_in`, `is_done`, `listen`, `history`, `diagram` |
| `machine.machine(states, start = nil, data = {})` | uma máquina a partir dos estados e das setas: `{red: {on: {NEXT: "green"}}, green: {...}}` |

## diff

O que mudou entre dois textos ou listas, e patches como os do git.

```velo
use diff
```

| Como usar | O que faz |
|---|---|
| `diff.compare(a, b)` | as mudanças de duas listas: `[["same", x], ["add", y], ["remove", z]]` |
| `diff.lines(a, b)` | as mudanças linha por linha |
| `diff.words(a, b)` | as mudanças palavra por palavra |
| `diff.chars(a, b)` | as mudanças letra por letra |
| `diff.similarity(a, b)` | o quanto dois textos têm em comum, de 0 a 1 |
| `diff.to_html(changes)` | as mudanças em HTML seguro, com `<ins>` e `<del>` |
| `diff.patch(a, b, name = "file", around = 3)` | um patch como o `git diff` escreve |
| `diff.apply(a, patch_text)` | aplica um patch em um texto; dá erro se não servir |

## cron

Horários que se repetem, escritos como `"30 7 * * mon-fri"`: minuto, hora, dia, mês e dia da semana.

```velo
use cron
```

| Como usar | O que faz |
|---|---|
| `cron.Schedule` | a classe de `parse`: `next(from)`, `upcoming(n)`, `matches(d)`, `run(f)` |
| `cron.parse(source)` | um horário para usar muitas vezes |
| `cron.is_valid(source)` | se o texto é um horário |
| `cron.next(source, from = nil)` | a próxima vez, no fuso do computador |
| `cron.upcoming(source, n = 5, from = nil)` | as próximas `n` vezes |
| `cron.matches(source, d)` | se uma data e hora serve |
| `cron.every(source, f)` | roda `f` em cada horário enquanto o programa está aberto; `.stop()` encerra |

## charts

Gráficos como imagens SVG, para páginas, relatórios e arquivos. Opções: `title`, `subtitle`, `width`, `height`, `unit`, `digits`, `target`, `stacked`, `sideways`, `area`, `colors` e outras.

```velo
use charts
```

| Como usar | O que faz |
|---|---|
| `charts.ticks(low, high, count = 5)` | números redondos para um eixo |
| `charts.bar(labels, data, options = nil)` | colunas ou barras deitadas, lado a lado ou empilhadas |
| `charts.line(labels, data, options = nil)` | linhas por valores em ordem; `nil` deixa um vazio |
| `charts.scatter(data, options = nil)` | pontos: `[[x, y], ...]`, ou grupos de pontos |
| `charts.histogram(values, options = nil)` | quantos valores caem em cada faixa |
| `charts.pie(labels, values, options = nil)` | partes de um todo, em anel; `hole: 0` faz uma pizza |
| `charts.spark(values, width = 120, height = 32, color = nil)` | uma linha pequena para pôr ao lado de um número |
| `charts.table(labels, data, options = nil)` | os mesmos números em uma tabela HTML |
| `charts.save(chart, file)` | grava o gráfico em um arquivo `.svg` (terminal) |

## qrcode

QR codes de todos os tamanhos, feitos no aparelho.

```velo
use qrcode
```

| Como usar | O que faz |
|---|---|
| `qrcode.QRCode` | o código: `to_svg(dark, light, border, scale)`, `to_text()`, `is_dark(x, y)`, `rows`, `size`, `version` |
| `qrcode.create(content, level = "M", min_version = 1, mask = nil)` | um QR code a partir de texto ou bytes; `level` é o quanto pode estar sujo: `"L"`, `"M"`, `"Q"` ou `"H"` |
| `qrcode.wifi(name, password = "", kind = "WPA", hidden = false)` | o conteúdo de um código que entra em uma rede Wi-Fi |
| `qrcode.contact(name, phone = "", email = "", url = "")` | o conteúdo de um cartão de contato |
| `qrcode.pix(key, name, city, amount = nil, id = "***", note = "")` | o conteúdo de um código Pix ("copia e cola") |
| `qrcode.read(rows)` | o que linhas de 0 e 1 dizem: `{text, bytes, version, level, mask, fixed}`, ou `nil`; para fotos, use `vellocv.QRCodeDetector` |

## frame

Tabelas de dados: ler, filtrar, agrupar, juntar e resumir.

```velo
use frame
```

| Como usar | O que faz |
|---|---|
| `frame.Frame` | uma tabela: `where`, `select`, `drop`, `rename`, `with_column`, `sort`, `group`, `pivot`, `join`, `describe`, `head`, `unique`, `drop_empty`, `fill_empty`, `rows`, `column`, `to_csv`, `to_html`, `save` |
| `frame.Groups` | o que `group` devolve: `summary({total: ["price", "sum"]})` e `each(f)` |
| `frame.from_columns(columns)` | uma tabela a partir de `{name: [values]}` |
| `frame.from_rows(rows)` | uma tabela a partir de uma lista de mapas |
| `frame.parse_csv(source, sep = ",")` | uma tabela a partir de texto CSV; códigos como `007` continuam texto |
| `frame.read_csv(file, sep = ",")` | uma tabela a partir de um arquivo CSV (terminal) |

## symbolic

Álgebra com letras, com frações exatas: simplificar, derivadas, integrais, equações e LaTeX.

```velo
use symbolic
```

| Como usar | O que faz |
|---|---|
| `symbolic.Expr` | uma expressão: funciona com `+ - * / **`; `put`, `value`, `to_fn`, `diff`, `integrate`, `area`, `expand`, `equals`, `letters`, `to_latex` |
| `symbolic.symbol(name)` | uma letra para fazer contas |
| `symbolic.symbols(names)` | várias letras: `let [x, y] = symbols("x y")` |
| `symbolic.call(name, a)` | uma função sobre uma expressão: `call("sin", x)` |
| `symbolic.parse(source)` | uma expressão a partir de texto como `"3x^2 + sin(x)"` |
| `symbolic.expand(a)` | multiplica tudo |
| `symbolic.coefficients(a, letter = nil)` | os números de um polinômio, da potência 0 para cima |
| `symbolic.solve(equation, letter = nil)` | as respostas reais de uma equação: exatas quando dá, ou em números |
| `symbolic.taylor(a, order = 5, around = 0, letter = nil)` | os primeiros termos da série de Taylor |
| `symbolic.diff(a, letter = nil, times = 1)` | a derivada |
| `symbolic.integrate(a, letter = nil)` | a integral, ou `nil` quando a biblioteca não conhece |

## solver

A melhor resposta: programação linear, números inteiros, designações, mochila, rotas e quebra-cabeças com regras.

```velo
use solver
```

| Como usar | O que faz |
|---|---|
| `solver.maximize(goal, limits = [], whole = [], bounds = {})` | o maior valor de uma soma com limites: `{status, value, values}`; `whole` para números inteiros |
| `solver.minimize(goal, limits = [], whole = [], bounds = {})` | o menor valor, do mesmo jeito |
| `solver.assign(costs, largest = false)` | quem faz o quê com o menor total: `{total, pairs}` |
| `solver.knapsack(things, capacity)` | o que levar quando nem tudo cabe |
| `solver.round_trip(distances, start = 0)` | um caminho curto por todos os lugares e de volta; bom, nem sempre o melhor |
| `solver.Puzzle` | a classe de `puzzle`: `choice(name, values)`, `rule(names, f)`, `different(names)`, `solve()`, `solutions(limit)` |
| `solver.puzzle()` | um problema de escolhas e regras, como uma grade de horários |
| `solver.sudoku(grid)` | resolve um sudoku |

## robotics

Controle e movimento para robôs: PID, rodas, sensores, filtros, caminhos e braços.

```velo
use robotics
```

| Como usar | O que faz |
|---|---|
| `robotics.PID` | controle PID com limites: `update(target, measured, dt)`, `reset()` |
| `robotics.Ramp` | um valor que muda aos poucos, para as rodas não patinarem |
| `robotics.wrap_angle(a)` | um ângulo entre -pi e pi |
| `robotics.turn(from, to)` | o giro mais curto de um ângulo para outro |
| `robotics.map_range(x, a1, a2, b1, b2)` | passa um número de uma escala para outra |
| `robotics.TwoWheels` | onde está um robô de duas rodas, pelos encoders: `update(left, right)`, `move`, `pose`, `wheels(speed, turn)` |
| `robotics.mecanum(forward, side, turn_speed)` | as quatro rodas de um robô que anda para todos os lados |
| `robotics.line_position(values, threshold = 0.2)` | onde está a linha sob os sensores, de -1 a 1, ou `nil` |
| `robotics.Calibration` | aprende os limites de cada sensor: `learn(values)`, `read(values)` |
| `robotics.Average` | a média das últimas leituras |
| `robotics.Median` | o valor do meio das últimas leituras: uma errada sozinha não muda nada |
| `robotics.Kalman` | filtro de Kalman para um número |
| `robotics.Complementary` | junta um giroscópio com um acelerômetro ou bússola |
| `robotics.find_path(grid, from, to, diagonal = true)` | o caminho mais curto em um mapa com paredes (A*), ou `nil` |
| `robotics.simplify_path(path, grid)` | só os cantos de um caminho |
| `robotics.follow(pose, path, ahead = 0.2, speed = 0.3, arrive = 0.05)` | segue um caminho olhando à frente (pure pursuit): `{speed, turn, done, target}` |
| `robotics.arm_angles(x, y, a, b, elbow_up = false)` | os ângulos de um braço de duas partes para alcançar um ponto, ou `nil` |
| `robotics.arm_position(lengths, angles)` | onde está a ponta de um braço |

## search

Um buscador para os seus próprios textos, que entende acentos, erros de digitação e começos de palavras.

```velo
use search
```

| Como usar | O que faz |
|---|---|
| `search.words(s)` | as palavras de um texto, sem acentos e maiúsculas |
| `search.Index` | a classe de `index`: `add(id, content)`, `remove(id)`, `search(query, limit, all, typos, where)`, `suggest(start)`, `to_map()` |
| `search.index(weights = {})` | um índice novo; `{title: 3}` faz o título valer três vezes mais |
| `search.from_map(saved)` | um índice guardado com `to_map` |
| `search.highlight(source, query, size = 160)` | um trecho do texto com as palavras achadas em `<mark>`, seguro para HTML |

## zip

Criar e abrir arquivos `.zip` e `.gz`, e comprimir dados.

```velo
use zip
```

| Como usar | O que faz |
|---|---|
| `zip.MAX_SIZE` | o máximo que é aberto, em bytes, a não ser que você passe `max_size` |
| `zip.crc32(data)` | o número de conferência dos arquivos zip e gzip |
| `zip.inflate(data, max_size = MAX_SIZE, partial = false)` | desfaz o `deflate` |
| `zip.deflate(data, effort = 6)` | comprime bytes ou texto; `effort` de 1 a 9 |
| `zip.gzip(data, effort = 6)` | um arquivo `.gz`, em bytes |
| `zip.gunzip(data, max_size = MAX_SIZE)` | o conteúdo de um arquivo `.gz` |
| `zip.create(files, effort = 6)` | um `.zip` a partir de `{name: content}`, em bytes |
| `zip.entries(data)` | o que há em um `.zip`, sem abrir |
| `zip.read(data, text = false, only = nil, max_size = MAX_SIZE)` | os arquivos de um `.zip`: `{name: bytes}`, ou textos com `text: true` |
| `zip.to_text(data)` | bytes como texto |
| `zip.pack(source, file, effort = 6)` | põe uma pasta ou arquivos em um `.zip` (terminal) |
| `zip.unpack(file, folder = ".", max_size = MAX_SIZE)` | abre um `.zip` em uma pasta e recusa nomes que saem dela (terminal) |

## png

Abrir, desenhar e gravar imagens PNG. Uma imagem é `{width, height, data}`, com quatro números (vermelho, verde, azul e opacidade, de 0 a 255) para cada ponto.

```velo
use png
```

| Como usar | O que faz |
|---|---|
| `png.is_png(data)` | se os bytes são um PNG |
| `png.decode(data)` | abre um PNG de qualquer tipo |
| `png.encode(image, effort = 6)` | uma imagem como os bytes de um PNG; `effort` de 1 a 9 |
| `png.blank(width, height, color = "#00000000")` | uma imagem nova de uma cor |
| `png.dot(image, x, y)` | a cor de um ponto, como `[vermelho, verde, azul, opacidade]` |
| `png.draw(image, top, x = 0, y = 0)` | põe uma imagem sobre outra |
| `png.crop(image, x, y, width, height)` | um pedaço de uma imagem |
| `png.resize(image, width, height)` | uma imagem em outro tamanho |
| `png.zlib(data, effort = 6)` | comprime bytes no formato zlib, usado por PNG e PDF |
| `png.unfilter(raw, line, step, height)` | desfaz os filtros das linhas de um PNG |

## latex

LaTeX em páginas e em aplicativos, sem internet: fórmulas, química, unidades e documentos inteiros. Ela tem [página própria](latex.html).

```velo
use latex
```

| Como usar | O que faz |
|---|---|
| `latex.math(source, display = false, macros = {})` | o MathML de uma fórmula; `display: true` a põe sozinha, maior |
| `latex.text(source, options = {})` | um texto com fórmulas entre `$ $`, como HTML seguro |
| `latex.to_html(source, options = {})` | um documento como HTML; opções: `lang`, `macros`, `page`, `images`, `font` |
| `latex.render(target = nil, macros = {}, font = nil)` | desenha as fórmulas entre `$ $` em uma parte da página; diz quantas |
| `latex.install(font = nil)` | põe o estilo e a fonte na página |
| `latex.css(font = nil)` | o estilo e a fonte, para gravar em um arquivo |
| `latex.font_bytes()` | a fonte das fórmulas, como os bytes de um `.woff2` |
| `latex.problems(source)` | o que não foi entendido, em uma lista |

## pdf

Abrir, mostrar, editar e criar arquivos PDF, sem internet e sem outros programas. Ela tem [página própria](pdf.html).

```velo
use pdf
```

| Como usar | O que faz |
|---|---|
| `pdf.open(data, password = "")` | abre os bytes de um arquivo, com a senha se houver |
| `pdf.load(path, password = "")` | abre um arquivo do disco (terminal) |
| `pdf.create(options = {})` | um documento novo; opções: `size`, `landscape` |
| `pdf.merge(docs)` | vários documentos em um |
| `pdf.show(target, doc, options = {})` | um leitor em uma página: zoom, busca e ferramentas para escrever, desenhar, marcar e preencher formulários |
| `pdf.Document` | um documento: `pages`, `add_page`, `remove_page`, `move_page`, `append`, `extract`, `info`, `set_info`, `outline`, `set_outline`, `text`, `find`, `fields`, `fill`, `flatten`, `font`, `measure`, `flow`, `save`, `write` |
| `pdf.Page` | uma página: `text`, `lines`, `find`, `svg`, `images`, `links`, `notes`, `width`, `height`, `rotate`, `crop`, `write`, `image`, `rect`, `line`, `circle`, `ellipse`, `path`, `draw`, `highlight`, `link`, `note` |
| `pdf.SIZES` | os tamanhos de papel, em pontos: `A3`, `A4`, `A5`, `A6`, `Letter`, `Legal`, `Tabloid` |
| `pdf.cm(n)` | centímetros em pontos |
| `pdf.mm(n)` | milímetros em pontos |
