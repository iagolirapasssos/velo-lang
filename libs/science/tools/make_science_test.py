import json
r=json.load(open("ref.json"))
def n(v):
    if v!=v: return "nan"
    if v==float("inf"): return "inf"
    if v==float("-inf"): return "-inf"
    return repr(float(v))
L=['# science_test.velo — every number here comes from the library it was transcribed from.',
'# SciPy 1.18.1 / Biopython 1.89 / lifelines 0.30.3 / chempy 0.10.2 produced the expected values;',
'# tools/make_reference.py in this folder regenerates them.',
'use test','use math','','use "./velloscience" as sp','',
'fn near(got: float, want: float, rtol: float, what: str) {',
'  let ok = got == want or (got != got and want != want) or Math.abs(got - want) <= rtol * Math.max(1e-300, Math.abs(want))',
'  test.ok(ok, ok ? what : "{what}: got {got}, SciPy says {want}")','}','']
def block(name, body):
    L.append(f'test.run({name!r}, fn() {{'); L.extend("  "+x for x in body); L.append("})"); L.append("")
b=[]
for k in ("gamma","gammaln","erf","erfc","ndtr","ndtri"):
    for x,y in r[k]: b.append(f'near(sp.{k}({n(x)}), {n(y)}, 1e-13, "{k}({x})")')
block("special functions: gamma, erf and the normal curve", b)
b=[]
for a,x,y in r["gammainc"]: b.append(f'near(sp.gammainc({n(a)}, {n(x)}), {n(y)}, 1e-12, "gammainc({a}, {x})")')
for a,x,y in r["gammaincc"]: b.append(f'near(sp.gammaincc({n(a)}, {n(x)}), {n(y)}, 1e-12, "gammaincc({a}, {x})")')
for a,bb,x,y in r["betainc"]: b.append(f'near(sp.betainc({n(a)}, {n(bb)}, {n(x)}), {n(y)}, 1e-12, "betainc({a}, {bb}, {x})")')
for a,bb,y in r["beta"]: b.append(f'near(sp.beta({n(a)}, {n(bb)}), {n(y)}, 1e-12, "beta({a}, {bb})")')
block("incomplete gamma and beta functions", b)
b=[]
fs={"gauss":("x => Math.exp(-x * x)","0.0","1.0"),"inf":("x => Math.exp(-x * x)","-inf","inf"),"semi":("x => Math.exp(-x) / (1 + x)","0.0","inf"),"osc":("x => Math.sin(10 * x) / x","1e-9","5.0"),"poly":("x => x * x * x - 2 * x","0.0","3.0")}
for k,v in r["quad"]:
    f,a,bq=fs[k]; b.append(f'near(sp.quad({f}, {a}, {bq}).value, {n(v)}, 1e-9, "quad {k}")')
roots={"cos":("x => Math.cos(x) - x","0.0","2.0"),"cube":("x => x * x * x - 2 * x - 5","1.0","3.0"),"exp":("x => Math.exp(x) - 10","0.0","5.0")}
for k,v in r["brentq"]:
    f,a,bq=roots[k]; b.append(f'near(sp.brentq({f}, {a}, {bq}), {n(v)}, 1e-11, "brentq {k}")')
b.append('let ros = sp.minimize(p => (1 - p[0]) * (1 - p[0]) + 100 * (p[1] - p[0] * p[0]) * (p[1] - p[0] * p[0]), [-1.2, 1.0], 1e-8, 1e-10, 5000)')
for i,v in enumerate(r["minimize"][0][1]): b.append(f'near(ros.x[{i}], {n(v)}, 1e-4, "minimize Rosenbrock x{i}")')
b.append('let q3 = sp.minimize(p => (p[0] - 3) * (p[0] - 3) + (p[1] + 1) * (p[1] + 1) + (p[2] - 0.5) * (p[2] - 0.5), [0.0, 0.0, 0.0], 1e-9, 1e-12, 5000)')
for i,v in enumerate(r["minimize"][1][1]): b.append(f'near(q3.x[{i}], {n(v)}, 1e-5, "minimize quadratic x{i}")')
block("integrals, roots and minima", b)
A="[[4.0, 1.0, 2.0], [1.0, 3.0, 0.0], [2.0, 0.0, 5.0]]"
b=[f'let A = {A}','let b = [1.0, 2.0, 3.0]','let x = sp.solve(A, b)']
for i,v in enumerate(r["linalg"]["solve"]): b.append(f'near(x[{i}], {n(v)}, 1e-12, "solve x{i}")')
b.append(f'near(sp.det(A), {n(r["linalg"]["det"])}, 1e-12, "det")')
b.append('let iv = sp.inv(A)')
for i,row in enumerate(r["linalg"]["inv"]):
    for j,v in enumerate(row): b.append(f'near(iv[{i}][{j}], {n(v)}, 1e-12, "inv[{i}][{j}]")')
