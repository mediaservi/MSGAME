# VULKAN · efectos rehechos para los altavoces pequeños de unas gafas (v43.5). Los originales del buzón eran casi todo subgrave
# (la explosión, un 68 % por debajo de 80 Hz): en las gafas no se oían y hacían distorsionar. Aquí se les quita el subgrave, se les da
# cuerpo en medios y se deja el pico controlado. Uso: python3 vulkan-voz.py <carpeta con los originales> <packs/onride/volcan/musica>
#   exp0.m4a (explosión) · eru0.m4a (erupción) · aeru0.m4a (erupción de fondo) · rue0.m4a (ruedas de vagoneta) · tra0.m4a (traqueteo de chapa)
import sys, subprocess, numpy as np
from scipy import signal
SR = 44100; ORI, SAL = sys.argv[1], sys.argv[2]
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', '0', '-i', ORI+'/'+f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
def escribe(f, x, kbps=96):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ac', '2', '-c:a', 'aac', '-b:a', '%dk' % kbps, SAL+'/'+f], input=x.astype(np.float32).tobytes(), check=True)
    print(f, '%.2f s  pico %.2f  rms %.1f dB' % (len(x)/SR, np.abs(x).max(), 10*np.log10((x*x).mean())))
def pasa(x, tipo, f, orden=2): return signal.sosfilt(signal.butter(orden, f, tipo, fs=SR, output='sos'), x)
def realce(x, f, q, db):                                  # campana
    A = 10**(db/40); w = 2*np.pi*f/SR; al = np.sin(w)/(2*q); b = [1+al*A, -2*np.cos(w), 1-al*A]; a = [1+al/A, -2*np.cos(w), 1-al/A]; return signal.lfilter(b, a, x)
def techo(x, pico, rms_db=None):                          # saturación suave + pico
    if rms_db is not None: x = x*10**((rms_db-10*np.log10((x*x).mean()+1e-12))/20)
    x = np.tanh(x/pico*1.1)*pico/np.tanh(1.1) if np.abs(x).max() > pico else x; return x/np.abs(x).max()*min(pico, np.abs(x).max())
def funde(x, a, b): n1, n2 = int(a*SR), int(b*SR); x = x.copy(); x[:n1] *= np.linspace(0, 1, n1); x[-n2:] *= np.linspace(1, 0, n2)**2; return x
def lazo(x, s):                                            # cose el final con el principio
    n = int(s*SR); y = x[:-n].copy(); k = np.linspace(0, 1, n); y[:n] = x[:n]*k+x[-n:]*(1-k); return y
r = np.random.default_rng(7)

# explosión: el golpe original sin subgrave + un estallido de ruido (chasquido y cola que se oscurece) → se entiende en cualquier altavoz
e = pasa(lee('exp0.m4a'), 'highpass', 95, 4); e = realce(realce(e, 320, .8, 7), 900, .9, 6); n = int(2.6*SR); t = np.arange(n)/SR
ru = r.standard_normal(n); cola = np.zeros(n)
for f0, f1, tau, g in ((250, 2600, .16, 1.0), (140, 900, .55, .8), (90, 420, 1.1, .6)):
    cola += g*pasa(ru, 'bandpass', [f0, f1], 2)*np.exp(-t/tau)
cola *= np.minimum(1, t/.004); chas = pasa(r.standard_normal(n), 'bandpass', [1500, 6000], 2)*np.exp(-t/.03)*.7
m = np.zeros(max(n, len(e))); m[:len(e)] += e/np.abs(e).max()*.8; m[:n] += cola/np.abs(cola).max()*.9+chas
escribe('fx-explosion.m4a', funde(techo(m, .8, -15), .002, .5))
# erupción (larga y de fondo): fuera subgrave, algo más de medios
for o, d, rms in (('eru0.m4a', 'fx-erupcion.m4a', -19), ('aeru0.m4a', 'amb-erupcion.m4a', -21)):
    x = realce(pasa(lee(o), 'highpass', 90, 4), 500, .7, 5); escribe(d, techo(x, .75, rms))
# rodar: las ruedas de vagoneta con los medios delante (antes, el 83 % por debajo de 250 Hz) + grano metálico; lazo de 4 s
x = lee('rue0.m4a'); x = realce(realce(pasa(x, 'highpass', 140, 3), 650, .7, 9), 1800, .8, 10)
gr = pasa(r.standard_normal(len(x)), 'bandpass', [700, 3200], 2); env = np.abs(signal.hilbert(pasa(lee('rue0.m4a'), 'highpass', 60, 2))); env = pasa(env, 'lowpass', 18, 2); gr *= env/env.max()
x = x/np.abs(x).max()+gr/np.abs(gr).max()*.35; escribe('amb-ruedas.m4a', techo(lazo(x, .35), .8, -17), 80)
# junta del raíl: un «clac» corto sacado del traqueteo de chapa
x = pasa(lee('tra0.m4a'), 'highpass', 220, 3); i = int(np.argmax(np.abs(x))); c = x[max(0, i-int(.004*SR)):i+int(.16*SR)]; c = c*np.exp(-np.arange(len(c))/SR/.045); escribe('fx-clac.m4a', funde(techo(c, .85), .002, .03), 96)
