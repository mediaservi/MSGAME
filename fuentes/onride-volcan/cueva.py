# VOLCÁN · caverna: campo de distancias (túnel + gran sala + andenes) → marching cubes → AO horneada → cueva.glb
import json, numpy as np, time
from scipy import ndimage as ndi
from skimage import measure
import trimesh, fast_simplification

T0=time.time()
R=json.load(open('/home/user/volcan/ruta.json'))
P=np.array(R['P']); U=np.array(R['U']); F=np.array(R['F'])
HC=np.array(R['hall']['c'],float); HR=np.array(R['hall']['r'],float)
RES=0.6
LO=np.array([-112.,-80.,-246.]); HI=np.array([96.,16.,26.])
N=np.ceil((HI-LO)/RES).astype(int)+1
print('rejilla',N,N.prod()/1e6,'M')
rng=np.random.default_rng(7)

def ruido(escala, amp):
    n=np.maximum(2,(N*RES/escala).astype(int)+3)
    g=rng.standard_normal(n).astype(np.float32)
    z=ndi.zoom(g, N/n*1.0001, order=3)[:N[0],:N[1],:N[2]]
    return z*amp

# ── túnel: distancia a la línea (centro 1,9 m por encima del raíl)
C=P+U*1.9
idx=np.round((C-LO)/RES).astype(int)
# también el desvío del descarrile (lado +x local) y el salto
L=np.cross(F,U); L/=np.linalg.norm(L,axis=1)[:,None]
extra=[]
for e in R['ev']:
    a,b=int(e['a']/R['paso']),int(e['b']/R['paso'])
    for i in range(a,min(b,len(P))):
        if e['t']=='descarrila': extra.append(C[i]+L[i]*e['x'])
        if e['t']=='salto': extra.append(C[i]+U[i]*e['h']*np.sin(np.pi*(i-a)/max(1,b-a)))
if extra: idx=np.vstack([idx,np.round((np.array(extra)-LO)/RES).astype(int)])
M=np.ones(N,bool); M[idx[:,0],idx[:,1],idx[:,2]]=False
dT=ndi.distance_transform_edt(M).astype(np.float32)*RES
print('edt',time.time()-T0)
# índice de la muestra más cercana (para variar el radio a lo largo del recorrido)
s_near=np.zeros(N,np.float32)
_,ind=ndi.distance_transform_edt(M,return_indices=True,return_distances=True)
lin=np.full(N,-1,np.int32); lin[idx[:len(P),0],idx[:len(P),1],idx[:len(P),2]]=np.arange(len(P))
s_near=lin[ind[0],ind[1],ind[2]]; del ind
s_near=np.where(s_near<0,0,s_near).astype(np.float32)*R['paso']
print('near',time.time()-T0)

ax=[LO[k]+np.arange(N[k],dtype=np.float32)*RES for k in range(3)]
X,Y,Z=np.meshgrid(*ax,indexing='ij')
# radio del túnel: varía suavemente (estrechamientos y ensanches)
rad=4.3+1.2*np.sin(s_near*0.045)+0.8*np.sin(s_near*0.13+1.7)
f_tun=rad-dT                                    # >0 dentro del hueco
# ── gran sala (elipsoide) con techo abovedado irregular
q=np.sqrt(((X-HC[0])/HR[0])**2+((Y-HC[1])/HR[1])**2+((Z-HC[2])/HR[2])**2)
f_sala=(1-q)*HR.min()
# ── andenes: salida y llegada
def elip(c,r):
    q=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2); return (1-q)*min(r)
f_and=np.maximum(elip(P[6]+[0,2.5,0],(9,5.5,16)), elip(P[-30]+[0,2.5,0],(9,5.5,18)))
del X,Z
def smax(a,b,k):                 # unión suave de huecos
    h=np.clip(0.5+0.5*(a-b)/k,0,1); return a*h+b*(1-h)+k*h*(1-h)
f=smax(f_tun,f_sala,6.0); f=smax(f,f_and,3.0)
del f_tun,f_sala,f_and,q
# ── roca: ruido a varias escalas + estratos
f+=ruido(18,1.6)+ruido(7,0.9)+ruido(2.6,0.35)
f+=0.35*np.sin(Y*1.9+ruido(10,2.0))             # bandas de estratos volcánicos
# siempre hueco alrededor del viajero
f=np.maximum(f,2.7-dT)
del dT
f[:2]=-9;f[-2:]=-9;f[:,:2]=-9;f[:,-2:]=-9;f[:,:,:2]=-9;f[:,:,-2:]=-9   # caverna cerrada
print('campo',time.time()-T0)

verts,faces,norms,_=measure.marching_cubes(f,0.0,spacing=(RES,RES,RES),step_size=1,allow_degenerate=False)
verts+=LO
print('mc',len(verts),len(faces),time.time()-T0)
m=trimesh.Trimesh(verts,faces,process=True)
m.remove_unreferenced_vertices()
# quedarse con la componente conexa más grande (sin burbujas sueltas)
comps=m.split(only_watertight=False); comps=sorted(comps,key=lambda c:len(c.faces),reverse=True)
m=comps[0]; print('componentes',len(comps),len(m.faces))
v2,f2=fast_simplification.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_reduction=0.62,agg=6)
m=trimesh.Trimesh(v2,f2,process=True)
print('simplificada',len(m.vertices),len(m.faces),time.time()-T0)
# normales hacia el hueco: comprobar con el campo
V=m.vertices; Nn=m.vertex_normals
def muestra(p):
    g=(p-LO)/RES; return ndi.map_coordinates(f,g.T,order=1,mode='nearest')
if np.mean(muestra(V+Nn*0.8)) < 0: m.invert(); Nn=m.vertex_normals
# ── AO por campo de distancias + cavidad
ao=np.zeros(len(V),np.float32)
for k,h in enumerate([0.5,1.2,2.4,4.5,8.0]):
    d=muestra(V+Nn*h)
    ao+=np.clip(h-np.maximum(d,0),0,h)/h*(0.5**k)*1.6
ao=np.clip(1-ao,0.15,1)
# calor: cerca del lago de lava (sala, y bajo) la roca se tiñe
LAVA_Y=-41.0
enSala=((V-HC)/HR)**2; enSala=np.sqrt(enSala.sum(1))<1.15
calor=np.clip(1-(V[:,1]-LAVA_Y)/14,0,1)*enSala
col=np.zeros((len(V),4),np.uint8)
col[:,0]=np.clip(ao*255,0,255); col[:,1]=np.clip(calor*255,0,255)
col[:,2]=np.clip(muestra(V-Nn*0.0)*0+((V[:,1]-LO[1])/(HI[1]-LO[1]))*255,0,255)  # altura relativa (hollín del techo)
col[:,3]=255
m.visual=trimesh.visual.ColorVisuals(m,vertex_colors=col)
m.export('/home/user/volcan/cueva_raw.glb')
np.save('/home/user/volcan/lava_y.npy',np.array([LAVA_Y]))
print('ok',time.time()-T0)
