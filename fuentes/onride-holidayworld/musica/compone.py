"""Temas propios de HOLIDAY WORLD sobre melodías de dominio público, tocados con FluidR3_GM (licencia MIT).
   python3 compone.py  → navidad.wav, pascua.wav (bucle exacto: se tocan dos vueltas y se guarda la segunda, con la cola de la primera)"""
import mido, subprocess, sys
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s):
    p=N[s[0]]; i=1
    if s[i] in '#b': p+= 1 if s[i]=='#' else -1; i+=1
    return 12*(int(s[i:])+1)+p
TPB=480
class Pieza:
    def __init__(s,bpm): s.bpm=bpm; s.ev=[]; s.prog={}
    def inst(s,ch,p): s.prog[ch]=p
    def nota(s,ch,t,d,p,v=90):  # t, d en negras
        s.ev.append((t,1,ch,p,v)); s.ev.append((t+d*.95,0,ch,p,0))
    def linea(s,ch,t,notas,v=90,oct=0):
        for nm,d in notas:
            if nm!='-': s.nota(ch,t,d,n(nm)+12*oct,v)
            t+=d
        return t
    def guarda(s,f,vueltas,largo):
        mid=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack(); mid.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)))
        for ch,p in s.prog.items(): tr.append(mido.Message('program_change',channel=ch,program=p,time=0))
        ev=[]
        for k in range(vueltas): ev+=[(t+k*largo,a,ch,p,v) for (t,a,ch,p,v) in s.ev]
        ev.sort(key=lambda e:(e[0],e[1])); t0=0
        for t,a,ch,p,v in ev:
            dt=int(round((t-t0)*TPB)); t0+=dt/TPB
            tr.append(mido.Message('note_on' if a else 'note_off',channel=ch,note=p,velocity=v,time=dt))
        mid.save(f+'.mid'); seg=largo*60/s.bpm
        subprocess.run(['fluidsynth','-ni','-g','0.7','-r','48000','-F',f+'-2.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg','-v','error','-y','-ss','%.6f'%seg,'-t','%.6f'%seg,'-i',f+'-2.wav',f+'.wav'],check=True)
        print(f,'%.3f s'%seg)
AC={'G':['G2','D3','G3','B3','D4'],'C':['C3','G3','C4','E4','G4'],'D':['D3','A3','D4','F#4','A4'],'D7':['D3','A3','C4','F#4','A4'],'A7':['A2','E3','G3','C#4','E4'],'Em':['E2','B2','E3','G3','B3'],'Am':['A2','E3','A3','C4','E4'],
    'E':['E2','B2','E3','G#3','B3'],'B':['B2','F#3','B3','D#4','F#4'],'A':['A2','E3','A3','C#4','E4'],'B7':['B2','F#3','A3','D#4','F#4']}
def acomp(P,t,ac,compas=4,pad=True,arpa=False,vb=84):
    a=AC[ac]
    P.nota(1,t,1,n(a[0]),vb); P.nota(1,t+2,1,n(a[1]),vb-10)                      # bajo en pizzicato
    if arpa:
        for k in range(compas*2): P.nota(2,t+k*.5,.5,n(a[2+(k%3)])+(12 if k%4==3 else 0),58+6*(k%2==0))
    else:
        for b in (1,3):
            for x in a[2:]: P.nota(2,t+b,.9,n(x),56)                                # arpa en los tiempos débiles
    if pad:
        for x in a[2:]: P.nota(3,t,compas,n(x),38)                                  # colchón de cuerda
# ---------------- NAVIDAD: «Jingle Bells» (J. Pierpont, 1857), estribillo y estrofa ----------------
P=Pieza(116); P.inst(0,9); P.inst(4,8); P.inst(1,45); P.inst(2,46); P.inst(3,48); P.inst(5,73); P.inst(6,14)
q,h,w,e,dq=1,2,4,.5,1.5
est=[('B4',q),('B4',q),('B4',h), ('B4',q),('B4',q),('B4',h), ('B4',q),('D5',q),('G4',dq),('A4',e), ('B4',w),
     ('C5',q),('C5',q),('C5',dq),('C5',e), ('C5',q),('B4',q),('B4',q),('B4',e),('B4',e), ('B4',q),('A4',q),('A4',q),('B4',q), ('A4',h),('D5',h),
     ('B4',q),('B4',q),('B4',h), ('B4',q),('B4',q),('B4',h), ('B4',q),('D5',q),('G4',dq),('A4',e), ('B4',w),
     ('C5',q),('C5',q),('C5',dq),('C5',e), ('C5',q),('B4',q),('B4',q),('B4',e),('B4',e), ('D5',q),('D5',q),('C5',q),('A4',q), ('G4',w)]
