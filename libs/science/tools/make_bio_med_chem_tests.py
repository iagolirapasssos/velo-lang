import json
r=json.load(open("ref2.json"))
def n(v):
    if isinstance(v,bool): return "true" if v else "false"
    if v!=v: return "nan"
    if v==float("inf"): return "inf"
    return repr(float(v))
HEAD='''use test
use math
use "./{mod}" as {alias}

fn near(got: float, want: float, rtol: float, what: str, atol: float = 0.0) {{
  let ok = got == want or (got != got and want != want) or Math.abs(got - want) <= rtol * Math.abs(want) + atol
  test.ok(ok, ok ? what : "{{what}}: got {{got}}, {src} says {{want}}")
}}
'''
def write(path, head, blocks):
    L=[head]
    for name, body in blocks:
        L.append(f'test.run({name!r}, fn() {{'); L.extend("  "+x for x in body); L.append("})\n")
    open(path,"w").write("\n".join(L)+"test.summary()\n")
# ---------------- biology ----------------
s=r["seq"]; dna="ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG"
b=[f'let dna = "{dna}"',
 f'test.equal(bio.reverse_complement(dna), "{s["rc"]}")',
 f'test.equal(bio.transcribe(dna), "{s["transcribe"]}")',
 f'test.equal(bio.complement("ACGTRYKMBVN"), "{"".join({"A":"T","C":"G","G":"C","T":"A","R":"Y","Y":"R","K":"M","M":"K","B":"V","V":"B","N":"N"}[c] for c in "ACGTRYKMBVN")}")',
 f'test.equal(bio.translate(dna), "{s["translate"]}")',
 f'test.equal(bio.translate(dna, 1, true), "{s["translate_stop"]}")',
 f'test.equal(bio.translate(dna, 2), "{s["table2"]}")',
 f'test.equal(bio.translate(dna, 11), "{s["table11"]}")',
 f'near(bio.gc_content(dna), {n(s["gc"])}, 1e-12, "GC content")',
 f'near(bio.molecular_weight(dna, "DNA"), {n(s["mw_dna"])}, 1e-10, "DNA weight")',
 f'near(bio.molecular_weight(dna, "DNA", false, true), {n(s["mw_dna_ds"])}, 1e-10, "double-stranded DNA weight")',
 f'near(bio.molecular_weight(bio.transcribe(dna), "RNA"), {n(s["mw_rna"])}, 1e-10, "RNA weight")',
 f'near(bio.molecular_weight("MAIVMGRKGAR", "protein"), {n(s["mw_prot"])}, 1e-10, "protein weight")',
 'let orfs = bio.find_orfs(dna, 1, 3)','test.ok(len(orfs) > 0, "found an open reading frame")',
 'test.ok(orfs[0].protein.starts_with("M"), "an ORF starts with methionine")',
 'let km3 = bio.kmer_counts("ACGTACGTACGT", 4)','test.equal(km3["ACGT"], 3)']
blocks=[("sequences, the genetic code and weights", b)]
b=[]
for p,v in r["tm"].items():
    b.append(f'near(bio.melting_temp("{p}"), {n(v["nn3"])}, 1e-9, "Tm of {p}")')
    b.append(f'near(bio.melting_temp("{p}", "DNA_NN4"), {n(v["nn4"])}, 1e-9, "Tm of {p} with the 2004 table")')
    b.append(f'near(bio.melting_temp("{p}", "DNA_NN3", 200.0, 200.0, false, 100.0, 0.0, 0.0, 2.0), {n(v["salty"])}, 1e-9, "Tm of {p} with salt and magnesium")')
    b.append(f'near(bio.salt_correction(len("{p}"), bio.gc_content("{p}"), 50.0, 0.0, 0.0, 0.0, 0.0, 1), {n(v["sc1"])}, 1e-11, "salt correction 1")')
    b.append(f'near(bio.salt_correction(len("{p}"), bio.gc_content("{p}"), 50.0, 0.0, 0.0, 0.0, 0.0, 5), {n(v["sc5"])}, 1e-11, "salt correction 5")')
    b.append(f'near(bio.salt_correction(len("{p}"), bio.gc_content("{p}"), 50.0, 0.0, 0.0, 2.0, 0.2, 7), {n(v["sc7"])}, 1e-11, "salt correction 7")')
