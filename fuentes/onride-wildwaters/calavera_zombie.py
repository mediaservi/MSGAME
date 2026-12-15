import json,io,sys,struct,numpy as np
from PIL import Image
from pygltflib import GLTF2
import meshoptimizer as mo
SRC='/home/user/ww-p7pers/packs/modelos/a3D-esqueleto.glb'
z=np.load('/home/user/p7out/esq.npz');P,N,UV,I=z['P'],z['N'],z['UV'],z['I']
g=GLTF2().load(SRC);bv=g.bufferViews[g.images[0].bufferView]
tex=Image.open(io.BytesIO(g.binary_blob()[bv.byteOffset:bv.byteOffset+bv.byteLength])).convert('RGB');TW=np.asarray(tex).astype(float)/255
CUT=float(sys.argv[1]) if len(sys.argv)>1 else 0.40
tri=(P[I][:,:,1]>=CUT).all(1)
cen=P[I].mean(1)
tri&=~((cen[:,1]<.36)&(cen[:,2]<.03)&(np.abs(cen[:,0])<.11))   # vértebra del cuello
tri&=(np.abs(cen[:,0])<.27)
T=I[tri]
used=np.unique(T)
# vertex colour from texture (bilinear-ish: nearest, then averaged over the 3x3 neighbourhood to avoid black gutters)
def samp(uv):
    h,w=TW.shape[:2];x=np.clip((uv[:,0]*w).astype(int),0,w-1);y=np.clip(((uv[:,1])*h).astype(int),0,h-1)
    acc=np.zeros((len(uv),3));wt=np.zeros(len(uv))
    for dx in (-2,0,2):
        for dy in (-2,0,2):
            c=TW[np.clip(y+dy,0,h-1),np.clip(x+dx,0,w-1)];ok=(c.sum(1)>.6)
            acc+=c*ok[:,None];wt+=ok
    return acc/np.maximum(wt,1)[:,None]
col=samp(UV)
# weld by position
key={};remap=-np.ones(len(P),int);pos=[];cs=[];ns=[];cnt=[]
for v in used:
    k=tuple(np.round(P[v]*4000).astype(int))
    if k not in key:key[k]=len(pos);pos.append(P[v]);cs.append(col[v].copy());ns.append(N[v].copy());cnt.append(1)
    else:
        j=key[k];cs[j]+=col[v];ns[j]+=N[v];cnt[j]+=1
    remap[v]=key[k]
pos=np.array(pos);cs=np.array(cs)/np.array(cnt)[:,None];ns=np.array(ns);ns/=np.maximum(np.linalg.norm(ns,axis=1),1e-6)[:,None]
T2=remap[T];
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
r_=np.r_[T2[:,0],T2[:,1],T2[:,2]];c_=np.r_[T2[:,1],T2[:,2],T2[:,0]];nv=len(pos)
nc,lab=connected_components(coo_matrix((np.ones(len(r_)),(r_,c_)),shape=(nv,nv)),directed=False)
sz=np.bincount(lab[T2[:,0]],minlength=nc);keep=np.where(sz>=int(sys.argv[5]) if len(sys.argv)>5 else sz>=300)[0];print('components',sorted(sz[sz>0])[-6:],'keep',len(keep))
T2=T2[np.isin(lab[T2[:,0]],keep)]
T2=T2[(T2[:,0]!=T2[:,1])&(T2[:,1]!=T2[:,2])&(T2[:,0]!=T2[:,2])]
bb0=pos.min(0);bb1=pos.max(0);pos=(pos-(bb0+bb1)/2)/(bb1[1]-bb0[1])
print('welded verts',len(pos),'tris',len(T2),'col mean',cs.mean(0),'bbox',pos.min(0),pos.max(0))
def simp(target):
    idx=T2.astype(np.uint32).flatten();dest=np.zeros_like(idx);err=np.zeros(1,dtype=np.float32)
    # attributes: normals (weight 0.6) + colours (weight 0.3) so the sockets and crease keep their shape
    n=mo.simplify(dest,idx,pos.astype(np.float32),target_index_count=target*3,target_error=.05)
    out=dest[:n].reshape(-1,3);print('target',target,'got',len(out))
    return out
def compact(tr):
    u=np.unique(tr);m=-np.ones(len(pos),int);m[u]=np.arange(len(u))
    return pos[u],ns[u],cs[u],m[tr]
def glb(meshes,out):
    bin=bytearray();bvs=[];acc=[];mesh=[];nodes=[]
    def add(arr,tgt):
        while len(bin)%4:bin.append(0)
        o=len(bin);bin.extend(arr.tobytes());bvs.append({'buffer':0,'byteOffset':o,'byteLength':arr.nbytes,'target':tgt});return len(bvs)-1
    for nm,(p,n,c,t) in meshes.items():
        p=p.astype(np.float32);n=n.astype(np.float32);cc=(np.clip(c,0,1)*255).round().astype(np.uint8);cc=np.concatenate([cc,np.full((len(cc),1),255,np.uint8)],1);ix=t.astype(np.uint16).flatten()
        a0=len(acc);acc.append({'bufferView':add(p,34962),'componentType':5126,'count':len(p),'type':'VEC3','min':p.min(0).tolist(),'max':p.max(0).tolist()})
        acc.append({'bufferView':add(n,34962),'componentType':5126,'count':len(p),'type':'VEC3'})
        acc.append({'bufferView':add(cc,34962),'componentType':5121,'normalized':True,'count':len(p),'type':'VEC4'})
        acc.append({'bufferView':add(ix,34963),'componentType':5123,'count':len(ix),'type':'SCALAR'})
        mesh.append({'name':nm,'primitives':[{'attributes':{'POSITION':a0,'NORMAL':a0+1,'COLOR_0':a0+2},'indices':a0+3,'material':0}]});nodes.append({'name':nm,'mesh':len(mesh)-1})
    j={'asset':{'version':'2.0','generator':'ww-p7 calavera'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':mesh,'accessors':acc,'bufferViews':bvs,'buffers':[{'byteLength':len(bin)}],
       'materials':[{'name':'hueso','pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':0,'roughnessFactor':.8},'doubleSided':False}]}
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
    b=bytes(bin)+b'\0'*((4-len(bin)%4)%4)
    open(out,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(b))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(b))+b'BIN\0'+b)
    print(out,len(js)+len(b),'bytes')
H=compact(simp(int(sys.argv[2]) if len(sys.argv)>2 else 4500))
L=compact(simp(int(sys.argv[3]) if len(sys.argv)>3 else 1100))
glb({'calavera_alta':H,'calavera_baja':L},sys.argv[4] if len(sys.argv)>4 else '/home/user/p7tools/assets/calavera-zombie.glb')
