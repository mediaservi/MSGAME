import cv2, numpy as np, sys
sys.path.insert(0,'/tmp/msky/an'); import a_plano as A
Rs=np.load('/tmp/msky/an/plano.npy'); W,H=640,320; G=A.grid(W,H)
cap=cv2.VideoCapture('/tmp/msky/proxy.mp4'); out=[]; i=0
while True:
    ok,f=cap.read()
    if not ok: break
    if i%3==0:
        R=Rs[i//3]; out.append(A.remap_dirs(f,G@R.T))   # dirección en el marco del avión d_ref → d_t = R d_ref
    i+=1
out=np.array(out); np.save('/tmp/msky/an/der.npy',out)
fl=out[150:510].astype(np.float32)   # 75 s … 255 s (vuelo)
med=np.median(fl[::4],0); dev=np.mean(np.abs(fl[::2]-med).sum(-1),0)
cv2.imwrite('/tmp/msky/an/mediana.jpg',med.astype(np.uint8)); cv2.imwrite('/tmp/msky/an/desv.png',np.clip(dev*2,0,255).astype(np.uint8))
tiles=[cv2.resize(out[k],(320,160)) for k in range(140,520,20)]
while len(tiles)%5: tiles.append(tiles[-1]*0)
cv2.imwrite('/tmp/msky/an/der_hoja.jpg',np.vstack([np.hstack(tiles[r:r+5]) for r in range(0,len(tiles),5)]))
