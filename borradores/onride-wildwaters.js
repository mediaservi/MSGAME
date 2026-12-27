/* OnRide · WILD WATERS — expedición en barca por la selva, la gran cascada, la bahía pirata y la gruta del kraken (v42.9)
   Un circuito cerrado en el que la barca alterna tramos sobre raíles y tramos navegando: sales del embarcadero, bajas la rampa al río,
   remontas la selva, una cadena te sube por las ruinas hasta la meseta, vuelas entre las copas de los árboles, caes a los rápidos y te
   asomas a la gran cascada. Abajo esperan la laguna, la bahía con el galeón pirata a cañonazos y la gruta marina donde duerme el kraken.
   Sales por detrás de un velo de agua y vuelves al embarcadero. Mevi va sentada a tu lado, mirando adelante.

   Este archivo es el MOTOR: recorrido, relieve, agua, cielo, gruta, raíles, barca, luces, partículas, sonido y reloj del viaje.
   El decorado y la vida (estación, selva, ruinas, galeón, tesoro, kraken, animales) están en onride-wildwaters-escenas.js, que se carga solo.
   Se cuelga de ORMUNDOS: ORMUNDOS.monta('wildwaters', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Vehículo: ORMUNDOS.vehiculo(T, 'wildwaters') (onride-vehiculos.js). Mevi: ORMUNDOS.sientaMevi (onride-madmine.js).
   Recursos: reutiliza las texturas y plantas CC0 de packs/onride/volcan/ (créditos en packs/onride/wildwaters/CREDITOS.md); todo lo demás se genera aquí.
   Música: packs/onride/wildwaters/musica/musica.json (la lleva onride-musica.js por el reloj del viaje). Tiempos: ORMUNDOS.wildwaters.tiempos(). */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.85', ID = 'wildwaters', TAU = Math.PI * 2;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const AG = .92;      /* altura de los ojos sobre el agua cuando la barca flota */
  const VIA = 1.25;    /* altura de los ojos sobre el raíl (convenio de los vehículos) */
  const ALTO = 48;     /* nivel del río de la meseta: la cascada cae de aquí a 0. v53.4 · pasada 6 (Josep 14-12: «Great Waterfall es una mini caída»): 32 → 48 m, la meseta y la subida crecen con ella */
  const SOL = [.38, .74, -.55];
  const CFG = { espera: 3, vehiculo: ID };
  /* zonas: v = vía al aire · a = agua de abajo · r = rápidos de la meseta · c = cascada · g = gruta navegando · t = túnel de salida sobre raíl */
  const ZN = { v: 0, a: 1, r: 2, c: 3, g: 4, t: 5 };
  /* el recorrido: [x, altura de los ojos, z, zona, anchura del agua a cada lado, velocidad que se busca] */
  const RUTA = [
    [0, 1.6, 16, 'v', 0, 1.6],          /*  0 embarcadero: aquí se sube y aquí se vuelve */
    [0, 1.6, 0, 'v', 0, 3.2],
    [0, 1.6, -14, 'v', 0, 4.6],
    [0, AG, -36, 'a', 6.5, 7],         /*  3 rampa y primer chapuzón */
    [-6, AG, -64, 'a', 6.5, 5.6],
    [-20, AG, -94, 'a', 7, 5.6],
    [-8, AG, -128, 'a', 7, 5.6],
    [14, AG, -160, 'a', 8.5, 5.2],      /*  7 el ídolo de piedra */
    [10, AG, -194, 'a', 7, 5.4],
    [-2, AG, -224, 'a', 7, 5.0],      /*  9 cocodrilos */
    [0, 1.5, -248, 'v', 0, 4.4],       /* 10 ruinas: la cadena engancha la barca */
    [8, 10, -274, 'v', 0, 5.6],       /* v53.4 · la subida llega 16 m más arriba (la meseta es más alta: la cascada cae 48 m) */
    [24, 25.5, -306, 'v', 0, 5.6],
    [48, 41.5, -334, 'v', 0, 5.6],
    [78, 52.5, -350, 'v', 0, 5.2],     /* 14 cima */
    [112, 54, -352, 'v', 0, 9],
    [146, 51.5, -338, 'v', 0, 13],
    [172, 52.2, -306, 'v', 0, 9.5],
    [186, ALTO + AG, -272, 'r', 7, 8], /* 18 chapuzón en el río de arriba */
    [182, ALTO + AG, -241, 'r', 6.2, 8.2],   /* el río quiebra a un lado y luego al otro (±10 m) */
    [203, ALTO + AG, -211, 'r', 8.5, 7.2],
    [198, ALTO + AG, -182, 'r', 8, 2.0],   /* 21 el borde (el labio de la herradura): el perfil de la caída lo pone CAIDA, más abajo */
    [199, 38, -165, 'c', 0, 24],
    [200, 9, -145, 'c', 0, 24],
    [200, AG, -120, 'a', 30, 6.2],     /* 24 el gran chapuzón y el remanso */
    [198, AG, -88, 'a', 30, 6.6],
    [190, AG, -48, 'a', 34, 6.8],
    [178, AG, -4, 'a', 50, 7.2],
    [160, AG, 42, 'a', 58, 6.0],       /* 28 el galeón */
    [132, AG, 86, 'a', 44, 6.2],
    [98, AG, 112, 'a', 16, 5.0],       /* 30 la boca de la gruta */
    [60, AG, 126, 'g', 0, 4.4],
    [22, AG, 132, 'g', 0, 3.7],        /* 32 el tesoro */
    [-18, AG, 126, 'g', 0, 3.4],       /* 33 el kraken */
    [-46, AG, 104, 'g', 0, 4.4],
    [-54, 1.5, 76, 't', 0, 5.6],       /* 35 raíl otra vez: sales por detrás del velo de agua */
    [-40, 1.45, 52, 'v', 0, 7],      /* v53.19 · pasada 10 · la vuelta va DENTRO del canal (antes a 3,2 m: la barca corría por la hierba junto al agua) */
    [-16, 1.45, 36, 'v', 0, 5.6],
    [-2, 1.6, 26, 'v', 0, 3.4]];
  const MES = { x: 175, z: -285, rx: 112, rz: 115, h: ALTO + 1.5 };   /* la meseta */
  /* v53.4 · LA GRAN CASCADA (pasada 6): marco local del salto. a = metros a lo largo del eje (0 en el labio, + hacia la laguna), b = metros a un lado (+ derecha).
     El labio es una herradura (los lados adelantan BK·b²), por los lados el río cae en cortina libre y por el centro la barca baja una lengua de roca.
     Perfil de la barca: aproximación lenta (CREEP), escalón de 0,7 m (ESC), caída de LF metros (smoothstep: 55° en el centro) y remanso. */
  const CAIDA = { LF: 50, A0: 3, ESC: .5, BK: .024, BMAX: 39, WC: 6.2, WB: 10.5, VMAX: 24, ISL: [-24.5, -30.5, -36, 23.5, 29.5, 35.5],   /* ISL: islotes de roca (b) que parten la cortina */
    ROC: [[-12.6, 1.7], [-15.3, 2.1], [-18.1, 1.6], [-21, 1.9], [13.4, 2], [16.4, 1.5], [18.9, 2.2], [26.6, 1.6], [-33.2, 1.5]],   /* v53.19 · pasada 9 · rocas que rompen la lámina en el labio: [b, radio en m] */
    /* v53.5 · pasada 7 · LA GARGANTA: a |b| ≈ PI el labio se adelanta hasta EA m: el río se desploma por las dos caras interiores, a los lados de la lengua,
       de modo que la barca baja ENTRE dos muros de agua que nacen por encima de ella. H0-HA: tramo en que cuelga del labio, asomada al vacío */
    PI: 16, EA: 38, LD: 2.2, H0: -.4, HA: 1.5, HV: .8, FRE: 9 };   /* H0-HA: tramo colgado a HV m/s · FRE: frenada del agua al pie (m/s², antes 14: el tirón) · LD: el agua se desploma LD m por delante de la línea lab (allí está el canto de la pared modelada) */
  const CAB = { x: 10, z: 120, rx: 82, rz: 50, h: 27 };         /* el cabo que esconde la gruta */

  /* ---------- ruido ---------- */
  function h2(ix, iz, s) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(s | 0, 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn(x, z, s, per) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz), m = per ? (v => ((v % per) + per) % per) : (v => v);
    const a = h2(m(ix), m(iz), s), b = h2(m(ix + 1), m(iz), s), c = h2(m(ix), m(iz + 1), s), d = h2(m(ix + 1), m(iz + 1), s); return mz(mz(a, b, ux), mz(c, d, ux), uz); }
  function fbm(x, z, s, oct, per) { let v = 0, a = .5, f = 1, n = 0; for (let i = 0; i < (oct || 4); i++) { v += a * vn(x * f, z * f, s + i * 17, per ? per * f : 0); n += a; a *= .5; f *= 2; } return v / n; }
  const semilla = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---------- utilidades de modelado (las mismas ideas que en MEVI SKY) ---------- */
  function rejilla(T, na, nt, f, cierra, inv) { const pos = [], uv = [], idx = [];
    for (let j = 0; j <= nt; j++) for (let i = 0; i <= na; i++) { const p = f(i / na, j / nt); pos.push(p[0], p[1], p[2]); uv.push(i / na, 1 - j / nt); }
    for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; if (inv) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (cierra) { const n = g.attributes.normal; for (let j = 0; j <= nt; j++) { const a = j * (na + 1), b = a + na, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
    return g; }
  /* une piezas en una sola malla con color por vértice: [geometría, color (hex o función (x, y, z, nx, ny, nz) → [r, g, b] lineal), matriz o función que la coloca] */
  function fusion(T, K, piezas, conUV) { const P = [], N = [], C = [], U = [], I = []; let base = 0; const v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), o = new T.Object3D();
    piezas.forEach(pz => { let g = pz[0]; const col = pz[1]; let m = pz[2]; if (typeof m === 'function') { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); m(o); o.updateMatrix(); m = o.matrix.clone(); } if (!m) m = new T.Matrix4();
      if (!g.attributes.normal) g.computeVertexNormals();
      nm.getNormalMatrix(m); const p = g.attributes.position, nn = g.attributes.normal, uu = g.attributes.uv, k = typeof col === 'function' ? null : K(col), inv = m.determinant() < 0;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); n.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); if (inv) n.negate(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); if (conUV) { if (uu) U.push(uu.getX(i), uu.getY(i)); else U.push(0, 0); }
        if (k) C.push(k.r, k.g, k.b); else { const c = col(v.x, v.y, v.z, n.x, n.y, n.z); C.push(c[0], c[1], c[2]); } }
      const ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count; for (let i = 0; i < nt; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; if (inv) I.push(base + a, base + c, base + b); else I.push(base + a, base + b, base + c); }
      base += p.count; g.dispose(); });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); if (conUV) G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); return G; }
  /* bola abollada y lisa: una icosfera con los vértices soldados y las normales recalculadas tras deformarla */
  function bola(T, det, f) { const g0 = new T.IcosahedronGeometry(1, det), p0 = g0.attributes.position, mapa = new Map(), P = [], I = [];
    for (let i = 0; i < p0.count; i++) { const x = p0.getX(i), y = p0.getY(i), z = p0.getZ(i), k = Math.round(x * 4096) + ',' + Math.round(y * 4096) + ',' + Math.round(z * 4096); let j = mapa.get(k); if (j === undefined) { j = P.length / 3; mapa.set(k, j); const r = f ? f(x, y, z) : 1; if (typeof r === 'number') P.push(x * r, y * r, z * r); else P.push(r[0], r[1], r[2]); } I.push(j); }
    g0.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  const lienzo = (T, w, h, f, tira) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.anisotropy = 4; if (tira) tira.push(t); return t; };

  /* ---------- póster del menú ---------- */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    let g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#2f8fd8'); g.addColorStop(.45, '#a8dcf2'); g.addColorStop(.62, '#e9f6d8'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    /* montes de selva */ [['#2f7a48', 150, 26], ['#1f5a34', 172, 18]].forEach((m, k) => { x.fillStyle = m[0]; x.beginPath(); x.moveTo(0, 280); for (let i = 0; i <= 24; i++) x.lineTo(i * 20, m[1] - Math.sin(i * 1.3 + k * 2) * m[2] - Math.sin(i * .37 + k) * 14); x.lineTo(480, 280); x.fill(); });
    /* la meseta y la cascada */ x.fillStyle = '#4a5a3c'; x.beginPath(); x.moveTo(250, 280); x.lineTo(262, 96); x.lineTo(420, 84); x.lineTo(446, 280); x.fill(); x.fillStyle = '#2f8a3c'; x.beginPath(); x.ellipse(342, 90, 84, 13, -.07, 0, TAU); x.fill();
    g = x.createLinearGradient(0, 90, 0, 230); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bfeaf5'); x.fillStyle = g; x.beginPath(); x.moveTo(310, 92); x.lineTo(372, 88); x.lineTo(392, 232); x.lineTo(292, 232); x.fill();
    x.strokeStyle = 'rgba(120,190,215,.7)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(314 + i * 7, 94); x.lineTo(300 + i * 11, 230); x.stroke(); }
    /* agua */ g = x.createLinearGradient(0, 215, 0, 280); g.addColorStop(0, '#2fb5a8'); g.addColorStop(1, '#0c5a66'); x.fillStyle = g; x.fillRect(0, 222, 480, 58);
    x.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(286 + i * 10, 230 + (i % 3) * 3, 9 + (i * 5 % 7), 0, TAU); x.fill(); }
    /* galeón a lo lejos */ x.fillStyle = '#3a2416'; x.beginPath(); x.moveTo(40, 212); x.lineTo(132, 212); x.lineTo(122, 228); x.lineTo(52, 228); x.fill(); x.fillRect(84, 150, 3, 64); x.fillRect(60, 166, 2, 48); x.fillRect(108, 170, 2, 44);
    x.fillStyle = '#efe2c4'; x.fillRect(70, 158, 32, 20); x.fillRect(72, 184, 28, 18); x.fillRect(50, 176, 20, 16); x.fillRect(100, 180, 18, 14); x.fillStyle = '#16181c'; x.fillRect(86, 142, 16, 9);
    /* la barca */ x.fillStyle = '#1f9a92'; x.beginPath(); x.moveTo(176, 236); x.quadraticCurveTo(214, 262, 262, 236); x.lineTo(256, 248); x.quadraticCurveTo(214, 266, 184, 248); x.fill(); x.fillStyle = '#efe6cf'; x.fillRect(186, 204, 62, 6); x.fillStyle = '#6b4a2e'; x.fillRect(190, 208, 3, 30); x.fillRect(242, 208, 3, 30);
    /* un tentáculo */ x.strokeStyle = '#b0375a'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(432, 280); x.bezierCurveTo(420, 230, 470, 214, 452, 186); x.stroke();
    x.fillStyle = '#fff'; x.font = '900 46px Russo, sans-serif'; x.textAlign = 'center'; x.shadowColor = '#04323a'; x.shadowBlur = 14; x.fillText('WILD WATERS', 240, 60); x.shadowBlur = 0; return cv.toDataURL('image/jpeg', .88); }

  /* ---------- recorrido: curva cerrada, zonas, velocidad, tiempos y peralte ---------- */
  function recorrido(T) { const NK = RUTA.length, cur = new T.CatmullRomCurve3(RUTA.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'); cur.arcLengthDivisions = 8000;
    const L = cur.getLength(), N = Math.round(L), ds = L / N, P = [], F = []; for (let i = 0; i < N; i++) P.push(cur.getPointAt(i / N));
    /* la muestra más cercana a cada punto de control, en orden */
    const iPt = []; let desde = 0; RUTA.forEach((q, k) => { let b = desde, bd = 1e9; if (k) for (let i = desde; i < Math.min(N, desde + 260); i++) { const d = (P[i].x - q[0]) ** 2 + (P[i].z - q[2]) ** 2 + (P[i].y - q[1]) ** 2; if (d < bd) { bd = d; b = i; } } iPt.push(k ? b : 0); desde = b + 1; }); iPt.push(N);
    const zona = new Uint8Array(N), ancho = new Float32Array(N), vObj = new Float32Array(N), kDe = new Float32Array(N);
    for (let k = 0; k < NK; k++) { const a = iPt[k], b = iPt[k + 1], q0 = RUTA[k], q1 = RUTA[(k + 1) % NK]; for (let i = a; i < b; i++) { const f = (i - a) / (b - a); zona[i] = ZN[f < .5 ? q0[3] : q1[3]]; ancho[i] = mz(q0[4], q1[4], f); vObj[i] = mz(q0[5], q1[5], f); kDe[i] = k + f; } }
    /* el agua es plana: los ojos van siempre a la misma altura sobre ella; luego se suaviza para que las entradas y salidas sean rampas */
    for (let i = 0; i < N; i++) { const z = zona[i]; if (z === 1 || z === 4) P[i].y = AG; else if (z === 2) P[i].y = ALTO + AG; }
    for (let v = 0; v < 3; v++) { const y = P.map(p => p.y); for (let i = 0; i < N; i++) { let s = 0; for (let j = -5; j <= 5; j++) s += y[(i + j + N) % N]; P[i].y = s / 11; } }
    /* v53.4 · el perfil de la gran caída es analítico (el suavizado de arriba la convertía en un tobogán de 60 m): llano hasta el labio, escalón, caída y remanso */
    const CA = CAIDA; CA.o = new T.Vector3(RUTA[21][0], 0, RUTA[21][2]); CA.f = new T.Vector3(RUTA[24][0] - RUTA[21][0], 0, RUTA[24][2] - RUTA[21][2]).normalize(); CA.s = new T.Vector3(-CA.f.z, 0, CA.f.x);
    CA.aDe = (x, z) => (x - CA.o.x) * CA.f.x + (z - CA.o.z) * CA.f.z; CA.bDe = (x, z) => (x - CA.o.x) * CA.s.x + (z - CA.o.z) * CA.s.z;
    /* v53.5 · pasada 7 · perfil de una pieza: el labio se redondea y la caída arranca enseguida (la barca se asoma y cabecea mientras está casi parada: 0° → 20° en 1,5 m)
       y se tumba al final más despacio (la salida a la poza es más larga y suave). F(x) = smoothstep(x·(1,6 − 0,6·x)), pendiente máxima 58° a un tercio */
    CA.yDe = a => { if (a <= 0) return ALTO; const x = Math.min(1, a / (CA.A0 + CA.LF)), w = x * (1.6 - .6 * x); return ALTO * (1 - w * w * (3 - 2 * w)); };
    /* el labio en el punto b: a los lados de la lengua se adelanta como una GARGANTA (al modo de la Garganta del Diablo de Iguazú): sus caras interiores corren casi paralelas al eje */
    CA.esp = ab => ss(CA.PI - 5, CA.PI + 3.5, ab);
    CA.lab = b => { const ab = Math.abs(b), l0 = CA.BK * ab * ab, e = CA.esp(ab); return l0 + (CA.EA - l0) * e + 1.7 * Math.sin(ab * .43 + .7) * e * (1 - e) * 4 + .9 * Math.sin(ab * .9 + 2.1) * e; };   /* con entrantes y salientes (no es una línea de compás) */
    CA.dlab = b => (CA.lab(b + .01) - CA.lab(b - .01)) / .02;   /* su derivada (para la normal del labio) */
    CA.cx = CA.o.x + CA.f.x * 22; CA.cz = CA.o.z + CA.f.z * 22;   /* el centro del anfiteatro (para el sonido) */
    CA.i0 = -1; CA.i1 = -1; for (let i = iPt[20]; i < iPt[25]; i++) { const a = CA.aDe(P[i].x, P[i].z); if (a < -40) continue; P[i].y = CA.yDe(a) + AG; if (a >= 0 && a <= CA.A0 + CA.LF) { zona[i] = 3; if (CA.i0 < 0) CA.i0 = i; CA.i1 = i; } else if (a > CA.A0 + CA.LF) zona[i] = 1; }
    for (let i = 0; i < N; i++) F.push(P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize());
    /* v53.4 · la cámara no sigue la tangente cruda en la gran caída: su dirección se promedia en una ventana gaussiana de ±14 m (σ 6 m), así el «enderezón» al entrar en la poza dura ~0,6 s y no 0,2 s */
    const FC = F.map(f => f); for (let i = iPt[20]; i < iPt[25]; i++) { const v = new THREE.Vector3(), sg2 = 2 * mz(1.2, 6, ss(6, 30, CA.aDe(P[i].x, P[i].z))) ** 2; for (let j = -14; j <= 14; j++) v.addScaledVector(F[(i + j + N) % N], Math.exp(-j * j / sg2)); FC[i] = v.normalize(); }   /* v53.5 · en el labio casi sin promediar (el cabeceo al asomarse es el de la barca, no se adelanta) */
    const sK = k => { const a = Math.floor(k), f = k - a; return mz(iPt[a], iPt[a + 1], f) * ds; };
    /* velocidad: la que pide cada tramo, con arranques y frenadas creíbles (la caída acelera de verdad y el chapuzón frena en seco) */
    /* v53.4 · en la gran caída: se arrastra hasta el labio (2 m/s), cabecea en el escalón y cae con la gravedad de verdad (g·sen θ, sin pasar de VMAX), y el agua del pie la frena en seco (1,4 g) */
    const Ls = new Float32Array(N); for (let i = 0; i < N; i++) Ls[i] = P[(i + 1) % N].distanceTo(P[i]) || ds;
    const aC = i => CAIDA.aDe(P[i].x, P[i].z), enCaida = i => i >= iPt[20] && i < iPt[25];
    for (let i = iPt[20]; i < iPt[25]; i++) { const a = aC(i); if (a > -30 && a < CAIDA.HA) vObj[i] = Math.min(vObj[i], a < CAIDA.H0 ? (a < CAIDA.H0 - 1 ? 8.2 : CAIDA.HV) : CAIDA.HV); else if (a >= CAIDA.HA && a <= CAIDA.A0 + CAIDA.LF) vObj[i] = CAIDA.VMAX; }   /* v53.5 · se llega más deprisa y se cuelga en el labio (HV m/s de H0 a HA) */
    const iPie = (() => { for (let i = iPt[21]; i < iPt[25]; i++) if (aC(i) > CAIDA.A0 + CAIDA.LF) return i; return iPt[24]; })(); CAIDA.iPie = iPie;
    for (let i = iPie; i < iPie + 60; i++) vObj[i] = Math.max(vObj[i], CAIDA.VMAX);
    const V = new Float32Array(N); V[0] = .4;
    for (let i = 0; i < N - 1; i++) { if (i >= iPie && i < iPie + 60) { V[i + 1] = Math.max(Math.min(6.2, V[i]), Math.sqrt(Math.max(0, V[i] * V[i] - 2 * CAIDA.FRE * Ls[i]))); continue; } let a = 2.6; if (zona[i] === 3 && enCaida(i)) { const sn = (P[i].y - P[i + 1].y) / Ls[i]; a = Math.max(.35, 9.81 * sn * .97 - .004 * V[i] * V[i]); } else if (zona[i] === 3) a = 9.2; V[i + 1] = Math.min(vObj[i + 1], Math.sqrt(Math.max(.01, V[i] * V[i] + 2 * a * Ls[i]))); }
    V[N - 1] = Math.min(V[N - 1], .5); for (let i = N - 2; i >= 0; i--) { const b = i >= iPie - 1 && i < iPie + 60 ? CAIDA.FRE : 3.2; V[i] = Math.max(.3, Math.min(V[i], Math.sqrt(V[i + 1] * V[i + 1] + 2 * b * Ls[i]))); }
    const tAc = new Float32Array(N + 1); tAc[0] = CFG.espera; for (let i = 0; i < N; i++) tAc[i + 1] = tAc[i] + Ls[i] / V[i];
    /* peralte: solo sobre raíl, suave */
    const up = new T.Vector3(0, 1, 0), b0 = new Float32Array(N), ban = new Float32Array(N), sd = new T.Vector3();
    for (let i = 0; i < N; i++) { if (zona[i] !== 0) continue; const fa = F[(i - 5 + N) % N], fb = F[(i + 5) % N]; sd.crossVectors(F[i], up).normalize(); const k = fb.clone().sub(fa).dot(sd) / (10 * ds); b0[i] = cl(Math.atan(V[i] * V[i] * k / 9.81), -.42, .42) * .6; }
    for (let i = 0; i < N; i++) { let s = 0; for (let j = -14; j <= 14; j++) s += b0[(i + j + N) % N]; ban[i] = s / 29; }
    /* la gruta: cuánto se lleva dentro (m) y el tamaño del hueco en cada muestra */
    let g0 = -1, g1 = -1; for (let i = 0; i < N; i++) if (zona[i] >= 4) { if (g0 < 0) g0 = i; g1 = i; }
    const dentro = new Float32Array(N).fill(-1), RW = new Float32Array(N), RH = new Float32Array(N); const sT = sK(32.05), sKr = sK(33.2);
    for (let i = g0; i <= g1; i++) { dentro[i] = Math.min(i - g0, g1 - i) * ds; const s = i * ds, sala = Math.max(Math.exp(-(((s - sT) / 21) ** 2)), Math.exp(-(((s - sKr) / 24) ** 2)));
      if (zona[i] === 4) { RW[i] = 7.2 + 15 * sala; RH[i] = 6.2 + 9.5 * sala; } else { RW[i] = 4.6; RH[i] = 4.5; } }
    for (let v = 0; v < 2; v++) [RW, RH].forEach(A => { const c = A.slice(); for (let i = g0 + 4; i <= g1 - 4; i++) { let s = 0; for (let j = -4; j <= 4; j++) s += c[i + j]; A[i] = s / 9; } });
    const R = { CA: CAIDA, L, N, ds, P, F, FC, V, tAc, zona, ancho, kDe, ban, iPt, sK, dentro, RW, RH, g0, g1, dur: tAc[N],
      tDe(s) { const f = cl(s / ds, 0, N - .001), i = Math.floor(f); return mz(tAc[i], tAc[i + 1], f - i); }, tK(k) { return R.tDe(sK(k)); },
      sDe(t) { if (t <= tAc[0]) return 0; if (t >= tAc[N]) return L; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tAc[m] <= t) lo = m; else hi = m; } return (lo + (t - tAc[lo]) / Math.max(1e-6, tAc[lo + 1] - tAc[lo])) * ds; },
      /* punto del mundo junto al recorrido: s metros de recorrido, «lat» metros a la derecha (negativo = izquierda) y «dy» de altura sobre los ojos */
      en(s, lat, dy, sal) { const f = (((s / ds) % N) + N) % N, i = Math.floor(f), j = (i + 1) % N, k = f - i, o = sal || new T.Vector3(); o.copy(P[i]).lerp(P[j], k); sd.set(-(F[i].z + (F[j].z - F[i].z) * k), 0, F[i].x + (F[j].x - F[i].x) * k).normalize(); return o.addScaledVector(sd, lat || 0).setY(o.y + (dy || 0)); },
      rumbo(s) { const i = Math.floor((((s / ds) % N) + N) % N); return Math.atan2(-F[i].x, -F[i].z); },
      iDe(s) { return cl(Math.round(s / ds), 0, N - 1); } };
    return R; }

  /* ---------- campo de distancias al recorrido (en planta), en una rejilla de 2 m ---------- */
  function campo(R) { const C = 2, X0 = -236, Z0 = -500, NX = 306, NZ = 400, RAD = 70, D = new Float32Array(NX * NZ).fill(999), I = new Int16Array(NX * NZ), rc = Math.ceil(RAD / C);
    for (let i = 0; i < R.N; i++) { const p = R.P[i], cx = Math.floor((p.x - X0) / C), cz = Math.floor((p.z - Z0) / C);
      for (let b = -rc; b <= rc; b++) { const gz = cz + b; if (gz < 0 || gz >= NZ) continue; const dz = Z0 + (gz + .5) * C - p.z; for (let a = -rc; a <= rc; a++) { const gx = cx + a; if (gx < 0 || gx >= NX) continue; const dx = X0 + (gx + .5) * C - p.x, d = dx * dx + dz * dz, k = gz * NX + gx; if (d < D[k]) { D[k] = d; I[k] = i; } } } }
    for (let k = 0; k < D.length; k++) D[k] = D[k] > 9e4 ? 999 : Math.sqrt(D[k]);
    const sal = { d: 999, i: 0 };
    return { de(x, z) { const fx = (x - X0) / C - .5, fz = (z - Z0) / C - .5, ix = Math.floor(fx), iz = Math.floor(fz); if (ix < 0 || iz < 0 || ix >= NX - 1 || iz >= NZ - 1) { sal.d = 999; sal.i = 0; return sal; }
        const ux = fx - ix, uz = fz - iz, k = iz * NX + ix; sal.d = mz(mz(D[k], D[k + 1], ux), mz(D[k + NX], D[k + NX + 1], ux), uz); sal.i = I[(uz > .5 ? k + NX : k) + (ux > .5 ? 1 : 0)];
        /* afina con las muestras vecinas: la rejilla es de 2 m y el cauce quedaría a escalones */
        const p = R.P, n = R.N; let bi = sal.i, bd = 1e9; for (let j = -3; j <= 3; j++) { const q = p[(sal.i + j + n) % n], d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < bd) { bd = d; bi = (sal.i + j + n) % n; } } if (sal.d < 900) { sal.d = Math.sqrt(bd); sal.i = bi; } return sal; } }; }

  /* ---------- sombreados ---------- */
  const SOLC = 'vec3(3.4,3.05,2.5)', AMB = 'mix(vec3(.34,.30,.22),vec3(.60,.78,1.02),';
  const FISV = ORMUNDOS.fisica ? ORMUNDOS.fisica.GLSL_V : '', FISF = ORMUNDOS.fisica ? ORMUNDOS.fisica.GLSL_F : '';   /* v53.4 · física entre elementos: ORMUNDOS.fisica (onride-mundos.js) */
  const G_V = `uniform mat4 uInv;uniform vec3 uSol;uniform float uT;uniform float uNb;uniform float uAlcF;uniform vec3 uNbC;
vec4 niebla(vec3 p,vec3 cam){vec3 d=p-cam;float l=length(d);float a=1.-exp(-l*uNb*(1.+.5*smoothstep(10.,-6.,p.y)));float s=pow(max(dot(d/max(l,.001),uSol),0.),6.);return vec4(uNbC*(1.+s*.55),a*.97);}
${FISV}`;
  const G_F = `uniform float uExp;uniform vec4 uLz[6];uniform vec3 uLc[6];uniform vec3 uFocoP;uniform vec3 uFocoD;uniform float uFocoI;
vec3 cine(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}
vec3 luces(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 d=uLz[i].xyz-p;float l=length(d);float at=max(0.,1.-l/uLz[i].w);s+=uLc[i]*at*at*(max(dot(n,d/max(l,.01)),0.)*.8+.2);}
vec3 d=p-uFocoP;float l=length(d);d/=max(l,.01);float cono=smoothstep(.76,.95,dot(d,uFocoD));s+=vec3(1.,.86,.62)*uFocoI*(cono+.05)*max(dot(n,-d),0.)/(1.+l*l*.004);return s;}
`;
  const CIELO_F = `uniform sampler2D tCielo;uniform float uOff;
vec3 cieloDe(vec3 d){float e=asin(clamp(d.y,-1.,1.));float u=atan(d.x,d.z)/6.2831853+uOff;float v=1.-(1.5708-e)/1.7279;
vec3 c=texture2D(tCielo,vec2(u,clamp(v,.006,.996))).rgb;c=pow(c,vec3(2.2));return mix(vec3(.50,.66,.80),c,smoothstep(-.02,.03,v));}
`;
  const SKY_V = 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}';
  const SKY_F = 'varying vec3 vD;uniform float uExp;' + CIELO_F + 'void main(){vec3 c=cieloDe(normalize(vD))*(uExp/.42);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}';
  /* relieve: hojarasca verde, arena, roca con musgo y barro, mezclados por vértice y por pendiente */
  const TER_V = G_V + `attribute vec4 aMix;varying vec3 vP;varying vec3 vN;varying vec4 vMx;varying vec4 vF;varying vec3 vCam;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uInv*wp).xyz;vN=normal;vMx=aMix;vCam=(uInv*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const TER_F = `uniform sampler2D tAr1;uniform sampler2D tAr2;uniform sampler2D tHo1;uniform sampler2D tHo2;uniform sampler2D tMu1;uniform sampler2D tMu2;uniform vec3 uSol;
