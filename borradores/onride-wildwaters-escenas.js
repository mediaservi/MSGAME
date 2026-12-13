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
  window.ORWILD_PZ = PZ;   /* v50.8 · nombres de las piezas para la comprobación de suelo (fuentes/onride-wildwaters/suelo_todo.js) */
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
  const mPiedra = c.objeto({ tex: TX.musgo, tri: 1, local: 1, rep: .22, tinte: [1.25, 1.3, 1.1], vcol: 1 }), mRoca = c.objeto({ tex: Array.isArray(TX.roca) ? TX.roca[0] : TX.roca, tinte: [1.7, 1.65, 1.5] })   /* v50.8 · sin el 2.º mapa (AO/normal): sus UV dejaban las caras de arriba negras */, mCosta = c.objeto({ tex: TX.costa, tinte: [1.5, 1.45, 1.3] });
  const mHie = c.objeto({ tex: TX.hierro, tri: 1, local: 1, rep: .8, tinte: [.8, .76, .72], vcol: 1, brillo: 1.3 }), mCol = c.objeto({ vcol: 1 }), mCol2 = c.objeto({ vcol: 1, lados: 1 });
  /* v50.8 · fauna: la piel horneada es color plano por vértice (bloques grises/naranjas); un moteado fino de piel (triplanar) le da textura, y las normales se sueldan para quitar las facetas */
  const tPiel = c.lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#d2d2d2'; x.fillRect(0, 0, w, h); const r = c.semilla(5081); for (let k = 0; k < 2600; k++) { const g = 150 + Math.floor(r() * 105); x.fillStyle = 'rgba(' + g + ',' + g + ',' + g + ',' + (.18 + r() * .3) + ')'; const px = r() * w, py = r() * h, l = 4 + r() * 12, a = (r() - .5) * .9 + 1.57; x.save(); x.translate(px, py); x.rotate(a); x.fillRect(-l / 2, 0, l, 1 + r() * 1.6); x.restore(); } for (let k = 0; k < 90; k++) { x.fillStyle = 'rgba(' + (k % 2 ? '255,255,255' : '60,60,60') + ',.10)'; x.beginPath(); x.arc(r() * w, r() * h, 5 + r() * 14, 0, 6.3); x.fill(); } }, c.tira);
  tPiel.wrapS = tPiel.wrapT = T.RepeatWrapping;
  const mPielX = { tex: tPiel, tri: 1, local: 1, rep: 1.1, tinte: [1.22, 1.22, 1.22], vcol: 1, lados: 1 };
  const mCro = c.objeto(Object.assign({}, mPielX, { rep: 1.5, tinte: [3.4, 6.4, 2.6], brillo: .5 }))   /* v50.9 · cocodrilo: el color horneado es casi negro (.06); verde oliva con piel */, mGat = c.objeto(Object.assign({}, mPielX, { rep: 1.7, tinte: [2.3, 2.6, 1.6] })), mSer = c.objeto(Object.assign({}, mPielX, { rep: 2, tinte: [2.7, 1.05, .22] }));
  const suaviza = g => { if (!g || g.userData.suave) return g; g.userData.suave = 1; const P = g.attributes.position, N = g.attributes.normal; if (!N) return g; const mp = new Map(), key = i => Math.round(P.getX(i) * 400) + ',' + Math.round(P.getY(i) * 400) + ',' + Math.round(P.getZ(i) * 400); for (let i = 0; i < P.count; i++) { const k = key(i); let a = mp.get(k); if (!a) { a = [0, 0, 0]; mp.set(k, a); } a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); } for (let i = 0; i < P.count; i++) { const a = mp.get(key(i)), l = Math.hypot(a[0], a[1], a[2]) || 1; N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } N.needsUpdate = true; return g; };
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
  /* v50.8 · ni troncos ni plantas al borde de un corte (el suelo cae más de .75 m a 1,5 m): no quedan colgando */
  const firme = (x, z, h) => { for (let a = 0; a < 6; a++) { const an = a * 1.047; if (h - c.suelo(x + Math.cos(an) * 2.4, z + Math.sin(an) * 2.4) > .9) return false; } return true; };
  function reparte(n, cond, intentos) { const L = []; for (let t = 0; t < (intentos || n * 40) && L.length < n; t++) { const x = mz(TG.X0 + 6, XA - 6, rnd()), z = mz(TG.Z0 + 6, ZA - 6, rnd()), h = c.suelo(x, z); if (h < .25 || !firme(x, z, h)) continue; const f = c.campo.de(x, z), w = cond(x, z, h, f.d, R.zona[f.i], f.i); if (w > 0 && rnd() < w) L.push([x, h, z, rnd() * TAU, rnd()]); } return L; }
  const margen = (zn, i, via, agua) => zn === 1 || zn === 2 ? R.ancho[i] * 1.12 + agua : zn === 3 ? 26 : zn >= 4 ? (R.dentro[i] < 14 ? 13 : 0) : via;

  /* junta geometrías (posición, normal, uv y, si se da, un color liso por pieza) en una sola malla */
  const junta = (L, cols) => { const P = [], N = [], U = [], Cc = [], I = []; let b = 0; L.forEach((g, k) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, co = g.attributes.color, cf = cols && cols[k]; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); if (cols) { if (cf) Cc.push(cf[0], cf[1], cf[2]); else Cc.push(co.getX(i), co.getY(i), co.getZ(i)); } } const ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count; for (let i = 0; i < nt; i++) I.push(b + (ix ? ix[i] : i)); b += p.count; });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (cols) G.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); G.setIndex(I); geos.push(G); return G; };
  /* v50.9 · copia de una lista de siembra con su propio tramo de distancia (desde dn hasta dx m, con fundido fu al final): permite juntar varios niveles en una sola malla */
  const tg = (L, dn, dx, fu) => L.map(o => { const q = o.slice(); q.dn = dn; q.dx = dx; q.fu = fu || 0; return q; });
  const ARB = [];   /* los árboles de cerca: [x, y, z, giro, azar]; escala 3 + azar × 2,6 */
  const ARBT = [];  /* v50.7 · todos los árboles de la selva (cerca y lejos), para no plantar animales dentro de un tronco */
  /* árboles de la selva (modelo CC0): cerca del recorrido los detallados, lejos los ligeros */
  { const mTr = c.objeto({ tex: TX.arbol_tronco, tinte: [1.3, 1.25, 1.15] }), mRa = c.objeto({ tex: TX.arbol_ramas, tinte: [1.2, 1.15, 1.05] }), mHo = c.hoja(TX.arbol_hojas, { recorte: 1, tinte: [1.15, 1.75, .8], viento: .05, alto: 3.4 });
    const ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 5) || c.marDe(x, z) > .05 || h > 70 || pend(x, z) > .75) return 0; const m = margen(zn, i, 13, 6.5); if (d < m) return 0; const arena = c.mezcla(x, z)[0]; if (arena > .4) return 0; return d < 46 ? .9 : d < 110 ? .34 : .13; };
    const todos = reparte(250, ok, 60000), cercaL = [], lejosL = [];
    /* árboles grandes en la misma orilla del río de la selva: sus copas se asoman sobre el agua y de ellas cuelgan las lianas */
    [[3.5, 9.6], [35.4, 37.5]].forEach(q => { for (let k = q[0], n = 0; k < q[1]; k += rr(.27, .42), n++) { const i0 = R.iDe(sK(k)), lado = n % 2 ? 1 : -1, p = en(k, lado * (R.ancho[i0] * 1.12 + rr(3, 5.5))), h = c.suelo(p.x, p.z); if (h < .3 || !libre(p.x, p.z, 4) || pend(p.x, p.z) > .9 || !firme(p.x, p.z, h)) continue; todos.push([p.x, h, p.z, rnd() * TAU, rr(.5, 1)]); } }); todos.forEach(o => { (c.campo.de(o[0], o[2]).d < 17 ? cercaL : lejosL).push(o); c.sombra(o[0] + 1.5, o[2] - 2, 7 + o[4] * 5, .62); });
    const fa = o => ({ e: 3.0 + o[4] * 2.6, dy: -.4 });
    /* a los del fondo no se les ven las ramas bajo la copa: solo tronco y hojas */
    const medioL = lejosL.filter(o => c.campo.de(o[0], o[2]).d < 48);
    /* los de la orilla: el modelo detallado hasta 70 m y, más lejos, el ligero en su mismo sitio */
    const S = (l, g, m, a, ce, de, fu) => c.siembra(l, g, m, fa, null, 0, a, ce, de, fu); S(cercaL, PZ.arbol_tronco, mTr, 30); S(cercaL, PZ.arbol_ramas, mRa, 30); S(cercaL, PZ.arbol_hojas, mHo, 30);
    /* el ligero: tronco y ramas van en una sola malla con la misma corteza */
    const gTR = junta([PZ.arbol_tronco_l, PZ.arbol_ramas_l]); gTR.name = 'arbol_tronco_ramas_l'; const lejL = lejosL.filter(o => medioL.indexOf(o) < 0);
    /* v50.9 · niveles por distancia a quien mira, cada pieza en una sola malla instanciada: modelo completo hasta 30 m; de 30 a 75-85 m el ligero; de 75 a 140 m copas con la mitad de las hojas
       (algo más grandes); de 140 a 230 m la cuarta parte (el doble de grandes) y troncos sin ramas; de 190 a 230 m encogen hasta desaparecer */
    const dec = (g, mod, esc, nom) => { const G = g.clone(), I = g.index, P = g.attributes.position, nq = I.count / 6, o = [], cx = new Float32Array(P.array); for (let q = 0; q < nq; q++) if (q % mod === 0) { const a = I.getX(q * 6), b = I.getX(q * 6 + 1), c3 = I.getX(q * 6 + 2), d = I.getX(q * 6 + 4), vs = [a, b, c3, d]; let mx = 0, my = 0, mzz = 0; vs.forEach(v => { mx += P.getX(v) / 4; my += P.getY(v) / 4; mzz += P.getZ(v) / 4; }); vs.forEach(v => { cx[v * 3] = mx + (P.getX(v) - mx) * esc; cx[v * 3 + 1] = my + (P.getY(v) - my) * esc; cx[v * 3 + 2] = mzz + (P.getZ(v) - mzz) * esc; }); for (let k = 0; k < 6; k++) o.push(I.getX(q * 6 + k)); }
      G.setAttribute('position', new T.BufferAttribute(cx, 3)); G.setIndex(o); G.name = nom; geos.push(G); return G; };
    const hojasL2 = dec(PZ.arbol_hojas_l, 2, 1.2, 'arbol_hojas_l2'), hojasL3 = dec(PZ.arbol_hojas_l, 4, 1.7, 'arbol_hojas_l3');
    S(tg(cercaL, 30, 110).concat(tg(medioL, 0, 110)), gTR, mTr);
    S(tg(cercaL, 110, 230, 40).concat(tg(medioL, 110, 230, 40), tg(lejL, 0, 230, 40)), PZ.arbol_tronco_l, mTr);
    S(tg(cercaL, 30, 85).concat(tg(lejosL, 0, 75)), PZ.arbol_hojas_l, mHo);
    S(tg(cercaL, 85, 140).concat(tg(lejosL, 75, 140)), hojasL2, mHo);
    S(tg(cercaL, 140, 230, 40).concat(tg(lejosL, 140, 230, 40)), hojasL3, mHo);
    ARB.push(...cercaL); ARBT.push(...todos); { PZ.arbol_hojas.computeBoundingBox(); PZ.arbol_tronco.computeBoundingBox(); } }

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
    VAR.forEach(v => { v.t.name = v.tl.name = 'palma_tronco'; v.p.name = v.pl.name = 'palma_penacho'; });   /* v50.8 · nombres para suelo_todo.js */
    const ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 3) || h > 44 || pend(x, z) > .6) return 0; const m = margen(zn, i, 6.5, 2.6); if (d < m) return 0; const arena = c.mezcla(x, z)[0], costa = c.marDe(x, z); if (costa > .5) return 0; return (arena > .3 ? .9 : d < 30 ? .5 : .1) * (d < 120 ? 1 : .3); };
    const todas = reparte(235, ok, 60000), cer = [[], [], []], lej = [[], [], []]; todas.forEach((o, i) => { (c.campo.de(o[0], o[2]).d < 20 ? cer : lej)[i % 3].push(o); c.sombra(o[0] + 2, o[2] - 3, 4.5, .4); });
    const fn = o => ({ e: .82 + o[4] * .38, rx: (o[4] - .5) * .14, rz: (((o[4] * 7) % 1) - .5) * .14, dy: -.25 });
    /* v50.9 · cerca (hasta 40 m) el modelo completo; de 40 a 110 m el ligero (las de lejos, todas de la variante 0); de 110 a 230 m un penacho con la mitad de hojas (algo mayores), encogiendo al final */
    const decP = (g, mod, esc, nom) => { const G = g.clone(), I = g.index, P = g.attributes.position, o = [], cx = new Float32Array(P.array); for (let q = 0; q < I.count / 6; q++) if (q % mod === 0) { const vs = [I.getX(q * 6), I.getX(q * 6 + 1), I.getX(q * 6 + 2), I.getX(q * 6 + 4)]; let mx = 0, my = 0, mzz = 0; vs.forEach(v => { mx += P.getX(v) / 4; my += P.getY(v) / 4; mzz += P.getZ(v) / 4; }); vs.forEach(v => { cx[v * 3] = mx + (P.getX(v) - mx) * esc; cx[v * 3 + 1] = my + (P.getY(v) - my) * esc; cx[v * 3 + 2] = mzz + (P.getZ(v) - mzz) * esc; }); for (let k = 0; k < 6; k++) o.push(I.getX(q * 6 + k)); }
      G.setAttribute('position', new T.BufferAttribute(cx, 3)); G.setIndex(o); geos.push(G); return G; };
    const gLej = VAR.map(v => junta([v.tl, v.pl], [[.5, .4, .3], null])), gLej2 = VAR.map(v => junta([v.tl, decP(v.pl, 2, 1.3)], [[.5, .4, .3], null]));
    VAR.forEach((v, k) => { c.siembra(cer[k], v.t, mTro, fn, null, 0, 40); c.siembra(cer[k], v.p, mPen, fn, null, 0, 40); c.siembra(tg(cer[k], 40, 110).concat(tg(k ? [] : lej[0].concat(lej[1], lej[2]), 0, 110)), gLej[k], mPen, fn, null, 0, 110); }); c.siembra(tg(cer[0].concat(cer[1], cer[2], lej[0], lej[1], lej[2]), 110, 230, 40), gLej2[0], mPen, fn, null, 0, 230, 0, 110, 40); }

  /* sotobosque: helechos, calateas, anturios y arbolitos; muy tupido en las orillas y junto a la vía */
  { const tipos = [['helecho1', TX.helecho, 2.3, .4], ['helecho2', TX.helecho, 2.0, .4], ['calatea1', TX.calatea, 2.4, .42], ['calatea2', TX.calatea, 2.2, .3], ['anturio1', TX.anturio, 2.2, .49], ['anturio2', TX.anturio, 2.0, .46], ['pachira_hojas', TX.pachira_hojas, 1.9, 1.9]];
    const matsP = tipos.map(tp => c.hoja(tp[1], { tinte: [1.9, 2.0, 1.6], viento: .035, alto: tp[3] })), listas = tipos.map(() => []), pt = [];
    const ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 1) || h > 46 || pend(x, z) > 1.1) return 0; const m = margen(zn, i, 2.9, .4); if (d < m || d > 34) return 0; if (c.mezcla(x, z)[0] > .5) return .05; return d < m + 8 ? 1 : .25; };
    /* cinco plantas distintas bastan (la escala y el giro las varían): menos mallas por celda */
    reparte(860, ok, 400000).forEach(o => { const k = [0, 0, 2, 2, 4, 5, 6][Math.floor(o[4] * 6.999)]; listas[k].push(o); if (k === 6) pt.push(o); });
    tipos.forEach((tp, k) => c.siembra(listas[k], PZ[tp[0]], matsP[k], o => ({ e: tp[2] * (.7 + ((o[4] * 13) % 1) * .9), dy: -.04 }), o => { const v = .75 + ((o[4] * 31) % 1) * .4; return [v, v, v * .95]; }, 0, 42, 56, 0, 16));   /* v50.9 · plantas solo hasta 42 m (las últimas encogen) */
    c.siembra(pt, PZ.pachira_tronco, c.hoja(TX.pachira_tronco, { tinte: [1.6, 1.5, 1.3], viento: 0, alto: 9 }), o => ({ e: 1.9 * (.7 + ((o[4] * 13) % 1) * .9), dy: -.04 }), null, 0, 42, 56, 0, 16); }

  /* rocas: en las orillas, en los rápidos (asomando del agua) y al pie de la cascada */
  { const L = [[], [], [], []], ok = (x, z, h, d, zn, i) => { if (!libre(x, z, 2)) return 0; const m = margen(zn, i, 3.4, .2); if (d < m || d > 34) return 0; /* ni al borde de un talud: debajo no quedaría suelo */ if (Math.min(c.suelo(x + 3.6, z), c.suelo(x - 3.6, z), c.suelo(x, z + 3.6), c.suelo(x, z - 3.6), c.suelo(x + 2.6, z + 2.6), c.suelo(x - 2.6, z + 2.6), c.suelo(x + 2.6, z - 2.6), c.suelo(x - 2.6, z - 2.6)) < h - .7) return 0;   /* v50.8 · radio mayor y menos desnivel: sin rocas colgando del borde de un acantilado */ return zn === 2 || zn === 3 ? .9 : d < m + 5 ? .5 : .08; };
    reparte(260, ok, 90000).forEach((o, i) => L[i % 4].push(o));
    /* piedras que asoman en los rápidos: fuera del paso de la barca */
    for (let k = 18.2; k < 21.1; k += .16) { [-1, 1].forEach(sd => { if (rnd() < .3) return; const p = en(k, sd * rr(3.6, 8.5)), hs = c.suelo(p.x, p.z); let y = ALTO - .35 - rnd() * .3; const li = Math.floor(rnd() * 4), an = rnd() * TAU, tm = rnd() * .6; if (hs < y - 2.8) return; /* si el suelo cae lejos (ladera o borde), no hay roca en el aire */ if (hs > y) y = hs - .15; L[li].push([p.x, y, p.z, an, tm]); }); }
    for (let k = 24.1; k < 25.4; k += .12) { [-1, 1].forEach(sd => { const p = en(k, sd * rr(9, 26)); L[Math.floor(rnd() * 4)].push([p.x, -.02 + rnd() * .14, p.z, rnd() * TAU, .35 + rnd() * .65]);   /* v50.8 · asoman con volumen (antes casi sumergidas = discos negros planos) */ }); }
    /* de cerca el modelo; de lejos, un canto ligero del mismo tamaño en su sitio */
    const gL = new T.IcosahedronGeometry(1, 1), pL = gL.attributes.position; for (let i = 0; i < pL.count; i++) { const x = pL.getX(i), y = pL.getY(i), z = pL.getZ(i), k = .86 + .3 * c.vn(x * 1.7 + 5, z * 1.7 + y * 1.3, 77); pL.setXYZ(i, x * k, Math.max(-.25, y * k * .8), z * k); } { const uvL = gL.attributes.uv, uvR = PZ.roca1.attributes.uv; for (let t = 0; t < pL.count / 3; t++) { const q = Math.floor(((t * 7919) % 1000) / 1000 * uvR.count); for (let k = 0; k < 3; k++) uvL.setXY(t * 3 + k, uvR.getX(q), uvR.getY(q)); } }   /* v50.9 · el mapa de roca es un atlas con huecos negros: cada cara toma el color de un punto válido del modelo (antes los cantos de lejos salían negros) */ gL.computeVertexNormals(); suaviza(gL); geos.push(gL);
    /* en ladera la roca se entierra más (la cara de abajo no queda en el aire) */ const fR = o => { const e = .7 + o[4] * 1.7, pe = pend(o[0], o[2]); return { e, ey: .6 + ((o[4] * 5) % 1) * .9, dy: -.15 - (pe > .3 ? .3 * e * Math.min(pe, 1.3) : 0), rx: (o[4] - .5) * .5 }; };
    const RR0 = [1, 2, 3, 4].map(k => { PZ['roca' + k].computeBoundingSphere(); return PZ['roca' + k].boundingSphere.radius * .8; });
    L.forEach((ls, k) => { c.siembra(ls, PZ['roca' + (k + 1)], mRoca, fR, null, 0, 26, 56); }); const fL = k => o => { const q = fR(o), r0 = RR0[k]; return { e: q.e * r0, ey: q.ey * r0, dy: q.dy + q.ey * r0 * .25, rx: q.rx }; };
    /* los cantos de lejos, los cuatro tipos en las mismas mallas */
    L.forEach((ls, k) => ls.forEach(o => { o[5] = k; })); /* v51.3 · los cantos de lejos de las lomas altas (y > 10) que quedan fuera del cauce de la meseta (zona 2, a más de 12 m del eje) se veían desde la bahía como óvalos marrones apilados «flotando» entre las copas del peñón: ahí solo el modelo (hasta 26 m) */ const LL = (ls, k) => ls.filter(o => { if (o[1] < 10) return true; const f = c.campo.de(o[0], o[2]); return R.zona[f.i] === 2 && f.d < 12; });
    c.siembra([0, 1, 2, 3].flatMap(k => LL(L[k], k)), gL, mRoca, o => fL(o[5])(o), null, 0, 150, 56, 26, 40); }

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
    bam.caja(3.2, 2.5, 4.2, 6.9, YT + 1.25, 9, 0, 0, 0, 1.2); paj.caja(4, .24, 5, 6.9, YT + 2.75, 9, 0, 0, -.25, .9); mad.caja(3.4, .16, .5, 5.2, YT + 1.1, 9, 0, 0, 0, 1.2); mad.caja(.06, 1.14, 1.74, 5.285, YT + 1.7, 9, 0, 0, 0, 1.0);   /* v50.8 · la pizarra de la caseta ya no es un bloque negro: marco de madera y lienzo con tiza (abajo, junto al rótulo) */
    /* salvavidas, remos y red */
    /* v50.9 · antes colgaban en el aire entre dos postes: ahora cada uno cuelga de un gancho de hierro (placa en el poste y garfio por dentro del aro) en la cara interior del poste (postes en z = −14, −8,4, −2,8, 2,8, 8,4, 14) */
    [[-1, YT + 2.2, -8.4, 0xc23a22], [-1, YT + 2.2, 2.8, 0xe8e0c8], [1, YT + 2.2, -8.4, 0xc23a22]].forEach(q => { const sd = q[0], xf = sd * (5.1 - .23), xr = xf - sd * .13, yc = q[1], g = new T.TorusGeometry(.34, .1, 8, 18); colo.geo(g, xr, yc, q[2], 0, Math.PI / 2, 0, lin(q[3]));
      hie.caja(.05, .2, .2, xf - sd * .01, yc + .2, q[2], 0, 0, 0, 1); hie.cil(.026, .026, .34, xf - sd * .17, yc + .2, q[2], 0, 0, Math.PI / 2, 1, 7); hie.cil(.026, .026, .12, xf - sd * .33, yc + .26, q[2], 0, 0, 0, 1, 7); });
    [[-4.9, -2.2, .12], [-4.9, -1.8, -.1], [4.9, 6, .1]].forEach(q => { mad.cil(.035, .035, 2.6, q[0], YT + 1.3, q[1], q[2], 0, .06, 1.2, 6); mad.caja(.03, .7, .2, q[0], YT + 2.7, q[1] + q[2] * .7, q[2], 0, .06, 1.2); });
    G.add(mad.malla(mMad), osc.malla(mMadO), bam.malla(mBam), paj.malla(mPaj), hie.malla(mHie), colo.malla(mCol));
    c.sombra(0, 7, 13, .75); c.sombra(0, -4, 11, .7); c.sombra(0, 18, 11, .7);
    /* cajas y barriles de la expedición */
    const cajas = [], barr = []; [[-3.6, -11, .3, 1.5], [-4.2, -9.6, 1.2, 1.3], [-3.6, -11, .8, 1.2, 1], [3.9, 14, .2, 1.5], [4.4, 12.4, 2.2, 1.4], [3.3, 10.6, .9, 1.2], [3.9, 14, 1.4, 1.1, 1], [-4.3, 9.8, .5, 1.4], [-3.4, 8.4, 2.6, 1.3]].forEach(q => cajas.push([q[0], YT + (q[4] ? .34 * q[3] + .12 : .02), 7 + q[1], q[2], q[3]]));
    [[-3.9, 13.6, 1.0], [-4.5, 12.4, 1.1], [-3.4, 12.2, .95], [4.3, -8.2, 1.05], [3.5, -9.4, 1.0], [4.4, -10.4, 1.1], [-4.4, -4.4, 1.0]].forEach(q => barr.push([q[0], YT, 7 + q[1], rnd() * TAU, q[2]]));
    c.siembra(cajas, PZ.caja, mCaja, o => ({ e: o[4] * 1.5 })); c.siembra(barr, PZ.barril1, mBarril, o => ({ e: o[4] * 1.1 }));
    /* faroles colgados de los tirantes, encendidos */
    const far = []; for (let k = 0; k < 6; k++) [-1, 1].forEach(sd => far.push([sd * 2.6, 4.25, 7 - LH + 1 + k * 5.6, rnd() * TAU, 1]));
    c.siembra(far, PZ.farol, mFarol, () => ({ e: 2.6 })); c.siembra(far, PZ.farol_cristal, mLuz, () => ({ e: 2.6 }));
    { const cu = acum(); far.forEach(f => cu.caja(.03, .5, .03, f[0], f[1] + .98, f[2] - 7)); G.add(cu.malla(mHie)); }
    /* el rótulo, en los dos hastiales, y el mapa del tesoro */
    const fondoRot = (x, w, h) => { x.fillStyle = '#6a4424'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = 'rgba(' + (40 + i % 40) + ',' + (22 + i % 20) + ',10,.35)'; x.lineWidth = 1 + (i % 3); x.beginPath(); const y = (i * 37) % h; x.moveTo(0, y); x.bezierCurveTo(300, y + (i % 9) - 4, 700, y - (i % 7) + 3, w, y + (i % 5) - 2); x.stroke(); }
      x.strokeStyle = '#2a1608'; x.lineWidth = 14; x.strokeRect(12, 12, w - 24, h - 24);
      /* olas a los lados */ x.strokeStyle = '#f0e6c8'; x.lineWidth = 7; [60, w - 60].forEach(cx => { for (let j = 0; j < 3; j++) { x.beginPath(); for (let i = -30; i <= 30; i += 3) { const y = 70 + j * 55 + Math.sin(i * .21) * 9; if (i === -30) x.moveTo(cx + i * .0, y); x.lineTo(cx + i * .0 + i * .7, y); } } }); };
    const rot = c.lienzo(T, 1024, 256, (x, w, h) => { fondoRot(x, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 128px Russo, Impact, sans-serif'; x.fillStyle = '#1e0f05'; x.fillText('WILD WATERS', w / 2 + 5, h / 2 + 9); x.fillStyle = '#39d0c0'; x.fillText('WILD WATERS', w / 2, h / 2 + 2); }, c.tira);
    rot.encoding = T.LinearEncoding; if (window.ORMUNDOS && ORMUNDOS.rotuloLogo) ORMUNDOS.rotuloLogo(rot, 'wildwaters', fondoRot, [.14, .05, .86, .95]);   /* v45.5 · el logo de WILD WATERS en el rótulo */
    { const piz = c.lienzo(T, 512, 320, (x, w, h) => { x.fillStyle = '#25312a'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 330); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(210,225,215,' + (.03 + (i % 5) * .012) + ')'; x.lineWidth = 6 + i % 9; x.beginPath(); x.moveTo((i * 97) % w, (i * 53) % h); x.lineTo((i * 97) % w + 140 + (i % 7) * 30, (i * 53) % h + (i % 3) * 8 - 8); x.stroke(); }
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4efe0'; x.font = '900 40px Russo, Impact, sans-serif'; x.fillText("TODAY'S EXPEDITION", w / 2, 46);
        x.font = '700 29px sans-serif'; x.fillStyle = '#d9e8dd'; ['~ Jungle river', '~ Great waterfall', '~ Pirate bay', '~ Treasure cave'].forEach((t, i) => { x.textAlign = 'left'; x.fillText(t, 70, 112 + i * 42); });
        x.strokeStyle = '#7fe0d4'; x.lineWidth = 5; for (let j = 0; j < 2; j++) { x.beginPath(); for (let i = 0; i <= 120; i += 4) { const px = 350 + i, py = 150 + j * 34 + Math.sin(i * .12) * 8; if (!i) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); }
        x.fillStyle = '#ffd54a'; x.textAlign = 'center'; x.font = '900 25px sans-serif'; x.fillText('HOLD ON TIGHT!', w / 2, 290); x.strokeStyle = '#f4efe0'; x.lineWidth = 4; x.strokeRect(10, 10, w - 20, h - 20); }, c.tira);
      piz.encoding = T.LinearEncoding; const mPiz = c.objeto({ tex: piz, tinte: [1.5, 1.5, 1.5], lados: 1 }), gP = new T.PlaneGeometry(1.6, 1.0); geos.push(gP); const mp = new T.Mesh(gP, mPiz); mp.position.set(5.25, YT + 1.7, 9); mp.rotation.y = -Math.PI / 2; G.add(mp); }
    const mRot = c.objeto({ tex: rot, tinte: [1.5, 1.5, 1.5], lados: 1, brillo: .2 });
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
  const PECES = [], pezI = new T.InstancedMesh(gPez, mCol2, 4); pezI.frustumCulled = false; pezI.count = 0; W.add(pezI); pezI.count0 = 0;
  /* un salto: en momentos contados y nunca más de dos peces a la vez. El primero cruza en arco por encima de la proa; el segundo salta más lejos, por un lado y a lo largo del río,
     con otro arco y otro tamaño. Cada uno mira hacia donde va: el rumbo sale de su propia trayectoria. nivel = altura del agua */
  const banco = (k, lado, nivel, esc) => { const t0 = tK(k); nivel = nivel || 0; esc = esc || 1;
    PECES.push({ t0, dur: 1.25 + rnd() * .15, l0: lado * 4.6, l1: -lado * 4.6, del: 5.5 + rnd(), av: 2, sube: 1.75 + rnd() * .3, nivel, esc: esc * 1.15, ch: 0 }, { t0: t0 + .45, dur: 1.0 + rnd() * .1, l0: -lado * 8, l1: -lado * 4.4, del: 12 + rnd() * 2, av: 5.5, sube: 1.2 + rnd() * .4, nivel, esc: esc * .85, ch: 0 }); };
  banco(3.7, 1); banco(6.1, -1); banco(8.1, 1); banco(18.8, 1, ALTO, 1.2); banco(19.6, -1, ALTO, 1.2); banco(20.45, 1, ALTO, 1.2);   /* v51.2 · antes en k 21,3: ya pasado el borde, saltaban en el aire sobre el arcoíris, sin agua debajo */ banco(25.3, 1); banco(29.4, -1);
  REI.push(() => PECES.forEach(p => { p.ch = 0; delete p.ok; }));
  /* por dónde va un saltador (pez o delfín) en u = 0..1 */
  const salto = (p, u, est, ds, out) => { R.en(est.s + ds + p.del + u * p.av, mz(p.l0, p.l1, u), 0, out); out.y = p.nivel - .12 * p.esc + p.sube * 4 * u * (1 - u); return out; };
  /* v50.8 · un saltador solo vuela si TODO su arco queda sobre agua con fondo (el relieve real bajo cada punto): si no cabe, se estrecha el arco; si ni así, no salta */
  const enCauce = (x, z) => { const f = c.campo.de(x, z); return R.zona[f.i] === 2 && f.d <= R.ancho[f.i] * .9; };
  const sobreAgua = (p, est) => { const l0 = p.l0, l1 = p.l1, M5 = [[0, 0], [1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8]]; for (const f of [.75, .55, .38, .24]) { p.l0 = l0 * f; p.l1 = l1 * f; let ok = true; for (let u = 0; u <= 1.001 && ok; u += .0625) { salto(p, u, est, est.v * u * p.dur, v1);   /* v50.9 · el arco avanza con la barca: se comprueba donde estará cada punto, no donde está ahora */ for (let q = 0; q < 5 && ok; q++) if (c.suelo(v1.x + M5[q][0], v1.z + M5[q][1]) > p.nivel - (q ? .25 : .4)) ok = false;
      /* v51.3 · en el río de la meseta (nivel alto) el suelo cae más allá del borde de la cascada y «parecía» fondo de agua: hay que estar de verdad dentro del cauce (zona 2, a menos de su semiancho del eje) */ if (ok && p.nivel > 5 && !enCauce(v1.x, v1.z)) ok = false; } if (ok) return true; } p.l0 = l0; p.l1 = l1; return false; };
  const saltan = (I, L, fz) => (est, dt, t) => { let n = 0; for (let i = 0; i < L.length; i++) { const p = L[i], u = (t - p.t0) / p.dur; if (u >= 0 && u <= 1 && p.ok === undefined) p.ok = sobreAgua(p, est); if (p.ok === false) continue; if (u < 0 || u > 1) { if (u > 1 && p.ch === 1 && dt > 0 && u < 2) { p.ch = 2; salto(p, 1, est, 0, v1).setY(p.nivel + .05); c.salpica(v1, fz, fz > 1 ? 10 : 6); } continue; }
      salto(p, u, est, 0, v1); salto(p, u + .03, est, est.v * .03 * p.dur, v2).sub(v1).normalize(); if (window.ORWILD_SALTOS) window.ORWILD_SALTOS.push([p.nivel, v1.x, v1.y, v1.z, t, p.nivel > 5 ? enCauce(v1.x, v1.z) : null]);   /* prueba: dónde vuela cada saltador */ if (!p.ch && dt > 0) { p.ch = 1; v3.copy(v1).setY(p.nivel + .05); c.salpica(v3, fz, fz > 1 ? 10 : 6); chof(fz * .6, Math.sign(p.l0) * .6); }
      o3.position.copy(v1); o3.rotation.set(Math.asin(cl(v2.y, -1, 1)), Math.atan2(-v2.x, -v2.z), (fz > 1 || p.m) ? 0 : Math.sin(t * 30 + i) * .25, 'YXZ'); o3.scale.setScalar(p.esc); o3.updateMatrix();
      /* con modelo horneado (p.m = lista de fotogramas instanciados), cada saltador toma el fotograma de su aleteo */
      const J = p.m || (Array.isArray(I) ? I[0] : I), Ik = Array.isArray(J) ? J[Math.floor(u * J.length * (p.bat || 2.5) + i) % J.length] : J; if (Ik.count0 < Ik.instanceMatrix.count) Ik.setMatrixAt(Ik.count0++, o3.matrix); }
    (Array.isArray(I) ? I : [I]).forEach(Ik => { Ik.count = Ik.count0; Ik.visible = Ik.count0 > 0; Ik.count0 = 0; Ik.instanceMatrix.needsUpdate = true; }); };
  /* fotogramas horneados de un modelo libre: PZ[nom + '0'…] → una malla instanciada por fotograma (null si el modelo no ha llegado) */
  const flip = (nom, max, mat) => { const L = []; for (let k = 0; PZ[nom + k]; k++) { const Ik = new T.InstancedMesh(PZ[nom + k], mat || mCol2, max); Ik.frustumCulled = false; Ik.count = 0; Ik.count0 = 0; Ik.visible = false; W.add(Ik); L.push(Ik); } return L.length ? L : null; };
  /* un modelo libre suelto con su animación horneada: un Mesh por fotograma dentro de un Group y se enseña el que toca (fps). null si no ha llegado */
  const MUN = [], muneco = (nom, mat, fps) => { if (!PZ[nom + '0']) return null; const G = new T.Group(), L = []; for (let k = 0; PZ[nom + k]; k++) { const m = new T.Mesh(PZ[nom + k], mat || mCol2); m.frustumCulled = false; m.visible = !k; G.add(m); L.push(m); } MUN.push({ L, fps: fps || 8, f: rnd() * 9, k: 0 }); return G; };
  ANI.push((est, dt, t, tr) => { for (let i = 0; i < MUN.length; i++) { const o = MUN[i], k = Math.floor((tr + o.f) * o.fps) % o.L.length; if (k !== o.k) { o.L[o.k].visible = false; o.L[k].visible = true; o.k = k; } } });
  /* v50.7 · FAUNA LIBRE (modelos de Poly Pizza, CC0 y CC-BY: autores en packs/onride/wildwaters/CREDITOS.md). Todo viene horneado en fauna.glb: «<nombre>_N» = fotograma N, «<nombre>L_N» = versión ligera.
     Cada colocación en tierra se apunta en window.ORWILD_FAUNA (con las cuatro patas) para la comprobación automática de suelo: fuentes/onride-wildwaters/suelo_fauna.js */
  const DBG = window.ORWILD_FAUNA = [], apunta = (n, x, y, z, r, pies) => { DBG.push({ n, x, y, z, r: r || .5, pies: pies || null }); };
  /* con los peces tropicales libres (Quaternius, CC0) cada salto lleva una especie, con su coleteo horneado */
  const FPS = ['pezA_', 'pezB_', 'pezC_', 'pezD_'].map(n => flip(n, 2)).filter(Boolean); if (FPS.length) PECES.forEach((p, j) => { p.m = FPS[j % FPS.length]; p.bat = 3; p.esc *= .75; });
  ANI.push(saltan([pezI].concat(...FPS), PECES, .5));

  /* --- mariposas: alas dibujadas (borde oscuro, color y lunares), dos medias alas que baten por la bisagra del cuerpo. Unas revolotean en las orillas
     y otras acompañan a la barca por los lados y la dejan atrás; ninguna pasa sobre el eje del recorrido --- */
  { const g = new T.BufferGeometry(), P = [], U = []; [1, -1].forEach(sd => { [[0, -.17, 0, 0], [.23, -.17, 1, 0], [.23, .15, 1, 1], [0, -.17, 0, 0], [.23, .15, 1, 1], [0, .15, 0, 1]].forEach(q => { P.push(q[0] * sd, 0, q[1]); U.push(q[2], q[3]); }); });
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(36).map((v, k) => k % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geos.push(g);
    /* el ala: rojo = zona de color, verde = lunares claros, alfa = silueta (ala de delante y de atrás) */
    const tAla = c.lienzo(T, 64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); const ala = k => { x.beginPath(); x.moveTo(2, 26); x.bezierCurveTo(14, -4 + k, 60 - k, -6 + k, 62 - k, 14 + k); x.bezierCurveTo(63 - k, 26, 36, 32, 6, 33); x.closePath(); x.fill(); x.beginPath(); x.moveTo(3, 33); x.bezierCurveTo(30, 30 + k, 52 - k, 40, 46 - k, 54 - k); x.bezierCurveTo(38, 66 - k * 2, 10, 60 - k, 3, 40); x.closePath(); x.fill(); };
      x.fillStyle = '#000'; ala(0); x.fillStyle = '#f00'; ala(4.5); x.strokeStyle = '#000'; x.lineWidth = 1.4; [[4, 28, 56, 8], [4, 29, 58, 18], [4, 30, 48, 27], [4, 35, 40, 44], [4, 36, 30, 54]].forEach(q => { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); });
      x.fillStyle = '#ff0'; [[50, 9, 3.2], [43, 19, 2.4], [55, 17, 2], [36, 47, 2.8], [27, 52, 1.8]].forEach(q => { x.beginPath(); x.arc(q[0], q[1], q[2], 0, TAU); x.fill(); }); x.fillStyle = '#000'; x.fillRect(0, 12, 3.5, 44); }, c.tira);
    const NO = 30, NB = 8, NM = NO + NB, mM = c.mat(c.G_V + 'attribute float fase;varying vec3 vC;varying vec4 vF;varying vec2 vUv;varying float vLz;void main(){vec3 p=position;float a=sin(uT*15.+fase*40.)*1.0+.25;float sx=sign(p.x);p.y=abs(p.x)*sin(a);p.x*=cos(a);vec3 n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(-sx*sin(a),cos(a),0.));vLz=.95+1.7*abs(dot(n,uSol));vUv=uv;vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.);vec3 P=(uInv*wp).xyz;vC=instanceColor;vF=niebla(P,(uInv*vec4(cameraPosition,1.)).xyz);gl_Position=projectionMatrix*viewMatrix*wp;}',
      'uniform sampler2D tAla;varying vec3 vC;varying vec4 vF;varying vec2 vUv;varying float vLz;' + c.G_F + 'void main(){vec4 k=texture2D(tAla,vUv);if(k.a<.5)discard;vec3 col=mix(vec3(.02,.018,.015),vC,k.r);col=mix(col,vec3(.95,.93,.85),k.g*k.r*.85);col*=vLz;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}', { tAla: { value: tAla } }, { side: T.DoubleSide });
    const I = new T.InstancedMesh(g, mM, NM); I.frustumCulled = false; g.setAttribute('fase', new T.InstancedBufferAttribute(new Float32Array(NM).map(() => rnd()), 1)); W.add(I);
    const COL = [0xff8a1e, 0x2f8fff, 0xffe14d, 0xff4d8a, 0xf4f1e6, 0x38e0c0].map(lin), M = [], nubes = [[4.3, -5], [5.4, 5.5], [6.5, -6], [8.6, 6], [10.4, 5], [12.2, -5], [15.4, 6], [18.7, -5.5], [19.7, 6], [20.9, -5.6], [22.2, 5.6], [26.4, -30], [36.1, 5], [37.0, -5], [37.6, 5.5]], col = new T.Color();
    for (let i = 0; i < NM; i++) { const cc = COL[i % COL.length]; I.setColorAt(i, col.setRGB(cc[0], cc[1], cc[2]));
      if (i < NO) { const nb = nubes[i % nubes.length], p = en(nb[0] + rr(-.25, .25), nb[1] + rr(-2.5, 2.5)); p.y = Math.max(c.suelo(p.x, p.z), R.zona[R.iDe(sK(nb[0]))] === 2 ? ALTO : 0) + rr(.8, 2.6); M.push({ p: p.clone(), f: rnd() * 9, r: rr(.5, 1.6), e: rr(.9, 1.4) }); }
      else M.push({ lado: i % 2 ? 1 : -1, l: rr(1.7, 3.3), h: rr(.05, 1.0), f: rnd() * 11, e: rr(.85, 1.2), a: 0 }); }
    /* tramos de río de selva en los que acompañan a la barca */ const kA = sK(3.7), kB = sK(9.3), kC = sK(35.6), kD = sK(37.5);
    ANI.push((est, dt, t, tr) => { const s = est.s, cerca = c.ss(kA, kA + 12, s) * c.ss(kB, kB - 12, s) + c.ss(kC, kC + 8, s) * c.ss(kD, kD - 8, s);
      for (let i = 0; i < NM; i++) { const m = M[i]; if (i < NO) { o3.position.set(m.p.x + Math.sin(tr * .7 + m.f) * m.r, m.p.y + Math.sin(tr * 1.9 + m.f * 2) * .35, m.p.z + Math.cos(tr * .55 + m.f * 1.3) * m.r); o3.rotation.set(Math.sin(tr * 2.3 + m.f) * .25, tr * .7 + m.f, 0); o3.scale.setScalar(m.e); }
        else { /* salen por delante, pasan junto a la borda y se quedan atrás */ const u = ((tr * .16 + m.f) % 1 + 1) % 1, z = 9 - u * 13, lat = m.lado * (m.l + Math.sin(tr * 1.3 + m.f * 3) * .35), y = m.h + Math.sin(tr * 2.1 + m.f * 5) * .22, ap = cerca * c.ss(0, .12, u) * c.ss(1, .88, u);
          o3.position.copy(est.pos).addScaledVector(est.fw, z).addScaledVector(est.sd, lat); o3.position.y += y; o3.rotation.set(Math.sin(tr * 2.6 + m.f) * .3, Math.atan2(-est.fw.x, -est.fw.z) + Math.sin(tr * .9 + m.f) * .9, 0); o3.scale.setScalar(m.e * ap + 1e-4); }
        o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); } I.instanceMatrix.needsUpdate = true; }); }

  /* --- piezas de modelado suave para la fauna: tubos por anillos, plumas y fusión con color por vértice --- */
  const suave = (A, m) => { const o = [], n = A.length, cr = (a, b, c2, d, t) => .5 * ((2 * b) + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (-a + 3 * b - 3 * c2 + d) * t * t * t); for (let i = 0; i < n - 1; i++) { const a = A[Math.max(0, i - 1)], b = A[i], c2 = A[i + 1], d = A[Math.min(n - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m; o.push(b.map((v, k) => cr(a[k] === undefined ? a[3] : a[k], v, c2[k] === undefined ? c2[3] : c2[k], d[k] === undefined ? d[3] : d[k], t))); } } o.push(A[n - 1].slice()); return o; };
  /* tubo(A): A = [x, y, z, r1, r2] por anillo. Con el eje hacia +Y, r1 va en X y r2 en Z; con el eje hacia ±Z, r1 va en X y r2 en Y */
  const tubo = (A, nr) => { nr = nr || 10; const P = [], I = [], n = A.length, t = V3(0, 0, 0), u = V3(0, 0, 0), w = V3(0, 0, 1), ref = V3(0, 0, 1);
    for (let j = 0; j < n; j++) { const a = A[Math.max(0, j - 1)], b = A[Math.min(n - 1, j + 1)]; t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); if (j === 0) { ref.set(0, 0, 1); if (Math.abs(t.z) > .8) ref.set(0, t.z > 0 ? 1 : -1, 0); } else ref.copy(w);
      u.crossVectors(t, ref).normalize(); w.crossVectors(u, t).normalize(); const q = A[j], r1 = q[3], r2 = q[4] === undefined ? q[3] : q[4];
      for (let k = 0; k < nr; k++) { const an = k / nr * TAU, cx = Math.cos(an) * r1, cz = Math.sin(an) * r2; P.push(q[0] + u.x * cx + w.x * cz, q[1] + u.y * cx + w.y * cz, q[2] + u.z * cx + w.z * cz); }
      if (j) { const a0 = (j - 1) * nr, b0 = j * nr; for (let k = 0; k < nr; k++) { const k2 = (k + 1) % nr; I.push(a0 + k, b0 + k, a0 + k2, a0 + k2, b0 + k, b0 + k2); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /* un hueso con sus puntas redondeadas, de a a b */
  const hueso = (a, b, r0, r1, nr) => { const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), p = (o, k, r) => [o[0] + d.x * k, o[1] + d.y * k, o[2] + d.z * k, r], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    return tubo([p(a, -r0, .004), p(a, -r0 * .86, r0 * .5), p(a, -r0 * .5, r0 * .87), p(a, 0, r0), p(m, 0, (r0 + r1) * .52), p(b, 0, r1), p(b, r1 * .5, r1 * .87), p(b, r1 * .86, r1 * .5), p(b, r1, .004)], nr || 8); };
  const bola = (r, sx, sy, sz, seg) => { const g = new T.SphereGeometry(r, seg || 12, Math.max(6, Math.round((seg || 12) * .7))); g.scale(sx || 1, sy || sx || 1, sz || sx || 1); return g; };
  /* una pluma: nace en el origen y crece hacia +Z, con su comba */
  const pluma = (L, w, cae) => { const P = [], I = [], N = 5; for (let j = 0; j <= N; j++) { const t = j / N, a = w * Math.pow(Math.sin(Math.PI * (.1 + t * .84)), .55) * (j === N ? .25 : 1), z = L * t, y = -(cae || 0) * t * t; P.push(-a, y, z, 0, y + w * .22, z, a, y, z); if (j) { const p = (j - 1) * 3, q = j * 3; I.push(p, q, p + 1, p + 1, q, q + 1, p + 1, q + 1, p + 2, p + 2, q + 1, q + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const mzc = (a, b, t) => [mz(a[0], b[0], t), mz(a[1], b[1], t), mz(a[2], b[2], t)];
  /* une(piezas): piezas = [geometría, color, coloca]. color = [r, g, b] o función (x, y, z, nx, ny, nz) en coordenadas de la pieza; coloca = función sobre un Object3D (o nada) */
  const une = (L) => { const P = [], N = [], C = [], I = []; let base = 0; const v = V3(0, 0, 0), n = V3(0, 0, 0), nm = new T.Matrix3(), ob = new T.Object3D();
    L.forEach(q => { const g = q[0], col = q[1]; ob.position.set(0, 0, 0); ob.rotation.set(0, 0, 0); ob.scale.set(1, 1, 1); if (q[2]) q[2](ob); ob.updateMatrix(); const m = ob.matrix, inv = m.determinant() < 0; nm.getNormalMatrix(m); if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, nn = g.attributes.normal, fn = typeof col === 'function';
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); n.fromBufferAttribute(nn, i); const k = fn ? col(v.x, v.y, v.z, n.x, n.y, n.z) : col; v.applyMatrix4(m); n.applyMatrix3(nm).normalize(); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); C.push(k[0], k[1], k[2]); }
      const ix = g.index ? g.index.array : null, nt = ix ? ix.length : p.count; for (let i = 0; i < nt; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c2 = ix ? ix[i + 2] : i + 2; if (inv) I.push(base + a, base + c2, base + b); else I.push(base + a, base + b, base + c2); } base += p.count; g.dispose(); });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); geos.push(G); return G; };
  const en3 = (x, y, z, rx, ry, rz, e, ey, ez) => o => { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0, 'YXZ'); o.scale.set(e || 1, ey || e || 1, ez || e || 1); };

  /* --- aves: guacamayos (y gaviotas en la bahía). Cuerpo liso, cabeza con pico de gancho y ojos, cola de plumas largas y alas de dos tramos con sus hileras de plumas --- */
  const N_ = lin(0x26221f), HUESO = lin(0xe9dfc6), CARA = lin(0xf2ede4);
  const ROJO = { c: [0xd8261c, 0xf2c21a, 0x1f5fd0], pico: HUESO }, AZUL = { c: [0x1f7fe0, 0x2a9a3a, 0x0e3f9a, 0xf5b81c], pico: N_ }, VERDE = { c: [0x2fae3a, 0xd8261c, 0x1f6fd8], pico: HUESO }, BLANCA = { c: [0xf2f2ee, 0xe4e6e8, 0x6a7078], gav: 1 };
  [ROJO, AZUL, VERDE, BLANCA].forEach(p => { p.l = p.c.map(lin); });
  const gAve = pal => { if (pal.g) return pal.g; const c1 = pal.l[0], c2 = pal.l[1], c3 = pal.l[2], c4 = pal.l[3] || c1, gav = pal.gav, osc = k => [k[0] * .45, k[1] * .45, k[2] * .45], G = {};
    /* cuerpo, cola y patas */
    { const L = [[tubo(suave([[0, .05, -.29, .03, .03], [0, .045, -.24, .062, .066], [0, .03, -.14, .085, .09], [0, 0, -.02, .115, .125], [0, -.012, .1, .12, .128], [0, -.005, .22, .098, .1], [0, .01, .32, .065, .06], [0, .02, .4, .03, .022], [0, .022, .44, .004, .004]], 3), 12), (x, y, z, nx, ny) => mzc(c1, c4, ss(.2, -.3, ny)), null]];
      const nc = 7, largo = gav ? [.2, .24, .27, .28, .27, .24, .2] : [.6, .76, .9, .98, .9, .76, .6]; for (let i = 0; i < nc; i++) { const li = largo[i]; L.push([pluma(li, gav ? .05 : .042, li * .12), (x, y, z) => mzc(gav ? c1 : c1, gav ? c2 : c3, ss(li * .3, li * .95, z)), en3(0, .022 - Math.abs(i - 3) * .004, .36, 0, (i - 3) * (gav ? .17 : .05), 0)]); }
      G.cuerpo = une(L); const Lp = []; [-1, 1].forEach(sx => { Lp.push([hueso([sx * .045, .01, 0], [sx * .045, -.075, -.01], .02, .012, 6), N_, null]); [-.5, 0, .5].forEach(a => Lp.push([hueso([sx * .045, -.078, -.01], [sx * .045 + a * .035, -.086, -.055], .009, .006, 5), N_, null])); Lp.push([hueso([sx * .045, -.078, -.01], [sx * .045, -.086, .025], .009, .006, 5), N_, null]); }); G.patas = une(Lp); }
    /* cabeza (el origen es el cuello) */
    { const L = [[bola(.086, 1, .95, 1.1, 14), gav ? c1 : (x, y, z) => mzc(c1, CARA, ss(.03, .05, Math.abs(x)) * ss(-.045, -.02, y) * ss(.05, .03, y) * ss(.01, -.02, z)), en3(0, .03, -.075)]];
      if (gav) { L.push([tubo([[0, 0, 0, .004, .004], [0, 0, -.01, .024, .022], [0, -.004, -.07, .018, .016], [0, -.016, -.125, .008, .008], [0, -.022, -.135, .002, .002]], 8), lin(0xf2b21a), en3(0, .022, -.15)]); }
      else { const AR = []; for (let j = 0; j <= 8; j++) { const s = j / 8, a = s * 1.85; AR.push([0, .045 - .078 * (1 - Math.cos(a)), -.14 - .074 * Math.sin(a), .04 * Math.pow(1 - s, .7) + .003, .042 * Math.pow(1 - s, .6) + .003]); } AR.unshift([0, .045, -.12, .03, .03]);
        L.push([tubo(AR, 9), (x, y, z) => mzc(pal.pico, N_, pal.pico === N_ ? 0 : ss(-.02, -.07, y)), null]); L.push([tubo([[0, -.012, -.1, .03, .02], [0, -.02, -.135, .03, .02], [0, -.04, -.165, .02, .014], [0, -.052, -.182, .006, .005]], 8), N_, null]); }
      [-1, 1].forEach(sx => { L.push([bola(.0175, 1, 1, 1, 8), gav ? N_ : lin(0xf5e9a8), en3(sx * .066, .045, -.115)]); if (!gav) L.push([bola(.0105, 1, 1, 1, 8), [.01, .01, .01], en3(sx * .074, .045, -.118)]); });
      G.cabeza = une(L); }
    /* alas: tramo interior (brazo, secundarias y cobertoras) y tramo exterior (mano y primarias) */
    { const k = gav ? 1.28 : 1, ala = sx => { const A = [], Bx = [], col = (a, b, L0) => (x, y, z) => mzc(a, b, ss(L0 * .25, L0 * .9, z));
        A.push([tubo([[0, 0, 0, .012, .03], [.02, 0, 0, .026, .055], [.15 * k, 0, -.01, .022, .05], [.3 * k, 0, -.02, .016, .04], [.31 * k, 0, -.02, .004, .01]], 8), c1, null]);
        for (let i = 0; i < 7; i++) { const x = (.03 + .04 * i) * k; A.push([pluma(.27 + .005 * i, .034, .02), col(gav ? c2 : c3, gav ? c2 : osc(c3), .28), en3(x, .002 * i - .004, .025, 0, .08 + .03 * i, 0)]); A.push([pluma(.15, .034, .01), col(c2, gav ? c2 : mzc(c2, c3, .35), .15), en3(x, .012 + .002 * i, 0, 0, .06 + .03 * i, 0)]); if (i < 6) A.push([pluma(.085, .032, .006), c1, en3(x + .01, .022, -.028, 0, .05 + .03 * i, 0)]); }
        Bx.push([tubo([[0, 0, 0, .014, .036], [.12 * k, 0, .012, .013, .03], [.26 * k, 0, .03, .007, .016], [.27 * k, 0, .03, .002, .004]], 8), gav ? c2 : mzc(c1, c3, .5), null]);
        for (let i = 0; i < 9; i++) { const x = (.02 + .03 * i) * k, an = mz(.14, 1.32, i / 8), l = (.33 + .13 * Math.sin(Math.PI * i / 10)) * k; Bx.push([pluma(l, .032, .03), col(gav ? c2 : c3, gav ? c3 : osc(c3), l), en3(x, .001 * i - .004, .03, 0, an, 0)]); if (i < 7) Bx.push([pluma(.14, .032, .01), col(i < 3 ? c2 : mzc(c2, c3, .7), gav ? c2 : c3, .14), en3(x, .012, .012, 0, an * .8, 0)]); }
        const esp = L => sx > 0 ? L : L.map(q => [q[0], q[1], o => { if (q[2]) q[2](o); o.position.x *= -1; o.rotation.y *= -1; o.rotation.z *= -1; }]).map(q => { const g = q[0], p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, -p.getX(i)); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); return q; });
        return [une(esp(A)), une(esp(Bx))]; };
      G.alaD = ala(1); G.alaI = ala(-1); G.kAla = k;
      /* alas plegadas, para cuando está posado */
      const L = []; [-1, 1].forEach(sx => { L.push([bola(.1, .36, .8, 2.0, 12), (x, y, z) => mzc(mzc(c1, c2, ss(-.04, .03, z)), c3, ss(.06, .14, z)), en3(sx * .1, .03, .07, -.12, sx * -.07, 0)]); for (let i = 0; i < 4; i++) L.push([pluma(.3 + .04 * i, .034, .02), (x, y, z) => mzc(c3, osc(c3), ss(.1, .3, z)), en3(sx * (.105 - .012 * i), .02 - .012 * i, .16, -.14 - .03 * i, sx * -.1, sx * 1.35)]); });
      G.pleg = une(L); }
    pal.g = G; return G; };
  const AVES = [];
  /* envolvente de fx-loro-habla.m4a (5,2 s): un dígito 0-9 cada 50 ms, para que cabecee al ritmo de la voz */
  const LORO = '16210000000011111249521000001674366965100000386311000028652100000034210134210000001664665100487200010000';
  const ave = (pal, esc) => { const g = gAve(pal), G = new T.Group(), B = new T.Group(), H = new T.Group(), k = g.kAla, ms = (ge, p) => { const m = new T.Mesh(ge, mCol2); m.frustumCulled = false; p.add(m); return m; };
    ms(g.cuerpo, B); H.position.set(0, .045, -.22); ms(g.cabeza, H); B.add(H); const pleg = ms(g.pleg, B); pleg.visible = false; const Pt = new T.Group(); Pt.position.set(0, -.09, .11); Pt.rotation.x = 1.25; ms(g.patas, Pt); B.add(Pt);
    const aD = new T.Group(), aI = new T.Group(), eD = new T.Group(), eI = new T.Group(); aD.position.set(.07, .078, -.08); aI.position.set(-.07, .078, -.08); eD.position.set(.3 * k, 0, -.02); eI.position.set(-.3 * k, 0, -.02); ms(g.alaD[0], aD); ms(g.alaD[1], eD); ms(g.alaI[0], aI); ms(g.alaI[1], eI); aD.add(eD); aI.add(eI); B.add(aD, aI);
    G.add(B); G.scale.setScalar(esc || 1); G.userData = { B, H, Pt, aD, aI, eD, eI, pleg, f: rnd() * 9 }; W.add(G); return G; };
  const bate = (G, tr, v) => { const u = G.userData, ph = tr * (v || 9) + u.f, a = Math.sin(ph) * .72 + .1, b = Math.sin(ph - 1.0) * .5 - .12; u.aD.rotation.z = a; u.aI.rotation.z = -a; u.eD.rotation.z = b; u.eI.rotation.z = -b; u.B.position.y = -Math.sin(ph) * .035; u.H.rotation.x = Math.sin(ph) * .05; };
  /* bandada que llega desde un lado y acompaña a la barca sin pasar sobre el recorrido: t0, duración, k (dónde), cuántos, altura sobre los ojos */
  const cruce = (k, n, lado, alto, pal, dur) => { const t0 = tK(k) - 1.5; for (let i = 0; i < n; i++) { const g = ave(pal[i % pal.length], 1.5); g.visible = false; AVES.push({ g, tipo: 'cruce', t0: t0 + i * .35, dur: dur || 5, lado, alto: alto + rr(-.8, .8), del: 14 + i * 2.2, d2: rr(-3, 3) }); } };
  cruce(1.7, 2, -1, 3.6, [AZUL, VERDE]); cruce(2.6, 3, 1, 4.2, [ROJO, VERDE, AZUL]); cruce(4.6, 4, 1, 4.6, [ROJO, AZUL]); cruce(7.6, 5, -1, 5.2, [AZUL, VERDE, ROJO]); cruce(12.4, 4, 1, 5, [ROJO, VERDE]); cruce(15.2, 6, -1, 4.2, [ROJO, AZUL, VERDE]); cruce(16.6, 5, 1, 4.4, [AZUL, ROJO]); cruce(18.9, 5, 1, 4.6, [ROJO, AZUL, VERDE]); cruce(20.3, 4, -1, 5, [BLANCA, AZUL]); cruce(21.7, 5, 1, 5.4, [ROJO, VERDE]); /* v50.8 · vida en el tramo 108-120 s */ cruce(26.2, 5, -1, 6, [BLANCA]); cruce(36.3, 5, 1, 4.6, [ROJO, AZUL, VERDE]);
  ANI.push((est, dt, t, tr) => { AVES.forEach(a => { const g = a.g, u0 = g.userData; if (a.tipo === 'cruce') { const u = (t - a.t0) / a.dur; g.visible = u > 0 && u < 1; if (!g.visible) return; const s = est.s + a.del + u * 18, lat = a.lado * (mz(mz(34, 9, ss(0, .55, u)), 40, ss(.55, 1, u)) + Math.abs(a.d2));   /* v50.6 · entran por un lado, pasan junto a la barca y se alejan hacia el otro lado y hacia arriba (antes el vuelo acababa a 9 m y se borraban a la vista) */
        R.en(s, lat, a.alto + Math.sin(u * Math.PI) * -1.2 + ss(.55, 1, u) * 6 + Math.sin(tr * 2 + u0.f) * .2, v1); g.position.copy(v1); g.rotation.set(0, R.rumbo(s) + a.lado * .55, -a.lado * .15, 'YXZ'); g.scale.setScalar(1.5 * Math.max(.02, ss(0, .1, u) * ss(1, .88, u))); bate(g, tr, 10); }
      else if (a.tipo === 'posado') { if (!g.visible) return; const ag = Math.sin(tr * .9 + a.f), al = ag > .9 && !a.mira;
        let hab = 0; if (a.mira) { /* v50.6 · mira de frente a quien viaja (el pico apunta a la barca) y, si habla, cabecea con la voz */ let d = mira(g.position.x, g.position.z, est) + Math.PI - (a.yaw || 0); d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw = (a.yaw || 0) + d * Math.min(1, (dt || .016) * 2.5); if (a.habla != null) { const e = Math.floor((t - a.habla) / .05); if (e >= 0 && e < LORO.length) hab = LORO.charCodeAt(e) - 48; } }
        g.rotation.y = (a.mira ? a.yaw : a.ry) + (a.mira ? 0 : Math.sin(tr * .6 + a.f) * .5); u0.H.rotation.set(-.9 + Math.sin(tr * 1.7 + a.f) * .12 - hab * .035 * (.6 + .4 * Math.sin(tr * 30)), a.mira ? Math.sin(tr * .8 + a.f * 2) * .12 : Math.sin(tr * .8 + a.f * 2) * .7, Math.sin(tr * 1.1 + a.f) * .2 + (hab ? Math.sin(tr * 22) * .06 * hab / 9 : 0)); u0.pleg.visible = !al; u0.aD.visible = u0.aI.visible = al;
        if (al) { const w = Math.sin(tr * 16 + a.f) * .6 + .35, w2 = Math.sin(tr * 16 + a.f - 1) * .4; u0.aD.rotation.z = w; u0.aI.rotation.z = -w; u0.eD.rotation.z = w2; u0.eI.rotation.z = -w2; } g.position.y = a.y + (al ? Math.abs(Math.sin(tr * 8 + a.f)) * .05 : 0) + (a.mira ? (hab ? hab * .004 : 0) : 0); } }); });
  /* posado: (x, y, z) es donde apoya las patas */
  const posado = (x, y, z, ry, pal, esc) => { const g = ave(pal, esc || 1.3), u = g.userData, e = esc || 1.3; { const a = 1.0, py = -.09 * Math.cos(a) - .11 * Math.sin(a), pz = -.09 * Math.sin(a) + .11 * Math.cos(a); u.B.rotation.x = a; u.Pt.rotation.x = -a; u.B.position.set(0, -(py - .09), -(pz - .01)); } g.position.set(x, y, z); u.pleg.visible = true; u.aD.visible = u.aI.visible = false; AVES.push({ g, tipo: 'posado', ry, y, f: rnd() * 9 }); c.pon(g, x, z, 3); c.alcance(75); return g; };
  /* el loro del embarcadero, en su percha, y otro en el tejado */
  { const a = acum(); a.cil(.04, .05, 1.9, 4.3, .74 + .95, -3); a.caja(.7, .05, .05, 4.3, .74 + 1.9, -3); const m = a.malla(mMadO); c.pon(m, 0, 0, 40); posado(4.3, .74 + 1.925, -3, -1.3, ROJO, 1.25); const aLoro = AVES[AVES.length - 1]; aLoro.mira = 1; aLoro.habla = tK(1.2) - 3.5;   /* habla al pasar (el audio va en musica.json, fx «fx-loro-habla.m4a», en = 9,32 s) */
    posado(-4.9, 6.64, -7.6, 1.2, AZUL, 1.25); AVES[AVES.length - 1].mira = 1; }

  /* =========================================================== ESCENAS =========================================================== */
  const esf = (r, sx, sy, sz, seg) => { const g = new T.SphereGeometry(r, seg || 10, Math.max(5, Math.round((seg || 10) * .7))); g.scale(sx || 1, sy || sx || 1, sz || sx || 1); return g; };
  const pz = (g, col, x, y, z, rx, ry, rz, e, ey, ez) => [g, col, o => { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.set(e || 1, ey || e || 1, ez || e || 1); }];
  const pieza = (lista, mate) => { const g = c.fusion(T, K, lista); geos.push(g); const m = new T.Mesh(g, mate); m.frustumCulled = false; return m; };
  const mMadD = c.objeto({ tex: TX.madera, tri: 1, local: 1, rep: .45, tinte: [1.3, 1.05, .82], vcol: 1, lados: 1 }), mPiedraD = c.objeto({ tex: TX.musgo, tri: 1, local: 1, rep: .22, tinte: [1.25, 1.3, 1.1], vcol: 1, lados: 1 });
  const mColC = c.objeto({ vcol: 1, cueva: 1, lados: 1, brillo: 1.2 }), mMadC = c.objeto({ tex: TX.madera, tri: 1, local: 1, rep: .45, tinte: [1.2, 1.0, .8], vcol: 1, cueva: 1, lados: 1 });
  const mOro = c.objeto({ oro: 1, fac: [.07, 40], vcol: 1, tinte: [1, .72, .28], brillo: 1 }), mOroC = c.objeto({ oro: 1, fac: [.1, 40], vcol: 1, cueva: 1, tinte: [1, .72, .28], brillo: 1 });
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
        c.CHI.emite({ p: v2, w: v1, d: .4 + Math.random() * .35, g: -1.5, r0: .2 * f.tam, r1: .03 * f.tam, c: Math.random() < .5 ? [2.6, .8, .12] : [2.9, 1.7, .3], a: .9 }); } } });
  /* v50.9 · la llama es una llama (antes, un disco blanco plano): lengua de dos capas (naranja y amarilla) que se alarga, ondula y se inclina con el viento; solo las cercanas */
  { const prf = [[0, 0], [.34, .04], [.5, .22], [.46, .45], [.32, .7], [.14, .9], [.02, 1.08]].map(q => new T.Vector2(q[0], q[1])), gLl = new T.LatheGeometry(prf, 9); geos.push(gLl);
    const LL = [c.objeto({ emi: [4.4, 1.3, .2], tinte: [1, .45, .12], lados: 1 }), c.objeto({ emi: [5.6, 4.0, 1.4], tinte: [1, .9, .5], lados: 1 })].map(m => { const I = new T.InstancedMesh(gLl, m, 96); I.frustumCulled = false; I.count = 0; W.add(I); return I; });
    ANI.push((est, dt, t) => { let n = 0; for (let i = 0; i < FUEGOS.length && n < 96; i++) { const f = FUEGOS[i]; if (f.p.distanceToSquared(est.pos) > 3600) continue;
        const fl = 1 + .2 * Math.sin(t * 19 + f.f * 3) + .1 * Math.sin(t * 31 + f.f) + .06 * Math.sin(t * 47 + f.f * 5), an = 1 + .12 * Math.sin(t * 23 + f.f * 2); eu.set(Math.cos(t * 6 + f.f) * .1, f.f, Math.sin(t * 7 + f.f) * .13); q1.setFromEuler(eu);
        v1.copy(f.p); v1.y -= .13 * f.tam / .55; m4.compose(v1, q1, v2.set(f.tam * .55 * an, f.tam * .95 * fl, f.tam * .55 * an)); LL[0].setMatrixAt(n, m4);
        v1.y += .02; m4.compose(v1, q1, v2.set(f.tam * .32 * an, f.tam * .62 * fl, f.tam * .32 * an)); LL[1].setMatrixAt(n, m4); n++; }
      LL.forEach(I => { I.count = n; I.visible = n > 0; I.instanceMatrix.needsUpdate = true; }); }); }
  /* antorcha: un palo con su cazoleta, en coordenadas del acumulador */
  const antorcha = (A, x, y, z, h, ox, oy, oz) => { A.cil(.05, .07, h, x, y + h / 2, z, 0, 0, 0, .55, 6); A.cil(.16, .07, .22, x, y + h + .08, z, 0, 0, 0, .35, 7); fuego((ox || 0) + x, (oy || 0) + y + h + .3, (oz || 0) + z, .55); };

  /* --- monos: capuchinos de pelo liso, con cara, orejas, manos y cola enroscada; articulados (cabeza, hombros y codos). Marrones, piratas (pañuelo, parche, aro y camiseta de rayas) o de oro --- */
  const gMono = (() => { const B = lin(0x4a2f1b), B2 = lin(0x2f1d10), F = lin(0xe6cfa2), PIEL = lin(0xd9a184), PIEL2 = lin(0xeec4a4), MANO = lin(0x33221a), ROJ = lin(0xc8201c), CRE = lin(0xefe6d2), ORO1 = [1, 1, 1], memo = {};
    return (tipo) => { if (memo[tipo]) return memo[tipo]; const oro = tipo === 'o', pir = tipo === 'p', colg = tipo === 'c', t = k => oro ? ORO1 : k, tf = f => oro ? ORO1 : f, G = {}, L = [];
      /* tronco, piernas y cola */
      L.push([tubo(suave([[0, .03, -.02, .06, .05], [0, .1, -.02, .17, .15], [0, .2, -.01, .215, .19], [0, .34, 0, .22, .195], [0, .5, .01, .19, .165], [0, .62, .015, .17, .14], [0, .7, .02, .12, .1], [0, .77, .025, .07, .065]], 3), 14), tf((x, y, z, nx, ny, nz) => pir ? (Math.floor(y / .075) % 2 ? ROJ : CRE) : mzc(B, F, ss(.25, .7, nz) * ss(.16, .3, y) * ss(.74, .6, y))), null]);
      [-1, 1].forEach(sx => { if (colg) { L.push([hueso([sx * .11, .1, .02], [sx * .15, -.12, .1], .085, .062), t(B), null], [hueso([sx * .15, -.12, .1], [sx * .13, -.34, .03], .058, .044), t(B), null], [bola(.05, .8, 1.5, .75, 10), t(MANO), en3(sx * .13, -.42, .045, .3)]); }
        else { L.push([hueso([sx * .13, .13, .04], [sx * .25, .33, .26], .088, .066), t(B), null], [hueso([sx * .25, .33, .26], [sx * .21, .06, .34], .06, .045), t(B), null], [bola(.05, .8, .7, 1.9, 10), t(MANO), en3(sx * .21, .04, .41)]); } });
      L.push([tubo(suave(colg ? [[0, .1, -.14, .045], [0, .0, -.24, .042], [.02, -.2, -.27, .036], [.06, -.38, -.2, .03], [.07, -.43, -.08, .026], [.04, -.36, -.03, .022], [.03, -.3, -.08, .016]] : [[0, .1, -.14, .045], [0, .07, -.3, .042], [.05, .1, -.46, .038], [.11, .26, -.54, .033], [.12, .42, -.48, .028], [.08, .48, -.37, .024], [.05, .43, -.31, .02], [.07, .37, -.35, .014]], 3), 7), t(B2), null]);
      G.cuerpo = une(L);
      /* cabeza (el origen es el cuello) */
      const H = [[bola(.19, 1, .96, .98, 18), tf((x, y, z) => { const cara = ss(.05, .1, z) * ss(.135, .1, Math.abs(x)) * ss(-.15, -.1, y) * ss(.13, .09, y - Math.abs(x) * .3), aro = ss(-.03, .04, z) * ss(.15, .08, y); return mzc(mzc(B2, F, aro), PIEL, cara); }), en3(0, .15, 0)],
        [bola(.095, 1, .78, .8, 12), t(PIEL2), en3(0, .085, .135)], [bola(.022, 1.3, .7, .7, 8), t(B2), en3(0, .105, .215)], [new T.TorusGeometry(.046, .007, 4, 10, Math.PI), t(lin(0x4a2a22)), en3(0, .083, .188, .25, 0, Math.PI)]];
      [-1, 1].forEach(sx => { H.push([bola(.062, .45, 1, 1, 10), t(B), en3(sx * .19, .16, -.01)], [bola(.04, .3, 1, 1, 8), t(PIEL), en3(sx * .202, .16, 0)]);
        if (!(pir && sx < 0)) H.push([bola(.044, 1, 1.08, 1, 12), t(lin(0xf7f3ea)), en3(sx * .07, .19, .148)], [bola(.029, 1, 1, 1, 10), oro ? ORO1 : lin(0x2a1508), en3(sx * .068, .188, .172)], [bola(.0095, 1, 1, 1, 6), oro ? ORO1 : [1.7, 1.7, 1.7], en3(sx * .058, .2, .196)]); });
      if (pir) { H.push([new T.SphereGeometry(.2, 16, 7, 0, TAU, 0, Math.PI * .43), ROJ, en3(0, .16, -.005, -.22)], [bola(.04, 1, 1, 1, 8), ROJ, en3(.16, .2, -.1)], [pluma(.2, .035, .1), ROJ, en3(.17, .2, -.11, .5, .4, 0)], [pluma(.16, .03, .1), ROJ, en3(.17, .2, -.11, .8, -.1, 0)],
          [bola(.046, 1, 1, .4, 10), lin(0x0c0c0c), en3(-.068, .185, .158)], [new T.TorusGeometry(.193, .007, 4, 22), lin(0x0c0c0c), en3(0, .17, 0, Math.PI / 2 - .12, 0, .3)], [new T.TorusGeometry(.03, .008, 5, 10), lin(0xf2c21a), en3(.205, .09, 0, 0, Math.PI / 2, 0)]); }
      G.cabeza = une(H);
      /* brazo (cuelga del hombro) y antebrazo con la mano (cuelga del codo) */
      G.brazo = une([[hueso([0, 0, 0], [0, -.25, 0], .068, .054), t(B), null]]); G.ante = une([[hueso([0, 0, 0], [0, -.24, 0], .052, .042), t(B), null], [bola(.056, .9, 1.2, .7, 10), t(MANO), en3(0, -.295, 0)], [bola(.022, 1, 1.6, 1, 6), t(MANO), en3(.045, -.27, .02, 0, 0, .5)]]);
      memo[tipo] = G; return G; }; })();
  const MONOS = [];
  /* la figura: grupo con cuerpo, cabeza y brazos. pose 0 sentado, 1 colgado de la mano derecha */
  const figura = (tipo, mate) => { const g = gMono(tipo), G = new T.Group(), ms = (ge, p) => { const m = new T.Mesh(ge, mate); m.frustumCulled = false; p.add(m); return m; }, H = new T.Group(), u = { H, f: rnd() * 9, colg: tipo === 'c' };
    ms(g.cuerpo, G); H.position.set(0, .78, .03); ms(g.cabeza, H); G.add(H);
    [-1, 1].forEach(sx => { const Bz = new T.Group(), An = new T.Group(); Bz.position.set(sx * .2, .64, .02); An.position.set(0, -.25, 0); ms(g.brazo, Bz); ms(g.ante, An); Bz.add(An); G.add(Bz); u[sx > 0 ? 'bD' : 'bI'] = Bz; u[sx > 0 ? 'aD' : 'aI'] = An; });
    G.userData = u; posaMono(u, 0, 0, 0); return G; };
  /* e = 0 tranquilo … 1 alborotado (cuando pasas cerca) */
  const posaMono = (u, tr, e, rasca) => { const f = u.f, s1 = Math.sin(tr * 7 + f), s2 = Math.sin(tr * 7 + f + 1.6);
    u.H.rotation.set(-.14 * e + Math.sin(tr * 1.3 + f) * .06, Math.sin(tr * .7 + f * 2) * .3 * (1 - e), Math.sin(tr * 1.1 + f) * .12);
    if (u.colg) { u.bD.rotation.set(0, 0, 2.95); u.aD.rotation.set(0, 0, 0); u.bI.rotation.set(-.3 - e * .9, 0, -.45 - e * 1.6 - s1 * .2 * e); u.aI.rotation.set(-.7 + s2 * .35 * e, 0, 0); return; }
    const rk = rasca ? Math.max(0, Math.sin(tr * .45 + f) - .55) * 2.2 * (1 - e) : 0;
    u.bD.rotation.set(mz(-.62, -.25, e), 0, mz(.26, 2.45 + s1 * .28, e)); u.aD.rotation.set(mz(-1.0, -.45 + s2 * .4, e), 0, 0);
    u.bI.rotation.set(mz(mz(-.62, -2.3, rk), -.25, e), 0, -mz(mz(.26, .5, rk), 2.45 + s2 * .28, e)); u.aI.rotation.set(mz(mz(-1.0, -2.0 + Math.sin(tr * 11) * .22, rk), -.45 + s1 * .4, e), 0, 0); };
  const GM = { get o() { const F = figura('o', mOro), L = []; F.updateMatrixWorld(true); F.traverse(o => { if (o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); L.push([g, (x, y, z) => [1, 1, 1], null]); } }); const g = une(L); Object.defineProperty(GM, 'o', { value: g }); return g; } };
  /* v50.7 · monos de modelos libres (capuchino de Poly by Google en el puente, orangután de cameron_ en las lianas, chimpancé de Poly by Google de pirata; CC-BY 3.0): estáticos,
     con balanceo suave y se alborotan al pasar. Si el modelo no ha llegado, los de código de siempre. */
  const NM = { n: ['capuchino', 1.7, null], c: ['orangutan', .85, [.26, .4, 0]], p: ['chimpance', .85, null] };
  const figuraM = tipo => { const q = NM[tipo], k = q[1], mano = q[2], G = new T.Group(), M = new T.Mesh(PZ[q[0] + '_0'], mCol2); M.frustumCulled = false; M.scale.setScalar(k);
    if (mano) M.position.set(.276 - mano[0] * k, 1.2 - mano[1] * k, .02 - mano[2] * k);   /* la mano queda donde la liana la sujeta */
    if (tipo === 'p') { M.add(pieza([pz(esf(.14, 1, .6, 1.06, 10), 0xc8201c, 0, .97, -.01), pz(esf(.045, 1, 1, 1, 6), 0xc8201c, 0, .94, -.15), pz(esf(.03, 1, 1.6, 1, 6), 0xc8201c, .04, .9, -.18, .3), pz(esf(.03, 1, 1.6, 1, 6), 0xc8201c, -.04, .9, -.18, -.3)], mCol2)); }
    G.add(M); G.userData = { M, f: rnd() * 9, nuevo: 1, colg: tipo === 'c' }; return G; };
  const posaM = (u, tr, e, rasca) => { const f = u.f, M = u.M;
    if (u.colg) { M.rotation.set(-.1 * e, 0, Math.sin(tr * 1.4 + f) * .05 + e * .1 * Math.sin(tr * 6 + f)); return; }
    M.rotation.set(-.22 * e + Math.sin(tr * .9 + f) * .03, Math.sin(tr * .7 + f * 2) * .25 * (1 - e), Math.sin(tr * 1.3 + f) * .04 * (1 + 2 * e)); };
  const figuraN = tipo => PZ.capuchino_0 && PZ.orangutan_0 && PZ.chimpance_0 ? figuraM(tipo) : figura(tipo, mCol2);
  const mono = (tipo, x, y, z, esc, salta, padre) => { let m; if (tipo === 'o') { m = new T.Mesh(GM.o, mOro); m.frustumCulled = false; } else m = figuraN(tipo); m.position.set(x, y, z); m.scale.setScalar(esc || 1); if (padre) padre.add(m); else { c.pon(m, x, z, 6); c.alcance(120); } if (tipo !== 'o') MONOS.push({ m, y, f: rnd() * 9, e: 0, salta: salta === undefined ? .22 : salta, padre: padre || null, rasca: MONOS.length % 2 }); return m; };
  const wp = V3(0, 0, 0);
  ANI.push((est, dt, t, tr) => { for (let i = 0; i < MONOS.length; i++) { const o = MONOS[i], m = o.m; let d2; if (o.padre) { if (!o.padre.visible) continue; m.getWorldPosition(wp); W.worldToLocal(wp); if (!o.fijo) m.rotation.y = mira(wp.x, wp.z, est) - o.padre.rotation.y; d2 = wp.distanceToSquared(est.pos); } else { if (!m.visible) continue; m.rotation.y = mira(m.position.x, m.position.z, est); d2 = m.position.distanceToSquared(est.pos); }
      const ob = d2 < 34 * 34 ? 1 : 0; o.e += (ob - o.e) * Math.min(1, dt * 2.5); (m.userData.nuevo ? posaM : posaMono)(m.userData, tr, o.e, o.rasca); if (o.fijo) continue; const b = Math.max(0, Math.sin(tr * 5.2 + o.f)); m.position.y = o.y + b * b * o.salta * .6 * o.e; m.rotation.z = Math.sin(tr * 2.3 + o.f) * .06 * o.e; } });

  /* ---------------------------------------------- río de la selva ---------------------------------------------- */
  /* nenúfares junto a las orillas */
  { const g = new T.CircleGeometry(.5, 20, .35, TAU - .7); g.rotateX(-Math.PI / 2); geos.push(g); const L = [], F = []; for (let i = 0; i < 90; i++) { const k = rr(3.5, 9.3), i0 = R.iDe(sK(k)), w = R.ancho[i0], lado = rnd() < .5 ? -1 : 1, p = en(k, lado * rr(w * .66, w * .98)); if (c.suelo(p.x, p.z) > -.4) continue; const o = [p.x, .025, p.z, rnd() * TAU, rnd()]; L.push(o); if (rnd() < .3) F.push(o); }
    c.siembra(L, g, c.objeto({ tinte: [.07, .2, .05], lados: 1, brillo: 1.4 }), o => ({ e: .7 + o[4] * 1.1 }), null, 0, 90);
    /* la flor: dos coronas de pétalos apuntados, blancos en la base y rosas en la punta, y el botón amarillo */
    { const pz = [], pet = (n, el, la, an, g0) => { for (let k = 0; k < n; k++) { const a = g0 + k / n * TAU, gp = new T.BufferGeometry(), N = 4, pos = [], idx = []; for (let j = 0; j <= N; j++) { const u = j / N, w = an * Math.sin(Math.PI * Math.min(1, u * .9 + .08)) * (1 - u * .35), r = u * la, y = Math.sin(u * 1.5) * la * el + (1 - u) * u * .05; pos.push(-w, y + w * .25, r, 0, y, r, w, y + w * .25, r); if (j) { const q = (j - 1) * 3; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); } }
          gp.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gp.setIndex(idx); gp.computeVertexNormals(); pz.push([gp, (x, y, z) => { const u = z / la; return [1.5 - u * .15, 1.35 - u * .95, 1.4 - u * .6]; }, ob => { ob.rotation.y = a; }]); } };
      pet(8, .35, .2, .05, 0); pet(6, .95, .15, .042, .4); pz.push([new T.SphereGeometry(.035, 6, 4), [1.6, 1.15, .15], ob => { ob.position.y = .045; }]);
      const gf = une(pz); gf.name = 'nenufar'; gf.translate(0, .03, 0); c.siembra(F, gf, c.objeto({ vcol: 1, lados: 1 }), o => ({ e: 1.0 + o[4] * .5 }), null, 0, 90); } }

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

  /* monos que se columpian en lianas: cada liana nace de la copa del árbol que queda más a mano, nunca del aire */
  { const COL = [], hp = PZ.arbol_hojas.attributes.position, mLia = c.objeto({ tinte: [.16, .2, .06], brillo: .5 });
    [[6.35, -5.6], [8.25, 5.4], [15.6, -5.2], [12.6, 5.4]].forEach(q => { const p0 = en(q[0], q[1]); let mj = null, md = 1e9;
      ARB.forEach(o => { if (Math.hypot(o[0] - p0.x, o[2] - p0.z) > 30) return; const e = 3.0 + o[4] * 2.6, cs = Math.cos(o[3]), sn = Math.sin(o[3]); for (let i = 0; i < hp.count; i += 2) { const x = hp.getX(i) * e, z = hp.getZ(i) * e, X = o[0] + x * cs + z * sn, Z = o[2] - x * sn + z * cs, Y = o[1] - .4 + hp.getY(i) * e, fo = c.campo.de(X, Z); if (fo.d < 4.1 || fo.d > 10 || Y < R.P[fo.i].y + 5.4) continue; const d = Math.hypot(X - p0.x, Z - p0.z) + Math.max(0, Y - R.P[fo.i].y - 9) * 2; if (d < md) { md = d; mj = [X, Y, Z, fo.i]; } } });
      if (!mj) return; const yv = R.P[mj[3]].y, Lg = mj[1] - (yv + 3.6), E = 1.2, G = new T.Group(), P = new T.Group(), ry = q[1] > 0 ? -Math.PI / 2 : Math.PI / 2, hx = .276 * E, hz = .02 * E; G.position.set(mj[0], mj[1], mj[2]); G.rotation.y = R.rumbo(mj[3] * R.ds); c.pon(G, mj[0], mj[2], 12);
      const li = new T.Mesh(tubo([[0, .3, 0, .03], [0, 0, 0, .04], [.03, -Lg * .35, .02, .04], [-.02, -Lg * .7, -.02, .036], [0, -Lg, 0, .034], [0, -Lg - .12, 0, .03], [0, -Lg - .14, 0, .004]], 6), mLia); geos.push(li.geometry); li.frustumCulled = false; P.add(li);
      const mo = figuraN('c'); mo.scale.setScalar(E); mo.rotation.y = ry; mo.position.set(-(hx * Math.cos(ry) + hz * Math.sin(ry)), -Lg - 1.2 * E, -(-hx * Math.sin(ry) + hz * Math.cos(ry))); P.add(mo); G.add(P); COL.push({ P, f: rnd() * 6, a: Math.min(.6, 3.2 / Lg), w: Math.min(1.6, Math.sqrt(9.8 / Math.max(2, Lg + 1))) }); MONOS.push({ m: mo, y: 0, f: rnd() * 9, e: 0, salta: 0, padre: G, fijo: 1, rasca: 0 }); });
    ANI.push((est, dt, t, tr) => COL.forEach(o => { o.P.rotation.x = Math.sin(tr * o.w + o.f) * o.a; })); }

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
    /* v50.7 · cocodrilo de modelo libre (jeremy, CC-BY 3.0): mira a +Z y se apoya en y = 0; el de código miraba a −Z (cz = giro que lo compensa) */
    const gCm = PZ.cocodrilo_0 || null, cz = gCm ? Math.PI : 0, yA = gCm ? .02 : .2, yN = gCm ? -.3 : -.2, g0 = gCm || gCroc(0), g1 = gCm || gCroc(1);
    [[8.62, -10.2, 1.2, 1.9], [8.9, 10.6, -1.4, 1.5], [9.12, -9.6, 2.2, 1.7]].forEach(q => { const m = new T.Mesh(g1, gCm ? mCro : mCol2), e = gCm ? q[3] * .85 : q[3], ry = rumboK(q[0]) + q[2] + cz, sn = Math.sin(ry), cs = Math.cos(ry), L = 1.3 * e, A = .5 * e; let lat = q[1], p, H;
      /* v51.3 · asentado: se aparta de la orilla hasta que cabeza, cola y flancos tienen suelo firme (antes la cabeza asomaba en el aire sobre el borde del montículo) y se inclina a la pendiente */
      for (let n = 0; n < 14; n++) { p = en(q[0], lat); H = [c.suelo(p.x, p.z), c.suelo(p.x + sn * L, p.z + cs * L), c.suelo(p.x - sn * L, p.z - cs * L), c.suelo(p.x + cs * A, p.z - sn * A), c.suelo(p.x - cs * A, p.z + sn * A)]; if (Math.min.apply(null, H) > .25 && Math.max.apply(null, H) - Math.min.apply(null, H) < .9) break; lat += Math.sign(q[1]) * .6; }
      m.rotation.order = 'YXZ'; m.position.set(p.x, Math.max(.1, (H[0] + H[1] + H[2] + H[3] + H[4]) / 5 + yA), p.z); m.rotation.set(-cl(Math.atan2(H[1] - H[2], 2 * L), -.4, .4), ry, cl(Math.atan2(H[3] - H[4], 2 * A), -.4, .4)); m.scale.setScalar(e); c.pon(m, p.x, p.z, 8); if (gCm) apunta('cocodrilo', m.position.x, m.position.y, m.position.z, .6 * e); });
    /* v50.9 · los dos que antes flotaban a 4,6 m de la barca (cruzados y casi tumbados sobre el agua) toman ahora el sol en la orilla: apoyados en el suelo, inclinados a la pendiente, paralelos al río */
    const flo = [[8.75, 1, .3], [9.2, -1, -.25]].map(q => { let l = 3; for (; l < 16; l += .25) { const w = en(q[0], q[1] * l); if (c.suelo(w.x, w.z) > .25) break; }
      const p = en(q[0], q[1] * (l + 1.2)), m = new T.Mesh(g0, gCm ? mCro : mCol2), e = gCm ? 1.15 : 1.6, ry = rumboK(q[0]) + q[2] + cz, sn = Math.sin(ry), cs = Math.cos(ry), L = 1.3 * e, A = .5 * e;
      const Hf = c.suelo(p.x + sn * L, p.z + cs * L), Hb = c.suelo(p.x - sn * L, p.z - cs * L), Hr = c.suelo(p.x + cs * A, p.z - sn * A), Hl = c.suelo(p.x - cs * A, p.z + sn * A), h0 = c.suelo(p.x, p.z), y = Math.max(.1, (h0 + Hf + Hb + Hr + Hl) / 5 + yA);
      m.rotation.order = 'YXZ'; m.position.set(p.x, y, p.z); m.rotation.set(-cl(Math.atan2(Hf - Hb, 2 * L), -.4, .4), ry, cl(Math.atan2(Hr - Hl, 2 * A), -.4, .4)); m.scale.setScalar(e); c.pon(m, p.x, p.z, 8); if (gCm) apunta('cocodrilo', p.x, y, p.z, .6 * e); return { m, f: rnd() * 6, y0: ry }; });
    ANI.push((est, dt, t, tr) => { for (let i = 0; i < flo.length; i++) { const o = flo[i]; o.m.rotation.y = o.y0 + Math.sin(tr * .3 + o.f) * .06; } });
    /* v50.6 · FAUNA DEL EMBARCADERO: el agua llega hasta |x| < 7 y sigue por el canal; cocodrilos a los lados de la caseta y a la salida (ojos y lomo asomando, dos se deslizan),
       dos al sol en las orillas, y tortugas nadando o sobre un tronco. Todo ≥ 3,8 m del eje: fuera del gálibo de la barca. Una malla instanciada por tipo. */
    { const ES = [[3.7, -10.5, 3.3, 1.5, 0], [-3.9, -14.5, 2.9, 1.4, 1], [4.3, -19, 3.5, 1.6, 2], [-3.5, -24, 3.2, 1.7, 0], [3.6, 27, .2, 1.5, 1], [-3.9, 30, -.3, 1.4, 0]], IC0 = new T.InstancedMesh(g0, gCm ? mCro : mCol2, ES.length), IC1 = new T.InstancedMesh(g1, gCm ? mCro : mCol2, 2);
      [IC0, IC1].forEach(I => { I.frustumCulled = false; W.add(I); }); c.pon(IC0, 0, 3, 40); c.alcance(160); c.pon(IC1, 0, 3, 40); c.alcance(160);   /* v50.9 · antes radio 90 desde el origen: se pintaban desde cualquier punto del viaje */
      const SOL = [[7.9, -9, 2.3, 1.5], [-8.1, -17, -2.4, 1.4]].map(q => ({ x: q[0], z: q[1], ry: q[2], e: q[3], y: Math.max(.1, c.suelo(q[0], q[1]) + yA) })); if (gCm) SOL.forEach(q => apunta('cocodrilo', q.x, q.y, q.z, .6 * q.e));
      const poner = (I, i, x, y, z, ry, e, rz) => { o3.position.set(x, y, z); o3.rotation.set(0, ry, rz || 0); o3.scale.setScalar(e); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); };
      const mueve = (tr, dt) => { ES.forEach((q, i) => { const d = q[4] === 2 ? Math.sin(tr * .13 + i) * 1.8 : q[4] === 1 ? Math.sin(tr * .1 + i * 2) * 1.2 : 0;   /* los de tipo 1 y 2 se deslizan despacio a lo largo del canal */
          poner(IC0, i, q[0], yN + Math.sin(tr * .8 + i * 1.7) * .035, q[1] + d, q[2] + cz + Math.sin(tr * .3 + i) * .08, gCm ? q[3] * .85 : q[3]); });
        SOL.forEach((q, i) => poner(IC1, i, q.x, q.y, q.z, q.ry + cz, gCm ? q.e * .85 : q.e)); IC0.instanceMatrix.needsUpdate = IC1.instanceMatrix.needsUpdate = true; };
      mueve(0, 0); ANI.push((est, dt, t, tr) => mueve(tr, dt));
      /* tortugas: caparazón verde oliva con placas, cabeza y aletas; las que nadan dan vueltas despacio, las del tronco toman el sol */
      const gTm = PZ.tortuga_0 || null, ct = gTm ? Math.PI : 0;   /* v50.7 · tortuga de modelo libre (jeremy, CC-BY 3.0): mira a +Z; la de código miraba a −Z */
      const gTo = gTm || c.fusion(T, K, [pz(esf(.34, 1, .5, 1.2, 12), 0x4a5a22, 0, .08, 0), pz(esf(.26, 1, .42, 1.0, 10), 0x6a7a30, 0, .15, 0), pz(esf(.3, 1.02, .28, 1.22, 10), 0xc8b878, 0, -.02, 0), pz(esf(.1, 1, .9, 1.4, 8), 0x7a8a40, 0, .04, -.46), pz(esf(.04, 1, 1, 1, 5), 0x111111, -.06, .08, -.55), pz(esf(.04, 1, 1, 1, 5), 0x111111, .06, .08, -.55)].concat([[-1, -.22], [1, -.22], [-1, .24], [1, .24]].map(q => pz(esf(.13, 1, .3, 1.6, 6), 0x7a8a40, q[0] * .36, -.02, q[1], 0, q[0] * .5, 0)))); geos.push(gTo);
      const TS = [[3.9, -8.3, 1], [-3.9, -12.5, 1], [4.2, -16.5, 1], [-3.6, -21, 1], [3.5, 25, 1]].map((q, i) => ({ x: q[0], z: q[1], r: 1.1 + i * .15, w: .22 + i * .05, f: i * 1.9, ry: 0 }));
      const TL = [[-4.2, -8.0, .5], [-4.2, -9.4, -.9]].map(q => ({ x: q[0], z: q[1], ry: q[2] }));   /* sobre el tronco de la orilla */
      const IT = new T.InstancedMesh(gTo, mCol2, TS.length + TL.length); IT.frustumCulled = false; W.add(IT); c.pon(IT, 0, 3, 40); c.alcance(160);
      const nada = tr => { TS.forEach((o, i) => { const an = tr * o.w + o.f; o3.position.set(o.x + Math.cos(an) * o.r, -.1 + Math.sin(tr * .9 + o.f) * .02, o.z + Math.sin(an) * o.r); o.ry = Math.atan2(-Math.sin(an) * 1, Math.cos(an) * 1) + Math.PI / 2 + Math.PI; o3.rotation.set(0, -an + Math.PI + ct, 0); o3.scale.setScalar(gTm ? 1.15 : 1.4); o3.updateMatrix(); IT.setMatrixAt(i, o3.matrix); });
        TL.forEach((o, i) => { o3.position.set(o.x, .27, o.z); o3.rotation.set(0, o.ry + ct + Math.sin(tr * .2 + i) * .05, 0); o3.scale.setScalar(gTm ? 1.1 : 1.3); o3.updateMatrix(); IT.setMatrixAt(TS.length + i, o3.matrix); }); IT.instanceMatrix.needsUpdate = true; };
      nada(0); ANI.push((est, dt, t, tr) => nada(tr));
      { const A = acum(); A.cil(.24, .27, 3.4, -4.2, .02, -8.7, Math.PI / 2, 0, 0, .8, 8); A.cil(.1, .13, 1.2, -4.0, .1, -7.0, Math.PI / 2, .6, 0, .7, 6); const m = A.malla(mMadO); c.pon(m, -4.2, -8, 60); } }
    /* el que se lanza */
    const kL = 9.36, tL = tK(kL) - 1.25, pL = en(kL, 5.2), pM = en(kL, 4.0), sal = gCm ? new T.Mesh(gCm, mCro) /* v50.8 · el que salta es el cocodrilo texturado (jeremy), como los de la orilla: el caimán animado se veía como un bloque */ : PZ.gator_0 ? (() => { for (let k = 0; PZ['gator_' + k]; k++) suaviza(PZ['gator_' + k]); return muneco('gator_', mGat, 9); })() : new T.Mesh(g1, mCol2), ryL = Math.atan2(pM.x - pL.x, pM.z - pL.z) + Math.PI + (PZ.gator_0 || gCm ? Math.PI : 0);   /* el que se lanza: el caimán animado (Google Data Arts Team, CC-BY 3.0) */
    sal.scale.setScalar(gCm ? 1.35 : PZ.gator_0 ? 1.7 : 1.3); sal.frustumCulled = false; sal.visible = false; W.add(sal);
    una(tL, () => { v1.set(pL.x, .05, pL.z); c.salpica(v1, 2.2, 26); chof(1.4, .6); const sn = c.sonido(); if (sn) sn.rugido(.5); });
    ANI.push((est, dt, t) => { const u = (t - tL) / 1.9; sal.visible = u > 0 && u < 1; if (!sal.visible) return; const e = Math.sin(Math.PI * Math.min(1, u * 1.15)); sal.position.set(mz(pL.x, pM.x, e), -1.3 + 1.75 * e, mz(pL.z, pM.z, e));
      /* v52.5 · de cara al pasajero y con el hocico hacia arriba al salir (antes cabeceaba hacia abajo, parecía del revés) y hacia abajo al caer; se retuerce un poco en el aire */
      const ya = Math.atan2(est.pos.x - sal.position.x, est.pos.z - sal.position.z) + (PZ.gator_0 || gCm ? 0 : Math.PI); sal.rotation.set(-.85 * Math.cos(Math.PI * Math.min(1, u * 1.15)) * (gCm ? 1 : -1), ya, Math.sin(u * 14) * .12, 'YXZ'); }); }

  /* v52.5 · serpientes que NADAN (antes dos cobras erguidas e inmóviles en la orilla): cuerpo de 22 anillos que ondula de verdad (onda que viaja de la cabeza a la cola), cabeza fuera del agua
     y rumbo a la barca; salen del borde del agua cuando la barca está a unos 5 s y se acercan hasta 2,7 m del eje (fuera del gálibo, ±1,25 m); luego se alejan y se sumergen. Geometría dinámica de 132 vértices por serpiente. */
  [[5.2, -1, 0], [6.9, 1, 1.7], [9.9, -1, 3.1]].forEach(q => { const kc = q[0], sd = q[1], N = 22, S6 = 6, i0 = R.iDe(sK(kc)), ap = R.ancho[i0], lat0 = Math.min(ap * .92, 6.2), po = en(kc, 0), pr = en(kc, 1), rx = pr.x - po.x, rz = pr.z - po.z, rl = Math.hypot(rx, rz) || 1, ux = rx / rl, uz = rz / rl, fx = Math.sin(rumboK(kc)), fz = Math.cos(rumboK(kc)), t0 = tK(kc) - 5.5;
    const P = new Float32Array(N * S6 * 3), Cn = new Float32Array(N * S6 * 3), ix = []; for (let a = 0; a < N; a++) { for (let b = 0; b < S6; b++) { const cb = a % 4 < 2 ? [.08, .13, .04] : [.14, .17, .06], v = b >= 4 ? [.34, .32, .16] : cb, o = (a * S6 + b) * 3; Cn[o] = v[0]; Cn[o + 1] = v[1]; Cn[o + 2] = v[2]; if (a < N - 1) { const b2 = (b + 1) % S6, A0 = a * S6 + b, A1 = a * S6 + b2, B0 = (a + 1) * S6 + b, B1 = (a + 1) * S6 + b2; ix.push(A0, B0, A1, A1, B0, B1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(Cn, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * S6 * 3), 3)); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(po.x, 0, po.z), 14); geos.push(g);   /* esfera fija: el motor recorta por esfera lo que no se mueve de sitio */
    const m = new T.Mesh(g, mCol2); m.frustumCulled = false; m.visible = false; W.add(m);
    ANI.push((est, dt, t, tr) => { const u = (t - t0) / 12.5; if (u < 0 || u > 1) { m.visible = false; return; } m.visible = true;
      const ent = ss(0, .42, u), sal2 = ss(.62, 1, u), lh = mz(lat0, 2.7, ent) + sal2 * 3.2, ex = (1 - sal2) * ent + .2;   /* lateral de la cabeza: entra, se queda cerca y se aleja */
      for (let a = 0; a < N; a++) { const f = a / (N - 1), lat = Math.max(2.5, lh + a * .1 * (u < .62 ? 1 : -1)), w = Math.sin(tr * 5.2 - a * .62 + q[2]) * (.1 + f * .22) * (.35 + f), r = a === 0 ? .015 : a === 1 ? .045 : a === 2 ? .058 : a === 3 ? .04 : .055 * (1 - f * .6) + .012,
          ls = sd * lat, wx = po.x + ux * ls + fx * w, wz = po.z + uz * ls + fz * w, wy = a < 5 ? .34 * (1 - a / 5) * ex + .0 : -.015 + Math.sin(tr * 5.2 - a * .62 + q[2]) * .012;
        for (let b = 0; b < S6; b++) { const an = b / S6 * TAU, o = (a * S6 + b) * 3, cy = Math.cos(an) * r, cx2 = Math.sin(an) * r * 1.15; P[o] = wx + ux * cx2 * sd * 0 + fx * cx2; P[o + 1] = wy + cy * .8; P[o + 2] = wz + fz * cx2; } }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); });
    });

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
    { const kc = 14.02, q = en(kc, 0), G2 = grupo(q.x, q.y - VIA - .3, q.z, rumboK(kc), 16), D = acum(); [-1, 1].forEach(sx => { D.caja(1.7, 6.2, 1.9, sx * 3.9, 3.1, 0, 0, 0, 0, .95); D.caja(2.1, .6, 2.3, sx * 3.9, 5.9, 0, 0, 0, 0, .8); { /* el pedestal baja hasta el suelo que haya de verdad bajo él (la ladera cae a los lados) */ const ry = rumboK(kc), co = Math.cos(ry), si = Math.sin(ry), wx = q.x + sx * 7.4 * co + 2.4 * si, wz = q.z - sx * 7.4 * si + 2.4 * co, lb = Math.min(c.suelo(wx, wz) - (q.y - VIA - .3) - .5, -.2); D.caja(2.6, 2.2 - lb, 2.6, sx * 7.4, (2.2 + lb) / 2, 2.4, 0, .3 * sx, 0, .85); if (lb < -1.2) D.caja(3.2, Math.min(1.4, -lb * .5), 3.2, sx * 7.4, lb + .6, 2.4, 0, .3 * sx, 0, .7); } D.caja(2.0, .5, 2.0, sx * 7.4, 2.4, 2.4, 0, .3 * sx, 0, .7); }); D.caja(10.2, 1.5, 2.1, 0, 7.0, 0, 0, 0, 0, 1); D.caja(5, .9, 1.7, 0, 8.2, 0, 0, 0, 0, .85); G2.add(D.malla(mPiedra));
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
    /* tres momentos, una pareja cada vez: uno cerca y grande, otro lejos al otro lado, con otro arco */
    const mDel = c.objeto({ vcol: 1, lados: 1, tinte: [1.7, 1.85, 2.1] }), FD = flip('delfin_', 6, mDel) /* v50.9 · más claros (el gris horneado salía casi negro) */, I = FD || new T.InstancedMesh(gD, mCol2, 4); if (!FD) { I.frustumCulled = false; I.count = 0; I.count0 = 0; W.add(I); } const S = [], ta = tK(24.75), tb = tK(26.7);
    /* v50.9 · antes solo tres momentos entre 131 y 141 s: ahora uno cada ~2,6 s durante toda la laguna y la bahía (hasta ~157 s), siempre por lados alternos */ [ta + .5, (ta + tb) / 2 - .6, tb - 2.4, tK(26.85), tK(27.2), tK(27.55), tK(27.9), tK(28.25), tK(28.45)].forEach((t0, n) => { const sg = n % 2 ? 1 : -1; S.push({ t0, dur: 1.85, l0: sg * 4.4, l1: sg * 5.0, del: 5, av: 7, sube: 2.1, nivel: -.3, esc: 1.15, ch: 0, m: FD }, { t0: t0 + .65, dur: 1.5, l0: -sg * 9.5, l1: -sg * 8, del: 13, av: 6, sube: 1.9, nivel: -.3, esc: .95, ch: 0, m: FD }); });
    REI.push(() => S.forEach(o => { o.ch = 0; })); ANI.push(saltan(I, S, 1.1)); }

  /* ---------------------------------------------- laguna y bahía: manta que vuela sobre el agua y ballena a lo lejos (modelos libres CC0; solo si han llegado) ---------------------------------------------- */
  { const FM = flip('manta_', 2); if (FM) { const SM = [[26.05, 1, 6.5], [27.55, -1, 9]].map(q => ({ t0: tK(q[0]), dur: 1.7, l0: q[1] * q[2], l1: q[1] * (q[2] + 1.5), del: 9, av: 6, sube: 2.3, nivel: -.25, esc: 1, ch: 0, m: FM, bat: 1.2 }));
      REI.push(() => SM.forEach(o => { o.ch = 0; })); ANI.push(saltan(FM, SM, 1.3)); }
    const gB = muneco('ballena_', mCol2, 2.5); if (gB) { const k0 = 28.1, c0 = en(k0, 62), ryB = rumboK(k0) + 2.3; gB.position.set(c0.x, -3, c0.z); gB.rotation.y = ryB; c.pon(gB, c0.x, c0.z, 30); c.alcance(400);
      /* sube a respirar cada 13 s: asoma el lomo, sopla y vuelve a hundirse avanzando despacio */
      let sopla = 0; ANI.push((est, dt, t, tr) => { const u = (tr % 13) / 13, h = Math.sin(Math.PI * cl((u - .1) / .55, 0, 1)); gB.position.y = -3.4 + 3.6 * h; gB.rotation.x = .12 * Math.cos(Math.PI * cl((u - .1) / .55, 0, 1)); const av = (tr % 13) * .5;
        gB.position.x = c0.x + Math.sin(ryB) * -av; gB.position.z = c0.z + Math.cos(ryB) * -av;
        if (u > .32 && u < .42 && dt > 0) { if (!sopla) { sopla = 1; v1.set(gB.position.x, 1.2, gB.position.z).addScaledVector(v2.set(-Math.sin(ryB), 0, -Math.cos(ryB)), 3.5); for (let i = 0; i < 26; i++) c.PAR.emite({ p: v1, w: v3.set((Math.random() - .5) * 1.4, 7 + Math.random() * 4, (Math.random() - .5) * 1.4), d: 1.4 + Math.random() * .6, g: -6, r0: .6, r1: 2.2, c: [.95, .97, 1], a: .55, fr: .6 }); } } else sopla = 0; }); } }

  /* ---------------------------------------------- bahía: el galeón a cañonazos ---------------------------------------------- */
  { const kG = 28.05, p = en(kG, -43), ry = rumboK(kG) + .22, G = grupo(p.x, 0, p.z, ry, 34), LH = 15;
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
    /* el capitán en el castillo de popa, saludando a la barca (modelo libre CC0, animación horneada) */
    { const cap = muneco('capitan_', mCol2, 10); if (cap) { cap.position.set(1.9, 8.15, 10.4); cap.rotation.y = Math.PI / 2 - .35; cap.scale.setScalar(1.25); G.add(cap); } }
    /* cañonazos: fogonazo, humo, bala en arco y columna de agua junto a la barca */
    const gB = esf(.24, 1, 1, 1, 8); geos.push(gB); const mB = c.objeto({ tinte: [.03, .03, .035], brillo: 2 }), DIS = [];
    [[-1.0, 2, 6.5], [.7, 0, -7.5], [2.3, 4, 5.5], [3.9, 1, -6.5], [5.5, 3, 7.5], [7.4, 2, -6]].forEach(q => { const t0 = tK(27.05) + q[0], bala = new T.Mesh(gB, mB); bala.scale.setScalar(2.6); bala.frustumCulled = false; bala.visible = false; W.add(bala); const o = { t0, bala, dur: 1.25, a: V3(4.3 + 1.1, 3.1, CAN[q[1]]).applyAxisAngle(v1.set(0, 1, 0), ry).add(v2.set(p.x, 0, p.z)), b: R.en(R.sDe(t0 + 1.25) + 11, q[2], 0), dio: 0 }; o.b.y = 0; DIS.push(o);
      una(t0, () => { v3.copy(o.b).sub(o.a).normalize();   /* v50.8 · el cañonazo se lee desde la barca: fogonazo grande, nube de humo negro que sale por la boca y se queda flotando */
        /* v50.9 · fogonazo en la boca: destello blanco-amarillo, lengua de fuego a lo largo del tubo y chispas; luego humo denso (núcleo oscuro + borde claro) que sale en chorro y se queda flotando */
        c.CHI.emite({ p: o.a, w: v1.set(0, 0, 0), d: .18, g: 0, r0: 10, r1: 4, c: [9, 7, 3.2], a: 1 });
        for (let k = 0; k < 7; k++) { v2.copy(o.a).addScaledVector(v3, .5 + k * 1.15); v1.copy(v3).multiplyScalar(5 + k * 2); c.CHI.emite({ p: v2, w: v1, d: .14 + k * .02, g: 0, r0: 4.2 - k * .4, r1: 1.2, c: [6, 2.7 + k * .1, .6], a: 1 }); }
        for (let i = 0; i < 16; i++) { v1.set((Math.random() - .5) * 4, (Math.random() - .3) * 4, (Math.random() - .5) * 4).addScaledVector(v3, 8 + Math.random() * 14); c.CHI.emite({ p: o.a, w: v1, d: .22 + Math.random() * .3, g: 6, r0: .9, r1: .15, c: [5, 2.6, .6], a: 1 }); }
        for (let i = 0; i < 12; i++) { v1.set((Math.random() - .5) * 1.6, (Math.random() - .3) * 1.6, (Math.random() - .5) * 1.6).addScaledVector(v3, 4 + Math.random() * 9); c.PAR.emite({ p: v2.copy(o.a).addScaledVector(v3, .4 + Math.random()), w: v1, d: 2.6 + Math.random() * 2, g: -.3, r0: 1.4, r1: 4.5 + Math.random() * 2, c: [.13, .12, .13], a: 2.6, fr: 1.5 }); }
        for (let i = 0; i < 14; i++) { v1.set((Math.random() - .5) * 2.4, .2 + Math.random() * 1.4, (Math.random() - .5) * 2.4).addScaledVector(v3, 1 + Math.random() * 4); c.PAR.emite({ p: v2.copy(o.a).addScaledVector(v3, Math.random() * 2), w: v1, d: 3.2 + Math.random() * 2.2, g: -.3, r0: 2, r1: 7 + Math.random() * 3, c: [.5, .5, .53], a: 1.9, fr: .7 }); } const sn = c.sonido(); if (sn) sn.nota(48, .5, .7, -.7, 'triangle'); }); });
    REI.push(() => DIS.forEach(o => { o.dio = 0; o.bala.visible = false; }));
    ANI.push((est, dt, t) => { for (let i = 0; i < DIS.length; i++) { const o = DIS[i], u = (t - o.t0) / o.dur; if (u < 0 || u > 1) { o.bala.visible = false; o.pp = null; if (u > 1 && u < 2 && !o.dio && dt > 0) { o.dio = 1; c.salpica(o.b, 4.2, 90); v1.copy(o.b); c.salpica(v1.setY(1.5), 2.2, 40);   /* v50.8 · columna alta de agua + aro de espuma que se abre */
          /* v50.9 · columna alta y densa: tronco de espuma blanca que sube ~9 m, cuello ancho al pie y cortina de gotas */
          for (let i = 0; i < 40; i++) { v2.set((Math.random() - .5) * 2.2, 6 + Math.random() * 7.5, (Math.random() - .5) * 2.2); c.PAR.emite({ p: v3.copy(o.b).setY(.3 + i * .06), w: v2, d: 1.7 + Math.random() * .9, g: 8.5, r0: 1.5, r1: 3.6 + Math.random() * 1.2, c: c.BLANCO, a: 2.6, fr: .1 }); }
          for (let i = 0; i < 8; i++) { v2.set((Math.random() - .5) * 3, 1 + Math.random() * 2, (Math.random() - .5) * 3); c.PAR.emite({ p: v3.copy(o.b).setY(.6), w: v2, d: 2.6, g: 0, r0: 3, r1: 7.5, c: c.BLANCO, a: 1.6, fr: .9 }); }
          for (let i = 0; i < 18; i++) { const an = i / 18 * TAU; v2.set(Math.cos(an) * 5.5, .5, Math.sin(an) * 5.5); c.PAR.emite({ p: v3.copy(o.b).setY(.15), w: v2, d: 1.5, g: 0, r0: .9, r1: 2.2, c: c.BLANCO, a: .75, fr: 1.3 }); }
          /* v51.3 · gotas y chorros: la columna se leía como niebla gris mate (el color era <1 y el tono lo apagaba; ahora blanco pleno como el resto de salpicaduras) con chorros finos que salen disparados y caen */
          for (let i = 0; i < 46; i++) { const an = Math.random() * TAU, hv = 1 + Math.random() * 3.2; v2.set(Math.cos(an) * hv, 7 + Math.random() * 8, Math.sin(an) * hv); c.PAR.emite({ p: v3.copy(o.b).setY(.4 + Math.random() * 1.2), w: v2, d: 1.1 + Math.random() * 1.1, g: 11, r0: .1 + Math.random() * .08, r1: .2 + Math.random() * .12, c: c.BLANCO, a: 1 }); }
          chof(2, 0); } continue; } o.bala.visible = true; o.bala.position.lerpVectors(o.a, o.b, u); o.bala.position.y += 5.5 * 4 * u * (1 - u); /* v50.9 · estela de humo continua tras la bala y brasa al salir del tubo */
          if (dt > 0) { const pp = o.pp || o.a, n = Math.max(1, Math.min(8, Math.ceil(pp.distanceTo(o.bala.position) / .8))); for (let k = 1; k <= n; k++) { v3.lerpVectors(pp, o.bala.position, k / n); c.PAR.emite({ p: v3, w: v1.set((Math.random() - .5) * .6, (Math.random() - .5) * .6 + .3, (Math.random() - .5) * .6), d: 1.6, g: -.2, r0: 1, r1: 2.8, c: [.8, .8, .83], a: 2.4, fr: .5 }); if (u < .35) c.CHI.emite({ p: v3, w: v1.set(0, 0, 0), d: .12, g: 0, r0: 1.5, r1: .5, c: [4, 1.8, .4], a: 1 }); } (o.pp || (o.pp = V3(0, 0, 0))).copy(o.bala.position); } } });
    /* aletas de tiburón que rondan, barriles a la deriva y el palo de un naufragio con su gaviota */
    { /* la aleta: perfil curvo echado hacia atrás, con grosor (dos caras abombadas que se cierran en el filo) */
      const PF = [[-.52, -.2], [-.36, .12], [-.2, .4], [-.02, .64], [.16, .8], [.3, .86], [.27, .7], [.22, .48], [.24, .22], [.34, 0], [.5, -.2]], pos = [], idx = []; PF.forEach(q => pos.push(0, q[1], q[0])); const nP = PF.length; [-1, 1].forEach(sd => { const b0 = pos.length / 3; [[-.2, -.2], [-.05, .12], [.07, .4], [.17, .62]].forEach(q => pos.push(sd * .05 * (1 - (q[1] + .2) / 1.1), q[1], q[0]));
        /* cada punto del perfil se une con el nervio central más cercano en altura */ const nv = j => b0 + Math.min(3, Math.max(0, Math.round((PF[j][1] + .2) / .28))); for (let j = 0; j < nP - 1; j++) { const a = nv(j), b = nv(j + 1); if (sd > 0) idx.push(j, j + 1, a); else idx.push(j + 1, j, a); if (a !== b) { if (sd > 0) idx.push(j + 1, b, a); else idx.push(b, j + 1, a); } } });
      const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g0.setIndex(idx); const g = g0.toNonIndexed(); g0.dispose(); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); geos.push(g);
      /* con el tiburón libre (Quaternius, CC0) nada el cuerpo entero bajo el agua y solo asoma la aleta; si no ha llegado, solo las aletas */
      const FT = flip('tiburon_', 5), I = FT || new T.InstancedMesh(g, c.objeto({ tinte: [.1, .13, .16], lados: 1 }), 5); if (!FT) { I.frustumCulled = false; W.add(I); }
      let yT = 0; if (FT) { const gT = PZ.tiburon_0; gT.computeBoundingBox(); yT = .5 - gT.boundingBox.max.y; FT.forEach(Ik => { Ik.visible = true; }); } const ce = [en(28.5, 15), en(26.8, -13), en(29.4, -12)], TB = [[0, 6, 0], [0, 7.5, 3.1], [1, 5.5, 1], [1, 7, 4], [2, 6, 2]];
      ANI.push((est, dt, t, tr) => { for (let i = 0; i < TB.length; i++) { const q = TB[i], cc = ce[q[0]], an = tr * .42 * (i % 2 ? 1 : -1) + q[2]; o3.position.set(cc.x + Math.cos(an) * q[1], Math.sin(tr * .7 + i) * .08 + yT, cc.z + Math.sin(an) * q[1]); o3.rotation.set(0, -an + (i % 2 ? Math.PI : 0), FT ? Math.sin(tr * 1.3 + i) * .04 : 0); o3.scale.setScalar(FT ? 1 : 1.25); o3.updateMatrix();
          if (FT) { const Ik = FT[Math.floor(tr * 5 + i * 1.7) % FT.length]; Ik.setMatrixAt(Ik.count0++, o3.matrix); } else I.setMatrixAt(i, o3.matrix); }
        if (FT) FT.forEach(Ik => { Ik.count = Ik.count0; Ik.count0 = 0; Ik.instanceMatrix.needsUpdate = true; }); else I.instanceMatrix.needsUpdate = true; }); }
    { const L2 = []; for (let i = 0; i < 16; i++) { const q = en(rr(25.6, 29.6), (rnd() < .5 ? -1 : 1) * rr(5, 24)); if (c.suelo(q.x, q.z) > -1) continue; L2.push([q.x, -.22, q.z, rnd() * TAU, rnd()]); } c.siembra(L2, PZ.barril1, mBarril, o => ({ e: 1.7, rx: 1.5 + (o[4] - .5) * .2, rz: (o[4] - .5) * .2, dy: .12 }), null, 0, 140); }   /* v50.8 · tumbados y más grandes: con -.22 solo asomaba un óvalo plano */
    { const q = en(26.45, -15), A = acum(); A.palo([q.x, -2, q.z], [q.x + 2.2, 8.5, q.z + 1], .2, .7, 8); A.palo([q.x - 1.2, 5.6, q.z + 1.6], [q.x + 4.2, 6.6, q.z - .8], .09, .7, 6); A.cil(.7, .5, .6, q.x + 1.75, 6.9, q.z + .8, 0, 0, .2, .75, 8); c.pon(A.malla(mMadO), q.x, q.z, 10); posado(q.x + 2.25, 8.75, q.z + 1.02, 1, BLANCA, 1.3);
      const v = c.rejilla(T, 5, 5, (a, b) => [q.x - 1.2 + a * 5.2 + .2 * Math.sin(b * 9), 5.7 + a * .95 - b * (2.6 - a * 1.2 + .5 * Math.sin(a * 17)), q.z + 1.6 - a * 2.4 + .5 * Math.sin(Math.PI * a) * b]); geos.push(v); const m = new T.Mesh(v, c.objeto({ tinte: [.7, .64, .5], lados: 1 })); c.pon(m, q.x, q.z, 10); }
    /* campamento en la playa: tienda, hoguera, cofre y vigía */
    { const q = en(29.3, 25), h = Math.max(.3, c.suelo(q.x, q.z)), Gc = grupo(q.x, h, q.z, Math.atan2(en(29.3, 0).x - q.x, en(29.3, 0).z - q.z), 14), A = acum();
      const tela = new T.ConeGeometry(2.6, 3.0, 8, 1, true); Gc.add(pieza([pz(tela, (x, y, z) => Math.floor((Math.atan2(z, x) + Math.PI) / (TAU / 8)) % 2 ? [.8, .14, .1] : [.88, .82, .66], -3.4, 1.5, -1.5)], mCol2));
      A.cil(.05, .05, 3.9, -3.4, 1.95, -1.5, 0, 0, 0, .6, 6); for (let i = 0; i < 5; i++) A.cil(.09, .09, 1.1, 1.2 + Math.cos(i * 1.26) * .3, .22, 1 + Math.sin(i * 1.26) * .3, 1.1, i * 1.26, 0, .5, 6); A.caja(1.3, .8, .8, -.6, .4, -2.2, 0, .4, 0, .9); A.caja(1.34, .1, .84, -.6, 1.05, -2.5, -.9, .4, 0, .9); A.cil(.06, .06, 5.5, 3.6, 2.75, -2, 0, 0, 0, .6, 6); Gc.add(A.malla(mMadO));
      Gc.add(pieza([pz(new T.BoxGeometry(1.1, .3, .6), 0xffffff, -.6, .78, -2.2, 0, .4, 0)], mOro)); Gc.updateMatrix(); const pf = V3(1.2, .55, 1).applyMatrix4(Gc.matrix); fuego(pf.x, pf.y, pf.z, .9);
      mono('p', .2, 0, .6, 1.5, .25, Gc); mono('p', 2.4, 0, 0, 1.35, .12, Gc);
      /* cangrejos que corretean de lado por la arena (modelo libre CC0) */
      { const CR = [[1.8, 2.6, .3, 1.1], [-1.2, 3.2, -.5, .8], [3.4, 1.4, 1.1, .9]].map(q => { const m = muneco('cangrejo_', mCol2, 12); if (!m) return null; m.position.set(q[0], .05, q[1]); m.rotation.y = q[2]; m.scale.setScalar(q[3]); Gc.add(m); return { m, x0: q[0], z0: q[1], ry: q[2], f: rnd() * 9 }; }).filter(Boolean);
        if (CR.length) ANI.push((est, dt, t, tr) => CR.forEach(o => { const d = Math.sin(tr * .6 + o.f) * .9; o.m.position.x = o.x0 + Math.cos(o.ry) * d; o.m.position.z = o.z0 - Math.sin(o.ry) * d; })); }
      const gf = new T.PlaneGeometry(1.5, 1.0, 6, 2); gf.translate(.75, 0, 0); geos.push(gf); const mf = new T.Mesh(gf, c.objeto({ tinte: [.8, .12, .1], lados: 1, onda: [.2, 6, 3, .5] })); mf.position.set(3.6, 5.0, -2); mf.frustumCulled = false; Gc.add(mf); } }

  /* ---------------------------------------------- la roca del kraken: boca de la gruta ---------------------------------------------- */
  const i0g = R.g0, iBoca = (() => { for (let i = i0g; i < i0g + 80; i++) if (R.dentro[i] > 0) return i; return i0g; })();
  const enI = (i, lat, y) => { const p = R.P[i], f = R.F[i], l = Math.hypot(f.x, f.z) || 1; return V3(p.x - f.z / l * lat, y, p.z + f.x / l * lat); };
  /* tentáculo: tubo que sube y se enrosca en el plano YZ (hacia −z) */
  const gTent = (L, r0, rizo, seg) => { const cen = [], N = seg || 20; let y = 0, z = 0; for (let i = 0; i <= N; i++) { const u = i / N, th = rizo * u * u; cen.push([y, z, th]); y += Math.cos(th) * L / N; z -= Math.sin(th) * L / N; }
    return c.rejilla(T, N, 8, (u, v) => { const q = cen[Math.round(u * N)], an = v * TAU, r = r0 * Math.pow(1 - u, .75) + .05, ca = Math.cos(an), sa = Math.sin(an); return [ca * r, q[0] + sa * r * Math.sin(q[2]), q[1] + sa * r * Math.cos(q[2])]; }, true); };
  /* Un peñón de roca viva con la boca abierta en arco. Sobre el arco, la cabeza de un kraken tallada en la misma piedra, con las cuencas hundidas y un rescoldo dentro;
     sus tentáculos bajan en relieve por los dos lados y otros cuatro salen del agua. Estalactitas en el labio, musgo en lo alto, roca mojada abajo, dos braseros y niebla que sale de dentro */
  { const p = R.P[iBoca], rw = R.RW[iBoca], rh = R.RH[iBoca], ry = R.rumbo(iBoca * R.ds), G = grupo(p.x, 0, p.z, ry, 46), Y0 = 1.3;
    const mPen = c.objeto({ tex: TX.musgo, tri: 1, local: 1, rep: .085, tinte: [1.5, 1.42, 1.3], vcol: 1, lados: 1, brillo: .9 }), mNeg = c.objeto({ tinte: [.004, .005, .006] }), mAsc = emi(1.9, .62, .12);
    /* color de la piedra según el relieve: grietas oscuras, musgo donde mira al cielo, mojada junto al agua */
    const tono = (y, ny, n) => { const k = cl(.42 + n * 1.5, .16, 1.05), mus = ss(.45, .85, ny) * ss(3, 7, y), moj = ss(2.4, .2, y); return [mz(.62, .3, mus) * k * mz(1, .5, moj), mz(.58, .52, mus) * k * mz(1, .52, moj), mz(.52, .2, mus) * k * mz(1, .56, moj)]; };
    const pinta = g => { g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = c.fbm(x * .5 + 9, y * .5 + z * .37, 433, 3) - .5, k = tono(y, N.getY(i), n); C[i * 3] = k[0]; C[i * 3 + 1] = k[1]; C[i * 3 + 2] = k[2]; } g.setAttribute('color', new T.BufferAttribute(C, 3)); geos.push(g); return g; };
    /* el peñón: una cáscara que nace en el labio de la boca, sale en visera, sube y se cierra por detrás */
    { const NU = 72, NV = 30, P = [], I = []; for (let j = 0; j <= NV; j++) { const v = j / NV, k = 1 + 2.3 * Math.pow(v, .8), zf = v < .1 ? mz(3.6, 7.6, Math.sin(v / .1 * Math.PI / 2)) : mz(7.6, -24, Math.pow((v - .1) / .9, 1.35)), alt = v < .55 ? 1 : mz(1, .12, Math.pow((v - .55) / .45, 1.6)), w = .3 + .7 * ss(0, .14, v);
        for (let i = 0; i <= NU; i++) { const u = i / NU, th = Math.PI * (u * 1.2 - .1), ct = -Math.cos(th), st = Math.sin(th); let x = ct * rw * .93 * k, y = Y0 + st * rh * .98 * Math.pow(k, 1.12) * alt, z = zf + (v > .1 ? Math.abs(ct) * -2.5 * v : 0);
          const n1 = c.fbm(x * .075 + 3, y * .075 + z * .06, 401, 4) - .5, n2 = c.fbm(x * .3 + 7, y * .3 + z * .23, 409, 3) - .5, cr = Math.abs(c.fbm(x * .16 + 1, y * .2 + z * .11, 419, 3) - .5); const d = (n1 * 6.5 + n2 * 1.5 - Math.pow(Math.max(0, .09 - cr) / .09, 2) * 1.1) * w;
          x += ct * d * (v < .1 ? .35 : 1); y += st * d * .8 * (v < .1 ? .35 : 1); z += d * .7; P.push(x, Math.max(-2.5, y), z); }
        if (j) { const a0 = (j - 1) * (NU + 1), b0 = j * (NU + 1); for (let i = 0; i < NU; i++) I.push(a0 + i, a0 + i + 1, b0 + i, a0 + i + 1, b0 + i + 1, b0 + i); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); G.add(new T.Mesh(pinta(g), mPen)); }
    /* la cabeza del kraken, tallada sobre el arco: manto, ceño y cuencas */
    const yC = Y0 + rh * 1.62, zC = 5.2, rocoso = (g, amp, s) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = c.fbm(x * .45 + s, y * .45 + z * .4, 441 + s, 3) - .5, l = Math.hypot(x, y, z) || 1; P.setXYZ(i, x + x / l * n * amp, y + y / l * n * amp, z + z / l * n * amp); } return g; };
    { const gm = rocoso(bola(1, rw * .74, rh * .92, 3.9, 28), 1.5, 3); gm.translate(0, yC + rh * .22, zC - .6); gm.rotateX(-.16); G.add(new T.Mesh(pinta(gm), mPen));
      [-1, 1].forEach(sx => { const ce = rocoso(tubo(suave([[sx * rw * .66, yC - .1, zC + 2.1, .5, .45], [sx * rw * .46, yC + .95, zC + 3.3, .72, .6], [sx * rw * .24, yC + .7, zC + 3.75, .7, .55], [sx * rw * .06, yC - .15, zC + 3.6, .42, .4]], 4), 8), .35, 5); G.add(new T.Mesh(pinta(ce), mPen));
        const cu = bola(1, 1.25, .8, .7, 14); cu.rotateZ(sx * .3); cu.translate(sx * rw * .35, yC - .3, zC + 3.05); geos.push(cu); G.add(new T.Mesh(cu, mNeg)); const br = bola(.2, 1, 2.1, .6, 8); br.rotateZ(sx * .25); br.translate(sx * rw * .35, yC - .32, zC + 3.5); geos.push(br); const mb = new T.Mesh(br, mAsc); G.add(mb); });
      c.luz(p.x + Math.sin(ry) * (zC + 4.5), yC - .3, p.z + Math.cos(ry) * (zC + 4.5), [1.5, .5, .1], 9, 1.5); }
    /* tentáculos en relieve, del manto al agua, por los dos lados del arco, y otros que salen del agua */
    [[1.34, .62, 1.25, 1.15], [1.6, .3, 1.02, .95], [1.95, .92, .8, .8]].forEach((q, n) => [-1, 1].forEach(sx => { const pts = [], N = 9; for (let j = 0; j <= N; j++) { const u = j / N, th = mz(Math.PI / 2 - q[1] * .5, -.12 - n * .05, Math.pow(u, .85)), kk = mz(1.5, q[0], Math.sin(u * Math.PI) * .6 + u * .4), rz = u > .8 ? (u - .8) * 9 : 0; pts.push([sx * Math.cos(th) * rw * kk, Y0 + Math.sin(th) * rh * kk * 1.05, 6.6 + q[2] * 1.2 + Math.sin(u * 5 + n) * .7 + rz, q[3] * (1.25 - u * .85)]); }
        G.add(new T.Mesh(pinta(rocoso(tubo(suave(pts, 4), 10), .28, 11 + n)), mPen)); }));
    const gt = pinta(rocoso(gTent(13, 1.5, 2.5, 22), .35, 21)); [[-1, 12, 3], [1, 12.5, 3.4], [-1, 18, 11], [1, 18.5, 12]].forEach(q => { const m = new T.Mesh(gt, mPen); m.position.set(q[0] * (rw * .5 + q[1] * .55), -1.7, 9 + q[2]); m.rotation.y = q[0] * -1.3 + .2; m.scale.setScalar(q[2] > 5 ? .72 : 1); G.add(m); });
    /* estalactitas del labio (desiguales, nunca sobre el paso de la barca) y estalagmitas a los lados */
    { const Lp = []; for (let i = 0; i < 26; i++) { const u = (i + rnd()) / 26 * 2 - 1, au = Math.abs(u), th = Math.acos(cl(u, -1, 1)), x = Math.cos(th) * rw * .9, yT = Y0 + Math.sin(th) * rh * .96, lmax = au < .42 ? 1.1 : 3.6, l = Math.min(lmax, rr(.8, 3.4)) * (.6 + au * .6), r = l * rr(.13, .2), z = rr(4.4, 6.6); Lp.push([tubo([[0, .5, 0, r * 1.5], [0, 0, 0, r * 1.15], [rr(-.05, .05), -l * .4, 0, r * .8], [rr(-.08, .08), -l * .78, 0, r * .42], [0, -l, 0, .02]], 7), [1, 1, 1], en3(x, yT + .15, z)]); }
      [-1, 1].forEach(sx => { for (let i = 0; i < 5; i++) { const l = rr(1.4, 3.6), r = l * rr(.16, .22); Lp.push([tubo([[0, -1.6, 0, r * 1.5], [0, 0, 0, r * 1.2], [rr(-.06, .06), l * .45, 0, r * .75], [0, l * .8, 0, r * .36], [0, l, 0, .02]], 7), [1, 1, 1], en3(sx * (rw * .78 + rr(-.4, 1.6)), -.4, rr(4.2, 8.5))]); } });
      G.add(new T.Mesh(pinta(rocoso(une(Lp), .12, 31)), mPen)); }
    /* cortinas de musgo que cuelgan del labio */
    { const A2 = []; for (let i = 0; i < 90; i++) { const u = (i + rnd()) / 90 * 2 - 1; if (Math.abs(u) < .36) continue; const th = Math.acos(u), l = rr(.8, 3.0), vv = rr(.7, 1.2); A2.push([pluma(l, rr(.045, .09), l * .08), (x, y, z) => [.02 * vv, mz(.04, .07, z / l) * vv, .014 * vv], en3(Math.cos(th) * rw * .97, Y0 + Math.sin(th) * rh * 1.0 + .2, rr(6.6, 7.6), Math.PI / 2 + rr(-.08, .08), rr(-.5, .5), 0)]); } G.add(new T.Mesh(une(A2), c.objeto({ vcol: 1, lados: 1, brillo: .4 }))); }
    /* dos braseros sobre repisas de roca, y la luz verdosa que sale de dentro */
    [-1, 1].forEach(sx => { const x = sx * (rw + 2.6), z = 9.4, g = rocoso(bola(1, 1.5, 1.7, 1.4, 12), .45, 41 + sx); g.translate(x, .35, z); G.add(new T.Mesh(pinta(g), mPen)); const A = acum(); A.cil(.62, .34, .5, x, 2.35, z, 0, 0, 0, .22, 9); A.cil(.2, .3, .5, x, 1.95, z, 0, 0, 0, .2, 7); G.add(A.malla(mHie));
      const wx = p.x + Math.cos(ry) * x + Math.sin(ry) * z, wz = p.z - Math.sin(ry) * x + Math.cos(ry) * z; fuego(wx, 2.75, wz, 1.15); c.luz(wx, 3.4, wz, [2.6, 1.3, .4], 15, 2); });
    c.luz(p.x - Math.sin(ry) * 4, 3.2, p.z - Math.cos(ry) * 4, [.2, 1.3, 1.15], 20, 2);
    /* niebla que sale de la boca a ras de agua */
    const pm = V3(0, 0, 0), sx0 = Math.sin(ry), cz0 = Math.cos(ry); let ac = 0; ANI.push((est, dt) => { if (dt <= 0 || est.pos.distanceToSquared(p) > 150 * 150) return; ac += dt * 9; while (ac > 1) { ac -= 1; const lx = (Math.random() - .5) * rw * 1.7, lz = -4 + Math.random() * 12; pm.set(p.x + cz0 * lx + sx0 * lz, .3 + Math.random() * 1.6, p.z - sx0 * lx + cz0 * lz); v1.set(sx0 * (.5 + Math.random() * .9), .05 + Math.random() * .12, cz0 * (.5 + Math.random() * .9)); c.PAR.emite({ p: pm, w: v1, d: 5 + Math.random() * 4, g: 0, r0: 2.2, r1: 6.5, c: [.7, .95, .95], a: .16 }); } });
    G.traverse(o => { o.frustumCulled = false; }); }

  /* ---------------------------------------------- la gruta ---------------------------------------------- */
  { const techo = (i, lat) => 1.3 + R.RH[i] * Math.sqrt(Math.max(0, 1 - Math.pow(lat / R.RW[i], 2))) * .86;
    /* estalactitas y estalagmitas */
    const gA = new T.ConeGeometry(.5, 1, 7); gA.rotateX(Math.PI); gA.translate(0, -.5, 0); const gB = new T.ConeGeometry(.5, 1, 7); gB.translate(0, .5, 0); geos.push(gA, gB); const LA = [], LB = [];
    for (let n = 0; n < 420 && LA.length < 170; n++) { const i = Math.floor(rr(iBoca + 6, R.g1 - 10)); if (R.zona[i] !== 4) continue; const rw = R.RW[i], lat = rr(-.82, .82) * rw, yT = techo(i, lat), l = rr(1.6, 5.2); if (yT - l < (Math.abs(lat) < 3.2 ? 4.4 : 2.2)) continue; const q = enI(i, lat, yT + 1.2); LA.push([q.x, q.y, q.z, rnd() * TAU, l + 1.2]); }
    for (let n = 0; n < 300 && LB.length < 90; n++) { const i = Math.floor(rr(iBoca + 4, R.g1 - 10)); if (R.zona[i] !== 4) continue; const rw = R.RW[i], lat = (rnd() < .5 ? -1 : 1) * rr(Math.max(4.2, rw * .5), rw * .93), q = enI(i, lat, -2.5); LB.push([q.x, q.y, q.z, rnd() * TAU, rr(3.2, 6.5)]); }
    c.siembra(LA, gA, c.mGruta, o => ({ e: .35 + o[4] * .12, ey: o[4] }), null, 1); c.siembra(LB, gB, c.mGruta, o => ({ e: .5 + o[4] * .16, ey: o[4] }), null, 1);
    /* cristales que alumbran, por colores */
    const gCr = (() => { const L = [];     for (let i = 0; i < 6; i++) { const l = rr(1.0, 2.6), a = rnd() * TAU, t = rr(.1, .6); L.push(pz(new T.ConeGeometry(.17 + l * .06, l, 6), (x, y, z) => { const s = .22 + .78 * Math.min(1, Math.max(0, y / 1.7)); return [s, s, s]; }, Math.cos(a) * t * .6, l * .4, Math.sin(a) * t * .6, Math.sin(a) * t, 0, -Math.cos(a) * t)); } const g = c.fusion(T, K, L); geos.push(g); return g; })();
    const CC = [[[.25, 2.6, 3.0], [.1, 1.25, 1.5]], [[2.8, .35, 2.4], [1.3, .15, 1.2]], [[.6, .5, 3.2], [.3, .2, 1.6]], [[.3, 3.0, 1.0], [.12, 1.4, .4]]], LC = CC.map(() => []);
    const paredCueva = (i, an) => { const ii = cl(i, R.g0, R.g1), P = R.P[i], F = R.F[i], sv = V3(-F.z, 0, F.x).normalize(), s = i * R.ds, rw = R.RW[ii], rh = R.RH[ii], gz = R.zona[ii] === 4, cy = gz ? 1.3 : P.y + .4, ca = Math.cos(an), sa = Math.sin(an), k = 1 + .5 * (c.fbm(ca * 1.9 + s * .07 + 20, sa * 1.9 + s * .045, 301, 3) - .5) + .16 * (c.vn(ca * 6 + s * .3, sa * 6 + s * .21, 307) - .5);
      let x = P.x + sv.x * ca * rw * k, z = P.z + sv.z * ca * rw * k, y = cy + sa * rh * k * (sa > 0 ? 1 : .8); if (gz && y < -2.4) y = -2.4 - .4 * c.vn(x * .4, z * .4, 311);
      const hx = P.x - x, hz = P.z - z, hl = Math.hypot(hx, hz) || 1; return { x: x - hx / hl * .3, y: y - .05, z: z - hz / hl * .3 }; };   /* .18 m hacia dentro de la roca: la base queda clavada en la pared */
    let nc = 0; for (let i = iBoca + 14; i < R.g1 - 14; i += 9, nc++) { if (R.zona[i] !== 4) continue; if (Math.abs(i - R.iDe(sK(32))) < 55) continue; /* v50.8 · en la cámara del tesoro la cavidad no es el tubo: allí los cristales quedaban en el aire */ const lado = nc % 2 ? 1 : -1, k = nc % 4, aa = lado > 0 ? rr(.0, .42) : Math.PI - rr(.0, .42)   /* v50.8 · en el zócalo de la pared, a ras del agua: ahí la roca se ve y los cristales nacen de ella */, q = paredCueva(i, aa);   /* v50.8 · pegados a la pared real de la gruta (misma fórmula que el tubo), nunca en el aire */ LC[k].push([q.x, q.y, q.z, rnd() * TAU, rnd()]); c.luz(q.x - (q.x - R.P[i].x) * .15, q.y + 1.2, q.z - (q.z - R.P[i].z) * .15, CC[k][1].map(v => v * 3.4), 22, 1.5 + rnd() * 2); }
    /* v51.3 · sin zócalo: la bola de roca se leía como un óvalo marrón flotando en la pared oscura. Los cristales nacen directamente de la pared (base clavada 0,3 m), con degradado de base oscura a punta clara (antes silueta plana blanca «de papel») */
    CC.forEach((cc, k) => { c.siembra(LC[k], gCr, c.objeto({ emi: cc[0].map(v => v * .55), tinte: cc[0].map(v => v * .25), vcol: 1, cueva: 1, brillo: 2 }) /* vcol: el degradado de la geometría */, o => ({ e: 1 + o[4] * 1.2 }), null, 1); });

    /* el pecio: medio casco hundido, con su farol */
    { const kP = 31.2, i = R.iDe(sK(kP)), q = enI(i, -R.RW[i] * .8, 0), G = grupo(q.x, -1.1, q.z, rumboK(kP) + .5, 14, 1);
      const cas = c.rejilla(T, 14, 8, (u, v) => { const an = v * Math.PI, w = 2.6 * Math.pow(Math.sin(Math.PI * cl(u * .9 + .07, 0, 1)), .55), sy = Math.sin(an); return [Math.cos(an) * w, 2.6 - sy * 3.4 + (u > .6 ? (u - .6) * 4 : 0), (u - .5) * 17]; }, false, true);
      const L = [pz(cas, (x, y, z) => (Math.sin(z * 2.2 + y) > .86 ? [.04, .03, .02] : [.3, .2, .13]))]; [[-3, 11, .2], [3, 7, -.5]].forEach(m => L.push(pz(new T.CylinderGeometry(.16, .24, m[1], 7), [.3, .2, .12], 0, 2 + m[1] / 2, m[0], m[2], 0, .1))); L.push(pz(new T.CylinderGeometry(.08, .08, 6, 6), [.3, .2, .12], 0, 9, -3, 0, 0, Math.PI / 2 + .2));
      L.push(pz(new T.BoxGeometry(2.0, 3.3, .24), [.27, .18, .11], 0, 1.0, -8.55, 0, 0, 0));   /* v51.2 · espejo de popa: cierra el extremo (visto de frente eran dos láminas oscuras) */
      L.push(pz(new T.BoxGeometry(1.5, 4.4, .24), [.27, .18, .11], 0, 1.7, 8.6, 0, 0, 0));   /* proa */
      /* v51.2 · costillas rotas sobre la borda (el casco se lee como casco hundido, no como una losa) y farol colgado del palo mayor con su jaula (antes la llama flotaba suelta) */
      for (let j = 0; j < 9; j++) { const z = -7.2 + j * 1.35, w = 2.6 * Math.pow(Math.sin(Math.PI * cl((z / 17 + .5) * .9 + .07, 0, 1)), .55), h = .9 + ((j * 37) % 5) * .3; [-1, 1].forEach(sg => { if ((j + (sg > 0 ? 1 : 0)) % 4 !== 3) L.push(pz(new T.BoxGeometry(.2, h, .26), [.4, .27, .16], sg * (w - .04), 2.6 + h / 2 - .15, z, 0, 0, -sg * .16)); }); }
      L.push(pz(new T.BoxGeometry(.7, .06, .06), [.26, .17, .1], .2, 5.1, -3, 0, 0, 0), pz(new T.BoxGeometry(.34, .05, .34), [.12, .1, .09], .5, 4.15, -3, 0, 0, 0), pz(new T.BoxGeometry(.34, .05, .34), [.12, .1, .09], .5, 4.95, -3, 0, 0, 0), pz(new T.BoxGeometry(.04, .8, .04), [.12, .1, .09], .34, 4.55, -3.16, 0, 0, 0), pz(new T.BoxGeometry(.04, .8, .04), [.12, .1, .09], .66, 4.55, -2.84, 0, 0, 0), pz(new T.BoxGeometry(.04, .8, .04), [.12, .1, .09], .34, 4.55, -2.84, 0, 0, 0), pz(new T.BoxGeometry(.04, .8, .04), [.12, .1, .09], .66, 4.55, -3.16, 0, 0, 0));
      const m = pieza(L, mMadC); m.rotation.z = .42; m.rotation.x = .1; G.add(m); const gf = esf(.22, 1, 1.3, 1, 8); geos.push(gf); const f = new T.Mesh(gf, emi(1.5, .62, .12, 1)); f.scale.setScalar(.6); f.position.set(.5, 4.55, -3);   /* v50.8 · la llama del farol del casco: naranja, no un disco blanco quemado */ m.add(f); const wf = V3(-1.5, 4.3, -3).applyAxisAngle(v1.set(0, 1, 0), G.rotation.y); c.luz(q.x + wf.x, 4.2, q.z + wf.z, [1.8, 1.1, .4], 15, 5); }

    /* la cámara del tesoro (k 32): montones de oro, cofres, joyas y el ídolo */
    { const kT = 32, iT = R.iDe(sK(kT)), gM = c.bola(T, 4, (x, y, z) => { const n = c.fbm(x * 2.3 + 5, z * 2.3 + y, 77, 3), b = c.vn(x * 9, z * 9 + y * 7, 79) * .07; return [x * (1 + n * .3 + b), Math.max(-.15, y) * (.42 + n * .3 + b * 2), z * (1 + n * .3 + b)]; }); blanco(gM); geos.push(gM);
      const gJ = new T.OctahedronGeometry(.15), gCo = new T.CylinderGeometry(.11, .11, .022, 10), mOroM = c.objeto({ oro: 1, fac: [.95, 15], vcol: 1, cueva: 1, tinte: [1, .7, .26], brillo: 1 }), mOroL = c.objeto({ oro: 1, fac: [.14, 60], cueva: 1, tinte: [1, .73, .3], brillo: 1.1 }), LPi = [], LCp = []; geos.push(gJ, gCo); const mJ = [emi(3.2, .2, .3, 1), emi(.2, 3.0, .6, 1), emi(.3, .7, 3.4, 1)], LJ = [[], [], []], LM = [], LCo = [], TES = [], LPl = [], LBa = [];
      /* altura del montón en (x, z): la misma receta de su malla, para que monedas y joyas apoyen encima */
      const altoM = (m, x, z) => { const e = m[4], cs = Math.cos(m[3]), sn = Math.sin(m[3]), dx = (x - m[0]) / e, dz = (z - m[2]) / e, ux = (dx * cs - dz * sn) / 1.12, uz = (dx * sn + dz * cs) / 1.12, r2 = ux * ux + uz * uz; if (r2 >= 1) return -9; const y0 = Math.sqrt(1 - r2), n = c.fbm(ux * 2.3 + 5, uz * 2.3 + y0, 77, 3); return m[1] + e * y0 * (.42 + n * .3 + .07); };
      [[-.5, -9.5, 4.2], [-.2, 9, 3.6], [.1, -13, 3.2], [.35, 11.5, 4.6], [.6, -8.5, 3.0], [.75, 8.2, 3.4], [-.75, 7.5, 2.6], [.95, -12.5, 3.8]].forEach((q, n) => { const i = iT + Math.round(q[0] * 26), o = enI(i, q[1], -.25); const mm = [o.x, o.y, o.z, rnd() * TAU, q[2]], sobre = (r, a, dy) => { const x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; return [x, Math.max(.035, altoM(mm, x, z) + (dy || 0)), z, rnd() * TAU, rnd()]; }; LM.push(mm); TES.push(V3(o.x, 1, o.z));
        if (n % 2 === 0) c.luz(o.x - (o.x - R.P[i].x) * .3, 2.6, o.z - (o.z - R.P[i].z) * .3, [.85, .55, .18], 17, 3);
        for (let j = 0; j < 11; j++) { const a = rnd() * TAU, r = rr(.2, .8) * q[2]; LJ[(n + j) % 3].push(sobre(r, a, .1)); }
        /* monedas sueltas por la ladera y desparramadas hasta el agua, pilas de monedas y copas */
        for (let j = 0; j < 190; j++) LCo.push(sobre((j < 140 ? Math.sqrt(rnd()) * 1.0 : rr(.95, 1.3)) * q[2], rnd() * TAU, .025));
        for (let j = 0; j < 7; j++) LPl.push(sobre(rr(.2, .95) * q[2], rnd() * TAU, .06)); for (let j = 0; j < 6; j++) LBa.push(sobre(rr(.3, 1.0) * q[2], rnd() * TAU, .04));
        for (let j = 0; j < 4; j++) { const a = rnd() * TAU, r = rr(.75, 1.1) * q[2], x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r, y0 = Math.max(.03, altoM(mm, x, z)), nn = 5 + Math.floor(rnd() * 10); for (let k = 0; k < nn; k++) LPi.push([x + rr(-.012, .012), y0 + .011 + k * .023, z + rr(-.012, .012), rnd() * TAU, 0]); }
        for (let j = 0; j < 3; j++) { const a = rnd() * TAU, r = rr(.3, .9) * q[2]; LCp.push(sobre(r, a, .02)); } });
      { const gCp = new T.LatheGeometry([[.001, 0], [.1, 0], [.105, .02], [.03, .05], [.022, .2], [.05, .25], [.11, .33], [.125, .46], [.118, .46], [.1, .34], [.001, .27]].map(q => new T.Vector2(q[0], q[1])), 14); geos.push(gCp); c.siembra(LCp, gCp, mOroL, o => ({ e: 1 + o[4] * .5, rx: o[4] > .5 ? 1.35 : (o[4] - .25) * .5, rz: (o[4] * 7 % 1 - .5) * .4 }), null, 1, 70); c.siembra(LPi, gCo, mOroL, () => ({ e: 1 }), null, 1, 60);
        /* bandejas y lingotes medio hundidos en el montón */
        const gPl = new T.LatheGeometry([[.001, .02], [.26, .02], [.4, .07], [.41, .08], [.26, .035], [.001, .035]].map(q => new T.Vector2(q[0], q[1])), 20), gBa = new T.BoxGeometry(.34, .09, .14); geos.push(gPl, gBa); c.siembra(LPl, gPl, mOroL, o => ({ e: .8 + o[4] * .7, rx: (o[4] - .5) * 1.6, rz: ((o[4] * 11) % 1 - .5) * 1.6 }), null, 1, 70); c.siembra(LBa, gBa, mOroL, o => ({ e: 1 + o[4] * .3, rx: (o[4] - .5) * .9, rz: ((o[4] * 7) % 1 - .5) * .9 }), null, 1, 70); }
      c.siembra(LM, gM, mOroM, o => ({ e: o[4] }), null, 1, 95); mJ.forEach((m, k) => c.siembra(LJ[k], gJ, m, o => ({ e: .7 + o[4] * 1.1 }), null, 1, 70)); c.siembra(LCo, gCo, mOroL, o => ({ e: .9 + o[4] * .5, rx: (o[4] - .5) * 1.1, rz: ((o[4] * 13) % 1 - .5) * 1.1 }), null, 1, 70);
      /* cofres abiertos */
      [[-.32, -8, 1.1], [.22, 9.5, -1.2], [.7, -9.5, .6]].forEach(q => { const i = iT + Math.round(q[0] * 26), o = enI(i, q[1], 0), G = grupo(o.x, 1.05, o.z, mira2(o, R.P[i]), 6, 1), A = acum(); A.caja(1.5, .85, .95, 0, .42, 0, 0, 0, 0, 1.2);  A.caja(.12, .9, 1.0, -.6, .43, 0, 0, 0, 0, .35); A.caja(.12, .9, 1.0, .6, .43, 0, 0, 0, 0, .35); G.add(A.malla(mMadC)); G.add(pieza([pz(esf(.62, 1.05, .45, .68, 10), 0xffffff, 0, .82, 0)], mOroC));
        /* v50.8 · tapa abierta de oro con herrajes y bisagras (antes un tablón negro plano) */ G.add(pieza([pz(new T.BoxGeometry(1.54, .14, 1.0), 0xc89a3a, 0, 1.2, -.62, -1.2, 0, 0), pz(new T.BoxGeometry(1.58, .05, .12), 0x6a4a1a, 0, 1.17, -.2, -1.2, 0, 0), pz(new T.CylinderGeometry(.06, .06, 1.56, 8), 0x3a2a14, 0, .86, -.5, 0, 0, Math.PI / 2)], mOroC)); });
      /* el ídolo de oro, al fondo, con ojos de rubí */
      { const i = iT + 6, o = enI(i, -R.RW[i] * .6, 0), G = grupo(o.x, .9, o.z, mira2(o, R.P[i]), 8, 1); const m = new T.Mesh(GM.o, mOroC); m.scale.setScalar(4.2); m.frustumCulled = false; G.add(m); const ge = esf(.14, 1, 1, 1, 6); geos.push(ge); [-.3, .3].forEach(x => { const e = new T.Mesh(ge, mJ[0]); e.position.set(x, 4.3, .82); G.add(e); }); c.luz(o.x, 5.5, o.z, [.7, .4, .13], 13, 2); }
      /* destellos */
      let ac = 0; ANI.push((est, dt) => { if (dt <= 0 || TES[0].distanceToSquared(est.pos) > 70 * 70) return; ac += dt * 16; while (ac > 1) { ac -= 1; const o = TES[Math.floor(Math.random() * TES.length)]; v2.set(o.x + (Math.random() - .5) * 5, .2 + Math.random() * 1.6, o.z + (Math.random() - .5) * 5); c.CHI.emite({ p: v2, w: v1.set(0, .1, 0), d: .45, g: 0, r0: .34, r1: .02, c: [3, 2.4, 1], a: 1 }); } }); }

    /* EL KRAKEN (k 33): la cabeza sale del agua a la izquierda y los tentáculos se alzan alrededor; uno azota el agua */
    { const kK = 33.05, sKk = sK(kK), iK = R.iDe(sKk), tA = tK(kK) - 5.2, tF = tK(kK) + 5.5, piel = (x, y, z, nx, ny, nz) => { const m = .5 + .5 * Math.sin(x * 3.1 + y * 2.3) * Math.sin(z * 2.7 + y); return nz > .5 ? [.4, .26, .56] : [.22 + .09 * m, .09 + .04 * m, .4 + .12 * m]; };   /* v51.2 · frente menos pastel ante la gruta oscura */
      const mK = c.objeto({ vcol: 1, cueva: 1, brillo: 1.7, lados: 1, emi: [.035, .012, .07] }), mK2 = c.objeto({ vcol: 1, brillo: 1.6, lados: 1 });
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
        ANI.push((est, dt, t, tr) => { if (!Gb.visible) return; Gb.position.y = .45 + Math.sin(tr * 1.4) * .18; Gb.rotation.y = mira(q.x, q.z, est); Gb.rotation.z = Math.sin(tr * .9) * .08; for (let i = 0; i < TB.length; i++) { const o = TB[i]; o.G.rotation.x = Math.sin(tr * 2.2 + o.f) * .35; o.G.rotation.z = Math.sin(tr * 1.6 + o.f * 2) * .3; o.G.position.y = -1.1 + Math.sin(tr * 1.1 + o.f) * .25; } }); }
      let rugio = 0, azo = 0, hund = 0; REI.push(t => { hund = t > tF + 5 ? 1 : 0; rugio = t > tA + 1 ? 1 : 0; azo = t > tK(kK) + .5 ? 1 : 0; });
      const tAz = tK(kK) - .9;
      ANI.push((est, dt, t, tr) => { const sube = ss(tA, tA + 2.6, t) * (1 - ss(tF + 1, tF + 7, t)); Gk.position.y = mz(-12, .5, sube)   /* v51.2 · se hunde despacio (7 s) en vez de desaparecer de golpe */ + Math.sin(tr * 1.1) * .25; Gk.rotation.z = Math.sin(tr * .7) * .05; Gk.rotation.y = ryC + Math.sin(tr * .5) * .12;
        const kl = sube * (1 + Math.sin(tr * 4) * .15); lK.c[0] = .75 * kl; lK.c[1] = .5 * kl; lK.c[2] = 1.0 * kl; lK2.c[0] = .4 * kl; lK2.c[1] = .3 * kl; lK2.c[2] = .7 * kl;
        if (!hund && dt > 0 && t > tF + 5 && t < tF + 9) { hund = 1; v1.set(pc.x, .05, pc.z); c.salpica(v1, 3.0, 30); chof(1.6, -.6); }   /* v51.2 · chapuzón al acabar de hundirse */
        if (!rugio && dt > 0 && t > tA + .3 && t < tA + 3) { rugio = 1; const sn = c.sonido(); if (sn) sn.rugido(-.5); v1.set(pc.x, .05, pc.z); c.salpica(v1, 3.4, 40); chof(2, -.6); }
        TEN.forEach(o => { const s2 = ss(tA + .6 + o.ret, tA + 3 + o.ret, t) * (1 - ss(tF + o.ret * .5, tF + 6 + o.ret * .5, t)); o.G.position.y = mz(-14, -1.2, s2); o.G.rotation.x = Math.sin(tr * 1.25 + o.f) * .16; o.G.rotation.z = Math.sin(tr * .95 + o.f * 2) * .14; o.G.rotation.y = o.y0;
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
    /* lianas: nacen siempre dentro de la copa de un árbol (de un punto de su propio follaje) y cuelgan con su peso, con hojas; algunas van de rama a rama en guirnalda */
    { const hp = PZ.arbol_hojas.attributes.position, bb = PZ.arbol_hojas.boundingBox, yMed = mz(bb.min.y, bb.max.y, .62), por = new Map(), NR = 3;
      const punto = (o, out) => { const e = 3.0 + o[4] * 2.6, i = Math.floor(rnd() * hp.count), x = hp.getX(i) * e, y = hp.getY(i), z = hp.getZ(i) * e, cs = Math.cos(o[3]), sn = Math.sin(o[3]); if (y > yMed) return null; return out.set(o[0] + x * cs + z * sn, o[1] - .4 + y * e, o[2] - x * sn + z * cs); };
      const celda = (x, z) => { const k = Math.floor(x / 48) + ',' + Math.floor(z / 48); if (!por.has(k)) por.set(k, { P: [], N: [], C: [], I: [], x: 0, z: 0, n: 0 }); return por.get(k); };
      /* un tallo por una lista de puntos, con hojas a los lados */
      const tallo = (pts, r, hojas) => { const B = celda(pts[0].x, pts[0].z), b0 = B.P.length / 3, vd = rr(.75, 1.15); for (let j = 0; j < pts.length; j++) { const p = pts[j], rj = r * (1 - .35 * j / (pts.length - 1)); for (let a = 0; a < NR; a++) { const an = a / NR * TAU, cx = Math.cos(an), cz = Math.sin(an); B.P.push(p.x + cx * rj, p.y, p.z + cz * rj); B.N.push(cx, 0, cz); B.C.push(.16 * vd, .2 * vd, .06 * vd); } if (j) { const u = b0 + (j - 1) * NR, w = b0 + j * NR; for (let a = 0; a < NR; a++) { const a2 = (a + 1) % NR; B.I.push(u + a, w + a, u + a2, u + a2, w + a, w + a2); } } }
        B.x += pts[0].x; B.z += pts[0].z; B.n++;
        if (hojas) for (let j = 1; j < pts.length; j++) { const p0 = pts[j - 1], p1 = pts[j], nh = Math.max(1, Math.round(p0.distanceTo(p1) / .42)); for (let h = 0; h < nh; h++) { const t = (h + rnd()) / nh, x = mz(p0.x, p1.x, t), y = mz(p0.y, p1.y, t), z = mz(p0.z, p1.z, t), an = rnd() * TAU, l = rr(.28, .5), w = l * .42, dx = Math.cos(an), dz = Math.sin(an), cae = rr(.25, .7), v0 = B.P.length / 3, vv = rr(.7, 1.25);
            B.P.push(x, y, z, x + dx * l * .5 - dz * w, y - l * .5 * cae + .03, z + dz * l * .5 + dx * w, x + dx * l, y - l * cae, z + dz * l, x + dx * l * .5 + dz * w, y - l * .5 * cae + .03, z + dz * l * .5 - dx * w); for (let q = 0; q < 4; q++) { B.N.push(dx * .3, .9, dz * .3); B.C.push(.1 * vv, (q === 2 ? .5 : .36) * vv, .06 * vv); } B.I.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); } } };
      const A = V3(0, 0, 0), B2 = V3(0, 0, 0); let nl = 0;
      ARB.forEach(o => { const fo = c.campo.de(o[0], o[2]); if (fo.d > 16) return; const n = 8 + Math.floor(rnd() * 7);
        for (let q = 0; q < n; q++) { if (!punto(o, A)) continue; const f = c.campo.de(A.x, A.z), zn = R.zona[f.i], piso = Math.max(c.suelo(A.x, A.z), zn === 2 ? ALTO : 0), yv = R.P[f.i].y; let L = Math.min(rr(2.5, 8), A.y - piso - .35); if (f.d < 3.6) L = Math.min(L, A.y - (yv + 2.7)); if (L < 1.4) continue;
          if (q % 4 === 3 && punto(o, B2) && B2.distanceTo(A) > 2.5 && B2.distanceTo(A) < 9) { /* guirnalda entre dos ramas */ const fm = c.campo.de((A.x + B2.x) / 2, (A.z + B2.z) / 2), comba = Math.min(rr(1, 2.6), Math.min(A.y, B2.y) - piso - .5, fm.d < 3.6 ? Math.min(A.y, B2.y) - (R.P[fm.i].y + 2.7) : 9); if (comba > .5) { const pts = []; for (let j = 0; j <= 7; j++) { const t = j / 7; pts.push(V3(mz(A.x, B2.x, t), mz(A.y, B2.y, t) - comba * 4 * t * (1 - t), mz(A.z, B2.z, t))); } tallo(pts, rr(.05, .085), 1); nl++; continue; } }
          const pts = [], an = rnd() * TAU, bz = rr(.1, .5), on = rr(2, 5), NS = Math.max(3, Math.round(L / 1.3)); for (let j = 0; j <= NS; j++) { const t = j / NS; pts.push(V3(A.x + Math.cos(an) * bz * Math.sin(t * on) * t, A.y - L * t, A.z + Math.sin(an) * bz * Math.sin(t * on + 1) * t)); } tallo(pts, rr(.045, .1), 1); nl++; } });
      const mLi = c.objeto({ vcol: 1, lados: 1, brillo: .5 }); por.forEach(B => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(B.C, 3)); g.setIndex(B.I); geos.push(g); const m = new T.Mesh(g, mLi); m.frustumCulled = false; c.pon(m, B.x / B.n, B.z / B.n, 48); c.alcance(80); }); }
    /* rayos de sol dorados entre los árboles */
    { const gr = new T.PlaneGeometry(1, 1); geos.push(gr); const mr = c.mat('varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', 'varying vec2 vU;void main(){float a=sin(3.14159*vU.x);a*=a*smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y);gl_FragColor=vec4(vec3(1.,.82,.45)*a*.11,1.);}', {}, { transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const pts = []; for (let n = 0; n < 26; n++) { const k = n < 20 ? rr(3.3, 9.6) : rr(35.4, 37.6); pts.push(en(k, rr(-9, 9))); } const I = new T.InstancedMesh(gr, mr, pts.length * 2); I.frustumCulled = false; I.renderOrder = 7; const sol = V3(.38, .74, -.55).normalize(), ex = V3(0, 0, 0), ez = V3(0, 0, 0), L = 30;
      pts.forEach((q, n) => { for (let j = 0; j < 2; j++) { ex.set(j ? sol.z : 1, 0, j ? -sol.x : .3).normalize(); ez.crossVectors(ex, sol).normalize(); const w = rr(2.2, 5); m4.makeBasis(ex.clone().multiplyScalar(w), sol.clone().multiplyScalar(L), ez); m4.setPosition(q.x + sol.x * L * .42, Math.max(0, q.y - 1) + sol.y * L * .42, q.z + sol.z * L * .42); I.setMatrixAt(n * 2 + j, m4); } }); W.add(I); }
    /* más cascadas a los lados de la grande */
    const salto = (a, b, w, yA, yB) => { const NL = 6, NR = 14, pos = [], uv = [], aF = [], idx = [], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l; for (let j = 0; j <= NR; j++) { const v = j / NR, f = Math.pow(v, .55), y = mz(yA, yB, v * v * (3 - 2 * v) * .35 + v * v * .65), x = a.x + dx * f, z = a.z + dz * f; for (let i = 0; i <= NL; i++) { const u = i / NL * 2 - 1, px = x + sx * u * w, pz = z + sz * u * w; pos.push(px, Math.min(y - u * u * .4, c.suelo(px, pz) + .3), pz); uv.push(i / NL, v * (yA - yB) * 1.1); aF.push(1, v > .85 ? 1 : 0); } if (j) { const a0 = (j - 1) * (NL + 1), b0 = j * (NL + 1); for (let i = 0; i < NL; i++) idx.push(a0 + i, b0 + i, a0 + i + 1, a0 + i + 1, b0 + i, b0 + i + 1); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aF', new T.Float32BufferAttribute(aF, 2)); g.setIndex(idx); geos.push(g); const m = new T.Mesh(g, c.AGUAS.cascada.material); m.renderOrder = 4; m.frustumCulled = false; c.pon(m, (a.x + b.x) / 2, (a.z + b.z) / 2, 30); const e = c.pon; return m; };
    [[-36, 10], [38, 9], [-62, 7]].forEach(q => { let a = null, b = null; for (let k = 21.2; k < 24.2; k += .04) { const p = en(k, q[0]), h = c.suelo(p.x, p.z); if (h > ALTO - 6) a = p; else if (a && h < 3 && !b) { b = p; break; } } if (!a || !b) return; const ya = c.suelo(a.x, a.z) + .3; salto(a, b, q[1], ya, Math.max(.05, c.suelo(b.x, b.z) + .1)); CAE.push(V3(b.x, .3, b.z)); });
  }

  /* ---------------------------------------------- v50.7 · fauna de las laderas ---------------------------------------------- */
  /* Manadas de modelos libres (felinos, elefantes, jirafas, cebras, rinocerontes, hipopótamos, ciervos, alces, lobos, zorros; autores en CREDITOS.md) asentadas en el relieve real:
     cada animal se apoya en las cuatro patas (altura del suelo con c.suelo, inclinado a la pendiente), solo donde se ve desde el recorrido (visual directa desde el punto más cercano de la vía),
     fuera del agua, de las construcciones y de los troncos. Una malla por celda de 100 m (todos los animales de la celda fundidos: 1 llamada), con la versión ligera para los lejanos.
     Nada aparece de golpe: el sombreado encoge a cada animal entre 170 y 225 m hasta cero antes de que la celda se oculte (alcance 250 m; v50.8 antes 205-260/290). */
  const HIL = { el: [], mo: [], ca: [] }; window.ORWILD_HIL = HIL;   /* la colina de la estación: elefantes, monos junto al templo y capibaras (los pone el bloque siguiente) */
  if (PZ.leon_0 && PZ.elefante_0) {
    const rf = c.semilla(50701), rg = (a, b) => a + (b - a) * rf();
    const ESP = { leon: [2.5, 1.0], tigre: [2.8, 1.1], guepardo: [2.0, .8], puma: [1.9, .8], pantera: [1.9, .8], elefante: [5.5, 2.4], jirafa: [1.9, 1.2], cebra: [2.4, 1.0], rinoceronte: [3.8, 1.6], hipopotamo: [3.6, 1.7],
      ciervo: [1.9, .8], alce: [3.0, 1.1], zorro: [1.0, .5], lobo: [1.5, .6], chimpance: [.5, .5], orangutan: [.7, .6], capuchino: [.9, .5] };
    const FR = {}, FL = {}; Object.keys(ESP).forEach(n => { FR[n] = []; FL[n] = []; for (let k = 0; PZ[n + '_' + k]; k++) FR[n].push(PZ[n + '_' + k]); for (let k = 0; PZ[n + 'L_' + k]; k++) FL[n].push(PZ[n + 'L_' + k]); if (!FL[n].length) FL[n] = FR[n]; FR[n].forEach(suaviza); FL[n].forEach(suaviza); });
    /* v50.9 · el color horneado de varias especies sale casi negro en lineal (elefante .12, hipopótamo .11, rinoceronte .08, pantera .02): cada una lleva su tinte, para que se lean como animal y no como bloque oscuro */
    const TIN_FA = { elefante: [2.9, 2.8, 2.7], hipopotamo: [3.1, 2.5, 2.5], rinoceronte: [3.2, 3.1, 3.0], pantera: [3.4, 3.6, 4.4], capuchino: [2.6, 2.4, 2.2], orangutan: [2.2, 2.0, 1.8], chimpance: [1.8, 1.7, 1.6], tigre: [1.2, 1.2, 1.2], leon: [1.2, 1.2, 1.2], cebra: [1.6, 1.6, 1.6], lobo: [1.8, 1.8, 1.8], alce: [2.0, 1.9, 1.8], ciervo: [1.7, 1.6, 1.5], zorro: [1.6, 1.5, 1.5] }, MFA = {};
    /* v52.5 · animación de reposo en el sombreador (coste casi nulo): respira, mueve la cabeza y la cola; el desfase sale de la posición de cada animal. anima = [centro z, medio largo, altura] de la especie */
    const anim = nom => { const g = FR[nom][0]; if (!g) return null; g.computeBoundingBox(); const b = g.boundingBox; return [(b.min.z + b.max.z) / 2, Math.max(.2, (b.max.z - b.min.z) / 2), Math.max(.2, b.max.y)]; };
    const matFa = nom => MFA[nom] || (MFA[nom] = c.objeto(Object.assign({}, mPielX, { brillo: .25 }, TIN_FA[nom] ? { tinte: TIN_FA[nom] } : {}, { anima: anim(nom) })));
    const COLOC = [], OCUP = [];   /* animales ya puestos: [x, z, radio] */
    const pdt = (x, z) => { for (let i = 0; i < ARBT.length; i++) if (Math.abs(ARBT[i][0] - x) < 4 && Math.abs(ARBT[i][2] - z) < 4) return true; return false; };
    const libreA = (x, z, r) => { for (let i = 0; i < OCUP.length; i++) { const q = OCUP[i]; if (Math.hypot(x - q[0], z - q[1]) < q[2] + r) return false; } return true; };
    /* ¿se ve el punto desde la vía? (rayo contra el relieve desde el punto de la vía más cercano y los de 14 m a cada lado) */
    const veo = (x, y, z, i) => { for (const di of [0, -5, 5]) { const j = cl(i + di, 0, R.N - 1), P = R.P[j]; let ok = true; for (let s = 1; s < 10 && ok; s++) { const t = s / 10; if (c.suelo(mz(P.x, x, t), mz(P.z, z, t)) > mz(P.y, y + 1.2, t) + .25) ok = false; } if (ok) return true; } return false; };
    const apto = (x, z, hab) => { const h = c.suelo(x, z); if (h < .35 || c.marDe(x, z) > .02) return null; const f = c.campo.de(x, z), zn = R.zona[f.i]; if (zn >= 4 || R.dentro[f.i] > 0 || !libre(x, z, 4) || Math.hypot(x, z - 16) < 85) return null;   /* nada pegado a la estación */
      const pe = pend(x, z), d = f.d, an = R.ancho[f.i];
      if (hab === 'agua') { if ((zn !== 1 && zn !== 2) || d < an * 1.12 + 2.8 || d > an * 1.12 + 16 || pe > .4 || (zn === 1 ? h > 3.5 : h < ALTO - 1 || h > ALTO + 5)) return null; }
      else if (hab === 'llano') { if (pe > .3 || h > 46 || d < 26 || d > 235) return null; }
      else if (pe > .6 || h < 3 || d < 24 || d > 235) return null;
      if (zn === 2 && hab !== 'agua' && h < ALTO + 1) return null;
      return { h, d, i: f.i, pe }; };
    /* pone un animal: lo apoya con cuatro muestras de suelo, lo inclina a la pendiente y lo apunta para la comprobación de suelo */
    const coloca = (nom, x, z, ry, e, hab, cielo) => { const S = ESP[nom], L = S[0] * e * .42, A = S[1] * e * .4, sn = Math.sin(ry), cs = Math.cos(ry); if (cielo === undefined && !apto(x, z, hab)) return null;
      const P = [[x + sn * L, z + cs * L], [x - sn * L, z - cs * L], [x + cs * A, z - sn * A], [x - cs * A, z + sn * A]], H = P.map(q => c.suelo(q[0], q[1])), h0 = c.suelo(x, z), mn = Math.min(h0, ...H), mx = Math.max(h0, ...H);
      if (mn < .3 || mx - mn > .8 * e + .3) return null; for (let i = 0; i < P.length; i++) if (c.marDe(P[i][0], P[i][1]) > .02) return null; if (pdt(x, z) || !libreA(x, z, Math.max(L, A) * .9)) return null;
      const f = c.campo.de(x, z), y = (H[0] + H[1] + H[2] + H[3]) / 4 - .03 * e, pit = cl(Math.atan2(H[0] - H[1], 2 * L), -.45, .45), rol = cl(Math.atan2(H[2] - H[3], 2 * A), -.45, .45);
      if (cielo !== 1 && !veo(x, y, z, f.i)) return null;
      eu.set(-pit, ry, rol, 'YXZ'); q1.setFromEuler(eu); m4.compose(v1.set(x, y, z), q1, v2.set(e, e, e));
      const lejos = f.d > 110, fr = lejos ? FL[nom] : FR[nom], kf = Math.floor(rf() * fr.length), g = fr[kf];
      COLOC.push({ g, nom, kf, lejos, e, m: m4.clone(), q: q1.clone(), x, y, z }); OCUP.push([x, z, Math.max(L, A) * .9]);
      const pies = [[-A, -L], [A, -L], [A, L], [-A, L]].map(q => { const w = v3.set(q[0] / e * e, 0, q[1]).applyMatrix4(m4); return [w.x, w.y, w.z]; });
      apunta(nom, x, y, z, A, pies); if (S[0] * e > 1.4) c.sombra(x, z, S[0] * e * .55, .32); return { x, y, z }; };
    /* manadas: [especie, cuántas manadas, animales por manada, hábitat, escala] */
    /* v52.5 · menos animales por tramo: manadas de 1-3 (antes hasta 7), menos manadas y separadas ≥ 30 m entre sí (PAC); el resto «LEJ» va lejos, entre los árboles */
    const PAC = [], sola = (x, z, d) => PAC.every(p => Math.hypot(p[0] - x, p[1] - z) > d);
    const MAN = [['elefante', 5, [1, 2], 'llano', [.85, 1.2]], ['jirafa', 4, [1, 3], 'llano', [.85, 1.15]], ['cebra', 5, [2, 3], 'llano', [.9, 1.1]], ['ciervo', 5, [1, 3], 'llano', [.9, 1.15]], ['alce', 3, [1, 2], 'monte', [.9, 1.15]],
      ['rinoceronte', 4, [1, 2], 'llano', [.9, 1.15]], ['hipopotamo', 5, [1, 3], 'agua', [.9, 1.15]], ['leon', 4, [1, 2], 'monte', [.9, 1.15]], ['tigre', 4, [1, 2], 'monte', [.9, 1.15]], ['guepardo', 3, [1, 2], 'llano', [.9, 1.1]],
      ['puma', 3, [1, 1], 'monte', [.9, 1.15]], ['pantera', 3, [1, 1], 'monte', [.9, 1.15]], ['lobo', 3, [1, 3], 'monte', [.9, 1.1]], ['zorro', 3, [1, 2], 'llano', [.9, 1.1]]];
    MAN.forEach(q => { const nom = q[0]; for (let mn = 0, ok = 0; mn < q[1] * 400 && ok < q[1]; mn++) { const x = mz(TG.X0 + 8, XA - 8, rf()), z = mz(TG.Z0 + 8, ZA - 8, rf()); if (!apto(x, z, q[3]) || !sola(x, z, 30)) continue; const n = Math.round(mz(q[2][0], q[2][1] + .49, rf())), ry0 = rf() * TAU; let ponidos = 0;
        for (let t = 0; t < n * 12 && ponidos < n; t++) { const rad = 2 + Math.sqrt(rf()) * (3 + n * 1.5), a = rf() * TAU; if (coloca(nom, x + Math.cos(a) * rad, z + Math.sin(a) * rad, ry0 + rg(-.8, .8), rg(q[4][0], q[4][1]), q[3])) ponidos++; } if (ponidos) { ok++; PAC.push([x, z]); } } });
    /* v50.9 · más animales a la vista en los rápidos de la meseta (96-120 s) y en la bahía (134-157 s): manadas puestas a 4-40 m del agua (en la bahía, en la playa lejana), por la ribera de cada tramo; entran por la misma comprobación de vista, suelo y árboles */
    { const CER = [['hipopotamo', 2, [1, 2], 15.8, 21.1, 4, 20, 'agua'], ['rinoceronte', 2, [1, 2], 15.8, 21.1, 5, 30, 'llano'], ['elefante', 1, [1, 2], 15.8, 21.1, 8, 40, 'llano'], ['cebra', 2, [2, 3], 15.8, 21.1, 6, 36, 'llano'], ['ciervo', 2, [1, 3], 15.8, 21.1, 5, 32, 'llano'], ['jirafa', 1, [1, 2], 15.8, 21.1, 8, 40, 'llano'],
        ['elefante', 2, [1, 2], 26.4, 29.4, 6, 80, 'llano'], ['cebra', 2, [2, 3], 26.4, 29.4, 6, 80, 'llano'], ['jirafa', 2, [1, 2], 26.4, 29.4, 6, 80, 'llano'], ['rinoceronte', 1, [1, 2], 26.4, 29.4, 6, 80, 'llano'], ['hipopotamo', 2, [1, 2], 26.4, 29.4, 3, 30, 'agua'], ['ciervo', 1, [1, 3], 26.4, 29.4, 6, 80, 'llano'],
        /* v52.5 · LEJOS: a 40-90 m del agua, entre los árboles (profundidad: se ven pequeños y a medias tras la vegetación), por todo el recorrido */
        ['elefante', 3, [1, 2], 3, 12, 40, 90, 'llano'], ['jirafa', 3, [1, 2], 3, 12, 40, 90, 'llano'], ['cebra', 3, [2, 3], 12, 21, 40, 90, 'llano'], ['ciervo', 3, [1, 3], 3, 12, 40, 90, 'llano'], ['elefante', 3, [1, 2], 21, 33, 40, 90, 'llano'], ['rinoceronte', 2, [1, 2], 21, 33, 40, 90, 'llano'],
        ['cebra', 2, [2, 3], 21, 33, 40, 90, 'llano'], ['jirafa', 2, [1, 2], 21, 33, 40, 90, 'llano'], ['ciervo', 2, [1, 3], 21, 33, 40, 90, 'llano'], ['hipopotamo', 2, [1, 2], 3, 12, 40, 90, 'agua']];
      CER.forEach(q => { for (let mn = 0, ok = 0; mn < 500 && ok < q[1]; mn++) { const k = mz(q[3], q[4], rf()), i = R.iDe(sK(k)), sd = rf() < .5 ? -1 : 1, an = R.ancho[i] * 1.12, x0 = en(k, sd * (an + rg(q[5], q[6]))); if (!sola(x0.x, x0.z, 30)) continue; if (!apto(x0.x, x0.z, q[7] === 'agua' ? 'agua' : 'llano')) { const h = c.suelo(x0.x, x0.z), f = c.campo.de(x0.x, x0.z), zn = R.zona[f.i]; if (h < .35 || c.marDe(x0.x, x0.z) > .02 || zn >= 4 || R.dentro[f.i] > 0 || !libre(x0.x, x0.z, 4) || pend(x0.x, x0.z) > .45 || (zn === 2 && h < ALTO + .5) || (zn !== 1 && zn !== 2)) continue; }
          const n = Math.round(mz(q[2][0], q[2][1] + .49, rf())), ry0 = rf() * TAU; let ponidos = 0;
          for (let t = 0; t < n * 12 && ponidos < n; t++) { const rad = 2 + Math.sqrt(rf()) * (3 + n * 1.5), a = rf() * TAU; if (coloca(q[0], x0.x + Math.cos(a) * rad, x0.z + Math.sin(a) * rad, ry0 + rg(-.8, .8), rg(.95, 1.25), q[7], 2)) ponidos++; } if (ponidos) { ok++; PAC.push([x0.x, x0.z]); } } }); }
    /* la colina de la estación (arriba a la izquierda, junto al templo): elefantes de lejos y monos; se buscan sitios con vista desde el andén */
    { const iE = R.iDe(sK(0)), tp = en(36.3, -30), L0 = [];
      /* v50.8 · ningún árbol en el rayo desde el andén (antes los elefantes quedaban detrás de un tronco y no se veían nunca) */ const claro = (x, z, i) => { const P = R.P[i], dx = x - P.x, dz = z - P.z, L2 = dx * dx + dz * dz; for (let k = 0; k < ARBT.length; k++) { const t = ARBT[k], ex = t[0] - P.x, ez = t[2] - P.z, u = (ex * dx + ez * dz) / L2; if (u < .02 || u > 1.02) continue; if (Math.hypot(ex - dx * u, ez - dz * u) < 1.6) return false; } return true; };
      for (let x = -130; x <= -18; x += 2) for (let z = -20; z <= 70; z += 2) { const h0 = c.suelo(x, z), a = h0 > 2 && c.marDe(x, z) <= .02 && libre(x, z, 4) ? { h: h0, pe: pend(x, z) } : null; if (!a || a.pe > .6) continue; const d = Math.hypot(x - 0, z - 16); if (d < 16 || d > 140) continue; if (!veo(x, a.h, z, iE) && !veo(x, a.h, z, R.iDe(sK(36.8)))) continue; if (!claro(x, z, iE) || !claro(x, z, R.iDe(sK(36.8)))) continue; L0.push([x, z, a.h, d]); }
      /* v50.9 · la manada va a unos 40 m a la izquierda del andén, algo hacia atrás (se ve al mirar a la izquierda desde la barca parada y de frente al acercarse por la vuelta) */
      const L1 = L0.slice(); L0.sort((u, w) => Math.hypot(u[0] + 40, u[1] - 32) - Math.hypot(w[0] + 40, w[1] - 32)); L1.sort((u, w) => Math.hypot(u[0] + 27, u[1] - 14) - Math.hypot(w[0] + 27, w[1] - 14));
      /* v52.5 · elefantes: solo dos desde el andén y lejos el uno del otro (≥ 28 m entre sí; antes cuatro apiñados) */
      for (let i = 0; i < L0.length && HIL.el.length < 2; i++) { const q = L0[i]; if (!libreA(q[0], q[1], 12) || HIL.el.some(o => Math.hypot(o.x - q[0], o.z - q[1]) < 28)) continue; const ry0 = rg(.3, 2.2);
        for (let t = 0; t < 20; t++) { const a = rf() * TAU, rad = rf() * 4, r = coloca('elefante', q[0] + Math.cos(a) * rad, q[1] + Math.sin(a) * rad, ry0 + rg(-.7, .7), rg(1.25, 1.55), 'monte', 1); if (r) { HIL.el.push(r); break; } } }
      /* monos junto al templo: en la hierba al pie, del lado de la colina */
      const MO = ['chimpance', 'orangutan', 'capuchino'];   /* v52.5 · tres monos (antes siete), cada uno a ≥ 9 m de cualquier otro animal y de los otros monos */
      /* v50.9 · los monos van a los sitios con vista desde el andén (L0), cerca de los elefantes */
      for (let t = 0; t < 600 && HIL.mo.length < MO.length && L1.length; t++) { const q = L1[Math.floor(rf() * Math.min(L1.length, 200))], a = rf() * TAU, rad = 1 + rf() * 5, r = !libreA(q[0], q[1], 9) ? null : coloca(MO[HIL.mo.length], q[0] + Math.cos(a) * rad, q[1] + Math.sin(a) * rad, rf() * TAU, rg(2.0, 2.6), 'monte', 1); if (r) HIL.mo.push(r); }
      /* capibaras (los de la orilla de la estación se mudan aquí) */
      for (let t = 0; t < 400 && HIL.ca.length < 4; t++) { const a = rg(Math.PI * .6, Math.PI * 1.5), rad = rg(22, 40), x = tp.x + Math.cos(a) * rad, z = tp.z + Math.sin(a) * rad, ap = apto(x, z, 'llano'); if (!ap || ap.pe > .25) continue; if (HIL.ca.some(q => Math.hypot(q.x - x, q.z - z) < 3)) continue; HIL.ca.push({ x, y: c.suelo(x, z), z }); } }
    /* v50.9 · siembra dinámica por instancias (antes: una malla fundida por celda de 100 m, siempre entera). Cerca (hasta 60 m) el modelo completo; de 60 a 250 m el ligero de la especie
       (240-300 triángulos), que a partir de 170 m encoge hasta cero (sin saltos). Solo se pintan los que quedan delante de quien mira. */
    { const lf = new Map(), ll = new Map(), gN = new Map(), add = (mp, g, o) => { if (!mp.has(g)) mp.set(g, []); gN.set(g, o.nom); mp.get(g).push([o.x, o.y, o.z, 0, 0, o.m, o.e]); }, fm = o => ({ m: o[5], e: o[6] });
      COLOC.forEach(o => { if (!o.lejos) add(lf, o.g, o); add(ll, FL[o.nom][0], o); });
      lf.forEach((l, g) => c.siembra(l, g, matFa(gN.get(g)), fm, null, 0, 60, 0, 0, 0)); ll.forEach((l, g) => c.siembra(l, g, matFa(gN.get(g)), fm, null, 0, 250, 0, 60, 80)); }
  }

  /* ---------------------------------------------- la vuelta al embarcadero ---------------------------------------------- */
  { const A = acum(); let n = 0; for (let k = 35.35; k < 37.5; k += .3, n++) { const sx = n % 2 ? 1 : -1, q = en(k, sx * 3.5), y = c.suelo(q.x, q.z); antorcha(A, q.x, y - .2, q.z, 2.5); } const pm = en(36.4, 0); c.pon(A.malla(mMadO), pm.x, pm.z, 70);
    /* capibaras a la orilla del camino: levantan la cabeza al pasar */
    const gCa = c.fusion(T, K, [pz(esf(.34, 1, .95, 1.75), 0x8a5a2c, 0, .44, 0), pz(esf(.2, 1, 1, 1.35), 0x8a5a2c, 0, .7, .62), pz(esf(.11, 1.2, .9, 1), 0x4a2e16, 0, .66, .88), pz(esf(.05, 1, 1, 1, 6), 0x3a220e, -.13, .86, .5), pz(esf(.05, 1, 1, 1, 6), 0x3a220e, .13, .86, .5), pz(esf(.028, 1, 1, 1, 5), 0x111111, -.14, .76, .74), pz(esf(.028, 1, 1, 1, 5), 0x111111, .14, .76, .74)].concat([[-1, -1], [1, -1], [-1, 1], [1, 1]].map(q => pz(new T.CylinderGeometry(.07, .06, .3, 6), 0x6a4420, q[0] * .2, .13, q[1] * .34)))); geos.push(gCa);
    const CA = [[36.25, -6.5, 1], [36.3, -7.6, .7], [36.36, -6.9, .6], [37.25, 6.5, 1], [5.05, -9.6, .95], [5.1, -10.4, .65]].map((q, i) => { const hp = HIL.ca[i], p = hp || en(q[0], q[1]), m = new T.Mesh(gCa, mCol2); m.position.set(p.x, Math.max(.02, c.suelo(p.x, p.z)), p.z); m.scale.setScalar(q[2] * 1.25); c.pon(m, p.x, p.z, 6); apunta('capibara', m.position.x, m.position.y, m.position.z, .35 * q[2]); return { m, f: rnd() * 6 }; });   /* v50.7 · se mudan a la colina de la estación (HIL.ca) */
    ANI.push((est, dt, t, tr) => CA.forEach(o => { if (!o.m.visible) return; const d = Math.hypot(est.pos.x - o.m.position.x, est.pos.z - o.m.position.z), a = mira(o.m.position.x, o.m.position.z, est); o.m.rotation.y += ((d < 26 ? a : a + 1.2) - o.m.rotation.y) * Math.min(1, dt * 2); o.m.rotation.x = d < 26 ? -.12 : Math.sin(tr * .8 + o.f) * .05 + .08; }));
    posado(en(36.9, 3.6).x, c.suelo(en(36.9, 3.6).x, en(36.9, 3.6).z) + 2.78, en(36.9, 3.6).z, 2, VERDE, 1.3); }

  return {
    avanza(est, dt, t, tr, B) { for (let i = 0; i < ANI.length; i++) ANI[i](est, dt, t, tr, B); },
    reinicia(t) { REI.forEach(f => f(t)); },
    quita() { window.ORWILD_PZ = window.ORWILD_FAUNA = window.ORWILD_HIL = null; }   /* v52.0 · sin globales colgando tras el viaje */
  };
};
