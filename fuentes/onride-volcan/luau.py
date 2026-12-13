# VULKAN · luau: accesorios para vestir a los personajes base de 22 huesos (aldeano, aldeana, herrero «lite») de bailarines y músicos de luau → luau.glb.
# Uso: python3 luau.py <carpeta de salida>     (copiar luau.glb a packs/onride/volcan/; las posiciones de los huesos están en luau_huesos.json, volcadas del esqueleto en reposo)
# Unidades del espacio del esqueleto en reposo (altura total ≈ 2, ≈ 0,86 m por unidad). Cada nodo se llama «<personaje>_<parte>@<Hueso>»: el visor (onride-vulkan-luau.js)
# lo une al hueso indicado con peso 1 (piezas vestidas: falda de hojas, coronas, leis, muñequeras…) o, si el hueso es «-», lo deja suelto (ukelele, ipu: los coloca la mano).
# El alfa del color por vértice lleva el brillo (piezas lisas) o, en las hojas y el pelo, la amplitud del meneo (0 en la base, 1 en la punta).
import sys, json, math, os
import numpy as np
from fauna_lib import *
from tiki_decor import tubo_directo, cuerda_col

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
HUE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'luau_huesos.json')))
V3 = lambda *a: np.array(a, np.float64)

def unit(v): v = np.asarray(v, np.float64); return v/max(np.linalg.norm(v), 1e-9)

def marco(largo, z):
    """Marco de una pieza: y' = -dirección de caída (largo), z' = hacia fuera; x' = y' × z'."""
    y = -unit(largo); z = unit(np.asarray(z, np.float64)-y*(np.asarray(z, np.float64)@y)); x = np.cross(y, z); return x, y, z

def hoja_local(L, w, caida=.18, fold=.35, rizo=.05, fase=0., nu=8, nv=5):
    """Hoja larga y puntiaguda (hoja de ti): nace en el origen y cuelga hacia −y; el medio se pliega en V, la punta se curva hacia fuera (+z).
    Devuelve vértices, caras y la coordenada u (0 base, 1 punta) y v (−1…1)."""
    u = np.linspace(0, 1, nu)[:, None]*np.ones((1, nv)); v = np.linspace(-1, 1, nv)[None, :]*np.ones((nu, 1))
    wu = w*(.28+.72*np.sin(np.pi*np.clip(u, 0, 1)**.72)**.85)*(1-.9*u**6)
    x = v*wu; y = -L*u; z = caida*L*u**2+fold*np.abs(v)*wu*-1+rizo*w*np.sin(u*9+fase)*v-.0
    z = z+fold*wu*(1-np.abs(v))*.55                                      # el nervio central abomba hacia fuera, los bordes caen
    V = np.stack([x, y, z], -1).reshape(-1, 3)
    F = []
    for i in range(nu-1):
        for j in range(nv-1):
            a = i*nv+j; F += [(a, a+nv, a+1), (a+1, a+nv, a+nv+1)]
    return V, np.array(F, np.int32), u.reshape(-1), v.reshape(-1)

class Malla:
    def __init__(self): self.V = []; self.F = []; self.C = []; self.n = 0
    def mete(self, V, F, C):
        self.V.append(V); self.F.append(F+self.n); self.C.append(C); self.n += len(V)
    def pieza(self, nombre, pivote=(0, 0, 0)):
        V = np.concatenate(self.V).astype(np.float32); F = np.concatenate(self.F).astype(np.int32); C = np.concatenate(self.C).astype(np.float32)
        p = malla_directa(nombre, V, F, lambda v, n: C[:, :3], pivote); p['C'] = np.concatenate([np.clip(C[:, :3], 0, 1), C[:, 3:4]], 1).astype(np.float32); return p

