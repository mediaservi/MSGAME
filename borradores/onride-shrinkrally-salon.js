/* OnRide · SHRINK RALLY · fase 3 · SALÓN-MAQUETA «Somos gigantes» (BETA)
   Ahora el camión es colosal y el mundo, de juguete: casa de muñecas, figuritas, árboles de maqueta, bloques que las ruedas lanzan por los aires,
   un cochecito que corre a tu lado y un cañón de libros apilados. El camino es la misma cinta de plástico sobre la alfombra.
   Todo lo animado depende de la posición del camión (est.s), así que se puede rebobinar. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster || !ORMUNDOS.microcoaster.rallyDefs) return;
  const MC = ORMUNDOS.microcoaster, TAU = Math.PI * 2;
  const LIBROS = { x0: 300, x1: 392 }, GATERA_X = 676;
  const RUTA = [[0, 0, 0], [50, 0, 0], [100, 0, -25], [150, 0, -62], [200, 0, -62], [250, 0, -30], [300, 0, 0], [346, 0, 0], [392, 0, 0], [440, 0, 30], [490, 0, 52], [545, 0, 30], [600, 0, 0], [650, 0, 0], [GATERA_X - 6, 0, 0]];
  MC.rutas.salon = { zona: 'salon', ruta: RUTA, salto: [], pos: [6000, 0, 0], op: { energia: true, v0: 9, vmin: 9, vmax: 16, roz: .008, espera: 0, final: false, velo: true } };

  MC.zonas.salon = function (X) {
    const { T, K, W, R, std, tira, lienzo, semilla, S, ss } = X, rnd = semilla(33), Z = { obstaculos: [], escala: 1 };
    const FONDO = 0xe9d9bf; S.background = K(FONDO); S.fog = new T.Fog(K(FONDO), 140, 900);
    W.add(new T.HemisphereLight(K(0xfff1d8), K(0x7a6248), X.env ? .34 : .85));
    const sol = new T.DirectionalLight(K(0xffe6bd), 1.3); sol.position.set(-80, 140, 90); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -70; c.right = c.top = 70; c.near = 1; c.far = 400; sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; sol.shadow.radius = 3; }
    const mat = (c, r, e) => std({ color: K(c), roughness: r == null ? .55 : r, envMapIntensity: e == null ? .4 : e });
    const E = new T.Group(), E2 = new T.Group(); W.add(E, E2); let tgt = E;   /* E2 = lo que sustituyen los modelos de Blender */   /* lo estático va aquí y se funde por materiales al final (menos llamadas de dibujo) */
    const add = (g, m, x, y, z, ry, d) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry || 0; o.castShadow = o.receiveShadow = true; (d ? W : tgt).add(o); return o; };
    const bx = new T.BoxGeometry(1, 1, 1), caja = (w, h, d, x, y, z, m, ry) => { const o = add(bx, m, x, y + h / 2, z, ry); o.scale.set(w, h, d); return o; };
    /* alfombra tejida */
    const tx = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#8a3b36'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const cx = i * 64 + 32, cy = j * 64 + 32; x.fillStyle = '#c9a66b'; x.beginPath(); x.moveTo(cx, cy - 22); x.lineTo(cx + 22, cy); x.lineTo(cx, cy + 22); x.lineTo(cx - 22, cy); x.closePath(); x.fill(); x.fillStyle = '#5c2a4e'; x.beginPath(); x.arc(cx, cy, 8, 0, TAU); x.fill(); }
      for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,235,200' : '40,10,10'},${rnd() * .08})`; x.fillRect(rnd() * w, rnd() * h, 2, 1); } }, tira, true);
    tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(70, 48); tx.anisotropy = 8;
    const al = new T.Mesh(new T.PlaneGeometry(1400, 900), std({ map: tx, roughness: .95, envMapIntensity: .15 })); al.rotation.x = -Math.PI / 2; al.position.set(340, -.03, 0); al.receiveShadow = true; W.add(al);
    /* el camino de plástico (todo menos la gatera del final) */
    const sGat = R.N * R.ds; W.add(MC.rallyDefs.camino(X, R, [[0, sGat - 2]], { ancho: 2.3 }));
    tgt = E2; const FIG = [], ARB = [], LIB = [];
    /* casa de muñecas abierta por delante, con luces cálidas en las ventanas */
    const pared = mat(0xf2d6c4, .7), techo = mat(0xb5412e, .6), mad = mat(0xc89a62, .7), luz = new T.MeshBasicMaterial({ color: K(0xffd98a), fog: false });
    const hx = 150, hz = -112;
    caja(18, 12, .5, hx, 0, hz - 6, pared); caja(.5, 12, 12, hx - 9, 0, hz, pared); caja(.5, 12, 12, hx + 9, 0, hz, pared); caja(18, .4, 12, hx, 6, hz, mad);
    const tej = add(new T.ConeGeometry(14, 6.5, 4), techo, hx, 15.2, hz, Math.PI / 4); tej.scale.set(1.15, 1, .75);
    [[-4, 2.2], [4, 2.2], [-4, 8.2], [4, 8.2]].forEach(([dx, dy]) => { caja(2.4, 2.8, .3, hx + dx, dy, hz - 5.7, luz); });
    caja(2.6, 4, .4, hx, 0, hz - 5.7, mat(0x6a3f22, .6));
    for (let i = 0; i < 3; i++) caja(1.6, 1.4, 1.6, hx - 4 + i * 4, .02 + (i % 2) * 6.02, hz - 1, mat([0xc0392b, 0x2e86c1, 0xf1c40f][i], .6));
    [[330, 112, 0x9ad0a0], [470, -96, 0xf0c27a], [560, 96, 0xa7b9e8]].forEach(([x, z, c], i) => { const w = 12 + i * 2, h = 9 + i * 2; caja(w, h, 9, x, 0, z, mat(c, .7)); const t2 = add(new T.ConeGeometry(w * .72, 5, 4), techo, x, h + 2.5, z, Math.PI / 4); t2.scale.set(1, 1, .8); caja(2, 3.4, .3, x, 0, z - 4.6, mat(0x6a3f22, .6)); [-1, 1].forEach(l => caja(2, 2.2, .3, x + l * w * .28, h * .5, z - 4.6, luz)); });
    /* figuritas y árboles de maqueta a los lados del camino, fuera de la banda del camión */
    const cil = new T.CylinderGeometry(.14, .2, .55, 8), cab = new T.SphereGeometry(.17, 10, 8), cono = new T.ConeGeometry(.9, 2.2, 8), tron = new T.CylinderGeometry(.12, .16, .7, 6);
    const col = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6, 0xff8c42], vd = [mat(0x2e7d32, .8), mat(0x388e3c, .8), mat(0x1b5e20, .8)];
    const haz = (n, f) => { for (let i = 0, k = 0; i < n && k < n * 6; k++) { const s = rnd() * R.N * R.ds, lat = (rnd() < .5 ? -1 : 1) * (4 + rnd() * 26), p = R.en(s, lat, 0); if (R.cerca(p.x, p.z) < 3.8) continue; f(p.x, p.z); i++; } };
    haz(150, (x, z) => { const ci = rnd() * col.length | 0, m = mat(col[ci], .6); FIG.push([x, z, ci]); add(cil, m, x, .27, z); add(cab, mat(0xf3d2b0, .6), x, .66, z); });
    haz(150, (x, z) => { const vi = vd[rnd() * 3 | 0], sc = .7 + rnd() * .6; ARB.push([x, z, sc]); add(tron, mad, x, .35, z); add(cono, vi, x, 1.7, z).scale.setScalar(sc); });
    tgt = E;
    /* bloques de construcción que las ruedas lanzan por el aire («¡boing!») */
    const BL = [], bm = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0xff8c42].map(c => mat(c, .45));
    for (let s = 24; s < sGat - 24; s += 17 + rnd() * 9) { const lat = (rnd() < .5 ? -1 : 1) * (1.2 + rnd() * .9), p = R.en(s, lat, 0), m = add(bx, bm[BL.length % 5], p.x, .35, p.z, rnd() * TAU, true); m.scale.setScalar(.7); BL.push({ m, s, x: p.x, z: p.z, v: null, t: 0 }); }
    tgt = E2;
    /* cañón de libros apilados (atajo) */
    const lib = [0x7a2e2e, 0x2e4a7a, 0x2e6a4a, 0xa8742e, 0x5a3a6a, 0x8a8a2e].map(c => mat(c, .7));
    const lib2 = lib;
    for (const l of [-1, 1]) for (let s = LIBROS.x0; s < LIBROS.x1; s += 3.2) { const p = R.en(s, l * 6.4, 0); let y = 0; for (let k = 0; k < 5; k++) { const h = .55 + rnd() * .35, w = 2.6 + rnd() * .6, bx = p.x + (rnd() - .5) * .5, bz = p.z + (rnd() - .5) * .3, br = (rnd() - .5) * .25, ci = (k + (s | 0)) % 6; LIB.push([w, h, bx, y, bz, br, ci]); caja(w, h, 3.2, bx, y, bz, lib[ci], br); y += h; } }
    tgt = E;
    /* cochecito de juguete que corre a tu lado y te pita */
    const co = new T.Group();   /* dinámico: no se funde */ [[1.5, .5, .9, 0xe74c3c, .35], [.8, .4, .8, 0xf5f5f5, .85]].forEach(([w, h, d, c, y]) => { const o = new T.Mesh(bx, mat(c, .35, .6)); o.scale.set(w, h, d); o.position.set(y > .5 ? -.15 : 0, y > .5 ? .72 : .38, 0); o.castShadow = true; co.add(o); });
    [[-.5, .17, .45], [.5, .17, .45], [-.5, .17, -.45], [.5, .17, -.45]].forEach(([x, y, z]) => { const r = new T.Mesh(new T.CylinderGeometry(.19, .19, .16, 10), mat(0x111111, .8)); r.rotation.x = Math.PI / 2; r.position.set(x, y, z); co.add(r); });
    const farol = new T.Mesh(new T.SphereGeometry(.1, 8, 6), new T.MeshBasicMaterial({ color: K(0xfff6a0), fog: false })); farol.position.set(.76, .42, .3); co.add(farol); W.add(co);
    /* la habitación al fondo: paredes, ventanal, sofá y estantería (para que el horizonte no sea un plano vacío) */
    const parM = mat(0xefe2cc, .9, .1);
    caja(1500, 300, 2, 340, 0, -430, parM); caja(1500, 300, 2, 340, 0, 430, parM); caja(2, 300, 900, -400, 0, 0, parM); caja(2, 300, 900, 1080, 0, 0, parM);
    caja(160, 110, 1, 330, 70, -427, new T.MeshBasicMaterial({ color: K(0xfffbe6), fog: false }));
    /* pulido de la habitación: papel pintado a rayas, rodapié, techo, marco del ventanal y cuadros */
    { const papel = (rep) => { const t = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#efe2cc'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#e4cfae' : '#d9b99a'; x.fillRect(i * 64 + 40, 0, 20, h); }
          x.fillStyle = 'rgba(160,90,70,.35)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * 64 + 20, cy = j * 64 + 32; x.beginPath(); x.ellipse(cx, cy, 5, 9, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(cx, cy - 12, 3, 0, TAU); x.fill(); }
          for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(90,60,40,${rnd() * .04})`; x.fillRect(rnd() * w, rnd() * h, 2, 2); } }, tira, true); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, 6); t.anisotropy = 8; return std({ map: t, roughness: .9, envMapIntensity: .15 }); };
      const pL = papel(40), pC = papel(24), rod = mat(0x6b4426, .6), tec = mat(0xf6ecda, .95);
      caja(1500, 300, 2, 340, 0, -428.5, pL); caja(1500, 300, 2, 340, 0, 428.5, pL); caja(2, 300, 900, -398.5, 0, 0, pC); caja(2, 300, 900, 1078.5, 0, 0, pC);
      caja(1500, 2, 900, 340, 300, 0, tec);
      caja(1500, 11, 3, 340, 0, -426, rod); caja(1500, 11, 3, 340, 0, 426, rod); caja(3, 11, 900, -396, 0, 0, rod); caja(3, 11, 900, 1076, 0, 0, rod);
      const mar = mat(0xf1e9d8, .5); caja(176, 5, 3, 330, 66, -426.5, mar); caja(176, 5, 3, 330, 180, -426.5, mar); caja(5, 114, 3, 246, 68, -426.5, mar); caja(5, 114, 3, 414, 68, -426.5, mar); caja(4, 114, 3, 330, 68, -426.5, mar); caja(168, 4, 3, 330, 123, -426.5, mar);
      [[140, 110, '#6fa8dc', '#f6d365'], [195, 150, '#8fbf7f', '#e8a87c'], [640, 150, '#c58fd0', '#f7e08a'], [790, 120, '#e07a5f', '#81b29a']].forEach(([x, y, c1, c2]) => { const cu = lienzo(T, 128, 96, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,60,40,.55)'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * .35, h * .45); g.lineTo(w * .6, h); g.fill(); g.beginPath(); g.moveTo(w * .4, h); g.lineTo(w * .75, h * .35); g.lineTo(w, h); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(w * .75, h * .25, 9, 0, TAU); g.fill(); }, tira, true);
        caja(46, 34, 2.5, x, y, -426.6, mat(0x5a3a1e, .5)); caja(40, 28, 2.8, x, y + 3, -426.3, new T.MeshBasicMaterial({ map: cu, fog: false })); }); }
    tgt = E2; const sof = mat(0x8e5a3c, .85); caja(90, 14, 30, 120, 0, -330, sof); caja(90, 26, 8, 120, 0, -343, sof); caja(10, 20, 30, 70, 0, -330, sof); caja(10, 20, 30, 170, 0, -330, sof);
    for (let i = 0; i < 5; i++) caja(110, 3, 16, 520, 18 + i * 22, -410, mad); caja(112, 120, 3, 520, 0, -418, mad);
    for (let i = 0; i < 40; i++) caja(2 + rnd() * 2, 8 + rnd() * 10, 8, 470 + i * 2.7, 20 + (i % 5) * 22, -410, lib2[i % 6]);
    /* gatera de cartón al final: marco de listones y boca oscura */
    const gx = GATERA_X; caja(1, 7, 22, gx, 0, 0, mat(0xb98a55, .8)); caja(1.1, 4.6, 7.4, gx - .1, 0, 0, new T.MeshBasicMaterial({ color: K(0x07050a), fog: false })); caja(1, 3, 9, gx + .1, 7, 0, mat(0x8a5a2e, .8));
    X.util.funde(T, E); X.util.funde(T, E2);
    /* ---------- los objetos modelados en Blender (packs/onride/shrinkrally/salon/): sustituyen a las primitivas en cuanto cargan; si falla algo, se quedan las de primitivas ---------- */
    let propsG = null;
    MC.rallyProps(X, 'salon').then(P => {
      propsG = P; const { clon, pz } = P, RAD = Math.PI;
      W.remove(E2);
      const pon = (m, x, y, z, s, ry) => { m.position.set(x, y, z); m.scale.setScalar(s || 10); if (ry) m.rotation.y = ry; W.add(m); return m; };
      const inst = (nom, items) => { if (!items.length) return; const o = pz[nom], im = new T.InstancedMesh(o.geometry, o.material, items.length), d = new T.Object3D(); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
        items.forEach((it, i) => { d.position.set(it.x, it.y || 0, it.z); d.rotation.set(0, it.ry || 0, 0); d.scale.set(it.sx || 10, it.sy || 10, it.sz || 10); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); W.add(im); };
      pon(clon('casa'), hx, 0, hz, 10, RAD);
      [[330, 112, 0], [470, -96, 1], [560, 96, 2]].forEach(([x, z, i]) => pon(clon('casita' + i), x, 0, z, 8.6 + i * 1.4, z > 0 ? 0 : RAD));
      for (let k = 0; k < 3; k++) inst('fig' + k, FIG.filter(f => f[2] % 3 === k).map(f => ({ x: f[0], z: f[1], ry: (f[0] * 7.3) % 6.28 })));
      for (let k = 0; k < 2; k++) inst('arbol' + k, ARB.filter((a, i) => i % 2 === k).map(a => ({ x: a[0], z: a[1], ry: (a[0] * 3.1) % 6.28, sx: 10 * a[2], sy: 10 * a[2], sz: 10 * a[2] })));
      for (let k = 0; k < 6; k++) inst('libro' + k, LIB.filter(b => b[6] === k).map(b => ({ x: b[2], y: b[3], z: b[4], ry: b[5], sx: b[0] / .29, sy: b[1] / .07, sz: 10 })));
      pon(clon('sofa'), 120, 0, -330, 4.5, RAD); pon(clon('estanteria'), 520, 0, -410, 100, RAD); pon(clon('gatera'), gx, 0, 0, 10, RAD / 2);
      /* los bloques que saltan: cada uno es un grupo (la animación mueve su centro) con el modelo dentro */
      BL.forEach((b, i) => { const g = new T.Group(), c = clon('bloque' + (i % 5)); c.scale.setScalar(10); c.position.set(0, -.35, 0); g.add(c); g.position.copy(b.m.position); g.rotation.copy(b.m.rotation); W.add(g); W.remove(b.m); b.m = g; });
      /* cochecito: carrocería con faros, a tu lado */
      co.children.slice().forEach(c => { if (c !== farol) co.remove(c); }); const cg = new T.Group(), cc = clon('coche'); cc.scale.setScalar(10); cg.rotation.y = -RAD / 2; cg.add(cc); co.add(cg);
      ['cristal_cabina_cristal'].forEach(n => { const w = pz[n]; if (w) { const c = new T.Mesh(w.geometry, w.material); c.scale.setScalar(10); cg.add(c); } });
    }).catch(e => console.warn('SHRINK RALLY · salón · modelos de Blender', e));
    /* ---------- animación ---------- */
    Z.avanza = (dt, tR, tl, est, o, corre, q0) => { const s = est.s;
      if (X.sombras && sol.castShadow) { sol.position.set(q0.x - 80, 140, q0.z + 90); sol.target.position.set(q0.x, 0, q0.z); sol.target.updateMatrixWorld(); }
      BL.forEach(b => { if (s < b.s - 8) { b.v = null; b.m.position.set(b.x, .35, b.z); b.m.rotation.x = b.m.rotation.z = 0; return; }
        if (!b.v && s > b.s - 1 && Math.hypot(q0.x - b.x, q0.z - b.z) < 3.4) { const l = Math.hypot(b.x - q0.x, b.z - q0.z) || 1; b.v = [(b.x - q0.x) / l * (3 + rnd() * 3), 7 + rnd() * 3, (b.z - q0.z) / l * (3 + rnd() * 3), (rnd() - .5) * 8]; b.t = tR; if (Z.son) Z.son('boing', b.m.position, .9); }
        if (b.v) { const k = Math.min(tR - b.t, 3.2); let y = .35 + b.v[1] * k - 4.9 * k * k, f = 1; if (y < .35) { const kb = 2 * b.v[1] / 9.8; y = .35 + (k > kb ? Math.abs(b.v[1] * .4 * (k - kb) - 4.9 * (k - kb) ** 2) : 0); f = .5; }
          b.m.position.set(b.x + b.v[0] * k * f, Math.max(.35, y), b.z + b.v[2] * k * f); b.m.rotation.x = b.v[3] * k; b.m.rotation.z = b.v[3] * k * .6; } });
      const sc = Math.min(s + 16 + 3 * Math.sin(tR * .9), R.N * R.ds - 4), pc = R.en(sc, 5.4, 0), pd = R.en(sc + 1, 5.4, 0); co.position.set(pc.x, pc.y, pc.z); co.rotation.y = Math.atan2(-(pd.z - pc.z), pd.x - pc.x); farol.visible = Math.sin(tR * 9) > -.3; const bt = Math.floor(tR / 5.5); if (bt !== Z._bt) { Z._bt = bt; if (Z.son && (est.v > 1)) Z.son('pita', co.position, .8); } };
    Z.quita = () => { if (propsG) propsG.quita(); };
    return Z; };

  MC.rallyDefs.defs = MC.rallyDefs.defs.filter(d => d.zona !== 'salon' && d.zona !== 'pista').concat([MC.rutas.salon]);
  if (MC.rally) MC.rally.defs = MC.rallyDefs.defs;
})();
