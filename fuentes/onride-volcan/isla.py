# VULKAN · el exterior: la isla tiki. Recorrido de fuera (de la playa a la boca del volcán), relieve de la isla y colocación de
# palmeras, plantas, rocas, tallas, antorchas y cabañas.
# Uso: python3 isla.py <carpeta de salida> [mapa]     (lee ruta.json del interior; escribe ruta_ext.json, isla.glb e isla.json)
import json, math, sys, struct
import numpy as np
import scipy.ndimage as ndi
from ruta import catmull

SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
MAR = -13.0                                    # nivel del mar
VOLC = (34.0, -122.0)                          # eje del volcán = el cráter del interior
BOCA = np.array([0, 0, 23.0])                  # la boca: donde se abre la malla de la caverna
# puntos de control de la vía exterior: del andén de la playa a la boca (x, y, z); acaba en el origen del interior, mirando a −z
CTRL = [(118, -11.2, 316), (95, -11.2, 318), (70, -11.2, 322), (40, -11.1, 318), (12, -10.9, 300), (-12, -10.5, 272), (-20, -10.0, 240),
        (-8, -9.6, 210), (18, -9.0, 186), (36, -6.6, 160), (34, -2.6, 132), (16, 1.8, 110), (-2, 3.2, 92), (-10, 1.2, 72), (-6, -1.2, 54),
        (0, -.5, 40), (0, 0, 24), (0, 0, 8), (0, 0, 0), (0, 0, -8)]
LAGUNA = dict(c=(-34.0, 214.0), r=(26.0, 20.0), y=-10.6)       # la laguna de la cascada, al oeste del puente
CASCADA = dict(x=-58.0, z=222.0, y0=-10.6, y1=6.0)             # la cascada cae a la laguna desde un escalón de roca
POBLADO = (-30.0, 276.0)                                       # el poblado tiki, entre las palmeras
PANTALAN_Z = 352.0                                             # la vuelta: al sur de esta z la vía va sobre el mar, en un pantalán (no se rellena)
PUENTE = (196.0, 232.0)                                        # tramo de z en el que la vía cruza el desagüe de la laguna sobre un puente

def ruta_ext():
    D = catmull(CTRL); seg = np.linalg.norm(np.diff(D, axis=0), axis=1); s = np.concatenate([[0], np.cumsum(seg)])
    i0 = int(np.argmin(np.linalg.norm(D-np.array(CTRL[1], float), axis=1))); i1 = int(np.argmin(np.linalg.norm(D-np.array([0, 0, 0.]), axis=1)))
    S = np.arange(s[i0], s[i1], .5); S = S[:-1] if s[i1]-S[-1] < .25 else S
    # ajustar para que la última muestra quede justo 0,5 m antes del origen
    S = s[i1]-.5-np.arange(len(S))[::-1]*.5
    P = np.stack([np.interp(S, s, D[:, k]) for k in range(3)], 1); S = S-S[0]
    F = np.gradient(P, axis=0); F /= np.linalg.norm(F, axis=1)[:, None]; F[-1] = [0, 0, -1]
    up0 = np.array([0, 1., 0]); side = np.cross(F, up0); side /= np.linalg.norm(side, axis=1)[:, None]
    dF = np.gradient(F, axis=0)/.5; k = np.einsum('ij,ij->i', dF, side)
    # velocidad: paseo por la playa, subida tranquila, cresta lenta, caída y entrada rápida por la boca; frena en el túnel
    L = S[-1]; V = np.zeros_like(S); y = P[:, 1]; ytop = y.max(); itop = int(np.argmax(y))
    for i, s_ in enumerate(S):
        if i <= itop: v = 2.2+min(s_, 40)*.11 if s_ < 40 else 6.6-2.6*np.clip((s_-(S[itop]-45))/45, 0, 1)
        else: v = min(13.5, math.sqrt(max(0, 2*9.81*(ytop-y[i])))*.62+4.2)
        V[i] = v
    fin = np.clip((S-(L-20))/20, 0, 1); V = V*(1-fin)+3.0*fin
    V = np.convolve(np.pad(V, (24, 24), mode='edge'), np.ones(49)/49, mode='valid')
    ban = np.clip(np.arctan(V**2*k/9.81)*.5, -.42, .42); ban = np.convolve(np.pad(ban, (20, 20), mode='edge'), np.ones(41)/41, mode='valid')
    U = []
    for i in range(len(S)):
        f = F[i]; u = up0-f*np.dot(up0, f); u /= np.linalg.norm(u); a = -ban[i]
        U.append(u*math.cos(a)+np.cross(f, u)*math.sin(a)+f*np.dot(f, u)*(1-math.cos(a)))
    return S, P, F, np.array(U), V