def hoja(M, origen, caida_dir, hacia_fuera, L, w, rng, col=((.03, .12, .025), (.07, .33, .05), (.20, .38, .06)), amp=1.0, **kw):
    """Coloca una hoja con origen, dirección de caída y 'fuera' (z'). Color: base oscura, centro verde vivo, punta dorada; el nervio, más claro. Alfa = meneo."""
    V, F, u, v = hoja_local(L, w, fase=rng.random()*6.28, **kw); x, y, z = marco(caida_dir, hacia_fuera)
    W = origen+V[:, 0:1]*x+V[:, 1:2]*y+V[:, 2:3]*z
    t = rng.random()*.25; a = np.array(col[0]); b = np.array(col[1]); c = np.array(col[2])
    C = mezcla(np.tile(a, (len(u), 1)), np.tile(b, (len(u), 1)), suave(0, .45, u))
    C = mezcla(C, np.tile(c, (len(u), 1)), suave(.7, 1, u)*.7)
    C = C*(1+.18*np.exp(-(v/.14)**2)[:, None])*(.85+t)                    # nervio más claro, variación entre hojas
    C = C*(1-.12*(np.abs(v)))[:, None]
    A = (amp*u**1.4)[:, None]
    M.mete(W, F, np.concatenate([C, A], 1))

def anillo_hojas(M, centro, eje, radio, n, L, w, beta, rng, rx=None, rz=None, fase=0., **kw):
    """Corona de hojas: n hojas nacen en un anillo alrededor de «eje» (dirección de caída) y se abren β radianes hacia fuera."""
    eje = unit(eje); a = unit(np.cross(eje, (0, 0, 1.0)) if abs(eje[2]) < .9 else np.cross(eje, (1, 0, 0))); b = np.cross(eje, a)
    for k in range(n):
        ph = fase+2*math.pi*k/n; rad = math.cos(ph)*a+math.sin(ph)*b
        o = np.asarray(centro, np.float64)+rad*radio*np.array([rx or 1, 1, rz or 1])*.0+rad*radio
        if rx is not None: o = np.asarray(centro, np.float64)+np.cos(ph)*a*rx+np.sin(ph)*b*(rz if rz else rx)
        rad = unit(o-np.asarray(centro, np.float64))
        d = math.cos(beta)*eje+math.sin(beta)*rad
        hoja(M, o, d, rad+eje*0, L*(.9+.2*rng.random()), w, rng, **kw)

def flor_hibisco(M, c, normal, r, rng, col=(.80, .04, .06)):
    """Hibisco: cinco pétalos en copa (rejilla 3×4 cada uno), centro oscuro y un estambre amarillo que sale al frente."""
    n_ = unit(normal); a = unit(np.cross(n_, (0, 1, .1))); b = np.cross(n_, a); ph0 = rng.random()*6.28
    for k in range(5):
        ph = ph0+2*math.pi*k/5; nu, nv = 3, 3
        u = np.linspace(0, 1, nu)[:, None]*np.ones((1, nv)); v = np.linspace(-1, 1, nv)[None, :]*np.ones((nu, 1))
        ancho = r*.72*np.sin(np.pi*(.18+.82*u)**.9)**.7*(1+.1*u); rad = r*(.08+.92*u)
        lat = v*ancho; alt = .55*r*u**1.6-.18*r*np.abs(v)*u*.0+.12*r*(v**2)*u
        dirr = math.cos(ph)*a+math.sin(ph)*b; tan = -math.sin(ph)*a+math.cos(ph)*b
        P = c+rad[..., None]*dirr+lat[..., None]*tan+alt[..., None]*n_
        V = P.reshape(-1, 3); F = []
        for i in range(nu-1):
            for j in range(nv-1): q = i*nv+j; F += [(q, q+nv, q+1), (q+1, q+nv, q+nv+1)]
        uu = u.reshape(-1); C = mezcla(np.tile(np.array((.30, .0, .02)), (len(uu), 1)), np.tile(np.array(col), (len(uu), 1)), suave(0, .5, uu))*(.85+.2*rng.random())
        C = mezcla(C, np.tile(np.array((.95, .15, .1)), (len(uu), 1)), suave(.7, 1, uu)*.3)
        M.mete(V, np.array(F, np.int32), np.concatenate([C, np.full((len(uu), 1), .25)], 1))
    # estambre
    t = np.linspace(0, 1, 4); path = np.stack([c+n_*(r*.1+r*.9*s)+a*r*.15*s*s for s in t]); p = tubo_directo('e', path, np.array([.012, .010, .009, .014])*r/.07, 4, lambda v, nn, s: np.tile(np.array((.9, .65, .05)), (len(v), 1)))
    M.mete(p['V']+p['piv'], p['F'], np.concatenate([p['C'][:, :3], np.full((len(p['V']), 1), .2)], 1))

