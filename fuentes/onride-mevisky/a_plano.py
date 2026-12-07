# A: rotación del avión dentro del fotograma (respecto a t=180 s), a 2 Hz. Salida: plano.npy (N,3,3) con R tal que d_t = R · d_ref
import cv2, numpy as np, time
from scipy.optimize import minimize
W,H=320,160
def grid(w,h):
    x,y=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h); az=(x-.5)*2*np.pi; el=(.5-y)*np.pi
    return np.stack([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)],-1)
G=grid(W,H)
def remap_dirs(img,D):  # muestrea img (equirect) en direcciones D
    h,w=img.shape[:2]; az=np.arctan2(D[...,0],-D[...,2]); el=np.arcsin(np.clip(D[...,1],-1,1))
    mx=((az/(2*np.pi)+.5)*w-.5).astype(np.float32); my=((.5-el/np.pi)*h-.5).astype(np.float32)
    return cv2.remap(img,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def red(f):
    hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); m=(((hsv[...,0]<10)|(hsv[...,0]>160))&(hsv[...,1]>110)&(hsv[...,2]>50)).astype(np.float32)
    return cv2.GaussianBlur(m,(0,0),2.5)
def Rv(v): return cv2.Rodrigues(np.asarray(v,dtype=np.float64))[0]
Wt=np.cos(np.arcsin(G[...,1]))  # peso por área
if __name__=='__main__':
    cap=cv2.VideoCapture('/tmp/msky/proxy.mp4'); fr=[]
    i=0
    while True:
        ok,f=cap.read()
        if not ok: break
        if i%3==0: fr.append(red(cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA)))
        i+=1
    N=len(fr); iref=360; ref=fr[iref]; Rs=[None]*N; Rs[iref]=np.eye(3); costs=np.zeros(N)
    def cost(v,R0,img):
        R=Rv(v)@R0  # d_t = R d_ref  → para cada dirección del fotograma t, d_ref = R^T d_t
        return float((np.abs(remap_dirs(ref,G@R)-img)*Wt).mean())   # G@R = (R^T G^T)^T
    t0=time.time()
    for rng in (range(iref+1,N),range(iref-1,-1,-1)):
        Rp=np.eye(3); Rpp=np.eye(3)
        for k in rng:
            R0=Rp@Rpp.T@Rp if abs(k-iref)>1 else Rp   # predicción con velocidad constante
            r=minimize(cost,np.zeros(3),args=(R0,fr[k]),method='Powell',options={'xtol':2e-4,'ftol':1e-5,'maxfev':400})
            R=Rv(r.x)@R0; c=r.fun
            c2=cost(np.zeros(3),Rp,fr[k])
            if c2<c: R=Rp; c=c2
            Rs[k]=R; costs[k]=c; Rpp=Rp; Rp=R
    print('seg',time.time()-t0); np.save('/tmp/msky/an/plano.npy',np.array(Rs)); np.save('/tmp/msky/an/plano_cost.npy',costs)
    for k in range(0,N,20): print('t=%5.1f cost=%.4f rv=%s'%(k/2,costs[k],np.round(cv2.Rodrigues(Rs[k])[0].ravel()*57.3,1)))
