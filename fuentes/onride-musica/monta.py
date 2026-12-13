#!/usr/bin/env python3
"""OnRide · montaje de la música dinámica y de ONRIDE FM.
Normaliza cada tema una sola vez (ganancia fija + limitador), corta en intro / durante (con bucle limpio) / outro,
busca el mejor punto de bucle por parecido espectral, ajusta el corte a la muestra y funde la costura con el audio
anterior al inicio del bucle. Codifica en AAC (.m4a), que leen Chrome, Safari, Edge, Firefox y el navegador de las gafas.
Uso: python3 -I monta.py <carpeta_fuentes> <carpeta_repo>
"""
import sys, os, json, subprocess, re
import numpy as np

SR = 48000
SRC, REPO = sys.argv[1], sys.argv[2]
TMP = '/tmp/onride-monta'; os.makedirs(TMP, exist_ok=True)

def lufs(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(r[r.rindex('{'):r.rindex('}') + 1]); return float(j['input_i'])

def carga(path, objetivo, mono=False):
    g = objetivo - lufs(path)
    ch = 1 if mono else 2
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', f'volume={g:.2f}dB,alimiter=limit=0.89:level=false:attack=3:release=60',
                          '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, ch).copy()
    return x, g

def guarda(x, nombre, kbps):
    os.makedirs(os.path.dirname(nombre), exist_ok=True)
    wav = os.path.join(TMP, 'tmp.f32')
    np.clip(x, -1, 1).astype(np.float32).tofile(wav)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', wav,
                    '-c:a', 'aac', '-b:a', f'{kbps}k', '-movflags', '+faststart', '-map_metadata', '-1', nombre], check=True)
    return round(len(x) / SR, 4)

HOP = 480   # 10 ms

def rasgos(x):
    """timbre (bandas logarítmicas normalizadas) y ritmo (envolvente de ataques), cada 10 ms"""
    m = x.mean(1); w = np.hanning(2048); B = np.unique(np.geomspace(1, 599, 48).astype(int)); F = []
    for i in range(0, len(m) - 2048, HOP):
        sp = np.abs(np.fft.rfft(m[i:i + 2048] * w))[:600]; F.append(np.add.reduceat(sp, B))
    F = np.log1p(np.array(F) * 10)
    O = np.maximum(0, np.diff(F, axis=0, prepend=F[:1])).sum(1); O -= O.mean()
    Fn = F - F.mean(1, keepdims=True); Fn /= (np.linalg.norm(Fn, axis=1, keepdims=True) + 1e-9)
    return Fn, O

def ncc(t, x):
    """correlación normalizada de la plantilla t en cada posición de x"""
    n = len(t); t = t - t.mean(); num = np.correlate(x, t, 'valid')
    c = np.cumsum(np.concatenate([[0], x])); c2 = np.cumsum(np.concatenate([[0], x * x]))
    mu = (c[n:] - c[:-n]) / n; var = (c2[n:] - c2[:-n]) - n * mu * mu
    return num / (np.sqrt(np.maximum(var, 1e-12)) * np.linalg.norm(t) + 1e-9)

def bucle(x, s_rango, l_rango, fin_max=None):
    """mejor (s, e): lo que suena alrededor de e (3 s antes y 3 s después) debe parecerse en ritmo y timbre a lo que suena alrededor de s"""
    F, O = rasgos(x); fps = SR / HOP; n = len(F); W = int(3 * fps); mejor = (-9, 0, 0)
    emax = n - W - 1 if not fin_max else min(n - W - 1, int(fin_max * fps))
    for s in range(max(W, int(s_rango[0] * fps)), int(s_rango[1] * fps), 2):
        e0, e1 = s + int(l_rango[0] * fps), min(emax, s + int(l_rango[1] * fps))
        if e1 <= e0: continue
        r = ncc(O[s - W:s + W], O[e0 - W:e1 + W])
        tim = sum(np.correlate(F[e0 - W:e1 + W, k], F[s - W:s + W, k], 'valid') for k in range(F.shape[1])) / (2 * W)
        sc = .6 * r + .4 * tim; k = int(np.argmax(sc))
        if sc[k] > mejor[0]: mejor = (float(sc[k]), s, e0 + k)
    sc, s, e = mejor
    if e == 0: raise SystemExit('sin bucle posible en ese rango')
    S, E = s * HOP, e * HOP; m = x.mean(1); Wm = 2400; ref = m[S:S + Wm]; best = (-9, 0)
    for d in range(-240, 241):
        seg = m[E + d:E + d + Wm]; c = float(np.dot(ref, seg) / (np.linalg.norm(ref) * np.linalg.norm(seg) + 1e-9))
        if c > best[0]: best = (c, d)
    E += best[1]
    return S, E, round(sc, 3), round(best[0], 3)

