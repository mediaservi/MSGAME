# WILD WATERS v50.7 · parche del GLB (no hay texturas de Poly Haven para regenerar desde Blender). Sustituye la malla `timon` por una rueda de barco, añade `timon_base` (columna+brida atornillada al panel) y `adornos` (vuelo ondulado del toldo y cajas de grasa/ballestas de los bogies), sube los respaldos de los 4 asientos y quita del casco el eje viejo del timón.
# Uso: WW=<carpeta de trabajo> python3 wildwaters-timon-glb.py <salida.glb> <GLB de partida anterior al v50.7>   (solo numpy). Antes hay que pasar wildwaters-atlas.py, que deja lona_win.json en la carpeta de trabajo.
import os,sys,json,struct,math,numpy as np
WORK=os.environ.get('WW','/tmp/ww')
def load(p):
    d=open(p,'rb').read();l=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+l]);b=d[28+l:];return j,b
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];ct={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(b,ct,a['count']*n,v['byteOffset']+a.get('byteOffset',0)).reshape(a['count'],n)

import numpy as np
def stretch(pos):
    """respaldos más altos: sube y estira la mitad alta de los respaldos de los 4 asientos (coords three: x, y=arriba, z=-y_blender)"""
    p=pos.copy();x,y,z=p[:,0],p[:,1],p[:,2]
    yb=-z
    m=np.zeros(len(p),bool)
    for sx in (-.27,.27): m|=(np.abs(x-sx)<.26)&(yb>-.52)&(yb<-.38)
    m|=(np.abs(x)<.64)&(yb>-1.30)&(yb<-1.12)
    m&=(y>-.5)&(y<-.2)
    p[m,1]+=(y[m]+.5)*.4
    return p,m

SRC=sys.argv[2] if len(sys.argv)>2 else '/home/user/msgame/packs/onride/vehiculos/wildwaters/vehiculo.glb'
OUT=sys.argv[1] if len(sys.argv)>1 else WORK+'/new.glb'
# islas del atlas (u0,v0,u1,v1)
ISL0={'lona':(.4854,.4502,.4854,.4502)}
ISL={k:(((v[0]+v[2])/2-.0004),((v[1]+v[3])/2-.0004),((v[0]+v[2])/2+.0004),((v[1]+v[3])/2+.0004)) for k,v in {'madera':(.0674,.0298,.0703,.0327),'oscura':(.3799,.0659,.3828,.0688),'laton':(.9678,.1299,.9707,.1328),'hierro':(.8936,.0098,.8960,.0122)}.items()}
_w=json.load(open(WORK+'/lona_win.json'));ISL['lona']=(_w['u']-.0004,_w['v']-.0004,_w['u']+.0004,_w['v']+.0004)
class Mesh:
    def __init__(s): s.P=[];s.N=[];s.U=[];s.I=[]
    def add(s,P,N,mat,F):
        P=np.asarray(P,float);N=np.asarray(N,float);k=len(s.P);u0,v0,u1,v1=ISL[mat]
        # proyección plana suave dentro de la isla
        uu=(np.sin(P[:,0]*37+P[:,2]*23)*.5+.5);vv=(np.cos(P[:,1]*41+P[:,2]*17)*.5+.5)
        s.P+=list(P);s.N+=list(N);s.U+=[(u0+(u1-u0)*a,v0+(v1-v0)*b) for a,b in zip(uu,vv)]
        for f in F:
            a,b,c=f;n=np.cross(P[b]-P[a],P[c]-P[a]);m=(N[a]+N[b]+N[c])
            s.I+=[k+a,k+c,k+b] if n@m<0 else [k+a,k+b,k+c]
def basis(d):
    d=np.asarray(d,float);d/=np.linalg.norm(d);t=np.array([0,1,0.]) if abs(d[1])<.9 else np.array([1,0,0.])
    u=np.cross(d,t);u/=np.linalg.norm(u);v=np.cross(d,u);return u,v,d
def revolve(M,prof,o,d,mat,n=10,smooth=True):
    # prof: [(radio, t)] a lo largo de d desde o
    u,v,d=basis(d);o=np.asarray(o,float);P=[];N=[];F=[]
    m=len(prof)
    for i,(r,t) in enumerate(prof):
        # normal del perfil
        a=prof[max(0,i-1)];b=prof[min(m-1,i+1)];dr=b[0]-a[0];dt=b[1]-a[1];L=math.hypot(dr,dt) or 1;nr=dt/L;nt=-dr/L
        for k in range(n):
            ang=2*math.pi*k/n;c=u*math.cos(ang)+v*math.sin(ang);P.append(o+d*t+c*r);N.append(c*nr+d*nt)
    for i in range(m-1):
        for k in range(n):F.append((i*n+k,i*n+(k+1)%n,(i+1)*n+k));F.append((i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    # tapas
    for end,idx in ((0,0),(1,m-1)):
        r,t=prof[idx]
        if r>1e-6:
            k0=len(P);dn=-d if end==0 else d;P.append(o+d*t);N.append(dn)
            for k in range(n):
                ang=2*math.pi*k/n;c=u*math.cos(ang)+v*math.sin(ang);P.append(o+d*t+c*r);N.append(dn)
            for k in range(n):F.append((k0,k0+1+k,k0+1+(k+1)%n))
    M.add(P,N,mat,F)
def torus(M,R,r,mat,ns=32,nm=8,zc=0):
    P=[];N=[];F=[]
    for i in range(ns):
        a=2*math.pi*i/ns;c=np.array([math.cos(a),math.sin(a),0])
        for j in range(nm):
            b=2*math.pi*j/nm;nn=c*math.cos(b)+np.array([0,0,math.sin(b)]);P.append(c*R+nn*r+[0,0,zc]);N.append(nn)
    for i in range(ns):
        for j in range(nm):
            a=i*nm+j;b=((i+1)%ns)*nm+j;c=((i+1)%ns)*nm+(j+1)%nm;d=i*nm+(j+1)%nm;F+= [(a,b,c),(a,c,d)]
    M.add(P,N,mat,F)
def box(M,c,sx,sy,sz,mat,R=np.eye(3)):
    P=[];N=[];F=[]
    for ax in range(3):
        for sg in (-1,1):
            n=np.zeros(3);n[ax]=sg;a1=(ax+1)%3;a2=(ax+2)%3;k=len(P)
            for s1,s2 in ((-1,-1),(1,-1),(1,1),(-1,1)):
                p=np.zeros(3);p[ax]=sg*[sx,sy,sz][ax]/2;p[a1]=s1*[sx,sy,sz][a1]/2;p[a2]=s2*[sx,sy,sz][a2]/2;P.append(R@p+c);N.append(R@n)
            F+=[(k,k+1,k+2),(k,k+2,k+3)]
    M.add(P,N,mat,F)

def b3(M,c,d,mat):
    # caja a partir de coords blender (x, y, z) y dimensiones (dx, dy, dz)
    box(M,np.array([c[0],c[2],-c[1]]),d[0],d[2],d[1],mat)
def build_extras():
    E=Mesh();ZT=.5
    # --- vuelo ondulado del toldo (a ambos lados, tela de dos caras, cosido al borde del toldo)
    NS=9;K=4;ya=-1.46;yb_=.78;L=(yb_-ya)/NS
    for sx in (-1,1):
        P=[];N=[];F=[];nrm=np.array([sx,0,0.])
        for i in range(NS*K+1):
            y=ya+(yb_-ya)*i/(NS*K);yc=min(max(y,-1.32),.62);xe=sx*(Bf_(yc)+.05)*1.02
            ph=(i%K)/K;sc=abs(math.sin(math.pi*(i/K)));bot=ZT+.02-.07-.05*sc
            for z_ in (ZT+.03,bot): P.append([xe*1.0+sx*.004,z_,-y]);N.append(nrm)
        n=len(P)//2
        for i in range(n-1):
            a=2*i;F+=[(a,a+1,a+3),(a,a+3,a+2)]
        E.add(P,N,'lona',F)
        E.add(P,[-nrm]*len(P),'lona',[(f[0],f[2],f[1]) for f in F])
    # --- bogies: cajas de grasa en las puntas de los ejes, ballesta de 4 hojas y mordaza
    for y0 in (1.0,-.75):
        for sx in (-1,1):
            x=sx*.62
            for dy in (-.125,.125): b3(E,(x,y0+dy,-1.176),(.05,.085,.095),'hierro')
            for k in range(4): b3(E,(x,y0,-1.1215+k*.016),(.04,.36-k*.07,.014),'hierro')
            b3(E,(x,y0,-1.07),(.05,.05,.03),'laton')
    return E
def Bf_(y):
    u=(y-Y0_)/(Y1_-Y0_);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
    return .70*(.76+.24*sm(0,.3,u))*(1-.96*(max(0,u-.56)/.44)**2.1)
Y0_=-1.5;Y1_=1.9
def build():
    W=Mesh()   # rueda (en su marco local, eje = +z hacia quien viaja)
    hub=[(0,-.032),(.036,-.032),(.04,-.026),(.04,.026),(.036,.032),(.03,.038),(.018,.046),(0,.05)]
    revolve(W,hub,(0,0,0),(0,0,1),'laton',n=12)
    torus(W,.15,.0165,'madera',ns=32,nm=6)                       # aro de madera
    torus(W,.062,.011,'laton',ns=16,nm=5)                        # aro interior de latón que une los radios
    NSP=8
    for k in range(NSP):
        a=2*math.pi*k/NSP;d=np.array([math.cos(a),math.sin(a),0])
        pr=[(.0,.036),(.011,.04),(.0095,.085),(.0075,.12),(.0125,.15),(.0095,.2),(.0175,.214),(0,.228)]
        # perfil torneado: (radio, distancia)
        revolve(W,[(r,t) for r,t in pr],(0,0,0),d,'madera',n=6)
        revolve(W,[(.0185,.134),(.0185,.166)],(0,0,0),d,'laton',n=6)   # virola de latón en el aro
    # --- columna, fija al salpicadero (marco local de la rueda: z hacia el viajero; el salpicadero queda en z = -.155)
    C=Mesh()
    revolve(C,[(.0,-.03),(.021,-.03),(.021,-.115),(.0,-.115)],(0,0,0),(0,0,1),'hierro',n=14)   # columna
    revolve(C,[(.0,-.03),(.027,-.03),(.027,-.05),(.0,-.05)],(0,0,0),(0,0,1),'laton',n=14)   # collar bajo el cubo
    revolve(C,[(0,-.078),(.033,-.078),(.033,-.09),(0,-.09)],(0,0,0),(0,0,1),'laton',n=14)    # collarín arriba de la brida
    # brida atornillada al panel del salpicadero (cara a .103 del cubo, inclinada 16°: la brida se orienta a la normal del panel)
    nF=Rn.T@np.array([0,.218,.976]);nF/=np.linalg.norm(nF);o=np.array([0,0,-.103])
    uF,vF,_=basis(nF)
    revolve(C,[(0,-.008),(.066,-.008),(.066,.012),(.052,.015),(0,.015)],o,nF,'laton',n=16)
    for k in range(4):
        ang=math.pi/4+math.pi/2*k;p=o+(uF*math.cos(ang)+vF*math.sin(ang))*.05+nF*.015
        revolve(C,[(0,0),(.0085,0),(.0085,.005),(.005,.008),(0,.008)],p,nF,'hierro',n=6)
    for sg in (-1,1):   # escuadras de hierro de la columna a la brida
        box(C,(sg*.02,0,-.078),.007,.018,.05,'hierro')
        box(C,(0,sg*.02,-.078),.018,.007,.05,'hierro')
    return W,C
# panel del salpicadero (blender: normal hacia el viajero n=(0,-.976,.218)) -> three (0,.218,.976); eje de la rueda a=(0,.48,.877); nodo rotado -0.5 en x
th=-.5;Rn=np.array([[1,0,0],[0,math.cos(th),-math.sin(th)],[0,math.sin(th),math.cos(th)]])
def finish(W):
    return np.array(W.P,'<f4'),np.array(W.N,'<f4'),np.array(W.U,'<f4'),np.array(W.I,'<u2')
def write(name_mesh):
    j,b=load(SRC);bin_=bytearray(b)
    def push(arr,target):
        while len(bin_)%4:bin_.append(0)
        o=len(bin_);bin_.extend(arr.tobytes());j['bufferViews'].append({'buffer':0,'byteOffset':o,'byteLength':arr.nbytes,'target':target});return len(j['bufferViews'])-1
    def mesh(Mx,name):
        P,N,U,I=finish(Mx);ac=[]
        for arr,t,tp,tg in ((P,'VEC3',5126,34962),(N,'VEC3',5126,34962),(U,'VEC2',5126,34962),(I,'SCALAR',5123,34963)):
            bv=push(arr,tg);a={'bufferView':bv,'componentType':tp,'count':len(arr),'type':t}
            if t=='VEC3' and arr is P:a['min']=P.min(0).tolist();a['max']=P.max(0).tolist()
            j['accessors'].append(a);ac.append(len(j['accessors'])-1)
        j['meshes'].append({'name':name,'primitives':[{'attributes':{'POSITION':ac[0],'NORMAL':ac[1],'TEXCOORD_0':ac[2]},'indices':ac[3]}]});return len(j['meshes'])-1
    p=j['meshes'][2]['primitives'][0];pa=j['accessors'][p['indices']];pos=acc(j,b,p['attributes']['POSITION']);ix=acc(j,b,p['indices']).ravel().astype(np.uint16).copy()
    tc0=np.array(j['nodes'][6]['translation']);a=np.array([0,.48,.877]);rel=pos-tc0;t=rel@a;rad=np.linalg.norm(rel-np.outer(t,a),axis=1)
    near=(rad<.022)&(t>-.03)&(t<.175)           # eje de hierro del timón viejo (tubo r=.016, 0….16 hacia el viajero)
    tri=ix.reshape(-1,3);keep=~near[tri].all(1);keep[np.load(WORK+'/cene.npy')]=False;print('quita',int((~keep).sum()),'triángulos del eje viejo');ix2=tri[keep].ravel().astype('<u2')
    bv=push(ix2,34963);pa['bufferView']=bv;pa['count']=len(ix2)
    ps,_=stretch(pos.astype(float));pb=push(ps.astype('<f4'),34962);pacc=j['accessors'][p['attributes']['POSITION']];pacc['bufferView']=pb;pacc['min']=ps.min(0).tolist();pacc['max']=ps.max(0).tolist()
    W,C=build();E=build_extras();mw=mesh(W,'timon.001');mc=mesh(C,'timon_base.001');me=mesh(E,'adornos.001')
    q=[math.sin(th/2),0,0,math.cos(th/2)]
    tc=j['nodes'][6]['translation']
    assert j['nodes'][6]['name']=='timon'
    j['nodes'][6]['mesh']=mw;j['nodes'][6]['rotation']=q
    j['nodes'].append({'name':'timon_base','mesh':mc,'translation':tc,'rotation':q})
    j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
    j['nodes'].append({'name':'adornos','mesh':me});j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
    j['buffers'][0]['byteLength']=len(bin_)
    used=sorted({a['bufferView'] for a in j['accessors']});mp={}
    nb=bytearray();nbv=[]
    for i in used:
        v=j['bufferViews'][i];
        while len(nb)%4:nb.append(0)
        mp[i]=len(nbv);nbv.append({'buffer':0,'byteOffset':len(nb),'byteLength':v['byteLength'],'target':v.get('target',34962)});nb.extend(bytes(bin_[v['byteOffset']:v['byteOffset']+v['byteLength']]))
    for a in j['accessors']:a['bufferView']=mp[a['bufferView']]
    j['bufferViews']=nbv;bin_=nb;j['buffers'][0]['byteLength']=len(bin_)
    js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
    while len(bin_)%4:bin_.append(0)
    out=b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(bin_))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(bin_))+b'BIN\0'+bytes(bin_)
    open(OUT,'wb').write(out);print('tris',len(W.I)//3,len(C.I)//3,len(E.I)//3,'total',(len(W.I)+len(C.I)+len(E.I)+len(ix2)+1692+564*0)//3,'old timon 564? ',OUT)
write(0)
