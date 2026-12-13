/* OnRide · MICROCOASTER · zona DESAYUNO (escala hormiga, ×100): la mesa de la cocina con su mantel de cuadros, el juego de té, la caja de cereales
   con la espátula apoyada (la subida), la tostadora que dispara tostadas por encima de la vía, el vaso de leche volcado y el borde de la mesa.
   Modelos de cocina: Poly Haven (CC0) ya incluidos en packs/onride/holidayworld/atrezo-fiestas.glb; lo demás, modelado por código.
   ORMUNDOS.microcoaster.zonas.desayuno(ctx) → { avanza(dt, tReloj, tt, est, marco, corre), reinicia(tt), quita(), obstaculos: [{ s, carril, activo }] } */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster) return;
  const TAU = Math.PI * 2;
  const MESA = { x0: -120, x1: 120, z0: -80, z1: 80, alto: 75 };   /* la mesa (m del mundo = cm de verdad) */
  const SUELO = -MESA.alto, SOL = [-.45, .8, -.4];

  ORMUNDOS.microcoaster.zonas.desayuno = function (X) {
    const { T, K, W, R, std, tira, raiz, lienzo, normales, fbm, vn, semilla, ss, cl, mz, CFG, S } = X;
    const rnd = semilla(20261212), o3 = new T.Object3D(), V3 = (x, y, z) => new T.Vector3(x, y, z), solV = V3(SOL[0], SOL[1], SOL[2]).normalize();
    const Z = { obstaculos: [], fx: [] }; let fin = false;
    const NIEBLA = 0xf7dcb8; S.background = K(NIEBLA); S.fog = new T.Fog(K(NIEBLA), 140, 1500);   /* bruma cálida: lo lejano se aclara y la cocina se siente enorme */

    /* --- luz: el sol entra por la ventana del fondo; cielo cálido de cocina --- */
    W.add(new T.HemisphereLight(K(0xfff3e2), K(0x7a5a40), X.env ? .17 : .7));
    const sol = new T.DirectionalLight(K(0xffcf96), 2.0); sol.position.copy(solV).multiplyScalar(300); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -48; c.right = c.top = 48; c.near = 1; c.far = 400; sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; sol.shadow.radius = 3; }
    const sombra = lienzo(T, 128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira);
    const SOMB = []; const sombraEn = (x, z, rx, rz, ry, y) => SOMB.push([x, z, rx, rz, ry || 0, y || .03]);

    /* --- el mantel: vichy azul (el carrito y la vía rojos destacan) con trama de hilos; cuadros de 2,5 cm (2,5 m) --- */
    const tela = lienzo(T, 1024, 1024, (x, w, h) => { const N = 4, c = w / N;   /* 4×4 cuadros por tesela */
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i % 2 === 0, b = j % 2 === 0; x.fillStyle = a && b ? '#1f4f9a' : (a || b) ? '#6f95cc' : '#e2dccf'; x.fillRect(i * c, j * c, c, c); }
      /* hilos: rayas finas claras y oscuras alternas (tafetán) */
      const im = x.getImageData(0, 0, w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, hilo = .5 + .25 * Math.cos(i * Math.PI / 2) + .25 * Math.cos(j * Math.PI / 2), m = .95 + .05 * hilo + (vn(i * .05, j * .05, 3) - .5) * .07; d[k] *= m; d[k + 1] *= m; d[k + 2] *= m; } x.putImageData(im, 0, 0); }, tira);
    tela.wrapS = tela.wrapT = T.RepeatWrapping; tela.repeat.set(240 / 10, 160 / 10);
    const telaN = normales(T, 256, (u, v) => { const i = Math.floor(u * 32), j = Math.floor(v * 32), over = (i ^ j) & 1, fu = u * 32 - i, fv = v * 32 - j; return over ? Math.sin(fu * Math.PI) * .9 + Math.sin(fv * Math.PI) * .1 : Math.sin(fv * Math.PI) * .9 + Math.sin(fu * Math.PI) * .1; }, 2.2, tira);
    telaN.wrapS = telaN.wrapT = T.RepeatWrapping; telaN.repeat.set(240 / .625, 160 / .625);
    const mTela = std({ map: tela, normalMap: telaN, normalScale: new T.Vector2(.7, .7), roughness: .92, envMapIntensity: .15, side: T.DoubleSide });
    /* la superficie de la mesa, con arrugas suaves lejos de la vía y un canto redondeado que cae 34 m por los cuatro lados con pliegues */
    { const PASO = 2, nx = (MESA.x1 - MESA.x0) / PASO, nz = (MESA.z1 - MESA.z0) / PASO, g = new T.PlaneGeometry(MESA.x1 - MESA.x0, MESA.z1 - MESA.z0, nx, nz); g.rotateX(-Math.PI / 2);
      const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = R.cerca(x, z), k = ss(7, 22, d) * ss(0, 6, Math.min(x - MESA.x0, MESA.x1 - x, z - MESA.z0, MESA.z1 - z));
        p.setY(i, (fbm(x / 26, z / 26, 11, 3) - .5) * 1.1 * k + Math.max(0, Math.sin(x * .09 + z * .05) * Math.sin(z * .12) - .55) * 1.6 * k); }
      g.computeVertexNormals(); const m = new T.Mesh(g, mTela); m.receiveShadow = true; W.add(m); }
    /* faldón colgante: recorre el perímetro; baja con pliegues y bajo cada esquina */
    { const per = [], RD = 1.6; const lado = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 1.2); for (let i = 0; i < n; i++) per.push([mz(x0, x1, i / n), mz(z0, z1, i / n), (z1 - z0) / L, -(x1 - x0) / L]); };
      lado(MESA.x0, MESA.z1, MESA.x1, MESA.z1); lado(MESA.x1, MESA.z1, MESA.x1, MESA.z0); lado(MESA.x1, MESA.z0, MESA.x0, MESA.z0); lado(MESA.x0, MESA.z0, MESA.x0, MESA.z1);
      const NV = 30, CAE = 34, pos = [], uv = [], idx = []; let acum = 0;
      for (let i = 0; i <= per.length; i++) { const q = per[i % per.length], fase = acum / 5.5; for (let j = 0; j <= NV; j++) { const v = j / NV, y = -Math.pow(v, 1.1) * CAE, a = Math.min(1, v * 8);
          const pl = (Math.sin(fase * TAU) * .55 + Math.sin(fase * TAU * 2.3 + 1) * .2) * ss(.05, .9, v) * 2.6, sal = RD * Math.sin(a * Math.PI / 2) + pl;
          pos.push(q[0] + q[2] * sal, y + (1 - Math.cos(a * Math.PI / 2)) * -RD * .5 + .05, q[1] + q[3] * sal); uv.push(acum / 10, (RD * a + Math.max(0, -y)) / 10); }
        if (i < per.length) acum += 1.2; }
      for (let i = 0; i < per.length; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m2 = mTela.clone(); m2.map = tela.clone(); m2.map.needsUpdate = true; m2.map.repeat.set(1, 1); m2.normalMap = telaN.clone(); m2.normalMap.needsUpdate = true; m2.normalMap.repeat.set(8, 8); tira.push(m2.map, m2.normalMap);
      const f = new T.Mesh(g, m2); f.frustumCulled = false; f.receiveShadow = true; W.add(f);
      /* puntilla blanca del dobladillo */
      const h = lienzo(T, 256, 32, (x, w, hh) => { x.clearRect(0, 0, w, hh); x.fillStyle = '#fffaf2'; x.fillRect(0, 0, w, hh * .45); for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 32 + 16, hh * .45, 14, 0, Math.PI); x.fill(); } }, tira); h.wrapS = T.RepeatWrapping; }

    /* --- la mesa de madera: patas torneadas y faldón; el suelo de baldosas; las sillas; la cocina al fondo --- */
    const MAD = (() => { const t = lienzo(T, 512, 512, (x, w, h) => { const im = x.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = fbm(i / 90, j / 9, 21, 4), veta = .5 + .5 * Math.sin(j * .09 + v * 9), k = (j * w + i) * 4;
        d[k] = 120 + veta * 46 + v * 30; d[k + 1] = 74 + veta * 30 + v * 20; d[k + 2] = 42 + veta * 16 + v * 10; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
    { const mM = std({ map: MAD, roughness: .55, envMapIntensity: .35 }), pata = new T.LatheGeometry([[0, 0], [3.2, 0], [3.6, 4], [3.0, 8], [2.4, 30], [2.9, 40], [3.4, 44], [2.6, 48], [2.3, 66], [3.6, 70], [3.6, 75], [0, 75]].map(q => new T.Vector2(q[0], q[1])), 24);
      [[-112, -72], [112, -72], [-112, 72], [112, 72]].forEach(q => { const m = new T.Mesh(pata, mM); m.position.set(q[0], SUELO, q[1]); W.add(m); }); }
    /* suelo de baldosas de 30 cm (30 m) con junta y cada pieza de un tono; alfombra bajo la mesa y la sombra de la mesa: al caer del borde se nota la altura */
    { const t = lienzo(T, 512, 512, (x, w, h) => { const c = w / 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = .9 + rnd() * .12; x.fillStyle = (i + j) % 2 ? `rgb(${233 * k | 0},${226 * k | 0},${212 * k | 0})` : `rgb(${62 * k | 0},${90 * k | 0},${107 * k | 0})`; x.fillRect(i * c, j * c, c, c);
          const g = x.createLinearGradient(i * c, j * c, i * c + c, j * c + c); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.07)'); x.fillStyle = g; x.fillRect(i * c, j * c, c, c); }
        const im = x.getImageData(0, 0, w, h), d = im.data; for (let k = 0; k < d.length; k += 4) { const m = .95 + Math.random() * .07; d[k] *= m; d[k + 1] *= m; d[k + 2] *= m; } x.putImageData(im, 0, 0);
        x.strokeStyle = 'rgba(70,62,54,.85)'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * c, 0); x.lineTo(i * c, h); x.stroke(); x.beginPath(); x.moveTo(0, i * c); x.lineTo(w, i * c); x.stroke(); } }, tira);
      t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1600 / 120, 1400 / 120); t.anisotropy = 8; const g = new T.PlaneGeometry(1600, 1400); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, std({ map: t, roughness: .28, envMapIntensity: .7 })); m.position.set(0, SUELO, 0); W.add(m);
      const al = lienzo(T, 1024, 768, (x, w, h) => { x.fillStyle = '#7d2630'; x.fillRect(0, 0, w, h); const banda = (m, col, lw) => { x.strokeStyle = col; x.lineWidth = lw; x.strokeRect(m, m, w - 2 * m, h - 2 * m); };
          banda(40, '#e9d7b0', 26); banda(78, '#1f3557', 34); banda(112, '#e9d7b0', 8); for (let i = 0; i < 26; i++) { const xx = 70 + i * 34; x.fillStyle = i % 2 ? '#c8902e' : '#e9d7b0'; x.beginPath(); x.moveTo(xx, 78); x.lineTo(xx + 10, 66); x.lineTo(xx + 20, 78); x.lineTo(xx + 10, 90); x.fill(); x.beginPath(); x.moveTo(xx, h - 78); x.lineTo(xx + 10, h - 66); x.lineTo(xx + 20, h - 78); x.lineTo(xx + 10, h - 90); x.fill(); }
          const cx = w / 2, cy = h / 2; for (let k = 5; k >= 1; k--) { x.fillStyle = ['#7d2630', '#e9d7b0', '#1f3557', '#c8902e', '#e9d7b0', '#7d2630'][k]; x.beginPath(); x.moveTo(cx - k * 62, cy); x.lineTo(cx, cy - k * 42); x.lineTo(cx + k * 62, cy); x.lineTo(cx, cy + k * 42); x.fill(); }
          for (const [px, py] of [[230, 220], [w - 230, 220], [230, h - 220], [w - 230, h - 220]]) { x.fillStyle = '#1f3557'; x.beginPath(); x.arc(px, py, 46, 0, TAU); x.fill(); x.fillStyle = '#c8902e'; x.beginPath(); x.arc(px, py, 22, 0, TAU); x.fill(); }
          const im = x.getImageData(0, 0, w, h), d = im.data; for (let k = 0; k < d.length; k += 4) { const m = .86 + Math.random() * .2; d[k] *= m; d[k + 1] *= m; d[k + 2] *= m; } x.putImageData(im, 0, 0);
          x.fillStyle = '#efe3c8'; for (let i = 0; i < h; i += 7) { x.fillRect(0, i, 22, 3); x.fillRect(w - 22, i, 22, 3); } }, tira);
      const ga = new T.PlaneGeometry(360, 260); ga.rotateX(-Math.PI / 2); const ma = new T.Mesh(ga, std({ map: al, roughness: .97, envMapIntensity: .1 })); ma.position.set(8, SUELO + .4, 4); W.add(ma);
      /* la sombra de la mesa y de sus patas en el suelo (el sol entra en diagonal por la ventana) */
      const sm = lienzo(T, 512, 384, (x, w, h) => { x.clearRect(0, 0, w, h); x.filter = 'blur(18px)'; x.fillStyle = 'rgba(0,0,0,.62)'; x.fillRect(w * .14, h * .15, w * .72, h * .7); x.filter = 'blur(6px)'; x.fillStyle = 'rgba(0,0,0,.5)'; for (const [a, b] of [[.18, .2], [.82, .2], [.18, .8], [.82, .8]]) x.fillRect(w * a - 5, h * b - 5, 10, 10); }, tira);
      const gs = new T.PlaneGeometry(340, 255); gs.rotateX(-Math.PI / 2); const ms = new T.Mesh(gs, new T.MeshBasicMaterial({ map: sm, transparent: true, depthWrite: false, color: 0x2a1a10, polygonOffset: true, polygonOffsetFactor: -4 })); ms.position.set(-solV.x / solV.y * 75, SUELO + .8, -solV.z / solV.y * 75); ms.renderOrder = 1; W.add(ms); }
    /* paredes de la cocina: azulejo blanco hasta 1,4 m, pintura crema arriba, con la ventana luminosa del fondo y los muebles a la derecha */
    { const az = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#cfe9e2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a3c9bf'; x.lineWidth = 5; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(w, i * 64); x.stroke(); } }, tira);
      az.wrapS = az.wrapT = T.RepeatWrapping; const mAz = std({ map: az, roughness: .25, envMapIntensity: .5 }), papel = lienzo(T, 256, 512, (x, w, h) => { x.fillStyle = '#f7d98e'; x.fillRect(0, 0, w, h); x.fillStyle = '#efc873'; x.fillRect(0, 0, 40, h); x.fillRect(128, 0, 40, h);
        x.fillStyle = '#7fae8a'; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const cx = 84 + i * 128, cy = 64 + j * 128 + (i ? 64 : 0); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; x.beginPath(); x.ellipse(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, 7, 4, a, 0, TAU); x.fill(); } x.fillStyle = '#e39a5a'; x.beginPath(); x.arc(cx, cy, 5, 0, TAU); x.fill(); x.fillStyle = '#7fae8a'; } }, tira);
      papel.wrapS = papel.wrapT = T.RepeatWrapping; const mPin = std({ map: papel, roughness: .9, envMapIntensity: .2 });
      const pared = (x, z, ry, largo) => { const g1 = new T.PlaneGeometry(largo, 140), a = g1.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * largo / 60, a.getY(i) * 140 / 60);
        const m1 = new T.Mesh(g1, mAz); m1.position.set(x, SUELO + 70, z); m1.rotation.y = ry; W.add(m1); const g2 = new T.PlaneGeometry(largo, 220), a2 = g2.attributes.uv; for (let i = 0; i < a2.count; i++) a2.setXY(i, a2.getX(i) * largo / 50, a2.getY(i) * 220 / 100); const m2 = new T.Mesh(g2, mPin); m2.position.set(x, SUELO + 250, z); m2.rotation.y = ry; W.add(m2); };
      pared(0, -420, 0, 1300); pared(0, 420, Math.PI, 1300); pared(-560, 0, Math.PI / 2, 840); pared(560, 0, -Math.PI / 2, 840);
      /* ventana del fondo: marco blanco, cristal luminoso y cielo */
      const ve = new T.Group(); ve.position.set(-120, SUELO + 190, -418);
      const cielo = lienzo(T, 512, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fd2ff'); g.addColorStop(.7, '#e6f4ff'); g.addColorStop(1, '#fff6dc'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(60 + i * 55, 330 + Math.sin(i) * 30, 70, 22, 0, 0, TAU); x.fill(); } x.fillStyle = '#7fb27a'; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 16; i++) x.lineTo(i * 32, h - 60 - Math.sin(i * 1.7) * 30 - Math.sin(i * .6) * 25); x.lineTo(w, h); x.fill(); }, tira);
      const vid = new T.Mesh(new T.PlaneGeometry(240, 180), new T.MeshBasicMaterial({ map: cielo, fog: false })); ve.add(vid);
      const mMarco = std({ color: K(0xffffff), roughness: .4 }); [[0, 92, 256, 12], [0, -92, 256, 12], [-124, 0, 12, 196], [124, 0, 12, 196], [0, 0, 8, 180], [0, 20, 240, 7]].forEach(q => { const b = new T.Mesh(new T.BoxGeometry(q[2], q[3], 8), mMarco); b.position.set(q[0], q[1], 4); ve.add(b); });
      const alf = new T.Mesh(new T.BoxGeometry(280, 8, 30), mMarco); alf.position.set(0, -100, 12); ve.add(alf); W.add(ve);
      /* rayos de luz polvorientos que entran por la ventana */
      const rayo = lienzo(T, 64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,244,214,.55)'); g.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h); }, tira);
      const mR = new T.MeshBasicMaterial({ map: rayo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, opacity: .5 });
      for (let i = 0; i < 5; i++) { const g = new T.PlaneGeometry(60, 520); g.translate(0, -260, 0); const m = new T.Mesh(g, mR); m.position.set(-210 + i * 48, SUELO + 260, -410); m.lookAt(m.position.clone().add(V3(-solV.x, 0, -solV.z))); m.rotateX(Math.atan2(solV.y, Math.hypot(solV.x, solV.z)) - Math.PI / 2 + .25); m.renderOrder = 5; W.add(m); }
      /* muebles bajos con encimera a la derecha (pared x = +560), nevera y reloj */
      const mFr = std({ map: MAD, roughness: .5 }), mEnc = std({ color: K(0x2d2a28), roughness: .2, envMapIntensity: .8 }), mNev = std({ color: K(0xf4f4f2), roughness: .25, envMapIntensity: .8 });
      { const g = new T.BoxGeometry(60, 86, 700); const m = new T.Mesh(g, mFr); m.position.set(530, SUELO + 43, -40); W.add(m); const e = new T.Mesh(new T.BoxGeometry(66, 4, 704), mEnc); e.position.set(527, SUELO + 88, -40); W.add(e);
        const al = new T.Mesh(new T.BoxGeometry(36, 80, 640), mFr); al.position.set(542, SUELO + 210, -60); W.add(al);
        const nv = new T.Mesh(new T.BoxGeometry(70, 185, 70), mNev); nv.position.set(520, SUELO + 92.5, 360); W.add(nv);
        const tir = std({ color: K(0xb8bec6), roughness: .15, metalness: 1, envMapIntensity: 1 }); for (let i = 0; i < 9; i++) { const t2 = new T.Mesh(new T.BoxGeometry(3, 3, 22), tir); t2.position.set(498, SUELO + 72, -360 + i * 78); W.add(t2); } }
      const rel = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.fill(); x.lineWidth = 12; x.strokeStyle = '#d8141c'; x.stroke(); x.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.fillRect(128 + Math.cos(a) * 96 - 4, 128 + Math.sin(a) * 96 - 4, 8, 8); } x.lineWidth = 9; x.strokeStyle = '#222'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.moveTo(128, 128); x.lineTo(128 - 6, 128 - 80); x.stroke(); }, tira);
      const rl = new T.Mesh(new T.CircleGeometry(36, 40), new T.MeshStandardMaterial({ map: rel, roughness: .5 })); rl.position.set(150, SUELO + 230, -417); W.add(rl);
      /* techo con moldura y la lámpara colgante sobre la mesa: se ve al subir por la espátula */
      const te = new T.Mesh(new T.PlaneGeometry(1300, 900), std({ color: K(0xf3e9da), emissive: K(0x4a4236), roughness: .95, envMapIntensity: .1 })); te.rotation.x = Math.PI / 2; te.position.set(0, SUELO + 360, 0); W.add(te);
      /* vigas de madera del techo: dan ritmo a lo que ves arriba durante todo el viaje */
      const mVi = std({ map: MAD, color: K(0x9a6a44), roughness: .6, envMapIntensity: .2 }); for (let i = -3; i <= 3; i++) { const vi = new T.Mesh(new T.BoxGeometry(20, 16, 840), mVi); vi.position.set(i * 160, SUELO + 352, 0); W.add(vi); }
      const mol = std({ color: K(0xffffff), roughness: .6 }); [[0, -418, 1300, 0], [0, 418, 1300, 0], [-558, 0, 840, 1], [558, 0, 840, 1]].forEach(q => { const b = new T.Mesh(new T.BoxGeometry(q[3] ? 8 : q[2], 12, q[3] ? q[2] : 8), mol); b.position.set(q[0], SUELO + 354, q[1]); W.add(b); });
      const lamp = new T.Group(); lamp.position.set(0, SUELO + 360, 0); W.add(lamp);
      const cab = new T.Mesh(new T.CylinderGeometry(.6, .6, 180, 6), std({ color: K(0x222222), roughness: .6 })); cab.position.y = -90; lamp.add(cab);
      const pan = new T.Mesh(new T.CylinderGeometry(9, 46, 34, 48, 1, true), std({ color: K(0x2f7d6d), roughness: .35, metalness: .3, side: T.DoubleSide, envMapIntensity: .6 })); pan.position.y = -197; lamp.add(pan);
      const bom = new T.Mesh(new T.SphereGeometry(11, 24, 16), new T.MeshBasicMaterial({ color: K(0xfff3d4) })); bom.position.y = -210; lamp.add(bom);
      const lz = new T.PointLight(K(0xffe2b0), .55, 420, 1.6); lz.position.y = -220; lamp.add(lz);
      /* estante de tarros a la derecha de la ventana y un hervidor y una maceta sobre la encimera */
      const est = std({ map: MAD, roughness: .5 }); const ba = new T.Mesh(new T.BoxGeometry(200, 5, 34), est); ba.position.set(160, SUELO + 160, -400); W.add(ba);
      const tapa = std({ color: K(0xd8141c), roughness: .4 }), contenido = std({ vertexColors: true, roughness: .12, envMapIntensity: 1.1 });
      [[90, 34, 0xc98a3a], [130, 26, 0x7b4b2a], [168, 40, 0xf2efe6], [205, 30, 0xe6b43c], [238, 22, 0x4a8a3a]].forEach(q => { const t = { position: V3(q[0], SUELO + 162.5 + q[1] / 2, -398) };   /* tarro lleno: el contenido brilla como a través del cristal (sin capa transparente: una llamada menos por tarro) */
        const gc = new T.CylinderGeometry(11, 11, q[1], 24), kc = K(q[2]), ca = new Float32Array(gc.attributes.position.count * 3); for (let i = 0; i < ca.length; i += 3) { ca[i] = kc.r; ca[i + 1] = kc.g; ca[i + 2] = kc.b; } gc.setAttribute('color', new T.BufferAttribute(ca, 3)); const c = new T.Mesh(gc, contenido); c.position.copy(t.position); W.add(c); const tp = new T.Mesh(new T.CylinderGeometry(11.6, 11.6, 4, 24), tapa); tp.position.copy(t.position).setY(t.position.y + q[1] / 2 + 2); W.add(tp); });
      const hv = new T.Group(); hv.position.set(520, SUELO + 90, 120); W.add(hv); { const cuerpo = new T.Mesh(new T.SphereGeometry(22, 32, 20), std({ color: K(0xeef1f5), roughness: .12, metalness: 1, envMapIntensity: 1.2 })); cuerpo.scale.y = .9; cuerpo.position.y = 20; hv.add(cuerpo); const asa = new T.Mesh(new T.TorusGeometry(14, 2.4, 10, 30, Math.PI), std({ color: K(0x1a1a1f), roughness: .5 })); asa.position.y = 38; hv.add(asa); const pi = new T.Mesh(new T.CylinderGeometry(2.5, 5, 22, 12), cuerpo.material); pi.position.set(-22, 22, 0); pi.rotation.z = 1; hv.add(pi); }
      const ma = new T.Group(); ma.position.set(520, SUELO + 90, -260); W.add(ma); { const ti = new T.Mesh(new T.CylinderGeometry(18, 13, 30, 24), std({ color: K(0xc8643a), roughness: .85 })); ti.position.y = 15; ma.add(ti); const hoja = std({ color: K(0x3f8a3c), roughness: .6, side: T.DoubleSide });
        for (let i = 0; i < 14; i++) { const h = new T.Mesh(new T.SphereGeometry(16, 10, 6), hoja); h.scale.set(.35, 1.6, .12); const a = i / 14 * TAU; h.position.set(Math.cos(a) * 10, 52 + (i % 3) * 6, Math.sin(a) * 10); h.rotation.set(Math.sin(a) * .6, -a, Math.cos(a) * .6); ma.add(h); } }
      /* marco de puerta en la pared izquierda */
      const pu = new T.Mesh(new T.BoxGeometry(6, 220, 110), std({ color: K(0x8a5a36), roughness: .6 })); pu.position.set(-556, SUELO + 110, 180); W.add(pu); const pm = new T.Mesh(new T.BoxGeometry(4, 210, 96), std({ map: MAD, roughness: .5 })); pm.position.set(-553, SUELO + 105, 180); W.add(pm); }
    /* sillas (dining_chair_02, ×100) alrededor de la mesa: el respaldo asoma por encima del borde */
    const GLB = {}; const listos = []; let glbOk = false;
    /* el cargador de GLB y su descompresor se piden al vuelo (onride.html no los trae); si fallan, la cocina sale sin el atrezo */
    { const carga = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = raiz + src; sc.onload = ok; sc.onerror = () => ko(new Error(src)); document.head.appendChild(sc); });
      const texturas = m => ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach(k => { if (m[k]) tira.push(m[k]); });
      carga('lib/meshopt.js', () => window.MeshoptDecoder).catch(() => {}).then(() => carga('lib/gltf.js', () => T.GLTFLoader)).then(() => { if (fin) return; const L = new T.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
        L.load(raiz + 'packs/onride/holidayworld/atrezo-fiestas.glb', g => { const ya = new Set(); g.scene.traverse(o => { if (!o.isMesh) return; if (o.material && !ya.has(o.material)) { ya.add(o.material); texturas(o.material); tira.push(o.material); } if (!fin) { GLB[o.name] = o; if (o.material) { o.material.envMap = X.env; o.material.envMapIntensity = .55; } } else o.geometry.dispose(); });
          if (fin) { tira.forEach(t => { try { t.dispose(); } catch (e) {} }); return; } glbOk = true; listos.forEach(f => f()); }, undefined, e => console.warn('MICROCOASTER · atrezo', e)); }).catch(e => console.warn('MICROCOASTER · cargador GLB', e)); }
    /* coloca una copia de un modelo del GLB con su tamaño de verdad (alto o largo en m del mundo) */
    const MOD = []; const pieza = (nombre, x, z, ry, medida, eje, y, rx) => { const f = () => { const src = GLB[nombre]; if (!src) return; const m = src.clone(); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, tam = b.getSize(V3(0, 0, 0)), ref = eje === 'x' ? Math.max(tam.x, tam.z) : tam.y, k = medida / (ref || 1);
        const piv = new T.Group(); m.position.set(-(b.min.x + b.max.x) / 2 * k, -b.min.y * k, -(b.min.z + b.max.z) / 2 * k); m.scale.setScalar(k); m.rotation.set(0, 0, 0); m.quaternion.identity(); m.castShadow = true; m.receiveShadow = true; piv.add(m); piv.position.set(x, y || 0, z); piv.rotation.set(rx || 0, ry || 0, 0); W.add(piv); MOD.push(piv); return piv; };
      if (glbOk) f(); else listos.push(f); };
    [[-150, 60, Math.PI / 2], [-150, -40, Math.PI / 2], [-70, -128, 0], [-40, 120, Math.PI], [50, 125, Math.PI], [0, -128, 0]].forEach((q, i) => pieza('dining_chair_02', q[0], q[1], q[2] + (rnd() - .5) * .2, 96, 'y', SUELO));

    /* --- el juego de té y el desayuno (×100) --- */
    const lejos = (x, z, r) => R.cerca(x, z) > r;
    const pon = (nombre, x, z, ry, medida, eje, sR, y, rx) => { if (!lejos(x, z, (sR || 6))) console.warn('MICROCOASTER · cerca de la vía:', nombre, x, z); pieza(nombre, x, z, ry, medida, eje, y, rx); if (sR) sombraEn(x, z, sR * 1.25, sR * 1.25, ry, y ? y + .03 : .03); };
    pon('tea_set_01_8', -36, 4, 2.2, 24, 'x', 11);             /* tetera */
    pon('tea_set_01_9', 2, -18, .4, 11, 'x', 6);               /* azucarero */
    pon('tea_set_01_2', -6, 22, 0, 16, 'x', 8.5);              /* platillo */
    pon('tea_set_01_0', -6, 22, .9, 10.5, 'x', 0, .6);          /* taza sobre el platillo */
    pon('tea_set_01_3', 28, 18, 0, 16, 'x', 8.5);
    pon('tea_set_01_1', 28, 18, -1.1, 10.5, 'x', 0, .6);
    pon('tea_set_01_4', 46, 26, 0, 26, 'x', 13.5);              /* plato del cruasán */
    pon('croissant', 46, 26, .7, 15, 'x', 0, .7);
    pon('tea_set_01_5', -78, -6, 0, 26, 'x', 13.5);             /* plato de frutas */
    pon('food_apple_01', -82, -4, .3, 8.5, 'y', 0, .7); pon('food_pears_asian_01_2', -72, -10, 1, 10, 'y', 0, .7); pon('food_pears_asian_01_0', -76, 2, 2, 7, 'x', 0, .7);
    pon('jug_01', 20, 46, -2.4, 15, 'y', 7);                    /* jarrita de leche */
    pon('rubber_duck_toy', 92, 30, -2.3, 10, 'y', 5);           /* el patito de goma de Héctor */
    /* en el suelo, bajo el salto: lo que se ha caído de la mesa (da la medida de la altura al asomarse) */
    [['wicker_basket_02', 178, -22, .5, 34, 'x', 16], ['food_apple_01', 146, 26, 0, 8, 'x', 5], ['yellow_onion', 196, 18, 1.2, 9, 'x', 5], ['food_pomegranate_01', 160, -46, 2, 9, 'x', 5]].forEach(q => { pieza(q[0], q[1], q[2], q[3], q[4], q[5], SUELO); sombraEn(q[1], q[2], q[6] * 1.2, q[6] * 1.2, q[3], SUELO + .9); });
    pon('strawberry_chocolate_cake', -95, 56, .2, 21, 'x', 11);

    /* --- la caja de cereales MICRO-O's con la espátula apoyada: es la subida --- */
    let sA = -1, sB = -1; for (let s = 0; s < R.sBorde; s += .5) if (R.en(s, 0, 0).y > 30.5) { if (sA < 0) sA = s; sB = s; }   /* el tramo de vía que va sobre la caja */
    const sTop0 = R.sTop, pA = R.en(sA, 0, 0), pB = R.en(sB, 0, 0), dirB = pB.clone().sub(pA).setY(0).normalize(), cajaC = pA.clone().add(pB).multiplyScalar(.5), angC = Math.atan2(dirB.x, dirB.z);
    const CAJA = { x: cajaC.x, z: cajaC.z, ry: angC, largo: Math.max(12, pA.distanceTo(pB) - 1.5),   /* la caja acaba antes de que la vía empiece a bajar (antes la cámara atravesaba la tapa) */ alto: CFG.mesa + 30.6 - .5, ancho: 11 };
    { const cara = (fondo, txt) => lienzo(T, 1024, 1024, (x, w, h) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w * .5, h * .58, 40, w * .5, h * .58, w * .6); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,.1)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
          if (txt) { x.save(); x.translate(w / 2, h * .2); x.rotate(-.06); x.font = '900 150px Arial Black, sans-serif'; x.textAlign = 'center'; x.lineWidth = 26; x.strokeStyle = '#1a1a1f'; x.strokeText('MICRO-O’S', 0, 40); x.fillStyle = '#ffd21a'; x.fillText('MICRO-O’S', 0, 40); x.restore();
            x.font = '700 52px Arial, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('CEREALES CON MIEL · ¡CRUJIENTES!', w / 2, h * .32);
            /* el bol con aros */ x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(w / 2, h * .74, 300, 120, 0, 0, Math.PI); x.fill(); x.fillStyle = '#fff7e8'; x.beginPath(); x.ellipse(w / 2, h * .74, 300, 60, 0, 0, TAU); x.fill();
            for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 240, cx = w / 2 + Math.cos(a) * r, cy = h * .72 + Math.sin(a) * r * .22 - rnd() * 60; x.lineWidth = 22; x.strokeStyle = ['#e9a23b', '#d98a2b', '#f2b858'][i % 3]; x.beginPath(); x.ellipse(cx, cy, 30, 20, rnd(), 0, TAU); x.stroke(); }
            x.fillStyle = '#ffd21a'; x.beginPath(); x.arc(w * .82, h * .5, 90, 0, TAU); x.fill(); x.fillStyle = '#d8141c'; x.font = '900 46px Arial Black, sans-serif'; x.fillText('¡NUEVO!', w * .82, h * .52);
            x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '700 34px Arial, sans-serif'; x.fillText('peso neto 375 g', w * .2, h * .95); } }, tira);
      const azul = cara('#2c7be5', true), lado = cara('#2468c8', false), carton = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#c9a57a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(90,60,30,.08)'; x.fillRect(0, rnd() * h, w, 1 + rnd() * 2); } }, tira);
      const arriba = lienzo(T, 256, 1024, (x, w, h) => { x.fillStyle = '#2468c8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = '#ffd21a'; x.font = '900 54px Arial Black, sans-serif'; x.textAlign = 'center'; x.save(); x.translate(w * .27, h / 2); x.rotate(-Math.PI / 2); x.fillText('ABRIR AQUÍ ▸', 0, 18); x.restore(); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, Math.random() * h, w, 2); }
        /* tapa impresa: aros de cereal y estrellas repetidos, roces del cartón y cantos gastados */ for (let j = 0; j < 9; j++) for (let i = 0; i < 2; i++) { const cx = w * (.62 + i * .22), cy = 60 + j * 115 + (i ? 50 : 0); x.lineWidth = 9; x.strokeStyle = ['#f2b858', '#e9a23b'][(i + j) % 2]; x.beginPath(); x.ellipse(cx, cy, 20, 14, j, 0, TAU); x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - Math.PI / 2, r = k % 2 ? 5 : 12; x.lineTo(cx - 52 + Math.cos(a) * r, cy + 34 + Math.sin(a) * r); } x.fill(); }
        for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${.04 + Math.random() * .08})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 14, 1 + Math.random() * 2); } x.strokeStyle = 'rgba(230,220,200,.5)'; x.lineWidth = 10; x.strokeRect(0, 0, w, h); }, tira);
      const mats = [std({ map: lado, roughness: .55 }), std({ map: lado, roughness: .55 }), std({ map: arriba, roughness: .6 }), std({ map: carton, roughness: .9 }), std({ map: azul, roughness: .5 }), std({ map: azul, roughness: .5 })];
      const g = new T.BoxGeometry(CAJA.ancho, CAJA.alto, CAJA.largo); g.translate(0, CAJA.alto / 2, 0); const caja = new T.Mesh(g, mats); caja.position.set(CAJA.x, 0, CAJA.z); caja.rotation.y = CAJA.ry; caja.castShadow = caja.receiveShadow = true; W.add(caja); sombraEn(CAJA.x, CAJA.z, CAJA.ancho * 1.3, CAJA.largo * .8, CAJA.ry);
      /* la espátula de madera: una tabla ancha bajo la vía de subida y el mango que acaba en la mesa */
      let s0 = R.sLift - 10; while (R.en(s0, 0, 0).y < 1.6 && s0 < R.sLift + 20) s0 += .25; CAJA.s0 = s0; const s1 = R.sTop + 1, n = 60, pos = [], uv = [], idx = [], ANCHO = CFG.carril * 2 + 3.2;
      /* sección: 4 esquinas (arriba izq., arriba der., abajo der., abajo izq.); el mango es estrecho y grueso, la pala ancha y fina */
      const GR = 5; for (let i = 0; i <= n; i++) { const s = mz(s0, s1, i / n), c = R.en(s, 0, -.42), l = R.en(s, -1, -.42).sub(c).normalize(); const a = 1, wd = ANCHO / 2, gr = .45;   /* pala ancha de punta a punta: los tres carriles van apoyados */
        const pt = [[-wd, 0], [wd, 0], [wd * .97, -gr], [-wd * .97, -gr]]; pt.forEach((q2, k) => { const p = c.clone().addScaledVector(l, q2[0]); p.y += q2[1]; pos.push(p.x, Math.max(.05, p.y), p.z); uv.push([0, 1, 1, 0][k] * (k < 2 ? 1 : 1), s / 7); }); }
      for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; idx.push(a, a + 4, b, b, a + 4, b + 4); } idx.push(0, 1, 2, 0, 2, 3);   /* tapa de la punta del mango, apoyada en el mantel */
      const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); ge.computeVertexNormals();
      const mEs = std({ map: MAD, roughness: .45, side: T.DoubleSide, envMapIntensity: .35, color: K(0xd8b48a) }); const es = new T.Mesh(ge, mEs); es.castShadow = es.receiveShadow = true; W.add(es); }
    /* las pajitas no se apoyan en la caja ni en la espátula: la vía va sobre ellas */
    X.via.userData.pon(q => { const s = 0; const dx = q[0] - CAJA.x, dz = q[2] - CAJA.z, ca = Math.cos(-CAJA.ry), sa = Math.sin(-CAJA.ry), lx = dx * ca + dz * sa, lz = -dx * sa + dz * ca; if (Math.abs(lx) < CAJA.ancho / 2 + .4 && Math.abs(lz) < CAJA.largo / 2 + .4) return null;
      let mejor = 1e9, si = 0; for (let i = 0; i < R.iBorde; i += 2) { const d = Math.hypot(R.P[i].x - q[0], R.P[i].z - q[2]); if (d < mejor) { mejor = d; si = i; } } const sv = si * R.ds; if (sv > CAJA.s0 - .5 && sv < R.sTop + 2) return null; return 0; });

    /* --- la tostadora cromada (×100: 28 × 19 × 16 m) a la derecha del tramo del fondo; dispara tostadas por encima de la vía --- */
    const TOST = { x: -22, z: -40, ry: .08 };
    const cromo = new T.MeshPhysicalMaterial({ color: K(0x7fc8b4), roughness: .22, metalness: .1, clearcoat: 1, clearcoatRoughness: .08, envMap: X.env, envMapIntensity: 1.1 }),   /* tostadora retro esmaltada en crema (el cromo reflejaba planos oscuros) */ negro = std({ color: K(0x1b1b1f), roughness: .55 }), rojo = std({ color: K(0xd8141c), roughness: .35, metalness: .2, envMapIntensity: .7 });
    const tostadora = new T.Group(); tostadora.position.set(TOST.x, 0, TOST.z); tostadora.rotation.y = TOST.ry; W.add(tostadora); sombraEn(TOST.x, TOST.z, 22, 17, TOST.ry);
    { const s = new T.Shape(), Wd = 28, H = 19, r = 4.5; s.moveTo(-Wd / 2 + r, 0); s.lineTo(Wd / 2 - r, 0); s.quadraticCurveTo(Wd / 2, 0, Wd / 2, r); s.lineTo(Wd / 2, H - r); s.quadraticCurveTo(Wd / 2, H, Wd / 2 - r, H); s.lineTo(-Wd / 2 + r, H); s.quadraticCurveTo(-Wd / 2, H, -Wd / 2, H - r); s.lineTo(-Wd / 2, r); s.quadraticCurveTo(-Wd / 2, 0, -Wd / 2 + r, 0);
      const g = new T.ExtrudeGeometry(s, { depth: 13, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.6, bevelSegments: 8, curveSegments: 16 }); g.translate(0, 0, -6.5); { const cu = new T.Mesh(g, cromo); cu.castShadow = cu.receiveShadow = true; tostadora.add(cu); }
      /* ranuras con el resplandor de las resistencias */
      const brasa = new T.MeshBasicMaterial({ color: K(0xff6a1a) }); [-3.4, 3.4].forEach(z => { const ra = new T.Mesh(new T.BoxGeometry(22, .4, 2.2), negro); ra.position.set(0, 20.45, z); tostadora.add(ra); const b = new T.Mesh(new T.PlaneGeometry(21, 1.6), brasa); b.rotation.x = -Math.PI / 2; b.position.set(0, 20.2, z); tostadora.add(b); });
      /* base negra, palanca roja y ruedecita */
      const ba = new T.Mesh(new T.BoxGeometry(31, 1.4, 17.5), negro); ba.position.y = .7; tostadora.add(ba);
      const pal = new T.Mesh(new T.BoxGeometry(4, 1.6, 3.2), rojo); pal.position.set(15.6, 13, 0); tostadora.add(pal); tostadora.userData.pal = pal;
      { const cr = std({ color: K(0xe2e6ec), roughness: .12, metalness: 1, envMapIntensity: 1.4 }); [4.2, 15.2].forEach(y => { const b = new T.Mesh(new T.BoxGeometry(31.6, 1.6, 16.7), cr); b.position.y = y; tostadora.add(b); }); [-7, 0, 7].forEach(x => { const b = new T.Mesh(new T.BoxGeometry(.6, 10.1, 16.5), cr); b.position.set(x, 9.7, 0); tostadora.add(b); }); }   /* molduras cromadas de tostadora retro: bandas y nervios */
      const ru = new T.Mesh(new T.CylinderGeometry(1.8, 1.8, 1.2, 24), negro); ru.rotation.z = Math.PI / 2; ru.position.set(15.6, 6, 3); tostadora.add(ru);
      const fuego = new T.PointLight(K(0xff7a2a), 0, 40, 2); fuego.position.set(0, 23, 0); tostadora.add(fuego); tostadora.userData.fuego = fuego; }
    /* rebanadas de pan de molde (×100: 11 × 12 × 1,3 m), tostadas por fuera */
    const tostadaG = (() => { const s = new T.Shape(), w = 5.5, h = 6.2; s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h * .45); s.bezierCurveTo(w + 1.4, h * .95, w * .3, h + .9, 0, h * .92); s.bezierCurveTo(-w * .3, h + .9, -w - 1.4, h * .95, -w, h * .45); s.lineTo(-w, -h);
      const g = new T.ExtrudeGeometry(s, { depth: .9, bevelEnabled: true, bevelThickness: .2, bevelSize: .25, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -.45); const uvA = g.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, (uvA.getX(i) + w + 1.5) / (2 * w + 3), (uvA.getY(i) + h + .5) / (2 * h + 2)); return g; })();
    const pan = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#7a4520'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h * .48, 40, w / 2, h * .48, w * .46); g.addColorStop(0, '#d79a52'); g.addColorStop(.75, '#c2803c'); g.addColorStop(1, '#8a5226'); x.fillStyle = g; x.fillRect(w * .1, h * .08, w * .8, h * .86);
      for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${90 + rnd() * 60 | 0},${50 + rnd() * 30 | 0},20,${.15 + rnd() * .3})`; x.beginPath(); x.ellipse(w * .12 + rnd() * w * .76, h * .1 + rnd() * h * .82, 1 + rnd() * 5, 1 + rnd() * 3, rnd() * 3, 0, TAU); x.fill(); }
      x.fillStyle = 'rgba(255,236,150,.85)'; x.beginPath(); x.roundRect ? x.roundRect(w * .34, h * .34, w * .3, h * .22, 18) : x.rect(w * .34, h * .34, w * .3, h * .22); x.fill(); }, tira);
    const mPan = std({ map: pan, roughness: .85, envMapIntensity: .2 }); const mCort = std({ color: K(0x8a4f22), roughness: .8, envMapIntensity: .2 });
    /* calendario de disparos: cada tostada sale de la ranura, vuela por encima de la vía y cae a la izquierda, con su nube de migas */
    const sTos0 = R.sDe ? (() => { let mej = 0, md = 1e9; for (let i = 0; i < R.iBorde; i++) { const d = Math.hypot(R.P[i].x - TOST.x, R.P[i].z - TOST.z); if (d < md) { md = d; mej = i; } } return mej * R.ds; })() : 0;
    const TOSTADAS = [-24, -8, 6, 20].map((ds, i) => { const sV = sTos0 + ds, tV = R.tDe(sV), cae = R.en(sV + 6 + i * 2, -(12 + (i % 2) * 5), 0), fuera = cae.clone().sub(R.en(sV + 6 + i * 2, 0, 0)).setY(0).normalize(); const sal = V3(TOST.x + (i % 2 ? 3.4 : -3.4) * Math.sin(TOST.ry), 20.5, TOST.z + (i % 2 ? 3.4 : -3.4) * Math.cos(TOST.ry));
      const m = new T.Mesh(tostadaG, [mPan, mCort]);   /* caras de miga tostada y canto de corteza */ m.visible = false; m.castShadow = true; W.add(m); return { m, t0: tV - 1.3, dur: 2.1, sal, cae, fuera, giro: (rnd() - .5) * 6, sp: 0 }; });
    /* migas: una nube de trocitos por cada tostada que cae */
    const NMIG = 160, migG = new T.DodecahedronGeometry(.32, 0), MIG = new T.InstancedMesh(migG, std({ color: K(0xc58a46), roughness: .9 }), NMIG); MIG.frustumCulled = false; W.add(MIG);
    const migas = []; for (let i = 0; i < NMIG; i++) migas.push({ t0: -99, p: V3(0, 0, 0), v: V3(0, 0, 0), r: .5 + rnd() });

    /* --- aros de cereal (×100: 2,2 m) y azucarillos (×100: 1,6 m) en los carriles: son los obstáculos; también desperdigados por el mantel --- */
    const aroG = new T.TorusGeometry(.78, .42, 9, 18); { const p = aroG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = .9 + .22 * vn(x * 4 + 9, y * 4 + z * 3, 5); p.setXYZ(i, x * n, y * n, z * (.9 + .1 * n)); } aroG.computeVertexNormals(); }
    const aroT = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#dc9238'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,214,140,.5)' : 'rgba(150,80,20,.35)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, .6 + rnd() * 2.4, 0, TAU); x.fill(); } }, tira);
    const mAro = std({ map: aroT, roughness: .75, envMapIntensity: .3 });
    const cuboT = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#fdfdfb'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const v = 228 + rnd() * 27 | 0; x.fillStyle = `rgba(${v},${v},${v + 5 > 255 ? 255 : v + 5},.9)`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 2 + rnd() * 5); } }, tira);
    const cuboN = normales(T, 128, (u, v) => vn(u * 40, v * 40, 7) * .6 + vn(u * 90, v * 90, 8) * .4, 3, tira);
    const mCubo = std({ map: cuboT, normalMap: cuboN, normalScale: new T.Vector2(.55, .55), roughness: .38, envMapIntensity: .75, emissive: K(0x57544d) }), cuboG = new T.BoxGeometry(1.6, 1.6, 1.6, 2, 2, 2);
    const OBST = [];   /* [tipo, s, carril] */
    const fila = (s0, pat, tipo) => pat.forEach((c, i) => { if (c === null) return; [].concat(c).forEach(cc => OBST.push([tipo, s0 + i * 14, cc])); });
    fila(16, [0, 1, -1, [0, 1], -1, [-1, 0]], 'cubo');                 /* recta de salida: azucarillos */
    { const sB = R.sTop + 70; fila(sB, [[0, 1], -1, 1, [-1, 0], 0], 'aro'); }   /* tras la bajada: aros de cereal */
    fila(R.sTop + 175, [-1, [0, 1], 1, [0, 1], [-1, 1]], 'cubo');   /* recta tras la tostadora: más azucarillos (antes era un tramo vacío) */
    { const sL = R.sBorde - 92; fila(sL, [1, [-1, 0], 1, 0, [0, 1]], 'aro'); }    /* el charco de leche: aros flotando */
    const nA = OBST.filter(q => q[0] === 'aro').length + 90, nC = OBST.filter(q => q[0] === 'cubo').length + 40;
    const AROS = new T.InstancedMesh(aroG, mAro, nA), CUBOS = new T.InstancedMesh(cuboG, mCubo, nC); AROS.frustumCulled = CUBOS.frustumCulled = false; AROS.castShadow = CUBOS.castShadow = true; AROS.receiveShadow = CUBOS.receiveShadow = true; W.add(AROS, CUBOS);
    let ka = 0, kc = 0; const pq = V3(0, 0, 0);
    const qB = new T.Quaternion(), q2 = new T.Quaternion(), e3 = new T.Euler(), eY = V3(0, 1, 0), eZ = V3(0, 0, 1);
    OBST.forEach(q => { const [tipo, s, c] = q; R.en(s, c * CFG.carril, tipo === 'cubo' ? .7 : .3, pq, true); const ry = R.rumbo(s), bn = R.ban[Math.min(R.N, Math.round(s / R.ds))]; qB.setFromAxisAngle(eY, ry).multiply(q2.setFromAxisAngle(eZ, -bn)); if (tipo === 'cubo') { o3.position.copy(pq); o3.quaternion.copy(qB).multiply(q2.setFromAxisAngle(eY, (rnd() - .5) * .5)); o3.scale.setScalar(1); o3.updateMatrix(); CUBOS.setMatrixAt(kc++, o3.matrix); }
      else { o3.position.copy(pq); o3.quaternion.copy(qB).multiply(q2.setFromEuler(e3.set(Math.PI / 2 + (rnd() - .5) * .14, 0, rnd() * TAU))); o3.scale.setScalar(.62);   /* tumbados encima de los raíles (y con su peralte): así se ve que se apoyan */ o3.updateMatrix(); AROS.setMatrixAt(ka++, o3.matrix); }
      Z.obstaculos.push({ s, carril: c, activo: true, tipo }); });
    /* desperdigados: aros junto al bol y azucarillos junto al azucarero, lejos de la vía */
    const suelta = (I, k, n, cx, cz, rad, alto, tumba) => { for (let i = 0, t = 0; i < n && t < 400; t++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * rad, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!lejos(x, z, 5.5)) continue; o3.position.set(x, alto, z); o3.rotation.set(tumba ? Math.PI / 2 : 0, rnd() * TAU, tumba ? (rnd() - .5) * .3 : 0); o3.scale.setScalar(.9 + rnd() * .25); o3.updateMatrix(); I.setMatrixAt(k++, o3.matrix); i++; } return k; };
    /* el bol de madera con leche y cereales */
    pon('wooden_bowl_01', 62, -4, .3, 17, 'x', 9);
    { const leche = new T.Mesh(new T.CircleGeometry(7.2, 40), std({ color: K(0xfbf8f1), roughness: .12, envMapIntensity: .8 })); leche.rotation.x = -Math.PI / 2; leche.position.set(62, 4.4, -4); W.add(leche);
      for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 6.3; o3.position.set(62 + Math.cos(a) * r, 4.5, -4 + Math.sin(a) * r); o3.rotation.set(Math.PI / 2 + (rnd() - .5) * .5, rnd() * TAU, (rnd() - .5) * .4); o3.scale.setScalar(1); o3.updateMatrix(); AROS.setMatrixAt(ka++, o3.matrix); } }
    ka = suelta(AROS, ka, 30, 56, 14, 22, .55, true); ka = suelta(AROS, ka, 18, 10, 30, 14, .55, true);
    kc = suelta(CUBOS, kc, 22, 2, -18, 16, .8, false);
    AROS.count = ka; CUBOS.count = kc;

    /* --- el vaso de leche volcado y el charco que cruza la vía --- */
    { const sL = R.sBorde - 80, c = R.en(sL, 0, 0), ry = R.rumbo(sL);
      const vaso = R.en(sL - 4, -22, 0); const gV = new T.CylinderGeometry(3.8, 3.2, 11, 32, 1, true); const mV = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .04, metalness: .1, envMap: X.env, envMapIntensity: 1, side: T.DoubleSide, transparent: true, opacity: .55 });
      const v = new T.Mesh(gV, mV); v.rotation.set(0, 0, Math.PI / 2); v.position.set(vaso.x, 3.6, vaso.z); v.rotation.y = ry + .6; W.add(v);
      const fo = new T.Mesh(new T.CircleGeometry(3.2, 32), mV); fo.position.copy(v.position); fo.rotation.copy(v.rotation); fo.rotateX(Math.PI / 2); fo.translateY(-5.5); W.add(fo);
      /* charco: forma irregular, brillante, que llega desde el vaso y cruza los tres carriles */
      const sh = new T.Shape(), n = 48, cx = mz(vaso.x, c.x, .55), cz = mz(vaso.z, c.z, .55), dx = c.x - vaso.x, dz = c.z - vaso.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
      for (let i = 0; i <= n; i++) { const a = i / n * TAU, rl = (L * .78) * (1 + .18 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 7)), rw = 15 * (1 + .25 * Math.sin(a * 4 + 2) + .12 * Math.sin(a * 9)); const lx = Math.cos(a) * rl, lz = Math.sin(a) * rw, x = cx + ux * lx - uz * lz, z = cz + uz * lx + ux * lz; if (i === 0) sh.moveTo(x, -z); else sh.lineTo(x, -z); }
      const gC = new T.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: true, bevelThickness: .08, bevelSize: .9, bevelSegments: 5, curveSegments: 4 }); gC.rotateX(-Math.PI / 2);   /* lámina con menisco: el borde redondeado coge la luz */
      const ond = normales(T, 256, (u, v) => .5 + .25 * Math.sin((u + v * .3) * TAU * 3) * Math.sin(v * TAU * 2) + .25 * vn(u * 8, v * 8, 11), 1.2, tira); ond.wrapS = ond.wrapT = T.RepeatWrapping; ond.repeat.set(1 / 24, 1 / 24);
      const ch = new T.Mesh(gC, new T.MeshPhysicalMaterial({ map: (() => { const t = lienzo(T, 512, 512, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const cx = rnd() * w, cy = rnd() * h, r = 20 + rnd() * 90, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${rnd() < .5 ? '214,206,190' : '236,240,246'},.55)`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); } }, tira); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 30, 1 / 30); return t; })(), color: K(0xd9d3c7), roughness: .08, metalness: .45, clearcoat: 1, clearcoatRoughness: .02, ior: 1.35, normalMap: ond, normalScale: new T.Vector2(1.4, 1.4), envMap: X.env, envMapIntensity: 1.5 })); ch.position.y = -.05; Z.ond = ond;   /* lámina fina: las traviesas asoman por encima */ ch.receiveShadow = true; W.add(ch);
      Z.charco = { s0: sL - 24, s1: sL + 24 }; }

    /* --- cubiertos: cuchara y cuchillo de mantequilla, cromados, sobre una servilleta --- */
    { const cuch = new T.Group();   /* cuchara de verdad (×100: 18 m): cazo cóncavo y mango estrecho que se ensancha */
      const plata = std({ color: K(0xc9ced6), roughness: .16, metalness: 1, envMapIntensity: 1.3, side: T.DoubleSide }); const caz = new T.Mesh(new T.SphereGeometry(3.6, 32, 16, 0, TAU, Math.PI / 2, Math.PI / 2), plata); caz.scale.set(1.45, .32, 1); caz.position.set(2.4, 1.2, 0); cuch.add(caz);
      const sh = new T.Shape(); sh.moveTo(-1.2, -.7); sh.bezierCurveTo(-6, -.45, -10, -1.3, -13.2, -1.15); sh.quadraticCurveTo(-14.6, 0, -13.2, 1.15); sh.bezierCurveTo(-10, 1.3, -6, .45, -1.2, .7); sh.lineTo(-1.2, -.7);
      const gm = new T.ExtrudeGeometry(sh, { depth: .35, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 2, curveSegments: 12 }); gm.rotateX(Math.PI / 2); const pa = gm.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setY(i, pa.getY(i) + 1.2 + Math.max(0, -x - 2) * .07); } gm.computeVertexNormals();
      const mg = new T.Mesh(gm, plata); cuch.add(mg); cuch.traverse(o => { if (o.isMesh) o.castShadow = true; }); cuch.position.set(-38, .4, 67); cuch.rotation.y = -.25; W.add(cuch); sombraEn(-44, 66, 14, 5, -.25);
      const ser = lienzo(T, 256, 256, (x, w, h) => { x.fillStyle = '#fbe9a2'; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 2) { x.fillStyle = `rgba(190,150,60,${.05 + (j % 4) * .02})`; x.fillRect(0, j, w, 1); } x.strokeStyle = 'rgba(220,120,40,.7)'; x.lineWidth = 5; x.setLineDash([9, 6]); x.strokeRect(14, 14, w - 28, h - 28); x.setLineDash([]); const gd = x.createLinearGradient(0, 0, w, h); gd.addColorStop(.48, 'rgba(255,255,255,.0)'); gd.addColorStop(.5, 'rgba(120,90,30,.25)'); gd.addColorStop(.52, 'rgba(255,255,255,.25)'); gd.addColorStop(.56, 'rgba(255,255,255,0)'); x.fillStyle = gd; x.fillRect(0, 0, w, h); }, tira);
      const sv = new T.Mesh(new T.BoxGeometry(26, .4, 18), std({ map: ser, roughness: .95 })); sv.position.set(-44, .2, 68); sv.rotation.y = .12; W.add(sv); }

    /* --- lo pequeño que da escala: migas, granos de azúcar y trocitos de cereal junto a la vía (una sola malla en instancias) --- */
    const OCUP = [[TOST.x, TOST.z, 22], [-36, 4, 16], [62, -4, 12], [CAJA.x, CAJA.z, 22], [-6, 22, 10], [28, 18, 10], [46, 26, 14], [-78, -6, 15], [20, 46, 10], [92, 30, 8], [-95, 56, 13], [-44, 68, 15], [2, -18, 8]];
    { const gM = new T.IcosahedronGeometry(.5, 0), NM = 520; { const pp = gM.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), k = .55 + .9 * vn(x * 7 + 3, y * 7 + z * 5, 7); pp.setXYZ(i, x * k, y * k, z * k); } gM.computeVertexNormals(); }   /* trocitos angulosos y facetados, como migas y cristales de azúcar */ const I = new T.InstancedMesh(gM, std({ roughness: .85, envMapIntensity: .3 }), NM), col = new T.Color(); let n = 0;
      for (let k = 0; k < 4000 && n < NM; k++) { const sV = rnd() * (R.sBorde - 8), lat = (rnd() < .5 ? -1 : 1) * (6.2 + Math.pow(rnd(), 1.6) * 13), q = R.en(sV, lat, 0); if (q.y > 1.5 || q.y < -1.5) continue;
        if (q.x < MESA.x0 + 3 || q.x > MESA.x1 - 3 || q.z < MESA.z0 + 3 || q.z > MESA.z1 - 3 || R.cerca(q.x, q.z) < 6 || OCUP.some(o => Math.hypot(q.x - o[0], q.z - o[1]) < o[2])) continue;
        const tipo = rnd(), e = tipo < .55 ? .3 + rnd() * .7 : tipo < .85 ? .22 + rnd() * .25 : .5 + rnd() * .5;
        o3.position.set(q.x, e * .3, q.z); o3.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3); o3.scale.set(e * (1 + rnd() * .6), e * (tipo < .55 ? .55 : 1), e); o3.updateMatrix(); I.setMatrixAt(n, o3.matrix);
        col.setHSL(tipo < .55 ? .07 + rnd() * .03 : tipo < .85 ? .1 : .08, tipo < .55 ? .55 + rnd() * .2 : tipo < .85 ? .1 : .75, tipo < .55 ? .3 + rnd() * .2 : tipo < .85 ? .93 : .5); I.setColorAt(n, col); n++; }
      I.count = n; I.castShadow = true; I.receiveShadow = true; W.add(I); }
    /* (sin manchas en el mantel: de lejos parecían sombras sueltas) */
    /* --- vapor que sube de la tetera y de las tazas (puntos con transparencia por vértice) --- */
    const VAP = { N: 150, src: [[-36, 21, 4, 2.2], [-6, 7.5, 22, 1.2], [28, 7.5, 18, 1.2]] }; { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(VAP.N * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(VAP.N * 4), 4));
      VAP.m = new T.Points(g, new T.PointsMaterial({ size: 5, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, map: lienzo(T, 64, 64, (x, w, h) => { const gg = x.createRadialGradient(32, 32, 0, 32, 32, 32); gg.addColorStop(0, 'rgba(255,255,255,.9)'); gg.addColorStop(.5, 'rgba(255,255,255,.35)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); }, tira) }));
      VAP.m.frustumCulled = false; VAP.fase = Array.from({ length: VAP.N }, () => rnd()); W.add(VAP.m); }
    /* --- una mosca (a esta escala, del tamaño de un perro) que te ronda dos veces durante el viaje --- */
    const mosca = new T.Group(); { const cuerpo = std({ color: K(0x23262c), roughness: .35, metalness: .4, envMapIntensity: .9 }), ojo = std({ color: K(0x7a1410), roughness: .2, envMapIntensity: 1 }), pelo = std({ color: K(0x15161a), roughness: .8 });
      const pz = (g, m, x, y, z, sx, sy, sz) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.scale.set(sx, sy, sz); mosca.add(e); return e; }, esf = new T.SphereGeometry(1, 18, 12);
      pz(esf, cuerpo, 0, 0, 0, .17, .15, .2); pz(esf, cuerpo, 0, -.02, .3, .15, .12, .24); pz(esf, cuerpo, 0, .02, -.24, .13, .12, .11); pz(esf, ojo, .09, .05, -.29, .08, .1, .07); pz(esf, ojo, -.09, .05, -.29, .08, .1, .07);
      for (let i = 0; i < 6; i++) { const sg = i % 2 ? 1 : -1, z = -.1 + Math.floor(i / 2) * .12, g = new T.CylinderGeometry(.012, .008, .34, 5); g.translate(0, -.17, 0); const pa = new T.Mesh(g, pelo); pa.position.set(sg * .1, -.08, z); pa.rotation.set((Math.floor(i / 2) - 1) * .5, 0, sg * .7); mosca.add(pa); }
      X.util.funde(T, mosca); const ala = lienzo(T, 128, 64, (x, w, h) => { x.fillStyle = 'rgba(210,225,235,.35)'; x.beginPath(); x.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 4, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,50,40,.7)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(4, h / 2); x.quadraticCurveTo(w * .5, h * (.15 + i * .18), w - 6, h * (.25 + i * .12)); x.stroke(); } }, tira);
      const mAla = new T.MeshBasicMaterial({ map: ala, transparent: true, depthWrite: false, side: T.DoubleSide }); mosca.userData.alas = [-1, 1].map(sg => { const g = new T.PlaneGeometry(.5, .2); g.translate(.25, 0, 0); g.rotateX(-Math.PI / 2); const a = new T.Mesh(g, mAla); a.position.set(sg * .05, .13, .02); a.scale.x = sg; mosca.add(a); return a; });
      mosca.visible = false; mosca.scale.setScalar(1.3); W.add(mosca); }
    const MOSCA = [[4, 12.2], [R.tDe(R.sBorde) - 5, R.tDe(R.sBorde) + .3]],   /* la segunda ronda en la recta del borde (no en la caída) */ mo = { p: V3(0, 0, 0), q: V3(0, 0, 0) };
    Z.zumbido = { v: 0, p: V3(0, 0, 0) };
    /* --- sombras de contacto (un solo dibujo) --- */
    { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const I = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: sombra, transparent: true, depthWrite: false, color: 0x2a1a10, polygonOffset: true, polygonOffsetFactor: -4 }), SOMB.length); I.frustumCulled = false; I.renderOrder = 1;
      SOMB.forEach((q, i) => { o3.position.set(q[0] + solV.x * -.6, q[5], q[1] + solV.z * -.6); o3.rotation.set(0, q[4], 0); o3.scale.set(q[2] * 2, 1, q[3] * 2); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); }); W.add(I); }

    /* --- el portal del final: un aro que gira con remolino, más allá del borde, en lo alto del salto --- */
    const portal = new T.Group(); { const p = R.en(R.sPortal, 0, CFG.ojo); portal.position.copy(p); { const q2 = R.en(R.sPortal + 1, 0, CFG.ojo); portal.lookAt(q2); }   /* de cara a la trayectoria de caída */ W.add(portal);
      const aro = new T.Mesh(new T.TorusGeometry(7, .9, 16, 64), std({ color: K(0xff3ab0), emissive: K(0xff3ab0), emissiveIntensity: 1.4, roughness: .3 })); portal.add(aro);
      /* dentro del aro, un embudo de remolino que se aleja (se ve el fondo: tiene volumen) y un halo que brilla alrededor */
      const rem = new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, side: T.DoubleSide,
        vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: 'varying vec2 vU; uniform float uT; void main(){ float a = vU.x * 6.2832, d = vU.y; float e = sin(a * 5. + d * 16. - uT * 6.) * .5 + .5; vec3 c = mix(vec3(1.,.22,.68), vec3(.2,.82,1.), e); c *= .75 + .25 * sin(d * 40. - uT * 9.); c = mix(c, vec3(1.,.97,1.), smoothstep(.55, 1., d)); gl_FragColor = vec4(c, 1.); }' });
      const gT = new T.CylinderGeometry(.5, 6.7, 16, 64, 12, true); gT.rotateX(Math.PI / 2); gT.translate(0, 0, 8); const disco = new T.Mesh(gT, rem); portal.add(disco);
      const halo = new T.Mesh(new T.PlaneGeometry(36, 36), new T.MeshBasicMaterial({ map: lienzo(T, 128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, w * .17, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,120,210,.95)'); g.addColorStop(.35, 'rgba(255,90,190,.35)'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      halo.position.z = .6; portal.add(halo); portal.scale.setScalar(1.2); portal.userData.rem = rem; portal.userData.aro = aro; }

    /* --- polvo en suspensión a contraluz --- */
    const NP = 220, polvo = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ color: K(0xfff2d0), size: .16, transparent: true, opacity: .75, depthWrite: false, sizeAttenuation: true, map: lienzo(T, 32, 32, (x, w, h) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira) }));
    { const p = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { p[i * 3] = (rnd() - .5) * 60; p[i * 3 + 1] = rnd() * 22; p[i * 3 + 2] = (rnd() - .5) * 60; } polvo.geometry.setAttribute('position', new T.BufferAttribute(p, 3)); polvo.frustumCulled = false; W.add(polvo); }

    /* ---------- animación ---------- */
    const v1 = V3(0, 0, 0), v2 = V3(0, 0, 0);
    Z.carrilEn = s => { /* el carril que el piloto automático llevaría en s (para las fotos sin reloj) */ let c = 0; const libres = [-1, 0, 1]; const ob = Z.obstaculos.filter(q => q.s > s - 2 && q.s < s + 26); if (!ob.length) return 0; const ocup = new Set(ob.filter(q => q.s - s < 20).map(q => q.carril)); const l = libres.filter(x => !ocup.has(x)); return l.length ? l.sort((a, b) => Math.abs(a) - Math.abs(b))[0] : 0; };
    Z.reinicia = () => { migas.forEach(m => { m.t0 = -99; }); TOSTADAS.forEach(q => { q.sp = 0; q.pop = 0; q.ding = 0; }); };
    Z.avanza = (dt, tR, tt, est, o, corre, q0) => {
      if (X.sombras && q0) { sol.target.position.set(q0.x, Math.min(q0.y, 20), q0.z + (est.salto ? 3000 : 0));   /* en la caída, la sombra de la mesa no oscurece el carrito */ sol.position.copy(sol.target.position).addScaledVector(solV, 200); sol.target.updateMatrixWorld(); }
      /* tostadas: suben de la ranura, vuelan dando vueltas por encima de la vía y caen a la izquierda */
      let fuego = 0; TOSTADAS.forEach((q, i) => { const e = tt - q.t0; q.m.visible = e > -.6 && e < q.dur + 8; if (!q.m.visible) return;
        if (e < 0) { q.m.position.copy(q.sal).setY(q.sal.y - 4 + ss(-.6, 0, e) * 2.4); q.m.rotation.set(0, TOST.ry, 0); fuego = Math.max(fuego, 1); if (corre && !q.ding && i % 2 === 0) { q.ding = 1; if (Z.son) Z.son('ding', q.sal, .8); } return; }
        if (corre && !q.pop) { q.pop = 1; if (Z.son) Z.son('pop', q.sal); }
        const u = Math.min(1, e / q.dur); if (u < 1) { q.m.position.lerpVectors(q.sal, q.cae, u); q.m.position.y = mz(q.sal.y, .8, u) + Math.sin(u * Math.PI) * 18; q.m.rotation.set(u * q.giro + Math.PI / 2 * u, TOST.ry + Math.PI / 2 + u * 2, u * 1.4); }
        else { const b = e - q.dur; q.m.position.copy(q.cae); q.m.position.y = .75 + Math.abs(Math.sin(b * 7)) * 2.2 * Math.exp(-b * 4); q.m.rotation.set(Math.PI / 2, TOST.ry + 2.6, 0);
          if (!q.sp && corre) { q.sp = 1; for (let k = 0, n = 0; k < migas.length && n < 34; k++) if (tt - migas[k].t0 > 2.5) { const m = migas[k]; m.t0 = tt; m.p.copy(q.cae).setY(.6); const ab = (rnd() - .5) * 2.2, va = 2 + rnd() * 6; m.v.set(q.fuera.x * va * Math.cos(ab) - q.fuera.z * va * Math.sin(ab), 5 + rnd() * 7, q.fuera.z * va * Math.cos(ab) + q.fuera.x * va * Math.sin(ab));   /* las migas saltan hacia fuera, nunca hacia la vía */ n++; } if (Z.son) Z.son('tostada', q.cae); } } });
      tostadora.userData.fuego.intensity = 1.5 + fuego * 4 + Math.sin(tR * 9) * .3; tostadora.userData.pal.position.y = 13 - fuego * 3;
      /* migas */
      migas.forEach((m, i) => { const e = tt - m.t0; if (e < 0 || e > 2.5) { o3.scale.setScalar(0); } else { o3.position.set(m.p.x + m.v.x * e, Math.max(.2, m.p.y + m.v.y * e - 9.8 * e * e), m.p.z + m.v.z * e); o3.rotation.set(e * 6 + i, e * 4, 0); o3.scale.setScalar(m.r); } o3.updateMatrix(); MIG.setMatrixAt(i, o3.matrix); }); MIG.instanceMatrix.needsUpdate = true;
      if (Z.ond) { Z.ond.offset.x = tR * .004; Z.ond.offset.y = Math.sin(tR * .3) * .006; }   /* la leche se mueve despacio */
      portal.userData.rem.uniforms.uT.value = tR; portal.userData.aro.rotation.z = tR * .8;
      /* vapor: cada bocanada nace en su taza, sube haciendo eses y se deshace */
      { const P = VAP.m.geometry.attributes.position, Cc = VAP.m.geometry.attributes.color; for (let i = 0; i < VAP.N; i++) { const sr = VAP.src[i % 3], vida = 4.5, e = ((tR / vida + VAP.fase[i]) % 1), h = e * (14 + (i % 5) * 2), ang = VAP.fase[i] * 40 + tR * .7;
          P.setXYZ(i, sr[0] + Math.sin(ang + h * .35) * sr[3] * (.4 + e * 1.6), sr[1] + h, sr[2] + Math.cos(ang * .8 + h * .3) * sr[3] * (.4 + e * 1.6)); Cc.setXYZW(i, .86, .9, .97, Math.sin(e * Math.PI) * .5 * Math.min(1, (1 - e) * 3)); } P.needsUpdate = Cc.needsUpdate = true; }
      /* la mosca: te ronda volando por delante y a los lados, con las alas a toda velocidad */
      { const v = MOSCA.find(w => tt > w[0] && tt < w[1]); mosca.visible = !!v; Z.zumbido.v = 0; if (v) { const k = tt - v[0], d = v[1] - v[0], ent = ss(0, 1.5, k) * (1 - ss(d - 1.5, d, k)), lado = Math.sin(k * .9);
          const la = Math.sin(k * .6); mo.q.copy(o.p).addScaledVector(o.f, 6 + (1 - Math.abs(la)) * 5 + Math.sin(k * 1.3) * 1.5 + (1 - ent) * 14).addScaledVector(o.l, la * 3.6 + (1 - ent) * 6).addScaledVector(o.u, .7 + (1 - Math.abs(la)) * 2.6 + Math.sin(k * 2.3) * .3 + (1 - ent) * 4);   /* a distancia y de lado: cruza por arriba */
          mosca.position.lerp(mo.q, k < .05 ? 1 : Math.min(1, dt * 6 || 1)); mo.p.copy(mo.q).addScaledVector(o.f, -4); mosca.lookAt(mo.p); mosca.rotateZ(Math.cos(k * .9) * .35);
          const al = Math.sin(tR * 140) * .7; mosca.userData.alas[0].rotation.z = al; mosca.userData.alas[1].rotation.z = -al; Z.zumbido.v = ent * ss(14, 2, mosca.position.distanceTo(o.p)); Z.zumbido.p.copy(mosca.position); } }
      /* el polvo te sigue */
      polvo.position.set(o.p.x, Math.max(0, o.p.y - 8), o.p.z); };
    Z.fundidas = X.util.funde(T, W, [portal, tostadora.userData.pal, polvo, mosca, VAP.m].concat(TOSTADAS.map(q => q.m)));   /* lo fijo de la cocina, en pocas mallas */
    /* la vuelta a la estación: el mismo mundo del desayuno; un portal junto al borde de la mesa te devuelve a tu tamaño de hormiga y el carrito rueda despacio hasta el andén */
    Z.vuelta = (X2) => { const R2 = X2.R, P2 = X2.util.portal(X2); P2.position.copy(R2.en(0, 0, CFG.ojo)).addScaledVector(R2.F[0], -6); P2.lookAt(P2.position.clone().add(R2.F[0])); W.add(P2);
      return { obstaculos: [], escala: 100, reinicia: Z.reinicia, quita() {},   /* el portal sale con W al desmontar (y así se liberan sus recursos) */
        avanza: (dt, tR, tt, est, o, corre, q0) => { P2.userData.avanza(tR); Z.avanza(dt, tR, 999, est, o, corre, q0); } }; };
    Z.quita = () => { fin = true; try { sol.shadow.dispose(); } catch (e) {} };
    return Z; };
})();
