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
    const lista = [];   /* criaturas: {g, s, tipo, …} */

    /* ---------- cangrejos: grupos en la arena y las rocas de la orilla; se vuelven de cara a la vía, mueven las pinzas y se apartan de lado al pasar ---------- */
    const mkCan = especie('cangrejo');
    if (mkCan) {
      const GR = [[22, 86, 12, 2.0, 4.4], [150, 176, 4, 2.2, 4.6], [1640, 1670, 3, 2.2, 4.8], [Math.max(0, R.largo - 100), R.largo - 36, 9, 2.0, 4.4]];
      GR.forEach(([a, b, n, l0, l1], gi) => { for (let j = 0; j < n; j++) { const s_ = a + (b - a) * (j + rnd() * .8) / n, i = ixs(s_), sd = (j + gi) % 2 ? 1 : -1, lat = rr(l0, l1), p = R.P[i].clone().addScaledVector(Lr[i], sd * lat), y = altT(p.x, p.z); if (y === null || y < MAR + .35) continue;
          const g = mkCan(), esc = rr(2.4, 3.1); g.scale.setScalar(esc); p.y = y; g.position.copy(p); const ry0 = Math.atan2(-sd * Lr[i].x, -sd * Lr[i].z) + rr(-.5, .5);   /* de cara a la vía */ g.rotation.y = ry0;
          lista.push({ g, s: s_, i, sd, tipo: 'can', ph: rnd() * 6.28, esc, p0: p.clone(), ry0, huye: 0, dx: 0 }); } });
    }
    function avanza(st, dt, t, quieto) {
      for (let n = 0; n < lista.length; n++) { const a = lista[n], d = sRel(a.s, st.s), on = d > -16 && d < 85;
        if (!on) { if (a.g.visible) a.g.visible = false; continue; } a.g.visible = true;
        if (a.tipo === 'can') { const P = a.g.userData.p, ph = a.ph;
          if (!a.huye && d < 9 && d > -2 && !quieto) { a.huye = 1; a.t1 = t; a.v = (rnd() < .5 ? -1 : 1); }
          let mueve = 0; if (a.huye) { const u = (t - a.t1); if (u < 2.6) { mueve = 1; a.dx += a.v * 1.5 * dt; } else if (d > 40 || d < -30) { a.huye = 0; } }
          const ex = Math.cos(a.ry0), ez = -Math.sin(a.ry0);   /* eje lateral del cangrejo (su x local) */
          a.g.position.set(a.p0.x + ex * a.dx, a.p0.y, a.p0.z + ez * a.dx); const y2 = altT(a.g.position.x, a.g.position.z); if (y2 !== null) a.g.position.y = y2;
          const cam = mueve ? 14 : 3.2, sw = Math.sin(t * cam + ph);
          a.g.userData.cuerpo.position.y = mueve ? Math.abs(sw) * .012 : 0; a.g.userData.cuerpo.rotation.z = mueve ? sw * .05 : 0;
          if (P.pinzaI) { P.pinzaI.rotation.x = -(.28 + .22 * Math.sin(t * 2.1 + ph)) - (mueve ? .3 : 0); P.pinzaI.rotation.y = .12 + .18 * Math.sin(t * 6.5 + ph) * (mueve ? .4 : 1); }
          if (P.pinzaD) { P.pinzaD.rotation.x = -(.28 + .22 * Math.sin(t * 2.1 + ph + 2)) - (mueve ? .3 : 0); P.pinzaD.rotation.y = -.12 - .18 * Math.sin(t * 6.5 + ph + 1) * (mueve ? .4 : 1); } }
      } }
    window.ORVULKAN_FAUNA.lista = lista;   /* para las pruebas */
    return { avanza, lista, quita() { vivos.forEach(g => { if (g.parent) g.parent.remove(g); }); } };
  }
  window.ORVULKAN_FAUNA = { monta };
})();
