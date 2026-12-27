# VOLCÁN · recorrido (v2): puntos de control → muestras cada 0,5 m con su marco (adelante, arriba), velocidad,
# cavernas, eventos de la coreografía y la lista de luces y cristales que después se hornean en la roca.
# Uso: python3 ruta.py <carpeta de salida>      (escribe ruta_base.json; cueva.py lo completa y deja ruta.json)
import json, math, sys
import numpy as np
SAL = sys.argv[1] if len(sys.argv) > 1 else '.'

CTRL = [(0,0,6),(0,0,-8),(0,0,-26),(1,-2,-42),(5,-5,-56),(12,-7,-70),(24,-7.5,-84),(40,-5,-96),(57,-4,-110),(65,-11,-134),(53,-13.5,-159),
        (28,-13.5,-170),(4,-22,-157),(-8,-30,-132),(-11,-25.5,-106),(-24,-30,-85),(-50,-34,-80),(-74,-38,-96),(-84,-40,-124),(-74,-48.5,-148),
        (-50,-51,-158),(-30,-55,-174),(-26,-59,-194),(-38,-65,-212),(-58,-66.5,-216),(-74,-66,-204),(-80,-66.5,-184),(-80,-66.5,-166),(-80,-66.5,-150),
        # el final: la erupción lanza la vagoneta por un tubo de lava que sube hasta la ladera oeste (la malla se corta en SALE_Z y sigue la isla)
        (-92,-59.3,-132),(-116,-50.7,-122),(-140,-40.8,-104),(-148,-31.2,-76),(-138,-21.4,-48),(-118,-13.3,-34),(-104,-8.3,-28),(-96,-2.3,-12),(-100,2.5,2),(-102,4.9,9),(-102.6,7.2,16)]
SALE_Z = 4.0
# cavernas: elipsoides (centro, radios). La primera es la gran sala del lago de lava.
HALL = dict(c=(26,-24,-128), r=(58,30,52))
CAVS = [dict(id='sala',    c=(26,-24,-128),  r=(58,30,52),  lava=-41.0),
        dict(id='gruta',   c=(15,-4.5,-73),  r=(15,8.5,15)),                 # gruta de los cristales
        dict(id='cascada', c=(-52,-58,-190), r=(27,22,27),  lava=-75.0),      # la cascada de lava
        dict(id='salida',  c=(0,2.6,-6),     r=(7.5,5.2,15)),                 # andén de salida
        dict(id='llegada', c=(-80,-64,-166), r=(7.5,5.4,17))]                 # andén de llegada
CHIMENEA = dict(c=(34,0,-122), r=9.5)                                          # el cráter: un pozo hasta el cielo sobre la gran sala
LAVA_Y = -41.0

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
def en(cav, p, k=1.0):
    c=np.array(cav['c']); r=np.array(cav['r'])*k; return float(np.sum(((np.asarray(p)-c)/r)**2))
def cav(i): return next(c for c in CAVS if c['id']==i)

