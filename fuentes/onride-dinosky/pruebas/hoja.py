import sys
from PIL import Image
n=sys.argv[1]; k=int(sys.argv[2]); c=int(sys.argv[3]) if len(sys.argv)>3 else 2; esc=float(sys.argv[4]) if len(sys.argv)>4 else 1
ims=[Image.open('prev/%s_%d.jpg'%(n,i)) for i in range(k)]
W,H=ims[0].size; W=int(W*esc); H=int(H*esc); s=Image.new('RGB',(W*c,H*((k+c-1)//c)))
for i,im in enumerate(ims): s.paste(im.resize((W,H)),((i%c)*W,(i//c)*H))
s.save('prev/%s_hoja.jpg'%n,quality=86)
