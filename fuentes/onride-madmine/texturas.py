# MADMINE · texturas propias que se repiten sin costuras: arenisca del cañón, roca de mina, roca de la caverna (con brillo mineral)
import numpy as np, os, sys
sys.path.insert(0,'/home/user/volcan')
import texturas as TV
from PIL import Image
OUT='/home/user/madmine/tex'; os.makedirs(OUT,exist_ok=True)
def guarda(a,nom,q=88): Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{OUT}/{nom}.jpg',quality=q,optimize=True)
F,V,N=TV.fractal,TV.voronoi,TV.normal
def arenisca(n=2048):
    # capas horizontales (en la textura, eje y) con erosión, grietas verticales y granos; el color de cada estrato se pone en el sombreado
    big=F(n,2.6,101); mid=F(n,2.0,102); fine=F(n,1.2,103); y=np.mgrid[0:n,0:n][0]/n
    cap=F(n,2.4,104,aniso=(.08,4))                                   # ondulación de los estratos
    banda=np.sin((y*9+cap*1.4)*np.pi*2)*.5+.5; repisa=np.clip((banda-.75)*5,0,1)
    grieta=np.clip(1-np.abs(F(n,2.2,105,aniso=(5,.2))-.5)*28,0,1)*np.clip((F(n,2.2,106)-.45)*4,0,1)
    h=.35*banda+.25*big+.15*mid+.08*fine+.2*repisa-.35*grieta
    tono=(.75+.35*big+.15*mid+.12*banda)[...,None]
    alb=np.array([196,128,86.])*tono*(1-.45*grieta[...,None])*(1-.12*repisa[...,None])
    guarda(alb,'arenisca_alb'); guarda(N(h,n/200),'arenisca_nor'); guarda(np.repeat((215+30*fine-40*repisa)[...,None],3,-1),'arenisca_rug')
def mina(n=2048):
    # roca de galería: bloques fracturados con marcas de pico, húmeda en las juntas
    d1,d2,idc=V(n,10,201,.95); borde=d2-d1; big=F(n,2.5,202); mid=F(n,1.9,203); fine=F(n,1.3,204)
    pico=np.clip(1-np.abs(F(n,1.8,205,aniso=(1,6))-.5)*16,0,1)*.5
    alt=np.random.default_rng(206).random(idc.max()+1)[idc]
    h=.12*np.clip(borde*2.5,0,1)**.5+.1*alt+.4*big+.25*mid+.1*fine-.15*pico
    junta=np.exp(-(borde/.05)**2)
    tono=(.6+.5*big+.2*alt)[...,None]
    alb=np.array([92,80,70.])*tono*(1-.18*junta[...,None])
    guarda(alb,'mina_alb'); guarda(N(h,n/170),'mina_nor'); guarda(np.repeat((205+40*fine-110*junta)[...,None],3,-1),'mina_rug')
def geoda(n=2048):
    # roca de la caverna: oscura, con vetas minerales que brillan (el color del brillo se pone en el sombreado)
    d1,d2,idc=V(n,16,301,.9); borde=d2-d1; big=F(n,2.6,302); mid=F(n,1.8,303)
    veta=np.clip((F(n,2.2,304)-.6)*5,0,1)*np.exp(-(borde/.04)**2)
    puntos=(F(n,.6,305)>.86)*np.clip((F(n,2.4,306)-.45)*3,0,1)
    h=.35*np.clip(borde*3,0,1)**.6+.3*big+.15*mid-.2*veta
    alb=np.array([44,46,58.])*(.6+.6*big+.2*mid)[...,None]
    emi=np.clip(veta*1.2+puntos*.9,0,1)
    guarda(alb,'geoda_alb'); guarda(N(h,n/170),'geoda_nor'); guarda(np.repeat((150+60*mid-120*emi)[...,None],3,-1),'geoda_rug'); guarda(np.repeat((emi*255)[...,None],3,-1),'geoda_emi')
import sys as _s
for f in ([mina] if 'mina' in _s.argv else (arenisca,mina,geoda)): f(); print('ok',f.__name__)