def flor_plumeria(M, c, normal, r, rng, col=(.92, .88, .72)):
    """Plumería: cinco pétalos anchos, torcidos, blancos con el corazón amarillo (los leis de bienvenida)."""
    n_ = unit(normal); a = unit(np.cross(n_, (0, 1, .1))); b = np.cross(n_, a); ph0 = rng.random()*6.28
    for k in range(5):
        ph = ph0+2*math.pi*k/5; dirr = math.cos(ph)*a+math.sin(ph)*b; tan = -math.sin(ph)*a+math.cos(ph)*b
        nu, nv = 3, 3; u = np.linspace(0, 1, nu)[:, None]*np.ones((1, nv)); v = np.linspace(-1, 1, nv)[None, :]*np.ones((nu, 1))
        ancho = r*.62*np.sin(np.pi*(.2+.8*u)**.85)**.6; rad = r*(.06+.94*u)
        P = c+rad[..., None]*dirr+(v*ancho)[..., None]*tan+(.3*r*u**1.4+.1*r*v**2*u)[..., None]*n_+(.2*r*u*v)[..., None]*dirr*0
        V = P.reshape(-1, 3); F = []
        for i in range(nu-1):
            for j in range(nv-1): q = i*nv+j; F += [(q, q+nv, q+1), (q+1, q+nv, q+nv+1)]
        uu = u.reshape(-1); C = mezcla(np.tile(np.array((.95, .72, .12)), (len(uu), 1)), np.tile(np.array(col)*(.9+.15*rng.random()), (len(uu), 1)), suave(0, .35, uu))
        C = mezcla(C, np.tile(np.array((.95, .55, .55)), (len(uu), 1)), suave(.55, 1, uu)*(.25 if rng.random() < .3 else 0))
        M.mete(V, np.array(F, np.int32), np.concatenate([C, np.full((len(uu), 1), .2)], 1))

def lei(M, B, rng, flor, r, n, sag, y0, rx, rz, zc, col=None, cuenta=None):
    """Collar de flores alrededor del cuello que cae sobre el pecho (curva cerrada con el hueco abajo, delante)."""
    for k in range(n):
        ps = 2*math.pi*(k+.5)/n; fr = (1+math.cos(ps))/2                                # 1 delante, 0 detrás
        y = y0-sag*fr**1.7; z = zc+rz*math.cos(ps)*(1-.28*(fr**1.7)*sag/.3); x = rx*math.sin(ps)*(1+.2*fr**1.7)
        c = V3(x, y, z); nor = unit((x*.7, .45+.0*fr, z*.9+.12)); kw = dict(col=col) if col else {}
        flor(M, c, nor, r*(.9+.25*rng.random()), rng, **kw)

def corona(M, B, rng, n=11, y0=.73, rx=.40, rz=.40, zc=-.03, r=.075, inclina=.07):
    for k in range(n):
        ps = 2*math.pi*(k+.5)/n; y = y0+inclina*(-math.cos(ps)); x = rx*math.sin(ps); z = zc+rz*math.cos(ps)
        nor = unit((x*1.0, .55, z*1.0)); flor_hibisco(M, V3(x, y, z), nor, r*(.92+.22*rng.random()), rng)
        # entre flor y flor, un par de hojitas de la guirnalda
        ps2 = ps+math.pi/n; x2 = rx*math.sin(ps2); z2 = zc+rz*math.cos(ps2); y2 = y0+inclina*(-math.cos(ps2))-.005
        for s in (-1, 1):
            o = V3(x2, y2, z2); rad = unit((x2, 0, z2-zc)); tan = V3(-rad[2], 0, rad[0])
            hoja(M, o, unit(rad*.7+tan*s*.9+V3(0, .25, 0)), unit(V3(0, 1, 0)+rad*.3), .11, .028, rng, caida=.1, amp=0)

