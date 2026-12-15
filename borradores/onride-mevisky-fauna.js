/* MEVI SKY · fauna de cielo (v52.32): mantarrayas que planean en corro, delfines que van saltando junto al recorrido y bancos de peces de colores
   que nadan por el aire. Modelos CC0 de Quaternius (packs/onride/mevisky/fauna/, con esqueleto y animación Swim).
   window.ORMEVISKY_FAUNA(ctx) → Promise<{ avanza(dt, reloj, pos, est), quita() }> */
(function () {
  'use strict';
  window.ORMEVISKY_FAUNA = function (c) {
    const T = c.T, W = c.W, R = c.R, env = c.env, raiz = c.raiz, TAU = c.TAU, V3 = (x, y, z) => new T.Vector3(x, y, z);
    const basura = [], vivos = [], mLook = new T.Matrix4(), UP = V3(0, 1, 0), pA = V3(0, 0, 0), pB = V3(0, 0, 0), pC = V3(0, 0, 0), qT = new T.Quaternion();
    const lib = (src, ya) => ya() ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
    const rnd = (() => { let s = 4711; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const ESP = { manta: { f: 'manta', len: 12, clip: /Swim/, luz: 2.6 }, delfin: { f: 'delfin', len: 5.5, clip: /Swim/, luz: 2.6 }, mariposa: { f: 'pez-mariposa', len: 2.6, clip: /Swimming_Normal/, luz: 3.2 }, payaso: { f: 'pez-payaso', len: 2.6, clip: /Swimming_Normal/, luz: 3.4 } };
    /* grupos: cada uno con su sitio en el recorrido (s, lateral, altura) y su manera de moverse */
    const GR = [
      { e: 'manta', n: 3, tipo: 'corro', s: 520, lat: -70, dy: 22, r: 26, v: 7.5, vis: 190 },
      { e: 'manta', n: 3, tipo: 'corro', s: 1900, lat: 60, dy: 14, r: 30, v: 7, vis: 190 },
      { e: 'delfin', n: 3, tipo: 'sigue', s: 330, lat: 13, dy: 3, vel: 6.5, vis: 170 },
      { e: 'delfin', n: 3, tipo: 'sigue', s: 1680, lat: -16, dy: 4, vel: 6, vis: 170 },
      { e: 'mariposa', n: 8, tipo: 'banco', s: 790, lat: 30, dy: 7, r: 9, v: 4.5, vis: 120 },
      { e: 'payaso', n: 8, tipo: 'banco', s: 2250, lat: -20, dy: 5, r: 8, v: 4.5, vis: 120 }];
    const gltf = new Map(); let L = null;
    const carga = async f => { if (gltf.has(f)) return gltf.get(f); const p = new Promise((ok, ko) => L.load(raiz + 'packs/onride/mevisky/fauna/' + f + '.glb?v=' + c.VER, ok, undefined, ko)); gltf.set(f, p); return p; };
    const monta = async () => {
      await lib('lib/gltf.js', () => T.GLTFLoader); if (c.fin && c.fin()) return; L = new T.GLTFLoader();
      for (const g of GR) { try { const E = ESP[g.e], gl = await carga(E.f); if (c.fin && c.fin()) return; g.A = []; g.t0 = R.tDe(g.s);
        for (let i = 0; i < g.n; i++) { const m = T.SkeletonUtils.clone(gl.scene), G = new T.Group(); m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (!o.userData.mc) { o.userData.mc = 1; const mats = [].concat(o.material).map(mm => { const k = mm.clone(); k.color.multiplyScalar(E.luz); k.envMap = env || null; k.envMapIntensity = .3; basura.push(k); return k; }); o.material = Array.isArray(o.material) ? mats : mats[0]; } } });
          if (window.ORQ && ORQ.gafas) ORQ.unePiel(m);   /* gafas (fase 2): cada animal en una llamada */
          m.scale.setScalar(E.f === 'delfin' ? E.len / 9.3 : E.f === 'manta' ? E.len / 11.73 : E.len / (E.f === 'pez-payaso' ? 5.27 : 4.8)); G.add(m); G.visible = false; W.add(G);
          const mix = new T.AnimationMixer(m), clip = gl.animations.find(a => E.clip.test(a.name)) || gl.animations[0]; const ac = mix.clipAction(clip); ac.play(); ac.time = rnd() * clip.duration; mix.update(0); const k = .85 + rnd() * .3;
          g.A.push({ G, mix, ph: i / g.n * TAU + rnd() * .5, k, r: g.r ? g.r * (.75 + rnd() * .6) : 0, w: (rnd() - .5) * 6, y: (rnd() - .5) * 5, sp: .9 + rnd() * .25 }); } vivos.push(g); } catch (e) { try { console.warn('MEVI SKY · fauna', g.e, e); } catch (x) {} } } };
    const EZ = V3(0, 0, 1), mira = (G, de, a, bank) => { mLook.lookAt(a, de, UP); G.quaternion.setFromRotationMatrix(mLook); if (bank) { qT.setFromAxisAngle(EZ, bank); G.quaternion.multiply(qT); } };
    const avanza = (dt, reloj, pos, est) => { if (!vivos.length) return; const tr = R.tDe(est.s);
      vivos.forEach(g => { R.en(g.s, g.lat, g.dy, pC); const dC = Math.hypot(pC.x - pos.x, pC.z - pos.z), lejos = dC > g.vis + 200;
        if (g.tipo === 'sigue') { const s = g.s + g.vel * (tr - g.t0); R.en(s, g.lat, g.dy, pC); }
        g.A.forEach((a, i) => { const G = a.G; if (lejos) { G.visible = false; return; }
          if (g.tipo === 'corro') { const w = g.v / a.r, ang = reloj * w * a.sp + a.ph; pA.set(pC.x + Math.cos(ang) * a.r + Math.sin(i) * 3, pC.y + Math.sin(reloj * .4 + a.ph) * 3 + a.y * .4, pC.z + Math.sin(ang) * a.r); pB.set(pA.x - Math.sin(ang) * 5, pA.y - .3, pA.z + Math.cos(ang) * 5); mira(G, pA, pB, -.28); G.position.copy(pA); }
          else if (g.tipo === 'sigue') { const s = g.s + g.vel * (tr - g.t0) - i * 7.5, lat = g.lat + Math.sin(a.ph * 3 + i) * 3.5, dyv = g.dy + Math.sin(reloj * 1.7 + a.ph) * 2.3 + a.y * .3; R.en(s, lat, dyv, pA); R.en(s + 5, lat, g.dy + Math.sin(reloj * 1.7 + a.ph + .45) * 2.3 + a.y * .3, pB); G.position.copy(pA); mira(G, pA, pB, Math.sin(reloj * .9 + i) * .15); }
          else { const w = g.v / Math.max(3, a.r), ang = reloj * w * a.sp + a.ph; pA.set(pC.x + Math.cos(ang) * a.r, pC.y + a.y + Math.sin(reloj * .9 + a.ph) * 1.6, pC.z + Math.sin(ang * 1.0) * a.r); pB.set(pC.x + Math.cos(ang + .08) * a.r, pA.y, pC.z + Math.sin(ang + .08) * a.r); G.position.copy(pA); mira(G, pA, pB, .1); }
          const d = Math.hypot(G.position.x - pos.x, G.position.z - pos.z) + Math.abs(G.position.y - pos.y) * .5; G.visible = !lejos && d < g.vis && d > 2.5; if (G.visible) a.mix.update(dt * a.k); }); }); };
    return monta().then(() => ({ avanza, g: vivos, quita() { vivos.forEach(g => g.A.forEach(a => { try { a.mix.stopAllAction(); a.mix.uncacheRoot(a.mix.getRoot()); } catch (e) {} a.G.traverse(o => { if (o.isSkinnedMesh && o.skeleton) { try { o.skeleton.dispose(); } catch (e) {} } }); if (a.G.parent) a.G.parent.remove(a.G); })); gltf.forEach(p => p.then(gl => gl.scene.traverse(o => { if (o.geometry) { try { o.geometry.dispose(); } catch (e) {} } [].concat(o.material || []).forEach(m => { for (const k in m) { if (m[k] && m[k].isTexture) { try { m[k].dispose(); } catch (e) {} } } }); })).catch(() => {})); basura.forEach(b => { try { b.dispose(); } catch (e) {} }); } }));
  };
})();
