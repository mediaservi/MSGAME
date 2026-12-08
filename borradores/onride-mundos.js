/* MSGAME · OnRide · VIAJES 3D PROPIOS para las gafas (v39.8) · mediaservi.com · GPL-3.0
   Atracciones originales hechas en tiempo real con three.js: dos montañas rusas (NEÓN y CAÑÓN) y un vuelo (BAHÍA).
   Vas sentado en el vagón (o en el ala delta) con Mevi delante; la música es la de TRONIK FM, que sigue sonando, y el decorado se mueve con ella.
   ORMUNDOS.lista                      → [{ id, titulo, sub, poster }] para el menú de las gafas
   ORMUNDOS.monta(id, escena, op)      → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
     op: { mevi: (escena) => Promise<Mevi> }   ctrl: como un <video>: paused, play(), pause(), duration, currentTime y evento 'ended'
   Cómo se mueve: el mundo entero va dentro de un grupo que se coloca con la inversa del asiento, así la cabeza de quien mira (espacio 'local' de WebXR)
   queda siempre en el asiento; el vagón y Mevi van fuera del mundo, pegados a la cabeza.
   v42.0 · BAHÍA sale del menú de momento (oculto: 1); su definición se conserva.
   v42.7 · NEÓN pasa a llamarse CYBERTRIP (id «cybertrip») y lleva su vehículo propio: moto a reacción con sidecar (d.veh → ORMUNDOS.vehiculo). */
