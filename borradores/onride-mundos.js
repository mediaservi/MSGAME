/* MSGAME · OnRide · VIAJES 3D PROPIOS para las gafas (v39.8) · mediaservi.com · GPL-3.0
   Atracciones originales hechas en tiempo real con three.js: los primeros mundos de prueba (el viaje del desierto se retiró en la v45.7: su sitio es de HOLIDAY WORLD).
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
  function logo(n) { if (!LOGOS[n]) LOGOS[n] = new Promise((ok, mal) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = mal; i.src = BASE_LOGO + 'hd/' + n + '.webp?v=47.4';   /* v47.4 · logos de ~1024 px para los rótulos 3D (los de 200 px se veían borrosos en las gafas) */ }); return LOGOS[n]; }
  function rotuloLogo(tex, n, fondo, caja) { return logo(n).then(im => { const cv = tex && tex.image; if (!cv || !cv.getContext) return; const x = cv.getContext('2d'), w = cv.width, h = cv.height, b = caja || [.06, .1, .94, .9];
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (fondo) fondo(x, w, h); else x.clearRect(0, 0, w, h);
      const bw = (b[2] - b[0]) * w, bh = (b[3] - b[1]) * h, e = Math.min(bw / im.width, bh / im.height), iw = im.width * e, ih = im.height * e; x.drawImage(im, b[0] * w + (bw - iw) / 2, b[1] * h + (bh - ih) / 2, iw, ih); x.restore(); tex.needsUpdate = true; }).catch(() => {}); }

  /* v52.3 · RODADURA COMÚN (Josep 13-12: «en el recorrido no se oyen las ruedas sobre los raíles»). ORMUNDOS.rodadura(A, destino, op) → { tick(dt, e), junta(f), cola(k), para(), out }
     Sintetiza lo que hacen unas ruedas sobre una vía, todo en medios y agudos (150 Hz–6 kHz; el paso alto de 100 Hz de ORBUS se come lo grave):
       rumor de rodadura (ruido de banda que sube con la velocidad) · «ta-tac» de las juntas, ligado a los metros recorridos (un golpe por eje, separados lo que tarda en pasar el eje) ·
       chirrido de las ruedas en curva (según la aceleración lateral que sale del giro del rumbo) · crujido de gravilla y piedrecitas que saltan (suelo.grava) · tablones huecos (suelo.madera).
     op: tipo 'metal' | 'madera' | 'piedra' | 'neon' · nivel (1 = ajuste de ORBUS) · junta (m entre juntas) · eje (m entre ejes) · rev (nodo de envío a la reverberación del viaje, para túneles).
     e (cada fotograma): { v (m/s), s (m recorridos; si baja se rearma), fx, fz (rumbo), pausa, aire (0..1, sin vía), suelo: { grava, madera } (0..1), tunel (0..1) }.
     Lo lleva el reloj del viaje: en pausa calla, al volver atrás («otra vez») se rearma y en estación (v≈0) no suena. */
  const RODT = { metal: { j: 2.4, eje: 1.1, f: 2100, ping: 1180, rum: [420, 1500], chi: 3300, k: 1 }, madera: { j: 1.3, eje: 1.1, f: 1500, ping: 520, rum: [300, 1100], chi: 2600, k: .9 }, piedra: { j: 3.2, eje: 1.1, f: 1100, ping: 400, rum: [260, 900], chi: 2400, k: .8 }, neon: { j: 3.6, eje: 1.1, f: 2900, ping: 1560, rum: [600, 2400], chi: 4200, k: .8 } };
  function rodadura(A, dest, op) { op = op || {}; const P = RODT[op.tipo] || RODT.metal, NV = op.nivel === undefined ? 1 : op.nivel, FL = !!op.fluido, JL = op.junta || (FL ? 40 : P.j), EJ = op.eje || P.eje, sr = A.sampleRate, cl = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a);
    const mk = n => { n.__rod = 1; return n; }, src = b => { const s = mk(A.createBufferSource()); s.buffer = b; return s; };
    const out = A.createGain(); out.gain.value = 0; let env = null; if (op.techo != null) { const lm = A.createDynamicsCompressor(); lm.threshold.value = op.techo; lm.knee.value = 3; lm.ratio.value = 14; lm.attack.value = .001; lm.release.value = .08; out.connect(lm); lm.connect(dest); } else out.connect(dest);   /* techo (dB): limitador propio, para los viajes sin limitador detrás */
     if (op.rev) { env = A.createGain(); env.gain.value = 0; out.connect(env); env.connect(op.rev); }
    const bl = A.createBuffer(1, sr * 2, sr), db = bl.getChannelData(0); for (let i = 0; i < db.length; i++) db[i] = Math.random() * 2 - 1;
    /* gravilla: miles de choques diminutos por segundo, con amplitudes muy desiguales (muchos flojos y algunos secos) */
    const gr = A.createBuffer(1, sr * 2, sr), dg = gr.getChannelData(0); { let p = 0; for (let i = 0; i < dg.length; i++) { const x = Math.random() < 1100 / sr ? (Math.random() < .5 ? -1 : 1) * Math.pow(Math.random(), 2.4) * 2.6 : 0; dg[i] = x - .55 * p; p = x; } }
    const capa = (buf, tipo, f, q) => { const s = src(buf); s.loop = true; s.loopStart = Math.random(); const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(out); s.start(0, Math.random() * 1.5); return { g, fl }; };
    const rum = capa(bl, 'bandpass', P.rum[0], .8), sil = capa(bl, 'bandpass', P.rum[1] * 1.7, 1.6), chi = capa(bl, 'bandpass', P.chi, 14), gra = capa(gr, 'bandpass', 2300, .55), gra2 = capa(gr, 'highpass', 900, .5);
    /* chirrido: dos tonos de rueda (muy cerca, que baten) sobre el ruido de banda estrecha */
    const ton = [P.chi * .62, P.chi * .645].map(f => { const o = mk(A.createOscillator()); o.type = 'sawtooth'; o.frequency.value = f; const fl = A.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f * 1.5; fl.Q.value = 5; const g = A.createGain(); g.gain.value = 0; o.connect(fl); fl.connect(g); g.connect(out); o.start(); return { o, g }; });
    const zum = mk(A.createOscillator()); zum.type = 'triangle'; zum.frequency.value = 160; const zg = A.createGain(); zg.gain.value = 0; zum.connect(zg); zg.connect(out); zum.start();   /* zumbido de las ruedas (160-300 Hz): lo que da cuerpo al rumor sin pisar el paso alto */
    if (FL) { zum.type = 'sine'; chi.fl.Q.value = 1.3; chi.fl.frequency.value = 1800; }
    /* v52.8 · FLUOSH (Josep 13-12: «como un fluosh moderno, no cadena ni metálico»): con op.fluido no hay ta-tac ni chirrido de chapa; el aire se desliza por la vía (rumor suave que respira)
       y cada cierto trecho pasa una ráfaga «fiuuush» que sube y baja de tono. Nada de tonos agudos con ataque seco. */
    const fluosh = (a) => { const t = A.currentTime, s = src(bl), f = A.createBiquadFilter(), g = A.createGain(), d = rnd(.32, .46); f.type = 'bandpass'; f.Q.value = .65; f.frequency.setValueAtTime(rnd(380, 520), t); f.frequency.exponentialRampToValueAtTime(rnd(2100, 3000), t + d * .45); f.frequency.exponentialRampToValueAtTime(rnd(450, 700), t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(a * NV * 1.5, t + d * .42); g.gain.exponentialRampToValueAtTime(.0002, t + d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + d + .05); };
    /* v52.9 · MUESTRAS de Josep para el fluosh (op.muestras = carpeta con jet-bajando.m4a, nitro.m4a, rizer.m4a): lecho = turbina que baja (tramo estable de 2 s en bucle, tono según velocidad);
       paso = el mismo audio cayendo de tono como una ráfaga que pasa; empuje = nitro + rizer cuando el viaje acelera fuerte. Si no cargan, queda la síntesis. */
    const MU = {}; if (FL && op.muestras && typeof fetch === 'function') {
      const carga = n => fetch(op.muestras + n).then(x => x.arrayBuffer()).then(b => new Promise((ok, mal) => A.decodeAudioData(b, ok, mal)));
      const trozo = (b, t0, t1, fi, fo) => { const sr0 = b.sampleRate, n0 = Math.floor(t0 * sr0), n1 = Math.min(b.length, Math.floor(t1 * sr0)), o = A.createBuffer(1, n1 - n0, sr0), d = o.getChannelData(0), c = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = c[n0 + i] * Math.min(1, i / (fi * sr0), (d.length - 1 - i) / (fo * sr0)); return o; };
      const bucle = (b, t0, L, xf) => { const sr0 = b.sampleRate, n0 = Math.floor(t0 * sr0), N = Math.floor(L * sr0), X = Math.floor(xf * sr0), o = A.createBuffer(1, N, sr0), d = o.getChannelData(0), c = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = i < X ? c[n0 + i] * (i / X) + c[n0 + N + i] * (1 - i / X) : c[n0 + i]; return o; };
      carga('jet-bajando.m4a').then(b => { MU.paso = trozo(b, 3.1, 4.9, .25, .9); const lb = bucle(b, .5, 1.9, .3), s0 = mk(A.createBufferSource()), lp = A.createBiquadFilter(), g = A.createGain(); s0.buffer = lb; s0.loop = true; lp.type = 'lowpass'; lp.frequency.value = 3200; lp.Q.value = .4; g.gain.value = 0; s0.connect(lp); lp.connect(g); g.connect(out); s0.start(); MU.lecho = { s: s0, g, lp }; }).catch(() => {});
      carga('nitro.m4a').then(b => { MU.nitro = trozo(b, 0, b.duration, .02, .5); }).catch(() => {}); carga('rizer.m4a').then(b => { MU.riza = trozo(b, 5.5, 9.5, .6, 1.2); }).catch(() => {}); }
    const suena = (b, a, vel) => { const s0 = src(b), g = A.createGain(), lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4500; g.gain.value = a; s0.playbackRate.value = vel || 1; s0.connect(lp); lp.connect(g); g.connect(out); s0.start(A.currentTime + .01); };
    let tEmp = 0;
    const set = (p, v, tc) => p.setTargetAtTime(v, A.currentTime, tc || .09);
    /* un golpe de junta: chasquido de ruido + tintineo de chapa (o «tump» hueco de tablón) */
    const golpe = (t, a, madera) => { const k = P.k * NV; a *= k; const s = src(bl), f = A.createBiquadFilter(), g = A.createGain(); f.type = 'bandpass'; f.frequency.value = P.f * rnd(.85, 1.2) * (madera ? .6 : 1); f.Q.value = .9; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1.2 * a, t + .003); g.gain.exponentialRampToValueAtTime(.0002, t + (madera ? .09 : .05)); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + .12);
      [[P.ping * rnd(.92, 1.08) * (madera ? .45 : 1), .55, .16], [P.ping * 2.76 * rnd(.95, 1.05), .22, .09]].forEach(q => { const o = mk(A.createOscillator()), gg = A.createGain(); o.type = madera ? 'triangle' : 'sine'; o.frequency.value = q[0]; gg.gain.setValueAtTime(q[1] * a, t); gg.gain.exponentialRampToValueAtTime(.0002, t + q[2]); o.connect(gg); gg.connect(out); o.start(t); o.stop(t + q[2] + .02); });
      if (madera) { const o = mk(A.createOscillator()), gg = A.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(150, t + .07); gg.gain.setValueAtTime(.9 * a, t); gg.gain.exponentialRampToValueAtTime(.0002, t + .09); o.connect(gg); gg.connect(out); o.start(t); o.stop(t + .11); } };
    const piedra = (a) => { const t = A.currentTime, o = mk(A.createOscillator()), g = A.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(rnd(2400, 5200), t); o.frequency.exponentialRampToValueAtTime(rnd(1500, 2400), t + .03); g.gain.setValueAtTime(a * NV, t); g.gain.exponentialRampToValueAtTime(.0002, t + rnd(.025, .05)); o.connect(g); g.connect(out); o.start(t); o.stop(t + .07); };
    let sA = null, yA = null, acc = 0, lat = 0, vS = 0, gS = 0, mS = 0; const R = { out,
      junta(f, madera) { if (FL) { if (MU.paso && Math.random() < .7) { suena(MU.paso, (.9 + .6 * Math.min(1, Math.max(vS, 2) / 20)) * NV, .9 + Math.random() * .3); return; } fluosh(.2 + .25 * Math.min(1, Math.max(vS, 2) / 20)); return; } const t = A.currentTime, v = Math.max(vS, 2), d = cl(EJ / v, .035, .2); golpe(t, .5 * (f || 1), madera); golpe(t + d, .38 * (f || 1), madera); },
      cola(k) { if (env) set(env.gain, k, .3); },
      tick(dt, e) { const v = Math.max(0, e.v || 0), viva = !e.pausa && v > .3 ? 1 - cl(e.aire || 0, 0, 1) : 0, s = e.s;
        if (sA !== null && s !== undefined && (s < sA - .01 || s > sA + 6)) { sA = null; }   /* «otra vez» o un salto en el reloj: se rearma */
        if (s !== undefined && viva && sA !== null) { const L = JL * (mS > .5 ? .55 : 1); if (Math.floor(s / L) !== Math.floor(sA / L)) R.junta(.5 + Math.min(.7, v / 16), mS > .5); }
        if (s !== undefined) sA = s;
        if (e.fx !== undefined) { const y = Math.atan2(e.fx, e.fz); if (yA !== null && dt > 0) { let d = y - yA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; lat += (Math.abs(d / dt) * v - lat) * Math.min(1, dt * 4); } yA = y; }
        acc += dt; if (acc < .05) return; const h = acc; acc = 0;
        const sp = cl(v / 14, 0, 1), cv = cl((lat - 1.6) / 4.5, 0, 1) * viva, su = e.suelo || {}, g = cl(su.grava || 0, 0, 1), m = cl(su.madera || 0, 0, 1); vS = v; gS = g; mS = m;
        if (FL && MU.lecho) { set(MU.lecho.g.gain, viva * (.1 + .9 * sp) * NV * .8, .15); set(MU.lecho.s.playbackRate, .8 + .55 * sp, .2); set(MU.lecho.lp.frequency, 1200 + 2600 * sp, .2); }
        if (FL && viva) { tEmp -= h; const dv = v - (R.vA === undefined ? v : R.vA); if (dv / h > 3.2 && tEmp <= 0 && v > 6) { tEmp = 9; if (MU.nitro) suena(MU.nitro, .7 * NV, 1); if (MU.riza) suena(MU.riza, .5 * NV, 1); } } R.vA = v;
        set(out.gain, viva * 18, .08);   /* +25 dB: las capas de arriba se ajustaron en bajo (medido el 13-12: aisladas quedaban 30 dB bajo la música) */
        set(rum.g.gain, viva * (.02 + .16 * Math.pow(sp, 1.1)) * (1 - .4 * g) * NV * (FL ? 1.25 + .3 * Math.sin(performance.now() / 1e3 * 2.6) : 1), .1); set(rum.fl.frequency, P.rum[0] + sp * (P.rum[1] - P.rum[0]), .15);
        set(sil.g.gain, viva * (.015 + .1 * sp * sp) * (1 - .3 * g) * NV, .1); set(zum.frequency, 150 + sp * 150, .15); set(zg.gain, viva * (.012 + .05 * sp) * NV, .1);
        set(chi.g.gain, cv * (FL ? .22 + .3 * sp : .1 + .14 * sp) * NV, .12); set(chi.fl.frequency, P.chi * (.92 + .22 * sp + .06 * Math.sin(h * 1e3)), .1); ton.forEach((q, i) => set(q.g.gain, FL ? 0 : cv * (.016 + .016 * sp) * NV, .15));
        set(gra.g.gain, viva * g * (.04 + .24 * sp) * NV, .12); set(gra2.g.gain, viva * g * (.02 + .12 * sp) * NV, .12); set(gra.fl.frequency, 1800 + sp * 1800, .2);
        if (viva && g > .15 && Math.random() < h * (4 + 16 * sp) * g) piedra((.05 + .1 * sp) * g);
        if (env) set(env.gain, cl(e.tunel || 0, 0, 1) * .8, .3); } ,
      para() { try { out.gain.setTargetAtTime(0, A.currentTime, .05); } catch (e) {} } };
    return R; }

  /* v52.3 · AL LLEGAR A LA ESTACIÓN FINAL solo suena la música (Josep 13-12: «sigue sonando la cadena»): ORMUNDOS.finSonido(A, ganancia, v0) → fin(b). Cuando el viaje acaba (b = true) los efectos del tramo
     (ruedas, cadena, grava, viento…) se funden a cero y el contexto se suspende; al volver atrás («otra vez») b = false los devuelve a v0. Se llama cada fotograma, solo actúa al cambiar. */
  function finSonido(A, g, v0) { let f = false, tm = 0; return b => { b = !!b; if (b === f) return; f = b; clearTimeout(tm);
    try { g.gain.cancelScheduledValues(A.currentTime); if (b) { g.gain.setTargetAtTime(0, A.currentTime, .12); tm = setTimeout(() => { try { if (f && A.state === 'running') A.suspend().catch(() => {}); } catch (e) {} }, 800); }
      else { try { A.resume().catch(() => {}); } catch (e) {} g.gain.setTargetAtTime(v0, A.currentTime, .1); } } catch (e) {} }; }

  /* v52.3 · FONDO PARA LOS HUECOS (Josep 13-12: «hay momentos sin efectos»): ORMUNDOS.fondo(A, destino, 'cueva', op) → { tick(dt, k), para() }; k (0..1) = cuánto debe notarse en este instante.
     Aire de sala y goteo con eco (pings de agua que caen de tono). Va por el bus del viaje, bajo la música. */
  function fondo(A, dest, tipo, op) { op = op || {}; const sr = A.sampleRate, NV = op.nivel === undefined ? 1 : op.nivel, rnd = (a, b) => a + Math.random() * (b - a), mk = n => { n.__rod = 1; return n; };
    const out = A.createGain(); out.gain.value = 0; out.connect(dest); if (op.rev) { const e = A.createGain(); e.gain.value = .6; out.connect(e); e.connect(op.rev); }
    const bl = A.createBuffer(1, sr * 2, sr), d = bl.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const capa = (tp, f, q, v) => { const s = mk(A.createBufferSource()); s.buffer = bl; s.loop = true; const fl = A.createBiquadFilter(); fl.type = tp; fl.frequency.value = f; fl.Q.value = q; const g = A.createGain(); g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(out); s.start(0, Math.random() * 1.5); return g; };
    capa('bandpass', 520, .7, .04); capa('bandpass', 1900, 1.1, .016);
    let acc = 0; return { tick(dt, k) { k = Math.max(0, Math.min(1, k)); out.gain.setTargetAtTime(k * 3 * NV, A.currentTime, .5); acc += dt; if (acc < .1) return; const h = acc; acc = 0; if (k < .05) return; const t = A.currentTime;
      if (Math.random() < h * 1.6 * k) { const o = mk(A.createOscillator()), g = A.createGain(), f = rnd(900, 2600); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .62, t + .11); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.1, t + .004); g.gain.exponentialRampToValueAtTime(.0002, t + .16); o.connect(g); g.connect(out); o.start(t); o.stop(t + .2); } },
      para() { try { out.gain.setTargetAtTime(0, A.currentTime, .05); } catch (e) {} } }; }

  /* v52.37 · TRAQUETEO COMÚN (Josep 13-12: «sigo sin oír el traqueteo de la vagoneta por las pistas»). ORMUNDOS.traqueteo(A, destino, { bufs:[AudioBuffer…], clac:AudioBuffer, f, q, nivel, junta, vmax }) → { tick(dt, { v, pausa, aire, k }), para() }
     Pasa los audios de rodar del propio viaje (los lazos de Josep) por un filtro de banda de 300 Hz a 3 kHz, que es lo que se oye en un altavoz pequeño, y les suma un «clac» de junta cada `junta` metros recorridos; todo sube con la velocidad y calla en el aire. Pensado para VULKAN y WILD WATERS. */
  function traqueteo(A, dest, op) { op = op || {}; const NV = op.nivel === undefined ? 1 : op.nivel, JL = op.junta || 6, VM = op.vmax || 22, cl = (x, a, b) => Math.max(a, Math.min(b, x)), cap = [], out = A.createGain(); out.gain.value = 0; out.connect(dest);
    (op.bufs || []).forEach((b, i) => { if (!b) return; const s = A.createBufferSource(), hp = A.createBiquadFilter(), bp = A.createBiquadFilter(), g = A.createGain(); s.buffer = b; s.loop = true; hp.type = 'highpass'; hp.frequency.value = op.hp || 300; hp.Q.value = .6; bp.type = 'peaking'; bp.frequency.value = op.f || 1400; bp.Q.value = op.q || .8; bp.gain.value = op.pico || 9; g.gain.value = 0; s.connect(hp); hp.connect(bp); bp.connect(g); g.connect(out); s.start(0, Math.random() * 2); cap.push({ s, g, i }); });
    let rec = 0, bn = 0; return { tick(dt, e) { const k = cl(e.k === undefined ? 1 : e.k, 0, 1) * (e.pausa || e.aire ? 0 : 1), sp = cl((e.v || 0) / VM, 0, 1), t = A.currentTime;
        out.gain.setTargetAtTime(k * NV, t, .15); cap.forEach(c => { c.g.gain.setTargetAtTime(c.i ? .25 + 1.1 * sp * sp : 1.2 - .7 * sp, t, .2); c.s.playbackRate.setTargetAtTime(.85 + sp * .4, t, .2); });
        if (k > .05 && op.clac) { rec += (e.v || 0) * dt; if (rec >= JL) { rec -= JL * (1 + Math.random() * .3); const s = A.createBufferSource(), g = A.createGain(); s.buffer = op.clac; s.playbackRate.value = .85 + Math.random() * .3; g.gain.value = (.35 + .65 * sp) * NV * .5 * k; s.connect(g); g.connect(dest); s.start(); } } },
      para() { try { out.gain.setTargetAtTime(0, A.currentTime, .05); cap.forEach(c => { try { c.s.stop(A.currentTime + .3); } catch (e) {} }); } catch (e) {} } }; }


  /* v53.4 · FÍSICA ENTRE ELEMENTOS (Josep 14-12: «ahora cuando pasas por las hierbas las atraviesas cual fantasma, y se deberían apartar cuando chocan con el casco de la barca»).
     MOTOR COMÚN de interacción vehículo ↔ decorado, pensado para todos los viajes; WILD WATERS es el primero que lo usa (ver fuentes/onride-wildwaters/LEEME.md, «Física entre elementos»).
     Todo el coste va en el sombreador: no hay colisiones por planta en la CPU.
       const F = ORMUNDOS.fisica.crea(T, { casco: { proa, popa, semi }, alcance })      ← una vez por viaje
       Object.assign(UG, F.U)                                                           ← uniformes comunes (los comparten todos los materiales)
       sombreador de vértice: G_V = ORMUNDOS.fisica.GLSL_V + …; sombreador de agua: GLSL_F; y en cada material con `#define FIS` + `uniform vec3 uFisM` (modo, ganancia, altura):
           wp.xyz += fisMueve(wp, alturaSobreLaBase, uFisM);                             ← modo 1 = mata/junco/helecho (se dobla desde la base) · 2 = flotante (nenúfar: se desliza y ondula) · 3 = rama/liana/hoja colgante
       cada fotograma: F.avanza(dt, tReloj, pos, fw, v, agua, nivelAgua, corre)           ← guarda las últimas 12 poses del casco (cada 0,115 s) y los contactos
       F.registra(lista, geo, fn, tipo) y F.alTocar = (tipo, x, y, z, nx, nz, fuerza) => …    ← salpicaduras al rozar plantas, rocas y troncos
       F.huye(instancedMesh, { radio, dist, sumerge }) con F.antes() / F.despues(dt) alrededor de la animación de la escena ← los animales se apartan al acercarse la barca
     Cómo se mueve la planta: de cada pose guardada (edad a) sale un empuje (alejándose del eje del casco, más fuerte hacia la proa) con caída suave desde 0,75 m del costado y la recuperación
     exp(-1,7·a)·cos(4,6·a): vuelve a su sitio con un rebote y se agita al volver. Se queda con la pose más influyente (no se suman: no se dispara con la barca parada). */
  const fisica = (() => {
    const N = 12, DT = .115, TAU2 = Math.PI * 2;
    const GLSL_V = `#define FIS_N 12
uniform vec4 uFisA[FIS_N];uniform vec4 uFisB[FIS_N];uniform vec4 uFisC;uniform vec4 uFisD;uniform vec4 uFisE;
vec3 fisEmpuja(vec3 P,float hb0,float H,float modo,float k){float hb=hb0;
vec3 D=vec3(0.);vec2 qd=P.xz-uFisD.xz;
if(uFisC.w<.5||dot(qd,qd)>uFisD.w*uFisD.w||(modo<1.5&&hb<.02))return D;
float best=0.,mf=0.,bd=9.;vec2 bu=vec2(0.);float Hm=modo<1.5?min(H,1.8):(modo<2.5?2.7:.25);
for(int i=0;i<FIS_N;i++){vec4 a=uFisA[i];float age=uT-a.w;if(age<0.||age>1.7)continue;
vec4 b=uFisB[i];vec2 f=b.xy;vec2 q=P.xz-a.xz;float al=dot(q,f);vec2 dd=q-f*clamp(al,-uFisC.y,uFisC.x);float dh=length(dd);
float vy=max(max(P.y-(a.y+1.25),(a.y-1.15)-P.y),0.);float dist=length(vec2(dh,vy));
float R1=uFisC.z+.75+.5*Hm+.03*min(b.z,10.);float fall=smoothstep(R1,uFisC.z*.85,dist);if(fall<=0.)continue;
vec2 u=dd/max(dh,.001);if(dh<.03){vec2 sd=vec2(f.y,-f.x);u=sd*(dot(q,sd)>=0.?1.:-1.);}
float pr=smoothstep(-.4*uFisC.y,uFisC.x+.4,al);
float s=fall*(.62+.55*pr)*exp(-1.7*age)*cos(4.6*age);mf=max(mf,fall*exp(-2.*age));
if(abs(s)>abs(best)){best=s;bu=u;bd=dh;}}
if(mf<=0.)return D;
float sh=sin(uT*19.+P.x*3.1+P.z*2.7)*.05*mf;
if(modo<1.5){float hn=clamp(hb/max(H,.05),0.,1.);float pis=smoothstep(uFisC.z*.95,uFisC.z*.45,bd)*smoothstep(.1,.5,mf);hb*=1.-.85*pis;   /* bajo el casco se pisa (se aplasta contra el suelo) en vez de atravesarlo */
float ang=clamp(best*k*.95,-.6,1.3)*(.4+.6*hn)+sh*1.8*hn;   /* se inclina como una vara (conserva el largo): más cuanto más arriba; sh = temblor al volver */
D.xz=bu*(hb*sin(ang))+vec2(-bu.y,bu.x)*hb*sh*1.6*hn;D.y=hb*(cos(ang)-1.)+(hb-hb0);}
else if(modo<2.5){D.xz=bu*best*k*1.1;D.y=sin(uT*9.+P.x*5.+P.z*4.)*.014*mf+abs(best)*.02;}
else{D.xz=bu*best*k*.75+vec2(-bu.y,bu.x)*sh*k;D.y=-abs(best)*k*.12;}
return D;}
vec3 fisMueve(vec4 wp,float hb,vec3 M){return fisEmpuja((uInv*wp).xyz,hb,M.z,M.x,M.y)*mat3(uInv);}
`;
    /* agua: V de proa (ola de Kelvin ≈ 19°) y anillos que salen de las últimas poses; devuelve la inclinación del agua (g) y la espuma de las crestas (es) */
    const GLSL_F = `#define FIS_N 12
uniform vec4 uFisA[FIS_N];uniform vec4 uFisB[FIS_N];uniform vec4 uFisC;uniform vec4 uFisD;uniform vec4 uFisE;
void fisAgua(vec3 P,out vec2 g,out float es){g=vec2(0.);es=0.;if(uFisC.w<.5)return;vec2 q=P.xz-uFisD.xz;if(dot(q,q)>uFisD.w*uFisD.w)return;
float sp=clamp(uFisE.z/7.,0.,1.4)*uFisE.w;
if(sp>.02){vec2 f=uFisE.xy,s=vec2(f.y,-f.x);float z=dot(q,f)-uFisC.x,x=dot(q,s),back=max(-z,0.);float da=abs(x)-(uFisC.z*.35+back*.36);
float vm=sp*exp(-back*.1)*smoothstep(.4,-.5,z)*smoothstep(0.,.8,back+.4);float pf=exp(-da*da*.9),cw=cos(da*5.);
float dh=(-1.8*da*cw-5.*sin(da*5.))*pf*vm;g+=s*(x>=0.?1.:-1.)*dh*.17;es+=smoothstep(.55,.95,pf*cw)*vm*.5*smoothstep(10.,2.,back);}
for(int i=0;i<FIS_N;i+=2){vec4 a=uFisA[i];float age=uT-a.w;if(age<.02||age>2.5)continue;vec2 dq=P.xz-a.xz;float l=length(dq);float d=l-(.8+age*1.9);
float e=exp(-d*d*2.2)*exp(-age*1.25)*(.3+.7*clamp(uFisB[i].z/6.,0.,1.2))*uFisB[i].w;float c7=cos(d*7.);
g+=dq/max(l,.01)*e*(-7.*sin(d*7.)-4.4*d*c7)*.045;es+=max(0.,e*c7-.78)*.4;}}
`;
    const crea = (T, op) => { op = op || {}; const cs = op.casco || {}, A = [], B = [];
      for (let i = 0; i < N; i++) { A.push(new T.Vector4(0, -999, 0, -999)); B.push(new T.Vector4(0, 1, 0, 0)); }
      const U = { uFisA: { value: A }, uFisB: { value: B }, uFisC: { value: new T.Vector4(cs.proa || 1.9, cs.popa || 1.5, cs.semi || .68, 0) }, uFisD: { value: new T.Vector4(0, 0, 0, op.alcance || 26) }, uFisE: { value: new T.Vector4(0, 1, 0, 0) } };
      const cl = (x, a, b) => Math.max(a, Math.min(b, x));
      const F = { U, N, casco: U.uFisC.value, alTocar: null, activo: true }; let cur = 0, t0 = -999, ini = false;
      /* --- poses del casco --- */
      F.limpia = () => { A.forEach(a => a.set(0, -999, 0, -999)); ini = false; t0 = -999; };
      F.avanza = (dt, t, pos, fw, v, agua, nivel, corre) => { const hx = fw.x, hz = fw.z, hl = Math.hypot(hx, hz) || 1, fx = hx / hl, fz = hz / hl; U.uFisC.value.w = F.activo ? 1 : 0; U.uFisD.value.set(pos.x, pos.y, pos.z, op.alcance || 26); U.uFisE.value.set(fx, fz, v, agua);
        if (!ini) { for (let i = 0; i < N; i++) A[i].set(pos.x, pos.y, pos.z, -999); ini = true; t0 = t; cur = 0; }
        if (dt > 0 && t - t0 >= DT) { cur = (cur + 1) % N; t0 = t; }
        A[cur].set(pos.x, pos.y, pos.z, t); B[cur].set(fx, fz, v, agua);
        if (corre && dt > 0 && F.alTocar && v > .8) F.contactos(t, pos, fx, fz, v, nivel); F.nivel = nivel; F.agua = agua; };
      /* --- contactos: salpicaduras al rozar plantas, rocas y troncos (sin colisiones por planta: una rejilla de 4 m) --- */
      const REG = [], CEL = 4, HASH = new Map(); let nReg = 0;
      F.registra = (lista, geo, fn, tipo) => { if (!lista || !lista.length) return; if (geo && !geo.boundingSphere) geo.computeBoundingSphere(); const rb = geo && geo.boundingSphere ? geo.boundingSphere.radius : .3;
        lista.forEach(o => { let e = 1; if (fn) { const r = fn(o); e = Math.max(r.e || 1, r.ey || 0, r.ez || 0) || 1; } const x = o[0], z = o[2], k = Math.floor(x / CEL) * 8192 + Math.floor(z / CEL), r = tipo === 'dura' ? Math.min(2.5, rb * e) : Math.min(.5, rb * e * .35);
          let c = HASH.get(k); if (!c) HASH.set(k, c = []); c.push(REG.length); REG.push({ x, y: o[1], z, r, d: tipo === 'dura', t: -9 }); nReg++; }); };
      F.contactos = (t, pos, fx, fz, v, nivel) => { const cs0 = U.uFisC.value, ix0 = Math.floor((pos.x - 8) / CEL), ix1 = Math.floor((pos.x + 8) / CEL), iz0 = Math.floor((pos.z - 8) / CEL), iz1 = Math.floor((pos.z + 8) / CEL), fu = cl(v / 6, .35, 1.3);
        for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) { const c = HASH.get(ix * 8192 + iz); if (!c) continue;
          for (let j = 0; j < c.length; j++) { const o = REG[c[j]]; if (t - o.t < 1.3) continue; const qx = o.x - pos.x, qz = o.z - pos.z, al = cl(qx * fx + qz * fz, -cs0.y, cs0.x), dx = qx - fx * al, dz = qz - fz * al, dh = Math.hypot(dx, dz);
            if (dh - o.r > cs0.z + (o.d ? 1.3 : .9)) continue; if (Math.abs(o.y - nivel) > 2.2) continue;
            o.t = t; const nx = dh > .01 ? dx / dh : -fz, nz = dh > .01 ? dz / dh : fx; F.alTocar(o.d ? 'dura' : 'planta', pos.x + fx * al + nx * cs0.z, o.y, pos.z + fz * al + nz * cs0.z, nx, nz, fu); } } };
      /* --- animales que se apartan: instancias de una malla cuyas matrices escribe la escena; antes() quita el desvío del fotograma anterior y despues() pone el nuevo --- */
      const HU = []; let hullP = null;
      F.huye = (im, o) => { o = o || {}; HU.push({ im, n: im.count, off: new Float32Array(im.count * 3), r: o.radio || 7, d: o.dist || 1.8, s: o.sumerge === undefined ? .12 : o.sumerge, no: o.no || null }); };
      F.antes = () => { for (let q = 0; q < HU.length; q++) { const h = HU[q], a = h.im.instanceMatrix.array; let sucio = false; for (let i = 0; i < h.n; i++) { const o = i * 3; if (h.off[o] || h.off[o + 1] || h.off[o + 2]) { a[i * 16 + 12] -= h.off[o]; a[i * 16 + 13] -= h.off[o + 1]; a[i * 16 + 14] -= h.off[o + 2]; sucio = true; } } if (sucio) h.im.instanceMatrix.needsUpdate = true; } };
      F.despues = (dt, pos, fw) => { const hl = Math.hypot(fw.x, fw.z) || 1, fx = fw.x / hl, fz = fw.z / hl, cs0 = U.uFisC.value, v = U.uFisE.value.z;
        for (let q = 0; q < HU.length; q++) { const h = HU[q], a = h.im.instanceMatrix.array; let sucio = false;
          for (let i = 0; i < h.n; i++) { const m = i * 16, o = i * 3, x = a[m + 12], y = a[m + 13], z = a[m + 14], qx = x - pos.x, qz = z - pos.z, al = cl(qx * fx + qz * fz, -cs0.y, cs0.x), dx = qx - fx * al, dz = qz - fz * al, dh = Math.hypot(dx, dz);
            let tx = 0, ty = 0, tz = 0; if (F.activo && dh < h.r + cs0.z && Math.abs(y - pos.y) < 6) { const k = cl((h.r + cs0.z - dh) / (h.r * .65), 0, 1), kk = k * k * (3 - 2 * k) * (.55 + .45 * cl(v / 5, 0, 1)), nx = dh > .01 ? dx / dh : -fz, nz = dh > .01 ? dz / dh : fx; tx = nx * h.d * kk; tz = nz * h.d * kk; ty = -h.s * kk; }
            const r = tx || tz ? 1 - Math.exp(-dt * 4.5) : 1 - Math.exp(-dt * 1.1); let ax = h.off[o], ay = h.off[o + 1], az = h.off[o + 2]; if (dt > 0) { ax += (tx - ax) * r; ay += (ty - ay) * r; az += (tz - az) * r; if (!tx && !tz && Math.abs(ax) + Math.abs(az) < .004) ax = ay = az = 0; }
            h.off[o] = ax; h.off[o + 1] = ay; h.off[o + 2] = az; if (ax || ay || az) { a[m + 12] += ax; a[m + 13] += ay; a[m + 14] += az; sucio = true; } }
          if (sucio) h.im.instanceMatrix.needsUpdate = true; } };
      F.registrados = () => nReg; F.registro = REG; F.huidos = HU;
      return F; };
    return { N, GLSL_V, GLSL_F, crea }; })();

  window.ORMUNDOS = { lista: Object.keys(DEF).filter(id => !DEF[id].oculto).map(id => ({ id, titulo: DEF[id].titulo, sub: DEF[id].sub, poster: poster(id) })), monta, DEF, recorrido, logo, rotuloLogo, rodadura, traqueteo, finSonido, fondo, fisica };
})();
