/* OnRide · MICROCOASTER — montaña rusa de juguete que te encoge (v51.0, BETA)
   SHRINK RALLY: el monster truck nº 7 recorre la casa por un camino de plástico; cambia la escala del mundo en cada tramo (motor de tramos de este archivo; las zonas están en onride-shrinkrally*.js).
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('microcoaster', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Cómo se mueve: el mundo (W) se coloca con la inversa del asiento; el carrito y Mevi (C) van pegados a la cabeza.
   Escala: 1 cm de verdad = 1 m del mundo (×100). La mesa mide 240 × 160 m y está a 75 m del suelo de la cocina.
   El mundo de cada zona lo pone ORMUNDOS.microcoaster.zonas[id](ctx) (onride-microcoaster-desayuno.js…). */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const ID = 'microcoaster', VER = '53.59', TAU = Math.PI * 2, G = 9.81;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mz = (a, b, t) => a + (b - a) * t;
  const CFG = {
    espera: 1.2,        /* parado en la salida antes de arrancar */
    ojo: 1.25,          /* de los ojos al raíl */
    mesa: 0.16,         /* el raíl, por encima del mantel */
    borde: 120          /* x del borde de la mesa */
  };
  /* ---------- el recorrido del desayuno: [x, altura del raíl, z]. Sale junto al plato, sube por la espátula a lo alto de la caja de cereales,
     baja en picado, pasa junto a la tostadora y el charco de leche y acaba en el borde de la mesa (frenazo, suspense y salto al portal) ---------- */
  const E = CFG.mesa;
  const RUTA = [[72, E, 58], [40, E, 62], [8, E, 60], [-22, E, 56], [-40, 2.2, 52], [-56, 16, 46], [-70, 30.6, 40], [-82, 30.6, 34], [-92, 30.6, 28], [-104, 17, 16], [-108, 3, -2],
    [-100, E, -26], [-82, E, -46], [-56, E, -60], [-24, E, -64], [8, E, -62], [38, E, -54], [60, E, -40], [78, E, -24], [94, E, -10], [106, E, -2], [117.5, .9, 0]];
  const SALTO = [[123, -.6, 0], [129, -4.5, 0], [135, -12, 0], [140.5, -22, 0], [146, -34, 0], [151, -47, 0], [156, -60, 0]];   /* tras el borde: caída en picado hacia el portal, que espera abajo, con el suelo de la cocina al fondo */
  /* cada tramo del viaje: una zona (su mundo), su recorrido y cómo se mueve. Las zonas nuevas se añaden en ORMUNDOS.microcoaster.rutas[id] desde su archivo.
     op: espera (parado al salir), v0 (velocidad al salir de un portal), g (gravedad ×), lift (subida con cadena), bordeX (borde por x, si no: el último punto de la ruta),
     portalY (altura del portal tras el salto), suelo(x, y, z) (bajo la vía, para limitar el peralte), final (frena hasta parar en la estación), cola (s parado al final) */
  const DESAYUNO = { zona: 'desayuno', ruta: RUTA, salto: SALTO, op: { espera: CFG.espera, bordeX: CFG.borde - 2.4, portalY: -50, lift: true, suelo: (x, y) => Math.abs(y - 30.6) < .5 ? 30.3 : 0 } };

  /* ---------- utilidades ---------- */
  /* funde: une en una sola malla las piezas fijas de un grupo que comparten aspecto (mismo tipo de material, color, mapas y acabado), para gastar menos llamadas de dibujo. No toca lo que se mueve (excluye) ni lo que ya va instanciado. */
  function funde(T, raiz, excluye) { const fuera = new Set(excluye || []), mI = new T.Matrix4(), mR = new T.Matrix4(), nM = new T.Matrix3(), v = new T.Vector3(), por = new Map();
    const clave = m => [m.type, m.color && m.color.getHexString(), m.emissive && m.emissive.getHexString(), m.emissiveIntensity, m.map && m.map.uuid, m.normalMap && m.normalMap.uuid, m.roughnessMap && m.roughnessMap.uuid, m.roughness, m.metalness, m.side, m.transparent, m.opacity, m.clearcoat, m.envMapIntensity, m.alphaTest, m.depthWrite, m.blending, m.vertexColors, m.normalScale && m.normalScale.x, m.polygonOffset, m.polygonOffsetFactor, m.emissiveMap && m.emissiveMap.uuid, m.envMap && m.envMap.uuid, m.fog].join('|');
    raiz.updateMatrixWorld(true); mI.copy(raiz.matrixWorld).invert();
    (function recorre(o) { if (fuera.has(o)) return; o.children.slice().forEach(recorre);
      if (o === raiz || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent || (o.material.vertexColors && !o.geometry.attributes.color) || !o.visible || o.geometry.morphAttributes.position) return;
      const k = clave(o.material); if (!por.has(k)) por.set(k, []); por.get(k).push(o); })(raiz);
    let n0 = 0, n1 = 0; por.forEach(L => { n0 += L.length; if (L.length < 2) { n1++; return; } let nv = 0, ni = 0; L.forEach(o => { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
      const col = L[0].material.vertexColors ? new Float32Array(nv * 3) : null, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0, sombra = false, recibe = false;
      L.forEach(o => { mR.multiplyMatrices(mI, o.matrixWorld); nM.getNormalMatrix(mR); const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals(); const ga = g.attributes, n = ga.position.count;
        for (let i = 0; i < n; i++) { v.fromBufferAttribute(ga.position, i).applyMatrix4(mR); pos[(v0 + i) * 3] = v.x; pos[(v0 + i) * 3 + 1] = v.y; pos[(v0 + i) * 3 + 2] = v.z; v.fromBufferAttribute(ga.normal, i).applyMatrix3(nM).normalize(); nor[(v0 + i) * 3] = v.x; nor[(v0 + i) * 3 + 1] = v.y; nor[(v0 + i) * 3 + 2] = v.z; if (ga.uv) { uv[(v0 + i) * 2] = ga.uv.getX(i); uv[(v0 + i) * 2 + 1] = ga.uv.getY(i); } if (col) { col[(v0 + i) * 3] = ga.color.getX(i); col[(v0 + i) * 3 + 1] = ga.color.getY(i); col[(v0 + i) * 3 + 2] = ga.color.getZ(i); } }
        const flip = mR.determinant() < 0; if (g.index) { const ix = g.index; for (let i = 0; i < ix.count; i += 3) { idx[i0 + i] = ix.getX(i) + v0; idx[i0 + i + 1] = ix.getX(flip ? i + 2 : i + 1) + v0; idx[i0 + i + 2] = ix.getX(flip ? i + 1 : i + 2) + v0; } i0 += ix.count; }
        else { for (let i = 0; i < n; i += 3) { idx[i0 + i] = v0 + i; idx[i0 + i + 1] = v0 + (flip ? i + 2 : i + 1); idx[i0 + i + 2] = v0 + (flip ? i + 1 : i + 2); } i0 += n; }
        v0 += n; sombra = sombra || o.castShadow; recibe = recibe || o.receiveShadow; o.parent.remove(o); g.dispose(); });
      const gm = new T.BufferGeometry(); gm.setAttribute('position', new T.BufferAttribute(pos, 3)); gm.setAttribute('normal', new T.BufferAttribute(nor, 3)); gm.setAttribute('uv', new T.BufferAttribute(uv, 2)); gm.setIndex(new T.BufferAttribute(idx, 1)); if (col) gm.setAttribute('color', new T.BufferAttribute(col, 3)); gm.computeBoundingSphere();
      const fm = new T.Mesh(gm, L[0].material); fm.castShadow = sombra; fm.receiveShadow = recibe; fm.frustumCulled = L[0].frustumCulled; fm.name = 'fundida'; raiz.add(fm); n1++; });
    return [n0, n1]; }
  /* portal de escala (el mismo aro con remolino del desayuno, con los colores de cada zona): devuelve un grupo con avanza(tR) */
  function portal(X, c1, c2) { const { T, K, std, lienzo, tira } = X, G0 = new T.Group(); c1 = c1 || [1, .22, .68]; c2 = c2 || [.2, .82, 1];
    const hx = new T.Color(c1[0], c1[1], c1[2]).getHex(), v3 = a => 'vec3(' + a.map(x => x.toFixed(3)).join(',') + ')';
    const aro = new T.Mesh(new T.TorusGeometry(7, .9, 16, 64), std({ color: K(hx), emissive: K(hx), emissiveIntensity: 1.4, roughness: .3 })); G0.add(aro);
    const rem = new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, side: T.DoubleSide,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uT; void main(){ float a = vU.x * 6.2832, d = vU.y; float e = sin(a * 5. + d * 16. - uT * 6.) * .5 + .5; vec3 c = mix(' + v3(c1) + ', ' + v3(c2) + ', e); c *= .75 + .25 * sin(d * 40. - uT * 9.); c = mix(c, vec3(1.,.97,1.), smoothstep(.55, 1., d)); gl_FragColor = vec4(c, 1.); }' });
    const gT = new T.CylinderGeometry(.5, 6.7, 16, 64, 12, true); gT.rotateX(Math.PI / 2); gT.translate(0, 0, 8); G0.add(new T.Mesh(gT, rem));
    const cs = 'rgba(' + c1.map(x => Math.round(x * 255)).join(',');
    const halo = new T.Mesh(new T.PlaneGeometry(36, 36), new T.MeshBasicMaterial({ map: lienzo(T, 128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, w * .17, w / 2, h / 2, w / 2); g.addColorStop(0, cs + ',.95)'); g.addColorStop(.35, cs + ',.35)'); g.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, tira), transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    halo.position.z = .6; G0.add(halo); G0.scale.setScalar(1.2); G0.userData.avanza = tR => { rem.uniforms.uT.value = tR; aro.rotation.z = tR * .8; }; return G0; }
  const semilla = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function h2(ix, iz, s) { let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(s | 0, 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn(x, z, s) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    return mz(mz(h2(ix, iz, s), h2(ix + 1, iz, s), ux), mz(h2(ix, iz + 1, s), h2(ix + 1, iz + 1, s), ux), uz); }
  function fbm(x, z, s, o) { let v = 0, a = .5, f = 1, n = 0; for (let i = 0; i < (o || 4); i++) { v += a * vn(x * f, z * f, s + i * 17); n += a; a *= .5; f *= 2; } return v / n; }
  const lienzo = (T, w, h, f, tira, srgb) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv);
    if (srgb !== false && T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 8; if (tira) tira.push(t); return t; };
  /* mapa de normales a partir de una función de altura en [0,1) (se repite sin costura) */
  function normales(T, N, alto, fuerza, tira) { const H = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = alto(i / N, j / N);
    return lienzo(T, N, N, (x) => { const im = x.createImageData(N, N), d = im.data; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const dx = (H[j * N + (i + 1) % N] - H[j * N + (i - 1 + N) % N]) * fuerza, dy = (H[((j + 1) % N) * N + i] - H[((j - 1 + N) % N) * N + i]) * fuerza, l = Math.hypot(dx, dy, 1), k = (j * N + i) * 4;
        d[k] = (-dx / l * .5 + .5) * 255; d[k + 1] = (dy / l * .5 + .5) * 255; d[k + 2] = (1 / l * .5 + .5) * 255; d[k + 3] = 255; } x.putImageData(im, 0, 0); }, tira, false); }

  /* ---------- recorrido: curva, marcos y velocidad; el salto final va sin vía ---------- */
  function recorrido(T, def) { def = def || DESAYUNO; const op = def.op || {}, ruta = def.ruta, salto = def.salto || [], Gz = G * (op.g || 1), hay = salto.length > 0;
    const pts = ruta.concat(salto).map(p => new T.Vector3(p[0], p[1] + CFG.ojo, p[2]));
    const cur = new T.CatmullRomCurve3(pts, false, 'centripetal'); cur.arcLengthDivisions = 4000; const L = cur.getLength(), N = Math.round(L * 2), ds = L / N;
    const P = [], F = [], V = [], UP = new T.Vector3(0, 1, 0);
    for (let i = 0; i <= N; i++) { const u = i / N; P.push(cur.getPointAt(u)); F.push(cur.getTangentAt(u).normalize()); }
    let iBorde = N, iPortal = N;
    if (hay && op.bordeX != null) { for (let i = Math.floor(N * .5); i <= N; i++) if (P[i].x >= op.bordeX) { iBorde = i; break; } }
    else if (hay) { const q = pts[ruta.length - 1]; let m = 1e18; for (let i = Math.floor(N * .4); i <= N; i++) { const d = P[i].distanceToSquared(q); if (d < m) { m = d; iBorde = i; } } }
    if (hay) for (let i = iBorde; i <= N; i++) if (P[i].y - CFG.ojo <= (op.portalY != null ? op.portalY : -50)) { iPortal = i; break; }   /* el portal espera abajo */
    let iTop = 0; for (let i = 0; i < N * (op.topFrac || .35); i++) if (P[i].y > P[iTop].y) iTop = i;
    let iLift = 0; for (let i = 0; i < iTop; i++) if (P[i].y > P[0].y + .6) { iLift = i; break; }
    const hTop = P[iTop].y, v0 = op.v0 || 0, lift = op.lift !== false && !op.energia;
    /* modelo de energía (zonas nuevas): sale del portal a v0, la gravedad acelera, el roce frena, vmax limita (frenos de la vía) y la cadena sube a velocidad fija */
    let iCad = [-1, -1]; if (op.energia && op.cadena) { const ir = []; let j0 = 0; op.cadena.forEach(k => { const q = pts[k]; let m = 1e18, b = j0; for (let i = j0; i <= N; i++) { const d = P[i].distanceToSquared(q); if (d < m) { m = d; b = i; } } ir.push(b); j0 = b; }); iCad = ir; }
    let En = v0 * v0 / 2 + Gz * P[0].y;
    for (let i = 0; i <= N; i++) { const s = i * ds; let v;
      if (op.energia) { if (i >= iCad[0] && i <= iCad[1]) { v = op.vCadena || 7; En = v * v / 2 + Gz * P[i].y; }
        else { if (i) En -= Gz * (op.roz != null ? op.roz : .016) * ds; v = Math.sqrt(Math.max((op.vmin || 4) ** 2, 2 * (En - Gz * P[i].y))); const vm = typeof op.vmax === 'function' ? op.vmax(P[i], i * ds) : op.vmax; if (vm && v > vm) { v = vm; En = v * v / 2 + Gz * P[i].y; } } }
      else
 if (lift && i < iLift) v = mz(3, 9, ss(0, 30, s));                       /* salida: rueda llana hasta la subida */
      else if (lift && i <= iTop) v = 9;                                     /* cadena */
      else if (lift) { const roz = (s - iTop * ds) * .016; v = Math.sqrt(Math.max(16, 2 * Gz * (hTop - P[i].y) + 18 - 2 * Gz * roz)); }
      else { const roz = s * .016; v = Math.sqrt(Math.max(16 * (op.g || 1), v0 * v0 + 2 * Gz * (P[0].y - P[i].y) - 2 * Gz * roz)); }   /* sin cadena: sale del portal lanzado y sigue por gravedad */
      if (hay && i < iBorde) { const d = (iBorde - i) * ds; v = Math.min(v, 2.6 + d * .75); }   /* frenada hasta el borde (corta: sin recta muerta antes del salto) */
      else if (hay) v = mz(12, 34, ss(0, 4, (i - iBorde) * ds)) * Math.sqrt(op.g || 1);          /* el salto: arranca despacio desde el borde y acelera al caer */
      if (op.final) { const d = (N - i) * ds; v = Math.min(v, .7 + d * .42); }   /* llegada: frena hasta parar en la estación */
      V.push(Math.max(op.final ? .6 : 1.2, v)); }
    /* peralte suave */
    const ban = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const a = F[Math.max(0, i - 3)], b = F[Math.min(N, i + 3)], k = b.clone().sub(a).divideScalar(6 * ds), sd = new T.Vector3().crossVectors(F[i], UP).normalize();
      ban[i] = cl(Math.atan(V[i] * V[i] * k.dot(sd) / Gz), -.7, .7) * .4; }
    const ban2 = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { let s = 0, n = 0; for (let j = -14; j <= 14; j++) { const q = i + j; if (q >= 0 && q <= N) { s += ban[q]; n++; } } ban2[i] = hay && i >= iBorde ? 0 : s / n;
      /* la vía mide 7,4 m de ancho: el peralte no puede hundir el carril bajo en el mantel ni en la caja de cereales */
      const y = P[i].y - CFG.ojo, suelo = op.suelo ? op.suelo(P[i].x, y, P[i].z) : 0, lim = Math.asin(cl((y - suelo - .35) / 3.8, 0, 1)); ban2[i] = cl(ban2[i], -lim, lim); }
    /* tiempo: espera en la salida, parada en el borde (suspense) y cámara lenta en lo alto del salto */
    const ESPERA_BORDE = hay ? (op.esperaBorde != null ? op.esperaBorde : 1.4) : 0, tAc = new Float32Array(N + 2); tAc[0] = op.espera || 0;
    for (let i = 0; i < N; i++) { let dt = ds / V[i]; if (i === iBorde) dt += ESPERA_BORDE; tAc[i + 1] = tAc[i] + dt; }
    const dur = hay ? tAc[iPortal] + .25 : tAc[N] + (op.cola || 0);   /* acaba en blanco justo al cruzar el portal (sin tiempo muerto); el último tramo, parado en la estación */
    const sDe = t => { if (t <= tAc[0]) return 0; if (t >= tAc[N]) return N * ds; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (tAc[m] <= t) a = m; else b = m; } return (a + cl((t - tAc[a]) / Math.max(1e-6, tAc[a + 1] - tAc[a]), 0, 1)) * ds; };
    const tDe = s => { const f = cl(s / ds, 0, N), i = Math.floor(f); return mz(tAc[i], tAc[Math.min(N, i + 1)], f - i); };
    const marco = (s, o) => { const f = cl(s / ds, 0, N - 1e-4), i = Math.floor(f), k = f - i; o.p.copy(P[i]).lerp(P[i + 1], k); o.f.copy(F[i]).lerp(F[i + 1], k).normalize(); o.ban = mz(ban2[i], ban2[i + 1], k); o.v = mz(V[i], V[i + 1], k);
      o.l.crossVectors(UP, o.f).normalize(); o.u.crossVectors(o.f, o.l).normalize(); return o; };   /* l = izquierda */
    /* punto a lateral `lat` (positivo = derecha) y altura `alt` sobre el raíl, en la distancia s */
    const en = (s, lat, alt, out, peralte) => { const f = cl(s / ds, 0, N - 1e-4), i = Math.floor(f), k = f - i, p = (out || new T.Vector3()).copy(P[i]).lerp(P[i + 1], k), fw = F[i].clone().lerp(F[i + 1], k).normalize(), r = new T.Vector3().crossVectors(fw, UP).normalize();
      if (!peralte) return p.addScaledVector(r, lat).setY(p.y - CFG.ojo + (alt || 0));
      const b = mz(ban2[i], ban2[i + 1], k), u = new T.Vector3().crossVectors(r, fw).normalize(); r.applyAxisAngle(fw, b); u.applyAxisAngle(fw, b); p.y -= CFG.ojo; return p.addScaledVector(r, lat).addScaledVector(u, alt || 0); };   /* peralte: sobre el plano inclinado de la vía (obstáculos en los carriles) */
    const rumbo = s => { const f = cl(s / ds, 0, N - 1e-4), i = Math.floor(f); return Math.atan2(-F[i].x, -F[i].z); };
    /* distancia en planta al tramo con vía (para no poner nada encima) */
    const cerca = (x, z) => { let m = 1e18; for (let i = 0; i < (hay ? iBorde : N); i += 2) { const dx = P[i].x - x, dz = P[i].z - z, d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };
    return { cur, L, N, ds, P, F, V, ban: ban2, tAc, dur, sDe, tDe, marco, en, rumbo, cerca, iBorde, iPortal, iTop, iLift, sBorde: iBorde * ds, sPortal: iPortal * ds, sTop: iTop * ds, sLift: lift ? iLift * ds : iCad[0] >= 0 ? iCad[0] * ds : -1, sTopC: lift ? iTop * ds : iCad[1] * ds, salto: hay, def }; }

  /* ---------- reflejos: una cocina luminosa pintada (ventana, paredes crema, suelo de baldosas) para el cromo ---------- */
  function reflejos(T, R, tira) { if (!R) return null; let pm = null, rt = null; const xr = R.xr && R.xr.enabled;
    try { const t = lienzo(T, 1024, 512, (x, w, h) => { let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fffaf0'); g.addColorStop(.3, '#f6e4c8'); g.addColorStop(.46, '#e0c49e'); g.addColorStop(.5, '#4a3a30'); g.addColorStop(.56, '#2f4f80'); g.addColorStop(.7, '#5a4a40'); g.addColorStop(1, '#2a221c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = 'rgba(255,240,200,.6)'; x.fillRect(w * .5, h * .14, w * .2, h * .3); x.fillStyle = '#ffffff'; x.fillRect(w * .52, h * .16, w * .16, h * .26);
        x.fillStyle = 'rgba(70,45,30,.75)'; x.fillRect(w * .05, h * .3, w * .3, h * .18); x.fillRect(w * .76, h * .26, w * .18, h * .22); x.fillStyle = 'rgba(40,90,80,.8)'; x.fillRect(w * .4, h * .36, w * .06, h * .12);
        for (let i = 0; i < 160; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i % 2) && (j % 2) ? 'rgba(250,246,236,.45)' : (i % 2) || (j % 2) ? 'rgba(150,175,215,.25)' : 'rgba(40,80,150,.1)'; x.fillRect(i * w / 160, h * .5 + j * h / 64, w / 160, h / 64); }
        for (let i = 0; i < 32; i++) for (let j = 0; j < 6; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'; x.fillRect(i * w / 32, h * .56 + j * h / 13, w / 32, h / 13); } }, tira);
      t.mapping = T.EquirectangularReflectionMapping; if (R.xr) R.xr.enabled = false; pm = new T.PMREMGenerator(R); rt = pm.fromEquirectangular(t); }
    catch (e) { console.warn('MICROCOASTER reflejos', e); }
    if (R.xr) R.xr.enabled = xr; if (pm) pm.dispose(); if (rt) tira.push(rt); return rt ? rt.texture : null; }

  /* ---------- monta ---------- */
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', tira = [];
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const W = new T.Group(); W.matrixAutoUpdate = false; S.add(W); const C = new T.Group(); S.add(C);
    const fondoAntes = S.background, envAntes = S.environment, nieblaAntes = S.fog;
    const env = reflejos(T, op.R, tira); if (env) S.environment = env;
    /* sombras del sol de la ventana: solo fuera de las gafas (en ellas se quedan las sombras de contacto pintadas) */
    const RR = op.R, somb0 = RR ? { en: RR.shadowMap.enabled, ti: RR.shadowMap.type } : null, sombras = !!(RR && !(RR.xr && RR.xr.isPresenting) && !op.sinSombras);
    if (sombras) { RR.shadowMap.enabled = true; RR.shadowMap.type = T.PCFSoftShadowMap; RR.shadowMap.needsUpdate = true; }
    const std = o => new T.MeshStandardMaterial(Object.assign({ envMap: env, envMapIntensity: .5, roughness: .7 }, o));
    let pausa = false, acabado = false, fin = false, tt = 0, tReloj = 0, yaw = 0, MV = null, MS = null;
    /* los tramos: cada zona en su grupo, separado de las demás (solo se ve la del tramo en curso); la vuelta a la estación reutiliza el mundo del desayuno */
    const MC = ORMUNDOS.microcoaster, RALLY = MC.rally || null, DEFS = RALLY ? RALLY.defs.slice() : [DESAYUNO].concat(MC.orden.map(id => MC.rutas[id]).filter(d => d && MC.zonas[d.zona]));
    if (RALLY) CFG.ojo = RALLY.ojo || CFG.ojo;   /* el camión va más alto: ojos a 2,1 m del camino */
    if (DEFS.length > 1 && MC.vuelta) DEFS.push(MC.vuelta);   /* v52.2 · modo SHRINK RALLY: la lista de tramos la da MC.rally (onride-shrinkrally.js) */   /* sin más zonas, el viaje acaba en el portal como en la v51.0 */
    /* modelos GLB para las zonas (CC0), cargados una vez por montaje: glb(url) → promesa de { nombre: malla } */
    const GLBS = {}, libGLB = () => { const carga = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = raiz + src; sc.onload = ok; sc.onerror = () => ko(new Error(src)); document.head.appendChild(sc); });
      return carga('lib/meshopt.js', () => window.MeshoptDecoder).catch(() => {}).then(() => carga('lib/gltf.js', () => T.GLTFLoader)); };
    const glb = url => GLBS[url] || (GLBS[url] = libGLB().then(() => new Promise(ok => { const L = new T.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
      L.load(raiz + url, g => { const mapa = {}, ya = new Set(); g.scene.traverse(q => { if (!q.isMesh) return; mapa[q.name] = q; const m = q.material; if (m && !ya.has(m)) { ya.add(m); ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach(k => { if (m[k]) tira.push(m[k]); }); tira.push(m); m.envMap = env; m.envMapIntensity = .55; } tira.push(q.geometry); });
        ok(fin ? {} : mapa); }, undefined, e => { console.warn('MICROCOASTER · GLB', url, e); ok({}); }); })).catch(e => { console.warn('MICROCOASTER · cargador GLB', e); return {}; }));
    const TR = []; let tAcum = 0;
    DEFS.forEach((def, k) => { const R = recorrido(T, def), de = def.de != null ? TR[def.de] : null, Wz = de ? de.Wz : new T.Group(); if (!de) { if (def.pos) Wz.position.fromArray(def.pos); W.add(Wz); }
      const VIA = new T.Group(); Wz.add(VIA); VIA.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); if (VIA.userData.espina) VIA.userData.espina.castShadow = false;
      const ctx = { T, K, W: Wz, C, S, R, ren: op.R, env, std, tira, raiz, lienzo, normales, fbm, vn, semilla, ss, cl, mz, CFG, op, via: VIA, sombras, util: { funde, portal }, tramo: k, def, glb };
      let Z = null; try { Z = de ? (de.Z.vuelta ? de.Z.vuelta(ctx) : null) : (MC.zonas[def.zona] || (() => null))(ctx); } catch (e) { console.warn('MICROCOASTER · zona', def.zona, e); }
      Z = Z || { avanza() {}, quita() {}, obstaculos: [] }; if (!Z.avanza) Z.avanza = () => {};
      const fondo = de ? de.fondo : S.background, niebla = de ? de.niebla : S.fog;
      TR.push({ R, Z, Wz, VIA, def, t0: tAcum, dur: R.dur, fondo, niebla, off: Wz.position.clone(), de: !!de }); tAcum += R.dur; });
    const DUR = tAcum; let TI = -1, R = TR[0].R, Z = TR[0].Z;
    const activa = k => { if (k === TI) return; TI = k; const t = TR[k]; R = t.R; Z = t.Z; sPrev = 0; if (SN && k > 0 && RALLY) SN.fx('pop', 0); TR.forEach(q => { q.Wz.visible = q.Wz === t.Wz; }); S.background = t.fondo; S.fog = t.niebla; };
    const tramoDe = t => { for (let k = TR.length - 1; k > 0; k--) if (t >= TR[k].t0) return k; return 0; };
    /* que cada mundo compile sus materiales al montar (si no, el primer fotograma de cada zona se atasca) */
    if (op.R && op.cam && TR.length > 1) { const vis = TR.map(q => q.Wz.visible); try { TR.forEach(q => { if (q.de) return; TR.forEach(w => { w.Wz.visible = w.Wz === q.Wz; }); S.background = q.fondo; S.fog = q.niebla; op.R.compile(S, op.cam); }); } catch (e) { console.warn('MICROCOASTER · compila', e); } TR.forEach((q, i) => { q.Wz.visible = vis[i]; }); }
    /* el carrito: el eje sobre el carril y los ojos a la derecha (x +.27), como en todos los viajes */
    const POD = new T.Group(); POD.position.x = -.27; C.add(POD);
    /* v52.2 · SHRINK RALLY: en vez del carrito va el camión nº 7 (GLB). Hasta que carga, un grupo vacío con los mismos datos de asiento; el camión cuelga de C como el vehículo de CYBERTRIP (eje a −.27) */
    let VEH = null, OX = .27;
    if (RALLY) { POD.userData = { ruedas: [], llave: { rotation: { z: 0 } }, mevi: { x: -.27, esc: .7 }, asiento: -.69, agarre: { y: -.4, z: .3 } };
      if (typeof ORMUNDOS.vehiculo === 'function') ORMUNDOS.vehiculo(T, RALLY.vehiculo || 'shrinkrally', { raiz, R: op.R, envInt: .6 }).then(g => { if (!g || !g.isObject3D) return; if (fin) { g.userData.quita(); return; } VEH = g; OX = g.userData.ojo.x; g.position.x = -OX; C.add(g); sienta(); }).catch(e => console.warn('SHRINK RALLY · camión', e)); }
    /* al cruzar el portal todo se funde a blanco (velo pegado a los ojos) */
    const VELO = new T.Mesh(new T.SphereGeometry(.6, 16, 10), new T.MeshBasicMaterial({ color: K(0xfff6fb), side: T.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); VELO.renderOrder = 999; VELO.visible = false; C.add(VELO);
    /* sin luces propias en el carrito: lo que se añade a C ilumina también el mundo y lo aplanaba; lo alumbran el sol y el cielo de la cocina */
    /* Mevi a tu izquierda, agarrada a la barra */
    const sienta = () => { if (!MV || MS || fin) return;
      if (RALLY) { if (!VEH) return; const u = VEH.userData; try { if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); } catch (e) { MS = null; } return; }
      if (ORMUNDOS.sientaMevi) MS = ORMUNDOS.sientaMevi(T, C, MV, { x: POD.position.x + POD.userData.mevi.x, esc: POD.userData.mevi.esc, asiento: POD.userData.asiento, barra: { y: POD.userData.agarre.y, z: POD.userData.agarre.z } }); };
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) { m.quita(); return; } m.gira(Math.PI); sienta(); }).catch(() => {});
    const CAR = { obj: 0, x: 0, vx: 0, tMan: 0 };   /* un solo camino: el camión va siempre centrado */
    /* reloj como un vídeo */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => acabado }, duration: { get: () => DUR }, readyState: { get: () => 4 },
      currentTime: { get: () => tt, set: v => { tt = cl(v, 0, DUR); acabado = false; TR.forEach(q => { if (q.Z.reinicia) q.Z.reinicia(tt - q.t0); }); } } });
    ctrl.play = () => { if (fin) return Promise.resolve(); pausa = false; if (SN) SN.pausa(false); else if (!op.mudo) SN = sonido(raiz); return Promise.resolve(); }; ctrl.pause = () => { pausa = true; if (SN) SN.pausa(true); };
    const panDe = p => { v3.copy(p).sub(o.p); const dd = v3.length() || 1; return -v3.dot(o.l) / dd; }; TR.forEach(q => { q.Z.son = (n, p, vol) => { if (SN && !pausa && q.Z === Z) SN.fx(n, p ? panDe(p) : 0, vol); }; }); let SN = null, sPrev = 0, tClac = 0, tAud = 0;
    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), rz = new T.Matrix4(), rx = new T.Matrix4(), pv = new T.Matrix4(), o = { p: new T.Vector3(), f: new T.Vector3(), l: new T.Vector3(), u: new T.Vector3(), ban: 0, v: 0 }, rr = new T.Vector3(), rB = new T.Vector3(), uB = new T.Vector3(), q0 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3();
    const est = { s: 0, v: 0, x: 0, salto: 0, borde: 0 };
    /* v52.2 · camión: gira las ruedas y mueve la suspensión (muelle con amortiguador por rueda). Empuja la curvatura vertical de la ruta (valles comprimen, crestas alivian), el aire estira del todo y el firme da pequeños golpes */
    const SU = { x: [0, 0, 0, 0], v: [0, 0, 0, 0], ph: [0, 1.7, 3.1, 4.4] };
    const camion = (dt, s) => { const U = VEH.userData; U.avanza(dt, est.v); if (!U.susp || !(dt > 0)) return; const h = Math.min(dt, .04), th = q => Math.asin(cl(R.F[cl(Math.round(q / R.ds), 0, R.N)].y, -1, 1));
      const k = (th(s + 3) - th(s - 3)) / 6, aire = Z.aire ? Z.aire(s) : 0, base = cl(est.v * est.v * k / G * .14, -.2, .2) * (1 - aire) - .2 * aire, rug = (1 - aire) * cl(est.v / 9, 0, 1) * .014;
      for (let i = 0; i < 4; i++) { const tg = base + rug * Math.sin(tReloj * (9 + est.v * .8) + SU.ph[i]), a = -170 * (SU.x[i] - tg) - 15 * SU.v[i]; SU.v[i] += a * h; SU.x[i] += SU.v[i] * h; }
      U.susp(SU.x); };
    /* el globo de la estación: al volver, el pequeño del andén se lo da a Mevi (sube flotando de su mano a la de ella); si se rebobina, vuelve a él */
    const GL = { est: null, h: null, g: null, p0: new T.Vector3(), m: new T.Vector3(), pm: new T.Vector3(), hilo: null, busca: 0 }, tDa = DUR - 4.6;
    const globoMevi = t => { if (TR.length < 2) return; if (!GL.est) { if ((GL.busca = (GL.busca + 1) % 30) !== 1) return; GL.est = W.children.find(q => q.userData && q.userData.hijo) || null; if (!GL.est) return; }
      const xm = POD.position.x + POD.userData.mevi.x, mano = GL.m.set(xm + .12, -.34, -.32);
      C.updateMatrixWorld(); GL.est.userData.mevi = C.localToWorld(GL.pm.set(xm, .05, -.1));
      if (t >= tDa && !GL.g) { const h = GL.est.userData.hijo; if (!h || !h.globo) return; GL.h = h; GL.g = h.globo; h.globo = null; GL.g.hilo.visible = false; C.attach(GL.g.g); GL.p0.copy(GL.g.g.position);
        if (!GL.hilo) { GL.hilo = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: 0xffffff })); GL.hilo.frustumCulled = false; C.add(GL.hilo); } GL.hilo.visible = true; }
      else if (t < tDa && GL.g) { GL.h.raiz.attach(GL.g.g); GL.g.hilo.visible = true; GL.h.globo = GL.g; GL.g = null; if (GL.hilo) GL.hilo.visible = false; return; }
      if (!GL.g) return; const u = ss(tDa, tDa + 1.5, t), b = GL.g.g.position, k = t - tDa;
      b.set(xm - .08 + Math.sin(k * 1.3) * .05 * u, .5 + Math.sin(k * 1.9) * .03 * u, -.75).lerp(GL.p0, 1 - u); b.y += Math.sin(u * Math.PI) * .4;
      const pa = GL.hilo.geometry.attributes.position, d = 1 - u; pa.setXYZ(0, mano.x + (b.x - mano.x) * d, mano.y + (b.y - .2 - mano.y) * d, mano.z + (b.z - mano.z) * d); pa.setXYZ(1, b.x, b.y - .2, b.z); pa.needsUpdate = true; };
    const M = { ctrl, dur: DUR, cfg: CFG, est, car: CAR, pod: POD, tramos: TR, get R() { return R; }, get zona() { return Z; }, get tramo() { return TI; },
      avanza(dt, B) { if (fin) return; tReloj += dt; const corre = !pausa && !acabado;
        if (corre) { const dtLento = dt * (R.salto ? 1 - .55 * ss(R.sBorde + 1, R.sBorde + 4, est.s) * (1 - ss(R.sBorde + 14, R.sBorde + 20, est.s)) : 1); tt += dtLento; /* cámara lenta (bullet time) en lo alto del salto */ if (tt >= DUR) { tt = DUR; acabado = true; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        activa(tramoDe(tt)); const TRk = TR[TI], tl = tt - TRk.t0;   /* tl: el reloj del tramo en curso */
        const s = R.sDe(tl); R.marco(s, o); est.s = s; est.tramo = TI; est.v = tl <= R.tAc[0] && TI === 0 ? 0 : o.v; est.salto = R.salto && s > R.sBorde + 1.6 ? 1 : 0; est.borde = R.salto && tl > R.tDe(R.sBorde) - .1 && tl < R.tAc[R.iBorde + 1] ? 1 : 0;
        est.x = CAR.x;
        /* asiento: punto del raíl + desplazamiento lateral, con peralte y un poco de inclinación al cambiar de carril */
        rr.copy(o.l).negate(); const fw = v3.copy(o.f), up = v4.crossVectors(rr, fw).normalize();
        /* el carril se separa por el plano peraltado de la vía (si no, en curva el carrito atraviesa los raíles) */
        rB.copy(rr).applyAxisAngle(fw, o.ban); uB.copy(up).applyAxisAngle(fw, o.ban); q0.copy(o.p); q0.y -= CFG.ojo; q0.addScaledVector(rB, CAR.x).addScaledVector(uB, CFG.ojo);
        mt.makeBasis(rr, up, fw.clone().negate()); mt.setPosition(v5.copy(q0).add(TRk.off)); rz.makeRotationZ(-o.ban - CAR.vx * .012 - (Z.balanceo ? Z.balanceo(s, tl) : 0)); ry.makeRotationY(-yaw);
        /* en el borde el carrito se asoma: cabecea hacia delante para que veas el vacío y el portal abajo */
        const tB = R.salto ? R.tDe(R.sBorde) : 1e9, cab = Math.asin(cl(o.f.y, -1, 1)), asoma = Math.min(0, -(R.def.op.asoma || .85) - .2 * ss(R.sBorde, R.sBorde + 25, s) - Math.min(0, s > R.sBorde ? cab : 0)) * ss(tB, tB + .9, tl);   /* tras el borde sigue mirando abajo: la vía del salto cabecea menos que el asomo y la cámara no se endereza */ rx.makeRotationX(asoma); if (asoma) { pv.makeTranslation(0, -1.25, -1.1); rx.premultiply(pv); pv.makeTranslation(0, 1.25, 1.1); rx.multiply(pv); }   /* gira sobre las ruedas delanteras, apoyadas en el borde: la cola se levanta y el morro no se mete en la vía */
        mr.copy(mt).multiply(rz).multiply(rx).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; C.rotation.y = yaw;
        { const U2 = C.userData; if (!U2.mE) { U2.mE = []; C.traverse(q => { const m = q.material; if (m && m.isMeshPhysicalMaterial && m.emissiveMap && !U2.mE.includes(m)) U2.mE.push(m); }); } const k = .32 * ss(tB, tB + .9, tl); U2.mE.forEach(m => { m.emissiveIntensity = k; }); }   /* al asomarse y caer, el morro mira al suelo y se apagaba: la chapa conserva su rojo */
        { const tp = R.salto ? R.tDe(R.sPortal) : (R.def.op.velo ? R.dur : 1e9), a = Math.max(ss(tp - .55, tp - .02, tl), TI > 0 ? 1 - ss(.05, .9, tl) : 0); VELO.visible = a > 0; VELO.material.opacity = a; }   /* fundido a blanco de ~1,4 s al cruzar el portal; al salir del siguiente, se aclara */
        /* vibra al rodar, las ruedas giran y la llave da vueltas */
        const U = POD.userData; if (VEH) camion(dt, s);
        if (MV) { MV.avanza(dt); if (MS && MS.ok) { MS.inclina = o.ban * .4; MS.posa(dt); } }
        globoMevi(tt);
        if (U.relojes) U.relojes(est.v, Z.escala || 100);
        Z.avanza(dt, tReloj, tl, est, o, corre, q0);
        /* sonido del viaje: marcha, cadena de la subida, roces con los obstáculos, caída, leche, borde y portal */
        if (SN && corre && dt > 0) { const cad = R.sLift >= 0 && s > R.sLift && s < R.sTopC, aut = (tAud -= dt) < 0; if (aut) { tAud = .066; SN.marcha(est.v, est.salto || (Z.aire ? Z.aire(s) > .5 : 0), cad, Z.superficie ? Z.superficie(s) : 'plastico'); } if (cad && (tClac -= dt * est.v) < 0) { tClac = .9; SN.clac(-.1); }
          const pasa = x => sPrev < x && s >= x; if (RALLY && !est.salto && Math.floor(s / 6) !== Math.floor(sPrev / 6) && (!Z.superficie || Z.superficie(s) === 'plastico')) SN.fx('junta', 0); if (RALLY && Z.aire) { const a1 = Z.aire(s) > .5, a0 = Z.aire(sPrev) > .5; if (a0 && !a1) SN.fx('aterriza'); if (!a0 && a1) SN.fx('boing'); } if (R.sLift >= 0 && pasa(R.sTopC + 2)) SN.fx('caida'); if (R.salto && pasa(R.sBorde - 1)) SN.fx('borde'); if (R.salto && pasa(R.sPortal - 8)) SN.fx('portal'); if (Z.pasa) Z.pasa(sPrev, s, SN); if (Z.charco && pasa(Z.charco.s0 + 4)) SN.fx('leche', 0);
          if (aut) SN.mosca(Z.zumbido ? Z.zumbido.v : 0, Z.zumbido ? panDe(Z.zumbido.p) : 0); }
        sPrev = s; },
      recentra(a) { yaw = a; },
      quita() { fin = true; if (SN) SN.para(); SN = null; TR.forEach(q => { if (q.Z.quita) try { q.Z.quita(); } catch (e) {} }); if (MV) MV.quita(); S.remove(W, C); if (somb0) { RR.shadowMap.enabled = somb0.en; RR.shadowMap.type = somb0.ti; RR.shadowMap.needsUpdate = true; } S.background = fondoAntes || null; S.environment = envAntes || null; S.fog = nieblaAntes || null;
        const ya = new Set(); [W, C].forEach(G0 => G0.traverse(q => { if (q.isInstancedMesh) q.dispose(); if (q.geometry && !ya.has(q.geometry)) { ya.add(q.geometry); q.geometry.dispose(); } if (q.material) [].concat(q.material).forEach(m => { if (!ya.has(m)) { ya.add(m); m.dispose(); } }); }));
        tira.forEach(t => { try { t.dispose(); } catch (e) {} }); } };
    M.avanza(0, null); return M; }

  /* ---------- sonido: rodadura de hojalata, viento, cadena de la subida, mosca y golpes; grabaciones de la biblioteca común (packs/comun/fx) y síntesis.
     Sale por el bus común de OnRide (ORBUS: grupo «viaje», por debajo de la música). ---------- */
  function sonido(raiz) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; let A; try { A = new AC(); } catch (e) { return null; }
    const sal = A.createGain(); sal.gain.value = 0; sal.connect(A.destination); sal.gain.setTargetAtTime(1, A.currentTime, .3);
    const buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const pan = (g, p) => { if (!A.createStereoPanner) return g; const q = A.createStereoPanner(); q.pan.value = cl(p || 0, -1, 1); g.connect(q); return q; };
    const capa = (tipo, f, Q) => { const s = A.createBufferSource(), fi = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; s.loop = true; fi.type = tipo; fi.frequency.value = f; fi.Q.value = Q || .7; g.gain.value = 0; s.connect(fi); fi.connect(g); g.connect(sal); s.start(0, Math.random()); return { g, f: fi }; };
    const rod = capa('lowpass', 160, .8), vie = capa('bandpass', 600, .6);
    /* zumbido de la mosca: sierra con vibrato rápido, filtrada */
    const zo = A.createOscillator(), zl = A.createOscillator(), zlg = A.createGain(), zf = A.createBiquadFilter(), zg = A.createGain(); zo.type = 'sawtooth'; zo.frequency.value = 205; zl.frequency.value = 23; zlg.gain.value = 14; zl.connect(zlg); zlg.connect(zo.frequency); zf.type = 'bandpass'; zf.frequency.value = 900; zf.Q.value = 1.4; zg.gain.value = 0; zo.connect(zf); zf.connect(zg); const zp = pan(zg, 0); zp.connect(sal); zo.start(); zl.start();
    const MU = {}, FX = (raiz || '../') + 'packs/comun/fx/'; [['pop', 'pop-grave.mp3'], ['cae', 'caja-1.mp3'], ['cruje', 'hueso-cruje.mp3'], ['whoosh', 'whoosh-scifi.mp3'], ['portal', 'portal.mp3'], ['chof', 'splat.mp3'], ['sorpresa', 'sorpresa.mp3'], ['ooh', 'ooh.mp3'], ['metal', 'aro-metal.mp3'], ['madera', 'puerta-madera.mp3'], ['cuac', 'pato-cuac.mp3'], ['trampa', 'trampa.mp3'], ['hoja', 'carta-1.mp3'], ['clic', 'ruleta-clic.mp3'], ['magia', 'magia-acierto.mp3']]
      .forEach(q => fetch(FX + q[1]).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { MU[q[0]] = b; }).catch(() => {}));
    const toca = (n, vol, p, vel) => { const b = MU[n]; if (!b || A.state !== 'running') return false; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = vel || 1; g.gain.value = vol; s.connect(g); pan(g, p).connect(sal); s.start(); return true; };
    const nota = (f, vol, dur, tipo, f2, p) => { if (A.state !== 'running') return; const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); pan(g, p).connect(sal); o.start(t); o.stop(t + dur + .05); };
    const clic = (vol, p) => { if (A.state !== 'running') return; const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 3; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05); s.connect(f); f.connect(g); pan(g, p).connect(sal); s.start(t, Math.random()); s.stop(t + .07); };
    const SN = { A,
      /* sup = superficie bajo las ruedas: 'plastico' (camino naranja: zumbido seco), 'tierra' (grava y grumos: más grave y ruidoso), 'madera' (puente: hueco) o 'cinta' (cinta métrica: sedoso) */
      marcha(v, aire, cadena, sup) { const n = A.currentTime, k = cl(v / 12, 0, 1), P = { plastico: [.07, .22, 110, 260, .012, 1], tierra: [.13, .3, 150, 330, .05, 2.2], madera: [.09, .26, 80, 150, .02, .7], cinta: [.05, .16, 140, 220, .01, .8] }[sup] || [.07, .22, 110, 260, .012, 1];
        rod.g.gain.setTargetAtTime(aire ? 0 : P[0] + P[1] * k, n, .1); rod.f.frequency.setTargetAtTime(P[2] + P[3] * k, n, .2); vie.g.gain.setTargetAtTime(P[4] + .1 * k * k * P[5] + aire * .08, n, .25); vie.f.frequency.setTargetAtTime((450 + 900 * k) * (sup === 'tierra' ? 1.5 : 1), n, .3); },
      clac(p) { clic(.16, p); nota(140, .05, .06, 'square', 90, p); },
      mosca(v, p) { const n = A.currentTime; zg.gain.setTargetAtTime(v * .09, n, .08); if (zp.pan) zp.pan.setTargetAtTime(cl(p, -1, 1), n, .08); zo.frequency.setTargetAtTime(195 + v * 30, n, .1); },
      fx(n, p, vol) { vol = vol == null ? 1 : vol;
        if (n === 'junta') { clic(.07 * vol, p); nota(95, .05 * vol, .05, 'square', 70, p); return; }
        if (n === 'boing') { nota(170, .16 * vol, .22, 'sine', 460, p); toca('pop', .22 * vol, p, 1.3); return; }
        if (n === 'aterriza') { toca('cae', .5 * vol, 0, .6); nota(70, .2 * vol, .3, 'sine', 40, 0); return; }
        if (n === 'pita') { nota(520, .09 * vol, .1, 'square', 0, p); setTimeout(() => nota(620, .09 * vol, .16, 'square', 0, p), 130); return; }
        if (n === 'ding') { nota(1760, .07 * vol, 1.4, 'sine', 0, p); nota(2637, .025 * vol, .9, 'sine', 0, p); return; }
        if (n === 'pop' && toca('pop', .5 * vol, p, .8)) return; if (n === 'pop') { nota(220, .12 * vol, .18, 'sine', 90, p); return; }
        if (n === 'tostada') { toca('cae', .45 * vol, p, .7); toca('cruje', .25 * vol, p, 1.2); return; }
        if (n === 'roza') { if (!toca('whoosh', .22 * vol, p, 1.6)) nota(900, .04 * vol, .25, 'sawtooth', 300, p); return; }
        if (n === 'caida') { toca('whoosh', .5 * vol, 0, .8); toca('ooh', .35 * vol, -.4, 1.05); return; }
        if (n === 'leche') { toca('chof', .45 * vol, p, .9); return; }
        if (n === 'borde') { toca('sorpresa', .4 * vol, 0, 1); return; }
        if (n === 'portal') { toca('portal', .55 * vol, 0, 1); return; }
        /* taller y escritorio */
        if (n === 'zip') { toca('whoosh', .3 * vol, p, 2.4); toca('metal', .25 * vol, p, 1.6); return; }
        if (n === 'metal') { toca('metal', .35 * vol, p, .8 + Math.random() * .3); return; }
        if (n === 'cuac') { toca('cuac', .5 * vol, p, 1); return; }
        if (n === 'viento') { toca('whoosh', .45 * vol, p, .55); return; }
        if (n === 'tubo') { toca('whoosh', .35 * vol, p, .7); toca('ooh', .2 * vol, p, .8); return; }
        if (n === 'sorpresa') { toca('sorpresa', .35 * vol, p, 1.15); return; }
        if (n === 'trampa') { toca('trampa', .45 * vol, p, .9); return; }
        if (n === 'hoja') { toca('hoja', .45 * vol, p, .7); return; }
        if (n === 'golpe') { toca('madera', .45 * vol, p, .8); return; }
        if (n === 'tecla') { toca('clic', .25 * vol, p, .7 + Math.random() * .5); return; }
        if (n === 'magia') { toca('magia', .4 * vol, p, 1); return; } },
      pausa(on) { try { (on ? A.suspend() : A.resume()).catch(() => {}); } catch (e) {} },
      para() { try { sal.gain.setTargetAtTime(0, A.currentTime, .05); setTimeout(() => { if (A.state !== 'closed') A.close().catch(() => {}); }, 300); } catch (e) {} } };
    if (A.state === 'suspended') A.resume().catch(() => {});
    return SN; }

  /* póster provisional del menú */
  function poster() { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) { x.fillStyle = (i + j) % 2 ? '#fff4ea' : '#e8424a'; x.fillRect(i * 36, 120 + j * 22, 36, 22); }
    const g = x.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#ffe2b8'); g.addColorStop(1, '#ffc98a'); x.fillStyle = g; x.fillRect(0, 0, 480, 125);
    x.strokeStyle = '#e8322e'; x.lineWidth = 6; x.beginPath(); x.moveTo(-10, 260); x.bezierCurveTo(140, 40, 260, 60, 300, 200); x.bezierCurveTo(330, 270, 420, 140, 500, 120); x.stroke();
    x.font = '900 56px Arial Black, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#1a1a1f'; x.fillText('SHRINK RALLY', 240, 70); return cv.toDataURL('image/jpeg', .85); }

  ORMUNDOS.microcoaster = { monta, CFG, RUTA, DESAYUNO, recorrido, zonas: {}, rutas: {}, orden: ['taller', 'escritorio'], vuelta: { zona: 'desayuno', de: 0, ruta: [[156, 24, 47.6], [140, 17, 49.56], [124, 7, 51.55], [108, E, 53.53], [94, E, 55.27], [82, E, 56.76], [72, E, 58]], op: { energia: true, v0: 8, vmin: 2.5, vmax: 9, roz: .02, final: true, cola: 6 } }, VER, util: { lienzo, normales, fbm, vn, semilla, funde } };
  const montaAntes = ORMUNDOS.monta; ORMUNDOS.monta = (id, S, op) => id === ID ? monta(S, op) : montaAntes(id, S, op);
  const ficha = { id: ID, titulo: 'SHRINK RALLY', sub: 'ENCOGE Y AGÁRRATE', poster: poster() }, k0 = ORMUNDOS.lista.findIndex(m => m.id === ID); if (k0 >= 0) ORMUNDOS.lista[k0] = ficha; else ORMUNDOS.lista.push(ficha);
})();