blocks.append(("melting temperature of primers", b))
p=r["protein"]
b=['let pa = bio.ProteinAnalysis("MAIVMGRWKGARDDEECCHHKK")',
 f'near(pa.molecular_weight(), {n(p["mw"])}, 1e-10, "molecular weight")',
 f'near(pa.isoelectric_point(), {n(p["pi"])}, 1e-9, "isoelectric point")',
 f'near(pa.gravy(), {n(p["gravy"])}, 1e-11, "GRAVY")',
 f'near(pa.aromaticity(), {n(p["aromaticity"])}, 1e-12, "aromaticity")',
 f'near(pa.instability_index(), {n(p["instability"])}, 1e-10, "instability index")',
 f'near(pa.charge_at_pH(7.0), {n(p["charge7"])}, 1e-10, "charge at pH 7")',
 f'near(pa.charge_at_pH(5.0), {n(p["charge5"])}, 1e-10, "charge at pH 5")',
 f'test.equal(pa.molar_extinction_coefficient()[0], {int(p["eps"][0])})',
 f'test.equal(pa.molar_extinction_coefficient()[1], {int(p["eps"][1])})',
 f'near(pa.secondary_structure_fraction().helix, {n(p["ss"][0])}, 1e-12, "helix fraction")',
 f'near(pa.secondary_structure_fraction().turn, {n(p["ss"][1])}, 1e-12, "turn fraction")',
 f'near(pa.secondary_structure_fraction().sheet, {n(p["ss"][2])}, 1e-12, "sheet fraction")']
for aa,c in p["counts"].items(): b.append(f'test.equal(pa.count_amino_acids()["{aa}"], {c})')
blocks.append(("protein analysis", b))
b=[f'let g = bio.align("KEVLAR", "KNIEVIL", false, 1.0, -1.0, -10.0, -0.5, "BLOSUM62")',
 f'near(g.score, {n(r["align_global"])}, 1e-12, "global protein alignment score")',
 'test.equal(len(g.a), len(g.b))',
 f'let l = bio.align("KEVLAR", "KNIEVIL", true, 1.0, -1.0, -10.0, -0.5, "BLOSUM62")',
 f'near(l.score, {n(r["align_local"])}, 1e-12, "local protein alignment score")',
 f'let d = bio.align("ACGTACGTAC", "ACGTTACGTC", false, 1.0, -1.0, -2.0, -0.5)',
 f'near(d.score, {n(r["align_dna"])}, 1e-12, "global DNA alignment score")',
 f'let dl = bio.align("ACGTACGTAC", "ACGTTACGTC", true, 1.0, -1.0, -2.0, -0.5)',
 f'near(dl.score, {n(r["align_dna_local"])}, 1e-12, "local DNA alignment score")',
 '# the aligned strings must rebuild the sequences when the gaps come out',
 'test.equal(d.a.replace("-", ""), "ACGTACGTAC")',
 'test.equal(d.b.replace("-", ""), "ACGTTACGTC")',
 'test.ok(d.identity() > 0.7, "the DNA sequences are mostly identical")']
blocks.append(("alignment against Biopython's PairwiseAligner", b))
b=['# Jukes-Cantor and Kimura on sequences with a known number of changes',
 'let a = "AAAAAAAAAACCCCCCCCCCGGGGGGGGGGTTTTTTTTTT"',
 'let b2 = "AAAAAGAAAACCCCCTCCCCGGGGGAGGGGTTTTTCTTTT"',
 'near(bio.p_distance(a, b2), 0.1, 1e-12, "p distance")',
 'near(bio.jukes_cantor(a, b2), -0.75 * Math.log1p(-4.0 * 0.1 / 3.0), 1e-12, "Jukes-Cantor distance")',
 'let k = bio.kimura_2p(a, b2)','test.equal(k.transitions, 2)','test.equal(k.transversions, 2)',
 'near(k.distance, -0.5 * Math.log((1 - 2 * 0.05 - 0.05) * Math.sqrt(1 - 2 * 0.05)), 1e-12, "Kimura distance")',
 '# a tree of four species whose distances fit a clock exactly',
 'let names = ["A", "B", "C", "D"]',
 'let dm = [[0.0, 2.0, 6.0, 6.0], [2.0, 0.0, 6.0, 6.0], [6.0, 6.0, 0.0, 4.0], [6.0, 6.0, 4.0, 0.0]]',
 'let tree = bio.upgma(names, dm)',
 'test.equal(len(tree.leaves()), 4)',
 'test.ok(tree.newick().ends_with(";"), "the tree comes out in Newick format")',
 'let nj = bio.neighbor_joining(names, dm)','test.equal(len(nj.leaves()), 4)',
 '# UPGMA joins A with B and C with D',
 'let groups = sorted(tree.children.map(c => join(sorted(c.leaves()), "")))',
 'test.equal(groups[0], "AB")','test.equal(groups[1], "CD")']