varying vec3 vP;varying vec3 vN;varying vec4 vMx;varying vec4 vF;varying vec3 vCam;
` + G_F + `
void main(){vec3 n0=normalize(vN);vec2 uv=vP.xz;vec2 ur=abs(n0.x)>abs(n0.z)?vP.zy:vP.xy;float lejos=smoothstep(40.,160.,length(vP-vCam));
vec2 uh=n0.y>.8?uv:ur;vec3 tw=pow(abs(n0),vec3(4.));tw/=max(tw.x+tw.y+tw.z,1e-5);   /* v50.8 · roca y paredes en triplanar: sin vetas estiradas en los taludes */
vec4 ar=texture2D(tAr1,uv*.33),ho=n0.y>.8?texture2D(tHo1,uv*.21):texture2D(tHo1,vP.zy*.21)*tw.x+texture2D(tHo1,vP.xz*.21)*tw.y+texture2D(tHo1,vP.xy*.21)*tw.z,mu=texture2D(tMu1,vP.zy*.13)*tw.x+texture2D(tMu1,vP.xz*.13)*tw.y+texture2D(tMu1,vP.xy*.13)*tw.z;
vec4 ar2=texture2D(tAr2,uv*.33),ho2=texture2D(tHo2,uh*.21),mu2=texture2D(tMu2,ur*.13);float mac=texture2D(tHo2,uv*.013).a;
float wA=smoothstep(.3,.7,vMx.r+(.5-ho2.a)*.5*(1.-lejos));float wR=max(smoothstep(.32,.68,vMx.g+(mu2.a-.5)*.6),smoothstep(.76,.56,n0.y))*(1.-wA);
vec3 alb=pow(ho.rgb,vec3(2.2))*mix(vec3(.15,.46,.08),vec3(.38,.66,.15),smoothstep(.35,.75,mac))*1.15*mix(.55,1.08,smoothstep(.30,.62,texture2D(tMu2,uv*.0061).a));
alb=mix(alb,vec3(.15,.105,.065)*(.6+ho2.a),vMx.b*.8);
{float wl=vP.y>30.?${ALTO}.:0.,dh=vP.y-wl+(ho2.a-.5)*.25;float mj=smoothstep(.95,.12,dh)*smoothstep(-1.2,-.3,dh);alb=mix(alb,alb*vec3(.40,.38,.34)+vec3(.010,.008,.005),mj*(1.-lejos*.4));}   /* v53.19 · pasada 10 · barro mojado: la franja de orilla que lame el agua, oscura y fría (antes la hierba llegaba seca hasta la lámina) */alb=mix(alb,pow(mu.rgb,vec3(2.2))*vec3(.62,.70,.50),wR);alb=mix(alb,pow(ar.rgb,vec3(2.2))*vec3(1.75,1.6,1.3),wA);
vec2 g=(mix(ho2.xy,ar2.xy,wA)*2.-1.)*(1.-wR)*(1.-lejos*.8);vec2 g2=(mu2.xy*2.-1.)*wR;vec3 n=normalize(n0+vec3(g.x,0.,-g.y)*.9+vec3(g2.x,g2.y,0.)*.8);
float ao=mix(mix(ho2.b,ar2.b,wA),mu2.b,wR);
vec3 E=${SOLC}*max(dot(n,uSol),0.)*vMx.a+${AMB}n.y*.5+.5)*1.2*mix(1.,ao,.8)*mix(.62,1.,vMx.a);
vec3 col=alb*E;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
  /* objetos: textura (color + rugosidad) o color liso, color por vértice o por instancia, proyección por caras para rocas y obra, y luces de gruta */
  const OBJ_V = G_V + `varying vec3 vP;varying vec3 vN;varying vec2 vUv;varying vec4 vF;varying vec3 vCam;varying vec3 vCol;varying float vDia;varying vec3 vL;varying vec3 vNl;
#ifdef VCOL
attribute vec3 color;
#endif
#ifdef ADIA
attribute float aDia;
#endif
uniform float uDia;
#ifdef FIS
uniform vec3 uFisM;
#endif
#ifdef ONDA
uniform vec4 uOnda;
#endif
#ifdef ANIMA
uniform vec4 uAn;
#endif
void main(){vec4 lp=vec4(position,1.);vec3 ln=normal;vL=position;vNl=normal;
#ifdef ONDA
float w=uT*uOnda.y+lp.x*uOnda.z+lp.y*uOnda.w;lp.z+=sin(w)*uOnda.x*smoothstep(0.,1.,abs(lp.x)*.5+.2);
#endif
#ifdef ANIMA
{float ph=0.;
#ifdef USE_INSTANCING
ph=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453)*6.2831;
#endif
float zz=(lp.z-uAn.x)/uAn.y,hd=smoothstep(.1,.7,zz),tl=smoothstep(.1,.7,-zz),fy=clamp(lp.y/uAn.z,0.,1.),am=max(uAn.y,uAn.z*.6);
/* v53.1 · idle PERCEPTIBLE a 30-60 m: respiración 3,5 %, cabeza y cuello que giran y cabecean (20 % del medio largo), cola que se agita y balanceo del peso (antes 1,4 % y 5 %: sub-píxel) */
lp.y+=lp.y*.04*sin(uT*1.7+ph);lp.x+=lp.y*.04*sin(uT*.9+ph*.7);
float gn=1.+floor(uAn.w*.5+.01)*.5;/* v53.2 · ganancia por especie en uAn.w (cada 2 = +50 %): el elefante mueve cabeza y trompa el doble */
lp.x+=gn*hd*am*.26*sin(uT*1.5+ph)*(.3+fy)+tl*am*.3*sin(uT*3.1+ph+zz)*fy;lp.y+=gn*hd*am*.14*sin(uT*2.1+ph*1.3)*(.2+fy)+tl*am*.05*sin(uT*2.4+ph);lp.z+=(gn-1.)*hd*am*.1*sin(uT*1.1+ph*.5)*fy;
if(mod(uAn.w,2.)>.5){/* marcha lenta en círculo (R ≈ 1,4 m del modelo, .6 m/s): las patas se balancean en diagonal y el cuerpo sube y baja */
float R=1.4*(.8+.4*fract(ph*1.7)),dr=ph>3.14159?-1.:1.,sp=.6,lh=uAn.z*.46,st=sp*uT*6.283/(lh*1.6)+ph,lw=1.-clamp(lp.y/lh,0.,1.),sd=lp.x>0.?1.:-1.,fo=lp.z>uAn.x?1.:-1.,ps=sin(st+(sd*fo>0.?0.:3.14159));
lp.z+=lw*lh*.42*ps;lp.y+=lw*lh*.12*max(0.,cos(st+(sd*fo>0.?0.:3.14159)))+uAn.z*.012*sin(st*2.);
float fi=dr*sp*uT/R,cf=cos(fi),sf=sin(fi);vec2 q=vec2(cf*lp.x+sf*lp.z,-sf*lp.x+cf*lp.z);lp.x=q.x+dr*R*(1.-cf);lp.z=q.y+dr*R*sf;}}
#endif
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;ln=mat3(instanceMatrix)*ln;
#endif
vCol=vec3(1.);
#ifdef USE_INSTANCING_COLOR
vCol=instanceColor;
#endif
#ifdef VCOL
vCol*=color;
#endif
vDia=uDia;
#ifdef ADIA
vDia=aDia;
#endif
vec4 wp=modelMatrix*lp;
#ifdef FIS
{float sy=1.;vec3 ctr=vec3(0.);
#ifdef USE_INSTANCING
sy=length(instanceMatrix[1].xyz);ctr=instanceMatrix[3].xyz;
#endif
vec4 wq=wp;float hb=max(position.y,0.)*sy;if(uFisM.x>1.5&&uFisM.x<2.5){wq=modelMatrix*vec4(ctr,1.);hb=1.;}
wp.xyz+=fisMueve(wq,hb,vec3(uFisM.x,uFisM.y,uFisM.z*sy));}
#endif
vP=(uInv*wp).xyz;vN=normalize(mat3(uInv)*mat3(modelMatrix)*ln);vUv=uv;vCam=(uInv*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);vF.a=max(vF.a,smoothstep(uAlcF-55.,uAlcF-5.,length(vP-vCam))*.97);
#ifdef LEJOS
if(uv.x>.5){vec3 d=vP-vCam;float l=length(d),cer=uv.x<1.5?1.:0.,s=pow(max(dot(d/max(l,.001),uSol),0.),6.);float fa=1.-exp(-l*uNb*mix(.78,.42,cer));vF=vec4(uNbC*mix(vec3(.74,.84,.97),vec3(.42,.55,.78),cer)*(1.+s*.4),min(fa*mix(1.,.95,cer),.9));}   /* v53.21 · pasada 12 · perspectiva aérea de la sierra del fondo en dos capas: la cercana, verde azulado oscuro; la lejana, azul más claro (antes blanco lechoso) */
#endif
gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const OBJ_F = `uniform sampler2D t1;uniform sampler2D t2;uniform float uT;uniform vec2 uFac;uniform vec3 uTinte;uniform vec2 uRep;uniform vec3 uEmi;uniform float uBrillo;uniform vec3 uSol;uniform float uMoj;
varying vec3 vP;varying vec3 vN;varying vec2 vUv;varying vec4 vF;varying vec3 vCam;varying vec3 vCol;varying float vDia;varying vec3 vL;varying vec3 vNl;
` + G_F + `
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float ao=1.;
#ifdef TRI
vec3 an=abs(n);
#ifdef LOCAL
vec3 q=vL;an=abs(normalize(vNl));
#else
vec3 q=vP;
#endif
vec2 uv=(an.y>.62?q.xz:(an.x>an.z?q.zy:q.xy))*uRep;
#else
vec2 uv=vUv*uRep;
#endif
#ifdef SINTEX
vec3 alb=uTinte*vCol;float rug=.8;
#else
vec4 a=texture2D(t1,uv);vec3 alb=pow(a.rgb,vec3(2.2))*uTinte*vCol;float rug=a.a;
#endif
#ifdef RECORTE
if(max(a.r,max(a.g,a.b))<.07)discard;
#endif
#ifdef T2
vec4 b=texture2D(t2,uv);vec2 g=(b.xy*2.-1.);
#ifdef TRI
n=normalize(n+(an.y>.62?vec3(g.x,0.,-g.y):(an.x>an.z?vec3(0.,g.y,g.x):vec3(g.x,g.y,0.)))*.9);
#endif
ao=b.b;
#endif
vec3 v=normalize(vCam-vP);float moj=uMoj*smoothstep(1.4,.1,vP.y);alb*=mix(1.,.55,moj);rug=mix(rug,.25,moj);
vec3 E=${SOLC}*max(dot(n,uSol),0.)*vDia+${AMB}n.y*.5+.5)*1.2*vDia*mix(1.,ao,.8);
#ifdef CUEVA
E+=(luces(vP,n)+vec3(.13,.28,.35)*(1.-vDia)*(.75-n.y*.35))*mix(1.,ao,.6);   /* v50.8 · ambiente de cueva x2,4: la pared se ve (antes negra) */
#endif
vec3 h=normalize(uSol+v);float sp=pow(max(dot(n,h),0.),mix(90.,8.,rug))*(1.-rug)*uBrillo;
vec3 col=alb*E+${SOLC}*sp*vDia+uEmi*vCol;
#ifdef CUEVA
vec3 hf=normalize(v-uFocoD);col+=vec3(1.,.86,.62)*uFocoI*pow(max(dot(n,hf),0.),40.)*(1.-rug)*uBrillo*smoothstep(.8,.95,dot(normalize(vP-uFocoP),uFocoD))*.5;
#endif
#ifdef ORO
{vec3 f0=uTinte*vCol;vec3 pq=vP*uFac.y*.34;/* v53.5 · P7 · oro sin «píxeles» cuadrados: el normal se agita con dos octavas de ondas suaves (grumos de monedas), no con una rejilla de celdas al azar */
vec3 hh=vec3(sin(pq.x*2.3+pq.y*3.1)*cos(pq.z*2.7-pq.x*1.7)+.5*sin(pq.z*5.9+pq.y*4.3-pq.x*2.1),sin(pq.y*2.9+pq.z*2.2)*cos(pq.x*3.3+pq.z*1.3)+.5*sin(pq.x*5.1-pq.y*6.1+pq.z*1.9),sin(pq.z*2.5-pq.y*2.6)*cos(pq.x*2.1+pq.y*1.9)+.5*sin(pq.y*5.7+pq.x*4.7-pq.z*3.3))*.33;
vec3 n2=normalize(n+hh*uFac.x);vec3 r=reflect(-v,n2);
vec3 env=mix(vec3(.03,.1,.11),vec3(.22,.14,.06),r.y*.5+.5)*(1.-vDia)+mix(vec3(.25,.3,.2),vec3(.7,.9,1.2),smoothstep(-.2,.6,r.y))*vDia;vec3 lz=vec3(0.);
#ifdef CUEVA
for(int i=0;i<6;i++){vec3 d=uLz[i].xyz-vP;float l=length(d);float at=max(0.,1.-l/uLz[i].w);d/=max(l,.01);float rl=max(dot(r,d),0.);lz+=uLc[i]*at*at*(pow(rl,28.)*5.+pow(rl,5.)*.9+max(dot(n2,d),0.)*.25);}
{vec3 d=normalize(uFocoP-vP);float rl=max(dot(r,d),0.);lz+=vec3(1.,.86,.62)*uFocoI*(pow(rl,30.)*3.+pow(rl,5.)*.5)*smoothstep(.7,.95,dot(-d,uFocoD));}
#endif
lz+=${SOLC}*(pow(max(dot(r,uSol),0.),40.)*4.+max(dot(n2,uSol),0.)*.4)*vDia;
float fr=pow(1.-max(dot(n2,v),0.),4.);float ch=smoothstep(.93,1.,sin(pq.x*9.1+uT*2.3+hh.x*5.)*sin(pq.y*11.3-uT*1.7+hh.y*4.)*sin(pq.z*8.7+hh.z*5.))*uFac.x;
col=mix(f0,vec3(1.),fr*.6)*(env+lz)*uBrillo+vec3(3.,2.5,1.4)*ch*(.3+length(lz));alb=f0;}
#endif
#ifdef CUEVA
{float kc=smoothstep(7.5,.3,vP.y)*smoothstep(-1.3,.1,vP.y)*(1.-vDia);if(kc>.01){vec2 pc=vP.xz*.5+vP.y*.22-250.;float tc=uT*.8;vec2 ic=pc;float cc=1.;for(int k=0;k<3;k++){float tt=tc*(1.-.28*float(k));ic=pc+vec2(cos(tt-ic.x)+sin(tt+ic.y),sin(tt-ic.y)+cos(tt+ic.x));cc+=1./length(vec2(pc.x/(sin(ic.x+tt)/.005),pc.y/(cos(ic.y+tt)/.005)));}
cc=1.17-pow(cc/3.,1.4);cc=pow(abs(cc),8.);col+=(alb+.04)*vec3(.3,1.,.9)*cc*kc*.9;}}
#endif
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
  /* hojas: dos caras, recorte, viento y luz que las atraviesa */
  const FOL_V = G_V + `varying vec3 vE;varying vec2 vUv;varying vec4 vF;varying vec3 vCol;varying float vTr;uniform float uViento;uniform float uAlto;
#ifdef FIS
uniform vec3 uFisM;
#endif
#ifdef DECOLOR
attribute vec3 color;
#endif
void main(){vec4 lp=vec4(position,1.);vec3 ln=normal;float h=max(position.y,0.)/uAlto;
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;ln=normalize(mat3(instanceMatrix)*ln);
#endif
vCol=vec3(1.);
#ifdef USE_INSTANCING_COLOR
vCol=instanceColor;
#endif
#ifdef DECOLOR
vCol*=color;
#endif
float f=uT*1.25+lp.x*.21+lp.z*.17;lp.xz+=vec2(sin(f),cos(f*.83))*h*h*uViento;lp.y+=sin(f*1.7+lp.x)*h*uViento*.25;
vec4 wp=modelMatrix*lp;
#ifdef FIS
{float sy=1.;vec3 ctr=vec3(0.);
#ifdef USE_INSTANCING
sy=length(instanceMatrix[1].xyz);ctr=instanceMatrix[3].xyz;
#endif
vec4 wq=wp;float hb=max(position.y,0.)*sy;if(uFisM.x>1.5&&uFisM.x<2.5){wq=modelMatrix*vec4(ctr,1.);hb=1.;}
wp.xyz+=fisMueve(wq,hb,vec3(uFisM.x,uFisM.y,uAlto*sy));}
#endif
vec3 P=(uInv*wp).xyz;vec3 n=normalize(mat3(uInv)*mat3(modelMatrix)*ln);vUv=uv;vec3 cam=(uInv*vec4(cameraPosition,1.)).xyz;
float nl=dot(n,uSol);float ao=mix(.42,1.,smoothstep(0.,.55,h));vE=${AMB}.5+.3*n.y)*1.2*ao+${SOLC}*(max(nl,0.)*.8+max(-nl,0.)*.42+.06)*mix(.55,1.,ao);
vTr=pow(max(dot(normalize(P-cam),uSol),0.),3.);vF=niebla(P,cam);vF.a=max(vF.a,smoothstep(uAlcF-55.,uAlcF-5.,length(P-cam))*.97);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const FOL_F = `uniform sampler2D t1;uniform vec3 uTinte;varying vec3 vE;varying vec2 vUv;varying vec4 vF;varying vec3 vCol;varying float vTr;
` + G_F + `
void main(){
#ifdef SINTEX
vec3 alb=vCol*uTinte;
#else
vec4 tx=texture2D(t1,vUv);
#ifdef RECORTE
if(max(tx.r,max(tx.g,tx.b))<.15)discard;
#endif
vec3 alb=pow(tx.rgb,vec3(2.2))*uTinte*vCol;
#endif
vec3 col=alb*vE+alb*vec3(1.5,1.9,.5)*vTr*.7;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
  /* agua: reflejo del cielo, color según el fondo, espuma en la orilla y bajo la cascada. RIO = corre a lo largo de la cinta; CUEVA = oscura y con luz propia */
  const AGUA_V = G_V + `attribute vec4 aAgua;varying vec3 vP;varying vec4 vF;varying vec3 vCam;varying vec4 vA;varying vec2 vUv;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uInv*wp).xyz;vA=aAgua;vUv=uv;vCam=(uInv*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const AGUA_F = `uniform sampler2D tOla;uniform vec3 uSol;uniform float uT;varying vec3 vP;varying vec4 vF;varying vec3 vCam;varying vec4 vA;varying vec2 vUv;
` + G_F + CIELO_F + FISF + `
void main(){float dist=length(vP-vCam);
` + (FISF ? 'vec2 fG;float fE;fisAgua(vP,fG,fE);' : 'vec2 fG=vec2(0.);float fE=0.;') + `
#ifdef RIO
vec2 p=vUv;vec2 c1=vec2(0.,-uT*.34),c2=vec2(.02,-uT*.52),c3=vec2(0.,-uT*.11);
#else
vec2 p=vP.xz;vec2 c1=uT*vec2(.014,.009),c2=-uT*vec2(.011,.017),c3=uT*vec2(.004,-.003);
#endif
vec4 o1=texture2D(tOla,p*.045+c1),o2=texture2D(tOla,p*.115+c2),o3=texture2D(tOla,p*.011+c3);
vec2 g=((o1.xy+o2.xy)-1.)*.30/(1.+dist*.006)+(o3.xy-.5)*.22;
#ifdef RIO
g*=1.7;
#else
g*=mix(.5,1.,vA.y);
#endif
g+=fG;
vec3 n=normalize(vec3(g.x,1.,g.y));vec3 v=normalize(vCam-vP);float fr=min(.03+.97*pow(1.-max(dot(n,v),0.),5.),.6);vec3 r=reflect(-v,n);r.y=abs(r.y)+.1;r=normalize(r);float h=clamp(vA.x/4.,0.,1.);
#ifdef CUEVA
float bio=smoothstep(.74,.96,o1.z*.6+o2.w*.6)*.3+smoothstep(.6,1.,o2.z)*smoothstep(8.,1.5,dist)*.7;
vec3 col=vec3(.004,.022,.03)+luces(vP,n)*vec3(.05,.11,.12)+vec3(.05,.75,.85)*bio*.5;
vec3 d=uFocoP-vP;col+=vec3(1.,.86,.62)*uFocoI*pow(max(dot(normalize(reflect(-normalize(d),n)),v),0.),60.)*.6;
for(int i=0;i<6;i++){vec3 l=normalize(uLz[i].xyz-vP);float at=max(0.,1.-length(uLz[i].xyz-vP)/(uLz[i].w*1.6));col+=uLc[i]*pow(max(dot(reflect(-l,n),v),0.),90.)*at*1.4;}
col+=vec3(.06,.34,.38)*vA.y*vA.y*(1.-.5*fr);   /* v51.2 · en la boca la lámina de la gruta no es negra: lleva el turquesa del agua de fuera, que se apaga al entrar (vA.y) */
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),.93);
#else
vec3 refl=mix(cieloDe(r),vec3(.045,.15,.05)*1.3,(1.-vA.y)*.6);
vec3 somero=mix(vec3(.13,.30,.10),vec3(.07,.58,.50),vA.y),hondo=mix(vec3(.012,.075,.035),vec3(.008,.17,.24),vA.y);
vec3 col=mix(mix(somero,hondo,h)*1.9,refl,fr)+${SOLC}*pow(max(dot(r,uSol),0.),420.)*14.*mix(.25,1.,vA.y);
float ru=texture2D(tOla,p*.21+c1*1.6).z;float ori=smoothstep(.5,0.,vA.x)*smoothstep(.3,.7,ru+sin(vA.x*14.-uT*1.5)*.25);
#ifdef RIO
float ray=texture2D(tOla,vec2(p.x*.19,p.y*.03)+c1*.4).z*texture2D(tOla,vec2(p.x*.07+.3,p.y*.012)+c2*.25).w;
float fin=texture2D(tOla,vec2(p.x*.9,p.y*.16)+c1*.9).w,fin2=texture2D(tOla,vec2(p.x*2.3+.4,p.y*.37)+c2*1.4).z;
float es0=smoothstep(.42,.98,o1.z*.5+o2.z*.5+vA.z*.35+fin*.22)*(.3+vA.z)+smoothstep(.1,.62,ray)*(.25+vA.z*.5)+ori*.5;
float esp=clamp(es0,0.,1.)*(.55+.3*fin+.25*fin2);esp=min(esp,.18+.82*smoothstep(.08,.62,ray+o1.z*.25));esp=smoothstep(.12,.92,esp)*.9;   /* v53.2 · espuma de la cascada y de los rápidos: filamentos finos y transiciones suaves (antes umbrales duros sobre una textura gruesa: láminas blancas de bordes rectos) */
#else
float esp=clamp(ori*.7+vA.z*smoothstep(.56,1.08,ru*.75+o2.z*.45+vA.z*.2+(o1.w-.5)*.3)*.8,0.,1.);
#endif
esp=clamp(esp+fE,0.,1.);
col=mix(col,vec3(2.3),esp);
#ifdef RIO
float alfa=max(mix(.5,.97,h),max(fr,esp));
#else
// el mar no deja ver el fondo de la rejilla (franjas en zigzag en la orilla empinada)
/* v50.9 · orilla blanda (sin dientes de rejilla) y el agua entra poco a poco al empezar el río: vA.w */ float alfa=max(max(mix(.8,.97,h),fr)*smoothstep(-.02,.35,vA.x),esp*smoothstep(-.02,.12,vA.x))*vA.w;
#endif
#ifdef RIO
alfa=max(alfa,.86);
#endif
#ifdef CANAL
/* v53.19 · pasada 10 · canal de la estación y de la vuelta: agua poco honda y clara (se ven los raíles y el fondo, como en el cartel) y, bajo el tejado del andén, en sombra */
alfa=min(alfa,mix(.5,.92,max(fr*1.3,esp)));{float tj=smoothstep(6.5,4.5,abs(vP.x))*smoothstep(-9.,-7.,vP.z)*smoothstep(23.,21.,vP.z);col*=mix(1.,.42,tj);}
#endif
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),alfa);
#endif
}`;
  /* agua que cae: vetas blancas que corren a lo largo de la cinta */
  const CAS_V = G_V + 'attribute vec2 aF;varying vec2 vE;varying vec2 vUv;varying vec4 vF;varying float vD;void main(){vUv=uv;vE=aF;vec4 wp=modelMatrix*vec4(position,1.);vec3 P=(uInv*wp).xyz;vec3 cam=(uInv*vec4(cameraPosition,1.)).xyz;vD=length(P-cam);vF=niebla(P,cam);gl_Position=projectionMatrix*viewMatrix*wp;}';
  const CAS_F = `uniform sampler2D tOla;uniform float uT;uniform float uVel;uniform float uDia;uniform vec3 uTono;varying vec2 vE;varying vec2 vUv;varying vec4 vF;varying float vD;
` + G_F + `
void main(){float a=texture2D(tOla,vec2(vUv.x*2.6,vUv.y*.11-uT*.55*uVel)).z,b=texture2D(tOla,vec2(vUv.x*5.9+.3,vUv.y*.27-uT*.9*uVel)).w,c=texture2D(tOla,vec2(vUv.x*13.,vUv.y*.6-uT*1.4*uVel)).z;   /* v53.19 · pasada 10 · a lo ancho en metros (12 m de lengua): antes 0,6 vueltas de textura en 12 m = manchas blancas de 7 × 9 m con canto recto en el labio */
float h=a*b*2.2+c*.35*smoothstep(30.,6.,vD);float u=abs(vUv.x*2.-1.),rag=texture2D(tOla,vec2(vUv.y*.21+.1,vUv.x*.4)).z,rag2=texture2D(tOla,vec2(vUv.y*.6,vUv.x*1.3+.4)).w;float borde=(1.-smoothstep(.32+.25*rag,.97,u+.1*rag2))*vE.x;
float st=smoothstep(.6,.92,c*.55+b*.45+(a-.5)*.35);   /* v53.19 · pasada 10 · la lengua es una PELÍCULA de agua sobre la roca: vidrio turquesa por el que se ve la piedra y hebras blancas finas (antes manchas blancas opacas de canto recto que tapaban el abismo) */
float esp=max(st*.85,max(smoothstep(.42,.92,u+.28*(rag-.5))*.4,vE.y*.7));vec3 col=mix(uTono*(.7+h*.55),vec3(1.5,1.62,1.66),esp)*1.2*uDia;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),borde*mix(.4,.93,esp)*(1.-smoothstep(.15,1.,vE.y)));}`;
  /* v53.20 · pasada 11 · LAS HEBRAS de la gran cascada (auditoría AAA, jueces 5-7/10: «paredes blancas lisas, hielo, paneles»). Las cascadas de verdad (Iguazú, Niágara, Victoria)
     y las de los juegos AAA no son una superficie: son miles de haces verticales que caen cada uno a su ritmo, con huecos por los que se ve el agua de detrás, cabezas blancas que
     se adelantan, gotas con estela y copos de espuma que se desprenden y se abren. Aquí: una malla instanciada (1 llamada) de cintas que siguen la parábola del agua desde el labio;
     cada instancia es (a) un HAZ (k 0: ancho 0,4-1,5 m, 0,3-0,9 s de largo, se ensancha y se deshilacha al caer), (b) una GOTA con estela (k 1) o (c) un COPO de espuma (k 2) que sale
     hacia fuera, frena y se abre. La cinta mira a la cámara girando sobre su propia trayectoria (no es un panel). Debajo queda la lámina, ahora fina y traslúcida.
     aA = (punto del labio, fase) · aB = (velocidad horizontal x z, ritmo, ancho) · aC = (largo en s, tipo, semilla, tiempo de vuelo) */
  /* v53.21 · pasada 12 · (Josep p12: «junto al labio las hebras salen en abanico y parecen plumas; la caída se ve neblinosa»). Las hebras salen casi verticales (empuje
     horizontal bajo), CONVERGEN un poco al caer (se agrupan en columnas: aD.xy, el desvío hacia el eje de su columna al llegar abajo), cada una con su gravedad aparente
     (aD.z: unas caen más deprisa que otras) y algunas gotas se desprenden hacia fuera (aD.w). Sombra AZULADA en la cara que no ve el sol (vLz) */
  const HEB_V = G_V + `attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;attribute vec4 aD;varying vec2 vQ;varying vec4 vF;varying float vK;varying float vS;varying float vFr;varying float vL;varying float vD;varying float vTr;varying float vY;varying float vLz;