def costura(x, A, S, E, X=int(.12 * SR)):
    """archivo = x[A:E]; las últimas X muestras se funden con las que hay justo antes de S, así al saltar de E a S no hay corte"""
    y = x[A:E].copy(); t = np.linspace(0, 1, X)[:, None]
    y[-X:] = x[E - X:E] * np.cos(t * np.pi / 2) + x[S - X:S] * np.sin(t * np.pi / 2)
    return y

def fundido(y, ent=0.0, sal=0.0):
    y = y.copy()
    if ent: n = int(ent * SR); y[:n] *= np.linspace(0, 1, n)[:, None] ** 2
    if sal: n = int(sal * SR); y[-n:] *= np.linspace(1, 0, n)[:, None] ** 2
    return y

def recorta_silencio(x, umbral=1e-3):
    i = 0; m = np.abs(x).max(1)
    while i < len(m) and m[i] < umbral: i += 1
    return max(0, i - int(.01 * SR)) / SR

def fuente(carpeta, patron):
    d = os.path.join(SRC, carpeta)
    for f in sorted(os.listdir(d)):
        if patron in f: return os.path.join(d, f)
    raise SystemExit('falta ' + patron)

INFO = []
def pista(dest, rel, x, kbps, **meta):
    dur = guarda(x, os.path.join(dest, rel), kbps); meta.update(f=rel, dur=dur); return meta

MUS, AMB, FXL = -16.0, -27.0, -19.0

def musica_tema(dest, nombre, src, a, s_rango, l_rango, outro_desde, outro_fin=None, kb=128, sal_outro=0.0, fin_max=None):
    x, g = carga(src, MUS)
    S, E, sc, cc = bucle(x, s_rango, l_rango, fin_max)
    A = int(a * SR) if a is not None else int(recorta_silencio(x) * SR)
    y = costura(x, A, S, E)
    d = pista(dest, f'{nombre}.m4a', y, kb, lazo=[round((S - A) / SR, 4), round((E - A) / SR, 4)])
    od = None
    if outro_desde is not None:
        o = int(outro_desde * SR); of = int(outro_fin * SR) if outro_fin else len(x)
        od = pista(dest, f'{nombre}-outro.m4a', fundido(x[o:of], ent=.02, sal=sal_outro), kb)
    INFO.append(f'{nombre}: {os.path.basename(src)} · ganancia {g:+.1f} dB · bucle {S/SR:.2f}→{E/SR:.2f} s (parecido {sc}, onda {cc})')
    return d, od

def corte(dest, rel, src, objetivo, desde=0.0, hasta=None, ent=0.0, sal=0.0, kb=96, mono=False, lazo=None):
    x, g = carga(src, objetivo, mono)
    if lazo:   # ambiente en bucle: corte por parecido y costura
        S, E, sc, cc = bucle(x, lazo[0], lazo[1]); y = costura(x, S, S, E)
        INFO.append(f'{rel}: {os.path.basename(src)} · ganancia {g:+.1f} dB · bucle {S/SR:.2f}→{E/SR:.2f} s (parecido {sc}, onda {cc})')
        return pista(dest, rel, y, kb, lazo=[0, round((E - S) / SR, 4)])
    a = int(desde * SR); b = int(hasta * SR) if hasta else len(x)
    INFO.append(f'{rel}: {os.path.basename(src)} · ganancia {g:+.1f} dB · {desde:.1f}→{(b/SR):.1f} s')
    return pista(dest, rel, fundido(x[a:b], ent, sal), kb)

