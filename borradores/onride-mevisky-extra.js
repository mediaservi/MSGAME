/* MEVI SKY · extras de vida (v52.68): carros con buey en los pueblos, veleros en el mar de nubes y más fauna:
   palomas (por código), colibríes iiwi, lechuzas pueo, tortugas honu y gansos nene (fauna.glb de VULKAN).
   window.ORMEVISKY_EXTRA(ctx) → Promise<{ avanza(dt, reloj, pos, est), quita(), g }> · lo carga onride-mevisky.js tras el módulo de pueblos. */
(function () {
  'use strict';
  window.ORMEVISKY_EXTRA = function (c) {
    const T = c.T, W = c.W, R = c.R, env = c.env, raiz = c.raiz, TAU = c.TAU, V3 = (x, y, z) => new T.Vector3(x, y, z);
    const basura = [], act = [], raices = [], AVES = [], rnd = (() => { let s = 2468; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const lib = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
    const LUZ = .7, mats = {}, UPY = V3(0, 1, 0), UPZ = V3(0, 0, 1);
    const mc = (hex, o) => { const k = hex + (o ? JSON.stringify(o) : ''); if (!mats[k]) { const m = new T.MeshStandardMaterial(Object.assign({ color: hex, roughness: .8, metalness: 0, envMap: env || null, envMapIntensity: .3 }, o)); m.color.multiplyScalar(LUZ); mats[k] = m; basura.push(m); } return mats[k]; };
    const mVC = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, envMap: env || null, envMapIntensity: .3 }); mVC.color.setScalar(LUZ); basura.push(mVC);
    const G = g => { basura.push(g); return g; };
    const pon = (m, x, y, z, rx, ry, rz) => { m.position.set(x || 0, y || 0, z || 0); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
    const box = (w, h, d, hex, x, y, z, rx, ry, rz) => pon(new T.Mesh(G(new T.BoxGeometry(w, h, d)), mc(hex)), x, y, z, rx, ry, rz);
    const esf = (a, b, d, hex, x, y, z) => { const m = new T.Mesh(G(new T.SphereGeometry(1, 12, 9)), mc(hex)); m.scale.set(a, b, d); return pon(m, x, y, z); };
    const cono = (r, h, hex, x, y, z, rx, ry, rz) => pon(new T.Mesh(G(new T.ConeGeometry(r, h, 8)), mc(hex)), x, y, z, rx, ry, rz);
    const tri = (pts, hex) => { const g = G(new T.BufferGeometry()); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return new T.Mesh(g, mc(hex, { side: T.DoubleSide })); };
    const sitio = (isla, x, z) => isla.alto(x, z);
    const uno = g => { g.visible = false; W.add(g); raices.push(g); return g; };
    const giraHacia = (ry, tx, tz, k) => { let r = Math.atan2(tx, tz) - ry; r = Math.atan2(Math.sin(r), Math.cos(r)); return ry + r * Math.min(1, k); };

    /* ---------- carro de heno con buey ---------- */
    const carro = () => {
      const g = new T.Group(), A = {}; const ox = new T.Group(); g.add(ox); ox.position.z = 3.5;
      const co = 0xa8703c, mn = 0x8a5a30;
      ox.add(box(.95, .85, 1.9, co, 0, 1.2, 0), box(.55, .55, .7, co, 0, 1.45, 1.25), box(.42, .3, .25, 0xf2a8a0, 0, 1.3, 1.7), cono(.07, .45, 0xfff6e0, .3, 1.95, 1.1, 0, 0, -.5), cono(.07, .45, 0xfff6e0, -.3, 1.95, 1.1, 0, 0, .5), box(.2, .12, .3, co, .4, 1.6, 1.05), box(.2, .12, .3, co, -.4, 1.6, 1.05), box(.5, .08, .08, 0x7a4b2a, 0, 1.62, .9), box(.3, .3, .5, mn, .2, 1.3, -.4), box(.08, .7, .08, co, 0, 1.25, -1.0, .35, 0, 0));
      A.pata = []; [[-.32, .7], [.32, .7], [-.32, -.7], [.32, -.7]].forEach(([x, z]) => { const p = new T.Group(); p.position.set(x, .8, z); p.add(box(.22, .8, .22, co, 0, -.4, 0), box(.26, .1, .28, 0x5a4636, 0, -.8, .02)); ox.add(p); A.pata.push(p); });
      const cart = new T.Group(); g.add(cart);
      cart.add(box(1.7, .2, 2.3, mn, 0, .95, 0), box(.1, .5, 2.3, mn, .85, 1.25, 0), box(.1, .5, 2.3, mn, -.85, 1.25, 0), box(1.7, .5, .1, mn, 0, 1.25, -1.15), box(1.7, .5, .1, mn, 0, 1.25, 1.15), esf(.95, .6, 1.2, 0xf0d060, 0, 1.55, 0), esf(.4, .3, .5, 0xe8c040, .3, 1.95, .3), box(.1, .1, 2.6, 0x7a4b2a, .4, 1.0, 2.3), box(.1, .1, 2.6, 0x7a4b2a, -.4, 1.0, 2.3));
      A.rue = []; [[.95, .15], [-.95, .15]].forEach(([x, z]) => { const w = new T.Group(); w.position.set(x, .55, z); const sp = new T.Group(); w.add(sp); const r = new T.Mesh(G(new T.TorusGeometry(.5, .07, 6, 14)), mc(0x6b4a2e)); r.rotation.y = Math.PI / 2; sp.add(r, box(.06, 1.0, .07, 0x6b4a2e), box(.06, .07, 1.0, 0x6b4a2e)); cart.add(w); A.rue.push(sp); });
      if (window.ORQ && ORQ.gafas && ORQ.funde) ORQ.funde(A.pata.concat(A.rue), { auto: true, color: true });   /* gafas (fase 3): cada pata y cada rueda, sus piezas en una malla (se siguen moviendo enteras) */
      g.userData.A = A; g.scale.setScalar(1.35); return g;
    };
    const CARROS = [{ isla: c.GRANJA, a: [-300, -440], b: [-340, -420] }, { isla: c.CASA, a: [30, 30], b: [30, -45] }].map((P, i) => {
      const g = uno(carro()); return { g, P, u: i * .4, dir: 1, par: 0, ry: 0, ph: rnd() * 6, L: Math.hypot(P.b[0] - P.a[0], P.b[1] - P.a[1]) }; });
    act.push((dt, reloj, pos) => CARROS.forEach(o => { const g = o.g, P = o.P, x = P.a[0] + (P.b[0] - P.a[0]) * o.u, z = P.a[1] + (P.b[1] - P.a[1]) * o.u;
      g.visible = Math.hypot(x - pos.x, z - pos.z) < 150; if (!g.visible) return;
      let mueve = 0; if (o.par > 0) { o.par -= dt; if (o.par <= 0) o.dir = -o.dir; } else { o.u += o.dir * 1.5 / o.L * dt; mueve = 1; if (o.u >= 1 || o.u <= 0) { o.u = Math.min(1, Math.max(0, o.u)); o.par = 3; } }
      const x1 = P.a[0] + (P.b[0] - P.a[0]) * o.u, z1 = P.a[1] + (P.b[1] - P.a[1]) * o.u; o.ry = giraHacia(o.ry, (P.b[0] - P.a[0]) * o.dir, (P.b[1] - P.a[1]) * o.dir, dt * 2.5);
      g.position.set(x1, sitio(P.isla, x1, z1) + .05, z1); g.rotation.y = o.ry; const A = g.userData.A, f = reloj * 5 + o.ph;
      A.pata.forEach((p, i) => { p.rotation.x = mueve ? Math.sin(f + (i % 2 ? 0 : Math.PI) + (i > 1 ? 1.2 : 0)) * .4 : 0; }); A.rue.forEach(r => { r.rotation.x += mueve * dt * 3 * o.dir; }); }));

    /* ---------- veleros que navegan por el mar de nubes ---------- */
    const velero = col => {
      const g = new T.Group(), h = new T.Mesh(G(new T.SphereGeometry(1, 16, 8, 0, TAU, Math.PI / 2, Math.PI / 2)), mc(col, { side: T.DoubleSide })); h.scale.set(1.6, 1.3, 4.8); h.position.y = .3; g.add(h);
      const cub = new T.Mesh(G(new T.CircleGeometry(1, 16)), mc(0xd9a566)); cub.rotation.x = -Math.PI / 2; cub.scale.set(1.6, 4.8, 1); cub.position.y = .31; g.add(cub);
      g.add(box(1.7, .12, 9.6, 0xfff6e8, 0, .3, 0), box(1.7, .9, 2.2, 0xfff0e0, 0, .8, -1.6), box(1.9, .12, 2.5, 0xd24a4a, 0, 1.3, -1.6), box(.12, 8, .12, 0x7a4b2a, 0, 4.3, .9));
      const vela = tri([0, 1.0, .5, 0, 8.0, .5, 0, 1.0, -4.2], 0xfff3d6), foc = tri([0, 1.2, 1.3, 0, 7.3, 1.1, 0, 1.0, 5.6], 0xffd0d8), ban = tri([0, 8.0, .9, 0, 8.7, .9, 0, 8.35, 2.2], 0xff5a6a);
      vela.position.x = foc.position.x = .02; g.add(vela, foc, ban); g.userData.v = [vela, foc]; g.scale.setScalar(1.25); return g;
    };
    const VEL = []; if (c.altoMar) [[260, 48, 0xd93f3f], [640, -52, 0x2f86d6], [1030, 46, 0xe8a010], [1560, -48, 0x8a5ad0], [2020, 50, 0x20b07a]].forEach(([s, lat, col], i) => {
      const p = V3(0, 0, 0); R.en(s, lat, 0, p); const g = uno(velero(col)); VEL.push({ g, cx: p.x, cz: p.z, r: 20 + (i % 3) * 5, w: (i % 2 ? -1 : 1) * (.09 + rnd() * .03), ph: rnd() * 6.28 }); });
    act.push((dt, reloj, pos) => VEL.forEach(o => { const g = o.g, d = Math.hypot(o.cx - pos.x, o.cz - pos.z); g.visible = d < 300; if (!g.visible) return; const an = o.w * reloj + o.ph, sg = Math.sign(o.w), x = o.cx + Math.cos(an) * o.r, z = o.cz + Math.sin(an) * o.r;
      g.position.set(x, c.altoMar(x, z)[0] + 2.4 + Math.sin(reloj * 1.3 + o.ph) * .35, z); g.rotation.set(Math.sin(reloj * 1.1 + o.ph) * .035, Math.atan2(-Math.sin(an) * sg, Math.cos(an) * sg), -sg * .14 + Math.sin(reloj * .9 + o.ph) * .03, 'YXZ'); g.userData.v[0].rotation.x = Math.sin(reloj * .8 + o.ph) * .06; }));

    /* ---------- bandadas por instancias: palomas (por código) y colibríes iiwi (fauna.glb) ---------- */
    const fusiona = lista => { const P = [], N = [], C = [], col = new T.Color(); lista.forEach(([geo, m, hex]) => { const g = geo.clone().applyMatrix4(m).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; col.set(hex); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(col.r, col.g, col.b); } g.dispose(); });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return G(g); };
    const M4 = (x, y, z, sx, sy, sz, rx) => new T.Matrix4().compose(V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, 0, 0)), V3(sx, sy, sz));
    const paloma = () => { const e = new T.SphereGeometry(1, 10, 8), cn = new T.ConeGeometry(.5, 1, 6), bx = new T.BoxGeometry(1, 1, 1);
      const cuerpo = fusiona([[e, M4(0, 0, 0, .5, .45, .95), 0xffffff], [e, M4(0, .32, .85, .27, .27, .3), 0xffffff], [cn, M4(0, .3, 1.2, .08, .08, .12, Math.PI / 2), 0xf29a3a], [bx, M4(0, .05, -1.1, .3, .05, .6), 0xdcdcf0]]);
      const al = s => { const g = new T.BoxGeometry(1.1, .05, .7); g.translate(s * .55, 0, 0); const r = fusiona([[g, new T.Matrix4(), 0xf6f6ff]]); g.dispose(); return r; }; const l = al(-1), r = al(1); e.dispose(); cn.dispose(); bx.dispose();
      return { b: cuerpo, l, r, pl: V3(-.35, .1, .05), pr: V3(.35, .1, .05), esc: 2.6, fr: 10 }; };
    const MB = new T.Matrix4(), MW = new T.Matrix4(), MT = new T.Matrix4(), MR = new T.Matrix4(), qa = new T.Quaternion(), qb = new T.Quaternion(), pp = V3(0, 0, 0), ss = V3(1, 1, 1);
    const ala = (im, pv, a, i) => { MT.makeTranslation(pv.x, pv.y, pv.z); MR.makeRotationZ(a); MW.copy(MB).multiply(MT).multiply(MR); im.setMatrixAt(i, MW); };
    const bandada = (E, n, cx, cy, cz, radio, w) => {
      const mk = geo => { const m = new T.InstancedMesh(geo, mVC, n); m.frustumCulled = false; m.visible = false; W.add(m); raices.push(m); return m; }; const IB = mk(E.b), IL = mk(E.l), IR = mk(E.r); AVES.push(IB);
      const B = Array.from({ length: n }, (_, i) => ({ r: radio * (.75 + rnd() * .5), y: (rnd() - .5) * 8, an: i / n * TAU + rnd() * .6, ph: rnd() * 6.28, k: .85 + rnd() * .3 }));
      /* gafas (fase 3): los pájaros de malla densa, de lejos (>18 m) con la misma malla aligerada de silueta suave; de cerca, la completa */
      let F = null; const triE = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
      if (window.ORQ && ORQ.gafas && ORQ.geoLigera && triE(E.b) >= 3000) ORQ.simplificador(raiz).then(ok => { if (!ok || (c.fin && c.fin())) return; const lg = g => E.lig && E.lig.get(g) || (E.lig = E.lig || new Map()).set(g, ORQ.geoLigera(g, .15, .02)).get(g), gb = lg(E.b); if (gb === E.b) return; F = { IB: mk(gb), IL: mk(lg(E.l)), IR: mk(lg(E.r)) }; });
      act.push((dt, reloj, pos) => { const d = Math.hypot(cx - pos.x, cz - pos.z), ver = d < 240; IB.visible = IL.visible = IR.visible = ver; if (F) F.IB.visible = F.IL.visible = F.IR.visible = ver; if (!ver) return; const sg = Math.sign(w); let a = 0, l = 0;
        B.forEach((o, i) => { const an = o.an + w * o.k * reloj, x = cx + Math.cos(an) * o.r, z = cz + Math.sin(an) * o.r, y = cy + o.y + Math.sin(reloj * .7 + o.ph) * 2.5, ry = Math.atan2(-Math.sin(an) * sg, Math.cos(an) * sg);
          const lej = F && (x - pos.x) ** 2 + (y - pos.y) ** 2 + (z - pos.z) ** 2 > 324, Q = lej ? F : null, j = lej ? l++ : a++;
          qa.setFromAxisAngle(UPY, ry); qb.setFromAxisAngle(UPZ, -sg * .22); qa.multiply(qb); ss.setScalar(E.esc); pp.set(x, y, z); MB.compose(pp, qa, ss); (Q ? Q.IB : IB).setMatrixAt(j, MB);
          const f = Math.sin(reloj * E.fr * o.k + o.ph) * .75; ala(Q ? Q.IL : IL, E.pl, -f, j); ala(Q ? Q.IR : IR, E.pr, f, j); });
        IB.count = IL.count = IR.count = a; IB.visible = IL.visible = IR.visible = a > 0; IB.instanceMatrix.needsUpdate = IL.instanceMatrix.needsUpdate = IR.instanceMatrix.needsUpdate = true;
        if (F) { F.IB.count = F.IL.count = F.IR.count = l; F.IB.visible = F.IL.visible = F.IR.visible = l > 0; F.IB.instanceMatrix.needsUpdate = F.IL.instanceMatrix.needsUpdate = F.IR.instanceMatrix.needsUpdate = true; } });
    };
    const cG = [-345, -480], cC = [0, 90], cR = [-338, 282], yG = sitio(c.GRANJA, cG[0], cG[1]), yC = sitio(c.CASA, cC[0], cC[1]), yR = sitio(c.REINO, cR[0], cR[1]);
    const pal = paloma(); bandada(pal, 7, cG[0], yG + 20, cG[1], 34, .55); bandada(pal, 7, cC[0], yC + 22, cC[1], 40, -.5); bandada(pal, 5, cR[0], yR + 70, cR[1], 60, .4);

    /* ---------- fauna.glb de VULKAN: colibríes, lechuzas, tortugas y gansos ---------- */
    const monta = async () => {
      await lib('lib/gltf.js', () => T.GLTFLoader); if (c.fin && c.fin()) return; const gl = await new Promise((ok, ko) => new T.GLTFLoader().load(raiz + 'packs/onride/volcan/fauna.glb?v=' + c.VER, ok, undefined, ko)); if (c.fin && c.fin()) return;
      const N = gl.scene; N.traverse(o => { if (o.geometry) basura.push(o.geometry); });
      const nodo = nm => N.getObjectByName(nm); const medida = nm => { const g = nodo(nm).geometry; g.computeBoundingBox(); const s = g.boundingBox.getSize(V3(0, 0, 0)); return Math.max(s.x, s.y, s.z) || 1; };
      const crea = nm => { const cu = nodo(nm); if (!cu) return null; const g = new T.Group(), P = {}; const m0 = new T.Mesh(cu.geometry, mVC); m0.position.copy(cu.position); g.add(m0);
        N.traverse(o => { if (o.isMesh && o.name.indexOf(nm + '_') === 0) { const m = new T.Mesh(o.geometry, mVC); m.position.copy(o.position); g.add(m); P[o.name.slice(nm.length + 1)] = m; } }); g.userData.P = P; return g; };
      const ii = nodo('iiwi'), aI = nodo('iiwi_alaI'), aD = nodo('iiwi_alaD');
      if (ii && aI && aD) { const E = { b: ii.geometry, l: aI.geometry, r: aD.geometry, pl: aI.position.clone(), pr: aD.position.clone(), esc: 2.8 / medida('iiwi'), fr: 15 }; bandada(E, 6, cG[0] + 12, yG + 15, cG[1] + 10, 26, -.8); bandada(E, 6, cC[0] - 14, yC + 18, cC[1] - 20, 30, .75); }
      /* lechuzas sobre el castillo */
      if (nodo('pueo')) [0, 1].forEach(j => { const g = uno(crea('pueo')), esc = 4.5 / medida('pueo'); g.scale.setScalar(esc); const w = (j ? -1 : 1) * .28, ph = j * Math.PI, P = g.userData.P;
        act.push((dt, reloj, pos) => { const R0 = 78, d = Math.hypot(cR[0] - pos.x, cR[1] - pos.z); g.visible = d < 300; if (!g.visible) return; const an = w * reloj + ph, sg = Math.sign(w); g.position.set(cR[0] + Math.cos(an) * R0, yR + 62 + Math.sin(reloj * .5 + ph) * 4, cR[1] + Math.sin(an) * R0);
          g.rotation.set(0, Math.atan2(-Math.sin(an) * sg, Math.cos(an) * sg), -sg * .2, 'YXZ'); const f = Math.sin(reloj * 2.6 + ph) * .55; if (P.alaI) P.alaI.rotation.z = -f; if (P.alaD) P.alaD.rotation.z = f; }); });
      /* tortugas honu que planean sobre el mar de nubes */
      if (nodo('honu') && c.altoMar) [[480, 56], [1250, -58], [1900, 54]].forEach(([s, lat], j) => { const q = V3(0, 0, 0); R.en(s, lat, 0, q); const g = uno(crea('honu')), esc = 4.2 / medida('honu'); g.scale.setScalar(esc); const w = (j % 2 ? -1 : 1) * .13, ph = j * 2.1, P = g.userData.P;
        act.push((dt, reloj, pos) => { const d = Math.hypot(q.x - pos.x, q.z - pos.z); g.visible = d < 260; if (!g.visible) return; const an = w * reloj + ph, sg = Math.sign(w), x = q.x + Math.cos(an) * 16, z = q.z + Math.sin(an) * 16;
          g.position.set(x, c.altoMar(x, z)[0] + 4 + Math.sin(reloj * .8 + ph) * .8, z); g.rotation.set(0, Math.atan2(-Math.sin(an) * sg, Math.cos(an) * sg), -sg * .12, 'YXZ'); const f = Math.sin(reloj * 1.7 + ph) * .5; if (P.aletaI) P.aletaI.rotation.z = -f; if (P.aletaD) P.aletaD.rotation.z = f; }); });
      /* gansos nene que pasean por los prados de la granja */
      if (nodo('nene')) [[-352, -440, -330, -432], [-300, -448, -285, -440], [-396, -436, -384, -426], [-340, -420, -318, -428]].forEach(([x0, z0, x1, z1], j) => { const g = uno(crea('nene')), esc = 2.3 / medida('nene'); g.scale.setScalar(esc); const o = { u: j * .27, dir: 1, ry: 0 }, L = Math.hypot(x1 - x0, z1 - z0);
        act.push((dt, reloj, pos) => { const x = x0 + (x1 - x0) * o.u, z = z0 + (z1 - z0) * o.u; g.visible = Math.hypot(x - pos.x, z - pos.z) < 140; if (!g.visible) return; o.u += o.dir * .6 / L * dt; if (o.u > 1) { o.u = 1; o.dir = -1; } else if (o.u < 0) { o.u = 0; o.dir = 1; }
          const xx = x0 + (x1 - x0) * o.u, zz = z0 + (z1 - z0) * o.u; o.ry = giraHacia(o.ry, (x1 - x0) * o.dir, (z1 - z0) * o.dir, dt * 4); g.position.set(xx, sitio(c.GRANJA, xx, zz) + .03 + Math.abs(Math.sin(reloj * 5 + j)) * .05, zz); g.rotation.y = o.ry; }); });
    };
    const avanza = (dt, reloj, pos, est) => { for (let i = 0; i < act.length; i++) act[i](dt, reloj, pos, est); };
    /* la fauna del GLB (5 MB) llega cuando llega: el viaje no espera por ella */
    monta().catch(e => { try { console.warn('MEVI SKY · extras', e); } catch (x) {} });
    return Promise.resolve(({ avanza, g: { carros: CARROS, veleros: VEL, todos: raices, aves: AVES, cG, cC }, quita() { raices.forEach(r => { if (r.parent) r.parent.remove(r); if (r.isInstancedMesh) { try { r.dispose(); } catch (e) {} } }); basura.forEach(b => { try { b.dispose(); } catch (e) {} }); } }));
  };
})();
