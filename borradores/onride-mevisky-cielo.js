/* OnRide · MEVI SKY — lo que pasa por el cielo (v46.3)
   · Una avioneta biplano que viene de frente y pasa a tu derecha, pilotada por la corredora de MSGAME
     (packs/racer/corredora.glb) con gafas de aviadora y bufanda al viento, que te saluda con la mano.
   · Conejitos de peluche que brincan por nubes de algodón y roen zanahorias de gominola.
   · Mariposas junto a la pista, confeti al cruzar el arcoíris y amigos de MEVILAND (búho, brócoli, maestro) que saludan desde su nube.
   Lo carga onride-mevisky.js al montar el viaje, después del decorado.
   window.ORMEVISKY_CIELO(ctx) → Promise<{ avanza(dt, reloj, pos, vivo, est, fw), quita() }> */
(function () {
  'use strict';
  window.ORMEVISKY_CIELO = function (c) {
    const T = c.T, K = c.K, W = c.W, R = c.R, raiz = c.raiz, env = c.env, cl = c.cl, ss = c.ss, mz = c.mz, TAU = c.TAU, semilla = c.semilla;
    const V3 = (x, y, z) => new T.Vector3(x, y, z), o3 = new T.Object3D(), v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), v3 = V3(0, 0, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion();
    const basura = [], tira = c.tira, EJE_Y = V3(0, 1, 0);
    const lib = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
    const std = o => { const m = new T.MeshStandardMaterial(Object.assign({ envMap: env || null, envMapIntensity: .4, roughness: .6 }, o)); basura.push(m); return m; };

    /* ---------- piezas: varias formas en una sola malla, con el color en los vértices ---------- */
    const mt = (x, y, z, sx, sy, sz, rx, ry, rz) => new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), V3(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz));
    const junta = L => { let n = 0; const G = L.map(p => { const g = p[0].index ? p[0].toNonIndexed() : p[0].clone(); if (p[2]) g.applyMatrix4(p[2]); n += g.attributes.position.count; return [g, p[1]]; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
      G.forEach(e => { const g = e[0], k = g.attributes.position.count, col = e[1]; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (let i = 0; i < k; i++) { C[(o + i) * 3] = col.r; C[(o + i) * 3 + 1] = col.g; C[(o + i) * 3 + 2] = col.b; } o += k; g.dispose(); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeBoundingSphere(); basura.push(g); return g; };
    const esf = (a, b) => new T.SphereGeometry(1, a || 12, b || 8);
    /* cápsula entre dos puntos */
    const cap = (a, b, r, col) => { const d = v1.copy(b).sub(a), L = d.length(), g = new T.CapsuleGeometry(r, L, 3, 8), m = new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(EJE_Y, d.clone().normalize()), V3(1, 1, 1)); return [g, col, m]; };
    const cil = (a, b, r, col, n) => { const d = v1.copy(b).sub(a), L = d.length(), g = new T.CylinderGeometry(r, r, L, n || 10), m = new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(EJE_Y, d.clone().normalize()), V3(1, 1, 1)); return [g, col, m]; };
    /* peluche: un velo claro en el contorno, como el pelo a contraluz */
    const peluche = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', 'outgoingLight += pow( 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), 2.2 ) * .32 * diffuseColor.rgb;\n#include <output_fragment>'); }; m.customProgramCacheKey = () => 'mvsPeluche'; return m; };
    /* gominola: se enciende un poco por dentro con su propio color */
    const gominola = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance += vColor.rgb * .42;\n#endif'); }; m.customProgramCacheKey = () => 'mvsGominola'; return m; };

    /* =====================================================================
       CONEJITOS DE NUBE
       ===================================================================== */
    const BL = K(0xffffff), CREMA = K(0xfff1dc), ROSA = K(0xff8fae), NEGRO = K(0x17151c), NARANJA = K(0xff7a1c), NARANJA2 = K(0xffa23a), VERDE = K(0x58d24a), VERDE2 = K(0x2fae3c);
    const cuerpo = come => { const L = [
        [esf(18, 12), BL, mt(0, .36, 0, .29, .33, .27)], [esf(), BL, mt(-.17, .2, -.03, .15, .17, .2)], [esf(), BL, mt(.17, .2, -.03, .15, .17, .2)],
        [esf(12, 8), BL, mt(-.15, .055, .16, .085, .055, .17)], [esf(12, 8), BL, mt(.15, .055, .16, .085, .055, .17)],
        [esf(8, 6), ROSA, mt(-.15, .03, .2, .05, .03, .09)], [esf(8, 6), ROSA, mt(.15, .03, .2, .05, .03, .09)],
        [esf(12, 9), CREMA, mt(0, .25, -.27, .105)], [esf(), CREMA, mt(0, .34, .1, .2, .24, .19)]];
      [-1, 1].forEach(s => { L.push(come ? cap(V3(s * .2, .47, .08), V3(s * .075, .5, .29), .052, BL) : cap(V3(s * .22, .46, .08), V3(s * .2, .27, .2), .052, BL)); L.push([esf(12, 8), BL, come ? mt(s * .07, .5, .31, .062) : mt(s * .2, .25, .22, .062)]); });
      return junta(L); };
    const gCuA = cuerpo(1), gCuB = cuerpo(0);
    const gCab = junta([[esf(18, 12), BL, mt(0, .2, .03, .25, .225, .235)], [esf(12, 9), CREMA, mt(-.095, .125, .2, .1, .085, .08)], [esf(12, 9), CREMA, mt(.095, .125, .2, .1, .085, .08)],
      [esf(8, 6), ROSA, mt(0, .19, .268, .038, .026, .026)], [esf(12, 8), NEGRO, mt(-.118, .255, .21, .043, .05, .035)], [esf(12, 8), NEGRO, mt(.118, .255, .21, .043, .05, .035)],
      [esf(6, 4), BL, mt(-.108, .275, .24, .014)], [esf(6, 4), BL, mt(.128, .275, .24, .014)], [esf(8, 5), ROSA, mt(-.17, .15, .15, .05, .035, .03)], [esf(8, 5), ROSA, mt(.17, .15, .15, .05, .035, .03)],
      [new T.BoxGeometry(.052, .05, .02, 1, 1, 1), BL, mt(0, .082, .262)]]);
    const gOre = junta([[esf(12, 10), BL, mt(0, .25, 0, .07, .26, .036)], [esf(10, 8), ROSA, mt(0, .24, .022, .04, .2, .02)]]);
    /* zanahoria de gominola: la punta hacia +y, las hojas en la base; estrías como las de molde */
    const gZan = (() => { const pts = [], L = .36; for (let i = 0; i <= 18; i++) { const u = i / 18, r = u < .08 ? .078 * Math.sin(u / .08 * Math.PI / 2) : .078 * Math.pow(1 - (u - .08) / .92, .8) + .008; pts.push(new T.Vector2(Math.max(.001, r * (1 + .05 * Math.sin(u * 46))), u * L)); }
      const z = new T.LatheGeometry(pts, 14), Lh = [[z, NARANJA]]; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .4, s = k % 2 ? .8 : 1; Lh.push(cap(V3(Math.cos(a) * .018, .01, Math.sin(a) * .018), V3(Math.cos(a) * .075 * s, -.13 * s, Math.sin(a) * .075 * s), .03, k % 2 ? VERDE2 : VERDE)); } Lh.push([esf(12, 8), NARANJA2, mt(0, .02, 0, .07, .03, .07)]); return junta(Lh); })();
    const TINTES = [0xffffff, 0xfff0e0, 0xf3e6ff, 0xffe1ea, 0xe9dccb, 0xd9d4de].map(h => peluche(std({ vertexColors: true, color: K(h), roughness: .95, envMapIntensity: .18 })));
    const mZan = gominola(std({ vertexColors: true, roughness: .16, envMapIntensity: 1.1, transparent: true, opacity: .9 }));
    const CONEJOS = [], NUBES = c.nubesConejo || [], gNub = [], BOCA = V3(0, .7, .3), COLA = V3(0, -.26, .12).normalize();
    const hazConejo = (tinte, come) => { const g = new T.Group(), cu = new T.Mesh(come ? gCuA : gCuB, tinte), cab = new T.Group(), ca = new T.Mesh(gCab, tinte), oi = new T.Mesh(gOre, tinte), od = new T.Mesh(gOre, tinte);
      cab.position.set(0, .58, .05); oi.position.set(-.1, .38, -.02); od.position.set(.1, .38, -.02); cab.add(ca, oi, od); g.add(cu, cab); let zan = null;
      if (come) { zan = new T.Mesh(gZan, mZan); zan.quaternion.setFromUnitVectors(EJE_Y, COLA.clone().negate()); g.add(zan); } return { g, cab, oi, od, zan }; };
    NUBES.forEach((N, i) => { const G = new T.Group(); W.add(G); gNub.push(G); const r = semilla(700 + i * 37), E = N.esf;
      N.alto = (x, z) => { let y = -1e9; for (let k = 0; k < E.length; k++) { const e = E[k], d2 = (x - e[0]) * (x - e[0]) + (z - e[2]) * (z - e[2]); if (d2 < e[3] * e[3]) y = Math.max(y, e[1] + e[4] * Math.sqrt(e[3] * e[3] - d2)); } return y; };
      const haciaVia = Math.atan2(N.yo[0] - N.x, N.yo[2] - N.z), n = 3 + (i % 2);
      for (let k = 0; k < n; k++) { const come = k !== 1, s = k === 2 ? .85 + r() * .15 : 1.3 + r() * .4, b = hazConejo(TINTES[Math.floor(r() * TINTES.length)], come), a = haciaVia + (k - (n - 1) / 2) * 1.05 + (r() - .5) * .3, d = N.r * (come ? .38 + r() * .2 : .5);
        let x = N.x + Math.sin(a) * d, z = N.z + Math.cos(a) * d, y = N.alto(x, z); if (y < -1e8) { x = N.x; z = N.z; y = N.alto(x, z); }
        b.g.scale.setScalar(s); b.g.position.set(x, y - .07 * s, z); G.add(b.g); CONEJOS.push(Object.assign(b, { N, s, come, f: r() * 40, x, y, z, a0: a, rad: d, ry: Math.atan2(N.yo[0] - x, N.yo[2] - z) + (r() - .5) * .7, w: r() < .5 ? 1 : -1, aire: 0, mira: 0, eta: r() })); }
      /* zanahorias de gominola plantadas en la nube, con las hojas fuera */
      const nz = 5, Iz = new T.InstancedMesh(gZan, mZan, nz); for (let k = 0; k < nz; k++) { const a = r() * TAU, d = N.r * (.25 + r() * .55), x = N.x + Math.sin(a) * d, z = N.z + Math.cos(a) * d, y = N.alto(x, z), s = 2.2 + r() * 1.6; o3.position.set(x, (y < -1e8 ? N.y : y) + .36 * s * .45, z); o3.rotation.set(Math.PI + (r() - .5) * .5, r() * TAU, (r() - .5) * .5); o3.scale.setScalar(s); o3.updateMatrix(); Iz.setMatrixAt(k, o3.matrix); } Iz.frustumCulled = false; G.add(Iz); });

    const lado = V3(0, 0, 0), panDe = (x, z, pos, fw) => { lado.set(-fw.z, 0, fw.x); const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz) || 1; return cl((dx * lado.x + dz * lado.z) / d, -1, 1); };
    /* v47.6 · los conejitos de las nubes se dibujan por lotes (5 llamadas en vez de ~18 por nube) */
    const LTC = c.lote ? c.lote(W) : null; if (LTC) { gNub.forEach(G => LTC.absorbe(G)); LTC.monta(); }
    /* v46.7 · conejos de la granja y del prado: el mismo peluche articulado que los de las nubes (cuerpo, cabeza y dos orejas),
       por instancias y solo los que están cerca. El movimiento (tandas de brincos, sentarse) lo sigue llevando onride-mevisky-vida.js. */
    const GRJ = [], mA = new T.Matrix4(), mB = new T.Matrix4(), mC2 = new T.Matrix4(), qA = new T.Quaternion(), eA = new T.Euler(), vA = V3(0, 0, 0), vS = V3(1, 1, 1);
    const montaGranja = () => { const VD = c.vida && c.vida(); if (!VD || !VD.CON || !VD.CON.length) return; const P = []; VD.CON.forEach(o => { if (P.indexOf(o.g) < 0) P.push(o.g); });
      P.forEach(g => { const L = VD.CON.filter(o => o.g === g), n = L.length, mk = (geo, k) => { const m = new T.InstancedMesh(geo, TINTES[0], n * k); m.frustumCulled = false; m.count = 0; m.setColorAt(0, K(0xffffff)); g.add(m); return m; }; GRJ.push({ g, L, cu: mk(gCuB, 1), ca: mk(gCab, 1), or: mk(gOre, 2) }); }); VD.peluche = 1; };
    const trs = (m, x, y, z, rx, ry, rz, sx, sy, sz) => { eA.set(rx, ry, rz, 'YXZ'); qA.setFromEuler(eA); vA.set(x, y, z); vS.set(sx, sy, sz); return m.compose(vA, qA, vS); };
    const mueveGranja = (dt, reloj, pos) => { if (!GRJ.length) { if (c.vida && c.vida()) montaGranja(); return; }
      GRJ.forEach(G => { let n = 0; if (G.g.visible) G.L.forEach(o => { if (!o.fino || !o.st) return; const q = o.st, s = o.s * .42, t = reloj + o.f, dx = pos.x - q.x, dz = pos.z - q.z;
          /* cuerpo: se encoge antes de saltar, se estira y cabecea en el aire, se asienta al caer */
          const cab = q.aire ? (.5 - q.hh) * .75 : q.sen * -.16, est = 1 + q.salto * .16 - q.ap * .16, anc = 1 - q.salto * .07 + q.ap * .1, resp = 1 + Math.sin(t * 2.3) * .012;
          trs(mA, q.x, q.y + .1, q.z, cab, q.ry, 0, s * anc, s * est * resp, s * anc); G.cu.setMatrixAt(n, mA); G.cu.setColorAt(n, o.col);
          /* cabeza: compensa el cabeceo, mira a quien pasa cuando está quieto y olisquea */
          let rel = 0; if (!q.aire && q.d < 30) { rel = Math.atan2(dx, dz) - q.ry; rel = cl(Math.atan2(Math.sin(rel), Math.cos(rel)), -1.2, 1.2); } o.mira = (o.mira || 0) + (rel - (o.mira || 0)) * Math.min(1, dt * 4);
          const huele = q.tanda ? 0 : Math.sin(t * 9) * .02 + Math.sin(t * .8) * .08; trs(mB, 0, .58, .05, -cab * .8 + huele - q.salto * .1, o.mira, Math.sin(t * .7) * .05 * (1 - q.salto), 1, 1, 1); mB.premultiply(mA); G.ca.setMatrixAt(n, mB); G.ca.setColorAt(n, o.col);
          /* orejas: hacia atrás con el aire del salto, tiesas al sentarse, con algún temblor */
          const tic = Math.sin(t * .41 + 1) > .9 ? Math.sin(t * 24) * .18 : 0, atras = -.12 - q.salto * .85 - q.ap * .25 + q.sen * .1;
          trs(mC2, -.1, .38, -.02, atras + tic, 0, .2 + q.salto * .12, 1, 1, 1); mC2.premultiply(mB); G.or.setMatrixAt(n * 2, mC2); G.or.setColorAt(n * 2, o.col);
          trs(mC2, .1, .38, -.02, atras - tic * .6 + Math.sin(t * .9) * .05, 0, -.2 - q.salto * .12, 1, 1, 1); mC2.premultiply(mB); G.or.setMatrixAt(n * 2 + 1, mC2); G.or.setColorAt(n * 2 + 1, o.col); n++; });
        G.cu.count = G.ca.count = n; G.or.count = n * 2; if (n) [G.cu, G.ca, G.or].forEach(m => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }); }); };
    const mueveConejos = (dt, reloj, pos, fw, SN) => { NUBES.forEach((N, i) => { gNub[i].visible = Math.hypot(N.x - pos.x, N.z - pos.z) < 82; });
      CONEJOS.forEach(b => { if (!b.g.parent.visible) return; const t = reloj + b.f, dx = pos.x - b.x, dz = pos.z - b.z, d = Math.hypot(dx, dz), cerca = d < 34;
        /* la cabeza se vuelve hacia quien pasa */
        let rel = 0; if (cerca) { rel = Math.atan2(dx, dz) - b.g.rotation.y; rel = cl(Math.atan2(Math.sin(rel), Math.cos(rel)), -1.1, 1.1); } b.mira += (rel - b.mira) * Math.min(1, dt * 3.5);
        const oreja = Math.sin(t * .9) * .06 + (Math.sin(t * .37 + 1) > .93 ? Math.sin(t * 22) * .16 : 0);
        if (b.come) { /* roe la zanahoria: se va acortando y, al acabarla, saca otra */
          const ciclo = 11 + (b.f % 5), u = (t % ciclo) / ciclo, roe = u < .86, largo = roe ? 1 - u / .86 * .72 : mz(.28, 1, ss(.9, 1, u)) * (u < .9 ? ss(.9, .86, u) : 1), nib = roe ? Math.sin(t * 15) : 0, pausa = Math.sin(t * .5) > .75 ? 0 : 1;
          b.g.rotation.set(0, b.ry + Math.sin(t * .3) * .12, 0); b.g.position.y = b.y - .07 * b.s + Math.abs(Math.sin(t * 1.3)) * .012 * b.s; b.g.scale.set(b.s, b.s * (1 + Math.sin(t * 2.1) * .012), b.s);
          b.cab.rotation.set(.1 + nib * .035 * pausa + (cerca ? -.12 : 0), b.mira * (cerca ? .85 : 0), Math.sin(t * .7) * .04); b.oi.rotation.set(-.12 + oreja, 0, .2 + nib * .02); b.od.rotation.set(-.12 - oreja * .6, 0, -.2 - nib * .02);
          const L = Math.max(.02, largo); b.zan.scale.set(mz(.8, 1, L), L, mz(.8, 1, L)); b.zan.position.copy(BOCA).addScaledVector(COLA, .36 * L + .01 - nib * .006 * pausa); b.zan.visible = largo > .03; }
        else { /* brinca en corro por la nube, que hace de cama elástica */
          const per = 1.25, u = (t % per) / per, enAire = u < .62 ? 1 : 0, h = enAire ? u / .62 : 0, salto = 4 * h * (1 - h), ap = enAire ? 0 : Math.sin((u - .62) / .38 * Math.PI);
          if (enAire) b.a0 += b.w * dt * 1.5 / Math.max(1, b.rad); const x = b.N.x + Math.sin(b.a0) * b.rad, z = b.N.z + Math.cos(b.a0) * b.rad; let y = b.N.alto(x, z); if (y < -1e8) y = b.y; b.y += (y - b.y) * Math.min(1, dt * 6); b.x = x; b.z0 = z;
          b.g.position.set(x, b.y - .07 * b.s + salto * .95 * b.s, z); b.g.rotation.set((enAire ? (h - .5) * -.7 : 0), b.a0 + (b.w > 0 ? Math.PI / 2 : -Math.PI / 2), 0, 'YXZ'); b.g.scale.set(b.s * (1 + ap * .12), b.s * (1 - ap * .2 + salto * .08), b.s * (1 + ap * .12));
          b.cab.rotation.set(-.15 + salto * .2, b.mira * .6, 0); const cae = enAire ? (h - .5) * 1.1 : -.3 * ap; b.oi.rotation.set(-.35 + cae, 0, .22); b.od.rotation.set(-.35 + cae * .85, 0, -.22);
          if (SN && !enAire && b.aire && d < 30) SN.boing(panDe(x, z, pos, fw), 1.6 * ss(32, 8, d)); b.aire = enAire; } }); };

    /* =====================================================================
       AVIONETA
       ===================================================================== */
    const AV = new T.Group(); AV.visible = false; AV.scale.setScalar(1.15); W.add(AV); const HEL = new T.Group(), PILOTO = { ok: false };
    const sM = c.sAvion, AZUL = K(0x58b7e6), AZUL2 = K(0x2f86c4), MARFIL = K(0xfff0cf), ROJO = K(0xe23a44), AMAR = K(0xffc83a), GRIS = K(0x3b3f4a), ACERO = K(0xcfd6de), MADERA = K(0x8a5a2c), CUERO = K(0x6b3f22);
    { /* fuselaje: de revolución, morro hacia +z */
      const pf = [[0, -3.25], [.07, -3.22], [.17, -2.9], [.3, -1.9], [.42, -.8], [.5, .3], [.54, 1.3], [.56, 2.0], [.55, 2.35]].map(p => new T.Vector2(p[0], p[1])), fus = new T.LatheGeometry(new T.SplineCurve(pf).getPoints(40), 36); fus.rotateX(Math.PI / 2); fus.scale(1, 1.12, 1);
      const pm = [[.55, 2.35], [.58, 2.42], [.57, 2.6], [.5, 2.72], [.3, 2.78], [0.001, 2.8]].map(p => new T.Vector2(p[0], p[1])), morro = new T.LatheGeometry(new T.SplineCurve(pm).getPoints(16), 36); morro.rotateX(Math.PI / 2); morro.scale(1, 1.12, 1);
      const franja = new T.LatheGeometry([new T.Vector2(.552, 1.75), new T.Vector2(.568, 1.85), new T.Vector2(.566, 1.95)], 36); franja.rotateX(Math.PI / 2); franja.scale(1, 1.12, 1);
      /* alas: planta redondeada con canto suave */
      const planta = (env2, cu, r) => { const s = new T.Shape(), hx = env2 / 2, hz = cu / 2; s.moveTo(-hx + r, -hz); s.lineTo(hx - r, -hz); s.absarc(hx - r, -hz + r, r, -Math.PI / 2, 0); s.lineTo(hx, hz - r * .6); s.absarc(hx - r * .6, hz - r * .6, r * .6, 0, Math.PI / 2); s.lineTo(-hx + r * .6, hz); s.absarc(-hx + r * .6, hz - r * .6, r * .6, Math.PI / 2, Math.PI); s.lineTo(-hx, -hz + r); s.absarc(-hx + r, -hz + r, r, Math.PI, Math.PI * 1.5);
        const g = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelThickness: .04, bevelSize: .05, bevelSegments: 5, curveSegments: 14 }); g.rotateX(Math.PI / 2); g.translate(0, .075, 0); return g; };
      const L = [[fus, AZUL], [morro, AMAR], [franja, MARFIL],
        [planta(7.6, 1.3, .55), MARFIL, mt(0, 1.42, .95)], [planta(6.9, 1.2, .5), MARFIL, mt(0, -.36, .55)],
        [planta(1.0, 1.32, .4), ROJO, mt(-3.32, 1.425, .95, 1, 1.06, 1)], [planta(1.0, 1.32, .4), ROJO, mt(3.32, 1.425, .95, 1, 1.06, 1)],
        [planta(2.7, .8, .36), MARFIL, mt(0, .12, -2.85)]];
      /* deriva y timón */
      { const s = new T.Shape(); s.moveTo(-.55, 0); s.quadraticCurveTo(-.5, .95, .1, 1.0); s.quadraticCurveTo(.55, .95, .5, .1); s.lineTo(.45, 0); const g = new T.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelThickness: .025, bevelSize: .03, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -.02); g.rotateY(Math.PI / 2); L.push([g, ROJO, mt(0, .2, -2.85)]); }
      /* montantes y tensores entre las alas */
      [-1, 1].forEach(s => { [[2.3, .55, 1.4], [2.3, .1, .45]].forEach(q => L.push(cil(V3(s * q[0], -.3, q[1]), V3(s * q[0], 1.45, q[2]), .032, ACERO))); L.push(cil(V3(s * 2.3, -.3, .55), V3(s * 2.3, 1.45, .45), .008, GRIS, 5)); L.push(cil(V3(s * 2.3, -.3, .1), V3(s * 2.3, 1.45, 1.4), .008, GRIS, 5));
        [[.34, .5, 1.35], [.34, .5, .55]].forEach(q => L.push(cil(V3(s * q[0], q[1], q[2] - .2), V3(s * .55, 1.45, q[2]), .028, ACERO)));
        /* tren: patas, eje y ruedas con carenado */
        L.push(cil(V3(s * .3, -.45, 1.5), V3(s * .82, -1.18, 1.45), .035, ACERO)); L.push(cil(V3(s * .3, -.45, .9), V3(s * .82, -1.18, 1.45), .03, ACERO));
        const rueda = new T.TorusGeometry(.2, .095, 12, 26); rueda.rotateY(Math.PI / 2); L.push([rueda, GRIS, mt(s * .9, -1.2, 1.45)]); L.push([esf(16, 10), MARFIL, mt(s * .9, -1.2, 1.45, .1, .17, .17)]);
        L.push([esf(18, 12), ROJO, mt(s * .9, -1.08, 1.42, .16, .24, .36)]); });
      L.push(cil(V3(-.9, -1.2, 1.45), V3(.9, -1.2, 1.45), .025, ACERO)); L.push(cil(V3(0, -.35, -2.7), V3(0, -.7, -3.0), .025, ACERO)); L.push([esf(10, 8), GRIS, mt(0, -.72, -3.02, .06)]);
      /* motor en estrella detrás del morro */
      for (let k = 0; k < 7; k++) { const a = k * TAU / 7; L.push(cil(V3(Math.cos(a) * .4, Math.sin(a) * .45, 2.2), V3(Math.cos(a) * .64, Math.sin(a) * .72, 2.2), .085, GRIS, 12)); L.push([esf(10, 8), ACERO, mt(Math.cos(a) * .65, Math.sin(a) * .73, 2.2, .09, .09, .09)]); }
      /* cabina abierta: brocal acolchado y fondo oscuro */
      { const aro = new T.TorusGeometry(.36, .045, 12, 30); aro.rotateX(Math.PI / 2); L.push([aro, CUERO, mt(0, .56, -.35, 1, 1, 1.25)]); const fondo = new T.CircleGeometry(.36, 26); fondo.rotateX(-Math.PI / 2); L.push([fondo, K(0x241a14), mt(0, .5, -.35, 1, 1, 1.25)]); }
      AV.add(new T.Mesh(junta(L), std({ vertexColors: true, roughness: .34, envMapIntensity: .75 })));
      /* parabrisas */
      { const g = new T.SphereGeometry(.4, 22, 12, 0, Math.PI, 0, Math.PI * .5); basura.push(g); const m = new T.MeshStandardMaterial({ color: K(0xdff4ff), roughness: .05, transparent: true, opacity: .28, envMap: env || null, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false }); basura.push(m); const o = new T.Mesh(g, m); o.position.set(0, .5, .18); o.scale.set(1, .95, .7); AV.add(o); }
      /* hélice: cono, dos palas de madera y el disco que deja al girar */
      { const cono = new T.ConeGeometry(.2, .42, 24); cono.rotateX(Math.PI / 2); const Lh = [[cono, ROJO, mt(0, 0, .2)]]; [0, Math.PI].forEach(a => Lh.push([esf(18, 10), MADERA, mt(Math.cos(a) * .62, Math.sin(a) * .62, .06, .62, .11, .03, 0, 0, a)]));
        HEL.add(new T.Mesh(junta(Lh), std({ vertexColors: true, roughness: .4 }))); const dg = new T.CircleGeometry(1.24, 40), dm = new T.MeshBasicMaterial({ color: K(0xfff2d8), transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false }); basura.push(dg, dm); const d = new T.Mesh(dg, dm); d.position.z = .08; HEL.add(d); HEL.position.set(0, 0, 2.8); AV.add(HEL); } }
    /* bufanda al viento: una cinta que ondea hacia atrás desde el cuello */
    const NB = 14, bufG = new T.PlaneGeometry(1, 1, NB, 1), bufM = std({ color: K(0xff4a5c), roughness: .8, side: T.DoubleSide }), BUF = new T.Mesh(bufG, bufM); basura.push(bufG); BUF.frustumCulled = false; AV.add(BUF); const CUELLO = V3(0, 1.05, -.42);
    const ondea = t => { const P = bufG.attributes.position; for (let i = 0; i <= NB; i++) { const u = i / NB, z = CUELLO.z - .06 - u * 1.5, y = CUELLO.y + Math.sin(t * 9 - u * 7) * .09 * u + u * .12, x = CUELLO.x + Math.sin(t * 7 - u * 5.5 + 1) * .14 * u - .1 * u, an = .055 * (1 - u * .35); P.setXYZ(i, x, y + an, z); P.setXYZ(i + NB + 1, x + Math.sin(t * 8 - u * 6) * .03, y - an, z); } P.needsUpdate = true; bufG.computeVertexNormals(); };

    /* el traje de vuelo: cazadora de cuero con cuello y puños de borrego, pintada sobre el cuerpo (del cuello a las muñecas), con su cremallera */
    const traje = m => { m.roughness = .62; m.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 vBind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBind = position;');
      sh.fragmentShader = 'varying vec3 vBind;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float axB = abs( vBind.x );\n if ( vBind.y < 1.478 && axB < .668 ) { vec3 cu = vec3( .26, .105, .04 ) * ( .96 + .04 * sin( vBind.y * 90. ) * sin( vBind.x * 70. + vBind.z * 60. ) );\n float borr = max( smoothstep( .615, .63, axB ), smoothstep( 1.425, 1.44, vBind.y ) * step( axB, .13 ) );\n borr = max( borr, 1. - smoothstep( .985, 1.0, vBind.y ) ) * step( .93, vBind.y ) + borr * step( vBind.y, .93 ) * 0.;\n cu = mix( cu, vec3( .86, .74, .52 ), clamp( borr, 0., 1. ) );\n float crem = ( 1. - smoothstep( .004, .009, axB ) ) * step( 0., vBind.z ) * step( 1.0, vBind.y ) * step( vBind.y, 1.42 );\n cu = mix( cu, vec3( .7, .72, .76 ), crem );\n if ( vBind.y < .93 ) cu = vec3( .12, .1, .09 );\n diffuseColor.rgb = cu; }'); }; m.customProgramCacheKey = () => 'mvsTraje'; };

    /* la piloto: la corredora de MSGAME, sentada en la cabina, con sus gafas de aviadora */
    const cargaPiloto = async () => { await lib('lib/gltf.js', () => T.GLTFLoader); const gl = await new Promise((ok, ko) => new T.GLTFLoader().load(raiz + 'packs/racer/corredora.glb?v=' + c.VER, ok, undefined, ko)); if (c.fin()) return;
      const P = gl.scene, H = {}, E = 1.3; P.traverse(o => { if (o.isBone) H[o.name] = o; if (o.isMesh) { o.frustumCulled = false; basura.push(o.geometry); [].concat(o.material).forEach(m => { basura.push(m); if (m.map) tira.push(m.map); m.envMap = env || null; m.envMapIntensity = .3; if (/superhero/i.test(o.name)) traje(m); }); } });
      const hace = ['pelvis', 'spine_03', 'neck_01', 'Head', 'upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'thigh_r']; if (hace.some(n => !H[n])) throw new Error('corredora: faltan huesos');
      P.scale.setScalar(E); AV.add(P); AV.updateMatrixWorld(true);
      /* que mire hacia el morro (+z): se mide hacia dónde le queda la punta de los pies */
      if (H.ball_l && H.foot_l) { const pie = AV.worldToLocal(H.foot_l.getWorldPosition(V3(0, 0, 0))), punta = AV.worldToLocal(H.ball_l.getWorldPosition(V3(0, 0, 0))); if (punta.z < pie.z) { P.rotation.y = Math.PI; AV.updateMatrixWorld(true); } }
      /* las piernas quedan dentro del fuselaje: se recogen */
      H.thigh_l.scale.setScalar(.02); H.thigh_r.scale.setScalar(.02);
      /* sentada: la cadera en el fondo de la cabina */
      const pel = AV.worldToLocal(H.pelvis.getWorldPosition(V3(0, 0, 0))); P.position.set(P.position.x - pel.x, P.position.y + .4 - pel.y, P.position.z - .38 - pel.z); AV.updateMatrixWorld(true);
      /* gafas de aviadora: se colocan sobre los ojos (se mide dónde están) y se cuelgan del hueso de la cabeza */
      let ojos = null; P.traverse(o => { if (o.isSkinnedMesh && /eyes/i.test(o.name)) ojos = o; });
      const cen = V3(0, 0, 0), izq = V3(0, 0, 0), der = V3(0, 0, 0); let ni = 0, nd = 0, frente = 0;
      if (ojos) { const pa = ojos.geometry.attributes.position, tmp = V3(0, 0, 0); for (let i = 0; i < pa.count; i += 3) { tmp.fromBufferAttribute(pa, i); if (ojos.boneTransform) ojos.boneTransform(i, tmp); else if (ojos.applyBoneTransform) ojos.applyBoneTransform(i, tmp); tmp.applyMatrix4(ojos.matrixWorld); AV.worldToLocal(tmp); cen.add(tmp); if (tmp.x < 0) { izq.add(tmp); ni++; } else { der.add(tmp); nd++; } frente = Math.max(frente, tmp.z); } cen.multiplyScalar(1 / Math.max(1, ni + nd)); izq.multiplyScalar(1 / Math.max(1, ni)); der.multiplyScalar(1 / Math.max(1, nd)); }
      if (ojos && ni && nd) { const G = new T.Group(), sep = Math.max(.05, (der.x - izq.x)), rr = sep * .5, L = [], zf = cen.z + sep * .42;
        [izq, der].forEach(o => { const aro = new T.TorusGeometry(rr, rr * .3, 12, 28); L.push([aro, CUERO, mt(o.x * 1.12, o.y + rr * .12, zf, 1.08, 1, 1)]); const tapa = new T.CylinderGeometry(rr * 1.2, rr * 1.25, rr * .5, 24, 1, true); tapa.rotateX(Math.PI / 2); L.push([tapa, CUERO, mt(o.x * 1.12, o.y + rr * .12, zf - rr * .3, 1.08, 1, 1)]); });
        L.push(cil(V3(izq.x * .35, cen.y + rr * .2, zf), V3(der.x * .35, cen.y + rr * .2, zf), rr * .2, ACERO));
        /* la correa, alrededor de la cabeza */
        { const rc = sep * 1.22, cor = new T.TorusGeometry(rc, rr * .2, 8, 36, Math.PI * 1.5); cor.rotateX(Math.PI / 2); cor.rotateY(Math.PI * .75); L.push([cor, CUERO, mt(0, cen.y + rr * .12, zf - rc * 1.02, 1, 1, 1.12)]); }
        const gg = junta(L); G.add(new T.Mesh(gg, std({ vertexColors: true, roughness: .5, envMapIntensity: .6 })));
        const lg = new T.CircleGeometry(rr * .98, 24), lm = new T.MeshStandardMaterial({ color: K(0x9fe0ff), roughness: .05, metalness: .3, envMap: env || null, envMapIntensity: 2.2, transparent: true, opacity: .62 }); basura.push(lg, lm); [izq, der].forEach(o => { const l = new T.Mesh(lg, lm); l.position.set(o.x * 1.12, o.y + rr * .12, zf + rr * .08); l.scale.x = 1.08; G.add(l); });
        AV.add(G); H.Head.attach(G);
        /* y el nudo de la bufanda al cuello */
        const cu = AV.worldToLocal(H.neck_01.getWorldPosition(V3(0, 0, 0))); CUELLO.set(cu.x, cu.y + .02, cu.z - .07); const nudo = new T.Mesh(new T.TorusGeometry(.075, .034, 10, 24), bufM); basura.push(nudo.geometry); nudo.rotation.x = Math.PI / 2; nudo.position.set(cu.x, cu.y + .01, cu.z + .01); nudo.scale.set(1, 1.1, 1); AV.add(nudo); H.neck_01.attach(nudo); }
      const rep = {}; Object.keys(H).forEach(n => { rep[n] = H[n].quaternion.clone(); });
      /* ¿qué brazo queda del lado por el que pasas? (pasas por −x de la avioneta) */
      const xr = AV.worldToLocal(H.hand_r.getWorldPosition(V3(0, 0, 0))).x, sal = xr < 0 ? 'r' : 'l', otro = sal === 'r' ? 'l' : 'r';
      Object.assign(PILOTO, { ok: true, P, H, rep, sal, otro }); };
    /* gira un hueso (desde su reposo) para que apunte hacia su hijo en la dirección dada, en ejes de la avioneta */
    const apunta = (b, hijo, dir, rep) => { b.quaternion.copy(rep); b.updateWorldMatrix(true, true); b.getWorldPosition(v1); hijo.getWorldPosition(v2); v2.sub(v1).normalize(); v3.copy(dir).normalize().transformDirection(AV.matrixWorld); q1.setFromUnitVectors(v2, v3); b.getWorldQuaternion(q2); b.parent.getWorldQuaternion(q3); b.quaternion.copy(q3.invert()).multiply(q1).multiply(q2); };
    const d1 = V3(0, 0, 0), d2 = V3(0, 0, 0);
    const posaPiloto = (t, saludo, haciaTi) => { const p = PILOTO; if (!p.ok) return; const H = p.H, R0 = p.rep, s = p.sal, o = p.otro, lx = -1;
      /* el brazo de tu lado, arriba y saludando; el otro, a la palanca */
      const w = Math.sin(t * 9.5), alto = mz(.25, 1, saludo);
      apunta(H['upperarm_' + s], H['lowerarm_' + s], d1.set(lx * mz(.5, .62, saludo), mz(-.55, .78, saludo), mz(.5, .05, saludo)), R0['upperarm_' + s]);
      apunta(H['lowerarm_' + s], H['hand_' + s], d1.set(lx * (.12 + w * .5 * saludo), mz(-.2, 1, alto), mz(.9, .08, saludo)), R0['lowerarm_' + s]);
      apunta(H['upperarm_' + o], H['lowerarm_' + o], d1.set(.28, -.8, .3), R0['upperarm_' + o]); apunta(H['lowerarm_' + o], H['hand_' + o], d1.set(-.35, -.7, .6), R0['lowerarm_' + o]);
      /* la cabeza, hacia ti */
      H.Head.quaternion.copy(R0.Head); H.Head.updateWorldMatrix(true, false); v3.set(0, 1, 0).transformDirection(AV.matrixWorld); q1.setFromAxisAngle(v3, haciaTi); H.Head.getWorldQuaternion(q2); H.Head.parent.getWorldQuaternion(q3); H.Head.quaternion.copy(q3.invert()).multiply(q1).multiply(q2); };

    /* sonido del motor: se acerca, pasa con su cambio de tono y se aleja */
    let MOT = null; const motor = (SN, vol, tono) => { if (!SN || !SN.A || !SN.sal) return; if (!MOT) { if (vol < .002) return; const A = SN.A, g = A.createGain(), f = A.createBiquadFilter(), hp = A.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 1500; hp.type = 'highpass'; hp.frequency.value = 110; const os = [118, 177.5, 236.6].map((fr, i) => { const o = A.createOscillator(), go = A.createGain(); o.type = i ? 'square' : 'sawtooth'; o.frequency.value = fr; go.gain.value = [.5, .22, .12][i]; o.connect(go); go.connect(f); o.start(); return o; }); f.connect(hp); hp.connect(g); g.connect(SN.sal); MOT = { A, g, os, f0: [118, 177.5, 236.6] }; }
      if (MOT.A.state === 'closed') return; const t = MOT.A.currentTime; MOT.g.gain.setTargetAtTime(vol, t, .08); MOT.os.forEach((o, i) => o.frequency.setTargetAtTime(MOT.f0[i] * tono, t, .06)); };
    const paraMotor = () => { if (MOT) { try { MOT.os.forEach(o => o.stop()); MOT.g.disconnect(); } catch (e) {} MOT = null; } };

    const pA = V3(0, 0, 0), pB = V3(0, 0, 0); let dAnt = 0, cruzo = 0;
    const mueveAvion = (dt, reloj, pos, vivo, est, fw, SN) => { const ds = sM - est.s; if (ds > 190 || ds < -90) { if (AV.visible) { AV.visible = false; motor(SN, 0, 1); } cruzo = ds < 0 ? 1 : 0; return; }
      AV.visible = true; const ad = Math.abs(ds), av = (ad < 40 ? ad * .35 : 14 + (ad - 40) * 1.5) * (ds < 0 ? -1 : 1), sp = sM + av, dist = ad + Math.abs(av), lejos = ss(70, 330, dist), lat = mz(7.6, 1.2, lejos), dy = mz(-1.3, 9, ss(40, 380, dist)) + Math.sin(reloj * .8) * .25;
      R.en(sp, lat, dy, pA); R.en(sp - 6, mz(7.6, 1.2, ss(70, 330, dist + (ds > 0 ? -6 : 6))), dy - (ds > 0 ? .12 : -.25) * ss(40, 120, dist), pB); AV.position.copy(pA); AV.up.set(0, 1, 0); AV.lookAt(pB);
      const cerca = ss(150, 30, dist), alabeo = Math.sin(reloj * 3.1) * .22 * cerca * (ds > 0 ? 1 : .3) + Math.sin(reloj * 1.1) * .04; AV.rotateZ(alabeo); AV.rotateX(-.05); HEL.rotation.z -= dt * 38; AV.updateMatrixWorld(true);
      /* la piloto: te ve venir, levanta el brazo y te sigue con la cabeza al cruzarse */
      AV.worldToLocal(v1.copy(pos)); const haciaTi = cl(Math.atan2(v1.x, v1.z), -1.35, 1.35) * ss(160, 60, dist); posaPiloto(reloj, ss(170, 90, dist) * (ds > -40 ? 1 : ss(-85, -40, ds)), haciaTi); ondea(reloj);
      if (SN) { const d = AV.position.distanceTo(pos), vr = dt > 0 ? (dAnt - d) / dt : 0; dAnt = d; motor(SN, vivo ? .2 * Math.pow(ss(420, 10, d), 2.2) : 0, cl(1 + vr / 150, .72, 1.4));
        if (vivo && ds < 0 && !cruzo) { cruzo = 1; SN.paso(.6, 1.1); } else if (ds > 0) cruzo = 0; } };

    /* =====================================================================
       MARIPOSAS (v46.3): alas de dos lóbulos por lado, con anillos de color (centro claro, color vivo, filo oscuro), que baten cerrándose en V
       sobre el cuerpo. Revolotean junto a la pista a la salida y a la vuelta, y un par acompaña a la cabina durante el rodaje.
       ===================================================================== */
    const uTm = { value: 0 };
    const gMar = (() => { const P = [], N = [], C = [], A = [], ANI = [[0, 1.7], [.34, 1.45], [.58, 1], [.8, 1], [.93, .7], [1, .05]], S = 14;
      const v = (q, col, al) => { P.push(q[0], q[1], q[2]); N.push(0, 1, 0); C.push(col, col, col * (col > 1 ? .8 : 1)); A.push(al); };
      const lob = (cx, cz, rx, rz, rot, sd) => { const pt = (t, k) => { const a = k / S * TAU, x = Math.cos(a) * rx * t, z = Math.sin(a) * rz * t; return [cx + x * Math.cos(rot) - z * Math.sin(rot), 0, cz + x * Math.sin(rot) + z * Math.cos(rot)]; };
        for (let r = 0; r < ANI.length - 1; r++) for (let k = 0; k < S; k++) { const t0 = ANI[r][0], t1 = ANI[r + 1][0], c0 = ANI[r][1], c1 = ANI[r + 1][1], a = pt(t0, k), b = pt(t0, k + 1), c2 = pt(t1, k), d = pt(t1, k + 1); if (r > 0) { v(a, c0, sd); v(c2, c1, sd); v(b, c0, sd); } v(b, c0, sd); v(c2, c1, sd); v(d, c1, sd); } };
      [-1, 1].forEach(sd => { lob(sd * .108, .048, .108, .08, sd * .5, sd); lob(sd * .078, -.062, .074, .06, -sd * .45, sd); });
      [[.012, .012, .085, 0, 0], [.016, .016, .022, 0, .09]].forEach(q => { const g = new T.SphereGeometry(1, 8, 6).toNonIndexed(); g.applyMatrix4(mt(0, .002, q[4], q[0], q[1], q[2])); const p = g.attributes.position, n = g.attributes.normal; for (let k = 0; k < p.count; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(n.getX(k), n.getY(k), n.getZ(k)); C.push(.06, .05, .07); A.push(0); } g.dispose(); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aAla', new T.Float32BufferAttribute(A, 1)); basura.push(g); return g; })();
    const mMar = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); basura.push(mMar);
    mMar.onBeforeCompile = sh => { sh.uniforms.uT = uTm; sh.vertexShader = 'attribute float aAla;\nuniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position );\n#ifdef USE_INSTANCING\n float fzM = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3 + instanceMatrix[3].y;\n#else\n float fzM = 0.;\n#endif\n if ( aAla != 0. ) { float anM = abs( sin( uT * 10.5 + fzM ) ) * 1.2 - .08; float axM = abs( transformed.x ); transformed.y += axM * sin( anM ); transformed.x *= cos( anM ); }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .38;'); }; mMar.customProgramCacheKey = () => 'mvsMariposa';
    const TINTM = [0xff8a1c, 0x38b6ff, 0xffd21a, 0xff5fa8, 0x8a6bff, 0x3fd98a, 0xff5a3c, 0xffffff].map(h => K(h)), MAR = [], rm = semilla(5151);
    (c.tramosMariposa || []).forEach(q => { for (let k = 0; k < q[2]; k++) { const s = mz(q[0], q[1], (k + rm()) / q[2]), sd = rm() < .5 ? -1 : 1, a = R.en(s, sd * (2.6 + rm() * 3.2), -.45 + rm() * 1.3); MAR.push({ x: a.x, y: a.y, z: a.z, f: rm() * 60, e: 1.5 + rm() * .7, col: TINTM[Math.floor(rm() * TINTM.length)] }); } });
    const iMar = new T.InstancedMesh(gMar, mMar, Math.max(1, MAR.length)); iMar.frustumCulled = false; MAR.forEach((m, i) => iMar.setColorAt(i, m.col)); W.add(iMar);
    const iMarC = new T.InstancedMesh(gMar, mMar, 2); iMarC.frustumCulled = false; iMarC.setColorAt(0, TINTM[0]); iMarC.setColorAt(1, TINTM[1]); iMarC.visible = false; c.C.add(iMarC);
    const mueveMariposas = (reloj, pos, est) => { uTm.value = reloj; let alguna = 0;
      MAR.forEach((m, i) => { const cerca = Math.abs(m.x - pos.x) + Math.abs(m.z - pos.z) < 90; if (cerca) { alguna = 1; const t = reloj, a = t * .7 + m.f, b = t * .53 + m.f * 1.7; o3.position.set(m.x + Math.sin(a) * 1.3, m.y + Math.sin(t * 1.3 + m.f * 2) * .45 + Math.abs(Math.sin(t * 3.1 + m.f)) * .14, m.z + Math.cos(b) * 1.3); o3.rotation.set(-.3, Math.atan2(Math.cos(a) * .91, -Math.sin(b) * .69), Math.sin(t * 2 + m.f) * .15, 'YXZ'); o3.scale.setScalar(m.e); } else o3.scale.setScalar(0); o3.updateMatrix(); iMar.setMatrixAt(i, o3.matrix); });
      iMar.visible = !!alguna; if (alguna) iMar.instanceMatrix.needsUpdate = true;
      /* las dos de la cabina: revolotean delante del morro mientras se rueda y se despega */
      const k = ss(c.sMarC[0], c.sMarC[0] + 12, est.s) * ss(c.sMarC[1], c.sMarC[1] - 25, est.s); iMarC.visible = k > .01;
      if (iMarC.visible) { for (let i = 0; i < 2; i++) { const t = reloj * (i ? 1.13 : 1) + i * 2.4, lejos = (1 - k) * 7; o3.position.set((i ? -.55 : .45) + Math.sin(t * .8) * .55 + (i ? -lejos : lejos), -.12 + Math.sin(t * 1.3) * .2 + Math.abs(Math.sin(t * 3.1)) * .06 + lejos * .5, -1.55 + Math.cos(t * .6) * .35 - lejos); o3.rotation.set(-.3, Math.atan2(Math.cos(t * .8) * .44, -Math.sin(t * .6) * .21 - .6), Math.sin(t * 2) * .15, 'YXZ'); o3.scale.setScalar(.95); o3.updateMatrix(); iMarC.setMatrixAt(i, o3.matrix); } iMarC.instanceMatrix.needsUpdate = true; } };

    /* =====================================================================
       CONFETI al cruzar el arcoíris: cae por dentro de la cabina y se queda atrás
       ===================================================================== */
    const NC = 150, gCf = new T.PlaneGeometry(.085, .05), mCf = new T.MeshBasicMaterial({ side: T.DoubleSide }), iCf = new T.InstancedMesh(gCf, mCf, NC), CF = []; basura.push(gCf, mCf); iCf.frustumCulled = false; iCf.visible = false; c.C.add(iCf);
    { const rc = semilla(77), PAL = [0xff4d6d, 0xffc21a, 0x4dd0ff, 0x7be36a, 0xb48cff, 0xffffff, 0xff8a3c].map(h => K(h)); for (let i = 0; i < NC; i++) { CF.push({ x: (rc() - .5) * 5.5, y: -.2 + rc() * 2.6, z: -1.2 - rc() * 13, vy: .35 + rc() * .5, f: rc() * 30, w: 3 + rc() * 6 }); iCf.setColorAt(i, PAL[i % PAL.length]); } }
    let tCf = -1, sAnt = 0;
    const mueveConfeti = (dt, reloj, vivo, est, SN) => { if (sAnt < c.sArco && est.s >= c.sArco && est.s - sAnt < 30) { tCf = 0; if (SN && vivo) { if (SN.arcoiris) SN.arcoiris(0); else SN.toca('magia', .2, 0, 1.2); } } sAnt = est.s; if (tCf < 0) { if (iCf.visible) iCf.visible = false; return; }
      tCf += dt; if (tCf > 5.5) { tCf = -1; return; } iCf.visible = true; const vel = Math.max(4, est.v || 0) * .55;
      CF.forEach((p, i) => { const z = p.z + tCf * vel, y = p.y - tCf * p.vy, a = reloj * p.w + p.f; o3.position.set(p.x + Math.sin(a * .4) * .18, y + Math.sin(a * .7) * .05, z); o3.rotation.set(a, a * .7, a * .3); o3.scale.setScalar(z > 1.5 || y < -1.1 ? 0 : 1); o3.updateMatrix(); iCf.setMatrixAt(i, o3.matrix); }); iCf.instanceMatrix.needsUpdate = true; };

    /* =====================================================================
       AMIGOS DE MEVILAND (v46.3): personajes articulados y animados que saludan o bailan desde su nube al verte pasar
       ===================================================================== */
    const AMIGOS = [];
    const techo = N => (x, z) => { let y = -1e9; const E = N.esf; for (let k = 0; k < E.length; k++) { const e = E[k], d2 = (x - e[0]) * (x - e[0]) + (z - e[2]) * (z - e[2]); if (d2 < e[3] * e[3]) y = Math.max(y, e[1] + e[4] * Math.sqrt(e[3] * e[3] - d2)); } return y; };
    const cargaAmigos = async () => { const LN = c.nubesAmigo || []; if (!LN.length) return; await lib('lib/meshopt.js', () => window.MeshoptDecoder); await lib('lib/gltf.js', () => T.GLTFLoader); if (window.MeshoptDecoder && window.MeshoptDecoder.ready) await window.MeshoptDecoder.ready;
      const L = new T.GLTFLoader(); if (window.MeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
      await Promise.all(LN.map(N => new Promise((ok, ko) => L.load(raiz + 'packs/meviland/' + N.quien + '.glb?v=' + c.VER, ok, undefined, ko)).then(gl => { if (c.fin()) return; const g = gl.scene, G = new T.Group();
        g.traverse(o => { if (o.isMesh) { o.frustumCulled = false; basura.push(o.geometry); [].concat(o.material).forEach(m => { basura.push(m); if (m.map) tira.push(m.map); m.envMap = env || null; m.envMapIntensity = .25; }); } });
        if (window.ORQ && ORQ.gafas) ORQ.unePiel(g);   /* gafas (fase 2): el amigo en una llamada si sus piezas son de color liso */
        /* su altura de verdad, medida sobre la malla ya colocada por sus huesos */
        g.updateMatrixWorld(true); let y0 = 1e9, y1 = -1e9; const tmp = V3(0, 0, 0); g.traverse(o => { if (!o.isMesh) return; const pa = o.geometry.attributes.position, paso = Math.max(1, Math.floor(pa.count / 900)); for (let i = 0; i < pa.count; i += paso) { tmp.fromBufferAttribute(pa, i); if (o.isSkinnedMesh) { if (o.boneTransform) o.boneTransform(i, tmp); else if (o.applyBoneTransform) o.applyBoneTransform(i, tmp); } tmp.applyMatrix4(o.matrixWorld); y0 = Math.min(y0, tmp.y); y1 = Math.max(y1, tmp.y); } });
        const h = Math.max(.01, y1 - y0), e = N.alto / h; g.scale.multiplyScalar(e); g.position.y -= y0 * e; G.add(g);
        let y = techo(N)(N.x, N.z); if (y < -1e8) y = N.y; G.position.set(N.x, y - .1, N.z); G.rotation.y = Math.atan2(N.yo[0] - N.x, N.yo[2] - N.z); W.add(G);
        const mix = new T.AnimationMixer(g), clip = gl.animations.find(a => a.name === N.clip) || gl.animations[0]; if (clip) mix.clipAction(clip).play(); mix.update(Math.random() * 2); AMIGOS.push({ G, mix, N }); }).catch(e => { try { console.warn('MEVI SKY · amigo', N.quien, e); } catch (x) {} }))); };
    const mueveAmigos = (dt, pos) => { AMIGOS.forEach(a => { const dx = pos.x - a.N.x, dz = pos.z - a.N.z, d = Math.hypot(dx, dz); a.G.visible = d < 85; if (!a.G.visible) return; a.mix.update(dt); if (d < 60) { let r = Math.atan2(dx, dz) - a.G.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); a.G.rotation.y += r * Math.min(1, dt * 2.5); } }); };

    return Promise.all([cargaPiloto().catch(e => { try { console.warn('MEVI SKY · piloto', e); } catch (x) {} }), cargaAmigos().catch(e => { try { console.warn('MEVI SKY · amigos', e); } catch (x) {} })]).then(() => ({
      AV, CONEJOS, PILOTO, AMIGOS, MAR,
      avanza(dt, reloj, pos, vivo, est, fw) { const SN = c.son(); mueveConejos(dt, reloj, pos, fw, SN && vivo ? SN : null); if (LTC) LTC.tic(pos); mueveGranja(dt, reloj, pos); mueveAvion(dt, reloj, pos, vivo, est, fw, SN); mueveMariposas(reloj, pos, est); mueveConfeti(dt, reloj, vivo, est, SN); mueveAmigos(dt, pos); },
      quita() { paraMotor(); if (LTC) LTC.quita(); basura.forEach(o => { try { o.dispose(); } catch (e) {} }); } })); };
})();