def escribe(dest, j):
    # v42.6 · los efectos del buzón FX (marcados «o»: «buzón FX») no salen de aquí: se conservan del musica.json que ya hay
    try:
        with open(os.path.join(dest, 'musica.json')) as f: ant = json.load(f)
        if ant.get('manual'): return   # v43.1 · tiempos puestos por el guion del propio viaje (WILD WATERS: fuentes/onride-wildwaters/musica.py)
        if ant.get('llegada'): j['llegada'] = ant['llegada']   # v52.3 · tema de la estación final (onride-musica.js): se conserva
        for k in ('amb', 'fx'):
            extra = [e for e in ant.get(k, []) if e.get('o') == 'buzón FX']
            if extra: j[k] = [e for e in j.get(k, []) if e.get('o') != 'buzón FX'] + extra
        if any(e.get('o') == 'buzón FX' for e in ant.get('fx', [])) and isinstance(j.get('fx'), list):
            j['fx'] = [e for e in j['fx'] if not (e.get('f') == 'fx-rocas.m4a' and e.get('en') == 'derrumbe+0.1')]   # el primer golpe de rocas lo da ahora fx-derrumbe
    except (OSError, ValueError): pass
    with open(os.path.join(dest, 'musica.json'), 'w') as f: json.dump(j, f, ensure_ascii=False, indent=1)

P = os.path.join(REPO, 'packs/onride')
CR = 'Pixabay (licencia de contenido de Pixabay)'

# ---------------- VULKAN (69 s hoy; la fase TIKI lo alargará) ----------------
d = os.path.join(P, 'volcan/musica'); haw = fuente('VULKAN', 'happy-hawaii')
dur, out = musica_tema(d, 'durante', haw, 0.0, (8, 16), (40, 56), 121.5)
amb_lava = corte(d, 'amb-lava.m4a', fuente('VULKAN', 'lava-flow'), AMB, lazo=((1.5, 6), (24, 30)))
fx_lava = corte(d, 'amb-lava-cascada.m4a', fuente('VULKAN', 'lava-loop'), AMB + 3, lazo=((0.5, 4), (26, 33)))
amb_selva = corte(d, 'amb-selva.m4a', fuente('VULKAN', 'jungle-nature'), AMB, lazo=((2, 12), (40, 56)))
escribe(d, {'titulo': 'VULKAN', 'vol': .8,
  'durante': dict(dur, t='Happy Hawaii Hip Hop', a='VJGalaxy'), 'outro': dict(out, t='Happy Hawaii Hip Hop', a='VJGalaxy'),
  'amb': [dict(amb_selva, desde=0, hasta=72, vol=1.1), dict(amb_lava, desde=68, hasta=147.5, vol=1.0), dict(fx_lava, desde=133, hasta=147.5, vol=.7),      # v43.1 · niveles igualados por sonoridad media (antes la selva y la lava no se oían bajo la música)
          dict(amb_selva, desde=147, hasta=None, vol=.75), dict(fx_lava, desde=150, hasta=178, vol=.25)],
  'creditos': CR})

# ---------------- MADMINE (145 s desde v42.1: cañón, mina, caverna, túnel y ascensor, salida al sol y llegada) ----------------
d = os.path.join(P, 'madmine/musica')
x, g = carga(fuente('MADMINE', 'trailer-cinematic'), MUS); a = recorta_silencio(x)
intro = pista(d, 'intro.m4a', fundido(x[int(a * SR):int(38.6 * SR)], sal=2.0), 128, t='Trailer Cinematic Energetic', a='Echoes of Lumen')
INFO.append(f'intro MADMINE: trailer · ganancia {g:+.1f} dB · {a:.2f}→38.6 s')
dur, dout = musica_tema(d, 'durante', fuente('MADMINE', 'pursuit-and-escape'), 51.6, (52, 58), (30, 40), 94.6, fin_max=95.5)
cav, _ = musica_tema(d, 'caverna', fuente('MADMINE', 'temple-of-the-dark'), 0.0, (22, 30), (60, 72), None, fin_max=97.0)
amb_mina = corte(d, 'amb-mina.m4a', fuente('MADMINE', 'mining-ambience'), AMB, mono=True, kb=64, lazo=((1.5, 6), (18, 24)))
fx_lobo = corte(d, 'fx-lobo.m4a', fuente('MADMINE', 'wolf-howl'), FXL, sal=1.0)
fx_rocas = corte(d, 'fx-rocas.m4a', fuente('MADMINE', 'rocks'), FXL + 2, sal=.6)
escribe(d, {'titulo': 'MADMINE', 'vol': .8,
  'intro': intro, 'durante': dict(dur, t='Pursuit and Escape', a='Luis Humanoide', pegado=False),
  'tramos': [dict(cav, en='caverna', inicio=19.5, t='Temple of the Dark Side', a='Luis Humanoide'), dict(dur, en='salida', t='Pursuit and Escape', a='Luis Humanoide')],
  'outro': dict(dout, t='Pursuit and Escape', a='Luis Humanoide'),
  'amb': [dict(amb_mina, desde='portal', hasta='caverna+0.6', vol=.7), dict(amb_mina, desde='tunel', hasta='salida+1', vol=.6)],
  'fx': [dict(fx_lobo, en=2.5, vol=.55), dict(fx_rocas, en='derrumbe+0.1', vol=.9), dict(fx_rocas, en='derrumbe+2.7', vol=.6)],
  'creditos': CR})

