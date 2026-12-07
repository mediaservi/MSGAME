# comprueba la costura de cada bucle: ritmo (envolvente de ataques) alrededor del final vs. alrededor del inicio, con desfase óptimo
import sys, json, subprocess, os, numpy as np
SR=48000
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
def onset(x,hop=480):
    w=np.hanning(1024); S=np.array([np.abs(np.fft.rfft(x[i:i+1024]*w)) for i in range(0,len(x)-1024,hop)]); S=np.log1p(S*10)
    o=np.maximum(0,np.diff(S,axis=0)).sum(1); return o-o.mean()
for d in sys.argv[1:]:
    j=json.load(open(os.path.join(d,'musica.json')))
    for k,p in [('durante',j.get('durante'))]+[('tramo',t) for t in j.get('tramos',[])]:
        if not p or 'lazo' not in p: continue
        x=dec(os.path.join(d,p['f'])); o=onset(x); fps=SR/480; s,e=[int(v*fps) for v in p['lazo']]
        W=int(3*fps); n=min(W,s); a=o[s-n:s]; b=o[e-n:e]   # lo que suena antes del final debe parecerse a lo que suena antes del inicio
        best=max((float(np.dot(a[max(0,-L):len(a)-max(0,L)][:min(len(a),len(b))-abs(L)], b[max(0,L):len(b)-max(0,-L)][:min(len(a),len(b))-abs(L)])/(np.linalg.norm(a)*np.linalg.norm(b)+1e-9)),L) for L in range(-30,31) if True)
        print(f"{os.path.basename(d.rstrip('/').rsplit('/musica',1)[0])}/{p['f']}: lazo {p['lazo'][1]-p['lazo'][0]:.2f}s  ritmo-corr {best[0]:.2f} desfase {best[1]/fps*1000:+.0f} ms")