def pelo_largo(M, B, rng, n=15, ancho=.07, col=(.05, .03, .03)):
    """Melena negra: dos capas de tiras que cuelgan por la espalda desde la nuca hasta la cintura, con onda y brillo; las puntas se mecen."""
    cab = V3(0, .66, -.03)
    for capa in (0, 1):
        for k in range(n):
            t = (k+.5+.5*capa)/(n+.5)*2-1; x0 = t*(.40-.03*capa); zb = -math.sqrt(max(1-(x0/.46)**2, .05))*.40+cab[2]-.035*capa
            ond = .03*math.sin(k*1.9+capa)
            pts = [V3(x0, .62, zb), V3(x0*1.02+ond, .35, zb-.07-.02*capa), V3(x0*.97, .05, -.27-.02*abs(t)-.04*capa), V3(x0*.9+ond*1.5, -.30-.04*capa, -.30-.05*capa)]
            q = curva(np.array(pts), 9); w = ancho*(1-.40*np.linspace(0, 1, 9)**3)*(.85+.3*rng.random())
            Vv = []
            for i in range(9): Vv.append(q[i]+V3(-w[i], 0, 0)); Vv.append(q[i]+V3(w[i], 0, 0))
            Vv = np.array(Vv, np.float32); F = []
            for i in range(8): a_ = 2*i; F += [(a_, a_+2, a_+1), (a_+1, a_+2, a_+3)]
            uu = np.repeat(np.linspace(0, 1, 9), 2); C = np.tile(np.array(col), (len(uu), 1))*(.7+.7*rng.random())*(1-.25*capa)
            C = C*(1+1.2*np.exp(-((uu-.3)/.1)**2))[:, None]                               # brillo del pelo
            M.mete(Vv, np.array(F, np.int32), np.concatenate([C, (uu**1.6*.7)[:, None]], 1))

def tela_taparrabo(M, B, rng, y_top=-.33, y_bot=-.74, rx=.31, rz=.27, ancho=.62, cuando='f'):
    """Taparrabos de tapa: una tira ancha delante y otra detrás colgada de un cinturón de cuerda; estampado geométrico (zigzag y triángulos) en el color."""
    nu, nv = 22, 18; hc = B['Hips'][2]
    for lado in (1, -1):
        u = np.linspace(0, 1, nu)[:, None]*np.ones((1, nv)); v = np.linspace(-1, 1, nv)[None, :]*np.ones((nu, 1))
        ang = v*ancho*(1.0-.2*u); y = y_top+(y_bot-y_top)*u+.02*np.sin(v*5)*u
        radx = rx*(1+.12*u); radz = rz*(1+.2*u)
        P = np.stack([radx*np.sin(ang), y, hc+lado*(radz*np.cos(ang)+.025*u)], -1).reshape(-1, 3)
        F = []
        for i in range(nu-1):
            for j in range(nv-1): q = i*nv+j; F += ([(q, q+nv, q+1), (q+1, q+nv, q+nv+1)] if lado > 0 else [(q, q+1, q+nv), (q+1, q+nv+1, q+nv)])
        uu = u.reshape(-1); vv = v.reshape(-1)
        zig = np.abs(((vv*5+uu*0) % 1)-.5)*2                                              # diente de sierra en x
        fila = (uu*7) % 1; banda = np.floor(uu*7).astype(int)
        diente = (fila < (zig*.8+.1))                                                     # triángulos que apuntan hacia abajo
        ocre = np.array((.62, .30, .08)); marron = np.array((.20, .08, .04)); crema = np.array((.70, .52, .30))
        C = np.where((banda % 2 == 0)[:, None], np.where(diente[:, None], ocre, marron), np.where(diente[:, None], crema, marron*1.3))
        borde = (np.abs(vv) > .9)|(uu < .05)|(uu > .95); C = np.where(borde[:, None], marron*.6, C)*(.9+.1*rng.random())
        M.mete(P.astype(np.float32), np.array(F, np.int32), np.concatenate([C, np.full((len(uu), 1), 0.0)], 1))
    # cinturón de cuerda: tubo en elipse alrededor de la cintura
    n = 28; ps = np.linspace(0, 2*math.pi, n+1); path = np.stack([(rx+.015)*np.sin(ps), np.full(n+1, y_top+.015), hc+(rz+.015)*np.cos(ps)], 1)
    p = tubo_directo('cinto', path, np.full(n+1, .028), 5, lambda v, nn, s: cuerda_col(s*30), cierra=False)
    M.mete(p['V']+p['piv'], p['F'], np.concatenate([p['C'][:, :3], np.zeros((len(p['V']), 1))], 1))