# ---------------- MEVI SKY (198 s) ----------------
d = os.path.join(P, 'mevisky/musica')
x, g = carga(fuente('MEVI SKY', 'movie-studio-intro'), MUS - 1); a = recorta_silencio(x)
intro = pista(d, 'intro.m4a', fundido(x[int(a * SR):], sal=.8), 128, t='Movie Studio Intro', a='Luis Humanoide')
INFO.append(f'intro MEVI SKY: studio intro · ganancia {g:+.1f} dB · desde {a:.2f} s')
dur, _ = musica_tema(d, 'durante', fuente('MEVI SKY', 'playground-adventure'), None, (14, 24), (40, 50), None, fin_max=64)
caf, out = musica_tema(d, 'cafe', fuente('MEVI SKY', 'morning-coffee'), None, (8, 16), (36, 46), 118.0, sal_outro=0.0, fin_max=60)
escribe(d, {'titulo': 'MEVI SKY', 'vol': .75,
  'intro': intro, 'durante': dict(dur, t='Playground Adventure', a='ParadiseKing'),
  'tramos': [dict(caf, en=106, t='Morning Coffee', a='Mickeyscat')],
  'outro': dict(out, t='Morning Coffee', a='Mickeyscat'), 'creditos': CR})

# ---------------- CYBERTRIP (desde la v43.8 su musica.json lleva "manual": los tiempos los pone fuentes/onride-cybertrip/musica.py) ----------------
d = os.path.join(P, 'cybertrip/musica')
x, g = carga(fuente('CYBERTRIP', 'abstract-powerful-intro'), MUS); a = recorta_silencio(x)
intro = pista(d, 'intro.m4a', fundido(x[int(a * SR):int(21.5 * SR)], sal=1.2), 128, t='Abstract Powerful Intro', a='SoulProdMusic')
dur, out = musica_tema(d, 'durante', fuente('CYBERTRIP', 'synth-runner'), None, (10, 20), (40, 56), 101.5, sal_outro=2.5, fin_max=95)
fx_not = corte(d, 'fx-noticia.m4a', fuente('CYBERTRIP', 'cyber-news'), FXL + 3, sal=.4, kb=128)
# v43.0 · el viaje ya existe (borradores/onride-cybertrip.js, 201 s): megafonía en la terminal, portal en el segundo 112 y gentío en la plaza y el mercado.
# fx-portal.m4a y amb-gentio.m4a salen de la biblioteca común (packs/comun/fx: portal.mp3 y gentio.mp3; ver fuentes/onride-cybertrip/LEEME.md); los demás efectos llevan la marca del buzón FX y escribe() los conserva
escribe(d, {'titulo': 'CYBERTRIP', 'vol': .8,
  'intro': intro, 'durante': dict(dur, t='Synth Runner', a='Dimmysad', pegado=False), 'outro': dict(out, t='Synth Runner', a='Dimmysad'),
  'fx': [dict(fx_not, en=.3, vol=.45, nota='megafonía de la terminal'), dict(f='fx-portal.m4a', dur=1.97, en=112.0, vol=.6, nota='entra en el portal')],
  'amb': [dict(lazo=[0, 10.5], f='amb-gentio.m4a', dur=10.5, desde=52, hasta=92, vol=.3, nota='plaza y mercado')], 'creditos': CR})

