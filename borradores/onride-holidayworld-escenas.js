/* OnRide · HOLIDAY WORLD — decorado y vida de cada mundo · mediaservi.com · GPL-3.0
   Lo carga onride-holidayworld.js (el motor). Cada mundo es una función ES.<mundo>(X) que recibe las herramientas del motor (X) y cuelga sus cosas del grupo
   de su zona (X.Z.<mundo>): terreno, edificios, atrezo (modelos de packs/onride/holidayworld), personajes con esqueleto (X.actor), luces, halos, chispas y
   una función de animación por cuadro (zona.ani). Nada invade el gálibo de la vía (±1,25 m y 2,3 m de alto) ni la cruza.
   Coordenadas: X.R.en('etiqueta+metros', lateral, altura sobre el suelo) → punto del mundo; lateral > 0 = derecha del viajero. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.holidayworld) return;
  const ES = ORMUNDOS.holidayworld.escenas = {};
  let H = null;   /* ayudas comunes (las crea ES.base) */

  ES.base = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, lienzo, halo, luz, cl, ss, mz, TAU, E } = X, { B, CI, ES: EF, CO, TO, LA, tubo, forma, une, uvCaja } = U;
    H = {};
    const col = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t).getHex();
    H.col = col; H.P = (s, lat, h) => R.en(s, lat || 0, h || 0).clone(); H.entre = (a, b) => a + rnd() * (b - a); H.elige = l => l[Math.floor(rnd() * l.length)];
    /* ---- valle: el suelo de un mundo al aire libre. Llano junto a la vía, ondulado al alejarse y cerrado por lomas; se estrecha hacia las puertas ---- */
    H.valle = (zona, sA, sB, o) => { o = o || {}; const s0 = R.sK(sA), s1 = R.sK(sB), Hh = o.H === undefined ? 13 : o.H, amp = o.amp === undefined ? 1 : o.amp, an = o.ancho || 22, es = o.estrecho || 7, cu = o.cuesta || 20;
      const alto = (x, z, d, yv, sN) => { const w = mz(es, an, Math.min(ss(0, 30, sN - s0), ss(0, 30, s1 - sN))); let y = yv - .04 + X.ruido(x, z) * amp * ss(2.6, 15, d) + ss(w, w + cu, d) * Hh * (1 + .25 * Math.sin(x * .05 + z * .07)); if (o.lago) y = o.lago(x, z, d, y, sN); return y; };
      const m = X.terreno(zona, s0, s1, { ancho: o.fuera || 62, paso: o.paso || 2, tex: o.tex || 'hierba', rep: o.rep || 5, rough: o.rough, alto, color: o.color }); zona.alto = m.userData.alto; zona.s0 = s0; zona.s1 = s1; return m; };
    /* reparte n cosas a los lados de la vía entre dos puntos: f(x, y, z, d, s, lado). Nunca a menos de «d0» metros del eje */
    H.reparte = (zona, n, sA, sB, d0, d1, f, o) => { o = o || {}; const s0 = R.sK(sA), s1 = R.sK(sB); let k = 0, g = 0; while (k < n && g++ < n * 30) { const s = mz(s0, s1, rnd()), lado = o.lado || (rnd() < .5 ? -1 : 1), d = mz(d0, d1, Math.pow(rnd(), o.pot || 1)), p = R.en(s, lado * d, 0), q = R.cerca(p.x, p.z, zona.s0 === undefined ? s0 : zona.s0, zona.s1 === undefined ? s1 : zona.s1); if (q[0] < d0 - .05) continue; const y = zona.alto ? zona.alto(p.x, p.z) : p.y; if (o.llano && y - q[1] > o.llano) continue; f(p.x, y, p.z, d, s, lado, k); k++; } };
    /* ---- árboles: copa redonda, pino o árbol seco; devuelve la geometría para instanciar con color propio ---- */
    const bulto = (r, sx, sy, sz, n) => { const g = new T.IcosahedronGeometry(r, n === undefined ? 2 : n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .16 * Math.sin(x * 3.1 / r + 1) * Math.cos(z * 2.7 / r) + .1 * Math.sin(y * 4.3 / r + x * 2 / r); p.setXYZ(i, x * k * sx, y * k * sy, z * k * sz); } const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / sx / sx, y = p.getY(i) / sy / sy, z = p.getZ(i) / sz / sz, l = Math.hypot(x, y, z) || 1; nn.setXYZ(i, x / l, y / l, z / l); } return g; };
    H.bulto = bulto;
    H.gCopa = (() => { let g; return () => g || (g = une([[bulto(1.5, 1, .85, 1), 0xffffff, o => o.position.set(0, 3.9, 0), { uv: 1.8 }], [bulto(1.1, 1, .9, 1), 0xd8d8d8, o => o.position.set(.95, 3.2, .4), { uv: 1.8 }], [bulto(1.05, 1, .9, 1), 0xe6e6e6, o => o.position.set(-.9, 3.3, -.3), { uv: 1.8 }], [bulto(.95, 1, .9, 1), 0xc8c8c8, o => o.position.set(.1, 3.1, -1), { uv: 1.8 }], [bulto(.9, 1, .9, 1), 0xf2f2f2, o => o.position.set(-.2, 4.7, .3), { uv: 1.8 }]])); })();
    H.gTronco = (() => { let g; return () => g || (g = une([[CI(.16, .3, 2.9, 9), 0xffffff, o => o.position.y = 1.45, { uv: 1 }], [CI(.07, .12, 1.3, 6), 0xffffff, o => { o.position.set(.45, 2.6, .1); o.rotation.z = -.7; }, { uv: 1 }], [CI(.07, .12, 1.2, 6), 0xffffff, o => { o.position.set(-.4, 2.7, -.1); o.rotation.z = .75; }, { uv: 1 }]])); })();
    H.gPino = (() => { let g; return () => { if (g) return g; const pz = []; [[1.5, 2.2, 2.1], [1.2, 2, 3.3], [.85, 1.8, 4.4], [.5, 1.4, 5.4]].forEach((q, k) => { pz.push([CO(q[0], q[1], 12), k % 2 ? 0x2a6e4a : 0x347a54, o => o.position.y = q[2]], [CO(q[0] * .66, q[1] * .68, 12), 0xf4faff, o => o.position.y = q[2] + q[1] * .2]); }); return (g = une(pz)); }; })();
    H.gPinoT = (() => { let g; return () => g || (g = une([[CI(.13, .2, 1.3, 8), 0xffffff, o => o.position.y = .65, { uv: 1 }]])); })();
    /* arboles(zona, 'copa' | 'pino', [[x, y, z, giro, escala, , , color]], colorTronco) */
    H.arboles = (zona, tipo, lista, tronco, o) => { o = o || {}; if (!lista.length) return; if (tipo === 'pino') { inst(zona, H.gPino(), mat({ rough: .9 }), lista); inst(zona, H.gPinoT(), mat({ tex: 'corteza', color: tronco || 0x6a4a34 }), lista.map(p => p.slice(0, 5))); }
      else { inst(zona, H.gCopa(), mat({ rough: .95 }), lista); inst(zona, H.gTronco(), mat({ tex: 'corteza', color: tronco || 0x7a5a40 }), lista.map(p => p.slice(0, 5))); } };
    /* árbol seco y retorcido: ramas en abanico (una sola geometría) */
    H.gSeco = (sem, niv, alto) => { let s = sem || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, pz = []; const rama = (p, dir, l, g, n) => { const pts = [p.clone()]; let q = p.clone(), d = dir.clone(); for (let k = 0; k < 4; k++) { d.x += (r() - .5) * .5; d.z += (r() - .5) * .5; d.y += n === 0 ? 0 : (r() - .35) * .25; d.normalize(); q = q.clone().addScaledVector(d, l / 4); pts.push(q); } const geo = tubo(pts, g, 6, 8); const pa = geo.attributes.position, nn = pa.count / 7 | 0; /* afila hacia la punta */ const ct = new T.Vector3(); for (let i = 0; i < pa.count; i++) { const f = Math.floor(i / 7) / 8, c = new T.CatmullRomCurve3(pts).getPoint(Math.min(1, f), ct), k = 1 - f * .55; pa.setXYZ(i, c.x + (pa.getX(i) - c.x) * k, c.y + (pa.getY(i) - c.y) * k, c.z + (pa.getZ(i) - c.z) * k); } geo.computeVertexNormals(); pz.push([geo, 0xffffff, null, { uv: .9 }]);
        if (n < niv) { const m = n === 0 ? 4 : 2 + (r() < .5 ? 1 : 0); for (let k = 0; k < m; k++) { const a = r() * TAU, e = .5 + r() * .6, d2 = new T.Vector3(Math.cos(a) * e, .75 + r() * .3, Math.sin(a) * e).normalize(); if (n > 0) d2.lerp(d, .35).normalize(); rama(pts[2 + Math.floor(r() * 3)], d2, l * (.6 + r() * .2), g * .5, n + 1); } } };
      rama(new T.Vector3(0, -.2, 0), new T.Vector3(0, 1, 0), alto || 3.6, .3, 0); return une(pz); };
    /* ---- rótulos y emblemas pintados ---- */
    const DIB = { copo(x, r) { x.strokeStyle = '#fff'; x.lineWidth = r * .12; x.lineCap = 'round'; for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * TAU / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r); x.moveTo(0, -r * .55); x.lineTo(r * .22, -r * .78); x.moveTo(0, -r * .55); x.lineTo(-r * .22, -r * .78); x.stroke(); x.restore(); } },
      huevo(x, r) { x.fillStyle = '#ffe36a'; x.beginPath(); x.ellipse(0, r * .05, r * .68, r * .9, 0, 0, TAU); x.fill(); x.strokeStyle = '#ff6fa8'; x.lineWidth = r * .14; x.beginPath(); x.moveTo(-r * .62, -r * .2); x.lineTo(-r * .3, 0); x.lineTo(0, -r * .2); x.lineTo(r * .3, 0); x.lineTo(r * .62, -r * .2); x.stroke(); x.strokeStyle = '#5ac8ff'; x.beginPath(); x.moveTo(-r * .55, r * .35); x.lineTo(r * .55, r * .35); x.stroke(); },
      corazon(x, r) { x.fillStyle = '#ff4f86'; x.beginPath(); x.moveTo(0, r * .85); x.bezierCurveTo(-r * 1.5, -r * .1, -r * .7, -r * 1.1, 0, -r * .38); x.bezierCurveTo(r * .7, -r * 1.1, r * 1.5, -r * .1, 0, r * .85); x.fill(); },
      trebol(x, r) { x.fillStyle = '#3ddc5a'; for (let k = 0; k < 3; k++) { x.save(); x.rotate(k * TAU / 3); x.translate(0, -r * .42); x.scale(.62, .62); DIB.corazon(x, r * .75); x.restore(); } x.fillStyle = '#3ddc5a'; DIB.corazon; x.fillRect(-r * .06, 0, r * .12, r * .9); },
      hoja(x, r) { x.fillStyle = '#ff9a2a'; x.beginPath(); for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + (k - 5) * .52, rr = r * (k % 2 ? .52 : .98); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + r * .15); } x.lineTo(r * .06, r * .95); x.lineTo(-r * .06, r * .95); x.fill(); },
      estrella(x, r) { x.fillStyle = '#ffe36a'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * TAU / 10, rr = k % 2 ? r * .42 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); },
      calabaza(x, r) { x.fillStyle = '#ff8a1c'; x.beginPath(); x.ellipse(0, r * .1, r, r * .8, 0, 0, TAU); x.fill(); x.fillStyle = '#3a8a2a'; x.fillRect(-r * .1, -r * .95, r * .2, r * .32); x.fillStyle = '#2a1206'; [[-.4, -.1], [.4, -.1]].forEach(p => { x.beginPath(); x.moveTo(p[0] * r - r * .2, p[1] * r + r * .12); x.lineTo(p[0] * r + r * .2, p[1] * r + r * .12); x.lineTo(p[0] * r, p[1] * r - r * .2); x.fill(); }); x.beginPath(); x.moveTo(-r * .55, r * .3); x.quadraticCurveTo(0, r * .85, r * .55, r * .3); x.quadraticCurveTo(0, r * .55, -r * .55, r * .3); x.fill(); } };
    H.DIB = DIB;
    /* medallón luminoso con el emblema de una fiesta */
    H.emblema = (zona, cual, p, ry, tam, fondo) => { const t = lienzo(256, 256, (x, w) => { x.translate(w / 2, w / 2); const g = x.createRadialGradient(0, 0, 10, 0, 0, 126); g.addColorStop(0, fondo || '#3a2a5a'); g.addColorStop(1, '#0c0818'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 124, 0, TAU); x.fill(); x.strokeStyle = '#d9b25a'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 116, 0, TAU); x.stroke(); DIB[cual](x, 78); });
      const m = new T.Mesh(new T.CircleGeometry(tam, 40), mat({ map: t, emisMap: t, emis: 0xffffff, emisInt: .85, vcol: false, rough: .6 })); m.position.copy(p); m.rotation.y = ry; zona.g.add(m);
      const a = new T.Mesh(une([[TO(tam, tam * .09, 10, 40), 0xc9a050]]), mat({ rough: .35, metal: .8 })); a.position.copy(p); a.rotation.y = ry; zona.g.add(a); return m; };
    /* cartel de madera o de tela con texto */
    H.cartel = (zona, txt, p, ry, w, h, o) => { o = o || {}; const t = lienzo(512, Math.round(512 * h / w), (x, W2, H2) => { x.fillStyle = o.fondo || '#3a2416'; x.fillRect(0, 0, W2, H2); if (!o.liso) { let sm = txt.length * 7919 + 13; const rg = () => (sm = sm * 16807 % 2147483647) / 2147483647; x.strokeStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 40; k++) { x.beginPath(); const y = rg() * H2; x.moveTo(0, y); x.lineTo(W2, y + (rg() - .5) * 8); x.stroke(); } } x.strokeStyle = o.borde || '#d9b25a'; x.lineWidth = 8; x.strokeRect(8, 8, W2 - 16, H2 - 16); x.fillStyle = o.tinta || '#ffe7b0'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = H2 * .56; x.font = '900 ' + fs + 'px Georgia, "Times New Roman", serif'; const mw = x.measureText(txt).width; if (mw > W2 * .86) { fs *= W2 * .86 / mw; x.font = '900 ' + fs + 'px Georgia, "Times New Roman", serif'; } x.fillText(txt, W2 / 2, H2 / 2 + fs * .04); });
      const m = new T.Mesh(B(w, h, .08), [0, 0, 0, 0, 0, 0].map((_, k) => k === 4 ? mat({ map: t, vcol: false, rough: .8, emisMap: o.luz ? t : undefined, emis: o.luz ? 0xffffff : undefined, emisInt: o.luz || undefined }) : mat({ color: 0x2a1a10, vcol: false }))); m.position.copy(p); m.rotation.y = ry; zona.g.add(m); return m; };
    /* ---- calabaza tallada: costillas, rabo y cara que se enciende ---- */
    const txCal = lienzo(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff9a2a'); g.addColorStop(1, '#c8500e'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let k = 0; k < 12; k++) { const gx = x.createLinearGradient(k * w / 12, 0, (k + 1) * w / 12, 0); gx.addColorStop(0, 'rgba(90,30,0,.5)'); gx.addColorStop(.5, 'rgba(255,190,90,.25)'); gx.addColorStop(1, 'rgba(90,30,0,.5)'); x.fillStyle = gx; x.fillRect(k * w / 12, 0, w / 12, h); } });
    const txCara = n => lienzo(512, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.translate(w * .75, h * .5); x.fillStyle = '#ffd23a'; x.shadowColor = '#ff8a1c'; x.shadowBlur = 12; const r = 46;
      if (n === 0) { [[-1, 0], [1, 0]].forEach(p => { x.beginPath(); x.moveTo(p[0] * r * .55 - r * .32, -r * .1); x.lineTo(p[0] * r * .55 + r * .32, -r * .1); x.lineTo(p[0] * r * .55, -r * .7); x.fill(); }); x.beginPath(); x.moveTo(-r, r * .35); x.lineTo(-r * .5, r * .6); x.lineTo(-r * .25, r * .4); x.lineTo(0, r * .65); x.lineTo(r * .25, r * .4); x.lineTo(r * .5, r * .6); x.lineTo(r, r * .35); x.quadraticCurveTo(0, r * 1.5, -r, r * .35); x.fill(); }
      else if (n === 1) { [[-1, 0], [1, 0]].forEach(p => { x.beginPath(); x.arc(p[0] * r * .55, -r * .35, r * .26, 0, TAU); x.fill(); }); x.beginPath(); x.arc(0, r * .45, r * .5, 0, Math.PI); x.fill(); }
      else { [[-1, 0], [1, 0]].forEach(p => { x.save(); x.translate(p[0] * r * .55, -r * .35); x.rotate(p[0] * .5); x.fillRect(-r * .34, -r * .12, r * .68, r * .26); x.restore(); }); x.beginPath(); x.moveTo(-r * .9, r * .5); for (let k = 0; k < 7; k++) x.lineTo(-r * .9 + k * r * .3, r * (k % 2 ? .25 : .7)); x.lineTo(r * .9, r * .9); x.lineTo(-r * .9, r * .9); x.fill(); } });
    const gCal = (() => { const g = EF(.5, 28, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + .07 * Math.cos(a * 12) * (1 - Math.abs(y) * 1.6); p.setXYZ(i, x * k, y * .8, z * k); } g.computeVertexNormals(); return g; })(), gRabo = une([[CI(.035, .06, .2, 7), 0x4a7a2a, o => { o.position.set(0, .45, 0); o.rotation.z = .25; }]]);
    const mCal = [0, 1, 2].map(n => new T.MeshStandardMaterial({ map: txCal, emissiveMap: txCara(n), emissive: 0xffffff, emissiveIntensity: 1, roughness: .65 }));
    H.mCal = mCal; H.gCal = gCal;
    /* calabaza(zona, x, y, z, giro, radio, cara 0–2 | -1 sin cara) → malla (la cara mira a +x local girada «giro») */
    /* se apuntan por zona y H.cierraCal() las dibuja por instancias: una llamada por cara y zona, no dos por calabaza */
    const CALZ = [], mCalL = mat({ map: txCal, vcol: false, rough: .65 }), mRabo = mat({ rough: .8 }), gCalR = gCal.clone().rotateY(-Math.PI / 2);
    H.calabaza = (zona, x, y, z, ry, r, cara) => { if (!zona._cal) { zona._cal = [[], [], [], []]; CALZ.push(zona); } zona._cal[cara < 0 ? 3 : (cara || 0)].push([x, y + r * .78, z, ry, r * 2]); };
    H.cierraCal = () => { CALZ.forEach(zona => { const todas = []; zona._cal.forEach((L, k) => { if (L.length) { inst(zona, gCalR, k === 3 ? mCalL : mCal[k], L); L.forEach(p => todas.push(p)); } }); if (todas.length) inst(zona, gRabo, mRabo, todas); zona._cal = null; }); CALZ.length = 0; };
    /* ---- casa de pueblo: muros de yeso con vigas, tejado a dos aguas y ventanas encendidas ---- */
    const txVen = lienzo(64, 96, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe9a0'); g.addColorStop(1, '#ffb040'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a2416'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.moveTo(0, h * .45); x.lineTo(w, h * .45); x.stroke(); });
    H.txVen = txVen; H.mVen = c => mat({ map: txVen, emisMap: txVen, emis: c || 0xffffff, emisInt: 1.1, vcol: false });
    /* casa(zona, x, y, z, giro, { w, d, h, muro, vigas, tejado: 'pizarra' | 'paja' | 'nieve', colorTejado, chimenea, luz }) */
    H.casa = (zona, x, y, z, ry, o) => { o = o || {}; const w = o.w || 6, d = o.d || 5, h = o.h || 3.4, ht = o.ht || w * .55, g = new T.Group(), pz = [], vg = o.vigas === undefined ? 0x4a2e1c : o.vigas, mu = o.muro || 0xf2e6d0;
      pz.push([B(w, h, d), mu, q => q.position.y = h / 2, { uv: 2.4 }], [forma([[-w / 2, 0], [w / 2, 0], [0, ht]], d - .02), mu, q => q.position.set(0, h, -d / 2 + .01), { uv: 2.4 }]);
      const mm = new T.Mesh(une(pz), mat({ tex: 'yeso' })); g.add(mm);
      const vz = []; [-1, 1].forEach(sx => [-1, 1].forEach(sz => vz.push([B(.22, h, .22), vg, q => q.position.set(sx * (w / 2), h / 2, sz * (d / 2)), { uv: 1 }]))); [0, h * .52, h].forEach(yy => { [-1, 1].forEach(sz => vz.push([B(w + .2, .2, .2), vg, q => q.position.set(0, yy, sz * (d / 2 + .02)), { uv: 1 }])); [-1, 1].forEach(sx => vz.push([B(.2, .2, d + .2), vg, q => q.position.set(sx * (w / 2 + .02), yy, 0), { uv: 1 }])); });
      [-1, 1].forEach(sz => { vz.push([B(.16, ht * .9, .16), vg, q => q.position.set(0, h + ht * .45, sz * (d / 2 + .02)), { uv: 1 }]); [-1, 1].forEach(sx => vz.push([B(.14, Math.hypot(w / 4, h * .5), .14), vg, q => { q.position.set(sx * w / 4, h * .26, sz * (d / 2 + .03)); q.rotation.z = sx * Math.atan2(w / 4, h * .5) * sz; }, { uv: 1 }])); });
      /* puerta */ vz.push([B(1.05, 2.05, .12), o.puerta || 0x7a3a22, q => q.position.set(o.px || 0, 1.02, d / 2 + .05), { uv: 1.2 }]);
      g.add(new T.Mesh(une(vz), mat({ tex: 'tablas' })));
      /* tejado: dos faldones con alero */ const lf = Math.hypot(w / 2 + .5, ht * (1 + .5 / (w / 2))), an2 = Math.atan2(ht, w / 2), tz = []; [-1, 1].forEach(sx => tz.push([B(lf, .16, d + .9), o.colorTejado || 0xffffff, q => { q.position.set(sx * (w / 4 + .12), h + ht / 2 + .1, 0); q.rotation.z = -sx * an2; }, { uv: 1.6 }]));
      if (o.chimenea !== false) tz.push([B(.6, 1.6, .6), 0xb8a898, q => q.position.set(w * .22, h + ht * .75, -d * .2), { uv: 1.2 }]);
      g.add(new T.Mesh(une(tz), mat({ tex: o.tejado === 'nieve' ? 'nieve' : o.tejado || 'pizarra' })));
      /* ventanas */ const vs = []; const nv = Math.max(1, Math.floor((w - 1.6) / 1.6)); for (let k = 0; k < nv; k++) { const vx = (k - (nv - 1) / 2) * (w / (nv + .4)); if (Math.abs(vx - (o.px || 0)) > .9) vs.push([vx, h * .55, d / 2 + .04, 0]); vs.push([vx, h * .55, -d / 2 - .04, Math.PI]); } vs.push([0, h + ht * .38, d / 2 + .04, 0]); [-1, 1].forEach(sx => vs.push([sx * (w / 2 + .04), h * .55, 0, sx * Math.PI / 2]));
      const gv = new T.PlaneGeometry(.75, 1.05); vs.forEach(v => { const m2 = new T.Mesh(gv, H.mVen(o.luz)); m2.position.set(v[0], v[1], v[2]); m2.rotation.y = v[3]; g.add(m2); });
      g.position.set(x, y, z); g.rotation.y = ry; zona.g.add(g); if (o.halo !== false) { const c = Math.cos(ry), s = Math.sin(ry); halo(zona, x + s * (d / 2 + .3), y + h * .55, z + c * (d / 2 + .3), 5, [1, .7, .3], 0); } return g; };
    /* ---- guirnalda de bombillas entre dos puntos (catenaria) y banderines ---- */
    H.guirnalda = (zona, a, b, n, colores, caida, tam, pp) => { const pts = []; for (let k = 0; k <= n; k++) { const f = k / n, p = a.clone().lerp(b, f); p.y -= Math.sin(f * Math.PI) * (caida === undefined ? .8 : caida); pts.push(p); if (k > 0 && k < n) { const c = colores[k % colores.length]; halo(zona, p.x, p.y - .06, p.z, tam || 1.6, c, pp === undefined ? 0 : pp === 'alterna' ? 51 + (k % 2) * .5 : pp); } } malla(zona, tubo(pts, .012, 4, n * 2), mat({ color: 0x1a1a1a, vcol: false })); return pts; };
    H.banderines = (zona, a, b, n, colores, caida) => { const pz = [], pts = []; for (let k = 0; k <= n; k++) { const f = k / n, p = a.clone().lerp(b, f); p.y -= Math.sin(f * Math.PI) * (caida === undefined ? .7 : caida); pts.push(p); } const ry = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2; for (let k = 0; k < n; k++) { const p = pts[k].clone().lerp(pts[k + 1], .5); pz.push([forma([[-.2, 0], [.2, 0], [0, -.42]], .01), colores[k % colores.length], q => { q.position.copy(p); q.rotation.y = ry; }]); } malla(zona, une(pz), mat({ rough: .8, lado: 2 })); malla(zona, tubo(pts, .012, 4, n * 2), mat({ color: 0x1a1a1a, vcol: false })); };
    /* farola con luz: usa el modelo si está */
    H.farola = (zona, x, y, z, ry, c, esc, conLuz) => { X.pone(zona, 'street_lamp_01', x, y, z, ry, esc || 1); const hh = 3.2 * (esc || 1); halo(zona, x, y + hh, z, 7, c || [1, .75, .4], .3); if (conLuz) luz(zona, x, y + hh - .2, z, new T.Color(c ? c[0] : 1, c ? c[1] : .75, c ? c[2] : .4).getHex(), 1.1, 15, true); };
    /* sombrero para un personaje: se cuelga del hueso de la cabeza */
    H.hueso = (A, re) => { let b = null; A.g.traverse(o => { if (!b && o.isBone && re.test(o.name)) b = o; }); return b; };
    H.gorro = (A, tipo, c1, c2) => { const b = H.hueso(A, /^head$/i) || H.hueso(A, /head/i); if (!b) return; let g;
      if (tipo === 'punta') g = une([[CO(.34, .8, 14), c1, o => { o.position.y = .4; o.rotation.z = .12; }], [TO(.34, .09, 8, 20), c2 === undefined ? 0xffffff : c2, o => { o.rotation.x = Math.PI / 2; }], [EF(.11, 10, 8), c2 === undefined ? 0xffffff : c2, o => o.position.set(-.1, .82, 0)]]);
      else if (tipo === 'copa') g = une([[CI(.3, .28, .55, 18), c1, o => o.position.y = .3], [CI(.5, .5, .05, 22), c1, o => o.position.y = .03], [CI(.305, .305, .12, 18), c2 === undefined ? 0xc9a050 : c2, o => o.position.y = .12]]);
      else if (tipo === 'bruja') g = une([[CO(.36, 1, 14), c1, o => { o.position.y = .52; o.rotation.z = -.1; }], [CI(.75, .75, .05, 26), c1, o => o.position.y = .02], [CI(.37, .37, .12, 14), c2 === undefined ? 0x8a3ad0 : c2, o => o.position.y = .1]]);
      else if (tipo === 'fiesta') g = une([[CO(.25, .6, 14), c1, o => o.position.y = .3], [EF(.08, 8, 6), c2 === undefined ? 0xffe36a : c2, o => o.position.y = .62]]);
      else if (tipo === 'orejas') g = une([[EF(.11, 10, 8), c1, o => { o.position.set(-.16, .5, 0); o.scale.set(.8, 3.6, .45); o.rotation.z = .16; }], [EF(.11, 10, 8), c1, o => { o.position.set(.16, .5, 0); o.scale.set(.8, 3.6, .45); o.rotation.z = -.16; }], [EF(.07, 8, 6), c2 === undefined ? 0xffb0c8 : c2, o => { o.position.set(-.16, .5, .04); o.scale.set(.7, 3.2, .4); o.rotation.z = .16; }], [EF(.07, 8, 6), c2 === undefined ? 0xffb0c8 : c2, o => { o.position.set(.16, .5, .04); o.scale.set(.7, 3.2, .4); o.rotation.z = -.16; }]]);
      else g = une([[CI(.42, .42, .06, 22), c1, o => o.position.y = .02], [CI(.26, .3, .3, 16), c1, o => o.position.y = .18]]);
      const m = new T.Mesh(g, mat({ rough: .8 })); m.position.set(0, H.yGorro, 0); m.scale.setScalar(H.eGorro); b.add(m); return m; };
    H.yGorro = .62; H.eGorro = 1;
    /* ---- portales entre los mundos ---- */
    const PT = [['jardin', 0x7a9cff, 0x6a5a70, 0x70708a, 0x4a2a1a, 'calabaza', '#2a1a3a'], ['cripta', 0xffb060, 0x70708a, 0x8a7a90, 0x3a2a2a], ['pNavidad', 0xcfe4ff, 0x8a7a90, 0xdfe8f5, 0xb02a2a], ['pPascua', 0xfff2a0, 0xdfe8f5, 0xbfe0a0, 0xf2d27a, 'huevo', '#2a5a8a'], ['pValentin', 0xff8fc0, 0xbfe0a0, 0xe8a0c0, 0xd03a6a, 'corazon', '#5a1a3a'],
      ['pPatricio', 0x7dff7a, 0xe8a0c0, 0x9ac890, 0x2a8a3a, 'trebol', '#12401c'], ['pCosecha', 0xffa040, 0x9ac890, 0xd8a070, 0xb8601a, 'hoja', '#4a2408'], ['pFuegos', 0x7090ff, 0xd8a070, 0x7078a0, 0x2a3a8a, 'estrella', '#101a4a'], ['verja', 0xffb060, 0x5a5068, 0x6a5a70, 0x4a2a1a, 'calabaza', '#2a1a3a']];
    H.portal = {}; PT.forEach(p => { const g = X.portal(R.sK(p[0]), { largo: 12, tema: p[1], marcoA: p[2], marcoB: p[3], hoja: p[4] }); H.portal[p[0]] = g; if (p[5]) { const zl = X.ZL.filter(q => Math.abs(q.s1 - R.sK(p[0])) < .5)[0]; if (zl) { g.updateMatrixWorld(true); const q = g.localToWorld(V3(0, 5.6, 6.5)); H.emblema(zl.z, p[5], q, g.rotation.y, 1.05, p[6]); halo(zl.z, q.x, q.y, q.z, 2.5, [.5, .42, .25], 0); } } });
  };

  /* ================================================================ LA MANSIÓN: estación, galería de retratos y salón de baile */
  ES.mansion = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, lienzo, halo, luz, luzViva, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, LA, tubo, forma, une } = U, z = Z.mansion;
    Object.assign(z.amb, { nb: [0x0a0612, 11, 88], he: [0x6a5a9a, 0x2a1a12, .4] });   /* el salón es grande: la niebla se aleja un poco */
    const PAP = 0xa890c8, ZOC = 0x6a4630, TECHO = 0x4a3a34;
    /* muro con huecos: eje 'x' (corre a lo largo de x, en z = c) o 'z'; «sent» = hacia dónde engorda */
    const muro = (pz, eje, c, a0, a1, y0, y1, hs, gr, sent, color, uv) => { let cur = a0; const seg = (u0, u1, ya, yb) => { if (u1 - u0 < .02 || yb - ya < .02) return; const w = u1 - u0; pz.push([eje === 'x' ? B(w, yb - ya, gr) : B(gr, yb - ya, w), color, o => { if (eje === 'x') o.position.set((u0 + u1) / 2, (ya + yb) / 2, c + sent * gr / 2); else o.position.set(c + sent * gr / 2, (ya + yb) / 2, (u0 + u1) / 2); }, { uv: uv || 2.2 }]); };
      (hs || []).slice().sort((p, q) => p.c - q.c).forEach(h => { seg(cur, h.c - h.w / 2, y0, y1); seg(h.c - h.w / 2, h.c + h.w / 2, Math.max(h.h, y0), y1); cur = h.c + h.w / 2; }); seg(cur, a1, y0, y1); };
    const pap = [], zoc = [], sue = [], par = [], arco = [{ c: 0, w: 6.6, h: 5 }];
    const pared = (eje, c, a0, a1, h, hs, sent) => { muro(pap, eje, c, a0, a1, 0, h, hs, .5, sent, PAP, 2.4); muro(zoc, eje, c - sent * .07, a0, a1, 0, 1.25, hs, .07, sent, ZOC, 1.3); muro(zoc, eje, c - sent * .12, a0, a1, 1.25, 1.37, hs, .12, sent, 0x7a5238, 1.3); muro(zoc, eje, c - sent * .16, a0, a1, h - .34, h, null, .16, sent, 0x5a3a2a, 1.3); };
    /* vestíbulo (estación) */ pared('z', -8, -12, 20.6, 8.5, null, -1); pared('z', 8, -12, 20.6, 8.5, null, 1); pared('x', -12, -8, 8, 8.5, arco, -1);
    /* galería */ pared('z', -3.6, -44, -12.5, 5.6, null, -1); pared('z', 3.6, -44, -12.5, 5.6, null, 1);
    /* salón de baile */ pared('x', -44, -14, 29, 11, [{ c: 0, w: 7.2, h: 5.25 }], 1); pared('x', -96, -14, 29.5, 11, null, -1); pared('z', -14, -96, -44, 11, null, -1); pared('z', 29, -66.3, -44, 11, null, 1); muro(pap, 'z', 29, -96, -66.3, 8.7, 11, null, .5, 1, PAP, 2.4);
    malla(z, une(pap), mat({ tex: 'papel', rough: .9 })); malla(z, une(zoc), mat({ tex: 'tablas', rough: .6 }));
    sue.push([B(16.6, .3, 33.2), 0xb0a8c0, o => o.position.set(0, -.18, 4.3), { uv: 2.4 }]); malla(z, une(sue), mat({ tex: 'losas', rough: .45 }));
    par.push([B(7.4, .3, 32.6), 0xc09a70, o => o.position.set(0, -.18, -28.2), { uv: 2.6 }], [B(43.6, .3, 52.6), 0xc8a078, o => o.position.set(7.5, -.18, -70), { uv: 2.6 }]); malla(z, une(par), mat({ tex: 'parquet', rough: .35 }));
    malla(z, une([[B(16.6, .3, 33.2), TECHO, o => o.position.set(0, 8.65, 4.3), { uv: 2 }], [B(7.4, .3, 32.6), TECHO, o => o.position.set(0, 5.75, -28.2), { uv: 2 }], [B(43.6, .3, 52.6), TECHO, o => o.position.set(7.5, 11.15, -70), { uv: 2 }]].concat([-8, -2, 4, 10, 16].map(zz => [B(16, .4, .5), 0x3a2a24, o => o.position.set(0, 8.3, zz), { uv: 1 }]), [-50, -58, -66, -74, -82, -90].map(zz => [B(43, .5, .6), 0x3a2a24, o => o.position.set(7.5, 10.75, zz), { uv: 1 }]))), mat({ tex: 'tablas', rough: .8 }));
    /* alfombra roja bajo la vía y arcos de paso */
    malla(z, une([[B(2.7, .02, 31.5), 0x8a1a2a, o => o.position.set(0, -.035, -28.2), { uv: 1.5 }], [B(2.7, .02, 12), 0x8a1a2a, o => o.position.set(0, -.035, -6), { uv: 1.5 }]]), mat({ tex: 'terciopelo', rough: .95 }));
    const marcos = []; [-12].forEach(zz => [-.3, .3].forEach(dz => { [-1, 1].forEach(sx => marcos.push([CI(.26, .3, 5, 12), 0x5a3a2a, o => o.position.set(sx * 3.5, 2.5, zz + dz - .25)], [B(.7, .3, .7), 0x6a4630, o => o.position.set(sx * 3.5, 5, zz + dz - .25)])); marcos.push([TO(3.5, .24, 8, 20, Math.PI), 0x6a4630, o => { o.position.set(0, 5, zz + dz - .25); o.scale.set(1, .16, 1); }]); }));
    malla(z, une(marcos), mat({ tex: 'tablas', rough: .5 }));
    /* ---------- ventanales con luna y relámpagos ---------- */
    const txLuna = lienzo(128, 320, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16224e'); g.addColorStop(1, '#3a4f96'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#e8ecff'; x.beginPath(); x.arc(84, 80, 22, 0, TAU); x.fill(); x.fillStyle = '#16224e'; x.beginPath(); x.arc(74, 74, 20, 0, TAU); x.fill(); x.strokeStyle = '#0a0a14'; x.lineWidth = 7; x.strokeRect(3, 3, w - 6, h - 6); x.lineWidth = 4; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(0, k * h / 5); x.lineTo(w, k * h / 5); x.stroke(); } x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.fillStyle = '#0a0a14'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 46); x.quadraticCurveTo(w / 2, -40, w, 46); x.lineTo(w, 0); x.fill(); });
    const mLuna = new T.MeshBasicMaterial({ map: txLuna, color: 0x8890b8 }), VENT = [];
    const ventana = (x, y, zz, ry, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mLuna); m.position.set(x, y + h / 2, zz); m.rotation.y = ry; z.g.add(m); VENT.push(m); };
    [14, 6, -4].forEach(zz => ventana(7.9, 2.2, zz, -Math.PI / 2, 1.9, 4.6)); [-10, -4, 22].forEach(xx => ventana(xx, 2.4, -95.9, 0, 2.6, 6.6)); [-84, -90].forEach(zz => ventana(-13.9, 2.4, zz, Math.PI / 2, 2.6, 6.6));
    const RAYO = [luz(z, 6, 5, 5, 0xa8c0ff, 0, 30), luz(z, 6, 7, -88, 0xa8c0ff, 0, 40)]; let tRayo = 6, fRayo = 0;
    /* ---------- lámparas de araña y velas ---------- */
    const arana = (x, y, zz, e, c) => { pone(z, 'Chandelier_03', x, y, zz, rnd() * 3, e); malla(z, CI(.02 * e, .02 * e, 1, 6), mat({ color: 0x2a2018, vcol: false, metal: .6 }), o => o.position.set(x, y + .5, zz)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; halo(z, x + Math.cos(a) * .3 * e, y - .52 * e, zz + Math.sin(a) * .3 * e, .55 * e, c || [1, .72, .35], true); } halo(z, x, y - .6 * e, zz, 2.6 * e, [.5, .32, .14], 0); return luz(z, x, y - .7 * e, zz, 0xffb468, 1.15, 9 + e * 3.2, true); };
    arana(0, 8.3, 13, 3); arana(0, 8.3, -3, 3); arana(0, 5.5, -22, 1.7); arana(0, 5.5, -36, 1.7); 
    /* velas que flotan por la galería */
    { const vl = []; for (let k = 0; k < 22; k++) { const zz = -14 - k * 1.38, x = (k % 2 ? 1 : -1) * (1.7 + rnd() * 1.3), y = 2.9 + rnd() * 1.9; vl.push([x, y, zz, 0, 1]); halo(z, x, y + .16, zz, .5, [1, .75, .35], true); } inst(z, CI(.035, .04, .26, 8), mat({ color: 0xf2e8d0, vcol: false, rough: .5, emis: 0x4a3418 }), vl); }
    /* ---------- VESTÍBULO: andén, chimenea, sillones, reloj ---------- */
    malla(z, une([[B(6.4, .5, 26), 0x8a8494, o => o.position.set(4.75, .2, 5), { uv: 2 }], [B(6.4, .08, 26.1), 0xb8b2c4, o => o.position.set(4.72, .46, 5), { uv: 2 }]]), mat({ tex: 'losas', rough: .5 }));
    { const pz = [], cu = []; for (let k = 4; k < 8; k++) { const zz = -6.5 + k * 3.2;   /* v50.8 · sin postes ni cuerda donde está la estación (z −6,5…3,1): Mevi y el operador pasaban por ellos */ pz.push([CI(.045, .045, 1, 10), 0xc9a050, o => o.position.set(2, 1, zz)], [EF(.08, 10, 8), 0xe8c060, o => o.position.set(2, 1.52, zz)], [CI(.16, .18, .06, 14), 0xc9a050, o => o.position.set(2, .53, zz)]); if (k < 7 && k !== 3) cu.push([tubo([[2, 1.42, zz], [2, 1.18, zz + 1.6], [2, 1.42, zz + 3.2]], .035, 6, 12), 0x9a1a2a]); } malla(z, une(pz), mat({ rough: .3, metal: .9 })); malla(z, une(cu), mat({ tex: 'terciopelo', rough: 1 })); }
    pone(z, 'treasure_chest', 5.6, .5, 15, -.6, 1.25); pone(z, 'Barrel_01', 6.8, .5, 16.6, 0, 1.1); pone(z, 'wooden_crate_02', 6.6, .5, 13.4, .5, 1.1); pone(z, 'GothicCabinet_01', 7.2, .5, 0, -Math.PI / 2, 1.25); pone(z, 'wooden_bookshelf_worn', 7.3, .5, -8.5, -Math.PI / 2, 1.5); pone(z, 'vintage_grandfather_clock_01', -5.4, 0, -11.3, 0, 1.75); pone(z, 'wooden_bookshelf_worn', -7.3, 0, 15.5, Math.PI / 2, 1.6); pone(z, 'wooden_bookshelf_worn', -7.3, 0, 12.8, Math.PI / 2, 1.6);
    /* chimenea con fuego en la pared izquierda */
    malla(z, une([[B(.9, 3.1, .8), 0xa8a2b4, o => o.position.set(-7.5, 1.55, 6.3), { uv: 1.6 }], [B(.9, 3.1, .8), 0xa8a2b4, o => o.position.set(-7.5, 1.55, 1.7), { uv: 1.6 }], [B(1.2, .5, 5.8), 0xc8c2d4, o => o.position.set(-7.4, 3.3, 4), { uv: 1.6 }], [B(.8, 5, 4.4), 0x9a94a6, o => o.position.set(-7.6, 6, 4), { uv: 1.6 }], [B(.2, 3, 3.8), 0x1a1418, o => o.position.set(-7.85, 1.5, 4)]]), mat({ tex: 'piedra', rough: .8 }));
    malla(z, une([[CI(.12, .12, 1.5, 8), 0x3a2418, o => { o.position.set(-7.3, .3, 4); o.rotation.x = Math.PI / 2; o.rotation.z = .3; }], [CI(.11, .11, 1.4, 8), 0x2a1a10, o => { o.position.set(-7.25, .42, 4.1); o.rotation.x = Math.PI / 2; o.rotation.z = -.35; }]]), mat({ tex: 'corteza' }));
    [0, .5, -.5].forEach((d, k) => halo(z, -7.2, .7 + k * .12, 4 + d, 2.2 - k * .3, [1, .5 + k * .12, .12], true)); const lFue = luz(z, -6.4, 1.2, 4, 0xff7a2a, 1.5, 13, true);
    pone(z, 'mantel_clock_01', -7.3, 3.56, 4, Math.PI / 2, 2.2); pone(z, 'ornate_mirror_01', -7.15, 4.3, 4, Math.PI / 2, 3.4); pone(z, 'brass_candleholders', -7.3, 3.56, 2.3, Math.PI / 2, 1.1); [[-7.3, 4.5, 2.05], [-7.3, 4.42, 2.6]].forEach(p => halo(z, p[0], p[1], p[2], .7, [1, .75, .35], true));
    pone(z, 'ArmChair_01', -4.3, 0, 6.2, Math.PI * .72, 1.35); pone(z, 'ArmChair_01', -4.3, 0, 1.8, Math.PI * .28, 1.35); pone(z, 'gothic_coffee_table', -4.9, 0, 4, 0, 1); pone(z, 'antique_ceramic_vase_01', -4.9, .57, 4, 0, 1.2);
    const mece = pone(z, 'Rockingchair_01', -5.6, 0, -5, Math.PI * .6, 1.4);
    const fSillon = actor(z, 'Skeleton_Mage', -4.3, .1, 6.2, Math.PI * .72, .92, 'Sit_Chair_Idle', { fantasma: 0x7fd0ff, opac: .2 });
    /* el mayordomo, en el andén, y sus ayudantes */
    const mayor = actor(z, 'Skeleton_Mage', 3.3, .5, -4.5, -Math.PI / 2, .95, 'Idle'); H.gorro(mayor, 'copa', 0x1a1620, 0x8a3ad0);
    const ayu = [actor(z, 'Skeleton_Minion', 4.2, .5, 3.5, -Math.PI / 2, .85, 'Idle_B'), actor(z, 'Skeleton_Rogue', 5, .5, 9.5, -Math.PI * .6, .9, 'Idle'), actor(z, 'Skeleton_Warrior', 3.6, .5, 12.5, -Math.PI * .45, .95, 'Idle_B')]; H.gorro(ayu[0], 'fiesta', 0xff8a1c, 0x8a3ad0); H.gorro(ayu[1], 'fiesta', 0x8a3ad0, 0xff8a1c);
    { const cr = H.cartel(z, 'HOLIDAY WORLD', V3(0, 6.2, -11.6), 0, 5.6, 2.6, { fondo: '#1c1226', borde: '#ff9a2a', tinta: '#ffd98a', luz: .9 }), tx = cr.material[4].map;   /* v47.4 · el rótulo de la estación lleva el logo de HOLIDAY WORLD (como los demás viajes) */
      if (window.ORMUNDOS && ORMUNDOS.rotuloLogo && tx && tx.image) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * 2.6 / 5.6); cv.getContext('2d').drawImage(tx.image, 0, 0, cv.width, cv.height); tx.image = cv; tx.needsUpdate = true;
        ORMUNDOS.rotuloLogo(tx, 'holidayworld', (x, w, h) => { x.fillStyle = '#1c1226'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ff9a2a'; x.lineWidth = 14; x.strokeRect(14, 14, w - 28, h - 28); }, [.07, .09, .93, .91]); } } halo(z, -3.4, 6.2, -11.4, 1.6, [1, .55, .15], true); halo(z, 3.4, 6.2, -11.4, 1.6, [1, .55, .15], true);
    [[2.6, 0], [-2.6, 1]].forEach(p => H.calabaza(z, p[0] * 1.5, 0, -10.6, p[1] ? -Math.PI * .35 : -Math.PI * .65, .42, p[1]));
    /* ---------- GALERÍA: retratos que te siguen con la mirada, bustos, armaduras ---------- */
    const PINTA = [(x, r) => { x.fillStyle = '#e07a1a'; x.beginPath(); x.ellipse(0, -r * .1, r * .62, r * .5, 0, 0, TAU); x.fill(); x.fillStyle = '#16121c'; x.fillRect(-r * .5, -r * 1.25, r, r * .7); x.fillRect(-r * .8, -r * .62, r * 1.6, r * .12); x.fillStyle = '#2a2238'; x.beginPath(); x.moveTo(-r, r * 1.5); x.quadraticCurveTo(-r * .9, r * .4, 0, r * .42); x.quadraticCurveTo(r * .9, r * .4, r, r * 1.5); x.fill(); x.fillStyle = '#8a1a2a'; x.beginPath(); x.moveTo(-r * .3, r * .5); x.lineTo(0, r * .7); x.lineTo(r * .3, r * .5); x.lineTo(r * .3, r * .78); x.lineTo(0, r * .62); x.lineTo(-r * .3, r * .78); x.fill(); },
      (x, r) => { x.fillStyle = '#e8e2d2'; x.beginPath(); x.arc(0, -r * .2, r * .52, 0, TAU); x.fill(); x.fillRect(-r * .3, r * .1, r * .6, r * .3); x.fillStyle = '#5a2a6a'; x.beginPath(); x.moveTo(-r, r * 1.5); x.quadraticCurveTo(-r * .8, r * .4, 0, r * .5); x.quadraticCurveTo(r * .8, r * .4, r, r * 1.5); x.fill(); x.fillStyle = '#d04a8a'; x.beginPath(); x.ellipse(-r * .3, -r * .72, r * .26, r * .16, -.5, 0, TAU); x.ellipse(r * .3, -r * .72, r * .26, r * .16, .5, 0, TAU); x.fill(); x.fillStyle = '#1a1420'; x.fillRect(-r * .26, r * .12, r * .52, r * .05); for (let k = -2; k <= 2; k++) x.fillRect(k * r * .1 - 1, r * .05, 2, r * .2); },
      (x, r) => { x.fillStyle = '#cfe8f2'; x.beginPath(); x.moveTo(-r * .7, r * 1.4); x.quadraticCurveTo(-r * .8, -r * .9, 0, -r * .9); x.quadraticCurveTo(r * .8, -r * .9, r * .7, r * 1.4); x.lineTo(r * .35, r * 1.15); x.lineTo(0, r * 1.4); x.lineTo(-r * .35, r * 1.15); x.fill(); x.fillStyle = '#1a1420'; x.beginPath(); x.ellipse(0, r * .12, r * .16, r * .22, 0, 0, TAU); x.fill(); },
      (x, r) => { x.fillStyle = '#14101a'; x.beginPath(); x.ellipse(0, r * .6, r * .6, r * .85, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(0, -r * .3, r * .48, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-r * .46, -r * .5); x.lineTo(-r * .4, -r * 1.05); x.lineTo(-r * .08, -r * .68); x.fill(); x.beginPath(); x.moveTo(r * .46, -r * .5); x.lineTo(r * .4, -r * 1.05); x.lineTo(r * .08, -r * .68); x.fill(); x.strokeStyle = '#d8d0e8'; x.lineWidth = 2; [-1, 1].forEach(sx => { for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(sx * r * .12, -r * .12); x.lineTo(sx * r * .7, -r * .12 + k * r * .12); x.stroke(); } }); },
      (x, r) => { x.fillStyle = '#7ac86a'; x.beginPath(); x.arc(0, -r * .15, r * .5, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-r * .1, -r * .1); x.lineTo(r * .05, r * .32); x.lineTo(r * .16, -r * .05); x.fill(); x.fillStyle = '#1c1226'; x.beginPath(); x.moveTo(-r * .95, -r * .52); x.lineTo(r * .95, -r * .52); x.lineTo(r * .4, -r * .66); x.lineTo(r * .1, -r * 1.5); x.lineTo(-r * .4, -r * .66); x.fill(); x.fillStyle = '#3a2a5a'; x.beginPath(); x.moveTo(-r, r * 1.5); x.quadraticCurveTo(-r * .8, r * .3, 0, r * .4); x.quadraticCurveTo(r * .8, r * .3, r, r * 1.5); x.fill(); x.fillStyle = '#1a1420'; x.fillRect(-r * .22, r * .14, r * .44, r * .05); },
      (x, r) => { x.fillStyle = '#8a6a4a'; x.beginPath(); x.ellipse(0, r * .25, r * .62, r * .95, 0, 0, TAU); x.fill(); x.fillStyle = '#a88a66'; x.beginPath(); x.ellipse(0, r * .5, r * .36, r * .6, 0, 0, TAU); x.fill(); x.fillStyle = '#6a4a30'; x.beginPath(); x.moveTo(-r * .5, -r * .5); x.lineTo(-r * .56, -r * .95); x.lineTo(-r * .2, -r * .62); x.fill(); x.beginPath(); x.moveTo(r * .5, -r * .5); x.lineTo(r * .56, -r * .95); x.lineTo(r * .2, -r * .62); x.fill(); x.fillStyle = '#e8a030'; x.beginPath(); x.moveTo(-r * .08, r * .0); x.lineTo(r * .08, 0); x.lineTo(0, r * .2); x.fill(); x.fillStyle = '#f2e8d0'; [-1, 1].forEach(sx => { x.beginPath(); x.arc(sx * r * .26, -r * .18, r * .2, 0, TAU); x.fill(); }); }];
    const OJOS = [[-.22, -.16, .22, -.16], [-.2, -.26, .2, -.26], [-.22, -.3, .22, -.3], [-.2, -.34, .2, -.34], [-.2, -.2, .2, -.2], [-.26, -.18, .26, -.18]], RET = [];
    const retrato = (k, x, y, zz, ry, e) => { const fondo = ['#3a2a1c', '#2a1c34', '#1c2a34', '#34281c', '#1c3424', '#2a2030'][k % 6], tC = lienzo(192, 240, (c, w, h) => { const g = c.createRadialGradient(w / 2, h * .42, 10, w / 2, h / 2, h * .7); g.addColorStop(0, fondo); g.addColorStop(1, '#08060a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.translate(w / 2, h * .46); PINTA[k % 6](c, 58); }), tO = lienzo(192, 240, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * .46); const o = OJOS[k % 6]; c.shadowColor = k % 2 ? '#7dff5a' : '#ffb030'; c.shadowBlur = 9; c.fillStyle = k % 2 ? '#c8ff9a' : '#ffe27a'; [[o[0], o[1]], [o[2], o[3]]].forEach(p => { c.beginPath(); c.arc(p[0] * 58, p[1] * 58, 5, 0, TAU); c.fill(); }); });
      const m = new T.MeshStandardMaterial({ map: tC, emissiveMap: tO, emissive: 0xffffff, emissiveIntensity: 0, roughness: .7 }), q = new T.Mesh(new T.PlaneGeometry(.5 * e, .62 * e), m); q.position.set(x + Math.sin(ry) * .06, y + .385 * e, zz + Math.cos(ry) * .06); q.rotation.y = ry; z.g.add(q); pone(z, 'fancy_picture_frame_02', x, y, zz, ry, e); RET.push({ m, x, z: zz }); };
    for (let k = 0; k < 5; k++) { const zz = -16.5 - k * 6; retrato(k, -3.52, 1.55, zz, Math.PI / 2, 2.5); retrato(k + 3, 3.52, 1.55, zz - 3, -Math.PI / 2, 2.5); }
    retrato(1, -7.9, 2.4, 11, Math.PI / 2, 3.4); retrato(4, -7.9, 2.4, -6.5, Math.PI / 2, 3.4); retrato(0, 7.9, 2.6, 10, -Math.PI / 2, 3); retrato(2, 7.9, 2.6, -1, -Math.PI / 2, 3);
    const BUS = []; [[-2.9, -19.5], [2.9, -22.5], [-2.9, -31.5], [2.9, -34.5]].forEach(p => { malla(z, une([[CI(.3, .36, 1.25, 14), 0xb8b2c4, o => o.position.y = .62], [B(.8, .12, .8), 0xc8c2d4, o => o.position.y = 1.3], [B(.86, .14, .86), 0xa8a2b4, o => o.position.y = .07]]), mat({ tex: 'piedra', rough: .5 }), o => o.position.set(p[0], 0, p[1])); BUS.push(pone(z, 'marble_bust_01', p[0], 1.36, p[1], p[0] < 0 ? Math.PI / 2 : -Math.PI / 2, 1.7)); });
    pone(z, 'ClassicConsole_01', -3.1, 0, -25.5, Math.PI / 2, 1); pone(z, 'brass_candleholders', -3.1, .95, -25.5, Math.PI / 2, 1); [-.3, .25].forEach(d => halo(z, -3.1, 1.85, -25.5 + d, .7, [1, .75, .35], true)); pone(z, 'ClassicConsole_01', 3.1, 0, -40, -Math.PI / 2, 1); pone(z, 'antique_ceramic_vase_01', 3.1, .95, -40, 0, 1.3);
    const ARM = [actor(z, 'Knight', -2.75, .12, -41.5, Math.PI / 2, .98, 'Idle', { tinte: 0x8a90a8 }), actor(z, 'Knight', 2.75, .12, -42.6, -Math.PI / 2, .98, 'Idle', { tinte: 0x8a90a8 })]; [-2.75, 2.75].forEach((x, k) => malla(z, CI(.6, .68, .12, 18), mat({ tex: 'piedra' }), o => o.position.set(x, .06, k ? -42.6 : -41.5)));
    alPasar('galeria+3', () => { ARM.forEach((a, k) => setTimeout(() => a.toca('Block', { una: true, luego: 'Idle', otra: true }), k * 350)); if (X.SN) X.SN.fx('hueso-cruje', 0, .4); X.mira(-1.2, .2, 2.5); });
    /* el fantasma que sale de la pared */
    const sus = actor(z, 'Skeleton_Rogue', -3.4, .3, -29, Math.PI / 2, 1.05, 'Taunt', { fantasma: 0xa8ffd0, opac: .3 }); sus.g.visible = false; let tSus = -1;
    alPasar('sale+11', () => { tSus = 0; sus.toca('Taunt', { otra: true }); if (X.SN) { X.SN.fx('sorpresa', -.7, .5); X.SN.risa(-.6); } X.mira(1.3, .1, 2); });
    const SAL = new T.Group(), SAL0 = z.g.children.length;   /* todo lo del salón cuelga de aquí y no se dibuja mientras estás en el vestíbulo o al inicio de la galería */
    /* ================================================================ EL BAILE DE LAS DOCE: una danza macabra (y cómica) de esqueletos alrededor del gran reloj de la medianoche */
    /* ---------- esqueletos por código: seis piezas fundidas (torso, cráneo, mandíbula, hueso largo, antebrazo con mano, tibia con pie) que se dibujan por instancias;
       cada esqueleto es una pose (ángulos) que se convierte en matrices cada cuadro → toda la compañía cuesta ocho llamadas de dibujo ---------- */
    const v3t = V3(0, 0, 0), pre = (g, f) => { const o = new T.Object3D(); f(o); o.updateMatrix(); g.applyMatrix4(o.matrix); return g; };
    const OS = (() => { const MAR = 0xf6eeda, MAR2 = 0xd9cdb2, NEG = 0x120a10, DIE = 0xfffdf2, L = [];
      const gLargo = une([[LA([[0, -1], [.03, -1], [.05, -.985], [.057, -.95], [.048, -.91], [.032, -.86], [.026, -.7], [.024, -.5], [.026, -.3], [.032, -.14], [.048, -.09], [.057, -.05], [.05, -.015], [.03, 0], [0, 0]], 8), MAR]]);
      const gAnte = (() => { const pz = [], hu = () => LA([[0, -.25], [.015, -.25], [.024, -.236], [.015, -.2], [.012, -.06], [.02, -.02], [.014, 0], [0, 0]], 6);
        pz.push([hu(), MAR, o => o.position.x = .014], [hu(), MAR2, o => o.position.set(-.014, 0, .006)], [EF(.04, 8, 6), MAR, o => { o.position.set(0, -.295, 0); o.scale.set(.85, 1.1, .4); }]);
        for (let k = 0; k < 4; k++) pz.push([CI(.009, .006, .09, 5), MAR, o => { o.position.set((k - 1.5) * .021, -.375, 0); o.rotation.z = (k - 1.5) * .13; }]);
        pz.push([CI(.01, .007, .07, 5), MAR, o => { o.position.set(.05, -.31, .005); o.rotation.z = .95; }]); return une(pz); })();
      const gTibia = (() => { const pz = [[LA([[0, -.38], [.022, -.38], [.036, -.365], [.03, -.33], [.02, -.26], [.019, -.12], [.03, -.05], [.04, -.02], [.03, 0], [0, 0]], 7), MAR], [CI(.01, .009, .34, 5), MAR2, o => o.position.set(.034, -.19, -.012)],
          [EF(.045, 8, 6), MAR, o => { o.position.set(0, -.4, -.005); o.scale.set(.8, .75, 1); }], [EF(.05, 9, 6), MAR, o => { o.position.set(0, -.415, .095); o.scale.set(.85, .42, 1.5); }]];
        for (let k = 0; k < 3; k++) pz.push([EF(.02, 6, 4), MAR2, o => o.position.set((k - 1) * .03, -.424, .18)]); return une(pz); })();
      const gTorso = (() => { const pz = [[TO(.085, .032, 6, 14), MAR, o => { o.rotation.x = Math.PI / 2; o.scale.set(1.15, .8, 1); }]], col = [];
        [-1, 1].forEach(s => pz.push([EF(.075, 8, 6), MAR2, o => { o.position.set(s * .09, .055, -.02); o.scale.set(.75, 1, .35); o.rotation.y = s * .5; o.rotation.z = -s * .25; }], [EF(.036, 7, 5), MAR, o => o.position.set(s * .085, -.02, 0)]));
        for (let k = 0; k <= 18; k++) col.push([k % 2 ? .017 : .031, .02 + k * .036]); pz.push([LA(col, 6), MAR, o => o.position.z = -.03]);
        for (let k = 0; k < 5; k++) { const y = .6 - k * .078, w = [.8, 1, 1.08, 1.02, .9][k]; [-1, 1].forEach(s => { const pts = [[0, y, -.035], [s * .1 * w, y + .012, -.075], [s * .165 * w, y - .02, .02], [s * .11 * w, y - .05, .115]]; if (k < 4) pts.push([s * .012, y - .045, .135]); pz.push([tubo(pts, .0135, 5, 9), k % 2 ? MAR : MAR2]); }); }
        pz.push([B(.036, .27, .02), MAR2, o => o.position.set(0, .44, .135)], [CI(.022, .027, .08, 6), MAR, o => o.position.y = .675]);
        [-1, 1].forEach(s => pz.push([tubo([[0, .635, .11], [s * .1, .652, .08], [s * .2, .62, 0]], .013, 5, 6), MAR], [EF(.043, 8, 6), MAR, o => o.position.set(s * .2, .62, 0)], [EF(.07, 8, 6), MAR2, o => { o.position.set(s * .11, .5, -.088); o.scale.set(.8, 1.1, .18); o.rotation.y = -s * .35; }]));
        return une(pz); })();
      /* cráneo: una esfera deformada (nuca larga, cara estrecha, cuencas y nariz hundidas) + cuencas oscuras, pómulos, maxilar y dientes. Origen en lo alto del cuello; mira a +z */
      const gCraneoPz = () => { const g = new T.SphereGeometry(1, 20, 14); g.rotateY(-Math.PI / 2); const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), zz = p.getZ(i); if (zz < 0) zz *= 1.12; const f = ss(-.05, -.85, y); x *= 1 - .42 * f; if (zz > 0) zz *= 1 - .1 * f; if (y < -.62) y = -.62 - (y + .62) * .15;
          [-1, 1].forEach(s => { const d = Math.hypot(x - s * .4, y - .02, zz - .86), k = 1 - ss(.1, .36, d); zz -= k * .3; }); { const d = Math.hypot(x, y + .38, zz - .9), k = 1 - ss(.04, .17, d); zz -= k * .16; }
          p.setXYZ(i, x * .15, y * .15 + .17, zz * .15); } g.computeVertexNormals();
        const pz = [[g, MAR], [EF(.07, 8, 6), MAR, o => { o.position.set(0, .078, .062); o.scale.set(1, .42, .9); }], [CO(.024, .046, 3), NEG, o => { o.position.set(0, .118, .132); o.scale.set(1, 1, .45); o.rotation.y = Math.PI; }]];
        [-1, 1].forEach(s => pz.push([EF(.047, 10, 8), NEG, o => { o.position.set(s * .06, .173, .106); o.scale.set(1, 1.12, .5); }], [EF(.03, 6, 5), MAR2, o => { o.position.set(s * .098, .122, .07); o.scale.set(1, .6, .85); }]));
        for (let k = 0; k < 6; k++) { const x = (k - 2.5) * .019; pz.push([B(.0165, .027, .012), DIE, o => o.position.set(x, .058, .121 - x * x * 6)]); } return pz; };
      const gMandPz = () => { const pz = [[tubo([[-.092, 0, -.01], [-.09, -.05, 0], [-.072, -.075, .055], [-.038, -.082, .112], [0, -.085, .128], [.038, -.082, .112], [.072, -.075, .055], [.09, -.05, 0], [.092, 0, -.01]], .017, 6, 16), MAR], [EF(.03, 6, 5), MAR, o => { o.position.set(0, -.09, .118); o.scale.set(1.25, .6, .7); }]];
        for (let k = 0; k < 6; k++) { const x = (k - 2.5) * .018; pz.push([B(.0155, .026, .012), DIE, o => o.position.set(x, -.06, .122 - x * x * 6)]); } return pz; };
      const gCraneo = une(gCraneoPz()), gMand = une(gMandPz());
      /* calavera entera con la boca abierta (para tambores, péndulo y adornos fundidos en otras piezas) */
      const nada = () => {}, calavera = (ab, f, sinMand) => gCraneoPz().map(q => [pre(q[0], q[2] || nada), q[1]]).concat(sinMand ? [] : gMandPz().map(q => [pre(pre(q[0], q[2] || nada), o => { o.position.set(0, .085, 0); o.rotation.x = ab; }), q[1]])).map(q => [f ? pre(q[0], f) : q[0], q[1]]);
      const gGorro = une([[CI(.105, .095, .2, 14), 0x1c1622, o => o.position.y = .11], [CI(.17, .17, .018, 18), 0x1c1622, o => o.position.y = .01], [CI(.107, .104, .05, 14), 0xffffff, o => o.position.y = .045]]);
      const gGola = (() => { const n = 22, pos = [], idx = [], g = new T.BufferGeometry(); for (let k = 0; k < n; k++) { const a = k / n * TAU; pos.push(Math.cos(a) * .05, .01, Math.sin(a) * .05, Math.cos(a) * .215, k % 2 ? .04 : -.035, Math.sin(a) * .215); } for (let k = 0; k < n; k++) { const a = k * 2, b = ((k + 1) % n) * 2; idx.push(a, a + 1, b, b, a + 1, b + 1); }
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx); const g2 = g.toNonIndexed(); g2.computeVertexNormals(); g2.setAttribute('color', new T.BufferAttribute(new Float32Array(g2.attributes.position.count * 3).fill(1), 3)); g.dispose(); return g2; })();
      const mH = mat({ rough: .58, emis: 0x1a2420, emisInt: 1 }), mTela = mat({ rough: .85, lado: 2, emis: 0x120a14 });
      const NS = 40, pool = (g, n, m) => { const I = new T.InstancedMesh(g, m || mH, n); I.count = 0; I.frustumCulled = false; I.instanceMatrix.setUsage(T.DynamicDrawUsage); z.g.add(I); return I; };
      const I = { to: pool(gTorso, NS), cr: pool(gCraneo, NS + 6), ma: pool(gMand, NS + 6), la: pool(gLargo, NS * 4 + 24), an: pool(gAnte, NS * 2), ti: pool(gTibia, NS * 2), go: pool(gGorro, 16, mTela), gg: pool(gGola, NS, mTela) };
      const cT = new T.Color(), toma = (k, c) => { const i = I[k].count++; I[k].setColorAt(i, cT.set(c === undefined ? 0xffffff : c).convertSRGBToLinear()); return i; };
      const eu = new T.Euler(), q = new T.Quaternion(), v = V3(0, 0, 0), s3 = V3(1, 1, 1), TM = new T.Matrix4(), ID = new T.Matrix4(), M = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new T.Matrix4());
      /* loc(salida, padre, posición, giro (x, y, z), escala, orden) → padre × T × R × S */
      const loc = (out, par, x, y, zz, rx, ry, rz, sx, sy, sz, ord) => { eu.set(rx, ry, rz, ord || 'YXZ'); q.setFromEuler(eu); TM.compose(v.set(x, y, zz), q, s3.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz)); return out.multiplyMatrices(par, TM); };
      /* nuevo({ x, y, z, ry, e, tinte, gorro: color, gola: color, piernas: false }) → pose S. Brazos b = [adelante, abrir, codo, giro]; piernas p = [adelante, abrir, rodilla]; cab = [x, y, z]; ma = boca */
      const nuevo = o => { const S = Object.assign({ x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, e: 1, alt: .86, ec: 1.18, cab: [0, 0, 0], ma: .05, bL: [0, .15, .15, 0], bR: [0, .15, .15, 0], pL: [0, .04, 0], pR: [0, .04, 0], gy: 0, gx: -.1, gz: .08, ojo: [.4, 1, .5] }, o), t = S.tinte;
        S.i = { to: toma('to', t), cr: toma('cr', t), ma: toma('ma', t), bl: [toma('la', t), toma('an', t)], br: [toma('la', t), toma('an', t)] }; if (S.piernas !== false) { S.i.pl = [toma('la', t), toma('ti', t)]; S.i.pr = [toma('la', t), toma('ti', t)]; }
        if (S.gorro !== undefined) S.i.go = toma('go', S.gorro); if (S.gola !== undefined) S.i.gg = toma('gg', S.gola); S.mano = [new T.Matrix4(), new T.Matrix4()]; S.mc = new T.Matrix4(); L.push(S); return S; };
      const brazo = (R0, b, s, ix, sal) => { const Um = loc(M[3], R0, s * .2, .62, 0, -b[0], b[3] || 0, s * b[1], 1, 1, 1, 'ZXY'); I.la.setMatrixAt(ix[0], loc(M[4], Um, 0, 0, 0, 0, 0, 0, 1.05, .27, 1.05)); I.an.setMatrixAt(ix[1], loc(sal, Um, 0, -.27, 0, -b[2], 0, 0, 1)); };
      const pierna = (R0, p, s, ix) => { const Um = loc(M[3], R0, s * .085, -.02, 0, -p[0], 0, s * p[1], 1, 1, 1, 'ZXY'); I.la.setMatrixAt(ix[0], loc(M[4], Um, 0, 0, 0, 0, 0, 0, 1.3, .4, 1.3)); I.ti.setMatrixAt(ix[1], loc(M[4], Um, 0, -.4, 0, p[2], 0, 0, 1)); };
      const emite = S => { const e = S.e, R0 = loc(M[0], ID, S.x, S.y + S.alt * e, S.z, S.rx, S.ry, S.rz, e); I.to.setMatrixAt(S.i.to, R0);
        const C = loc(S.mc, R0, 0, .7, 0, S.cab[0], S.cab[1], S.cab[2], S.ec); I.cr.setMatrixAt(S.i.cr, C); I.ma.setMatrixAt(S.i.ma, loc(M[2], C, 0, .085, 0, S.ma, 0, 0, 1));
        if (S.i.go !== undefined) I.go.setMatrixAt(S.i.go, loc(M[2], C, 0, .3 + S.gy, -.012, S.gx, 0, S.gz, 1)); if (S.i.gg !== undefined) I.gg.setMatrixAt(S.i.gg, loc(M[2], R0, 0, .69, 0, 0, 0, 0, 1.15));
        brazo(R0, S.bL, 1, S.i.bl, S.mano[0]); brazo(R0, S.bR, -1, S.i.br, S.mano[1]); if (S.i.pl) { pierna(R0, S.pL, 1, S.i.pl); pierna(R0, S.pR, -1, S.i.pr); } };
      /* los ojos: dos brasas en el fondo de las cuencas */
      const ojos = (S, tam) => { const c = S.ojo; [-1, 1].forEach(s => { v.set(s * .06, .172, .137).applyMatrix4(S.mc); luzViva(v.x, v.y, v.z, tam || .16, c[0], c[1], c[2]); }); };
      const cierra = () => { Object.keys(I).forEach(k => { I[k].instanceMatrix.needsUpdate = true; if (I[k].instanceColor) I[k].instanceColor.needsUpdate = true; }); };
      return { L, I, nuevo, emite, ojos, cierra, loc, toma, calavera, gLargo, gCraneo, MAR, MAR2, M }; })();

    /* ---------- el gran reloj de la medianoche: torre torcida de cuatro esferas, péndulo-calavera y cuco ---------- */
    const C0 = V3(13, 0, -70), FI = -2.278, RR = 5.25;   /* centro de la ronda, giro de la torre (una cara mira al caldero en la curva y otra a la entrada) y radio de la ronda */
    const torre = new T.Group(); torre.position.copy(C0); torre.rotation.y = FI; z.g.add(torre);
    { const pz = [], MAD = 0x6a3a2a, MOR = 0x5a2a52, ORO = 0xd9b25a;
      pz.push([LA([[0, 0], [1.8, 0], [1.8, .42], [1.6, .58], [1.36, .95], [1.5, 1.06], [1.5, 1.2], [0, 1.2]], 8), 0x4a2a3a, o => o.rotation.y = TAU / 16, { uv: 1.4 }]);
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => pz.push([LA([[.2, 1.2], [.22, 1.4], [.13, 1.6], [.17, 2.3], [.12, 2.9], [.18, 3.5], [.12, 4.1], [.16, 4.8], [.13, 5.2], [.24, 5.5], [.24, 5.62]], 10), MAD, o => o.position.set(sx * .98, 0, sz * .98), { uv: 1 }])));
      for (let k = 0; k < 4; k++) pz.push([pre(TO(.98, .1, 6, 14, Math.PI), o => { o.position.set(0, 4.62, 1); o.scale.set(1, .8, 1); }), ORO, o => o.rotation.y = k * Math.PI / 2]);
      /* la cabeza del reloj: un cubo hinchado */ { const g = new T.BoxGeometry(2.9, 2.9, 2.9, 6, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v3t.set(p.getX(i), p.getY(i), p.getZ(i)); const l = v3t.length(); v3t.multiplyScalar(mz(1, 1.78 / l, .38)); p.setXYZ(i, v3t.x, v3t.y, v3t.z); } g.computeVertexNormals(); pz.push([g, MOR, o => o.position.y = 7.05, { uv: 1.6 }]); }
      for (let k = 0; k < 4; k++) pz.push([pre(TO(1.12, .1, 8, 36), o => o.position.set(0, 7.05, 1.6)), ORO, o => o.rotation.y = k * Math.PI / 2], [pre(EF(.11, 10, 8), o => o.position.set(0, 7.05, 1.7)), ORO, o => o.rotation.y = k * Math.PI / 2]);
      pz.push([LA([[1.3, 5.5], [1.62, 5.62], [1.62, 5.78], [1.3, 5.86]], 8), ORO, o => o.rotation.y = TAU / 16]);
      /* chapitel torcido de bruja */ { const g = LA([[1.5, 8.38], [2.3, 8.46], [2.36, 8.62], [1.55, 8.9], [.95, 9.45], [.5, 10.02], [.2, 10.5], [.05, 10.78], [0, 10.8]], 8), p = g.attributes.position; g.rotateY(TAU / 16); for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = cl((y - 8.9) / 1.9, 0, 1); p.setX(i, p.getX(i) + f * f * .55); p.setZ(i, p.getZ(i) + f * f * .2); } g.computeVertexNormals(); pz.push([g, 0x2e2a4c, null, { uv: 1.1 }]); }
      pz.push([EF(.16, 10, 8), ORO, o => o.position.set(.56, 10.86, .2)]);
      torre.add(new T.Mesh(une(pz), mat({ tex: 'tablas', rough: .5, emis: 0x140c14 }))); }
    /* las cuatro esferas: números romanos bailones y un XIII donde iría el XII */
    const txEsfera = lienzo(256, 256, (x, w) => { x.translate(w / 2, w / 2); const g = x.createRadialGradient(0, -20, 10, 0, 0, 128); g.addColorStop(0, '#fff8dc'); g.addColorStop(.75, '#f0dca0'); g.addColorStop(1, '#b88a40'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 127, 0, TAU); x.fill(); x.strokeStyle = '#3a1c10'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 120, 0, TAU); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 74, 0, TAU); x.stroke();
      const RO = ['XIII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; x.fillStyle = '#3a1c10'; x.textAlign = 'center'; x.textBaseline = 'middle'; RO.forEach((r, k) => { x.save(); x.rotate(k * TAU / 12); x.translate(0, -97); x.rotate(Math.sin(k * 2.3) * .22); x.font = '900 ' + (k ? 25 : 30) + 'px Georgia, serif'; if (!k) x.fillStyle = '#b01c1c'; x.fillText(r, 0, 0); x.restore(); x.fillStyle = '#3a1c10'; });
      for (let k = 0; k < 60; k++) { x.save(); x.rotate(k * TAU / 60); x.fillRect(-1, -74, 2, k % 5 ? 5 : 11); x.restore(); } });
    { const pz = []; for (let k = 0; k < 4; k++) pz.push([pre(new T.CircleGeometry(1.1, 40), o => o.position.set(0, 7.05, 1.585)), 0xffffff, o => o.rotation.y = k * Math.PI / 2]); torre.add(new T.Mesh(une(pz), mat({ map: txEsfera, emisMap: txEsfera, emis: 0xffffff, emisInt: .8, vcol: false, rough: .6 }))); }
    const AGU = (() => { const ag = (l, w) => forma([[-w, -.14], [w, -.14], [w * .7, l * .62], [w * 2.1, l * .66], [0, l], [-w * 2.1, l * .66], [-w * .7, l * .62]], .03); const gm = une([[ag(.98, .05), 0x1c1016]]), I = new T.InstancedMesh(gm, mat({ rough: .5, emis: 0x100808 }), 8); I.frustumCulled = false; torre.add(I); return I; })();
    /* péndulo: una calavera sonriente al final de la varilla */
    const pend = new T.Group(); pend.position.set(0, 5.35, 0); torre.add(pend);
    pend.add(new T.Mesh(une([[CI(.045, .045, 2.95, 8), 0xd9b25a, o => o.position.y = -1.475], [EF(.14, 10, 8), 0xd9b25a, null]].concat(OS.calavera(.5, o => { o.scale.setScalar(3.1); o.position.set(0, -3.94, -.1); }))), mat({ rough: .45, emis: 0x2a2416 })));
    /* cuco: una calavera con muelle que sale de la esquina del chapitel a dar la hora */
    const CUCO = { i: [OS.toma('cr', 0xfff2c8), OS.toma('ma', 0xfff2c8)], k: 0, t: 5, n: 0, mc: new T.Matrix4() }, muelle = new T.Mesh(une([[tubo(Array.from({ length: 41 }, (_, k) => [Math.cos(k * .9) * .16, Math.sin(k * .9) * .16, k / 40]), .03, 5, 80), 0xb8b2c4]]), mat({ rough: .3, metal: .8 })); muelle.position.set(.75, 8.8, .75); muelle.rotation.y = Math.PI / 4; torre.add(muelle);
    /* la esfera del suelo: la ronda baila sobre un reloj gigante */
    { const tx = lienzo(1024, 1024, (x, w) => { x.translate(w / 2, w / 2); const g = x.createRadialGradient(0, 0, 60, 0, 0, 512); g.addColorStop(0, '#5a2a52'); g.addColorStop(.45, '#3a1c3a'); g.addColorStop(.8, '#2a1630'); g.addColorStop(1, '#160c1c'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 511, 0, TAU); x.fill();
        for (let k = 0; k < 24; k++) { x.save(); x.rotate(k * TAU / 24); x.fillStyle = k % 2 ? 'rgba(255,170,60,.16)' : 'rgba(150,90,220,.14)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-67, -505); x.lineTo(67, -505); x.fill(); x.restore(); }
        x.strokeStyle = '#d9b25a'; [505, 470, 352, 236].forEach((r, k) => { x.lineWidth = k ? 5 : 9; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }); x.fillStyle = '#e8c878'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 74px Georgia, serif';
        ['XIII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((r, k) => { x.save(); x.rotate(k * TAU / 12); x.translate(0, -410); x.fillText(r, 0, 0); x.restore(); }); for (let k = 0; k < 60; k++) { x.save(); x.rotate(k * TAU / 60); x.fillRect(-3, -352, 6, k % 5 ? 16 : 34); x.restore(); } });
      const m = new T.Mesh(new T.CircleGeometry(8.1, 64), mat({ map: tx, emisMap: tx, emis: 0xffffff, emisInt: .42, vcol: false, rough: .35 })); m.rotation.x = -Math.PI / 2; m.position.set(C0.x, .012, C0.z); z.g.add(m); }

    /* ---------- el tiovivo de los músicos: una plataforma que gira alrededor del reloj con cinco esqueletos y sus instrumentos imposibles ---------- */
    const tio = new T.Group(); tio.position.copy(C0); z.g.add(tio); const RM = 2.75, EM = 1.32, HM = .4, MUS = [];
    { const pz = [], ROJ = 0x8a1a2e, ORO = 0xd9b25a, HUE = OS.MAR; pz.push([LA([[1.85, 0], [3.62, 0], [3.7, .1], [3.7, .3], [3.56, HM], [1.85, HM]], 40), ROJ, null, { uv: 1.2 }], [TO(3.66, .07, 6, 48), ORO, o => { o.rotation.x = Math.PI / 2; o.position.y = .32; }]);
      for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; pz.push([EF(.11, 8, 6), k % 2 ? ORO : 0xff9a2a, o => o.position.set(Math.cos(a) * 3.72, .16, Math.sin(a) * 3.72)]); }
      for (let k = 0; k < 5; k++) { const b = k / 5 * TAU, pm = o => { o.position.set(Math.cos(b) * RM, HM, Math.sin(b) * RM); o.rotation.y = Math.atan2(Math.cos(b), Math.sin(b)); o.scale.setScalar(EM); }, P = (g, c, f) => pz.push([pre(g, f), c, pm]);
        if (k === 0) { /* zanfona */ P(LA([[0, -.3], [.09, -.29], [.14, -.16], [.115, 0], [.15, .15], [.125, .27], [0, .31]], 12), 0x9a5226, o => { o.position.set(0, 1.02, .27); o.rotation.z = Math.PI / 2; o.scale.set(1, 1, .7); }); P(B(.34, .07, .08), 0x3a2016, o => o.position.set(.02, 1.13, .29)); P(CI(.1, .1, .035, 14), 0x2a1810, o => { o.position.set(-.17, 1.05, .27); o.rotation.z = Math.PI / 2; });
          for (let j = 0; j < 6; j++) P(B(.022, .05, .03), HUE, o => o.position.set(-.1 + j * .045, 1.1, .345)); P(CI(.012, .012, .13, 6), ORO, o => { o.position.set(-.36, 1.02, .27); o.rotation.z = Math.PI / 2; }); }
        if (k === 1) { /* violín de costillas */ const vf = o => { o.position.set(.2, 1.42, .2); o.rotation.set(-1.25, .5, 0, 'YXZ'); }; for (let j = 0; j < 5; j++) P(pre(TO(.075 + .028 * Math.sin(j * .8 + .3), .013, 5, 14), o => { o.rotation.x = Math.PI / 2; o.position.y = -j * .055; o.scale.set(1, .55, 1); }), HUE, vf); P(pre(B(.03, .5, .025), o => o.position.set(0, .05, .03)), 0x3a2016, vf); P(pre(TO(.035, .014, 5, 10), o => o.position.set(0, .31, .03)), 0x3a2016, vf); P(pre(B(.016, .3, .012), o => o.position.set(0, -.1, -.045)), HUE, vf); }
        if (k === 2) { /* timbales de calaveras */ [-1, 1].forEach(s => { const e = s > 0 ? 2.7 : 2.3; OS.calavera(0, o => { o.position.set(s * .44, 1.02 + .077 * e, .5); o.rotation.set(Math.PI, s * .3, 0); o.scale.setScalar(e); }, true).forEach(q => pz.push([q[0], q[1], pm])); P(CI(.125 * e, .125 * e, .03, 18), 0xe8d0a0, o => o.position.set(s * .44, 1.04, .5)); for (let j = 0; j < 3; j++) { const a = j * TAU / 3 + .5; P(OS.gLargo.clone(), HUE, o => { o.position.set(s * .44 + Math.cos(a) * .1, .62, .5 + Math.sin(a) * .1); o.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); o.scale.set(1, .64, 1); }); } }); }
        if (k === 3) { /* trompa de fémur */ P(OS.gLargo.clone(), HUE, o => { o.position.set(0, 1.6, .2); o.rotation.x = -1.95; o.scale.set(1.5, .72, 1.5); }); P(LA([[.035, 0], [.05, .1], [.1, .19], [.2, .25], [.22, .25], [.11, .17], [.05, .08]], 14), ORO, o => { o.position.set(0, 1.83, .8); o.rotation.x = 1.19; }); }
        if (k === 4) { /* contrabajo-ataúd */ const cf = o => { o.position.set(-.08, .06, .5); o.rotation.x = -.13; }; P(pre(forma([[-.2, 0], [.2, 0], [.36, 1.15], [.2, 1.6], [-.2, 1.6], [-.36, 1.15]], .2, .03), o => o.position.z = -.1), 0x5a2e1c, cf); P(pre(B(.07, .9, .06), o => o.position.set(0, 2.02, .1)), 0x2a1810, cf); P(pre(TO(.07, .03, 6, 12), o => o.position.set(0, 2.5, .1)), 0x2a1810, cf); [-1, 0, 1].forEach(j => P(pre(CI(.006, .006, 1.9, 4), o => o.position.set(j * .025, 1.45, .15)), HUE, cf)); P(pre(B(.2, .03, .05), o => o.position.set(0, .7, .15)), HUE, cf);
          P(pre(forma([[-.05, -.16], [.05, -.16], [.05, -.05], [.16, -.05], [.16, .05], [.05, .05], [.05, .16], [-.05, .16], [-.05, .05], [-.16, .05], [-.16, -.05], [-.05, -.05]], .02), o => { o.position.set(0, 1.18, .13); o.rotation.z = Math.PI / 4; }), ORO, cf); }
        MUS.push({ b, S: OS.nuevo({ e: EM, gola: [0xff8a1c, 0x9a4ae0, 0x4ad06a, 0xff5a8a, 0x4ab0ff][k], gorro: k === 0 || k === 3 ? [0xff8a1c, 0, 0, 0x9a4ae0][k] : undefined, tinte: k % 2 ? 0xfff6e0 : 0xf0e6ff, ojo: k % 2 ? [.4, 1, .5] : [1, .6, .2] }) }); }
      tio.add(new T.Mesh(une(pz), mat({ rough: .6, emis: 0x140c0e }))); }
    /* palillos, arco y batuta: huesos largos de más que van en las manos */
    const UT = { pal: [OS.toma('la'), OS.toma('la')], arco: OS.toma('la'), bat: OS.toma('la', 0xfff8e8) };

    /* ---------- la ronda: doce esqueletos de la mano, uno por hora, de cara y de espaldas alternos ---------- */
    const RON = []; for (let k = 0; k < 12; k++) RON.push(OS.nuevo({ e: 1.5, gola: [0xff8a1c, 0x9a4ae0, 0x4ad06a, 0xffd23a][k % 4], gorro: k % 3 === 0 ? [0x9a4ae0, 0xff8a1c, 0x4ad06a, 0xff5a8a][k / 3] : undefined, tinte: [0xffffff, 0xf2ffe8, 0xfff0e0, 0xf0ecff][k % 4], ojo: [[1, .55, .15], [.4, 1, .5], [.75, .5, 1]][k % 3] }));
    let fRon = 0;
    /* ---------- el director: de espaldas en su podio, con frac de huesos; se vuelve del revés para saludarte al pasar ---------- */
    const DX = 4.5, DZ = -55.6, DIR = OS.nuevo({ x: DX, y: 1.12, z: DZ, e: 1.42, ry: Math.atan2(C0.x - DX, C0.z - DZ), gorro: 0xb01c2c, gola: 0xb01c2c, ojo: [1, .5, .15] }); let tDir = -1;
    malla(z, une([[LA([[0, 0], [.75, 0], [.78, .1], [.5, .2], [.32, .42], [.4, .62], [.3, .82], [.62, 1], [.66, 1.12], [0, 1.12]], 18), 0x4a2a3a, null, { uv: .9 }], [CI(.6, .6, .03, 18), 0x8a1a2e, o => o.position.y = 1.125]]), mat({ tex: 'tablas', rough: .5 }), o => o.position.set(DX, 0, DZ));
    alPasar('baile-9', () => { tDir = 0; if (X.SN) { X.SN.fx('hueso-cruje', .5, .35); X.SN.risa(.5); } X.mira(-1, .1, 2.2); });

    /* ---------- candelabros de pie que se encienden en ola al paso del caldero ---------- */
    const CAN = []; { const gC = (() => { const pz = [[LA([[0, 0], [.25, 0], [.27, .05], [.1, .11], [.05, .3], [.085, .52], [.04, .72], [.035, 1.5], [.075, 1.6], [.03, 1.72], [.03, 1.86]], 10), 0x2c2632]]; [-1, 0, 1].forEach(s => { if (s) pz.push([tubo([[0, 1.5, 0], [s * .16, 1.46, 0], [s * .3, 1.56, 0], [s * .3, 1.7, 0]], .018, 5, 10), 0x2c2632]); pz.push([CI(.06, .03, .04, 8), 0xc9a050, o => o.position.set(s * .3, s ? 1.72 : 1.88, 0)], [CI(.028, .03, .2, 7), 0xf2e8d0, o => o.position.set(s * .3, s ? 1.84 : 2, 0)]); }); return une(pz); })(), ls = [];
      const s0 = R.sK('baile-15.5'), s1 = R.sK('jardin-21'); for (let s = s0, k = 0; s < s1; s += 5.2, k++) [-1, 1].forEach(lado => { const p = R.en(s, lado * 2.55, 0); if (Math.hypot(p.x - C0.x, p.z - C0.z) < 8.3 || Math.hypot(p.x - DX, p.z - DZ) < 1.6) return; const ry = R.rumbo(s) + Math.PI / 2; ls.push([p.x, 0, p.z, ry, 1.05]); CAN.push({ x: p.x, z: p.z, c: Math.cos(ry) * .315, s: -Math.sin(ry) * .315, k: 0, f: k }); });
      inst(z, gC, mat({ rough: .5, metal: .35, emis: 0x100c10 }), ls); }
    /* ---------- el estrado del fondo (lo primero que ves al entrar): telón de terciopelo, rosetón de vidrio que gira y un público de huesos que aplaude ---------- */
    const FX = 7.5, FZ = -95.7;
    const cortina = (w, h, folds, pin, amp) => { const g = new T.PlaneGeometry(w, h, 56, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + .5, v = p.getY(i) / h + .5, pn = pin * Math.exp(-(((v - .3) / .13) ** 2)), x = p.getX(i) * (1 - pn * .75) + pn * w * .22; p.setX(i, x); p.setZ(i, Math.sin(u * folds * TAU + v * 1.5) * amp * (.3 + .7 * (1 - v * .6)) + pn * .35); } g.computeVertexNormals(); return g; };
    { const pz = [], MAD = 0x4a2a1c, ORO = 0xd9b25a;
      pz.push([B(16, .55, 4.6), MAD, o => o.position.set(FX, .27, FZ + 2.3 + .1), { uv: 1.4 }], [B(16.4, .1, 4.9), 0x6a3a28, o => o.position.set(FX, .58, FZ + 2.3 + .1), { uv: 1.4 }], [B(9, .3, 1.1), MAD, o => o.position.set(FX, .15, FZ + 5.4), { uv: 1.4 }], [B(5, .16, .7), 0x6a3a28, o => o.position.set(FX, .08, FZ + 6.2), { uv: 1.4 }]);
      [-1, 1].forEach(sx => { pz.push([LA([[.0, 0], [.55, 0], [.58, .12], [.4, .22], [.3, .5], [.36, 6.6], [.55, 6.8], [.5, 7.1], [0, 7.1]], 10), 0x5a3422, o => o.position.set(FX + sx * 8.6, .55, FZ + .8), { uv: 1.2 }]);
        for (let k = 0; k < 6; k++) pz.push([EF(.2, 8, 6), ORO, o => { o.position.set(FX + sx * 8.6, 1.4 + k * 1.05, FZ + 1.25); o.scale.set(1, .5, .5); }]); });
      malla(z, une(pz), mat({ tex: 'tablas', rough: .5 })); }
    { const mC = mat({ color: 0x5a0e1c, vcol: false, rough: .9, lado: 2, emis: 0x0c0204 });
      [-1, 1].forEach(sx => { const c = malla(z, cortina(5.2, 10.2, 5.5, 1, .2), mC, o => { o.position.set(FX + sx * 6.7, 5.7, FZ + .6); }); c.scale.x = sx; });
      malla(z, cortina(18, 1.6, 9, 0, .22), mC, o => o.position.set(FX, 10.1, FZ + .65));   /* cenefa */ }
    /* rosetón: aro de piedra y vidrio pintado (flores, horas y una luna) que gira muy despacio, con luz detrás */
    const ROS = (() => { const tx = lienzo(768, 768, (x, w) => { x.translate(w / 2, w / 2); x.fillStyle = '#0c0a22'; x.fillRect(-w, -w, 2 * w, 2 * w); const pal = ['#d03a5a', '#e8a22a', '#3a7ad8', '#7a3ad0', '#2aa86a', '#f0d84a'];
        for (let r = 0; r < 3; r++) { const n = [12, 12, 6][r], r0 = [370, 255, 140][r], r1 = [255, 140, 40][r]; for (let k = 0; k < n; k++) { x.save(); x.rotate(k * TAU / n + r * .13); { const gg = x.createLinearGradient(0, -r0, 0, -r1); gg.addColorStop(0, pal[(k + r * 2) % 6]); gg.addColorStop(1, '#241048'); x.fillStyle = gg; } x.beginPath(); x.moveTo(-r0 * .2 * (r + 1) / 2.4, -r0); x.quadraticCurveTo(0, -r0 * 1.09, r0 * .2 * (r + 1) / 2.4, -r0); x.lineTo(r1 * .16, -r1); x.lineTo(-r1 * .16, -r1); x.fill(); x.strokeStyle = '#05040c'; x.lineWidth = 7; x.stroke(); x.restore(); } }
        x.strokeStyle = '#05040c'; x.lineWidth = 9; [380, 256, 142, 44].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }); const g = x.createRadialGradient(0, 0, 4, 0, 0, 56); g.addColorStop(0, '#fffbe0'); g.addColorStop(1, '#f0c040'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 44, 0, TAU); x.fill(); x.fillStyle = '#0c0a22'; x.beginPath(); x.arc(-16, -8, 30, 0, TAU); x.fill(); x.fillStyle = '#f0d84a'; x.beginPath(); x.arc(0, 0, 44, -.9, .9 + Math.PI * .1); x.arc(-16, -8, 30, 1.4, -1.9, true); x.fill(); });
      const vid = new T.Mesh(new T.CircleGeometry(3.7, 48), mat({ map: tx, emisMap: tx, emis: 0xffffff, emisInt: .85, vcol: false, rough: .6 })); vid.position.set(FX, 6.4, FZ + .08); z.g.add(vid); if (X.tira) X.tira.push(vid.geometry, vid.material);
      malla(z, une([[TO(3.75, .3, 10, 48), 0x8a8494, o => o.position.set(FX, 6.4, FZ + .14), { uv: 1.4 }], [TO(4.6, .12, 8, 48), 0xd9b25a, o => o.position.set(FX, 6.4, FZ + .3)]].concat(Array.from({ length: 12 }, (_, k) => [B(.16, 3.7, .2), 0x6a6474, o => { o.position.set(FX + Math.sin(k * TAU / 24) * 1.85, 6.4 + Math.cos(k * TAU / 24) * 1.85, FZ + .12); o.rotation.z = -k * TAU / 24; }]))), mat({ tex: 'piedra', rough: .8 }));
      halo(z, FX, 6.4, FZ + 1.4, 11, [.45, .3, .8], 0); luz(z, FX, 6.4, FZ + 4, 0xa890ff, 1.1, 24); return vid; })();
    /* el público: diez esqueletos con gorro y pañuelo en el estrado, que aplauden, vitorean y se balancean */
    const PUB = []; for (let k = 0; k < 8; k++) { const fila = k < 4 ? 0 : 1, u = (k % 4 - 1.5) * 3.2 + (fila ? 1.6 : 0); PUB.push({ k, S: OS.nuevo({ x: FX + u * (fila ? 1.05 : 1), y: .64, z: FZ + 3 + fila * 1.2, ry: (u * .04), e: 1.4 - fila * .05, gola: [0xff8a1c, 0x9a4ae0, 0x4ad06a, 0xff5a8a, 0x4ab0ff][k % 5], gorro: k % 3 === 1 ? [0, 0xb01c2c][0] + 0x1c1622 : undefined, tinte: [0xffffff, 0xf2ffe8, 0xfff0e0, 0xf0ecff][k % 4], ojo: [[1, .55, .15], [.4, 1, .5], [.75, .5, 1]][k % 3] }) }); }
    /* ================================================================ LA COCINA DEL FANTASMA: fogones, ollas colgadas y el cocinero (un fantasma translúcido) rodeado de utensilios que flotan ================================================================ */
    const CKX = -8.8, CKZ = -55, CKY = .5;   /* dónde flota el cocinero */
    { const AZ = lienzo(512, 512, (x, w) => { x.fillStyle = '#e9e1cd'; x.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; i < 4 && j < 4; j++) { const X0 = i * 128, Y0 = j * 128, g = x.createLinearGradient(X0, Y0, X0 + 128, Y0 + 128); g.addColorStop(0, '#f6f0e0'); g.addColorStop(1, '#d6cdb6'); x.fillStyle = g; x.fillRect(X0 + 4, Y0 + 4, 120, 120); if ((i + j) % 2 === 0) { x.fillStyle = '#6a3a9a'; x.beginPath(); x.moveTo(X0 + 64, Y0 + 28); x.lineTo(X0 + 100, Y0 + 64); x.lineTo(X0 + 64, Y0 + 100); x.lineTo(X0 + 28, Y0 + 64); x.fill(); x.fillStyle = '#f0b040'; x.beginPath(); x.arc(X0 + 64, Y0 + 64, 11, 0, TAU); x.fill(); } } x.strokeStyle = '#8a8098'; x.lineWidth = 5; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, w); x.moveTo(0, k * 128); x.lineTo(w, k * 128); x.stroke(); } x.fillStyle = 'rgba(80,50,20,.10)'; for (let k = 0; k < 90; k++) x.fillRect(Math.random() * w, Math.random() * w, 2 + Math.random() * 9, 1 + Math.random() * 3); });
      AZ.wrapS = AZ.wrapT = T.RepeatWrapping; AZ.repeat.set(6.8, 3.2);
      const mu = new T.Mesh(new T.PlaneGeometry(13.6, 6.4), mat({ map: AZ, vcol: false, rough: .4 })); mu.rotation.y = Math.PI / 2; mu.position.set(-13.93, 3.3, CKZ); z.g.add(mu); if (X.tira) X.tira.push(mu.geometry, mu.material);
      const DAM = lienzo(256, 256, (x, w) => { x.fillStyle = '#1c1624'; x.fillRect(0, 0, w, w); x.fillStyle = '#d8ccb4'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) x.fillRect(i * 128, j * 128, 128, 128); x.fillStyle = 'rgba(0,0,0,.12)'; for (let k = 0; k < 40; k++) x.fillRect(Math.random() * w, Math.random() * w, 3 + Math.random() * 14, 2); });
      DAM.wrapS = DAM.wrapT = T.RepeatWrapping; DAM.repeat.set(7.8 / 1.1, 13.6 / 1.1);
      const su = new T.Mesh(new T.PlaneGeometry(7.8, 13.6), mat({ map: DAM, vcol: false, rough: .3 })); su.rotation.x = -Math.PI / 2; su.position.set(-10.1, .035, CKZ); z.g.add(su); if (X.tira) X.tira.push(su.geometry, su.material);
      const HI = 0x1e1c24, MAD = 0x6a4228, COB = 0xb87333, MAR = 0xdad2e2, pz = [], cb = [];
      /* fogón de hierro con cuatro fuegos, hornos y mandos, campana de cobre y chimenea hasta el techo */
      pz.push([B(1.5, 1, 2.9), HI, o => o.position.set(-13.15, .5, CKZ), { uv: 1.4 }], [B(1.58, .07, 2.98), 0x2c2a34, o => o.position.set(-13.15, 1.03, CKZ)], [B(.5, .5, 2.9), 0x2c2a34, o => o.position.set(-13.7, 1.3, CKZ)]);
      [-1, 1].forEach(s => { pz.push([B(.05, .62, 1.12), 0x3a3844, o => o.position.set(-12.38, .5, CKZ + s * .72)], [CI(.022, .022, .95, 8), 0xc8ccd8, o => { o.position.set(-12.32, .86, CKZ + s * .72); o.rotation.x = Math.PI / 2; }]); [-1, 1].forEach(r => { pz.push([TO(.2, .03, 6, 14), 0x4a4852, o => { o.position.set(-13.15 + r * .38, 1.08, CKZ + s * .7); o.rotation.x = Math.PI / 2; }], [TO(.1, .025, 6, 12), 0x4a4852, o => { o.position.set(-13.15 + r * .38, 1.08, CKZ + s * .7); o.rotation.x = Math.PI / 2; }]); }); for (let k = 0; k < 3; k++) pz.push([EF(.05, 8, 6), COB, o => o.position.set(-12.36, .92, CKZ + s * (.2 + k * .18) - (k < 0 ? 0 : 0))]); });
      cb.push([CI(.55, 1.75, 1.05, 4), COB, o => { o.position.set(-13.2, 3.95, CKZ); o.rotation.y = Math.PI / 4; o.scale.set(1, 1, 1.5); }], [CI(.42, .42, 6.8, 14), COB, o => o.position.set(-13.3, 7.8, CKZ)], [TO(.44, .07, 6, 16), 0x8a5a28, o => { o.position.set(-13.3, 4.7, CKZ); o.rotation.x = Math.PI / 2; }], [TO(.44, .07, 6, 16), 0x8a5a28, o => { o.position.set(-13.3, 9.6, CKZ); o.rotation.x = Math.PI / 2; }]);
      /* mostradores de madera con tapa de mármol, a los dos lados del fogón */
      [-1, 1].forEach(s => { const zz = CKZ + s * 4.2; pz.push([B(2.4, .92, 1.5), MAD, o => o.position.set(-13.05, .46, zz), { uv: 1 }], [B(2.55, .07, 1.65), MAR, o => o.position.set(-13.05, .955, zz)], [B(.04, .7, 1.1), 0x4a2a1a, o => o.position.set(-11.83, .46, zz)], [EF(.05, 8, 6), COB, o => o.position.set(-11.8, .62, zz + .3)]);
        pz.push([B(.5, .08, 4.4), 0x5a3a24, o => o.position.set(-13.7, 2.15, CKZ + s * 4.3), { uv: 1 }], [B(.5, .08, 4.4), 0x5a3a24, o => o.position.set(-13.7, 3.1, CKZ + s * 4.3), { uv: 1 }]);
        for (let k = 0; k < 8; k++) { const col = [0xd05a3a, 0x7a4ad0, 0x4ab06a, 0xe8b02a, 0x3a8ad0][(k + (s > 0 ? 2 : 0)) % 5], zj = CKZ + s * (2.4 + k * .52), hj = .24 + (k % 3) * .06; cb.push([CI(.11, .11, hj, 10), col, o => o.position.set(-13.6, 2.24 + hj / 2, zj)], [CI(.115, .115, .05, 10), 0x3a2a1a, o => o.position.set(-13.6, 2.24 + hj + .02, zj)]); if (k % 2) cb.push([CI(.09, .1, .22, 10), [0x6a3a2a, 0xc09a5a, 0x8a1a2a][k % 3], o => o.position.set(-13.6, 3.18 + .11, zj)]); } });
      /* pilares del marco de la cocina y dintel */
      [-1, 1].forEach(s => pz.push([CI(.3, .34, 6.1, 14), 0x5a3a2a, o => o.position.set(-6.35, 3.05, CKZ + s * 6.9)], [B(.95, .3, .95), 0x6a4630, o => o.position.set(-6.35, 6.2, CKZ + s * 6.9)], [B(1, .3, 1), 0x6a4630, o => o.position.set(-6.35, .15, CKZ + s * 6.9)]));
      pz.push([B(.7, .5, 14.8), 0x4a2a1c, o => o.position.set(-6.35, 6.55, CKZ), { uv: 1.4 }], [B(.84, .12, 14.9), 0xd9b25a, o => o.position.set(-6.35, 6.28, CKZ)]);
      malla(z, une(pz), mat({ rough: .55, metal: .25 })); malla(z, une(cb), mat({ rough: .35, metal: .75, emis: 0x120a04 })); }
    /* ollas, sartenes y cucharones colgados de la pared (instancias) */
    { const gP = une([[pre(CI(.25, .21, .06, 20), o => o.rotation.x = Math.PI / 2), 0x24222a], [CI(.022, .03, .58, 8), 0x6a4228, o => o.position.y = -.5], [TO(.04, .012, 5, 10), 0xc8ccd8, o => o.position.y = -.82]]), gO = une([[LA([[0, 0], [.2, 0], [.24, .04], [.25, .36], [.27, .38], [.27, .4], [.2, .4], [0, .36]], 14), 0xb87333, o => o.position.y = -.2], [TO(.2, .02, 5, 12), 0xb87333, o => { o.position.set(0, -.25, 0); }]]);
      inst(z, gP, mat({ rough: .4, metal: .6 }), [-60.9, -59.9, -58.9, -51.1, -50.1, -49.1].map((zz, k) => [-13.8, 3.95 + (k % 2) * .15 - 1.55 + 1.55, zz, Math.PI / 2, .85 + (k % 3) * .12]));
      inst(z, gO, mat({ rough: .35, metal: .8 }), [-61, -49].map(zz => [-13.8, 4.7, zz, Math.PI / 2, 1.4])); }
    [[-12.4, 1.1, CKZ - 4.1, 0, 2.2, 'wooden_bowl_01'], [-12.7, 1.1, CKZ - 4.4, 0, 2.4, 'food_pears_asian_01_0'], [-13.1, 1.1, CKZ + 3.7, 1, 2, 'brass_pot_01'], [-12.2, 1.1, CKZ + 4.5, .5, 3, 'carrot_cake'], [-13.4, 1.1, CKZ + 4.2, 0, 2.2, 'jug_01'], [-12.6, 1.1, CKZ - 3.7, 2, 3, 'croissant'], [-12, 0, CKZ - 5.9, 0, 2.2, 'wicker_basket_01'], [-8, 0, CKZ - 5.8, 0, 1.6, 'wine_barrel_01'], [-9.5, 0, CKZ + 6, 0, 1.4, 'wooden_bucket_01']].forEach(p => { try { pone(z, p[5], p[0], p[1], p[2], p[3], p[4]); } catch (e) {} });
    /* el caldero del guiso: borbotea verde sobre el fogón */
    const sopa = (() => { const c = malla(z, LA([[0, 0], [.46, 0], [.62, .22], [.72, .55], [.66, .8], [.72, .84], [.72, .9], [.62, .9], [.6, .84], [0, .84]], 20), mat({ color: 0x1a181e, vcol: false, rough: .35, metal: .6 }), o => o.position.set(-13.15, 1.06, CKZ)); const l = new T.Mesh(new T.CircleGeometry(.6, 24), mat({ color: 0x5aff7a, vcol: false, emis: 0x2aff5a, emisInt: 1.4, rough: .3 })); l.rotation.x = -Math.PI / 2; l.position.set(-13.15, 1.06 + .8, CKZ); z.g.add(l); if (X.tira) X.tira.push(l.geometry, l.material); return l; })();
    halo(z, -13.1, 2.1, CKZ, 3.4, [.25, 1, .4], .5); [-1, 1].forEach(s => [-1, 1].forEach(r => halo(z, -13.15 + r * .38, 1.16, CKZ + s * .7, .9, [1, .5, .15], true))); const lCoc = luz(z, -9.5, 3.6, CKZ, 0xffb468, 1.2, 16, true), lSopa = luz(z, -12.6, 2, CKZ, 0x5aff7a, .9, 7, true);
    { const cr = H.cartel(z, 'COCINA', V3(-6.1, 7.55, CKZ), Math.PI / 2, 4.2, 1.2, { fondo: '#2a1630', borde: '#d9b25a', tinta: '#ffd98a', luz: .9 }); }
    /* los utensilios que flotan alrededor del cocinero */
    const UTN = (() => { const MET = 0xc8ccd8, MAD = 0xb8803c, NEG = 0x2a2830, COB = 0xb87333, cuenco = (r) => LA([[0, 0], [r * .55, .01], [r * .95, r * .55], [r, r * .95], [r * .88, r * .98], [r * .8, r * .55], [r * .45, r * .12], [0, r * .08]], 14);
      const G = [
        une([[CI(.017, .02, 1.1, 8), MET, o => o.position.y = .55], [pre(cuenco(.13), o => { o.rotation.x = Math.PI / 2; o.position.y = 1.14; }), MET], [TO(.03, .01, 5, 10), MET, o => o.position.y = -.02]]),   /* cazo */
        une([[CI(.018, .022, .5, 8), MET, o => o.position.y = .25]].concat(Array.from({ length: 6 }, (_, k) => [TO(.1, .006, 4, 14), MET, o => { o.position.y = .72; o.scale.set(1, 2.6, 1); o.rotation.y = k * Math.PI / 6; }]))),   /* batidor */
        une([[pre(CI(.3, .25, .07, 22), o => { o.rotation.x = Math.PI / 2; o.position.y = .78; }), NEG], [CI(.022, .03, .6, 8), MAD, o => o.position.y = .25], [TO(.04, .012, 5, 10), MET, o => o.position.y = -.04]]),   /* sartén */
        une([[forma([[-.04, 0], [.045, 0], [.05, .5], [.0, .66], [-.04, .5]], .014, .004), MET, o => o.position.set(0, .22, -.007)], [CI(.022, .026, .24, 8), 0x3a2418, o => o.position.y = .1]]),   /* cuchillo */
        une([[CI(.07, .07, .5, 14), MAD, o => o.position.y = .3], [CI(.025, .025, .2, 8), MAD, o => o.position.y = .1], [CI(.025, .025, .2, 8), MAD, o => o.position.y = .5]]),   /* rodillo */
        une([[CI(.015, .02, .7, 8), MAD, o => o.position.y = .35], [pre(cuenco(.1), o => { o.rotation.x = Math.PI / 2; o.scale.set(1, 1, .6); o.position.y = .76; }), MAD]]),   /* cuchara de palo */
        une([[LA([[0, 0], [.3, 0], [.32, .02], [.28, .1], [.15, .16], [0, .18]], 16), COB], [EF(.045, 8, 6), 0x3a2418, o => o.position.y = .2]]),   /* tapadera */
        une([[CI(.015, .02, .5, 8), MET, o => o.position.y = .25]].concat([-1, 0, 1].map(s => [CI(.008, .008, .26, 5), MET, o => o.position.set(s * .045, .62, 0)]), [[B(.12, .02, .02), MET, o => o.position.y = .5]]))];   /* tenedor */
      return G.map((g, k) => { const m = malla(z, g, mat({ rough: .3, metal: .7, emis: 0x1a1a28, emisInt: 1 })); m.scale.setScalar(1.8); return m; }); })();
    /* el cocinero: el modelo del fantasma cocinero, translúcido y flotando; sus huesos ondulan solos */
    const COCI = { g: new T.Group(), hs: [], q0: [], ok: false }; COCI.g.position.set(CKX, CKY, CKZ); COCI.g.rotation.y = Math.PI * .5; z.g.add(COCI.g);
    { const cargar = ruta => { const L = new T.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder);
        L.load(ruta, g => { const m = g.scene; m.traverse(o => { if (o.isBone) { COCI.hs.push(o); COCI.q0.push(o.quaternion.clone()); } if (o.isMesh) { o.renderOrder = 4; const ma = o.material.clone(); ma.transparent = true; ma.opacity = .72; ma.depthWrite = false; ma.side = T.DoubleSide; if (ma.emissive) { ma.emissive.set(0x4a6ac0); ma.emissiveIntensity = .38; } o.material = ma; if (X.tira) X.tira.push(ma, o.geometry); if (ma.map && X.tira) X.tira.push(ma.map); } });
          m.updateMatrixWorld(true); const caja = new T.Box3().setFromObject(m), tam = caja.getSize(new T.Vector3()), k = 3.1 / (tam.y || 1), c = caja.getCenter(new T.Vector3()); m.scale.setScalar(k); m.position.set(-c.x * k, -caja.min.y * k, -c.z * k); COCI.g.add(m); COCI.ok = true; },
        undefined, () => { if (ruta.indexOf('../') === 0) cargar(ruta.slice(3)); else console.warn('HOLIDAY WORLD · falta chef.glb'); }); };
      cargar('../packs/meviland/chef.glb'); }
    let tCoc = 0;
    alPasar('baile-12', () => { if (X.SN) { X.SN.fx('burbuja', -.7, .45); setTimeout(() => X.SN && X.SN.fx('pop', -.6, .3), 700); } X.mira(.9, .1, 2); });
    const FRI_V = [];   /* frisos del vestíbulo y la galería: se sacan del grupo del salón para que se vean desde la estación */
    /* ================================================================ PAREDES VESTIDAS: friso pintado de la danza macabra, pilastras, ventanales con cortinas, espejos y techo de cielo pintado ================================================================ */
    { /* friso: una procesión de esqueletos cogidos de la mano, pintada en oro sobre violeta; recorre las paredes del salón por encima de los ventanales */
      const txFri = lienzo(2048, 192, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1c1034'); g.addColorStop(1, '#321c4e'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b25a'; x.lineWidth = 6; x.strokeRect(-4, 7, w + 8, h - 14); x.lineWidth = 2; x.strokeRect(-4, 16, w + 8, h - 32); x.lineCap = x.lineJoin = 'round';
        const N = 14, mano = [];
        for (let k = 0; k < N; k++) { const cx = (k + .5) * w / N, ph = k * 1.9, sw = Math.sin(ph); x.save(); x.translate(cx, h * .5 + 4); x.scale(.8, .8); x.strokeStyle = x.fillStyle = k % 4 === 3 ? '#9ae0c0' : '#efe2b4'; x.lineWidth = 4.2;
          const pa = (a, l) => [Math.sin(a) * l, Math.cos(a) * l], limb = (x0, y0, a1, l1, a2, l2) => { const p1 = pa(a1, l1), p2 = pa(a2, l2); x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + p1[0], y0 + p1[1]); x.lineTo(x0 + p1[0] + p2[0], y0 + p1[1] + p2[1]); x.stroke(); return [x0 + p1[0] + p2[0], y0 + p1[1] + p2[1]]; };
          /* columna, costillas, pelvis */ x.beginPath(); x.moveTo(0, -56); x.lineTo(sw * 2, -4); x.stroke(); x.lineWidth = 3; for (let r = 0; r < 4; r++) { x.beginPath(); x.ellipse(sw * r * .4, -46 + r * 9, 14 - r, 4.5, 0, 0, TAU); x.stroke(); } x.lineWidth = 4.2; x.beginPath(); x.ellipse(sw * 2, -2, 9, 5, 0, 0, TAU); x.stroke();
          /* cráneo con mandíbula, cuencas y dientes (y gorro en algunos) */ x.beginPath(); x.arc(sw * 3, -72, 15, 0, TAU); x.stroke(); x.fillStyle = '#12091e'; x.beginPath(); x.arc(sw * 3 - 5.5, -74, 3.6, 0, TAU); x.arc(sw * 3 + 5.5, -74, 3.6, 0, TAU); x.fill(); x.fillStyle = x.strokeStyle; x.fillRect(sw * 3 - 8, -60, 16, 5 + (k % 2) * 3);
          if (k % 3 === 0) { x.fillStyle = '#7a3ad0'; x.fillRect(sw * 3 - 13, -90, 26, 5); x.fillRect(sw * 3 - 8, -112, 16, 24); x.fillStyle = x.strokeStyle; }
          const bl = .15 * Math.sin(ph * 1.3), kick = k % 2 ? .6 : .1; /* piernas: una pisa y otra patea */
          limb(sw * 2 - 6, 0, -.15 - kick, 36, .1 + kick * .8, 34); limb(sw * 2 + 6, 0, .15 + (k % 2 ? .1 : kick), 36, -.1, 34);
          /* brazos casi horizontales: las manos se tocan con las del vecino (cadena de manos) */ const mL = limb(-12, -50, -1.45 + bl, 24, -1.5 - bl, 22), mR = limb(12, -50, 1.45 - bl, 24, 1.5 + bl, 22); mano.push([cx + mL[0] * .8, h * .5 + 4 + mL[1] * .8, cx + mR[0] * .8, h * .5 + 4 + mR[1] * .8]); x.restore(); }
        x.strokeStyle = '#efe2b4'; x.lineWidth = 3; mano.forEach((m, k) => { const n = mano[(k + 1) % N]; if (k < N - 1) { x.beginPath(); x.moveTo(m[2], m[3]); x.lineTo(n[0], n[1]); x.stroke(); } }); });
      txFri.wrapS = txFri.wrapT = T.RepeatWrapping;
      const friso = (L, x0, zz, ry, y) => { const t2 = txFri.clone(); t2.needsUpdate = true; t2.repeat.set(L / 20.4, 1); if (X.tira) X.tira.push(t2); const m = new T.Mesh(new T.PlaneGeometry(L, 1.9), new T.MeshStandardMaterial({ map: t2, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: .55, roughness: .8 })); m.position.set(x0, y, zz); m.rotation.y = ry; z.g.add(m); if (X.tira) X.tira.push(m.material, m.geometry); return m; };
      friso(52, -13.96, -70, Math.PI / 2, 9.1); friso(21.8, 28.96, -55, -Math.PI / 2, 9.1); friso(43, 7.5, -95.96, 0, 9.1);   /* oeste, este y fondo */
      friso(30, 28.96, -81.2, -Math.PI / 2, 9.7);
      FRI_V.push(friso(32.6, -7.96, 4.3, Math.PI / 2, 7.2), friso(32.6, 7.96, 4.3, -Math.PI / 2, 7.2), friso(31.5, -3.58, -28.25, Math.PI / 2, 4.15), friso(31.5, 3.58, -28.25, -Math.PI / 2, 4.15)); }
    /* más ventanales con luna: ahora la pared oeste, la este y el fondo tienen huecos a lo largo, y ninguno queda tapiado */
    [-66, -72, -78].forEach(zz => ventana(-13.9, 2.4, zz, Math.PI / 2, 2.6, 6.6)); [-48.5, -54.5, -60.5].forEach(zz => ventana(28.9, 2.4, zz, -Math.PI / 2, 2.6, 6.6)); [26].forEach(xx => ventana(xx, 2.4, -95.9, 0, 2.6, 6.6));
    { const pil = [], cor = [], ORO = 0xd9b25a, PIE = 0xa49cb4;
      const pilastra = (x, zz, ry) => { const f = o => { o.position.x += x; o.position.z += zz; o.rotation.y = ry; }, loc = (dx, y, dz) => o => { o.position.set(dx, y, dz); f2(o); }, f2 = o => { const c = Math.cos(ry), s = Math.sin(ry), px = o.position.x, pz = o.position.z; o.position.x = x + px * c + pz * s; o.position.z = zz - px * s + pz * c; o.rotation.y = ry; };
        pil.push([B(1.15, .5, .6), PIE, loc(0, .25, 0), { uv: 1.4 }], [LA([[.42, 0], [.46, .08], [.36, .22], [.34, 8.6], [.4, 8.7], [.5, 8.9]], 12), PIE, loc(0, .5, .12), { uv: 1.4 }], [B(1.2, .3, .7), 0xb8b0c8, loc(0, 9.55, 0), { uv: 1.4 }], [B(1.3, .16, .8), ORO, loc(0, 9.78, 0)]); };
      for (let k = 0; k < 7; k++) pilastra(-13.62, -63 - k * 5.4, -Math.PI / 2 + Math.PI);   /* oeste (de cara a +x) */
      for (let k = 0; k < 4; k++) pilastra(28.62, -45.5 - k * 5.7, Math.PI);   /* este */
      for (let k = 0; k < 8; k++) { const xx = [-12.2, -7, -1.5, 19.5, 24, 28]; if (k < 6) pilastra(xx[k], -95.62, 0); }
      malla(z, une(pil), mat({ tex: 'piedra', rough: .7 }));
      /* cortinas de terciopelo a los lados de cada ventanal (una sola malla) */
      const cr = (x, zz, ry, sx) => cor.push([cortina(1.5, 7.6, 3.5, .9, .13), [0x5a0e1c, 0x1c3a5a, 0x4a1a5a][(Math.abs(Math.round(zz + x)) % 3)], o => { o.position.set(x, 5.5, zz); o.rotation.y = ry; o.scale.x = sx; }]);
      [-66, -72, -78, -84, -90].forEach(zz => { cr(-13.75, zz - 1.95, Math.PI / 2, 1); cr(-13.75, zz + 1.95, Math.PI / 2, -1); }); [-48.5, -54.5, -60.5].forEach(zz => { cr(28.75, zz - 1.95, -Math.PI / 2, 1); cr(28.75, zz + 1.95, -Math.PI / 2, -1); }); [-10, -4, 22, 26].forEach(xx => { cr(xx - 1.95, -95.75, 0, 1); cr(xx + 1.95, -95.75, 0, -1); });
      malla(z, une(cor), mat({ rough: .92, lado: 2, emis: 0x0a0204 })); }
    pone(z, 'ornate_mirror_01', 28.7, 2.4, -51.5, -Math.PI / 2, 4.2); pone(z, 'ornate_mirror_01', 28.7, 2.4, -57.5, -Math.PI / 2, 4.2); pone(z, 'vintage_grandfather_clock_01', 28.1, 0, -46, -Math.PI / 2, 1.9); pone(z, 'GothicCommode_01', 28.1, 0, -64, -Math.PI / 2, 1.3);
    pone(z, 'gothic_statue', -11.5, 0, -93, Math.PI * .25, 1.7); pone(z, 'gothic_statue', 26.5, 0, -93, -Math.PI * .25, 1.7); pone(z, 'wooden_bookshelf_worn', -13.2, 0, -92.4, Math.PI / 2, 1.6);
    pone(z, 'ClassicConsole_01', -13.1, 0, -67.5, Math.PI / 2, 1.1); pone(z, 'ClassicConsole_01', -13.1, 0, -81, Math.PI / 2, 1.1); pone(z, 'antique_ceramic_vase_01', -13.1, .95, -81, 0, 1.3); pone(z, 'brass_candleholders', -13.1, .95, -67.5, Math.PI / 2, 1);
    [[-13.1, 1.85, -67.9], [-13.1, 1.85, -67.1]].forEach(p => halo(z, p[0], p[1], p[2], .7, [1, .75, .35], true)); arana(-3, 10.8, -84, 3);
    /* techo pintado: un cielo con estrellas y la rueda de las horas alrededor del reloj */
    { const W2 = 1024, H2 = 1240, tx = lienzo(W2, H2, (x, w, h) => { const g = x.createRadialGradient(w * .626, h * .5, 20, w * .626, h * .5, w * .8); g.addColorStop(0, '#2a2a6a'); g.addColorStop(.6, '#121240'); g.addColorStop(1, '#080820'); x.fillStyle = g; x.fillRect(0, 0, w, h); const sc = w / 43.6, cx = w * .626, cy = h * .5;
        for (let k = 0; k < 420; k++) { x.fillStyle = 'rgba(255,240,200,' + (.25 + Math.random() * .7) + ')'; const r = Math.random() * 2.2 + .5; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, r, 0, TAU); x.fill(); }
        x.strokeStyle = '#d9b25a'; [19, 17.4, 12].forEach((r, k) => { x.lineWidth = k ? 3 : 7; x.beginPath(); x.arc(cx, cy, r * sc, 0, TAU); x.stroke(); }); x.fillStyle = '#e8c878'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 34px Georgia, serif';
        ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((r, k) => { x.save(); x.translate(cx, cy); x.rotate(k * TAU / 12); x.translate(0, -15.2 * sc); x.fillText(r, 0, 0); x.restore(); });
        for (let k = 0; k < 24; k++) { x.save(); x.translate(cx, cy); x.rotate(k * TAU / 24); x.fillStyle = k % 2 ? 'rgba(255,170,60,.18)' : 'rgba(150,110,255,.16)'; x.beginPath(); x.moveTo(0, -12 * sc); x.lineTo(-.9 * sc, -17.2 * sc); x.lineTo(.9 * sc, -17.2 * sc); x.fill(); x.restore(); }
        x.strokeStyle = 'rgba(217,178,90,.5)'; x.lineWidth = 2; for (let k = 0; k < 9; k++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (Math.random() - .5) * 150; py += (Math.random() - .5) * 150; x.lineTo(px, py); x.fillRect(px - 3, py - 3, 6, 6); } x.stroke(); } });
      const m = new T.Mesh(new T.PlaneGeometry(43.6, 52.6), new T.MeshBasicMaterial({ map: tx, color: 0xb0b0d0 })); m.rotation.x = Math.PI / 2; m.position.set(7.5, 10.97, -70); z.g.add(m); if (X.tira) X.tira.push(m.material, m.geometry); }
    /* marco de piedra de la entrada al salón (por dentro) y tapices del lienzo de fachada del portal, que antes quedaba pelado */
    malla(z, une([-1, 1].map(sx => [B(.8, 5.5, .8), 0x8a8494, o => o.position.set(sx * 4, 2.75, -43.3), { uv: 1.6 }]).concat([[B(8.8, .7, .8), 0x8a8494, o => o.position.set(0, 5.6, -43.3), { uv: 1.6 }], [B(9.2, .2, 1), 0xd9b25a, o => o.position.set(0, 5.99, -43.3)], [B(1.1, 1.4, .9), 0xc8c2d4, o => o.position.set(0, 6.05, -43.3), { uv: 1.2 }]], [-1, 1].map(sx => [B(1, .35, 1), 0xa8a2b4, o => o.position.set(sx * 4, .17, -43.3)]))), mat({ tex: 'piedra', rough: .7 }));
    { const GL = [(x, w) => { x.beginPath(); x.moveTo(-26, -58); x.lineTo(26, -58); x.lineTo(2, 0); x.lineTo(26, 58); x.lineTo(-26, 58); x.lineTo(-2, 0); x.closePath(); x.fill(); x.fillStyle = '#1a1030'; x.fillRect(-22, -48, 44, 6); x.fillStyle = '#efe2b4'; x.beginPath(); x.moveTo(-14, 52); x.lineTo(14, 52); x.lineTo(0, 24); x.fill(); },
        (x) => { x.beginPath(); x.arc(0, 0, 54, 0, TAU); x.fill(); x.fillStyle = '#1a1030'; x.beginPath(); x.arc(0, 0, 46, 0, TAU); x.fill(); x.strokeStyle = x.fillStyle = '#efe2b4'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -34); x.moveTo(0, 0); x.lineTo(24, 12); x.stroke(); for (let k = 0; k < 12; k++) { x.save(); x.rotate(k * TAU / 12); x.fillRect(-2.5, -44, 5, k % 3 ? 6 : 12); x.restore(); } },
        (x) => { x.beginPath(); x.arc(0, -26, 26, 0, TAU); x.fill(); x.fillRect(-12, -2, 24, 16); x.fillStyle = '#1a1030'; x.beginPath(); x.arc(-10, -30, 7, 0, TAU); x.arc(10, -30, 7, 0, TAU); x.fill(); x.fillRect(-9, -10, 18, 5); x.fillStyle = '#efe2b4'; x.fillRect(-30, -62, 60, 9); x.fillRect(-18, -92, 36, 34); x.fillStyle = '#1a1030'; x.fillRect(-18, -70, 36, 7); x.fillStyle = '#efe2b4'; x.beginPath(); x.moveTo(-40, 62); x.quadraticCurveTo(0, 6, 40, 62); x.fill(); }];
      const tx = i => lienzo(256, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4a1030'); g.addColorStop(1, '#2a0a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9b25a'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 3; x.strokeRect(22, 22, w - 44, h - 44); x.save(); x.translate(w / 2, h * .46); x.scale(1.5, 1.5); x.fillStyle = '#d9b25a'; GL[i % 3](x, w); x.restore(); x.fillStyle = '#d9b25a'; for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(w * (k + .5) / 7 - 14, h - 24); x.lineTo(w * (k + .5) / 7 + 14, h - 24); x.lineTo(w * (k + .5) / 7, h - 60); x.fill(); } });
      [[-72.5, 0], [-77.7, 1], [-86.4, 2], [-91.6, 0]].forEach((p, k) => { const t2 = tx(p[1] + k), g = new T.PlaneGeometry(3, 7.2, 14, 24), pp = g.attributes.position; for (let i = 0; i < pp.count; i++) { const v = pp.getY(i) / 7.2 + .5; pp.setZ(i, Math.sin(pp.getX(i) * 2.2 + v * 2 + k) * .07 * (1 - v)); } g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t2, emissiveMap: t2, emissive: 0xffffff, emissiveIntensity: .35, roughness: .9, side: T.DoubleSide })); m.rotation.y = -Math.PI / 2; m.position.set(28.4, 4.6, p[0]); z.g.add(m); if (X.tira) X.tira.push(m.material, m.geometry);
        malla(z, une([[B(.1, .12, 3.5), 0xd9b25a, o => o.position.set(28.35, 8.3, p[0])], [EF(.12, 8, 6), 0xd9b25a, o => o.position.set(28.35, 8.3, p[0] - 1.8)], [EF(.12, 8, 6), 0xd9b25a, o => o.position.set(28.35, 8.3, p[0] + 1.8)]]), mat({ rough: .3, metal: .8 })); halo(z, 28.1, 2.6, p[0], 1.6, [1, .75, .35], true); }); }
    const qT = new T.Quaternion(), eT = new T.Euler();
    const AC = [[146.8, 174.6, 220], [130.8, 155.6, 196], [116.5, 146.8, 174.6], [110, 138.6, 164.8]]; let tOrg = 0, iOrg = 0;
    /* la fiesta de llegada: confeti y vítores */
    alPasar('verja+7', () => { [mayor].concat(ayu).forEach((a, k) => setTimeout(() => a.toca('Cheer', { otra: true }), k * 200)); if (X.SN) { X.SN.fx('victoria', 0, .4); X.SN.fx('gentio', .5, .3); } });
    const TOR = new T.Matrix4().makeRotationY(FI).setPosition(C0), mA = new T.Matrix4(), mB = new T.Matrix4(), IDm = new T.Matrix4(), sCan = CAN.map(c => R.cerca(c.x, c.z, R.sK('baile-20'), R.sK('jardin-10'))[2]);
    z.g.children.slice(SAL0).forEach(c => SAL.add(c)); z.g.add(SAL); FRI_V.forEach(m => z.g.add(m));
    z.ani.push((t, dv, s, corre) => { const P = X.posV, enHall = P.z > -12, enGal = P.z <= -12 && P.z > -44;
      /* relámpagos */ tRayo -= dv; if (tRayo < 0) { tRayo = 5 + rnd() * 7; fRayo = 1; if (X.SN && corre) setTimeout(() => { if (X.SN) { X.SN.soplo(.2, 700, 150, 1.8, 0, .5, 'bandpass'); X.SN.nota(132, .1, 1.2, 'sine', 0, .02, 104); } }, 350); } fRayo = Math.max(0, fRayo - dv * 2.2); const fl = fRayo * (.6 + .4 * Math.sin(t * 60)); RAYO.forEach(l => { l.f = fl * 2.6; l.on = fl > .02 ? 1 : 0; }); mLuna.color.setRGB(.53 + fl * 2, .56 + fl * 2, .72 + fl * 2);
      /* retratos: los ojos se encienden al acercarte */ for (let i = 0; i < RET.length; i++) { const r = RET[i], d = Math.hypot(r.x - P.x, r.z - P.z); r.m.emissiveIntensity = (1 - ss(4, 9, d)) * (1.2 + .5 * Math.sin(t * 5 + i)); }
      /* bustos que giran la cabeza */ BUS.forEach(b => { const ob = Math.atan2(P.x - b.position.x, P.z - b.position.z); let d = ob - b.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); b.rotation.y += d * Math.min(1, dv * 2.5); });
      mece.rotation.x = Math.sin(t * 1.7) * .16; fSillon.g.position.y = .1 + Math.sin(t * 1.3) * .03;
      /* susto */ if (tSus >= 0) { tSus += dv; const k = tSus < .45 ? ss(0, .45, tSus) : 1 - ss(1.3, 2.3, tSus); sus.g.visible = k > .01; sus.g.position.x = -3.5 + k * 1.75; sus.g.position.z = P.z - 2.6 - tSus * .6; sus.g.scale.setScalar(1.05 * (.6 + .4 * k)); if (tSus > 2.4) { tSus = -1; sus.g.visible = false; } } else sus.g.visible = false;
      if (enHall && corre && s < 20) { mayor.mira(P.x, P.z, dv, 2); }
      /* fuego de la chimenea */ lFue.f = 1.3 + .4 * Math.sin(t * 11) * Math.sin(t * 7.3); if (corre && enHall && rnd() < dv * 14) chispa(1, -7.2, .8, 4 + (rnd() - .5) * 1.4, () => [.2 + rnd() * .3, 1 + rnd() * 1.2, (rnd() - .5) * .4], [1, .55, .15], .3, 1.1, -.1, 1);
      SAL.visible = P.z < -16;
      { const lejos = P.z < -36; [mayor, fSillon].concat(ayu, ARM).forEach(q => { q.g.visible = !lejos; }); }
      { const dentro = P.z < -20; COCI.g.visible = dentro; UTN.forEach(m => m.visible = dentro); torre.visible = tio.visible = dentro; Object.keys(OS.I).forEach(k => OS.I[k].visible = dentro); }
      if (P.z > -13) return;
      /* ================= EL BAILE DE LAS DOCE ================= */ const bt = t * 3.3, sb = Math.sin(bt), enBaile = P.z < -40 && P.x < 27, loc = OS.loc, M = OS.M;
      /* el reloj: péndulo, agujas locas y cuco */ pend.rotation.z = Math.sin(t * 1.65) * .4;
      for (let k = 0; k < 4; k++) { mA.makeRotationY(k * Math.PI / 2); AGU.setMatrixAt(k * 2, loc(mB, mA, 0, 7.05, 1.66, 0, 0, -t * (k % 2 ? -1.4 : 1.05) + k, 1)); AGU.setMatrixAt(k * 2 + 1, loc(mB, mA, 0, 7.05, 1.63, 0, 0, t * (k % 2 ? .23 : -.17) + k * 2, 1.25, .62, 1)); } AGU.instanceMatrix.needsUpdate = true;
      CUCO.t -= dv; if (CUCO.t < 0) { CUCO.t = 7.4; CUCO.k = .001; if (X.SN && corre && enBaile) { const pn = cl((C0.x - P.x) / 30, -1, 1); X.SN.nota(784, .06, .22, 'sine', pn, .01); setTimeout(() => { if (X.SN) X.SN.nota(622, .06, .32, 'sine', pn, .01); }, 270); } }
      if (CUCO.k > 0) { CUCO.k += dv; if (CUCO.k > 2.3) CUCO.k = 0; } { const k = CUCO.k, e = k > 0 ? ss(0, .22, k) * (1 - ss(1.8, 2.25, k)) * (1 + .12 * Math.sin(k * 14) * Math.exp(-k * 2)) : 0, d = .75 + (.05 + e * 1.9) * .707; muelle.scale.z = .05 + e * 1.9; muelle.visible = e > .01;
        loc(CUCO.mc, TOR, d, 8.8 - .17 * 2.5 * e, d, Math.sin(k * 9) * .2 * e, Math.PI / 4 + Math.sin(k * 5) * .3, 0, 2.5 * Math.max(e, .0001)); OS.I.cr.setMatrixAt(CUCO.i[0], CUCO.mc); OS.I.ma.setMatrixAt(CUCO.i[1], loc(mB, CUCO.mc, 0, .085, 0, e * (.15 + .5 * Math.abs(Math.sin(k * 9))), 0, 0, 1)); }
      /* el tiovivo de los músicos */ const th = -t * .28, cT = Math.cos(th), sT = Math.sin(th); tio.rotation.y = th;
      MUS.forEach((m, k) => { const S = m.S, lx = Math.cos(m.b) * RM, lz = Math.sin(m.b) * RM, ph = bt + k * 1.3; S.x = C0.x + lx * cT + lz * sT; S.z = C0.z - lx * sT + lz * cT; S.ry = Math.atan2(Math.cos(m.b), Math.sin(m.b)) + th; S.y = HM; S.alt = .8 + .03 * Math.abs(Math.sin(ph));
        S.pL = [.32, .1, .62]; S.pR = [.32, .1, .62]; S.cab = [Math.sin(ph * .5) * .14, Math.sin(ph * .25 + k) * .45, Math.sin(ph) * .2]; S.ma = .06 + .22 * Math.max(0, Math.sin(ph * 2)); S.rx = 0; S.rz = 0;
        if (k === 0) { S.bL = [.8, .0, 1.35 + .1 * Math.sin(ph * 4), -.35]; S.bR = [.6 + .2 * Math.sin(ph * 2), .12, 1.15 + .28 * Math.cos(ph * 2), .25]; }
        else if (k === 1) { S.bL = [1.2, .3, 1.8, -.55]; S.bR = [.95 + .3 * Math.sin(ph * 2), .12, 1.45 - .45 * Math.sin(ph * 2), .3]; S.cab[2] = .32; S.cab[1] = .3; }
        else if (k === 2) { const g1 = Math.max(0, Math.sin(ph * 2)), g2 = Math.max(0, -Math.sin(ph * 2)); S.bL = [.7 + g1 * .6, .28, 1.15 - g1 * .6, 0]; S.bR = [.7 + g2 * .6, .28, 1.15 - g2 * .6, 0]; S.cab[0] = .2 + .15 * Math.sin(ph * 2); }
        else if (k === 3) { S.bL = [1.3, -.12, 1.75, 0]; S.bR = [1.42, -.12, 1.5, 0]; S.rx = -.16 + .07 * Math.sin(ph); S.cab = [-.2, 0, 0]; S.ma = .3; if (corre && enBaile && Math.sin(ph * 2) > 0 && Math.sin(ph * 2 - dv * 6.6) <= 0) { const bx = S.x + Math.sin(S.ry) * 1.1, bz = S.z + Math.cos(S.ry) * 1.1; chispa(3, bx, HM + 2.5, bz, () => [Math.sin(S.ry) * 1.2 + (rnd() - .5) * .5, .9 + rnd() * .8, Math.cos(S.ry) * 1.2 + (rnd() - .5) * .5], [1, .8, .3], .42, 1.5, -.04, .8); } }
        else { S.bL = [1.55, .22, 1.95, 0]; S.bR = [.75, .02, 1.1 + .22 * Math.sin(ph * 2), 0]; S.rz = .09 * Math.sin(ph * .5); }
        OS.emite(S); if (enBaile) OS.ojos(S);
        if (k === 2) { OS.I.la.setMatrixAt(UT.pal[0], loc(mB, S.mano[0], 0, -.3, .02, -1.35, 0, 0, .5, .4, .5)); OS.I.la.setMatrixAt(UT.pal[1], loc(mB, S.mano[1], 0, -.3, .02, -1.35, 0, 0, .5, .4, .5)); }
        if (k === 1) OS.I.la.setMatrixAt(UT.arco, loc(mB, S.mano[1], 0, -.3, 0, -1.2, 0, 1.1, .32, .8, .32)); });
      /* la ronda */ fRon += dv * .42 * cl(Math.sin(t * .19) * 5, -1, 1);
      RON.forEach((S, k) => { const a = k / 12 * TAU + fRon, ph = bt + k * .52, hop = Math.abs(Math.sin(ph)), u = (((t * .15 - k / 12) % 1) + 1) % 1, ola = Math.max(0, 1 - Math.abs(u - .5) * 9), sw = Math.sin(ph * .5), kL = Math.max(0, sw), kR = Math.max(0, -sw);
        S.x = C0.x + Math.cos(a) * RR; S.z = C0.z + Math.sin(a) * RR; S.ry = Math.atan2(-Math.cos(a), -Math.sin(a)) + (k % 2 ? Math.PI : 0); S.y = hop * .2 + Math.sin(ola * Math.PI / 2) * .8; S.rz = sw * .13; S.rx = .05;
        S.pL = [kL * 1.05 + .05 + ola * .5, .08 + ola * .3, kL * .9 + ola]; S.pR = [kR * 1.05 + .05 + ola * .5, .08 + ola * .3, kR * .9 + ola]; const ab = 1.3 + ola * .85 + .07 * Math.sin(ph); S.bL = [0, ab, .2, 0]; S.bR = [0, ab, .2, 0];
        S.cab = [-.08 - ola * .45, Math.sin(t * .9 + k * 2) * .55, sw * .26]; S.ma = .07 + .3 * Math.max(0, Math.sin(ph * 2)) + ola * .45; S.gy = ola * .3 + hop * .03; OS.emite(S); if (enBaile) OS.ojos(S, .2); });
      /* el director */ { const S = DIR; let k = 0; if (tDir >= 0) { tDir += dv; k = ss(0, .5, tDir) * (1 - ss(3.4, 4.1, tDir)); if (tDir > 4.2) tDir = -1; } let g = Math.atan2(P.x - DX, P.z - DZ) - S.ry; g = Math.atan2(Math.sin(g), Math.cos(g));
        S.y = 1.12 + Math.abs(sb) * .04; S.bR = [1.15 + .4 * sb, .45 + .3 * Math.cos(bt), .75 + .3 * Math.sin(bt * 2), 0]; S.bL = [mz(.8 + .2 * Math.sin(bt * .5), 2.7, k), mz(.55, .35 + .3 * Math.sin(t * 9), k), mz(.9, .45, k), 0]; S.cab = [mz(.1 * sb, -.15, k), mz(Math.sin(bt * .25) * .3, g, k), mz(sb * .12, .2, k)]; S.ma = mz(.08, .15 + .45 * Math.abs(Math.sin(t * 10)), k); S.gy = k * .12 * (1 + Math.sin(t * 8)); S.pL = [.1 + .1 * sb, .12, .2]; S.pR = [.1 - .1 * sb, .12, .2];
        OS.emite(S); OS.ojos(S, .22); OS.I.la.setMatrixAt(UT.bat, loc(mB, S.mano[1], 0, -.3, .02, -1.5, 0, 0, .3, .55, .3)); }

      /* el público del estrado: unos aplauden, otros vitorean con los brazos en alto, todos se balancean al compás */ ROS.rotation.z = t * .05;
      PUB.forEach(({ k, S }) => { const ph = bt * 1.0 + k * .9, m = k % 3, cl2 = Math.max(0, Math.sin(ph * 2)), up = .5 + .5 * Math.sin(ph); S.y = .64 + Math.abs(Math.sin(ph)) * (m === 1 ? .14 : .05); S.rz = Math.sin(ph) * .07; S.rx = .04;
        if (m === 0) { S.bL = [1.1 + cl2 * .25, .1 + (1 - cl2) * .3, 1.5, 0]; S.bR = [1.1 + cl2 * .25, .1 + (1 - cl2) * .3, 1.5, 0]; } else if (m === 1) { S.bL = [.1, 2.6 + up * .35, .3, 0]; S.bR = [.1, 2.6 + (1 - up) * .35, .3, 0]; } else { S.bL = [.4, .9 + up * .5, .5, 0]; S.bR = [.9 + cl2 * .5, .2, 1.3, 0]; }
        S.pL = [.05, .06, 0]; S.pR = [.05, .06, 0]; S.cab = [.05 * Math.sin(ph), Math.sin(ph * .5 + k) * .35, Math.sin(ph) * .12]; S.ma = .08 + .3 * cl2; OS.emite(S); });
      /* cocina: el cocinero flota y ondula; los utensilios giran a su alrededor; el guiso borbotea y echa vapor */ if (P.z < -30 && P.x < 29) { tCoc += dv; const cb = Math.sin(t * 1.4) * .14; COCI.g.position.y = CKY + .25 + cb; COCI.g.rotation.y = Math.PI * .5 + Math.sin(t * .5) * .35; if (COCI.ok) COCI.hs.forEach((b, i) => { b.quaternion.copy(COCI.q0[i]).multiply(qT.setFromEuler(eT.set(Math.sin(t * 3 + i * .55) * .07, 0, Math.sin(t * 2.4 + i * .7) * .13))); });
        UTN.forEach((m, i) => { if (i === 0) { const a = t * 2.2; m.position.set(-13.15 + Math.cos(a) * .3, 2.25, CKZ + Math.sin(a) * .3); m.rotation.set(Math.sin(a) * .25, 0, Math.cos(a) * .25 + .15); return; } const a = t * .55 * (i % 2 ? -1 : 1) + i * TAU / 8, r = 2.1 + .4 * Math.sin(t * .7 + i), y = CKY + 1.6 + (i % 4) * .6 + Math.sin(t * 1.3 + i * 1.7) * .3; m.position.set(CKX + Math.cos(a) * r, y, CKZ + Math.sin(a) * r); m.rotation.set(Math.sin(t * .9 + i) * .7, t * (.7 + i * .12), Math.cos(t * .8 + i) * .6);
          if (corre && rnd() < dv * 3) chispa(1, m.position.x, m.position.y, m.position.z, () => [(rnd() - .5) * .3, .2 + rnd() * .3, (rnd() - .5) * .3], [.85, .75, 1], .14, .9, 0, .8); });
        sopa.position.y = 1.06 + .8 + Math.sin(t * 6) * .012; lSopa.f = .9 + .3 * Math.sin(t * 5) * Math.sin(t * 3.1); lCoc.f = 1.1 + .15 * Math.sin(t * 9);
        if (corre) { if (rnd() < dv * 7) chispa(1, -13.15 + (rnd() - .5) * .8, 2, CKZ + (rnd() - .5) * .8, () => [(rnd() - .5) * .2, .7 + rnd() * .5, (rnd() - .5) * .2], [.85, .95, .85], .8, 2.4, 0, .3); if (rnd() < dv * 5) chispa(1, -13.15 + (rnd() - .5) * .6, 1.9, CKZ + (rnd() - .5) * .6, () => [(rnd() - .5) * .6, 1.4 + rnd() * .8, (rnd() - .5) * .6], [.4, 1, .5], .12, 1, -.5, .9); } }
      OS.cierra();
      /* candelabros: se encienden en ola por delante del caldero */ for (let i = 0; i < CAN.length; i++) { const c = CAN[i], k = ss(13, 8, sCan[i] - s); if (k < .02 || Math.abs(c.x - P.x) + Math.abs(c.z - P.z) > 44) continue; const f = .5 * k * (.85 + .15 * Math.sin(t * 13 + i * 5)); luzViva(c.x, 2.24, c.z, f, 1, .72, .32); luzViva(c.x + c.c, 2.07, c.z + c.s, f, 1, .72, .32); luzViva(c.x - c.c, 2.07, c.z - c.s, f, 1, .72, .32); }
      /* música: acordes graves desde el reloj, y notas de colores que salen de los instrumentos */ if (corre && enBaile) { tOrg -= dv; if (tOrg <= 0) { tOrg = 2.3; const c = AC[iOrg++ % AC.length]; if (X.SN) X.SN.organo(c, .012, cl((C0.x - P.x) / 30, -1, 1)); MUS.forEach((m, k) => chispa(3, C0.x + Math.cos(m.b + th) * RM, 3 + k * .2, C0.z + Math.sin(m.b + th) * RM, () => [(rnd() - .5) * .8, 1 + rnd() * 1.2, (rnd() - .5) * .8], [[1, .6, .2], [.7, .4, 1], [.4, 1, .5], [1, .4, .6], [.4, .7, 1]][k], .4, 2.2, -.05, .7)); } }
    });
  };

  /* ================================================================ EL CEMENTERIO y el huerto de calabazas (noche de Halloween) */
  ES.cementerio = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, halo, luz, luzViva, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, tubo, forma, une } = U, z = Z.cementerio, P = H.P;
    H.valle(z, 'jardin+3.5', 'cripta-3.5', { tex: 'tierra', rep: 6, H: 12, amp: 1.1, ancho: 24, color: (x, zz, d) => H.col(0x8a96a8, 0x5a6a5a, .5 + .5 * Math.sin(x * .13) * Math.cos(zz * .11)) });
    const sA = R.sK('jardin') + 8, sT = R.sK('tumbas'), sB = R.sK('arbol'), sC = R.sK('calabazas'), sF = R.sK('cripta') - 8;
    /* la trasera de la mansión: torres con tejado y ventanas encendidas */
    { const pz = [], tj = [], pf = H.portal.jardin.position; [-1, 1].forEach(sz => { pz.push([B(7, 17, 7), 0x70708a, o => o.position.set(pf.x + 2, 8, pf.z + sz * 12.5), { uv: 2.6 }], [B(8.4, 6, 9), 0x666680, o => o.position.set(pf.x + 1.5, 11.5, pf.z + sz * 4.6), { uv: 2.6 }]); tj.push([CO(5.6, 7, 4), 0x4a4660, o => { o.position.set(pf.x + 2, 20, pf.z + sz * 12.5); o.rotation.y = Math.PI / 4; }, { uv: 1.8 }]); [5, 9.5, 13.5].forEach(y => { const m = new T.Mesh(new T.PlaneGeometry(1.1, 1.9), H.mVen(0xffc070)); m.position.set(pf.x + 5.55, y, pf.z + sz * 12.5); m.rotation.y = Math.PI / 2; z.g.add(m); halo(z, pf.x + 5.8, y, pf.z + sz * 12.5, 3.2, [1, .6, .25], 0); }); });
      tj.push([forma([[-9.2, 0], [9.2, 0], [0, 6]], 8.4), 0x4a4660, o => { o.position.set(pf.x - 2.7, 14.5, pf.z); o.rotation.y = Math.PI / 2; }, { uv: 1.8 }]); malla(z, une(pz), mat({ tex: 'piedra' })); malla(z, une(tj), mat({ tex: 'pizarra' })); }
    /* verja de hierro a los dos lados del primer tramo */
    { const gV = une([[B(2, .05, .05), 0x1a1a20, o => o.position.y = 1.25], [B(2, .05, .05), 0x1a1a20, o => o.position.y = .3]].concat([0, 1, 2, 3, 4, 5, 6].map(k => [CI(.022, .022, 1.5, 6), 0x1a1a20, o => o.position.set(-.86 + k * .286, .75, 0)]), [0, 1, 2, 3, 4, 5, 6].map(k => [CO(.05, .16, 6), 0x2a2a32, o => o.position.set(-.86 + k * .286, 1.58, 0)]), [[CI(.06, .06, 1.9, 8), 0x1a1a20, o => o.position.set(-1, .95, 0)], [EF(.09, 8, 6), 0x2a2a32, o => o.position.set(-1, 1.94, 0)]])), l = [];
      for (let s = sA + 2; s < sT + 34; s += 2) [-1, 1].forEach(sd => { if (sd > 0 && s > sT - 14 && s < sT + 4) return; const p = R.en(s, sd * 3.5, 0); l.push([p.x, z.alto(p.x, p.z) - .05, p.z, R.rumbo(s), 1, 0, (rnd() - .5) * .08]); }); inst(z, gV, mat({ rough: .5, metal: .8 }), l); }
    /* lápidas */
    { const g1 = une([[forma([[-.3, 0], [.3, 0], [.3, .62], [.2, .82], [0, .9], [-.2, .82], [-.3, .62]], .14), 0xffffff, o => o.position.z = -.07, { uv: .9 }], [B(.76, .12, .3), 0xd8d8d8, o => o.position.y = .03, { uv: .9 }]]), g2 = une([[B(.16, 1.15, .14), 0xffffff, o => o.position.y = .57, { uv: .9 }], [B(.66, .16, .14), 0xffffff, o => o.position.y = .82, { uv: .9 }], [B(.5, .14, .36), 0xd8d8d8, o => o.position.y = .05, { uv: .9 }]]), g3 = une([[CI(.12, .26, 1.5, 4), 0xffffff, o => { o.position.y = .85; o.rotation.y = Math.PI / 4; }, { uv: .9 }], [B(.56, .22, .56), 0xd8d8d8, o => o.position.y = .1, { uv: .9 }]]), L = [[], [], []];
      H.reparte(z, 110, sA + 4, sB + 14, 4.4, 24, (x, y, zz, d, s) => { L[Math.floor(rnd() * 3)].push([x, y - .06, zz, R.rumbo(s) + Math.PI + (rnd() - .5) * .9, .9 + rnd() * .7, (rnd() - .5) * .22, (rnd() - .5) * .25, H.col(0x9aa0b0, 0x6a7a70, rnd())]); }, { llano: 4 });
      [g1, g2, g3].forEach((g, k) => inst(z, g, mat({ tex: 'piedra', rough: .9 }), L[k])); }
    /* árboles secos */
    { const gs = [H.gSeco(11, 2, 4), H.gSeco(29, 2, 4.6), H.gSeco(47, 3, 4.2)], L = [[], [], []]; H.reparte(z, 34, sA, sF, 6.5, 32, (x, y, zz, d) => { L[Math.floor(rnd() * 3)].push([x, y - .2, zz, rnd() * TAU, 1.1 + rnd() * 1.3 + d * .03]); }); gs.forEach((g, k) => inst(z, g, mat({ tex: 'corteza', color: 0x54485a, vcol: false, rough: 1 }), L[k]));
      const rc = [0, 1, 2, 3, 4, 5].map(() => []); H.reparte(z, 30, sA, sF, 5, 30, (x, y, zz) => rc[Math.floor(rnd() * 6)].push([x, y - .25, zz, rnd() * TAU, .5 + rnd() * .8])); rc.forEach((l, k) => X.siembra(z, 'rock_moss_set_01_' + k, l));
      const rm = [[], []]; H.reparte(z, 24, sA, sF, 3, 16, (x, y, zz) => rm[Math.floor(rnd() * 2)].push([x, y, zz, rnd() * TAU, 1 + rnd() * 1.4])); rm.forEach((l, k) => X.siembra(z, 'dry_branches_medium_01_' + k, l)); }
    /* ---------- los esqueletos que salen de sus tumbas ---------- */
    const TUM = []; [[-18, -3.3, 'Skeleton_Minion'], [-9, 3.4, 'Skeleton_Warrior'], [-1, -3.6, 'Skeleton_Rogue'], [8, 3.3, 'Skeleton_Mage'], [17, -3.4, 'Skeleton_Minion'], [25, 3.8, 'Skeleton_Warrior']].forEach((q, k) => { const s = sT + q[0], p = R.en(s, q[1], 0).clone(), y = z.alto(p.x, p.z), ry = R.rumbo(s) + (q[1] < 0 ? -Math.PI / 2 : Math.PI / 2);
      malla(z, une([[EF(.9, 14, 8), 0x6a5a4a, o => { o.scale.set(1, .22, 1.5); }, { uv: 1 }], [forma([[-.42, 0], [.42, 0], [.42, .9], [.28, 1.2], [0, 1.32], [-.28, 1.2], [-.42, .9]], .18), 0xa8aab8, o => { o.position.set(0, 0, q[1] < 0 ? 1.2 : 1.2); o.rotation.y = 0; }, { uv: .9 }]]), mat({ tex: 'piedra', rough: .95 }), o => { o.position.set(p.x, y, p.z); o.rotation.y = ry + Math.PI; });
      const a = actor(z, q[2], p.x, y - 6, p.z, ry, .95, 'Lie_Idle', { alcance: 60 }); if (k % 2) H.gorro(a, k === 1 ? 'copa' : 'bruja', 0x1c1622, 0xff8a1c); TUM.push({ a, y, s, sale: false, lat: q[1], p }); alPasar(s - 15, () => { const tb = TUM[k]; tb.sale = true; a.g.position.y = y; a.toca('Spawn_Ground_Skeletons', { una: true, otra: true, luego: ['Taunt', 'Cheer', 'Idle_B'][k % 3] }); chispa(26, p.x, y + .2, p.z, () => [(rnd() - .5) * 2.4, 1.5 + rnd() * 2.5, (rnd() - .5) * 2.4], [.36, .28, .2], .14, 1.2, 1, .4, 1); if (X.SN) { X.SN.fx('hueso-cruje', cl(q[1] / 3, -1, 1), .5, .8 + rnd() * .4); if (k % 2 === 0) X.SN.fx('trampa', cl(q[1] / 3, -1, 1), .2); } if (k === 0) X.mira(-1.2, .2, 3); if (k === 3) X.mira(1.2, .2, 3); }); });
    X.alReiniciar.push((tt, s) => TUM.forEach(tb => { if (tb.s - 15 > s) { tb.sale = false; tb.a.g.position.y = tb.y - 6; tb.a.toca('Lie_Idle', { otra: true }); } }));
    /* el panteón, a la izquierda */
    { const p = R.en(sT + 6, -13, 0).clone(), y = z.alto(p.x, p.z), ry = R.rumbo(sT + 6) - Math.PI / 2, g = new T.Group(); g.position.set(p.x, y - .2, p.z); g.rotation.y = ry; z.g.add(g);
      g.add(new T.Mesh(une([[B(6, 4.2, 5), 0x9a9aae, o => o.position.y = 2.1, { uv: 2 }], [B(7, .5, 6), 0xb8b8c8, o => o.position.y = .2, { uv: 2 }], [B(7, .5, 6), 0xb8b8c8, o => o.position.y = 4.4, { uv: 2 }], [forma([[-3.6, 0], [3.6, 0], [0, 1.9]], 6), 0xa8a8bc, o => o.position.set(0, 4.65, -3), { uv: 2 }], [B(1.7, 2.9, .2), 0x0a0c10, o => o.position.set(0, 1.9, 2.52)]].concat([-2.6, -1.3, 1.3, 2.6].map(x => [CI(.26, .3, 3.9, 12), 0xc8c8d8, o => o.position.set(x, 2.4, 2.9)]))), mat({ tex: 'piedra', rough: .85 })));
      const q = g.localToWorld(V3(0, 2, 2.9)); halo(z, q.x, q.y, q.z, 6, [.3, 1, .45], .5); luz(z, q.x, q.y, q.z, 0x5aff7a, 1.3, 16, true); [-1, 1].forEach(sx => { const w = g.localToWorld(V3(sx * 4.6, .3, 3.4)); pone(z, 'gothic_statue', w.x, w.y, w.z, ry + sx * .3, 1.5); }); z.pant = g.localToWorld(V3(0, 1.2, 3.2)); }
    const fPant = actor(z, 'Skeleton_Mage', z.pant.x, z.pant.y - 1, z.pant.z, R.rumbo(sT + 6) - Math.PI / 2, 1.1, 'Spellcast_Raise', { fantasma: 0x7dffa0, opac: .4, alcance: 60 });
    /* ---------- el gran árbol de los faroles, con su búho, y los murciélagos ---------- */
    const pA = R.en(sB + 4, 7, 0).clone(), yA = z.alto(pA.x, pA.z); malla(z, H.gSeco(5, 3, 8), mat({ tex: 'corteza', color: 0x4a4050, vcol: false, rough: 1 }), o => { o.position.set(pA.x, yA - .3, pA.z); o.scale.setScalar(2.1); });
    [[-2.4, 5.2, 1.5], [1.8, 6.4, -2.2], [-.5, 4.6, -3.4], [2.9, 5, 2.4], [-3.4, 6.6, -1.2], [.4, 7.4, 3.2]].forEach((q, k) => { pone(z, 'wooden_lantern_01', pA.x + q[0], yA + q[1], pA.z + q[2], k, 1.5); halo(z, pA.x + q[0], yA + q[1] + .35, pA.z + q[2], 2.4, [1, .62, .2], true); malla(z, CI(.012, .012, 1.4, 4), mat({ color: 0x1a1a1a, vcol: false }), o => o.position.set(pA.x + q[0], yA + q[1] + 1.4, pA.z + q[2])); });
    luz(z, pA.x - 1, yA + 5, pA.z, 0xff9a3c, 1.4, 20, true);
    const buho = new T.Group(); buho.add(new T.Mesh(une([[EF(.34, 14, 10), 0x6a5240, o => { o.scale.set(1, 1.3, .9); }], [EF(.27, 14, 10), 0x7a6250, o => o.position.y = .46], [CO(.07, .2, 6), 0x5a4230, o => o.position.set(-.17, .74, 0)], [CO(.07, .2, 6), 0x5a4230, o => o.position.set(.17, .74, 0)], [CO(.05, .12, 6), 0xe8a030, o => { o.position.set(0, .42, .26); o.rotation.x = Math.PI / 2; }], [EF(.3, 10, 8), 0x9a8468, o => { o.position.set(0, -.05, .1); o.scale.set(.75, 1, .6); }]]), mat({ rough: 1 }))); const ojB = new T.Mesh(une([[EF(.075, 10, 8), 0xffffff, o => o.position.set(-.11, .5, .22)], [EF(.075, 10, 8), 0xffffff, o => o.position.set(.11, .5, .22)]]), new T.MeshBasicMaterial({ color: 0xffd23a })); buho.add(ojB); buho.position.set(pA.x - 2.2, yA + 3.9, pA.z + .4); z.g.add(buho);
    const gBat = une([[forma([[0, 0], [.5, .2], [.42, .02], [.3, -.1], [.18, -.02], [.08, -.12]], .005), 0x16121c, o => o.rotation.x = -Math.PI / 2], [forma([[0, 0], [.5, .2], [.42, .02], [.3, -.1], [.18, -.02], [.08, -.12]], .005), 0x16121c, o => { o.rotation.x = -Math.PI / 2; o.scale.x = -1; }], [EF(.07, 8, 6), 0x1c1622, o => o.scale.set(1, .8, 1.6)]]), mBat = mat({ rough: 1, lado: 2 }), BAT = []; for (let k = 0; k < 18; k++) { const piv = new T.Group(), al = new T.Mesh(gBat, mBat); piv.add(al); piv.visible = false; z.g.add(piv); BAT.push({ piv, al, d: k * .09 + rnd() * .2, lx: (rnd() - .5) * 3.4, ly: rnd() * 1.3, f: rnd() * 9 }); }
    let tBat = -1; const b0 = V3(pA.x, yA + 7, pA.z), b1 = V3(0, 0, 0), b2 = V3(0, 0, 0);
    alPasar(sB - 24, () => { tBat = 0; R.en(sB - 9, 0, 3.15, b1); R.en(sB - 34, -6, 9, b2); if (X.SN) for (let k = 0; k < 9; k++) setTimeout(() => { if (X.SN) X.SN.nota(5200 + rnd() * 2500, .02, .07, 'square', rnd() * 2 - 1, .004, 3800); }, 300 + k * 170); X.mira(.9, .5, 3); });
    /* fuegos fatuos */
    const FAT = []; for (let k = 0; k < 9; k++) { const s = mz(sA + 10, sB, rnd()), p = R.en(s, (rnd() < .5 ? -1 : 1) * (5 + rnd() * 9), 0); FAT.push([p.x, z.alto(p.x, p.z) + 1, p.z, rnd() * 9]); }
    /* ---------- el huerto de calabazas y el espantapájaros ---------- */
    /* una calabaza gigante y ocho pequeñas en dos corros a su alrededor: pocas y con intención */
    { const p = R.en(sC - 2, 6.5, 0).clone(), y = z.alto(p.x, p.z), ry = R.rumbo(sC - 2) + Math.PI; H.calabaza(z, p.x, y - .3, p.z, ry, 1.9, 0);
      for (let k = 0; k < 8; k++) { const a = k < 5 ? k / 5 * TAU + .3 : (k - 5) / 3 * TAU + 1.2, rad = k < 5 ? 2.8 : 4.1, qx = p.x + Math.cos(a) * rad, qz = p.z + Math.sin(a) * rad; if (R.cerca(qx, qz, sC - 30, sC + 30)[0] < 2.3) continue; H.calabaza(z, qx, z.alto(qx, qz) - .05, qz, ry + (rnd() - .5) * .8, .28 + (k % 3) * .1, k % 4 === 3 ? -1 : k % 3); } luz(z, p.x - 1, y + 1.6, p.z, 0xff8a1c, 1.6, 17, true); halo(z, p.x, y + 1.4, p.z, 9, [.5, .25, .05], .4); }
    [[sC - 16, -5], [sC + 6, -6], [sC - 9, 9]].forEach(q => { const p = R.en(q[0], q[1], 0); luz(z, p.x, z.alto(p.x, p.z) + 1, p.z, 0xff8a1c, 1.1, 13, true); });
    { const hb = []; H.reparte(z, 9, sC - 24, sC + 12, 4, 12, (x, y, zz) => hb.push([x, y + .45, zz, rnd() * TAU, 1, Math.PI / 2])); inst(z, CI(.5, .5, 1.1, 18), mat({ tex: 'paja', vcol: false }), hb); }
    const esp = new T.Group(); { const p = R.en(sC - 8, -3.3, 0); esp.position.set(p.x, z.alto(p.x, p.z), p.z); esp.rotation.y = R.rumbo(sC - 8) - Math.PI / 2 + .5; z.g.add(esp); const cu = new T.Group(); cu.position.y = .1; esp.add(cu); esp.cu = cu;
      cu.add(new T.Mesh(une([[CI(.05, .06, 2.5, 8), 0x6a4a30, o => o.position.y = 1.25], [CI(.04, .04, 1.9, 8), 0x6a4a30, o => { o.position.y = 1.85; o.rotation.z = Math.PI / 2; }]]), mat({ tex: 'corteza' })), new T.Mesh(une([[CO(.5, 1.3, 12), 0x5a3a7a, o => o.position.y = 1.4], [CI(.09, .13, .8, 8), 0x5a3a7a, o => { o.position.set(-.55, 1.85, 0); o.rotation.z = Math.PI / 2; }], [CI(.09, .13, .8, 8), 0x5a3a7a, o => { o.position.set(.55, 1.85, 0); o.rotation.z = -Math.PI / 2; }], [CO(.36, 1, 12), 0x1c1622, o => { o.position.set(0, 3.05, 0); o.rotation.z = -.12; }], [CI(.7, .7, .05, 22), 0x1c1622, o => o.position.y = 2.56], [EF(.1, 8, 6), 0xd8c070, o => o.position.set(-.98, 1.85, 0)], [EF(.1, 8, 6), 0xd8c070, o => o.position.set(.98, 1.85, 0)]]), mat({ tex: 'terciopelo', rough: 1 })));
      const cab = new T.Mesh(H.gCal, H.mCal[2]); cab.scale.setScalar(.78); cab.position.y = 2.25; cab.rotation.y = Math.PI / 2 * 3; cu.add(cab); esp.cab = cab; }
    let tEsp = -1; alPasar(sC - 13, () => { tEsp = 0; if (X.SN) X.SN.risa(-.7); X.mira(1.3, .2, 2.6); });
    /* cuervos en la verja */
    alPasar(sA + 6, () => { if (X.SN) X.SN.fx('cuervo-1', .6, .3); }); alPasar(sB + 20, () => { if (X.SN) { X.SN.fx('cuervo-2', -.6, .3); X.SN.aullido(.4); } });
    /* la cripta: antorchas a los lados de la puerta */
    { const g = H.portal.cripta; g.updateMatrixWorld(true); [-1, 1].forEach(sx => { const q = g.localToWorld(V3(sx * 3.6, 0, 6.7)), w = g.localToWorld(V3(sx * 5.2, 0, 7.4)); malla(z, une([[CI(.06, .08, 2.6, 8), 0x2a2228, o => o.position.y = 1.3], [CI(.2, .1, .3, 10), 0x2a2228, o => o.position.y = 2.7]]), mat({ rough: .6, metal: .6 }), o => o.position.copy(q)); halo(z, q.x, q.y + 3.05, q.z, 2.8, [1, .55, .15], true); z['ant' + sx] = q.clone(); pone(z, 'gothic_statue', w.x, w.y, w.z, g.rotation.y + Math.PI - sx * .3 + Math.PI, 1.4); }); const c = g.localToWorld(V3(0, 3, 8)); luz(z, c.x, c.y, c.z, 0xff9a3c, 1.5, 16, true); }
    let tNie = 0;
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV;
      /* murciélagos */ if (tBat >= 0) { tBat += dv; let vivos = 0; BAT.forEach(b => { const u = (tBat - b.d) / 2.7; if (u < 0 || u > 1.6) { b.piv.visible = false; return; } vivos++; b.piv.visible = true; const p = b.piv.position; if (u < 1) { p.copy(b0).lerp(b1, ss(0, 1, u)); p.y += Math.sin(u * Math.PI) * 1.2; } else p.copy(b1).lerp(b2, (u - 1) / .6); p.addScaledVector(X.sd, b.lx * Math.min(1, u * 1.4)); p.y += b.ly * Math.min(1, u * 1.4) + Math.sin(t * 9 + b.f) * .12; b.piv.rotation.y = Math.atan2(b1.x - b0.x, b1.z - b0.z) + Math.PI; b.al.scale.set(1.5, 1.5, 1.5); b.al.rotation.z = Math.sin(t * 22 + b.f) * .5; b.al.scale.x = 1.5 * (.55 + .45 * Math.abs(Math.cos(t * 22 + b.f))); }); if (!vivos && tBat > 3) tBat = -1; }
      /* búho: gira la cabeza y parpadea */ buho.rotation.y = Math.atan2(Pv.x - buho.position.x, Pv.z - buho.position.z); ojB.visible = (t * .37) % 1 > .06;
      /* fuegos fatuos */ FAT.forEach((f, i) => { luzViva(f[0] + Math.sin(t * .6 + f[3]) * 1.6, f[1] + Math.sin(t * 1.3 + f[3] * 2) * .5, f[2] + Math.cos(t * .5 + f[3]) * 1.6, 2.2, .25, .9, .6); });
      /* tumbas: los que ya han salido te siguen con la mirada */ TUM.forEach(tb => { if (tb.sale && tb.a.nom !== 'Spawn_Ground_Skeletons') tb.a.mira(Pv.x, Pv.z, dv, 2); });
      fPant.g.position.y = z.pant.y - .9 + Math.sin(t * 1.1) * .25;
      /* espantapájaros */ if (tEsp >= 0) { tEsp += dv; const k = Math.sin(Math.min(1, tEsp / 2.4) * Math.PI); esp.cu.rotation.x = k * .42; esp.cab.rotation.y = Math.PI * 1.5 + Math.sin(tEsp * 9) * .3 * k; if (tEsp > 2.4) tEsp = -1; } else esp.cu.rotation.z = Math.sin(t * 1.2) * .04;
      /* las caras de las calabazas laten */ const lat = 1.05 + .35 * Math.sin(t * 3.1) + X.uB.x * .5; H.mCal.forEach((m, i) => { m.emissiveIntensity = lat + .2 * Math.sin(t * 7 + i * 2); });
      /* niebla baja */ if (corre) { tNie -= dv; if (tNie <= 0) { tNie = .22; const p = R.en(s + 6 + rnd() * 26, (rnd() - .5) * 26, 0); chispa(1, p.x, p.y + .5, p.z, () => [(rnd() - .5) * .5, .05, (rnd() - .5) * .5], [.09, .11, .17], 46, 7, 0, 0); } }
      /* antorchas */ if (corre && s > sF - 40 && rnd() < dv * 16) { const q = z[rnd() < .5 ? 'ant-1' : 'ant1']; if (q) chispa(1, q.x, q.y + 2.95, q.z, () => [(rnd() - .5) * .4, 1 + rnd(), (rnd() - .5) * .4], [1, .55, .15], .3, .9, -.1, 1); }
    });
  };
  /* ================================================================ EL SALÓN DE LAS FIESTAS: una plaza circular abierta bajo el cielo, el centro libre y seis puertas con su emblema y su portal */
  ES.puertas = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, lienzo, halo, luz, luzViva, chispa, TAU, RAD, cl, ss, mz, W, HALL, HUB, FASE } = X, { B, CI, ES: EF, CO, TO, LA, tubo, forma, une } = U, z = Z.puertas, CX = HALL.x, CZ = HALL.z, RP = HALL.rp, PI = Math.PI;
    const tira = o => { if (X.tira && X.tira.push) X.tira.push(o); return o; };
    Object.assign(z.amb, { cielo: [0x030204, 0x0e0608], nb: [0x0c0608, 22, 110], he: [0x6a4a3a, 0x0a0506, .13], so: [0xffa860, .26, .5, .4, .4], es: 0, lu: 0, far: [0xff9a48, 1] });
    const pol = (a, r, y) => V3(CX + Math.cos(a) * r, y || 0, CZ + Math.sin(a) * r), cara = a => Math.atan2(-Math.cos(a), -Math.sin(a));
    const ORO = 0xe0b850, hex = c => '#' + ('000000' + c.toString(16)).slice(-6);
    /* ---- las seis fiestas: [emblema, rótulo, color del marco, luz [r,g,b], paleta del portal (3), fondo del medallón] ---- */
    const FI = [
      { id: 'copo', nom: 'NAVIDAD', t: 0x9ab4dc, l: [.7, .85, 1], p: [0x2a5ac8, 0x9ad0ff, 0xffffff], fo: '#17306e', ac: [0xd83a3a, 0xf4f8ff, 0x2a8a4a] },
      { id: 'huevo', nom: 'PASCUA', t: 0xe6dc9a, l: [1, .9, .45], p: [0xe8a0d0, 0xfff0b8, 0xb8f0d8], fo: '#2a6a9a', ac: [0xff8ac0, 0xfff09a, 0x9ad8ff, 0xc8a8ff] },
      { id: 'corazon', nom: 'SAN VALENTÍN', t: 0xe8a0be, l: [1, .4, .65], p: [0xc81858, 0xff6aa0, 0xffd0e0], fo: '#5e1a3c', ac: [0xe02050, 0xff80b0, 0xffe8f0] },
      { id: 'trebol', nom: 'SAN PATRICIO', t: 0x78ae78, l: [.4, 1, .45], p: [0x0a6a2a, 0x40d860, 0xffe070], fo: '#124a22', ac: [0x2a9a3a, 0xf0c640, 0xf4f0d0] },
      { id: 'hoja', nom: 'COSECHA', t: 0xc08a58, l: [1, .6, .2], p: [0x9a3a08, 0xff9a28, 0xffe090], fo: '#5a2a0c', ac: [0xe8731a, 0xb8501a, 0xf0c040] },
      { id: 'estrella', nom: 'FUEGOS', t: 0x6a76b8, l: [.45, .6, 1], p: [0x0a1450, 0x3a60ff, 0xffd870], fo: '#10184e', ac: [0xe03030, 0x3a70ff, 0xf6d060] }];
    /* ---- los dibujos de los medallones (centro 0,0, radio ~ s) ---- */
    const poli = (x, pts, s) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] * s, -p[1] * s) : x.moveTo(p[0] * s, -p[1] * s)); x.closePath(); };
    const corazon = (x, s) => { x.beginPath(); x.moveTo(0, s * .95); x.bezierCurveTo(s * .2, s * .7, s * 1.1, s * .35, s * 1.05, -s * .25); x.bezierCurveTo(s * 1, -s * .75, s * .35, -s * .9, 0, -s * .45); x.bezierCurveTo(-s * .35, -s * .9, -s * 1, -s * .75, -s * 1.05, -s * .25); x.bezierCurveTo(-s * 1.1, s * .35, -s * .2, s * .7, 0, s * .95); x.closePath(); };
    const GL = {
      copo: (x, s) => { x.lineCap = 'round'; for (let k = 0; k < 6; k++) { x.save(); x.rotate(k * PI / 3); x.strokeStyle = '#eaf6ff'; x.lineWidth = s * .13; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s); x.stroke(); x.lineWidth = s * .08; [[.38, .3], [.66, .22]].forEach(q => { x.beginPath(); x.moveTo(0, -s * q[0]); x.lineTo(s * q[1], -s * (q[0] + .2)); x.moveTo(0, -s * q[0]); x.lineTo(-s * q[1], -s * (q[0] + .2)); x.stroke(); }); x.restore(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, s * .17, 0, TAU); x.fill(); x.fillStyle = '#7fb8ff'; x.beginPath(); x.arc(0, 0, s * .08, 0, TAU); x.fill(); },
      huevo: (x, s) => { x.save(); x.rotate(.18); x.beginPath(); x.moveTo(0, -s * 1.08); x.bezierCurveTo(s * .85, -s * .9, s * .98, s * .75, 0, s * 1.02); x.bezierCurveTo(-s * .98, s * .75, -s * .85, -s * .9, 0, -s * 1.08); x.closePath(); x.clip(); x.fillStyle = '#ffd0e8'; x.fillRect(-s, -s * 1.2, s * 2, s * 2.4);
        [[-.62, '#6ad0ff'], [-.15, '#ffe36a'], [.32, '#8ae07a']].forEach(q => { x.fillStyle = q[1]; x.beginPath(); x.moveTo(-s, s * q[0]); for (let k = 0; k <= 10; k++) x.lineTo(-s + k * s * .2, s * q[0] + (k % 2 ? s * .12 : -s * .12)); x.lineTo(s, s * (q[0] + .3)); x.lineTo(-s, s * (q[0] + .3)); x.fill(); }); x.fillStyle = '#fff'; for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(-s * .8 + k * s * .2, s * .5, s * .045, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-s * .4, -s * .45, s * .12, s * .3, .4, 0, TAU); x.fill(); x.restore(); },
      corazon: (x, s) => { corazon(x, s); const g = x.createRadialGradient(-s * .3, s * .3, s * .1, 0, 0, s * 1.2); g.addColorStop(0, '#ff8aa8'); g.addColorStop(1, '#d01844'); x.fillStyle = g; x.fill(); x.lineWidth = s * .07; x.strokeStyle = '#fff0f4'; x.stroke(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-s * .5, -s * .22, s * .13, s * .26, .5, 0, TAU); x.fill(); },
      trebol: (x, s) => { x.fillStyle = '#2aa83a'; x.strokeStyle = '#0c5a1c'; x.lineWidth = s * .06; for (let k = 0; k < 4; k++) { x.save(); x.rotate(k * PI / 2 + PI / 4); x.translate(0, -s * .42); x.scale(.68, .68); corazon(x, s * .8); x.restore(); x.save(); x.rotate(k * PI / 2 + PI / 4); x.translate(0, -s * .42); x.rotate(PI); x.scale(.64, .64); corazon(x, s * .8); x.fill(); x.stroke(); x.restore(); } x.strokeStyle = '#1e7a2a'; x.lineWidth = s * .12; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * .15, s * .6, s * .5, s * .95); x.stroke(); },
      hoja: (x, s) => { const m = [[0, -1.05], [.07, -.5], [.5, -.62], [.4, -.2], [.9, -.04], [.66, .14], [.8, .46], [.36, .34], [.34, .7], [.1, .55], [0, 1]], L = m.concat(m.slice(1, -1).reverse().map(p => [-p[0], p[1]])); poli(x, L.map(p => [p[0], -p[1]]), s); const g = x.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#ffb838'); g.addColorStop(1, '#d0481a'); x.fillStyle = g; x.fill(); x.strokeStyle = '#7a2a0a'; x.lineWidth = s * .05; x.stroke(); x.beginPath(); x.moveTo(0, s * 1.05); x.lineTo(0, -s * .85); [[.2, .5], [-.1, .35], [-.4, .2]].forEach(q => { x.moveTo(0, -s * q[0]); x.lineTo(s * q[1], -s * (q[0] + q[1] * .55)); x.moveTo(0, -s * q[0]); x.lineTo(-s * q[1], -s * (q[0] + q[1] * .55)); }); x.stroke(); },
      estrella: (x, s) => { x.lineCap = 'round'; const C = ['#ff5050', '#ffd860', '#60b0ff', '#ff80e0']; for (let k = 0; k < 16; k++) { x.save(); x.rotate(k * PI / 8); x.strokeStyle = C[k % 4]; x.lineWidth = s * .08; x.beginPath(); x.moveTo(0, -s * .38); x.lineTo(0, -s * (k % 2 ? .78 : 1)); x.stroke(); x.fillStyle = C[(k + 1) % 4]; x.beginPath(); x.arc(0, -s * (k % 2 ? .9 : 1.12), s * .07, 0, TAU); x.fill(); x.restore(); } x.fillStyle = '#ffe680'; x.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? s * .15 : s * .38, a = k * PI / 5 - PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); }
    };
      /* la luna creciente del arco de entrada */ 
    GL.luna = (x, s) => { x.shadowColor = '#ffe9a0'; x.shadowBlur = 30; x.fillStyle = '#fff2b0'; x.beginPath(); x.arc(0, 0, s * .85, 0, TAU); x.fill(); x.shadowBlur = 0; x.fillStyle = '#1a1240'; x.beginPath(); x.arc(s * .38, -s * .2, s * .78, 0, TAU); x.fill(); x.fillStyle = '#fff'; [[-.7, -.6], [.7, .6], [.1, .85], [-.5, .5], [.75, -.55]].forEach(q => { x.beginPath(); x.arc(q[0] * s, q[1] * s, s * .05, 0, TAU); x.fill(); }); };
    const medallon = k => lienzo(512, 512, (x, w) => { x.translate(w / 2, w / 2); const f = k.id ? k : FI[k], g = x.createRadialGradient(0, 0, 10, 0, 0, 250); g.addColorStop(0, f.fo); g.addColorStop(1, '#07040f'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 250, 0, TAU); x.fill();
      x.strokeStyle = '#e0b850'; x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 236, 0, TAU); x.stroke(); x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 212, 0, TAU); x.stroke(); x.fillStyle = '#ffe9a8'; for (let i = 0; i < 32; i++) { x.beginPath(); x.arc(Math.cos(i / 32 * TAU) * 224, Math.sin(i / 32 * TAU) * 224, i % 2 ? 4 : 7, 0, TAU); x.fill(); }
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 18; GL[f.id](x, 150); x.restore(); });
    /* ---- rótulos en el idioma del motor (X.PERG.L: es|en|ca); se repintan si cambia ---- */
    const NOMS = { es: ['NAVIDAD', 'PASCUA', 'SAN VALENTÍN', 'SAN PATRICIO', 'LA COSECHA', 'NOCHEVIEJA', 'LAS FIESTAS'], en: ['CHRISTMAS', 'EASTER', "VALENTINE'S DAY", "SAINT PATRICK'S DAY", 'HARVEST FESTIVAL', "NEW YEAR'S EVE", 'THE FESTIVALS'], ca: ['NADAL', 'PASQUA', 'SANT VALENTÍ', 'SANT PATRICI', 'LA COLLITA', "CAP D'ANY", 'LES FESTES'] };
    const LG = () => { const l = X.PERG && X.PERG.L; return NOMS[l] ? l : 'es'; }, nomK = k => NOMS[LG()][k];
    const dibRot = (x, w, h, fo, txt) => { x.clearRect(0, 0, w, h); x.save(); x.translate(0, h / 2); const g = x.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, '#fff0b8'); g.addColorStop(.5, '#e0b850'); g.addColorStop(1, '#a8802a'); x.fillStyle = g; x.beginPath(); x.moveTo(70, -78); x.lineTo(w - 70, -78); x.lineTo(w - 6, 0); x.lineTo(w - 70, 78); x.lineTo(70, 78); x.lineTo(6, 0); x.closePath(); x.fill(); x.fillStyle = fo; x.beginPath(); x.moveTo(84, -64); x.lineTo(w - 84, -64); x.lineTo(w - 36, 0); x.lineTo(w - 84, 64); x.lineTo(84, 64); x.lineTo(36, 0); x.closePath(); x.fill();
      let fs = 92; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = '900 ' + fs + 'px "Arial Black", Impact, sans-serif'; fs -= 4; } while (x.measureText(txt).width > w - 230 && fs > 40); x.lineWidth = 8; x.strokeStyle = 'rgba(0,0,0,.5)'; x.strokeText(txt, w / 2, 6); x.fillStyle = '#fff4c8'; x.fillText(txt, w / 2, 6); x.restore(); };
    const ROT = [];   /* [textura, k, fondo] de todos los rótulos, para repintarlos al cambiar de idioma */
    const rotulo = (k, fo) => { const t = lienzo(1024, 192, (x, w, h) => dibRot(x, w, h, fo || FI[k].fo, nomK(k))); ROT.push([t, k, fo || FI[k].fo]); return t; };
    let LGv = LG();
    /* ---- los portales ---- */
    const uT = { value: 0 }, PU = [], vsh = 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fsh = 'uniform float uT, uK, uM, uDim; uniform vec3 uA, uB, uC; uniform sampler2D uS; varying vec2 vP;\n float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n void main(){ vec2 q = (vP - vec2(0., 3.6)) / vec2(2.6, 3.7); float r = length(q), a = atan(q.y, q.x); float sw = sin(a * 3. + uT * 1.2 - r * 7.) * .5 + .5; float g = sin(r * 12. - uT * (2.2 + uK * 2.) + sw * 3.) * .5 + .5; vec2 w = q * 4.; float c = 0.; vec3 fw = vec3(0.); float lfk = 0.; vec3 lcc = vec3(0.);\n for (int i = 0; i < 3; i++){ w = vec2(w.x + sin(w.y * 1.7 + uT * .9 + float(i)), w.y + sin(w.x * 1.3 - uT * .7 + float(i) * 1.7)); c += abs(sin(w.x) * sin(w.y)); } c = pow(1. - c / 3., 3.);\n vec3 col = mix(uA, uB, clamp(g * .6 + c * .6, 0., 1.)); col = mix(col, uC, clamp(c * 1.2 * (.4 + (1. - r) * .6) + pow(max(1. - r, 0.), 3.) * .5 + uK * .15, 0., 1.));\n if (uM < .5){ vec2 p2 = vec2(q.x * 8., q.y * 8. + uT * 1.6), id = floor(p2), f = fract(p2) - .5; vec2 o = vec2(h21(id) - .5, h21(id + 7.) - .5) * .5; col += vec3(1.) * smoothstep(.14, .04, length(f - o)) * step(.5, h21(id + 3.)); col += vec3(.2, .9, .6) * pow(max(sin(q.x * 6. + sin(uT * .7 + q.y * 2.) * 2.), 0.), 6.) * .25 * (1. - r); }\n else if (uM < 1.5){ vec2 p2 = q * 4. + vec2(0., uT * .3), id = floor(p2), f = fract(p2) - .5; vec3 pal = mix(.62 + .38 * cos(6.28 * (h21(id) + vec3(0., .33, .67))), vec3(1.), .5); col = mix(col, pal, smoothstep(.3, .2, length(f)) * step(.35, h21(id + 2.)) * .55); }\n else if (uM < 2.5){ float x2 = q.x * 1.5, y2 = q.y * 1.5 + .2, f = (x2 * x2 + y2 * y2 - 1.) * (x2 * x2 + y2 * y2 - 1.) * (x2 * x2 + y2 * y2 - 1.) - x2 * x2 * y2 * y2 * y2, h = sign(f) * pow(abs(f), .333); col += uC * pow(max(sin(h * 7. - uT * 2.2), 0.), 3.) * .55; vec2 p2 = vec2(q.x * 6., q.y * 6. - uT), id = floor(p2); vec2 f2 = fract(p2) - .5; col += vec3(1., .5, .7) * smoothstep(.2, .05, length(f2)) * step(.7, h21(id)) * .8; }\n else if (uM < 3.5){ vec3 rb = .5 + .5 * cos(6.28 * (r * 1.1 - uT * .08 + vec3(0., .33, .67))); col = mix(col, rb, smoothstep(.25, .8, r) * .5); vec2 p2 = q * 7. + vec2(0., uT * .5), id = floor(p2), f = fract(p2) - .5; col += vec3(1., .85, .3) * smoothstep(.16, .04, length(f)) * step(.7, h21(id)); }\n else if (uM < 4.5){ vec2 p2 = q * 4.5 + vec2(-uT * .35, uT * .8), id = floor(p2), f = fract(p2) - .5; float an = h21(id + 5.) * 6.28 + uT; f = mat2(cos(an), -sin(an), sin(an), cos(an)) * f; float lf = smoothstep(.2, .1, length(f * vec2(1., 2.4))); vec3 lc = mix(vec3(.9, .3, .05), vec3(1., .8, .2), h21(id)); lfk = lf * step(.4, h21(id + 1.)) * .85; lcc = lc; }\n else { for (int i = 0; i < 3; i++){ float fi = float(i), ph = fract(uT * .3 + fi * .33), sd = floor(uT * .3 + fi * .33); vec2 ce = (vec2(h21(vec2(sd, fi)), h21(vec2(fi, sd + 3.))) - .5) * vec2(1.3, 1.5); vec2 d = q - ce; float dd = length(d), an = atan(d.y, d.x); float ring = smoothstep(.07, 0., abs(dd - ph * .85)) * (1. - ph) * (.45 + .55 * pow(abs(cos(an * 7.)), 3.)); vec3 hc = .55 + .45 * cos(6.28 * (h21(vec2(sd, fi + 9.)) + vec3(0., .33, .67))); fw += hc * ring * 1.6; } }\n col += uC * smoothstep(.78, 1., r) * .5; vec4 sc = texture2D(uS, vec2(vP.x / 5.2 + .5, vP.y / 7.3)); col = mix(col, pow(sc.rgb, vec3(2.2)), sc.a * ((uM > .5 && uM < 1.5) || uM > 3.5 ? .97 : .8)) + fw * .6; col = mix(col, lcc, lfk * .6); gl_FragColor = vec4(col * (1. - uDim * .72), 1.); }';
    const shAr = null;
    const lin = c => new T.Color(c).convertSRGBToLinear();
    const cor = (r, n) => { const l = []; for (let k = 0; k < (n || 40); k++) { const t = k / (n || 40) * TAU; l.push([Math.pow(Math.sin(t), 3) * r, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * r]); } return l; };
    /* ---- el arco ojival (dos arcos con centros desplazados): semiancho aw, arranque ay, radio ar. pt(i, of): punto del contorno (i: 0 a 1 de izquierda a derecha), of = desplazamiento hacia fuera ---- */
    const arco = (aw, ay, ar) => { const ac = ar - aw, ta = Math.acos(ac / ar), ap = ay + Math.sqrt(ar * ar - ac * ac);
      const pt = (i, of) => { const o = of || 0, h = i < .5, tt = Math.acos(ac / (ar + o)), t = h ? PI - i * 2 * tt : tt * (1 - (i - .5) * 2), c = h ? ac : -ac; return [c + (ar + o) * Math.cos(t), ay + (ar + o) * Math.sin(t), t]; };
      const cont = (of, n, yb) => { const y0 = yb === undefined ? 0 : yb, l = [[-(aw + of), y0]]; for (let i = 0; i <= n; i++) { const p = pt(i / n, of); l.push([p[0], p[1]]); } l.push([aw + of, y0]); return l; };
      return { aw, ay, ar, ac, ap, pt, cont }; };
    const A0 = arco(2.6, 3.2, 4.4), sh2 = pts => new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), sh2h = pts => new T.Path(pts.map(p => new T.Vector2(p[0], p[1])));
    const gar = (n, of, a0, a1, f) => { for (let i = 0; i < n; i++) { const u = mz(a0, a1, n === 1 ? .5 : i / (n - 1)), p = A0.pt(u, of); f(i, p[0], p[1], p[2], u); } };
    const cat = L => { let n = 0; L.forEach(g => n += g.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = new Float32Array(n * 2), C = new Float32Array(n * 3); let k = 0; L.forEach(g => { P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); UV.set(g.attributes.uv.array, k * 2); C.set(g.attributes.color.array, k * 3); k += g.attributes.position.count; g.dispose(); }); const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('uv', new T.BufferAttribute(UV, 2)); G.setAttribute('color', new T.BufferAttribute(C, 3)); return G; };
    const HS = { pi: [], or: [], vi: [], ad: [] };   /* lo que se funde en una sola malla para todo el salón: piedra, oro, vidrieras y adornos de colores */
    const ZW = 6.3, YB = 15;   /* ZW: cara del muro en el sistema de cada puerta; YB: altura del muro hasta la bóveda */
    const forma2 = (pts, hondo, bisel) => { const sh = new T.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); return new T.ExtrudeGeometry(sh, { depth: hondo, bevelEnabled: !!bisel, bevelSize: bisel || 0, bevelThickness: bisel || 0, bevelSegments: 1, curveSegments: 3 }); };   /* extrusión ligera para los adornos */
    const gCor = (() => { let g; return () => { if (!g) { g = forma2(cor(.5, 24), .2, .06); g.translate(0, 0, -.1); } return g; }; })();
    const LM = (() => { const m = [[0, -1.05], [.07, -.5], [.5, -.62], [.4, -.2], [.9, -.04], [.66, .14], [.8, .46], [.36, .34], [.34, .7], [.1, .55], [0, 1]]; return m.concat(m.slice(1, -1).reverse().map(p => [-p[0], p[1]])); })();
    const gHoja = (() => { let g; return () => { if (!g) { g = forma2(LM.map(p => [p[0] * .5, p[1] * .5]), .04, .02); g.translate(0, 0, -.02); } return g; }; })();
    const gHuevo = (() => { let g; return () => g || (g = LA([[0, -.5], [.2, -.47], [.33, -.36], [.4, -.18], [.41, 0], [.37, .2], [.28, .38], [.16, .5], [0, .55]], 12)); })();
    const gCalab = (() => { let g; return () => { if (!g) { g = new T.SphereGeometry(.55, 20, 14); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), th = Math.atan2(zz, x), k = 1 + .09 * Math.cos(th * 9); p.setXYZ(i, x * k, y * .8, zz * k); } g.computeVertexNormals(); } return g; }; })();
    const gNieve = (() => { let g; return () => g || (g = U.suave(new T.SphereGeometry(1, 12, 8))); })();
    const gEstr = (() => { let g; return () => { if (!g) { g = forma2(Array.from({ length: 10 }, (q, j) => [Math.cos(j * PI / 5 + PI / 2) * (j % 2 ? .22 : .5), Math.sin(j * PI / 5 + PI / 2) * (j % 2 ? .22 : .5)]), .1, .03); g.translate(0, 0, -.05); } return g; }; })();
    /* un bastón de caramelo (tubos cortos alternando rojo y blanco) */
    const baston = (r, x, zz, sg, h) => { const pt = []; for (let i = 0; i <= 8; i++) pt.push([0, i / 8 * h, 0]); for (let i = 1; i <= 10; i++) { const t = i / 10 * PI; pt.push([.32 * sg * (1 - Math.cos(t)), h + .32 * Math.sin(t), 0]); } for (let i = 0; i < pt.length - 3; i += 3) r.push([tubo(pt.slice(i, i + 4), .085, 6, 6), (i / 3) % 2 ? 0xf6f6f6 : 0xd82a2a, o => o.position.set(x, 0, zz)]); };
    const LED = 8.3;   /* el remate de la cornisa de cada puerta: el «alféizar» donde se posan la nieve, los huevos y las calabazas */
    FI[0].orn = Z0 => { const r = []; const nv = gNieve();
      for (let i = 0; i < 16; i++) { const x = -7.4 + i * .98 + Math.sin(i * 2.7) * .2, s = .26 + .12 * Math.abs(Math.sin(i * 1.9)); r.push([nv, 0xf6faff, o => { o.position.set(x, LED + s * .25, Z0 + .4 + Math.sin(i) * .12); o.scale.set(s * 1.8, s * .85, s * 1.5); }]); }
      gar(15, .84, .02, .98, (i, x, y) => r.push([nv, 0xf6faff, o => { o.position.set(x, y + .06, Z0 + .66); o.scale.set(.3, .17, .2); }]));
      for (let i = 0; i < 16; i++) { const sx = i < 8 ? -1 : 1, x = sx * (3.9 + (i % 8) * .46), len = .4 + .5 * Math.abs(Math.sin(i * 2.1)); r.push([CO(.065, len, 6), 0xdff2ff, o => { o.position.set(x, 8.0 - len / 2 + .05, Z0 + .3); o.rotation.z = PI; }]); }
      [-1, 1].forEach(sx => { r.push([TO(.7, .2, 8, 22), 0x2a7a3a, o => o.position.set(sx * 5.6, 5.3, Z0 + .14)]); for (let i = 0; i < 7; i++) r.push([EF(.085, 8, 6), 0xd82a2a, o => o.position.set(sx * 5.6 + Math.cos(i * .9) * .7, 5.3 + Math.sin(i * .9) * .7, Z0 + .3)]); r.push([CO(.2, .5, 6), 0xd82a2a, o => { o.position.set(sx * 5.6 - .18, 4.6, Z0 + .32); o.rotation.z = .9; }], [CO(.2, .5, 6), 0xd82a2a, o => { o.position.set(sx * 5.6 + .18, 4.6, Z0 + .32); o.rotation.z = -.9; }]);
        baston(r, sx * 6.9, Z0 + .6, -sx, 2.2);
        r.push([CI(.1, .14, .5, 6), 0x5a3a1a, o => o.position.set(sx * 6.3, .25, Z0 + 1.4)], [CO(1.0, 1.2, 12), 0x1f6a30, o => o.position.set(sx * 6.3, 1.1, Z0 + 1.4)], [CO(.8, 1.1, 12), 0x2a7a3a, o => o.position.set(sx * 6.3, 1.9, Z0 + 1.4)], [CO(.55, .95, 12), 0x358a44, o => o.position.set(sx * 6.3, 2.65, Z0 + 1.4)], [gEstr(), 0xf6d060, o => { o.position.set(sx * 6.3, 3.35, Z0 + 1.4); o.scale.setScalar(.55); }]);
        for (let i = 0; i < 7; i++) { const a = i * 2.4, h = .8 + i * .3, rr = Math.max(.15, 1.0 - h * .33); r.push([EF(.09, 8, 6), [0xd82a2a, 0xf6d060, 0x3a70e0][i % 3], o => o.position.set(sx * 6.3 + Math.cos(a) * rr, h + .25, Z0 + 1.4 + Math.sin(a) * rr)]); }
        [[0xd83a3a, -.9, .5], [0x2a8a4a, -.2, .4], [0x3a6ad8, .5, .55]].forEach((q, i) => { const gx = sx * 4.9 + q[1] * .0, gz = Z0 + 1.0 + i * .5 * (sx > 0 ? 1 : -1) * 0; r.push([B(q[2], q[2] * .9, q[2]), q[0], o => { o.position.set(sx * (5.2 + i * .5), q[2] * .45, Z0 + 2.3 - i * .15); o.rotation.y = .3 * i; }], [B(q[2] * .14, q[2] * .93, q[2] * 1.02), 0xf0d060, o => { o.position.set(sx * (5.2 + i * .5), q[2] * .45, Z0 + 2.3 - i * .15); o.rotation.y = .3 * i; }]); }); });
      return r; };
    FI[1].orn = Z0 => { const r = [], C = FI[1].ac;
      for (let i = 0; i < 9; i++) { const x = -6.9 + i * 1.72 + (i > 4 ? 0 : 0), s = .5 + (i % 3) * .1; if (Math.abs(x) < 0) continue; r.push([gHuevo(), C[i % 4], o => { o.position.set(x, LED + .5 * s + .03, Z0 + .4); o.scale.setScalar(s); o.rotation.z = (i % 2 ? .1 : -.1); }], [TO(.38 * s, .035, 6, 14), C[(i + 2) % 4], o => { o.position.set(x, LED + .5 * s + .02, Z0 + .4); o.rotation.x = PI / 2; o.scale.set(1, 1, 1); }]); }
      gar(13, .85, .02, .98, (i, x, y, th) => r.push([gHuevo(), C[i % 4], o => { o.position.set(x, y + .02, Z0 + .6); o.scale.setScalar(.34); o.rotation.z = th - PI / 2; }]));
      for (let i = 0; i < 7; i++) { const x = (i - 3) * 1.9 + (i > 3 ? .6 : -.6) * (Math.abs(i - 3) > 0 ? 1 : 0); if (Math.abs(x) < 3.8) continue; r.push([CI(.012, .012, .9, 3), 0xe8e0c8, o => o.position.set(x, LED - .55, Z0 + .3)], [gHuevo(), C[i % 4], o => { o.position.set(x, LED - 1.2, Z0 + .3); o.scale.setScalar(.45); }]); }
      [-1, 1].forEach(sx => { for (let i = 0; i < 6; i++) { const x = sx * (4.3 + i * .4) + (i % 2) * .1, h = .7 + (i % 3) * .3; r.push([CI(.03, .03, h, 5), 0x3a9a3a, o => o.position.set(x, h / 2, Z0 + 1.0 + (i % 2) * .3)], [EF(.16, 10, 8), [0xff6a9a, 0xffe05a, 0xb88aff, 0xff9a5a, 0x8ad0ff, 0xff8ac0][i], o => { o.position.set(x, h + .08, Z0 + 1.0 + (i % 2) * .3); o.scale.set(1, .7, 1); }]); }
        const bx = sx * 6.5, bz = Z0 + 1.5; r.push([LA([[0, 0], [.48, 0], [.6, .45], [.66, .55], [0, .55]], 14), 0xb88a4a, o => o.position.set(bx, 0, bz)], [TO(.6, .04, 6, 20, PI), 0xb88a4a, o => { o.position.set(bx, .55, bz); o.rotation.set(0, 0, 0); }]); for (let i = 0; i < 5; i++) { const aa = i * 1.3; r.push([gHuevo(), C[i % 4], o => { o.position.set(bx + Math.cos(aa) * .22, .62, bz + Math.sin(aa) * .22); o.scale.setScalar(.34); o.rotation.set(Math.sin(aa) * .4, 0, Math.cos(aa) * .4); }]); } });
      return r; };
    FI[2].orn = Z0 => { const r = [], C = FI[2].ac;
      gar(13, .85, .02, .98, (i, x, y, th) => r.push([gCor(), C[i % 2], o => { o.position.set(x, y, Z0 + .62); o.scale.setScalar(.5 + (i % 2) * .22); o.rotation.z = (th - PI / 2) * .5; }]));
      for (let i = 0; i < 9; i++) { const x = -6.9 + i * 1.72, s = .55 + (i % 2) * .2; r.push([gCor(), C[i % 3 === 2 ? 2 : i % 2], o => { o.position.set(x, LED + .5 * s, Z0 + .4); o.scale.setScalar(s); o.rotation.z = (i % 2 ? .12 : -.12); }]); }
      [-1, 1].forEach(sx => { r.push([CI(.36, .44, .9, 12), 0xf2e8e0, o => o.position.set(sx * 6.4, .45, Z0 + 1.4)], [CI(.5, .4, .12, 12), 0xd8c8b8, o => o.position.set(sx * 6.4, .95, Z0 + 1.4)], [CI(.07, .07, 1.0, 6), 0x3a9a3a, o => o.position.set(sx * 6.4, 1.5, Z0 + 1.4)], [gCor(), 0xe02050, o => { o.position.set(sx * 6.4, 2.45, Z0 + 1.4); o.scale.setScalar(1.7); }], [gCor(), 0xff80b0, o => { o.position.set(sx * 6.4, 2.45, Z0 + 1.55); o.scale.setScalar(1.05); }]);
        for (let i = 0; i < 7; i++) { const a = i * .9; r.push([EF(.15, 10, 8), 0xc81848, o => { o.position.set(sx * 6.4 + Math.cos(a) * .6, 1.15 + Math.sin(a) * .1, Z0 + 1.4 + Math.sin(a) * .55); o.scale.set(1, .8, 1); }], [CO(.1, .2, 5), 0x3a9a3a, o => { o.position.set(sx * 6.4 + Math.cos(a) * .6 + .1, 1.0, Z0 + 1.4 + Math.sin(a) * .55); }]); }
        for (let i = 0; i < 5; i++) { const x = sx * (4.4 + i * .36), h = 1.2 + (i % 3) * .5; r.push([CI(.012, .012, h, 3), 0xf0e8e8, o => o.position.set(x, 8.0 - h / 2 + .05, Z0 + .3)], [gCor(), C[i % 2], o => { o.position.set(x, 8.0 - h, Z0 + .3); o.scale.setScalar(.38); }]); } });
      return r; };
    FI[3].orn = Z0 => { const r = [], RB = [0xe03030, 0xf08a20, 0xf0d830, 0x38b848, 0x30b8e0, 0x3a58e0, 0x9a48d0];
      RB.forEach((c, i) => { const pts = A0.cont(.95 + i * .115, 30, 0).map(p => V3(p[0], p[1], 0)); r.push([tubo(pts, .06, 5, 60), c, o => o.position.set(0, 0, Z0 + .22)]); });
      for (let i = 0; i < 8; i++) { const x = -7.0 + i * 2.0, c = [0x2aa03a, 0xf0c640][i % 2]; if (i % 2) r.push([CI(.2, .2, .05, 12), ORO, o => { o.position.set(x, LED + .2, Z0 + .5); o.rotation.x = PI / 2; }]); else for (let l = 0; l < 4; l++) r.push([gCor(), 0x2aa03a, o => { o.position.set(x + Math.sin(l * 1.57) * .26, LED + .45 + Math.cos(l * 1.57) * .26 - .1, Z0 + .5); o.scale.setScalar(.5); o.rotation.z = -l * 1.57 + PI; }]); }
      [-1, 1].forEach(sx => { const bx = sx * 6.5, bz = Z0 + 1.5; r.push([LA([[0, 0], [.5, 0], [.8, .4], [.85, .85], [.68, 1.1], [.75, 1.2], [0, 1.2]], 18), 0x16161c, o => o.position.set(bx, 0, bz)], [TO(.72, .07, 6, 18), 0x2a2a30, o => { o.position.set(bx, 1.1, bz); o.rotation.x = PI / 2; }]); for (let i = 0; i < 11; i++) { const a = i * 2.3, rr = Math.sqrt((i + .5) / 11) * .6; r.push([CI(.17, .17, .05, 10), ORO, o => { o.position.set(bx + Math.cos(a) * rr, 1.22 + (i % 3) * .03, bz + Math.sin(a) * rr); o.rotation.x = (i % 2) * .25; }]); }
        for (let q = 0; q < 2; q++) { const y = 3.0 + q * 1.7, x = sx * 5.6; for (let l = 0; l < 4; l++) r.push([gCor(), 0x2aa03a, o => { o.position.set(x + Math.sin(l * 1.57) * .34, y + Math.cos(l * 1.57) * .34, Z0 + .3); o.scale.setScalar(.64); o.rotation.z = -l * 1.57 + PI; }]); r.push([CI(.03, .03, .9, 5), 0x2a7a2a, o => { o.position.set(x, y - .8, Z0 + .26); }]); } });
      return r; };
    FI[4].orn = Z0 => { const r = [];
      gar(13, .85, .02, .98, (i, x, y, th) => r.push([gHoja(), [0xe8731a, 0xc8401a, 0xf0b830][i % 3], o => { o.position.set(x, y, Z0 + .62); o.scale.setScalar(.8 + (i % 2) * .3); o.rotation.z = th - PI / 2 + (i % 2 ? .4 : -.4); }]));
      for (let i = 0; i < 8; i++) { const x = -6.8 + i * 1.94, s = .4 + (i % 3) * .12; r.push([gCalab(), [0xe8861a, 0xf09a2a, 0xd0701a][i % 3], o => { o.position.set(x, LED + .55 * s * .8, Z0 + .4); o.scale.setScalar(s); o.rotation.y = i; }], [CI(.03, .04, .12, 5), 0x4a5a1c, o => o.position.set(x, LED + .55 * s * 1.6, Z0 + .4)]); }
      [-1, 1].forEach(sx => { for (let i = 0; i < 9; i++) { const a = (i - 4) * .13, x = sx * 6.3 + (i - 4) * .09; r.push([CI(.012, .02, 2.6 - Math.abs(i - 4) * .12, 4), 0xd8b050, o => { o.position.set(x, 1.4, Z0 + 1.3 + (i % 2) * .1); o.rotation.z = a; }], [EF(.07, 6, 5), 0xe8c860, o => o.position.set(x + Math.sin(-a) * 1.35, 2.7 - Math.abs(i - 4) * .1, Z0 + 1.3 + (i % 2) * .1)]); }
        r.push([CI(.7, .7, .85, 14), 0xd8b04a, o => { o.position.set(sx * 5.4, .42, Z0 + 2.0); o.rotation.z = PI / 2; o.rotation.y = .3; }], [gCalab(), 0xe8861a, o => { o.position.set(sx * 5.4, 1.2, Z0 + 2.0); o.scale.setScalar(1.3); }], [CI(.05, .07, .2, 6), 0x4a5a1c, o => o.position.set(sx * 5.4, 1.78, Z0 + 2.0)]); });
      return r; };
    FI[5].orn = Z0 => { const r = [];
      [-1, 1].forEach(sx => { [[0, 2.6, 0xe03030], [.75, 2.1, 0x3a60e0], [-.7, 1.7, 0xf0c640]].forEach((q, i) => { const x = sx * 6.3 + q[0], h = q[1], z0 = Z0 + 1.2 + i * .1; r.push([CI(.17, .17, h, 12), q[2], o => o.position.set(x, h / 2 + .1, z0)], [CO(.17, .5, 12), 0xf4f4f4, o => o.position.set(x, h + .35, z0)], [CI(.2, .2, .08, 12), ORO, o => o.position.set(x, h * .7, z0)]); for (let f = 0; f < 3; f++) { const a = f / 3 * TAU; r.push([B(.04, .4, .26), 0xf4f4f4, o => { o.position.set(x + Math.cos(a) * .2, .4, z0 + Math.sin(a) * .2); o.rotation.y = -a; }]); } r.push([CI(.01, .01, 1.0, 3), 0x8a6a3a, o => o.position.set(x, .0, z0)]); });
        for (let i = 0; i < 5; i++) { const x = sx * (4.0 + i * .7), len = 1.2 + (i % 3) * .5; r.push([B(.07, len, .01), [0xe03030, 0x3a60e0, 0xf6d060][i % 3], o => { o.position.set(x, 8.0 - len / 2 + .05, Z0 + .3); o.rotation.z = Math.sin(i) * .08; }], [gEstr(), 0xf6d060, o => { o.position.set(x, 8.0 - len, Z0 + .3); o.scale.setScalar(.3); }]); } });
      gar(14, .85, .02, .98, (i, x, y, th) => r.push([gEstr(), [0xf6d060, 0xe03030, 0x3a70ff][i % 3], o => { o.position.set(x, y, Z0 + .6); o.scale.setScalar(.34 + (i % 2) * .12); o.rotation.z = th - PI / 2; }]));
      for (let i = 0; i < 8; i++) { const x = -6.8 + i * 1.94; r.push([gEstr(), [0xf6d060, 0xe03030, 0x3a70ff, 0xf6d060][i % 4], o => { o.position.set(x, LED + .35, Z0 + .4); o.scale.setScalar(.5 + (i % 2) * .2); o.rotation.z = (i % 2 ? .15 : -.15); }]); }
      return r; };
    /* ---- el interior de cada túnel, pintado con los motivos de su fiesta (baldosa de 2 m) ---- */
    const paredT = k => lienzo(256, 256, (x, w) => { const hh = (cx, cy, s, c) => { x.save(); x.translate(cx, cy); x.fillStyle = c; corazon(x, s); x.restore(); };
      if (k === 0) { x.fillStyle = '#1a2c66'; x.fillRect(0, 0, w, w); x.strokeStyle = '#2a4488'; x.lineWidth = 3; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 32 + 16, 0); x.lineTo(i * 32 + 16, w); x.stroke(); } [[64, 64], [192, 192], [192, 64], [64, 192]].forEach((q, j) => { x.save(); x.translate(q[0], q[1]); x.scale(.22, .22); x.rotate(j * .3); GL.copo(x, 100); x.restore(); }); x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc((i * 97) % 256, (i * 61) % 256, 2, 0, TAU); x.fill(); } }
      else if (k === 1) { x.fillStyle = '#c8b27a'; x.fillRect(0, 0, w, w); ['#e888b8', '#80c0e8', '#b498e0', '#90d088'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * 64 + 8, 0, 48, w); }); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(i * 64 + 32, j * 32 + 16 + (i % 2) * 16, 6, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 124, w, 8); }
      else if (k === 2) { x.fillStyle = '#6a1636'; x.fillRect(0, 0, w, w); [[64, 64, '#ff7aa8'], [192, 64, '#ffd0e0'], [64, 192, '#ffd0e0'], [192, 192, '#ff7aa8']].forEach(q => hh(q[0], 256 - q[1], 34, q[2])); x.fillStyle = 'rgba(255,224,160,.5)'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((i * 53) % 256, (i * 89) % 256, 3, 0, TAU); x.fill(); } }
      else if (k === 3) { x.fillStyle = '#0c4020'; x.fillRect(0, 0, w, w); [[64, 64], [192, 192], [192, 64], [64, 192]].forEach(q => { x.fillStyle = '#34c04c'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(q[0] + Math.cos(i * 2.09 - 1.57) * 16, q[1] + Math.sin(i * 2.09 - 1.57) * 16, 15, 0, TAU); x.fill(); } x.fillStyle = '#e8c040'; x.beginPath(); x.arc(q[0] + 56 - 112 * (q[0] > 100), q[1] + 56 - 112 * (q[1] > 100), 8, 0, TAU); x.fill(); }); x.strokeStyle = 'rgba(232,192,64,.5)'; x.lineWidth = 4; x.strokeRect(2, 2, 252, 252); }
      else if (k === 4) { x.fillStyle = '#6a3c16'; x.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#7a4820' : '#5a3010'; x.fillRect(0, i * 32, w, 30); } [[60, 70, '#f08a1a'], [190, 150, '#d0441a'], [120, 220, '#f0c030'], [200, 30, '#e8731a']].forEach((q, j) => { x.save(); x.translate(q[0], q[1]); x.rotate(j * 1.3); x.scale(.2, .2); GL.hoja(x, 100); x.restore(); }); }
      else { x.fillStyle = '#0a1040'; x.fillRect(0, 0, w, w); [[64, 64, '#ff6a6a'], [192, 192, '#6ab0ff'], [192, 64, '#ffd860'], [64, 192, '#ff80e0']].forEach(q => { x.strokeStyle = q[2]; x.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(q[0] + Math.cos(a) * 6, q[1] + Math.sin(a) * 6); x.lineTo(q[0] + Math.cos(a) * (i % 2 ? 14 : 24), q[1] + Math.sin(a) * (i % 2 ? 14 : 24)); x.stroke(); } }); x.fillStyle = '#ffe9a0'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc((i * 71) % 256, (i * 47) % 256, 1.8, 0, TAU); x.fill(); } } }, { rep: 1 });
    const sc = (c, m) => c.isColor ? c.clone().multiplyScalar(m) : new T.Color(c).multiplyScalar(m).getHex(), tcol = h => new T.Color(.1, .08, .105).lerp(new T.Color(h).convertSRGBToLinear().multiplyScalar(.5), .08);
    /* ---- la fachada gótica de un tramo del muro: sillería con el hueco ojival, tres molduras, cuspas, cornisa-alféizar, zócalo y dos lancetas con vidriera ---- */
    const fachada = (zw, tc, pz, og, vi, vc) => { const tcL = sc(tc, 5), tcD = sc(tc, .7), cx2 = [-1, 1].map(s => s * 5.0), WA = arco(.8, 12.6, 1.3);
      const mu = sh2([[-8.1, -.3], [8.1, -.3], [8.1, YB], [-8.1, YB]]); mu.holes.push(sh2h(A0.cont(0, 28, -.1))); cx2.forEach(cx => mu.holes.push(sh2h(WA.cont(0, 14, 9.0).map(p => [p[0] + cx, p[1]]))));
      pz.push([new T.ExtrudeGeometry(mu, { depth: 1.2, bevelEnabled: false, curveSegments: 1 }), tc, o => o.position.set(0, 0, zw - 1.2), { uv: 2.6 }]);
      const ani = (o0, o1, dep) => { const s = sh2(A0.cont(o1, 28, -.3)); s.holes.push(sh2h(A0.cont(o0, 28, -.1))); return new T.ExtrudeGeometry(s, { depth: dep, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 1, curveSegments: 1 }); };
      pz.push([ani(0, .4, .5), tcL, o => o.position.z = zw, { uv: 2.6 }], [ani(.4, .7, .28), tc, o => o.position.z = zw, { uv: 2.6 }]); og.push([ani(.7, .8, .36), 0xc9a24a, o => o.position.z = zw], [B(16.4, .07, .1), 0xc9a24a, o => o.position.set(0, 8.17, zw + .66)], [B(16.4, .07, .1), 0xc9a24a, o => o.position.set(0, 8.78, zw + .78)], [B(16.2, .06, .08), 0xc9a24a, o => o.position.set(0, 14.6, zw + .3)]); [-1, 1].forEach(sx => og.push([B(4.5, .06, .08), 0xc9a24a, o => o.position.set(sx * 5.9, 1.45, zw + .31)]));
      for (let s = 0; s < 2; s++) for (let j = 1; j <= 5; j++) { const u = s ? 1 - j * .085 : j * .085, p = A0.pt(u, -.24); pz.push([CO(.17, .46, 6), tcL, o => { o.position.set(p[0], p[1], zw + .12); o.rotation.z = p[2] + PI / 2; o.scale.set(1, 1, .45); }]); }
      pz.push([B(16.3, .5, .9), tcL, o => o.position.set(0, 8.45, zw + .25), { uv: 1.6 }], [B(16.4, .1, .95), tc, o => o.position.set(0, 8.75, zw + .27), { uv: 1.6 }], [B(16.4, .1, .8), tc, o => o.position.set(0, 8.15, zw + .2), { uv: 1.6 }], [B(6.2, .1, 1.2), tcD, o => o.position.set(0, .05, zw + .5), { uv: 1.6 }]);
      for (let i = 0; i < 12; i++) { const x = (i < 6 ? -1 : 1) * (3.6 + (i % 6) * .8); pz.push([B(.34, .34, .46), tcD, o => o.position.set(x, 7.98, zw + .2), { uv: 1.2 }]); }
      [-1, 1].forEach(sx => pz.push([B(4.4, 1.3, .18), tcD, o => o.position.set(sx * 5.9, .65, zw + .09), { uv: 1.6 }], [B(4.5, .14, .3), tcL, o => o.position.set(sx * 5.9, 1.37, zw + .15), { uv: 1.6 }]));
      cx2.forEach(cx => { vi.push([new T.ShapeGeometry(sh2(WA.cont(0, 14, 9.0)), 12), vc, o => o.position.set(cx, 0, zw - .6), { uv: .8 }]);
        const s = sh2(WA.cont(.24, 14, 8.76)); s.holes.push(sh2h(WA.cont(0, 14, 9.0))); pz.push([new T.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false, curveSegments: 1 }), tcL, o => o.position.set(cx, 0, zw - .04), { uv: 1.6 }]);
        og.push([B(.05, 4.5, .06), ORO, o => o.position.set(cx, 11.25, zw - .5)], [B(1.6, .05, .06), ORO, o => o.position.set(cx, 10.4, zw - .5)], [B(1.6, .05, .06), ORO, o => o.position.set(cx, 11.9, zw - .5)], [TO(.36, .03, 6, 16), ORO, o => o.position.set(cx, 13.0, zw - .5)]); }); };
    /* escena pintada de lo que se ve por cada puerta (se funde con el efecto animado del portal) */
    const escena = k => lienzo(256, 384, (x, w, h) => { const f = FI[k], r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(11 + k), cI = c => '#' + ('000000' + c.toString(16)).slice(-6);
      x.clearRect(0, 0, w, h); const sky = x.createLinearGradient(0, 0, 0, h * .7); const SK = [['#0c1a50', '#3a6ac0'], ['#4aa8f0', '#fff0f8'], ['#4a0a30', '#e0508a'], ['#2a7ad8', '#d8f0ff'], ['#e06a1a', '#ffc860'], ['#0a1048', '#8a3a7a']][k]; sky.addColorStop(0, SK[0]); sky.addColorStop(1, SK[1]); x.globalAlpha = (k === 5 || k === 1) ? 1 : .55; x.fillStyle = sky; x.fillRect(0, 0, w, h); x.globalAlpha = 1;
      const col = (y, c0, c1, ff) => { x.fillStyle = c0; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 32; i++) x.lineTo(i * w / 32, y + ff(i / 32)); x.lineTo(w, h); x.fill(); };
      if (k === 0) { x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { x.globalAlpha = .5 + r() * .5; x.fillRect(r() * w, r() * h * .55, 1.5, 1.5); } x.globalAlpha = 1; col(h * .66, '#e8f0ff', 0, u => Math.sin(u * 7) * 9); for (let i = 0; i < 7; i++) { const px = 20 + i * 36 + r() * 12, ph = 40 + r() * 50; x.fillStyle = '#1a5a3a'; x.beginPath(); x.moveTo(px - 16, h * .7); x.lineTo(px, h * .7 - ph); x.lineTo(px + 16, h * .7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(px - 9, h * .7 - ph * .5); x.lineTo(px, h * .7 - ph); x.lineTo(px + 9, h * .7 - ph * .5); x.fill(); }
        x.fillStyle = '#7a3a22'; x.fillRect(150, h * .58, 70, 50); x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(140, h * .58); x.lineTo(185, h * .58 - 40); x.lineTo(230, h * .58); x.fill(); x.fillStyle = '#ffd070'; x.fillRect(165, h * .58 + 12, 14, 16); x.fillRect(192, h * .58 + 12, 14, 16);
        x.fillStyle = '#d83a3a'; x.beginPath(); x.moveTo(40, 70); x.lineTo(70, 60); x.lineTo(80, 70); x.lineTo(40, 76); x.fill(); x.fillStyle = '#f0c040'; x.beginPath(); x.arc(92, 70, 3, 0, TAU); x.fill(); }
      else if (k === 1) { x.fillStyle = '#fff6b0'; x.shadowColor = '#fff6b0'; x.shadowBlur = 26; x.beginPath(); x.arc(196, 62, 22, 0, TAU); x.fill(); x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.95)'; [[70, 50, 18], [96, 80, 14]].forEach(q => { x.beginPath(); x.arc(q[0], q[1], q[2], 0, TAU); x.arc(q[0] + 20, q[1] + 5, q[2] * .8, 0, TAU); x.arc(q[0] - 18, q[1] + 6, q[2] * .7, 0, TAU); x.fill(); });
        col(h * .5, '#8ad878', 0, u => Math.sin(u * 4 + 1) * 26); col(h * .6, '#4cbc54', 0, u => Math.sin(u * 6 + 3) * 16); col(h * .72, '#2f9c42', 0, u => Math.sin(u * 5) * 9); const C = ['#ff7ab8', '#5ac8ff', '#ffe04a', '#b890ff', '#7ae06a'];
        for (let i = 0; i < 46; i++) { x.fillStyle = ['#fff', '#ffe04a', '#ff9ac8', '#c8a8ff'][i % 4]; x.beginPath(); x.arc(r() * w, h * .56 + r() * h * .42, 2.6, 0, TAU); x.fill(); }
        const huevo = (cx, cy, s, c, d) => { x.save(); x.translate(cx, cy); x.beginPath(); x.moveTo(0, -s * 1.3); x.bezierCurveTo(s * 1.0, -s * 1.1, s * 1.05, s * .9, 0, s); x.bezierCurveTo(-s * 1.05, s * .9, -s * 1.0, -s * 1.1, 0, -s * 1.3); x.closePath(); x.save(); x.clip(); x.fillStyle = c; x.fillRect(-s * 1.2, -s * 1.4, s * 2.4, s * 2.6); x.fillStyle = '#fff'; x.fillRect(-s * 1.2, -s * .3, s * 2.4, s * .28); x.fillStyle = d; for (let k2 = 0; k2 < 6; k2++) { x.beginPath(); x.arc(-s + k2 * s * .4, s * .35, s * .1, 0, TAU); x.fill(); } x.beginPath(); x.moveTo(-s * 1.2, -s * .75); for (let k2 = 0; k2 <= 8; k2++) x.lineTo(-s * 1.2 + k2 * s * .3, -s * .75 + (k2 % 2 ? s * .18 : -s * .1)); x.lineTo(s * 1.2, -s * .5); x.lineTo(-s * 1.2, -s * .5); x.fill(); x.restore(); x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 2; x.stroke(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-s * .4, -s * .4, s * .12, s * .3, .4, 0, TAU); x.fill(); x.restore(); };
        const cone = (cx, cy, s) => { x.save(); x.translate(cx, cy); x.fillStyle = '#fbf6ee'; x.beginPath(); x.ellipse(0, 0, s * .8, s * .72, 0, 0, TAU); x.fill(); x.beginPath(); x.arc(s * .1, -s * 1.0, s * .52, 0, TAU); x.fill(); [-1, 1].forEach(sg => { x.beginPath(); x.ellipse(s * (.1 + sg * .24), -s * 2.0, s * .17, s * .72, sg * .12, 0, TAU); x.fill(); x.fillStyle = '#ffb0c8'; x.beginPath(); x.ellipse(s * (.1 + sg * .24), -s * 1.96, s * .08, s * .5, sg * .12, 0, TAU); x.fill(); x.fillStyle = '#fbf6ee'; }); x.beginPath(); x.arc(-s * .85, s * .15, s * .24, 0, TAU); x.fill(); x.fillStyle = '#2a2030'; x.beginPath(); x.arc(s * -.05, -s * 1.08, s * .07, 0, TAU); x.arc(s * .27, -s * 1.08, s * .07, 0, TAU); x.fill(); x.fillStyle = '#ff90b0'; x.beginPath(); x.arc(s * .1, -s * .9, s * .08, 0, TAU); x.fill(); x.restore(); };
        huevo(62, h * .66, 26, '#ff7ab8', '#fff'); huevo(206, h * .72, 22, '#5ac8ff', '#ffe04a'); huevo(150, h * .88, 30, '#ffe04a', '#ff7ab8'); huevo(40, h * .92, 20, '#b890ff', '#fff'); huevo(228, h * .96, 18, '#8ae07a', '#fff');
        cone(112, h * .7, 15); cone(176, h * .8, 20); cone(88, h * .94, 24);
        x.fillStyle = '#c8924a'; x.beginPath(); x.ellipse(214, h * .84, 20, 10, 0, 0, PI); x.fill(); x.strokeStyle = '#a8722a'; x.lineWidth = 3; x.beginPath(); x.arc(214, h * .84, 20, PI, TAU); x.stroke(); }
      else if (k === 2) { col(h * .7, '#7a1a4a', 0, u => Math.sin(u * 6) * 8); for (let i = 0; i < 12; i++) { x.fillStyle = ['#ff6aa0', '#ffd0e0', '#ff4a80'][i % 3]; x.save(); x.translate(20 + r() * 220, 30 + r() * 280); const s = 10 + r() * 22; x.scale(s / 10, s / 10); x.beginPath(); x.moveTo(0, 8); x.bezierCurveTo(-14, -2, -10, -14, 0, -6); x.bezierCurveTo(10, -14, 14, -2, 0, 8); x.fill(); x.restore(); }
        x.strokeStyle = '#ffe0f0'; x.lineWidth = 8; x.beginPath(); x.arc(128, h * .6, 70, PI, TAU); x.stroke(); x.strokeStyle = '#ff5a90'; x.lineWidth = 4; x.stroke(); }
      else if (k === 3) { col(h * .66, '#3aa84a', 0, u => Math.sin(u * 4) * 14); const RB = ['#e03030', '#f08a20', '#f0d830', '#38b848', '#30b8e0', '#3a58e0', '#9a48d0']; RB.forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 9; x.beginPath(); x.arc(128, h * .64, 110 - i * 9, PI, TAU); x.stroke(); }); x.fillStyle = '#16161c'; x.beginPath(); x.ellipse(200, h * .7, 26, 20, 0, 0, TAU); x.fill(); x.fillStyle = '#f0c640'; x.beginPath(); x.ellipse(200, h * .7 - 12, 22, 7, 0, 0, TAU); x.fill();
        x.fillStyle = '#1a8a2a'; for (let i = 0; i < 9; i++) { const px = 20 + r() * 200, py = h * .74 + r() * 80; for (let l = 0; l < 3; l++) { x.beginPath(); x.arc(px + Math.cos(l * 2.1) * 6, py + Math.sin(l * 2.1) * 6, 6, 0, TAU); x.fill(); } } }
      else if (k === 4) { const hz = h * .62, rr = (a, b) => a + r() * (b - a); x.globalAlpha = 1; const sk = x.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#2a1450'); sk.addColorStop(.35, '#a8381e'); sk.addColorStop(.75, '#f08a22'); sk.addColorStop(1, '#ffd070'); x.fillStyle = sk; x.fillRect(0, 0, w, h);
        x.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { x.globalAlpha = .3 + r() * .6; x.fillRect(r() * w, r() * hz * .4, 1.4, 1.4); } x.globalAlpha = 1;
        /* la luna llena de cosecha, enorme y dorada, con su halo */
        const mx = 168, my = 112, mr = 50, hg = x.createRadialGradient(mx, my, mr * .6, mx, my, mr * 2.4); hg.addColorStop(0, 'rgba(255,220,120,.65)'); hg.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = hg; x.fillRect(0, 0, w, hz); x.fillStyle = '#ffe9a0'; x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.fill(); x.fillStyle = 'rgba(214,150,60,.35)'; [[-.3, -.25, .22], [.28, .1, .17], [-.1, .38, .13], [.1, -.5, .1]].forEach(q => { x.beginPath(); x.arc(mx + q[0] * mr, my + q[1] * mr, q[2] * mr, 0, TAU); x.fill(); });
        x.fillStyle = '#1c0a24'; x.beginPath(); x.moveTo(0, hz); for (let i = 0; i <= 16; i++) x.lineTo(i * w / 16, hz - 22 - Math.sin(i * 1.3) * 12 - (i % 3) * 5); x.lineTo(w, hz); x.fill();
        /* granja lejana con ventanas encendidas y un árbol retorcido */
        x.fillStyle = '#12061a'; x.fillRect(190, hz - 40, 36, 26); x.beginPath(); x.moveTo(184, hz - 40); x.lineTo(208, hz - 62); x.lineTo(232, hz - 40); x.fill(); x.fillStyle = '#ffc860'; x.fillRect(196, hz - 34, 6, 7); x.fillRect(210, hz - 34, 6, 7);
        x.strokeStyle = '#12061a'; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(26, hz); x.lineTo(30, hz - 60); x.stroke(); x.lineWidth = 3; [[30, hz - 40, 6, hz - 66], [30, hz - 50, 52, hz - 80], [29, hz - 60, 18, hz - 92], [30, hz - 58, 44, hz - 100]].forEach(q => { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); }); x.fillStyle = '#ff9a2a'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(rr(4, 56), hz - rr(56, 100), 2.6, 0, TAU); x.fill(); }
        /* el campo de trigo dorado: suelo y filas de espigas en perspectiva */
        const gf = x.createLinearGradient(0, hz, 0, h); gf.addColorStop(0, '#e8b238'); gf.addColorStop(1, '#a8661a'); x.fillStyle = gf; x.fillRect(0, hz - 1, w, h - hz + 1);
        const sp = []; for (let i = 0; i < 360; i++) sp.push([rr(-6, w + 6), hz + 4 + Math.pow(r(), 1.5) * (h - hz - 4)]); sp.sort((a, b) => a[1] - b[1]);
        sp.forEach(q => { const u = (q[1] - hz) / (h - hz), hh = 10 + u * 34, lean = rr(-.15, .15) * (.4 + u); x.strokeStyle = u < .3 ? '#c8922a' : '#e0a830'; x.lineWidth = .8 + u * 1.6; x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + lean * hh, q[1] - hh); x.stroke(); x.fillStyle = r() < .5 ? '#ffd860' : '#f6c040'; x.save(); x.translate(q[0] + lean * hh, q[1] - hh); x.rotate(lean); x.beginPath(); x.ellipse(0, -hh * .12, 1.6 + u * 2.4, 4 + u * 9, 0, 0, TAU); x.fill(); x.restore(); });
        /* un espantapájaros con sombrero, camisa de cuadros y paja */
        { const sx = 66, sy = h * .86, S = 1.25; x.save(); x.translate(sx, sy); x.scale(S, S); x.strokeStyle = '#6a4218'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 10); x.lineTo(0, -74); x.moveTo(-38, -46); x.lineTo(38, -46); x.stroke();
          x.fillStyle = '#c04a2a'; x.fillRect(-17, -58, 34, 38); x.strokeStyle = '#7a2a14'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(-17 + i * 11, -58); x.lineTo(-17 + i * 11, -20); x.moveTo(-17, -58 + i * 10); x.lineTo(17, -58 + i * 10); x.stroke(); }
          x.strokeStyle = '#f0c850'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { [[-38, -46], [38, -46], [-10, -20], [10, -20]].forEach(q => { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + (r() - .5) * 14 + (q[0] < 0 ? -4 : 4) * (q[1] === -46), q[1] + 7 + r() * 8); x.stroke(); }); }
          x.fillStyle = '#d8b878'; x.beginPath(); x.arc(0, -72, 14, 0, TAU); x.fill(); x.fillStyle = '#2a1408'; x.beginPath(); x.arc(-5, -74, 2.4, 0, TAU); x.arc(5, -74, 2.4, 0, TAU); x.fill(); x.fillRect(-6, -67, 12, 1.8); x.strokeStyle = '#6a4218'; x.lineWidth = 1.4; for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * 3, -68); x.lineTo(i * 3, -65); x.stroke(); }
          x.fillStyle = '#3a2a5a'; x.beginPath(); x.ellipse(0, -83, 24, 5, 0, 0, TAU); x.fill(); x.fillRect(-12, -102, 24, 20); x.fillStyle = '#e8731a'; x.fillRect(-12, -88, 24, 5); x.restore(); }
        /* calabazas con costillas y rabito, fardos y un candil */
        const cal = (cx, cy, s, c) => { x.save(); x.translate(cx, cy); x.fillStyle = 'rgba(40,14,0,.35)'; x.beginPath(); x.ellipse(0, s * .8, s * 1.25, s * .3, 0, 0, TAU); x.fill(); x.fillStyle = c; x.strokeStyle = 'rgba(110,40,0,.6)'; x.lineWidth = 1.4; [-.7, 0, .7].forEach(o => { x.beginPath(); x.ellipse(s * o, 0, s * (.62 - Math.abs(o) * .25), s * .86, 0, 0, TAU); x.fill(); x.stroke(); }); x.fillStyle = 'rgba(255,230,150,.35)'; x.beginPath(); x.ellipse(-s * .35, -s * .35, s * .16, s * .3, .5, 0, TAU); x.fill(); x.fillStyle = '#4a5a1c'; x.fillRect(-s * .08, -s * 1.15, s * .16, s * .32); x.restore(); };
        const bale = (bx, by, bw, bh) => { x.fillStyle = '#d8a63a'; x.fillRect(bx, by, bw, bh); x.fillStyle = '#b8801e'; for (let i = 0; i < 7; i++) x.fillRect(bx + 2, by + 3 + i * bh / 7, bw - 4, 1.4); x.fillStyle = '#7a4a14'; x.fillRect(bx + bw * .28, by, 3, bh); x.fillRect(bx + bw * .68, by, 3, bh); };
        bale(150, h * .72, 52, 28); bale(176, h * .72 - 22, 44, 24);
        cal(224, h * .76, 13, '#f08a1c'); cal(118, h * .8, 15, '#e8731a'); cal(200, h * .9, 22, '#ee7e16'); cal(32, h * .95, 20, '#f59a28'); cal(130, h * .96, 17, '#e06a14'); cal(90, h * .74, 9, '#f09a2a');
        x.fillStyle = '#ffe9a0'; for (let i = 0; i < 18; i++) { x.globalAlpha = .4 + r() * .6; x.beginPath(); x.arc(rr(0, w), rr(hz - 30, h * .9), 1.3 + r() * 1.2, 0, TAU); x.fill(); } x.globalAlpha = 1; }
      else { const g2 = x.createLinearGradient(0, h * .45, 0, h * .72); g2.addColorStop(0, 'rgba(255,120,60,0)'); g2.addColorStop(1, 'rgba(255,120,60,.45)'); x.fillStyle = g2; x.fillRect(0, h * .45, w, h * .3); x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { x.globalAlpha = .4 + r() * .6; x.fillRect(r() * w, r() * h * .5, 1.6, 1.6); } x.globalAlpha = 1;
        const est = (cx, cy, R, c1, c2) => { x.save(); x.translate(cx, cy); x.shadowColor = c1; x.shadowBlur = 18; x.lineCap = 'round'; const N = 22; for (let i = 0; i < N; i++) { const a = i / N * TAU, R2 = R * (i % 2 ? .72 : 1); x.strokeStyle = i % 2 ? c2 : c1; x.lineWidth = 3.4; x.beginPath(); x.moveTo(Math.cos(a) * R * .22, Math.sin(a) * R * .22); x.lineTo(Math.cos(a) * R2, Math.sin(a) * R2); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(Math.cos(a) * (R2 + 6), Math.sin(a) * (R2 + 6) + 3, 3, 0, TAU); x.fill(); x.fillStyle = i % 2 ? c1 : c2; x.beginPath(); x.arc(Math.cos(a) * (R2 + 14), Math.sin(a) * (R2 + 14) + 9, 2.2, 0, TAU); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, R * .16, 0, TAU); x.fill(); x.restore(); };
        est(80, 100, 58, '#ff5a5a', '#ffd860'); est(184, 66, 46, '#5ab0ff', '#ffffff'); est(138, 168, 40, '#ff8ae8', '#ffe880'); est(52, 214, 28, '#7aff9a', '#ffffff');
        x.strokeStyle = '#ffd890'; x.lineWidth = 3; [[210, 250, 222, 140], [20, 270, 28, 230]].forEach(q => { x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[2], q[3]); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(q[2], q[3], 4, 0, TAU); x.fill(); });
        x.fillStyle = '#0c0c30'; for (let i = 0; i < 10; i++) { const bw = 20 + r() * 14, bh = 50 + r() * 70; x.fillRect(i * 26 - 4, h * .7 - bh, bw, bh + h * .4); x.fillStyle = '#ffd070'; for (let q = 0; q < 7; q++) x.fillRect(i * 26 + r() * 12, h * .7 - bh + 8 + r() * bh * .8, 3, 4); x.fillStyle = '#0c0c30'; }
        x.fillStyle = '#1a1a4a'; x.fillRect(0, h * .84, w, h * .2); x.fillStyle = 'rgba(255,200,120,.35)'; for (let i = 0; i < 20; i++) x.fillRect(r() * w, h * .85 + r() * h * .14, 10 + r() * 14, 2); }
      x.fillStyle = 'rgba(0,0,0,.0)'; });
    /* ---- el túnel de cada puerta y la puerta misma ---- */
    const puerta = k => { const f = FI[k], a = HALL.ang(k), g = new T.Group(), p0 = pol(a, RP); g.position.copy(p0); g.rotation.y = cara(a); z.g.add(g); g.updateMatrixWorld(true); const ZF = 6, ZT = ZW - 1.2, pz = [], og = [], vi = [], wld = G => G.applyMatrix4(g.matrixWorld), lc = new T.Color(f.l[0], f.l[1], f.l[2]);
      fachada(ZW, tcol(f.t), pz, og, vi, sc(f.p[1], .85));
      HS.pi.push(wld(une(pz))); HS.or.push(wld(une(og))); HS.vi.push(wld(une(vi))); if (f.orn) HS.ad.push(wld(une(f.orn(ZW))));
      /* el túnel: bóveda ojival, costillas de oro y filos de luz */
      const prof = A0.cont(0, 28, 0), LN = [0], PP = [], UU = [], II = []; for (let i = 1; i < prof.length; i++) LN.push(LN[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
      prof.forEach((p, i) => { PP.push(p[0], p[1], 0, p[0], p[1], ZT); UU.push(LN[i] / 2, 0, LN[i] / 2, ZT / 2); if (i) { const b = i * 2, c = b - 2; II.push(c, c + 1, b, b, c + 1, b + 1); } });
      const rg_ = new T.BufferGeometry(); rg_.setAttribute('position', new T.BufferAttribute(new Float32Array(PP), 3)); rg_.setAttribute('uv', new T.BufferAttribute(new Float32Array(UU), 2)); rg_.setIndex(II); rg_.computeVertexNormals();
      const tr = [[B(.07, .07, ZF), lc, o => o.position.set(-2.5, 1.0, ZF / 2)], [B(.07, .07, ZF), lc, o => o.position.set(2.5, 1.0, ZF / 2)], [B(.07, .07, ZF), lc, o => o.position.set(0, A0.ap - .1, ZF / 2)], [B(5.6, .1, ZF + .5), new T.Color(f.l[0] * .3, f.l[1] * .3, f.l[2] * .3), o => o.position.set(0, -.02, ZF / 2 - .2)]];
      /* v52.54 · sin los cuatro arcos de oro cruzados: el túnel es una bóveda continua */
      const tT = paredT(k); tT.repeat.set(1, 1); g.add(new T.Mesh(une([[rg_, 0xffffff]]), new T.MeshStandardMaterial({ map: tT, roughness: .75, side: T.DoubleSide, vertexColors: true, emissive: lc, emissiveIntensity: .14 }))); g.add(new T.Mesh(une(tr), new T.MeshBasicMaterial({ vertexColors: true })));
      for (let i = 0; i < 4; i++) { const zz = .8 + i * 1.5; halo(z, ...g.localToWorld(V3(-2.3, 2.4, zz)).toArray(), 1.3, f.l.map(v => v * .8), true); halo(z, ...g.localToWorld(V3(2.3, 2.4, zz)).toArray(), 1.3, f.l.map(v => v * .8), true); }
      /* la superficie del portal */
      const U1 = { uT, uK: { value: 0 }, uM: { value: k }, uDim: { value: 0 }, uA: { value: lin(f.p[0]) }, uB: { value: lin(f.p[1]) }, uC: { value: lin(f.p[2]) }, uS: { value: escena(k) } }, sg = new T.ShapeGeometry(sh2(A0.cont(0, 28, 0)), 24), sm = new T.ShaderMaterial({ uniforms: U1, vertexShader: vsh, fragmentShader: fsh, side: T.DoubleSide, fog: false }), sp = new T.Mesh(sg, sm); sp.position.z = .02; g.add(sp); tira(sg); tira(sm);
      g.add(new T.Mesh(une([[B(6.6, 8.4, .5), 0x08040e, o => o.position.set(0, 4.2, -.3)]]), mat({ vcol: true, rough: 1 })));
      /* v52.7 · LA PUERTA CERRADA: dos hojas de madera tallada con el nombre y el emblema de la fiesta; se abren hacia dentro al elegirla */
      { const AW = A0.aw + .06, AP = A0.ap + .04, ZD = ZT + .08, W2 = 768, H2 = 1050, nom = nomK(k), em = medallon(k).image, ra = (sd0 => () => (sd0 = (sd0 * 16807) % 2147483647) / 2147483647)(31 + k * 7);
        const tD = lienzo(W2, H2, (x, w, h) => { x.fillStyle = '#4a2f1a'; x.fillRect(0, 0, w, h); const nT = 14; for (let i = 0; i < nT; i++) { const bx = i / nT * w, c = 52 + Math.floor(ra() * 26); x.fillStyle = 'rgb(' + (c + 38) + ',' + (c + 12) + ',' + (c - 20) + ')'; x.fillRect(bx, 0, w / nT, h); for (let j = 0; j < 22; j++) { x.strokeStyle = 'rgba(30,14,4,' + (.08 + ra() * .14) + ')'; x.lineWidth = 1 + ra() * 2; const yy = ra() * h; x.beginPath(); x.moveTo(bx + ra() * w / nT, yy); x.bezierCurveTo(bx + ra() * w / nT, yy + 40, bx + ra() * w / nT, yy + 90, bx + ra() * w / nT, yy + 160); x.stroke(); } x.fillStyle = 'rgba(12,6,2,.8)'; x.fillRect(bx - 2, 0, 4, h); }
          [.1, .72, .92].forEach(fy => { const yy = h * fy; x.fillStyle = '#26211f'; x.fillRect(0, yy - 22, w, 44); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, yy - 22, w, 4); for (let i = 0; i < 12; i++) { x.fillStyle = '#6a625a'; x.beginPath(); x.arc(30 + i * 62, yy, 7, 0, TAU); x.fill(); } });
          x.fillStyle = 'rgba(8,4,1,.9)'; x.fillRect(w / 2 - 3, 0, 6, h);
          const ex = w / 2, ey = h * .27, er = 138; x.save(); x.beginPath(); x.arc(ex, ey, er, 0, TAU); x.clip(); x.drawImage(em, ex - er, ey - er, er * 2, er * 2); x.restore(); x.lineWidth = 14; x.strokeStyle = '#b8892f'; x.beginPath(); x.arc(ex, ey, er + 6, 0, TAU); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#4a2f0a'; x.beginPath(); x.arc(ex, ey, er + 15, 0, TAU); x.stroke();
          const pal = nom.split(' '), l2 = pal.length > 2 ? [pal.slice(0, Math.ceil(pal.length / 2)).join(' '), pal.slice(Math.ceil(pal.length / 2)).join(' ')] : pal.length === 2 && nom.length > 11 ? pal : [nom]; x.textAlign = 'center'; x.textBaseline = 'middle'; const fs = l2.length > 1 ? 86 : 100;
          l2.forEach((t, i) => { const yy = h * .55 + i * (fs * 1.05) - (l2.length - 1) * fs * .5; x.font = '700 ' + fs + 'px Georgia, serif'; x.lineWidth = 7; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(t, w / 2 + 3, yy + 4, 600); x.fillStyle = '#7a5420'; x.fillText(t, w / 2 + 1, yy + 2, 600); x.fillStyle = '#e2b765'; x.fillText(t, w / 2 - 1, yy - 1, 600); });
          x.strokeStyle = '#b8892f'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2 - 190, h * .43); x.lineTo(w / 2 + 190, h * .43); x.stroke(); }, { });
        const lado = sg => { const cn = A0.cont(0, 28, 0).filter(q => sg < 0 ? q[0] < -1e-6 : q[0] > 1e-6), pts = sg < 0 ? cn.concat([[0, A0.ap], [0, 0]]) : [[0, 0], [0, A0.ap]].concat(cn); const geo = new T.ShapeGeometry(sh2(pts.map(q => [q[0] * AW / A0.aw, q[1] * AP / A0.ap])), 6), P = geo.attributes.position, UV = geo.attributes.uv; for (let i = 0; i < P.count; i++) { UV.setXY(i, (P.getX(i) + AW) / (2 * AW), P.getY(i) / AP); P.setX(i, P.getX(i) - sg * AW); } return geo; };
        const mD = new T.MeshStandardMaterial({ map: tD, roughness: .8, side: T.DoubleSide, emissive: 0x2a1608, emissiveIntensity: .5 }); tira(mD);
        const hojas = [-1, 1].map(sg => { const pv = new T.Group(); pv.position.set(sg * AW, 0, ZD); const m = new T.Mesh(lado(sg), mD); m.position.x = 0; pv.add(m); g.add(pv); return pv; });
        const rendija = new T.Mesh(new T.PlaneGeometry(.07, AP * .9), new T.MeshBasicMaterial({ color: new T.Color(f.l[0], f.l[1], f.l[2]).multiplyScalar(1.6), transparent: true, opacity: .8, fog: false })); rendija.position.set(0, AP * .45, ZD - .03); g.add(rendija); let ang = 0;
        /* niebla del color del portal que sale al abrirse la puerta */
        const gN = new T.ShapeGeometry(sh2(A0.cont(-.1, 20, 0)), 10), nb = [1.0, 2.4, 3.8].map((zz, i) => { const m = new T.Mesh(gN, new T.MeshBasicMaterial({ color: new T.Color(f.l[0], f.l[1], f.l[2]).multiplyScalar(1.1 + i * .15), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.z = zz; m.visible = false; m.renderOrder = 3; g.add(m); return m; });
        z.ani.push((t, dv) => { const ab = X.HUB && X.HUB.elegida === k && X.FASE.m !== 'espera', obj = ab ? 1.75 : 0; ang += (obj - ang) * Math.min(1, dv * (ab ? 1.6 : 3)); hojas[0].rotation.y = ang; hojas[1].rotation.y = -ang; rendija.visible = ang < .4; const kn = ab ? ss(.5, 1.7, ang) * (1 - ss(2, 8, X.FASE.t || 0) * (X.FASE.m === 'libre' && X.FASE.tipo === 'lee' ? .4 : 0)) : ang / 1.75;
          nb.forEach((m, i) => { m.visible = kn > .02; m.material.opacity = kn * (.13 - i * .03) * (.8 + .2 * Math.sin(t * 1.3 + i * 2)); }); }); }
      /* el medallón (emblema grande sobre la puerta) y el rótulo */
      const MY = 12.0, mt = new T.MeshBasicMaterial({ map: medallon(k), transparent: true }), me = new T.Mesh(new T.CircleGeometry(2.1, 48), mt); const mg = new T.Group(); mg.position.set(0, MY, ZW + .55); mg.rotation.x = .22; g.add(mg); mg.add(me); tira(mt); tira(me.geometry);
      const dis = new T.Mesh(new T.CylinderGeometry(2.55, 2.65, .5, 48), new T.MeshStandardMaterial({ color: ORO, roughness: .3, metalness: .85 })); dis.rotation.x = PI / 2; dis.position.set(0, 0, -.42); mg.add(dis); tira(dis.geometry); tira(dis.material);
      const bt = new T.MeshBasicMaterial({ map: rotulo(k), transparent: true }), br = new T.Mesh(new T.PlaneGeometry(5.6, 1.05), bt); br.position.set(0, 9.55, ZW + .95); g.add(br); br.visible = false;   /* v52.57 · el nombre va tallado en la puerta: sin el rótulo repetido arriba */ tira(bt); tira(br.geometry);
      /* corona de bombillas alrededor del medallón: marquesina en reposo y reloj de mirada al elegir */
      const bl = []; for (let i = 0; i < 24; i++) { const an = PI / 2 - i / 24 * TAU; bl.push([Math.cos(an) * 2.85, Math.sin(an) * 2.85, .1, 0, 1, 0, 0, 0xffffff]); }
      const bI = inst(z, EF(.12, 10, 8), mat({ vcol: false, basico: true }), bl.map(q => [q[0], q[1], q[2], 0, 1, 0, 0, 0xffffff])); bI.parent.remove(bI); mg.add(bI); bI.frustumCulled = false;
      /* el charco de luz del suelo, hacia el centro */
      const gl = (() => { const P = [], C = [], I = [], NU = 10, NV = 6; [[8.5, 4.6, .8], [6.5, 1.9, 1.1]].forEach(q => { const b = P.length / 3; for (let i = 0; i <= NU; i++) { const u = i / NU, f = Math.pow(1 - u, 1.35) * (u < .05 ? .5 + u * 10 : 1); for (let k = 0; k <= NV; k++) { const v = k / NV * 2 - 1, m = Math.max(0, 1 - Math.pow(Math.abs(v), 1.8)) * f * q[2] * (.55 + .45 * (1 - u)); P.push(v * q[1] * (.5 + .35 * u), .05 + b * 1e-5, ZW + .3 + u * q[0]); C.push(lc.r * lc.r * m, lc.g * lc.g * m, lc.b * lc.b * m); } } for (let i = 0; i < NU; i++) for (let k = 0; k < NV; k++) { const a = b + i * (NV + 1) + k, c = a + NV + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } }); const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); ge.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); ge.setIndex(I); return new T.Mesh(ge, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); })(); g.add(gl); tira(gl.geometry); tira(gl.material);
      /* marca de «ya visitada» */
      const vt = new T.MeshBasicMaterial({ map: lienzo(256, 256, (x, w) => { x.translate(w / 2, w / 2); x.fillStyle = '#e0b850'; x.beginPath(); x.arc(0, 0, 120, 0, TAU); x.fill(); x.fillStyle = '#1a3a22'; x.beginPath(); x.arc(0, 0, 100, 0, TAU); x.fill(); x.strokeStyle = '#fff4c8'; x.lineWidth = 26; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-52, 4); x.lineTo(-14, 44); x.lineTo(58, -42); x.stroke(); }), transparent: true }), vm = new T.Mesh(new T.CircleGeometry(.85, 32), vt); vm.position.set(3.5, 9.7, ZW + 1.1); vm.visible = false; g.add(vm); tira(vt); tira(vm.geometry);
      const ps = g.localToWorld(V3(0, 3, 0)), pr = { k, f, g, mg, br, mt, bt, bI, gl, vm, sp, U1, ph: 0, vs: 0, ps, dir: V3(Math.cos(a + PI), 0, Math.sin(a + PI)), tp: rnd(), lz: luz(z, p0.x - Math.cos(a) * 8, 3.5, p0.z - Math.sin(a) * 8, lc.getHex(), .8, 16) }; PU.push(pr); };
    if (X.HM) FI.forEach((f, k) => puerta(k));
    /* v52.57 · la hechicera espera en una esquina del salón (entre las puertas 2 y 3), mirando al centro, con una vela y su calabaza */
    if (X.HM && X.actor) { const ah = HALL.ang(1) + (HALL.ang(2) - HALL.ang(1)) * .72, ph = pol(ah, 11.6), pl = new T.Mesh(new T.CylinderGeometry(.9, 1.1, 1.5, 14), mat({ color: 0x3a3340, vcol: false, rough: .8 })); pl.position.set(ph.x, .75, ph.z); z.g.add(pl); const mh = X.actor(z, 'aldeana', ph.x, 1.5, ph.z, Math.atan2(CX - ph.x, CZ - ph.z), 1.45, 'Idle', { alcance: 40, tinte: 0x8a6aa8 }); X.hechicera = mh; if (mh) { try { H.gorro(mh, 'punta', 0x5a2a8a, 0xf0c640); } catch (e) { } } }   /* en el modo lineal (pruebas) no hay puertas: la ruta de entonces pasaría por una de ellas */
    /* ---- la entrada por el oeste: el túnel que viene de la mansión sale por un arco ojival con vidriera y el rótulo del salón ---- */
    { const cri = H.portal.cripta; if (X.HM && cri) { cri.updateMatrixWorld(true); const viejo = [0, 1, 2, 3, 4, 5, 6, 7].map(i => cri.children[i]).filter(q => q); X.viejoCripta = viejo;
        const g = new T.Group(); g.position.copy(cri.localToWorld(V3(0, 0, -5.9))); g.rotation.y = cri.rotation.y + PI; z.g.add(g); g.updateMatrixWorld(true); const zw = Math.hypot(g.position.x - CX, g.position.z - CZ) - 15.7, pz = [], og = [], vi = [], wld = G => G.applyMatrix4(g.matrixWorld);
        fachada(zw, tcol(0x8a7aa8), pz, og, vi, 0x7a6ac8);
        /* el túnel vestido de piedra gótica: una bóveda ojival (el mismo perfil del arco) con nervios, suelo de losas y velas, por dentro del túnel de roca del motor */
        { const ZL0 = -10.6, ZL1 = zw - .05, prof = A0.cont(-.04, 28, 0), LN = [0], PP = [], UU = [], I1 = [], I2 = []; for (let i = 1; i < prof.length; i++) LN.push(LN[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
          prof.forEach((q, i) => { PP.push(q[0], q[1], ZL0, q[0], q[1], ZL1); UU.push(LN[i] / 2.6, ZL0 / 2.6, LN[i] / 2.6, ZL1 / 2.6); if (i) { const b2 = i * 2, c = b2 - 2; I1.push(c, c + 1, b2, b2, c + 1, b2 + 1); I2.push(c, b2, c + 1, b2, b2 + 1, c + 1); } });
          const mk = I => { const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(PP), 3)); gg.setAttribute('uv', new T.BufferAttribute(new Float32Array(UU), 2)); gg.setIndex(I); gg.computeVertexNormals(); return gg; };
          const cL = tcol(0x8a7aa8), rp = A0.cont(-.1, 28, 0).map(q => V3(q[0], q[1], 0)), RL = [[mk(I1), sc(cL, 3.4)], [mk(I2), sc(cL, 3.4)], [B(5.5, .3, ZL1 - ZL0), sc(cL, 2.2), o => o.position.set(0, -.15, (ZL0 + ZL1) / 2), { uv: 1.4 }]];
          for (let zr = ZL0 + 1.2; zr < ZL1 - .4; zr += 2.4) RL.push([tubo(rp, .15, 6, 56), sc(cL, 6), o => o.position.z = zr]);
          for (let zr = ZL0 + 2.4; zr < ZL1 - .4; zr += 2.4) [-1, 1].forEach(sx => RL.push([B(.1, .1, 2.2), 0xc9a24a, o => o.position.set(sx * 2.45, 1.15, zr - 1.2)]));
          HS.pi.push(wld(une(RL.filter(q => q[2] === undefined || true)))); X.velasW = []; const dw = V3(1, 0, 0).transformDirection(g.matrixWorld);
          for (let zr = ZL0 + 2; zr < ZL1 - .8; zr += 3.6) [-1, 1].forEach(sx => { const pw = g.localToWorld(V3(sx * 2.56, 0, zr)), dd = V3(-sx * dw.x, 0, -sx * dw.z); X.velasW.push({ x: pw.x, z: pw.z, yaw: Math.atan2(dd.x, dd.z), y: 2.5 }); });
          { const pl = g.localToWorld(V3(0, 3.2, zw - 2.5)); luz(z, pl.x, pl.y, pl.z, 0xffb060, .8, 14); } /* el final del túnel: una galería gótica que se curva hacia la derecha, con apliques y una luz ámbar lejana (dentro del gálibo: el mismo perfil ojival) */
          { const tf = lienzo(512, 768, (x, w, h) => { x.fillStyle = '#07040a'; x.fillRect(0, 0, w, h); const N = 9, arc2 = (cx, bw, top, bot) => { const sp = top + bw * .9; x.beginPath(); x.moveTo(cx - bw / 2, bot); x.lineTo(cx - bw / 2, sp); x.bezierCurveTo(cx - bw / 2, sp - bw * .5, cx - bw * .12, top + bw * .2, cx, top); x.bezierCurveTo(cx + bw * .12, top + bw * .2, cx + bw / 2, sp - bw * .5, cx + bw / 2, sp); x.lineTo(cx + bw / 2, bot); x.closePath(); };
              const P = []; for (let i = 0; i <= N; i++) { const t = i / N, s = 1 - t * .86; P.push({ cx: w / 2 + t * t * 120 + t * 20, bw: w * .98 * s, top: 20 + t * 330 + t * t * 40, bot: h - t * 250 }); }
              for (let i = 0; i <= N; i++) { const q = P[i], t = i / N, c = i === N ? null : x.createLinearGradient(0, q.top, 0, q.bot); arc2(q.cx, q.bw, q.top, q.bot); if (c) { const m = Math.pow(t, 1.6), a = [26 + 150 * m | 0, 20 + 90 * m | 0, 30 + 20 * m | 0], b = [14 + 120 * m | 0, 10 + 60 * m | 0, 18 + 10 * m | 0]; c.addColorStop(0, 'rgb(' + a + ')'); c.addColorStop(1, 'rgb(' + b + ')'); x.fillStyle = c; } else { const g = x.createRadialGradient(q.cx, q.top + q.bw * .9, 4, q.cx, q.top + q.bw * .9, q.bw * 1.2); g.addColorStop(0, '#fff2c0'); g.addColorStop(.35, '#ffb858'); g.addColorStop(1, '#a8501a'); x.fillStyle = g; } x.fill();
                x.strokeStyle = 'rgba(255,200,120,' + (.12 + t * .3) + ')'; x.lineWidth = 2 + (1 - t) * 3; x.stroke(); }
              for (let i = 1; i < N; i++) { const q = P[i], t = i / N; [-1, 1].forEach(sg => { const px = q.cx + sg * q.bw * .47, py = q.top + q.bw * 1.3 + (q.bot - q.top - q.bw) * .22; const g = x.createRadialGradient(px, py, 1, px, py, 18 + 22 * (1 - t)); g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, 18 + 22 * (1 - t), 0, TAU); x.fill(); }); }
              const f = x.createLinearGradient(0, h * .72, 0, h); f.addColorStop(0, 'rgba(255,170,70,0)'); f.addColorStop(1, 'rgba(8,4,10,.55)'); x.fillStyle = f; x.fillRect(0, h * .72, w, h * .28); });
            const sg = new T.ShapeGeometry(sh2(A0.cont(-.04, 28, 0)), 24), pu = sg.attributes.position, uu = sg.attributes.uv; for (let i = 0; i < pu.count; i++) uu.setXY(i, pu.getX(i) / 5.2 + .5, pu.getY(i) / 7.3);
            const pm = new T.Mesh(sg, new T.MeshBasicMaterial({ map: tf, fog: false })); pm.position.set(0, 0, ZL0 + .08); g.add(pm); tira(sg); tira(pm.material);
            const pe = g.localToWorld(V3(.5, 3.1, ZL0 + .4)); halo(z, pe.x, pe.y, pe.z, 3.2, [1, .66, .3], true); } }
        HS.pi.push(wld(une(pz))); HS.or.push(wld(une(og))); HS.vi.push(wld(une(vi)));
        const mt = new T.MeshBasicMaterial({ map: medallon({ id: 'luna', fo: '#1a1240' }), transparent: true }), me = new T.Mesh(new T.CircleGeometry(2.1, 48), mt), mg = new T.Group(); mg.position.set(0, 12.0, zw + .55); mg.rotation.x = .22; g.add(mg); mg.add(me); tira(mt); tira(me.geometry);
        const dis = new T.Mesh(new T.CylinderGeometry(2.55, 2.65, .5, 48), new T.MeshStandardMaterial({ color: ORO, roughness: .3, metalness: .85 })); dis.rotation.x = PI / 2; dis.position.set(0, 0, -.42); mg.add(dis); tira(dis.geometry); tira(dis.material);
        const bt = new T.MeshBasicMaterial({ map: rotulo(6, "#2a1a5a"), transparent: true }), br = new T.Mesh(new T.PlaneGeometry(5.6, 1.05), bt); br.position.set(0, 9.55, zw + .95); g.add(br); tira(bt); tira(br.geometry);
        [-1, 1].forEach(sx => { const p = g.localToWorld(V3(sx * 3.4, 3.2, zw + .5)); halo(z, p.x, p.y, p.z, 2.2, [1, .75, .4], true); }); } }
    /* lo que sobra de la Navidad: su túnel de ruta está junto a la puerta 5 del salón; en el salón se esconde y en la ruta vuelve */
    { const pn = H.portal.pNavidad; if (X.HM && pn) { if (!X.viejoCripta) X.viejoCripta = []; const sen = new T.Mesh(new T.PlaneGeometry(.01, .01), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sen.frustumCulled = false; const ocu = () => { const ru = FASE.m === 'ruta'; pn.visible = ru; (X.viejoCripta || []).forEach(q => { q.visible = ru; }); }; sen.onBeforeRender = ocu; z.ani.push(ocu); W.add(sen); tira(sen.geometry); tira(sen.material); } }
    if (X.HM) ES.gotico(X, { FI, PU, HS, cat, pol, tira, ZW, YB, ORO });
    /* ---- dos acomodadores que te saludan desde el borde de la plaza (nunca delante de una puerta) ---- */
    const ACT = []; [[PI + .45, 'bufon', 'Idle', 'punta', 0xd83a8a, 0xf0c640], [PI - .45, 'aldeana', 'Idle', 'fiesta', 0x3aa0e0, 0xf0c640]].forEach(q => { const p = pol(q[0], 12.2), A = X.actor(z, q[1], p.x, 0, p.z, 0, 1.15, q[2], { alcance: 40 }); if (A) { try { H.gorro(A, q[3], q[4], q[5]); } catch (e) { } ACT.push(A); } });
    /* ---- animación: portales vivos, partículas y respuesta a la mirada ---- */
    let tp = 0, hv0 = -1; const col = new T.Color(), tmp = V3(0, 0, 0);
    z.ani.push((t, dv, s, corre) => { uT.value = t; { const l = LG(); if (l !== LGv) { LGv = l; ROT.forEach(q => { const cv = q[0].image; dibRot(cv.getContext('2d'), cv.width, cv.height, q[2], nomK(q[1])); q[0].needsUpdate = true; }); } } ACT.forEach(A => { if (A.mira) A.mira(X.posV.x, X.posV.z, dv, 1.6); }); const dt = Math.min(.1, Math.max(0, t - tp)); tp = t; const hv = FASE.m === 'espera' ? HUB.hover : -1, dw = hv >= 0 ? cl(HUB.dwell / HALL.mira, 0, 1) : 0, Pv = X.posV;
      if (hv !== hv0) { if (hv >= 0 && X.SN && X.SN.campana) X.SN.campana(392 * Math.pow(2, hv * 2 / 12), .05, 0); hv0 = hv; }
      PU.forEach((p, k) => { const vis = HUB.vistas.indexOf(k) >= 0 && !(HUB.elegida === k && FASE.tipo !== 'llega'), sel = HUB.elegida === k && FASE.tipo !== 'llega' ? 1 : 0, kk = Math.min(1, dt * 7); p.ph += ((hv === k ? 1 : 0) + sel - p.ph) * kk; p.vs += ((vis ? 1 : 0) - p.vs) * kk; const b = 1 - p.vs * .66 + p.ph * .45, e = 1 + .1 * p.ph; p.mt.color.setScalar(b); p.bt.color.setScalar(b); p.mg.scale.setScalar(e * (1 + .015 * Math.sin(t * 3 + k))); p.br.scale.setScalar(1 + .06 * p.ph); p.vm.visible = p.vs > .5; p.vm.scale.setScalar(.8 + .2 * Math.sin(t * 3 + k));
        p.gl.material.opacity = (.4 + .35 * p.ph + .05 * Math.sin(t * 1.7 + k)) * (1 - p.vs * .75); p.U1.uDim.value = p.vs; p.U1.uK.value = Math.max(p.ph * .5, 1 - ss(3, 16, Math.hypot(Pv.x - p.ps.x, Pv.z - p.ps.z)));
        const fl = p.f.l; for (let i = 0; i < 24; i++) { let c; if (hv === k && i < dw * 24) c = col.setRGB(1, .92, .5); else { const on = ((i + Math.floor(t * 7)) % 6) === 0 ? 1 : .22; c = col.setRGB(fl[0] * on, fl[1] * on, fl[2] * on); } if (p.vs > .5) c.multiplyScalar(.3); p.bI.setColorAt(i, c); } p.bI.instanceColor.needsUpdate = true; p.lz.f = (.7 + .8 * p.ph) * (1 - p.vs * .6); if (p.ph > .03) { tmp.set(0, 9.8, 7.6); p.g.localToWorld(tmp); luzViva(tmp.x, tmp.y, tmp.z, 6 + 5 * p.ph, fl[0] * p.ph, fl[1] * p.ph, fl[2] * p.ph); }
        if (corre && p.vs < .6) { p.tp -= dv; if (p.tp <= 0) { p.tp = .12 - .05 * p.ph; const d = p.dir, v = () => [d.x * (1.2 + rnd() * 2.4) + (rnd() - .5), -.2 + rnd() * 1.6, d.z * (1.2 + rnd() * 2.4) + (rnd() - .5), 0, 0, 0], ox = (rnd() - .5) * 4, oy = .4 + rnd() * 5;
            tmp.set(ox, oy, 0.3); p.g.localToWorld(tmp); const c = k === 0 ? [.9, .95, 1] : k === 1 ? [[1, .6, .8], [1, .95, .5], [.6, .9, 1]][Math.floor(rnd() * 3)] : k === 2 ? [1, .35 + rnd() * .3, .55] : k === 3 ? (rnd() < .5 ? [.3, 1, .4] : [1, .85, .3]) : k === 4 ? [1, .4 + rnd() * .4, .08] : X.PALETA[Math.floor(rnd() * 7)];
            chispa(2, tmp.x, tmp.y, tmp.z, v, c, k === 5 ? .3 : .2, 2.6, k === 0 || k === 4 ? .12 : -.02, .6, k === 5 ? 0 : 1); } } });
    });
  };
  /* ================================================================ EL SALÓN GÓTICO: muros de sillería, pilastras, bóveda de crucería, suelo de losas pulidas, velas y vida ================================================================
     Lo llama ES.puertas al final (con las piezas de las seis puertas ya listas en C.HS, en coordenadas del mundo). */
  ES.gotico = (X, C) => { const { T, Z, U, rnd, V3, mat, inst, lienzo, halo, luz, TAU, cl, ss, mz, HALL } = X, { B, CI, ES: EF, CO, TO, LA, tubo, une, uvCaja } = U, z = Z.puertas, { FI, PU, HS, cat, pol, tira, ZW, YB, ORO } = C, PI = Math.PI, CX = HALL.x, CZ = HALL.z, NB = 7, SB = TAU / NB;
    const LT = m => new T.Color(m * 1.0, m * .84, m * .98);   /* tono de piedra en lineal (puede pasar de 1 para aclarar la textura oscura) */
    const rg = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const bayA = j => PI + j * SB;   /* ángulo del centro de cada tramo (j = 0 es la entrada del oeste) */
    const AV = 15.55;   /* apotema de la base de la bóveda (algo dentro de la cara del muro, que está a 15,7) */
    /* ---------- texturas de piedra pintadas: sillería oscura con juntas, y losas pulidas ---------- */
    const bloques = (N, NC, ancho, sem) => { const r = rg(sem), L = [], ch = N / NC; for (let c = 0; c < NC; c++) { const ws = []; let s = 0; while (s < N - ancho * .6) { const w = ancho * (.7 + r() * .7); ws.push(w); s += w; } const k = N / s, o = r() * N; let xx = o; ws.forEach(w => { L.push([xx, c * ch, w * k, ch, r(), r()]); xx += w * k; }); } return L; };
    const dib = (cv, N, L, mod) => { L.forEach(b => [0, -N].forEach(of => mod(cv, b[0] + of, b[1], b[2], b[3], b[4], b[5]))); };
    const MUR = bloques(1024, 6, 330, 5), SUE = bloques(1024, 5, 300, 9);
    const texMuro = lienzo(1024, 1024, (x, N) => { x.fillStyle = '#060406'; x.fillRect(0, 0, N, N); const r = rg(21);
      dib(x, N, MUR, (x, bx, by, bw, bh, q1, q2) => { const l = 7 + q1 * 6, h = q2 < .22 ? 18 : 280 + q2 * 60; x.fillStyle = 'hsl(' + h + ',' + (q2 < .22 ? 16 : 8 + q2 * 8) + '%,' + l + '%)'; x.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
        const gr = x.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, 'rgba(255,255,255,.09)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = gr; x.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
        x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(bx + 3, by + 3, bw - 6, 3); x.fillRect(bx + 3, by + 3, 3, bh - 6); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(bx + 3, by + bh - 6, bw - 6, 3); x.fillRect(bx + bw - 6, by + 3, 3, bh - 6);
        for (let i = 0; i < 70; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,' + (.05 + r() * .1) + ')' : 'rgba(255,255,255,' + (.03 + r() * .06) + ')'; x.fillRect(bx + 5 + r() * (bw - 12), by + 5 + r() * (bh - 12), 1 + r() * 4, 1 + r() * 3); } });
      for (let i = 0; i < 16; i++) { const px = r() * N, py = r() * N, g = x.createRadialGradient(px, py, 2, px, py, 90 + r() * 90); g.addColorStop(0, 'rgba(8,6,14,.34)'); g.addColorStop(1, 'rgba(8,6,14,0)'); x.fillStyle = g; [0, -N].forEach(ox => [0, -N].forEach(oy => { x.save(); x.translate(ox, oy); x.fillRect(px - 190, py - 190, 380, 380); x.restore(); })); } }, { rep: true });
    const bumMuro = lienzo(512, 512, (x, N) => { x.fillStyle = '#000'; x.fillRect(0, 0, N, N); const r = rg(33); x.scale(.5, .5); dib(x, 1024, MUR, (x, bx, by, bw, bh) => { x.fillStyle = 'rgb(' + (150 + r() * 70 | 0) + ',' + (150 + r() * 70 | 0) + ',' + (150 + r() * 70 | 0) + ')'; x.fillRect(bx + 4, by + 4, bw - 8, bh - 8); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(' + (r() < .5 ? '0,0,0' : '255,255,255') + ',.18)'; x.fillRect(bx + 6 + r() * (bw - 14), by + 6 + r() * (bh - 14), 2 + r() * 5, 2 + r() * 4); } }); }, { rep: true });
    const texSuelo = lienzo(1024, 1024, (x, N) => { x.fillStyle = '#030204'; x.fillRect(0, 0, N, N); const r = rg(77);
      dib(x, N, SUE, (x, bx, by, bw, bh, q1, q2) => { x.save(); x.beginPath(); x.rect(bx + 3, by + 3, bw - 6, bh - 6); x.clip(); const l = 7 + q1 * 6, h = 320 + q2 * 90; const gr = x.createLinearGradient(bx, by, bx + bw * .6, by + bh); gr.addColorStop(0, 'hsl(' + h + ',14%,' + (l + 6) + '%)'); gr.addColorStop(1, 'hsl(' + h + ',12%,' + (l - 3) + '%)'); x.fillStyle = gr; x.fillRect(bx, by, bw, bh);
        for (let i = 0; i < 3; i++) { x.strokeStyle = 'rgba(' + (r() < .5 ? '150,150,190' : '0,0,0') + ',' + (.05 + r() * .09) + ')'; x.lineWidth = 1 + r() * 2; x.beginPath(); let px = bx + r() * bw, py = by + r() * bh; x.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (r() - .3) * 90; py += (r() - .5) * 60; x.lineTo(px, py); } x.stroke(); }
        for (let i = 0; i < 80; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.18)'; x.fillRect(bx + r() * bw, by + r() * bh, 1 + r() * 3, 1 + r() * 2); } x.restore();
        x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(bx + 3, by + 3, bw - 6, 2); x.fillRect(bx + 3, by + 3, 2, bh - 6); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(bx + 3, by + bh - 5, bw - 6, 2); x.fillRect(bx + bw - 5, by + 3, 2, bh - 6); }); }, { rep: true });
    const mPie = new T.MeshStandardMaterial({ map: texMuro, bumpMap: bumMuro, bumpScale: 1.2, roughness: .9, metalness: .04, vertexColors: true, emissive: 0x070405, emissiveIntensity: 1 }); tira(mPie);
    const mSue = new T.MeshStandardMaterial({ map: texSuelo, roughness: .14, metalness: .5, emissive: 0x050304, emissiveIntensity: 1 }); tira(mSue);
    const mMet = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .75, emissive: 0x2a1c0a, emissiveIntensity: .55 }); tira(mMet);
    const mCer = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: 0x6a5a40, emissiveIntensity: .55 }); tira(mCer);
    const mAdo = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .05, emissive: 0x2a2030, emissiveIntensity: .7 }); tira(mAdo);
    const PIE = [], MET = [], CER = [];
    /* ---------- el suelo: losas oscuras pulidas ---------- */
    { const g = new T.CircleGeometry(18.8, 72), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + CX) / 6, (p.getY(i) + CZ) / 6); const sue = new T.Mesh(g, mSue); sue.rotation.x = -PI / 2; sue.position.set(CX, 0, CZ); z.g.add(sue); tira(g);
      /* rosa de los vientos incrustada: una punta hacia cada puerta; el caldero para encima */
      const ro = lienzo(1024, 1024, (x, N) => { x.translate(N / 2, N / 2); const s = N / 2 / 6.6; x.lineJoin = 'round'; x.strokeStyle = 'rgba(200,155,65,.6)'; [[6.3, 4], [5.6, 2], [3.0, 2.5]].forEach(q => { x.lineWidth = q[1]; x.beginPath(); x.arc(0, 0, q[0] * s, 0, TAU); x.stroke(); });
        for (let j = 0; j < NB; j++) { const a = bayA(j), pp = (rr, da) => [Math.cos(a + da) * rr * s, Math.sin(a + da) * rr * s]; const p0 = pp(2.9, -.13), p1 = pp(5.6, 0), p2 = pp(2.9, .13); x.beginPath(); x.moveTo(0, 0); x.lineTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.closePath(); x.fillStyle = 'rgba(200,150,60,.10)'; x.fill(); x.strokeStyle = 'rgba(214,168,74,.75)'; x.lineWidth = 2; x.stroke(); x.beginPath(); x.moveTo(pp(2.9, 0)[0], pp(2.9, 0)[1]); x.lineTo(p1[0], p1[1]); x.stroke(); }
        x.strokeStyle = 'rgba(214,168,74,.55)'; x.lineWidth = 1.5; for (let j = 0; j < 28; j++) { const a = j / 28 * TAU; x.beginPath(); x.moveTo(Math.cos(a) * 5.6 * s, Math.sin(a) * 5.6 * s); x.lineTo(Math.cos(a) * 6.1 * s, Math.sin(a) * 6.1 * s); x.stroke(); } });
      const rm = new T.Mesh(new T.CircleGeometry(6.6, 64), new T.MeshStandardMaterial({ map: ro, transparent: true, roughness: .35, metalness: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rm.rotation.x = -PI / 2; rm.position.set(CX, .01, CZ); z.g.add(rm); tira(rm.geometry); tira(rm.material); }
    /* ---------- pilastras en cada esquina del heptágono ---------- */
    const esq = []; for (let j = 0; j < NB; j++) esq.push(bayA(j) + SB / 2);
    const RV = 15.7 / Math.cos(SB / 2);   /* radio del vértice del muro */
    const perfil = [[0, 0], [1.3, 0], [1.3, .3], [1.18, .42], [1.0, .5], [1.0, .85], [.8, 1.0], [.76, 1.3], [.72, 1.6], [.72, 13.6], [.78, 13.7], [.82, 13.85], [.78, 14.0], [1.0, 14.2], [1.16, 14.5], [1.3, 14.8], [1.3, 15.0], [0, 15.0]];
    const colum = LA(perfil, 24), hoja = (() => { const g = EF(1, 10, 8); return g; })();
    esq.forEach((a, j) => { const r0 = RV - .15, px = CX + Math.cos(a) * r0, pz = CZ + Math.sin(a) * r0, yaw = Math.atan2(-Math.cos(a), -Math.sin(a));
      PIE.push(U.une([[colum, LT(1.9), o => o.position.set(px, 0, pz), { uv: 1.6 }], [B(2.6, .4, 2.6), LT(1.5), o => { o.position.set(px, .2, pz); o.rotation.y = yaw; }, { uv: 1.6 }], [B(2.5, .32, 2.5), LT(1.5), o => { o.position.set(px, 15.15, pz); o.rotation.y = yaw; }, { uv: 1.6 }],
        [TO(.7, .09, 8, 24), LT(1.5), o => { o.position.set(px, 7.9, pz); o.rotation.x = PI / 2; }], [TO(.67, .08, 8, 24), LT(1.5), o => { o.position.set(px, 3.4, pz); o.rotation.x = PI / 2; }]].concat(Array.from({ length: 12 }, (q, i) => { const aa = i / 12 * TAU; return [hoja, LT(1.1), o => { o.position.set(px + Math.cos(aa) * .86, 14.25 + (i % 2) * .15, pz + Math.sin(aa) * .86); o.scale.set(.2, .34, .12); o.rotation.y = -aa; }]; }))));
    });
    /* ---------- la bóveda de crucería: casquete ojival con nervios desde cada pilastra y desde cada arco, anillos y clave ---------- */
    const rb = th => { let d = (((th - PI + SB / 2) % SB) + SB) % SB - SB / 2; return AV / Math.cos(d); };
    const HV = 8.6, yv = rho => YB + HV * Math.pow(Math.max(1 - rho, 0), .62), pv = (th, rho, dy) => V3(CX + Math.cos(th) * rb(th) * rho, yv(rho) + (dy || 0), CZ + Math.sin(th) * rb(th) * rho);
    { const NT = NB * 12, NR = 26, P = [], I = []; for (let i = 0; i <= NT; i++) for (let j = 0; j <= NR; j++) { const th = i / NT * TAU, rho = 1 - Math.pow(j / NR, 1.8), v = pv(th, rho); P.push(v.x, v.y, v.z); }
      for (let i = 0; i < NT; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(5 * (NR + 1) + 3) > 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } g.setIndex(I); g.computeVertexNormals(); }
      PIE.push(U.une([[g, LT(.3), null, { uv: 3 }]]));
      const rib = (th, r0, r1, rad, col, dy) => { const pts = []; for (let i = 0; i <= 26; i++) pts.push(pv(th, mz(r0, r1, i / 26), dy === undefined ? -.1 : dy)); return [tubo(pts, rad, 7, 40), col, null, { uv: 1.2 }]; };
      const R = []; esq.forEach(a => R.push(rib(a, 1.07, .02, .3, LT(1.9)))); for (let j = 0; j < NB; j++) R.push(rib(bayA(j), .985, .02, .24, LT(1.7)));
      [.74, .46, .2].forEach((rho, q) => { const pts = []; for (let i = 0; i <= NT; i++) pts.push(pv(i / NT * TAU, rho, -.1)); R.push([tubo(pts, .2 - q * .03, 6, NT * 2, true), LT(1.7), null, { uv: 1.2 }]); });
      /* nervios secundarios: de cada pilastra a la mitad del arco vecino, para el dibujo de estrella */
      esq.forEach((a, j) => [-1, 1].forEach(s => { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, th = a + s * SB / 2 * u * .98, rho = mz(1.0, .46, u); pts.push(pv(th, rho, -.1)); } R.push([tubo(pts, .15, 6, 28), LT(1.5), null, { uv: 1.2 }]); }));
      R.push([EF(1.1, 20, 12), LT(1.8), o => { const v = pv(0, 0, -.55); o.position.set(CX, v.y, CZ); o.scale.set(1, .5, 1); }, { uv: 1.5 }], [TO(1.0, .16, 8, 28), ORO, o => { o.position.set(CX, YB + HV - .75, CZ); o.rotation.x = PI / 2; }]);
      PIE.push(U.une(R)); }
    /* cornisa corrida sobre el muro, justo debajo de la bóveda (y un zócalo de moldura) */
    { const R = []; for (let j = 0; j < NB; j++) { const a = bayA(j), c = pol(a, 15.7 - .35); R.push([B(2 * 15.7 * Math.tan(SB / 2) + .2, .5, .9), LT(1.3), o => { o.position.set(c.x, YB + .25, c.z); o.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); }, { uv: 1.6 }], [B(2 * 15.7 * Math.tan(SB / 2) + .2, .16, 1.1), LT(1.5), o => { o.position.set(c.x, YB - .1, c.z); o.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); }, { uv: 1.6 }]); } PIE.push(U.une(R)); }
    /* ---------- velas: apliques en las pilastras y en los muros, candelabros de pie y araña de luz ---------- */
    const llamas = [], loc = (p, yaw, lx, ly, lz) => V3(p.x + lx * Math.cos(yaw) + lz * Math.sin(yaw), ly, p.z - lx * Math.sin(yaw) + lz * Math.cos(yaw));
    const gCera = LA([[0, 0], [.06, 0], [.07, .04], [.065, .3], [.07, .34], [.055, .36], [0, .36]], 8), gBrazo = new T.CylinderGeometry(.03, .03, 1, 6).rotateX(PI / 2);
    const vela = (p, ar, hh, esc) => { const s = esc || 1; CER.push([gCera, 0xf0e6c8, o => { o.position.set(p.x, p.y, p.z); o.scale.set(s, hh * s / .36, s); }]); const fy = p.y + hh * s + .02; llamas.push([p.x, fy, p.z, s]); halo(z, p.x, fy + .06, p.z, 1.5 * s + .4, [1, .72, .34], true); if (ar) halo(z, p.x, fy + .06, p.z, 4.2 * s, [.5, .33, .14], true); };
    const aplique = (p, yaw, y, grande) => { const w = loc(p, yaw, 0, y, 0), t = loc(p, yaw, 0, y, .42), t2 = loc(p, yaw, 0, y, .22);
      MET.push([B(.2, .5, .07), 0x2a2630, o => { o.position.set(w.x, w.y, w.z); o.rotation.y = yaw; }], [gBrazo, 0x2a2630, o => { o.position.set(t2.x, y - .12, t2.z); o.rotation.y = yaw; o.scale.set(1, 1, .42); }], [CI(.1, .06, .06, 10), 0xc9a24a, o => o.position.set(t.x, y - .1, t.z)], [TO(.1, .014, 6, 12), 0xc9a24a, o => { o.position.set(t.x, y - .07, t.z); o.rotation.x = PI / 2; }]); vela(V3(t.x, y - .07, t.z), 1, grande ? .55 : .42, 1); };
    esq.forEach(a => { const yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), p = pol(a, RV - .15 - 0.55); [-1, 1].forEach(s => { const q = loc(p, yaw, s * .42, 0, 0); aplique(V3(q.x, 0, q.z), yaw, 4.3, true); }); });
    for (let j = 0; j < NB; j++) { const a = bayA(j), yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), c = pol(a, 15.7 - .1); [-1, 1].forEach(s => { const q = loc(c, yaw, s * 5.3, 0, 0); aplique(V3(q.x, 0, q.z), yaw, 4.9); }); }
    const candelabro = (a, r, esc) => { const p = pol(a, r), s = esc || 1;
      MET.push([LA([[0, 0], [.34, 0], [.34, .06], [.2, .16], [.07, .3], [.05, .5], [.09, .62], [.05, .8], [.04, 1.5], [.09, 1.62], [.06, 1.72], [0, 1.72]], 14), 0x34303c, o => { o.position.set(p.x, 0, p.z); o.scale.setScalar(s); }]);
      for (let i = 0; i < 5; i++) { const aa = i / 5 * TAU, ax = Math.cos(aa) * .36 * s, az = Math.sin(aa) * .36 * s; MET.push([TO(.18 * s, .018, 6, 14, PI), 0x34303c, o => { o.position.set(p.x + ax / 2, 1.78 * s, p.z + az / 2); o.rotation.set(0, -aa, 0); o.scale.set(1, 1, 1); }], [CI(.075 * s, .05 * s, .07, 10), 0xc9a24a, o => o.position.set(p.x + ax, 1.74 * s, p.z + az)]); vela(V3(p.x + ax, 1.77 * s, p.z + az), 1, .3 + (i % 3) * .08, s); }
      vela(V3(p.x, 1.8 * s, p.z), 1, .4, s); };
    esq.forEach(a => candelabro(a, 14.2, 1.5));
    (X.velasW || []).forEach(q => aplique(V3(q.x, 0, q.z), q.yaw, q.y, false));
    /* araña de luz sobre el centro: aro de hierro con doce velas, colgado de la clave con tres cadenas */
    { const cy = 13.2, cr = 3.0; MET.push([TO(cr, .09, 8, 48), 0x34303c, o => { o.position.set(CX, cy, CZ); o.rotation.x = PI / 2; }], [TO(cr * .55, .05, 6, 32), 0x34303c, o => { o.position.set(CX, cy + .3, CZ); o.rotation.x = PI / 2; }]);
      for (let i = 0; i < 3; i++) { const aa = i / 3 * TAU + .5, p0 = V3(CX + Math.cos(aa) * cr, cy, CZ + Math.sin(aa) * cr), p1 = V3(CX, YB + HV - 1.1, CZ), d = p1.clone().sub(p0), mid = p0.clone().add(p1).multiplyScalar(.5); MET.push([CI(.025, .025, d.length(), 5), 0x34303c, o => { o.position.copy(mid); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); }]); }
      for (let i = 0; i < 12; i++) { const aa = i / 12 * TAU, ax = Math.cos(aa) * cr, az = Math.sin(aa) * cr; MET.push([CI(.1, .07, .08, 10), 0xc9a24a, o => o.position.set(CX + ax, cy + .1, CZ + az)]); vela(V3(CX + ax, cy + .14, CZ + az), 1, .38, 1.3); }
      MET.push([EF(.3, 12, 8), 0xc9a24a, o => o.position.set(CX, cy - .7, CZ)], [CO(.2, .7, 8), 0xc9a24a, o => { o.position.set(CX, cy - 1.2, CZ); o.rotation.x = PI; }]); luz(z, CX, 10, CZ, 0xffc880, .55, 22); }
    /* ---------- fusión final de lo que dibujan las puertas y la sala ---------- */
    const CERg = U.une(CER); { const o = new T.Mesh(CERg, mCer); z.g.add(o); tira(CERg); }
    { const g = cat([U.une(MET)].concat(HS.or.length ? [cat(HS.or)] : [])); z.g.add(new T.Mesh(g, mMet)); tira(g); }
    { const g = cat(PIE.concat(HS.pi)); z.g.add(new T.Mesh(g, mPie)); tira(g); }
    if (HS.ad.length) { const g = cat(HS.ad); z.g.add(new T.Mesh(g, mAdo)); tira(g); }
    if (HS.vi.length) { const g = cat(HS.vi), lat = lienzo(256, 256, (x, w) => { x.fillStyle = '#16121c'; x.fillRect(0, 0, w, w);   /* v52.57 · vitral emplomado: cristales de tonos distintos con brillo, entre varillas de plomo con filo claro */
      const TN = [[1, 1, 1], [1, .78, .55], [.62, .85, 1], [1, .6, .8]]; for (let a = -5; a < 9; a++) for (let b = -5; b < 9; b++) { const cx = 32 * (a + b) + 32, cy = 32 * (b - a), t = TN[((a + 2 * b) % 4 + 4) % 4], R = v => Math.round(255 * Math.min(1, v));
          for (const [ox, oy] of [[0, 0], [-256, 0], [256, 0], [0, -256], [0, 256]]) { const X0 = cx + ox, Y0 = cy + oy; if (X0 < -40 || X0 > 296 || Y0 < -40 || Y0 > 296) continue; x.beginPath(); x.moveTo(X0, Y0 - 26); x.lineTo(X0 + 26, Y0); x.lineTo(X0, Y0 + 26); x.lineTo(X0 - 26, Y0); x.closePath(); const g = x.createRadialGradient(X0 - 7, Y0 - 9, 2, X0, Y0, 30); g.addColorStop(0, 'rgb(' + R(t[0]) + ',' + R(t[1]) + ',' + R(t[2]) + ')'); g.addColorStop(1, 'rgb(' + R(t[0] * .62) + ',' + R(t[1] * .62) + ',' + R(t[2] * .62) + ')'); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X0 - 17, Y0 - 3); x.lineTo(X0 - 3, Y0 - 17); x.stroke(); } } }, { rep: true }); const m = new T.MeshBasicMaterial({ map: lat, vertexColors: true, side: T.DoubleSide }); tira(m); z.g.add(new T.Mesh(g, m)); tira(g); }
    /* llamas de las velas: una instancia por llama, que parpadea y se mece */
    const gLl = LA([[0, 0], [.05, .03], [.065, .1], [.05, .2], [.02, .3], [0, .36]], 6), mLl = new T.MeshBasicMaterial({ color: 0xffe9a8, fog: false }); tira(gLl); tira(mLl);
    const IL = inst(z, gLl, mLl, llamas.map(q => [q[0], q[1], q[2], 0, q[3]]));
    /* ---------- calabazas de Halloween junto a cada puerta, con la cara encendida ---------- */
    const calT = (em) => lienzo(512, 256, (x, w, h) => { const r = rg(4); if (em) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); } else { x.fillStyle = '#e46f14'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const gx = i / 12 * w, g = x.createLinearGradient(gx, 0, gx + w / 12, 0); g.addColorStop(0, 'rgba(80,16,0,.4)'); g.addColorStop(.4, 'rgba(255,175,70,.2)'); g.addColorStop(.7, 'rgba(255,190,90,.1)'); g.addColorStop(1, 'rgba(80,16,0,.4)'); x.fillStyle = g; x.fillRect(gx, 0, w / 12, h); } for (let i = 0; i < 260; i++) { x.fillStyle = 'rgba(70,20,0,' + (.04 + r() * .06) + ')'; x.fillRect(r() * w, r() * h, 1 + r() * 2, 4 + r() * 12); } x.fillStyle = '#4a5a1c'; x.fillRect(0, 0, w, 7); }
      const cx = 128, cy = 126; x.fillStyle = em ? '#ffcf50' : '#ffe27a'; x.strokeStyle = '#7a2400'; x.lineWidth = 4; const tri = (ax, ay, bx, by, qx, qy) => { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.lineTo(qx, qy); x.closePath(); x.fill(); if (!em) x.stroke(); };
      tri(cx - 52, cy - 14, cx - 14, cy - 18, cx - 34, cy - 52); tri(cx + 14, cy - 18, cx + 52, cy - 14, cx + 34, cy - 52); tri(cx - 9, cy + 6, cx + 9, cy + 6, cx, cy - 12);
      x.beginPath(); x.moveTo(cx - 62, cy + 26); for (let i = 0; i <= 8; i++) x.lineTo(cx - 62 + i * 15.5, cy + 26 + (i % 2 ? 22 : 0) + Math.sin(i / 8 * PI) * 12); for (let i = 8; i >= 0; i--) x.lineTo(cx - 62 + i * 15.5, cy + 40 + Math.sin(i / 8 * PI) * 22 + (i % 2 ? 10 : 0)); x.closePath(); x.fill(); if (!em) x.stroke(); });
    { const gS = EF(.5, 18, 12), p = gS.attributes.position; for (let i = 0; i < p.count; i++) { const xx = p.getX(i), zz = p.getZ(i), th = Math.atan2(zz, xx), k = 1 + .07 * Math.cos(th * 12); p.setXYZ(i, xx * k, p.getY(i) * .82, zz * k); } gS.computeVertexNormals();
      const gT = new T.CylinderGeometry(.05, .09, .2, 6); const u = gT.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .5, .995);
      const gC = U.une([[gS, 0xffffff], [gT, 0xffffff, o => { o.position.set(0, .42, 0); o.rotation.z = .2; }]]), mC = new T.MeshStandardMaterial({ map: calT(false), emissiveMap: calT(true), emissive: 0xffffff, emissiveIntensity: 1.1, roughness: .55 }); tira(gC); tira(mC);
      const R = [], r = rg(13); for (let j = 0; j < NB; j++) { if (j) continue; /* v52.7 · solo las del arco de la entrada; las puertas llevan su propia fiesta */ const a = bayA(j), yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), c = pol(a, 15.7); [[-3.7, 3.7, .8], [3.7, 3.7, .6]].forEach((q, i) => { const w = loc(c, yaw, q[0], 0, q[1]), sz = q[2] * 1.7; R.push([w.x, .42 * sz + .03, w.z, yaw + (r() - .5) * .7, sz]); halo(z, w.x + Math.sin(yaw) * .4 * sz, .5 * sz, w.z + Math.cos(yaw) * .4 * sz, 2.0 * q[2], [1, .55, .12], true); }); }
      inst(z, gC, mC, R); }
    /* ---------- fantasmitas translúcidos que flotan por el salón ---------- */
    const gF = (() => { const g = LA([[0, 2.05], [.36, 2.0], [.64, 1.74], [.8, 1.3], [.84, .75], [.8, .25], [.7, 0], [0, 0]], 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const xx = p.getX(i), zz = p.getZ(i), y = p.getY(i), a = Math.atan2(zz, xx); if (y < .3 && Math.hypot(xx, zz) > .3) p.setY(i, y - .22 * (.5 + .5 * Math.sin(a * 5)) * (1 - y / .3)); } g.computeVertexNormals();
      const ojo = [[-.27, 1.42, .66], [.27, 1.42, .66]].map(q => [EF(.11, 10, 8), 0x14101e, o => { o.position.set(q[0], q[1], q[2]); o.scale.set(.8, 1.35, .5); }]); return U.une([[g, 0xf2f5ff]].concat(ojo, [[EF(.12, 10, 8), 0x14101e, o => { o.position.set(0, 1.0, .76); o.scale.set(.8, 1.2, .5); }], [EF(.2, 10, 8), 0xf2f5ff, o => { o.position.set(-.86, 1.0, .1); o.scale.set(.55, 1.2, .55); o.rotation.z = .5; }], [EF(.2, 10, 8), 0xf2f5ff, o => { o.position.set(.86, 1.0, .1); o.scale.set(.55, 1.2, .55); o.rotation.z = -.5; }], [EF(.1, 8, 6), 0xffa8c0, o => { o.position.set(-.5, 1.18, .6); o.scale.set(1.3, .8, .4); }], [EF(.1, 8, 6), 0xffa8c0, o => { o.position.set(.5, 1.18, .6); o.scale.set(1.3, .8, .4); }]])); })();
    const mF = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xa8b8ff, emissiveIntensity: .5, transparent: true, opacity: .78, depthWrite: false }); tira(gF); tira(mF);
    const GH = [[9, .16, 0, 3.6, 1.15], [11.5, -.12, 2, 7.6, 1.35], [8.2, .1, 4, 5.2, .95], [12.6, -.09, 1, 10.5, 1.2], [10, .13, 5, 3.4, .85], [13.4, .07, 3, 6.4, 1.05]].map(q => ({ r: q[0], w: q[1], ph: q[2], y: q[3], s: q[4] }));
    const IG = inst(z, gF, mF, GH.map(() => [0, 0, 0]));
    /* ---------- murciélagos bajo la bóveda ---------- */
    const gB = U.une([[EF(.15, 10, 8), 0x241630, o => o.scale.set(1, .9, 1.5)], [EF(.1, 8, 6), 0x241630, o => o.position.set(0, .03, .23)], [CO(.035, .12, 4), 0x241630, o => o.position.set(-.06, .16, .22)], [CO(.035, .12, 4), 0x241630, o => o.position.set(.06, .16, .22)]]);
    const gW = (() => { const s = new T.Shape(); [[0, .06], [.3, .32], [.9, .5], [1.4, .34], [1.18, .14], [1.02, -.12], [.8, .1], [.62, -.2], [.4, -.02], [.16, -.22], [0, -.16]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ShapeGeometry(s); g.rotateX(-PI / 2); return g; })();
    const mW = new T.MeshBasicMaterial({ color: 0x2e1c3e, side: T.DoubleSide }), mB = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, emissive: 0x20142c, emissiveIntensity: .6 }); tira(gW); tira(mW); tira(gB); tira(mB);
    const NM = 16, MU = Array.from({ length: NM }, (q, i) => { const baja = i % 4 === 0, r0 = baja ? 10.4 + rnd() * 1.7 : 3 + rnd() * 9; return { r: r0, w: (rnd() < .5 ? -1 : 1) * (.18 + rnd() * .22), ph: rnd() * TAU, y: baja ? 9 + rnd() * 4 : -1, s: .75 + rnd() * .4, fl: 9 + rnd() * 4 }; });
    const IB = inst(z, gB, mB, MU.map(() => [0, 0, 0])), IW = inst(z, gW, mW, MU.flatMap(() => [[0, 0, 0], [0, 0, 0]]));
    /* ---------- telarañas en las esquinas altas ---------- */
    { const web = lienzo(256, 256, (x, w) => { x.strokeStyle = 'rgba(230,230,245,.8)'; x.lineWidth = 1.6; for (let i = 0; i <= 7; i++) { const a = i / 7 * PI / 2; x.beginPath(); x.moveTo(2, 2); x.lineTo(2 + Math.cos(a) * 340, 2 + Math.sin(a) * 340); x.stroke(); } for (let k = 1; k < 9; k++) { const rr = k * 30; x.beginPath(); for (let i = 0; i <= 7; i++) { const a = i / 7 * PI / 2, rq = rr * (i % 2 ? .93 : 1); const px = 2 + Math.cos(a) * rq, py = 2 + Math.sin(a) * rq; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } });
      const P = [], UV = []; esq.forEach((a, j) => [j, (j + 1) % NB].forEach(jj => { const V = pol(a, RV - .05), Cj = pol(bayA(jj), 15.7), t = V3(Cj.x - V.x, 0, Cj.z - V.z).normalize(), n = V3(CX - V.x, 0, CZ - V.z).normalize().multiplyScalar(.06), y0 = YB - .4, sz = 3.4 + (j % 3) * .5;
        const p0 = V3(V.x + n.x, y0, V.z + n.z), p1 = p0.clone().addScaledVector(t, sz), p2 = p0.clone(); p2.y -= sz; P.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z); UV.push(0, 1, 1, 1, 0, 0); }));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(UV), 2)); const m = new T.MeshBasicMaterial({ map: web, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false }); z.g.add(new T.Mesh(g, m)); tira(g); tira(m); }
    /* ---------- reflejos de las velas sobre las losas pulidas: charcos de luz alargados hacia el centro (aditivos, color por vértice, una sola malla y una llamada) ---------- */
    { const P = [], C = [], I = [], NU = 8, NV = 4;
      const rastro = (x0, z0, yaw, len, wid, col, gan, y) => { const dx = Math.sin(yaw), dz = Math.cos(yaw), px = Math.cos(yaw), pz = -Math.sin(yaw), b = P.length / 3;
        for (let i = 0; i <= NU; i++) { const u = i / NU, f = Math.pow(1 - u, 1.5) * (u < .06 ? .6 + u * 6.6 : 1), w = wid * (.55 + .45 * u); for (let k = 0; k <= NV; k++) { const v = k / NV * 2 - 1, m = Math.max(0, 1 - Math.pow(Math.abs(v), 1.7)) * f * gan; P.push(x0 + dx * u * len + px * v * w / 2, y, z0 + dz * u * len + pz * v * w / 2); C.push(col[0] * m, col[1] * m, col[2] * m); } }
        for (let i = 0; i < NU; i++) for (let k = 0; k < NV; k++) { const a = b + i * (NV + 1) + k, c = a + NV + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } };
      esq.forEach(a => { const yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), p = pol(a, 14.2 - .2), q = pol(a, RV - 1.7 - .4); rastro(p.x, p.z, yaw, 8.5, 2.2, [1, .62, .26], 1.0, .03); rastro(p.x, p.z, yaw, 3.4, 1.0, [1, .85, .55], 1.0, .032); rastro(q.x, q.z, yaw, 3.6, 1.2, [1, .55, .22], .8, .031); });
      for (let j = 0; j < NB; j++) { const a = bayA(j), yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), c = pol(a, 15.7 - .1); [-1, 1].forEach(s => { const w = loc(c, yaw, s * 5.3, 0, .5); rastro(w.x, w.z, yaw, 4.2, 1.1, [1, .6, .24], .75, .029); }); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3)); g.setIndex(I);
      const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide }); m.color.setScalar(.8); z.g.add(new T.Mesh(g, m)); tira(g); tira(m); }
    /* ---------- animación: llamas, fantasmas, murciélagos ---------- */
    const m4 = new T.Matrix4(), mb = new T.Matrix4(), mw = new T.Matrix4(), qa = new T.Quaternion(), qb = new T.Quaternion(), ev = V3(0, 1, 0), ez = V3(0, 0, 1), vp = V3(0, 0, 0), vs = V3(1, 1, 1), oL = new T.Object3D();
    z.ani.push((t, dv) => {
      for (let i = 0; i < llamas.length; i++) { const q = llamas[i], f = 1 + .16 * Math.sin(t * 13 + i * 5.1) + .1 * Math.sin(t * 7.7 + i * 2.3); oL.position.set(q[0] + .008 * Math.sin(t * 5 + i), q[1], q[2]); oL.scale.set(q[3] * (.9 + .1 * f), q[3] * f, q[3] * (.9 + .1 * f)); oL.rotation.set(0, 0, .09 * Math.sin(t * 6 + i * 3)); oL.updateMatrix(); IL.setMatrixAt(i, oL.matrix); } IL.instanceMatrix.needsUpdate = true;
      GH.forEach((q, i) => { const a = q.ph + t * q.w, x = CX + Math.cos(a) * q.r, zz = CZ + Math.sin(a) * q.r, y = q.y + .5 * Math.sin(t * .9 + q.ph * 3), yaw = Math.atan2(CX - x, CZ - zz); oL.position.set(x, y, zz); oL.rotation.set(.12 * Math.sin(t * 1.3 + i), yaw + .3 * Math.sin(t * .6 + i), .1 * Math.sin(t * 1.1 + i * 2)); oL.scale.setScalar(q.s); oL.updateMatrix(); IG.setMatrixAt(i, oL.matrix); }); IG.instanceMatrix.needsUpdate = true;
      MU.forEach((q, i) => { const a = q.ph + t * q.w, r = q.r + 1.1 * Math.sin(t * .6 + q.ph * 2), x = CX + Math.cos(a) * r, zz = CZ + Math.sin(a) * r, y0 = q.y > 0 ? q.y : Math.max(13.5, YB + HV * Math.pow(Math.max(1 - Math.min(r / 16, 1), 0), .62) - 2.2 - (i % 3)), y = y0 + .45 * Math.sin(t * 1.7 + q.ph * 3), sg = Math.sign(q.w), vx = -Math.sin(a) * sg, vz = Math.cos(a) * sg, yaw = Math.atan2(vx, vz), fl = Math.sin(t * q.fl + q.ph) * .85;
        qa.setFromAxisAngle(ev, yaw); qb.setFromAxisAngle(ez, -sg * .35); qa.multiply(qb); vp.set(x, y, zz); vs.setScalar(q.s); mb.compose(vp, qa, vs); IB.setMatrixAt(i, mb);
        mw.makeRotationZ(fl); m4.multiplyMatrices(mb, mw); IW.setMatrixAt(i * 2, m4); mw.makeRotationZ(-fl); m4.multiplyMatrices(mb, mw); mw.makeScale(-1, 1, 1); m4.multiply(mw); IW.setMatrixAt(i * 2 + 1, m4); }); IB.instanceMatrix.needsUpdate = true; IW.instanceMatrix.needsUpdate = true; });
    return { llamas };
  };

  /* ================================================================ piezas comunes de las fiestas (se crean una vez) */
  function piezas(X) { if (H.pz) return H.pz; const { T, U, lienzo, mat, TAU } = X, { B, CI, ES: EF, CO, TO, LA, tubo, forma, une } = U, P = H.pz = {};
    const cor = (r, n) => { const l = []; for (let k = 0; k < (n || 40); k++) { const t = k / (n || 40) * TAU; l.push([Math.pow(Math.sin(t), 3) * r, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * r]); } return l; };
    P.cor = cor; P.gCorazon = (() => { const g = forma(cor(.5), .16, .07); g.translate(0, 0, -.08); return une([[g, 0xffffff]]); })();
    P.gGlobo = une([[EF(.34, 16, 12), 0xffffff, o => o.scale.set(1, 1.2, 1)], [CO(.05, .08, 6), 0xdddddd, o => o.position.y = -.43], [CI(.004, .004, 1.3, 3), 0x888888, o => o.position.y = -1.1]]);
    P.gGloboC = (() => { const g = forma(cor(.42), .22, .09); g.translate(0, 0, -.11); return une([[g, 0xffffff], [CI(.004, .004, 1.3, 3), 0x888888, o => o.position.y = -1]]); })();
    P.gHuevo = LA([[0, -.5], [.2, -.47], [.33, -.36], [.4, -.18], [.41, 0], [.37, .2], [.28, .38], [.16, .5], [0, .55]], 24);
    P.mHuevo = [0, 1, 2, 3].map(n => new T.MeshStandardMaterial({ roughness: .45, map: lienzo(256, 256, (x, w, h) => { const C = [['#ffd0e0', '#ff6fa8', '#fff', '#5ac8ff'], ['#c8f0ff', '#5a9aff', '#fff36a', '#ff8ac0'], ['#fff3a8', '#ffb030', '#7ad86a', '#fff'], ['#d8c8ff', '#8a5aff', '#ffe36a', '#7af0d0']][n]; x.fillStyle = C[0]; x.fillRect(0, 0, w, h); x.lineWidth = 12; [[.22, 1], [.5, 2], [.78, 3]].forEach(q => { x.strokeStyle = C[q[1]]; x.beginPath(); for (let k = 0; k <= 16; k++) { const xx = k * w / 16, yy = h * q[0] + (n % 2 ? (k % 2 ? 14 : -14) : Math.sin(k * 1.57) * 12); if (k) x.lineTo(xx, yy); else x.moveTo(xx, yy); } x.stroke(); }); x.fillStyle = C[1]; for (let k = 0; k < 16; k++) { x.beginPath(); x.arc(k * w / 16 + 8, h * .36, 7, 0, TAU); x.arc(k * w / 16 + 8, h * .64, 7, 0, TAU); x.fill(); } }) }));
    /* regalo con lazo */ P.gRegalo = une([[B(1, .8, 1), 0xffffff, o => o.position.y = .4], [B(1.03, .82, .16), 0xfff2c0, o => o.position.y = .41], [B(.16, .82, 1.03), 0xfff2c0, o => o.position.y = .41], [TO(.14, .05, 6, 12), 0xfff2c0, o => { o.position.set(-.14, .9, 0); o.rotation.y = .4; }], [TO(.14, .05, 6, 12), 0xfff2c0, o => { o.position.set(.14, .9, 0); o.rotation.y = -.4; }]]);
    /* bastón de caramelo */ P.gBaston = tubo([[0, 0, 0], [0, 1.5, 0], [0, 2, 0], [.14, 2.3, 0], [.4, 2.4, 0], [.64, 2.26, 0], [.72, 2, 0]], .1, 10, 40); P.mBaston = new T.MeshStandardMaterial({ roughness: .3, map: lienzo(64, 64, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#e0202a'; for (let k = -2; k < 4; k++) { x.beginPath(); x.moveTo(k * 32, 0); x.lineTo(k * 32 + 16, 0); x.lineTo(k * 32 + 16 + 64, 64); x.lineTo(k * 32 + 64, 64); x.fill(); } }, { rep: 1 }) }); P.mBaston.map.repeat.set(12, 1);
    /* muñeco de nieve: cuerpo + cabeza aparte para que mire */ P.gNieveC = une([[EF(.62, 18, 14), 0xffffff, o => o.position.y = .55], [EF(.45, 18, 14), 0xffffff, o => o.position.y = 1.35], [EF(.045, 6, 5), 0x1a1a1a, o => o.position.set(0, 1.45, .43)], [EF(.045, 6, 5), 0x1a1a1a, o => o.position.set(0, 1.2, .43)], [CI(.02, .025, .8, 5), 0x4a3020, o => { o.position.set(-.7, 1.5, 0); o.rotation.z = 1; }], [CI(.02, .025, .8, 5), 0x4a3020, o => { o.position.set(.7, 1.5, 0); o.rotation.z = -1; }], [TO(.3, .09, 8, 18), 0xd02a2a, o => { o.position.y = 1.78; o.rotation.x = Math.PI / 2; }]]);
    P.gNieveH = une([[EF(.33, 16, 12), 0xffffff], [CO(.06, .34, 8), 0xff8a1c, o => { o.position.set(0, 0, .44); o.rotation.x = Math.PI / 2; }], [EF(.04, 6, 5), 0x1a1a1a, o => o.position.set(-.12, .1, .3)], [EF(.04, 6, 5), 0x1a1a1a, o => o.position.set(.12, .1, .3)], [CI(.25, .25, .34, 14), 0x1a1a22, o => o.position.y = .42], [CI(.38, .38, .04, 16), 0x1a1a22, o => o.position.y = .26]]);
    /* conejo */ P.gConejo = une([[EF(.3, 14, 10), 0xffffff, o => { o.position.set(0, .3, 0); o.scale.set(.85, .95, 1.15); }], [EF(.21, 14, 10), 0xffffff, o => o.position.set(0, .68, .2)], [EF(.07, 8, 6), 0xffffff, o => { o.position.set(-.08, 1.02, .16); o.scale.set(.75, 3.2, .45); }], [EF(.07, 8, 6), 0xffffff, o => { o.position.set(.08, 1.02, .16); o.scale.set(.75, 3.2, .45); }], [EF(.04, 6, 5), 0xffb0c8, o => { o.position.set(-.08, 1.02, .19); o.scale.set(.6, 2.8, .4); }], [EF(.04, 6, 5), 0xffb0c8, o => { o.position.set(.08, 1.02, .19); o.scale.set(.6, 2.8, .4); }], [EF(.1, 8, 6), 0xffffff, o => o.position.set(0, .26, -.36)], [EF(.03, 6, 5), 0x1a1a1a, o => o.position.set(-.09, .74, .37)], [EF(.03, 6, 5), 0x1a1a1a, o => o.position.set(.09, .74, .37)], [EF(.03, 6, 5), 0xff7a9a, o => o.position.set(0, .66, .41)], [EF(.09, 8, 6), 0xffffff, o => { o.position.set(-.14, .08, .2); o.scale.set(1, .7, 1.7); }], [EF(.09, 8, 6), 0xffffff, o => { o.position.set(.14, .08, .2); o.scale.set(1, .7, 1.7); }]]);
    /* pollito */ P.gPollo = une([[EF(.2, 12, 10), 0xffe04a, o => o.position.y = .2], [EF(.14, 12, 10), 0xffe04a, o => o.position.set(0, .44, .06)], [CO(.04, .1, 6), 0xff8a1c, o => { o.position.set(0, .43, .22); o.rotation.x = Math.PI / 2; }], [EF(.022, 6, 5), 0x1a1a1a, o => o.position.set(-.06, .49, .17)], [EF(.022, 6, 5), 0x1a1a1a, o => o.position.set(.06, .49, .17)], [EF(.08, 8, 6), 0xffd020, o => { o.position.set(-.2, .22, 0); o.scale.set(.4, 1, 1.3); }], [EF(.08, 8, 6), 0xffd020, o => { o.position.set(.2, .22, 0); o.scale.set(.4, 1, 1.3); }]]);
    /* mariposa (dos alas) y pájaro simple */ P.gAla = une([[forma([[0, 0], [.2, .22], [.3, .1], [.24, -.04], [.3, -.16], [.16, -.24]], .004), 0xffffff, o => o.rotation.x = -Math.PI / 2]]);
    /* cisne */ P.gCisne = une([[H.bulto(.5, .8, .62, 1.3, 2), 0xffffff, o => o.position.y = .22], [tubo([[0, .3, .5], [0, .8, .72], [0, 1.15, .56], [0, 1.25, .7]], .08, 8, 16), 0xffffff], [EF(.11, 10, 8), 0xffffff, o => o.position.set(0, 1.26, .74)], [CO(.05, .2, 6), 0xff8a1c, o => { o.position.set(0, 1.22, .9); o.rotation.x = Math.PI / 2 + .3; }], [H.bulto(.3, .25, .7, 1.3, 1), 0xf4f4f4, o => { o.position.set(-.36, .42, -.1); o.rotation.z = .3; }], [H.bulto(.3, .25, .7, 1.3, 1), 0xf4f4f4, o => { o.position.set(.36, .42, -.1); o.rotation.z = -.3; }]]);
    /* pavo */ P.gPavo = une([[H.bulto(.34, 1, 1, 1.2, 2), 0x6a4026, o => o.position.y = .5], [tubo([[0, .6, .3], [0, .95, .42], [0, 1.1, .4]], .07, 8, 10), 0x7a4a2e], [EF(.1, 10, 8), 0x8a5a3a, o => o.position.set(0, 1.14, .42)], [CO(.035, .12, 6), 0xe8b030, o => { o.position.set(0, 1.12, .55); o.rotation.x = Math.PI / 2; }], [EF(.05, 6, 5), 0xd02a2a, o => { o.position.set(0, 1.02, .5); o.scale.set(.7, 1.6, .7); }], [CI(.02, .02, .3, 5), 0xe8b030, o => o.position.set(-.1, .12, 0)], [CI(.02, .02, .3, 5), 0xe8b030, o => o.position.set(.1, .12, 0)]].concat([-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => [B(.17, .7, .02), k % 2 ? 0xc8702a : 0x4a2a1a, o => { o.position.set(Math.sin(k * .32) * .5, .62 + Math.cos(k * .32) * .5, -.3); o.rotation.z = -k * .32; o.rotation.x = -.25; }])));
    /* oveja */ P.gOveja = une([[H.bulto(.42, 1, .85, 1.35, 2), 0xffffff, o => o.position.y = .55], [EF(.17, 10, 8), 0x2a2a2a, o => { o.position.set(0, .7, .62); o.scale.set(.85, 1, 1.25); }]].concat([[-.2, .3], [.2, .3], [-.2, -.3], [.2, -.3]].map(q => [CI(.045, .04, .34, 6), 0x2a2a2a, o => o.position.set(q[0], .17, q[1])])));
    /* flor, tallo y mata de hierba (muy ligeras: se siembran a cientos) */ P.gFlor = une([0, 1, 2, 3, 4, 5].map(k => [EF(.07, 6, 4), 0xffffff, o => { o.position.set(Math.cos(k / 6 * TAU) * .1, .42, Math.sin(k / 6 * TAU) * .1); o.scale.set(1, .35, 1); }])); P.gTallo = une([[CI(.012, .016, .42, 4), 0xffffff, o => o.position.y = .21], [EF(.05, 6, 4), 0xffe04a * 0 + 0xfff09a, o => { o.position.y = .44; o.scale.y = .6; }]]); P.gMata = une([0, 1, 2, 3, 4, 5, 6].map(k => [forma([[-.035, 0], [.035, 0], [0, .34 + (k % 3) * .1]], .002), k % 2 ? 0x5ac84a : 0x3aa83a, o => { o.position.set(Math.cos(k * 2.4) * .07, 0, Math.sin(k * 2.4) * .07); o.rotation.y = k * 1.3; o.rotation.x = .25 + (k % 3) * .12; }]));
    /* seta */ P.gSeta = une([[CI(.12, .16, .5, 10), 0xf2ead8, o => o.position.y = .25], [EF(.42, 16, 8, 0, TAU, 0, Math.PI / 2), 0xffffff, o => { o.position.y = .45; o.scale.y = .7; }]]);
    return P; }
  const pongo = (X, zona, geo, m, x, y, z, ry, e) => { const o = new X.T.Mesh(geo, m.isMaterial ? m : X.mat(m)); o.position.set(x, y, z); o.rotation.y = ry || 0; if (e !== undefined) o.scale.setScalar(e); zona.g.add(o); return o; };
  /* flores, hierba y helechos a los lados */
  const verde = (X, z, sA, sB, n, flores, tam, colores) => { const P = piezas(X), L = { fern_02_0: [], fern_02_3: [] }, F = [], M = [], C = colores || [0xff5a8a, 0xffe04a, 0xffffff, 0xb07aff, 0xff9a3c, 0x5ac8ff]; H.reparte(z, n, sA, sB, 1.9, 20, (x, y, zz) => { const r = X.rnd(); if (flores && r < .6) F.push([x, y, zz, X.rnd() * X.TAU, (tam || 1) * (.8 + X.rnd() * .9), 0, 0, H.elige(C)]); else if (r < .85) M.push([x, y, zz, X.rnd() * X.TAU, (tam || 1) * (.7 + X.rnd() * .8)]); else L[r < .93 ? 'fern_02_0' : 'fern_02_3'].push([x, y - .03, zz, X.rnd() * X.TAU, 1.6 * (tam || 1) * (.7 + X.rnd() * .7)]); }, { pot: 1.7 }); Object.keys(L).forEach(k => X.siembra(z, k, L[k])); if (F.length) { X.inst(z, P.gFlor, X.mat({ rough: .7 }), F); X.inst(z, P.gTallo, X.mat({ rough: .9, color: 0x3a9a3a }), F.map(f => f.slice(0, 5))); } if (M.length) X.inst(z, P.gMata, X.mat({ rough: .95, lado: 2 }), M); };

  /* ================================================================ NAVIDAD: el pueblo nevado, el tren de juguete y la bajada en trineo */
  ES.navidad = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, halo, luz, luzViva, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, tubo, forma, une } = U, z = Z.navidad, P = piezas(X);
    H.valle(z, 'pNavidad+3.5', 'pPascua-3.5', { tex: 'nieve', rep: 7, H: 15, amp: .9, ancho: 24, rough: .8, color: (x, zz) => H.col(0xffffff, 0xc8dcff, .5 + .5 * Math.sin(x * .09) * Math.cos(zz * .1)) });
    const s0 = R.sK('pNavidad') + 8, sP = R.sK('pueblo'), sT = R.sK('tren'), sCo = R.sK('colina'), sTr = R.sK('trineo'), s1 = R.sK('pPascua') - 8, COL = [[1, .25, .2], [.3, 1, .4], [1, .8, .25], [.35, .6, 1], [1, .4, .8]];
    /* pinos nevados */ { const L = []; H.reparte(z, 120, s0, s1, 7, 40, (x, y, zz, d) => L.push([x, y - .2, zz, rnd() * TAU, 1 + rnd() * 1.3 + d * .02])); H.arboles(z, 'pino', L, 0x5a4030);  }
    /* el pueblo: casas con nieve en el tejado, farolas y guirnaldas de luces sobre el paso */
    const casas = [[-22, -11, 6, 5], [-13, 10.5, 7, 5.5], [-4, -12, 5.5, 5], [5, 11, 6, 5], [14, -11.5, 7, 5.5], [24, 12, 5.5, 5], [33, -12, 6, 5], [-30, 12, 5.5, 4.6]];
    casas.forEach((c, k) => { const s = sP + c[0], p = R.en(s, c[1], 0), y = z.alto(p.x, p.z) - .25, ry = R.rumbo(s) + (c[1] > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.PI; H.casa(z, p.x, y, p.z, ry, { w: c[2], d: c[3], h: 3.2 + (k % 3) * .4, tejado: 'nieve', muro: [0xf2e6d0, 0xe8c8b0, 0xd8e0c8, 0xf0d8d8][k % 4], vigas: [0x4a2e1c, 0x7a2a22, 0x2a4a34][k % 3], puerta: [0xb02a2a, 0x2a6a3a, 0x7a3a22][k % 3] }); const q = R.en(s, c[1] * .62, 0); luz(z, q.x, z.alto(q.x, q.z) + 2.2, q.z, 0xffc070, 1, 13); });
    for (let k = 0; k < 7; k++) { const s = sP - 26 + k * 10, a = R.en(s, -5.5, 5.2).clone(), b = R.en(s, 5.5, 5.2).clone(); H.guirnalda(z, a, b, 14, COL, 1.1, 1.5, k % 2 ? 'alterna' : 0); [a, b].forEach(p => malla(z, CI(.05, .07, 5.6, 6), mat({ color: 0x3a2a20, vcol: false }), o => o.position.set(p.x, p.y - 2.75, p.z))); }
    [[-18, 4.2], [0, -4.2], [18, 4.2], [36, -4.4]].forEach(q => { const p = R.en(sP + q[0], q[1], 0); H.farola(z, p.x, z.alto(p.x, p.z) - .1, p.z, R.rumbo(sP + q[0]), [1, .8, .5], 1, true); });
    /* el gran árbol de la plaza, con espiral de luces, estrella y regalos */
    const pA = R.en(sP + 23.5, -10, 0).clone(), yA = z.alto(pA.x, pA.z) - .2; pongo(X, z, H.gPino(), mat({ rough: .9 }), pA.x, yA - 2, pA.z, 0, 3.4); pongo(X, z, H.gPinoT(), mat({ tex: 'corteza', color: 0x5a4030 }), pA.x, yA, pA.z, 0, 3);
    for (let k = 0; k < 70; k++) { const f = k / 70, a = f * TAU * 6, r = 4.9 * (1 - f) + .3, c = COL[k % 5]; halo(z, pA.x + Math.cos(a) * r, yA + 4.2 + f * 14.6, pA.z + Math.sin(a) * r, 1.5, c, k % 3 ? 0 : 51 + (k % 2) * .5); } halo(z, pA.x, yA + 19.6, pA.z, 9, [1, .9, .5], .3); malla(z, une([[forma([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const a = -Math.PI / 2 + k * TAU / 10 + Math.PI, r = k % 2 ? .4 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; }), .2), 0xffe36a]]), mat({ emis: 0xffc030, emisInt: 1.2, vcol: true }), o => { o.position.set(pA.x, yA + 19.6, pA.z); o.rotation.y = R.rumbo(sP + 20) + Math.PI / 2; });
    luz(z, pA.x - 4, yA + 4, pA.z, 0xffd070, 1.4, 22);
    { const L = []; for (let k = 0; k < 26; k++) { const a = rnd() * TAU, r = 3.6 + rnd() * 3.4, e = .5 + rnd() * .8; L.push([pA.x + Math.cos(a) * r, z.alto(pA.x + Math.cos(a) * r, pA.z + Math.sin(a) * r) - .05, pA.z + Math.sin(a) * r, rnd() * TAU, e, 0, 0, [0xd02a2a, 0x2a8a3a, 0x2a5ad0, 0xe8b030, 0xb03ac0][k % 5]]); } H.reparte(z, 30, sP - 30, sT + 20, 2.4, 7, (x, y, zz) => L.push([x, y - .05, zz, rnd() * TAU, .35 + rnd() * .5, 0, 0, [0xd02a2a, 0x2a8a3a, 0x2a5ad0, 0xe8b030, 0xb03ac0][Math.floor(rnd() * 5)]])); inst(z, P.gRegalo, mat({ rough: .5 }), L); }
    /* bastones de caramelo y arcos de la bajada */
    /* pocos y alternos (cuatro por tramo): que marquen el camino sin repetirse */
    { const L = [], tramo = (a, b, d, e, luzH) => { for (let k = 0; k < 4; k++) { const s = mz(a, b, (k + .5) / 4), sd = k % 2 ? 1 : -1, p = R.en(s, sd * d, 0), y = z.alto(p.x, p.z); L.push([p.x, y - .1, p.z, R.rumbo(s) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2), e]); if (luzH) halo(z, p.x, y + 3.7, p.z, 2.2, sd > 0 ? [1, .3, .25] : [.3, 1, .4], 51 + (k % 2) * .5); } }; tramo(s0 + 2, sP - 30, 2.6, 1, false); tramo(sCo + 10, sTr + 34, 2.9, 1.5, true); inst(z, P.gBaston, P.mBaston, L); }
    /* muñecos de nieve que te siguen con la mirada; uno saluda con el sombrero */
    const MU = []; [[s0 + 14, -3.4], [sP - 16, 3.6], [sP + 9, -3.5], [sT - 16, 3.4], [sT + 16, 3.8], [sCo - 6, -3.6], [s1 - 30, 3.6], [s1 - 14, -3.4]].forEach((q, k) => { const p = R.en(q[0], q[1], 0), y = z.alto(p.x, p.z) - .1, e = .9 + (k % 3) * .2, ry = R.rumbo(q[0]) + (q[1] > 0 ? -Math.PI / 2 : Math.PI / 2); pongo(X, z, P.gNieveC, mat({ rough: .8 }), p.x, y, p.z, ry, e); const h = pongo(X, z, P.gNieveH, mat({ rough: .8 }), p.x, y + 2.15 * e, p.z, ry, e); MU.push({ h, y: y + 2.15 * e, s: q[0], t: -1 }); alPasar(q[0] - 9, () => { MU[k].t = 0; if (X.SN) X.SN.fx('pop', cl(q[1], -1, 1), .35, .8 + rnd() * .5); }); });
    /* duendes con gorro que tiran bolas de nieve (se quedan cortas) */
    const DU = []; [[sP - 8, 5.2, 0x2a8a3a], [sP + 2, -5.4, 0xb02a2a], [sT - 6, -5, 0x2a8a3a], [sT + 4, 5.6, 0xb02a2a], [sP + 26, -5.5, 0x2a8a3a]].forEach((q, k) => { const p = R.en(q[0], q[1], 0), a = actor(z, 'Rogue_Hooded', p.x, z.alto(p.x, p.z) - .05, p.z, R.rumbo(q[0]) + (q[1] > 0 ? -Math.PI / 2 : Math.PI / 2), .78, 'Idle', { tinte: q[2] }); H.gorro(a, 'punta', k % 2 ? 0x2a8a3a : 0xd02a2a, 0xffffff); DU.push(a);
      alPasar(q[0] - 12, () => { a.toca('Throw', { una: true, otra: true, luego: 'Cheer' }); setTimeout(() => { const g = a.g.position, v = X.posV, dx = v.x - g.x, dz = v.z - g.z, d = Math.hypot(dx, dz), k2 = Math.max(0, d - 2.4) / d / .9; chispa(5, g.x, g.y + 1.5, g.z, () => [dx * k2 + (rnd() - .5) * .6, 4.2 + rnd() * .6, dz * k2 + (rnd() - .5) * .6], [1, 1, 1], .22, .9, 1.9, 0, 1); if (X.SN) X.SN.soplo(.05, 1800, 500, .25, cl(q[1], -1, 1)); }, 420); if (k === 0) X.mira(1.2, .1, 3); }); });
    /* el tren de juguete: da vueltas en su montículo */
    const pT = R.en(sT, -11.5, 0).clone(), yT = z.alto(pT.x, pT.z) + .7; malla(z, une([[CI(5.8, 6.6, 1.6, 40), 0xffffff, o => o.position.y = -.8, { uv: 3 }]]), mat({ tex: 'nieve' }), o => o.position.set(pT.x, yT, pT.z)); malla(z, une([[TO(4.3, .05, 6, 60), 0x8a8a96, o => o.rotation.x = Math.PI / 2], [TO(4.9, .05, 6, 60), 0x8a8a96, o => o.rotation.x = Math.PI / 2]]), mat({ rough: .4, metal: .8 }), o => o.position.set(pT.x, yT + .06, pT.z));
    const gLoco = une([[B(.7, .5, 1.5), 0xd02a2a, o => o.position.y = .5], [CI(.3, .3, 1, 16), 0x2a8a3a, o => { o.position.set(0, .82, .2); o.rotation.x = Math.PI / 2; }], [B(.72, .8, .6), 0xd02a2a, o => o.position.set(0, 1.05, -.45)], [B(.86, .08, .76), 0xe8b030, o => o.position.set(0, 1.48, -.45)], [CI(.1, .14, .5, 10), 0x1a1a22, o => o.position.set(0, 1.3, .5)], [CO(.2, .2, 10), 0xe8b030, o => { o.position.set(0, 1.6, .5); o.rotation.x = Math.PI; }]].concat([[-.38, .45], [.38, .45], [-.38, -.45], [.38, -.45]].map(q => [CI(.24, .24, .08, 14), 0xe8b030, o => { o.position.set(q[0], .25, q[1]); o.rotation.z = Math.PI / 2; }]))), gVag = une([[B(.7, .5, 1.2), 0xffffff, o => o.position.y = .5], [B(.5, .3, .9), 0xfff2c0, o => o.position.y = .85]].concat([[-.38, .35], [.38, .35], [-.38, -.35], [.38, -.35]].map(q => [CI(.2, .2, .08, 12), 0xe8b030, o => { o.position.set(q[0], .22, q[1]); o.rotation.z = Math.PI / 2; }])));
    const TREN = [pongo(X, z, gLoco, mat({ rough: .4 }), 0, 0, 0)].concat([0x2a5ad0, 0x2a8a3a, 0xe8b030].map(c => pongo(X, z, gVag, mat({ rough: .4, color: c }), 0, 0, 0))); luz(z, pT.x, yT + 2.5, pT.z, 0xffd9a0, 1.1, 14); alPasar(sT - 14, () => { if (X.SN) { X.SN.silbido(-.6); setTimeout(() => X.SN && X.SN.silbido(-.6), 500); } X.mira(-1.2, .1, 3); });
    /* campanas del pueblo y cascabeles en la bajada */ alPasar(sP - 6, () => { if (X.SN) [0, 1, 2, 3].forEach(k => setTimeout(() => X.SN && X.SN.campana([523, 659, 784, 1046][k], .09, .4), k * 420)); }); alPasar(sTr - 12, () => { if (X.SN) { X.SN.fx('ooh', 0, .3); for (let k = 0; k < 14; k++) setTimeout(() => X.SN && X.SN.nota(3200 + (k % 3) * 400, .03, .12, 'triangle', Math.sin(k), .003), k * 160); } X.mira(0, .5, 3); });
    let tN = 0;
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV; MU.forEach((m, i) => { const ob = Math.atan2(Pv.x - m.h.position.x, Pv.z - m.h.position.z); let d = ob - m.h.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.h.rotation.y += d * Math.min(1, dv * 3); if (m.t >= 0) { m.t += dv; m.h.position.y = m.y + Math.sin(Math.min(1, m.t / .6) * Math.PI) * .5; if (m.t > .6) m.t = -1; } });
      TREN.forEach((v, i) => { const a = t * .7 - i * .31; v.position.set(pT.x + Math.cos(a) * 4.6, yT + .05, pT.z + Math.sin(a) * 4.6); v.rotation.y = -a; }); if (corre && rnd() < dv * 5 && Math.abs(s - sT) < 40) { const v = TREN[0].position; chispa(1, v.x, v.y + 1.8, v.z, () => [0, 1.2, 0], [.9, .9, .95], .5, 1.6, -.05, 1, 1); }
      DU.forEach(a => { if (a.nom !== 'Throw') a.mira(Pv.x, Pv.z, dv, 2); });
      /* nieve */ if (corre) { tN -= dv; if (tN <= 0) { tN = .05; chispa(6, Pv.x + X.fw.x * 9, Pv.y + 7, Pv.z + X.fw.z * 9, () => [(rnd() - .5) * .8, -1.6 - rnd(), (rnd() - .5) * .8, (rnd() - .5) * 30, rnd() * 4, (rnd() - .5) * 30], [1, 1, 1], .06, 6, 0, 0, 1); } } });
  };

  /* ================================================================ PASCUA: la pradera de los huevos pintados */
  ES.pascua = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, halo, luz, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, tubo, forma, une } = U, z = Z.pascua, P = piezas(X);
    H.valle(z, 'pPascua+3.5', 'pValentin-3.5', { tex: 'hierba', rep: 5, H: 11, amp: 1, ancho: 24, color: (x, zz) => H.col(0xc8f08a, 0x8ad86a, .5 + .5 * Math.sin(x * .12) * Math.cos(zz * .1)) });
    const s0 = R.sK('pPascua') + 8, sH = R.sK('huevos'), s1 = R.sK('pValentin') - 8;
    verde(X, z, s0, s1, 420, true); { const L = []; H.reparte(z, 46, s0, s1, 9, 38, (x, y, zz, d) => L.push([x, y - .2, zz, rnd() * TAU, 1.2 + rnd() + d * .02, 0, 0, [0x9ae06a, 0xffb0d0, 0xc8f08a, 0xfff0a0, 0xffc8e0][Math.floor(rnd() * 5)]])); H.arboles(z, 'copa', L, 0x8a6a48); }
    /* huevos gigantes pintados */ { const L = [[], [], [], []]; H.reparte(z, 44, s0, s1, 3.4, 22, (x, y, zz, d) => { const e = d < 6 ? .8 + rnd() * .8 : 1.4 + rnd() * 3; L[Math.floor(rnd() * 4)].push([x, y + e * .42, zz, rnd() * TAU, e, (rnd() - .5) * .5, (rnd() - .5) * .5]); }, { llano: 3 }); L.forEach((l, k) => inst(z, P.gHuevo, P.mHuevo[k], l)); const m = []; H.reparte(z, 60, s0, s1, 2, 9, (x, y, zz) => m.push([x, y + .09, zz, rnd() * TAU, .2 + rnd() * .12, rnd(), rnd()])); inst(z, P.gHuevo, P.mHuevo[1], m.slice(0, 30)); inst(z, P.gHuevo, P.mHuevo[2], m.slice(30)); }
    /* conejos que brincan, con sus cestas */
    const CO2 = []; H.reparte(z, 12, s0 + 4, s1 - 4, 3.2, 8, (x, y, zz, d, s, lado, k) => { const c = pongo(X, z, P.gConejo, mat({ rough: .9, color: [0xffffff, 0xf0d8c0, 0xd8d8e0, 0xc8a888][k % 4] }), x, y, zz, R.rumbo(s) + (lado > 0 ? -Math.PI / 2 : Math.PI / 2), 1.2 + rnd() * .5); CO2.push({ c, y, f: rnd() * 9, v: 2.2 + rnd() }); if (k % 2) pone(z, 'wicker_basket_02', x + .8, y, zz + .5, rnd() * 3, 2.2); });
    const conejoR = actor(z, 'Rogue_Hooded', 0, 0, 0, 0, .8, 'Cheer', { tinte: 0xf8e8f0 }); { const p = R.en(sH - 6, -4.6, 0); conejoR.g.position.set(p.x, z.alto(p.x, p.z), p.z); conejoR.g.rotation.y = R.rumbo(sH - 6) + Math.PI / 2; H.gorro(conejoR, 'orejas', 0xffffff, 0xffb0c8); }
    /* el gran huevo que se abre y suelta pollitos y confeti */
    const pG = R.en(sH + 2, 6, 0).clone(), yG = z.alto(pG.x, pG.z), gM = new T.Group(); gM.position.set(pG.x, yG + 1.4, pG.z); z.g.add(gM); const mA = new T.Mesh(new T.LatheGeometry([[0, -.5], [.2, -.47], [.33, -.36], [.4, -.18], [.41, 0]].map(q => new T.Vector2(q[0], q[1])), 24), P.mHuevo[0].clone()), mB = new T.Mesh(new T.LatheGeometry([[.41, 0], [.37, .2], [.28, .38], [.16, .5], [0, .55]].map(q => new T.Vector2(q[0], q[1])), 24), mA.material); mA.material.side = T.DoubleSide; gM.scale.setScalar(3.4); const tapa = new T.Group(); tapa.position.set(-.41, 0, 0); mB.position.x = .41; tapa.add(mB); gM.add(mA, tapa);
    const POL = [0, 1, 2, 3, 4].map(k => pongo(X, z, P.gPollo, mat({ rough: .9 }), pG.x, yG + 1.2, pG.z, 0, 1.6)); let tG = -1; alPasar(sH - 10, () => { tG = 0; if (X.SN) { X.SN.fx('pop-grave', .6, .5); X.SN.fx('magia-acierto', .5, .35); } chispa(120, pG.x, yG + 2.4, pG.z, X.esfera(6), () => X.PALETA[Math.floor(rnd() * 7)], .1, 2.6, .6, .8, 1); X.mira(1.2, .2, 3); });
    X.alReiniciar.push(() => { tG = -1; });
    /* mariposas: ala pintada y recortada, bisagra en el cuerpo, inclinadas y de cara a donde vuelan; diez y lejos del eje */
    const txAla = X.lienzo(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(6, 60); x.bezierCurveTo(20, 0, 110, -6, 122, 30); x.bezierCurveTo(126, 52, 80, 64, 30, 66); x.bezierCurveTo(90, 70, 104, 96, 84, 116); x.bezierCurveTo(60, 130, 22, 108, 6, 70); x.fill(); x.strokeStyle = '#1a1216'; x.lineWidth = 7; x.stroke(); x.lineWidth = 2.5; [[110, 22], [96, 50], [84, 104], [52, 112]].forEach(q => { x.beginPath(); x.moveTo(8, 64); x.lineTo(q[0], q[1]); x.stroke(); }); x.fillStyle = '#1a1216'; [[98, 26, 9], [70, 18, 6], [74, 98, 8]].forEach(q => { x.beginPath(); x.arc(q[0], q[1], q[2], 0, TAU); x.fill(); }); x.fillRect(0, 22, 9, 92); });
    const gAla2 = new T.PlaneGeometry(.3, .3); gAla2.translate(.15, 0, 0); gAla2.rotateX(-Math.PI / 2);
    const mAla = [0xff6fa8, 0x5ac8ff, 0xffe36a, 0xb07aff, 0xff9a3c].map(c => new T.MeshBasicMaterial({ color: c, map: txAla, alphaTest: .5, side: T.DoubleSide }));
    const MA = []; for (let k = 0; k < 10; k++) { const g = new T.Group(), c = mAla[k % 5], a = new T.Mesh(gAla2, c), b = new T.Mesh(gAla2, c); b.scale.x = -1; g.add(a, b); g.rotation.order = 'YXZ'; g.scale.setScalar(1.3); z.g.add(g); const s = mz(s0, s1, (k + rnd()) / 10), p = R.en(s, (k % 2 ? 1 : -1) * (4.6 + rnd() * 4), 0); MA.push({ g, a, b, x: p.x, y: z.alto(p.x, p.z) + 1.7 + rnd() * 1.3, z: p.z, f: rnd() * 9 }); }
    pone(z, 'wooden_picnic_table', 0, 0, 0, 0, 1, o => { const p = R.en(sH + 22, -7, 0); o.position.set(p.x, z.alto(p.x, p.z), p.z); o.rotation.y = R.rumbo(sH + 22); }); pone(z, 'painted_wooden_bench', 0, 0, 0, 0, 1.3, o => { const p = R.en(s0 + 12, 5, 0); o.position.set(p.x, z.alto(p.x, p.z), p.z); o.rotation.y = R.rumbo(s0 + 12) - Math.PI / 2; });
    alPasar(s0 + 2, () => { if (X.SN) X.SN.fx('ambiente-pajaros', 0, .35); }); alPasar(sH + 14, () => { if (X.SN) X.SN.fx('ambiente-pajaros', 0, .3); });
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV; CO2.forEach(o => { const u = (t * o.v + o.f) % 3; o.c.position.y = o.y + (u < 1 ? Math.sin(u * Math.PI) * .55 : 0); o.c.rotation.x = u < 1 ? -Math.sin(u * TAU) * .25 : 0; });
      conejoR.mira(Pv.x, Pv.z, dv, 2); MA.forEach(m => { m.g.position.set(m.x + Math.sin(t * .7 + m.f) * 2.4, m.y + Math.sin(t * 1.9 + m.f) * .5, m.z + Math.cos(t * .6 + m.f * 2) * 2.4); m.g.rotation.y = Math.atan2(Math.cos(t * .7 + m.f) * .7, -Math.sin(t * .6 + m.f * 2) * .6) + Math.PI; m.g.rotation.x = .38; const w = .25 + Math.sin(t * 15 + m.f) * .85; m.a.rotation.z = w; m.b.rotation.z = -w; });
      if (tG >= 0) { tG += dv; const k = ss(0, .7, tG); tapa.rotation.z = k * 1.9; POL.forEach((p, i) => { const u = cl((tG - .2 - i * .12) / .9, 0, 1), a = i / 5 * TAU; p.position.set(pG.x + Math.cos(a) * u * 2.6, yG + 1.2 + Math.sin(u * Math.PI) * 2.4 - u * 1.2, pG.z + Math.sin(a) * u * 2.6); p.rotation.y = t * 2 + i; if (u >= 1) p.position.y = z.alto(p.position.x, p.position.z) + Math.abs(Math.sin(t * 6 + i)) * .2; }); } else { tapa.rotation.z = Math.abs(Math.sin(t * 1.3)) * .08; POL.forEach(p => p.position.set(pG.x, yG + 1, pG.z)); } });
  };

  /* ================================================================ SAN VALENTÍN: el lago de los corazones */
  ES.valentin = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, halo, luz, luzViva, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, tubo, forma, une } = U, z = Z.valentin, P = piezas(X);
    const sL = R.sK('lago'), cL = R.en(sL + 2, -17, 0).clone(), RL = 12.5;
    H.valle(z, 'pValentin+3.5', 'pPatricio-3.5', { tex: 'hierba', rep: 5, H: 11, amp: .7, ancho: 30, color: (x, zz) => H.col(0xf4c8dc, 0xb8e0a0, .5 + .5 * Math.sin(x * .1) * Math.cos(zz * .12)), lago: (x, zz, d, y) => { const q = Math.hypot(x - cL.x, zz - cL.z); return q < RL + 5 ? mz(cL.y - 1.3, Math.min(y, cL.y + .2 + (q - RL) * .1), ss(RL - 3, RL + 2, q)) : y; } });
    const s0 = R.sK('pValentin') + 8, sC = R.sK('cenador'), s1 = R.sK('pPatricio') - 8, ROSA = [1, .45, .7];
    malla(z, new T.CircleGeometry(RL + 1.5, 48), mat({ color: 0xd070a8, rough: .12, metal: .55, vcol: false, transp: true, opac: .82 }), o => { o.rotation.x = -Math.PI / 2; o.position.set(cL.x, cL.y - .32, cL.z); });
    verde(X, z, s0, s1, 300, true); { const L = []; H.reparte(z, 50, s0, s1, 8, 38, (x, y, zz, d) => { if (Math.hypot(x - cL.x, zz - cL.z) < RL + 3) return; L.push([x, y - .2, zz, rnd() * TAU, 1.2 + rnd() + d * .02, 0, 0, [0xffa8d0, 0xff8ac0, 0xffc8e0, 0xf070a8][Math.floor(rnd() * 4)]]); }); H.arboles(z, 'copa', L, 0x6a4a40); }
    /* arcos de corazón con bombillas sobre el paso */
    const rosasA = []; for (let i = 0; i < 6; i++) [-1, 1].forEach(sx => rosasA.push([new T.SphereGeometry(.2 + (i % 2) * .05, 6, 5), i % 2 ? 0xe02050 : 0xff6a98, o => o.position.set(sx * (3.4 + (i % 2 ? .12 : -.12)), .35 + i * .5, i % 2 ? .1 : -.1)])); for (let i = 1; i < 12; i++) { const a2 = i / 12 * Math.PI; rosasA.push([new T.SphereGeometry(.2 + (i % 3) * .03, 6, 5), i % 2 ? 0xe02050 : 0xff90b0, o => o.position.set(Math.cos(a2) * 3.4, 2.6 + Math.sin(a2) * 3.4, (i % 2 ? .1 : -.1))]); }
    const gArco = une([[TO(3.4, .14, 8, 40, Math.PI), 0xe87aa4, o => o.position.y = 2.6], [CI(.14, .16, 2.7, 10), 0xc04a78, o => o.position.set(-3.4, 1.3, 0)], [CI(.14, .16, 2.7, 10), 0xc04a78, o => o.position.set(3.4, 1.3, 0)], [P.gCorazon, 0xff3a6a, o => { o.position.y = 6.9; o.scale.setScalar(2.2); }]].concat(rosasA));
    [s0 + 4, sL - 22, sL + 20, sC - 14, s1 - 6].forEach((s, k) => { const p = R.en(s, 0, 0), ry = R.rumbo(s); malla(z, gArco, mat({ vcol: true, rough: .5, emis: 0xff5a9a, emisInt: .06 }), o => { o.position.set(p.x, p.y - .2, p.z); o.rotation.y = ry; }); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, w = R.en(s, Math.cos(a) * 3.4, 2.4 + Math.sin(a) * 3.4); halo(z, w.x, w.y, w.z, 1.5, i % 2 ? ROSA : [1, .9, .8], k % 2 ? 0 : 51 + (i % 2) * .5); } });
    /* cisnes que forman un corazón */ const CIS = [0, 1, 2, 3].map(k => pongo(X, z, P.gCisne, mat({ rough: .6 }), cL.x, cL.y - .3, cL.z, 0, 1.5));
    /* globos de corazón que suben */ const GL = []; for (let k = 0; k < 22; k++) { const s = mz(s0, s1, rnd()), p = R.en(s, (rnd() < .5 ? -1 : 1) * (3 + rnd() * 9), 0), g = pongo(X, z, P.gGloboC, mat({ rough: .25, color: [0xff3a6a, 0xff7aa8, 0xffffff, 0xd03a8a][k % 4] }), p.x, 0, p.z, rnd() * 3, 1.2); GL.push({ g, y0: z.alto(p.x, p.z) + 1.5, f: rnd() * 12, v: .5 + rnd() * .5 }); }
    /* el cenador y la pareja que baila */
    const pC = R.en(sC + 2, 9, 0).clone(), yC = z.alto(pC.x, pC.z) - .1; { const pz = [[CI(3.6, 3.8, .5, 8), 0xffffff, o => o.position.y = .25, { uv: 2 }], [CO(4.4, 2.4, 8), 0xff9ac0, o => o.position.y = 5.3, { uv: 2 }], [EF(.3, 10, 8), 0xffe36a, o => o.position.y = 6.6]]; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + TAU / 16; pz.push([CI(.11, .13, 3.7, 8), 0xffffff, o => o.position.set(Math.cos(a) * 3.3, 2.35, Math.sin(a) * 3.3)]); } malla(z, une(pz), mat({ tex: 'yeso', rough: .6 }), o => o.position.set(pC.x, yC, pC.z)); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; halo(z, pC.x + Math.cos(a) * 4.1, yC + 4.2, pC.z + Math.sin(a) * 4.1, 1.5, k % 2 ? ROSA : [1, .9, .7], 0); } luz(z, pC.x, yC + 3.4, pC.z, 0xff9ac0, 1.5, 16); }
    const par = new T.Group(); par.position.set(pC.x, yC + .5, pC.z); z.g.add(par); const pa = actor(z, 'Knight', .36, 0, 0, -Math.PI / 2, .9, 'Idle', { alcance: 1e4 }), pb = actor(z, 'Mage', -.36, 0, 0, Math.PI / 2, .86, 'Idle_B', { alcance: 1e4 }); par.add(pa.g, pb.g);
    const mus = [['Skeleton_Minion', -2.2, 1.2], ['Skeleton_Rogue', -2.4, -.6], ['Skeleton_Mage', -1.6, -2]].map(q => { const a = actor(z, q[0], pC.x + q[1], yC + .5, pC.z + q[2], 0, .82, 'Interact'); H.gorro(a, 'copa', 0x1a1620, 0xff5a9a); return a; });
    /* farolas, bancos y rosales */ [[s0 + 14, 4], [sL - 8, 4.4], [sL + 30, -4.2], [sC + 16, -4.2]].forEach(q => { const p = R.en(q[0], q[1], 0), y = z.alto(p.x, p.z); pone(z, 'street_lamp_02', p.x, y, p.z, R.rumbo(q[0]), 2); halo(z, p.x, y + 3.1, p.z, 5, ROSA, .3); luz(z, p.x, y + 3, p.z, 0xff8ac0, 1, 13); pone(z, 'painted_wooden_bench', p.x + 1.6, y, p.z + .6, R.rumbo(q[0]) + (q[1] > 0 ? -Math.PI / 2 : Math.PI / 2), 1.3); });
    { const L = []; H.reparte(z, 60, s0, s1, 2.6, 12, (x, y, zz) => { if (Math.hypot(x - cL.x, zz - cL.z) < RL + 1) return; L.push([x, y + .35, zz, rnd() * TAU, .35 + rnd() * .5, (rnd() - .5) * .6, (rnd() - .5) * .6, [0xff3a6a, 0xff7aa8, 0xd03a8a][Math.floor(rnd() * 3)]]); }); inst(z, P.gCorazon, mat({ rough: .35 }), L); }
    let tG2 = -1; alPasar(sL - 4, () => { tG2 = 0; if (X.SN) { X.SN.fx('tesoro-arpa', -.5, .4); X.SN.fx('ooh', 0, .25); } X.mira(-1.2, .2, 4); }); alPasar(sC - 6, () => { for (let k = 0; k < 5; k++) setTimeout(() => { X.fuego(pC.x + (rnd() - .5) * 16, yC + 14 + rnd() * 6, pC.z + 8 + rnd() * 10, k % 2 ? [1, .35, .6] : [1, .8, .85], .8); }, k * 500); X.mira(1.2, .4, 3); });
    let tP = 0;
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV; CIS.forEach((c, i) => { const par2 = i >> 1, sg = i % 2 ? 1 : -1, a = t * .16 + par2 * Math.PI, cx = cL.x + Math.cos(a) * 5.5, cz = cL.z + Math.sin(a) * 5.5; c.position.set(cx + Math.cos(a + Math.PI / 2) * sg * .75, cL.y - .42 + Math.sin(t * 1.5 + i) * .03, cz + Math.sin(a + Math.PI / 2) * sg * .75); c.rotation.y = -a + sg * .28; });
      GL.forEach(o => { const u = (t * o.v * .12 + o.f) % 1; o.g.position.y = o.y0 + u * 16; o.g.rotation.z = Math.sin(t + o.f) * .15; o.g.scale.setScalar(1.2 * Math.min(1, (1 - u) * 6)); });
      par.rotation.y = t * .9; mus.forEach(a => a.mira(pC.x, pC.z, dv, 2));
      if (tG2 >= 0 && corre) { tG2 += dv; if (tG2 < 3 && rnd() < dv * 20) chispa(2, cL.x + (rnd() - .5) * 14, cL.y, cL.z + (rnd() - .5) * 14, () => [(rnd() - .5) * .6, 2.2 + rnd() * 2, (rnd() - .5) * .6], ROSA, .5, 2.4, .1, .5); if (tG2 > 3) tG2 = -1; }
      /* pétalos */ if (corre) { tP -= dv; if (tP <= 0) { tP = .08; chispa(3, Pv.x + X.fw.x * 8, Pv.y + 6, Pv.z + X.fw.z * 8, () => [(rnd() - .5), -1 - rnd() * .6, (rnd() - .5), (rnd() - .5) * 24, rnd() * 3, (rnd() - .5) * 24], () => [1, .45 + rnd() * .35, .65 + rnd() * .2], .1, 6, 0, .9, 1); } } });
  };

  /* ================================================================ SAN PATRICIO: colinas verdes, arcoíris y la olla de oro */
  ES.patricio = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, halo, luz, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, tubo, forma, une } = U, z = Z.patricio, P = piezas(X);
    H.valle(z, 'pPatricio+3.5', 'pCosecha-3.5', { tex: 'hierba', rep: 5, H: 13, amp: 1.5, ancho: 26, color: (x, zz) => H.col(0x6ad84a, 0x2aa83a, .5 + .5 * Math.sin(x * .1) * Math.cos(zz * .11)) });
    const s0 = R.sK('pPatricio') + 8, sA = R.sK('arcoiris'), sO = R.sK('olla'), s1 = R.sK('pCosecha') - 8;
    verde(X, z, s0, s1, 260, false, 1.2); { const L = []; H.reparte(z, 36, s0, s1, 10, 38, (x, y, zz, d) => L.push([x, y - .2, zz, rnd() * TAU, 1.3 + rnd() + d * .02, 0, 0, [0x4ac83a, 0x8ae05a, 0x2a9a3a][Math.floor(rnd() * 3)]])); H.arboles(z, 'copa', L, 0x6a5038); }
    /* tréboles gigantes y setas */ { const L = [0, 1, 2, 3].map(() => []); H.reparte(z, 260, s0, s1, 1.9, 14, (x, y, zz) => L[Math.floor(rnd() * 4)].push([x, y, zz, rnd() * TAU, 9 + rnd() * 9]), { pot: 1.6 }); L.forEach((l, k) => X.siembra(z, 'shrub_sorrel_01_' + [0, 1, 3, 4][k], l)); const S = []; H.reparte(z, 46, s0, s1, 2.6, 13, (x, y, zz) => S.push([x, y - .05, zz, rnd() * TAU, .6 + rnd() * 1.6, 0, 0, [0xd02a2a, 0xe86a2a, 0xffffff][Math.floor(rnd() * 3)]])); inst(z, P.gSeta, mat({ rough: .6 }), S); const rc = [0, 1, 2, 3, 4, 5].map(() => []); H.reparte(z, 26, s0, s1, 5, 26, (x, y, zz) => rc[Math.floor(rnd() * 6)].push([x, y - .3, zz, rnd() * TAU, .6 + rnd()])); rc.forEach((l, k) => X.siembra(z, 'rock_moss_set_01_' + k, l)); }
    /* el arcoíris: un arco enorme sobre la colina */
    { const p = R.en(sA + 6, 0, 0), g = new T.Group(); g.position.set(p.x, p.y - 4.5, p.z); g.rotation.y = R.rumbo(sA + 6); z.g.add(g); [0xff3a3a, 0xff9a2a, 0xffe83a, 0x4ad84a, 0x3a9aff, 0x8a5aff].forEach((c, k) => { const m = new T.Mesh(new T.TorusGeometry(27 - k * 1.05, .56, 5, 72, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .62, depthWrite: false, fog: false })); m.scale.z = .25; g.add(m); }); }
    /* cabañas de paja, muros de piedra y ovejas */ [[s0 + 22, -13], [sA + 34, 13.5], [sO - 26, -14]].forEach((q, k) => { const p = R.en(q[0], q[1], 0); H.casa(z, p.x, z.alto(p.x, p.z) - .3, p.z, R.rumbo(q[0]) + (q[1] > 0 ? -Math.PI / 2 : Math.PI / 2), { w: 6.5, d: 5, h: 2.8, tejado: 'paja', colorTejado: 0xe8d090, muro: 0xffffff, vigas: 0x2a6a3a, puerta: 0x2a8a3a, halo: false }); });
    { const L = []; H.reparte(z, 16, s0, s1, 4, 16, (x, y, zz, d, s) => L.push([x, y, zz, rnd() * TAU, 1 + rnd() * .3]), { llano: 2.5 }); inst(z, P.gOveja, mat({ rough: 1 }), L); }
    /* la olla de oro: montón de monedas y surtidor que salta hacia ti */
    const pO = R.en(sO + 2, 6.2, 0).clone(), yO = z.alto(pO.x, pO.z); pone(z, 'brass_pot_01', pO.x, yO - .1, pO.z, 0, 7); malla(z, une([[EF(1.02, 20, 10, 0, TAU, 0, Math.PI / 2), 0xffd23a, o => { o.position.y = 1.75; o.scale.y = .45; }]]), mat({ rough: .25, metal: 1, emis: 0x6a4a08 }), o => o.position.set(pO.x, yO - .1, pO.z)); { const L = []; for (let k = 0; k < 90; k++) { const a = rnd() * TAU, r = 1.3 + rnd() * 2.6; L.push([pO.x + Math.cos(a) * r, z.alto(pO.x + Math.cos(a) * r, pO.z + Math.sin(a) * r) + .03, pO.z + Math.sin(a) * r, rnd() * 3, 1, rnd() * .4, rnd() * .4]); } inst(z, CI(.13, .13, .03, 12), mat({ color: 0xffd23a, vcol: false, rough: .25, metal: 1, emis: 0x5a3a08 }), L); }
    halo(z, pO.x, yO + 2.2, pO.z, 10, [.8, .6, .15], .4); luz(z, pO.x, yO + 2.6, pO.z, 0xffd23a, 1.4, 14);
    /* duendes: bailan sobre tocones; el del oro lo defiende */
    const DU = []; [[sA - 18, 4.6], [sA - 10, -4.4], [sA + 22, 4.2], [sO - 12, -4.6], [sO - 3, 4], [sO + 9, 4.4], [sO + 5, -4.4]].forEach((q, k) => { const p = R.en(q[0], q[1], 0), y = z.alto(p.x, p.z); pone(z, 'tree_stump_02', p.x, y - .1, p.z, k, .8); const a = actor(z, k % 3 === 2 ? 'Barbarian' : 'Rogue_Hooded', p.x, y + .3, p.z, R.rumbo(q[0]) + (q[1] > 0 ? -Math.PI / 2 : Math.PI / 2), .72, ['Cheer', 'Taunt', 'Idle_B'][k % 3], { tinte: 0x4ad85a }); H.gorro(a, 'copa', 0x1a7a2a, 0xffd23a); DU.push(a); });
    let tO = -1; alPasar(sO - 9, () => { tO = 0; if (X.SN) { X.SN.fx('tesoro-arpa', .6, .45); X.SN.fx('moneda', .6, .5); } DU.slice(4).forEach(a => a.toca('Taunt_Longer', { otra: true, una: true, luego: 'Cheer' })); X.mira(1.2, .2, 3.5); }); alPasar(sO + 6, () => { if (X.SN) { X.SN.risa(.5); X.SN.fx('oveja-1', -.6, .3); } });
    alPasar(sA - 6, () => { if (X.SN) { X.SN.fx('magia-acierto', 0, .4); X.SN.fx('oveja-1', .5, .25); } X.mira(0, .6, 3); });
    X.alReiniciar.push(() => { tO = -1; });
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV; DU.forEach(a => a.mira(Pv.x, Pv.z, dv, 2));
      if (tO >= 0 && corre) { tO += dv; if (rnd() < dv * 40 && tO < 4.5) { const dx = Pv.x - pO.x, dz = Pv.z - pO.z, d = Math.hypot(dx, dz), k = Math.max(0, d - 2.6) / d / 1.25; chispa(3, pO.x, yO + 2.2, pO.z, () => [dx * k + (rnd() - .5) * 1.6, 6 + rnd() * 2.5, dz * k + (rnd() - .5) * 1.6], () => [1, .78 + rnd() * .2, .15], .13, 1.25, 2.2, 0, 1); if (X.SN && rnd() < .12) X.SN.fx('moneda', .4, .18, .9 + rnd() * .5); } if (tO > 5) tO = -1; } });
  };

  /* ================================================================ LA COSECHA: una granja en la hora dorada del otoño */
  /* Hito: el gran granero rojo de tejado abuhardillado, con su silo, y el molino de aspas en la loma. La vía sale de la puerta entre el calabazar y los arces,
     pasa ante la mesa del banquete (a la derecha), roza el portón del granero (a la izquierda), cruza el manzanal y acaba en un pasillo de maíz del que
     salen volando los cuervos. Todo lo fijo se funde en una malla por material (SACO) y lo repetido va por instancias: pocas llamadas de dibujo. */
  ES.cosecha = X => { const { T, R, Z, U, V3, mat, malla, inst, lienzo, halo, luz, chispa, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, LA, tubo, forma, une } = U, z = Z.cosecha, PI = Math.PI;
    let sem = 4517; const rd = () => (sem = sem * 16807 % 2147483647) / 2147483647, ra = (a, b) => a + rd() * (b - a), el = l => l[Math.floor(rd() * l.length)];
    const sP = R.sK('pCosecha'), sB = R.sK('banquete'), sF = R.sK('pFuegos'), s0 = sP + 8, s1 = sF - 8, Q = (s, lat) => R.en(sP + s, lat || 0, 0).clone(), rum = s => R.rumbo(sP + s);
    /* la hora dorada: cielo azul polvoriento arriba y ámbar en el horizonte, sol bajo y cálido de frente a la derecha */
    Object.assign(z.amb, { cielo: [0x6f8cc0, 0xffc97a], nb: [0xf2b878, 36, 240], he: [0xffe6ba, 0x7a5434, .8], so: [0xffc078, 1.15, .72, .36, -.5], es: 0, lu: 0, far: [0xffb050, .55] });
    const DSOL = V3(.72, .36, -.5).normalize();

    /* ---------- utilidades de modelado ---------- */
    const M4 = new T.Matrix4(), QT = new T.Quaternion(), EU = new T.Euler(), SACO = {};
    const pzs = () => ({ rojo: [], crema: [], mad: [], teja: [], piedra: [], paja: [], liso: [], tela: [], luz: [] }), Wd = pzs();   /* Wd: piezas ya en coordenadas del mundo */
    /* O = { x, y, z, ry, k }: dónde se planta un objeto modelado en local */
    const echa = (k, g, O) => { if (O) { const e = O.k || 1; M4.compose(V3(O.x, O.y, O.z), QT.setFromEuler(EU.set(0, O.ry || 0, 0)), V3(e, e, e)); g.applyMatrix4(M4); } (SACO[k] || (SACO[k] = [])).push(g); };
    const planta = (p, O) => Object.keys(p).forEach(k => { if (p[k].length) echa(k, une(p[k]), O); });
    const lw = (O, lx, ly, lz) => { const e = O.k || 1, c = Math.cos(O.ry || 0), s = Math.sin(O.ry || 0); return V3(O.x + (lx * c + lz * s) * e, O.y + ly * e, O.z + (-lx * s + lz * c) * e); };
    const funde = L => { let n = 0; L.forEach(g => { n += g.attributes.position.count; }); const G = new T.BufferGeometry(); ['position', 'normal', 'uv', 'color'].forEach(a => { const t = a === 'uv' ? 2 : 3, ar = new Float32Array(n * t); let k = 0; L.forEach(g => { ar.set(g.attributes[a].array, k); k += g.attributes[a].count * t; }); G.setAttribute(a, new T.BufferAttribute(ar, t)); }); L.forEach(g => g.dispose()); return G; };
    const mueve = (g, x, y, zz, ry, rx, rz) => { M4.compose(V3(x, y, zz), QT.setFromEuler(EU.set(rx || 0, ry || 0, rz || 0)), V3(1, 1, 1)); g.applyMatrix4(M4); return g; };
    const uvF = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, v); return g; }, uvE = (g, su, sv) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv); return g; };
    /* perfil (x, y) barrido a lo largo de z: tejados curvos con las tejas siguiendo la pendiente */
    const barrido = (pts, L, m, inv) => { const n = pts.length, pos = [], uv = [], idx = []; let a = 0; for (let i = 0; i < n; i++) { if (i) a += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); pos.push(pts[i][0], pts[i][1], -L / 2, pts[i][0], pts[i][1], L / 2); uv.push(0, a / m, L / m, a / m); }
      for (let i = 0; i < n - 1; i++) { const p = i * 2, q = p + 2; if (inv) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    /* tubo que se afila: troncos, cuellos, mangas, zarcillos */
    const cono = (pts, r0, r1, n, seg) => { const c = new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(p[0], p[1], p[2]))), g = new T.TubeGeometry(c, seg, r0, n, false), pa = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < pa.count; i++) { const f = Math.floor(i / (n + 1)) / seg; c.getPointAt(f, v); const k = 1 + (r1 / r0 - 1) * f; pa.setXYZ(i, v.x + (pa.getX(i) - v.x) * k, v.y + (pa.getY(i) - v.y) * k, v.z + (pa.getZ(i) - v.z) * k); } return g; };
    /* hoja larga que nace en el origen hacia +x, se arquea y cae: maíz, plumas, colas */
    const hojaT = (len, an, sube, cae, n) => { const pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const t = i / n, w = an * Math.sin(PI * (.14 + .86 * t)); pos.push(len * t, sube * t - cae * t * t, -w, len * t, sube * t - cae * t * t, w); uv.push(t, 0, t, 1); if (i < n) { const p = i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };

    /* ---------- lienzos pintados ---------- */
    const pinta = (sal, w, h, f, rep) => lienzo(w, h, (x, W2, H2) => { let s = sal * 7919 + 13; f(x, W2, H2, () => (s = s * 16807 % 2147483647) / 2147483647); }, rep ? { rep: 1 } : undefined);
    const tablas = (sal, cf) => pinta(sal, 512, 512, (x, w, h, r) => { for (let k = 0; k < 8; k++) { x.fillStyle = cf(r()); x.fillRect(k * 64, 0, 64, h); for (let j = 0; j < 22; j++) { x.strokeStyle = r() < .55 ? 'rgba(40,10,6,.2)' : 'rgba(255,225,200,.14)'; x.lineWidth = 1 + r() * 2; const px = k * 64 + 5 + r() * 54, c1 = (r() - .5) * 9, c2 = (r() - .5) * 9; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + c1, h * .3, px + c2, h * .7, px, h); x.stroke(); }
      if (r() < .6) { const kx = k * 64 + 16 + r() * 32, ky = 20 + r() * (h - 40); x.fillStyle = 'rgba(40,14,8,.4)'; x.beginPath(); x.ellipse(kx, ky, 4, 8, 0, 0, TAU); x.fill(); } x.fillStyle = 'rgba(25,6,4,.8)'; x.fillRect(k * 64 - 2, 0, 4, h); x.fillStyle = 'rgba(255,220,200,.22)'; x.fillRect(k * 64 + 2, 0, 2, h); } }, 1);
    const txRojo = tablas(1, t => 'rgb(' + (170 + t * 44 | 0) + ',' + (40 + t * 20 | 0) + ',' + (30 + t * 14 | 0) + ')'), txCrema = tablas(2, t => 'rgb(' + (228 + t * 22 | 0) + ',' + (212 + t * 22 | 0) + ',' + (182 + t * 24 | 0) + ')');
    const txTeja = pinta(3, 512, 512, (x, w, h, r) => { x.fillStyle = '#4a3c34'; x.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let k = -1; k < 9; k++) { const t = r(), px = k * 64 + (j % 2) * 32, py = j * 64, an = 58 + r() * 5; x.fillStyle = 'rgb(' + (150 + t * 70 | 0) + ',' + (124 + t * 62 | 0) + ',' + (104 + t * 56 | 0) + ')'; x.beginPath(); x.moveTo(px + 2, py - 2); x.lineTo(px + an, py - 2); x.lineTo(px + an, py + 50); x.quadraticCurveTo(px + an / 2, py + 64, px + 2, py + 50); x.fill();
      for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(50,30,20,.16)'; x.lineWidth = 1.5; const qx = px + 6 + r() * 50; x.beginPath(); x.moveTo(qx, py); x.lineTo(qx + (r() - .5) * 4, py + 50); x.stroke(); } const g = x.createLinearGradient(0, py, 0, py + 16); g.addColorStop(0, 'rgba(20,10,6,.6)'); g.addColorStop(1, 'rgba(20,10,6,0)'); x.fillStyle = g; x.fillRect(px, py, 64, 16); } }, 1);
    const txMad = pinta(4, 256, 256, (x, w, h, r) => { x.fillStyle = '#ecdcbc'; x.fillRect(0, 0, w, h); for (let k = 0; k < 110; k++) { x.strokeStyle = r() < .6 ? 'rgba(120,76,34,.2)' : 'rgba(255,250,235,.3)'; x.lineWidth = .8 + r() * 2; const y = r() * h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + (r() - .5) * 10, w * .7, y + (r() - .5) * 10, w, y); x.stroke(); } }, 1);
    const txPaja = pinta(5, 256, 256, (x, w, h, r) => { x.fillStyle = '#e2c66e'; x.fillRect(0, 0, w, h); for (let k = 0; k < 420; k++) { x.strokeStyle = ['rgba(255,244,176,.6)', 'rgba(170,128,44,.5)', 'rgba(232,196,96,.7)', 'rgba(120,88,30,.35)'][k % 4]; x.lineWidth = 1 + r() * 1.8; const y = r() * h, x0 = r() * w, l = 30 + r() * 90, dy = (r() - .5) * 14; [-w, 0].forEach(o => { x.beginPath(); x.moveTo(x0 + o, y); x.lineTo(x0 + o + l, y + dy); x.stroke(); }); } }, 1);
    const txSuelo = pinta(6, 512, 512, (x, w, h, r) => { x.fillStyle = '#ddd0ac'; x.fillRect(0, 0, w, h); for (let k = 0; k < 2400; k++) { const px = r() * w, py = r() * h, l = 5 + r() * 15, a = -1.57 + (r() - .5) * 1.9; x.strokeStyle = ['rgba(120,90,40,.32)', 'rgba(255,246,214,.5)', 'rgba(170,130,60,.32)', 'rgba(96,72,30,.22)'][k % 4]; x.lineWidth = 1 + r() * 1.6; [-w, 0, w].forEach(ox => [-h, 0, h].forEach(oy => { if (px + ox > -20 && px + ox < w + 20 && py + oy > -20 && py + oy < h + 20) { x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke(); } })); }
      for (let k = 0; k < 46; k++) { x.fillStyle = ['rgba(200,70,24,.75)', 'rgba(236,150,30,.75)', 'rgba(170,40,24,.7)', 'rgba(250,196,60,.75)'][k % 4]; x.save(); x.translate(20 + r() * (w - 40), 20 + r() * (h - 40)); x.rotate(r() * TAU); x.beginPath(); for (let i = 0; i <= 10; i++) { const a = -PI / 2 + (i - 5) * .56, rr = (5 + r() * 2) * (i % 2 ? .55 : 1); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + 2); } x.fill(); x.restore(); } }, 1);
    /* racimo de hojas de arce recortadas (alfa): las copas son tarjetas de esto sobre un corazón oscuro. La esquina de abajo a la izquierda es opaca (para el corazón) */
    const txHoja = pinta(7, 256, 256, (x, w, h, r) => { x.fillStyle = 'rgba(205,205,205,.012)'; x.fillRect(0, 0, w, h); for (let k = 0; k < 24; k++) { const tm = 30 + r() * 18, g = 168 + r() * 87 | 0; x.save(); x.translate(44 + r() * 172, 36 + r() * 164); x.rotate(r() * TAU); x.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; x.beginPath(); for (let i = 0; i <= 10; i++) { const a = -PI / 2 + (i - 5) * .56, rr = tm * (i % 2 ? .52 : 1) * (1 - Math.abs(i - 5) * .05); x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + tm * .2); } x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, tm * .55); x.lineTo(0, -tm * .7); x.moveTo(0, tm * .1); x.lineTo(tm * .5, -tm * .3); x.moveTo(0, tm * .1); x.lineTo(-tm * .5, -tm * .3); x.stroke(); x.restore(); } x.fillStyle = '#c8c8c8'; x.fillRect(0, 238, 16, 18); });
    const txTela = pinta(8, 128, 128, (x, w, h, r) => { x.fillStyle = '#f8eed8'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(196,44,40,.55)'; for (let k = 0; k < 4; k += 2) { x.fillRect(k * 32, 0, 32, h); x.fillRect(0, k * 32, w, 32); } x.strokeStyle = 'rgba(120,20,20,.12)'; for (let k = 0; k < 64; k++) { x.beginPath(); x.moveTo(0, k * 2 + .5); x.lineTo(w, k * 2 + .5); x.stroke(); } }, 1);
    /* cara del espantapájaros en arpillera: centrada en u = .25 (la esfera mira a +z); la franja de abajo es blanca, para el sombrero y la paja */
    const txCara = pinta(9, 512, 256, (x, w, h, r) => { x.fillStyle = '#dcbc7e'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,84,36,.22)'; x.lineWidth = 1; for (let k = 0; k < w; k += 5) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + (r() - .5) * 3, h); x.stroke(); } for (let k = 0; k < h; k += 5) { x.beginPath(); x.moveTo(0, k); x.lineTo(w, k + (r() - .5) * 3); x.stroke(); }
      const cx = 128, cy = 122; x.fillStyle = 'rgba(232,96,70,.5)'; [-1, 1].forEach(sx => { x.beginPath(); x.arc(cx + sx * 50, cy + 22, 15, 0, TAU); x.fill(); });
      [-1, 1].forEach(sx => { x.fillStyle = '#20160e'; x.beginPath(); x.arc(cx + sx * 28, cy - 16, 13, 0, TAU); x.fill(); x.fillStyle = '#4a3a2a'; x.beginPath(); x.arc(cx + sx * 28, cy - 16, 9, 0, TAU); x.fill(); x.fillStyle = '#f4ead8'; [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(q => { x.beginPath(); x.arc(cx + sx * 28 + q[0], cy - 16 + q[1], 1.8, 0, TAU); x.fill(); }); x.strokeStyle = '#3a2410'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + sx * 16, cy - 40 + 3); x.lineTo(cx + sx * 42, cy - 44); x.stroke(); });
      x.strokeStyle = '#3a2410'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy + 2, 40, .18 * PI, .82 * PI); x.stroke(); x.lineWidth = 3; for (let k = 0; k <= 8; k++) { const a = (.18 + .64 * k / 8) * PI; x.beginPath(); x.moveTo(cx + Math.cos(a) * 34, cy + 2 + Math.sin(a) * 34); x.lineTo(cx + Math.cos(a) * 46, cy + 2 + Math.sin(a) * 46); x.stroke(); }
      /* remiendo */ x.fillStyle = '#b84a3a'; x.fillRect(190, 60, 34, 30); x.strokeStyle = '#f4e6c0'; x.lineWidth = 2; x.setLineDash([4, 4]); x.strokeRect(192, 62, 30, 26); x.setLineDash([]); x.fillStyle = '#fff'; x.fillRect(0, h * .93, w, h * .07); });
    const txNube = pinta(10, 256, 128, (x, w, h, r) => { for (let k = 0; k < 26; k++) { const px = 44 + r() * 168, py = 52 + r() * 30 - Math.abs(px - 128) * .0, rr = 22 + r() * 26 - Math.abs(px - 128) * .12, g = x.createRadialGradient(px, py, 2, px, py, rr); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.save(); x.translate(0, py); x.scale(1, .62); x.translate(0, -py); x.fillRect(px - rr, py - rr, rr * 2, rr * 2); x.restore(); } });
    const txSol = pinta(11, 128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.09, 'rgba(255,240,190,1)'); g.addColorStop(.13, 'rgba(255,205,120,.55)'); g.addColorStop(.45, 'rgba(255,170,80,.16)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
    const MT = { rojo: mat({ map: txRojo, rough: .9 }), crema: mat({ map: txCrema, rough: .9 }), mad: mat({ map: txMad, rough: .85 }), teja: mat({ map: txTeja, rough: .9, lado: 2 }), piedra: mat({ tex: 'piedra' }), paja: mat({ map: txPaja, rough: 1 }), liso: mat({ rough: .62 }), tela: mat({ map: txTela, rough: .9, lado: 2 }), luz: mat({ basico: true }) };
    const mViva = mat({ rough: .8, lado: 2 }), mCopa = mat({ map: txHoja, corte: .5, lado: 2, rough: .9 }), mCort = mat({ tex: 'corteza' });

    /* ---------- el sitio: granero a la izquierda, molino en su loma a la derecha, mesa junto a la vía ---------- */
    const BQ = Q(30, 6.6), PC = Q(23, -10.5), CM = Q(84, 20), g0 = Q(57, -14.5), m0 = Q(33, 27);
    const GR = { x: g0.x, z: g0.z, y: R.cerca(g0.x, g0.z, sP, sF)[1] - .02, ry: .72 }, MO = { x: m0.x, z: m0.z, y: 0, ry: 0 }, yB = R.cerca(BQ.x, BQ.z, sP, sF)[1] - .03, TB = { x: BQ.x, y: yB, z: BQ.z, ry: rum(30) + PI / 2, k: 1.15 };
    const alto = (x, zz, d, yv, sN) => { const w = mz(6.5, 36, Math.min(ss(0, 28, sN - sP - 2), ss(0, 28, sF - 2 - sN)));
      let y = yv - .04 + X.ruido(x, zz) * .6 * ss(3, 16, d) + ss(10, 40, d) * 2.2 * Math.sin(x * .06 + 1.2) * Math.cos(zz * .055 + .4) + ss(w, w + 22, d) * 11 * (1 + .3 * Math.sin(x * .05 + zz * .07)) + 6 * Math.exp(-((x - MO.x) ** 2 + (zz - MO.z) ** 2) / 170) * ss(4, 14, d);
      y = mz(GR.y, y, ss(11.5, 18, Math.hypot(x - GR.x, zz - GR.z))); return mz(yB, y, Math.max(ss(8.5, 13, Math.hypot(x - BQ.x, zz - BQ.z)), 1 - ss(1.5, 3.5, d))); };
    const CAM = [0xe8bd5c, 0xd0a24a, 0xb48440, 0xdeb054, 0xc2aa50, 0xca943e];
    const color = (x, zz, d) => { const u = x * .8 + zz * .6, v = -x * .6 + zz * .8, k = Math.abs(Math.floor(u / 19) * 7 + Math.floor(v / 26) * 13) % 6, rc = Math.hypot(x - CM.x, zz - CM.z);
      let c = H.col(H.col(0xdcae58, 0xc69a48, .5 + .5 * Math.sin(x * .31) * Math.cos(zz * .27)), CAM[k], ss(15, 28, d));
      c = H.col(c, 0x94643a, .85 * (1 - ss(7, 11, Math.hypot(x - PC.x, zz - PC.z))));   /* la tierra del calabazar */
      if (x - CM.x < 4 && zz - CM.z < 4) c = H.col(c, 0x9c7242, .75 * (1 - ss(7, 11, Math.abs(rc - 20))));   /* y la del maizal */
      return H.col(c, 0xa67744, .7 * (1 - ss(1.3, 2.8, d))); };   /* el camino */
    const tr = X.terreno(z, sP + 3.5, sF - 3.5, { ancho: 68, paso: 2, rep: 7, alto, color, mat: mat({ map: txSuelo, rough: .97 }) }); z.alto = tr.userData.alto; z.s0 = tr.userData.s0; z.s1 = tr.userData.s1;
    MO.y = z.alto(MO.x, MO.z) - .35; MO.ry = Math.atan2(Q(25, 0).x - MO.x, Q(25, 0).z - MO.z);
    const BL = 0xf6ecd8, OSC = 0x4a3424, HIE = 0x2c2622;

    /* ---------- el granero: hastial abuhardillado, tejado curvo de tejas de madera con alero, portón abierto, pajar, linterna y veleta ---------- */
    { const p = pzs(), hw = 6.5, L = 15, hL = L / 2, perf = [[hw, 0], [hw, 5.2], [5.9, 6.2], [5.2, 7.3], [4.4, 8.3], [3.3, 9.2], [1.8, 10], [0, 10.5]];
      const hast = hueco => { const s = new T.Shape(); s.moveTo(-hw, 0); perf.forEach(q => s.lineTo(q[0], q[1])); for (let k = perf.length - 2; k > 0; k--) s.lineTo(-perf[k][0], perf[k][1]); s.lineTo(-hw, 0);
        if (hueco) [[-2.3, .04, 2.3, 4.7], [-.9, 6.2, .9, 8.2]].forEach(h => { const a = new T.Path(); a.moveTo(h[0], h[1]); a.lineTo(h[0], h[3]); a.lineTo(h[2], h[3]); a.lineTo(h[2], h[1]); a.lineTo(h[0], h[1]); s.holes.push(a); }); return new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }); };
      p.rojo.push([hast(true), 0xffffff, o => o.position.z = hL - .22, { uv: 3 }], [hast(false), 0xffffff, o => o.position.z = -hL, { uv: 3 }]); [-1, 1].forEach(sx => p.rojo.push([B(.22, 5.2, L), 0xffffff, o => o.position.set(sx * (hw - .11), 2.6, 0), { uv: 3 }]));
      p.piedra.push([B(hw * 2 + .5, .9, L + .5), 0xd8c8b0, o => o.position.y = -.1, { uv: 2 }]); p.paja.push([B(hw * 2 - .4, .1, L - .4), 0xd8c088, o => o.position.y = .36, { uv: 1.6 }]); p.mad.push([B(4.6, .12, 2.6), 0xa88a60, o => { o.position.set(0, .16, hL + 1.15); o.rotation.x = .15; }, { uv: 1 }]);
      /* tejado */ const rf = [[-7.6, 4.42], [-7.1, 4.74], [-6.62, 5.25], [-6, 6.32], [-5.3, 7.42], [-4.5, 8.44], [-3.4, 9.35], [-1.85, 10.16], [0, 10.68]];
      p.teja.push([barrido(rf, L + 1.5, 2.6), 0xc0aa98], [barrido(rf.map(q => [-q[0], q[1]]), L + 1.5, 2.6, true), 0xc0aa98], [CI(.13, .13, L + 1.6, 7), 0x6a5a50, o => { o.position.y = 10.7; o.rotation.x = PI / 2; }]);
      for (let k = 0; k < rf.length - 1; k++) { const a = rf[k], b = rf[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]); [-1, 1].forEach(sx => [-1, 1].forEach(sz => p.mad.push([B(len + .1, .3, .1), BL, o => { o.position.set(sx * (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .14, sz * (hL + .72)); o.rotation.z = sx * an; }, { uv: 2 }]))); }
      /* molduras blancas */ [-1, 1].forEach(sx => [-1, 1].forEach(sz => p.mad.push([B(.34, 5.3, .34), BL, o => o.position.set(sx * hw, 2.65, sz * hL), { uv: 2 }]))); [-1, 1].forEach(sz => p.mad.push([B(hw * 2 + .2, .26, .1), BL, o => o.position.set(0, 5.2, sz * (hL + .04)), { uv: 2 }]));
      [-1, 1].forEach(sx => p.mad.push([B(.3, 4.8, .34), BL, o => o.position.set(sx * 2.45, 2.4, hL), { uv: 2 }], [B(.2, 2.2, .3), BL, o => o.position.set(sx * 1, 7.2, hL), { uv: 2 }])); p.mad.push([B(5.3, .32, .36), BL, o => o.position.set(0, 4.9, hL), { uv: 2 }], [B(2.3, .2, .32), BL, o => o.position.set(0, 8.3, hL), { uv: 2 }], [B(2.3, .2, .36), BL, o => o.position.set(0, 6.12, hL + .04), { uv: 2 }]);
      /* la estrella del hastial */ { const st = []; for (let k = 0; k < 10; k++) { const a = PI / 2 + k * TAU / 10, rr = k % 2 ? .27 : .66; st.push([Math.cos(a) * rr, Math.sin(a) * rr]); } p.liso.push([forma(st, .06), BL, o => o.position.set(0, 9.15, hL + .01)]); }
      /* portón de dos hojas abierto de par en par, con sus cruces blancas */ [[-2.3, -2.05], [2.3, PI + 2.05]].forEach(q => { const rj = une([[B(2.28, 4.6, .1), 0xffffff, o => o.position.set(1.14, 2.36, 0), { uv: 3 }]]), bl = [[B(2.28, .24, .16), BL, o => o.position.set(1.14, .18, 0)], [B(2.28, .24, .16), BL, o => o.position.set(1.14, 4.54, 0)], [B(2.28, .2, .16), BL, o => o.position.set(1.14, 2.36, 0)], [B(.24, 4.6, .16), BL, o => o.position.set(.12, 2.36, 0)], [B(.24, 4.6, .16), BL, o => o.position.set(2.16, 2.36, 0)]];
        [1.27, 3.45].forEach(yy => [-1, 1].forEach(sg => bl.push([B(2.7, .18, .14), BL, o => { o.position.set(1.14, yy, 0); o.rotation.z = sg * .75; }]))); const gb = une(bl.map(b => b.concat([{ uv: 2 }]))); [rj, gb].forEach(g => mueve(g, q[0], 0, hL + .08, q[1])); p.rojo.push([rj, 0xffffff]); p.mad.push([gb, BL]); });
      /* el pajar: puerta alta con una bala asomando y el pescante con su polea */ p.liso.push([B(1.8, 2, .1), 0x2a1a10, o => o.position.set(0, 7.2, hL - .7)], [CI(.14, .14, .1, 10), HIE, o => { o.position.set(0, 9.62, hL + 1.9); o.rotation.z = PI / 2; }], [CI(.022, .022, 2.3, 4), 0xc8b080, o => o.position.set(0, 8.45, hL + 1.9)]);
      p.paja.push([B(1.3, .62, .9), 0xf2dc90, o => o.position.set(.1, 6.55, hL - .25), { uv: .8 }], [B(.62, .5, .62), 0xf2dc90, o => { o.position.set(0, 7.05, hL + 1.9); o.rotation.y = .5; }, { uv: .8 }]); p.mad.push([B(.24, .24, 2.6), OSC, o => o.position.set(0, 9.82, hL + .95), { uv: 1 }]);
      /* ventanas encendidas en los costados */ [-1, 1].forEach(sx => [-4.6, 0, 4.6].forEach(zw => { p.luz.push([B(.06, 1.2, .9), 0xffc66a, o => o.position.set(sx * (hw + .01), 3, zw)]); p.mad.push([B(.14, 1.44, .14), BL, o => o.position.set(sx * (hw + .05), 3, zw - .52)], [B(.14, 1.44, .14), BL, o => o.position.set(sx * (hw + .05), 3, zw + .52)], [B(.14, .14, 1.18), BL, o => o.position.set(sx * (hw + .05), 3.68, zw)], [B(.18, .14, 1.3), BL, o => o.position.set(sx * (hw + .08), 2.32, zw)], [B(.1, 1.3, .06), BL, o => o.position.set(sx * (hw + .05), 3, zw)], [B(.1, .06, 1), BL, o => o.position.set(sx * (hw + .05), 3, zw)]); }));
      /* linterna del caballete con veleta de gallo */ p.rojo.push([B(1.8, 1.5, 1.8), 0xffffff, o => o.position.y = 11.2, { uv: 3 }]); [-1, 1].forEach(sx => [-1, 1].forEach(sz => p.mad.push([B(.18, 1.5, .18), BL, o => o.position.set(sx * .9, 11.2, sz * .9)]))); for (let k = 0; k < 4; k++) [10.95, 11.25, 11.55].forEach(yy => p.mad.push([B(1.3, .12, .08), BL, o => { o.position.set(Math.sin(k * PI / 2) * .92, yy, Math.cos(k * PI / 2) * .92); o.rotation.y = k * PI / 2; o.rotation.x = .5; }]));
      p.teja.push([LA([[1.45, 0], [1.3, .1], [.85, .55], [.4, 1.2], [.1, 1.72], [0, 1.78]], 8), 0xb8a290, o => { o.position.y = 11.95; o.rotation.y = PI / 8; }, { uv: 2.2 }]);
      p.liso.push([CI(.03, .03, 1.5, 5), HIE, o => o.position.y = 14.4], [EF(.1, 8, 6), 0xd8a840, o => o.position.y = 13.8], [B(1.3, .05, .03), HIE, o => o.position.y = 14.55], [CO(.09, .26, 4), HIE, o => { o.position.set(.7, 14.55, 0); o.rotation.z = -PI / 2; }],
        [forma([[-.5, 0], [-.35, .25], [-.52, .58], [-.3, .5], [-.15, .3], [.1, .3], [.25, .55], [.2, .75], [.3, .9], [.42, .8], [.4, .65], [.55, .6], [.4, .55], [.35, .3], [.2, 0], [.05, -.1], [.05, -.28], [-.05, -.28], [-.05, -.1], [-.2, -.05]], .03), HIE, o => { o.position.set(0, 14.9, -.015); o.scale.setScalar(.8); }]);
      /* dentro: balas apiladas, un montón de heno y el resplandor de un farol */ for (let n = 0; n < 3; n++) for (let k = 0; k < 7 - n * 2; k++) for (let f = 0; f < 2; f++) p.paja.push([B(1.14, .52, .58), n % 2 ? 0xf0d684 : 0xe2c670, o => { o.position.set((k - (6 - n * 2) / 2) * 1.2 + ra(-.05, .05), .68 + n * .53, -hL + 1.2 + f * .64 + n * .2); o.rotation.y = ra(-.06, .06); }, { uv: .7 }]);
      p.paja.push([H.bulto(1.5, 1.25, .62, 1.1, 2), 0xf4dc8c, o => o.position.set(-3.6, .6, 3.2), { uv: .9 }], [H.bulto(1, 1.2, .6, 1, 2), 0xecd27c, o => o.position.set(4.2, .55, 1.4), { uv: .9 }]); p.luz.push([B(11, 4.4, .05), 0x6e3410, o => o.position.set(0, 2.6, -hL + .3)]);
      /* horca apoyada y rueda de carro en la pared */ p.liso.push([CI(.025, .025, 2.1, 5), 0x9a7448, o => { o.position.set(3.3, 1.05, hL + .3); o.rotation.x = -.16; }]); [-1, 0, 1].forEach(k => p.liso.push([CI(.012, .012, .42, 4), HIE, o => { o.position.set(3.3 + k * .07, 2.25, hL + .12); o.rotation.x = -.16; }]));
      p.mad.push([TO(.6, .05, 6, 20), 0x8a6a48, o => { o.position.set(-4.3, .68, hL + .2); o.rotation.x = -.16; }], [CI(.1, .1, .14, 8), 0x8a6a48, o => { o.position.set(-4.3, .68, hL + .2); o.rotation.x = PI / 2 - .16; }]); for (let k = 0; k < 5; k++) p.mad.push([B(1.16, .05, .04), 0x9a7a54, o => { o.position.set(-4.3, .68, hL + .2); o.rotation.set(-.16, 0, k * PI / 5); }]);
      /* ---- el silo, pegado al granero: duelas claras, aros de hierro, cúpula de zinc y escalera ---- */ const sx0 = -9.9, sz0 = 1.2, rs = 2.35, hs = 10;
      p.crema.push([uvE(CI(rs, rs, hs, 24, true), 6, 3.4), 0xf4ead4, o => o.position.set(sx0, hs / 2, sz0)]); p.piedra.push([CI(rs + .2, rs + .3, .7, 24), 0xd8c8b0, o => o.position.set(sx0, .2, sz0), { uv: 2 }]); for (let k = 0; k < 9; k++) p.liso.push([TO(rs + .02, .045, 4, 24), 0x5a4a40, o => { o.position.set(sx0, .9 + k * 1.1, sz0); o.rotation.x = PI / 2; }]);
      p.liso.push([LA([[rs + .16, 0], [rs + .12, .16], [2.05, .95], [1.45, 1.62], [.7, 2.02], [0, 2.12]], 24), 0xc2bcae, o => o.position.set(sx0, hs, sz0)], [EF(.16, 8, 6), 0xd8a840, o => o.position.set(sx0, hs + 2.2, sz0)]); [-1, 1].forEach(sx => p.liso.push([CI(.03, .03, hs - .4, 5), HIE, o => o.position.set(sx0 + sx * .22, hs / 2 + .2, sz0 + rs + .12)])); for (let k = 0; k < 24; k++) p.liso.push([B(.44, .03, .03), HIE, o => o.position.set(sx0, .6 + k * .4, sz0 + rs + .12)]);
      planta(p, GR); const f = lw(GR, 0, 3.9, hL - 1.2); halo(z, f.x, f.y, f.z, 4.2, [1, .66, .28], .3); luz(z, f.x, f.y - 1, f.z + 0, 0xffa850, 1.3, 16, true); [-1, 1].forEach(sx => { const q = lw(GR, sx * 2.9, 3.6, hL + .45); halo(z, q.x, q.y, q.z, 1.5, [1, .75, .35], .4); Wd.liso.push([CI(.09, .11, .26, 6), HIE, o => o.position.set(q.x, q.y, q.z)]); }); }

    /* ---------- el molino de viento: torre de piedra encalada, balconada, caperuza de tejas y cuatro aspas de celosía con su lona ---------- */
    let ROTOR = null; { const p = pzs();
      p.piedra.push([LA([[3.15, 0], [3.1, .5], [2.9, .72], [2.62, 4.2], [2.34, 7.7], [2.42, 7.95], [2.42, 8.15], [0, 8.15]], 22), 0xf6ecd6, null, { uv: 2.4 }]);
      p.mad.push([CI(4, 3.9, .16, 22), 0xa87a4c, o => o.position.y = 3.3, { uv: 1.2 }], [TO(3.9, .055, 5, 22), 0x8a6240, o => { o.position.y = 4.35; o.rotation.x = PI / 2; }], [TO(3.9, .04, 5, 22), 0x8a6240, o => { o.position.y = 3.85; o.rotation.x = PI / 2; }]);
      for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; p.mad.push([B(.1, 1.05, .1), 0x9a7048, o => o.position.set(Math.cos(a) * 3.9, 3.85, Math.sin(a) * 3.9)]); if (k % 2) p.mad.push([B(.12, 1.5, .12), 0x7a5636, o => { o.position.set(Math.cos(a) * 3.3, 2.75, Math.sin(a) * 3.3); o.rotation.set(0, -a, -.75); }]); }
      p.mad.push([B(1.2, 2.1, .16), 0x7a4a2a, o => o.position.set(0, 1.05, 3.02), { uv: 1 }], [B(.9, 1.7, .14), 0x7a4a2a, o => o.position.set(0, 4.25, 2.62), { uv: 1 }]); p.piedra.push([TO(.66, .14, 6, 12, PI), 0xd8c8a8, o => o.position.set(0, 2.1, 3)], [TO(.5, .12, 6, 12, PI), 0xd8c8a8, o => o.position.set(0, 5.1, 2.56)]);
      [[1.1, 6.3], [-1.6, 1.9], [2.6, 5.6], [-2.5, 6.4]].forEach(q => { const r = 2.62 - (q[1] - 4.2) * .08 + .02; p.luz.push([B(.5, .74, .08), 0xffc66a, o => { o.position.set(Math.sin(q[0]) * r, q[1], Math.cos(q[0]) * r); o.rotation.y = q[0]; }]); p.mad.push([B(.66, .1, .16), BL, o => { o.position.set(Math.sin(q[0]) * r, q[1] - .42, Math.cos(q[0]) * r); o.rotation.y = q[0]; }], [B(.66, .1, .16), BL, o => { o.position.set(Math.sin(q[0]) * r, q[1] + .42, Math.cos(q[0]) * r); o.rotation.y = q[0]; }], [B(.06, .74, .12), BL, o => { o.position.set(Math.sin(q[0]) * r, q[1], Math.cos(q[0]) * r); o.rotation.y = q[0]; }]); });
      p.teja.push([LA([[2.62, 0], [2.68, .12], [2.5, .55], [2.08, 1.35], [1.36, 2.1], [.55, 2.55], [0, 2.68]], 18), 0xc88a62, o => o.position.y = 8.15, { uv: 2.2 }]); p.liso.push([EF(.2, 10, 8), 0xd8a840, o => o.position.y = 10.95], [CI(.04, .04, .5, 5), HIE, o => o.position.y = 11.2]);
      p.mad.push([CI(.2, .24, 2, 9), OSC, o => { o.position.set(0, 9.2, 2.3); o.rotation.x = PI / 2; }, { uv: 1 }], [B(.9, 1.1, .9), 0x8a5a36, o => o.position.set(0, 9.1, 1.9), { uv: 1 }]); planta(p, MO);
      /* las aspas (malla aparte: giran) */ const rp = [[CI(.3, .3, .5, 10), OSC, o => o.rotation.x = PI / 2], [CO(.26, .5, 10), 0x8a5a36, o => { o.position.z = .45; o.rotation.x = PI / 2; }]];
      const as = (a, off, r, w, h, d, c, zo) => rp.push([B(w, h, d), c, o => { o.position.set(-Math.sin(a) * r + Math.cos(a) * off, Math.cos(a) * r + Math.sin(a) * off, zo || 0); o.rotation.z = a; }, { uv: 1.3 }]);
      for (let k = 0; k < 4; k++) { const a = k * PI / 2; as(a, 0, 3.5, .2, 7, .16, 0x7a5636, 0); as(a, .55, 4.05, .07, 5.3, .07, 0x9a7048, .06); as(a, 1.5, 4.05, .07, 5.3, .07, 0x9a7048, .06); as(a, -.3, 4.05, .07, 5.3, .07, 0x9a7048, .06); for (let j = 0; j < 12; j++) as(a, .6, 1.5 + j * .46, 1.9, .055, .055, 0xa87a50, .1); as(a, .82, 4.25, 1.3, 4.7, .02, 0xf8ecd0, .03); }
      const gm = new T.Group(); gm.position.set(MO.x, MO.y, MO.z); gm.rotation.y = MO.ry; z.g.add(gm); ROTOR = new T.Mesh(une(rp), MT.mad); ROTOR.position.set(0, 9.2, 3.55); gm.add(ROTOR); }

    /* ---------- árboles: tronco con ramas y copa de racimos de hojas recortadas sobre un corazón oscuro ---------- */
    const gCopa = (sd, lob, nC, tam) => { let s = sd; const r = () => (s = s * 16807 % 2147483647) / 2147483647, l = [];
      lob.forEach(q => l.push([uvF(H.bulto(q[3] * .8, 1, .85, 1, 1), .02, .02), 0x707070, o => o.position.set(q[0], q[1], q[2])]));
      for (let k = 0; k < nC; k++) { const q = lob[k % lob.length], a = r() * TAU, c = r() * 1.45 - .45, sn = Math.sqrt(1 - c * c), n = V3(Math.cos(a) * sn, c, Math.sin(a) * sn), g = new T.PlaneGeometry(tam * (.85 + r() * .5), tam * (.85 + r() * .5)); uvE(g, .92, .92); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) + .075, u.getY(i) + .075);
        g.applyQuaternion(QT.setFromUnitVectors(V3(0, 0, 1), n.clone().add(V3(r() - .5, r() - .5, r() - .5).multiplyScalar(.8)).normalize())); g.translate(q[0] + n.x * q[3] * .95, q[1] + n.y * q[3] * .82, q[2] + n.z * q[3] * .95);
        const nn = g.attributes.normal, m = n.clone().multiplyScalar(.7).add(V3(0, .5, 0)).normalize(), br = (.56 + .44 * (c * .5 + .5)) * (.82 + r() * .18); for (let i = 0; i < 4; i++) nn.setXYZ(i, m.x, m.y, m.z); l.push([g, new T.Color(br, br, br)]); }
      return une(l); };
    const LOB_A = [[0, 5.3, 0, 2.1], [1.6, 4.4, .5, 1.55], [-1.5, 4.6, -.4, 1.55], [.2, 4.3, -1.6, 1.45], [-.3, 4.5, 1.5, 1.45]], LOB_M = [[0, 3.05, 0, 1.3], [1.15, 2.6, .3, 1.02], [-1.05, 2.7, -.4, 1.02], [.1, 2.6, -1.15, .98], [-.2, 2.7, 1.05, .98]];
    const ARCE = [0xff8a2a, 0xe8501c, 0xffc23a, 0xd4441a, 0xf2a030, 0xc23a1c, 0xffb030], AR = [[], []], MZN = [], FRU = [];
    const libre = (x, zz, r) => Math.hypot(x - GR.x, zz - GR.z) > 14 + r && Math.hypot(x - MO.x, zz - MO.z) > 8 + r && Math.hypot(x - BQ.x, zz - BQ.z) > 10 + r;
    H.reparte(z, 46, s0, s1, 13, 52, (x, y, zz, d, s, lado) => { const sr = s - sP; if (!libre(x, zz, 2) || (sr > 60 && sr < 102 && d < 14) || (lado > 0 && sr > 38 && sr < 66 && d < 21) || (lado < 0 && sr > 4 && sr < 54 && d < 20 + (sr > 24 ? 14 : 0))) return; AR[Math.floor(rd() * 2)].push([x, y - .2, zz, rd() * TAU, 1.05 + rd() * .5 + d * .012, 0, 0, el(ARCE)]); });
    [[0, 10, 10.5, 1.75], [0, 7.5, -11, 1.6], [0, 23, 12.2, 1.9], [0, 84, 20, 1.9], [0, 100, -9, 1.5], [0, 101, 9, 1.4]].forEach((q, k) => { const p = Q(q[1], q[2]); AR[k % 2].push([p.x, z.alto(p.x, p.z) - .2, p.z, k * 1.7, q[3], 0, 0, ARCE[k % ARCE.length]]); });
    [[LOB_A, 11, 90, 1.55], [LOB_A.map((q, k) => [q[0] * 1.1, q[1] + (k % 2) * .5, -q[2] * 1.15, q[3] * (k ? 1.08 : .9)]), 29, 90, 1.5]].forEach((q, k) => { if (!AR[k].length) return; inst(z, gCopa(q[1], q[0], q[2], q[3]), mCopa, AR[k]); inst(z, H.gSeco(q[1], 1, 3.6), mCort, AR[k].map(a => a.slice(0, 5).concat([0, 0, 0x8a6a50]))); });
    /* el manzanal: filas de manzanos bajos y anchos cargados de manzanas rojas, con escaleras y cestos */
    const ROJOS = [0xd0201c, 0xe23a22, 0xc81a1a, 0xdc3030, 0xd8c040];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const p = Q(44.5 + i * 5.6 + ra(-.7, .7), 5.6 + j * 5 + ra(-.6, .6)), e = ra(.95, 1.2), ry = rd() * TAU, y = z.alto(p.x, p.z) - .12; MZN.push([p.x, y, p.z, ry, e, 0, 0, el([0x96a03c, 0xa6a83e, 0x8a9a3a, 0xb0a840])]);
      for (let n = 0; n < 16; n++) { const q = LOB_M[n % 5], a = rd() * TAU, c = ra(-.8, .35), sn = Math.sqrt(1 - c * c), lx = q[0] + Math.cos(a) * sn * q[3] * .97, ly = q[1] + c * q[3] * .85, lz = q[2] + Math.sin(a) * sn * q[3] * .97; FRU.push([p.x + (lx * Math.cos(ry) + lz * Math.sin(ry)) * e, y + ly * e, p.z + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * e, rd() * 6, 1.5, 0, 0, el(ROJOS)]); }
      for (let n = 0; n < 3; n++) { const a = rd() * TAU, r = ra(.6, 1.9); FRU.push([p.x + Math.cos(a) * r, z.alto(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r) + .07, p.z + Math.sin(a) * r, 0, 1.3, rd() * 3, 0, el(ROJOS)]); } }
    inst(z, gCopa(53, LOB_M, 70, 1.05), mCopa, MZN); inst(z, H.gSeco(17, 1, 2), mCort, MZN.map(a => a.slice(0, 5).concat([0, 0, 0x8a6a50])));
    const cesto = (O, llena) => { const p = pzs(); p.mad.push([LA([[0, 0], [.2, 0], [.27, .32], [.285, .33], [.26, .32], [.19, .02], [0, .02]], 12), 0xc8a060, null, { uv: .5 }], [TO(.275, .016, 4, 12), 0x8a6238, o => { o.position.y = .3; o.rotation.x = PI / 2; }], [TO(.235, .014, 4, 12), 0x8a6238, o => { o.position.y = .14; o.rotation.x = PI / 2; }], [TO(.13, .014, 4, 8, PI), 0x8a6238, o => { o.position.set(.27, .3, 0); o.rotation.y = PI / 2; o.scale.y = .6; }], [TO(.13, .014, 4, 8, PI), 0x8a6238, o => { o.position.set(-.27, .3, 0); o.rotation.y = PI / 2; o.scale.y = .6; }]); planta(p, O);
      if (llena) for (let n = 0; n < 8; n++) { const a = n * .9, r = n < 6 ? .15 : .04, q = lw(O, Math.cos(a) * r, n < 6 ? .3 : .37, Math.sin(a) * r); FRU.push([q.x, q.y, q.z, n, 1.25 * (O.k || 1), 0, 0, el(ROJOS)]); } };
    const escalera = O => { const p = pzs(); [-1, 1].forEach(sx => p.mad.push([B(.06, 3, .08), 0xb89060, o => { o.position.set(sx * (.26 - .0), 1.45, -.38); o.rotation.x = .26; o.rotation.z = sx * -.03; }])); for (let k = 0; k < 8; k++) p.mad.push([B(.52, .04, .08), 0xc8a070, o => o.position.set(0, .3 + k * .35, -.08 - k * .092)]); p.mad.push([B(.06, 2.9, .06), 0xa88050, o => { o.position.set(0, 1.4, -1.25); o.rotation.x = -.2; }]); planta(p, O); };
    [[45, 4.2, .4], [50.5, 8.2, 2.2], [56, 4.4, -1], [61, 9.4, 1.2]].forEach(q => { const p = Q(q[0], q[1]); escalera({ x: p.x, y: z.alto(p.x, p.z), z: p.z, ry: rum(q[0]) + q[2], k: 1.1 }); });
    [[44, 3.4, 1], [46.2, 5, 1], [51, 4, 1], [52, 6.6, 0], [56.5, 3.5, 1], [58, 6, 1], [60, 3.6, 1], [49, 9.5, 1]].forEach(q => { const p = Q(q[0], q[1]); cesto({ x: p.x, y: z.alto(p.x, p.z), z: p.z, ry: rd() * 3, k: 1.25 }, q[2]); });
    /* cajas de manzanas apiladas junto a la vía */ [[47.5, 3.3, 0, 0], [47.5, 3.3, .42, .3], [48.4, 3.5, 0, -.2]].forEach(q => { const p = Q(q[0], q[1]), O = { x: p.x, y: z.alto(p.x, p.z) + q[2], z: p.z, ry: rum(q[0]) + q[3], k: 1.15 }, c = pzs(); [-1, 1].forEach(sz => [.07, .2, .33].forEach(yy => c.mad.push([B(.7, .1, .02), 0xd0b080, o => o.position.set(0, yy, sz * .23)]))); [-1, 1].forEach(sx => { c.mad.push([B(.02, .36, .46), 0xc0a070, o => o.position.set(sx * .35, .2, 0)]); }); c.mad.push([B(.7, .02, .46), 0xb89868, o => o.position.y = .03]); planta(c, O); for (let n = 0; n < 8; n++) { const w = lw(O, -.24 + (n % 4) * .16, .36, n < 4 ? -.1 : .1); FRU.push([w.x, w.y, w.z, n, 1.3, 0, 0, el(ROJOS)]); } });

    /* ---------- el calabazar: calabazas de costillas con rabo, guías, hojas y zarcillos; y la calabaza de concurso ---------- */
    const gCalab = (() => { const g = EF(.5, 16, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), a = Math.atan2(zz, x), k = 1 + .08 * Math.cos(a * 8) * (1 - Math.abs(y) * 1.5); p.setXYZ(i, x * k, y * .78 - (y > 0 ? .1 * Math.exp(-(x * x + zz * zz) * 34) : 0), zz * k); } g.computeVertexNormals(); return une([[g, 0xffffff], [cono([[0, .3, 0], [.01, .42, 0], [.07, .5, .02]], .06, .035, 6, 4), 0x8a9a50]]); })();
    const NAR = [0xff8a1c, 0xf27a14, 0xffa030, 0xe86a10, 0xff9424, 0xf6cf96, 0xa4ae4e], CAL = [], calab = (x, y, zz, e, c) => CAL.push([x, y + .37 * e, zz, rd() * TAU, e, ra(-.12, .12), ra(-.12, .12), c === undefined ? el(NAR) : c]);
    { let n = 0, g = 0; while (n < 40 && g++ < 900) { const a = rd() * TAU, r = Math.sqrt(rd()) * 9.5, x = PC.x + Math.cos(a) * r, zz = PC.z + Math.sin(a) * r; if (R.cerca(x, zz, sP, sF)[0] < 3.3 || CAL.some(c => Math.hypot(c[0] - x, c[2] - zz) < (c[4] + .5) * .6)) continue; calab(x, z.alto(x, zz) - .04, zz, n ? ra(.5, 1.15) * (rd() < .15 ? 1.4 : 1) : 2.5); n++; } }
    for (let k = 0; k < 13; k++) { const a0 = rd() * TAU, r0 = rd() * 6, pts = []; let x = PC.x + Math.cos(a0) * r0, zz = PC.z + Math.sin(a0) * r0, a = rd() * TAU; for (let i = 0; i < 7; i++) { pts.push(V3(x, z.alto(x, zz) + .05 + (i % 2) * .05, zz)); a += ra(-.9, .9); x += Math.cos(a) * 1.1; zz += Math.sin(a) * 1.1; if (R.cerca(x, zz, sP, sF)[0] < 2.6) break; } if (pts.length < 3) continue; Wd.liso.push([tubo(pts, .03, 4, pts.length * 4), 0x5c7a2c]);
      pts.forEach((p, i) => { if (!i) return; const e = ra(.3, .52), ry = rd() * TAU; Wd.liso.push([forma([[0, -.1], [.5, -.75], [.95, -.35], [.9, .25], [.55, .85], [0, 1], [-.55, .85], [-.9, .25], [-.95, -.35], [-.5, -.75]], .02), el([0x5c8a2e, 0x6a9432, 0x7a9a36, 0x9aa03a]), o => { o.position.set(p.x + Math.cos(ry) * .25, p.y + .16 + rd() * .12, p.z + Math.sin(ry) * .25); o.rotation.set(-PI / 2 + ra(-.4, .4), 0, ry); o.scale.setScalar(e); }], [CI(.012, .012, .26, 4), 0x5c7a2c, o => o.position.set(p.x + Math.cos(ry) * .25, p.y + .06, p.z + Math.sin(ry) * .25)]);
        if (i % 2) { const hl = []; for (let j = 0; j <= 14; j++) hl.push(V3(p.x + Math.cos(j * 1.1) * .07 + j * .012, p.y + .03 + j * .028, p.z + Math.sin(j * 1.1) * .07)); Wd.liso.push([tubo(hl, .009, 3, 28), 0x7a9a3a]); } }); }

    /* ---------- maíz: caña, hojas arqueadas, mazorca y penacho por instancias; pasillo alto a los dos lados de la curva final y haces atados ---------- */
    const gMaiz = (() => { const l = [[CI(.016, .034, 2.5, 5, true), 0xb0aa52, o => o.position.y = 1.25]]; for (let k = 0; k < 6; k++) l.push([hojaT(.8 + (k % 3) * .14, .06, .95, 1.2 + (k % 2) * .25, 2), k % 3 ? 0xbdb64c : 0xd8c462, o => { o.position.y = .5 + k * .34; o.rotation.y = k * 2.4 + .4; }]);
      l.push([EF(.05, 5, 4), 0xf8c82e, o => { o.position.set(.07, 1.32, 0); o.scale.set(1, 3.1, 1); o.rotation.z = -.32; }], [hojaT(.34, .05, .36, .12, 2), 0xe6dc92, o => { o.position.set(.02, 1.14, 0); o.rotation.set(0, .5, 1.0); }], [hojaT(.34, .05, .36, .12, 2), 0xe6dc92, o => { o.position.set(.02, 1.14, 0); o.rotation.set(0, -.5, 1.0); }]);
      for (let k = 0; k < 3; k++) l.push([hojaT(.34, .014, .5, .2, 2), 0xdcbc74, o => { o.position.y = 2.46; o.rotation.set(0, k * 2.1, .9); }]); return une(l); })();
    const MZ = [], VERD = [0xffffff, 0xf4ecc4, 0xe6f0b4, 0xfff0c0];
    [-1, 1].forEach(lado => [[2.3, .62], [3.1, .62], [4, .8], [5.1, 1], [6.4, 1.2], [7.9, 1.4]].forEach((f, nf) => { for (let s = 63 + nf * .2; s < 100;) { const sr = s + ra(-.12, .12), lat = f[0] + ra(-.14, .14) + (sr < 66 ? (66 - sr) * .5 : 0) + (sr > 97 ? (sr - 97) * .5 : 0), p = Q(sr, lado * lat), e = ra(1, 1.22); MZ.push([p.x, z.alto(p.x, p.z) - .03, p.z, rd() * TAU, [e, e * ra(.92, 1.12), e], ra(-.05, .05), ra(-.05, .05), el(VERD)]); s += f[1] * ra(.85, 1.15) * (s > 66 && s < 97 ? 20 / (20 - lado * f[0]) : 1); } }));
    /* haces de maíz atados junto al calabazar y la mesa */ const haz = (s, lat) => { const p = Q(s, lat), y = z.alto(p.x, p.z); for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + ra(-.2, .2); MZ.push([p.x + Math.cos(a) * .5, y - .05, p.z + Math.sin(a) * .5, -a + PI / 2, .82, -.27, 0, 0xf6e2a8]); } Wd.liso.push([TO(.26, .03, 5, 12), 0x9a7040, o => { o.position.set(p.x, y + 1.2, p.z); o.rotation.x = PI / 2; }]); calab(p.x + .7, y - .03, p.z + .3, .6); calab(p.x - .5, y - .03, p.z + .7, .42); };
    [[10.5, -4.6], [12.5, 4.4], [41.5, 4.2], [20, -15], [98.5, -3.9]].forEach(q => haz(q[0], q[1]));
    inst(z, gMaiz, mViva, MZ);

    /* ---------- balas de paja redondas, cerca de palos, carreta cargada ---------- */
    const gBala = (() => { const g = LA([[0, -.62], [.62, -.62], [.74, -.56], [.78, -.4], [.79, 0], [.78, .4], [.74, .56], [.62, .62], [0, .62]], 20); uvE(g, 3, 2); g.rotateZ(PI / 2); return une([[g, 0xffffff], [TO(.795, .012, 3, 20), 0x7a6a40, o => { o.position.x = -.3; o.rotation.y = PI / 2; }], [TO(.795, .012, 3, 20), 0x7a6a40, o => { o.position.x = .3; o.rotation.y = PI / 2; }]]); })(), BA = [];
    [[9, 5.2, .3], [14.5, -15, 1.2], [18.6, -9.5, .2], [19.9, -8.8, 1.9], [36, -5.4, .6], [43, -4.3, 2], [40, 9, 1], [66, -11.5, .4], [104, -5, 1.2], [103.5, 4.8, .3]].forEach(q => { const p = Q(q[0], q[1]); BA.push([p.x, z.alto(p.x, p.z) + .76, p.z, q[2], 1, 0, 0, el([0xffffff, 0xf6e8c8, 0xfff2d0])]); }); { const p = Q(19.2, -9.1); BA.push([p.x, z.alto(p.x, p.z) + 2.1, p.z, 1, .92, 0, 0, 0xfff2d0]); }
    H.reparte(z, 14, s0, s1, 22, 48, (x, y, zz) => { if (libre(x, zz, 3)) BA.push([x, y + .7, zz, rd() * TAU, 1.1, 0, 0, 0xfff0c8]); }); inst(z, gBala, MT.paja, BA);
    const gValla = une([[CI(.07, .09, 1.3, 7), 0xa89070, o => { o.position.y = .6; o.rotation.z = .03; }, { uv: .6 }], [CI(.05, .05, .12, 7), 0x8a7458, o => o.position.y = 1.28], [CI(.042, .05, 2.62, 6), 0xb09878, o => { o.position.set(1.25, 1, .05); o.rotation.z = PI / 2 + .035; }, { uv: .6 }], [CI(.042, .05, 2.62, 6), 0x9a8262, o => { o.position.set(1.25, .58, .05); o.rotation.z = PI / 2 - .04; }, { uv: .6 }]]), VA = [];
    [[9, 45.5, -3], [44, 62.5, 3], [9, 19, 3.1]].forEach(q => { for (let s = q[0]; s < q[1] - .1; s += 2.5) { const a = Q(s, q[2]), b = Q(s + 2.5, q[2]); VA.push([a.x, z.alto(a.x, a.z) - .04, a.z, Math.atan2(-(b.z - a.z), b.x - a.x), [Math.hypot(b.x - a.x, b.z - a.z) / 2.5, 1, 1], 0, 0, el([0xffffff, 0xe8dcc8, 0xd8ccb8])]); } }); inst(z, gValla, MT.mad, VA);
    { const p0 = Q(15.5, -6.6), O = { x: p0.x, y: z.alto(p0.x, p0.z), z: p0.z, ry: rum(15.5) + 1.15, k: 1.15 }, p = pzs(), MA = 0xb08a5c;
      p.mad.push([B(2.7, .1, 1.3), MA, o => o.position.y = .82, { uv: 1 }], [CI(.05, .05, 1.7, 6), OSC, o => { o.position.set(-.85, .56, 0); o.rotation.x = PI / 2; }], [CI(.05, .05, 1.7, 6), OSC, o => { o.position.set(.85, .56, 0); o.rotation.x = PI / 2; }]);
      [-1, 1].forEach(sz => { p.mad.push([B(2.7, .1, .05), 0xc09868, o => { o.position.set(0, 1.2, sz * .74); }, { uv: 1 }], [B(2.7, .1, .05), 0xa88252, o => o.position.set(0, 1.0, sz * .7), { uv: 1 }]); for (let k = 0; k < 5; k++) p.mad.push([B(.07, .56, .06), 0x9a7448, o => { o.position.set(-1.25 + k * .625, 1.08, sz * .7); o.rotation.x = sz * -.14; }]);
        [-.85, .85].forEach(wx => { p.mad.push([TO(.52, .055, 6, 20), 0x7a5a3a, o => o.position.set(wx, .56, sz * .82)], [CI(.1, .1, .2, 8), 0x7a5a3a, o => { o.position.set(wx, .56, sz * .82); o.rotation.x = PI / 2; }]); for (let k = 0; k < 5; k++) p.mad.push([B(1, .05, .04), 0x9a7a54, o => { o.position.set(wx, .56, sz * .82); o.rotation.z = k * PI / 5 + wx; }]); }); p.mad.push([cono([[1.35, .8, sz * .4], [2.3, .55, sz * .42], [3.3, .1, sz * .44]], .045, .035, 5, 6), 0x9a7448]); });
      p.mad.push([B(.06, .5, 1.36), 0xa88252, o => o.position.set(-1.33, 1.08, 0)], [B(.06, .5, 1.36), 0xa88252, o => o.position.set(1.33, 1.08, 0)]); p.paja.push([H.bulto(1, 1.2, .6, .62, 2), 0xf4dc8c, o => o.position.set(-.35, 1.2, 0), { uv: .8 }]); planta(p, O);
      [[.75, 1.1, .1, .62], [1, .95, -.28, .45], [.3, 1.62, .2, .5], [-.5, 1.75, -.1, .56], [.62, 1.36, -.25, .4], [-1.05, 1.5, .25, .44]].forEach(q => { const w = lw(O, q[0], q[1], q[2]); calab(w.x, w.y - .37 * q[3] * 1.15 + .1, w.z, q[3] * 1.15); }); [[2.2, 0, 1.1, .7], [1.6, 0, -1.3, .5], [-2, 0, .9, .85]].forEach(q => { const w = lw(O, q[0], 0, q[2]); calab(w.x, z.alto(w.x, w.z) - .03, w.z, q[3]); }); }

    /* ---------- la mesa del banquete: mantel de cuadros, comida modelada, sillas, guirnaldas de bombillas ---------- */
    const tw = (lx, ly, lz) => lw(TB, lx, ly, lz), CUB = [], SIL = [], yT = .8;
    { const p = pzs(), LT = 5.3;   /* media longitud de la mesa */
      p.mad.push([B(LT * 2, .07, 1.5), 0xb89060, o => o.position.y = yT - .045, { uv: 1 }]); [-4.2, -1.4, 1.4, 4.2].forEach(xx => { [-1, 1].forEach(sz => p.mad.push([B(.1, .78, .1), 0x9a7448, o => { o.position.set(xx, .38, sz * .5); o.rotation.x = sz * .2; }])); p.mad.push([B(.08, .1, 1), 0x9a7448, o => o.position.set(xx, .3, 0)]); }); p.mad.push([B(8.6, .08, .1), 0x8a6840, o => o.position.set(0, .3, 0)]);
      /* el mantel: tablero y faldones con ondas */ { const n = 64, pos = [], uv = [], idx = []; [-1, 1].forEach((sz, m) => { for (let i = 0; i <= n; i++) { const xx = -LT - .1 + (LT * 2 + .2) * i / n, w = Math.sin(i * 1.15) * .04, b = -.3 - .05 * Math.abs(Math.sin(i * .575)); pos.push(xx, yT, sz * .77, xx, yT + b, sz * (.8 + w)); uv.push(xx / .55, 0, xx / .55, b / .55); if (i < n) { const q = m * (n + 1) * 2 + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); p.tela.push([g, 0xffffff], [B(LT * 2 + .2, .012, 1.54), 0xffffff, o => o.position.y = yT, { uv: .55 }]); }
      const top = yT + .008, C = { pan: 0xdea050, cort: 0xc98f48, crema: 0xf4ead4, loza: 0xece4d2 };
      const tarta = (x, zz, rell, tipo) => { p.liso.push([LA([[0, 0], [.14, 0], [.185, .05], [.196, .062], [.18, .07], [.162, .056], [0, .056]], 18), C.pan, o => o.position.set(x, top, zz)], [CI(.163, .163, .012, 18), rell, o => o.position.set(x, top + .058, zz)]); for (let k = 0; k < 16; k++) p.liso.push([EF(.021, 5, 4), C.cort, o => o.position.set(x + Math.cos(k / 16 * TAU) * .182, top + .064, zz + Math.sin(k / 16 * TAU) * .182)]);
        if (tipo) for (let i = -2; i <= 2; i++) { const d = i * .062, len = 2 * Math.sqrt(.16 * .16 - d * d); p.liso.push([B(len, .012, .03), 0xe6b468, o => o.position.set(x, top + .07, zz + d)], [B(.03, .012, len), 0xe0ac60, o => o.position.set(x + d, top + .076, zz)]); } else p.liso.push([LA([[0, 0], [.055, 0], [.05, .022], [.034, .04], [.014, .056], [0, .066]], 9), C.crema, o => o.position.set(x, top + .064, zz)]); };
      const pavo = (x, zz) => { p.liso.push([LA([[0, 0], [.28, 0], [.36, .03], [.372, .04], [.355, .034], [.27, .016], [0, .016]], 20), C.loza, o => { o.position.set(x, top, zz); o.scale.z = .74; }], [H.bulto(.2, 1.12, .82, 1.02, 2), 0xb9661e, o => o.position.set(x, top + .19, zz)], [H.bulto(.12, 1.1, .7, 1, 1), 0xc87826, o => o.position.set(x - .06, top + .3, zz)]);
        [-1, 1].forEach(sz => { p.liso.push([LA([[0, 0], [.03, 0], [.062, .05], [.072, .1], [.056, .16], [.03, .21], [.02, .25], [0, .25]], 8), 0xa9591a, o => { o.position.set(x + .13, top + .15, zz + sz * .15); o.rotation.set(sz * .5, 0, -1.05); }], [CI(.012, .012, .07, 5), C.crema, o => { o.position.set(x + .37, top + .28, zz + sz * .22); o.rotation.z = -1.05; }], [EF(.022, 6, 4), C.crema, o => o.position.set(x + .4, top + .3, zz + sz * .22)], [H.bulto(.075, 1.5, .55, .7, 1), 0xb46220, o => o.position.set(x - .1, top + .2, zz + sz * .2)]); });
        for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; p.liso.push(k % 3 ? [EF(.024, 6, 4), k % 3 === 1 ? 0xb01828 : 0xe8a020, o => o.position.set(x + Math.cos(a) * .3, top + .045, zz + Math.sin(a) * .22)] : [H.bulto(.06, 1, .35, 1, 1), 0x5c8a2e, o => o.position.set(x + Math.cos(a) * .29, top + .045, zz + Math.sin(a) * .21)]); } };
      const cestaPan = (x, zz) => { p.liso.push([LA([[0, 0], [.15, 0], [.21, .1], [.222, .11], [.2, .1], [.14, .018], [0, .018]], 14), 0xb8863c, o => o.position.set(x, top, zz)], [TO(.214, .014, 5, 14), 0x9a6c2c, o => { o.position.set(x, top + .105, zz); o.rotation.x = PI / 2; }], [TO(.185, .012, 5, 14), 0x9a6c2c, o => { o.position.set(x, top + .055, zz); o.rotation.x = PI / 2; }], [CI(.19, .15, .02, 12), 0xf4ead4, o => o.position.set(x, top + .07, zz)]);
        [[-.05, .12, -.04, .4], [.06, .13, .05, -.5]].forEach(q => { p.liso.push([H.bulto(.085, .78, .62, 1.75, 1), C.pan, o => { o.position.set(x + q[0], top + q[1], zz + q[2]); o.rotation.y = q[3]; }]); for (let k = -1; k <= 1; k++) p.liso.push([B(.075, .012, .014), 0x9a5a22, o => { o.position.set(x + q[0] + Math.sin(q[3]) * k * .06, top + q[1] + .05, zz + q[2] + Math.cos(q[3]) * k * .06); o.rotation.y = q[3] + .6; }]); });
        p.liso.push([cono([[x - .16, top + .1, zz + .12], [x, top + .2, zz - .02], [x + .2, top + .3, zz - .14]], .036, .03, 7, 5), 0xe2aa58], [EF(.052, 8, 6), 0xd89444, o => { o.position.set(x + .1, top + .14, zz + .11); o.scale.y = .75; }], [EF(.05, 8, 6), 0xe0a050, o => { o.position.set(x - .11, top + .14, zz - .1); o.scale.y = .75; }]); };
      const frutero = (x, zz) => { p.liso.push([LA([[0, 0], [.08, 0], [.07, .03], [.04, .05], [.1, .08], [.2, .15], [.21, .16], [.19, .152], [.09, .09], [0, .08]], 14), 0x8a5a30, o => o.position.set(x, top, zz)]); [[0, .2, 0, 0xd0201c], [.1, .17, .04, 0xdc3030], [-.09, .17, .05, 0xd8c040], [0, .17, -.1, 0xc81a1a], [-.05, .17, .11, 0xe07a20]].forEach(q => p.liso.push([EF(.056, 8, 6), q[3], o => { o.position.set(x + q[0], top + q[1], zz + q[2]); o.scale.y = .9; }]));
        for (let k = 0; k < 13; k++) p.liso.push([EF(.02, 5, 4), 0x6a2a7a, o => o.position.set(x + .15 + (k % 3) * .028 + Math.floor(k / 5) * .014, top + .16 - Math.floor(k / 3) * .03, zz - .08 + ((k * 7) % 4) * .022)]); };
      const mazorcas = (x, zz) => { p.liso.push([LA([[0, 0], [.2, 0], [.26, .025], [.27, .034], [.25, .03], [.19, .014], [0, .014]], 16), C.loza, o => o.position.set(x, top, zz)]); [[-.1, 0, .3], [.02, .02, -.2], [.11, -.03, .5], [-.02, -.08, 0]].forEach((q, k) => p.liso.push([LA([[0, -.1], [.02, -.095], [.032, -.05], [.034, .03], [.026, .08], [0, .1]], 8), k % 2 ? 0xf8c82e : 0xf2b824, o => { o.position.set(x + q[0], top + .05 + (k === 3 ? .05 : 0), zz + q[1]); o.rotation.set(0, q[2], PI / 2); }], [hojaT(.14, .03, .05, .03, 2), 0xb8c060, o => { o.position.set(x + q[0] + Math.cos(q[2]) * .09, top + .05 + (k === 3 ? .05 : 0), zz + q[1] - Math.sin(q[2]) * .09); o.rotation.y = q[2]; }])); };
      const jarra = (x, zz, c) => { p.liso.push([LA([[0, 0], [.07, 0], [.1, .06], [.105, .13], [.07, .21], [.05, .26], [.06, .3], [.052, .3], [.044, .27], [0, .27]], 12), c, o => o.position.set(x, top, zz)], [TO(.06, .013, 5, 10, PI), c, o => { o.position.set(x + .09, top + .17, zz); o.rotation.z = -PI / 2; }]); };
      const vela = (x, zz) => { p.liso.push([LA([[0, 0], [.06, 0], [.07, .015], [.03, .03], [.024, .04], [0, .04]], 10), 0xc9a050, o => o.position.set(x, top, zz)], [CI(.022, .024, .17, 7), 0xf6ecd0, o => o.position.set(x, top + .125, zz)]); p.luz.push([CO(.014, .05, 5), 0xffd070, o => o.position.set(x, top + .24, zz)]); const w = tw(x, top + .25, zz); halo(z, w.x, w.y, w.z, .9, [1, .72, .32], true); };
      pavo(0, .02); tarta(-1.25, -.12, 0x8e1828, 1); tarta(1.5, .1, 0xd8782a, 0); tarta(-3.9, .12, 0xd8782a, 0); tarta(3.75, -.15, 0x7a2a6a, 1); cestaPan(-2.5, .1); cestaPan(2.6, -.05); frutero(-.85, .38); frutero(4.6, .2); mazorcas(.95, -.3); mazorcas(-3.1, -.28); jarra(-1.85, .3, 0x5a7a96); jarra(2.05, .4, 0xa86a40); jarra(-4.7, -.1, 0xa86a40); [-3.3, -.55, .6, 3.1].forEach((xx, k) => vela(xx, k % 2 ? -.02 : .3));
      /* hojas de arce sueltas sobre el mantel */ for (let k = 0; k < 12; k++) { const l = []; for (let i = 0; i <= 10; i++) { const a = -PI / 2 + (i - 5) * .56, rr = (i % 2 ? .52 : 1) * .06; l.push([Math.cos(a) * rr, Math.sin(a) * rr]); } p.liso.push([forma(l, .003), ARCE[k % 7], o => { o.position.set(ra(-5, 5), top + .004, ra(-.6, .6)); o.rotation.set(-PI / 2, 0, rd() * 6); }]); }
      planta(p, TB); [[-4.35, -.25, .25], [.35, .45, .2], [4.1, .3, .22], [-2.1, -.3, .17]].forEach(q => { const w = tw(q[0], top, q[1]); calab(w.x, w.y, w.z, q[2] * 1.15, NAR[(q[0] * 3 + 9 | 0) % 7]); }); }
    /* sillas de enea y cubiertos por instancias: sitio = [x, lado (−1 la vía, 1 el fondo), giro extra, separación] */
    const gSilla = une([[B(.46, .04, .44), 0xe8cf88, o => o.position.y = .47, { uv: .3 }], [B(.44, .05, .05), 0xb08050, o => o.position.set(0, .43, .19)], [B(.05, .05, .4), 0xb08050, o => o.position.set(-.2, .43, 0)], [B(.05, .05, .4), 0xb08050, o => o.position.set(.2, .43, 0)]].concat([-1, 1].map(sx => [CI(.024, .02, .46, 6), 0xa87848, o => o.position.set(sx * .2, .23, .19)]), [-1, 1].map(sx => [CI(.026, .022, 1.1, 6), 0xa87848, o => { o.position.set(sx * .2, .55, -.21); o.rotation.x = -.06; }]), [.66, .82, .98].map(yy => [B(.4, .075, .022), 0xc09058, o => o.position.set(0, yy, -.235 - (yy - .47) * .06)]), [-1, 1].map(sx => [CI(.014, .014, .4, 5), 0x9a6c40, o => { o.position.set(sx * .2, .16, 0); o.rotation.x = PI / 2; }])));
    const gCub = une([[LA([[0, 0], [.09, 0], [.13, .027], [.136, .035], [.126, .032], [.09, .012], [0, .012]], 14), 0xf2ead8], [LA([[0, 0], [.034, 0], [.04, .09], [.034, .09], [.03, .012], [0, .012]], 9), 0x6a8aa6, o => o.position.set(.19, 0, .1)], [B(.11, .012, .15), 0xc85a2a, o => o.position.set(-.21, .006, 0)], [B(.014, .005, .15), 0xb8b0a0, o => o.position.set(-.21, .015, 0)]]);
    const sitio = (x, lado, giro, sep) => { const zz = lado * (sep || 1.02), w = tw(x, 0, zz), c = tw(x, yT + .012, lado * .5); SIL.push([w.x, w.y, w.z, TB.ry + (lado > 0 ? PI : 0) + (giro || 0), TB.k]); CUB.push([c.x, c.y, c.z, TB.ry + (lado > 0 ? PI : 0), TB.k]); return w; };
    const PERS = [], DEPIE = [], ryF = TB.ry + PI;   /* los del fondo miran a la vía */
    [[-3.9, 'abuelo'], [-2.1, 'mama'], [3.5, 'abuela']].forEach(q => { const w = sitio(q[0], 1); PERS.push(actor(z, q[1], w.x, w.y + .06, w.z, ryF, TB.k, 'Sit_Chair_Idle', { alcance: 38 })); });
    [[-4.2, .25], [-2.6, -.2, 1.3], [-.9, 0], [.9, .15, 1.2], [2.6, 0], [4.2, -.3, 1.25]].forEach(q => sitio(q[0], -1, q[1], q[2])); sitio(1.9, 1, .5, 1.5);
    { const a = tw(-.55, 0, 1.25), b = tw(.75, 0, 1.2), c = tw(-6.3, 0, .3), d = tw(6.2, 0, -.2); DEPIE.push(actor(z, 'hijo', a.x, a.y, a.z, ryF, TB.k, 'salta', { alcance: 38 }), actor(z, 'papa', b.x, b.y, b.z, ryF, TB.k, 'Interact', { alcance: 38 }), actor(z, 'aldeano', c.x, c.y, c.z, TB.ry + PI / 2 + .5, TB.k, 'invita', { alcance: 38 }), actor(z, 'aldeana', d.x, d.y, d.z, TB.ry - PI / 2 - .5, TB.k, 'aplaude', { alcance: 38 })); }
    inst(z, gSilla, MT.mad, SIL); inst(z, gCub, MT.liso, CUB);
    /* postes y guirnaldas de bombillas en carpa sobre la mesa */
    { const cuerda = (a, b, n, caida) => { const pts = []; for (let k = 0; k <= n; k++) { const f = k / n, q = a.clone().lerp(b, f); q.y -= Math.sin(f * PI) * caida; pts.push(q); if (k > 0 && k < n) { halo(z, q.x, q.y - .1, q.z, 1.2, [1, .7, .3], 0); Wd.luz.push([EF(.05, 6, 4), 0xffdc98, o => o.position.set(q.x, q.y - .09, q.z)]); } } Wd.liso.push([tubo(pts, .012, 3, n * 2), 0x2a2018]); };
      const poste = (lx, lz, h) => { const w = tw(lx, 0, lz); Wd.mad.push([CI(.06, .09, h, 7), 0x8a6844, o => o.position.set(w.x, w.y + h / 2, w.z), { uv: .8 }], [EF(.1, 8, 6), 0xd8a840, o => o.position.set(w.x, w.y + h + .05, w.z)]); return V3(w.x, w.y + h - .08, w.z); };
      const NL = poste(-6.6, -2.3, 3.5), NR = poste(6.6, -2.3, 3.5), FL = poste(-6.6, 2.7, 3.7), FR = poste(6.6, 2.7, 3.7), MA = poste(0, 3.1, 5.6); cuerda(NL, NR, 17, .75); cuerda(NL, MA, 9, .5); cuerda(NR, MA, 9, .5); cuerda(FL, MA, 8, .45); cuerda(FR, MA, 8, .45); cuerda(NL, FL, 6, .35); cuerda(NR, FR, 6, .35);
      /* banderines de otoño al fondo */ [[FL, MA], [MA, FR]].forEach(q => { for (let k = 1; k < 12; k++) { const f = k / 12, c = q[0].clone().lerp(q[1], f); c.y -= 1.1 + Math.sin(f * PI) * .5 - (q[0] === MA ? (1 - f) : f) * 0; Wd.liso.push([forma([[-.17, 0], [.17, 0], [0, -.36]], .01), ARCE[k % 7], o => { o.position.copy(c); o.position.y = mz(q[0].y, q[1].y, f) - .9 - Math.sin(f * PI) * .4; o.rotation.y = TB.ry; }]); } });
      const l = tw(0, 2.6, 0); luz(z, l.x, l.y, l.z, 0xffb060, 1.2, 14, true);
      /* dos barriles de sidra en su caballete */ [[7.6, 1.7], [8.5, 1.5]].forEach((q, k) => { const w = tw(q[0], 0, q[1]), O = { x: w.x, y: w.y, z: w.z, ry: TB.ry + .3 + k * .4, k: 1.1 }, b = pzs(); b.mad.push([uvE(LA([[0, -.42], [.26, -.42], [.31, -.25], [.34, 0], [.31, .25], [.26, .42], [0, .42]], 14), 4, 1), 0xb07a44, o => { o.position.y = .75; o.rotation.z = PI / 2; }]); [-.3, -.12, .12, .3].forEach(xx => b.liso.push([TO(.33 - Math.abs(xx) * .14, .014, 4, 14), HIE, o => { o.position.set(xx, .75, 0); o.rotation.y = PI / 2; }])); [-1, 1].forEach(sx => [-1, 1].forEach(sz => b.mad.push([B(.07, .62, .07), 0x8a6844, o => { o.position.set(sx * .26, .26, sz * .2); o.rotation.x = sz * -.35; }]))); b.liso.push([CI(.02, .02, .14, 5), 0xc9a050, o => { o.position.set(.45, .62, 0); o.rotation.z = PI / 2; }]); planta(b, O); }); }

    /* ---------- el espantapájaros simpático: te sigue con la cabeza y saluda con el brazo ---------- */
    const ESP = (() => { const p0 = Q(25.5, -5.4), q0 = Q(20, 0), O = { x: p0.x, y: z.alto(p0.x, p0.z) - .05, z: p0.z, ry: Math.atan2(q0.x - p0.x, q0.z - p0.z), k: 1.25 }, p = pzs(), CAM2 = 0xc8452c, VAQ = 0x4a6c9c, PJ = 0xf0d268;
      p.liso.push([CI(.05, .06, 2.2, 7), 0x8a6844, o => o.position.y = 1.0], [CI(.04, .04, 1.1, 6), 0x8a6844, o => { o.position.set(-.5, 1.82, 0); o.rotation.z = PI / 2; }]);
      p.liso.push([LA([[0, 0], [.2, 0], [.27, .1], [.3, .45], [.27, .72], [.17, .82], [.09, .87], [0, .87]], 14), CAM2, o => { o.position.y = 1.02; o.scale.z = .64; }], [B(.34, .34, .03), VAQ, o => o.position.set(0, 1.42, .19)], [B(.07, .5, .03), VAQ, o => { o.position.set(-.13, 1.72, .15); o.rotation.x = -.25; }], [B(.07, .5, .03), VAQ, o => { o.position.set(.13, 1.72, .15); o.rotation.x = -.25; }], [EF(.028, 6, 4), 0xf2d060, o => o.position.set(-.13, 1.56, .205)], [EF(.028, 6, 4), 0xf2d060, o => o.position.set(.13, 1.56, .205)], [TO(.275, .022, 4, 14), 0xb89858, o => { o.position.y = 1.12; o.rotation.x = PI / 2; o.scale.y = .66; }],
        [B(.11, .11, .02), 0xe8b83a, o => { o.position.set(.16, 1.32, .185); o.rotation.z = .3; }], [B(.1, .1, .02), 0x6a9a4a, o => { o.position.set(-.18, 1.25, .175); o.rotation.z = -.2; }], [CO(.24, .2, 10), PJ, o => o.position.y = 1.92], [CO(.3, .22, 10), PJ, o => { o.position.y = .98; o.rotation.x = PI; o.scale.z = .66; }]);
      [-1, 1].forEach(sx => p.liso.push([cono([[sx * .12, 1.08, 0], [sx * .15, .7, .03], [sx * .17, .36, 0]], .13, .1, 8, 5), VAQ], [CO(.12, .26, 8), PJ, o => { o.position.set(sx * .17, .26, 0); o.rotation.x = PI; }], [B(.1, .1, .02), sx > 0 ? 0xc8452c : 0xe8b83a, o => o.position.set(sx * .16, .62, .115)]));
      p.liso.push([cono([[-.24, 1.8, 0], [-.6, 1.84, 0], [-.98, 1.82, 0]], .11, .09, 8, 5), CAM2], [CO(.1, .24, 8), PJ, o => { o.position.set(-1.08, 1.82, 0); o.rotation.z = PI / 2; }], [H.bulto(.095, 1.25, .8, .62, 1), 0xf4e6c8, o => o.position.set(-1.14, 1.82, 0)]); planta(p, O);
      const G = new T.Group(); G.position.set(O.x, O.y, O.z); G.rotation.y = O.ry; G.scale.setScalar(O.k); z.g.add(G);
      /* cabeza: saco de arpillera con cara cosida, sombrero de paja y flequillo */ const gs = EF(.27, 20, 14), ps = gs.attributes.position; for (let i = 0; i < ps.count; i++) { const y = ps.getY(i), k = 1 + (y < 0 ? .1 * Math.sin(-y / .27 * PI) : 0) + .012 * Math.sin(ps.getX(i) * 31 + y * 23); ps.setXYZ(i, ps.getX(i) * k, y * 1.04, ps.getZ(i) * k * .94); } gs.computeVertexNormals();
      const hb = LA([[0, 0], [.25, 0], [.5, -.03], [.57, -.02], [.5, .004], [.25, .036], [0, .036]], 18), ph = hb.attributes.position; for (let i = 0; i < ph.count; i++) { const r = Math.hypot(ph.getX(i), ph.getZ(i)), a = Math.atan2(ph.getZ(i), ph.getX(i)); ph.setY(i, ph.getY(i) + ss(.24, .56, r) * (.05 * Math.sin(a * 3 + 1) - .03)); } hb.computeVertexNormals();
      const hd = [[gs, 0xffffff], [uvF(hb, .5, .02), 0xdcb450, o => { o.position.y = .15; o.rotation.z = .1; }], [uvF(LA([[.235, 0], [.25, .1], [.225, .22], [.13, .285], [0, .3]], 16), .5, .02), 0xe2bc5a, o => { o.position.set(-.012, .17, 0); o.rotation.z = .1; }], [uvF(TO(.247, .026, 5, 16), .5, .02), 0xb83a2a, o => { o.position.set(-.006, .21, 0); o.rotation.set(PI / 2, .1, 0); }], [uvF(CO(.035, .13, 7), .5, .02), 0xf08a28, o => { o.position.set(0, -.015, .3); o.rotation.x = PI / 2; }], [uvF(CO(.19, .16, 10), .5, .02), PJ, o => { o.position.y = -.3; o.rotation.x = PI; }]];
      for (let k = 0; k < 9; k++) { const a = -.9 + k * .225 + PI / 2; hd.push([uvF(CO(.03, .2, 4), .5, .02), PJ, o => { o.position.set(Math.cos(a) * .25, .1, Math.sin(a) * .22); o.rotation.set(PI + .5 * Math.sin(a), 0, .5 * Math.cos(a) + (k % 2 ? .2 : -.2)); }]); } [-1, 1].forEach(sx => hd.push([uvF(CO(.05, .26, 5), .5, .02), PJ, o => { o.position.set(sx * .27, -.02, -.02); o.rotation.z = PI + sx * .5; }]));
      const cab = new T.Mesh(une(hd), mat({ map: txCara, rough: .95 })); cab.position.y = 2.2; G.add(cab);
      /* brazo que saluda: pivota en el hombro */ const bz = new T.Mesh(une([[CI(.035, .035, 1, 6), 0x8a6844, o => { o.position.x = .5; o.rotation.z = PI / 2; }], [cono([[0, 0, 0], [.4, .02, 0], [.82, 0, 0]], .115, .09, 8, 5), CAM2], [CO(.1, .24, 8), PJ, o => { o.position.x = .9; o.rotation.z = -PI / 2; }], [H.bulto(.1, 1.2, .9, .6, 1), 0xf4e6c8, o => o.position.x = .98]].concat([-1, 0, 1].map(k => [cono([[1.02, 0, k * .05], [1.14, .01, k * .075], [1.22, .0, k * .09]], .026, .02, 5, 3), 0xf4e6c8]), [[B(.1, .1, .02), 0x6a9a4a, o => { o.position.set(.45, 0, .105); o.rotation.z = .3; }]])), MT.liso); bz.position.set(.24, 1.8, 0); G.add(bz);
      return { G, cab, bz, O }; })();

    /* ---------- animales por código (instancias que se mueven): gallinas que picotean, pavos de cola en abanico, cuervos que alzan el vuelo ---------- */
    const BW = 0xffffff, gGall = une([[H.bulto(.17, .86, .9, 1.25, 2), BW, o => { o.position.set(0, .3, -.02); o.rotation.x = -.22; }], [H.bulto(.105, .95, 1, 1, 1), 0xf2f2f2, o => o.position.set(0, .35, .15)], [cono([[0, .37, .15], [0, .5, .23], [0, .58, .245]], .078, .056, 7, 4), BW], [H.bulto(.072, .9, 1, 1.1, 1), BW, o => o.position.set(0, .615, .265)], [CO(.026, .075, 5), 0xf0a81e, o => { o.position.set(0, .605, .365); o.rotation.x = PI / 2; }],
      [forma([[-.065, 0], [-.055, .05], [-.03, .022], [-.012, .07], [.012, .024], [.036, .06], [.055, 0]], .018), 0xd62020, o => { o.position.set(-.009, .67, .265); o.rotation.y = -PI / 2; }], [EF(.022, 5, 4), 0xd62020, o => { o.position.set(0, .548, .325); o.scale.y = 1.7; }], [EF(.013, 5, 4), 0x1a1208, o => o.position.set(-.058, .632, .3)], [EF(.013, 5, 4), 0x1a1208, o => o.position.set(.058, .632, .3)],
      [H.bulto(.13, .36, .72, 1.12, 1), 0xdadada, o => { o.position.set(-.15, .32, -.03); o.rotation.x = -.2; }], [H.bulto(.13, .36, .72, 1.12, 1), 0xdadada, o => { o.position.set(.15, .32, -.03); o.rotation.x = -.2; }]].concat([-2, -1, 0, 1, 2].map(k => [hojaT(.3 - Math.abs(k) * .03, .05, .1, .16, 3), k % 2 ? 0xc8c8c8 : 0xececec, o => { o.position.set(k * .025, .4, -.19); o.rotation.set(0, PI / 2 + k * .16, 1.0 - Math.abs(k) * .12); }]),
      [-1, 1].map(sx => [CI(.012, .014, .17, 4), 0xf0a81e, o => o.position.set(sx * .065, .085, .01)]), [-1, 1].map(sx => [forma([[0, 0], [-.05, .09], [-.012, .05], [0, .1], [.012, .05], [.05, .09]], .008), 0xf0a81e, o => { o.position.set(sx * .065, .008, 0); o.rotation.x = PI / 2; }])));
    const gPavo = (() => { const l = [[H.bulto(.3, .95, .95, 1.2, 2), 0x5c3c26, o => o.position.set(0, .56, 0)], [H.bulto(.2, 1, 1, 1, 1), 0x4a2e1c, o => o.position.set(0, .52, .24)], [cono([[0, .62, .24], [0, .84, .37], [0, .98, .37], [0, 1.05, .43]], .075, .048, 7, 6), 0xc0707a], [H.bulto(.068, .9, 1, 1.15, 1), 0x8aa4c4, o => o.position.set(0, 1.08, .45)], [CO(.026, .09, 5), 0xecc868, o => { o.position.set(0, 1.07, .555); o.rotation.x = PI / 2; }], [cono([[0, 1.1, .52], [.02, 1.04, .56], [.03, .95, .54]], .02, .014, 5, 4), 0xd62020], [EF(.035, 6, 5), 0xd62020, o => { o.position.set(0, .97, .46); o.scale.y = 1.8; }], [EF(.014, 5, 4), 0x1a1208, o => o.position.set(-.056, 1.1, .48)], [EF(.014, 5, 4), 0x1a1208, o => o.position.set(.056, 1.1, .48)]];
      [-1, 1].forEach(sx => { l.push([H.bulto(.24, .34, .7, 1.1, 1), 0x7a5638, o => { o.position.set(sx * .27, .56, -.02); o.rotation.x = -.25; }], [CI(.02, .026, .32, 5), 0xc89a70, o => o.position.set(sx * .11, .16, .02)], [forma([[0, 0], [-.07, .12], [-.016, .07], [0, .14], [.016, .07], [.07, .12]], .01), 0xc89a70, o => { o.position.set(sx * .11, .01, 0); o.rotation.x = PI / 2; }]); for (let k = 0; k < 3; k++) l.push([B(.012, .05, .3), 0xe8d8b8, o => { o.position.set(sx * .355, .5 + k * .08, -.04); o.rotation.x = -.25; }]); });
      for (let k = -5; k <= 5; k++) { const a = k * .27, f = (len, an, c, d, zo) => { const g = hojaT(len, an, 0, 0, 2); g.rotateX(PI / 2); l.push([g, c, o => { o.position.set(Math.sin(a) * d, .6 + Math.cos(a) * d, -.3 - zo - d * .3); o.rotation.set(-.3, 0, PI / 2 - a); }]); }; f(.62, .085, k % 2 ? 0x6a3e22 : 0x553018, 0, 0); f(.24, .08, 0xc8742a, .34, -.004); f(.12, .07, 0xf2e2c2, .5, -.008); } return une(l); })();
    const gCuervo = une([[H.bulto(.1, .82, .8, 1.9, 1), 0x1c1c28], [H.bulto(.062, .95, .95, 1.15, 1), 0x1c1c28, o => o.position.set(0, .07, .17)], [CO(.022, .1, 5), 0x34343c, o => { o.position.set(0, .055, .27); o.rotation.x = PI / 2 + .1; }], [hojaT(.24, .06, 0, .02, 2), 0x14141c, o => { o.position.set(0, .0, -.14); o.rotation.y = PI / 2; }], [EF(.011, 5, 4), 0xd8d8c8, o => o.position.set(-.045, .09, .2)], [EF(.011, 5, 4), 0xd8d8c8, o => o.position.set(.045, .09, .2)], [CI(.008, .008, .1, 4), 0x34343c, o => o.position.set(-.03, -.11, 0)], [CI(.008, .008, .1, 4), 0x34343c, o => o.position.set(.03, -.11, 0)]]);
    const gAla = (() => { const g = forma([[0, -.08], [.2, -.11], [.42, -.05], [.52, .03], [.4, .05], [.3, .09], [.18, .1], [0, .09]], .008); g.rotateX(PI / 2); return une([[g, 0x181822]]); })();
    const GA = [], PV = [], CU = [], BLANCAS = [0xffffff, 0xc4703a, 0xf0e0c0, 0x9a5a34, 0xd8d8d8];
    [[34, -4, 1.4], [37, -6, 1], [40.5, -4.6, 1.2], [45, -5.6, 1.5], [48, -8, 1.3], [52, -7, 1.2], [42.5, 3.3, .5], [9.5, 3.6, .8], [20, -3.9, .6], [17.5, 3.6, .5]].forEach((q, k) => { const p = Q(q[0], q[1]); GA.push({ x: p.x, y: z.alto(p.x, p.z), z: p.z, r: q[2], f: k * 2.1, w: (k % 2 ? -1 : 1) * (.22 + (k % 3) * .06), e: 1.2 + (k % 3) * .1, c: BLANCAS[k % 5] }); });
    [[13, -5.2, 1.6], [29, -8.6, 2], [33, -5.2, 1.3], [12, 6.5, 1.5], [41.5, 8, 1.6], [61, -5, 1.2]].forEach((q, k) => { const p = Q(q[0], q[1]); PV.push({ x: p.x, y: z.alto(p.x, p.z), z: p.z, r: q[2], f: k * 1.7, w: (k % 2 ? 1 : -1) * (.14 + (k % 3) * .03), e: 1.25 + (k % 2) * .15 }); });
    /* cuervos: uno en el brazo del espantapájaros, dos en la cerca y los demás sobre las cañas del maizal; alzan el vuelo cuando llegas */
    const cuervo = (s, lat, y, av) => { const p = Q(s, lat), a = Q(s + 9, lat + Math.sign(lat) * 9), d = Math.hypot(a.x - p.x, a.z - p.z); CU.push({ s, x: p.x, y: y === null ? z.alto(p.x, p.z) + 2.95 : y, z: p.z, dx: (a.x - p.x) / d, dz: (a.z - p.z) / d, ry: rd() * TAU, av, tv: -1, lado: Math.sign(lat), e: 1.5 }); };
    { const w = lw(ESP.O, -.75, 2.02, 0), k = CU.length; cuervo(25.5, -5.4, w.y, 9); CU[k].x = w.x; CU[k].z = w.z; } cuervo(31.5, -3, z.alto(Q(31.5, -3).x, Q(31.5, -3).z) + 1.47, 7); cuervo(54, 3, z.alto(Q(54, 3).x, Q(54, 3).z) + 1.47, 7);
    [[69, -2.5, 8], [70.5, 2.6, 7], [72, -3.3, 8.5], [74.5, 3.2, 8], [76, -2.4, 7], [78.5, 2.5, 8], [80, -3.2, 9], [83, 3.4, 8], [85, -2.5, 7], [88, 2.6, 8], [91, -3, 8]].forEach(q => cuervo(q[0], q[1], null, q[2]));
    const IG = inst(z, gGall, mViva, GA.map(a => [a.x, a.y, a.z, 0, a.e, 0, 0, a.c])), IP = inst(z, gPavo, mViva, PV.map(a => [a.x, a.y, a.z, 0, a.e])), IC = inst(z, gCuervo, mViva, CU.map(a => [a.x, a.y, a.z, 0, a.e])), IW = inst(z, gAla, mViva, CU.concat(CU).map(a => [a.x, a.y, a.z, 0, a.e]));

    /* ---------- gente de la granja ---------- */
    const GRJ = (() => { const w = lw(GR, 3.6, .1, 9.4); return actor(z, 'herrero', w.x, z.alto(w.x, w.z), w.z, GR.ry, 1.15, 'saluda', { alcance: 34 }); })();
    { const p = Q(52.6, 5.6); actor(z, 'sirvienta', p.x, z.alto(p.x, p.z), p.z, rum(52) - PI / 2 - .3, 1.12, 'PickUp', { alcance: 26 }); }

    /* ---------- lo fijo, a una malla por material; calabazas y manzanas por instancias ---------- */
    inst(z, gCalab, MT.liso, CAL); inst(z, une([[EF(.06, 7, 5), 0xffffff, o => o.scale.y = .9], [CI(.006, .006, .05, 3), 0x5a3a20, o => o.position.y = .065]]), MT.liso, FRU);
    planta(Wd); Object.keys(SACO).forEach(k => { const m = malla(z, funde(SACO[k]), MT[k]); m.frustumCulled = false; });

    /* ---------- el cielo de la tarde: sol bajo con su resplandor y nubes doradas y rosas (van con el viajero) ---------- */
    const CIE = new T.Group(); z.g.add(CIE); { const sol = new T.Mesh(new T.PlaneGeometry(520, 520), mat({ basico: true, map: txSol, transp: true, suma: true, niebla: false, vcol: false })); sol.position.copy(DSOL).multiplyScalar(760); sol.position.y -= 130; sol.lookAt(0, 0, 0); sol.renderOrder = -6; CIE.add(sol);
      const nb = []; for (let k = 0; k < 13; k++) { const az = Math.atan2(DSOL.x, DSOL.z) + (k - 6) * .5 + ra(-.15, .15), elv = ra(.1, .42), w = ra(240, 460), dc = Math.abs(k - 6) / 6; nb.push([new T.PlaneGeometry(w, w * ra(.28, .4)), H.col(H.col(0xffe8b0, 0xffb080, Math.min(1, dc * 1.6)), 0xc890a8, ss(.5, 1, dc)), o => { o.position.set(Math.sin(az) * Math.cos(elv) * 720, Math.sin(elv) * 720, Math.cos(az) * Math.cos(elv) * 720); o.lookAt(0, 0, 0); }]); }
      const m = new T.Mesh(une(nb), mat({ basico: true, map: txNube, transp: true, niebla: false })); m.renderOrder = -5; m.frustumCulled = false; CIE.add(m); }

    /* ---------- sonido y sucesos (los de siempre) ---------- */
    alPasar(sB - 12, () => { DEPIE.forEach((a, k) => setTimeout(() => a.toca(k % 2 ? 'Cheering' : 'Waving', { otra: true, una: true, luego: ['salta', 'Interact', 'invita', 'aplaude'][k] }), k * 120)); if (X.SN) { X.SN.fx('gentio', .6, .4); X.SN.fx('cristal-1', .6, .3); X.SN.fx('victoria', .5, .25); } X.mira(1.3, .1, 4); });
    alPasar(s0 + 6, () => { if (X.SN) X.SN.fx('ambiente-pajaros', 0, .25, .8); });

    /* ---------- vida ---------- */
    const ob = new T.Object3D(), ob2 = new T.Object3D(), mA = new T.Matrix4(); ob.rotation.order = 'YXZ'; let tH = 0, cabRy = 0;
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV, sr = s - sP; CIE.position.copy(Pv); ROTOR.rotation.z = t * .5;
      /* gallinas */ GA.forEach((a, i) => { const an = a.f + t * a.w, pk = Math.pow(Math.max(0, Math.sin(t * 1.1 + a.f * 3)), 6); ob.position.set(a.x + Math.cos(an) * a.r, a.y + Math.abs(Math.sin(t * 7 + a.f)) * .02 * (1 - pk), a.z + Math.sin(an) * a.r * .75); ob.rotation.set(pk * (.72 + .2 * Math.sin(t * 15)), Math.atan2(-Math.sin(an) * a.w, Math.cos(an) * .75 * a.w), 0); ob.scale.setScalar(a.e); ob.updateMatrix(); IG.setMatrixAt(i, ob.matrix); }); IG.instanceMatrix.needsUpdate = true;
      /* pavos */ PV.forEach((a, i) => { const an = a.f + t * a.w; ob.position.set(a.x + Math.cos(an) * a.r, a.y + Math.abs(Math.sin(t * 4.4 + a.f)) * .03, a.z + Math.sin(an) * a.r * .8); ob.rotation.set(Math.sin(t * 2.2 + a.f) * .05, Math.atan2(-Math.sin(an) * a.w, Math.cos(an) * .8 * a.w), Math.sin(t * 4.4 + a.f) * .07); ob.scale.setScalar(a.e); ob.updateMatrix(); IP.setMatrixAt(i, ob.matrix); }); IP.instanceMatrix.needsUpdate = true;
      /* cuervos */ CU.forEach((c, i) => { if (sr < c.s - 14) c.tv = -1; else if (c.tv < 0 && sr > c.s - c.av) { c.tv = 0; if (corre && X.SN && i % 3 === 0) X.SN.fx(i % 2 ? 'cuervo-1' : 'cuervo-2', c.lado * .6, .3); } if (c.tv >= 0) c.tv += dv;
        const f = c.tv, vol = f > 0; let x = c.x, y = c.y, zz = c.z, ry = c.ry + Math.sin(t * .7 + i) * .3, cb = Math.max(0, Math.sin(t * 1.3 + i * 2)) * .3, al = 0; if (vol) { const d = f * (2.6 + f * .7); x += c.dx * d; zz += c.dz * d; y += 2.2 * Math.sqrt(f) + f * .8; ry = Math.atan2(c.dx, c.dz); cb = -.4 * Math.exp(-f); al = Math.sin(f * 15 + i); }
        ob.position.set(x, y, zz); ob.rotation.set(cb, ry, 0); ob.scale.setScalar(f > 10 ? 0 : c.e); ob.updateMatrix(); IC.setMatrixAt(i, ob.matrix);
        [-1, 1].forEach((sx, j) => { ob2.position.set(sx * .05, .05, .03); if (vol) { ob2.rotation.set(0, 0, sx * (.2 + al * .8)); ob2.scale.set(sx * 1.15, 1, 1.25); } else { ob2.rotation.set(0, sx * 1.42, sx * -.25); ob2.scale.set(sx * .75, 1, .8); } ob2.updateMatrix(); mA.multiplyMatrices(ob.matrix, ob2.matrix); IW.setMatrixAt(j * CU.length + i, mA); }); }); IC.instanceMatrix.needsUpdate = true; IW.instanceMatrix.needsUpdate = true;
      /* espantapájaros */ { const G = ESP.G, d = Math.hypot(Pv.x - G.position.x, Pv.z - G.position.z), cerca = 1 - ss(16, 26, d); let a = Math.atan2(Pv.x - G.position.x, Pv.z - G.position.z) - G.rotation.y; a = cl(Math.atan2(Math.sin(a), Math.cos(a)), -1.25, 1.25); cabRy += (a - cabRy) * Math.min(1, dv * 4 + (dv ? 0 : 1)); ESP.cab.rotation.set(Math.sin(t * 1.7) * .05, cabRy, Math.sin(t * 2.3) * .06 * cerca); ESP.bz.rotation.set(0, -.25, mz(.15 + Math.sin(t * 1.1) * .06, .95 + Math.sin(t * 6.5) * .38, cerca)); }
      if (GRJ.vis) GRJ.mira(Pv.x, Pv.z, dv, 2);
      /* hojas de arce que caen */ if (corre) { tH -= dv; if (tH <= 0) { tH = .07; chispa(3, Pv.x + X.fw.x * 8, Pv.y + 6.5, Pv.z + X.fw.z * 8, () => [(X.rnd() - .5) * 1.4, -1.1 - X.rnd() * .8, (X.rnd() - .5) * 1.4, (X.rnd() - .5) * 26, X.rnd() * 3, (X.rnd() - .5) * 26], () => [1, .3 + X.rnd() * .5, .08], .13, 6, 0, .9, 1); } } });
  };
  /* ================================================================ NOCHEVIEJA: la plaza del reloj bajo los fuegos.
     Una plaza señorial de fachadas pintadas con balcones y mansardas, la torre del reloj monumental (campana, doce uvas que se encienden, manecillas que llegan a las doce),
     un dragón de linternas de papel que serpentea sobre la gente, cuerdas de bombillas, serpentinas y confeti, mástiles de lanzamiento y cohetes de verdad (partículas).
     El cohete-ascensor sube entre los fuegos y la caída final conserva la fachada de la mansión. */
  ES.fuegos = X => { const { T, R, Z, U, rnd, V3, mat, malla, inst, lienzo, halo, luz, chispa, pone, actor, alPasar, TAU, cl, ss, mz } = X, { B, CI, ES: EF, CO, TO, LA, tubo, forma, une, uvCaja } = U, z = Z.fuegos, P = piezas(X), PI = Math.PI;
    Object.assign(z.amb, { cielo: [0x03041a, 0x1f2a66], nb: [0x121a44, 40, 230], he: [0x8a98e0, 0x2a2442, .6], so: [0xb4c4ff, .5, .3, 1, .5], es: 1, lu: .45, far: [0xffb060, 1.0] });
    H.valle(z, 'pFuegos+3.5', 'verja-3.5', { tex: 'adoquin', rep: 4, H: 9, amp: .3, ancho: 30, cuesta: 26, color: (x, zz, d) => H.col(0xa9a2c4, 0x4a6a5a, ss(14, 22, d)) });
    const s0 = R.sK('pFuegos') + 8, sP = R.sK('plaza'), sC = R.sK('cumbre'), s1 = R.sK('verja') - 8, COL = [[1, .25, .2], [1, 1, 1], [.3, .5, 1]], BAN = [0xd02a2a, 0xffffff, 0x2a4ad0];
    let sm = 90173; const rd = () => (sm = sm * 16807 % 2147483647) / 2147483647, ra = (a, b) => a + rd() * (b - a), el = l => l[Math.floor(rd() * l.length)];
    const en = (f, l, h) => { const p = R.en(sP + f, l, 0).clone(); p.y = z.alto(p.x, p.z) + (h || 0); return p; }, cara = (f, l) => R.rumbo(sP + f) + (l > 0 ? -PI / 2 : PI / 2);
    const oo = new T.Object3D(), M4 = new T.Matrix4(), tiraX = o => { if (X.tira) X.tira.push(o); return o; };
    /* coloca una pieza en el sistema local de un objeto (matriz Mb) antes de fundirla con U.une */
    const W = (Mb, fn) => o => { if (fn) fn(o); o.updateMatrix(); o.matrix.premultiply(Mb); o.matrix.decompose(o.position, o.quaternion, o.scale); };
    const MB = (p, ry) => new T.Matrix4().makeRotationY(ry).setPosition(p.x, p.y, p.z);
    const facet = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
    const uvTo = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, v); return g; };
    /* ---------- fachadas pintadas: 4 tipos de 256×512 px (5 plantas de 100 px) + parche liso; mapa de emisión con los cristales encendidos ---------- */
    const pinta = (x, w, h, em) => { let q1 = 4421, q2 = 118; const r = () => (q1 = q1 * 16807 % 2147483647) / 2147483647, rl = () => (q2 = q2 * 16807 % 2147483647) / 2147483647;
      const PAL = [['#ecddb9', '#c8b488', '#f6ecd2'], ['#e6b9aa', '#b98a7e', '#f4d8cc'], ['#b9cbe3', '#8a9cbc', '#dde8f6'], ['#ebd28c', '#b89c58', '#f6e8b4']], PERS = ['#2d6a4a', '#274a7a', '#6a3a24', '#7a2630'];
      x.fillStyle = em ? '#000' : '#d6cdbb'; x.fillRect(0, 0, w, h);
      if (em) { x.fillStyle = '#ffcf80'; x.fillRect(1024, 0, 40, 40); } else { for (let k = 0; k < 900; k++) { x.fillStyle = 'rgba(' + (r() < .5 ? '90,70,50' : '255,250,235') + ',' + (.03 + r() * .06) + ')'; x.fillRect(1024 + r() * 256, r() * 512, 2 + r() * 10, 1 + r() * 3); } }
      const vidrio = (cx, y, ww, wh, lit, silu) => { if (lit) { const g = x.createLinearGradient(0, y, 0, y + wh); g.addColorStop(0, em ? '#ffd98a' : '#ffe9a8'); g.addColorStop(1, em ? '#ff9a3a' : '#ff9d3c'); x.fillStyle = g; x.fillRect(cx - ww / 2, y, ww, wh); if (silu > 0) { x.fillStyle = em ? '#7a3a10' : '#3a2418'; x.beginPath(); x.arc(cx + (silu - 1.5) * 8, y + wh - 24, 5.5, 0, TAU); x.fill(); x.beginPath(); x.ellipse(cx + (silu - 1.5) * 8, y + wh - 5, 11, 14, 0, 0, TAU); x.fill(); } if (!em) { x.fillStyle = 'rgba(170,60,50,.5)'; x.fillRect(cx - ww / 2, y, ww * .24, wh); x.fillRect(cx + ww / 2 - ww * .24, y, ww * .24, wh); } }
        else if (!em) { const g = x.createLinearGradient(0, y, 0, y + wh); g.addColorStop(0, '#2b3a63'); g.addColorStop(1, '#141c34'); x.fillStyle = g; x.fillRect(cx - ww / 2, y, ww, wh); x.fillStyle = 'rgba(200,220,255,.14)'; x.beginPath(); x.moveTo(cx - ww / 2, y + wh * .6); x.lineTo(cx - ww / 2 + ww * .6, y); x.lineTo(cx - ww / 2 + ww * .9, y); x.lineTo(cx - ww / 2, y + wh * .9); x.fill(); } };
      for (let t = 0; t < 4; t++) { x.save(); x.translate(t * 256, 0); x.beginPath(); x.rect(0, 0, 256, 512); x.clip(); const P0 = PAL[t];
        if (!em) { x.fillStyle = P0[0]; x.fillRect(0, 0, 256, 512); for (let k = 0; k < 520; k++) { x.fillStyle = 'rgba(' + (r() < .5 ? '90,70,50' : '255,250,235') + ',' + (.03 + r() * .06) + ')'; x.fillRect(r() * 256, r() * 512, 2 + r() * 12, 1 + r() * 3); } }
        for (let i = 0; i < 5; i++) { const y0 = 512 - (i + 1) * 100;
          if (!em) { if (i === 0) { for (let yy = y0 + 14; yy < y0 + 100; yy += 12) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, yy, 256, 2); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, yy + 2, 256, 1); for (let xx = (yy / 12 % 2) * 14; xx < 256; xx += 28) { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(xx, yy, 2, 12); } } }
            else for (let yy = y0 + 10; yy < y0 + 100; yy += 20) { x.fillStyle = P0[2]; x.fillRect(0, yy, i % 2 ? 22 : 16, 16); x.fillRect(256 - (i % 2 ? 22 : 16), yy + 10 - (i % 2) * 10, i % 2 ? 22 : 16, 16); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, yy + 15, 22, 2); }
            x.fillStyle = P0[2]; x.fillRect(0, y0, 256, 7); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, y0 + 7, 256, 4); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(0, y0 + 11, 256, 5); }
          if (i === 0) { /* planta baja: puerta con arco y dos escaparates con toldo */
            const lit = rl() < .9; if (!em) { x.fillStyle = P0[2]; x.beginPath(); x.rect(128 - 31, y0 + 28, 62, 72); x.arc(128, y0 + 28, 31, PI, 0); x.fill(); x.fillStyle = '#3a2416'; x.beginPath(); x.rect(128 - 25, y0 + 30, 50, 70); x.arc(128, y0 + 30, 25, PI, 0); x.fill(); }
            if (lit) { const g = x.createLinearGradient(0, y0 + 10, 0, y0 + 60); g.addColorStop(0, '#ffe3a0'); g.addColorStop(1, '#ff9a3a'); x.fillStyle = g; x.beginPath(); x.rect(128 - 19, y0 + 32, 38, 28); x.arc(128, y0 + 32, 19, PI, 0); x.fill(); }
            if (!em) { x.fillStyle = '#2a1a10'; x.fillRect(125, y0 + 14, 6, 46); x.fillRect(128 - 19, y0 + 58, 38, 3); x.fillStyle = '#e8c04a'; x.beginPath(); x.arc(128 + 15, y0 + 80, 3, 0, TAU); x.fill(); }
            [46, 210].forEach((cx, n) => { const l2 = rl() < .9; if (!em) { x.fillStyle = P0[2]; x.fillRect(cx - 34, y0 + 34, 68, 66); } vidrio(cx, y0 + 40, 56, 54, l2, 0);
              if (!em) { for (let k = 0; k < 6; k++) { x.fillStyle = ['#d33', '#3a9', '#fc3', '#39f', '#c3c'][k % 5]; x.fillRect(cx - 24 + k * 8, y0 + 62 + (k % 2) * 6, 5, 14 + (k % 3) * 4); } x.fillStyle = '#3a2416'; x.fillRect(cx - 28, y0 + 74, 56, 3); x.fillRect(cx - 28, y0 + 92, 56, 3);
                for (let k = 0; k < 8; k++) { x.fillStyle = (k + n) % 2 ? '#f6f0e0' : PERS[(t + n * 2) % 4]; x.beginPath(); x.moveTo(cx - 36 + k * 9, y0 + 14); x.lineTo(cx - 27 + k * 9, y0 + 14); x.lineTo(cx - 29 + k * 9, y0 + 36); x.lineTo(cx - 38 + k * 9, y0 + 36); x.fill(); } x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(cx - 38, y0 + 36, 76, 4); } }); }
          else [64, 192].forEach((cx, n) => { const wy = y0 + 24, ww = 44, wh = 62, lit = rl() < .72, sil = rl() < .4 ? 1 + Math.floor(rl() * 2) : 0, fl = r() < .6;
            if (!em) { x.fillStyle = P0[2]; if (i === 2) { x.beginPath(); x.rect(cx - 27, wy - 6, 54, wh + 12); x.arc(cx, wy - 6, 27, PI, 0); x.fill(); } else x.fillRect(cx - 27, wy - 6, 54, wh + 12); if (i === 1) { x.beginPath(); x.moveTo(cx - 32, wy - 5); x.lineTo(cx, wy - 22); x.lineTo(cx + 32, wy - 5); x.fill(); x.strokeStyle = P0[1]; x.lineWidth = 2; x.stroke(); }
              x.fillStyle = '#17202e'; if (i === 2) { x.beginPath(); x.rect(cx - 22, wy - 1, 44, wh + 2); x.arc(cx, wy - 1, 22, PI, 0); x.fill(); } else x.fillRect(cx - 23, wy - 1, 46, wh + 2); }
            vidrio(cx, wy, ww, wh, lit, sil);
            if (!em) { x.fillStyle = P0[2]; x.fillRect(cx - 2, wy, 4, wh); x.fillRect(cx - ww / 2, wy + wh * .55, ww, 4); const pc = PERS[(t + i + n) % 4]; [[-ww / 2 - 15, 12], [ww / 2 + 3, 12]].forEach(s => { x.fillStyle = pc; x.fillRect(cx + s[0], wy - 2, s[1], wh + 4); x.fillStyle = 'rgba(0,0,0,.28)'; for (let k = 0; k < 8; k++) x.fillRect(cx + s[0] + 1, wy + k * 8, 10, 2); });
              x.fillStyle = P0[2]; x.fillRect(cx - 30, wy + wh + 6, 60, 6); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(cx - 30, wy + wh + 12, 60, 4);
              if (fl) { x.fillStyle = '#5a3418'; x.fillRect(cx - 28, wy + wh + 1, 56, 7); for (let k = 0; k < 14; k++) { x.fillStyle = k % 3 ? '#2f8a3c' : '#4aa84a'; x.beginPath(); x.arc(cx - 26 + k * 4, wy + wh - 1 - (k % 2) * 2, 4, 0, TAU); x.fill(); } for (let k = 0; k < 8; k++) { x.fillStyle = ['#e2262e', '#ff7aa0', '#ffd23a'][k % 3]; x.beginPath(); x.arc(cx - 24 + k * 7, wy + wh - 5 - (k % 2) * 3, 2.6, 0, TAU); x.fill(); } }
              if (i === 2) { x.strokeStyle = '#1a1a22'; x.lineWidth = 2.5; x.strokeRect(cx - 32, wy + wh - 14, 64, 20); x.lineWidth = 1.5; for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(cx - 28 + k * 7, wy + wh - 14); x.lineTo(cx - 28 + k * 7, wy + wh + 6); x.stroke(); } } } }); }
        x.restore(); } };
    const ATL = lienzo(1280, 512, (x, w, h) => pinta(x, w, h, 0)), ATE = lienzo(1280, 512, (x, w, h) => pinta(x, w, h, 1)), mAtl = mat({ map: ATL, emisMap: ATE, emis: 0xffffff, emisInt: 1, rough: .85, vcol: true });
    const plano = g => uvTo(g, 1100 / 1280, .45), brilla = g => uvTo(g, 1040 / 1280, 1 - 20 / 512);
    const RF = [], FA = [];   /* piezas del tejado (pizarra) y de las fachadas (atlas) */
    const edificio = (f, l, fl, tile, wd, dp, tipo, tinte) => { const p = en(f, l, -.2), ry = cara(f, l), Mb = MB(p, ry), Hb = fl * 2.9, w2 = wd / 2, ink = [0xfff4e0, 0xffe6e0, 0xe8eeff, 0xfff0c8][tile], A = a => W(Mb, a);
      const fr = new T.PlaneGeometry(wd, Hb), fu = fr.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setXY(i, (tile * 256 + fu.getX(i) * 256) / 1280, fu.getY(i) * fl * 100 / 512);
      FA.push([fr, 0xffffff, A(o => o.position.set(0, Hb / 2, .02))]);
      const bx = B(wd, Hb, dp); plano(bx); FA.push([bx, tinte, A(o => o.position.set(0, Hb / 2, -dp / 2 - .02))]);
      /* zócalo y cornisa con dentículos */
      const c1 = B(wd + .5, .34, .5); plano(c1); FA.push([c1, 0xf2ead8, A(o => o.position.set(0, Hb + .1, .05))]); const c2 = B(wd + .9, .22, .8); plano(c2); FA.push([c2, 0xe8dfc8, A(o => o.position.set(0, Hb + .34, .1))]);
      for (let k = 0; k < 14; k++) { const d = B(.2, .2, .14); plano(d); FA.push([d, 0xe8dfc8, A(o => o.position.set(-w2 + .25 + k * (wd - .5) / 13, Hb - .12, .3))]); }
      const hb = Hb + .45;
      if (tipo === 0) { /* mansarda con buhardillas */ const a = dp / 2 + .4, g = forma([[-a, 0], [a, 0], [a - .8, 2.1], [a * .42, 3.2], [-a * .42, 3.2], [-a + .8, 2.1]], wd + .8, 0); g.translate(0, 0, -(wd + .8) / 2); RF.push([g, el([0x56607a, 0x4a566e, 0x605a74]), A(o => { o.rotation.y = PI / 2; o.position.set(0, hb, -dp / 2); }), { uv: 2.4 }]);
        [-1, 1].forEach(s => { const bd = B(1.3, 1.4, 1.2); plano(bd); FA.push([bd, tinte, A(o => o.position.set(s * wd * .27, hb + 1.1, -.95))]); const gl = new T.PlaneGeometry(.8, .95); brilla(gl); FA.push([gl, 0xffffff, A(o => o.position.set(s * wd * .27, hb + 1.1, -.34))]); const gb = forma([[-.8, 0], [.8, 0], [0, .9]], 1.3, 0); RF.push([gb, 0x56607a, A(o => { o.position.set(s * wd * .27, hb + 1.8, -1.6); }), { uv: 2 }]); }); }
      else { /* hastial con tejado a dos aguas */ const gb = forma([[-w2, 0], [w2, 0], [0, w2 * .78]], .3, 0); plano(gb); FA.push([gb, tinte, A(o => o.position.set(0, hb, .1))]); const an = Math.atan2(w2 * .78, w2), L = Math.hypot(w2, w2 * .78) + .5;
        [-1, 1].forEach(s => { RF.push([B(L, .2, dp + .9), 0x58405a, A(o => { o.position.set(s * w2 * .5, hb + w2 * .39 + .12, -dp / 2 + .3); o.rotation.z = -s * an; }), { uv: 2.4 }]); }); const gl = new T.PlaneGeometry(.9, 1.2); brilla(gl); FA.push([gl, 0xffffff, A(o => o.position.set(0, hb + 1.6, .27))]); const ci = B(.7, .12, .5); plano(ci); FA.push([ci, 0xf2ead8, A(o => o.position.set(0, hb + 1, .3))]); }
      const ch = B(.9, 2.3, .9); plano(ch); FA.push([ch, 0x7a4a3a, A(o => o.position.set(w2 * .6, Hb + 3.2, -dp * .6))]); const ch2 = B(1.1, .2, 1.1); plano(ch2); FA.push([ch2, 0x5a3a2e, A(o => o.position.set(w2 * .6, Hb + 4.4, -dp * .6))]);
      /* balcón de hierro en la segunda planta */ if (fl > 2) { const sl = B(wd * .72, .14, .95); plano(sl); FA.push([sl, 0x24242c, A(o => o.position.set(0, 2.9 * 2 + .08, .45))]); const rl = B(wd * .72, .06, .06); plano(rl); FA.push([rl, 0x24242c, A(o => o.position.set(0, 2.9 * 2 + 1.0, .9))]); for (let k = 0; k <= 12; k++) { const b2 = CI(.018, .018, .92, 4); plano(b2); FA.push([b2, 0x24242c, A(o => o.position.set(-wd * .36 + k * wd * .72 / 12, 2.9 * 2 + .55, .9))]); } } };
    /* las fachadas de la plaza: [f, lateral, plantas, tipo de fachada, ancho, fondo, tejado, tinte] */
    [[-36, -1, 4, 0, 7.6, 7, 0], [-27, -1, 5, 1, 7.2, 7, 1], [-18, -1, 4, 2, 7.8, 7, 0], [-9, -1, 5, 3, 7.4, 7, 0], [0, -1, 4, 0, 7.6, 7, 1], [10, -1, 3, 2, 7.2, 7, 0], [-36, 1, 5, 2, 7.4, 7, 0], [-27, 1, 4, 3, 7.6, 7, 1], [-18, 1, 5, 0, 7.2, 7, 0], [-9, 1, 4, 1, 7.8, 7, 1], [0, 1, 5, 3, 7.4, 7, 0], [9, 1, 4, 2, 7.6, 7, 0], [18, 1, 5, 1, 7.2, 7, 1], [27, 1, 4, 0, 7.4, 7, 0]].forEach((c, k) => { const fz = sP + c[0]; if (fz > s1 - 14) return; edificio(c[0], c[1] * 19.5, c[2], c[3], c[4], c[5], c[6], [0xffffff, 0xf0e6d8, 0xe8e0f0][k % 3]); });
    malla(z, une(FA), mAtl); malla(z, une(RF), mat({ tex: 'pizarra', rough: .6 }));
    const pE = R.en(sP + 3.5, 0, 0).clone(), PUB = [];
    /* ================= LA TORRE DEL RELOJ: sillería, cuatro cuerpos, belvedere con campana, doce uvas y aguja de cobre ================= */
    const txSill = lienzo(512, 512, (x, w, h) => { x.fillStyle = '#4a4438'; x.fillRect(0, 0, w, h); for (let y = 0, i = 0; y < h; y += 64, i++) { for (let xx = -(i % 2) * 56; xx < w;) { const a = ra(100, 170), c = el(['#d9cdb2', '#cfc3a8', '#e2d7be', '#c8bc9f', '#d4c9ae']); const g = x.createLinearGradient(0, y, 0, y + 62); g.addColorStop(0, c); g.addColorStop(1, 'rgba(120,108,84,1)'); x.fillStyle = g; x.fillRect(xx + 2, y + 2, a - 4, 60); x.fillStyle = 'rgba(255,255,240,.28)'; x.fillRect(xx + 2, y + 2, a - 4, 3); for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(' + (rd() < .5 ? '70,60,44' : '255,250,230') + ',' + ra(.04, .14).toFixed(2) + ')'; x.fillRect(xx + rd() * a, y + rd() * 62, ra(2, 9), ra(1, 3)); } xx += a; } }
      const hl = x.createLinearGradient(0, 0, 0, h); hl.addColorStop(0, 'rgba(30,26,20,0)'); hl.addColorStop(1, 'rgba(30,26,20,.25)'); x.fillStyle = hl; x.fillRect(0, 0, w, h); }, { rep: 1 });
    const txCobre = lienzo(256, 256, (x, w, h) => { x.fillStyle = '#1f5a58'; x.fillRect(0, 0, w, h); for (let j = 0; j < 12; j++) for (let i = -1; i < 9; i++) { const cx = i * 32 + (j % 2) * 16, cy = j * 22; const g = x.createRadialGradient(cx, cy + 6, 2, cx, cy + 10, 22); g.addColorStop(0, el(['#58b8a8', '#4aa898', '#62c4b0'])); g.addColorStop(1, '#1d6460'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 17, 0, PI); x.lineTo(cx - 17, cy - 20); x.lineTo(cx + 17, cy - 20); x.fill(); x.strokeStyle = 'rgba(10,40,40,.6)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 17, 0, PI); x.stroke(); } }, { rep: 1 });
    const txDial = lienzo(512, 512, (x, w) => { x.translate(256, 256); let g = x.createRadialGradient(0, 0, 150, 0, 0, 256); g.addColorStop(0, '#e2bd5a'); g.addColorStop(1, '#8a6a22'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 256, 0, TAU); x.fill(); x.fillStyle = '#12204c'; x.beginPath(); x.arc(0, 0, 238, 0, TAU); x.fill();
      for (let k = 0; k < 60; k++) { x.save(); x.rotate(k / 60 * TAU); x.fillStyle = '#f2d16a'; if (k % 5) x.fillRect(-2, -228, 4, 11); else { x.fillRect(-4, -230, 8, 22); } x.restore(); }
      g = x.createRadialGradient(0, 0, 10, 0, 0, 210); g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#f2dca2'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 205, 0, TAU); x.fill(); x.strokeStyle = '#b8902c'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 205, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, 118, 0, TAU); x.stroke();
      for (let k = 0; k < 12; k++) { x.save(); x.rotate(k / 12 * TAU + PI / 12); x.fillStyle = '#d9b050'; x.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = j % 2 ? 7 : 16; x.lineTo(Math.cos(a) * r, -162 + Math.sin(a) * r); } x.fill(); x.restore(); }
      const RO = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; x.fillStyle = '#1a1840'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 46px Georgia, serif'; RO.forEach((n, k) => { x.save(); x.rotate(k / 12 * TAU); x.translate(0, -166); if (k > 3 && k < 9) x.rotate(PI); x.scale(.86, 1); x.fillText(n, 0, 0); x.restore(); });
      x.fillStyle = '#12204c'; x.save(); x.rotate(-.045); x.beginPath(); x.moveTo(0, 0); x.lineTo(-9, -22); x.lineTo(-4, -80); x.lineTo(-11, -96); x.lineTo(0, -122); x.lineTo(11, -96); x.lineTo(4, -80); x.lineTo(9, -22); x.fill(); x.restore(); x.beginPath(); x.arc(0, 0, 14, 0, TAU); x.fill(); });
    const mS = mat({ map: txSill, rough: .9, emis: 0x3a2e1e, emisInt: 1 }), mCu = mat({ map: txCobre, rough: .45, metal: .25 }), mOro = mat({ rough: .4, metal: .45, emis: 0x6a4a14, emisInt: 1 }), mLuz = mat({ basico: true });
    { const pT = en(31, -18, -.3), tg = en(-5, 0, 0), ryT = Math.atan2(tg.x - pT.x, tg.z - pT.z), Mb = MB(pT, ryT), A = a => W(Mb, a), Yv = V3(0, 1, 0), TS = [], TC = [], TG = [], TE = [];
      const Fc = (k, fn) => o => { fn(o); if (k) { o.position.applyAxisAngle(Yv, k * PI / 2); o.rotation.y += k * PI / 2; } };
      const arco = (w, h, n) => { const l = [[-w / 2, 0], [w / 2, 0]]; for (let k = 0; k <= (n || 8); k++) { const a = k / (n || 8) * PI; l.push([Math.cos(a) * w / 2, h + Math.sin(a) * w / 2]); } return l; };
      const ogiva = (r0, h, e) => { const l = [[0, h]]; for (let k = 20; k >= 0; k--) { const t = k / 20; l.push([r0 * Math.pow(1 - t, e || 1.4) * (1 + .2 * Math.pow(Math.sin(PI * Math.min(1, t * 1.15)), 1.3)) + .001, t * h]); } return l.reverse(); };
      const S = (g, c, fn, uv) => TS.push([g, c, A(fn), { uv: uv || 4 }]);
      S(B(11, 1.2, 11), 0xd8d0c0, o => o.position.y = .6); S(B(10.2, .5, 10.2), 0xe6dec8, o => o.position.y = 1.45); S(B(8.4, 15, 8.4), 0xfff2d8, o => o.position.y = 9.2);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { S(B(1.15, 15.2, 1.15), 0xfff8e8, o => o.position.set(q[0] * 4.3, 9.2, q[1] * 4.3)); S(B(1.5, .35, 1.5), 0xf4ecd8, o => o.position.set(q[0] * 4.3, 16.9, q[1] * 4.3)); S(B(1.5, .4, 1.5), 0xf4ecd8, o => o.position.set(q[0] * 4.3, 1.9, q[1] * 4.3)); });
      [6.2, 11.4].forEach(y => S(B(9.2, .42, 9.2), 0xf6eedc, o => o.position.y = y));
      [[9.8, .5], [10.4, .5], [10.9, .5]].forEach((q, k) => S(B(9 + k * .6, .5, 9 + k * .6), 0xece3cd, o => o.position.y = 16.9 + k * .5));
      S(B(8.6, 8.6, 8.6), 0xfff2d8, o => o.position.y = 22.2); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => S(B(1.1, 8.7, 1.1), 0xfff8e8, o => o.position.set(q[0] * 4.35, 22.2, q[1] * 4.35)));
      [[0, .5], [1, .5], [2, .4]].forEach((q, k) => S(B(9.4 + k * .5, q[1], 9.4 + k * .5), 0xece3cd, o => o.position.y = 26.75 + k * .5));
      /* belvedere abierto: columnas, arcos, balaustrada y campana */
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { S(B(.95, 5.2, .95), 0xfff6e2, o => o.position.set(q[0] * 2.9, 30.0, q[1] * 2.9)); S(B(1.3, .3, 1.3), 0xf4ecd8, o => o.position.set(q[0] * 2.9, 27.65 + .15 + 1.2, q[1] * 2.9)); });
      for (let k = 0; k < 4; k++) { TS.push([forma(arco(4.6, 1.2, 10), .55, 0), 0xfff2d8, A(Fc(k, o => { o.position.set(-0, 28.9, 3.1); })), { uv: 3 }]); TS.push([B(5.2, .4, .45), 0xece3cd, A(Fc(k, o => o.position.set(0, 27.9, 2.95))), { uv: 3 }]); TS.push([B(4.9, .55, .55), 0xece3cd, A(Fc(k, o => o.position.set(0, 32.35, 3))), { uv: 3 }]); for (let b = 0; b < 9; b++) TS.push([LA([[.05, 0], [.12, .05], [.16, .3], [.1, .55], [.14, .75], [.11, .95], [0, 1]], 8), 0xf6eedc, A(Fc(k, o => { o.position.set(-1.9 + b * .475, 27.85, 2.95); })), { uv: 3 }]); }
      [[0, .5], [1, .5]].forEach((q, k) => S(B(7.8 + k * .6, .5, 7.8 + k * .6), 0xece3cd, o => o.position.y = 33.0 + k * .5));
      /* ventanas y puerta (piedra de marco + cristal encendido) en tres caras */
      [0, 1, 3].forEach(k => [[-2.2, 6.3], [2.2, 6.3], [-2.2, 12.2], [2.2, 12.2]].forEach(q => { TS.push([forma(arco(1.3, 2.3, 8), .25, .04), 0xfff8e8, A(Fc(k, o => { o.position.set(q[0], q[1] - .12, 4.22); o.scale.set(1.28, 1.1, 1); })), { uv: 3 }]); TE.push([forma(arco(.9, 2.2, 8), .2, 0), 0xffb860, A(Fc(k, o => o.position.set(q[0], q[1], 4.42)))]); }));
      TS.push([forma(arco(2.4, 3.4, 10), .3, .05), 0xfff8e8, A(o => o.position.set(0, 1.7, 4.15)), { uv: 3 }]); TE.push([forma(arco(1.9, 3.3, 10), .2, 0), 0xffa24a, A(o => o.position.set(0, 1.7, 4.5))]);
      /* aguja de cobre ogival + pináculos + bolas y estrella */
      TC.push([facet(LA(ogiva(4.5, 11.5, 1.35), 4)), 0xffffff, A(o => { o.rotation.y = PI / 4; o.position.y = 33.85; }), { uv: 2.6 }]);
      [.25, .5].forEach(t => TG.push([facet(LA([[4.5 * Math.pow(1 - t, 1.35) * 1.2, 0], [4.5 * Math.pow(1 - t, 1.35) * 1.2 + .1, .14], [4.5 * Math.pow(1 - t, 1.35) * 1.2, .28]], 4)), 0xe8c04a, A(o => { o.rotation.y = PI / 4; o.position.y = 33.85 + t * 11.5; })]));
      TG.push([EF(.55, 14, 10), 0xe8c04a, A(o => o.position.y = 33.85 + 11.6)], [CI(.07, .07, 3.4, 6), 0xe8c04a, A(o => o.position.y = 33.85 + 13.2)]);
      const stj = [], R1 = 1.1, r1 = .45; for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * TAU / 10, rr = k % 2 ? r1 : R1; stj.push([Math.cos(a) * rr, Math.sin(a) * rr]); } TE.push([forma(stj, .12, .04), 0xffe36a, A(o => { o.position.set(0, 33.85 + 15.3, -.06); })], [forma(stj, .12, .04), 0xffe36a, A(o => { o.rotation.y = PI / 2; o.position.set(-.06, 33.85 + 15.3, 0); })]);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(q => { TC.push([facet(LA(ogiva(.75, 4.4, 1.2), 4)), 0xffffff, A(o => { o.rotation.y = PI / 4; o.position.set(q[0] * 4.5, 27.4, q[1] * 4.5); }), { uv: 2 }]); TG.push([EF(.2, 8, 6), 0xe8c04a, A(o => o.position.set(q[0] * 4.5, 31.95, q[1] * 4.5))]); TS.push([B(1.2, 1, 1.2), 0xfff4dc, A(o => o.position.set(q[0] * 4.5, 27.9, q[1] * 4.5)), { uv: 3 }]); });
      malla(z, une(TS), mS); malla(z, une(TC), mCu); malla(z, une(TG), mOro); malla(z, une(TE), mLuz);
      /* esferas del reloj: tres caras con esfera luminosa y su minutero (la hora ya está pintada: faltan minutos para las doce) */
      const disc = [], bez = []; [0, 1, 3].forEach(k => { const Fz = Fc(k, o => o.position.set(0, 22.2, 4.38)); disc.push([new T.CircleGeometry(3.15, 56), 0xffffff, A(Fz)]); bez.push([TO(3.2, .2, 8, 56), 0xe8c04a, A(Fc(k, o => o.position.set(0, 22.2, 4.4)))], [TO(3.6, .14, 6, 56), 0xf0dca0, A(Fc(k, o => o.position.set(0, 22.2, 4.32)))]); });
      malla(z, une(disc), mat({ map: txDial, emisMap: txDial, emis: 0xffffff, emisInt: .85, rough: .5, vcol: false })); malla(z, une(bez), mOro);
      const gMin = une([[forma([[-.07, -.5], [.07, -.5], [.05, 2.0], [0, 2.55], [-.05, 2.0]], .06, 0), 0x12204c, o => o.position.z = .0], [EF(.17, 10, 8), 0xe8c04a, o => o.position.z = .06]]), MIN = [];
      [0, 1, 3].forEach(k => { const hold = new T.Group(), g = new T.Group(), pm = new T.Mesh(gMin, mOro); hold.matrixAutoUpdate = false; hold.matrix.copy(Mb); g.rotation.y = k * PI / 2; pm.position.set(0, 22.2, 4.5); g.add(pm); hold.add(g); z.g.add(hold); MIN.push(pm); });
      /* campana: cuelga del travesaño y se mece; más fuerte al acercarse la medianoche */
      const bell = new T.Group(), bG = une([[LA([[0, 1.2], [.35, 1.15], [.5, .9], [.6, .5], [.75, .1], [.95, -.45], [1.05, -.6], [.95, -.62], [.88, -.5], [.6, 0], [.4, .5], [.28, .95], [0, 1.0]], 20), 0xe8b84a], [CI(.07, .07, .7, 6), 0xe8c04a, o => o.position.y = 1.45]]); bell.add(new T.Mesh(bG, mOro)); { const cl2 = new T.Mesh(EF(.2, 8, 6), mOro); cl2.position.set(0, -.55, 0); bell.add(cl2); } const bh = new T.Group(); bh.matrixAutoUpdate = false; bh.matrix.copy(Mb); const bp = new T.Group(); bp.position.set(0, 31.4, 0); bp.add(bell); bell.position.y = -1.2; bh.add(bp); z.g.add(bh);
      /* las doce uvas: se encienden de una en una según suben los segundos */
      const gU = une([[EF(.3, 12, 9), 0xffffff, o => o.scale.set(1, 1.08, 1)], [EF(.12, 6, 5), 0x3a6a2a, o => o.position.y = .32]]), UV = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, p = V3(Math.cos(a) * 4.7, 0, Math.sin(a) * 4.7).applyMatrix4(Mb); UV.push([p.x, p.y + 28.3 + (k % 2) * .1, p.z, 0, 1, 0, 0, 0x3a3a52]); }
      /* (la corona queda a media altura del balcón del reloj: 12 uvas) */
      const mUva = mat({ basico: true }), IU = inst(z, gU, mUva, UV); let nU = -1;
      halo(z, pT.x, pT.y + 22.2, pT.z, 16, [1, .85, .5], 0); luz(z, pT.x, pT.y + 22.2, pT.z, 0xffd9a0, 1.6, 26);
      z.ani.push((t, dv, s) => { const rest = cl((sC + 9 - s) / (sC + 9 - (sP - 30)), 0, 1) * 6, ang = (60 - rest) / 60 * TAU + (rest <= 0 ? Math.sin(t * 30) * .004 : 0);
        MIN.forEach(m => m.rotation.z = -ang); bp.rotation.z = Math.sin(t * 2.2) * (.08 + .5 * (1 - rest / 6) * (1 - rest / 6)); bp.rotation.x = Math.sin(t * 1.3) * .05;
        const n = cl(Math.floor((6 - rest) / 6 * 12.99), 0, 12); if (n !== nU) { nU = n; for (let k = 0; k < 12; k++) IU.setColorAt(k, new T.Color(k < n ? 0xcfff6a : 0x3a3a52).convertSRGBToLinear()); IU.instanceColor.needsUpdate = true; } });
    }
    /*P2-FIN*/
    /* ================= EL DRAGÓN DE LINTERNAS: 28 farolillos de papel que ondulan en un ocho sobre la gente, cabeza modelada con mandíbula, cuernos y bigotes ================= */
    { const NS = 26, LP = 360, PT = []; for (let i = 0; i < LP; i++) { const a = i / LP * TAU, p = en(-6 + 25 * Math.sin(a), -(10 + 2.6 * Math.sin(2 * a)), 0); p.y += 7.2 + 2.6 * Math.cos(a) + 1 * Math.sin(3 * a); PT.push(p); }
      const CUM = [0]; for (let i = 1; i <= LP; i++) CUM.push(CUM[i - 1] + PT[i % LP].distanceTo(PT[i - 1])); const LT = CUM[LP], MR = 400, RS = []; for (let k = 0; k < MR; k++) { const d = k / MR * LT; let i = 0; while (CUM[i + 1] < d) i++; const f = (d - CUM[i]) / (CUM[i + 1] - CUM[i]); RS.push(PT[i].clone().lerp(PT[(i + 1) % LP], f)); }
      const at = (d, o) => { d = ((d % LT) + LT) % LT; const u = d / LT * MR, i = Math.floor(u) % MR, f = u - Math.floor(u); return o.copy(RS[i]).lerp(RS[(i + 1) % MR], f); };
      const txF = lienzo(128, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c8201c'); g.addColorStop(.5, '#ff6a2c'); g.addColorStop(1, '#c8201c'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let k = 0; k < 12; k++) { x.fillStyle = 'rgba(70,0,0,.5)'; x.fillRect(k * w / 12 - 1, 0, 3, h); x.fillStyle = 'rgba(255,230,150,.18)'; x.fillRect(k * w / 12 + 3, 0, 8, h); } x.fillStyle = '#e8c04a'; x.fillRect(0, 0, w, 11); x.fillRect(0, h - 11, w, 11); x.fillRect(0, h * .5 - 3, w, 6); x.fillStyle = '#7a4a10'; x.fillRect(0, 11, w, 2); x.fillRect(0, h - 13, w, 2); }, { rep: 1 });
      const gL = LA([[0, -.6], [.2, -.58], [.4, -.46], [.52, -.26], [.57, 0], [.52, .26], [.4, .46], [.2, .58], [0, .6]], 18); gL.rotateX(PI / 2);
      const gS = une([[CO(.15, .6, 6), 0xe8c04a, o => { o.rotation.x = -.5; o.position.set(0, .1, -.1); }], [CO(.1, .4, 5), 0xff9a2a, o => { o.rotation.x = -.5; o.position.set(0, .06, -.34); }]]);
      const mL = mat({ map: txF, emisMap: txF, emis: 0xffffff, emisInt: .75, rough: .55, vcol: false }), mSp = mat({ rough: .45, metal: .3, emis: 0x5a3a08, emisInt: 1 });
      const LS = [], SP = []; for (let i = 0; i < NS; i++) { LS.push([0, 0, 0, 0, 1, 0, 0, el([0xffffff, 0xffd8d0, 0xffe8c0, 0xffb8a8])]); SP.push([0, 0, 0, 0, 1]); }
      const IL = inst(z, gL, mL, LS), IS = inst(z, gS, mSp, SP);
      /* cabeza */
      const deforma = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q[0], q[1], q[2]); } g.computeVertexNormals(); return g; };
      const sm1 = t => t * t * (3 - 2 * t), cabeza = deforma(new T.SphereGeometry(1, 28, 20), (x, y, zz) => { const t = zz > 0 ? zz : 0; return [x * (1 - .36 * sm1(t)) * .9, y * (1 - .5 * sm1(t)) * .82 + .3 * t * t, zz > 0 ? zz * 2.1 : zz * .95]; });
      const mandi = deforma(new T.SphereGeometry(1, 24, 16), (x, y, zz) => { const t = zz > 0 ? zz : 0; return [x * (1 - .42 * t) * .78, y * .3 * (1 - .3 * t), (zz > 0 ? zz * 1.6 : zz * .8) + .8]; });
      const dientes = (n, z0, z1, ww, y, inv) => { const l = []; for (let k = 0; k < n; k++) { const f = k / (n - 1), zz = mz(z0, z1, f), xx = ww * (1 - .3 * f); [-1, 1].forEach(s => l.push([CO(.05, .15, 5), 0xfff6e0, o => { o.position.set(s * xx, y, zz); if (inv) o.rotation.x = PI; }])); } return l; };
      const cuerno = s => [tubo([[s * .32, .62, -.1], [s * .42, 1.05, -.35], [s * .6, 1.5, -.85], [s * .62, 1.9, -1.5]], .115, 8, 14), 0xe8c04a], bigote = s => [tubo([[s * .35, -.12, 1.55], [s * .9, -.05, 1.9], [s * 1.7, -.5, 1.5], [s * 2.4, -1.35, .7], [s * 2.8, -2.3, -.2]], .035, 5, 22), 0xf2d27a];
      const H1 = [[cabeza, 0xe0302a, null], [tubo([[0, .72, -.3], [0, .8, .6], [0, .62, 1.6], [0, .45, 2.3]], .07, 6, 12), 0xe8c04a], [EF(.34, 12, 8), 0xe8c04a, o => { o.position.set(0, .3, 2.05); o.scale.set(1.3, .8, 1); }], [EF(.1, 8, 6), 0x2a0a0a, o => o.position.set(-.2, .28, 2.3)], [EF(.1, 8, 6), 0x2a0a0a, o => o.position.set(.2, .28, 2.3)], cuerno(-1), cuerno(1), bigote(-1), bigote(1)]
        .concat([-1, 1].map(s => [EF(.3, 10, 8), 0xc82418, o => { o.position.set(s * .5, .52, .48); o.scale.set(1.1, .5, 1.5); }])).concat([-1, 1].map(s => [CO(.1, .34, 5), 0xe8c04a, o => { o.position.set(s * .62, 2.0, -1.5 - .15); o.rotation.x = -1.02; }])).concat(dientes(7, .5, 3.1, .5, -.44, 1));
      for (let k = 0; k < 4; k++) H1.push([CO(.2 - k * .02, .9 - k * .08, 6), k % 2 ? 0xff9a2a : 0xe8c04a, o => { o.position.set(0, .7 - k * .1, -.5 - k * .5); o.rotation.x = -1.05; }]);
      const H2 = [[mandi, 0xd8281f, null], [EF(.16, 8, 6), 0xff7a9a, o => o.position.set(0, .12, 1.4)]].concat(dientes(6, .9, 2.4, .4, .2, 0)).concat([[tubo([[0, .08, 1.0], [0, -.02, 2.2], [.04, -.25, 3.0], [-.05, -.45, 3.3]], .06, 6, 10), 0xff4a6a]]).concat([[CO(.18, .7, 6), 0xf2d27a, o => { o.position.set(0, -.2, 2.3); o.rotation.x = PI + .3; }], [CO(.14, .5, 6), 0xf2d27a, o => { o.position.set(.12, -.1, 1.7); o.rotation.x = PI + .3; }], [CO(.14, .5, 6), 0xf2d27a, o => { o.position.set(-.12, -.1, 1.7); o.rotation.x = PI + .3; }]]);
      const EY = une([-1, 1].map(s => [EF(.15, 10, 8), 0xffe890, o => o.position.set(s * .7, .5, .55)]).concat([-1, 1].map(s => [EF(.07, 8, 6), 0x2a0808, o => o.position.set(s * .83, .5, .62)])));
      const mCa = mat({ rough: .5, emis: 0x401008, emisInt: 1 }), cab = new T.Group(), mH = new T.Mesh(une(H1), mCa), mJ = new T.Mesh(une(H2), mCa), jaw = new T.Group(); jaw.position.set(0, -.4, -.7); jaw.add(mJ); cab.add(mH, jaw, new T.Mesh(EY, mLuz)); cab.scale.setScalar(1.8); z.g.add(cab);
      const cola = new T.Mesh(une([0, 1, 2, 3, 4].map(k => [CO(.16, 1.3 - k * .1, 6), k % 2 ? 0xff9a2a : 0xe8c04a, o => { o.rotation.x = -PI / 2; o.rotation.z = (k - 2) * .35; o.position.set((k - 2) * .22, (k % 2) * .12, -.8); }])), mSp); z.g.add(cola);
      const lD = luz(z, 0, 12, 0, 0xff8a40, 1.5, 24), a1 = V3(0, 0, 0), a2 = V3(0, 0, 0), a3 = V3(0, 0, 0), tg = V3(0, 0, 0), sd = V3(0, 0, 0), UP = V3(0, 1, 0), oo2 = new T.Object3D(); let dH = 0;
      const pos = (d, tt, i, out) => { at(d, out); at(d + .6, a2); at(d - .6, a3); tg.subVectors(a2, a3); sd.crossVectors(tg, UP).normalize(); out.addScaledVector(sd, Math.sin(d * .55 - tt * 3.2) * (.3 + .45 * i / NS)); out.y += Math.cos(d * .5 - tt * 2.6) * .35; return out; };
      const q1 = V3(0, 0, 0), q2 = V3(0, 0, 0);
      z.ani.push((t, dv) => { dH += 5.2 * Math.min(dv, .1);
        for (let i = 0; i < NS; i++) { const d = dH - i * 1.35, r = 1.25 - .75 * Math.pow(i / NS, .9); pos(d, t, i, q1); pos(d + .8, t, i, q2); oo.position.copy(q1); oo.scale.set(r, r, r * 1.2); oo.lookAt(q2); oo.updateMatrix(); IL.setMatrixAt(i, oo.matrix); oo.position.y += r * .92; oo.scale.setScalar(r * .5); oo.updateMatrix(); IS.setMatrixAt(i, oo.matrix); if (i === NS - 1) { cola.position.copy(q1); cola.quaternion.copy(oo.quaternion); cola.scale.setScalar(r * 1.3); } }
        IL.instanceMatrix.needsUpdate = true; IS.instanceMatrix.needsUpdate = true;
        pos(dH + 1.9, t, 0, q1); pos(dH + 2.8, t, 0, q2); cab.position.copy(q1); cab.lookAt(q2); jaw.rotation.x = .16 + .13 * Math.sin(t * 3.1); lD.p.copy(q1); lD.p.y += 1.2; });
    }
    /*P3-FIN*/
    /* ================= bombillas, farolas, serpentinas, mástiles de lanzamiento, cuenta atrás, confeti y público ================= */
    const mNegro = mat({ rough: .5, metal: .35, emis: 0x10161a, emisInt: 1 }), gBomb = une([[LA([[0, -.12], [.05, -.1], [.1, -.03], [.11, .05], [.08, .12], [.04, .16], [0, .18]], 8), 0xffffff, o => o.position.y = -.1], [CI(.05, .06, .09, 6), 0xd8d0b8, o => o.position.y = .02]]);
    { const PS = [], CB = [], BL = [], BH = [], CS = [], pl = LA([[.24, 0], [.21, .22], [.13, .42], [.09, 1.3], [.075, 5.9], [.14, 6.05], [.1, 6.25], [.22, 6.45], [.12, 6.7], [0, 7.0]], 10), col = [0xfff0c0, 0xff4a3a, 0xffd24a, 0x5ab4ff, 0xfff0c0, 0x6aff8a, 0xff8ad0];
      const cuerda = (A, Bp, sag, nb, off) => { const pts = [], n = 14; for (let k = 0; k <= n; k++) { const u = k / n, p = A.clone().lerp(Bp, u); p.y -= sag * 4 * u * (1 - u); pts.push(p); } CB.push([tubo(pts, .016, 4, n), 0x14181c]); for (let k = 0; k < nb; k++) { const u = (k + .5) / nb, p = A.clone().lerp(Bp, u); p.y -= sag * 4 * u * (1 - u) + .12; BL.push([p.x, p.y, p.z, 0, 1, 0, 0, col[(k + off) % col.length]]); if (k % 3 === 0) BH.push(p); } };
      const FS = []; for (let f = -33; f <= 27; f += 9) FS.push(f); const tops = [];
      [-1, 1].forEach(sd => FS.forEach((f, k) => { const p = en(f, sd * 6.8, -.1); PS.push([pl, 0x24342e, o => o.position.copy(p)]); tops.push([sd, f, en(f, sd * 6.8, 6.2)]); }));
      [-1, 1].forEach(sd => { const L = tops.filter(q => q[0] === sd); for (let k = 0; k < L.length - 1; k++) cuerda(L[k][2], L[k + 1][2], .85, 10, k + (sd > 0 ? 3 : 0)); L.forEach((q, k) => { const t = en(q[1], sd * 19.2, 10.2 - (k % 2) * 1.6); cuerda(q[2], t, 1.1, 9, k * 2); }); });
      /* cuerdas largas sobre la calzada lateral hacia la torre */
      malla(z, une(PS), mNegro); malla(z, une(CB), mNegro); inst(z, gBomb, mat({ basico: true }), BL); BH.forEach(p => halo(z, p.x, p.y, p.z, 1.4, [1, .78, .4], 0));
      /* serpentinas colgando de las cuerdas laterales */
      const SPI = [0xff3a5a, 0xffd23a, 0x3ad0ff, 0xff8a3a, 0x7aff6a, 0xc07aff]; for (let k = 0; k < 26; k++) { const sd = k % 2 ? 1 : -1, f = -32 + k * 2.4 + ra(-.4, .4), top = en(f, sd * (6.8 + ra(-.2, .2) + (k % 3) * 1.8), 5.9 - (k % 3) * .1), ln = ra(2, 3.4), pts = []; for (let t = 0; t <= 40; t++) { const u = t / 40, a = u * TAU * (3 + k % 3); pts.push([top.x + Math.cos(a) * .2 * (.3 + u), top.y - u * ln, top.z + Math.sin(a) * .2 * (.3 + u)]); } CS.push([tubo(pts, .028, 3, 40), SPI[k % 6]]); }
      malla(z, une(CS), mat({ rough: .6, lado: 2, emis: 0x201008, emisInt: 1 })); }
    /* mástiles de lanzamiento del cohete-ascensor: celosía dorada a ambos lados, con el caldero subiendo entre ellos */
    { const ML = [], c0 = R.en(sP + 3.5, 0, 0), y0 = z.alto(c0.x, c0.z) - .1, bar = (a, b, r, c) => { const d = b.clone().sub(a), l = d.length(); ML.push([CI(r, r, l, 4), c, o => { o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }]); };
      [-1, 1].forEach(sd => { const b = R.en(sP + 3.5, sd * 4.6, 0).clone(); const cs = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(q => V3(b.x + q[0], y0, b.z + q[1])), AL = 15.5; cs.forEach((p, i) => { bar(p, V3(p.x, y0 + AL, p.z), .06, 0xe8c04a); });
        for (let lv = 0; lv < 10; lv++) { const ya = y0 + lv * AL / 10, yb = ya + AL / 10; for (let i = 0; i < 4; i++) { const p = cs[i], q = cs[(i + 1) % 4]; bar(V3(p.x, yb, p.z), V3(q.x, yb, q.z), .035, 0xf4e4b0); bar(lv % 2 ? V3(p.x, ya, p.z) : V3(q.x, ya, q.z), lv % 2 ? V3(q.x, yb, q.z) : V3(p.x, yb, p.z), .03, 0xc8302a); } if (lv % 3 === 2) ML.push([TO(.84, .07, 6, 16), 0xff5a3a, o => { o.rotation.x = PI / 2; o.rotation.z = PI / 4; o.position.set(b.x, yb, b.z); }]); }
        ML.push([EF(.3, 10, 8), 0xffe36a, o => o.position.set(b.x, y0 + AL + .4, b.z)], [CO(.75, 1.2, 4), 0xd02a2a, o => { o.rotation.y = PI / 4; o.position.set(b.x, y0 + AL + .1, b.z); }]); for (let k = 0; k < 6; k++) halo(z, b.x, y0 + 1.5 + k * 2.6, b.z, 1.8, k % 2 ? [1, .4, .3] : [1, .85, .4], .3 + k * .1); });
      malla(z, une(ML), mat({ rough: .5, metal: .3, emis: 0x2a1a08, emisInt: 1 })); }
    /* el disco del ascensor: estrella pintada, aro de bombillas y base de hierro */
    { const txPad = lienzo(512, 512, (x, w) => { x.translate(256, 256); let g = x.createRadialGradient(0, 0, 10, 0, 0, 256); g.addColorStop(0, '#e83a2a'); g.addColorStop(.8, '#8a1420'); g.addColorStop(1, '#4a0a18'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 256, 0, TAU); x.fill(); for (let k = 0; k < 16; k++) { x.save(); x.rotate(k / 16 * TAU); x.fillStyle = k % 2 ? '#ffd23a' : '#fff0b0'; x.beginPath(); x.moveTo(-14, -60); x.lineTo(0, -236); x.lineTo(14, -60); x.fill(); x.restore(); } x.strokeStyle = '#ffd23a'; x.lineWidth = 8; [70, 120].forEach(r => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }); x.fillStyle = '#fff6c8'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * TAU / 10, rr = k % 2 ? 22 : 56; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.fill(); });
      malla(z, une([[LA([[0, -.3], [2.5, -.3], [2.9, -.25], [2.8, 0], [2.7, .08], [2.5, .06], [0, .06]], 36), 0x3a3a46], [TO(2.66, .1, 8, 40), 0xe8c04a, o => { o.rotation.x = PI / 2; o.position.y = .08; }]]), mat({ rough: .5, metal: .3 }), o => o.position.set(pE.x, pE.y - .02, pE.z));
      const dsc = new T.Mesh(new T.CircleGeometry(2.55, 48), mat({ map: txPad, emisMap: txPad, emis: 0xffffff, emisInt: .5, rough: .5, vcol: false })); dsc.rotation.x = -PI / 2; dsc.position.set(pE.x, pE.y + .075, pE.z); z.g.add(dsc);
      const PB = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; PB.push([pE.x + Math.cos(a) * 2.68, pE.y + .14, pE.z + Math.sin(a) * 2.68, 0, 1.4, 0, 0, [0xffe36a, 0xff5a4a, 0xffffff][k % 3]]); } inst(z, gBomb, mat({ basico: true }), PB);
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; halo(z, pE.x + Math.cos(a) * 2.7, pE.y + .2, pE.z + Math.sin(a) * 2.7, 1.6, COL[k % 3], 51 + (k % 2) * .5); } }
    /* baterías de morteros a los lados (de aquí salen los cohetes) */
    const MORT = []; { const L = [], gM = LA([[.3, 0], [.34, .15], [.31, 1.6], [.4, 1.75], [.4, 2.0], [.3, 2.05], [.0, 2.0]], 10); [-1, 1].forEach(sd => { for (let k = 0; k < 5; k++) { const f = -2 + k * 1.15 + (k % 2) * .3, p = en(f, sd * (11.5 + (k % 2) * .9), -.1); L.push([gM, [0x2a2a38, 0x7a2a2a, 0x2a3a6a][k % 3], o => { o.position.copy(p); o.rotation.z = -sd * .12; }]); L.push([TO(.37, .05, 6, 12), 0xe8c04a, o => { o.rotation.x = PI / 2; o.position.set(p.x, p.y + 1.2, p.z); }]); MORT.push(V3(p.x, p.y + 2.1, p.z)); } }); malla(z, une(L), mat({ rough: .6, metal: .2 })); }
    /* cuenta atrás: cartel luminoso sobre dos postes, con el dígito que cambia (10 → 0 → ¡FELIZ!) */
    const txCnt = lienzo(512, 256, (x, w, h) => { }); let nCnt = -9;
    const pinCnt = n => { const x = txCnt.image.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1a1040'); g.addColorStop(1, '#0a0620'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#ffd23a'; x.lineWidth = 10; x.strokeRect(10, 10, 492, 236); for (let k = 0; k < 40; k++) { x.fillStyle = k % 2 ? '#ffd23a' : '#ff5a4a'; x.beginPath(); x.arc(24 + k * 12.2, 22, 4, 0, TAU); x.arc(24 + k * 12.2, 234, 4, 0, TAU); x.fill(); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; if (n > 0) { x.fillStyle = '#ffe36a'; x.shadowColor = '#ff8a1c'; x.shadowBlur = 24; x.font = '900 190px Georgia, serif'; x.fillText(String(n), 256, 135); } else if (n === 0) { x.fillStyle = '#ff5a4a'; x.shadowColor = '#ff2a1c'; x.shadowBlur = 30; x.font = '900 200px Georgia, serif'; x.fillText('0', 256, 135); } else { x.fillStyle = '#ffe36a'; x.shadowColor = '#ff8a1c'; x.shadowBlur = 20; x.font = '900 66px Georgia, serif'; x.fillText('¡FELIZ AÑO!', 256, 100); x.fillStyle = '#ff7ac8'; x.font = '900 40px Georgia, serif'; x.fillText('★  ★  ★  ★  ★', 256, 180); } txCnt.needsUpdate = true; };
    pinCnt(10);
    { const pb = en(-3, 14.5, 0), tg = en(-24, 0, 0), ry = Math.atan2(tg.x - pb.x, tg.z - pb.z), Mb = MB(new T.Vector3(pb.x, pb.y, pb.z), ry), A = a => W(Mb, a), CP = [];
      [-3.2, 3.2].forEach(x0 => CP.push([CI(.14, .17, 10.6, 8), 0x2a2a38, A(o => o.position.set(x0, 5.3, -.3))]));
      CP.push([B(7.8, 3.9, .34), 0x2a2a38, A(o => o.position.set(0, 10.8, -.2))], [B(8.2, .3, .6), 0xe8c04a, A(o => o.position.set(0, 12.9, -.1))], [B(8.2, .3, .6), 0xe8c04a, A(o => o.position.set(0, 8.7, -.1))]);
      malla(z, une(CP), mat({ rough: .5, metal: .3 })); const fc = new T.Mesh(new T.PlaneGeometry(7.2, 3.6), mat({ map: txCnt, emisMap: txCnt, emis: 0xffffff, emisInt: .95, vcol: false, rough: .6 })), hh = new T.Group(); fc.position.set(0, 10.8, -.02); hh.matrixAutoUpdate = false; hh.matrix.copy(Mb); hh.add(fc); z.g.add(hh); halo(z, pb.x, pb.y + 10.8, pb.z, 12, [.6, .5, 1], 0); }
    /* confeti: 300 papelitos que caen y giran por toda la plaza */
    const CF = [], CV = []; for (let k = 0; k < 300; k++) { const p = en(ra(-30, 26), (rd() < .5 ? -1 : 1) * ra(1.9, 14), 0); CF.push([p.x, p.y + ra(0, 14), p.z, rd() * TAU, 1, 0, 0, [0xff3a5a, 0xffd23a, 0x3ad0ff, 0xffffff, 0x7aff6a, 0xc07aff, 0xff8a3a][k % 7]]); CV.push([ra(.5, 1.1), ra(2, 6), rd() * TAU, p.y]); }
    const ICf = inst(z, new T.PlaneGeometry(.16, .1), mat({ basico: true, vcol: false, lado: 2 }), CF);
    /* público: familia y vecinos con gorros de fiesta, vitoreando */
    [['aldeana', -26, -5.2, 'feliz', 0xd02a2a], ['aldeano', -22, 5.8, 'aplaude', 0x2a4ad0], ['papa', -14, -4.6, 'salta', 0xffe36a], ['mama', -13.2, -5.6, 'baila', 0xd02a2a], ['hijo', -12.4, -4.5, 'salta', 0x2a4ad0], ['bufon', -9, 5.2, 'baila', 0xffffff], ['abuela', -4, 6.1, 'emocion', 0xff7ac8], ['herrero', 0, -5.7, 'feliz', 0xffe36a], ['sirvienta', 5, 4.9, 'saluda', 0xd02a2a]].forEach((q, k) => { const p = en(q[1], q[2], 0), a = actor(z, q[0], p.x, p.y, p.z, cara(q[1], q[2]), 1, q[3], { alcance: 50 }); if (a) { if (k % 3 !== 1) H.gorro(a, 'fiesta', q[4], 0xffe36a); PUB.push(a); } });
    /* ciudad lejana: casitas con ventanas encendidas sobre las lomas que rodean la plaza */
    { const txC = lienzo(128, 256, (x, w, h) => { x.fillStyle = '#10142a'; x.fillRect(0, 0, w, h); for (let yy = 10; yy < h - 6; yy += 16) for (let xx = 8; xx < w - 8; xx += 14) { x.fillStyle = rd() < .45 ? (rd() < .5 ? '#ffd98a' : '#ff9a4a') : '#1c2244'; x.fillRect(xx, yy, 8, 9); } }), DC = [], c = en(8, 0, 0); for (let k = 0; k < 90; k++) { const a = rd() * TAU, r = ra(62, 120), x = c.x + Math.cos(a) * r, zz = c.z + Math.sin(a) * r, q = R.cerca(x, zz, s0, s1); if (q[0] < 46) continue; const hh = ra(7, 22), y = z.alto(x, zz) - 1; DC.push([x, y + hh / 2, zz, ra(0, PI), [ra(5, 11), hh, ra(5, 10)], 0, 0, el([0xffffff, 0xd8d8ff, 0xffe8d8])]); }
      inst(z, B(1, 1, 1), mat({ map: txC, emisMap: txC, emis: 0xffffff, emisInt: .9, vcol: false, rough: .9 }), DC); }
    /*P4-FIN*/
    /* la fachada de la mansión, al fondo: torres, ventanas y verja */
    { const g = H.portal.verja; g.updateMatrixWorld(true); const pz = [], tj = [], VN = []; [-1, 1].forEach(sx => { pz.push([B(7, 19, 7), 0x5a5068, o => o.position.set(sx * 13, 9, 3), { uv: 2.6 }], [B(9, 7, 8), 0x524860, o => o.position.set(sx * 5, 12.4, 1.5), { uv: 2.6 }]); tj.push([CO(5.6, 8, 4), 0x3a3650, o => { o.position.set(sx * 13, 22.5, 3); o.rotation.y = Math.PI / 4; }, { uv: 1.8 }]); });
      tj.push([forma([[-9.6, 0], [9.6, 0], [0, 6.5]], 8), 0x3a3650, o => o.position.set(0, 15.9, -2.5), { uv: 1.8 }], [CO(2.2, 6, 8), 0x3a3650, o => o.position.set(0, 24, 1.5), { uv: 1.8 }]); pz.push([CI(2, 2, 6, 10), 0x5a5068, o => o.position.set(0, 18.5, 1.5), { uv: 2.6 }]);
      const m1 = new T.Mesh(une(pz), mat({ tex: 'piedra' })), m2 = new T.Mesh(une(tj), mat({ tex: 'pizarra' })); [m1, m2].forEach(m => { m.position.copy(g.position); m.rotation.y = g.rotation.y; z.g.add(m); });
      [[-13, 6], [-13, 11], [-13, 15.5], [13, 6], [13, 11], [13, 15.5], [-5, 12], [5, 12], [0, 18.6]].forEach(q => { const w = g.localToWorld(V3(q[0], q[1], 6.6 + (Math.abs(q[0]) < 6 ? -1 : 0) + (q[0] === 0 ? -3 : 0))); VN.push([new T.PlaneGeometry(1.2, 2), 0xffffff, o => { o.position.copy(w); o.rotation.y = g.rotation.y; }]); halo(z, w.x, w.y, w.z, 3.4, [1, .55, .2], 0); }); malla(z, une(VN), H.mVen(0xffb050));
      [-1, 1].forEach(sx => { const w = g.localToWorld(V3(sx * 4.4, 0, 8.2)); pone(z, 'large_iron_gate', w.x, w.y, w.z, g.rotation.y + sx * 1.1, 1.5); const f = g.localToWorld(V3(sx * 6, 0, 8)); H.farola(z, f.x, f.y, f.z, g.rotation.y, [1, .6, .2], 1.1, true); }); }
    /* fuegos artificiales: siempre alguno; muchos mientras subes y arriba */
    let tF = 1, tCh = 0, tRk = 1.5; const RK = []; alPasar(sP - 2, () => { if (X.SN) { X.SN.fx('ooh', 0, .35); X.SN.fx('gentio', 0, .4); } PUB.forEach((a, k) => setTimeout(() => a.toca('feliz', { otra: true }), k * 60)); X.mira(0, .7, 6); }); alPasar(sC + 9, () => { if (X.SN) { X.SN.fx('grito-caida', 0, .22); X.SN.silbido(0); } });
    z.ani.push((t, dv, s, corre) => { const Pv = X.posV, sub = X.est.alza > .2 && s < sC + 12; if (corre) { tF -= dv; if (tF <= 0) { tF = sub ? .22 + rnd() * .25 : .7 + rnd() * .9; const a = rnd() * TAU, d = sub ? 26 + rnd() * 40 : 40 + rnd() * 40, bx = sub ? Pv.x : pE.x, bz = sub ? Pv.z : pE.z; X.fuego(bx + Math.cos(a) * d, pE.y + (sub ? 6 + rnd() * 22 : 20 + rnd() * 16), bz + Math.sin(a) * d, null, .8 + rnd() * .7); }
        if (X.est.alza > .1 && X.est.alza < 9.9 && s < sP + 8) { tCh -= dv; if (tCh <= 0) { tCh = .03; chispa(5, Pv.x, Pv.y - 1.6, Pv.z, () => [(rnd() - .5) * 2.5, -5 - rnd() * 4, (rnd() - .5) * 2.5], () => [1, .6 + rnd() * .4, .2], .6, .8, .2, 1); } } }
      PUB.forEach(a => a.mira(Pv.x, Pv.z, dv, 1.5));
      /* cuenta atrás del cartel */ const n = s > sC + 9 ? -1 : cl(10 - Math.floor(10 * (s - (sP - 26)) / (sC + 9 - (sP - 26))), 0, 10); if (n !== nCnt) { nCnt = n; pinCnt(n); }
      /* confeti */ const dd = Math.min(dv, .1); for (let k = 0; k < CF.length; k++) { const c = CF[k], v = CV[k]; c[1] -= v[0] * dd; v[2] += v[1] * dd; const gy = v[3]; if (c[1] < gy - 1) c[1] += 16; oo.position.set(c[0] + Math.sin(v[2] * .7) * .5, c[1], c[2] + Math.cos(v[2] * .6) * .5); oo.rotation.set(v[2], v[2] * .7, 0); oo.scale.setScalar(1); oo.updateMatrix(); ICf.setMatrixAt(k, oo.matrix); } ICf.instanceMatrix.needsUpdate = true;
      /* cohetes de verdad: salen de los morteros, dejan estela de chispas y estallan arriba */
      if (corre) { tRk -= dv; if (tRk <= 0) { tRk = sub ? .5 + rnd() * .5 : 1.1 + rnd() * 1.6; const m = MORT[Math.floor(rnd() * MORT.length)]; RK.push({ p: m.clone(), v: V3((rnd() - .5) * 3, 16 + rnd() * 7, (rnd() - .5) * 3), t: 1.35 + rnd() * .5 }); }
        for (let k = RK.length - 1; k >= 0; k--) { const r = RK[k]; r.t -= dv; r.p.addScaledVector(r.v, dv); r.v.y -= 3 * dv; chispa(2, r.p.x, r.p.y, r.p.z, () => [(rnd() - .5) * .8, -2 - rnd() * 2, (rnd() - .5) * .8], () => [1, .7 + rnd() * .3, .3], .5, .7, .4, 1.5); if (r.t <= 0) { X.fuego(r.p.x, r.p.y, r.p.z, null, .8 + rnd() * .6); RK.splice(k, 1); } } } });
  };
  /* =====================================================================================================
     NOCHEVIEJA · VUELO DEL DRAGÓN · v54 (se genera uniendo fuentes/onride-holidayworld/nochevieja/*.js con empalma-dragon.py)
     Tras los fuegos de Nochevieja la olla sube por un elevador oculto, se acopla al lomo de un dragón holográfico de jade
     y oro y vuela por 9 fines de año: Hong Kong, Sídney, Tokio, Dubái, Londres, Río, Nueva York, Madrid y Barcelona.
     Cada ciudad vive en su propio espacio (solo se dibuja una) y se cambia dentro de un portal pirotécnico.
     Interfaz con el motor: Z.dragon.ruta = { T, pon(FASE, t) } · z.ani · z.oculta · z.dbg.
     ===================================================================================================== */
  ES.dragon = X => {
    const { T, Z, rnd, V3, chispa, TAU, cl, ss, mz, FASE, C, tira } = X, z = Z.dragon, PI = Math.PI;
    if (!z) return;
    z.sinFusion = true;   /* sombreadores propios e instancias: no pasan por la fusión de gafas */
    const GLX = X.GLX || {}, SN = () => X.SN, IDI = () => (X.PERG && X.PERG.L) || 'es';
    const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const semilla = n => {
      let s = (n * 7919) % 2147483647 + 11;
      return (a, b) => { s = s * 16807 % 2147483647; const r = s / 2147483647; return a === undefined ? r : a + r * (b - a); };
    };
    const hex = (h, k) => { k = k === undefined ? 1 : k; return [((h >> 16) & 255) / 255 * k, ((h >> 8) & 255) / 255 * k, (h & 255) / 255 * k]; };
    /* color de pantalla (sRGB) → lineal: los sombreadores trabajan en lineal y convierten al final */
    const lin = c => c.map(v => Math.pow(v, 2.2)), hexL = (h, k) => lin(hex(h)).map(v => v * (k === undefined ? 1 : k));

    const tonoJS = (h, k) => { const f = o => Math.pow(cl(Math.abs(((h + o) % 1 + 1) % 1 * 6 - 3) - 1, 0, 1), 2.2) * (k === undefined ? 1 : k); return [f(0), f(.667), f(.333)]; };

    /* El vuelo ocurre lejos del resto del viaje (fuera del alcance de la cámara): OFS es ese desplazamiento.
       LOC = posición y rumbo del viajero en coordenadas de la ciudad activa; FASE (motor) = LOC + OFS. */
    const OFS = V3(6000, 400, 6000), LOC = { x: 0, y: 0, z: 0, h: 0, p: 0, v: 0, u: 0, ciu: 0, _ci: -1 };
    z.g.position.copy(OFS); z.g.updateMatrix();

    /* ---------- estado compartido por todos los sombreadores ---------- */
    const NLUZ = 6;
    const UNI = {
      uT: { value: 0 },                                   /* segundos de vuelo */
      uCam: { value: new T.Vector3() },                   /* ojo del viajero en coordenadas de la ciudad */
      uInv: { value: new T.Matrix4() },                   /* mundo → coordenadas de la ciudad */
      uDir: { value: new T.Matrix4() },                   /* coordenadas de la ciudad → mundo */
      uNie: { value: new T.Vector4(.02, .03, .07, .0016) },   /* color de la bruma y densidad */
      uHor: { value: new T.Vector3(.2, .12, .1) },        /* resplandor de la ciudad en el horizonte */
      uTop: { value: new T.Vector3(.004, .006, .02) },    /* cenit */
      uLuz: { value: Array.from({ length: NLUZ }, () => new T.Vector4(0, -999, 0, 0)) },   /* destellos: xyz y fuerza */
      uLuzC: { value: Array.from({ length: NLUZ }, () => new T.Vector3()) },
      uPx: { value: 600 },                                /* píxeles por radián (tamaño de los puntos) */
      uFar: { value: new T.Vector3(1, .62, .28) },        /* color de las farolas */
      uAgua: { value: new T.Vector3(.004, .012, .03) },
      uCen: { value: new T.Vector3(0, 0, 0) }                /* luz cenital (luna) sobre las caras que miran arriba */
    };
    const GL_COMUN = `
      uniform float uT; uniform vec3 uCam; uniform mat4 uInv; uniform mat4 uDir; uniform vec4 uNie; uniform vec3 uHor; uniform vec3 uTop;
      uniform vec4 uLuz[${NLUZ}]; uniform vec3 uLuzC[${NLUZ}]; uniform vec3 uFar; uniform vec3 uAgua; uniform vec3 uCen;
      float sst(float a,float b,float x){ return a<b?smoothstep(a,b,x):1.-smoothstep(b,a,x); }
      float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
      float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n*37.)); }
      float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*ruido(p); p=p*2.03+17.; a*=.5; } return s; }
      /* luz de los fuegos sobre un punto con normal n */
      vec3 destellos(vec3 P, vec3 n){ vec3 c=vec3(0.);
        for(int i=0;i<${NLUZ};i++){ vec3 d=uLuz[i].xyz-P; float r2=dot(d,d);
          c+=uLuzC[i]*uLuz[i].w*(.25+.75*max(dot(n,d)*inversesqrt(r2+1.),0.))*.05/(1.+r2*.0003); }
        return c; }
      /* bruma: más densa a ras de suelo y teñida por el resplandor de la ciudad y por los fuegos */
      vec3 bruma(vec3 col, vec3 P){ vec3 v=P-uCam; float d=length(v);
        float alt=exp(-max(.5*(P.y+uCam.y),0.)*.006), f=1.-exp(-d*uNie.w*(.35+.65*alt));
        vec3 nb=uNie.rgb+uHor*.06*alt; vec3 dir=v/max(d,1.);
        for(int i=0;i<${NLUZ};i++){ vec3 l=uLuz[i].xyz-uCam; float ld=length(l);
          nb+=uLuzC[i]*uLuz[i].w*.02*pow(max(dot(dir,l/max(ld,1.)),0.),6.)/(1.+ld*.004); }
        return mix(col,nb,f); }
      vec3 tono(float h){ return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
      vec3 aPantalla(vec3 c){ c=c/(1.+c*.22); return pow(max(c,0.),vec3(1./2.2)); }
    `;
    const hazMat = (vs, fs, o) => {
      o = o || {};
      const m = new T.ShaderMaterial(Object.assign({
        uniforms: Object.assign({}, UNI, o.uni || {}), vertexShader: GL_COMUN + vs, fragmentShader: GL_COMUN + fs, fog: false
      }, o.op || {}));
      tira.push(m); return m;
    };

    /* ---------- destellos dinámicos: los fuegos más recientes iluminan fachadas, agua, humo y cielo ---------- */
    const LUCES = Array.from({ length: NLUZ }, () => ({ t: -99, dur: 1, f: 0 }));
    let iLuz = 0;
    const destello = (x, y, zz, col, fuerza, dur) => {
      let k = 0, peor = 1e9;
      for (let i = 0; i < NLUZ; i++) { const L = LUCES[i], q = L.f * Math.max(0, 1 - (UNI.uT.value - L.t) / L.dur); if (q < peor) { peor = q; k = i; } }
      if (fuerza < peor) return;
      const L = LUCES[k]; L.t = UNI.uT.value; L.dur = dur || 1.6; L.f = fuerza;
      UNI.uLuz.value[k].set(x, y, zz, fuerza); UNI.uLuzC.value[k].set(col[0], col[1], col[2]);
    };
    const ticLuces = () => {
      for (let i = 0; i < NLUZ; i++) { const L = LUCES[i], a = cl((UNI.uT.value - L.t) / L.dur, 0, 1); UNI.uLuz.value[i].w = L.f * Math.pow(1 - a, 2.2) * (a < .04 ? 1.8 : 1); }
    };
    const apagaLuces = () => { LUCES.forEach((L, i) => { L.f = 0; L.t = -99; UNI.uLuz.value[i].w = 0; }); };

    /* ---------- constructor de geometría: se fusiona todo en pocas mallas con color y datos de luz por vértice ---------- */
    const M4 = new T.Matrix4(), QT = new T.Quaternion(), EU = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), N3 = new T.Matrix3();
    const Geo = () => {
      const P = [], N = [], K = [], L = [];
      const G = {
        n: 0,
        /* g: geometría three; m: {p:[x,y,z], r:[rx,ry,rz], s:[sx,sy,sz]|n}; c: color lineal [r,g,b]; l: [emisión, patrón, escala, foco] */
        pon(g, m, c, l) {
          m = m || {}; const s = m.s === undefined ? [1, 1, 1] : typeof m.s === 'number' ? [m.s, m.s, m.s] : m.s, r = m.r || [0, 0, 0], p = m.p || [0, 0, 0];
          M4.compose(V1.set(p[0], p[1], p[2]), QT.setFromEuler(EU.set(r[0], r[1], r[2], 'YXZ')), V2.set(s[0], s[1], s[2]));
          if (m.m) M4.premultiply(m.m);
          N3.getNormalMatrix(M4);
          const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position, b = q.attributes.normal, cv = typeof c === 'function';
          l = l || [0, 0, 1, 1];
          for (let i = 0; i < a.count; i++) {
            V1.fromBufferAttribute(a, i); const y0 = V1.y; V1.applyMatrix4(M4); P.push(V1.x, V1.y, V1.z);
            V2.fromBufferAttribute(b, i).applyMatrix3(N3).normalize(); N.push(V2.x, V2.y, V2.z);
            const cc = cv ? c(V1, y0) : c; K.push(cc[0], cc[1], cc[2]); L.push(l[0], l[1], l[2], l[3]);
          }
          if (q !== g) q.dispose(); g.dispose(); G.n += a.count / 3; return G;
        },
        caja(w, h, d, m, c, l) { return G.pon(new T.BoxGeometry(w, h, d), m, c, l); },
        cil(r1, r2, h, n, m, c, l, abierto) { return G.pon(new T.CylinderGeometry(r1, r2, h, n || 16, 1, !!abierto), m, c, l); },
        esf(r, m, c, l, a, b) { return G.pon(new T.SphereGeometry(r, a || 20, b || 14), m, c, l); },
        cono(r, h, n, m, c, l) { return G.pon(new T.ConeGeometry(r, h, n || 16), m, c, l); },
        torno(perfil, n, m, c, l, ang) { return G.pon(new T.LatheGeometry(perfil.map(q => new T.Vector2(q[0], q[1])), n || 32, 0, ang || TAU), m, c, l); },
        tubo(pts, r, seg, n, m, c, l, cerrado) {
          const v = pts.map(q => new T.Vector3(q[0], q[1], q[2])), cu = v.length === 2 ? new T.LineCurve3(v[0], v[1]) : new T.CatmullRomCurve3(v, !!cerrado, 'centripetal');
          return G.pon(new T.TubeGeometry(cu, v.length === 2 ? 1 : seg || 24, r, n || 6, !!cerrado), m, c, l);
        },
        toro(R, r, m, c, l, a, b, arco) { return G.pon(new T.TorusGeometry(R, r, a || 8, b || 48, arco || TAU), m, c, l); },
        /* polígono 2D [[x,z]…] extruido en altura h (tapa incluida) */
        prisma(pol, h, m, c, l, bisel) {
          const sh = new T.Shape(pol.map(q => new T.Vector2(q[0], -q[1])));
          const g = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: !!bisel, bevelSize: bisel || 0, bevelThickness: bisel || 0, bevelSegments: 1, steps: 1 });
          g.rotateX(-PI / 2); return G.pon(g, m, c, l);
        },
        malla(mat, sombra) {
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
          g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(L, 4));
          g.computeBoundingSphere(); tira.push(g);
          const me = new T.Mesh(g, mat); me.matrixAutoUpdate = false; return me;
        }
      };
      return G;
    };
    /* =====================================================================================================
       MATERIALES · fachadas con ventanas calculadas en el sombreador (nítidas a cualquier distancia), monumentos
       iluminados por focos, suelo con calles y farolas, agua con reflejo real (la ciudad se dibuja invertida debajo)
       y cielo con humo que se enciende con cada fuego.
       ===================================================================================================== */
    const VS_EDIF = `
      attribute vec4 aA; attribute vec3 aC; uniform float uEsp;
      varying vec3 vP; varying vec3 vN; varying vec3 vNw; varying vec3 vW; varying vec4 vA; varying vec3 vC; varying vec3 vE;
      void main(){
        vec3 esc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vP=position*esc; vE=esc; vN=normal; vA=aA; vC=aC; vNw=normalize(mat3(instanceMatrix)*(normal/esc));
        vec4 w=instanceMatrix*vec4(position,1.); if(uEsp<0.){ w.y=-w.y*2.; vNw.y=-vNw.y; }
        vW=w.xyz; gl_Position=projectionMatrix*modelViewMatrix*w;
      }`;
    const FS_EDIF = `
      uniform float uEsp; varying vec3 vP; varying vec3 vN; varying vec3 vNw; varying vec3 vW; varying vec4 vA; varying vec3 vC; varying vec3 vE;
      void main(){
        float sem=floor(vA.x*4096.+.5)/4096., est=floor(vA.y+.5), y=vP.y; vec3 n=normalize(vN); vec3 col;
        float eVid=step(.5,est)*step(est,1.5), eHis=step(1.5,est)*step(est,2.5), eNeo=step(2.5,est);
        if(n.y>.6){
          vec2 q=vP.xz; float c=h21(floor(q/3.5)+sem);
          col=vC*.008*(.5+c)+uHor*.006;
          col+=vec3(1.,.78,.5)*step(.94,c)*.5*sst(.4,.1,length(fract(q/3.5)-.5));
          col+=vec3(1.,.08,.05)*step(70.,vE.y)*sst(1.4,.3,length(q))*(.6+.4*sin(uT*3.+sem*40.))*3.;
        } else if(n.y>.2){
          /* cubierta inclinada: pizarra o cobre con buhardillas encendidas */
          float u=(abs(n.x)>abs(n.z)?vP.z:vP.x)+sem*37.; vec2 g=vec2(u/3.4,y/2.6), f=fract(g); float r=h21(floor(g)+sem);
          col=mix(vec3(.02,.025,.035),vC*.06,.4)*(.7+.6*ruido(vW.xz*.7));
          col+=vec3(1.,.72,.4)*step(.8,r)*sst(.34,.3,abs(f.x-.5))*sst(.3,.26,abs(f.y-.5))*.8;
          col+=uFar*.03;
        } else {
          float ancho=abs(n.x)>.5?vE.z:vE.x, ul=abs(n.x)>.5?vP.z:vP.x, u=ul+ancho*.5;
          float yy=y;
          if(uEsp<0.){ float rz=ruido(vW.xz*vec2(.35,.09)+uT*.5)-.5; u+=rz*9.; yy+=rz*14.; }
          float fw=mix(mix(3.1,1.55,eVid),2.7,eHis)*vA.w, fh=mix(3.3,3.9,eHis)*vA.w;
          float nv=max(1.,floor(ancho/fw+.5)); fw=ancho/nv;
          vec2 g=vec2(u/fw,yy/fh), id=floor(g), f=fract(g);
          float mx=mix(mix(.2,.06,eVid),.3,eHis), my=mix(mix(.24,.1,eVid),.2,eHis);
          vec2 aa=fwidth(g)*1.2+1e-4;
          float win=sst(mx-aa.x,mx+aa.x,f.x)*sst(mx-aa.x,mx+aa.x,1.-f.x)*sst(my-aa.y,my+aa.y,f.y)*sst(.1-aa.y,.1+aa.y,1.-f.y);
          float lod=sst(.1,.45,max(aa.x,aa.y)); if(uEsp<0.) lod=max(lod,.7);
          float r=h21(id+sem*91.), rp=h21(vec2(id.y*1.7,sem*13.)), rb=h21(id*1.31+sem*7.), car=h11(sem*7.3), frio=step(.6,h11(sem*1.9))*(1.-eHis);
          float p=clamp(vA.z*mix(.25,1.5,car)*mix(.3,1.7,rp*rp),.02,.92), on=step(r,p), b=.25+.75*rb*rb;
          float tc=h21(id.yx*2.3+sem*5.3);
          vec3 cw=mix(mix(vec3(1.,.56,.24),vec3(1.,.8,.5),tc),mix(vec3(.62,.8,1.),vec3(.9,.95,1.),tc),frio*.85+eVid*.15);
          cw=mix(cw,tono(tc*13.),step(.97,tc)*.8);
          float per=step(f.y,1.-.55*h21(id+9.3+sem)*step(.6,rb)), cor=h21(id+4.1+sem);
          float lamp=1.-sst(.0,.55,length(vec2((f.x-.3-.4*cor)*1.3,f.y-.62)));
          float dent=(.35+.4*f.y+.7*lamp)*(1.-.75*sst(.035,.0,abs(f.x-.5))*(1.-eVid))*step(cor*.3*step(.7,cor),abs(f.x-.5)+.0);
          float area=(1.-2.*mx)*(.9-my);
          float em=mix(win*on*b*per*dent, p*.3*area*(.5+rp), lod);
          vec3 emis=cw*em*mix(1.9,1.5,eVid);
          /* muro: luz de calle que sube desde abajo y, en lo histórico, focos cálidos */
          float calle=exp(-y/mix(8.,22.,eHis)), ft=.75+.5*ruido(vec2(u*.4,yy*.9)+sem);
          vec3 muro=vC*ft*(.006+uFar*(.035+.3*eHis)*calle+uHor*.012);
          muro=mix(muro,vec3(.003,.005,.01)+uHor*.02*(.3+.7*f.y),eVid*.85);
          muro*=1.-.5*eHis*sst(.07,.0,f.y);
          muro*=(.8+.2*abs(n.x))*(.7+.6*sst(mx,.0,min(f.x,1.-f.x))*(1.-eVid))*(1.+1.4*sst(.05,.0,f.y)*(1.-lod))*(1.-.5*sst(my,my*.5,f.y)*step(.05,f.y));
          vec3 apag=(vec3(.004,.006,.011)+uHor*.03*f.y*f.y)*(1.+eVid);
          col=mix(muro,apag,mix(win,area,lod)*(1.-on*(1.-lod)))+emis;
          /* planta baja: escaparates */
          float bajo=sst(4.6,3.9,yy)*sst(.3,.9,yy);
          float rs=h21(vec2(floor(u/5.),sem));
          col+=bajo*mix(vec3(1.,.8,.5),tono(rs*7.),.35*step(.5,rs))*(.5+.9*rs)*mix(.9,.4,eVid)*sst(.1,.25,abs(fract(u/5.)-.5)*-1.+.5);
          /* coronación y aristas de neón */
          float hs=h11(sem*3.7);
          float corona=sst(2.6,2.,vE.y-y)*step(55.,vE.y)*step(.35,hs)*(eVid+eNeo);
          float arista=sst(.55,.2,ancho*.5-abs(ul))*step(.7,hs)*eNeo*step(40.,vE.y);
          float rot=step(.93,h21(vec2(id.x,sem*2.1)))*eNeo*step(y,vE.y*.7)*step(8.,y)*sst(.5,.3,abs(f.x-.5));
          vec3 cn=tono(hs*5.+.02*sin(uT*.7+sem));
          col+=cn*(corona*1.6+arista*1.2)+tono(h21(vec2(id.x,sem))*9.)*rot*1.3*(.8+.2*sin(uT*2.+id.x));
          col+=destellos(vW,vNw)*(vC*.5+.08);
        }
        if(uEsp<0.) col*=.75;
        gl_FragColor=vec4(aPantalla(bruma(col,vW)),1.);
      }`;
    const MAT_EDIF = hazMat(VS_EDIF, FS_EDIF, { uni: { uEsp: { value: 1 } } });
    const MAT_EDIF_E = hazMat(VS_EDIF, FS_EDIF, { uni: { uEsp: { value: -1 } }, op: { side: T.BackSide } });

    /* ---------- monumentos y piezas modeladas: color por vértice + aL = [emisión, patrón, escala, foco] ---------- */
    const VS_MON = `
      attribute vec4 aL; uniform float uEsp;
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec4 vL;
      void main(){
        #ifdef USE_INSTANCING
          mat4 mm=uInv*modelMatrix*instanceMatrix;
        #else
          mat4 mm=uInv*modelMatrix;
        #endif
        vec4 w=mm*vec4(position,1.); vN=normalize(mat3(mm)*normal);
        if(uEsp<0.){ w.y=-w.y*2.; vN.y=-vN.y; }
        vW=w.xyz; vC=color; vL=aL; gl_Position=projectionMatrix*viewMatrix*uDir*w;
      }`;
    const FS_MON = `
      uniform float uEsp;
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec4 vL;
      void main(){
        if(uEsp<0.&&vW.y>-.02) discard;
        vec3 n=normalize(vN); float pat=floor(vL.y+.5), ez=floor(vL.z*64.+.5)/64., esc=max(ez,.05);
        vec2 tg=normalize(vec2(-n.z,n.x)+1e-5); float u=dot(vW.xz,tg), v=vW.y;
        if(uEsp<0.){ float rz=ruido(vW.xz*.13+uT*.35)-.5; u+=rz*5.; v+=rz*9.; }
        float gr=.8+.4*fbm(vec2(u*.5,v*.5)+vW.xz*.11);
        float forma=(.6+.4*abs(dot(normalize(n.xz+1e-4),vec2(.8,.6))))*(1.-.6*max(n.y,0.))*(1.+.25*max(-n.y,0.));
        vec3 col=vC*gr*(.008+uHor*.015+vL.w*forma*vec3(1.,.84,.62)+uCen*(.25+.75*max(n.y,0.)));
        vec3 em=vC*vL.x;
        if(pat==1.||pat==3.){               /* ventanas (1 cálidas, 3 muro cortina) */
          vec2 g=vec2(u/esc,v/(esc*1.15)), id=floor(g), f=fract(g); vec2 aa=fwidth(g)*1.2+1e-4; float m=pat==1.?.22:.07;
          float win=sst(m-aa.x,m+aa.x,f.x)*sst(m-aa.x,m+aa.x,1.-f.x)*sst(m-aa.y,m+aa.y,f.y)*sst(m-aa.y,m+aa.y,1.-f.y);
          float r=h21(id+ez*7.1), lod=sst(.1,.45,max(aa.x,aa.y)), p=(pat==1.?.55:.34)*mix(.4,1.6,h21(vec2(id.y,ez)));
          vec3 cw=pat==1.?mix(vec3(1.,.7,.36),vec3(1.,.88,.66),h21(id+3.)):mix(vec3(.7,.85,1.),vec3(1.,.9,.7),step(.7,h21(id+3.)));
          float e=mix(win*step(r,p)*(.35+.65*h21(id+5.)),p*.28,lod);
          col=col*(1.-mix(win,.5,lod)*.85)+cw*e*1.4*vL.x; em=vec3(0.);
        } else if(pat==2.){                 /* arquería: huecos con arco, luz interior cálida */
          vec2 g=vec2(u/esc,v/(esc*1.6)), f=fract(g); float ax=abs(f.x-.5);
          float hueco=max(step(ax,.3)*step(f.y,.6)*step(.06,f.y), step(length(vec2(ax,(f.y-.6)*1.6)),.3));
          col=mix(col,vec3(1.,.6,.26)*vL.x*(.5+.5*f.y),hueco*.85); em=vec3(0.);
        } else if(pat==4.){                 /* pantalla LED: fuegos y color en movimiento */
          vec2 g=vec2(u,v)/esc; float tt=uT*.6+ez*3.;
          vec2 c0=floor(g*.25+vec2(0.,tt*.15)); float k=h21(c0);
          vec2 pp=fract(g*.25+vec2(0.,tt*.15))-.5; float ang=atan(pp.y,pp.x), rr=length(pp), fase=fract(tt*.5+k);
          float est=sst(.06,.0,abs(rr-fase*.45))*(0.5+.5*cos(ang*14.))*(1.-fase);
          float banda=sst(.35,.5,fbm(g*vec2(.05,.22)+vec2(tt*.35,ez*9.))); vec3 sc=tono(k*5.+tt*.05)*est*4.+tono(fbm(g*.1+tt*.15)*.45+ez*4.7)*(.05+.4*banda);
          float px=sst(.5,.3,abs(fract(g.x*4.)-.5))*sst(.5,.3,abs(fract(g.y*4.)-.5));
          em=sc*vL.x*mix(1.,px,.35*(1.-sst(.2,.8,fwidth(g.x*4.))));
          col*=.2;
        } else if(pat==5.){                 /* bombillas en hilera */
          vec2 g=vec2(u,v)/esc; float d=length(fract(g)-.5); float lod=sst(.3,1.,fwidth(g.x));
          em=vC*vL.x*mix(sst(.4,.1,d)*2.2,.5,lod)*(.75+.25*sin(uT*3.+floor(g.x)*1.7+floor(g.y)));
        } else if(pat==7.){                 /* gentío: motas claras que se mueven y móviles que destellan */
          vec2 g=vW.xz/esc; vec2 id=floor(g); vec2 f=fract(g)-.5; float r=h21(id);
          f+=(h22(id)-.5)*.5+vec2(sin(uT*1.7+r*40.),cos(uT*1.3+r*31.))*.06;
          float lod=sst(.3,1.2,fwidth(g.x));
          float cab=sst(.3,.14,length(f))*step(r,.82);
          vec3 ropa=mix(vC,vC*tono(r*9.),.35*step(.5,vL.w))*(.5+.8*h21(id+7.));
          float movil=step(.965,h21(id+floor(uT*1.5+r*5.)))*sst(.16,.02,length(f));
          col=mix(col*.5,ropa*(.25+uFar*.9),mix(cab,.5,lod))+vec3(.9,.95,1.)*movil*2.5*(1.-lod); em=vec3(0.);
        }
        if(pat==6.){                        /* agua que cae: hilos brillantes que resbalan */
          float hil=fbm(vec2(vW.z*1.6+vW.x*.3,vW.y*.4+vW.x*.25+uT*2.6)), esp2=fbm(vec2(vW.z*.5,vW.y*1.3+uT*4.));
          em=vC*vL.x*(.22+1.2*hil*hil+.5*sst(.62,.8,esp2));
        }
        if(pat==8.){                        /* losas de piedra: juntas, vetas y charcos que devuelven el cielo */
          vec2 g=vW.xz/esc; vec2 id=floor(g), f=fract(g); vec2 aa=fwidth(g)+1e-4; float j=sst(.0,.04+aa.x,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
          float lod=sst(.25,.9,max(aa.x,aa.y)); col*=mix((.72+.5*h21(id))*mix(.45,1.,j),.9,lod);
          float charco=sst(.56,.7,fbm(vW.xz*.09))*max(n.y,0.); col+=charco*(uHor*.06+uCen*.5+vec3(.02));
        }
        col+=em+destellos(vW,n)*vC*.5;
        if(uEsp<0.) col*=.5;
        gl_FragColor=vec4(aPantalla(bruma(col,vW)),1.);
      }`;
    const MAT_MON = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: 1 } }, op: { vertexColors: true } });
    const MAT_MON_E = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: -1 } }, op: { vertexColors: true, side: T.BackSide } });
    const MAT_MON_2 = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: 1 } }, op: { vertexColors: true, side: T.DoubleSide } });
    const MAT_MON_2E = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: -1 } }, op: { vertexColors: true, side: T.DoubleSide } });
    /* luz pura (haces, halos, neón): suma sobre lo que haya detrás */
    const MAT_LUZ = hazMat(`
      attribute vec4 aL; varying vec3 vC; varying vec4 vL; varying vec3 vW; varying vec3 vO; varying float vF;
      void main(){ vec4 w=uInv*modelMatrix*vec4(position,1.); vW=w.xyz; vC=color; vL=aL; vO=position; vF=abs(dot(normalize(mat3(uInv*modelMatrix)*normal),normalize(w.xyz-uCam))); gl_Position=projectionMatrix*viewMatrix*uDir*w; }`, `
      varying float vF;
      varying vec3 vC; varying vec4 vL; varying vec3 vW; varying vec3 vO;
      void main(){ float d=length(vW-uCam); float a=vL.x*exp(-d*uNie.w*.5)*mix(1.,vF*vF*1.6,step(.5,vL.w+step(.5,vL.y)));
        if(vL.y>.5) a*=.6+.4*sin(uT*vL.z+vW.x*.05+vW.z*.07);
        gl_FragColor=vec4(aPantalla(vC*a),1.); }`, { op: { vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide } });

    /* ---------- suelo: tierra (calles, farolas, plazas) y agua (se ve la ciudad invertida que hay debajo) ---------- */
    const VS_SUELO = `varying vec3 vW; void main(){ vec4 w=uInv*modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*uDir*w; }`;
    const hazSuelo = (mas, R, op) => {
      op = op || {};
      const uni = { uMas: { value: mas }, uR: { value: R }, uSue: { value: new T.Vector3().fromArray(op.suelo || [.012, .013, .018]) },
        uEspC: { value: new T.Vector3().fromArray(op.especial || [.01, .03, .012]) }, uPaso: { value: op.paso || 26 }, uOla: { value: op.ola === undefined ? 1 : op.ola } };
      const tierra = hazMat(VS_SUELO, `
        uniform sampler2D uMas; uniform float uR; uniform vec3 uSue; uniform vec3 uEspC; uniform float uPaso; varying vec3 vW;
        void main(){
          vec2 uv=vW.xz/(2.*uR)+.5; vec4 m=texture2D(uMas,uv); if(m.r<.5) discard; m.gb*=step(abs(uv.x-.5),.499)*step(abs(uv.y-.5),.499);
          float rui=fbm(vW.xz*.045), fino=ruido(vW.xz*1.3);
          vec3 col=uSue*(.55+.9*rui)+uHor*.012;
          float cx=pow(.5+.5*cos(vW.x*6.2832/uPaso),12.), cz=pow(.5+.5*cos(vW.z*6.2832/uPaso),12.), far=max(cx,cz);
          float lod=sst(.15,.6,fwidth(vW.x)/uPaso*6.); far=mix(far,.28,lod);
          vec3 asf=vec3(.014,.014,.017)*(.8+.4*fino)+uFar*(.035+.55*far);
          col=mix(col,asf,m.g);
          float car=step(.992,h21(floor(vW.xz/2.5+vec2(floor(uT*3.),0.))))*(1.-lod);
          col+=m.g*car*mix(vec3(1.,.95,.8),vec3(1.,.1,.05),step(.5,h21(floor(vW.xz/2.5))))*.9;
          col=mix(col,uEspC*(.6+.8*rui)*(.8+.4*fino),m.b);
          col+=uFar*.5*sst(.64,.5,m.r);
          col+=destellos(vW,vec3(0.,1.,0.))*(.04+.1*m.g+.12*m.b);
          col=bruma(col,vW); col=mix(col,uNie.rgb+uHor*.06,sst(uR*1.05,uR*1.5,length(vW.xz)));
          gl_FragColor=vec4(aPantalla(col),1.);
        }`, { uni });
      const agua = hazMat(VS_SUELO, `
        uniform sampler2D uMas; uniform float uR; uniform float uOla; varying vec3 vW;
        void main(){
          vec2 uv=vW.xz/(2.*uR)+.5; float tierra=texture2D(uMas,uv).r; if(tierra>.6) discard;
          vec3 v=vW-uCam; float d=length(v); vec3 dir=v/d; float t=uT;
          vec2 q=vW.xz; float lejos=sst(60.,700.,d);
          vec2 ej=normalize(v.xz+1e-3); vec2 qa=vec2(dot(q,vec2(-ej.y,ej.x)),dot(q,ej));   /* olas estiradas hacia quien mira */
          float n1=ruido(q*.035+vec2(t*.2,t*.12)), n2=ruido(q*vec2(.16,.3)-vec2(t*.42,t*.31)), n3=ruido(q*vec2(.55,1.25)+vec2(t*.8,-t*.6)), n4=mix(ruido(q*2.7+vec2(-t,t*.7)),.5,sst(10.,90.,d));
          float rz=mix(n1*.2+n2*.3+n3*.3+n4*.2,n1*.35+n2*.65,lejos)*uOla+.5*(1.-uOla);
          float F=.05+.95*pow(1.-clamp(-dir.y,0.,1.),4.);
          float espejo=F*(.25+.75*sst(.3,.6,rz));
          vec3 col=uAgua*(.25+.9*rz)+uHor*.03*F*rz;
          /* reflejo alargado de cada fuego sobre las olas */
          for(int i=0;i<${NLUZ};i++){ vec3 L=uLuz[i].xyz; if(uLuz[i].w<=0.) continue;
            vec3 Lm=vec3(L.x,-L.y,L.z), c2l=Lm-uCam; float k=uCam.y/max(uCam.y-Lm.y,1.); vec2 Q=uCam.xz+c2l.xz*k;
            vec2 eje=normalize(uCam.xz-Q+1e-3); vec2 o=q-Q; float al=dot(o,eje), pe=dot(o,vec2(-eje.y,eje.x));
            float largo=30.+length(c2l)*.3, anc=3.+largo*.035;
            float s=exp(-pe*pe/(anc*anc)-al*al/(largo*largo));
            col+=uLuzC[i]*uLuz[i].w*s*(.1+.9*rz*rz)*.012; }
          col+=uFar*.25*sst(.3,.6,tierra)*(.5+rz);
          float alfa=clamp(1.-espejo*.92,0.,1.);
          col=bruma(col,vW); float bor=sst(uR*1.05,uR*1.5,length(vW.xz)); col=mix(col,uNie.rgb+uHor*.06,bor);
          gl_FragColor=vec4(aPantalla(col),max(mix(alfa,1.,sst(500.,1400.,d)*.6),bor));
        }`, { uni, op: { transparent: true, depthWrite: false } });
      const g = new T.PlaneGeometry(2 * (op.RA || R * 1.6), 2 * (op.RA || R * 1.6)); g.rotateX(-PI / 2); tira.push(g);
      const mt = new T.Mesh(g, tierra), ma = new T.Mesh(g, agua);
      mt.frustumCulled = ma.frustumCulled = false; ma.renderOrder = 3;
      return { tierra: mt, agua: ma };
    };

    /* ---------- cielo ---------- */
    const MAT_CIELO = hazMat(`varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.9999; }`, `
      uniform float uLuna; uniform vec3 uLunaD; varying vec3 vD;
      void main(){
        vec3 d=normalize(vD); float h=d.y;
        vec3 col=mix(uHor*.5,uTop,pow(clamp(h*1.2+.03,0.,1.),.4));
        col+=uHor*.85*exp(-max(h,0.)*10.);
        vec2 sp=vec2(atan(d.z,d.x),asin(clamp(h,-1.,1.)))*260.; vec2 id=floor(sp), f=fract(sp)-.5; float r=h21(id);
        float st=step(.988,r)*sst(.17,.0,length(f+(h22(id)-.5)*.5))*(.55+.45*sin(uT*2.3+r*90.))*(.3+.7*h21(id+2.));
        col+=vec3(.8,.87,1.)*st*sst(.06,.4,h)*.6;
        vec2 cp=d.xz/(max(h,0.)+.2)*1.3; float nub=sst(.4,.78,fbm(cp+uT*.008))*sst(-.01,.1,h)*sst(.95,.25,h);
        col+=uHor*nub*.2;
        vec3 lm=(d-uLunaD)/.0125; float lr=length(lm), lu=dot(d,uLunaD); float mar=fbm(lm.xy*1.6+3.)*.6+fbm(lm.zy*3.1)*.4;
        col+=uLuna*(vec3(1.,.96,.84)*sst(1.,.93,lr)*(.75+.5*sst(.35,.7,mar))*sqrt(max(1.-lr*lr*.8,0.))*1.25+vec3(.5,.55,.7)*pow(max(lu,0.),90.)*.1);
        for(int i=0;i<${NLUZ};i++){ vec3 l=uLuz[i].xyz-uCam; float ld=length(l);
          col+=uLuzC[i]*uLuz[i].w*pow(max(dot(d,l/max(ld,1.)),0.),9.)*(.0015+.004*nub)/(1.+ld*.003); }
        col=mix(uNie.rgb+uHor*.06,col,sst(-.004,.07,h));   /* el horizonte se funde con la bruma: el suelo no acaba en un borde */
        gl_FragColor=vec4(aPantalla(col),1.);
      }`, { uni: { uLuna: { value: 1 }, uLunaD: { value: new T.Vector3(.35, .5, -.6).normalize() } }, op: { side: T.BackSide, depthWrite: false, depthTest: true } });
    const CIELO = new T.Mesh(new T.SphereGeometry(1600, 32, 20), MAT_CIELO);
    CIELO.frustumCulled = false; CIELO.renderOrder = -9;   /* después del cielo del motor (-10), que si no lo tapa */ z.g.add(CIELO); tira.push(CIELO.geometry);
    /* =====================================================================================================
       PIROTECNIA · todas las estrellas viven en la tarjeta gráfica: cada una lleva origen, velocidad, freno y gravedad,
       y varias copias retrasadas que dibujan su estela. Una sola llamada de dibujo (más su reflejo en el agua).
       ===================================================================================================== */
    const PIRO = (() => {
      const NP = RM ? 30000 : 60000, PASO = 16, buf = new Float32Array(NP * PASO), ib = new T.InterleavedBuffer(buf, PASO);
      ib.setUsage(T.DynamicDrawUsage);
      for (let i = 0; i < NP; i++) buf[i * PASO + 6] = -1e4;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.InterleavedBufferAttribute(ib, 3, 0));   /* origen */
      g.setAttribute('aV', new T.InterleavedBufferAttribute(ib, 3, 3));         /* velocidad */
      g.setAttribute('aN', new T.InterleavedBufferAttribute(ib, 4, 6));         /* nacimiento, vida, freno, gravedad */
      g.setAttribute('aK', new T.InterleavedBufferAttribute(ib, 4, 10));        /* color y tamaño */
      g.setAttribute('aS', new T.InterleavedBufferAttribute(ib, 2, 14));        /* modo (0 fijo, 1 destello, 2 chisporroteo) y semilla */
      g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); tira.push(g);
      const VS = `
        attribute vec3 aV; attribute vec4 aN; attribute vec4 aK; attribute vec2 aS; uniform float uPx; uniform float uEsp; varying vec4 vK;
        void main(){
          float a=uT-aN.x, k=a/aN.y;
          if(a<0.||k>1.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; }
          float fr=aN.z, e=fr>0.?(1.-exp(-fr*a))/fr:a;
          vec3 p=position+aV*e; p.y-=aN.w*(fr>0.?(a-e)/fr:.5*a*a);
          if(uEsp<0.){ if(p.y<0.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; } p.y=-p.y*1.35; }
          vec4 w=uDir*vec4(p,1.); vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float d=max(-mv.z,.5);
          float luz=sst(1.,.55,k)*min(1.,a*30.+.3);
          if(aS.x>.5&&aS.x<1.5) luz*=step(.45,fract(a*9.+aS.y*7.));
          if(aS.x>1.5) luz*=.25+.75*step(.6,fract(sin(floor(a*22.)+aS.y*91.)*437.5));
          float px=aK.w*uPx/d; float pm=max(px,1.6);
          vec3 kc=max(mix(vec3(dot(aK.rgb,vec3(.333))),aK.rgb,1.4),0.); vK=vec4(kc*luz*(px/pm)*(px/pm)*exp(-d*uNie.w*.45)*(uEsp<0.?.3:1.),aS.x>2.5?1.:0.);
          gl_PointSize=min(pm,uPx*(aS.x>2.5?.5:.045))*(uEsp<0.?1.6:1.);
        }`;
      const FS = `varying vec4 vK; void main(){ float r=length(gl_PointCoord-.5)*2.; float c=pow(max(1.-r,0.),2.2);
        gl_FragColor=vec4(aPantalla(vK.a>.5?vK.rgb*c*.11:vK.rgb*(c*.42+pow(max(1.-r,0.),9.)*.7)),1.); }`;
      const mk = e => hazMat(VS, FS, { uni: { uEsp: { value: e } }, op: { transparent: true, blending: T.AdditiveBlending, depthWrite: false } });
      const pts = new T.Points(g, mk(1)), esp = new T.Points(g, mk(-1));
      pts.frustumCulled = esp.frustumCulled = false; pts.renderOrder = 8; esp.renderOrder = 2; z.g.add(pts, esp);
      let cur = 0, lo = NP, hi = 0;
      /* una estrella con estela de n copias */
      const pon = (x, y, zz, vx, vy, vz, t0, vida, freno, grav, c, tam, modo, n, dt) => {
        n = n || 1; if (cur + n > NP) cur = 0;
        const sm = rnd();
        for (let j = 0; j < n; j++) {
          const o = (cur + j) * PASO, q = 1 - j / n;
          buf[o] = x; buf[o + 1] = y; buf[o + 2] = zz; buf[o + 3] = vx; buf[o + 4] = vy; buf[o + 5] = vz;
          buf[o + 6] = t0 + j * dt; buf[o + 7] = vida; buf[o + 8] = freno; buf[o + 9] = grav;
          buf[o + 10] = c[0] * q * q; buf[o + 11] = c[1] * q * q; buf[o + 12] = c[2] * q * q; buf[o + 13] = tam * (.45 + .55 * q);
          buf[o + 14] = j && modo !== 3 ? 0 : modo || 0; buf[o + 15] = sm;
        }
        lo = Math.min(lo, cur); hi = Math.max(hi, cur + n); cur += n;
      };
      const sube = () => { if (hi > lo) { ib.updateRange.offset = lo * PASO; ib.updateRange.count = (hi - lo) * PASO; ib.needsUpdate = true; lo = NP; hi = 0; } };
      const limpia = () => { for (let i = 0; i < NP; i++) buf[i * PASO + 6] = -1e4; lo = 0; hi = NP; cur = 0; cola.length = 0; };
      const dirEsf = o => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); o[0] = s * Math.cos(a); o[1] = u; o[2] = s * Math.sin(a); return o; };
      const D = [0, 0, 0], cola = [];
      const blanco = [1, .95, .85];
      const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      let tSon = 0;
      /* carcasa(tipo, x, y, z, color, tamaño, {c2, t0, mudo}) · tipos: peonia, crisantemo, sauce, palma, anillo, corazon, destellos, cometas, doble */
      const carcasa = (tipo, x, y, zz, c, k, op) => {
        op = op || {}; k = k || 1; const t0 = op.t0 === undefined ? UNI.uT.value : op.t0, c2 = op.c2 || c, B = k * (RM ? .6 : 1);
        const est = (n, vel, vida, freno, grav, col, tam, modo, tr, dt, forma) => {
          for (let i = 0; i < n; i++) {
            forma ? forma(D, i, n) : dirEsf(D); const v = vel * (.92 + .16 * rnd());
            pon(x, y, zz, D[0] * v, D[1] * v, D[2] * v, t0, vida * (.8 + .4 * rnd()), freno, grav, typeof col === 'function' ? col(i) : col, tam, modo, tr, dt);
          }
        };
        const R = 34 * k;
        if (tipo === 'peonia') { est(Math.round(150 * B), R * 1.5, 2.2, 1.5, 3.2, i => i % 5 ? c : c2, 3.4 * k, 0, 5, .035); }
        else if (tipo === 'crisantemo') { est(Math.round(120 * B), R * 1.7, 2.9, 1.5, 3.6, c, 3 * k, 0, 10, .04); est(Math.round(30 * B), R * .7, 1.5, 2, 2, c2, 2.2 * k, 2, 2, .03); }
        else if (tipo === 'sauce') { est(Math.round(90 * B), R * 1.2, 5.2, 1.1, 7.5, mezcla(c, [1, .7, .3], .5), 2.7 * k, 0, 16, .06); }
        else if (tipo === 'palma') { est(Math.round(14 * B), R * 1.5, 3.2, 1.2, 6, c, 3.2 * k, 0, 18, .035, (o) => { dirEsf(o); o[1] = Math.abs(o[1]) * .6 + .35; }); est(20, R * .3, 1.2, 2, 1, c2, 2 * k, 2, 1, 0); }
        else if (tipo === 'anillo' || tipo === 'corazon') {
          const ax = dirEsf([0, 0, 0]), ux = [ax[1], -ax[0], 0], ul = Math.hypot(ux[0], ux[1]) || 1; ux[0] /= ul; ux[1] /= ul;
          const vx = [ax[1] * ux[2] - ax[2] * ux[1], ax[2] * ux[0] - ax[0] * ux[2], ax[0] * ux[1] - ax[1] * ux[0]];
          est(Math.round(80 * B), R * 1.3, 2.4, 1.6, 2.5, c, 3.4 * k, 0, 4, .035, (o, i, n) => {
            const a = i / n * TAU; let px = Math.cos(a), py = Math.sin(a);
            if (tipo === 'corazon') { px = Math.pow(Math.sin(a), 3); py = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; }
            o[0] = ux[0] * px + vx[0] * py; o[1] = ux[1] * px + vx[1] * py; o[2] = ux[2] * px + vx[2] * py;
          });
          est(Math.round(40 * B), R * .6, 1.6, 2, 2, c2, 2 * k, 0, 3, .03);
        }
        else if (tipo === 'destellos') { est(Math.round(170 * B), R * 1.25, 3.4, 1.8, 2.2, c, 3 * k, 2, 1, 0); }
        else if (tipo === 'cometas') { est(Math.round(26 * B), R * 1.8, 2.6, 1.1, 4, c, 3 * k, 0, 22, .028); }
        else { est(Math.round(100 * B), R * 1.6, 2.4, 1.5, 3.2, c, 3.2 * k, 0, 6, .035); est(Math.round(70 * B), R * .85, 2, 1.7, 2.6, c2, 3 * k, 0, 4, .03); }
        pon(x, y, zz, 0, 0, 0, t0, .28, 0, 0, mezcla(c, blanco, .6), 26 * k, 0, 1, 0);   /* fogonazo */
        pon(x, y, zz, 0, -2, 0, t0, 1.5, 0, 0, mezcla(c, blanco, .2), 150 * k, 3, 1, 0);   /* halo del humo iluminado */
        const tard = Math.max(0, t0 - UNI.uT.value);
        cola.push({ t: t0, f: () => { destello(x, y, zz, mezcla(c, blanco, .25), 9 * k, 1.7); HUMO.pon(x, y, zz, 26 * k);
          if (!op.mudo && SN() && UNI.uT.value - tSon > .09) { tSon = UNI.uT.value; try { SN().petardo(x + OFS.x, y + OFS.y, zz + OFS.z); } catch (e) {} } } });
        return tard;
      };
      /* cohete: estela que sube desde (x0,y0,z0) y revienta arriba */
      const cohete = (tipo, x0, y0, z0, x1, y1, z1, c, k, op) => {
        op = op || {}; const t0 = UNI.uT.value + (op.t0 || 0), tv = op.tv || (.9 + (y1 - y0) / 190);
        pon(x0, y0, z0, (x1 - x0) / tv, (y1 - y0) / tv, (z1 - z0) / tv, t0, tv, 0, 0, [1, .75, .4], 1.5 * (k || 1), 2, 14, .03);
        carcasa(tipo, x1, y1, z1, c, k, Object.assign({}, op, { t0: t0 + tv }));
      };
      /* surtidor: chorro continuo (fuentes, cascadas del puente, minas, bengalas). Devuelve cuántas estrellas pone por llamada */
      const chorro = (x, y, zz, dx, dy, dz, vel, abre, c, tam, vida, n, grav, freno, modo, tr) => {
        for (let i = 0; i < n; i++) {
          dirEsf(D); const v = vel * (.75 + .5 * rnd());
          pon(x, y, zz, (dx + D[0] * abre) * v, (dy + D[1] * abre) * v, (dz + D[2] * abre) * v, UNI.uT.value + rnd() * .05, vida * (.7 + .6 * rnd()), freno === undefined ? .8 : freno, grav === undefined ? 9 : grav, c, tam, modo || 0, tr || 3, .03);
        }
      };
      const tic = () => { const t = UNI.uT.value; for (let i = cola.length - 1; i >= 0; i--) if (cola[i].t <= t) { cola[i].f(); cola.splice(i, 1); } sube(); };
      return { pon, carcasa, cohete, chorro, tic, limpia, pts, esp, despues(dt, f) { cola.push({ t: UNI.uT.value + dt, f }); } };
    })();

    /* ---------- humo: bocanadas que quedan flotando y se tiñen con los fuegos siguientes ---------- */
    const HUMO = (() => {
      const NH = 90, g = new T.BufferGeometry(), po = new Float32Array(NH * 3), da = new Float32Array(NH * 3);
      for (let i = 0; i < NH; i++) da[i * 3] = -1e4;
      g.setAttribute('position', new T.BufferAttribute(po, 3)); g.setAttribute('aD', new T.BufferAttribute(da, 3));
      g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); tira.push(g);
      const m = hazMat(`
        attribute vec3 aD; uniform float uPx; uniform vec3 uViento; varying vec4 vK; varying float vS;
        void main(){ float a=uT-aD.x, k=a/14.; if(a<0.||k>1.){ gl_Position=vec4(3.,3.,3.,1.); gl_PointSize=0.; vK=vec4(0.); return; }
          vec3 p=position+uViento*a+vec3(0.,a*.6,0.); vec4 w=uDir*vec4(p,1.); vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float d=max(-mv.z,1.);
          vec3 c=uHor*.35+vec3(.02,.022,.03); for(int i=0;i<${NLUZ};i++){ vec3 l=uLuz[i].xyz-p; c+=uLuzC[i]*uLuz[i].w*.16/(1.+dot(l,l)*.0006); }
          vK=vec4(c,sst(0.,.08,k)*sst(1.,.3,k)*.13*exp(-d*uNie.w*.5)*sst(8.,40.,d)); vS=aD.z;
          gl_PointSize=min(aD.y*(1.+k*2.2)*uPx/d,uPx*1.2); }`, `
        varying vec4 vK; varying float vS;
        void main(){ vec2 q=gl_PointCoord-.5; float r=length(q)*2.; float n=fbm(q*3.+vS*9.);
          gl_FragColor=vec4(aPantalla(vK.rgb),vK.a*sst(1.,.2,r+n*.5-.25)); }`,
      { uni: { uViento: { value: new T.Vector3(1.2, 0, .6) } }, op: { transparent: true, depthWrite: false } });
      const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 7; z.g.add(p);
      let c = 0, sucio = false;
      return {
        pon(x, y, zz, tam) { po[c * 3] = x; po[c * 3 + 1] = y; po[c * 3 + 2] = zz; da[c * 3] = UNI.uT.value; da[c * 3 + 1] = tam; da[c * 3 + 2] = rnd(); c = (c + 1) % NH; sucio = true; },
        tic() { if (sucio) { g.attributes.position.needsUpdate = true; g.attributes.aD.needsUpdate = true; sucio = false; } },
        limpia() { for (let i = 0; i < NH; i++) da[i * 3] = -1e4; sucio = true; }
      };
    })();
    /* =====================================================================================================
       CAJA DE CONSTRUCCIÓN DE CIUDADES · cada ciudad se monta en su propio grupo con: edificios instanciados (5 tipos),
       una malla de monumentos, una de luz, puntos de luz lejanos, suelo/agua pintados en una máscara y su reflejo.
       ===================================================================================================== */
    const TIPOS = (() => {
      const haz = f => { const G = Geo(); f(G); const g = G.malla(null).geometry; g.deleteAttribute('color'); g.deleteAttribute('aL'); g.computeVertexNormals(); return g; };
      const c = [0, 0, 0];
      return {
        caja: haz(G => G.caja(1, 1, 1, { p: [0, .5, 0] }, c)),
        esc: haz(G => { G.caja(1, .6, 1, { p: [0, .3, 0] }, c); G.caja(.74, .26, .74, { p: [0, .73, 0] }, c); G.caja(.48, .12, .48, { p: [0, .92, 0] }, c); G.caja(.03, .02, .03, { p: [0, .99, 0] }, c); }),
        oct: haz(G => G.cil(.54, .54, 1, 8, { p: [0, .5, 0], r: [0, PI / 8, 0] }, c)),
        man: haz(G => { G.caja(1, .8, 1, { p: [0, .4, 0] }, c); G.cil(.62, .7071, .2, 4, { p: [0, .9, 0], r: [0, PI / 4, 0] }, c); }),
        pico: haz(G => { G.caja(1, .76, 1, { p: [0, .38, 0] }, c); G.caja(.72, .1, .72, { p: [0, .81, 0] }, c); G.cil(.02, .36, .12, 4, { p: [0, .92, 0], r: [0, PI / 4, 0] }, c); G.caja(.02, .02, .02, { p: [0, .99, 0] }, c); }),
        losa: haz(G => { G.caja(1, .95, 1, { p: [0, .475, 0] }, c); G.caja(.55, .05, .45, { p: [0, .975, 0] }, c); })
      };
    })();
    const enPol = (pol, x, zz) => { let d = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > zz) !== (b[1] > zz) && x < (b[0] - a[0]) * (zz - a[1]) / (b[1] - a[1]) + a[0]) d = !d; } return d; };

    const nuevaCiudad = def => {
      const g = new T.Group(); g.visible = false; g.matrixAutoUpdate = false; z.g.add(g);
      const R = def.R || 1400, S = def.resMas || 1024, r = semilla(def.sem || 7), ESP = !!def.espejo;
      const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d');
      const px = v => (v / (2 * R) + .5) * S;
      cx.fillStyle = def.todoTierra ? '#f00' : '#000'; cx.fillRect(0, 0, S, S); cx.lineJoin = cx.lineCap = 'round';
      const traza = pol => { cx.beginPath(); pol.forEach((p, i) => i ? cx.lineTo(px(p[0]), px(p[1])) : cx.moveTo(px(p[0]), px(p[1]))); };
      const TIERRA = [], AGUA = [];
      const inst = {}, MON = Geo(), SECO = Geo(), MON2 = Geo(), LUZ = Geo(), BR = [], VIVOS = [];   /* MON se refleja en el agua; SECO no */
      const pas = def.pasillo || [];   /* muestras [x,y,z] del vuelo: no se construye dentro */
      const K = {
        def, g, R, r, MON, SECO, MON2, LUZ, VIVOS,
        mas: {
          tierra(pol) { TIERRA.push(pol); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#f00'; traza(pol); cx.closePath(); cx.fill(); },
          agua(pol) { AGUA.push(pol); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#000'; traza(pol); cx.closePath(); cx.fill(); },
          rio(pts, ancho) { AGUA.push({ pts, ancho }); cx.globalCompositeOperation = 'source-over'; cx.strokeStyle = '#000'; cx.lineWidth = ancho / (2 * R) * S; traza(pts); cx.stroke(); },
          via(pts, ancho, k) { cx.globalCompositeOperation = 'lighter'; cx.strokeStyle = `rgb(0,${Math.round(255 * (k === undefined ? 1 : k))},0)`; cx.lineWidth = Math.max(1.2, ancho / (2 * R) * S); traza(pts); cx.stroke(); },
          esp(pol, k) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = `rgb(0,0,${Math.round(255 * (k === undefined ? 1 : k))})`; traza(pol); cx.closePath(); cx.fill(); },
          disco(x, zz, rad, canal, k) { cx.globalCompositeOperation = canal === 'r0' ? 'source-over' : 'lighter'; cx.fillStyle = canal === 'r0' ? '#000' : canal === 'r' ? '#f00' : canal === 'g' ? `rgb(0,${Math.round(255 * (k || 1))},0)` : `rgb(0,0,${Math.round(255 * (k || 1))})`; cx.beginPath(); cx.arc(px(x), px(zz), rad / (2 * R) * S, 0, TAU); cx.fill(); }
        },
        /* ¿hay tierra firme en (x, z)? */
        tierra(x, zz) {
          let t = !!def.todoTierra;
          for (let i = 0; i < TIERRA.length; i++) if (enPol(TIERRA[i], x, zz)) { t = true; break; }
          if (!t) return false;
          for (let i = 0; i < AGUA.length; i++) { const a = AGUA[i];
            if (a.pts) { for (let j = 0; j < a.pts.length - 1; j++) { const p = a.pts[j], q = a.pts[j + 1], dx = q[0] - p[0], dz = q[1] - p[1], u = cl(((x - p[0]) * dx + (zz - p[1]) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - p[0] - dx * u, zz - p[1] - dz * u) < a.ancho / 2 + 4) return false; } }
            else if (enPol(a, x, zz)) return false; }
          return true;
        },
        /* ¿queda fuera del pasillo de vuelo un volumen de radio w y altura h? */
        libre(x, zz, w, h, y0) {
          for (let i = 0; i < pas.length; i++) { const p = pas[i]; if (p[1] - 16 < h && p[1] + 10 > (y0 || 0) && Math.hypot(p[0] - x, p[2] - zz) < w + (def.margen || 20)) return false; }
          return true;
        },
        /* edificio instanciado: tipo, centro, tamaño, giro, estilo (0 vivienda, 1 vidrio, 2 histórico, 3 neón), tinte, encendido, escala de ventana */
        edif(tipo, x, zz, w, h, d, ry, est, tinte, enc, ev, y0) {
          (inst[tipo] || (inst[tipo] = [])).push([x, y0 || 0, zz, w, h, d, ry || 0, r(), est || 0, enc === undefined ? .5 : enc, ev || 1, tinte || [.5, .5, .55]]);
        },
        /* barrio: rejilla de manzanas dentro de un rectángulo girado; o.h(x,z,r) altura, o.tipos, o.est, o.tintes, o.enc, o.veta(x,z) */
        barrio(o) {
          const rot = o.rot || 0, co = Math.cos(rot), si = Math.sin(rot), mw = o.manzana[0], md = o.manzana[1], ca = o.calle || 14;
          const nx = Math.floor(o.w / (mw + ca)), nz = Math.floor(o.d / (md + ca)), W0 = nx * (mw + ca), D0 = nz * (md + ca);
          const aM = (lx, lz) => [o.x + lx * co - lz * si, o.z + lx * si + lz * co];
          if (o.calles !== false) {
            for (let i = 0; i <= nx; i++) { const lx = -W0 / 2 + i * (mw + ca) - ca / 2; K.mas.via([aM(lx, -D0 / 2 - ca / 2), aM(lx, D0 / 2 - ca / 2)], ca * .8, o.brillo); }
            for (let j = 0; j <= nz; j++) { const lz = -D0 / 2 + j * (md + ca) - ca / 2; K.mas.via([aM(-W0 / 2 - ca / 2, lz), aM(W0 / 2 - ca / 2, lz)], ca * .8, o.brillo); }
          }
          const pick = a => a[Math.floor(r() * a.length) % a.length];
          for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
            const lx = -W0 / 2 + i * (mw + ca) + mw / 2, lz = -D0 / 2 + j * (md + ca) + md / 2, c = aM(lx, lz);
            if (o.veta && o.veta(c[0], c[1])) continue;
            if (!K.tierra(c[0], c[1]) || !K.tierra(c[0] + mw * .45 * co, c[1] + mw * .45 * si) || !K.tierra(c[0] - mw * .45 * co, c[1] - mw * .45 * si) || !K.tierra(c[0] + md * .45 * si, c[1] - md * .45 * co) || !K.tierra(c[0] - md * .45 * si, c[1] + md * .45 * co)) continue;
            const hb = o.h(c[0], c[1], r); if (hb <= 0) continue;
            const div = o.div ? o.div(hb, r) : (hb > 70 ? 1 : r() < .5 ? 2 : 4), sx = div === 4 ? 2 : div === 2 ? 2 : 1, sz = div === 4 ? 2 : 1;
            for (let a = 0; a < sx; a++) for (let b = 0; b < sz; b++) {
              const w = mw / sx - (sx > 1 ? 1.5 : 0), d = md / sz - (sz > 1 ? 1.5 : 0), ox = (a - (sx - 1) / 2) * (mw / sx), oz = (b - (sz - 1) / 2) * (md / sz), p = aM(lx + ox, lz + oz);
              let h = hb * (div === 1 ? 1 : r(.55, 1.15)); const est = typeof o.est === 'function' ? o.est(h, r) : o.est || 0, tipo = typeof o.tipos === 'function' ? o.tipos(h, r) : pick(o.tipos || ['caja']);
              let ww = w * r(.78, .98), dd = d * r(.78, .98);
              if (h > (o.torreDesde || 1e9)) { /* zócalo + torre */
                if (K.libre(p[0], p[1], Math.max(w, d) * .6, 14)) K.edif('caja', p[0], p[1], w * .96, r(9, 16), d * .96, rot, est === 1 ? 0 : est, pick(o.tintes), .7, 1);
                ww *= r(.5, .72); dd *= r(.5, .72);
              }
              if (!K.libre(p[0], p[1], Math.max(ww, dd) * .6, h)) { h = Math.min(h, 12); if (!K.libre(p[0], p[1], Math.max(ww, dd) * .6, h)) continue; }
              const yb = o.y0 ? o.y0(p[0], p[1]) - 8 : 0;
              K.edif(tipo, p[0], p[1], ww, h + (o.y0 ? 8 : 0), dd, rot, est, pick(o.tintes || [[.5, .5, .55]]), (o.enc === undefined ? .5 : o.enc) * r(.6, 1.3), o.ev || 1, yb);
            }
          }
        },
        /* punto de luz (farola lejana, baliza, ventana en la ladera): x, y, z, color, tamaño en metros, parpadeo 0..1 */
        brillo(x, y, zz, c, tam, parp) { BR.push(x, y, zz, c[0], c[1], c[2], tam, parp || 0); },
        /* haz de luz: cono fino desde p hacia dir */
        haz(p, dir, largo, r1, c, fuerza, vivo) {
          const d = new T.Vector3(dir[0], dir[1], dir[2]).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d);
          const m = new T.Matrix4().compose(new T.Vector3(p[0] + d.x * largo / 2, p[1] + d.y * largo / 2, p[2] + d.z * largo / 2), q, new T.Vector3(1, 1, 1));
          LUZ.pon(new T.CylinderGeometry(r1, r1 * .06, largo, 10, 1, true), { m }, (v, y0) => { const k = .5 - y0 / largo; return [c[0] * k * k, c[1] * k * k, c[2] * k * k]; }, [(fuerza || .25) * .7, vivo ? 1 : 0, vivo || 0, 1]);
        },
        /* gentío: alfombra de motas sobre un polígono a ras de suelo */
        gentio(pol, y, c, esc, color) { const G2 = new T.ShapeGeometry(new T.Shape(pol.map(q => new T.Vector2(q[0], -q[1])))); G2.rotateX(-PI / 2); MON.pon(G2, { p: [0, y, 0] }, c, [0, 7, esc || .9, color ? 1 : 0]); },
        /* monte: malla de alturas f(x,z) con casas encendidas en la ladera */
        monte(x0, z0, x1, z1, nx, nz, f, c, luces, cl2) {
          const gg = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); gg.rotateX(-PI / 2); const a = gg.attributes.position;
          for (let i = 0; i < a.count; i++) { const xx = a.getX(i) + (x0 + x1) / 2, zz = a.getZ(i) + (z0 + z1) / 2; a.setXYZ(i, xx, f(xx, zz), zz); }
          gg.computeVertexNormals(); MON.pon(gg, null, c, [0, 0, 1, .03]);
          for (let i = 0; i < (luces || 0); i++) { const xx = r(x0, x1), zz = r(z0, z1), y = f(xx, zz); if (y > 3 && (!cl2 || cl2(xx, zz, y))) K.brillo(xx, y + 1.5, zz, r() < .8 ? [1, .72, .36] : [.8, .9, 1], r(1.2, 2.4), r() < .1 ? .5 : 0); }
        },
        vivo(f) { VIVOS.push(f); },
        /* malla suelta con transformación propia (norias, barcos): geo de Geo().malla */
        suelta(G2, doble) { const m = G2.malla(doble ? MAT_MON_2 : MAT_MON); m.matrixAutoUpdate = true; m.frustumCulled = false; g.add(m); return m; },
        cierra() {
          /* máscara → textura */
          const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping; tx.anisotropy = 4; tira.push(tx);
          const su = hazSuelo(tx, R, def.suelo); if (!def.decorado) g.add(su.tierra); if (!def.todoTierra) g.add(su.agua);
          K.tris = 4;
          /* edificios */
          Object.keys(inst).forEach(tipo => {
            const L = inst[tipo], n = L.length, geo = TIPOS[tipo].clone(); tira.push(geo);
            const aA = new Float32Array(n * 4), aC = new Float32Array(n * 3), me = new T.InstancedMesh(geo, MAT_EDIF, n);
            L.forEach((e, i) => { M4.compose(V1.set(e[0], e[1], e[2]), QT.setFromEuler(EU.set(0, -e[6], 0)), V2.set(e[3], e[4], e[5])); me.setMatrixAt(i, M4);
              aA.set([e[7], e[8], e[9], e[10]], i * 4); aC.set(e[11], i * 3); });
            geo.setAttribute('aA', new T.InstancedBufferAttribute(aA, 4)); geo.setAttribute('aC', new T.InstancedBufferAttribute(aC, 3));
            me.frustumCulled = false; me.matrixAutoUpdate = false; g.add(me); K.tris += geo.attributes.position.count / 3 * n;
            if (ESP) { const e2 = new T.InstancedMesh(geo, MAT_EDIF_E, n); e2.instanceMatrix = me.instanceMatrix; e2.frustumCulled = false; e2.matrixAutoUpdate = false; e2.renderOrder = -2; g.add(e2); K.tris += geo.attributes.position.count / 3 * n; }
          });
          /* monumentos, su reflejo y la luz */
          if (MON.n) { const m = MON.malla(MAT_MON); m.frustumCulled = false; g.add(m); K.tris += MON.n; if (ESP) { const e = new T.Mesh(m.geometry, MAT_MON_E); e.frustumCulled = false; e.matrixAutoUpdate = false; e.renderOrder = -2; g.add(e); K.tris += MON.n; } }
          if (SECO.n) { const m = SECO.malla(MAT_MON); m.frustumCulled = false; g.add(m); K.tris += SECO.n; }
          if (MON2.n) { const m = MON2.malla(MAT_MON_2); m.frustumCulled = false; g.add(m); K.tris += MON2.n; if (ESP) { const e = new T.Mesh(m.geometry, MAT_MON_2E); e.frustumCulled = false; e.matrixAutoUpdate = false; e.renderOrder = -2; g.add(e); K.tris += MON2.n; } }
          if (LUZ.n) { const m = LUZ.malla(MAT_LUZ); m.frustumCulled = false; m.renderOrder = 6; g.add(m); K.tris += LUZ.n; }
          /* puntos de luz */
          if (BR.length) {
            const n = BR.length / 8, bg = new T.BufferGeometry(), ibb = new T.InterleavedBuffer(new Float32Array(BR), 8);
            bg.setAttribute('position', new T.InterleavedBufferAttribute(ibb, 3, 0)); bg.setAttribute('aK', new T.InterleavedBufferAttribute(ibb, 4, 3)); bg.setAttribute('aP', new T.InterleavedBufferAttribute(ibb, 1, 7));
            bg.boundingSphere = new T.Sphere(new T.Vector3(), 1e5); tira.push(bg);
            const p = new T.Points(bg, MAT_BRILLO); p.frustumCulled = false; p.renderOrder = 5; g.add(p);
            if (ESP) { const e = new T.Points(bg, MAT_BRILLO_E); e.frustumCulled = false; e.renderOrder = 1; g.add(e); }
          }
          g.updateMatrixWorld(true);
          K.calls = g.children.length;
          return K;
        }
      };
      return K;
    };
    const mkBrillo = e => hazMat(`
      attribute vec4 aK; attribute float aP; uniform float uPx; uniform float uEsp; varying vec3 vK;
      void main(){ vec3 p=position; if(uEsp<0.) p.y=-p.y*1.45;
        vec4 w=uDir*vec4(p,1.); vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; float d=max(-mv.z,.5);
        float px=aK.w*uPx/d, pm=max(px,1.5); float tw=1.-aP*(.5+.5*sin(uT*(2.+aP*5.)+position.x*.7+position.z*1.3));
        vK=aK.rgb*tw*(px/pm)*(px/pm)*exp(-d*uNie.w*.6)*(uEsp<0.?.35:1.); gl_PointSize=min(pm,uPx*.2)*(uEsp<0.?1.5:1.); }`, `
      varying vec3 vK; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(aPantalla(vK*(pow(max(1.-r,0.),2.5)*1.3+pow(max(1.-r,0.),10.)*2.)),1.); }`,
    { uni: { uEsp: { value: e } }, op: { transparent: true, blending: T.AdditiveBlending, depthWrite: false } });
    const MAT_BRILLO = mkBrillo(1), MAT_BRILLO_E = mkBrillo(-1);

    /* registro de ciudades, en el orden oficial del viaje */
    const DEFS = [], CIUDAD = d => { DEFS.push(d); };
    const cada = (K, clave, periodo, f) => { const q = K.reloj || (K.reloj = {}); const t = UNI.uT.value; if (q[clave] === undefined || t < q[clave] - 30) q[clave] = t; let n = 0; while (t >= q[clave] && n++ < 4) { q[clave] += typeof periodo === 'function' ? periodo() : periodo; f(); } };
    const elige = a => a[Math.floor(rnd() * a.length) % a.length];
    /* =====================================================================================================
       DECORADOS · datos de cada ciudad, medidos en píxeles sobre su imagen de 1600 × 900 (los lee también
       herr/decorado.py, por eso es JSON estricto). hf = campo horizontal de la cámara de la imagen; hor = fila del
       horizonte (o pit = cabeceo); h = altura de la cámara sobre el suelo (fija la escala del decorado);
       tel = fila donde el suelo deja paso al telón del fondo; plano "agua" = el suelo sigue en espejo alrededor;
       amb = cuánto se ven los fuegos de la imagen cuando están apagados; cajas = volúmenes (base, ancho, techo,
       ápice); muros = edificios laterales (dos puntos de la base, fila del alero en el segundo, fondo en metros);
       cartas = recortes verticales plantados en el suelo; cielo y cielo2 = zonas que parpadean con los fuegos;
       haces y discos = zonas del cielo que no parpadean; quita = monumentos que no deben repetirse a los lados; fuegos = [x, y, radio, periodo]; agua y gente = brillo vivo;
       tapas = rectángulos que se borran de la imagen (cifras de año, marcas); parches = zona copiada sobre otra.
       ===================================================================================================== */
    const DEC = {
"hk": {"W": 1600, "H": 900, "quita": [[[1212, 118], [1298, 118], [1298, 400], [1212, 400]]], "hf": 74, "hor": 392, "h": 26, "tel": 412, "plano": "agua", "amb": 0.3,
  "cielo": [[0, 0], [0, 305], [420, 300], [440, 262], [460, 300], [700, 292], [940, 290], [950, 240], [972, 240], [985, 270], [1030, 268], [1040, 290], [1100, 280], [1215, 275], [1228, 150], [1255, 128], [1284, 150], [1292, 270], [1440, 262], [1462, 232], [1485, 215], [1508, 232], [1520, 255], [1600, 245], [1600, 0]],
  "cielo2": [[[175, 392], [295, 392], [295, 482], [175, 482]], [[395, 402], [605, 402], [605, 522], [395, 522]]],
  "fuegos": [[450, 130, 118, 5.0], [225, 200, 96, 4.4], [370, 250, 82, 3.8], [240, 270, 62, 4.6], [575, 245, 88, 5.2], [170, 300, 46, 3.6], [960, 165, 50, 4.1], [1040, 195, 50, 4.7], [870, 235, 46, 3.9], [1010, 235, 42, 5.0],
             [1262, 85, 60, 4.3], [1440, 125, 82, 4.9], [1370, 185, 56, 3.7], [1385, 250, 46, 4.5], [238, 470, 78, 3.3], [500, 505, 112, 3.1]],
  "agua": [[[0, 412], [1600, 446], [1600, 900], [0, 900]]]},
"syd": {"W": 1600, "H": 900, "hf": 74, "hor": 385, "h": 26, "tel": 406, "plano": "agua", "amb": 0.3,
  "cajas": [{"b": [1482, 535], "an": 150, "top": 368}],
  "cartas": [{"b": [1130, 510], "pol": [[985, 442], [985, 362], [1060, 318], [1180, 300], [1290, 318], [1392, 366], [1408, 432], [1408, 522], [1250, 522], [1236, 514], [1030, 472]]},
             {"b": [420, 464], "pol": [[335, 464], [350, 420], [398, 372], [440, 370], [470, 366], [502, 420], [508, 464]]}],
  "cielo": [[0, 0], [0, 365], [100, 360], [110, 335], [120, 360], [500, 355], [520, 310], [560, 290], [600, 310], [640, 330], [660, 320], [700, 322], [740, 312], [800, 320], [860, 330], [880, 315], [900, 330], [980, 360], [1010, 340], [1060, 318], [1180, 300], [1290, 315], [1390, 362], [1560, 362], [1600, 370], [1600, 0]],
  "cielo2": [[[175, 392], [295, 392], [295, 482], [175, 482]], [[395, 402], [605, 402], [605, 522], [395, 522]]],
  "fuegos": [[450, 130, 118, 5.0], [225, 200, 96, 4.4], [370, 250, 82, 3.8], [240, 270, 62, 4.6], [575, 235, 88, 5.2], [470, 280, 56, 3.6], [260, 335, 42, 4.1], [1160, 140, 72, 4.7], [1250, 120, 72, 3.9], [1345, 140, 82, 5.0],
             [1070, 165, 46, 4.3], [1030, 235, 52, 4.9], [1230, 290, 124, 3.7], [1340, 300, 112, 4.5], [238, 470, 78, 3.3], [500, 505, 112, 3.1]],
  "agua": [[[0, 406], [1600, 406], [1600, 900], [0, 900]]]},
"tok": {"W": 1600, "H": 900, "quita": [[[912, 232], [968, 232], [968, 350], [912, 350]]], "hf": 74, "hor": 388, "h": 26, "tel": 403, "plano": "agua", "amb": 0.3,
  "cartas": [{"b": [1000, 470], "pol": [[850, 446], [850, 318], [905, 318], [910, 386], [1000, 396], [1600, 440], [1600, 492], [1420, 492], [1090, 472], [1045, 472], [945, 466], [910, 446]]}],
  "cielo": [[0, 0], [0, 318], [60, 330], [280, 315], [330, 312], [340, 340], [420, 318], [520, 312], [570, 312], [600, 325], [640, 305], [670, 322], [730, 312], [790, 305], [850, 318], [905, 312], [925, 300], [937, 262], [950, 300], [1000, 320], [1100, 330], [1300, 335], [1520, 318], [1560, 318], [1600, 340], [1600, 0]],
  "cielo2": [[[175, 392], [295, 392], [295, 482], [175, 482]], [[395, 402], [605, 402], [605, 522], [395, 522]], [[1140, 400], [1310, 400], [1310, 510], [1140, 510]]],
  "fuegos": [[450, 135, 122, 5.0], [210, 215, 82, 4.4], [370, 250, 82, 3.8], [215, 285, 66, 4.6], [572, 245, 64, 5.2], [700, 265, 44, 3.6], [1050, 170, 64, 4.1], [1240, 145, 118, 4.7], [1140, 265, 82, 3.9], [1405, 195, 78, 5.0],
             [1310, 280, 62, 4.3], [1420, 320, 72, 4.9], [238, 470, 78, 3.3], [500, 505, 112, 3.1], [1222, 492, 92, 3.5]],
  "agua": [[[0, 403], [1600, 403], [1600, 900], [0, 900]]]},
"dub": {"W": 1600, "H": 900, "quita": [[[690, 30], [900, 30], [900, 470], [690, 470]]], "hf": 74, "hor": 455, "h": 62, "tel": 505, "plano": "espejo", "amb": 0.5,
  "cajas": [{"b": [130, 600], "an": 85, "top": 445}, {"b": [235, 578], "an": 60, "top": 455}],
  "cielo": [[0, 0], [0, 400], [100, 395], [105, 365], [135, 350], [170, 365], [180, 400], [215, 395], [240, 385], [265, 395], [310, 385], [315, 372], [360, 372], [365, 385], [385, 380], [388, 322], [425, 318], [430, 380], [480, 385], [483, 318], [510, 305], [540, 318], [545, 385],
            [570, 385], [572, 355], [598, 352], [602, 385], [645, 385], [648, 285], [668, 275], [682, 285], [690, 455], [870, 455], [880, 385], [935, 380], [940, 400], [1000, 400], [1045, 395], [1090, 395], [1095, 330], [1118, 275], [1140, 330], [1145, 400], [1175, 380], [1230, 378],
            [1235, 400], [1275, 395], [1280, 342], [1325, 338], [1330, 400], [1390, 375], [1400, 400], [1470, 390], [1530, 400], [1600, 405], [1600, 0]],
  "haces": [[[792, 30], [808, 30], [830, 300], [846, 500], [754, 500], [770, 300]]],
  "fuegos": [[800, 100, 62, 3.6], [760, 180, 46, 4.2], [840, 210, 46, 3.9], [752, 272, 44, 4.6], [848, 295, 44, 3.4], [745, 355, 40, 4.9], [850, 372, 38, 4.1], [740, 425, 44, 3.7], [852, 440, 40, 4.4]],
  "agua": [[[330, 590], [520, 560], [640, 545], [760, 580], [900, 590], [950, 640], [930, 700], [760, 690], [640, 640], [440, 620]], [[600, 760], [760, 740], [930, 750], [1060, 880], [1000, 900], [600, 900]]]},
"lon": {"W": 1600, "H": 900, "quita": [[[300, 55], [810, 55], [810, 420], [300, 420]], [[1335, 180], [1408, 180], [1408, 420], [1335, 420]]], "hf": 74, "hor": 392, "h": 45, "tel": 430, "plano": "agua", "amb": 0.3,
  "cielo": [[0, 0], [0, 345], [230, 340], [300, 318], [335, 318], [340, 355], [700, 355], [760, 360], [800, 340], [815, 360], [940, 355], [990, 330], [1010, 360], [1100, 350], [1110, 300], [1150, 300], [1160, 330], [1250, 345], [1340, 340], [1345, 250], [1372, 190], [1400, 250], [1405, 340], [1440, 320], [1480, 318], [1500, 340], [1600, 330], [1600, 0]],
  "cielo2": [[[170, 385], [300, 385], [300, 505], [170, 505]], [[430, 395], [610, 395], [610, 530], [430, 530]], [[950, 400], [1090, 400], [1090, 510], [950, 510]]],
  "discos": [[565, 275, 148]],
  "fuegos": [[555, 85, 40, 4.0], [480, 100, 42, 4.6], [632, 105, 42, 3.8], [418, 150, 36, 5.0], [700, 145, 38, 4.2], [362, 250, 47, 4.8], [745, 165, 40, 3.6], [762, 250, 42, 4.4], [742, 325, 38, 5.2], [375, 325, 42, 3.9],
             [1020, 150, 108, 4.7], [1115, 235, 78, 4.1], [950, 275, 62, 5.0], [1040, 255, 46, 3.7], [235, 450, 72, 3.3], [525, 470, 88, 3.1], [1025, 470, 78, 3.5]],
  "agua": [[[0, 432], [1080, 432], [1300, 500], [1600, 590], [1600, 900], [0, 900]]]},
"rio": {"W": 1600, "H": 900, "hf": 74, "hor": 355, "h": 42, "tel": 390, "plano": "espejo", "amb": 0.28,
  "cajas": [{"b": [1470, 440], "an": 64, "top": 320}],
  "muros": [{"a": [1512, 800], "b": [1502, 560], "top": 478, "fondo": 60}],
  "cielo": [[0, 0], [0, 480], [340, 505], [490, 495], [520, 440], [700, 440], [790, 435], [800, 412], [900, 408], [960, 392], [990, 362], [1090, 348], [1130, 320], [1180, 305], [1215, 330], [1300, 300], [1330, 275], [1350, 295], [1420, 290], [1440, 320], [1460, 312], [1500, 312], [1500, 270], [1600, 235], [1600, 0]],
  "fuegos": [[390, 150, 152, 5.2], [300, 270, 96, 4.4], [480, 290, 86, 3.8], [200, 230, 92, 4.8], [415, 430, 96, 3.4], [240, 410, 62, 4.1], [545, 380, 62, 4.6], [735, 185, 96, 5.0], [700, 290, 62, 3.9], [770, 300, 56, 4.3],
             [740, 395, 46, 3.3], [865, 235, 66, 4.7], [860, 320, 52, 3.7], [868, 378, 34, 3.2], [935, 280, 52, 4.5], [930, 360, 36, 3.5]],
  "agua": [[[0, 480], [960, 392], [1180, 400], [1150, 450], [1000, 520], [700, 640], [300, 790], [0, 860]]],
  "gente": [[[1180, 400], [1300, 400], [1500, 560], [1500, 900], [380, 900], [620, 740], [1000, 560]]]},
"nyc": {"W": 1600, "H": 900, "hf": 74, "hor": 505, "h": 11, "tel": 514, "plano": "espejo", "amb": 0.5,
  "muros": [{"a": [60, 640], "b": [660, 514.2], "top": 365, "fondo": 40}, {"a": [1560, 652], "b": [960, 514.2], "top": 365, "fondo": 40}],
  "cielo": [[340, 0], [560, 0], [560, 330], [340, 330]],
  "cielo2": [[[1080, 30], [1260, 30], [1260, 330], [1080, 330]], [[1000, 230], [1070, 230], [1070, 350], [1000, 350]], [[700, 130], [770, 130], [770, 290], [700, 290]], [[830, 130], [900, 130], [900, 290], [830, 290]]],
  "fuegos": [[400, 250, 240, 3.2], [505, 310, 280, 3.8], [1140, 250, 210, 3.5], [1205, 250, 230, 4.1], [1035, 335, 112, 3.3], [800, 205, 100, 3.0]],
  "gente": [[[0, 640], [420, 545], [1180, 545], [1600, 640], [1600, 900], [0, 900]]],
  "parches": [{"de": [1225, 255, 130, 86], "a": [1148, 412, 214, 86]}, {"de": [1040, 330, 100, 60], "a": [772, 236, 52, 44]}, {"de": [1165, 512, 165, 100], "a": [124, 508, 198, 138], "espejo": 1}],
  "tapas": [[1262, 232, 72, 20], [1262, 394, 72, 14], [0, 530, 38, 76], [782, 188, 38, 18]]},
"mad": {"W": 1600, "H": 900, "quita": [[[768, 198], [842, 198], [842, 352], [768, 352]]], "hf": 74, "hor": 350, "h": 25, "tel": 548, "plano": "espejo", "amb": 0.28,
  "muros": [{"a": [60, 690], "b": [165, 565], "top": 372, "fondo": 50}, {"a": [1560, 640], "b": [1300, 560], "top": 372, "fondo": 50}],
  "cartas": [{"b": [1040, 758], "pol": [[1005, 758], [1005, 690], [1020, 655], [1020, 610], [1060, 610], [1070, 660], [1078, 758]]}],
  "cielo": [[0, 0], [0, 320], [100, 345], [160, 348], [250, 335], [380, 345], [500, 362], [540, 368], [650, 368], [700, 345], [750, 342], [760, 300], [775, 270], [785, 230], [800, 212], [815, 230], [825, 270], [840, 300], [850, 342], [905, 345], [960, 368], [1100, 368], [1140, 350], [1225, 345], [1230, 318], [1295, 318], [1300, 360], [1380, 345], [1530, 318], [1600, 310], [1600, 0]],
  "fuegos": [[560, 160, 98, 4.6], [680, 110, 82, 3.8], [720, 215, 62, 4.2], [630, 320, 72, 3.4], [910, 110, 108, 5.0], [1050, 160, 92, 4.4], [880, 245, 56, 3.6], [960, 165, 36, 4.8], [960, 320, 62, 3.3], [1020, 250, 52, 4.0]],
  "gente": [[[165, 560], [1300, 560], [1600, 640], [1600, 900], [0, 900], [0, 700]]]},
"bcn": {"W": 1600, "H": 900, "quita": [[[610, 180], [1000, 180], [1000, 330], [610, 330]]], "hf": 74, "pit": -8.8, "h": 56, "tel": 478, "plano": "espejo", "amb": 0.28,
  "cajas": [{"b": [483, 695], "an": 90, "top": 405, "ap": 352}, {"b": [1115, 695], "an": 90, "top": 405, "ap": 352}],
  "muros": [{"a": [40, 862], "b": [300, 690], "top": 538, "fondo": 90}, {"a": [1560, 862], "b": [1300, 690], "top": 538, "fondo": 90}],
  "cartas": [{"b": [800, 548], "pol": [[606, 548], [628, 492], [690, 448], [800, 434], [910, 448], [972, 492], [994, 548]]}],
  "cielo": [[0, 0], [0, 303], [190, 318], [288, 384], [600, 384], [606, 296], [650, 286], [690, 238], [740, 274], [775, 214], [800, 178], [825, 214], [860, 274], [908, 238], [950, 286], [994, 296], [1000, 384], [1302, 384], [1332, 330], [1420, 314], [1600, 300], [1600, 0]],
  "haces": [[[700, 0], [900, 0], [870, 250], [800, 200], [730, 250]]],
  "fuegos": [[640, 120, 92, 4.6], [505, 150, 86, 5.3], [545, 190, 60, 3.9], [632, 206, 54, 4.2], [1030, 110, 92, 5.0], [1150, 130, 82, 4.4], [1085, 170, 50, 3.7], [990, 216, 60, 5.6],
             [350, 378, 200, 3.4], [560, 380, 160, 4.1], [1040, 380, 160, 3.6], [1240, 378, 200, 4.3]],
  "agua": [[[545, 520], [640, 470], [800, 455], [960, 470], [1055, 520], [960, 570], [800, 585], [640, 570]], [[760, 350], [840, 350], [850, 440], [750, 440]]],
  "gente": [[[530, 470], [1080, 470], [1075, 700], [1000, 720], [800, 690], [600, 720], [520, 700]], [[330, 560], [440, 520], [440, 700], [300, 700]], [[1160, 520], [1280, 560], [1300, 700], [1160, 700]]]}
    };
    /* =====================================================================================================
       DECORADO DE CINE · la imagen de cada ciudad se proyecta, desde la cámara con que está encuadrada, sobre un
       suelo, un telón de fondo y unos pocos volúmenes (torres, edificios, recortes). Al moverse el viajero hay
       paralaje real entre ellos. Lo que la imagen no ve (detrás de una torre) sale de una segunda imagen rellenada;
       los fuegos de la imagen se encienden y se apagan por zonas, el agua riela y entre la gente saltan destellos.
       ===================================================================================================== */
    const NFG = 18;
    /* las imágenes de las nueve ciudades se piden al empezar: cuando llega cada ciudad ya están en memoria */
    let NV_PRE = 0; const NV_PRECARGA = X => { if (NV_PRE) return; NV_PRE = 1; Object.keys(DEC).forEach(id => ['.jpg', '-b.jpg', '-m.png'].forEach(s => { const i = new Image(); i.src = X.PK + 'nochevieja/' + id + s + (X.QV || ''); })); };
    const DECORADO = (K, id) => {
      NV_PRECARGA(X); const d = DEC[id], W = d.W, H = d.H, g = K.g, DMAX = 4000;
      const P = new T.PerspectiveCamera(2 * Math.atan(Math.tan(d.hf * PI / 360) * H / W) * 180 / PI, W / H, 1, 9000);
      const FOC = W / 2 / Math.tan(d.hf * PI / 360), PIT = d.pit !== undefined ? d.pit * PI / 180 : -Math.atan((H / 2 - d.hor) / FOC);
      P.position.set(0, d.h, 0); P.rotation.set(PIT, -PI / 2, 0, 'YXZ'); P.updateMatrixWorld(true); P.updateProjectionMatrix();
      const VP = new T.Matrix4().multiplyMatrices(P.projectionMatrix, P.matrixWorldInverse);
      const rayo = (px, py) => new T.Vector3(px / W * 2 - 1, 1 - py / H * 2, .5).unproject(P).sub(P.position).normalize();
      const suelo = (px, py) => { const r = rayo(px, py), k = -d.h / r.y; return new T.Vector3(r.x * k, 0, r.z * k); };
      const enPlanoX = (px, py, x) => { const r = rayo(px, py), k = x / r.x; return new T.Vector3(x, d.h + r.y * k, r.z * k); };
      const altoEn = (px, py, dist) => { const r = rayo(px, py); return d.h + r.y * dist / Math.hypot(r.x, r.z); };
      /* geometría: todo en una malla (aK: 0 suelo, 2 volumen) más el telón aparte, que se funde con el cielo por arriba */
      const pos = [], tip = [];
      const mete = (geo, k) => { const q = geo.index ? geo.toNonIndexed() : geo, a = q.attributes.position.array; for (let i = 0; i < a.length; i++) pos.push(a[i]); for (let i = 0; i < a.length / 3; i++) tip.push(k); geo.dispose(); if (q !== geo) q.dispose(); };
      const caja = (x, y, zz, sx, sy, sz, ry) => { const q = new T.BoxGeometry(sx, sy, sz); if (ry) q.rotateY(ry); q.translate(x, y, zz); mete(q, 2); };
      const D = suelo(W / 2, d.tel).x;
      { const q = new T.CircleGeometry(D + 2, 72); q.rotateX(-PI / 2); mete(q, 0); }
      (d.cajas || []).forEach(c => { const b = suelo(c.b[0], c.b[1]), dist = Math.hypot(b.x, b.z), an = Math.abs(suelo(c.b[0] + c.an / 2, c.b[1]).z - suelo(c.b[0] - c.an / 2, c.b[1]).z), hT = altoEn(c.b[0], c.top, dist);
        caja(b.x + an / 2, hT / 2, b.z, an, hT, an);
        if (c.ap) { const hA = altoEn(c.b[0], c.ap, dist), q = new T.ConeGeometry(an * .8, hA - hT, 4, 1); q.rotateY(PI / 4); q.translate(b.x + an / 2, hT + (hA - hT) / 2, b.z); mete(q, 2); } });
      (d.muros || []).forEach(c => { const a = suelo(c.a[0], c.a[1]), b = suelo(c.b[0], c.b[1]), h = altoEn(c.b[0], c.top, Math.hypot(b.x, b.z)), s = Math.sign(b.z) || 1, L = Math.hypot(b.x - a.x, b.z - a.z) + 40, ry = -Math.atan2(b.z - a.z, b.x - a.x);
        const ux = (b.x - a.x) / (L - 40), uz = (b.z - a.z) / (L - 40), cx = b.x - ux * L / 2, cz = b.z - uz * L / 2, nx = -uz * s * Math.sign(ux || 1), nz = ux * s * Math.sign(ux || 1), f = c.fondo || 60;
        caja(cx + nx * f / 2, h / 2, cz + nz * f / 2, L, h, f, ry); });
      (d.cartas || []).forEach(c => { const x = suelo(c.b[0], c.b[1]).x, sh = new T.Shape(); c.pol.forEach((p, i) => { const v = enPlanoX(p[0], p[1], x); i ? sh.lineTo(v.z, v.y) : sh.moveTo(v.z, v.y); });
        const q = new T.ShapeGeometry(sh); q.rotateY(-PI / 2); q.translate(x, 0, 0); mete(q, 2); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('aK', new T.Float32BufferAttribute(tip, 1));
      const ALT = D * 1.1, gt = new T.CylinderGeometry(D, D, ALT, 96, 1, true); gt.translate(0, ALT / 2 - D * .04, 0); gt.setAttribute('aK', new T.Float32BufferAttribute(new Float32Array(gt.attributes.position.count).fill(1), 1));
      /* profundidad vista desde la cámara de la imagen: dice qué ve la imagen y qué queda tapado */
      const RT = new T.WebGLRenderTarget(1024, 576, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
      { const mp = new T.ShaderMaterial({ uniforms: { uPP: { value: P.position } }, side: T.DoubleSide,
          vertexShader: 'varying vec3 vL; void main(){ vL=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
          fragmentShader: 'uniform vec3 uPP; varying vec3 vL; void main(){ float v=min(distance(vL,uPP)/' + DMAX + '.,.9999)*255.; gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.); }' });
        const sc = new T.Scene(), m1 = new T.Mesh(geo, mp), m2 = new T.Mesh(gt, mp); m1.frustumCulled = m2.frustumCulled = false; sc.add(m1); sc.add(m2);
        const R = X.GLR; if (R) { const rt0 = R.getRenderTarget(), xe = R.xr.enabled, c0 = new T.Color(), a0 = R.getClearAlpha(); R.getClearColor(c0);
        R.xr.enabled = false; R.setRenderTarget(RT); R.setClearColor(0xffff00, 1); R.clear(); R.render(sc, P); R.setRenderTarget(rt0); R.setClearColor(c0, a0); R.xr.enabled = xe; } mp.dispose(); }
      const carga = (f, srgb, lista) => { const t = new T.TextureLoader().load(X.PK + 'nochevieja/' + f + (X.QV || ''), lista); if (srgb) t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = srgb ? 4 : 1; return t; };
      let uni; const tA = carga(id + '.jpg', 1, t => { if (uni) uni.uA.value = t; else tA.lista = 1; }), tB = carga(id + '-b.jpg', 1), tM = carga(id + '-m.png', 0);
      const fg = []; for (let i = 0; i < NFG; i++) { const f = (d.fuegos || [])[i]; fg.push(f ? new T.Vector4(f[0] / W, 1 - f[1] / H, f[2] / H, f[3]) : new T.Vector4(0, 0, 0, 0)); }
      uni = { uA: { value: tA.lista ? tA : tB }   /* mientras llega la imagen grande se ve la pequeña */, uB: { value: tB }, uM: { value: tM }, uD: { value: RT.texture }, uVP: { value: VP }, uPP: { value: P.position }, uFg: { value: fg }, uWH: { value: new T.Vector2(W, H) }, uVivo: { value: 1 }, uFi: { value: d.hf * PI / 360 }, uOp: { value: new T.Vector3(d.amb === undefined ? .16 : d.amb, d.plano ? 1 : 0, d.plano === 'agua' ? 2 : d.agua ? 1 : 0) }, uRD: { value: D }, uTelV: { value: .8 * (1 - d.tel / H) } };
      const VS = `attribute float aK; varying vec3 vL; varying float vK; void main(){ vL=position; vK=aK; gl_Position=projectionMatrix*viewMatrix*uDir*vec4(position,1.); }`;
      const FS = `
        uniform sampler2D uA,uB,uM,uD; uniform mat4 uVP; uniform vec3 uPP; uniform vec4 uFg[${NFG}]; uniform vec2 uWH; uniform float uVivo; uniform float uFi; uniform vec3 uOp; uniform float uRD; uniform float uTelV; varying vec3 vL; varying float vK;
        vec2 nvUV(vec3 p, out float f){ float az=atan(p.z,p.x); f=max(abs(az)-uFi,0.); if(f>0.){ float a2=uFi-abs(mod(az+uFi,4.*uFi)-2.*uFi), r=length(p.xz); p=vec3(cos(a2)*r,p.y,sin(a2)*r); } vec4 q=uVP*vec4(p,1.); return q.xy/max(q.w,.001)*.5+.5; }
        void main(){
          float tel=step(.5,vK)*step(vK,1.5), sue=step(vK,.5), vol=step(1.5,vK);
          /* fuera del abanico de la imagen, el telón (y el agua) siguen con la imagen en espejo: panorama completo alrededor */
          vec3 pl=vL; float az=atan(vL.z,vL.x), fx=max(abs(az)-uFi,0.), plg=max(tel,sue*uOp.y);
          if(plg>.5&&fx>0.){ float a2=uFi-abs(mod(az+uFi,4.*uFi)-2.*uFi), r=length(vL.xz); pl=vec3(cos(a2)*r,vL.y,sin(a2)*r); }
          vec4 q=uVP*vec4(pl,1.); vec2 uv=q.xy/max(q.w,.001)*.5+.5;
          if(plg<.5) fx=max(max(-uv.x,uv.x-1.),0.);
          vec2 u=vec2(mix(clamp(uv.x,.003,.997),uv.x,vol),mix(clamp(uv.y,.003,.997),clamp(uv.y,-uTelV,.997),sue));
          float fy=max(-uv.y,0.)*sue;   /* bajo el borde inferior, el suelo sigue en espejo (la calle o el agua continúan bajo el viajero) */
          if(sue>.5&&uOp.y<.5&&fx>.045) discard;   /* en tierra, a los lados del encuadre manda la ciudad de alrededor */
          vec3 m=texture2D(uM,u).rgb;
          u+=m.g*uVivo*(1.-vol)*vec2(sin(u.y*520.+uT*4.6)+sin(u.x*310.-uT*3.1),sin(u.x*440.+uT*3.9))*.0011;
          float lado=step(.5,plg)*step(1e-4,fx); vec3 a=lado>.5?texture2D(uB,u,sue*2.2).rgb*(1.-.55*sue)*sst(3.1416,2.8,abs(az)):texture2D(uA,u).rgb;   /* a los lados, la imagen en espejo y sin sus monumentos (no se repiten) */
          float dm=dot(texture2D(uD,u).rg,vec2(1.,1./255.))*${DMAX}., dist=distance(vL,uPP), oc=step(dm*1.06+3.,dist)*step(fx,0.)*step(fy,0.);
          vec3 b=vol>.5?texture2D(uA,u,4.5).rgb*.42:texture2D(uB,u).rgb;
          a=mix(a,b,oc);
          /* los fuegos de la imagen nacen, se abren y se apagan, cada uno a su ritmo */
          float e=uOp.x, luz=0.;
          if(m.r>.01||lado>.5)
          for(int i=0;i<${NFG};i++){ vec4 f=uFg[i]; if(f.z<=0.) continue; float tt=mod(uT+float(i)*1.93,f.w), dd=length((u-f.xy)*vec2(uWH.x/uWH.y,1.))/f.z;
            float ab=1.-exp(-tt*3.2), br=exp(-tt*1.25)*sst(0.,.07,tt);
            e+=sst(ab*1.06,ab*1.06-.14,dd)*br*sst(1.12,.82,dd)*1.75; luz+=br; }
          a*=mix(1.+.05*luz*uVivo,mix(1.,min(e,1.9),uVivo),lado>.5?max(m.r,sst(.5,.58,u.y)):m.r);
          /* destellos de cámaras y móviles entre la gente */
          vec2 ce=floor(u*uWH/3.); float hh=h21(ce+floor(uT*5.)*7.31);
          a+=m.b*uVivo*step(.9994,hh)*vec3(1.,.97,.9)*1.4;
          /* el agua es un espejo vivo: refleja el telón desde donde esté el viajero, con su oleaje (cerca no se estira la imagen) */
          float mg=max(m.g,step(1e-4,fy)*step(1.5,uOp.z));   /* bajo el borde de la imagen de una ciudad de agua, todo es agua */
          if(sue>.5&&uOp.z>.5&&mg>.2){ vec3 V=normalize(vL-uCam); float dc=distance(vL,uCam); vec2 o=vL.xz-uPP.xz;
            vec2 w1=vL.xz*.29+uT*vec2(.7,.4), w2=vL.xz*.83-uT*vec2(.6,.9), w3=vL.xz*.07+uT*vec2(.15,-.12);
            vec2 rn=(vec2(sin(w1.x+sin(w1.y*1.3)),sin(w1.y+sin(w1.x*1.7)))+.6*vec2(sin(w2.x+sin(w2.y)),sin(w2.y*1.2+sin(w2.x)))+.35*vec2(sin(w3.x+sin(w3.y)),sin(w3.y)))*vec2(.05,.05)/(1.+dc*.003);
            vec3 R=reflect(V,normalize(vec3(rn.x,1.,rn.y))); R.y=max(R.y,.012); R=normalize(R);
            float ra=dot(R.xz,R.xz), rb=dot(o,R.xz), tt=(-rb+sqrt(max(rb*rb-ra*(dot(o,o)-uRD*uRD),0.)))/max(ra,1e-5); float fr; vec2 ur=nvUV(vL+R*tt,fr);
            vec2 uc=vec2(clamp(ur.x,.003,.997),clamp(ur.y,.003,.997)); vec3 rc=(fr>0.?texture2D(uB,uc).rgb:texture2D(uA,uc,1.).rgb)*sst(1.03,.9,ur.y)*(.55+.45*exp(-fr*1.6));
            float fre=.62+.38*pow(1.-abs(V.y),3.); vec3 ag=vec3(.004,.008,.014)+rc*fre*1.15;
            a=mix(a,ag,sst(.2,.6,mg)*(1.-.75*sst(.3*uRD,.7*uRD,length(o)))); }
          /* lo que la imagen no cubre: penumbra con sus mismos colores */
          if(plg<.5){ float bd=min(min(uv.x,1.-uv.x),uv.y), den=sst(0.,.035,mix(min(uv.x,1.-uv.x),bd,1.-sue))*step(.01,q.w);
            vec3 fu=texture2D(uB,clamp(u,.003,.997),5.).rgb*.3; a=mix(fu,a,mix(den,1.,vol*.75)); a*=1.-.4*vol*sst(0.,.3,fx); }
          a*=1.-.45*sst(0.,.5,fy); a*=mix(1.,.5+.5*exp(-fx*1.6),plg);
          a*=mix(sst(1.3,1.,uv.y),.03+.97*sst(1.45,1.,uv.y),vol);   /* por encima del borde de la imagen, a oscuras */
          a=a/(1.-.22*min(a,vec3(.97)));
          float al=1.; if(tel>.5) al=sst(0.,.16,1.-uv.y);
          gl_FragColor=vec4(aPantalla(a),al);
        }`;
      const mat = hazMat(VS, FS, { uni, op: { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 } }), matT = hazMat(VS, FS, { uni, op: { side: T.DoubleSide, transparent: true, depthWrite: false } });
      const m1 = new T.Mesh(geo, mat), m2 = new T.Mesh(gt, matT); m1.frustumCulled = m2.frustumCulled = false; m1.matrixAutoUpdate = m2.matrixAutoUpdate = false; m2.renderOrder = -1; g.add(m1); g.add(m2);
      g.updateMatrixWorld(true); K.calls = g.children.length; K.tris = (K.tris || 0) + pos.length / 9 + 2;
      K.dec = { P, D, suelo, enPlanoX, altoEn, uni };
      K.alSoltar = () => { tA.dispose(); tB.dispose(); tM.dispose(); RT.dispose(); mat.dispose(); matT.dispose(); [mat, matT].forEach(m => { const i = tira.indexOf(m); if (i >= 0) tira.splice(i, 1); }); };
      return K;
    };
    /* =====================================================================================================
       EL DRAGÓN HOLOGRÁFICO · las piezas modeladas (cabeza, escamas, cresta, garras y cola) se pintan como un holograma
       de jade translúcido con cuernos, melena, bigotes y cresta de oro. Vuela con la cabeza baja para dejar libre la vista.
       ===================================================================================================== */
    const DRAGON = (() => {
      const nodo = (g, n) => { let r = null; g.scene.traverse(o => { if (o.name === n) r = o; }); return r; };
      const OK = !!(GLX['dragon/dragon-segmento.glb'] && GLX['dragon/dragon-cabeza.glb'] && GLX['dragon/dragon-cresta.glb']);
      const uH = { uVis: { value: 1 }, uOro: { value: 0 } };
      const VS = `
        varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vO;
        void main(){
          #ifdef USE_INSTANCING
            mat4 mm=modelMatrix*instanceMatrix;
          #else
            mat4 mm=modelMatrix;
          #endif
          vec4 w=mm*vec4(position,1.); vN=normalize(mat3(mm)*normal); vV=normalize(cameraPosition-w.xyz); vO=(uInv*w).xyz;
          #ifdef USE_COLOR
            vC=color.rgb;
          #else
            vC=vec3(1.,.1,.1);
          #endif
          vec4 mv=vec4(position,1.);
          #ifdef USE_INSTANCING
            mv=instanceMatrix*mv;
          #endif
          mv=modelViewMatrix*mv; gl_Position=projectionMatrix*mv;   /* mismo cálculo que la pasada de profundidad */
        }`;
      const FS = `
        uniform float uVis; uniform float uOro; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vO;
        void main(){
          vec3 n=normalize(vN); float nv=abs(dot(n,normalize(vV))), fr=pow(1.-nv,2.2);
          float oro=uOro<0.?0.:max(uOro,sst(.3,.55,vC.g/(vC.r+.02)));
          float barr=.72+.28*sin(vO.y*26.-uT*5.), onda=sst(.86,1.,sin(vO.y*.9-uT*2.2+vO.x*.15))*.6, lat=.9+.1*sin(uT*1.9+vO.x*.21+vO.z*.17);
          float chis=step(.992,h21(floor(vO.xz*3.)+floor(uT*7.)))*2.;
          float esc=.5+.5*dot(vC,vec3(.33));   /* el relieve pintado de las escamas modula la luz */
          vec3 jade=mix(vec3(.0,.3,.13),vec3(.03,.7,.3),fr)*(.035+.07*esc+.62*fr+onda*.16+chis*fr)*barr;
          vec3 dor=mix(vec3(.8,.4,.04),vec3(1.,.8,.3),fr)*(.14+.8*fr+onda*.2)*mix(1.,barr,.5);
          vec3 col=mix(jade,dor,max(oro,.3*sst(.55,.95,esc)))*lat*uVis;   /* el canto de cada escama, en oro */
          gl_FragColor=vec4(aPantalla(col+destellos(vO,n)*.006*uVis),1.);
        }`;
      /* una sola pasada: suma de luz que además escribe profundidad (no se ve el interior y cuesta la mitad de triángulos) */
      const mk = (oro, inst) => hazMat(VS, FS, { uni: { uVis: uH.uVis, uOro: { value: oro } }, op: { vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: true } });
      const HOLO = mk(0), HJADE = mk(-1), HORO = mk(1);
      const grupo = new T.Group(); grupo.visible = false; z.g.add(grupo);
      const doble = (m, mat) => { m.material = mat; m.renderOrder = 10; m.frustumCulled = false; return m; };
      /* normales suaves: se promedian las de los vértices que comparten sitio (el holograma no debe verse facetado) */
      const suaviza = g => { if (!g || g._suave) return g; g._suave = 1; const P = g.attributes.position, N = g.attributes.normal; if (!P || !N) return g; const M = new Map();
        for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 400) + '_' + Math.round(P.getY(i) * 400) + '_' + Math.round(P.getZ(i) * 400); let a = M.get(k); if (!a) M.set(k, a = [0, 0, 0]); a[0] += N.getX(i); a[1] += N.getY(i); a[2] += N.getZ(i); }
        for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 400) + '_' + Math.round(P.getY(i) * 400) + '_' + Math.round(P.getZ(i) * 400), a = M.get(k), l = Math.hypot(a[0], a[1], a[2]) || 1; N.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
        N.needsUpdate = true; return g; };
      if (OK) Object.keys(GLX).forEach(k => { if (/^dragon\//.test(k) && GLX[k] && GLX[k].scene) GLX[k].scene.traverse(o => { if (o.isMesh) suaviza(o.geometry); }); });
      const NS = 60, SP = 1.5, KR = 9, ADV = 13.5, DY = 2.95;
      const radio = k => { const q = k / (NS - 1); return q < .07 ? mz(1.2, 1.65, q / .07) : q < .5 ? mz(1.65, 2.1, (q - .07) / .43) : mz(2.1, .22, ss(.5, 1, q)); };
      let cuerpo, puas, cabeza, mandi = null, bigote = [], garras = [], cola = null;
      if (OK) {
        cuerpo = new T.InstancedMesh(nodo(GLX['dragon/dragon-segmento.glb'], 'segmento').geometry, HJADE, NS); grupo.add(cuerpo); doble(cuerpo, HJADE);
        puas = new T.InstancedMesh(nodo(GLX['dragon/dragon-cresta.glb'], 'cresta').geometry, HORO, NS); grupo.add(puas); doble(puas, HORO);
        cabeza = GLX['dragon/dragon-cabeza.glb'].scene; const ms = []; cabeza.traverse(o => { if (o.isMesh) ms.push(o); if (o.name === 'mandibula') mandi = o; });
        ms.forEach(o => doble(o, /^ojo/.test(o.name) ? HORO : HOLO)); grupo.add(cabeza);
        bigote = ['bigote_i', 'bigote_d'].map(n => { const e = nodo(GLX['dragon/dragon-cabeza.glb'], n), sg = e && e.position.x < 0 ? -1 : 1, g = new T.Group(); if (e) g.position.copy(e.position); g.scale.setScalar(1.25);
          const tb = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0, 0, 0), V3(sg * 1.6, .2, 1.8), V3(sg * 3.4, -.9, 2.6), V3(sg * 5.4, -2.2, 1.6), V3(sg * 6.6, -2.0, -.4)]), 32, .09, 7), HORO);
          tb.renderOrder = 10; tb.frustumCulled = false; g.add(tb); cabeza.add(g); tira.push(tb.geometry); return g; });
        if (GLX['dragon/dragon-garra.glb']) for (let i = 0; i < 4; i++) { const g = GLX['dragon/dragon-garra.glb'].scene.clone(true); g.traverse(o => { if (o.isMesh) doble(o, HOLO); }); grupo.add(g); garras.push(g); }
        if (GLX['dragon/dragon-cola.glb']) { cola = GLX['dragon/dragon-cola.glb'].scene; cola.traverse(o => { if (o.isMesh) doble(o, HORO); }); grupo.add(cola); }
      }
      /* montura magnética: plato de anclaje sobre el lomo y anillos de campo bajo la olla */
      const montura = new T.Group(); grupo.add(montura);
      { const G = Geo(); G.torno([[0, -.3], [1.0, -.3], [1.18, -.2], [1.24, -.04], [1.14, .1], [.9, .16], [0, .16]], 64, null, hexL(0x1a1c22), [0, 0, 1, .4]);
        G.toro(1.2, .05, { r: [PI / 2, 0, 0], p: [0, -.02, 0] }, hexL(0xffc850), [1.4, 0, 1, 0], 10, 72);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; G.esf(.06, { p: [Math.cos(a) * 1.02, .15, Math.sin(a) * 1.02] }, hexL(0x7fe8ff), [2.2, 0, 1, 0], 10, 8); }
        const m = G.malla(MAT_MON); m.frustumCulled = false; montura.add(m); }
      const anillos = [0, 1, 2].map(i => { const G = Geo(); G.toro(1.35 + i * .22, .03, { r: [PI / 2, 0, 0] }, i % 2 ? hexL(0xc060ff) : hexL(0x60e8ff), [1, 0, 1, 0], 6, 64); const m = G.malla(MAT_LUZ); m.matrixAutoUpdate = true; m.frustumCulled = false; m.renderOrder = 11; montura.add(m); return m; });
      const ps = Array.from({ length: NS }, () => V3(0, 0, 0)), hist = [], pool = [], Mx = new T.Matrix4(), Vf = V3(0, 0, 0), Vs = V3(0, 0, 0), Vu = V3(0, 0, 0), UP = V3(0, 1, 0), Pq = V3(0, 0, 0), hd = V3(0, 0, 0), A1 = V3(0, 0, 0), A2 = V3(0, 0, 0), A3 = V3(0, 0, 0), A4 = V3(0, 0, 0), OFF = V3(0, 0, 0);
      const empuja = p => { const n = hist.length; if (n && hist[n - 1].distanceToSquared(p) <= .09) hist[n - 1].copy(p); else { const v = pool.pop() || V3(0, 0, 0); hist.push(v.copy(p)); if (hist.length > 1200) pool.push(...hist.splice(0, 100)); } };
      /* siembra el rastro con una lista de puntos (de la cola a la cabeza) */
      const siembra = pts => { pool.push(...hist.splice(0, hist.length)); pts.forEach(p => { const v = pool.pop() || V3(0, 0, 0); hist.push(v.copy(p)); }); };
      let pendiente = true, acople = 1, vis = 1;
      const api = {
        OK, NS, SP, KR, ADV, DY, OFF, grupo, siembra, hist, empuja,
        salta() { pendiente = true; },
        acopla(k) { acople = k; }, visible(k) { vis = k; },
        /* cabeza: por delante del viajero sobre la curva de la ciudad, hundida para no tapar la vista */
        cabezaEn(f, o) {
          const i = FASE.ciu || 0, d = DEFS[i], u = FASE.u || 0, s = u * d.largo + ADV;
          if (s <= d.largo) d.curva.getPointAt(s / d.largo, o); else { d.curva.getPointAt(1, o); d.curva.getTangentAt(1, Pq); o.addScaledVector(Pq, s - d.largo); }
          o.y -= DY + .55; return o;
        },
        tic(f, dv, t) {
          if (!OK) return; const enVuelo = f >= T_EMB; if (enVuelo) vis = 1;
          grupo.visible = true; uH.uVis.value = vis * (.92 + .08 * Math.sin(t * 13) * Math.sin(t * 2.3));
          if (enVuelo) {
            api.cabezaEn(f, hd);
            if (pendiente) { pendiente = false; const d = DEFS[FASE.ciu || 0], tg = d.curva.getTangentAt(cl(FASE.u || 0, 0, 1), V3(0, 0, 0)), L = []; for (let q = 118; q >= 0; q -= .6) L.push(hd.clone().addScaledVector(tg, -q)); siembra(L); OFF.set(0, 0, 0); }
            empuja(hd);
          }
          /* reparte el cuerpo por el rastro */
          const last = hist.length - 1; if (last < 2) return; ps[0].copy(hist[last]); let kk = 1, d0 = 0;
          for (let i = last; i > 0 && kk < NS; i--) { const a = hist[i], b = hist[i - 1], d = a.distanceTo(b); while (kk < NS && d0 + d >= kk * SP) { ps[kk].lerpVectors(a, b, (kk * SP - d0) / d); kk++; } d0 += d; }
          for (; kk < NS; kk++) ps[kk].copy(ps[kk - 1]);
          if (enVuelo) for (let k = 0; k < KR; k++) { const q = (KR - k) / KR; ps[k].y -= 2.8 * q * Math.sqrt(q); }   /* el cuello se hunde por delante: la vista queda libre */
          const w0 = t * 2.6, amp = enVuelo ? (RM ? .8 : 2.6) : .25;
          for (let k = 0; k < NS; k++) {
            const kp = ps[Math.max(0, k - 1)], kn = ps[Math.min(NS - 1, k + 1)];
            Vf.subVectors(kp, kn); if (Vf.lengthSq() < 1e-4) Vf.set(1, 0, 0); Vf.normalize();
            Vs.crossVectors(UP, Vf); if (Vs.lengthSq() < 1e-4) Vs.set(0, 0, 1); Vs.normalize(); Vu.crossVectors(Vf, Vs);
            const am = amp * ss(0, 7, Math.abs(k - KR)) * (k < KR ? .45 : 1), lat = Math.sin(w0 - k * .42) * am, alt = Math.sin(w0 * .8 - k * .33 + 1) * am * .45;
            Pq.copy(ps[k]).addScaledVector(Vs, lat).addScaledVector(Vu, alt).add(OFF); ps[k].copy(Pq);
            const r = radio(k);
            const est = Math.max(1, kp.distanceTo(kn) / (2 * SP)); Mx.makeBasis(A1.copy(Vs).multiplyScalar(r), A2.copy(Vu).multiplyScalar(r), A3.copy(Vf).multiplyScalar(SP * 1.25 * est)); Mx.setPosition(Pq); cuerpo.setMatrixAt(k, Mx);
            Mx.makeBasis(A1.copy(Vs).multiplyScalar(r * .45), A2.copy(Vu).multiplyScalar(r * (k % 2 ? .85 : .65)), A3.copy(Vf).multiplyScalar(SP * 1.05)); Mx.setPosition(A4.copy(Pq).addScaledVector(Vu, r * .88)); puas.setMatrixAt(k, Mx);
            if (k === 14 || k === 44) [-1, 1].forEach((sg, j) => { const g = garras[(k === 14 ? 0 : 2) + j]; if (!g) return; Mx.makeBasis(A1.copy(Vs).multiplyScalar(sg), Vu, A3.copy(Vf).multiplyScalar(1)); g.quaternion.setFromRotationMatrix(Mx.makeBasis(Vs, Vu, Vf));
              g.scale.set(sg * 1.5, 1.5, 1.5); g.position.copy(Pq).addScaledVector(Vs, sg * r * .8).addScaledVector(Vu, -r * .55); g.rotation.z += sg * (.5 + .2 * Math.sin(t * 2 + k)); });
            if (k === NS - 1 && cola) { cola.quaternion.setFromRotationMatrix(Mx.makeBasis(Vs, Vu, Vf)); cola.position.copy(Pq); cola.scale.setScalar(.9); }
          }
          cuerpo.instanceMatrix.needsUpdate = true; puas.instanceMatrix.needsUpdate = true;
          /* cabeza: delante, mirando a donde vuela; mandíbula y bigotes vivos */
          Vf.subVectors(ps[0], ps[3]).normalize(); Vs.crossVectors(UP, Vf).normalize(); Vu.crossVectors(Vf, Vs); Mx.makeBasis(Vs, Vu, Vf); cabeza.quaternion.setFromRotationMatrix(Mx);
          cabeza.scale.setScalar(1.05); cabeza.position.copy(ps[0]).addScaledVector(Vf, 1.2);
          if (mandi) mandi.rotation.x = .08 + .07 * Math.sin(t * 2.1);
          const bb = Math.sin(t * 2.4); bigote.forEach((g, i) => { g.rotation.y = bb * .2 * (i ? 1 : -1); g.rotation.z = Math.sin(t * 3 + i) * .12; });
          /* montura bajo la olla */
          const k9 = ps[KR]; montura.position.set(k9.x, k9.y + radio(KR) * .92, k9.z); montura.rotation.y = -LOC.h + PI / 2;
          anillos.forEach((a, i) => { a.position.y = .5 + i * .22 + (1 - acople) * (1.2 + i * .5); a.rotation.y = t * (1.5 + i) * (i % 2 ? -1 : 1); a.scale.setScalar(1 + .06 * Math.sin(t * 5 + i * 2)); a.visible = acople > .02; });
          /* estela de chispas de jade */
          if (enVuelo && !RM && rnd() < .5) { const q = ps[2 + Math.floor(rnd() * 40)]; PIRO.pon(q.x + (rnd() - .5) * 3, q.y + (rnd() - .5) * 3, q.z + (rnd() - .5) * 3, (rnd() - .5) * 2, rnd() * 2, (rnd() - .5) * 2, UNI.uT.value, 1.2, 1, -1, rnd() < .7 ? [.2, 1, .6] : [1, .8, .3], .5, 2, 1, 0); }
        }
      };
      return api;
    })();
    /* =====================================================================================================
       EMBARQUE EN TRES FASES · terraza del dragón. 1) El dragón descansa en su lecho ceremonial mientras la olla sube
       por el foso. 2) El elevador hidráulico oculto la alza hasta la altura del lomo y el dragón se desliza debajo.
       3) Acople magnético sobre la montura dorsal (golpe neumático) y despegue hacia el primer portal.
       ===================================================================================================== */
    const EMBARQUE = (() => {
      const dur = 26, T1 = 7, T2 = 13, T3 = 15.3, T4 = 16.5, Y_FOSO = -6.5, Y_SUELO = 1.38, Y_ALTO = 5.95, Y_LOMO = 5.6, LADO = 5;
      const def = { id: 'emb', sem: 3, todoTierra: true, R: 600, suelo: { suelo: [.006, .007, .012], paso: 9999 },
        amb: { hor: [.13, .06, .11], top: [.003, .004, .016], nie: [.008, .006, .02, .0009], far: [1, .55, .25], luna: 1 } };
      let K = null, columna = null, tapa = null, sonado = 0;
      const Xd = t => 150 * Math.pow(cl((t - T4) / (dur - T4), 0, 1), 2.2), Yd = x => Y_LOMO + 72 * ss(16, 165, x);
      const construye = () => {
        K = nuevaCiudad(def); const G = K.SECO, r = K.r, piedra = hexL(0x8a8490), laca = hexL(0xa01c14), oro = hexL(0xc89030), FL = [0, 0, 1, .22];
        /* terraza: losa anular con el foso en el centro, escalones y balaustrada */
        G.torno([[2.75, 0], [40, 0], [40, -1.2], [42, -1.2], [42, -3]], 96, null, piedra, [0, 8, 2.2, .3]);
        for (let i = 0; i < 6; i++) G.toro(6 + i * 6.5, .1, { r: [PI / 2, 0, 0], p: [0, .03, 0] }, hexL(0x2a2830), [0, 0, 1, .1], 4, 96);
        K.MON2.cil(2.75, 2.75, 9, 40, { p: [0, -4.5, 0] }, hexL(0x2a2c36), [0, 0, 1, .12], true);
        for (let i = 0; i < 5; i++) K.MON2.toro(2.7, .06, { r: [PI / 2, 0, 0], p: [0, -1 - i * 1.7, 0] }, i % 2 ? hexL(0xc060ff) : hexL(0x60e8ff), [2, 0, 1, 0], 6, 48);
        G.toro(2.95, .12, { r: [PI / 2, 0, 0], p: [0, .06, 0] }, oro, [.1, 0, 1, .4], 8, 64);
        for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; G.cil(.14, .18, 1.1, 8, { p: [Math.cos(a) * 39.4, .55, Math.sin(a) * 39.4] }, piedra, FL); }
        G.toro(39.4, .13, { r: [PI / 2, 0, 0], p: [0, 1.15, 0] }, piedra, FL, 6, 96);
        /* lecho ceremonial: tarima de laca roja con cenefa de oro, cojín y faroles */
        const lx = -10, lz = 9 + LADO;
        G.torno([[0, .55], [12.6, .55], [13.2, .35], [13.6, 0]], 72, { p: [lx, 0, lz] }, laca, [0, 0, 1, .34]);
        G.toro(12.9, .14, { r: [PI / 2, 0, 0], p: [lx, .5, lz] }, oro, [.15, 0, 1, .4], 8, 96); G.toro(9, .08, { r: [PI / 2, 0, 0], p: [lx, .58, lz] }, oro, [.15, 0, 1, .4], 6, 96);
        G.caja(26, .55, 4.6, { p: [2, .28, LADO] }, laca, [0, 0, 1, .34]); G.caja(26.3, .06, 4.9, { p: [2, .56, LADO] }, oro, [.1, 0, 1, .35]);
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = lx + Math.cos(a) * 15.5, zz = lz + Math.sin(a) * 15.5; if (Math.hypot(x, zz) < 6 || (x > -8 && Math.abs(zz) < 4)) continue;
          G.cil(.32, .4, 6.2, 12, { p: [x, 3.1, zz] }, laca, [0, 0, 1, .4]); G.cil(.6, .34, .5, 12, { p: [x, 6.4, zz] }, oro, [.5, 0, 1, .5]);
          G.esf(.62, { p: [x, 5.1, zz + .9], s: [1, 1.25, 1] }, hexL(0xff5a20), [2.2, 0, 1, 0], 14, 10); K.brillo(x, 5.1, zz + .9, [1, .45, .15], 5, .25); }
        /* arco de salida: dos pilares y tres vigas con tejadillo */
        [-1, 1].forEach(s2 => { G.cil(1, 1.15, 23, 16, { p: [52, 11.5, s2 * 11] }, laca, [0, 0, 1, .4]); G.caja(2.8, 1, 2.8, { p: [52, .5, s2 * 11] }, piedra, FL); K.brillo(52, 4, s2 * 9.4, [1, .5, .2], 6, .2); });
        G.caja(2, 1.6, 30, { p: [52, 22, 0] }, laca, [0, 0, 1, .4]); G.caja(1.6, 1.2, 26, { p: [52, 18.6, 0] }, oro, [.6, 0, 1, .5]);
        G.caja(4.6, .5, 34, { p: [52, 23.4, 0] }, hexL(0x1c3a34), [0, 0, 1, .3]); G.caja(3, .5, 37, { p: [52, 24, 0] }, hexL(0x1c3a34), [0, 0, 1, .3]);
        for (let i = -4; i <= 4; i++) { G.esf(.5, { p: [51, 17.2, i * 2.6], s: [1, 1.25, 1] }, hexL(0xff5a20), [2.2, 0, 1, 0], 12, 8); K.brillo(51, 17.2, i * 2.6, [1, .45, .15], 4, .3); }
        /* más allá: valle con las luces de una ciudad lejana y montes */
        const mon = (x, zz) => { const d = Math.hypot(x, zz); return -60 + 150 * ss(260, 560, d) * (.6 + .4 * Math.sin(Math.atan2(zz, x) * 5 + 1) * Math.sin(Math.atan2(zz, x) * 3)); };
        K.monte(-600, -600, 600, 600, 40, 40, (x, zz) => Math.hypot(x, zz) < 48 ? -3 : mon(x, zz), hexL(0x0a1014), 0);
        for (let i = 0; i < 1500; i++) { const a = r(0, TAU), d = r(70, 420), x = Math.cos(a) * d, zz = Math.sin(a) * d; K.brillo(x, mon(x, zz) + 2, zz, r() < .75 ? [1, .65, .3] : [.7, .85, 1], r(1.5, 3.2), r() < .1 ? .5 : 0); }
        /* columna telescópica del elevador (oculta en el foso hasta que sube) y tapa de iris */
        const Cg = Geo(); Cg.cil(.5, .62, 1, 20, { p: [0, -.5, 0] }, hexL(0x9aa2ae), [0, 0, 1, .5]); Cg.cil(.95, .95, .22, 24, { p: [0, -.11, 0] }, hexL(0x30343c), [0, 0, 1, .4]);
        columna = K.suelta(Cg);
        const Tg = Geo(); Tg.cil(2.78, 2.78, .12, 40, { p: [0, -.08, 0] }, hexL(0x2a2c36), [0, 0, 1, .25]); Tg.toro(1.4, .05, { r: [PI / 2, 0, 0], p: [0, 0, 0] }, hexL(0x60e8ff), [1.6, 0, 1, 0], 6, 48); tapa = K.suelta(Tg);
        K.cierra(); return K;
      };
      /* rastro del dragón en reposo, de la cola a la cabeza (ya en la posición de acople; en reposo se aparta LADO metros) */
      const reposo = () => {
        const L = [], yb = Y_LOMO - DRAGON.DY, cx = -10, cz = 9;
        for (let s = 86; s >= 0; s -= .6) { const k = s / 86, rr = mz(9, 3.2, k), th = -PI / 2 - s / mz(9, 5, k * .6); L.push(V3(cx + Math.cos(th) * rr, yb - .25 * k, cz + Math.sin(th) * rr)); }
        for (let x = -10 + .6; x <= DRAGON.ADV; x += .6) L.push(V3(x, yb - (x > 6 ? .55 * ss(6, DRAGON.ADV, x) : 0), 0));
        return L;
      };
      let sembrado = -1;
      const api = {
        dur, def,
        pon(f, t) {
          const sube = t < T1 ? mz(Y_FOSO, Y_SUELO, ss(0, T1, t)) : t < T2 ? mz(Y_SUELO, Y_ALTO, ss(T1, T2, t)) : mz(Y_ALTO, Y_LOMO, ss(T2 + 1.4, T3, t));
          const x = Xd(t); f.x = x; f.z = 0; f.y = t < T4 ? sube : Yd(x);
          const hh = .5 * ss(5, 8.5, t) * (1 - ss(12.5, 15, t)), pp = t < T4 ? .3 * (1 - ss(2, 7, t)) : Math.atan2(Yd(x + 6) - Yd(x), 6) * .75;
          f.h = hh; f.p = pp; f.v = (Xd(t + .1) - x) / .1; f._ci = -1;
        },
        tic(f, dv, corre) {
          const en = f < dur; if (K) K.g.visible = en; if (!en) { if (K && f > dur + 3) { z.g.remove(K.g); K.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); K = null; sembrado = -1; } return; }
          if (!K) construye();
          if (activa !== -2) { activa = -2; Object.keys(VIVAS).forEach(k => { VIVAS[k].K.g.visible = false; }); const a = def.amb;
            UNI.uHor.value.fromArray(a.hor); UNI.uTop.value.fromArray(a.top); UNI.uNie.value.fromArray(a.nie); UNI.uFar.value.fromArray(a.far); MAT_CIELO.uniforms.uLuna.value = 1; UNI.uCen.value.set(.05, .06, .1); PIRO.limpia(); HUMO.limpia(); apagaLuces(); K.reloj = {}; sonado = 0; sembrado = -1; }
          if (sembrado < 0 || f < sembrado) { DRAGON.siembra(reposo()); }
          sembrado = f;
          /* el dragón se materializa, se desliza bajo la olla y, tras el acople, despega */
          DRAGON.visible(ss(2.2, 5.5, f)); DRAGON.OFF.set(0, -.12 * (1 - ss(10.5, 14, f)), LADO * (1 - ss(10.5, 14, f))); DRAGON.acopla(ss(T3 - .5, T3 + .25, f));
          if (f >= T4) { const x = Xd(f) + DRAGON.ADV; DRAGON.OFF.set(0, 0, 0); DRAGON.empuja(V3(x, Yd(x) - DRAGON.DY - .55, 0)); }
          const yb = LOC.y - 1.38, ret = ss(T3 + .2, T3 + 2, f);
          columna.position.set(0, mz(yb, -9, ret), 0); columna.scale.set(1, Math.max(.01, mz(yb + 9, .01, ret)), 1); columna.visible = f < T3 + 2.1;
          tapa.visible = f > T3 + 1.4; tapa.position.y = 0;
          K.VIVOS.forEach(q => q(f, dv));
          if (!corre) return;
          const S = SN();
          if (S) { if (sonado < 1 && f > .3) { sonado = 1; if (S.hidraulico) S.hidraulico(6.5); } if (sonado < 2 && f > T1) { sonado = 2; if (S.hidraulico) S.hidraulico(5.8); }
            if (sonado < 3 && f > T3) { sonado = 3; if (S.acople) S.acople(); } if (sonado < 4 && f > T4 + .4) { sonado = 4; if (S.silbido) S.silbido(0); } }
          if (f > T3 && f < T3 + .12) { for (let i = 0; i < 26; i++) { const a = rnd() * TAU; PIRO.pon(Math.cos(a) * 1.8, LOC.y - 1.5, Math.sin(a) * 1.8, Math.cos(a) * 7, rnd() * 2, Math.sin(a) * 7, UNI.uT.value, .8, 3, 0, rnd() < .5 ? [.4, .9, 1] : [.8, .4, 1], .35, 2, 3, .02); } destello(0, LOC.y - 1.4, 0, [.5, .8, 1], 1.2, .9); }
          /* fuegos lejanos sobre el valle y, al despegar, una salva que abre camino */
          cada(K, 'lejos', () => 1.1 + rnd() * .9, () => { const a = rnd() * TAU, d = 150 + rnd() * 170; PIRO.cohete(elige(['peonia', 'crisantemo', 'sauce', 'anillo']), Math.cos(a) * d, -30, Math.sin(a) * d, Math.cos(a) * d, 70 + rnd() * 80, Math.sin(a) * d, tonoJS(rnd()), 1.8 + rnd(), { mudo: rnd() < .5 }); });
          if (f > T4 + 2) cada(K, 'salva', .5, () => { const x = LOC.x + 150 + rnd() * 80, s2 = rnd() < .5 ? -1 : 1; PIRO.carcasa(elige(['peonia', 'crisantemo', 'doble']), x, LOC.y + 20 + rnd() * 60, s2 * (50 + rnd() * 60), elige([[1, .75, .25], [.3, 1, .6], [1, .25, .2]]), 2 + rnd()); });
        }
      };
      return api;
    })();
    /* =====================================================================================================
       PIEZAS COMUNES · norias, barcos, puentes colgantes y celosías que usan varias ciudades.
       ===================================================================================================== */
    const PZ = {
      /* noria: soportes fijos y rueda que gira (eje a lo largo de ry) */
      noria(K, x, zz, R, ry, c1, c2, vel, nc) {
        const G = K.MON, co = Math.cos(ry), si = Math.sin(ry), at = (lx, y, lz) => [x + lx * co + lz * si, y, zz - lx * si + lz * co];
        [-1, 1].forEach(s => [-1, 1].forEach(t => G.tubo([at(t * R * .5, 0, s * R * .16), at(0, R + 4, s * R * .05)], R * .022, 1, 6, null, hexL(0xe8f0ff), [.9, 0, 1, .4])));
        const W = Geo(), n = nc || 24; W.toro(R, R * .014, null, c1, [2.2, 5, 1.6, 0], 6, 72); W.toro(R * .93, R * .01, null, c2, [2, 0, 1, 0], 6, 72); W.cil(R * .05, R * .05, R * .12, 12, { r: [PI / 2, 0, 0] }, c1, [1.6, 0, 1, 0]);
        for (let i = 0; i < n; i++) { const a = i / n * TAU; W.caja(R * .008, R, R * .008, { p: [Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0], r: [0, 0, a - PI / 2] }, c1, [1.5, 5, 1.2, 0]);
          W.esf(R * .026, { p: [Math.cos(a) * R * 1.035, Math.sin(a) * R * 1.035, 0], s: [1.5, 1, 1] }, hexL(0xcfe4ff), [1.1, 0, 1, 0], 10, 8); }
        const m = K.suelta(W, true); m.position.set(x, R + 4, zz); m.rotation.y = -ry; K.vivo(t => { m.rotation.z = t * (vel || .06); });
        return { x, y: R + 4, z: zz, R, co, si };
      },
      /* barco de paseo iluminado */
      barco(K, x, zz, ry, L, casco, guirnalda) {
        const G = K.MON, co = Math.cos(ry), si = Math.sin(ry), at = (lx, y, lz) => [x + lx * co + lz * si, y, zz - lx * si + lz * co];
        G.caja(L, 2.4, L * .24, { p: at(0, .8, 0), r: [0, ry, 0] }, casco || hexL(0x1c2a3a), [0, 0, 1, .5]);
        G.caja(L * .8, 2.6, L * .2, { p: at(0, 3.2, 0), r: [0, ry, 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]);
        G.caja(L * .5, 2.2, L * .17, { p: at(-L * .05, 5.6, 0), r: [0, ry, 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]);
        for (let k = -3; k <= 3; k++) K.brillo(...at(k * L / 7, 7.4, 0), guirnalda || tonoJS(K.r()), 1.5, .3);
      },
      /* barcaza de fuegos con sus morteros y luces de posición */
      barcaza(K, x, zz) {
        const G = K.MON; G.caja(34, 2.2, 11, { p: [x, .9, zz] }, hexL(0x2a3038), [0, 0, 1, .3]);
        for (let i = -3; i <= 3; i++) G.cil(.6, .6, 2.2, 8, { p: [x + i * 4, 3, zz] }, hexL(0x3a3a3a), [0, 0, 1, .4]);
        K.brillo(x - 16, 3, zz, [1, .2, .1], 2, .6); K.brillo(x + 16, 3, zz, [.2, 1, .3], 2, .6);
      },
      /* celosía entre dos cordones: lista de puntos a[] y b[] (misma longitud) unidos con montantes y diagonales */
      celosia(G, a, b, r, c, l) {
        for (let i = 0; i < a.length; i++) { G.tubo([a[i], b[i]], r * .8, 1, 5, null, c, l);
          if (i) { G.tubo([a[i - 1], a[i]], r, 1, 5, null, c, l); G.tubo([b[i - 1], b[i]], r, 1, 5, null, c, l); G.tubo([i % 2 ? a[i - 1] : b[i - 1], i % 2 ? b[i] : a[i]], r * .7, 1, 5, null, c, l); } }
      },
      /* hilera de puntos de luz entre dos puntos */
      hilera(K, p, q, n, c, tam, parp) { for (let i = 0; i <= n; i++) { const k = i / n; K.brillo(mz(p[0], q[0], k), mz(p[1], q[1], k), mz(p[2], q[2], k), typeof c === 'function' ? c(k, i) : c, tam, parp || 0); } }
    };
    /* =====================================================================================================
       1–8 · LAS OCHO CIUDADES EN DECORADO. Cada una es su imagen proyectada sobre volúmenes sencillos (suelo,
       telón redondo, cajas, muros y recortes: 34-decorado-datos.js y 35-decorado.js). El dragón entra junto al
       punto de vista de la imagen y avanza despacio, balanceándose, mientras los fuegos vivos estallan delante
       del telón. En Madrid suenan las doce campanadas, cada una con su salva.
       ===================================================================================================== */
    const NV_TIPOS = ['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'palma', 'destellos'];
    const NV_SHOW = function (K, t, dt) {
      const P = this.paleta, f = this.fu, fin = t > this.dur - 9;
      cada(K, 'alto', () => fin ? f.cad * .45 : f.cad, () => { const a = (rnd() - .5) * f.ab, d = f.d0 + rnd() * (f.d1 - f.d0), x = Math.cos(a) * d, zz = Math.sin(a) * d;
        PIRO.cohete(elige(NV_TIPOS), x, f.y0, zz, x + (rnd() - .5) * 30, f.y1 + rnd() * f.dy, zz + (rnd() - .5) * 30, elige(P), f.k * (.8 + rnd() * .5), { c2: elige(P) }); });
    };
    const NV_DEC = o => CIUDAD(Object.assign({ decorado: true, todoTierra: true, R: 1400, margen: 8, suelo: { especial: [.03, .028, .026], paso: 24 }, pasos: [K => K.cierra(), K => DECORADO(K, o.id)], show: NV_SHOW }, o));
    const NV_AMB = (hor, far) => ({ hor: hor.map(v => v * .45), top: [.001, .0015, .004], nie: [.004, .005, .009, .0002], far, luna: 0, cen: [.008, .008, .01] });

    NV_DEC({ id: 'hk', n: { es: 'HONG KONG', en: 'HONG KONG', ca: 'HONG KONG' }, s: 'Sun nin faai lok', dur: 34, sem: 11, amb: NV_AMB([.014, .012, .022], [1, .66, .34]),
      camino: [[4, 27, 0], [30, 26, 4], [58, 24.5, -4], [86, 23, 3], [112, 22, 0], [130, 21.5, -1]],
      paleta: [[1, .2, .15], [1, .82, .3], [1, 1, .95], [1, .4, .8], [.35, .6, 1], [.3, 1, .6]], fu: { cad: 1.1, ab: 1.5, d0: 420, d1: 760, y0: 4, y1: 150, dy: 150, k: 4.2 } });

    NV_DEC({ id: 'syd', n: { es: 'SÍDNEY', en: 'SYDNEY', ca: 'SYDNEY' }, s: 'Happy New Year', dur: 38, sem: 23, amb: NV_AMB([.014, .012, .022], [1, .7, .4]),
      camino: [[4, 27, 0], [28, 26.5, -3], [56, 26, -1], [80, 25.5, -6], [100, 25, -10], [112, 25, -12]],
      paleta: [[1, .82, .3], [1, 1, .95], [.35, .6, 1], [1, .4, .8], [.3, 1, .6], [1, .3, .2]], fu: { cad: 1.1, ab: 1.4, d0: 420, d1: 760, y0: 4, y1: 170, dy: 150, k: 4.2 } });

    NV_DEC({ id: 'tok', n: { es: 'TOKIO', en: 'TOKYO', ca: 'TÒQUIO' }, s: 'Akemashite omedetō', dur: 34, sem: 31, amb: NV_AMB([.016, .01, .024], [1, .66, .5]),
      camino: [[4, 27, 0], [30, 26, -4], [58, 25, 4], [86, 24, -3], [112, 23, 0], [130, 22.5, 1]],
      paleta: [[1, .4, .8], [.7, .4, 1], [1, 1, .95], [.35, .6, 1], [1, .82, .3], [1, .2, .3]], fu: { cad: 1.1, ab: 1.5, d0: 480, d1: 900, y0: 4, y1: 170, dy: 170, k: 4.8 } });

    NV_DEC({ id: 'dub', n: { es: 'DUBÁI', en: 'DUBAI', ca: 'DUBAI' }, s: 'Sana saeida', dur: 36, sem: 43, amb: NV_AMB([.016, .013, .014], [1, .72, .36]),
      camino: [[4, 63, 0], [24, 62, 3], [46, 60.5, -3], [68, 59, 3], [88, 58, 0], [102, 57.5, -1]],
      paleta: [[1, .82, .3], [1, 1, .95], [1, .55, .2], [.35, .6, 1], [.3, 1, .6], [1, .3, .7]], fu: { cad: 1.1, ab: 1.5, d0: 430, d1: 800, y0: 20, y1: 210, dy: 190, k: 4.6 } });

    NV_DEC({ id: 'lon', n: { es: 'LONDRES', en: 'LONDON', ca: 'LONDRES' }, s: 'Happy New Year', dur: 34, sem: 53, amb: NV_AMB([.014, .012, .016], [1, .68, .36]),
      camino: [[4, 46, 0], [28, 45, 4], [54, 43.5, -4], [80, 42, 3], [104, 41, 0], [120, 40.5, -1]],
      paleta: [[1, .2, .15], [1, 1, .95], [.3, .45, 1], [1, .82, .3], [1, .4, .8], [.3, 1, .6]], fu: { cad: 1.1, ab: 1.5, d0: 430, d1: 780, y0: 4, y1: 180, dy: 160, k: 4.4 } });

    NV_DEC({ id: 'rio', n: { es: 'RÍO DE JANEIRO', en: 'RIO DE JANEIRO', ca: 'RIO DE JANEIRO' }, s: 'Feliz Ano Novo', dur: 34, sem: 61, amb: NV_AMB([.013, .013, .018], [1, .86, .62]),
      camino: [[4, 43, 0], [22, 42.5, 3], [42, 42, -3], [60, 41.5, 2], [76, 41, 0], [88, 41, -1]],
      paleta: [[1, .82, .3], [.3, 1, .5], [1, 1, .95], [.35, .6, 1], [1, .4, .8], [1, .5, .2]], fu: { cad: 1.1, ab: 1.4, d0: 430, d1: 780, y0: 6, y1: 180, dy: 160, k: 4.4 } });

    NV_DEC({ id: 'nyc', n: { es: 'NUEVA YORK', en: 'NEW YORK', ca: 'NOVA YORK' }, s: 'Happy New Year', dur: 32, sem: 71, amb: NV_AMB([.016, .012, .02], [1, .86, .74]),
      camino: [[2, 12, 0], [5, 13.4, .8], [8, 15, -.8], [11, 16.8, .6], [14, 18.4, 0], [16, 19.4, -.3]],
      paleta: [[1, 1, .95], [1, .82, .3], [.35, .6, 1], [1, .3, .25], [1, .4, .8], [.7, .4, 1]], fu: { cad: 1.2, ab: .5, d0: 260, d1: 520, y0: 60, y1: 190, dy: 120, k: 3.6 } });

    NV_DEC({ id: 'mad', n: { es: 'MADRID', en: 'MADRID', ca: 'MADRID' }, s: '¡Feliz Año Nuevo!', dur: 46, sem: 83, amb: NV_AMB([.016, .012, .012], [1, .74, .42]),
      camino: [[3, 26, 0], [9, 25.8, 1.5], [16, 25.5, -1.5], [23, 25.2, 1.2], [29, 25, 0], [34, 25, -.5]],
      camp: { t0: 13.6, paso: 2, n: 12 },
      paleta: [[1, .2, .15], [1, .82, .3], [1, 1, .95], [.3, 1, .5], [1, .4, .8], [.35, .6, 1]],
      /* una salva sobre la plaza con cada campanada; antes y después, cohetes sueltos */
      show(K, t, dt) {
        const P = this.paleta, q = this.camp, S = SN(), D = K.dec.D, kq = Math.floor((t - q.t0) / q.paso);
        if (kq >= 0 && kq < q.n && K.kc !== kq) { K.kc = kq; z._camp = kq + 1; if (S && S.campanaD) S.campanaD(196, 1.5, 0);
          const c = P[kq % P.length], zz = (kq % 2 ? 1 : -1) * (14 + 10 * (kq % 3)); PIRO.carcasa(elige(['crisantemo', 'peonia', 'doble', 'palma']), D - 22, 62 + (kq % 3) * 10, zz, c, 2.6, { c2: P[(kq + 2) % P.length] });
          [-1, 1].forEach(s => PIRO.cohete('peonia', D - 30, 30, s * 40, D - 26, 58 + rnd() * 16, s * (52 + kq * 2), P[(kq + 1) % P.length], 1.5, { tv: .5, mudo: true }));
          if (kq === q.n - 1) for (let i = 0; i < 9; i++) PIRO.carcasa(elige(['crisantemo', 'sauce', 'doble', 'anillo', 'corazon']), D - 30 + rnd() * 16, 56 + rnd() * 50, (rnd() - .5) * 150, P[i % P.length], 2.4, { t0: UNI.uT.value + .5 + i * .22, c2: elige(P) }); }
        if (t > q.t0 + q.n * q.paso + .6 || t < q.t0 - 1) cada(K, 'libre', .6, () => { const zz = (rnd() - .5) * 170; PIRO.cohete(elige(NV_TIPOS), D - 30, 30, zz, D - 26, 58 + rnd() * 46, zz + (rnd() - .5) * 20, elige(P), 1.8 + rnd() * .9, { c2: elige(P) }); });
      }
    });
    /* =====================================================================================================
       9 · BARCELONA · Montjuïc. Se llega sobre la avenida, entre las dos Torres Venecianas, con la Font Màgica
       al frente, las Cuatro Columnas y la cascada detrás y el Palau Nacional en lo alto con su abanico de haces.
       El dragón se acerca despacio hacia la fuente, balanceándose, mientras estalla la traca final.
       ===================================================================================================== */
    CIUDAD({
      id: 'bcn', n: { es: 'BARCELONA', en: 'BARCELONA', ca: 'BARCELONA' }, s: 'Bon Any Nou', dur: 48, sem: 97, decorado: true, todoTierra: true, R: 1400, margen: 8, suelo: { especial: [.03, .028, .026], paso: 24 },
      amb: { hor: [.0055, .0055, .009], top: [.001, .0015, .004], nie: [.004, .005, .009, .0002], far: [1, .76, .44], luna: 0, cen: [.008, .008, .01] },
      camino: [[6, 57, 0], [20, 55, 3], [34, 53, -3], [48, 51, 3], [58, 49, 0], [66, 48, -1]],
      paleta: [[1, .82, .3], [.35, .6, 1], [1, .2, .2], [1, 1, .95], [1, .4, .8], [.3, 1, .6], [.7, .4, 1]],
      pasos: [
        K => K.cierra(),
        K => DECORADO(K, 'bcn')],
      show(K, t, dt) {
        const P = this.paleta, fin = t > this.dur - 16, D = K.dec.D;
        cada(K, 'alto', () => fin ? .5 : 1.3, () => { const zz = (rnd() - .5) * 300; PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'palma']), D - 40, 20, zz, D - 60 + rnd() * 30, 150 + rnd() * 110, zz + (rnd() - .5) * 60, elige(P), 2.6 + rnd() * 1.4, { c2: elige(P) }); });
      }
    });
    /* =====================================================================================================
       LÍNEA DE TIEMPO · embarque + una curva propia por ciudad (en coordenadas de esa ciudad).
       ===================================================================================================== */
    const T_EMB = EMBARQUE.dur, T_PORTAL = .62, PA0 = new T.Vector3();
    let tAc = T_EMB;
    DEFS.forEach((d, i) => {
      d.i = i; d.curva = new T.CatmullRomCurve3(d.camino.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal');
      d.largo = d.curva.getLength(); d.t0 = tAc; tAc += d.dur;
      d.pasillo = []; for (let k = 0; k <= 90; k++) { const p = d.curva.getPointAt(k / 90); d.pasillo.push([p.x, p.y, p.z]); }
    });
    /* paradas: tramo de la curva (entre dos puntos del camino) que se recorre muy despacio durante una parte del tiempo */
    DEFS.forEach(d => { const q = d.paradas; if (!q) return;
      const uDePunto = idx => { const c = d.camino[idx]; let mu = 0, md = 1e9; for (let k = 0; k <= 600; k++) { d.curva.getPointAt(k / 600, PA0); const dd = Math.hypot(PA0.x - c[0], PA0.y - c[1], PA0.z - c[2]); if (dd < md) { md = dd; mu = k / 600; } } return mu; };
      const uA = uDePunto(q.i0), uB = uDePunto(q.i1), N = 400, cruda = k => k < q.k0 ? uA * k / q.k0 : k < q.k1 ? uA + (uB - uA) * (k - q.k0) / (q.k1 - q.k0) : uB + (1 - uB) * (k - q.k1) / (1 - q.k1), tab = [];
      for (let i = 0; i <= N; i++) { let s = 0, n = 0; for (let j = -24; j <= 24; j++) { s += cruda(cl((i + j) / N, 0, 1)); n++; } tab.push(s / n); }
      tab[0] = 0; tab[N] = 1; d.ritmo = k => { const x = cl(k, 0, 1) * N, i = Math.min(N - 1, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); }; });
    const DUR = tAc, ULT = DEFS.length - 1;
    const PA = new T.Vector3(), PB = new T.Vector3();
    /* avance por la curva: velocidad casi constante con arranque y llegada suaves (la última ciudad frena hasta posarse) */
    const uDe = (d, tl) => { const k = cl(tl / d.dur, 0, 1); return d.ritmo ? d.ritmo(k) : d.i === ULT ? 1 - Math.pow(1 - k, 1.7) : k; };
    const cualEs = t => { let i = 0; for (let k = 0; k < DEFS.length; k++) if (t >= DEFS[k].t0) i = k; return i; };
    /* =====================================================================================================
       PORTAL PIROTÉCNICO · al final de cada ciudad un cohete revienta delante y su humo denso cubre toda la vista
       durante medio segundo; en ese instante se cambia de ciudad.
       ===================================================================================================== */
    const PORTAL = (() => {
      const m = hazMat(`varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
        uniform float uA; uniform vec3 uC; varying vec3 vD;
        void main(){ vec3 d=normalize(vD); float fr=max(-d.z,0.); float ang=atan(d.y,d.x), rr=acos(clamp(-d.z,-1.,1.));
          float hum=fbm(vec2(ang*2.2,rr*3.-uT*1.6))*.6+fbm(d.xy*5.+uT*.7)*.4;
          float rayo=pow(.5+.5*cos(ang*18.+hum*6.),6.)*exp(-rr*2.2);
          float nuc=exp(-rr*rr*3.5);
          vec3 col=mix(vec3(.55,.5,.6),vec3(1.,.93,.8),nuc)*(.55+.6*hum)+uC*(rayo*1.4+nuc*.8);
          float a=clamp(uA*(1.15+.5*hum)-.5*(1.-uA)*(1.-nuc)*hum*2.,0.,1.);
          gl_FragColor=vec4(aPantalla(col*(.6+.8*uA)),a); }`,
      { uni: { uA: { value: 0 }, uC: { value: new T.Vector3(1, .7, .3) } }, op: { transparent: true, depthTest: false, depthWrite: false, side: T.BackSide } });
      const e = new T.Mesh(new T.SphereGeometry(4, 24, 16), m); e.frustumCulled = false; e.renderOrder = 996; e.visible = false; C.add(e); tira.push(e.geometry);
      const cortes = [T_EMB].concat(DEFS.slice(1).map(d => d.t0)).filter(v => v > 0);
      let ult = -1;
      return {
        cortes,
        apaga() { e.visible = false; },
        tic(f, tl, d, dv, corre) {
          let a = 0, kc = -1; for (let i = 0; i < cortes.length; i++) { const b = cortes[i], q = f < b ? ss(b - .34, b - .05, f) : 1 - ss(b + .12, b + .6, f); if (q > a) { a = q; kc = i; } }
          m.uniforms.uA.value = a; e.visible = a > .003;
          if (!corre) return;
          /* cohete frontal: sale de abajo, cruza por delante y revienta justo antes del corte */
          for (let i = 0; i < cortes.length; i++) { const b = cortes[i]; if (f > b - 1.5 && f < b - 1.3 && ult !== i) { ult = i; const c = elige([[1, .75, .3], [.4, 1, .7], [1, .4, .8], [.5, .7, 1]]); m.uniforms.uC.value.fromArray(c);
            const fx = Math.cos(LOC.h), fz = Math.sin(LOC.h), v = LOC.v || 40, x1 = LOC.x + fx * (v * 1.2 + 30), z1 = LOC.z + fz * (v * 1.2 + 30), y1 = LOC.y + 4 + Math.sin(LOC.p || 0) * v * 1.2;
            PIRO.cohete('crisantemo', x1 - fx * 20, y1 - 60, z1 - fz * 20, x1, y1, z1, c, 2.6, { tv: 1.05, c2: [1, 1, .9] });
            PIRO.despues(1.05, () => { PIRO.carcasa('destellos', x1, y1, z1, [1, .95, .8], 3.2, { mudo: true }); }); } }
          if (ult >= 0 && f < cortes[ult] - 3) ult = -1;
        }
      };
    })();
    /* =====================================================================================================
       EL VUELO · coloca al viajero en cada instante, activa la ciudad que toca y mueve todo lo demás.
       ===================================================================================================== */
    const ruta = z.ruta = {
      T: DUR, TA: T_EMB, DEFS,
      pon(F, t) {
        const f = LOC; this.loc(f, t, F.t);
        F.x = f.x + OFS.x; F.y = f.y + OFS.y; F.z = f.z + OFS.z; F.h = f.h; F.p = f.p; F.v = f.v; F.u = f.u; F.ciu = f.ciu; F.resto = Math.max(0, DUR - t);
      },
      loc(f, t, tF) {
        if (t < T_EMB) { EMBARQUE.pon(f, t); f.ciu = 0; f.u = 0; return; }
        const i = cualEs(t), d = DEFS[i], tl = t - d.t0, u = uDe(d, tl);
        d.curva.getPointAt(u, PA); d.curva.getPointAt(Math.min(1, u + 18 / d.largo), PB);
        if (u > .985) { d.curva.getTangentAt(1, PB); PB.multiplyScalar(18).add(PA); }
        let dx = PB.x - PA.x, dy = PB.y - PA.y, dz = PB.z - PA.z;
        /* la mirada se inclina hacia el monumento de cada tramo */
        for (let k = 0; d.foco && k < d.foco.length; k++) { const q = d.foco[k], w = ss(q.u0, q.u0 + .06, u) * (1 - ss(q.u1 - .06, q.u1, u)) * q.k;
          if (w > 0) { const fx = q.p[0] - PA.x, fy = q.sube ? 30 : q.p[1] - PA.y, fz = q.p[2] - PA.z, fl = Math.hypot(fx, fy, fz) || 1, l = Math.hypot(dx, dy, dz) || 1;
            dx = dx / l * (1 - w) + fx / fl * w; dy = dy / l * (1 - w) + fy / fl * w; dz = dz / l * (1 - w) + fz / fl * w; } }
        const hh = Math.atan2(dz, dx), pp = Math.atan2(dy, Math.hypot(dx, dz)) * .75, salto = f._ci !== i;
        f.x = PA.x; f.y = PA.y; f.z = PA.z;
        f.h = salto ? hh : f.h + Math.atan2(Math.sin(hh - f.h), Math.cos(hh - f.h)) * .1;
        f.p = salto ? pp : f.p + (pp - f.p) * .1; f._ci = i;
        f.v = (uDe(d, tl + .1) - u) * d.largo / .1; f.u = u; f.ciu = i;
      }
    };

    /* ---------- ciudades: se construyen por pasos (uno por fotograma) y solo viven la actual y la siguiente ---------- */
    const VIVAS = {};
    const prepara = (i, yaMismo) => {
      const d = DEFS[i]; if (!d) return null; let v = VIVAS[i];
      if (!v) { v = VIVAS[i] = { K: nuevaCiudad(d), paso: 0, lista: false, t0tira: tira.length }; }
      while (!v.lista) { d.pasos[v.paso++](v.K); if (v.paso >= d.pasos.length) v.lista = true; if (!yaMismo) break; }
      return v;
    };
    const libera = i => { const v = VIVAS[i]; if (!v) return; delete VIVAS[i]; if (v.K.alSoltar) v.K.alSoltar();
      v.K.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.uniforms && o.material.uniforms.uMas && o.material.uniforms.uMas.value) o.material.uniforms.uMas.value.dispose(); });
      z.g.remove(v.K.g); };
    let activa = -1;
    const activar = i => {
      if (activa === i) return; const v = prepara(i, true), d = DEFS[i], a = d.amb;
      Object.keys(VIVAS).forEach(k => { VIVAS[k].K.g.visible = +k === i; if (+k !== i && +k !== i + 1) libera(+k); });
      UNI.uHor.value.fromArray(a.hor); UNI.uTop.value.fromArray(a.top); UNI.uNie.value.fromArray(a.nie); UNI.uFar.value.fromArray(a.far); UNI.uAgua.value.fromArray(a.agua || [.004, .012, .03]); UNI.uCen.value.fromArray(a.cen || [.004, .005, .008]);
      MAT_CIELO.uniforms.uLuna.value = a.luna === undefined ? 1 : a.luna;
      PIRO.limpia(); HUMO.limpia(); apagaLuces(); activa = i; v.K.reloj = {};
      DRAGON.salta();
    };

    /* ---------- rótulo con el nombre de la ciudad, pegado a la cabeza del viajero ---------- */
    const TXT = { med: { es: 'Medianoche', en: 'Midnight', ca: 'Mitjanit' }, camp: { es: 'campanadas', en: 'chimes', ca: 'campanades' },
      fin: { es: '★ Feliz Año Nuevo ★', en: '★ Happy New Year ★', ca: '★ Bon Any Nou ★' } };
    const rot = (() => {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tira.push(tx);
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
      m.renderOrder = 998; m.visible = false; m.frustumCulled = false; m.scale.set(2.5, .625, 1); m.position.set(0, 1.2, -2.4); C.add(m);
      return { cv, tx, m, k: '' };
    })();
    const pintaRot = (d, a, ex) => {
      const L = IDI(), k = d.id + L + (ex || '');
      if (rot.k !== k) {
        rot.k = k; const x = rot.cv.getContext('2d'); x.clearRect(0, 0, 1024, 256);
        x.fillStyle = 'rgba(8,10,26,.72)'; x.beginPath(); x.roundRect ? x.roundRect(60, 20, 904, 216, 36) : x.rect(60, 20, 904, 216); x.fill();
        x.strokeStyle = '#e8c060'; x.lineWidth = 4; x.stroke(); x.textAlign = 'center';
        x.fillStyle = '#ffe9a8'; x.font = 'bold 70px Georgia,serif'; x.fillText(d.n[L] || d.n.es, 512, 96);
        let st = TXT.med[L] + '  ·  ' + d.s, fs = 44; do { x.font = 'italic ' + fs + 'px Georgia,serif'; fs -= 2; } while (x.measureText(st).width > 840 && fs > 28);
        x.fillStyle = '#ffffff'; x.fillText(st, 512, 152);
        if (ex) { x.fillStyle = '#ffd96a'; x.font = 'bold 46px Georgia,serif'; x.fillText(ex, 512, 212); }
        rot.tx.needsUpdate = true;
      }
      rot.m.material.opacity = a;
    };
    z.oculta = () => { rot.m.visible = false; PORTAL.apaga(); };
    z.dbg = () => ({ activa, vivas: Object.keys(VIVAS), calls: VIVAS[activa] && VIVAS[activa].K.calls, tris: VIVAS[activa] && VIVAS[activa].K.tris, nCamp: z._camp || 0 });

    const INV = new T.Matrix4();
    z.ani.push((t, dv, s, corre) => {
      if (FASE.tipo !== 'dragon') { rot.m.visible = false; return; }
      const f = FASE.t, i = FASE.ciu || 0, d = DEFS[i], tl = f - d.t0;
      X.W.updateMatrixWorld(true); UNI.uDir.value.copy(z.g.matrixWorld); UNI.uInv.value.copy(INV.copy(z.g.matrixWorld).invert());
      UNI.uT.value = f; UNI.uCam.value.copy(X.posV).sub(OFS); CIELO.position.copy(UNI.uCam.value); if (X.uPx) UNI.uPx.value = X.uPx.value / .62 * .6;
      if (f >= T_EMB || typeof EMBARQUE === 'undefined') activar(i);
      z.zonaM = f < T_EMB ? 'nv-emb' : 'nv-' + d.id;   /* una música por ciudad: el motor de música funde de una a otra */
      const v = VIVAS[activa];
      /* la ciudad siguiente se va construyendo durante el vuelo, un paso cada pocos fotogramas */
      if (v && tl > 6 && i < ULT && corre) { const sig = VIVAS[i + 1]; if (!sig || !sig.lista) { z._np = (z._np || 0) + 1; if (z._np % 6 === 0) prepara(i + 1, false); } }
      if (v) { v.K.VIVOS.forEach(q => q(f, dv)); if (corre && tl > .3 && d.show) d.show(v.K, tl, dv); }
      EMBARQUE.tic(f, dv, corre);
      DRAGON.tic(f, dv, t);
      PORTAL.tic(f, tl, d, dv, corre);
      PIRO.tic(); HUMO.tic(); ticLuces();
      rot.m.visible = f >= T_EMB;
      if (rot.m.visible) { let a = ss(.8, 2.2, tl) * (1 - ss(7, 9, tl)), ex = ''; const q = d.camp, L = IDI();
        if (q && tl > q.t0 - 1.5 && tl < q.t0 + q.n * q.paso + 2) { const kq = cl(Math.floor((tl - q.t0) / q.paso) + 1, 0, q.n); a = Math.max(a, ss(q.t0 - 1.5, q.t0 - .5, tl) * (1 - ss(q.t0 + q.n * q.paso + 1, q.t0 + q.n * q.paso + 2, tl))); ex = kq > 0 ? kq + ' / ' + q.n + '  ' + (TXT.camp[L] || TXT.camp.es) : '…'; }
        if (i === ULT && tl > d.dur - 12) { a = Math.max(a, ss(d.dur - 12, d.dur - 10.5, tl)); ex = TXT.fin[L] || TXT.fin.es; }
        pintaRot(d, a, ex); }
    });
  };
  /* ================================================================ EL ASCENSOR DE LEONARDO: jaula de madera con cuerdas, poleas y contrapeso. El viaje empieza (y cada vuelta termina) bajando por él al salón ================================================================ */
  ES.ascensor = X => { const { T, Z, mat, TAU, cl, ss, HALL, FASE, rnd } = X, z = Z.puertas; if (!z) return;
    const AX = HALL.x + 11.5, AZ = HALL.z, ALTO = 9, TOP = 14.3;   /* igual que ASC del motor; TOP = viga de las poleas bajo la bóveda */
    const madera = mat({ tex: 'tablas', color: 0x9a7650, vcol: false, rough: .9 }), vieja = mat({ tex: 'tablas', color: 0x5e4328, vcol: false, rough: .95 }), hierro = mat({ color: 0x2b2622, metal: .55, rough: .55, vcol: false }),
      cuerda = mat({ color: 0xb59a66, rough: 1, vcol: false }), piedra = mat({ tex: 'piedra', color: 0x8a8480, vcol: false }), luzM = mat({ color: 0xffc070, emis: 0xffa648, emisInt: 1.6, vcol: false, basico: true });
    const caja = (g, m, w, h, d, x, y, zz, ry, rz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, zz); if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; g.add(o); return o; };
    /* jaula (el origen es el suelo del caldero); v52.8: más ancha para que el caldero y Mevi quepan sin tocar la madera */
    const Q = 2.3, QL = 2 * Q + .3, jaula = new T.Group(); jaula.position.set(AX, ALTO, AZ); z.g.add(jaula);
    caja(jaula, madera, QL, .16, QL, 0, -.08, 0);
    caja(jaula, vieja, QL + .2, .1, .12, 0, -.2, Q), caja(jaula, vieja, QL + .2, .1, .12, 0, -.2, -Q); caja(jaula, vieja, .12, .1, QL + .2, Q, -.2, 0); 
    [[Q, Q], [Q, -Q], [-Q, Q], [-Q, -Q]].forEach(p => { caja(jaula, vieja, .14, 3.1, .14, p[0], 1.55, p[1]); caja(jaula, hierro, .2, .08, .2, p[0], 3.12, p[1]); caja(jaula, hierro, .2, .08, .2, p[0], .1, p[1]); });
    [Q, -Q].forEach(c => { caja(jaula, vieja, 2 * Q, .1, .1, 0, 3.1, c); caja(jaula, vieja, .1, .1, 2 * Q, c, 3.1, 0); caja(jaula, madera, 2 * Q, .08, .08, 0, 1.0, c); if (c > 0) caja(jaula, madera, .08, .08, 2 * Q, c, 1.0, 0); });   /* el lado hacia el salón (−x) queda libre: por ahí sale la olla */
    caja(jaula, vieja, 2 * Q, .06, .06, 0, 1.6, Q, 0, .5); caja(jaula, vieja, 2 * Q, .06, .06, 0, 1.6, Q, 0, -.5);   /* tornapuntas */
    const lamp = new T.Mesh(new T.SphereGeometry(.09, 8, 6), luzM); lamp.position.set(Q, 2.85, Q); jaula.add(lamp);
    /* viga de poleas, ruedas de madera y engranajes */
    const viga = new T.Group(); viga.position.set(AX, TOP, AZ); z.g.add(viga);
    caja(viga, vieja, .5, .5, 7.5, 0, 0, 0); caja(viga, vieja, 5.6, .42, .42, 0, -.02, 0); caja(viga, vieja, .4, 1.4, .4, 0, -.9, 3.5); caja(viga, vieja, .4, 1.4, .4, 0, -.9, -3.5);
    const rueda = (zz, r) => { const g = new T.Group(); g.position.set(0, 0, zz); const aro = new T.Mesh(new T.TorusGeometry(r, .09, 6, 28), vieja); g.add(aro); for (let k = 0; k < 6; k++) { const a = k * TAU / 6, rd = caja(g, madera, r * 2, .1, .12, 0, 0, 0); rd.rotation.z = a; } const cub = new T.Mesh(new T.CylinderGeometry(.16, .16, .3, 10), hierro); cub.rotation.x = Math.PI / 2; g.add(cub);
      for (let k = 0; k < 14; k++) { const a = k * TAU / 14, d = caja(g, vieja, .16, .22, .16, Math.cos(a) * (r + .14), Math.sin(a) * (r + .14), 0); d.rotation.z = a; } g.rotation.y = Math.PI / 2; viga.add(g); return g; };
    const r1 = rueda(2.2, 1.1), r2 = rueda(-2.2, .8);
    /* cuerdas: se estiran cada fotograma entre la jaula (o el contrapeso) y la viga */
    const gC = new T.CylinderGeometry(.035, .035, 1, 6); gC.translate(0, .5, 0);
    const cuer = (x, zz) => { const o = new T.Mesh(gC, cuerda); o.position.set(x, 0, zz); z.g.add(o); return o; };
    const cj = [[Q, Q], [Q, -Q], [-Q, Q], [-Q, -Q]].map(p => ({ o: cuer(AX + p[0], AZ + p[1]), p })); const cp = cuer(AX + 2.9, AZ - 3.5);
    const contra = new T.Group(); contra.position.set(AX + 2.9, 2, AZ - 3.5); z.g.add(contra); const bl = new T.Mesh(new T.BoxGeometry(1, 1.5, 1), piedra); bl.position.y = -.75; contra.add(bl); caja(contra, hierro, 1.08, .1, 1.08, 0, -.1, 0);
    let cy = ALTO, rot = 0, cyPrev = ALTO;
    z.fusU = (z.fusU || []).concat([r1, r2, viga, jaula, contra]);   /* gafas: cada pieza que se mueve de una pieza (la jaula, las ruedas, el contrapeso) se funde en SU espacio y viaja con ella */
    z.ani.push((t, dv) => { const baja = FASE.m === 'libre' && FASE.tipo === 'baja'; if (baja) cy = FASE.y; else if (FASE.m === 'libre' && FASE.tipo === 'llega' && cy < 0.01) cy = Math.max(0, cy); else { cy = Math.min(ALTO, cy + dv * 2.2); if (FASE.m === 'espera' && FASE.t < .1) cy = Math.min(cy, 0); }
      if (!baja && FASE.m === 'espera' && FASE.t > 3) cy = Math.min(ALTO, cy + dv * 2.2);
      jaula.position.y = cy; contra.position.y = 2 + (ALTO - cy); rot += (cy - cyPrev) * -.9; cyPrev = cy; r1.rotation.z = rot; r2.rotation.z = -rot * 1.35;
      cj.forEach(c => { c.o.position.y = cy + 3.15; c.o.scale.y = Math.max(.01, TOP - cy - 3.15); }); cp.position.y = contra.position.y; cp.scale.y = Math.max(.01, TOP - contra.position.y); });
  };
  /* al acabar todas las escenas: lo que se junta por instancias */
  ES.fin = X => { if (H && H.cierraCal) H.cierraCal(); };
})();
