# MADMINE v2 · recorrido en circuito cerrado:
#   A) estación → cañón → mina de gemas con derrumbe → pozo en espiral → mundo subterráneo → túnel de salida
#   B) ascensor de mina (vertical, la vagoneta sube en una jaula)
#   C) salida a la luz en lo alto del cañón → bajada rápida → curva de vuelta → la misma estación de salida
# Uso: python3 ruta.py <carpeta de salida>
import json, math, sys, os
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
SAL = sys.argv[1] if len(sys.argv) > 1 else '.'
try: from volcan_ruta import catmull
except Exception:
    sys.path.insert(0, os.path.join(AQUI, '..', 'onride-volcan')); from ruta import catmull
PASO = 0.5
A = [(0,1,0),(0,1,-22),(2,4,-40),(4,13,-60),(5,18,-76),(7,9,-92),(14,2.5,-106),(30,2,-120),(44,6,-142),(40,5,-164),(20,2.5,-180),(2,3,-196),
     (-12,1,-215),(-16,-2,-240),(-6,-4,-262),(14,-6,-276),(26,-8,-298),(18,-10,-320),(0,-12,-330),(-16,-14,-328),
     (-30,-18,-310),(-44,-25,-318),(-36,-32,-336),(-20,-38,-324),(-28,-45,-306),(-44,-51,-314),
     (-54,-58,-298),(-72,-62,-284),(-92,-64,-264),(-102,-65.5,-240),(-94,-68,-220),(-76,-70.5,-214),(-58,-71.5,-222),(-44,-71,-222),(-38,-70.5,-208),(-46,-70,-194),(-58,-70,-184),(-66,-70,-172),(-66,-70,-160),(-66,-70,-150)]
Y_ALTO = 24.0
C = [(-66,Y_ALTO,-150),(-66,Y_ALTO,-141),(-65,Y_ALTO-.6,-128),(-58,19,-108),(-47,11,-88),(-38,5.5,-66),(-32,3,-44),(-30,2.2,-20),(-31,2,2),
     (-29,1.6,22),(-20,1.2,37),(-8,1,39),(0,1,29),(0,1,18),(0,1,9),(0,1,2.5)]
CAV = dict(c=(-62,-60,-245), r=(62,30,64)); MAR_Y = -76.0; MESA_Z = -190.0
def remuestra(D):
    seg = np.linalg.norm(np.diff(D, axis=0), axis=1); s = np.concatenate([[0], np.cumsum(seg)]); S = np.arange(0, s[-1], PASO)
    return np.stack([np.interp(S, s, D[:, k]) for k in range(3)], 1)
def marcos(P, V):
    F = np.gradient(P, axis=0); F /= np.linalg.norm(F, axis=1)[:, None]; up0 = np.array([0, 1., 0]); side = np.cross(F, up0); side /= np.linalg.norm(side, axis=1)[:, None]
    k = np.einsum('ij,ij->i', np.gradient(F, axis=0) / PASO, side); ban = np.clip(np.arctan(V ** 2 * k / 9.81) * .6, -.7, .7); ban = np.convolve(np.pad(ban, 15, mode='edge'), np.ones(31) / 31, mode='valid')
    U = []
    for i in range(len(P)):
        f = F[i]; u = up0 - f * np.dot(up0, f); u /= np.linalg.norm(u); a = -ban[i]; U.append(u * math.cos(a) + np.cross(f, u) * math.sin(a))
    return F, np.array(U)