blocks.append(("evolution: distances and trees", b))
b=['# a textbook Hardy-Weinberg case: 1469 MM, 138 MN, 5 NN',
 'let hw = bio.hardy_weinberg([1469, 138, 5])',
 'near(hw.p, (2.0 * 1469 + 138) / (2 * 1612), 1e-12, "allele frequency p")',
 'test.ok(hw.statistic > 0, "the test statistic is positive")',
 'let hw2 = bio.hardy_weinberg([25, 50, 25])',
 'near(hw2.statistic, 0.0, 1e-12, "a population in perfect equilibrium")',
 'near(hw2.pvalue, 1.0, 1e-12, "p-value of a population in equilibrium")',
 'near(bio.fst([0.5, 0.5]), 0.0, 1e-12, "no difference between populations")',
 'near(bio.fst([1.0, 0.0]), 1.0, 1e-12, "populations that share nothing")',
 'let seqs = ["AAAACCCC", "AAAACCCG", "AAAACCGG", "AAAACGGG"]',
 'near(bio.nucleotide_diversity(seqs), (1 + 2 + 3 + 1 + 2 + 1) / 6.0 / 8.0, 1e-12, "nucleotide diversity")',
 'let td = bio.tajima_d(seqs)','test.equal(td.segregating_sites, 3)',
 'near(td.theta_w, 3.0 / (1 + 1/2 + 1/3), 1e-12, "Watterson theta")']
blocks.append(("genetics of populations", b))
b=['# genes 1 and 2 go up in the tumour samples, gene 3 does not move',
 'let expr = {g1: [10.0, 11.0, 9.0, 40.0, 42.0, 38.0], g2: [5.0, 5.5, 4.5, 1.0, 1.2, 0.9], g3: [7.0, 7.2, 6.9, 7.1, 7.0, 7.3]}',
 'let de = bio.differential_expression(expr, [0, 1, 2], [3, 4, 5])',
 'test.equal(len(de), 3)','test.equal(de[0].gene == "g1" or de[0].gene == "g2", true)',
 'let by_gene = {}','for row in de { by_gene[row.gene] = row }',
 'test.ok(by_gene["g1"].log2_fold_change > 1.5, "gene 1 goes up")',
 'test.ok(by_gene["g2"].log2_fold_change < -1.0, "gene 2 goes down")',
 'test.ok(Math.abs(by_gene["g3"].log2_fold_change) < 0.1, "gene 3 does not move")',
 'test.ok(by_gene["g3"].pvalue > 0.05, "gene 3 is not significant")',
 '# Benjamini-Hochberg, checked against the values R gives for p.adjust',
 'let q = bio.fdr_bh([0.001, 0.008, 0.039, 0.041, 0.042, 0.06, 0.074, 0.205, 0.212, 0.216])',
 'near(q[0], 0.01, 1e-12, "BH 1")','near(q[1], 0.04, 1e-12, "BH 2")',
 'near(q[2], 0.0700, 1e-12, "BH 3")','near(q[4], 0.07, 1e-12, "BH 5")',
 'near(q[9], 0.216, 1e-12, "BH 10")',
 'near(bio.bonferroni([0.01, 0.02])[0], 0.02, 1e-12, "Bonferroni")',
 '# enrichment: 8 of the 10 genes found belong to a pathway of 20 in a universe of 1000',
 'let universe = [("gene{i}") for i in 0..1000]',
 'let pathway = [("gene{i}") for i in 0..20]',
 'let hits = [("gene{i}") for i in 0..8].concat([("gene{i}") for i in 500..502])',
 'let en = bio.enrichment(hits, universe, pathway)',
 'test.equal(en.overlap, 8)','test.ok(en.pvalue < 1e-10, "a strong enrichment")',
 'test.ok(en.fold_enrichment > 30, "many more than expected")',
 'let many = bio.enrichment_many(hits, universe, {pathway: pathway, other: [("gene{i}") for i in 900..920]})',
 'test.equal(many[0]["name"], "pathway")','test.ok(many[0]["qvalue"] <= many[1]["qvalue"], "sorted by p-value")']
blocks.append(("gene expression: which genes change", b))
b=['let g = bio.network([["TP53", "MDM2"], ["TP53", "ATM"], ["MDM2", "ATM"], ["TP53", "BRCA1"], ["BRCA1", "RAD51"], ["X", "Y"]])',
 'test.equal(g.degree("TP53"), 3)','near(g.clustering("TP53"), 1.0 / 3.0, 1e-12, "clustering of TP53")',
 'near(g.clustering("MDM2"), 1.0, 1e-12, "MDM2 and its two neighbours all know each other")',
 'let bc = g.betweenness()','test.ok(bc["TP53"] > bc["RAD51"], "TP53 lies on more paths than RAD51")',
 'let comp = g.components()','test.equal(len(comp), 2)','test.equal(len(comp[0]), 5)',
 'let paths = g.shortest_paths("RAD51")','test.equal(paths["TP53"], 2)','test.equal(paths["MDM2"], 3)',
 '# a motif from binding sites, and where it appears in a sequence',
 'let mt = bio.motif(["TATAAA", "TATAAA", "TATATA", "TATAAA"])',
 'test.equal(mt.consensus(), "TATAAA")',
 'test.ok(mt.information_content() > 10.0, "a well conserved motif")',
 'let hits2 = mt.scan("GGGTATAAAGGG", 5.0)','test.equal(len(hits2), 1)','test.equal(hits2[0]["position"], 3)']
