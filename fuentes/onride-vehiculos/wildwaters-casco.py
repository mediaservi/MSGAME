# WILD WATERS v52.6 · interior del casco con tablones, cuadernas y clavos; panel de proa nuevo unido al casco con marco; timón apartado del casco.
# Sin Blender (no hay bpy ni texturas CC0): numpy + Pillow + scipy sobre el GLB de la v50.7/52.5 y sus atlas.
# Uso: python3 wildwaters-casco.py <glb_entrada> <color_in.png> <orm_in.png> <normal_in.png> <carpeta_salida>
#   (los PNG de entrada salen de decodificar los KTX2 actuales; ver LEEME.md). Deja vehiculo.glb, color.png, orm.png, normal.png en la carpeta de salida;
#   pasarlos a KTX2 con ktx2.mjs (nombres <id>_color.png…).
# Qué hace:
#  1. Los triángulos de la cara interior del casco (los del casco con normal hacia el eje) se sacan del atlas y se vuelven a desplegar (ring a ring, u = largo del casco, v = arco desde la borda)
#     a 400 px/m en islas nuevas en el espacio libre del atlas (antes ~180 px/m), pintadas en 2D: tablones, juntas a tope, clavos, vetas, pintura turquesa descascarillada; relieve en la normal.
#  2. Cuadernas (costillas) de madera sobre el interior, de la borda a la cubierta.
#  3. El panel de proa (salpicadero) se rehace: losa inclinada como la vieja pero que entra 2,5 cm en el casco por los dos lados (sin borde flotante), con larguero, jambas y zócalo de madera; cara pintada en una isla nueva a 720 px/m (rombos dibujados con antialiasing).
#  4. El timón (y su base) se corre de x = -0,27 a -0,12: el aro ya no roza la borda izquierda.
import sys,json,struct,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.interpolate import LinearNDInterpolator,NearestNDInterpolator
from scipy.ndimage import binary_dilation,gaussian_filter
GLB,CIN,OIN,NIN,OUT=sys.argv[1:6]
H=2048;PAD=6;DH=400.0;DP=720.0
def load(p):
    d=open(p,'rb').read();l=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+l]);b=d[28+l:];return j,b