# el final (v42): la vía sale del tubo de lava por la ladera oeste, corona una cresta, baja por la costa oeste entre la selva, sale al mar
# por un pantalán de madera (peces que saltan por encima), gira hacia el volcán en erupción y entra en la estación por detrás: el circuito se cierra
FIN = [(-103, 6.6, 20), (-106, 8.2, 40), (-114, 6.4, 64), (-128, 3.5, 92), (-140, 1.5, 125), (-147, -2.5, 160), (-143, -6.5, 200), (-130, -9.2, 240), (-110, -10.6, 278),
       (-82, -11.2, 312), (-48, -11.3, 344), (-10, -11.4, 365), (30, -11.4, 374), (75, -11.4, 375), (115, -11.4, 371), (148, -11.4, 360), (166, -11.3, 343), (163, -11.2, 326), (146, -11.2, 317),
       CTRL[0], CTRL[1], CTRL[2]]
def ruta_fin(Pi):
    """Pi = muestras del interior (acaban en la salida del tubo). Devuelve las muestras que siguen, hasta la estación (la primera muestra del recorrido)."""
    D = catmull([tuple(Pi[-25]), tuple(Pi[-13]), tuple(Pi[-1])]+FIN); seg = np.linalg.norm(np.diff(D, axis=0), axis=1); s = np.concatenate([[0], np.cumsum(seg)])
    i0 = int(np.argmin(np.linalg.norm(D-Pi[-1], axis=1))); i1 = int(np.argmin(np.linalg.norm(D-np.array(FIN[-2], float), axis=1)))
    S = np.arange(s[i0]+.5, s[i1], .5); P = np.stack([np.interp(S, s, D[:, k]) for k in range(3)], 1); S = S-S[0]+.5; L = S[-1]
    F = np.gradient(np.vstack([Pi[-1:], P]), axis=0)[1:]; F /= np.linalg.norm(F, axis=1)[:, None]
    up0 = np.array([0, 1., 0]); side = np.cross(F, up0); side /= np.linalg.norm(side, axis=1)[:, None]; dF = np.gradient(F, axis=0)/.5; k = np.einsum('ij,ij->i', dF, side)
    V = 14.5+4.0*np.clip(1-S/24, 0, 1); kk = np.convolve(np.pad(np.abs(k), (12, 12), mode='edge'), np.ones(25)/25, mode='valid')
    V = np.minimum(V, np.sqrt(6.5/np.maximum(kk, 1e-4))); V = np.minimum(V, 1.0+(np.clip(L-S, 0, 70)/70)**.85*13)       # curvas cerradas más despacio; frena al llegar a la estación
    V = np.convolve(np.pad(V, (24, 24), mode='edge'), np.ones(49)/49, mode='valid'); V = np.maximum(V, 1.0)
    ban = np.clip(np.arctan(V**2*k/9.81)*.5, -.42, .42); ban = np.convolve(np.pad(ban, (20, 20), mode='edge'), np.ones(41)/41, mode='valid'); U = []
    for i in range(len(S)):
        f = F[i]; u = up0-f*np.dot(up0, f); u /= np.linalg.norm(u); a = -ban[i]
        U.append(u*math.cos(a)+np.cross(f, u)*math.sin(a)+f*np.dot(f, u)*(1-math.cos(a)))
    return S, P, F, np.array(U), V

rng = np.random.default_rng(7)
def ruido2(n, escala, amp, sem):
    r = np.random.default_rng(sem); m = np.maximum(2, (np.array(n)*1.0/escala).astype(int)+3); g = r.standard_normal(m).astype(np.float32)
    return ndi.zoom(g, (np.array(n)+.01)/m, order=3)[:n[0], :n[1]]*amp