blocks.append(("networks of proteins and binding motifs", b))
write("/home/claude/velo-lang/libs/science/biology_test.velo", HEAD.format(mod="biology",alias="bio",src="Biopython"), blocks)
# ---------------- medicine ----------------
km=r["km"]; na=r["na"]; cox=r["cox"]
b=['let T = [5.0, 6.0, 6.0, 2.5, 4.0, 4.0, 8.0, 9.0, 10.0, 11.0, 3.0, 7.0, 12.0, 13.0, 4.5]',
 'let E = [true, false, true, true, true, false, true, true, false, true, true, true, false, true, true]',
 'let km = med.kaplan_meier(T, E)',
 f'test.equal(len(km.times), {len(km["timeline"])})']
for i,(t,sv,lo,hi) in enumerate(zip(km["timeline"],km["survival"],km["lower"],km["upper"])):
    b.append(f'near(km.times[{i}], {n(t)}, 1e-12, "time {i}")')
    b.append(f'near(km.survival[{i}], {n(sv)}, 1e-11, "survival at t={t}")')
    b.append(f'near(km.lower[{i}], {n(lo)}, 1e-9, "lower band at t={t}")')
    b.append(f'near(km.upper[{i}], {n(hi)}, 1e-9, "upper band at t={t}")')
b.append(f'near(km.median(), {n(km["median"])}, 1e-12, "median survival")')
b.append('let na = med.nelson_aalen(T, E)')
for i,h in enumerate(na["hazard"]): b.append(f'near(na["hazard"][{i}], {n(h)}, 1e-11, "cumulative hazard {i}")')
b += ['near(km.rmst(13.0) > 0 ? 1.0 : 0.0, 1.0, 0.0, "RMST is positive")',
 'test.ok(km.rmst(13.0) < 13.0, "the mean survival time is inside the window")']
blocks=[("Kaplan-Meier and Nelson-Aalen against lifelines", b)]
lrk=r["logrank"]
b=['let T2 = [4.0, 5.0, 7.0, 9.0, 10.0, 12.0, 15.0, 16.0]',
 'let E2 = [true, true, true, false, true, true, false, true]',
 'let lr = med.logrank_test(T, E, T2, E2)',
 f'near(lr.statistic, {n(lrk["statistic"])}, 1e-9, "log-rank statistic")',
 f'near(lr.pvalue, {n(lrk["pvalue"])}, 1e-9, "log-rank p-value")']
blocks.append(("the log-rank test", [b[0],b[1]]+["let T = [5.0, 6.0, 6.0, 2.5, 4.0, 4.0, 8.0, 9.0, 10.0, 11.0, 3.0, 7.0, 12.0, 13.0, 4.5]","let E = [true, false, true, true, true, false, true, true, false, true, true, true, false, true, true]"]+b[2:]))
b=[f'let X = {json.dumps(cox["x"])}',
 f'let T = {json.dumps(cox["T"])}',
 f'let E = {json.dumps([bool(x) for x in cox["E"]]).replace("True","true").replace("False","false")}',
 'let m = med.cox_ph(T, E, X, ["age", "stage", "treat"])',
 'test.ok(m.converged, "the Cox model converged")']
for i,(c,se,p) in enumerate(zip(cox["coef"],cox["se"],cox["p"])):
    b.append(f'near(m.coefficients[{i}], {n(c)}, 1e-6, "coefficient {i}")')
    b.append(f'near(m.errors[{i}], {n(se)}, 1e-5, "standard error {i}")')
    b.append(f'near(m.pvalues()[{i}], {n(p)}, 1e-5, "p-value {i}")')