def build():
    D=catmull(CTRL); seg=np.linalg.norm(np.diff(D,axis=0),axis=1); s=np.concatenate([[0],np.cumsum(seg)]); L0=s[-1]
    S=np.arange(0,L0,0.5); P=np.stack([np.interp(S,s,D[:,k]) for k in range(3)],1)
    # el viaje empieza en el andén (el primer punto de control queda detrás, para que la vía llegue desde el fondo)
    i0=int(np.argmin(np.linalg.norm(P-np.array([0,0,0.]),axis=1))); atras=P[max(0,i0-24):i0].copy(); P=P[i0:]
    i1=int(np.flatnonzero((P[:,0]<-90)&(P[:,2]>=SALE_Z))[0]); P=P[:i1+1]
    # v53.21 · perfil con carácter (subidas, un descenso hasta rozar el lago de lava, un mirador alto): el interior sigue teniendo EXACTAMENTE 1609 muestras (804,5 m de etiqueta);
    # si el trazado real mide otra cosa, se remuestrea por longitud de arco y la velocidad se escala, para que las distancias del exterior y los eventos no se muevan
    N_FIJO=1609; ds=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; ESC=ds[-1]/((N_FIJO-1)*0.5)
    t_=np.linspace(0,ds[-1],N_FIJO); P=np.stack([np.interp(t_,ds,P[:,k]) for k in range(3)],1)
    S=np.arange(len(P))*0.5; L=float(S[-1])
    # el salto: buscar el tramo de la sala que mira hacia el oeste tras la curva sur
    iS=int(np.argmin(np.linalg.norm(P-np.array([30,-13.5,-170.]),axis=1))); sS=S[iS]-4
    ev=[dict(t='salto',a=float(sS),b=float(sS+25),h=3.3),
        dict(t='botes',a=float(sS+25),b=float(sS+38),h=.42)]
    # el derrumbe: en la galería del oeste, la vía queda enterrada y la vagoneta se sale por la cornisa
    iD=int(np.argmin(np.linalg.norm(P-np.array([-50,-34,-80.]),axis=1))); sD=S[iD]-6
    ev+=[dict(t='derrumbe',a=float(sD-34),b=float(sD+2),c=float(sD+24)),               # caen las rocas delante (c = centro del montón sobre la vía)
         dict(t='descarrila',a=float(sD),b=float(sD+50),x=-2.55),
         dict(t='botes',a=float(sD+50),b=float(sD+59),h=.3),
         ]
    # el falso final: la vagoneta frena en el andén de llegada… y una explosión la lanza tubo arriba
    iE=int(np.argmin(np.linalg.norm(P-np.array([-80,-66.5,-158.]),axis=1))); sE=float(S[iE])
    ev+=[dict(t='explosion',a=sE,b=sE+2), dict(t='lanza',a=sE,b=float(L))]
    F=np.gradient(P,axis=0); F/=np.linalg.norm(F,axis=1)[:,None]
    up0=np.array([0,1.,0]); side=np.cross(F,up0); side/=np.linalg.norm(side,axis=1)[:,None]
    dF=np.gradient(F,axis=0)/0.5; k=np.einsum('ij,ij->i',dF,side)
    V=velocidad(S,P,ev)/ESC     # velocidad real → de etiqueta
    ban=np.clip(np.arctan(V**2*k/9.81)*.5,-.5,.5); ban=np.convolve(ban,np.ones(41)/41,mode='same')
    U=[]
    for i in range(len(S)):
        f=F[i]; u=up0-f*np.dot(up0,f); u/=np.linalg.norm(u); a=-ban[i]
        u=u*math.cos(a)+np.cross(f,u)*math.sin(a)+f*np.dot(f,u)*(1-math.cos(a)); U.append(u)
    U=np.array(U)
    # zona de cada muestra: 0 galería · 1 gran sala · 2 gruta · 3 cascada · 4 andenes
    zona=np.zeros(len(S),int)
    for i,p in enumerate(P):
        if en(cav('sala'),p)<1: zona[i]=1
        elif en(cav('gruta'),p)<1: zona[i]=2
        elif en(cav('cascada'),p)<1: zona[i]=3
        elif en(cav('salida'),p)<1 or en(cav('llegada'),p)<1: zona[i]=4
    zona[S>=sE+26]=7                                   # 7 = el tubo de lava del final
    return dict(L=L,paso=0.5,P=np.round(P,3).tolist(),F=np.round(F,4).tolist(),U=np.round(U,4).tolist(),V=np.round(V,3).tolist(),
                sala=(zona==1).astype(int).tolist(),zona=zona.tolist(),ev=ev,hall=HALL,cavs=CAVS,chimenea=CHIMENEA,lava=LAVA_Y,sale=dict(z=SALE_Z),atras=np.round(atras,3).tolist())

def velocidad(S,P,ev):
    y=P[:,1]; V=np.zeros_like(S); y0=y[0]
    for i,s in enumerate(S):
        if s<20: v=1.2+s*.13
        else: v=min(17.5, max(6, math.sqrt(max(0,2*9.81*(y0+3-y[i])))*.47+4.5))
        if en(cav('sala'),P[i],1.1)<1: v=min(v,8.5)       # en la gran sala, más despacio para mirar
        if en(cav('gruta'),P[i],1.05)<1: v=min(v,6.2)     # y en la gruta de los cristales
        if en(cav('cascada'),P[i],1.05)<1: v=min(v,8.0)
        V[i]=v
    for e in ev:
        if e['t']=='explosion':
            m=(S>=e['a']-36)&(S<e['a']); V[m]=np.minimum(V[m], 2.2+((e['a']-S[m])/36)**.8*11)
            m=(S>=e['a']); V[m]=np.minimum(18.5, 2.2+(S[m]-e['a'])*1.05)
        if e['t']=='salto':
            m=(S>=e['a']-34)&(S<=e['b']+4); V[m]=np.maximum(V[m],15.5)
        if e['t']=='descarrila':
            m=(S>=e['a']-8)&(S<=e['b']); V[m]=np.minimum(V[m],11.5)
    V=np.convolve(np.pad(V,(30,30),mode='edge'),np.ones(61)/61,mode='valid')
    return np.maximum(V,1.6)

if __name__=='__main__':
    R=build(); json.dump(R,open(SAL+'/ruta_base.json','w'),separators=(',',':'))
    V=np.array(R['V']); t=np.sum(.5/V); z=np.array(R['zona'])
    print('L',round(R['L']),'m · duración',round(t),'s · vmax',V.max().round(1),'· zonas',[int((z==k).sum()) for k in range(5)],'· ymin',min(p[1] for p in R['P']))
    for e in R['ev']: print(e)