def suave(V, n=20): return np.convolve(np.pad(V, n, mode='edge'), np.ones(2 * n + 1) / (2 * n + 1), mode='valid')
def build():
    PA = remuestra(catmull(A)); PC = remuestra(catmull(C)); nA = len(PA)
    yb, yt = PA[-1, 1], PC[0, 1]; nB = int(round((yt - yb) / PASO)) - 1
    PB = np.stack([np.full(nB, PA[-1, 0]), yb + (np.arange(nB) + 1) * (yt - yb) / (nB + 1), np.full(nB, PA[-1, 2])], 1)
    c = np.array(CAV['c']); r = np.array(CAV['r'])
    ZA = np.zeros(nA, int)
    for i, p in enumerate(PA):
        if np.sum(((p - c) / r) ** 2) < 1: ZA[i] = 3
        elif p[2] > MESA_Z - 4 and p[1] > -1: ZA[i] = 0
        elif p[1] < -15: ZA[i] = 2
        else: ZA[i] = 1
    i3 = np.where(ZA == 3)[0]; ZA[i3[-1] + 1:] = 4; ZA[:i3[0]][ZA[:i3[0]] == 3] = 2
    i_mina = int(np.argmax(ZA >= 1)); i_pozo = int(np.argmax(ZA == 2)); i_cav = int(i3[0]); i_tun = int(i3[-1] + 1)
    s = lambda i: i * PASO; s_mina, s_pozo, s_cav, s_tun = s(i_mina), s(i_pozo), s(i_cav), s(i_tun); LA = s(nA - 1)
    # ---- velocidades de A (idénticas a la v1 hasta la caverna)
    SA = np.arange(nA) * PASO; VA = np.zeros(nA); ytop = 18.5
    gem = (s_mina + 20, s_mina + 80); der = (s_mina + 95, s_pozo - 14); sal = (s_pozo - 14, s_pozo + 2)
    for i, x in enumerate(SA):
        if x < 22: v = 1.2 + x * .1
        elif x <= 78: v = 3.2
        else: v = min(16.5, max(5.5, math.sqrt(max(0, 2 * 9.81 * (ytop - PA[i, 1]))) * .55 + 3))
        if gem[0] - 6 < x < gem[1]: v = min(v, 5.6)                 # la galería de las gemas se pasa despacio, para verla
        if der[0] < x < sal[1]: v = max(v, 14.5)
        if ZA[i] == 3: v = min(v, 9.0)
        if ZA[i] == 4: v = min(v, 7.0)
        VA[i] = v
    VA = suave(VA); fr = SA >= LA - 20; VA[fr] = np.minimum(VA[fr], 1.0 + (LA - SA[fr]) / 20 * 6.0)
    VA[-2:] = .22                                                   # parada en la jaula (≈ 2,3 s por muestra lenta)
    # ---- ascensor: arranque fuerte, crucero y frenada arriba
    hB = (np.arange(nB) + 1) * PASO; HB = hB[-1] + PASO; VB = np.minimum(np.sqrt(2 * 7.5 * hB + .3), np.minimum(17.0, np.sqrt(2 * 6.0 * np.maximum(HB - hB, 0) + .2)))
    # ---- vuelta: sale despacio de la torre, cae, corre por el cañón, frena en la curva y entra en la estación
    nC = len(PC); SC = np.arange(nC) * PASO; LC = SC[-1]; VC = np.zeros(nC)
    for i, x in enumerate(SC):
        v = min(15.5, math.sqrt(max(0, 2 * 9.81 * (Y_ALTO + .3 - PC[i, 1]))) * .62 + 2.2)
        if x < 12: v = min(v, .9 + x * .6)
        VC[i] = v
    VC = suave(VC, 12); VC[0] = .3; VC[1] = .8
    giro = SC > LC - 78; VC[giro] = np.minimum(VC[giro], 7.5 + np.maximum(0, (LC - 78 + 22) - SC[giro]) / 22 * 8); fin = SC > LC - 26; VC[fin] = np.minimum(VC[fin], .9 + (LC - SC[fin]) / 26 * 6.6)
    VC = suave(VC, 4); VC[0] = .3; VC[-1] = .5
    P = np.vstack([PA, PB, PC]); V = np.concatenate([VA, VB, VC]); Z = np.concatenate([ZA, np.full(nB, 4), np.full(nC, 5)])
    FA, UA = marcos(PA, VA); FC, UC = marcos(PC, VC); f0 = FA[-1].copy(); f0[1] = 0; f0 /= np.linalg.norm(f0)
    for k in range(1, 9): FA[-k] = FA[-9] * (k - 1) / 8 + f0 * (1 - (k - 1) / 8); FA[-k] /= np.linalg.norm(FA[-k]); UA[-k] = [0, 1, 0]
    FB = np.tile(f0, (nB, 1)); UB = np.tile([0, 1., 0], (nB, 1)); FC[:3] = f0; UC[:3] = [0, 1, 0]
    F = np.vstack([FA, FB, FC]); U = np.vstack([UA, UB, UC]); N = len(P); L = (N - 1) * PASO; sB0, sB1 = s(nA - 1), s(nA + nB)
    # ---- suelo que pide cada muestra exterior (para el terreno): 0 en el cañón de ida; en la vuelta, una repisa alta y un viaducto
    suelo = np.zeros(N); xs = np.array([0, 40, 62, 120, 150, 9999.]); ys_rel = np.array([-.75, -.75, -9, -7, -.75, -.75])
    for i in range(nC):
        y = PC[i, 1]; suelo[nA + nB + i] = max(0, y + np.interp(SC[i], xs, ys_rel)) if SC[i] < LC - 95 else max(0, min(y - .75, 1.0 * (1 - (SC[i] - (LC - 95)) / 20)))
    suelo[nA + nB:] = suave(suelo[nA + nB:], 6); suelo[:nA + nB] = 0
    ev = [dict(t='cadena', a=22.0, b=78.0), dict(t='portal', a=s_mina, b=s_mina + 4), dict(t='gemas', a=gem[0], b=gem[1]), dict(t='derrumbe', a=der[0], b=der[1]),
          dict(t='salto', a=sal[0], b=sal[1], h=2.6), dict(t='botes', a=s_pozo + 2, b=s_pozo + 12, h=.4), dict(t='pozo', a=s_pozo, b=s_cav), dict(t='caverna', a=s_cav, b=s_tun),
          dict(t='tunel', a=s_tun, b=sB0), dict(t='freno', a=sB0 - 20, b=sB0), dict(t='ascensor', a=sB0, b=sB1), dict(t='salida', a=sB1, b=sB1 + 30), dict(t='vuelta', a=sB1 + 30, b=L - 78),
          dict(t='giro', a=L - 78, b=L - 26), dict(t='llegada', a=L - 26, b=L)]
    ev = [dict(e, a=round(float(e['a']), 1), b=round(float(e['b']), 1)) for e in ev]
    return dict(L=float(L), paso=PASO, P=np.round(P, 3).tolist(), F=np.round(F, 4).tolist(), U=np.round(U, 4).tolist(), V=np.round(V, 3).tolist(), zona=Z.tolist(), suelo=np.round(suelo, 2).tolist(),
                sinvia=[[ev[4]['a'] + 3, ev[4]['b'] - 3], [sB0 - 1.75, sB1 + 1.75]], ev=ev, hall=CAV, sol=[-0.30, 0.74, 0.60], mar=MAR_Y, mesa=MESA_Z, alto=Y_ALTO, asc=dict(x=float(PA[-1, 0]), z=float(PA[-1, 2]), y0=float(yb), y1=float(yt), f=np.round(f0, 4).tolist()))