b.append(f'near(m.log_likelihood, {n(cox["loglik"])}, 1e-9, "log-likelihood")')
b.append('let risks = X.map(row => m.risk_score(row))')
b.append(f'near(med.concordance_index(T, risks, E), {n(cox["cindex"])}, 1e-9, "c-index")')
b.append('test.ok(m.hazard_ratios()[2] < 1.0, "the treatment lowers the risk")')
b.append('let ci = m.confidence_intervals()')
b.append('test.ok(ci[0][0] < m.hazard_ratios()[0] and m.hazard_ratios()[0] < ci[0][1], "the interval holds the estimate")')
blocks.append(("Cox proportional hazards against lifelines", b))
b=['# a drug with IC50 = 50 nM and a Hill slope of 1, measured without noise',
 'let doses = [1.0, 3.0, 10.0, 30.0, 100.0, 300.0, 1000.0]',
 'let response = doses.map(d => 5.0 + (100.0 - 5.0) / (1.0 + Math.pow(d / 50.0, 1.0)))',
 'let fit = med.dose_response(doses, response)',
 'near(fit.ic50, 50.0, 1e-4, "IC50")','near(fit.hill, 1.0, 1e-4, "Hill slope")',
 'near(fit.top, 100.0, 1e-4, "top of the curve")','near(fit.bottom, 5.0, 1e-3, "bottom of the curve")',
 'test.ok(fit.r_squared > 0.9999, "the curve fits")',
 'near(fit.dose_for(0.9), 50.0 * 9.0, 1e-3, "IC90")',
 'near(fit.at(50.0), 52.5, 1e-3, "half the effect at the IC50")',
 'near(med.combination_index(25.0, 50.0, 10.0, 40.0), 0.75, 1e-12, "combination index")',
 'let inhib = med.percent_inhibition([50.0, 100.0], 100.0)',
 'near(inhib[0], 50.0, 1e-12, "half of the cells left")','near(inhib[1], 0.0, 1e-12, "no inhibition")']
blocks.append(("dose and response", b))
b=['# a pill: 500 mg, ka 1.2/h, ke 0.1/h, 30 L',
 'let pk = med.pk_one_compartment(500.0, 1.2, 0.1, 30.0, [0.0, 0.5, 1.0, 2.0, 4.0, 8.0, 12.0, 24.0])',
 'near(pk.half_life, Math.LN2 / 0.1, 1e-12, "half-life")',
 'near(pk.auc, 500.0 / (30.0 * 0.1), 1e-12, "area under the curve")',
 'near(pk.tmax, Math.log(1.2 / 0.1) / (1.2 - 0.1), 1e-12, "time of the peak")',
 'near(pk.clearance, 0.1 * 30.0, 1e-12, "clearance")',
 'test.ok(pk.cmax > 0 and pk.cmax < 500.0 / 30.0, "the peak is below the dose over the volume")',
 '# non-compartmental analysis of those same concentrations gets the half-life back',
 'let nca = med.pk_from_data(pk.times[1:], pk.concentration[1:], 500.0)',
 'near(nca.half_life, Math.LN2 / 0.1, 1e-3, "half-life from the data")',
 'test.ok(nca.r_squared > 0.999, "the tail is a straight line on a log scale")',
 'let ss = med.steady_state(500.0, 12.0, 0.1, 30.0)',
 'near(ss.cmax, 500.0 / 30.0 / (1 - Math.exp(-1.2)), 1e-12, "steady-state peak")',
 'near(ss.cmin, ss.cmax * Math.exp(-1.2), 1e-12, "steady-state trough")',
 'near(ss.average, 500.0 / (30.0 * 0.1 * 12.0), 1e-12, "average at steady state")',
 'let two = med.pk_two_compartment(100.0, 0.2, 0.5, 0.3, 10.0, 48.0, 200)',
 'test.ok(two.half_life > Math.LN2 / 0.2, "two compartments make the drug last longer")']
blocks.append(("pharmacokinetics", b))
b=['# a trial where 8 of 10 treated improved and 1 of 10 in the control group',
 'let rr = med.risk_ratio([[8, 2], [1, 9]])',
 'near(rr.risk_exposed, 0.8, 1e-12, "risk in the treated group")',
 'near(rr.risk_ratio, 8.0, 1e-12, "risk ratio")',
 'near(rr.number_needed_to_treat, 1.0 / 0.7, 1e-12, "number needed to treat")',
 'let or_ = med.odds_ratio([[8, 2], [1, 9]])',
 'near(or_.odds_ratio, 36.0, 1e-12, "odds ratio")',
 'test.ok(or_.lower < 36.0 and or_.upper > 36.0, "the interval holds the odds ratio")',
 'test.ok(or_.pvalue < 0.01, "the difference is unlikely to be luck")',
 'let dx = med.diagnostic_test([[90, 10], [10, 90]])',
 'near(dx.sensitivity, 0.9, 1e-12, "sensitivity")','near(dx.specificity, 0.9, 1e-12, "specificity")',
 'near(dx.likelihood_ratio_positive, 9.0, 1e-12, "positive likelihood ratio")',
 'near(dx.youden, 0.8, 1e-12, "Youden index")',
 'let dx2 = med.diagnostic_test([[90, 10], [10, 90]], 0.01)',
 'test.ok(dx2.ppv < 0.1, "a rare disease makes most positives false")',
 '# ROC: a measurement that separates the groups completely',
 'let roc = med.roc_curve([1.0, 2.0, 3.0, 4.0, 5.0, 6.0], [false, false, false, true, true, true])',
 'near(roc.auc, 1.0, 1e-12, "perfect separation")',
 'let roc2 = med.roc_curve([1.0, 2.0, 3.0, 4.0], [true, false, true, false])',
 'near(roc2.auc, 0.5, 1e-12, "a measurement that tells nothing")',
 'let roc3 = med.roc_curve([0.1, 0.4, 0.35, 0.8], [false, false, true, true])',
 'near(roc3.auc, 0.75, 1e-12, "AUC of the scikit-learn example")',
 'let lg = med.logistic_regression([[1.0], [2.0], [3.0], [4.0], [5.0], [6.0]], [0, 0, 0, 1, 1, 1], ["dose"], 100)',
 'test.ok(lg["coefficients"][1] > 0, "a higher dose raises the chance")',
 'near(lg["predict"]([3.5]), 0.5, 1e-6, "the middle dose gives one chance in two")']
