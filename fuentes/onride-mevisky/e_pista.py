import cv2, numpy as np, json, sys
out=np.load('/tmp/msky/an/der.npy',mmap_mode='r'); N=len(out); W,H=640,320
V=float(sys.argv[1]) if len(sys.argv)>1 else 50.; AZF=np.radians(-13.); P0=np.radians(float(sys.argv[2]) if len(sys.argv)>2 else -1.5)
w=np.load('/tmp/msky/an/yawrate.npy').copy(); t=np.arange(N)/2
# mediana de 5 y gauss sigma 1 s
wm=np.array([np.median(w[max(0,k-2):k+3]) for k in range(N)]); ker=np.exp(-.5*(np.arange(-6,7)/2.)**2); ker/=ker.sum(); ws=np.convolve(wm,ker,'same')
ws*=np.clip((t-72)/6,0,1)
bank=np.arctan(V*np.radians(-ws)/9.81); head=np.cumsum(-ws)/2   # grados de rumbo (derecha +)
np.save('/tmp/msky/an/bank.npy',bank); np.save('/tmp/msky/an/head.npy',head)
f=np.array([np.sin(AZF),0,-np.cos(AZF)]); r=np.array([np.cos(AZF),0,np.sin(AZF)]); u=np.array([0,1,0.])
tiles=[]
for k in range(150,515,20):
    im=np.asarray(out[k]).copy(); n=u*np.cos(bank[k])-r*np.sin(bank[k]); n=n*np.cos(P0)-f*np.sin(P0)*-1
    xs=np.arange(0,W,2); az=(xs/W-.5)*2*np.pi; el=np.arctan2(-(n[0]*np.sin(az)-n[2]*np.cos(az)),n[1]); ys=((.5-el/np.pi)*H).astype(int)
    for x,y in zip(xs,ys): cv2.circle(im,(int(x),int(y)),1,(0,255,255),-1)
    cv2.putText(im,'t=%d b=%.0f'%(k/2,np.degrees(bank[k])),(8,240),cv2.FONT_HERSHEY_SIMPLEX,.6,(255,255,255),2); tiles.append(im[70:250,0:400])
while len(tiles)%4: tiles.append(tiles[-1]*0)
cv2.imwrite('/tmp/msky/an/hz2.jpg',np.vstack([np.hstack(tiles[r0:r0+4]) for r0 in range(0,len(tiles),4)]))
print(np.round(np.degrees(bank[150::20])), np.round(head[150::40]))