def falda(M, B, rng, y_top, rx, rz, capas=((.62, 18, .40, .08, .0, 0.), (.84, 20, .46, .085, .5, 1.), (1.05, 17, .40, .085, .25, 2.)), hc=0.):
    """Falda de hojas de ti: tres capas de hojas largas que nacen en la cintura y se abren al caer; la de abajo, más corta y con la mitad de paso."""
    for k, (beta, n, L, w, fase, capa) in enumerate(capas):
        for j in range(n):
            ph = 2*math.pi*(j+fase/ (2 if fase else 1)*.5)/n+(k % 2)*math.pi/n
            o = V3(rx*math.sin(ph), y_top-k*.028, hc+rz*math.cos(ph)); rad = unit((o[0], 0, o[2]-hc)); d = math.cos(beta*.78)*V3(0, -1, 0)+math.sin(beta*.78)*rad
            hoja(M, o, d, rad, L*(.9+.2*rng.random()), w*(.9+.2*rng.random()), rng, caida=.1+.1*capa/2, amp=1.0, col=((.025, .11, .02), (.06, .30, .04), (.18, .36, .06)) if k != 1 else ((.03, .13, .025), (.08, .36, .05), (.22, .40, .07)))
    # cinturón de cuerda
    n = 30; ps = np.linspace(0, 2*math.pi, n+1); path = np.stack([(rx+.01)*np.sin(ps), np.full(n+1, y_top+.02), hc+(rz+.01)*np.cos(ps)], 1)
    p = tubo_directo('c', path, np.full(n+1, .03), 5, lambda v, nn, s: cuerda_col(s*34), cierra=False); M.mete(p['V']+p['piv'], p['F'], np.concatenate([p['C'][:, :3], np.zeros((len(p['V']), 1))], 1))

def muneca(M, B, lado, rng, n=7, L=.15, w=.05, dist=.075, radio=.075):
    """Muñequera de hojas: anillo de hojas que se abren hacia la mano."""
    fa = V3(*B[lado+'ForeArm']); ma = V3(*B[lado+'Hand']); eje = unit(ma-fa); c = ma-eje*dist
    anillo_hojas(M, c, eje, radio, n, L, w, 1.05, rng, caida=.2, amp=.5)

def tobillera(M, B, lado, rng, n=8, L=.17, w=.055, radio=.095):
    """Tobillera de hojas: anillo alrededor del tobillo con las hojas hacia abajo y afuera."""
    pie = V3(*B[lado+'Foot']); c = V3(pie[0], pie[1]+.07, pie[2])
    anillo_hojas(M, c, V3(0, -1, 0), radio, n, L, w, .85, rng, caida=.2, amp=.5)

def brazalete(M, B, lado, rng, col=(.06, .04, .03)):
    """Brazalete de cuerda negra/tatuaje en el brazo (arriba del codo)."""
    a = V3(*B[lado+'Arm']); f = V3(*B[lado+'ForeArm']); c = a+(f-a)*.55; eje = unit(f-a)
    p1 = unit(np.cross(eje, (0, 0, 1))); p2 = np.cross(eje, p1); n = 14; ps = np.linspace(0, 2*math.pi, n+1)
    for off in (-.03, 0, .03):
        path = np.stack([c+eje*off+(math.cos(t)*p1+math.sin(t)*p2)*.105 for t in ps])
        p = tubo_directo('b', path, np.full(n+1, .016), 4, lambda v, nn, s: np.tile(np.array(col), (len(v), 1)), cierra=False)
        M.mete(p['V']+p['piv'], p['F'], np.concatenate([p['C'][:, :3], np.full((len(p['V']), 1), .3)], 1))

