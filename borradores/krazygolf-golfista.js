/* MSGAME · KRAZYGOLF · el golfista (v36.3) · GPL-3.0 · mediaservi.com
   El golfista de la carátula, riggeado con Mixamo (packs/modelos/krazygolf-golfista.glb: 25 huesos «No Fingers», 1,8 m, meshopt y webp),
   cargado como el de LA PARED (GLTFLoader + MeshoptDecoder del repo).
   · Clips de Mixamo: «putt» (MINIGOLF y KRAZY, y el putter del SIMULADOR), «drive» (el resto de palos del SIMULADOR) y «chip» (el Chip,
     el Pitching y el Sand wedge del SIMULADOR). De cada clip se miden al cargar la postura de salida, lo alto del backswing, el fotograma
     de impacto (la mano vuelve a pasar por donde estaba al preparar) y el final.
   · Preparar el golpe: los primeros fotogramas del swing, que se mantienen mientras se apunta; cuanta más fuerza, más arriba sube el palo.
   · Swing: del punto en que esté hasta el impacto, rápido; en el impacto sale la bola (callback) y el golpe acaba en su final.
   · Por huesos, con transiciones suaves: reposo (respiración), celebrar (brazos arriba y saltitos) y lamentarse (cabeza abajo y manos a la cabeza).
   · El palo va sujeto a mixamorig:RightHand: putter, driver o hierro (wedge), hechos con piezas sencillas y colocados en la postura de salida
     de su clip, de modo que la cabeza del palo queda en el suelo junto a la bola.
   · Un aro del color del jugador al que le toca, en el suelo, a sus pies. */
