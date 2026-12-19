/* MSGAME · OnRide · MEVI SKY · decorado y vida (v43.4) · mediaservi.com · GPL-3.0
   Lo carga onride-mevisky.js al montar el viaje. Pone lo que se ve de cerca y lo que se mueve en las islas:
     árboles, helechos y rocas de verdad (modelos y texturas CC0 que ya usa VULKAN, packs/onride/volcan/), casas de entramado con tejado de paja,
     molino de piedra con aspas de lona, balas de paja, valla, barriles y cajas, humo en las chimeneas, hierba y flores que se mecen,
     ovejas que pastan y levantan la cabeza para mirarte, y conejos que brincan junto a la pista.
   También viste con piedra el castillo y los acantilados y con tablones la tarima del hangar, y lleva los sonidos de todo ello.
   window.ORMEVISKY_VIDA(ctx) → Promise<{ avanza(dt, reloj, pos, vivo, tt, est, fw), quita() }> */
(function () {
  'use strict';
  window.ORMEVISKY_VIDA = function (c) {
    const T = c.T, K = c.K, W = c.W, R = c.R, raiz = c.raiz, tira = c.tira, env = c.env, cl = c.cl, ss = c.ss, mz = c.mz, TAU = c.TAU, fbm = c.fbm, semilla = c.semilla, solV = c.solV;
    const CASA = c.CASA, GRANJA = c.GRANJA, REINO = c.REINO, ISLOTES = c.ISLOTES, BV = raiz + 'packs/onride/volcan/', q = '?v=' + c.VER;
    const o3 = new T.Object3D(), v3 = new T.Vector3(), UT = { value: 0 }, rnd = semilla(4343);
    const lib = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });

    /* ---------- materiales: MeshStandard con el color (_1) y, si se pide, el relieve (_2: normal XY) de los KTX2; recorte de hojas y viento ---------- */
    function mat(o) { o = o || {};
      const m = new T.MeshStandardMaterial({ map: o.map || null, envMap: env || null, envMapIntensity: o.envI === undefined ? .22 : o.envI, roughness: o.rug === undefined ? .9 : o.rug, metalness: o.metal || 0, vertexColors: !!o.vcol, side: o.doble ? T.DoubleSide : T.FrontSide, color: o.color === undefined ? 0xffffff : o.color });
      if (o.nor) { m.normalMap = o.nor; m.normalScale = new T.Vector2(o.fn || 1, o.fn || 1); }
      if (o.emis) { m.emissive = o.emis; m.emissiveIntensity = o.emisI || 1; }
      if (o.poli) { m.polygonOffset = true; m.polygonOffsetFactor = o.poli; m.polygonOffsetUnits = o.poli; }
      parche(m, o); return m; }
    function parche(m, o) {
      m.onBeforeCompile = sh => { sh.uniforms.uT = UT;
        if (o.tri) { sh.vertexShader = 'varying vec3 vPoT;\nvarying vec3 vNoT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPoT = position; vNoT = normal;');
          sh.fragmentShader = 'varying vec3 vPoT;\nvarying vec3 vNoT;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec3 nT = normalize( vNoT ); vec3 bT = pow( abs( nT ), vec3( 5.0 ) ); bT /= ( bT.x + bT.y + bT.z ); float eT = 1.0 / ' + o.tri.toFixed(2) + ';\n vec4 sampledDiffuseColor = texture2D( map, vPoT.zy * eT ) * bT.x + texture2D( map, vPoT.xz * eT ) * bT.y + texture2D( map, vPoT.xy * eT ) * bT.z;\n float tejT = smoothstep( .22, .32, abs( nT.y ) ) * ( 1.0 - smoothstep( .9, .96, abs( nT.y ) ) );\n if ( tejT > 0.0 ) { float fT = vPoT.y / .55; float filaT = floor( fT ); float uT2 = atan( nT.x, nT.z ) * 3.5 + mod( filaT, 2.0 ) * .5; vec2 qT = vec2( fract( uT2 ) - .5, fract( fT ) ); float escT = smoothstep( .62, .5, length( vec2( qT.x, qT.y - .55 ) * vec2( 1.0, .85 ) ) ); float somT = mix( .62, 1.0, escT ) * ( .86 + .14 * qT.y ); sampledDiffuseColor = mix( sampledDiffuseColor, vec4( vec3( somT ), 1.0 ), tejT ); }\n diffuseColor *= sampledDiffuseColor;\n#endif'); }
        else if (m.map && !o.alfa) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sampledDiffuseColor = texture2D( map, vUv );\n' + (o.recorte ? ' if ( max( sampledDiffuseColor.r, max( sampledDiffuseColor.g, sampledDiffuseColor.b ) ) < ' + (o.recorte === 1 ? '.006' : o.recorte) + ' ) discard;\n' : '') + ' diffuseColor.rgb *= sampledDiffuseColor.rgb' + (o.gana ? ' * ' + o.gana.toFixed(2) : '') + ';\n#endif');
        if (o.nor && o.pack) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;', 'vec4 tN = texture2D( normalMap, vUv ); vec3 mapN = vec3( tN.xy * 2.0 - 1.0, 0.0 ); mapN.z = sqrt( max( 0.0, 1.0 - dot( mapN.xy, mapN.xy ) ) );'));
        if (o.peluche) sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', 'outgoingLight += pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.0 ) * .3 * diffuseColor.rgb;\n#include <output_fragment>');
        if (o.viento) sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position );\n#ifdef USE_INSTANCING\n float fzV = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .21;\n#else\n float fzV = 0.;\n#endif\n float kV = max( 0., position.y - ' + (o.y0 || 0).toFixed(2) + ' ) * ' + o.viento.toFixed(3) + ';\n transformed.x += sin( uT * 1.7 + fzV + position.y * .8 + position.z ) * kV; transformed.z += cos( uT * 1.3 + fzV * 1.3 + position.x ) * kV * .7;');
      };
      m.customProgramCacheKey = () => 'mvs' + [o.recorte || 0, o.nor && o.pack ? 1 : 0, o.viento || 0, o.y0 || 0, o.gana || 0, m.map ? 1 : 0, o.tri || 0, o.peluche || 0].join('_'); }

    /* ---------- lienzos: color y relieve pintados por código ---------- */
    function lienzoRelieve(N, alto, pinta, fz, rep) { const H = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = alto(i / N, j / N);
      const cC = document.createElement('canvas'), cN = document.createElement('canvas'); cC.width = cC.height = cN.width = cN.height = N; const xC = cC.getContext('2d'), xN = cN.getContext('2d'), iC = xC.createImageData(N, N), iN = xN.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, h = H[k], dx = (H[j * N + (i + 1) % N] - H[j * N + (i + N - 1) % N]) * fz, dy = (H[((j + 1) % N) * N + i] - H[((j + N - 1) % N) * N + i]) * fz, l = Math.hypot(dx, dy, 1), col = pinta(i / N, j / N, h);
        iC.data[k * 4] = col[0]; iC.data[k * 4 + 1] = col[1]; iC.data[k * 4 + 2] = col[2]; iC.data[k * 4 + 3] = 255; iN.data[k * 4] = (-dx / l * .5 + .5) * 255; iN.data[k * 4 + 1] = (dy / l * .5 + .5) * 255; iN.data[k * 4 + 2] = (1 / l * .5 + .5) * 255; iN.data[k * 4 + 3] = 255; }
      xC.putImageData(iC, 0, 0); xN.putImageData(iN, 0, 0); const tc = new T.CanvasTexture(cC), tn = new T.CanvasTexture(cN); tc.encoding = T.sRGBEncoding; [tc, tn].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; tira.push(t); }); return { c: tc, n: tn }; }
    function lienzo(w, h, pinta) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; pinta(cv.getContext('2d'), w, h); const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; tira.push(t); return t; }

    /* ---------- obra: junta piezas por material, con coordenadas de textura a escala real (proyección por caras) y color por vértice ---------- */
    function uvCaja(g, esc) { const p = g.attributes.position, n = p.count, uv = new Float32Array(n * 2), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), nn = new T.Vector3();
      for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); d.fromBufferAttribute(p, i + 2); e1.subVectors(b, a); e2.subVectors(d, a); nn.crossVectors(e1, e2); const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
        for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k); if (ay >= ax && ay >= az) { uv[(i + k) * 2] = x / esc; uv[(i + k) * 2 + 1] = z / esc; } else if (ax >= az) { uv[(i + k) * 2] = z / esc; uv[(i + k) * 2 + 1] = y / esc; } else { uv[(i + k) * 2] = x / esc; uv[(i + k) * 2 + 1] = y / esc; } } }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g; }
    function obra() { const P = {};
      const O = { pon(clave, g, fn, col, uvPropio) { if (fn) { o3.position.set(0, 0, 0); o3.rotation.set(0, 0, 0, 'XYZ'); o3.scale.set(1, 1, 1); fn(o3); o3.updateMatrix(); g.applyMatrix4(o3.matrix); } const gi = g.index ? g.toNonIndexed() : g; if (gi !== g) g.dispose(); (P[clave] = P[clave] || []).push([gi, col === undefined ? null : new T.Color(col).convertSRGBToLinear(), uvPropio]); return O; },
        caja(clave, w, h, d, x, y, z, col, ry, rz) { return O.pon(clave, new T.BoxGeometry(w, h, d), o => { o.position.set(x, y, z); if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; }, col); },
        cierra(esc) { const sal = {}; for (const k in P) { let n = 0; P[k].forEach(q => { n += q[0].attributes.position.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let b = 0;
            P[k].forEach(q => { const g = q[0], m = g.attributes.position.count; if (!q[2]) uvCaja(g, (esc && esc[k]) || 2); pos.set(g.attributes.position.array, b * 3); nor.set(g.attributes.normal.array, b * 3); uv.set(g.attributes.uv.array, b * 2);
              const cg = g.attributes.color; for (let i = 0; i < m; i++) { const r = q[1] ? q[1].r : 1, gg = q[1] ? q[1].g : 1, bb = q[1] ? q[1].b : 1, f = cg ? cg.getX(i) : 1; col[(b + i) * 3] = r * f; col[(b + i) * 3 + 1] = gg * f; col[(b + i) * 3 + 2] = bb * f; } b += m; g.dispose(); });
            const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('uv', new T.BufferAttribute(uv, 2)); G.setAttribute('color', new T.BufferAttribute(col, 3)); sal[k] = G; } return sal; } };
      return O; }
    const grupoI = [];   /* mallas por instancias, para poder soltarlas */
    function inst(g, m, n, padre) { const I = new T.InstancedMesh(g, m, n); I.frustumCulled = false; (padre || W).add(I); grupoI.push(I); return I; }
    function pon(I, i, x, y, z, s, ry, sy, rx, rz, col) { o3.position.set(x, y, z); o3.scale.set(s, sy === undefined ? s : sy, s); o3.rotation.set(rx || 0, ry || 0, rz || 0, 'YXZ'); o3.updateMatrix(); I.setMatrixAt(i, o3.matrix); if (col) I.setColorAt(i, col); }
    const GI = new Map(), gIsla = I => { if (!GI.has(I)) { const g = new T.Group(); W.add(g); GI.set(I, g); } return GI.get(I); };   /* lo menudo de cada isla (animales, hierba, helechos, rocas) va en su grupo y solo se dibuja con la isla cerca */
    const bolaLisa = (det, f) => c.bola(T, det, f);

    return (async () => {
      await lib('lib/gltf.js', () => T.GLTFLoader); await lib('lib/ktx2.js?v=' + c.VER, () => T.KTX2Loader);
      const rP = c.op.R ? null : new T.WebGLRenderer(), KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(c.op.R || rP);
      const ktx = (n, lin) => new Promise((ok, ko) => KL.load(BV + 'tex/' + n + '.ktx2' + q, tx => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8; tx.encoding = lin ? T.LinearEncoding : T.sRGBEncoding; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.needsUpdate = true; tira.push(tx); ok(tx); }, undefined, ko));
      const glb = u => new Promise((ok, ko) => new T.GLTFLoader().load(BV + u + q, ok, undefined, ko));
      const COL = ['helecho', 'anturio', 'roca', 'madera', 'paja', 'barril1', 'caja'], NOR = ['paja'];
      let res; try { res = await Promise.all([glb('isla-atrezo.glb'), glb('atrezo.glb')].concat(COL.map(n => ktx(n + '_1')), NOR.map(n => ktx(n + '_2', 1)))); } finally { KL.dispose(); if (rP) { rP.dispose(); if (rP.forceContextLoss) rP.forceContextLoss(); } }
      const TX = {}, TN = {}, PZ = {}; COL.forEach((n, i) => { TX[n] = res[2 + i]; }); NOR.forEach((n, i) => { TN[n] = res[2 + COL.length + i]; });
      [res[0], res[1]].forEach(gl => gl.scene.traverse(o => { if (o.isMesh) PZ[o.name] = o.geometry; }));

      /* ---------- distancia al recorrido (para no plantar nada donde pasa el ultraligero y para saber qué se ve de cerca) ---------- */
      const RP = []; for (let i = 0; i < R.N; i += 3) RP.push(R.P[i]);
      const aRuta = (x, z) => { let m = 1e9, y = 0; for (let i = 0; i < RP.length; i++) { const p = RP[i], d = (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z); if (d < m) { m = d; y = p.y; } } return [Math.sqrt(m), y]; };
      const libre = (x, y, z, alto, ancho) => { const a = aRuta(x, z); return !(a[0] < ancho && a[1] - 1.6 < y + alto + 3); };

      /* ---------- acantilados, tarima y castillo: piedra y madera de verdad ---------- */
      const piedra = lienzoRelieve(512, (u, v) => { const fil = 8, f = v * fil, j = Math.floor(f), fu = u * 4 + (j % 2) * .5, i = Math.floor(fu), bx = fu - i, by = f - j, jun = Math.min(ss(0, .05, bx) * ss(1, .95, bx), ss(0, .1, by) * ss(1, .9, by)); return jun * (.75 + .25 * fbm(u * 24 + i * 7.3, v * 24 + j * 3.1, 31, 3)) + .08 * fbm(u * 60, v * 60, 37, 2); },
        (u, v, h) => { const j = Math.floor(v * 8), i = Math.floor(u * 4 + (j % 2) * .5), t = .86 + .14 * (((i * 73 + j * 151) % 17) / 16), k = (.55 + .45 * Math.min(1, h * 1.25)) * t; return [255 * k, 250 * k, 244 * k]; }, 2.6);
      /* v46.3 · castillo: la piedra se proyecta por los tres ejes y se funde según hacia dónde mira cada cara (sin costuras en las torres redondas); los tejados en cuesta llevan teja de escama en vez de sillares */
      if (c.REF.cas) { const m = c.REF.cas; m.material = mat({ map: piedra.c, vcol: 1, doble: 1, rug: .82, envI: .3, tri: 3.2 }); }
      const mMadera = mat({ map: TX.madera, vcol: 1, rug: .78, gana: 1.25 }), mPaja = mat({ map: TX.paja, nor: TN.paja, pack: 1, fn: 1.1, vcol: 1, rug: .95, gana: 2.3 }), mPiedra = mat({ map: piedra.c, nor: piedra.n, fn: 1.2, vcol: 1, rug: .88 });
      if (c.REF.suelo) { const s = c.REF.suelo, uv = s.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 7, uv.getX(i) * 4.6); uv.needsUpdate = true; const col = new Float32Array(uv.count * 3).fill(1); s.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); const vj = s.material; s.material = mat({ map: TX.madera, vcol: 1, rug: .62, gana: 1.55, envI: .5, poli: -4 }); vj.dispose(); }
      const yeso = lienzoRelieve(256, (u, v) => fbm(u * 9, v * 9, 51, 4, 9) * .7 + fbm(u * 40, v * 40, 57, 2, 40) * .3, (u, v, h) => { const k = .9 + .1 * h; return [255 * k, 249 * k, 238 * k]; }, 1.4);
      const mYeso = mat({ map: yeso.c, nor: yeso.n, fn: .5, vcol: 1, rug: .86 }), mPinta = mat({ vcol: 1, rug: .6, envI: .35 }), mCristal = mat({ color: K(0x86c5ec), rug: .08, envI: 1.4, emis: K(0xffd9a0), emisI: .12 });
      const mTeja = mat({ map: piedra.c, nor: piedra.n, fn: 1.3, vcol: 1, rug: .7, envI: .3 }); const MAT = { teja: mTeja, yeso: mYeso, madera: mMadera, paja: mPaja, piedra: mPiedra, pinta: mPinta, cristal: mCristal }, ESC = { teja: 1.5, yeso: 3, madera: 2.2, paja: 2.4, piedra: 2.6, pinta: 1, cristal: 1 };

      /* ---------- casa de entramado: zócalo de piedra, vigas, tejado grueso de paja, chimenea, puerta, ventanas con contraventanas y jardineras ---------- */
      function casa(tp) { const O = obra(), w = 6.2, d = 4.8, hW = 3.0, sube = 2.7, ov = .62, cV = 0xd9b48a, flor = [0xff4d6d, 0xffd23f, 0xff7ab8, 0xffffff, 0xc77dff];
        { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hW); s.lineTo(0, hW + sube - .55); s.lineTo(-w / 2, hW); s.closePath(); O.pon('yeso', new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), o => o.position.z = -d / 2, tp.pared); }
        O.caja('piedra', w + .34, .62, d + .34, 0, .31, 0, 0xd8d2c8);
        { const s = new T.Shape(), X = w / 2 + ov, y0 = hW - .3, y1 = hW + sube; s.moveTo(-X, y0); s.quadraticCurveTo(-X * .45, y0 + sube * .66, 0, y1); s.quadraticCurveTo(X * .45, y0 + sube * .66, X, y0); s.lineTo(X - .2, y0 - .22); s.quadraticCurveTo(X * .42, y0 + sube * .5, 0, y1 - .5); s.quadraticCurveTo(-X * .42, y0 + sube * .5, -X + .2, y0 - .22); s.closePath();
          O.pon('teja', new T.ExtrudeGeometry(s, { depth: d + ov * 2 - .2, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2, curveSegments: 10 }), o => o.position.z = -(d / 2 + ov - .1), tp.teja || 0xf08a3c);
          O.pon('teja', new T.CylinderGeometry(.26, .26, d + ov * 2 + .1, 12), o => { o.position.set(0, y1 - .05, 0); o.rotation.x = Math.PI / 2; }, 0xd9652c); }
        /* entramado de madera */
        [-1, 1].forEach(sx => [-1, 1].forEach(sz => O.caja('madera', .26, hW, .26, sx * (w / 2 - .06), hW / 2, sz * (d / 2 - .06), cV)));
        [-1, 1].forEach(sz => { O.caja('madera', w + .1, .22, .16, 0, hW - .12, sz * (d / 2 + .03), cV); O.caja('madera', w + .1, .2, .16, 0, .72, sz * (d / 2 + .03), cV); O.caja('madera', .2, sube - .7, .14, 0, hW + (sube - .7) / 2, sz * (d / 2 + .03), cV);
          [-1, 1].forEach(sx => O.pon('madera', new T.BoxGeometry(.18, 2.3, .14), o => { o.position.set(sx * 1.25, hW + .62, sz * (d / 2 + .03)); o.rotation.z = sx * 1.02; }, cV)); });
        [-1, 1].forEach(sx => { O.caja('madera', .16, .22, d + .1, sx * (w / 2 + .03), hW - .12, 0, cV); O.caja('madera', .16, .2, d + .1, sx * (w / 2 + .03), .72, 0, cV); });
        /* puerta con arco y escalón */
        { const s = new T.Shape(), a = .5, h = 1.45; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, h); s.absarc(0, h, a, 0, Math.PI, false); s.lineTo(-a, 0); const zf = d / 2;
          O.pon('madera', new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 10 }), o => o.position.set(-1.55, .62, zf + .02), tp.puerta);
          const m = new T.Shape(); m.moveTo(-a - .13, 0); m.lineTo(a + .13, 0); m.lineTo(a + .13, h); m.absarc(0, h, a + .13, 0, Math.PI, false); m.lineTo(-a - .13, 0); const hu = new T.Path(); hu.moveTo(-a, 0); hu.lineTo(-a, h); hu.absarc(0, h, a, Math.PI, 0, true); hu.lineTo(a, 0); hu.lineTo(-a, 0); m.holes.push(hu);
          O.pon('madera', new T.ExtrudeGeometry(m, { depth: .2, bevelEnabled: false, curveSegments: 10 }), o => o.position.set(-1.55, .62, zf), cV);
          O.pon('pinta', new T.SphereGeometry(.055, 10, 8), o => o.position.set(-1.2, 1.55, zf + .15), 0xffd23f); O.caja('piedra', 1.6, .3, .8, -1.55, .15, zf + .5, 0xe2dcd2); O.caja('piedra', 1.2, .5, .5, -1.55, .25, zf + .3, 0xe2dcd2); }
        /* ventanas */
        const ventana = (x, y, z, ry, an, al, jard) => { const P = (g, cl2, k, dx, dy, dz) => O.pon(k, g, o => { o.position.set(x, y, z); o.rotation.y = ry; o.translateX(dx); o.translateY(dy); o.translateZ(dz); }, cl2);
          P(new T.BoxGeometry(an, al, .05), undefined, 'cristal', 0, 0, .0); [[0, al / 2 + .05, an + .22, .11], [0, -al / 2 - .05, an + .22, .11]].forEach(q2 => P(new T.BoxGeometry(q2[2], q2[3], .14), 0xfff6e6, 'pinta', q2[0], q2[1], .04)); [[-an / 2 - .05], [an / 2 + .05]].forEach(q2 => P(new T.BoxGeometry(.11, al + .2, .14), 0xfff6e6, 'pinta', q2[0], 0, .04));
          P(new T.BoxGeometry(.05, al, .07), 0xfff6e6, 'pinta', 0, 0, .04); P(new T.BoxGeometry(an, .05, .07), 0xfff6e6, 'pinta', 0, .06, .04);
          [-1, 1].forEach(s => { P(new T.BoxGeometry(an * .52, al + .1, .06), tp.contra, 'pinta', s * (an / 2 + an * .3 + .08), 0, .05); for (let k = -1; k <= 1; k++) P(new T.BoxGeometry(an * .44, .04, .03), tp.contra2, 'pinta', s * (an / 2 + an * .3 + .08), k * al * .28, .09); });
          if (jard) { P(new T.BoxGeometry(an + .3, .22, .3), cV, 'madera', 0, -al / 2 - .22, .2); for (let k = 0; k < 5; k++) { const u = (k + .5) / 5 - .5; P(new T.SphereGeometry(.1 + (k % 3) * .02, 6, 4), flor[(k + (tp.f0 || 0)) % 5], 'pinta', u * (an + .15), -al / 2 - .02 + (k % 2) * .06, .22 + (k % 3) * .04); if (k % 2) P(new T.SphereGeometry(.1, 5, 3), 0x4fb843, 'pinta', u * (an + .15) + .07, -al / 2 - .1, .3); } } };
        ventana(1.35, 1.95, d / 2 + .02, 0, 1.15, 1.0, 1); ventana(-.2, 1.95, -d / 2 - .02, Math.PI, 1.3, 1.0, 1); ventana(w / 2 + .02, 1.95, .2, Math.PI / 2, 1.1, 1.0, 0); ventana(-w / 2 - .02, 1.95, -.2, -Math.PI / 2, 1.1, 1.0, 1);
        { const P = (g, cl2, k) => O.pon(k, g, o => { o.position.set(0, hW + 1.55, d / 2 + .06); }, cl2); P(new T.CylinderGeometry(.36, .36, .06, 20).rotateX(Math.PI / 2), undefined, 'cristal'); P(new T.TorusGeometry(.38, .06, 8, 22), 0xfff6e6, 'pinta'); }
        /* chimenea de piedra */
        O.caja('piedra', .85, sube + 1.5, .85, 1.75, hW + (sube + 1.5) / 2 - .4, -1.0, 0xcfc6ba); O.caja('piedra', 1.08, .2, 1.08, 1.75, hW + sube + 1.12, -1.0, 0xb9b0a6); O.pon('pinta', new T.CylinderGeometry(.2, .26, .5, 12), o => o.position.set(1.75, hW + sube + 1.45, -1.0), 0xc9683c);
        return O.cierra(ESC); }
      const TIPOS = [{ pared: 0xfff3dc, puerta: 0xe9695a, contra: 0xd9483f, contra2: 0xb93a33, f0: 0 }, { pared: 0xffe9ef, puerta: 0x6f9cf2, contra: 0x4c7fe0, contra2: 0x3a68c4, f0: 1, teja: 0xe9743a }, { pared: 0xeef7ff, puerta: 0x66c27a, contra: 0x3fa85a, contra2: 0x2f8f4a, f0: 2, teja: 0xf59a4a }];
      const CASAS = [[-372, -470, 1.2, 0], [-386, -452, .3, 1], [-360, -452, 2.2, 2], [-285, -505, .8, 1], [-268, -492, -.4, 0], [-398, -500, 2.6, 2], [38, 110, 1.6, 0], [46, 84, 1.3, 1], [-44, 150, -1.5, 2], [52, -40, 1.9, 2], [-52, -70, -1.2, 0], [40, 170, 1.2, 1]];
      const HUMOS = [], OBST = [];   /* chimeneas que humean · sitios ocupados (para no plantar encima) */
      const HQ = window.ORQ && ORQ.gafas && ORQ.hornea ? new Map() : null;   /* gafas (fase 3): las casas no se mueven: por isla, cada material en una sola malla (las mismas piezas; 6 llamadas por isla en vez de 18) */
      TIPOS.forEach((tp, ti) => { const L = CASAS.filter(h => h[3] === ti), G = casa(tp); for (const k in G) { if (HQ) { L.forEach(h => { const I0 = h[0] > -150 ? CASA : GRANJA, y = I0.alto(h[0], h[1]) - .3, kk = k + '|' + (I0 === CASA ? 'C' : 'G'); o3.position.set(h[0], y, h[1]); o3.scale.setScalar(1.22); o3.rotation.set(0, h[2], 0, 'YXZ'); o3.updateMatrix(); if (!HQ.has(kk)) HQ.set(kk, { k, L: [] }); HQ.get(kk).L.push({ g: G[k], m: o3.matrix.clone() }); }); continue; }
          const I = inst(G[k], MAT[k], L.length); L.forEach((h, i) => { const I0 = h[0] > -150 ? CASA : GRANJA, y = I0.alto(h[0], h[1]) - .3; pon(I, i, h[0], y, h[1], 1.22, h[2]); }); }
        L.forEach(h => { const I0 = h[0] > -150 ? CASA : GRANJA, y = I0.alto(h[0], h[1]) - .3; OBST.push([h[0], h[1], 6.5]); v3.set(1.75, 3 + 2.7 + 1.7, -1).multiplyScalar(1.22).applyAxisAngle(o3.up, h[2]); HUMOS.push([h[0] + v3.x, y + v3.y, h[1] + v3.z]); }); });
      if (HQ) HQ.forEach(({ k, L }) => { const h = ORQ.hornea(L); if (h) { const M = new T.Mesh(h, MAT[k]); M.name = 'casasQ'; W.add(M); grupoI.push({ dispose: () => h.dispose() }); } else { const I = inst(L[0].g, MAT[k], L.length); L.forEach((x, i) => I.setMatrixAt(i, x.m)); if (L.some(x => x.g !== L[0].g)) console.warn('MEVI SKY · casas sin hornear', k); } });

      /* ---------- molino de piedra con galería de madera, caperuza de paja y aspas de celosía con lona ---------- */
      const MOLX = -330, MOLZ = -438, MOLY = GRANJA.alto(MOLX, MOLZ) - .3, MOLR = Math.PI * .1; OBST.push([MOLX, MOLZ, 9]);
      { const O = obra(), pf = [[4.4, 0], [4.25, .5], [3.95, 1.2], [2.95, 12.8], [3.2, 13.1], [3.2, 13.5]].map(p => new T.Vector2(p[0], p[1]));
        O.pon('piedra', new T.LatheGeometry(pf, 36), null, 0xe9e2d6); O.pon('teja', new T.LatheGeometry([[3.5, 13.3], [3.3, 13.9], [2.4, 15.4], [1.1, 16.6], [.01, 17.1]].map(p => new T.Vector2(p[0], p[1])), 30), null, 0xd9483f);
        O.pon('madera', new T.TorusGeometry(4.25, .16, 8, 40), o => { o.position.y = 5.4; o.rotation.x = Math.PI / 2; }, 0xd9b48a); O.pon('madera', new T.CylinderGeometry(4.3, 4.3, .16, 40, 1, true), o => { o.position.y = 4.5; }, 0xd9b48a); O.pon('madera', new T.RingGeometry(3.5, 4.3, 40).rotateX(-Math.PI / 2), o => { o.position.y = 4.58; }, 0xd9b48a);
        for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; O.caja('madera', .12, .9, .12, Math.cos(a) * 4.25, 4.98, Math.sin(a) * 4.25, 0xd9b48a); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; O.pon('madera', new T.BoxGeometry(.16, 1.5, .16), o => { o.position.set(Math.cos(a) * 3.95, 3.9, Math.sin(a) * 3.95); o.rotation.y = -a; o.rotation.z = -.55; }, 0xc9a274); }
        { const s = new T.Shape(); s.moveTo(-.7, 0); s.lineTo(.7, 0); s.lineTo(.7, 1.7); s.absarc(0, 1.7, .7, 0, Math.PI, false); s.lineTo(-.7, 0); O.pon('madera', new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false, curveSegments: 10 }), o => { o.position.set(0, .2, -4.42); }, 0xc45c4a); }
        [[1.1, 7.6], [-1.3, 10.2], [2.6, 2.6]].forEach(q2 => { const r = mz(3.95, 2.95, (q2[1] - 1.2) / 11.6) + .02, a = -Math.PI / 2 + q2[0]; O.pon('cristal', new T.BoxGeometry(.8, 1.1, .1), o => { o.position.set(Math.cos(a) * r, q2[1], Math.sin(a) * r); o.rotation.y = -a + Math.PI / 2; }); O.pon('pinta', new T.TorusGeometry(.62, .09, 6, 4), o => { o.position.set(Math.cos(a) * (r + .04), q2[1], Math.sin(a) * (r + .04)); o.rotation.y = -a + Math.PI / 2; o.rotation.z = Math.PI / 4; o.scale.set(1, 1.3, 1); }, 0xfff6e6); });
        O.pon('madera', new T.CylinderGeometry(.3, .36, 3.4, 14), o => { o.position.set(0, 13.6, -3.5); o.rotation.x = Math.PI / 2; }, 0xb98a55);
        const G = O.cierra(ESC), M = new T.Group(); M.position.set(MOLX, MOLY, MOLZ); M.rotation.y = MOLR; for (const k in G) M.add(new T.Mesh(G[k], MAT[k])); W.add(M); }
      const aspas = new T.Group();
      { const O = obra(); O.pon('madera', new T.SphereGeometry(.55, 16, 12), null, 0xffd23f);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, P = (key, g, x, y, z, cl2, rz2) => O.pon(key, g, o => { o.rotation.z = a; o.translateX(x); o.translateY(y); o.translateZ(z); if (rz2) o.rotation.z += rz2; }, cl2);
          P('madera', new T.BoxGeometry(.22, 9.6, .2), 0, 4.8, 0, 0xc9a274); P('madera', new T.BoxGeometry(.1, 7.4, .1), 1.75, 5.7, -.05, 0xc9a274); P('madera', new T.BoxGeometry(.1, 7.4, .1), .9, 5.7, -.04, 0xd9b48a);
          for (let j = 0; j < 9; j++) P('madera', new T.BoxGeometry(1.8, .09, .09), .9, 2.1 + j * .9, -.05, 0xd9b48a);
          const lona = new T.PlaneGeometry(1.62, 7.1, 3, 10), p = lona.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.06 - .16 * Math.sin((p.getX(i) / 1.62 + .5) * Math.PI) - .05 * Math.sin(p.getY(i) * 2.2)); lona.computeVertexNormals(); P('pinta', lona, .92, 5.7, 0, 0xe8483f); }
        const G = O.cierra(ESC); for (const k in G) { const m = new T.Mesh(G[k], k === 'pinta' ? mat({ vcol: 1, rug: .8, doble: 1 }) : MAT[k]); aspas.add(m); }
        v3.set(0, 13.6, -5.3).applyAxisAngle(o3.up, MOLR); aspas.position.set(MOLX + v3.x, MOLY + v3.y, MOLZ + v3.z); aspas.rotation.order = 'YXZ'; aspas.rotation.y = MOLR; W.add(aspas); }

      /* ---------- balas de paja, almiar, valla del redil, barriles y cajas ---------- */
      { const O = obra(), rcB = new T.Raycaster(), cimaG = GRANJA.g.children[0], dwn = new T.Vector3(0, -1, 0), orB = new T.Vector3(); GRANJA.g.updateMatrixWorld(true);
        /* v52.1 · altura REAL de la hierba (rayo contra la malla de la isla, no la fórmula): las balas y el almiar se asientan en el terreno en vez de hundirse o flotar */
        const gy = (x, z) => { rcB.set(orB.set(x, GRANJA.alto(x, z) + 8, z), dwn); const h = rcB.intersectObject(cimaG, false)[0]; return h ? h.point.y : GRANJA.alto(x, z); }, gMed = (x, z, rx, ry) => { const c = Math.cos(ry), sn = Math.sin(ry); let t = 0, mn = 1e9; [[0, 0], [rx, 0], [-rx, 0], [0, ry * .8], [0, -ry * .8]].forEach(q => { const h = gy(x + q[0] * c - q[1] * sn, z - q[0] * sn - q[1] * c); t += h; mn = Math.min(mn, h); }); return (t / 5 + mn) / 2; };
        const cil = (x, z, r, l, ry, tum) => { const g = new T.CylinderGeometry(r, r, l, 26, 1), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * .8); const hb = tum ? gMed(x, z, l / 2, r) : gMed(x, z, r * .8, r * .8); O.pon('paja', g, o => { o.position.set(x, hb + (tum ? r - .06 : l / 2 - .06), z); o.rotation.y = ry; if (tum) o.rotation.z = Math.PI / 2; }, 0xf6e3a6, 1); OBST.push([x, z, r + 1]); };
        [[-312, -470, .4], [-318, -476, 1.9], [-306, -477, 2.7], [-345, -500, .9], [-352, -506, 2.2]].forEach(b => cil(b[0], b[1], 1.3, 1.7, b[2], 1)); cil(-314.5, -473.5, 1.3, 1.7, 1.1, 0);
        { const x = -338, z = -462, y = gMed(x, z, 2, 2) + .1; O.pon('paja', new T.LatheGeometry([[2.3, 0], [2.5, .8], [2.2, 2.0], [1.3, 3.2], [.3, 3.9], [.01, 4.0]].map(p => new T.Vector2(p[0], p[1])), 22), o => o.position.set(x, y - .1, z), 0xf2dc9c); O.pon('madera', new T.CylinderGeometry(.07, .09, 5, 8), o => o.position.set(x, y + 2.5, z), 0xc9a274); OBST.push([x, z, 3.2]); }
        for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = -372 + Math.cos(a) * 22, z = -470 + Math.sin(a) * 22, y = GRANJA.alto(x, z); if (i % 10 === 0) continue; const inc = (((i * 37) % 11) / 11 - .5) * .12;
          O.pon('madera', new T.CylinderGeometry(.1, .13, 1.55, 8), o => { o.position.set(x, y + .7, z); o.rotation.z = inc; o.rotation.x = inc * .7; }, 0xe9d2ac); [.55, 1.05].forEach((h, k) => O.pon('madera', new T.BoxGeometry(3.6, .13, .08), o => { o.position.set(x, y + h + inc * .3, z); o.rotation.y = -a + Math.PI / 2; o.rotation.z = inc * (k ? .5 : -.4); }, 0xe9d2ac)); }
        const G = O.cierra(ESC); for (const k in G) W.add(new T.Mesh(G[k], MAT[k])); }
      { const B = [[-366, -462, 1.3], [-364.7, -461.4, 1.2], [-290, -500, 1.3], [9.2, 50, 1.3], [-10.6, 71, 1.3]], Cj = [[-363.6, -463, 1.5, .3], [-382.3, -448.2, 1.4, 1.1], [-291.5, -501, 1.5, .5], [10.2, 49.2, 1.5, .2], [10.2, 49.2, 1.3, 1.2, .5], [-11.2, 72.4, 1.5, .9], [43.4, 105, 1.4, 2.1]];
        const alt = (x, z) => (x > -150 ? CASA : GRANJA).alto(x, z);
        const Ib = inst(PZ.barril1, mat({ map: TX.barril1, rug: .7, gana: 1.3 }), B.length); B.forEach((b, i) => pon(Ib, i, b[0], alt(b[0], b[1]) - .03, b[1], b[2], i * 1.7));
        const Ic = inst(PZ.caja, mat({ map: TX.caja, rug: .8, gana: 1.3 }), Cj.length); Cj.forEach((b, i) => pon(Ic, i, b[0], alt(b[0], b[1]) - .02 + (b[4] || 0), b[1], b[2], b[3])); }

      /* ---------- árboles, helechos y rocas ---------- */
      const SOMB = [], ARB = [];
      const planta = (I, n, f, evita) => { for (let k = 0, t = 0; k < n && t < n * 60; t++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .84, x = I.o.x + Math.cos(a) * I.o.rx * r, z = I.o.z + Math.sin(a) * I.o.rz * r, y = I.alto(x, z), s = f * (.8 + rnd() * .5), tipo = rnd() < .34 ? 1 : 0, alto = tipo ? 6.4 * s : 9.6 * s;
          if ((evita && evita(x, z)) || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 3.5) || ARB.some(o => Math.hypot(o.x - x, o.z - z) < 5.2) || !libre(x, y, z, alto, 9)) continue; ARB.push({ x, y, z, s, tipo, ry: rnd() * TAU, I, d: aRuta(x, z)[0], ton: rnd() }); k++; } };
      planta(CASA, 42, 1, (x, z) => Math.abs(x) < 20 || (Math.abs(x + 21) < 7 && Math.abs(z - 40) < 7)); planta(GRANJA, 32, 1, (x, z) => Math.hypot(x + 372, z + 470) < 24 || Math.abs(z + 482) < 9); planta(REINO, 24, .8, (x, z) => Math.hypot(x + 338, z - 282) < 33); ISLOTES.forEach(i => planta(i, 1, 1));
      /* v46.7 · árboles frondosos de copa redonda, como los del cartel: tronco que se abre en la base y copa de varias bolas de hojas, clara por arriba y en sombra por debajo.
         Dos portes (alto y achaparrado) y versión ligera para lejos. Una sola malla y un solo material por árbol. */
      const fusionVC = L => { let n = 0; const G = L.map(q2 => { const g = q2[0].index ? q2[0].toNonIndexed() : q2[0]; if (q2[2]) g.applyMatrix4(q2[2]); if (!g.attributes.normal) g.computeVertexNormals(); n += g.attributes.position.count; return [g, q2[1]]; });
        const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; G.forEach(e => { const g = e[0], pa = g.attributes.position, k = pa.count; P.set(pa.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (let i2 = 0; i2 < k; i2++) { const col = e[1](pa.getX(i2), pa.getY(i2), pa.getZ(i2)); C[(o + i2) * 3] = col[0]; C[(o + i2) * 3 + 1] = col[1]; C[(o + i2) * 3 + 2] = col[2]; } o += k; g.dispose(); });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeBoundingSphere(); return g; };
      const cLuz = K(0x9be04e), cHoja = K(0x4fb23a), cSom = K(0x25803a), cCor = K(0x7a5234), cCor2 = K(0x4f3422);
      const arbG = (tipo, lod) => { const r = semilla(31 + tipo * 7), L = [], det = lod ? 1 : 2, Rc = tipo ? 2.2 : 3.0, yc = tipo ? 3.9 : 6.2, gr = tipo ? .8 : 1, ht = yc - Rc * .35;
        const tr = new T.CylinderGeometry(.2 * gr, .36 * gr, ht, lod ? 6 : 10, lod ? 2 : 6), pt = tr.attributes.position; for (let k = 0; k < pt.count; k++) { const y = pt.getY(k) / ht + .5, ab = 1 + Math.pow(1 - y, 5) * 1.3, a = Math.atan2(pt.getZ(k), pt.getX(k)); pt.setXYZ(k, pt.getX(k) * ab * (1 + (1 - y) * .18 * Math.sin(a * 5)) + Math.sin(y * 2.6) * .22 * gr, pt.getY(k) + ht / 2, pt.getZ(k) * ab * (1 + (1 - y) * .18 * Math.sin(a * 5))); } tr.computeVertexNormals();
        L.push([tr, (x, y, z) => { const k = .75 + .25 * Math.sin(y * 9 + Math.atan2(z, x) * 6) * Math.sin(y * 3.1); return [mz(cCor2.r, cCor.r, k), mz(cCor2.g, cCor.g, k), mz(cCor2.b, cCor.b, k)]; }]);
        if (!lod) [[.9, .5], [-.8, -.4], [.2, -.9]].forEach((d, k) => { const g = new T.CylinderGeometry(.06 * gr, .13 * gr, Rc * .9, 6, 1), v = new T.Vector3(d[0], 1.1, d[1]).normalize(); g.translate(0, Rc * .45, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); g.translate(Math.sin(.75 * 2.6) * .22 * gr, ht * (.7 + k * .06), 0); L.push([g, () => [cCor2.r, cCor2.g, cCor2.b]]); });
        const nb = lod ? 4 : (tipo ? 6 : 8); for (let k = 0; k < nb; k++) { const a = k / (nb - 1) * TAU + r() * .6, d = k === 0 ? 0 : Rc * (.5 + r() * .12), bx = Math.cos(a) * d + .15 * gr, bz = Math.sin(a) * d, by = yc + (k === 0 ? Rc * .38 : (r() - .45) * Rc * .42), br = Rc * (k === 0 ? .8 : .5 + r() * .16), ton = .9 + r() * .2;
          const g = bolaLisa(det, (x, y, z) => 1 + .1 * Math.sin(x * 5 + k) * Math.sin(y * 5 + 1.3) * Math.sin(z * 5 + 2.1) + .05 * Math.sin(x * 11 + z * 9 + k)); g.scale(br, br * .9, br); g.translate(bx, by, bz); g.computeVertexNormals();
          L.push([g, (x, y, z) => { const h = cl(((y - by) / (br * .9) + 1) / 2, 0, 1), fuera = cl(Math.hypot(x - .15 * gr, z) / (Rc * 1.1), 0, 1), k2 = h * (.55 + .45 * fuera), m = .5 + .5 * Math.sin(x * 4.3 + y * 3.7 + z * 5.1), c1 = k2 < .5 ? [mz(cSom.r, cHoja.r, k2 * 2), mz(cSom.g, cHoja.g, k2 * 2), mz(cSom.b, cHoja.b, k2 * 2)] : [mz(cHoja.r, cLuz.r, k2 * 2 - 1), mz(cHoja.g, cLuz.g, k2 * 2 - 1), mz(cHoja.b, cLuz.b, k2 * 2 - 1)], f = ton * (.93 + .07 * m); return [c1[0] * f, c1[1] * f, c1[2] * f]; }]); }
        return fusionVC(L); };
      const GA = { '0': arbG(0, 0), '0_l': arbG(0, 1), '1': arbG(1, 0), '1_l': arbG(1, 1) }, mArb = mat({ vcol: 1, rug: .92, envI: .15, peluche: 1, viento: .014, y0: 2.6 });
      const tonos = [[1.0, 1.0, 1.0], [1.1, 1.04, .82], [.86, 1.0, .9], [1.14, 1.1, .86], [.94, 1.06, .8]].map(t => new T.Color(t[0], t[1], t[2]));
      const GRP = [];   /* grupos por isla: lo de cerca se enseña solo cuando la isla está cerca */
      [CASA, GRANJA, REINO].concat(ISLOTES).forEach((I, ii) => { const L = ARB.filter(a => a.I === I); if (!L.length) return; const gF = new T.Group(), gC = new T.Group(), gL2 = new T.Group(), gF2 = new T.Group(); W.add(gF, gC, gL2, gF2); const grande = ii < 3;
        const cerca = grande ? L.filter(a => a.d < 42) : [], lejos = L.filter(a => cerca.indexOf(a) < 0);
        const pone = (lista, padre, suf) => [0, 1].forEach(tp => { const L2 = lista.filter(a => a.tipo === tp); if (!L2.length) return; const In = inst(GA[tp + suf], mArb, L2.length, padre); L2.forEach((a, i) => pon(In, i, a.x, a.y - .15, a.z, a.s * (.92 + a.ton * .2), a.ry, a.s * (.9 + ((a.ton * 7) % 1) * .25), 0, 0, tonos[Math.floor(a.ton * 5)])); });
        pone(lejos.filter((a, i) => a.d <= 95 || i % 2 === 0), gF, '_l'); pone(lejos.filter((a, i) => a.d > 95 && i % 2 === 1), gF2, '_l'); pone(cerca, gC, ''); pone(cerca, gL2, '_l');
        GRP.push({ I, gC, gL2, gF2, r: Math.max(I.o.rx, I.o.rz) }); });
      ARB.forEach(a => SOMB.push([a.x - solV.x * 2.2 * a.s, a.y, a.z - solV.z * 2.2 * a.s, (a.tipo ? 3.2 : 4.6) * a.s]));
      /* helechos y anturios al pie de los árboles y junto a las casas; rocas con musgo */
      { const sit = []; ARB.filter(a => a.d < 90).forEach(a => { for (let k = 0; k < 2; k++) { const an = rnd() * TAU, r = 1.6 + rnd() * 2.2; sit.push([a.x + Math.cos(an) * r, a.z + Math.sin(an) * r, a.I]); } }); CASAS.forEach(h => { for (let k = 0; k < 2; k++) { const an = rnd() * TAU; sit.push([h[0] + Math.cos(an) * 5.2, h[1] + Math.sin(an) * 5.2, h[0] > -150 ? CASA : GRANJA]); } });
        const L = sit.filter(s => !(s[2] === CASA && Math.abs(s[0]) < 9.5)).slice(0, 26), mHel = mat({ map: TX.helecho, recorte: 1, doble: 1, gana: 2.4, rug: .8, viento: .05 }), mAnt = mat({ map: TX.anturio, recorte: 1, doble: 1, gana: 2.2, rug: .7, viento: .03 });
        [CASA, GRANJA, REINO].forEach(I => { const Li = L.filter(s => s[2] === I), A = Li.filter((s, i) => i % 3 < 2), Bn = Li.filter((s, i) => i % 3 === 2), I1 = inst(PZ.helecho1, mHel, A.length, gIsla(I)), I2 = inst(PZ.anturio2, mAnt, Bn.length, gIsla(I));
          A.forEach((s, i) => pon(I1, i, s[0], s[2].alto(s[0], s[1]) - .02, s[1], 2.2 + rnd() * 1.4, rnd() * TAU)); Bn.forEach((s, i) => pon(I2, i, s[0], s[2].alto(s[0], s[1]) - .02, s[1], 2 + rnd() * 1.2, rnd() * TAU)); });
        const RO = []; [[CASA, 11], [GRANJA, 8], [REINO, 5]].forEach(q2 => { for (let k = 0, t = 0; k < q2[1] && t < 600; t++) { const I = q2[0], an = rnd() * TAU, r = (.35 + rnd() * .55), x = I.o.x + Math.cos(an) * I.o.rx * r, z = I.o.z + Math.sin(an) * I.o.rz * r; if ((I === CASA && Math.abs(x) < 13) || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 2) || (I === GRANJA && Math.hypot(x + 372, z + 470) < 24)) continue; RO.push([x, I.alto(x, z), z, .7 + rnd() * 1.5, rnd() * TAU, Math.floor(rnd() * 4), I]); k++; } });
        const mR = mat({ map: TX.roca, rug: .92, gana: 1.7 }); [CASA, GRANJA, REINO].forEach(I => [0, 1, 2, 3].forEach(t => { const Lr = RO.filter(r => r[5] === t && r[6] === I); if (!Lr.length) return; const In = inst(PZ['roca' + (t + 1)], mR, Lr.length, gIsla(I)); Lr.forEach((r, i) => { pon(In, i, r[0], r[1] + .1 * r[3], r[2], r[3], r[4]); SOMB.push([r[0], r[1], r[2], 1.5 * r[3]]); OBST.push([r[0], r[2], 1.3 * r[3]]); }); })); }

      /* ---------- hierba y flores: matas de dos planos cruzados que se mecen ---------- */
      { const mata = () => { const g = new T.BufferGeometry(), P = [], U = [], N = [], Cc = [], I = []; [0, Math.PI / 2].forEach((a, k) => { const cx = Math.cos(a) * .5, sz = Math.sin(a) * .5, b = k * 4; P.push(-cx, 0, -sz, cx, 0, sz, cx, 1, sz, -cx, 1, -sz); U.push(0, 0, 1, 0, 1, 1, 0, 1); for (let i = 0; i < 4; i++) { N.push(0, 1, 0); const o = i < 2 ? .55 : 1; Cc.push(o, o, o); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); });
          g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); return g; };
        const tHier = lienzo(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const r = semilla(77); for (let i = 0; i < 46; i++) { const bx = 8 + r() * (w - 16), al = h * (.45 + r() * .55), inc = (r() - .5) * 46, an = 3.5 + r() * 4.5, g = x.createLinearGradient(0, h, 0, h - al); g.addColorStop(0, '#3f9a36'); g.addColorStop(1, ['#8fdc5c', '#a6e86a', '#74c94f'][i % 3]); x.fillStyle = g; x.beginPath(); x.moveTo(bx - an, h); x.quadraticCurveTo(bx - an * .4 + inc * .3, h - al * .6, bx + inc, h - al); x.quadraticCurveTo(bx + an * .6 + inc * .3, h - al * .5, bx + an, h); x.fill(); } });
        const tFlor = (pet, cen) => lienzo(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const r = semilla(pet.length * 13 + 5); for (let i = 0; i < 5; i++) { const bx = 16 + i * 24 + r() * 8, al = 50 + r() * 60; x.strokeStyle = '#4fae45'; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, h); x.quadraticCurveTo(bx + (r() - .5) * 14, h - al * .5, bx, h - al); x.stroke(); x.fillStyle = '#5fbf50'; x.beginPath(); x.ellipse(bx + 6, h - al * .4, 7, 3, -.6, 0, TAU); x.fill();
            for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; x.fillStyle = pet; x.beginPath(); x.ellipse(bx + Math.cos(a) * 6.5, h - al + Math.sin(a) * 6.5, 5.2, 3.4, a, 0, TAU); x.fill(); } x.fillStyle = cen; x.beginPath(); x.arc(bx, h - al, 4, 0, TAU); x.fill(); } });
        const mM = t => { const m = new T.MeshLambertMaterial({ map: t, alphaTest: .45, side: T.DoubleSide, vertexColors: true }); parche(m, { viento: .07, alfa: 1 }); m.customProgramCacheKey = () => 'mvs-mata'; return m; };
        const zonas = []; const siembra = (I, n, cx, cz, rx, rz, evita) => { for (let k = 0, t = 0; k < n && t < n * 30; t++) { const x = cx + (rnd() * 2 - 1) * rx, z = cz + (rnd() * 2 - 1) * rz; if (I.r01(x, z) > .8 || (evita && evita(x, z)) || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] - .5)) continue; zonas.push([x, I.alto(x, z), z, rnd(), I]); k++; } };
        siembra(CASA, 3200, 0, 30, 34, 175, (x, z) => Math.abs(x) < 8.2 || (Math.abs(x) < 11 && Math.abs(z - 62) < 16)); siembra(GRANJA, 1700, -335, -468, 80, 48, (x, z) => aRuta(x, z)[0] > 70); siembra(REINO, 500, -338, 282, 50, 46, (x, z) => Math.hypot(x + 338, z - 282) < 30);
        const gM = mata(), mHi = mM(tHier), mFl = [['#ffffff', '#ffd23f'], ['#ffd84a', '#f08a1c'], ['#ff6f91', '#ffe27a']].map(cf => mM(tFlor(cf[0], cf[1])));
        [CASA, GRANJA, REINO].forEach(I => { const Z = zonas.filter(q2 => q2[4] === I), P = gIsla(I), hier = Z.filter(q2 => q2[3] < .74), fl = [Z.filter(q2 => q2[3] >= .74 && q2[3] < .84), Z.filter(q2 => q2[3] >= .84 && q2[3] < .93), Z.filter(q2 => q2[3] >= .93)];
        const Ih = inst(gM, mHi, hier.length, P); hier.forEach((q2, i) => pon(Ih, i, q2[0], q2[1] - .03, q2[2], .8 + q2[3] * .9, q2[3] * 40, .3 + (q2[3] * 7 % 1) * .3));
        mFl.forEach((mf, k) => { const L = fl[k]; if (!L.length) return; const In = inst(gM, mf, L.length, P); L.forEach((q2, i) => pon(In, i, q2[0], q2[1] - .02, q2[2], .7 + (q2[3] * 13 % 1) * .4, q2[3] * 50, .6 + (q2[3] * 5 % 1) * .35)); }); }); }

      /* ---------- ovejas: cuerpo de lana abollonada y cabeza aparte, que baja a pastar, mastica y se levanta a mirarte ---------- */
      const OV = [], OVM = [], CONM = [];
      { const O = obra(), bum = (x, y, z) => { const a = Math.sin(x * 3.4 + 1.3) * Math.sin(y * 3.3 + 2.1) * Math.sin(z * 3.6 + .4), b = Math.sin(x * 6.1 + y * 2.3) * Math.sin(z * 5.7 - y * 3.1 + 1.7); return a * a * .2 + b * b * .06; };
        const lana = (det, sx, sy, sz, fz) => { const g = bolaLisa(det, (x, y, z) => 1 + bum(x, y, z) * (fz || 1)), p = g.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, y, z), k = cl(.84 + (r - 1) * 1.3, .8, 1) * (.78 + .22 * ss(-.9, .2, y / r)); col[i * 3] = k; col[i * 3 + 1] = k * .985; col[i * 3 + 2] = k * .95; } g.setAttribute('color', new T.BufferAttribute(col, 3)); g.scale(sx, sy, sz); g.computeVertexNormals(); return g; };
        O.pon('lana', lana(3, .37, .33, .52), o => o.position.set(0, .5, 0), 0xfffdf6);
        /* v46.7 · las patas van aparte (origen en la cadera) para que anden; cola de lana que se menea */
        const PATAS = [[-.17, .3], [.17, .3], [-.17, -.3], [.17, -.3]], Op = obra(); Op.pon('piel', new T.CapsuleGeometry(.05, .22, 2, 7), o => o.position.set(0, -.15, 0), 0x3a3238); Op.pon('piel', new T.CylinderGeometry(.058, .068, .07, 7), o => o.position.set(0, -.275, 0), 0x1d191c); Op.pon('lana', lana(1, .085, .09, .085, .5), o => o.position.set(0, .0, 0), 0xfffdf6); const Gp = Op.cierra();
        O.pon('lana', lana(1, .1, .1, .1, .6), o => o.position.set(0, .58, -.52), 0xfffdf6);
        const G = O.cierra(), C2 = obra();
        /* v48.0 · oveja de lejos (a más de 70 m): una sola pieza por material, paciendo, con la quinta parte de triángulos */
        const Ol = obra(); Ol.pon('lana', lana(2, .37, .33, .52), o => o.position.set(0, .5, 0), 0xfffdf6); Ol.pon('lana', lana(1, .19, .18, .2, .8), o => { o.position.set(0, .62, .42); o.rotation.x = .84; o.translateZ(.06); }, 0xfffaf0);
        Ol.pon('piel', new T.SphereGeometry(1, 8, 6).scale(.125, .13, .19), o => { o.position.set(0, .62, .42); o.rotation.x = .84; o.translateZ(.3); }, 0x3a3238); PATAS.forEach(q => Ol.pon('piel', new T.CylinderGeometry(.05, .06, .32, 5, 1, true), o => o.position.set(q[0], .15, q[1]), 0x3a3238)); const Gl = Ol.cierra();
        /* cabeza: el origen es la nuca (donde gira) y mira a +z */
        C2.pon('lana', lana(2, .19, .18, .2, .8), o => o.position.set(0, -.02, .06), 0xfffaf0); C2.pon('lana', lana(1, .13, .1, .12, .7), o => o.position.set(0, .13, .22), 0xfffaf0);
        C2.pon('piel', new T.SphereGeometry(1, 12, 9).scale(.125, .13, .19), o => { o.position.set(0, .0, .3); o.rotation.x = .25; }, 0x3a3238); C2.pon('piel', new T.SphereGeometry(1, 10, 7).scale(.085, .075, .09), o => o.position.set(0, -.06, .45), 0x4a4046);
        [-1, 1].forEach(s => { C2.pon('piel', new T.SphereGeometry(1, 8, 5).scale(.1, .03, .055), o => { o.position.set(s * .17, .06, .2); o.rotation.z = -s * .45; o.rotation.y = s * .2; }, 0x3a3238); C2.pon('piel', new T.SphereGeometry(.034, 8, 6), o => o.position.set(s * .088, .05, .37), 0xffffff); C2.pon('piel', new T.SphereGeometry(.018, 6, 4), o => o.position.set(s * .098, .052, .397), 0x111111); });
        const Gc = C2.cierra(), mLana = mat({ vcol: 1, rug: 1, envI: .3, peluche: 1 }), mPiel = mat({ vcol: 1, rug: .7, envI: .2 });
        const r = semilla(4242), pone = (I, n, cx, cz, rad) => { for (let k = 0, t = 0; k < n && t < 500; t++) { const a = r() * TAU, d = Math.sqrt(r()) * rad, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if ((I === CASA && Math.abs(x) < 10.5) || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 1) || OV.some(o => Math.hypot(o.x - x, o.z - z) < 2.6)) continue;
            OV.push({ I, x, z, y: I.alto(x, z), ry: r() * TAU, f: r() * TAU, s: k % 5 === 4 ? 1.05 : 1.45 + r() * .4, pasta: 1, obj: 1, tc: r() * 9, mira: 0, miraObj: 0, bala: 3 + r() * 20 }); k++; } };
        pone(GRANJA, 10, -372, -470, 18); pone(GRANJA, 7, -300, -478, 28); pone(CASA, 7, 0, 105, 28); pone(CASA, 6, 0, -40, 26); pone(CASA, 4, 22, 30, 13);
        [CASA, GRANJA].forEach(I => { const L = OV.filter(o => o.I === I), P = gIsla(I), cu = [inst(G.lana, mLana, L.length, P)], pa = [inst(Gp.piel, mPiel, L.length * 4, P), inst(Gp.lana, mLana, L.length * 4, P)], ca = [inst(Gc.lana, mLana, L.length, P), inst(Gc.piel, mPiel, L.length, P)]; const lj = [inst(Gl.lana, mLana, L.length, P), inst(Gl.piel, mPiel, L.length, P)]; OVM.push(ca[0], ca[1], cu[0], pa[0], pa[1], lj[0], lj[1]);
          const isl = { cu: cu[0], pa, ca, lj, n: 0, f: 0 }; (OV.ISL || (OV.ISL = [])).push(isl); L.forEach((o, i) => { o.k = i; o.isl = isl; o.lj = lj; o.ca = ca; o.cu = cu[0]; o.pa = pa; o.g = P; o.hx = o.x; o.hz = o.z; o.anda = 0; o.fase = 0; o.ta = 2 + r() * 8; o.som = SOMB.length; SOMB.push([o.x, o.y, o.z, .62 * o.s]); }); }); OV.PATAS = PATAS; }

      /* ---------- conejos: brincan a ratos, se sientan, mueven las orejas ---------- */
      const CON = [];
      { const O = obra(), E = (rx, ry2, rz, x, y, z, col, fn) => O.pon('c', new T.SphereGeometry(1, rx > .06 ? 10 : 6, rx > .06 ? 7 : 4).scale(rx, ry2, rz), o => { o.position.set(x, y, z); if (fn) fn(o); }, col), bl = 0xffffff;
        E(.105, .1, .15, 0, .13, 0, bl, o => o.rotation.x = -.18); E(.09, .095, .1, 0, .125, -.07, bl); E(.075, .072, .08, 0, .235, .13, bl); E(.04, .035, .04, 0, .215, .2, bl); E(.045, .045, .045, 0, .15, -.17, bl);
        [-1, 1].forEach(s => { E(.022, .1, .035, s * .035, .36, .09, bl, o => { o.rotation.x = -.25; o.rotation.z = -s * .16; }); E(.012, .075, .02, s * .036, .355, .102, 0xffb3c7, o => { o.rotation.x = -.25; o.rotation.z = -s * .16; }); E(.028, .022, .06, s * .07, .025, .0, bl); E(.022, .03, .028, s * .045, .05, .13, bl); E(.014, .016, .012, s * .045, .25, .188, 0x1b1b1f); E(.03, .028, .03, s * .03, .2, .185, bl); });
        E(.012, .01, .01, 0, .222, .238, 0xff8fab);
        const G = O.cierra(), mC = mat({ vcol: 1, rug: .95, envI: .15 }), cols = [0xffffff, 0xf3e3cf, 0xc9a27e, 0xb9b3ad, 0x8a6a4f].map(h => K(h));
        const r = semilla(909), pone = (I, n, cx, cz, rx, rz, evita) => { for (let k = 0, t = 0; k < n && t < 600; t++) { const x = cx + (r() * 2 - 1) * rx, z = cz + (r() * 2 - 1) * rz; if ((evita && evita(x, z)) || I.r01(x, z) > .75 || OBST.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + 2.5)) continue; CON.push({ cx: x, cz: z, I, rad: 1.6 + r() * 2.2, a: r() * TAU, f: r() * 50, s: 1.9 + r() * .7, w: r() < .5 ? 1 : -1, col: cols[Math.floor(r() * 5)], y: 0, h: 0, aire: 0 }); k++; } };
        pone(CASA, 16, 0, -25, 23, 115, (x, z) => Math.abs(x) < 12.5); pone(CASA, 4, 0, 150, 22, 40, (x, z) => Math.abs(x) < 12.5); pone(GRANJA, 7, -330, -480, 50, 22, (x, z) => Math.hypot(x + 372, z + 470) < 25 || aRuta(x, z)[0] > 60);
        [CASA, GRANJA].forEach(I => { const L = CON.filter(o => o.I === I), P = gIsla(I), Im = inst(G.c, mC, L.length, P); CONM.push(Im); L.forEach((o, i) => { o.k = i; o.Im = Im; o.g = P; Im.setColorAt(i, o.col); }); }); CON.som = SOMB.length; CON.forEach(o => SOMB.push([o.cx, o.I.alto(o.cx, o.cz), o.cz, .5 * o.s])); }

      /* ---------- sombras de contacto ---------- */
      let somI = null;
      { const tx = lienzo(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
        somI = inst(g, new T.MeshBasicMaterial({ color: K(0x1f5a2a), alphaMap: tx, transparent: true, opacity: .45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), SOMB.length); somI.renderOrder = 1; SOMB.forEach((q2, i) => pon(somI, i, q2[0], q2[1] + .12, q2[2], q2[3], 0, 1)); }

      /* ---------- humo de las chimeneas ---------- */
      const NH = 6, humo = inst(bolaLisa(1, (x, y, z) => 1 + .12 * Math.sin(x * 3) * Math.sin(y * 3 + 1) * Math.sin(z * 3 + 2)), new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), HUMOS.length * NH); humo.renderOrder = 2;

      /* ---------- sonidos de las islas ---------- */
      const SIT = { pato: [[GRANJA, 1.15], [CASA, 3.2]].map(q2 => { const o = q2[0].o, th = q2[1], b = 1 + .10 * Math.sin(3 * th + o.sem * 1.7) + .06 * Math.sin(7 * th + o.sem * 2.9) + .035 * Math.sin(13 * th + o.sem * 4.3); return [o.x + Math.cos(th) * o.rx * b * .86, o.z + Math.sin(th) * o.rz * b * .86]; }) };
      let tPato = 4, tCruje = 2, tPaj = 0; const lado = new T.Vector3();
      const pan = (x, z, pos, fw) => { lado.set(-fw.z, 0, fw.x); const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz) || 1; return cl((dx * lado.x + dz * lado.z) / d, -1, 1); };

      /* coloca una oveja entera: cuerpo (respira y se mece al andar), 4 patas desde la cadera (trote en diagonal), cabeza y sombra */
      const ovPon = (o, baja, gira, reloj) => { const K2 = o.isl.n++, s = o.s, an = o.anda || 0, bob = an * Math.abs(Math.sin(o.fase)) * .018 * s, y0 = o.y - .02, P = OV.PATAS;
        o3.position.set(o.x, y0 + bob, o.z); o3.rotation.set(an * Math.sin(o.fase * 2) * .02, o.ry, an * Math.sin(o.fase) * .035, 'YXZ'); o3.scale.set(s * (1 + .012 * Math.sin(reloj * 1.9 + o.f)), s, s); o3.updateMatrix(); o.cu.setMatrixAt(K2, o3.matrix);
        for (let j = 0; j < 4; j++) { const q = P[j], di = j === 0 || j === 3 ? 0 : Math.PI, sw = an * Math.sin(o.fase + di) * .55, sube = an * Math.max(0, Math.cos(o.fase + di)) * .035 + (j < 2 ? o.pasta * .0 : 0);
          o3.position.set(o.x, y0, o.z); o3.rotation.set(0, o.ry, 0); o3.scale.setScalar(s); o3.translateX(q[0] * s); o3.translateY((.31 + sube) * s); o3.translateZ(q[1] * s); o3.rotateX(sw); o3.updateMatrix(); o.pa[0].setMatrixAt(K2 * 4 + j, o3.matrix); o.pa[1].setMatrixAt(K2 * 4 + j, o3.matrix); }
        o3.position.set(o.x, y0 + bob, o.z); o3.rotation.set(0, o.ry, 0); o3.scale.setScalar(s); o3.translateY(.62 * s); o3.translateZ(.42 * s); o3.rotateY(gira); o3.rotateX(baja); o3.updateMatrix(); o.ca[0].setMatrixAt(K2, o3.matrix); o.ca[1].setMatrixAt(K2, o3.matrix);
        if (somI) { o3.position.set(o.x, o.y + .045, o.z); o3.rotation.set(0, 0, 0); o3.scale.set(.66 * s, 1, .66 * s); o3.updateMatrix(); somI.setMatrixAt(o.som, o3.matrix); } };

      const V = { OV, CON,
        avanza(dt, reloj, pos, vivo, tt, est, fw) { UT.value = reloj; const SN = c.son(), suena = SN && vivo;
          aspas.rotation.z += dt * .7 * vivo;
          GRP.forEach(g => { const d = Math.hypot(g.I.o.x - pos.x, g.I.o.z - pos.z) - g.r, cer = d < 110; g.gC.visible = cer; g.gL2.visible = !cer; g.gF2.visible = d < 300; }); GI.forEach((g, I) => { g.visible = Math.hypot(I.o.x - pos.x, I.o.z - pos.z) - Math.max(I.o.rx, I.o.rz) < 240; });
          /* ovejas */
          OV.ISL.forEach(q => { q.n = 0; q.f = 0; });
          OV.forEach(o => { if (!o.g.visible) return; const cu = o.ca, i = o.k, dx = pos.x - o.x, dz = pos.z - o.z, d = Math.hypot(dx, dz), dy = pos.y - o.y;
            if (d < 56) { const junto = d < 48 && dy < 45; if ((o.tc -= dt) < 0) { o.obj = o.obj ? (Math.random() < .35 ? 0 : 1) : 1; o.tc = o.obj ? 6 + Math.random() * 9 : 2 + Math.random() * 2.5; }
              /* paseo: de vez en cuando da unos pasos a otro pasto cerca de su sitio (nunca hacia la pista) */
              if (!o.va && !junto && (o.ta -= dt) < 0) { for (let k = 0; k < 6; k++) { const a = Math.random() * TAU, q = .8 + Math.random() * 1.5, x = o.hx + Math.cos(a) * q, z = o.hz + Math.sin(a) * q; if ((o.I === CASA && Math.abs(x) < 10.5) || OBST.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 1) || OV.some(b => b !== o && Math.hypot((b.va ? b.tx : b.x) - x, (b.va ? b.tz : b.z) - z) < 2.2)) continue; o.va = 1; o.tx = x; o.tz = z; break; } o.ta = 7 + Math.random() * 14; }
              if (o.va) { const ex = o.tx - o.x, ez = o.tz - o.z, e = Math.hypot(ex, ez); let g = Math.atan2(ex, ez) - o.ry; g = Math.atan2(Math.sin(g), Math.cos(g)); o.ry += cl(g, -dt * 1.5, dt * 1.5); const v = .42 * o.s * ss(1.2, .35, Math.abs(g)) * Math.min(1, e / .3 + .25); o.x += Math.sin(o.ry) * v * dt; o.z += Math.cos(o.ry) * v * dt; o.y = o.I.alto(o.x, o.z); o.fase += dt * (2.2 + v * 6.5 / o.s); if (e < .12 || junto) o.va = 0; }
              o.anda += ((o.va ? 1 : 0) - o.anda) * Math.min(1, dt * 4);
              const quiere = junto || o.va ? 0 : o.obj; o.pasta += (quiere - o.pasta) * Math.min(1, dt * 2.4); let rel = 0; if (junto) { rel = Math.atan2(dx, dz) - o.ry; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); rel = cl(rel, -1.25, 1.25); } o.mira += (rel - o.mira) * Math.min(1, dt * 3);
              const mas = Math.sin(reloj * 8.5 + o.f), baja = o.pasta * (.84 + .05 * Math.sin(reloj * 5.2 + o.f)) + (1 - o.pasta) * (-.12 + mas * .018 + o.anda * .1 * Math.sin(o.fase * 2) + (junto ? -cl(dy / (d + 1), 0, .5) * .6 : 0)), barre = o.pasta * Math.sin(reloj * .55 + o.f) * .32;
              ovPon(o, baja, o.mira + barre, reloj); o.lod = 0;
              if (suena && d < 95 && (o.bala -= dt) < 0) { o.bala = 9 + Math.random() * 22; SN.toca('oveja' + (1 + Math.floor(Math.random() * 3)), .5 * ss(100, 25, d), pan(o.x, o.z, pos, fw), o.s < 1.2 ? 1.25 : .92 + Math.random() * .16); } }
            else { const f = o.isl.f++; o.va = 0; o.anda = 0; o3.position.set(o.x, o.y - .02, o.z); o3.rotation.set(0, o.ry, 0); o3.scale.setScalar(o.s); o3.updateMatrix(); o.lj[0].setMatrixAt(f, o3.matrix); o.lj[1].setMatrixAt(f, o3.matrix);
              if (somI && o.lod !== 1) { o.lod = 1; o3.position.set(o.x, o.y + .045, o.z); o3.rotation.set(0, 0, 0); o3.scale.set(.66 * o.s, 1, .66 * o.s); o3.updateMatrix(); somI.setMatrixAt(o.som, o3.matrix); }
              if (suena && d < 95 && (o.bala -= dt) < 0) { o.bala = 9 + Math.random() * 22; SN.toca('oveja' + (1 + Math.floor(Math.random() * 3)), .5 * ss(100, 25, d), pan(o.x, o.z, pos, fw), o.s < 1.2 ? 1.25 : .92 + Math.random() * .16); } } });
          OV.ISL.forEach(q => { q.cu.count = q.ca[0].count = q.ca[1].count = q.n; q.pa[0].count = q.pa[1].count = q.n * 4; q.lj[0].count = q.lj[1].count = q.f; });
          OVM.forEach(m => { m.instanceMatrix.needsUpdate = true; });
          /* conejos */
          CON.forEach((o, i) => { const d = Math.hypot(o.cx - pos.x, o.cz - pos.z); if (!o.g.visible || (d > 150 && o.puesto)) return; o.puesto = 1; const u = reloj * 1.55 + o.f, tanda = Math.sin(u * .19 + o.f) > -.15, fr = u - Math.floor(u), enAire = tanda && fr < .5 ? 1 : 0, hh = enAire ? fr / .5 : 0; if (enAire) o.a += o.w * dt * 2.3 / o.rad; if (suena && enAire && !o.aire && d < 26) SN.boing(pan(o.cx, o.cz, pos, fw), .5 * ss(28, 6, d)); o.aire = enAire;
            const x = o.cx + Math.cos(o.a) * o.rad, z = o.cz + Math.sin(o.a) * o.rad, y = o.I.alto(x, z), salto = 4 * hh * (1 - hh), sentado = tanda ? 0 : ss(.2, .8, Math.sin(u * .19 + o.f + 2.2) * -1), ap = enAire ? 0 : tanda ? ss(.5, .62, fr) * (1 - ss(.62, .8, fr)) : 0;
            o3.position.set(x, y + salto * .34 * o.s * .5, z); o3.rotation.set((enAire ? (hh - .5) * .9 : 0) - sentado * .5, -o.a + (o.w > 0 ? Math.PI : 0) + Math.PI / 2 + (tanda ? 0 : Math.sin(u * .7) * .5), 0, 'YXZ'); o3.scale.set(o.s * (1 + ap * .1), o.s * (1 - ap * .16 + salto * .06), o.s * (1 + salto * .12)); o.fino = V.peluche && d < 36 ? 1 : 0; if (o.fino) { const q = o.st || (o.st = {}); q.x = x; q.y = y + salto * .34 * o.s * .5; q.z = z; q.ry = o3.rotation.y; q.hh = hh; q.aire = enAire; q.salto = salto; q.sen = sentado; q.ap = ap; q.tanda = tanda ? 1 : 0; q.u = u; q.d = d; o3.scale.setScalar(0); } o3.updateMatrix(); o.Im.setMatrixAt(o.k, o3.matrix);
            o3.position.set(x, y + .12, z); o3.rotation.set(0, 0, 0); o3.scale.set(.38 * o.s * (1 - salto * .3), 1, .38 * o.s * (1 - salto * .3)); o3.updateMatrix(); somI.setMatrixAt(CON.som + i, o3.matrix); });
          CONM.forEach(m => { m.instanceMatrix.needsUpdate = true; }); somI.instanceMatrix.needsUpdate = true;
          /* humo */
          HUMOS.forEach((h, k) => { for (let j = 0; j < NH; j++) { const u = (reloj * .16 + j / NH + k * .37) % 1; o3.position.set(h[0] + u * u * 3.2 + Math.sin(u * 5 + k) * .25, h[1] + u * 5.5, h[2] + Math.sin(u * 4 + j) * .2); o3.rotation.set(u * 2, j, 0); o3.scale.setScalar((.25 + u * 1.15) * Math.sin(Math.min(1, u * 6) * Math.PI / 2) * (1 - ss(.7, 1, u))); o3.updateMatrix(); humo.setMatrixAt(k * NH + j, o3.matrix); } }); humo.instanceMatrix.needsUpdate = true;
          /* sonidos: pájaros cerca de las islas, patos en los estanques, el molino que cruje */
          if (SN) { let cerca = 0; [CASA, GRANJA, REINO].forEach(I => { const d = Math.hypot(I.o.x - pos.x, I.o.z - pos.z) - Math.max(I.o.rx, I.o.rz) * .8, dy = pos.y - I.o.y; cerca = Math.max(cerca, ss(120, 10, d) * ss(110, 25, dy)); }); SN.pajaros(cerca * (vivo ? 1 : .4));
            if (SN.granja) { const d = Math.hypot(GRANJA.o.x - pos.x, GRANJA.o.z - pos.z) - Math.max(GRANJA.o.rx, GRANJA.o.rz) * .8; SN.granja(ss(130, 15, d) * ss(110, 25, pos.y - GRANJA.o.y) * (vivo ? 1 : .4)); }   /* v48 · gallo y gallinas del Buzón FX junto a la granja */
            if (suena) { if ((tPato -= dt) < 0) { tPato = 5 + Math.random() * 8; SIT.pato.forEach(p => { const d = Math.hypot(p[0] - pos.x, p[1] - pos.z); if (d < 110) SN.toca('pato', .4 * ss(115, 30, d), pan(p[0], p[1], pos, fw), .95 + Math.random() * .15); }); }
              const dm = Math.hypot(MOLX - pos.x, MOLZ - pos.z); if (dm < 120 && (tCruje -= dt) < 0) { tCruje = 2.2; SN.cruje(pan(MOLX, MOLZ, pos, fw), .6 * ss(125, 30, dm)); } } } },
        quita() { grupoI.forEach(I => { try { I.dispose(); } catch (e) {} }); } };
      return V; })(); };
})();
