/* OnRide · WILD WATERS — el decorado y la vida (v42.9)
   Lo carga onride-wildwaters.js y recibe su contexto (relieve, recorrido, materiales, partículas, luces de gruta, reloj de eventos).
   Por orden de viaje: embarcadero · río de la selva (peces, mariposas, guacamayos, monos, el ídolo que escupe agua, cocodrilos) · ruinas y cadena ·
   copas de los árboles · rápidos · la gran cascada y su arcoíris · laguna con delfines · bahía con el galeón a cañonazos, tiburones y campamento ·
   la roca del kraken · gruta (pecio, cristales, tesoro, kraken) · velo de agua · vuelta entre antorchas.
   Regla: nada entra en el gálibo de la barca (lo que salta, pasa por encima o cae a los lados).
   ORWILD_ESCENAS(ctx) → { avanza(est, dt, t, reloj, bandas), reinicia(t), quita() } */
window.ORWILD_ESCENAS = function (c) {
  'use strict';
  const T = c.T, W = c.W, R = c.R, K = c.K, V3 = c.V3, TX = c.TX, PZ = c.piezas, cl = c.cl, ss = c.ss, mz = c.mz, sK = c.sK, tK = c.tK, AG = c.AG, VIA = c.VIA, ALTO = c.ALTO, TAU = Math.PI * 2;
  const rnd = c.semilla(20261208), rr = (a, b) => a + (b - a) * rnd(), geos = c.geos;
  const ANI = [];            /* lo que se mueve: fn(est, dt, t, reloj) */
  const REI = [];            /* lo que hay que devolver a su sitio al saltar en el tiempo */
  const v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), v3 = V3(0, 0, 0), o3 = new T.Object3D(), m4 = new T.Matrix4(), q1 = new T.Quaternion(), eu = new T.Euler();
  const en = (k, lat, dy, sal) => R.en(sK(k), lat || 0, dy || 0, sal), rumboK = k => R.rumbo(sK(k));
  const lin = h => { const k = K(h); return [k.r, k.g, k.b]; };
  /* acumulador de piezas: se funden en una sola malla (color por vértice que multiplica a la textura) */
  function acum() { const pz = [], id = x => x, col = k => { if (k === undefined) k = 1; const a = typeof k === 'number' ? [k, k, k] : k; return () => a; };
    const A = { n: 0,
      geo(g, x, y, z, rx, ry, rz, k, ex, ey, ez) { pz.push([g, col(k), o => { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.set(ex || 1, ey || ex || 1, ez || ex || 1); }]); A.n++; return A; },
      caja(w, h, d, x, y, z, rx, ry, rz, k) { return A.geo(new T.BoxGeometry(w, h, d), x, y, z, rx, ry, rz, k); },
      cil(r1, r2, h, x, y, z, rx, ry, rz, k, seg) { return A.geo(new T.CylinderGeometry(r1, r2, h, seg || 10), x, y, z, rx, ry, rz, k); },
      /* un palo entre dos puntos */
      palo(a, b, r, k, seg) { const g = new T.CylinderGeometry(r, r, 1, seg || 7); pz.push([g, col(k), o => { o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.scale.set(1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 1); o.quaternion.setFromUnitVectors(v1.set(0, 1, 0), v2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); }]); A.n++; return A; },
      malla(mate, G) { const g = c.fusion(T, id, pz, true); geos.push(g); const m = new T.Mesh(g, mate); m.frustumCulled = false; if (G) G.add(m); return m; } };
    return A; }
  const grupo = (x, y, z, ry, radio, cueva) => { const G = new T.Group(); G.position.set(x, y, z); G.rotation.y = ry || 0; c.pon(G, x, z, radio || 30, cueva); return G; };
  /* materiales comunes */
  const mMad = c.objeto({ tex: TX.madera, tri: 1, local: 1, rep: .45, tinte: [1.3, 1.05, .82], vcol: 1 }), mMadO = c.objeto({ tex: TX.madera, tri: 1, local: 1, rep: .45, tinte: [.72, .52, .38], vcol: 1 });
  const mBam = c.objeto({ tex: TX.bambu, tri: 1, local: 1, rep: .6, tinte: [1.5, 1.4, 1.1], vcol: 1 }), mPaj = c.objeto({ tex: TX.paja, tri: 1, local: 1, rep: .4, tinte: [1.7, 1.5, 1.15], vcol: 1, lados: 1 });
  const mPiedra = c.objeto({ tex: TX.musgo, tri: 1, local: 1, rep: .22, tinte: [1.25, 1.3, 1.1], vcol: 1 }), mRoca = c.objeto({ tex: TX.roca, tinte: [1.7, 1.65, 1.5] }), mCosta = c.objeto({ tex: TX.costa, tinte: [1.5, 1.45, 1.3] });
  const mHie = c.objeto({ tex: TX.hierro, tri: 1, local: 1, rep: .8, tinte: [.8, .76, .72], vcol: 1, brillo: 1.3 }), mCol = c.objeto({ vcol: 1 }), mCol2 = c.objeto({ vcol: 1, lados: 1 });
  const mBarril = c.objeto({ tex: TX.barril1, tinte: [1.5, 1.4, 1.25] }), mCaja = c.objeto({ tex: TX.caja, tinte: [1.5, 1.4, 1.25] }), mFarol = c.objeto({ tex: TX.farol, tinte: [1.3, 1.25, 1.2] });
  const mLuz = c.objeto({ emi: [5.2, 3.4, 1.3], tinte: [1, .8, .5] });   /* cristal de farol encendido */
  /* llamas: cuadros que miran a quien viaja, uno por llama, con parpadeo */
  const FUEGOS = [];   /* [x, y, z, tamaño] */
  const fuego = (x, y, z, tam) => { FUEGOS.push({ p: V3(x, y, z), tam: tam || .5, f: rnd() * 9, t: 0 }); };

  /* =========================================================== VEGETACIÓN =========================================================== */
  const TG = c.TG(), XA = TG.X0 + TG.NX * TG.PASO, ZA = TG.Z0 + TG.NZ * TG.PASO;
  const enEstacion = (x, z) => Math.abs(x) < 10 && z > -24 && z < 34;
  const HUECOS = [];   /* [x, z, radio]: sitios reservados para construcciones */
  const libre = (x, z, r) => { for (let i = 0; i < HUECOS.length; i++) { const h = HUECOS[i]; if (Math.hypot(x - h[0], z - h[1]) < h[2] + (r || 0)) return false; } return !enEstacion(x, z); };
  /* reservas: ídolo, puerta de las ruinas, templo de la cima, campamento, roca del kraken, salida de la gruta */
  [[7.0, 13, 9], [10.05, 0, 9], [14.0, 0, 10], [29.3, 24, 12], [35.35, 0, 8]].forEach(q => { const p = en(q[0], q[1]); HUECOS.push([p.x, p.z, q[2]]); });
  const pend = (x, z) => Math.hypot(c.suelo(x + 1.2, z) - c.suelo(x - 1.2, z), c.suelo(x, z + 1.2) - c.suelo(x, z - 1.2)) / 2.4;
  /* reparte puntos: prueba al azar y se queda con los que cumplen. cond(x, z, h, d, zona, i) → peso 0..1 */
  function reparte(n, cond, intentos) { const L = []; for (let t = 0; t < (intentos || n * 40) && L.length < n; t++) { const x = mz(TG.X0 + 6, XA - 6, rnd()), z = mz(TG.Z0 + 6, ZA - 6, rnd()), h = c.suelo(x, z); if (h < .25) continue; const f = c.campo.de(x, z), w = cond(x, z, h, f.d, R.zona[f.i], f.i); if (w > 0 && rnd() < w) L.push([x, h, z, rnd() * TAU, rnd()]); } return L; }
  const margen = (zn, i, via, agua) => zn === 1 || zn === 2 ? R.ancho[i] * 1.12 + agua : zn === 3 ? 26 : zn >= 4 ? (R.dentro[i] < 14 ? 13 : 0) : via;

  /* árboles de la selva (modelo CC0): cerca del recorrido los detallados, lejos los ligeros */
  { const mTr = c.objeto({ tex: TX.arbol_tronco, tinte: [1.3, 1.25, 1.15] }), mRa = c.objeto({ tex: TX.arbol_ramas, tinte: [1.2, 1.15, 1.05] }), mHo = c.hoja(TX.arbol_hojas, { recorte: 1, tinte: [1.15, 1.75, .8], viento: .05, alto: 3.4 });
    const ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 5) || c.marDe(x, z) > .05 || h > 70 || pend(x, z) > .75) return 0; const m = margen(zn, i, 13, 6.5); if (d < m) return 0; const arena = c.mezcla(x, z)[0]; if (arena > .4) return 0; return d < 46 ? .9 : d < 110 ? .34 : .13; };
    const todos = reparte(370, ok, 60000), cercaL = [], lejosL = []; todos.forEach(o => { (c.campo.de(o[0], o[2]).d < 17 ? cercaL : lejosL).push(o); c.sombra(o[0] + 1.5, o[2] - 2, 7 + o[4] * 5, .62); });
    const fa = o => ({ e: 3.0 + o[4] * 2.6, dy: -.4 });
    const S = (l, g, m, a) => c.siembra(l, g, m, fa, null, 0, a, 112); S(cercaL, PZ.arbol_tronco, mTr, 170); S(cercaL, PZ.arbol_ramas, mRa, 170); S(cercaL, PZ.arbol_hojas, mHo, 170); S(lejosL, PZ.arbol_tronco_l, mTr, 215); S(lejosL, PZ.arbol_ramas_l, mRa, 215); S(lejosL, PZ.arbol_hojas_l, mHo, 215); }

  /* palmeras: tronco curvo de corteza y penacho de hojas (geometría propia, la misma receta que en VULKAN) */
  { const tronco = (alto, curva, NA, NL) => { const pos = [], nor = [], uv = [], idx = []; for (let k = 0; k <= NA; k++) { const t = k / NA, r = .30 - .13 * t + .07 * Math.exp(-t * 9) + .025 * Math.sin(t * 40), x = curva * t * t * alto, y = alto * t;
          for (let j = 0; j <= NL; j++) { const a = j / NL * TAU; pos.push(x + Math.cos(a) * r, y, Math.sin(a) * r); nor.push(Math.cos(a), .1, Math.sin(a)); uv.push(j / NL * 2, t * alto * .45); }
          if (k) for (let j = 0; j < NL; j++) { const a = (k - 1) * (NL + 1) + j, b = a + NL + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); geos.push(g); return g; };
    const penacho = (alto, curva, nh, seg, porSeg) => { const pos = [], nor = [], colr = [], idx = [], O = V3(curva * alto, alto, 0), d = V3(0, 0, 0), lado = V3(0, 0, 0), up = V3(0, 1, 0), p = V3(0, 0, 0), nrm = V3(0, 0, 0), a_ = V3(0, 0, 0), b_ = V3(0, 0, 0);
        const quad = (A, Bq, Cq, Dq, c1, c2) => { const b0 = pos.length / 3; nrm.copy(Bq).sub(A).cross(a_.copy(Cq).sub(A)).normalize(); if (nrm.y < 0) nrm.negate(); [A, Bq, Cq, Dq].forEach((v, i) => { pos.push(v.x, v.y, v.z); nor.push(nrm.x, nrm.y, nrm.z); const cc = i < 2 ? c1 : c2; colr.push(cc[0], cc[1], cc[2]); }); idx.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); };
        for (let h = 0; h < nh; h++) { const az = h * 2.399 + rnd() * .5, viejo = h / nh, el0 = 1.25 - viejo * 1.25 + rr(-.1, .1), largo = rr(3.3, 4.3) * (.8 + .2 * Math.sin(viejo * 3.1)), cae = .9 + viejo * 1.1, am = viejo > .8 ? rr(.3, .8) : 0;
          let el = el0; p.copy(O); const pts = [p.clone()]; for (let k = 1; k <= seg; k++) { el -= cae / seg * (.5 + k / seg); d.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)); p.addScaledVector(d, largo / seg); pts.push(p.clone()); }
          for (let k = 0; k < seg; k++) { const A = pts[k], Bp = pts[k + 1]; d.copy(Bp).sub(A).normalize(); lado.copy(d).cross(up).normalize();
            quad(a_.copy(A).addScaledVector(lado, -.035).clone(), a_.copy(A).addScaledVector(lado, .035).clone(), a_.copy(Bp).addScaledVector(lado, -.03).clone(), a_.copy(Bp).addScaledVector(lado, .03).clone(), [.30, .34, .10], [.30, .36, .10]);
            for (let j = 0; j < porSeg; j++) { const t = (k + (j + .5) / porSeg) / seg, base = b_.copy(A).lerp(Bp, (j + .5) / porSeg).clone(), ll = (.25 + 1.05 * Math.sin(Math.PI * Math.min(1, t * .92 + .1))) * rr(.85, 1.1), an = largo / seg / porSeg * .62;
              [-1, 1].forEach(sd => { const pt = base.clone().addScaledVector(lado, sd * ll * .93).addScaledVector(d, ll * .34); pt.y -= ll * (.38 + viejo * .3) + rr(0, .08); const g1 = [.045 + am * .22, .15 + am * .10, .028], g2 = [.085 + am * .26, .23 + am * .06, .04];
                quad(base.clone().addScaledVector(d, -an), base.clone().addScaledVector(d, an), pt.clone().addScaledVector(d, -an * .25), pt.clone().addScaledVector(d, an * .25), g1, g2); }); } } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); geos.push(g); return g; };
    const mTro = c.objeto({ tex: TX.palma, tinte: [1.25, 1.15, 1.0] }), mPen = c.hoja(null, { decolor: 1, tinte: [.62, .62, .62], viento: .16, alto: 11 });
    const VAR = [[9.5, .16, 15, 8, 3], [11.5, -.10, 16, 8, 3], [8, .24, 14, 8, 3]].map(q => ({ t: tronco(q[0], q[1], 10, 8), tl: tronco(q[0], q[1], 4, 6), p: penacho(q[0], q[1], q[2], q[3], q[4]), pl: penacho(q[0], q[1], 9, 4, 2) }));
    const ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 3) || h > 44 || pend(x, z) > .6) return 0; const m = margen(zn, i, 6.5, 2.6); if (d < m) return 0; const arena = c.mezcla(x, z)[0], costa = c.marDe(x, z); if (costa > .5) return 0; return (arena > .3 ? .9 : d < 30 ? .5 : .1) * (d < 120 ? 1 : .3); };
    const todas = reparte(300, ok, 60000), cer = [[], [], []], lej = [[], [], []]; todas.forEach((o, i) => { (c.campo.de(o[0], o[2]).d < 20 ? cer : lej)[i % 3].push(o); c.sombra(o[0] + 2, o[2] - 3, 4.5, .4); });
    const fn = o => ({ e: .82 + o[4] * .38, rx: (o[4] - .5) * .14, rz: (((o[4] * 7) % 1) - .5) * .14, dy: -.25 });
    VAR.forEach((v, k) => { c.siembra(cer[k], v.t, mTro, fn, null, 0, 150, 112); c.siembra(cer[k], v.p, mPen, fn, null, 0, 150, 112); c.siembra(lej[k], v.tl, mTro, fn, null, 0, 250, 112); c.siembra(lej[k], v.pl, mPen, fn, null, 0, 250, 112); }); }

  /* sotobosque: helechos, calateas, anturios y arbolitos; muy tupido en las orillas y junto a la vía */
  { const tipos = [['helecho1', TX.helecho, 2.3, .4], ['helecho2', TX.helecho, 2.0, .4], ['calatea1', TX.calatea, 2.4, .42], ['calatea2', TX.calatea, 2.2, .3], ['anturio1', TX.anturio, 2.2, .49], ['anturio2', TX.anturio, 2.0, .46], ['pachira_hojas', TX.pachira_hojas, 1.9, 1.9]];
    const matsP = tipos.map(tp => c.hoja(tp[1], { tinte: [1.9, 2.0, 1.6], viento: .035, alto: tp[3] })), listas = tipos.map(() => []), pt = [];
    const ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 1) || h > 46 || pend(x, z) > 1.1) return 0; const m = margen(zn, i, 2.9, .4); if (d < m || d > 34) return 0; if (c.mezcla(x, z)[0] > .5) return .05; return d < m + 8 ? 1 : .25; };
    reparte(1300, ok, 400000).forEach(o => { const k = Math.floor(o[4] * 6.999); listas[k].push(o); if (k === 6) pt.push(o); });
    tipos.forEach((tp, k) => c.siembra(listas[k], PZ[tp[0]], matsP[k], o => ({ e: tp[2] * (.7 + ((o[4] * 13) % 1) * .9), dy: -.04 }), o => { const v = .75 + ((o[4] * 31) % 1) * .4; return [v, v, v * .95]; }, 0, 62));
    c.siembra(pt, PZ.pachira_tronco, c.hoja(TX.pachira_tronco, { tinte: [1.6, 1.5, 1.3], viento: 0, alto: 9 }), o => ({ e: 1.9 * (.7 + ((o[4] * 13) % 1) * .9), dy: -.04 }), null, 0, 62); }

  /* rocas: en las orillas, en los rápidos (asomando del agua) y al pie de la cascada */
  { const L = [[], [], [], []], ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 2)) return 0; const m = margen(zn, i, 3.4, .2); if (d < m || d > 34) return 0; return zn === 2 || zn === 3 ? .9 : d < m + 5 ? .5 : .08; };
    reparte(260, ok, 90000).forEach((o, i) => L[i % 4].push(o));
    /* piedras que asoman en los rápidos: fuera del paso de la barca */
    for (let k = 18.2; k < 21.1; k += .16) { [-1, 1].forEach(sd => { if (rnd() < .3) return; const p = en(k, sd * rr(3.6, 8.5)); L[Math.floor(rnd() * 4)].push([p.x, ALTO - .35 - rnd() * .3, p.z, rnd() * TAU, rnd() * .6]); }); }
    for (let k = 24.1; k < 25.4; k += .12) { [-1, 1].forEach(sd => { const p = en(k, sd * rr(9, 26)); L[Math.floor(rnd() * 4)].push([p.x, -.5 - rnd() * .4, p.z, rnd() * TAU, rnd()]); }); }
    L.forEach((ls, k) => c.siembra(ls, PZ['roca' + (k + 1)], mRoca, o => ({ e: .7 + o[4] * 1.7, ey: .6 + ((o[4] * 5) % 1) * .9, dy: -.15, rx: (o[4] - .5) * .5 }), null, 0, 150)); }

  /* =========================================================== EMBARCADERO =========================================================== */
  /* una caseta de exploradores sobre pilotes, abierta por los dos extremos: tarimas a los lados, tejado de paja a dos aguas, faroles, cajas y barriles
     de la expedición, redes, salvavidas, remos, un mapa del tesoro y el rótulo. De aquí se sale y aquí se vuelve. */
  { const G = grupo(0, 0, 7, 0, 46); const mad = acum(), osc = acum(), bam = acum(), paj = acum(), hie = acum(), colo = acum(), LH = 15, YT = .74;   /* YT: tarima a la altura del suelo de la barca */
    [-1, 1].forEach(sd => { mad.caja(4.2, .16, LH * 2, sd * 3.2, YT - .08, 0, 0, 0, 0, 1.1);   /* tarima */
      for (let z = -LH + .3; z < LH; z += .62) osc.caja(4.2, .02, .03, sd * 3.2, YT + .005, z, 0, 0, 0, .5);
      osc.caja(.2, 1.2, LH * 2, sd * 1.12, YT - .7, 0); osc.caja(.2, 1.2, LH * 2, sd * 5.28, YT - .7, 0);
      for (let k = 0; k < 6; k++) { const z = -LH + 1 + k * 5.6; osc.cil(.2, .23, 6.4, sd * 5.1, 2.4, z, 0, 0, 0, 1, 9); osc.cil(.22, .26, 2.4, sd * 1.25, -.5, z, 0, 0, 0, .8, 9); hie.cil(.24, .24, .1, sd * 5.1, 3.9, z, 0, 0, 0, 1, 9);
        mad.caja(1.9, .16, .2, sd * 4.3, 4.55, z, 0, 0, sd * .62, 1); if (k < 5) { /* barandilla de cuerda */ for (let j = 0; j < 8; j++) { const u = (j + .5) / 8; colo.caja(.05, .05, .72, sd * 5.1, YT + 1.02 - Math.sin(u * Math.PI) * .2, z + u * 5.6, Math.cos(u * Math.PI) * .22, 0, 0, lin(0xb89860)); } } }
      osc.caja(.3, .3, LH * 2 + 1.6, sd * 5.1, 5.55, 0);
      paj.caja(8.6, .3, LH * 2 + 4, sd * 3.2, 7.52, 0, 0, 0, -sd * .68, .9); paj.caja(1.4, .55, LH * 2 + 4.2, sd * 6.75, 4.6, 0, 0, 0, -sd * 1.0, .8);
      for (let z = -LH - 1; z <= LH + 1.01; z += 2.9) bam.caja(8.2, .13, .13, sd * 3.15, 7.3, z, 0, 0, -sd * .68, 1);
      [-1, 1].forEach(e => { osc.caja(11.4, .3, .3, sd * 2.4, 7.72, e * (LH + 1.95) + sd * .15, 0, 0, -sd * .68, .9); }); });
    for (let k = 0; k < 6; k++) osc.caja(10.6, .26, .26, 0, 5.3, -LH + 1 + k * 5.6);
    bam.caja(.24, .24, LH * 2 + 4.2, 0, 10.18, 0);
    /* el foso de la vía entre las tarimas, entablado */
    for (let z = -LH; z < LH; z += 1.9) osc.caja(2.1, .14, .26, 0, .12, z, 0, 0, 0, .7);
    /* caseta de billetes y almacén, a la derecha */
    bam.caja(3.2, 2.5, 4.2, 6.9, YT + 1.25, 9, 0, 0, 0, 1.2); paj.caja(4, .24, 5, 6.9, YT + 2.75, 9, 0, 0, -.25, .9); mad.caja(3.4, .16, .5, 5.2, YT + 1.1, 9, 0, 0, 0, 1.2); colo.caja(.08, 1.0, 1.6, 5.26, YT + 1.7, 9, 0, 0, 0, lin(0x1d2a20));
    /* salvavidas, remos y red */
    [[-5.02, YT + 2.2, -6, 0xc23a22], [-5.02, YT + 2.2, 4.5, 0xe8e0c8], [5.02, YT + 2.2, -9, 0xc23a22]].forEach(q => { const g = new T.TorusGeometry(.34, .1, 8, 18); colo.geo(g, q[0], q[1], q[2], 0, Math.PI / 2, 0, lin(q[3])); });
    [[-4.9, -2.2, .12], [-4.9, -1.8, -.1], [4.9, 6, .1]].forEach(q => { mad.cil(.035, .035, 2.6, q[0], YT + 1.3, q[1], q[2], 0, .06, 1.2, 6); mad.caja(.03, .7, .2, q[0], YT + 2.7, q[1] + q[2] * .7, q[2], 0, .06, 1.2); });
    G.add(mad.malla(mMad), osc.malla(mMadO), bam.malla(mBam), paj.malla(mPaj), hie.malla(mHie), colo.malla(mCol));
    c.sombra(0, 7, 13, .75); c.sombra(0, -4, 11, .7); c.sombra(0, 18, 11, .7);
    /* cajas y barriles de la expedición */
    const cajas = [], barr = []; [[-3.6, -11, .3, 1.5], [-4.2, -9.6, 1.2, 1.3], [-3.5, -10.3, .8, 1.2, 1], [3.9, 14, .2, 1.5], [4.4, 12.4, 2.2, 1.4], [3.2, 15.8, .9, 1.2], [3.9, 13.6, 1.4, 1.1, 1], [-4.3, 16.5, .5, 1.4], [-3.4, 18.4, 2.6, 1.3]].forEach(q => cajas.push([q[0], YT + (q[4] ? .34 * q[3] + .12 : .02), 7 + q[1], q[2], q[3]]));
    [[-3.9, 13.6, 1.0], [-4.5, 12.4, 1.1], [-3.4, 12.2, .95], [4.3, -8.2, 1.05], [3.5, -9.4, 1.0], [4.4, -10.4, 1.1], [-4.4, -4.4, 1.0]].forEach(q => barr.push([q[0], YT, 7 + q[1], rnd() * TAU, q[2]]));
    c.siembra(cajas, PZ.caja, mCaja, o => ({ e: o[4] * 1.5 })); c.siembra(barr, PZ.barril1, mBarril, o => ({ e: o[4] * 1.1 }));
    /* faroles colgados de los tirantes, encendidos */
    const far = []; for (let k = 0; k < 6; k++) [-1, 1].forEach(sd => far.push([sd * 2.6, 4.25, 7 - LH + 1 + k * 5.6, rnd() * TAU, 1]));
    c.siembra(far, PZ.farol, mFarol, () => ({ e: 2.6 })); c.siembra(far, PZ.farol_cristal, mLuz, () => ({ e: 2.6 }));
    { const cu = acum(); far.forEach(f => cu.caja(.03, .5, .03, f[0], f[1] + .98, f[2] - 7)); G.add(cu.malla(mHie)); }
    /* el rótulo, en los dos hastiales, y el mapa del tesoro */
    const rot = c.lienzo(T, 1024, 256, (x, w, h) => { x.fillStyle = '#6a4424'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = 'rgba(' + (40 + i % 40) + ',' + (22 + i % 20) + ',10,.35)'; x.lineWidth = 1 + (i % 3); x.beginPath(); const y = (i * 37) % h; x.moveTo(0, y); x.bezierCurveTo(300, y + (i % 9) - 4, 700, y - (i % 7) + 3, w, y + (i % 5) - 2); x.stroke(); }
      x.strokeStyle = '#2a1608'; x.lineWidth = 14; x.strokeRect(12, 12, w - 24, h - 24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 128px Russo, Impact, sans-serif'; x.fillStyle = '#1e0f05'; x.fillText('WILD WATERS', w / 2 + 5, h / 2 + 9); x.fillStyle = '#39d0c0'; x.fillText('WILD WATERS', w / 2, h / 2 + 2);
      /* olas a los lados */ x.strokeStyle = '#f0e6c8'; x.lineWidth = 7; [60, w - 60].forEach(cx => { for (let j = 0; j < 3; j++) { x.beginPath(); for (let i = -30; i <= 30; i += 3) { const y = 70 + j * 55 + Math.sin(i * .21) * 9; if (i === -30) x.moveTo(cx + i * .0, y); x.lineTo(cx + i * .0 + i * .7, y); } } }); }, c.tira);
    rot.encoding = T.LinearEncoding; const mRot = c.objeto({ tex: rot, tinte: [1.5, 1.5, 1.5], lados: 1, brillo: .2 });
    [-LH - 2.2, LH + 2.2].forEach(z => { const g = new T.PlaneGeometry(8.4, 2.1); geos.push(g); const m = new T.Mesh(g, mRot); m.position.set(0, 6.9, z); if (z < 0) m.rotation.y = Math.PI; G.add(m); const b = acum(); b.caja(8.7, 2.4, .12, 0, 6.9, z - Math.sign(z) * .08, 0, 0, 0, .7); b.cil(.04, .04, 1.3, -3.6, 8.1, z, 0, 0, 0, 1, 6); b.cil(.04, .04, 1.3, 3.6, 8.1, z, 0, 0, 0, 1, 6); G.add(b.malla(mMadO)); });
    const mapa = c.lienzo(T, 512, 384, (x, w, h) => { x.fillStyle = '#e2cf9c'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, 330); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(110,70,20,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#9cc7b4'; x.beginPath(); x.ellipse(250, 200, 190, 130, .2, 0, TAU); x.fill(); x.fillStyle = '#c8b06a'; x.beginPath(); x.moveTo(120, 210); x.bezierCurveTo(150, 90, 300, 80, 380, 150); x.bezierCurveTo(430, 230, 330, 300, 230, 290); x.bezierCurveTo(160, 290, 110, 260, 120, 210); x.fill();
      x.strokeStyle = '#7a2a18'; x.lineWidth = 5; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(150, 240); x.bezierCurveTo(200, 150, 260, 250, 300, 170); x.bezierCurveTo(320, 140, 350, 160, 350, 200); x.stroke(); x.setLineDash([]);
      x.lineWidth = 8; x.beginPath(); x.moveTo(336, 186); x.lineTo(364, 214); x.moveTo(364, 186); x.lineTo(336, 214); x.stroke(); x.fillStyle = '#3a6a4a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(170 + i * 22, 150 + (i * 37 % 60), 9, 0, TAU); x.fill(); }
      x.strokeStyle = '#3a2a18'; x.lineWidth = 3; x.beginPath(); x.arc(440, 70, 34, 0, TAU); x.moveTo(440, 26); x.lineTo(440, 114); x.moveTo(396, 70); x.lineTo(484, 70); x.stroke(); }, c.tira); mapa.encoding = T.LinearEncoding;
    { const g = new T.PlaneGeometry(1.7, 1.25); geos.push(g); const m = new T.Mesh(g, c.objeto({ tex: mapa, tinte: [1.4, 1.4, 1.4], brillo: .1 })); m.position.set(5.18, YT + 1.75, 5.2); m.rotation.y = -Math.PI / 2; G.add(m); }
    /* pantalán con dos botes amarrados, a la izquierda, sobre el río */
    { const p = acum(); p.caja(2.2, .14, 12, -8.6, .52, -17, 0, 0, 0, 1.1); for (let k = 0; k < 4; k++) [-1, 1].forEach(sd => p.cil(.13, .15, 2.6, -8.6 + sd * 1.0, -.3, -12 - k * 3.4, 0, 0, 0, .8, 8)); p.caja(4, .14, 2.2, -6.6, .6, -10.2, 0, 0, 0, 1.1); G.add(p.malla(mMad)); } }
  /* botes amarrados que se mecen */
  const BOTES = []; { const gB = c.rejilla(T, 14, 8, (u, v) => { const t = u * 2 - 1, an = v * Math.PI, w = .62 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), .6); return [Math.cos(an) * w, -.42 * Math.sin(an) * (1 - .25 * t * t) + .18 * t * t * (t > 0 ? 1.4 : .6), t * 1.7]; }); geos.push(gB);
    const mB = [c.objeto({ tinte: lin(0xb8452a), lados: 1 }), c.objeto({ tinte: lin(0x2f7f8a), lados: 1 })];
    [[-11, -10.5, .2, 0], [-11.2, -15.5, -.15, 1]].forEach(q => { const m = new T.Mesh(gB, mB[q[3]]); m.position.set(q[0], .12, q[1]); m.rotation.y = q[2]; c.pon(m, q[0], q[1], 30); const a = acum(); a.caja(1.05, .05, .3, 0, -.05, .2); a.caja(.95, .05, .3, 0, -.05, -.7); const t = a.malla(mMad); m.add(t); BOTES.push({ m, f: rnd() * 6, y: .12 }); }); }
  ANI.push((est, dt, t, tr) => { BOTES.forEach(b => { b.m.position.y = b.y + Math.sin(tr * 1.3 + b.f) * .04; b.m.rotation.z = Math.sin(tr * 1.1 + b.f * 2) * .05; b.m.rotation.x = Math.sin(tr * .9 + b.f) * .025; }); });

  /* =========================================================== VIDA =========================================================== */
  /* --- peces que saltan por encima de la proa: bancos que cruzan en arco, con su chapuzón al salir y al entrar --- */
  const gPez = (() => { const cuerpo = c.rejilla(T, 12, 8, (u, v) => { const an = v * TAU, r = Math.sin(Math.PI * Math.pow(u, .8)) * (1 - u * .35); return [Math.cos(an) * r * .09, Math.sin(an) * r * .17, (u - .5) * .9]; }, false);
    const cola = new T.BufferGeometry(); cola.setAttribute('position', new T.Float32BufferAttribute([0, 0, .42, 0, .2, .68, 0, -.2, .68, 0, 0, .42, 0, -.2, .68, 0, .2, .68, 0, .15, -.05, 0, .32, .12, 0, .13, .2, 0, .15, -.05, 0, .13, .2, 0, .32, .12], 3)); cola.computeVertexNormals();
    const g = c.fusion(T, K, [[cuerpo, (x, y) => y > .02 ? [.05, .32, .42] : [.78, .8, .74], null], [cola, 0xd8702a, null]]); geos.push(g); return g; })();
  const PECES = [], pezI = new T.InstancedMesh(gPez, mCol2, 46); pezI.frustumCulled = false; pezI.count = 0; W.add(pezI);
  /* un banco: en el segundo t0 salen n peces del lado «lado» y cruzan por encima de la proa, a «del» metros por delante de la barca; nivel = altura del agua */
  const banco = (k, n, lado, nivel, esc, col) => { const t0 = tK(k); for (let i = 0; i < n; i++) PECES.push({ t0: t0 + i * .16 + rnd() * .1, dur: 1.15 + rnd() * .3, lado, del: 5.5 + i * .9 + rnd() * 1.5, sube: 2.2 + rnd() * 1.1, nivel: nivel || 0, esc: (esc || 1) * rr(.8, 1.25), ch: 0, col: col || null }); };
  banco(3.7, 6, 1); banco(4.9, 5, -1); banco(6.1, 7, 1); banco(8.1, 5, -1); banco(18.7, 5, 1, ALTO, 1.2); banco(19.6, 6, -1, ALTO, 1.2); banco(20.3, 4, 1, ALTO, 1.2); banco(25.3, 6, -1); banco(29.4, 6, 1);
  REI.push(() => PECES.forEach(p => { p.ch = 0; }));
  ANI.push((est, dt, t) => { let n = 0; for (let i = 0; i < PECES.length; i++) { const p = PECES[i], u = (t - p.t0) / p.dur; if (u < 0 || u > 1) { if (u > 1 && p.ch === 1 && dt > 0) { p.ch = 2; R.en(est.s + p.del + 2, -p.lado * 4.4, 0, v1); v1.y = p.nivel + .05; c.salpica(v1, .5, 5); } continue; }
      const s = est.s + p.del + u * 2, lat = p.lado * mz(4.4, -4.4, u); R.en(s, lat, 0, v1); const y0 = p.nivel - .1, y = y0 + (AG + p.sube) * 4 * u * (1 - u); if (!p.ch && dt > 0) { p.ch = 1; v2.copy(v1).setY(p.nivel + .05); c.salpica(v2, .5, 5); const sn = c.sonido(); if (sn && i % 2 === 0) sn.chof(.35, p.lado * .6); }
      o3.position.set(v1.x, y, v1.z); const vy = (AG + p.sube) * 4 * (1 - 2 * u) / p.dur, vh = 8.8 / p.dur; o3.rotation.set(Math.atan2(vy, vh), R.rumbo(s) + p.lado * Math.PI / 2 + Math.PI, Math.sin(t * 30 + i) * .25, 'YXZ'); o3.scale.setScalar(p.esc); o3.updateMatrix(); pezI.setMatrixAt(n++, o3.matrix); if (n >= 46) break; }
    pezI.count = n; pezI.instanceMatrix.needsUpdate = true; });

  /* --- mariposas: nubes de colores que revolotean junto a la orilla --- */
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.1, .16, 0, -.16, .14, 0, .1, 0, 0, -.1, .14, 0, .1, 0, 0, .1, 0, 0, -.1, -.14, 0, .1, -.16, 0, -.16, 0, 0, -.1, 0, 0, .1, -.14, 0, .1], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(36).map((v, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(24), 2)); geos.push(g);
    const NM = 90, mM = c.mat(c.G_V + 'attribute float fase;varying vec3 vC;varying vec4 vF;void main(){vec3 p=position;float a=sin(uT*17.+fase*40.)*1.05;p.y=abs(p.x)*sin(a);p.x*=cos(a);vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.);vec3 P=(uInv*wp).xyz;vC=instanceColor;vF=niebla(P,(uInv*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*wp;}',
      'varying vec3 vC;varying vec4 vF;' + c.G_F + 'void main(){vec3 col=vC*3.2;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}', {}, { side: T.DoubleSide });
    const I = new T.InstancedMesh(g, mM, NM); I.frustumCulled = false; g.setAttribute('fase', new T.InstancedBufferAttribute(new Float32Array(NM).map(() => rnd()), 1)); W.add(I);
    const COL = [0xff8a1e, 0x2f8fff, 0xffe14d, 0xff4d8a, 0xffffff, 0x38e0c0].map(lin), M = [], nubes = [[4.3, -5], [5.4, 5.5], [6.5, -6], [8.6, 6], [10.4, 5], [12.2, -5], [15.4, 6], [26.4, -30], [36.1, 5], [37.0, -5], [37.6, 5.5]], col = new T.Color();
    for (let i = 0; i < NM; i++) { const nb = nubes[i % nubes.length], p = en(nb[0] + rr(-.25, .25), nb[1] + rr(-2.5, 2.5)); p.y = Math.max(c.suelo(p.x, p.z), R.zona[R.iDe(sK(nb[0]))] === 2 ? ALTO : 0) + rr(.8, 3.2); M.push({ p: p.clone(), f: rnd() * 9, r: rr(.5, 1.6), e: rr(.8, 1.4) }); const cc = COL[i % COL.length]; I.setColorAt(i, col.setRGB(cc[0], cc[1], cc[2])); }
    ANI.push((est, dt, t, tr) => { for (let i = 0; i < NM; i++) { const m = M[i]; o3.position.set(m.p.x + Math.sin(tr * .7 + m.f) * m.r, m.p.y + Math.sin(tr * 1.9 + m.f * 2) * .35, m.p.z + Math.cos(tr * .55 + m.f * 1.3) * m.r); o3.rotation.set(0, tr * .7 + m.f, 0); o3.scale.setScalar(m.e); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); } I.instanceMatrix.needsUpdate = true; }); }

  /* --- aves: guacamayos (y gaviotas en la bahía). Cuerpo y dos alas que baten --- */
  const gAve = (() => { const cu = c.rejilla(T, 10, 8, (u, v) => { const an = v * TAU, r = Math.sin(Math.PI * Math.pow(u, .7)) * .5 + .02; return [Math.cos(an) * r * .2, Math.sin(an) * r * .22 + .02 * Math.sin(u * 3), (u - .42) * 1.0]; });
      const cola = new T.BufferGeometry(); cola.setAttribute('position', new T.Float32BufferAttribute([-.06, 0, .5, .06, 0, .5, 0, -.03, 1.25], 3)); cola.computeVertexNormals();
      const pico = new T.ConeGeometry(.06, .16, 6); pico.rotateX(-Math.PI / 2 - .4); pico.translate(0, -.01, -.5);
      const ala = new T.BufferGeometry(); ala.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.18, .55, 0, -.22, .5, 0, .16, 0, 0, -.18, .5, 0, .16, 0, 0, .2, .55, 0, -.22, 1.05, 0, -.05, .5, 0, .16], 3)); ala.computeVertexNormals();
      return { cuerpo: (c1, c2) => { const g = c.fusion(T, K, [[cu.clone(), (x, y, z) => z < -.2 ? lin(c2) : lin(c1), null], [cola.clone(), c2, null], [pico.clone(), 0x2a2a2a, null]]); geos.push(g); return g; }, ala: (c1, c2) => { const g = c.fusion(T, K, [[ala.clone(), (x) => x > .5 ? lin(c2) : lin(c1), null]]); geos.push(g); return g; } }; })();
  const AVES = [];
  const ave = (c1, c2, c3, esc) => { const G = new T.Group(), b = new T.Mesh(gAve.cuerpo(c1, c2), mCol2), aI = new T.Group(), aD = new T.Group(), ga = gAve.ala(c1, c3), mi = new T.Mesh(ga, mCol2), md = new T.Mesh(ga, mCol2); md.scale.x = -1; aD.add(mi); aI.add(md); aI.position.set(-.06, .08, -.05); aD.position.set(.06, .08, -.05); G.add(b, aI, aD); G.scale.setScalar(esc || 1); G.traverse(o => { o.frustumCulled = false; }); G.userData = { aI, aD, f: rnd() * 9 }; W.add(G); return G; };
  const bate = (G, tr, v) => { const u = G.userData, a = Math.sin(tr * (v || 9) + u.f) * .75 + .1; u.aD.rotation.z = a; u.aI.rotation.z = -a; };
  const ROJO = [0xd8261c, 0xf2c21a, 0x1f5fd0], AZUL = [0x1f6fd8, 0xf2c21a, 0x0e3f9a], VERDE = [0x2fae3a, 0xd8261c, 0x1f6fd8], BLANCA = [0xf2f2ee, 0xf2f2ee, 0x8a9098];
  /* bandada que cruza por encima, de un lado a otro: t0, duración, k (dónde), cuántos, altura sobre los ojos */
  const cruce = (k, n, lado, alto, pal, dur) => { const t0 = tK(k) - 1.5; for (let i = 0; i < n; i++) { const p = pal[i % pal.length] || pal, g = ave(p[0], p[1], p[2], 1.5); g.visible = false; AVES.push({ g, tipo: 'cruce', t0: t0 + i * .35, dur: dur || 5, lado, alto: alto + rr(-.8, .8), del: 14 + i * 2.2, d2: rr(-3, 3) }); } };
  cruce(4.6, 4, 1, 4.6, [ROJO, AZUL]); cruce(7.6, 5, -1, 5.2, [AZUL, VERDE, ROJO]); cruce(12.4, 4, 1, 5, [ROJO, VERDE]); cruce(15.2, 6, -1, 4.2, [ROJO, AZUL, VERDE]); cruce(16.6, 5, 1, 4.4, [AZUL, ROJO]); cruce(26.2, 5, -1, 6, [BLANCA]); cruce(36.3, 5, 1, 4.6, [ROJO, AZUL, VERDE]);
  ANI.push((est, dt, t, tr) => { AVES.forEach(a => { const g = a.g; if (a.tipo === 'cruce') { const u = (t - a.t0) / a.dur; g.visible = u > 0 && u < 1; if (!g.visible) return; const s = est.s + a.del + u * 18, lat = a.lado * mz(30, -34, u) + a.d2; R.en(s, lat, a.alto + Math.sin(u * Math.PI) * -1.2 + Math.sin(tr * 2 + g.userData.f) * .2, v1); g.position.copy(v1); g.rotation.set(0, R.rumbo(s) + a.lado * 1.25, -a.lado * .15, 'YXZ'); bate(g, tr, 10); }
      else if (a.tipo === 'ronda') { const an = tr * a.v + a.f; g.position.set(a.c.x + Math.cos(an) * a.r, a.c.y + Math.sin(tr * .5 + a.f) * 1.5, a.c.z + Math.sin(an) * a.r); g.rotation.set(0, -an + (a.v > 0 ? Math.PI : 0), (a.v > 0 ? -1 : 1) * .35, 'YXZ'); bate(g, tr, 6); }
      else if (a.tipo === 'posado') { g.rotation.y = a.ry + Math.sin(tr * .6 + a.f) * .5; g.userData.aD.rotation.z = -1.35 + Math.max(0, Math.sin(tr * .9 + a.f) - .9) * 9; g.userData.aI.rotation.z = -g.userData.aD.rotation.z; g.position.y = a.y + Math.abs(Math.sin(tr * 3 + a.f)) * (Math.sin(tr * .9 + a.f) > .9 ? .08 : 0); } }); });
  const posado = (x, y, z, ry, pal, esc) => { const g = ave(pal[0], pal[1], pal[2], esc || 1.3); g.position.set(x, y, z); g.rotation.x = -.5; AVES.push({ g, tipo: 'posado', ry, y, f: rnd() * 9 }); c.VISg && 0; return g; };
  /* el loro del embarcadero, en su percha, y otro en el tejado */
  { const a = acum(); a.cil(.04, .05, 1.9, 4.3, .74 + .95, -3); a.caja(.7, .05, .05, 4.3, .74 + 1.9, -3); const m = a.malla(mMadO); c.pon(m, 0, 0, 40); posado(4.3, .74 + 2.04, -3, -1.3, ROJO, 1.25); posado(-4.9, 6.75, -7.6, 1.2, AZUL, 1.25); }

  /* =========================================================== ESCENAS =========================================================== */
  const esf = (r, sx, sy, sz, seg) => { const g = new T.SphereGeometry(r, seg || 10, Math.max(5, Math.round((seg || 10) * .7))); g.scale(sx || 1, sy || sx || 1, sz || sx || 1); return g; };
  const pz = (g, col, x, y, z, rx, ry, rz, e, ey, ez) => [g, col, o => { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.set(e || 1, ey || e || 1, ez || e || 1); }];
  const pieza = (lista, mate) => { const g = c.fusion(T, K, lista); geos.push(g); const m = new T.Mesh(g, mate); m.frustumCulled = false; return m; };
  const mMadD = c.objeto({ tex: TX.madera, tri: 1, local: 1, rep: .45, tinte: [1.3, 1.05, .82], vcol: 1, lados: 1 }), mPiedraD = c.objeto({ tex: TX.musgo, tri: 1, local: 1, rep: .22, tinte: [1.25, 1.3, 1.1], vcol: 1, lados: 1 });
  const mColC = c.objeto({ vcol: 1, cueva: 1, lados: 1, brillo: 1.2 }), mMadC = c.objeto({ tex: TX.madera, tri: 1, local: 1, rep: .45, tinte: [1.2, 1.0, .8], vcol: 1, cueva: 1, lados: 1 });
  const mOro = c.objeto({ vcol: 1, tinte: [.8, .46, .07], brillo: 3 }), mOroC = c.objeto({ vcol: 1, tinte: [.62, .36, .05], brillo: 4, cueva: 1, emi: [.035, .018, .002] });
  const emi = (r, g, b, cueva, k) => c.objeto({ emi: [r * (k || 1), g * (k || 1), b * (k || 1)], tinte: k ? [r * .5, g * .5, b * .5] : [.2, .2, .2], cueva: cueva ? 1 : 0, brillo: 2 });
  /* cosas que pasan una vez, a su hora */
  const UNA = [], una = (t0, fn) => { UNA.push({ t0, h: 0, fn }); };
  REI.push(t => UNA.forEach(o => { o.h = t > o.t0 + .4 ? 1 : 0; }));
  ANI.push((est, dt, t) => { if (dt <= 0) return; for (let i = 0; i < UNA.length; i++) { const o = UNA[i]; if (!o.h && t >= o.t0) { o.h = 1; if (t < o.t0 + 1.5) o.fn(est, t); } } });
  const chof = (fz, p) => { const sn = c.sonido(); if (sn) sn.chof(fz, p || 0); };
  const mira = (x, z, est) => Math.atan2(est.pos.x - x, est.pos.z - z);

  /* --- llamas de antorchas y hogueras: chispas que suben, solo las que quedan cerca --- */
  ANI.push((est, dt) => { if (dt <= 0) return; for (let i = 0; i < FUEGOS.length; i++) { const f = FUEGOS[i]; if (f.p.distanceToSquared(est.pos) > 3600) continue; f.t += dt * 15;
      while (f.t > 1) { f.t -= 1; v1.set((Math.random() - .5) * .3 * f.tam, (1.4 + Math.random() * 1.4) * f.tam, (Math.random() - .5) * .3 * f.tam); v2.copy(f.p); v2.x += (Math.random() - .5) * .22 * f.tam; v2.z += (Math.random() - .5) * .22 * f.tam;
        c.CHI.emite({ p: v2, w: v1, d: .4 + Math.random() * .35, g: -1.5, r0: .62 * f.tam, r1: .08 * f.tam, c: Math.random() < .5 ? [2.6, .8, .12] : [2.9, 1.7, .3], a: .85 }); } } });
  /* antorcha: un palo con su cazoleta, en coordenadas del acumulador */
  const antorcha = (A, x, y, z, h, ox, oy, oz) => { A.cil(.05, .07, h, x, y + h / 2, z, 0, 0, 0, .55, 6); A.cil(.16, .07, .22, x, y + h + .08, z, 0, 0, 0, .35, 7); fuego((ox || 0) + x, (oy || 0) + y + h + .3, (oz || 0) + z, .55); };

  /* --- monos: marrones, piratas (pañuelo y parche) o de oro --- */
  const gMono = (pirata, colg, oro) => { const B = oro ? 0xffffff : 0x6b4423, F = oro ? 0xffffff : 0xd9b38c, L = [], cil = (a, b, h) => new T.CylinderGeometry(a, b, h, 6);
    L.push(pz(esf(.26, 1, 1.2, .95), B, 0, .48, 0), pz(esf(.2), B, 0, .98, .03), pz(esf(.12, 1, .85, 1), F, 0, .93, .15), pz(esf(.07, 1, 1, .5, 6), F, -.2, 1.0, 0), pz(esf(.07, 1, 1, .5, 6), F, .2, 1.0, 0));
    if (!oro) L.push(pz(esf(.032, 1, 1, 1, 6), 0x111111, -.07, 1.02, .19), pz(esf(.032, 1, 1, 1, 6), 0x111111, .07, 1.02, .19));
    [-1, 1].forEach(sx => { L.push(colg ? pz(cil(.05, .045, .62), B, sx * .27, .98, 0, 0, 0, sx * -.22) : pz(cil(.05, .045, .5), B, sx * .3, .5, .06, -.3, 0, sx * .5)); L.push(pz(cil(.06, .05, .44), B, sx * .14, .13, .1, colg ? .2 : 1.0, 0, 0)); });
    L.push(pz(new T.TorusGeometry(.22, .03, 5, 10, Math.PI * 1.3), B, 0, .36, -.34, 0, Math.PI / 2, 0));
    if (pirata) L.push(pz(esf(.208, 1, .55, 1), 0xc8201c, 0, 1.07, .02), pz(new T.BoxGeometry(.1, .08, .03), 0x111111, -.07, 1.02, .2));
    const g = c.fusion(T, K, L); geos.push(g); return g; };
  const GM = { n: gMono(0, 0), c: gMono(0, 1), p: gMono(1, 0), o: gMono(0, 0, 1) };
  const MONOS = [];
  const mono = (tipo, x, y, z, esc, salta, padre) => { const m = new T.Mesh(GM[tipo], tipo === 'o' ? mOro : mCol2); m.frustumCulled = false; m.position.set(x, y, z); m.scale.setScalar(esc || 1); if (padre) padre.add(m); else c.pon(m, x, z, 6); if (tipo !== 'o') MONOS.push({ m, y, f: rnd() * 9, salta: salta === undefined ? .22 : salta, padre: padre || null }); return m; };
  const wp = V3(0, 0, 0);
  ANI.push((est, dt, t, tr) => { for (let i = 0; i < MONOS.length; i++) { const o = MONOS[i], m = o.m; if (o.padre) { if (!o.padre.visible) continue; m.getWorldPosition(wp); W.worldToLocal(wp); m.rotation.y = mira(wp.x, wp.z, est) - o.padre.rotation.y; } else { if (!m.visible) continue; m.rotation.y = mira(m.position.x, m.position.z, est); }
      const b = Math.abs(Math.sin(tr * 4.6 + o.f)); m.position.y = o.y + b * b * o.salta; m.rotation.z = Math.sin(tr * 2.3 + o.f) * .12; } });

  /* ---------------------------------------------- río de la selva ---------------------------------------------- */
  /* nenúfares junto a las orillas */
  { const g = new T.CircleGeometry(.5, 9, .35, TAU - .7); g.rotateX(-Math.PI / 2); geos.push(g); const L = [], F = []; for (let i = 0; i < 90; i++) { const k = rr(3.5, 9.3), i0 = R.iDe(sK(k)), w = R.ancho[i0], lado = rnd() < .5 ? -1 : 1, p = en(k, lado * rr(w * .66, w * .98)); if (c.suelo(p.x, p.z) > -.4) continue; const o = [p.x, .025, p.z, rnd() * TAU, rnd()]; L.push(o); if (rnd() < .3) F.push(o); }
    c.siembra(L, g, c.objeto({ tinte: [.07, .2, .05], lados: 1, brillo: 1.4 }), o => ({ e: .7 + o[4] * 1.1 }), null, 0, 90);
    const gf = new T.ConeGeometry(.16, .2, 7, 1, true); gf.rotateX(Math.PI); gf.translate(0, .12, 0); geos.push(gf); c.siembra(F, gf, c.objeto({ tinte: [1.5, .45, .8], lados: 1 }), () => ({ e: 1.1 }), null, 0, 90); }

  /* el puente de cuerda y los monos (k 5,5): uno deja caer un coco */
  { const k0 = 5.5, a = en(k0, -12.5), b = en(k0, 12.5), YA = 6.4, A = acum(), N = 26, pt = j => { const u = j / N; return [mz(a.x, b.x, u), YA - 1.3 * Math.sin(Math.PI * u), mz(a.z, b.z, u)]; }, ry = Math.atan2(b.x - a.x, b.z - a.z);
    for (let j = 0; j < N; j++) { const p = pt(j + .5); A.caja(1.15, .06, .74, p[0], p[1], p[2], 0, ry + Math.PI / 2, 0, .8 + rnd() * .4); }
    const dx = Math.cos(ry) * .58, dz = -Math.sin(ry) * .58;
    for (let j = 0; j < N; j++) { const p = pt(j), q = pt(j + 1); [-1, 1].forEach(sd => { A.palo([p[0] + dx * sd, p[1] + 1.0, p[2] + dz * sd], [q[0] + dx * sd, q[1] + 1.0, q[2] + dz * sd], .028, .5, 5); if (j % 2 === 0) A.palo([p[0] + dx * sd, p[1], p[2] + dz * sd], [p[0] + dx * sd, p[1] + 1.0, p[2] + dz * sd], .018, .5, 4); }); }
    [a, b].forEach(p => { const h = c.suelo(p.x, p.z); [-1, 1].forEach(sd => A.palo([p.x + dx * sd * 1.2, h - .5, p.z + dz * sd * 1.2], [p.x + dx * sd, YA + 1.5, p.z + dz * sd], .13, .7, 7)); });
    const m = A.malla(mMad); c.pon(m, (a.x + b.x) / 2, (a.z + b.z) / 2, 16);
    const p1 = pt(9), p2 = pt(15), p3 = pt(19); mono('n', p1[0], p1[1] + .03, p1[2], 1.25, .3); mono('n', p2[0], p2[1] + .03, p2[2], 1.1, .18); mono('n', p3[0], p3[1] + .03, p3[2], 1.3, .34);
    /* el coco */
    const gC = esf(.17, 1, 1.15, 1, 8); geos.push(gC); const coco = new T.Mesh(gC, c.objeto({ tinte: [.3, .18, .08] })); coco.frustumCulled = false; coco.visible = false; W.add(coco);
    const t0 = tK(k0) - 2.3, pc = R.en(sK(k0) - 3.5, 3.1, 0), y0 = pt(15)[1]; let dio = 0; REI.push(() => { dio = 0; coco.visible = false; });
    ANI.push((est, dt, t) => { const u = t - t0, tc = Math.sqrt(y0 / 4.9); if (u < 0 || u > tc) { if (u > tc && !dio && dt > 0 && u < tc + 1) { dio = 1; v1.set(pc.x, .05, pc.z); c.salpica(v1, 1.3, 16); chof(.8, .5); } coco.visible = false; return; }
      coco.visible = true; coco.position.set(mz(p2[0], pc.x, u / tc), y0 - 4.9 * u * u, mz(p2[2], pc.z, u / tc)); coco.rotation.x = u * 9; }); }

  /* monos que se columpian en lianas, a los lados */
  { const COL = []; [[6.35, -5.6, 9.5, 5.4], [8.25, 5.4, 9, 5], [15.6, -5.2, 7.5, 4.4], [36.5, 5, 8, 4.6]].forEach(q => { const p = en(q[0], q[1]), y0 = R.P[R.iDe(sK(q[0]))].y - (q[0] > 10 ? VIA : AG), G = new T.Group(); G.position.set(p.x, y0 + q[2], p.z); G.rotation.y = rumboK(q[0]); c.pon(G, p.x, p.z, 10);
      const A = acum(); A.cil(.03, .03, q[3], 0, -q[3] / 2, 0, 0, 0, 0, [.35, .6, .2], 5); A.cil(.03, .03, 5, 0, 2.5, 0, 0, 0, 0, [.35, .6, .2], 5); const P = new T.Group(); P.add(A.malla(mCol)); const mo = new T.Mesh(GM.c, mCol2); mo.frustumCulled = false; mo.position.y = -q[3] - .25; mo.scale.setScalar(1.2); mo.rotation.y = q[1] > 0 ? -Math.PI / 2 : Math.PI / 2; P.add(mo); G.add(P); COL.push({ P, f: rnd() * 6 }); });
    ANI.push((est, dt, t, tr) => COL.forEach(o => { o.P.rotation.x = Math.sin(tr * 1.5 + o.f) * .62; })); }

  /* el ídolo de piedra que escupe agua por encima de la barca (k 7) */
  { const p = en(7, 13.5), o = en(7, 0), h = Math.max(.2, c.suelo(p.x, p.z)), ry = Math.atan2(o.x - p.x, o.z - p.z), G = grupo(p.x, h - .4, p.z, ry, 14), A = acum();
    A.caja(5.6, 1.8, 4.6, 0, .9, 0, 0, 0, 0, .8); A.caja(4.4, 5.4, 3.6, 0, 4.4, 0, 0, 0, 0, 1); A.caja(5.0, 1.0, 4.0, 0, 7.4, .1, 0, 0, 0, .85); A.caja(3.4, 1.5, 3.0, 0, 8.6, 0, 0, 0, 0, 1.05); A.caja(2.2, .8, 2.2, 0, 9.7, 0, 0, 0, 0, .9);
    A.caja(.9, 2.0, .8, 0, 5.1, 1.95, -.12, 0, 0, 1.1); A.caja(1.5, .5, .5, -1.15, 6.55, 1.85, 0, 0, .12, .7); A.caja(1.5, .5, .5, 1.15, 6.55, 1.85, 0, 0, -.12, .7);
    A.caja(1.1, .8, .3, -1.15, 5.85, 1.72, 0, 0, 0, .18); A.caja(1.1, .8, .3, 1.15, 5.85, 1.72, 0, 0, 0, .18); A.caja(2.4, 1.3, .5, 0, 3.0, 1.62, 0, 0, 0, .12); A.caja(3.0, .35, .7, 0, 3.85, 1.75, 0, 0, 0, .8); A.caja(3.0, .35, .7, 0, 2.2, 1.75, 0, 0, 0, .8);
    A.caja(.7, 2.6, 1.6, -2.5, 5.0, 0, 0, 0, 0, .9); A.caja(.7, 2.6, 1.6, 2.5, 5.0, 0, 0, 0, 0, .9); G.add(A.malla(mPiedra));
    const mo = emi(.5, 3.2, 1.6), go = esf(.3, 1, 1, .6, 8); geos.push(go); [-1.15, 1.15].forEach(x => { const m = new T.Mesh(go, mo); m.position.set(x, 5.85, 1.82); G.add(m); });
    /* el chorro: sale de la boca, pasa por encima y cae al otro lado */
    const boca = V3(p.x + Math.sin(ry) * 2.1, h - .4 + 3.0, p.z + Math.cos(ry) * 2.1), cae = en(7, -5.5); cae.y = 0; const tv = 1.75, vh = v3.copy(cae).sub(boca).setY(0).length() / tv, vy = (0 - boca.y) / tv + 4.9 * tv, dir = V3(cae.x - boca.x, 0, cae.z - boca.z).normalize(); let ac = 0, ac2 = 0;
    ANI.push((est, dt) => { if (dt <= 0 || boca.distanceToSquared(est.pos) > 80 * 80) return; ac += dt * 60; while (ac > 1) { ac -= 1; v1.copy(dir).multiplyScalar(vh * (1 + (Math.random() - .5) * .06)); v1.y = vy * (1 + (Math.random() - .5) * .05); v1.x += (Math.random() - .5) * .3; v1.z += (Math.random() - .5) * .3; c.PAR.emite({ p: boca, w: v1, d: tv, g: 9.8, r0: .5, r1: 1.1, c: [.82, .95, 1], a: .85 }); }
      ac2 += dt; if (ac2 > .16) { ac2 = 0; v1.copy(cae); v1.x += (Math.random() - .5); v1.z += (Math.random() - .5); c.salpica(v1, .7, 3); } }); }

  /* cocodrilos (k 8,6 – 9,4): al sol en la orilla, flotando, y uno que se lanza */
  { const gCroc = abre => { const cu = c.rejilla(T, 22, 8, (u, v) => { const an = v * TAU, r = u < .2 ? mz(.11, .15, u / .2) : u < .28 ? mz(.15, .22, (u - .2) / .08) : u < .36 ? mz(.22, .2, (u - .28) / .08) : u < .6 ? mz(.2, .36, Math.sin(Math.PI * (u - .36) / .24) * .5 + ss(.36, .5, u) * .5) : .34 * Math.pow(1 - (u - .6) / .4, .9) + .012, sy = Math.sin(an), cresta = u > .34 ? 1 + .14 * Math.abs(Math.sin(u * 46)) : 1; return [Math.cos(an) * r * (u < .28 ? 1.0 : 1.15), sy * r * (sy > 0 ? .78 * cresta : .5), (u - .4) * 4.4]; }, true);
      const piel = (x, y, z, nx, ny) => ny < -.3 ? [.26, .25, .13] : [.04 + .02 * Math.sin(z * 9), .075 + .025 * Math.sin(z * 9 + x * 14), .025], L = [pz(cu, piel)];
      [[-1, -.5], [1, -.5], [-1, .7], [1, .7]].forEach(q => L.push(pz(new T.BoxGeometry(.5, .14, .2), 0x16240a, q[0] * .5, -.08, q[1], 0, q[0] * -.4, q[0] * .25)));
      [-.11, .11].forEach(x => L.push(pz(esf(.055, 1, 1, 1, 6), 0xd8c020, x, .15, -.78), pz(esf(.03, .5, 1, 1, 5), 0x111111, x * 1.05, .16, -.82)));
      if (abre) { L.push(pz(new T.BoxGeometry(.22, .06, .85), 0x16240a, 0, .26, -1.35, .5, 0, 0), pz(new T.BoxGeometry(.16, .02, .7), 0xa85a5a, 0, .215, -1.35, .5, 0, 0)); for (let i = 0; i < 6; i++)[-1, 1].forEach(sx => L.push(pz(new T.ConeGeometry(.022, .09, 4), 0xf4f0e0, sx * .11, .02 + i * .062, -1.05 - i * .12, Math.PI + .5, 0, 0), pz(new T.ConeGeometry(.02, .07, 4), 0xf4f0e0, sx * .09, -.0, -1.0 - i * .13))); }
      const g = c.fusion(T, K, L); geos.push(g); return g; };
    const g0 = gCroc(0), g1 = gCroc(1);
    [[8.62, -10.2, 1.2, 1.9], [8.9, 10.6, -1.4, 1.5], [9.12, -9.6, 2.2, 1.7]].forEach(q => { const p = en(q[0], q[1]), m = new T.Mesh(g1, mCol2); m.position.set(p.x, Math.max(.1, c.suelo(p.x, p.z) + .2), p.z); m.rotation.y = rumboK(q[0]) + q[2]; m.scale.setScalar(q[3]); c.pon(m, p.x, p.z, 8); });
    const flo = [[8.75, 4.6, .3], [9.2, -4.8, -.2]].map(q => { const p = en(q[0], q[1]), m = new T.Mesh(g0, mCol2); m.position.set(p.x, -.2, p.z); m.rotation.y = rumboK(q[0]) + Math.PI + q[2]; m.scale.setScalar(1.6); c.pon(m, p.x, p.z, 8); return { m, f: rnd() * 6, y0: m.rotation.y }; });
    ANI.push((est, dt, t, tr) => flo.forEach(o => { o.m.position.y = -.2 + Math.sin(tr * .8 + o.f) * .04; o.m.rotation.y = o.y0 + Math.sin(tr * .3 + o.f) * .2; }));
    /* el que se lanza */
    const kL = 9.36, tL = tK(kL) - 1.25, pL = en(kL, 5.2), pM = en(kL, 4.0), sal = new T.Mesh(g1, mCol2); sal.scale.setScalar(1.3); sal.frustumCulled = false; sal.visible = false; W.add(sal); const ryL = Math.atan2(pM.x - pL.x, pM.z - pL.z) + Math.PI;
    una(tL, () => { v1.set(pL.x, .05, pL.z); c.salpica(v1, 2.2, 26); chof(1.4, .6); const sn = c.sonido(); if (sn) sn.rugido(.5); });
    ANI.push((est, dt, t) => { const u = (t - tL) / 1.9; sal.visible = u > 0 && u < 1; if (!sal.visible) return; const e = Math.sin(Math.PI * Math.min(1, u * 1.15)); sal.position.set(mz(pL.x, pM.x, e), -1.3 + 1.75 * e, mz(pL.z, pM.z, e)); sal.rotation.set(.5 * e, ryL, 0, 'YXZ'); }); }

  /* ---------------------------------------------- ruinas y cadena ---------------------------------------------- */
  { /* la puerta: dos pilares y un dintel con cara */
    const k = 10.06, p = en(k, 0), G = grupo(p.x, p.y - VIA - .3, p.z, rumboK(k), 14), A = acum();
    [-1, 1].forEach(sx => { A.caja(2.0, 7.4, 2.2, sx * 4.0, 3.7, 0, 0, 0, 0, .95); A.caja(2.5, .7, 2.7, sx * 4.0, .35, 0, 0, 0, 0, .75); A.caja(2.4, .6, 2.6, sx * 4.0, 6.9, 0, 0, 0, 0, .8); A.caja(.5, 1.0, .3, sx * 4.0, 4.2, -1.2, 0, 0, 0, .5); });
    A.caja(11.4, 1.9, 2.5, 0, 8.3, 0, 0, 0, 0, 1); A.caja(4.0, 2.6, 2.7, 0, 9.8, 0, 0, 0, 0, .9); A.caja(.6, 1.2, .5, 0, 9.6, -1.45, 0, 0, 0, 1.1); A.caja(.9, .5, .3, -1.1, 10.2, -1.38, 0, 0, 0, .15); A.caja(.9, .5, .3, 1.1, 10.2, -1.38, 0, 0, 0, .15); A.caja(2.0, .4, .3, 0, 8.85, -1.38, 0, 0, 0, .15);
    G.add(A.malla(mPiedra)); const B = acum(); [-1, 1].forEach(sx => { antorcha(B, sx * 2.75, 2.6, -1.25, 1.2, 0, 0, 0); B.caja(.5, .08, .08, sx * 2.9, 2.75, -1.25, 0, 0, 0, .5); }); G.add(B.malla(mHie));
    G.updateMatrix(); FUEGOS.slice(-2).forEach(f => f.p.applyMatrix4(G.matrix));
    const go = esf(.2, 1, 1, .5, 8); geos.push(go); const mo = emi(3.4, 1.2, .2); [-1.1, 1.1].forEach(x => { const m = new T.Mesh(go, mo); m.position.set(x, 10.2, -1.5); G.add(m); });
    /* lianas que cuelgan del dintel, a los lados */
    const L = acum(); for (let i = 0; i < 12; i++) { const x = (i % 2 ? 1 : -1) * rr(1.9, 5.2), l = Math.abs(x) < 2.6 ? rr(.8, 1.6) : rr(1.5, 3.6); L.cil(.025, .02, l, x, 7.4 - l / 2, rr(-1.1, 1.1), 0, 0, rr(-.06, .06), [.3, .65, .2], 4); } G.add(L.malla(mCol));
    /* columnata rota de la subida, con antorchas */
    const C2 = acum(), F2 = acum(); let n = 0; for (let kk = 10.45; kk < 13.85; kk += .34, n++)[-1, 1].forEach(sx => { const q = en(kk, sx * (3.7 + rnd() * .9)), y = c.suelo(q.x, q.z), h = (n + (sx > 0 ? 1 : 0)) % 3 === 0 ? rr(4.2, 5.4) : rr(1.2, 3.4), ry = rumboK(kk);
        C2.caja(1.3, h + 1.2, 1.3, q.x, y + h / 2 - .6, q.z, rr(-.05, .05), ry, rr(-.05, .05), rr(.8, 1.05)); C2.caja(1.7, .5, 1.7, q.x, y + .1, q.z, 0, ry, 0, .75); if (h > 4) C2.caja(1.6, .45, 1.6, q.x, y + h, q.z, 0, ry, 0, .8); else if ((n + (sx > 0 ? 2 : 0)) % 2 === 0) antorcha(F2, q.x, y + h - .1, q.z, .9); });
    const pm = en(12, 0); c.pon(C2.malla(mPiedra), pm.x, pm.z, 75); c.pon(F2.malla(mHie), pm.x, pm.z, 75);
    /* arriba: el mono de oro sobre su pedestal y la segunda puerta */
    { const kc = 14.02, q = en(kc, 0), G2 = grupo(q.x, q.y - VIA - .3, q.z, rumboK(kc), 16), D = acum(); [-1, 1].forEach(sx => { D.caja(1.7, 6.2, 1.9, sx * 3.9, 3.1, 0, 0, 0, 0, .95); D.caja(2.1, .6, 2.3, sx * 3.9, 5.9, 0, 0, 0, 0, .8); D.caja(2.6, 2.2, 2.6, sx * 7.4, 1.1, 2.4, 0, .3 * sx, 0, .85); D.caja(2.0, .5, 2.0, sx * 7.4, 2.4, 2.4, 0, .3 * sx, 0, .7); }); D.caja(10.2, 1.5, 2.1, 0, 7.0, 0, 0, 0, 0, 1); D.caja(5, .9, 1.7, 0, 8.2, 0, 0, 0, 0, .85); G2.add(D.malla(mPiedra));
      [-1, 1].forEach(sx => { const m = mono('o', sx * 7.4, 2.65, 2.4, 2.4, 0, G2); m.rotation.y = -sx * 1.2 + Math.PI; }); const gg = new T.OctahedronGeometry(.34); geos.push(gg); const mg = emi(.4, 3.4, 1.4); const j = new T.Mesh(gg, mg); j.position.set(0, 8.95, 0); G2.add(j); ANI.push((est, dt, t, tr) => { j.rotation.y = tr * 1.4; }); } }

  /* ---------------------------------------------- la gran cascada: bruma y arcoíris ---------------------------------------------- */
  const CAE = [];   /* pies de las cascadas laterales: bruma */
  { const pc = c.pCae, kB = 21.2, pb = en(kB, 0); let a1 = 0, a2 = 0, a3 = 0;
    ANI.push((est, dt) => { if (dt <= 0) return; const d2 = pc.distanceToSquared(est.pos); if (d2 > 190 * 190) return; a1 += dt * 13; while (a1 > 1) { a1 -= 1; v2.set(pc.x + (Math.random() - .5) * 30, .4, pc.z + (Math.random() - .5) * 14); v1.set((Math.random() - .5) * 1.2, 1.6 + Math.random() * 2.4, 1 + Math.random() * 1.5); c.PAR.emite({ p: v2, w: v1, d: 3.2, g: -.2, r0: 3, r1: 10, c: c.BLANCO, a: .2, fr: .25 }); }
      a3 += dt * 7; while (a3 > 1 && CAE.length) { a3 -= 1; const q = CAE[Math.floor(Math.random() * CAE.length)]; v2.set(q.x + (Math.random() - .5) * 8, .4, q.z + (Math.random() - .5) * 6); v1.set((Math.random() - .5), 1.4 + Math.random() * 2, (Math.random() - .5)); c.PAR.emite({ p: v2, w: v1, d: 3, g: -.2, r0: 2.5, r1: 8, c: c.BLANCO, a: .2, fr: .25 }); }
      if (pb.distanceToSquared(est.pos) < 70 * 70) { a2 += dt * 9; while (a2 > 1) { a2 -= 1; v2.set(pb.x + (Math.random() - .5) * 18, ALTO + .2, pb.z + (Math.random() - .5) * 6); v1.set((Math.random() - .5), 1 + Math.random() * 1.6, 1.5 + Math.random() * 2); c.PAR.emite({ p: v2, w: v1, d: 2.2, g: 0, r0: 1.4, r1: 5, c: c.BLANCO, a: .22, fr: .3 }); } } });
    const g = new T.RingGeometry(50, 57, 56, 1, 0, Math.PI); geos.push(g);
    const m = new T.Mesh(g, c.mat('varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec3 vP;void main(){float r=clamp((length(vP.xy)-50.)/7.,0.,1.);float h=mix(.78,0.,r);vec3 col=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);float a=sin(3.14159*r)*smoothstep(0.,14.,vP.y)*.3;gl_FragColor=vec4(col*a,1.);}', {}, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    const q = en(24.6, -6); m.position.set(q.x, -4, q.z); m.rotation.y = rumboK(24.3); m.renderOrder = 7; c.pon(m, q.x, q.z, 60); }

  /* ---------------------------------------------- laguna: delfines ---------------------------------------------- */
  { const cu = c.rejilla(T, 14, 8, (u, v) => { const an = v * TAU, r = Math.pow(Math.sin(Math.PI * Math.pow(u, .62)), .8) * (1 - u * .25) + (u < .12 ? .0 : 0); return [Math.cos(an) * r * .27, Math.sin(an) * r * .3, (u - .42) * 2.5]; }, true);
    const tri = (pts) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
    const gD = c.fusion(T, K, [pz(cu, (x, y) => y < -.06 ? [.78, .8, .84] : [.16, .25, .36]), pz(tri([0, .26, -.1, 0, .62, .3, 0, .22, .4]), 0x24364a), pz(tri([-.55, 0, 1.7, 0, 0, 1.38, .55, 0, 1.7, 0, 0, 1.55, -.55, 0, 1.7, .55, 0, 1.7]), 0x24364a), pz(tri([.2, -.1, -.3, .7, -.3, .05, .22, -.1, .1]), 0x24364a), pz(tri([-.2, -.1, -.3, -.22, -.1, .1, -.7, -.3, .05]), 0x24364a)]); geos.push(gD);
    const I = new T.InstancedMesh(gD, mCol2, 8); I.frustumCulled = false; I.count = 0; W.add(I); const S = [], ta = tK(24.75), tb = tK(26.7); let n = 0;
    for (let t0 = ta; t0 < tb; t0 += rr(.55, 1.0), n++) S.push({ t0, dur: rr(1.5, 1.9), lat: (n % 2 ? 1 : -1) * rr(4.2, 7.5), del: rr(2, 9), alto: rr(1.9, 3.0), e: rr(.9, 1.2), ch: 0 }); REI.push(() => S.forEach(o => { o.ch = 0; }));
    ANI.push((est, dt, t) => { let k = 0; for (let i = 0; i < S.length && k < 8; i++) { const o = S[i], u = (t - o.t0) / o.dur; if (u < 0 || u > 1) { if (u > 1 && o.ch === 1 && dt > 0 && u < 2) { o.ch = 2; R.en(est.s + o.del + 7, o.lat, 0, v1); v1.y = .05; c.salpica(v1, 1.1, 9); } continue; }
        const s = est.s + o.del + u * 7; R.en(s, o.lat, 0, v1); const y = -.45 + o.alto * 4 * u * (1 - u); if (!o.ch && dt > 0) { o.ch = 1; v2.copy(v1).setY(.05); c.salpica(v2, 1.1, 9); if (i % 2 === 0) chof(.6, Math.sign(o.lat) * .6); }
        o3.position.set(v1.x, y, v1.z); o3.rotation.set(Math.atan2(o.alto * 4 * (1 - 2 * u), 7 + est.v * o.dur), R.rumbo(s), 0, 'YXZ'); o3.scale.setScalar(o.e); o3.updateMatrix(); I.setMatrixAt(k++, o3.matrix); } I.count = k; I.instanceMatrix.needsUpdate = true; }); }

  /* ---------------------------------------------- bahía: el galeón a cañonazos ---------------------------------------------- */
  { const kG = 27.75, p = en(kG, -33), ry = rumboK(kG), G = grupo(p.x, 0, p.z, ry, 34), LH = 15;
    const wU = u => 4.2 * Math.pow(Math.sin(Math.PI * cl(u * .9 + .07, 0, 1)), .55), dY = u => 4.2 + 2.0 * Math.pow(Math.abs(u - .5) * 2, 2.4) + (u > .5 ? 2.2 * Math.pow((u - .5) * 2, 2) : 0);
    const casco = c.rejilla(T, 26, 10, (u, v) => { const an = v * Math.PI, w = wU(u), sy = Math.sin(an), d = dY(u) + 1.9 * Math.sin(Math.PI * cl(u * 1.05, 0, 1)); return [Math.cos(an) * w * (1 - .22 * sy * sy * sy), dY(u) - sy * d, (u - .5) * 2 * LH]; }, false, true);
    const cub = c.rejilla(T, 26, 2, (u, v) => [(v * 2 - 1) * wU(u) * .97, dY(u) - .55, (u - .5) * 2 * LH]);
    const L = [pz(casco, (x, y, z) => y < .5 ? [.16, .2, .13] : (y > 3.0 && y < 3.6) ? [.85, .55, .16] : [.34 + .05 * Math.sin(y * 9), .2, .12]), pz(cub, [.62, .46, .3])], caja = (w, h, d, x, y, z, col, rx, ry2, rz) => L.push(pz(new T.BoxGeometry(w, h, d), col, x, y, z, rx, ry2, rz)), cil = (r1, r2, h, x, y, z, col, rx, ry2, rz) => L.push(pz(new T.CylinderGeometry(r1, r2, h, 8), col, x, y, z, rx, ry2, rz));
    caja(7.2, 2.6, 6.6, 0, 6.6, 11.2, [.4, .24, .14]); caja(7.6, .3, 7.0, 0, 8.0, 11.2, [.6, .44, .28]); caja(6.4, 1.6, 4.4, 0, 5.6, -11.6, [.4, .24, .14]); caja(6.9, .25, 4.8, 0, 6.5, -11.6, [.6, .44, .28]);
    [-2.2, 0, 2.2].forEach(x => caja(1.0, 1.0, .12, x, 6.6, 14.55, [.95, .75, .3]));
    cil(.22, .3, 10, 0, 7.6, -19, [.3, .2, .12], -1.15, 0, 0);
    const MAS = [[-6.5, 25], [1.5, 29], [9.5, 21]]; MAS.forEach((q, i) => { cil(.2, .34, q[1], 0, 3.6 + q[1] / 2, q[0], [.32, .2, .12]); [[.42, 10.5], [.72, 8], [.94, 5.5]].forEach((v, j) => { if (i === 2 && j === 2) return; cil(.11, .11, v[1], 0, 3.6 + q[1] * v[0], q[0], [.28, .18, .1], 0, 0, Math.PI / 2); }); cil(.75, .55, .7, 0, 3.6 + q[1] * .8, q[0], [.36, .22, .13]); });
    /* velas hinchadas, con remiendos y rayas */
    const LV = []; MAS.forEach((q, i) => { [[.42, .72, 10, 7.6], [.72, .94, 7.6, 5.2]].forEach((v, j) => { if (i === 2 && j === 1) return; const y0 = 3.6 + q[1] * v[0] - .1, y1 = 3.6 + q[1] * v[1] - .9, raya = (i + j) % 2 === 1;
          LV.push(pz(c.rejilla(T, 7, 6, (a, b) => { const w = mz(v[2], v[3], b) * .47; return [(a * 2 - 1) * w, mz(y1, y0, 1 - b) + 0, q[0] - 1.5 * Math.sin(Math.PI * a) * Math.sin(Math.PI * b) - .12]; }), (x) => raya && Math.floor((x + 20) / 1.3) % 2 === 0 ? [.75, .12, .1] : [.86, .8, .64])); }); });
    /* jarcia y cañones de estribor (la banda que mira a la barca) */
    const palo = (a, b, r, col) => { const g = new T.CylinderGeometry(r, r, 1, 5); L.push([g, col, o => { o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.scale.set(1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 1); o.quaternion.setFromUnitVectors(v1.set(0, 1, 0), v2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); }]); };
    MAS.forEach(q => { [-1, 1].forEach(sx => { palo([0, 3.6 + q[1] * .8, q[0]], [sx * 4, 4.6, q[0] + 2.4], .03, [.12, .1, .08]); palo([0, 3.6 + q[1] * .8, q[0]], [sx * 4, 4.6, q[0] - 1.2], .03, [.12, .1, .08]); }); }); palo([0, 3.6 + 25, -6.5], [0, 10.6, -22.5], .03, [.12, .1, .08]); palo([0, 3.6 + 29, 1.5], [0, 3.6 + 25, -6.5], .03, [.12, .1, .08]); palo([0, 3.6 + 21, 9.5], [0, 3.6 + 29 * .8, 1.5], .03, [.12, .1, .08]);
    const CAN = [-8, -4, 0, 4, 8]; CAN.forEach(z => { cil(.2, .26, 1.9, 4.3, 3.0, z, [.05, .05, .055], 0, 0, -Math.PI / 2 + .08); caja(.1, .8, .8, 3.75, 3.0, z, [.2, .12, .07]); });
    G.add(pieza(L, mMadD)); G.add(pieza(LV, c.objeto({ vcol: 1, lados: 1, emi: [.55, .55, .5], brillo: .1 })));
    /* bandera negra con calavera, ondeando */
    const ban = c.lienzo(T, 256, 160, (x, w, h) => { x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f2eee2'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(70, 118); x.lineTo(186, 62); x.moveTo(70, 62); x.lineTo(186, 118); x.stroke(); x.fillStyle = '#f2eee2'; x.beginPath(); x.arc(128, 72, 34, 0, TAU); x.fill(); x.fillRect(108, 92, 40, 24); x.fillStyle = '#0c0c0e'; x.beginPath(); x.arc(114, 72, 9, 0, TAU); x.arc(142, 72, 9, 0, TAU); x.fill(); x.fillRect(118, 100, 4, 16); x.fillRect(127, 100, 4, 16); x.fillRect(136, 100, 4, 16); }, c.tira); ban.encoding = T.LinearEncoding;
    { const g = new T.PlaneGeometry(3.4, 2.1, 10, 4); g.translate(1.7, 0, 0); geos.push(g); const m = new T.Mesh(g, c.objeto({ tex: ban, tinte: [1.5, 1.5, 1.5], lados: 1, onda: [.3, 5, 2.4, .6], brillo: .1 })); m.position.set(0, 3.6 + 29 + .2, 1.5); m.rotation.y = Math.PI / 2; m.frustumCulled = false; G.add(m); }
    /* la tripulación: monos piratas que saltan en la borda */
    [[3.2, -6], [3.3, -2], [3.3, 2.2], [3.2, 6.2], [0, 11.5]].forEach((q, i) => mono('p', q[0], i === 4 ? 8.15 : dY((q[1] + LH) / (2 * LH)) - .28, q[1], 1.5, .4, G));
    /* cañonazos: fogonazo, humo, bala en arco y columna de agua junto a la barca */
    const gB = esf(.24, 1, 1, 1, 8); geos.push(gB); const mB = c.objeto({ tinte: [.03, .03, .035], brillo: 2 }), DIS = [];
    [[-1.0, 2, 6.5], [.7, 0, -7.5], [2.3, 4, 5.5], [3.9, 1, -6.5], [5.5, 3, 7.5], [7.4, 2, -6]].forEach(q => { const t0 = tK(27.05) + q[0], bala = new T.Mesh(gB, mB); bala.frustumCulled = false; bala.visible = false; W.add(bala); const o = { t0, bala, dur: 1.25, a: V3(4.3 + 1.1, 3.1, CAN[q[1]]).applyAxisAngle(v1.set(0, 1, 0), ry).add(v2.set(p.x, 0, p.z)), b: R.en(R.sDe(t0 + 1.25) + 11, q[2], 0), dio: 0 }; o.b.y = 0; DIS.push(o);
      una(t0, () => { for (let i = 0; i < 12; i++) { v1.set((Math.random() - .5) * 3, (Math.random() - .3) * 3, (Math.random() - .5) * 3).addScaledVector(v3.copy(o.b).sub(o.a).normalize(), 5 + Math.random() * 7); c.CHI.emite({ p: o.a, w: v1, d: .25 + Math.random() * .25, g: 0, r0: 1.5, r1: .2, c: [3, 1.5, .3], a: 1 }); }
        for (let i = 0; i < 9; i++) { v1.set((Math.random() - .5) * 2, .6 + Math.random() * 1.5, (Math.random() - .5) * 2).addScaledVector(v3, 2 + Math.random() * 3); c.PAR.emite({ p: o.a, w: v1, d: 2.6 + Math.random() * 1.5, g: -.3, r0: 1.2, r1: 5, c: [.5, .5, .52], a: .5, fr: .9 }); } const sn = c.sonido(); if (sn) sn.nota(48, .5, .7, -.7, 'triangle'); }); });
    REI.push(() => DIS.forEach(o => { o.dio = 0; o.bala.visible = false; }));
    ANI.push((est, dt, t) => DIS.forEach(o => { const u = (t - o.t0) / o.dur; if (u < 0 || u > 1) { o.bala.visible = false; if (u > 1 && u < 2 && !o.dio && dt > 0) { o.dio = 1; c.salpica(o.b, 3.2, 40); v1.copy(o.b); c.salpica(v1.setY(1.5), 1.6, 14); chof(2, 0); } return; } o.bala.visible = true; o.bala.position.lerpVectors(o.a, o.b, u); o.bala.position.y += 5.5 * 4 * u * (1 - u); }));
    /* aletas de tiburón que rondan, barriles a la deriva y el palo de un naufragio con su gaviota */
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, -.2, -.5, 0, .85, .25, 0, -.2, .55], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([1, 0, 0, 1, 0, 0, 1, 0, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(6), 2)); geos.push(g);
      const I = new T.InstancedMesh(g, c.objeto({ tinte: [.1, .13, .16], lados: 1 }), 5); I.frustumCulled = false; W.add(I); const ce = [en(28.5, 15), en(26.8, -13), en(29.4, -12)], TB = [[0, 6, 0], [0, 7.5, 3.1], [1, 5.5, 1], [1, 7, 4], [2, 6, 2]];
      ANI.push((est, dt, t, tr) => { TB.forEach((q, i) => { const cc = ce[q[0]], an = tr * .42 * (i % 2 ? 1 : -1) + q[2]; o3.position.set(cc.x + Math.cos(an) * q[1], Math.sin(tr * .7 + i) * .08, cc.z + Math.sin(an) * q[1]); o3.rotation.set(0, -an + (i % 2 ? Math.PI : 0), 0); o3.scale.setScalar(1.25); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); }); I.instanceMatrix.needsUpdate = true; }); }
    { const L2 = []; for (let i = 0; i < 16; i++) { const q = en(rr(25.6, 29.6), (rnd() < .5 ? -1 : 1) * rr(5, 24)); if (c.suelo(q.x, q.z) > -1) continue; L2.push([q.x, -.22, q.z, rnd() * TAU, rnd()]); } c.siembra(L2, PZ.barril1, mBarril, o => ({ e: 1.25, rx: 1.2 + o[4] * .7, rz: o[4] * 2 }), null, 0, 140); }
    { const q = en(26.45, -15), A = acum(); A.palo([q.x, -2, q.z], [q.x + 2.2, 8.5, q.z + 1], .2, .7, 8); A.palo([q.x - 1.2, 5.6, q.z + 1.6], [q.x + 4.2, 6.6, q.z - .8], .09, .7, 6); A.cil(.7, .5, .6, q.x + 1.75, 6.9, q.z + .8, 0, 0, .2, .75, 8); c.pon(A.malla(mMadO), q.x, q.z, 10); posado(q.x + 2.25, 8.75, q.z + 1.02, 1, BLANCA, 1.3);
      const v = c.rejilla(T, 5, 5, (a, b) => [q.x - 1.2 + a * 5.2 + .2 * Math.sin(b * 9), 5.7 + a * .95 - b * (2.6 - a * 1.2 + .5 * Math.sin(a * 17)), q.z + 1.6 - a * 2.4 + .5 * Math.sin(Math.PI * a) * b]); geos.push(v); const m = new T.Mesh(v, c.objeto({ tinte: [.7, .64, .5], lados: 1 })); c.pon(m, q.x, q.z, 10); }
    /* campamento en la playa: tienda, hoguera, cofre y vigía */
    { const q = en(29.3, 25), h = Math.max(.3, c.suelo(q.x, q.z)), Gc = grupo(q.x, h, q.z, Math.atan2(en(29.3, 0).x - q.x, en(29.3, 0).z - q.z), 14), A = acum();
      const tela = new T.ConeGeometry(2.6, 3.0, 8, 1, true); Gc.add(pieza([pz(tela, (x, y, z) => Math.floor((Math.atan2(z, x) + Math.PI) / (TAU / 8)) % 2 ? [.8, .14, .1] : [.88, .82, .66], -3.4, 1.5, -1.5)], mCol2));
      A.cil(.05, .05, 3.9, -3.4, 1.95, -1.5, 0, 0, 0, .6, 6); for (let i = 0; i < 5; i++) A.cil(.09, .09, 1.1, 1.2 + Math.cos(i * 1.26) * .3, .22, 1 + Math.sin(i * 1.26) * .3, 1.1, i * 1.26, 0, .5, 6); A.caja(1.3, .8, .8, -.6, .4, -2.2, 0, .4, 0, .9); A.caja(1.34, .1, .84, -.6, 1.05, -2.5, -.9, .4, 0, .9); A.cil(.06, .06, 5.5, 3.6, 2.75, -2, 0, 0, 0, .6, 6); Gc.add(A.malla(mMadO));
      Gc.add(pieza([pz(new T.BoxGeometry(1.1, .3, .6), 0xffffff, -.6, .78, -2.2, 0, .4, 0)], mOro)); Gc.updateMatrix(); const pf = V3(1.2, .55, 1).applyMatrix4(Gc.matrix); fuego(pf.x, pf.y, pf.z, .9);
      mono('p', .2, 0, .6, 1.5, .25, Gc); mono('p', 2.4, 0, 0, 1.35, .12, Gc);
      const gf = new T.PlaneGeometry(1.5, 1.0, 6, 2); gf.translate(.75, 0, 0); geos.push(gf); const mf = new T.Mesh(gf, c.objeto({ tinte: [.8, .12, .1], lados: 1, onda: [.2, 6, 3, .5] })); mf.position.set(3.6, 5.0, -2); mf.frustumCulled = false; Gc.add(mf); } }

  /* ---------------------------------------------- la roca del kraken: boca de la gruta ---------------------------------------------- */
  const i0g = R.g0, iBoca = (() => { for (let i = i0g; i < i0g + 80; i++) if (R.dentro[i] > 0) return i; return i0g; })();
  const enI = (i, lat, y) => { const p = R.P[i], f = R.F[i], l = Math.hypot(f.x, f.z) || 1; return V3(p.x - f.z / l * lat, y, p.z + f.x / l * lat); };
  /* tentáculo: tubo que sube y se enrosca en el plano YZ (hacia −z) */
  const gTent = (L, r0, rizo, seg) => { const cen = [], N = seg || 20; let y = 0, z = 0; for (let i = 0; i <= N; i++) { const u = i / N, th = rizo * u * u; cen.push([y, z, th]); y += Math.cos(th) * L / N; z -= Math.sin(th) * L / N; }
    return c.rejilla(T, N, 8, (u, v) => { const q = cen[Math.round(u * N)], an = v * TAU, r = r0 * Math.pow(1 - u, .75) + .05, ca = Math.cos(an), sa = Math.sin(an); return [ca * r, q[0] + sa * r * Math.sin(q[2]), q[1] + sa * r * Math.cos(q[2])]; }, true); };
  { const p = R.P[iBoca], rw = R.RW[iBoca], rh = R.RH[iBoca], ry = R.rumbo(iBoca * R.ds), G = grupo(p.x, 0, p.z, ry, 30), mo = emi(.3, 3.6, 3.0), mN = c.objeto({ tinte: [.01, .01, .01] });
    const go = esf(1.25, 1, 1, .6, 12), gp = esf(.5, .45, 1.2, .5, 8), gr = PZ.roca2; geos.push(go, gp);
    [-1, 1].forEach(sx => { const x = sx * (rw * .62 + 1.5), y = rh * .98 + 3.2; const r = new T.Mesh(gr, mRoca); r.position.set(x, y - .5, 5.0); r.scale.set(3.6, 3.1, 2.4); r.rotation.set(.3, sx * .8, 0); G.add(r); const e = new T.Mesh(go, mo); e.position.set(x, y + .1, 7.5); e.rotation.y = -sx * .12; G.add(e); const q = new T.Mesh(gp, mN); q.position.set(x, y + .1, 8.15); G.add(q); });
    c.luz(p.x, rh + 4, p.z, [.2, 1.5, 1.3], 18, 2);
    /* tentáculos de piedra que salen del agua a los lados, y colmillos de roca en el arco */
    const gt = blanco(gTent(13, 1.5, 2.5, 18)); geos.push(gt); [[-1, 10, 0], [1, 10.5, .2], [-1, 15.5, 8], [1, 16, 9]].forEach(q => { const m = new T.Mesh(gt, mPiedraD); m.position.set(q[0] * (rw * .5 + q[1] * .55), -1.5, 9 + q[2]); m.rotation.y = q[0] * -1.3 + .2; m.scale.setScalar(q[2] ? .75 : 1); G.add(m); });
    const A = acum(); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * 2 - 1; if (Math.abs(u) < .3) continue; const x = u * rw * .8, yT = 1.3 + rh * Math.sqrt(Math.max(.05, 1 - u * u * .8)) * .98, l = rr(1.6, 2.8); A.geo(new T.ConeGeometry(.55, l, 6), x, yT - l / 2 + .5, 5.8, Math.PI, 0, 0, 1); } G.add(A.malla(mPiedra)); G.traverse(o => { o.frustumCulled = false; }); }

  /* ---------------------------------------------- la gruta ---------------------------------------------- */
  { const techo = (i, lat) => 1.3 + R.RH[i] * Math.sqrt(Math.max(0, 1 - Math.pow(lat / R.RW[i], 2))) * .86;
    /* estalactitas y estalagmitas */
    const gA = new T.ConeGeometry(.5, 1, 7); gA.rotateX(Math.PI); gA.translate(0, -.5, 0); const gB = new T.ConeGeometry(.5, 1, 7); gB.translate(0, .5, 0); geos.push(gA, gB); const LA = [], LB = [];
    for (let n = 0; n < 420 && LA.length < 170; n++) { const i = Math.floor(rr(iBoca + 6, R.g1 - 10)); if (R.zona[i] !== 4) continue; const rw = R.RW[i], lat = rr(-.82, .82) * rw, yT = techo(i, lat), l = rr(1.6, 5.2); if (yT - l < (Math.abs(lat) < 3.2 ? 4.4 : 2.2)) continue; const q = enI(i, lat, yT + 1.2); LA.push([q.x, q.y, q.z, rnd() * TAU, l + 1.2]); }
    for (let n = 0; n < 300 && LB.length < 90; n++) { const i = Math.floor(rr(iBoca + 4, R.g1 - 10)); if (R.zona[i] !== 4) continue; const rw = R.RW[i], lat = (rnd() < .5 ? -1 : 1) * rr(Math.max(4.2, rw * .5), rw * .93), q = enI(i, lat, -2.5); LB.push([q.x, q.y, q.z, rnd() * TAU, rr(3.2, 6.5)]); }
    c.siembra(LA, gA, c.mGruta, o => ({ e: .35 + o[4] * .12, ey: o[4] }), null, 1); c.siembra(LB, gB, c.mGruta, o => ({ e: .5 + o[4] * .16, ey: o[4] }), null, 1);
    /* cristales que alumbran, por colores */
    const gCr = (() => { const L = []; for (let i = 0; i < 6; i++) { const l = rr(.7, 2.0), a = rnd() * TAU, t = rr(.1, .6); L.push(pz(new T.ConeGeometry(.17 + l * .06, l, 6), 0xffffff, Math.cos(a) * t * .6, l * .4, Math.sin(a) * t * .6, Math.sin(a) * t, 0, -Math.cos(a) * t)); } const g = c.fusion(T, K, L); geos.push(g); return g; })();
    const CC = [[[.25, 2.6, 3.0], [.1, 1.25, 1.5]], [[2.8, .35, 2.4], [1.3, .15, 1.2]], [[.6, .5, 3.2], [.3, .2, 1.6]], [[.3, 3.0, 1.0], [.12, 1.4, .4]]], LC = CC.map(() => []);
    let nc = 0; for (let i = iBoca + 14; i < R.g1 - 14; i += 9, nc++) { if (R.zona[i] !== 4) continue; const rw = R.RW[i], lado = nc % 2 ? 1 : -1, lat = lado * rw * rr(.72, .9), k = nc % 4, alto = nc % 3 === 0, q = enI(i, lat, alto ? techo(i, lat) * rr(.45, .7) : rr(-.2, .5)); LC[k].push([q.x, q.y, q.z, rnd() * TAU, rnd()]); if (nc % 2 === 0) c.luz(q.x - (q.x - R.P[i].x) * .15, q.y + 1.2, q.z - (q.z - R.P[i].z) * .15, CC[k][1].map(v => v * .6), 15, 1.5 + rnd() * 2); }
    CC.forEach((cc, k) => c.siembra(LC[k], gCr, emi(cc[0][0], cc[0][1], cc[0][2], 1, .5), o => ({ e: 1 + o[4] * 1.2 }), null, 1));

    /* el pecio: medio casco hundido, con su farol */
    { const kP = 31.2, i = R.iDe(sK(kP)), q = enI(i, -R.RW[i] * .8, 0), G = grupo(q.x, -1.1, q.z, rumboK(kP) + .5, 14, 1);
      const cas = c.rejilla(T, 14, 8, (u, v) => { const an = v * Math.PI, w = 2.6 * Math.pow(Math.sin(Math.PI * cl(u * .9 + .07, 0, 1)), .55), sy = Math.sin(an); return [Math.cos(an) * w, 2.6 - sy * 3.4 + (u > .6 ? (u - .6) * 4 : 0), (u - .5) * 17]; }, false, true);
      const L = [pz(cas, (x, y, z) => (Math.sin(z * 2.2 + y) > .86 ? [.04, .03, .02] : [.3, .2, .13]))]; [[-3, 11, .2], [3, 7, -.5]].forEach(m => L.push(pz(new T.CylinderGeometry(.16, .24, m[1], 7), [.3, .2, .12], 0, 2 + m[1] / 2, m[0], m[2], 0, .1))); L.push(pz(new T.CylinderGeometry(.08, .08, 6, 6), [.3, .2, .12], 0, 9, -3, 0, 0, Math.PI / 2 + .2));
      const m = pieza(L, mMadC); m.rotation.z = .42; m.rotation.x = .1; G.add(m); const gf = esf(.22, 1, 1.3, 1, 8); geos.push(gf); const f = new T.Mesh(gf, emi(3.6, 2.2, .7, 1)); f.position.set(1.6, 4.4, -1.5); G.add(f); const wf = V3(1.6, 4.4, -1.5).applyAxisAngle(v1.set(0, 1, 0), G.rotation.y); c.luz(q.x + wf.x, 4.2, q.z + wf.z, [1.8, 1.1, .4], 15, 5); }

    /* la cámara del tesoro (k 32): montones de oro, cofres, joyas y el ídolo */
    { const kT = 32, iT = R.iDe(sK(kT)), gM = c.bola(T, 3, (x, y, z) => { const n = c.fbm(x * 2.3 + 5, z * 2.3 + y, 77, 3), b = c.vn(x * 9, z * 9 + y * 7, 79) * .07; return [x * (1 + n * .3 + b), Math.max(-.15, y) * (.42 + n * .3 + b * 2), z * (1 + n * .3 + b)]; }); blanco(gM); geos.push(gM);
      const gJ = new T.OctahedronGeometry(.2), gCo = blanco(new T.CylinderGeometry(.12, .12, .03, 8)); geos.push(gJ, gCo); const mJ = [emi(3.2, .2, .3, 1), emi(.2, 3.0, .6, 1), emi(.3, .7, 3.4, 1)], LJ = [[], [], []], LM = [], LCo = [], TES = [];
      [[-.5, -9.5, 4.2], [-.2, 9, 3.6], [.1, -13, 3.2], [.35, 11.5, 4.6], [.6, -8.5, 3.0], [.75, 8.2, 3.4], [-.75, 7.5, 2.6], [.95, -12.5, 3.8]].forEach((q, n) => { const i = iT + Math.round(q[0] * 26), o = enI(i, q[1], -.25); LM.push([o.x, o.y, o.z, rnd() * TAU, q[2]]); TES.push(V3(o.x, 1, o.z));
        if (n % 2 === 0) c.luz(o.x - (o.x - R.P[i].x) * .3, 2.6, o.z - (o.z - R.P[i].z) * .3, [.85, .55, .18], 17, 3);
        for (let j = 0; j < 7; j++) { const a = rnd() * TAU, r = rr(.2, .8) * q[2]; LJ[(n + j) % 3].push([o.x + Math.cos(a) * r, -.25 + q[2] * .45 * (1 - r / q[2]) + .12, o.z + Math.sin(a) * r, rnd() * TAU, rnd()]); }
        for (let j = 0; j < 12; j++) { const a = rnd() * TAU, r = rr(.6, 1.15) * q[2]; LCo.push([o.x + Math.cos(a) * r, Math.max(.03, -.25 + q[2] * .43 * (1 - r / q[2])), o.z + Math.sin(a) * r, rnd() * TAU, rnd()]); } });
      c.siembra(LM, gM, mOroC, o => ({ e: o[4] }), null, 1); mJ.forEach((m, k) => c.siembra(LJ[k], gJ, m, o => ({ e: .7 + o[4] * 1.1 }), null, 1)); c.siembra(LCo, gCo, mOroC, o => ({ e: 1 + o[4], rx: o[4] * .8 }), null, 1);
      /* cofres abiertos */
      [[-.32, -8, 1.1], [.22, 9.5, -1.2], [.7, -9.5, .6]].forEach(q => { const i = iT + Math.round(q[0] * 26), o = enI(i, q[1], 0), G = grupo(o.x, 1.05, o.z, mira2(o, R.P[i]), 6, 1), A = acum(); A.caja(1.5, .85, .95, 0, .42, 0, 0, 0, 0, .9); A.caja(1.54, .12, .99, 0, 1.2, -.62, -1.2, 0, 0, .8); A.caja(.12, .9, 1.0, -.6, .43, 0, 0, 0, 0, .35); A.caja(.12, .9, 1.0, .6, .43, 0, 0, 0, 0, .35); G.add(A.malla(mMadC)); G.add(pieza([pz(esf(.62, 1.05, .45, .68, 10), 0xffffff, 0, .82, 0)], mOroC)); });
      /* el ídolo de oro, al fondo, con ojos de rubí */
      { const i = iT + 6, o = enI(i, -R.RW[i] * .6, 0), G = grupo(o.x, .9, o.z, mira2(o, R.P[i]), 8, 1); const m = new T.Mesh(GM.o, mOroC); m.scale.setScalar(4.2); m.frustumCulled = false; G.add(m); const ge = esf(.14, 1, 1, 1, 6); geos.push(ge); [-.3, .3].forEach(x => { const e = new T.Mesh(ge, mJ[0]); e.position.set(x, 4.3, .82); G.add(e); }); c.luz(o.x, 5.5, o.z, [.7, .4, .13], 13, 2); }
      /* destellos */
      let ac = 0; ANI.push((est, dt) => { if (dt <= 0 || TES[0].distanceToSquared(est.pos) > 70 * 70) return; ac += dt * 16; while (ac > 1) { ac -= 1; const o = TES[Math.floor(Math.random() * TES.length)]; v2.set(o.x + (Math.random() - .5) * 5, .2 + Math.random() * 1.6, o.z + (Math.random() - .5) * 5); c.CHI.emite({ p: v2, w: v1.set(0, .1, 0), d: .45, g: 0, r0: .34, r1: .02, c: [3, 2.4, 1], a: 1 }); } }); }

    /* EL KRAKEN (k 33): la cabeza sale del agua a la izquierda y los tentáculos se alzan alrededor; uno azota el agua */
    { const kK = 33.05, sKk = sK(kK), iK = R.iDe(sKk), tA = tK(kK) - 5.2, tF = tK(kK) + 5.5, piel = (x, y, z, nx, ny, nz) => { const m = .5 + .5 * Math.sin(x * 3.1 + y * 2.3) * Math.sin(z * 2.7 + y); return nz > .5 ? [.62, .46, .78] : [.26 + .1 * m, .1 + .05 * m, .46 + .14 * m]; };
      const mK = c.objeto({ vcol: 1, cueva: 1, brillo: 2.4, lados: 1, emi: [.035, .012, .07] }), mK2 = c.objeto({ vcol: 1, brillo: 1.6, lados: 1 });
      const pc = enI(iK + 6, -R.RW[iK] * .66, 0), ryC = mira2(pc, R.P[iK]), Gk = new T.Group(); Gk.position.set(pc.x, -12, pc.z); Gk.rotation.y = ryC; c.pon(Gk, pc.x, pc.z, 16, 1);
      const gC = c.bola(T, 3, (x, y, z) => { const n = c.fbm(x * 1.7 + 3, y * 1.7 + z, 91, 3), a = y > 0 ? 1 + y * .75 : 1; return [x * 4.2 * (1 + n * .16), y * 4.4 * a + (y > 0 ? -z * y * 1.6 : 0), z * 3.9 * (1 + n * .16) - (y > 0 ? y * 2.2 : 0)]; });
      const gCf = c.fusion(T, K, [pz(gC, piel)]); geos.push(gCf); const cab0 = new T.Mesh(gCf, mK); Gk.add(cab0); const ge = esf(.95, 1, 1, .5, 12), gp2 = esf(.42, 1, 1.15, .4, 10), gb = esf(.14, 1, 1, .4, 6); geos.push(ge, gp2, gb); const mE = emi(1.5, 1.5, 1.45, 1), mN = c.objeto({ tinte: [.005, .005, .005], cueva: 1 }), mE2 = emi(1.1, 1.1, 1.05), mN2 = c.objeto({ tinte: [.005, .005, .005] });
      /* sonrisa y mofletes: un kraken simpático */
      const gSon = c.fusion(T, K, [pz(new T.TorusGeometry(1.0, .13, 6, 14, Math.PI * .8), 0x2a0f3a, 0, -.55, 4.0, 0, 0, Math.PI + Math.PI * .1), pz(esf(.42, 1, .7, .3, 8), [.8, .35, .6], -2.5, -.5, 3.3), pz(esf(.42, 1, .7, .3, 8), [.8, .35, .6], 2.5, -.5, 3.3)]); geos.push(gSon); Gk.add(new T.Mesh(gSon, mK));
      [-1, 1].forEach(sx => { const e = new T.Mesh(ge, mE); e.position.set(sx * 2.0, .6, 3.55); e.rotation.y = sx * .45; Gk.add(e); const q = new T.Mesh(gp2, mN); q.position.set(sx * 2.14, .6, 4.0); q.rotation.y = sx * .45; Gk.add(q); const b = new T.Mesh(gb, mE); b.position.set(sx * 2.3, .85, 4.22); Gk.add(b); });
      Gk.traverse(o => { o.frustumCulled = false; });
      const lK = c.luz(pc.x - (pc.x - R.P[iK].x) * .45, 3.5, pc.z - (pc.z - R.P[iK].z) * .45, [0, 0, 0], 24, 4), lK2 = c.luz(R.P[iK].x, 6, R.P[iK].z, [0, 0, 0], 26, 2.3);
      const gT = gTent(11.5, .85, 2.3, 22), TEN = []; geos.push(gT);
      [[-7, 6.8, 1], [-1, -6.4, .9], [6, 7.4, 1.1], [11, -6.8, 1], [16, 6.6, .9], [21, -7.6, 1.05], [3, -12.5, 1.25], [13, 12.5, 1.2]].forEach((q, n) => { const i = R.iDe(sKk + q[0]), o = enI(i, q[1], 0), G = new T.Group(); G.position.set(o.x, -14, o.z); G.rotation.y = mira2(o, R.P[i]) + Math.PI + rr(-.35, .35); const m = new T.Mesh(gT, mK); m.frustumCulled = false; m.scale.setScalar(q[2]);
        { const col = new Float32Array(gT.attributes.position.count * 3); if (!gT.attributes.color) { const P = gT.attributes.position, N = gT.attributes.normal; for (let j = 0; j < P.count; j++) { const cc = piel(P.getX(j), P.getY(j), P.getZ(j), N.getX(j), N.getY(j), -N.getZ(j)); col[j * 3] = cc[0]; col[j * 3 + 1] = cc[1]; col[j * 3 + 2] = cc[2]; } gT.setAttribute('color', new T.BufferAttribute(col, 3)); } }
        G.add(m); c.pon(G, o.x, o.z, 14, 1); TEN.push({ G, f: rnd() * 9, ret: n * .28, y0: G.rotation.y, azota: n === 2, o }); });
      /* su cría, a plena luz en la bahía, saluda entre la barca y el galeón (como en el cartel) */
      { const q = en(27.35, -15), Gb = new T.Group(); Gb.position.set(q.x, .5, q.z); c.pon(Gb, q.x, q.z, 10); const cab = new T.Mesh(gCf, mK2); Gb.add(cab); Gb.add(new T.Mesh(gSon, mK2)); [-1, 1].forEach(sx => { const e = new T.Mesh(ge, mE2); e.position.set(sx * 2.0, .6, 3.55); e.rotation.y = sx * .45; Gb.add(e); const u = new T.Mesh(gp2, mN2); u.position.set(sx * 2.14, .6, 4.0); u.rotation.y = sx * .45; Gb.add(u); });
        Gb.scale.setScalar(.42); const TB = []; [[3.2, 1.2], [-3.4, .6], [2.4, -2.6], [-2.2, -2.8], [.4, 3.6]].forEach((d, n) => { const G = new T.Group(); G.position.set(q.x + d[0], -1.1, q.z + d[1]); G.rotation.y = Math.atan2(-d[0], -d[1]) + Math.PI; const m = new T.Mesh(gT, mK2); m.scale.setScalar(.3); m.frustumCulled = false; G.add(m); c.pon(G, q.x, q.z, 10); TB.push({ G, f: n * 1.7 }); }); Gb.traverse(o => { o.frustumCulled = false; });
        ANI.push((est, dt, t, tr) => { if (!Gb.visible) return; Gb.position.y = .45 + Math.sin(tr * 1.4) * .18; Gb.rotation.y = mira(q.x, q.z, est); Gb.rotation.z = Math.sin(tr * .9) * .08; TB.forEach(o => { o.G.rotation.x = Math.sin(tr * 2.2 + o.f) * .35; o.G.rotation.z = Math.sin(tr * 1.6 + o.f * 2) * .3; o.G.position.y = -1.1 + Math.sin(tr * 1.1 + o.f) * .25; }); }); }
      let rugio = 0, azo = 0; REI.push(t => { rugio = t > tA + 1 ? 1 : 0; azo = t > tK(kK) + .5 ? 1 : 0; });
      const tAz = tK(kK) - .9;
      ANI.push((est, dt, t, tr) => { const sube = ss(tA, tA + 2.6, t) * (1 - ss(tF, tF + 3, t)); Gk.position.y = mz(-12, 1.6, sube) + Math.sin(tr * 1.1) * .25; Gk.rotation.z = Math.sin(tr * .7) * .05; Gk.rotation.y = ryC + Math.sin(tr * .5) * .12;
        const kl = sube * (1 + Math.sin(tr * 4) * .15); lK.c[0] = .75 * kl; lK.c[1] = .5 * kl; lK.c[2] = 1.0 * kl; lK2.c[0] = .4 * kl; lK2.c[1] = .3 * kl; lK2.c[2] = .7 * kl;
        if (!rugio && dt > 0 && t > tA + .3 && t < tA + 3) { rugio = 1; const sn = c.sonido(); if (sn) sn.rugido(-.5); v1.set(pc.x, .05, pc.z); c.salpica(v1, 3.4, 40); chof(2, -.6); }
        TEN.forEach(o => { const s2 = ss(tA + .6 + o.ret, tA + 3 + o.ret, t) * (1 - ss(tF, tF + 2.5, t)); o.G.position.y = mz(-14, -1.2, s2); o.G.rotation.x = Math.sin(tr * 1.25 + o.f) * .16; o.G.rotation.z = Math.sin(tr * .95 + o.f * 2) * .14; o.G.rotation.y = o.y0;
          if (o.azota) { const u = cl((t - tAz) / 1.1, 0, 1), cae = u < .45 ? -.5 * ss(0, .45, u) : mz(-.5, 1.25, ss(.45, .8, u)) * (1 - ss(.9, 1, u) * .0), vuelve = ss(tAz + 2, tAz + 4.5, t); o.G.rotation.y = o.y0 - 1.45 * (u > 0 ? 1 : 0) * (1 - vuelve); o.G.rotation.x += cae * (1 - vuelve);
            if (!azo && dt > 0 && u > .8 && t < tAz + 2) { azo = 1; const q = R.en(est.s + 9, 7.2, 0, v1); q.y = .05; c.salpica(q, 3.6, 44); R.en(est.s + 5.5, 6.8, 0, v2); v2.y = .05; c.salpica(v2, 2.4, 20); chof(2.4, .7); } } }); }); }

    /* el velo de agua de la salida: cae a los dos lados y deja el centro libre; la bruma sí te envuelve */
    { let iV = R.g1; for (let i = R.g1; i > R.g1 - 60; i--) if (R.dentro[i] > 2.5) { iV = i; break; } const pv = R.P[iV]; let ac = 0;
      ANI.push((est, dt) => { if (dt <= 0 || pv.distanceToSquared(est.pos) > 45 * 45) return; ac += dt * 70; while (ac > 1) { ac -= 1; const lat = (Math.random() < .5 ? -1 : 1) * (1.5 + Math.random() * 3.4), q = enI(iV, lat, pv.y + 3.6 - Math.abs(lat) * .25); v1.set(0, -1.5, 0); c.PAR.emite({ p: q, w: v1, d: .85, g: 9.8, r0: .2, r1: .34, c: [.8, .93, 1], a: .75 }); if (Math.random() < .12) { const b = enI(iV, (Math.random() - .5) * 8, pv.y - VIA + .4); v1.set(0, .5, 0); c.PAR.emite({ p: b, w: v1, d: 1.8, g: 0, r0: 1, r1: 3.4, c: c.BLANCO, a: .2 }); } } }); } }
  function mira2(o, p) { return Math.atan2(p.x - o.x, p.z - o.z); }
  function blanco(g, col) { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = col || [1, 1, 1]; for (let i = 0; i < n; i++) { a[i * 3] = k[0]; a[i * 3 + 1] = k[1]; a[i * 3 + 2] = k[2]; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }

  /* ---------------------------------------------- como en el cartel: templos, lianas, rayos de sol y más cascadas ---------------------------------------------- */
  { const mTem = c.objeto({ tex: TX.musgo, tri: 1, local: 1, rep: .16, tinte: [1.75, 1.55, 1.15], vcol: 1 });
    /* pirámide escalonada con escalinata, santuario y glifos */
    const templo = (k, lat, esc, pisos) => { const p = en(k, lat), o = en(k, 0), h = Math.max(.2, c.suelo(p.x, p.z)) - 1, G = grupo(p.x, h, p.z, Math.atan2(o.x - p.x, o.z - p.z), 16 * esc), A = acum(), N = pisos || 6; let y = 0; G.scale.setScalar(esc);
      for (let n = 0; n < N; n++) { const w = 15 - n * 1.9, a = 2.3; A.caja(w, a, w, 0, y + a / 2, 0, 0, 0, 0, .86 + (n % 2) * .14); A.caja(w + .5, .35, w + .5, 0, y + a - .1, 0, 0, 0, 0, .74);
        for (let g = 0; g < Math.max(2, 6 - n); g++) [-1, 1].forEach(sx => { const x = sx * (2.4 + g * 1.25); if (x * sx > w / 2 - .7) return; A.caja(.72, .72, .16, x, y + a * .5, w / 2 + .03, 0, 0, 0, .36); A.caja(.3, .3, .2, x, y + a * .5, w / 2 + .06, 0, 0, 0, .95); A.caja(.16, .72, .72, sx * (w / 2 + .03), y + a * .5, x * .8, 0, 0, 0, .36); }); y += a; }
      A.caja(3.0, y * 1.02, 2.6, 0, y / 2 - .1, 15 / 2 - 1.3 - (N - 1) * .2, -Math.atan2(15 / 2 - (15 - N * 1.9) / 2, y) , 0, 0, 1.08);
      A.caja(4.8, 3.2, 4.2, 0, y + 1.6, 0, 0, 0, 0, .95); A.caja(1.5, 2.2, .3, 0, y + 1.1, 2.1, 0, 0, 0, .1); A.caja(5.6, .7, 5.0, 0, y + 3.5, 0, 0, 0, 0, .8); A.caja(3.4, 1.1, 3.0, 0, y + 4.4, 0, 0, 0, 0, .9); A.caja(.5, 1.6, 3.2, 0, y + 5.6, 0, 0, 0, 0, .85);
      G.add(A.malla(mTem)); HUECOS.push([p.x, p.z, 9 * esc]); };
    templo(4.7, -30, 1.25); templo(8.3, 34, 1.5); templo(12.3, -30, 1.1, 5); templo(15.9, 30, 1.0, 5); templo(25.6, 58, 1.6); templo(36.3, -30, 1.0, 5);
    /* lianas que cuelgan sobre las orillas */
    const gl = new T.CylinderGeometry(.03, .022, 1, 5); gl.translate(0, -.5, 0); geos.push(gl); const LL = []; for (let n = 0; n < 110; n++) { const k = rnd() < .8 ? rr(3.4, 9.5) : rr(35.4, 37.4), i0 = R.iDe(sK(k)), w = Math.max(3.4, R.ancho[i0] * 1.08), lado = rnd() < .5 ? -1 : 1, q = en(k, lado * (w + rr(.6, 5))), base = Math.max(0, c.suelo(q.x, q.z)), l = rr(2.5, 6.5); LL.push([q.x, base + 3.2 + l + rr(0, 2.5), q.z, rnd() * TAU, l]); }
    c.siembra(LL, gl, c.objeto({ tinte: [.2, .42, .1] }), o => ({ e: 1 + (o[4] % 1), ey: o[4], rx: ((o[4] * 7) % 1 - .5) * .14, rz: ((o[4] * 13) % 1 - .5) * .14 }), null, 0, 80);
    /* rayos de sol dorados entre los árboles */
    { const gr = new T.PlaneGeometry(1, 1); geos.push(gr); const mr = c.mat('varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', 'varying vec2 vU;void main(){float a=sin(3.14159*vU.x);a*=a*smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y);gl_FragColor=vec4(vec3(1.,.82,.45)*a*.11,1.);}', {}, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const pts = []; for (let n = 0; n < 26; n++) { const k = n < 20 ? rr(3.3, 9.6) : rr(35.4, 37.6); pts.push(en(k, rr(-9, 9))); } const I = new T.InstancedMesh(gr, mr, pts.length * 2); I.frustumCulled = false; I.renderOrder = 7; const sol = V3(.38, .74, -.55).normalize(), ex = V3(0, 0, 0), ez = V3(0, 0, 0), L = 30;
      pts.forEach((q, n) => { for (let j = 0; j < 2; j++) { ex.set(j ? sol.z : 1, 0, j ? -sol.x : .3).normalize(); ez.crossVectors(ex, sol).normalize(); const w = rr(2.2, 5); m4.makeBasis(ex.clone().multiplyScalar(w), sol.clone().multiplyScalar(L), ez); m4.setPosition(q.x + sol.x * L * .42, Math.max(0, q.y - 1) + sol.y * L * .42, q.z + sol.z * L * .42); I.setMatrixAt(n * 2 + j, m4); } }); W.add(I); }
    /* más cascadas a los lados de la grande */
    const salto = (a, b, w, yA, yB) => { const NL = 6, NR = 14, pos = [], uv = [], idx = [], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l; for (let j = 0; j <= NR; j++) { const v = j / NR, f = Math.pow(v, .55), y = mz(yA, yB, v * v * (3 - 2 * v) * .35 + v * v * .65), x = a.x + dx * f, z = a.z + dz * f; for (let i = 0; i <= NL; i++) { const u = i / NL * 2 - 1; pos.push(x + sx * u * w, y - u * u * .4, z + sz * u * w); uv.push(i / NL, v * (yA - yB) * 1.1); } if (j) { const a0 = (j - 1) * (NL + 1), b0 = j * (NL + 1); for (let i = 0; i < NL; i++) idx.push(a0 + i, b0 + i, a0 + i + 1, a0 + i + 1, b0 + i, b0 + i + 1); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); geos.push(g); const m = new T.Mesh(g, c.AGUAS.cascada.material); m.renderOrder = 4; m.frustumCulled = false; c.pon(m, (a.x + b.x) / 2, (a.z + b.z) / 2, 30); const e = c.pon; return m; };
    [[-36, 10], [38, 9], [-62, 7]].forEach(q => { let a = null, b = null; for (let k = 21.2; k < 24.2; k += .04) { const p = en(k, q[0]), h = c.suelo(p.x, p.z); if (h > ALTO - 6) a = p; else if (a && h < 3 && !b) { b = p; break; } } if (!a || !b) return; const ya = c.suelo(a.x, a.z) + .3; salto(a, b, q[1], ya, Math.max(.05, c.suelo(b.x, b.z) + .1)); CAE.push(V3(b.x, .3, b.z)); });
  }

  /* ---------------------------------------------- la vuelta al embarcadero ---------------------------------------------- */
  { const A = acum(); let n = 0; for (let k = 35.35; k < 37.5; k += .3, n++) { const sx = n % 2 ? 1 : -1, q = en(k, sx * 3.5), y = c.suelo(q.x, q.z); antorcha(A, q.x, y - .2, q.z, 2.5); } const pm = en(36.4, 0); c.pon(A.malla(mMadO), pm.x, pm.z, 70);
    /* capibaras a la orilla del camino: levantan la cabeza al pasar */
    const gCa = c.fusion(T, K, [pz(esf(.34, 1, .95, 1.75), 0x8a5a2c, 0, .44, 0), pz(esf(.2, 1, 1, 1.35), 0x8a5a2c, 0, .7, .62), pz(esf(.11, 1.2, .9, 1), 0x4a2e16, 0, .66, .88), pz(esf(.05, 1, 1, 1, 6), 0x3a220e, -.13, .86, .5), pz(esf(.05, 1, 1, 1, 6), 0x3a220e, .13, .86, .5), pz(esf(.028, 1, 1, 1, 5), 0x111111, -.14, .76, .74), pz(esf(.028, 1, 1, 1, 5), 0x111111, .14, .76, .74)].concat([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(q => pz(new T.CylinderGeometry(.07, .06, .3, 6), 0x6a4420, q[0] * .2, .13, q[1] * .34)))); geos.push(gCa);
    const CA = [[36.25, -6.5, 1], [36.3, -7.6, .7], [36.36, -6.9, .6], [37.25, 6.5, 1], [5.05, -9.6, .95], [5.1, -10.4, .65]].map(q => { const p = en(q[0], q[1]), m = new T.Mesh(gCa, mCol2); m.position.set(p.x, Math.max(.02, c.suelo(p.x, p.z)), p.z); m.scale.setScalar(q[2] * 1.25); c.pon(m, p.x, p.z, 6); return { m, f: rnd() * 6 }; });
    ANI.push((est, dt, t, tr) => CA.forEach(o => { if (!o.m.visible) return; const d = Math.hypot(est.pos.x - o.m.position.x, est.pos.z - o.m.position.z), a = mira(o.m.position.x, o.m.position.z, est); o.m.rotation.y += ((d < 26 ? a : a + 1.2) - o.m.rotation.y) * Math.min(1, dt * 2); o.m.rotation.x = d < 26 ? -.12 : Math.sin(tr * .8 + o.f) * .05 + .08; }));
    posado(en(36.9, 3.6).x, c.suelo(en(36.9, 3.6).x, en(36.9, 3.6).z) + 2.9, en(36.9, 3.6).z, 2, VERDE, 1.3); }

  return {
    avanza(est, dt, t, tr, B) { for (let i = 0; i < ANI.length; i++) ANI[i](est, dt, t, tr, B); },
    reinicia(t) { REI.forEach(f => f(t)); },
    quita() {}
  };
};