def acc(j,b,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];ct={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(b,ct,a['count']*n,v['byteOffset']+a.get('byteOffset',0)).reshape(a['count'],n)
j,b=load(GLB)
MP=j['meshes'][2]['primitives'][0];A=MP['attributes']
pos=acc(j,b,A['POSITION']).astype(float);nor=acc(j,b,A['NORMAL']).astype(float);uv=acc(j,b,A['TEXCOORD_0']).astype(float);T=acc(j,b,MP['indices']).astype(int).reshape(-1,3)
col=np.array(Image.open(CIN).convert('RGB')).astype(np.float32)/255
orm=np.array(Image.open(OIN).convert('RGB')).astype(np.float32)/255
nrm=np.array(Image.open(NIN).convert('RGB')).astype(np.float32)/255
P=pos[T];cr=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n=cr/(np.linalg.norm(cr,axis=1,keepdims=True)+1e-12);c=P.mean(1)
# --- componentes soldados (para localizar casco y panel)
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
key=np.round(pos*1e4).astype(int);_,inv=np.unique(key,axis=0,return_inverse=True);Tw=inv[T];nv=inv.max()+1
g=coo_matrix((np.ones(2*len(T)),(np.r_[Tw[:,0],Tw[:,1]],np.r_[Tw[:,1],Tw[:,2]])),shape=(nv,nv));_,lab=connected_components(g,directed=False);tl=lab[Tw[:,0]]
# casco = componente con más triángulos; panel = componente de ~108 triángulos de x ±0,55, y -0,79…-0,45, z -1,04…-0,92
sizes=np.bincount(tl);hull=None;panel=None
for k in range(len(sizes)):
    m=tl==k;v=P[m].reshape(-1,3)
    if sizes[k]>1500 and v[:,0].min()<-.7 and v[:,2].min()<-1.8 and v[:,1].min()<-1.1 and v[:,1].max()<-.3: hull=k
    if sizes[k]==108 and abs(v[:,0].min()+.549)<.01 and abs(v[:,1].min()+.79)<.02 and abs(v[:,2].min()+1.04)<.02 and abs(v[:,1].max()+.45)<.02: panel=k
assert hull is not None and panel is not None,(hull,panel)
sx=np.sign(c[:,0]);inn=(tl==hull)&((n[:,0]*sx<-.15)|(n[:,1]>.5))&(np.abs(c[:,0])>.15)
rem=inn|(tl==panel)
print('casco',hull,'panel',panel,'interior',inn.sum(),'tris')
# --- ocupación del atlas sin lo que se rehace
def raster(tris,pad=0):
    im=Image.new('L',(H,H),0);d=ImageDraw.Draw(im)
    for t in tris: d.polygon([tuple(uv_all[k]*H) for k in t],fill=255)
    return np.array(im)>0
uv_all=uv.copy()
occ_keep=np.zeros((H,H),bool);occ_old=np.zeros((H,H),bool)
# otras mallas del GLB que comparten atlas
others=[]
for mi,m in enumerate(j['meshes']):
    p=m['primitives'][0];u2=acc(j,b,p['attributes']['TEXCOORD_0']).astype(float);t2=acc(j,b,p['indices']).astype(int).reshape(-1,3)
    if mi==2:
        uv_all=u2;occ_keep|=raster(T[~rem]);occ_old|=raster(T[rem])
    else:
        uv_all=u2;occ_keep|=raster(t2)
occ_keep_d=binary_dilation(occ_keep,iterations=3)
freed=occ_old&~occ_keep_d
# limpia lo liberado (más fácil de comprimir): color gris oscuro, normal plana, ORM neutro
col[freed]=[.12,.1,.08];orm[freed]=[1,.8,0];nrm[freed]=[.5,.5,1]
busy=binary_dilation(occ_keep,iterations=PAD+3);HH=3072;busy=np.vstack([busy,np.zeros((HH-H,H),bool)])
def place(w,h):
    """primer hueco libre (en orden de filas) para un rectángulo w×h en el atlas; lo marca ocupado"""
    global busy
    I=np.zeros((HH+1,H+1),np.int64);I[1:,1:]=busy.cumsum(0).cumsum(1)
    S=I[h:,w:]-I[:-h,w:]-I[h:,:-w]+I[:-h,:-w]
    ok=np.argwhere(S==0)
    if len(ok)==0: raise SystemExit('sin hueco para %dx%d'%(w,h))
    # prefiere abajo-izquierda (zona más libre del atlas): mayor y, menor x
    k=np.lexsort((ok[:,1],ok[:,0]))[0];y,x=ok[k];busy[y:y+h,x:x+w]=True;return int(x),int(y)
# --- ruido
rs=np.random.RandomState(7);TAB=rs.rand(256,256).astype(np.float32)
def vn(x,y,seed=0):
    x=np.asarray(x,float)+seed*17.3;y=np.asarray(y,float)+seed*31.7;xi=np.floor(x);yi=np.floor(y);fx=x-xi;fy=y-yi
    fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);xi=xi.astype(int)%256;yi=yi.astype(int)%256
    a=TAB[yi,xi];b_=TAB[yi,(xi+1)%256];c_=TAB[(yi+1)%256,xi];d_=TAB[(yi+1)%256,(xi+1)%256]
    return (a*(1-fx)+b_*fx)*(1-fy)+(c_*(1-fx)+d_*fx)*fy
def hsh(a,seed=0):
    a=np.asarray(a,float)*12.9898+seed*78.233;return (np.sin(a)*43758.5453)%1.0
sm=lambda a,b_,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b_-a),0,1))
def srgb2lin(x):return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
# --- normal desde altura (h en m aprox., gx = d/du por m, gy = d/dv)
def normal_from(Hm,D,k=1.0):
    gy,gx=np.gradient(Hm);gx*=D;gy*=D  # pendiente (m/m)
    nx=-gx*k;ny=-gy*k;nz=np.ones_like(nx);l=np.sqrt(nx*nx+ny*ny+nz*nz);return np.stack([nx/l*.5+.5,ny/l*.5+.5,nz/l*.5+.5],-1)
def blit(img,arr,x,y):
    h,w=arr.shape[:2];img[y:y+h,x:x+w]=arr