acE=['G','G','G','G','C','G','A7','D7','G','G','G','G','C','G','D7','G']
estr=[('D4',q),('B4',q),('A4',q),('G4',q), ('D4',h+q),('D4',e),('D4',e), ('D4',q),('B4',q),('A4',q),('G4',q), ('E4',w),
      ('E4',q),('C5',q),('B4',q),('A4',q), ('F#4',w), ('D5',q),('D5',q),('C5',q),('A4',q), ('B4',w),
      ('D4',q),('B4',q),('A4',q),('G4',q), ('D4',w), ('D4',q),('B4',q),('A4',q),('G4',q), ('E4',w),
      ('E4',q),('C5',q),('B4',q),('A4',q), ('D5',q),('D5',q),('D5',q),('D5',q), ('E5',q),('D5',q),('C5',q),('A4',q), ('G4',h),('D5',h)]
acS=['G','G','G','C','C','D7','D7','G','G','G','G','C','C','D7','D7','G']
t=0
P.linea(0,t,est,96,oct=1); P.linea(4,t,est,70)                       # glockenspiel + celesta
for k,a in enumerate(acE): acomp(P,k*4,a)
t=64
P.linea(5,t,estr,88,oct=1); P.linea(4,t,estr,60,oct=1)               # la estrofa, en flauta con celesta
for k,a in enumerate(acS): acomp(P,t+k*4,a,arpa=True,pad=True)
for b in range(128*2):                                                # cascabeles a corcheas, con acento al tiempo
    P.nota(9,b*.5,.4,83,70 if b%2==0 else 38)
for c in (12,28,44,60): P.nota(6,c*4//4*1.0 if False else c*1.0+3,3,n('D5') if c in (28,) else n('G4'),62)   # campanas al cierre de frase
P.guarda('navidad',2,128)
# ---------------- PASCUA: «La primavera» (A. Vivaldi, 1725), primer tema ----------------
P=Pieza(100); P.inst(0,73); P.inst(4,9); P.inst(1,45); P.inst(2,46); P.inst(3,48); P.inst(5,40)
s=.25
A=[('G#5',e),('G#5',e),('G#5',e),('F#5',s),('E5',s),('B5',dq),('B5',s),('A5',s),
   ('G#5',e),('G#5',e),('G#5',e),('F#5',s),('E5',s),('B5',dq),('B5',s),('A5',s),
   ('G#5',e),('A5',s),('B5',s),('A5',e),('G#5',e),('F#5',e),('D#5',e),('B4',q-e),('E5',e)]
B=[('B5',e),('A5',s),('G#5',s),('A5',e),('B5',e),('C#6',q),('B5',e),('E5',e),
   ('B5',e),('A5',s),('G#5',s),('A5',e),('B5',e),('C#6',q),('B5',e),('E5',e),
   ('C#6',e),('B5',e),('A5',e),('G#5',e),('F#5',e),('E5',e),('F#5',q),
   ('E5',h+q),('-',e),('E5',e)]
acA=['E','E','B']; acB=['E','E','A','E']
t=0; orden=[(A,acA,0,96),(A,acA,4,70),(B,acB,0,96),(B,acB,4,70)]
for mel,ac,ch,v in orden:
    P.linea(ch,t,mel,v); P.linea(5,t,mel,54 if ch==0 else 40,oct=-1)   # flauta (y eco en glockenspiel), violín una octava abajo
    for k,a in enumerate(ac):
        acomp(P,t+k*4,a,arpa=True,pad=True,vb=76)
        if a=='A': P.nota(1,t+k*4+2,1,n('B2'),70)
    t+=len(ac)*4
P.guarda('pascua',2,t)
