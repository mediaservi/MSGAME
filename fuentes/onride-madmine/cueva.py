# MADMINE · terreno y mina en un solo campo de distancias: cañón al aire libre + cerro (mesa) con galerías, pozo en espiral y mundo subterráneo
import json, numpy as np, time
from scipy import ndimage as ndi
from skimage import measure
import trimesh, fast_simplification

T0=time.time()
R=json.load(open('/home/user/madmine/ruta.json'))
P=np.array(R['P']); U=np.array(R['U']); F=np.array(R['F']); Z=np.array(R['zona'])
CC=np.array(R['hall']['c'],float); CR=np.array(R['hall']['r'],float); MAR=R['mar']; MESA=R['mesa']
RES=0.75
LO=np.array([-150.,-98.,-372.]); HI=np.array([96.,62.,40.])
N=np.ceil((HI-LO)/RES).astype(int)+1
print('rejilla',N,N.prod()/1e6,'M')
rng=np.random.default_rng(11)
def ruido(escala, amp, dims=3):
    n=np.maximum(2,(N*RES/escala).astype(int)+3)
    if dims==2: n=np.array([n[0],1,n[2]])
    g=rng.standard_normal(n).astype(np.float32)
    z=ndi.zoom(g, np.array([N[0],1 if dims==2 else N[1],N[2]])/n*1.0001, order=3)
    return (z[:N[0],:N[1],:N[2]] if dims==3 else z[:N[0],:1,:N[2]])*amp

ax=[LO[k]+np.arange(N[k],dtype=np.float32)*RES for k in range(3)]
# ── distancia a la vía (centro 1,9 m por encima del raíl), con el desvío del salto
C=P+U*1.9
extra=[]
for e in R['ev']:
    if e['t']=='salto':
        a,b=int(e['a']/R['paso']),int(e['b']/R['paso'])
        for i in range(a,min(b,len(P))): extra.append(C[i]+U[i]*e['h']*np.sin(np.pi*(i-a)/max(1,b-a)))
pts=np.vstack([C]+([np.array(extra)] if extra else []))
idx=np.round((pts-LO)/RES).astype(int)
M=np.ones(N,bool); M[idx[:,0],idx[:,1],idx[:,2]]=False
dT,ind=ndi.distance_transform_edt(M,return_indices=True); dT=dT.astype(np.float32)*RES
lin=np.full(N,-1,np.int32); i0=idx[:len(P)]; lin[i0[:,0],i0[:,1],i0[:,2]]=np.arange(len(P))
near=lin[ind[0],ind[1],ind[2]]; del ind,lin
near=np.where(near<0,0,near)
zn=Z[near].astype(np.int8); s_near=near.astype(np.float32)*R['paso']; del near
print('edt',time.time()-T0)

