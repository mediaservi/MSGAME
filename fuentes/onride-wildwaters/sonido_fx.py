#!/usr/bin/env python3
"""WILD WATERS p6 · FX sintetizados (cañonazo del galeón, bala al agua, chapuzón de la barca, silbido de la bala).
Todo sale de ruido, senos y filtros (sin muestras de terceros): numpy/scipy + ffmpeg.  Uso:  python3 sonido_fx.py [carpeta_salida]
Diseño: el cuerpo del cañón vive entre 120 y 400 Hz (el bus ORBUS corta por debajo de 100 Hz) con armónicos por saturación, ataque seco de banda ancha,
crujido de madera del afuste y cola de eco de bahía (rebotes en los acantilados). La bala al agua: golpe + «bloop» de cavidad, columna que cae, gotas y gluglú."""
import sys, os, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
def rng(s): return np.random.default_rng(s)
def N(n, r): return r.standard_normal(n).astype(np.float64)
def T(n): return np.arange(n) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def ex(n, tau, att=.001):
    t = T(n); e = np.exp(-t / tau); a = np.minimum(1, t / att) if att else 1; return e * a
def put(dst, src, t0, g=1.0):
    i = int(t0 * SR); n = min(len(src), len(dst) - i)
    if n > 0 and i >= 0: dst[i:i + n] += src[:n] * g
def sweep(n, f0, f1, tau):  # seno con barrido exponencial f1 + (f0-f1)·e^{-t/tau}
    t = T(n); f = f1 + (f0 - f1) * np.exp(-t / tau); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def chirp_up(n, f0, f1):
    t = T(n); f = f0 + (f1 - f0) * (t / (n / SR)) ** 1.4; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def bubble(f, dur, amp, r=None):
    n = int(dur * SR); t = T(n); w = chirp_up(n, f, f * (1.25 + .5 * (0 if r is None else r.random())))
    return amp * np.exp(-t / (dur * .33)) * (w + .25 * np.sin(2 * np.pi * np.cumsum(np.full(n, f * 2.1)) / SR)) * np.minimum(1, t / .002)
def norm(x, pk=-1.0):
    return x / (np.abs(x).max() + 1e-12) * 10 ** (pk / 20)
def cola_bahia(dry, r, dur, retardos, tau_osc=1.0):
    """rebotes en los acantilados de la bahía: ecos discretos cada vez más oscuros + cola difusa"""
    n = len(dry); out = np.zeros(n)
    for (d, g, fc) in retardos:
        smear = N(int(.035 * SR), r) * ex(int(.035 * SR), .012, .002)
        e = fftconvolve(lp(dry, fc, 2), smear)[:n]; e = e / (np.abs(e).max() + 1e-9) * np.abs(dry).max() * g
        put(out, e, d)
    m = int(dur * SR); t = T(m)
    dif = N(m, r) * np.exp(-t / (tau_osc * .5)) * np.minimum(1, t / .05); dif2 = lp(N(m, r), 600) * np.exp(-t / tau_osc) * np.minimum(1, t / .08) * 3.0
    ir = (hp(lp(dif, 2500), 120) * .5 + hp(dif2, 120)); ir[:int(.01 * SR)] = 0
    d2 = fftconvolve(dry, ir)[:n]; d2 = d2 / (np.abs(d2).max() + 1e-9) * np.abs(dry).max() * .38
    return out + d2
def canon(seed, f0=1.0, dur=4.2):
    r = rng(seed); n = int(dur * SR); y = np.zeros(n); t = T(n)
    # 1 · chasquido de banda ancha (la llama): ataque sin rampa, 6 ms
    crack = bp(N(n, r), 700, 9500, 2) * ex(n, .008, 0) + bp(N(n, r), 500, 5500, 2) * ex(n, .06, .0005) * .9; crack[:int(.0004 * SR) + 1] += .9   # clic inicial y estallido de 60 ms
    # 2 · el «fuum» de los gases: ruido de 120-2000 Hz, 90 ms
    gas = bp(N(n, r), 120, 2200, 2) * ex(n, .085, .0008)
    # 3 · golpe de cuerpo: seno con barrido 300→115 Hz saturado (armónicos entre 230 y 900 Hz), 160 ms
    body = np.tanh(2.6 * sweep(n, 330 * f0, 118 * f0, .032)) * ex(n, .15, .0006)
    # 4 · retumbo de la caja de la bahía: ruido 120-420 Hz con cola de 350 ms
    rum = bp(N(n, r), 120, 420, 3) * ex(n, .32, .004)
    # 5 · subgrave (para quien lo reproduzca): 90→62 Hz
    sub = sweep(n, 92 * f0, 62 * f0, .25) * ex(n, .45, .004)
    # 6 · afuste: golpe de madera con tres modos + crujido
    wood = np.zeros(n)
    for fm, tau, g in ((410, .05, .8), (690, .035, .6), (1030, .022, .4)): wood += g * np.sin(2 * np.pi * fm * f0 * t) * np.exp(-t / tau)
    wood = np.roll(wood, int(.022 * SR)); wood[:int(.022 * SR)] = 0
    cr = bp(N(n, r), 380, 900, 2) * (1 + .9 * np.sin(2 * np.pi * 41 * t)); cr *= np.exp(-((t - .26) / .16) ** 2)
    dry = 1.0 * crack * 1.0 + gas * 2.1 + body * 1.15 + rum * 1.9 + sub * .18 + wood * .14 + cr * .24
    dry = np.tanh(dry * 1.05) / np.tanh(1.05)
    dry = hp(dry, 28, 2)
    ret = [(.33 + .04 * r.random(), .55, 3600), (.62 + .06 * r.random(), .42, 2400), (1.08 + .1 * r.random(), .3, 1500), (1.7, .18, 900)]
    tail = cola_bahia(dry, r, 3.2, ret, tau_osc=1.15)
    y = dry + tail
    # humo que cae: crepitar muy bajo de residuos de madera/arena
    y[int(.05 * SR):] += hp(N(n, r), 2500)[int(.05 * SR):] * np.exp(-(t[int(.05 * SR):] - .05) / .25) * .012
    y *= np.minimum(1, (dur - t) / .15)
    return norm(y, -3.0)
