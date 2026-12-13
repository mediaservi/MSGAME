/* MEVI SKY · ingenios voladores steampunk (v52.30): un zepelín de latón y cobre con hélices, engranajes, chimeneas con vapor y faroles,
   un ornitóptero de madera y lona de alas batientes (inspiración Leonardo) y un tornillo aéreo con piloto. Todo por código, sin recursos.
   window.ORMEVISKY_AERO(ctx) → { avanza(dt, reloj, pos, est), quita() } */
(function () {
  'use strict';
  window.ORMEVISKY_AERO = function (c) {
    const T = c.T, K = c.K, W = c.W, R = c.R, env = c.env, cl = c.cl, ss = c.ss, mz = c.mz, TAU = c.TAU, V3 = (x, y, z) => new T.Vector3(x, y, z);
    const basura = [], pend = [];
    const std = o => { const m = new T.MeshStandardMaterial(Object.assign({ envMap: env || null, envMapIntensity: .55, roughness: .55, metalness: .22, vertexColors: true }, o)); basura.push(m); return m; };
    const mt = (x, y, z, sx, sy, sz, rx, ry, rz) => new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), V3(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz));
    const unir = L => { let n = 0; const G = L.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; });
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
      G.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeBoundingSphere(); basura.push(g); return g; };
    const pinta = (g, col) => { const n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; } g.setAttribute('color', new T.BufferAttribute(C, 3)); return g; };
    /* lista de piezas: [geometría, color hex, matriz] → geometría única */
    const junta = L => unir(L.map(p => { const g = p[0].clone(); if (p[2]) g.applyMatrix4(p[2]); return pinta(g, K(p[1])); }));
    const cilA = (a, b, r, n) => { const d = b.clone().sub(a), l = d.length(), m = new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()), V3(r, l, r)); return [new T.CylinderGeometry(1, 1, 1, n || 8), m]; };
    const palo = (L, a, b, r, hex) => { const q = cilA(V3(a[0], a[1], a[2]), V3(b[0], b[1], b[2]), r); L.push([q[0], hex, q[1]]); };
    const CAN = 0xf3e2bd, CAN2 = 0xe6cd9b, COB = 0xc4733a, LAT = 0xd9a63a, MAD = 0x8e5b32, MAD2 = 0x6a4023, ROJ = 0xb8452f, OSC = 0x3a2a24, ORO = 0xffd27a;

    /* ---------- piloto con gafas y bufanda (compartido) ---------- */
    const piloto = (L, x, y, z, ry, gorro) => { const m = (sx, sy, sz, px, py, pz) => mt(x, y, z, 1, 1, 1, 0, ry).multiply(mt(px, py, pz, sx, sy, sz));
      L.push([new T.SphereGeometry(1, 14, 10), 0x6b3b2a, m(.46, .6, .4, 0, .6, 0)], [new T.SphereGeometry(1, 14, 10), 0xf0c39a, m(.3, .3, .3, 0, 1.3, .02)], [new T.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI * .55), gorro || 0x5a3622, m(.34, .3, .34, 0, 1.38, 0)],
        [new T.TorusGeometry(.34, .08, 6, 14), 0xc8231f, m(1, 1, 1, 0, 1.02, 0).multiply(mt(0, 0, 0, 1, 1, 1, Math.PI / 2))], [new T.CylinderGeometry(.1, .1, .08, 10), LAT, m(1, 1, 1, -.12, 1.33, .27).multiply(mt(0, 0, 0, 1, 1, 1, Math.PI / 2))], [new T.CylinderGeometry(.1, .1, .08, 10), LAT, m(1, 1, 1, .12, 1.33, .27).multiply(mt(0, 0, 0, 1, 1, 1, Math.PI / 2))],
        [new T.SphereGeometry(1, 8, 6), 0x6b3b2a, m(.12, .12, .45, -.45, .6, .4)], [new T.SphereGeometry(1, 8, 6), 0x6b3b2a, m(.12, .12, .45, .45, .6, .4)]); };

    /* ---------- piezas sueltas con giro ---------- */
    const geoHelice = (r, nb) => { const L = [[new T.SphereGeometry(.5, 10, 8), LAT, null]]; for (let i = 0; i < nb; i++) L.push([new T.BoxGeometry(1.1, r, .14), MAD, mt(0, 0, 0, 1, 1, 1, 0, 0, i * TAU / nb).multiply(mt(0, r / 2 + .3, 0, 1, 1, 1, .12, 0, 0))], [new T.BoxGeometry(1.25, r * .22, .16), COB, mt(0, 0, 0, 1, 1, 1, 0, 0, i * TAU / nb).multiply(mt(0, r * .85, 0, 1, 1, 1, .12, 0, 0))]); return junta(L); };
    const geoEngranaje = (r, dientes) => { const L = [[new T.CylinderGeometry(r, r, .3, 28), LAT, mt(0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2)], [new T.CylinderGeometry(r * .78, r * .78, .36, 24), 0x8a6a2a, mt(0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2)], [new T.CylinderGeometry(r * .22, r * .22, .5, 12), COB, mt(0, 0, 0, 1, 1, 1, 0, 0, Math.PI / 2)]];
      for (let i = 0; i < dientes; i++) { const a = i * TAU / dientes; L.push([new T.BoxGeometry(.3, r * .26, r * .3), LAT, mt(0, Math.cos(a) * r * 1.06, Math.sin(a) * r * 1.06, 1, 1, 1, a, 0, 0)]); }
      for (let i = 0; i < 4; i++) L.push([new T.BoxGeometry(.2, r * 1.5, r * .1), 0x8a6a2a, mt(0, 0, 0, 1, 1, 1, i * Math.PI / 4, 0, 0)]); return junta(L); };

    /* ---------- vapor: una sola malla por instancias ---------- */
    const matVapor = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }); basura.push(matVapor);
    const nuevoVapor = (n, orig, tam, alcance, tiempo) => { const g = new T.SphereGeometry(1, 8, 6), m = new T.InstancedMesh(g, matVapor, n * orig.length); m.frustumCulled = false; basura.push(g, m); const eM = new T.Matrix4(), q0 = new T.Quaternion(), sv = V3(1, 1, 1), pv = V3(0, 0, 0);
      m.userData.act = reloj => { let k = 0; orig.forEach((o, j) => { for (let i = 0; i < n; i++) { const e = ((reloj / tiempo + i / n + j * .37) % 1), s = tam * (.35 + e * 1.9) * Math.sqrt(Math.sin(Math.PI * Math.min(1, e * 1.05))); pv.set(o[0] + Math.sin(e * 6 + i) * .25, o[1] + e * alcance[1], o[2] - e * alcance[0]); sv.setScalar(Math.max(.001, s)); eM.compose(pv, q0, sv); m.setMatrixAt(k++, eM); } }); m.instanceMatrix.needsUpdate = true; }; return m; };

    /* ======================= ZEPELÍN ======================= */
    const ZEP = new T.Group(); ZEP.visible = false; const ZH = {};
    { const R0 = 9.5, LZ = 32; const sg = new T.SphereGeometry(1, 52, 30); sg.rotateX(Math.PI / 2); sg.applyMatrix4(mt(0, 0, 0, R0, R0, LZ)); { const p = sg.attributes.position, C = new Float32Array(p.count * 3), a = K(CAN), b = K(CAN2), r = K(ROJ), o = K(COB), tmp = new T.Color();
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), gore = Math.floor((Math.atan2(x, y) + Math.PI) / TAU * 28) % 2; tmp.copy(gore ? a : b); if (Math.abs(z - 8) < 2.3) tmp.copy(r); else if (Math.abs(z - 8) < 2.9 || Math.abs(z + 17) < .5) tmp.copy(o); tmp.multiplyScalar(.82 + .22 * ss(-R0, R0, y)); C[i * 3] = tmp.r; C[i * 3 + 1] = tmp.g; C[i * 3 + 2] = tmp.b; } sg.setAttribute('color', new T.BufferAttribute(C, 3)); }
      basura.push(sg); const env1 = new T.Mesh(sg, std({ roughness: .62, metalness: .05 })); ZEP.add(env1);
      const L = [], rEn = z => R0 * Math.sqrt(Math.max(.01, 1 - (z / LZ) * (z / LZ)));
      for (let z = -24; z <= 24; z += 6) L.push([new T.TorusGeometry(rEn(z) * 1.012, .24, 7, 44), COB, mt(0, 0, z)]);
      L.push([new T.SphereGeometry(1.7, 14, 10), LAT, mt(0, 0, 31.4)], [new T.SphereGeometry(.7, 10, 8), COB, mt(0, 0, 33)], [new T.CylinderGeometry(.3, .3, 3, 8), LAT, mt(0, 0, 34, 1, 1, 1, Math.PI / 2)]);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; L.push([new T.BoxGeometry(.5, 7.6, 9), ROJ, mt(Math.sin(a) * 6.4, Math.cos(a) * 6.4, -24.6, 1, 1, 1, 0, 0, -a + Math.PI)]); L.push([new T.BoxGeometry(.7, .8, 9.5), COB, mt(Math.sin(a) * 9.6, Math.cos(a) * 9.6, -24.6, 1, 1, 1, 0, 0, -a + Math.PI)]); }
      /* barquilla de madera con latón */
      const yb = -15.3;
      L.push([new T.BoxGeometry(5, 2, 17), MAD, mt(0, yb, 0)], [new T.BoxGeometry(5.3, .25, 17.3), LAT, mt(0, yb + 1.05, 0)], [new T.BoxGeometry(5.3, .25, 17.3), LAT, mt(0, yb - .55, 0)], [new T.BoxGeometry(2.8, 1.1, 15), MAD2, mt(0, yb - 1.4, 0)], [new T.ConeGeometry(1.4, 3.2, 12), LAT, mt(0, yb, 10.6, 1, 1, 1, Math.PI / 2)],
        [new T.BoxGeometry(3.8, 2, 6.4), CAN2, mt(0, yb + 2, -1.6)], [new T.BoxGeometry(4.2, .3, 6.9), COB, mt(0, yb + 3.1, -1.6)], [new T.SphereGeometry(2.2, 18, 10, 0, TAU, 0, Math.PI / 2), 0xbfe6ff, mt(0, yb + 1.05, 5.2, 1, 1.05, 1.3)], [new T.TorusGeometry(2.2, .14, 6, 20), LAT, mt(0, yb + 1.05, 5.2, 1, 1, 1.3, Math.PI / 2)]);
      for (let z = -7; z <= 7; z += 2.8) for (const s of [-1, 1]) { palo(L, [s * 2.4, yb + 1.1, z], [s * 2.4, yb + 2, z], .06, LAT); }
      for (const s of [-1, 1]) { L.push([new T.BoxGeometry(.1, .1, 15), LAT, mt(s * 2.4, yb + 2, 0)]); }
      /* cables del casco a la barquilla */
      for (const z of [-8, -2, 4, 9]) for (const s of [-1, 1]) palo(L, [s * 2.3, yb + 1.1, z * .9], [s * rEn(z) * .62, -rEn(z) * .78, z], .1, MAD2);
      /* chimeneas, tuberías y motores laterales */
      for (const s of [-1, 1]) { L.push([new T.CylinderGeometry(.75, .6, 4.6, 12), COB, mt(s * 1.5, yb + 4.4, -5.6)], [new T.CylinderGeometry(1.1, .75, 1, 12), LAT, mt(s * 1.5, yb + 7, -5.6)], [new T.CylinderGeometry(.2, .2, 1.4, 6), LAT, mt(s * 1.5, yb + 6.5, -5.6)]); palo(L, [s * 1.5, yb + 3.4, -5.6], [s * 4.8, yb + .5, -3.4], .22, COB); palo(L, [s * 2.5, yb + .2, 2], [s * 4.8, yb + .5, -1.8], .18, LAT);
        L.push([new T.CylinderGeometry(.95, .95, 4.4, 14), LAT, mt(s * 5.4, yb + .4, -2.2, 1, 1, 1, Math.PI / 2)], [new T.CylinderGeometry(1.05, 1.05, .35, 14), COB, mt(s * 5.4, yb + .4, -4.6, 1, 1, 1, Math.PI / 2)], [new T.CylinderGeometry(.5, .5, 1.2, 10), COB, mt(s * 5.4, yb + 1.5, -1.2)]); palo(L, [s * 2.4, yb + 1.1, -1], [s * 5.4, yb + .4, -1], .2, MAD2); }
      /* mástil de popa con bandera */
      palo(L, [0, 8.7, -27], [0, 13.2, -27], .12, LAT); L.push([new T.SphereGeometry(.35, 8, 6), ORO, mt(0, 13.4, -27)]);
      ZEP.add(new T.Mesh(junta(L), std({ roughness: .5, metalness: .3 })));
      /* luces: ojos de buey, faroles, balizas */
      const G = []; for (let z = -6; z <= 6; z += 3) for (const s of [-1, 1]) G.push([new T.SphereGeometry(.36, 10, 8), ORO, mt(s * 2.55, yb + .1, z, .5, 1, 1)]);
      for (const z of [-3.4, 0.4]) for (const s of [-1, 1]) G.push([new T.BoxGeometry(.1, .8, 1.1), ORO, mt(s * 1.95, yb + 2, z)]);
      G.push([new T.SphereGeometry(.45, 10, 8), ORO, mt(0, yb - .4, 10.8)], [new T.SphereGeometry(.4, 10, 8), 0xff5a4a, mt(0, yb + 3.6, -4.6)], [new T.SphereGeometry(.3, 8, 6), 0xff4a3a, mt(-5.4, yb + 1.5, -1.2)], [new T.SphereGeometry(.3, 8, 6), 0x5aff7a, mt(5.4, yb + 1.5, -1.2)], [new T.SphereGeometry(.5, 10, 8), ORO, mt(0, yb - 2.7, 0)]);
      const mL = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); basura.push(mL); ZEP.add(new T.Mesh(junta(G), mL));
      const gH = geoHelice(6.2, 4), gE = geoEngranaje(1.7, 16); ZH.h = [-1, 1].map(s => { const m = new T.Mesh(gH, std({ roughness: .5 })), gp = new T.Group(); gp.position.set(s * 5.4, yb + .4, -5.1); gp.add(m); ZEP.add(gp); return gp; });
      ZH.g = [-1, 1].map(s => { const m = new T.Mesh(gE, std({ roughness: .4, metalness: .45 })); m.position.set(s * 2.75, yb, 4.2); ZEP.add(m); return m; });
      ZH.v = nuevoVapor(8, [[1.5, yb + 7.6, -5.6], [-1.5, yb + 7.6, -5.6]], 1.1, [7, 3.5], 2.6); ZEP.add(ZH.v);
      const fl = new T.Mesh(new T.PlaneGeometry(5, 1.9, 8, 1), new T.MeshBasicMaterial({ color: 0xd4362e, side: T.DoubleSide })); basura.push(fl.geometry, fl.material); fl.geometry.translate(2.5, 0, 0); fl.position.set(0, 12.4, -27); ZEP.add(fl); ZH.f = fl;
      ZEP.scale.setScalar(1.3); W.add(ZEP); }

    /* ======================= ORNITÓPTERO ======================= */
    const ORN = new T.Group(); ORN.visible = false; const OH = {};
    { const L = []; L.push([new T.SphereGeometry(1, 20, 12), MAD, mt(0, 0, 0, 1.15, .8, 3.5)], [new T.SphereGeometry(1, 16, 10), MAD2, mt(0, .45, .15, .85, .45, 1.7)], [new T.TorusGeometry(.8, .09, 6, 18), LAT, mt(0, .78, .15, 1, 1, 1.9, Math.PI / 2)], [new T.ConeGeometry(.3, 1.6, 10), LAT, mt(0, .1, 3.9, 1, 1, 1, Math.PI / 2)],
        [new T.CylinderGeometry(.62, .62, 1.9, 16), COB, mt(0, .5, -1.5, 1, 1, 1, Math.PI / 2)], [new T.CylinderGeometry(.66, .66, .2, 16), LAT, mt(0, .5, -.5, 1, 1, 1, Math.PI / 2)], [new T.CylinderGeometry(.2, .2, 1.3, 8), LAT, mt(0, 1.4, -1.9)], [new T.CylinderGeometry(.32, .2, .35, 8), COB, mt(0, 2.15, -1.9)],
        [new T.BoxGeometry(.2, .5, 3), MAD2, mt(0, .3, -4.6)], [new T.BoxGeometry(2.6, .12, 1.8), CAN, mt(0, .35, -5.4, 1, 1, 1, .06)], [new T.BoxGeometry(.12, 1.2, 1.6), CAN, mt(0, 1, -5.3)]);
      palo(L, [-.8, .65, .6], [-3, 1.8, .5], .07, MAD2); palo(L, [.8, .65, .6], [3, 1.8, .5], .07, MAD2);
      piloto(L, 0, .15, .5, 0); L.push([new T.BoxGeometry(.05, .5, .05), LAT, mt(.3, .9, 1.05, 1, 1, 1, -.5)], [new T.BoxGeometry(.05, .5, .05), LAT, mt(-.3, .9, 1.05, 1, 1, 1, -.5)]);
      ORN.add(new T.Mesh(junta(L), std({ roughness: .55, metalness: .25 })));
      /* alas: dos tramos con costillas de madera y lona festoneada */
      const ala2 = (len, c0, c1) => { const F = []; palo(F, [0, 0, 0], [len, 0, 0], .09, MAD2); for (let i = 0; i <= 4; i++) { const x = len * i / 4, ch = mz(c0, c1, i / 4); palo(F, [x, 0, 0], [x, -.15, -ch], .05, MAD); }
        const NX = 12, P = [], C = [], I = [], cr = K(CAN), cr2 = K(CAN2), tmp = new T.Color(); for (let i = 0; i <= NX; i++) { const u = i / NX, x = len * u, ch = mz(c0, c1, u) * (1 - .14 * Math.abs(Math.sin(u * 4 * Math.PI))), y = -.15 * Math.sin(u * Math.PI * .5) - .02; P.push(x, y, 0, x, y - .2, -ch); tmp.copy(i % 2 ? cr : cr2); C.push(tmp.r, tmp.g, tmp.b, tmp.r * .9, tmp.g * .88, tmp.b * .84); } for (let i = 0; i < NX; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); mg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); mg.setIndex(I); mg.computeVertexNormals(); return unir([junta(F.map(p => p)), mg]); };
      const gi = ala2(4.8, 3.6, 3), go = ala2(4.8, 3, 1.2); const mA = std({ side: T.DoubleSide, roughness: .85, metalness: 0 });
      OH.al = [1, -1].map(s => { const w = new T.Group(); w.position.set(s * .8, .65, .5); w.scale.x = s; const i1 = new T.Mesh(gi, mA), g2 = new T.Group(); g2.position.set(4.8, -.1, 0); g2.add(new T.Mesh(go, mA)); w.add(i1, g2); ORN.add(w); return { w, g2, s }; });
      const gE = geoEngranaje(.7, 12), e1 = new T.Mesh(gE, std({ roughness: .4, metalness: .45 })); e1.position.set(.78, .55, -.6); ORN.add(e1); OH.e = e1;
      OH.v = nuevoVapor(6, [[0, 2.4, -1.9]], .55, [5, 3], 2.2); ORN.add(OH.v); const lz = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); basura.push(lz); ORN.add(new T.Mesh(junta([[new T.SphereGeometry(.18, 8, 6), ORO, mt(0, 2.45, -1.9)], [new T.SphereGeometry(.16, 8, 6), 0xff4a3a, mt(-3.2, 1.8, .5)], [new T.SphereGeometry(.16, 8, 6), 0x5aff7a, mt(3.2, 1.8, .5)]]), lz)); ORN.scale.setScalar(1.6); W.add(ORN); }

    /* ======================= TORNILLO AÉREO ======================= */
    const TOR = new T.Group(); TOR.visible = false; const TH = {};
    { const L = [[new T.CylinderGeometry(1.7, 1.5, .3, 20), MAD, null], [new T.TorusGeometry(1.65, .08, 6, 24), LAT, mt(0, .85, 0, 1, 1, 1, Math.PI / 2)], [new T.CylinderGeometry(.18, .18, 8.6, 8), MAD2, mt(0, 4.3, 0)], [new T.CylinderGeometry(.5, .5, .5, 12), LAT, mt(0, .4, 0)], [new T.SphereGeometry(.28, 10, 8), ORO, mt(0, 8.8, 0)],
        [new T.CylinderGeometry(.3, .3, 1.4, 10), COB, mt(.9, -.85, .6)], [new T.CylinderGeometry(.45, .25, .5, 10), LAT, mt(.9, .05, .6)], [new T.CylinderGeometry(.62, .62, 1.3, 10), COB, mt(-.8, -.9, -.4, 1, 1, 1, Math.PI / 2)]];
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; palo(L, [Math.sin(a) * 1.65, .15, Math.cos(a) * 1.65], [Math.sin(a) * 1.65, .95, Math.cos(a) * 1.65], .05, LAT); }
      for (let i = 0; i < 3; i++) { const a = i * TAU / 3; palo(L, [Math.sin(a) * 1.3, -.15, Math.cos(a) * 1.3], [0, -2.6, 0], .06, MAD2); } L.push([new T.SphereGeometry(.6, 10, 8), COB, mt(0, -3.2, 0, 1, 1.3, 1)]);
      piloto(L, -.3, .15, -.2, 2.4, 0x8a2a2a); TOR.add(new T.Mesh(junta(L), std({ roughness: .55, metalness: .25 })));
      const NA = 90, NT = 6, P = [], C = [], I = [], k1 = K(CAN), k2 = K(0xe9b05a), tmp = new T.Color(); for (let j = 0; j <= NT; j++) for (let i = 0; i <= NA; i++) { const a = i / NA, t = j / NT, th = a * TAU * 2.4, r = (.35 + t * 3.7) * (1 - a * .55), y = 1.3 + a * 6.8 + t * .25 * (1 - a); P.push(Math.cos(th) * r, y, Math.sin(th) * r); tmp.copy(j === NT ? K(MAD) : (Math.floor(a * 30) % 2 ? k1 : k2)); C.push(tmp.r, tmp.g, tmp.b); }
      for (let j = 0; j < NT; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, d = a + NA + 1, e = d + 1; I.push(a, b, d, b, e, d); } const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); hg.setAttribute('color', new T.Float32BufferAttribute(C, 3)); hg.setIndex(I); hg.computeVertexNormals(); basura.push(hg);
      TH.hx = new T.Mesh(hg, std({ side: T.DoubleSide, roughness: .85, metalness: 0 })); TOR.add(TH.hx);
      const lz2 = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); basura.push(lz2); TOR.add(new T.Mesh(junta([[new T.SphereGeometry(.3, 8, 6), ORO, mt(0, -3.7, 0)], [new T.SphereGeometry(.15, 8, 6), 0xff4a3a, mt(1.55, .9, 0)], [new T.SphereGeometry(.15, 8, 6), 0x5aff7a, mt(-1.55, .9, 0)]]), lz2));
      TH.v = nuevoVapor(6, [[.9, .6, .6]], .45, [2.5, 2.8], 2); TOR.add(TH.v); TOR.scale.setScalar(1.5); W.add(TOR); }

    /* ---------- movimiento ---------- */
    const pA = V3(0, 0, 0), pB = V3(0, 0, 0), mLook = new T.Matrix4(), UP = V3(0, 1, 0);
    const pon = (g, s, lat, dy) => { R.en(s, lat, dy, pA); R.en(s + 7, lat, dy, pB); g.position.copy(pA); mLook.lookAt(pB, pA, UP); g.quaternion.setFromRotationMatrix(mLook); };
    const S = { z: c.sZep, o: c.sOrni, t: c.sTorn }, t0 = {}; ['z', 'o', 't'].forEach(k => { t0[k] = R.tDe(S[k]); });
    const avanza = (dt, reloj, pos, est) => { const tr = R.tDe(est.s);
      /* zepelín: grande, a la izquierda, avanzando despacio por dentro del bucle */
      { const s = S.z + 2.4 * (tr - t0.z), lat = -62 + Math.sin(reloj * .13) * 4, dy = 22 + Math.sin(reloj * .21) * 1.5; pon(ZEP, s, lat, dy); ZEP.rotateZ(Math.sin(reloj * .3) * .02); ZEP.updateMatrixWorld(true);
        const d = ZEP.position.distanceTo(pos); ZEP.visible = d < 560 && d > 4; if (ZEP.visible) { ZH.h.forEach(g => { g.rotation.z += dt * 21; }); ZH.g[0].rotation.x += dt * 1.3; ZH.g[1].rotation.x -= dt * 1.3; ZH.v.userData.act(reloj); ZH.f.rotation.y = Math.sin(reloj * 2.2) * .45; ZH.f.scale.x = 1 + Math.sin(reloj * 6) * .06; } }
      /* ornitóptero: pasa muy cerca, a la derecha, con las alas batiendo */
      { const s = S.o + 4.2 * (tr - t0.o), lat = 15 + Math.sin(reloj * .5) * 1.2, dy = 4.5 + Math.sin(reloj * 1.1) * .7; pon(ORN, s, lat, dy); ORN.rotateZ(Math.sin(reloj * 1.2) * .06); ORN.updateMatrixWorld(true);
        const d = ORN.position.distanceTo(pos); ORN.visible = d < 330 && d > 2; if (ORN.visible) { const f = Math.sin(reloj * 7.5); OH.al.forEach(a => { a.w.rotation.z = a.s * (f * .55 + .1); a.g2.rotation.z = a.s * (Math.sin(reloj * 7.5 - 1.1) * .5 + .08); }); OH.e.rotation.x += dt * 8; OH.v.userData.act(reloj); } }
      /* tornillo aéreo: gira despacio por el interior */
      { const s = S.t + 3.2 * (tr - t0.t), lat = -22 + Math.sin(reloj * .25) * 3, dy = 8 + Math.sin(reloj * .7) * 1; pon(TOR, s, lat, dy); TOR.rotateX(Math.sin(reloj * .5) * .04); TOR.updateMatrixWorld(true);
        const d = TOR.position.distanceTo(pos); TOR.visible = d < 300 && d > 2; if (TOR.visible) { TH.hx.rotation.y -= dt * 3.4; TH.v.userData.act(reloj); } } };
    return { avanza, g: { ZEP, ORN, TOR }, quita() { [ZEP, ORN, TOR].forEach(g => { if (g.parent) g.parent.remove(g); }); basura.forEach(b => { try { b.dispose(); } catch (e) {} }); } };
  };
})();