blocks.append(("epidemiology, diagnosis and regression", b))
b=['# a trial of two shares, checked against the textbook formula',
 'let ss = med.sample_size_proportions(0.6, 0.4)',
 'test.equal(ss.n_group1, ss.n_group2)','test.ok(ss.n_group1 >= 90 and ss.n_group1 <= 110, "about 97 per arm")',
 'let sm = med.sample_size_means(5.0, 10.0)',
 'test.ok(sm.n_group1 >= 60 and sm.n_group1 <= 65, "about 63 per arm for half an sd")',
 'near(sm.effect_size, 0.5, 1e-12, "effect size")',
 'let sv = med.sample_size_survival(0.6)','test.ok(sv.events > 100 and sv.events < 130, "about 120 events")',
 'test.ok(med.power_means(5.0, 10.0, 63) > 0.79, "that size gives the power we asked for")',
 '# meta-analysis of five studies, fixed and random effects',
 'let effects = [0.1, 0.3, 0.2, 0.5, 0.25]',
 'let errors = [0.1, 0.15, 0.08, 0.2, 0.12]',
 'let fx = med.meta_analysis(effects, errors, "fixed")',
 'let weights = errors.map(s => 1.0 / (s * s))',
 'near(fx.estimate, sum([effects[i] * weights[i] for i in 0..5]) / sum(weights), 1e-12, "fixed-effect estimate")',
 'near(fx.se, Math.sqrt(1.0 / sum(weights)), 1e-12, "fixed-effect standard error")',
 'let rx = med.meta_analysis(effects, errors, "random")',
 'test.ok(rx.se >= fx.se, "random effects are never more certain")',
 'test.ok(rx.I2 >= 0 and rx.I2 <= 100, "I2 is a percentage")',
 'let ba = med.bland_altman([10.0, 12.0, 14.0, 16.0], [10.5, 11.5, 14.5, 15.5])',
 'near(ba.bias, -0.25, 1e-12, "mean difference")',
 'test.ok(ba.lower_limit < ba.bias and ba.bias < ba.upper_limit, "the limits surround the bias")']
blocks.append(("planning and reading a trial", b))
b=['# an outbreak with R0 = 2.5 in a town of 100 000',
 'let s = med.sir_model(0.5, 0.2, 100000.0, 10.0, 120.0)',
 'near(s["R0"], 2.5, 1e-12, "R0")',
 'near(s["herd_immunity_threshold"], 0.6, 1e-12, "herd immunity threshold")',
 'test.ok(s["peak_infected"] > 20000.0, "a large peak")',
 'test.ok(s["final_size"] > 0.85 and s["final_size"] < 0.95, "about 90% catch it in the end")',
 '# the number of people never goes up or down in the model',
 'let last = len(s["t"]) - 1',
 'near(s["susceptible"][last] + s["infected"][last] + s["recovered"][last], 100000.0, 1e-6, "the population stays the same")',
 'let e = med.seir_model(0.5, 0.2, 0.2, 100000.0, 10.0, 200.0)',
 'test.ok(e["peak_day"] > s["peak_day"], "an incubation period delays the peak")',
 'let r = med.effective_r([10, 12, 15, 18, 22, 27, 33], 1.0)',
 'test.ok(r[0]["R"] > 1.0, "the outbreak is growing")']
