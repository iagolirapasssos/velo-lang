import re,sys,json
from scipy import constants as K
import inspect, scipy.integrate._quad_vec as Q, scipy.special as sp
src="".join(open(f"/tmp/v8/src/xsf/include/xsf/cephes/{f}.h").read() for f in("gamma","ndtr","ndtri","lanczos"))
def arr(n):
    m=re.search(r"\b"+n+r"\[[0-9]*\]\s*=\s*\{(.*?)\};",src,re.S); b=re.sub(r"/\*.*?\*/","",m[1],flags=re.S)
    return [x.strip() for x in b.split(",") if x.strip()]
def wrap(v):
    v=[repr(float(x)) if not isinstance(x,str) else x for x in v]; v=[x if re.search(r"[.eE]",x) else x+".0" for x in v]
    v=[repr(float(x)) for x in v]; out=[];ln=""
    for x in v:
        if len(ln)+len(x)>110: out.append(ln); ln=""
        ln+=x+", "
    out.append(ln); s="[" + "\n  ".join(o.rstrip() for o in out); return s.rstrip(",")+"]"
gk={}
for v in "xwv":
    s=inspect.getsource(Q._quadrature_gk21); m=re.search(r"\n    "+v+r" = \((.*?)\)\n",s,re.S); gk["gk21_"+v]=[float(x) for x in re.sub(r"#.*","",m[1]).replace("\n"," ").split(",") if x.strip()]
names=[x for x in ["speed of light in vacuum","Planck constant","reduced Planck constant","Newtonian constant of gravitation","elementary charge","Boltzmann constant","Avogadro constant","molar gas constant","Faraday constant","electron mass","proton mass","neutron mass","atomic mass constant","Stefan-Boltzmann constant","vacuum electric permittivity","vacuum mag. permeability","fine-structure constant","Rydberg constant","Bohr radius","Bohr magneton","nuclear magneton","Hartree energy","electron volt","Wien wavelength displacement law constant","Wien frequency displacement law constant","magn. flux quantum","von Klitzing constant","Josephson constant","electron g factor","muon mass","alpha particle mass","deuteron mass","proton charge radius","classical electron radius","Compton wavelength","Thomson cross section"] if x in K.physical_constants]
def num(x): return repr(float(x))
def rep(m):
    n=m[1]
    if n=="codata": return ",\n".join(f'  "{k}": [{num(K.physical_constants[k][0])}, "{K.physical_constants[k][1]}", {num(K.physical_constants[k][2])}]' for k in names)
    if n.startswith("K:"): return num(K.physical_constants[n[2:]][0])
    return wrap(gk[n] if n in gk else arr(n))
s=re.sub(r"\{\{([^}\n]+)\}\}",rep,open("scipy.tpl").read()); open("/home/claude/velo-lang/libs/science/velloscience.velo","w").write(s)
