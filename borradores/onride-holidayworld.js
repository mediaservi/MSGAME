/* OnRide · HOLIDAY WORLD — la mansión encantada y las puertas de las fiestas, en un caldero encantado SIN VÍA (se desliza libre, gira solo hacia cada escena, sube y cae) con Mevi a tu lado (v45.7) · mediaservi.com · GPL-3.0
   Un tren de la bruja de calidad: sales de la estación (el vestíbulo de una mansión encantada), recorres la galería de retratos y el salón de baile de los
   fantasmas, cruzas el cementerio y el huerto de calabazas y llegas a la SALA DE LAS PUERTAS, una rotonda de ocho lados con una puerta para cada fiesta.
   Detrás de cada puerta hay un mundo: NAVIDAD (pueblo nevado), PASCUA (pradera de huevos pintados), SAN VALENTÍN (el lago de los corazones),
   SAN PATRICIO (colinas verdes, arcoíris y la olla de oro), la COSECHA (el gran banquete de otoño) y la NOCHE DE FUEGOS (la plaza en fiestas),
   y de ahí se vuelve a la mansión por la verja principal. Circuito cerrado: el final es el principio.
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('holidayworld', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Cómo se mueve: el mundo entero (W) se coloca con la inversa del asiento; el caldero y Mevi (C) van pegados a la cabeza.
   RECORRIDO: tabla RUTA (x, altura de los ojos, z) con etiquetas (KP) y velocidades (VEL). Todo se coloca «en la etiqueta»: R.sK('lago+12') (metros),
   R.tK(…) (segundo) y R.en(s, lateral, altura sobre el suelo). ZONAS: cada mundo es un grupo que solo se enseña cuando toca; entre dos mundos hay un portal
   (túnel con puertas que se abren) donde la niebla se cierra en negro y cambian el cielo y las luces.
   El decorado y la vida están en onride-holidayworld-escenas.js (lo carga este archivo). Recursos en packs/onride/holidayworld/ (personajes con esqueleto,
   atrezo y texturas, todo de licencia libre: ver CREDITOS.md). VEHÍCULO: ORMUNDOS.vehiculo(T, 'holidayworld'). Pruebas: fuentes/onride-holidayworld/LEEME.md. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '48.2', ID = 'holidayworld', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const semilla = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const CFG = { vehiculo: ID, espera: 5, OJO: 1.45, GALIBO: { lado: 1.25, alto: 2.3 } };

  /* ---------- el recorrido: [x, altura de los ojos, z] con etiquetas ---------- */
  const RUTA = [], KP = {}, E = CFG.OJO;
  const pon = (x, y, z, et) => { if (et) KP[et] = RUTA.length; RUTA.push([x, y, z]); };
  const arco = (cx, cz, r, a0, a1, n, y0, y1, et) => { for (let i = 1; i <= n; i++) { const f = i / n, a = (a0 + (a1 - a0) * f) * RAD; pon(cx + r * Math.cos(a), y0 + (y1 - y0) * f, cz + r * Math.sin(a), i === n ? et : null); } };
  const SALA = { x: 206, z: -82, r: 10, R: 15.5 };
  /* la mansión: estación, galería de retratos y salón de baile */
  pon(0, E, 0, 'est'); pon(0, E, -15, 'sale'); pon(0, E, -32, 'galeria'); pon(0, E, -48); pon(0, E, -62, 'baile'); arco(20, -62, 20, 180, 270, 3, E, E); pon(35, E, -82, 'jardin');
  /* el cementerio y el huerto de calabazas */
  pon(50, E + .5, -84); pon(68, E + 2, -92, 'tumbas'); pon(88, E + .8, -84); pon(106, E + 2.4, -74, 'arbol'); pon(124, E + .7, -80); pon(142, E, -84, 'calabazas'); pon(160, E, -82); pon(172, E, -82); pon(184, E, -82, 'cripta');
  /* la sala de las puertas: tres cuartos de vuelta y salida por la puerta de la Navidad */
  arco(SALA.x, SALA.z, SALA.r, 196, 400, 7, E, E, 'ronda'); pon(211.6, E, -68.5); pon(210.4, E, -58.6, 'pNavidad');
  /* Navidad */
  pon(209.6, E, -48); pon(206, E + .4, -32, 'pueblo'); pon(213, E + 1.5, -14); pon(220, E + 4, 8, 'tren'); pon(222, E + 7, 30, 'colina'); pon(215, E + 8, 46); pon(207, E + 4.2, 62, 'trineo'); pon(208, E + .6, 80); pon(212, E, 100);
  arco(192, 100, 20, 0, 90, 3, E, E); pon(182, E, 120, 'pPascua');
  /* Pascua */
  pon(166, E + .6, 123); pon(148, E + 1.8, 116, 'huevos'); pon(130, E + .5, 123); pon(113, E, 120); pon(98, E, 120, 'pValentin');
  /* San Valentín */
  pon(82, E, 118); pon(62, E, 124, 'lago'); pon(42, E, 116); pon(22, E, 120, 'cenador'); pon(6, E, 120); pon(-8, E, 120, 'pPatricio');
  /* San Patricio */
  pon(-24, E + .8, 122); pon(-44, E + 4.2, 114, 'arcoiris'); pon(-64, E + 1.4, 122); pon(-84, E + .4, 126, 'olla'); pon(-100, E, 123); pon(-110, E, 120); arco(-110, 100, 20, 90, 180, 3, E, E); pon(-130, E, 87, 'pCosecha');
  /* la cosecha */
  pon(-130, E, 73); pon(-125, E + .4, 58, 'banquete'); pon(-134, E, 42); pon(-130, E, 28); arco(-110, 28, 20, 180, 270, 3, E, E); pon(-95, E, 8, 'pFuegos');
  /* la noche de fuegos y la vuelta a la mansión */
  pon(-80, E + .4, 6); pon(-62, E + .8, 13, 'plaza'); pon(-44, E + 1.2, 29, 'cumbre'); pon(-25, E + 1, 45); pon(-10, E + .6, 49); pon(0, E + .2, 41); pon(0, E, 27, 'verja'); pon(0, E, 13, 'freno');
  /* velocidad deseada (m/s) en cada etiqueta; entre medias, lineal */
  const VEL = [['est', 2.4], ['galeria', 3], ['baile', 3.2], ['baile+6', 2], ['baile+15', 2], ['jardin-17', 3], ['jardin', 3.8], ['tumbas', 5.2], ['arbol', 5.6], ['calabazas', 4.4], ['cripta', 3.6], ['ronda', 3.3], ['pNavidad', 3.6], ['pueblo', 4.6], ['tren', 4.6], ['colina', 3.8], ['colina+14', 4.2], ['trineo', 11],
    ['trineo+22', 8], ['pPascua', 4.6], ['huevos', 5], ['pValentin', 3.9], ['lago', 3.4], ['cenador', 3.2], ['pPatricio', 4.2], ['arcoiris', 6.4], ['olla', 4.2], ['pCosecha', 4.4], ['banquete', 3.4], ['pFuegos', 4.6], ['plaza-8', 4.4], ['plaza+1.5', .7], ['plaza+5', .6], ['plaza+8', 3], ['cumbre', 3.2], ['cumbre+8', 4], ['cumbre+12', 9], ['cumbre+19', 5.5], ['verja', 5.4], ['freno', 3.4], ['fin', .3]];
  /* TRACKLESS · hacia dónde mira el caldero respecto a su rumbo (grados, + = a la derecha) en cada punto; entre medias gira suave */
  const GIRO = [['est', 0], ['est+6', 35], ['sale-3', -40], ['sale+6', 0], ['galeria-10', -55], ['galeria-4', -55], ['galeria+1', 300], ['galeria+7', 395], ['galeria+12', 360], ['baile-4', 360], ['baile+4', 395], ['baile+16', 440], ['jardin-18', 420], ['jardin-9', 360], ['jardin+8', 360],
    ['tumbas-20', 335], ['tumbas-6', 395], ['tumbas+6', 300], ['tumbas+18', 390], ['tumbas+30', 360], ['arbol-12', 410], ['arbol+6', 400], ['calabazas-20', 320], ['calabazas-6', 395], ['calabazas+8', 360], ['cripta+8', 360], ['cripta+16', 290], ['ronda-8', 285], ['ronda', 330], ['pNavidad-8', 360], ['pNavidad+8', 360],
    ['pueblo-10', 320], ['pueblo+8', 400], ['tren-8', 330], ['tren+10', 395], ['colina', 360], ['trineo+30', 360], ['pPascua-8', 360], ['pPascua+8', 360], ['huevos-16', 405], ['huevos', 320], ['huevos+16', 380], ['pValentin-8', 360], ['pValentin+8', 360], ['lago-18', 300], ['lago+4', 285], ['lago+16', 420], ['cenador-4', 435], ['cenador+10', 360], ['pPatricio+8', 360],
    ['arcoiris-16', 400], ['arcoiris+4', 330], ['olla-12', 300], ['olla+4', 410], ['olla+14', 720], ['pCosecha-8', 720], ['pCosecha+8', 720], ['banquete-12', 770], ['banquete+6', 790], ['banquete+16', 690], ['pFuegos-12', 720], ['pFuegos+8', 720], ['plaza-12', 680], ['plaza+3', 720], ['plaza+5', 1080], ['cumbre', 1050], ['cumbre+16', 1080], ['fin', 1080]];
  /* ascensores y caídas: metros de más sobre el suelo en cada punto */
  const ALZA = [['est', 0], ['baile+6', 0], ['baile+15', 3.2], ['jardin-17', 3.2], ['jardin-8', 0], ['plaza+2', 0], ['plaza+5', 10], ['cumbre+8', 10], ['cumbre+17', 0], ['fin', 0]];
  /* los mundos: [id, etiqueta donde empieza]. El último tramo (desde la verja) vuelve a ser la mansión */
  const ZONAS = [['mansion', 'est'], ['cementerio', 'jardin'], ['puertas', 'cripta'], ['navidad', 'pNavidad'], ['pascua', 'pPascua'], ['valentin', 'pValentin'], ['patricio', 'pPatricio'], ['cosecha', 'pCosecha'], ['fuegos', 'pFuegos'], ['mansion', 'verja']];
  /* ambiente de cada mundo: cielo (arriba, horizonte), niebla [color, cerca, lejos], luz de ambiente [cielo, suelo, fuerza], sol o luna [color, fuerza, x, y, z], estrellas y luna (0–1) */
  const AMB = {
    mansion: { cielo: [0x05040c, 0x120a1e], nb: [0x0a0612, 9, 62], he: [0x6a5a9a, 0x2a1a12, .34], so: [0xb9a8ff, .12, -.3, 1, .4], es: 0, lu: 0, far: [0xffb060, 1.0] },
    cementerio: { cielo: [0x070a1e, 0x2a1f4a], nb: [0x1a1634, 14, 105], he: [0x6f7fd0, 0x1a2418, .6], so: [0xa9c4ff, .75, .5, .8, -.35], es: 1, lu: 1, far: [0xff9a3c, .9] },
    puertas: { cielo: [0x04030a, 0x0e0818], nb: [0x0b0714, 10, 70], he: [0x8a7ac0, 0x2a1c14, .4], so: [0xd0c0ff, .12, 0, 1, 0], es: 0, lu: 0, far: [0xffc070, 1.0] },
    navidad: { cielo: [0x0a1436, 0x35508f], nb: [0x2c4274, 22, 170], he: [0x9fc0ff, 0x5a6c96, .78], so: [0xcfe0ff, .7, -.5, .9, .2], es: 1, lu: .7, far: [0xffd9a0, .8] },
    pascua: { cielo: [0x4f9fe8, 0xd9f0ff], nb: [0xcfeaff, 40, 230], he: [0xffffff, 0x8fc070, .95], so: [0xfff4d6, 1.05, .5, 1, .3], es: 0, lu: 0, far: [0xfff2c0, .35] },
    valentin: { cielo: [0x3a1a5c, 0xff8fb0], nb: [0xc8689a, 20, 150], he: [0xffb0d0, 0x5a2a5a, .8], so: [0xffc0a0, .7, -.6, .5, -.3], es: .5, lu: 0, far: [0xff9ac0, .9] },
    patricio: { cielo: [0x3f93d8, 0xc8f2d0], nb: [0xbfe8c8, 36, 220], he: [0xf0ffe8, 0x4f9040, .95], so: [0xfff6c8, 1.0, -.4, 1, -.3], es: 0, lu: 0, far: [0xffe070, .5] },
    cosecha: { cielo: [0x8a4a2a, 0xffc070], nb: [0xe8a060, 24, 160], he: [0xffd9a0, 0x6a4020, .85], so: [0xffb060, 1.0, .7, .45, .2], es: 0, lu: 0, far: [0xffb050, .8] },
    fuegos: { cielo: [0x02030f, 0x101a3c], nb: [0x0c1230, 26, 190], he: [0x7080c8, 0x241c30, .6], so: [0x9fb0ff, .45, .3, 1, .5], es: 1, lu: .4, far: [0xffb060, 1.0] }
  };

  function recorrido(T) { const cur = new T.CatmullRomCurve3(RUTA.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'); cur.arcLengthDivisions = 6000; const L = cur.getLength(), N = Math.round(L * 2), ds = L / N, P = [], F = [];
    for (let i = 0; i < N; i++) P.push(cur.getPointAt(i / N));
    for (let i = 0; i < N; i++) F.push(P[(i + 2) % N].clone().sub(P[(i - 2 + N) % N]).normalize());
    const iPt = RUTA.map((q, k) => { if (k === 0) return 0; let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = (P[i].x - q[0]) ** 2 + (P[i].z - q[2]) ** 2 + (P[i].y - q[1]) ** 2 * 9; if (d < bd) { bd = d; b = i; } } return b; });
    /* 'lago' → metros; admite 'lago+12', 'fin' y números */
    const sK = e => { if (typeof e === 'number') return e; if (e === 'fin') return L; const m = /^([a-zA-Z0-9]+)([+-][\d.]+)?$/.exec(e); if (!m || KP[m[1]] === undefined) throw new Error('etiqueta ' + e); return iPt[KP[m[1]]] * ds + (m[2] ? parseFloat(m[2]) : 0); };
    const tab = VEL.map(v => [sK(v[0]), v[1]]), vDes = s => { for (let k = 1; k < tab.length; k++) if (s <= tab[k][0]) return mz(tab[k - 1][1], tab[k][1], cl((s - tab[k - 1][0]) / Math.max(.01, tab[k][0] - tab[k - 1][0]), 0, 1)); return tab[tab.length - 1][1]; };
    const V = new Float32Array(N + 1); for (let i = 0; i <= N; i++) V[i] = vDes(i * ds);
    V[0] = .3; for (let i = 1; i <= N; i++) V[i] = Math.min(V[i], Math.sqrt(V[i - 1] * V[i - 1] + 2 * 1.6 * ds));
    V[N] = .25; for (let i = N - 1; i >= 0; i--) V[i] = Math.min(V[i], Math.sqrt(V[i + 1] * V[i + 1] + 2 * 2 * ds));
    const tAc = new Float32Array(N + 1); tAc[0] = CFG.espera; for (let i = 0; i < N; i++) tAc[i + 1] = tAc[i] + ds / ((V[i] + V[i + 1]) / 2);
    /* marcos: derecha horizontal y arriba perpendicular a la vía; peralte suave en las curvas */
    const UPW = new T.Vector3(0, 1, 0), SD = [], b0 = new Float32Array(N), ban = new Float32Array(N);
    for (let i = 0; i < N; i++) SD.push(new T.Vector3().crossVectors(F[i], UPW).normalize());
    for (let i = 0; i < N; i++) { const fa = F[(i - 8 + N) % N], fb = F[(i + 8) % N], k = fb.clone().sub(fa).dot(SD[i]) / (16 * ds); b0[i] = cl(Math.atan(V[i] * V[i] * k / 9.81), -.3, .3); }
    for (let i = 0; i < N; i++) { let s = 0; for (let j = -24; j <= 24; j++) s += b0[(i + j + N) % N]; ban[i] = s / 49; }
    const sd = new T.Vector3(), pt = new T.Vector3();
    const tramo = tb => { const q = tb.map(v => [sK(v[0]), v[1]]); return s => { if (s <= q[0][0]) return q[0][1]; for (let k = 1; k < q.length; k++) if (s <= q[k][0]) { const t = cl((s - q[k - 1][0]) / Math.max(.01, q[k][0] - q[k - 1][0]), 0, 1); return mz(q[k - 1][1], q[k][1], t * t * (3 - 2 * t)); } return q[q.length - 1][1]; }; };
    const R = { L, N, ds, P, F, SD, V, tAc, ban, sK, giro: tramo(GIRO), alza: tramo(ALZA), dur: tAc[N] + 1.5,
      tDe(s) { const f = cl(s / ds, 0, N - .001), i = Math.floor(f); return mz(tAc[i], tAc[i + 1], f - i); }, tK(e) { return R.tDe(sK(e)); },
      sDe(t) { if (t <= tAc[0]) return 0; if (t >= tAc[N]) return L; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tAc[m] <= t) lo = m; else hi = m; } return (lo + (t - tAc[lo]) / Math.max(1e-6, tAc[lo + 1] - tAc[lo])) * ds; },
      /* punto junto al recorrido: s metros (o etiqueta), «lat» metros a la derecha (negativo = izquierda) y «h» metros sobre el SUELO de la vía */
      en(s, lat, h, sal) { s = sK(s); const f = (((s / ds) % N) + N) % N, i = Math.floor(f), j = (i + 1) % N, k = f - i, o = sal || new T.Vector3(); o.copy(P[i]).lerp(P[j], k); sd.copy(SD[i]).lerp(SD[j], k).normalize(); o.addScaledVector(sd, lat || 0); o.y += (h || 0) - E; return o; },
      suelo(s) { return R.en(s, 0, 0, pt).y; },
      rumbo(s) { const i = Math.floor((((sK(s) / ds) % N) + N) % N); return Math.atan2(-F[i].x, -F[i].z); },
      /* distancia en planta al recorrido, altura del suelo de la vía y metro más cercanos (entre s0 y s1 si se dan) */
      cerca(x, z, s0, s1) { let d = 1e9, b = 0; const i0 = s0 === undefined ? 0 : Math.max(0, Math.floor(s0 / ds)), i1 = s1 === undefined ? N : Math.min(N, Math.ceil(s1 / ds)); for (let i = i0; i < i1; i += 2) { const q = (P[i].x - x) ** 2 + (P[i].z - z) ** 2; if (q < d) { d = q; b = i; } } return [Math.sqrt(d), P[b].y - E, b * ds]; } };
    return R; }

  /* ---------- geometría: unir piezas con color por vértice, coordenadas de textura en metros ---------- */
  function utiles(T) {
    const V3 = (x, y, z) => new T.Vector3(x, y, z), o3 = new T.Object3D(), cT = new T.Color();
    const B = (w, h, d) => new T.BoxGeometry(w, h, d), CI = (r1, r2, h, n, ab) => new T.CylinderGeometry(r1, r2, h, n || 16, 1, !!ab), ES = (r, a, b) => new T.SphereGeometry(r, a || 20, b || 14), CO = (r, h, n) => new T.ConeGeometry(r, h, n || 16);
    const TO = (r, t, a, b, arc) => new T.TorusGeometry(r, t, a || 10, b || 32, arc === undefined ? TAU : arc), LA = (pts, n) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 24);
    const tubo = (pts, r, n, seg, cerr) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(p[0], p[1], p[2])), !!cerr), seg || pts.length * 6, r, n || 8, !!cerr);
    const forma = (pts, hondo, bisel) => { const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); return new T.ExtrudeGeometry(sh, { depth: hondo, bevelEnabled: !!bisel, bevelSize: bisel || 0, bevelThickness: bisel || 0, bevelSegments: 3, curveSegments: 16 }); };
    /* une([[geometría, color, colocar(o3)?, { uv: metros por baldosa }], …]) → una sola geometría con color por vértice */
    function une(piezas) { let n = 0; const gs = piezas.map(p => { let g = p[0].index ? p[0].toNonIndexed() : p[0].clone(); o3.position.set(0, 0, 0); o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); if (p[2]) p[2](o3); o3.updateMatrix(); g.applyMatrix4(o3.matrix); if (o3.matrix.determinant() < 0) { const a = g.attributes.position.array, nn = g.attributes.normal.array, u = g.attributes.uv && g.attributes.uv.array; for (let i = 0; i < a.length; i += 9) { for (let k = 0; k < 3; k++) { let t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; t = nn[i + 3 + k]; nn[i + 3 + k] = nn[i + 6 + k]; nn[i + 6 + k] = t; } if (u) { const j = i / 9 * 6; for (let k = 0; k < 2; k++) { const t = u[j + 2 + k]; u[j + 2 + k] = u[j + 4 + k]; u[j + 4 + k] = t; } } } }
        if (p[3] && p[3].uv) uvCaja(g, p[3].uv); n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3); let k = 0;
      gs.forEach((g, i) => { const c = piezas[i][1]; if (c && c.isColor) cT.copy(c); else cT.set(c === undefined || c === null ? 0xffffff : c).convertSRGBToLinear(); const m = g.attributes.position.count; pos.set(g.attributes.position.array, k * 3); nor.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, k * 2);
        for (let j = 0; j < m; j++) { col[(k + j) * 3] = cT.r; col[(k + j) * 3 + 1] = cT.g; col[(k + j) * 3 + 2] = cT.b; } k += m; g.dispose(); });
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setAttribute('color', new T.BufferAttribute(col, 3)); return G; }
    /* textura en metros: proyecta por la cara dominante de cada triángulo */
    function uvCaja(g, m) { const p = g.attributes.position, nn = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const ax = Math.abs(nn.getX(i)), ay = Math.abs(nn.getY(i)), az = Math.abs(nn.getZ(i)); let a, b; if (ay >= ax && ay >= az) { a = p.getX(i); b = p.getZ(i); } else if (ax >= az) { a = p.getZ(i); b = p.getY(i); } else { a = p.getX(i); b = p.getY(i); } u[i * 2] = a / m; u[i * 2 + 1] = b / m; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g; }
    const suave = g => { g.computeVertexNormals(); return g; };
    return { V3, o3, B, CI, ES, CO, TO, LA, tubo, forma, une, uvCaja, suave }; }

  const carga = (raiz, src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });

  /* póster de reserva (el cartel oficial lo pone onride.html) */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#0a0620'); g.addColorStop(.6, '#3a1f6a'); g.addColorStop(1, '#ff8a2a'); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    x.fillStyle = '#fff3c0'; x.beginPath(); x.arc(380, 70, 34, 0, TAU); x.fill(); x.fillStyle = '#0b0714'; x.beginPath(); x.moveTo(0, 280); x.lineTo(0, 200); x.lineTo(90, 200); x.lineTo(90, 120); x.lineTo(120, 70); x.lineTo(150, 120); x.lineTo(150, 170); x.lineTo(230, 170); x.lineTo(230, 100); x.lineTo(255, 60); x.lineTo(280, 100); x.lineTo(280, 190); x.lineTo(480, 215); x.lineTo(480, 280); x.fill();
    x.fillStyle = '#ffb23a'; [[105, 150], [245, 130], [190, 200]].forEach(p => x.fillRect(p[0], p[1], 14, 20)); x.fillStyle = '#ff8a1c'; x.beginPath(); x.ellipse(360, 236, 40, 30, 0, 0, TAU); x.fill(); x.fillStyle = '#ffe680'; x.beginPath(); x.moveTo(342, 226); x.lineTo(354, 226); x.lineTo(348, 216); x.fill(); x.beginPath(); x.moveTo(366, 226); x.lineTo(378, 226); x.lineTo(372, 216); x.fill(); x.fillRect(344, 240, 32, 6);
    x.font = '900 40px "Arial Black", sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffe7b0'; x.fillText('HOLIDAY WORLD', 240, 44); return cv; }

  /* ================================================================================================================== */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', PK = raiz + 'packs/onride/' + ID + '/', q = '?v=' + VER, U = utiles(T), { V3, o3, B, CI, ES, LA, TO, une, uvCaja } = U;
    const R = recorrido(T), DUR = R.dur, rnd = semilla(20261208), tira = [];
    const W = new T.Group(), C = new T.Group(); W.matrixAutoUpdate = false; S.add(W, C); W.visible = false; C.visible = false;
    const fondoAntes = S.background, nieblaAntes = S.fog; S.background = new T.Color(0x000000); S.fog = new T.Fog(0x000000, 8, 60);
    let fin = false, listo = false, pausa = true, quiere = false, acabado = false, tt = 0, tReloj = 0, tVivo = 0, yaw = 0, OX = .27, VEH = null, MV = null, MS = null, SN = null;

    /* ---------- zonas ---------- */
    const Z = {}, ZL = []; ZONAS.forEach((z, k) => { const s0 = R.sK(z[1]), s1 = k + 1 < ZONAS.length ? R.sK(ZONAS[k + 1][1]) : R.L; if (!Z[z[0]]) { const g = new T.Group(); g.name = z[0]; g.visible = false; W.add(g); Z[z[0]] = { id: z[0], g, tramos: [], ani: [], luces: [], halos: [], act: [], amb: AMB[z[0]], vis: false }; } Z[z[0]].tramos.push([s0, s1]); ZL.push({ z: Z[z[0]], s0, s1 }); });
    const PORT = ZL.slice(1).map(t => t.s0);   /* metros de cada portal */
    const zonaDe = s => { for (let k = ZL.length - 1; k >= 0; k--) if (s >= ZL[k].s0) return ZL[k]; return ZL[0]; };

    /* ---------- texturas y materiales ---------- */
    const TL = new T.TextureLoader(), TX = {}, MATS = {}, pend = [];
    const tx = (n, srgb) => { if (TX[n]) return TX[n]; const t = TL.load(PK + 'tex/' + n + '.jpg' + q); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (srgb) t.encoding = T.sRGBEncoding; TX[n] = t; tira.push(t); return t; };
    const lienzo = (w, h, f, o) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (o && o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; tira.push(t); return t; };
    /* mat('piedra') o mat({ tex, color, rough, metal, emis, emisInt, vcol, lado, transp, opac, map, emisMap, plano, suma }) */
    const TEXS = { piedra: 1, muro: 1, losas: 1, parquet: 1, papel: 1, tablas: 1, nieve: 1, hierba: 1, hojas: 1, adoquin: 1, tierra: 1, pizarra: 1, corteza: 1, terciopelo: 1, paja: 1, yeso: 1 };
    function mat(o) { if (typeof o === 'string') o = { tex: o }; const k = JSON.stringify(o, (a, b) => b && b.isTexture ? 'tx' + b.id : b); if (MATS[k]) return MATS[k];
      const p = { color: o.color === undefined ? 0xffffff : o.color, roughness: o.rough === undefined ? .85 : o.rough, metalness: o.metal || 0, vertexColors: o.vcol !== false, side: o.lado === 2 ? T.DoubleSide : o.lado === 1 ? T.BackSide : T.FrontSide };
      if (o.tex) { p.map = tx(o.tex + '_c', true); if (!o.sinNormal) { p.normalMap = tx(o.tex + '_n'); p.normalScale = new T.Vector2(o.rel || 1, o.rel || 1); } } if (o.map) p.map = o.map;
      if (o.emis !== undefined) { p.emissive = o.emis; p.emissiveIntensity = o.emisInt === undefined ? 1 : o.emisInt; } if (o.emisMap) { p.emissiveMap = o.emisMap; if (o.emis === undefined) p.emissive = 0xffffff; }
      if (o.transp) { p.transparent = true; p.opacity = o.opac === undefined ? .5 : o.opac; p.depthWrite = !!o.zEscribe; } if (o.corte) p.alphaTest = o.corte; if (o.plano) p.flatShading = true;
      const m = o.basico ? new T.MeshBasicMaterial({ color: p.color, map: p.map || null, vertexColors: p.vertexColors, side: p.side, transparent: !!o.transp, opacity: p.opacity === undefined ? 1 : p.opacity, depthWrite: !o.transp, fog: o.niebla !== false, blending: o.suma ? T.AdditiveBlending : T.NormalBlending }) : new T.MeshStandardMaterial(p);
      if (o.suma && !o.basico) { m.blending = T.AdditiveBlending; } MATS[k] = m; return m; }
    const malla = (zona, geo, m, f) => { const o = new T.Mesh(geo, typeof m === 'string' || !m.isMaterial ? mat(m) : m); if (f) f(o); (zona && zona.g ? zona.g : zona || W).add(o); return o; };
    const inst = (zona, geo, m, lista, f) => { const I = new T.InstancedMesh(geo, typeof m === 'string' || !m.isMaterial ? mat(m) : m, lista.length); lista.forEach((p, k) => { o3.position.set(p[0], p[1], p[2]); o3.rotation.set(p[5] || 0, p[3] || 0, p[6] || 0); const e = p[4] === undefined ? 1 : p[4]; if (e.length) o3.scale.set(e[0], e[1], e[2]); else o3.scale.setScalar(e); o3.updateMatrix(); I.setMatrixAt(k, o3.matrix); if (p[7] !== undefined) I.setColorAt(k, new T.Color(p[7]).convertSRGBToLinear()); });
      I.frustumCulled = false; o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); if (f) f(I); (zona && zona.g ? zona.g : zona || W).add(I); return I; };

    /* ---------- cielo: una esfera que va contigo; colores, estrellas y luna cambian con el mundo ---------- */
    const uCie = { uTop: { value: new T.Color(0) }, uHor: { value: new T.Color(0) }, uEst: { value: 0 }, uLun: { value: 0 }, uLd: { value: V3(.45, .42, -.78).normalize() }, uT: { value: 0 }, uOsc: { value: 1 } };
    const cielo = new T.Mesh(new T.SphereGeometry(900, 32, 20), new T.ShaderMaterial({ uniforms: uCie, side: T.BackSide, depthWrite: false, fog: false, vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; }`,
      fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform float uEst; uniform float uLun; uniform vec3 uLd; uniform float uT; uniform float uOsc; varying vec3 vD;
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(uHor,uTop,pow(y,.55)); if(d.y<0.) c=mix(uHor,uHor*.6,min(1.,-d.y*3.));
  if(uEst>0.){ vec3 q=floor(d*210.); float s=h31(q); float tw=.6+.4*sin(uT*2.+s*90.); c+=vec3(1.,.96,.88)*step(.9965,s)*tw*uEst*smoothstep(-.02,.2,d.y); }
  if(uLun>0.){ float m=dot(d,uLd); float disco=smoothstep(.9972,.9979,m); vec3 lc=vec3(1.,.95,.78); float cr=h31(floor(d*90.))*.12; c=mix(c,lc*(1.-cr),disco*uLun); c+=lc*pow(max(m,0.),90.)*.35*uLun+lc*pow(max(m,0.),12.)*.12*uLun; }
  gl_FragColor=vec4(c*uOsc,1.); }` })); cielo.frustumCulled = false; cielo.renderOrder = -10; W.add(cielo);
    const HEMI = new T.HemisphereLight(0xffffff, 0x222222, .6), SOL = new T.DirectionalLight(0xffffff, .6); W.add(HEMI, SOL, SOL.target);
    /* luces de punto: un grupo fijo que salta a los puntos de luz más cercanos del mundo en que estás (así el sombreado no cambia nunca de número de luces) */
    const NPL = 1, PL = [];   /* una sola luz de punto móvil (más el farol del caldero): en gafas cada luz cuenta */ for (let k = 0; k < NPL; k++) { const l = new T.PointLight(0xffffff, 0, 16, 1.6); W.add(l); PL.push(l); }
    const FAROL = new T.PointLight(0xffb060, 1, 13, 1.5); FAROL.position.set(0, .35, -.9); C.add(FAROL);

    /* ---------- halos (llamas, bombillas, ojos) y chispas ---------- */
    const uPx = { value: 800 }, uTh = { value: 0 }, uNb = { value: new T.Vector3(8, 60, 0) };
    const VS_H = `attribute float aT; attribute vec3 aCo; attribute float aPp; uniform float uPx; uniform float uTh; uniform vec3 uNb; varying vec3 vCo;
void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; float d=-mv.z; float pp=aPp>0.?(aPp<50.?.72+.28*sin(uTh*(7.+fract(aPp)*9.)+aPp*40.)*sin(uTh*3.1+aPp*13.):step(.5,fract(uTh*.6+aPp))):1.; vCo=aCo*pp*(1.-smoothstep(uNb.y*.7,uNb.y*1.25,d)); gl_PointSize=min(aT*uPx/max(d,.5),uPx*.3); }`,
      FS_H = `varying vec3 vCo; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.2); gl_FragColor=vec4(vCo*a,1.); }`;
    const mHalo = new T.ShaderMaterial({ uniforms: { uPx, uTh, uNb }, vertexShader: VS_H, fragmentShader: FS_H, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }); tira.push(mHalo);
    /* halo(zona, x, y, z, tamaño, [r, g, b], parpadeo): parpadeo 0 fijo, 0–1 llama, > 50 intermitente */
    const halo = (zona, x, y, z, tam, c, pp) => { zona.halos.push(x, y, z, tam, c[0], c[1], c[2], pp === undefined ? 0 : pp === true ? rnd() * .98 + .01 : pp); };
    /* luz(zona, x, y, z, color, fuerza, alcance, parpadeo): punto de luz candidato al grupo de luces */
    const luz = (zona, x, y, z, color, f, alc, pp) => { const l = { p: V3(x, y, z), c: new T.Color(color), f: f === undefined ? 1 : f, a: alc || 14, pp: pp ? rnd() * 9 + 1 : 0, on: 1 }; zona.luces.push(l); return l; };
    const cierraHalos = zona => { const n = zona.halos.length / 8; if (!n) return; const g = new T.BufferGeometry(), p = new Float32Array(n * 3), t = new Float32Array(n), c = new Float32Array(n * 3), pp = new Float32Array(n), h = zona.halos; for (let k = 0; k < n; k++) { p.set(h.slice(k * 8, k * 8 + 3), k * 3); t[k] = h[k * 8 + 3]; c.set(h.slice(k * 8 + 4, k * 8 + 7), k * 3); pp[k] = h[k * 8 + 7]; }
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aT', new T.BufferAttribute(t, 1)); g.setAttribute('aCo', new T.BufferAttribute(c, 3)); g.setAttribute('aPp', new T.BufferAttribute(pp, 1)); const m = new T.Points(g, mHalo); m.frustumCulled = false; m.renderOrder = 4; zona.g.add(m); zona.halos = []; };
    /* halos que se mueven (uno por cuadro): luzViva(x, y, z, tamaño, r, g, b) */
    const NLV = 160, LVg = new T.BufferGeometry(); LVg.setAttribute('position', new T.BufferAttribute(new Float32Array(NLV * 3), 3)); LVg.setAttribute('aT', new T.BufferAttribute(new Float32Array(NLV), 1)); LVg.setAttribute('aCo', new T.BufferAttribute(new Float32Array(NLV * 3), 3)); LVg.setAttribute('aPp', new T.BufferAttribute(new Float32Array(NLV), 1));
    const LV = new T.Points(LVg, mHalo); LV.frustumCulled = false; LV.renderOrder = 4; W.add(LV); let nLV = 0;
    const luzViva = (x, y, z, tam, r, g, b) => { if (nLV >= NLV) return; LVg.attributes.position.array.set([x, y, z], nLV * 3); LVg.attributes.aT.array[nLV] = tam; LVg.attributes.aCo.array.set([r, g, b], nLV * 3); nLV++; };
    /* chispas: cada una nace con su sitio, velocidad, color y vida; las mueve el sombreado (nieve, pétalos, monedas, confeti, fuegos, polvo de hada) */
    const NC = 5200, CHg = new T.BufferGeometry(), chO = new Float32Array(NC * 3), chV = new Float32Array(NC * 3), chT = new Float32Array(NC * 2), chC = new Float32Array(NC * 4), chG = new Float32Array(NC * 3); let iCh = 0;
    CHg.setAttribute('position', new T.BufferAttribute(chO, 3)); CHg.setAttribute('aV', new T.BufferAttribute(chV, 3)); CHg.setAttribute('aN', new T.BufferAttribute(chT, 2)); CHg.setAttribute('aK', new T.BufferAttribute(chC, 4)); CHg.setAttribute('aG', new T.BufferAttribute(chG, 3)); chT.fill(-99);
    const uTv = { value: 0 };
    const mkCh = suma => new T.ShaderMaterial({ uniforms: { uPx, uTv, uNb }, blending: suma ? T.AdditiveBlending : T.NormalBlending, transparent: true, depthWrite: false, fog: false, vertexShader: `attribute vec3 aV; attribute vec2 aN; attribute vec4 aK; attribute vec3 aG; uniform float uPx; uniform float uTv; uniform vec3 uNb; varying vec4 vK; varying float vS;
void main(){ float t=uTv-aN.x, a=t/aN.y; vS=aG.z; if(a<0.||a>1.||(aG.z>.5)!=(${suma ? 'false' : 'true'})){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; } float fr=1.-exp(-t*aG.y); vec3 p=position+aV*(aG.y>0.?fr/aG.y:t)+vec3(sin(t*2.3+aN.x*9.)*.25*aG.y*.3,-4.9*aG.x*t*t,cos(t*1.9+aN.x*7.)*.25*aG.y*.3);
  vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; float d=-mv.z; float f=1.-smoothstep(uNb.y*.8,uNb.y*1.3,d); vK=vec4(aK.rgb*(.75+.25*sin(t*23.+aN.x*7.)),min(1.,(1.-a)*4.)*min(1.,a*12.)*f); gl_PointSize=min(aK.w*uPx/max(d,.4),uPx*.16); }`,
      fragmentShader: `varying vec4 vK; varying float vS; void main(){ float r=length(gl_PointCoord-.5)*2.; ${suma ? 'gl_FragColor=vec4(vK.rgb*pow(max(1.-r,0.),1.7)*vK.a,1.);' : 'if(r>1.) discard; gl_FragColor=vec4(vK.rgb*(1.-r*r*.35),vK.a*smoothstep(1.,.75,r));'} }` });
    [1, 0].forEach(sm => { const m = new T.Points(CHg, mkCh(sm)); m.frustumCulled = false; m.renderOrder = sm ? 6 : 5; W.add(m); tira.push(m.material); });
    /* chispa(n, x, y, z, velocidad(k) → [vx, vy, vz], [r, g, b], tamaño, vida, gravedad, freno, opaca): opaca = 1 pinta copos, pétalos o monedas (no luz) */
    const chispa = (n, x, y, z, vel, col, tam, vida, grav, freno, opaca) => { for (let k = 0; k < n; k++) { const i = iCh; iCh = (iCh + 1) % NC; const v = vel(k); chO.set([x + (v[3] || 0), y + (v[4] || 0), z + (v[5] || 0)], i * 3); chV.set([v[0], v[1], v[2]], i * 3); chT.set([tVivo, vida * (.6 + rnd() * .6)], i * 2); const cc = typeof col === 'function' ? col(k) : col; chC.set([cc[0], cc[1], cc[2], tam * (.6 + rnd() * .8)], i * 4); chG.set([grav, freno || 0, opaca ? 1 : 0], i * 3); }
      ['position', 'aV', 'aN', 'aK', 'aG'].forEach(a => { CHg.attributes[a].needsUpdate = true; }); };
    const esfera = v => () => { const a = rnd() * TAU, c = rnd() * 2 - 1, s = Math.sqrt(1 - c * c), k = v * (.7 + rnd() * .4); return [Math.cos(a) * s * k, c * k, Math.sin(a) * s * k]; };
    const PALETA = [[1, .3, .25], [1, .75, .2], [.35, 1, .45], [.35, .7, 1], [1, .4, .85], [1, 1, .9], [.7, .45, 1]];
    const fuego = (x, y, z, c, tam) => { c = c || PALETA[Math.floor(rnd() * PALETA.length)]; const k = tam || 1; chispa(150, x, y, z, esfera(26 * k), c, 5.5 * k, 2.4, .25, 1.3); chispa(40, x, y, z, esfera(11 * k), [1, .95, .85], 1.6 * k, 1.1, .1, 2); chispa(1, x, y, z, () => [0, 0, 0], c, 70 * k, .4, 0, 0); if (SN) SN.petardo(x, y, z); };

    /* ---------- recursos: modelos con esqueleto y atrezo ---------- */
    const ATZ = {}, PERS = {}, CLIPS = {}; let GL = null;
    const prepMat = m => { if (m.map) m.map.anisotropy = 4; m.envMapIntensity = 0; if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = .35; m.depthWrite = false; } if (m.clearcoat) m.clearcoat = 0; return m; };
    /* los modelos vienen comprimidos (enteros + escala en el nodo): se pasan a metros para poder copiarlos e instanciarlos sin más */
    const flota = a => { const n = a.itemSize, f = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { f[i * n] = a.getX(i); f[i * n + 1] = a.getY(i); if (n > 2) f[i * n + 2] = a.getZ(i); if (n > 3) f[i * n + 3] = a.getW(i); } return new T.BufferAttribute(f, n); };
    function cargaTodo() { return carga(raiz, 'lib/meshopt.js', () => window.MeshoptDecoder).catch(() => {}).then(() => carga(raiz, 'lib/gltf.js', () => T.GLTFLoader && T.SkeletonUtils)).then(() => { const L = new T.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
      const glb = f => new Promise((ok, ko) => L.load(PK + f + q, ok, undefined, ko));
      return Promise.all([glb('personajes.glb'), glb('atrezo-mansion.glb'), glb('atrezo-fiestas.glb'), carga(raiz, 'borradores/onride-holidayworld-escenas.js' + q, () => ORMUNDOS.holidayworld.escenas)]); }).then(r => { if (fin) return;
      const gp = r[0]; GL = gp; gp.animations.forEach(a => { CLIPS[a.name] = a; });
      /* un molde por personaje: el esqueleto con solo su malla */
      const nombres = {}; gp.scene.traverse(o => { if (o.isSkinnedMesh) { const n = o.name.replace(/_\d$/, ''); (nombres[n] = nombres[n] || []).push(o.name); o.material = prepMat(o.material); if (/Glow|glow/.test(o.material.name) || o.geometry.attributes.position.count < 600 && /Skeleton/.test(o.name)) { o.material = new T.MeshBasicMaterial({ color: 0xffe27a }); } tira.push(o.material); } });
      Object.keys(nombres).forEach(n => { PERS[n] = nombres[n]; });
      [r[1], r[2]].forEach(g => { g.scene.updateMatrixWorld(true); g.scene.children.forEach(n => { const partes = []; n.traverse(o => { if (!o.isMesh) return; const m = prepMat(o.material); if (m.alphaTest > 0 || (m.transparent && m.map && m.opacity === 1)) { m.transparent = false; m.alphaTest = .45; m.side = T.DoubleSide; } tira.push(m);
            const ge = new T.BufferGeometry(); ge.setAttribute('position', flota(o.geometry.attributes.position)); if (o.geometry.attributes.normal) ge.setAttribute('normal', flota(o.geometry.attributes.normal)); if (o.geometry.attributes.uv) { ge.setAttribute('uv', flota(o.geometry.attributes.uv)); if (m.map && (m.map.repeat.x !== 1 || m.map.offset.x !== 0 || m.map.repeat.y !== 1 || m.map.offset.y !== 0)) { const u = ge.attributes.uv.array, t = m.map; for (let i = 0; i < u.length; i += 2) { u[i] = u[i] * t.repeat.x + t.offset.x; u[i + 1] = u[i + 1] * t.repeat.y + t.offset.y; } } }
            if (o.geometry.index) ge.setIndex(o.geometry.index); ge.applyMatrix4(o.matrixWorld); if (!ge.attributes.normal) ge.computeVertexNormals(); else ge.normalizeNormals(); ge.computeBoundingBox(); ge.computeBoundingSphere(); tira.push(ge); partes.push({ g: ge, m }); }); if (partes.length) ATZ[n.name] = partes; });
          /* las texturas llevaban la descompresión de las coordenadas: ya está en la geometría */
          g.scene.traverse(o => { if (o.isMesh) ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'].forEach(k => { const t = o.material[k]; if (t) { t.repeat.set(1, 1); t.offset.set(0, 0); t.updateMatrix(); } }); }); }); }); }
    /* atrezo('Chandelier_03') → copia (comparte geometría y material); pone(zona, nombre u objeto, x, y, z, giro, escala) */
    const atrezo = n => { const o = ATZ[n]; if (!o) { console.warn('HOLIDAY WORLD · falta el atrezo', n); return new T.Group(); } let c; if (o.length === 1) c = new T.Mesh(o[0].g, o[0].m); else { c = new T.Group(); o.forEach(p => c.add(new T.Mesh(p.g, p.m))); } c.name = n; return c; };
    /* muchas copias de una pieza: siembra(zona, 'fern_02_0', [[x, y, z, giro, escala], …]) */
    const siembra = (zona, n, lista) => { const o = ATZ[n]; if (!o) { console.warn('HOLIDAY WORLD · falta el atrezo', n); return; } if (lista.length) o.forEach(p => inst(zona, p.g, p.m, lista)); };
    const pone = (zona, n, x, y, z, ry, e, f) => { const o = typeof n === 'string' ? atrezo(n) : n; o.position.set(x, y, z); o.rotation.y = ry || 0; if (e !== undefined) { if (e.length) o.scale.set(e[0], e[1], e[2]); else o.scale.setScalar(e); } if (f) f(o); (zona && zona.g ? zona.g : zona || W).add(o); return o; };
    /* actor(zona, 'Skeleton_Minion', x, y, z, giro, escala, 'Idle', { tinte, fantasma, vel, fase }) → { g, toca(nombre, { una, fundido, vel }), mira(x, z), ... } */
    function actor(zona, tipo, x, y, z, ry, esc, anim, o) { o = o || {}; const g = T.SkeletonUtils.clone(GL.scene), quita = []; g.traverse(m => { if (m.isSkinnedMesh) { if ((PERS[tipo] || []).indexOf(m.name) < 0) quita.push(m); else { m.frustumCulled = false; if (o.fantasma) { m.material = new T.MeshBasicMaterial({ color: o.fantasma === true ? 0x8fd8ff : o.fantasma, transparent: true, opacity: o.opac || .2, blending: T.AdditiveBlending, depthWrite: false, fog: true }); tira.push(m.material); m.renderOrder = 3; }
            else if (o.tinte !== undefined && m.material.isMeshStandardMaterial) { const k = tipo + o.tinte; if (!MATS[k]) { MATS[k] = m.material.clone(); MATS[k].color.set(o.tinte); tira.push(MATS[k]); } m.material = MATS[k]; } } } });
      quita.forEach(m => m.parent.remove(m)); g.position.set(x, y, z); g.rotation.y = ry || 0; g.scale.setScalar(esc || 1); zona.g.add(g);
      const mx = new T.AnimationMixer(g), A = { g, mx, zona, act: null, nom: null, vel: o.vel || 1, ryObj: null, vis: true, r2: (o.alcance || 30) ** 2,
        toca(n, p) { p = p || {}; const c = CLIPS[n]; if (!c) return A; if (A.nom === n && !p.otra) return A; const a = mx.clipAction(c); a.reset(); a.setLoop(p.una ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!p.una; a.timeScale = p.vel || A.vel; if (p.fase !== undefined) a.time = p.fase * c.duration; a.play(); if (A.act && A.act !== a) A.act.crossFadeTo(a, p.fundido === undefined ? .25 : p.fundido, false); A.act = a; A.nom = n; if (p.luego) { const fn = e => { if (e.action === a) { mx.removeEventListener('finished', fn); A.toca(p.luego, { fundido: .3 }); } }; mx.addEventListener('finished', fn); } return A; },
        mira(px, pz, dt, k) { const ob = Math.atan2(px - g.position.x, pz - g.position.z); let d = ob - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * Math.min(1, (dt || 0) * (k || 3) + (dt ? 0 : 1)); } };
      A.toca(anim || 'Idle', { fase: o.fase === undefined ? rnd() : o.fase }); mx.update(0); zona.act.push(A); return A; }

    /* ---------- sin vía: el caldero se desliza libre sobre un resplandor morado ---------- */
    const AURA = new T.Mesh(new T.CircleGeometry(1.5, 40), new T.MeshBasicMaterial({ map: lienzo(128, 128, (x, w) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(200,120,255,1)'); g.addColorStop(.45, 'rgba(140,60,255,.55)'); g.addColorStop(1, 'rgba(90,30,200,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); AURA.rotation.x = -Math.PI / 2; AURA.position.set(-.27, -1.4, -.05); AURA.renderOrder = 2; C.add(AURA);
    /* ---------- portales: túnel de piedra con una puerta de dos hojas a cada lado; las hojas se abren al acercarte y se cierran al pasar ---------- */
    const PUERTAS = [];
    /* portal(s, { largo, tema: color de la luz que se cuela, marcoA / marcoB: color del marco a cada lado }) */
    function portal(s, o) { o = o || {}; const L2 = (o.largo || 12) / 2, g = new T.Group(); W.add(g); const p0 = R.en(s, 0, 0), ry = R.rumbo(s); g.position.copy(p0); g.rotation.y = ry;
      const an = 2.35, al = 3.9, pz = [];   /* medio ancho y alto libres */
      /* paredes, bóveda y suelo (en el marco local: −z hacia delante) */
      pz.push([B(.8, al + 1, L2 * 2), 0x8a8494, o3 => o3.position.set(-an - .4, (al + 1) / 2 - .3, 0), { uv: 2.2 }], [B(.8, al + 1, L2 * 2), 0x8a8494, o3 => o3.position.set(an + .4, (al + 1) / 2 - .3, 0), { uv: 2.2 }], [B(an * 2 + 1.6, .8, L2 * 2), 0x6a6474, o3 => o3.position.set(0, al + .4, 0), { uv: 2.2 }], [B(an * 2 + 1.6, .3, L2 * 2), 0x5a5562, o3 => o3.position.set(0, -.15, 0), { uv: 2.2 }]);
      for (let k = -1; k <= 1; k++) pz.push([TO(an + .05, .22, 8, 18, Math.PI), 0x9a94a6, o3 => { o3.position.set(0, al - an + .3, k * L2 * .62); o3.scale.set(1, .75, 1); }]);
      g.add(new T.Mesh(une(pz), mat({ tex: 'muro' })));
      [-1, 1].forEach(lado => { const zf = lado * L2, col = lado < 0 ? (o.marcoB || 0x8a8494) : (o.marcoA || 0x8a8494), mp = [];   /* lado −1 = por donde sales */
        /* fachada: un muro ancho con el hueco, pilastras y arco apuntado */
        mp.push([B(13, 9, .9), col, o3 => o3.position.set(-an - 6.9, 4.2, zf), { uv: 2.6 }], [B(13, 9, .9), col, o3 => o3.position.set(an + 6.9, 4.2, zf), { uv: 2.6 }], [B(an * 2 + .8, 9 - al - .2, .9), col, o3 => o3.position.set(0, al + .2 + (9 - al - .2) / 2 - .3, zf), { uv: 2.6 }]);
        [-1, 1].forEach(sx => mp.push([CI(.34, .4, al + .2, 14), 0xb8b2c4, o3 => o3.position.set(sx * (an + .36), al / 2, zf + lado * .5)], [B(.95, .3, .95), 0xc8c2d4, o3 => o3.position.set(sx * (an + .36), al + .25, zf + lado * .5)], [B(1, .35, 1), 0xa8a2b4, o3 => o3.position.set(sx * (an + .36), .17, zf + lado * .5)]));
        mp.push([TO(an + .42, .3, 8, 20, Math.PI), 0xc8c2d4, o3 => { o3.position.set(0, al + .1, zf + lado * .5); o3.scale.set(1, .62, 1); }]);
        g.add(new T.Mesh(une(mp), mat({ tex: 'piedra' })));
        /* hojas */
        const hojas = [-1, 1].map(sx => { const piv = new T.Group(); piv.position.set(sx * an, 0, zf - lado * .1); const h = new T.Mesh(une([[B(an, al, .14), o.hoja || 0x7a4a2a, o3 => o3.position.set(-sx * an / 2, al / 2, 0), { uv: 1.6 }], [B(an - .3, .12, .2), 0x2a2630, o3 => o3.position.set(-sx * an / 2, al * .25, 0)], [B(an - .3, .12, .2), 0x2a2630, o3 => o3.position.set(-sx * an / 2, al * .75, 0)], [TO(.16, .035, 6, 14), 0xc9a050, o3 => o3.position.set(-sx * (an - .35), al * .48, lado * .1)]]), mat({ tex: 'tablas' })); piv.add(h); g.add(piv); return { piv, sx }; });
        PUERTAS.push({ hojas, s: s + (lado < 0 ? L2 : -L2), lado, ab: 0, sono: false, p: g.localToWorld(V3(0, 2, zf)) }); });
      if (o.tema) { const c = new T.Color(o.tema); [-1, 1].forEach(l => { const p = g.localToWorld(V3(0, al + 1.6, l * (L2 + .9))); luzGlobal.push({ p, c, tam: 9 }); }); }
      return g; }
    const luzGlobal = [];

    /* ---------- terreno de un mundo: una malla que sigue la altura de la vía y se ondula al alejarse ---------- */
    /* terreno(zona, s0, s1, { ancho, paso, tex, rep, color(x, z, d) → nº, alto(x, z, d, yVia) → y }) */
    function terreno(zona, s0, s1, o) { s0 = R.sK(s0); s1 = R.sK(s1); const an = o.ancho || 60, paso = o.paso || 2; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let s = s0; s <= s1; s += 2) { const p = R.en(s, 0, 0); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } x0 -= an; x1 += an; z0 -= an; z1 += an;
      const nx = Math.ceil((x1 - x0) / paso), nz = Math.ceil((z1 - z0) / paso), pos = new Float32Array((nx + 1) * (nz + 1) * 3), uv = new Float32Array((nx + 1) * (nz + 1) * 2), col = new Float32Array((nx + 1) * (nz + 1) * 3), ok = new Uint8Array((nx + 1) * (nz + 1)), c = new T.Color(), rep = o.rep || 4;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * paso, z = z0 + j * paso, k = j * (nx + 1) + i, cq = R.cerca(x, z, s0, s1), d = cq[0]; let y = cq[1] - .04; if (o.alto) y = o.alto(x, z, d, cq[1], cq[2]); pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uv[k * 2] = x / rep; uv[k * 2 + 1] = z / rep; ok[k] = d < an + paso && (o.abierto || (cq[2] > s0 + 1.1 && cq[2] < s1 - 1.1)) ? 1 : 0; c.set(o.color ? o.color(x, z, d, y) : 0xffffff).convertSRGBToLinear(); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; }
      const idx = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1; if (ok[a] || ok[b] || ok[d] || ok[e]) idx.push(a, d, b, b, d, e); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = malla(zona, g, o.mat || { tex: o.tex || 'hierba', rough: o.rough === undefined ? .95 : o.rough }); m.frustumCulled = false; m.userData.alto = (x, z) => { const cq = R.cerca(x, z, s0, s1); return o.alto ? o.alto(x, z, cq[0], cq[1], cq[2]) : cq[1] - .04; }; m.userData.s0 = s0; m.userData.s1 = s1; return m; }
    const ruido = (x, z) => Math.sin(x * .11 + 1.3) * Math.cos(z * .09 + .4) * .6 + Math.sin(x * .27 + z * .19) * .25 + Math.sin(x * .05 - z * .07 + 2) * .5;

    /* ---------- reloj, eventos y animaciones ---------- */
    const EV = []; let iEv = 0;
    const evento = (t, f) => { EV.push([typeof t === 'number' ? t : R.tK(t), f]); };
    /* al pasar por el metro s (una vez por viaje; se rearma al volver atrás) */
    const PASO = []; const alPasar = (s, f, antes) => { PASO.push({ s: R.sK(s) - (antes || 0), f, ya: false }); };
    const mira = (a, c, d) => { if (MS) { MS.miraObj = a; MS.cabObj = c || 0; MS.tMira = d || 3; } };

    /* ---------- el caldero de reserva (hasta que carga el modelo, o si no carga) y Mevi ---------- */
    C.add(new T.HemisphereLight(0xcfd8ff, 0x3a2a20, .16)); const LC = new T.DirectionalLight(0xffe2b8, .22); LC.position.set(-.4, .9, .5); C.add(LC, LC.target);
    let POD = new T.Mesh(une([[LA([[0, -1.22], [.5, -1.2], [.86, -1.02], [1.02, -.72], [1, -.46], [.9, -.32], [.96, -.26], [.96, -.2], [.84, -.24], [.86, -.44], [.84, -.7], [.7, -.96], [.4, -1.1], [0, -1.12]], 32), 0x1c1c22, o => o.position.set(-OX, 0, -.1)],
      [TO(.93, .06, 10, 40), 0x2a2a32, o => { o.position.set(-OX, -.23, -.1); o.rotation.x = Math.PI / 2; }], [CI(.025, .025, 1.2, 8), 0x8a8a96, o => { o.position.set(-OX, -.42, -.62); o.rotation.z = Math.PI / 2; }], [B(1.3, .12, .5), 0x6a3a22, o => o.position.set(-OX, -.74, .18)], [B(1.3, .5, .1), 0x6a3a22, o => o.position.set(-OX, -.5, .42)]]), mat({ rough: .5, metal: .5 })); C.add(POD);
    const sienta = () => { if (!MV || fin) return; if (VEH && !MS) { const u = VEH.userData; try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); } catch (e) { MS = null; }
        if (MS && !MS.ok) MS = null; if (!MS) { MV.piv.position.set(u.mevi.x - OX, u.mevi.y - .1, u.mevi.z); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } }
      else if (!VEH && !MS) { try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: -.27 - OX, esc: .7, asiento: -.5, z: .16, barra: { y: -.42, z: -.5 } }); } catch (e) { MS = null; } if (MS && !MS.ok) MS = null; if (!MS) { MV.piv.position.set(-.27 - OX, -.9, .1); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } } };
    if (CFG.vehiculo && typeof ORMUNDOS.vehiculo === 'function' && (ORMUNDOS.vehiculos || []).indexOf(CFG.vehiculo) >= 0) { try { Promise.resolve(ORMUNDOS.vehiculo(T, CFG.vehiculo, { raiz, R: op.R, envInt: .35 })).then(g => { if (!g || !g.isObject3D) return; if (fin) { g.userData.quita(); return; } C.remove(POD); POD.geometry.dispose(); POD = null; VEH = g; OX = g.userData.ojo.x; /* sin vía: fuera ruedas */ g.traverse(o => { if (/^rueda/.test(o.name)) o.visible = false; }); g.position.x = -OX; C.add(g); MS = null; sienta(); }).catch(e => console.warn('HOLIDAY WORLD · vehículo', e)); } catch (e) {} }
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } sienta(); }).catch(() => {});
    /* la poción del caldero: un resplandor verde que late */

    /* ---------- sonido propio: rodadura, viento y los efectos de cada mundo (grabaciones de la biblioteca común + síntesis) ---------- */
    function sonido() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
      const lim = A.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .004; lim.release.value = .2; const sal = A.createGain(); sal.gain.value = 0; sal.connect(lim); lim.connect(A.destination); sal.gain.setTargetAtTime(.5, A.currentTime, .6);
      const rb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), rd = rb.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
      const pan = (p, dst) => { const n = A.createStereoPanner ? A.createStereoPanner() : A.createGain(); if (n.pan) n.pan.value = cl(p || 0, -1, 1); n.connect(dst || sal); return n; };
      const lazo = (tipo, f, Q) => { const s = A.createBufferSource(); s.buffer = rb; s.loop = true; const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = Q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sal); s.start(); return { g, fl }; };
      const rod = lazo('bandpass', 180, .8), vie = lazo('bandpass', 600, .5), amb = lazo('lowpass', 300, .4);
      const BUF = {}, pide = {}; const baja = n => { if (BUF[n] || pide[n]) return; pide[n] = 1; fetch(raiz + 'packs/comun/fx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { BUF[n] = b; }).catch(() => {}); };
      ['cuervo-1', 'cuervo-2', 'puerta-madera', 'piedra-puerta', 'magia-acierto', 'pop', 'pop-grave', 'tesoro-arpa', 'moneda', 'gentio', 'ooh', 'chapuzon', 'pato-cuac', 'ambiente-pajaros', 'hueso-cruje', 'sorpresa', 'portal', 'burbuja', 'victoria', 'runa-enciende', 'oveja-1', 'cristal-1', 'grito-caida', 'trampa'].forEach(baja);
      const nota = (f, v, d, tipo, p, at, f2) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (at || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(pan(p)); o.start(t); o.stop(t + d + .05); };
      const soplo = (v, f0, f1, d, p, Q, tipo) => { const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = rb; s.loop = true; fl.type = tipo || 'bandpass'; fl.Q.value = Q || 1; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.05, d * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl); fl.connect(g); g.connect(pan(p)); s.start(t, Math.random()); s.stop(t + d + .05); };
      /* música de caja de cada mundo: un arpegio sencillo y propio que cambia de escala, timbre y compás */
      const MUS = { mansion: { e: [0, 3, 7, 8, 7, 3, 10, 7], b: 110, t: 'triangle', c: .42, v: .05 }, cementerio: { e: [0, 3, 6, 7, 10, 7, 6, 3], b: 98, t: 'sawtooth', c: .36, v: .028 }, puertas: { e: [0, 7, 12, 14, 12, 7, 5, 7], b: 130.8, t: 'sine', c: .5, v: .06 },
        navidad: { e: [0, 4, 7, 12, 16, 12, 7, 4, 5, 9, 12, 17, 12, 9, 7, 2], b: 392, t: 'sine', c: .24, v: .05, camp: 1 }, pascua: { e: [0, 4, 7, 9, 12, 9, 7, 4, 2, 5, 9, 12], b: 293.7, t: 'triangle', c: .2, v: .05 }, valentin: { e: [0, 4, 7, 11, 12, 11, 7, 4, 5, 9, 12, 16], b: 261.6, t: 'sine', c: .46, v: .055 },
        patricio: { e: [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2], b: 293.7, t: 'square', c: .15, v: .022 }, cosecha: { e: [0, 3, 5, 7, 10, 7, 5, 3, 0, 5, 7, 12], b: 196, t: 'triangle', c: .3, v: .05 }, fuegos: { e: [0, 4, 7, 12, 7, 4, 5, 9, 12, 17, 12, 9, 7, 11, 14, 19], b: 261.6, t: 'square', c: .17, v: .022 } };
      /* v48 · grabaciones del Buzón FX (packs/onride/holidayworld/musica/): caldero, risa de bruja, órgano, puerta mágica y fuegos; mientras no llegan, suena la síntesis */
      const GB = {}, GD = raiz + 'packs/onride/holidayworld/musica/'; ['amb-caldero', 'fx-risa', 'fx-organo', 'fx-portal', 'fx-cohete-1', 'fx-cohete-2', 'fx-cohete-3', 'fx-cohete-4']
        .forEach(n => fetch(GD + n + '.m4a').then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { if (!b) return; GB[n] = b; if (n === 'amb-caldero' && A.state !== 'closed') { const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.connect(cal); s.start(); } }).catch(() => {}));
      const cal = A.createGain(); cal.gain.value = 0; cal.connect(sal);
      const gr = (n, vol, p, vel) => { const b = GB[n]; if (!b || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = vol; s.connect(g); g.connect(pan(p)); s.start(); return true; };
      let tOrg = -99;
      let mus = null, iMus = 0, tMus = 0, conMusica = !window.ORMUSICA;   /* con la emisora de OnRide sonando, la caja de música propia calla */
      const X = { A, nota, soplo, set musica(v) { conMusica = v; },
        fx(n, p, v, vel) { const b = BUF[n]; if (!b) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = v === undefined ? .5 : v; s.connect(g); g.connect(pan(p)); s.start(); },
        zona(id) { if (mus !== MUS[id]) { if (mus) gr('fx-portal', .35, 0); mus = MUS[id] || null; iMus = 0; } },
        tic(dt, v, enPortal) { const k = cl(v / 11, 0, 1), gc = !!GB['amb-caldero']; rod.g.gain.setTargetAtTime(gc ? 0 : .02 + .09 * k, A.currentTime, .1); cal.gain.setTargetAtTime(gc ? .14 + .22 * k : 0, A.currentTime, .15); rod.fl.frequency.setTargetAtTime(140 + 260 * k, A.currentTime, .1); vie.g.gain.setTargetAtTime(k * k * .1, A.currentTime, .15); vie.fl.frequency.setTargetAtTime(400 + 900 * k, A.currentTime, .15); amb.g.gain.setTargetAtTime(enPortal ? .07 : .015, A.currentTime, .3);
          if (mus && conMusica && (tMus -= dt) <= 0) { tMus += mus.c; const n = mus.e[iMus % mus.e.length], f = mus.b * Math.pow(2, n / 12), ac = iMus % 4 === 0; nota(f, mus.v * (ac ? 1.25 : .8) * (enPortal ? .3 : 1), mus.c * 2.6, mus.t, Math.sin(iMus * .7) * .4, .008); if (ac) nota(mus.b / 2 * Math.pow(2, mus.e[(iMus >> 2) * 4 % mus.e.length] > 6 ? 5 / 12 : 0), mus.v * .9, mus.c * 4, 'sine', 0, .02); if (mus.camp && iMus % 8 === 4) nota(f * 2, mus.v * .6, 1.2, 'sine', .5, .004); iMus++; } },
        petardo(x, y, z) { const d = Math.hypot(x - posV.x, y - posV.y, z - posV.z), v = cl(26 / (d + 12), .04, .5); const dx = x - posV.x, dz = z - posV.z; const p = cl((dx * sd.x + dz * sd.z) / (d + 1), -1, 1); setTimeout(() => { if (!fin && A.state === 'running' && gr('fx-cohete-' + (1 + Math.floor(Math.random() * 4)), Math.min(.4, v * .9), p, .92 + Math.random() * .16)) return; if (!fin && A.state === 'running') { soplo(v, 1200, 160, .7, p, .6, 'bandpass'); nota(150, v * .6, .3, 'sine', p, .004, 105); soplo(v * .35, 5000, 1800, 1.1, p, 1.2); } }, Math.min(900, d * 2.9)); },
        silbido(p) { nota(700, .05, .9, 'sine', p, .05, 2400); },
        campana(f, v, p) { [1, 2.76, 5.4, 8.9].forEach((h, k) => nota(f * h, (v || .1) / (k + 1), 2.2 / (k + 1) + .4, 'sine', p, .003)); },
        organo(notas, v, p) { if (GB['fx-organo']) { if (A.currentTime - tOrg > 17.5 && gr('fx-organo', .2, p)) tOrg = A.currentTime; return; } notas.forEach(f => { nota(f, v, 2.6, 'sawtooth', p, .08); nota(f * 2, v * .5, 2.6, 'square', p, .08); }); },
        risa(p) { if (gr('fx-risa', .35, p, .95 + Math.random() * .1)) return; for (let k = 0; k < 6; k++) setTimeout(() => { if (!fin) nota(520 - k * 38 + Math.random() * 30, .05, .16, 'sawtooth', p, .01, 300 - k * 20); }, k * 130); },
        aullido(p) { nota(180, .07, 2.4, 'sine', p, .5, 420); soplo(.05, 500, 900, 2.4, p, 4); },
        latido() { nota(130, .16, .2, 'sine', 0, .01, 110); setTimeout(() => { if (!fin) nota(120, .12, .24, 'sine', 0, .01, 104); }, 260); },
        pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .15); setTimeout(() => { try { A.close(); } catch (e) {} }, 500); } catch (e) {} } };
      return X; }

    /* ---------- reloj del viaje (se maneja como un vídeo) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => listo ? 4 : 1 }, currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; reinicia(); } } });
    ctrl.play = () => { quiere = true; if (!listo) return Promise.resolve(); pausa = false; if (SN) SN.pausa(false); else { SN = sonido(); if (SN && CTX.alSonar) CTX.alSonar.forEach(f => f(SN)); } return Promise.resolve(); }; ctrl.pause = () => { quiere = false; pausa = true; if (SN) SN.pausa(true); };
    function reinicia() { EV.sort((a, b) => a[0] - b[0]); iEv = EV.findIndex(e => e[0] > tt); if (iEv < 0) iEv = EV.length; const s = R.sDe(tt); PASO.forEach(p => { p.ya = p.s < s; }); PUERTAS.forEach(p => { p.sono = false; }); if (CTX.alReiniciar) CTX.alReiniciar.forEach(f => f(tt, s)); }

    const mt = new T.Matrix4(), mr = new T.Matrix4(), ryM = new T.Matrix4(), rzM = new T.Matrix4(), pos = V3(0, 0, 0), posV = V3(0, 0, 0), fw = V3(0, 0, 0), sd = V3(1, 0, 0), up = V3(0, 1, 0), v3 = V3(0, 0, 0), UPW = V3(0, 1, 0), bandas = V3(0, 0, 0), uB = V3(0, 0, 0);
    const est = { s: 0, v: 0, ban: 0, i: 0, alza: 0, giro: 0 }, cA = new T.Color(), cB = new T.Color(), negro = new T.Color(0); let vAnt = 0, zAct = null, sAnt = 0, tJunta = 0;
    function donde(t) { const s = R.sDe(t), f = cl(s / R.ds, 0, R.N - .001), i = Math.floor(f), j = (i + 1) % R.N, k = f - i; est.s = s; est.i = i; est.v = t <= CFG.espera || t >= R.tAc[R.N] ? 0 : mz(R.V[i], R.V[i + 1], k); est.ban = mz(R.ban[i], R.ban[j], k);
      pos.copy(R.P[i]).lerp(R.P[j], k); est.alza = R.alza(s); pos.y += est.alza; fw.copy(R.F[i]).lerp(R.F[j], k); fw.y *= .35; fw.normalize(); est.giro = R.giro(s) * RAD; fw.applyAxisAngle(UPW, -est.giro); sd.crossVectors(fw, UPW).normalize(); up.crossVectors(sd, fw).normalize(); mt.makeBasis(sd, up, v3.copy(fw).negate()); posV.copy(pos).addScaledVector(sd, OX); mt.setPosition(posV); }
    /* cuánto se cierra la niebla en el portal más cercano (0 lejos, 1 en el centro) */
    const cierre = s => { let d = 1e9; for (let k = 0; k < PORT.length; k++) d = Math.min(d, Math.abs(PORT[k] - s)); return 1 - ss(2.5, 9, d); };

    const CTX = { T, R, W, C, Z, U, CFG, KP, E, rnd, V3, mat, malla, inst, tx, lienzo, halo, luz, luzViva, chispa, esfera, fuego, PALETA, atrezo, siembra, ATZ, CLIPS, PORT, ZL, pone, actor, terreno, ruido, portal, evento, alPasar, mira, est, posV, sd, fw, cl, ss, mz, TAU, RAD, SALA, alSonar: [], alReiniciar: [], get SN() { return SN; }, get MS() { return MS; }, get tt() { return tt; }, uB };

    const M = { ctrl, dur: DUR, cfg: CFG, est, R, Z, CTX, get listo() { return listo; },
      avanza(dt, Bm) { if (fin) return; if (!listo) return; tReloj += dt; const corre = !pausa && !acabado, dv = corre ? dt : 0; if (corre) { tt += dt; tVivo += dt; if (tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        donde(tt); const s = est.s, t = tReloj;
        ryM.makeRotationY(-yaw); rzM.makeRotationZ(0); mr.copy(mt).multiply(rzM).multiply(ryM); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        uCie.uT.value = t; uTh.value = t; uTv.value = tVivo; cielo.position.copy(posV); if (op.R) uPx.value = (op.R.xr && op.R.xr.isPresenting ? 1900 : op.R.domElement.height) * .62;
        if (Bm) bandas.set(Bm[0] || 0, Bm[1] || 0, Bm[2] || 0); else { const p = Math.exp(-((tt * 1.6) % 1) * 4); bandas.set(p * .7, .35 + .3 * Math.sin(tt * 3.1), .3 + .3 * Math.sin(tt * 5.3 + 1)); } uB.lerp(bandas, Math.min(1, dt * 12 + (dt ? 0 : 1)));
        /* mundo actual, niebla, cielo y luces */
        const zl = zonaDe(s), za = zl.z, a = za.amb, ci = cierre(s); if (za !== zAct) { zAct = za; if (SN) SN.zona(za.id); }
        ZL.forEach(q => { q.z._v = false; }); ZL.forEach(q => { if (s > q.s0 - 26 && s < q.s1 + 24) q.z._v = true; }); if (s > R.L - 26) ZL[0].z._v = true; Object.keys(Z).forEach(k => { const z = Z[k]; if (z.vis !== z._v) { z.vis = z._v; z.g.visible = z._v; } });
        const k = 1 - ci; cA.set(a.nb[0]).lerp(negro, ci * .92); S.fog.color.copy(cA).convertSRGBToLinear(); S.fog.near = mz(1.5, a.nb[1], k); S.fog.far = mz(9, a.nb[2], k); uNb.value.set(S.fog.near, S.fog.far, 0);
        uCie.uTop.value.set(a.cielo[0]).convertSRGBToLinear(); uCie.uHor.value.set(a.cielo[1]).convertSRGBToLinear(); uCie.uEst.value = a.es * k; uCie.uLun.value = a.lu * k; uCie.uOsc.value = k * k;
        HEMI.color.set(a.he[0]); HEMI.groundColor.set(a.he[1]); HEMI.intensity = a.he[2] * mz(.25, 1, k); SOL.color.set(a.so[0]); SOL.intensity = a.so[1] * k; SOL.position.copy(posV).add(v3.set(a.so[2], a.so[3], a.so[4]).multiplyScalar(40)); SOL.target.position.copy(posV); SOL.target.updateMatrixWorld();
        FAROL.color.set(a.far[0]); FAROL.intensity = a.far[1] * (.9 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3)) + ci * .5; AURA.material.opacity = .55 + .2 * Math.sin(t * 3.3) + uB.x * .25; AURA.scale.setScalar(1 + .06 * Math.sin(t * 5.1) + cl(est.v / 12, 0, .4));
        /* las luces de punto saltan a los focos más cercanos (por delante cuentan más) */
        { const cand = []; Object.keys(Z).forEach(kz => { const z = Z[kz]; if (!z.vis) return; for (let i = 0; i < z.luces.length; i++) { const l = z.luces[i]; if (!l.on) continue; const dx = l.p.x - posV.x, dz = l.p.z - posV.z, dd = dx * dx + dz * dz + (dx * fw.x + dz * fw.z < 0 ? 180 : 0); if (dd < 2200) cand.push([dd, l]); } }); cand.sort((p, q2) => p[0] - q2[0]);
          for (let i = 0; i < NPL; i++) { const l = cand[i], pl = PL[i]; if (!l) { pl.intensity = 0; continue; } const L0 = l[1]; pl.position.copy(L0.p); pl.color.copy(L0.c); pl.distance = L0.a; pl.intensity = L0.f * (L0.pp ? .82 + .18 * Math.sin(t * (9 + L0.pp)) * Math.sin(t * 4.1 + L0.pp) : 1) * (1 - ss(1500, 2200, l[0])) * k; } }
        /* eventos por tiempo y por metro */
        while (corre && iEv < EV.length && tt >= EV[iEv][0]) { try { EV[iEv][1](); } catch (e) { console.warn(e); } iEv++; }
        if (corre) for (let i = 0; i < PASO.length; i++) { const p = PASO[i]; if (!p.ya && s >= p.s) { p.ya = true; try { p.f(); } catch (e) { console.warn(e); } } }
        /* puertas de los portales */
        for (let i = 0; i < PUERTAS.length; i++) { const p = PUERTAS[i], d = p.s - s, ob = p.lado > 0 ? (d < 13 && d > -30 ? 1 : 0) : (d < 16 && d > -7 ? 1 : 0); if (Math.abs(d) > 60 && p.ab === ob) continue; p.ab += cl(ob - p.ab, -dt * .8, dt * .55); if (dt === 0) p.ab = ob; const an = ss(0, 1, p.ab) * 1.75; p.hojas.forEach(h => { h.piv.rotation.y = -h.sx * an * p.lado; });
          if (corre && ob && !p.sono && d < 13) { p.sono = true; if (SN) SN.fx(p.lado > 0 ? 'puerta-madera' : 'piedra-puerta', 0, .35); } }
        nLV = 0; for (let i = 0; i < luzGlobal.length; i++) { const l = luzGlobal[i]; if ((l.p.x - posV.x) ** 2 + (l.p.z - posV.z) ** 2 < 3600) luzViva(l.p.x, l.p.y, l.p.z, l.tam, l.c.r, l.c.g, l.c.b); }
        /* vida de los mundos visibles */
        Object.keys(Z).forEach(kz => { const z = Z[kz]; if (!z.vis) return; for (let i = 0; i < z.ani.length; i++) { try { z.ani[i](t, dv, s, corre); } catch (e) { if (!z._err) { z._err = 1; console.error('HOLIDAY WORLD · ' + kz, e); } } }
          for (let i = 0; i < z.act.length; i++) { const A = z.act[i], dx = A.g.position.x - posV.x, dz = A.g.position.z - posV.z, v = dx * dx + dz * dz < A.r2; if (v !== A.vis) { A.vis = v; A.g.visible = v; } if (v && (dv > 0 || dt === 0)) A.mx.update(dv); } });
        LVg.setDrawRange(0, nLV); LVg.attributes.position.needsUpdate = true; LVg.attributes.aT.needsUpdate = true; LVg.attributes.aCo.needsUpdate = true;
        /* el caldero, Mevi y el sonido */
        const ac = dt > 0 ? cl((est.v - vAnt) / dt, -12, 12) : 0; vAnt = est.v;
        if (VEH) { const u = VEH.userData; u.avanza(dv, est.v); if (u.mat) u.mat.emissiveIntensity = 1 + uB.x * .6; }
        if (MS) { MS.bote = 0; MS.inclina = cl(-ac * .05, -.4, .45); } if (MV) { MV.avanza(dt); if (MS) MS.posa(dt); }
        if (SN) { SN.tic(dv, corre ? est.v : 0, ci > .5); } sAnt = s; },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (MV) MV.quita(); if (SN) SN.para(); SN = null; if (VEH) try { VEH.userData.quita(); } catch (e) {}
        S.remove(W, C); S.background = fondoAntes || null; S.fog = nieblaAntes || null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (!ya.has(m)) { ya.add(m); if (m.map) m.map.dispose(); if (m.normalMap) m.normalMap.dispose(); if (m.emissiveMap) m.emissiveMap.dispose(); m.dispose(); } }); })); tira.forEach(x => { try { x.dispose(); } catch (e) {} }); } };

    /* ---------- carga: modelos y escenas; mientras llegan no se enseña el mundo ni corre el reloj ---------- */
    cargaTodo().then(() => { if (fin) return; const ES2 = ORMUNDOS.holidayworld.escenas; ['base', 'mansion', 'cementerio', 'puertas', 'navidad', 'pascua', 'valentin', 'patricio', 'cosecha', 'fuegos'].forEach(n => { if (op.solo && n !== 'base' && op.solo.indexOf(n) < 0) return; try { if (ES2[n]) ES2[n](CTX); } catch (e) { console.error('HOLIDAY WORLD · escena ' + n, e); } }); try { if (ES2.fin) ES2.fin(CTX); } catch (e) { console.error('HOLIDAY WORLD · fin', e); }
      Object.keys(Z).forEach(k => cierraHalos(Z[k])); W.visible = true; C.visible = true; listo = true; reinicia(); if (quiere) ctrl.play(); M.avanza(0, null); ctrl.dispatchEvent(new Event('canplay')); ctrl.dispatchEvent(new Event('durationchange')); }).catch(e => { console.error('HOLIDAY WORLD · carga', e); });
    return M; }

  /* se cuelga de ORMUNDOS; ocupa en el menú el sitio del antiguo viaje del desierto, que desaparece */
  const montaAntes = ORMUNDOS.monta, dur0 = (() => { try { return recorrido(THREE).dur; } catch (e) { return 0; } });
  ORMUNDOS.monta = (id, S, op) => id === ID ? monta(S, op) : montaAntes(id, S, op);
  const idi = ((/[?&]lang=(\w\w)/.exec(location.search) || [])[1] || document.documentElement.lang || navigator.language || 'es').slice(0, 2).toLowerCase(), ficha = { id: ID, titulo: 'HOLIDAY WORLD', sub: idi === 'en' ? 'THE HOLIDAY MANSION' : idi === 'ca' ? 'LA MANSIÓ DE LES FESTES' : 'LA MANSIÓN DE LAS FIESTAS', poster: poster() }, k1 = ORMUNDOS.lista.findIndex(m => m.id === ID);
  if (k1 >= 0) ORMUNDOS.lista[k1] = ficha; else ORMUNDOS.lista.push(ficha);
  ORMUNDOS.holidayworld = { monta, CFG, RUTA, KP, VEL, ZONAS, GIRO, ALZA, AMB, recorrido, utiles, get dur() { return dur0(); }, escenas: null };
})();