# --- pintura de tablones del casco (u, s en metros; s ya es el arco real desde la borda)
HP=.108
def paint_planks(u,s,seed):
    k=np.floor(s/HP);f=s/HP-k
    # tablas: cada hilada tiene su desfase y su largo
    L=1.15+.55*hsh(k,seed+1);off=3.0*hsh(k,seed+2);mseg=np.floor((u-off)/L);ju=(u-off)-mseg*L   # ju = distancia al inicio del tablón
    tid=k*131+mseg*17+seed
    shade=.80+.34*hsh(tid,3)
    tone=hsh(tid,5)
    grain=vn(u*2.6+mseg*5.1,s*95+k*3.3,seed)*.55+vn(u*9,s*320,seed+4)*.45
    grain2=vn(u*1.3+mseg*9,s*30+k,seed+8)
    gap=np.minimum(f,1-f)*HP   # distancia al borde de tabla (m)
    joint=np.minimum(ju,L-ju)  # distancia a la junta a tope
    # madera
    wood=np.array([.47,.31,.19])*(1+.0*tone[...,None])
    wood=wood*(shade*(.88+.30*grain)*(.9+.2*grain2))[...,None]
    wood=wood+np.array([.05,.025,0])*(tone[...,None]-.5)*2
    # pintura turquesa en la parte alta, descascarillada
    pa=sm(.34,.07,s+ (vn(u*5,s*40,seed+11)-.5)*.30+(grain-.5)*.12)   # 1 arriba -> 0 abajo
    pa=np.clip(pa*(1-.9*sm(.0,.012,gap)*0)+ .0,0,1)
    chip=sm(.55,.75,vn(u*14,s*60,seed+13)*.6+vn(u*40,s*160,seed+14)*.4+.35*(1-sm(0,.03,gap))+.25*(1-sm(0,.05,joint)))
    paint=pa*(1-chip*.85)
    mint=np.array([.17,.47,.42])*(.86+.22*hsh(tid,9))[...,None]*(.94+.1*grain)[...,None]
    cc=wood*(1-paint[...,None])+mint*paint[...,None]
    # intemperie: más oscuro y verdoso hacia el fondo
    dk=1-.42*sm(.28,.62,s)
    cc=cc*dk[...,None]
    # juntas entre tablas y a tope
    ln=(1-sm(.0016,.0075,gap))   # 1 en el hueco
    lj=(1-sm(.0012,.0045,joint))*(1-ln)
    cc=cc*(1-.55*ln[...,None])*(1-.45*lj[...,None])
    # clavos: dos por extremo de tablón, a ±2 cm de la junta, y cada 18 cm bajo la borda
    nailm=np.zeros_like(s);nh=np.zeros_like(s)
    for jc in (0,1):
        uj=np.where(jc==0,ju,L-ju)
        for sgn_,ff in ((0,.28),(1,.72)):
            du=uj-.032;dv=(f-ff)*HP
            r=np.sqrt(du*du+dv*dv);nh=np.maximum(nh,np.clip(1-(r/.0055)**2,0,1));nailm=np.maximum(nailm,1-sm(.0033,.0050,r))
    rl=np.where(k==0,1.,0.);du=((u+.09)%.18)-.09;dv=(s-.04)
    r=np.sqrt(du*du+dv*dv);rl_h=np.clip(1-(r/.0055)**2,0,1)*rl;nh=np.maximum(nh,rl_h);nailm=np.maximum(nailm,rl*(1-sm(.0033,.0050,r)))
    cc=cc*(1-nailm[...,None])+np.array([.18,.17,.16])*nailm[...,None]
    cc=cc+.12*np.clip(nh-.6,0,1)[...,None]*0
    # relieve (m)
    Hm=.0035*(1-ln)*(.85+.15*sm(0,.02,gap))+.0006*grain-.0012*lj+.0016*nh
    Hm=Hm-.0020*ln
    ao=1-.65*ln-.35*lj;ao=ao*(1-.3*sm(.3,.62,s))
    rough=np.where(paint>.5,.55,.82)*(1-.25*nailm)+.0;met=.75*nailm
    return np.clip(cc,0,1),np.stack([np.clip(ao,0,1),np.clip(rough,0,1),np.clip(met,0,1)],-1),Hm
# --- despliegue del interior del casco
SC=.52;CMP=.15
def vmap(s):return np.where(s<SC,s,SC+(s-SC)*CMP)
def smap(v):return np.where(v<SC,v,SC+(v-SC)/CMP)
newV=[];newN=[];newU=[];newT=[]   # vértices nuevos (pos,normal,uv) y triángulos (índices globales)
base=len(pos)
inner_pts=[]
def add_verts(p,nn,uvs):
    k=len(newV)+base;newV.extend(p);newN.extend(nn);newU.extend(uvs);return k
