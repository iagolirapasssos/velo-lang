import json, numpy as np
from scipy import constants as C, integrate
out={}
out["const"]={k: getattr(C,k) for k in ["hbar","sigma","mu_0","m_e","m_p","eV","h","c","k","G","e","epsilon_0","N_A","R","g"]}
out["hydrogen"]=[-13.605693122994*1/n**2 for n in (1,2,3,4)]
out["rydberg_nm"]=[1e9*C.h*C.c/((13.605693122994*(1/n1**2-1/n2**2))*C.e) for n1,n2 in ((1,2),(2,3),(1,3))]
out["box"]=[n**2*C.h**2/(8*C.m_e*(1e-9)**2)/C.e for n in (1,2,3)]
out["debroglie"]=[C.h/(C.m_e*v) for v in (1e6,1e7)]
T=5778.0
out["wien"]=C.Wien/T
f=lambda lam: 2*C.h*C.c**2/lam**5/(np.expm1(C.h*C.c/(lam*C.k*T)))
out["planck_at_peak"]=f(C.Wien/T)
out["planck_integral"]=integrate.quad(f,1e-9,1e-4,limit=200)[0]*np.pi
out["sb_power"]=C.sigma*T**4
m,V0,E,L=C.m_e,2.0*C.e,1.0*C.e,1e-9
k=np.sqrt(2*m*(V0-E))/C.hbar
out["tunnel"]=1.0/(1+(V0**2*np.sinh(k*L)**2)/(4*E*(V0-E)))
N=400; L2=1e-9; x=np.linspace(0,L2,N+2)[1:-1]; dx=x[1]-x[0]
main=np.full(N, C.hbar**2/(m*dx**2)); off=np.full(N-1,-C.hbar**2/(2*m*dx**2))
from scipy.linalg import eigh_tridiagonal
w,_=eigh_tridiagonal(main,off)
out["box_numeric"]=[float(v/C.e) for v in w[:3]]
out["N_box"]=N
mu=C.G*1.98892e30
out["vis_viva"]=float(np.sqrt(mu*(2/1.496e11-1/1.496e11)))
out["period_earth"]=float(2*np.pi*np.sqrt(1.496e11**3/mu))
muE=C.G*5.9722e24
out["hohmann"]=[float(np.sqrt(muE/6.671e6)*(np.sqrt(2*4.2164e7/(6.671e6+4.2164e7))-1)),
                float(np.sqrt(muE/4.2164e7)*(1-np.sqrt(2*6.671e6/(6.671e6+4.2164e7))))]
out["gamma"]=[float(1/np.sqrt(1-b**2)) for b in (0.5,0.9,0.99)]
out["vel_add"]=float((0.5+0.5)/(1+0.25))
out["schwarzschild"]=float(2*C.G*1.98892e30/C.c**2)
out["maxwell_mean"]=float(np.sqrt(8*C.k*300/(np.pi*C.m_p*28)))
out["maxwell_f"]=float(4*np.pi*(C.m_p*28/(2*np.pi*C.k*300))**1.5*400**2*np.exp(-C.m_p*28*400**2/(2*C.k*300)))
out["maxwell_mass"]=float(C.m_p*28)
json.dump(out,open("ref3.json","w"),indent=0)
