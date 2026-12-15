/* OnRide · SHRINK RALLY (antes MICROCOASTER) · el camión nº 7 por un camino de juguete (v52.2, BETA)
   Sustituye al carrito y a los raíles de MICROCOASTER: el motor de tramos (onride-microcoaster.js) pasa a «modo rally» cuando existe ORMUNDOS.microcoaster.rally.
   Aquí van: el camino de piezas de plástico (camino) y las zonas del viaje (MC.zonas.<id>). La escala la pone cada zona: el camión y la cámara miden siempre lo mismo y cambia el mundo.
   Fase 1 (esta): zona «pista» de pruebas (suelo de la habitación, bloques de juguete, joroba, curva y rampa de salto) para ver el camión, el camino y la suspensión. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.microcoaster) return;
  const MC = ORMUNDOS.microcoaster, TAU = Math.PI * 2, OJO = 2.1;

  /* ---------- el camino: cinta de plástico naranja con bordillos a rayas, línea de puntos y juntas cada 6 m (una sola malla con color por vértice) ----------
     tramos: [[s0, s1], …] en metros de la ruta (lo que queda fuera es hueco: puente que falta, salto…). Superficie en alt = 0 (el camión rueda sobre ella). */
  const COL = { suelo: [1, .45, .08], suelo2: [.96, .4, .06], b1: [.86, .08, .06], b2: [.98, .92, .8], bajo: [.22, .1, .04], punto: [1, .95, .85], junta: [.55, .24, .04], clip: [.1, .5, .8] };
  function camino(X, R, tramos, o) { o = o || {}; const { T, std } = X, A = o.ancho || 2.3, H = o.alto || .3, EP = o.grueso || .4, PASO = o.paso || 1.5, G0 = new T.Group();
    const pos = [], col = [], idx = [], v3 = new T.Vector3();
    const lad = (s, la, al) => R.en(s, la, al, v3, true).toArray();
    const quad = (s0, s1, p0, p1, c) => { const b = pos.length / 3, a = lad(s0, p0[0], p0[1]), c1 = lad(s0, p1[0], p1[1]), d = lad(s1, p1[0], p1[1]), e = lad(s1, p0[0], p0[1]);
      pos.push(...a, ...c1, ...d, ...e); for (let k = 0; k < 4; k++) col.push(c[0] ** 2.2, c[1] ** 2.2, c[2] ** 2.2); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const perfil = [[-A, -EP], [-A, H], [-A + .42, H], [-A + .42, 0], [A - .42, 0], [A - .42, H], [A, H], [A, -EP], [-A, -EP]];
    tramos.forEach(([s0, s1]) => { const n = Math.max(2, Math.round((s1 - s0) / PASO));
      for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n, k = Math.floor((a - s0) / 3) % 2, pie = Math.floor((a - s0) / 6) % 2;
        for (let j = 0; j < perfil.length - 1; j++) {
          let c = COL.bajo; if (j === 1 || j === 5 || j === 2 || j === 4) c = k ? COL.b1 : COL.b2; else if (j === 3) c = pie ? COL.suelo : COL.suelo2;
          quad(a, b, perfil[j], perfil[j + 1], c); }
        if (Math.abs((a - s0) % 6) < PASO * .55) quad(a, a + .12, [-A + .42, .014], [A - .42, .014], COL.junta); }                /* junta entre piezas cada 6 m */
      [s0, s1].forEach((s, e) => { const d = e ? .001 : -.001; quad(s, s + d, [-A, -EP], [-A, H], COL.clip); quad(s, s + d, [A, -EP], [A, H], COL.clip); }); });   /* clips azules en los extremos */
    G0.add(flechas(T, R, tramos));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const me = new T.Mesh(g, std({ vertexColors: true, roughness: .34, envMapIntensity: .8, side: T.DoubleSide })); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; G0.add(me); G0.userData.malla = me; return G0; }

  /* ---------- señalización holograma: flechas gruesas semitransparentes que marcan el sentido, solo en un lateral cada vez (alternan cada 30 m) ---------- */
  function flechas(T, R, tramos) { const pos = [], col = [], idx = [], v = new T.Vector3(), PF = [[0, 1.7], [1, .25], [1, -.55], [0, .85], [-1, -.55], [-1, .25]], TRI = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]], br = [1, .55, .3, .8, .3, .55];
    let k = 0; tramos.forEach(([s0, s1]) => { for (let g = s0 + 14; g + 36 < s1 - 6; g += 70, k++) { const lado = k % 2 ? 1 : -1;
      for (let c = 0; c < 6; c++) { const sc = g + c * 6, b = pos.length / 3, fa = c < 1 ? .55 : c > 4 ? .55 : 1;
        PF.forEach((q, i) => { R.en(sc + q[1] * 1.5, lado * 1.05 + q[0] * .88, .07, v, true); pos.push(v.x, v.y, v.z); const m = br[i] * fa * .75; col.push(.1 + .2 * m, .75 + .25 * m, 1); });
        TRI.forEach(t => idx.push(b + t[0], b + t[1], b + t[2])); } } });
    const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gm.setAttribute('color', new T.Float32BufferAttribute(col, 3)); gm.setIndex(idx);
    const me = new T.Mesh(gm, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, depthWrite: false, side: T.DoubleSide })); me.frustumCulled = false; me.renderOrder = 2; return me; }

  /* s de un punto de la ruta (por su índice en def.ruta) */
  const sDeIdx = (R, k) => { const q = R.def.ruta[k]; let m = 1e18, b = 0; for (let i = 0; i < R.N; i++) { const d = (R.P[i].x - q[0]) ** 2 + (R.P[i].y - OJO - q[1]) ** 2 + (R.P[i].z - q[2]) ** 2; if (d < m) { m = d; b = i; } } return b * R.ds; };

  /* ====================================================== FASE 1 · PISTA DE PRUEBAS ======================================================
     Una habitación de juegos a escala del camión (1 m = 1 m): suelo de tablas, bloques de construcción y el camino de plástico con una joroba, una curva
     y una rampa de salto sobre un hueco. Sirve para ver el camión, la suspensión y el camino antes de montar cocina, salón y jardín. */
  const PISTA = [[0, 0, 0], [26, 0, 0], [54, 0, -8], [82, 0, -26], [108, 0, -34], [124, 1.1, -34], [140, 0, -34], [164, 0, -42], [186, 0, -64], [190, 0, -92], [172, 0, -116], [144, 0, -126], [112, 0, -126],
    [86, 0, -126], [68, 2.6, -126], [56, 6.0, -126], [44, 8.4, -126], [30, 9.6, -126], [16, 9.0, -126], [4, 6.6, -126], [-8, 3.0, -126], [-18, .6, -126], [-34, 0, -126], [-60, 0, -126], [-86, 0, -126]];
  const IDX_ROTO = [15, 19];                      /* hueco sin camino: de la punta de la rampa a la aterrizada */
  MC.rutas.pista = { zona: 'pista', ruta: PISTA, salto: [], pos: [0, 0, 0], op: { energia: true, v0: 9, vmin: 8, vmax: 15, roz: .012, espera: 1.2, final: true, cola: 3 } };

  MC.zonas.pista = function (X) {
    const { T, K, W, R, std, tira, lienzo, semilla, S, ss } = X;
    const rnd = semilla(77), Z = { obstaculos: [], escala: 1 };
    const FONDO = 0xcfe0ee; S.background = K(FONDO); S.fog = new T.Fog(K(FONDO), 120, 520);
    W.add(new T.HemisphereLight(K(0xeaf2ff), K(0x7a6850), X.env ? .3 : .8));
    const sol = new T.DirectionalLight(K(0xfff0d8), 1.25); sol.position.set(-60, 90, 40); W.add(sol, sol.target);
    if (X.sombras) { sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const c = sol.shadow.camera; c.left = c.bottom = -60; c.right = c.top = 60; c.near = 1; c.far = 300; sol.shadow.bias = -.0006; sol.shadow.normalBias = .05; sol.shadow.radius = 3; }
    /* suelo de tablas de parqué */
    const tex = lienzo(T, 1024, 1024, (x, w, h) => { x.fillStyle = '#8a5a30'; x.fillRect(0, 0, w, h);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) { const o = (j % 2) * .5; x.fillStyle = `hsl(${26 + rnd() * 8},${40 + rnd() * 10}%,${30 + rnd() * 10}%)`; x.fillRect((i + o) * w / 2 + 3, j * h / 8 + 3, w / 2 - 6, h / 8 - 6);
        for (let k = 0; k < 24; k++) { x.fillStyle = `rgba(70,35,10,${.05 + rnd() * .08})`; x.fillRect((i + o) * w / 2 + rnd() * w / 2, j * h / 8 + rnd() * h / 8, 30 + rnd() * 90, 1.5); } } }, tira, true);
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(480, 480); tex.anisotropy = 8;
    const suelo = new T.Mesh(new T.PlaneGeometry(1600, 1600), std({ map: tex, roughness: .55, envMapIntensity: .4 })); suelo.rotation.x = -Math.PI / 2; suelo.position.set(40, -.02, -60); suelo.receiveShadow = true; W.add(suelo);
    /* el camino */
    const sRoto = [sDeIdx(R, IDX_ROTO[0]), sDeIdx(R, IDX_ROTO[1])];
    W.add(camino(X, R, [[0, sRoto[0]], [sRoto[1], R.N * R.ds]], { ancho: 2.3 }));
    Z.aire = s => ss(sRoto[0] - 1.5, sRoto[0] + 1, s) * (1 - ss(sRoto[1] - 1.2, sRoto[1] + 1.2, s));
    /* pilares de bloques bajo lo que está en alto y bloques sueltos por la habitación, lejos del camino */
    const bl = [[.85, .15, .1], [.15, .55, .85], [.95, .75, .1], [.15, .7, .35], [.9, .35, .6]], gb = new T.BoxGeometry(1, 1, 1), mats = bl.map(c => std({ color: K(new T.Color(c[0], c[1], c[2]).getHex()), roughness: .5, envMapIntensity: .5 }));
    const pon = (w, h, d, x, y, z, ry, m) => { const o = new T.Mesh(gb, mats[m % mats.length]); o.scale.set(w, h, d); o.position.set(x, y + h / 2, z); o.rotation.y = ry || 0; o.castShadow = o.receiveShadow = true; W.add(o); return o; };
    [[20, sRoto[0] - 4], [sRoto[1] + 2, sRoto[1] + 22]].forEach(([a, b]) => { for (let s = a; s < b; s += 4) { const q = R.en(s, 0, 0); if (q.y > .8) { const f = R.F[Math.floor(s / R.ds)]; pon(2.2, q.y - .45, 3.2, q.x, 0, q.z, Math.atan2(-f.z, f.x) + 1.57, Math.floor(s / 4)); } } });
    for (let i = 0; i < 90; i++) { const x = -120 + rnd() * 380, z = -260 + rnd() * 330; if (R.cerca(x, z) < 9) continue; const h = 1 + rnd() * 5, w = 2 + rnd() * 5; pon(w, h, w * (.8 + rnd() * .5), x, 0, z, rnd() * TAU, i); }
    Z.avanza = (dt, tR, tl, est, o, corre, q0) => { if (X.sombras && sol.castShadow) { sol.position.set(q0.x - 60, 90, q0.z + 40); sol.target.position.set(q0.x, 0, q0.z); sol.target.updateMatrixWorld(); } };
    Z.quita = () => {};
    return Z; };

  /* ---------- la lista del viaje: mientras no estén todas las zonas, solo la pista ---------- */
  /* fase 1: el modo rally solo se activa con ?rally=1 (la v52.1 de MICROCOASTER sigue como estaba hasta que estén cocina, salón y jardín) */
  /* ---------- props modelados en Blender: packs/onride/shrinkrally/<id>/props.glb + color/normal/orm.ktx2 (un atlas, una malla por pieza con su pivote en la base).
     Devuelve { pz: {nombre: malla}, cri: material translúcido, mat, quita() }. Las piezas se clonan (el GLB trae una sola de cada). ---------- */
  MC.rallyProps = function (X, id) {
    const T = X.T, raiz = X.raiz, B = raiz + 'packs/onride/shrinkrally/' + id + '/', geos = [], texs = [], mts = [];
    const lib = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = raiz + src; sc.onload = ok; sc.onerror = () => ko(new Error(src)); document.head.appendChild(sc); });
    return (async () => {
      await lib('lib/gltf.js', () => T.GLTFLoader); await lib('lib/ktx2.js', () => T.KTX2Loader);
      const rP = X.ren ? null : new T.WebGLRenderer(), KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(X.ren || rP);
      const ktx = (n, srgb, opc) => new Promise((ok, ko) => KL.load(B + n + '.ktx2', tx => { tx.encoding = srgb ? T.sRGBEncoding : T.LinearEncoding; tx.anisotropy = 8; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.needsUpdate = true; texs.push(tx); ok(tx); }, undefined, e => opc ? ok(null) : ko(e)));
      let gl, tC, tN, tO, tE;
      try { [gl, tC, tN, tO, tE] = await Promise.all([new Promise((ok, ko) => new T.GLTFLoader().load(B + 'props.glb', ok, undefined, ko)), ktx('color', true), ktx('normal', false), ktx('orm', false), ktx('emis', true, true)]); }
      finally { KL.dispose(); if (rP) { rP.dispose(); if (rP.forceContextLoss) rP.forceContextLoss(); } }
      const mat = new T.MeshStandardMaterial({ map: tC, normalMap: tN, roughnessMap: tO, metalnessMap: tO, aoMap: tO, aoMapIntensity: .6, roughness: 1, metalness: 1 }); mts.push(mat);
      if (tE) { mat.emissiveMap = tE; mat.emissive = new T.Color(0xffffff); mat.emissiveIntensity = 1.4; }
      const cri = new T.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: .45, roughness: .1, metalness: 0, side: T.DoubleSide, depthWrite: false }); mts.push(cri);
      if (X.env) mat.envMap = cri.envMap = X.env; mat.envMapIntensity = .55;
      const pz = {}; gl.scene.updateMatrixWorld(true);
      gl.scene.children.slice().forEach(o => { if (!o.isMesh) return; geos.push(o.geometry); if (o.geometry.attributes.uv) o.geometry.setAttribute('uv2', o.geometry.attributes.uv);
        const esC = /^cristal/.test(o.name); o.material = esC ? cri : mat; if (esC) o.renderOrder = 2; o.castShadow = !esC; o.receiveShadow = true; pz[o.name] = o; });
      /* clon(nombre) → malla nueva con la misma geometría y material */
      const clon = n => { const o = pz[n]; if (!o) return null; const c = new T.Mesh(o.geometry, o.material); c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.castShadow = o.castShadow; c.receiveShadow = true; return c; };
      return { pz, clon, mat, cri, quita() { geos.forEach(g => g.dispose()); texs.forEach(t => t.dispose()); mts.forEach(m => m.dispose()); } };
    })();
  };
  MC.rallyDefs = { defs: [MC.rutas.pista], vehiculo: 'shrinkrally', camino, ojo: OJO };
  MC.rally = MC.rallyDefs;   /* el viaje nuevo es el único */
})();