b.append('let eg = sp.eigh(A)')
for i,v in enumerate(r["linalg"]["eigh_vals"]): b.append(f'near(eg.values[{i}], {n(v)}, 1e-11, "eigenvalue {i}")')
b.append('# A v = lambda v for every eigenvector')
b.append('for k in 0..3 {')
b.append('  let v = [eg.vectors[i][k] for i in 0..3]')
b.append('  let av = sp.matmul(A, v.map(t => [t]))')
b.append('  for i in 0..3 { near(av[i][0], eg.values[k] * v[i], 1e-10, "A v = lambda v") }')
b.append('}')
b.append('let ls = sp.lstsq([[1.0, 1.0], [1.0, 2.0], [1.0, 3.0], [1.0, 4.0]], [6.0, 5.0, 7.0, 10.0])')
for i,v in enumerate(r["linalg"]["lstsq"]): b.append(f'near(ls[{i}], {n(v)}, 1e-11, "lstsq {i}")')
block("linear algebra", b)
b=['fn lotka(t, y) = [1.5 * y[0] - y[0] * y[1], -3.0 * y[1] + y[0] * y[1]]',
   'let s = sp.solve_ivp(lotka, [0.0, 15.0], [10.0, 5.0], "RK45", [0.0, 5.0, 10.0, 15.0], 1e-8, 1e-10)',
   'test.ok(s.success, s.message)','test.equal(len(s.y), 4)']
for i,row in enumerate(r["rk45"]):
    for j,v in enumerate(row): b.append(f'near(s.y[{i}][{j}], {n(v)}, 1e-6, "RK45 predator-prey t{i} y{j}")')
b += ['# Robertson: a stiff chemical reaction; RK45 would need millions of steps',
   'fn robertson(t, y) = [-0.04 * y[0] + 1e4 * y[1] * y[2], 0.04 * y[0] - 1e4 * y[1] * y[2] - 3e7 * y[1] * y[1], 3e7 * y[1] * y[1]]',
   'let st = sp.solve_ivp(robertson, [0.0, 40.0], [1.0, 0.0, 0.0], "BDF", [0.1, 1.0, 10.0, 40.0], 1e-8, 1e-10)',
   'test.ok(st.success, st.message)']
for i,row in enumerate(r["bdf"]):
    for j,v in enumerate(row): b.append(f'near(st.y[{i}][{j}], {n(v)}, 2e-5, "BDF Robertson t{i} y{j}")')
block("differential equations: RK45 and BDF", b)
cf=r["curve_fit"]
b=['fn mm(x, vmax, km) = vmax * x / (km + x)',
   'let xs = [0.5, 1.0, 2.0, 4.0, 8.0, 16.0, 32.0]',
   'let noise = [0.02, -0.03, 0.05, -0.01, 0.04, -0.02, 0.01]',
   'let ys = [mm(xs[i], 2.5, 4.0) + noise[i] for i in 0..7]',
   'let fit = sp.curve_fit(mm, xs, ys, [1.0, 1.0])','test.ok(fit.success, "curve_fit converged")']
