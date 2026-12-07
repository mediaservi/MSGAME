# VOLCÁN · texturas PBR que se repiten sin costuras (ruido fractal periódico por FFT y Voronoi periódico)
import numpy as np, os
from PIL import Image
OUT='/home/user/volcan/tex'; os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
def fractal(n,beta=2.0,seed=0,aniso=(1,1)):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n); fx,fy=np.meshgrid(f*aniso[0],f*aniso[1]); k=np.sqrt(fx**2+fy**2); k[0,0]=1
    F=np.fft.fft2(r.standard_normal((n,n)))/k**(beta/2); F[0,0]=0; a=np.real(np.fft.ifft2(F)); return (a-a.min())/(a.max()-a.min())
def voronoi(n,cells,seed=0,jit=.9):
    r=np.random.default_rng(seed); g=cells; pts=(np.stack(np.meshgrid(np.arange(g),np.arange(g)),-1).reshape(-1,2)+.5+(r.random((g*g,2))-.5)*jit)/g
    y,x=np.mgrid[0:n,0:n]/n; d1=np.full((n,n),9.); d2=np.full((n,n),9.); idc=np.zeros((n,n),int)
    for i,(px,py) in enumerate(pts):
        dx=np.abs(x-px); dx=np.minimum(dx,1-dx); dy=np.abs(y-py); dy=np.minimum(dy,1-dy); d=np.sqrt(dx*dx+dy*dy)
        m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); idc=np.where(m,i,idc); d1=np.where(m,d,d1)
    return d1*g,d2*g,idc
def normal(h,fuerza):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*fuerza; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*fuerza
    nz=np.ones_like(h); l=np.sqrt(gx*gx+gy*gy+1); N=np.stack([-gx/l,gy/l,nz/l],-1); return ((N*.5+.5)*255).astype(np.uint8)
def guarda(a,nom,q=90):
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)); im.save(f'{OUT}/{nom}.jpg',quality=q,optimize=True)
def roca(n=2048):
    # basalto: columnas (Voronoi) con bordes rotos, grietas, poros y vetas de lava que brillan
    d1,d2,idc=voronoi(n,14,1,.85); borde=d2-d1
    big=fractal(n,2.6,2); mid=fractal(n,2.0,3); fine=fractal(n,1.4,4); por=fractal(n,.9,5)
    alt_c=(np.random.default_rng(9).random(idc.max()+1))[idc]
    h=.45*np.clip(borde*3,0,1)**.6+.18*alt_c+.22*big+.12*mid+.06*fine-.08*(por>.78)
    grieta=np.exp(-(borde/.035)**2)                       # junta entre columnas
    veta=np.clip((fractal(n,2.2,11)-.62)*6,0,1)*grieta   # lava solo en algunas juntas
    h=h-.25*grieta
    base=np.array([34,30,33.])
    tono=(.55+.6*big+.25*mid)[...,None]; ceniza=np.clip((fractal(n,2.4,13)-.55)*3,0,1)[...,None]
    alb=base*tono*(1-.35*grieta[...,None]); alb=alb*(1-ceniza*.5)+np.array([88,84,82.])*ceniza*.6
    calor=np.clip(veta*1.4+np.exp(-(borde/.09)**2)*veta*.6,0,1)[...,None]
    alb=alb*(1-calor)+np.array([90,28,8.])*calor                         # roca chamuscada junto a la lava
    rough=(200+40*fine-60*calor[...,0]-30*ceniza[...,0])
    emis=np.stack([255*veta**.8, 120*veta**1.3, 18*veta**2],-1)
    guarda(alb,'roca_alb'); guarda(normal(h,n/180),'roca_nor'); guarda(np.repeat(rough[...,None],3,-1),'roca_rug'); guarda(emis,'roca_emi',85)
def lava(n=1024):
    # lava: costra oscura que se agrieta sobre un fondo incandescente (se mueve en el juego desplazando la textura)
    d1,d2,_=voronoi(n,9,21,.9); borde=d2-d1; flu=fractal(n,2.2,22); fine=fractal(n,1.5,23)
    caliente=np.clip(np.exp(-(borde/.12)**2)*1.2+(flu-.6)*2,0,1)
    alb=np.array([40,14,8.])*(1-caliente[...,None])+np.array([255,140,30.])*caliente[...,None]
    emis=np.stack([255*caliente**.7,(90+120*fine)*caliente**1.2,30*caliente**2.2],-1)
    guarda(alb,'lava_alb'); guarda(emis,'lava_emi'); guarda(normal(.7*np.clip(borde*2,0,1)+.2*flu,n/120),'lava_nor')
def madera(n=1024):
    y,x=np.mgrid[0:n,0:n]/n; tab=6; i=(y*tab).astype(int)
    vet=fractal(n,2.0,31,aniso=(.15,6)); anil=np.sin((x*3+vet*4+i*1.7)*np.pi*6)*.5+.5
    junta=np.exp(-(((y*tab)%1-0)/.03)**2)+np.exp(-(((y*tab)%1-1)/.03)**2)
    clavo=np.zeros((n,n))
    for k in range(tab):
        for cx in (.08,.92):
            cy=(k+.5)/tab; d=np.sqrt((x-cx)**2+(y-cy)**2); clavo=np.maximum(clavo,np.exp(-(d/.006)**2))
    tono=(.6+.4*anil*.5+.3*vet)[...,None]*(1+.15*np.random.default_rng(32).random(tab)[i])[...,None]
    alb=np.array([118,78,46.])*tono*(1-.6*junta[...,None]); alb=alb*(1-clavo[...,None])+np.array([60,58,58.])*clavo[...,None]
    h=.5*anil+.3*vet-.6*junta+.4*clavo
    guarda(alb,'madera_alb'); guarda(normal(h,n/220),'madera_nor'); guarda(np.repeat((185+50*vet-80*clavo)[...,None],3,-1),'madera_rug')
def hierro(n=1024):
    o=fractal(n,2.3,41); m=fractal(n,1.6,42); picado=fractal(n,.8,43)
    oxido=np.clip((o-.45)*2.5,0,1)[...,None]
    alb=np.array([70,72,76.])*(.8+.4*m[...,None])*(1-oxido)+np.array([120,58,26.])*(.7+.5*m[...,None])*oxido
    h=.6*o+.2*m-.2*(picado>.8)
    guarda(alb,'hierro_alb'); guarda(normal(h,n/260),'hierro_nor'); guarda(np.repeat((120+110*oxido[...,0]+20*m)[...,None],3,-1),'hierro_rug')
for f in (roca,lava,madera,hierro): f(); print('ok',f.__name__)
