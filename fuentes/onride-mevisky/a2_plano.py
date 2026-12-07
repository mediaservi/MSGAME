import cv2, numpy as np, time, sys
sys.path.insert(0,'/tmp/msky/an')
from scipy.optimize import minimize
import a_plano as A
from plano import dirs, ransac, redmask
cap=cv2.VideoCapture('/tmp/msky/proxy.mp4'); full=[]; i=0
while True:
    ok,f=cap.read()
    if not ok: break
    if i%3==0: full.append(f)
    i+=1
N=len(full); small=[A.red(cv2.resize(f,(A.W,A.H),interpolation=cv2.INTER_AREA)) for f in full]
sift=cv2.SIFT_create(3000,contrastThreshold=0.015); bf=cv2.BFMatcher()
KD=[sift.detectAndCompute(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),redmask(f)) for f in full]
iref=360; ref=small[iref]
def cost(v,R0,img): return float((np.abs(A.remap_dirs(ref,A.G@(A.Rv(v)@R0))-img)*A.Wt).mean())
def rel(a,b):  # R con d_b = R d_a
    (ka,da),(kb,db)=KD[a],KD[b]
    m=[x for x,y in bf.knnMatch(da,db,k=2) if x.distance<.8*y.distance]
    if len(m)<10: return None,0
    R,n=ransac(dirs(np.array([ka[x.queryIdx].pt for x in m])),dirs(np.array([kb[x.trainIdx].pt for x in m])),it=200,th=np.radians(.8)); return R,n
Rs=[None]*N; Rs[iref]=np.eye(3); cs=np.zeros(N); inl=np.zeros(N)
for step in (1,-1):
    k=iref+step
    while 0<=k<N:
        R,n=rel(k-step,k); R0=Rs[k-step] if R is None or n<8 else R@Rs[k-step]; inl[k]=n
        r=minimize(cost,np.zeros(3),args=(R0,small[k]),method='Powell',options={'xtol':2e-4,'ftol':1e-5,'maxfev':300})
        c0=cost(np.zeros(3),R0,small[k])
        # el refinado solo se acepta si mejora y no se aleja más de 3° de la predicción por puntos
        ang=np.degrees(np.linalg.norm(r.x))
        if r.fun<c0 and ang<3: Rs[k]=A.Rv(r.x)@R0; cs[k]=r.fun
        else: Rs[k]=R0; cs[k]=c0
        k+=step
np.save('/tmp/msky/an/plano.npy',np.array(Rs))
for k in range(0,N,10): print('t=%5.1f inl=%3d cost=%.4f rv=%s'%(k/2,inl[k],cs[k],np.round(cv2.Rodrigues(Rs[k])[0].ravel()*57.3,1)))
