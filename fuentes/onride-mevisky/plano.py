import cv2, numpy as np, sys, json
W,H=1280,640
def dirs(pts):
    az=(pts[:,0]/W-.5)*2*np.pi; el=(.5-pts[:,1]/H)*np.pi
    return np.stack([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)],1)
def kabsch(a,b):
    Hm=a.T@b; U,S,Vt=np.linalg.svd(Hm); d=np.sign(np.linalg.det(Vt.T@U.T)); return Vt.T@np.diag([1,1,d])@U.T
def ransac(a,b,it=300,th=np.radians(1.2)):
    best=None;bn=0;rng=np.random.default_rng(0)
    for _ in range(it):
        i=rng.choice(len(a),3,replace=False); R=kabsch(a[i],b[i]); e=np.arccos(np.clip(np.sum((a@R.T)*b,1),-1,1)); inl=e<th
        if inl.sum()>bn: bn=inl.sum();best=inl
    return kabsch(a[best],b[best]),bn
def redmask(f):
    hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); m=(((hsv[...,0]<10)|(hsv[...,0]>160))&(hsv[...,1]>110)&(hsv[...,2]>50)).astype(np.uint8)*255
    return cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),np.ones((9,9),np.uint8))
def frame(cap,t):
    cap.set(cv2.CAP_PROP_POS_FRAMES,int(round(t*6))); ok,f=cap.read(); return f
def rv(R): return cv2.Rodrigues(R)[0].ravel()*180/np.pi
if __name__=='__main__':
    cap=cv2.VideoCapture('/tmp/msky/proxy.mp4'); sift=cv2.SIFT_create(4000,contrastThreshold=0.02); bf=cv2.BFMatcher()
    tref=180; fr=frame(cap,tref); kr,dr=sift.detectAndCompute(cv2.cvtColor(fr,cv2.COLOR_BGR2GRAY),redmask(fr))
    print('ref kp',len(kr))
    for t in range(0,260,10):
        f=frame(cap,t); k,d=sift.detectAndCompute(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),redmask(f))
        m=[x for x,y in bf.knnMatch(dr,d,k=2) if x.distance<.75*y.distance]
        if len(m)<8: print(t,'pocos',len(m)); continue
        a=dirs(np.array([kr[x.queryIdx].pt for x in m])); b=dirs(np.array([k[x.trainIdx].pt for x in m]))
        R,n=ransac(a,b); ang=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1)))
        # euler YXZ: yaw about y
        yaw=np.degrees(np.arctan2(R[0,2],R[2,2])); print('t=%3d m=%4d inl=%4d ang=%6.1f rotvec=%s yaw=%.1f'%(t,len(m),n,ang,np.round(rv(R),1),yaw))
