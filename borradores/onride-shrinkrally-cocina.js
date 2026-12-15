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
    const FB = [], MIG = [];                                                                                               /* primitivas de reserva: se quitan en cuanto cargan los modelos de Blender */
    const sDeX = x => { for (let i = 0; i < R.N; i++) if (R.P[i].x >= x && i > R.N * .6) return i * R.ds; return R.N * R.ds; };
    /* encimera de granito */
    const gt = lienzo(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#b9b2a6'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 120 + rnd() * 110 | 0; x.fillStyle = `rgba(${v},${v - 6},${v - 14},${.25 + rnd() * .4})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } }, tira, true);
    gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.repeat.set(24, 10); gt.anisotropy = 8;
    const enc = new T.Mesh(new T.PlaneGeometry(1500, 640), std({ map: gt, roughness: .3, envMapIntensity: .6 })); enc.rotation.x = -Math.PI / 2; enc.position.set(380, -.02, 0); enc.receiveShadow = true; W.add(enc);
    /* pared de azulejos, ventana con halo, armarios y suelo lejano */
    const az = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#e9efe9'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b7c4bd'; x.lineWidth = 4; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } }, tira, true);
    az.wrapS = az.wrapT = T.RepeatWrapping; az.repeat.set(30, 10);
    const pared = new T.Mesh(new T.PlaneGeometry(1500, 420), std({ map: az, roughness: .3, envMapIntensity: .4 })); pared.position.set(380, 210, -320); pared.receiveShadow = true; W.add(pared);
    /* cierra la estancia: pared de enfrente, pared del fondo y techo, para que el horizonte no quede vacío */
    { const az2 = az.clone(); az2.needsUpdate = true; az2.repeat.set(30, 10); const pf = new T.Mesh(new T.PlaneGeometry(1500, 420), std({ map: az2, roughness: .3, envMapIntensity: .4 })); pf.rotation.y = Math.PI; pf.position.set(380, 210, 320); W.add(pf);
      const az3 = az.clone(); az3.needsUpdate = true; az3.repeat.set(18, 10); const pe = new T.Mesh(new T.PlaneGeometry(640, 420), std({ map: az3, roughness: .3, envMapIntensity: .4 })); pe.rotation.y = -Math.PI / 2; pe.position.set(1130, 210, 0); W.add(pe);
      const te = new T.Mesh(new T.PlaneGeometry(1500, 640), mat(0xf3ead8, .9)); te.rotation.x = Math.PI / 2; te.position.set(380, 420, 0); W.add(te);
      for (let i = 0; i < 6; i++) caja(150, 150, 70, 20 + i * 160, 440 - 0, 285, mat(i % 2 ? 0xd9c3a0 : 0xcfb58c, .6), 0); }
    caja(150, 120, 4, 430, 250, -317, new T.MeshBasicMaterial({ color: K(0xfffbe8), fog: false }));                    /* ventana */
    caja(166, 136, 2, 430, 250, -319, new T.MeshBasicMaterial({ color: K(0xffe9b0), fog: false, transparent: true, opacity: .35 }));
    for (let i = 0; i < 6; i++) caja(150, 150, 70, 20 + i * 160, 440, -285, mat(i % 2 ? 0xd9c3a0 : 0xcfb58c, .6), 0);                      /* armarios altos */
    const sue = new T.Mesh(new T.PlaneGeometry(4000, 3000), mat(0x9a8266, .8, .2)); sue.rotation.x = -Math.PI / 2; sue.position.set(380, -160, 0); W.add(sue);
    caja(1500, 160, 6, 380, -80, 322, mat(0xcdb48a, .6), 0);                                                              /* frente del mueble bajo la encimera */
    /* cañón de tenedores: dos muros de acero con ranuras entre púas, inclinados hacia la vía */
    const ace = std({ color: K(0xc9ced4), metalness: .9, roughness: .22, envMapIntensity: .9 });
    [-1, 1].forEach(l => { for (let x = TENEDOR.x0; x < TENEDOR.x1; x += 9) { const o = new T.Mesh(new T.BoxGeometry(7, TENEDOR.alto, 1.8), ace); o.position.set(x + 3.5, TENEDOR.alto / 2, l * (TENEDOR.hueco / 2 + 3)); o.rotation.x = -l * .12; o.castShadow = o.receiveShadow = true; W.add(o); FB.push(o); } });
    FB.push(caja(90, 3, 12, TENEDOR.x0 - 40, 1.5, -28, ace, .1), caja(90, 3, 12, TENEDOR.x1 + 40, 1.5, 28, ace, -.1));
    /* tazón: pared de loza con borde plano de 3 m sobre el que corre el camino, leche y cereales */
    const per = [[30, 0], [40, 3], [46.5, 12], [47, 17], [44, 17], [43.6, 12], [36, 3.4], [30, 3]].map(p => new T.Vector2(p[0], p[1]));
    const loza = new T.Mesh(new T.LatheGeometry(per, 48), new T.MeshStandardMaterial({ color: K(0xf4f1ea), roughness: .22, metalness: 0, side: T.DoubleSide, envMapIntensity: .8 })); loza.position.set(BOL.x, 0, BOL.z); loza.castShadow = loza.receiveShadow = true; W.add(loza);
    const leche = new T.Mesh(new T.CircleGeometry(40, 48), std({ color: K(0xfff9ee), roughness: .12, envMapIntensity: .9 })); leche.rotation.x = -Math.PI / 2; leche.position.set(BOL.x, 11.5, BOL.z); W.add(leche);
    const aro = new T.TorusGeometry(2.6, 1.1, 10, 22), ma = [mat(0xe8b25a, .6), mat(0xd9923a, .6), mat(0xf0c97a, .6)];
    const aros = []; for (let i = 0; i < 46; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 36, o = new T.Mesh(aro, ma[i % 3]); o.position.set(BOL.x + Math.cos(a) * r, 11.8, BOL.z + Math.sin(a) * r); o.rotation.set(-Math.PI / 2 + (rnd() - .5) * .5, 0, rnd() * TAU); o.castShadow = true; W.add(o); aros.push([o, o.position.y, rnd() * TAU]); }
    /* tostada con mordisco y mantequilla */
    const tx = BOL.x + 150, tos = caja(70, 6, 56, tx, 3, 0, mat(0xd29a52, .85), .15); tos.scale.set(1, 1, 1); FB.push(tos);
    FB.push(caja(60, .6, 46, tx, 6.1, 0, mat(0xe9c36a, .35), .15), caja(30, 1, 20, tx - 6, 6.6, 4, mat(0xf3dc78, .3), .4));
    /* cinta métrica: cinta amarilla con números (el camión rueda sobre ella) y su carcasa */
    const cn = lienzo(T, 1024, 128, (x, w, h) => { x.fillStyle = '#f1c40f'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center';
      for (let i = 0; i < 20; i++) { x.fillRect(i * w / 20, 0, 3, i % 5 ? 22 : 40); if (i % 5 === 0) x.fillText(String(i / 5 * 10), i * w / 20 + 26, 88); } }, tira, true);
    cn.wrapS = T.RepeatWrapping; const sc0 = sDeX(CINTA.x0), sc1 = sDeX(CINTA.x1);
    { const pos = [], uv = [], idx = [], v = new T.Vector3(), n = Math.round((sc1 - sc0) / 1.5);
      for (let i = 0; i <= n; i++) { const s = sc0 + (sc1 - sc0) * i / n; [-2.3, 2.3].forEach((l, k) => { R.en(s, l, 0, v, true); pos.push(v.x, v.y, v.z); uv.push((s - sc0) / 20, k); }); if (i) { const b = i * 2; idx.push(b - 2, b - 1, b + 1, b - 2, b + 1, b); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const cm = new T.Mesh(g, std({ map: cn, roughness: .35, side: T.DoubleSide, envMapIntensity: .6 })); cm.castShadow = cm.receiveShadow = true; cm.frustumCulled = false; W.add(cm); }
    FB.push(caja(52, 30, 36, CINTA.x0 - 30, 15, 0, mat(0xe0c200, .35, .8)));                                                         /* carcasa */
    FB.push(caja(52, 30, 36, CINTA.x1 + 30, 15, 0, mat(0x2a2a2a, .5)));
    /* el camino de plástico en todo lo que no es cinta */
    W.add(MC.rallyDefs.camino(X, R, [[0, sc0 - 1], [sc1 + 1, R.N * R.ds]], { ancho: 2.3 }));
    /* puerta oscura al final */
    { const dx = CINTA.x1 + 130, mar = mat(0xd9c7a3, .6), oscuro = new T.MeshBasicMaterial({ map: lienzo(T, 64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a0614'); gr.addColorStop(.62, '#1b0d2a'); gr.addColorStop(.9, '#6a3a2a'); gr.addColorStop(1, '#ffc46a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,220,160,${rnd() * .5})`; g.fillRect(rnd() * w, h * (.3 + rnd() * .65), 1, 1); } }, tira, true), fog: false });
      caja(120, 140, 6, dx, 0, 0, oscuro); caja(10, 150, 8, dx, 0, -65, mar); caja(10, 150, 8, dx, 0, 65, mar); caja(140, 10, 8, dx, 140, 0, mar); caja(2, 6, 3, dx - 2, 70, 50, mat(0xc9ced4, .25, .9));
      caja(140, 1, 140, dx - 8, 0, 0, new T.MeshBasicMaterial({ color: K(0xffe9b0), fog: false, transparent: true, opacity: .25 })); }
    /* la hormiga que saluda, el gato que mira, la mosca, la cuchara que cae, la gota de leche y migas por la encimera */
    /* la hormiga que saluda: abdomen, tórax y cabeza, seis patas articuladas, antenas y ojos; mira al camino y levanta una pata delantera */
    const hor = mat(0x2a1208, .45, .5), cuerpo = new T.Group(), esf = (r, x, y, z, sx, sy, sz) => { const e = new T.Mesh(new T.SphereGeometry(r, 18, 12), hor); e.position.set(x, y, z); e.scale.set(sx || 1, sy || 1, sz || 1); e.castShadow = true; cuerpo.add(e); return e; };
    esf(3.4, 0, 3.6, -6.2, 1, .95, 1.5); esf(2.1, 0, 3.7, -1.2, 1, .9, 1.2); esf(2.5, 0, 4.2, 2.6, 1, .95, 1);
    [-1, 1].forEach(l => { const oj = new T.Mesh(new T.SphereGeometry(.7, 10, 8), new T.MeshBasicMaterial({ color: 0xf5f0e8 })); oj.position.set(l * 1.5, 4.9, 4.4); cuerpo.add(oj);
      for (let k = 0; k < 3; k++) { const pa = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(.22, .18, 4, 6), hor), b = new T.Mesh(new T.CylinderGeometry(.18, .12, 4.6, 6), hor); a.position.y = 2; b.position.y = 2.3; const cod = new T.Group(); cod.position.y = 4; cod.add(b); pa.add(a, cod); pa.position.set(l * 1.4, 3.2, -1.6 + k * 2.2); pa.rotation.z = -l * 2.55; cod.rotation.z = -l * .55; cuerpo.add(pa); if (k === 2 && l === 1) cuerpo.userData.pata = pa; }
      const an = new T.Mesh(new T.CylinderGeometry(.1, .1, 5, 5), hor); an.position.set(l * 1.3, 7.2, 5.6); an.rotation.set(.9, 0, -l * .5); cuerpo.add(an); });
    cuerpo.position.set(60, 0, -14); cuerpo.scale.setScalar(2.2); W.add(cuerpo);
    const brazo = { rotation: { set() {}, get z() { return 0; }, set z(v) { const pa = cuerpo.userData.pata; if (pa) pa.rotation.x = -1.2 + v * .8; } } };
    /* el gato sentado: cuerpo, pecho blanco, cabeza con hocico, orejas, ojos con pupila rasgada, bigotes, patas y cola */
    const gato = new T.Group(), pel = mat(0xd9a05a, .9, .2), blanco = mat(0xf5ede0, .9, .2), rosa = mat(0xe58aa0, .6);
    const parte = (g, m, x, y, z, sx, sy, sz, pad) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx || 1, sy || 1, sz || 1); o.castShadow = true; (pad || gato).add(o); return o; };
    const sp = new T.SphereGeometry(1, 20, 14);
    parte(sp, pel, 0, 62, 0, 52, 66, 50); parte(sp, blanco, 0, 56, 30, 34, 44, 22);
    [-1, 1].forEach(l => { parte(new T.CylinderGeometry(9, 11, 54, 12), pel, l * 22, 27, 36, 1, 1, 1); parte(sp, blanco, l * 22, 3, 44, 13, 8, 16); });
    const ca = new T.Group(); ca.position.set(0, 128, 8); gato.add(ca);
    parte(sp, pel, 0, 0, 0, 40, 36, 36, ca); parte(sp, blanco, 0, -9, 26, 21, 15, 13, ca); parte(sp, rosa, 0, -3, 36, 4.5, 3.4, 3, ca);
    [-1, 1].forEach(l => { const o = parte(new T.ConeGeometry(14, 28, 4), pel, l * 24, 34, -2, 1, 1, .5, ca); o.rotation.z = -l * .28; parte(new T.ConeGeometry(8, 20, 4), rosa, l * 24, 32, 0, 1, 1, .4, ca).rotation.z = -l * .28;
      parte(sp, new T.MeshBasicMaterial({ color: K(0xc8ff3a), fog: false }), l * 15, 6, 29, 8.5, 9.5, 4, ca); parte(sp, new T.MeshBasicMaterial({ color: 0x050505, fog: false }), l * 15, 6, 33, 2.4, 8.5, 2, ca);
      for (let k = 0; k < 3; k++) { const b = parte(new T.CylinderGeometry(.35, .2, 34, 4), blanco, l * 24, -7 - k * 3, 30, 1, 1, 1, ca); b.rotation.z = l * (1.28 + k * .12); b.position.x = l * 32; } });
    const cola = new T.Group(); cola.position.set(40, 14, -20); gato.add(cola); const cl = parte(new T.CylinderGeometry(7, 10, 120, 12), pel, 22, 52, 0, 1, 1, 1, cola); cl.rotation.z = -.55; parte(sp, pel, 58, 112, 0, 8, 8, 8, cola);
    gato.position.set(BOL.x + 270, 0, -170); gato.scale.setScalar(1.15); gato.traverse(o => { o.castShadow = true; }); W.add(gato);
    /* cacharros de cocina de tamaño gigante, lejos del camino */
    const loza2 = mat(0xf4f1ea, .25, .7), taza = new T.Group(); taza.add(new T.Mesh(new T.CylinderGeometry(24, 20, 36, 28, 1, true), new T.MeshStandardMaterial({ color: K(0x2e86c1), roughness: .25, side: T.DoubleSide }))); const asa = new T.Mesh(new T.TorusGeometry(13, 3.2, 10, 20, Math.PI * 1.2), new T.MeshStandardMaterial({ color: K(0x2e86c1), roughness: .25 })); asa.position.x = 24; asa.rotation.z = -Math.PI * .6; taza.add(asa); taza.position.set(470, 18, 150); taza.traverse(o => { o.castShadow = true; }); W.add(taza); FB.push(taza);
    const sal = new T.Group(); sal.add(new T.Mesh(new T.CylinderGeometry(16, 18, 46, 20), loza2), new T.Mesh(new T.SphereGeometry(16, 20, 10, 0, TAU, 0, Math.PI / 2), mat(0xc9ced4, .25, .9))); sal.children[1].position.y = 23; sal.position.set(120, 23, 130); sal.traverse(o => { o.castShadow = true; }); W.add(sal); FB.push(sal);
    for (let i = 0; i < 6; i++) FB.push(caja(14, 14, 14, 300 + (i % 3) * 15 + (i > 2 ? 7 : 0), 7 + (i > 2 ? 14 : 0), 120 - (i > 2 ? 0 : 0) + (i % 2) * 4, mat(0xfaf6ec, .8), .1 * i));                  /* terrones de azúcar */
    FB.push(caja(70, 60, 30, 20, 30, 160, mat(0xe0c200, .5), .2));                                                                                              /* mantequilla */
    caja(90, 130, 44, 250, 65, -230, new T.MeshStandardMaterial({ map: lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#e63946'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd166'; x.beginPath(); x.arc(w / 2, 120, 70, 0, TAU); x.fill(); x.fillStyle = '#1d3557'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.fillText('CEREAL', w / 2, 140); x.fillStyle = '#fff'; x.fillRect(20, 210, w - 40, 22); }, tira, true), roughness: .6 }), -.25);   /* caja de cereales */
    const mosca = new T.Group(); mosca.add(new T.Mesh(new T.SphereGeometry(1.1, 8, 6), mat(0x111111, .4)));
    [-1, 1].forEach(l => { const a = new T.Mesh(new T.PlaneGeometry(2.2, 1), new T.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: .55, side: T.DoubleSide })); a.position.set(0, .8, l * 1.1); a.rotation.x = l * 1.0; mosca.add(a); }); W.add(mosca);
    const cuch = new T.Group(); const cb = new T.Mesh(new T.SphereGeometry(10, 16, 10), ace); cb.scale.set(1.6, .35, 1); cuch.add(cb); const cm2 = new T.Mesh(new T.BoxGeometry(46, 2.4, 5), ace); cm2.position.x = 30; cuch.add(cm2); cuch.position.set(130, 90, 30); W.add(cuch);
    const gota = new T.Mesh(new T.SphereGeometry(4, 12, 10), std({ color: K(0xfff9ee), roughness: .1 })); gota.scale.y = 1.4; W.add(gota);
    for (let i = 0; i < 70; i++) { const x = -60 + rnd() * 1000, z = -220 + rnd() * 440; if (R.cerca(x, z) < 6) continue; const o = new T.Mesh(aro, ma[i % 3]); o.scale.setScalar(.35 + rnd() * .4); o.position.set(x, .6, z); o.rotation.set(-Math.PI / 2 + (rnd() - .5) * .7, 0, rnd() * TAU); o.castShadow = true; W.add(o); FB.push(o); MIG.push(o); }
    /* ---------- animación: todo función de la posición del camión ---------- */
    const sCuch = sDeX(110), sTos = sDeX(BOL.x + 150), sCin0 = sDeX(CINTA.x0), sCin1 = sDeX(CINTA.x1);
    Z.superficie = s => s > sCin0 + 1 && s < sCin1 - 1 ? 'cinta' : 'plastico';
    Z.zumbido = { v: 0, p: mosca.position };
    Z.pasa = (a, b, SN) => { const pasa = x => a < x && b >= x; if (pasa(sCuch)) SN.fx('metal', .3, 1.2); if (pasa(sTos - 6)) SN.fx('boing', 0, .8); if (pasa(sCin0)) SN.fx('tecla', 0); };
    /* ---------- los objetos modelados en Blender (un atlas, packs/onride/shrinkrally/cocina/): sustituyen a los de primitivas en cuanto cargan; si falla algo, se quedan los de primitivas ---------- */
    let propsG = null, cuchaG, cabG, colaG, pataG, moscaG, bob = null;
    MC.rallyProps(X, 'cocina').then(P => {
      propsG = P; const { clon, pz } = P, RAD = Math.PI;
      const pon = (m, x, y, z, s, ry) => { m.position.set(x, y, z); m.scale.setScalar(s || 100); if (ry) m.rotation.y = ry; W.add(m); return m; };
      [cuerpo, gato, mosca, cuch, loza].concat(FB).forEach(o => { if (o.parent) o.parent.remove(o); });
      pon(clon('cuenco'), BOL.x, 0, BOL.z);
      /* aros de cereal: instanciados (3 variantes) y con el vaivén de antes */
      const dm = new T.Object3D(), arI = [0, 1, 2].map(v => { const n = aros.filter((_, i) => i % 3 === v).length, im = new T.InstancedMesh(pz['aro' + v].geometry, pz['aro' + v].material, n); im.castShadow = true; im.frustumCulled = false; W.add(im); return im; });
      const arP = aros.map((a, i) => ({ im: arI[i % 3], k: Math.floor(i / 3), x: a[0].position.x, z: a[0].position.z, y0: a[1], ph: a[2], rx: a[0].rotation.x + RAD / 2, rz: a[0].rotation.z }));
      aros.forEach(a => { if (a[0].parent) a[0].parent.remove(a[0]); });   /* los aros de reserva sobraban bajo los instanciados */
      bob = t => { arP.forEach(a => { dm.position.set(a.x, a.y0 - 1.15 + Math.sin(t * 1.2 + a.ph) * .22, a.z); dm.rotation.set(a.rx, a.rz, 0); dm.scale.setScalar(100); dm.updateMatrix(); a.im.setMatrixAt(a.k, dm.matrix); }); arI.forEach(im => { im.instanceMatrix.needsUpdate = true; }); }; bob(0);
      { const im = new T.InstancedMesh(pz.aro1.geometry, pz.aro1.material, MIG.length); im.castShadow = true; im.frustumCulled = false;
        MIG.forEach((o, i) => { dm.position.set(o.position.x, o.position.y - 1.15 * o.scale.x, o.position.z); dm.rotation.set(o.rotation.x + RAD / 2, o.rotation.z, 0); dm.scale.setScalar(100 * o.scale.x); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); }); W.add(im); }
      /* cañón de tenedores y mangos */
      /* menos llamadas: las púas y los terrones (piezas fijas iguales) van en una sola malla instanciada */
      const inst = ms => { if (!ms.length) return; const im = new T.InstancedMesh(ms[0].geometry, ms[0].material, ms.length); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; ms.forEach((m, i) => { m.updateMatrix(); im.setMatrixAt(i, m.matrix); if (m.parent) m.parent.remove(m); }); W.add(im); };
      const puas = []; [-1, 1].forEach(l => { for (let x = TENEDOR.x0; x < TENEDOR.x1; x += 9) { const m = pon(clon('pua'), x + 3.5, 0, l * (TENEDOR.hueco / 2 + 3)); m.rotation.x = -l * .12; puas.push(m); } }); inst(puas);
      pon(clon('mango'), TENEDOR.x0 - 40, 0, -28, 100, .1); pon(clon('mango'), TENEDOR.x1 + 40, 0, 28, 100, -.1);
      cuchaG = pon(clon('cuchara'), 130, 90, 30, 80);
      { const m = pon(clon('tostada'), tx, 0, 0, 100, .15); m.scale.set(100, 86, 100); }
      pon(clon('taza'), 470, 0, 150); pon(clon('salero'), 120, 0, 130); pon(clon('mantequilla'), 20, 0, 160, 100, .2);
      { const te = []; for (let i = 0; i < 6; i++) te.push(pon(clon('terron'), 300 + (i % 3) * 15 + (i > 2 ? 7 : 0), i > 2 ? 14 : 0, 120 + (i % 2) * 4, 100, .1 * i)); inst(te); }
      pon(clon('carcasa_a'), CINTA.x0 - 30, 0, 0); pon(clon('carcasa_b'), CINTA.x1 + 30, 0, 0, 100, RAD);
      /* hormiga que saluda (la pata delantera es una pieza aparte con su pivote en el hombro) */
      { const ah = new T.Group(), ab = clon('hormiga'), ap = clon('hormiga_pata'); ap.position.sub(ab.position); ab.position.set(0, 0, 0); ah.add(ab, ap); pataG = ap; ah.position.copy(cuerpo.position); ah.rotation.y = RAD; ah.scale.setScalar(100); W.add(ah); }
      /* gato sentado: cuerpo, cabeza que sigue al camión y cola que se mece */
      { const gb = clon('gato'), gc = clon('gato_cabeza'), gt = clon('gato_cola'); gc.position.sub(gb.position); gt.position.sub(gb.position); gb.position.set(0, 0, 0);
        cabG = new T.Group(); cabG.position.copy(gc.position); gc.position.set(0, 0, 0); gc.rotation.y = RAD; cabG.add(gc); colaG = gt;
        const G = new T.Group(); G.add(gb, cabG, gt); G.position.copy(gato.position); G.rotation.y = RAD; G.scale.setScalar(115); W.add(G); }
      /* mosca: cuerpo con alas translúcidas que baten */
      { const mg = new T.Group(), mb = clon('mosca'), o0 = mb.position.clone(); mb.position.set(0, 0, 0); mg.add(mb); mg.userData.alas = [];
        ['cristal_ala-1', 'cristal_ala1'].forEach(n => { const w = pz[n]; if (!w) return; w.geometry.translate(-o0.x, -o0.y, -o0.z); const c = new T.Mesh(w.geometry, w.material); c.renderOrder = 2; mg.add(c); mg.userData.alas.push(c); });
        mg.scale.setScalar(60); moscaG = mg; W.add(mg); }
    }).catch(e => console.warn('SHRINK RALLY · cocina · modelos de Blender', e));
    let t = 0;
    Z.avanza = (dt, tR, tl, est, o, corre, q0) => { t += dt || 0; const x = q0.x;
      if (X.sombras && sol.castShadow) { sol.position.set(x - 120, 200, q0.z + 120); sol.target.position.set(x, 0, q0.z); sol.target.updateMatrixWorld(); }
      brazo.rotation.z = Math.sin(t * 6) * .6 - .3;
      cuch.position.y = 90 - 88 * ss(60, 110, x); cuch.rotation.z = (1 - ss(60, 110, x)) * .5; cuch.visible = x < 220;   /* la cuchara cae al paso del camión */
      gota.position.set(BOL.x + 4, 11.5 + 60 - ((t * 22) % 60), BOL.z + 6);
      aros.forEach(a => { a[0].position.y = a[1] + Math.sin(t * 1.2 + a[2]) * .22; });
      ca.lookAt(q0.x, 30, q0.z); cola.rotation.x = Math.sin(t * 1.6) * .35; cola.rotation.z = Math.sin(t * 1.1) * .15;
      mosca.position.set(BOL.x + 120 + Math.sin(t * 1.3) * 22, 14 + Math.sin(t * 2.1) * 4, 20 + Math.cos(t * 1.7) * 18); mosca.rotation.y = t * 2.2; Z.zumbido.v = Math.max(0, 1 - Math.hypot(q0.x - mosca.position.x, q0.z - mosca.position.z) / 60);
      if (cuchaG) { cuchaG.position.copy(cuch.position); cuchaG.rotation.copy(cuch.rotation); cuchaG.visible = cuch.visible; }       /* los modelos de Blender copian a los guiones de primitivas */
      if (cabG) cabG.lookAt(q0.x, 30, q0.z);
      if (colaG) { colaG.rotation.x = cola.rotation.x; colaG.rotation.z = cola.rotation.z; }
      if (pataG) pataG.rotation.y = Math.sin(t * 6) * .55 - .2;
      if (moscaG) { moscaG.position.copy(mosca.position); moscaG.rotation.y = mosca.rotation.y + Math.PI; moscaG.userData.alas.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * Math.sin(t * 75) * .45; }); }
      if (bob) bob(t); };
    Z.quita = () => { if (propsG) propsG.quita(); };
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