for i,v in enumerate(cf["params"]): b.append(f'near(fit.params[{i}], {n(v)}, 1e-5, "curve_fit parameter {i}")')
for i,v in enumerate(cf["errors"]): b.append(f'near(fit.errors[{i}], {n(v)}, 1e-3, "curve_fit error {i}")')
sp_=r["spline"]
b.append('let cs = sp.cubic_spline([0.0, 1.0, 2.0, 3.0, 4.0], [0.0, 0.8, 0.9, 0.1, -0.8])')
for i,(x,v) in enumerate(zip((0.5,1.5,2.5,3.5,2.0),sp_["notaknot"])): b.append(f'near(cs({n(x)}), {n(v)}, 1e-12, "spline not-a-knot at {x}")')
b.append('let csn = sp.cubic_spline([0.0, 1.0, 2.0, 3.0, 4.0], [0.0, 0.8, 0.9, 0.1, -0.8], "natural")')
for x,v in zip((0.5,1.5,2.5,3.5),sp_["natural"]): b.append(f'near(csn({n(x)}), {n(v)}, 1e-12, "spline natural at {x}")')
b.append('let cs3 = sp.cubic_spline([0.0, 1.0, 3.0], [1.0, 2.0, 0.0])')
for x,v in zip((0.5,2),sp_["three"]): b.append(f'near(cs3({n(x)}), {n(v)}, 1e-12, "spline of 3 points at {x}")')
block("curve fitting and splines", b)
b=['let F8 = sp.fft([1.0, 2.0, 3.0, 4.0, 4.0, 2.0, 1.0, 0.0])']
for i,(re_,im) in enumerate(r["fft8"]):
    b.append(f'near(F8.re[{i}], {n(re_)}, 1e-12, "fft 8 re{i}")'); b.append(f'near(F8.im[{i}], {n(im)}, 1e-12, "fft 8 im{i}")')
b.append('let F5 = sp.fft([1.0, 2.0, 0.0, -1.0, 3.0])')
for i,(re_,im) in enumerate(r["fft5"]):
    b.append(f'near(F5.re[{i}], {n(re_)}, 1e-11, "fft 5 re{i}")'); b.append(f'near(F5.im[{i}], {n(im)}, 1e-11, "fft 5 im{i}")')
b.append('let back = sp.ifft(F5.re, F5.im)')
for i,v in enumerate([1.0,2.0,0.0,-1.0,3.0]): b.append(f'near(back.re[{i}], {n(v)}, 1e-11, "ifft back {i}")')
for i,v in enumerate(r["fftfreq"][0]): b.append(f'near(sp.fftfreq(8, 0.1)[{i}], {n(v)}, 1e-12, "fftfreq 8 {i}")')
for i,v in enumerate(r["fftfreq"][1]): b.append(f'near(sp.fftfreq(7)[{i}], {n(v)}, 1e-12, "fftfreq 7 {i}")')
block("Fourier transform", b)
mk={"norm":"sp.norm(2.0, 3.0)","t":"sp.t(7.0)","chi2":"sp.chi2(4.0)","f":"sp.f(3.0, 12.0)","gamma":"sp.gamma_dist(2.5, 2.0)","expon":"sp.expon(3.0)","beta":"sp.beta_dist(2.0, 5.0)","binom":"sp.binom(20, 0.3)","poisson":"sp.poisson(4.5)"}
b=[]
for k,d in r["dist"].items():
    b.append(f'let d_{k} = {mk[k]}')
    pdf = "pmf" if k in ("binom","poisson") else "pdf"
    for x,v in zip(d["x"],d["pdf"]): b.append(f'near(d_{k}.{pdf}({n(x)}), {n(v)}, 1e-11, "{k} {pdf}({x})")')
    for x,v in zip(d["x"],d["cdf"]): b.append(f'near(d_{k}.cdf({n(x)}), {n(v)}, 1e-11, "{k} cdf({x})")')
    for x,v in zip(d["x"],d["sf"]): b.append(f'near(d_{k}.sf({n(x)}), {n(v)}, 1e-11, "{k} sf({x})")')
    for q,v in zip((1e-8,0.025,0.5,0.975,1-1e-8),d["ppf"]): b.append(f'near(d_{k}.ppf({n(q)}), {n(v)}, 1e-7, "{k} ppf({q})")')
    b.append(f'near(d_{k}.mean, {n(d["mean"])}, 1e-12, "{k} mean")')
    b.append(f'near(d_{k}.std(), {n(d["std"])}, 1e-12, "{k} std")')
