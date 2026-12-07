import cv2, numpy as np, json
Rs=np.load('/tmp/msky/an/plano.npy'); bank=np.load('/tmp/msky/an/bank.npy'); head=np.load('/tmp/msky/an/head.npy'); N=len(Rs)
def quat(R):
    w=np.sqrt(max(0,1+R[0,0]+R[1,1]+R[2,2]))/2
    if w>1e-4: return np.array([(R[2,1]-R[1,2])/(4*w),(R[0,2]-R[2,0])/(4*w),(R[1,0]-R[0,1])/(4*w),w])
    v=cv2.Rodrigues(R)[0].ravel(); a=np.linalg.norm(v); return np.r_[v/a*np.sin(a/2),np.cos(a/2)]
Q=np.array([quat(R) for R in Rs])
for k in range(1,N):
    if np.dot(Q[k],Q[k-1])<0: Q[k]=-Q[k]
ker=np.exp(-.5*(np.arange(-3,4)/1.0)**2); ker/=ker.sum()
Qs=np.stack([np.convolve(np.pad(Q[:,i],3,mode='edge'),ker,'valid') for i in range(4)],1); Qs/=np.linalg.norm(Qs,axis=1)[:,None]
print('suavizado máx (°):',np.degrees(2*np.arccos(np.clip(np.abs((Q*Qs).sum(1)),0,1))).max())
a,b=100,514   # 50 s … 256.5 s
d={'t0':a/2,'dt':.5,'azf':-13,'q':[round(float(x),4) for x in Qs[a:b].ravel()],'alabeo':[round(float(np.degrees(x)),2) for x in bank[a:b]],'rumbo':[round(float(x-head[a]),1) for x in head[a:b]]}
json.dump(d,open('/home/user/msgame/packs/onride/mevisky/pista.json','w'),separators=(',',':'))
M=np.load('/tmp/msky/an/mask.npy').astype(np.float32)
big=cv2.GaussianBlur(cv2.resize(M,(1024,512),interpolation=cv2.INTER_CUBIC),(0,0),1.2); cv2.imwrite('/home/user/msgame/packs/onride/mevisky/avion.png',np.clip(big*255,0,255).astype(np.uint8))
