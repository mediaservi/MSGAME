/* MSGAME · OnRide · DINO SKY · la vida del valle · mediaservi.com · GPL-3.0
   Parte «vida» de onride-dinosky.js: el Pteranodon que te lleva (con su montura y Mevi sentada a tu lado), la bandada que vuela contigo, los Braquiosaurios del
   Árbol Milenario y de la laguna, la manada de Triceratops, los Anquilosaurios que beben en el río y el T-Rex dormilón del cañón. Los modelos son propios
   (packs/onride/dinosky/*.glb, con esqueleto) y se mueven por huesos, sin clips: aleteo, paso, cuello, cola, respiración. El sonido se sintetiza aquí. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const P = ORMUNDOS.dinoskyPartes = ORMUNDOS.dinoskyPartes || {};
  /* claros: donde pacen los dinosaurios no se siembran árboles (x, z, radio) */
  P.claros = [[4, -65, 38], [84, -50, 17], [-15, 70, 13], [125, 32, 12], [151, 62, 8], [-120, 26, 16], [-34, 145, 8]];
  const ESC = { brachio: 3.8, trike: 2.2, trex: 5.5, anky: 2.0, ptero: 1, ptero_l: 1, montura: 1, brachio_l: 3.8, trike_l: 2.2, anky_l: 2.0 };

  P.vida = async function (c) {
    const T = c.T, W = c.W, C = c.C, R = c.R, GL = c.GL, alto = c.alto, LUG = c.LUG, cl = c.cl, mz = c.mz, ss = c.ss, TAU = Math.PI * 2, B = c.B, UG = c.UG;
    const rnd = c.semilla(424242), rr = (a, b) => a + (b - a) * rnd(), V3 = (x, y, z) => new T.Vector3(x, y, z), eu = new T.Euler(), qt = new T.Quaternion(), v1 = V3(0, 0, 0), v2 = V3(0, 0, 0);
    let fin = false;

    /* ================= modelos ================= */
    const MODS = {};
    const modelo = id => MODS[id] || (MODS[id] = Promise.all([c.carga.buf(B + id + '.glb'), c.carga.ktx(B + id + '/color.ktx2', true), c.carga.ktx(B + id + '/normal.ktx2', false), c.carga.ktx(B + id + '/orm.ktx2', false)]).then(([buf, col, nor, orm]) => {
      [col, nor, orm].forEach(t => { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; }); const mat = c.matStd(new T.MeshStandardMaterial({ map: col, normalMap: nor, roughnessMap: orm, metalnessMap: orm, aoMap: orm, aoMapIntensity: .9, metalness: 1, roughness: 1 })); c.tira.push(mat); return { buf, mat }; }).catch(e => { delete MODS[id]; throw e; }));
    async function criatura(id) { const m = await modelo(id), g = await c.carga.glbDe(m.buf), o = g.scene, H = {}, rest = {}; let malla = null;
      o.traverse(x => { if (x.isMesh) { x.material = m.mat; malla = x; const ge = x.geometry; if (!ge.attributes.uv2 && ge.attributes.uv) ge.setAttribute('uv2', ge.attributes.uv); if (!ge.boundingSphere) ge.computeBoundingSphere(); ge.boundingSphere.radius *= 1.35; } if (x.isBone) { H[x.name] = x; rest[x.name] = x.quaternion.clone(); } });
      /* los modelos adoptados traen la cadena con otros tramos: mismos gestos con el hueso equivalente */
      [['cuello', 'cuello1'], ['cuello1', 'cuello'], ['maza', 'cola4'], ['maza', 'cola3'], ['cola3', 'cola2'], ['pecho', 'raiz']].forEach(([n, de]) => { if (!H[n] && H[de]) { H[n] = H[de]; rest[n] = rest[de]; } });
      const gira = (n, x, y, z) => { const b = H[n]; if (b) b.quaternion.copy(rest[n]).multiply(qt.setFromEuler(eu.set(x || 0, y || 0, z || 0))); };
      return { o, H, gira, malla, esc: ESC[id] || 1 }; }

    /* ================= sombra de contacto: un óvalo blando pegado al suelo, alargado hacia donde no da el sol ================= */
    const mSom = c.sm({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      vertexShader: 'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: GL + 'varying vec2 vU;varying vec3 vP;void main(){float r=length(vU*2.-1.);float a=smoothstep(1.,.2,r)*.62*(1.-uCueva)*mix(1.,.75,uTarde);vec3 v=vP-uCam;float d=length(v);a*=exp(-d*d*uFogD*uFogD);gl_FragColor=vec4(.0,.022,.02,a);}' });
    function sombraNueva() { const N = 5, g = new T.BufferGeometry(), pos = new Float32Array(N * N * 3), uv = [], idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) uv.push(i / (N - 1), j / (N - 1));
      for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      const m = new T.Mesh(g, mSom); m.frustumCulled = false; m.renderOrder = 2; W.add(m); return { m, pos, N }; }
    function sombraPon(s, x, z, rad, altura) { const sol = UG.uSol.value, lh = Math.hypot(sol.x, sol.z) || 1, L = Math.min(altura * lh / Math.max(sol.y, .12), altura * 2.6), dx = -sol.x / lh, dz = -sol.z / lh, cx = x + dx * L * .5, cz = z + dz * L * .5, a = rad + L * .5, b = rad, N = s.N;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / (N - 1) * 2 - 1, v = j / (N - 1) * 2 - 1, px = cx + dx * a * u - dz * b * v, pz = cz + dz * a * u + dx * b * v, k = (j * N + i) * 3; s.pos[k] = px; s.pos[k + 1] = alto(px, pz) + .1; s.pos[k + 2] = pz; }
      s.m.geometry.attributes.position.needsUpdate = true; }

    /* asienta un animal en el suelo de verdad: altura y cabeceo según lo que pisan sus cuatro patas */
    function asienta(d) { const e = d.esc, hx = d.pie[0] * e, hz = d.pie[1] * e, cs = Math.cos(d.rumbo), sn = Math.sin(d.rumbo), h = (lx, lz) => alto(d.x + lx * cs + lz * sn, d.z - lx * sn + lz * cs);
      const a = h(hx, hz), b = h(-hx, hz), f = h(hx, -hz), g = h(-hx, -hz); d.G.position.set(d.x, (a + b + f + g) / 4 - .03 * e + (d.dy || 0), d.z); d.G.rotation.set(Math.atan2((f + g - a - b) / 2, 2 * hz), d.rumbo, Math.atan2((a + f - b - g) / 2, 2 * hx), 'YXZ'); }

    const animales = [];
    const QK = window.ORQ && ORQ.gafas ? .55 : 1;
    async function pon(tipo, x, z, rumbo, k, modo, o) { const cr = await criatura(tipo), crB = tipo === 'trex' ? null : await criatura(tipo + '_l').catch(() => null); if (fin) return null; const G = new T.Group(); G.add(cr.o); if (crB) { G.add(crB.o); crB.o.visible = false; crB.malla.frustumCulled = true; } W.add(G); const esc = cr.esc * (k || 1); G.scale.setScalar(esc); cr.malla.frustumCulled = true;
      const d = Object.assign({ tipo, cr, crA: cr, crB, lo: false, G, x, z, x0: x, z0: z, rumbo, esc, modo, fase: rnd() * TAU, pie: { brachio: [.42, .6], trike: [.42, .55], anky: [.55, .55], trex: [.52, .3] }[tipo], alt: { brachio: 2.4, trike: 1.9, anky: 1.25, trex: 2.6 }[tipo] * esc, rad: { brachio: 1.5, trike: 1.25, anky: 1.3, trex: 1.5 }[tipo] * esc, som: sombraNueva(), solK: -1 }, o || {});
      asienta(d); animales.push(d); return d; }

    /* ---------- gestos por huesos ---------- */
    const cola = (g, t, n, a, w, f) => { for (let i = 0; i < n.length; i++) g(n[i], 0, a * (1 + i * .35) * Math.sin(t * w + f - i * .7), 0); };
    /* paso de cuadrúpedo: secuencia lateral; devuelve la amplitud para que el cuerpo acompañe */
    function paso(d, t, amp, T0) { const g = d.cr.gira, w = TAU / T0, f = [['pata_t1L', 'pata_t2L', 0], ['pata_d1L', 'pata_d2L', .25], ['pata_t1R', 'pata_t2R', .5], ['pata_d1R', 'pata_d2R', .75]];
      f.forEach(([a, b, ph]) => { const q = t * w + ph * TAU, s = Math.sin(q), sube = Math.max(0, Math.cos(q)); g(a, amp * s + amp * .25 * sube, 0, 0); g(b, -amp * 1.5 * sube * (a.indexOf('_t') > 0 ? -1 : 1) * .6 - (a.indexOf('_t') > 0 ? 0 : amp * .2 * sube), 0, 0); });
      d.cr.H.raiz.position.y = d.raizY + Math.sin(t * w * 2) * .012 * amp / .3; g('raiz', 0, 0, Math.sin(t * w) * .03 * amp / .3); }
    function quieto(d) { const g = d.cr.gira; ['pata_t1L', 'pata_t2L', 'pata_d1L', 'pata_d2L', 'pata_t1R', 'pata_t2R', 'pata_d1R', 'pata_d2R'].forEach(n => g(n, 0, 0, 0)); }
    const GESTO = {
      brachio(d, t, dt, tt) { const g = d.cr.gira, f = d.fase, resp = Math.sin(t * .8 + f);
        if (d.modo === 'bebe') { const s = .5 + .5 * Math.sin(t * .22 + f), b = ss(.25, .75, s); g('cuello1', mz(-.1, -.72, b), .05 * Math.sin(t * .3 + f), 0); g('cuello2', mz(-.05, -.6, b), 0, 0); g('cuello3', mz(0, -.45, b), 0, 0); g('cabeza', mz(-.1, .75, b) + .04 * Math.sin(t * 3), .1 * Math.sin(t * .5), 0); }
        else { const mir = ss(.6, .9, Math.sin(t * .17 + f) * .5 + .5); g('cuello1', .1 + .07 * Math.sin(t * .45 + f) - .12 * mir, .1 * Math.sin(t * .27 + f) + d.mira * .25 * mir, 0); g('cuello2', .06 * Math.sin(t * .45 + f + .8) - .1 * mir, .08 * Math.sin(t * .31 + f) + d.mira * .3 * mir, 0); g('cuello3', .08 * Math.sin(t * .6 + f), d.mira * .3 * mir, 0); g('cabeza', -.2 + .07 * Math.sin(t * 4.6) * (1 - mir) - .15 * mir, .12 * Math.sin(t * .4 + f) + d.mira * .3 * mir, 0); }
        cola(g, t, ['cola1', 'cola2', 'cola3'], .13, .55, f); g('pecho', 0, 0, 0); d.cr.H.pecho.scale.set(1 + .012 * resp, 1 + .012 * resp, 1);
        if (d.anda) { const k = d.anda(tt); d.x = d.x0 + d.dir[0] * k.s; d.z = d.z0 + d.dir[1] * k.s; if (k.a > .01) paso(d, t, .2 * k.a, 4.2); else quieto(d); asienta(d); } },
      trike(d, t, dt, tt) { const g = d.cr.gira, f = d.fase; let pace = 1;
        if (d.anda) { const k = d.anda(tt); d.x = d.x0 + d.dir[0] * k.s; d.z = d.z0 + d.dir[1] * k.s; pace = 1 - k.a; if (k.a > .01) paso(d, t + f, .26 * k.a, d.T0 || 2.5); else quieto(d); asienta(d); }
        const mir = ss(.55, .85, Math.sin(t * .21 + f) * .5 + .5), baja = pace * (1 - mir);
        g('cuello', -.3 * baja + .06 * Math.sin(t * .7 + f), d.mira * .3 * mir + .05 * Math.sin(t * .5 + f), 0); g('cabeza', -.28 * baja + .05 * Math.sin(t * 4.2 + f) * baja + .1 * mir, d.mira * .35 * mir, .04 * Math.sin(t * 2.1 + f) * baja); g('mandibula', -(.06 + .08 * (.5 + .5 * Math.sin(t * 4.2 + f))) * (baja + .3 * mir), 0, 0);
        cola(g, t, ['cola1', 'cola2'], .16, .9, f); const resp = Math.sin(t * 1.1 + f); d.cr.H.pecho.scale.set(1 + .012 * resp, 1 + .012 * resp, 1); },
      anky(d, t) { const g = d.cr.gira, f = d.fase, bebe = ss(.3, .7, Math.sin(t * .25 + f) * .5 + .5); g('pecho', -.05 * bebe, 0, 0); g('cabeza', -.3 * bebe + .04 * Math.sin(t * 3.4 + f) * bebe, .18 * Math.sin(t * .4 + f) * (1 - bebe), 0);
        g('cola1', 0, .26 * Math.sin(t * 1.0 + f), 0); g('cola2', 0, .34 * Math.sin(t * 1.0 + f - .6), 0); g('maza', 0, .3 * Math.sin(t * 1.0 + f - 1.2), 0); const resp = Math.sin(t * 1.0 + f); d.cr.H.pecho.scale.set(1 + .012 * resp, 1 + .012 * resp, 1); },
      /* el guardián del corral: de pie, sigue al pasajero con el cuerpo, da dos pisotones y ruge por encima de la empalizada */
      trex(d, t) { const g = d.cr.gira, resp = Math.sin(t * .85), k = d.despierta || 0, b = d.boca || 0, pis = Math.sin(t * 2.4) * k * (1 - b);
        d.G.rotation.y += ((d.rum || 0) - d.G.rotation.y) * .06; d.cr.H.pecho.scale.set(1 + .025 * resp, 1 + .03 * resp, 1);
        g('raiz', -.05 * k - .16 * b, .05 * Math.sin(t * .5), .03 * pis); g('pecho', .02 * resp - .1 * b, 0, 0);
        g('cuello', .1 * k + .32 * b + .02 * resp, .1 * Math.sin(t * .45) * (1 - b), 0); g('cabeza', .06 * k + .3 * b, .1 * Math.sin(t * .6) * (1 - b) + .09 * Math.sin(t * 11) * b, .07 * Math.sin(t * 9) * b);
        g('mandibula', -(.05 + .05 * Math.max(0, resp)) - .7 * b, 0, 0); g('brazoL', .25 * Math.sin(t * 3.1) * (.3 + b), 0, 0); g('brazoR', .25 * Math.sin(t * 3.1 + 1.6) * (.3 + b), 0, 0);
        g('pata1L', .14 * Math.max(0, pis), 0, 0); g('pata2L', -.2 * Math.max(0, pis), 0, 0); g('pata1R', .14 * Math.max(0, -pis), 0, 0); g('pata2R', -.2 * Math.max(0, -pis), 0, 0);
        g('cola1', .05 * b, .1 * Math.sin(t * .7), 0); g('cola2', .06 * b, .14 * Math.sin(t * .7 - .7), 0); g('cola3', 0, .18 * Math.sin(t * .7 - 1.4) + .1 * b * Math.sin(t * 6), 0); g('cola4', 0, .22 * Math.sin(t * .7 - 2.1) + .2 * b * Math.sin(t * 6 - .8), 0); }
    };

    /* ================= el reparto ================= */
    const tPrado = R.tDe(402), tArbol = R.tDe(250), haciaXZ = (x, z, ox, oz) => Math.atan2(-(ox - x), -(oz - z));
    const camina = (t0, v, antes, despues) => tt => { const u = cl(tt - t0, -antes, despues); return { s: v * u, a: ss(-antes, -antes + 1.5, tt - t0) * (1 - ss(despues - 1.5, despues, tt - t0)) }; };
    const AX = LUG.arbol[0], AZ = LUG.arbol[1];
    const lista = await Promise.all([
      pon('brachio', -137.5, -22, haciaXZ(-137.5, -22, AX, AZ) + .25, 1, 'come', { mira: -1 }),
      pon('brachio', -103, -31, haciaXZ(-103, -31, AX, AZ) - .2, .92, 'come', { mira: 1 }),
      pon('brachio', -129, -40, haciaXZ(-129, -40, -100, -52), .5, 'come', { mira: 1, anda: camina(tArbol + 4, .55, 16, 14), dir: [.92, -.38] }),
      pon('brachio', -14, 69, haciaXZ(-14, 69, LUG.lago[0], LUG.lago[1]), 1.05, 'bebe', { mira: 0 }),
      pon('trike', -20, -62, -Math.PI / 2, 1, 'pace', { mira: -1, anda: camina(tPrado, .95, 24, 22), dir: [1, 0] }),
      pon('trike', -27, -68, -Math.PI / 2 + .06, .55, 'pace', { mira: -1, anda: camina(tPrado + .8, .95, 24, 22), dir: [1, 0], T0: 1.5 }),
      pon('trike', 16, -70, -Math.PI / 2 - .5, .95, 'pace', { mira: -1 }),
      pon('trike', 31, -61, .6, .88, 'pace', { mira: 1 }),
      pon('anky', 78, -48.5, Math.PI + .2, 1, 'bebe', {}),
      pon('anky', 90, -50.5, Math.PI - .35, .9, 'bebe', {}),
      pon('trex', LUG.trex[0] + .5, LUG.trex[1] + 4.2, -.9, 1, 'guarda', { rum: -.9 }),
      /* vida en los tramos que quedaban vacíos: ribera tras la cascada, cañón y la vuelta sobre el valle */
      pon('trike', 127, 28, .5, .9, 'pace', { mira: 1 }), pon('trike', 123, 37, .9, .5, 'pace', { mira: 1 }),
      pon('anky', 151, 62, -2.2, 1, 'bebe', {}),
      pon('anky', -29, 146.2, 1.3, .95, 'bebe', {}), pon('anky', -39.5, 143.6, 1.9, .6, 'bebe', {}),
      pon('brachio', -124, 18, .4, 1.0, 'come', { mira: -1 }), pon('brachio', -116, 34, .9, .6, 'come', { mira: -1 })
    ]); if (fin) return { avanza() {}, quita() {} };
    animales.forEach(d => { d.raizY = d.cr.H.raiz.position.y; });
    const TREX = lista[10];
    /* «Zzz» del dormilón */

    /* ================= el Pteranodon que te lleva ================= */
    const MG = new T.Group(); C.add(MG); const MP = V3(-.27, -1.38, -.2); MG.position.copy(MP);
    const [pt, mon] = await Promise.all([criatura('ptero'), modelo('montura').then(m => c.carga.glbDe(m.buf).then(g => { g.scene.traverse(x => { if (x.isMesh) { x.material = m.mat; x.frustumCulled = false; if (!x.geometry.attributes.uv2) x.geometry.setAttribute('uv2', x.geometry.attributes.uv); } }); return g.scene; }))]); if (fin) return { avanza() {}, quita() {} };
    pt.malla.frustumCulled = false; MG.add(pt.o, mon); if (window.ORQ && ORQ.gafas && ORQ.aligeraPiel) ORQ.aligeraPiel(pt.o, .5, .007, c.raiz).catch(() => {});
    let MV = null, MS = null, cuentaG = 0;
    if (c.op.mevi) c.op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } if (window.ORQ && ORQ.gafas && ORQ.aligeraPiel) ORQ.aligeraPiel(m.piv, .42, .009, c.raiz).catch(() => {}); try { MS = ORMUNDOS.sientaMevi(T, C, MV, { x: -.66, esc: .6, asiento: -.63, z: -.16, barra: { y: -.5, z: -.64 } }); if (!MS || !MS.ok) { MS = null; MV.piv.position.set(-.54, -.75, .02); MV.piv.scale.setScalar(.7); MV.piv.rotation.y = Math.PI; } } catch (e) { MS = null; } }).catch(() => {});
    /* alas: f = fase del aleteo, amp = amplitud, v = alas en alto (0…1), como al posarse */
    function alas(cr, f, amp, v) { const g = cr.gira, a1 = .08 + amp * .55 * Math.sin(f) + v * .5, a2 = amp * .4 * Math.sin(f - .7) - v * 1.15, a3 = amp * .5 * Math.sin(f - 1.3) + v * .55, a4 = amp * .55 * Math.sin(f - 1.8) - v * .25, y1 = amp * .14 * Math.cos(f);
      g('ala1L', 0, y1, a1); g('ala1R', 0, -y1, -a1); g('ala2L', 0, 0, a2); g('ala2R', 0, 0, -a2); g('ala3L', 0, 0, a3); g('ala3R', 0, 0, -a3); g('ala4L', 0, 0, a4); g('ala4R', 0, 0, -a4); }
    const vuelo = { f: 0, amp: .3, mira: 0, boca: 0, grito: 0 };

    /* ================= la bandada ================= */
    const BAN = []; { const cs = await Promise.all([0, 1, 2, 3, 4, 5].slice(0, QK < 1 ? 4 : 6).map(() => criatura('ptero_l'))); if (fin) return { avanza() {}, quita() {} };
      cs.forEach((cr, i) => { const G = new T.Group(); G.add(cr.o); W.add(G); const e = rr(.62, .9); G.scale.setScalar(e); cr.malla.frustumCulled = true; cr.malla.geometry.boundingSphere.radius = 8;
        const k = Math.floor(i / 2) + 1, lado = i % 2 ? 1 : -1; BAN.push({ cr, G, f: rnd() * TAU, w: rr(5.2, 6.6), ds: 15 + k * 8 + rr(-2, 2), lat: lado * (2.2 + k * 2.3), alt: 2.6 + k * 1.3, lado, p: V3(0, 0, 0), q: V3(0, 0, 0), d: V3(0, 0, -1), ya: false,
          cen: [[AX, 52, AZ, 34], [150, 52, -25, 30], [LUG.volcan[0] - 70, 96, LUG.volcan[1] + 60, 44], [-92, 60, 150, 40], [0, 44, 177, 36], [-40, 40, 88, 46]][i], w0: rr(.12, .19) * (i % 2 ? 1 : -1) }); }); }
    /* tramos (en metros de recorrido) en los que la bandada vuela contigo, con cuántos */
    const TRAMOS = [[0, 150, 2], [335, 585, 4], [905, 1185, 6], [1415, 1690, 4]];
    const peso = (s, n) => { let w = 0; for (const [a, b, k] of TRAMOS) if (n < k) w = Math.max(w, ss(a - 2, a + 55, s) * (1 - ss(b - 55, b, s))); return w; };

    /* ================= sonido (sintetizado; sale por el bus común de OnRide) ================= */
    const SN = (() => { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
      const sal = A.createGain(); sal.gain.value = .9; sal.connect(A.destination); const nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      /* efectos grabados (los de Josep): si no cargan, queda el sonido sintetizado */
      const MUE = {}; fetch(c.B + 'fx/rugido-trex.m4a' + c.q).then(r => r.ok ? r.arrayBuffer() : null).then(ab => ab && A.decodeAudioData(ab, bf => { MUE.rugido = bf; }, () => {})).catch(() => {});
      const pan = p => { if (!A.createStereoPanner) return sal; const n = A.createStereoPanner(); n.pan.value = cl(p || 0, -1, 1); n.connect(sal); return n; };
      const lazo = (tipo, fr, q) => { const s = A.createBufferSource(); s.buffer = nb; s.loop = true; const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = fr; fl.Q.value = q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(sal); s.start(); return { g, fl }; };
      const viento = lazo('bandpass', 420, .5), agua = lazo('lowpass', 1500, .4), lava = lazo('lowpass', 150, .8), fuego = lazo('bandpass', 900, .8);
      const fija = (n, v, tc) => n.setTargetAtTime(v, A.currentTime, tc || .15);
      const soplo = (dur, f0, f1, vol, p, tipo) => { const t = A.currentTime, s = A.createBufferSource(); s.buffer = nb; s.loop = true; const fl = A.createBiquadFilter(); fl.type = tipo || 'bandpass'; fl.Q.value = .9; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(pan(p)); s.start(t, Math.random()); s.stop(t + dur + .05); };
      const voz = (notas, dur, vol, p, tipo, vib) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), fl = A.createBiquadFilter(); o.type = tipo || 'sawtooth'; fl.type = 'bandpass'; fl.Q.value = 1.6; notas.forEach(([u, hz], i) => { if (i) o.frequency.exponentialRampToValueAtTime(hz, t + u * dur); else o.frequency.setValueAtTime(hz, t); }); fl.frequency.setValueAtTime(notas[0][1] * 2.2, t); fl.frequency.exponentialRampToValueAtTime(notas[notas.length - 1][1] * 1.8, t + dur);
        if (vib) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = vib; lg.gain.value = notas[0][1] * .06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .05); }
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .12); g.gain.setValueAtTime(vol, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(fl); fl.connect(g); g.connect(pan(p)); o.start(t); o.stop(t + dur + .05); };
      return { A, viento, agua, lava, fuego, fija,
        aleteo(k) { soplo(.42, 520, 150, .16 * k, 0); },
        graznido(vol, p) { voz([[0, 620], [.25, 1180], [.6, 980], [1, 520]], .55, .13 * (vol || 1), p, 'sawtooth', 28); },
        berrido(vol, p) { voz([[0, 118], [.4, 150], [1, 96]], 1.9, .2 * (vol || 1), p, 'sawtooth', 5.5); soplo(1.8, 260, 180, .07 * (vol || 1), p, 'lowpass'); },
        mugido(vol, p) { voz([[0, 170], [.5, 210], [1, 150]], .9, .13 * (vol || 1), p, 'square', 9); },
        ronquido(vol, p) { soplo(1.5, 150, 80, .22 * (vol || 1), p, 'lowpass'); },
        rugido(vol, p) { if (MUE.rugido) { const sb = A.createBufferSource(), g = A.createGain(); sb.buffer = MUE.rugido; g.gain.value = .95 * (vol || 1); sb.connect(g); g.connect(pan(p)); sb.start(); return; } voz([[0, 70], [.3, 105], [1, 52]], 2.3, .3 * (vol || 1), p, 'sawtooth', 21); soplo(2.3, 520, 170, .22 * (vol || 1), p, 'lowpass'); },
        cristal(p) { const t = A.currentTime, hz = [1318, 1568, 1976, 2349, 2637][Math.floor(Math.random() * 5)]; [1, 2.01].forEach((m, i) => { const o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = hz * m; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(i ? .012 : .045, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 2.2); o.connect(g); g.connect(pan(p)); o.start(t); o.stop(t + 2.3); }); },
        geiser(vol, p) { soplo(2.4, 2600, 900, .14 * (vol || 1), p, 'highpass'); },
        pausa(p) { try { p ? A.suspend() : A.resume(); } catch (e) {} }, quita() { try { A.close(); } catch (e) {} } }; })();

    /* ================= cada fotograma ================= */
    const EV = {}, una = (n, fn) => { if (!EV[n]) { EV[n] = 1; try { fn(); } catch (e) {} } }, LARGO = R.L, tGeis = c.geiseres ? c.geiseres.map((g, i) => 1258 + i * 31) : [];
    let tAle = 0, tCris = 0, tRon = 0, aleAnt = 0;
    function avanza(dt, t, pos, vivo, est, fw, tt) { if (fin) return; const s = est.s, vel = est.v, dia = 1 - est.tarde;
      /* --- el Pteranodon --- */
      const posado = Math.max(1 - ss(8, 17, s), ss(LARGO - 24, LARGO - 9, s)), sube = ss(.02, .2, est.cab), cueva = est.cueva;
      const quiere = cl(.22 + .55 * (.5 + .5 * Math.sin(t * .33)) * (1 - cueva * .8) + sube * .6 + ss(9, 30, s) * (1 - ss(30, 70, s)) * .7, .12, 1) * (1 - posado * .85);
      vuelo.amp += (quiere * .62 - vuelo.amp) * Math.min(1, dt * 1.5); vuelo.f += dt * (4.6 + 2.6 * quiere) * (vivo ? 1 : .35); alas(pt, vuelo.f, vuelo.amp + posado * .05 * Math.sin(t * 1.3), posado);
      MG.position.set(MP.x, MP.y + .022 * vuelo.amp / .6 * Math.sin(vuelo.f - 1.1), MP.z); MG.rotation.set(est.cab * .28 + .02 * Math.sin(vuelo.f - .5) * vuelo.amp, 0, -est.ban * .16);
      /* cabeza: mira hacia donde gira; al salir y al volver te mira a ti */
      const teMira = Math.max(ss(1.4, .2, tt) * (s < 20 ? 1 : 0), ss(c.DUR - 1.6, c.DUR - .3, tt)), obj = mz(-est.ban * .55 + .1 * Math.sin(t * .37), -.42, teMira); vuelo.mira += (obj - vuelo.mira) * Math.min(1, dt * 2.2); vuelo.boca += ((vuelo.grito > 0 ? 1 : 0) - vuelo.boca) * Math.min(1, dt * 9); vuelo.grito = Math.max(0, vuelo.grito - dt);
      /* en vuelo el cuello va tendido hacia delante y abajo: deja libre el centro de la vista */ const cBaja = (1 - posado) * .9 + posado * .35;
      pt.gira('cuello1', -.24 * cBaja + .03 * Math.sin(vuelo.f - .4) * vuelo.amp, vuelo.mira, 0); pt.gira('cuello2', -.2 * cBaja, vuelo.mira, 0); pt.gira('cabeza', -.05 + .08 * teMira + .3 * cBaja, vuelo.mira * .9, -vuelo.mira * .12); pt.gira('mandibula', -.5 * vuelo.boca - .03, 0, 0);
      pt.gira('cola', .05 * Math.sin(vuelo.f - 1.6) * vuelo.amp, .05 * Math.sin(t * .8), 0); pt.gira('pierna1L', -.1 * posado + .04 * Math.sin(t * 1.1), 0, 0); pt.gira('pierna1R', -.1 * posado + .04 * Math.sin(t * 1.1 + 1), 0, 0);
      const baja = Math.sin(vuelo.f) < 0 && aleAnt >= 0; aleAnt = Math.sin(vuelo.f); if (baja && SN && vivo && vuelo.amp > .16) SN.aleteo(cl(vuelo.amp / .5, .3, 1.2));
      /* --- Mevi --- */
      if (MV) { MV.avanza(dt); if (MS) { MS.posa(dt); MS.inclina = -est.ban * .3; } else if ((cuentaG += dt) > 7) { cuentaG = 0; MV.gesto(['emocion', 'feliz', 'rie', 'senala', 'mira'][Math.floor(Math.random() * 5)]); } }
      const gesto = n => { if (MV && MV.gesto) try { MV.gesto(n); } catch (e) {} }, grita = (v) => { vuelo.grito = .5; if (SN) SN.graznido(v || 1, 0); };
      /* --- los animales --- */
      for (let i = 0; i < animales.length; i++) { const d = animales[i], lejos = Math.hypot(d.x - pos.x, d.z - pos.z), ve = lejos < (QK < 1 ? (d.tipo === 'trex' ? 80 : 165) : 300); if (d.G.visible !== ve) d.G.visible = ve; { const vs = ve && lejos < 170 * QK + 30; if (d.som.m.visible !== vs) d.som.m.visible = vs; } if (!ve) continue; { const lo = !!d.crB && lejos > (d.lo ? 62 : 70) * d.esc / 2.2 * QK; if (lo !== d.lo) { d.lo = lo; d.crA.o.visible = !lo; d.crB.o.visible = lo; d.cr = lo ? d.crB : d.crA; } } GESTO[d.tipo](d, t, dt, tt); if (d.anda || Math.abs(est.tarde - d.solK) > .03) { d.solK = est.tarde; sombraPon(d.som, d.x, d.z, d.rad, d.alt); } }
      if (TREX) { const cerca = ss(R.sOut + 6, R.sOut + 30, s) * (1 - ss(R.sOut + 96, R.sOut + 116, s)); TREX.despierta = cerca; TREX.boca = ss(R.sOut + 34, R.sOut + 46, s) * (1 - ss(R.sOut + 72, R.sOut + 86, s));
        if (cerca > .02) TREX.rum = cl(Math.atan2(-(pos.x - TREX.x), -(pos.z - TREX.z)), -1.25, 1.25);
        if (SN && vivo && TREX.boca > .5) una('rugido', () => { SN.rugido(1, -.5); gesto('sorpresa'); }); }
      /* --- la bandada --- */
      for (let i = 0; i < BAN.length; i++) { const b = BAN[i], w = peso(s, i); b.f += dt * b.w * (.8 + .3 * Math.sin(t * .23 + i));
        if (w > .002 && cueva < .5) { const u = 1 - w; R.en(Math.min(LARGO - 1, s + b.ds + 70 * u + 2.5 * Math.sin(t * .31 + i)), b.lat + b.lado * 42 * u + 1.2 * Math.sin(t * .43 + i * 2), b.alt + 36 * u + .9 * Math.sin(t * .52 + i * 1.3), b.q); }
        else { const cn = b.cen, a = t * b.w0 + i * 1.7; b.q.set(cn[0] + Math.cos(a) * cn[3], cn[1] + 5 * Math.sin(a * 1.7), cn[2] + Math.sin(a) * cn[3]); }
        if (!b.ya || b.q.distanceToSquared(b.p) > 900) { b.p.copy(b.q); b.ya = true; } else { v1.copy(b.q).sub(b.p); const l = v1.length(); if (l > 1e-4 && dt > 0) { v1.multiplyScalar(1 / l); b.d.lerp(v1, Math.min(1, dt * 3)).normalize(); } b.p.copy(b.q); }
        b.G.position.copy(b.p); if (QK < 1) b.G.visible = s < LARGO - 75; /* en gafas, con el andén lleno de gente, la bandada no se pinta */ const gi = (w > .002 ? -est.ban * .4 : -b.w0 * 2.2); b.G.rotation.set(Math.asin(cl(b.d.y, -.6, .6)), Math.atan2(-b.d.x, -b.d.z), gi, 'YXZ'); alas(b.cr, b.f, .42 + .14 * Math.sin(t * .4 + i), 0); b.cr.gira('cuello1', 0, .15 * Math.sin(t * .6 + i), 0); }
      /* --- lo que pasa en el vuelo --- */
      if (vivo) {
        if (s > 12) una('sale', () => { grita(1); gesto('emocion'); }); if (s > 214) una('arbol', () => { if (SN) SN.berrido(.9, .5); gesto('senala'); }); if (s > 372) una('prado', () => { if (SN) SN.mugido(.8, -.5); gesto('mira'); }); if (s > 420) una('prado2', () => { if (SN) SN.mugido(.6, -.6); });
        if (s > 520) una('cascada', () => { grita(.8); gesto('emocion'); }); if (s > R.sIn - 12) una('gruta', () => { gesto('sorpresa'); }); if (s > 905) una('sube', () => { grita(1); gesto('feliz'); }); if (s > 985) una('lago', () => { if (SN) SN.berrido(.6, .6); });
        if (s > 1215) una('volcan', () => { gesto('sorpresa'); grita(.7); }); if (s > 1440) una('vuelta', () => { if (SN) SN.berrido(.7, -.4); gesto('senala'); }); if (s > LARGO - 60) una('llega', () => { grita(.9); gesto('aplaude'); });
        tGeis.forEach((sg, i) => { if (s > sg - 16) una('geiser' + i, () => { if (SN) SN.geiser(1, i % 2 ? .6 : -.6); }); });
        if (cueva > .6 && SN) { tCris -= dt; if (tCris <= 0) { tCris = .35 + Math.random() * .7; SN.cristal(Math.random() * 2 - 1); } } }
      if (SN) { const dC = Math.hypot(pos.x - 150, pos.z + 25), dR = Math.abs(c.rio(pos.x, pos.z)), dV = Math.hypot(pos.x - LUG.volcan[0], pos.z - LUG.volcan[1]), k = vivo ? 1 : 0;
        SN.fija(SN.viento.g.gain, k * (.03 + .2 * Math.pow(cl(vel / 18, 0, 1.2), 1.6)) * (1 - cueva * .6)); SN.fija(SN.viento.fl.frequency, 300 + vel * 26);
        SN.fija(SN.agua.g.gain, k * Math.min(.5, .55 / (1 + dC * dC / 900) + .07 / (1 + dR * dR / 500)) * (1 - cueva)); SN.fija(SN.lava.g.gain, k * .5 / (1 + Math.pow(Math.max(0, dV - 60) / 55, 2)));
        let dA = 1e9; if (c.antorchas) c.antorchas.forEach(q => { dA = Math.min(dA, Math.hypot(q[0] - pos.x, q[2] - pos.z)); }); SN.fija(SN.fuego.g.gain, k * .09 / (1 + dA * dA / 60)); } }

    return { avanza, reinicia() { for (const k in EV) delete EV[k]; }, pausa(p) { if (SN) SN.pausa(p); },
      quita() { fin = true; if (SN) SN.quita(); if (MV) try { MV.quita(); } catch (e) {} C.remove(MG); } };
  };
})();
