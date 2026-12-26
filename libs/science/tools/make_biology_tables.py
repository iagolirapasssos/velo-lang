import json,sys
sys.path.insert(0,"/tmp/v8/sci/lib/python3.13/site-packages")
from Bio.Data import IUPACData, CodonTable
from Bio.SeqUtils import MeltingTemp as MT, ProtParamData
from Bio.SeqUtils.IsoelectricPoint import positive_pKs, negative_pKs, pKnterminal, pKcterminal
from Bio.Align import substitution_matrices
def m(d, q='"%s"', v=repr, ind="  "):
    return "{" + ", ".join(f'"{k}": {v(x)}' for k,x in d.items()) + "}"
def num(x): return repr(float(x))
out={}
out["dna_complement"]=m({a:b for a,b in zip("ACGTRYSWKMBDHVN","TGCAYRSWMKVHDBN")}, v=lambda s:'"%s"'%s)
out["rna_complement"]=m({a:b for a,b in zip("ACGURYSWKMBDHVN","UGCAYRSWMKVHDBN")}, v=lambda s:'"%s"'%s)
tabs=[]
for num_id in (1,2,3,4,5,11):
    t=CodonTable.unambiguous_dna_by_id[num_id]
    cod=", ".join(f'"{k}": "{v}"' for k,v in sorted(t.forward_table.items()))
    tabs.append(f'  "{num_id}": {{name: "{t.names[0]}", codons: {{{cod}}}, '
                f'stop: [{", ".join(chr(34)+c+chr(34) for c in sorted(t.stop_codons))}], '
                f'start: [{", ".join(chr(34)+c+chr(34) for c in sorted(t.start_codons))}]}}')
out["codon_tables"]=",\n".join(tabs)
nn=[]
for name in ("DNA_NN1","DNA_NN2","DNA_NN3","DNA_NN4","RNA_NN1","RNA_NN2","RNA_NN3","R_DNA_NN1","DNA_IMM1","DNA_TMM1","DNA_DE1","RNA_DE1"):
    t=getattr(MT,name); items=", ".join(f'"{k}": [{num(v[0])}, {num(v[1])}]' for k,v in t.items())
    nn.append(f'  "{name}": {{{items}}}')
out["nn_tables"]=",\n".join(nn)
out["dna_weights"]=m(IUPACData.unambiguous_dna_weights, v=num)
out["rna_weights"]=m(IUPACData.unambiguous_rna_weights, v=num)
out["protein_weights"]=m(IUPACData.protein_weights, v=num)
out["kd"]=m(ProtParamData.kd, v=num)
out["diwv"]=",\n".join(f'  "{k}": {m(v, v=num)}' for k,v in sorted(ProtParamData.DIWV.items()))
out["positive_pks"]=m(positive_pKs, v=num); out["negative_pks"]=m(negative_pKs, v=num)
out["pknterminal"]=m(pKnterminal, v=num); out["pkcterminal"]=m(pKcterminal, v=num)
B=substitution_matrices.load("BLOSUM62"); al=B.alphabet
out["blosum62"]=",\n".join('  "%s": {%s}'%(a, ", ".join(f'"{b}": {num(B[a,b])}' for b in al)) for a in al)
json.dump(out,open("bio_data.json","w"))
print({k:len(v) for k,v in out.items()})
