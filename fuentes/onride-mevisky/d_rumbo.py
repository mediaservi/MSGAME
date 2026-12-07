import cv2, numpy as np, sys, json
out=np.load('/tmp/msky/an/der.npy',mmap_mode='r'); M=np.load('/tmp/msky/an/mask.npy'); N=len(out); W,H=640,320
Md=cv2.dilate(M,np.ones((9,9),np.uint8)); band=np.zeros((H,W),np.uint8); band[int((.5-14/180)*H):int((.5+3/180)*H)]=255; band[Md>0]=0
dps=np.zeros(N); nn=np.zeros(N,int); prev=cv2.cvtColor(np.asarray(out[0]),cv2.COLOR_BGR2GRAY)
for k in range(1,N):
    g=cv2.cvtColor(np.asarray(out[k]),cv2.COLOR_BGR2GRAY)
    p=cv2.goodFeaturesToTrack(prev,400,0.01,5,mask=band)
    if p is not None and len(p)>10:
        q,st,err=cv2.calcOpticalFlowPyrLK(prev,g,p,None,winSize=(21,21),maxLevel=3)
        b,st2,_=cv2.calcOpticalFlowPyrLK(g,prev,q,None,winSize=(21,21),maxLevel=3)
        ok=(st.ravel()==1)&(st2.ravel()==1)&(np.abs(b-p).reshape(-1,2).max(1)<.7)&(Md[np.clip(q[:,0,1].astype(int),0,H-1),np.clip(q[:,0,0].astype(int),0,W-1)]==0)
        if ok.sum()>8:
            dx=(q-p).reshape(-1,2)[ok,0]; dps[k]=np.median(dx)*360/W*2; nn[k]=ok.sum()   # grados/s (2 Hz)
    prev=g
np.save('/tmp/msky/an/yawrate.npy',dps)
for k in range(120,N,10): print('t=%5.1f n=%3d  %6.2f °/s'%(k/2,nn[k],np.median(dps[k-4:k+5])))