block("probability distributions", b)
T=r["tests"]
b=['let a = [5.1, 4.9, 6.2, 5.7, 5.5, 5.3, 6.0, 5.8]','let b = [6.5, 6.1, 7.2, 6.8, 6.4, 7.0, 6.9, 6.6]','let c = [7.1, 7.3, 6.9, 7.5, 7.2, 7.0, 7.4, 7.6]']
for name,call in (("ttest_ind","sp.ttest_ind(a, b)"),("welch","sp.ttest_ind(a, b, false)"),("ttest_1samp","sp.ttest_1samp(a, 5.0)"),("ttest_rel","sp.ttest_rel(a, b)"),("f_oneway","sp.f_oneway(a, b, c)"),("mannwhitneyu","sp.mannwhitneyu(a, b)"),("kruskal","sp.kruskal(a, b, c)")):
    st,p=T[name]; b.append(f'let r_{name} = {call}')
    b.append(f'near(r_{name}.statistic, {n(st)}, 1e-10, "{name} statistic")')
    b.append(f'near(r_{name}.pvalue, {n(p)}, 1e-9, "{name} p-value")')
st,p=T["mwu_big"]
b += ['let big1 = [i * 1.0 for i in 0..20]','let big2 = [i * 1.0 + 3.0 for i in 0..20]','let r_big = sp.mannwhitneyu(big1, big2)',
 f'near(r_big.statistic, {n(st)}, 1e-10, "mannwhitneyu 20x20 statistic")', f'near(r_big.pvalue, {n(p)}, 1e-6, "mannwhitneyu 20x20 p-value")']
st,p=T["mwu_ties"]
b += ['let r_ties = sp.mannwhitneyu([1.0, 2.0, 2.0, 3.0, 3.0, 3.0], [2.0, 3.0, 3.0, 4.0, 5.0, 5.0])',
 f'near(r_ties.statistic, {n(st)}, 1e-10, "mannwhitneyu with ties statistic")', f'near(r_ties.pvalue, {n(p)}, 1e-9, "mannwhitneyu with ties p-value")']
cc=T["chi2_contingency"]
b += ['let x2 = sp.chi2_contingency([[10, 20], [30, 25]])', f'near(x2.statistic, {n(cc[0])}, 1e-11, "chi2 2x2 statistic")', f'near(x2.pvalue, {n(cc[1])}, 1e-11, "chi2 2x2 p-value")',
 'let x3 = sp.chi2_contingency([[10, 20, 30], [30, 25, 15], [5, 10, 20]])', f'near(x3.statistic, {n(cc[2])}, 1e-11, "chi2 3x3 statistic")', f'near(x3.pvalue, {n(cc[3])}, 1e-11, "chi2 3x3 p-value")']
for i,(tab,(od,p)) in enumerate(zip(("[[8, 2], [1, 9]]","[[3, 1], [1, 3]]","[[100, 50], [60, 80]]"),T["fisher"])):
    b.append(f'let fe{i} = sp.fisher_exact({tab})'); b.append(f'near(fe{i}.statistic, {n(od)}, 1e-11, "fisher odds {i}")'); b.append(f'near(fe{i}.pvalue, {n(p)}, 1e-11, "fisher p-value {i}")')
lr=T["linregress"]
b += ['let xs2 = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0]','let ys2 = [2.1, 3.9, 6.2, 7.8, 10.1, 12.2]','let reg = sp.linregress(xs2, ys2)']
for key,v in zip(("slope","intercept","rvalue","pvalue","stderr"),lr): b.append(f'near(reg.{key}, {n(v)}, 1e-10, "linregress {key}")')
b.append(f'near(sp.pearsonr(xs2, ys2).statistic, {n(T["pearsonr"][0])}, 1e-11, "pearson r")')
b.append(f'near(sp.spearmanr(xs2, [2.1, 3.9, 6.2, 9.8, 10.1, 12.2]).statistic, {n(T["spearmanr"][0])}, 1e-11, "spearman r")')
b.append('let rk = sp.rankdata([3.0, 1.0, 4.0, 1.0, 5.0, 9.0, 2.0, 6.0, 5.0])')
for i,v in enumerate(T["rankdata"]): b.append(f'near(rk[{i}], {n(v)}, 0.0, "rankdata {i}")')
block("statistical tests", b)
b=['near(sp.c, 299792458.0, 0.0, "speed of light")','near(sp.physical_constant("electron mass").value, sp.m_e, 0.0, "electron mass")',
   'test.equal(sp.physical_constant("Planck constant").unit, "J Hz^-1")',
   'test.ok(sp.physical_constant("Avogadro constant").uncertainty == 0.0, "exact constants have no uncertainty")']
block("physical constants (CODATA 2022)", b)
open("/home/claude/velo-lang/libs/science/science_test.velo","w").write("\n".join(L)+"\ntest.summary()\n")
print(len(L),"lines")
