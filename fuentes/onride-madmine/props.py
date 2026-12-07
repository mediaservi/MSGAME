# MADMINE · atrezo colocado sobre la roca de verdad (con el campo de distancias): gemas, cristales gigantes, setas, estalactitas, faroles, marcos de mina
import json, numpy as np
from scipy import ndimage as ndi
R=json.load(open('/home/user/madmine/ruta.json')); G=json.load(open('/home/user/madmine/campo.json')); EX=json.load(open('/home/user/madmine/extra.json'))
f=np.load('/home/user/madmine/campo.npy'); LO=np.array(G['LO']); RES=G['RES']
P=np.array(R['P']); U=np.array(R['U']); F=np.array(R['F']); Z=np.array(R['zona']); L=np.cross(F,U); L/=np.linalg.norm(L,axis=1)[:,None]
C=P+U*1.9; CC=np.array(R['hall']['c']); CR=np.array(R['hall']['r']); MAR=R['mar']
EV={e['t']:e for e in R['ev']}; paso=R['paso']
rng=np.random.default_rng(21)
def campo(p): p=np.atleast_2d(p); return ndi.map_coordinates(f,((p-LO)/RES).T,order=1,mode='nearest')
def grad(p):
    e=RES; g=np.stack([campo(p+np.array([e,0,0]))-campo(p-np.array([e,0,0])),campo(p+np.array([0,e,0]))-campo(p-np.array([0,e,0])),campo(p+np.array([0,0,e]))-campo(p-np.array([0,0,e]))],-1)
    return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-6)       # apunta hacia el aire
def pared(o,d,maxd=40):
    t=0.
    while t<maxd:
        v=campo(o+d*t)[0]
        if v<0: return o+d*max(0,t-.25)
        t+=max(.15,v*.7)
    return None
from scipy.spatial import cKDTree
import trimesh
MESH=trimesh.load('/home/user/madmine/mina_raw.glb',force='mesh'); MK=cKDTree(MESH.vertices)
def en_malla(p,tol=.9): return MK.query(p)[0]<tol
KT=cKDTree(C)
def lejos(p,m): return KT.query(p)[0]>m
r3=lambda a: [round(float(x),3) for x in a]
# ── gemas en las paredes de la mina (más en el tramo «gemas»)
gemas=[]
for i in range(0,len(P),2):
    if Z[i]!=1: continue
    s=i*paso; den=.9 if EV['gemas']['a']<s<EV['gemas']['b'] else .12
    if rng.random()>den*1.6: continue
    th=rng.uniform(-1.9,1.9); d=U[i]*np.cos(th)+L[i]*np.sin(th)
    w=pared(C[i],d,12)
    if w is None or not en_malla(w): continue
    n=grad(w)[0]; col=int(rng.integers(0,4)); k=int(rng.integers(2,6))
    for j in range(k):
        ax=n+rng.normal(0,.45,3); ax/=np.linalg.norm(ax); base=w-n*.15+rng.normal(0,.18,3)
        lon=rng.uniform(.3,1.0)*(2.2 if den>.5 else 1.); rad=lon*rng.uniform(.12,.2)
        tip=base+ax*lon
        if np.linalg.norm(tip-C[i])<2.3: continue          # nunca delante de la cara
        gemas.append(r3(base)+r3(ax)+[round(lon,2),round(rad,3),col])
# ── faroles de mina (zona 1) cada ~15 m, en la pared a media altura
faroles=[]
for i in range(20,len(P),30):
    if Z[i] not in (1,2): continue
    lado=1 if (i//30)%2 else -1; d=U[i]*np.cos(1.15)+L[i]*np.sin(1.15)*lado
    w=pared(C[i],d,9)
    if w is None or not en_malla(w): continue
    n=grad(w)[0]; faroles.append(r3(w+n*.35)+r3(n))
# ── marcos de madera en las galerías cada 4,5 m (los del derrumbe caen)
marcos=[]
for i in range(0,len(P),9):
    if Z[i]!=1: continue
    s=i*paso
    if EV['salto']['a']-2<s<EV['salto']['b']+2: continue
    marcos.append([i, 1 if EV['derrumbe']['a']<s<EV['derrumbe']['b'] else 0])
# ── caverna: cristales gigantes, setas gigantes, estalactitas
cris=[]; setas=[]; esta=[]
tries=0
while (len(cris)<70 or len(setas)<28 or len(esta)<110) and tries<40000:
    tries+=1
    d=rng.normal(0,1,3); d/=np.linalg.norm(d)
    o=CC+rng.normal(0,1,3)*CR*.25
    w=pared(o,d,120)
    if w is None or not en_malla(w,1.4): continue
    if np.sum(((w-CC)/CR)**2)>1.6: continue
    n=grad(w)[0]
    if w[1]<MAR-1: continue
    if not lejos(w,5.5): continue
    if n[1]<-.6 and len(esta)<110:                    # techo → estalactita
        esta.append(r3(w-n*.2)+[round(rng.uniform(1.5,7),2),round(rng.uniform(.4,1.4),2)]); continue
    if n[1]>.6 and w[1]>MAR+.6 and len(setas)<28 and lejos(w,7):
        setas.append(r3(w)+[round(rng.uniform(3,11),2),round(rng.uniform(.6,1.0),2),int(rng.integers(0,3))]); continue
    if len(cris)<70 and lejos(w,8) and n[1]>-.15:
        ax=n+np.array([0,.7,0])+rng.normal(0,.2,3); ax/=np.linalg.norm(ax)
        lon=rng.uniform(4,16); cris.append(r3(w-n*.6)+r3(ax)+[round(lon,2),round(lon*rng.uniform(.1,.16),2),int(rng.integers(0,4))])
# cristales que salen del mar
for k in range(14):
    x,z=CC[0]+rng.uniform(-.8,.8)*CR[0],CC[2]+rng.uniform(-.8,.8)*CR[2]
    p=np.array([x,MAR-3,z])
    if campo(p)[0]<0 or not lejos(p,9): continue
    ax=np.array([rng.normal(0,.25),1,rng.normal(0,.25)]); ax/=np.linalg.norm(ax); lon=rng.uniform(8,22)
    cris.append(r3(p)+r3(ax)+[round(lon,2),round(lon*.12,2),int(rng.integers(0,4))])
print('gemas',len(gemas),'faroles',len(faroles),'marcos',len(marcos),'cristales',len(cris),'setas',len(setas),'estalactitas',len(esta),'intentos',tries)
EX.update(gemas=gemas,faroles=faroles,marcos=marcos,cristales=cris,setas=setas,estalactitas=esta)
json.dump(EX,open('/home/user/madmine/props.json','w'),separators=(',',':'))
