/* OnRide · MICROCOASTER · zona TALLER (escala ratón, ×50: 1 cm de verdad = 0,5 m del mundo): el banco de carpintero del garaje.
   Sales de un portal en lo alto y caes al banco; eslalon entre tuercas junto al tablero de herramientas, curva junto al tornillo de banco
   (con la araña que baja de su hilo), túnel por dentro de un tubo de PVC, curva delante del ventilador (el viento te empuja),
   subida en cadena junto a la cinta métrica (que se recoge de golpe al pasar), la caja de herramientas y el salto desde el borde del banco.
   ORMUNDOS.microcoaster.rutas.taller (recorrido) y ORMUNDOS.microcoaster.zonas.taller(ctx) → { avanza, reinicia, quita, obstaculos, escala, balanceo, pasa } */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster) return;
  const MC = ORMUNDOS.microcoaster, TAU = Math.PI * 2, E = MC.CFG.mesa;
  const BANCO = { x0: -86, x1: 86, z0: -38, z1: 38, grueso: 3 }, SUELO = -45, PARED = -39.5, TECHO = 85, SOL = [.22, .62, -.75];
  const CAJA = { x0: -16, x1: 10, z0: 22, z1: 38, alto: 15.4 };   /* la caja de herramientas (arriba va la vía) */
  const RUTA = [
    [82, 26, -28], [70, 21.5, -28], [59, 12, -28], [49, 3.5, -28], [40, E, -28],          /* sales del portal y caes al banco */
    [26, E, -28], [10, E, -27], [-6, E, -28], [-22, E, -27],                              /* eslalon junto al tablero de herramientas */
    [-38, E, -24], [-50, E, -16], [-55, E, -5], [-48, E, 3],                              /* curva junto al tornillo de banco */
    [-38, .8, 4], [-28, 1.4, 4], [-6, 1.4, 4], [14, 1.4, 4], [24, .8, 4],                /* por dentro del tubo */
    [36, E, 5], [48, E, 10], [54, E, 19], [48, E, 27], [38, E, 30],                       /* delante del ventilador */
    [28, 1.2, 30], [20, 7, 30], [12, 14.6, 30], [6, 15.7, 30],                            /* subida en cadena junto a la cinta métrica */
    [-4, 15.7, 30], [-12, 15.5, 30],                                                      /* encima de la caja de herramientas */
    [-22, 8, 30], [-30, 1.5, 30], [-40, E, 30], [-54, E, 29],                             /* bajada */
    [-66, E, 30], [-73, E, 34], [-75, .9, 37.6]];                                         /* al borde del banco */
  const SALTO = [[-75.6, -.4, 42], [-76, -4, 47], [-76.5, -11, 52], [-77, -20, 57], [-77.5, -30, 62], [-78, -40, 66]];
  MC.rutas.taller = { zona: 'taller', ruta: RUTA, salto: SALTO, pos: [6000, 0, 0],
    op: { energia: true, v0: 9, cadena: [23, 26], vCadena: 7, vmin: 9, vmax: (p) => p.y - MC.CFG.ojo < 3 ? 13.5 : 40, roz: .012, portalY: -28, asoma: .8,
      suelo: (x, y, z) => (x > CAJA.x0 - 1 && x < CAJA.x1 + 1 && z > CAJA.z0 && y > 10) ? CAJA.alto : 0 } };

  MC.zonas.taller = function (X) {
    const { T, K, W, R, std, tira, lienzo, normales, fbm, vn, semilla, ss, cl, mz, CFG, S } = X;
    const rnd = semilla(5052026), o3 = new T.Object3D(), V3 = (x, y, z) => new T.Vector3(x, y, z), solV = V3(SOL[0], SOL[1], SOL[2]).normalize();
    const Z = { obstaculos: [], escala: 50 }; let fin = false;
    const NIEBLA = 0xcdb08a; S.background = K(NIEBLA); S.fog = new T.Fog(K(NIEBLA), 70, 640);   /* aire de serrín al trasluz */
    const lejos = (x, z, r) => R.cerca(x, z) > r;
    const sCerca = (x, z) => { let m = 1e18, b = 0; for (let i = 0; i < R.iBorde; i++) { const d = (R.P[i].x - x) ** 2 + (R.P[i].z - z) ** 2; if (d < m) { m = d; b = i; } } return b * R.ds; };
    const malla = (g, m, x, y, z, padre) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; (padre || W).add(o); return o; };
    const caja = (w, h, d, m, x, y, z, padre) => malla(new T.BoxGeometry(w, h, d), m, x, y, z, padre);
    const cil = (r1, r2, h, m, x, y, z, padre, n) => malla(new T.CylinderGeometry(r1, r2, h, n || 24), m, x, y, z, padre);
    const tubo = (a, b, r, m, padre) => { const d = b.clone().sub(a), o = malla(new T.CylinderGeometry(r, r, d.length(), 12), m, 0, 0, 0, padre); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return o; };
    const halo = lienzo(T, 64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
    const brillo = (c, tam, x, y, z, padre) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: halo, color: K(c), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(tam); sp.position.set(x, y, z); (padre || W).add(sp); return sp; };

    /* --- luz: sol bajo de tarde por la ventana del fondo y el cielo cálido del garaje --- */
    W.add(new T.HemisphereLight(K(0xffe9cf), K(0x5a4632), X.env ? .2 : .75));
    const sol = new T.DirectionalLight(K(0xffc98a), 2.1); sol.position.copy(solV).multiplyScalar(300); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -50; c.right = c.top = 50; c.near = 1; c.far = 500; sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; sol.shadow.radius = 3; }

    /* --- el tablero del banco: listones de haya encolados, con veta, nudos, rayas de lápiz y alguna mancha --- */
    const MAD = lienzo(T, 1024, 1024, (x, w, h) => { const N = 14, c = h / N, tonos = [[200, 150, 98], [186, 132, 79], [212, 168, 115], [172, 118, 66], [196, 146, 92]];
      const im = x.createImageData(w, h), d = im.data;
      for (let j = 0; j < h; j++) { const l = Math.floor(j / c), t = tonos[(l * 3 + 1) % 5], v = (j % c) / c;
        for (let i = 0; i < w; i++) { const u = i / w, g = fbm(u * 3 + l * 7.1, v * 1.4 + l, 11, 3), ve = Math.sin((v * 9 + g * 7 + u * 1.5) * TAU) * .5 + .5, k = (j * w + i) * 4;
          const m = .82 + .14 * g - .13 * Math.pow(ve, 6) + (vn(i * .9, j * .06, 4) - .5) * .06 - (j % c < 1.4 ? .25 : 0);
          d[k] = t[0] * m; d[k + 1] = t[1] * m; d[k + 2] = t[2] * m; d[k + 3] = 255; } }
      x.putImageData(im, 0, 0);
      for (let i = 0; i < 7; i++) { const cx = rnd() * w, cy = rnd() * h, r = 6 + rnd() * 10, g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 2.4); g.addColorStop(0, 'rgba(70,35,12,.9)'); g.addColorStop(.35, 'rgba(110,60,25,.55)'); g.addColorStop(1, 'rgba(110,60,25,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r * 3, r * 1.3, 0, 0, TAU); x.fill(); }   /* nudos */
      x.strokeStyle = 'rgba(60,40,30,.35)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { const y0 = rnd() * h, x0 = rnd() * w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + 60 + rnd() * 160, y0 + (rnd() - .5) * 8); x.stroke(); }   /* rayas de lápiz */
      for (let i = 0; i < 5; i++) { const cx = rnd() * w, cy = rnd() * h; x.fillStyle = 'rgba(90,50,20,.18)'; x.beginPath(); x.ellipse(cx, cy, 30 + rnd() * 50, 20 + rnd() * 30, rnd() * 3, 0, TAU); x.fill(); }   /* manchas */
      x.strokeStyle = 'rgba(255,240,220,.18)'; x.lineWidth = 1; for (let i = 0; i < 40; i++) { const y0 = rnd() * h, x0 = rnd() * w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + 10 + rnd() * 40, y0 + (rnd() - .5) * 30); x.stroke(); } }, tira);
    MAD.wrapS = MAD.wrapT = T.RepeatWrapping;
    const MADN = normales(T, 256, (u, v) => Math.pow(Math.sin((v * 36 + fbm(u * 3, v * 5, 11, 2) * 7) * TAU) * .5 + .5, 5) * .4 + vn(u * 160, v * 20, 3) * .15, 2.2, tira);
    MADN.wrapS = MADN.wrapT = T.RepeatWrapping;
    { const tm = MAD.clone(); tm.needsUpdate = true; tm.repeat.set(172 / 30, 76 / 30); tira.push(tm); const tn = MADN.clone(); tn.needsUpdate = true; tn.repeat.set(172 / 10, 76 / 10); tira.push(tn);
      const canto = std({ map: MAD, roughness: .7, color: K(0xd9b58c) });
      const top = new T.Mesh(new T.BoxGeometry(BANCO.x1 - BANCO.x0, BANCO.grueso, BANCO.z1 - BANCO.z0), [canto, canto, std({ map: tm, normalMap: tn, normalScale: new T.Vector2(.45, .45), roughness: .6, envMapIntensity: .3 }), std({ color: K(0x9a6a3c) }), canto, canto]);
      top.position.set(0, -BANCO.grueso / 2, 0); top.receiveShadow = top.castShadow = true; W.add(top); }
    const mPata = std({ map: MAD, color: K(0xb88a5a), roughness: .7 });
    [[-80, -33], [80, -33], [-80, 33], [80, 33]].forEach(q => caja(6, -SUELO - BANCO.grueso, 6, mPata, q[0], (SUELO - BANCO.grueso) / 2, q[1]));
    caja(166, 3, 4, mPata, 0, SUELO + 14, -33); caja(166, 3, 4, mPata, 0, SUELO + 14, 33);
    caja(168, 1.6, 70, std({ map: MAD, color: K(0xc9a070), roughness: .75 }), 0, SUELO + 11, 0);   /* balda de abajo */

    /* --- el suelo de hormigón, la pared de tablero perforado con la ventana y el techo --- */
    { const t = lienzo(T, 512, 512, (x, w, h) => { const im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, n = fbm(i / 60, j / 60, 21, 4), m = 128 + n * 44 + (rnd() - .5) * 8; d[k] = m * .97; d[k + 1] = m * .98; d[k + 2] = m; d[k + 3] = 255; } x.putImageData(im, 0, 0);
        for (let i = 0; i < 14; i++) { const cx = rnd() * w, cy = rnd() * h, r = 10 + rnd() * 40, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(40,35,30,.35)'); g.addColorStop(1, 'rgba(40,35,30,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
        x.strokeStyle = 'rgba(60,55,50,.5)'; x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { let px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 8; k++) { px += (rnd() - .4) * 30; py += (rnd() - .5) * 30; x.lineTo(px, py); } x.stroke(); } }, tira);
      t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(30, 30); const g = new T.PlaneGeometry(1200, 1200); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, std({ map: t, color: K(0xb9bcc0), roughness: .9, envMapIntensity: .15 })); m.position.y = SUELO; m.receiveShadow = true; W.add(m); }
    const PEG = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#a77d52'; x.fillRect(0, 0, w, h); const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const m = .92 + rnd() * .1; d[i] *= m; d[i + 1] *= m; d[i + 2] *= m; } x.putImageData(im, 0, 0);
      const p = w / 8; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const cx = (i + .5) * p, cy = (j + .5) * p; x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(cx, cy, 7, 0, TAU); x.fill(); x.beginPath(); x.arc(cx + 1, cy + 2, 7, .2, 2.6); x.lineWidth = 2; x.strokeStyle = 'rgba(255,230,190,.3)'; x.stroke(); } }, tira);
    PEG.wrapS = PEG.wrapT = T.RepeatWrapping;
    const VEN = { x0: 18, x1: 74, y0: 30, y1: 96 };
    { const muro = (x0, x1, y0, y1) => { const t = PEG.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / 10, (y1 - y0) / 10); tira.push(t); const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), std({ map: t, roughness: .85, envMapIntensity: .15 })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, PARED); m.receiveShadow = true; W.add(m); };
      muro(-300, VEN.x0, SUELO, TECHO + 60); muro(VEN.x1, 300, SUELO, TECHO + 60); muro(VEN.x0, VEN.x1, SUELO, VEN.y0); muro(VEN.x0, VEN.x1, VEN.y1, TECHO + 60);
      /* la ventana: cielo de tarde y un árbol a contraluz; marco blanco con cruz */
      const cielo = lienzo(T, 256, 320, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fc8ec'); g.addColorStop(.6, '#ffe6b8'); g.addColorStop(1, '#ffc47a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = 'rgba(70,90,60,.75)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(30 + rnd() * 120, 150 + rnd() * 140, 14 + rnd() * 26, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,250,235,.9)'; x.beginPath(); x.arc(190, 210, 26, 0, TAU); x.fill(); }, tira);
      const vi = new T.Mesh(new T.PlaneGeometry(VEN.x1 - VEN.x0, VEN.y1 - VEN.y0), new T.MeshBasicMaterial({ map: cielo, fog: false })); vi.position.set((VEN.x0 + VEN.x1) / 2, (VEN.y0 + VEN.y1) / 2, PARED - 3); W.add(vi);
      const mMarco = std({ color: K(0xf4efe6), roughness: .5 });
      [[VEN.x0, 'v'], [VEN.x1, 'v'], [(VEN.x0 + VEN.x1) / 2, 'v'], [VEN.y0, 'h'], [VEN.y1, 'h'], [(VEN.y0 + VEN.y1) / 2, 'h']].forEach(q => { if (q[1] === 'v') caja(2.4, VEN.y1 - VEN.y0 + 2.4, 3.2, mMarco, q[0], (VEN.y0 + VEN.y1) / 2, PARED - 1.4); else caja(VEN.x1 - VEN.x0 + 2.4, 2.4, 3.2, mMarco, (VEN.x0 + VEN.x1) / 2, q[0], PARED - 1.4); });
      caja(VEN.x1 - VEN.x0 + 8, 2, 8, mMarco, (VEN.x0 + VEN.x1) / 2, VEN.y0 - 1, PARED + 2.5);   /* alféizar */
      /* paredes laterales y techo con vigas */
      const mYeso = std({ color: K(0xe9dcc6), roughness: .95, envMapIntensity: .1 });
      [-300, 300].forEach(x0 => { const m = new T.Mesh(new T.PlaneGeometry(900, TECHO - SUELO + 60), mYeso); m.position.set(x0, (TECHO + SUELO + 60) / 2, 300); m.rotation.y = x0 < 0 ? Math.PI / 2 : -Math.PI / 2; W.add(m); });
      const te = new T.Mesh(new T.PlaneGeometry(700, 900), mYeso); te.rotation.x = Math.PI / 2; te.position.set(0, TECHO + 60, 300); W.add(te);
      for (let i = -4; i <= 4; i++) caja(10, 12, 900, mPata, i * 70, TECHO + 54, 300).castShadow = false;
      /* estantería metálica en la pared de la izquierda, con cajas, botes de tornillos y una lata */
      const mEst = std({ color: K(0x5f6b72), roughness: .5, metalness: .6, envMapIntensity: .5 }), xE = -292, cols = [0xc9a46a, 0xb7864f, 0xd8c39a, 0x8fa3b0];
      [-60, 60].forEach(z => [-1, 1].forEach(sg => caja(3, 200, 3, mEst, xE + sg * 14, SUELO + 100, z)));
      for (let k = 0; k < 5; k++) { const y = SUELO + 8 + k * 46; caja(32, 2, 124, mEst, xE, y, 0); for (let j = 0; j < 4; j++) { if (rnd() < .25) continue; const w = 18 + rnd() * 8, h = 14 + rnd() * 20, z = -48 + j * 31; caja(w, h, 22 + rnd() * 6, std({ color: K(cols[(j + k) % 4]), roughness: .9 }), xE + 2, y + 1 + h / 2, z); } }
      const mTapa = std({ color: K(0xc8251f), roughness: .4 }), mVidrio = new T.MeshStandardMaterial({ color: K(0xdff0ea), roughness: .05, metalness: 0, transparent: true, opacity: .45, envMap: X.env, envMapIntensity: 1 });
      [[-40, 3], [-10, 2], [30, 4]].forEach(q => { for (let i = 0; i < q[1]; i++) { const y = SUELO + 9 + 46 * (1 + i % 2); const b = malla(new T.CylinderGeometry(5, 5, 13, 20), mVidrio, xE, y + 6.5, q[0] + i * 11); b.castShadow = false; cil(5.2, 5.2, 2, mTapa, xE, y + 14, q[0] + i * 11); } }); }
    /* rayos de sol entrando por la ventana */
    const RAYOS = new T.Group(); { const tx = lienzo(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,225,170,0)'); g.addColorStop(.12, 'rgba(255,225,170,.55)'); g.addColorStop(1, 'rgba(255,225,170,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(.25, 'rgba(0,0,0,0)'); g2.addColorStop(.75, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); }, tira);
      const mR = new T.MeshBasicMaterial({ map: tx, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, opacity: .5 });
      const dir = solV.clone().negate(); [[28, 70], [42, 58], [55, 82], [66, 48]].forEach(q => { for (let k = 0; k < 2; k++) { const g = new T.PlaneGeometry(9, 170); g.translate(0, -85, 0); const m = new T.Mesh(g, mR); m.position.set(q[0], q[1], PARED - 1); m.quaternion.setFromUnitVectors(V3(0, -1, 0), dir); m.rotateY(k * Math.PI / 2); RAYOS.add(m); } }); W.add(RAYOS); }

    /* --- herramientas colgadas en el tablero (a tu derecha en el eslalon) --- */
    const mAcero = std({ color: K(0xc3c7cc), roughness: .28, metalness: .95, envMapIntensity: 1.1 }), mAceroO = std({ color: K(0x6c7078), roughness: .4, metalness: .9, envMapIntensity: .9 });
    const mMango = std({ map: MAD, color: K(0xe0b07a), roughness: .5 }), mRojo = std({ color: K(0xc8251f), roughness: .35, metalness: .25, envMapIntensity: .6 }), mAzul = std({ color: K(0x2d5e9e), roughness: .45, metalness: .35, envMapIntensity: .5 });
    const extr = (pts, prof, m, bisel) => { const sh = new T.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(sh, { depth: prof, bevelEnabled: !!bisel, bevelThickness: bisel || 0, bevelSize: bisel || 0, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -prof / 2); return new T.Mesh(g, m); };
    const colgar = (o, x, y) => { o.position.set(x, y, PARED + 1.2); o.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); W.add(o); const pg = cil(.18, .18, 2, mAceroO, x, y + 1, PARED + .9); pg.rotation.x = Math.PI / 2; return o; };
    { /* martillo */ const g = new T.Group(); malla(new T.CylinderGeometry(.75, .85, 16, 12), mMango, 0, -8, 0, g); caja(8.5, 2.2, 2.2, mAcero, 1.5, 0, 0, g); const p = malla(new T.ConeGeometry(1.1, 3.2, 12), mAcero, -4.4, 0, 0, g); p.rotation.z = Math.PI / 2; g.rotation.z = .12; colgar(g, 30, 22); }
    { /* serrucho */ const g = new T.Group(); g.add(extr([[0, 0], [30, 2.6], [30, 7.6], [0, 9]], .12, mAcero)); const dientes = [[0, 0]]; for (let i = 0; i < 40; i++) dientes.push([i * .75, 0], [i * .75 + .37, -.6]); dientes.push([30, 0], [30, .5], [0, .5]); const d2 = extr(dientes, .1, mAceroO); d2.position.y = -.4; g.add(d2);
      g.add(extr([[-6, 1], [1, 1], [1, 9.4], [-6, 9.4], [-7, 5]], 1.4, mRojo, .3)); g.rotation.z = -.04; colgar(g, -4, 12); }
    { /* llaves fijas */ [[-22, 20, 9], [-17, 21, 11], [-12, 22, 13]].forEach(q => { const g = new T.Group(); caja(1.6, q[2], .5, mAcero, 0, -q[2] / 2, 0, g); [0, -q[2]].forEach((y, i) => { const a = new T.Mesh(new T.TorusGeometry(1.5 + i * .2, .45, 8, 18, Math.PI * 1.5), mAcero); a.position.y = y + (i ? -1 : 1); a.rotation.z = i ? Math.PI * 1.25 : Math.PI * .25; g.add(a); }); g.rotation.z = .05; colgar(g, q[0], q[1]); }); }
    { /* alicates */ const g = new T.Group(); [-1, 1].forEach(sg => { g.add(extr([[0, 0], [sg * .9, -2], [sg * 1.6, -12], [sg * 1, -12.4], [sg * .2, -2]], .6, mAzul, .2)); g.add(extr([[0, 0], [sg * .6, 3.5], [sg * .1, 4.5], [-sg * .2, .8]], .5, mAceroO)); }); colgar(g, -34, 24); }
    { /* destornilladores */ [[44, 0xd83a2e], [48, 0xf5c21b], [52, 0x2fa05a], [56, 0x2d5e9e]].forEach((q, i) => { const g = new T.Group(); malla(new T.CylinderGeometry(.9, 1.1, 5.5, 8), std({ color: K(q[1]), roughness: .25, envMapIntensity: .6 }), 0, 2.7, 0, g); malla(new T.CylinderGeometry(.22, .22, 8 + i, 8), mAcero, 0, -4 - i / 2, 0, g); colgar(g, q[0], 24); }); }
    { /* escuadra */ const g = new T.Group(); g.add(extr([[0, 0], [20, 0], [20, 2.4], [2.4, 2.4], [2.4, 14], [0, 14]], .2, mAcero)); colgar(g, 8, 36); }
    { /* rollo de cable */ const g = new T.Group(), mC = std({ color: K(0xe8722a), roughness: .5 }); for (let i = 0; i < 6; i++) { const t = new T.Mesh(new T.TorusGeometry(4.4 + (i % 3) * .35, .38, 8, 40), mC); t.rotation.set((rnd() - .5) * .3, (rnd() - .5) * .3, 0); g.add(t); } colgar(g, -50, 26); }

    /* --- tuercas, pernos, arandelas, virutas y serrín --- */
    const tuercaG = (() => { const r = 1.5, sh = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); const h = new T.Path(); h.absarc(0, 0, .78, 0, TAU, true); sh.holes.push(h);
      const g = new T.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelThickness: .14, bevelSize: .12, bevelSegments: 2, curveSegments: 18 }); g.translate(0, 0, -.55); return g; })();
    const pernoG = (() => { const r = 1.2, sh = new T.Shape(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); const cab = new T.ExtrudeGeometry(sh, { depth: .9, bevelEnabled: true, bevelThickness: .1, bevelSize: .08, bevelSegments: 1 }); cab.rotateX(-Math.PI / 2);
      const pts = []; for (let i = 0; i <= 120; i++) { const y = 1 + i / 120 * 5.2, k = (i % 6) / 6; pts.push(new T.Vector2(.62 + (k < .5 ? k : 1 - k) * .22, y)); } pts.push(new T.Vector2(.5, 6.35), new T.Vector2(0, 6.4)); return [cab, new T.LatheGeometry(pts, 16)]; })();
    const mZinc = std({ color: K(0xd2d5da), roughness: .3, metalness: .95, envMapIntensity: 1.2 }), mLaton = std({ color: K(0xd9a842), roughness: .3, metalness: .95, envMapIntensity: 1.1 });
    const OBST = [], fila = (s0, pat, tipo) => pat.forEach((c, i) => { if (c === null) return; [].concat(c).forEach(cc => OBST.push([tipo, s0 + i * 14, cc])); });
    const sEsl = sCerca(36, -28) + 2; fila(sEsl, [0, [1, 0], -1, [-1, 0], 1], 'tuerca');           /* eslalon de tuercas de pie */
    const sBaj = sCerca(-34, 30) + 4; fila(sBaj, [[0, 1], -1, [0, -1]], 'perno');                    /* tras la caja: pernos plantados */
    const nT = OBST.filter(q => q[0] === 'tuerca').length + 60, nP = OBST.filter(q => q[0] === 'perno').length + 24;
    const TU = new T.InstancedMesh(tuercaG, mZinc, nT), PC = new T.InstancedMesh(pernoG[0], mZinc, nP), PR = new T.InstancedMesh(pernoG[1], mZinc, nP);
    [TU, PC, PR].forEach(I => { I.frustumCulled = false; I.castShadow = I.receiveShadow = true; W.add(I); });
    let kt = 0, kp = 0; const pq = V3(0, 0, 0), qB = new T.Quaternion(), q2 = new T.Quaternion(), eY = V3(0, 1, 0), eZ = V3(0, 0, 1);
    OBST.forEach(q => { const [tipo, s, c] = q; const ry = R.rumbo(s), bn = R.ban[Math.min(R.N, Math.round(s / R.ds))]; qB.setFromAxisAngle(eY, ry).multiply(q2.setFromAxisAngle(eZ, -bn));
      if (tipo === 'tuerca') { R.en(s, c * CFG.carril, 1.36, pq, true); o3.position.copy(pq); o3.quaternion.copy(qB).multiply(q2.setFromAxisAngle(eZ, (rnd() - .5) * .2)); o3.scale.setScalar(1); o3.updateMatrix(); TU.setMatrixAt(kt++, o3.matrix); }   /* de canto, con el agujero hacia ti */
      else { R.en(s, c * CFG.carril, -.1, pq, true); o3.position.copy(pq); o3.quaternion.copy(qB).multiply(q2.setFromAxisAngle(eY, rnd() * 2)); o3.scale.setScalar(.85); o3.updateMatrix(); PC.setMatrixAt(kp, o3.matrix); PR.setMatrixAt(kp++, o3.matrix); }
      Z.obstaculos.push({ s, carril: c, activo: true, tipo }); });
    /* sueltos por el banco, lejos de la vía */
    for (let i = 0, t = 0; i < 40 && t < 900; t++) { const x = mz(BANCO.x0 + 4, BANCO.x1 - 4, rnd()), z = mz(BANCO.z0 + 3, BANCO.z1 - 3, rnd()); if (!lejos(x, z, 6) || (x > CAJA.x0 - 2 && x < CAJA.x1 + 2 && z > CAJA.z0 - 2)) continue;
      if (i % 3 === 0 && kp < nP) { o3.position.set(x, .9, z); o3.rotation.set(Math.PI / 2, rnd() * TAU, 0); o3.scale.setScalar(.6 + rnd() * .3); o3.updateMatrix(); PC.setMatrixAt(kp, o3.matrix); PR.setMatrixAt(kp++, o3.matrix); }
      else if (kt < nT) { o3.position.set(x, .66, z); o3.rotation.set(Math.PI / 2, 0, rnd() * TAU); o3.scale.setScalar(.6 + rnd() * .5); o3.updateMatrix(); TU.setMatrixAt(kt++, o3.matrix); } i++; }
    TU.count = kt; PC.count = PR.count = kp;
    /* arandelas apiladas y virutas rizadas */
    const ARG = new T.TorusGeometry(1.1, .32, 6, 24); ARG.scale(1, 1, .35); const AR = new T.InstancedMesh(ARG, mZinc, 40); let ka = 0;
    [[-62, 16, 5], [30, 20, 3], [-8, -18, 4], [62, -10, 6], [-70, -26, 3]].forEach(q => { if (!lejos(q[0], q[1], 5)) return; for (let i = 0; i < q[2]; i++) { o3.position.set(q[0] + (rnd() - .5) * .3, .16 + i * .24, q[1] + (rnd() - .5) * .3); o3.rotation.set(Math.PI / 2, 0, rnd()); o3.scale.setScalar(1); o3.updateMatrix(); AR.setMatrixAt(ka++, o3.matrix); } });
    AR.count = ka; AR.castShadow = AR.receiveShadow = true; W.add(AR);
    const virutaG = (() => { const pos = [], idx = [], uv = [], N = 60; for (let i = 0; i <= N; i++) { const u = i / N, a = u * TAU * 2.2, r = 1.6 - u * .9, y = u * 1.2; for (let j = 0; j < 2; j++) { pos.push(Math.cos(a) * r, y + j * .45, Math.sin(a) * r); uv.push(u * 3, j); } } for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    const VIR = new T.InstancedMesh(virutaG, std({ map: MAD, color: K(0xf3d3a2), roughness: .6, side: T.DoubleSide }), 70); let kv = 0;
    for (let t = 0; kv < 70 && t < 900; t++) { const cx = rnd() < .5 ? -58 + rnd() * 30 : 20 + rnd() * 40, cz = mz(BANCO.z0 + 3, BANCO.z1 - 3, rnd()); if (!lejos(cx, cz, 5.5) || (cx > CAJA.x0 - 2 && cx < CAJA.x1 + 2 && cz > CAJA.z0 - 2)) continue; o3.position.set(cx, 0, cz); o3.rotation.set((rnd() - .5) * .8, rnd() * TAU, (rnd() - .5) * .8); o3.scale.setScalar(.3 + rnd() * .35); o3.updateMatrix(); VIR.setMatrixAt(kv++, o3.matrix); }
    VIR.count = kv; VIR.castShadow = true; W.add(VIR);
    const mSer = std({ color: K(0xe9c99a), roughness: 1, envMapIntensity: .1 }); [[-64, 20, 4], [26, 22, 3], [-24, -16, 3.5], [70, -16, 5]].forEach(q => { if (!lejos(q[0], q[1], q[2] + 4.5)) return; const g = new T.ConeGeometry(q[2], q[2] * .55, 20, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = .85 + .3 * vn(p.getX(i) * 1.3 + 7, p.getZ(i) * 1.3, 9); p.setX(i, p.getX(i) * n); p.setZ(i, p.getZ(i) * n); } g.computeVertexNormals(); malla(g, mSer, q[0], q[2] * .27, q[1]); });

    /* --- un martillo tumbado y el nivel de burbuja junto a la pared --- */
    { const g = new T.Group(); g.position.set(-60, 0, 14); g.rotation.y = .35; W.add(g); const m = malla(new T.CylinderGeometry(.85, 1, 17, 14), mMango, 0, 1, 0, g); m.rotation.z = Math.PI / 2; caja(2.4, 9, 2.4, mAcero, -9.4, 1.2, 0, g).rotation.x = Math.PI / 2; const p = malla(new T.CylinderGeometry(1.2, 1.2, 2.2, 16), mAcero, -9.4, 1.2, -5, g); p.rotation.x = Math.PI / 2; }
    { const g = new T.Group(); g.position.set(5, 0, -35.4); W.add(g); caja(30, 1.5, 2.6, std({ color: K(0xc9ced6), roughness: .38, metalness: .85, envMapIntensity: .9 }), 0, .75, 0, g); [-12, 12].forEach(x => caja(1, 1.52, 2.62, mRojo, x, .75, 0, g));
      const vi = caja(4, .9, .4, std({ color: K(0x8ff06a), emissive: K(0x3a8a20), emissiveIntensity: .6, roughness: .1, transparent: true, opacity: .85 }), 0, .8, 1.35, g); vi.castShadow = false; const bu = malla(new T.SphereGeometry(.3, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff }), .4, .85, 1.45, g); bu.scale.set(1.6, .8, .4); }
    /* --- el tornillo de banco (azul) en el extremo izquierdo --- */
    { const g = new T.Group(); g.position.set(-77, 0, -6); W.add(g); caja(9, 1.6, 9, mAzul, 0, .8, 0, g); caja(12, 6, 7, mAzul, 0, 4.6, 0, g); caja(3, 9, 8, mAzul, 5, 6.1, 0, g); caja(3, 8, 8, mAzul, -3.5, 6, 0, g);
      caja(.6, 4, 7.6, mAceroO, 3.2, 8.4, 0, g); caja(.6, 4, 7.6, mAceroO, -1.7, 8.4, 0, g);
      const h = cil(.6, .6, 12, mAcero, -9, 4.6, 0, g, 12); h.rotation.z = Math.PI / 2; const b = cil(.45, .45, 12, mAcero, -14.5, 4.6, 0, g, 10); b.rotation.x = Math.PI / 2; [-6, 6].forEach(z => malla(new T.SphereGeometry(.9, 12, 8), mAcero, -14.5, 4.6, z, g));
      g.rotation.y = .1; }
    /* --- la lámpara de brazo encendida sobre el eslalon --- */
    const LAMP = new T.Group(); { const mVerde = std({ color: K(0x2f5a46), roughness: .35, metalness: .5, envMapIntensity: .6 }); caja(3, 4, 3, mVerde, -12, 1.6, -37, LAMP);
      const a = V3(-12, 3, -37), b = V3(-10, 30, -37.5), c = V3(-1, 36, -31); tubo(a, b, .5, mVerde, LAMP); tubo(b, c, .5, mVerde, LAMP); malla(new T.SphereGeometry(1, 12, 8), mVerde, b.x, b.y, b.z, LAMP);
      const pan = new T.Mesh(new T.CylinderGeometry(1.4, 5, 5.5, 28, 1, true), std({ color: K(0x2f5a46), roughness: .35, metalness: .5, side: T.DoubleSide })); pan.position.set(0, 33, -29); pan.castShadow = true; LAMP.add(pan);
      const bom = new T.Mesh(new T.SphereGeometry(1.6, 16, 10), new T.MeshBasicMaterial({ color: K(0xfff2c8) })); bom.position.set(0, 31.4, -29); LAMP.add(bom); brillo(0xffd890, 16, 0, 31, -29, LAMP);
      const cono = lienzo(T, 32, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,230,170,.55)'); g.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
      const lc = new T.Mesh(new T.CylinderGeometry(4.6, 15, 31, 32, 1, true), new T.MeshBasicMaterial({ map: cono, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false, opacity: .45 })); lc.position.set(0, 15.2, -28.5); LAMP.add(lc);
      const pool = new T.Mesh(new T.CircleGeometry(15, 40), new T.MeshBasicMaterial({ map: halo, color: K(0xffc070), transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: .35 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .05, -28.5); LAMP.add(pool);
      W.add(LAMP); }

    /* --- el tubo de PVC (túnel): rótulo azul impreso por fuera, por dentro oscuro --- */
    const TUBO = { x0: -30, x1: 16, z: 4, r: 7.5 };
    { const rot = lienzo(T, 2048, 256, (x, w, h) => { x.fillStyle = '#d9dcd5'; x.fillRect(0, 0, w, h); const im = x.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const m = .96 + rnd() * .05; d[i] *= m; d[i + 1] *= m; d[i + 2] *= m; } x.putImageData(im, 0, 0);
        x.fillStyle = '#2a4f9a'; x.font = '700 64px Arial, sans-serif'; x.textBaseline = 'middle'; for (let i = 0; i < 3; i++) x.fillText('PVC-U  Ø300  SN4  ▶▶  MICRO TUBE  ▶▶', 40 + i * 690, 70); x.fillStyle = 'rgba(40,40,40,.25)'; x.fillRect(0, 150, w, 6); }, tira);
      rot.wrapS = T.RepeatWrapping; const L = TUBO.x1 - TUBO.x0;
      const gF = new T.CylinderGeometry(TUBO.r + .35, TUBO.r + .35, L, 64, 1, true); gF.rotateZ(Math.PI / 2); malla(gF, std({ map: rot, roughness: .45, envMapIntensity: .5 }), (TUBO.x0 + TUBO.x1) / 2, TUBO.r + .35, TUBO.z);
      const gI = new T.CylinderGeometry(TUBO.r, TUBO.r, L, 64, 1, true); gI.rotateZ(Math.PI / 2); malla(gI, std({ color: K(0x9a9c96), roughness: .6, side: T.BackSide, envMapIntensity: .2 }), (TUBO.x0 + TUBO.x1) / 2, TUBO.r + .35, TUBO.z);
      const mBorde = std({ color: K(0xc9ccc4), roughness: .4 }); [TUBO.x0, TUBO.x1].forEach(x => { const a = new T.Mesh(new T.TorusGeometry(TUBO.r + .2, .4, 10, 64), mBorde); a.rotation.y = Math.PI / 2; a.position.set(x, TUBO.r + .35, TUBO.z); W.add(a); });
      [TUBO.x0 + 6, TUBO.x1 - 6].forEach(x => [-1, 1].forEach(sg => { const c = caja(4, 2, 3, mPata, x, 1, TUBO.z + sg * (TUBO.r - .4)); c.rotation.x = sg * .5; })); }   /* calzos de madera para que no ruede */

    /* --- el ventilador de sobremesa (cabezal que oscila), con viento de serrín --- */
    const VENT = new T.Group(), CAB = new T.Group(), HEL = new T.Group(); VENT.position.set(70, 0, 16); VENT.rotation.y = Math.PI / 2; W.add(VENT);
    const mAspa = new T.MeshStandardMaterial({ color: K(0x6fb7e8), roughness: .2, metalness: .1, transparent: true, opacity: .82, side: T.DoubleSide, envMap: X.env, envMapIntensity: .7 });
    { const mCrema = std({ color: K(0xeee3c9), roughness: .3, metalness: .1, envMapIntensity: .6 }), mCromo = std({ color: K(0xe6e9ee), roughness: .12, metalness: 1, envMapIntensity: 1.3 });
      cil(5.6, 6.2, 1.4, mCrema, 0, .7, 0, VENT, 40); cil(.75, .75, 12.5, mCromo, 0, 7.6, 0, VENT, 16); CAB.position.y = 14; VENT.add(CAB);
      const mot = malla(new T.CapsuleGeometry(2.4, 3, 6, 18), mCrema, 0, 0, 3.6, CAB); mot.rotation.x = Math.PI / 2; malla(new T.SphereGeometry(.8, 12, 8), mCromo, 0, 2.6, 4.6, CAB);
      const R0 = 10.6;
      [[R0, .28], [R0 * .25, .12], [R0 * .5, .12], [R0 * .75, .12]].forEach((q, i) => { const t = new T.Mesh(new T.TorusGeometry(q[0], q[1], 8, 80), mCromo); t.position.z = i ? -2.2 - (1 - q[0] / R0) * 1.2 : -1.2; CAB.add(t); if (!i) { const t2 = t.clone(); t2.position.z = 1.4; CAB.add(t2); } });
      for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, pts = []; for (let k = 0; k <= 8; k++) { const r = 1.4 + k / 8 * (R0 - 1.4); pts.push(V3(Math.cos(a) * r, Math.sin(a) * r, k === 8 ? -1.2 : -2.2 - (1 - r / R0) * 1.2)); } pts.push(V3(Math.cos(a) * R0, Math.sin(a) * R0, 1.4), V3(Math.cos(a) * 2, Math.sin(a) * 2, 2.2));
        CAB.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, .09, 4), mCromo)); }
      const placa = malla(new T.CylinderGeometry(1.5, 1.5, .3, 24), std({ color: K(0x2d5e9e), roughness: .3, metalness: .6, envMapIntensity: .8 }), 0, 0, -3.5, CAB); placa.rotation.x = Math.PI / 2;
      for (let i = 0; i < 3; i++) { const sh = new T.Shape(); sh.moveTo(1.2, -.9); sh.bezierCurveTo(4, -3.4, 9.6, -3.2, 9.8, .2); sh.bezierCurveTo(9.9, 3.2, 5, 3.6, 1.2, .9); sh.closePath(); const g = new T.ShapeGeometry(sh, 16); const p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getY(k) * .32 * (p.getX(k) / 9.8)); g.computeVertexNormals(); const m = new T.Mesh(g, mAspa); m.rotation.z = i / 3 * TAU; HEL.add(m); }   /* aspas azules translúcidas, retorcidas */
      malla(new T.SphereGeometry(1.4, 16, 10), mCromo, 0, 0, -.4, HEL).scale.z = .6; HEL.position.z = -.4; CAB.add(HEL);
      const blur = new T.Mesh(new T.CircleGeometry(9.8, 48), new T.MeshBasicMaterial({ color: K(0x9fd3f5), transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide })); blur.position.z = -.5; CAB.add(blur);
      VENT.traverse(q => { if (q.isMesh && q.material !== mAspa && !q.material.transparent) q.castShadow = true; }); }
    const sVent = sCerca(52, 15);
    const NV = 260, VIENTO = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: K(0xf1d7aa), size: .35, transparent: true, opacity: .85, depthWrite: false, map: halo }));
    const vV = []; { const p = new Float32Array(NV * 3); for (let i = 0; i < NV; i++) vV.push({ v: 14 + rnd() * 10, f: rnd() * 6, y: 3 + rnd() * 20, z: 6 + rnd() * 20, x: 64 - rnd() * 60 }); VIENTO.geometry.setAttribute('position', new T.BufferAttribute(p, 3)); VIENTO.frustumCulled = false; W.add(VIENTO); }

    /* --- la caja de herramientas roja (arriba pasa la vía) --- */
    const mCajaR = std({ color: K(0xc21d1a), roughness: .3, metalness: .35, envMapIntensity: .7 });
    { const w = CAJA.x1 - CAJA.x0, d = CAJA.z1 - CAJA.z0, cx = (CAJA.x0 + CAJA.x1) / 2, cz = (CAJA.z0 + CAJA.z1) / 2, r = .9, sh = new T.Shape();
      sh.moveTo(-w / 2 + r, 0); sh.lineTo(w / 2 - r, 0); sh.quadraticCurveTo(w / 2, 0, w / 2, r); sh.lineTo(w / 2, CAJA.alto - r); sh.quadraticCurveTo(w / 2, CAJA.alto, w / 2 - r, CAJA.alto); sh.lineTo(-w / 2 + r, CAJA.alto); sh.quadraticCurveTo(-w / 2, CAJA.alto, -w / 2, CAJA.alto - r); sh.lineTo(-w / 2, r); sh.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
      const g = new T.ExtrudeGeometry(sh, { depth: d - .6, bevelEnabled: true, bevelThickness: .3, bevelSize: .3, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - .6) / 2); malla(g, mCajaR, cx, 0, cz);
      caja(w + .8, .5, d + .8, mAceroO, cx, CAJA.alto - 3, cz);   /* junta de la tapa */
      [-7, 7].forEach(dx => { caja(2.2, 3.2, .6, mAcero, cx + dx, CAJA.alto - 3.4, CAJA.z1 + .35); caja(1, 1, .9, mAcero, cx + dx, CAJA.alto - 4.5, CAJA.z1 + .5); });   /* cierres */
      [CAJA.x0, CAJA.x1].forEach((x, i) => { const a = new T.Mesh(new T.TorusGeometry(2, .3, 8, 20, Math.PI), mAcero); a.position.set(x + (i ? .4 : -.4), CAJA.alto - 6, cz); a.rotation.set(0, Math.PI / 2, -Math.PI / 2 * (i ? 1 : -1)); a.castShadow = true; W.add(a); });   /* asas laterales */
      tubo(V3(CAJA.x0 + 5, CAJA.alto + .35, CAJA.z0 + 1.6), V3(CAJA.x1 - 5, CAJA.alto + .35, CAJA.z0 + 1.6), .35, mAcero);   /* el asa de arriba, abatida hacia atrás */
      const et = lienzo(T, 512, 160, (x, w2, h) => { x.fillStyle = '#f3efe6'; x.fillRect(0, 0, w2, h); x.fillStyle = '#1b1b1f'; x.font = '900 70px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MICRO', w2 / 2, 62); x.font = '700 34px Arial, sans-serif'; x.fillText('TOOL · WORKS', w2 / 2, 124); }, tira);
      const pl = new T.Mesh(new T.PlaneGeometry(9, 2.8), std({ map: et, roughness: .4 })); pl.position.set(cx, 6.4, CAJA.z1 + .32); W.add(pl); }

    /* --- la cinta métrica: la carcasa junto a la subida y la cinta tendida hasta el borde de la caja; al pasar, se recoge de golpe --- */
    const CINTA = new T.Group(), CI = { boca: V3(29.8, 1, 36.6), gancho: V3(10.3, CAJA.alto + .25, 36.1) };
    { const mCar = std({ color: K(0xf3c013), roughness: .35, envMapIntensity: .6 }), mNeg = std({ color: K(0x1f1f22), roughness: .5 });
      const sh = new T.Shape(); sh.moveTo(-2.2, 0); sh.lineTo(2.4, 0); sh.lineTo(2.4, 3.2); sh.quadraticCurveTo(2.4, 4.6, .9, 4.6); sh.lineTo(-.8, 4.6); sh.quadraticCurveTo(-2.2, 4.6, -2.2, 3.2); sh.closePath();
      const g = new T.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelThickness: .25, bevelSize: .25, bevelSegments: 3 }); g.translate(0, 0, -1.1); const ca = malla(g, mCar, 31.5, 0, 36.9); ca.rotation.y = Math.PI; ca.scale.setScalar(.72);
      const tapa = malla(new T.CylinderGeometry(.95, .95, 2.1, 24), mNeg, 31.5, 1.75, 36.9); tapa.rotation.x = Math.PI / 2; caja(.9, .9, 2.1, mNeg, 32.65, 2.45, 36.9);
      const et = lienzo(T, 256, 64, (x, w, h) => { x.fillStyle = '#1f1f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f3c013'; x.font = '900 34px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('5 m', w / 2, h / 2); }, tira);
      const pe = new T.Mesh(new T.PlaneGeometry(2.4, .6), new T.MeshBasicMaterial({ map: et })); pe.position.set(31.5, 1, 37.9); pe.scale.setScalar(.72); W.add(pe); }
    const mHoja = (() => { const t = lienzo(T, 64, 1024, (x, w, h) => { x.fillStyle = '#f7cf1f'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1a'; for (let i = 0; i < 100; i++) { const y = h - i * h / 100, l = i % 10 === 0 ? 30 : i % 5 === 0 ? 20 : 11; x.fillRect(0, y - 1, l, 2); } x.font = '700 20px Arial'; x.fillStyle = '#c41616'; for (let i = 1; i <= 10; i++) { x.save(); x.translate(44, h - i * h / 10 + 6); x.rotate(-Math.PI / 2); x.fillText(String(i * 10 + 40), 0, 0); x.restore(); } }, tira);
      return std({ map: t, roughness: .3, metalness: .55, envMapIntensity: .8, side: T.DoubleSide }); })();
    { const d = CI.gancho.clone().sub(CI.boca), L = d.length(), N = 40, pos = [], uv = [], idx = [];
      for (let i = 0; i <= N; i++) { const u = i / N; for (let j = 0; j <= 4; j++) { const v = j / 4, w = (v - .5) * 1.6; pos.push(u * L, -Math.sin(u * Math.PI) * 1.3 + (w * w) * .08, w); uv.push(v, u); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const hoja = new T.Mesh(g, mHoja); hoja.castShadow = true; CINTA.add(hoja); const gan = caja(.3, 1.2, 1.8, mLaton, L + .1, -.4, 0, CINTA);
      CINTA.position.copy(CI.boca); CINTA.quaternion.setFromUnitVectors(V3(1, 0, 0), d.clone().normalize()); W.add(CINTA); CINTA.userData = { hoja, gan, L }; }
    const tRecoge = R.tDe(R.sTopC) + 1.1;

    /* --- la araña que baja de su hilo en la curva del tornillo de banco --- */
    const ARANA = new T.Group(), sAr = sCerca(-50, -16), pAr = R.en(sAr + 4, -8.5, 0);
    { const mA = std({ color: K(0x3a2a22), roughness: .55, envMapIntensity: .5 }), mOjo = std({ color: K(0x111111), roughness: .05, envMapIntensity: 1.6 });
      malla(new T.SphereGeometry(1.3, 20, 14), mA, 0, 0, .9, ARANA).scale.set(1, .85, 1.25); malla(new T.SphereGeometry(.8, 16, 12), mA, 0, .1, -.7, ARANA);
      [[-.3, .45, -1.35], [.3, .45, -1.35], [-.55, .35, -1.15], [.55, .35, -1.15]].forEach((q, i) => malla(new T.SphereGeometry(i < 2 ? .24 : .15, 10, 8), mOjo, q[0], q[1], q[2], ARANA));
      const patas = []; for (let i = 0; i < 8; i++) { const sg = i < 4 ? -1 : 1, k = i % 4, pg = new T.Group(); pg.position.set(sg * .55, 0, -.9 + k * .45); pg.rotation.y = sg * (-.9 + k * .55); ARANA.add(pg); tubo(V3(0, 0, 0), V3(sg * 1.6, .9, 0), .1, mA, pg); tubo(V3(sg * 1.6, .9, 0), V3(sg * 2.9, -1.2, 0), .08, mA, pg); patas.push(pg); }
      ARANA.userData.patas = patas; ARANA.position.copy(pAr).setY(60); W.add(ARANA); ARANA.visible = false; }
    const hilo = new T.Line(new T.BufferGeometry().setFromPoints([V3(0, 0, 0), V3(0, 1, 0)]), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); hilo.frustumCulled = false; W.add(hilo);

    /* --- atrezo CC0 (Poly Haven, en packs/onride/holidayworld/atrezo-fiestas.glb): patito de goma en el banco; en el suelo, caja, barril, taburete y el gnomo --- */
    X.glb('packs/onride/holidayworld/atrezo-fiestas.glb').then(G => { if (fin) return;
      const pieza = (n, x, y, z, ry, medida) => { const src = G[n]; if (!src) return null; const m = src.clone(); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, tm = b.getSize(V3(0, 0, 0)), k = medida / (tm.y || 1);
        const piv = new T.Group(); m.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k); m.scale.setScalar(k); m.rotation.set(0, 0, 0); m.quaternion.identity(); m.castShadow = m.receiveShadow = true; piv.add(m); piv.position.set(x, y, z); piv.rotation.y = ry; W.add(piv); return piv; };
      Z.pato = pieza('rubber_duck_toy', -22, 0, 18, 2.2, 6);
      pieza('wooden_crate_02', -30, SUELO, 92, .4, 26); pieza('Barrel_01', -120, SUELO, 64, 0, 44); pieza('wooden_stool_01', 20, SUELO, 74, .7, 24); pieza('garden_gnome', -88, SUELO, 128, 2.6, 22); pieza('wooden_bucket_01', 40, SUELO + 11.8, -10, 0, 11); });
    /* el alargador naranja serpenteando por el suelo y latas de pintura en la balda */
    { const pts = []; for (let i = 0; i <= 14; i++) pts.push(V3(-160 + i * 20 + Math.sin(i * 1.3) * 14, SUELO + .8, 40 + Math.sin(i * .7) * 30 + i * 6)); malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 160, .8, 8), std({ color: K(0xff7a1a), roughness: .45 }));
      [[-60, 0xd83a2e, 'ROJO'], [-44, 0x2fa05a, 'VERDE'], [-28, 0xf2f2ee, 'BLANCO'], [56, 0x2d5e9e, 'AZUL']].forEach(q => { const et = lienzo(T, 256, 128, (x, w, h) => { x.fillStyle = '#' + new T.Color(q[1]).getHexString(); x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(0, 34, w, 60); x.fillStyle = '#1b1b1f'; x.font = '900 40px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q[2], w / 2, 66); }, tira);
        const c = cil(4.4, 4.4, 9.5, [std({ map: et, roughness: .4, metalness: .4, envMapIntensity: .6 }), mAcero, mAcero], q[0], SUELO + 11.8 + 4.75, -14, null, 32); c.rotation.y = -1.2; }); }

    /* --- los pilares de la vía: varillas roscadas de acero (no dentro del tubo; sobre la caja, apoyados en su tapa) --- */
    if (X.via.userData.mPilar) { const m = X.via.userData.mPilar; m.map = null; m.color = K(0xb9bec6); m.metalness = .9; m.roughness = .35; m.envMapIntensity = 1; m.needsUpdate = true; }
    if (X.via.userData.pon) X.via.userData.pon(q => { const x = q[0], z = q[2]; if (x > TUBO.x0 - 3 && x < TUBO.x1 + 3 && Math.abs(z - TUBO.z) < TUBO.r + 2) return null; if (x > CAJA.x0 - .5 && x < CAJA.x1 + .5 && z > CAJA.z0 - .5 && z < CAJA.z1 + .5) return q[1] > CAJA.alto ? CAJA.alto : null;
      if (x > BANCO.x1 || x < BANCO.x0 || z > BANCO.z1 || z < BANCO.z0) return null; return 0; });

    /* --- portales: por el que llegas (detrás de ti, en lo alto) y el del salto final --- */
    const PIN = X.util.portal(X, [1, .55, .1], [.15, .9, .8]); PIN.position.copy(R.en(0, 0, CFG.ojo)).addScaledVector(R.F[0], -6); PIN.lookAt(PIN.position.clone().add(R.F[0])); W.add(PIN);
    const POUT = X.util.portal(X, [1, .55, .1], [.15, .9, .8]); POUT.position.copy(R.en(R.sPortal, 0, CFG.ojo)); POUT.lookAt(R.en(R.sPortal + 1, 0, CFG.ojo)); W.add(POUT);

    /* --- polvo en suspensión --- */
    const NP = 240, polvo = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: K(0xffecc8), size: .14, transparent: true, opacity: .8, depthWrite: false, map: halo }));
    { const p = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { p[i * 3] = (rnd() - .5) * 60; p[i * 3 + 1] = rnd() * 24; p[i * 3 + 2] = (rnd() - .5) * 60; } polvo.geometry.setAttribute('position', new T.BufferAttribute(p, 3)); polvo.frustumCulled = false; W.add(polvo); }

    /* ---------- animación ---------- */
    let ya = {};
    Z.carrilEn = s => { const ob = Z.obstaculos.filter(q => q.s > s - 2 && q.s < s + 20); if (!ob.length) return 0; const ocup = new Set(ob.map(q => q.carril)); const l = [0, -1, 1].filter(x => !ocup.has(x)); return l.length ? l[0] : 0; };
    Z.reinicia = () => { ya = {}; };
    Z.balanceo = (s, tl) => { const k = ss(sVent - 26, sVent - 10, s) * (1 - ss(sVent + 8, sVent + 26, s)); return k * (.05 + .025 * Math.sin(tl * 6.5) + .015 * Math.sin(tl * 17)); };   /* el viento del ventilador empuja el carrito */
    const sTubo = sCerca(TUBO.x0 + 2, TUBO.z), sPato = sCerca(-22, 18);
    Z.pasa = (s0, s1, SN) => { const pasa = x => s0 < x && s1 >= x; if (pasa(sTubo)) SN.fx('tubo'); if (pasa(sVent - 22)) SN.fx('viento', .6); if (pasa(sAr - 14)) SN.fx('sorpresa', -.6); if (Z.pato && pasa(sPato)) SN.fx('cuac', .7); };
    Z.avanza = (dt, tR, tt, est, o, corre, q0) => {
      if (X.sombras && q0) { sol.target.position.set(q0.x, Math.min(q0.y, 20), q0.z + (est.salto ? 3000 : 0)); sol.position.copy(sol.target.position).addScaledVector(solV, 220); sol.target.updateMatrixWorld(); }
      /* ventilador: aspas a toda velocidad y cabezal que oscila; el serrín vuela con el aire */
      HEL.rotation.z = tR * 22; CAB.rotation.y = Math.sin(tR * .55) * .38;
      { const P = VIENTO.geometry.attributes.position, dirx = -Math.cos(CAB.rotation.y), dirz = Math.sin(CAB.rotation.y); for (let i = 0; i < NV; i++) { const q = vV[i]; q.x += dirx * q.v * dt; q.z += dirz * q.v * dt * .6; q.y += Math.sin(tR * 3 + q.f) * dt * 1.5 - dt * .8;
          if (q.x < 4 || q.y < .3) { q.x = 62 - rnd() * 4; q.y = 4 + rnd() * 19; q.z = 6 + rnd() * 20; } P.setXYZ(i, q.x, q.y, q.z); } P.needsUpdate = true; }
      /* la cinta métrica: tiembla con el paso y, nada más pasar la cima, se recoge de golpe */
      { const U = CINTA.userData, e = tt - tRecoge, k = e < 0 ? 1 : Math.max(.02, 1 - ss(0, .45, e)); U.hoja.scale.x = k; U.gan.position.x = U.L * k + .1; U.hoja.rotation.x = e < 0 ? Math.sin(tR * 9) * .02 * ss(tRecoge - 6, tRecoge - 1, tt) : Math.sin(e * 30) * .25 * Math.exp(-e * 4);
        CINTA.visible = k > .03; if (corre && e > 0 && !ya.zip) { ya.zip = 1; if (Z.son) Z.son('zip', CI.boca); } }
      /* la araña baja de su hilo cuando llegas a la curva y vuelve a subir */
      { const s = est.s, k = ss(sAr - 34, sAr - 18, s) * (1 - ss(sAr + 6, sAr + 26, s)), y = mz(55, 4.2, k) + Math.sin(tR * 2.2) * .5 * k; ARANA.visible = k > .01; ARANA.position.set(pAr.x, y, pAr.z); ARANA.rotation.y = Math.atan2(o.p.x - pAr.x, o.p.z - pAr.z) + Math.PI; ARANA.rotation.z = Math.sin(tR * 1.6) * .12;
        ARANA.userData.patas.forEach((pg, i) => { pg.rotation.z = Math.sin(tR * 9 + i * 1.7) * .18 * k; }); const hp = hilo.geometry.attributes.position; hp.setXYZ(0, pAr.x, TECHO, pAr.z); hp.setXYZ(1, pAr.x, y + 1.1, pAr.z); hp.needsUpdate = true; hilo.visible = ARANA.visible; }
      if (Z.pato) Z.pato.rotation.z = Math.sin(tR * 2) * .03;
      PIN.userData.avanza(tR); POUT.userData.avanza(tR);
      polvo.position.set(o.p.x, Math.max(0, o.p.y - 8), o.p.z); };
    Z.fundidas = X.util.funde(T, W, [VENT, CINTA, ARANA, PIN, POUT, polvo, VIENTO, hilo, RAYOS, LAMP]);
    X.util.funde(T, VENT, [CAB]); X.util.funde(T, CAB, [HEL]); X.util.funde(T, LAMP);
    Z.quita = () => { fin = true; try { sol.shadow.dispose(); } catch (e) {} };
    return Z; };
})();