def silbido(seed=7, dur=1.25):
    r = rng(seed); n = int(dur * SR); t = T(n); u = t / dur
    f = 2400 - 1500 * u ** .8  # el tono baja al acercarse (efecto doppler al pasar rozando)
    ph = np.cumsum(2 * np.pi * f / SR); w = np.sin(ph) * .35 + bp(N(n, r), 900, 3800, 2) * 1.0
    w = bp(w, 700, 4200, 2) * (.12 + .88 * u ** 2.2) * np.minimum(1, (dur - t) / .04)
    return norm(w, -8)
def splash_bala(seed, f0=1.0, dur=2.8):
    r = rng(seed); n = int(dur * SR); t = T(n); y = np.zeros(n)
    thud = np.tanh(1.8 * sweep(n, 360 * f0, 128 * f0, .045)) * ex(n, .09, .0008) * 1.0 + bp(N(n, r), 140, 900, 2) * ex(n, .06, .0008) * .9
    crack = bp(N(n, r), 900, 7500, 2) * ex(n, .1, .002) * .75
    cav = np.zeros(n); put(cav, chirp_up(int(.16 * SR), 150 * f0, 470 * f0) * ex(int(.16 * SR), .08, .002), .05, .75)
    col = bp(N(n, r), 500, 6500, 2) * np.exp(-((t - .6) / .36) ** 2) * .26
    wash = lp(N(n, r), 2600) * np.exp(-((t - 1.0) / .75) ** 2) * .13
    y += thud + crack + cav + col + wash
    # gotas: densidad decreciente (gotas finas que vuelven a caer)
    nd = 95
    for i in range(nd):
        td = .14 + 1.7 * r.random() ** 1.6; f = 900 + 2800 * r.random() ** .8; d = .012 + .035 * r.random()
        put(y, bubble(f * f0, d, .2 * (1.3 - td / 2) * (.4 + r.random()), r), td)
    # gluglú: burbujas graves de la cavidad al cerrarse
    for k, td in enumerate(np.sort(.34 + .85 * r.random(8) ** 1.2)):
        put(y, bubble((210 + 330 * r.random()) * f0, .09 + .06 * r.random(), .30 * (1 - k * .07), r), td)
    # espuma que chisporrotea
    y += hp(lp(N(n, r), 9000), 3500) * ex(n, .7, .02) * .045 * np.minimum(1, t / .2)
    y = hp(np.tanh(y * .9), 90, 2) * np.minimum(1, (dur - t) / .2)
    return norm(y, -3.0)
def splash_barca(seed, dur=2.6):
    r = rng(seed); n = int(dur * SR); t = T(n); y = np.zeros(n)
    slap = bp(N(n, r), 160, 1400, 2) * ex(n, .12, .001) * 1.2           # el casco golpea la superficie
    thud = np.tanh(1.6 * sweep(n, 270, 122, .07)) * ex(n, .2, .001) * 1.05
    crack = bp(N(n, r), 800, 8000, 2) * ex(n, .15, .002) * .7
    bow = lp(N(n, r), 1800) * np.exp(-((t - .5) / .4) ** 2) * .4        # la ola de proa que se levanta y vuelve a caer
    wash = bp(N(n, r), 300, 3500, 2) * np.exp(-((t - 1.15) / .75) ** 2) * .2
    y += slap + thud + crack + bow + wash
    for i in range(130):
        td = .08 + 1.9 * r.random() ** 1.5; f = 700 + 3000 * r.random() ** .8
        put(y, bubble(f, .012 + .04 * r.random(), .17 * (1.3 - td / 2.2) * (.4 + r.random()), r), td)
    for k, td in enumerate(np.sort(.3 + 1.2 * r.random(9) ** 1.2)): put(y, bubble(190 + 300 * r.random(), .1 + .07 * r.random(), .28 * (1 - k * .06), r), td)
    y += hp(lp(N(n, r), 9000), 3000) * ex(n, .9, .02) * .06
    y = hp(np.tanh(y * .9), 90, 2) * np.minimum(1, (dur - t) / .25)
    return norm(y, -3.0)
def escribe(x, ruta):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', ruta], input=x.astype(np.float32).tobytes())
    return os.path.getsize(ruta)
if __name__ == '__main__':
    D = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../packs/onride/wildwaters/musica')
    os.makedirs(D, exist_ok=True)
    for k, (s, f) in enumerate(((11, 1.0), (23, .93), (37, 1.07))): print('fx-canon-' + 'abc'[k], escribe(canon(s, f), os.path.join(D, 'fx-canon-%s.m4a' % 'abc'[k])))
    print('fx-bala', escribe(silbido(), os.path.join(D, 'fx-bala.m4a')))
    for k, (s, f) in enumerate(((5, 1.0), (9, .9), (14, 1.12))): print('fx-plof-' + 'abc'[k], escribe(splash_bala(s, f), os.path.join(D, 'fx-plof-%s.m4a' % 'abc'[k])))
    print('fx-splash-barca', escribe(splash_barca(3), os.path.join(D, 'fx-splash-barca.m4a')))
