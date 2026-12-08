# OnRide · FX del buzón (v42.6): recorta, funde la costura de los bucles y nivela los audios que Josep suelta en el «Buzón FX OnRide».
# Uso: bajar cada FX del buzón como <casilla>.webm (p. ej. vulkan.fx-olas.webm) a una carpeta, entrar en ella y
#   python3 -I <repo>/fuentes/onride-musica/fx-buzon.py <repo>/fuentes/onride-musica/fx-buzon.json durs.json   (rutas «out» relativas al repo: ejecutar con cwd = carpeta de los webm y ajustar)
# Campos: hp (Hz) paso alto de 4.º orden · ini/fin (s) recorte · lazo (s) fundido de costura para bucle · rms (dBFS) nivel · pico (dBFS) tope · ch canales · br calidad AAC.
import sys, subprocess, numpy as np, json
SR=48000
def load(f, ch, hp=0):
    af=['-af','highpass=f=%d:poles=2,highpass=f=%d:poles=2'%(hp,hp)] if hp else []   # v48 · paso alto (norma 08-12: nada por debajo de 100 Hz)
    raw=subprocess.run(['ffmpeg','-v','error','-i',f]+af+['-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,ch).copy()
def save(a,out,ch,br):
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','aac','-b:a',br,'-movflags','+faststart',out],input=a.astype(np.float32).tobytes(),check=True)
def rms_db(a):
    return 20*np.log10(np.sqrt(np.mean(a**2))+1e-9)
# job: src out ch mode(start,end,loopX,target_rms_db,peak_db, fadein, fadeout)
jobs=json.load(open(sys.argv[1])); res={}
for j in jobs:
    a=load(j['src'],j['ch'],j.get('hp',0))
    s=int(j.get('ini',0)*SR); e=int(j['fin']*SR) if j.get('fin') else len(a); a=a[s:e]
    X=j.get('lazo',0)
    if X:
        n=int(X*SR); w=np.linspace(0,1,n)[:,None]
        w_in=np.sin(w*np.pi/2); w_out=np.cos(w*np.pi/2)
        head=a[:n]; tail=a[-n:]
        a=np.concatenate([a[n:-n], tail*w_out+head*w_in])  # loop seam: end flows into start
    fi=j.get('fi',0.005); fo=j.get('fo',0.0 if X else 0.05)
    if fi and not X: k=int(fi*SR); a[:k]*=np.linspace(0,1,k)[:,None]
    if fo and not X: k=int(fo*SR); a[-k:]*=np.linspace(1,0,k)[:,None]
    g=10**((j['rms']-rms_db(a))/20); a=a*g
    pk=np.max(np.abs(a)); lim=10**(j.get('pico',-1)/20)
    if pk>lim: a=a*(lim/pk)
    save(a,j['out'],j['ch'],j['br']); res[j['out'].split('/')[-1]]=round(len(a)/SR,3)
    print(j['out'].split('/')[-1], 'dur %.2f rms %.1f pk %.1f'%(len(a)/SR, rms_db(a), 20*np.log10(np.max(np.abs(a)))))
json.dump(res,open(sys.argv[2],'w'))