chunks_info=[]
for sgn in (-1,1):
    mk=inn&(np.sign(c[:,0])==sgn);vi=np.unique(T[mk]);v=pos[vi]
    order=np.argsort(v[:,2]);zs=v[order,2];ids=[];g0=0;cur=zs[0]
    for z in zs:
        if z-cur>.03:g0+=1
        cur=z;ids.append(g0)
    ring=np.zeros(len(v),int);ring[order]=ids;nr=ring.max()+1
    s=np.zeros(len(vi));zm=np.zeros(nr);ref=np.zeros((nr,3))
    for r in range(nr):
        m=np.where(ring==r)[0];zm[r]=v[m,2].mean();o=m[np.argsort(-v[m,1],kind='stable')]
        Q=v[o];cs=np.cumsum(np.r_[0,np.linalg.norm(np.diff(Q,axis=0),axis=1)]);s[o]=cs;ref[r]=[np.interp(.15,cs,Q[:,q]) for q in range(3)]
    U=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ref,axis=0),axis=1))];uu=np.interp(v[:,2],zm,U)
    for q,vv in enumerate(vi): pass
    info={int(a):(uu[i],s[i],ring[i]) for i,a in enumerate(vi)}
    # puntos para el panel (|x| interior en y,z) del lado izquierdo
    if sgn==-1: inner_pts=np.c_[v[:,1],v[:,2],-v[:,0]]
    # trozos de ~1,2 m en u
    ncut=3;cuts=[0]
    for q in range(1,ncut): cuts.append(int(np.argmin(np.abs(U-U[-1]*q/ncut))))
    cuts.append(nr-1)
    tris=T[mk];trr=np.array([min(info[int(a)][2] for a in t) for t in tris])
    for ci in range(ncut):
        a_,b_=cuts[ci],cuts[ci+1];sel=(trr>=a_)&(trr<b_) if ci<ncut-1 else (trr>=a_)
        u0=U[a_]-.0;u1=U[min(b_,nr-1)] if ci<ncut-1 else U[-1]
        vmax=float(vmap(s.max()))
        w=int(math.ceil((u1-u0)*DH))+2*PAD;h=int(math.ceil(vmax*DH))+2*PAD
        chunks_info.append(dict(sgn=sgn,tris=tris[sel],info=info,u0=u0,u1=u1,vmax=vmax,w=w,h=h))
print('trozos',[(c_['w'],c_['h']) for c_ in chunks_info])
# panel y rect
PW=int(1.2*DP)+2*PAD;PHm=.42;PH=int(PHm*DP)+2*PAD
TW,TH=256+2*PAD,128+2*PAD
# primero lo grande
jobs=[('panel',PW,PH)]+[('hull%d'%i,c_['w'],c_['h']) for i,c_ in enumerate(chunks_info)]+[('tabla',TW,TH)]
jobs.sort(key=lambda t:-t[1]*t[2]);pl={}
for nm,w,h in jobs: pl[nm]=place(w,h);print('isla',nm,w,h,'en',pl[nm])
HF=max(2048,int(math.ceil(max(pl[nm][1]+hh for nm,ww_,hh in jobs)/16.0)*16))
print('atlas',H,'x',HF)
ext=HF-H
if ext>0:
    col=np.vstack([col,np.broadcast_to(np.array([.12,.1,.08],np.float32),(ext,H,3))]);orm=np.vstack([orm,np.broadcast_to(np.array([1,.8,0],np.float32),(ext,H,3))]);nrm=np.vstack([nrm,np.broadcast_to(np.array([.5,.5,1],np.float32),(ext,H,3))])
# pinta trozos del casco
Hhull=np.zeros((H,H),np.float32)
for i,ci in enumerate(chunks_info):
    x0,y0=pl['hull%d'%i];w,h=ci['w'],ci['h']
    gx,gy=np.meshgrid((np.arange(w)+.5-PAD)/DH+ci['u0'],(np.arange(h)+.5-PAD)/DH)
    s_=smap(np.clip(gy,0,ci['vmax']+PAD/DH));cc,oo,Hm=paint_planks(gx,s_,ci['sgn']*3+1)
    if True:
        # los lados izquierdo y derecho no deben ser espejo exacto
        pass
    blit(col,cc.astype(np.float32),x0,y0);blit(orm,oo.astype(np.float32),x0,y0);blit(nrm,normal_from(Hm,DH,1.0).astype(np.float32),x0,y0)
    # uv de los vértices del trozo
    mapv={}
    for t in ci['tris']:
        for a in t:
            a=int(a)
            if a not in mapv:
                uu_,ss_,_=ci['info'][a];px=x0+PAD+(uu_-ci['u0'])*DH;py=y0+PAD+float(vmap(ss_))*DH
                mapv[a]=add_verts([pos[a]],[nor[a]],[(px/H,py/HF)])
    for t in ci['tris']: newT.append([mapv[int(a)] for a in t])