# ---------------- WILD WATERS (sin viaje todavía) ----------------
d = os.path.join(P, 'wildwaters/musica')
dur, out = musica_tema(d, 'durante', fuente('WILD WATERS', 'wild-amazons'), None, (40, 56), (40, 56), 130.5, sal_outro=1.5, fin_max=128)
ave, _ = musica_tema(d, 'aventura', fuente('WILD WATERS', 'african-adventure'), None, (8, 20), (40, 56), None, fin_max=100)
a1 = corte(d, 'amb-selva.m4a', fuente('WILD WATERS', 'jungle-ambience'), AMB, lazo=((10, 30), (40, 56)))
a2 = corte(d, 'amb-bosque.m4a', fuente('WILD WATERS', 'forest-ambience'), AMB, lazo=((10, 30), (40, 56)))
a3 = corte(d, 'amb-jungla.m4a', fuente('WILD WATERS', 'jungle-6432'), AMB, lazo=((1, 6), (28, 34)))
a4 = corte(d, 'amb-cascada.m4a', fuente('WILD WATERS', 'waterfall-in-jungle'), AMB + 4, lazo=((60, 90), (36, 48)))
f1 = corte(d, 'fx-animales.m4a', fuente('WILD WATERS', 'desert-jungle'), FXL, sal=1.5)
escribe(d, {'titulo': 'WILD WATERS', 'vol': .8, 'pendiente': 'el viaje aún no existe',
  'durante': dict(dur, t='Wild Amazons', a='Luminewave'), 'tramos': [dict(ave, en=None, t='African Adventure', a='Mickeyscat')],
  'outro': dict(out, t='Wild Amazons', a='Luminewave'),
  'amb': [dict(a1, desde=None, vol=.6), dict(a2, desde=None, vol=.6), dict(a3, desde=None, vol=.6), dict(a4, desde=None, vol=.8, nota='bajada por la cascada')],
  'fx': [dict(f1, en=None, vol=.7)], 'creditos': CR})

# ---------------- ONRIDE FM ----------------
R = os.path.join(REPO, 'packs/radio')
temas = [('VULKAN', 'happy-hawaii', 'Happy Hawaii Hip Hop', 'VJGalaxy', 'happy hawaii hip hop'),
         ('MEVI SKY', 'playground-adventure', 'Playground Adventure', 'ParadiseKing', 'playground adventure'),
         ('CYBERTRIP', 'synth-runner', 'Synth Runner', 'Dimmysad', 'synth runner cyber electronic'),
         ('WILD WATERS', 'wild-amazons', 'Wild Amazons', 'Luminewave', 'wild amazons'),
         ('MADMINE', 'pursuit-and-escape', 'Pursuit and Escape', 'Luis Humanoide', 'pursuit and escape cinematic'),
         ('MEVI SKY', 'morning-coffee', 'Morning Coffee', 'Mickeyscat', 'morning coffee background music'),
         ('WILD WATERS', 'african-adventure', 'African Adventure', 'Mickeyscat', 'african adventure background music'),
         ('MADMINE', 'trailer-cinematic', 'Trailer Cinematic Energetic', 'Echoes of Lumen', 'trailer cinematic energetic'),
         ('MADMINE', 'temple-of-the-dark', 'Temple of the Dark Side', 'Luis Humanoide', 'temple of the dark side')]
lista = []
for carpeta, pat, t, au, q in temas:
    src = fuente(carpeta, pat); x, g = carga(src, -15.0); a = recorta_silencio(x)
    fin = len(x) - int(recorta_silencio(x[::-1]) * SR)
    pid = re.search(r'(\d+)\.mp3$', src).group(1); rel = f'packs/radio/onridefm/{re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")}-{pid}.m4a'
    dd = guarda(fundido(x[int(a * SR):fin], ent=.01, sal=.05), os.path.join(REPO, rel), 128)
    lista.append({'id': 'px-' + pid, 'f': rel, 't': t, 'a': au, 'u': 'https://pixabay.com/music/search/' + q.replace(' ', '%20') + '/', 'dur': round(dd)})
    INFO.append(f'ONRIDE FM: {t} · {g:+.1f} dB · {dd:.0f} s')
with open(os.path.join(R, 'onridefm.json'), 'w') as f: json.dump({'nombre': 'ONRIDE FM', 'temas': lista}, f, ensure_ascii=False, indent=2)
print('\n'.join(INFO))