void main(){float len=aC.x,k=aC.y,sd=aC.z,tF=aC.w,cyc=tF+len,th=mod(uT*aB.z+aA.w*cyc,cyc),al=position.y,tau=k>2.5?al*tF:th-len*al,tc=clamp(tau,0.,tF),gk=(k>1.5&&k<2.5)?.72:aD.z;
vL=step(-.001,tau)*step(tau,tF+.001);vec3 vh=vec3(aB.x,0.,aB.y),sH=normalize(vec3(-aB.y,0.,aB.x)+vec3(1e-5,0.,0.)),nh=normalize(vh+vec3(1e-5,0.,0.));
float ex=(k>1.5&&k<2.5)?1.+1.6*tc-.25*tc*tc:1.,fr=tc/tF;vec3 p=aA.xyz+vh*tc*ex;p.y=aA.y-4.905*tc*tc*gk;
p+=sH*(sin(tc*1.9+sd*41.)*.1*tc*(k>2.5?.4:1.)+((k>1.5&&k<2.5)?(sd-.5)*1.6*tc:(sd-.5)*.1*tc*tc));
p.xz+=aD.xy*fr*fr*(3.-2.*fr);   /* convergencia: cada hebra se arrima al eje de su columna al caer */
if(k>.5&&k<1.5)p+=nh*aD.w*tc*tc*.6;   /* gotas que se desprenden de la hebra y vuelan hacia fuera */
vec3 tg=normalize(vh*((k>1.5&&k<2.5)?1.+3.2*tc-.75*tc*tc:1.)+nh*((k>.5&&k<1.5)?aD.w*tc*1.2:0.)+vec3(aD.x,0.,aD.y)*6.*fr*(1.-fr)/max(tF,.1)+vec3(0.,-9.81*tc*gk-.4,0.));
vec3 cam=(uInv*vec4(cameraPosition,1.)).xyz,toC=normalize(cam-p),sd2=normalize(cross(tg,toC)+vec3(0.,1e-5,0.));
float w=aB.w*(k<.5?(.7+.45*fr)*(.3+.7*smoothstep(0.,.14,al)):k<1.5?1.:k<2.5?(.45+1.6*fr):(1.+.5*fr));
p+=sd2*position.x*w*.5;vQ=vec2(position.x,al);vY=4.905*tc*tc+2.5*tc;vK=k;vS=sd;vFr=fr;vD=length(p-cam);vTr=pow(max(dot(-toC,uSol),0.),3.);
vLz=smoothstep(-.55,.75,dot(nh,normalize(vec3(uSol.x,0.,uSol.z)+vec3(1e-5,0.,0.))));
vF=niebla(p,cam);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;
  const HEB_F = `uniform sampler2D tOla;uniform float uDia;uniform float uT;varying float vY;varying vec2 vQ;varying vec4 vF;varying float vK;varying float vS;varying float vFr;varying float vL;varying float vD;varying float vTr;varying float vLz;
` + G_F + `
void main(){if(vL<.5)discard;float u=abs(vQ.x),al=vQ.y,fr=vFr;
float n1=texture2D(tOla,vec2(vS*7.3+vQ.x*.11,al*.55+vS*3.1)).z,n2=texture2D(tOla,vec2(vS*13.1+vQ.x*.31,al*1.9-fr*1.7+vS)).w;
float ed=1.-smoothstep(.25+.4*n1,1.,u+.45*(n2-.5)*(.4+fr)),a,core=1.-smoothstep(0.,.55,u),w2=0.;
if(vK<.5){a=ed*(1.-smoothstep(.5,1.,al+.25*(n1-.5)))*(.25+.75*smoothstep(.03,.2,fr));a*=(.5+.5*smoothstep(.3,.6,n1+.4*core))*mix(.4,1.,core);w2=smoothstep(.12,0.,al)*core;}   /* v53.21 · junto al labio el haz apenas se ve: allí manda la lámina de vidrio (sin plumas) */
else if(vK<1.5){float r=length(vec2(u,(al-.06)*7.));a=max(smoothstep(.75,.25,r),(1.-smoothstep(.15,.6,u))*(1.-al)*.55)*.9;w2=smoothstep(.5,0.,r);}
else if(vK<2.5){a=ed*smoothstep(0.,.25,al)*(1.-smoothstep(.45,1.,al))*.7*(1.-smoothstep(.55,1.,fr));}
else{float q1=texture2D(tOla,vec2(vS*3.7+vQ.x*.21,vY*.035-uT*.55)).z,q2=texture2D(tOla,vec2(vS*5.3+vQ.x*.5,vY*.09-uT*1.3)).w;a=(1.-smoothstep(.45,1.,u+.3*(q2-.5)))*(.14+.32*smoothstep(.45,.85,q1*.6+q2*.5))*mix(1.3,.55,smoothstep(.0,.3,fr));core=smoothstep(.55,.92,q1*.5+q2*.6);}   /* tipo 3: la lámina de fondo: vidrio verde en el labio que se airea (blanquea) y adelgaza al caer */
a*=(1.-smoothstep(.86,1.,fr))*smoothstep(.6,2.2,vD);if(a<.012)discard;
vec3 sh=vec3(.2,.29,.42),lu=vec3(1.,.985,.95);float lz=vLz;vec3 col=mix(sh,lu,clamp(.15+.42*n1+.62*core+.5*w2-.15*(1.-lz),0.,1.))*mix(1.75,2.4,lz)+vec3(.6,.52,.36)*vTr*(1.-a)*1.2;
col*=mix(vec3(.8,.88,1.),vec3(1.),lz);   /* v53.21 · la cara a contraluz, en sombra azulada (antes todo blanco: leía niebla) */
col=mix(vec3(.08,.36,.36)*1.6+vec3(.5,.9,.7)*vTr*.6,col,vK<.5?smoothstep(.0,.13,fr):vK>2.5?.1+.65*smoothstep(.02,.35,fr):1.);
col*=uDia;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),a);}`;
  /* partículas: cuadros que miran siempre a quien viaja (rocío, niebla de la cascada, humo, destellos) */
  /* v53.19 · pasada 8 · LA ZAMBULLIDA (auditoría p7: «el impacto en la poza es agua tranquila al instante, sin volumen»). Láminas de agua que se calculan en el sombreador a partir
     del segundo desde que la proa toca la poza (uU): cada punto de la lámina es una gota lanzada hace «a» segundos (a = h · u) desde el costado, con la fuerza que tenía el golpe
     cuando salió (I = e^(−2,6 τ)); así suben, se abren, se rompen en hebras por arriba y caen de verdad, sin partículas. aK = (s a lo largo o ángulo, h, tipo: ±1 alas, 2 corona delante).
     Se dibujan en el marco de la barca (x derecha, y arriba, −z proa), al nivel de la poza. 2 llamadas, ≈ 900 triángulos */
  /* v53.19 · pasada 9 · (auditoría p8: «la base del salpicón es una línea recta y a veces es solo neblina»): el pie de cada lámina sale de una línea que serpentea y se hunde
     bajo el agua (ya no hay un canto recto a ras de la poza), y un 4.º tipo, la OLA RADIAL (k = 3): un anillo con cresta de espuma que se abre desde la proa (de 2,4 a 13 m
     en 3 s), sube a 1,3 m y se aplana mientras se aleja; su cresta lleva espuma de encaje y sus faldas son agua verde traslúcida. La misma malla: 0 llamadas más */
  const SPL_V = G_V + `attribute vec3 aK;uniform float uU;uniform float uFz;varying vec2 vQ;varying vec4 vF;varying float vA;varying vec3 vNw;varying vec3 vVw;varying float vK;varying float vDc;
void main(){float s=aK.x,h=aK.y,k=aK.z,ua=min(uU,1.5),a=h*ua,tau=uU-a,I=exp(-tau*1.)*(1.-smoothstep(1.,1.35,tau))*uFz;vec3 p,dS,dA;float pie=1.-smoothstep(0.,.18,h);
if(k<1.5){float vy=(9.-4.*s)*(.5+.5*I),vx=3.1+2.6*(1.-s),vz=1.2+3.4*(1.-s),wb=.32*sin(s*17.+k*2.)+.2*sin(s*5.3-uU*1.7);
p=vec3(k*(.62+.4*s+wb+vx*a),vy*a-4.9*a*a,-(1.75-5.4*s)-vz*a);dA=vec3(k*vx,vy-9.8*a,-vz);dS=vec3(k*.4,0.,5.4);
vA=I*pow(sin(3.14159*clamp(s*1.08,0.,1.)),.6)*(1.-.55*smoothstep(.3,1.3,a));}
else if(k<2.5){float th=(s-.5)*3.1,si=sin(th),co=cos(th),vy=(12.5-5.*abs(si))*(.5+.5*I),vr=3.6+1.2*co,wb=.3*sin(s*21.+1.3)+.2*sin(s*8.-uU*2.1);
p=vec3(si*(1.7+wb+vr*a),vy*a-4.9*a*a,-4.6-co*(1.7+wb+vr*a)-2.2*a);dA=vec3(si*vr,vy-9.8*a,-co*vr-2.2);dS=vec3(co,0.,si);
vA=I*.85*pow(co*.5+.5,.7)*(1.-.5*smoothstep(.4,1.4,a));}
else{float an=(s-.5)*6.2832,u=uU,R=2.4+10.5*(1.-exp(-1.05*u)),W=1.5+1.7*u,on=1.+.3*sin(an*7.+u*2.)+.2*sin(an*13.-u*3.),rr=R+(h-.5)*W*(1.+.15*sin(an*5.+1.)),Hc=.55*exp(-.9*u)*smoothstep(0.,.2,u)*(.8+.2*on);
p=vec3(sin(an)*rr,Hc*pow(sin(3.14159*h),1.4)-.14,-2.6-cos(an)*rr*1.12);dA=vec3(sin(an)*W,Hc*3.*cos(3.14159*h),-cos(an)*W);dS=vec3(cos(an),0.,sin(an));
vA=.95*(1.-smoothstep(2.3,3.3,u));pie=0.;}
p.y+=(.28*sin(s*23.+k)+.16*sin(s*61.-uU*3.)-.42)*pie;   /* el pie se hunde bajo el agua y su corte con la poza serpentea */
vA*=smoothstep(0.,.05,uU)*(k<2.5?1.-smoothstep(1.9,2.5,uU):1.);p.y=max(p.y,-.65);vQ=vec2(s,h);vK=k;
vec4 wp=modelMatrix*vec4(p,1.);vec3 P=(uInv*wp).xyz;vec3 cam=(uInv*vec4(cameraPosition,1.)).xyz;vNw=normalize(mat3(uInv)*mat3(modelMatrix)*normalize(cross(dS,dA)));vVw=normalize(P-cam);vDc=length(P-cam);vF=niebla(P,cam);
gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const SPL_F = `uniform sampler2D tOla;uniform float uU;uniform vec3 uSol;varying vec2 vQ;varying vec4 vF;varying float vA;varying vec3 vNw;varying vec3 vVw;varying float vK;varying float vDc;
` + G_F + `
void main(){float s=vQ.x,h=vQ.y;
float st=texture2D(tOla,vec2(s*9.,h*.3-uU*.22)).z,st2=texture2D(tOla,vec2(s*23.+.3,h*.7-uU*.45)).w,bl=texture2D(tOla,vec2(s*2.7+.5,h*1.3-uU*.8)).z,gr=texture2D(tOla,vec2(s*5.3,h*3.1-uU*1.9)).w;
float a,esp;
if(vK>2.5){float ce=1.-abs(h-.5)*2.,la=texture2D(tOla,vec2(s*31.,h*2.2+uU*.3)).z*.6+texture2D(tOla,vec2(s*67.+.4,h*4.1-uU*.5)).w*.4;
float enc=smoothstep(.45,.62,la+ce*.35-smoothstep(.8,2.8,uU)*.2);   /* espuma de encaje que se abre al expandirse */
float gap=smoothstep(.28,.55,texture2D(tOla,vec2(s*5.,uU*.05)).w*.7+texture2D(tOla,vec2(s*13.+.2,.3)).z*.3);   /* la cresta rompe a tramos, no es un anillo continuo */
a=vA*smoothstep(0.,.22,h)*smoothstep(1.,.7,h)*max(enc*.9*gap,(.14+.22*ce)*(.5+.5*gap));esp=clamp(enc*gap+smoothstep(.6,.95,ce)*.45*gap,0.,1.);}
else{float brk=.18*smoothstep(.35,1.,h)+.22*smoothstep(.55,1.8,uU);
float heb=smoothstep(.5,.7,st*.65+st2*.5);   /* hebras a lo largo de la trayectoria del agua */
float cue=smoothstep(.36+brk,.54+brk,bl*.6+st*.28+gr*.22+.16*(1.-h));   /* el cuerpo de la lámina, que se rasga arriba y con el tiempo */
a=min(1.,vA*1.9)*max(cue*.92,heb*.55)*(1.-smoothstep(.7,1.,h+(bl-.5)*.6+(gr-.5)*.25))*smoothstep(0.,.1,s+(gr-.5)*.08)*smoothstep(1.,.86,s+(bl-.5)*.1);   /* borde de arriba y extremos deshilachados */
esp=clamp(.68+heb*.4+smoothstep(.3,.8,h)*.3+smoothstep(.55,.85,gr)*.4-.25*(1.-cue)+(1.-smoothstep(0.,.2,h))*.5,0.,1.);}   /* espuma blanca en las hebras, la cresta y el pie; en medio, agua verde translúcida */
vec3 n=normalize(vNw);if(dot(n,vVw)>0.)n=-n;
if(vK<2.5){float ce=1.-smoothstep(2.,9.,vDc),lz=bl*.5+gr*.3+st2*.2;a*=mix(1.,smoothstep(.5,.6,lz),ce)*smoothstep(.4,1.2,vDc)*smoothstep(.05,.35,abs(dot(n,vVw)));esp=mix(esp,1.,ce*.7);}   /* v53.19 · de cerca la lámina se rasga en jirones (antes un cristal liso con canto recto a pantalla completa) y de canto no deja una raya */
if(a<.012)discard;float dif=.62+.38*max(dot(n,uSol),0.)+.12*n.y,tras=pow(max(dot(vVw,uSol),0.),3.);
vec3 col=mix(vec3(.6,.9,.88)*1.7+vec3(.3,.7,.55)*tras,vec3(.94,.98,1.)*3.,esp)*dif;
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),min(a,.9));}`;
  const PAR_V = G_V + `attribute vec4 aPos;attribute vec4 aDat;varying vec2 vUv;varying vec4 vDat;varying vec4 vF;
#ifdef ESTELA
attribute vec3 aVel;
#endif
void main(){vUv=uv;vDat=aDat;vec4 mv=viewMatrix*modelMatrix*vec4(aPos.xyz,1.);
#ifdef ESTELA
vec3 vv=(viewMatrix*modelMatrix*vec4(aVel,0.)).xyz;vec2 dv=vv.xy;float lv=length(dv);vec2 di=lv>1e-4?dv/lv:vec2(0.,1.);vec2 q=vec2(-di.y,di.x)*position.x*aPos.w+di*position.y*(aPos.w+lv*.03);   /* v53.19 · gota en movimiento: un trazo corto a lo largo de su velocidad (1/22 s de obturador) */
#else
float c=cos(aDat.w),s=sin(aDat.w);vec2 q=vec2(position.x*c-position.y*s,position.x*s+position.y*c)*aPos.w;
#endif
mv.xy+=q;
vec3 P=(uInv*modelMatrix*vec4(aPos.xyz,1.)).xyz;vec3 cam=(uInv*vec4(cameraPosition,1.)).xyz;vF=niebla(P,cam);gl_Position=projectionMatrix*mv;
#ifdef CERCA
vDat.a*=smoothstep(.6,1.6,-mv.z/max(aPos.w,.5));   /* v53.4 · la bruma que roza la cara se desvanece (sin velo blanco a pantalla completa ni sobredibujo en las gafas) */
#endif
}`;
  const PAR_F = `varying vec2 vUv;varying vec4 vDat;varying vec4 vF;uniform float uDiaP;