# --- tabla de madera (para marco, larguero y cuadernas)
x0,y0=pl['tabla'];w,h=TW,TH
gx,gy=np.meshgrid((np.arange(w)+.5-PAD)/DH,(np.arange(h)+.5-PAD)/DH)
tcc,too,tH=paint_planks(np.clip(gx,0,.64)+0.0,np.clip(gy,0,.32)+.46,21)
# un poco más oscura y sin juntas fuertes
blit(col,(tcc*.92).astype(np.float32),x0,y0);blit(orm,too.astype(np.float32),x0,y0);blit(nrm,normal_from(tH,DH,1.0).astype(np.float32),x0,y0)
TABU=lambda a,b_:((x0+PAD+(.03+.94*a)*256)/H,(y0+PAD+(.06+.88*b_)*128)/HF)
# --- relleno de la parte interior de la hoja de los clavos de las cuadernas en la tabla: ya salen por las juntas
# --- panel
B0=np.array([-.782,-.945]);dd=np.array([.9774,-.2105]);nn_=np.array([.2105,.9774])
def yz(h_,nq):return B0+dd*h_+nn_*nq
ip=LinearNDInterpolator(inner_pts[:,:2],inner_pts[:,2]);ipn=NearestNDInterpolator(inner_pts[:,:2],inner_pts[:,2])
def xin(y_,z_):
    r=ip(y_,z_);r=np.where(np.isnan(r),ipn(y_,z_),r);return r
EMB=.025;HB=-.075;HT=.3325
def xend(h_,nq):
    y_,z_=yz(h_,nq);return xin(y_,z_)+EMB
verts=[];tri2=[]
def addq(p,nm,uvs,flip=False):
    k=add_verts(p,[nm]*len(p),uvs);return k
def quadstrip(rows,front):
    """rows: lista de (h, xl, xr); cara de losa a n=±: devuelve triángulos"""
    pass
# cara delantera y trasera: rejilla de 9 filas × 2 columnas
hs=np.linspace(HB,HT,9)
Wm=1.2;Hv=PHm;PXY=pl['panel']
def uv_panel(x_,h_):
    return ((PXY[0]+PAD+(x_+.6)*DP)/H,(PXY[1]+PAD+(.35-h_)*DP)/HF)
for face,nq,nmv in ((1,.022,nn_),(-1,-.020,-nn_)):
    idx=[]
    for hh in hs:
        xe=float(xend(hh,nq));y_,z_=yz(hh,nq)
        pl_=[(-xe,y_,z_),(xe,y_,z_)]
        for (x_,yy,zz) in pl_:
            if face==1: u_=uv_panel(x_,hh)
            else: u_=TABU(((x_+.6)/1.2)%1,(hh-HB)/(HT-HB))
            idx.append(add_verts([[x_,yy,zz]],[[0,nmv[0],nmv[1]]],[u_]))
    for r in range(len(hs)-1):
        a,b_,c_,d_=idx[2*r],idx[2*r+1],idx[2*r+2],idx[2*r+3]
        # orientación: cara delantera mira +z (hacia el viajero)
        if face==1: newT.append([a,b_,d_]);newT.append([a,d_,c_])
        else: newT.append([a,d_,b_]);newT.append([a,c_,d_])
# cajas (marco)
def box(cen,ax,hs_,tile=True):
    cen=np.array(cen,float);E=[np.array(a,float) for a in ax]
    faces=[(0,1,2,1),(0,1,2,-1),(1,2,0,1),(1,2,0,-1),(2,0,1,1),(2,0,1,-1)]
    for (i,j_,k_,sg) in faces:
        # cara con normal sg*E[k_], ejes i,j_
        nvec=E[k_]*sg;c0=cen+nvec*hs_[k_]
        corners=[(-1,-1),(1,-1),(1,1),(-1,1)];pp=[]
        for (a,b_) in corners: pp.append(c0+E[i]*a*hs_[i]+E[j_]*b_*hs_[j_])
        # alinea el orden con la normal
        o=np.cross(pp[1]-pp[0],pp[2]-pp[0])
        big=0 if hs_[i]>=hs_[j_] else 1
        uvs=[]
        for (a,b_) in corners:
            ua=(a+1)/2;vb=(b_+1)/2
            uvs.append(TABU(ua,vb) if big==0 else TABU(vb,ua))
        k=add_verts([list(q) for q in pp],[list(nvec)]*4,uvs)
        if o@nvec>0: newT.append([k,k+1,k+2]);newT.append([k,k+2,k+3])
        else: newT.append([k,k+2,k+1]);newT.append([k,k+3,k+2])
