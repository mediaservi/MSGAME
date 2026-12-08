# VULKAN · el cielo del atardecer (v44.7). Parte del cielo de día (cielo-dia.jpg: la franja del HDRI CC0 que saca texturas_isla.py),
# se queda con la forma de sus nubes y lo pinta todo de nuevo: degradado morado → magenta → naranja hacia el horizonte, más encendido
# por el lado del sol, nubes oscuras con el vientre y los bordes en brasa, y el sol bajo.
# Uso: python3 atardecer.py cielo-dia.jpg cielo.jpg [elevación del sol en grados = 17.3] [u del sol = .595]
import sys
import numpy as np
from PIL import Image
import scipy.ndimage as ndi

D, S = sys.argv[1], sys.argv[2]; EL = float(sys.argv[3]) if len(sys.argv) > 3 else 17.3; US = float(sys.argv[4]) if len(sys.argv) > 4 else .595
im = np.asarray(Image.open(D).convert('RGB')).astype(np.float32)/255; h, w = im.shape[:2]
sm = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)**2*(3-2*np.clip((x-a)/(b-a), 0, 1))
mx = im.max(2); mn = im.min(2); sat = (mx-mn)/np.maximum(mx, 1e-3)
nube = sm(.50-sat, 0, .32)*sm(mx, .35, .7)                                   # dónde hay nube (poco color y clara)
nube = ndi.gaussian_filter(nube, 1.2); luzn = sm(mx, .78, 1.0)               # y cuánto le daba la luz
borde = np.clip(ndi.gaussian_filter(nube, 9)-ndi.gaussian_filter(nube, 2.5)*.55, 0, 1)*sm(nube, .02, .5)
e = np.deg2rad(90-(np.arange(h)+.5)/h*99)[:, None]*np.ones((1, w)); u = ((np.arange(w)+.5)/w)[None, :]*np.ones((h, 1))
az = (u-US)*2*np.pi; es = np.deg2rad(EL)
cosd = np.sin(e)*np.sin(es)+np.cos(e)*np.cos(es)*np.cos(az); ang = np.arccos(np.clip(cosd, -1, 1))    # distancia angular al sol
lado = .5+.5*np.cos(az)                                                       # 1 hacia el sol, 0 a la espalda
el = np.clip(np.rad2deg(e), -9, 90)
def rampa(x, pasos):
    xs = [p[0] for p in pasos]; return np.stack([np.interp(x, xs, [p[1][k] for p in pasos]) for k in range(3)], -1)
# lineal (antes de la gamma): del horizonte al cénit, por el lado del sol y por el contrario
sol_ = rampa(el, [(-9, (1.2, .36, .07)), (0, (1.9, .52, .06)), (5, (1.35, .30, .08)), (12, (.58, .13, .17)), (24, (.26, .075, .24)), (45, (.10, .045, .21)), (90, (.04, .026, .13))])
ctr_ = rampa(el, [(-9, (.30, .16, .30)), (0, (.42, .20, .36)), (6, (.36, .16, .40)), (16, (.20, .09, .34)), (40, (.08, .045, .20)), (90, (.04, .028, .13))])
k = (lado**1.05)[..., None]; cielo = ctr_*(1-k)+sol_*k
cielo += np.array([1.3, .46, .10])*np.exp(-(ang/.30)**2)[..., None]*.45+np.array([1.3, .6, .16])*np.exp(-(ang/.08)**2)[..., None]*.8
# nubes: oscuras y moradas por arriba, en brasa donde miran al sol bajo
cerca = np.exp(-(ang/.85)**2); bajo = sm(60-el, 0, 55)
osc = np.array([.085, .05, .13])+np.array([.10, .05, .09])*lado[..., None]
bra = rampa(np.clip(cerca*1.15, 0, 1), [(0, (.20, .07, .17)), (.35, (.60, .13, .15)), (.7, (1.0, .26, .06)), (1, (1.35, .46, .10))])
cn = osc*(.5+.5*sm(mx, .5, .95))[..., None]+bra*(luzn*(.25+.75*bajo)*(.05+.95*cerca**1.5)*.6)[..., None]
cn += bra*(borde*(.35+1.5*cerca))[..., None]*.8
a = np.clip(nube*1.15, 0, 1)[..., None]; col = cielo*(1-a)+cn*a
# el disco del sol: una brasa naranja con su halo
col += np.array([4.2, 1.5, .28])*sm(.034-ang, 0, .010)[..., None]+np.array([1.6, .5, .1])*np.exp(-(ang/.07)**2)[..., None]*.6
# calima del horizonte: lo funde con el color de la niebla de la isla
cal = sm(7-el, 0, 9)[..., None]*.55; col = col*(1-cal)+(np.array([.40, .19, .30])*(1-k)+np.array([1.6, .56, .15])*k)*cal
t = col*.40; t = (t*(2.51*t+.03))/(t*(2.43*t+.59)+.14); t = np.clip(t, 0, 1)**(1/2.2)
Image.fromarray((t*255).astype(np.uint8)).save(S, quality=90); print('cielo', t.shape)