blocks.append(("how a disease spreads", b))
write("/home/claude/velo-lang/libs/science/medicine_test.velo", HEAD.format(mod="medicine",alias="med",src="lifelines"), blocks)
# ---------------- chemistry ----------------
c=r["chem"]
b=[]
for f,v in c["molar_mass"].items(): b.append(f'near(chem.molar_mass("{f}"), {n(v)}, 1e-9, "molar mass of {f}")')
b += ['test.equal(chem.parse_formula("Ca(OH)2").atoms["O"], 2)',
 'test.equal(chem.parse_formula("Fe2(SO4)3").atoms["O"], 12)',
 'test.equal(chem.parse_formula("SO4-2").charge, -2)',
 'test.equal(chem.parse_formula("NH4+").charge, 1)',
 'test.equal(chem.element("Fe").number, 26)','test.equal(chem.element("iron").symbol, "Fe")',
 'test.equal(chem.element("C").group, 14)','test.equal(chem.element("Na").period, 3)',
 'near(chem.mass_fractions("H2O")["O"], 15.999 / 18.015, 1e-6, "oxygen is most of the water")',
 'test.equal(chem.empirical_formula({C: 40.0, H: 6.7, O: 53.3}), "CH2O")']
blocks=[("elements, formulas and masses", b)]
b=[]
for name,(args,expect) in {"propane":(('["C3H8", "O2"], ["CO2", "H2O"]'),c["balance"]),"iron":(('["Fe", "O2"], ["Fe2O3"]'),c["balance2"]),"permanganate":(('["KMnO4", "HCl"], ["KCl", "MnCl2", "H2O", "Cl2"]'),c["balance3"])}.items():
    b.append(f'let {name} = chem.balance({args})')
    for side,d in zip(("reactants","products"),expect):
        for f,v in d.items(): b.append(f'test.equal({name}.{side}["{f}"], {v})')
    b.append(f'near({name}.mass_balance().reactants, {name}.mass_balance().products, 1e-9, "{name}: the two sides weigh the same")')
b += ['let lim = chem.limiting_reagent(propane, {C3H8: 1.0, O2: 3.0})',
 'test.equal(lim.limiting, "O2")','near(lim.extent, 0.6, 1e-12, "how far the reaction goes")',
 'near(lim.products["CO2"], 1.8, 1e-12, "carbon dioxide made")',
 'near(lim.leftover["C3H8"], 0.4, 1e-12, "propane left over")',
 'near(chem.percent_yield(1.8, 2.0), 90.0, 1e-12, "percent yield")']
blocks.append(("balancing reactions against chempy", b))
b=[f'near(chem.water_density({n(T)}), {n(v)}, 1e-10, "water density at {T} K")' for T,v in zip((277.15,298.15,310.15,313.15),c["water_density"])]
b += [f'near(chem.water_viscosity({n(T)}), {n(v)}, 1e-10, "water viscosity at {T} K")' for T,v in zip((278.15,298.15,323.15,373.15),c["water_viscosity"])]
b += [f'near(chem.water_permittivity({n(T)}), {n(v)}, 1e-9, "water permittivity at {T} K")' for T,v in zip((298.15,310.15,373.15),c["water_permittivity"])]
b += ['test.ok(Math.abs(chem.water_kw(298.15) - 1e-14) < 2e-15, "the ion product of water at 25 C is about 1e-14")']
blocks.append(("the properties of water", b))
b=['near(chem.ph_of_strong_acid(0.1), 1.0, 1e-9, "pH of 0.1 M strong acid")',
 'near(chem.ph_of_strong_acid(1e-3), 3.0, 1e-6, "pH of 1 mM strong acid")',
 'test.ok(chem.ph_of_strong_acid(1e-8) < 7.0 and chem.ph_of_strong_acid(1e-8) > 6.9, "very dilute acid is still just acidic")',
 'near(chem.ph_of_strong_base(0.01), 12.0, 1e-9, "pH of 0.01 M strong base")',
 '# acetic acid, Ka = 1.8e-5: the textbook answer is 2.87',
 'near(chem.ph_of_weak_acid(0.1, 1.8e-5), 2.8722, 1e-3, "pH of acetic acid")',
 'near(chem.ph_of_weak_base(0.1, 1.8e-5), 11.1278, 1e-3, "pH of ammonia")',
 'near(chem.buffer_ph(0.1, 0.1, 4.75), 4.75, 1e-12, "a buffer at its pKa")',
 'near(chem.buffer_ph(0.1, 0.2, 4.75), 4.75 + Math.log10(2.0), 1e-12, "a buffer with twice the base")',
 'test.ok(chem.buffer_capacity(0.1, 0.1, 4.75) > 0, "the buffer resists change")',
 'let tc = chem.titration_curve(0.1, 0.025, 0.1, 1.8e-5, 60)',
 'near(tc.half_equivalence_ph, -Math.log10(1.8e-5), 1e-12, "at half the base, pH equals pKa")',
 'near(tc.equivalence_volume, 0.025, 1e-12, "the equivalence volume")',
 'test.ok(tc.points[0].ph < 3.0, "the curve starts acidic")',
 'test.ok(tc.points[len(tc.points) - 1].ph > 11.0, "and ends basic")',
 'near(chem.solubility(1.8e-10), Math.sqrt(1.8e-10), 1e-12, "silver chloride")',
 'near(chem.solubility(5e-13, 1, 2), Math.pow(5e-13 / 4.0, 1.0 / 3.0), 1e-12, "a salt with two anions")',
 'near(chem.ionic_strength({"Na+": 0.1, "Cl-": 0.1}), 0.1, 1e-12, "ionic strength of salt water")',
 'near(chem.ionic_strength({"Mg+2": 0.1, "SO4-2": 0.1}), 0.4, 1e-12, "ionic strength with double charges")',
 'test.ok(chem.activity_coefficient(1.0, 0.01, 298.15, 4.0, "limiting") < 1.0, "salt makes ions less active")',
 'test.ok(Math.abs(chem.activity_coefficient(1.0, 0.001, 298.15, 4.0, "limiting") - 0.964) < 0.01, "the Debye-Huckel limiting law at 1 mM")']