ex=np.array([1.,0,0]);ed=np.array([0,dd[0],dd[1]]);en=np.array([0,nn_[0],nn_[1]])
# larguero de remate (cubre el canto superior, sobresale 2 cm por delante y por detrás)
htop=HT+.004;xe_top=float(xend(HT,0))
yc,zc=yz(HT+.0125,0);box([0,yc,zc],[ex,ed,en],[xe_top+.005,.0175,.042])
# zócalo
yc,zc=yz(HB+.025,.0);xz=float(xend(HB+.03,0));box([0,yc,zc],[ex,ed,en],[xz,.027,.034])
# jambas (marco de las uniones con el casco), a cada lado
for sg in (-1,1):
    xm=float(xend(.12,0));yc,zc=yz((HB+HT)/2,0);xc=sg*(xm-.027)
    box([xc,yc,zc],[ex,ed,en],[.034,(HT-HB)/2+.012,.033])
# --- cara pintada del panel
def paint_panel(px,py):
    w_,h_=px.shape[1],px.shape[0]
    X=(px+.5-PAD)/DP-.6;Hh=.35-(py+.5-PAD)/DP
    # tablas
    BH=.105;kb=np.floor((Hh+.07)/BH);fb=((Hh+.07)/BH)-kb;gap=np.minimum(fb,1-fb)*BH
    grain=vn(X*2.5+kb*4.1,Hh*110,31)*.55+vn(X*9,Hh*330,32)*.45
    tid=kb*7.3
    base=np.array([.15,.50,.47])*(.90+.16*hsh(tid,3)[...,None])
    base=base*(.92+.16*grain)[...,None]
    # supersample del dibujo
    S=4;im=Image.new('RGBA',(w_*S,h_*S),(0,0,0,0));d=ImageDraw.Draw(im)
    P4=lambda x_,h_:((x_+.6)*DP*S+PAD*S,(.35-h_)*DP*S+PAD*S)
    CORAL=(226,88,58,255);CREAM=(246,226,186,255);TEAL=(22,118,120,255);ORA=(250,168,52,255);DEEP=(176,52,40,255)
    def lozenge(xc,hc,a,b_):
        for (ins,colr) in ((0,CORAL),(.15,CREAM),(.28,TEAL),(.46,ORA),(.68,DEEP)):
            f=1-ins;d.polygon([P4(xc,hc+b_*f),P4(xc+a*f,hc),P4(xc,hc-b_*f),P4(xc-a*f,hc)],fill=colr)
        d.ellipse([P4(xc-.008,hc+.008),P4(xc+.008,hc-.008)],fill=CREAM)
    for xc in (-.44,-.22,0,.22,.44,.66,-.66): lozenge(xc,.165,.105,.115)
    for xc in (-.33,-.11,.11,.33,.55,-.55):
        for (ins,colr) in ((0,CORAL),(.4,CREAM)):
            f=1-ins;d.polygon([P4(xc,.165+.052*f),P4(xc+.048*f,.165),P4(xc,.165-.052*f),P4(xc-.048*f,.165)],fill=colr)
    # franjas y dientes de sierra
    d.rectangle([P4(-.7,.292),P4(.7,.272)],fill=CORAL);d.rectangle([P4(-.7,.274),P4(.7,.268)],fill=CREAM)
    d.rectangle([P4(-.7,.062),P4(.7,.04)],fill=CORAL);d.rectangle([P4(-.7,.066),P4(.7,.060)],fill=CREAM)
    xs=-.72
    while xs<.72:
        d.polygon([P4(xs,.04),P4(xs+.045,.04),P4(xs+.0225,-.02)],fill=CORAL);d.polygon([P4(xs+.045,.04),P4(xs+.09,.04),P4(xs+.0675,-.02)],fill=CREAM);xs+=.09
    d.rectangle([P4(-.7,-.0200),P4(.7,-.075)],fill=(60,40,28,255))   # zócalo oscuro bajo los dientes
    pat=im.resize((w_,h_),Image.LANCZOS);pa=np.array(pat).astype(np.float32)/255
    al=pa[...,3:4];prgb=pa[...,:3]/np.maximum(al,1e-4)
    # desgaste de pintura: se ve la madera en zonas picadas
    wear=sm(.66,.80,vn(X*14,Hh*14,41)*.5+vn(X*60,Hh*60,42)*.5+.25*(1-sm(0,.012,gap)))*(1-.8*al[...,0])   # el fondo se pica; los rombos casi no
    wood=np.array([.45,.30,.19])*(.85+.25*grain)[...,None]
    base2=base*(1-wear[...,None]*.8)+wood*wear[...,None]*.8
    out=base2*(1-al*(1-wear[...,None]*.55))+prgb*al*(1-wear[...,None]*.55)
    out=out*(.9+.2*grain)[...,None]
    ln=1-sm(.0010,.0050,gap)
    out=out*(1-.42*ln[...,None])
    Hm=.003*(1-ln)-.0016*ln+.0006*grain
    ao=1-.6*ln
    rough=np.full_like(ao,.6)+.2*wear;met=np.zeros_like(ao)
    return np.clip(out,0,1),np.stack([ao,np.clip(rough,0,1),met],-1),Hm
