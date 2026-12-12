# WILD WATERS v50.7 · repintado del atlas de color y ORM con pintura procedural en 3D (numpy + Pillow): casco turquesa pastel con madera vista y banda coral con dientes de sierra, rombos pintados en la consola de proa, lona arena con listas turquesa en las costuras, botones y costuras en rombo en los asientos y barandas cromadas.
# Entrada (en la carpeta WW): atlas_data.png y orm_data.png (color y ORM del GLB anterior, filas de arriba abajo; salen de decodificar el KTX2), orig.glb y color_new.png (regrade previo: verdes a turquesa, crema a arena). Salida: color_p1.png y orm_p1.png (a KTX2 con ktx2.mjs), lona_win.json.
import os,sys,json,struct,math,numpy as np
from PIL import Image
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

from PIL import Image
D=np.array(Image.open(WORK+'/atlas_data.png').convert('RGB')).astype(int)
j,b=load(WORK+'/orig.glb');p=j['meshes'][2]['primitives'][0];A=p['attributes']
pos=acc(j,b,A['POSITION']).astype(float);uv=acc(j,b,A['TEXCOORD_0']).astype(float);T=acc(j,b,p['indices']).astype(int).reshape(-1,3)
pos0=pos.copy();pos,_sm=stretch(pos)
cen=pos[T].mean(1);cuv=uv[T].mean(1)
col=D[(cuv[:,1]*2048).astype(int).clip(0,2047),(cuv[:,0]*2048).astype(int).clip(0,2047)]
from PIL import Image
Y0=-1.5;Y1=1.9
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def Bf(y):
    u=(y-Y0)/(Y1-Y0);return .70*(.76+.24*sm(0,.3,u))*(1-.96*(np.maximum(0,u-.56)/.44)**2.1)
def Zg(y):
    u=(y-Y0)/(Y1-Y0);return -.52+.17*(np.maximum(0,u-.5)/.5)**2+.035*(np.maximum(0,.3-u)/.3)**2
def Zk(y):
    u=(y-Y0)/(Y1-Y0);return -1.12+.34*(np.maximum(0,u-.62)/.38)**2.4
def xat(y,z):
    zg=Zg(y);zk=Zk(y);s=np.clip((zg-z)/(zg-zk),0,1)**(1/.85);return Bf(y)*(np.maximum(0,1-s*s)**.5)**.5
# coordenadas "blender" de cada vértice: x, yb=-z, zb=y
B3=np.stack([pos[:,0],-pos[:,2],pos[:,1]],1)
def noise(x,y,z,s=1.0,seed=0):
    r=np.random.RandomState(seed);k=r.randn(16,3);k/=np.linalg.norm(k,axis=1,keepdims=True);k*=(r.rand(16,1)*3+3.5);ph=r.rand(16)*6.3
    v=sum(np.sin((x*k[i,0]+y*k[i,1]+z*k[i,2])*s+ph[i]) for i in range(16));return v/4.0
def raster(tris,fn,img,bgmask=None):
    """fn(P3 (n,3) blender coords, base color (n,3) 0-1, tri index)-> color (n,3)"""
    H=2048
    for ti in tris:
        t=T[ti];uvs=uv[t]*H;x0=int(uvs[:,0].min()-1);x1=int(uvs[:,0].max()+2);y0=int(uvs[:,1].min()-1);y1=int(uvs[:,1].max()+2)
        xs,ys=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));px=xs.ravel()+.5;py=ys.ravel()+.5
        a,b_,c=uvs;den=(b_[1]-c[1])*(a[0]-c[0])+(c[0]-b_[0])*(a[1]-c[1])
        if abs(den)<1e-9:continue
        l1=((b_[1]-c[1])*(px-c[0])+(c[0]-b_[0])*(py-c[1]))/den;l2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den;l3=1-l1-l2
        m=(l1>=-.15)&(l2>=-.15)&(l3>=-.15)
        if not m.any():continue
        px_i=xs.ravel()[m].clip(0,H-1);py_i=ys.ravel()[m].clip(0,H-1);w=np.stack([l1[m],l2[m],l3[m]],1).clip(0,1);w/=w.sum(1,keepdims=True)
        P3=w@B3[t];base=img[py_i,px_i]
        img[py_i,px_i]=fn(P3,base,ti)