# ── terreno exterior: suelo del cañón (y≈0) y paredes de estratos que suben hasta el cerro (y≈44)
ext=(Z==0); Pe=C[ext]
M2=np.ones((N[0],N[2]),bool); ie=np.round((Pe[:,[0,2]]-LO[[0,2]])/RES).astype(int); M2[ie[:,0],ie[:,1]]=False
dxz=ndi.distance_transform_edt(M2).astype(np.float32)*RES
X2,Z2=np.meshgrid(ax[0],ax[2],indexing='ij')
def sst(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
n2=ruido(30,1,2)[:,0,:]; n2b=ruido(9,1,2)[:,0,:]
pared=46*sst(13+4*n2,30+8*n2,dxz)                                     # paredes del cañón
mesa=46*sst(MESA+5,MESA-1,Z2)                                           # el cerro de la mina
H=np.maximum(pared,mesa)+0.9*n2b+0.4*n2
H=np.where(dxz<7,np.minimum(H,0.2*n2b),H)                               # junto a la vía, el suelo llano
# terrazas: la roca se escalona en estratos (repisas cada ~5 m)
H=np.where(H>3,np.floor(H/5.2)*5.2+np.clip((H%5.2)*2.2,0,5.2),H)
# agujas de roca sueltas en el cañón (lejos de la vía)
agujas=[]
r2=np.random.default_rng(5)
for k in range(400):
    x,z=r2.uniform(LO[0]+10,HI[0]-10),r2.uniform(MESA+8,HI[2]-6)
    gi,gk=int((x-LO[0])/RES),int((z-LO[2])/RES)
    if dxz[gi,gk]>11 and pared[gi,gk]<20 and all((x-a)**2+(z-b)**2>400 for a,b,_,_ in agujas): agujas.append((x,z,r2.uniform(3,6),r2.uniform(18,34)))
    if len(agujas)>=9: break
print('agujas',len(agujas))
Y=ax[1][None,:,None]
f=(Y-H[:,None,:]).astype(np.float32)                                    # >0 = aire (sobre el suelo)
f=np.minimum(f,90.)
X=ax[0][:,None,None]; Zz=ax[2][None,None,:]
for (x,z,r,h) in agujas:
    d=np.sqrt((X-x)**2+(Zz-z)**2)-(r*(1-0.35*np.clip(Y/h,0,1)))        # aguja algo cónica
    d=np.where(Y>h,np.maximum(d,Y-h),d)
    f=np.minimum(f,d.astype(np.float32))
del X2,Z2
# ── subterráneo: galerías (radio según la zona), pozo y caverna
rad=np.where(zn==1,3.7+0.6*np.sin(s_near*0.09),np.where(zn==2,4.2,np.where(zn==3,5.0,3.6))).astype(np.float32)
f_tun=rad-dT
# pozo: cilindro vertical alrededor de la espiral
pz=P[Z==2]; cx,cz=np.median(pz[:,0]),np.median(pz[:,2]); y0p,y1p=pz[:,1].min()-6,pz[:,1].max()+5
X=ax[0][:,None,None]; Zz=ax[2][None,None,:]
f_poz=np.minimum(16.5-np.sqrt((X-cx)**2+(Zz-cz)**2), np.minimum(Y-y0p, y1p-Y)).astype(np.float32)
q=np.sqrt(((X-CC[0])/CR[0])**2+((Y-CC[1])/CR[1])**2+((Zz-CC[2])/CR[2])**2)
f_cav=((1-q)*CR.min()).astype(np.float32); del q
def smax(a,b,k):
    h=np.clip(0.5+0.5*(a-b)/k,0,1); return a*h+b*(1-h)+k*h*(1-h)
sub=smax(f_tun,f_poz,4.0); sub=smax(sub,f_cav,8.0); del f_tun,f_poz,f_cav
sub+=ruido(16,1.5)+ruido(6,0.8)+ruido(2.4,0.3)
# andén final en la caverna: gruta algo más ancha
f=np.maximum(f,sub); del sub
f+=ruido(3,0.35)*(Y>-2)                                                 # textura gruesa en el exterior
f=np.maximum(f,2.7-dT)                                                  # siempre hueco alrededor de quien viaja
f[:2]=-9;f[-2:]=-9;f[:,:2]=-9;f[:,:,:2]=-9;f[:,:,-2:]=-9                 # cerrado salvo por arriba (cielo)
f[:,-2:]=np.minimum(f[:,-2:],5)
print('campo',time.time()-T0)
verts,faces,_,_=measure.marching_cubes(f,0.0,spacing=(RES,RES,RES),allow_degenerate=False)
verts+=LO
print('mc',len(verts),len(faces),time.time()-T0)
m=trimesh.Trimesh(verts,faces,process=True)
comps=sorted(m.split(only_watertight=False),key=lambda c:len(c.faces),reverse=True); m=comps[0]; print('componentes',len(comps),len(m.faces))
# quitar el techo plano del borde superior del dominio (cielo)
v2,f2=fast_simplification.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_reduction=0.78,agg=6)
m=trimesh.Trimesh(v2,f2,process=True)
keep=~np.all(m.vertices[m.faces][:,:,1]>HI[1]-2.5,axis=1); m.update_faces(keep); m.remove_unreferenced_vertices()
print('simplificada',len(m.vertices),len(m.faces),time.time()-T0)
V=m.vertices; Nn=m.vertex_normals
def muestra(p): g=(p-LO)/RES; return ndi.map_coordinates(f,g.T,order=1,mode='nearest')
if np.mean(muestra(V+Nn*0.8))<0: m.invert(); Nn=m.vertex_normals
ao=np.zeros(len(V),np.float32)
for k,h in enumerate([0.6,1.5,3.0,6.0,10.0]):
    d=muestra(V+Nn*h); ao+=np.clip(h-np.maximum(d,0),0,h)/h*(0.5**k)*1.6
ao=np.clip(1-ao,0.12,1)
# cielo: ¿hay aire libre hacia arriba?
cielo=np.ones(len(V),np.float32)
for h in [4,10,20,35,55]:
    q=V.copy(); q[:,1]+=h; q[:,1]=np.minimum(q[:,1],HI[1]-1); cielo*=(muestra(q)>0.5)
cav=np.sqrt((((V-CC)/CR)**2).sum(1)); cav=np.clip((1.25-cav)/0.3,0,1)
col=np.zeros((len(V),4),np.uint8); col[:,0]=ao*255; col[:,1]=cielo*255; col[:,2]=cav*255; col[:,3]=255
m.visual=trimesh.visual.ColorVisuals(m,vertex_colors=col)
m.export('/home/user/madmine/mina_raw.glb')
# suelo bajo la vía cada 3 m (para los caballetes): primer punto sólido bajando desde el raíl
suelo=[]
for i in range(0,len(P),6):
    y=P[i,1]-0.6; g=None
    while y>LO[1]+1:
        if muestra(np.array([[P[i,0],y,P[i,2]]]))[0]<0: g=y; break
        y-=0.5
    suelo.append(None if g is None else round(float(g),2))
json.dump(dict(suelo=suelo,pozo=[float(cx),float(cz),float(y0p),float(y1p)]),open('/home/user/madmine/extra.json','w'))
np.save('/home/user/madmine/campo.npy',f); json.dump(dict(LO=LO.tolist(),RES=RES,N=N.tolist()),open('/home/user/madmine/campo.json','w'))
print('ok',time.time()-T0)
