/* OnRide · VULKAN — la fauna y la flora de calidad de la isla (fauna.glb, fuentes/onride-volcan/fauna.py): cangrejos y las especies de Hawái repartidas por el recorrido.
   Cada criatura es un grupo de mallas suaves con color por vértice (piezas con pivote: pinzas, alas, aletas) que se mueven aquí; solo se dibujan las que tienes cerca.
   Lo carga onride-vulkan-isla.js y llama a `avanza(st, dt, t, quieto)` en cada fotograma. */
(function () {
  'use strict';
  async function monta(k) {
    const { T, W, c, R, UG, cl, rr, rnd, ixs, Lr, sRel, altT, MAR, SOLC, G_V, G_F, FX } = k;
    const gl = await c.glb('fauna.glb'), N = gl.scene;
    const FAU_V = G_V + `attribute vec4 color;varying vec3 vE;varying vec3 vCol;varying vec4 vF;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vec3 p=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*normal);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;float nl=dot(n,uSol);
vE=luzVol(p,.5+.4*n.y)*(.8+.2*n.y)+fuera(p)*${SOLC}*(max(nl,0.)*.85+max(-nl,0.)*.2+.06);vCol=color.rgb;vF=niebla(p,cam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
    const FAU_F = `varying vec3 vE;varying vec3 vCol;varying vec4 vF;` + G_F + `void main(){vec3 col=vCol*vE;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
    const mat = c.mat(FAU_V, FAU_F, {}, { side: T.DoubleSide });
    const vivos = [];
    /* una especie: el cuerpo y sus piezas con pivote (nodos «nombre» y «nombre_parte») → fábrica de grupos */
    const especie = nom => { const cu = N.getObjectByName(nom); if (!cu) return null; const partes = {}; N.traverse(o => { if (o.isMesh && o.name.indexOf(nom + '_') === 0) partes[o.name.slice(nom.length + 1)] = o; });
      return () => { const g = new T.Group(); const mc = new T.Mesh(cu.geometry, mat); mc.position.copy(cu.position); g.add(mc); const pp = {}; for (const kk in partes) { const m = new T.Mesh(partes[kk].geometry, mat); m.position.copy(partes[kk].position); g.add(m); pp[kk] = m; }
        g.userData.p = pp; g.userData.cuerpo = mc; g.visible = false; g.frustumCulled = false; g.traverse(o => { o.frustumCulled = false; }); W.add(g); vivos.push(g); return g; }; };
    const VACIO = {}, lista = [];   /* criaturas: {g, s, tipo, …} */

    /* ---------- cangrejos: grupos en la arena y las rocas de la orilla; se vuelven de cara a la vía, mueven las pinzas y se apartan de lado al pasar ---------- */
    const mkCan = especie('cangrejo');
    if (mkCan) {
      const GR = [[22, 86, 12, 2.0, 4.4], [150, 176, 4, 2.2, 4.6], [1640, 1670, 3, 2.2, 4.8], [Math.max(0, R.largo - 100), R.largo - 36, 9, 2.0, 4.4]];
      GR.forEach(([a, b, n, l0, l1], gi) => { for (let j = 0; j < n; j++) { const s_ = a + (b - a) * (j + rnd() * .8) / n, i = ixs(s_), sd = (j + gi) % 2 ? 1 : -1, lat = rr(l0, l1), p = R.P[i].clone().addScaledVector(Lr[i], sd * lat), y = altT(p.x, p.z); if (y === null || y < MAR + .35) continue;
          const g = mkCan(), esc = rr(2.4, 3.1); g.scale.setScalar(esc); p.y = y; g.position.copy(p); const ry0 = Math.atan2(-sd * Lr[i].x, -sd * Lr[i].z) + rr(-.5, .5);   /* de cara a la vía */ g.rotation.y = ry0;
          lista.push({ g, s: s_, i, sd, tipo: 'can', v0: -8, v1: 45, ph: rnd() * 6.28, esc, p0: p.clone(), ry0, huye: 0, dx: 0 }); } });
    }

    /* ---------- el resto de especies de Hawái: se reparten por el recorrido y solo se dibujan las cercanas ---------- */
    const tang = i => { const a = R.P[Math.max(0, i - 2)], b = R.P[Math.min(R.N - 1, i + 2)]; const v = b.clone().sub(a); v.y = 0; return v.normalize(); };
    const punto = (s_, l0, l1, sd, ok, tries) => { const i = ixs(s_); for (let q = 0; q < (tries || 14); q++) { const lat = rr(l0, l1) + q * .6, p = R.P[i].clone().addScaledVector(Lr[i], sd * lat), y = altT(p.x, p.z); if (ok(y)) { p.y = y === null ? MAR : y; return { i, p, sd, lat }; } } return null; };
    const tierra = y => y !== null && y > MAR + .45, orilla = y => y !== null && y > MAR + .3 && y < MAR + 3.2, agua = y => y === null || y < MAR - .8;
    const alta = (nom, f) => { const mk = especie(nom); return mk ? f(mk) : null; };
    const add = (o, extra) => { o.g.scale.setScalar(o.esc || 1); o.g.position.copy(o.p0); o.ph = rnd() * 6.28; Object.assign(o, extra); lista.push(o); return o; };
    alta('nene', mk => { [70, 128, 232, 1300, 1450, 1905].forEach((s_, j) => { const q = punto(s_, 3.4, 7, j % 2 ? 1 : -1, tierra); if (!q) return; const g = mk(); add({ g, s: s_, i: q.i, tipo: 'nene', p0: q.p, esc: rr(1.5, 1.8), ry0: rr(0, 6.28) }); }); });
    alta('foca', mk => { [38, 1858, 1926, 1262].forEach((s_, j) => { const q = punto(s_, 4, 8, j % 2 ? 1 : -1, orilla, 18); if (!q) return; const g = mk(); add({ g, s: s_, i: q.i, tipo: 'foca', p0: q.p, esc: rr(1.0, 1.15), ry0: Math.atan2(-q.sd * Lr[q.i].x, -q.sd * Lr[q.i].z) + rr(-.9, .9) }); }); });
    alta('honu', mk => { [1668, 1722, 1790].forEach((s_, j) => { const q = punto(s_, 6, 14, j % 2 ? 1 : -1, agua, 10); if (!q) return; const g = mk(); add({ g, s: s_, i: q.i, tipo: 'honu', p0: q.p, esc: rr(1.2, 1.4), R0: rr(3, 5), w: rr(.12, .2) * (j % 2 ? 1 : -1), v0: -20, v1: 95 }); }); });
    alta('humuhumu', mk => { [1685, 1765, 1822].forEach((s_, j) => { const q = punto(s_, 4.5, 9, j % 2 ? 1 : -1, agua, 10); if (!q) return; const g = mk(); add({ g, s: s_, i: q.i, tipo: 'hum', p0: q.p, esc: 2.2, dir: tang(q.i), ciclo: 7 + j * 1.7, v0: -20, v1: 95 }); }); });
    alta('ballena', mk => { const q = punto(1745, 13, 17, 1, agua, 3); if (!q) return; const g = mk(); add({ g, s: 1745, i: q.i, tipo: 'bal', p0: q.p, esc: 1, dir: tang(q.i), v0: -60, v1: 140, t1: -99 }); });
    const mkOh = [alta('ohia1', mk => mk), alta('ohia2', mk => mk)], mkIi = alta('iiwi', mk => mk), arb = [];
    [215, 252, 300, 342, 384, 1272, 1332, 1420, 1500, 1585].forEach((s_, j) => { const mk = mkOh[j % 2] || mkOh[0]; if (!mk) return; const q = punto(s_, 6.5, 11, j % 3 ? -1 : 1, tierra, 10); if (!q) return; const g = mk(), esc = rr(.95, 1.3); add({ g, s: s_, i: q.i, tipo: 'ohia', p0: q.p, esc, ry0: rr(0, 6.28), v0: -20, v1: 70 }); g.rotation.y = lista[lista.length - 1].ry0; arb.push({ p: q.p, esc, s: s_, i: q.i, h: (j % 2 ? 3.1 : 5.1) * esc }); });
    if (mkIi) arb.forEach((a, j) => { if (j % 2) return; for (let b = 0; b < 2; b++) { const g = mkIi(); add({ g, s: a.s, i: a.i, tipo: 'iiwi', p0: a.p.clone(), arb: a, esc: 2.6, v0: -20, v1: 70, R0: rr(.9, 1.5), w: rr(.7, 1.1) * (b ? -1 : 1) }); } });
    alta('espada', mk => { for (let j = 0; j < 14; j++) { const s_ = j < 7 ? 262 + j * 20 : 1300 + (j - 7) * 45, q = punto(s_ + rr(0, 8), 3.2, 7, j % 2 ? 1 : -1, tierra, 10); if (!q) continue; const g = mk(); add({ g, s: s_, i: q.i, tipo: 'est', p0: q.p, esc: rr(1.2, 1.5), ry0: rr(0, 6.28) }); g.rotation.y = lista[lista.length - 1].ry0; } });
    alta('arana', mk => { const mkH = especie('hoja_verde'); const q = punto(140, 2.9, 3.4, 1, tierra, 6); if (!q) return; const g = mk(), h = mkH ? mkH() : null, esc = 3; const o = add({ g, s: 140, i: q.i, tipo: 'ara', p0: q.p, esc, ry0: Math.atan2(-Lr[q.i].x, -Lr[q.i].z) }); g.position.y += .075 * esc; if (h) { h.scale.setScalar(esc); h.position.copy(q.p); h.rotation.y = o.ry0; g.userData.hoja = h; } g.rotation.y = o.ry0; });
    alta('pueo', mk => { [330, 1330, 1560].forEach((s_, j) => { const q = punto(s_, 0, 1, 1, () => true, 1); if (!q) return; const g = mk(); add({ g, s: s_, i: q.i, tipo: 'pue', p0: q.p, esc: 1.8, sd: j % 2 ? 1 : -1, v0: -50, v1: 90, hecho: 0 }); }); });
    const euler = (g, y, x, z) => { g.rotation.order = 'YXZ'; g.rotation.set(x || 0, y || 0, z || 0); };
    const hoja = g => g.userData.hoja;
    function anim2(a, d, st, dt, t, quieto) {
      const g = a.g, P = g.userData.p || VACIO, ph = a.ph, hl = hoja(g); if (hl) hl.visible = true;
      switch (a.tipo) {
        case 'nene': { const u = Math.sin(t * .22 + ph) * 1.6, du = Math.cos(t * .22 + ph), dx = Math.sin(a.ry0), dz = Math.cos(a.ry0), x = a.p0.x + dx * u, z = a.p0.z + dz * u, y = altT(x, z); g.position.set(x, y === null ? a.p0.y : Math.max(y, MAR + .2), z); g.rotation.y = a.ry0 + (du > 0 ? 0 : Math.PI); g.userData.cuerpo.position.y = Math.abs(Math.sin(t * 3.4 + ph)) * .012; g.userData.cuerpo.rotation.z = Math.sin(t * 3.4 + ph) * .03; break; }
        case 'foca': { const re = 1 + .012 * Math.sin(t * 1.4 + ph); g.userData.cuerpo.scale.y = re; if (P.aletaI) P.aletaI.rotation.z = .06 * Math.sin(t * .9 + ph); if (P.aletaD) P.aletaD.rotation.z = -.06 * Math.sin(t * .9 + ph + 1); g.rotation.y = a.ry0; break; }
        case 'honu': { const an = a.w * t + ph, x = a.p0.x + Math.cos(an) * a.R0, z = a.p0.z + Math.sin(an) * a.R0, sg = Math.sign(a.w); g.position.set(x, MAR - .08 + .03 * Math.sin(t * 1.3 + ph), z); g.rotation.y = Math.atan2(-Math.sin(an) * sg, Math.cos(an) * sg); const f = Math.sin(t * 1.9 + ph) * .55; if (P.aletaI) P.aletaI.rotation.z = f; if (P.aletaD) P.aletaD.rotation.z = -f; break; }
        case 'hum': { const cic = (t + ph * 2) % a.ciclo, u = cic / 1.1; if (u >= 1) { g.visible = false; a.sh = 0; break; } if (window.ORVULKAN_CHOF && (u < .5 ? a.sh !== 1 : a.sh !== 2) && Math.abs(u - (u < .5 ? .08 : .92)) < .08) { a.sh = u < .5 ? 1 : 2; ORVULKAN_CHOF(new g.position.constructor(a.p0.x + a.dir.x * u * 3.4, MAR, a.p0.z + a.dir.z * u * 3.4), 1.1); } g.position.set(a.p0.x + a.dir.x * u * 3.4, MAR - .2 + 1.4 * 4 * u * (1 - u), a.p0.z + a.dir.z * u * 3.4); euler(g, Math.atan2(a.dir.x, a.dir.z), -(1 - 2 * u) * .8, 0); if (P.cola) P.cola.rotation.y = Math.sin(t * 16) * .5; if (P.aletaI) P.aletaI.rotation.z = Math.sin(t * 14) * .4; if (P.aletaD) P.aletaD.rotation.z = -Math.sin(t * 14) * .4; break; }
        case 'bal': { if (a.t1 < -50 && d < 70 && d > 15) { a.t1 = t; a.sS = 0; } const u = (t - a.t1) / 4.6; if (a.t1 < -50 || u > 1) { g.visible = false; if (u > 1 && d < -40) { a.t1 = -99; a.sS = 0; } break; } const sn = Math.sin(Math.PI * u); if (window.ORVULKAN_SPLASH) { if (u > .21 && !a.sS) { a.sS = 1; ORVULKAN_SPLASH(new g.position.constructor(a.p0.x + a.dir.x * u * 12, MAR, a.p0.z + a.dir.z * u * 12), 4.5); } if (u > .79 && a.sS < 2) { a.sS = 2; ORVULKAN_SPLASH(new g.position.constructor(a.p0.x + a.dir.x * u * 12, MAR, a.p0.z + a.dir.z * u * 12), 6); } } g.position.set(a.p0.x + a.dir.x * u * 12, MAR - 9.5 + 15 * sn, a.p0.z + a.dir.z * u * 12); euler(g, Math.atan2(a.dir.x, a.dir.z) + (a.sd > 0 ? 0 : 0), -(1.15 - 2.3 * u), 0); if (P.cola) P.cola.rotation.x = Math.sin(t * 3) * .25; if (P.aletaI) P.aletaI.rotation.z = -.5 * sn; if (P.aletaD) P.aletaD.rotation.z = .5 * sn; break; }
        case 'ohia': g.position.copy(a.p0); break;
        case 'iiwi': { const A = a.arb, an = a.w * t + ph, x = A.p.x + Math.cos(an) * a.R0 * A.esc, z = A.p.z + Math.sin(an) * a.R0 * A.esc; g.position.set(x, A.p.y + A.h * (.75 + .2 * Math.sin(t * .8 + ph)), z); g.rotation.y = Math.atan2(-Math.sin(an) * Math.sign(a.w), Math.cos(an) * Math.sign(a.w)); const f = Math.sin(t * 34 + ph) * .9; if (P.alaI) P.alaI.rotation.z = f; if (P.alaD) P.alaD.rotation.z = -f; break; }
        case 'est': g.position.copy(a.p0); g.rotation.z = Math.sin(t * .8 + ph) * .012; break;
        case 'ara': { g.userData.cuerpo.position.y = Math.abs(Math.sin(t * .7 + ph)) * .01; break; }
        case 'pue': { if (!a.hecho && d < 50 && d > 8) { a.hecho = 1; a.t1 = t; } const u = a.hecho ? (t - a.t1) / 4.2 : -1; if (u < 0 || u > 1) { g.visible = false; if (d < -45) a.hecho = 0; break; } const q = R.P[a.i], Lq = Lr[a.i], tg = a.tg || (a.tg = tang(a.i)), lat = a.sd * (22 - 44 * u), x = q.x + Lq.x * lat + tg.x * (u * 6), z = q.z + Lq.z * lat + tg.z * (u * 6), yy = altT(x, z); g.position.set(x, Math.max(yy === null ? q.y : yy, q.y - 2) + 3.4 + Math.sin(u * 6) * .3, z); g.rotation.order = 'YXZ'; g.rotation.set(0, Math.atan2(-a.sd * Lq.x, -a.sd * Lq.z), Math.sin(u * 6) * .1); const f = Math.sin(t * 8.5 + ph) * .5; if (P.alaI) P.alaI.rotation.z = -f; if (P.alaD) P.alaD.rotation.z = f; break; }
      }
    }
    function avanza(st, dt, t, quieto) {
      if (window.ORVULKAN_DEBUG) window.ORVULKAN_FAUNA.dbg = { s: st.s, R, ixs, tang };   /* solo para las pruebas */
      for (let n = 0; n < lista.length; n++) { const a = lista[n], d = sRel(a.s, st.s), on = d > (a.v0 ?? -16) && d < (a.v1 ?? 55);
        if (!on) { if (a.g.visible) { a.g.visible = false; if (a.g.userData.hoja) a.g.userData.hoja.visible = false; } continue; } a.g.visible = true;
        if (a.tipo === 'can') { const P = a.g.userData.p, ph = a.ph;
          if (!a.huye && d < 9 && d > -2 && !quieto) { a.huye = 1; a.t1 = t; a.v = (rnd() < .5 ? -1 : 1); }
          let mueve = 0; if (a.huye) { const u = (t - a.t1); if (u < 2.6) { mueve = 1; a.dx += a.v * 1.5 * dt; } else if (d > 40 || d < -30) { a.huye = 0; } }
          const ex = Math.cos(a.ry0), ez = -Math.sin(a.ry0);   /* eje lateral del cangrejo (su x local) */
          a.g.position.set(a.p0.x + ex * a.dx, a.p0.y, a.p0.z + ez * a.dx); const y2 = altT(a.g.position.x, a.g.position.z); if (y2 !== null) a.g.position.y = y2;
          const cam = mueve ? 14 : 3.2, sw = Math.sin(t * cam + ph);
          a.g.userData.cuerpo.position.y = mueve ? Math.abs(sw) * .012 : 0; a.g.userData.cuerpo.rotation.z = mueve ? sw * .05 : 0;
          if (P.pinzaI) { P.pinzaI.rotation.x = -(.28 + .22 * Math.sin(t * 2.1 + ph)) - (mueve ? .3 : 0); P.pinzaI.rotation.y = .12 + .18 * Math.sin(t * 6.5 + ph) * (mueve ? .4 : 1); }
          if (P.pinzaD) { P.pinzaD.rotation.x = -(.28 + .22 * Math.sin(t * 2.1 + ph + 2)) - (mueve ? .3 : 0); P.pinzaD.rotation.y = -.12 - .18 * Math.sin(t * 6.5 + ph + 1) * (mueve ? .4 : 1); } }
        else anim2(a, d, st, dt, t, quieto);
      } }
    window.ORVULKAN_FAUNA.lista = lista;   /* para las pruebas */
    return { avanza, lista, quita() { vivos.forEach(g => { if (g.parent) g.parent.remove(g); }); } };
  }
  window.ORVULKAN_FAUNA = { monta };
})();
