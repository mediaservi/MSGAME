import numpy as np, sys, os
from PIL import Image, ImageFilter
from scipy import ndimage as ND
B=sys.argv[-1] if len(sys.argv)>2 else './'   # carpeta con las imágenes bajadas (nombres en F)
F=dict(frente='1797698699027-35d9v9',izquierda='1797698698953-k8f4qd',derecha='1797698699261-we9iq4',techo='1797698698927-wg58ed',atras='1797698698892-5dw2us',
 satelite='1797698742287-iiu3ji',marciano1='1797698742405-s2wb60',marciano2='1797698742175-f4rvvp',autobus='1797698742493-fg7u4a',pato='1797698742443-spuyfp',velero='1797698742214-r9vpy4',tostadora='1797698742058-ngwq35',sofa='1797698742304-lv78pf',trastos='1797698742086-6sxqdg')
OUT='/home/user/moon/cab/'
def carga(n): return np.asarray(Image.open(B+F[n]+'.jpg').convert('RGB')).astype(np.float32)
def clave(a,lo=60,an=90):
    R,G,Bc=a[...,0],a[...,1],a[...,2]; ex=G-np.maximum(R,Bc); al=1-np.clip((ex-lo)/an,0,1)
    al=ND.minimum_filter(al,3); al=ND.gaussian_filter(al,.7)
    # quitar el verde derramado en el borde
    cerca=ND.maximum_filter((al<.98).astype(np.float32),7)>0
    g2=np.where(cerca,np.minimum(G,np.maximum(R,Bc)),G); o=a.copy(); o[...,1]=g2
    o[al<.02]=0
    return np.dstack([o,al[...,None]*255]).clip(0,255).astype(np.uint8)
def guarda(rgba,n,tam=None,q=86):
    im=Image.fromarray(rgba, 'RGBA' if rgba.shape[2]==4 else 'RGB')
    if tam: im=im.resize(tam,Image.LANCZOS)
    im.save(OUT+n+'.webp',quality=q,method=6); print(n,im.size,os.path.getsize(OUT+n+'.webp')//1024,'KB')
def cabina():
    W=2720
    c=lambda a,x0,x1: a[:,int(x0*W):int(x1*W)]
    guarda(c(clave(carga('frente')),.22,.78),'cab-frente',(1536,1536))
    guarda(c(carga('atras').astype(np.uint8),.22,.78),'cab-atras',(1536,1536),q=84)
    guarda(c(clave(carga('izquierda')),.12,.88),'cab-izq',(2048,1536))
    guarda(c(clave(carga('derecha')),.12,.88),'cab-der',(2048,1536))
    guarda(c(clave(carga('techo')),.12,.88),'cab-techo',(2048,1536))
    a=carga('frente').astype(np.uint8); f=a[1475:1528,int(.3*W):int(.7*W)]
    Image.fromarray(f).resize((1024,1024),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1)).save(OUT+'cab-suelo.webp',quality=80); print('suelo')
def gag(n,sal,lado=1024,lo=60,caja=None,src=None):
    k=clave(src if src is not None else carga(n),lo)
    if caja is None:
        m=k[...,3]>20; ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; caja=(xs[0]-6,ys[0]-6,xs[-1]+7,ys[-1]+7)
    x0,y0,x1,y1=[max(0,v) for v in caja]; k=k[y0:y1,x0:x1]; h,w=k.shape[:2]; s=lado/max(h,w)
    guarda(k,sal,(round(w*s),round(h*s)),q=88); return caja
if __name__=='__main__':
    q=sys.argv[1:]
    if 'cab' in q: cabina()
    if 'gag' in q:
        gag('satelite','gag-satelite'); 
        a1,a2=carga('marciano1'),carga('marciano2'); u=clave(np.maximum(a1,a2)*0+a1,90); m=(clave(a1,90)[...,3]>20)|(clave(a2,90)[...,3]>20); ys=np.where(m.any(1))[0]; xs=np.where(m.any(0))[0]; cj=(xs[0]-6,ys[0]-6,xs[-1]+7,ys[-1]+7)
        gag('marciano1','gag-marciano-1',900,90,cj); gag('marciano2','gag-marciano-2',900,90,cj)
        gag('autobus','gag-autobus',1400); gag('pato','gag-pato',800); gag('velero','gag-velero',1200); gag('tostadora','gag-tostadora',900); gag('sofa','gag-sofa',1000)
        t=carga('trastos'); W=t.shape[1]
        for nn,x0,x1 in (('gnomo',0,.33),('bota',.33,.66),('cono',.66,1)):
            s=t.copy(); s[:,:int(x0*W)]=(0,255,0); s[:,int(x1*W):]=(0,255,0); gag('trastos','gag-'+nn,512,60,None,s)
