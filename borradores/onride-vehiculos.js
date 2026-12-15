/* MSGAME · OnRide · VEHÍCULOS de los viajes 3D (v42.7) · mediaservi.com · GPL-3.0
   Un vehículo propio para cada viaje, modelado en Blender con formas suaves y un solo atlas de texturas (color, normal, ORM y emisivo en KTX2):
     madmine     vagoneta de mina: tablones con flejes de hierro, banco de cuero, faros, arcón, cuerda y faroles
     volcan      buggy tiki (VULKAN): estera y cañas de bambú, máscara tallada, ruedas todoterreno, techo de paja y antorchas
     wildwaters  barca de exploración: casco de madera pintada, toldo de lona, timón y foco de proa, sobre bogies
     cybertrip   moto a reacción con sidecar: carenado metálico con neones, turbina, tobera y cúpula
     mevisky     ultraligero pendular: cabina blanca y roja, ala delta, motor con hélice y tres ruedas
     holidayworld caldero de bruja sin raíles ni ruedas (flota): hierro colado, poción verde que rebosa y brilla, una calabaza tallada delante, bastón de caramelo y regalo a los lados, aro de runas moradas, alitas de murciélago, butacas de cuero y farol
   Recursos en packs/onride/vehiculos/<id>/ (vehiculo.glb + color/normal/orm/emis.ktx2); cómo se generan: fuentes/onride-vehiculos/LEEME.md.

   ORMUNDOS.vehiculo(T, id, { raiz, R, env, envInt }) → Promise<Group>
     Ejes: origen = OJOS de quien viaja, −z hacia delante, +y arriba. Quien viaja va en x = +0,27 y Mevi a su izquierda (x = −0,27; en CYBERTRIP, en el sidecar).
     La vía va en y = −1,25 con los raíles en x = ±0,55 respecto al eje del vehículo (x = 0).
     userData:
       ojo, mevi, agarre   Vector3: ojos del viajero, asiento de Mevi (suela) y punto donde se agarra (barra, manillar o trapecio)
       piezas              { nombre: Object3D } de lo que se mueve: rueda0…3, barra, farol, llama0…3, timon, turbina, helice, ala
       ruedas              [Object3D] (giran en x; [] si no hay)      focos: [Vector3] de los faros
       helice, ala         (MEVI SKY) atajos a esas dos piezas; el ala tiene el pivote en el punto de cuelgue      escMevi: escala recomendada de Mevi
       mat                 el material (para cambiarle emissiveIntensity o envMapIntensity según la luz del viaje)
       avanza(dt, v)       gira ruedas, turbina y hélice según la velocidad v (m/s), hace temblar las llamas y mece el farol
       quita()             lo saca de la escena y libera geometrías, texturas y materiales
     env: textura de entorno ya preparada (PMREM) o false para no usar; si no se da y hay R, se genera una pequeña con los colores del viaje. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const VER = '53.59';
  /* v52.35 · ojo: [dy, dz] = cuánto más ALTO (dy) y más ADELANTADO (dz) van los ojos de quien viaja respecto al punto «ojo» del modelo, en m. Norma de OnRide: por defecto 1.ª fila, pegado al timón o la barra y con la vía despejada delante.
     El vehículo entero (piezas y puntos, salvo «ojo») se mueve −dy en y y +dz en z: el capó o el borde delantero tapan menos y el volante queda más cerca. Mevi y los agarres se mueven con él. Vale igual en 1.ª y 2.ª fila. */
  /* radio de las ruedas (m), separación entre la 1.ª y la 2.ª fila en los vehículos que la tienen (fila2, m) y colores del entorno de reflejos: [cielo, horizonte, suelo, luz] */
  const INFO = {
    madmine: { r: .19, fila2: .66, ojo: [.09, .08], env: [0x7a6a58, 0xc9a37a, 0x2a1d14, 0xffd9a0] },
    volcan: { r: .33, fila2: .62, ojo: [.10, .06], env: [0x6aa6d8, 0xf2d6a8, 0x3a2a1a, 0xfff0d0] },
    /* v52.42 · fila2: wildwaters .85 (banco trasero a 0,85 m de la fila delantera) y mevisky .76 (segunda fila del ultraligero); agarre2 / agarreMevi2 = [x, y, z] de las manos en el respaldo de la 1.ª fila, medidas desde el ojo de la 2.ª (los GLB no traen agarre2).
       Sin fila2, a propósito: cybertrip (la moto es de una plaza: tras el asiento a 0,55 m ya está la rueda trasera; la 2.ª butaca del sidecar queda de adorno, y sentar al jugador en ella lo sacaría del eje y de la moto) y holidayworld (el caldero tiene 0,86 m de radio: tras los respaldos quedan 0,28 m hasta la pared). */
    wildwaters: { r: .09, fila2: .85, agarre2: [0, -.24, -.38], agarreMevi2: [-.27, -.30, -.38], ojo: [.10, .02], ojo2: [.05, .30], sin: ['timon', 'timon_base'], barra1: [.5, -.41, -.17, -.8], env: [0x7ab0d0, 0xcfe0c0, 0x24402a, 0xfff4d8] },
    cybertrip: { r: .31, ojo: [.06, .08], env: [0x08021c, 0x5a1a8a, 0x05000f, 0x38e6ff], env2: 0xff2d95 },
    mevisky: { r: .15, fila2: .76, agarre2: [0, -.14, -.30], agarreMevi2: [-.27, -.22, -.30], env: [0x4f97e0, 0xdbeeff, 0x9ab0c0, 0xffffff] },
    shrinkrally: { r: .54, fila2: .80, env: [0x9fc4e8, 0xfff0d8, 0x6b5a48, 0xfff4e0] },
    holidayworld: { r: .11, ojo: [.08, .06], env: [0x140a26, 0x4a1f5c, 0x0a0610, 0xff9a3c], env2: 0x7a3cff }
  };
  const lib = (raiz, src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });

  /* entorno de reflejos: una esfera con degradado y dos «ventanas» de luz, pasada por PMREM (fuera de la sesión XR mientras se genera) */
  function entorno(T, R, inf) { const S = new T.Scene(), g = new T.SphereGeometry(20, 24, 12), c = [], p = g.attributes.position;
    const K = h => new T.Color(h).convertSRGBToLinear(), a = K(inf.env[0]), b = K(inf.env[1]), s = K(inf.env[2]), tmp = new T.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20; if (y > 0) tmp.copy(b).lerp(a, Math.min(1, y * 1.6)); else tmp.copy(b).lerp(s, Math.min(1, -y * 3)); c.push(tmp.r, tmp.g, tmp.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const mS = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }); S.add(new T.Mesh(g, mS));
    const luz = (col, x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: K(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m); return m; };
    const l1 = luz(inf.env[3], 6, 9, -5, 9, 6, 6), l2 = luz(inf.env2 || inf.env[3], -8, 4, 6, 7, 5, inf.env2 ? 5 : 2.5);
    const xr = R.xr.enabled, rt = R.getRenderTarget(); R.xr.enabled = false; const pm = new T.PMREMGenerator(R), tex = pm.fromScene(S, .04).texture; pm.dispose(); R.setRenderTarget(rt); R.xr.enabled = xr;
    g.dispose(); mS.dispose(); [l1, l2].forEach(m => { m.geometry.dispose(); m.material.dispose(); });
    return tex; }

  function vehiculo(T, id, op) { op = op || {}; const inf = INFO[id]; if (!inf) return Promise.reject(new Error('vehículo ' + id));
    const raiz = op.raiz || '../', B = raiz + 'packs/onride/vehiculos/' + id + '/', q = '?v=' + VER, geos = [], texs = [], mts = [];
    return (async () => {
      await lib(raiz, 'lib/gltf.js', () => T.GLTFLoader); await lib(raiz, 'lib/ktx2.js?v=' + VER, () => T.KTX2Loader);
      const rP = op.R ? null : new T.WebGLRenderer(), KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(op.R || rP);
      const ktx = (n, srgb, opc) => new Promise((ok, ko) => KL.load(B + n + '.ktx2' + q, tx => { tx.encoding = srgb ? T.sRGBEncoding : T.LinearEncoding; tx.anisotropy = 8; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.needsUpdate = true; texs.push(tx); ok(tx); }, undefined, e => opc ? ok(null) : ko(e)));
      let gl, tC, tN, tO, tE;
      try { [gl, tC, tN, tO, tE] = await Promise.all([new Promise((ok, ko) => new T.GLTFLoader().load(B + 'vehiculo.glb' + q, ok, undefined, ko)), ktx('color', true), ktx('normal', false), ktx('orm', false), ktx('emis', true, true)]); }
      finally { KL.dispose(); if (rP) { rP.dispose(); if (rP.forceContextLoss) rP.forceContextLoss(); } }
      const mat = new T.MeshStandardMaterial({ map: tC, normalMap: tN, roughnessMap: tO, metalnessMap: tO, aoMap: tO, aoMapIntensity: .6, roughness: 1, metalness: 1 }); mts.push(mat);
      if (tE) { mat.emissiveMap = tE; mat.emissive = new T.Color(0xffffff); mat.emissiveIntensity = op.emis === undefined ? 1 : op.emis; }
      const cri = new T.MeshStandardMaterial({ color: id === 'cybertrip' ? 0x58d8f0 : 0xd8eeff, transparent: true, opacity: id === 'cybertrip' ? .28 : .2, roughness: .06, metalness: 0, side: T.DoubleSide, depthWrite: false }); mts.push(cri);
      let env = op.env; if (env === undefined && op.R) { try { env = entorno(T, op.R, inf); texs.push(env); } catch (e) { env = null; } }
      if (env) { mat.envMap = cri.envMap = env; mat.envMapIntensity = op.envInt === undefined ? .7 : op.envInt; cri.envMapIntensity = 1; }
      const G = new T.Group(), U = G.userData, pz = {}, pts = {}; G.name = 'vehiculo-' + id;
      gl.scene.updateMatrixWorld(true);
      gl.scene.children.slice().forEach(o => { if (o.isMesh) { geos.push(o.geometry); if (o.geometry.attributes.uv) o.geometry.setAttribute('uv2', o.geometry.attributes.uv); const esC = /^cristal/.test(o.name); o.material = esC ? cri : mat; o.frustumCulled = false; if (esC) o.renderOrder = 2; G.add(o); if (!esC) pz[o.name] = o; } else pts[o.name] = o.position.clone(); });
      delete pz[id];
      /* pasada 10 · inf.sin = piezas del GLB que no se montan. WILD WATERS: sin timón (no está en el cartel aprobado, que lleva toldo y barra de agarre, y desde la 1.ª fila tapaba ~25 % del encuadre);
         sin él el ojo ya no tiene que ir pegado a la proa (ojo [.10, .02] en vez de [.05, .30]): desde la 1.ª fila se ve la barra de agarre del cartel delante y la tapa del agua vuelve a casar con el casco */
      (inf.sin || []).forEach(n => { const o = pz[n]; if (!o) return; G.remove(o); delete pz[n]; });
      /* pasada 10 · la barra de agarre del cartel en la 1.ª fila: tubo de latón envejecido de borda a borda, delante de los asientos, con dos montantes curvos atornillados a la cubierta de proa.
         Se ve abajo del encuadre como en la carátula (la barra de la fila de delante ya la ve quien va en la 2.ª fila). inf.barra1 = [semiancho, altura de la cubierta, altura de la barra, z] en las medidas del GLB */
      if (inf.barra1 && !((op.fila || ORMUNDOS.fila) == 2 && inf.fila2)) { const [bx, y0, y1, bz] = inf.barra1, r = .019, cv = new T.CatmullRomCurve3([[-bx, y0, bz], [-bx, y1 - .09, bz], [-bx + .03, y1 - .015, bz], [-bx + .1, y1, bz], [bx - .1, y1, bz], [bx - .03, y1 - .015, bz], [bx, y1 - .09, bz], [bx, y0, bz]].map(q => new T.Vector3(...q)), false, 'catmullrom', .1);
        const L = [[new T.TubeGeometry(cv, 64, r, 10, false), 0x8a6a3c, null]];   /* una sola malla (1 llamada): tubo de latón, pletinas y puños oscuros con color por vértice */
        [-1, 1].forEach(sx => { L.push([new T.CylinderGeometry(.034, .04, .02, 12), 0x2c2620, new T.Matrix4().makeTranslation(sx * bx, y0 + .01, bz)]); L.push([new T.CylinderGeometry(r * 1.45, r * 1.45, .05, 10), 0x2c2620, new T.Matrix4().makeTranslation(sx * .32, y1, bz).multiply(new T.Matrix4().makeRotationZ(Math.PI / 2))]); });
        const P = [], N = [], C = [], c3 = new T.Color(); L.forEach(([g, col, m]) => { const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m); c3.set(col).convertSRGBToLinear(); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let k = 0; k < q.attributes.position.count; k++) C.push(c3.r, c3.g, c3.b); g.dispose(); if (q !== g) q.dispose(); });
        const gb = new T.BufferGeometry(); gb.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gb.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); gb.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geos.push(gb);
        const mb = new T.MeshStandardMaterial({ vertexColors: true, metalness: .82, roughness: .4 }); mts.push(mb); if (env) { mb.envMap = env; mb.envMapIntensity = 1; }
        const B = new T.Mesh(gb, mb); B.name = 'barra_cartel'; B.frustumCulled = false; G.add(B); pz.barra_cartel = B; }
      /* v52.3 · fila 2: quien viaja (y Mevi) se sienta en la 2.ª fila del vehículo. El origen sigue siendo el ojo, así que el vehículo entero retrocede fila2 metros respecto a él;
         ojo y mevi quedan donde estaban (son relativos al asiento) y el agarre pasa a ser el del respaldo de la 1.ª fila (agarre2 / agarre_mevi2) si el modelo lo trae. U.fila = 1 | 2 */
      const fl = (op.fila || ORMUNDOS.fila) == 2 && inf.fila2 ? inf.fila2 : 0;
      if (fl) { Object.keys(pts).forEach(n => { if (!/^(ojo|mevi|agarre\w*)$/.test(n)) pts[n].z -= fl; }); G.children.forEach(o => { o.position.z -= fl; });
        if (!pts.agarre2 && inf.agarre2) pts.agarre2 = new T.Vector3(...inf.agarre2); if (!pts.agarre_mevi2 && inf.agarreMevi2) pts.agarre_mevi2 = new T.Vector3(...inf.agarreMevi2);
        if (pts.agarre2) pts.agarre = pts.agarre2; if (pts.agarre_mevi2) pts.agarre_mevi = pts.agarre_mevi2; }
      const oj = fl && inf.ojo2 ? inf.ojo2 : inf.ojo; if (oj) {   /* pasada 10 · ojo2: el encuadre propio de la 2.ª fila (si no, el de la 1.ª) */ Object.keys(pts).forEach(n => { if (n !== 'ojo') { pts[n].y -= oj[0]; pts[n].z += oj[1]; } }); G.children.forEach(o => { o.position.y -= oj[0]; o.position.z += oj[1]; }); }
      U.id = id; U.fila = fl ? 2 : 1; U.mat = mat; U.cristal = cri; U.piezas = pz; U.ojo = pts.ojo || new T.Vector3(.27, 0, 0); U.mevi = pts.mevi || new T.Vector3(-.27, -.69, .165); U.agarre = pts.agarre || new T.Vector3(0, -.43, -.36); U.agarreMevi = pts.agarre_mevi || U.agarre;
      U.focos = ['foco_i', 'foco_d'].map(n => pts[n]).filter(Boolean); U.ruedas = Object.keys(pz).filter(n => /^rueda\d/.test(n)).sort().map(n => pz[n]);
      U.helice = pz.helice || null; U.ala = pz.ala || null; U.escMevi = .62;
      const llamas = Object.keys(pz).filter(n => /^llama\d/.test(n)).map(n => pz[n]); let t = 0, fa = 0, fv = 0;
      U.avanza = (dt, v) => { t += dt; v = v || 0; const w = v * dt / inf.r;
        U.ruedas.forEach(r => { r.rotation.x -= w; });
        if (pz.turbina) pz.turbina.rotation.z -= dt * (9 + Math.abs(v) * 1.4);
        if (pz.helice) pz.helice.rotation.z -= dt * (14 + Math.abs(v) * .9);
        llamas.forEach((l, i) => { const k = 1 + .16 * Math.sin(t * 13.1 + i * 2.3) + .1 * Math.sin(t * 29.7 + i * 5.1); l.scale.set(1 + .1 * Math.sin(t * 17.3 + i), k, 1 + .1 * Math.cos(t * 15.1 + i * 3)); l.rotation.x = Math.min(.5, v * .03) + .06 * Math.sin(t * 9 + i); });
        if (pz.farol) candil(dt); };
      /* v46.3 · candil: péndulo de dos ejes que cuelga según la gravedad aparente (curvas, frenadas, aceleraciones y pendientes; la aceleración sale del propio movimiento del vehículo en el mundo)
         y llama de gas (dardo azul en la base y penacho cálido que parpadea y se tumba con el vaivén) con halo. U.candil = { pos (Vector3 en el mundo), brillo (0…1) } para que el viaje cuelgue ahí su luz. */
      let candil = () => {};
      if (pz.farol) { const F = pz.farol, pA = new T.Vector3(), pB = new T.Vector3(), vA = new T.Vector3(), vB = new T.Vector3(), ac = new T.Vector3(), aS = new T.Vector3(), qi = new T.Quaternion(), e = new T.Vector3(); let ini = 0, ax = 0, az = 0, wx = 0, wz = 0;
        const lp = pts.llama_farol ? pts.llama_farol.clone().sub(F.position) : new T.Vector3(0, -.165, 0), LL = new T.Group(); LL.position.copy(lp); F.add(LL);
        const gota = (r, h) => { const p = []; for (let i = 0; i <= 10; i++) { const u = i / 10; p.push(new T.Vector2(r * Math.sin(Math.PI * Math.pow(u, .62)) * (1 - .25 * u), h * u)); } const g = new T.LatheGeometry(p, 10); geos.push(g); return g; };
        const mk = (g, col, op) => { const m = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }); mts.push(m); const x = new T.Mesh(g, m); x.frustumCulled = false; x.renderOrder = 3; LL.add(x); return x; };
        const azul = mk(gota(.011, .022), 0x3a78ff, .85), fuera = mk(gota(.017, .06), 0xff8a1e, .55), dentro = mk(gota(.0095, .042), 0xfff0b0, .95); azul.position.y = -.03; fuera.position.y = dentro.position.y = -.022;
        const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,200,120,1)'); gr.addColorStop(.25, 'rgba(255,150,60,.45)'); gr.addColorStop(1, 'rgba(255,120,30,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
        const th = new T.CanvasTexture(cv); texs.push(th); const mh = new T.SpriteMaterial({ map: th, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }); mts.push(mh); const halo = new T.Sprite(mh); halo.scale.setScalar(.42); halo.renderOrder = 3; LL.add(halo);
        U.candil = { pos: new T.Vector3(), brillo: 1 };
        const mI = new T.Matrix4(), sc = new T.Vector3();
        candil = dt => { if (!(dt > 0)) return; G.updateWorldMatrix(true, false); const mu = U.mundo;      /* U.mundo = grupo del mundo cuando el viaje mueve el mundo y no el vehículo */
          if (mu) { if (mu.matrixAutoUpdate) mu.updateWorldMatrix(true, false); mI.copy(mu.matrixAutoUpdate ? mu.matrixWorld : mu.matrix).invert().multiply(G.matrixWorld); } else mI.copy(G.matrixWorld); mI.decompose(pB, qi, sc); qi.invert();
          if (ini < 2) { if (ini) vA.copy(pB).sub(pA).divideScalar(dt); pA.copy(pB); ini++; ac.set(0, 0, 0); }
          else { vB.copy(pB).sub(pA).divideScalar(dt); pA.copy(pB); ac.copy(vB).sub(vA).divideScalar(dt); vA.copy(vB); if (ac.lengthSq() > 900) ac.set(0, 0, 0); }      /* un salto de tiempo no es un tirón */
          aS.lerp(ac, Math.min(1, dt * 6));
          e.set(0, -9.8, 0).sub(aS).applyQuaternion(qi);      /* gravedad aparente en los ejes del vehículo */
          const tx = Math.max(-.7, Math.min(.7, -Math.atan2(e.z, -e.y))), tz = Math.max(-.7, Math.min(.7, Math.atan2(e.x, -e.y))), n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
          for (let i = 0; i < n; i++) { wx += (34 * (tx - ax) - 1.1 * wx) * h; ax += wx * h; wz += (34 * (tz - az) - 1.1 * wz) * h; az += wz * h; }
          ax = Math.max(-.8, Math.min(.8, ax)); az = Math.max(-.8, Math.min(.8, az)); F.rotation.x = ax; F.rotation.z = az;
          const fl = .82 + .1 * Math.sin(t * 23.1) + .07 * Math.sin(t * 37.7 + 1.3) + .05 * Math.sin(t * 61.3 + .4) + (Math.random() < .03 ? -.18 : 0), k = Math.max(.5, fl);
          LL.rotation.x = -ax + wx * .05; LL.rotation.z = -az + wz * .05;      /* la llama sube recta aunque el candil se incline, y se tumba con el vaivén */
          fuera.scale.set(1 + .12 * Math.sin(t * 31), k * 1.05, 1 + .12 * Math.cos(t * 27)); dentro.scale.set(1, .85 + .25 * k, 1); azul.scale.setScalar(.9 + .15 * Math.sin(t * 41));
          fuera.material.opacity = .4 + .25 * k; halo.scale.setScalar(.34 + .12 * k); mh.opacity = .55 + .35 * k; U.candil.brillo = k; LL.getWorldPosition(U.candil.pos); }; }
      let va = 0; U.acelera = v => { U.acel = v - va; va = v; };
      /* v50.6 · salpicadero vivo de la moto: pantalla de 256×128 que se redibuja a ~12 Hz (velocímetro con aguja y km/h, ecualizador y aviso al acelerar o frenar). U.dash(v, ac, uB, t) */
      if (id === 'cybertrip') { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const F = cv.getContext('2d'), tx = new T.CanvasTexture(cv); texs.push(tx); tx.minFilter = T.LinearFilter; tx.generateMipmaps = false; if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
        const mp = new T.MeshBasicMaterial({ map: tx, toneMapped: false, fog: false, depthWrite: false, side: T.DoubleSide }); mts.push(mp); const gp = new T.PlaneGeometry(.236, .118); geos.push(gp); const pl = new T.Mesh(gp, mp);
        pl.position.set(.27, -.3317 + .017 * .581 - (inf.ojo ? inf.ojo[0] : 0), -.6488 + .017 * .814 - .002 + (inf.ojo ? inf.ojo[1] : 0));   /* .017 m por encima de la pantalla del modelo: tapa las 5 barritas en relieve */ pl.rotation.x = -(Math.PI / 2 - .95); pl.renderOrder = 3; pl.frustumCulled = false; G.add(pl);
        let ult = -9, vs = 0; const eq = [0, 0, 0, 0, 0, 0, 0, 0], hist = new Array(44).fill(0); let tH = 0, ener = [.62, .9, .75, 1];
        /* v52.12 · CUADRO DE MANDOS (Josep 13-12: «el panel no me vale»; ideas: cuadro de moto futurista con pantalla en marco biselado, y HUD con radar, anillos %, gráfica y barras):
           lienzo 512×256 (relación 2:1 como el plano) que se redibuja a ~15 Hz: marco biselado con luces ámbar y cian, radar con barrido y puntos, arco segmentado de velocidad con km/h grande,
           3 anillos de porcentaje, gráfica de velocidad en vivo, 4 barras de energía, aviso BOOST/BRAKE y ecualizador. Todo sale de la velocidad real (v), la aceleración (ac) y las bandas de la música (uB). */
        const RR = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.lineTo(a + w - r, b); x.lineTo(a + w, b + r); x.lineTo(a + w, b + h - r); x.lineTo(a + w - r, b + h); x.lineTo(a + r, b + h); x.lineTo(a, b + h - r); x.lineTo(a, b + r); x.closePath(); };
        const anillo = (x, cx, cy, r, f, col, txt, tt) => { x.lineWidth = 5; x.strokeStyle = '#0a3038'; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.stroke(); x.strokeStyle = col; x.beginPath(); x.arc(cx, cy, r, -1.5708, -1.5708 + 6.2832 * f); x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(127,243,255,.5)'; x.beginPath(); x.arc(cx, cy, r - 6, 0, 6.2832); x.stroke(); x.fillStyle = '#ffd23f'; x.font = 'bold 15px monospace'; x.textAlign = 'center'; x.fillText(txt, cx, cy + 5); x.fillStyle = '#7ff3ff'; x.font = '9px monospace'; x.fillText(tt, cx, cy + r + 13); };
        U.dash = (v, ac, uB, tm) => { if (Math.abs(tm - ult) < 1 / 15) return; const dt = Math.min(.3, Math.abs(tm - ult)); ult = tm; const kmh = Math.round(v * 3.6); vs += (v - vs) * .5; const f = Math.max(0, Math.min(1, vs / 31));
          if ((tH += dt) > .12) { tH = 0; hist.push(f); hist.shift(); }
          /* marco: metal oscuro con bisel, filete ámbar y esquinas cortadas */
          let g = F.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3a4256'); g.addColorStop(.5, '#141a28'); g.addColorStop(1, '#0a0e18'); F.fillStyle = g; F.fillRect(0, 0, 512, 256);
          F.strokeStyle = '#5b6685'; F.lineWidth = 2; RR(F, 3, 3, 506, 250, 26); F.stroke(); F.strokeStyle = 'rgba(255,170,40,.85)'; F.lineWidth = 2; RR(F, 10, 10, 492, 236, 22); F.stroke();
          /* luces laterales del cuadro: ámbar a la izquierda (estado), cian a la derecha */
          const pa = Math.floor(tm * 3) % 4; for (let i = 0; i < 4; i++) { F.fillStyle = i === pa ? '#ffd27a' : '#c47410'; F.beginPath(); F.arc(24, 70 + i * 34, 6, 0, 6.3); F.fill(); F.fillStyle = i === (pa + 2) % 4 ? '#c8fcff' : '#1d8ea0'; F.beginPath(); F.arc(488, 70 + i * 34, 6, 0, 6.3); F.fill(); }
          /* pantalla central */
          F.save(); RR(F, 40, 22, 432, 212, 18); F.clip(); F.fillStyle = '#02141b'; F.fillRect(0, 0, 512, 256); F.strokeStyle = 'rgba(56,230,255,.10)'; F.lineWidth = 1; for (let y = 22; y < 234; y += 6) { F.beginPath(); F.moveTo(40, y + .5); F.lineTo(472, y + .5); F.stroke(); }
          /* radar con barrido */
          const rx = 206, ry = 132, R0 = 66, sw = (tm * 1.6) % 6.2832; F.strokeStyle = 'rgba(56,230,255,.55)'; F.lineWidth = 1.5; for (let k = 1; k <= 3; k++) { F.beginPath(); F.arc(rx, ry, R0 * k / 3, 0, 6.3); F.stroke(); } F.beginPath(); F.moveTo(rx - R0, ry); F.lineTo(rx + R0, ry); F.moveTo(rx, ry - R0); F.lineTo(rx, ry + R0); F.stroke();
          for (let k = 0; k < 14; k++) { const a = sw - k * .05; F.fillStyle = 'rgba(56,255,200,' + (.32 - k * .022) + ')'; F.beginPath(); F.moveTo(rx, ry); F.arc(rx, ry, R0, a - .05, a); F.closePath(); F.fill(); }
          F.strokeStyle = '#9ffcff'; F.lineWidth = 2; F.beginPath(); F.moveTo(rx, ry); F.lineTo(rx + Math.cos(sw) * R0, ry + Math.sin(sw) * R0); F.stroke();
          for (let k = 0; k < 5; k++) { const a = k * 2.1 + Math.sin(tm * .4 + k) * .3, d = R0 * (.3 + .6 * ((k * .37 + tm * .05 * (1 + k % 2)) % 1)), da = ((sw - a) % 6.2832 + 6.2832) % 6.2832, br = Math.max(0, 1 - da / 3.2); F.fillStyle = k % 2 ? 'rgba(255,45,149,' + (.25 + br * .75) + ')' : 'rgba(255,210,63,' + (.25 + br * .75) + ')'; F.beginPath(); F.arc(rx + Math.cos(a) * d, ry + Math.sin(a) * d, 3.2, 0, 6.3); F.fill(); }
          F.fillStyle = '#fff'; F.beginPath(); F.moveTo(rx, ry - 6); F.lineTo(rx + 4, ry + 4); F.lineTo(rx - 4, ry + 4); F.closePath(); F.fill();
          /* arco segmentado de velocidad alrededor del radar (ámbar → rojo) */
          for (let i = 0; i < 20; i++) { const a = Math.PI * .72 + (Math.PI * 1.56) * i / 19, on = i / 19 <= f + .001; F.lineWidth = 7; F.strokeStyle = on ? (i > 15 ? '#ff2d4a' : i > 10 ? '#ffb020' : '#ffd23f') : '#16323a'; F.beginPath(); F.arc(rx, ry, R0 + 14, a - .06, a + .06); F.stroke(); }
          F.textAlign = 'center'; F.fillStyle = '#ffffff'; F.font = 'bold 34px monospace'; F.fillText(String(kmh), rx, 226); F.fillStyle = '#38e6ff'; F.font = '11px monospace'; F.fillText('KM/H', rx + 50, 226);
          /* anillos de porcentaje (izquierda) */
          anillo(F, 78, 56, 17, .87 - .1 * f, '#38e6ff', Math.round(87 - 10 * f) + '%', 'ENERG'); anillo(F, 78, 112, 17, .68 + .15 * Math.sin(tm * .5), '#ffd23f', Math.round(68 + 15 * Math.sin(tm * .5)) + '%', 'ESCUDO'); anillo(F, 78, 168, 17, .7 + uB.x * .2, '#ff2d95', Math.round(70 + uB.x * 20) + '%', 'ENLACE');
          /* gráfica de velocidad en vivo (arriba derecha) */
          F.strokeStyle = 'rgba(56,230,255,.22)'; F.lineWidth = 1; F.strokeRect(300, 34, 160, 58); for (let k = 1; k < 4; k++) { F.beginPath(); F.moveTo(300, 34 + k * 14.5); F.lineTo(460, 34 + k * 14.5); F.stroke(); }
          F.strokeStyle = '#9ffcff'; F.lineWidth = 2; F.beginPath(); hist.forEach((q, i) => { const px = 300 + i * 160 / 43, py = 90 - q * 52; i ? F.lineTo(px, py) : F.moveTo(px, py); }); F.stroke(); F.fillStyle = '#ffffff'; F.beginPath(); F.arc(460, 90 - hist[43] * 52, 3, 0, 6.3); F.fill(); F.fillStyle = '#7ff3ff'; F.font = '9px monospace'; F.textAlign = 'left'; F.fillText('VEL', 303, 44);
          /* barras de energía (ámbar) y ecualizador */
          for (let i = 0; i < 4; i++) { const tgt = [.55 + .4 * f, .9 - .2 * f, .6 + .3 * uB.y, 1 - .15 * uB.z][i]; ener[i] += (tgt - ener[i]) * .2; F.fillStyle = '#14302f'; F.fillRect(304 + i * 17, 104, 11, 44); F.fillStyle = i === 3 ? '#ffd23f' : '#d98a14'; F.fillRect(304 + i * 17, 148 - 44 * Math.min(1, ener[i]), 11, 44 * Math.min(1, ener[i])); }
          for (let i = 0; i < 8; i++) { const m = i < 3 ? uB.x : i < 6 ? uB.y : uB.z, al = Math.min(1, m * .9 + .15 + .25 * Math.abs(Math.sin(tm * (5 + i * 1.7) + i * 2.1))); eq[i] += (al - eq[i]) * .6; const h = 4 + eq[i] * 36; F.fillStyle = i % 2 ? '#ff2d95' : '#38e6ff'; F.fillRect(380 + i * 10, 150 - h, 7, h); }
          F.fillStyle = '#7ff3ff'; F.font = '10px monospace'; F.fillText('ONRIDE FM', 380, 162);
          /* aviso */
          const on = Math.floor(tm * 6) % 2 === 0; if (ac > 3 && on) { F.fillStyle = '#ffb020'; F.fillRect(300, 176, 160, 28); F.fillStyle = '#000'; F.font = 'bold 20px monospace'; F.textAlign = 'center'; F.fillText('>>> BOOST', 380, 198); } else if (ac < -3 && on) { F.fillStyle = '#ff2030'; F.fillRect(300, 176, 160, 28); F.fillStyle = '#fff'; F.font = 'bold 20px monospace'; F.textAlign = 'center'; F.fillText('!! BRAKE', 380, 198); } else { F.fillStyle = '#7ff3ff'; F.font = '14px monospace'; F.textAlign = 'center'; F.fillText('SYS OK ' + (Math.floor(tm * 2) % 2 ? '|' : ' '), 380, 198); }
          F.restore(); F.strokeStyle = 'rgba(56,230,255,.9)'; F.lineWidth = 2; RR(F, 40, 22, 432, 212, 18); F.stroke();
          tx.needsUpdate = true; };
        U.dash(0, 0, { x: 0, y: 0, z: 0 }, 0); }
      /* v52.2 · suspensión (SHRINK RALLY): U.susp([d0..d3]) = cuánto sube cada rueda respecto a la carrocería (m, + = comprime). Mueve rueda y eje, y estira o encoge el muelle. */
      { const ru = [0, 1, 2, 3].map(i => pz['rueda' + i]), mu = [0, 1, 2, 3].map(i => pz['muelle' + i]), ej = [pz.eje0, pz.eje1], LM = .79, y0 = ru.map(o => o ? o.position.y : 0), e0 = ej.map(o => o ? o.position.y : 0);
        if (ru[0] && mu[0]) U.susp = d => { for (let i = 0; i < 4; i++) { const k = Math.max(-.2, Math.min(.2, d[i])); ru[i].position.y = y0[i] + k; mu[i].scale.y = (LM - k) / LM; }
          ej.forEach((o, i) => { if (o) { o.position.y = e0[i] + (d[i * 2] + d[i * 2 + 1]) / 2; o.rotation.z = Math.atan2(d[i * 2 + 1] - d[i * 2], 2.10); } }); }; }
      U.quita = () => { if (G.parent) G.parent.remove(G); geos.forEach(g => g.dispose()); texs.forEach(x => x.dispose()); mts.forEach(m => m.dispose()); };
      return G; })(); }

  ORMUNDOS.vehiculo = vehiculo; ORMUNDOS.vehiculos = Object.keys(INFO); ORMUNDOS.dosFilas = Object.keys(INFO).filter(k => INFO[k].fila2);   /* ORMUNDOS.fila = 1 | 2 (o op.fila al montar el vehículo): fila en la que se sienta quien viaja */
})();
