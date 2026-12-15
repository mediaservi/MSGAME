/* OnRide · SHRINK RALLY · fase 2 · COCINA GIGANTE (v52.2, BETA)
   Escala ×100: el camión mide como una hormiga. Encimera de granito, cañón de tenedores, tazón de leche con cereales (se circula por el borde),
   tostada, cinta métrica como puente y una puerta oscura al final. Todo lo animado depende de la posición del camión (q0.x), así que se puede rebobinar. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster || !ORMUNDOS.microcoaster.rallyDefs) return;
  const MC = ORMUNDOS.microcoaster, TAU = Math.PI * 2, OJO = 2.1;
  const BOL = { x: 365, z: 0, r: 45.5, h: 17 }, TENEDOR = { x0: 190, x1: 262, hueco: 7.2, alto: 26 }, CINTA = { x0: BOL.x + 262, x1: BOL.x + 398 };

  /* ---------- la ruta: recta con ese, cañón, rampa, borde del tazón, bajada, tostada, puente de cinta, mesa ---------- */
  const RUTA = [[0, 0, 0], [40, 0, 0], [80, 0, 12], [120, 0, -6], [160, 0, 0], [190, 0, 0], [226, 0, 0], [262, 0, 0], [286, 2, 0], [306, 8, 0]];
  for (let a = 180; a >= 0; a -= 20) RUTA.push([BOL.x + BOL.r * Math.cos(a * TAU / 360), BOL.h, BOL.z + BOL.r * Math.sin(a * TAU / 360)]);
  RUTA.push([BOL.x + BOL.r + 24, 10, 0], [BOL.x + BOL.r + 50, 3, 0], [BOL.x + BOL.r + 80, 0, 0], [BOL.x + 134, 0, 0], [BOL.x + 150, 7, 0], [BOL.x + 166, 0, 0], [BOL.x + 200, 0, 0],
    [CINTA.x0 - 20, 0, 0], [CINTA.x0, 0, 0], [(CINTA.x0 + CINTA.x1) / 2, -3.5, 0], [CINTA.x1, 0, 0], [CINTA.x1 + 40, 0, 0], [CINTA.x1 + 80, 0, 0]);
  MC.rutas.cocina = { zona: 'cocina', ruta: RUTA, salto: [], pos: [0, 0, 0], op: { energia: true, v0: 9, vmin: 9, vmax: 17, roz: .008, espera: 1.2, final: false, velo: true } };

  MC.zonas.cocina = function (X) {
    const { T, K, W, R, std, tira, lienzo, semilla, S, ss } = X, rnd = semilla(91), Z = { obstaculos: [], escala: 100 };
    const FONDO = 0xf2e6d2; S.background = K(FONDO); S.fog = new T.Fog(K(FONDO), 260, 1500);
    W.add(new T.HemisphereLight(K(0xfff4e0), K(0x8a7a66), X.env ? .32 : .8));
    const sol = new T.DirectionalLight(K(0xfff0d8), 1.3); sol.position.set(-120, 200, 120); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -90; c.right = c.top = 90; c.near = 1; c.far = 600; sol.shadow.bias = -.0006; sol.shadow.normalBias = .06; sol.shadow.radius = 3; }
    const mat = (c, r, e) => std({ color: K(c), roughness: r == null ? .5 : r, envMapIntensity: e == null ? .5 : e });
    const caja = (w, h, d, x, y, z, m, ry) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry || 0; o.castShadow = o.receiveShadow = true; W.add(o); return o; };
    const sDeX = x => { for (let i = 0; i < R.N; i++) if (R.P[i].x >= x && i > R.N * .6) return i * R.ds; return R.N * R.ds; };
    /* encimera de granito */
    const gt = lienzo(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#b9b2a6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 120 + rnd() * 110 | 0; x.fillStyle = `rgba(${v},${v - 6},${v - 14},${.25 + rnd() * .4})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } }, tira, true);
    gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.repeat.set(24, 10); gt.anisotropy = 8;
    const enc = new T.Mesh(new T.PlaneGeometry(1500, 640), std({ map: gt, roughness: .3, envMapIntensity: .6 })); enc.rotation.x = -Math.PI / 2; enc.position.set(380, -.02, 0); enc.receiveShadow = true; W.add(enc);
    /* pared de azulejos, ventana con halo, armarios y suelo lejano */
    const az = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#e9efe9'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b7c4bd'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }, tira, true);
    az.wrapS = az.wrapT = T.RepeatWrapping; az.repeat.set(30, 10);
    const pared = new T.Mesh(new T.PlaneGeometry(1500, 420), std({ map: az, roughness: .3, envMapIntensity: .4 })); pared.position.set(380, 210, -320); pared.receiveShadow = true; W.add(pared);
    caja(150, 120, 4, 430, 250, -317, new T.MeshBasicMaterial({ color: K(0xfffbe8), fog: false }));                    /* ventana */
    caja(166, 136, 2, 430, 250, -319, new T.MeshBasicMaterial({ color: K(0xffe9b0), fog: false, transparent: true, opacity: .35 }));
    for (let i = 0; i < 6; i++) caja(150, 150, 70, 20 + i * 160, 440, -285, mat(i % 2 ? 0xd9c3a0 : 0xcfb58c, .6), 0);                      /* armarios altos */
    const sue = new T.Mesh(new T.PlaneGeometry(4000, 3000), mat(0x9a8266, .8, .2)); sue.rotation.x = -Math.PI / 2; sue.position.set(380, -160, 0); W.add(sue);
    caja(1500, 160, 6, 380, -80, 322, mat(0xcdb48a, .6), 0);                                                              /* frente del mueble bajo la encimera */
    /* cañón de tenedores: dos muros de acero con ranuras entre púas, inclinados hacia la vía */
    const ace = std({ color: K(0xc9ced4), metalness: .9, roughness: .22, envMapIntensity: .9 });
    [-1, 1].forEach(l => { for (let x = TENEDOR.x0; x < TENEDOR.x1; x += 9) { const o = new T.Mesh(new T.BoxGeometry(7, TENEDOR.alto, 1.8), ace); o.position.set(x + 3.5, TENEDOR.alto / 2, l * (TENEDOR.hueco / 2 + 3)); o.rotation.x = -l * .12; o.castShadow = o.receiveShadow = true; W.add(o); } });
    caja(90, 3, 12, TENEDOR.x0 - 40, 1.5, -28, ace, .1); caja(90, 3, 12, TENEDOR.x1 + 40, 1.5, 28, ace, -.1);
    /* tazón: pared de loza con borde plano de 3 m sobre el que corre el camino, leche y cereales */
    const per = [[30, 0], [40, 3], [46.5, 12], [47, 17], [44, 17], [43.6, 12], [36, 3.4], [30, 3]].map(p => new T.Vector2(p[0], p[1]));
    const loza = new T.Mesh(new T.LatheGeometry(per, 48), new T.MeshStandardMaterial({ color: K(0xf4f1ea), roughness: .22, metalness: 0, side: T.DoubleSide, envMapIntensity: .8 })); loza.position.set(BOL.x, 0, BOL.z); loza.castShadow = loza.receiveShadow = true; W.add(loza);
    const leche = new T.Mesh(new T.CircleGeometry(40, 48), std({ color: K(0xfff9ee), roughness: .12, envMapIntensity: .9 })); leche.rotation.x = -Math.PI / 2; leche.position.set(BOL.x, 11.5, BOL.z); W.add(leche);
    const aro = new T.TorusGeometry(2.6, 1.1, 10, 22), ma = [mat(0xe8b25a, .6), mat(0xd9923a, .6), mat(0xf0c97a, .6)];
    const aros = []; for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 36, o = new T.Mesh(aro, ma[i % 3]); o.position.set(BOL.x + Math.cos(a) * r, 11.8, BOL.z + Math.sin(a) * r); o.rotation.set(-Math.PI / 2 + (rnd() - .5) * .5, 0, rnd() * TAU); o.castShadow = true; W.add(o); aros.push([o, o.position.y, rnd() * TAU]); }
    /* tostada con mordisco y mantequilla */
    const tx = BOL.x + 150, tos = caja(70, 6, 56, tx, 3, 0, mat(0xd29a52, .85), .15); tos.scale.set(1, 1, 1);
    caja(60, .6, 46, tx, 6.1, 0, mat(0xe9c36a, .35), .15); caja(30, 1, 20, tx - 6, 6.6, 4, mat(0xf3dc78, .3), .4);
    /* cinta métrica: cinta amarilla con números (el camión rueda sobre ella) y su carcasa */
    const cn = lienzo(T, 1024, 128, (x, w, h) => { x.fillStyle = '#f1c40f'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center';
      for (let i = 0; i < 20; i++) { x.fillRect(i * w / 20, 0, 3, i % 5 ? 22 : 40); if (i % 5 === 0) x.fillText(String(i / 5 * 10), i * w / 20 + 26, 88); } }, tira, true);
    cn.wrapS = T.RepeatWrapping; const sc0 = sDeX(CINTA.x0), sc1 = sDeX(CINTA.x1);
    { const pos = [], uv = [], idx = [], v = new T.Vector3(), n = Math.round((sc1 - sc0) / 1.5);
      for (let i = 0; i <= n; i++) { const s = sc0 + (sc1 - sc0) * i / n; [-2.3, 2.3].forEach((l, k) => { R.en(s, l, 0, v, true); pos.push(v.x, v.y, v.z); uv.push((s - sc0) / 20, k); }); if (i) { const b = i * 2; idx.push(b - 2, b - 1, b + 1, b - 2, b + 1, b); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const cm = new T.Mesh(g, std({ map: cn, roughness: .35, side: T.DoubleSide, envMapIntensity: .6 })); cm.castShadow = cm.receiveShadow = true; cm.frustumCulled = false; W.add(cm); }
    caja(52, 30, 36, CINTA.x0 - 30, 15, 0, mat(0xe0c200, .35, .8));                                                         /* carcasa */
    caja(52, 30, 36, CINTA.x1 + 30, 15, 0, mat(0x2a2a2a, .5));
    /* el camino de plástico en todo lo que no es cinta */
    W.add(MC.rallyDefs.camino(X, R, [[0, sc0 - 1], [sc1 + 1, R.N * R.ds]], { ancho: 2.3 }));
    /* puerta oscura al final */
    caja(160, 150, 6, CINTA.x1 + 130, 75, 0, new T.MeshBasicMaterial({ color: K(0x0a0710), fog: false }));
    /* la hormiga que saluda, el gato que mira, la mosca, la cuchara que cae, la gota de leche y migas por la encimera */
    const hor = mat(0x2a1208, .5), cuerpo = new T.Group(); [[0, 3.2, 0, 3.4], [-5, 3, 0, 2.6], [4.5, 3.4, 0, 2]].forEach(p => { const e = new T.Mesh(new T.SphereGeometry(p[3], 14, 10), hor); e.position.set(p[0], p[1], p[2]); e.castShadow = true; cuerpo.add(e); });
    const brazo = new T.Mesh(new T.CylinderGeometry(.35, .35, 5, 6), hor); brazo.position.set(5.5, 6.5, 0); cuerpo.add(brazo); cuerpo.position.set(60, 0, -14); cuerpo.scale.setScalar(2.2); W.add(cuerpo);
    const gato = new T.Group(), pel = mat(0xd9a05a, .9, .2); const cu = new T.Mesh(new T.SphereGeometry(70, 20, 14), pel); cu.scale.set(2, .78, .95); cu.position.y = 62; gato.add(cu);
    const ca = new T.Group(); ca.position.set(-118, 92, 0); const cab = new T.Mesh(new T.SphereGeometry(36, 20, 14), pel); cab.scale.set(1.05, .9, 1.15); ca.add(cab);
    [-1, 1].forEach(l => { const o = new T.Mesh(new T.ConeGeometry(14, 28, 4), pel); o.position.set(-6, 40, l * 24); ca.add(o); const oj = new T.Mesh(new T.SphereGeometry(7, 10, 8), new T.MeshBasicMaterial({ color: K(0xc8ff3a), fog: false })); oj.position.set(-34, 8, l * 17); ca.add(oj); const pu = new T.Mesh(new T.SphereGeometry(3.4, 8, 6), new T.MeshBasicMaterial({ color: 0x050505, fog: false })); pu.position.set(-39, 8, l * 17); ca.add(pu); });
    gato.add(ca); const cola = new T.Group(); cola.position.set(100, 50, 0); const cl = new T.Mesh(new T.CylinderGeometry(9, 12, 150, 10), pel); cl.position.y = 75; cola.add(cl); gato.add(cola);
    gato.position.set(BOL.x + 270, 0, -170); gato.rotation.y = .4; gato.traverse(o => { o.castShadow = true; }); W.add(gato);
    const mosca = new T.Group(); mosca.add(new T.Mesh(new T.SphereGeometry(1.1, 8, 6), mat(0x111111, .4)));
    [-1, 1].forEach(l => { const a = new T.Mesh(new T.PlaneGeometry(2.2, 1), new T.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .55, side: T.DoubleSide })); a.position.set(0, .8, l * 1.1); a.rotation.x = l * 1.0; mosca.add(a); }); W.add(mosca);
    const cuch = new T.Group(); const cb = new T.Mesh(new T.SphereGeometry(10, 16, 10), ace); cb.scale.set(1.6, .35, 1); cuch.add(cb); const cm2 = new T.Mesh(new T.BoxGeometry(46, 2.4, 5), ace); cm2.position.x = 30; cuch.add(cm2); cuch.position.set(130, 90, 30); W.add(cuch);
    const gota = new T.Mesh(new T.SphereGeometry(4, 12, 10), std({ color: K(0xfff9ee), roughness: .1 })); gota.scale.y = 1.4; W.add(gota);
    for (let i = 0; i < 70; i++) { const x = -60 + rnd() * 1000, z = -220 + rnd() * 440; if (R.cerca(x, z) < 6) continue; const o = new T.Mesh(aro, ma[i % 3]); o.scale.setScalar(.35 + rnd() * .4); o.position.set(x, .6, z); o.rotation.set(-Math.PI / 2 + (rnd() - .5) * .7, 0, rnd() * TAU); o.castShadow = true; W.add(o); }
    /* ---------- animación: todo función de la posición del camión ---------- */
    const sCuch = sDeX(110), sTos = sDeX(BOL.x + 150), sCin0 = sDeX(CINTA.x0), sCin1 = sDeX(CINTA.x1);
    Z.superficie = s => s > sCin0 + 1 && s < sCin1 - 1 ? 'cinta' : 'plastico';
    Z.zumbido = { v: 0, p: mosca.position };
    Z.pasa = (a, b, SN) => { const pasa = x => a < x && b >= x; if (pasa(sCuch)) SN.fx('metal', .3, 1.2); if (pasa(sTos - 6)) SN.fx('boing', 0, .8); if (pasa(sCin0)) SN.fx('tecla', 0); };
    let t = 0;
    Z.avanza = (dt, tR, tl, est, o, corre, q0) => { t += dt || 0; const x = q0.x;
      if (X.sombras && sol.castShadow) { sol.position.set(x - 120, 200, q0.z + 120); sol.target.position.set(x, 0, q0.z); sol.target.updateMatrixWorld(); }
      brazo.rotation.z = Math.sin(t * 6) * .6 - .3;
      cuch.position.y = 90 - 88 * ss(60, 110, x); cuch.rotation.z = (1 - ss(60, 110, x)) * .5; cuch.visible = x < 220;   /* la cuchara cae al paso del camión */
      gota.position.set(BOL.x + 4, 11.5 + 60 - ((t * 22) % 60), BOL.z + 6);
      aros.forEach(a => { a[0].position.y = a[1] + Math.sin(t * 1.2 + a[2]) * .22; });
      ca.lookAt(q0.x, 40, q0.z); ca.rotateY(Math.PI); cola.rotation.x = Math.sin(t * 1.6) * .35; cola.rotation.z = Math.sin(t * 1.1) * .15;
      mosca.position.set(BOL.x + 120 + Math.sin(t * 1.3) * 22, 14 + Math.sin(t * 2.1) * 4, 20 + Math.cos(t * 1.7) * 18); mosca.rotation.y = t * 2.2; Z.zumbido.v = Math.max(0, 1 - Math.hypot(q0.x - mosca.position.x, q0.z - mosca.position.z) / 60); };
    Z.quita = () => {};
    /* la vuelta a la estación: el embudo te escupe a la encimera y el camión rueda despacio hasta el andén (mismo mundo, mismo suelo) */
    Z.vuelta = X2 => { const R2 = X2.R, P2 = X2.util.portal(X2, [1, .5, .1], [1, .9, .4]); P2.position.copy(R2.en(0, 0, X2.CFG.ojo)).addScaledVector(R2.F[0], -6); P2.lookAt(P2.position.clone().add(R2.F[0])); W.add(P2);
      W.add(MC.rallyDefs.camino(X2, R2, [[0, R2.N * R2.ds]], { ancho: 2.3 }));
      return { obstaculos: [], quita() {}, avanza(dt, tR, tl, est, o, corre, q0) { P2.userData.avanza(tR); Z.avanza(dt, tR, tl, est, o, corre, q0); } }; };
    return Z; };
  MC.vuelta = { zona: 'cocina', de: 0, ruta: [[-170, 0, 76], [-140, 0, 54], [-108, 0, 34], [-74, 0, 18], [-40, 0, 7], [-14, 0, 1.2], [0, 0, 0]], salto: [], op: { energia: true, v0: 8, vmin: 2.5, vmax: 10, roz: .02, final: true, cola: 6 } };

  MC.rallyDefs.defs = [MC.rutas.cocina];
  if (/[?&]rally=pista/.test(location.search)) MC.rallyDefs.defs = [MC.rutas.pista];
  if (MC.rally) MC.rally.defs = MC.rallyDefs.defs;
})();