(function () {
  'use strict';
  const TAU = Math.PI * 2, G = 9.81;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const ruido = (x, z) => Math.sin(x * .021) * Math.cos(z * .017) + .5 * Math.sin(x * .053 + 1.3) * Math.sin(z * .047 + .7) + .25 * Math.sin(x * .11 + z * .09);

  /* ---------- los tres viajes ---------- */
  const DEF = {
    cybertrip: { titulo: 'CYBERTRIP', sub: 'Moto a reacción por la ciudad de neón', veh: 'cybertrip', tipo: 'rusa', cielo: ['#05001a', '#2a0a5e', '#ff2d95'], niebla: 0x2a0a5e, nd: [60, 420], suelo: 0x0a0018, rejilla: '#ff3fa4', monte: [0x1a0538, 0xff2d95], rail: 0x38e6ff, raile: 0x38e6ff, soporte: 0x9a1fd0, vagon: 0xff2d95, sol: { c: ['#fff176', '#ff9a3c', '#ff2d95'], y: 40, rayas: 1 }, deco: 'neon',
      pts: [[0, 1, 0], [0, 1, -18], [0, 3, -32], [0, 16, -52], [0, 30, -72], [0, 33, -82], [2, 30, -92], [8, 6, -118], [18, 2, -134], [36, 14, -146], [58, 5, -146], [76, 2, -128], [84, 12, -104], [80, 4, -78], [64, 2, -62], [52, 9, -44], [62, 16, -22], [80, 10, -10], [86, 4, 12], [72, 2, 32], [48, 8, 40], [26, 3, 34], [10, 1, 18]] },
    canon: { titulo: 'CAÑÓN', sub: 'EL DESIERTO AL SOL', tipo: 'rusa', cielo: ['#3d8bd9', '#9fd0f0', '#ffe2b0'], niebla: 0xf0c89a, nd: [80, 520], suelo: 0xc98a4b, monte: [0xb5562e, 0xe08a4a], rail: 0xd02018, raile: 0x000000, soporte: 0x6b4a2e, vagon: 0x1f6fd0, sol: { c: ['#ffffff', '#fff4c0', '#ffe08a'], y: 70 }, deco: 'cactus',
      pts: [[0, 1, 0], [0, 1, -20], [0, 4, -36], [0, 20, -58], [0, 36, -80], [0, 38, -90], [-4, 34, -100], [-14, 4, -126], [-30, 2, -146], [-56, 20, -150], [-82, 6, -136], [-96, 3, -108], [-90, 18, -80], [-110, 8, -56], [-120, 3, -30], [-104, 12, -8], [-84, 4, 8], [-70, 14, 26], [-46, 3, 38], [-26, 6, 30], [-12, 1, 16]] },
    bahia: { oculto: 1, titulo: 'BAHÍA', sub: 'Vuelo en ala delta sobre las islas', tipo: 'vuelo', cielo: ['#1c4f9c', '#7fb8ef', '#ffd2a0'], niebla: 0xbcd8f0, nd: [120, 900], suelo: 0x1d6fa5, mar: 1, monte: [0x3f7a3a, 0x8fbf5a], vagon: 0xffa63a, sol: { c: ['#ffffff', '#fff0c8', '#ffcf80'], y: 50 }, deco: 'islas',
      pts: [[0, 60, 0], [0, 58, -80], [30, 50, -170], [100, 44, -230], [190, 36, -240], [260, 30, -190], [280, 40, -100], [240, 56, -20], [170, 48, 40], [100, 30, 60], [30, 26, 90], [-50, 34, 80], [-110, 46, 20], [-120, 60, -60], [-80, 64, -120], [-30, 62, -80], [-10, 60, 40]] }
  };

  /* póster de cada viaje para el menú: un lienzo con su cielo, su sol y su nombre */
  function poster(id) { const d = DEF[id], cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, d.cielo[0]); g.addColorStop(.7, d.cielo[1]); g.addColorStop(1, d.cielo[2]); x.fillStyle = g; x.fillRect(0, 0, 480, 280);
    const sg = x.createLinearGradient(0, 70, 0, 190); sg.addColorStop(0, d.sol.c[0]); sg.addColorStop(1, d.sol.c[2]); x.fillStyle = sg; x.beginPath(); x.arc(240, 170, 70, Math.PI, 0); x.fill();
    x.fillStyle = '#' + d.monte[0].toString(16).padStart(6, '0'); x.beginPath(); x.moveTo(0, 200); for (let i = 0; i <= 12; i++) x.lineTo(i * 40, 200 - (i % 2 ? 50 : 15) - (i * 37 % 23)); x.lineTo(480, 280); x.lineTo(0, 280); x.fill();
    x.fillStyle = '#' + (d.mar ? 0x1d6fa5 : d.suelo).toString(16).padStart(6, '0'); x.fillRect(0, 210, 480, 70);
    if (d.tipo === 'rusa') { x.strokeStyle = '#' + d.rail.toString(16).padStart(6, '0'); x.lineWidth = 6; x.beginPath(); x.moveTo(-10, 250); x.bezierCurveTo(120, 40, 200, 40, 260, 200); x.bezierCurveTo(300, 260, 380, 120, 490, 160); x.stroke(); }
    else { x.fillStyle = '#ffa63a'; x.beginPath(); x.moveTo(170, 110); x.lineTo(310, 110); x.lineTo(240, 80); x.fill(); }
    return cv.toDataURL('image/jpeg', .85); }

  /* ---------- recorrido: curva, marcos (adelante, arriba con peralte) y velocidad ---------- */
  function recorrido(T, d) {
    const cur = new T.CatmullRomCurve3(d.pts.map(p => new T.Vector3(p[0], p[1], p[2])), true, 'centripetal'), L = cur.getLength(), N = Math.max(800, Math.round(L * 2));
    const P = [], F = [], U = [], V = [], up0 = new T.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) { const u = i / N; P.push(cur.getPointAt(u)); F.push(cur.getTangentAt(u).normalize()); }
    /* velocidad: subida con cadena hasta la cima; luego energía (con rozamiento) y un mínimo; frenos al llegar a la estación. El vuelo, suave. */
    let iTop = 0; for (let i = 0; i < N * .4; i++) if (P[i].y > P[iTop].y) iTop = i;
    const hTop = P[iTop].y;
    for (let i = 0; i < N; i++) { const s = i / N * L; let v;
      if (d.tipo === 'vuelo') v = 11 + (60 - P[i].y) * .12;
      else if (i <= iTop) v = i < N * .03 ? 3 + i / (N * .03) * 2 : 4.2;
      else { const roz = (s - iTop / N * L) * .018; v = Math.sqrt(Math.max(9, 2 * G * (hTop - P[i].y) + 16 - 2 * G * roz)); v = Math.max(5, v); }
      const fin = i / N; if (d.tipo === 'rusa' && fin > .93) v = Math.min(v, 4 + (1 - fin) / .07 * 10);
      V.push(v); }
    /* peralte: la aceleración lateral se compensa inclinando el vagón (como en las de verdad), suavizado */
    const ban = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = F[(i - 3 + N) % N], b = F[(i + 3) % N], ds = 6 / N * L; const k = b.clone().sub(a).divideScalar(ds); const side = new T.Vector3().crossVectors(F[i], up0).normalize();
      ban[i] = Math.max(-.9, Math.min(.9, Math.atan(V[i] * V[i] * k.dot(side) / G))) * (d.tipo === 'vuelo' ? .9 : .6); }
    const ban2 = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let j = -12; j <= 12; j++) s += ban[(i + j + N) % N]; ban2[i] = s / 25; }
    for (let i = 0; i < N; i++) { const f = F[i], u = up0.clone().addScaledVector(f, -up0.dot(f)).normalize(); u.applyAxisAngle(f, -ban2[i]); U.push(u); }
    /* tiempo de cada tramo para saber dónde estamos en cada instante */
    const tAc = new Float32Array(N + 1); for (let i = 0; i < N; i++) tAc[i + 1] = tAc[i] + (L / N) / V[i];
    return { cur, L, N, P, F, U, V, tAc, dur: tAc[N] }; }

  /* ---------- decorado ---------- */
  function cieloTex(T, d) { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 512; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, d.cielo[0]); g.addColorStop(.38, d.cielo[1]); g.addColorStop(.5, d.cielo[2]); g.addColorStop(.52, d.cielo[2]); g.addColorStop(1, d.cielo[1]); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
    const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; }
  function solTex(T, d) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.clip();
    const g = x.createLinearGradient(0, 8, 0, 248); g.addColorStop(0, d.sol.c[0]); g.addColorStop(.5, d.sol.c[1]); g.addColorStop(1, d.sol.c[2]); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    if (d.sol.rayas) { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 8; i++) x.fillRect(0, 134 + i * 15, 256, 2 + i * 1.6); }
    const t = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; return t; }

  function monta(id, S, op) { op = op || {}; const T = THREE, d = DEF[id]; if (!d) throw new Error('mundo ' + id);
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W); const tira = [];
    const R = recorrido(T, d);
    S.background = K(d.niebla); S.fog = new T.Fog(K(d.niebla), d.nd[0], d.nd[1]);
    const cielo = new T.Mesh(new T.SphereGeometry(900, 32, 16), new T.MeshBasicMaterial({ map: cieloTex(T, d), side: T.BackSide, fog: false, depthWrite: false })); cielo.renderOrder = -2; W.add(cielo);
    const sol = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: solTex(T, d), transparent: true, fog: false, depthWrite: false })); sol.scale.setScalar(160); sol.position.set(0, d.sol.y + 40, -820); W.add(sol);
    W.add(new T.HemisphereLight(0xffffff, K(d.suelo), d.tipo === 'vuelo' ? 1.1 : .9)); const dl = new T.DirectionalLight(0xffffff, .9); dl.position.set(-.3, 1, -.6); W.add(dl);
    /* suelo con colinas lejos del recorrido (cerca es llano para no chocar con la vía); en la bahía, mar con islas */
    /* distancia (en planta) al recorrido, en una rejilla de 8 m: cerca de la vía o del vuelo el suelo baja, para no chocar nunca */
    const CEL = 8, X0 = -900, NC = 225, DIS = new Float32Array(NC * NC).fill(999);
    for (let i = 0; i < R.N; i += 3) { const p = R.P[i], cx = Math.floor((p.x - X0) / CEL), cz = Math.floor((p.z - X0) / CEL);
      for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) { const gx = cx + a, gz = cz + b; if (gx < 0 || gz < 0 || gx >= NC || gz >= NC) continue; const dd = Math.hypot(X0 + (gx + .5) * CEL - p.x, X0 + (gz + .5) * CEL - p.z); const k = gz * NC + gx; if (dd < DIS[k]) DIS[k] = dd; } }
    const distV = (x, z) => { const gx = Math.floor((x - X0) / CEL), gz = Math.floor((z - X0) / CEL); return gx < 0 || gz < 0 || gx >= NC || gz >= NC ? 999 : DIS[gz * NC + gx]; };
    const altoSuelo = (x, z) => { const lejos = sstep(18, 70, distV(x, z));
      if (d.mar) { const n = ruido(x * 1.3, z * 1.3); return n > .55 ? Math.min(22, (n - .55) * 45) * (.25 + .75 * lejos) : -2; }
      return (ruido(x, z) * 8 + 2) * lejos + sstep(80, 500, distV(x, z)) * 70 * (.6 + .4 * ruido(z * .5, x * .5)); };
    { const g = new T.PlaneGeometry(1800, 1800, 140, 140); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c0 = K(d.suelo), c1 = K(d.monte[0]), c2 = K(d.monte[1]), cc = new T.Color();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = altoSuelo(x, z); p.setY(i, Math.max(h, d.mar ? -2 : h));
        if (d.mar && h <= -1.9) cc.copy(c0); else cc.copy(c1).lerp(c2, Math.min(1, Math.max(0, h / (d.mar ? 25 : 60)))); col.set([cc.r, cc.g, cc.b], i * 3); }
      g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
      const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); W.add(m); }
    if (d.rejilla) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = d.rejilla; x.fillRect(0, 0, 64, 3); x.fillRect(0, 0, 3, 64); const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(300, 300); t.anisotropy = 8;
      const m = new T.Mesh(new T.PlaneGeometry(1800, 1800), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .55 })); m.rotation.x = -Math.PI / 2; m.position.y = .05; W.add(m); tira.push(t); }
    /* adornos: columnas de neón que laten con la música, cactus o palmeras */
    const deco = []; const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(id.length * 7919);
    const lejos = (x, z) => { for (let i = 0; i < R.N; i += 8) { const p = R.P[i]; if ((p.x - x) ** 2 + (p.z - z) ** 2 < 144) return false; } return true; };
    if (d.deco === 'neon' || d.deco === 'cactus') { const n = d.deco === 'neon' ? 70 : 160, g = d.deco === 'neon' ? new T.BoxGeometry(1.2, 1, 1.2) : new T.CylinderGeometry(.5, .6, 1, 8);
      const mat = d.deco === 'neon' ? new T.MeshBasicMaterial({ color: K(0x38e6ff) }) : new T.MeshLambertMaterial({ color: K(0x3f7a3a) }); const I = new T.InstancedMesh(g, mat, n), o = new T.Object3D(); let k = 0;
      for (let t = 0; t < 4000 && k < n; t++) { const a = rnd() * TAU, r = 20 + rnd() * 160, x = 40 + Math.cos(a) * r, z = -60 + Math.sin(a) * r; if (!lejos(x, z)) continue; const h = d.deco === 'neon' ? 4 + rnd() * 18 : 2 + rnd() * 4;
        o.position.set(x, altoSuelo(x, z) + h / 2, z); o.scale.set(1, h, 1); o.updateMatrix(); I.setMatrixAt(k, o.matrix); if (d.deco === 'neon') I.setColorAt(k, K([0x38e6ff, 0xff2d95, 0xb02ae0, 0xffa63a][k % 4])); deco.push(h); k++; }
      I.count = k; W.add(I); deco.I = I; }
    if (d.deco === 'islas') { const n = 220, tronco = new T.InstancedMesh(new T.CylinderGeometry(.25, .35, 1, 6), new T.MeshLambertMaterial({ color: K(0x7a5230) }), n), copa = new T.InstancedMesh(new T.ConeGeometry(2.4, 2, 7), new T.MeshLambertMaterial({ color: K(0x2f8a3a) }), n), o = new T.Object3D(); let k = 0;
      for (let t = 0; t < 30000 && k < n; t++) { const x = (rnd() - .5) * 900, z = (rnd() - .5) * 900, h = altoSuelo(x, z); if (h < 2) continue; o.position.set(x, h + 3, z); o.scale.set(1, 6, 1); o.updateMatrix(); tronco.setMatrixAt(k, o.matrix); o.position.y = h + 6.5; o.scale.set(1, 1, 1); o.updateMatrix(); copa.setMatrixAt(k, o.matrix); k++; }
      tronco.count = copa.count = k; W.add(tronco, copa); }
    /* vía: dos raíles, traviesas y soportes hasta el suelo */
    let railMat = null;
    if (d.tipo === 'rusa') { const off = (sgn) => { const pts = []; for (let i = 0; i < R.N; i += 2) { const s = new T.Vector3().crossVectors(R.F[i], R.U[i]).normalize(); pts.push(R.P[i].clone().addScaledVector(s, sgn * .55)); } return new T.CatmullRomCurve3(pts, true); };
      railMat = new T.MeshStandardMaterial({ color: K(d.rail), emissive: K(d.raile), emissiveIntensity: d.raile ? .6 : 0, roughness: .35, metalness: .4 });
      [-1, 1].forEach(sg => { const m = new T.Mesh(new T.TubeGeometry(off(sg), Math.round(R.L * 1.5), .09, 6, true), railMat); W.add(m); });
      const ntr = Math.round(R.L / 1.1), trav = new T.InstancedMesh(new T.BoxGeometry(1.4, .1, .18), new T.MeshLambertMaterial({ color: K(d.soporte) }), ntr), o = new T.Object3D(), mt = new T.Matrix4();
      for (let k = 0; k < ntr; k++) { const i = Math.floor(k / ntr * R.N), s = new T.Vector3().crossVectors(R.F[i], R.U[i]).normalize(); mt.makeBasis(s, R.U[i], R.F[i].clone().negate()); o.quaternion.setFromRotationMatrix(mt); o.position.copy(R.P[i]).addScaledVector(R.U[i], -.12); o.scale.set(1, 1, 1); o.updateMatrix(); trav.setMatrixAt(k, o.matrix); }
      W.add(trav);
      const nso = Math.round(R.L / 6), sop = new T.InstancedMesh(new T.CylinderGeometry(.22, .3, 1, 8), new T.MeshLambertMaterial({ color: K(d.soporte) }), nso); let ks = 0;
      for (let k = 0; k < nso; k++) { const i = Math.floor(k / nso * R.N), p = R.P[i], h = p.y - .4 - altoSuelo(p.x, p.z); if (h < 1.2) continue; o.quaternion.identity(); o.position.set(p.x, p.y - .4 - h / 2, p.z); o.scale.set(1, h, 1); o.updateMatrix(); sop.setMatrixAt(ks++, o.matrix); }
      sop.count = ks; W.add(sop);
      /* la estación: un anden con tejado, al principio */
      const est = new T.Group(), p0 = R.P[0], a0 = Math.atan2(-R.F[0].x, -R.F[0].z); est.position.set(p0.x, 0, p0.z); est.rotation.y = a0;
      const anden = new T.Mesh(new T.BoxGeometry(4, .6, 22), new T.MeshLambertMaterial({ color: K(0x3a3f4a) })); anden.position.set(3, .3, -6); est.add(anden);
      W.add(est); }

    /* ---------- el vagón (o el ala delta) y Mevi, pegados a la cabeza ---------- */
    const C = new T.Group(); S.add(C); const cMat = new T.MeshStandardMaterial({ color: K(d.vagon), roughness: .4, metalness: .2 });
    if (d.tipo === 'rusa') { const caja = new T.Mesh(new T.BoxGeometry(1.3, .42, 2.6), cMat); caja.position.set(0, -.95, -.9); C.add(caja);
      const morro = new T.Mesh(new T.CylinderGeometry(.21, .21, 1.3, 16, 1, false, 0, Math.PI), cMat); morro.rotation.z = Math.PI / 2; morro.position.set(0, -.74, -2.2); C.add(morro);
      const barra = new T.Mesh(new T.TorusGeometry(.32, .035, 8, 24, Math.PI), new T.MeshStandardMaterial({ color: K(0xdddddd), metalness: .8, roughness: .3 })); barra.position.set(0, -.62, -.42); barra.rotation.x = -.4; C.add(barra); }
    else { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-3.6, .7, .6, 3.6, .7, .6, 0, 1.05, -2.4], 3)); g.computeVertexNormals();
      const ala = new T.Mesh(g, new T.MeshStandardMaterial({ color: K(d.vagon), side: T.DoubleSide, roughness: .6 })); C.add(ala);
      const quilla = new T.Mesh(new T.CylinderGeometry(.03, .03, 3.2, 6), new T.MeshStandardMaterial({ color: K(0xdddddd), metalness: .8 })); quilla.rotation.x = Math.PI / 2 + .12; quilla.position.set(0, .86, -.9); C.add(quilla);
      const tubo = new T.Mesh(new T.CylinderGeometry(.03, .03, 1.4, 6), new T.MeshStandardMaterial({ color: K(0xdddddd), metalness: .8 })); tubo.rotation.z = Math.PI / 2; tubo.position.set(0, -.35, -.55); C.add(tubo); }
    C.add(new T.HemisphereLight(0xffffff, 0x404050, .9));
    /* v42.7 · vehículo propio del viaje (onride-vehiculos.js): sustituye a la caja de reserva en cuanto carga. Tú vas a la derecha del eje (OX) y Mevi a tu izquierda, sentada y agarrada */
    let VEH = null, MS = null, OX = 0;
    const sienta = () => { if (!MV || !VEH || MS || fin) return; const u = VEH.userData; try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); } catch (e) { MS = null; }
      if (!MS || !MS.ok) { MS = null; MV.piv.position.set(u.mevi.x - OX, u.mevi.y - .1, u.mevi.z); MV.piv.scale.set(.7, .7, .7); MV.piv.rotation.y = Math.PI; MV.gira(Math.PI); } };
    if (d.veh && ORMUNDOS.vehiculo) ORMUNDOS.vehiculo(T, d.veh, { raiz: op.raiz, R: op.R }).then(G => { if (fin) { G.userData.quita(); return; } C.children.filter(o => o.isMesh).forEach(o => { C.remove(o); o.geometry.dispose(); }); VEH = G; OX = G.userData.ojo.x; G.position.x = -OX; C.add(G); sienta(); }).catch(e => console.warn('OnRide · vehículo', e));
    let MV = null; if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) m.quita(); else if (VEH) sienta(); else { m.piv.position.set(d.tipo === 'rusa' ? 0 : .9, d.tipo === 'rusa' ? -1.08 : -1.4, d.tipo === 'rusa' ? -1.7 : -1.2); m.piv.scale.set(-.75, .75, .75); m.gira(d.tipo === 'rusa' ? 0 : Math.PI); m.gesto('emocion');   /* en el vagón va sentada al revés, mirándote y animando */ sienta(); } }).catch(() => {});

    /* ---------- reloj del viaje (se maneja como un vídeo) ---------- */
    let t = 0, pausa = false, fin = false, yaw = 0, cuenta = 0;
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => t >= R.dur }, duration: { get: () => R.dur }, currentTime: { get: () => t, set: v => { t = Math.max(0, Math.min(R.dur, v)); } }, readyState: { get: () => 4 } });
    ctrl.play = () => { pausa = false; return Promise.resolve(); }; ctrl.pause = () => { pausa = true; };
    const mt = new T.Matrix4(), mr = new T.Matrix4(), q = new T.Quaternion(), pos = new T.Vector3(), sd = new T.Vector3(), ry = new T.Matrix4();
    function donde(tt) { let lo = 0, hi = R.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.tAc[m] <= tt) lo = m; else hi = m; } const f = (tt - R.tAc[lo]) / Math.max(1e-6, R.tAc[lo + 1] - R.tAc[lo]), j = (lo + 1) % R.N;
      pos.copy(R.P[lo]).lerp(R.P[j], f); const fw = R.F[lo].clone().lerp(R.F[j], f).normalize(), up = R.U[lo].clone().lerp(R.U[j], f).normalize(); sd.crossVectors(fw, up).normalize(); up.crossVectors(sd, fw).normalize();
      mt.makeBasis(sd, up, fw.clone().negate()); mt.setPosition(pos.addScaledVector(up, d.tipo === 'rusa' ? 1.25 : -.2).addScaledVector(sd, OX)); return lo; }
    const M = { ctrl, dur: R.dur,
      avanza(dt, B) { if (fin) return; if (!pausa) { t += dt; if (t >= R.dur) { t = R.dur; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        const iR = donde(t); ry.makeRotationY(-yaw); mr.copy(mt).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        if (VEH) { const u = VEH.userData; u.avanza(pausa ? 0 : dt, R.V ? R.V[iR] : 9); if (B) u.mat.emissiveIntensity = .85 + (B[0] + B[1] + B[2]) / 3 * 1.1; }
        if (MV) { MV.avanza(dt); if (MS) MS.posa(dt); else if ((cuenta += dt) > 7) { cuenta = 0; MV.gesto(['emocion', 'feliz', 'rie', 'aplaude', 'emocion'][Math.floor(Math.random() * 5)]); } }
        if (B) { const g = (B[0] + B[1] + B[2]) / 3; if (railMat && d.raile) railMat.emissiveIntensity = .4 + g * 1.4; if (deco.I && d.deco === 'neon') { deco.I.material.color.setScalar(.5 + g * .8); } sol.scale.setScalar(160 * (1 + g * .08)); } },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (MV) MV.quita(); if (VEH) VEH.userData.quita(); S.remove(W, C); S.fog = null; const ya = new Set(); [W, C].forEach(G0 => G0.traverse(o => { if (o.geometry && !ya.has(o.geometry)) { ya.add(o.geometry); o.geometry.dispose(); } if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); })); tira.forEach(x => x.dispose()); } };
    M.avanza(0, null); return M; }

  /* v45.5 · el LOGO de cada atracción en sus rótulos 3D (Josep 08-12): rotuloLogo(textura, nombre, fondo, caja) vuelve a pintar el lienzo de la textura
     con su fondo (sin letras) y el logo encajado en la caja [x0, y0, x1, y1] (fracciones del lienzo). Mientras no llega el logo, o si falla, se queda el texto de siempre. */
  const LOGOS = {}, BASE_LOGO = (() => { try { return new URL('../packs/onride/logos/', (document.currentScript && document.currentScript.src) || location.href).href; } catch (e) { return '../packs/onride/logos/'; } })();
  function logo(n) { if (!LOGOS[n]) LOGOS[n] = new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = BASE_LOGO + n + '.webp?v=45.1'; }); return LOGOS[n]; }
  function rotuloLogo(tex, n, fondo, caja) { return logo(n).then(im => { const cv = tex && tex.image; if (!cv || !cv.getContext) return; const x = cv.getContext('2d'), w = cv.width, h = cv.height, b = caja || [.06, .1, .94, .9];
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (fondo) fondo(x, w, h); else x.clearRect(0, 0, w, h);
      const bw = (b[2] - b[0]) * w, bh = (b[3] - b[1]) * h, e = Math.min(bw / im.width, bh / im.height), iw = im.width * e, ih = im.height * e; x.drawImage(im, b[0] * w + (bw - iw) / 2, b[1] * h + (bh - ih) / 2, iw, ih); x.restore(); tex.needsUpdate = true; }).catch(() => {}); }

  window.ORMUNDOS = { lista: Object.keys(DEF).filter(id => !DEF[id].oculto).map(id => ({ id, titulo: DEF[id].titulo, sub: DEF[id].sub, poster: poster(id) })), monta, DEF, recorrido, logo, rotuloLogo };
})();
