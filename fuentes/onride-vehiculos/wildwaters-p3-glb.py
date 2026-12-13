# WILD WATERS · pasada 3 (barca): parche del GLB sin Blender (solo numpy y scipy).
#  timón: sube sobre el larguero superior del panel (ya no lo corta), 10 % más pequeño, y gana una columna de latón con su base atornillada al larguero
# Los postes delanteros del toldo los quita wildwaters-quita-postes.py (rama de la cueva): ejecutarlo DESPUÉS de este.
# Uso: python3 wildwaters-p3-glb.py ENTRADA_vehiculo.glb SALIDA_vehiculo.glb   (los .ktx2 no cambian: se reutilizan atlas y UV)
import sys,json,struct,math,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def load(p):
    d=open(p,'rb').read();l=struct.unpack('<I',d[12:16])[0];return json.loads(d[20:20+l]),bytearray(d[28+l:])
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];ct={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(bytes(b),ct,a['count']*n,v['byteOffset']+a.get('byteOffset',0)).reshape(a['count'],n).copy()
def put(j,b,i,arr):   # sobrescribe un accesor existente con el mismo tamaño
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];ct={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]
    o=v['byteOffset']+a.get('byteOffset',0);raw=np.asarray(arr,ct).tobytes();b[o:o+len(raw)]=raw
    if a['type']=='VEC3' and a['componentType']==5126:a['min']=np.asarray(arr).min(0).tolist();a['max']=np.asarray(arr).max(0).tolist()
def add_view(j,b,arr,ct,typ,target):   # añade un accesor nuevo al final del binario
    while len(b)%4:b.append(0)
    raw=np.asarray(arr,{5126:'<f4',5123:'<u2',5125:'<u4'}[ct]).tobytes();off=len(b);b.extend(raw)
    j['bufferViews'].append({'buffer':0,'byteOffset':off,'byteLength':len(raw),'target':target})
    a={'bufferView':len(j['bufferViews'])-1,'componentType':ct,'count':len(arr),'type':typ}
    if typ=='VEC3' and ct==5126:a['min']=np.asarray(arr).min(0).tolist();a['max']=np.asarray(arr).max(0).tolist()
    j['accessors'].append(a);return len(j['accessors'])-1
def save(j,b,p):
    while len(b)%4:b.append(0)
    j['buffers'][0]['byteLength']=len(b);js=json.dumps(j,separators=(',',':')).encode()
    while len(js)%4:js+=b' '
    out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(b))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(b),0x004E4942)+bytes(b)
    open(p,'wb').write(out)
def comps(P,I):
    key=np.round(P*1e4).astype(np.int64);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1)
    r=np.concatenate([I[:,0],I[:,0],I[:,1]]);c=np.concatenate([I[:,1],I[:,2],I[:,2]]);r=inv[r];c=inv[c];M=inv.max()+1
    nc,lab=connected_components(coo_matrix((np.ones(len(r)),(r,c)),shape=(M,M)));return lab[inv],nc