` + G_F + `
void main(){float d=length(vUv-.5)*2.;
#ifdef ESTELA
vec2 e=abs(vUv-.5)*2.;float a=smoothstep(1.,.35,e.x)*smoothstep(1.,.55,e.y)*vDat.a;if(a<.004)discard;vec3 col=vDat.rgb*mix(1.25,.8,e.x)+smoothstep(.5,0.,e.x)*.5;
#elif defined(DURO)
float a=smoothstep(1.,.8,d)*vDat.a*(.82+.18*smoothstep(.1,.85,d));if(a<.004)discard;vec3 col=mix(vec3(1.8,2.2,2.35),vec3(.85,1.45,1.85),d)*vDat.rgb*.46+smoothstep(.5,0.,length(vUv-vec2(.36,.68)))*1.7;   /* p7 · gota de agua de borde nítido: aro más opaco que el centro, tono azulado y un brillo de luz arriba a la izquierda */
#else
float a=smoothstep(1.,.15,d)*vDat.a;if(a<.004)discard;vec3 col=vDat.rgb;
#endif
#ifdef ADITIVA
gl_FragColor=vec4(cine(col*a),1.);
#else
col*=mix(.08,1.,uDiaP);col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),a);
#endif
}`;

  /* v50.7 · CADENA DE LA SUBIDA: viga central con cremallera de trinquete y cajones de cabeza, eslabones que avanzan a la velocidad de la subida
     (un InstancedMesh) y el enganche bajo el vehículo. fr[i] = {p (eje de la cadena), f, u} cada ds metros; en total +3 llamadas de dibujo. */
  const cadV = (x, y, z) => new THREE.Vector3(x, y, z); let cadMb = null;
  function cadCaja(L, w, h, l, p, s, u, f, dx, dy, dz) { const T = THREE, g = new T.BoxGeometry(w, h, l); if (!cadMb) cadMb = new T.Matrix4(); cadMb.makeBasis(s, u, cadV(-f.x, -f.y, -f.z)); cadMb.setPosition(p.x + s.x * dx + u.x * dy + f.x * dz, p.y + s.y * dx + u.y * dy + f.y * dz, p.z + s.z * dx + u.z * dy + f.z * dz); g.applyMatrix4(cadMb); L.push(g); }
  function cadUne(lista, geos) { const T = THREE, pos = [], nor = [], idx = []; lista.forEach(g => { const b = pos.length / 3, p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nn.getX(i), nn.getY(i), nn.getZ(i)); } for (let i = 0; i < g.index.count; i++) idx.push(b + g.index.getX(i)); g.dispose(); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); geos.push(g); return g; }
  /* el enganche: el perro del carro que agarra la cadena, sus dos uñas de trinquete y el vástago hasta el casco; y0 = altura del eje de la cadena en el sistema del vehículo */
  function hazGancho(T, y0, mat, geos) { const L = [], I = cadV(1, 0, 0), J = cadV(0, 1, 0), Kz = cadV(0, 0, -1), c0 = cadV(0, 0, 0);
    /* v50.9 · más grande y de acero claro: oscuro y de 9 cm quedaba escondido entre las ruedas y el casco */ cadCaja(L, .15, .36, .34, c0, I, J, Kz, 0, y0 + .17, 0); cadCaja(L, .32, .05, .46, c0, I, J, Kz, 0, y0 + .02, 0); [-1, 1].forEach(sg => cadCaja(L, .05, .17, .36, c0, I, J, Kz, sg * .2, y0 + .09, .02)); cadCaja(L, .09, .14, .18, c0, I, J, Kz, 0, y0 + .38, 0);
    const m = new T.Mesh(cadUne(L, geos), mat); m.frustumCulled = false; m.visible = false; return m; }
  function hazCadena(T, fr, ds, mViga, mEsl, geos) {
    const n = fr.length, Lc = (n - 1) * ds, NE = Math.max(2, 2 * Math.round(Lc / .2 / 2)), PE = Lc / NE, DIENTE = 1.2, mb = new T.Matrix4(), V = cadV;
    const en = (u0, o) => { const f = Math.min(n - 2, Math.max(0, u0 / ds)), i = Math.floor(f), t = f - i, a = fr[i], b = fr[i + 1]; o.p.lerpVectors(a.p, b.p, t); o.f.lerpVectors(a.f, b.f, t).normalize(); o.u.lerpVectors(a.u, b.u, t).normalize(); o.s.crossVectors(o.f, o.u).normalize(); o.u.crossVectors(o.s, o.f); return o; };
    const M = { p: V(0, 0, 0), f: V(0, 0, 0), u: V(0, 0, 0), s: V(0, 0, 0) }, L = [];
    /* viga con dientes de trinquete a cada lado y un cajón en cada extremo (por donde la cadena se hunde) */
    for (let i = 0; i < n; i++) { const q = fr[i]; M.p.copy(q.p); M.f.copy(q.f); M.u.copy(q.u); M.s.crossVectors(q.f, q.u).normalize(); cadCaja(L, .2, .075, ds * 1.08, M.p, M.s, M.u, M.f, 0, -.07, 0); }
    for (let d = DIENTE * .5; d < Lc - .3; d += DIENTE) { en(d, M); [-1, 1].forEach(sg => { cadCaja(L, .045, .075, .17, M.p, M.s, M.u, M.f, sg * .14, .005, 0); cadCaja(L, .045, .04, .12, M.p, M.s, M.u, M.f, sg * .14, -.03, -.13); }); }
    [[0, -1], [Lc, 1]].forEach(e => { en(e[0], M); cadCaja(L, .5, .3, .55, M.p, M.s, M.u, M.f, 0, -.19, e[1] * .12); });
    const viga = new T.Mesh(cadUne(L, geos), mViga); viga.frustumCulled = false; viga.visible = false;
    /* eslabones: aros alargados, uno plano y el siguiente de canto */
    const gE = new T.TorusGeometry(.04, .0125, 4, 8); gE.rotateX(Math.PI / 2); gE.scale(1.6, 1.6, 2.7); geos.push(gE);
    const esl = new T.InstancedMesh(gE, mEsl, NE); esl.frustumCulled = false; esl.visible = false;
    const q1 = new T.Quaternion(), qA = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2), sc = V(1, 1, 1), X = { p: V(0, 0, 0), f: V(0, 0, 0), u: V(0, 0, 0), s: V(0, 0, 0) }; let fase = 0;
    const coloca = () => { for (let e = 0; e < NE; e++) { let u0 = (e * PE + fase) % Lc; if (u0 < 0) u0 += Lc; en(u0, X); mb.makeBasis(X.s, X.u, sc.copy(X.f).negate()); q1.setFromRotationMatrix(mb); if (e & 1) q1.multiply(qA); sc.setScalar(Math.max(.001, Math.min(1, u0 / .6, (Lc - u0) / .6))); mb.compose(X.p, q1, sc); esl.setMatrixAt(e, mb); } esl.instanceMatrix.needsUpdate = true; };
    return { viga, esl, Lc, DIENTE, add(W) { W.add(viga, esl); }, vis(b) { viga.visible = esl.visible = b; }, anima(dt, v) { fase += v * dt; coloca(); } };
  }

  /* ---------- sonido propio: agua contra el casco, raíl, viento, chapuzones y rugidos (la música y los efectos grabados van en musica.json) ---------- */
  function sonido(urlsRodar, urlChapuzon) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
    const sal = A.createGain(); sal.gain.value = 0; const lim = A.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25; sal.connect(lim); lim.connect(A.destination); sal.gain.linearRampToValueAtTime(1, A.currentTime + 2);
    const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .96 + (Math.random() * 2 - 1) * .04; d[i] = b * 5; }
    const blanco = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), dw = blanco.getChannelData(0); for (let i = 0; i < dw.length; i++) dw[i] = Math.random() * 2 - 1;
    const capa = (bf, tipo, f, q) => { const s = A.createBufferSource(); s.buffer = bf; s.loop = true; const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sal); s.start(); return { g, fl }; };
    const cadn = capa(blanco, 'bandpass', 2600, 1.3), agua = capa(blanco, 'bandpass', 900, .7), viento = capa(buf, 'bandpass', 520, .5), cascada = capa(blanco, 'lowpass', 1800, .3), trueno = capa(buf, 'lowpass', 150, .5);   /* v53.4 · trueno: el rugido grave de la gran cascada, que crece al acercarse */
    /* v52.8 · el rodar de la barca sobre el raíl son los DOS TRENES de VULKAN (amb-tren-a lento y grave, amb-tren-b rápido; Josep 13-12: «para los raíles usa el sonido de los raíles de Vulkan»): el lento domina abajo y el rápido arriba, y ambos aceleran con la velocidad */
    const rod = urlsRodar.map(() => ({ g: A.createGain(), s: null })); rod.forEach(r => { r.g.gain.value = 0; r.g.connect(sal); });
    urlsRodar.forEach((u, i) => fetch(u).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { if (A.state === 'closed') return; const sc = A.createBufferSource(); sc.buffer = b; sc.loop = true; sc.connect(rod[i].g); sc.start(); rod[i].s = sc; }).catch(() => {}));
    /* v50.6 · el golpe de la barca contra el agua es la grabación del buzón (packs/comun/fx/chapuzon.mp3), con el golpe sintético debajo */
    const MU = {}; (urlChapuzon ? [urlChapuzon] : []).forEach(u => fetch(u).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { MU.chap = b; }).catch(() => {}));
    /* p6 · cañonazo, bala al agua y chapuzón de barca: sintetizados (fuentes/onride-wildwaters/sonido_fx.py), junto a fx-chapuzon.m4a; el silbido de la bala es el whizz grabado del banco (fx-silbido.m4a = sonidos/fx_bullet_whizz.mp3, «whizzby» de freesound_community; Josep 27-12: el sintetizado fx-bala queda retirado); versión propia para no tocar la global */
    ['canon-a', 'canon-b', 'canon-c', 'silbido', 'plof-a', 'plof-b', 'plof-c', 'splash-barca', 'loro-grito-a', 'loro-grito-b', 'loro-grito-c'].forEach(k => { if (urlChapuzon) fetch(urlChapuzon.replace(/fx-chapuzon\.m4a.*$/, 'fx-' + k + '.m4a?v=p6.1')).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { MU[k] = b; }).catch(() => {}); });
    const KR = 3.5, CK = .8, CH = 1, muestra = (b, v, rate) => { if (!b || A.state === 'closed') return; const sc = A.createBufferSource(), g = A.createGain(); sc.buffer = b; sc.playbackRate.value = rate || 1; g.gain.value = v; sc.connect(g); g.connect(sal); sc.start(); };
    /* p6 · un efecto posicional: volumen por distancia, paso bajo que oscurece lo lejano y panorama */
    const dist = (d, k) => 1 / (1 + Math.max(0, d || 0) / k), fx = (n, v, rate, p, d) => { const b = MU[n]; if (!b || A.state === 'closed') return; const sc = A.createBufferSource(), g = A.createGain(), f = A.createBiquadFilter(); sc.buffer = b; sc.playbackRate.value = rate || 1; g.gain.value = v; f.type = 'lowpass'; f.frequency.value = Math.max(2500, 16000 / (1 + (d || 0) / 30)); f.Q.value = .5; sc.connect(f); f.connect(g); pan(g, p); sc.start(); };
    const pan = (g, p) => { if (A.createStereoPanner) { const n = A.createStereoPanner(); n.pan.value = cl(p || 0, -1, 1); g.connect(n); n.connect(sal); } else g.connect(sal); };
    const pon = (c, v, f) => { c.g.gain.setTargetAtTime(v, A.currentTime, .25); if (f) c.fl.frequency.setTargetAtTime(f, A.currentTime, .3); };
    /* v52.8 · la rodadura común sintética (ORMUNDOS.rodadura) se quita de WILD WATERS: el raíl es solo el de VULKAN (amb-tren-a/b) */
    const rodC = null;
    const fon = window.ORMUNDOS && ORMUNDOS.fondo ? ORMUNDOS.fondo(A, sal, 'cueva', { nivel: 1 }) : null;
    return { A, rodC, fon, fin: window.ORMUNDOS && ORMUNDOS.finSonido ? ORMUNDOS.finSonido(A, sal, 1) : null, chapa(v, rate) { muestra(MU.chap, v, rate); }, rodar(v, sp) { v *= KR; const t = A.currentTime; rod[0].g.gain.setTargetAtTime(v * (1.15 - .7 * sp), t, .12); rod[1].g.gain.setTargetAtTime(v * (.15 + sp * sp), t, .12); if (rod[0].s) rod[0].s.playbackRate.setTargetAtTime(.8 + sp * .4, t, .2); if (rod[1].s) rod[1].s.playbackRate.setTargetAtTime(.85 + sp * .35, t, .2); }, agua(v, f) { pon(agua, v, f); }, viento(v, f) { pon(viento, v, f); }, cascada(v, f) { pon(cascada, v, f); pon(trueno, v * 2.6); },
      /* v52.8 · entrada al agua = el chapuzón grabado de VULKAN (packs/onride/wildwaters/musica/fx-chapuzon.m4a); el ruido y el seno sintéticos se quitan (Josep 13-12: «no son válidos»). Más grande = más grave (rate) y más fuerte */
      chof(fz, p) { fz = fz || 1; if (A.state === 'closed') return; const w = Math.max(0, Math.min(1, (fz - .75) / .75));   /* peces y delfines (fz < .75) siguen con el chasquido; el cuerpo grave es de la barca y los grandes */ if (MU.chap) { const sc = A.createBufferSource(), g = A.createGain(); sc.buffer = MU.chap; sc.playbackRate.value = .9 - Math.min(fz, 2.2) * .12; g.gain.value = (MU['splash-barca'] ? .5 - .3 * w : .5) * Math.min(2.2, fz) * CH; sc.connect(g); pan(g, p); sc.start(); }
        if (MU['splash-barca'] && w > 0) fx('splash-barca', .6 * Math.min(2.2, fz) * w * CH, .98 - Math.min(fz, 2.2) * .09, p, 0); },   /* p6 · chapuzón con cuerpo: golpe de casco, ola de proa, gotas y gluglú (el grabado queda de chasquido) */
      /* p6 · el cañonazo del galeón: estampido grave con ataque seco, madera del afuste y eco de bahía. d = distancia (m), k = nº de disparo (alterna tres tomas) */
      canon(p, d, k) { const n = ['canon-a', 'canon-b', 'canon-c'][(k || 0) % 3]; fx(n, 1.25 * dist(d, 150), .96 + Math.random() * .08, p, Math.min(d || 0, 40)); },   /* v53.75 · Josep 17-12 «los cañonazos no suenan»: más volumen, menos caída con la distancia y el paso bajo no oscurece el estampido */
      grito(n, p, d) { fx(n, .8 * dist(d, 45), .94 + Math.random() * .12, p, d); },   /* v53.75 · grito de ave posicional (guacamayos que cruzan) */
      bala(p, d) { fx('silbido', .7 * dist(d, 70), 1, p, Math.min(d || 0, 25)); },   /* el silbido de la bala en vuelo: el whizz grabado del banco (fx-silbido.m4a, 1,85 s) */
      plof(fz, p, d, k) { fz = fz || 1; const n = ['plof-a', 'plof-b', 'plof-c'][(k || 0) % 3]; fx(n, .8 * Math.min(1.5, fz * .6 + .4) * dist(d, 80), 1 - (fz - 1) * .05 + (Math.random() - .5) * .06, p, d); },   /* la bala cae al agua: golpe, «bloop» de cavidad, columna que vuelve a caer, gotas y gluglú */
      /* la gran zambullida al pie de la cascada: dos chapuzones superpuestos, uno grave y otro medio */
      zambo() { muestra(MU.chap, 1.0 * CH, .55); setTimeout(() => muestra(MU.chap, .7 * CH, .75), 90); setTimeout(() => muestra(MU.chap, .4 * CH, .95), 260); },
      /* v50.7 · el trinquete de la subida: la uña cae diente a diente sobre la cremallera. Un «clac» de chapa (ruido de 2-4 kHz, dos tonos metálicos por encima de 400 Hz y un golpe seco
         de 200-300 Hz: nada por debajo de 150 Hz, que el altavoz pequeño no reproduce) y un «tac» flojo detrás. vel acelera el tono y sube el volumen. */
      trinq(vel, vol) { const t = A.currentTime, k = .88 + Math.min(vel, 8) / 8 * .3, v = 0.150 * CK * (vol || 1) * (.7 + Math.min(vel, 8) / 8 * .3);   /* v52.8 · el trinquete de MADMINE (0,150) escalado por CK (ver `CK`) */
        [[0, 1], [.052, .42]].forEach(h => { const t0 = t + h[0], w = h[1] * v, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = blanco; f.type = 'bandpass'; f.frequency.value = (h[0] ? 3100 : 2300) * k; f.Q.value = .8; g.gain.setValueAtTime(1.1 * w, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .055); s.connect(f); f.connect(g); g.connect(sal); s.start(t0, Math.random()); s.stop(t0 + .07);
          [[h[0] ? 1480 : 1090, .3, .06, 'triangle'], [h[0] ? 540 : 410, .5, .09, 'square'], [h[0] ? 270 : 215, .55, .07, 'sine']].forEach(q => { const o = A.createOscillator(), gg = A.createGain(); o.type = q[3]; o.frequency.setValueAtTime(q[0] * k, t0); o.frequency.exponentialRampToValueAtTime(q[0] * k * .8, t0 + q[2]); gg.gain.setValueAtTime(q[1] * w, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + q[2]); o.connect(gg); gg.connect(sal); o.start(t0); o.stop(t0 + q[2] + .02); }); }); },
      /* el enganche: el perro del carro agarra la cadena (golpe metálico más grave y un tintineo de eslabones) */
      engancha() { const t = A.currentTime; this.trinq(2, 1.8); [[0, 310, 0.250 * CK], [.09, 520, 0.200 * CK], [.17, 760, 0.150 * CK]].forEach(q => { const o = A.createOscillator(), g = A.createGain(); o.type = 'square'; o.frequency.setValueAtTime(q[1], t + q[0]); o.frequency.exponentialRampToValueAtTime(q[1] * .7, t + q[0] + .12); g.gain.setValueAtTime(q[2], t + q[0]); g.gain.exponentialRampToValueAtTime(.0001, t + q[0] + .14); o.connect(g); g.connect(sal); o.start(t + q[0]); o.stop(t + q[0] + .16); }); },
      cadena(v) { pon(cadn, v * CK, 2200); },
      clac() { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = 'square'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(60, t + .06); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .08); o.connect(g); g.connect(sal); o.start(t); o.stop(t + .1); },
      rugido(p) { const t = A.currentTime, g = A.createGain(), f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(120, t); f.frequency.linearRampToValueAtTime(420, t + 1.1); f.frequency.linearRampToValueAtTime(90, t + 3.2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .7); g.gain.linearRampToValueAtTime(.3, t + 2); g.gain.exponentialRampToValueAtTime(.0001, t + 3.6);
        [46, 61.3, 92.4].forEach((fr, i) => { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fr, t); o.frequency.linearRampToValueAtTime(fr * 1.5, t + 1); o.frequency.exponentialRampToValueAtTime(fr * .6, t + 3.4); const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = 17 + i * 5; lg.gain.value = 9; l.connect(lg); lg.connect(o.frequency); o.connect(f); o.start(t); l.start(t); o.stop(t + 3.7); l.stop(t + 3.7); });
        const s = A.createBufferSource(); s.buffer = buf; const gs = A.createGain(); gs.gain.value = .5; s.connect(gs); gs.connect(f); s.start(t); s.stop(t + 3.6); f.connect(g); pan(g, p); },
      nota(fr, vol, dur, p, tipo) { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = tipo || 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); pan(g, p); o.start(t); o.stop(t + dur + .05); },
      pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) { console.warn('WILD WATERS · audio', e); } }, para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { A.close(); } catch (e) { console.warn('WILD WATERS · audio', e); } }, 500); } catch (e) { console.warn('WILD WATERS · audio', e); } } }; }

  /* ---------- el viaje ---------- */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', q = '?v=' + VER, tira = [], geos = [], mats = [];
    /* v53.18 · MODO GAFAS (onride-gafas.js: en las gafas o con ?q=gafas): menos alcance de la vegetación, relieve y agua en una sola malla cada uno con detalle por distancia,
       fusión profunda del decorado fijo, partículas a la mitad y sin llamada cuando no hay ninguna viva. Sin gafas, nada cambia. */
    const GAF = !!(op.gafas || (window.ORQ && ORQ.gafas)), QK = (window.ORQ && ORQ.K) || { alcance: 1, particulas: 1 }; let TQ = null; const LQ = (GAF && QK.relieve) || [0, 60, 160];
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const V3 = (x, y, z) => new T.Vector3(x, y, z), o3 = new T.Object3D(), solV = V3(SOL[0], SOL[1], SOL[2]).normalize();
    const W = new T.Group(); W.matrixAutoUpdate = false; W.visible = false; S.add(W);   /* el mundo */
    const C = new T.Group(); C.visible = false; S.add(C);                                /* la barca, Mevi y lo que viaja contigo */
    const R = recorrido(T), CAMPO = campo(R), sK = R.sK, tK = R.tK, DUR = R.dur;
    let FUS = null, fin = false, listo = false, pausa = true, tt = 0, acabado = false, yaw = 0, MV = null, MS = null, VEH = null, CAD = null, GAN = null, dCad = 0, tCad = 0, OX = .27, SN = null, tReloj = 0, ESC = null, cuenta = 4, cuadro = 0;
    const fondoAntes = S.background, nieblaAntes = S.fog; S.background = new T.Color(0x000000);

    /* --- uniformes comunes --- */
    /* v53.4 · física entre elementos (Josep 14-12): el casco empuja hierbas, juncos, helechos, nenúfares y ramas que rozan; casco = [z proa, z popa, media manga] de la barca de serie */
    const FIS = ORMUNDOS.fisica ? ORMUNDOS.fisica.crea(T, { casco: { proa: 1.92, popa: 1.5, semi: .68 }, alcance: 26 }) : null;
    const UG = { uInv: { value: new T.Matrix4() }, uSol: { value: solV }, uT: { value: 0 }, uNb: { value: .0026 }, uAlcF: { value: 200 }, uNbC: { value: V3(.96, 1.16, 1.42) }, uExp: { value: .42 },
      uLz: { value: [0, 1, 2, 3, 4, 5].map(() => new T.Vector4(0, -999, 0, 1)) }, uLc: { value: [0, 1, 2, 3, 4, 5].map(() => V3(0, 0, 0)) }, uFocoP: { value: V3(0, 0, 0) }, uFocoD: { value: V3(0, 0, -1) }, uFocoI: { value: 0 },
      tCielo: { value: null }, uOff: { value: .595 - Math.atan2(solV.x, solV.z) / TAU }, tOla: { value: null } };
    if (FIS) Object.assign(UG, FIS.U);
    const mat = (vs, fs, un, ex) => { const m = new T.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({}, UG, un || {}) }, ex || {})); mats.push(m); return m; };
    /* material de objeto. o: { tex: [t1, t2] | t1, tinte, rep, tri, local, vcol, cueva, adia, dia, emi, brillo, recorte, lados, onda, moj } */
    const objeto = (o) => { o = o || {}; const d = {}, tx = o.tex ? (Array.isArray(o.tex) ? o.tex : [o.tex]) : null; if (!tx) d.SINTEX = 1; if (tx && tx[1]) d.T2 = 1; if (o.tri) d.TRI = 1; if (o.local) d.LOCAL = 1; if (o.vcol) d.VCOL = 1; if (o.cueva) d.CUEVA = 1; if (o.adia) d.ADIA = 1; if (o.recorte) d.RECORTE = 1; if (o.onda) d.ONDA = 1; if (o.anima) d.ANIMA = 1; if (o.oro) d.ORO = 1; if (o.fis && FIS) d.FIS = 1; if (o.lejos) d.LEJOS = 1;
      const rep = o.rep === undefined ? 1 : o.rep;
      const mo = mat(OBJ_V, OBJ_F, { uFisM: { value: V3(o.fis || 0, o.fisK === undefined ? 1 : o.fisK, o.fisH || 1.4) }, t1: { value: tx ? tx[0] : null }, t2: { value: tx && tx[1] ? tx[1] : null }, uTinte: { value: V3().fromArray(o.tinte || (tx ? [1.5, 1.5, 1.5] : [1, 1, 1])) }, uRep: { value: new T.Vector2(rep, rep) }, uEmi: { value: V3().fromArray(o.emi || [0, 0, 0]) }, uBrillo: { value: o.brillo === undefined ? .6 : o.brillo },
        uDia: { value: o.dia === undefined ? (o.cueva ? 0 : 1) : o.dia }, uMoj: { value: o.moj || 0 }, uFac: { value: new T.Vector2().fromArray(o.fac || [0, 30]) }, uOnda: { value: new T.Vector4().fromArray(o.onda || [0, 0, 0, 0]) }, uAn: { value: new T.Vector4().fromArray(o.anima ? o.anima.concat([0]) : [0, 1, 1, 0]) } }, Object.assign({ defines: d, side: o.lados ? T.DoubleSide : T.FrontSide }, o.ex || {})); if (o.fis && FIS && o.fis < 3) mo.userData.fisReg = 'planta'; return mo; };
    const hoja = (tx, o) => { o = o || {}; const d = {}; if (!tx) d.SINTEX = 1; if (o.recorte) d.RECORTE = 1; if (o.decolor) d.DECOLOR = 1;
      const fm = o.fis !== undefined ? o.fis : ((o.alto || 1) <= 3 && o.viento !== 0 ? 1 : 0); if (fm && FIS) d.FIS = 1;   /* v53.4 · la vegetación baja se aparta del casco; copas y palmas piden fis: 3 (hoja colgante) */
      const mh = mat(FOL_V, FOL_F, { uFisM: { value: V3(fm, o.fisK === undefined ? 1 : o.fisK, 0) }, t1: { value: tx || null }, uTinte: { value: V3().fromArray(o.tinte || [1.5, 1.5, 1.5]) }, uViento: { value: o.viento === undefined ? .05 : o.viento }, uAlto: { value: o.alto || 1 } }, { side: T.DoubleSide, defines: d }); if (fm && FIS && fm < 3) mh.userData.fisReg = 'planta'; return mh; };

    /* --- luces para la barca y Mevi (materiales estándar de three.js) --- */
    const hemiC = new T.HemisphereLight(K(0xd6ebff), K(0x4a5a34), .75), solC = new T.DirectionalLight(K(0xfff1d8), 1.0), farolC = new T.PointLight(K(0xffc27a), 0, 6, 1.6), grutaC = new T.PointLight(K(0x38d8e8), 0, 9, 1.4);
    farolC.position.set(.2, .55, -1.3); grutaC.position.set(0, -.2, -3); C.add(hemiC, solC, solC.target, farolC, grutaC);

    /* --- registro de lo que se oculta cuando queda lejos (por celdas de terreno) --- */
    /* v53.19 · PRESUPUESTO DE DIBUJO (Quest 3: 150 llamadas / 500 k triángulos). TOPE_ALC = distancia máxima a la que se pinta cualquier pieza del decorado (antes cada pieza llevaba hasta 330 m y el terreno lejano 858 m):
       con el reloj congelado y la misma cámara, de 330 a 200 m cambian ≤ 0,17 % de los píxeles (≤ 0,09 % en las estaciones) y se ahorran hasta 95 llamadas y 170 k triángulos (cascada, t ≈ 122-126); TOPE_XR = perfil de gafas (150 m; medida en escritorio con ese tope, no probado en gafas).
       Probado y descartado: bajar el LOD del terreno (bloques de 2 y 4 celdas desde 60 / 140 m en vez de 240 / 420) no cambia el dibujo, pero separa la malla hasta 1,6 m de donde se apoyan las plantas (suelo_todo: 30 flotan) y mete terreno en el gálibo; con la condición «bloque plano (≤ 4 cm)» no ahorra nada medible. */
    const TOPE_ALC = 200, TOPE_XR = 110;   /* v53.18 · modo gafas: 110 m (antes 150); el relieve sigue hasta 2,6 × (286 m) en una sola malla */
    const VIS = [], HONDO = 46, ADELANTE = 95, porCerca = (a, b) => a.dq / (a.r * a.r) - b.dq / (b.r * b.r); let GRU = null;   /* { o, x, z, r, cueva } */
    const pon = (o, x, z, r, cueva) => { if (window.ORDEBUG) try { const mm = new Error().stack.match(/escenas\.js[^\n]*?:(\d+):\d+/g); if (mm) o.userData.pon = mm.slice(0, 3).map(q => +/:(\d+):\d+$/.exec(q)[1]).join('/'); } catch (e) { } W.add(o); if (x !== undefined) VIS.push({ o, x, z, r: r || 30, cueva: cueva ? 1 : 0 }); return o; };
    const CELDA = 56; const v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), qq = new T.Quaternion(), eu = new T.Euler(), m4 = new T.Matrix4(), colT = new T.Color();
    /* reparte una lista de [x, y, z, giro, azar] en mallas instanciadas por celda. fn(o) → { e, ey, rx, rz, dy }; color(o) → [r, g, b] */
    function siembraFija(lista, geo, mate, fn, color, cueva, alcance, celda, desde) { const por = new Map(), CE = celda || CELDA; lista.forEach(o => { const k = Math.floor(o[0] / CE) + ',' + Math.floor(o[2] / CE); if (!por.has(k)) por.set(k, []); por.get(k).push(o); });
      por.forEach(ls => { const im = new T.InstancedMesh(geo, mate, ls.length); im.frustumCulled = false; let cx = 0, cz = 0; if (window.ORDEBUG) try { const mm = /escenas\.js[^\n]*?:(\d+):\d+/.exec(new Error().stack); if (mm) im.userData.src = +mm[1]; } catch (e) { }   /* v50.8 · línea de escenas que lo sembró (para suelo_todo.js) */
        ls.forEach((o, i) => { const r = fn ? fn(o) : { e: 1 }; eu.set(r.rx || 0, o[3], r.rz || 0); qq.setFromEuler(eu); m4.compose(v1.set(o[0], o[1] + (r.dy || 0), o[2]), qq, v2.set(r.e, r.ey || r.e, r.ez || r.e)); im.setMatrixAt(i, m4); if (color) { const cc = color(o); im.setColorAt(i, colT.setRGB(cc[0], cc[1], cc[2])); } cx += o[0]; cz += o[2]; });
        cx /= ls.length; cz /= ls.length; let rad = 0; ls.forEach(o => { rad = Math.max(rad, Math.hypot(o[0] - cx, o[2] - cz)); }); im.instanceMatrix.needsUpdate = true; pon(im, cx, cz, rad + 14, cueva); if (alcance) VIS[VIS.length - 1].alc = alcance; if (desde) VIS[VIS.length - 1].min = desde; }); }

    /* v50.9 · siembra dinámica: una sola malla instanciada por pieza y, cada dos fotogramas, solo las instancias que caen entre desde (min) y alcance (alc) de quien mira y delante de él;
       a más de la mitad del alcance no hace falta más y, si se pide fundido (m), las últimas instancias encogen hasta 0 antes de desaparecer (sin saltos). Lo de la gruta (cueva) sigue por celdas. */
    const DIN = []; let DIN_TODO = false;
    function siembra(lista, geo, mate, fn, color, cueva, alcance, celda, desde, fundido) { if (FIS && mate.userData.fisReg && lista.length) FIS.registra(lista, geo, fn, mate.userData.fisReg);   /* v53.4 · contactos (salpicaduras) */
      if (cueva || !lista.length) return siembraFija(lista, geo, mate, fn, color, cueva, alcance, celda, desde);
      const n = lista.length; if (!geo.boundingSphere) geo.computeBoundingSphere(); const rb = geo.boundingSphere.radius + geo.boundingSphere.center.length(), im = new T.InstancedMesh(geo, mate, n), A = new Float32Array(n * 16), Rd = new Float32Array(n), Cc = color ? new Float32Array(n * 3) : null, Dn = new Float32Array(n), Dx = new Float32Array(n), Fu = new Float32Array(n);
      if (window.ORDEBUG) try { const mm = /escenas\.js[^\n]*?:(\d+):\d+/.exec(new Error().stack); if (mm) im.userData.src = +mm[1]; } catch (e) { }
      /* cada instancia puede traer su propio tramo (o.dn = desde, o.dx = hasta, o.fu = fundido) para juntar en una sola malla lo que antes eran varias */
      lista.forEach((o, i) => { const r = fn ? fn(o) : { e: 1 }; if (r.m) r.m.toArray(A, i * 16); else { eu.set(r.rx || 0, o[3], r.rz || 0); qq.setFromEuler(eu); m4.compose(v1.set(o[0], o[1] + (r.dy || 0), o[2]), qq, v2.set(r.e, r.ey || r.e, r.ez || r.e)); m4.toArray(A, i * 16); } Rd[i] = rb * Math.max(r.e, r.ey || r.e, r.ez || r.e);
        Dn[i] = o.dn !== undefined ? o.dn : desde || 0; Dx[i] = o.dx !== undefined ? o.dx : alcance || 330; Fu[i] = o.fu !== undefined ? o.fu : fundido || 0;
        if (color) { const cc = color(o); Cc[i * 3] = cc[0]; Cc[i * 3 + 1] = cc[1]; Cc[i * 3 + 2] = cc[2]; } });
      if (color) im.setColorAt(0, colT.setRGB(1, 1, 1)); im.frustumCulled = false; im.count = 0; im.visible = false; W.add(im);
      DIN.push({ im, A, Rd, Cc, Dn, Dx, Fu, n, ph: DIN.length & 1, ok: false }); }
    /* para las pruebas de suelo: pone todas las instancias, sin recortes */
    function revelaTodo() { DIN_TODO = true; DIN.forEach(d => { d.im.instanceMatrix.array.set(d.A); if (d.Cc) d.im.instanceColor.array.set(d.Cc); d.im.count = d.n; d.im.instanceMatrix.needsUpdate = true; if (d.im.instanceColor) d.im.instanceColor.needsUpdate = true; d.im.instanceMatrix.updateRange.count = -1; if (d.im.instanceColor) d.im.instanceColor.updateRange.count = -1; d.im.visible = true; }); }
    function actualizaDin(px, py, pz, alc, hondo, dentro, cono, fx, fz, tope) { const CT = .4, ka = alc / 330, KAQ = GAF ? QK.alcance : 1; const alcF = UG.uAlcF.value;   /* gafas: toda la siembra (y el tramo de cada modelo: el detallado y el ligero) más cerca */
      for (let q = 0; q < DIN.length; q++) { const d = DIN[q], im = d.im; if (hondo) { im.visible = false; d.ok = false; continue; } if (d.ok && ((cuadro + d.ph) & 1)) continue; d.ok = true;
        const A = d.A, Rd = d.Rd, Dn = d.Dn, Dx = d.Dx, Fu = d.Fu, a = im.instanceMatrix.array, ca = d.Cc ? im.instanceColor.array : null; let j = 0, cerca = 1e9, rmax = 0;
        for (let i = 0, n = d.n; i < n; i++) { const o = i * 16, dx = A[o + 12] - px, dy = A[o + 13] - py, dz = A[o + 14] - pz, dh2 = dx * dx + dz * dz, dd = Math.sqrt(dh2 + dy * dy); let dmax = Dx[i] * ka * KAQ; if (dmax > tope) dmax = tope; if (dentro && dmax > 24) dmax = 24; const dmin = Dn[i] * KAQ; if (dd > dmax || dd < dmin) continue;
          if (cono && dd > 8 && dx * fx + dz * fz + Rd[i] * 1.2 + 2 < Math.sqrt(dh2) * CT) continue; let s = 1; const fl = dmax >= alcF - 6 ? 0 : Math.min(Fu[i] || 14, dmax - dmin); if (fl && dd > dmax - fl) { s = (dmax - dd) / fl; if (s < .03) continue; s = s * s * (3 - 2 * s); }
          const w = j * 16; for (let k = 0; k < 12; k++) a[w + k] = A[o + k] * s; a[w + 12] = A[o + 12]; a[w + 13] = A[o + 13]; a[w + 14] = A[o + 14]; a[w + 15] = 1; if (dd < cerca) cerca = dd; if (Rd[i] > rmax) rmax = Rd[i]; if (ca) { ca[j * 3] = d.Cc[i * 3]; ca[j * 3 + 1] = d.Cc[i * 3 + 1]; ca[j * 3 + 2] = d.Cc[i * 3 + 2]; } j++; }
        if (GAF && j && j <= 2 && cerca > 35 && rmax < 3) j = 0;   /* gafas: una o dos piezas pequeñas lejos no merecen una llamada entera */
        im.count = j; im.visible = j > 0; if (j) { im.instanceMatrix.updateRange.offset = 0; im.instanceMatrix.updateRange.count = j * 16; im.instanceMatrix.needsUpdate = true; if (ca) { im.instanceColor.updateRange.offset = 0; im.instanceColor.updateRange.count = j * 3; im.instanceColor.needsUpdate = true; } } } }

    /* --- luces de la gruta: se pasan al sombreado las seis más cercanas --- */
    const LUCES = [];   /* { p: Vector3, c: [r, g, b], r, pulso, f, k } */
    const luz = (x, y, z, c, r, pulso) => { const l = { p: V3(x, y, z), c, r, pulso: pulso || 0, f: Math.random() * 9, k: 1 }; LUCES.push(l); return l; };

    /* --- partículas --- */
    function particulas(n, aditiva, op) { op = op || {}; if (GAF) n = Math.max(32, Math.ceil(n * QK.particulas)); const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv);
      const aP = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), aD = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); aP.setUsage(T.DynamicDrawUsage); aD.setUsage(T.DynamicDrawUsage); g.setAttribute('aPos', aP); g.setAttribute('aDat', aD); const aV = op.estela ? new T.InstancedBufferAttribute(new Float32Array(n * 3), 3) : null; if (aV) { aV.setUsage(T.DynamicDrawUsage); g.setAttribute('aVel', aV); } g.instanceCount = n; geos.push(g);
      const m = mat(PAR_V, PAR_F, { uDiaP: { value: 1 } }, { transparent: true, depthWrite: false, defines: Object.assign(aditiva ? { ADITIVA: 1 } : {}, op.cerca ? { CERCA: 1 } : {}, op.duro ? { DURO: 1 } : {}, op.estela ? { ESTELA: 1 } : {}), blending: aditiva ? T.AdditiveBlending : T.NormalBlending }), ms = new T.Mesh(g, m); ms.frustumCulled = false; ms.renderOrder = aditiva ? 9 : 8; W.add(ms);
      const L = []; for (let i = 0; i < n; i++) L.push({ v: 0, t: 0, d: 1, p: V3(0, 0, 0), w: V3(0, 0, 0), g: 0, r0: 1, r1: 1, c: [1, 1, 1], a: 1, giro: 0, fr: 0 }); let k = 0;
      return { m, L, mesh: ms,
        /* o: { p, w, d, g (gravedad), r0, r1 (tamaño al nacer y al morir), c, a, fr (freno) } */
        emite(o) { const q = L[k++ % n]; q.v = 1; q.t = 0; q.d = o.d || 1; q.p.copy(o.p); q.w.copy(o.w || v1.set(0, 0, 0)); q.g = o.g === undefined ? 0 : o.g; q.r0 = o.r0 || .2; q.r1 = o.r1 === undefined ? q.r0 : o.r1; q.c = o.c || [1, 1, 1]; q.a = o.a === undefined ? 1 : o.a; q.giro = Math.random() * TAU; q.fr = o.fr || 0; return q; },
        avanza(dt) { const P = aP.array, D = aD.array; let vivos = 0; for (let i = 0; i < n; i++) { const q = L[i], j = i * 4; if (q.v) { q.t += dt; if (q.t >= q.d) q.v = 0; else { q.w.y -= q.g * dt; if (q.fr) q.w.multiplyScalar(Math.max(0, 1 - q.fr * dt)); q.p.addScaledVector(q.w, dt); } }
            if (!q.v) { P[j + 3] = 0; D[j + 3] = 0; continue; } const u = q.t / q.d; vivos++; if (aV) { const j3 = i * 3; aV.array[j3] = q.w.x; aV.array[j3 + 1] = q.w.y; aV.array[j3 + 2] = q.w.z; } P[j] = q.p.x; P[j + 1] = q.p.y; P[j + 2] = q.p.z; P[j + 3] = mz(q.r0, q.r1, u); D[j] = q.c[0]; D[j + 1] = q.c[1]; D[j + 2] = q.c[2]; D[j + 3] = op.cerca ? q.a * Math.min(1, u * 3) * (1 - u * u) : q.a * Math.min(1, u * 8) * (1 - u) * (1 - u); }   /* v53.4 · la bruma entra y sale despacio */
          aP.needsUpdate = true; aD.needsUpdate = true; if (aV) { aV.needsUpdate = true; ms.visible = vivos > 0; } else if (GAF) ms.visible = vivos > 0; },   /* gafas: sin llamada de dibujo si no queda ninguna viva */   /* v53.18 · las gotas del chapuzón no cuestan una llamada el resto del viaje */
        limpia() { L.forEach(q => { q.v = 0; }); } }; }
    const PAR = particulas(1900, false), CHI = particulas(420, true), DRO = particulas(1400, false, { duro: 1 }); const GOR = particulas(720, false, { estela: 1 });   /* v53.19 · pasada 8 · gotas gordas del gran chapuzón, con trazo de movimiento */   /* p7 · DRO: gotas de borde nítido (salpicaduras, columnas, abanicos de proa) */
    const BLANCO = [2.1, 2.2, 2.3];
    /* un chapuzón: columna de gotas y una nube de rocío. p en coordenadas del mundo */
    function salpica(p, fz, n) { fz = fz || 1; n = n || 14; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = Math.random(); v1.set(Math.cos(a) * (1 + r * 2.2) * fz, (3.5 + Math.random() * 4.5) * Math.sqrt(fz), Math.sin(a) * (1 + r * 2.2) * fz);
        PAR.emite({ p: v2.copy(p).setY(p.y + .05), w: v1, d: .8 + Math.random() * .7 * Math.sqrt(fz), g: 9.8, r0: .16 * fz, r1: .5 * fz, c: BLANCO, a: .9 }); }
      for (let i = 0; i < Math.ceil(n / 3); i++) { const a = Math.random() * TAU; v1.set(Math.cos(a) * fz * .8, .5 + Math.random() * fz, Math.sin(a) * fz * .8); PAR.emite({ p: v2.copy(p).setY(p.y + .2), w: v1, d: 1.6 + Math.random() * 1.2, g: .5, r0: .8 * fz, r1: 2.8 * fz, c: BLANCO, a: .35, fr: .8 }); } }

    /* el agua no se ve dentro del casco: una tapa invisible a la altura de la borda que solo escribe profundidad y se pinta antes que el agua.
       Si la barca trae un nodo «tapa_agua» se usa su forma; si no, la de la barca de serie: [z, media manga, altura] */
    function tapaCasco(G) { const mt = new T.MeshBasicMaterial({ colorWrite: false, transparent: true, depthWrite: true, side: T.DoubleSide }); mats.push(mt); let m = G.getObjectByName('tapa_agua');
      if (m && m.isMesh) { m.material = mt; m.visible = true; } else { const F = [[-1.92, .02, -.36], [-1.75, .14, -.38], [-1.55, .3, -.4], [-1.35, .41, -.43], [-1.15, .51, -.46], [-.95, .61, -.48], [-.75, .68, -.5], [.85, .68, -.5], [1.05, .6, -.49], [1.3, .55, -.48], [1.5, .5, -.47]], p = [], ix = [];
        F.forEach((q, i) => { p.push(-q[1], q[2], q[0], q[1], q[2], q[0]); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); geos.push(g); m = new T.Mesh(g, mt); G.add(m); }
      m.frustumCulled = false; m.renderOrder = 1; }
    /* el gran salpicón al pie de la cascada: dos muros de agua que se abren en V, la ola de proa que la barca atraviesa, gotas gruesas que llueven y una nube de rocío */
    /* v53.19 · pasada 8 · el gran salpicón, rehecho: las láminas (alas y corona) las dibuja ZAM; aquí las gotas gordas de borde nítido que salen de sus crestas y llueven sobre la barca
       (antes casi todo salía hacia delante a 0,8 × la velocidad y se veía a 13-40 m, lejos y pequeño), una lluvia que cae delante del visor y la barca atraviesa, y bruma blanda alrededor */
    function splax(pos, fw, sd, vel) { const rn = Math.random, AGUAC = [1.25, 1.75, 1.85], d = (o) => GOR.emite(o), e = (dd, r0, r1, a, g, fr, c) => PAR.emite({ p: v2, w: v1, d: dd, g: g === undefined ? 9.8 : g, r0, r1, c: c || BLANCO, a, fr: fr || 0 });
      for (let i = 0; i < 250; i++) { const lado = i % 2 ? 1 : -1, k = rn(); v2.copy(pos).addScaledVector(fw, 1.6 - rn() * 5.5).addScaledVector(sd, lado * (.8 + rn() * .7)).setY(.25 + rn() * .4); v1.copy(fw).multiplyScalar(vel * (.5 + rn() * .2)).addScaledVector(sd, lado * (2.8 + k * 4.6)); v1.y = 7 + (1 - k) * 6 + rn() * 2; d({ p: v2, w: v1, d: 1.6 + rn() * .9, g: 9.8, r0: .12 + rn() * .12, r1: .2 + rn() * .14, c: i % 4 ? BLANCO : AGUAC, a: .95 }); }   /* la corona de gotas de las alas */
      for (let i = 0; i < 160; i++) { const an = (rn() - .5) * 2.6, r = 1.6 + rn() * 1.2; v2.copy(pos).addScaledVector(fw, 4.6 + Math.cos(an) * r).addScaledVector(sd, Math.sin(an) * r).setY(.3); v1.copy(fw).multiplyScalar(vel * .62 + Math.cos(an) * (2 + rn() * 3)).addScaledVector(sd, Math.sin(an) * (3 + rn() * 3)); v1.y = 9 + rn() * 6 * Math.cos(an * .6); d({ p: v2, w: v1, d: 1.7 + rn() * .9, g: 9.8, r0: .14 + rn() * .14, r1: .24 + rn() * .16, c: i % 3 ? BLANCO : AGUAC, a: .95 }); }   /* la columna de delante */
      for (let i = 0; i < 110; i++) { v2.copy(pos).addScaledVector(fw, 6 + rn() * 9).addScaledVector(sd, (rn() - .5) * 5).setY(3.5 + rn() * 4.5); v1.copy(fw).multiplyScalar(vel * (.2 + rn() * .2)).addScaledVector(sd, (rn() - .5) * 1.5); v1.y = rn() * 2.5; d({ p: v2, w: v1, d: 1.2 + rn() * .7, g: 9.8, r0: .1 + rn() * .1, r1: .16 + rn() * .1, c: AGUAC, a: .9 }); }   /* lluvia que la barca atraviesa */
      /* v53.19 · pasada 9 · CHORROS: 9 cuerdas de agua (14 gotas en fila sobre la misma trayectoria) que salen disparadas por delante y a los lados y se curvan al caer */
      const J3 = V3(0, 0, 0), J4 = V3(0, 0, 0); for (let j = 0; j < 9; j++) { const an = (j / 8 - .5) * 2.7 + (rn() - .5) * .25, vs = 11 + rn() * 5, el = .9 + rn() * .35, r0 = 1.4 + rn() * 1.5; J3.copy(fw).multiplyScalar(Math.cos(an)).addScaledVector(sd, Math.sin(an)); J4.copy(pos).addScaledVector(J3, r0).addScaledVector(fw, 3.2).setY(.2); J3.multiplyScalar(vs * Math.cos(el)).addScaledVector(fw, vel * .45); J3.y = vs * Math.sin(el);
        for (let q = 0; q < 14; q++) { const dt = q * .03; v2.copy(J4).addScaledVector(J3, dt); v2.y -= 4.9 * dt * dt; v1.copy(J3); v1.y -= 9.8 * dt; d({ p: v2, w: v1, d: 1.2 + rn() * .4 - dt, g: 9.8, r0: .17 - q * .006, r1: .24 - q * .007, c: q % 3 ? BLANCO : AGUAC, a: .95 }); } }
      for (let i = 0; i < 26; i++) { const lado = i % 2 ? 1 : -1; v2.copy(pos).addScaledVector(fw, 2 - rn() * 6).addScaledVector(sd, lado * (2 + rn() * 3)).setY(.6 + rn() * 2); v1.copy(fw).multiplyScalar(vel * .45).addScaledVector(sd, lado * (1 + rn() * 2)); v1.y = 2.5 + rn() * 3; e(1.8 + rn() * 1.2, 1.1 + rn(), 3.2 + rn() * 2, .3, .6, .9); }   /* bruma de las alas (v53.19: menos y más fina: el volumen lo dan las láminas y los chorros, no la niebla) */
      for (let i = 0; i < 18; i++) { v2.copy(pos).addScaledVector(fw, 5 + rn() * 8).addScaledVector(sd, (rn() - .5) * 8).setY(1 + rn() * 4); v1.copy(fw).multiplyScalar(vel * .4).addScaledVector(sd, (rn() - .5) * 2); v1.y = 2 + rn() * 3; e(2.2 + rn() * 1.4, 2 + rn() * 1.5, 6 + rn() * 3, .3, .4, .6); }   /* el polvo de agua de la columna */
      for (let i = 0; i < 24; i++) { v2.copy(pos).addScaledVector(fw, rn() * 16).addScaledVector(sd, (rn() - .5) * 10).setY(.5 + rn() * 3); v1.copy(fw).multiplyScalar(vel * .5).addScaledVector(sd, (rn() - .5) * 2); v1.y = 1 + rn() * 2.5; e(2 + rn() * 1.4, 1.5 + rn() * 1.5, 3.5 + rn() * 2, .22, .4, .5); } }
    /* v53.5 · pasada 7 · LA OLA DE PROA del gran chapuzón: durante 1,3 s el casco abre dos muros de agua que suben a los lados de la proa y viajan con la barca (se ven por delante),
       se abren en abanico y rompen en lluvia sobre el visor. u = segundos desde que la proa toca el agua */
    function olaProa(dt, u, pos, fw, sd, vel) { const rn = Math.random, n = Math.round(dt * 240 * Math.max(0, 1 - u / 1.3)), AGUAC = [1.25, 1.75, 1.85];
      for (let i = 0; i < n; i++) { const lado = i % 2 ? 1 : -1, k = rn(), gruesa = i % 3 === 0; v2.copy(pos).addScaledVector(fw, 4.5 + rn() * 5).addScaledVector(sd, lado * (1.2 + rn() * 1.6)).setY(pos.y - AG + .2);
        v1.copy(fw).multiplyScalar(vel * (.9 + .12 * rn())).addScaledVector(sd, lado * (1.8 + k * 5)); v1.y = 7 + (1 - k) * 8 + rn() * 3;
        PAR.emite({ p: v2, w: v1, d: 1.2 + rn() * .8, g: 9.8, r0: gruesa ? 1 : .35 + rn() * .3, r1: gruesa ? 2.2 + rn() * 1 : 1.1 + rn() * .8, c: i % 4 ? BLANCO : AGUAC, a: gruesa ? .38 : .8, fr: .25 }); } }   /* v53.19 · los copos gruesos, menores y más tenues (leían niebla) */   /* v53.19 · menos bruma blanda: el muro de agua lo dibuja ZAM */
    /* v53.19 · pasada 8 · ZAM: las láminas del gran chapuzón (alas a los dos costados y corona-columna delante), en una sola malla que dibuja SPL_V a partir de uU.
       Se coloca cada fotograma en el marco de la barca a la altura de la poza; existe solo de 0 a 2,3 s tras el golpe (fuera de ahí, invisible) */
    const ZAM = (() => { const K = [], idx = []; let nv = 0; const tira_ = (tipo, NS, NH) => { const b = nv; for (let j = 0; j <= NH; j++) for (let i = 0; i <= NS; i++) { K.push(i / NS, j / NH, tipo); nv++; }
        for (let j = 0; j < NH; j++) for (let i = 0; i < NS; i++) { const a = b + j * (NS + 1) + i; idx.push(a, a + 1, a + NS + 1, a + 1, a + NS + 2, a + NS + 1); } };
      tira_(-1, 16, 14); tira_(1, 16, 14); tira_(2, 28, 14); tira_(3, 48, 5);   /* v53.19 · la ola radial */
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 3)); g.setIndex(idx); geos.push(g);
      const m = mat(SPL_V, SPL_F, { uU: { value: 0 }, uFz: { value: 1 } }, { transparent: true, side: T.DoubleSide, depthWrite: false }), ms = new T.Mesh(g, m); ms.frustumCulled = false; ms.renderOrder = 8; ms.matrixAutoUpdate = false; ms.visible = false; W.add(ms); if (window.ORDEBUG) window.ORWILD_ZAM = ms;
      const fh = V3(0, 0, 0), sh = V3(0, 0, 0), zz = V3(0, 0, 0), UPz = V3(0, 1, 0);
      return { ms, pon(u, p, f, v) { const on = u > 0 && u < 3.4; ms.visible = on; if (!on) return; fh.set(f.x, 0, f.z).normalize(); sh.set(-fh.z, 0, fh.x); zz.copy(fh).negate();
          ms.matrix.makeBasis(sh, UPz, zz).setPosition(p.x, 0, p.z); ms.matrixWorldNeedsUpdate = true; m.uniforms.uU.value = u; m.uniforms.uFz.value = cl(v / 22, .6, 1.1); } }; })();
    /* gotas en el visor: resbalan y se secan en unos segundos */
    /* v53.4 · el casco roza una planta de orilla, una roca o un tronco: sale un abanico de gotas por el costado (p = punto del costado, n = hacia fuera) */
    if (FIS) FIS.alTocar = (tipo, x, y, z, nx, nz, f) => { if (est.agua < .5) return; const wy = pos.y - AG, dura = tipo === 'dura', rn = Math.random; if (!dura && y > wy + .7) return;
      const n = dura ? Math.round(9 * f) : Math.round(3 + 3 * f); for (let i = 0; i < n; i++) { const o = .6 + rn() * 1.8; v2.set(x, wy + .05, z); v1.set(nx * o * f + (rn() - .5) * .8, (dura ? 2.4 : 1.4) + rn() * (dura ? 3.4 : 2), nz * o * f + (rn() - .5) * .8); DRO.emite({ p: v2, w: v1, d: .45 + rn() * .45, g: 9.8, r0: dura ? .12 : .08, r1: dura ? .26 : .16, c: BLANCO, a: .9 }); }
      if (dura) { v2.set(x, wy + .2, z); v1.set(nx * .8, .6, nz * .8); PAR.emite({ p: v2, w: v1, d: 1.1, g: .4, r0: .35, r1: 1.1, c: BLANCO, a: .3, fr: .8 }); } };
    const GOT = { a: 0, t: 0, m: null }, BOTE = { t: 9, a: 0 }, FOV = { b: null, o: 0 };   /* el respingo de Mevi en cada chapuzón: unos botes que se apagan */
    if (op.cam) { const mg = new T.ShaderMaterial({ uniforms: { uA: { value: 0 }, uG: { value: 0 }, uR: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 vU;uniform float uA;uniform float uG;uniform float uR;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 capa(vec2 uv,float n,float sl){uv*=n;uv.y+=uG*sl;vec2 id=floor(uv),f=fract(uv);float r1=h(id),r2=h(id+7.3);if(r1>.55)return vec2(0.);vec2 c=vec2(.25+.5*r2,.3+.4*h(id+3.1));float rad=.08+.15*r2;vec2 d=(f-c)*vec2(1.,.78);float l=length(d);
float m=smoothstep(rad,rad*.72,l),hl=smoothstep(rad*.5,0.,length(d-vec2(-.3,.35)*rad)),rim=smoothstep(rad*.5,rad*.95,l)*m;return vec2(m*.16+rim*.34,hl*m);}
/* v53.19 · pasada 8 · CHORREO: tras el gran chapuzón el agua resbala por el visor en regueros que serpentean y se secan */
vec2 regu(vec2 u){float c=floor(u.x*17.),r=h(vec2(c,3.1));if(r>.5||uR<.01)return vec2(0.);float x=fract(u.x*17.)-.5+.18*sin(u.y*7.+r*30.+uG*.8),w=.07+.12*h(vec2(c,9.7)),y=fract(u.y*.55+uG*(.18+.3*r)+r*5.);
float m=smoothstep(w,w*.35,abs(x))*smoothstep(0.,.35,y)*smoothstep(1.,.75,y),hd=smoothstep(w*1.6,0.,length(vec2(x,(y-.97)*3.)));return vec2(m*.22+hd*.3,max(hd,m*.5)*.6);}
void main(){vec2 q=vU*vec2(1.35,1.);vec2 a=capa(q,6.,.22)+capa(q+3.7,11.,.13)+capa(q+9.1,19.,.07)*.7+regu(q)*uR;float b=smoothstep(.0,.12,vU.x)*smoothstep(1.,.88,vU.x)*smoothstep(0.,.12,vU.y)*smoothstep(1.,.88,vU.y);gl_FragColor=vec4(mix(vec3(.62,.8,.9),vec3(1.),a.y),(a.x+a.y*.85)*uA*b);}` });
      const gg = new T.PlaneGeometry(1.7, 1.25); geos.push(gg); mats.push(mg); GOT.m = new T.Mesh(gg, mg); GOT.m.position.set(0, 0, -.42); GOT.m.frustumCulled = false; GOT.m.renderOrder = 30; GOT.m.visible = false; op.cam.add(GOT.m); }
    const moja = (f) => { GOT.a = Math.max(GOT.a, f); GOT.t = 0; };

    /* --- eventos por el reloj del viaje --- */
    const EV = []; let iEv = 0; const al = (t, fn) => { EV.push({ t, fn }); };

    /* --- carga --- */
    const lib = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
    const BV = raiz + 'packs/onride/volcan/';
    let H = null, MX = null, TG = null;   /* alturas y mezcla del relieve */
    const carga = (async () => {
      if (!T.GLTFLoader) await lib('lib/gltf.js'); if (!T.KTX2Loader) await lib('lib/ktx2.js?v=' + VER);
      if (!window.ORWILD_ESCENAS) await lib('borradores/onride-wildwaters-escenas.js' + q);
      /* v53.19 · P10 · modo confort (movimiento reducido): ?confort=1 o prefers-reduced-motion (?confort=0 lo apaga). Luces quietas y con tope, destellos y cabeceo atenuados; el contenido es el mismo */
      window.ORWILD_CONFORT = (() => { const m = /[?&]confort=([01])/.exec(location.search); if (m) return m[1] === '1'; try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
      if (!window.ORWILD_CUEVA) await lib('borradores/onride-wildwaters-cueva.js' + q);   /* v53.0 · la cueva pirata y el kraken */
      const rP = op.R ? null : new T.WebGLRenderer(), KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(op.R || rP);
      const ktx = n => new Promise((ok, ko) => KL.load(BV + 'tex/' + n + '.ktx2' + q, tx => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; tx.encoding = T.LinearEncoding; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.needsUpdate = true; tira.push(tx); ok(tx); }, undefined, ko));
      const par = n => Promise.all([ktx(n + '_1'), ktx(n + '_2')]);
      const glb = u => new Promise((ok, ko) => new T.GLTFLoader().load(BV + u + q, ok, undefined, ko));
      const NOM = ['hojas', 'arena', 'musgo', 'rocaA'], UNO = ['costa_1', 'palma_1', 'bambu_1', 'paja_1', 'madera_1', 'hierro_1', 'roca_1', 'arbol_tronco_1', 'arbol_ramas_1', 'arbol_hojas_1', 'helecho_1', 'calatea_1', 'anturio_1', 'pachira_hojas_1', 'pachira_tronco_1', 'barril1_1', 'caja_1', 'farol_1'];
      /* fauna de modelos libres (CC0, packs/onride/wildwaters/modelos): fotogramas ya horneados, sin esqueleto. Si no llega, el viaje usa los animales de código */
      const fauna = new Promise(ok => new T.GLTFLoader().load(raiz + 'packs/onride/wildwaters/modelos/fauna.glb' + q, ok, undefined, e => { console.warn('WILD WATERS fauna', e); ok(null); }));
      let res; try { res = await Promise.all([glb('isla-atrezo.glb'), glb('atrezo.glb'), fauna].concat(NOM.map(par), UNO.map(ktx))); }
      finally { KL.dispose(); if (rP) { rP.dispose(); if (rP.forceContextLoss) rP.forceContextLoss(); } }
      /* si se salió mientras cargaba, lo que ha llegado después se suelta aquí */
      if (fin) { tira.forEach(t => t.dispose()); tira.length = 0; if (res) { [res[0], res[1], res[2]].forEach(gl => gl && gl.scene.traverse(o => { if (o.isMesh) o.geometry.dispose(); })); } return; }
      const TX = {}; NOM.forEach((n, i) => { TX[n] = res[3 + i]; }); UNO.forEach((n, i) => { TX[n.replace(/_1$/, '')] = res[3 + NOM.length + i]; });
      const piezas = {}; [res[0], res[1], res[2]].forEach(gl => gl && gl.scene.traverse(o => { if (o.isMesh) { piezas[o.name] = o.geometry; geos.push(o.geometry); } }));
      /* el cielo del viaje: mediodía tropical pintado aquí mismo (azul hondo arriba, calima clara en el horizonte, cúmulos y el resplandor del sol) */
      const cielo = lienzo(T, 1024, 384, (x, w, h) => { const im = x.createImageData(w, h), d = im.data, uS = .595, eS = Math.asin(cl(solV.y, -1, 1)) / 1.5708;
        for (let j = 0; j < h; j++) { const el = cl(1 - (j / h) / .909, 0, 1), k1 = ss(0, .22, el), k2 = ss(.15, 1, el), b0 = [mz(206, 120, k1), mz(234, 184, k1), mz(240, 236, k1)], bs = [mz(b0[0], 34, k2), mz(b0[1], 104, k2), mz(b0[2], 204, k2)], yy = 2.6 / (el + .22), hz = ss(.015, .12, el) * (1 - ss(.42, .8, el));
          for (let i = 0; i < w; i++) { const u = i / w, n = fbm(u * 24, yy * 2.2, 811, 5, 24), n2 = fbm(u * 24 + .2, yy * 2.2 - .3, 811, 4, 24)   /* v53.19 · pasada 10 · cúmulos de 15° y no de 45°: antes la textura los estiraba en rayas (auditoría I4) */, den = ss(.5, .68, n) * hz, luzN = cl(.72 + (n - n2) * 3.2 + (n - .5) * .5, .55, 1);
            let du = Math.abs(u - uS); du = Math.min(du, 1 - du); const sol = Math.exp(-((du * 7) ** 2 + ((el - eS) * 3.2) ** 2)), o = (j * w + i) * 4;
            d[o] = cl(mz(bs[0], 252 * luzN, den) + sol * 70, 0, 255); d[o + 1] = cl(mz(bs[1], 252 * luzN, den) + sol * 58, 0, 255); d[o + 2] = cl(mz(bs[2], 254 * mz(luzN, 1, .15), den) + sol * 34, 0, 255); d[o + 3] = 255; } } x.putImageData(im, 0, 0); }); cielo.anisotropy = 1; cielo.wrapS = T.RepeatWrapping; cielo.wrapT = T.ClampToEdgeWrapping; cielo.minFilter = cielo.magFilter = T.LinearFilter; cielo.generateMipmaps = false; cielo.encoding = T.LinearEncoding; tira.push(cielo); UG.tCielo.value = cielo;

      /* --- textura de olas: relieve (xy), y dos ruidos (z, w), sin costura --- */
      { const N = 256, Hh = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) Hh[j * N + i] = fbm(i / N * 6, j / N * 6, 91, 5, 6);
        const tx = lienzo(T, N, N, x => { const im = x.createImageData(N, N), d = im.data; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, dx = (Hh[j * N + (i + 1) % N] - Hh[j * N + (i + N - 1) % N]) * 26, dy = (Hh[((j + 1) % N) * N + i] - Hh[((j + N - 1) % N) * N + i]) * 26, l = Math.hypot(dx, dy, 1);
            d[k] = (-dx / l * .5 + .5) * 255; d[k + 1] = (-dy / l * .5 + .5) * 255; d[k + 2] = fbm(i / N * 9, j / N * 9, 57, 4, 9) * 255; d[k + 3] = fbm(i / N * 5 + 3, j / N * 5, 73, 4, 5) * 255; } x.putImageData(im, 0, 0); }, tira);
        tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.encoding = T.LinearEncoding; tx.premultiplyAlpha = false; tx.anisotropy = 8; UG.tOla.value = tx; }

      /* --- cielo: una cúpula que acompaña al viajero --- */
      const sky = new T.Mesh(new T.SphereGeometry(1500, 40, 20), mat(SKY_V, SKY_F, {}, { side: T.BackSide, depthWrite: false })); sky.frustumCulled = false; sky.renderOrder = -5; W.add(sky); geos.push(sky.geometry);

      /* --- relieve: alturas en una rejilla. Se calcula antes que el decorado (que se apoya en él) y se dibuja después (para llevar la sombra de los árboles) --- */
      const X0 = -196, Z0 = -470, PASO = 2.3, NX = 236, NZ = 316, NV = (NX + 1) * (NZ + 1); H = new Float32Array(NV); MX = new Uint8Array(NV * 4);
      const pegado = i => { const k = R.kDe[i]; return k < 2.6 || (k > 9.4 && k < 14.3) || k > 34.4; };
      const tmp = [0, 0, 0];
      /* el mar: al este (la costa entra hacia el oeste en la bahía) y al sur del cabo */
      const marDe = (x, z, n1) => { if (n1 === undefined) n1 = fbm(x / 90 + 7, z / 90 + 3, 11, 4); return Math.max(ss(0, 34, x + 40 * (n1 - .5) - mz(228, 186, ss(-110, -10, z))) * ss(-178, -150, z), ss(182, 208, z + 34 * (n1 - .5)) * ss(-150, -100, x)); };
      /* la cascada y su cauce: el agua es del ancho del río, y el suelo bajo ella se levanta o se hunde hasta quedar justo debajo, sin vacíos */
      /* v50.8 · canal de vuelta: del final de la gruta al embarcadero el agua sigue (la barca flota, no se desliza por el prado) */
      let zq0 = 0, zq1 = 0; { let l5 = -1; for (let i = 0; i < R.N; i++) if (R.zona[i] === 5) l5 = i; zq0 = l5 + 1; zq1 = zq0; while (zq1 < R.N - 1 && !(Math.abs(R.P[zq1].x) < 7 && R.P[zq1].z < 25.5)) zq1++;   /* v51.2 · el agua llega hasta el andén (antes acababa en z 25,5, antes de la caseta) */ }
      /* v51.5 · «salida»: del final de la tarima (z -9) al inicio de la zona 1 el agua ya corre en un cauce excavado */
      let zs0 = 0; while (zs0 < R.N - 1 && R.P[zs0].z > -9) zs0++; const zs1 = R.zona.indexOf(1);
      /* v53.19 · pasada 10 · LA DÁRSENA DEL EMBARCADERO (auditoría AAA: «la estación no tiene agua; la barca va sobre la hierba en la vuelta»). Como en los log flumes de verdad
         (Splash Mountain, Chiapas): el andén es un muelle sobre un canal lleno, la barca flota entre tablas y los raíles quedan bajo el agua. El canal de vuelta y la dársena
         van a NIV m (los raíles, a 0,2-0,35 m, quedan sumergidos); a la salida del andén el agua cae por un aliviadero con espuma al canal de abajo (nivel 0) */
      const NIV = .5, yVu = i => NIV * ss(zq0 - 6, zq0 + 8, i), ySa = i => NIV * ss(-9.9, -7.9, R.P[i].z);
      let zl1 = zs1; while (R.zona[zl1 + 1] === 1) zl1++;
      let zr0 = -1, zr1 = -1, zc0 = -1, zc1 = -1, zcE = -1; for (let i = 0; i < R.N; i++) { if (R.zona[i] === 2) { zr1 = i; if (zr0 < 0) zr0 = i; } if (R.zona[i] === 3) { if (zc0 < 0) zc0 = i; zc1 = i; } }
      const ycR = i => R.P[i].y - AG / Math.max(.5, Math.hypot(R.F[i].x, R.F[i].z));   /* nivel del agua que cae, en la muestra i del recorrido */
      zcE = zc1; while (zcE < zc1 + 45 && ycR(zcE) > .12) zcE++;
      const anR = i => R.ancho[i] * (1 + .5 * (vn(i * .07, 1.5, 41) - .5)), hwR = i => Math.max(anR(i), 4.6 * ss(zr1 - 30, zr1, i)), hwC = i => 4.6 + 2.2 * ss(zc0 + 10, zcE, i) + 1.1 * (vn(i * .13, 4.3, 43) - .5);
      const alto = (x, z) => { const n1 = fbm(x / 90 + 7, z / 90 + 3, 11, 4), n2 = fbm(x / 26, z / 26, 23, 3), n3 = vn(x / 7, z / 7, 31);
        let h = .9 + 7 * n1 * n1 + 2.0 * (n2 - .3), roca = 0, arena = 0, barro = 0;
        /* la meseta: ladera suave por el oeste y cortada a pico por el sur */
        { const dx = (x - MES.x) / MES.rx, dz = (z - MES.z) / MES.rz, q0 = Math.hypot(dx, dz), qn = q0 + (n2 - .5) * .14, sur = ss(.3, .8, dz / Math.max(q0, .2)), w = mz(.44, .07, sur), m = ss(1 + w, 1 - w * .6, qn); h += (MES.h + 5 * (n1 - .5) - h * .7) * m; roca = Math.max(roca, sur * ss(.04, .4, m) * ss(1, .7, m)); }
        /* sierras de fondo, al norte y al oeste */
        { const lj = Math.max(ss(-400, -470, z), ss(-110, -190, x)); h += lj * (26 + 60 * n1); }
        /* el cabo de la gruta */
        { const qh = Math.hypot((x - CAB.x) / CAB.rx, (z - CAB.z) / CAB.rz) + (n2 - .5) * .22, mh = ss(1.1, .72, qh); h += (CAB.h + 8 * (n1 - .5) + 3 * n2 - h * .5) * mh; roca = Math.max(roca, ss(.1, .5, mh) * ss(1, .75, mh) * .8); }
        /* el mar, al este y al sur */
        const mar = marDe(x, z, n1);
        h = mz(h, -7, mar);
        const f = CAMPO.de(x, z), d = f.d, i = f.i, zn = R.zona[i], y = R.P[i].y;
        if (d < 120) {
          if (i >= zc0 && i <= zcE + (i > zcE - 1 ? Math.round(13 * n3 * ss(.1, 1.2, n2 + n3 - .5)) : 0)) { const Wd = hwC(Math.min(i, zcE)), prof = .25 + 2.25 * (1 - ss(zc0, zc0 + 14, i)), cc = 1 - ss(Wd + 1, Wd + 18, d); h = mz(h, ycR(i) + mz(-prof, 1.5, ss(Wd * .85, Wd + 3, d)), cc); roca = Math.max(roca, cc); }
          else if (zn === 1) { const Wd = (R.kDe[i] > 29.4 ? Math.max(R.ancho[i], 8) : R.ancho[i] * (1 + (1.5 * (n3 - .5) + 1.3 * (n2 - .5)) * ss(zl1 - 44, zl1 - 10, i) * (1 - ss(zl1 - 6, zl1 + 2, i))))   /* v51.5 · el lago del principio acaba con una orilla de entrantes y salientes, no con una línea limpia */ * (i > zcE && i < zcE + 60 ? mz(.45, 1, ss(zcE, zcE + 46, i)) * (1 + .5 * (n2 - .5)) : 1) /* v51.5 · el estanque del pie de la caída se abre en embudo y con orilla irregular (antes empezaba con un corte recto de colina a colina) */, c = 1 - ss(Wd * .7, Wd * 1.1 + 4, d), o = (1 - ss(Wd * 1.1 + 4, Wd * 1.1 + 30, d)) * (1 - c); h = mz(h, Math.min(h, .5 + Math.max(0, d - Wd * 1.1 - 2) * .2 + 2.4 * n2), o); h = mz(h, -3.3 + 1.2 * n2 - (Wd > 20 ? 1.6 : 0), c); barro = Math.max(barro, o); if (Wd > 24) arena = Math.max(arena, ss(Wd * 1.1 + 22, Wd * 1.1 + 6, d)); }
          else if (zn === 2 || (zn === 0 && i >= zr0 - 16 && i < zr0 && R.ancho[i] > .4)) { /* v50.8 · la entrada al río de arriba es una ensenada que se ensancha, no un corte recto */ const Wd = hwR(i), c = 1 - ss(Wd * .8, Wd * 1.25 + 2.5, d), o = (1 - ss(Wd * 1.25 + 2.5, Wd + 34, d)) * (1 - c); h = mz(h, ALTO + 1.4 + Math.max(0, d - Wd - 3) * .16 + 2.6 * n2, o); h = mz(h, ALTO - 2.5 + .9 * n2, c); roca = Math.max(roca, o * .75); }
          else if (zn === 0) { const c = 1 - ss(3.2, 10, d), yR = y - VIA; if (pegado(i)) { h = mz(h, Math.max((R.kDe[i] < 3 || R.kDe[i] > 35) && !(Math.abs(x) < 6.5 && z > -9 && z < 23.5) ? .42 : -99, yR - .5), 1 - ss(4, 24, d)); barro = Math.max(barro, c * .7); } else if (c > 0) h = Math.min(h, Math.max((R.kDe[i] < 3 || R.kDe[i] > 35) && !(Math.abs(x) < 6.5 && z > -9 && z < 23.5) ? .42 : -99, yR - 1.4) + (1 - c) * 30);  if (i >= zq1 || i < zs0) h = Math.min(h, mz(-.75, h, ss(1.5, 2.7, d)));   /* v52.31 · bajo el embarcadero corre el agua (cauce de 3 m de ancho a nivel 0, que se ve por los huecos del foso) */
          if ((i >= zq0 - 16 && i < zq1) || (i >= zs0 && i < zs1)) { const yW = i < zs1 ? ySa(i) : yVu(i), Wc = 2.6,   /* v52.31 · el nivel del agua del canal de salida y de vuelta es siempre 0 (antes seguía la altura de los ojos y quedaba una lengua inclinada sobre el terreno) */ tg = Math.min(mz(yW - .7, yW + .55 + Math.max(0, d - Wc - 1) * .34, ss(Wc * .75, Wc + 1.6, d)), Math.max(h, yW + .55));   /* v53.19 · pasada 10 · cauce EXCAVADO con taludes de barro (antes una cuneta de 0,8 m: la cinta parecía pegada en el prado); solo se baja el terreno, nunca se levanta un dique */ h = mz(h, tg, (1 - ss(12, 26, d)) * (i < zs1 ? ss(zs0 - 1, zs0 + 6, i) : ss(zq0 - 16, zq0 - 9, i)));   /* v53.75 · Josep 17-12 «el agua está flotando en el aire al volver a la vía»: el cauce se excava desde donde empieza la cinta (zq0 − 16), no 14 muestras después */   /* v51.4 · el cauce se excava ya en la boca de salida: antes el relieve quedaba a la altura de los ojos y se veía su cara de abajo (cielo blanco entre la roca y el prado) */ barro = Math.max(barro, (1 - ss(Wc, Wc + 3, d)) * .8); } }   /* v50.8 · junto al embarcadero nunca por debajo de .42: con menos, la rejilla pone una lámina de agua sin orilla junto a la estación */
          else { if (zn === 5 && i > R.g1 - 10) { const yW = y - AG, Wc = 2.6, tg = mz(yW - .6, yW + .8 + Math.max(0, d - Wc) * .06, ss(Wc * .8, Wc + 2, d)); h = mz(h, tg, (1 - ss(12, 26, d)) * ss(R.g1 - 10, R.g1 - 1, i)); }   /* v51.4 · las últimas muestras del túnel ya llevan el cauce excavado: así la orilla de la salida no queda por encima de los ojos */
            const m = ss(1, 12, R.dentro[i]), c = (1 - ss(R.RW[i] * 1.4 + 3, R.RW[i] * 1.4 + 20, d)) * m, obj = Math.max(y, AG) + R.RH[i] * 1.3 + 5; h += Math.max(0, obj - h) * c; roca = Math.max(roca, .5 * (1 - m)); if (zn === 4 && R.dentro[i] < 8) h = Math.min(h, mz(-2.8, h, ss(R.RW[i] * .95, R.RW[i] * 1.25 + 1, d))); } }
        /* v53.4 · LA GRAN CASCADA: un anfiteatro en herradura. Aguas arriba del labio, la meseta y el remanso del río abierto en abanico; aguas abajo, la poza al pie (-3,6 m)
           con paredes de 48 m cortadas a pico; por el centro, la lengua de roca por la que baja la barca (su lomo sigue el perfil de la caída y sus flancos caen a plomo) */
        { const CA = CAIDA, a = CA.aDe(x, z), b = CA.bDe(x, z), ab = Math.abs(b);
          const wF = (1 - ss(84, 98, ab)) * ss(-48, -36, a) * (1 - ss(80, 98, a));
          if (wF > 0) { const bq = CA.BMAX + 6, bn = ab + 10 * (n2 - .5) + 6 * (n1 - .5), aR = (ab <= bq ? CA.lab(ab) : CA.lab(bq) - (ab - bq) * (ab - bq) * .3) - (ab < CA.BMAX + 4 ? 4 : 1.2),   /* las puntas de los brazos se redondean · v53.5 · dentro de la herradura el relieve se retira 4 m tras el labio: la pared que se ve es la malla modelada (más abajo) */ fan = mz(10, CA.BMAX + 2, ss(-34, -4, a)), pozo = -3.6 + .7 * n2, yc = CA.yDe(a), WB = CA.WB + 3.5 * ss(30, CA.A0 + CA.LF, a);
            let hf;
            if (a < aR) { const lecho = ALTO - 1.7 + .4 * n2, meseta = mz(Math.max(h, ALTO + 1.2 + 3.2 * n2 + 1.5 * n1), h, ss(CA.BMAX + 10, CA.BMAX + 36, bn));   /* por fuera de los brazos, la meseta baja como ladera hasta el terreno de siempre */
              const dl = a < -4 ? mz(ab, d, ss(-4, -14, a)) : ab; hf = mz(lecho, meseta, ss(fan, fan + 9, dl));   /* remanso y orillas de la meseta */
              if (ab < CA.WB + 2 && a > -6) hf = Math.min(hf, mz(yc - .3, ALTO + 1.2, ss(CA.WC, CA.WC + 1.6, ab)));
              for (let q = 0; q < CA.ISL.length; q++) { const bi = CA.ISL[q], ai = CA.lab(Math.abs(bi)) - 6, rq = Math.hypot((b - bi) / 3.4, (a - ai) / 4.6) + .25 * (n3 - .5); if (rq < 1) hf = Math.max(hf, ALTO - 1.7 + 3.3 * (1 - rq * rq)); }   /* islotes */
              roca = Math.max(roca, wF * ss(fan + 2, fan + 6, dl) * .6); barro = Math.max(barro, wF * (1 - ss(fan - 2, fan + 2, dl))); }
            else { const fan0 = CA.BMAX + 2, arriba = ab < fan0 ? ALTO - .4 : mz(ALTO - .4, Math.max(h, ALTO + 1.2 + 3.2 * n2), ss(fan0, fan0 + 6, ab)), pared = Math.max(pozo, arriba - (a - aR) / (ab < CA.BMAX + 2 ? .03 : .17 + .06 * Math.max(0, bn - CA.BMAX - 2)));   /* la pared cae a plomo detrás de la pared modelada (v53.5; antes a 80°, de rejilla gruesa: los «planos grises lisos»); por fuera de las cortinas se tumba en canchal hacia los flancos */
              const lengua = ab < WB + 3 && a < CA.A0 + CA.LF + 6 ? mz(mz(yc - .3, yc + 1.1 + (1.3 * n3 + .9 * n2 - .8) * ss(CA.WC + .8, CA.WC + 2.4, ab), ss(CA.WC, CA.WC + 1.4, ab)), pozo, ss(WB - .4, WB + 2.6, ab)) : pozo;   /* v53.5 · el lomo de la lengua, a los lados del paso, con bloques y resaltes (antes una repisa lisa) */
              hf = mz(Math.max(pared, lengua), h, ss(bq + 2, bq + 30, bn));   /* fuera de la herradura (más allá de los brazos) no hay poza: el terreno de siempre */ roca = Math.max(roca, wF * (ab < WB + 3 ? 1 : .3)); }
            h = mz(h, hf, wF); } }
        /* v52.31 · la dársena del pantalán: una cala a la izquierda del canal de salida (centro -9,4 · -12), unida a él por un estrecho, con orilla blanda; el pantalán y sus dos botes flotan por fin sobre agua */
        { const dx = (x + 9.4) / 6.3, dz = (z + 12) / 7, q = Math.hypot(dx, dz) + (n2 - .5) * .2; if (q < 1.9) { const cc = 1 - ss(.74, 1.08, q), o = (1 - ss(1.08, 1.9, q)) * (1 - cc); h = mz(h, Math.min(h, .45 + Math.max(0, q - 1.08) * .5 + .5 * n2), o); h = mz(h, -.85 + .35 * n2, cc); barro = Math.max(barro, o); } }
        if (mar > .02 && h < 2.2) arena = Math.max(arena, ss(-5, -2, h) * ss(2.2, 1, h) + ss(.05, .5, mar) * ss(2.2, 1, h));
        if (h < .35) barro = Math.max(barro, .6 * (1 - arena));
        tmp[0] = arena; tmp[1] = roca; tmp[2] = barro; return h; };
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i; H[k] = alto(X0 + i * PASO, Z0 + j * PASO); MX[k * 4] = tmp[0] * 255; MX[k * 4 + 1] = tmp[1] * 255; MX[k * 4 + 2] = tmp[2] * 255; MX[k * 4 + 3] = 255; }
      const suelo = (x, z) => { const fx = cl((x - X0) / PASO, 0, NX - .001), fz = cl((z - Z0) / PASO, 0, NZ - .001), ix = Math.floor(fx), iz = Math.floor(fz), ux = fx - ix, uz = fz - iz, k = iz * (NX + 1) + ix; return mz(mz(H[k], H[k + 1], ux), mz(H[k + NX + 1], H[k + NX + 2], ux), uz); };
      /* sombra pintada en el suelo: lo que haya debajo de un árbol o de un tejado recibe menos sol */
      const sombra = (x, z, r, fz) => { const i0 = Math.max(0, Math.floor((x - r - X0) / PASO)), i1 = Math.min(NX, Math.ceil((x + r - X0) / PASO)), j0 = Math.max(0, Math.floor((z - r - Z0) / PASO)), j1 = Math.min(NZ, Math.ceil((z + r - Z0) / PASO));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(X0 + i * PASO - x, Z0 + j * PASO - z); if (d < r) { const k = (j * (NX + 1) + i) * 4 + 3, s = 1 - (fz || .7) * ss(r, r * .35, d); MX[k] = Math.min(MX[k], s * 255); } } };
      TG = { X0, Z0, PASO, NX, NZ };

      /* --- la gruta: un tubo de roca alrededor del recorrido, con el suelo hundido bajo el agua --- */
      const tRoca = TX.rocaA, mGruta = objeto({ tex: tRoca, tri: 1, cueva: 1, adia: 1, rep: .16, tinte: [1.5, 1.5, 1.55], lados: 1, brillo: 1.4 });
      { const NA = 40, pos = [], dia = [], idx = []; let nr = 0; const sdv = V3(0, 0, 0);
        for (let i = R.g0 - 3; i <= R.g1 + 3; i++) { const ii = cl(i, R.g0, R.g1), p = R.P[i], f = R.F[i], s = i * R.ds, rw = R.RW[ii], rh = R.RH[ii], gz = R.zona[ii] === 4, cy = gz ? 1.3 : p.y + .4; sdv.set(-f.z, 0, f.x).normalize();
          for (let a = 0; a <= NA; a++) { const an = a / NA * TAU, ca = Math.cos(an), sa = Math.sin(an), k = 1 + .5 * (fbm(ca * 1.9 + s * .07 + 20, sa * 1.9 + s * .045, 301, 3) - .5) + .16 * (vn(ca * 6 + s * .3, sa * 6 + s * .21, 307) - .5);
              /* v51.4 · el tubo nunca es menor que el hueco que se recorta en el relieve (mismas fórmulas que «hueco» más abajo): entre ambos quedaban cortes con el cielo detrás (polígonos blancos en la salida y en la sala del tesoro) */ const bo = R.zona[ii] === 5 || R.dentro[ii] < 16, kx = Math.max(rw * k, (rw * (bo ? 1.3 : .93) + (bo ? 1.4 : 0)) * 1.03), ky = Math.max(rh * k, rh * (bo ? 1.3 : 1) * 1.03);
              let x = p.x + sdv.x * ca * kx, z = p.z + sdv.z * ca * kx, y = cy + sa * ky * (sa > 0 ? 1 : .8); if (gz && y < -2.4) y = -2.4 - .4 * vn(x * .4, z * .4, 311); if (!gz && y < p.y - VIA - .45) y = p.y - VIA - .45 - .2 * vn(x * .5, z * .5, 313);
              /* v53.2 · salida de la cueva: el suelo de roca de la boca (una lámina plana negra a la altura del raíl, con bordes rectos) se hunde bajo el agua y el suelo de la boca (que baja el relieve) */ if (!gz && sa < .15 && i > R.g1 - 16) y = mz(y, Math.min(y, -1.2), ss(R.g1 - 10, R.g1 - 2, i));
              pos.push(x, y, z); dia.push(Math.exp(-Math.max(0, R.dentro[ii]) / 11) * (i < R.g0 || i > R.g1 ? 1 : 1)); }
          if (nr) { const a0 = (nr - 1) * (NA + 1), b0 = nr * (NA + 1); for (let a = 0; a < NA; a++) idx.push(a0 + a, a0 + a + 1, b0 + a, a0 + a + 1, b0 + a + 1, b0 + a); } nr++; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aDia', new T.Float32BufferAttribute(dia, 1)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
        /* las normales miran hacia dentro */ const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); geos.push(g); const m = new T.Mesh(g, mGruta); m.frustumCulled = false; W.add(m); GRU = m; }

      /* --- agua --- */
      const mAgua = mat(AGUA_V, AGUA_F, {}, { transparent: true }), mRio = mat(AGUA_V, AGUA_F, {}, { transparent: true, defines: { RIO: 1 } }), mAguaG = mat(AGUA_V, AGUA_F, {}, { transparent: true, defines: { CUEVA: 1 } }), mCanR = mat(AGUA_V, AGUA_F, {}, { transparent: true, defines: { RIO: 1, CANAL: 1 } }), mCanA = mat(AGUA_V, AGUA_F, {}, { transparent: true, defines: { CANAL: 1 } });
      /* cinta de agua a lo largo de un tramo: fn(i) → { w (media anchura), y, esp (espuma) } */
      const cinta = (i0, i1, NL, fn, mate, orden, orilla) => { const pos = [], uv = [], ag = [], idx = [], sdv = V3(0, 0, 0); let nr = 0;
        /* v50.8 · orilla: la lámina acaba donde el relieve real sube hasta su nivel (por cada lado), así no hay bordes rectos ni agua sobre la hierba */
        const ext = (p, o, sg) => { let e = 0; for (let l = .4; l <= o.w; l += .4) { if (suelo(p.x + sdv.x * sg * l, p.z + sdv.z * sg * l) >= o.y - .04) return Math.max(.05, l - .2); e = l; } return Math.max(.05, o.w); };
        for (let i = i0; i <= i1; i++) { const p = R.P[i], f = R.F[i], o = fn(i); sdv.set(-f.z, 0, f.x).normalize(); const el = orilla ? ext(p, o, -1) : o.w, er = orilla ? ext(p, o, 1) : o.w; for (let a = 0; a <= NL; a++) { const u = a / NL * 2 - 1, lat = u < 0 ? u * el : u * er, x = p.x + sdv.x * lat, z = p.z + sdv.z * lat; pos.push(x, o.y, z); uv.push(lat, i * R.ds); ag.push(o.prof === undefined ? 3.2 * (1 - u * u) + .15 : o.prof, o.tinte || 0, o.esp || 0); }
          if (nr) { const a0 = (nr - 1) * (NL + 1), b0 = nr * (NL + 1); for (let a = 0; a < NL; a++) idx.push(a0 + a, a0 + a + 1, b0 + a, a0 + a + 1, b0 + a + 1, b0 + a); } nr++; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aAgua', new T.Float32BufferAttribute(ag, 3)); g.setIndex(idx); geos.push(g); const m = new T.Mesh(g, mate); m.frustumCulled = false; m.renderOrder = orden || 2; W.add(m); return m; };
      let r0 = -1, r1 = -1, c0 = -1, c1 = -1; for (let i = 0; i < R.N; i++) { if (R.zona[i] === 2) { if (r0 < 0) r0 = i; r1 = i; } if (R.zona[i] === 3) { if (c0 < 0) c0 = i; c1 = i; } }
      const AGUAS = { rio: cinta(r0 - 10, c0 + 2, 8, i => ({ w: (i < r0 ? Math.max(.05, hwR(i)) : (hwR(i) || 7)) * 1.35, y: i > r0 + 4 && i < R.N ? Math.min(ALTO, R.P[i].y - AG / Math.max(.5, Math.hypot(R.F[i].x, R.F[i].z))) : ALTO, tinte: .72, esp: .18 + .42 * ss(r1 - 26, r1 + 3, i) }), mRio, 2, true),
        vuelta: cinta(zq0 - 16, R.N - 1, 8, i => ({ w: (2.3 + 1.1 * ss(zq0 + 1, zq0 + 9, i)) * ss(zq0 - 16, zq0 - 9, i) * (1 - .3 * ss(zq1 - 4, zq1, i)), y: yVu(i), tinte: .72, esp: .55 * Math.exp(-(((i - zq0 - 1) / 5) ** 2)) }), mCanR, 2, true),   /* v53.19 · fondo que sube hacia las orillas (espuma y bajío en el borde, no un plano de un color) */
        cala: (() => { const cx = -9.4, cz = -12, NA = 40, NR = 5, pos = [], uv = [], ag = [], idx = [], rad = []; for (let a = 0; a < NA; a++) { const an = a / NA * TAU, ux = Math.cos(an), uz = Math.sin(an); let e = 0; for (let l = .3; l < 12; l += .3) { if (suelo(cx + ux * l, cz + uz * l * 1.1) >= -.04) break; e = l; } rad.push(Math.max(.4, e - .1)); }
          pos.push(cx, 0, cz); uv.push(cx, cz); ag.push(2.4, .72, 0); for (let k = 1; k <= NR; k++) for (let a = 0; a < NA; a++) { const an = a / NA * TAU, l = rad[a] * k / NR; pos.push(cx + Math.cos(an) * l, 0, cz + Math.sin(an) * l * 1.1); uv.push(pos[pos.length - 3], pos[pos.length - 1]); ag.push(k === NR ? .15 : 2.4, .72, 0); }
          for (let a = 0; a < NA; a++) { const b = (a + 1) % NA; idx.push(0, 1 + b, 1 + a); for (let k = 1; k < NR; k++) { const a0 = 1 + (k - 1) * NA + a, b0 = 1 + (k - 1) * NA + b, a1 = 1 + k * NA + a, b1 = 1 + k * NA + b; idx.push(a0, b0, a1, b0, b1, a1); } }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aAgua', new T.Float32BufferAttribute(ag, 3)); g.setIndex(idx); geos.push(g); const m = new T.Mesh(g, mAgua); m.frustumCulled = false; m.renderOrder = 2; W.add(m); return m; })(),
        salida: cinta(0, zs0 + 34, 8, i => ({ w: mz(2.4, mz(3.4, 4.6, ss(zs0 + 16, zs0 + 32, i)), ss(zs0 - 2, zs0 + 8, i)), y: ySa(i), tinte: .72, esp: .95 * Math.exp(-(((R.P[i].z + 9.3) / 1.6) ** 2)) }), mCanA, 2, true),   /* v53.19 · la dársena a NIV, el aliviadero con espuma y orillas con bajío */
        gruta: cinta(R.g0 - 6, R.g1 - 2, 6, i => { const ii = cl(i, R.g0, R.g1); return { w: R.RW[ii] * 1.25 * (1 - .6 * ss(R.g1 - 16, R.g1 - 3, i)), y: i < R.g0 ? .02 : 0, prof: 4, tinte: 1 - ss(0, 24, i - R.g0) }; }, mAguaG) };   /* v53.2 · la lámina de la gruta se estrecha hasta el ancho del cauce de fuera (antes acababa en un corte recto de 11 m) */
      /* la cascada: una lámina ancha sobre la roca por la que baja la barca */
      const mCas = mat(CAS_V, CAS_F, { uVel: { value: 1 }, uDia: { value: 1 }, uTono: { value: V3(.10, .50, .52) } }, { transparent: true, side: T.DoubleSide, depthWrite: false });
      { const pos = [], uv = [], aF = [], idx = [], sdv = V3(0, 0, 0); let nr = 0; const NL = 12, i0 = c0 - 6;
        for (let i = i0; i <= zcE; i++) { const p = R.P[i], f = R.F[i], w = CAIDA.WC + .5 /* v53.4 · la lámina de la barca es la lengua de la herradura: 12 m de ancho de arriba abajo */, yc = ycR(i), fin = ss(i0, c0 + 4, i), toe = ss(zcE - 7, zcE, i); sdv.set(-f.z, 0, f.x).normalize();
                    /* v50.9 · la lámina llega hasta la orilla de roca de cada lado (antes colgaba 1-2 m sobre la ladera, con aristas rectas) */
          const banco = sg => { for (let l = .7; l <= w; l += .35) { if (suelo(p.x + sdv.x * sg * l, p.z + sdv.z * sg * l) >= yc + .02) return Math.max(1.4, l - .15); } return w; }, eL = banco(-1), eR = banco(1);
                    for (let a = 0; a <= NL; a++) { const u = a / NL * 2 - 1, wl = u < 0 ? eL : eR, x = p.x + sdv.x * u * wl, z = p.z + sdv.z * u * wl, hs = suelo(x, z) + .25; pos.push(x, i < c0 + 14 ? yc + (Math.min(yc, hs) - yc) * ss(.5, 1, Math.abs(u)) : Math.min(yc, hs), z); uv.push(a / NL, i * R.ds); aF.push(fin, toe); }
          if (nr) { const a0 = (nr - 1) * (NL + 1), b0 = nr * (NL + 1); for (let a = 0; a < NL; a++) idx.push(a0 + a, b0 + a, a0 + a + 1, a0 + a + 1, b0 + a, b0 + a + 1); } nr++; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aF', new T.Float32BufferAttribute(aF, 2)); g.setIndex(idx); geos.push(g); const m = new T.Mesh(g, mCas); m.frustumCulled = false; m.renderOrder = 4; W.add(m); AGUAS.cascada = m; AGUAS.c0 = c0; AGUAS.c1 = c1; AGUAS.r0 = r0; AGUAS.r1 = r1; }
      const pCae = R.P[c1 + 2];   /* donde rompe la cascada */
      /* --- v53.4 · LA HERRADURA: remanso en abanico, labio de roca y cortina de tres capas a los dos lados de la lengua por la que baja la barca --- */
      { const CA = R.CA, wP = (a, b, y, o) => (o || V3(0, 0, 0)).set(CA.o.x + CA.f.x * a + CA.s.x * b, y, CA.o.z + CA.f.z * a + CA.s.z * b);
        /* el remanso: una lámina de río en abanico, del cauce (10 m) a la herradura entera (96 m); el agua corre hacia el labio */
        { const pos = [], uv = [], ag = [], idx = [], NB = 96, NA = 18, v = V3(0, 0, 0); let nr = 0;
          for (let j = 0; j <= NB; j++) { const b = (j / NB * 2 - 1) * (CA.BMAX + 3), ab = Math.abs(b), aF = ab < CA.WC + 1.5 ? -3 : CA.lab(ab) + CA.LD * .9, a0 = -36;
            for (let i = 0; i <= NA; i++) { const a = mz(a0, aF, i / NA); wP(a, b, ALTO - .05, v); pos.push(v.x, v.y, v.z); uv.push(b, a + 400); ag.push(2.6, .72, .04 + .2 * ss(aF - 12, aF, a)); }
            if (j) { const a0_ = (j - 1) * (NA + 1), b0 = j * (NA + 1); for (let i = 0; i < NA; i++) idx.push(a0_ + i, b0 + i, a0_ + i + 1, a0_ + i + 1, b0 + i, b0 + i + 1); } }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aAgua', new T.Float32BufferAttribute(ag, 3)); g.setIndex(idx); geos.push(g);
          const m = new T.Mesh(g, mRio); m.frustumCulled = false; m.renderOrder = 2; W.add(m); AGUAS.remanso = m; }
        /* v53.20 · pasada 11 · la CORTINA de mallas (lámina, piel y velo que caían en parábola desde el labio, con el dibujo en el sombreador) se sustituye por LAS HEBRAS:
           los jueces la leían como «paredes de hielo / paneles blancos lisos» desde la barca. La lámina de fondo es ahora el tipo 3 de las hebras: cintas anchas y traslúcidas */
        /* v53.20 · pasada 11 · LAS HEBRAS (ver HEB_V): se reparten por el labio cada 0,42 m de canto, 3 haces por punto con su fase, velocidad de salida (±25 %: unos vuelan
           por delante de otros, la caída tiene grosor) y ancho; gotas con estela por todo el labio y copos de espuma sobre todo junto a las rocas que lo rompen. 1 llamada */
        /* v53.21 · pasada 12 · salida casi vertical (u0 ≈ 0,7-1,8 m/s, antes 1,9-3,1: el abanico de «plumas»), gravedad aparente propia (0,8-1), columnas de 1,6 m hacia las que
           convergen al caer (aD.xy) y gotas que se desprenden (aD.w) */
        { const aA = [], aB = [], aC = [], aD = [], rh = semilla(53201), g9 = 9.81, b0 = CA.WB + 1.2, b1 = CA.BMAX + .6, yF = .25, COL = 1.6;
          const pon = (ab, sg, k, ex) => { const b = sg * ab, dA = CA.dlab(b), nl = Math.hypot(1, dA), na = 1 / nl, nb = -dA / nl, lat = nb * nb, uK = 1 - .6 * lat, dr = .9 * lat, dd = CA.LD + .15 + .45 * rh();
            const p = wP(CA.lab(ab) + na * dd, b + nb * dd, ALTO + .05 + .12 * rh()), u0 = 1.25 * uK * (.55 + .9 * rh()) * (k === 2 ? .8 : 1), va = na * u0 + dr, vb = nb * u0, vx = CA.f.x * va + CA.s.x * vb, vz = CA.f.z * va + CA.s.z * vb;
            const gk = k === 2 ? .72 : .8 + .2 * rh(), tF = Math.sqrt(2 * (ALTO - yF) / (g9 * gk)) * (k === 2 ? .6 + .25 * rh() : 1), len = k === 0 ? .3 + .6 * rh() : k === 1 ? .1 + .1 * rh() : .5 + .4 * rh(), w = k === 0 ? (.18 + .85 * rh() * rh()) * (ex || 1) : k === 1 ? .08 + .12 * rh() : k === 2 ? .5 + .5 * rh() : 2.6 + 1.2 * rh();
            const cb = (Math.round(ab / COL + .37 * sg) - .37 * sg) * COL, db = k === 3 ? 0 : sg * (cb - ab) * (.35 + .3 * rh()), cvx = (CA.f.x * dA + CA.s.x) * db, cvz = (CA.f.z * dA + CA.s.z) * db;
            aA.push(p.x, p.y, p.z, rh()); aB.push(vx, vz, (k === 1 ? 1.05 : .8) + .4 * rh(), w); aC.push(len, k, rh(), tF); aD.push(cvx, cvz, gk, k === 1 && rh() < .5 ? .15 + .35 * rh() : 0); };
          [-1, 1].forEach(sg => { let ab = b0, sh = 0; while (ab < b1) { const isl = CA.ISL.some(q => Math.sign(q) === sg && Math.abs(Math.abs(q) - ab) < 1.6), ro = CA.ROC.reduce((m, q) => Math.sign(q[0]) === sg ? Math.min(m, Math.abs(Math.abs(q[0]) - ab) / q[1]) : m, 9);
              if (!isl && (sh += .42) > 1.25) { sh = 0; pon(ab, sg, 3); }
              if (!isl) { if (ro > .7) { for (let n = 0; n < 3; n++) pon(ab + (rh() - .5) * .4, sg, 0, ro < 1.3 ? 1.5 : 1); if (rh() < .75) pon(ab, sg, 1); if (rh() < .07) pon(ab, sg, 2); } else { pon(ab, sg, 2); pon(ab, sg, 2); pon(ab, sg, 1); } }   /* junto a la roca del labio el agua se rompe en espuma */
              ab += (ab < CA.PI + 6 ? .32 : .42) / Math.hypot(1, CA.dlab(ab)); } });   /* más tupido en los dos muros de la garganta, los que pasan junto a la barca */
          const n = aA.length / 4, NS = 4, bp = [], bi = [];   /* v53.21 · 4 tramos por cinta (antes 5): paga los bloques de los flancos */
          for (let j = 0; j <= NS; j++) { bp.push(-1, j / NS, 0, 1, j / NS, 0); if (j) { const q = (j - 1) * 2; bi.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
          const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); g.setIndex(bi); g.setAttribute('aA', new T.InstancedBufferAttribute(new Float32Array(aA), 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(aB), 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(new Float32Array(aC), 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(new Float32Array(aD), 4)); g.instanceCount = n; geos.push(g);
          const m = new T.Mesh(g, mat(HEB_V, HEB_F, { uDia: { value: 1 } }, { transparent: true, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 6; W.add(m); AGUAS.hebras = m; }
        /* v53.5 · pasada 7 · LA PARED MODELADA: un solo paño de roca que sigue la herradura y los espolones, del remanso (tapa bajo el agua) al fondo de la poza, con estratos
           (bancos de 3-6 m que vuelan y se retranquean), repisas con musgo, grietas verticales, el pie socavado por el agua y la roca mojada y oscura tras la cortina.
           Color por vértice sobre la roca de la meseta en triplanar. Sustituye al reborde del labio y tapa la rejilla del relieve (que ahora se retira 4 m). 1 llamada */
        { const pos = [], col = [], idx = [], v = V3(0, 0, 0), b0 = CA.WB - .6, b1 = CA.BMAX + 5, LD = CA.LD, h1 = (a, b) => h2(Math.floor(a), Math.floor(b), 6203);
          const TAPA = [[-5.5, -.5], [-3.6, -.36], [-1.4, -.3], [LD - .7, -.27], [LD - .05, -.42], [LD + .18, -.95], [LD + .1, -1.9]];
          const NY = 44, Y0 = ALTO - 2.6, Y1 = -5, roc = [[.98, .82, .62], [.8, .66, .52], [1.02, .86, .64], [.74, .6, .48]], musgo = [.30, .46, .14], liquen = [.2, .3, .16];   /* v53.18 · pasada 8 · arenisca tostada (antes grises fríos que, mojados, leían negros) */
          [-1, 1].forEach(sg => { const base = pos.length / 3, BS = [b0]; while (BS[BS.length - 1] < b1) { const q = BS[BS.length - 1]; BS.push(Math.min(b1, q + .95 / Math.hypot(1, CA.dlab(q)))); }
            let arc = 0; const NP = TAPA.length + NY + 1;
            BS.forEach((ab, c2) => { if (c2) arc += Math.hypot(ab - BS[c2 - 1], CA.lab(ab) - CA.lab(BS[c2 - 1])); const b = ab * sg, dA = CA.dlab(b), nl = Math.hypot(1, dA), na = 1 / nl, nb = -dA / nl, aL = CA.lab(ab), ru = .35 * (vn(arc * .45, sg * 3, 611) - .5);
              const esp = CA.esp(ab), cuel = (1 - .45 * esp), grieta = h1(arc / 2.6, sg) < .16 ? .55 + .4 * h1(arc, 9) : 0, inc = 1.6 * Math.sin(arc * .021 + sg) + .9 * Math.sin(arc * .067);   /* los estratos buzan un poco (no son anillos perfectos) */
              const pon = (dd, y, c) => { wP(aL + na * dd, b + nb * dd, y, v); pos.push(v.x, v.y, v.z); col.push(c[0], c[1], c[2]); };
              TAPA.forEach((q, n) => pon(q[0] + ru * (n > 3 ? 1 : 0), ALTO + q[1] + (n > 3 ? ru * .3 : 0), n > 3 ? [.42, .4, .36] : roc[1]));
              for (let r = 0; r <= NY; r++) { const y = mz(Y0, Y1, r / NY), hd = ALTO - y, yy = y + inc, est = Math.floor(yy / 4.4), f = yy / 4.4 - est, hs = h1(est, 77 + sg), vuela = .55 + .9 * hs;
                const saw = f > .78 ? (f - .78) / .22 : 1 - f / .78 * .85;   /* cada banco: la repisa arriba (vuela), la cara se retranquea hacia abajo */
                let dd = LD - .95 + (saw - .55) * vuela * .8 - cuel * 3.4 * Math.pow(hd / ALTO, 1.6) - grieta * (.5 + .3 * saw) + .45 * (vn(arc * .35, y * .3, 619) - .5) + .25 * (vn(arc * 1.3, y * 1.1, 623) - .5);
                if (r === NY) dd -= .6; dd = Math.max(-1.6, dd);
                const tono = roc[(est % 4 + 4) % 4], k = .78 + .3 * hs + .12 * (vn(arc * .2, y * .5, 631) - .5), mus = (f > .8 ? .75 : f > .7 ? .3 : 0) * ss(ALTO - 4, ALTO - 12, y) * (.5 + .5 * vn(arc * .3, est, 641)), baja = ss(14, 2, y), moj = .9 - .22 * baja + .08 * ss(ALTO - 10, ALTO - 2, y);   /* v53.19 · pasada 9 · más clara y solo mojada (oscura) abajo, donde lame el agua */
                let c = [tono[0] * k, tono[1] * k, tono[2] * k]; c = c.map((x, j) => mz(x, musgo[j] * (1 + hs * .4), mus)); c = c.map((x, j) => mz(x, liquen[j], baja * .55)); if (grieta) c = c.map(x => x * (1 - .55 * grieta * (f < .8 ? 1 : .4)));
                pon(dd, y, c.map(x => x * moj)); } });
            for (let c2 = 0; c2 < BS.length - 1; c2++) for (let q = 0; q < NP - 1; q++) { const a_ = base + c2 * NP + q, b_ = a_ + 1, c_ = a_ + NP, d_ = c_ + 1; if (sg > 0) idx.push(a_, b_, c_, b_, d_, c_); else idx.push(a_, c_, b_, b_, c_, d_); } });
          /* v53.20 · pasada 11 · LA SIERRA DEL FONDO (jueces: «el agua cae del borde del mundo: horizonte de mar detrás del labio»). Como en el cartel y en Iguazú, al otro lado del valle
             se levantan cerros de selva: un arco de 170° a 440-700 m del labio, con crestas de 60-160 m (desde los ojos, en el labio, asoman 3-10° sobre el horizonte) y farallones de
             arenisca en lo empinado; la calima los azula con la distancia. Queda sobre el mar abierto, fuera del relieve del viaje. Va en esta misma malla: 0 llamadas más, ≈ 2,9 k triángulos */
          /* v53.21 · pasada 12 · (Josep p12: «la sierra del fondo es muy pálida por la calima»): dos capas con su propia perspectiva aérea (define LEJOS, uv.x = 1 cerca, 2 lejos):
             la cercana (440-700 m) verde azulado oscuro con farallones; detrás, a 950-1250 m, una cordillera más alta y azul. La cercana pierde 50 columnas para pagar la lejana (2,6 k triángulos entre las dos, antes 2,9 k) */
          const s0 = pos.length / 3; let s1 = s0;
          [[110, 9, 0], [80, 4, 1]].forEach(([NA, NR, lej]) => { const o = wP(40, 0, 0), az0 = Math.atan2(CA.f.x, CA.f.z), base = pos.length / 3;
            for (let i = 0; i <= NA; i++) { const an = (i / NA - .5) * 2.97, dx = Math.sin(az0 + an), dz = Math.cos(az0 + an), H = lej ? (150 + 120 * fbm(an * 2.2 + 17, 3.3, 7331, 4) + 50 * Math.pow(vn(an * 7.5, 8.1, 7333), 2)) * (.6 + .4 * ss(1.48, .8, Math.abs(an))) : (62 + 74 * fbm(an * 3.1 + 5, 1.7, 7311, 4) + 34 * Math.pow(vn(an * 9.5, 4.1, 7313), 2)) * (.55 + .45 * ss(1.48, .9, Math.abs(an))), Rr = lej ? 1050 + 160 * fbm(an * 1.9 + 3, 5.1, 7337, 3) : 560 + 140 * fbm(an * 2.3 + 9, 2.9, 7317, 3);
              for (let j = 0; j <= NR; j++) { const w = j / NR, rr = Rr - (lej ? 160 : 120) + (lej ? 300 : 220) * w, pr = Math.sin(Math.PI * Math.min(1, w * 1.15)), hh = -8 + (H + 8) * Math.pow(pr, .7) + (lej ? 14 : 9) * (vn(an * 40, w * 6, 7321 + lej) - .5) * pr;
                pos.push(o.x + dx * rr, hh, o.z + dz * rr); const roca = ss(.55, .75, vn(an * 55, w * 9, 7323 + lej)) * (w < .5 ? 1 : .3) * ss(.2, .45, w), k = (lej ? .62 : .5) + .3 * vn(an * 21, w * 4, 7327 + lej); col.push(mz(.13, .6, roca) * k, mz(.27, .5, roca) * k, mz(.10, .38, roca) * k); }
              if (i) for (let j = 0; j < NR; j++) { const a_ = base + (i - 1) * (NR + 1) + j, b_ = a_ + NR + 1; idx.push(a_, a_ + 1, b_, a_ + 1, b_ + 1, b_); } }
            if (!lej) s1 = pos.length / 3; });
          const uvS = new Float32Array(pos.length / 3 * 2); for (let i = s0; i < pos.length / 3; i++) uvS[i * 2] = i < s1 ? 1 : 2;
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvS, 2)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g);
          const m = new T.Mesh(g, objeto({ tex: TX.rocaA[0], tri: 1, vcol: 1, rep: .19, tinte: [1.7, 1.64, 1.55], brillo: 2.4, lados: 1, emi: [.05, .05, .05], lejos: 1 })); m.frustumCulled = false; W.add(m); AGUAS.labio = m; }
        CA.wP = wP; }

      /* --- raíles: en los tramos de vía, y unos metros hundiéndose en el agua en cada cambio --- */
      const mMadera = objeto({ tex: TX.madera, tri: 1, rep: .5, tinte: [.8, .64, .5], brillo: 1.3 }), mHierro = objeto({ tex: TX.hierro, tri: 1, rep: .7, tinte: [.4, .41, .46], brillo: 2.2 });
      { const esVia = i => { const z = R.zona[((i % R.N) + R.N) % R.N]; return z === 0 || z === 5; }, tramos = []; let a = null; const EXT = 9;
        for (let i = 0; i <= R.N; i++) { if (esVia(i) && a === null) a = i; if ((!esVia(i) || i === R.N) && a !== null) { tramos.push([a, i - 1]); a = null; } }
        const pos = [], idx = [], sdv = V3(0, 0, 0), upv = V3(0, 0, 0), trav = [], postes = [];
        tramos.forEach(tr => { const i0 = tr[0] === 0 ? 0 : tr[0] - EXT, i1 = tr[1] >= R.N - 1 ? R.N : tr[1] + EXT; let nr = 0; const b00 = pos.length / 3;
          for (let i = i0; i <= i1; i++) { const im = ((i % R.N) + R.N) % R.N, p = R.P[im], f = R.F[im]; sdv.crossVectors(f, v1.set(0, 1, 0)).normalize(); upv.crossVectors(sdv, f).normalize(); upv.applyAxisAngle(f, -R.ban[im]); sdv.crossVectors(f, upv).normalize();
            [-1, 1].forEach(sg => { [[-.045, 0], [.045, 0], [.045, -.11], [-.045, -.11]].forEach(c => { pos.push(p.x + sdv.x * (sg * .55 + c[0]) + upv.x * (c[1] - VIA), p.y + sdv.y * (sg * .55 + c[0]) + upv.y * (c[1] - VIA), p.z + sdv.z * (sg * .55 + c[0]) + upv.z * (c[1] - VIA)); }); });
            if (nr) { const A0 = b00 + (nr - 1) * 8, B0 = b00 + nr * 8; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const c2 = (c + 1) % 4, a_ = A0 + r * 4 + c, b_ = A0 + r * 4 + c2, c_ = B0 + r * 4 + c, d_ = B0 + r * 4 + c2; idx.push(a_, c_, b_, b_, c_, d_); } } nr++;
            if (i % 1 === 0 && ((i - i0) % 1) === 0 && Math.round(i * R.ds / .9) !== Math.round((i - 1) * R.ds / .9)) trav.push([p.x - upv.x * (VIA + .16), p.y - upv.y * (VIA + .16), p.z - upv.z * (VIA + .16), Math.atan2(-f.x, -f.z), Math.asin(cl(f.y, -1, 1)), -R.ban[im]]);
            if (i % 5 === 0) { const hs = suelo(p.x, p.z), yR = p.y - VIA - .2; if (yR - hs > 1.1 && R.zona[im] === 0) postes.push([p.x, hs, p.z, Math.atan2(-f.x, -f.z), yR - hs]); } } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g); const m = new T.Mesh(g, mHierro); m.frustumCulled = false; W.add(m);
        const gT = new T.BoxGeometry(1.7, .12, .2); geos.push(gT); const iT = new T.InstancedMesh(gT, mMadera, trav.length); iT.frustumCulled = false; iT.name = 'riel_traviesa'; trav.forEach((t, k) => { eu.set(t[4], t[3], t[5], 'YXZ'); qq.setFromEuler(eu); m4.compose(v1.set(t[0], t[1], t[2]), qq, v2.set(1, 1, 1)); iT.setMatrixAt(k, m4); }); W.add(iT);
        /* caballetes de madera donde la vía va alta */
        const gP = new T.CylinderGeometry(.13, .16, 1, 7); gP.translate(0, .5, 0); geos.push(gP); const gV = new T.BoxGeometry(2.3, .16, .16); geos.push(gV);
        const iP = new T.InstancedMesh(gP, mMadera, postes.length * 2), iV = new T.InstancedMesh(gV, mMadera, postes.length * 3); iP.frustumCulled = iV.frustumCulled = false; iP.name = 'riel_poste'; iV.name = 'riel_viga'; let kv = 0;
        postes.forEach((t, k) => { const c = Math.cos(t[3]), s = Math.sin(t[3]); [-1, 1].forEach((sg, j) => { const x = t[0] + c * sg * .95, z = t[2] - s * sg * .95, hs = Math.min(t[1], suelo(x, z)) - .4; eu.set(0, t[3], sg * -.06); qq.setFromEuler(eu); m4.compose(v1.set(x, hs, z), qq, v2.set(1, t[1] + t[4] - hs, 1)); iP.setMatrixAt(k * 2 + j, m4); });
          eu.set(0, t[3], 0); qq.setFromEuler(eu); m4.compose(v1.set(t[0], t[1] + t[4] - .05, t[2]), qq, v2.set(1, 1, 1)); iV.setMatrixAt(kv++, m4);
          if (t[4] > 3) { eu.set(0, t[3], .55); qq.setFromEuler(eu); m4.compose(v1.set(t[0], t[1] + t[4] * .5, t[2]), qq, v2.set(1.05, 1, 1)); iV.setMatrixAt(kv++, m4); eu.set(0, t[3], -.55); qq.setFromEuler(eu); m4.compose(v1.set(t[0], t[1] + t[4] * .5, t[2]), qq, v2.set(1.05, 1, 1)); iV.setMatrixAt(kv++, m4); } });
        iV.count = kv; W.add(iP, iV); }

      /* --- v50.7 · la cadena de la subida de las ruinas (k 10 → 13,9): viga con cremallera, eslabones y enganche --- */
      { let ca = -1, cb = -1; for (let i = 0; i < R.N; i++) if (R.kDe[i] >= 10 && R.kDe[i] <= 13.9) { if (ca < 0) ca = i; cb = i; }
        if (ca >= 0) { const fr = [], f0 = V3(0, 1, 0); for (let i = ca - 2; i <= cb + 2; i++) { const im = ((i % R.N) + R.N) % R.N, f = R.F[im].clone(), sd2 = V3(0, 0, 0).crossVectors(f, f0).normalize(), up2 = V3(0, 0, 0).crossVectors(sd2, f).normalize(); up2.applyAxisAngle(f, -R.ban[im]);
            fr.push({ p: R.P[im].clone().addScaledVector(up2, .015 - VIA), f, u: up2 }); }
          const mV = objeto({ tex: TX.hierro, tri: 1, rep: .7, tinte: [.3, .31, .35], brillo: 1.5 }), mE = objeto({ tinte: [.15, .155, .18], brillo: 1.3 });
          CAD = hazCadena(T, fr, R.ds, mV, mE, geos); CAD.add(W); CAD.s0 = (ca - 2) * R.ds; CAD.s1 = (cb + 2) * R.ds; CAD.sg = ca * R.ds; CAD.sh = cb * R.ds; } }

      /* --- el decorado y la vida --- */
      /* v53.2 · (pasada 4) estos dos retoques del relieve van ANTES de sembrar el decorado: así plantas y rocas se apoyan en el suelo ya hundido de la boca de salida (antes flotaban hasta 4 m en la vaguada) */
      /* v53.2 · ORILLA DE LA RAMPA (t ≈ 58): la rampa del lago remataba en una línea de orilla recta (el relieve sube en plano). Se ondula el relieve en la franja de la orilla, lejos del eje, para que la línea de agua sea orgánica */
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = X0 + i * PASO, z = Z0 + j * PASO; if (z > -226 || z < -264 || x < -34 || x > 34) continue; const d = CAMPO.de(x, z).d, w = ss(2.4, 5, d) * (1 - ss(1.7, 3.8, Math.abs(H[k]))); if (w <= 0) continue; H[k] += w * (Math.sin(x * .52 + 1.3 + Math.sin(z * .31) * 1.4) * 1.1 + Math.sin(x * .21 + z * .13) * .8 + Math.sin(x * .9 - z * .35 + 2.1) * .55 + Math.sin(x * 1.7 + z * .8) * .22 + .25); }   /* v53.3 · P5: más amplitud y lóbulos a varias escalas (la línea seguía casi recta) */
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = X0 + i * PASO, z = Z0 + j * PASO, f = CAMPO.de(x, z); if (f.i > R.g1 - 17 && f.i <= R.g1 + 10 && f.d < 16) { const w = ss(R.g1 - 16, R.g1 - 12.3, f.i) * (1 - ss(R.g1 + 2, R.g1 + 10, f.i)); const ins = 1 - ss(R.g1 - 10, R.g1 + 1, f.i), d0 = 1.8 + ins * (Math.max(0, R.RW[f.i] * 1.3 + 1.4) * 1.06 - 1.8); H[k] = mz(H[k], Math.min(H[k], R.P[f.i].y - VIA - .35 - ins * 2.5 + Math.max(0, f.d - d0) * 1.05), w); }   /* dentro del radio del tubo el relieve queda hundido bajo su suelo (no se ve); los taludes empiezan fuera de la roca y se acercan al raíl en la boca */ }   /* v53.2 · BOCA DE SALIDA: el relieve baja en una vaguada de taludes suaves (45°) hasta el suelo de la boca, a la altura del raíl menos 35 cm: ya no se recorta a escalones (antes: cuñas verdes y hueco al cielo) */
      /* v53.3 · P5: los dos taludes de la boca de salida (t ≈ 212-214) salían con aristas rectas (relieve de rejilla gruesa). Cuatro pasadas de suavizado del relieve en la zona de la boca, sin tocar lo que queda a menos de 3 m del eje (el raíl) */
      { const pg = R.P[R.g1], bx0 = Math.max(0, Math.floor((pg.x - 46 - X0) / PASO)), bx1 = Math.min(NX, Math.ceil((pg.x + 46 - X0) / PASO)), bz0 = Math.max(0, Math.floor((pg.z - 46 - Z0) / PASO)), bz1 = Math.min(NZ, Math.ceil((pg.z + 46 - Z0) / PASO)), W2 = new Float32Array((bx1 - bx0 + 1) * (bz1 - bz0 + 1));
        for (let j = bz0; j <= bz1; j++) for (let i = bx0; i <= bx1; i++) { const f = CAMPO.de(X0 + i * PASO, Z0 + j * PASO); W2[(j - bz0) * (bx1 - bx0 + 1) + i - bx0] = f.d < 30 && f.i > R.g1 - 24 && f.i <= R.g1 + 18 ? ss(3, 7, f.d) * ss(R.g1 - 24, R.g1 - 18, f.i) * (1 - ss(R.g1 + 10, R.g1 + 18, f.i)) : 0; }
        for (let pass = 0; pass < 4; pass++) { const H0 = Float32Array.from(H); for (let j = Math.max(1, bz0); j <= Math.min(NZ - 1, bz1); j++) for (let i = Math.max(1, bx0); i <= Math.min(NX - 1, bx1); i++) { const w = W2[(j - bz0) * (bx1 - bx0 + 1) + i - bx0]; if (w <= 0) continue; const k = j * (NX + 1) + i; H[k] = mz(H0[k], (H0[k] * 2 + H0[k - 1] + H0[k + 1] + H0[k - NX - 1] + H0[k + NX + 1]) / 6, w); } } }
      M.suelo = suelo; M.revela = revelaTodo; M.fis = FIS; M.campo = CAMPO; M.PAR = PAR; const ctx = { T, W, C, R, K, V3, UG, fis: FIS, TX, piezas, mat, objeto, hoja, siembra, pon, alcance: a => { VIS[VIS.length - 1].alc = a; }, luz, LUCES, PAR, CHI, DRO, particulas, salpica, suelo, sombra, marDe, TG: () => TG, mezcla: (x, z) => { const i = cl(Math.round((x - X0) / PASO), 0, NX), j = cl(Math.round((z - Z0) / PASO), 0, NZ), k = (j * (NX + 1) + i) * 4; return [MX[k] / 255, MX[k + 1] / 255, MX[k + 2] / 255]; }, campo: CAMPO, al, sK, tK, fbm, vn, semilla, rejilla, fusion, bola, lienzo, tira, geos, mats, cl, ss, mz, AG, VIA, ALTO, MES, CAB, RUTA, G_V, G_F, CIELO_F, SOLC, AMB, mMadera, mHierro, mGruta, pCae, AGUAS, raiz, q, sonido: () => SN, estado: () => est, mevi: () => MV, BLANCO, moja };
      ESC = window.ORWILD_ESCENAS(ctx);
      { const cu = ESC && ESC.cueva; if (cu && cu.espera) { const TARDE = {}; let to = 0; try { const r = await Promise.race([cu.espera, new Promise(r => { to = setTimeout(r, 8000, TARDE); })]);
          if (r === TARDE) { console.warn('WILD WATERS · la cueva tarda más de 8 s en cargar (red lenta): el viaje sale y los esqueletos se unen en cuanto lleguen'); cu.espera.then(() => { if (!fin && op.R && op.cam) try { cu.compila(op.R, op.cam); } catch (e) { console.warn('WILD WATERS · compila', e); } }); } } catch (e) { console.warn('WILD WATERS · cueva', e); } finally { clearTimeout(to); } } }   /* esqueletos y capitán cargados antes de salir (nada aparece de golpe); si la red no responde el viaje no se cuelga y la cueva se completa sola al llegar (queda lejos del inicio: no se ve aparecer) */
      if (fin) return;
      /* v53.18 · MODO GAFAS: las piezas pesadas del decorado con menos triángulos (meshoptimizer, en su sitio: cada geometría una vez, para todas sus mallas e instancias).
         Instanciadas de ≥ 600 triángulos a la mitad (error ≤ 2 % de la pieza); mallas sueltas de ≥ 4 000 al 45 % (error ≤ 1 %). Nada transparente, de agua ni animado por vértice. */
      if (GAF && window.ORQ && ORQ.simplificador) { const ok = await ORQ.simplificador(raiz); if (fin) return;
        if (ok) { const OKS = { position: 1, normal: 1, uv: 1, color: 1 }, hechas = new Set(); let a0 = 0, a1 = 0, nG = 0, t0 = performance.now();
          W.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.geometry || hechas.has(o.geometry)) return; const g = o.geometry, m = o.material; if (Array.isArray(m) || !m || m.transparent || !g.index || g.isInstancedBufferGeometry) return;
            for (const k in g.attributes) if (!OKS[k]) return; const df = m.defines || {}; if (df.ONDA || df.RIO || df.ANIMA || df.ADITIVA) return; const n = g.index.count / 3; if (o.isInstancedMesh ? n < 600 : n < 4000) return;
            hechas.add(g); const r = ORQ.simplifica(g, o.isInstancedMesh ? .5 : .45, o.isInstancedMesh ? .02 : .01); if (r) { a0 += r[0]; a1 += r[1]; nG++; } });
          if (window.ORDEBUG) console.log('WILD WATERS · gafas · simplificadas', nG, 'geometrías:', Math.round(a0), '→', Math.round(a1), 'triángulos', Math.round(performance.now() - t0), 'ms'); } }

      /* --- ahora sí, el relieve y el agua de abajo, por trozos (solo se dibujan los que se ven) --- */
      const mTer = mat(TER_V, TER_F, { tAr1: { value: TX.arena[0] }, tAr2: { value: TX.arena[1] }, tHo1: { value: TX.hojas[0] }, tHo2: { value: TX.hojas[1] }, tMu1: { value: TX.musgo[0] }, tMu2: { value: TX.musgo[1] } });
      { const CH = 52, nrm = (i, j) => { const a = H[j * (NX + 1) + Math.max(0, i - 1)], b = H[j * (NX + 1) + Math.min(NX, i + 1)], c = H[Math.max(0, j - 1) * (NX + 1) + i], d = H[Math.min(NZ, j + 1) * (NX + 1) + i]; const nx = a - b, nz = c - d, ny = 2 * PASO, l = Math.hypot(nx, ny, nz); return [nx / l, ny / l, nz / l]; };
        /* ¿este triángulo queda dentro del hueco de la gruta? */
        const hueco = (x, z, h, pre) => { const f = CAMPO.de(x, z), i = f.i; if (i > R.g1 - 12 && !pre) return false;   /* v53.2 · en la boca de salida el relieve no se recorta (bordes en escalera y cuñas): se hunde hasta el suelo de la boca (más abajo) */ const boca = R.zona[i] === 5 || R.dentro[i] < 16, rf = R.RW[i] * (boca ? 1.3 : .93) + (boca ? 1.4 : 0); if (R.zona[i] < 4) return false;
          /* v51.4 · el hueco es siempre MENOR que el tubo de roca (que lo supera en rf·1,03 y en altura): una celda se quita si le toca el hueco, así que el recorte llega ~1,7 m más allá; con rf entero quedaban anillos de relieve quitados fuera de la roca, vistos como polígonos blancos (cielo) en la salida y en la sala del tesoro */
          const rr = Math.max(1.5, rf - (boca && i > R.g1 - 26 ? 1.7 : 3.4)); if (f.d > rr) return false;   /* v53.19 · P8 · en los últimos metros del tubo el recorte llega más cerca de la pared: quedaba un talud del relieve DENTRO del hueco (la «astilla amarilla» de t ≈ 213, un triángulo visto de canto) */
          { const ge = i >= R.g1 - 2 ? R.g1 : i <= R.g0 + 2 ? R.g0 : -1; if (ge >= 0) { const ah = ((x - R.P[ge].x) * R.F[ge].x + (z - R.P[ge].z) * R.F[ge].z) * (ge === R.g1 ? 1 : -1); if (ah > -2.5) return false; } }   /* ni más allá de donde acaba el tubo */
          const techo = (R.zona[i] === 4 ? 1.3 : R.P[i].y + .4) + R.RH[i] * (boca ? 1.3 : 1) * 1.03 * Math.sqrt(Math.max(0, 1 - (f.d / (rf * 1.03)) ** 2)); return h < techo + .6; };
        
        for (let cj = 0; cj < NZ; cj += CH) for (let ci = 0; ci < NX; ci += CH) { const i1 = Math.min(NX, ci + CH), j1 = Math.min(NZ, cj + CH), w = i1 - ci + 1, pos = [], nor = [], mx = [], idx = [], apos = [], aag = [], aidx = []; let ymin = 1e9, ymax = -1e9, hayAgua = false; const amap = new Map(), okc = [];
            for (let j = cj; j <= j1; j++) for (let i = ci; i <= i1; i++) { const k = j * (NX + 1) + i, h = H[k], n = nrm(i, j); pos.push(X0 + i * PASO, h, Z0 + j * PASO); nor.push(n[0], n[1], n[2]); mx.push(MX[k * 4] / 255, MX[k * 4 + 1] / 255, MX[k * 4 + 2] / 255, MX[k * 4 + 3] / 255); ymin = Math.min(ymin, h); ymax = Math.max(ymax, h); }
            const av = (i, j) => { const k = j * (NX + 1) + i; let a = amap.get(k); if (a === undefined) { a = apos.length / 3; amap.set(k, a); const x = X0 + i * PASO, z = Z0 + j * PASO, f = CAMPO.de(x, z), Wd = R.zona[f.i] === 1 ? R.ancho[f.i] : 0, m = marDe(x, z); apos.push(x, 0, z); aag.push(cl(-H[k], 0, 8), Math.max(m, .6 + ss(14, 30, Wd) * .3), ss(17, 2, Math.hypot(x - pCae.x, z - pCae.z)), 1 - (1 - ss(2.95, 3.4, R.kDe[f.i])) * (1 - ss(40, 58, f.d))); } return a; };
            for (let j = cj; j < j1; j++) for (let i = ci; i < i1; i++) { const a = (j - cj) * w + (i - ci), b = a + 1, c = a + w, d = c + 1, k = j * (NX + 1) + i, x = X0 + (i + .5) * PASO, z = Z0 + (j + .5) * PASO, hm = (H[k] + H[k + 1] + H[k + NX + 1] + H[k + NX + 2]) / 4;
              const oks = !(hueco(x, z, hm) || hueco(x - PASO / 2, z - PASO / 2, H[k]) || hueco(x + PASO / 2, z - PASO / 2, H[k + 1]) || hueco(x - PASO / 2, z + PASO / 2, H[k + NX + 1]) || hueco(x + PASO / 2, z + PASO / 2, H[k + NX + 2])); okc[(j - cj) * (i1 - ci) + (i - ci)] = oks ? 1 : 0; if (oks) idx.push(a, c, b, b, c, d);
              if (Math.min(H[k], H[k + 1], H[k + NX + 1], H[k + NX + 2]) < .3 && !(R.zona[CAMPO.de(x, z).i] >= 4 && CAMPO.de(x, z).d < 30 && hm > -1) && !((R.kDe[CAMPO.de(x, z).i] < 3 || R.kDe[CAMPO.de(x, z).i] > 36.2) && CAMPO.de(x, z).d < 45 && hm > -1.5) && !(CAMPO.de(x, z).i >= zq0 - 24 && CAMPO.de(x, z).i <= zq1 + 6 && CAMPO.de(x, z).d < 40 && hm > -2.5)) {   /* v50.8 · sin lámina de agua suelta alrededor del embarcadero */ const A = av(i, j), B = av(i + 1, j), Cc = av(i, j + 1), D = av(i + 1, j + 1); aidx.push(A, Cc, B, B, Cc, D); hayAgua = true; } }
            const cx = X0 + (ci + i1) / 2 * PASO, cz = Z0 + (cj + j1) / 2 * PASO, rad = Math.hypot((i1 - ci) * PASO, (j1 - cj) * PASO) / 2;
            if (idx.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aMix', new T.Float32BufferAttribute(mx, 4)); g.setIndex(idx); g.boundingSphere = new T.Sphere(V3(cx, (ymin + ymax) / 2, cz), Math.hypot(rad, (ymax - ymin) / 2)); geos.push(g); const m = new T.Mesh(g, mTer); pon(m, cx, cz, rad + 60); VIS[VIS.length - 1].lejos = 1;
              /* v50.8 · terreno en tres niveles: lejos se dibujan bloques de 2 y de 4 celdas (borde de la celda siempre fino: sin grietas entre celdas); baja de ~1000 k a ~700 k triángulos */
              { const nw = i1 - ci, nh = j1 - cj, lv = st => { const o = []; const cel = (i, j) => { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; o.push(a, c, b, b, c, d); };
                  for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) { if (!okc[j * nw + i]) continue; const borde = i === 0 || j === 0 || i === nw - 1 || j === nh - 1; if (borde) { cel(i, j); continue; }
                    const bi = Math.floor((i - 1) / st), bj = Math.floor((j - 1) / st), i0 = 1 + bi * st, j0 = 1 + bj * st; const dentro = i0 + st <= nw - 1 && j0 + st <= nh - 1;
                    if (!dentro) { cel(i, j); continue; } if (i !== i0 || j !== j0) { let todo = 1; for (let q = 0; q < st && todo; q++) for (let r = 0; r < st; r++) if (!okc[(j0 + q) * nw + i0 + r]) { todo = 0; break; } if (!todo) cel(i, j); continue; }
                    let todo = 1; for (let q = 0; q < st && todo; q++) for (let r = 0; r < st; r++) if (!okc[(j0 + q) * nw + i0 + r]) { todo = 0; break; }
                    if (!todo) { cel(i, j); continue; } const a = j0 * w + i0, b = a + st, c = a + st * w, d = c + st; o.push(a, c, b, b, c, d); }
                  return new T.Uint32BufferAttribute(o, 1); };
                VIS[VIS.length - 1].ter = { g, f: g.index, c2: lv(2), c4: lv(4), c8: GAF ? lv(8) : null, n: 0 }; } }
            if (hayAgua) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(apos, 3)); g.setAttribute('aAgua', new T.Float32BufferAttribute(aag, 4)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(apos.length / 3 * 2), 2)); g.setIndex(aidx); g.boundingSphere = new T.Sphere(V3(cx, 0, cz), rad); geos.push(g); const m = new T.Mesh(g, mAgua); m.renderOrder = 2; pon(m, cx, cz, rad + 60); VIS[VIS.length - 1].lejos = 1; VIS[VIS.length - 1].agua = 1; } }
        /* v53.18 · MODO GAFAS: el relieve en UNA sola malla y el agua de abajo en otra (antes ~20 + ~20 llamadas). Cada trozo sigue decidiendo si se ve (alcance y cono, en el bucle de VIS)
           y con qué detalle: celda entera, bloques de 2, de 4 o de 8 (borde del trozo siempre fino: sin grietas); cuando cambia algo se rehace el índice de la malla única (solo esa parte se sube). */
        if (GAF) { const une = (lista, mat, ord, ats, ter) => { let nv = 0, ni = 0; lista.forEach(v => { const g = v.gq = v.o.geometry; v.v0 = nv; nv += g.attributes.position.count; ni += (ter ? v.ter.f : g.index).count; });
            const g = new T.BufferGeometry(); ats.forEach(nm => { const a0 = lista[0].gq.attributes[nm], A = new Float32Array(nv * a0.itemSize); lista.forEach(v => A.set(v.gq.attributes[nm].array, v.v0 * a0.itemSize)); g.setAttribute(nm, new T.BufferAttribute(A, a0.itemSize)); });
            const ix = new T.BufferAttribute(nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), 1); ix.setUsage(T.DynamicDrawUsage); g.setIndex(ix); g.setDrawRange(0, 0); geos.push(g);
            const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = ord; m.visible = false; W.add(m);
            const Q = { m, sucio: 1, rehace() { Q.sucio = 0; const I = ix.array; let j = 0; for (let k = 0; k < lista.length; k++) { const v = lista[k]; if (!v.o.visible) continue; const a = ter ? [v.ter.f, v.ter.c2, v.ter.c4, v.ter.c8][v.ter.n] || v.ter.f : v.gq.index, A = a.array, o0 = v.v0; for (let r = 0, n = a.count; r < n; r++) I[j++] = A[r] + o0; }
                g.setDrawRange(0, j); m.visible = j > 0; if (j) { ix.updateRange.offset = 0; ix.updateRange.count = j; ix.needsUpdate = true; } } };
            lista.forEach(v => { W.remove(v.o); v.o = new T.Object3D(); v.o.visible = false; v.q = Q; if (ter) v.ter.n = -1; }); return Q; };
          const lT = VIS.filter(v => v.ter), lA = VIS.filter(v => v.agua); TQ = [];
          if (lT.length) TQ.push(une(lT, mTer, 0, ['position', 'normal', 'aMix'], true)); if (lA.length) TQ.push(une(lA, mAgua, 2, ['position', 'aAgua', 'uv'], false)); }
        /* el mar abierto, más allá de la rejilla */
        const XA = X0 + NX * PASO, ZA = Z0 + NZ * PASO; { const mp = [], mi = []; [[XA, Z0, XA + 2400, ZA + 2400], [X0 - 600, ZA, XA, ZA + 2400]].forEach((q4, n) => { mp.push(q4[0], 0, q4[1], q4[2], 0, q4[1], q4[0], 0, q4[3], q4[2], 0, q4[3]); mi.push(n * 4, n * 4 + 2, n * 4 + 1, n * 4 + 1, n * 4 + 2, n * 4 + 3); });   /* v53.20 · pasada 11 · los dos paños del mar abierto en una sola malla (1 llamada menos) */
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(mp, 3)); g.setAttribute('aAgua', new T.Float32BufferAttribute(new Array(8).fill([7, 1, 0]).flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(16), 2)); g.setIndex(mi); geos.push(g); const m = new T.Mesh(g, mAgua); m.frustumCulled = false; m.renderOrder = 2; W.add(m); } }

      /* --- la barca --- */
      try { if (CFG.vehiculo && ORMUNDOS.vehiculo) { const G = await ORMUNDOS.vehiculo(T, CFG.vehiculo, { raiz, R: op.R }); if (fin) { G.userData.quita(); return; } VEH = G; OX = G.userData.ojo.x; G.position.x = -OX; C.add(G); tapaCasco(G); GAN = hazGancho(T, .015 - VIA, new T.MeshStandardMaterial({ color: K(0xc7ccd4), metalness: .75, roughness: .36 }), geos); G.add(GAN); mats.push(GAN.material); } } catch (e) { console.warn('WILD WATERS · barca', e); }
      if (!VEH) { /* barca de reserva, por si el modelo no llega */ const g = new T.Group(), m = new T.MeshStandardMaterial({ color: K(0x1f8a84), roughness: .7 }); const c = new T.Mesh(new T.BoxGeometry(1.5, .5, 3.4), m); c.position.set(-OX, -.95, -.3); g.add(c); C.add(g); }
      /* estela de espuma, pegada al casco mientras flota */
      { const g = new T.PlaneGeometry(1, 1, 1, 8); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + .5, x = p.getX(i); p.setXYZ(i, x * (1.45 + z * 2.3), 0, -1.5 + z * 7.2); }   /* v53.75 · Josep 17-12: el «doble halo» de proa. Antes una cuña clara de 2,1 m que arrancaba por delante del casco y dejaba ver el agua como transparente; ahora arranca en la proa, es más estrecha y solo es espuma en el borde */ geos.push(g);
        const m = mat(G_V + 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'uniform sampler2D tOla;uniform float uT;uniform float uFz;uniform float uDia;varying vec2 vUv;' + G_F + 'void main(){float a=texture2D(tOla,vec2(vUv.x*1.2,vUv.y*1.6+uT*.5)).z,b=texture2D(tOla,vec2(vUv.x*3.1,vUv.y*3.3+uT*.9)).w;float lado=abs(vUv.x-.5)*2.;float borde=smoothstep(.42,.78,lado)*smoothstep(1.,.86,lado);float v=smoothstep(.45,.85,a*.7+b*.7+borde*.5-(1.-vUv.y)*.4)*borde*smoothstep(0.,.18,vUv.y)*smoothstep(.02,.25,1.-vUv.y)*uFz;if(v<.01)discard;gl_FragColor=vec4(cine(vec3(2.0)*mix(.07,1.,uDia)),v*.6);}', { uFz: { value: 0 }, uDia: { value: 1 } }, { transparent: true, depthWrite: false });
        const e = new T.Mesh(g, m); e.position.set(-OX, -AG + .03, 0); e.frustumCulled = false; e.renderOrder = 3; C.add(e); C.userData.estela = m; }
      EV.sort((a, b) => a.t - b.t);
      /* v50.9 · recorte por cono de visión de three.js para las mallas sueltas (casi todas iban con frustumCulled = false y se pintaban a la espalda o de lado): solo las de sombreado de objeto
         o de hoja (sin desplazamientos grandes en el vértice), con 4 m de margen por el viento, y las de menos de 250 m de radio; agua, cascadas, cielo y partículas quedan como estaban */
      W.updateMatrixWorld(true); W.traverse(o => { if (o.frustumCulled || !o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.geometry || !o.geometry.attributes.position) return; const m = o.material, df = m.defines || {};
        if (!m.isShaderMaterial || (m.vertexShader !== OBJ_V && m.vertexShader !== FOL_V) || df.ONDA || df.RIO || df.ADITIVA || o.renderOrder > 1) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere || g.boundingSphere.radius > 250) return;
        if (!g.userData.recortado) { g.boundingSphere.radius += 4; g.userData.recortado = 1; } o.frustumCulled = true; });
      /* v53.21 · pasada 12 · MENOS LLAMADAS: dentro de cada grupo del decorado, las mallas sueltas que comparten material (sombreado de objeto u hoja, opacas, sin colocar: matriz identidad)
         se funden en una sola malla. Las fuentes quedan en su sitio pero ocultas; cada 15 fotogramas se comprueba que nadie las haya movido, mostrado, cambiado de material o sacado del grupo:
         si alguien lo hace, el grupo se deshace (vuelven las fuentes y se quita la fundida). No se tocan la cueva (VIS.cueva), la estación, el vehículo (C) ni las mallas con nombre, datos propios,
         renderOrder, onBeforeRender o grupos de geometría. Mismo dibujo, menos llamadas. */
      /* v53.18 · MODO GAFAS: FUSIÓN PROFUNDA (ORQ.funde) en vez de la de arriba: dentro de cada grupo del decorado que se enciende entero (VIS), todas las mallas fijas del mismo material
         en una, aunque cuelguen de subgrupos distintos (barriles, cajas, postes, barcas varadas…); mismas reglas que la fusión de pantalla y la misma guardia. Las de textura en espacio
         local (LOCAL) solo si no van escaladas respecto al grupo (la textura mantiene su tamaño). */
      const mI4 = new T.Matrix4(), OKA = { position: 1, normal: 1, uv: 1, color: 1 };
      if (GAF && window.ORQ) FUS = (() => { const cuevas = new Set(VIS.filter(v => v.cueva).map(v => v.o)), U = W.children.filter(g => g.isGroup && !cuevas.has(g) && g.name !== 'estacion');
        const api = ORQ.funde(U, { margen: 4, excluye: n => cuevas.has(n) || n.name === 'estacion', elegible: (o, G, inv) => { if (o.name || o.renderOrder !== 0) return false; for (const k in o.userData) if (k !== 'pon' && k !== 'src') return false;
          const m = o.material, df = m.defines || {}; if (!m.isShaderMaterial || (m.vertexShader !== OBJ_V && m.vertexShader !== FOL_V) || m.transparent || df.ONDA || df.RIO || df.ADITIVA || df.ANIMA || df.CUEVA) return false;
          const ge = o.geometry; if (!ge.index) return false; for (const k in ge.attributes) if (!OKA[k]) return false;
          if (df.LOCAL) { mI4.multiplyMatrices(inv, o.matrixWorld); const e = mI4.elements; for (let c = 0; c < 3; c++) if (Math.abs(Math.hypot(e[c * 4], e[c * 4 + 1], e[c * 4 + 2]) - 1) > 1e-3) return false; } return true; } });   /* LOCAL: solo sin escala (la textura conserva su tamaño; en gafas puede cambiar su fase) */
        if (window.ORDEBUG) window.ORWILD_FUS = api; return api; })();
      else FUS = (() => { const REC = [], OK = { position: 1, normal: 1, uv: 1, color: 1 }, cuevas = new Set(VIS.filter(v => v.cueva).map(v => v.o)), sinFusion = o => { for (let p = o; p; p = p.parent) { if (cuevas.has(p) || p.name === 'estacion' || p.isInstancedMesh) return true; } return false; };
        const elegible = (o, g) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o.name || o.children.length || o.renderOrder !== 0 || Array.isArray(o.material)) return false;
          if (o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || o.onAfterRender !== T.Object3D.prototype.onAfterRender) return false;
          for (const k in o.userData) if (k !== 'pon' && k !== 'src') return false;
          const m = o.material, df = m && m.defines || {}; if (!m || !m.isShaderMaterial || (m.vertexShader !== OBJ_V && m.vertexShader !== FOL_V) || m.transparent || df.ONDA || df.RIO || df.ADITIVA || df.ANIMA || df.CUEVA) return false;
          const ge = o.geometry; if (!ge || !ge.index || ge.groups.length || ge.morphAttributes && Object.keys(ge.morphAttributes).length) return false; for (const k in ge.attributes) if (!OK[k] || ge.attributes[k].isInterleavedBufferAttribute) return false; if (!ge.attributes.position) return false;
          o.updateMatrix(); const e = o.matrix.elements; for (let i = 0; i < 16; i++) if (Math.abs(e[i] - (i % 5 ? 0 : 1)) > 1e-6) return false; return true; };
        const grupos = []; W.traverse(g => { if (g !== W && g.isGroup && !sinFusion(g)) grupos.push(g); });
        let nF = 0, nG = 0;
        grupos.forEach(g => { const por = new Map(); g.children.forEach(o => { if (!elegible(o, g)) return; const ge = o.geometry, k = o.material.uuid + '|' + o.frustumCulled + '|' + Object.keys(ge.attributes).sort().map(n => n + ge.attributes[n].itemSize).join(',');
            if (!por.has(k)) por.set(k, []); por.get(k).push(o); });
          por.forEach(L => { if (L.length < 2) return; let nv = 0, ni = 0; L.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; });
            const at = {}; Object.keys(L[0].geometry.attributes).forEach(n => { at[n] = new Float32Array(nv * L[0].geometry.attributes[n].itemSize); }); const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0;
            L.forEach(o => { const ga = o.geometry.attributes, n = ga.position.count; Object.keys(at).forEach(nm => { const a = ga[nm], sz = a.itemSize; for (let i = 0; i < n; i++) for (let c = 0; c < sz; c++) at[nm][(v0 + i) * sz + c] = a.getComponent ? a.getComponent(i, c) : a.array[i * sz + c]; });
              const ix = o.geometry.index; for (let i = 0; i < ix.count; i++) idx[i0 + i] = ix.getX(i) + v0; v0 += n; i0 += ix.count; });
            const gm = new T.BufferGeometry(); Object.keys(at).forEach(nm => gm.setAttribute(nm, new T.BufferAttribute(at[nm], L[0].geometry.attributes[nm].itemSize, L[0].geometry.attributes[nm].normalized))); gm.setIndex(new T.BufferAttribute(idx, 1)); gm.computeBoundingSphere();
            const mf = new T.Mesh(gm, L[0].material); mf.name = 'fus'; mf.frustumCulled = L[0].frustumCulled; if (mf.frustumCulled && gm.boundingSphere) gm.boundingSphere.radius += 4;   /* mismo margen que las sueltas (viento) */
            geos.push(gm); g.add(mf); L.forEach(o => { o.visible = false; }); REC.push({ g, mf, f: L.map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), m: o.material })), on: true }); nF += L.length; nG++; }); });
        let n = 0; const deshaz = r => { r.on = false; r.f.forEach(x => { if (x.o.parent === r.g) x.o.visible = true; }); if (r.mf.parent) r.mf.parent.remove(r.mf); };
        const api = { REC, n: () => [nG, nF], guarda() { if (++n % 15) return; for (let i = 0; i < REC.length; i++) { const r = REC[i]; if (!r.on) continue; let mal = r.mf.parent !== r.g; for (let j = 0; j < r.f.length && !mal; j++) { const x = r.f[j], o = x.o; mal = o.parent !== r.g || o.visible || o.material !== x.m || !o.position.equals(x.p) || !o.quaternion.equals(x.q) || !o.scale.equals(x.s); } if (mal) { r.why = r.mf.parent !== r.g ? 'fundida' : r.f.map(x => x.o.parent !== r.g ? 'padre' : x.o.visible ? 'visible' : x.o.material !== x.m ? 'material' : !x.o.position.equals(x.p) ? 'pos' : !x.o.quaternion.equals(x.q) ? 'rot' : !x.o.scale.equals(x.s) ? 'esc' : '').filter(Boolean)[0]; deshaz(r); } } },
          deshaz() { REC.forEach(r => { if (r.on) deshaz(r); }); } };
        if (window.ORDEBUG) window.ORWILD_FUS = api; return api; })();
      if (op.R && op.cam && ESC && ESC.cueva) try { ESC.cueva.compila(op.R, op.cam); } catch (e) { console.warn('WILD WATERS · compila', e); }   /* v53.0 · sombreados de la cueva compilados de antemano */
      /* precarga contra la aparición brusca (WW-42: el decorado ya no se pinta al pasar) · PRECALENTADO (v52.31 + v52.5 fundidos en un solo pase): antes de la salida se compilan los sombreadores y se suben a la GPU mallas, instancias y texturas con TODO visible (se pinta una vez en un blanco de 8 × 8); después cada fotograma decide qué se ve.
         Todo lo que se toca (visibilidad, recortes, instancias, blanco de pintura) se restaura en el finally aunque falle la compilación. */
      { const R0 = op.R; if (R0 && op.cam && R0.compile && R0.setRenderTarget && !(R0.xr && R0.xr.isPresenting)) { const t0 = performance.now(), ocu = [], gu = [], di = DIN.map(d => d.im.count), wv = W.visible, cv = C.visible, rtAnt = R0.getRenderTarget(); let rt = null;
          try { W.visible = C.visible = true;
            W.traverse(o => { if (!o.visible) ocu.push(o); o.visible = true; if (o.isMesh || o.isPoints || o.isLine) { gu.push([o, o.frustumCulled]); o.frustumCulled = false; }
              if (o.material) [].concat(o.material).forEach(m => { if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v && v.isTexture && v.image && R0.initTexture) R0.initTexture(v); } }); });
            DIN.forEach(d => { d.im.instanceMatrix.array.set(d.A); if (d.Cc) d.im.instanceColor.array.set(d.Cc); d.im.count = d.n; d.im.instanceMatrix.needsUpdate = true; if (d.im.instanceColor) d.im.instanceColor.needsUpdate = true; });
            rt = new T.WebGLRenderTarget(8, 8); R0.compile(S, op.cam); R0.setRenderTarget(rt); R0.render(S, op.cam); M.tPrecalienta = Math.round(performance.now() - t0);
          } catch (e) { console.warn('WILD WATERS precalentado', e); }
          finally { try { R0.setRenderTarget(rtAnt); } catch (e) { console.warn('WILD WATERS · precalentado', e); } if (rt) rt.dispose(); gu.forEach(g => { g[0].frustumCulled = g[1]; }); ocu.forEach(o => { o.visible = false; }); W.visible = wv; C.visible = cv; DIN.forEach((d, i) => { d.im.count = di[i]; d.ok = false; }); } } }
      W.visible = C.visible = true; listo = true; reinicia(); ctrl.dispatchEvent(new Event('canplay')); M.avanza(0, null);
    })().catch(e => { console.error('WILD WATERS', e); ctrl.dispatchEvent(new Event('error')); });

    /* --- Mevi: sentada a tu izquierda, mirando adelante, en su alza y agarrada a su asidero --- */
    const sienta = () => { if (!MV || !VEH || MS || fin || !ORMUNDOS.sientaMevi) return; const u = VEH.userData;
      try { MS = ORMUNDOS.sientaMevi(T, C, MV, { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); if (!MS.ok) { MS = null; MV.piv.position.set(u.mevi.x - OX, u.mevi.y - .12, u.mevi.z); MV.piv.scale.setScalar(.7); MV.piv.rotation.y = Math.PI; } } catch (e) { MS = null; } };
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } m.piv.position.set(-.54, -.8, .1); m.piv.scale.set(-.6, .6, .6); m.piv.rotation.y = Math.PI; m.gira(Math.PI); m.gesto('saluda'); carga.then(sienta); }).catch(() => {});
    /* momentos de Mevi: [segundo, gesto]. Nunca se vuelve del todo: mira adelante y gesticula */
    const HITOS = [[tK(2.6), 'emocion'], [tK(3.3), 'rie'], [tK(5.2), 'senala'], [tK(7.0), 'sorpresa'], [tK(9.0), 'sorpresa'], [tK(11.5), 'mira'], [tK(14.2), 'emocion'], [tK(16.2), 'feliz'], [tK(18.4), 'rie'], [tK(20.8), 'sorpresa'], [tK(22.4), 'emocion'], [tK(24.4), 'rie'], [tK(25.6), 'aplaude'], [tK(27.6), 'senala'], [tK(28.6), 'sorpresa'], [tK(30.6), 'mira'], [tK(32.0), 'senala'], [tK(33.0), 'sorpresa'], [tK(34.4), 'emocion'], [tK(36.2), 'feliz'], [DUR - 5, 'aplaude']]; let iHito = 0;

    /* --- reloj del viaje (se maneja como un vídeo) --- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => listo ? 4 : 0 },
      currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; reinicia(); } } });
    ctrl.play = () => { pausa = false; if (SN) SN.pausa(false); else SN = sonido([raiz + 'packs/onride/wildwaters/musica/amb-tren-a.m4a' + q, raiz + 'packs/onride/wildwaters/musica/amb-tren-b.m4a' + q], raiz + 'packs/onride/wildwaters/musica/fx-chapuzon.m4a' + q); return Promise.resolve(); };
    ctrl.pause = () => { pausa = true; if (SN) SN.pausa(true); };
    function reinicia() { iEv = EV.findIndex(e => e.t > tt); if (iEv < 0) iEv = EV.length; iHito = HITOS.findIndex(h => h[0] > tt); if (iHito < 0) iHito = HITOS.length; PAR.limpia(); CHI.limpia(); DRO.limpia(); GOR.limpia(); GOT.a = 0; GOT.r = 0; BOTE.t = 9; if (FIS) FIS.limpia(); if (ESC && ESC.reinicia) ESC.reinicia(tt); est.zAnt = -1;
      /* v53.5 · saltar en el tiempo justo después del gran chapuzón (o pausar y volver) no se lo salta: se rehace la salpicadura y se deja correr hasta ahora; el visor, mojado */
      { const u = tt - CAIDA.tPie; if (u > 0 && u < 3.2) { donde(CAIDA.tPie); splax(pos, fw, sd, est.v); for (let q = 0; q < u; q += .05) { const h = Math.min(.05, u - q); if (q < 1.3) { donde(CAIDA.tPie + q); olaProa(h, q, pos, fw, sd, est.v); } PAR.avanza(h); GOR.avanza(h); } GOT.a = Math.max(0, 1 - Math.max(0, u - .8) * .22); GOT.t = u; GOT.r = Math.max(0, 1 - u * .4); est.zAnt = 1; } } }

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), rz = new T.Matrix4(), pos = V3(0, 0, 0), fw = V3(0, 0, 0), sd = V3(0, 0, 0), up = V3(0, 0, 0), v3 = V3(0, 0, 0), v4 = V3(0, 0, 0), UP = V3(0, 1, 0);
    const est = { s: 0, v: 0, i: 0, zona: 0, k: 0, ban: 0, y: 0, agua: 0, dia: 1, pos, fw, sd, t: 0, zAnt: -1, corre: false };
    const cabC = (ap, KM) => { KM = KM || .349; return ap > .02 ? KM * Math.tanh(ap / KM) : ap; };   /* el cabeceo se comprime hasta 20° como mucho (v53.5 · 22° en la gran caída) */
    CAIDA.iC0 = R.iPt[20]; CAIDA.iC1 = CAIDA.iPie + 50; CAIDA.tPie = R.tDe(CAIDA.iPie * R.ds); CAIDA.vPie = R.V[CAIDA.iPie];
    /* v53.19 · pasada 10 · EL ASOMO AL ABISMO (auditoría AAA: «desde la barca solo se ven dos paneles blancos; no se lee la caída»). Las grandes caídas de parque (Splash Mountain, Chiapas, Valhalla)
       se venden en la cresta: la barca casi parada, la proa que se inclina y la vista que se va ABAJO, a la poza y al valle, un segundo y medio antes de soltarse.
       La barca ya se arrastra por el labio a HV m/s (los tiempos no cambian); aquí solo se mira: la vista baja hasta 34° durante el tramo colgado y se funde con el cabeceo de la caída */
    { const aPrim = x => { for (let i = R.iPt[20]; i < R.iPt[25]; i++) if (CAIDA.aDe(R.P[i].x, R.P[i].z) >= x) return R.tDe(i * R.ds); return CAIDA.tPie; };
      CAIDA.tAs0 = aPrim(CAIDA.H0 - 2.2); CAIDA.tAs1 = aPrim(CAIDA.HA + 2.5); }
    const asomo = t => .6 * ss(CAIDA.tAs0 - .4, CAIDA.tAs0 + 1.3, t) * (1 - ss(CAIDA.tAs1, CAIDA.tAs1 + 1.1, t));
    function donde(t) { const s = R.sDe(t), f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), j = (i + 1) % R.N, k = f - i; est.s = s; est.i = i; est.zona = R.zona[i]; est.k = R.kDe[i]; est.v = t <= CFG.espera || t >= DUR ? 0 : mz(R.V[i], R.V[j], k); est.ban = mz(R.ban[i], R.ban[j], k);
      const za = R.zona[i]; est.agua = za === 1 || za === 2 || za === 4 ? 1 : za === 3 ? .6 : 0; if (est.agua === 1) { const yA = (za === 2 ? ALTO : 0) + AG; est.agua = cl(1 - Math.abs(mz(R.P[i].y, R.P[j].y, k) - yA) * 3, 0, 1); }
      const dn = R.dentro[i]; est.dia = dn < 0 ? 1 : Math.exp(-dn / 12);
      pos.copy(R.P[i]).lerp(R.P[j], k); fw.copy(R.FC[i]).lerp(R.FC[j], k); fw.y *= .9; fw.normalize();
      /* v53.4 · confort de cámara: el cabeceo se comprime con una tangente hiperbólica hasta un máximo de 20° (la caída de 55° no te tumba la vista: lo que se siente es la bajada); por debajo de 8° apenas cambia */
      { const ph = Math.asin(cl(fw.y, -1, 1)), ap = Math.abs(ph); let q = Math.sign(ph) * cabC(ap);
        /* v53.5 · pasada 7 · en la gran caída el cabeceo se promedia en el TIEMPO (±0,6 s): la salida a la poza endereza la vista en ~1,3 s (antes 20° en 0,5 s, el tirón) y al chocar la proa se hunde un poco y rebota */
        if (i >= CAIDA.iC0 && i < CAIDA.iC1) { let sw = 0, sq = 0; for (let n = -4; n <= 4; n++) { const w = Math.exp(-n * n / 8), s2 = R.sDe(t + n * .15), i2 = cl(Math.round(s2 / R.ds), 0, R.N - 1); sq += w * -cabC(Math.max(0, -Math.asin(cl(R.FC[i2].y * .9, -1, 1))), .384); sw += w; } q = sq / sw;
          const u = t - CAIDA.tPie; if (u > -.1 && u < 1.6) q -= .085 * Math.sin(Math.PI * cl((u + .1) / 1.7, 0, 1)) * (1 - .4 * cl(u, 0, 1)); q = Math.min(q, -asomo(t)); }
        if (window.ORWILD_CONFORT) q *= .6;   /* confort: 40 % menos de cabeceo */
        if (i >= CAIDA.iC0 && i < CAIDA.iC1) pos.y += 3.2 * Math.sin(asomo(t) * (window.ORWILD_CONFORT ? .6 : 1));   /* v53.20 · pasada 11 · al asomarse la barca bascula sobre el canto del labio (la proa baja, la popa y los ojos suben): antes giraba sobre los ojos y la proa se hundía en el agua del labio, que tapaba la vista con una lámina a rayas */
        if (Math.abs(q) > .001) { const h = Math.hypot(fw.x, fw.z) || 1; fw.set(fw.x / h * Math.cos(q), Math.sin(q), fw.z / h * Math.cos(q)); } } sd.crossVectors(fw, UP).normalize(); up.crossVectors(sd, fw).normalize();
      if (t > CAIDA.tPie && t < CAIDA.tPie + 1.4) { const u = t - CAIDA.tPie; pos.y += .07 * Math.exp(-u * 3.2) * Math.sin(u * 38) + .05 * Math.exp(-u * 2) * Math.sin(u * 23 + 1); }   /* el golpe del agua: una sacudida corta que se apaga */
      /* el agua mece la barca: un poco siempre, más en los rápidos */
      const brava = za === 2 ? 1 : za === 3 ? .4 : .3, w = est.agua * (est.corre ? 1 : .6); pos.y += (Math.sin(tReloj * 1.7) * .018 + Math.sin(tReloj * 2.9 + 1) * .012) * w * (1 + brava * 2.2);
      mt.makeBasis(sd, up, v3.copy(fw).negate()); mt.setPosition(v3.copy(pos).addScaledVector(sd, OX)); est.y = pos.y;
      est.bal = (Math.sin(tReloj * 1.3 + .5) * .008 + Math.sin(tReloj * 2.3) * .005) * w * (1 + brava * 3) - est.ban; est.cab = Math.sin(tReloj * 1.9 + 2) * .006 * w * (1 + brava * 3); }
    const cerca = [];
    const M = { ctrl, dur: DUR, cfg: CFG, est, R, UG, W, C,
      avanza(dt, B) { if (fin || !listo) return; tReloj += dt; cuadro++; const corre = !pausa && !acabado; est.corre = corre; if (corre) { tt += dt; if (tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        est.t = tt; donde(tt);
        ry.makeRotationY(-yaw); rz.makeRotationZ(est.bal); mr.copy(mt).multiply(rz); rz.makeRotationX(est.cab); mr.multiply(rz).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw; UG.uInv.value.copy(mr); UG.uT.value = tReloj; ZAM.pon(tt - CAIDA.tPie, pos, fw, CAIDA.vPie || 24);   /* v53.19 · las láminas del gran chapuzón (dependen solo del reloj: se ven igual al saltar en el tiempo) */
        if (FIS) FIS.avanza(dt, tReloj, pos, fw, est.v, est.agua, pos.y - AG, corre);   /* v53.4 · las últimas poses del casco: de ahí sale cómo se aparta la vegetación y la estela */
        /* luz según se esté al sol o dentro de la gruta: exposición, niebla, luces de la barca */
        const dia = est.dia, noche = 1 - dia, kx = Math.min(1, dt * 1.6); UG.uExp.value += (mz(.42, 1.5, noche) - UG.uExp.value) * (cuadro < 3 ? 1 : kx); UG.uNb.value = mz(.0026, .0075, noche * noche); UG.uNbC.value.set(mz(.96, .012, noche), mz(1.16, .03, noche), mz(1.42, .045, noche));
        hemiC.intensity = mz(.75, .1, noche); solC.intensity = dia; v3.copy(solV).transformDirection(W.matrix); C.worldToLocal(v4.copy(v3)); solC.position.copy(v4).multiplyScalar(20); farolC.intensity = noche * 1.5 * (1 + Math.sin(tReloj * 11) * .05); grutaC.intensity = noche * .9;
        PAR.m.uniforms.uDiaP.value = mz(.12, 1, dia); if (C.userData.estela) { C.userData.estela.uniforms.uFz.value = est.agua * cl(est.v / 4.5, 0, 1.3) * (est.zona === 3 ? 0 : 1); C.userData.estela.uniforms.uDia.value = dia; }
        if (VEH) { const u = VEH.userData; u.avanza(corre ? dt : 0, est.agua > .5 ? 0 : est.v); if (u.mat) { u.mat.envMapIntensity = mz(.7, .12, noche); if (u.mat.emissiveMap) u.mat.emissiveIntensity = mz(.9, 2.4, noche); }
          /* la barca tiembla sobre el raíl y cabecea al caer al agua */ VEH.position.y = est.agua < .5 ? Math.sin(tReloj * 37) * .004 * cl(est.v / 6, 0, 1) : 0; }
        /* v50.7 · cadena de la subida: los eslabones corren a la velocidad de la barca; el trinquete marca un «clac» por diente (1,2 m), así que su ritmo es la velocidad */
        if (CAD) { const cerc = est.s > CAD.s0 - 45 && est.s < CAD.s1 + 8, eng = est.s > CAD.sg - .4 && est.s < CAD.sh + .6; if (cerc !== CAD.on) { CAD.on = cerc; CAD.vis(cerc); } if (cerc) CAD.anima(corre ? dt : 0, est.v);
          if (GAN) GAN.visible = eng; if (eng && !CAD.eng && corre && SN) { SN.engancha(); dCad = 0; } CAD.eng = eng;
          if (eng && corre && est.v > .2) { dCad += est.v * dt; if (dCad >= CAD.DIENTE) { dCad %= CAD.DIENTE; if (SN) SN.trinq(est.v, 1); } } if (SN) SN.cadena(eng && corre ? (0.035 + 0.025 * cl(est.v / 6, 0, 1)) : 0); }
        /* foco de proa: ilumina la roca por delante en la gruta */
        UG.uFocoI.value = noche * 3.4; UG.uFocoP.value.copy(pos).addScaledVector(fw, 1.6).setY(pos.y - .25); UG.uFocoD.value.copy(fw).addScaledVector(UP, -.06).normalize();
        /* luces de gruta: las seis más cercanas */
        if (noche > .01 || cuadro < 3) { cerca.length = 0; for (let i = 0; i < LUCES.length; i++) { const l = LUCES[i]; l.dq = l.p.distanceToSquared(pos); if (l.dq < 80 * 80) cerca.push(l); } cerca.sort(porCerca);
          for (let i = 0; i < 6; i++) { const l = cerca[i]; if (l) { UG.uLz.value[i].set(l.p.x, l.p.y, l.p.z, l.r); let k = l.k * (1 + (l.pulso && !window.ORWILD_CONFORT ? Math.sin(tReloj * l.pulso + l.f) * .25 : 0)); if (window.ORWILD_CONFORT) k *= Math.min(1, 1.8 / Math.max(.001, l.c[0], l.c[1], l.c[2]));   /* confort: sin parpadeo y con tope de brillo por luz */ UG.uLc.value[i].set(l.c[0] * k, l.c[1] * k, l.c[2] * k); } else { UG.uLz.value[i].set(0, -999, 0, 1); UG.uLc.value[i].set(0, 0, 0); } }
          const l0 = cerca[0]; if (l0) grutaC.color.setRGB(cl(l0.c[0], 0, 1), cl(l0.c[1], 0, 1), cl(l0.c[2], 0, 1)); }
        /* lo que queda lejos no se dibuja; dentro de la gruta, casi nada de fuera */
        { const xrPuesto = GAF || !!(op.R && op.R.xr && op.R.xr.isPresenting), alc = mz(40, 330, dia), tope = xrPuesto ? TOPE_XR : TOPE_ALC, dn = Math.min(R.dentro[est.i], R.dentro[Math.min(R.N - 1, est.i + ADELANTE)]), dentro = dn > 30, hondo = dn > HONDO;   /* v53.75 · Josep 17-12 («la vegetación crece delante de tus ojos»): lo sembrado se funde con la bruma en los últimos 55 m de su alcance, en vez de encoger */ UG.uAlcF.value = dentro ? 90 : Math.min(alc, tope);   /* v53 pasada 3 · se mira ADELANTE m por delante: el exterior se activa con la gruta aún a oscuras y no de golpe al salir (antes aparecían hasta 10 mallas grandes en t≈206,9) */ let cono = 0, fx = 0, fz = 0; const cm = op.cam;
          /* tampoco lo que queda a la espalda de quien mira (con margen de sobra) */
          if (cm && cm.matrixWorld && cuadro > 3) { v3.set(0, 0, -1).transformDirection(cm.matrixWorld).transformDirection(mr); const h = Math.hypot(v3.x, v3.z); if (h > .8) { cono = 1; fx = v3.x / h; fz = v3.z / h; } }
          for (let i = 0; i < VIS.length; i++) { const o = VIS[i], dx = o.x - pos.x, dz = o.z - pos.z, dc = Math.hypot(dx, dz), d = dc - o.r; let v = o.cueva ? (dia < .995 || d < 60) && d < 150 : !hondo && d < Math.min(o.lejos ? alc * 2.6 : o.alc ? o.alc * alc / 330 : alc, o.lejos ? tope * 2.6 : tope) && !(dentro && d > 20) && !(o.min && d < o.min);
            if (v && cono && d > 6 && dx * fx + dz * fz + o.r * 1.15 < dc * .38) v = false; if (o.q) { if (o.o.visible !== v) { o.o.visible = v; o.q.sucio = 1; } if (v && o.ter) { const n = d > LQ[2] ? 3 : d > LQ[1] ? 2 : d > LQ[0] ? 1 : 0; if (n !== o.ter.n) { o.ter.n = n; o.q.sucio = 1; } } continue; }
            o.o.visible = v; if (v && o.ter) { const n = d > 420 ? 2 : d > 240 ? 1 : 0; if (n !== o.ter.n) { o.ter.n = n; o.ter.g.setIndex(n === 2 ? o.ter.c4 : n === 1 ? o.ter.c2 : o.ter.f); } } }
          if (TQ) for (let k = 0; k < TQ.length; k++) if (TQ[k].sucio) TQ[k].rehace();
          if (!DIN_TODO) actualizaDin(pos.x, pos.y, pos.z, alc, hondo, dentro, cono, fx, fz, tope);
          if (GRU) GRU.visible = dn >= 0 || Math.min(pos.distanceTo(R.P[R.g0]), pos.distanceTo(R.P[R.g1])) < 170; }
        if (MS) { if (dt > 0) BOTE.t += dt; MS.bote = BOTE.t < 3 ? (window.ORWILD_CONFORT ? .4 : 1) * BOTE.a * Math.abs(Math.sin(BOTE.t * 8)) * Math.exp(-BOTE.t * 3.2) : 0; }
        if (GOT.m) { if (GOT.a > 0 && dt > 0) { GOT.t += dt; GOT.a = Math.max(0, GOT.a - dt * (GOT.t < .8 ? 0 : .22)); } GOT.m.visible = GOT.a > .01; GOT.m.material.uniforms.uA.value = Math.min(1, GOT.a * 1.3) * Math.min(1, GOT.t * 5); GOT.m.material.uniforms.uG.value = GOT.t; if (dt > 0) GOT.r = Math.max(0, (GOT.r || 0) - dt * .4); GOT.m.material.uniforms.uR.value = Math.min(1, (GOT.r || 0) * 1.4); }
        /* chapuzones y rocío de la propia barca */
        if (corre) { const z = est.zona, za = est.zAnt; if (za >= 0 && z !== za) { if ((z === 1 || z === 2) && (za === 0 || za === 5)) { if (SN) SN.chapa(.9, 1.05);   /* v53.19 · P8 · sin las tres nubes de rocío de salpica() (radio de hasta 6 m delante del visor: el velo blanco que volvía fantasma la barca); la salpicadura la dibuja entrada() en las escenas */   /* p7 · menos bruma (la salpicadura de verdad la dibuja entrada() en las escenas: abanicos, cortinas y anillos) */ if (SN) SN.chof(1.5, 0); BOTE.t = 0; BOTE.a = .09; moja(.3); }
              if (z === 1 && za === 3) { splax(pos, fw, sd, est.v); BOTE.t = 0; BOTE.a = .15; moja(1); GOT.r = 1; }
              if ((z === 0 || z === 5) && za !== 0 && za !== 5 && SN) SN.clac(); } est.zAnt = z;
          if (est.agua > .5 && est.v > 3 && Math.random() < dt * est.v * (z === 2 ? 6 : 3.2)) { const lado = Math.random() < .5 ? -1 : 1; v3.copy(pos).addScaledVector(fw, 2.4 + Math.random()).addScaledVector(sd, lado * (.5 + Math.random() * .5)).setY(pos.y - AG + .05); v4.copy(fw).multiplyScalar(est.v * .5).addScaledVector(sd, lado * (1 + Math.random() * 2)).setY(1.2 + Math.random() * (z === 2 ? 3.2 : 1.6)); PAR.emite({ p: v3, w: v4, d: .5 + Math.random() * .4, g: 9.8, r0: .16, r1: .5, c: BLANCO, a: .85 }); }
          { if (tt < CAIDA.tPie - 1) CAIDA.sono = 0; if (!CAIDA.sono && tt >= CAIDA.tPie && tt < CAIDA.tPie + .6 && SN) { CAIDA.sono = 1; SN.zambo(); SN.chof(2.2, 0); SN.chapa(1.6, .8); }   /* v53.75 · Josep 17-12 «en la bajada no hay splash fuerte en su momento»: el chapuzón suena justo cuando la proa toca la poza (antes al cambiar de zona, con retraso) */
          const u = tt - CAIDA.tPie; if (u > 0 && u < 1.3) olaProa(dt, u, pos, fw, sd, est.v); }
          if (z === 3 && pos.y < 30 && pos.y > 22 && !GOT.cas) { GOT.cas = 1; moja(.6); } if (z !== 3) GOT.cas = 0;   /* v53.4 · el rocío de la cortina moja el visor a media caída (v53.5 · más: vas pegado a ella) */
          { const ac = CAIDA.aDe(pos.x, pos.z); if (ac > -.5 && ac < 1.6 && pos.y > ALTO && !GOT.lab) { GOT.lab = 1; moja(.42); } if (ac < -6) GOT.lab = 0; }   /* v53.5 · asomado al labio, el rocío que sube del abismo ya salpica */
          if (z === 3) { for (let k = 0; k < 3; k++) { v3.copy(pos).addScaledVector(fw, 2 + Math.random() * 3).addScaledVector(sd, (Math.random() - .5) * 5).setY(pos.y - AG + .2); v4.copy(fw).multiplyScalar(est.v * .7).setY(fw.y * est.v * .7 + 1 + Math.random() * 2).addScaledVector(sd, (Math.random() - .5) * 3); PAR.emite({ p: v3, w: v4, d: .6, g: 6, r0: .3, r1: 1.2, c: BLANCO, a: .5 }); } }
          while (iEv < EV.length && EV[iEv].t <= tt) { try { EV[iEv].fn(); } catch (e) { console.warn(e); } iEv++; } }
        /* v53.4 · zoom ligero (solo en pantalla; en las gafas no se toca la óptica): en el labio la vista se cierra 4° (la poza parece más honda) y en la caída se abre hasta 6° con la velocidad */
        { const cm = op.cam; if (cm && cm.isPerspectiveCamera && !(op.R && op.R.xr && op.R.xr.isPresenting)) { if (FOV.b === null || Math.abs(cm.fov - (FOV.b + FOV.o)) > .05) FOV.b = cm.fov - FOV.o;
            const a = CAIDA.aDe(pos.x, pos.z), en_ = Math.abs(CAIDA.bDe(pos.x, pos.z)) < 20 && Math.abs(pos.y - ALTO - AG) < 3, obj = !en_ ? 0 : a > -10 && a < CAIDA.A0 + 2 ? -4 * ss(-10, -2, a) * (1 - ss(CAIDA.A0 - 1, CAIDA.A0 + 2, a)) : est.zona === 3 ? 6 * cl((est.v - 6) / 16, 0, 1) : 0;
            FOV.o += (obj - FOV.o) * Math.min(1, dt * 2.2); if (Math.abs(FOV.o) < .01 && obj === 0) FOV.o = 0; cm.fov = FOV.b + FOV.o; cm.updateProjectionMatrix(); } }
        if (FIS) FIS.antes();
        if (ESC) ESC.avanza(est, corre ? dt : 0, tt, tReloj, B);
        if (FUS) FUS.guarda();   /* v53.21 · comprueba que las fuentes de las mallas fundidas siguen quietas */
        if (FIS) FIS.despues(dt, pos, fw);   /* v53.4 · animales que se apartan de la barca */
        PAR.avanza(corre ? dt : 0); CHI.avanza(corre ? dt : 0); DRO.avanza(corre ? dt : 0); GOR.avanza(corre ? dt : 0);
        /* Mevi */
        if (MV) { MV.avanza(dt); if (MS) { MS.inclina = -est.ban * .5; MS.posa(dt); }
          if (corre && iHito < HITOS.length && tt >= HITOS[iHito][0]) { const h = HITOS[iHito++]; if (!MS) MV.gesto(h[1]); cuenta = 5; }
          else if (corre && !MS && (cuenta -= dt) < 0) { cuenta = 6 + Math.random() * 3; MV.gesto(['feliz', 'contenta', 'asiente', 'rie', 'mira'][Math.floor(Math.random() * 5)]); } }
        /* sonido */
        if (SN) { const vivo = corre ? 1 : 0, rapido = cl(est.v / 12, 0, 1); SN.agua(est.agua * vivo * (.012 + .03 * cl(est.v / 6, 0, 1) + (est.zona === 2 ? .03 : 0)), 700 + est.v * 90); SN.rodar((1 - est.agua) * vivo * (.04 + .22 * rapido), rapido);   /* v52.3 · -8 dB: junto a la cadena y la nueva rodadura tapaba la música */ SN.viento(vivo * rapido * rapido * .16 * dia, 380 + est.v * 30);
          if (SN.fon) SN.fon.tick(dt, corre ? .8 * Math.max(ss(19, 22, tt) * (1 - ss(57, 60, tt)), ss(154, 157, tt) * (1 - ss(211, 214, tt))) : 0);   /* v52.3 · huecos de efectos medidos (<-45 dBFS >3 s): remanso del río, rápidos y gruta: goteo y aire de sala */
          if (SN.fin) SN.fin(acabado);
          if (SN.rodC) SN.rodC.tick(dt, { v: est.v, s: est.s, fx: est.fw.x, fz: est.fw.z, pausa: !corre, aire: est.agua, suelo: { grava: (1 - est.agua) * .75 }, tunel: est.zona === 3 ? .7 : 0 });
          const dc = Math.hypot(pos.x - CAIDA.cx, pos.z - CAIDA.cz, (pos.y - 16) * .5), kc = ss(260, 22, dc); const aC2 = CAIDA.aDe(pos.x, pos.z), cuelga = ss(-14, -1, aC2) * (1 - ss(6, 14, aC2)) * (pos.y > ALTO - 4 ? 1 : 0); SN.cascada(vivo * (.03 + .13 * kc * kc) * dia * (est.zona === 3 ? 1.25 : 1) * (1 + .45 * cuelga), 500 + 1700 * kc + 500 * cuelga); }   /* v53.5 · colgado en el labio el rugido sube y se abre (el abismo «suena» antes de verse entero) */   /* v53.4 · rugido creciente: grave y lejano en los rápidos, pleno y brillante en el labio y en la caída */ },
      recentra(a) { yaw = a; },
      /* para la música y las pruebas: segundos del viaje en cada momento */
      tiempos() { const o = {}; [['rampa', 2.9], ['rio', 3.2], ['idolo', 6.6], ['cocodrilos', 8.8], ['cadena', 10.0], ['cima', 14.0], ['copas', 14.4], ['rapidos', 17.9], ['borde', 21.0], ['caida', 21.6], ['chapuzon', 23.75], ['laguna', 24.6], ['bahia', 26.6], ['galeon', 27.4], ['boca', 30.5], ['tesoro', 31.6], ['kraken', 32.7], ['salida', 34.7], ['velo', 35.3], ['llegada', 37.6]].forEach(q2 => { o[q2[0]] = Math.round(tK(q2[1]) * 10) / 10; }); o.dur = Math.round(DUR * 10) / 10; return o; },
      quita() { fin = true; if (op.cam && FOV.b !== null) { op.cam.fov = FOV.b; op.cam.updateProjectionMatrix(); } if (GOT.m && GOT.m.parent) GOT.m.parent.remove(GOT.m); if (MV) MV.quita(); if (SN) SN.para(); SN = null; if (ESC && ESC.quita) try { ESC.quita(); } catch (e) { console.warn('WILD WATERS · quita escenas', e); } if (VEH && VEH.userData.quita) try { VEH.userData.quita(); } catch (e) { console.warn('WILD WATERS · quita vehículo', e); } if (window.ORDEBUG) { if (window.ORWILD_M === M) window.ORWILD_M = null; window.ORWILD_ZAM = null; }
        S.remove(W, C); S.background = fondoAntes || null; S.fog = nieblaAntes || null; const ya = new Set(); VIS.forEach(v => { if (v.ter) [v.ter.f, v.ter.c2, v.ter.c4].forEach(ix => { if (ix) { v.ter.g.setIndex(ix); v.ter.g.dispose(); } }); }); [W, C].forEach(G0 => G0.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); m.dispose(); } }); }));
        geos.forEach(g => { if (!ya.has(g)) g.dispose(); }); mats.forEach(m => { if (!ya.has(m)) m.dispose(); }); tira.forEach(x => { try { x.dispose(); } catch (e) { console.warn('WILD WATERS · libera', e); } }); } };
    ctrl.play(); if (window.ORDEBUG) window.ORWILD_M = M;   /* para las pruebas */
    return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === ID ? monta(S, op) : montaAntes(id, S, op);
  ORMUNDOS.lista.push({ id: ID, titulo: 'WILD WATERS', sub: 'LA GRUTA DEL KRAKEN', poster: poster() });
  ORMUNDOS.wildwaters = { monta, CFG, RUTA, recorrido };
})();