def collar_conchas(M, B, rng, y0=.12, sag=.22, rx=.26, rz=.27, zc=0.):
    pass

def accesorios(nombre, tipo, B, sem, cz=.19):
    """Devuelve las piezas «<nombre>_<parte>@<hueso>» de un personaje."""
    rng = np.random.default_rng(sem); out = []; H = B
    def mk(parte, hueso, M): 
        if M.n: out.append(M.pieza('%s_%s@%s' % (nombre, parte, hueso)))
    sp2 = H['Spine2']; neck = H['Neck']; rzl = max(.24, cz-neck[2]+.08)                  # hasta donde llega el pecho por delante
    if tipo == 'hula':
        M = Malla(); falda(M, H, rng, y_top=H['Hips'][1]+.115, rx=.33, rz=.30, hc=H['Hips'][2]); mk('falda', 'Hips', M)
        M = Malla(); corona(M, H, rng, y0=.76); mk('corona', 'Head', M)
        M = Malla(); pelo_largo(M, H, rng); mk('pelo', 'Head', M)
        M = Malla(); lei(M, H, rng, flor_hibisco, .062, 20, .31, neck[1]-.01, .27, rzl, neck[2]+.02, cuenta=None); lei(M, H, rng, flor_hibisco, .052, 15, .20, neck[1]+.0, .245, rzl-.03, neck[2]+.01); mk('lei', 'Spine2', M)
        for lado in ('Left', 'Right'):
            M = Malla(); muneca(M, H, lado, rng); mk('muneca'+lado, lado+'ForeArm', M)
            M = Malla(); tobillera(M, H, lado, rng); mk('tobillo'+lado, lado+'Foot', M)
    elif tipo == 'falda':
        M = Malla(); falda(M, H, rng, y_top=H['Hips'][1]+.12, rx=.32, rz=.28, hc=H['Hips'][2]); mk('falda', 'Hips', M)
        M = Malla(); lei(M, H, rng, flor_plumeria, .06, 28, .30, neck[1]-.01, .27, rzl, neck[2]+.02); lei(M, H, rng, flor_plumeria, .05, 24, .16, neck[1], .26, rzl-.03, neck[2]+.01, col=(.92, .75, .55)); mk('lei', 'Spine2', M)
        M = Malla(); brazalete(M, H, 'Left', rng); mk('brazalete', 'LeftArm', M)
        for lado in ('Left', 'Right'):
            M = Malla(); muneca(M, H, lado, rng); mk('muneca'+lado, lado+'ForeArm', M)
            M = Malla(); tobillera(M, H, lado, rng); mk('tobillo'+lado, lado+'Foot', M)
    elif tipo == 'uke':
        M = Malla(); lei(M, H, rng, flor_plumeria, .062, 28, .27, neck[1]-.01, .27, rzl, neck[2]+.02); lei(M, H, rng, flor_plumeria, .05, 24, .14, neck[1], .26, rzl-.03, neck[2]+.01, col=(.95, .86, .45)); mk('lei', 'Spine2', M)
        M = Malla(); flor_hibisco(M, V3(.34, .68, .0), unit((1, .5, .1)), .085, rng, col=(.95, .30, .05)); mk('flor', 'Head', M)
    elif tipo == 'ipu':
        M = Malla(); tela_taparrabo(M, H, rng); mk('taparrabo', 'Hips', M)
        M = Malla(); lei(M, H, rng, flor_plumeria, .06, 28, .30, neck[1]-.01, .27, rzl, neck[2]+.02); mk('lei', 'Spine2', M)
        for lado in ('Left', 'Right'):
            M = Malla(); muneca(M, H, lado, rng, n=6, L=.12, w=.045); mk('muneca'+lado, lado+'ForeArm', M)
            M = Malla(); tobillera(M, H, lado, rng, n=7, L=.15); mk('tobillo'+lado, lado+'Foot', M)
        M = Malla(); brazalete(M, H, 'Right', rng); mk('brazalete', 'RightArm', M)
    return out

