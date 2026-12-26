import numpy as np, json
from scipy import special as sp, stats as st, integrate as it, optimize as op, interpolate as ip, fft as ft, linalg as la
r={}
r["gamma"]=[[x,sp.gamma(x)] for x in (0.5,1,2.5,5,10,33.5,100,170,-0.5,-2.5,1e-9)]
r["gammaln"]=[[x,sp.gammaln(x)] for x in (0.5,1,2.5,13,50,1e4,1e9,-0.5,-40.3,1e-7)]
r["erf"]=[[x,sp.erf(x)] for x in (0,0.1,0.5,1,2,5,-1.5,0.999)]
r["erfc"]=[[x,sp.erfc(x)] for x in (0,0.5,1,3,8,10,25,-2)]
r["ndtr"]=[[x,sp.ndtr(x)] for x in (-6,-3,-1,0,1.96,3,8)]
r["ndtri"]=[[x,sp.ndtri(x)] for x in (1e-12,1e-5,0.025,0.1,0.5,0.9,0.975,1-1e-9)]
r["gammainc"]=[[a,x,sp.gammainc(a,x)] for a,x in ((0.5,0.3),(1,1),(2,0.5),(5,4),(30,25),(100,110),(0.1,0.01),(500,500),(3,20))]
r["gammaincc"]=[[a,x,sp.gammaincc(a,x)] for a,x in ((0.5,0.3),(1,1),(2,0.5),(5,4),(30,25),(100,110),(0.1,0.01),(500,500),(3,20),(2,40))]
r["betainc"]=[[a,b,x,sp.betainc(a,b,x)] for a,b,x in ((0.5,0.5,0.3),(2,3,0.4),(5,1,0.9),(1,5,0.1),(30,20,0.6),(0.1,0.2,0.5),(100,100,0.5),(2,3,0.95),(8,0.5,0.99))]
r["beta"]=[[a,b,sp.beta(a,b)] for a,b in ((1,1),(2,3),(0.5,0.5),(10,20),(200,3))]
f=lambda x: np.exp(-x**2)
r["quad"]=[["gauss",it.quad(f,0,1)[0]],["inf",it.quad(lambda x: np.exp(-x*x),-np.inf,np.inf)[0]],["semi",it.quad(lambda x: np.exp(-x)/ (1+x),0,np.inf)[0]],["osc",it.quad(lambda x: np.sin(10*x)/x,1e-9,5)[0]],["poly",it.quad(lambda x: x**3-2*x,0,3)[0]]]
r["brentq"]=[["cos",op.brentq(lambda x: np.cos(x)-x,0,2)],["cube",op.brentq(lambda x: x**3-2*x-5,1,3)],["exp",op.brentq(lambda x: np.exp(x)-10,0,5)]]
ros=lambda p:(1-p[0])**2+100*(p[1]-p[0]**2)**2
r["minimize"]=[["ros",list(op.minimize(ros,[-1.2,1],method="Nelder-Mead",options={"xatol":1e-8,"fatol":1e-10,"maxiter":5000}).x)],["quad3",list(op.minimize(lambda p: (p[0]-3)**2+(p[1]+1)**2+(p[2]-0.5)**2,[0,0,0],method="Nelder-Mead",options={"xatol":1e-9,"fatol":1e-12,"maxiter":5000}).x)]]
A=[[4.,1.,2.],[1.,3.,0.],[2.,0.,5.]]; b=[1.,2.,3.]
r["linalg"]={"solve":list(la.solve(A,b)),"det":la.det(A),"inv":[list(x) for x in la.inv(A)],"eigh_vals":list(la.eigh(np.array(A))[0]),"lstsq":list(la.lstsq(np.array([[1.,1],[1,2],[1,3],[1,4]]),np.array([6.,5,7,10]))[0])}
def lotka(t,y): return [1.5*y[0]-y[0]*y[1], -3*y[1]+y[0]*y[1]]
s=it.solve_ivp(lotka,[0,15],[10,5],method="RK45",rtol=1e-8,atol=1e-10,t_eval=[0,5,10,15])
r["rk45"]=[list(c) for c in s.y.T]
def stiff(t,y): return [-0.04*y[0]+1e4*y[1]*y[2], 0.04*y[0]-1e4*y[1]*y[2]-3e7*y[1]**2, 3e7*y[1]**2]
s2=it.solve_ivp(stiff,[0,40],[1,0,0],method="BDF",rtol=1e-8,atol=1e-10,t_eval=[0.1,1,10,40])
r["bdf"]=[list(c) for c in s2.y.T]
def mm(x,vmax,km): return vmax*x/(km+x)
xs=np.array([0.5,1,2,4,8,16,32]); ys=mm(xs,2.5,4.0)+np.array([0.02,-0.03,0.05,-0.01,0.04,-0.02,0.01])
po,pc=op.curve_fit(mm,xs,ys,p0=[1,1]); r["curve_fit"]={"params":list(po),"errors":list(np.sqrt(np.diag(pc)))}
cs=ip.CubicSpline([0,1,2,3,4],[0,0.8,0.9,0.1,-0.8]); csn=ip.CubicSpline([0,1,2,3,4],[0,0.8,0.9,0.1,-0.8],bc_type="natural")
r["spline"]={"notaknot":[float(cs(x)) for x in (0.5,1.5,2.5,3.5,2.0)],"natural":[float(csn(x)) for x in (0.5,1.5,2.5,3.5)],"three":[float(ip.CubicSpline([0,1,3],[1,2,0])(x)) for x in (0.5,2)]}
x8=[1,2,3,4,4,2,1,0]; F=ft.fft(x8); r["fft8"]=[[z.real,z.imag] for z in F]
x5=[1.,2,0,-1,3]; F5=ft.fft(x5); r["fft5"]=[[z.real,z.imag] for z in F5]
r["fftfreq"]=[list(ft.fftfreq(8,0.1)),list(ft.fftfreq(7))]
d={"norm":st.norm(2,3),"t":st.t(7),"chi2":st.chi2(4),"f":st.f(3,12),"gamma":st.gamma(2.5,scale=2),"expon":st.expon(scale=3),"beta":st.beta(2,5),"binom":st.binom(20,0.3),"poisson":st.poisson(4.5)}
pts={"norm":[-1,0,2,5,11],"t":[-3,-1,0,1.5,3.5],"chi2":[0.5,2,4,9.49,20],"f":[0.1,1,3.49,10],"gamma":[0.5,2,5,15],"expon":[0.1,1,3,10],"beta":[0.05,0.2,0.5,0.9],"binom":[0,2,6,10,20],"poisson":[0,2,4,9,15]}
r["dist"]={k:{"pdf":[float(v.pmf(x)) if k in("binom","poisson") else float(v.pdf(x)) for x in pts[k]],"cdf":[float(v.cdf(x)) for x in pts[k]],"sf":[float(v.sf(x)) for x in pts[k]],"ppf":[float(v.ppf(q)) for q in (1e-8,0.025,0.5,0.975,1-1e-8)],"mean":float(v.mean()),"std":float(v.std()),"x":pts[k]} for k,v in d.items()}
a=[5.1,4.9,6.2,5.7,5.5,5.3,6.0,5.8]; bb=[6.5,6.1,7.2,6.8,6.4,7.0,6.9,6.6]
r["tests"]={"ttest_ind":list(st.ttest_ind(a,bb)[:2]),"welch":list(st.ttest_ind(a,bb,equal_var=False)[:2]),"ttest_1samp":list(st.ttest_1samp(a,5.0)[:2]),"ttest_rel":list(st.ttest_rel(a,bb)[:2]),
 "f_oneway":list(st.f_oneway(a,bb,[7.1,7.3,6.9,7.5,7.2,7.0,7.4,7.6])[:2]),"mannwhitneyu":list(st.mannwhitneyu(a,bb,alternative="two-sided")[:2]),
 "mwu_big":list(st.mannwhitneyu(list(np.arange(20)*1.0),list(np.arange(20)*1.0+3),alternative="two-sided")[:2]),
 "mwu_ties":list(st.mannwhitneyu([1,2,2,3,3,3],[2,3,3,4,5,5],alternative="two-sided")[:2]),
 "kruskal":list(st.kruskal(a,bb,[7.1,7.3,6.9,7.5,7.2,7.0,7.4,7.6])[:2]),
 "chi2_contingency":[st.chi2_contingency([[10,20],[30,25]])[0],st.chi2_contingency([[10,20],[30,25]])[1],st.chi2_contingency([[10,20,30],[30,25,15],[5,10,20]])[0],st.chi2_contingency([[10,20,30],[30,25,15],[5,10,20]])[1]],
 "fisher":[list(st.fisher_exact([[8,2],[1,9]])),list(st.fisher_exact([[3,1],[1,3]])),list(st.fisher_exact([[100,50],[60,80]]))],
 "linregress":list(st.linregress([1,2,3,4,5,6],[2.1,3.9,6.2,7.8,10.1,12.2]))[:5],
 "pearsonr":list(st.pearsonr([1,2,3,4,5,6],[2.1,3.9,6.2,7.8,10.1,12.2])),
 "spearmanr":list(st.spearmanr([1,2,3,4,5,6],[2.1,3.9,6.2,9.8,10.1,12.2])),
 "rankdata":list(st.rankdata([3,1,4,1,5,9,2,6,5]))}
json.dump(r,open("ref.json","w"),indent=1)
print(len(json.dumps(r)),"bytes of reference values")
