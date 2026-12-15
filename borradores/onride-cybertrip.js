/* OnRide · CYBERTRIP — moto a reacción con sidecar por la ciudad de neón, con Mevi a tu lado (v49.5) · mediaservi.com · GPL-3.0
   Un circuito cerrado de 3 km: sale de la estación-hangar de lo alto de la terminal, se lanza por un tubo de anillos de luz, trepa a una cima
   y cae a la gran avenida entre rascacielos; atraviesa un club de fiesta por dentro (pista de luz, DJ, barra, láseres) y sale relanzado,
   rodea dos veces el globo holográfico de la plaza (con un dragón de neón por encima), cruza un megabloque de viviendas (casa de comidas,
   patio de vecinos, salón recreativo), brinca por el callejón del mercado y el taller de robots gigantes, entra en el portal de datos,
   salta sobre la bahía entre surtidores, dos tiburones, peces sueltos y gaviotas y sube en espiral a la megatorre, entre fuegos, hasta volver a la estación.
   La ciudad se genera por código al abrirlo; los modelos (androides, aerocoche, tiburón, pez, gaviota: packs/onride/cybertrip/modelos/)
   llegan después y, si faltan, queda la versión sencilla. Cómo se hacen: fuentes/onride-cybertrip/LEEME.md.
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('cybertrip', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Cómo se mueve: el mundo entero (W) se coloca con la inversa del asiento; la moto y Mevi (C) van pegadas a la cabeza.
   RECORRIDO: la tabla RUTA (x, altura de los ojos, z) con etiquetas (KP). Todo se coloca «en la etiqueta» con R.sK('avenida') (metros) y R.tK(…) (segundo),
   y R.en(s, lateral, altura): si se mueve un punto, lo suyo le sigue. La velocidad sale de la tabla VEL; la duración, de ahí (ORMUNDOS.cybertrip.dur).
   COLORES: los sombreados propios escriben el color tal cual se ve (espacio de pantalla), por eso sus texturas van sin codificación sRGB.
   VEHÍCULO: ORMUNDOS.vehiculo(T, 'cybertrip') (onride-vehiculos.js). MÚSICA: packs/onride/cybertrip/musica/musica.json (onride-musica.js).
   Cómo verlo sin gafas y comprobar el gálibo: fuentes/onride-cybertrip/LEEME.md. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.68', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const semilla = s => { const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f.g = () => s; f.p = v => { s = v; }; return f; };   /* g/p: guardar y devolver el estado, para añadir cosas sin mover el azar del resto */
  const CFG = { vehiculo: 'cybertrip', espera: 4.2 };

  /* ---------- el recorrido: [x, altura de los ojos, z] con etiquetas ---------- */
  const RUTA = [], KP = {};
  const pon = (x, y, z, et) => { if (et) KP[et] = RUTA.length; RUTA.push([x, y, z]); };
  const arco = (cx, cz, r, a0, a1, n, y0, y1, et) => { for (let i = 1; i <= n; i++) { const f = i / n, a = (a0 + (a1 - a0) * f) * RAD; pon(cx + r * Math.cos(a), y0 + (y1 - y0) * f, cz + r * Math.sin(a), i === n ? et : null); } };
  const EST_Y = 46, CIMA = 66, PLAZA = [-490, -290], TORRE = [-65, 150], RH = 65, TUN = { x0: -474, x1: -338, y: 7.6, z: 215, r: 8.2 };
  const PAT = { x0: -571, x1: -549, z0: -232, z1: -208, te: 13, su: 4.1 }, enCasa = (x, z, m) => [CLUB, BLOQ].some(q => x > q.x0 - (m || 0) && x < q.x1 + (m || 0) && z > q.z0 - (m || 0) && z < q.z1 + (m || 0));
  const CLUB = { x0: -352, x1: -282, z0: -402, z1: -318, h: 46, y: 6.4 }, BLOQ = { x0: -604, x1: -540, z0: -252, z1: -192, h: 96, y: 6 };   /* los dos edificios que se atraviesan */
  const orbita = (a0, a1, n, y0, y1, et) => { for (let i = 1; i <= n; i++) { const f = i / n, g = a0 + (a1 - a0) * f, a = g * RAD, r = 70 - 16 * ss(-90, -175, g) * ss(-540, -455, g); pon(PLAZA[0] + r * Math.cos(a), y0 + (y1 - y0) * (f * f * (3 - 2 * f)), PLAZA[1] + r * Math.sin(a), i === n ? et : null); } };
  /* terminal, lanzamiento y la gran cresta con su caída a la avenida */
  pon(0, EST_Y, 0, 'est'); pon(0, EST_Y, -34, 'puerta'); pon(0, EST_Y, -84); pon(0, EST_Y, -134, 'boca'); pon(0, 60, -180); pon(0, 82, -214); pon(0, 90, -246, 'pica');
  arco(-110, -250, 110, 0, -90, 4, 86, 10, 'avenida');
  /* avenida: dos lomas, freno y el club por dentro; al salir, segundo lanzamiento hacia la plaza */
  pon(-152, 21, -360); pon(-196, 8.5, -360, 'media'); pon(-236, 16, -360); pon(-272, 7, -360); pon(-300, CLUB.y, -360, 'club'); pon(-340, CLUB.y, -360); pon(-366, 6.6, -360, 'clubFin'); pon(-425, 11, -360); pon(-490, 14, -360, 'plaza');
  /* vuelta y cuarto alrededor del globo de la plaza: sube, cierra el giro y baja en picado */
  orbita(-90, -270, 4, 14, 40, 'orbita'); orbita(-270, -540, 6, 40, 7.5, 'plazaFin');
  /* el gran bloque de viviendas por dentro, lomas del mercado, taller del gigante */
  pon(-560, BLOQ.y, -250, 'bloque'); pon(-560, BLOQ.y, -194); pon(-560, 4.4, -176); pon(-560, 3.4, -160, 'mercado'); pon(-560, 8.2, -126); pon(-560, 3.2, -92); pon(-560, 7.4, -56); pon(-560, 3.2, -20, 'taller'); pon(-560, 3.2, 50); pon(-560, 3.6, 105); pon(-560, 4.2, 135, 'giro');
  /* loma del muelle y portal de datos */
  pon(-549.3, 11, 175); pon(-520, 15, 204.3); pon(-480, TUN.y, 215, 'portal'); pon(-405, TUN.y, 215); pon(-335, TUN.y, 215, 'salida');
  /* la bahía: se sale a ras de agua, media vuelta con salto y vuelta hacia la torre */
  pon(-320, 7.2, 215, 'bahia'); arco(-320, 270, 55, -90, 0, 2, 7.2, 3.3); arco(-210, 270, 55, 180, 90, 2, 3.3, 11, 'salto'); arco(-210, 270, 55, 90, 0, 2, 11, 3.4); arco(-100, 270, 55, 180, 270, 2, 3.4, 6.5); pon(TORRE[0], 7, TORRE[1] + RH, 'helice');
  for (let i = 1; i <= 10; i++) { const a = (90 - 45 * i) * RAD, p = i / 10; pon(TORRE[0] + RH * Math.cos(a), 7 + (CIMA - 7) * (.75 * p + .25 * ss(0, 1, p)), TORRE[1] + RH * Math.sin(a), i === 10 ? 'cima' : i === 5 ? 'media2' : null); }
  /* última caída a la terminal */
  pon(0, 61, 112); pon(0, 47.6, 70); pon(0, EST_Y, 42, 'freno');
  /* velocidad deseada (m/s) en cada etiqueta; entre medias, lineal. La salida del tubo y la del club son lanzamientos */
  const VEL = [['est',3], ['puerta',3.1], ['puerta+3',36.2], ['boca',36.2], ['pica',15.6], ['avenida',38.8], ['media',32.5], ['club-26',22], ['club',7.6], ['clubFin',7.6], ['clubFin+3',32.5], ['plaza',31.2], ['orbita',21.2], ['plazaFin',31.2], ['bloque',25.0], ['mercado',20.0], ['taller',13.1], ['giro',15.0], ['portal',26.2], ['salida',26.2], ['bahia',27.5], ['salto',23.8], ['helice',27.5], ['media2',22.5], ['cima',16.2], ['freno',9], ['freno+34',5], ['fin',0.3]];

  function recorrido(T) { const cur = new T.CatmullRomCurve3(RUTA.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'); cur.arcLengthDivisions = 5000; const L = cur.getLength(), N = Math.round(L), ds = L / N, P = [], F = [];
    for (let i = 0; i < N; i++) P.push(cur.getPointAt(i / N));
    for (let i = 0; i < N; i++) F.push(P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize());
    const iPt = RUTA.map((q, k) => { if (k === 0) return 0; let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (P[i].x - q[0]) ** 2 + (P[i].z - q[2]) ** 2 + (P[i].y - q[1]) ** 2 * 9; if (d < bd) { bd = d; b = i; } } return b; });
    /* 'avenida' → metros; admite 'avenida+12' y números */
    const sK = e => { if (typeof e === 'number') return e; if (e === 'fin') return L; const m = /^([a-zA-Z0-9]+)([+-][\d.]+)?$/.exec(e); return iPt[KP[m[1]]] * ds + (m[2] ? parseFloat(m[2]) : 0); };
    const tab = VEL.map(v => [sK(v[0]), v[1]]), vDes = s => { for (let k = 1; k < tab.length; k++) if (s <= tab[k][0]) return mz(tab[k - 1][1], tab[k][1], cl((s - tab[k - 1][0]) / Math.max(.01, tab[k][0] - tab[k - 1][0]), 0, 1)); return tab[tab.length - 1][1]; };
    const V = new Float32Array(N + 1), sL = sK('puerta'), sL2 = sK('clubFin'); for (let i = 0; i <= N; i++) V[i] = vDes(i * ds);
    V[0] = .35; for (let i = 1; i <= N; i++) { const si = i * ds, a = (si > sL && si < sL + 80) || (si > sL2 && si < sL2 + 70) ? 9 : 6; V[i] = Math.min(V[i], Math.sqrt(V[i - 1] * V[i - 1] + 2 * a * ds)); }
    V[N] = .3; for (let i = N - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] * V[i + 1] + 2 * 5 * ds));
    const tAc = new Float32Array(N + 1); tAc[0] = CFG.espera; for (let i = 0; i < N; i++) tAc[i + 1] = tAc[i] + ds / ((V[i] + V[i + 1]) / 2);
    /* marcos: derecha horizontal y arriba perpendicular a la vía; inclinación de curva (la moto se tumba un poco) */
    const UPW = new T.Vector3(0, 1, 0), SD = [], UP = [], b0 = new Float32Array(N), ban = new Float32Array(N);
    for (let i = 0; i < N; i++) { const sd = new T.Vector3().crossVectors(F[i], UPW).normalize(); SD.push(sd); UP.push(new T.Vector3().crossVectors(sd, F[i]).normalize()); }
    for (let i = 0; i < N; i++) { const fa = F[(i - 6 + N) % N], fb = F[(i + 6) % N], k = fb.clone().sub(fa).dot(SD[i]) / (12 * ds); b0[i] = cl(Math.atan(V[i] * V[i] * k / 9.81), -.5, .5); }
    for (let i = 0; i < N; i++) { let s = 0; for (let j = -20; j <= 20; j++) s += b0[(i + j + N) % N]; ban[i] = s / 41; }
    const sd = new T.Vector3();
    const R = { L, N, ds, P, F, SD, UP, V, tAc, ban, sK, dur: tAc[N] + 1.2,
      tDe(s) { const f = cl(s / ds, 0, N - .001), i = Math.floor(f); return mz(tAc[i], tAc[i + 1], f - i); }, tK(e) { return R.tDe(sK(e)); },
      sDe(t) { if (t <= tAc[0]) return 0; if (t >= tAc[N]) return L; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tAc[m] <= t) lo = m; else hi = m; } return (lo + (t - tAc[lo]) / Math.max(1e-6, tAc[lo + 1] - tAc[lo])) * ds; },
      /* punto del mundo junto al recorrido: s metros, «lat» metros a la derecha (negativo = izquierda) y «dy» sobre los ojos */
      en(s, lat, dy, sal) { const f = (((s / ds) % N) + N) % N, i = Math.floor(f), j = (i + 1) % N, k = f - i, o = sal || new T.Vector3(); o.copy(P[i]).lerp(P[j], k); sd.copy(SD[i]).lerp(SD[j], k).normalize(); return o.addScaledVector(sd, lat || 0).setY(o.y + (dy || 0)); },
      rumbo(s) { const i = Math.floor((((s / ds) % N) + N) % N); return Math.atan2(-F[i].x, -F[i].z); },
      /* distancia en planta al recorrido y altura de los ojos en el punto más cercano (para no construir nada encima de la vía) */
      cerca(x, z) { let d = 1e9, y = 0; for (let i = 0; i < N; i += 2) { const q = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (q < d) { d = q; y = P[i].y; } } return [Math.sqrt(d), y]; } };
    return R; }

  /* ---------- lienzos ---------- */
  const NEON = ['#22e6ff', '#ff2d95', '#b455ff', '#ffa62b', '#39ff9c', '#fff27a', '#ff4d4d', '#ffffff'];
  const FUENTE = '"Russo", "Audiowide", "Arial Black", sans-serif';
  const lienzo = (T, w, h, f, tira, srgb) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); if (srgb && T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 8; tira.push(t); return t; };
  /* letras inventadas: trazos sobre una rejilla de 3 × 4 nudos, distintos para cada semilla */
  function glifo(x, cx, cy, w, h, sem) { const r = semilla(sem * 7919 + 13), nx = i => cx - w / 2 + (i % 3) * w / 2, ny = i => cy - h / 2 + Math.floor(i / 3) * h / 3; x.lineWidth = Math.max(3, w * .15); x.lineCap = 'square'; x.lineJoin = 'miter'; x.beginPath();
    const n = 3 + Math.floor(r() * 3); let a = Math.floor(r() * 12); for (let k = 0; k < n; k++) { const ax = a % 3, ay = Math.floor(a / 3); let b; if (r() < .5) b = ay * 3 + (ax + (r() < .5 ? 1 : 2)) % 3; else b = ((ay + 1 + Math.floor(r() * 3)) % 4) * 3 + ax; x.moveTo(nx(a), ny(a)); x.lineTo(nx(b), ny(b)); a = r() < .6 ? b : Math.floor(r() * 12); }
    x.stroke(); if (r() < .4) { x.beginPath(); x.arc(nx(Math.floor(r() * 12)), ny(Math.floor(r() * 12)), w * .1, 0, TAU); x.fill(); } }
  function icono(x, n, cx, cy, r) { x.lineWidth = r * .16; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
    if (n === 0) { x.arc(cx, cy, r * .8, .1, Math.PI - .1); x.closePath(); x.stroke(); x.beginPath(); for (let i = -1; i <= 1; i++) { x.moveTo(cx + i * r * .4, cy - r * .2); x.quadraticCurveTo(cx + i * r * .4 + r * .2, cy - r * .5, cx + i * r * .4, cy - r * .85); } x.stroke(); }             /* cuenco humeante */
    else if (n === 1) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * .42 : r; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.stroke(); }     /* estrella */
    else if (n === 2) { x.moveTo(cx + r * .2, cy - r); x.lineTo(cx - r * .5, cy + r * .1); x.lineTo(cx, cy + r * .1); x.lineTo(cx - r * .2, cy + r); x.lineTo(cx + r * .5, cy - r * .15); x.lineTo(cx, cy - r * .15); x.closePath(); x.fill(); }       /* rayo */
    else if (n === 3) { x.ellipse(cx, cy, r, r * .55, 0, 0, TAU); x.stroke(); x.beginPath(); x.arc(cx, cy, r * .3, 0, TAU); x.fill(); }      /* ojo */
    else if (n === 4) { x.arc(cx - r * .35, cy + r * .55, r * .28, 0, TAU); x.fill(); x.beginPath(); x.moveTo(cx - r * .08, cy + r * .55); x.lineTo(cx - r * .08, cy - r * .8); x.lineTo(cx + r * .6, cy - r * .55); x.lineTo(cx + r * .6, cy - r * .2); x.stroke(); }   /* nota */
    else if (n === 5) { x.rect(cx - r * .7, cy - r * .5, r * 1.4, r * 1.1); x.stroke(); x.beginPath(); x.arc(cx - r * .3, cy, r * .15, 0, TAU); x.arc(cx + r * .3, cy, r * .15, 0, TAU); x.fill(); x.beginPath(); x.moveTo(cx, cy - r * .5); x.lineTo(cx, cy - r * .95); x.stroke(); x.beginPath(); x.arc(cx, cy - r, r * .1, 0, TAU); x.fill(); }   /* cabeza de robot */
    else if (n === 6) { x.arc(cx, cy, r * .85, .6, TAU - .6 + 1.9); x.stroke(); x.beginPath(); x.arc(cx + r * .35, cy - r * .1, r * .62, 0, TAU); x.globalCompositeOperation = 'destination-out'; x.fill(); x.globalCompositeOperation = 'source-over'; }   /* luna */
    else if (n === 7) { x.moveTo(cx, cy + r); x.lineTo(cx - r * .7, cy + r * .1); x.moveTo(cx, cy + r); x.lineTo(cx + r * .7, cy + r * .1); x.moveTo(cx, cy + r); x.lineTo(cx, cy - r); x.stroke(); }    /* flecha abajo */
    else if (n === 8) { x.moveTo(cx, cy + r * .85); x.bezierCurveTo(cx - r * 1.5, cy - r * .2, cx - r * .5, cy - r * 1.1, cx, cy - r * .35); x.bezierCurveTo(cx + r * .5, cy - r * 1.1, cx + r * 1.5, cy - r * .2, cx, cy + r * .85); x.stroke(); }    /* corazón */
    else { x.arc(cx, cy, r * .85, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(cx - r * .3, cy - r * .45); x.lineTo(cx + r * .5, cy); x.lineTo(cx - r * .3, cy + r * .45); x.closePath(); x.fill(); } }    /* reproducir */
  /* la hoja de rótulos: 16 verticales (256 × 512), 12 apaisados (512 × 256) y 8 cuadrados (256). Fondo negro: se pintan sumando luz */
  const PALABRAS = ['CYBERTRIP', 'ONRIDE FM', 'NEON NOODLE', 'DATA HAVEN', 'MEVI', 'LIQUID VOLTAGE', 'APEX', 'HOLO-DREAM', 'CAPSULE REST', 'BLACK ICE', 'OXY-BAR', 'DECK & RIG'];
  function hoja(T, tira) { const RC = { v: [], h: [], q: [] }, Z = 2048, rc = (X, Y, w, h) => [X / Z, 1 - (Y + h) / Z, w / Z, h / Z];
    const tex = lienzo(T, Z, Z, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, Z, Z); x.textAlign = 'center'; x.textBaseline = 'middle';
      const luz = (c, b) => { x.shadowColor = c; x.shadowBlur = b; x.strokeStyle = c; x.fillStyle = c; };
      for (let k = 0; k < 16; k++) { const X = (k % 8) * 256, Y = Math.floor(k / 8) * 512, c = NEON[k % 7], c2 = NEON[(k * 3 + 2) % 7], est = k % 4; x.save(); x.beginPath(); x.rect(X + 4, Y + 4, 248, 504); x.clip();
        if (est === 1) { x.shadowBlur = 0; x.globalAlpha = .28; x.fillStyle = c; x.fillRect(X + 14, Y + 14, 228, 484); x.globalAlpha = 1; }
        luz(c, 26); x.lineWidth = 9; x.strokeRect(X + 20, Y + 20, 216, 472); if (est === 3) { x.lineWidth = 4; x.strokeRect(X + 36, Y + 36, 184, 440); }
        let y0 = Y + 84; if (est >= 2) { luz(c2, 30); icono(x, (k * 5 + est) % 10, X + 128, Y + 104, 50); y0 = Y + 216; }
        luz(est === 1 ? '#ffffff' : c2, 22); const n = est >= 2 ? 3 : 4, paso = (Y + 470 - y0) / n; for (let i = 0; i < n; i++) glifo(x, X + 128, y0 + paso * (i + .42), 104, paso * .62, k * 31 + i);
        x.restore(); RC.v.push(rc(X, Y, 256, 512)); }
      for (let k = 0; k < 12; k++) { const X = (k % 4) * 512, Y = 1024 + Math.floor(k / 4) * 256, c = NEON[(k * 2 + 1) % 7], c2 = NEON[(k * 5) % 7], pal = PALABRAS[k]; x.save(); x.beginPath(); x.rect(X + 4, Y + 4, 504, 248); x.clip();
        if (k % 3 === 1) { x.shadowBlur = 0; x.globalAlpha = .25; x.fillStyle = c2; x.fillRect(X + 14, Y + 14, 484, 228); x.globalAlpha = 1; }
        luz(c2, 26); x.lineWidth = 8; if (k % 3 === 2) { x.beginPath(); x.moveTo(X + 30, Y + 200); x.lineTo(X + 482, Y + 200); x.moveTo(X + 30, Y + 56); x.lineTo(X + 482, Y + 56); x.stroke(); } else x.strokeRect(X + 20, Y + 20, 472, 216);
        let tam = 150; x.font = '900 ' + tam + 'px ' + FUENTE; const w = x.measureText(pal).width; if (w > 420) { tam = tam * 420 / w; x.font = '900 ' + tam + 'px ' + FUENTE; }
        luz(c, 34); x.fillText(pal, X + 256, Y + 134); x.shadowBlur = 0; x.globalAlpha = .55; x.fillStyle = '#ffffff'; x.fillText(pal, X + 256, Y + 134); x.globalAlpha = 1;
        x.restore(); RC.h.push(rc(X, Y, 512, 256)); }
      for (let k = 0; k < 8; k++) { const X = k * 256, Y = 1792, c = NEON[(k + 3) % 7], c2 = NEON[(k * 3 + 1) % 7]; x.save(); x.beginPath(); x.rect(X + 4, Y + 4, 248, 248); x.clip();
        luz(c, 28); x.lineWidth = 9; x.beginPath(); if (k % 2) x.arc(X + 128, Y + 128, 104, 0, TAU); else x.rect(X + 22, Y + 22, 212, 212); x.stroke(); luz(c2, 30); icono(x, (k * 3 + 1) % 10, X + 128, Y + 128, 62); x.restore(); RC.q.push(rc(X, Y, 256, 256)); }
    }, tira); tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; return { tex, RC }; }

  /* ---------- póster del menú ---------- */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d'), r = semilla(42);
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#04010f'); g.addColorStop(.45, '#1d0a48'); g.addColorStop(.72, '#7a1a78'); g.addColorStop(.8, '#ff2d95'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    g = x.createRadialGradient(150, 92, 0, 150, 92, 120); g.addColorStop(0, 'rgba(255,220,255,.9)'); g.addColorStop(.45, 'rgba(255,220,255,.85)'); g.addColorStop(.47, 'rgba(255,120,220,.35)'); g.addColorStop(1, 'rgba(255,120,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    for (let capa = 0; capa < 3; capa++) { let px = -10; while (px < 480) { const w = 16 + r() * 34, h = (capa === 0 ? 60 : capa === 1 ? 100 : 150) + r() * (70 + capa * 26), y = 236 - h; x.fillStyle = ['#2b0e5a', '#160733', '#07020f'][capa]; x.fillRect(px, y, w, h + 60);
        if (capa) { for (let a = px + 3; a < px + w - 3; a += 5) for (let b = y + 5; b < 236; b += 7) if (r() < .34) { x.fillStyle = [NEON[0], NEON[1], NEON[5], NEON[3]][Math.floor(r() * 4)]; x.globalAlpha = .35 + r() * .5; x.fillRect(a, b, 2.4, 3.4); } x.globalAlpha = 1;
          if (r() < .5) { x.fillStyle = NEON[Math.floor(r() * 5)]; x.shadowColor = x.fillStyle; x.shadowBlur = 8; x.fillRect(px, y, 2, h * .7); x.shadowBlur = 0; } } px += w + 2 + r() * 5; } }
    x.fillStyle = '#05010c'; x.fillRect(0, 232, 480, 48); x.lineCap = 'round';
    [['#ff2d95', 9, .35], ['#22e6ff', 4, 1], ['#ffffff', 1.4, 1]].forEach(e => { x.strokeStyle = e[0]; x.lineWidth = e[1]; x.globalAlpha = e[2]; x.shadowColor = e[0]; x.shadowBlur = 14; x.beginPath(); x.moveTo(-10, 246); x.bezierCurveTo(140, 250, 210, 120, 300, 150); x.bezierCurveTo(360, 170, 400, 110, 490, 60); x.stroke(); }); x.globalAlpha = 1; x.shadowBlur = 0;
    x.save(); x.translate(304, 150); x.rotate(.24); x.fillStyle = '#e9eef6'; x.beginPath(); x.moveTo(-26, 2); x.quadraticCurveTo(-8, -18, 22, -8); x.lineTo(34, 0); x.quadraticCurveTo(4, 10, -26, 2); x.fill(); x.fillStyle = '#22e6ff'; x.shadowColor = '#22e6ff'; x.shadowBlur = 10; x.fillRect(-24, 2, 40, 2.6); x.fillStyle = '#ff2d95'; x.shadowColor = '#ff2d95'; x.beginPath(); x.moveTo(-26, 0); x.lineTo(-58, 3); x.lineTo(-26, 6); x.fill(); x.restore();
    x.textAlign = 'center'; x.font = '900 50px ' + FUENTE; x.shadowColor = '#ff2d95'; x.shadowBlur = 18; x.fillStyle = '#ff2d95'; x.fillText('CYBERTRIP', 240, 268); x.shadowColor = '#22e6ff'; x.shadowBlur = 6; x.fillStyle = '#ffffff'; x.fillText('CYBERTRIP', 240, 266); x.shadowBlur = 0;
    return cv.toDataURL('image/jpeg', .88); }

  /* ---------- sombreados comunes ---------- */
  const GL = `
uniform float uT; uniform float uNb; uniform vec3 uNc; uniform vec3 uB;
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }
float nbF(float d){ return 1.-exp(-d*.0023*uNb); }
vec3 niebla(vec3 c, float d, float y){ float h=clamp(1.-abs(y)/230.,0.,1.); vec3 nc=mix(vec3(.03,.018,.11), uNc, h*h); float bajo=exp(-abs(y)/20.)*(1.-exp(-d*.0055*uNb))*.5; return mix(c,nc,max(nbF(d),bajo)); }
`;
  const VS = `
uniform mat4 uSeat; uniform float uEsp; uniform float uT; varying vec3 vW; varying vec3 vV; float vD;
vec4 coloca(vec4 p){
#ifdef USE_INSTANCING
  p=instanceMatrix*p;
#endif
  p.y*=uEsp; vec4 mv=modelViewMatrix*p; vV=mv.xyz; vD=length(mv.xyz); vW=(uSeat*(modelMatrix*p)).xyz; return projectionMatrix*mv; }
vec3 normalW(vec3 n){
#ifdef USE_INSTANCING
  n=mat3(instanceMatrix)*n;
#endif
  return normalize(mat3(uSeat)*(mat3(modelMatrix)*n)); }
`;

  /* une piezas en una sola malla con color y brillo propio por vértice: [geometría, color, brillo (0 = pintura, 1 = luz), colocación] */
  function fusion(T, piezas) { const P = [], N = [], C = [], E = [], I = []; let base = 0; const v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), o = new T.Object3D(), k = new T.Color();
    piezas.forEach(pz => { const g = pz[0]; let m = pz[3]; if (typeof m === 'function') { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); m(o); o.updateMatrix(); m = o.matrix.clone(); } if (!m) m = new T.Matrix4();
      nm.getNormalMatrix(m); const p = g.attributes.position, nn = g.attributes.normal, inv = m.determinant() < 0; k.set(pz[1]);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); n.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); C.push(k.r, k.g, k.b); E.push(pz[2] || 0); }
      const ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count; for (let i = 0; i < nt; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; if (inv) I.push(base + a, base + c, base + b); else I.push(base + a, base + b, base + c); }
      base += p.count; g.dispose(); });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); G.setAttribute('aE', new T.Float32BufferAttribute(E, 1)); G.setIndex(I); return G; }

  /* ================= el viaje ================= */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', tira = [], R = recorrido(T), DUR = R.dur, rnd = semilla(20261208);
    const V3 = (x, y, z) => new T.Vector3(x, y, z), o3 = new T.Object3D(), col3 = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, NV = NEON.slice(0, 6).map(col3);
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W);     /* el mundo */
    const C = new T.Group(); S.add(C);                                  /* la moto, Mevi y lo que viaja contigo */
    const CIU = new T.Group(), CIB = new T.Group(); W.add(CIU, CIB);     /* la ciudad (se apaga dentro del túnel de datos) y el ciberespacio */
    let FQ = null; const GAFQ = !!(window.ORQ && ORQ.gafas);   /* v53.19 · modo gafas */
    let fin = false, pausa = false, tt = 0, acabado = false, yaw = 0, MV = null, MS = null, VEH = null, OX = 0, SN = null, tReloj = 0, tVivo = 0;
    const fondoAntes = S.background, nieblaAntes = S.fog; S.background = new T.Color(0x05020f); S.fog = null;
    const UC = { uT: { value: 0 }, uNb: { value: 1 }, uNc: { value: V3(.34, .085, .40) }, uB: { value: V3(0, 0, 0) }, uSeat: { value: new T.Matrix4() } };
    const U1 = { value: 1 }, UM = { value: -1 };
    /* sombreado propio: vs y fs se suman a los comunes; esp = −1 pinta el reflejo en el suelo mojado */
    const sombra = (vs, fs, o) => { o = o || {}; const m = new T.ShaderMaterial({ uniforms: Object.assign({ uEsp: o.esp === -1 ? UM : U1 }, UC, o.u || {}), vertexShader: VS + vs, fragmentShader: 'varying vec3 vW; varying vec3 vV; uniform float uEsp;\n#define vD length(vV)\n' + GL + fs, extensions: { derivatives: true } });
      if (o.suma) { m.blending = T.AdditiveBlending; m.transparent = true; m.depthWrite = false; } if (o.trans) { m.transparent = true; m.depthWrite = false; } if (o.lado !== undefined) m.side = o.lado; if (o.sinZ) m.depthTest = false; return m; };
    /* material de las piezas sólidas: pintura con dos luces de neón fijas (cian arriba, magenta de lado) y partes que brillan solas */
    const VS_MAT = `attribute vec3 aC; attribute float aE; varying vec3 vC; varying float vE; varying vec3 vN;
void main(){ vC=aC;
#ifdef USE_INSTANCING_COLOR
  vC=aE>1.5?aC*instanceColor:mix(aC*instanceColor,aC,clamp(aE,0.,1.));
#endif
  vE=aE; vN=normalW(normal); gl_Position=coloca(vec4(position,1.)); }`;
    const FS_MAT = `varying vec3 vC; varying float vE; varying vec3 vN; uniform float uEm;
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float k1=max(dot(n,vec3(-.42,.8,.42)),0.), k2=max(dot(n,vec3(.74,.25,-.62)),0.), k3=max(-n.y,0.);
  vec3 luz=vec3(.11,.10,.20)+vec3(.30,.72,.95)*k1*.85+vec3(1.,.28,.66)*k2*.6+vec3(.5,.16,.5)*k3*.4;
  vec3 c=mix(vC*luz,vC*uEm,clamp(vE,0.,1.)); c=niebla(c,vD,vW.y); if(uEsp<0.) c*=.5; gl_FragColor=vec4(c,1.); }`;
    const MAT = (o) => sombra(VS_MAT, FS_MAT, Object.assign({ u: { uEm: { value: 1.25 } }, lado: T.DoubleSide }, o || {}));
    const mSol = MAT();
    const inst = (g, m, n, padre) => { const I = new T.InstancedMesh(g, m, n); I.frustumCulled = false; (padre || CIU).add(I); return I; };
    const pone = (I, k, x, y, z, ry, sx, sy, sz, rx, rz) => { o3.position.set(x, y, z); o3.rotation.set(rx || 0, ry || 0, rz || 0, 'YXZ'); o3.scale.set(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz); o3.updateMatrix(); I.setMatrixAt(k, o3.matrix); };
    const B = (w, h, d) => new T.BoxGeometry(w, h, d), CI = (r1, r2, h, n) => new T.CylinderGeometry(r1, r2, h, n || 12), ES = (r, a, b) => new T.SphereGeometry(r, a || 12, b || 8);
    const sP = R.sK('portal'), sSal = R.sK('salida'), enCalle = (x, z) => x > -960 && x < 232 && z > -728 && z < 172;

    /* ---------- cielo: degradado, estrellas, una luna enorme y nubes encendidas por la ciudad ---------- */
    const cielo = new T.Mesh(new T.SphereGeometry(900, 40, 20), sombra(`varying vec3 vP; void main(){ vP=position; gl_Position=coloca(vec4(position,1.)); }`, `varying vec3 vP;
void main(){ vec3 n=normalize(vP); float y=n.y; vec3 c=mix(vec3(.34,.08,.40),vec3(.075,.035,.21),smoothstep(0.,.22,y)); c=mix(c,vec3(.012,.008,.045),smoothstep(.16,.85,y));
  c+=vec3(.6,.18,.46)*pow(1.-abs(y),16.)*.42;
  float a=atan(n.z,n.x); vec2 sp=vec2(a*46.,y*72.); vec2 id=floor(sp); float st=step(.972,h21(id))*smoothstep(.42,.05,length(fract(sp)-.5))*smoothstep(.1,.45,y); c+=st*(.45+.55*sin(uT*1.7+h21(id+7.)*40.))*vec3(.9,.92,1.);
  vec3 md=normalize(vec3(-.56,.40,-.72)); float m=dot(n,md); vec3 ex=normalize(cross(md,vec3(0.,1.,0.))), ey=cross(ex,md); vec2 mp=vec2(dot(n,ex),dot(n,ey))/.115;
  float disco=smoothstep(1.,.985,length(mp))*step(0.,m); float cr=vn(mp*3.+4.)*.6+vn(mp*8.)*.4; vec3 luna=mix(vec3(.80,.62,.96),vec3(1.,.93,1.),cr)*(.9-.25*smoothstep(.2,1.,length(mp+vec2(.3,-.25))));
  c=mix(c,luna,disco); c+=vec3(.85,.4,.9)*pow(max(m,0.),38.)*.38*(1.-disco);
  float nu=vn(vec2(a*3.2+uT*.004,y*13.))*vn(vec2(a*7.+3.,y*26.-uT*.006)); c+=vec3(.5,.14,.5)*smoothstep(.22,.6,nu)*smoothstep(.02,.16,y)*smoothstep(.55,.2,y)*.5*(1.-disco);
  c=mix(c,vec3(.015,.008,.035),smoothstep(0.,-.08,y)); gl_FragColor=vec4(c,1.); }`, { lado: T.BackSide, sinZ: true })); cielo.material.depthWrite = false; cielo.renderOrder = -20; cielo.frustumCulled = false; W.add(cielo);

    const HJ = hoja(T, tira);
    /* ---------- la ciudad: manzanas en cuadrícula (calles cada 56 × 60 m), sin nada a menos de 7 m de la vía ---------- */
    const EDIF = [], HAL = [];   /* HAL: halos de luz [x, y, z, tamaño, r, g, b, parpadeo] */
    const halo = (x, y, z, tam, c, parp, si) => (mudo && !si) || HAL.push(x, y, z, tam, c[0], c[1], c[2], parp || 0);
    const libre = (x, z, w, d, mrg) => { let ym = null; for (let i = 0; i < R.N; i += 2) { const p = R.P[i], dx = Math.max(Math.abs(p.x - x) - w / 2, 0), dz = Math.max(Math.abs(p.z - z) - d / 2, 0); if (dx * dx + dz * dz < mrg * mrg) ym = ym === null ? p.y : Math.min(ym, p.y); } return ym; };
    let mudo = false;   /* mudo: se gasta el mismo azar pero no se construye (para cambiar la forma de un edificio sin mover los demás) */
    function edificio(x, z, w, d, h, o) { o = o || {}; const az = o.az || rnd, e = { x, z, w, d, h, y0: o.y0 || 0, tipo: o.tipo || 0, sem: Math.floor(az() * 96) + 1, est: az() * 10, den: o.den || (.3 + az() * .5), neon: o.neon || NV[Math.floor(az() * NV.length)], lejos: o.lejos || 0, sin: o.sin || 0, cil: o.cil || 0, calle: o.calle || null }; if (!mudo || o.az) EDIF.push(e); return e; }
    /* variedad de formas (con un azar aparte, para no mover de sitio el resto de la ciudad): torres escalonadas en dos o tres cuerpos, torres redondas, remates redondos y agujas */
    const rn2 = semilla(4711);
    for (let i = -7; i <= 13; i++) for (let j = -6; j <= 8; j++) { const x0 = -560 + 56 * i + 7.5, z0 = -360 + 60 * j + 8, bw = 41, bd = 44, cx = x0 + bw / 2, cz = z0 + bd / 2;
      if (Math.hypot(cx - TORRE[0], cz - TORRE[1]) < 108 || Math.hypot(cx - PLAZA[0], cz - PLAZA[1]) < 62) continue;
      const r = rnd(), lotes = r < .3 ? [[0, 0, 1, 1]] : r < .55 ? [[0, 0, .5, 1], [.5, 0, .5, 1]] : r < .8 ? [[0, 0, 1, .5], [0, .5, 1, .5]] : [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]];
      lotes.forEach(l => { mudo = false; const w = bw * l[2] - (l[2] < 1 ? 1.2 : 0), d = bd * l[3] - (l[3] < 1 ? 1.2 : 0), x = x0 + bw * l[0] + bw * l[2] / 2, z = z0 + bd * l[1] + bd * l[3] / 2;
        if (Math.abs(x) < 17 + w / 2 && z > -44 - d / 2 && z < 48 + d / 2) return; if ([CLUB, BLOQ].some(q => x + w / 2 > q.x0 - 2 && x - w / 2 < q.x1 + 2 && z + d / 2 > q.z0 - 2 && z - d / 2 < q.z1 + 2)) return; if (x + w / 2 > -553 && x - w / 2 < -520 && z + d / 2 > 28 && z - d / 2 < 90) return;                          /* solar del gigante */                         /* hueco de la terminal */
        let D = .35 + .65 * ss(-140, -330, z); if (x < -500 && z > -250) D *= .3; else if (z > 60) D *= .7; let h = 14 + D * (26 + 190 * Math.pow(rnd(), 1.8));
        if (Math.abs(z + 360) < 70 && x > -520 && x < -40) h = Math.max(h, 70 + rnd() * 120); if (x < -500 && z > -250 && Math.abs(x + 560) < 60) h = Math.min(h, 16 + rnd() * 20);
        const ym = libre(x, z, w, d, 7.2); let tope = false; if (ym !== null) { const hm = ym - 1.25 - 7; if (hm < 10) return; if (h > hm) { h = hm - rnd() * 6; tope = true; } }
        const calle = [l[0] + l[2] > .99, l[0] < .01, l[1] + l[3] > .99, l[1] < .01];   /* caras que dan a la calle: +x, −x, +z, −z */
        const forma = rn2(), redondo = !tope && Math.abs(w - d) < 5 && h > 24 && forma < .26, escal = !tope && !redondo && h > 36 && forma > .62;
        if (redondo) { const dm = Math.min(w, d); edificio(x, z, dm, dm, 7, { calle, az: rn2 }); const e2 = edificio(x, z, dm - 3, dm - 3, h - 7, { y0: 7, tipo: 1, cil: 1, az: rn2 }); if (rn2() < .6) { const h2 = 4 + rn2() * 10; edificio(x, z, dm * .55, dm * .55, h2, { y0: h, tipo: 1, cil: 1, neon: e2.neon, az: rn2 }); halo(x, h + h2 + 1, z, 5, e2.neon, 0, 1); } mudo = true; }
        if (escal) { const n3 = rn2() < .5, k1 = .72 + rn2() * .12, k2 = k1 * (.62 + rn2() * .14), ha = h * (n3 ? .5 : .62), hb = h * (n3 ? .3 : .38), ox = (rn2() - .5) * w * (1 - k1) * .8, oz = (rn2() - .5) * d * (1 - k1) * .8, e1 = edificio(x, z, w, d, ha, { calle, az: rn2 });
          edificio(x + ox, z + oz, w * k1, d * k1, hb, { y0: ha, tipo: 1, neon: e1.neon, den: e1.den, cil: rn2() < .25 && Math.abs(w - d) < 5 ? 1 : 0, az: rn2 }); if (n3) { edificio(x + ox, z + oz, Math.min(w, d) * k2, Math.min(w, d) * k2, h * .2, { y0: ha + hb, tipo: 1, neon: e1.neon, cil: rn2() < .5 ? 1 : 0, az: rn2 }); }
          if (rn2() < .5) { const h3 = 8 + rn2() * 22; edificio(x + ox, z + oz, .6, .6, h3, { y0: h, tipo: 1, den: .01, az: rn2 }); halo(x + ox, h + h3 + .6, z + oz, 5, [1, .15, .15], 1 + rn2() * 5, 1); } mudo = true; }
        const e = edificio(x, z, w, d, h, { calle });
        if (!tope && h > 58 && rnd() < .55) { const k = .5 + rnd() * .25, h2 = h * (.2 + rnd() * .35); edificio(x, z, w * k, d * k, h2, { y0: h, tipo: 1, neon: e.neon }); if (rnd() < .6) { const h3 = 10 + rnd() * 26; edificio(x, z, .7, .7, h3, { y0: h + h2, tipo: 1, den: .01 }); halo(x, h + h2 + h3 + .6, z, 5, [1, .15, .15], 1 + rnd() * 5); } }
        else if (!tope && h > 30 && rnd() < .3) { const h3 = 6 + rnd() * 14; edificio(x + w * .25, z - d * .2, .5, .5, h3, { y0: h, tipo: 1, den: .01 }); halo(x + w * .25, h + h3 + .5, z - d * .2, 4, [1, .15, .15], 1 + rnd() * 5); } }); }
    mudo = false;
    /* v50.7 · lotes bajos junto a la vía en el tramo vacío tras el taller (z 108-205, al oeste): azar propio y sin enseres de azotea, así no se mueve nada del resto de la ciudad */
    { const r3 = semilla(9013); for (let z = 112; z < 200; z += 27) for (let f = 0; f < 3; f++) { const w = 26 + r3() * 12, d = 22 + r3() * 4, h = 15 + r3() * 20, x = -571 - w / 2 - f * (w + 9), zz = z + r3() * 4;
        if (EDIF.some(e => !e.lejos && !e.y0 && Math.abs(e.x - x) < (e.w + w) / 2 + 2 && Math.abs(e.z - zz) < (e.d + d) / 2 + 2) || libre(x, zz, w, d, 9) !== null) continue; edificio(x, zz, w, d, h, { az: r3, sin: 1, calle: [true, true, true, true] }); } }
    /* horizonte: torres lejanas alrededor (y la otra orilla de la bahía) */
    for (let k = 0; k < 250; k++) { const a = rnd() * TAU, r = 560 + rnd() * 560, x = -280 + Math.cos(a) * r * 1.15, z = -110 + Math.sin(a) * r; if (x > -990 && x < 262 && z > -760 && z < 420) continue; if (z > 150) continue;   /* nada sobre el agua: la bahía queda abierta hasta el horizonte */
      const w = 26 + rnd() * 50, h = 70 + Math.pow(rnd(), 1.6) * 330; edificio(x, z, w, 26 + rnd() * 50, h, { tipo: 1, lejos: 1 }); if (rnd() < .5) halo(x, h + 2, z, 7, [1, .15, .15], 1 + rnd() * 5); }
    const TERM = edificio(0, 2, 30, 86, EST_Y - 1.7, { neon: NV[0], den: .7 });
    /* dos edificios que se atraviesan: el club (cáscara hueca con dos puertas sobre la avenida) y el megabloque (dos pastillas de viviendas, un patio entre ellas y dos cuerpos-puente con locales) */
    { const g = 2, q = CLUB, o = { neon: NV[1], den: .5, sin: 1 }, cx = (q.x0 + q.x1) / 2, w = q.x1 - q.x0, an = 13, alto = 13.4, a = -360 - an / 2 - q.z0 - g, b = q.z1 - g - (-360 + an / 2);
      edificio(cx, q.z0 + g / 2, w, g, q.h, o); edificio(cx, q.z1 - g / 2, w, g, q.h, o); edificio(cx, (q.z0 + q.z1) / 2, w, q.z1 - q.z0, 1.5, { y0: q.h - 1.5, tipo: 1, neon: NV[1], den: .01, sin: 1 });
      [q.x0 + g / 2, q.x1 - g / 2].forEach(x => { edificio(x, q.z0 + g + a / 2, g, a, q.h, o); edificio(x, q.z1 - g - b / 2, g, b, q.h, o); edificio(x, -360, g, an, q.h - alto, { y0: alto, tipo: 1, neon: NV[1], den: .5, sin: 1 }); });
      const p = BLOQ, o2 = { neon: NV[0], den: .62, sin: 1 }; edificio((p.x0 + PAT.x0) / 2, (p.z0 + p.z1) / 2, PAT.x0 - p.x0, p.z1 - p.z0, p.h, o2); edificio((p.x1 + PAT.x1) / 2, (p.z0 + p.z1) / 2, p.x1 - PAT.x1, p.z1 - p.z0, p.h, o2);
      edificio(-560, (p.z0 + PAT.z0) / 2, PAT.x1 - PAT.x0, PAT.z0 - p.z0, p.h - PAT.te, { y0: PAT.te, tipo: 1, neon: NV[0], den: .62, sin: 1 }); edificio(-560, (p.z1 + PAT.z1) / 2, PAT.x1 - PAT.x0, p.z1 - PAT.z1, p.h - 14 - PAT.te, { y0: PAT.te, tipo: 1, neon: NV[2], den: .62, sin: 1 }); }
    const FS_EDI = `varying vec3 vP; varying vec3 vNo; varying vec3 vSz; varying vec4 vDa; varying vec3 vNe;
void main(){ vec3 c; float sd=floor(vDa.x+.5);
  if(vNo.y>.5){ vec2 r=(vP.xz+.5)*vSz.xz; float e=min(min(r.x,vSz.x-r.x),min(r.y,vSz.z-r.y));
#ifdef CIL
    e=(.5-length(vP.xz))*vSz.x;
#endif
    c=vec3(.022,.02,.045)+vNe*smoothstep(1.2,.3,e)*.5; c+=vec3(.06,.06,.1)*step(.93,h21(floor(r/3.)+sd)); }
  else if(vNo.y<-.5){ c=vec3(.01); }
  else { float v=vP.y*vSz.y;
#ifdef CIL
    float an=3.1416*vSz.x; float u=(atan(vP.z,vP.x)/6.2832+.5)*an; float s2=sd*17.;
#else
    bool lx=abs(vNo.x)>.5; float an=lx?vSz.z:vSz.x; float u=(lx?vP.z:vP.x)*an+an*.5; float s2=sd*17.+floor(dot(vNo,vec3(1.,0.,2.))+3.5);
#endif
    float mt=floor(h11(sd*5.7+1.3)*5.);
    vec2 cs=mix(vec2(1.5,3.1),vec2(2.9,3.7),h11(sd*3.1)); vec2 q=vec2(u,v)/cs; vec2 id=floor(q), f=fract(q);
    float fila=h11(id.y*.731+s2), r=h21(id+s2), lit=step(1.-vDa.z*(.2+.8*fila),r), t=h21(id*1.7+s2), e3=fract(vDa.y*.53);
    vec3 wc=t<.55?vec3(1.,.80,.50):(t<.82?vec3(.52,.86,1.):vec3(1.,.42,.80)); wc*=.4+.6*h21(id+3.3);
    float win=smoothstep(.06,.14,f.x)*smoothstep(.94,.86,f.x)*smoothstep(.14,.24,f.y)*smoothstep(.84,.72,f.y); win*=(1.-.55*smoothstep(.05,.02,abs(f.x-.5))*step(.5,h21(id+9.)))*(1.15-.5*f.y)*(1.-.6*step(f.y,.3+.4*h21(id+5.))*step(.7,h21(id+1.)));
    float dt=clamp(1.7-max(fwidth(q.x),fwidth(q.y))*2.4,0.,1.);
    if(e3>.68){ lit=step(.42,h11(id.y*1.31+s2)); win=smoothstep(.14,.24,f.y)*smoothstep(.84,.72,f.y)*(1.-.6*smoothstep(.07,.02,abs(f.x-.5)-.4)); wc=mix(vec3(1.,.82,.55),vec3(.5,.85,1.),step(.5,h11(sd*7.)))*(.35+.65*h21(vec2(floor(q.x/3.),id.y)+s2));
      /* v50.7 · muro cortina con detalle (antes, rectángulos lisos): paños con montantes, persianas de lamas y brillo distinto en cada paño; solo se nota de cerca */
      { float px=f.x*3., pn=floor(px), pf=fract(px), pv=.5+.5*h21(vec2(pn+id.x*3.1,id.y*1.3+s2)), lam=.6+.4*smoothstep(.15,.5,abs(fract(f.y*7.+pv*3.)-.5)*2.); win*=mix(1.,lam*(.7+.5*f.y),dt)*(1.-.85*dt*smoothstep(.07,.0,min(pf,1.-pf))); wc*=mix(1.,.55+.7*pv,dt); } }
    if(e3<=.68){ float pv=h21(id*1.9+s2+5.); win*=1.-dt*.8*(smoothstep(.05,.0,abs(f.x-.5)-.02)*step(.4,pv)+smoothstep(.05,.0,abs(f.y-.66)-.012)*step(.55,fract(pv*7.1))); wc*=mix(1.,.6+.6*f.y+.25*h21(id+1.7),dt); win*=mix(1.,.8+.2*smoothstep(.2,.5,abs(fract(f.y*5.+pv*3.)-.5)*2.),dt*step(.5,fract(pv*3.7))); }   /* v50.7 · ventanas de cerca: montante, travesaño, degradado y cortinas (antes, rectángulos lisos) */
    float det=clamp(1.7-max(fwidth(q.x),fwidth(q.y))*2.4,0.,1.);
    /* v50.6 · ventanas vivas: las de cerca (< 90 m) se encienden y apagan cada pocos segundos; en algunas hay una silueta de persona que se mueve tras el cristal; y plantas nobles (cristalera corrida cálida, balcón con barandilla y macetas) en el 45 % de las torres, cada 50-80 m de altura */
    float vk=h21(id*3.1+s2+11.), cerc=smoothstep(90.,30.,vD), tgl=step(.5,h11(floor(uT*.2+vk*40.)+vk*91.));
    lit=mix(lit,tgl,step(.78,vk)*step(.12,cerc));
    { float hs=step(.8,h21(id+7.)), fx0=.5+.2*sin(uT*.35+vk*6.), sil=max(smoothstep(.11,.07,length((f-vec2(fx0,.55))*vec2(1.,1.15))),smoothstep(.22,.15,length((f-vec2(fx0,.28))*vec2(1.,2.2))))*hs*step(.3,lit)*smoothstep(55.,25.,vD); win*=1.-.88*sil; }
    float nobB=step(.55,h11(sd*13.7)), perN=3.6*floor(14.+6.*h11(sd*2.3)), vvN=mod(v+h11(sd*8.1)*perN,perN), inN=nobB*step(vvN,4.2)*step(18.,v)*step(v,vSz.y-9.);
    if(inN>.5){ lit=1.; win=smoothstep(.9,1.4,vvN)*smoothstep(4.2,3.7,vvN)*(1.-.5*smoothstep(.05,.0,abs(fract(u/3.)-.5)-.49)); wc=mix(vec3(1.,.7,.4),vec3(1.,.9,.7),h21(vec2(floor(u/3.),sd)))*(.8+.3*sin(uT*.7+floor(u/3.)*2.)); }
    float fres=pow(1.-abs(dot(normalize(vW-cameraW()),normalize(vNw))),3.);
    vec3 nW=normalize(vNw); float kd=.5+.5*max(dot(nW,vec3(-.52,.25,.52)),0.)+.35*max(dot(nW,vec3(.74,.1,-.62)),0.);
    vec3 bas=vec3(.014,.015,.034); float estr=0.;
    if(mt>3.5){ bas=vec3(.085,.042,.050); estr=(smoothstep(.10,.06,f.y)+smoothstep(.05,.02,abs(fract(q.x*3.)-.5)-.44)*.5)*(1.-win); win*=1.-.5*smoothstep(.03,.0,abs(f.x-.5))-.5*smoothstep(.03,.0,abs(f.y-.5)); }
    else if(mt>2.5){ bas=vec3(.016,.060,.080); win=smoothstep(.02,.05,f.x)*smoothstep(.98,.95,f.x)*smoothstep(.04,.08,f.y)*smoothstep(.97,.93,f.y); win*=1.-.85*dt*clamp(smoothstep(.035,.0,abs(f.x-.5)-.012)+smoothstep(.03,.0,abs(f.y-.52)-.01),0.,1.); win*=mix(1.,.8+.2*smoothstep(.2,.5,abs(fract(f.y*6.+h21(id+2.))-.5)*2.),dt*step(.45,h21(id+3.))); wc*=mix(1.,.6+.55*h21(id+floor(f.x*2.)*3.7)+.2*f.y,dt); bas+=vec3(.05,.10,.16)*(.3+.7*fres)*win*(.4+.6*smoothstep(0.,vSz.y,v)); estr=.4*(1.-win); lit*=.8; }
    else if(mt>1.5){ bas=vec3(.115,.062,.030); estr=smoothstep(.30,.24,f.y)*(.8+1.6*fres)+.3*smoothstep(.06,.03,f.x); }
    else if(mt>.5){ bas=vec3(.085,.082,.115); estr=smoothstep(.13,.08,f.x)+smoothstep(.87,.92,f.x)+.6*smoothstep(.12,.07,f.y); estr*=.55; }
    c=bas*kd*(1.+estr*det)+vec3(.10,.035,.16)*fres+mix(vec3(1.,.8,.7)*vDa.z*.24,wc*lit*win,det);
    float e=min(u,an-u), fl=
#ifdef CIL
    0.; e=9.; fl=
#endif
    .86+.14*sin(uT*(2.+3.*h11(sd))+sd*40.);
    float trim=smoothstep(.6,.12,e)*step(.35,fract(vDa.y*.37)), corona=smoothstep(vSz.y-1.5,vSz.y-.5,v);
    float per=3.6*floor(10.+9.*h11(sd)), banda=step(.45,fract(vDa.y*.71))*smoothstep(.34,.12,abs(fract(v/per)-.5)*per);
    float aleta=(e3>.5&&e3<.68)?smoothstep(.13,.04,abs(f.x-.5))*step(.72,h11(id.x*.77+s2))*smoothstep(8.,12.,v):0.; c+=vNe*(trim*.95+corona*1.1+banda*.75+aleta*.6)*fl; if(vDa.w>1.5) c*=1.35;
    if(inN>.5){ float cl2=u/1.7, cf=fract(cl2), ci=floor(cl2), pl=step(.5,h21(vec2(ci,sd+3.)))*smoothstep(.5,.28,length(vec2(cf-.5,(vvN-1.15)*.75))), rl=step(.9,vvN)*step(vvN,1.75)*(smoothstep(.07,.02,abs(vvN-1.7))+.5*smoothstep(.06,.02,abs(fract(u*2.)-.5)-.43));
      c=mix(c,bas*kd*1.3+vec3(.02),step(vvN,.85)); c+=vNe*smoothstep(.07,.0,abs(vvN-.9))*1.3*fl; c=mix(c,vec3(.08,.34,.14)*(.5+.5*h21(vec2(ci,sd)))*(.6+.6*kd),pl*step(.9,vvN)); c=mix(c,vec3(.3,.33,.42),rl*.7); }
    if(vDa.w>.5&&vDa.w<.9&&v<6.7){ float zo=smoothstep(6.7,6.5,v); vec3 zc=bas*kd*.8+vec3(.012,.012,.02)+vNe*.5*smoothstep(.12,.03,abs(v-6.45)); c=mix(c,zc,zo); }
    if(vDa.w<.5){ float ti=floor(u/5.), tf=fract(u/5.), t0=smoothstep(7.,5.6,v)*smoothstep(.3,1.,v); vec3 tc=.5+.5*cos(6.283*(h11(ti+s2)+vec3(0.,.33,.67)));
      float mar=smoothstep(.04,.08,tf)*smoothstep(.96,.92,tf), cri=smoothstep(.1,.14,tf)*smoothstep(.9,.86,tf)*smoothstep(1.,1.3,v)*smoothstep(5.4,5.1,v), mon=1.-.6*smoothstep(.03,.0,abs(fract(tf*3.)-.5)-.47);
      vec3 esc=mix(tc,vec3(1.,.92,.8),.45)*(.28+.3*smoothstep(5.,1.,v))*mon*(.75+.25*sin(uT*3.*h11(ti*7.+sd)+ti)); { vec2 pq=vec2(tf*11.,v*2.1), pi=floor(pq), pf=fract(pq); float dn=step(1.35,v)*step(v,4.75), it=step(.38,h11(pi.x*1.7+pi.y*9.1+ti*3.+s2))*smoothstep(.34,.2,length((pf-vec2(.5,.42))*vec2(1.,.8)))*dn; vec3 ic=.5+.5*cos(6.283*(h11(pi.x+pi.y*5.+ti)+vec3(0.,.33,.67))); esc=esc*1.35+ic*it*.85+vec3(.8,.9,1.)*smoothstep(.07,.0,abs(pf.y-.06))*.3*dn; } c=mix(c,vec3(.02,.02,.04),t0); c+=t0*mar*mix(tc*.9,esc,cri); float hr=h11(ti*3.+s2); if(hr>.3&&v>6.5&&v<8.5){ float wi=floor(hr*40.); wi=mod(wi,12.); vec2 o=vec2(mod(wi,4.)*.25,1.-(1280.+floor(wi/4.)*256.)/2048.); float tu=(vNo.x>.5||vNo.z<-.5)?1.-tf:tf; c+=texture2D(uHoja,o+vec2(clamp(tu,0.02,.98),(v-6.5)/2.)*vec2(.25,.125)).rgb*1.2; } } }
  c=niebla(c,vD,vW.y); if(uEsp<0.) c*=.5; gl_FragColor=vec4(c,1.); }`;
    /* (en FS_EDI) los escaparates de la planta baja llevan género: baldas iluminadas y artículos de colores */
    const VS_EDI = `attribute vec4 aD; attribute vec3 aN; varying vec3 vP; varying vec3 vNo; varying vec3 vSz; varying vec4 vDa; varying vec3 vNe; varying vec3 vNw;
void main(){ vP=position+vec3(0.,.5,0.); vNo=normal; vSz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vDa=aD; vNe=aN; vNw=normalW(normal); gl_Position=coloca(vec4(position+vec3(0.,.5,0.),1.)); }`;
    const uCam = { value: V3(0, 0, 0) }, FS_CAM = 'uniform vec3 uCam; uniform sampler2D uHoja; varying vec3 vNw; vec3 cameraW(){ return uCam; }\n';
    /* los edificios con calle cerca de la vía llevan sus comercios aparte (bloque «comercios»): su planta baja se pinta como zócalo liso */
    EDIF.forEach(e => { if (e.calle && !e.y0 && !e.lejos && !e.sin && e.w > 12 && e.d > 12 && R.cerca(e.x, e.z)[0] < 100) e.tda = 1; });
    [0, 1].forEach(cil => { const L = EDIF.filter(e => !!e.cil === !!cil), n = L.length; if (!n) return; const g = cil ? new T.CylinderGeometry(.5, .5, 1, 12) : B(1, 1, 1), aD = new Float32Array(n * 4), aN = new Float32Array(n * 3), pre = cil ? '#define CIL\n' : '';
      const uE = { uCam, uHoja: { value: HJ.tex } }, I = inst(g, sombra(VS_EDI, pre + FS_CAM + FS_EDI, { u: uE }), n), I2 = inst(g, sombra(VS_EDI, pre + FS_CAM + FS_EDI, { u: uE, esp: -1, lado: T.BackSide }), n);
      L.forEach((e, k) => { pone(I, k, e.x, e.y0, e.z, 0, e.w, e.h, e.d); aD.set([e.sem, e.est, e.den, e.lejos ? 2 : e.tda ? .75 : e.tipo], k * 4); aN.set(e.neon, k * 3); });
      g.setAttribute('aD', new T.InstancedBufferAttribute(aD, 4)); g.setAttribute('aN', new T.InstancedBufferAttribute(aN, 3)); I2.instanceMatrix = I.instanceMatrix; I2.renderOrder = -6; if (cil) I2.visible = false; });
    const SUELO = EDIF.filter(e => !e.y0 && !e.lejos), edifEn = (x, z) => { for (let k = 0; k < SUELO.length; k++) { const e = SUELO[k]; if (Math.abs(x - e.x) < e.w / 2 && Math.abs(z - e.z) < e.d / 2) return e; } return null; };

    /* ---------- suelo mojado: deja ver el reflejo (la ciudad pintada boca abajo) y lleva calles, bordillos de neón, charcos y la bahía ---------- */
    { const m = new T.Mesh(new T.PlaneGeometry(3600, 3600).rotateX(-Math.PI / 2), sombra(`void main(){ gl_Position=coloca(vec4(position,1.)); }`, `uniform vec3 uCam;
void main(){ vec2 p=vW.xz; float costa=174.-3.*sin(p.x*.021); costa=mix(costa,240.,smoothstep(-226.,-240.,p.x)); float agua=smoothstep(-3.,3.,p.y-costa)*smoothstep(-3.,3.,length(p-vec2(-65.,150.))-118.);
  vec2 g=vec2(mod(p.x+560.+28.,56.)-28.,mod(p.y+360.+30.,60.)-30.); float dx=abs(g.x)/7.5, dz=abs(g.y)/8., d=min(dx,dz);
  float dentro=step(-960.,p.x)*step(p.x,232.)*step(-728.,p.y)*(1.-agua); float calle=(1.-smoothstep(.96,1.04,d))*dentro;
  vec2 bid=floor(vec2(p.x+560.+28.,p.y+360.+30.)/vec2(56.,60.)); vec3 nb=.5+.5*cos(6.283*(h21(bid)+vec3(0.,.33,.67)));
  float al=dx<dz?p.y:p.x, raya=step(.5,fract(al/9.))*smoothstep(.035,.012,d)*step(max(dx,dz),1.3)+smoothstep(.05,.02,abs(d-.55))*.35;
  float ch=vn(p*.11)*vn(p*.31+9.); float charco=smoothstep(.2,.42,ch);
  vec3 asf=vec3(.016,.017,.03)+vec3(.05,.2,.26)*raya; asf+=nb*exp(-(1.-d)*7.)*.22;
  float bor=smoothstep(.08,.0,abs(d-1.)); vec3 acera=vec3(.03,.028,.05)+vec3(.02)*step(.94,fract(p.x/2.5))+vec3(.02)*step(.94,fract(p.y/2.5));
  vec3 c=mix(acera,asf,calle)+nb*bor*.7*dentro; float alfa=mix(.93,mix(.74,.5,charco),calle);
  c=mix(c,vec3(.03,.026,.05),(1.-dentro)*(1.-agua)); alfa=mix(alfa,.96,(1.-dentro)*(1.-agua));
  float chis=pow(vn(p*.35+vec2(uT*.5,0.))*vn(p*.09-vec2(0.,uT*.13)),3.); vec3 ag=vec3(.006,.022,.045)+vec3(.25,.5,.7)*chis*.5; c=mix(c,ag,agua); alfa=mix(alfa,.52,agua);
  float ras=pow(1.-abs(normalize(vW-uCam).y),5.); c+=uNc*ras*mix(.35,.9,agua)*mix(.4,1.,max(calle*charco,agua)); c=niebla(c,vD,0.); alfa=mix(alfa,1.,nbF(vD)*.9); gl_FragColor=vec4(c,alfa); }`, { trans: true, u: { uCam } })); m.renderOrder = -4; m.frustumCulled = false; CIU.add(m); }

    /* ---------- rótulos: banderolas hacia la calle, carteles en las fachadas y logos en las azoteas. Suman luz; se reflejan en el suelo ---------- */
    const ROT = [];   /* [x, y, z, giro, ancho, alto, rect, fase, brillo] */
    const rotulo = (x, y, z, ry, w, h, rc, bri) => ROT.push([x, y, z, ry, w, h, rc, rnd() * 100, bri || 1]);
    { const va = V3(0, 0, 0); for (let s = R.sK('pica') + 30; s < R.sK('giro') + 40; s += 7.5) { const lado = rnd() < .5 ? -1 : 1; if (rnd() < .22) continue; R.en(s, 0, 0, va); if (enCasa(va.x, va.z, 16)) continue; const mer = s > R.sK('plazaFin');
        for (let Ld = 7.4; Ld < 15; Ld += .8) { R.en(s, lado * Ld, 0, va); const e = edifEn(va.x, va.z); if (!e) continue; const dy = mer ? 3.6 + rnd() * 5 : -3 + rnd() * 9.5, alto = mer ? 3.6 : 5.2, an = alto / 2; if (e.h < va.y + dy + alto / 2 + 1) break;
          R.en(s, lado * (Ld - .9 - an / 2), dy, va); rotulo(va.x, va.y, va.z, R.rumbo(s), an, alto, HJ.RC.v[Math.floor(rnd() * 16)], 1.15); halo(va.x, va.y, va.z, alto * 1.5, NV[Math.floor(rnd() * 5)], 0); break; } }
      SUELO.forEach(e => { if (e.sin) return; const c = R.cerca(e.x, e.z); if (c[0] > 85 || e === TERM) { if (e.h > 50 && rnd() < .16) { const t = 9 + rnd() * 9; rotulo(e.x, e.h + t * .55, e.z, rnd() * TAU, t, t, HJ.RC.q[Math.floor(rnd() * 8)], .9); } return; }
        /* la cara que da a la vía */ let mejor = null, bd = 1e9; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(n => { const fx = e.x + n[0] * (e.w / 2 + .4), fz = e.z + n[1] * (e.d / 2 + .4), q = R.cerca(fx, fz); if (q[0] < bd) { bd = q[0]; mejor = [n, fx, fz, q[1]]; } });
        if (!mejor || rnd() < .25) return; const n = mejor[0], an = n[0] ? e.d : e.w, w = Math.min(an - 3, 10 + rnd() * 12), h = w / 2, y = cl(mejor[3] + 8 + rnd() * 26, h / 2 + 9, e.h - h / 2 - 2); if (w < 6 || e.h < h + 14) return;
        rotulo(mejor[1], y, mejor[2], Math.atan2(n[0], n[1]), w, h, HJ.RC.h[Math.floor(rnd() * 12)], 1); });
    }
    /* ---------- comercios: cada bajo de la calle es una tienda distinta, con su rótulo, su escaparate y su estilo según el oficio.
       Dos hojas pintadas aquí: rótulos (32 de 1024 × 128) y escaparates (32 de 512 × 256). Los nombres son los de la ciudad de CYBERTRIP ---------- */
    const TIENDAS = [['CHROME & SINEW', 'cli', 0, 1], ['NEON NOODLE', 'fid', 3, 6], ['BLACK ICE SOFTWARES', 'soft', 0, 7], ['ACID RAIN APPAREL', 'ropa', 4, 2], ['KINETIC & PLASMA', 'arma', 2, 0], ['LIQUID VOLTAGE', 'bar', 5, 1], ['HOLO-DREAM ARCADE', 'arcade', 1, 0],
      ['NEUROLINK EXCHANGE', 'chip', 2, 0], ['BYTE-SIZED RAMEN', 'fid', 6, 5], ['CIRCUIT BREAKER PAWN', 'emp', 3, 4], ['STATIC & INK', 'tatu', 1, 2], ['AEGIS TACTICAL', 'arma', 4, 7], ['KURO-COFFEE & STIM', 'cafe', 3, 7], ['SECOND SKIN BIOTECH', 'cli', 1, 5],
      ['DATA HAVEN', 'soft', 4, 0], ['OXY-BAR OASIS', 'oxi', 0, 4], ['SCRAP & SOLDER', 'taller', 3, 6], ['SYNTH-MEAT & BUNS', 'fid', 6, 3], ['MEMORY LANE VR', 'vr', 2, 1], ['GHOST IN THE LIMB', 'cli', 4, 0], ['CAPSULE REST', 'cap', 5, 2],
      ['ZERO-TRACE GEAR', 'arma', 7, 1], ['HYDRO-GROW GREENS', 'verde', 4, 2], ['ANALOG GHOSTS', 'emp', 5, 1], ['LAZARUS PET CLINIC', 'vet', 0, 3], ['APEX CYBERNETICS', 'cli', 7, 0], ['DECK & RIG', 'vr', 1, 4], ['LEAD & LASER', 'arma', 6, 3],
      ['SUB-ZERO CRYO', 'crio', 0, 7], ['PULSE & WIRE', 'cli', 6, 0], ['ONRIDE FM', 'radio', 1, 5], ['MSGAME ARCADE', 'arcade', 3, 1]];
    const HT = (() => { const Z = 2048, RS = [], RE = [], rc = (X, Y, w, h) => [X / Z, 1 - (Y + h) / Z, w / Z, h / Z], rt = semilla(9091), TIPOS = ['900 86px "Russo", sans-serif', '400 80px "Audiowide", sans-serif', 'italic 900 84px "Russo", sans-serif', '700 76px "Courier New", monospace', '400 70px "Audiowide", sans-serif',
        /* v50.6 · más tipografías (pincel, estarcido, serif de tienda vieja, LED de consola); con fuentes de sistema y respaldo genérico */ 'italic 400 80px "Brush Script MT", "Segoe Script", "Apple Chancery", cursive', 'bold 84px Impact, "Haettenschweiler", "Arial Narrow Bold", fantasy', '400 78px Georgia, "Times New Roman", serif', 'bold 72px "Lucida Console", "DejaVu Sans Mono", monospace'];
      const rotulos = lienzo(T, Z, Z, x => { x.fillStyle = '#000'; x.fillRect(0, 0, Z, Z); x.textBaseline = 'middle';
        TIENDAS.forEach((t, k) => { const X = (k % 2) * 1024, Y = Math.floor(k / 2) * 128, c1 = NEON[t[2]], c2 = NEON[t[3]], est = k % 5, nom = t[0]; x.save(); x.beginPath(); x.rect(X, Y, 1024, 128); x.clip(); x.translate(X, Y);
          const luz = (c, b) => { x.shadowColor = c; x.shadowBlur = b; x.strokeStyle = c; x.fillStyle = c; };
          /* panel */
          if (est === 1) { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.globalAlpha = .92; x.fillRect(8, 10, 1008, 108); x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 1024; i += 126) x.fillRect(i + 6, 10, 3, 108); }
          else { x.fillStyle = est === 2 ? '#15161f' : est === 3 ? '#0c0a14' : '#0a0b16'; x.fillRect(6, 8, 1012, 112); if (est === 2) { x.fillStyle = '#23252f'; for (let i = 0; i < 8; i++) x.fillRect(6, 8 + i * 14, 1012, 1); } }
          if (est === 0 || est === 4) { luz(c2, 18); x.lineWidth = 6; x.strokeRect(14, 16, 996, 96); x.shadowBlur = 0; }
          if (est === 3) { for (let i = 0; i < 40; i++) { luz(i % 2 ? c1 : '#fff3c4', 10); x.beginPath(); x.arc(24 + i * 25, 19, 5, 0, TAU); x.fill(); x.beginPath(); x.arc(24 + i * 25, 109, 5, 0, TAU); x.fill(); } x.shadowBlur = 0; }
          /* texto, con su icono delante */
          x.font = TIPOS[(k * 7 + 3) % TIPOS.length]; let w = x.measureText(nom).width; const hueco = est === 2 || est === 0 ? 800 : 900, k2 = Math.min(1, hueco / w); const ic = est === 2 || est === 0;
          x.save(); x.translate(512 + (ic ? 50 : 0), est === 3 ? 66 : 66); x.scale(k2, 1); x.textAlign = 'center';
          if (est === 1) { x.fillStyle = '#0a0612'; x.fillText(nom, 0, 0); }
          else if (est === 2) { x.fillStyle = '#f2f4ff'; x.fillText(nom, 0, -6); }
          else { luz(c1, 30); x.fillText(nom, 0, 0); x.shadowBlur = 0; x.globalAlpha = .6; x.fillStyle = '#ffffff'; x.fillText(nom, 0, 0); x.globalAlpha = 1; }
          x.restore();
          if (est === 2) { luz(c1, 14); x.fillRect(512 + 50 - w * k2 / 2, 104, w * k2, 5); x.shadowBlur = 0; }
          if (ic) { luz(c2, 22); x.lineWidth = 7; icono(x, (k * 3 + 1) % 10, 512 + 50 - w * k2 / 2 - 62, 64, 40); x.shadowBlur = 0; }
          x.restore(); RS.push(rc(X, Y, 1024, 128)); });
      }, tira); rotulos.generateMipmaps = true; rotulos.minFilter = T.LinearMipmapLinearFilter;
      const escap = lienzo(T, Z, Z, x => { x.fillStyle = '#000'; x.fillRect(0, 0, Z, Z); x.lineCap = 'round'; x.lineJoin = 'round';
        const luz = (c, b) => { x.shadowColor = c; x.shadowBlur = b; x.strokeStyle = c; x.fillStyle = c; }, sin = () => { x.shadowBlur = 0; x.globalAlpha = 1; };
        const RR = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.quadraticCurveTo(a + w, b, a + w, b + r); x.lineTo(a + w, b + h - r); x.quadraticCurveTo(a + w, b + h, a + w - r, b + h); x.lineTo(a + r, b + h); x.quadraticCurveTo(a, b + h, a, b + h - r); x.lineTo(a, b + r); x.quadraticCurveTo(a, b, a + r, b); x.closePath(); };
        const balda = (y, c, a, b) => { x.fillStyle = '#1b1c28'; x.fillRect(a, y, b - a, 5); luz(c, 10); x.globalAlpha = .8; x.fillRect(a, y + 5, b - a, 2); sin(); };
        const ped = (cx, w, h) => { x.fillStyle = '#1a1b29'; x.fillRect(cx - w / 2, 232 - h, w, h); x.fillStyle = '#2a2c40'; x.fillRect(cx - w / 2 - 3, 232 - h - 4, w + 6, 5); };
        const brazo = (cx, by, e, c, ang) => { x.strokeStyle = '#aeb6cc'; x.lineWidth = 9 * e; const a1 = -1.25 + ang, x1 = cx + Math.cos(a1) * 40 * e, y1 = by + Math.sin(a1) * 40 * e, a2 = a1 - .9, x2 = x1 + Math.cos(a2) * 34 * e, y2 = y1 + Math.sin(a2) * 34 * e; x.beginPath(); x.moveTo(cx, by); x.lineTo(x1, y1); x.lineTo(x2, y2); x.stroke();
          x.lineWidth = 3 * e; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 + Math.cos(a2 + i * .45) * 15 * e, y2 + Math.sin(a2 + i * .45) * 15 * e); x.stroke(); } luz(c, 8); [[cx, by], [x1, y1], [x2, y2]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], 5.5 * e, 0, TAU); x.fill(); }); sin(); };
        const maniqui = (cx, by, e, c, abrigo) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, by - 98 * e, 11 * e, 14 * e, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(cx - 24 * e, by - 78 * e); x.lineTo(cx + 24 * e, by - 78 * e); x.lineTo(cx + (abrigo ? 30 : 17) * e, by - (abrigo ? 8 : 20) * e); x.lineTo(cx - (abrigo ? 30 : 17) * e, by - (abrigo ? 8 : 20) * e); x.closePath(); x.fill(); x.fillStyle = '#2a2c40'; x.fillRect(cx - 2, by - 20 * e, 4, 20 * e); x.fillRect(cx - 12 * e, by - 3, 24 * e, 3); };
        const botella = (cx, by, h, c) => { x.fillStyle = c; x.globalAlpha = .9; RR(cx - 6, by - h * .68, 12, h * .68, 3); x.fill(); x.fillRect(cx - 2.5, by - h, 5, h * .36); x.globalAlpha = .5; x.fillStyle = '#fff'; x.fillRect(cx - 4, by - h * .6, 2, h * .45); sin(); };
        const cuenco = (cx, by, e, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(cx - 24 * e, by - 18 * e); x.lineTo(cx + 24 * e, by - 18 * e); x.quadraticCurveTo(cx + 20 * e, by, cx + 9 * e, by); x.lineTo(cx - 9 * e, by); x.quadraticCurveTo(cx - 20 * e, by, cx - 24 * e, by - 18 * e); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2.5; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(cx + i * 10 * e, by - 24 * e); x.bezierCurveTo(cx + i * 10 * e - 7, by - 36 * e, cx + i * 10 * e + 7, by - 44 * e, cx + i * 10 * e, by - 56 * e); x.stroke(); } };
        const pantalla = (a, b, w, h, c, lin) => { x.fillStyle = '#0d1018'; RR(a, b, w, h, 4); x.fill(); x.fillStyle = c; x.globalAlpha = .16; x.fillRect(a + 3, b + 3, w - 6, h - 6); x.globalAlpha = .95; if (lin) for (let y = b + 8; y < b + h - 6; y += 7) { const l = (w - 14) * (.25 + .75 * rt()); x.fillRect(a + 7 + (rt() < .3 ? 10 : 0), y, l, 2.5); } sin(); };
        const mostrador = (a, b, c) => { x.fillStyle = '#1c1d2b'; x.fillRect(a, 196, b - a, 36); x.fillStyle = '#2d3046'; x.fillRect(a - 4, 190, b - a + 8, 7); luz(c, 10); x.fillRect(a, 226, b - a, 3); sin(); };
        const P = {
          cli(c1, c2, v) { const m = v % 5; if (m === 1) { [70, 150, 235].forEach((cx, i) => { ped(cx, 46, 22); maniqui(cx, 208, 1.05, ['#e6b79a', '#9a6a52', '#d9e3ff'][i]); luz(c1, 6); x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx, 208 - 82); x.lineTo(cx, 208 - 22); x.stroke(); sin(); }); luz(c2, 16); x.lineWidth = 6; x.beginPath(); x.ellipse(315, 96, 26, 34, 0, 0, TAU); x.stroke(); sin(); }
            else if (m === 3) { x.fillStyle = '#2a2c40'; x.fillRect(24, 46, 330, 6); for (let i = 0; i < 7; i++) { const cx = 46 + i * 46; x.strokeStyle = '#555a70'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 52); x.lineTo(cx, 70); x.stroke(); if (i % 2) { x.strokeStyle = '#aeb6cc'; x.lineWidth = 10; x.beginPath(); x.moveTo(cx, 74); x.lineTo(cx + 4, 128); x.lineTo(cx - 2, 176); x.stroke(); luz(c1, 8); x.beginPath(); x.arc(cx + 4, 128, 6, 0, TAU); x.fill(); sin(); } else brazo(cx, 76, 1, c2, 2.7); } }
            else if (m === 4) { luz(c1, 12); x.lineWidth = 4; x.beginPath(); x.moveTo(20, 110); for (let i = 0; i < 12; i++) { const a = 20 + i * 29; x.lineTo(a + 8, 110); x.lineTo(a + 13, i % 3 === 1 ? 54 : 96); x.lineTo(a + 18, i % 3 === 1 ? 150 : 118); x.lineTo(a + 23, 110); } x.stroke(); sin(); mostrador(24, 350, c2); for (let i = 0; i < 4; i++) { x.strokeStyle = NEON[(i * 2 + 1) % 7]; x.lineWidth = 3; x.beginPath(); x.arc(64 + i * 84, 170, 14, 0, TAU); x.stroke(); x.beginPath(); x.arc(64 + i * 84, 170, 8, 0, TAU); x.stroke(); } }
            else { [78, 190, 302].forEach((cx, i) => { if (m === 2 && i !== 1) return; ped(cx, m === 2 ? 96 : 54, m === 2 ? 44 : 30); brazo(cx, m === 2 ? 186 : 200, m === 2 ? 1.9 : 1.15, i % 2 ? c2 : c1, i * .22 - .1); }); if (m === 2) { luz(c2, 8); x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(24, 60 + i * 26); x.lineTo(110 - i * 8, 60 + i * 26); x.stroke(); x.beginPath(); x.moveTo(356, 60 + i * 26); x.lineTo(270 + i * 8, 60 + i * 26); x.stroke(); } sin(); }
              luz(c1, 16); x.fillRect(330, 34, 10, 34); x.fillRect(318, 46, 34, 10); sin(); } },
          chip(c1, c2) { for (let f = 0; f < 3; f++) { balda(88 + f * 54, f % 2 ? c2 : c1, 24, 352); for (let i = 0; i < 6; i++) { const cx = 52 + i * 54, by = 86 + f * 54; x.fillStyle = '#12141f'; RR(cx - 17, by - 34, 34, 30, 4); x.fill(); x.strokeStyle = '#8f98b5'; x.lineWidth = 1.5; for (let q = -2; q <= 2; q++) { x.beginPath(); x.moveTo(cx + q * 6, by - 34); x.lineTo(cx + q * 6, by - 39); x.moveTo(cx + q * 6, by - 4); x.lineTo(cx + q * 6, by + 1); x.stroke(); } luz(NEON[(i + f * 2) % 6], 8); x.fillRect(cx - 8, by - 25, 16, 12); sin(); } }
            luz(c1, 14); x.lineWidth = 4; x.beginPath(); x.arc(190, 40, 0, 0, 0); x.moveTo(150, 34); x.bezierCurveTo(150, 8, 196, 8, 190, 30); x.bezierCurveTo(232, 6, 240, 46, 212, 50); x.stroke(); sin(); },
          fid(c1, c2, v) { const bur = v % 3 === 2; for (let i = 0; i < 6; i++) { const cx = 46 + i * 60, col = [NEON[3], NEON[6], NEON[1], NEON[5]][i % 4]; x.strokeStyle = '#3a3c52'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 16); x.lineTo(cx, 40); x.stroke(); luz(col, 16); x.beginPath(); x.ellipse(cx, 58, 17, 21, 0, 0, TAU); x.fill(); sin(); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(cx - 17, 50, 34, 2); x.fillRect(cx - 17, 64, 34, 2); }
            mostrador(24, 356, c1); [80, 190, 300].forEach((cx, i) => { if (bur) { x.fillStyle = '#e0a04a'; RR(cx - 26, 150, 52, 18, 9); x.fill(); x.fillStyle = '#6fd66a'; x.fillRect(cx - 28, 168, 56, 5); x.fillStyle = '#b0483a'; x.fillRect(cx - 26, 173, 52, 8); x.fillStyle = '#e0a04a'; RR(cx - 26, 181, 52, 10, 4); x.fill(); } else cuenco(cx, 190, 1.15, i % 2 ? '#f2f2f7' : c2); });
            x.fillStyle = '#2d3046'; [56, 135, 245, 324].forEach(cx => { x.fillRect(cx - 2, 206, 4, 26); x.fillRect(cx - 13, 202, 26, 5); }); },
          bar(c1, c2) { x.fillStyle = c1; x.globalAlpha = .13; x.fillRect(24, 34, 332, 116); sin(); for (let f = 0; f < 2; f++) { balda(88 + f * 58, f ? c2 : c1, 24, 356); for (let i = 0; i < 17; i++) botella(38 + i * 19.5, 87 + f * 58, 28 + rt() * 20, NEON[Math.floor(rt() * 7)]); }
            mostrador(24, 356, c2); x.fillStyle = '#2d3046'; [70, 150, 230, 310].forEach(cx => { x.fillRect(cx - 2, 204, 4, 28); x.beginPath(); x.ellipse(cx, 202, 15, 5, 0, 0, TAU); x.fill(); }); luz(c1, 14); x.lineWidth = 5; x.beginPath(); x.moveTo(330, 14); x.lineTo(316, 30); x.lineTo(332, 30); x.lineTo(318, 46); x.stroke(); sin(); },
          cafe(c1, c2) { luz(c1, 18); x.lineWidth = 7; x.beginPath(); x.moveTo(60, 84); x.lineTo(132, 84); x.quadraticCurveTo(132, 142, 96, 142); x.quadraticCurveTo(60, 142, 60, 84); x.stroke(); x.beginPath(); x.arc(140, 104, 15, -1.2, 1.3); x.stroke(); x.lineWidth = 4; [78, 96, 114].forEach(cx => { x.beginPath(); x.moveTo(cx, 70); x.bezierCurveTo(cx - 8, 58, cx + 8, 48, cx, 34); x.stroke(); }); sin();
            balda(100, c2, 190, 356); for (let i = 0; i < 7; i++) { x.fillStyle = ['#7a4a2a', '#c9a27a', '#3a2a22', '#e6d2b0'][i % 4]; RR(196 + i * 23, 66, 17, 32, 4); x.fill(); x.fillStyle = '#d8dce8'; x.fillRect(197 + i * 23, 63, 15, 5); } mostrador(24, 356, c1); x.fillStyle = '#b9c0d4'; RR(214, 138, 84, 54, 6); x.fill(); x.fillStyle = '#1a1b29'; x.fillRect(226, 160, 60, 24); luz(c2, 8); x.beginPath(); x.arc(238, 150, 4, 0, TAU); x.arc(256, 150, 4, 0, TAU); x.fill(); sin(); [60, 100, 140].forEach(cx => { x.fillStyle = '#f2f2f7'; RR(cx - 9, 174, 18, 16, 3); x.fill(); }); },
          verde(c1, c2) { for (let f = 0; f < 3; f++) { const by = 92 + f * 62; luz('#ff4dd8', 16); x.fillRect(24, by - 52, 332, 4); sin(); x.fillStyle = '#23263a'; x.fillRect(24, by, 332, 7); for (let i = 0; i < 9; i++) { const cx = 44 + i * 37; x.fillStyle = '#3a2f2a'; x.fillRect(cx - 9, by - 10, 18, 10); for (let h = 0; h < 5; h++) { x.fillStyle = ['#39ff9c', '#2ecf6b', '#8dff6a', '#1fa35a'][(i + h) % 4]; x.beginPath(); x.ellipse(cx + (h - 2) * 6, by - 18 - (h % 2) * 9 - rt() * 6, 5, 11, (h - 2) * .4, 0, TAU); x.fill(); } } } },
          soft(c1, c2, v) { if (v % 2) { for (let i = 0; i < 5; i++) { const a = 28 + i * 66; x.fillStyle = '#10121c'; RR(a, 30, 56, 196, 4); x.fill(); x.strokeStyle = '#2f3247'; x.lineWidth = 2; x.stroke(); for (let f = 0; f < 11; f++) { x.fillStyle = '#1b1e2c'; x.fillRect(a + 5, 38 + f * 17, 46, 12); for (let q = 0; q < 4; q++) { luz(rt() < .25 ? c2 : rt() < .6 ? c1 : '#39ff9c', 5); x.globalAlpha = rt() < .7 ? 1 : .2; x.fillRect(a + 9 + q * 7, 42 + f * 17, 4, 4); sin(); } } }
              luz(c1, 14); x.lineWidth = 5; RR(326, 20, 0, 0, 0); }
            else { [[24, 30, 110, 84], [142, 30, 96, 60], [246, 30, 110, 84], [24, 124, 80, 100], [112, 98, 126, 126], [246, 124, 110, 100]].forEach((q, i) => pantalla(q[0], q[1], q[2], q[3], i % 3 === 0 ? c1 : i % 3 === 1 ? '#39ff9c' : c2, 1)); luz('#ffffff', 14); x.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; x.beginPath(); x.moveTo(175, 161); x.lineTo(175 + Math.cos(a) * 34, 161 + Math.sin(a) * 34); x.stroke(); x.beginPath(); x.moveTo(175 + Math.cos(a) * 20, 161 + Math.sin(a) * 20); x.lineTo(175 + Math.cos(a + .45) * 29, 161 + Math.sin(a + .45) * 29); x.moveTo(175 + Math.cos(a) * 20, 161 + Math.sin(a) * 20); x.lineTo(175 + Math.cos(a - .45) * 29, 161 + Math.sin(a - .45) * 29); x.stroke(); } sin(); } },
          emp(c1, c2, v) { for (let f = 0; f < 3; f++) { const by = 92 + f * 68; balda(by, f % 2 ? c1 : c2, 24, 356); let cx = 32; let i = 0; while (cx < 330) { const t = (i + f + v) % 4; if (t === 0) { x.fillStyle = '#b8a98a'; RR(cx, by - 46, 52, 46, 6); x.fill(); x.fillStyle = '#10141c'; RR(cx + 5, by - 41, 34, 30, 8); x.fill(); luz(NEON[(i + f) % 6], 8); x.globalAlpha = .7; RR(cx + 8, by - 38, 28, 24, 7); x.fill(); sin(); x.fillStyle = '#3a3c52'; x.fillRect(cx + 43, by - 38, 5, 5); x.fillRect(cx + 43, by - 28, 5, 5); cx += 60; }
                else if (t === 1) { x.fillStyle = '#2b2d3f'; RR(cx, by - 26, 44, 26, 3); x.fill(); x.fillStyle = '#d8c8a8'; x.fillRect(cx + 5, by - 22, 34, 11); x.fillStyle = '#10141c'; x.beginPath(); x.arc(cx + 14, by - 9, 4, 0, TAU); x.arc(cx + 30, by - 9, 4, 0, TAU); x.fill(); cx += 50; }
                else if (t === 2) { x.fillStyle = '#5a5e78'; RR(cx, by - 24, 54, 22, 11); x.fill(); x.fillStyle = '#12141f'; x.fillRect(cx + 9, by - 16, 12, 4); x.fillRect(cx + 13, by - 20, 4, 12); luz(c1, 5); x.beginPath(); x.arc(cx + 38, by - 16, 3.5, 0, TAU); x.fill(); luz(c2, 5); x.beginPath(); x.arc(cx + 46, by - 11, 3.5, 0, TAU); x.fill(); sin(); cx += 62; }
                else { x.fillStyle = '#3d3125'; RR(cx, by - 38, 36, 38, 3); x.fill(); x.fillStyle = '#c9a27a'; x.beginPath(); x.arc(cx + 18, by - 20, 11, 0, TAU); x.fill(); x.fillStyle = '#12141f'; x.beginPath(); x.arc(cx + 18, by - 20, 4, 0, TAU); x.fill(); cx += 44; } i++; } } },
          taller(c1, c2) { x.fillStyle = '#191a27'; x.fillRect(24, 30, 332, 96); for (let i = 0; i < 10; i++) { x.strokeStyle = '#8f98b5'; x.lineWidth = 4; const cx = 44 + i * 33; x.beginPath(); x.moveTo(cx, 44); x.lineTo(cx, 44 + 30 + (i % 3) * 14); x.stroke(); if (i % 2) { x.beginPath(); x.arc(cx, 44, 7, .3, TAU - .3); x.stroke(); } else { x.fillStyle = '#c9553a'; x.fillRect(cx - 4, 74 + (i % 3) * 14, 8, 22); } }
            mostrador(24, 356, c1); const eng = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 20; i++) { const a = i * TAU / 20, q = i % 2 ? r : r * .8; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); x.fillStyle = '#0d0e16'; x.beginPath(); x.arc(cx, cy, r * .32, 0, TAU); x.fill(); }; eng(70, 168, 26, '#8f98b5'); eng(108, 150, 17, '#c9a27a');
            x.fillStyle = '#b9c0d4'; RR(206, 118, 74, 60, 12); x.fill(); x.fillStyle = '#12141f'; RR(216, 132, 54, 22, 6); x.fill(); luz(c2, 10); x.beginPath(); x.arc(230, 143, 6, 0, TAU); x.arc(256, 143, 6, 0, TAU); x.fill(); sin(); x.strokeStyle = '#b9c0d4'; x.lineWidth = 3; x.beginPath(); x.moveTo(243, 118); x.lineTo(243, 100); x.stroke(); luz('#ff4d4d', 8); x.beginPath(); x.arc(243, 98, 4, 0, TAU); x.fill(); sin(); x.fillStyle = '#8f98b5'; x.fillRect(222, 178, 42, 14);
            luz('#fff27a', 10); for (let i = 0; i < 9; i++) { const a = -2.6 + rt() * 2, l = 10 + rt() * 22; x.lineWidth = 2; x.beginPath(); x.moveTo(318, 186); x.lineTo(318 + Math.cos(a) * l, 186 + Math.sin(a) * l); x.stroke(); } sin(); },
          arma(c1, c2, v) { const m = v % 4; x.fillStyle = '#161722'; x.fillRect(24, 30, 332, 200); x.strokeStyle = '#23263a'; x.lineWidth = 1; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(24 + i * 30, 30); x.lineTo(24 + i * 30, 230); x.stroke(); }
            if (m === 1) { for (let i = 0; i < 3; i++) { const cx = 84 + i * 106; luz(i === 1 ? c2 : c1, 14); x.lineWidth = 5; x.beginPath(); x.moveTo(cx, 50); x.lineTo(cx + 40, 68); x.lineTo(cx + 36, 130); x.quadraticCurveTo(cx + 26, 164, cx, 180); x.quadraticCurveTo(cx - 26, 164, cx - 36, 130); x.lineTo(cx - 40, 68); x.closePath(); x.stroke(); x.globalAlpha = .14; x.fill(); sin(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.5; for (let q = 0; q < 3; q++) { x.beginPath(); x.moveTo(cx - 28 + q * 6, 84 + q * 22); x.lineTo(cx + 28 - q * 6, 84 + q * 22); x.stroke(); } } ped(190, 320, 26); }
            else if (m === 2) { luz(c1, 14); x.lineWidth = 5; x.beginPath(); x.moveTo(50, 110); x.quadraticCurveTo(110, 52, 170, 110); x.quadraticCurveTo(110, 168, 50, 110); x.stroke(); x.beginPath(); x.arc(110, 110, 18, 0, TAU); x.stroke(); luz(c2, 12); x.beginPath(); x.moveTo(58, 160); x.lineTo(162, 60); x.stroke(); sin(); [0, 1, 2].forEach(i => { x.fillStyle = ['#2d3046', '#3a2f2a', '#23263a'][i]; RR(206 + i * 14, 150 + i * 4, 120 - i * 28, 64 - i * 6, 6); x.fill(); x.fillStyle = '#b9c0d4'; x.fillRect(254, 144 + i * 4, 24, 5); }); for (let i = 0; i < 4; i++) { x.strokeStyle = '#8f98b5'; x.lineWidth = 2; x.beginPath(); x.moveTo(214 + i * 38, 120); x.lineTo(214 + i * 38, 46 + i * 9); x.stroke(); luz('#ff4d4d', 6); x.beginPath(); x.arc(214 + i * 38, 44 + i * 9, 3, 0, TAU); x.fill(); sin(); } }
            else { for (let f = 0; f < 3; f++) { const by = 70 + f * 50; x.fillStyle = '#2a2c40'; x.fillRect(40, by + 16, 8, 5); x.fillRect(250, by + 16, 8, 5); x.fillStyle = f % 2 ? '#3f4358' : '#555a70'; RR(44, by, 230 - f * 24, 15, 5); x.fill(); x.fillRect(44, by + 6, 34, 26 - f * 3); x.fillRect(118, by + 12, 12, 18); luz(m === 3 ? '#ff4d4d' : f % 2 ? c2 : c1, 10); for (let q = 0; q < 4; q++) x.fillRect(150 + q * 20, by + 4, 12, 6); sin(); }
              for (let i = 0; i < 3; i++) for (let q = 0; q < 2; q++) { x.fillStyle = q ? '#5c4a2c' : '#3d4a34'; RR(292, 60 + i * 56 + q * 24, 56, 20, 3); x.fill(); luz('#fff27a', 4); x.fillRect(298, 68 + i * 56 + q * 24, 14, 4); sin(); } if (m === 3) { luz('#ff4d4d', 10); x.lineWidth = 2; x.beginPath(); x.moveTo(24, 214); x.lineTo(356, 196); x.moveTo(24, 40); x.lineTo(356, 52); x.stroke(); sin(); } } },
          ropa(c1, c2) { x.strokeStyle = 'rgba(140,200,255,.22)'; x.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const a = 24 + rt() * 330, b = 30 + rt() * 170; x.beginPath(); x.moveTo(a, b); x.lineTo(a - 5, b + 18); x.stroke(); } [70, 160, 250].forEach((cx, i) => { ped(cx, 50, 14); maniqui(cx, 218, 1.45, ['#d8dce8', '#b9c0d4', '#e8d8e0'][i], 1); x.globalAlpha = .82; x.fillStyle = [c1, '#fff27a', c2][i]; x.beginPath(); x.moveTo(cx - 36, 104); x.lineTo(cx + 36, 104); x.lineTo(cx + 44, 206); x.lineTo(cx - 44, 206); x.closePath(); x.fill(); sin(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, 104); x.lineTo(cx, 206); x.stroke(); });
            luz(c2, 12); x.lineWidth = 5; x.beginPath(); x.arc(322, 92, 30, Math.PI, 0); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(322, 92); x.lineTo(322, 150); x.arc(314, 150, 8, 0, Math.PI); x.stroke(); sin(); },
          arcade(c1, c2, v) { [62, 148, 234, 320].forEach((cx, i) => { const c = [c1, c2, '#39ff9c', '#fff27a'][(i + v) % 4]; x.fillStyle = '#1d1f30'; x.beginPath(); x.moveTo(cx - 32, 228); x.lineTo(cx - 32, 70); x.lineTo(cx - 24, 52); x.lineTo(cx + 24, 52); x.lineTo(cx + 32, 70); x.lineTo(cx + 32, 228); x.closePath(); x.fill(); luz(c, 12); x.fillRect(cx - 26, 56, 52, 12); x.globalAlpha = .85; RR(cx - 24, 78, 48, 46, 5); x.fill(); sin(); x.fillStyle = '#0a0b12'; for (let q = 0; q < 5; q++) x.fillRect(cx - 18 + rt() * 30, 84 + rt() * 32, 6, 6); x.fillStyle = '#2d3046'; x.fillRect(cx - 32, 132, 64, 16); luz('#ff4d4d', 5); x.beginPath(); x.arc(cx - 12, 136, 5, 0, TAU); x.fill(); luz(c, 5); x.beginPath(); x.arc(cx + 8, 140, 3.5, 0, TAU); x.arc(cx + 19, 138, 3.5, 0, TAU); x.fill(); sin(); x.strokeStyle = c; x.globalAlpha = .5; x.lineWidth = 2; x.strokeRect(cx - 24, 160, 48, 54); sin(); }); },
          tatu(c1, c2) { for (let i = 0; i < 8; i++) { const a = 30 + (i % 4) * 84, b = 34 + Math.floor(i / 4) * 100, c = [c1, c2, '#ffffff', '#39ff9c'][i % 4]; x.fillStyle = '#12131d'; x.fillRect(a, b, 70, 86); x.strokeStyle = '#3a3c52'; x.lineWidth = 2; x.strokeRect(a, b, 70, 86); luz(c, 10); x.lineWidth = 2.5; x.beginPath(); const cx = a + 35, cy = b + 43; if (i % 4 === 0) { for (let q = 0; q < 60; q++) { const an = q * .32, r = 2 + q * .48; x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } } else if (i % 4 === 1) { for (let q = 0; q <= 40; q++) { const an = q * TAU / 40, r = 26 * Math.cos(an * 2.5); x.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } } else if (i % 4 === 2) { x.moveTo(cx - 22, cy + 28); x.bezierCurveTo(cx + 30, cy + 20, cx - 34, cy - 6, cx + 6, cy - 14); x.bezierCurveTo(cx + 30, cy - 20, cx + 10, cy - 36, cx - 4, cy - 28); } else { for (let q = 0; q < 5; q++) { const an = -Math.PI / 2 + q * TAU * 2 / 5; x.lineTo(cx + Math.cos(an) * 26, cy + Math.sin(an) * 26); } x.closePath(); } x.stroke(); sin(); } },
          oxi(c1, c2) { for (let i = 0; i < 26; i++) { const r = 5 + rt() * 20; luz(i % 3 ? c1 : '#ffffff', 8); x.globalAlpha = .35 + rt() * .4; x.lineWidth = 2.5; x.beginPath(); x.arc(30 + rt() * 320, 40 + rt() * 110, r, 0, TAU); x.stroke(); sin(); } for (let i = 0; i < 6; i++) { const cx = 54 + i * 56; x.fillStyle = i % 2 ? '#d8dce8' : '#8fd8e8'; RR(cx - 14, 150, 28, 80, 13); x.fill(); x.fillStyle = '#3a3c52'; x.fillRect(cx - 6, 140, 12, 12); luz(c2, 6); x.fillRect(cx - 9, 180, 18, 5); sin(); } },
          cap(c1, c2) { for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) { const a = 28 + i * 66, b = 34 + f * 64, on = rt() < .62; x.fillStyle = '#1a1c2b'; RR(a, b, 58, 54, 18); x.fill(); x.strokeStyle = '#3a3e58'; x.lineWidth = 3; x.stroke(); if (on) { luz(rt() < .5 ? '#ffd9a0' : c1, 12); x.globalAlpha = .8; RR(a + 7, b + 7, 44, 40, 14); x.fill(); sin(); x.fillStyle = 'rgba(10,8,20,.75)'; x.beginPath(); x.ellipse(a + 29, b + 40, 16, 7, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(a + 18, b + 32, 6, 0, TAU); x.fill(); } else { x.fillStyle = '#0c0d15'; RR(a + 7, b + 7, 44, 40, 14); x.fill(); } } },
          vr(c1, c2, v) { if (v % 2) { for (let i = 0; i < 4; i++) { const a = 28 + i * 84; x.fillStyle = '#0d0e16'; x.fillRect(a, 40, 74, 100); x.fillStyle = '#f2f2f7'; for (let q = 0; q < 6; q++) { x.fillRect(a + 3, 44 + q * 17, 6, 9); x.fillRect(a + 65, 44 + q * 17, 6, 9); } const g = x.createLinearGradient(0, 46, 0, 134); g.addColorStop(0, [c1, c2, '#fff27a', '#39ff9c'][i]); g.addColorStop(1, '#1a0a2a'); x.fillStyle = g; x.fillRect(a + 13, 46, 48, 88); x.fillStyle = 'rgba(10,6,20,.8)'; x.beginPath(); x.arc(a + 37, 96, 9, 0, TAU); x.fill(); x.beginPath(); x.ellipse(a + 37, 128, 16, 18, 0, Math.PI, 0); x.fill(); } }
            else { const g = x.createLinearGradient(0, 34, 0, 130); g.addColorStop(0, '#2a0a4a'); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(60, 34, 260, 96); luz('#fff27a', 20); x.beginPath(); x.arc(190, 106, 30, Math.PI, 0); x.fill(); sin(); x.fillStyle = '#0d0e16'; x.beginPath(); x.moveTo(60, 130); x.lineTo(120, 92); x.lineTo(160, 118); x.lineTo(230, 80); x.lineTo(320, 130); x.fill(); }
            [80, 190, 300].forEach((cx, i) => { ped(cx, 44, 26); x.fillStyle = '#e8ecf6'; RR(cx - 28, 164, 56, 30, 12); x.fill(); luz(i % 2 ? c2 : c1, 10); RR(cx - 22, 170, 44, 14, 6); x.fill(); sin(); x.strokeStyle = '#555a70'; x.lineWidth = 4; x.beginPath(); x.arc(cx, 172, 32, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }); },
          vet(c1, c2) { luz(c1, 16); [[0, 0, 22], [-30, -34, 11], [-10, -48, 11], [12, -48, 11], [32, -34, 11]].forEach(q => { x.beginPath(); x.ellipse(96 + q[0], 108 + q[1], q[2], q[2] * (q[2] > 20 ? .85 : 1.2), 0, 0, TAU); x.fill(); }); sin();
            x.fillStyle = '#b9c0d4'; RR(196, 150, 96, 44, 12); x.fill(); RR(276, 118, 50, 42, 10); x.fill(); x.fillRect(206, 190, 12, 38); x.fillRect(270, 190, 12, 38); x.beginPath(); x.moveTo(284, 120); x.lineTo(290, 98); x.lineTo(300, 120); x.fill(); x.beginPath(); x.moveTo(306, 120); x.lineTo(316, 98); x.lineTo(322, 120); x.fill(); x.strokeStyle = '#b9c0d4'; x.lineWidth = 6; x.beginPath(); x.moveTo(198, 158); x.quadraticCurveTo(170, 150, 174, 124); x.stroke(); luz(c2, 10); x.beginPath(); x.arc(292, 136, 5, 0, TAU); x.arc(312, 136, 5, 0, TAU); x.fill(); x.fillRect(214, 164, 50, 5); sin(); luz('#39ff9c', 12); x.fillRect(330, 34, 9, 30); x.fillRect(319, 45, 31, 9); sin(); },
          crio(c1, c2) { [64, 148, 232, 316].forEach((cx, i) => { x.fillStyle = '#2d3046'; x.fillRect(cx - 34, 212, 68, 18); x.fillRect(cx - 30, 30, 60, 12); const g = x.createLinearGradient(0, 42, 0, 212); g.addColorStop(0, '#dff6ff'); g.addColorStop(.5, c1); g.addColorStop(1, '#0a2a4a'); x.globalAlpha = .55; x.fillStyle = g; RR(cx - 27, 42, 54, 170, 24); x.fill(); sin(); x.fillStyle = 'rgba(8,14,30,.6)'; x.beginPath(); x.arc(cx, 86, 11, 0, TAU); x.fill(); RR(cx - 14, 100, 28, 86, 10); x.fill(); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 18, 60); x.lineTo(cx - 18, 150); x.stroke(); luz(i % 2 ? c2 : '#39ff9c', 6); x.fillRect(cx - 20, 218, 16, 5); sin(); }); },
          radio(c1, c2) { for (let i = 0; i < 30; i++) { const h = 14 + Math.abs(Math.sin(i * .7) * Math.cos(i * .23)) * 110; luz(i % 2 ? c1 : c2, 8); x.fillRect(30 + i * 11, 128 - h / 2, 6, h); } sin(); mostrador(24, 356, c1); x.fillStyle = '#d8dce8'; RR(176, 130, 28, 46, 14); x.fill(); x.strokeStyle = '#d8dce8'; x.lineWidth = 4; x.beginPath(); x.arc(190, 160, 24, 0, Math.PI); x.moveTo(190, 184); x.lineTo(190, 196); x.stroke(); } };
        TIENDAS.forEach((t, k) => { const X = (k % 4) * 512, Y = Math.floor(k / 4) * 256, c1 = NEON[t[2]], c2 = NEON[t[3]], izq = k % 2 === 0; x.save(); x.beginPath(); x.rect(X, Y, 512, 256); x.clip(); x.translate(X, Y);
          /* interior: pared oscura con la luz de la tienda, suelo y marco */
          x.fillStyle = '#07060f'; x.fillRect(0, 0, 512, 256); let g = x.createRadialGradient(256, 150, 10, 256, 150, 300); g.addColorStop(0, c1); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = .2; x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.globalAlpha = 1;
          g = x.createLinearGradient(0, 228, 0, 256); g.addColorStop(0, '#1b1b2a'); g.addColorStop(1, '#0a0a12'); x.fillStyle = g; x.fillRect(0, 228, 512, 28);
          /* el género, en la parte ancha (380 px); la puerta va al otro lado */
          x.save(); if (!izq) x.translate(132, 0); (P[t[1]] || P.chip)(c1, c2, k); x.restore();
          const px = izq ? 388 : 14; x.fillStyle = '#0b0c15'; x.fillRect(px - 8, 12, 126, 244); x.fillStyle = '#23263a'; x.fillRect(px, 20, 110, 236); g = x.createLinearGradient(0, 30, 0, 250); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, c2); x.globalAlpha = .5; x.fillStyle = g; x.fillRect(px + 8, 58, 94, 192); x.globalAlpha = 1; x.fillStyle = '#b9c0d4'; x.fillRect(px + (izq ? 12 : 92), 140, 6, 44);
          x.shadowColor = c2; x.shadowBlur = 10; x.fillStyle = c2; x.fillRect(px + 10, 30, 90, 18); x.shadowBlur = 0; x.fillStyle = '#0a0612'; x.font = '900 14px "Russo", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k % 3 === 0 ? '24 H' : k % 3 === 1 ? 'OPEN' : '>> IN', px + 55, 40);
          /* marco y montantes del cristal */
          x.strokeStyle = '#1c1d2b'; x.lineWidth = 12; x.strokeRect(6, 6, 500, 250); x.fillStyle = '#1c1d2b'; x.fillRect(izq ? 196 : 316, 6, 6, 250); x.fillStyle = 'rgba(255,255,255,.05)'; x.beginPath(); x.moveTo(40, 12); x.lineTo(120, 12); x.lineTo(40, 250); x.lineTo(12, 250); x.fill();
          x.restore(); RE.push(rc(X, Y, 512, 256)); });
      }, tira); escap.generateMipmaps = true; escap.minFilter = T.LinearMipmapLinearFilter; return { rotulos, escap, RS, RE }; })();
    const TRAMOS = []; let tramoAct = -1;
    let HELP = [];
    const CAJ = [], LUC = [], FRE = [];   /* cajas mate y de luz [x, y, z, giro, sx, sy, sz, color] y frentes de tienda [x, y, z, giro, ancho, alto, rect, hoja] */
    { const gris = [0x3a3d52, 0x4a4136, 0x2f3a44, 0x43394a, 0x35363f], va = V3(0, 0, 0); let nT = 5;
      EDIF.forEach(e => { if (!e.tda) return; const ne = new T.Color(e.neon[0], e.neon[1], e.neon[2]).getHex();
        /* marquesina corrida sobre los bajos, con su filo de luz */
        CAJ.push([e.x, 6.62, e.z, 0, e.w + 1.5, .24, e.d + 1.5, 0x2a2c3c]); LUC.push([e.x, 6.47, e.z, 0, e.w + 1.56, .07, e.d + 1.56, ne]);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach((n, ci) => { if (!e.calle[ci]) return; const len = n[0] ? e.d : e.w, nb = Math.max(1, Math.round(len / 8.8)), bw = len / nb, ry = Math.atan2(n[0], n[1]), tx = n[1], tz = -n[0], fx = e.x + n[0] * e.w / 2, fz = e.z + n[1] * e.d / 2, df = R.cerca(fx, fz)[0];
          if (df < 38) for (let b = 0; b <= nb; b++) { const o = b * bw - len / 2, o2 = cl(o, -len / 2 + .3, len / 2 - .3); CAJ.push([fx + tx * o2 + n[0] * .12, 3.25, fz + tz * o2 + n[1] * .12, ry, .6, 6.5, .34, gris[e.sem % 5]]); }
          for (let b = 0; b < nb; b++) { const o = (b + .5) * bw - len / 2, px = fx + tx * o, pz = fz + tz * o; if (R.cerca(px, pz)[0] > 110) continue; const k = (nT++) % TIENDAS.length, sq = nT - 1, vv = (sq * 3 + (sq >> 2)) % 10, t = TIENDAS[k], est = k % 4, c1 = new T.Color(NEON[t[2]]).getHex(), c2 = new T.Color(NEON[t[3]]).getHex(), aw = bw - .75, sw = Math.min(bw - 1, 8.4), sh = sw / 8;
            FRE.push([px + n[0] * .1, 2.2, pz + n[1] * .1, ry, aw, 4.1, HT.RE[k], 1, (vv * 3 + 4) % 10]);   /* v50.6 · [8] = variante del escaparate; el rótulo lleva otra, así no hay dos tiendas seguidas iguales */
            /* el rótulo: sobre el dintel, en un cajón que sobresale, o en banderola alta; cada tienda con su toldo, visera o marco */
            const ys = est === 1 ? 5.55 : 5.2, sal = est === 1 ? .55 : .2; FRE.push([px + n[0] * (sal + .06), ys, pz + n[1] * (sal + .06), ry, sw, sh, HT.RS[k], 0, vv]);
            if (est === 1) CAJ.push([px + n[0] * sal / 2, ys, pz + n[1] * sal / 2, ry, sw + .3, sh + .3, sal, 0x1a1b29]);
            if (est === 0) { CAJ.push([px + n[0] * .62, 4.42, pz + n[1] * .62, ry, aw, .14, 1.25, c1]); CAJ.push([px + n[0] * 1.22, 4.2, pz + n[1] * 1.22, ry, aw, .42, .06, c1]); }
            else if (est === 2) { LUC.push([px + n[0] * .2, 4.42, pz + n[1] * .2, ry, aw, .07, .1, c1]); if (df < 48) [-1, 1].forEach(sg => LUC.push([px + tx * sg * aw / 2 + n[0] * .2, 2.25, pz + tz * sg * aw / 2 + n[1] * .2, ry, .07, 4.3, .1, c1])); }
            else if (est === 3) { CAJ.push([px + n[0] * .45, 4.5, pz + n[1] * .45, ry, aw * .9, .1, .9, 0x23253a]); LUC.push([px + n[0] * .9, 4.43, pz + n[1] * .9, ry, aw * .9, .05, .05, c2]); }
            if (k % 3 === 0 && df < 60) { /* farolillo o banderola de la tienda */ LUC.push([px + tx * (aw / 2 - .4) + n[0] * .7, 3.6, pz + tz * (aw / 2 - .4) + n[1] * .7, ry, .34, .5, .34, c2]); CAJ.push([px + tx * (aw / 2 - .4) + n[0] * .4, 3.95, pz + tz * (aw / 2 - .4) + n[1] * .4, ry, .06, .06, .8, 0x23253a]); }
            halo(px + n[0] * 1.2, 3.2, pz + n[1] * 1.2, 5.5, col3(NEON[t[2]]).map(v => v * .55), 0, 1); } }); });
      /* relieve de fachada y azoteas en los edificios cercanos a la vía: cornisas, aletas, balcones, tubos de luz, depósitos, climatización, antenas, helipuertos y vallas */
      const TAN = [], CLI = [], ANT = [], PIR = [], HEL = [], DUC = [], cubre = e => EDIF.some(f => f !== e && Math.abs(f.y0 - e.y0 - e.h) < .2 && Math.abs(f.x - e.x) < e.w / 2 && Math.abs(f.z - e.z) < e.d / 2 && f.w > 2);
      EDIF.forEach(e => { if (e.lejos || e.sin || e.w < 6 || e === TERM) return; const c = R.cerca(e.x, e.z), dist = c[0] - Math.max(e.w, e.d) / 2; if (dist > 95) return; const top = e.y0 + e.h, ne = new T.Color(e.neon[0], e.neon[1], e.neon[2]).getHex(), cg = gris[e.sem % 5], r = semilla(e.sem * 7919 + Math.floor(Math.abs(e.x * 13 + e.z * 7)) + 3);
        const tapado = cubre(e), bajoVia = top > c[1] - 9 && c[0] < Math.max(e.w, e.d) / 2 + 8;   /* nada en azoteas que queden justo bajo la vía */
        if (!e.cil) { if (dist < 70) CAJ.push([e.x, top - .3, e.z, 0, e.w + .8, .6, e.d + .8, cg]); if (r() < .4 && e.h > 20) LUC.push([e.x + (r() < .5 ? -1 : 1) * (e.w / 2 + .08), e.y0 + e.h / 2 + 3, e.z + (r() < .5 ? -1 : 1) * (e.d / 2 + .08), 0, .16, e.h - 7, .16, ne]); }
        if (dist < 44 && !e.cil && e.h > 16 && e.calle) { const modo = r(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach((n, ci) => { if (!e.calle[ci]) return; const len = n[0] ? e.d : e.w, ry = Math.atan2(n[0], n[1]), tx = n[1], tz = -n[0], fx = e.x + n[0] * e.w / 2, fz = e.z + n[1] * e.d / 2, y1 = e.tda ? 7.4 : 1;
            if (modo < .34) { const nf = Math.max(2, Math.round(len / 6.5)); for (let i = 0; i <= nf; i++) { const o = (i / nf - .5) * (len - .6); CAJ.push([fx + tx * o + n[0] * .25, (y1 + e.h) / 2, fz + tz * o + n[1] * .25, ry, .42, e.h - y1, .5, cg]); } }
            else if (modo < .64) { const nr = Math.min(6, Math.floor((Math.min(e.h, 48) - y1 - 3) / 3.6)); for (let i = 1; i <= nr; i++) { const y = y1 + 1.5 + i * 3.6; CAJ.push([fx + n[0] * .5, y, fz + n[1] * .5, ry, len * .84, .16, 1.0, 0x2a2c3c]); if (dist < 26) CAJ.push([fx + n[0] * .97, y + .5, fz + n[1] * .97, ry, len * .84, .07, .06, 0x6a708c]); } }
            else if (modo < .8) { for (let i = 0; i < 2; i++) { const o = (r() - .5) * len * .7; CAJ.push([fx + tx * o + n[0] * .3, (y1 + e.h * .8) / 2, fz + tz * o + n[1] * .3, ry, .5, e.h * .8 - y1, .5, 0x54586c]); } } }); }
        if (tapado || bajoVia || dist > 70) return; const m = Math.min(e.w, e.d), q = () => [e.x + (r() - .5) * (e.w - 5) * (e.cil ? .6 : 1), e.z + (r() - .5) * (e.d - 5) * (e.cil ? .6 : 1)];
        const k = r();
        if (m > 14 && k < .16) { HEL.push([e.x, top, e.z, m * .34]); return; }
        if (m > 9 && k < .34 && !e.cil && e.h > 30) { PIR.push([e.x, top, e.z, e.w * .82, 3 + m * (.18 + r() * .22), e.d * .82, cg]); halo(e.x, top + 4 + m * .4, e.z, 5, e.neon, 0, 1); return; }
        if (m > 7) { const a = q(); TAN.push([a[0], top, a[1], r() * TAU, .8 + r() * .5]); } if (m > 7 && r() < .8) { const a = q(); CLI.push([a[0], top, a[1], Math.floor(r() * 4) * Math.PI / 2, 1]); } if (m > 12 && r() < .6) { const a = q(); CLI.push([a[0], top, a[1], Math.floor(r() * 4) * Math.PI / 2, 1.3]); }
        if (r() < .45) { const a = q(), al = .7 + r() * .8; ANT.push([a[0], top, a[1], r() * TAU, al]); halo(a[0], top + 12.3 * al, a[1], 3.4, [1, .15, .15], 1 + r() * 5, 1); } if (m > 10 && r() < .5) { const a = q(); DUC.push([a[0], top, a[1], Math.floor(r() * 2) * Math.PI / 2, 1]); }
        if (m > 16 && r() < .3 && !e.cil) { /* valla luminosa en la azotea, de cara a la vía */ const ry = Math.atan2(R.P[0].x - e.x, R.P[0].z - e.z) + (r() - .5), w = 9 + r() * 5, h = w / 2; CAJ.push([e.x, top + 1.2, e.z, ry, .3, 2.4, .3, 0x3a3d52]); CAJ.push([e.x, top + 2.4 + h / 2, e.z, ry, w + .5, h + .5, .25, 0x14151f]); rotulo(e.x + Math.sin(ry) * .2, top + 2.4 + h / 2, e.z + Math.cos(ry) * .2, ry, w, h, HJ.RC.h[Math.floor(r() * 12)], 1); } });
      /* se montan: cajas (pintura y luz) con color por pieza, frentes de tienda con sus dos hojas y las piezas de azotea */
      /* todo este detalle se reparte por tramos del recorrido (300 m): cada tramo lleva lo que queda a menos de `rad` metros de su trozo de vía (con 120 m de margen por cada lado)
         y solo se dibuja el tramo en el que vas. Así el detalle no pesa cuando está en la otra punta de la ciudad */
      const NTR = Math.ceil(R.L / 300), MUE = []; for (let k = 0; k < NTR; k++) { const m = []; for (let q = k * 300 - 120; q <= (k + 1) * 300 + 120; q += 5) { const pt = R.P[((Math.round(q / R.ds) % R.N) + R.N) % R.N]; m.push(pt.x, pt.z); } MUE.push(m); }
      const porTramo = (L, rad, haz) => { for (let k = 0; k < NTR; k++) { const m = MUE[k], r2 = rad * rad, sub = L.filter(q => { for (let i = 0; i < m.length; i += 2) { const dx = m[i] - q[0], dz = m[i + 1] - q[2]; if (dx * dx + dz * dz < r2) return true; } return false; }); if (!sub.length) continue; const I = haz(sub); I.visible = false; TRAMOS[k].push(I); } };
      for (let k = 0; k < NTR; k++) TRAMOS.push([]);
      const gCaja = [fusion(T, [[B(1, 1, 1), 0xffffff, 0]]), fusion(T, [[B(1, 1, 1), 0xffffff, 2]])], cajas = (L, emi) => porTramo(L, 125, sub => { const I = inst(gCaja[emi], mSol, sub.length), c = new T.Color(); sub.forEach((q, k) => { pone(I, k, q[0], q[1], q[2], q[3], q[4], q[5], q[6]); I.setColorAt(k, c.set(q[7])); }); I.instanceColor.needsUpdate = true; return I; }); cajas(CAJ, 0); cajas(LUC, 1);
      const vsF = `attribute vec4 aR; attribute float aV; varying vec2 vU; varying vec4 vR; varying float vVr; varying float vH; void main(){ vU=uv; vR=aR; vVr=aV; vH=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); gl_Position=coloca(vec4(position,1.)); }`, fsF = `uniform sampler2D uHoja; uniform float uHj; varying vec2 vU; varying vec4 vR; varying float vVr; varying float vH;
float hh(float n){ return fract(sin(n*127.1)*43758.5453); }
void main(){ vec3 c=texture2D(uHoja,vR.xy+vU*vR.zw).rgb; c*=1.12+.1*sin(uT*2.3+vR.x*40.+vR.y*23.);
  /* v50.6 · variación por instancia: rótulos (1 apagado a trozos, 4 parpadeante, 7 roto, 9 viejo) y escaparates (0 persiana, 1 reja, 2 puerta corredera de metal, 3 viejo, 5 nuevo y brillante) */
  float v=floor(vVr+.5), l=dot(c,vec3(.3,.6,.1));
  if(uHj<.5){
    if(v==1.){ float sg=floor(vU.x*20.); c*=mix(1.,.06,step(.42,hh(sg+vH*31.))*step(.07,vU.x)*step(vU.x,.93)); }
    else if(v==4.){ float f=sin(uT*(5.+vH*4.)+vH*40.)*sin(uT*2.3+vH*17.); c*=mix(1.,.05,step(.3,f)); }
    else if(v==7.){ float d=vU.x-.5-(vU.y-.5)*.55-(vH-.5)*.4, cr=smoothstep(.03,.0,abs(d)); c*=mix(1.,.05,step(0.,d)*step(.3,vH)); c*=1.-cr*.92; c+=vec3(1.,.8,.4)*cr*step(.95,sin(uT*11.+vH*60.)); c*=mix(1.,.2,step(.8,hh(floor(vU.x*20.)+vH*5.))*step(d,0.)); }
    else if(v==9.){ c=mix(vec3(l),c,.5)*.62*(.72+.4*hh(floor(vU.x*70.)+floor(vU.y*10.)*97.+vH*13.)); }
  } else {
    if(v==0.){ float bd=fract(vU.y*26.), m=.3*(.5+.5*smoothstep(0.,.5,bd)*smoothstep(1.,.5,bd))*(.8+.4*hh(floor(vU.y*26.)+vH*9.)), g=smoothstep(.05,.0,abs(vU.y-.45-.12*sin(vU.x*9.+vH*20.)))*step(.12,vU.x)*step(vU.x,.82);
      c=vec3(m,m*1.06,m*1.25)+mix(vec3(.95,.15,.55),vec3(.15,.85,1.),step(.5,vH))*g*.8+c*.04; }
    else if(v==1.){ float bx=step(.88,fract(vU.x*17.)), by=step(.94,fract(vU.y*3.4+.1)); float br=max(bx,by); c=mix(c*.85,vec3(.05,.05,.08)+vec3(.25,.27,.34)*bx*.4,br); }
    else if(v==2.){ float in1=step(.58,vU.x)*step(vU.x,.93)*step(vU.y,.8); vec3 m=vec3(.3,.32,.4)*(.75+.25*sin(vU.x*160.))*(.8+.2*step(.5,fract(vU.y*2.5))); m=mix(m,vec3(.9),step(.63,vU.x)*step(vU.x,.65)*step(.3,vU.y)*step(vU.y,.5)); m=mix(m,vec3(.1),smoothstep(.012,.0,abs(vU.y-.4))); vec3 led=mix(vec3(1.,.1,.1),vec3(.2,1.,.4),step(.5,vH)); m=mix(m,led*(.7+.3*sin(uT*3.+vH*9.)),step(length((vU-vec2(.88,.72))*vec2(1.,2.)),.025)); c=mix(c,m,in1); c=mix(c,vec3(.04,.04,.07),step(.8,vU.y)*step(vU.y,.835)); }
    else if(v==3.){ c=mix(vec3(l),c,.45)*.55*mix(.55,1.,smoothstep(0.,.4,vU.y)); float cr=smoothstep(.012,.0,abs(fract((vU.x+vU.y*.7)*2.5+vH)-.5)-.485)*step(.5,vH); c+=cr*.3; }
    else if(v==5.){ c*=1.22; c+=vec3(.05,.08,.1)*smoothstep(.2,.0,abs(vU.y-.5-.3*sin(vU.x*3.+uT*.5))); }
  }
  c=niebla(c,vD,vW.y); if(uEsp<0.) c*=.45; gl_FragColor=vec4(c,1.); }`;
      [0, 1].forEach(hj => { const u = { uHoja: { value: hj ? HT.escap : HT.rotulos }, uHj: { value: hj } }, m1 = sombra(vsF, fsF, { u, lado: T.DoubleSide }), m2 = sombra(vsF, fsF, { u, esp: -1, lado: T.DoubleSide });
        porTramo(FRE.filter(f => f[7] === hj), 150, L => { const n = L.length, g = new T.PlaneGeometry(1, 1), aR = new Float32Array(n * 4), aV = new Float32Array(n), I = inst(g, m1, n), I2 = inst(g, m2, n); L.forEach((f, k) => { pone(I, k, f[0], f[1], f[2], f[3], f[4], f[5], 1); aR.set(f[6], k * 4); aV[k] = f[8] || 0; }); g.setAttribute('aR', new T.InstancedBufferAttribute(aR, 4)); g.setAttribute('aV', new T.InstancedBufferAttribute(aV, 1)); I2.instanceMatrix = I.instanceMatrix; I2.renderOrder = -5; I.add(I2); return I; }); });
      const kit = (L, pz, f) => { if (!L.length) return; const g = fusion(T, pz); porTramo(L, 135, sub => { const I = inst(g, mSol, sub.length), c = new T.Color(); sub.forEach((q, k) => { f(I, k, q); if (q[6] !== undefined) I.setColorAt(k, c.set(q[6])); }); return I; }); };
      kit(TAN, [[new T.CylinderGeometry(1.5, 1.5, 2.4, 10, 1, true), 0x6a5444, 0, o => o.position.y = 2.7], [new T.CylinderGeometry(.12, 1.62, .7, 10, 1, true), 0x4a3a3a, 0, o => o.position.y = 4.25], [new T.CylinderGeometry(1.54, 1.54, .12, 10, 1, true), 0x8a7460, 0, o => o.position.y = 3.2], [B(.14, 1.5, .14), 0x3a3d52, 0, o => o.position.set(1, .75, 1)], [B(.14, 1.5, .14), 0x3a3d52, 0, o => o.position.set(-1, .75, 1)], [B(.14, 1.5, .14), 0x3a3d52, 0, o => o.position.set(1, .75, -1)], [B(.14, 1.5, .14), 0x3a3d52, 0, o => o.position.set(-1, .75, -1)], [B(.08, 3.4, .08), 0x8f98b5, 0, o => o.position.set(1.6, 1.7, 0)]], (I, k, q) => pone(I, k, q[0], q[1], q[2], q[3], q[4], q[4], q[4]));
      kit(CLI, [[B(2.3, 1.1, 1.5), 0x565b72, 0, o => o.position.y = .7], [CI(.52, .52, .08, 8), 0x1a1b29, 0, o => o.position.set(-.5, 1.29, 0)], [CI(.52, .52, .08, 8), 0x1a1b29, 0, o => o.position.set(.6, 1.29, 0)], [B(2.3, .08, .04), 0x22e6ff, 1, o => o.position.set(0, .3, .77)], [B(1.3, .8, 1.1), 0x6a708c, 0, o => o.position.set(2.2, .55, .1)], [B(.9, .06, .9), 0x23253a, 0, o => o.position.set(2.2, .98, .1)], [B(2.6, .26, .26), 0x8f98b5, 0, o => o.position.set(1.2, .35, -.9)]], (I, k, q) => pone(I, k, q[0], q[1], q[2], q[3], q[4], q[4], q[4]));
      kit(ANT, [[B(.2, 12, .2), 0x565b72, 0, o => o.position.y = 6], [B(1.7, .09, .09), 0x8f98b5, 0, o => o.position.y = 8.6], [B(1.2, .09, .09), 0x8f98b5, 0, o => o.position.y = 10.4], [B(.09, .09, 1.5), 0x8f98b5, 0, o => o.position.y = 9.5], [CI(.75, .12, .34, 9), 0xb9c0d4, 0, o => { o.position.set(.42, 5.4, 0); o.rotation.z = -1.25; }], [CI(.5, .1, .26, 8), 0xb9c0d4, 0, o => { o.position.set(-.3, 7, .1); o.rotation.z = 1.2; }], [B(.26, .26, .26), 0xff3030, 1, o => o.position.y = 12.15], [B(1, .5, 1), 0x3a3d52, 0, o => o.position.y = .25]], (I, k, q) => pone(I, k, q[0], q[1], q[2], q[3], 1, q[4], 1));
      kit(PIR, [[new T.ConeGeometry(.7071, 1, 4).rotateY(Math.PI / 4), 0xffffff, 0, o => o.position.y = .5]], (I, k, q) => pone(I, k, q[0], q[1], q[2], 0, q[3], q[4], q[5]));
      HELP = HEL;
      kit(HEL, [[CI(1, 1, .12, 20), 0x23253a, 0, o => o.position.y = .06], [new T.TorusGeometry(.8, .035, 4, 24).rotateX(Math.PI / 2), 0xfff27a, 1, o => o.position.y = .14], [B(.09, .03, .6), 0xfff27a, 1, o => o.position.set(-.22, .14, 0)], [B(.09, .03, .6), 0xfff27a, 1, o => o.position.set(.22, .14, 0)], [B(.44, .03, .09), 0xfff27a, 1, o => o.position.y = .14], [B(.08, .05, .08), 0xff3030, 1, o => o.position.set(.95, .16, 0)], [B(.08, .05, .08), 0xff3030, 1, o => o.position.set(-.95, .16, 0)], [B(.08, .05, .08), 0xff3030, 1, o => o.position.set(0, .16, .95)], [B(.08, .05, .08), 0xff3030, 1, o => o.position.set(0, .16, -.95)]], (I, k, q) => pone(I, k, q[0], q[1], q[2], 0, q[3], q[3], q[3]));
      kit(DUC, [[new T.CylinderGeometry(.3, .3, 6, 7, 1, true).rotateZ(Math.PI / 2), 0x6a708c, 0, o => o.position.set(0, .7, 0)], [new T.CylinderGeometry(.3, .3, 6, 7, 1, true).rotateZ(Math.PI / 2), 0x54586c, 0, o => o.position.set(0, .7, .8)], [new T.CylinderGeometry(.22, .22, 4, 6, 1, true).rotateZ(Math.PI / 2), 0x8a7460, 0, o => o.position.set(.6, 1.3, .4)], [B(.3, .7, 1.3), 0x3a3d52, 0, o => o.position.set(-2, .35, .4)], [B(.3, .7, 1.3), 0x3a3d52, 0, o => o.position.set(2, .35, .4)], [CI(.3, .3, 1.4, 7), 0x6a708c, 0, o => o.position.set(3, 1.1, 0)], [CI(.42, .3, .3, 7), 0x3a3d52, 0, o => o.position.set(3, 1.9, 0)]], (I, k, q) => pone(I, k, q[0], q[1], q[2], q[3], q[4], q[4], q[4]));
      void va; }
    const cierraRotulos = () => { const n = ROT.length, g = new T.PlaneGeometry(1, 1), aR = new Float32Array(n * 4), aF = new Float32Array(n * 2);
      const vs = `attribute vec4 aR; attribute vec2 aF; varying vec2 vU; varying vec4 vR; varying vec2 vF; void main(){ vU=uv; vR=aR; vF=aF; gl_Position=coloca(vec4(position,1.)); }`;
      const fs = `uniform sampler2D uHoja; varying vec2 vU; varying vec4 vR; varying vec2 vF;
void main(){ vec2 u=vU; if(!gl_FrontFacing) u.x=1.-u.x; vec3 c=texture2D(uHoja,vR.xy+u*vR.zw).rgb; float f=vF.x; float fl=.82+.18*sin(uT*(2.+h11(f)*4.)+f);
  fl*=1.-step(.93,h11(f*.37))*step(.55,h11(floor(uT*9.)+f))*.8; c*=fl*vF.y*(1.-nbF(vD)*.92); if(uEsp<0.) c*=.45; gl_FragColor=vec4(c,1.); }`;
      const I = inst(g, sombra(vs, fs, { u: { uHoja: { value: HJ.tex } }, suma: true, lado: T.DoubleSide }), n), I2 = inst(g, sombra(vs, fs, { u: { uHoja: { value: HJ.tex } }, suma: true, lado: T.DoubleSide, esp: -1 }), n);
      ROT.forEach((r, k) => { pone(I, k, r[0], r[1], r[2], r[3], r[4], r[5], 1); aR.set(r[6], k * 4); aF.set([r[7], r[8]], k * 2); });
      g.setAttribute('aR', new T.InstancedBufferAttribute(aR, 4)); g.setAttribute('aF', new T.InstancedBufferAttribute(aF, 2)); I2.instanceMatrix = I.instanceMatrix; I2.renderOrder = -5; I.renderOrder = 2; };

    /* ---------- la vía: dos vigas oscuras con tira de neón (sin traviesas) y pilares ---------- */
    const cinta = (perfil, col, emi, paso, a, b) => { const P = [], C_ = [], E = [], Sx = [], I = [], np = perfil.length, c = new T.Color(col), v = V3(0, 0, 0); let fila = 0; a = a || 0; b = b === undefined ? R.N : b;
      for (let i = a; i <= b; i += paso) { const k = ((i % R.N) + R.N) % R.N; perfil.forEach(q => { v.copy(R.P[k]).addScaledVector(R.SD[k], q[0]).addScaledVector(R.UP[k], q[1]); P.push(v.x, v.y, v.z); C_.push(c.r, c.g, c.b); E.push(emi); Sx.push(i * R.ds); });
        if (fila) for (let j = 0; j < np - 1; j++) { const p0 = (fila - 1) * np + j, p1 = fila * np + j; I.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); } fila++; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(C_, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(E, 1)); g.setAttribute('aS', new T.Float32BufferAttribute(Sx, 1)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const mRail = sombra(`attribute float aS; varying float vS; void main(){ vS=aS; gl_Position=coloca(vec4(position,1.)); }`, `varying float vS;
void main(){ float p=exp(-fract((vS-uT*30.)/46.)*6.); vec3 c=vec3(.06,.72,1.)*(.6+1.3*p)+vec3(1.,.2,.7)*p*.5; c*=.85+.5*uB.x; c=mix(c,niebla(c,vD,vW.y),.7); gl_FragColor=vec4(c,1.); }`, { lado: T.DoubleSide });
    /* como en el cartel: dos vigas-raíl oscuras y lisas, con una tira de luz continua por el canto de fuera; sin traviesas */
    [-1, 1].forEach(sg => { const m = new T.Mesh(cinta([[sg * .55 - .13, -1.5], [sg * .55 - .13, -1.25], [sg * .55 + .13, -1.25], [sg * .55 + .13, -1.5], [sg * .55 - .13, -1.5]], 0x30323f, 0, 1), mSol), l = new T.Mesh(cinta([[sg * .58, -1.243], [sg * .69, -1.243], [sg * .695, -1.36]], 0xffffff, 1, 1), mRail); m.frustumCulled = l.frustumCulled = false; W.add(m, l); });
    { const m = new T.Mesh(cinta([[-.3, -1.4], [-.34, -1.72], [.34, -1.72], [.3, -1.4], [-.3, -1.4]], 0x2a2c3c, 0, 2), mSol); m.frustumCulled = false; W.add(m);
      const mt = new T.Matrix4();
      /* pilares: donde la vía va alta y no hay nada debajo que estorbe (ni en la espiral, que cuelga de la torre) */
      const gp = fusion(T, [[B(.9, 1, .9).translate(0, .5, 0), 0x2c2e40, 0], [B(1.04, .012, 1.04).translate(0, .985, 0), 0x22e6ff, 1]]), gc = fusion(T, [[B(2.2, .5, 1.1), 0x2c2e40, 0, o => o.position.set(0, -1.97, 0)]]), PIL = [], sH = R.sK('helice') - 6;
      for (let s = R.sK('boca') + 10; s < R.L - 70; s += 24) { if ((s > sH && s < R.sK('cima') + 4) || (s > sP - 30 && s < sSal + 12)) continue; const i = Math.floor(s / R.ds) % R.N, p = R.P[i], h = p.y - 2.2; if (h < 2.2) continue; let pisa = false; for (let j = 0; j < R.N && !pisa; j += 2) { const q = R.P[j]; pisa = q.y < p.y - 3 && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 12; } if (pisa) continue;   /* no plantar un pilar sobre la vía que pasa por debajo */
        PIL.push([p.x, p.z, h, R.rumbo(s), i]); }
      const Ip = inst(gp, mSol, PIL.length, W), Ic = inst(gc, mSol, PIL.length, W); PIL.forEach((q, k) => { pone(Ip, k, q[0], 0, q[1], q[3], 1, q[2], 1); mt.makeBasis(R.SD[q[4]], R.UP[q[4]], R.F[q[4]].clone().negate()); mt.setPosition(R.P[q[4]]); Ic.setMatrixAt(k, mt); halo(q[0], q[2] - .2, q[1], 2.6, NV[0], 0); });
      /* v50.7 · viaducto bajo la vía en el tramo vacío tras el taller (antes las rayas de pista flotaban sobre el suelo oscuro): losa con borde de luz, bajo el canto de los raíles, y sus pilares */
      { const d0 = Math.floor((R.sK('taller') + 100) / R.ds), d1 = Math.floor((R.sK('portal') - 14) / R.ds), m = new T.Mesh(cinta([[-2.4, -1.37], [-2.4, -1.72], [2.4, -1.72], [2.4, -1.37], [-2.4, -1.37]], 0x1f2132, 0, 2, d0, d1), mSol); m.frustumCulled = false; W.add(m);
        [-1, 1].forEach(sg => { const l = new T.Mesh(cinta([[sg * 2.3, -1.365], [sg * 2.42, -1.365], [sg * 2.425, -1.5]], 0xffffff, 1, 2, d0, d1), mRail); l.frustumCulled = false; W.add(l); });
        const PV = []; for (let i = d0 + 6; i < d1 - 4; i += 20) { const p = R.P[i], h = p.y - 1.75; if (h > .4) PV.push([p.x, p.z, h, R.rumbo(i * R.ds)]); }
        if (PV.length) { const Iv = inst(gp, mSol, PV.length, W); PV.forEach((q, k) => pone(Iv, k, q[0], 0, q[1], q[3], 1.2, q[2], 1.2)); } }
      /* ménsulas de la espiral: de la megatorre a la vía */
      const gm = fusion(T, [[B(1, .5, .7).translate(.5, 0, 0), 0x2c2e40, 0], [B(1, .06, .08).translate(.5, -.2, .36), 0xff2d95, 1], [B(1, .06, .08).translate(.5, -.2, -.36), 0xff2d95, 1]]), MEN = [];
      for (let s = sH + 14; s < R.sK('cima') - 4; s += 17) { const i = Math.floor(s / R.ds) % R.N, p = R.P[i], a = Math.atan2(p.z - TORRE[1], p.x - TORRE[0]); MEN.push([a, p.y - 1.97, Math.hypot(p.x - TORRE[0], p.z - TORRE[1])]); }
      const Im = inst(gm, mSol, MEN.length, W); MEN.forEach((q, k) => pone(Im, k, TORRE[0] + Math.cos(q[0]) * 24, q[1], TORRE[1] + Math.sin(q[0]) * 24, -q[0], q[2] - 24 + .8, 1, 1)); }

    /* ---------- farolas de toda la ciudad (solo su halo) ---------- */
    for (let i = -7; i <= 14; i++) for (let z = -716; z < 168; z += 30) { const x = -560 + 56 * i; if (Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 50 || enCasa(x, z, 8)) continue; halo(x + (i % 2 ? 6.2 : -6.2), 6.5, z, 3.4, (i + Math.round(z / 30)) % 3 ? [1, .72, .4] : [.4, .9, 1], 0); }
    for (let j = -6; j <= 8; j++) for (let x = -950; x < 226; x += 30) if (!enCasa(x, -360 + 60 * j, 8)) halo(x, 6.5, -360 + 60 * j + (j % 2 ? 6.6 : -6.6), 3.4, (j + Math.round(x / 30)) % 3 ? [1, .72, .4] : [1, .4, .8], 0);

    /* ---------- la estación: hangar de arcos de neón en lo alto de la terminal, puerta de salida y tubo de lanzamiento ---------- */
    const y0E = EST_Y - 1.25, uLan = { value: 0 }; let pintaCuenta = null, cuentaVista = '';
    { const pz = [], gris = 0x3a3d52, osc = 0x2c2e40;
      [-1, 1].forEach(sg => { pz.push([B(8.3, .5, 80), gris, 0, o => o.position.set(sg * 5.65, y0E - .02, 4)], [B(.22, .04, 80), 0xfff27a, 1, o => o.position.set(sg * 1.75, y0E + .24, 4)], [B(.1, 1.05, 80), 0x1b3a55, 0, o => o.position.set(sg * 9.7, y0E + .75, 4)], [B(.14, .08, 80), sg < 0 ? 0xff2d95 : 0x22e6ff, 1, o => o.position.set(sg * 9.7, y0E + 1.3, 4)]);
        for (let z = -30; z <= 42; z += 6) pz.push([B(5.2, .03, .12), 0x22e6ff, .55, o => o.position.set(sg * 5.4, y0E + .24, z)]);
        pz.push([B(5.6, 13, .7), 0x23253a, 0, o => o.position.set(sg * 7.4, y0E + 6.4, -34.6)], [B(.25, 11.5, .1), sg < 0 ? 0xff2d95 : 0x22e6ff, 1, o => o.position.set(sg * 4.9, y0E + 6, -34.2)], [B(.25, 11.5, .1), 0xb455ff, 1, o => o.position.set(sg * 9.6, y0E + 6, -34.2)]); });
      pz.push([B(3.3, .3, 80), osc, 0, o => o.position.set(0, y0E - .62, 4)]);
      for (let k = 0, z = 41; z > -30; z -= 9.4, k++) { pz.push([new T.TorusGeometry(10, .34, 8, 30, Math.PI), osc, 0, o => o.position.set(0, y0E + .2, z)], [new T.TorusGeometry(9.6, .09, 6, 30, Math.PI), NEON[k % 3], 1, o => o.position.set(0, y0E + .2, z)]); halo(0, y0E + 9.6, z, 5, NV[k % 3], 0); }
      pz.push([new T.TorusGeometry(4.7, .55, 10, 40), osc, 0, o => o.position.set(0, EST_Y + .4, -34.6)], [new T.TorusGeometry(4.08, .1, 6, 40), 0x39ff9c, 1, o => o.position.set(0, EST_Y + .4, -34.3)], [B(15, 4.2, .5), 0x23253a, 0, o => o.position.set(0, EST_Y + 8.1, -34.6)]);
      /* tubo: marco de la boca y cuatro barras de luz */
      pz.push([new T.TorusGeometry(5.1, .5, 10, 40), osc, 0, o => o.position.set(0, EST_Y + .2, -134)], [new T.TorusGeometry(5.7, .12, 6, 40), 0xff2d95, 1, o => o.position.set(0, EST_Y + .2, -134.2)]);
      W.add(new T.Mesh(fusion(T, pz), mSol)); halo(0, EST_Y + .2, -134.5, 14, NV[1], 0);
      [[-3.1, 3.2], [3.1, 3.2], [-3.3, -2.6], [3.3, -2.6]].forEach((q, k) => { const m = new T.Mesh(cinta([[q[0] - .06, q[1]], [q[0] + .06, q[1]]], k < 2 ? 0x22e6ff : 0xff2d95, 1, 2, 38, 134), mSol); m.frustumCulled = false; W.add(m); });
      const NA = 21, ga = new T.TorusGeometry(4.6, .13, 6, 36), aK = new Float32Array(NA), Ia = inst(ga, sombra(`attribute float aK; varying float vK; void main(){ vK=aK; gl_Position=coloca(vec4(position,1.)); }`, `uniform float uLan; varying float vK;
void main(){ float w=exp(-fract(vK*.11-uT*1.25)*5.), on=smoothstep(vK/21.,vK/21.+.12,uLan*1.15); vec3 c=mix(vec3(.1,.85,1.),vec3(1.,.2,.65),vK/21.)*(.22+.55*w); c+=mix(c*3.,vec3(1.),.4)*on*1.1; gl_FragColor=vec4(mix(c,niebla(c,vD,vW.y),.6),1.); }`, { u: { uLan } }), NA, W);
      for (let k = 0; k < NA; k++) { pone(Ia, k, 0, EST_Y + .2, -40 - k * 4.6); aK[k] = k; } ga.setAttribute('aK', new T.InstancedBufferAttribute(aK, 1));
      /* rótulo de la puerta y marcador de la cuenta atrás */
      const tR = lienzo(T, 1024, 256, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 170px ' + FUENTE; x.shadowColor = '#ff2d95'; x.shadowBlur = 40; x.fillStyle = '#ff2d95'; x.fillText('CYBERTRIP', 512, 136); x.shadowBlur = 8; x.shadowColor = '#22e6ff'; x.fillStyle = '#fff'; x.fillText('CYBERTRIP', 512, 132); }, tira, true); if (ORMUNDOS.rotuloLogo) ORMUNDOS.rotuloLogo(tR, 'cybertrip', (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); }, [.2, .02, .8, .98]);   /* v45.5 · el logo de CYBERTRIP en la puerta */
      const mk = (t, w, h) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
      const r1 = mk(tR, 13.6, 3.4); r1.position.set(0, EST_Y + 8.1, -33.9); W.add(r1);
      const cvC = document.createElement('canvas'); cvC.width = cvC.height = 256; const xC = cvC.getContext('2d'), tC = new T.CanvasTexture(cvC); if (T.sRGBEncoding) tC.encoding = T.sRGBEncoding; tira.push(tC);
      pintaCuenta = v => { if (v === cuentaVista) return; cuentaVista = v; xC.fillStyle = '#000'; xC.fillRect(0, 0, 256, 256); const c = v === '>' ? '#39ff9c' : v === '' ? '#22e6ff' : '#fff27a'; xC.strokeStyle = xC.fillStyle = c; xC.shadowColor = c; xC.shadowBlur = 26; xC.lineWidth = 10; xC.beginPath(); xC.arc(128, 128, 106, 0, TAU); xC.stroke(); xC.textAlign = 'center'; xC.textBaseline = 'middle';
        if (v === '>') { xC.lineWidth = 22; xC.lineCap = 'round'; xC.lineJoin = 'round'; xC.beginPath(); [78, 138].forEach(a => { xC.moveTo(a, 76); xC.lineTo(a + 48, 128); xC.lineTo(a, 180); }); xC.stroke(); } else if (v === '') icono(xC, 9, 128, 128, 56); else { xC.font = '900 150px ' + FUENTE; xC.fillText(v, 128, 140); } tC.needsUpdate = true; };
      pintaCuenta(''); [-1, 1].forEach(sg => { const m = mk(tC, 3.6, 3.6); m.position.set(sg * 7.4, EST_Y + 2.7, -33.9); W.add(m); }); }

    /* ---------- la megatorre: ventanas, tres anillos de pantallas con los rótulos, un ecualizador que sigue la música y focos en la corona ---------- */
    const FOCOS = [];
    { const H = 250, g = new T.CylinderGeometry(21, 30, H, 72, 1, true).translate(0, H / 2, 0);
      const vs = `varying vec2 vU; varying vec3 vNw; void main(){ vU=uv; vNw=normalW(normal); gl_Position=coloca(vec4(position,1.)); }`, fs = `uniform sampler2D uHoja; uniform vec3 uCam; varying vec2 vU; varying vec3 vNw;
vec3 pant(float a,float yy,float k){ float uu=a*8.+uT*.03*(mod(k,2.)<.5?1.:-1.); float wi=mod(floor(uu)+k*5.,12.); vec2 o=vec2(mod(wi,4.)*.25,1.-(1280.+floor(wi/4.)*256.)/2048.); return texture2D(uHoja,o+vec2(fract(uu),yy)*vec2(.25,.125)).rgb*1.3+vec3(.03,0.,.05); }
void main(){ float v=vU.y*250., a=vU.x; vec2 q=vec2(a*110.,v/3.7); vec2 id=floor(q), f=fract(q); float r=h21(id+5.), fila=h11(id.y*.73);
  float win=smoothstep(.08,.16,f.x)*smoothstep(.92,.84,f.x)*smoothstep(.16,.26,f.y)*smoothstep(.82,.7,f.y), det=clamp(1.7-max(fwidth(q.x),fwidth(q.y))*2.4,0.,1.);
  vec3 wc=h21(id*1.7)<.6?vec3(.55,.88,1.):vec3(1.,.82,.55); float fres=pow(1.-abs(dot(normalize(vW-uCam),normalize(vNw))),3.);
  vec3 c=vec3(.014,.016,.04)+vec3(.1,.04,.18)*fres+mix(vec3(.6,.8,1.)*.12,wc*step(.55-.3*fila,r)*win*(.4+.6*h21(id+2.)),det);
  float fin_=smoothstep(.06,.02,abs(fract(a*12.)-.5)); c+=vec3(.1,.85,1.)*fin_*.9;
  if(v>52.&&v<64.) c=pant(a,(v-52.)/12.,0.); else if(v>124.&&v<136.) c=pant(a,(v-124.)/12.,1.); else if(v>196.&&v<208.) c=pant(a,(v-196.)/12.,2.);
  if(v>78.&&v<112.){ float nb=72., bi=floor(a*nb), bf=fract(a*nb), hb=h11(bi*.37); float lv=.15+.85*clamp(mix(uB.x,mix(uB.y,uB.z,step(.66,hb)),step(.33,hb))*(.6+.8*h11(bi))+.18*sin(uT*5.*hb+bi),0.,1.); float yy=(v-78.)/34.;
    float on=step(yy,lv)*step(.18,bf)*step(bf,.82)*step(.2,fract(yy*12.)); c=vec3(.02,.01,.05)+mix(vec3(.1,.9,1.),vec3(1.,.2,.7),yy)*on*1.1; }
  c+=vec3(1.,.3,.75)*smoothstep(244.,249.,v)*1.4; c=niebla(c,vD,vW.y); if(uEsp<0.) c*=.5; gl_FragColor=vec4(c,1.); }`, u = { uHoja: { value: HJ.tex }, uCam };
      const m1 = new T.Mesh(g, sombra(vs, fs, { u })), m2 = new T.Mesh(g, sombra(vs, fs, { u, esp: -1, lado: T.BackSide })); [m1, m2].forEach(m => { m.position.set(TORRE[0], 0, TORRE[1]); m.frustumCulled = false; CIU.add(m); }); m2.renderOrder = -6;
      const pz = [[CI(34, 36, 3, 48), 0x2c2e40, 0, o => o.position.y = 1.5], [new T.TorusGeometry(34.5, .25, 6, 64).rotateX(Math.PI / 2), 0x22e6ff, 1, o => o.position.y = 3.1], [CI(22.5, 22.5, 1.6, 48), 0x2c2e40, 0, o => o.position.y = H], [CI(1.2, 2.4, 46, 10), 0x34364a, 0, o => o.position.y = H + 23], [ES(1.5), 0xff4d4d, 1, o => o.position.y = H + 47]];
      [66, 138, 210].forEach((y, k) => { const r = 30 - 9 * y / H + 2.4; pz.push([new T.TorusGeometry(r, .7, 6, 64).rotateX(Math.PI / 2), 0x34364a, 0, o => o.position.y = y], [new T.TorusGeometry(r + .75, .12, 6, 64).rotateX(Math.PI / 2), NEON[k], 1, o => o.position.y = y]); });
      const base = new T.Mesh(fusion(T, pz), mSol); base.position.set(TORRE[0], 0, TORRE[1]); CIU.add(base); halo(TORRE[0], H + 47, TORRE[1], 16, [1, .2, .2], 2);
      /* focos de la corona y de la plaza: conos de luz que barren el cielo */
      const gf = new T.CylinderGeometry(9, .5, 260, 16, 1, true).translate(0, 130, 0), mf = sombra(`varying vec2 vU; void main(){ vU=uv; gl_Position=coloca(vec4(position,1.)); }`, `uniform vec3 uCol; varying vec2 vU; void main(){ float a=pow(1.-vU.y,2.)*.16; gl_FragColor=vec4(uCol*a*(1.-nbF(vD)*.6),1.); }`, { suma: true, lado: T.DoubleSide, u: { uCol: { value: V3(.55, .8, 1) } } });
      const foco = (x, y, z, f) => { const m = new T.Mesh(gf, mf); m.position.set(x, y, z); m.frustumCulled = false; m.renderOrder = 3; CIU.add(m); FOCOS.push([m, f]); };
      for (let k = 0; k < 4; k++) foco(TORRE[0] + Math.cos(k * TAU / 4) * 18, H, TORRE[1] + Math.sin(k * TAU / 4) * 18, k * 1.7); foco(PLAZA[0] - 34, 1, PLAZA[1] + 20, 7); foco(PLAZA[0] + 28, 1, PLAZA[1] + 30, 9); }

    /* ---------- hologramas: material de luz hueca (más brillo en el contorno) para el globo, el dragón, los peces y las medusas ---------- */
    const mHolo = (op2) => sombra(`attribute vec3 aC; varying vec3 vCo; varying vec3 vNw; varying vec3 vL;
void main(){ vCo=aC; vL=position;
#ifdef USE_INSTANCING_COLOR
  vCo*=instanceColor;
#endif
  vNw=normalW(normal); gl_Position=coloca(vec4(position,1.)); }`, `uniform vec3 uCam; uniform float uOp; varying vec3 vCo; varying vec3 vNw; varying vec3 vL;
void main(){ float fr=pow(1.-abs(dot(normalize(vW-uCam),normalize(vNw))),1.6); float ln=.78+.22*sin(vW.y*7.+uT*7.); gl_FragColor=vec4(vCo*(.16+1.15*fr)*ln*uOp*(1.-nbF(vD)*.7),1.); }`, { suma: true, lado: T.DoubleSide, u: { uCam, uOp: { value: op2 === undefined ? 1 : op2 } } });
    const mH = mHolo(), GLOBO = new T.Group(); GLOBO.position.set(PLAZA[0], 34, PLAZA[1]); CIU.add(GLOBO); const ANI = [];
    { const g1 = new T.Mesh(fusion(T, [[new T.IcosahedronGeometry(17, 2), 0x22a8ff, 0]]), mH); GLOBO.add(g1);
      [[23, 0xff2d95, .4, .2], [27, 0x39ff9c, -1.1, .5], [31, 0xb455ff, .9, -.7]].forEach((q, k) => { const a = new T.Mesh(fusion(T, [[new T.TorusGeometry(q[0], .5, 6, 72), q[1], 0], [ES(1.6), 0xffffff, 0, o => o.position.x = q[0]]]), mH); a.rotation.set(q[2], 0, q[3]); GLOBO.add(a); ANI.push(t => { a.rotation.y = t * (.25 + k * .12) * (k % 2 ? -1 : 1); }); });
      ANI.push(t => { g1.rotation.y = t * .12; });
      CIU.add(new T.Mesh(fusion(T, [[CI(13, 16, 3.5, 40), 0x2c2e40, 0, o => o.position.set(PLAZA[0], 1.75, PLAZA[1])], [new T.TorusGeometry(13.3, .3, 6, 48).rotateX(Math.PI / 2), 0x22e6ff, 1, o => o.position.set(PLAZA[0], 3.6, PLAZA[1])], [new T.TorusGeometry(40, .25, 6, 72).rotateX(Math.PI / 2), 0xff2d95, 1, o => o.position.set(PLAZA[0], .15, PLAZA[1])], [CI(1.2, 7, 12, 24), 0x22a8ff, .5, o => o.position.set(PLAZA[0], 9.5, PLAZA[1])]]), mSol)); halo(PLAZA[0], 34, PLAZA[1], 70, [.1, .45, .9], 0); }

    /* cuerpos de luz macizos (no suman): el dragón y los peces */
    const mNeon = sombra(`attribute vec3 aC; varying vec3 vCo; varying vec3 vNw;
void main(){ vCo=aC;
#ifdef USE_INSTANCING_COLOR
  vCo*=instanceColor;
#endif
  vNw=normalW(normal); gl_Position=coloca(vec4(position,1.)); }`, `uniform vec3 uCam; varying vec3 vCo; varying vec3 vNw;
void main(){ vec3 n=normalize(vNw); float fr=pow(1.-abs(dot(normalize(vW-uCam),n)),1.5); vec3 c=vCo*(.42+.5*max(n.y,0.)+.75*fr)+vec3(1.)*pow(fr,3.)*.55; c*=.9+.1*sin(vW.y*9.+uT*6.); gl_FragColor=vec4(mix(c,niebla(c,vD,vW.y),.55),1.); }`, { u: { uCam }, lado: T.DoubleSide });
    /* una sierpe: cuentas que siguen un camino. o.perfil(k 0…1) → grosor; o.aletas: cresta y bigotes de dragón; o.cola: aleta de pez. pinta(camino(u, sal), uCabeza, du, visible, t) */
    function sierpe(n, tam, cA, cB, o) { o = o || {}; const I = inst(fusion(T, [[new T.IcosahedronGeometry(1, 2), 0xffffff, 0]]), mNeon, n, CIU), a = new T.Color(cA), b = new T.Color(cB), c = new T.Color(), p0 = V3(0, 0, 0), p1 = V3(0, 0, 0), perfil = o.perfil || (k => 1 - k * k * .8);
      for (let i = 0; i < n; i++) { c.copy(a).lerp(b, i / (n - 1)); if (o.rayas && i % 3 === 0) c.lerp(new T.Color(0xffffff), .55); I.setColorAt(i, c); } let Ia = null, cab = null;
      if (o.aletas) { Ia = inst(fusion(T, [[new T.ConeGeometry(.5, 2.3, 4), 0xffffff, 0, q => { q.position.y = 1.5; q.rotation.x = -.7; }], [new T.ConeGeometry(.2, 1.5, 4), 0xffffff, 0, q => { q.position.set(1, -.5, 0); q.rotation.z = -2.2; }], [new T.ConeGeometry(.2, 1.5, 4), 0xffffff, 0, q => { q.position.set(-1, -.5, 0); q.rotation.z = 2.2; }]]), mNeon, n, CIU); for (let i = 0; i < n; i++) Ia.setColorAt(i, c.copy(b).lerp(a, i / (n - 1)));
        cab = new T.Mesh(fusion(T, [[new T.IcosahedronGeometry(1, 2), cA, 0, q => q.scale.set(1.25, 1.05, 1.5)], [B(1.5, .8, 1.9), cA, 0, q => q.position.set(0, -.2, 1.7)], [B(1.3, .3, 1.7), 0xffffff, 0, q => { q.position.set(0, -.85, 1.5); q.rotation.x = .28; }], [ES(.34, 10, 8), 0xffffff, 0, q => q.position.set(-.78, .5, 1)], [ES(.34, 10, 8), 0xffffff, 0, q => q.position.set(.78, .5, 1)],
          [new T.ConeGeometry(.24, 2.6, 5), cB, 0, q => { q.position.set(-.62, 1.5, -.5); q.rotation.set(-.75, 0, .25); }], [new T.ConeGeometry(.24, 2.6, 5), cB, 0, q => { q.position.set(.62, 1.5, -.5); q.rotation.set(-.75, 0, -.25); }], [new T.ConeGeometry(.1, 3.4, 4), cB, 0, q => { q.position.set(-1.3, -.4, 2.4); q.rotation.set(1.2, 0, .9); }], [new T.ConeGeometry(.1, 3.4, 4), cB, 0, q => { q.position.set(1.3, -.4, 2.4); q.rotation.set(1.2, 0, -.9); }]]), mNeon); cab.frustumCulled = false; CIU.add(cab); }
      return { I, n, pinta(f, u, du, vis, t) { I.visible = !!vis; if (Ia) Ia.visible = !!vis; if (cab) cab.visible = !!vis; if (!vis) return; o3.up.set(0, 1, 0);
          for (let i = 0; i < n; i++) { f(u - i * du, p0); f(u - i * du + du * .6, p1); const k = i / (n - 1), w = tam * perfil(k), on = Math.sin(i * .5 - t * 5) * tam * (o.onda === undefined ? .25 : o.onda); p0.y += on; p1.y += Math.sin(i * .5 + .3 - t * 5) * tam * (o.onda === undefined ? .25 : o.onda);
            o3.position.copy(p0); o3.lookAt(p1); if (cab && i === 0) { cab.position.copy(p0); cab.quaternion.copy(o3.quaternion); cab.scale.setScalar(tam * 1.75); o3.scale.setScalar(.001); } else if (o.cola && i === n - 1) o3.scale.set(w * .16, tam * 1.5, tam * 1.1); else o3.scale.set(w, w * (o.alto || .9), tam * (o.largo || 1.3)); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix);
            if (Ia) { if (i > 1 && i % 2 === 0) { o3.scale.setScalar(w * .95); o3.updateMatrix(); } else o3.matrix.makeScale(0, 0, 0); Ia.setMatrixAt(i, o3.matrix); } }
          o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); I.instanceMatrix.needsUpdate = true; if (Ia) Ia.instanceMatrix.needsUpdate = true; } }; }

    /* ---------- el dragón de neón: da vueltas al globo de la plaza y, cuando llegas por la avenida, se lanza hacia ti y te pasa por encima ---------- */
    const dCur = new T.CatmullRomCurve3([[-455, 56, -262], [-490, 62, -246], [-528, 54, -272], [-536, 40, -318], [-518, 24, -350], [-476, 17.9, -360], [-430, 17.6, -360], [-386, 21, -361], [-364, 38, -356], [-359, 62, -330], [-384, 72, -290], [-424, 64, -270]].map(p => V3(p[0], p[1], p[2])), true, 'centripetal'), dLen = dCur.getLength();
    let dU0 = 0; { let bd = 1e9; for (let k = 0; k < 600; k++) { const p = dCur.getPointAt(k / 600), q = (p.x + 440) ** 2 + (p.z + 360) ** 2 + (p.y - 17.7) ** 2; if (q < bd) { bd = q; dU0 = k / 600; } } }
    const dT0 = R.tDe(R.sK('plaza') - 76), dCam = (u, o) => dCur.getPointAt(((u % 1) + 1) % 1, o);
    /* ---------- v52.13 · EL DRAGÓN DE DRONES (Josep 13-12: «ese dragón, hecho con drones, de calidad muy realista como la imagen; serpentea marcadamente, viene hacia ti y, al ir a chocar con la boca abierta, se deshace en puntos de luz que se separan»):
       ~2.000 puntos de luz (una sola llamada, Points aditivos con parpadeo) colgados de 96 articulaciones que siguen la cabeza: contorno del cuerpo en anillos, cresta, cuatro patas con garras, bigotes, cuernos, ojos, dientes y aleta de cola.
       Cabeza(t) es una función pura del reloj: da vueltas al globo de la plaza (fase A) y, en tL, se lanza contra el viajero (fase B, 6,5 s) serpenteando; en tB se deshace: cada dron sale despedido con su velocidad y se apaga. ---------- */
    const DRN = (() => { const NJ = 96, DU = 2.2, SC = 6, rr = semilla(20261213), cW = [1, .9, .58], cR = [1, .16, .2], cM = [1, .22, .72], cB = [.55, .85, 1], cK = [1, 1, 1];
      const rad = k => k < .22 ? 1.05 + (k / .22) * 1.25 : 2.3 * (1 - Math.pow((k - .22) / .78, 1.35) * .86), P = [];
      const pt = (j, a, b, c, col, sz, rol) => P.push({ j, a, b, c, col, sz, rol: rol || 0, ph: rr() });
      for (let j = 2; j < NJ; j++) { const k = j / NJ, r = rad(k); for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8 + (j % 2) * Math.PI / 16, sn = Math.sin(an); pt(j, Math.cos(an) * r, sn * r * .85, 0, Math.abs(sn) > .8 ? cR : cW, .5 * (1 - .45 * k)); }
        pt(j, 0, rad(k) * .85 + .85 + (j % 3 ? 0 : .7), 0, cR, .42 * (1 - .4 * k)); if (j % 2 === 0) pt(j, 0, rad(k) * .85 + .3, 0, cM, .34); }
      [22, 50].forEach(jl => [-1, 1].forEach(sg => { for (let i = 0; i < 14; i++) { const u = i / 13, r = rad(jl / NJ); pt(jl + 1, sg * (r * .9 + 1.5 * u + .5 * Math.sin(u * 3)), -r * .5 - 2.9 * u, -1.4 * u + .4 * Math.sin(u * 4), i > 10 ? cK : cR, i > 10 ? .6 : .46); } }));
      for (let j = NJ - 24; j < NJ - 1; j++) [-1, 1].forEach(sg => pt(j, sg * (.9 + .17 * (j - NJ + 24)), 0, 0, cM, .38));
      /* cabeza: cráneo, hocico, mandíbula (rol 1: se abre), dientes, ojos, cuernos y bigotes (rol 2: ondulan) */
      for (let z = -1.8; z <= 2.6; z += 1.1) for (let i = 0; i < 7; i++) { const an = i * Math.PI * 2 / 7, w = 1.75 - Math.max(0, z - .8) * .3; pt(0, Math.cos(an) * w, Math.sin(an) * w * .8 + .2, z, i % 3 ? cW : cR, .55); }
      for (let z = 2.9; z <= 6.4; z += .9) for (let i = 0; i < 5; i++) { const an = i * Math.PI * 2 / 5, t = (z - 2.9) / 3.5, w = 1.15 - .6 * t; pt(0, Math.cos(an) * w, Math.sin(an) * w * .55 + .1 - .2 * t, z, i % 2 ? cW : cR, .5); }
      for (let z = .6; z <= 5.4; z += .6) [-1, 1].forEach(sg => pt(0, sg * (.95 - .5 * (z / 5.4)), -1.1, z, cW, .45, 1)); pt(0, 0, -1.2, 5.7, cR, .5, 1);
      for (let z = 3.2; z <= 5.8; z += .9) [-1, 1].forEach(sg => { pt(0, sg * .8, -.5, z, cK, .4); pt(0, sg * .75, -.95, z + .15, cK, .34, 1); });
      [-1, 1].forEach(sg => { pt(0, sg * 1.15, .85, 1.6, cB, .9); pt(0, sg * .45, .45, 6.4, cR, .4);
        for (let i = 0; i < 7; i++) { const u = i / 6; pt(0, sg * (.7 + .9 * u), 1.4 + 1.6 * u - .5 * u * u, -.4 - 2.4 * u, cR, .5); }
        for (let i = 0; i < 16; i++) { const u = i / 15; pt(0, sg * (.5 + 2.6 * u), -.3 - .3 * u, 5.0 - 5.0 * u, cM, .4, 2); } });
      const N = P.length, jA = new Float32Array(N), oA = new Float32Array(N * 3), rolA = new Uint8Array(N), cA = new Float32Array(N * 3), sA = new Float32Array(N), pA = new Float32Array(N), vA = new Float32Array(N * 3), pos = new Float32Array(N * 3);
      P.forEach((q, i) => { jA[i] = q.j; oA.set([q.a, q.b, q.c], i * 3); rolA[i] = q.rol; cA.set(q.col, i * 3); sA[i] = q.sz; pA[i] = q.ph; const a = rr() * TAU, c2 = rr() * 2 - 1, s2 = Math.sqrt(1 - c2 * c2), sp = 5 + rr() * 17; vA.set([Math.cos(a) * s2 * sp, c2 * sp * .8 + 2, Math.sin(a) * s2 * sp], i * 3); });
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('aCo', new T.BufferAttribute(cA, 3)); G.setAttribute('aT', new T.BufferAttribute(sA, 1)); G.setAttribute('aPp', new T.BufferAttribute(pA, 1));
      const uPxD = { value: 800 }, uDis = { value: -1 }, uCol = { value: .85 }, uApp = { value: 0 };
      const M = new T.Points(G, sombra(`attribute float aT; attribute vec3 aCo; attribute float aPp; uniform float uPx; uniform float uDis; uniform float uCol; uniform float uApp; varying vec3 vCo;
void main(){ gl_Position=coloca(vec4(position,1.)); float tw=.72+.28*sin(uT*8.+aPp*40.); vec3 ne=pow(.5+.5*cos(6.2832*(aPp*1.7+vec3(0.,.33,.67)+uT*.04)),vec3(2.4))*1.1+.05; vCo=mix(aCo,ne,uCol)*tw*uApp; gl_PointSize=uApp*min(max(aT*uPx*3.4/max(vD,1.)*(1.+.35*step(0.,uDis)),uCol*(1.-step(0.,uDis))*uPx*.012*(.7+aT)),uPx*.03); }`,
        `varying vec3 vCo; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.5,r)*1.1+.9*pow(max(1.-r*2.,0.),2.); gl_FragColor=vec4(vCo*a*1.35*(1.-nbF(vD)*.35),1.); }`, { suma: true, u: { uPx: uPxD, uDis, uCol, uApp } })); M.frustumCulled = false; M.renderOrder = 4; M.visible = false; CIU.add(M);
      /* cabeza (función pura del reloj) */
      /* cabeza: el mismo circuito de siempre (dCur: da vueltas al globo de la plaza y baja a la avenida a 23 m/s); en los últimos 4 s se desvía hacia un punto 12 m delante del viajero y rompe en tBr */
      /* v52.20 · MONTAJE (Josep 13-12: «va haciendo varias formas… se ve cómo zigzaguea el dragón y, justo en la curva, se nos viene de frente y se separa en drones que se siguen viendo con bombillas de colores y desaparecen en el infinito»):
         3 formas en el cielo delante de ti (esfera, doble hélice, cubo de aristas; 1,7 s cada una, con 0,6 s de transformación) → los mismos puntos forman el dragón, que zigzaguea hacia ti → rompe al entrar en la avenida y los drones salen despedidos en colores, alejándose por delante hasta perderse. */
      const tBr = R.tK('avenida') - 1, tD = tBr - 6.2, tL = tD - 5.1, TB = tBr - tL, DS = 1.7, MOR = .6, vcw = 20, tmp = V3(0, 0, 0), cC = V3(0, 0, 0), fwB = V3(0, 0, 0), sRb = R.sDe(tBr), sm = (a, b, x) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
      { const i0 = Math.floor(sRb / R.ds) % R.N; fwB.copy(R.F[i0]); fwB.y *= .3; fwB.normalize(); }
      /* cabeza en el marco del viajero: primero CRUZA el cielo de lado a lado a ~190 m (se ve de perfil, serpenteando) y luego, en la curva, se lanza de frente hacia ti y rompe en tBr */
      const tc = tD + 3, LB = V3(0, 0, 0), FB = V3(0, 0, 0);
      const cabeza = (tq, o) => { const q = Math.min(tq, tBr), w1 = sm(tD, tc, q), w2 = cl((q - tc) / (tBr - tc), 0, 1), e2 = sm(0, 1, w2);
        const sq2 = R.sDe(q), i0 = Math.min(R.N - 1, Math.floor(sq2 / R.ds)), F0 = R.F[i0], hl = Math.hypot(F0.x, F0.z) || 1; R.en(sq2, 0, 0, tmp); FB.set(F0.x, F0.y, F0.z).normalize(); LB.set(-F0.z / hl, 0, F0.x / hl);
        const lat = (-70 + 140 * w1) * Math.pow(1 - e2, 1.4) + 5 * Math.sin(q * 2), dh = 170 + (12 - 170) * Math.pow(e2, 1.3), alt = 20 * Math.pow(1 - e2, 1.1) + 2 + 9 * (1 - e2) * Math.sin(2.4 * (q - tD) + 1);
        o.set(tmp.x + FB.x * dh + LB.x * lat, tmp.y + alt, tmp.z + FB.z * dh + LB.z * lat); return o; };
      const FS = [new Float32Array(N * 3), new Float32Array(N * 3), new Float32Array(N * 3)], hh = (i, k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
      for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), ph = i * 2.399963; FS[0].set([Math.cos(ph) * r * 55, y * 55, Math.sin(ph) * r * 55], i * 3);
        const tt2 = i / N, an = tt2 * 22 + (i % 2) * Math.PI, rung = i % 7 === 0, f = Math.abs(hh(i, 1)), rr3 = rung ? 30 * (1 - 2 * f) : 30, an2 = rung ? tt2 * 22 : an; FS[1].set([Math.cos(an2) * rr3, (tt2 - .5) * 130, Math.sin(an2) * rr3], i * 3);
        /* cubo de ARISTAS (12 líneas de puntos): 4 verticales, 4 arriba y 4 abajo */
        { const H = 40, ed = i % 12, u2 = (((Math.floor(i / 12) + .5) / Math.ceil(N / 12)) * 2 - 1) * H, e4 = ed % 4, a1 = (e4 & 1 ? 1 : -1) * H, a2 = (e4 & 2 ? 1 : -1) * H; let qx, qy, qz;
          if (ed < 4) { qx = a1; qy = u2; qz = a2; } else if (ed < 8) { if (e4 < 2) { qx = u2; qy = H; qz = a1; } else { qx = a1; qy = H; qz = u2; } } else { if (e4 < 2) { qx = u2; qy = -H; qz = a1; } else { qx = a1; qy = -H; qz = u2; } }
          const cy = Math.cos(.6), sy = Math.sin(.6); FS[2].set([qx, qy * cy - qz * sy, qy * sy + qz * cy], i * 3); } }
      const J = Array.from({ length: NJ }, () => V3(0, 0, 0)), TG = Array.from({ length: NJ }, () => V3(0, 0, 1)), RT = Array.from({ length: NJ }, () => V3(1, 0, 0)), UPJ = Array.from({ length: NJ }, () => V3(0, 1, 0)), raw = Array.from({ length: 340 }, () => V3(0, 0, 0)), up0 = V3(0, 1, 0), tl = V3(0, 0, 0);
      const postura = tq => { for (let i = 0; i < raw.length; i++) cabeza(tq - i * .04, raw[i]);
        let ac = 0, k = 1; J[0].copy(raw[0]); for (let i = 1; i < raw.length && k < NJ; i++) { const d = raw[i].distanceTo(raw[i - 1]); if (d < 1e-4) continue; let f0 = 0; while (k < NJ && ac + d - f0 * 0 >= k * DU) { const f = (k * DU - ac) / d; J[k].copy(raw[i - 1]).lerp(raw[i], f); k++; } ac += d; }
        for (; k < NJ; k++) J[k].copy(J[k - 1]);
        /* ondulación: la sierpe nada (lateral marcada + vertical suave) */
        for (let i = 0; i < NJ; i++) { const a = Math.max(0, i - 1), b = Math.min(NJ - 1, i + 1); tl.copy(J[a]).sub(J[b]); if (tl.lengthSq() < 1e-6) tl.set(0, 0, 1); tl.normalize(); TG[i].copy(tl); RT[i].crossVectors(tl, up0); if (RT[i].lengthSq() < 1e-4) RT[i].set(1, 0, 0); RT[i].normalize(); UPJ[i].crossVectors(RT[i], tl).normalize(); }
        for (let i = 1; i < NJ; i++) { const env = Math.min(1, i / 8), w = Math.sin(i * .24 - tq * 4.4) * 8.5 * env * (1 - Math.min(1, (tq - tL) / TB) * .5 * (tq > tL ? 1 : 0)), h = Math.sin(i * .19 - tq * 3.1 + 1) * 4.5 * env; J[i].addScaledVector(RT[i], w).addScaledVector(UPJ[i], h); }
        for (let i = 0; i < NJ; i++) { const a = Math.max(0, i - 1), b = Math.min(NJ - 1, i + 1); tl.copy(J[a]).sub(J[b]); if (tl.lengthSq() < 1e-6) tl.copy(TG[i]); tl.normalize(); TG[i].copy(tl); RT[i].crossVectors(tl, up0); if (RT[i].lengthSq() < 1e-4) RT[i].set(1, 0, 0); RT[i].normalize(); UPJ[i].crossVectors(RT[i], tl).normalize(); } };
      let snap = null; const vBr = V3(0, 0, 0), h1 = V3(0, 0, 0), h2 = V3(0, 0, 0);
      return { M, tL, tBr, get tB() { return tBr; },
        pinta(tq, t, vis) { M.visible = !!vis; if (!vis) return cC; uPxD.value = uPx.value; const dis = tq - tBr; uDis.value = dis > 0 ? dis : -1; uApp.value = sm(tL, tL + .9, tq);
          const b = sm(tD - MOR, tD, tq); uCol.value = dis > 0 ? .85 * (1 - b) + sm(tBr, tBr + .5, tq) * (1 - .85 * (1 - b)) : .85 * (1 - b);
          const seg = Math.min(2, Math.max(0, Math.floor((tq - tL) / DS))), u = tq - tL - seg * DS, fm = seg > 0 ? sm(0, MOR, u) : 1, A0 = FS[seg > 0 ? seg - 1 : 0], A1 = FS[seg], ang = .5 * (tq - tL), ca2 = Math.cos(ang), sa2 = Math.sin(ang);
          { const sq2 = R.sDe(Math.min(tq, tBr)), i0 = Math.min(R.N - 1, Math.floor(sq2 / R.ds)), F0 = R.F[i0], hl = Math.hypot(F0.x, F0.y, F0.z) || 1; R.en(sq2, 0, 0, tmp); cC.set(tmp.x + F0.x / hl * 190, tmp.y + F0.y / hl * 190 + 18, tmp.z + F0.z / hl * 190); }
          if (dis > 0 && !snap) { postura(tBr); snap = J.map(v => v.clone()); cabeza(tBr, h1); cabeza(tBr - .1, h2); vBr.copy(h1).sub(h2).multiplyScalar(10); snap.TG = TG.map(v => v.clone()); snap.RT = RT.map(v => v.clone()); snap.UP = UPJ.map(v => v.clone()); }
          if (dis > 0) { J.forEach((v, i) => v.copy(snap[i])); TG.forEach((v, i) => v.copy(snap.TG[i])); RT.forEach((v, i) => v.copy(snap.RT[i])); UPJ.forEach((v, i) => v.copy(snap.UP[i])); } else if (b > 0) postura(tq);
          const ab = cl((tq - (tBr - 2.2)) / 1.9, 0, 1), cb = Math.cos(ab * .75), sb = Math.sin(ab * .75), dd = dis > 0 ? dis : 0, k3 = dd - (1 - Math.exp(-3 * dd)) / 3;
          for (let i = 0; i < N; i++) { let x, y, z;
            if (b < 1) { const lx = A0[i * 3] + (A1[i * 3] - A0[i * 3]) * fm, ly = A0[i * 3 + 1] + (A1[i * 3 + 1] - A0[i * 3 + 1]) * fm, lz = A0[i * 3 + 2] + (A1[i * 3 + 2] - A0[i * 3 + 2]) * fm; x = cC.x + lx * ca2 + lz * sa2; y = cC.y + ly; z = cC.z - lx * sa2 + lz * ca2; }
            if (b > 0) { const j = jA[i], a0 = oA[i * 3], b0 = oA[i * 3 + 1], c0 = oA[i * 3 + 2]; let a = a0 * SC, bb = b0 * SC, c = c0 * SC; if (rolA[i] === 1) { bb = (b0 * cb - c0 * sb) * SC; c = (c0 * cb + b0 * sb) * SC; } else if (rolA[i] === 2) a = (a0 + Math.sin(tq * 3.2 + i) * .25 * (Math.abs(a0) / 3)) * SC;
              const Jv = J[j], Rt = RT[j], Up = UPJ[j], Tg = TG[j], px = Jv.x + Rt.x * a + Up.x * bb + Tg.x * c, py = Jv.y + Rt.y * a + Up.y * bb + Tg.y * c, pz = Jv.z + Rt.z * a + Up.z * bb + Tg.z * c; if (b >= 1) { x = px; y = py; z = pz; } else { x += (px - x) * b; y += (py - y) * b; z += (pz - z) * b; } }
            if (dis > 0) { const h = pA[i], h3 = (h * 7.3) % 1, ax = vA[i * 3] * .6 + vBr.x * .5, ay = vA[i * 3 + 1] * .6 + vBr.y * .5, az = vA[i * 3 + 2] * .6 + vBr.z * .5, sp = 70 + 50 * h, bx = fwB.x * sp * .55, by = fwB.y * sp * .3 + 30 + h3 * 55, bz = fwB.z * sp * .55; x += ax * dd + (bx - ax) * k3; y += ay * dd + (by - ay) * k3; z += az * dd + (bz - az) * k3; }
            pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; }
          G.attributes.position.needsUpdate = true; return b > .5 ? J[0] : cC; } }; })();

    const AND = [], androide = (x, y, z, ry, pose, o) => { const a = Object.assign({ x, y, z, ry: ry || 0, pose: pose || 'quieto', e: 1, f: rnd() * 9, v: Math.floor(rnd() * 4), c: TINTES[Math.floor(rnd() * TINTES.length)], gira: 0, mira: 1 }, o || {}); a.col = new T.Color(a.c); AND.push(a); return a; };
    /* ---------- robots: cuerpo que flota, cabeza con visera de luz y dos brazos que saludan ---------- */
    const ROB = [], gRob = fusion(T, [[new T.TorusGeometry(.26, .045, 6, 16).rotateX(Math.PI / 2), 0x22e6ff, 1, o => o.position.y = .1], [ES(.33, 14, 10), 0xe9ecf4, 0, o => { o.position.y = .52; o.scale.y = .85; }], [CI(.2, .27, .5, 14), 0xd8dce8, 0, o => o.position.y = .98], [ES(.25, 14, 10), 0xf4f6fb, 0, o => o.position.y = 1.42],
      [B(.36, .1, .14), 0x22e6ff, 1, o => o.position.set(0, 1.45, .18)], [CI(.012, .012, .26, 5), 0x8088a0, 0, o => o.position.y = 1.78], [ES(.05, 8, 6), 0xff2d95, 1, o => o.position.y = 1.93], [B(.2, .14, .03), 0x39ff9c, 1, o => o.position.set(0, 1.0, .262)]]),
      gBra = fusion(T, [[CI(.055, .045, .42, 8), 0xd8dce8, 0, o => o.position.y = -.21], [ES(.078, 8, 6), 0x3a3d52, 0, o => o.position.y = -.45]]), TINTES = [0xffffff, 0xffd23f, 0xff7ab8, 0x58e0d0, 0xffa62b, 0xb9c4ff];
    /* público de carne y hueso (la familia de MSGAME, con esqueleto): se apunta aquí y se monta al llegar los modelos; `and` = androide que ocupa su sitio hasta entonces */
    const GENTE = [], persona = (x, y, z, ry, clip, m, alto, sA, sB, and) => { GENTE.push({ x, y, z, ry, clip, m, alto, sA, sB, and: and || null, G: null, mx: null }); };
    const robot = (x, y, z, e, modo) => { const r = { x, y, z, e: e || 1, modo: modo || 'saluda', f: rnd() * 9, ry: rnd() * TAU, c: TINTES[Math.floor(rnd() * TINTES.length)] }; ROB.push(r); androide(x, y, z, r.ry, r.modo, { e: .94 + (r.e - 1) * .4, c: r.c, gira: 1 }); };
    [-1, 1].forEach(sg => { for (let k = 0; k < 5; k++) robot(sg * (3.4 + rnd() * 4.6), y0E + .23, 30 - k * 12.5 + rnd() * 4, .85 + rnd() * .5, 'fiesta'); robot(sg * 3.3, y0E + .23, -29, 1.7, 'fiesta'); });
    ['saluda', 'feliz', 'emocion', 'emocion', 'saluda'].forEach((c, k) => { const a = .5 + k * TAU / 5; persona(PLAZA[0] + Math.cos(a) * 11.4, 3.5, PLAZA[1] + Math.sin(a) * 11.4, Math.atan2(Math.cos(a), Math.sin(a)), c, (k + 1) % 5, 1.7 - .04 * k, R.sK('plaza') - 120, R.sK('plazaFin') + 60); });
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU + rnd() * .3, r = 22 + rnd() * 16; robot(PLAZA[0] + Math.cos(a) * r, 0, PLAZA[1] + Math.sin(a) * r, 1 + rnd() * .6, k % 2 ? 'saluda' : 'apoya'); }
    /* v50.7 · androides a pie de calle bajo el viaducto del tramo vacío tras el taller (se guarda el azar y se devuelve: el resto no se mueve) */
    { const sv = rnd.g(), v = V3(0, 0, 0); for (let q = R.sK('taller') + 112, k = 0; q < R.sK('portal') - 20; q += 7.5, k++) { R.en(q, (k % 2 ? 1 : -1) * (4.4 + (k % 3) * 1.7), 0, v); robot(v.x, 0, v.z, .95 + (k % 4) * .12, ['saluda', 'apoya', 'saluda', 'baila'][k % 4]); } rnd.p(sv); }

    /* ---------- el mercado de farolillos (callejón a ras de suelo) y el taller de robots gigantes ---------- */
    const VAP = [], SOLD = [], GIG = {};
    { const zA = -206, zB = -26, X = -560, gP = fusion(T, [[B(3, 1, 1.3), 0x3a2d4a, 0, o => o.position.y = .5], [B(3.1, .08, 1.4), 0xff2d95, 2, o => o.position.y = 1.04], [B(3.4, .1, 2.1), 0xffffff, 0, o => { o.position.set(0, 2.7, -.3); o.rotation.x = .28; }], [B(3.4, .06, .1), 0xffffff, 2, o => o.position.set(0, 2.42, -1.32)], [B(.08, 2.6, .08), 0x8088a0, 0, o => o.position.set(-1.6, 1.3, .55)], [B(.08, 2.6, .08), 0x8088a0, 0, o => o.position.set(1.6, 1.3, .55)],
          [B(.5, .5, .5), 0xffa62b, 1, o => o.position.set(-.8, 1.3, .1)], [CI(.3, .22, .4, 10), 0xd8dce8, 0, o => o.position.set(.5, 1.25, 0)]]), PU = [], FAR = [], c = new T.Color();
      for (let z = zA; z < zB; z += 8.5) [-1, 1].forEach(sg => { if (rnd() < .2) return; const zz = z + rnd() * 3; PU.push([X + sg * 5.9, zz, sg]); halo(X + sg * 5.4, 2.1, zz, 3.4, [1, .7, .35], 0); if (rnd() < .75) robot(X + sg * (4.1 + rnd() * .5), 0, zz + (rnd() < .5 ? 2.4 : -2.4), .9 + rnd() * .4, rnd() < .5 ? 'saluda' : 'apoya'); if (rnd() < .5) VAP.push([X + sg * 3.3, .2, zz + 4, R.sK('mercado')]); });
      const Ip = inst(gP, mSol, PU.length); PU.forEach((p, k) => { pone(Ip, k, p[0], 0, p[1], p[2] > 0 ? Math.PI / 2 : -Math.PI / 2); Ip.setColorAt(k, c.set(NEON[k % 6])); });
      for (let z = zA + 4; z < zB + 6; z += 11) { let ym = 0; for (let j = 0; j < R.N; j++) { const q = R.P[j]; if (Math.abs(q.x - X) < 3 && Math.abs(q.z - z) < 5) ym = Math.max(ym, q.y); } const yb = Math.max(9, ym + 4.2) + rnd() * 1.6, n = 9;   /* siempre por encima de la vía, que aquí va a brincos */ for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1; FAR.push([X + u * 7.2, yb - (1 - u * u) * 1.5, z + Math.sin(k * 1.7) * .3, Math.abs(Math.round(z) + k) % 3]); } }
      const If = inst(fusion(T, [[ES(.3, 10, 8), 0xffffff, 2, o => o.scale.y = 1.25], [CI(.1, .1, .08, 8), 0x8088a0, 0, o => o.position.y = .4], [CI(.1, .1, .08, 8), 0x8088a0, 0, o => o.position.y = -.4]]), mSol, FAR.length), cf = [[1, .62, .25], [1, .3, .6], [.4, .9, 1]];
      FAR.forEach((f, k) => { pone(If, k, f[0], f[1], f[2]); If.setColorAt(k, c.setRGB(cf[f[3]][0], cf[f[3]][1], cf[f[3]][2])); halo(f[0], f[1], f[2], 2.3, cf[f[3]], 0); });
      /* taller: tuberías por arriba, andamio y el robot gigante (a la derecha), brazos soldadores (a la izquierda) */
      const TUB = [], gT = fusion(T, [[CI(.26, .26, 1, 10).rotateZ(Math.PI / 2), 0x3d6f7a, 0], [CI(.3, .3, .03, 10).rotateZ(Math.PI / 2), 0xffa62b, 1, o => o.position.x = .3], [CI(.3, .3, .03, 10).rotateZ(Math.PI / 2), 0xffa62b, 1, o => o.position.x = -.3]]);
      for (let z = -14; z < 128; z += 15.5) { if (z < 24 || z > 92) TUB.push([X, 10.4 + (Math.abs(Math.round(z)) % 3) * .8, z, 0, 15]); if (rnd() < .7) VAP.push([X + (rnd() < .5 ? 3.4 : -3.4), 9.6, z + 3, R.sK('taller')]); } TUB.push([X - 7.1, 7.6, 56, Math.PI / 2, 140]); TUB.push([X - 7.1, 8.5, 56, Math.PI / 2, 140]); TUB.push([X + 7.1, 8, -2, Math.PI / 2, 40]); TUB.push([X + 7.1, 8, 112, Math.PI / 2, 40]);
      const It = inst(gT, mSol, TUB.length); TUB.forEach((t, k) => pone(It, k, t[0], t[1], t[2], t[3], t[4], 1, 1));
      /* v50.7 · cada respiradero de vapor del taller tiene su boquilla colgada de arriba (antes el chorro salía de la nada y parecía un halo flotante) */
      { const gN = fusion(T, [[CI(.2, .2, 2.4, 8), 0x3d6f7a, 0, o => o.position.y = 10.6], [CI(.36, .24, .3, 10), 0xffa62b, 1, o => o.position.y = 9.5], [CI(.4, .4, .05, 10), 0xffa62b, 1, o => o.position.y = 9.36]]), nv = VAP.filter(q => q[1] > 5); if (nv.length) { const In = inst(gN, mSol, nv.length); nv.forEach((q, k) => pone(In, k, q[0], 0, q[2], 0)); } }
      /* el gigante en obras (a tu derecha): busto amarillo con reactor en el pecho, cabeza de casco con dos ojos enormes que te siguen y un brazo con pinza que se acerca */
      const G0 = new T.Group(); G0.position.set(X + 20, 0, 58); G0.rotation.y = -Math.PI / 2; CIU.add(G0); const am = 0xf5b81e, gr = 0x4a4f66, os2 = 0x23253a, AM = .42;
      G0.add(new T.Mesh(fusion(T, [[CI(5.2, 4.2, 7.5, 20), am, AM, o => { o.position.y = 5.2; o.scale.z = .72; }], [CI(4.4, 4.9, 2.2, 20), gr, 0, o => { o.position.y = .9; o.scale.z = .75; }], [ES(5.4, 20, 12), am, AM, o => { o.position.y = 8.6; o.scale.set(1.12, .5, .74); }],
        [new T.TorusGeometry(1.7, .32, 8, 28), os2, 0, o => o.position.set(0, 6, 3.55)], [CI(1.5, 1.5, .3, 24).rotateX(Math.PI / 2), 0x7ff3ff, 1, o => o.position.set(0, 6, 3.5)], [B(6.6, .35, .2), os2, 0, o => o.position.set(0, 3.2, 3.35)], [B(.5, .3, .25), 0xff4d4d, 1, o => o.position.set(-2.6, 8, 3.7)], [B(.5, .3, .25), 0x39ff9c, 1, o => o.position.set(-1.8, 8, 3.8)],
        [CI(1.5, 1.9, 1.7, 16), gr, 0, o => o.position.y = 10.6], [ES(2.3, 16, 12), gr, 0, o => o.position.set(-6.6, 8.6, 0)], [ES(2.3, 16, 12), gr, 0, o => o.position.set(6.6, 8.6, 0)], [CI(1.1, .9, 6, 12), am, AM, o => o.position.set(-6.9, 4.9, .3)], [ES(1.15, 12, 8), gr, 0, o => o.position.set(-6.9, 1.7, .3)],
        /* andamio */ [B(.4, 17, .4), gr, 0, o => o.position.set(-9.8, 8.5, -3.4)], [B(.4, 17, .4), gr, 0, o => o.position.set(9.8, 8.5, -3.4)], [B(.4, 17, .4), gr, 0, o => o.position.set(-9.8, 8.5, 3.6)], [B(20, .3, .4), gr, 0, o => o.position.set(0, 17, -3.4)], [B(.4, .3, 7.4), gr, 0, o => o.position.set(-9.8, 17, .1)], [B(.4, .3, 7.4), gr, 0, o => o.position.set(-9.8, 9, .1)], [B(20, .22, .22), 0xffa62b, 1, o => o.position.set(0, 17.3, -3.4)], [B(.22, .22, 7.4), 0xffa62b, 1, o => o.position.set(-9.8, 9.3, .1)]]), mSol));
      const cab = new T.Group(); cab.position.y = 13.6; G0.add(cab); const mOjo = MAT({ u: { uEm: { value: 1 } } });
      cab.add(new T.Mesh(fusion(T, [[ES(3.5, 24, 16), am, AM, o => o.scale.set(1.08, .92, 1)], [new T.SphereGeometry(3.56, 20, 10, Math.PI / 2 - 1.05, 2.1, 1.02, 1.0), os2, 0, o => { o.scale.set(1.08, .92, 1); }], [CI(1.05, 1.05, .9, 16).rotateZ(Math.PI / 2), gr, 0, o => o.position.set(-3.9, 0, 0)], [CI(1.05, 1.05, .9, 16).rotateZ(Math.PI / 2), gr, 0, o => o.position.set(3.9, 0, 0)],
        [CI(.07, .07, 3, 6), gr, 0, o => o.position.set(3.95, 2.2, 0)], [ES(.3), 0xff4d4d, 1, o => o.position.set(3.95, 3.8, 0)], [B(2.4, .5, .5), gr, 0, o => o.position.set(0, 3.2, .4)], [B(1.8, .22, .3), 0xffa62b, 1, o => o.position.set(0, 3.5, .5)]].concat([-2, -1, 0, 1, 2].map(i => [B(.3, .5, .2), 0x7ff3ff, .8, o => { o.position.set(i * .5, -1.9, 2.95 - Math.abs(i) * .1); }]))), mSol));
      cab.add(new T.Mesh(fusion(T, [[CI(.86, .86, .3, 22).rotateX(Math.PI / 2), 0x9ff4ff, 1, o => o.position.set(-1.35, -.35, 3.28)], [CI(.86, .86, .3, 22).rotateX(Math.PI / 2), 0x9ff4ff, 1, o => o.position.set(1.35, -.35, 3.28)], [CI(.36, .36, .34, 14).rotateX(Math.PI / 2), 0x10222c, 0, o => o.position.set(-1.35, -.35, 3.3)], [CI(.36, .36, .34, 14).rotateX(Math.PI / 2), 0x10222c, 0, o => o.position.set(1.35, -.35, 3.3)]]), mOjo));
      const hom = new T.Group(); hom.position.set(6.6, 8.6, 0); G0.add(hom); const cod = new T.Group(); cod.position.set(0, -6.4, 0); hom.add(cod); const pin = new T.Group(); pin.position.set(0, -6, 0); cod.add(pin);
      hom.add(new T.Mesh(fusion(T, [[CI(1.05, .9, 6.4, 12), am, AM, o => o.position.y = -3.2], [ES(1.3, 12, 8), gr, 0, o => o.position.y = -6.4]]), mSol)); cod.add(new T.Mesh(fusion(T, [[CI(.85, 1, 6, 12), am, AM, o => o.position.y = -3], [B(1.5, .3, 1.5), os2, 0, o => o.position.y = -1.2], [CI(.95, .95, .7, 12), gr, 0, o => o.position.y = -6]]), mSol));
      const dedo = sg => { const d = new T.Mesh(fusion(T, [[B(.34, 1.7, .5), gr, 0, o => o.position.y = -.85], [B(.3, .2, .46), 0xff2d95, 1, o => o.position.y = -1.75]]), mSol); d.position.set(sg * .55, -.3, 0); pin.add(d); return d; }, d1 = dedo(-1), d2 = dedo(1);
      Object.assign(GIG, { G0, cab, mOjo, hom, cod, pin, d1, d2, s: R.sK('taller') + 78, giro: 0 }); halo(X + 16.6, 13.4, 58, 16, [.35, .85, 1], 0); halo(X + 16.4, 6, 58, 9, [.35, .85, 1], 0); halo(X + 20, 17.6, 48.4, 6, [1, .6, .1], 3.3); halo(X + 20, 17.6, 67.6, 6, [1, .6, .1], 1.2);
      for (let k = 0; k < 2; k++) { const zz = 22 + k * 56, b = new T.Group(); b.position.set(X - 6.2, 0, zz); CIU.add(b); const a1 = new T.Group(); a1.position.y = 1.2; b.add(a1); const a2 = new T.Group(); a2.position.y = 3.2; a1.add(a2);
        b.add(new T.Mesh(fusion(T, [[CI(.8, 1, 1.2, 12), gr, 0, o => o.position.y = .6]]), mSol)); a1.add(new T.Mesh(fusion(T, [[B(.5, 3.2, .5), 0xff7a1c, 0, o => o.position.y = 1.6], [ES(.42, 10, 8), gr, 0, o => o.position.y = 3.2]]), mSol)); a2.add(new T.Mesh(fusion(T, [[B(.4, 2.8, .4), 0xff7a1c, 0, o => o.position.y = 1.4], [CI(.1, .2, .6, 8), gr, 0, o => o.position.y = 3]]), mSol));
        SOLD.push({ b, a1, a2, f: k * 2.1, x: X - 6.2, z: zz, tChis: 0 }); robot(X - 4.4, 0, zz + 3.2, 1.2, 'saluda'); }
      robot(X + 4.6, 0, 96, 1.5, 'fiesta'); robot(X + 4.4, 0, 30, 1.1, 'saluda'); }

    /* ---------- el portal de datos: aro de energía y túnel de ciberespacio sobre la bahía ---------- */
    const uPor = { value: 1 };
    { const yT = TUN.y - .35, len = TUN.x1 - TUN.x0, gT = new T.CylinderGeometry(TUN.r, TUN.r, len, 56, 1, true).rotateZ(Math.PI / 2).translate((TUN.x0 + TUN.x1) / 2, yT, TUN.z);
      const dentro = new T.Mesh(gT, sombra(`varying vec2 vU; void main(){ vU=uv; gl_Position=coloca(vec4(position,1.)); }`, `uniform float uLen; varying vec2 vU;
void main(){ float x=vU.y*uLen, a=vU.x, vel=uT*40.; vec2 q=vec2(a*44.,(x+vel)/2.3); vec2 id=floor(q), f=fract(q); vec3 pal=.5+.5*cos(6.283*(x*.011+uT*.17+vec3(0.,.33,.67)));
  float lin=max(smoothstep(.9,.98,f.x),smoothstep(.9,.98,f.y))*.5, cel=step(.9,h21(id))*(.5+.5*sin(uT*5.+h21(id+3.)*30.)), ray=pow(abs(sin(a*6.283*7.+sin((x+vel)*.045)*1.6)),46.), pul=exp(-fract((x+vel*1.5)/64.)*7.);
  vec3 c=vec3(.012,.0,.035)+pal*(lin*.5+cel*.85+ray*.6)+mix(pal,vec3(1.),.4)*pul*(.6+.9*uB.x); c*=.8+.45*uB.y; float bl=smoothstep(.86,1.,vU.y)+smoothstep(.1,0.,vU.y)*.5; c=mix(c,vec3(1.,.96,1.),bl*.8); gl_FragColor=vec4(c,1.); }`, { lado: T.BackSide, u: { uLen: { value: len } } })); dentro.frustumCulled = false; CIB.add(dentro);
      const fuera = new T.Mesh(gT, sombra(`varying vec2 vU; void main(){ vU=uv; gl_Position=coloca(vec4(position,1.)); }`, `uniform float uLen; varying vec2 vU; void main(){ float x=vU.y*uLen; float an=smoothstep(.12,.04,abs(fract(x/8.)-.5)*8.); vec3 c=vec3(.02,.022,.05)+mix(vec3(.1,.85,1.),vec3(1.,.2,.7),vU.y)*an*(.5+.5*exp(-fract(x/64.-uT*.6)*5.)); c=niebla(c,vD,vW.y); gl_FragColor=vec4(c,1.); }`, { u: { uLen: { value: len } } })); fuera.frustumCulled = false; CIU.add(fuera);
      const pz = []; [TUN.x0 - 1, TUN.x1 + 1].forEach(x => { pz.push([new T.TorusGeometry(TUN.r + 1, 1, 10, 56).rotateY(Math.PI / 2), 0x2c2e40, 0, o => o.position.set(x, yT, TUN.z)], [new T.TorusGeometry(TUN.r + 2.1, .16, 6, 56).rotateY(Math.PI / 2), 0x22e6ff, 1, o => o.position.set(x, yT, TUN.z)], [new T.TorusGeometry(TUN.r - .1, .14, 6, 56).rotateY(Math.PI / 2), 0xff2d95, 1, o => o.position.set(x, yT, TUN.z)]); halo(x, yT, TUN.z, 30, [.5, .3, 1], 0); });
      for (let x = TUN.x0 + 20; x < TUN.x1; x += 32) pz.push([B(1.2, yT - TUN.r, 1.2), 0x2c2e40, 0, o => o.position.set(x, (yT - TUN.r) / 2, TUN.z)]);
      W.add(new T.Mesh(fusion(T, pz), mSol));
      const gD = new T.CircleGeometry(TUN.r, 48).rotateY(-Math.PI / 2), mD = sombra(`varying vec2 vU; void main(){ vU=uv; gl_Position=coloca(vec4(position,1.)); }`, `uniform float uPor; varying vec2 vU;
void main(){ vec2 p=vU-.5; float r=length(p)*2., a=atan(p.y,p.x); float sw=sin(a*5.+r*13.-uT*5.)+sin(a*3.-r*8.+uT*3.2); vec3 c=mix(vec3(.1,.9,1.),vec3(1.,.2,.75),.5+.5*sin(r*6.-uT*2.)); float m=smoothstep(1.,.7,r)*(.42+.26*sw)+exp(-abs(r-.94)*16.)*1.1; gl_FragColor=vec4(c*m*uPor,1.); }`, { suma: true, lado: T.DoubleSide, u: { uPor } });
      [TUN.x0 - 1, TUN.x1 + 1].forEach(x => { const d = new T.Mesh(gD, mD); d.position.set(x, yT, TUN.z); d.renderOrder = 5; d.frustumCulled = false; W.add(d); });
      /* bloques de datos que vienen de frente por las paredes (los mueve el sombreado) y columnas de letras */
      const ND = 150, gC = B(1, 1, 1), aP = new Float32Array(ND * 4), aQ = new Float32Array(ND * 3), Ic = inst(gC, sombra(`attribute vec4 aP; attribute vec3 aQ; uniform vec4 uTu; varying vec3 vL; varying vec3 vQ;
void main(){ vL=position; vQ=aQ; float k=fract(aP.z-uT*aP.w); float an=aP.x+uT*.25*aQ.z, ca=cos(uT*aQ.y+aP.z*9.), sa=sin(uT*aQ.y+aP.z*9.); vec3 p=position*aQ.x; p=vec3(p.x*ca-p.y*sa,p.x*sa+p.y*ca,p.z); p=vec3(p.x,p.y*ca-p.z*sa,p.y*sa+p.z*ca);
  p+=vec3(uTu.x+uTu.w*k,uTu.y+sin(an)*aP.y,uTu.z+cos(an)*aP.y); gl_Position=coloca(vec4(p,1.)); }`, `varying vec3 vL; varying vec3 vQ; void main(){ vec3 a=abs(vL)*2.; float e=step(.84,max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)))); vec3 c=.5+.5*cos(6.283*(vQ.y*.21+uT*.1+vec3(0.,.33,.67))); gl_FragColor=vec4(c*(.12+e*1.25),1.); }`, { u: { uTu: { value: new T.Vector4(TUN.x0, yT, TUN.z, len) } } }), ND, CIB);
      for (let k = 0; k < ND; k++) { aP.set([rnd() * TAU, 3.4 + rnd() * 3.9, rnd(), .05 + rnd() * .09], k * 4); aQ.set([.35 + rnd() * .9, 1 + rnd() * 3, rnd() < .5 ? 1 : -1], k * 3); Ic.setMatrixAt(k, o3.matrix.identity()); }
      gC.setAttribute('aP', new T.InstancedBufferAttribute(aP, 4)); gC.setAttribute('aQ', new T.InstancedBufferAttribute(aQ, 3)); }

    /* ---------- la bahía: medusas de luz a la deriva y peces que saltan sobre la vía ---------- */
    const MED = [];
    { const gM = fusion(T, [[new T.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI * .56), 0xffffff, 0]].concat(Array.from({ length: 9 }, (_, k) => [B(.07, 2.6, .07), 0xffffff, 0, o => { const a = k / 9 * TAU; o.position.set(Math.cos(a) * .62, -1.25, Math.sin(a) * .62); }])));
      const Im = inst(gM, mH, 5); Im.renderOrder = 4; [[-300, 46, 310, 9], [-200, 52, 150, 7], [-150, 52, 345, 11], [-20, 44, 300, 8], [60, 38, 230, 6]].forEach((q, k) => { MED.push(q); Im.setColorAt(k, new T.Color(NEON[[1, 0, 2, 4, 1][k]])); }); MED.I = Im; }
    const pezG = (c1, c2) => { const tri = (pts) => { const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); return new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false }).translate(0, 0, -.03).rotateY(-Math.PI / 2); };   /* perfiles en (z, y) → de lado */
      return fusion(T, [[ES(1, 20, 14), c1, 0, o => o.scale.set(.42, .62, 1.5)], [ES(.5, 12, 8), c2, 0, o => { o.position.set(0, .32, .45); o.scale.set(.62, .7, 1); }], [ES(.42, 12, 8), c2, 0, o => { o.position.set(.1, .05, -.55); o.scale.set(.8, .9, 1.1); }], [ES(.1, 8, 6), 0x101020, 0, o => o.position.set(.3, .16, 1.1)], [ES(.1, 8, 6), 0x101020, 0, o => o.position.set(-.3, .16, 1.1)],
        [tri([[1.2, 0], [2.5, 1], [2.15, 0], [2.5, -1]]), c2, 0, o => o.scale.z = -1], [tri([[-.5, .5], [.2, 1.25], [.9, .45]]), c2, 0, o => o.scale.z = -1], [tri([[-.2, 0], [.5, .75], [.6, 0]]), c2, 0, o => { o.scale.z = -1; o.position.set(.36, -.2, .3); o.rotation.z = -1.9; }], [tri([[-.2, 0], [.5, .75], [.6, 0]]), c2, 0, o => { o.scale.z = -1; o.position.set(-.36, -.2, .3); o.rotation.z = 1.9; }]]); };
    const PEZ = [0, 1].map(k => ({ m: new T.Mesh(pezG([0xffffff, 0xffa62b, 0x22e6ff, 0xff7ab8][k], [0xff6a1c, 0xffffff, 0xff2d95, 0xfff27a][k]), mNeon), s: 0, lado: k % 2 ? 1 : -1, a: V3(0, 0, 0), b: V3(0, 0, 0), t0: 0, y: 0, sal: 0 }));
    { const ok = [], a = V3(0, 0, 0), b = V3(0, 0, 0), agua = (x, z) => z - mz(174 - 3 * Math.sin(x * .021), 240, ss(-226, -240, x)) > 5 && Math.hypot(x - TORRE[0], z - TORRE[1]) > 124; for (let s = R.sK('bahia'); s < R.sK('helice'); s += 4) { R.en(s, -14, 0, a); R.en(s + 5, 14, 0, b); if (agua(a.x, a.z) && agua(b.x, b.z)) ok.push(s); } PEZ.forEach((p, k) => { p.s = ok.length ? ok[Math.floor([.24, .74][k] * ok.length)] : R.sK('bahia') + 60 + k * 80; }); }
    PEZ.forEach(p => { p.m.visible = false; p.m.scale.setScalar(1.5); CIU.add(p.m); const k = PEZ.indexOf(p); p.esc = [1, .72][k]; R.en(p.s - [0, 5][k], -13 * p.lado, 0, p.a); R.en(p.s + [5, 9][k], [13, 11][k] * p.lado, 0, p.b); p.y = R.en(p.s, 0, 0).y + [4.6, 3.7][k]; p.a.y = p.b.y = -1; p.t0 = R.tDe(p.s) - 1.32; });

    /* ---------- tráfico: coches voladores por carriles a varias alturas, siempre lejos de la vía ---------- */
    const COCHES = [], gCo = fusion(T, [[B(1.9, .5, 4.4), 0xd8dce8, 0], [B(1.5, .42, 2.1), 0x23253a, 0, o => o.position.set(0, .44, .2)], [B(1.7, .08, 3.6), 0xffffff, 2, o => o.position.y = -.3], [B(1.5, .16, .1), 0xfff6d8, 1, o => o.position.set(0, .02, -2.22)], [B(1.6, .14, .1), 0xff2222, 1, o => o.position.set(0, .04, 2.22)]]);
    { const carril = (eje, c, alt, dir, lm, az) => { let ini = null; const lim = lm || (eje === 'x' ? [-700, 150] : [-940, 220]), seg = [], rz = az || rnd; for (let u = lim[0]; u <= lim[1] + 6; u += 6) { const x = eje === 'x' ? c : u, z = eje === 'x' ? u : c; let ok = u <= lim[1] && Math.hypot(x - TORRE[0], z - TORRE[1]) > 62 && !(Math.abs(x) < 24 && z > -150 && z < 60 && alt < 70) && !(Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 44 && alt < 78) && !(enCasa(x, z, 6) && alt < 104);
          if (ok) for (let i = 0; i < R.N; i += 5) { const p = R.P[i]; if ((p.x - x) ** 2 + (p.z - z) ** 2 + (p.y - alt) ** 2 < 17 * 17) { ok = false; break; } }
          if (ok && ini === null) ini = u; if (!ok && ini !== null) { if (u - 6 - ini > 90) seg.push([ini, u - 6]); ini = null; } }
        seg.forEach(sg => { const n = Math.max(1, Math.round((sg[1] - sg[0]) / 52)); for (let k = 0; k < n; k++) COCHES.push({ eje, c: c + dir * 2.4, alt: alt + rz() * 3, dir, a: sg[0], b: sg[1], u: sg[0] + (sg[1] - sg[0]) * (k + rz() * .7) / n, v: 13 + rz() * 12 }); }); };
      for (let i = -3; i <= 11; i += 1) { const x = -560 + 56 * i; carril('x', x, i % 2 ? 30 : 52, 1); carril('x', x, i % 2 ? 78 : 30, -1); } for (let j = -5; j <= 8; j += 1) { const z = -360 + 60 * j; carril('z', z, j % 2 ? 41 : 64, 1); carril('z', z, j % 2 ? 92 : 41, -1); }
      /* v50.7 · tráfico bajo (9-18 m) en las calles del tramo vacío tras el taller, con azar propio */
      { const r4 = semilla(7717); carril('x', -616, 9, 1, [20, 150], r4); carril('x', -616, 14, -1, [20, 150], r4); carril('x', -504, 10, 1, [20, 150], r4); carril('x', -504, 15, -1, [20, 150], r4); carril('z', 120, 11, 1, [-900, -300], r4); carril('z', 120, 16, -1, [-900, -300], r4); carril('z', 180, 12, 1, [-900, -300], r4); } }
    const ICo = inst(gCo, mSol, COCHES.length), cTmp = new T.Color(); COCHES.forEach((c, k) => ICo.setColorAt(k, cTmp.set(NEON[k % 7])));
    /* los que te acompañan en la bajada y los drones */
    const gDr = fusion(T, [[ES(.24, 10, 8), 0xc9cee0, 0], [B(1.1, .05, .09), 0x8088a0, 0, o => o.rotation.y = .785], [B(1.1, .05, .09), 0x8088a0, 0, o => o.rotation.y = -.785]].concat([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(q => [CI(.2, .2, .03, 12), 0x22e6ff, .7, o => o.position.set(q[0] * .39, .05, q[1] * .39)])).concat([[ES(.1, 8, 6), 0xff3030, 1, o => o.position.set(0, -.04, -.22)]]));
    const ND1 = 26, IDr = inst(gDr, mSol, ND1 + 9, W), DRON = Array.from({ length: ND1 }, (_, k) => ({ l: (rnd() - .5) * 5, h: -1 + rnd() * 3.6, f: rnd() * 9, k })), ICa = inst(gCo, mSol, 16, W); for (let k = 0; k < 12; k++) ICa.setColorAt(k, cTmp.set(NEON[[1, 0, 3, 2, 0, 1, 3, 6, 7, 2, 6, 7][k]]));   /* 0-3 escolta y cruce de la avenida; 4-9 los eventos de v50.6 */
    const sDr1 = R.sK('boca') + 6, sDr2 = R.sK('avenida') + 150, tDr2 = R.tDe(sDr2);

    /* ---------- modelos: androides articulados, aerocoches, tiburones, peces y gaviotas. Llegan después de montar; hasta entonces (o si fallan) queda lo sencillo ---------- */
    /* lo que solo se pinta en su tramo del viaje: [objeto, desde, hasta] en metros de vía */
    const ZONAS = [], zona = (o, a, b) => { ZONAS.push([o, a, b]); return o; };
    const MODS = raiz + 'packs/onride/cybertrip/modelos/', VIVE = [], MOD = {}, NEGRO = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); NEGRO.needsUpdate = true; tira.push(NEGRO);
    const VS_PBR = `varying vec2 vU; varying vec3 vN; varying vec3 vTi; uniform vec4 uOnda;
#include <common>
#include <skinning_pars_vertex>
void main(){ vU=uv; vTi=vec3(1.); float fa=0.;
#ifdef USE_INSTANCING_COLOR
  vTi=instanceColor;
#endif
#ifdef USE_INSTANCING
  fa=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;
#endif
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  transformed.x+=uOnda.x*sin(transformed.z*uOnda.y-uT*uOnda.z+fa)*smoothstep(uOnda.w,-uOnda.w,transformed.z);
  vN=normalW(objectNormal); gl_Position=coloca(vec4(transformed,1.)); }`;
    const FS_PBR = `uniform sampler2D uMap; uniform sampler2D uOrm; uniform sampler2D uEmi; uniform vec3 uCam; uniform vec4 uPar; uniform float uTin; varying vec2 vU; varying vec3 vN; varying vec3 vTi;
vec3 entorno(vec3 r){ float y=r.y; vec3 c=mix(vec3(.36,.09,.42),vec3(.05,.03,.17),smoothstep(0.,.5,y)); c=mix(c,vec3(.02,.03,.07),smoothstep(0.,-.4,y));
  c+=vec3(.2,.9,1.)*pow(max(dot(r,vec3(-.42,.8,.42)),0.),12.)*1.5+vec3(1.,.25,.7)*pow(max(dot(r,vec3(.74,.25,-.62)),0.),9.)*1.3;
  float a=atan(r.z,r.x)*4.5, k=floor(a); c+=(.5+.5*cos(6.283*(k*.37+vec3(0.,.33,.67))))*step(.55,h11(k+3.))*smoothstep(.2,.0,abs(y-.07))*smoothstep(.5,.3,abs(fract(a)-.5))*.8; return c; }
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 al=texture2D(uMap,vU).rgb; float lu=dot(al,vec3(.3,.6,.1)); al=mix(al*vTi,mix(al,al*vTi,smoothstep(.4,.72,lu)),uTin);
  vec3 orm=mix(vec3(1.,uPar.z,uPar.w),texture2D(uOrm,vU).rgb,uPar.x); float k1=max(dot(n,vec3(-.42,.8,.42)),0.), k2=max(dot(n,vec3(.74,.25,-.62)),0.), k3=max(-n.y,0.);
  vec3 luz=vec3(.14,.13,.24)+vec3(.30,.72,.95)*k1*.9+vec3(1.,.28,.66)*k2*.7+vec3(.5,.16,.5)*k3*.45; luz*=1.+.35*uB.x;
  vec3 v=normalize(vW-uCam), r=reflect(v,n); float fr=pow(1.-max(dot(-v,n),0.),4.), bri=1.-orm.g;
  vec3 c=al*luz*mix(.55,1.,orm.r)*(1.-orm.b*.8)+entorno(r)*(mix(vec3(.05),al,orm.b)*(bri*bri*1.5+orm.b*.5)+fr*bri*.45);
  c+=texture2D(uEmi,vU).rgb*uPar.y*(.8+.5*uB.y); c=niebla(c,vD,vW.y); if(uEsp<0.) c*=.5; gl_FragColor=vec4(c,1.); }`;
    /* o: map, orm, emi, gan (brillo de las luces propias), rug, met, tin (1 = el tinte de la instancia solo colorea la chapa clara), onda [amplitud, onda por metro, velocidad, hasta dónde llega] */
    const mPBR = o => sombra(VS_PBR, FS_PBR, { u: { uMap: { value: o.map || NEGRO }, uOrm: { value: o.orm || NEGRO }, uEmi: { value: o.emi || NEGRO }, uCam, uPar: { value: new T.Vector4(o.orm ? 1 : 0, o.gan === undefined ? 1.7 : o.gan, o.rug === undefined ? .5 : o.rug, o.met || 0) }, uTin: { value: o.tin || 0 }, uOnda: { value: new T.Vector4().fromArray(o.onda || [0, 0, 0, 1]) } } });
    const texM = f => { const t = new T.TextureLoader().load(MODS + f); t.flipY = false; if (op.R) t.anisotropy = Math.min(4, op.R.capabilities.getMaxAnisotropy()); tira.push(t); return t; };
    const crudo = t => { if (t) { t.encoding = T.LinearEncoding; t.needsUpdate = true; tira.push(t); } return t; };
    const cargaLib = () => T.GLTFLoader ? Promise.resolve() : new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = raiz + 'lib/gltf.js'; sc.onload = ok; sc.onerror = () => ko(new Error('gltf.js')); document.head.appendChild(sc); });
    const cargaMeshopt = () => window.MeshoptDecoder ? Promise.resolve() : new Promise(ok => { const sc = document.createElement('script'); sc.src = raiz + 'lib/meshopt.js?v=' + VER; sc.onload = sc.onerror = () => ok(); document.head.appendChild(sc); });   /* v50.6 · el robot riggeado y los clips de Mixamo van comprimidos con meshopt */
    const glb = f => new Promise((ok, ko) => { const Ld = new T.GLTFLoader(); if (window.MeshoptDecoder && Ld.setMeshoptDecoder) Ld.setMeshoptDecoder(window.MeshoptDecoder); Ld.load(MODS + f, ok, undefined, ko); });
    const unaMalla = g => { let m = null; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh && !m) m = o; }); const G = m.geometry; G.applyMatrix4(m.matrixWorld); return m; };

    /* --- androides: once piezas rígidas, cada una en su malla instanciada; el esqueleto se resuelve aquí cada fotograma y solo para los que tienes cerca (6 con todo el detalle, 46 en versión ligera) --- */
    const PARTES = ['pelvis', 'torso', 'cabeza', 'brazoP', 'anteP', 'brazoN', 'anteN', 'musloP', 'piernaP', 'musloN', 'piernaN'], PADRE = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9], PIV = PARTES.map(() => V3(0, 0, 0)), REL = PARTES.map(() => V3(0, 0, 0));
    const J = PARTES.map(() => [0, 0, 0]), ML = new T.Matrix4(), MG = PARTES.map(() => new T.Matrix4()), mRz = new T.Matrix4(), eu = new T.Euler(), qq = new T.Quaternion(), UNO = V3(1, 1, 1), vv = V3(0, 0, 0), ps = { dx: 0, dy: 0, dz: 0 }, BT = 6.4;
    const hh = (q, k, f) => { const x = Math.sin(q * 12.9898 + k * 78.233 + f * 3.7) * 43758.5453; return x - Math.floor(x); };
    const BAILE = [
      (a, w, b, sw) => { ps.dy = -b * .05; J[7][0] = J[9][0] = -.28 * b; J[8][0] = J[10][0] = .56 * b; J[3][0] = -2.5 + sw * .32; J[3][2] = .2; J[4][0] = -.5 - b * .45; J[5][0] = -2.5 - sw * .32; J[5][2] = -.2; J[6][0] = -.5 - (1 - b) * .45; J[1][1] = Math.sin(w * .5) * .3; J[2][0] = b * .16; },
      (a, w, b, sw) => { const s2 = Math.sin(w * .5); ps.dx = s2 * .1; ps.dy = -b * .03; J[0][2] = s2 * .1; J[1][2] = -s2 * .2; J[1][1] = s2 * .25; J[3][0] = -.45 + sw * .35; J[3][2] = .45; J[4][0] = -1.3; J[5][0] = -.45 - sw * .35; J[5][2] = -.45; J[6][0] = -1.3; J[7][2] = .1 + s2 * .08; J[9][2] = -.1 + s2 * .08; J[2][1] = -s2 * .2; },
      (a, w) => { const q = Math.floor(w / 1.6), k = ss(.72, 1, w / 1.6 - q), h = i => mz(hh(q, i, a.f), hh(q + 1, i, a.f), k); J[3][0] = -h(1) * 2.3; J[3][2] = h(2) * .8; J[4][0] = -h(3) * 1.7; J[5][0] = -h(4) * 2.3; J[5][2] = -h(5) * .8; J[6][0] = -h(6) * 1.7; J[2][1] = (h(7) - .5) * 1.2; J[1][1] = (h(8) - .5) * .7; J[1][2] = (h(9) - .5) * .25; J[7][0] = J[9][0] = -.15; J[8][0] = J[10][0] = .3; ps.dy = -.02; },
      (a, w, b) => { const k = (1 - b) * .4; ps.dy = b * .2 - k * .1; J[3][0] = J[5][0] = -2.85; J[3][2] = .28 + b * .12; J[5][2] = -.28 - b * .12; J[4][0] = J[6][0] = -.25; J[7][0] = J[9][0] = -k; J[8][0] = J[10][0] = 2 * k; J[2][0] = -.15; }];
    const POSE = {
      quieto(a, t) { J[3][2] = .1; J[5][2] = -.1; J[4][0] = J[6][0] = -.12; J[1][0] = Math.sin(t * 1.3 + a.f) * .02; },
      saluda(a, t, cerca) { POSE.quieto(a, t); if (cerca) { J[3][0] = -.2; J[3][2] = 2.55; J[4][0] = 0; J[4][2] = .5 * Math.sin(t * 9 + a.f); J[1][2] = -.06; } },
      baila(a, t) { const w = t * BT + a.f, b = Math.abs(Math.sin(w)); BAILE[a.v](a, w, b, Math.sin(w * 2)); },
      fiesta(a, t, cerca, fiesta) { if (fiesta) { const w = t * BT + a.f; BAILE[3](a, w, Math.abs(Math.sin(w))); } else POSE.saluda(a, t, cerca); },
      dj(a, t) { const b = Math.abs(Math.sin(t * BT)); ps.dy = -b * .03; J[5][0] = -1; J[5][2] = -.1; J[6][0] = -.7; J[3][0] = -2.6 + b * .4; J[3][2] = .15; J[4][0] = -.3; J[2][0] = b * .22; J[1][0] = .12; J[1][1] = Math.sin(t * .7) * .25; },
      barra(a, t) { J[3][0] = -1; J[3][2] = -.25; J[4][0] = -1.5 + Math.sin(t * 16 + a.f) * .13; J[5][0] = -1; J[5][2] = .25; J[6][0] = -1.5 + Math.sin(t * 16 + a.f + .5) * .13; J[1][1] = Math.sin(t * .6 + a.f) * .35; },
      sentado(a, t) { ps.dy = -.44; J[7][0] = J[9][0] = -1.5; J[8][0] = J[10][0] = 1.45; J[3][0] = J[5][0] = -.9; J[3][2] = .12; J[5][2] = -.12; J[4][0] = J[6][0] = -.9; J[1][0] = .14 + Math.sin(t * 1.1 + a.f) * .03; },
      camina(a) { const p = a.ph || 0; J[7][0] = Math.sin(p) * .5; J[9][0] = -Math.sin(p) * .5; J[8][0] = Math.max(0, Math.sin(p + 1.2)) * .8; J[10][0] = Math.max(0, -Math.sin(p + 1.2)) * .8; J[3][0] = -Math.sin(p) * .4; J[5][0] = Math.sin(p) * .4; J[4][0] = J[6][0] = -.3; J[3][2] = .08; J[5][2] = -.08; ps.dy = Math.abs(Math.cos(p)) * .02; },
      apoya(a, t, cerca) { J[1][0] = .3; J[2][0] = -.2; J[5][0] = -.75; J[5][2] = -.15; J[6][0] = -.9; if (cerca) { J[3][0] = -.3; J[3][2] = 2.5; J[4][2] = .5 * Math.sin(t * 9 + a.f); } else { J[3][0] = -.75; J[3][2] = .15; J[4][0] = -.9; } },
      juega(a, t) { J[3][0] = -1.1; J[4][0] = -.6 + Math.sin(t * 11 + a.f) * .16; J[5][0] = -1.1; J[6][0] = -.6 + Math.sin(t * 13 + a.f * 2) * .16; J[1][0] = .16; J[2][0] = .12; J[1][2] = Math.sin(t * 2 + a.f) * .05; },
      /* v50.6 · tareas: llevar una caja entre dos (camina + brazos al frente hacia la caja; a.lb = lado de la caja) y soldar agachado */
      carga(a, t) { POSE.camina(a); const lb = a.lb || 1; J[3][0] = J[5][0] = -.85; J[4][0] = J[6][0] = -.55; J[3][2] = lb > 0 ? .34 : 0; J[5][2] = lb > 0 ? 0 : -.34; J[1][0] = -.05; ps.dy = Math.abs(Math.cos(a.ph || 0)) * .008 - .02; },
      suelda(a, t) { ps.dy = -.27; J[7][0] = J[9][0] = -1.1; J[8][0] = J[10][0] = 1.4; J[1][0] = .5; J[2][0] = -.25; J[3][0] = -1.35; J[3][2] = .12; J[4][0] = -.4; J[5][0] = -.95; J[5][2] = -.2; J[6][0] = -.7 + Math.sin(t * 3 + a.f) * .08; },
      aplaude(a, t) { const c = Math.abs(Math.sin(t * 7 + a.f)) * .28; J[3][0] = J[5][0] = -1.25; J[3][2] = -.42 + c; J[5][2] = .42 - c; J[4][0] = J[6][0] = -1.05; ps.dy = Math.abs(Math.sin(t * 3.2 + a.f)) * .03; } };
    function posa(a, t, fiesta) { for (let k = 0; k < 11; k++) { J[k][0] = J[k][1] = J[k][2] = 0; } ps.dx = ps.dy = ps.dz = 0; const dx = posV.x - a.x, dz = posV.z - a.z, d = Math.hypot(dx, dz), cerca = d < 30;
      if (a.gira) { let da = Math.atan2(dx, dz) - a.ry; da = Math.atan2(Math.sin(da), Math.cos(da)); a.ry += da * .08; }
      (POSE[a.pose] || POSE.quieto)(a, t, cerca, fiesta);
      if (a.mira && d < 26) { let da = Math.atan2(dx, dz) - a.ry - J[1][1]; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < 1.9) { J[2][1] += cl(da, -1.15, 1.15); J[2][0] += cl(-Math.atan2(posV.y - a.y - 1.6 * a.e, d + .5), -.6, .5); } }
      mRz.compose(vv.set(a.x, a.y, a.z), qq.setFromEuler(eu.set(0, a.ry, 0)), UNO); if (a.e !== 1) mRz.scale(vv.set(a.e, a.e, a.e));
      for (let k = 0; k < 11; k++) { const j = J[k]; vv.copy(REL[k]); if (!k) { vv.x += ps.dx; vv.y += ps.dy; vv.z += ps.dz; } ML.compose(vv, qq.setFromEuler(eu.set(j[0], j[1], j[2], 'YXZ')), UNO); MG[k].multiplyMatrices(k ? MG[PADRE[k]] : mRz, ML); } }
    const tropa = (G, m, cap, padre) => { const I = G.map(g => { const i = inst(g, m, cap, padre || W); i.setColorAt(0, cR0); i.count = 0; return i; }); return { I, cap, n: 0 }; }, cR0 = new T.Color(1, 1, 1);
    const mete = (S0, a) => { const n = S0.n++; for (let k = 0; k < 11; k++) { S0.I[k].setMatrixAt(n, MG[k]); S0.I[k].setColorAt(n, a.col); } };
    const cierra = S0 => { for (let k = 0; k < 11; k++) { const i = S0.I[k]; i.count = S0.n; i.visible = S0.n > 0; if (S0.n) { i.instanceMatrix.needsUpdate = true; i.instanceColor.needsUpdate = true; } } };
    const CAND = [];
    VIVE.push((dt, t, s) => { const k = (s > sKin + 10 && s < sKout - 10) || !CIU.visible ? -1 : cl(Math.floor(s / 300), 0, TRAMOS.length - 1);   /* dentro del club no se ve la calle */
      if (k !== tramoAct) { if (tramoAct >= 0) TRAMOS[tramoAct].forEach(o => { o.visible = false; }); if (k >= 0) TRAMOS[k].forEach(o => { o.visible = true; }); tramoAct = k; } });
    VIVE.push((dt, t, s) => { for (let k = 0; k < ZONAS.length; k++) { const z = ZONAS[k]; z[0].visible = s > z[1] && s < z[2]; } });
    VIVE.push((dt, t, s) => { const A = MOD.and; if (!A) return; const fiesta = tt < tL + 2 || tt > tFre; CAND.length = 0; A.c.n = A.l.n = A.h.n = 0;
      for (let k = 0; k < AND.length; k++) { const a = AND[k]; if (a.pose === 'camina' || a.pose === 'carga') { const u = (t * a.vel + a.f * 5) % (2 * a.len), q = u < a.len ? u / a.len : 2 - u / a.len, sg = u < a.len ? 1 : -1; a.x = mz(a.xa, a.xb, q); a.z = mz(a.za, a.zb, q); a.ry = Math.atan2(sg * (a.xb - a.xa), sg * (a.zb - a.za)); a.ph = u * 4.4; if (a.pose === 'carga') a.lb = a.ox > 0 ? (Math.cos(a.ry) > 0 ? -1 : 1) : (Math.cos(a.ry) > 0 ? 1 : -1); }
        const dx = a.x - posV.x, dz = a.z - posV.z, dy = a.y - posV.y, d2 = dx * dx + dz * dz + dy * dy; if (a.holo) { if (d2 < 170 * 170 && CIU.visible) { posa(a, t * .5, fiesta); mete(A.h, a); } continue; }
        if (a.fuera || d2 > (GAFQ ? 60 * 60 : 82 * 82) || dx * fw.x + dz * fw.z < -24) continue;   /* gafas: los androides ligeros solo hasta 60 m */ a.d2 = d2; CAND.push(a); }
      if (CIU.visible) { CAND.sort((p, q) => p.d2 - q.d2); const capC = GAFQ ? 0 : s > sKin - 40 && s < sKout + 20 ? 3 : A.c.cap;   /* v53.19 · gafas: todos en versión ligera (el juego de detalle son 11 llamadas de dibujo aunque sea uno solo) */
          /* en el club el primer plano es el público de carne y hueso: menos androides de detalle */
        for (let k = 0; k < CAND.length; k++) { const a = CAND[k], S0 = a.d2 < 110 && A.c.n < capC ? A.c : A.l; if (S0.n >= S0.cap) break; posa(a, t, fiesta); mete(S0, a); } }
      cierra(A.c); cierra(A.l); cierra(A.h); });

    /* --- aves que vuelan (bandadas sobre la bahía y alrededor de la megatorre): cuerpo y alas con aleteo en el sombreado --- */
    const AVES = [], IAv = (() => { const ala = sg => { const g = new T.PlaneGeometry(1.25, .42, 4, 1).rotateX(-Math.PI / 2).translate(sg * .7, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)); p.setZ(i, p.getZ(i) * (1 - x * .42) - x * x * .22); } return g; };
      const g = fusion(T, [[ES(.5, 10, 8), 0xeef0f6, 0, o => o.scale.set(.2, .19, .62)], [ES(.5, 8, 6), 0xf6f7fb, 0, o => { o.position.set(0, .05, .34); o.scale.set(.15, .15, .2); }], [new T.ConeGeometry(.03, .16, 6).rotateX(Math.PI / 2), 0xffb02e, 0, o => o.position.set(0, .04, .5)], [new T.ConeGeometry(.12, .32, 4).rotateX(-Math.PI / 2), 0xd0d4de, 0, o => { o.position.set(0, .02, -.42); o.scale.y = .25; }], [ala(1), 0xdfe3ec, 0], [ala(-1), 0xdfe3ec, 0]]);
      const m = sombra(`attribute vec3 aC; varying vec3 vC; varying vec3 vN;
void main(){ float fa=instanceMatrix[3].x*.31+instanceMatrix[3].z*.17, x=abs(position.x), al=sin(uT*7.5+fa)*(.5+.3*sin(uT*.6+fa*3.)); vec3 p=position; p.y+=x*al*.62-x*x*.12*(1.-al); p.x*=1.-.16*abs(al)*step(.2,x);
  vC=aC*(1.-.45*smoothstep(.9,1.4,x)); vN=normalW(normalize(normal+vec3(-sign(position.x)*al*.5*step(.2,x),0.,0.))); gl_Position=coloca(vec4(p,1.)); }`, `varying vec3 vC; varying vec3 vN;
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 luz=vec3(.2,.19,.32)+vec3(.30,.72,.95)*max(n.y,0.)*.6+vec3(1.,.3,.7)*max(-n.y,0.)*.75; vec3 c=niebla(vC*luz,vD,vW.y); gl_FragColor=vec4(c,1.); }`, { lado: T.DoubleSide });
      for (let k = 0; k < 30; k++) { const tor = k >= 18; AVES.push({ cx: tor ? TORRE[0] : -210 + (k % 3) * 70, cz: tor ? TORRE[1] : 262 + (k % 2) * 30, r: tor ? 44 + rnd() * 40 : 26 + rnd() * 46, y: tor ? 50 + rnd() * 120 : 13 + rnd() * 16, w: (.16 + rnd() * .12) * (k % 2 ? 1 : -1), f: rnd() * TAU, e: 1.5 + rnd() * .7 }); }
      return inst(g, m, AVES.length); })();
    VIVE.push((dt, t) => { if (!CIU.visible || posV.z < -150) { IAv.visible = false; return; } IAv.visible = true; for (let k = 0; k < AVES.length; k++) { const q = AVES[k], a = q.f + t * q.w, sg = q.w > 0 ? 1 : -1; pone(IAv, k, q.cx + Math.cos(a) * q.r, q.y + Math.sin(t * .5 + q.f) * 2.2, q.cz + Math.sin(a) * q.r * .8, -a + (sg > 0 ? 0 : Math.PI), q.e, q.e, q.e, 0, -sg * .3); } IAv.instanceMatrix.needsUpdate = true; });

    /* --- carga --- */
    const BANCO = [], POSTE = [];   /* peces que saltan junto a la vía y postes con gaviotas */
    cargaLib().then(cargaMeshopt).then(() => Promise.all(['androide.glb', 'androide_lod.glb', 'aerocoche.glb', 'aerocoche_lod.glb', 'tiburon.glb', null, 'pez.glb', 'gaviota.glb', 'gente-1.glb', 'gente-2.glb', 'gente-3.glb', 'gente-4.glb', 'gente-5.glb', 'gente-clips.glb', '../../../racer/corredora.glb', '../../../racer/anim.glb', 'robot-rig.glb', '../../../wonderwalk/mixamo-clips.glb'].map(f => f ? glb(f).catch(e => { console.warn('CYBERTRIP · modelo', f, e); return null; }) : null))).then(L => { if (fin) return; const SU = T.SkeletonUtils || window.SkeletonUtils;
      if (L[0] && L[1]) { const m = mPBR({ map: texM('androide_color.jpg'), orm: texM('androide_orm.jpg'), emi: texM('androide_emis.jpg'), tin: 1 }), geo = g => PARTES.map(n => g.scene.getObjectByName(n).geometry), G0 = geo(L[0]), G1 = geo(L[1]);
        PARTES.forEach((n, k) => { PIV[k].copy(L[0].scene.getObjectByName(n).position); }); PARTES.forEach((n, k) => { REL[k].copy(PIV[k]); if (k) REL[k].sub(PIV[PADRE[k]]); });
        const GH = G1.map(g => { const h = g.clone(), n = h.attributes.position.count, c = new Float32Array(n * 3).fill(1); h.setAttribute('aC', new T.BufferAttribute(c, 3)); return h; });
        MOD.and = { c: tropa(G0, m, 6), l: tropa(G1, m, 46), h: tropa(GH, mH, 4, CIU) }; MOD.and.h.I.forEach(i => { i.renderOrder = 4; }); IR.visible = IB.visible = false; }
      if (L[2] && L[3]) { const m = mPBR({ map: texM('aerocoche_color.jpg'), orm: texM('aerocoche_orm.jpg'), emi: texM('aerocoche_emis.jpg'), tin: 1, gan: 2.2 }), pre = g => { const q = unaMalla(g).geometry; q.rotateY(Math.PI); q.translate(0, -.62, 0); return q; }, g0 = pre(L[2]), g1 = pre(L[3]);
        ICa.geometry = g0; ICa.material = m; const I = inst(g1, m, 40); I.setColorAt(0, cR0); I.count = 0; MOD.coches = I; }   /* el tráfico lejano sigue siendo de cajas; los 40 coches más próximos pasan a ser aerocoches */
      if (L[4]) { const g = L[4]; g.scene.traverse(o => { if (o.isMesh) { o.material = mPBR({ map: crudo(o.material.map), rug: .32 }); o.frustumCulled = false; } });   /* el tiburón se baja una vez; el segundo es un clon con su esqueleto */
        [g.scene, SU && SU.clone ? SU.clone(g.scene) : null].forEach(sc => { if (!sc) return; const G = new T.Group(); G.add(sc); G.scale.setScalar(.36); G.visible = false; CIU.add(G); const mx = new T.AnimationMixer(sc); if (g.animations[0]) mx.clipAction(g.animations[0]).play(); (MOD.tib = MOD.tib || []).push({ G, mx }); }); }
      if (MOD.tib && MOD.tib.length) PEZ.forEach((p, k) => { p.m.visible = false; p.m = MOD.tib[k % MOD.tib.length].G; p.tib = MOD.tib[k % MOD.tib.length]; p.m.scale.setScalar(.36 * p.esc); });
      if (L[6]) { const m0 = unaMalla(L[6]), g = m0.geometry; g.computeBoundingBox(); const b = g.boundingBox; g.translate(0, -(b.min.y + b.max.y) / 2, 0); const I = inst(g, mPBR({ map: crudo(m0.material.map), rug: .3, gan: 3.4, onda: [.035, 9, 16, .34] }), BANCO.length); I.visible = false; MOD.banco = I; }
      if (L[7]) { const m0 = unaMalla(L[7]), g = m0.geometry; g.computeBoundingBox(); const b = g.boundingBox, e = .8 / (b.max.y - b.min.y); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(e, e, e); const I = inst(g, mPBR({ map: crudo(m0.material.map), rug: .6 }), POSTE.length); MOD.gav = I; POSTE.forEach((p, k) => pone(I, k, p[0], p[1], p[2], p[3])); zona(I, sBah - 260, sHel + 260); }
      /* el público: cada persona es un clon con su esqueleto y su mezclador; las animaciones son las de Mevi (mismo esqueleto) */
      if (SU && SU.clone && L[13] && L[13].animations.length) { const CL = L[13],  MATS = [], CLIPS = {}, v1 = V3(0, 0, 0), v2 = V3(0, 0, 0);
        const clipDe = nom => { if (CLIPS[nom]) return CLIPS[nom]; const c0 = T.AnimationClip.findByName(CL.animations, nom) || CL.animations[0], c = c0.clone(); c.tracks = c.tracks.filter(tr => /\.quaternion$/.test(tr.name)); return (CLIPS[nom] = c); };   /* solo los giros: la cadera de cada cuerpo se queda a su altura */
        GENTE.forEach(p => { const g = L[8 + p.m]; if (!g) return; if (!MATS[p.m]) { let mp = null; g.scene.traverse(o => { if (o.isMesh) { if (!mp) mp = o.material.map; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); } });   /* la familia viene sin normales */ MATS[p.m] = mPBR({ map: crudo(mp), rug: .75, gan: 2.1 }); }
          const sc = SU.clone(g.scene), G = new T.Group(); sc.traverse(o => { if (o.isMesh) { o.material = MATS[p.m]; o.frustumCulled = false; } }); G.add(sc); G.updateMatrixWorld(true);
          const B = n => sc.getObjectByName('mixamorig' + n), cab = B('HeadTop_End') || B('Head'), pie = B('LeftToeBase') || B('LeftFoot'), hip = B('Hips'); if (!cab || !pie || !hip) return;
          cab.getWorldPosition(v1); pie.getWorldPosition(v2); const corto = !B('HeadTop_End'), e = p.alto * (corto ? .83 : 1) / Math.max(.01, v1.y - v2.y); sc.scale.multiplyScalar(e); sc.position.y = -v2.y * e + (corto ? .09 : 0);   /* sin hueso de coronilla ni de puntera se mide de la cabeza al tobillo */ G.position.set(p.x, p.y, p.z); G.rotation.y = p.ry; CIU.add(G);
          const mx = new T.AnimationMixer(sc), ac = mx.clipAction(clipDe(p.clip)); ac.play(); ac.time = rnd() * 3; G.visible = false; p.G = G; p.mx = mx; if (p.and) p.and.fuera = 1; }); }
      try { SUk = SU; montaRR(L); } catch (e) { console.warn('CYBERTRIP · robots riggeados', e); }
      /* la corredora (packs/racer, la misma del juego): cuerpo y peinado comparten esqueleto; corre con «Sprint_Loop» */
      if (SU && L[14] && L[15]) { try { const hazCor = () => { const cor = SU.clone(L[14].scene), mats = new Map(); let cuerpo = null, pelo = null;
          cor.traverse(o => { if (!o.isSkinnedMesh) return; o.frustumCulled = false; if (/Superhero/i.test(o.name)) cuerpo = o; else if (/Hair/i.test(o.name)) pelo = o; const mp = o.material.map; let m = mats.get(mp); if (!m) { m = mPBR({ map: crudo(mp), rug: .6, gan: 3.3 }); mats.set(mp, m); } o.material = m; });
          /* su ropa de correr (camiseta y mallas cian, zapatillas blancas) se pinta sobre el cuerpo según los huesos, como en el juego */
          if (cuerpo) { const geo = cuerpo.geometry, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, nb = cuerpo.skeleton.bones.map(b => b.name), n = si.count, aT = new Float32Array(n), aZ = new Float32Array(n), esT = nb.map(q => /^(pelvis|spine_0\d|thigh_|calf_|clavicle_)/.test(q)), esZ = nb.map(q => /^(foot_|ball_)/.test(q)), ia = si.array, wa = sw.array, wn = sw.normalized ? (wa instanceof Uint8Array ? 255 : wa instanceof Uint16Array ? 65535 : 1) : 1;
            for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const b = ia[i * 4 + k], w = wa[i * 4 + k] / wn; if (esT[b]) aT[i] += w; if (esZ[b]) aZ[i] += w; } geo.setAttribute('aTraje', new T.BufferAttribute(aT, 1)); geo.setAttribute('aZapa', new T.BufferAttribute(aZ, 1));
            cuerpo.material = sombra(VS_PBR.replace('varying vec2 vU;', 'attribute float aTraje; attribute float aZapa; varying float vTr; varying float vZa; varying vec2 vU;').replace('void main(){ vU=uv;', 'void main(){ vU=uv; vTr=aTraje; vZa=aZapa;'),
              FS_PBR.replace('varying vec2 vU;', 'varying float vTr; varying float vZa; varying vec2 vU;').replace('vec3 al=texture2D(uMap,vU).rgb;', 'vec3 al=texture2D(uMap,vU).rgb; { float lt=dot(al,vec3(.299,.587,.114)); al=mix(al,vec3(.05,.62,.9)*(.45+lt*.9),smoothstep(.42,.6,vTr)); al=mix(al,vec3(.95,.95,.97)*(.55+lt*.5),smoothstep(.4,.6,vZa)); }'), { u: cuerpo.material.uniforms }); }
          const rp = cor.getObjectByName('pelo'); if (rp) rp.traverse(o => { if (o.isBone) o.name += '_pelo'; }); if (cuerpo && pelo) pelo.bind(cuerpo.skeleton, pelo.bindMatrix);
          const clip = T.AnimationClip.findByName(L[15].animations, 'Sprint_Loop') || L[15].animations[0], G = new T.Group(); cor.updateMatrixWorld(true); const caja = new T.Box3().setFromObject(cor), alto = caja.max.y - caja.min.y; if (alto > .2) cor.scale.multiplyScalar(1.72 / alto);
          G.add(cor); /* su estela de luz en el suelo */ G.add(new T.Mesh(fusion(T, [[B(.34, .02, 3.4), 0x22e6ff, 1, o => o.position.set(-.16, .01, -2)], [B(.2, .02, 2.2), 0xff2d95, 1, o => o.position.set(.2, .01, -1.5)]]), mSol)); G.visible = false; CIU.add(G); const mx = new T.AnimationMixer(cor), ac = mx.clipAction(clip); ac.play(); return { G, mx, ac }; }, c0 = hazCor(); COR.G = c0.G; COR.mx = c0.mx; COR.extra = [hazCor(), hazCor()]; COR.extra.forEach((q, k) => { q.ac.time = .21 + k * .17; }); } catch (e) { console.warn('CYBERTRIP · corredora', e); } }
    }).catch(e => console.warn('CYBERTRIP · modelos', e));
    /* la corredora de MSGAME corre por la acera de la calle del taller, en tu mismo sentido: sales tras ella, la alcanzas a media calle y la dejas atrás.
       z = COR.z0 + COR.v × (segundos desde que entras en la calle); va por tu derecha, a COR.lat metros de la vía */
    const COR = { G: null, mx: null, extra: [], lat: -2.2, v: 4, z0: 24, tA: R.tK('taller'), zA: -46, zB: 150, luz: null };   /* v50.6 · por la izquierda de la vía, a 4,5 m/s: la ves desde ≈ 98 s y la alcanzas hacia 105 s; dos más (carriles y tiempos distintos) detrás y delante */
    const CORS = [[-2.2, 4, 24], [-3.4, 4.3, -10], [-2, 4.8, 62]];
    VIVE.push((dt, t, s) => { if (!COR.G) return; [{ G: COR.G, mx: COR.mx }].concat(COR.extra).forEach((q, k) => { const c = CORS[k], z = c[2] + c[1] * (tt - COR.tA), on = CIU.visible && z > COR.zA && z < COR.zB && (-560 - c[0] - posV.x) ** 2 + (z - posV.z) ** 2 < 52 * 52; q.G.visible = on; if (!on) return; q.G.position.set(-560 - c[0], .02, z); q.mx.update(dt); }); });
    VIVE.push((dt, t, s) => { for (let k = 0; k < GENTE.length; k++) { const p = GENTE[k]; if (!p.G) continue; const on = CIU.visible && s > p.sA && s < p.sB; p.G.visible = on; if (on) p.mx.update(dt); } });

    /* --- la bahía: postes con gaviotas junto a la vía y un banco de peces que salta a tu paso --- */
    const esAgua = (x, z) => { const c = mz(174 - 3 * Math.sin(x * .021), 240, ss(-226, -240, x)); return z - c > 4 && Math.hypot(x - TORRE[0], z - TORRE[1]) - 118 > 4; }, sBah = R.sK('bahia'), sHel = R.sK('helice');
    { const v = V3(0, 0, 0), PZ = [];
      for (let s = sBah + 12, k = 0; s < sHel - 6; s += 19, k++) { const sg = k % 2 ? 1 : -1; R.en(s, sg * 3.6, 0, v); const top = v.y - 2.1; if (top < .8) continue; PZ.push([v.x, top, v.z]); POSTE.push([v.x, top + .04, v.z, R.rumbo(s) - sg * 1.05]); halo(v.x, top - .3, v.z, 1.5, NV[k % 3], 0); }
      const Ip = inst(fusion(T, [[CI(.15, .2, 1, 10).translate(0, -.5, 0), 0x3a3d52, 0]]), mSol, PZ.length), Ic = inst(fusion(T, [[CI(.27, .24, .09, 12).translate(0, -.045, 0), 0x2c2e40, 0], [new T.TorusGeometry(.2, .03, 6, 16).rotateX(Math.PI / 2).translate(0, -.3, 0), 0x22e6ff, 1]]), mSol, PZ.length);
      PZ.forEach((p, k) => { pone(Ip, k, p[0], p[1], p[2], 0, 1, p[1] + 3, 1); pone(Ic, k, p[0], p[1], p[2]); }); zona(Ip, sBah - 260, sHel + 260); zona(Ic, sBah - 260, sHel + 260);
      /* saltos puntuales: cada 45 m o más, uno o dos peces a la vez, cada uno con su lado, su distancia, su tamaño y su arco; junto a un tiburón, solo uno */
      { const cand = []; for (let k = 0; k < 90; k++) { const s = sBah + 30 + rnd() * (sHel - sBah - 70), l = (rnd() < .5 ? -1 : 1) * (3.2 + rnd() * 9), l2 = l + (rnd() - .5) * 4, av = (9 + rnd() * 7) * (rnd() < .75 ? 1 : -1); if (Math.abs(l2) < 3) continue; R.en(s, l, 0, v); const a = v.clone(), hV = Math.max(2.2, R.en(s, 0, 0).y - 1.1 + rnd() * 2); R.en(s + av, l2, 0, v); if (esAgua(a.x, a.z) && esAgua(v.x, v.z)) cand.push({ s, l, a, b: v.clone(), h: hV, e: 3 + rnd() * 2.6, dur: .95 + hV * .1, ant: 26 + Math.abs(l) * 1.4, u: -1, hecho: 0 }); }
        cand.sort((x, y) => x.s - y.s); let sU = -1e9; cand.forEach(q => { if (q.s - sU < 45) return; sU = q.s; BANCO.push(q); const par = cand.find(r => r !== q && r.s > q.s + 3 && r.s < q.s + 11 && r.l * q.l < 0); if (par && !PEZ.some(p => Math.abs(p.s - q.s) < 75)) { par.dur = q.dur + .2; BANCO.push(par); } }); }
    }
    VIVE.push((dt, t, s, corre) => { const I = MOD.banco, on = CIU.visible && s > sBah - 90 && s < sHel + 60; if (MOD.tib) MOD.tib.forEach(q => { if (q.G.visible) q.mx.update(dt * 1.6); }); if (!I) return; I.visible = on; if (!on) return;
      for (let k = 0; k < BANCO.length; k++) { const q = BANCO[k], d = q.s - s; if (d > q.ant + 15) q.hecho = 0; if (q.u < 0 && !q.hecho && d <= q.ant && d > q.ant - 14) { q.u = 0; q.hecho = 1; }
        if (q.u < 0) { pone(I, k, 0, -9, 0, 0, 0); continue; } const u0 = q.u, u = Math.min(u0, 1);
        v3.lerpVectors(q.a, q.b, u); const dx = q.b.x - q.a.x, dz = q.b.z - q.a.z, hz = Math.hypot(dx, dz); pone(I, k, v3.x, -.3 + 4 * u * (1 - u) * q.h, v3.z, Math.atan2(dx, dz), q.e, q.e, q.e, -Math.atan2(4 * (1 - 2 * u) * q.h, hz)); luz(v3.x, -.3 + 4 * u * (1 - u) * q.h, v3.z, 3, .5, .85, 1);
        if (corre && u0 === 0 && SN) SN.soplo(.25, 1400, 500, .05, q.l > 0 ? .6 : -.6); if (corre && u0 === 0) chispa(9, q.a.x, .1, q.a.z, () => [(rnd() - .5) * 2.4, 2.5 + rnd() * 3, (rnd() - .5) * 2.4], [.5, .85, 1], .9, .7, 1, 0);
        q.u += dt / q.dur; if (q.u >= 1) { if (corre) chispa(9, q.b.x, .1, q.b.z, () => [(rnd() - .5) * 2.4, 2.5 + rnd() * 3, (rnd() - .5) * 2.4], [.5, .85, 1], .9, .7, 1, 0); q.u = -1; } }
      I.instanceMatrix.needsUpdate = true; });

    /* ---------- interiores: el club y el megabloque. Paredes, suelos y techos propios (por fuera se ven las cáscaras de la ciudad) ---------- */
    const STO = [], FAROLES = [];
    const mMuro = sombra(`attribute vec3 aC; attribute float aE; varying vec3 vC; varying float vE; varying vec3 vNl; varying vec3 vPl;
void main(){ vC=aC; vE=aE; vNl=normal; vPl=position; gl_Position=coloca(vec4(position,1.)); }`, `uniform vec3 uCam; varying vec3 vC; varying float vE; varying vec3 vNl; varying vec3 vPl;
void main(){ vec3 c;
  if(vE<.5){ float u=abs(vNl.x)>.5?vPl.z:vPl.x, v=vPl.y; vec2 q=vec2(u,v)/3., f=fract(q), id=floor(q); float mar=smoothstep(0.,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    c=vC*(.5+.5*h21(id))*(.35+.65*mar); float su=u/8., k=floor(su), tv=smoothstep(.07,.02,abs(fract(su)-.5)); vec3 pal=.5+.5*cos(6.283*(h11(k*.37)+uT*.03+vec3(0.,.33,.67)));
    c+=pal*tv*(.22+.9*exp(-fract(v/16.-uT*.7-h11(k))*4.)*(.5+uB.x)); }
  else if(vE<1.5){ vec2 q=vPl.xz/1.6, f=fract(q), id=floor(q); float mar=smoothstep(0.,.04,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); c=vC*(.55+.45*h21(id))*(.4+.6*mar); c+=uNc*pow(1.-abs(normalize(vW-uCam).y),4.)*.3; }
  else { vec2 q=vPl.xz/4., f=fract(q), id=floor(q); float vg=smoothstep(.1,.04,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); c=vC*.5+vC*vg*1.2; vec3 pal=.5+.5*cos(6.283*(h21(id)+uT*.05+vec3(0.,.33,.67)));
    c+=pal*step(.6,h21(id+3.))*smoothstep(.16,.05,length(f-.5))*(.5+.5*sin(uT*3.+h21(id)*40.))*(.6+uB.y); }
  c=mix(c,uNc*.6,nbF(vD)*.7); gl_FragColor=vec4(c,1.); }`, { lado: T.DoubleSide, u: { uCam } });
    const pared = (x0, z0, x1, z1, y0, y1, col, tipo) => [new T.PlaneGeometry(Math.hypot(x1 - x0, z1 - z0), y1 - y0), col, tipo || 0, o => { o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.rotation.y = Math.atan2(-(z1 - z0), x1 - x0); }];
    const losa = (x0, z0, x1, z1, y, col, tipo) => [new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), col, tipo, o => o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2)];
    const cartel = (txt, c1, c2, w, h) => { const t = lienzo(T, 1024, 256, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 150px ' + FUENTE; x.shadowColor = c1; x.shadowBlur = 40; x.fillStyle = c1; x.fillText(txt, 512, 136); x.shadowBlur = 8; x.shadowColor = c2; x.fillStyle = '#fff'; x.fillText(txt, 512, 132); }, tira, true);
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); m.renderOrder = 2; return m; };
    const mRayo = sombra(`varying vec3 vCo; varying vec2 vU; void main(){ vCo=vec3(1.); vU=uv;
#ifdef USE_INSTANCING_COLOR
  vCo=instanceColor;
#endif
  gl_Position=coloca(vec4(position,1.)); }`, `uniform float uOp; varying vec3 vCo; varying vec2 vU; void main(){ gl_FragColor=vec4(vCo*uOp*(.6+.4*uB.x)*(1.-nbF(vD)*.5),1.); }`, { suma: true, lado: T.DoubleSide, u: { uOp: { value: .55 } } });
    const mCono = sombra(`varying vec3 vCo; varying vec2 vU; void main(){ vCo=vec3(1.); vU=uv;
#ifdef USE_INSTANCING_COLOR
  vCo=instanceColor;
#endif
  gl_Position=coloca(vec4(position,1.)); }`, `varying vec3 vCo; varying vec2 vU; void main(){ float a=pow(vU.y,1.6)*.2; gl_FragColor=vec4(vCo*a*(.55+.6*uB.x),1.); }`, { suma: true, lado: T.DoubleSide });
    const GK = new T.Group(), GB = new T.Group(), instK = (g, m, n) => inst(g, m, n, GK), instB = (g, m, n) => inst(g, m, n, GB); CIU.add(GK, GB);
    const CLB = { FL: 2.4, CE: 30, x0: CLUB.x0 + 2.15, x1: CLUB.x1 - 2.15, z0: CLUB.z0 + 2.15, z1: CLUB.z1 - 2.15, bx: -318, by: 18, bz: -360 }, sClub = R.sK('club'), sClubFin = R.sK('clubFin');
    { const q = CLB, FL = q.FL, CE = q.CE, mu = 0x241a44, pz = [], d0 = -366.5, d1 = -353.5, hp = 13.3;
      /* cáscara interior */
      const mz_ = [pared(q.x0, q.z1, q.x1, q.z1, 0, CE, mu), pared(q.x0, q.z0, q.x1, q.z0, 0, CE, mu), losa(q.x0, q.z0, q.x1, q.z1, CE, 0x1a1436, 2)];
      [q.x0, q.x1].forEach(x => mz_.push(pared(x, q.z0, x, d0, 0, CE, mu), pared(x, d1, x, q.z1, 0, CE, mu), pared(x, d0, x, d1, hp, CE, mu), pared(x, d0, x, d1, 0, FL, 0x0c0a18)));
      GK.add(new T.Mesh(fusion(T, mz_), mMuro));
      /* pista de baile: baldosas de luz que cambian con el compás y ondas desde el centro */
      const pista = new T.Mesh(new T.PlaneGeometry(q.x1 - q.x0, q.z1 - q.z0).rotateX(-Math.PI / 2), sombra(`void main(){ gl_Position=coloca(vec4(position,1.)); }`, `uniform vec3 uCam;
void main(){ vec2 p=vW.xz, qd=p/2., id=floor(qd), f=fract(qd); float b=floor(uT*2.037), h=h21(id+b*7.), on=step(.45,h21(id*1.3+b)); vec3 col=.5+.5*cos(6.283*(h+vec3(0.,.33,.67)));
  float mar=smoothstep(.02,.07,f.x)*smoothstep(.98,.93,f.x)*smoothstep(.02,.07,f.y)*smoothstep(.98,.93,f.y), r=length(p-vec2(-318.,-360.)), ola=exp(-fract(r/15.-uT*1.02)*5.);
  vec3 c=vec3(.012,.01,.03)+col*mar*(on*.5+.1+ola*.55)*(.5+.9*uB.x); c+=uNc*pow(1.-abs(normalize(vW-uCam).y),4.)*.35; c=mix(c,uNc*.6,nbF(vD)*.7); gl_FragColor=vec4(c,1.); }`, { u: { uCam } })); pista.position.set((q.x0 + q.x1) / 2, FL, (q.z0 + q.z1) / 2); GK.add(pista);
      /* la gran pantalla del escenario: anillos, barras que siguen la música y trama de puntos de luz */
      const pan = new T.Mesh(new T.PlaneGeometry(54, 20), sombra(`varying vec2 vU; void main(){ vU=uv; gl_Position=coloca(vec4(position,1.)); }`, `varying vec2 vU;
void main(){ vec2 p=(vU-.5)*vec2(2.7,1.); float r=length(p), a=atan(p.y,p.x); vec3 pal=.5+.5*cos(6.283*(r*.9-uT*.25+vec3(0.,.33,.67)));
  float an=fract(r*3.2-uT*.9-uB.x*.25), ani=smoothstep(0.,.1,an)*smoothstep(.42,.12,an), ray=pow(abs(sin(a*6.+uT*.7)),18.)*smoothstep(.1,.5,r);
  float bi=floor(vU.x*36.), bf=fract(vU.x*36.), hb=h11(bi*.37), lv=.1+.9*clamp(mix(uB.x,mix(uB.y,uB.z,step(.66,hb)),step(.33,hb))*(.55+.8*h11(bi))+.16*sin(uT*5.*hb+bi),0.,1.)*.55;
  float bar=step(vU.y,lv)*step(.15,bf)*step(bf,.85); vec3 c=pal*(ani*(.45+.9*uB.x)+ray*.4)+mix(vec3(.1,.9,1.),vec3(1.,.2,.7),vU.y/.55)*bar*.9;
  vec2 g=fract(vU*vec2(162.,60.)); c*=smoothstep(.5,.2,length(g-.5))*1.5; c*=.85+.15*sin(vU.y*300.+uT*20.); gl_FragColor=vec4(c*(1.-nbF(vD)*.5),1.); }`)); pan.position.set(q.bx, FL + 13.4, q.z0 + .35); GK.add(pan); halo(q.bx, FL + 13, q.z0 + 3, 60, [.5, .25, .8], 0);
      /* escenario, cabina, altavoces */
      const osc = 0x1b1730, gr = 0x34364a;
      pz.push([B(42, 1.8, 11), osc, 0, o => o.position.set(q.bx, FL + .9, q.z0 + 6)], [B(42, .1, .1), 0xff2d95, 1, o => o.position.set(q.bx, FL + 1.78, q.z0 + 11.55)], [B(42, .1, .1), 0x22e6ff, 1, o => o.position.set(q.bx, FL + .2, q.z0 + 11.55)],
        [B(5.6, 1.15, 1.4), gr, 0, o => o.position.set(q.bx, FL + 2.38, q.z0 + 9.6)], [B(5.4, .7, .06), 0x22e6ff, .8, o => o.position.set(q.bx, FL + 2.4, q.z0 + 10.34)], [CI(.42, .42, .06, 20), 0x101018, 0, o => o.position.set(q.bx - 1.5, FL + 2.99, q.z0 + 9.6)], [CI(.42, .42, .06, 20), 0x101018, 0, o => o.position.set(q.bx + 1.5, FL + 2.99, q.z0 + 9.6)],
        [CI(.12, .12, .07, 12), 0xff2d95, 1, o => o.position.set(q.bx - 1.5, FL + 3, q.z0 + 9.6)], [CI(.12, .12, .07, 12), 0x39ff9c, 1, o => o.position.set(q.bx + 1.5, FL + 3, q.z0 + 9.6)], [B(1.3, .1, .8), 0xfff27a, .6, o => o.position.set(q.bx, FL + 3, q.z0 + 9.6)]);
      [-25, 25].forEach(dx => { pz.push([B(4, 9.5, 3.4), osc, 0, o => o.position.set(q.bx + dx, FL + 4.75, q.z0 + 4)]); [1.7, 4.6, 7.5].forEach((y, k) => pz.push([new T.TorusGeometry(1.15 - k * .18, .12, 8, 28), [0xff2d95, 0x22e6ff, 0xb455ff][k], 1, o => o.position.set(q.bx + dx, FL + y, q.z0 + 5.75)], [CI(1 - k * .18, .5, .3, 24).rotateX(Math.PI / 2), 0x0c0c14, 0, o => o.position.set(q.bx + dx, FL + y, q.z0 + 5.65)])); halo(q.bx + dx, FL + 4.6, q.z0 + 6.4, 9, NV[1], 0); });
      androide(q.bx, FL + 1.8, q.z0 + 8.2, 0, 'dj', { e: 1.3, c: 0xffd23f, mira: 0 });
      androide(q.bx - 15, FL + 1.8, q.z0 + 5, .25, 'baila', { e: 5.4, c: 0x22e6ff, holo: 1, v: 0, mira: 0 }); androide(q.bx + 15, FL + 1.8, q.z0 + 5, -.25, 'baila', { e: 5.4, c: 0xff2d95, holo: 1, v: 1, mira: 0 });
      /* tarimas con bailarines, a un lado y otro de la pasarela */
      const PODS = [[-301, -354.6], [-335, -354.6], [-301, -365.4], [-335, -365.4]];
      PODS.forEach((p, k) => { pz.push([CI(1.7, 1.95, 1.3, 28), osc, 0, o => o.position.set(p[0], FL + .65, p[1])], [new T.TorusGeometry(1.72, .06, 6, 36).rotateX(Math.PI / 2), NEON[k % 4], 1, o => o.position.set(p[0], FL + 1.31, p[1])], [CI(1.5, 1.5, .03, 28), NEON[(k + 2) % 4], .45, o => o.position.set(p[0], FL + 1.31, p[1])]);
        halo(p[0], FL + 1.4, p[1], 5, NV[k % 4], 0); persona(p[0], FL + 1.33, p[1], p[1] > -360 ? Math.PI : 0, 'baila', k, 1.74 - .05 * k, sClub - 150, sClubFin + 70, androide(p[0], FL + 1.33, p[1], p[1] > -360 ? Math.PI : 0, 'baila', { e: 1.12, v: [0, 3, 1, 0][k], c: [0xff7ab8, 0x58e0d0, 0xffd23f, 0xffffff][k] })); });
      persona(-318, FL, -355.4, Math.PI, 'feliz', 4, 1.68, sClub - 150, sClubFin + 70); persona(-318.6, FL, -364.7, 0, 'feliz', 2, 1.63, sClub - 150, sClubFin + 70);
      /* la barra: mostrador con luz por debajo, estantes con botellas que brillan, taburetes y camareros */
      const zB = q.z1 - 6.2, xB0 = -341, xB1 = -295;
      pz.push([B(xB1 - xB0, 1.12, 1), osc, 0, o => o.position.set(q.bx, FL + .56, zB)], [B(xB1 - xB0 + .3, .08, 1.3), 0x4a4f66, 0, o => o.position.set(q.bx, FL + 1.16, zB)], [B(xB1 - xB0, .5, .04), 0xff2d95, .8, o => o.position.set(q.bx, FL + .45, zB - .53)], [B(xB1 - xB0, .06, .06), 0x22e6ff, 1, o => o.position.set(q.bx, FL + 1.22, zB - .62)],
        [B(xB1 - xB0, 4.4, .12), 0x7a2fb8, .3, o => o.position.set(q.bx, FL + 2.9, q.z1 - .5)]);
      [1.45, 2.3, 3.15, 4.0].forEach(y => pz.push([B(xB1 - xB0, .07, .55), 0x22e6ff, .55, o => o.position.set(q.bx, FL + y, q.z1 - .85)]));
      { const NB = 4 * 56, Ib = instK(fusion(T, [[CI(.075, .09, .3, 8), 0xffffff, 2, o => o.position.y = .15], [CI(.03, .04, .14, 6), 0xffffff, 2, o => o.position.y = .37]]), mSol, NB), c = new T.Color(); let k = 0; [1.49, 2.34, 3.19, 4.04].forEach((y, f) => { for (let i = 0; i < 56; i++, k++) { pone(Ib, k, xB0 + .6 + i * (xB1 - xB0 - 1.2) / 55 + (rnd() - .5) * .2, FL + y, q.z1 - .85, 0, .85 + rnd() * .5); Ib.setColorAt(k, c.setHSL(rnd(), .9, .55)); } });
        const NT = 15; for (let i = 0; i < NT; i++) { const x = xB0 + 2 + i * (xB1 - xB0 - 4) / (NT - 1); STO.push([x, FL, zB - 1.3]); if (i % 2 === 0) androide(x, FL + .03, zB - 1.3, 0, 'sentado', { v: 0 }); else if (i % 4 === 1) androide(x + .2, FL, zB - 2.1, 2.6 + rnd(), 'saluda', { gira: 1 }); }
        [-12, 0, 12].forEach(dx => androide(q.bx + dx, FL, zB + 1.5, Math.PI, 'barra', { e: 1.06, c: 0xb9c4ff })); }
      [-14, 0, 14].forEach((dx, k) => { rotulo(q.bx + dx, FL + 7.6, q.z1 - .45, Math.PI, 9, 4.5, HJ.RC.h[(k * 5 + 2) % 12], 1.1); });
      halo(q.bx, FL + 3, zB - 1, 26, [.8, .3, .9], 0);
      /* público */
      for (let k = 0; k < 64; k++) { const sur = k % 5 < 3, pr = k % 3 > 0, x = q.x0 + 4 + rnd() * (q.x1 - q.x0 - 8), z = sur ? (pr ? -374 + rnd() * 10.4 : -387 + rnd() * 13) : (pr ? -356.4 + rnd() * 10 : -346 + rnd() * 12); if (!PODS.every(p => Math.hypot(x - p[0], z - p[1]) > 2.9)) continue;
        androide(x, FL, z, sur ? Math.PI + (rnd() - .5) * 1.4 : rnd() * TAU, rnd() < .82 ? 'baila' : 'aplaude', { gira: rnd() < .22 ? 1 : 0, mira: rnd() < .5 ? 1 : 0 }); }
      /* cerchas del techo, bola de espejos */
      for (let x = q.x0 + 5; x < q.x1; x += 14) pz.push([B(.5, .9, q.z1 - q.z0), gr, 0, o => o.position.set(x, CE - 3, (q.z0 + q.z1) / 2)]); [-388, -372, -348, -332].forEach(z => pz.push([B(q.x1 - q.x0, .5, .5), gr, 0, o => o.position.set((q.x0 + q.x1) / 2, CE - 3, z)], [B(q.x1 - q.x0, .06, .06), 0xb455ff, 1, o => o.position.set((q.x0 + q.x1) / 2, CE - 3.32, z)]));
      pz.push([CI(.05, .05, CE - 3 - q.by, 6), 0x8088a0, 0, o => o.position.set(q.bx, (CE - 3 + q.by) / 2, q.bz)]);
      GK.add(new T.Mesh(fusion(T, pz), mSol));
      const bola = new T.Mesh(new T.SphereGeometry(1.7, 28, 18), sombra(`varying vec3 vL; void main(){ vL=position; gl_Position=coloca(vec4(position,1.)); }`, `varying vec3 vL;
void main(){ vec3 n=normalize(vL); vec2 g=vec2(atan(n.z,n.x)*5.5+uT*.6,n.y*9.); vec2 id=floor(g), f=fract(g); float mar=smoothstep(.04,.12,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); float de=h21(id+floor(uT*5.)*.37);
  vec3 c=vec3(.2,.22,.3)*mar+(.5+.5*cos(6.283*(h21(id)+vec3(0.,.33,.67))))*step(.72,de)*mar*1.6+vec3(1.)*step(.95,de)*mar; gl_FragColor=vec4(c,1.); }`)); bola.position.set(q.bx, q.by, q.bz); GK.add(bola); halo(q.bx, q.by, q.bz, 12, [.8, .8, 1], 0); CLB.bola = bola;
      /* pasarela: suelo y dos pasamanos de luz a lo largo de la vía */
      { const a = Math.floor((sClub - 26) / R.ds), b = Math.floor((sClubFin - 6) / R.ds); [[cinta([[-2, -1.76], [2, -1.76], [2, -1.9], [-2, -1.9], [-2, -1.76]], 0x23253a, 0, 2, a, b), 0], [cinta([[-2, -.78], [-2, -.7]], 0xff2d95, 1, 2, a, b), 1], [cinta([[2, -.78], [2, -.7]], 0x22e6ff, 1, 2, a, b), 1], [cinta([[-2.02, -1.76], [-2.02, -1.7]], 0x22e6ff, 1, 2, a, b), 1], [cinta([[2.02, -1.76], [2.02, -1.7]], 0xff2d95, 1, 2, a, b), 1]].forEach(c => { const m = new T.Mesh(c[0], mSol); m.frustumCulled = false; GK.add(m); }); }
      /* puertas: marco de neón por fuera y rótulo sobre la entrada */
      const pm = []; [[CLUB.x1 + .12, 1], [CLUB.x0 - .12, -1]].forEach(d => { pm.push([B(.3, hp, .5), 0xff2d95, 1, o => o.position.set(d[0], hp / 2, d0 - .3)], [B(.3, hp, .5), 0xff2d95, 1, o => o.position.set(d[0], hp / 2, d1 + .3)], [B(.3, .5, d1 - d0 + 1.1), 0x22e6ff, 1, o => o.position.set(d[0], hp + .25, -360)], [B(.3, .2, d1 - d0 + 3.4), 0xb455ff, 1, o => o.position.set(d[0], hp + 1.2, -360)]); halo(d[0] + d[1] * .6, hp, -360, 22, NV[1], 0); });
      GK.add(new T.Mesh(fusion(T, pm), mSol)); const r1 = cartel('CYBER BAR', '#ff2d95', '#22e6ff', 20, 5); r1.position.set(CLUB.x1 + .5, hp + 5.2, -360); r1.rotation.y = Math.PI / 2; GK.add(r1); const r2 = cartel('CYBER BAR', '#22e6ff', '#ff2d95', 20, 5); r2.position.set(CLUB.x0 - .5, hp + 5.2, -360); r2.rotation.y = -Math.PI / 2; GK.add(r2);
      /* rayos láser desde el escenario y focos móviles en el techo */
      const NLs = 14, Il = instK(new T.BoxGeometry(.07, .07, 1).translate(0, 0, .5), mRayo, NLs), NCo = 8, Ico = instK(new T.CylinderGeometry(.2, 3.4, 27, 14, 1, true).translate(0, -13.5, 0), mCono, NCo), c = new T.Color(); Il.renderOrder = 4; Ico.renderOrder = 4;
      for (let k = 0; k < NLs; k++) Il.setColorAt(k, c.set([0x39ff9c, 0xff2d95, 0x22e6ff][k % 3])); for (let k = 0; k < NCo; k++) Ico.setColorAt(k, c.set(NEON[k % 5]));
      VIVE.push((dt, t, s) => { const on = CIU.visible && s > sClub - 140 && s < sClubFin + 70; Il.visible = Ico.visible = on; if (!on) return; bola.rotation.y = t * .5;
        for (let k = 0; k < NLs; k++) { const x0 = q.bx - 19 + (k % 7) * 6.3, y0 = k < 7 ? CE - 3.4 : FL + 10, z0 = q.z0 + 1.2, ph = t * (.7 + (k % 4) * .23) + k * 1.9, tx = x0 + Math.sin(ph) * 22, ty = FL + 2 + (k % 3) * 2.5 + Math.sin(ph * .7) * 3, tz = -360 + Math.cos(ph * .8 + k) * 26, dx = tx - x0, dy = ty - y0, dz = tz - z0, L = Math.hypot(dx, dy, dz);
          pone(Il, k, x0, y0, z0, Math.atan2(dx, dz), 1, 1, L * 1.15, -Math.asin(dy / L)); }
        for (let k = 0; k < NCo; k++) pone(Ico, k, q.x0 + 9 + (k % 4) * 16, CE - 3.3, k < 4 ? -378 : -342, 0, 1, 1, 1, Math.sin(t * .8 + k * 1.3) * .5, Math.cos(t * .63 + k * 2.1) * .5);
        Il.instanceMatrix.needsUpdate = true; Ico.instanceMatrix.needsUpdate = true;
        /* la bola de espejos reparte motas de luz por la pista */
        if (s > sClub - 40 && s < sClubFin + 10) for (let k = 0; k < 18; k++) { const a = t * .5 + k * TAU / 18, r = 5 + (k % 6) * 5.2; luz(q.bx + Math.cos(a) * r, FL + .2, q.bz + Math.sin(a) * r * 1.15, 2.3, .9, .9, 1); } }); }

    /* el megabloque: entras por una casa de comidas, cruzas el patio de vecinos (balcones, ropa tendida, pasarelas, rótulos) y sales por un salón recreativo */
    const sBlo = R.sK('bloque'), OLLAS = [];
    { const p = BLOQ, a = PAT, SU = a.su, TE = a.te - .08, xa = a.x0 + .15, xb = a.x1 - .15, mu = 0x2c2236, pz = [], mz_ = [], X = -560, d0 = X - 6, d1 = X + 6, hp = 12.3, zf = p.z0 + .15, zt = p.z1 - .15, gr = 0x4a4f66, me = 0x8088a0;
      mz_.push(losa(xa, zf, xb, zt, SU, 0x4a4258, 1), losa(xa, zf, xb, a.z0, TE, 0x2a2238, 2), losa(xa, a.z1, xb, zt, TE, 0x2a2238, 2));
      [[zf, a.z0], [a.z1, zt]].forEach(r => mz_.push(pared(xa, r[0], xa, r[1], SU, TE, mu), pared(xb, r[0], xb, r[1], SU, TE, mu)));
      [zf, zt].forEach(z => mz_.push(pared(xa, z, d0, z, 0, TE, mu), pared(d1, z, xb, z, 0, TE, mu), pared(d0, z, d1, z, hp, TE, mu), pared(d0, z, d1, z, 0, SU, 0x0c0a18)));
      [a.z0, a.z1].forEach(z => mz_.push(pared(xa, z, xb, z, hp, a.te, mu)));
      GB.add(new T.Mesh(fusion(T, mz_), mMuro));
      /* marcos de las dos puertas y rótulos de fachada */
      [[p.z0 - .1, -1], [p.z1 + .1, 1]].forEach((d, k) => { pz.push([B(.5, hp - SU, .3), 0x22e6ff, 1, o => o.position.set(d0 - .3, (hp + SU) / 2, d[0])], [B(.5, hp - SU, .3), 0x22e6ff, 1, o => o.position.set(d1 + .3, (hp + SU) / 2, d[0])], [B(d1 - d0 + 1.1, .5, .3), 0xff2d95, 1, o => o.position.set(X, hp + .25, d[0])]); halo(X, hp, d[0] + d[1] * .6, 20, NV[0], 0);
        rotulo(X, 17, d[0] + d[1] * 1.3, k ? 0 : Math.PI, 15, 7.5, HJ.RC.h[k ? 9 : 4], 1.2); });
      /* casa de comidas: dos barras con fogones, taburetes, toldos y farolillos */
      [-1, 1].forEach(sg => { const xc = X + sg * 6.5, xs = X + sg * 5.25, ct = sg < 0 ? 0xffa62b : 0x39ff9c;
        pz.push([B(1, 1.1, 14.4), 0x6a4a3a, 0, o => o.position.set(xc, SU + .55, -242)], [B(1.3, .07, 14.6), gr, 0, o => o.position.set(xc, SU + 1.13, -242)], [B(.05, .4, 14.4), ct, .85, o => o.position.set(xc - sg * .53, SU + .5, -242)],
          [B(2.8, .08, 14.8), sg < 0 ? 0xc8443a : 0x2f8f7a, 0, o => { o.position.set(xc - sg * .3, SU + 3.5, -242); o.rotation.z = sg * .2; }], [B(.06, .5, 14.8), 0xfff27a, .7, o => o.position.set(xc - sg * 1.66, SU + 3, -242)],
          [B(1.1, 1.1, 13), 0x2c2838, 0, o => o.position.set(X + sg * 9.4, SU + .55, -242)], [B(.12, 2.6, 13), ct, .28, o => o.position.set(X + sg * 10.6, SU + 2.9, -242)]);
        [-247.5, -244, -240.5, -237].forEach((z, i) => { pz.push([CI(.36, .3, .42, 14), 0xc9cee0, 0, o => o.position.set(X + sg * 9.3, SU + 1.31, z)], [CI(.3, .3, .03, 14), 0xffe2a8, .6, o => o.position.set(X + sg * 9.3, SU + 1.5, z)]); OLLAS.push([X + sg * 9.3, SU + 1.6, z]); FAROLES.push([xc - sg * .9, SU + 2.55, z, i % 3]); });
        for (let i = 0; i < 6; i++) { const z = -248 + i * 2.4; STO.push([xs, SU, z]); if (rnd() < .78) androide(xs, SU + .03, z, sg * Math.PI / 2, 'sentado'); }
        androide(X + sg * 7.9, SU, -245 + rnd() * 6, -sg * Math.PI / 2, 'barra', { c: 0xffa62b });
        rotulo(X + sg * 10.5, SU + 6.4, -242, -sg * Math.PI / 2, 9, 4.5, HJ.RC.h[sg < 0 ? 0 : 6], 1.15); halo(xc, SU + 2.4, -242, 9, [1, .7, .35], 0); });
      /* salón recreativo */
      const MAQ = []; [-1, 1].forEach(sg => { for (let i = 0; i < 5; i++) { const z = -205.8 + i * 2.6, x = X + sg * 9.3; MAQ.push([x, z, sg]); if (i % 2 === 0 || rnd() < .4) androide(x - sg * .95, SU, z, sg * Math.PI / 2, 'juega', { mira: 0 }); halo(x - sg * .6, SU + 1.5, z, 2.4, NV[(i + (sg > 0 ? 2 : 0)) % 5], 0); }
        androide(X + sg * 5.2, SU, -200 + sg * 3, 0, 'saluda', { gira: 1 }); rotulo(X + sg * 10.5, SU + 6.4, -200, -sg * Math.PI / 2, 9, 4.5, HJ.RC.h[sg > 0 ? 7 : 1], 1.2); });
      { const Im = instB(fusion(T, [[B(.9, 1.9, .9), 0x23253a, 0, o => o.position.y = .95], [B(.72, .56, .05), 0xffffff, 2, o => { o.position.set(0, 1.38, .46); o.rotation.x = -.22; }], [B(.9, .26, .08), 0xffffff, 2, o => o.position.set(0, 1.84, .44)], [B(.84, .08, .42), gr, 0, o => o.position.set(0, .98, .6)], [CI(.03, .03, .14, 6), 0xff2d95, 1, o => o.position.set(-.16, 1.07, .64)], [ES(.05, 8, 6), 0xff2d95, 1, o => o.position.set(-.16, 1.16, .64)], [CI(.045, .045, .03, 8), 0x39ff9c, 1, o => o.position.set(.14, 1.03, .66)]]), mSol, MAQ.length), c = new T.Color();
        MAQ.forEach((m, k) => { pone(Im, k, m[0], SU, m[1], -m[2] * Math.PI / 2); Im.setColorAt(k, c.setHSL((k * .17) % 1, .85, .5)); }); }
      /* el patio: balcones en las dos caras, con su aparato de aire, su maceta y su puerta encendida */
      const BAL = []; for (let f = 0; f < 13; f++) for (let j = 0; j < 6; j++) [-1, 1].forEach(sg => { if (rnd() < .26) return; const x = sg < 0 ? a.x0 : a.x1, y = 9.6 + f * 3.7, z = a.z0 + 2 + j * 4; BAL.push([x, y, z, sg]); if (f < 2 && rnd() < .55) androide(x - sg * .66, y + .07, z + .35, -sg * Math.PI / 2, 'apoya'); });
      { const Ib = instB(fusion(T, [[B(2.7, .12, 1.15), gr, 0, o => o.position.set(0, 0, .575)], [B(2.7, .05, .05), me, 0, o => o.position.set(0, 1, 1.12)], [B(2.7, .92, .03), 0x22364a, 0, o => o.position.set(0, .5, 1.13)], [B(.03, .95, 1.1), 0x22364a, 0, o => o.position.set(-1.34, .5, .57)], [B(.03, .95, 1.1), 0x22364a, 0, o => o.position.set(1.34, .5, .57)],
          [B(2.7, .04, .04), 0xffffff, 2, o => o.position.set(0, -.09, 1.12)], [B(.8, .55, .4), 0xc9cee0, 0, o => o.position.set(-.8, .4, .25)], [CI(.2, .2, .03, 12).rotateX(Math.PI / 2), 0x3a3d52, 0, o => o.position.set(-.8, .4, .46)], [ES(.3, 8, 6), 0x2f9f5a, 0, o => o.position.set(.95, .52, .8)], [CI(.16, .12, .26, 8), 0x8a5a3a, 0, o => o.position.set(.95, .14, .8)], [B(.95, 1.95, .03), 0xffffff, 2, o => o.position.set(.25, 1.05, .03)]]), mSol, BAL.length), c = new T.Color(), LZ = [[.95, .72, .42], [.4, .75, .95], [.95, .4, .7], [.5, .9, .6]];
        BAL.forEach((b, k) => { pone(Ib, k, b[0], b[1], b[2], -b[3] * Math.PI / 2); const l = LZ[Math.floor(rnd() * 4)], on = rnd() < .7 ? .75 : .12; Ib.setColorAt(k, c.setRGB(l[0] * on, l[1] * on, l[2] * on)); }); }
      /* pasarelas con vecinos que cruzan */
      [[-226.5, 15.2], [-213.5, 21.6]].forEach((w, k) => { pz.push([B(22, .3, 2.2), 0x3a3d52, 0, o => o.position.set(X, w[1], w[0])]); [-1, 1].forEach(sg => pz.push([B(22, .05, .05), me, 0, o => o.position.set(X, w[1] + 1.2, w[0] + sg * 1.05)], [B(22, .9, .03), 0x22364a, 0, o => o.position.set(X, w[1] + .7, w[0] + sg * 1.07)], [B(22, .06, .06), NEON[k], 1, o => o.position.set(X, w[1] - .2, w[0] + sg * 1.05)]));
        [0, 1].forEach(i => androide(a.x0 + 1.2, w[1] + .15, w[0] + (i ? .4 : -.4), 0, 'camina', { xa: a.x0 + 1.2, xb: a.x1 - 1.2, za: w[0] + (i ? .4 : -.4), zb: w[0] + (i ? .4 : -.4), len: 19.6, vel: 1.1 + i * .25, mira: 0 })); });
      /* ropa tendida de lado a lado */
      const ROPA = [0xe8e4da, 0xd94a4a, 0x4a8fd9, 0xe8c84a, 0x58c08a, 0xd97ab8, 0xf2f2f2];
      [[-229.6, 12.7], [-222, 17.6], [-218, 13.5], [-210.4, 18.8], [-216, 26.5], [-224.5, 30]].forEach(l => { pz.push([B(22, .025, .025), me, 0, o => o.position.set(X, l[1], l[0])]); for (let x = a.x0 + 1.6 + rnd(); x < a.x1 - 1.5; x += 1.4 + rnd() * 1.6) { const w = .7 + rnd() * .7, h = .8 + rnd() * .9, rx = (rnd() - .5) * .25, ry = (rnd() - .5) * .3, xx = x; pz.push([new T.PlaneGeometry(w, h), ROPA[Math.floor(rnd() * ROPA.length)], 0, o => { o.position.set(xx, l[1] - h / 2 - .03, l[0]); o.rotation.set(rx, ry, 0); }]); } });
      /* guirnaldas de farolillos y rótulos de banderola */
      [[-230.8, 10.9], [-220, 11.4], [-209.2, 10.9]].forEach((g, i) => { for (let k = 0; k < 10; k++) { const u = k / 9 * 2 - 1; FAROLES.push([X + u * 10.4, g[1] - (1 - u * u) * 1.1, g[0], (k + i) % 3]); } });
      [[-230, 11.5, -1], [-224, 17, 1], [-218, 11, -1], [-212, 15.5, 1], [-227, 23, 1], [-215, 24.5, -1]].forEach((r, k) => { const x = r[2] < 0 ? a.x0 + 1.55 : a.x1 - 1.55; rotulo(x, r[1], r[0], 0, 2.6, 5.2, HJ.RC.v[(k * 3 + 1) % 16], 1.2); pz.push([B(1.6, .08, .08), me, 0, o => o.position.set(x - r[2] * .2, r[1] + 2.7, r[0])]); halo(x, r[1], r[0], 6, NV[k % 5], 0); });
      /* terraza: mesas y vecinos que te ven pasar */
      [-1, 1].forEach(sg => { for (let i = 0; i < 3; i++) { const x = X + sg * (5.4 + rnd() * 1.4), z = a.z0 + 4 + i * 8; pz.push([CI(.55, .55, .05, 16), gr, 0, o => o.position.set(x, SU + .75, z)], [CI(.05, .05, .75, 6), me, 0, o => o.position.set(x, SU + .375, z)], [CI(.1, .08, .14, 8), NEON[(i + (sg > 0 ? 1 : 3)) % 5], 1, o => o.position.set(x, SU + .85, z)]);
          halo(x, SU + 1, z, 1.8, [1, .7, .4], 0); androide(x - sg * .95, SU, z + .5, 0, 'saluda', { gira: 1 }); androide(x + sg * .4, SU, z - 1.1, 0, rnd() < .5 ? 'aplaude' : 'saluda', { gira: 1 }); } });
      GB.add(new T.Mesh(fusion(T, pz), MAT({ lado: T.DoubleSide })));
      let tOl = 0; VIVE.push((dt, t, s, corre) => { if (!corre || s < sBlo - 30 || s > sBlo + 60 || (tOl += dt) < .1) return; tOl = 0; const q = OLLAS[Math.floor(rnd() * OLLAS.length)]; chispa(2, q[0], q[1], q[2], () => [(rnd() - .5) * .5, 1.2 + rnd(), (rnd() - .5) * .5], [.7, .7, .8], 7, 1.6, -.05, 1.2); }); }
    zona(GK, sClub - 330, sClubFin + 260); zona(GB, sBlo - 300, sBlo + 300);
    /* taburetes y farolillos de los dos edificios */
    { const It = inst(fusion(T, [[CI(.24, .24, .07, 14), 0xff2d95, .5, o => o.position.y = .5], [CI(.035, .035, .48, 6), 0x8088a0, 0, o => o.position.y = .24], [CI(.2, .22, .03, 12), 0x4a4f66, 0, o => o.position.y = .015]]), mSol, STO.length); STO.forEach((p, k) => pone(It, k, p[0], p[1], p[2]));
      const If = inst(fusion(T, [[ES(.3, 10, 8), 0xffffff, 2, o => o.scale.y = 1.25], [CI(.1, .1, .08, 8), 0x8088a0, 0, o => o.position.y = .4], [CI(.1, .1, .08, 8), 0x8088a0, 0, o => o.position.y = -.4]]), mSol, FAROLES.length), cf = [[1, .62, .25], [1, .3, .6], [.4, .9, 1]], c = new T.Color();
      FAROLES.forEach((f, k) => { pone(If, k, f[0], f[1], f[2]); If.setColorAt(k, c.setRGB(cf[f[3]][0], cf[f[3]][1], cf[f[3]][2])); halo(f[0], f[1], f[2], 2.3, cf[f[3]], 0); }); }
    /* ---------- efectos a tu paso: chispas al frenar, estelas de velocidad, fuegos, humo y confeti del club, surtidores de la bahía, coches que cruzan por delante ---------- */
    const sCruce = (f, a, b) => { const v = V3(0, 0, 0); for (let s = a; s < b; s += .5) { R.en(s, 0, 0, v); if (f(v)) return s; } return b; };
    const sKin = sCruce(p => p.x < CLUB.x1, R.sK('media'), sClub), sKout = sCruce(p => p.x < CLUB.x0, sClub, R.sK('plaza')), sBin = sCruce(p => p.z > BLOQ.z0, R.sK('plazaFin'), R.sK('mercado')), sBout = sCruce(p => p.z > BLOQ.z1, sBin, R.sK('mercado')), sSalto = R.sK('salto'), sPica = R.sK('pica'), sOrb = R.sK('plaza'), sOrbFin = R.sK('plazaFin'), sAve = R.sK('avenida');
    const UNA = {}, una = (k, s, s0, f) => { if (s < s0 - 1) UNA[k] = 0; else if (!UNA[k]) { UNA[k] = 1; if (s < s0 + 30) f(); } };   /* una vez al cruzar s0 (se rearma si vuelves atrás) */
    const GEI = [], CRUZA = [0, 1, 2, 3].map(k => ({ s: sAve + 64 + k * 34, sg: k % 2 ? -1 : 1, dy: 4.4 + (k % 3) * .9 }));
    { const v = V3(0, 0, 0); for (let i = 0; i < 13; i++) { const s = sSalto - 84 + i * 13; R.en(s, i % 2 ? 7.5 : -7.5, 0, v); if (esAgua(v.x, v.z)) GEI.push({ s, x: v.x, z: v.z, k: i }); } }
    let tRail = 0, tEst = 0, tLas = 0, tCf2 = 0, tFl = 0, tGav = 0, tArc = 0, tPlz = 0, vPrev = 0;
    VIVE.push((dt, t, s, corre) => { const v = est.v, ac = dt > 0 ? (v - vPrev) / dt : 0; vPrev = v; const pan = x => cl((x - posV.x) / 20, -1, 1);
      /* coches que cruzan la avenida justo por delante de ti */
      if (CIU.visible && s > sAve + 38 && s < sKin - 6) { ICa.visible = true; CRUZA.forEach((c, k) => { const lat = c.sg * (tt - R.tDe(c.s) + .95) * 32, ry = R.rumbo(c.s) - c.sg * Math.PI / 2; R.en(c.s, lat, c.dy + Math.sin(t * 2 + k) * .2, v3); pone(ICa, k, v3.x, v3.y, v3.z, ry, 1.3, 1.3, 1.3, 0, c.sg * .12); R.en(c.s, lat + c.sg * 3, c.dy, v4); luz(v4.x, v4.y, v4.z, 3, 1, .95, .8); R.en(c.s, lat - c.sg * 3, c.dy, v4); luz(v4.x, v4.y, v4.z, 2.6, 1, .1, .1);
          if (corre) una('cz' + k, s, c.s - 34, () => { if (SN) SN.cruza(-c.sg * .6); }); }); ICa.instanceMatrix.needsUpdate = true; }
      if (!corre) return;
      /* chispas en los raíles al frenar fuerte */
      if (ac < -3 && v > 3 && (tRail += dt) > .03) { tRail = 0; [-1, 1].forEach(sg => { v3.copy(posV).addScaledVector(sd, sg * .55 - OX).addScaledVector(up, -1.28).addScaledVector(fw, .5); chispa(3, v3.x, v3.y, v3.z, () => [fw.x * v * .45 + (rnd() - .5) * 3, 1 + rnd() * 3, fw.z * v * .45 + (rnd() - .5) * 3], [1, .75, .35], .5, .5, 1, 0); }); if (SN && rnd() < .1) SN.roce(); }
      /* estelas: a mucha velocidad, motas de luz quietas que pasan volando */
      if (v > 20 && CIU.visible && (tEst += dt) > .045) { tEst = 0; R.en(s + 26 + rnd() * 26, (rnd() < .5 ? -1 : 1) * (2.4 + rnd() * 7), -1.2 + rnd() * 6, v3); chispa(1, v3.x, v3.y, v3.z, () => [0, 0, 0], NV[Math.floor(rnd() * 3)], 1.2, 3.4, 0, 0); }
      /* cima de la primera subida: fuegos al asomarte a la caída */
      una('pica', s, sPica - 24, () => { for (let k = 0; k < 4; k++) { R.en(sPica + 70 + k * 30, (k % 2 ? 1 : -1) * (22 + k * 8), 16 + k * 6, v3); fuego(v3.x, v3.y, v3.z, NV[k % 5]); } });
      /* club: chorros de humo en la puerta, láseres, confeti y destellos; al salir, segundo lanzamiento */
      una('kin', s, sKin - 18, () => { [-5.7, 5.7].forEach(dz => chispa(30, CLUB.x1 - 3.4, CLB.FL + .3, -360 + dz, () => [(rnd() - .5) * 1.6 - 1, 9 + rnd() * 7, (rnd() - .5) * 1.6], [.42, .46, .66], 5, 1.5, .25, 1.6)); if (SN) { SN.co2(0); SN.paso(0); SN.vitores(0); } });
      if (s > sKin - 4 && s < sKout + 2) { if ((tLas += dt) > .6) { tLas = 0; if (SN) SN.laser(rnd() * 2 - 1); }
        if ((tCf2 += dt) > 1.4) { tCf2 = 0; const lado = rnd() < .5 ? -1 : 1; R.en(s + 9 + rnd() * 8, lado * (3.4 + rnd() * 2.4), 6.5, v3); chispa(80, v3.x, v3.y, v3.z, () => { const a = rnd() * TAU, q = 2 + rnd() * 5; return [Math.cos(a) * q, 1 + rnd() * 4, Math.sin(a) * q]; }, NV[Math.floor(rnd() * 6)], 1, 3.2, .3, 1.1); if (SN) SN.confeti(lado * .6); }
        if ((tFl += dt) > 1.96) { tFl = 0; [-21, 21].forEach(dx => chispa(1, CLB.bx + dx, CLB.FL + 11, CLB.z0 + 6, () => [0, 0, 0], [.5, .5, .7], 24, .16, 0, 0)); } }
      una('pod1', s, sClub + 4, () => { if (SN) SN.vitores(-.5); }); una('pod2', s, sClub + 38, () => { if (SN) SN.vitores(.5); });
      una('kout', s, sKout - 8, () => { [-5.7, 5.7].forEach(dz => chispa(40, CLUB.x0 + 3.4, CLB.FL + .3, -360 + dz, () => [(rnd() - .5) * 1.6 + 1, 9 + rnd() * 7, (rnd() - .5) * 1.6], [.8, .85, 1], 9, 1.5, .25, 1.6)); if (SN) { SN.co2(0); SN.paso(0); } });
      una('lanza2', s, sClubFin - 1, () => { if (SN) SN.lanza(); chispa(70, posV.x, posV.y - 1.2, posV.z, () => [-fw.x * (4 + rnd() * 9) + (rnd() - .5) * 4, rnd() * 3, -fw.z * (4 + rnd() * 9) + (rnd() - .5) * 4], [.4, .9, 1], .8, .9, .4, 1); });
      /* megabloque: el eco al entrar y salir, las máquinas del salón y un rótulo que chisporrotea */
      una('bin', s, sBin - 10, () => { if (SN) SN.paso(0); }); una('bout', s, sBout - 8, () => { if (SN) SN.paso(0); });
      una('chz', s, sBin + 6, () => { chispa(36, PAT.x0 + 1.6, 14, -224, () => [1 + rnd() * 3, rnd() * 3, (rnd() - .5) * 4], [1, .8, .4], .6, 1, 1, 0); if (SN) SN.chisporroteo(-.7); });
      if (s > sBin + 16 && s < sBout + 6 && (tArc += dt) > .22) { tArc = 0; if (SN) SN.arcade(rnd() < .5 ? -.7 : .7); }
      /* plaza: fuegos sobre el globo mientras lo rodeas */
      if (s > sOrb - 30 && s < sOrbFin && (tPlz += dt) > .75) { tPlz = 0; const a = rnd() * TAU, r = rnd() * 30; fuego(PLAZA[0] + Math.cos(a) * r, 64 + rnd() * 40, PLAZA[1] + Math.sin(a) * r, NV[Math.floor(rnd() * 6)]); }
      /* bahía: surtidores que se disparan a tu paso y gaviotas */
      for (let k = 0; k < GEI.length; k++) { const g = GEI[k]; una('g' + g.k, s, g.s - 26, () => { chispa(70, g.x, .2, g.z, () => [(rnd() - .5) * 2.4, 9 + rnd() * 7, (rnd() - .5) * 2.4], [.55, .88, 1], 1.05, 1.5, 2.2, 0); chispa(40, g.x, .15, g.z, () => { const an = rnd() * TAU, q = 2 + rnd() * 3.6; return [Math.cos(an) * q, 1.5 + rnd() * 2.5, Math.sin(an) * q]; }, [.8, .95, 1], 1.2, .9, 2.5, .8); chispa(8, g.x, .3, g.z, () => { const an = rnd() * TAU, q = 1 + rnd() * 1.6; return [Math.cos(an) * q, .2, Math.sin(an) * q]; }, [.22, .45, .6], 2.6, 1.4, 0, 1.2); if (SN) SN.surtidor(pan(g.x)); }); }
      if (s > sBah + 20 && s < sHel && (tGav += dt) > 2.4) { tGav = 0; if (SN) SN.gaviota(rnd() * 2 - 1); } });

    /* ---------- v50.6 · helicópteros en las azoteas con helipuerto (5 como mucho, a ≥ 50 m de la vía): ciclo de 36 s (en tierra con el rotor parado, arranque, despegue, círculo de 16 m y vuelta). 2 llamadas: fuselaje y rotor ---------- */
    const gHe = fusion(T, [[ES(1, 10, 8), 0xd8dce8, .55, o => o.scale.set(1.05, .95, 2.1)], [ES(.8, 8, 6), 0x22e6ff, .8, o => { o.position.set(0, .22, -1.25); o.scale.set(1, .85, 1); }], [CI(.2, .09, 4.4, 6).rotateX(Math.PI / 2), 0xb9c0d4, .55, o => o.position.set(0, .35, 3.9)], [B(.05, 1.3, .22), 0x8088a0, .4, o => o.position.set(.12, .5, 6.05)], [B(.1, .9, .5), 0xd8dce8, .55, o => o.position.set(0, .7, 5.9)],
      [B(.08, .08, 3.4), 0x8088a0, .4, o => o.position.set(-.95, -1.1, -.2)], [B(.08, .08, 3.4), 0x8088a0, .4, o => o.position.set(.95, -1.1, -.2)], [B(.06, .5, .06), 0x8088a0, .4, o => o.position.set(-.9, -.85, -.9)], [B(.06, .5, .06), 0x8088a0, .4, o => o.position.set(.9, -.85, -.9)], [B(.06, .5, .06), 0x8088a0, .4, o => o.position.set(-.9, -.85, .9)], [B(.06, .5, .06), 0x8088a0, .4, o => o.position.set(.9, -.85, .9)],
      [CI(.07, .07, .5, 6), 0x565b72, 0, o => o.position.y = 1.05], [B(.18, .18, .18), 0xff2020, 1, o => o.position.set(-.45, -.1, 1.2)], [B(.18, .18, .18), 0x30ff60, 1, o => o.position.set(.45, -.1, 1.2)]]), gRo = fusion(T, [[B(9, .04, .34), 0x565b72, 0, o => o.position.y = 1.32], [B(.34, .04, 9), 0x565b72, 0, o => o.position.y = 1.32]]);
    const NHE = 5, IHe = inst(gHe, mSol, NHE), IHR = inst(gRo, mSol, NHE), HEC = [];
    { const pads = []; HELP.forEach(h => { const c = R.cerca(h[0], h[2]); if (c[0] < 50 || c[0] > 135) return; let bi = 0, bd = 1e9; for (let i = 0; i < R.N; i += 3) { const q = (R.P[i].x - h[0]) ** 2 + (R.P[i].z - h[2]) ** 2; if (q < bd) { bd = q; bi = i; } } pads.push({ x: h[0], y: h[1], z: h[2], s: bi * R.ds, e: h[3] }); }); pads.sort((a, b) => a.s - b.s);
      let ult = -1e9; pads.forEach(p => { if (HEC.length < NHE && p.s - ult > 220 && p.e > 4) { HEC.push({ x: p.x, y: p.y, z: p.z, f: HEC.length * 11.7, c: 0 }); ult = p.s; } }); }
    for (let k = 0; k < NHE; k++) { pone(IHe, k, 0, -9999, 0, 0, 0, 0, 0); pone(IHR, k, 0, -9999, 0, 0, 0, 0, 0); } IHe.instanceMatrix.needsUpdate = IHR.instanceMatrix.needsUpdate = true;
    VIVE.push((dt, t, s, corre) => { if (!HEC.length) return; let cambio = false; HEC.forEach((h, k) => { const ok = CIU.visible && (h.x - posV.x) ** 2 + (h.z - posV.z) ** 2 < 170 * 170; if (!ok) { if (h.c) { h.c = 0; pone(IHe, k, 0, -9999, 0, 0, 0, 0, 0); pone(IHR, k, 0, -9999, 0, 0, 0, 0, 0); cambio = true; } return; } h.c = 1; cambio = true;
        const u = (t + h.f) % 36, up = ss(10, 14, u) * (1 - ss(30, 35, u)), r = 16 * ss(13, 17, u) * (1 - ss(30, 34, u)), an = (u - 13) * .4, hx = h.x + Math.cos(an) * r, hz = h.z + Math.sin(an) * r, hy = h.y + 1.15 + up * 9 + Math.sin(t * .9 + h.f) * .25 * up, ry = r > .5 ? Math.PI - an : 0, om = ss(7, 10.5, u) * (1 - ss(36, 36.1, u));
        h.px = hx; h.py = hy; h.pz = hz; pone(IHe, k, hx, hy, hz, ry, 1.2, 1.2, 1.2, r > .5 ? .08 : 0, 0); pone(IHR, k, hx, hy, hz, t * (om * 22), 1.2, 1.2, 1.2, 0, 0);
        if (Math.sin(t * 5 + k * 2) > .2 && up > .05) luz(hx, hy - .1, hz, 3, 1, .1, .1); else if (om > .3 && Math.sin(t * 3 + k) > .4) luz(hx, hy + 1.6, hz, 2.6, 1, 1, 1); });
      if (cambio) IHe.instanceMatrix.needsUpdate = IHR.instanceMatrix.needsUpdate = true; });
    /* ---------- v50.6 · ritmo y acción: pilonaje de neón y rayas de luz pegados a la vía, carteles holográficos y 4 eventos que saltan al pasajero ----------
       Todo va por instancias (2 llamadas nuevas: pilonaje + carteles; los coches y drones de los eventos usan huecos nuevos de ICa e IDr). Nada entra en el gálibo (±1,2 m, 2,25 m sobre el raíl = hasta +1 sobre los ojos):
       pilonaje a ±3,1 m y viga a +2,9 sobre los ojos; coches siempre a ≥ +3,4 si están a menos de 3 m del eje; drones rasantes a ≥ 2,55 m del eje. Los eventos salen del reloj (tt), no de lo recorrido: se ven igual si el reloj salta. */
    const PER = 26, NFL = 14, ZON = [[R.sK('boca') + 10, sKin - 30], [sKout + 40, sBin - 30], [sBout + 24, sP - 70], [sSal + 40, sSalto - 70], [sSalto + 45, R.sK('freno') - 40]];
    const enZon = x => { for (let k = 0; k < ZON.length; k++) if (x > ZON[k][0] && x < ZON[k][1]) return true; return false; };
    /* v52.10 · FLECHAS HOLOGRAMA (Josep 13-12: «nada de líneas discontinuas, arcos rectos ni recuadros de palos; flechas gruesas semitransparentes que indiquen el sentido del camino, solo en un lateral»):
       dos chevrones gruesos (relleno tenue que corre + contorno de luz), de pie junto a la vía, a 4,6-6,3 m del eje (fuera del gálibo), en tandas de ~5 en el lado izquierdo y luego en el derecho. Una sola llamada (instancias). */
    const gFle = (() => { const P = [], C = [], E = [], I = []; let n0 = 0; const quad = (a, b, w, e) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; P.push(a[0] + nx, a[1] + ny, .02, a[0] - nx, a[1] - ny, .02, b[0] - nx, b[1] - ny, .02, b[0] + nx, b[1] + ny, .02); for (let q = 0; q < 4; q++) E.push(e); I.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3); n0 += 4; };
      [[0, 1], [-1.9, .72]].forEach(([dx, sc]) => { const V = [[-1.2, 1.2], [0, 1.2], [1.4, 0], [0, -1.2], [-1.2, -1.2], [.2, 0]].map(v => [v[0] * sc + dx, v[1] * sc]), tri = T.ShapeUtils.triangulateShape(V.map(v => new T.Vector2(v[0], v[1])), []);
        V.forEach(v => { P.push(v[0], v[1], 0); E.push(0); }); tri.forEach(t => I.push(n0 + t[0], n0 + t[1], n0 + t[2])); n0 += V.length; for (let k = 0; k < V.length; k++) quad(V[k], V[(k + 1) % V.length], .11 * sc + .04, 1); });
      for (let k = 0; k < P.length / 3; k++) C.push(1, 1, 1); const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('aC', new T.Float32BufferAttribute(C, 3)); G.setAttribute('aE', new T.Float32BufferAttribute(E, 1)); G.setIndex(I); return G; })();
    const mFle = sombra(`attribute vec3 aC; attribute float aE; varying vec3 vCo; varying float vEd; varying vec3 vL;
void main(){ vCo=aC;
#ifdef USE_INSTANCING_COLOR
  vCo*=instanceColor;
#endif
  vEd=aE; vL=position; gl_Position=coloca(vec4(position,1.)); }`, `varying vec3 vCo; varying float vEd; varying vec3 vL;
void main(){ float ch=pow(.5+.5*sin(vL.x*2.4-uT*4.5+(vW.x+vW.z)*.06),3.); float a=mix(.13+.42*ch,.95+.25*ch,vEd); gl_FragColor=vec4(vCo*a*(1.-nbF(vD)*.85)*(uEsp<0.?.3:1.),1.); }`, { suma: true, lado: T.DoubleSide }), IFL = inst(gFle, mFle, NFL);
    const cNe = new T.Color(), nvIdx = [0, 1, 2, 3, 4, 1, 0, 2];
    const EVS = [R.sK('plaza') - 30, R.sK('giro') - 40, R.sK('helice') + 70, R.sK('media2') + 20], evF = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], evD = [0, 0, 0, 0, 0, 0, 0, 0], evOn = [0, 0, 0, 0];
    const ocu = (I, a, b) => { for (let k = a; k < b; k++) pone(I, k, 0, -9999, 0, 0, 0, 0, 0); I.instanceMatrix.needsUpdate = true; };
    ocu(ICa, 4, 12); ocu(IDr, ND1 + 1, ND1 + 9); for (let k = 0; k < NFL; k++) { pone(IFL, k, 0, -9999, 0, 0, 0, 0, 0); IFL.setColorAt(k, cNe.set(NEON[0])); }   /* el color por instancia existe desde el principio (si no, el primer programa se compila sin él) */
    VIVE.push((dt, t, s, corre) => {
      /* flechas holograma: se reparten por metro absoluto, así pasan quietas por el mundo; tandas de ~5 en un lado y luego en el otro */
      { const i0 = Math.floor((s - 16) / PER), mostrar = CIU.visible; for (let k = 0; k < NFL; k++) { const i = i0 + k, sk = i * PER + 8, sg = Math.floor(sk / 135) % 2 ? 1 : -1; if (!mostrar || !enZon(sk) || sk < 0 || sk > R.L - 8) { pone(IFL, k, 0, -9999, 0, 0, 0, 0, 0); continue; }
          R.en(sk, sg * (4.6 + (i % 3) * .85), 1.5 + (i % 2) * .55 + Math.sin(t * 1.4 + i) * .1, v3); pone(IFL, k, v3.x, v3.y, v3.z, R.rumbo(sk) + Math.PI / 2 + sg * .5, 1.05, 1.05, 1.05, 0, 0); IFL.setColorAt(k, cNe.set(NEON[nvIdx[((i * 3) % 8 + 8) % 8]])); }
        IFL.instanceMatrix.needsUpdate = true; if (IFL.instanceColor) IFL.instanceColor.needsUpdate = true; }
      /* 1 · dos aerocoches cruzan en diagonal por delante, bien por encima del gálibo (tras el relanzamiento del club) */
      { const e = EVS[0], tc = R.tDe(e - 30), on = CIU.visible && tt > tc - 2.6 && tt < tc + 2.6; if (on) { ICa.visible = true; evOn[0] = 1;
          for (let k = 0; k < 2; k++) { const sg = k ? -1 : 1, u = tt - tc - k * .5, lat = sg * u * 36, sc = e - 30 + 30 + k * 10 + u * 17, dy = Math.max(3.6, (k ? 4.5 + u * 1.5 : 7.5 - u * 2.4));
            R.en(sc, lat, dy + Math.sin(t * 2 + k) * .15, v3); pone(ICa, 4 + k, v3.x, v3.y, v3.z, R.rumbo(sc) - sg * 1.13, 1.3, 1.3, 1.3, k ? .08 : -.1, sg * .14); R.en(sc, lat + sg * 3, dy, v4); luz(v4.x, v4.y, v4.z, 3, 1, .95, .8); R.en(sc, lat - sg * 3, dy, v4); luz(v4.x, v4.y, v4.z, 2.6, 1, .1, .1);
            if (corre && !evF[k] && u > -1.5) { evF[k] = 1; if (SN) SN.cruza(-sg * .6); } else if (u < -2) evF[k] = 0; }
          ICa.instanceMatrix.needsUpdate = true; } else if (evOn[0]) { evOn[0] = 0; ocu(ICa, 4, 6); evF[0] = evF[1] = 0; } }
      /* 2 · drones rasantes: una escuadrilla de 8 viene de frente (≈ 20 m/s) alternando lados y va pasando a 2,6-3,6 m del eje durante ~2,5 s; cada dron deja un rastro de luz y suena su zumbido */
      { const e = EVS[1], tE = R.tDe(e - 50), u = tt - tE, on = CIU.visible && u > -.2 && u < 7; if (on) { IDr.visible = true; evOn[1] = 1;
          for (let k = 0; k < 8; k++) { const sg = k % 2 ? 1 : -1, sd = e + 27 + k * 10 - u * 20, rel = sd - s;
            if (rel > 170 || rel < -30) { pone(IDr, ND1 + 1 + k, 0, -9999, 0, 0, 0, 0, 0); continue; }
            const lat = sg * (2.6 + .35 * ((k >> 1) % 3)) + Math.sin(t * 3 + k) * .12, dy = -.3 + (k % 4) * .4 + Math.sin(t * 5 + k * 2) * .08;
            R.en(sd, lat, dy, v3); pone(IDr, ND1 + 1 + k, v3.x, v3.y, v3.z, R.rumbo(sd) + Math.PI, 2, 2, 2, .1, sg * .35 * Math.sin(t * 4 + k)); luz(v3.x, v3.y, v3.z, 2.4, 1, .15, .15);
            for (let j = 1; j <= 4; j++) { R.en(sd + j * 2.6, lat, dy, v4); luz(v4.x, v4.y, v4.z, 2 - j * .35, 1, .45 - j * .09, .3 - j * .06); }
            if (corre && !evD[k] && rel < 45 && rel > -10) { evD[k] = 1; if (SN) SN.zumbido(sg * .6); } else if (rel > 100) evD[k] = 0; }
          IDr.instanceMatrix.needsUpdate = true; } else if (evOn[1]) { evOn[1] = 0; ocu(IDr, ND1 + 1, ND1 + 9); evD.fill(0); } }
      /* 3 · persecución sobre la ciudad: un aerocoche te adelanta por la izquierda (el lado abierto) y cuatro más lo persiguen con luces azules y rojas; se quedan por delante, cruzándose en el encuadre, y al final se escapan hacia lo alto (≈ 10 s) */
      { const e = EVS[2], u = tt - R.tDe(e), on = CIU.visible && u > -.3 && u < 11; if (on) { ICa.visible = true; evOn[2] = 1;
          for (let k = 0; k < 5; k++) { const slot = k < 3 ? 6 + k : 10 + k - 3, uk = u - k * .6;
            if (uk < -.3 || uk > 10.5) { pone(ICa, slot, 0, -9999, 0, 0, 0, 0, 0); continue; }
            const rel = mz(-45, 52, ss(0, 4.5, uk)) + ss(7, 10.5, uk) * 60, lat = -8 + ss(2.5, 6, uk) * (6 + 5 * Math.sin((uk - 3) * .9 + k * .4)) + (k & 1 ? -1.2 : 1.2) * ss(3, 6, uk), dy = 3.8 + 1.6 * Math.sin(uk * 1.7 + k) + ss(7, 10.5, uk) * 16, wob = Math.cos((uk - 3) * .9) * ss(2.5, 6, uk);
            const qc = (r, o) => { o.copy(posV).addScaledVector(fw, r).addScaledVector(sd, lat); o.y += dy; return o; }; qc(rel, v3);
            pone(ICa, slot, v3.x, v3.y, v3.z, R.rumbo(s) + wob * .25, 1.7, 1.7, 1.7, -.05 - ss(7, 10.5, uk) * .35, -wob * .35);
            qc(rel - 3.8, v4); luz(v4.x, v4.y, v4.z, 3.4, 1, .12, .12); for (let j = 1; j <= 3; j++) { qc(rel - 3.8 - j * 3.2, v4); luz(v4.x, v4.y, v4.z, 3 - j * .7, k ? .5 : 1, k ? .15 : .5, k ? .2 : .1); }
            if (k) { const az = Math.sin(t * 14 + k * 3.1) > 0, ro = [az ? .1 : 1, az ? .3 : .08, az ? 1 : .08]; qc(rel, v4); v4.addScaledVector(sd, -.9); v4.y += 1.5; luz(v4.x, v4.y, v4.z, 6, ro[0], ro[1], ro[2]); qc(rel, v4); v4.addScaledVector(sd, .9); v4.y += 1.5; luz(v4.x, v4.y, v4.z, 6, ro[2] > .5 ? 1 : .1, ro[2] > .5 ? .08 : .3, ro[2] > .5 ? .08 : 1); } }
          if (corre && !evF[6] && u > .3) { evF[6] = 1; if (SN) SN.cruza(-.7); } if (corre && !evF[9] && u > 1.8) { evF[9] = 1; if (SN) SN.cruza(-.5); } ICa.instanceMatrix.needsUpdate = true; } else { if (evOn[2]) { evOn[2] = 0; ocu(ICa, 6, 9); ocu(ICa, 10, 12); } if (tt < R.tDe(EVS[2]) - 1) evF[6] = evF[9] = 0; } }
      /* 4 · picado: un aerocoche grande baja en diagonal desde lo alto de la derecha, cruza el centro del encuadre con estela de neón (~3 s a la vista, el último segundo ya enorme) y pasa por encima de la cabeza, a ≥ 3,8 m sobre los ojos, soltando chispas.
         Va colocado respecto al pasajero (no al trazado: la vía gira y lo sacaría del encuadre): rel metros por delante, lat a la derecha y dy sobre los ojos */
      { const e = EVS[3], tP = R.tDe(e - 70) + 2.55, rel = (tP - tt) * 32, on = CIU.visible && rel > -40 && rel < 150 && tt > tP - 5 && tt < tP + 2; if (on) { ICa.visible = true; evOn[3] = 1;
          const pr = r => { const w = ss(14, 150, r); return [r > 0 ? mz(-10, 34, w) : -10 - 8 * ss(0, 1, -r / 40), r > 0 ? 3.8 + .14 * r : 3.8 - r * .25]; }, aqui = (r, o) => { const p = pr(r); o.copy(posV).addScaledVector(fw, r).addScaledVector(sd, p[0]); o.y += p[1]; return o; }, w = ss(14, 150, rel);
          aqui(rel, v3); pone(ICa, 9, v3.x, v3.y, v3.z, R.rumbo(s) + Math.PI - .3 * Math.sin(Math.PI * w), 3, 3, 3, -.2 + (rel < 0 ? .5 * ss(0, 1, -rel / 40) : 0), -.28 * Math.sin(Math.PI * w)); luz(v3.x, v3.y, v3.z, 4.4, 1, .95, .8);
          if (rel > -8) for (let j = 1; j <= 9; j++) { aqui(rel + j * 5, v4); const f = j / 9; luz(v4.x, v4.y, v4.z, 4.6 * (1 - f * .7), .15 + f * .85, .95 - f * .7, 1 - f * .3); }
          if (corre && rel < 95 && rel > -10) { chispa(2, v3.x, v3.y, v3.z, () => [(rnd() - .5) * 7, -2 - rnd() * 4, (rnd() - .5) * 7], [.35, .9, 1], 2.4, .9, .35, .5); if (rel < 35 && rel > 0) luz(v3.x, v3.y, v3.z, 9 * (1 - rel / 35), .8, .95, 1); }
          if (corre && !evF[8] && rel < 28) { evF[8] = 1; chispa(110, v3.x, v3.y, v3.z, esfera(17), [1, .8, .35], 3.2, 1.3, .3, 1.4); chispa(70, v3.x, v3.y, v3.z, esfera(10), [.3, .95, 1], 2.8, 1, .2, 1.6); }
          if (corre && !evF[7] && rel < 80) { evF[7] = 1; if (SN) SN.cruza(-.3); } ICa.instanceMatrix.needsUpdate = true; } else { if (evOn[3]) { evOn[3] = 0; ocu(ICa, 9, 10); } if (rel > 150 || tt < tP - 5.1) evF[7] = evF[8] = 0; } }
    });
    /* ---------- luces sueltas: halos fijos (con su reflejo), luces que se mueven y chispas ---------- */
    const uPx = { value: 800 }, VS_H = `attribute float aT; attribute vec3 aCo; attribute float aPp; uniform float uPx; varying vec3 vCo;
void main(){ gl_Position=coloca(vec4(position,1.)); vCo=aCo*(aPp>0.?step(.5,fract(uT*.55+aPp)):1.); gl_PointSize=min(aT*uPx/max(vD,1.),uPx*.22); }`, FS_H = `varying vec3 vCo; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.3); gl_FragColor=vec4(vCo*a*(1.-nbF(vD)*.85)*(uEsp<0.?.35:.75),1.); }`;
    const puntos = (n) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aT', new T.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('aCo', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aPp', new T.BufferAttribute(new Float32Array(n), 1)); return g; };
    let HALg = null; const cierraHalos = () => { const n = HAL.length / 8, g = puntos(n), p = g.attributes.position.array, t = g.attributes.aT.array, c = g.attributes.aCo.array, pp = g.attributes.aPp.array; for (let k = 0; k < n; k++) { p.set(HAL.slice(k * 8, k * 8 + 3), k * 3); t[k] = HAL[k * 8 + 3]; c.set(HAL.slice(k * 8 + 4, k * 8 + 7), k * 3); pp[k] = HAL[k * 8 + 7]; }
      [1, -1].forEach(e => { const m = new T.Points(g, sombra(VS_H, FS_H, { suma: true, esp: e, u: { uPx } })); m.frustumCulled = false; m.renderOrder = e < 0 ? -5 : 3; CIU.add(m); }); HALg = g; };
    const NL = COCHES.length * 2 + 200, LUZg = puntos(NL), LUZ = new T.Points(LUZg, sombra(VS_H, FS_H, { suma: true, u: { uPx } })); LUZ.frustumCulled = false; LUZ.renderOrder = 3; W.add(LUZ); let nLuz = 0;
    const luz = (x, y, z, tam, r, g, b) => { if (nLuz >= NL) return; LUZg.attributes.position.array.set([x, y, z], nLuz * 3); LUZg.attributes.aT.array[nLuz] = tam; LUZg.attributes.aCo.array.set([r, g, b], nLuz * 3); nLuz++; };
    /* chispas: cada una nace con su sitio, velocidad, color y vida; las mueve el sombreado. Sirven de soldadura, vapor, salpicaduras, fuegos y confeti */
    const NC = 3600, CHg = new T.BufferGeometry(), chO = new Float32Array(NC * 3), chV = new Float32Array(NC * 3), chT = new Float32Array(NC * 2), chC = new Float32Array(NC * 4), chG = new Float32Array(NC * 2); let iCh = 0;
    CHg.setAttribute('position', new T.BufferAttribute(chO, 3)); CHg.setAttribute('aV', new T.BufferAttribute(chV, 3)); CHg.setAttribute('aN', new T.BufferAttribute(chT, 2)); CHg.setAttribute('aK', new T.BufferAttribute(chC, 4)); CHg.setAttribute('aG', new T.BufferAttribute(chG, 2)); chT.fill(-99);
    const uTv = { value: 0 }, VS_C = `attribute vec3 aV; attribute vec2 aN; attribute vec4 aK; attribute vec2 aG; uniform float uPx; uniform float uTv; varying vec4 vK;
void main(){ float t=uTv-aN.x, a=t/aN.y; if(a<0.||a>1.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; } float fr=1.-exp(-t*aG.y); vec3 p=position+aV*(aG.y>0.?fr/aG.y:t)+vec3(0.,-4.9*aG.x*t*t,0.);
  gl_Position=coloca(vec4(p,1.)); vK=vec4(aK.rgb*pow(1.-a,1.4)*(.7+.3*sin(t*31.+aN.x*7.)),1.); gl_PointSize=min(aK.w*(1.+a*aG.y)*uPx/max(vD,1.),uPx*.2); }`, FS_C = `varying vec4 vK; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(vK.rgb*pow(max(1.-r,0.),1.8)*(uEsp<0.?.4:1.),1.); }`;
    [1, -1].forEach(e => { const m = new T.Points(CHg, sombra(VS_C, FS_C, { suma: true, esp: e, u: { uPx, uTv } })); m.frustumCulled = false; m.renderOrder = e < 0 ? -5 : 6; W.add(m); });
    /* chispa(n, origen, velocidad(k) → [vx, vy, vz], color, tamaño, vida, gravedad, freno) */
    const chispa = (n, x, y, z, vel, col, tam, vida, grav, freno) => { for (let k = 0; k < n; k++) { const i = iCh; iCh = (iCh + 1) % NC; const v = vel(k); chO.set([x, y, z], i * 3); chV.set(v, i * 3); chT.set([tVivo, vida * (.6 + rnd() * .6)], i * 2); chC.set([col[0], col[1], col[2], tam * (.6 + rnd() * .8)], i * 4); chG.set([grav, freno || 0], i * 2); }
      ['position', 'aV', 'aN', 'aK', 'aG'].forEach(a => { CHg.attributes[a].needsUpdate = true; }); };
    const esfera = v => () => { const a = rnd() * TAU, c = rnd() * 2 - 1, s = Math.sqrt(1 - c * c), q = v * (.75 + rnd() * .35); return [Math.cos(a) * s * q, c * q, Math.sin(a) * s * q]; };
    const fuego = (x, y, z, c) => { chispa(170, x, y, z, esfera(30), c, 6.5, 2.6, .22, 1.3); chispa(40, x, y, z, esfera(12), [1, .95, .85], 5, 1.1, .1, 2); chispa(1, x, y, z, () => [0, 0, 0], c, 90, .45, 0, 0); if (SN) SN.petardo(cl((x - posV.x) / 200, -1, 1), Math.hypot(x - posV.x, z - posV.z)); };
    cierraHalos(); cierraRotulos();

    /* ---------- la moto y Mevi ---------- */
    C.add(new T.HemisphereLight(0x9fd8ff, 0x3a1040, .85)); const L1 = new T.DirectionalLight(0x58d8ff, .9); L1.position.set(-.5, .8, .3); const L2 = new T.DirectionalLight(0xff4da6, .75); L2.position.set(.8, .3, -.4); C.add(L1, L2, L1.target, L2.target);
    /* de reserva, hasta que carga el modelo (o si no carga): un casco sencillo con manillar */
    let POD = new T.Mesh(fusion(T, [[B(1.5, .4, 2.7), 0x8a90a8, 0, o => o.position.set(-.27, -1.02, -.5)], [B(1.3, .3, .9), 0x565b72, 0, o => { o.position.set(-.27, -.72, -1.6); o.rotation.x = .5; }], [B(1.5, .05, 2.5), 0x22e6ff, 1, o => o.position.set(-.27, -1.24, -.5)], [CI(.03, .03, .7, 8).rotateZ(Math.PI / 2), 0xd8dce8, 0, o => o.position.set(0, -.5, -.62)], [B(.4, .25, .4), 0xff2d95, 1, o => o.position.set(-.27, -1, .9)]]), mSol); C.add(POD);
    /* Mevi va en la butaca del sidecar, con la espalda en el respaldo (antes iba en un cojín alto, delante del asiento). El cojín se quita de la malla de la moto:
       es una pieza suelta, así que se buscan las piezas (por vértices unidos) que caben enteras en su hueco. Si la moto cambia y no aparece, Mevi se sienta donde diga el modelo */
    const BUT = { y: -.709, z: .15, x0: -.70, x1: -.30, y0: -.75, y1: -.59, z0: -.35, z1: .01 }; let LAP = null;
    const quitaAlza = () => { let hecho = false; VEH.traverse(o => { if (hecho || !o.isMesh || !o.geometry.index || !o.geometry.attributes.position || o.geometry.attributes.position.count < 2000) return; const g = o.geometry, P = g.attributes.position, I = g.index, n = P.count, pa = new Int32Array(n), cl0 = new Map();
        const raizDe = k => { while (pa[k] !== k) { pa[k] = pa[pa[k]]; k = pa[k]; } return k; }, une = (i, j) => { i = raizDe(i); j = raizDe(j); if (i !== j) pa[j] = i; };
        for (let k = 0; k < n; k++) { const c = Math.round(P.getX(k) * 2000) + ',' + Math.round(P.getY(k) * 2000) + ',' + Math.round(P.getZ(k) * 2000), q = cl0.get(c); if (q === undefined) { cl0.set(c, k); pa[k] = k; } else pa[k] = q; }
        for (let k = 0; k < I.count; k += 3) { une(I.getX(k), I.getX(k + 1)); une(I.getX(k), I.getX(k + 2)); }
        const fuera = new Uint8Array(n), nv = new Int32Array(n); for (let k = 0; k < n; k++) { const r0 = raizDe(k), x = P.getX(k), y = P.getY(k), z = P.getZ(k); nv[r0]++; if (x < BUT.x0 || x > BUT.x1 || y < BUT.y0 || y > BUT.y1 || z < BUT.z0 || z > BUT.z1) fuera[r0] = 1; }
        const sal = []; let quit = 0; for (let k = 0; k < I.count; k += 3) { const r0 = raizDe(I.getX(k)); if (!fuera[r0] && nv[r0] > 30) quit++; else sal.push(I.getX(k), I.getX(k + 1), I.getX(k + 2)); }
        if (quit > 40 && quit < I.count / 3 * .2) { g.setIndex(sal); hecho = true; } }); return hecho; };
    let alzaFuera = false; const sienta = () => { if (!MV || fin) return; if (VEH && !MS) { const u = VEH.userData, k = .7 / .6; let en = null; try { if (quitaAlza() || alzaFuera) { alzaFuera = true; en = { x: u.mevi.x - OX, esc: .7, asiento: BUT.y, z: BUT.z, barra: { y: BUT.y + .125 * k, z: BUT.z - .15 * k } }; } } catch (e) { en = null; }
        try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, en || { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); } catch (e) { MS = null; }
        if (MS && MS.ok && en && !LAP) { /* su barra de seguridad: un arco bajo que sale del asiento y le queda a la altura de las manos */ const bx = en.x, by = en.barra.y, bz = en.barra.z, pz = [[CI(.016, .016, .34, 10).rotateZ(Math.PI / 2), 0xb9c0d4, 0, o => o.position.set(bx, by, bz)], [CI(.021, .021, .2, 10).rotateZ(Math.PI / 2), 0x22262f, 0, o => o.position.set(bx, by, bz)]];
          [-1, 1].forEach(sg => { pz.push([ES(.02, 8, 6), 0xb9c0d4, 0, o => o.position.set(bx + sg * .17, by, bz)], [CI(.014, .014, 1, 8), 0xb9c0d4, 0, o => { const y1 = BUT.y - .03, z1 = bz - .05, L = Math.hypot(by - y1, bz - z1); o.position.set(bx + sg * .17, (by + y1) / 2, (bz + z1) / 2); o.scale.y = L; o.rotation.x = Math.atan2(bz - z1, by - y1); }]); });
          pz.push([CI(.006, .006, .3, 6).rotateZ(Math.PI / 2), 0x22e6ff, 1, o => o.position.set(bx, by - .028, bz - .012)]); LAP = new T.Mesh(fusion(T, pz), mSol); LAP.frustumCulled = false; C.add(LAP); }
        if (MS && !MS.ok) MS = null; if (!MS) { MV.piv.position.set(u.mevi.x - OX, u.mevi.y - .1, u.mevi.z); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } }
      else if (!VEH) { MV.piv.position.set(-.62, -1.05, -.2); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } };
    if (CFG.vehiculo && typeof ORMUNDOS.vehiculo === 'function') { try { Promise.resolve(ORMUNDOS.vehiculo(T, CFG.vehiculo, { raiz, R: op.R })).then(g => { if (!g || !g.isObject3D) return; if (fin) { g.userData.quita(); return; } C.remove(POD); POD.geometry.dispose(); POD = null; VEH = g; OX = g.userData.ojo.x; g.position.x = -OX; C.add(g); sienta(); }).catch(e => console.warn('CYBERTRIP · vehículo', e)); } catch (e) {} }
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } sienta(); }).catch(() => {});
    /* el dron curioso (viaja contigo un rato en el mercado) y el velo de luz del portal */
    const CUR = new T.Mesh(fusion(T, [[ES(.3, 16, 12), 0xf4f6fb, 0, o => o.scale.y = .86], [ES(.15, 12, 8), 0x22e6ff, 1, o => o.position.set(0, .02, -.2)], [ES(.062, 8, 6), 0x0a1a24, 0, o => o.position.set(0, .02, -.33)], [new T.TorusGeometry(.4, .028, 6, 24).rotateX(Math.PI / 2), 0xff2d95, 1], [CI(.01, .01, .24, 5), 0x8088a0, 0, o => o.position.y = .36], [ES(.04, 8, 6), 0x39ff9c, 1, o => o.position.y = .5], [B(.05, .16, .2), 0xd8dce8, 0, o => o.position.set(-.3, .05, .05)], [B(.05, .16, .2), 0xd8dce8, 0, o => o.position.set(.3, .05, .05)]]), mSol); CUR.scale.setScalar(.95); CUR.visible = false; C.add(CUR);
    const velo = new T.Mesh(new T.SphereGeometry(20, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.BackSide, depthTest: false, depthWrite: false, fog: false })); velo.renderOrder = 30; velo.frustumCulled = false; C.add(velo);

    /* ---------- sonido propio: turbina, viento y los efectos de cada escena (la música la pone onride-musica.js) ---------- */
    function sonido() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
      const sal = A.createGain(); sal.gain.value = 0; sal.connect(A.destination); sal.gain.linearRampToValueAtTime(.9, A.currentTime + 1.5);
      const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const pan = (n, p) => { if (!A.createStereoPanner) { n.connect(sal); return; } const q = A.createStereoPanner(); q.pan.value = cl(p || 0, -1, 1); n.connect(q); q.connect(sal); };
      const rui = A.createBufferSource(); rui.buffer = buf; rui.loop = true; const fv = A.createBiquadFilter(); fv.type = 'bandpass'; fv.frequency.value = 700; fv.Q.value = .6; const gv = A.createGain(); gv.gain.value = 0; rui.connect(fv); fv.connect(gv); gv.connect(sal); rui.start();
      const gm = A.createGain(); gm.gain.value = 0; const fm = A.createBiquadFilter(); fm.type = 'lowpass'; fm.frequency.value = 500; fm.connect(gm); gm.connect(sal); const os = [48, 72.4, 144.6].map((f, i) => { const o = A.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.connect(fm); o.start(); return o; });
      /* v52.13 · enjambre del dragón: zumbido de muchos drones (dientes de sierra casi iguales, batiendo) según lo cerca que pasa, y el estallido al deshacerse */
      const gE = A.createGain(); gE.gain.value = 0; const lE = A.createBiquadFilter(); lE.type = 'lowpass'; lE.frequency.value = 1100; lE.Q.value = .5; lE.connect(gE); const pE = A.createStereoPanner ? A.createStereoPanner() : null; if (pE) { gE.connect(pE); pE.connect(sal); } else gE.connect(sal);
      [196, 201.5, 293.7, 301].forEach((f, i) => { const o = A.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'triangle'; o.frequency.value = f; const g0 = A.createGain(); g0.gain.value = i < 2 ? .5 : .3; o.connect(g0); g0.connect(lE); o.start(); });
      const nota = (f, vol, dur, tipo, f2, p, t0) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + (t0 || 0); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur * .2)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); pan(g, p); o.start(t); o.stop(t + dur + .05); };
      const soplo = (dur, f0, f1, vol, p, t0, q) => { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime + (t0 || 0); s.buffer = buf; s.loop = true; f.type = 'bandpass'; f.Q.value = q || .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(g); pan(g, p); s.start(t, Math.random()); s.stop(t + dur + .05); };
      /* v48 · grabaciones del Buzón FX (packs/onride/cybertrip/musica/): sustituyen a la síntesis en cuanto llegan; mientras, suena lo de antes */
      const GB = {}, GD = raiz + 'packs/onride/cybertrip/musica/'; [['laser', 'fx-laserzap'], ['humo', 'fx-humo'], ['vitores', 'fx-vitores'], ['gaviotas', 'fx-gaviotas'], ['robot1', 'fx-robot-1'], ['robot2', 'fx-robot-2'], ['robot3', 'fx-robot-3'], ['zumbido', 'fx-zumbido'], ['aerocoche', 'fx-aerocoche'], ['surtidor', 'fx-surtidor']]
        .forEach(q => fetch(GD + q[1] + '.m4a').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { if (b) GB[q[0]] = b; }).catch(() => {}));
      /* v52.11 · pirotecnia: las 4 grabaciones «Cake Firework and Mortars» (tommylynn, Pixabay) que ya usa HOLIDAY WORLD (packs/onride/holidayworld/musica/fx-cohete-1…4.m4a), una por estallido y casi sin retardo */
      [1, 2, 3, 4].forEach(k => fetch(raiz + 'packs/onride/holidayworld/musica/fx-cohete-' + k + '.m4a').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { if (b) GB['cohete' + k] = b; }).catch(() => {}));
      const gr = (n, vol, p, vel) => { const b = GB[n]; if (!b || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = vol; s.connect(g); pan(g, p); s.start(); return true; };
      const vr = () => .94 + Math.random() * .12;
      /* v52.3 · rodadura común (ORMUNDOS.rodadura, tipo neón): neumáticos sobre el asfalto de la calzada elevada, juntas de dilatación y chirrido en las curvas */
      const rodC = window.ORMUNDOS && ORMUNDOS.rodadura ? ORMUNDOS.rodadura(A, sal, { tipo: 'neon', nivel: .024, fluido: true, muestras: raiz + 'packs/onride/cybertrip/fx/' }) : null;
      return { A, rodC, fin: window.ORMUNDOS && ORMUNDOS.finSonido ? ORMUNDOS.finSonido(A, sal, .9) : null, nota, soplo, viento(v, f) { gv.gain.setTargetAtTime(v, A.currentTime, .3); fv.frequency.setTargetAtTime(f, A.currentTime, .3); }, motor(v, rpm) { gm.gain.setTargetAtTime(v, A.currentTime, .25); os.forEach((o, i) => o.frequency.setTargetAtTime([48, 72.4, 144.6][i] * rpm, A.currentTime, .2)); fm.frequency.setTargetAtTime(300 + 500 * rpm, A.currentTime, .3); },
        bip(f, dur) { nota(f, .06, dur, 'square', 0, .3); nota(f * 2, .02, dur, 'sine', 0, .3); }, chirrido(p) { if (gr('robot' + (1 + Math.floor(Math.random() * 3)), .45, p, vr())) return; const f = 700 + Math.random() * 900; nota(f, .028, .09, 'square', f * 1.6, p); nota(f * 1.3, .024, .08, 'square', f * .8, p, .12); nota(f * 1.7, .02, .1, 'sine', f * 2.2, p, .24); },
        dron(k, p) { gE.gain.setTargetAtTime(k * .11, A.currentTime, .3); lE.frequency.setTargetAtTime(500 + k * 1400, A.currentTime, .3); if (pE) pE.pan.setTargetAtTime(p || 0, A.currentTime, .2); },
        rompe() { soplo(1.6, 300, 4800, .3, 0, 0, .5); soplo(.9, 5200, 900, .22, 0, .25, .7); for (let i = 0; i < 14; i++) nota(1800 + Math.random() * 2600, .028, .09, 'sine', 900 + Math.random() * 900, (Math.random() - .5) * 1.6, .1 + i * .075 + Math.random() * .05); nota(90, .14, .7, 'sine', 35, 0); },
        lanza() { nota(70, .16, 2.4, 'sawtooth', 620, 0); nota(35, .2, 2.6, 'sine', 90, 0); soplo(2.8, 250, 5200, .2, 0); }, zumbido(p) { if (gr('zumbido', .3, p, vr())) return; nota(190, .035, .7, 'square', 300, p); nota(285, .02, .7, 'sawtooth', 240, p); },
        rugido(p) { nota(62, .16, 2.6, 'sawtooth', 128, p); nota(93, .1, 2.6, 'sawtooth', 61, p); nota(420, .03, 1.6, 'sine', 1400, p, .3); soplo(2.6, 200, 1500, .14, p); }, portal() { nota(160, .09, 1.3, 'sine', 2600, 0); nota(240, .05, 1.3, 'triangle', 3200, 0, .08); soplo(1.6, 500, 7000, .14, 0); },
        salto(p) { nota(1180, .05, .9, 'sine', 0, p); nota(1770, .03, .7, 'sine', 0, p, .09); soplo(.5, 1800, 600, .07, p); }, vapor(p) { soplo(.7, 2600, 5200, .035, p, 0, 1.4); }, chisporroteo(p) { soplo(.06, 5200, 7000, .03, p, 0, 2); },
        petardo(p, dist) { const t0 = Math.min(.35, dist / 900), v = cl(26 / Math.max(30, dist), .03, .22), bf = GB['cohete' + (1 + Math.floor(Math.random() * 4))]; if (bf && A.state === 'running') { const s0 = A.createBufferSource(), g0 = A.createGain(); s0.buffer = bf; s0.playbackRate.value = .94 + Math.random() * .12; g0.gain.value = v * 1.5; s0.connect(g0); pan(g0, p); s0.start(A.currentTime + t0); return; } soplo(.9, 700, 90, v, p, t0, .5); soplo(.5, 4200, 2600, v * .35, p, t0 + .1, 1.5); }, fiesta() { [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, .05, .9, 'triangle', 0, -.3 + i * .15, i * .13)); },
        laser(p) { if (gr('laser', .3, p, .9 + Math.random() * .25)) return; const f = 1500 + Math.random() * 900; nota(f, .028, .16, 'sawtooth', f * .22, p); }, co2(p) { if (gr('humo', .6, p, vr())) return; soplo(1.2, 2600, 6200, .1, p, 0, .7); soplo(.5, 900, 2200, .06, p); }, confeti(p) { soplo(.1, 1400, 3200, .09, p, 0, 1.2); nota(880, .03, .12, 'triangle', 1500, p); },
        chapuzon(p) { soplo(.8, 1000, 260, .1, p, 0, .6); soplo(.5, 3200, 1600, .05, p, .08, 1.2); }, gaviota(p) { if (gr('gaviotas', .45, p, vr())) return; [0, .2, .38].forEach((d, i) => { nota(1350 - i * 60, .022, .16, 'sawtooth', 950, p, d); nota(2700 - i * 120, .008, .16, 'sine', 1900, p, d); }); },
        vitores(p) { if (gr('vitores', .7, p)) return; soplo(1.5, 600, 1500, .07, p - .3, 0, .7); soplo(1.3, 900, 2100, .06, p + .3, .15, .7); [520, 660, 580].forEach((f, i) => nota(f, .02, .35, 'triangle', f * 1.7, p + (i - 1) * .4, .1 + i * .12)); },
        roce() { soplo(.35, 4200, 2800, .035, 0, 0, 7); }, cruza(p) { if (!gr('aerocoche', .7, p, vr())) this.zumbido(p); }, surtidor(p) { if (!gr('surtidor', .6, p, vr())) this.chapuzon(p); }, paso(p) { soplo(.4, 260, 1500, .12, p, 0, .6); nota(90, .1, .4, 'sine', 45, p); }, arcade(p) { const f = [523, 659, 784, 988, 1175, 1568][Math.floor(Math.random() * 6)]; nota(f, .012, .07, 'square', 0, p); if (Math.random() < .3) nota(f * 1.5, .01, .07, 'square', 0, p, .08); },
        pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { A.close(); } catch (e) {} }, 500); } catch (e) {} } }; }

    /* ---------- v50.6 · androides con trabajo (nada de saltitos): parejas que llevan una caja metálica de un lado a otro, soldadores agachados y operarios en consolas;
       más 8 robots riggeados (a3D-robot, 4,5 k triángulos, 22 huesos) con clips de Mixamo y 6 tintes mezclados entre ellos. Va al final de la construcción para no mover el azar de la ciudad (rnd). ---------- */
    const gBox = fusion(T, [[B(.5, .5, 1.15), 0x6b7389, 0, o => o.position.y = 0], [B(.52, .06, .9), 0xffffff, 2, o => o.position.y = .21], [B(.52, .06, .9), 0xffffff, 2, o => o.position.y = -.21], [B(.56, .5, .06), 0x2a2f45, 0, o => o.position.z = .4], [B(.56, .5, .06), 0x2a2f45, 0, o => o.position.z = -.4]]), IBX = inst(gBox, MAT(), 16);
    const BXC = [], cBx = new T.Color(); let nBx = 0; const bxPon = (k, x, y, z, ry, sx, sy, sz, col) => { pone(IBX, k, x, y, z, ry, sx, sy, sz); IBX.setColorAt(k, cBx.set(col)); };
    for (let k = 0; k < 16; k++) bxPon(k, 0, -9999, 0, 0, 0, 0, 0, NEON[0]);
    { const XM = -560, pares = [[XM - 2.8, -178, -142, 1.25, 0], [XM - 2.8, -98, -56, 1.35, 2.1], [XM - 2.8, 6, 46, 1.2, 4.3]], sue = [[XM - 4.4, -128, Math.PI / 2], [XM + 4.4, -40, -Math.PI / 2], [XM - 4.4, 68, Math.PI / 2]], con = [[XM - 4.4, -176, Math.PI / 2], [XM + 4.4, -92, -Math.PI / 2], [XM - 4.4, 18, Math.PI / 2]];
      pares.forEach((q, k) => { const f = q[4]; [-.75, .75].forEach(of => { const a = androide(q[0] + of, 0, q[1], 0, 'carga', { xa: q[0] + of, xb: q[0] + of, za: q[1], zb: q[2], len: Math.abs(q[2] - q[1]), vel: q[3], f, mira: 0, gira: 0, ox: of, c: TINTES[(k * 2 + (of > 0 ? 1 : 0)) % 6] }); if (of > 0) BXC.push({ a, k: nBx++, col: ['#b8c4e8', '#ffd9a0', '#a8f0d8'][k] }); }); });
      sue.forEach((q, k) => { const a = androide(q[0], 0, q[1], q[2], 'suelda', { mira: 0, gira: 0, c: TINTES[(k + 2) % 6] }); a.sue = 1; });
      con.forEach((q, k) => { androide(q[0], 0, q[1], q[2], 'juega', { mira: 1, gira: 0, c: TINTES[(k + 4) % 6] }); bxPon(8 + k, q[0] + Math.sin(q[2]) * .62, .46, q[1] + Math.cos(q[2]) * .62, q[2], 2, 1.8, .5, NEON[[1, 4, 2][k]]); }); }
    IBX.instanceMatrix.needsUpdate = true; IBX.instanceColor.needsUpdate = true;
    VIVE.push((dt, t, s, corre) => { let hay = false; BXC.forEach(b => { const a = b.a, d2 = (a.x - posV.x) ** 2 + (a.z - posV.z) ** 2, ok = CIU.visible && d2 < 90 * 90; if (ok) hay = true; if (ok || b.on) { bxPon(b.k, a.x - .75, ok ? .98 + Math.abs(Math.cos(a.ph || 0)) * .008 : -9999, a.z, 0, 1, 1, 1, b.col); b.on = ok; } }); if (hay || BXC.some(b => b.on === false)) { IBX.instanceMatrix.needsUpdate = true; IBX.instanceColor.needsUpdate = true; }
      /* chispas del soldador */
      if (corre) AND.forEach(a => { if (!a.sue || (a.x - posV.x) ** 2 + (a.z - posV.z) ** 2 > 60 * 60 || !CIU.visible) return; if ((a.tCh = (a.tCh || 0) + dt) > .08 && Math.sin(t * 2.2 + a.f) > -.3) { a.tCh = 0; const x = a.x + Math.sin(a.ry) * .72, z = a.z + Math.cos(a.ry) * .72; chispa(4, x, .34, z, () => [(rnd() - .5) * 3, 1 + rnd() * 3.5, (rnd() - .5) * 3], [1, .78, .4], .5, .7, 1, 0); luz(x, .4, z, 4.5 + rnd() * 3, .7, .85, 1); } }); });
    /* robots riggeados: se montan al llegar los modelos (L[16] robot-rig, L[17] mixamo-clips); solo se pinta lo que está a < 34 m */
    const RR = [], RRD = [[-564.6, -182, Math.PI / 2, 'Waving', 0], [-555.4, -150, -Math.PI / 2, 'Interact', 1, 1], [-557.4, -132, 0, 'Walking_A', 2, 0, -86, 1.3], [-555.4, -72, -Math.PI / 2, 'Cheering', 3], [-564.5, -4, Math.PI / 2, 'PickUp', 4], [-555.4, 40, -Math.PI / 2, 'Interact', 5, 1], [-564.5, 84, Math.PI / 2, 'Waving', 1], [4.8, 10, -Math.PI / 2, 'Cheering', 3]];
    const TIR = [[1, 1, 1], [1, .78, .12], [1, .35, .65], [.2, .9, .8], [1, .55, .1], [.65, .6, 1]];
    let SUk = null;
    const montaRR = (L) => { const g = L[16], cl = L[17]; if (!g || !cl || !SUk || !cl.animations.length) return; const mats = [], ys = [0, 0, 0, 0, 0, 0, 0, y0E + .23];
      RRD.forEach((d, k) => { const sc = SUk.clone(g.scene), G = new T.Group(); let mp = null; sc.traverse(o => { if (o.isMesh) { if (!mp) mp = o.material.map; o.frustumCulled = false; } }); if (!mats[d[4]]) { const m = mPBR({ map: crudo(mp), tin: .5, rug: .55, gan: 1.3 }); m.vertexShader = m.vertexShader.replace('uniform vec4 uOnda;', 'uniform vec4 uOnda; uniform vec3 uTi;').replace('vTi=vec3(1.);', 'vTi=uTi;'); m.uniforms.uTi = { value: new T.Vector3().fromArray(TIR[d[4]]) }; mats[d[4]] = m; }
        sc.traverse(o => { if (o.isMesh) o.material = mats[d[4]]; }); G.add(sc); G.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(sc), alto = bb.max.y - bb.min.y; if (alto > .1) { const e = 1.8 / alto; sc.scale.multiplyScalar(e); sc.position.y = -bb.min.y * e; }
        const c0 = T.AnimationClip.findByName(cl.animations, d[3]) || cl.animations[0], c = c0.clone(); c.tracks = c.tracks.filter(tr => /\.quaternion$/.test(tr.name)); const mx = new T.AnimationMixer(sc), ac = mx.clipAction(c); ac.play(); ac.time = (k * 1.37) % Math.max(.5, c.duration); G.visible = false; CIU.add(G);
        const r = { G, mx, x: d[0], z: d[1], y: ys[k], ry: d[2], cam: d[3] === 'Walking_A', zb: d[6], vel: d[7] || 1.3, f: k * 3.1 }; if (d[5]) bxPon(k === 1 ? 12 : 13, d[0] + Math.sin(d[2]) * .62, .46, d[1] + Math.cos(d[2]) * .62, d[2], 2, 1.8, .5, NEON[[4, 1, 2, 0][k % 4]]); RR.push(r); }); IBX.instanceMatrix.needsUpdate = true; IBX.instanceColor.needsUpdate = true; };
    VIVE.push((dt, t) => { for (let k = 0; k < RR.length; k++) { const r = RR[k], ok = CIU.visible && (r.x - posV.x) ** 2 + (r.z - posV.z) ** 2 < 34 * 34; r.G.visible = ok; if (!ok) continue; let x = r.x, z = r.z, ry = r.ry; if (r.cam) { const len = Math.abs(r.zb - r.z), u = (t * r.vel + r.f) % (2 * len), q = u < len ? u / len : 2 - u / len; z = mz(r.z, r.zb, q); ry = u < len ? 0 : Math.PI; } r.G.position.set(x, r.y, z); r.G.rotation.y = ry; r.mx.update(dt); } });
    /* ---------- momentos del viaje: [segundo, lo que pasa] ---------- */
    const tL = R.tK('puerta'), tPin = R.tDe(sP + 5), tPout = R.tDe(sSal + 2), tFre = R.tK('freno'), tCur = R.tK('mercado') - 3;
    const mira = (a, c, d) => { if (MS) { MS.miraObj = a; MS.cabObj = c || 0; MS.tMira = d || 3; } };
    const EV = [[.3, () => { if (SN) SN.chirrido(-.5); }], [1.6, () => { if (SN) SN.chirrido(.5); mira(.5, 0, 2.5); }], [tL - 3, () => { pintaCuenta('3'); if (SN) SN.bip(660, .14); }], [tL - 2, () => { pintaCuenta('2'); if (SN) SN.bip(660, .14); }], [tL - 1, () => { pintaCuenta('1'); if (SN) SN.bip(660, .14); mira(0, .1, 4); }],
      [tL, () => { pintaCuenta('>'); if (SN) { SN.bip(1320, .6); SN.lanza(); } }], [R.tDe(sDr1) - .3, () => { if (SN) SN.zumbido(0); mira(.3, -.2, 3); }], [tDr2 - 2.2, () => { if (SN) { SN.zumbido(-.4); SN.zumbido(.4); } }], [dT0 - 3.2, () => { if (SN) SN.rugido(-.2); mira(.25, -.35, 5); }],
      [tCur + 2, () => { if (SN) SN.chirrido(.6); }], [tCur + 8, () => { if (SN) SN.chirrido(.6); }], [R.tDe(GIG.s) - 5, () => { mira(-.12, -.3, 5); if (SN) SN.nota(55, .14, 2.2, 'sawtooth', 40, .6); }], [tPin - 1.1, () => { if (SN) SN.portal(); }], [tPout - .7, () => { if (SN) SN.portal(); }],
      [tFre + 1, () => { if (SN) SN.fiesta(); }], [DUR - 2.4, () => { if (SN) SN.fiesta(); pintaCuenta(''); }]].sort((a, b) => a[0] - b[0]); let iEv = 0;

    /* ---------- reloj del viaje (se maneja como un vídeo) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => 4 }, currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; reinicia(); } } });
    ctrl.play = () => { pausa = false; if (SN) SN.pausa(false); else SN = sonido(); return Promise.resolve(); }; ctrl.pause = () => { pausa = true; if (SN) SN.pausa(true); };
    function reinicia() { iEv = EV.findIndex(e => e[0] > tt); if (iEv < 0) iEv = EV.length; PEZ.forEach(p => { p.sal = 0; }); pintaCuenta(tt < tL - 3 || tt > tL + 4 ? '' : '>'); }
    ctrl.play();

    const mLk = new T.Matrix4(), mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), rz = new T.Matrix4(), pos = V3(0, 0, 0), posV = V3(0, 0, 0), fw = V3(0, 0, 0), sd = V3(0, 0, 0), up = V3(0, 0, 0), v3 = V3(0, 0, 0), v4 = V3(0, 0, 0), UPW = V3(0, 1, 0), bandas = V3(0, 0, 0);
    /* ---------- v52.19 · lluvia de neón: 2.400 rayas que caen alrededor del viajero (una sola llamada; el vértice se enrolla en una caja de 70 m que sigue a la cámara) ---------- */
    const RAIN = (() => { const n = 2400, pa = new Float32Array(n * 6), ae = new Float32Array(n * 2), rr2 = semilla(1213); for (let i = 0; i < n; i++) { const x = rr2() * 70, y = rr2() * 40, z = rr2() * 70; pa.set([x, y, z, x, y, z], i * 6); ae[i * 2] = 0; ae[i * 2 + 1] = 1; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pa, 3)); g.setAttribute('aE', new T.BufferAttribute(ae, 1)); const uRd = { value: V3(0, -1.6, 0) };
      const m = new T.LineSegments(g, sombra(`attribute float aE; uniform vec3 uCam; uniform vec3 uRd; varying float vA; void main(){ vec3 p=position; p.x=mod(p.x-uCam.x,70.)-35.+uCam.x; p.z=mod(p.z-uCam.z,70.)-35.+uCam.z; p.y=mod(p.y-uT*30.,40.)-10.+uCam.y; vA=1.-aE*.8; p-=aE*uRd; gl_Position=coloca(vec4(p,1.)); }`,
        `varying float vA; void main(){ gl_FragColor=vec4(vec3(.5,.7,1.)*.32*vA*(1.-nbF(vD)*.5),1.); }`, { suma: true, u: { uCam, uRd } })); m.frustumCulled = false; m.renderOrder = 5; m.visible = false; W.add(m); return { m, uRd }; })();
    /* v52.19 · persecución: tres patrulleros te siguen y disparan trazadoras; los disparos revientan fachadas por delante */
    const POL = { sh: 0, ex: 0, on: false, o: V3(0, 0, 0), tg: V3(0, 0, 0), q: V3(0, 0, 0) };
    let drRomp = 0; const est = { s: 0, v: 0, ban: 0, i: 0 }; let tVap = 0, tFue = 0, tConf = 0, tChir = 3, vAnt = 0;
    function donde(t) { const s = R.sDe(t), f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), j = (i + 1) % R.N, k = f - i; est.s = s; est.i = i; est.v = t <= CFG.espera || t >= R.tAc[R.N] ? 0 : mz(R.V[i], R.V[i + 1], k); est.ban = mz(R.ban[i], R.ban[j], k);
      pos.copy(R.P[i]).lerp(R.P[j], k); fw.copy(R.F[i]).lerp(R.F[j], k).normalize(); sd.crossVectors(fw, UPW).normalize(); up.crossVectors(sd, fw).normalize(); mt.makeBasis(sd, up, v3.copy(fw).negate()); posV.copy(pos).addScaledVector(sd, OX); mt.setPosition(posV); }
    const pezCam = p => (u, o) => { u = cl(u, 0, 1.25); o.lerpVectors(p.a, p.b, u); o.y = -1 + (p.y + 1) * 4 * u * (1 - u); return o; };
    PEZ.forEach(p => { p.f = pezCam(p); });

    const M = { ctrl, dur: DUR, cfg: CFG, est, R, marcas: () => ({ tiburon: PEZ.map(p => p.t0), peces: BANCO.map(q => R.tDe(q.s - q.ant)), surtidor: GEI.map(g => R.tDe(g.s - 26)), club: [R.tDe(sKin), R.tDe(sKout)], bloque: [R.tDe(sBin), R.tDe(sBout)], cruza: CRUZA.map(c => R.tDe(c.s - 34)) }),
      avanza(dt, Bm) { if (fin) return; if (FQ) FQ.guarda(); tReloj += dt; const corre = !pausa && !acabado, dv = corre ? dt : 0; if (corre) { tt += dt; tVivo += dt; if (tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        donde(tt); const s = est.s, t = tReloj;
        ry.makeRotationY(-yaw); rz.makeRotationZ(-est.ban * .3 + (Math.sin(t * 41) * .0016 + Math.sin(t * 27.3 + 1) * .0012) * (est.v / 31) ** 2 * (pausa ? 0 : 1));   /* v50.6 · vibración de viento proporcional a v² (≈ ±0,16° a 31 m/s) */ mr.copy(mt).multiply(rz).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        UC.uT.value = t; uTv.value = tVivo; UC.uSeat.value.copy(mr); uCam.value.copy(posV); cielo.position.copy(posV); if (op.R) uPx.value = (op.R.xr && op.R.xr.isPresenting ? 1900 : op.R.domElement.height) * .62;
        /* la música mueve las luces; si no llegan las bandas, un pulso propio */
        if (Bm) bandas.set(Bm[0] || 0, Bm[1] || 0, Bm[2] || 0); else { const p = Math.exp(-((tt * 2.05) % 1) * 4); bandas.set(p * .8, .35 + .3 * Math.sin(tt * 3.1), .3 + .3 * Math.sin(tt * 5.3 + 1)); } UC.uB.value.lerp(bandas, Math.min(1, dt * 12 + (dt ? 0 : 1)));
        /* qué se ve en cada tramo */
        const enTunel = s > sP + 16 && s < sSal - 12; CIU.visible = !enTunel; CIB.visible = s > sP - 170 && s < sSal + 120; UC.uNb.value = 1.3 + .35 * ss(R.sK('plazaFin'), R.sK('mercado'), s) * (1 - ss(R.sK('giro'), sP, s));
        { const lluvia = CIU.visible && !(s > sKin - 6 && s < sKout + 6) && !(s > sBin - 6 && s < sBout + 6) && tt > CFG.espera + 8; RAIN.m.visible = lluvia; if (lluvia) { const i0 = Math.floor(s / R.ds) % R.N, f1 = R.F[i0]; RAIN.uRd.value.set(-f1.x * est.v * .035, -1.6, -f1.z * est.v * .035); } }
        const dP = tt - tPin, dS = tt - tPout, dest = d => d < 0 ? Math.exp(d * 6) : Math.exp(-d * 2.4); velo.material.opacity = Math.min(.95, dest(dP) * .9 + dest(dS) * .95); velo.visible = velo.material.opacity > .01; uPor.value = 1 + .5 * Math.sin(t * 9);
        /* estación: cuenta atrás y lanzamiento */
        uLan.value = tt < tL + 7 ? ss(tL - .25, tL + .8, tt) : 0;
        while (corre && iEv < EV.length && tt >= EV[iEv][0]) { try { EV[iEv][1](); } catch (e) {} iEv++; }
        ANI.forEach(f => f(t)); FOCOS.forEach(f => { f[0].rotation.set(Math.sin(t * .31 + f[1]) * .55, 0, Math.cos(t * .23 + f[1] * 1.7) * .55); });
        nLuz = 0;
        /* tráfico */
        if (CIU.visible) { const e = ICo.instanceMatrix.array, In = MOD.coches, e2 = In ? In.instanceMatrix.array : null; let nn = 0; for (let k = 0; k < COCHES.length; k++) { const c = COCHES[k]; c.u += c.dir * c.v * dv; if (c.u > c.b) c.u = c.a; else if (c.u < c.a) c.u = c.b; const fd = Math.min(1, (c.u - c.a) / 14, (c.b - c.u) / 14), x = c.eje === 'x' ? c.c : c.u, z = c.eje === 'x' ? c.u : c.c, o = k * 16, q = fd * 1.25;
            /* matriz a mano: el morro (−z) hacia donde va */ let ax, az; if (c.eje === 'x') { ax = 0; az = c.dir; } else { ax = c.dir; az = 0; } e[o] = -az * q; e[o + 1] = 0; e[o + 2] = ax * q; e[o + 3] = 0; e[o + 4] = 0; e[o + 5] = q; e[o + 6] = 0; e[o + 7] = 0; e[o + 8] = -ax * q; e[o + 9] = 0; e[o + 10] = -az * q; e[o + 11] = 0; e[o + 12] = x; e[o + 13] = c.alt; e[o + 14] = z; e[o + 15] = 1;
            if (fd > .5) { luz(x + ax * 2.8, c.alt, z + az * 2.8, 2.6, 1, .95, .8); luz(x - ax * 2.8, c.alt, z - az * 2.8, 2.2, 1, .1, .1); }
            if (In && nn < 40 && (x - posV.x) ** 2 + (z - posV.z) ** 2 + (c.alt - posV.y) ** 2 < 13000) { const o2 = nn * 16; for (let i = 0; i < 16; i++) e2[o2 + i] = e[o + i]; In.setColorAt(nn, cTmp.set(NEON[k % 7])); nn++; e[o] = e[o + 2] = e[o + 5] = e[o + 8] = e[o + 10] = 0; } }
          ICo.instanceMatrix.needsUpdate = true; if (In) { In.count = nn; In.visible = nn > 0; In.instanceMatrix.needsUpdate = true; In.instanceColor.needsUpdate = true; } }
        /* escolta en la bajada: cuatro coches que te adelantan y, al acabar, se van en formación en V (carriles propios, sin tocarse) y suben hasta perderse por el horizonte de la ciudad (v52.14) */
        { const sA = R.sK('boca') + 20, sB = R.sK('avenida') - 20, on = s > sA - 20 && s < sB + 340; ICa.visible = on; if (on) { const k0 = ss(sA, sA + 120, s), k1 = ss(sB - 70, sB + 40, s), k2 = ss(sB, sB + 330, s); for (let k = 0; k < 4; k++) { const rel = -26 + k0 * (38 + k * 11) + k1 * [0, 14, 28, 42][k] + k2 * (160 + k * 75) + Math.sin(t * .9 + k * 2) * 2.5 * (1 - k1), lat0 = [-5.4, 5.2, -6.3, 6.4][k], lat = lat0 + k1 * ([-8, 8, -16, 16][k] - lat0), dy = [1.2, -.6, 3.4, 2.4][k] + k1 * (8 + k * 5) + k2 * (45 + k * 28) + Math.sin(t * 1.3 + k) * .5, ii = Math.floor((((s + rel) / R.ds) % R.N + R.N) % R.N);
              R.en(s + rel, lat, dy, v3); pone(ICa, k, v3.x, v3.y, v3.z, R.rumbo(s + rel) - lat * k1 * .08, 1.3, 1.3, 1.3, Math.asin(cl(R.F[ii].y, -1, 1)) + k1 * .35, -lat * .03); R.en(s + rel - 3.2, lat, dy, v4); luz(v4.x, v4.y, v4.z, 2.6, 1, .12, .12); } ICa.instanceMatrix.needsUpdate = true; } }
        /* v52.19 · persecución: tres patrulleros detrás de ti disparan trazadoras que pasan a tu lado y revientan las fachadas de delante (dos tramos: salida de la plaza y mercado→portal) */
        { const on = CIU.visible && ((s > R.sK('plaza') + 10 && s < R.sK('bloque') - 25) || (s > R.sK('taller') - 30 && s < R.sK('portal') - 50)); if (on || POL.on) { if (on) ICa.visible = true; const i0 = Math.floor(s / R.ds) % R.N, F0 = R.F[i0];
            for (let k = 0; k < 3; k++) { if (on) { const rel = -20 - k * 11 + Math.sin(t * .8 + k * 2.1) * 3, lat = [-3.2, 3.6, 0][k] + Math.sin(t * 1.1 + k) * 2.2, dy = [1.8, 2.6, 4.4][k] + Math.sin(t * 1.7 + k * 3) * .6, ii = Math.floor((((s + rel) / R.ds) % R.N + R.N) % R.N); R.en(s + rel, lat, dy, v3); pone(ICa, 12 + k, v3.x, v3.y, v3.z, R.rumbo(s + rel), 1.3, 1.3, 1.3, Math.asin(cl(R.F[ii].y, -1, 1)), -lat * .04); luz(v3.x, v3.y + 1, v3.z, 3, ((t * 6 + k) % 1) < .5 ? 1 : .1, .1, ((t * 6 + k) % 1) < .5 ? .1 : 1); } else pone(ICa, 12 + k, 0, -500, 0, 0, 0, 0, 0, 0, 0); }
            ICa.instanceMatrix.needsUpdate = true; POL.on = on;
            if (on && corre && (POL.sh += dt) > .17) { POL.sh = 0; const k = Math.floor(rnd() * 3); R.en(s - 18 - k * 11, [-3.2, 3.6, 0][k], [1.8, 2.6, 4.4][k] + 1, POL.o); POL.tg.copy(posV).addScaledVector(F0, 34 + rnd() * 14); POL.tg.x += (rnd() - .5) * 11; POL.tg.y += (rnd() - .3) * 5; POL.q.copy(POL.tg).sub(POL.o).normalize().multiplyScalar(105);
              chispa(1, POL.o.x, POL.o.y, POL.o.z, () => [POL.q.x, POL.q.y, POL.q.z], rnd() < .6 ? [1, .12, .1] : [.2, .9, 1], 2.6, .85, 0, 0); luz(POL.o.x, POL.o.y, POL.o.z, 4, 1, .7, .3); if (SN && rnd() < .5) SN.laser(rnd() * 2 - 1); }
            if (on && corre && (POL.ex -= dt) < 0) { POL.ex = 1.6 + rnd() * 1.4; R.en(s + 60 + rnd() * 50, (rnd() < .5 ? -1 : 1) * (11 + rnd() * 5), 4 + rnd() * 9, v4); fuego(v4.x, v4.y, v4.z, [1, .5, .15]); } } }
        /* drones: una bandada sale en estampida de la boca del tubo; otra viene de frente por la avenida y se abre al llegar a ti */
        { const tB = R.tDe(sDr1), a1 = tt > tB - 1.5 && tt < tB + 7, a2 = tt > tDr2 - 8 && tt < tDr2 + 1.2; IDr.visible = a1 || a2;
          if (a1) { const d = Math.max(0, tt - tB + 1.5); DRON.forEach((q, k) => { const an = q.f * 4 + k, r = 4.8 + q.f * .25 + d * (2.4 + (k % 5)) * ss(.6, 3, d) * 2; R.en(sDr1 + 16 + (k % 7) * 4 + d * (5 + k % 4) * 3, Math.cos(an) * r, Math.sin(an) * r * .7 + 1, v3); pone(IDr, k, v3.x, v3.y + Math.sin(t * 7 + k) * .15, v3.z, R.rumbo(sDr1) + an, 1.5, 1.5, 1.5, .2); luz(v3.x, v3.y, v3.z, 1.3, 1, .15, .15); }); }
          else if (a2) DRON.forEach((q, k) => { const sr = sDr2 + (tDr2 - tt) * 27 + k * 2.4 - 20, dist = sr - s, ab = Math.max(0, 38 - Math.abs(dist)), sg = q.l < 0 ? -1 : 1, arriba = k % 3 === 0; const lat = arriba ? q.l * .8 : sg * (Math.max(Math.abs(q.l), .7) + ab * .085), dy = arriba ? q.h * .5 + 1 + ab * .075 : q.h;
            R.en(sr, lat, dy + Math.sin(t * 6 + k) * .12, v3); pone(IDr, k, v3.x, v3.y, v3.z, R.rumbo(sr) + Math.PI, 1.4, 1.4, 1.4, .25, sg * ab * .02); luz(v3.x, v3.y, v3.z, 1.3, 1, .15, .15); });
          if (a1 || a2) { IDr.setMatrixAt(ND1, o3.matrix.makeScale(0, 0, 0)); IDr.instanceMatrix.needsUpdate = true; } }
        /* el dron curioso */
        { const d = tt - tCur, on = d > 0 && d < 15; CUR.visible = on; if (on) { const en = ss(0, 2.2, d), fu = ss(12.2, 15, d); CUR.position.set(mz(7, 1.7, en) + fu * 5 + Math.sin(t * 1.7) * .22, mz(5, .3, en) + fu * 9 + Math.sin(t * 2.3) * .14, mz(-16, -3.4, en) - fu * 14 + Math.sin(t * 1.1) * .3); CUR.lookAt(0, 0, 0); CUR.rotateY(Math.PI); CUR.rotateZ(Math.sin(t * 3) * .12); } }
        /* el dragón */
        { const on = CIU.visible && s > R.sK('boca') && s < R.sK('mercado') + 60; const dv = on && tt > DRN.tL - .2 && tt < DRN.tB + 7.5, hd = DRN.pinta(tt, t, dv); if (dv) { if (tt < DRN.tB + .6 && tt > DRN.tB - 1.5) luz(hd.x, hd.y, hd.z, 14, 1, .6, .3); const dd = hd.distanceTo(posV), kk = cl(1 - dd / 280, 0, 1); if (SN && corre) { SN.dron(tt < DRN.tB + 4 ? kk * kk : 0, cl(v4.copy(hd).sub(posV).dot(sd) / Math.max(30, dd), -1, 1)); if (!drRomp && tt > DRN.tB - .5 && tt < DRN.tB + 2) { drRomp = 1; SN.rompe(); } else if (tt < DRN.tB - 3) drRomp = 0; } } else if (SN) SN.dron(0, 0); GLOBO.position.y = 34 + Math.sin(t * .7) * .8; }
        /* robots: los que tienes cerca te miran y saludan; en la estación, fiesta al salir y al volver */
        { const fiesta = tt < tL + 2 || tt > tFre; let toca = false; for (let k = 0, nR = MOD.and ? 0 : ROB.length; k < nR; k++) { const r = ROB[k], dx = posV.x - r.x, dz = posV.z - r.z; if (dx * dx + dz * dz > 75 * 75 && r.ya) continue; r.ya = 1; toca = true; const e = r.e, bote = r.modo === 'baila' ? Math.abs(Math.sin(t * 4 + r.f)) * .14 : r.modo === 'fiesta' && fiesta ? Math.abs(Math.sin(t * 6 + r.f)) * .2 : Math.sin(t * 2 + r.f) * .05;
            const ob = Math.atan2(dx, dz) + (r.modo === 'baila' ? Math.sin(t * 2 + r.f) * .7 : 0); let da = ob - r.ry; da = Math.atan2(Math.sin(da), Math.cos(da)); r.ry += da * Math.min(1, dt * 4 + (dt ? 0 : 1)); const cy = Math.cos(r.ry), sy = Math.sin(r.ry), y = r.y + bote * e;
            pone(IR, k, r.x, y, r.z, r.ry, e); const dos = r.modo === 'baila' || (r.modo === 'fiesta' && fiesta); for (let j = 0; j < 2; j++) { const lx = (j ? .34 : -.34) * e, ang = (j || dos) ? 2.55 + Math.sin(t * (dos ? 7 : 9) + r.f + j * 1.5) * .42 : .18; pone(IB, k * 2 + j, r.x + cy * lx, y + 1.12 * e, r.z - sy * lx, r.ry, e, e, e, 0, j ? ang : -ang); } }
          if (toca) { IR.instanceMatrix.needsUpdate = true; IB.instanceMatrix.needsUpdate = true; } if (SN && corre && (tChir -= dt) < 0) { tChir = 2.2 + Math.random() * 3; if (s < 40 || s > R.L - 30 || (s > R.sK('plazaFin') + 60 && s < R.sK('taller') + 20)) SN.chirrido(Math.random() * 2 - 1); } }
        for (let k = 0; k < VIVE.length; k++) VIVE[k](dv, t, s, corre);
        ICa.count = POL.on ? 15 : evOn[2] || evOn[3] ? 12 : evOn[0] ? 6 : 4; ICo.visible = !(s > sKin + 6 && s < sKout - 6);   /* perf: sólo se dibujan las instancias vivas; sin tráfico dentro del club */
        /* mercado y taller: vapor, soldadura y el gigante */
        if (corre && (tVap += dt) > .09) { tVap = 0; for (let k = 0; k < VAP.length; k++) { const q = VAP[k], dz = q[2] - posV.z; if (Math.abs(q[0] - posV.x) > 30 || dz < 3 || dz > 34) continue; const alto = q[1] > 5, ph = (t * .7 + k * .37) % 1; if (ph > .55) continue;
              chispa(alto ? 4 : 2, q[0], q[1], q[2], () => [(rnd() - .5) * 1.4 + (q[0] > -560 ? .5 : -.5), alto ? -4 - rnd() * 3 : 4 + rnd() * 3, (rnd() - .5) * 1.4], alto ? [.24, .31, .46] : [.75, .42, .7], alto ? 3.8 : 8, 1.5, -.06, 1.6); if (SN && ph < .1 && dz < 20) SN.vapor(q[0] > posV.x ? .7 : -.7); } }
        SOLD.forEach(a => { const th1 = .5 + .22 * Math.sin(t * .9 + a.f), th2 = 1.75 + .3 * Math.sin(t * 1.4 + a.f * 2); a.a1.rotation.x = th1; a.a2.rotation.x = th2; if (!corre || Math.abs(a.z - posV.z) > 70 || Math.abs(a.x - posV.x) > 40) return; if ((a.tChis += dt) > .07 && Math.sin(t * 2.2 + a.f) > -.2) { a.tChis = 0; const y = 1.2 + 3.2 * Math.cos(th1) + 3.5 * Math.cos(th1 + th2), z = a.z + 3.2 * Math.sin(th1) + 3.5 * Math.sin(th1 + th2);
            chispa(4, a.x, y, z, () => [-1.5 - rnd() * 3, 1 + rnd() * 4.5, (rnd() - .5) * 5], [1, .78, .4], .55, .75, 1, 0); luz(a.x, y, z, 5 + rnd() * 4, .7, .85, 1); if (SN && rnd() < .3) SN.chisporroteo(-.7); } });
        { const g = GIG, dx = posV.x - g.G0.position.x, dz = posV.z - g.G0.position.z, cerca = Math.hypot(dx, dz) < 120; if (cerca) { const ob = cl(Math.atan2(-dz, -dx), -1.15, 1.15); g.giro += (ob - g.giro) * Math.min(1, dt * 2.5 + (dt ? 0 : 1)); g.cab.rotation.y = g.giro; g.cab.rotation.x = .2 + Math.sin(t * .8) * .03; g.mOjo.uniforms.uEm.value = 1 + .5 * Math.sin(t * 5) * ss(60, 20, Math.hypot(dx, dz));
            const al = ss(g.s - 52, g.s - 14, s) * (1 - ss(g.s + 8, g.s + 34, s)); g.hom.rotation.x = -.15 - al * 1.12 + Math.sin(t * 1.1) * .03; g.cod.rotation.x = -.25 - al * .5; g.pin.rotation.y = t * .8; const ab = .25 + .2 * Math.sin(t * 4) * al + al * .25; g.d1.rotation.z = -ab; g.d2.rotation.z = ab; } }
        /* la bahía: medusas, peces que saltan y fuegos sobre la megatorre */
        if (CIU.visible) { for (let k = 0; k < MED.length; k++) { const q = MED[k], pu = 1 + .12 * Math.sin(t * 1.3 + k * 2); pone(MED.I, k, q[0] + Math.sin(t * .11 + k) * 12, q[1] + Math.sin(t * .4 + k * 1.7) * 3, q[2] + Math.cos(t * .09 + k * 2) * 10, t * .1 + k, q[3] * pu, q[3] * (2 - pu), q[3] * pu); } MED.I.instanceMatrix.needsUpdate = true; }
        if (MOD.tib) MOD.tib.forEach(q => { q.G.visible = false; });
        PEZ.forEach((p, k) => { const a = (tt - p.t0) / 2.6, on = a > 0 && a < 1.3 && CIU.visible; if (!p.tib) p.m.visible = on; else if (on) p.m.visible = true; if (on) { p.f(Math.min(a, 1.2), v3); p.f(Math.min(a, 1.2) + .02, v4); p.m.position.copy(v3); p.m.quaternion.setFromRotationMatrix(mLk.lookAt(v4, v3, UPW)); if (!p.tib) p.m.rotateY(Math.sin(t * 9 + k) * .16); } if (!corre) return; if (on && p.sal === 0) { p.sal = 1; chispa(46, p.a.x, .2, p.a.z, () => [(rnd() - .5) * 5, 5 + rnd() * 7, (rnd() - .5) * 5], [.45, .9, 1], 1.5, 1.1, 1, 0); if (SN) SN.salto(-p.lado * .7); }
          if (a > 1 && p.sal === 1) { p.sal = 2; chispa(46, p.b.x, .2, p.b.z, () => [(rnd() - .5) * 5, 5 + rnd() * 7, (rnd() - .5) * 5], [1, .5, .85], 1.5, 1.1, 1, 0); if (SN) SN.soplo(.4, 1500, 500, .06, p.lado * .7); } if (on) { p.f(Math.min(a, 1), v3); luz(v3.x, v3.y, v3.z, 5, .5, .8, 1); } });
        if (corre && s > R.sK('bahia') - 40 && s < R.L - 30 && (tFue += dt) > 0) { tFue = -(.3 + rnd() * .6); const an = R.rumbo(s) + (rnd() - .5) * 2.4, r = 70 + rnd() * 150; fuego(posV.x - Math.sin(an) * r, posV.y + 28 + rnd() * 90, posV.z - Math.cos(an) * r, NV[Math.floor(rnd() * 6)]); }
        if (corre && (tt > tFre + 1 || tt < CFG.espera + 2) && (tConf += dt) > .12) { tConf = 0; R.en(s + 7 + rnd() * 8, (rnd() - .5) * 12, 3 + rnd() * 4, v3); const c = NV[Math.floor(rnd() * 6)]; chispa(7, v3.x, v3.y, v3.z, esfera(4), c, .7, 2.4, .25, .8); }
        LUZg.setDrawRange(0, nLuz); LUZg.attributes.position.needsUpdate = true; LUZg.attributes.aT.needsUpdate = true; LUZg.attributes.aCo.needsUpdate = true;
        /* la moto, Mevi y el sonido */
        const ac = dt > 0 ? cl((est.v - vAnt) / dt, -12, 12) : 0; vAnt = est.v;
        if (VEH) { const u = VEH.userData; u.avanza(dv, est.v); if (u.dash) u.dash(est.v, ac, UC.uB.value, t); u.mat.emissiveIntensity = 1 + UC.uB.value.x * .8; if (MS) { MS.bote = 0; MS.inclina = cl(-ac * .05, -.45, .5); } }
        L1.intensity = .7 + .5 * UC.uB.value.y; L2.intensity = .55 + .5 * UC.uB.value.x; if (enTunel) { const h = t * .17 + s * .011; L1.color.setHSL(h % 1, .9, .6); L2.color.setHSL((h + .4) % 1, .9, .6); } else { L1.color.setHex(0x58d8ff); L2.color.setHex(0xff4da6); }
        if (MV) { MV.avanza(dt); if (MS) MS.posa(dt); }
        if (SN) { const k = cl(est.v / 29, 0, 1), vivo = corre ? 1 : .3; SN.motor((.02 + .035 * k + Math.max(0, ac) * .004) * vivo, .8 + k * 1.5 + Math.max(0, ac) * .04); SN.viento(k * k * .11 * vivo, 500 + 900 * k); if (SN.fin) SN.fin(acabado); if (SN.rodC) SN.rodC.tick(dt, { v: est.v, s: est.s, fx: R.F[est.i].x, fz: R.F[est.i].z, pausa: !corre, aire: 0, suelo: {} }); } },
      recentra(a) { yaw = a; },
      quita() { fin = true; try { [COR.mx].concat(GENTE.map(q => q.mx), (MOD.tib || []).map(q => q.mx)).forEach(m => { if (m) { m.stopAllAction(); m.uncacheRoot(m.getRoot()); } }); } catch (e) {} if (MV) MV.quita(); if (SN) SN.para(); SN = null; if (VEH) try { VEH.userData.quita(); } catch (e) {}
        S.remove(W, C); S.background = fondoAntes || null; S.fog = nieblaAntes || null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); m.dispose(); } }); })); tira.forEach(x => { try { x.dispose(); } catch (e) {} }); } };
    const IR = inst(gRob, mSol, ROB.length, W), IB = inst(gBra, mSol, ROB.length * 2, W), cR = new T.Color(); ROB.forEach((r, k) => { IR.setColorAt(k, cR.set(r.c)); IB.setColorAt(k * 2, cR); IB.setColorAt(k * 2 + 1, cR); });
    /* v53.19 · MODO GAFAS: dentro de cada grupo de la ciudad (los que se encienden y apagan enteros) y por celdas de 120 m, las mallas fijas opacas con el mismo material se funden en una;
       la que se mueva, se muestre u oculte sale sola de la fundida (onride-gafas.js, ORQ.funde) */
    if (window.ORQ && ORQ.gafas) try { const mQ = new T.Vector3(); FQ = ORQ.funde([W].concat(W.children.filter(g => g.isGroup && g.name !== 'estacion')), { margen: 2, clave: (n, U, inv) => { mQ.setFromMatrixPosition(n.matrixWorld).applyMatrix4(inv); return Math.floor(mQ.x / 120) + ',' + Math.floor(mQ.z / 120); },
      excluye: n => n.isSkinnedMesh || n.isSprite || n.name === 'estacion' || n === cielo || (n.isGroup && n.parent === W), elegible: o => !o.material.transparent && o.geometry.attributes.position.usage === T.StaticDrawUsage }); if (window.ORDEBUG) window.ORCT_FUS = FQ; } catch (e) { console.warn('CYBERTRIP · fusión de gafas', e); }
    reinicia(); M.avanza(0, null);
    if (window.ORQ && ORQ.gafas) { const id = 'cybertrip'; (ORQ.pB || (ORQ.pB = new Promise(ok => { const s = document.createElement('script'); s.src = raiz + 'lib/onride-gafas-b.js?v=' + VER; s.onload = s.onerror = () => ok(); document.head.appendChild(s); }))).then(() => { if (ORQ.b && !fin) ORQ.b.activa(M, S, { raiz, id, cam: op.cam, lejos: { sprite: 110, piel: 90 } }); }); }   /* v53.19 · modo gafas (parte b): aligera las geometrías pesadas */
    return M; }

  /* se cuelga de ORMUNDOS en el sitio que ya tenía CYBERTRIP en el menú */
  const montaAntes = ORMUNDOS.monta, dur0 = (() => { try { return recorrido(THREE).dur; } catch (e) { return 0; } });
  ORMUNDOS.monta = (id, S, op) => id === 'cybertrip' ? monta(S, op) : montaAntes(id, S, op);
  const ficha = { id: 'cybertrip', titulo: 'CYBERTRIP', sub: 'LA CIUDAD DE NEÓN', poster: poster() }, k0 = ORMUNDOS.lista.findIndex(m => m.id === 'cybertrip');
  if (k0 >= 0) ORMUNDOS.lista[k0] = ficha; else ORMUNDOS.lista.push(ficha);
  ORMUNDOS.cybertrip = { monta, CFG, RUTA, KP, VEL, recorrido, get dur() { return dur0(); } };
})();
