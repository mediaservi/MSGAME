# saca el candil de MADMINE por fuera del costado: refleja el poste (que va fundido en la carrocería) respecto a su pie y mueve el farol y su llama.
# Equivale al cambio de fuentes/onride-vehiculos/madmine.py (px - .13, px - .17) sin tener que volver a hornear el atlas.
import json,struct,sys,numpy as np
src,dst=sys.argv[1],sys.argv[2]; K=.85
f=bytearray(open(src,'rb').read()); n=struct.unpack('<I',f[12:16])[0]; j=json.loads(bytes(f[20:20+n])); b0=20+n+8
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; assert 'byteStride' not in v
    dt={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]; nc={'VEC3':3,'VEC4':4,'VEC2':2,'SCALAR':1}[a['type']]
    off=b0+v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(f,dt,a['count']*nc,off).reshape(-1,nc), off, a
nodes={x['name']:x for x in j['nodes']}
hook=nodes['farol']['translation']; assert abs(hook[0]+.4699)<.001, 'ya está cambiado'
px=hook[0]-.2; zc=hook[2]
prim=j['meshes'][nodes['madmine']['mesh']]['primitives'][0]
P,po,pa=acc(prim['attributes']['POSITION']); N,no,_=acc(prim['attributes']['NORMAL']); I,io,_=acc(prim['indices'])
P=P.copy(); N=N.copy(); I=I.copy().reshape(-1,3)
# el poste = la pieza conexa (soldando por posición) que contiene el punto más alto de la esquina del candil
cand=(np.abs(P[:,2]-zc)<.03)&(P[:,0]>px-.03)&(P[:,0]<px+.24)
key={}; w=np.empty(len(P),int)
for i,p in enumerate(np.round(P,4)): w[i]=key.setdefault(tuple(p),len(key))
par=list(range(len(key)))
def find(x):
    while par[x]!=x: par[x]=par[par[x]]; x=par[x]
    return x
for a_,b_,c_ in w[I]:
    ra,rb,rc=find(a_),find(b_),find(c_); par[rb]=ra; par[rc]=ra
top=np.where(cand)[0][np.argmax(P[cand,1])]; r0=find(w[top]); sel=np.array([find(x)==r0 for x in w])
print('poste',sel.sum(),'x',P[sel,0].min(),P[sel,0].max(),'y',P[sel,1].min(),P[sel,1].max(),'z',P[sel,2].min(),P[sel,2].max())
if len(sys.argv)>3:
    tri=sel[I]; alg=tri.any(1); tod=tri.all(1); print('vértices',sel.sum(),'triángulos',tod.sum(),'mixtos',(alg&~tod).sum()); assert (alg&~tod).sum()==0
    P[sel,0]=px-K*(P[sel,0]-px); N[sel,0]*=-1; N[sel]/=np.linalg.norm(N[sel],axis=1,keepdims=True); I[tod]=I[tod][:,[0,2,1]]
    if 'TANGENT' in prim['attributes']:
        T,to,_=acc(prim['attributes']['TANGENT']); T=T.copy(); T[sel,0]*=-1; T[sel,3]*=-1; f[to:to+T.nbytes]=T.astype('<f4').tobytes(); print('tangentes')
    f[po:po+P.nbytes]=P.astype('<f4').tobytes(); f[no:no+N.nbytes]=N.astype('<f4').tobytes(); f[io:io+I.nbytes]=I.astype(I.dtype).tobytes()
    pa['min']=[float(v) for v in P.min(0)]; pa['max']=[float(v) for v in P.max(0)]
    nx=px-K*.2
    for k in ('farol','llama_farol'): nodes[k]['translation'][0]=nx
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*((4-len(js)%4)%4)
    out=bytes(f[:12])+struct.pack('<I',len(js))+b'JSON'+js+bytes(f[20+n:]); out=out[:8]+struct.pack('<I',len(out))+out[12:]
    open(dst,'wb').write(out); print('farol x',nx)
