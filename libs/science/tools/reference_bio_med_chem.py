import json, numpy as np
from Bio.Seq import Seq
from Bio.SeqUtils import MeltingTemp as MT, molecular_weight, gc_fraction
from Bio.SeqUtils.ProtParam import ProteinAnalysis
from Bio.Align import PairwiseAligner, substitution_matrices
from lifelines import KaplanMeierFitter, NelsonAalenFitter, CoxPHFitter
from lifelines.statistics import logrank_test
from lifelines.utils import concordance_index
import pandas as pd
from chempy import Substance, balance_stoichiometry
from chempy.properties.water_density_tanaka_2001 import water_density
from chempy.properties.water_viscosity_korson_1969 import water_viscosity
from chempy.properties.water_permittivity_bradley_pitzer_1979 import water_permittivity
r={}
dna="ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG"
prot="MAIVMGR*KGAR*"
r["seq"]={"rc":str(Seq(dna).reverse_complement()),"transcribe":str(Seq(dna).transcribe()),
 "translate":str(Seq(dna).translate()),"translate_stop":str(Seq(dna).translate(to_stop=True)),
 "gc":gc_fraction(dna),"table2":str(Seq(dna).translate(table=2)),"table11":str(Seq(dna).translate(table=11)),
 "mw_dna":molecular_weight(dna,"DNA"),"mw_dna_ds":molecular_weight(dna,"DNA",double_stranded=True),
 "mw_rna":molecular_weight(str(Seq(dna).transcribe()),"RNA"),
 "mw_prot":molecular_weight("MAIVMGRKGAR","protein")}
primers=["GTAAAACGACGGCCAGT","ATGGCCATTGTAATGGGCCGC","CGCGCGCGCGCG","TTTTTTTTTTAAAAAAAAAA"]
r["tm"]={p:{"nn3":MT.Tm_NN(p),"nn4":MT.Tm_NN(p,nn_table=MT.DNA_NN4),
  "salty":MT.Tm_NN(p,Na=100,Mg=2,dnac1=200,dnac2=200),
  "sc1":MT.salt_correction(Na=50,seq=p,method=1),"sc5":MT.salt_correction(Na=50,seq=p,method=5),
  "sc7":MT.salt_correction(Na=50,Mg=2,dNTPs=0.2,seq=p,method=7)} for p in primers}
pa=ProteinAnalysis("MAIVMGRWKGARDDEECCHHKK")
r["protein"]={"mw":pa.molecular_weight(),"pi":pa.isoelectric_point(),"gravy":pa.gravy(),
 "aromaticity":pa.aromaticity(),"instability":pa.instability_index(),
 "charge7":pa.charge_at_pH(7.0),"charge5":pa.charge_at_pH(5.0),
 "eps":list(pa.molar_extinction_coefficient()),"ss":list(pa.secondary_structure_fraction()),
 "counts":{k:v for k,v in pa.count_amino_acids().items() if v}}
al=PairwiseAligner(); al.substitution_matrix=substitution_matrices.load("BLOSUM62"); al.open_gap_score=-10; al.extend_gap_score=-0.5; al.mode="global"
r["align_global"]=al.score("KEVLAR","KNIEVIL")
al.mode="local"; r["align_local"]=al.score("KEVLAR","KNIEVIL")
a2=PairwiseAligner(match_score=1,mismatch_score=-1,open_gap_score=-2,extend_gap_score=-0.5,mode="global")
r["align_dna"]=a2.score("ACGTACGTAC","ACGTTACGTC")
a2.mode="local"; r["align_dna_local"]=a2.score("ACGTACGTAC","ACGTTACGTC")
T=[5,6,6,2.5,4,4,8,9,10,11,3,7,12,13,4.5]
E=[1,0,1,1,1,0,1,1,0,1,1,1,0,1,1]
km=KaplanMeierFitter().fit(T,E)
r["km"]={"timeline":list(km.timeline),"survival":[float(x) for x in km.survival_function_["KM_estimate"]],
 "lower":[float(x) for x in km.confidence_interval_["KM_estimate_lower_0.95"]],
 "upper":[float(x) for x in km.confidence_interval_["KM_estimate_upper_0.95"]],
 "median":float(km.median_survival_time_)}
na=NelsonAalenFitter().fit(T,E)
r["na"]={"hazard":[float(x) for x in na.cumulative_hazard_["NA_estimate"]]}
T2=[4,5,7,9,10,12,15,16]; E2=[1,1,1,0,1,1,0,1]
lr=logrank_test(T,T2,E,E2)
r["logrank"]={"statistic":float(lr.test_statistic),"pvalue":float(lr.p_value)}
rng=np.random.default_rng(7); n=60
age=rng.normal(60,10,n); stage=rng.integers(1,4,n).astype(float); treat=rng.integers(0,2,n).astype(float)
risk=0.04*(age-60)+0.5*stage-0.6*treat
dur=rng.exponential(np.exp(-risk)*10); ev=(rng.random(n)<0.75).astype(int)
df=pd.DataFrame({"age":age,"stage":stage,"treat":treat,"T":dur,"E":ev})
cph=CoxPHFitter().fit(df,"T","E")
r["cox"]={"x":[list(map(float,row)) for row in df[["age","stage","treat"]].values],
 "T":list(map(float,dur)),"E":[int(x) for x in ev],
 "coef":[float(x) for x in cph.params_],"se":[float(x) for x in cph.standard_errors_],
 "p":[float(x) for x in cph.summary["p"]],"loglik":float(cph.log_likelihood_),
 "cindex":float(cph.concordance_index_)}
pred=np.exp(df[["age","stage","treat"]].values@cph.params_.values)
r["cindex_direct"]=float(concordance_index(dur,-pred,ev))
r["chem"]={"molar_mass":{f:Substance.from_formula(f).mass for f in ("H2O","C6H12O6","Ca(OH)2","CuSO4","KMnO4","C2H5OH","Fe2(SO4)3","NH4+","SO4-2","CH3COOH")},
 "balance":[{k:int(v) for k,v in d.items()} for d in balance_stoichiometry({"C3H8","O2"},{"CO2","H2O"})],
 "balance2":[{k:int(v) for k,v in d.items()} for d in balance_stoichiometry({"Fe","O2"},{"Fe2O3"})],
 "balance3":[{k:int(v) for k,v in d.items()} for d in balance_stoichiometry({"KMnO4","HCl"},{"KCl","MnCl2","H2O","Cl2"})],
 "water_density":[water_density(T) for T in (273.15+4,298.15,310.15,273.15+40)],
 "water_viscosity":[water_viscosity(T) for T in (278.15,298.15,323.15,373.15)],
 "water_permittivity":[water_permittivity(T,1.0) for T in (298.15,310.15,373.15)]}
json.dump(r,open("ref2.json","w"),indent=1); print(len(json.dumps(r)),"bytes")
