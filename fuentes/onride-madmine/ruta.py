# MADMINE · recorrido: cañón del Oeste → mina de gemas con derrumbe → pozo en espiral → mundo subterráneo con mar, cristales y setas
import json, math, sys
import numpy as np
sys.path.insert(0,'/home/user/volcan')
CTRL = [(0,1,0),(0,1,-22),(2,4,-40),(4,13,-60),(5,18,-76),(7,9,-92),(14,2.5,-106),(30,2,-120),(44,6,-142),(40,5,-164),(20,2.5,-180),(2,3,-196),
        (-12,1,-215),(-16,-2,-240),(-6,-4,-262),(14,-6,-276),(26,-8,-298),(18,-10,-320),(0,-12,-330),(-16,-14,-328),
        (-30,-18,-310),(-44,-25,-318),(-36,-32,-336),(-20,-38,-324),(-28,-45,-306),(-44,-51,-314),
        (-54,-58,-298),(-72,-62,-282),(-92,-64,-260),(-100,-66,-232),(-88,-68,-206),(-62,-70,-194),(-36,-68,-206),(-24,-66,-232),(-30,-64,-258),(-42,-64,-272)]
CAV = dict(c=(-62,-60,-245), r=(62,30,64))      # mundo subterráneo (elipsoide)
MAR_Y = -76.0
MESA_Z = -190.0                                  # frente del cerro donde entra la mina
from ruta import catmull
def zona(p):
    c=np.array(CAV['c']); r=np.array(CAV['r'])
    if np.sum(((p-c)/r)**2)<1: return 3
    if p[2]>MESA_Z-4 and p[1]>-1: return 0
    if p[1]<-15: return 2
    return 1
def build():
    D=catmull(CTRL); seg=np.linalg.norm(np.diff(D,axis=0),axis=1); s=np.concatenate([[0],np.cumsum(seg)]); L=s[-1]
    S=np.arange(0,L,0.5); P=np.stack([np.interp(S,s,D[:,k]) for k in range(3)],1)
    F=np.gradient(P,axis=0); F/=np.linalg.norm(F,axis=1)[:,None]
    up0=np.array([0,1.,0]); side=np.cross(F,up0); side/=np.linalg.norm(side,axis=1)[:,None]
    dF=np.gradient(F,axis=0)/0.5; k=np.einsum('ij,ij->i',dF,side)
    Z=np.array([zona(p) for p in P])
    ev=eventos(S,L,Z); V=velocidad(S,P,ev,Z)
    ban=np.clip(np.arctan(V**2*k/9.81)*.6,-.7,.7); ban=np.convolve(ban,np.ones(31)/31,mode='same')
    U=[]
    for i in range(len(S)):
        f=F[i]; u=up0-f*np.dot(up0,f); u/=np.linalg.norm(u); a=-ban[i]
        u=u*math.cos(a)+np.cross(f,u)*math.sin(a)+f*np.dot(f,u)*(1-math.cos(a)); U.append(u)
    U=np.array(U)
    return dict(L=float(L),paso=0.5,P=np.round(P,3).tolist(),F=np.round(F,4).tolist(),U=np.round(U,4).tolist(),V=np.round(V,3).tolist(),
                sala=(Z==3).astype(int).tolist(),zona=Z.tolist(),ev=ev,hall=CAV,mar=MAR_Y,mesa=MESA_Z)
def s_de(S,P,pt):
    return float(S[np.argmin(np.linalg.norm(P-np.array(pt),axis=1))])
def eventos(S,L,Z):
    i_mina=np.argmax(Z>=1); s_mina=S[i_mina]
    i_pozo=np.argmax(Z==2); s_pozo=S[i_pozo]
    i_cav=np.argmax(Z==3); s_cav=S[i_cav]
    ev=[dict(t='cadena',a=20.0,b=S[np.argmax(np.array([0]+[1]*0))] if False else 0,h=0)]
    return [dict(t='cadena',a=22.0,b=78.0),
            dict(t='portal',a=float(s_mina),b=float(s_mina)+4),
            dict(t='gemas',a=float(s_mina)+20,b=float(s_mina)+80),
            dict(t='derrumbe',a=float(s_mina)+95,b=float(s_pozo)-14),
            dict(t='salto',a=float(s_pozo)-14,b=float(s_pozo)+2,h=2.6),
            dict(t='botes',a=float(s_pozo)+2,b=float(s_pozo)+12,h=.4),
            dict(t='pozo',a=float(s_pozo),b=float(s_cav)),
            dict(t='caverna',a=float(s_cav),b=float(L)),
            dict(t='freno',a=float(L)-26,b=float(L))]
def velocidad(S,P,ev,Z):
    y=P[:,1]; V=np.zeros_like(S); ytop=18.5
    E={e['t']:e for e in ev}
    for i,s in enumerate(S):
        if s<22: v=1.2+s*.1
        elif s<=E['cadena']['b']: v=3.2
        else: v=min(16.5, max(5.5, math.sqrt(max(0,2*9.81*(ytop-y[i])))*.55+3))
        if E['gemas']['a']<s<E['gemas']['b']: v=min(v,8.5)
        if E['derrumbe']['a']<s<E['salto']['b']: v=max(v,14.5)
        if Z[i]==3: v=min(v,8.0)
        V[i]=v
    e=E['freno']; m=(S>=e['a']); V[m]=np.minimum(V[m], 2.5+(e['b']-S[m])/(e['b']-e['a'])*8)
    return np.convolve(np.pad(V,20,mode='edge'),np.ones(41)/41,mode='valid')
if __name__=='__main__':
    R=build(); json.dump(R,open('/home/user/madmine/ruta.json','w'),separators=(',',':'))
    V=np.array(R['V']); t=np.cumsum(.5/V)
    print('L',round(R['L']),'m · duración',round(t[-1]),'s · vmax',V.max().round(1))
    S=np.arange(len(V))*.5
    for e in R['ev']: print(e['t'],round(e['a']),round(e['b']),'t=',round(float(np.interp(e['a'],S,t)),1))
    Z=np.array(R['zona']); print('zonas',[int((Z==k).sum()*.5) for k in range(4)],'m')
    P=np.array(R['P']); print(P.min(0).round(),P.max(0).round())