def qmat(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
if len(sys.argv)<3:sys.exit(__doc__)
j,b=load(sys.argv[1])
mesh={m['name']:m for m in j['meshes']};nodes={n.get('name'):n for n in j['nodes']}
# ---------- timón ----------
nt,nb=nodes['timon'],nodes['timon_base'];S=.9;T=np.array([-.12,-.222,-.927]);nt['translation']=T.tolist();nb['translation']=T.tolist();nt['scale']=[S,S,S];nb['scale']=[S,S,S]
R=qmat(nb['rotation']);a=R@np.array([0,0,1.]);AX=a.copy();K=T-AX*.1035          # K: donde acaba el tocón de la columna vieja
mp=mesh['timon_base.001']['primitives'][0];A=mp['attributes'];Pb=acc(j,b,A['POSITION']);Nb=acc(j,b,A['NORMAL']);Ub=acc(j,b,A['TEXCOORD_0']);Ib=acc(j,b,mp['indices']).reshape(-1,3).astype(int)
lb,ncb=comps(Pb,Ib)
# islas del atlas (se leen del propio modelo): madera, latón y hierro
uvMad=np.array([.0685,.0245]);uvLat=np.array([.9695,.1025]);uvHie=np.array([.8945,.0085])
class Ms:
    def __init__(s):s.P=[];s.N=[];s.U=[];s.I=[]
def basis(d):
    d=np.asarray(d,float);d/=np.linalg.norm(d);t=np.array([0,1,0.]) if abs(d[1])<.9 else np.array([1,0,0.]);u=np.cross(d,t);u/=np.linalg.norm(u);v=np.cross(d,u);return u,v,d
def revolve(M,prof,o,d,uv,n=14):
    u,v,d=basis(d);o=np.asarray(o,float);k0=len(M.P);m=len(prof)
    for i,(r,t) in enumerate(prof):
        a_=prof[max(0,i-1)];b_=prof[min(m-1,i+1)];dr=b_[0]-a_[0];dt=b_[1]-a_[1];L=math.hypot(dr,dt) or 1;nr=dt/L;nt_=-dr/L
        for k in range(n):
            ang=2*math.pi*k/n;c=u*math.cos(ang)+v*math.sin(ang);M.P.append(o+d*t+c*r);M.N.append(c*nr+d*nt_);M.U.append(uv)
    for i in range(m-1):
        for k in range(n):
            a0=k0+i*n+k;a1=k0+i*n+(k+1)%n;b0=k0+(i+1)*n+k;b1=k0+(i+1)*n+(k+1)%n;M.I.extend([a0,b0,a1,a1,b0,b1])
def torus(M,R,r,uv,ns=72,nm=16,zc=0.):
    k0=len(M.P)
    for i in range(ns):
        a=2*math.pi*i/ns;c=np.array([math.cos(a),math.sin(a),0])
        for j in range(nm):
            b=2*math.pi*j/nm;nn=c*math.cos(b)+np.array([0,0,math.sin(b)]);M.P.append(c*R+nn*r+[0,0,zc]);M.N.append(nn);M.U.append(uv)
    for i in range(ns):
        for j in range(nm):
            a=k0+i*nm+j;b=k0+((i+1)%ns)*nm+j;c=k0+((i+1)%ns)*nm+(j+1)%nm;d=k0+i*nm+(j+1)%nm;M.I.extend([a,c,b,a,d,c])
def box(M,c,sx,sy,sz,uv):
    k0=len(M.P);h=np.array([sx,sy,sz])/2
    for ax in range(3):
        for sg in (-1,1):
            n=np.zeros(3);n[ax]=sg;a1=(ax+1)%3;a2=(ax+2)%3;k=len(M.P)
            for s1,s2 in ((-1,-1),(1,-1),(1,1),(-1,1)):
                q=np.zeros(3);q[ax]=sg*h[ax];q[a1]=s1*h[a1];q[a2]=s2*h[a2];M.P.append(np.asarray(c)+q);M.N.append(n);M.U.append(uv)
            M.I.extend([k,k+1,k+2,k,k+2,k+3] if sg>0 else [k,k+2,k+1,k,k+3,k+2])
# ---- rueda nueva (marco local: eje z hacia quien viaja): aro de madera de sección redonda, ocho radios torneados con puños que sobresalen, virolas y cubo de latón
W=Ms()
torus(W,.15,.019,uvMad,ns=72,nm=16)                        # aro
torus(W,.066,.0115,uvLat,ns=40,nm=10)                       # aro interior de latón
revolve(W,[(0,-.034),(.028,-.034),(.04,-.028),(.044,-.012),(.044,.016),(.04,.026),(.03,.034),(.02,.044),(.01,.054),(0,.058)],(0,0,0),(0,0,1),uvLat,28)   # cubo
revolve(W,[(.0,.052),(.017,.052),(.019,.058),(.014,.066),(.0,.07)],(0,0,0),(0,0,1),uvLat,16)   # tuerca frontal abombada
for k in range(8):
    a=2*math.pi*k/8;d=np.array([math.cos(a),math.sin(a),0])
    spoke=[(0,.03),(.014,.04),(.0165,.06),(.0115,.085),(.0095,.11),(.0105,.13),(.0175,.145),(.0175,.155),(.0115,.166),(.0105,.19),(.0155,.205),(.024,.222),(.027,.238),(.022,.254),(.012,.264),(0,.268)]
    revolve(W,spoke,(0,0,0),d,uvMad,16)                      # radio torneado que acaba en puño
    revolve(W,[(.0215,.128),(.0255,.134),(.0255,.164),(.0215,.17)],(0,0,0),d,uvLat,18)    # virola de latón a cada lado del aro
    revolve(W,[(.0125,.178),(.0185,.182),(.0185,.19),(.0125,.194)],(0,0,0),d,uvLat,14)      # anillo de latón bajo el puño
# ---- consola: zócalo de madera sobre el larguero, base y columna de latón torneada y rótula
C=Ms();Y=np.array([0,1,0.]);base0=np.array([T[0],-.42,-1.015]);base=base0+np.array([0,.05,0])
box(C,base0+np.array([0,.025,0]),.2,.05,.15,uvMad)
for q in range(4):
    an=math.pi/4+q*math.pi/2;revolve(C,[(0,0),(.011,0),(.011,.008),(.006,.012),(0,.012)],base+np.array([math.cos(an)*.06,.012,math.sin(an)*.06]),Y,uvHie,10)
revolve(C,[(0,0),(.078,0),(.078,.012),(.066,.016),(.052,.022),(0,.022)],base,Y,uvLat,24)
top=K[1]-base[1]-.012
revolve(C,[(.0,.02),(.04,.02),(.036,.05),(.03,.09),(.027,top-.03),(.036,top-.012),(.0,top-.012)],base,Y,uvHie,20)
for t_ in (.05,top*.55):revolve(C,[(0,t_),(.043,t_),(.043,t_+.014),(0,t_+.014)],base,Y,uvLat,20)
Kc=np.array([base[0],K[1],base[2]]);revolve(C,[(0,-.045),(.034,-.045),(.046,-.02),(.046,.02),(.034,.045),(0,.045)],Kc,AX,uvLat,20)
def pack(M,tr):   # a coordenadas locales del nodo (x_local = S^-1 · R^T · (x - T)); tr=True: vienen en coordenadas del vehículo
    P=np.array(M.P);N=np.array(M.N)
    if tr:P=((P-T)@R)/S;N=N@R
    N=N/np.linalg.norm(N,axis=1)[:,None];return P,N,np.array(M.U),np.array(M.I)
def setmesh(name,M,tr):
    pr=mesh[name]['primitives'][0];A=pr['attributes'];P,N,U,I=pack(M,tr)
    A['POSITION']=add_view(j,b,P.astype('<f4'),5126,'VEC3',34962);A['NORMAL']=add_view(j,b,N.astype('<f4'),5126,'VEC3',34962);A['TEXCOORD_0']=add_view(j,b,U.astype('<f4'),5126,'VEC2',34962)
    pr['indices']=add_view(j,b,I.astype('<u4'),5125,'SCALAR',34963)
setmesh('timon.001',W,False)
# el tocón viejo de timon_base.001 se conserva (brida atornillada y escuadras) y se le suma la consola
Pb2=Ms();Pb2.P=list(Pb);Pb2.N=list(Nb);Pb2.U=list(Ub);Pb2.I=list(Ib.reshape(-1))
Cp,Cn,Cu,Ci=pack(C,True);pr=mesh['timon_base.001']['primitives'][0];A=pr['attributes']
newP=np.vstack([Pb,Cp]);newN=np.vstack([Nb,Cn]);newU=np.vstack([Ub,Cu]);newI=np.concatenate([Ib.reshape(-1),Ci+len(Pb)])
A['POSITION']=add_view(j,b,newP.astype('<f4'),5126,'VEC3',34962);A['NORMAL']=add_view(j,b,newN.astype('<f4'),5126,'VEC3',34962);A['TEXCOORD_0']=add_view(j,b,newU.astype('<f4'),5126,'VEC2',34962)
pr['indices']=add_view(j,b,newI.astype('<u4'),5125,'SCALAR',34963)
save(j,b,sys.argv[2]);print('ok',sys.argv[2],len(b),'timón:',len(W.P),'vértices; consola:',len(C.P))