# ---------- props ----------
def ukelele():
    """Ukelele de madera: cuerpo en ocho con boca y puente, mástil con trastes, pala con cuatro clavijas y cuatro cuerdas. Cuerpo en el plano XY (cara +z), mástil hacia +x; unidades del esqueleto."""
    res = .0042; X, Y, Z, lo, res = grid((-.22, -.16, -.075), (.58, .16, .075), res)
    def dcirc(cx, cy, r): return np.hypot(X-cx, Y-cy)-r
    c2 = smin(dcirc(-.085, 0, .125), dcirc(.075, 0, .092), .06)
    c2 = np.maximum(c2, -(.075-np.abs(Y)*0)*0-9)                                     # contorno 2D
    cuerpo = np.maximum(c2+.0, 0)  # placeholder
    r = .014; hz = .045*(1-.18*np.clip(np.hypot(X+.085, Y)/.125, 0, 1)**2)
    w1, w2 = c2+r, np.abs(Z)-hz+r
    d = np.sqrt(np.maximum(w1, 0)**2+np.maximum(w2, 0)**2)+np.minimum(np.maximum(w1, w2), 0)-r
    # tapa: bocana y rosetón
    d = smax(d, -np.maximum(dcirc(.045, 0, .032), -(Z-.028)), .004)
    # mástil y pala
    mast = np.maximum(np.maximum(np.abs(Y)-.030+.006*np.clip((X-.1)*2, 0, 1), np.abs(Z-.012)-.020), np.maximum(.1-X, X-.43)); mast = np.maximum(mast, -(X-.1)+.0)
    d = smin(d, mast-.004, .012)
    pala = np.maximum(np.maximum(np.abs(Y)-.045, np.abs(Z-.004)-.017), np.maximum(.42-X, X-.54)); d = smin(d, pala-.006, .01)
    for sx, sy in ((.455, -.052), (.455, .052), (.51, -.052), (.51, .052)): d = smin(d, cap(X, Y, Z, (sx, sy, .0), (sx, sy*1.5, .0), .006, .006), .002)
    d = d+(np.random.default_rng(2).random(d.shape).astype(np.float32)-.5)*3e-4
    def col(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]
        tapa = suave(.02, .035, z)*(x < .1)
        madera = np.array((.52, .26, .09)); lado = np.array((.30, .14, .05)); mastil = np.array((.36, .19, .07)); negro = np.array((.05, .03, .02)); claro = np.array((.78, .66, .45))
        c = mezcla(np.tile(lado, (len(x), 1)), np.tile(madera, (len(x), 1)), tapa)
        veta = .08*np.sin(y*120+x*20)
        c = c*(1+veta)[:, None]
        c = mezcla(c, np.tile(mastil, (len(x), 1)), (x > .09)*1.0)
        diapason = (x > .1)&(x < .44)&(z > .02)&(np.abs(y) < .03); c = np.where(diapason[:, None], negro*(1+2*(np.abs(((x*30) % 1)-.5) < .06)[:, None]*1.0), c)   # trastes
        c = np.where(((x > .42)&(z > .0)&(np.abs(y) < .046))[:, None]*np.ones((1, 3), bool), mezcla(c, np.tile(negro, (len(x), 1)), np.full(len(x), .6)), c)
        rosa = (np.hypot(x-.045, y) < .040)&(z > .02); c = np.where(rosa[:, None], np.where((np.hypot(x-.045, y) < .031)[:, None], negro*.6, claro*.5), c)
        puente = (np.abs(x+.14) < .02)&(np.abs(y) < .06)&(z > .03); c = np.where(puente[:, None], negro*1.5, c)
        return ao_c(c, ao, .6)
    p = pieza('ukelele', d, lo, res, 5200, col); p['C'][:, 3] = .55
    # cuerdas: cuatro hilos del puente a la clavija
    ps = []
    for i, sy in enumerate((-.0225, -.0075, .0075, .0225)):
        path = np.array([(-.14, sy*.8, .046), (.0, sy*.9, .052), (.45, sy*2.0, .031), (.50, sy*2.3, .0)])
        pc = tubo_directo('cuerda', curva(path, 8), np.full(8, .0017), 3, lambda v, nn, s: np.tile(np.array((.55, .52, .44)), (len(v), 1)), cierra=False); ps.append(pc)
    return une('ukelele@-', [p]+ps)