xp,yp=pl['panel'];pxg,pyg=np.meshgrid(np.arange(PW),np.arange(PH))
pc,po,pH=paint_panel(pxg.astype(float)[None][0],pyg.astype(float)) if False else paint_panel(pxg.astype(float),pyg.astype(float))
blit(col,pc.astype(np.float32),xp,yp);blit(orm,po.astype(np.float32),xp,yp);blit(nrm,normal_from(pH,DP,1.0).astype(np.float32),xp,yp)
# --- cuadernas (costillas) de madera sobre el interior: de la borda a la cubierta
ribz=[-.842,-.376,.093,.561,1.029,1.264]
for sgn in (-1,1):
    for zr in ribz:
        # perfil interior en ese anillo: puntos (y -> |x|)
        ys=np.linspace(-.545,-.84,11);zz=np.full_like(ys,zr);xi_=xin(ys,zz)
        pts=np.stack([sgn*xi_,ys,zz],1)
        for i in range(len(ys)-1):
            p0,p1=pts[i],pts[i+1]
            for (zo0,zo1) in ((-.025,.025),):
                pass
            # sección: ancho en z ±.025, grosor hacia dentro .03
            def inward(p):
                # normal 2D hacia el eje en el plano (x,y): aproximada con la pendiente local
                return None
        # cinta: cuatro caras (frente, dos laterales) a lo largo del perfil
        dx=np.gradient(pts[:,0]);dy=np.gradient(pts[:,1])
        tang=np.stack([dx,dy],1);tang/=np.linalg.norm(tang,axis=1,keepdims=True)
        inw=np.stack([-tang[:,1]*np.sign(-sgn*1.0),tang[:,0]*np.sign(-sgn*1.0)],1)
        # que apunte al eje: componente x opuesta a sgn
        for q in range(len(inw)):
            if inw[q,0]*sgn>0: inw[q]=-inw[q]
        TH_=.024;WZ=.026
        A_=[pts[i]+np.array([inw[i,0]*0,inw[i,1]*0,0]) for i in range(len(pts))]
        for i in range(len(pts)-1):
            def P_(k,dz,t):return np.array([pts[k,0]+inw[k,0]*t,pts[k,1]+inw[k,1]*t,zr+dz])
            # cara interior (t=TH_)
            quads=[((P_(i,-WZ,TH_),P_(i,WZ,TH_),P_(i+1,WZ,TH_),P_(i+1,-WZ,TH_)),np.array([inw[i,0],inw[i,1],0])),
                   ((P_(i,WZ,0),P_(i,WZ,TH_),P_(i+1,WZ,TH_),P_(i+1,WZ,0)),np.array([0,0,1.])),
                   ((P_(i,-WZ,TH_),P_(i,-WZ,0),P_(i+1,-WZ,0),P_(i+1,-WZ,TH_)),np.array([0,0,-1.]))]
            for qq,nv_ in quads:
                nv_=nv_/np.linalg.norm(nv_);ua=i/(len(pts)-1);ub=(i+1)/(len(pts)-1)
                uvs=[TABU(ua*.6,.1),TABU(ua*.6,.9),TABU(ub*.6,.9),TABU(ub*.6,.1)]
                k=add_verts([list(q_) for q_ in qq],[list(nv_)]*4,uvs);o=np.cross(qq[1]-qq[0],qq[2]-qq[0])
                if o@nv_>0: newT.append([k,k+1,k+2]);newT.append([k,k+2,k+3])
                else: newT.append([k,k+2,k+1]);newT.append([k,k+3,k+2])
        # tapa de arriba (extremo superior)
        qq=(pts[0]+np.array([0,0,-WZ]),pts[0]+np.array([0,0,WZ]),np.array([pts[0,0]+inw[0,0]*TH_,pts[0,1]+inw[0,1]*TH_,zr+WZ]),np.array([pts[0,0]+inw[0,0]*TH_,pts[0,1]+inw[0,1]*TH_,zr-WZ]))
        nv_=np.array([0,1.,0]);k=add_verts([list(q_) for q_ in qq],[list(nv_)]*4,[TABU(.1,.1),TABU(.1,.9),TABU(.2,.9),TABU(.2,.1)]);o=np.cross(qq[1]-qq[0],qq[2]-qq[0])
        if o@nv_>0: newT.append([k,k+1,k+2]);newT.append([k,k+2,k+3])
        else: newT.append([k,k+2,k+1]);newT.append([k,k+3,k+2])