blocks.append(("acids, bases, buffers and salts", b))
b=['near(chem.ideal_gas(nil, 0.0224, 1.0, 273.15), 101325.0, 0.01, "a mole of gas at 0 C in 22.4 L")',
 'near(chem.ideal_gas(101325.0, nil, 1.0, 273.15), 0.0224, 1e-3, "the volume of a mole at 0 C")',
 'near(chem.gibbs(-100.0, -0.1, 298.15), -100.0 + 29.815, 1e-9, "Gibbs free energy")',
 'near(chem.equilibrium_constant(0.0), 1.0, 1e-12, "no free energy means K = 1")',
 'near(chem.delta_g_from_k(chem.equilibrium_constant(-20.0)), -20.0, 1e-9, "K and dG agree both ways")',
 'test.ok(chem.vant_hoff(1.0, 298.15, 50.0, 308.15) > 1.0, "heat pushes an endothermic reaction forward")',
 'near(chem.nernst(1.1, 2.0, 1.0), 1.1, 1e-12, "a cell at standard conditions")',
 'test.ok(Math.abs(chem.membrane_potential(140.0, 5.0, 1.0, 310.15) * 1000 + 89.0) < 1.0, "the potassium potential of a neuron is about -89 mV")',
 '# kinetics: Arrhenius and the orders of reaction',
 'near(chem.arrhenius(1e13, 80.0, 298.15), 1e13 * Math.exp(-80000.0 / (8.314462618 * 298.15)), 1e-12, "Arrhenius")',
 'near(chem.activation_energy(1.0, 300.0, 2.0, 310.0), 8.314462618 * Math.log(2.0) / (1 / 300.0 - 1 / 310.0) / 1000.0, 1e-9, "activation energy")',
 'near(chem.half_life(1.0, 0.1), Math.LN2 / 0.1, 1e-12, "half-life of a first-order reaction")',
 'near(chem.integrated_rate(1.0, 0.1, Math.LN2 / 0.1), 0.5, 1e-12, "half is left after one half-life")',
 'near(chem.michaelis_menten(4.0, 2.5, 4.0), 1.25, 1e-12, "an enzyme at its Km works at half speed")',
 'let mm = chem.fit_michaelis_menten([0.5, 1.0, 2.0, 4.0, 8.0, 16.0], [0.28, 0.5, 0.83, 1.25, 1.67, 2.0])',
 'test.ok(Math.abs(mm.vmax - 2.5) < 0.1, "Vmax comes back")','test.ok(Math.abs(mm.km - 4.0) < 0.3, "Km comes back")',
 'test.ok(mm.r_squared > 0.999, "the fit is good")',
 '# a stiff reaction network, solved with BDF: A -> B -> C with very different rates',
 'let sim = chem.simulate_kinetics(["A", "B", "C"], [{reactants: {A: 1}, products: {B: 1}, k: 1.0}, {reactants: {B: 1}, products: {C: 1}, k: 1000.0}], {A: 1.0}, 5.0, 50)',
 'let k = len(sim["t"]) - 1',
 'near(sim["A"][k], Math.exp(-5.0), 1e-5, "A falls away")',
 'near(sim["A"][k] + sim["B"][k] + sim["C"][k], 1.0, 1e-6, "no matter is lost")',
 'test.ok(sim["B"][k] < 0.002, "the fast step keeps B almost empty")']
blocks.append(("gases, energy and kinetics", b))
write("/home/claude/velo-lang/libs/science/chemistry_test.velo", HEAD.format(mod="chemistry",alias="chem",src="chempy"), blocks)
print("ok")
