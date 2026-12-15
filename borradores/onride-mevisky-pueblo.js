/* MEVI SKY · vida de los pueblos (v52.32): vecinos que pasean entre las casas y aplauden cuando pasas cerca, guirnaldas de bombillas de colores
   que parpadean y banderines entre los tejados. Modelos CC0 de Quaternius (packs/onride/mevisky/gente/, con esqueleto: Walk y Clapping).
   window.ORMEVISKY_PUEBLO(ctx) → Promise<{ avanza(dt, reloj, pos, est), quita() }> */
(function () {
  'use strict';
  window.ORMEVISKY_PUEBLO = function (c) {
    const T = c.T, K = c.K, W = c.W, env = c.env, raiz = c.raiz, TAU = c.TAU, V3 = (x, y, z) => new T.Vector3(x, y, z);
    const basura = [], GENTE = [], rnd = (() => { let s = 9137; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const lib = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
    /* casas de los dos pueblos: [x, z] (mismas que el decorado) */
    const PUEBLOS = [{ isla: c.GRANJA, cas: [[-372, -470], [-386, -452], [-360, -452], [-285, -505], [-268, -492], [-398, -500]], n: 8 }, { isla: c.CASA, cas: [[38, 110], [46, 84], [-44, 150], [52, -40], [-52, -70], [40, 170]], n: 8 }];
    const VEC = [{ f: 'hombre', w: /Walk/, a: /Clapping/ }, { f: 'mujer-casual', w: /Walk/, a: /Clapping/ }, { f: 'mujer-vestido', w: /Walk/, a: /Clapping/ }];
    const AL = 2.5;   /* altura de vecino (un poco mayor que la real para que se vean desde la vía) */
    /* ---------- guirnaldas y banderines: una sola llamada de dibujo cada uno ---------- */
    const lineas = []; PUEBLOS.forEach(P => { const ca = P.cas; for (let i = 0; i < ca.length; i++) for (let j = i + 1; j < ca.length; j++) { const d = Math.hypot(ca[i][0] - ca[j][0], ca[i][1] - ca[j][1]); if (d > 10 && d < 42) lineas.push([P, ca[i], ca[j]]); } });
    const NB = 12, nL = lineas.length, bGeo = new T.SphereGeometry(.28, 8, 6), bMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), BUL = new T.InstancedMesh(bGeo, bMat, nL * NB); BUL.frustumCulled = false; basura.push(bGeo, bMat, BUL);
    const pGeo = new T.BufferGeometry(); pGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .7, 0, 0, .35, -.9, 0], 3)); pGeo.computeVertexNormals(); const pMat = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), BAN = new T.InstancedMesh(pGeo, pMat, nL * NB), PAL = [0xff4d6d, 0xffd23f, 0x3fd0ff, 0xc77dff, 0x7dff8a, 0xff9a3f]; BAN.frustumCulled = false; basura.push(pGeo, pMat, BAN);
    const eM = new T.Matrix4(), q0 = new T.Quaternion(), sv = V3(1, 1, 1), pv = V3(0, 0, 0), col = new T.Color(), ptsL = [];
    lineas.forEach((l, k) => { const P = l[0], a = l[1], b = l[2], ya = P.isla.alto(a[0], a[1]) + 4.3, yb = P.isla.alto(b[0], b[1]) + 4.3, pts = []; for (let i = 0; i < NB; i++) { const u = (i + .5) / NB; pts.push([a[0] + (b[0] - a[0]) * u, ya + (yb - ya) * u - Math.sin(Math.PI * u) * 1.5, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])]); } ptsL.push(pts);
      pts.forEach((p, i) => { col.setHex(PAL[(i + k) % PAL.length]); BUL.setColorAt(k * NB + i, col); col.setHex(PAL[(i + k + 3) % PAL.length]); BAN.setColorAt(k * NB + i, col); }); });
    const qB = new T.Quaternion(), eE = new T.Euler(), sB = new T.Vector3(1.3, 1.3, 1.3);
    const pulsa = reloj => { ptsL.forEach((pts, k) => pts.forEach((p, i) => { const id = k * NB + i, bri = .65 + .35 * Math.sin(reloj * 3 + i * 1.3 + k); pv.set(p[0], p[1], p[2]); sv.setScalar(bri); eM.compose(pv, q0, sv); BUL.setMatrixAt(id, eM); pv.set(p[0] + .3, p[1] + .1, p[2]); const ry = p[3] + Math.PI / 2, sw = Math.sin(reloj * 2.2 + i + k) * .25; qB.setFromEuler(eE.set(sw, ry, 0)); eM.compose(pv, qB, sB); BAN.setMatrixAt(id, eM); })); BUL.instanceMatrix.needsUpdate = true; BAN.instanceMatrix.needsUpdate = true; };
    pulsa(0); BUL.instanceColor.needsUpdate = true; BAN.instanceColor.needsUpdate = true; W.add(BUL, BAN);
    /* ---------- vecinos ---------- */
    let L = null, gls = []; const carga = f => new Promise((ok, ko) => L.load(raiz + 'packs/onride/mevisky/gente/' + f + '.glb?v=' + c.VER, ok, undefined, ko));
    const monta = async () => { await lib('lib/gltf.js', () => T.GLTFLoader); if (c.fin && c.fin()) return; L = new T.GLTFLoader(); gls = await Promise.all(VEC.map(v => carga(v.f))); if (c.fin && c.fin()) return;
      PUEBLOS.forEach((P, pi) => { for (let i = 0; i < P.n; i++) { const v = VEC[(i + pi) % VEC.length], gl = gls[(i + pi) % VEC.length], m = T.SkeletonUtils.clone(gl.scene), G = new T.Group(), ca = P.cas[i % P.cas.length], ang = rnd() * TAU, r = 7 + rnd() * 9, a = [ca[0] + Math.cos(ang) * r, ca[1] + Math.sin(ang) * r], an2 = ang + 1.2 + rnd() * 1.5, b = [ca[0] + Math.cos(an2) * (r + 3 + rnd() * 6), ca[1] + Math.sin(an2) * (r + 3 + rnd() * 6)];
          m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (!o.userData.mc) { o.userData.mc = 1; const mats = [].concat(o.material).map(mm => { const k = mm.clone(); k.color.multiplyScalar(1.7); k.envMap = env || null; k.envMapIntensity = .3; basura.push(k); return k; }); o.material = Array.isArray(o.material) ? mats : mats[0]; } } });
          if (window.ORQ && ORQ.gafas) ORQ.unePiel(m);   /* gafas (fase 2): cada vecino en una llamada (los colores de sus piezas, en el color de vértice) */
          m.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(m), h = Math.max(.01, bb.max.y - bb.min.y); m.scale.multiplyScalar(AL / h); G.add(m); G.position.set(a[0], P.isla.alto(a[0], a[1]) + .05, a[1]); G.visible = false; W.add(G);
          const cw = gl.animations.find(x => v.w.test(x.name)), cc = gl.animations.find(x => v.a.test(x.name)); if (!cw || !cc) { W.remove(G); continue; } const mix = new T.AnimationMixer(m), aw = mix.clipAction(cw), ac = mix.clipAction(cc); aw.play(); ac.play(); ac.setEffectiveWeight(0); aw.time = rnd() * cw.duration; mix.update(0);
          GENTE.push({ G, mix, aw, ac, P, a, b, u: rnd(), dir: rnd() < .5 ? 1 : -1, vel: .045 + rnd() * .03, ap: 0, ry: 0 }); } }); };
    const avanza = (dt, reloj, pos, est) => { pulsa(reloj);
      GENTE.forEach(g => { const G = g.G, dx0 = G.position.x - pos.x, dz0 = G.position.z - pos.z, d = Math.hypot(dx0, dz0); G.visible = d < 120; if (!G.visible) return;
        const cerca = d < 55 ? 1 : 0; g.ap += (cerca - g.ap) * Math.min(1, dt * 3); g.aw.setEffectiveWeight(1 - g.ap); g.ac.setEffectiveWeight(g.ap);
        if (!cerca) { g.u += g.dir * g.vel * dt * (1 - g.ap); if (g.u > 1) { g.u = 1; g.dir = -1; } else if (g.u < 0) { g.u = 0; g.dir = 1; } }
        const x = g.a[0] + (g.b[0] - g.a[0]) * g.u, z = g.a[1] + (g.b[1] - g.a[1]) * g.u, y = g.P.isla.alto(x, z) + .05; G.position.set(x, y, z);
        const tx = cerca ? pos.x - x : (g.b[0] - g.a[0]) * g.dir, tz = cerca ? pos.z - z : (g.b[1] - g.a[1]) * g.dir; let r = Math.atan2(tx, tz) - g.ry; r = Math.atan2(Math.sin(r), Math.cos(r)); g.ry += r * Math.min(1, dt * 4); G.rotation.y = g.ry; g.mix.update(dt * (cerca ? 1 : 1.1)); }); };
    return monta().catch(e => { try { console.warn('MEVI SKY · vecinos', e); } catch (x) {} }).then(() => ({ avanza, g: GENTE, quita() { GENTE.forEach(g => { try { g.mix.stopAllAction(); g.mix.uncacheRoot(g.mix.getRoot()); } catch (e) {} g.G.traverse(o => { if (o.isSkinnedMesh && o.skeleton) { try { o.skeleton.dispose(); } catch (e) {} } }); if (g.G.parent) g.G.parent.remove(g.G); }); [BUL, BAN].forEach(m => { if (m.parent) m.parent.remove(m); try { m.dispose(); } catch (e) {} }); gls.forEach(gl => gl.scene.traverse(o => { if (o.geometry) { try { o.geometry.dispose(); } catch (e) {} } [].concat(o.material || []).forEach(mm => { for (const k in mm) { if (mm[k] && mm[k].isTexture) { try { mm[k].dispose(); } catch (e) {} } } }); }));
      basura.forEach(b => { try { b.dispose(); } catch (e) {} }); } }));
  };
})();