# ───────── relieve: rejilla de 2 m. y(x,z) = cono del volcán + isla + ruido, ajustado a la vía y con laguna, playa y escalón de la cascada
RES = 2.0; X0, X1, Z0, Z1 = -340.0, 410.0, -214.0, 440.0
def relieve(P, PB=None):
    nx = int((X1-X0)/RES)+1; nz = int((Z1-Z0)/RES)+1; xs = X0+np.arange(nx)*RES; zs = Z0+np.arange(nz)*RES; X, Z = np.meshgrid(xs, zs, indexing='ij')
    sm = lambda t: (lambda u: u*u*(3-2*u))(np.clip(t, 0, 1))
    d = np.hypot(X-VOLC[0], Z-VOLC[1])
    cono = 178*np.exp(-d/70.0)                                                         # el volcán
    cono = np.minimum(cono, 150+np.clip(d-11, 0, 99)*-.0+(d < 16)*0)-sm((16-d)/10)*38   # el cráter, hundido en la cima
    # la isla: playa llana y ancha al borde, selva que sube poco a poco hacia dentro
    cx, cz = 30.0, 150.0; q = np.sqrt(((X-cx)/285.0)**2+((Z-cz)/205.0)**2)+ruido2((nx, nz), 60, .06, 1)
    isla = 2.0+9.5*sm((.86-q)/.62)-sm((q-.97)/.20)*7.0
    h = MAR+cono+isla+(ruido2((nx, nz), 45, 1.5, 2)+ruido2((nx, nz), 110, 2.2, 4))*sm((.84-q)/.2)+ruido2((nx, nz), 14, .35, 3)*sm((1.0-q)/.2)
    h += (9*np.exp(-((X+125)/55.0)**2-((Z-150)/70.0)**2)+8*np.exp(-((X-175)/60.0)**2-((Z-125)/60.0)**2))       # dos lomas de selva a los lados
    # el escalón de roca de la cascada (al oeste de la laguna) y la laguna
    h += 19*np.exp(-((X-(CASCADA['x']-17))/19.0)**2-((Z-CASCADA['z'])/27.0)**2)
    ql = np.sqrt(((X-LAGUNA['c'][0])/LAGUNA['r'][0])**2+((Z-LAGUNA['c'][1])/LAGUNA['r'][1])**2)+ruido2((nx, nz), 18, .10, 5)
    fondo = LAGUNA['y']-2.6*sm((1.0-ql)/.5)+np.clip(ql-1, 0, 2)*13
    h = np.where(ql < 1.9, np.minimum(h, fondo), h)
    # el desagüe de la laguna hacia el este, bajo el puente, hasta el mar por una rambla
    des = np.exp(-((Z-(214+(X+8)*.25*(X > -8)))/6.0)**2)*sm((X-LAGUNA['c'][0])/12.0)*sm((78-X)/30.0)
    h = h*(1-des)+np.minimum(h, LAGUNA['y']-.9-np.clip(X-40, 0, 400)*.012)*des
    # ajuste a la vía (solo la parte de fuera): desmonte y terraplén con talud; en el puente no se toca
    from scipy.spatial import cKDTree
    Pe = P[P[:, 2] >= BOCA[2]+1]; nA = len(Pe)
    if PB is not None: Pe = np.vstack([Pe, PB])
    arb = cKDTree(Pe[:, [0, 2]]); dd, ii = arb.query(np.stack([X.ravel(), Z.ravel()], 1)); dd = dd.reshape(X.shape); ii = ii.reshape(X.shape)
    yv = Pe[ii, 1]-.45; enp = ((Pe[ii, 2] > PUENTE[0]) & (Pe[ii, 2] < PUENTE[1]) & (ii < nA)) | ((ii >= nA) & (Pe[ii, 2] > PANTALAN_Z)); lado = np.clip(dd-2.8, 0, 999)
    delante = (Z >= BOCA[2]+1) | (ii >= nA)
    est = (ii < 70) | (ii >= len(Pe)-40); lado = np.where(est, np.clip(dd-10.5, 0, 999), lado); yv = np.where(est, yv-.35, yv)      # la explanada de la estación, llana y por debajo de las tarimas
    techo = yv+lado*.62+lado**1.5*.05
    h = np.where(delante, np.where(enp, np.minimum(h, techo), np.clip(h, yv-lado*.55, techo)), h)   # en el puente solo se desmonta: nunca se rellena la laguna
    if PB is not None:                                    # bajo el pantalán, fondo de arena sumergido (que el mar llegue hasta la vía)
        w = ((ii >= nA) & (Pe[ii, 2] > PANTALAN_Z+4))*sm((30-dd)/16); h = h*(1-w)+np.minimum(h, MAR-1.8)*w
    return xs, zs, h, dd, ii

SOL = np.array([-.80, .27, -.34]); SOL /= np.linalg.norm(SOL)            # hacia el sol: bajo (unos 17°), al oeste y algo por detrás del volcán: atardecer con sombras largas

def glb(trozos, ruta):
    """trozos: lista de (nombre, V, N, COL, MIX, I). Posición float32, normal int8, color y mezcla uint8."""
    buf = bytearray(); views = []; accs = []; meshes = []; nodes = []
    def mete(a, target=None):
        while len(buf) % 4: buf.append(0)
        views.append(dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes, **({'target': target} if target else {}))); buf.extend(a.tobytes()); return len(views)-1
    for nombre, V, N, C, M, I in trozos:
        n8 = np.zeros((len(N), 4), np.int8); n8[:, :3] = np.clip(np.round(N*127), -127, 127)
        vp = mete(V.astype(np.float32), 34962); vn = mete(n8, 34962); vc = mete((np.clip(C, 0, 1)*255).astype(np.uint8), 34962); vm = mete((np.clip(M, 0, 1)*255).astype(np.uint8), 34962)
        I = I.astype(np.uint32 if len(V) > 65535 else np.uint16); vi = mete(I.ravel(), 34963); b = len(accs)
        accs += [dict(bufferView=vp, componentType=5126, count=len(V), type='VEC3', min=V.min(0).tolist(), max=V.max(0).tolist()),
                 dict(bufferView=vn, componentType=5120, count=len(V), type='VEC3', normalized=True, byteStride=4) if 0 else dict(bufferView=vn, componentType=5120, count=len(V), type='VEC3', normalized=True),
                 dict(bufferView=vc, componentType=5121, count=len(V), type='VEC4', normalized=True), dict(bufferView=vm, componentType=5121, count=len(V), type='VEC4', normalized=True),
                 dict(bufferView=vi, componentType=5125 if len(V) > 65535 else 5123, count=I.size, type='SCALAR')]
        views[vn]['byteStride'] = 4
        meshes.append(dict(primitives=[dict(attributes=dict(POSITION=b, NORMAL=b+1, COLOR_0=b+2, _MIX=b+3), indices=b+4)])); nodes.append(dict(name=nombre, mesh=len(meshes)-1))
    J = dict(asset=dict(version='2.0'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes,
             accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(buf))])
    js = json.dumps(J, separators=(',', ':')).encode(); js += b' '*((4-len(js) % 4) % 4)
    while len(buf) % 4: buf.append(0)
    with open(ruta, 'wb') as fo:
        fo.write(struct.pack('<III', 0x46546C67, 2, 12+8+len(js)+8+len(buf))); fo.write(struct.pack('<II', len(js), 0x4E4F534A)); fo.write(js); fo.write(struct.pack('<II', len(buf), 0x004E4942)); fo.write(bytes(buf))
    return len(buf)

