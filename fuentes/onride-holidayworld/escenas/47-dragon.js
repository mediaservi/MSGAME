  /* =====================================================================================================
     v53.22 · EL DRAGÓN DE FIN DE AÑO. Al acabar los fuegos de Nochevieja aparece el dragón chino, gira y se coloca bajo
     el caldero: se vuela sobre su lomo por 9 fines de año (Hong Kong, Sídney, Tokio, Dubái, Madrid, Londres, Río,
     Nueva York y, la última, Barcelona en Montjuïc). Camino propio (no usa la ruta): Z.dragon.ruta = { T, pon(f, t) }.
     Un solo mundo de ~2,9 km: cada ciudad = 1 malla con ventanas + 1 malla iluminada + 1 suelo (3 llamadas); fuegos con las chispas comunes.
     ===================================================================================================== */
  ES.dragon = X => { const { T, Z, U, rnd, V3, mat, lienzo, luz, chispa, esfera, fuego, TAU, cl, ss, mz, FASE, C, tira } = X, { B, CI, ES: EF, CO, TO, une } = U, z = Z.dragon, PI = Math.PI;
    if (!z) return;
    let GLX = X.GLX || {}, NUEVO = !!(GLX['dragon/dragon-segmento.glb'] && GLX['dragon/dragon-cabeza.glb'] && GLX['dragon/dragon-cresta.glb'] && GLX['ciudades/hk-ifc.glb'] && GLX['ciudades/gen-torre1.glb']);   /* v53.58 · modelos de Blender; sin ellos se usa el dibujo antiguo */
    const nodo = (g, n) => { let r = null; g.scene.traverse(o => { if (o.name === n) r = o; }); return r; };
    const IDI = () => (X.PERG && X.PERG.L) || 'es', SN = () => X.SN;
    const semilla = n => { let s = n * 7919 % 2147483647 + 11; return (a, b) => { s = s * 16807 % 2147483647;
      const r = s / 2147483647; return a === undefined ? r : a + r * (b - a);
      }; };
    /* ---------- las 9 ciudades, en orden de campanadas (Hong Kong abre por la pirotecnia china; Barcelona cierra) ---------- */
    const CIU = [
      { id: 'hk', n: { es: 'HONG KONG', en: 'HONG KONG', ca: 'HONG KONG' }, s: 'Sun nin faai lok', x: 0, z: 0, lado: 1, alt: 46, foco: [0, 0] },
      { id: 'sy', n: { es: 'SÍDNEY', en: 'SYDNEY', ca: 'SÍDNEY' }, s: 'Happy New Year', x: 330, z: 60, lado: -1, alt: 50, foco: [0, 10] },
      { id: 'tk', n: { es: 'TOKIO', en: 'TOKYO', ca: 'TOKIO' }, s: 'Akemashite omedetō', x: 660, z: -50, lado: 1, alt: 46, foco: [130, -5] },
      { id: 'db', n: { es: 'DUBÁI', en: 'DUBAI', ca: 'DUBAI' }, s: 'Kull ʿām wa antum bi-khayr', x: 990, z: 70, lado: -1, alt: 86, foco: [0, 0] },
      { id: 'md', n: { es: 'MADRID', en: 'MADRID', ca: 'MADRID' }, s: '¡Feliz Año Nuevo!', x: 1320, z: -60, lado: 1, alt: 42, foco: [150, -20] },
      { id: 'ld', n: { es: 'LONDRES', en: 'LONDON', ca: 'LONDRES' }, s: 'Happy New Year', x: 1650, z: 50, lado: -1, alt: 50, foco: [-10, -20] },
      { id: 'rj', n: { es: 'RÍO DE JANEIRO', en: 'RIO DE JANEIRO', ca: 'RIO DE JANEIRO' }, s: 'Feliz Ano Novo', x: 1980, z: -70, lado: 1, alt: 58, foco: [210, -10] },
      { id: 'ny', n: { es: 'NUEVA YORK', en: 'NEW YORK', ca: 'NOVA YORK' }, s: 'Happy New Year', x: 2310, z: 60, lado: -1, alt: 40, off: 0, foco: [60, -52] },
      { id: 'bc', n: { es: 'BARCELONA', en: 'BARCELONA', ca: 'BARCELONA' }, s: 'Bon Any Nou', x: 2640, z: 0, lado: -1, alt: 42, foco: [110, 54] }];
    const TXT = { sub: { es: ['Medianoche', 'Montjuïc · Plaça d’Espanya'], en: ['Midnight', 'Montjuïc · Plaça d’Espanya'], ca: ['Mitjanit', 'Montjuïc · Plaça d’Espanya'] },
        camp: { es: 'campanadas', en: 'chimes', ca: 'campanades' },
      fin: { es: '★ Gracias por volar con nosotros ★', en: '★ Thanks for flying with us ★', ca: '★ Gràcies per volar amb nosaltres ★' } };
    /* ---------- texturas y materiales comunes ---------- */
    const VEN = lienzo(256, 256, (x, w, h) => { const r = semilla(5);
      x.fillStyle = '#05070f'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (r() < .55) {
        x.fillStyle = r() < .8 ? `rgba(255,${190 + r(0, 50) | 0},${110 + r(0, 80) | 0},${.55 + r(0, .45)})` : 'rgba(170,210,255,.9)';
      x.fillRect(i * 32 + 6, j * 32 + 7, 18, 16); } }, { rep: 1 });
    const MA = mat({ vcol: true, emisMap: VEN, emis: 0xffffff, emisInt: 1.15, rough: .8 }), MN = mat({ basico: true, vcol: true, lado: 2 });
    const VEN_B = lienzo(256, 256, (x, w, h) => { const r = semilla(15);
      x.fillStyle = '#04060e'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) if (r() < .7) {
        x.fillStyle = r() < .85 ? `rgba(${190 + r(0, 50) | 0},${225 + r(0, 30) | 0},255,${.55 + r(0, .4)})` : 'rgba(255,120,200,.9)';
      x.fillRect(i * 32 + 9, j * 21 + 4, 12, 13); } }, { rep: 1 }), VEN_C = lienzo(256, 256, (x, w, h) => { const r = semilla(25);
      x.fillStyle = '#0a0706'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) if (r() < .5) {
        x.fillStyle = `rgba(255,${170 + r(0, 50) | 0},${70 + r(0, 50) | 0},${.7 + r(0, .3)})`;
      x.fillRect(i * 64 + 10, j * 42 + 8, 40, 24); } }, { rep: 1 });
    const MA_B = mat({ vcol: true, emisMap: VEN_B, emis: 0xffffff, emisInt: 1.15, rough: .8 }), MA_C = mat({ vcol: true, emisMap: VEN_C, emis: 0xffffff, emisInt: 1.15,
        rough: .8 }), MAV = { hk: MA_B, sy: MA_B, tk: MA_B, db: MA_C, md: MA_C, bc: MA_C };
    const MARtex = lienzo(256, 256, (x, w, h) => { const r = semilla(9);
      x.fillStyle = '#040a1e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(90,130,220,${r(.05, .2)})`;
      x.fillRect(r() * w, r() * h, r(6, 30), 1.5); } }, { rep: 1 });
    MARtex.repeat.set(90, 30);
    const mar = new T.Mesh(new T.PlaneGeometry(5600, 1900), mat({ basico: true, vcol: false, map: MARtex }));
      mar.rotation.x = -PI / 2; mar.position.set(1300, -1.2, 0); z.g.add(mar);
      tira.push(mar.geometry);
    const suelo = (cx, cz, sem, R, agua, extra) => { const t = lienzo(512, 512, (x, w, h) => { const r = semilla(sem);
      x.fillStyle = '#090d22'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,196,120,.13)';
      x.lineWidth = 1.5; for (let i = 0; i < w; i += 32) { if (r() < .88) { x.beginPath();
      x.moveTo(i + r(0, 6), 0); x.lineTo(i + r(0, 6), h);
      x.stroke(); } if (r() < .88) { x.beginPath(); x.moveTo(0, i + r(0, 6));
      x.lineTo(w, i + r(0, 6)); x.stroke(); } }
        for (let i = 0; i < 1600; i++) { x.fillStyle = r() < .7 ? 'rgba(255,200,120,.85)' : 'rgba(150,200,255,.75)'; x.fillRect(r() * w, r() * h, 2, 2); }
        if (agua) agua(x, w, h, r); if (extra) extra(x, w, h, r);
        const g = x.createRadialGradient(w / 2, h / 2, w * .3, w / 2, h / 2, w * .5);
          g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          x.globalCompositeOperation = 'destination-in'; x.fillStyle = g;
          x.fillRect(0, 0, w, h); });
      const m = new T.Mesh(new T.CircleGeometry(R, 40), mat({ basico: true, vcol: false, map: t, transp: true, opac: 1, zEscribe: false }));
        m.rotation.x = -PI / 2; m.position.set(cx, .05, cz); m.renderOrder = 1;
        z.g.add(m); tira.push(m.geometry); return m; };
    const mar2 = (x, w, h, r, y0) => { x.fillStyle = '#06173a'; x.fillRect(0, y0, w, h - y0);
      for (let i = 0; i < 180; i++) { x.fillStyle = `rgba(255,${190 + r(0, 40) | 0},${120 + r(0, 60) | 0},${r(.1, .5)})`;
      x.fillRect(r() * w, y0 + r() * (h - y0), r(3, 14), 1.5); } };
    /* ====================================== EL CAMINO ====================================== */
    const OFF = c => c.off === undefined ? c.lado * 95 : c.off, WP = [new T.Vector3(CIU[0].x - 190, CIU[0].alt, CIU[0].z + OFF(CIU[0]))];
    CIU.forEach((c, i) => { WP.push(new T.Vector3(c.x - 50, c.alt, c.z + OFF(c)));
      if (i < CIU.length - 1) { const d = CIU[i + 1]; WP.push(new T.Vector3((c.x + d.x) / 2 - 20, 88 + (i % 2) * 8, (c.z + OFF(c) + d.z + OFF(d)) / 2));
      } });
    { const b = CIU[8]; WP.push(new T.Vector3(b.x + 22, 27, b.z - 22), new T.Vector3(b.x + 86, 10, b.z + 26)); }
    const CURVA = new T.CatmullRomCurve3(WP, false, 'centripetal'), LONG = CURVA.getLength();
    const DUR = 345, TA = 11;   /* segundos del vuelo y de la llegada del dragón */
    const NT = 3450, UT = new Float32Array(NT + 1), uc = CIU.map(c => { let best = 0, bd = 1e9;
      for (let i = 0; i <= 3000; i++) { const p = CURVA.getPointAt(i / 3000), d = Math.hypot(p.x - (c.x - 50), p.z - (c.z + c.lado * 95));
      if (d < bd) { bd = d; best = i / 3000; } } return best;
      });
    { const raw = new Float32Array(NT + 1); let s = 0; for (let i = 0; i <= NT; i++) { const t = i * DUR / NT;
      let v = (.3 + .7 * ss(5, 14, t)) * (1 - .8 * ss(DUR - 18, DUR - 2, t));
      const uN = UT[i] ; raw[i] = v; } let cum = 0; const accu = new Float32Array(NT + 1);
      /* paso 1: velocidad base lineal; paso 2: se ralentiza junto a cada ciudad (se calcula con u ya integrado, en dos pasadas) */
      let u = 0; for (let pass = 0; pass < 3; pass++) { cum = 0; u = 0;
        for (let i = 0; i <= NT; i++) { const t = i * DUR / NT; let f = raw[i];
        if (pass > 0) { let m = 1; for (let c = 0; c < uc.length; c++) { const dd = Math.abs(UT[i] - uc[c]) * LONG;
        m *= 1 - .38 * Math.exp(-(dd * dd) / (2 * 60 * 60)); } f *= m;
        } accu[i] = cum; cum += f; } for (let i = 0; i <= NT; i++) UT[i] = accu[i] / cum;
        } }
    const uDe = t => { const f = cl(t / DUR, 0, 1) * NT, i = Math.min(NT - 1, Math.floor(f)); return mz(UT[i], UT[i + 1], f - i); };
    const tmp = V3(0, 0, 0), tng = V3(0, 0, 0);
    const ruta = z.ruta = { T: DUR, TA, CIU, LONG, uc, uDe, punto(u, o) { o.copy(CURVA.getPointAt(cl(u, 0, 1)));
      return o; }, tangente(u, o) { return CURVA.getTangentAt(cl(u, 0, 1), o);
      },
      pon(f, t) { const u = uDe(t); CURVA.getPointAt(cl(u, 0, 1), tmp);
        CURVA.getTangentAt(cl(u + .0015, 0, 1), tng); f.x = tmp.x; f.z = tmp.z;
        f.y = tmp.y; let hh = Math.atan2(tng.z, tng.x); { let ci0 = 0;
        for (let c = 0; c < uc.length; c++) if (u >= uc[c] - 150 / LONG) ci0 = c;
        const c0 = CIU[ci0], fx = c0.x + c0.foco[0] - tmp.x, fz = c0.z + c0.foco[1] - tmp.z, dd = Math.hypot(fx, fz), ang = Math.atan2(fz, fx) - hh, an = Math.atan2(Math.sin(ang),
            Math.cos(ang)), w = Math.exp(-Math.pow(dd / 190, 2));
        hh += Math.max(-.75, Math.min(.75, an * .6 * w)); } f.h = f.h === undefined || f.t < .05 ? hh : f.h + Math.atan2(Math.sin(hh - f.h), Math.cos(hh - f.h)) * .12;
        f.p = Math.atan2(tng.y, Math.hypot(tng.x, tng.z)) * .7; f.v = (uDe(t + .1) - u) / .1 * LONG;
        f.u = u; let ci = 0; for (let c = 0; c < uc.length; c++) if (u >= uc[c] - 40 / LONG) ci = c;
        f.ciu = ci; f.resto = Math.max(0, DUR - t); } };
    const PX = [], PY = [], PZ = []; for (let i = 0; i <= 420; i++) { const p = CURVA.getPointAt(i / 420); PX.push(p.x); PY.push(p.y); PZ.push(p.z); }
    const libre = (x, zz, w, h) => { for (let i = 0; i < PX.length; i++) if (Math.hypot(PX[i] - x, PZ[i] - zz) < w + 52 && PY[i] - 15 < h) return false; return true; };
    /* ---------- piezas: A = con ventanas, N = iluminada (sin sombreado), todo fundido por ciudad ---------- */
    const kit = (cx, cz, A, N) => { const K = { cx, cz,
      caja: (x, y, zz, w, h, d, c, ry, uv) => A.push([B(w, h, d), c, o => { o.position.set(K.cx + x, y + h / 2, K.cz + zz); if (ry) o.rotation.y = ry; }, { uv: uv || 16 }]),
      cil: (x, y, zz, r1, r2, h, c, n, uv) => A.push([CI(r1, r2, h, n || 12), c, o => o.position.set(K.cx + x, y + h / 2, K.cz + zz), { uv: uv || 16 }]),
      nc: (x, y, zz, w, h, d, c, ry, rz) => N.push([B(w, h, d), c, o => { o.position.set(K.cx + x, y + h / 2, K.cz + zz); if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; }]),
      ncil: (x, y, zz, r1, r2, h, c, n) => N.push([CI(r1, r2, h, n || 12), c, o => o.position.set(K.cx + x, y + h / 2, K.cz + zz)]),
      ncono: (x, y, zz, r, h, c, n) => N.push([CO(r, h, n || 10), c, o => o.position.set(K.cx + x, y + h / 2, K.cz + zz)]),
      nesf: (x, y, zz, r, c, sx, sy, sz) => N.push([EF(r, 14, 10), c, o => { o.position.set(K.cx + x, y, K.cz + zz); o.scale.set(sx || 1, sy || 1, sz || 1); }]),
      ngeo: (g, c, x, y, zz, ry, rz, s) => N.push([g, c, o => { o.position.set(K.cx + x, y, K.cz + zz); if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; if (s) o.scale.setScalar(s); }]) };
        return K; };
    const PALED = { hk: [0x2a3c6a, 0x34305a, 0x1f4060], sy: [0x4a3c44, 0x3c3a52, 0x5a4638], tk: [0x3a2c60, 0x2c3a66, 0x4a2c52], db: [0x6a5430, 0x4c4a58, 0x7a6038],
        md: [0x6a3a30, 0x5a4034, 0x4a3038], ld: [0x4a3834, 0x38404a, 0x50383a], rj: [0x2a5256, 0x3a4a6a, 0x5a4a52], ny: [0x30384a, 0x3c3c4c, 0x283850], bc: [0x6a5440,
        0x584a5a, 0x4a4a60] };
      let PALC = PALED.hk;
    const horizonte = (k, n, r0, r1, hmax, sem, evita) => { const r = semilla(sem);
      r1 = Math.min(r1, 170); for (let i = 0; i < n; i++) { const a = r(0, TAU), d = r(r0, r1), x = Math.cos(a) * d, zz = Math.sin(a) * d;
      const w = r(10, 26), h = r(14, hmax) * (1.1 - d / (r1 * 1.4)), pr = r(10, 24), ry = r(0, 1.5);
      if (evita && evita(x, zz)) continue; if (!libre(k.cx + x, k.cz + zz, Math.max(w, pr), h)) continue;
      k.caja(x, 0, zz, w, h, pr, PALC[i % 3], ry); if (i % 4) k.nc(x, h, zz, w * .5, 1.2, pr * .5, 0x3a4468);
      else k.nc(x, h, zz, 1.6, 1.6, 1.6, 0xff3a44); } };
    const luzCol = (cx, cz, y, col, f, alc) => luz(z, cx, y, cz, col, f, alc);
    const MESHES = [], CUR = { gen: 0 };
    /* ---------- v53.58 · ciudades con modelos de Blender: monumentos reales + horizonte con 4 tipos de edificio instanciados ---------- */
    const MON = [["bc-fuente.glb", "bc", 110, 54, 0, 89.6], ["bc-noria.glb", "bc", 60, 140, 0, 67.6], ["bc-palau.glb", "bc", 262, 56, -1.5708, 133.5], ["bc-sagrada.glb", "bc", 150, -40, 0, 80.9], ["bc-torre-veneciana.glb", "bc", 70, 22, 0, 16.6], ["bc-torre-veneciana.glb", "bc", 70, 86, 0, 16.6], ["db-burj-al-arab.glb", "db", 120, -30, 0, 120.4], ["db-burj.glb", "db", 0, 0, 0, 36.4], ["db-torres.glb", "db", -90, 14, 0, 104.0], ["hk-bancochina.glb", "hk", -80, -96, 0, 26.0], ["hk-centralplaza.glb", "hk", 46, -10, 0, 34.0], ["hk-ifc.glb", "hk", 0, 0, 0, 46.9], ["hk-junco.glb", "hk", 30, 110, 0.6, 26.5], ["hk-junco.glb", "hk", -50, 150, 2.5, 26.5], ["hk-pico.glb", "hk", -30, -150, 0, 340.0], ["ld-bigben.glb", "ld", -40, -45, 0, 194.1], ["ld-ojo.glb", "ld", -90, 60, 0, 129.2], ["ld-shard.glb", "ld", -10, -20, 0, 44.9], ["ld-towerbridge.glb", "ld", 80, 40, 0, 238.6], ["md-cibeles.glb", "md", 150, -20, 0, 116.0], ["md-cuatro-torres.glb", "md", 70, -60, 0, 133.0], ["md-metropolis.glb", "md", 195, 80, 0, 62.3], ["md-puerta-alcala.glb", "md", 80, 30, 0, 38.1], ["ny-brooklyn.glb", "ny", 0, -130, 0, 445.6], ["ny-chrysler.glb", "ny", 60, -52, 0, 32.9], ["ny-empire.glb", "ny", -120, -170, 0, 43.0], ["ny-libertad.glb", "ny", 120, 110, 0, 87.5], ["rj-corcovado.glb", "rj", 210, -10, 0, 380.4], ["rj-cristo.glb", "rj", 210, -10, 0, 49.9], ["rj-panazucar.glb", "rj", 150, 60, 0, 460.0], ["sy-opera.glb", "sy", 0, 18, 0, 157.5], ["sy-puente.glb", "sy", 0, -60, 0, 392.0], ["tk-fuji.glb", "tk", -210, -235, 0, 660.0], ["tk-pagoda.glb", "tk", 80, 20, 0, 60.5], ["tk-shibuya.glb", "tk", -10, 25, 0, 120.0], ["tk-torre.glb", "tk", 130, -5, 0, 45.2]];   /* [archivo, ciudad, x, z, giro, huella] en coordenadas locales de la ciudad */
    const AJU = { 'rj-panazucar.glb': { dx: 90, dz: 100, s: .55, tinte: 0x8fb08a }, 'rj-corcovado.glb': { tinte: 0x9ab896 }, 'rj-cristo.glb': { s: 1.6 } };   /* retoques de encuadre: el Pan de Azúcar no debe taparse la vía; el Cristo se lee mejor más grande */
    const GENS = ['gen-torre1.glb', 'gen-torre2.glb', 'gen-bloque.glb', 'gen-bajo.glb'], RUEDAS = [];
    /* v53.62 · si falta cualquier monumento o edificio genérico se usa el dibujo antiguo entero (nunca una ciudad a medias) */
    if (NUEVO && !(MON.every(m => GLX['ciudades/' + m[0]]) && GENS.every(f => GLX['ciudades/' + f]))) { NUEVO = false; console.warn('HOLIDAY WORLD · faltan GLB de ciudades: dibujo antiguo'); }
    const matCiudad = m => { m.envMapIntensity = 0; m.metalness = 0; m.roughness = .85; m.emissiveIntensity = 1.15; return m; };
    const nuevaCiudad = (k, c) => { const gm = new T.Group(); const r = semilla(c.x + 5), zonas = [];
      MON.forEach(q => { if (q[1] !== c.id) return; const g = GLX['ciudades/' + q[0]]; if (!g) return; const o = g.scene.clone(true); o.position.set(c.x + q[2], 0, c.z + q[3]); o.rotation.y = q[4]; if (AJU[q[0]]) { const a = AJU[q[0]]; o.position.x += a.dx || 0; o.position.z += a.dz || 0; o.scale.setScalar(a.s || 1); if (a.tinte) o.traverse(n => { if (n.isMesh) n.material.color.setHex(a.tinte); }); } o.traverse(n => { if (n.isMesh) { n.frustumCulled = false; matCiudad(n.material); } if (n.name === 'rueda') RUEDAS.push(n); }); gm.add(o); zonas.push([q[2], q[3], q[5] / 2 + 12]); });
      const lista = GENS.map(() => []); const alcance = Math.min(170, 230);
      for (let i = 0, n = 0; i < 260 && n < 46; i++) { const a = r(0, TAU), d = r(55, alcance), x = Math.cos(a) * d, zz = Math.sin(a) * d, ti = Math.floor(r(0, 4)), sx = r(.75, 1.25), sy = ti > 1 ? r(.6, 1.2) : r(.3, 1) * (1.1 - d / (alcance * 1.6));
        if (zonas.some(q => Math.hypot(q[0] - x, q[1] - zz) < q[2])) continue; if (!libre(c.x + x, c.z + zz, 18 * sx, 110 * sy)) continue; lista[ti].push([x, zz, sx, sy, r(0, TAU)]); n++; }
      GENS.forEach((f, ti) => { const g = GLX['ciudades/' + f]; if (!g || !lista[ti].length) return; let me = null; g.scene.traverse(o => { if (o.isMesh && !me) me = o; }); if (!me) return; const I = new T.InstancedMesh(me.geometry, matCiudad(me.material), lista[ti].length), m4 = new T.Matrix4(), qq = new T.Quaternion(), e = new T.Vector3(), pp = new T.Vector3();
        lista[ti].forEach((q, i) => { qq.setFromAxisAngle(UP0, q[4]); m4.compose(pp.set(c.x + q[0], 0, c.z + q[1]), qq, e.set(q[2], q[3], q[2])); I.setMatrixAt(i, m4); }); I.frustumCulled = false; gm.add(I); });
      return { grupo: gm }; };
    const UP0 = V3(0, 1, 0);
    const ciudad = (c, sem, R, agua, extra, hacer) => { PALC = PALED[c.id] || PALED.hk;
      const A = [], N = [], k = kit(c.x, c.z, A, N); suelo(c.x, c.z, sem, R, agua, extra);
      const dat = (NUEVO ? nuevaCiudad(k, c) : hacer(k, c)) || {}; const g = new T.Group(); g.position.set(0, 0, 0);
      z.g.add(g); if (dat.grupo) g.add(dat.grupo);
      if (A.length) { const m = new T.Mesh(une(A), MAV[c.id] || MA);
        g.add(m); tira.push(m.geometry); } if (N.length) { const m = new T.Mesh(une(N), MN);
        g.add(m); tira.push(m.geometry); } MESHES.push({ c, g, dat });
        return dat; };
    const gH = (a, b) => b - a;
    /* ======================= 1 · HONG KONG: bahía de Victoria, IFC, Banco de China, Central Plaza, el Pico ======================= */
    ciudad(CIU[0], 21, 250, (x, w, h, r) => mar2(x, w, h, r, h * .6), (x, w, h, r) => { x.fillStyle = 'rgba(255,60,50,.9)';
      for (let i = 0; i < 40; i++) x.fillRect(r() * w, h * .64 + r() * h * .3, 5, 3);
      }, k => {
      horizonte(k, 60, 40, 220, 110, 3, (x, zz) => zz > 55 || (Math.abs(x) < 30 && Math.abs(zz) < 30)); k.nc(0, 0, -150, 1, 1, 1, 0x000000);
      k.ncono(-30, 0, -150, 150, 110, 0x16302a, 14);   /* el Pico, detrás */
      k.caja(0, 0, 0, 26, 205, 26, 0x2e3a5c); k.caja(0, 205, 0, 18, 24, 18, 0x2e3a5c);
        k.caja(0, 229, 0, 10, 14, 10, 0x2e3a5c); k.ncil(0, 243, 0, .5, .5, 30, 0xff3344, 6);
        /* IFC */
      [[-84, -92, 140], [-78, -100, 112], [-90, -102, 90], [-70, -86, 70]].forEach(p => k.ncil(p[0], 0, p[1], 6, 6, p[2], 0x6f8ab0, 3));   /* Banco de China, prismas */
      [[0x28f0ff, -.5, .3], [0xff40d0, -.2, -.2], [0x60ff70, .15, .25], [0xffe040, .45, -.3], [0x28f0ff, .8, .1]].forEach((b, i) => k.nc(-10 + i * 12, 150, 20,
          4, 220, 4, b[0], 0, b[1] * .9 + (i % 2 ? -.1 : .1)));
        /* haces de luz de la bahía */
      k.caja(46, 0, -10, 22, 150, 22, 0x2a3556); k.ncil(46, 150, -10, 6, 10, 40, 0xff44aa, 6);
        k.ncil(46, 190, -10, .5, .5, 30, 0xffffff, 5);   /* Central Plaza con su mástil de neón */
      const r = semilla(33); for (let i = 0; i < 6; i++) { const x = r(-90, 90), zz = r(75, 190);
        k.nc(x, .4, zz, 14, 3, 6, 0x6a1814); k.ncono(x - 2, 3, zz, 3.4, 15, 0x5a2418, 4);
        k.ncono(x + 3, 3, zz, 2.8, 11, 0x6a301c, 4); k.nc(x, 18, zz, .9, .9, .9, 0xffd070);
        }   /* juncos con velas rojas */
      return {}; });
    /* ======================= 2 · SÍDNEY: la Ópera y el puente de la bahía ======================= */
    ciudad(CIU[1], 22, 250, (x, w, h, r) => mar2(x, w, h, r, h * .46), null, k => {
      horizonte(k, 46, 60, 220, 100, 4, (x, zz) => zz > -10);
      k.nc(0, 0, 18, 100, 5, 56, 0xbca98a);
      [[-30, 34, 20], [-4, 28, 17], [20, 20, 13]].forEach((q, i) => { [-1, 1].forEach(sg => { k.ngeo(new T.ConeGeometry(q[2], q[1], 6), sg > 0 ? 0xf6eed8 : 0xe6d4aa,
          q[0] + sg * 5, 5 + q[1] / 2, 18 + i * 3, sg * .5 + .3, sg * -.18, 1);
        }); });
        /* las velas */
      for (let i = 0; i < 26; i++) { const t0 = i / 26, t1 = (i + 1) / 26, x0 = -75 + t0 * 150, x1 = -75 + t1 * 150, y0 = 56 * (1 - Math.pow((x0) / 75, 2)) + 22,
          y1 = 56 * (1 - Math.pow(x1 / 75, 2)) + 22, L = Math.hypot(x1 - x0, y1 - y0) + .6;
        k.nc((x0 + x1) / 2, (y0 + y1) / 2 - 1.5, -60, L, 3, 5, 0x56627e, 0, Math.atan2(y1 - y0, x1 - x0));
        }
      k.nc(0, 20, -60, 160, 3, 14, 0x4a5470); for (let i = 0; i < 30; i++) [-7, 7].forEach(sg => k.nc(-75 + i * 5.2, 23, -60 + sg, .9, .9, .9, 0xffe0a0));
        for (let i = 0; i < 26; i++) { const x = -70 + i * 5.4, yy = 56 * (1 - Math.pow(x / 75, 2)) + 21;
        if (yy > 24) k.nc(x, 22, -60, .5, yy - 22, .5, 0xd8b070); }
      return {}; });
    /* ======================= 3 · TOKIO: torre de Tokio, cruce de Shibuya, templo con la campana ======================= */
    ciudad(CIU[2], 23, 250, null, (x, w, h, r) => { x.strokeStyle = 'rgba(255,255,255,.55)';
      x.lineWidth = 6; for (let i = 0; i < 8; i++) { x.beginPath();
      x.moveTo(w * .3, h * .5 + i * 6 - 24); x.lineTo(w * .7, h * .5 + i * 6 - 24);
      x.stroke(); x.beginPath(); x.moveTo(w * .5 + i * 6 - 24, h * .3);
      x.lineTo(w * .5 + i * 6 - 24, h * .7); x.stroke(); } }, k => {
      horizonte(k, 70, 30, 210, 90, 5, (x, zz) => Math.hypot(x - 130, zz + 5) < 34);
      for (let i = 0; i < 6; i++) { const h0 = i * 22, r1 = 14 - i * 2, r2 = 14 - (i + 1) * 2;
        k.ncil(130, h0, -5, r1, Math.max(.8, r2), 22, i % 2 ? 0xf2f0ea : 0xff5a22, 4);
        }
      k.nc(130, 42, -5, 11, 4, 11, 0xff7a40); k.nc(130, 84, -5, 6, 3, 6, 0xff7a40); k.ncil(130, 132, -5, .4, .4, 26, 0xff3030, 4);      /* torre de Tokio */
      [[-50, 20, 0xc02a6c], [-42, 30, 0x1a9cc0], [40, 24, 0x8a6a2a], [52, 14, 0x2a7a6a], [-60, 6, 0xc05a1a]].forEach((p, i) => { k.nc(p[0], 20, p[1], 13, 15, 1.5, p[2], i * .6); });
        /* carteles de neón de Shibuya */
      for (let i = 0; i < 3; i++) k.nc(90, 6 + i * 11, 20, 24 - i * 6, 2.2, 24 - i * 6, 0x9a2418, 0);
        k.ncono(90, 38, 20, 14, 10, 0x5a1a12, 4); k.nc(78, 0, 40, 14, 2, 10, 0x7a3a22);
        k.ncil(78, 2, 40, 3, 3, 8, 0x3a2a18, 8);   /* pagoda y la campana */
      k.ncono(-210, 0, -235, 150, 170, 0x2a3a5c, 16); k.ncono(-210, 120, -235, 44, 50, 0xe8eef8, 16);   /* el Fuji, al fondo */
      return {}; });
    /* ======================= 4 · DUBÁI: Burj Khalifa ======================= */
    ciudad(CIU[3], 24, 250, (x, w, h, r) => { x.fillStyle = '#06173a'; x.beginPath(); x.ellipse(w * .5, h * .72, w * .34, h * .1, 0, 0, TAU); x.fill(); }, null, k => {
      horizonte(k, 50, 50, 220, 120, 6, (x, zz) => Math.hypot(x, zz) < 34);
      const tiers = [[16, 14, 60], [14, 12, 56], [12, 10, 52], [10, 8, 48], [8, 6, 46], [6, 4.5, 40], [4.6, 3.2, 36], [3.4, 2.2, 30]];
        let y = 0; tiers.forEach((q, i) => { k.cil(0, y, 0, q[1], q[0], q[2], i % 2 ? 0x3a4a6a : 0x46587a, 6 + (i % 3), 20); y += q[2]; });
      k.ncil(0, y, 0, .3, 2, 26, 0xdde8ff, 6); k.ncil(0, y + 26, 0, .12, .3, 20, 0xffffff, 5);   /* aguja con luz */
      k.ncil(120, 0, -30, 1.5, 9, 110, 0xf2f4fa, 3); k.ncil(120, 0, -30, 11, 11, 4, 0x28c8ff, 3);
        k.ncil(120, 100, -30, 3, 3, 14, 0x28c8ff, 3);   /* Burj Al Arab, la vela */
      k.nc(0, 0, 0, 40, .6, 40, 0xffb84a); [[-90, 14, 120], [70, -20, 90]].forEach(p => k.caja(p[0], 0, p[1], 20, p[2], 20, 0x2e3a5c));
      return { h: y + 46 }; });
    /* ======================= 5 · MADRID: Puerta del Sol, el reloj de Gobernación y las uvas ======================= */
    ciudad(CIU[4], 25, 250, null, (x, w, h, r) => { x.fillStyle = 'rgba(255,230,170,.9)';
      for (let i = 0; i < 900; i++) { const a = r(0, TAU), d = r(0, 120);
      x.fillRect(w / 2 + Math.cos(a) * d * 1.3, h / 2 + 20 + Math.sin(a) * d, 2, 2);
      } }, k => {
      k.cx += 150; k.cz += 50; horizonte(k, 60, 70, 220, 60, 7); k.caja(0, 0, -70, 100, 28, 36, 0x7a3a2a);
        k.nc(0, 0, -52, 100, 26, 2, 0xe8b878);   /* Real Casa de Correos, fachada iluminada */
      k.caja(0, 28, -70, 18, 52, 18, 0x8a4a38); k.nc(0, 58, -60.6, 14, 14, 1, 0xfff0c8);
        k.nc(0, 58, -79.4, 14, 14, 1, 0xfff0c8); k.nc(-9.6, 58, -70, 1, 14, 14, 0xfff0c8);
        k.nc(9.6, 58, -70, 1, 14, 14, 0xfff0c8); k.ncono(0, 80, -70, 13, 26, 0x3a3a46, 8);
        k.caja(-70, 0, -20, 24, 36, 24, 0xd8d0c0); k.ncono(-70, 36, -20, 13, 14, 0x2a8a7a, 10);
        k.nesf(-70, 52, -20, 2, 0xffd060); k.nesf(0, 50, -70, 2, 0xffd060);
        /* torre del reloj con las uvas */
      for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) k.nc(-46 + i * 8.4, 4 + j * 11, -51.7, 4.4, 7, .6, 0x6a4020);   /* ventanas de la Casa de Correos */
      [-40, 40].forEach(x => { k.caja(x, 0, 30, 30, 34, 22, 0x4a3a34); k.nc(x, 0, 18.5, 30, 30, 1.5, 0xd8a86a); });
      return { reloj: [0, 62, -70] }; });
    /* ======================= 6 · LONDRES: Big Ben, el Parlamento, Tower Bridge y la noria ======================= */
    const OJO = { g: null }; 
    ciudad(CIU[5], 26, 250, (x, w, h, r) => { x.strokeStyle = '#06173a';
      x.lineWidth = 56; x.beginPath(); x.moveTo(0, h * .62);
      x.bezierCurveTo(w * .3, h * .4, w * .6, h * .8, w, h * .55);
      x.stroke(); }, null, k => {
      horizonte(k, 50, 60, 220, 70, 8, (x, zz) => Math.abs(zz - 20) < 18 && Math.abs(x) < 190);
      k.caja(-40, 0, -45, 20, 120, 20, 0x6a5a3a); k.nc(-40, 92, -55.4, 14, 14, 1, 0xfff0c0);
        k.nc(-40, 92, -34.6, 14, 14, 1, 0xfff0c0); k.nc(-50.4, 92, -45, 1, 14, 14, 0xfff0c0);
        k.nc(-29.6, 92, -45, 1, 14, 14, 0xfff0c0); k.caja(-40, 120, -45, 23, 18, 23, 0x7a6840);
        k.ncono(-40, 138, -45, 15, 34, 0x3a4a50, 4);   /* Elizabeth Tower */
      k.nc(10, 0, -48, 100, 30, 24, 0xcaa660); for (let i = 0; i < 16; i++) { [-12.2, 12.2].forEach(s => { k.nc(-34 + i * 6, 6, -48 + s, 3, 11, .6, 0x5a4420);
        k.nc(-34 + i * 6, 19, -48 + s, 3, 8, .6, 0x5a4420);
        k.ncono(-34 + i * 6, 30, -48 + s * .9, 1.1, 5, 0xe0c488, 4);
        });
        } k.nc(-8, 30, -48, 6, 16, 6, 0xd8b878); k.nc(60, 30, -48, 6, 22, 6, 0xd8b878);
        /* Parlamento */
      [-35, 35].forEach(x => { k.caja(80 + x, 0, 40, 12, 52, 12, 0x6a7a96); k.ncono(80 + x, 52, 40, 8, 10, 0x4a5a76, 4); k.nc(80 + x, 44, 40, 14, 3, 14, 0xc8d6ee); });
        k.nc(80, 28, 40, 58, 4, 10, 0x3a4a8a); k.nc(80, 4, 40, 58, 3, 10, 0x2a3a6a);
        k.nc(80, 46, 40, 58, 3, 5, 0x8ab6ff);   /* Tower Bridge, pasarela azul */
      return {}; });
    /* la noria de Londres: gira aparte (una llamada más) */
    { const c = CIU[5], g = new T.Group(); g.position.set(c.x - 90, 48, c.z + 60);
      const P = [], N = [], R = 44; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU;
      N.push([B(5, 1, 1.2), 0xdde6ff, o => { o.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); o.rotation.z = a + PI / 2; }]);
      } for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; N.push([B(3, 3, 3), 0x7ee8ff, o => o.position.set(Math.cos(a) * (R + 2), Math.sin(a) * (R + 2), 0)]);
      N.push([B(R * 2, .5, .5), 0xaab8d8, o => { o.rotation.z = a; }]);
      }
      const m = new T.Mesh(une(N), MN); g.add(m); tira.push(m.geometry); z.g.add(g); OJO.g = g; }
    /* ======================= 7 · RÍO DE JANEIRO: Copacabana, el Cristo y el Pan de Azúcar ======================= */
    ciudad(CIU[6], 27, 250, (x, w, h, r) => { mar2(x, w, h, r, h * .62);
      x.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 700; i++) { const a = r(.15, .85) * PI, d = r(.0, 1);
      x.fillRect(w * (.2 + .6 * (i / 700)) + r(-6, 6), h * .6 - 6 - Math.sin((i / 700) * PI) * 20 + r(-12, 0), 2, 2);
      } }, null, k => {
      horizonte(k, 46, 50, 200, 90, 9, (x, zz) => zz > 30);
      k.ncono(210, 0, -10, 90, 70, 0x1a3a28, 14); k.nc(210, 70, -10, 16, 7, 16, 0xdcdfea);
        k.ncono(210, 77, -10, 8.5, 40, 0xffffff, 8); k.nc(210, 105, -10, 64, 5, 5, 0xffffff);
        k.nesf(210, 120, -10, 5, 0xffffff);   /* el Cristo con focos blancos */
      k.nesf(150, 0, 60, 50, 0x1e3a2a, 1, 1.5, 1); k.nc(150, 70, 60, 3, 3, 3, 0xffd8a0);   /* Pan de Azúcar */
      return {}; });
    /* ======================= 8 · NUEVA YORK: Times Square, la bola de cristal y el Empire State ======================= */
    ciudad(CIU[7], 28, 250, null, (x, w, h, r) => { x.fillStyle = 'rgba(255,240,200,.9)';
      for (let i = 0; i < 700; i++) x.fillRect(w / 2 - 40 + r(-1, 1) * 40 + r(-20, 20), h / 2 - 90 + r() * 180, 2, 2);
      }, k => {
      horizonte(k, 40, 90, 220, 120, 10, (x, zz) => Math.abs(x) < 120 && Math.abs(zz) < 90);
      const r = semilla(40), COL = [0xa01830, 0x1ea8c8, 0xc86a1a, 0xa81ec8, 0xc8aa1e, 0x38c85c];
      for (let i = 0; i < 7; i++) { const x0 = -90 + i * 30;
        [-1, 1].forEach(sg => { const h = r(50, 92); k.caja(x0, 0, sg * 52, 24, h, 36, 0x2a2e48);
        for (let j = 0; j < 2; j++) k.nc(x0 + r(-3, 3), 8 + j * r(14, 24), sg * 33.2, r(9, 13), r(6, 9), 1.2, COL[Math.floor(r(0, 6))]);
        });
        }
      { const rt = semilla(77); for (let i = 0; i < 26; i++) { const tx = -110 + i * 9 + rt(-2, 2), tz = rt(-9, 9), tc = i % 3 ? 0xffc820 : 0xd0d0d8;
        k.nc(tx, .3, tz, 8, 2.2, 3.6, tc); k.nc(tx + .5, 2.5, tz, 4.4, 1.8, 3, tc);
        k.nc(tx + .5, 4.3, tz, 1.6, .8, .8, 0xffffff); } }   /* taxis y coches en la calle */
      k.caja(60, 0, -52, 26, 118, 30, 0x2a2e48); k.ncil(60, 118, -52, .5, .5, 36, 0xcccccc, 6);   /* edificio de la bola, con su mástil */
      for (let i = 0; i < 6; i++) k.caja(-120, i * 40, -170, 30 - i * 4, 40, 30 - i * 4, 0x30344e);
        k.ncil(-120, 240, -170, .4, 1.6, 40, 0xffffff, 6);   /* Empire State */
      k.ncil(120, 0, 110, 20, 16, 48, 0x8a8a92, 6); k.ncono(120, 48, 110, 13, 70, 0x3aa08c, 8);
        k.nc(120, 112, 110, 17, 3, 17, 0x3aa08c); k.nc(138, 112, 110, 5, 40, 5, 0x3aa08c, 0, -.35);
        k.nesf(147, 156, 110, 5, 0xffd860);   /* Estatua de la Libertad */
      return {}; });
    /* la bola de cristal (baja por el mástil mientras pasas) */
    const BOLA = new T.Mesh(new T.IcosahedronGeometry(4.2, 1), mat({ basico: true, vcol: false, color: 0xfff2c8 }));
      z.g.add(BOLA); tira.push(BOLA.geometry); BOLA.position.set(CIU[7].x + 60, 155, CIU[7].z - 52);
    /* ======================= 9 · BARCELONA: Montjuïc, las Torres Venecianas, la Fuente Mágica y la feria ======================= */
    const FUENTE = { x: CIU[8].x + 110, z: CIU[8].z + 54, y: .3 };
    ciudad(CIU[8], 29, 260, null, (x, w, h, r) => { x.fillStyle = '#10204a';
      x.beginPath(); x.arc(w * .5 + 110 / 520 * w, h * .5 + 54 / 520 * h, 30 / 520 * w * 1.05, 0, TAU);
      x.fill(); x.fillStyle = 'rgba(255,210,120,.95)'; for (let i = 0; i < 600; i++) { const d = r(40, 140), a = r(0, TAU);
      x.fillRect(w * .5 + Math.cos(a) * d * .9, h * .5 + 60 + Math.sin(a) * d * .9, 2, 2);
      } }, k => {
      horizonte(k, 40, 130, 230, 60, 11, (x, zz) => zz < 10 || (Math.abs(zz - 54) < 40 && x > -60 && x < 330));
      k.ncono(300, 0, 60, 130, 54, 0x1e3a26, 16);   /* la montaña de Montjuïc, al fondo */
      k.nc(262, 52, 56, 30, 22, 100, 0xe6c488); k.nesf(262, 76, 56, 15, 0x7ac0a0, 1, .9, 1);
        k.ncil(262, 88, 56, 2.4, 2.4, 8, 0xe6c488, 8); [-46, 46].forEach(s2 => { k.nc(262, 52, 56 + s2, 10, 30, 10, 0xe6c488); k.ncono(262, 82, 56 + s2, 7, 10, 0xb0603a, 4); });
        /* Palau Nacional */
      for (let i = 0; i < 6; i++) k.nc(214 + i * 8, 4 + i * 8, 56, 8, 3, 60 - i * 3, 0xd8b078);   /* escalinata hasta el Palau */
      [22, 86].forEach(zz => { k.nc(70, 0, zz, 14, 86, 14, 0xd0602a);
        k.nc(70, 86, zz, 17, 5, 17, 0xf0c088); k.nc(70, 91, zz, 10, 10, 10, 0xf0d098);
        k.ncono(70, 101, zz, 7.5, 22, 0xf0c040, 8); [-1, 1].forEach(a => [-1, 1].forEach(b => k.nc(70 + a * 6.6, 0, zz + b * 6.6, 1.6, 86, 1.6, 0xf4d8a0)));
        [18, 38, 58, 76].forEach(y => k.nc(70, y, zz, 15.4, 2, 15.4, 0xf4d8a0));
        [-1, 1].forEach(a => [26, 46, 66].forEach(y => { k.nc(70 + a * 7.05, y, zz, .5, 9, 5, 0xffe8b0);
        k.nc(70, y, zz + a * 7.05, 5, 9, .5, 0xffe8b0); }));
        [-1, 1].forEach(u => { k.nc(70 + u * 5.4, 60, zz, 1.4, 6, 1.4, 0xffe8b0);
        k.nc(70, 60, zz + u * 5.4, 1.4, 6, 1.4, 0xffe8b0); });
        });
        /* las Torres Venecianas, en la plaza de España */
      for (let i = 0; i < 24; i++) { const a = i / 23, yy = 80 - Math.sin(a * PI) * 18;
        k.nc(70, yy, 22 + a * 64, 1.6, 1.6, 1.6, i % 2 ? 0xffe8b0 : 0xff9a50);
        }   /* guirnalda entre las torres */
      k.ncil(110, .5, 54, 30, 30, .5, 0x2f6cff, 48);   /* la Fuente Mágica */
      return {}; });
    /* noria de la feria + atracciones de luces */
    const NORIA = new T.Group(); NORIA.position.set(CIU[8].x + 60, 38, CIU[8].z + 140);
      { const N = [], R = 34; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU;
      N.push([B(5.2, 1.2, 1.2), i % 2 ? 0xff4a8a : 0x4ad8ff, o => { o.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); o.rotation.z = a + PI / 2; }]);
      } for (let i = 0; i < 14; i++) { const a = i / 14 * TAU;
        N.push([B(3.4, 3.4, 3.4), [0xffd23a, 0xff5aa0, 0x5aff9a][i % 3], o => o.position.set(Math.cos(a) * (R + 2.4), Math.sin(a) * (R + 2.4), 0)]);
      N.push([B(R * 2, .5, .5), 0xaab8d8, o => { o.rotation.z = a; }]);
      }
      const m = new T.Mesh(une(N), MN); NORIA.add(m); tira.push(m.geometry); z.g.add(NORIA); }
    /* ====================================== EL DRAGÓN ====================================== */
    const NS = 72, SP = 1.5, KR = 9, ADV = 14;
    const radio = k => { const q = k / (NS - 1); return q < .07 ? mz(NUEVO ? 1.25 : 1, NUEVO ? 1.7 : 1.6, q / .07) : q < .5 ? mz(NUEVO ? 1.7 : 1.6, 2.2, (q - .07) / .43) : mz(2.2, .2, ss(.5, 1, q)); };
    const matViejo = mat({ vcol: false, rough: .42, metal: .22, emis: 0x1c0204, emisInt: 1 });
    const matD = NUEVO ? (() => { const m = nodo(GLX['dragon/dragon-segmento.glb'], 'segmento').material; m.envMapIntensity = 0; m.roughness = .5; m.metalness = .15; m.emissive = new T.Color(0x240306); m.emissiveIntensity = 1;
      m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', 'varying float vBelly;\nvarying vec3 vBase;\n#include <common>').replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\n vBase = color.rgb; vBelly = smoothstep(.12, .3, max(color.r, max(color.g, color.b)) - min(color.r, min(color.g, color.b)));\n#else\n vBase = vec3(1.0); vBelly = 0.0;\n#endif');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', 'varying float vBelly;\nvarying vec3 vBase;\n#include <common>').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vBase, vBelly);'); }; return m; })() : matViejo;
    const matCre = NUEVO ? (() => { const m = nodo(GLX['dragon/dragon-cresta.glb'], 'cresta').material; m.envMapIntensity = 0; m.emissive = new T.Color(0x6a4200); m.emissiveIntensity = 1; return m; })() : null;
    const cuerpo = new T.InstancedMesh(NUEVO ? nodo(GLX['dragon/dragon-segmento.glb'], 'segmento').geometry : new T.SphereGeometry(1, 12, 9), matD, NS), puas = new T.InstancedMesh(NUEVO ? nodo(GLX['dragon/dragon-cresta.glb'], 'cresta').geometry : new T.ConeGeometry(.5, 1, 5), NUEVO ? matCre : mat({ vcol: false,
        rough: .4, metal: .5, emis: 0x6a4200, emisInt: 1, color: 0xf2b53a }), NS), vientre = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), mat({ vcol: false,
        rough: .5, emis: 0x5a3a00, emisInt: 1, color: 0xf0c050 }), NS);
    vientre.visible = !NUEVO;
    [cuerpo, puas, vientre].forEach(m => { m.frustumCulled = false; z.g.add(m); if (!NUEVO) tira.push(m.geometry); });
      const CG = new T.Color(), cR = new T.Color(), cO = new T.Color(0xf2b53a);
    for (let k = 0; k < NS; k++) { cR.set(k % 6 < 2 ? 0x9a0c14 : k % 6 < 4 ? 0x7e0a12 : 0xb01a14);
      cR.lerp(CG.set(0xd8861a), Math.pow(k / NS, 2.2) * .7); cuerpo.setColorAt(k, cR.convertSRGBToLinear());
      }
    let cabeza, ojos = [], bigote, mandi = null;
    if (NUEVO) { const CG0 = GLX['dragon/dragon-cabeza.glb']; cabeza = CG0.scene; const ojoMat = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
      cabeza.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; if (o.name === 'ojo_i' || o.name === 'ojo_d') { o.material = ojoMat; ojos.push(o); } else { const m = o.material; m.envMapIntensity = 0; m.roughness = .5; m.metalness = .15; m.emissive = new T.Color(0x2a0508); m.emissiveIntensity = 1; } if (o.name === 'mandibula') mandi = o; });
      z.g.add(cabeza);
      bigote = ['bigote_i', 'bigote_d'].map(n => { const e = nodo(CG0, n), sg = e && e.position.x < 0 ? -1 : 1, g = new T.Group(); if (e) g.position.copy(e.position); g.scale.setScalar(1.25);
        const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0, 0, 0), V3(sg * 1.6, .2, 1.8), V3(sg * 3.4, -.9, 2.6), V3(sg * 5.2, -2.4, 2.2)]), 24, .07, 7), mat({ vcol: false, color: 0xf2b53a, basico: true })); g.add(tb); cabeza.add(g); tira.push(tb.geometry); return g; }); }
    else {
    const cab = (() => { const P = [], c = 0xc8161c, o = 0xf2b53a;   /* cabeza: +z delante, +y arriba */
      P.push([B(2.5, 1.7, 3.6), c, ob => ob.position.set(0, .1, 1.6)]);
        P.push([B(2.2, .9, 2.6), c, ob => ob.position.set(0, -.1, 3.4)]);
        P.push([B(2.3, .8, 2.8), 0xa00e14, ob => { ob.position.set(0, -.9, 3.1); ob.rotation.x = .12; }]);
      for (let i = -2; i <= 2; i++) { P.push([CO(.14, .6, 4), 0xffffff, ob => { ob.position.set(i * .42, -.52, 4.5); ob.rotation.x = PI; }]);
        P.push([CO(.14, .6, 4), 0xffffff, ob => ob.position.set(i * .42, -.5, 4.3)]);
        }
      [-1, 1].forEach(s => { P.push([CO(.32, 4.2, 6), o, ob => { ob.position.set(s * .95, 1.5, -.6);
        ob.rotation.set(-1.1, 0, -s * .35); }]); P.push([CO(.5, 1.6, 6), 0x3a0508, ob => { ob.position.set(s * 1.0, .85, 3.4);
        ob.rotation.x = -PI / 2; }]); P.push([B(.5, .35, 1.7), o, ob => { ob.position.set(s * .8, .85, 2.3);
        ob.rotation.y = s * .15; }]); });
      for (let i = 0; i < 7; i++) P.push([CO(.5 + i * .02, 2.2 - i * .12, 5), o, ob => { ob.position.set(0, 1.3 - i * .1, -.6 - i * .75); ob.rotation.x = -1.9; }]);
        /* la melena */
      [-1, 1].forEach(s => { P.push([B(.95, .38, 1.5), 0x7a0a10, ob => { ob.position.set(s * .85, .98, 2.1);
        ob.rotation.z = -s * .28; }]); P.push([CO(.12, .5, 5), 0x1a0204, ob => { ob.position.set(s * .5, .3, 4.85);
        ob.rotation.x = PI / 2; }]); P.push([CO(.3, 2.4, 5), o, ob => { ob.position.set(s * 1.35, -.1, .6);
        ob.rotation.set(1.2, 0, -s * 1.1); }]); P.push([CO(.22, 1.8, 5), o, ob => { ob.position.set(s * 1.5, .3, 1.5);
        ob.rotation.set(1.3, 0, -s * 1.3); }]); });
      return une(P); })();
    cabeza = new T.Mesh(cab, mat({ vcol: true, rough: .4, metal: .2, emis: 0x2a0508, emisInt: 1 }));
      cabeza.frustumCulled = false; z.g.add(cabeza); tira.push(cabeza.geometry);
    const ojoM = mat({ basico: true, vcol: false, color: 0xfff6c0 }); ojos = [-1, 1].map(s => { const m = new T.Mesh(new T.SphereGeometry(.42, 10, 8), ojoM);
      m.position.set(s * 1.05, .62, 2.3); cabeza.add(m); return m;
      });
    bigote = [-1, 1].map(s => { const g = new T.Group();
      g.position.set(s * .9, -.05, 3.9); const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0, 0, 0), V3(s * 1.6, .2, 1.8), V3(s * 3.4, -.9,
          2.6), V3(s * 5.2, -2.4, 2.2)]), 14, .07, 5), mat({ vcol: false, color: 0xf2b53a, basico: true }));
      g.add(tb); cabeza.add(g); tira.push(tb.geometry); return g;
      });
    }
    const perla = new T.Mesh(new T.SphereGeometry(1.1, 12, 10), mat({ basico: true, vcol: false, color: 0xffe9a0 }));
      z.g.add(perla); const aura = new T.Sprite(new T.SpriteMaterial({ map: lienzo(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        g.addColorStop(0, 'rgba(255,230,150,1)'); g.addColorStop(.35, 'rgba(255,190,80,.45)');
        g.addColorStop(1, 'rgba(255,150,40,0)'); x.fillStyle = g;
        x.fillRect(0, 0, w, h); }), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      aura.scale.setScalar(9); z.g.add(aura);
    /* montura: cojín de terciopelo con ribete dorado entre el lomo y las patas del caldero (solo con los modelos de Blender) */
    const silla = new T.Group(), correas = []; if (NUEVO) { const perfil = [[0, -.32], [1.35, -.32], [1.62, -.22], [1.7, -.02], [1.62, .12], [1.2, .2], [0, .2]].map(q => new T.Vector2(q[0], q[1]));
      const cojin = new T.Mesh(new T.LatheGeometry(perfil, 72), mat({ vcol: false, color: 0x8a0c18, rough: .85, emis: 0x2a0306, emisInt: 1 })), aro = new T.Mesh(new T.TorusGeometry(1.66, .08, 14, 96), mat({ vcol: false, color: 0xf2b53a, metal: .6, rough: .35, emis: 0x6a4200, emisInt: 1 }));
      aro.rotation.x = PI / 2; aro.position.y = -.02; silla.add(cojin, aro); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, bo = new T.Mesh(new T.SphereGeometry(.1, 10, 8), mat({ vcol: false, color: 0xf2b53a, metal: .6, rough: .35, emis: 0x6a4200, emisInt: 1 })); bo.position.set(Math.cos(a) * 1.5, .15, Math.sin(a) * 1.5); silla.add(bo); }
      silla.visible = false; z.g.add(silla); tira.push(cojin.geometry, aro.geometry);
      /* v53.62 · dos correas doradas rodean el cuerpo del dragón bajo el caldero y lo atan al lomo */
      var matCor = mat({ vcol: false, color: 0xd9a02e, metal: .55, rough: .4, emis: 0x5a3600, emisInt: 1 });
      for (let i = 0; i < 2; i++) { const c = new T.Mesh(new T.TorusGeometry(1.9, .14, 12, 64), matCor); c.name = 'correa' + i; c.visible = false; correas.push(c); z.g.add(c); tira.push(c.geometry); } }
    const lFon = luz(z, CIU[8].x + 110, 8, CIU[8].z + 54, 0x6090ff, 2.6, 70), lHead = luz(z, 0, 0, 0, 0xffa050, 1.4, 24), lBody = luz(z, 0, 0, 0, 0xff5030, 1.0, 16);
    const ps = Array.from({ length: NS }, () => V3(0, 0, 0)), hist = [], M4 = new T.Matrix4(), Vf = V3(0, 0, 0), Vs = V3(0, 0, 0), Vu = V3(0, 0, 0), UP = V3(0,
        1, 0), Q = new T.Quaternion(), Sc = V3(1, 1, 1), Pq = V3(0, 0, 0), hd = V3(0, 0, 0), swoop = [], SWC = new T.CatmullRomCurve3([V3(0, 0, 0), V3(1, 0, 0),
        V3(2, 0, 0), V3(3, 0, 0), V3(4, 0, 0), V3(5, 0, 0), V3(6, 0, 0)]), A1 = V3(0, 0, 0), A2 = V3(0, 0, 0), A3 = V3(0, 0, 0), A4 = V3(0, 0, 0);
    let ini = false, sw0 = 0;
    const pool = [], empuja = p => { const n = hist.length; if (n && hist[n - 1].distanceToSquared(p) <= .09) hist[n - 1].copy(p);
      else { const v = pool.pop() || V3(0, 0, 0); hist.push(v.copy(p));
      if (hist.length > 1200) pool.push(...hist.splice(0, 100)); } };
    const arranca = () => { ini = true; hist.length = 0;
      const pA = ruta.punto(uDe(TA), V3()), tA = ruta.tangente(uDe(TA), V3()), fd = V3(tA.x, 0, tA.z).normalize(), dr = V3(-fd.z, 0, fd.x), kk = (v, a, b, c) => pA.clone().addScaledVector(fd,
          a).addScaledVector(dr, b).add(V3(0, c, 0));
      const K = [kk(0, 320, 90, 28), kk(0, 120, 46, 15), kk(0, 4, -30, 2), kk(0, -80, -62, 8), kk(0, -120, -10, 1), kk(0, -62, 0, -(DY - .05)), kk(0, ADV, 0, -(DY - .05))];
        K.forEach((p, i) => SWC.points[i].copy(p)); SWC.updateArcLengths();
      for (let d = 110; d >= 0; d -= .6) hist.push(K[0].clone().addScaledVector(fd, d)); };   /* el cuerpo ya viene detrás de la cabeza */
    const DY = NUEVO ? 2.95 : 3.35;   /* el lomo del dragón queda justo bajo la base del caldero (−1,38 m): la olla se asienta en la montura */
    const cabezaEn = (t, o) => { const wS = 1 - Math.pow(1 - cl(t / TA, 0, 1), 3);
      SWC.getPointAt(wS, Pq); const u = uDe(t); ruta.punto(u + ADV / LONG, o);
      o.y -= DY; const k = ss(TA - 1.6, TA + 2.2, t); return o.lerpVectors(Pq, o, k);
      };
    const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
      /* movimiento reducido: el cuerpo ondula menos */
    const anim = (t, dv) => { const f = FASE.t; if (!ini) arranca(); cabezaEn(f, hd); empuja(hd);
      /* se reparte el cuerpo por el rastro */
      const last = hist.length - 1; ps[0].copy(hist[last]); let kk = 1, d0 = 0;
        for (let i = last; i > 0 && kk < NS; i--) { const a = hist[i], b = hist[i - 1], d = a.distanceTo(b);
        while (kk < NS && d0 + d >= kk * SP) { ps[kk].lerpVectors(a, b, (kk * SP - d0) / d);
        kk++; } d0 += d; } for (; kk < NS; kk++) ps[kk].copy(ps[kk - 1]);
      const w0 = t * 3.2; for (let k = 0; k < NS; k++) { const kp = ps[Math.max(0, k - 1)], kn = ps[Math.min(NS - 1, k + 1)];
        Vf.subVectors(kp, kn).normalize(); if (Vf.lengthSq() < .01) Vf.set(1, 0, 0);
        Vs.crossVectors(UP, Vf).normalize(); Vu.crossVectors(Vf, Vs);
        const am = (RM ? 1.1 : 3.6) * ss(0, 6, Math.abs(k - KR)) * (k < KR ? .6 : 1), lat = Math.sin(w0 - k * .42) * am, alt = Math.sin(w0 * .8 - k * .33 + 1) * am * .45;
        Pq.copy(ps[k]).addScaledVector(Vs, lat).addScaledVector(Vu, alt);
        if (k === 0) { hd.copy(Pq); }
        const r = radio(k); M4.makeBasis(A1.copy(Vs).multiplyScalar(r), A2.copy(Vu).multiplyScalar(NUEVO ? r : r * .94), A3.copy(Vf).multiplyScalar(NUEVO ? SP * 1.25 : SP * 1.3));
          M4.setPosition(Pq); cuerpo.setMatrixAt(k, M4);
        if (NUEVO) { M4.makeBasis(A1.copy(Vs).multiplyScalar(r * .45), A2.copy(Vu).multiplyScalar(r * (k % 2 ? .85 : .65)), A3.copy(Vf).multiplyScalar(SP * 1.05)); M4.setPosition(A4.set(Pq.x + Vu.x * r * .88, Pq.y + Vu.y * r * .88, Pq.z + Vu.z * r * .88)); }
          else { M4.makeBasis(A1.copy(Vs).multiplyScalar(r * .32), A2.copy(Vu).multiplyScalar(r * (k % 2 ? .7 : .55)), A3.copy(Vf).multiplyScalar(r * .32));
          M4.setPosition(A4.set(Pq.x + Vu.x * r * .98, Pq.y + Vu.y * r * .98, Pq.z + Vu.z * r * .98)); }
          puas.setMatrixAt(k, M4);
        M4.makeBasis(A1.copy(Vs).multiplyScalar(r * .7), A2.copy(Vu).multiplyScalar(r * .5), A3.copy(Vf).multiplyScalar(SP * .95));
          M4.setPosition(A4.set(Pq.x - Vu.x * r * .62, Pq.y - Vu.y * r * .62, Pq.z - Vu.z * r * .62));
          vientre.setMatrixAt(k, M4);
        if (k === 0) { Vf.subVectors(ps[0], ps[2]).normalize(); } }
      [cuerpo, puas, vientre].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      /* cabeza: delante, mirando a donde vuela */
      Vf.subVectors(ps[0], ps[3]).normalize(); Vs.crossVectors(UP, Vf).normalize();
        Vu.crossVectors(Vf, Vs); M4.makeBasis(Vs, Vu, Vf); cabeza.quaternion.setFromRotationMatrix(M4);
        cabeza.scale.setScalar(NUEVO ? 1.15 : 1.4); if (mandi) mandi.rotation.x = .1 + .09 * Math.sin(t * 2.1); cabeza.position.copy(ps[0]).addScaledVector(Vf, 1.3);
        const bb = Math.sin(t * 2.4); bigote.forEach((g, i) => { g.rotation.y = bb * .2 * (i ? 1 : -1); g.rotation.z = Math.sin(t * 3 + i) * .12; });
      perla.position.copy(cabeza.position).addScaledVector(Vf, 9 + Math.sin(t * 1.7) * .6).addScaledVector(Vu, 2.2);
        aura.position.copy(perla.position); lHead.p.copy(perla.position);
        lBody.p.set(FASE.x, FASE.y + 1.45 - 2, FASE.z);
      if (NUEVO) { const ks = ss(TA - 1.6, TA + 2.2, t); silla.visible = ks > .02; silla.scale.setScalar(Math.max(.01, ks)); silla.position.set(FASE.x, FASE.y - 1.38 - .15, FASE.z);
        correas.forEach((c, i) => { c.visible = ks > .02; c.scale.setScalar(Math.max(.01, ks)); const off = (i ? 1 : -1) * .95; c.rotation.set(0, Math.PI / 2 - FASE.h, 0); c.position.set(FASE.x + Math.sin(FASE.h) * off, FASE.y - DY, FASE.z + Math.cos(FASE.h) * off); }); } };
    /* ====================================== EVENTOS, LUCES Y SONIDO POR CIUDAD ====================================== */
    const PAL = [[1, .3, .25], [1, .75, .2], [.35, 1, .45], [.35, .7, 1], [1, .4, .85], [1, 1, .9], [.7, .45, 1]], PALCIU = { hk: [[1, .2, .15], [1, .8, .2]],
        sy: [[1, 1, 1], [1, .85, .4]], tk: [[1, .3, .6], [.4, .9, 1], [1, .9, .4]], db: [[.6, .85, 1], [1, 1, 1], [1, .8, .4]], md: [[1, .8, .3], [1, .35, .25]],
        ld: [[.4, .6, 1], [1, 1, 1], [1, .35, .35]], rj: [[1, 1, 1], [.3, 1, .5], [1, .9, .2]], ny: PAL, bc: PAL };
    let tFu = 1, ciA = -1, gen = 0, tCamp = 0, nCamp = 0, tChu = 0, tFx = 0, tBola = 0; const vTipo = V3(0, 0, 0);
    const rafaga = (id, cx, cz, n, rmax, hmin, hmax, tam) => { const pal = PALCIU[id] || PAL;
      for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = 40 + rnd() * rmax;
      fuego(cx + Math.cos(a) * d, hmin + rnd() * (hmax - hmin), cz + Math.sin(a) * d, pal[Math.floor(rnd() * pal.length)], tam || 1.1);
      } };
    /* rótulo con el nombre de la ciudad, pegado a la cabeza del viajero */
    const rot = (() => { const cv = document.createElement('canvas');
      cv.width = 1024; cv.height = 256; const tx = new T.CanvasTexture(cv);
      tx.encoding = T.sRGBEncoding; tira.push(tx); const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false,
          depthWrite: false, fog: false, toneMapped: false }));
      m.renderOrder = 998; m.visible = false; m.frustumCulled = false;
      m.scale.set(2.9, .725, 1); m.position.set(0, 1.12, -2.2);
      C.add(m); return { cv, tx, m, k: '' }; })();
    /* rótulo: panel, nombre de la ciudad, subtítulo ajustado al ancho y, si lo hay, línea extra (campanadas o ciudad siguiente) */
    const panelRot = x => { x.clearRect(0, 0, 1024, 256); x.fillStyle = 'rgba(14,8,30,.84)';
      x.beginPath(); x.roundRect ? x.roundRect(40, 14, 944, 228, 40) : x.rect(40, 14, 944, 228);
      x.fill(); x.strokeStyle = '#e8c060'; x.lineWidth = 5; x.stroke();
      x.textAlign = 'center'; };
    const ajusta = (x, txt, fs, ancho) => { do { x.font = 'italic ' + fs + 'px Georgia,serif'; fs -= 2; } while (x.measureText(txt).width > ancho && fs > 30); };
    const pintaRot = (c, a, ex) => {
      const L = IDI(), k = c.id + L + (ex || '');
      if (rot.k !== k) {
        rot.k = k; const x = rot.cv.getContext('2d'); panelRot(x);
        x.fillStyle = '#ffe9a8'; x.font = 'bold 64px Georgia,serif'; x.fillText(c.n[L] || c.n.es, 512, 70);
        const st = (c.id === 'bc' ? TXT.sub[L][1] : TXT.sub[L][0] + ' · 00:00') + '   ·   ' + c.s;
          x.fillStyle = '#ffffff'; ajusta(x, st, 46, 880); x.fillText(st, 512, 128);
        if (ex) { x.fillStyle = '#ffd96a'; x.font = 'bold 60px Georgia,serif'; x.fillText(ex, 512, 212); }
        rot.tx.needsUpdate = true;
      }
      rot.m.material.opacity = a;
    };
    let nL = 0;
    z.oculta = () => { rot.m.visible = false; };
    /* solo se dibuja la ciudad cercana (y sus norias): menos llamadas y sin monumentos de otras ciudades */
    const ocultaLejanas = () => { for (let i = 0; i < MESHES.length; i++) { const m = MESHES[i], v = FASE.x > m.c.x - 310 && FASE.x < m.c.x + 270;
      if (m.g.visible !== v) m.g.visible = v; } const vv = (i, a2, b2) => FASE.x > CIU[i].x - a2 && FASE.x < CIU[i].x + b2;
      if (OJO.g) OJO.g.visible = !NUEVO && vv(5, 310, 270); NORIA.visible = !NUEVO && vv(8, 310, 270);
      };
    /* tercera línea del rótulo: campanadas, ciudad siguiente o despedida (en Barcelona) */
    const NCAMP = { tk: 108, md: 12, ld: 12 };
    const lineaExtra = (c, ci) => { const LL = IDI(), NB = NCAMP[c.id] || 0;
      if (NB && nCamp > 0) return '♪ ' + TXT.camp[LL] + ' ' + nCamp + '/' + NB;
      if (ci < CIU.length - 1) return '→ ' + (CIU[ci + 1].n[LL] || CIU[ci + 1].n.es);
      return TXT.fin[LL] || TXT.fin.es; };
    /* efectos propios de cada ciudad: FXC[id](c, dC, dv, u, fin) — un trozo por ciudad, fácil de probar y ampliar */
    const FXC = {
      hk: (c, dC, dv, u, fin) => { tFx -= dv; if (tFx <= 0) { tFx = .1;
        chispa(5, c.x + (rnd() - .5) * 150, 6, c.z + 70 + rnd() * 90, () => [(rnd() - .5) * 8, 7 + rnd() * 9, (rnd() - .5) * 8], [1, .25 + rnd() * .3, .1], 1.1, .9, 1, 1.2);
        } },
      sy: (c, dC, dv, u, fin) => { tFx -= dv; if (tFx <= 0) { tFx = .04;
        const x0 = -75 + rnd() * 150, y0 = 56 * (1 - Math.pow(x0 / 75, 2)) + 22;
        chispa(4, c.x + x0, y0, c.z - 60 + (rnd() - .5) * 4, () => [(rnd() - .5) * 1.5, -2 - rnd() * 3, (rnd() - .5) * 1.5], [1, .85, .45], .8, 2.2, .35, 1.4);
        } },
      tk: (c, dC, dv, u, fin) => { if (dC < 170) { tCamp -= dv; if (tCamp <= 0 && nCamp < 108) { tCamp = 2.0; nCamp++; if (SN()) SN().campanaD(150, .6, 0); } } },
      db: (c, dC, dv, u, fin) => { tFx -= dv; if (tFx <= 0 && dC < 220) { tFx = .5;
        fuego(c.x + (rnd() - .5) * 16, 30 + rnd() * 230, c.z + (rnd() - .5) * 16, [.6, .85, 1], .7);
        } },
      md: (c, dC, dv, u, fin) => { if (dC < 210) { tCamp -= dv; if (tCamp <= 0 && nCamp < 12) { tCamp = 1.15;
        nCamp++; if (SN()) SN().campanaD(230, .7, 0); chispa(10, c.x + 150 + (rnd() - .5) * 30, 66, c.z - 20 + (rnd() - .5) * 30, () => [(rnd() - .5) * 5, 3 + rnd() * 3,
            (rnd() - .5) * 5], [.5, .9, .3], 1.4, 3.5, .6, 1, 1);
        } } },
      ld: (c, dC, dv, u, fin) => { if (dC < 220) { tCamp -= dv; if (tCamp <= 0 && nCamp < 12) { tCamp = 1.9; nCamp++; if (SN()) SN().campanaD(98, .9, 0); } } },
      rj: (c, dC, dv, u, fin) => { tFx -= dv; if (tFx <= 0) { tFx = .12;
        chispa(6, c.x + (rnd() - .5) * 200, 4, c.z + 40 + rnd() * 120, () => [(rnd() - .5) * 6, 4 + rnd() * 8, (rnd() - .5) * 6], [1, 1, 1], 1, 2.2, .5, 1.2, 1);
        } },
      ny: (c, dC, dv, u, fin) => { const q = cl((u - (uc[7] - 140 / LONG)) / (200 / LONG), 0, 1);
        BOLA.position.y = 155 - 32 * q; tFx -= dv; if (tFx <= 0 && dC < 150) { tFx = .08;
        chispa(8, c.x + (rnd() - .5) * 180, 80 + rnd() * 30, c.z + (rnd() - .5) * 60, () => [(rnd() - .5) * 5, -1 - rnd() * 2, (rnd() - .5) * 5], () => PAL[Math.floor(rnd() * PAL.length)],
            1.1, 5, .25, 1.4, 1);
        } },
      bc: (c, dC, dv, u, fin) => { tFx -= dv; if (tFx <= 0) { tFx = RM ? .25 : .025;
        const col = [[.35, .6, 1], [1, 1, 1], [.8, .4, 1], [1, .5, .8]][Math.floor(rnd() * 4)];
        lFon.c.setRGB(col[0], col[1], col[2]); for (let i = 0; i < 8; i++) { const a = rnd() * TAU, d = rnd() * 26;
        chispa(4, FUENTE.x + Math.cos(a) * d, .6, FUENTE.z + Math.sin(a) * d, () => [(rnd() - .5) * 4 + (-Math.cos(a)) * 1.8, 40 + rnd() * 20 + (26 - d) * .8, (rnd() - .5) * 4 + (-Math.sin(a)) * 1.8],
            col, 2.6, 3.4, 1, 1.1);
        } } if (fin > .05) { nL -= dv; if (nL <= 0) { nL = .16 * (1.3 - fin);
        rafaga('bc', c.x + 40, c.z, 1, 90, 40, 140, 1.3); } } },
    };
    z.dbg = () => ({ nCamp, ciA, tCamp });   /* solo para pruebas: estado de las campanadas */
    z.ani.push((t, dv, s, corre) => {
      if (FASE.tipo !== 'dragon') { if (ini) { ini = false; rot.m.visible = false; } return; }
      if (z._lt !== undefined && FASE.t < z._lt) { ini = false; ciA = -1; z._salva = -1; nL = 0; } z._lt = FASE.t;
      const f = FASE.t; anim(t, dv); rot.m.visible = true; ocultaLejanas();
      const u = FASE.u === undefined ? 0 : FASE.u, ci = FASE.ciu || 0, c = CIU[ci], dC = Math.abs(u - uc[ci]) * LONG;
      if (ci !== ciA) { ciA = ci; tCamp = 0; nCamp = 0; tBola = 0; if (SN()) { SN().fx('gentio', 0, .35); SN().fx('ooh', 0, .3); } }
      pintaRot(c, (1 - ss(200, 260, dC)) * (f < 3 ? ss(1, 3, f) : 1), lineaExtra(c, ci));
      if (OJO.g) OJO.g.rotation.z = t * .05; NORIA.rotation.z = -t * .06; RUEDAS.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * t * .05; });
      if (!corre) return;
      const fin = ss(DUR - 22, DUR - 4, f), aprox = f < TA ? .25 : 1;
      /* cohetes: de fondo, siempre; más cuando se pasa junto a la ciudad (medianoche) y en el final */
      tFu -= dv; if (tFu <= 0) { tFu = (RM ? 2.2 : 1) * (dC < 140 ? .28 : .75) * (1 - .5 * fin) * (f < 6 ? 2.5 : 1) + rnd() * .4;
        const a = FASE.h + (rnd() - .5) * 2.4, d = 90 + rnd() * 140;
          fuego(FASE.x + Math.cos(a) * d, 60 + rnd() * 110, FASE.z + Math.sin(a) * d, (PALCIU[c.id] || PAL)[Math.floor(rnd() * (PALCIU[c.id] || PAL).length)], .9 + rnd() * .7);
        }
      if (f < 6) { tChu -= dv; if (tChu <= 0 && f > 1.5) { tChu = .4;
        chispa(8, FASE.x + (rnd() - .5) * 40, FASE.y - 6, FASE.z + (rnd() - .5) * 40, () => [(rnd() - .5) * 3, 5 + rnd() * 5, (rnd() - .5) * 3], [1, .8, .35], .9, 1.2, .5, 1);
        } }
      const fxc = FXC[c.id]; if (fxc) fxc(c, dC, dv, u, fin); if (c.id !== 'ny') BOLA.position.y = 155;
      /* al llegar a la ciudad: salva de bienvenida */
      if (dC < 120 && z._salva !== ci) { z._salva = ci; rafaga(c.id, c.x, c.z, 5, 110, 45, 140, 1.3); }
      lBody.f = 1.0; });
  };
