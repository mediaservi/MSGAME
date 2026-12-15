/* OnRide · SHRINK RALLY · fase 4 · JARDÍN DE TIERRA «Mini otra vez» (BETA)
   Otra vez diminutos: tierra suelta, hierba como selva, tiestos enormes, lombrices que asoman, mariquitas como coches, una regadera que gotea una cascada
   y un puente con el mango de una cuchara de madera sobre una zanja. Lo animado depende de la posición del camión (est.s): se puede rebobinar. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster || !ORMUNDOS.microcoaster.rallyDefs) return;
  const MC = ORMUNDOS.microcoaster, TAU = Math.PI * 2, ZANJA = { x0: 332, x1: 408 };
  const RUTA = [[0, 0, 0], [40, 0, 0], [80, 0, 18], [120, 0, 30], [160, 0, 10], [200, 0, -20], [240, 0, -30], [280, 0, -5], [326, 0, 0], [ZANJA.x0 + 6, 0, 0], [ZANJA.x1 - 6, 0, 0], [ZANJA.x1 + 20, 0, 0], [470, 0, 25], [520, 0, 40], [566, 0, 12], [610, 0, 0], [650, 0, 0], [690, 3, 0], [722, 9.5, 0]];
  const SALTO = [[731, 10, 0], [741, 9.4, 0], [752, 6.6, 0], [762, 0, 0], [771, -9, 0], [778, -21, 0], [783, -34, 0]];   /* despegue de la rampa, cámara lenta arriba y caída al embudo */
  MC.rutas.jardin = { zona: 'jardin', ruta: RUTA, salto: SALTO, pos: [12000, 0, 0], op: { energia: true, v0: 9, vmin: 9, vmax: 16, roz: .008, espera: 0, portalY: -32, velo: true } };

  MC.zonas.jardin = function (X) {
    const { T, K, W, R, std, tira, lienzo, semilla, S, ss } = X, rnd = semilla(58), Z = { obstaculos: [], escala: 1 };
    const CIELO = 0xbfdcf0; S.background = K(CIELO); S.fog = new T.Fog(K(CIELO), 150, 950);
    W.add(new T.HemisphereLight(K(0xdff0ff), K(0x6b5238), X.env ? .36 : .9));
    const sol = new T.DirectionalLight(K(0xfff2d0), 1.45); sol.position.set(-90, 160, 70); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -80; c.right = c.top = 80; c.near = 1; c.far = 450; sol.shadow.bias = -.0006; sol.shadow.normalBias = .06; sol.shadow.radius = 3; }
    const mat = (c, r, e) => std({ color: K(c), roughness: r == null ? .8 : r, envMapIntensity: e == null ? .3 : e });
    const E = new T.Group(), E2 = new T.Group(); W.add(E, E2); let tgt = E; const GR = [];   /* E2 = lo que sustituyen los modelos de Blender */
    const add = (g, m, x, y, z, ry, d) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry || 0; o.castShadow = o.receiveShadow = true; (d ? W : tgt).add(o); return o; };
    const bx = new T.BoxGeometry(1, 1, 1), caja = (w, h, d, x, y, z, m, ry) => { const o = add(bx, m, x, y + h / 2, z, ry); o.scale.set(w, h, d); return o; };
    /* tierra con grumos; la zanja del puente es un hueco entre dos terrenos */
    const tt = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#5a3d27'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 50 + rnd() * 60 | 0; x.fillStyle = `rgba(${v + 25},${v},${v - 18},${.2 + rnd() * .4})`; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1 + rnd() * 4, 0, TAU); x.fill(); } }, tira, true);
    tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(30, 20); tt.anisotropy = 8;
    const suelo = std({ map: tt, roughness: 1, envMapIntensity: .1 }), plano = (x0, x1) => { const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, 900), suelo); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, -.03, 0); m.receiveShadow = true; W.add(m); };
    plano(-400, ZANJA.x0); plano(ZANJA.x1, 1100);
    const fon = new T.Mesh(new T.PlaneGeometry(ZANJA.x1 - ZANJA.x0, 900), mat(0x1a1008, 1)); fon.rotation.x = -Math.PI / 2; fon.position.set((ZANJA.x0 + ZANJA.x1) / 2, -9, 0); W.add(fon);
    /* pulido del cielo y el fondo: sol, nubes de algodón y valla de tablones lejana (una sola malla instanciada) */
    { const bola = (r0, r1, a) => { const t = lienzo(T, 128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, r0, 64, 64, r1); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, tira, true); return t; };
      const sol = new T.Sprite(new T.SpriteMaterial({ map: bola(8, 62, 1), color: K(0xfff2c0), fog: false, depthWrite: false })); sol.scale.set(420, 420, 1); sol.position.set(260, 760, -1400); W.add(sol);
      const nb = new T.SpriteMaterial({ map: bola(0, 60, .9), color: K(0xffffff), fog: false, depthWrite: false, transparent: true });
      for (let i = 0; i < 16; i++) for (let k = 0; k < 4; k++) { const c = new T.Sprite(nb); const w = 220 + rnd() * 260; c.scale.set(w, w * (.32 + rnd() * .1), 1); c.position.set(-500 + i * 130 + k * 40 + rnd() * 60, 520 + rnd() * 260 + k * 8, -1350 - rnd() * 300); W.add(c); }
      const tab = lienzo(T, 64, 256, (g, w, h) => { g.fillStyle = '#b98a55'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '90,55,25' : '230,190,130'},${rnd() * .18})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 6 + rnd() * 30); } g.strokeStyle = 'rgba(40,20,5,.55)'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); }, tira, true);
      const nt = 160, tabG = new T.BoxGeometry(22, 1, 2), tabM = std({ map: tab, roughness: .9, envMapIntensity: .1 }), vl = new T.InstancedMesh(tabG, tabM, nt * 2), dm = new T.Object3D();
      for (let l = 0; l < 2; l++) for (let i = 0; i < nt; i++) { const h = 230 + rnd() * 60; dm.position.set(-380 + i * 24, h / 2, (l ? 1 : -1) * 470); dm.scale.set(1, h, 1); dm.rotation.set(0, 0, (rnd() - .5) * .02); dm.updateMatrix(); vl.setMatrixAt(l * nt + i, dm.matrix); }
      vl.receiveShadow = true; vl.frustumCulled = false; W.add(vl); }
    caja(.5, 9, 900, ZANJA.x0 - .25, -9, 0, mat(0x4a3220, 1)); caja(.5, 9, 900, ZANJA.x1 + .25, -9, 0, mat(0x4a3220, 1));
    /* el camino (menos la zanja) y el mango de la cuchara de madera que la cruza */
    const sDeX = x => { for (let i = 0; i < R.N; i++) if (R.P[i].x >= x) return i * R.ds; return R.N * R.ds; }, s0 = sDeX(ZANJA.x0), s1 = sDeX(ZANJA.x1);
    W.add(MC.rallyDefs.camino(X, R, [[0, s0 - .6], [s1 + .6, R.sBorde]], { ancho: 2.3 }));
    tgt = E2;
    const mad = mat(0xb98650, .65, .4); caja(ZANJA.x1 - ZANJA.x0 + 10, .7, 5.4, (ZANJA.x0 + ZANJA.x1) / 2, -.7, 0, mad);
    for (let x = ZANJA.x0 - 4; x < ZANJA.x1 + 4; x += 6) caja(.18, .08, 5.4, x, .01, 0, mat(0x8a5f33, .7));        /* vetas */
    const cu = add(new T.SphereGeometry(7, 20, 12), mad, ZANJA.x0 - 16, .5, 15); cu.scale.set(1.2, .25, .8);        /* el cuenco de la cuchara se ve antes de cruzar */
    /* hierba como selva, fuera de la banda del camino */
    const hoja = new T.ConeGeometry(.3, 1, 4), vd = [0x3f8f3a, 0x2f7a2f, 0x5aa24a, 0x28692e].map(c => mat(c, .7));
    for (let i = 0, k = 0; i < 520 && k < 4000; k++) { const s = rnd() * R.N * R.ds, lat = (rnd() < .5 ? -1 : 1) * (4.6 + rnd() * 34), p = R.en(s, lat, 0); if (R.cerca(p.x, p.z) < 4.2) continue; const h = 4 + rnd() * 6, o = add(hoja, vd[i % 4], p.x, h / 2, p.z, rnd() * TAU); o.scale.set(1 + rnd(), h, 1 + rnd()); o.rotation.z = (rnd() - .5) * .35; GR.push([p.x, p.z, h, o.rotation.y, o.scale.x]); i++; }
    /* tiestos enormes con plantas */
    const terr = mat(0xc4673a, .8, .3), hojam = mat(0x2f8f3c, .7);
    [[120, 52], [250, -58], [470, -64], [560, 70], [600, -46]].forEach(([x, z], i) => { const r = 9 + (i % 3) * 2, h = 8 + (i % 2) * 3; add(new T.CylinderGeometry(r, r * .75, h, 22), terr, x, h / 2, z); add(new T.TorusGeometry(r, .9, 8, 24), terr, x, h, z).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(r - .6, r - .6, .4, 22), mat(0x3a2616, 1), x, h - .2, z);
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, l = add(new T.SphereGeometry(4.2, 10, 8), hojam, x + Math.cos(a) * r * .5, h + 5 + (k % 3) * 2, z + Math.sin(a) * r * .5); l.scale.set(1, .5, 1.4); l.rotation.y = a; } });
    /* regadera que gotea una cascada sobre un charco */
    const rx = 540, rz = -24, rc = mat(0x2e86c1, .35, .6); add(new T.CylinderGeometry(5, 5, 7, 18), rc, rx, 9, rz); add(new T.CylinderGeometry(.6, .9, 9, 8), rc, rx - 7, 10, rz).rotation.z = 1.0;
    tgt = E;
    const agua = new T.MeshBasicMaterial({ color: K(0x9fd8ff), transparent: true, opacity: .55, fog: false }), gotas = [];
    for (let i = 0; i < 16; i++) { const g = new T.Mesh(new T.SphereGeometry(.3, 6, 5), agua); g.scale.y = 2; W.add(g); gotas.push(g); }
    const charco = new T.Mesh(new T.CircleGeometry(8, 20), new T.MeshStandardMaterial({ color: K(0x3b8fc8), roughness: .05, metalness: .2, transparent: true, opacity: .8 })); charco.rotation.x = -Math.PI / 2; charco.position.set(rx - 12, .02, rz); W.add(charco);
    /* mariquitas junto al camino y lombrices que asoman al pasar */
    const roj = mat(0xd62b1f, .3, .6), neg = mat(0x111111, .5), maris = [];
    for (let i = 0; i < 9; i++) { const s = 60 + i * 60 + rnd() * 20, lat = (i % 2 ? -1 : 1) * (6.5 + rnd() * 3), g = new T.Group(); const c = new T.Mesh(new T.SphereGeometry(1.5, 14, 10, 0, TAU, 0, Math.PI / 2), roj); c.scale.set(1.3, .8, 1); c.castShadow = true; g.add(c); const h = new T.Mesh(new T.SphereGeometry(.7, 8, 6), neg); h.position.x = 1.8; g.add(h);
      for (let k = 0; k < 5; k++) { const p = new T.Mesh(new T.SphereGeometry(.22, 6, 5), neg); p.position.set((rnd() - .5) * 1.6, .9 + rnd() * .2, (rnd() - .5) * 1.6); g.add(p); } W.add(g); maris.push({ g, s, lat, v: .5 + rnd() * 1.2 }); }
    const lomb = mat(0xe8a0a0, .5, .4), lombs = [];
    for (let i = 0; i < 6; i++) { const s = 90 + i * 85 + rnd() * 25, lat = (i % 2 ? -1 : 1) * (5.2 + rnd() * 2.5), seg = []; for (let k = 0; k < 7; k++) { const m = new T.Mesh(new T.SphereGeometry(1.1 - k * .06, 10, 8), lomb); m.castShadow = true; W.add(m); seg.push(m); } lombs.push({ seg, s, lat }); }
    /* el embudo naranja gigante: te encesta y te escupe a la cocina */
    const emb = new T.Mesh(new T.CylinderGeometry(30, 6, 34, 40, 1, true), new T.MeshStandardMaterial({ color: K(0xff7a14), roughness: .35, side: T.DoubleSide, envMapIntensity: .5 })); emb.position.set(783, -22, 0); emb.castShadow = emb.receiveShadow = true; W.add(emb);
    const bor = new T.Mesh(new T.TorusGeometry(30, 1.4, 10, 48), new T.MeshStandardMaterial({ color: K(0xffb347), roughness: .3 })); bor.rotation.x = Math.PI / 2; bor.position.set(783, -5, 0); W.add(bor);
    const pot2 = new T.Mesh(new T.CylinderGeometry(13, 10, 16, 24), terr); [-1, 1].forEach(l => { const q = pot2.clone(); q.position.set(742, 8, l * 17); q.castShadow = true; W.add(q); });                      /* los dos tiestos del hueco */
    const PT = X.util.portal(X, [1, .5, .1], [1, .9, .4]); PT.position.copy(R.en(R.sPortal, 0, X.CFG.ojo)); PT.lookAt(R.en(R.sPortal + 1, 0, X.CFG.ojo)); W.add(PT);
    Z.superficie = s => s > s0 - .6 && s < s1 + .6 ? 'madera' : 'plastico';
    const sReg = sDeX(rx);
    Z.pasa = (a, b, SN) => { const pasa = x => a < x && b >= x; if (pasa(sReg - 12)) SN.fx('leche', -.4, .8); lombs.forEach(l => { if (pasa(l.s - 10)) SN.fx('leche', l.lat > 0 ? -.5 : .5, .45); }); };
    X.util.funde(T, E); X.util.funde(T, E2);
    /* ---------- animación ---------- */
    Z.avanza = (dt, tR, tl, est, o, corre, q0) => { const s = est.s; PT.userData.avanza(tR);
      if (X.sombras && sol.castShadow) { sol.position.set(q0.x - 90, 160, q0.z + 70); sol.target.position.set(q0.x, 0, q0.z); sol.target.updateMatrixWorld(); }
      gotas.forEach((g, i) => { const k = ((tR * 1.1 + i / gotas.length) % 1); g.position.set(rx - 12 + (k * 2 - 1) * .7, 9 * (1 - k * k) + .3, rz + Math.sin(i * 2.3) * 1.2); });
      maris.forEach(m => { const sm = Math.min(m.s + m.v * tR * .4, R.N * R.ds - 2), p = R.en(sm, m.lat, 0), q = R.en(sm + 1, m.lat, 0); m.g.position.set(p.x, .1, p.z); m.g.rotation.y = Math.atan2(-(q.z - p.z), q.x - p.x); });
      lombs.forEach(l => { const k = ss(l.s - 22, l.s - 6, s) * (1 - ss(l.s + 4, l.s + 18, s)), p = R.en(l.s, l.lat, 0); l.seg.forEach((m, i) => { const h = k * (7 - i * .7); m.position.set(p.x + Math.sin(tR * 2 + i * .6) * .5 * k, -3 + h, p.z + i * .12); m.visible = k > .02; }); }); };
    /* ---------- los objetos modelados en Blender (packs/onride/shrinkrally/jardin/): sustituyen a las primitivas en cuanto cargan; si falla algo, se quedan las de primitivas ---------- */
    let propsG = null;
    MC.rallyProps(X, 'jardin').then(P => {
      propsG = P; const { clon, pz } = P, RAD = Math.PI, r2 = X.semilla(77);
      W.remove(E2); [emb, bor].forEach(o => W.remove(o)); W.children.filter(o => o.isMesh && o.geometry === pot2.geometry && o !== pot2).forEach(o => W.remove(o));
      const pon = (m, x, y, z, s, ry) => { m.position.set(x, y, z); m.scale.setScalar(s || 10); if (ry) m.rotation.y = ry; W.add(m); return m; };
      const inst = (nom, items) => { if (!items.length) return; const o = pz[nom], im = new T.InstancedMesh(o.geometry, o.material, items.length), d = new T.Object3D(); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
        items.forEach((it, i) => { d.position.set(it.x, it.y || 0, it.z); d.rotation.set(0, it.ry || 0, 0); d.scale.set(it.sx || 10, it.sy || 10, it.sz || 10); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); W.add(im); };
      pon(clon('puente'), (ZANJA.x0 + ZANJA.x1) / 2, -.66, 0).name = 'puente mango de cuchara de madera'; pon(clon('cuenco_madera'), ZANJA.x0 - 16, 0, 15);
      inst('hierba', GR.map(g => ({ x: g[0], z: g[1], ry: g[3], sx: 10 * g[4], sy: g[2] / .65, sz: 10 * g[4] })));
      [[120, 52], [250, -58], [470, -64], [560, 70], [600, -46]].forEach(([x, z], i) => pon(clon('tiesto'), x, 0, z, 9 + (i % 3) * 2, i));
      [-1, 1].forEach(l => { const m = pon(clon('tiesto'), 742, 0, l * 17, 13); m.scale.set(13, 15, 13); });
      pon(clon('regadera'), rx, 5.5, rz, 10).rotation.z = .3;
      pon(clon('embudo'), 783, -39, 0, 10);
      /* decorado nuevo a los lados del camino: flores, setas y piedras (fuera de la banda del camión) */
      const sit = (n, f) => { for (let i = 0, k = 0; i < n && k < n * 8; k++) { const s_ = r2() * R.N * R.ds, lat = (r2() < .5 ? -1 : 1) * (5 + r2() * 34), p = R.en(s_, lat, 0); if (R.cerca(p.x, p.z) < 4.6) continue; f(p, i); i++; } };
      const FL = [], SE = [], PI0 = [], PI1 = [];
      sit(70, p => FL.push({ x: p.x, z: p.z, ry: r2() * 6.28, sx: 6 + r2() * 5, sy: 6 + r2() * 5, sz: 6 + r2() * 5 }));
      sit(26, p => SE.push({ x: p.x, z: p.z, ry: r2() * 6.28, sx: 8 + r2() * 5, sy: 8 + r2() * 5, sz: 8 + r2() * 5 }));
      sit(90, (p, i) => (i % 2 ? PI1 : PI0).push({ x: p.x, z: p.z, ry: r2() * 6.28, sx: 6 + r2() * 14, sy: 6 + r2() * 10, sz: 6 + r2() * 14 }));
      inst('flor', FL); inst('seta', SE); inst('piedra0', PI0); inst('piedra1', PI1);
      /* mariquitas: el modelo sustituye a la bola roja (mira a +x) */
      maris.forEach(m => { m.g.children.slice().forEach(c => m.g.remove(c)); const ig = new T.Group(), c = clon('mariquita'); c.scale.setScalar(10); ig.rotation.y = -RAD / 2; ig.add(c); m.g.add(ig); });
      /* lombrices: cada segmento es un anillo de lombriz del modelo */
      lombs.forEach(l => l.seg.forEach((m, k) => { m.geometry = pz.lombriz.geometry; m.material = pz.lombriz.material; m.scale.setScalar(10 * (1 - k * .055)); }));
    }).catch(e => console.warn('SHRINK RALLY · jardín · modelos de Blender', e));
    Z.quita = () => { if (propsG) propsG.quita(); };
    return Z; };

  MC.rallyDefs.defs = MC.rallyDefs.defs.filter(d => d.zona !== 'jardin').concat([MC.rutas.jardin]);
  if (MC.rally) MC.rally.defs = MC.rallyDefs.defs;
})();