(function () {
  'use strict';
  const GF = window.GOLFISTA = { ok: false, fallo: false, MODELO: '../packs/modelos/krazygolf-golfista.glb?v=36.3' };
  const sc = u => new Promise((res, rej) => { const s = document.createElement('script'); s.src = u; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  let T = null, raiz = null, base = null, mixer = null, B = {}, rest = new Map(), restPos = null, CL = {}, PALOS = {}, aro = null, aroM = null;
  const st = { modo: 'oculto', clip: 'putt', palo: 'putter', k: 0, t: 0, tPose: 0, snap: null, trans: 1, cb: null, fin: null, escala: 1, yawRest: 0 };
  const V = () => new T.Vector3(), Q = () => new T.Quaternion();
  /* palo de cada clip: la distancia de la mano a la cabeza del palo, en horizontal, en la postura de salida (m) */
  const CLIP_PALO = { putt: 'putter', drive: 'driver', chip: 'hierro' }, LEJOS = { putter: .13, driver: .58, hierro: .42 };
  /* dónde empieza cada clip y hasta dónde se busca el golpe (s): el chip de Mixamo trae varios segundos quieto al principio */
  const VENT = { putt: [.15, 2.6], drive: [0, 2.2], chip: [4.75, 7.6] };

  GF.carga = () => {
    if (GF._p) return GF._p;
    GF._p = (window.MeshoptDecoder ? Promise.resolve() : sc('../lib/meshopt.js')).then(() => THREE.GLTFLoader ? 0 : sc('../lib/gltf.js'))
      .then(() => new Promise((ok, mal) => { T = THREE; const L = new T.GLTFLoader(); L.setMeshoptDecoder(window.MeshoptDecoder); L.load(GF.MODELO, gl => { try { prepara(gl); ok(); } catch (e) { mal(e); } }, null, mal); }))
      .then(() => { GF.ok = true; return true; }).catch(e => { GF.fallo = true; console.warn('golfista', e); return false; });
    return GF._p; };

  const hb = n => base.getObjectByName('mixamorig' + n) || base.getObjectByName('mixamorig:' + n);
  function prepara(gl) {
    base = gl.scene; raiz = new T.Group(); raiz.add(base); raiz.visible = false;
    base.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; o.receiveShadow = false; } });
    ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot', 'HeadTop_End'].forEach(n => { B[n] = hb(n); });
    base.traverse(o => { if (o.isBone) rest.set(o, o.quaternion.clone()); }); restPos = B.Hips.position.clone();
    mixer = new T.AnimationMixer(base); gl.animations.forEach(a => { CL[a.name] = { a, ac: mixer.clipAction(a) }; });
    raiz.updateMatrixWorld(true);
    /* hacia dónde mira el modelo en reposo (T-pose): su izquierda × arriba */
    const yRest = mira();
    for (const k in CL) mide(k);
    /* en reposo se gira el cuerpo para que mire hacia donde mira en la salida del putt (así no da la vuelta al pasar de una cosa a otra) */
    ponRest(); raiz.updateMatrixWorld(true); st.yawRest = Math.atan2(CL.putt.f.x, CL.putt.f.z) - Math.atan2(yRest.x, yRest.z);
    for (const k in CL) CL[k].yaw0 = Math.atan2(CL[k].f.x, CL[k].f.z) - Math.atan2(CL.putt.f.x, CL.putt.f.z);   /* el chip de Mixamo mira al revés que el putt y el drive */
    for (const k in CLIP_PALO) if (CL[k]) PALOS[CLIP_PALO[k]] = monta(k);
    aroM = new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .85, depthWrite: false }); aro = new T.Mesh(new T.RingGeometry(.34, .42, 40), aroM); aro.rotation.x = -Math.PI / 2; aro.position.y = .012; aro.renderOrder = 2; raiz.add(aro);
  }
  function ponRest() { rest.forEach((q, b) => b.quaternion.copy(q)); B.Hips.position.copy(restPos); }
  function mira() { const l = B.LeftArm.getWorldPosition(V()), r = B.RightArm.getWorldPosition(V()), L = l.sub(r); L.y = 0; L.normalize(); return V().crossVectors(L, V().set(0, 1, 0)).normalize(); }
  function pose(k, t) { const c = CL[k]; mixer.stopAllAction(); c.ac.reset().play(); c.ac.paused = true; c.ac.time = t; mixer.update(0); raiz.updateMatrixWorld(true); }
  /* mide el clip: salida, lo más alto del backswing, el impacto y el final */
  function mide(k) { const c = CL[k], [a, b] = VENT[k] || [0, c.a.duration], mano = t => { pose(k, t); return B.RightHand.getWorldPosition(V()); };
    const h0 = mano(a), hip = B.Hips.getWorldPosition(V()), S = []; for (let t = a; t <= Math.min(b, c.a.duration); t += 1 / 120) { const h = mano(t); S.push([t, h.distanceTo(h0), h]); }
    /* lo alto del backswing: el máximo que hay antes de que la mano vuelva cerca de donde empezó (el final del swing queda más lejos, pero después) */
    let iTop = 0; for (let i = 0; i < S.length; i++) { if (S[i][1] > S[iTop][1]) iTop = i; else if (S[iTop][1] > .1 && S[i][1] < S[iTop][1] * .35) break; }
    let iImp = iTop; for (let i = iTop; i < S.length; i++) { if (S[i][1] < S[iImp][1]) iImp = i; if (S[i][1] > S[iImp][1] + .08 && S[iImp][1] < .2) break; }
    let iFin = iImp; for (let i = iImp; i < S.length && S[i][0] < S[iImp][0] + 1.2; i++) if (S[i][1] > S[iFin][1]) iFin = i;
    pose(k, a); const f = V().subVectors(B.RightHand.getWorldPosition(V()), B.Hips.getWorldPosition(V())); f.y = 0; f.normalize();
    /* hacia dónde sale la bola: hacia donde va la mano tras el impacto (perpendicular a la mirada) */
    const ob = V().subVectors(S[iFin][2], S[iImp][2]); ob.y = 0; ob.addScaledVector(f, -ob.dot(f)).normalize();
    Object.assign(c, { ta: a, tt: S[iTop][0], ti: S[iImp][0], tf: S[iFin][0], f, ob, hip }); }
  /* el palo, montado en la postura de salida de su clip y colgado de la mano derecha */
  function monta(k) { const c = CL[k], tipo = CLIP_PALO[k]; pose(k, c.ta); raiz.updateMatrixWorld(true);
    const H = B.RightHand.getWorldPosition(V()), G = H.clone().addScaledVector(c.f, LEJOS[tipo]); G.y = .018;
    const g = new T.Group(), eje = V().subVectors(G, H), L = eje.length() + .1, cro = new T.MeshPhongMaterial({ color: 0xd9dee5, shininess: 120, specular: 0xffffff }), neg = new T.MeshPhongMaterial({ color: 0x1b1d22, shininess: 40 });
    const vara = new T.Mesh(new T.CylinderGeometry(.007, .006, L, 8), cro); vara.position.copy(H).addScaledVector(eje, .5).addScaledVector(eje.clone().normalize(), -.05); vara.quaternion.setFromUnitVectors(V().set(0, 1, 0), eje.clone().normalize()); g.add(vara);
    const pu = new T.Mesh(new T.CylinderGeometry(.014, .012, .26, 10), neg); pu.position.copy(H).addScaledVector(eje.clone().normalize(), .02); pu.quaternion.copy(vara.quaternion); g.add(pu);   /* empuñadura */
    const ca = new T.Group(); ca.position.copy(G); ca.lookAt(G.clone().add(c.ob)); g.add(ca);   /* la cabeza mira hacia donde sale la bola (+Z local) y la punta se aleja del jugador (+X o −X) */
    const lado = V().copy(c.f).applyQuaternion(ca.quaternion.clone().invert()).x >= 0 ? 1 : -1;
    if (tipo === 'putter') { const m = new T.Mesh(new T.BoxGeometry(.11, .028, .03), cro); m.position.set(lado * .045, 0, 0); ca.add(m); const m2 = new T.Mesh(new T.BoxGeometry(.1, .004, .03), neg); m2.position.set(lado * .045, .016, 0); ca.add(m2); }
    else if (tipo === 'driver') { const m = new T.Mesh(new T.SphereGeometry(.05, 18, 12), neg); m.scale.set(1.15, .62, .95); m.position.set(lado * .055, .012, -.01); ca.add(m); const ca2 = new T.Mesh(new T.BoxGeometry(.11, .05, .004), cro); ca2.position.set(lado * .055, .012, .036); ca.add(ca2); }
    else { const m = new T.Mesh(new T.BoxGeometry(.075, .045, .01), cro); m.position.set(lado * .04, .012, 0); m.rotation.x = -.35; ca.add(m); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    base.add(g); B.RightHand.attach(g); g.visible = false;
    /* el punto del suelo donde va la bola, en el sistema del modelo: delante de la cara del palo */
    c.bola = G.clone().addScaledVector(c.ob, .03); c.bola.y = 0; return g; }

  /* ---------------- poses por huesos ---------------- */
  const tq = { a: null, b: null };
  function apunta(b, hijo, dir) { if (!b || !hijo) return; const pa = b.getWorldPosition(tq.a || (tq.a = V())), pc = hijo.getWorldPosition(tq.b || (tq.b = V())), cur = pc.sub(pa); if (cur.lengthSq() < 1e-10) return; cur.normalize();
    const q = Q().setFromUnitVectors(cur, dir.clone().normalize()), wq = b.getWorldQuaternion(Q()), pq = b.parent.getWorldQuaternion(Q()).invert(); b.quaternion.copy(pq.multiply(q.multiply(wq))); b.updateMatrixWorld(true); }
  function gira(b, eje, ang) { if (!b) return; const wq = b.getWorldQuaternion(Q()), pq = b.parent.getWorldQuaternion(Q()).invert(); b.quaternion.copy(pq.multiply(Q().setFromAxisAngle(eje, ang).multiply(wq))); b.updateMatrixWorld(true); }
  function porHuesos(modo, t) { ponRest(); raiz.updateMatrixWorld(true); gira(B.Hips, V().set(0, 1, 0).applyQuaternion(raiz.getWorldQuaternion(Q())), st.yawRest + (CL[st.clip] ? CL[st.clip].yaw0 || 0 : 0)); raiz.updateMatrixWorld(true);   /* el cuerpo, mirando hacia donde mira al preparar el golpe */
    const l = B.LeftArm.getWorldPosition(V()), r = B.RightArm.getWorldPosition(V()), lado = l.sub(r); lado.y = 0; lado.normalize();   /* hacia la izquierda del jugador */
    const up = V().set(0, 1, 0), fr = V().crossVectors(lado, up).normalize(), D = (s, a, b, c) => V().addScaledVector(lado, s * a).addScaledVector(up, b).addScaledVector(fr, c), dcha = V().copy(lado).negate();
    if (modo === 'reposo') { [[1, 'Left'], [-1, 'Right']].forEach(([s, n]) => { apunta(B[n + 'Arm'], B[n + 'ForeArm'], D(s, .13, -1, .03)); apunta(B[n + 'ForeArm'], B[n + 'Hand'], D(s, .07, -1, .16)); });
      gira(B.Spine1, dcha, .025 * Math.sin(t * 2.1)); gira(B.Spine2, dcha, .02 * Math.sin(t * 2.1 - .4)); gira(B.Neck, up, .08 * Math.sin(t * .45)); }   /* la respiración y un vistazo de vez en cuando */
    else if (modo === 'celebra') { const p = Math.sin(t * 9); [[1, 'Left'], [-1, 'Right']].forEach(([s, n], i) => { const k = i ? p : -p; apunta(B[n + 'Arm'], B[n + 'ForeArm'], D(s, .42, .9, .06)); apunta(B[n + 'ForeArm'], B[n + 'Hand'], D(s, .22 + .12 * k, .97, .05)); });
      gira(B.Spine2, dcha, -.12); gira(B.Head, dcha, -.18); }
    else if (modo === 'lamenta') { gira(B.Spine1, dcha, .16); gira(B.Spine2, dcha, .14); gira(B.Neck, dcha, .25); gira(B.Head, dcha, .38 + .04 * Math.sin(t * 1.7)); gira(B.Head, up, .22 * Math.sin(t * 2.2));   /* cabeza abajo, que niega despacio */
      raiz.updateMatrixWorld(true); const cab = B.Head.getWorldPosition(V()).addScaledVector(up, .07 * GF.alto());
      [[1, 'Left'], [-1, 'Right']].forEach(([s, n]) => { apunta(B[n + 'Arm'], B[n + 'ForeArm'], D(s, .62, .45, .55)); const co = B[n + 'ForeArm'].getWorldPosition(V()); apunta(B[n + 'ForeArm'], B[n + 'Hand'], V().subVectors(cab.clone().addScaledVector(lado, s * .05 * GF.alto()), co)); }); }
    if (modo === 'celebra') B.Hips.position.y = restPos.y + Math.abs(Math.sin(t * 7)) * .05 * (restPos.y / .82); }
  GF.alto = () => 1.8 * st.escala;

  /* ---------------- estado ---------------- */
  function captura() { const m = new Map(); base.traverse(o => { if (o.isBone) m.set(o, o.quaternion.clone()); }); return { q: m, hp: B.Hips.position.clone() }; }
  function cambia(modo) { if (!GF.ok) return; if (st.modo !== 'oculto' && raiz.visible) { st.snap = captura(); st.trans = 0; } else st.trans = 1; st.modo = modo; st.tPose = 0; }
  /* palo: 'putter' (MINIGOLF, KRAZY y el putter del SIMULADOR), 'driver' o 'hierro'; cada uno con su clip */
  GF.palo = tipo => { if (!GF.ok) return; st.palo = tipo; st.clip = tipo === 'driver' ? 'drive' : tipo === 'hierro' ? 'chip' : 'putt'; for (const k in PALOS) PALOS[k].visible = k === tipo; };
  GF.en = (padre, escala) => { if (!GF.ok) return; if (raiz.parent !== padre) padre.add(raiz); st.escala = escala; raiz.scale.setScalar(escala); };
  GF.ve = v => { if (GF.ok) raiz.visible = !!v; if (!v && GF.ok) st.modo = 'oculto'; };
  GF.color = c => { if (aroM) aroM.color.set(c || '#ffd23f'); };
  GF.modo = () => st.modo;
  /* coloca al golfista junto a la bola (x, y, z en el mundo) para tirar hacia (dx, dz): la cabeza del palo, pegada a la bola por detrás */
  GF.coloca = (x, y, z, dx, dz) => { if (!GF.ok) return; const c = CL[st.clip], yaw = Math.atan2(dx, dz) - Math.atan2(c.ob.x, c.ob.z); raiz.rotation.set(0, yaw, 0);
    const p = c.bola.clone().applyAxisAngle(V().set(0, 1, 0), yaw).multiplyScalar(st.escala); raiz.position.set(x - p.x, y, z - p.z); };
  GF.reposo = () => cambia('reposo'); GF.celebra = () => cambia('celebra'); GF.lamenta = () => cambia('lamenta');
  /* preparar: k de 0 (salida) a 1 (arriba del todo); se mantiene mientras se apunta */
  GF.prepara = k => { if (!GF.ok) return; if (st.modo !== 'prepara') cambia('prepara'); st.k = Math.max(0, Math.min(1, k || 0)); };
  /* swing: del punto en que esté al impacto (en «dur» segundos como mucho) y llama a «golpe»; luego, hasta el final del clip */
  GF.swing = (golpe, opc) => { if (!GF.ok) { golpe && golpe(); return false; } const c = CL[st.clip]; if (st.modo !== 'prepara') { cambia('prepara'); st.k = .55; }
    const t0 = c.ta + (c.tt - c.ta) * st.k, top = Math.max(t0, c.ta + (c.tt - c.ta) * Math.max(st.k, (opc && opc.min) || .35));
    st.sw = { t: t0, top, sube: top > t0 + .01, v: (opc && opc.vel) || 1.8, cb: golpe, dado: false }; st.modo = 'swing'; return true; };
  GF.enSwing = () => st.modo === 'swing' && st.sw && !st.sw.dado;

  GF.tick = (dt, t) => { if (!GF.ok || !raiz.visible || st.modo === 'oculto') return; st.tPose += dt; const c = CL[st.clip];
    if (st.modo === 'prepara') pose(st.clip, c.ta + (c.tt - c.ta) * st.k);
    else if (st.modo === 'swing') { const s = st.sw; if (s.sube) { s.t = Math.min(s.top, s.t + dt * s.v * 1.2); if (s.t >= s.top - 1e-4) s.sube = false; }
      else { const vel = s.dado ? 1 : s.v * 1.4; s.t += dt * vel; if (!s.dado && s.t >= c.ti) { s.dado = true; s.t = c.ti; try { s.cb && s.cb(); } catch (e) { console.warn(e); } } if (s.dado && s.t > c.tf) s.t = c.tf; }
      pose(st.clip, s.t); }
    else { mixer.stopAllAction(); porHuesos(st.modo, st.tPose); }
    /* transición suave desde lo que había */
    if (st.trans < 1 && st.snap) { st.trans = Math.min(1, st.trans + dt / .28); const k = st.trans * st.trans * (3 - 2 * st.trans); st.snap.q.forEach((q0, b) => { b.quaternion.copy(q0.clone().slerp(b.quaternion, k)); }); B.Hips.position.lerpVectors(st.snap.hp, B.Hips.position.clone(), k); }
    raiz.updateMatrixWorld(true); };
  GF._st = st; GF._CL = CL; GF._B = B;
})();