# --- ensamblado del GLB
keepT=T[~rem]
allP=np.vstack([pos,np.array(newV)]).astype('<f4');allN=np.vstack([nor,np.array(newN)]).astype('<f4');allU=np.vstack([uv*[1,H/HF],np.array(newU)]).astype('<f4')
allI=np.vstack([keepT,np.array(newT)]).astype('<u2') if len(allP)<65535 else None
assert allI is not None
print('vértices',len(allP),'triángulos',len(allI),'(antes',len(pos),len(T),')')
bin_=bytearray(b)
for mi,m in enumerate(j['meshes']):
    if mi==2: continue
    a=j['accessors'][m['primitives'][0]['attributes']['TEXCOORD_0']];bv=j['bufferViews'][a['bufferView']];o=bv['byteOffset']+a.get('byteOffset',0)
    arr=np.frombuffer(bytes(bin_[o:o+a['count']*8]),'<f4').reshape(-1,2).copy();arr[:,1]*=H/HF;bin_[o:o+a['count']*8]=arr.astype('<f4').tobytes()
def push(arr,target):
    while len(bin_)%4: bin_.append(0)
    o=len(bin_);bin_.extend(arr.tobytes());j['bufferViews'].append({'buffer':0,'byteOffset':o,'byteLength':arr.nbytes,'target':target});return len(j['bufferViews'])-1
for key_,arr in (('POSITION',allP),('NORMAL',allN),('TEXCOORD_0',allU)):
    a=j['accessors'][A[key_]];a['bufferView']=push(arr,34962);a['count']=len(arr)
    if key_=='POSITION': a['min']=arr.min(0).tolist();a['max']=arr.max(0).tolist()
ai=j['accessors'][MP['indices']];ai['bufferView']=push(allI.ravel(),34963);ai['count']=allI.size;ai.pop('byteOffset',None)
# timón y base: de x = -0,27 a -0,12
for nm in ('timon','timon_base'):
    for nd in j['nodes']:
        if nd.get('name')==nm: nd['translation'][0]=-.12
# compacta
used=sorted({a['bufferView'] for a in j['accessors']});mp={};nb=bytearray();nbv=[]
for i in used:
    v=j['bufferViews'][i]
    while len(nb)%4: nb.append(0)
    mp[i]=len(nbv);nbv.append({'buffer':0,'byteOffset':len(nb),'byteLength':v['byteLength'],'target':v.get('target',34962)});nb.extend(bytes(bin_[v['byteOffset']:v['byteOffset']+v['byteLength']]))
for a in j['accessors']: a['bufferView']=mp[a['bufferView']]
j['bufferViews']=nbv;j['buffers'][0]['byteLength']=len(nb)
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
while len(nb)%4: nb.append(0)
import os;os.makedirs(OUT,exist_ok=True)
open(OUT+'/vehiculo.glb','wb').write(b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(nb))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(nb))+b'BIN\0'+bytes(nb))
sv=lambda a,nme:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(OUT+'/'+nme)
sv(col,'wildwaters_color.png');sv(orm,'wildwaters_orm.png');sv(nrm,'wildwaters_normal.png')
print('listo',OUT)
