import cv2, numpy as np
out=np.load('/tmp/msky/an/der.npy',mmap_mode='r'); fl=out[150:510:2].astype(np.float32)
med=np.median(fl,0); dev=np.mean(np.abs(fl-med).sum(-1),0)
hsv=cv2.cvtColor(med.astype(np.uint8),cv2.COLOR_BGR2HSV); h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
red=((h<12)|(h>158))&(s>90)&(v>40)
yel=(h>18)&(h<36)&(s>110)&(v>120)
blue=(h>88)&(h<128)&(s>50)
low=(dev<26)&~blue
m=(red|yel|low).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
m[:70]=np.maximum(m[:70],0)
n,lab,st,_=cv2.connectedComponentsWithStats(m,8); big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); m=(lab==big).astype(np.uint8)
# rellenar huecos
inv=1-m; n,lab,st,_=cv2.connectedComponentsWithStats(inv,4)
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]<1500: m[lab==i]=1
np.save('/tmp/msky/an/mask.npy',m)
for name,k in (('ov1',200),('ov2',300),('ov3',440),('ov4',500)):
    f=out[k].copy(); f[m>0]=(f[m>0]*.35+np.array([255,0,255])*.65).astype(np.uint8); cv2.imwrite('/tmp/msky/an/%s.jpg'%name,f)
a=cv2.imread('/tmp/msky/an/ov1.jpg'); b=cv2.imread('/tmp/msky/an/ov3.jpg'); cv2.imwrite('/tmp/msky/an/ov.jpg',np.vstack([a,b]))