def cierra(R, K=30):
    """Empalma el final con el principio: la recta de llegada se alarga hasta el punto de salida (el paso de esas muestras cambia un 1 %)."""
    P = np.array(R['P']); d = float(np.linalg.norm(P[-1] - P[0])); extra = int(round(d / R['paso']))
    if extra < 1: return R
    n = K + extra; nuevo = [(P[-K] + (P[0] - P[-K]) * i / (n - 1)).round(3).tolist() for i in range(n)]
    for k in ('F', 'U', 'zona', 'suelo', 'cielo', 'sombra'):
        if k in R: R[k] = R[k] + [R[k][-1]] * extra
    R['P'] = R['P'][:-K] + nuevo; N = len(R['P']); L = (N - 1) * R['paso']; R['L'] = float(L)
    S = np.arange(N) * R['paso']; V = np.array(R['V'] + [R['V'][-1]] * extra); fin = S > L - 26; V[fin] = np.minimum(7.5, .9 + (L - S[fin]) / 26 * 6.6); V[-1] = .5; R['V'] = np.round(V, 3).tolist()
    for e in R['ev']:
        if e['t'] == 'llegada': e['b'] = float(L)
    return R
def vuelo(R):
    """v52.2 · el salto: la vía se corta en [lip, aterrizaje] (13 m, sobre el pozo); la vagoneta frena en la rampa (sube 0,9 m), cuelga en lo alto del arco
    (V mínima 4 m/s, cámara lenta natural) y cae acelerando hasta la vía de abajo; tras el impacto vuelve a su ritmo. Evento `vuelo` {a: despegue, b: aterrizaje,
    rampa: m de rampa antes del despegue, hr: altura de la rampa, h: altura aprox. del arco}. El motor (onride-madmine.js) deriva de él la trayectoria y la cámara."""
    s0 = [e for e in R['ev'] if e['t'] == 'salto'][0]; a = round(s0['a'] + 3.0, 1); b = round(s0['b'] - .5, 1); ap = round(a + (b - a) * .48, 1)
    V = np.array(R['V']); S = np.arange(len(V)) * R['paso']; ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    for i, s in enumerate(S):
        if a - 12.5 <= s < a: V[i] = 16.5 + (11.5 - 16.5) * ss((s - (a - 12.5)) / 12.5)
        elif a <= s < ap: V[i] = 4.0 + 7.5 * (1 - ss((s - a) / (ap - a)))
        elif ap <= s < b: V[i] = 4.0 + 5.5 * ((s - ap) / (b - ap)) ** 1.6
        elif b <= s < b + 12: V[i] = 9.5 + 7.0 * ss((s - b) / 12)
    R['V'] = np.round(V, 3).tolist(); R['sinvia'][0] = [a, b]
    R['ev'] = [e for e in R['ev'] if e['t'] != 'vuelo'] + [dict(t='vuelo', a=a, b=b, rampa=3.5, hr=.9, h=3.5)]
    return R
