# VOLCÁN · recorrido: puntos de control → muestras cada 0,5 m con marco (adelante, arriba) y eventos de la coreografía
import json, math
import numpy as np
CTRL = [(0,0,0),(0,0,-26),(3,-1,-50),(14,-3,-74),(34,-5,-92),(56,-8,-108),(64,-12,-134),(52,-16,-160),(26,-19,-170),(2,-20,-156),(-8,-21,-130),(-10,-24,-104),
        (-24,-30,-84),(-50,-34,-80),(-74,-38,-96),(-84,-42,-124),(-72,-47,-150),(-48,-52,-160),(-30,-58,-182),(-36,-64,-210),(-60,-66,-222),(-84,-66,-212),(-92,-66,-190)]
HALL = dict(c=(26,-24,-128), r=(58,30,52))    # gran caverna: elipsoide (rx, ry, rz)
def catmull(P, n_per=60):
    P=[np.array(p,float) for p in P]; P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; out=[]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1],P[i],P[i+1],P[i+2]
        t0=0; t1=t0+np.linalg.norm(p1-p0)**.5; t2=t1+np.linalg.norm(p2-p1)**.5; t3=t2+np.linalg.norm(p3-p2)**.5
        for k in range(n_per):
            t=t1+(t2-t1)*k/n_per
            A1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1; A2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2; A3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
            B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2; B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3
            out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    out.append(P[-2]); return np.array(out)
def en_sala(p):
    c=np.array(HALL['c']); r=np.array(HALL['r']); return float(np.sum(((p-c)/r)**2))
def build():
    D=catmull(CTRL); seg=np.linalg.norm(np.diff(D,axis=0),axis=1); s=np.concatenate([[0],np.cumsum(seg)]); L=s[-1]
    S=np.arange(0,L,0.5); P=np.stack([np.interp(S,s,D[:,k]) for k in range(3)],1)
    F=np.gradient(P,axis=0); F/=np.linalg.norm(F,axis=1)[:,None]
    # peralte suave según la curvatura horizontal
    up0=np.array([0,1.,0]); side=np.cross(F,up0); side/=np.linalg.norm(side,axis=1)[:,None]
    dF=np.gradient(F,axis=0)/0.5; k=np.einsum('ij,ij->i',dF,side)
    ev=eventos(S,L); V=velocidad(S,P,ev)
    ban=np.clip(np.arctan(V**2*k/9.81)*.55,-.6,.6); ban=np.convolve(ban,np.ones(31)/31,mode='same')
    U=[]
    for i in range(len(S)):
        f=F[i]; u=up0-f*np.dot(up0,f); u/=np.linalg.norm(u); a=-ban[i]
        u=u*math.cos(a)+np.cross(f,u)*math.sin(a)+f*np.dot(f,u)*(1-math.cos(a)); U.append(u)
    U=np.array(U); dentro=np.array([en_sala(p)<1 for p in P])
    return dict(L=float(L),paso=0.5,P=np.round(P,3).tolist(),F=np.round(F,4).tolist(),U=np.round(U,4).tolist(),V=np.round(V,3).tolist(),sala=dentro.astype(int).tolist(),ev=ev,hall=HALL)
def eventos(S,L):
    # en metros del recorrido: salto sobre el puente roto, botes al caer, descarrilamiento y vuelta, caída final
    return [dict(t='salto',a=L*.415,b=L*.415+22,h=4.5),dict(t='botes',a=L*.415+22,b=L*.415+34,h=.45),
            dict(t='descarrila',a=L*.70,b=L*.70+46,x=1.6),dict(t='botes',a=L*.70+46,b=L*.70+54,h=.3),dict(t='freno',a=L-30,b=L)]
def velocidad(S,P,ev):
    y=P[:,1]; V=np.zeros_like(S); y0=y[0]
    for i,s in enumerate(S):
        if s<22: v=1.5+s*.12
        else: v=min(17, max(5.5, math.sqrt(max(0,2*9.81*(y0+4-y[i])))*.5+4))
        if en_sala(P[i])<1.15: v=min(v,7.5)
        V[i]=v
    for e in ev:
        if e['t']=='freno':
            m=(S>=e['a']); V[m]=np.minimum(V[m], 3+ (e['b']-S[m])/(e['b']-e['a'])*12)
        if e['t']=='salto':
            m=(S>=e['a']-30)&(S<=e['b']); V[m]=np.maximum(V[m],15)
    # sala: más despacio para mirar la caverna
    return np.convolve(V,np.ones(41)/41,mode='same')
if __name__=='__main__':
    R=build(); json.dump(R,open('/home/user/volcan/ruta.json','w'),separators=(',',':'))
    S=np.arange(len(R['V']))*.5; V=np.array(R['V']); t=np.sum(.5/V)
    print('L',round(R['L']),'m · duración',round(t),'s · vmax',V.max().round(1),'· en sala',sum(R['sala']), 'ymin', min(p[1] for p in R['P']))