img=np.array(Image.open(WORK+'/color_new.png').convert('RGB')).astype(float)/255
r,g,bb=col[:,0],col[:,1],col[:,2]
c3=np.stack([cen[:,0],-cen[:,2],cen[:,1]],1);xs=np.abs(c3[:,0]);yb=c3[:,1];zb=c3[:,2]
d=xs-xat(yb,zb);inband=(zb<Zg(yb)+.02)&(zb>Zk(yb)-.05)&(yb>Y0)&(yb<1.9)
P_=pos[T];nr_=np.cross(P_[:,1]-P_[:,0],P_[:,2]-P_[:,0]);nr_/=np.linalg.norm(nr_,axis=1,keepdims=True)+1e-12;outw=(nr_[:,0]*np.sign(cen[:,0])>.2)
zr_=Zg(yb)-zb
cor_=((r>110)&(g<110))|((r>160)&(g>80)&(g<160))
hull=np.where(inband&outw&(d>-.05)&(d<=.05)&(xs>.15)&~cor_)[0]
cene=np.array([],int)
print('hull',len(hull),'cenefa',len(cene))
sm1=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def lum(c):return (c*[.3,.59,.11]).sum(1)
def hullfn(P,base,ti):
    x,y,z=P[:,0],P[:,1],P[:,2];s=np.sign(x+1e-9);zr=Zg(y)-z
    m=np.clip(lum(base)/.28,.5,1.0)[:,None]
    n1=noise(x,y,z,2.0,1)+.4*noise(x*3,y*3,z*3,2,2);n2=noise(x,y,z,2.6,5)+.3*noise(x*3,y*3,z*3,2,6)
    mint=np.array([.40,.72,.64])*m;wood=np.array([.50,.34,.21])*m;coral=np.array([.88,.34,.2])*m;ora=np.array([.86,.52,.24])*m
    out=mint+0*base
    # madera vista (pintura gastada)
    wv=sm1(.35,.75,n1+.45*(zr<.08)+.35*(zr>.5)-.05)[:,None];out=out*(1-wv)+wood*wv
    # banda coral con dientes de sierra arriba
    tri=np.abs(((y/.15)%1)-.5)*2;top=.115+.06*tri;inb=((zr>top)&(zr<.255)).astype(float)
    cw=inb*(1-sm1(.55,.9,n2))   # pintura coral desconchada
    out=out*(1-cw[:,None])+coral*cw[:,None]
    # fina línea naranja bajo la banda y raya marrón
    ln=((zr>.30)&(zr<.335)).astype(float)*(1-sm1(.4,.7,n2));out=out*(1-ln[:,None])+ora*ln[:,None]
    ln2=((zr>.04)&(zr<.07)).astype(float);out=out*(1-ln2[:,None])+wood*.8*ln2[:,None]
    return np.clip(out,0,1)
raster(hull,hullfn,img)
# ---- cenefas viejas: se pintan como casco (el casco ya lleva la banda); se quitan del GLB
np.save(WORK+'/cene.npy',cene)
# ---- consola de proa: rombos pintados
c_in=np.where((np.abs(c3[:,0])<.62)&(yb>.93)&(yb<1.0)&(zb>-.84)&(zb<-.42)&(cen[:,2]<-.9))[0]
print('consola tris',len(c_in))
def consfn(P,base,ti):
    x,z=P[:,0],P[:,2];m=np.clip(lum(base)/.22,.55,1.4)[:,None]
    n=noise(x*5,z*5,x*3,2,9)
    out=np.array([.52,.80,.72])*m
    px=((x/.2)%1)-.5;pz=(((z+.615)/.2)%1)-.5;dd=np.abs(px)+np.abs(pz)
    rho=((dd<.34)&(dd>.18)).astype(float);rho2=(dd<.1).astype(float)
    band=(z>-.8)&(z<-.43)
    cc=np.array([.88,.36,.22])*m;out=np.where((rho[:,None]>0)&band[:,None],cc,out);out=np.where((rho2[:,None]>0)&band[:,None],np.array([.9,.62,.3])*m,out)
    wv=.55*sm1(.55,.9,n+.25)[:,None];out=out*(1-wv)+np.array([.5,.34,.22])*m*wv
    return np.clip(out,0,1)
raster(c_in,consfn,img)