def empuje(R):
    """v52.5 · la dinamita en cadena: la vagoneta pasa despacio (5,6 m/s) entre los topos que se pasan el cartucho y, al estallar el barreno (evento `empuje`,
    a = punto del estallido, 3,3 m después del inicio del derrumbe: t(derrumbe)+0,55 s, donde suena fx-dinamita), la explosión la EMPUJA: V sube de golpe de 5,6 a un
    pico de 17,8 m/s en 2,5 m y se asienta en los 14,5-14,9 m/s del tramo del derrumbe. Va por eventos (ligado al reloj): la duración total sube ~1 s."""
    der = [e for e in R['ev'] if e['t'] == 'derrumbe'][0]; gem = [e for e in R['ev'] if e['t'] == 'gemas'][0]; sb = round(der['a'] + 3.3, 1)
    V = np.array(R['V']); S = np.arange(len(V)) * R['paso']; V0 = V.copy(); ss = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    for i, s in enumerate(S):
        if gem['b'] - 12 <= s < sb: V[i] = min(V0[i], 5.6)
        elif sb <= s < sb + 16: d = s - sb; V[i] = 5.6 + (V0[i] - 5.6) * ss(d / 2.5) + 3.0 * math.exp(-((d - 2.2) / 1.7) ** 2) * (1 - ss((d - 2.2) / 14))
    R['V'] = np.round(V, 3).tolist(); R['ev'] = [e for e in R['ev'] if e['t'] != 'empuje'] + [dict(t='empuje', a=sb, b=round(sb + 6, 1))]
    return R
if __name__ == '__main__':
    R = build(); f = os.path.join(SAL, 'ruta.json')
    if os.path.exists(f):                                             # la luz en el asiento la añade cueva.py: se conserva si la vía no ha cambiado de sitio
        A = json.load(open(f))
        n = len(R['V'])
        if 'cielo' in A and len(A['cielo']) >= n and np.abs(np.array(A['P'][:n - 40]) - np.array(R['P'][:n - 40])).max() < .01: R['cielo'] = A['cielo'][:n]; R['sombra'] = A['sombra'][:n]
    R = empuje(vuelo(cierra(R)))
    json.dump(R, open(f, 'w'), separators=(',', ':'))
    V = np.array(R['V']); t = np.concatenate([[0], np.cumsum(PASO / np.maximum(.08, (V[1:] + V[:-1]) / 2))]); S = np.arange(len(V)) * PASO
    print('L', round(R['L']), 'm · duración', round(t[-1], 1), 's · vmax', V.max().round(1))
    for e in R['ev']: print(f"{e['t']:9s} s {e['a']:6.1f}–{e['b']:6.1f}  t {np.interp(e['a'], S, t):5.1f}–{np.interp(e['b'], S, t):5.1f}")
    Z = np.array(R['zona']); print('zonas', [int((Z == k).sum() * PASO) for k in range(6)], 'm'); P = np.array(R['P']); print(P.min(0).round(), P.max(0).round())