def ipu():
    """Ipu heke: dos calabazas pulidas una sobre otra (la de abajo, grande), con la boca arriba y un aro; ocre con vetas oscuras. Eje y, base en y = 0."""
    res = .0055; X, Y, Z, lo, res = grid((-.30, -.02, -.30), (.30, .60, .30), res)
    A = el(X, Y, Z, (0, .205, 0), (.205, .205, .205)); B = el(X, Y, Z, (0, .50, 0), (.130, .105, .130))
    d = smin(A, B, .085); d = smax(d, -(np.hypot(X, Z)-.055)-(0), .0)                                  # placeholder
    d = np.maximum(d, -(.0))
    d = smin(A, B, .075)
    d = smax(d, -np.maximum(np.hypot(X, Z)-.068, Y-.55), .006)                                           # la boca
    aro = np.maximum(np.abs(np.hypot(X, Z)-.075)-.018, np.abs(Y-.585)-.02); d = smin(d, aro-.004, .012)
    ang = np.arctan2(Z, X)
    d = d+.004*np.sin(ang*6+Y*14)*np.clip(1-Y*0, 0, 1)*0
    d = np.maximum(d, -(Y+.0))*0+d
    d = d+(np.random.default_rng(5).random(d.shape).astype(np.float32)-.5)*3e-4
    def col(v, n, ao):
        x, y, z = v[:, 0], v[:, 1], v[:, 2]; ang = np.arctan2(z, x)
        base = np.array((.62, .30, .07)); osc = np.array((.30, .13, .04)); clar = np.array((.80, .50, .16))
        c = mezcla(np.tile(base, (len(y), 1)), np.tile(clar, (len(y), 1)), np.clip(.5+.5*np.sin(y*9+ang*2), 0, 1)*.5)
        c = mezcla(c, np.tile(osc, (len(y), 1)), np.clip(.5+.5*np.sin(ang*5+y*21), 0, 1)**5*.8)
        banda = (np.abs(y-.405) < .012)|(np.abs(y-.30) < .008); c = np.where(banda[:, None], osc*.7, c)
        boca = (y > .56)&(np.hypot(x, z) < .07); c = np.where(boca[:, None], np.array((.06, .03, .015))[None, :], c)
        return ao_c(c, ao, .55)
    p = pieza('ipu', d, lo, res, 4200, col); p['C'][:, 3] = .7; p['nombre'] = 'ipu@-'; return p

if __name__ == '__main__':
    ps = []
    ps += accesorios('hula', 'hula', HUE['aldeana']['bones'], 11, HUE['aldeana']['porHueso']['Spine2'][1][2])
    ps += accesorios('falda', 'falda', HUE['herrero']['bones'], 12, HUE['herrero']['porHueso']['Spine2'][1][2])
    ps += accesorios('uke', 'uke', HUE['aldeano']['bones'], 13, HUE['aldeano']['porHueso']['Spine2'][1][2])
    ps += accesorios('ipu', 'ipu', HUE['aldeano']['bones'], 14, HUE['aldeano']['porHueso']['Spine2'][1][2])
    ps += [ukelele(), ipu()]
    for p in ps: print('  ', p['nombre'], len(p['V']), 'v', len(p['F']), 'caras')
    n = escribe(ps, SAL.rstrip('/')+'/luau.glb'); print('luau.glb', n, 'bytes')
    por = {}
    for p in ps: k = p['nombre'].split('_')[0].split('@')[0]; por[k] = por.get(k, 0)+len(p['F'])
    print(por)