# ---- toldo: lona arena con listas turquesa en las costuras, borde marrón y manchas
can=np.where((c3[:,2]>.45)&(r>140)&(g>115)&(bb>70)&(np.abs(c3[:,0])<.75))[0];print('toldo tris',len(can))
def canfn(P,base,ti):
    x,y,z=P[:,0],P[:,1],P[:,2];m=np.clip(lum(base)/.45,.6,1.1)[:,None]
    out=np.array([.60,.48,.31])*m
    n=noise(x*2,y*2,z*2,2.4,11)+.3*noise(x*6,y*6,z*6,2,12)
    out=out*(1-.35*sm1(.3,.8,n)[:,None])+np.array([.5,.36,.22])*m*.35*sm1(.3,.8,n)[:,None]
    seam=np.zeros(len(y))
    for ys_ in (.62,-.35,-1.32): seam=np.maximum(seam,(np.abs(y-ys_)<.045).astype(float))
    seam=np.maximum(seam,((y>.7)|(y<-1.4)).astype(float))
    sw=seam*(1-sm1(.35,.65,noise(x*4,y*4,z*4,2,13)))
    out=out*(1-sw[:,None])+np.array([.22,.55,.5])*m*sw[:,None]
    return np.clip(out,0,1)
raster(can,canfn,img)
best=None
for i in can[::3]:
    u,v=cuv[i];x,y=int(u*2048),int(v*2048);blk=img[y-1:y+2,x-1:x+2].reshape(-1,3)
    dd=np.abs(blk.mean(0)-np.array([.6,.48,.31])).sum()+blk.std(0).sum()*3
    if best is None or dd<best[0]:best=(dd,u,v)
json.dump({'u':best[1],'v':best[2]},open(WORK+'/lona_win.json','w'));print('ventana lona',best)
# ---- asientos: botones, costuras en rombo y desgaste
def seatfn(P,base,ti):
    x,y,z=P[:,0],P[:,1],P[:,2];m=np.clip(lum(base)/.35,.7,1.3)[:,None];b0=np.clip(base,0,1)
    vert=np.abs(nr_[ti,2])>.5   # tapa horizontal o respaldo (normal en y_blender)
    u=x*1.0;v=(y if nr_[ti,2]>.5 else z)
    px=((u/.11)%1)-.5;pv=((v/.1)%1)-.5
    dd=np.sqrt(px**2+pv**2);bt=(dd<.1).astype(float)
    dm=np.abs(np.abs(px)+np.abs(pv)-.5);stitch=(dm<.025).astype(float)
    out=b0*(1+.12*(1-np.clip(dd*2.4,0,1))[:,None])
    out=out*(1-.45*stitch[:,None])
    out=out*(1-bt[:,None])+np.array([.2,.15,.1])*bt[:,None]*m
    n=noise(x*3,y*3,z*3,2.3,21);wv=sm1(.45,.9,n)[:,None]
    out=out*(1-.45*wv)+np.array([.62,.5,.4])*wv*.45
    return np.clip(out,0,1)
cush=[]
for i in range(len(T)):
    pass
isc=(((r>140)&(g<110)&(bb<100))|((bb>=g*.8)&(g>70)&(r<g*.8)))   # coral o turquesa en la tela
seats=np.where(isc&(np.abs(c3[:,1]+.2)<.4)&(c3[:,2]>-.78)&(c3[:,2]<0)&(c3[:,1]<-.1)&(np.abs(c3[:,0])<.5)|(isc&(c3[:,1]<-.9)&(c3[:,1]>-1.4)&(np.abs(c3[:,0])<.55)&(c3[:,2]>-.78)))[0]
print('asientos tris',len(seats))
raster(seats,seatfn,img)

# ---- barandas de acero: cromado (más brillo, menos rugosidad, metal pleno)
O=np.array(Image.open(WORK+'/orm_data.png').convert('RGB')).astype(float)
Dd=D.astype(float)/255;mx_=Dd.max(2);mn_=Dd.min(2);sat_=(mn_*0+ (mx_-mn_)/(mx_+1e-6))
metal=(O[...,2]>110)&(sat_<.2)&(mx_>.18)&(mx_<.8)
img[metal]=np.clip(img[metal]*1.5+.04,0,1)
O[metal,1]=np.clip(O[metal,1]*.4,30,255);O[metal,2]=255
Image.fromarray(O.astype(np.uint8)).save(WORK+'/orm_p1.png')
print('cromo px',metal.sum())
Image.fromarray((img*255).astype(np.uint8)).save(WORK+'/color_p1.png')
Image.fromarray((img*255).astype(np.uint8)).resize((1024,1024)).save(WORK+'/color_p1_s.jpg',quality=80)