if __name__ == '__main__':
    import fast_simplification
    from scipy.spatial import cKDTree
    sm = lambda t: (lambda u: u*u*(3-2*u))(np.clip(t, 0, 1))
    S, P, F, U, V = ruta_ext(); T = np.sum(.5/V)
    Pi = np.array(json.load(open(sys.argv[4]))['P']) if len(sys.argv) > 4 else None          # ruta_base.json del interior: de ahí sale el tramo final
    SB, PB, FB, UB, VB = ruta_fin(Pi) if Pi is not None else (None,)*5
    if PB is not None: print('final L', round(SB[-1], 1), 'm · duración', round(np.sum(.5/VB), 1), 's · y', PB[:, 1].min().round(1), PB[:, 1].max().round(1), '· último', PB[-1].round(1))
    print('exterior L', round(S[-1], 1), 'm · duración', round(T, 1), 's · vmax', V.max().round(1), '· último', P[-1].round(2), '· y', P[:, 1].min().round(1), P[:, 1].max().round(1))
    xs, zs, h, dd, ii = relieve(P, PB); nx, nz = h.shape
    print('relieve', h.shape, 'y', h.min().round(1), h.max().round(1))
    alt = lambda x, z: ndi.map_coordinates(h, [(np.atleast_1d(x)-X0)/RES, (np.atleast_1d(z)-Z0)/RES], order=1, mode='nearest')[0]
    Xg, Zg = np.meshgrid(xs, zs, indexing='ij')
    # ───────── v44.7 · ríos de lava junto a la vía y coladas que bajan por el cono (como en el cartel)
    # Cada río va por su propio cauce (lo pone el motor: lava, caballones de roca negra), a un lado de la vía y siempre cuesta abajo; aquí se allana
    # el terreno a su paso, se tiñe de roca volcánica y se quita lo plantado. Nacen de dos manantiales en la cresta y acaban en una poza.
    def lado_de(Pr, Fr, i): L_ = np.cross(Fr[i], [0, 1, 0]); return L_/np.linalg.norm(L_)
    def cauce(Pr, Fr, s0, s1, lat, evita=()):
        idx = np.arange(int(s0/.5), int(s1/.5), 4 if s1 > s0 else -4); ss = idx*.5; sg = np.sign(lat)
        d_ = abs(lat)+1.0*np.sin(ss*.085+lat)+sum(3.6*np.exp(-((ss-e)/7.0)**2) for e in evita)
        pt = np.array([Pr[i]+lado_de(Pr, Fr, i)*sg*d for i, d in zip(idx, d_)]); pt[:, 1] = np.minimum.accumulate(Pr[idx, 1]-.8)
        return pt
    i_c = int(np.argmax(P[:, 1])); s_c = i_c*.5                                     # nacen a los lados de la cresta, bajo un montón de roca (lo pone el motor)
    rios = [cauce(P, F, s_c-3, 246, -7.6, (286,)), cauce(P, F, s_c-3, 262, 7.6, (318,)), cauce(P, F, s_c+3, 379, -7.6), cauce(P, F, s_c+3, 379, 7.6)]
    if PB is not None:
        i_b = int(np.argmax(PB[:, 1])); s_b = i_b*.5; rios += [cauce(PB, FB, s_b+4, 236, 7.6, (78, 215)), cauce(PB, FB, s_b+4, 168, -7.6, (46, 150))]
    # coladas: desde el borde del cráter, cuesta abajo por donde más pendiente hay
    gx0, gz0 = np.gradient(ndi.gaussian_filter(h, 2.5), RES); coladas = []; via0 = cKDTree(np.vstack([P, PB])[:, [0, 2]] if PB is not None else P[:, [0, 2]])
    for ang in (62, 100, 128, 158, 196):
        x = VOLC[0]+27*math.cos(math.radians(ang)); z = VOLC[1]+27*math.sin(math.radians(ang)); dx = dz = 0.; cl_ = []
        for k in range(110):
            g = np.array([float(ndi.map_coordinates(gx0, [[(x-X0)/RES], [(z-Z0)/RES]], order=1)[0]), float(ndi.map_coordinates(gz0, [[(x-X0)/RES], [(z-Z0)/RES]], order=1)[0])]); pen_ = float(np.hypot(*g))
            y = float(alt(x, z)); cl_.append([x, y, z, 2.6+min(k, 40)*.09])
            if pen_ < .07 or y < MAR+3 or via0.query([x, z])[0] < 17 or (BOCA[2]-12 < z < BOCA[2]+30 and abs(x) < 30): break
            dx = dx*.6-g[0]/pen_*.4; dz = dz*.6-g[1]/pen_*.4; n_ = math.hypot(dx, dz); x += dx/n_*2.6; z += dz/n_*2.6
        if len(cl_) > 12: coladas.append(np.array(cl_))
    lav_pts = np.vstack([np.vstack([np.linspace(r_[k], r_[k+1], 5)[:4, :3] for k in range(len(r_)-1)]) for r_ in rios+coladas]); lavT = cKDTree(lav_pts[:, [0, 2]])
    dR, iR = lavT.query(np.stack([Xg.ravel(), Zg.ravel()], 1)); dR = dR.reshape(Xg.shape); iR = iR.reshape(Xg.shape); nR = sum((len(r_)-1)*4 for r_ in rios)
    wR = sm((3.6-dR)/1.6)*(iR < nR); h[:] = h*(1-wR)+(lav_pts[iR, 1]-.4)*wR                 # el lecho de los ríos: llano y justo por debajo de la lava
    lejos_lava = lambda L_, r_: [o for o in L_ if lavT.query([o[0], o[2]])[0] > r_]
    print('ríos', [len(r_) for r_ in rios], 'coladas', [len(c_) for c_ in coladas])
    # ───────── colocación
    r = np.random.default_rng(31); Pe = P[P[:, 2] >= BOCA[2]+1]
    if PB is not None: Pe = np.vstack([Pe, PB])
    arb = cKDTree(Pe[:, [0, 2]])
    gx, gz = np.gradient(h, RES); pend = np.hypot(gx, gz); pen = lambda x, z: ndi.map_coordinates(pend, [(np.atleast_1d(x)-X0)/RES, (np.atleast_1d(z)-Z0)/RES], order=1, mode='nearest')[0]
    def siembra(n, zona, dmin, dmax, sep, ymin, ymax, pmax=.7, sem=0, otros=()):
        rr = np.random.default_rng(sem); out = []
        for _ in range(n*60):
            if len(out) >= n: break
            if zona[0] == 'via':                                         # junto a la vía, entre dmin y dmax
                k = rr.integers(len(Pe)); a = rr.uniform(0, 2*np.pi); d_ = rr.uniform(dmin, dmax); x = Pe[k, 0]+np.cos(a)*d_; z = Pe[k, 2]+np.sin(a)*d_
            else: x = rr.uniform(zona[1], zona[2]); z = rr.uniform(zona[3], zona[4])
            y = float(alt(x, z)); d_ = arb.query([x, z])[0]
            if not (ymin < y-MAR < ymax) or d_ < dmin or pen(x, z) > pmax: continue
            ql = math.hypot((x-LAGUNA['c'][0])/LAGUNA['r'][0], (z-LAGUNA['c'][1])/LAGUNA['r'][1])
            if ql < 1.12 or (abs(z-214) < 7 and -8 < x < 75): continue
            if z < BOCA[2]+14 and abs(x) < 15: continue                   # la explanada de la boca, despejada
            if any((x-o[0])**2+(z-o[2])**2 < sep*sep for o in out) or any((x-o[0])**2+(z-o[2])**2 < (sep*.7)**2 for g_ in otros for o in g_): continue
            out.append([round(float(x), 2), round(y, 2), round(float(z), 2), round(float(rr.uniform(0, 6.283)), 2), round(float(rr.uniform(0, 1)), 3)])
        return out
    palmeras = siembra(120, ('via',), 4.6, 34, 5.5, 1.2, 9.5, .5, 1)+siembra(90, ('rect', -200, 300, 230, 360), 4.6, 999, 7.5, 1.3, 7, .4, 2)+siembra(70, ('rect', -200, 300, 60, 330), 6, 999, 9, 3, 40, .6, 12)
    palmeras = [p for i, p in enumerate(palmeras) if not any((p[0]-o[0])**2+(p[2]-o[2])**2 < 20 for o in palmeras[:i])]
    arboles = siembra(110, ('rect', -230, 280, 30, 330), 8.5, 999, 11.5, 7.5, 70, .85, 3, (palmeras,))
    plantas = siembra(820, ('via',), 3.3, 17, 1.5, 2.6, 60, .9, 4)
    rocas = siembra(110, ('via',), 3.6, 22, 4.0, .2, 60, 1.6, 5)
    # v44.7 · más selva pegada a la vía (palmeras y matas), y nada plantado en la lava
    palmeras += siembra(26, ('via',), 4.8, 15, 5.0, 1.2, 30, .55, 21, (palmeras,)); plantas += siembra(130, ('via',), 3.3, 8.5, 1.3, 2.6, 60, .9, 22)
    palmeras = lejos_lava(palmeras, 3.6); arboles = lejos_lava(arboles, 6.5); plantas = lejos_lava(plantas, 2.7); rocas = lejos_lava(rocas, 3.2)
    # ───────── sombra del sol sobre el relieve (marcha por el campo de alturas) y cielo visible
    sombra = np.ones_like(h)
    for k in range(1, 70):
        t = k*2.2; px_ = (Xg+SOL[0]*t-X0)/RES; pz_ = (Zg+SOL[2]*t-Z0)/RES
        hh = ndi.map_coordinates(h, [px_, pz_], order=1, mode='nearest'); sombra = np.minimum(sombra, np.clip((h+SOL[1]*t-hh)/(t*.10)+.25, 0, 1))
    # sombra de las copas: manchas blandas desplazadas según el sol
    copa = np.zeros_like(h)
    def mancha(x, z, rad, f):
        i0 = int((x-rad*2-X0)/RES); i1 = int((x+rad*2-X0)/RES)+2; j0 = int((z-rad*2-Z0)/RES); j1 = int((z+rad*2-Z0)/RES)+2
        if i0 < 0 or j0 < 0 or i1 >= nx or j1 >= nz: return
        g = np.exp(-(((Xg[i0:i1, j0:j1]-x)**2+(Zg[i0:i1, j0:j1]-z)**2)/(rad*rad))); copa[i0:i1, j0:j1] = np.maximum(copa[i0:i1, j0:j1], g*f)
    for p in palmeras: hp = 7+p[4]*5; mancha(p[0]-SOL[0]/SOL[1]*hp, p[2]-SOL[2]/SOL[1]*hp, 3.2, .55)
    for p in arboles: hp = 6; mancha(p[0]-SOL[0]/SOL[1]*hp, p[2]-SOL[2]/SOL[1]*hp, 7.5, .8)
    sombra *= 1-copa
    cielo = np.ones_like(h)
    for a in np.arange(8)*np.pi/4:
        hor = np.zeros_like(h)
        for t in (3, 7, 14, 28, 56):
            hh = ndi.map_coordinates(h, [(Xg+np.cos(a)*t-X0)/RES, (Zg+np.sin(a)*t-Z0)/RES], order=1, mode='nearest'); hor = np.maximum(hor, (hh-h)/t)
        cielo -= np.clip(np.arctan(hor)/(np.pi/2), 0, 1)/8*1.15
    cielo = np.clip(cielo*(1-copa*.45), .15, 1)
    # ───────── materiales: arena, suelo de selva, roca con musgo (pendientes) y roca volcánica (arriba)
    ysm = h-MAR; n1 = ruido2((nx, nz), 9, 1.0, 21)
    arena = sm((3.3+n1*.5-ysm)/1.3)
    volc = sm((ysm-34+n1*4)/16)
    volc = np.maximum(volc, sm((5.5-dR)/3.0))                              # roca negra a los lados de la lava
    roca = np.maximum(sm((pend-.62+n1*.08)/.3), volc*.0)*(1-arena*.8)
    dv = dd                                                                # el balasto y la tierra pisada junto a la vía
    tierra = sm((3.3-dv)/1.1)*(1-arena)                                    # v45.3 · solo un arcén estrecho de tierra al pie del terraplén (antes, una franja de 5 m que parecía un camino pegado)
    # ───────── malla
    idx = np.arange(nx*nz).reshape(nx, nz); a_ = idx[:-1, :-1].ravel(); b_ = idx[1:, :-1].ravel(); c_ = idx[1:, 1:].ravel(); d_ = idx[:-1, 1:].ravel()
    FA = np.concatenate([np.stack([a_, c_, b_], 1), np.stack([a_, d_, c_], 1)]); VV = np.stack([Xg.ravel(), h.ravel(), Zg.ravel()], 1).astype(np.float32)
    vis = (h.ravel() > MAR-3.2) & (Zg.ravel() > -168)
    # lo que tapa la ladera detrás de la boca no hace falta: fuera el relieve justo encima del túnel de entrada no molesta
    FA = FA[vis[FA].any(1)]; used = np.unique(FA); rem = np.full(len(VV), -1); rem[used] = np.arange(len(used)); FA = rem[FA]; VV = VV[used]
    v2, f2 = fast_simplification.simplify(VV, FA.astype(np.int32), target_count=int(sys.argv[3]) if len(sys.argv) > 3 else 90000, agg=4)
    v2 = v2.astype(np.float32); print('malla', len(VV), len(FA), '→', len(v2), len(f2))
    mu = lambda campo: ndi.map_coordinates(campo, [(v2[:, 0]-X0)/RES, (v2[:, 2]-Z0)/RES], order=1, mode='nearest')
    NN = np.stack([-mu(gx), np.ones(len(v2)), -mu(gz)], 1); NN /= np.linalg.norm(NN, axis=1)[:, None]
    COL = np.stack([mu(sombra), mu(cielo), mu(tierra), np.ones(len(v2))], 1); MIX = np.stack([mu(arena), mu(roca), mu(volc), np.clip((mu(h)-MAR)/160, 0, 1)], 1)
    # tras la gran cara de roca el relieve haría de tapia delante del túnel: se quita (la cara y la caverna cubren el hueco)
    cen = v2[f2].mean(1); f2 = f2[~((np.abs(cen[:, 0]) < 8.5) & (cen[:, 2] < 26.2) & (cen[:, 2] > 6) & (v2[f2][:, :, 1].max(1) > 1.0))]
    if PB is not None:                                    # la salida del tubo de lava: se quita el relieve que taparía el hueco (por detrás de la primera muestra)
        cen = v2[f2].mean(1); e0 = Pi[-1]+np.array([0, 1.9, 0]); fx = FB[0]; w = cen-e0; t_ = w@fx; rad = np.linalg.norm(w-np.outer(t_, fx), axis=1); f2 = f2[~((t_ > -16) & (t_ < 1.5) & (rad < 4.5))]
    cen = v2[f2].mean(1); cel = (np.clip(((cen[:, 0]-X0)/(X1-X0)*5).astype(int), 0, 4))*5+np.clip(((cen[:, 2]-Z0)/(Z1-Z0)*5).astype(int), 0, 4); trozos = []
    for c in np.unique(cel):
        fi = f2[cel == c]; u = np.unique(fi); rm = np.full(len(v2), -1); rm[u] = np.arange(len(u)); trozos.append(('i%d' % c, v2[u], NN[u], COL[u], MIX[u], rm[fi]))
    nb = glb(trozos, SAL+'/isla.glb'); print('isla.glb', len(trozos), 'trozos', round(nb/1e6, 2), 'MB')
    # ───────── tallas, antorchas, cabañas, puente
    def al_lado(s_, lat, extra=0, P=P, F=F):
        i = int(np.clip(s_/.5, 0, len(P)-1)); L_ = np.cross(F[i], [0, 1, 0]); L_ /= np.linalg.norm(L_); p = P[i]+L_*lat; y = float(alt(p[0], p[2]))
        m_ = -L_*(np.sign(lat) if lat else 0)*.55-F[i]*.85                             # mira hacia quien llega, algo vuelta hacia la vía
        return [round(float(p[0]), 2), round(y+extra, 2), round(float(p[2]), 2), round(float(math.atan2(m_[0], m_[2])), 3)]
    sB = float(S[np.argmin(np.abs(P[:, 2]-BOCA[2]))])
    tikis = [al_lado(26, -4.2)+[4.2, 0], al_lado(26, 4.2)+[4.2, 1], al_lado(96, 5.0)+[5.0, 2], al_lado(118, -4.6)+[3.6, 1], al_lado(150, 4.4)+[3.4, 0], al_lado(186, -4.4)+[4.4, 2], al_lado(186, 4.4)+[4.4, 0],
             al_lado(286, -4.8)+[5.4, 1], al_lado(318, 5.0)+[4.6, 2]]+[al_lado(sB-d_, sd*4.6)+[3.8+.5*(k % 2), k % 3] for k, d_ in enumerate((9, 21, 33)) for sd in (-1, 1)]
    antorchas = [al_lado(s_, sd*2.9)+[2.3] for s_ in [6, 18]+[x_ for x_ in range(46, 304, 13) if not 162 < x_ < 214]+[180] for sd in (-1, 1)]+[al_lado(sB-d_, sd*3.1)+[2.5] for d_ in (4, 15, 27, 39) for sd in (-1, 1)]
    fin = None
    if PB is not None:
        LB = float(SB[-1]); b_ = lambda s_, lat: al_lado(s_, lat, 0, PB, FB); sP = [float(SB[i]) for i in range(len(PB)) if PB[i, 2] > PANTALAN_Z+6]; sP0, sP1 = sP[0], sP[-1]
        tikis += [b_(46, -5.0)+[4.6, 1], b_(78, 5.2)+[5.2, 0], b_(150, -5.0)+[4.4, 2], b_(215, 5.0)+[4.8, 1], b_(280, -4.8)+[4.2, 0], b_(sP0-22, 4.6)+[4.6, 2], b_(sP0-22, -4.6)+[4.6, 1], b_(sP1+16, 4.6)+[4.2, 0], b_(sP1+16, -4.6)+[4.2, 2]]
        antorchas += [b_(s_, sd*2.9)+[2.3] for s_ in list(np.arange(40, sP0-10, 17))+[sP1+8, sP1+24] for sd in (-1, 1)]
        fin = dict(sale=np.round(Pi[-1], 2).tolist(), dir=np.round(FB[0], 4).tolist(), pantalan=[round(sP0, 1), round(sP1, 1)])
    cab = [[POBLADO[0]+dx, float(alt(POBLADO[0]+dx, POBLADO[1]+dz)), POBLADO[1]+dz, ry, t] for dx, dz, ry, t in ((0, 0, .4, 1.25), (-13, 9, 1.3, 1.0), (-9, -12, -.5, 1.05), (9, 13, 2.2, .9), (-24, -3, .9, 1.1))]
    enp = np.flatnonzero((P[:, 2] > PUENTE[0]-2) & (P[:, 2] < PUENTE[1]+2)); cabs = []
    for i in enp[::8]:
        y = float(alt(P[i, 0], P[i, 2]))
        if P[i, 1]-.5-y > .6: cabs.append(dict(i=int(i), y=round(y-.3, 2)))
    if PB is not None:                                    # caballetes del pantalán (índices del tramo final)
        fin['postes'] = [dict(i=int(i), y=round(float(alt(PB[i, 0], PB[i, 2]))-.3, 2)) for i in range(0, len(PB), 8) if PB[i, 2] > PANTALAN_Z and PB[i, 1]-.5-float(alt(PB[i, 0], PB[i, 2])) > .6]
    J = dict(mar=MAR, sol=SOL.round(4).tolist(), boca=BOCA.tolist(), laguna=LAGUNA, cascada=CASCADA, rios=[np.round(r_, 2).tolist() for r_ in rios], coladas=[np.round(c_, 2).tolist() for c_ in coladas], manantiales=[np.round((r_[0]*1.5-r_[1]*.5)+[0, .5, 0], 2).tolist() for r_ in rios], palmeras=palmeras, arboles=arboles, plantas=plantas, rocas=rocas, tikis=tikis, antorchas=antorchas, cabanas=np.round(cab, 2).tolist(),
             anden=al_lado(10, 0)[:3], puente=cabs, sBoca=sB, volcan=[VOLC[0], round(float(alt(VOLC[0]+13, VOLC[1])), 1), VOLC[1]], fin=fin)
    json.dump(J, open(SAL+'/isla.json', 'w'), separators=(',', ':'))
    json.dump(dict(paso=.5, L=float(S[-1]), P=np.round(P, 3).tolist(), F=np.round(F, 4).tolist(), U=np.round(U, 4).tolist(), V=np.round(V, 3).tolist()), open(SAL+'/ruta_ext.json', 'w'), separators=(',', ':'))
    if PB is not None: json.dump(dict(paso=.5, L=float(SB[-1]), P=np.round(PB, 3).tolist(), F=np.round(FB, 4).tolist(), U=np.round(UB, 4).tolist(), V=np.round(VB, 3).tolist()), open(SAL+'/ruta_fin.json', 'w'), separators=(',', ':'))
    np.savez_compressed(SAL+'/isla_relieve.npz', xs=xs, zs=zs, h=h)
    print('palmeras', len(palmeras), 'árboles', len(arboles), 'plantas', len(plantas), 'rocas', len(rocas), 'tikis', len(tikis), 'antorchas', len(antorchas), 'puente', len(cabs), 'sBoca', sB)
    if len(sys.argv) > 2 and sys.argv[2] != '-':
        from PIL import Image, ImageDraw
        hh = h.T[::-1]; col = np.zeros(hh.shape+(3,)); tt = lambda c: c.T[::-1][..., None]
        col[:] = np.array([.2, .45, .18])*(1-tt(arena))*(1-tt(roca))+np.array([.86, .78, .55])*tt(arena)+np.array([.4, .38, .34])*tt(roca)*(1-tt(arena)); col = col*(1-tt(volc))+np.array([.22, .2, .2])*tt(volc)
        col *= (.35+.65*tt(sombra))*(.5+.5*tt(cielo)); col[hh < MAR] = [.1, .45, .6]
        im = Image.fromarray((np.clip(col, 0, 1)*255).astype(np.uint8)).resize((nx*2, nz*2)); dr = ImageDraw.Draw(im)
        px = lambda p: ((p[0]-X0)/RES*2, (Z1-p[2])/RES*2)
        dr.line([px(p) for p in P], fill=(255, 40, 40), width=2)
        if PB is not None: dr.line([px(p) for p in PB], fill=(255, 140, 255), width=2)
        for r_ in rios+coladas: dr.line([px(p) for p in r_], fill=(255, 120, 0), width=3)
        for nombre, lst, c in (('p', palmeras, (0, 255, 120)), ('a', arboles, (0, 120, 0)), ('t', tikis, (255, 160, 0)), ('n', antorchas, (255, 255, 0)), ('c', cab, (255, 0, 255))):
            for o in lst: x_, y_ = px(o); dr.ellipse([x_-2, y_-2, x_+2, y_+2], fill=c)
        im.crop((170, 60, 650, 480)).resize((1440, 1260)).save(sys.argv[2])
