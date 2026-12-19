/* OnRide · WILD WATERS — la cueva pirata y el kraken (v53.0 · pasada 3)
   Lo llama onride-wildwaters-escenas.js al empezar el bloque de la gruta y recibe su contexto (c) y unas pocas ayudas de las escenas (X).
   Qué pone:
   · tres muelles de tablones sobre pilotes (guardia · capitán · duelo) con cañones, barriles, cofres con oro, faroles, banderas, telarañas, velas, huesos y calaveras;
   · esqueletos riggeados (KayKit Skeletons, CC0, packs/onride/holidayworld/personajes.glb) vestidos de pirata (pañuelo, parche, sombrero, sable) y un capitán vivo
     (el herrero de a3D-herrero-lite.glb repintado, con sombrero de tres picos, parche y sable);
   · el duelo: uno atraviesa al otro con el sable y el atravesado se deshace en humo y destellos mágicos; vuelve a levantarse y se repite;
   · el kraken: ojos ámbar de pupila rasgada, ceño, pico, tentáculos largos con ondulación en el sombreado, que sale hacia la barca y ruge.
   Todo se coloca y se carga antes de empezar (H.espera, que el motor recibe por ESC.cueva y espera como máximo 8 s; si tarda más, los esqueletos se unen al llegar) y los sombreados se compilan en compila().
   Regla de siempre: nada entra en el gálibo de la barca. */
window.ORWILD_CUEVA = function (c, X) {
  'use strict';
  const T = c.T, R = c.R, K = c.K, V3 = c.V3, cl = c.cl, ss = c.ss, mz = c.mz, sK = c.sK, tK = c.tK, TAU = Math.PI * 2, geos = c.geos, tira = c.tira, TX = c.TX;
  const ANI = X.ANI, REI = X.REI, enI = X.enI, fuego = X.fuego, emi = X.emi, mMadC = X.mMadC, mColC = X.mColC, mOroC = X.mOroC, mira2 = X.mira2, grupo = X.grupo;
  const rnd = c.semilla(53090), rr = (a, b) => a + (b - a) * rnd();
  /* v53.19 · P10 · modo confort (movimiento reducido): lo fija el motor (?confort=1 o prefers-reduced-motion). Atenúa destellos y pulsos de luz sin quitar nada de lo que se ve */
  const CONF = !!window.ORWILD_CONFORT;
  const v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), eu = new T.Euler();
  const SKP = [], SKI = [], RES = [], GRUPOS = [], DBG = { muelles: {} }; if (window.ORDEBUG) window.ORWILD_CUEVA_DBG = DBG;   /* RES = reservas [x, z, radio] donde no crecen estalagmitas; GRUPOS = lo que se compila de antemano */
  const P = (g, col, x, y, z, rx, ry, rz, e, ey, ez) => [g, Array.isArray(col) ? new T.Color(col[0], col[1], col[2]) : col, o => { o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.scale.set(e || 1, ey || e || 1, ez || e || 1); }];
  const malla = (L, mate, G, uv) => { const g = c.fusion(T, K, L, uv); geos.push(g); const m = new T.Mesh(g, mate); m.frustumCulled = false; if (G) G.add(m); return m; };
  const cil = (r1, r2, h, s) => new T.CylinderGeometry(r1, r2, h, s || 8), caja = (w, h, d) => new T.BoxGeometry(w, h, d), esf = (r, sx, sy, sz, s) => { const g = new T.SphereGeometry(r, s || 8, Math.max(4, Math.round((s || 8) * .7))); g.scale(sx || 1, sy || sx || 1, sz || sx || 1); return g; };
  const lienzo = (w, h, f) => { const t = c.lienzo(T, w, h, f, tira); t.encoding = T.LinearEncoding; t.anisotropy = 2; return t; };
  const UY = V3(0, 1, 0), qy = new T.Quaternion();
  /* coloca una lista de piezas: escala s, giro ry sobre y y traslación (x, y, z) */
  const mueve = (L, x, y, z, ry, s) => L.map(p => { const f = p[2]; return [p[0], p[1], o => { f(o); if (s && s !== 1) { o.scale.multiplyScalar(s); o.position.multiplyScalar(s); } if (ry) { o.quaternion.premultiply(qy.setFromAxisAngle(UY, ry)); o.position.applyAxisAngle(UY, ry); } o.position.x += x || 0; o.position.y += y || 0; o.position.z += z || 0; }]; });
  const BLANCO = 0xf3f0e6, HUESO2 = 0xdcd8c9, NEGRO = 0x15121a, HIERRO = 0x25262c, ORO = 0xd8a734, MAD = 0x6b4526, MAD2 = 0x4a2f1a, ROJO = 0x9a1e1e, AZUL = 0x1f3a6a;

  /* ============================================================ piezas sueltas ============================================================ */
  /* v53.4 · P6 · calavera DETALLADA (Josep 14-12: «la que tenemos para los zombies, no la simple»): el cráneo de los esqueletos de la mansión de HOLIDAY WORLD (esfera deformada con nuca larga, cara estrecha, cuencas y nariz hundidas,
     pómulos, maxilar con seis dientes, cuencas oscuras) y su mandíbula articulada con otros seis dientes. Misma interfaz que la antigua de bolas y cajas: centro en el origen, radio ≈ 0,5, mira a +z; ab = apertura de la boca (rad). */
  const tuboH = (pts, r, n, seg) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => V3(a[0], a[1], a[2]))), seg || pts.length * 6, r, n || 6, false);
  const calavera = (col, det, ab) => { const MAR = col || 0xf6eeda, MAR2 = 0xd9cdb2, NEG = 0x120a10, DIE = 0xfffdf2, Q = (g, c2, f) => [g, c2, f || (() => {})], B3 = (w, h, d) => new T.BoxGeometry(w, h, d), E3 = (r, a, b) => new T.SphereGeometry(r, a, b), pz = [];
    const g = new T.SphereGeometry(1, det > 8 ? 20 : 14, det > 8 ? 14 : 10); g.rotateY(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), zz = p.getZ(i); if (zz < 0) zz *= 1.12; const f = ss(-.05, -.85, y); x *= 1 - .42 * f; if (zz > 0) zz *= 1 - .1 * f; if (y < -.62) y = -.62 - (y + .62) * .15;
      [-1, 1].forEach(sg => { const d = Math.hypot(x - sg * .4, y - .02, zz - .86), k = 1 - ss(.1, .36, d); zz -= k * .3; }); { const d = Math.hypot(x, y + .38, zz - .9), k = 1 - ss(.04, .17, d); zz -= k * .16; }
      p.setXYZ(i, x * .15, y * .15 + .17, zz * .15); } g.computeVertexNormals();
    pz.push(Q(g, MAR), Q(E3(.07, 8, 6), MAR, o => { o.position.set(0, .078, .062); o.scale.set(1, .42, .9); }), Q(new T.ConeGeometry(.024, .046, 3), NEG, o => { o.position.set(0, .118, .132); o.scale.set(1, 1, .45); o.rotation.y = Math.PI; }));
    [-1, 1].forEach(sg => pz.push(Q(E3(.047, 10, 8), NEG, o => { o.position.set(sg * .06, .173, .106); o.scale.set(1, 1.12, .5); }), Q(E3(.03, 6, 5), MAR2, o => { o.position.set(sg * .098, .122, .07); o.scale.set(1, .6, .85); })));
    for (let k = 0; k < 6; k++) { const x = (k - 2.5) * .019; pz.push(Q(B3(.0165, .027, .012), DIE, o => o.position.set(x, .058, .121 - x * x * 6))); }
    const mand = [Q(tuboH([[-.092, 0, -.01], [-.09, -.05, 0], [-.072, -.075, .055], [-.038, -.082, .112], [0, -.085, .128], [.038, -.082, .112], [.072, -.075, .055], [.09, -.05, 0], [.092, 0, -.01]], .017, 6, 16), MAR), Q(E3(.03, 6, 5), MAR, o => { o.position.set(0, -.09, .118); o.scale.set(1.25, .6, .7); })];
    for (let k = 0; k < 6; k++) { const x = (k - 2.5) * .018; mand.push(Q(B3(.0155, .026, .012), DIE, o => o.position.set(x, -.06, .122 - x * x * 6))); }
    const a0 = ab === undefined ? .28 : ab; mand.forEach(q => { const f = q[2]; pz.push(Q(q[0], q[1], o => { f(o); const m = new T.Object3D(); m.position.copy(o.position); m.rotation.copy(o.rotation); m.scale.copy(o.scale); m.updateMatrix(); const R2 = new T.Object3D(); R2.position.set(0, .085, 0); R2.rotation.x = a0; R2.updateMatrix(); m.matrix.premultiply(R2.matrix); m.matrix.decompose(o.position, o.quaternion, o.scale); o.rotation.setFromQuaternion(o.quaternion); })); });
    pz.forEach(q => { geos.push(q[0]); }); return pz.map(q => { const f = q[2]; return [q[0], q[1], o => { f(o); o.scale.multiplyScalar(3); o.position.multiplyScalar(3); o.position.y -= .43; }]; }); };
  /* hueso largo con las dos puntas gordas */
  const hueso = () => [P(cil(.03, .03, .46, 5), BLANCO, 0, 0, 0, 0, 0, Math.PI / 2), P(esf(.055, 1, 1, 1, 5), BLANCO, .23, .03, 0), P(esf(.055, 1, 1, 1, 5), BLANCO, .23, -.03, 0), P(esf(.055, 1, 1, 1, 5), BLANCO, -.23, .03, 0), P(esf(.055, 1, 1, 1, 5), BLANCO, -.23, -.03, 0)];
  const barril = (x, y, z, e) => mueve([P(new T.LatheGeometry([[.22, 0], [.3, .15], [.33, .35], [.3, .55], [.22, .7]].map(a => new T.Vector2(a[0], a[1])), 10), MAD2, 0, 0, 0), P(new T.TorusGeometry(.31, .02, 4, 12), HIERRO, 0, .16, 0, Math.PI / 2), P(new T.TorusGeometry(.31, .02, 4, 12), HIERRO, 0, .55, 0, Math.PI / 2)], x, y, z, 0, e || 1);
  const arco = new T.CylinderGeometry(.3, .3, .95, 10, 1, false, 0, Math.PI); arco.rotateZ(Math.PI / 2); geos.push(arco);
  const cofre = (x, y, z, ry, abierto) => { const L = [P(caja(.95, .45, .6), MAD, 0, .225, 0), P(caja(.07, .47, .64), HIERRO, -.3, .23, 0), P(caja(.07, .47, .64), HIERRO, .3, .23, 0), P(caja(.1, .12, .05), ORO, 0, .4, .32)];
    if (abierto) L.push(P(arco, MAD, 0, .62, -.34, -2.0, 0, 0), P(caja(.07, .5, .5), HIERRO, -.3, .72, -.5, -.2), P(caja(.07, .5, .5), HIERRO, .3, .72, -.5, -.2)); else L.push(P(arco, MAD, 0, .45, 0), P(cil(.31, .31, .07, 10), HIERRO, -.3, .45, 0, 0, 0, Math.PI / 2, 1, 1, 1)); return mueve(L, x, y, z, ry); };
  /* cañón: tubo de hierro con el brocal, cureña de madera y dos ruedas; mira a +z, levantado */
  const canon = (x, y, z, ry) => { const gb = new T.LatheGeometry([[.001, -.5], [.15, -.5], [.19, -.35], [.2, .1], [.17, .55], [.14, .85], [.19, .93], [.2, 1.0], [.001, 1.0]].map(a => new T.Vector2(a[0], a[1])), 12); gb.rotateX(Math.PI / 2); geos.push(gb);
    const L = [P(gb, HIERRO, 0, .62, .1, -.1, 0, 0), P(new T.TorusGeometry(.2, .03, 5, 12), ORO, 0, .64, .72, -.1, 0, 0), P(esf(.1, 1, 1, 1, 6), HIERRO, 0, .64, -.42), P(cil(.04, .04, .76, 6), HIERRO, 0, .27, .1, 0, 0, Math.PI / 2)];
    [-1, 1].forEach(s => L.push(P(caja(.1, .26, 1.15), MAD2, s * .26, .36, .0, -.04, 0, 0), P(cil(.27, .27, .09, 10), MAD, s * .38, .27, .1, 0, 0, Math.PI / 2), P(cil(.05, .05, .12, 6), HIERRO, s * .38, .27, .1, 0, 0, Math.PI / 2))); return mueve(L, x, y, z, ry); };
  /* sombrero de tres picos (gorra del capitán), con la calavera en la delantera; en el espacio del hueso de la cabeza (y hacia arriba) */
  const tricornio = (col) => { const L = [P(cil(.27, .31, .22, 9), col, 0, .11, 0), P(cil(.46, .46, .03, 12), col, 0, -.01, 0)]; [0, 1, 2].forEach(k => { const a = k * TAU / 3 + Math.PI; L.push(P(caja(.56, .05, .34), col, Math.sin(a) * .38, .08, Math.cos(a) * .38, 0, a - Math.PI / 2, .55)); });
    L.push(P(esf(.08, 1, 1, .45, 6), 0xece6d2, 0, .07, .6, -.3, 0, 0), P(caja(.22, .04, .03), 0xece6d2, 0, .07, .62, -.3, 0, .6), P(caja(.22, .04, .03), 0xece6d2, 0, .07, .62, -.3, 0, -.6), P(cil(.32, .32, .05, 9), ORO, 0, .03, 0)); return L; };
  const panuelo = (col) => [P(esf(.42, 1, .8, 1, 9), col, 0, .08, 0), P(cil(.44, .44, .09, 10), 0xe8e0c8, 0, -.12, 0), P(esf(.1, 1, 1, 1, 5), col, -.38, -.1, -.12), P(new T.ConeGeometry(.09, .3, 5), col, -.5, -.26, -.15, 0, 0, .5), P(new T.ConeGeometry(.09, .3, 5), col, -.42, -.28, -.05, 0, 0, -.2)];
  const parche = () => [P(esf(.17, 1, 1, .35, 8), 0x0a0a0c, .16, .0, .35), P(caja(.7, .035, .035), 0x0a0a0c, 0, .1, .1, 0, 0, -.3)];
  const sable = (largo) => { const l = largo || 1.0; return [P(cil(.025, .03, .2, 5), 0x2a1a0e, 0, .1, 0), P(caja(.3, .035, .05), ORO, 0, .22, 0), P(caja(.045, l, .012), 0xc9d2dc, 0, .22 + l / 2, 0), P(new T.ConeGeometry(.026, .12, 4), 0xc9d2dc, 0, .22 + l + .05, 0), P(esf(.04, 1, 1, 1, 5), ORO, 0, -.01, 0)]; };

  /* ============================================================ materiales ============================================================ */
  const mNeg = c.objeto({ vcol: 1, cueva: 1, lados: 1, brillo: .3 });
  /* sombreado de objeto con piel: el mismo de las escenas (luces de gruta, foco de proa, niebla) más los huesos de three.js */
  const SK_P = '#ifdef USE_SKINNING\n#include <skinning_pars_vertex>\n#endif\n', SK_C = '#ifdef USE_SKINNING\nmat4 bx=getBoneMatrix(skinIndex.x),by=getBoneMatrix(skinIndex.y),bz=getBoneMatrix(skinIndex.z),bw=getBoneMatrix(skinIndex.w);mat4 sk=bindMatrixInverse*(bx*skinWeight.x+by*skinWeight.y+bz*skinWeight.z+bw*skinWeight.w)*bindMatrix;lp=sk*lp;ln=(sk*vec4(ln,0.)).xyz;\n#endif\n';
  const A_V = 'void main(){vec4 lp=vec4(position,1.);vec3 ln=normal;';
  const piel = (o, extra) => { const m = c.objeto(o); if (m.vertexShader.indexOf(A_V) < 0) { console.warn('WILD WATERS · cueva: sombreado de objeto cambiado'); return m; } m.vertexShader = m.vertexShader.replace(A_V, SK_P + A_V + '\n' + SK_C + (extra || '')); m.needsUpdate = true; return m; };
  const ondea = (o, f) => { const m = c.objeto(o); if (m.vertexShader.indexOf(A_V) < 0) return m; m.vertexShader = m.vertexShader.replace(A_V, A_V + '\n' + f + '\n'); m.needsUpdate = true; return m; };

  /* ============================================================ muelles ============================================================ */
  /* muelle(k, lateral, ancho, fondo): tablones sobre pilotes en la orilla; +z mira a la vía. Devuelve { G, X, Z, ry, L (piezas de madera), M (piezas de color) } */
  const MU = {};
  function muelle(nom, k, lat, w, d, op) { op = op || {}; const i = R.iDe(sK(k)), o = enI(i, lat, 0), ry = mira2(o, R.P[i]), G = grupo(o.x, .55, o.z, ry, 16, 1);
    const Lm = [], Lc = [], sx = Math.sin(ry), cx = Math.cos(ry), mundo = (lx, lz) => V3(o.x + cx * lx + sx * lz, 0, o.z - sx * lx + cx * lz);
    RES.push([o.x, o.z, Math.max(w, d) * .75 + 1.6]);
    /* tablones a lo largo de z, tres vigas por debajo y los pilotes hasta el fondo */
    const nb = Math.round(w / .4); for (let j = 0; j < nb; j++) { const x = -w / 2 + (j + .5) * w / nb, f = .8 + .3 * ((j * 7) % 5) / 4; Lm.push(P(caja(w / nb - .03, .1, d - (j % 3) * .12), MAD, x, -.05 + (j % 2) * .012, (j % 3) * .06, 0, 0, 0)); }
    [-d / 2 + .3, 0, d / 2 - .3].forEach(z => Lm.push(P(caja(w + .2, .14, .16), MAD2, 0, -.2, z)));
    [[-w / 2, -d / 2 + .15], [w / 2, -d / 2 + .15], [-w / 2, d / 2 - .15], [w / 2, d / 2 - .15], [0, d / 2 - .1]].forEach((q, n) => Lm.push(P(cil(.13, .16, 3.8, 7), MAD2, q[0], -1.8, q[1], 0, 0, (n % 2 ? .03 : -.03))));
    /* marco trasero: dos postes altos y un dintel (de él cuelga el farol y se cuelga la bandera y la telaraña) */
    const hP = op.alto || 3.5;
    [-w / 2 + .12, w / 2 - .12].forEach(x => Lm.push(P(cil(.1, .12, hP, 7), MAD2, x, hP / 2, -d / 2 + .2)));
    Lm.push(P(caja(w + .3, .14, .16), MAD2, 0, hP, -d / 2 + .2), P(caja(.12, .9, .12), MAD, -w / 2 + .12, hP - .55, -d / 2 + .35, .5, 0, 0), P(caja(.12, .9, .12), MAD, w / 2 - .12, hP - .55, -d / 2 + .35, .5, 0, 0));
    /* soga de baranda por delante, a media altura, con postes bajos */
    if (!op.sinBaranda) { [-w / 2, -w / 4, 0, w / 4, w / 2].forEach(x => Lm.push(P(cil(.05, .05, .75, 5), MAD2, x, .38, d / 2 - .05))); Lc.push(P(cil(.025, .025, w, 5), 0xb59a6a, 0, .7, d / 2 - .05, 0, 0, Math.PI / 2)); }
    /* farol colgado del dintel */
    const fl = op.farol === undefined ? [0, hP - .6, -d / 2 + .5] : op.farol; Lc.push(P(cil(.015, .015, .5, 4), HIERRO, fl[0], fl[1] + .5, fl[2]), P(cil(.13, .17, .36, 6), HIERRO, fl[0], fl[1], fl[2]), P(cil(.19, .02, .08, 6), HIERRO, fl[0], fl[1] + .2, fl[2]));
    const wf = mundo(fl[0], fl[2]); fuego(wf.x, .55 + fl[1], wf.z, .5); const luz = c.luz(wf.x, .55 + fl[1] + .3, wf.z, [2.6, 1.35, .45], 15, 2.2);
    const R1 = { G, i, o, ry, w, d, Lm, Lc, mundo, luz, fl, vis: op.vis };
    MU[nom] = R1; DBG.muelles[nom] = { x: o.x, z: o.z, ry, i, k, t: tK(k) }; return R1; }
  const cierra = (U, oro) => { const m = malla(U.Lm, mMadC, U.G); const m2 = malla(U.Lc, mColC, U.G); GRUPOS.push(U.G); return [m, m2]; };

  /* A · la guardia (antes del pecio, a la derecha): barriles, un esqueleto de guardia sentado y un cañón apuntando a la vía */
  { const U = muelle('guardia', 31.05, 5.6, 4.0, 3.6, { alto: 3.4 });
    U.Lm.push(...barril(1.15, .0, -.9, 1.1), ...barril(.72, .0, -1.3, .95), ...barril(-1.3, .0, -1.1, 1.1), ...cofre(1.2, 0, .9, -.7, false));
    U.Lc.push(...canon(-1.1, 0, .5, .25), ...mueve(hueso(), .9, .06, .9, .6));
    SKP.push(['guardia', .6, .15, 1.3, 2.6, .3, 0]);   /* v53.5 · P7 · las calaveras vienen de calavera-zombie.glb (la de ZOMBIELAND) y se colocan en calaveras() */
    cierra(U); }

  /* B · el duelo (a la derecha, entre dos montones de oro): tablado ancho, dos cañones, cofre con oro y la bandera */
  { const U = muelle('duelo', 32.2, 4.7, 4.2, 4.4, { alto: 3.8, farol: [-1.4, 3.1, -2.0] });
    U.Lm.push(...barril(-2.1, 0, -1.6, 1.1), ...barril(-1.75, 0, -1.95, .95), ...barril(2.2, 0, -1.8, 1.1), ...cofre(1.6, 0, -1.3, .3, true));
    U.Lc.push(...canon(-1.9, 0, -.95, -.15), ...canon(1.9, 0, -1.2, .5));   /* v53.2 · el cañón de proa sale de la línea de visión del duelista B: al fondo del tablado */
    cierra(U);
    const oroG = [P(esf(.5, 1, .45, .75, 9), 0xffffff, 1.6, .32, -1.3, 0, .3, 0), P(esf(.34, 1, .5, 1, 8), 0xffffff, 1.9, .2, -1.0), P(esf(.28, 1, .45, 1, 8), 0xffffff, 1.2, .2, -1.1)];
    malla(oroG.map(p => { const f = p[2]; return [p[0], p[1], f]; }), mOroC, U.G); }

  /* C · el capitán (a la izquierda): estrado con un trono de cofres y un montón de monedas; arriba, un farol y la bandera */
  { const U = muelle('capitan', 31.95, -6.2, 4.4, 4.0, { alto: 3.6, farol: [1.5, 3.0, -1.6] });
    U.Lm.push(...cofre(-1.7, 0, -.9, .4, true), ...cofre(1.5, 0, -.9, -.3, false), ...barril(-1.0, 0, 1.5, 1.0));
    U.Lm.push(P(caja(1.5, .5, .9), MAD, 0, .25, -.8), P(caja(1.5, .9, .12), MAD2, 0, .95, -1.28), P(caja(.14, .5, .14), MAD2, -.7, .75, -1.25), P(caja(.14, .5, .14), MAD2, .7, .75, -1.25));
    U.Lc.push(P(caja(1.6, .06, .98), HIERRO, 0, .5, -.8));
    SKP.push(['capitan', 1.5, .69, -.7, 2.8, .3, 0]);
    cierra(U);
    malla([P(esf(.55, 1, .4, .8, 9), 0xffffff, -1.7, .28, -.9), P(esf(.45, 1, .4, 1, 8), 0xffffff, 0, .55, .6), P(esf(.3, 1, .4, 1, 8), 0xffffff, .4, .5, .7)], mOroC, U.G);
    /* velas sobre las calaveras y el cofre */
    [[1.5, .98, -.7], [1.5, .66, -1.1]].forEach(q => { const wp = U.mundo(q[0], q[2]); fuego(wp.x, .55 + q[1] + .1, wp.z, .12); }); }

  /* velas en el muelle de la guardia */
  { const U = MU.guardia, wp = U.mundo(.6, 1.3); fuego(wp.x, .55 + .5, wp.z, .12); }

  /* ============================================================ banderas, telarañas, huesos ============================================================ */
  /* bandera pirata pintada: calavera y huesos cruzados sobre paño oscuro */
  const jolly = (x, w, h, fondo, fil) => { x.fillStyle = fondo; x.fillRect(0, 0, w, h); if (fil) { x.strokeStyle = fil; x.lineWidth = Math.max(3, w / 40); x.strokeRect(w * .02, h * .03, w * .96, h * .94); }
      const cx = w / 2, cy = h * .44, u = h / 160, hueso = (x0, y0, x1, y1) => { x.lineCap = 'round'; x.strokeStyle = '#4a4438'; x.lineWidth = 15 * u; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); x.strokeStyle = '#efe6cc'; x.lineWidth = 11 * u; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
        [[x0, y0], [x1, y1]].forEach(q => { const d = (q[0] - cx) * .12, e = (q[1] - cy) * .12; [[-1, 1], [1, -1]].forEach(s => { x.fillStyle = '#efe6cc'; x.strokeStyle = '#4a4438'; x.lineWidth = 2 * u; x.beginPath(); x.arc(q[0] + s[0] * 7 * u - e * s[0] * .3, q[1] + s[1] * 5 * u * (q[1] > cy ? 1 : -1) + d * 0, 7.5 * u, 0, TAU); x.fill(); x.stroke(); }); }); };
      hueso(cx - 58 * u, cy + 56 * u, cx + 58 * u, cy - 36 * u); hueso(cx + 58 * u, cy + 56 * u, cx - 58 * u, cy - 36 * u);
      const g = x.createRadialGradient(cx - 10 * u, cy - 14 * u, 4 * u, cx, cy, 44 * u); g.addColorStop(0, '#fffaf0'); g.addColorStop(.7, '#e9dfc4'); g.addColorStop(1, '#b8aa88');
      x.fillStyle = g; x.strokeStyle = '#4a4438'; x.lineWidth = 3 * u; x.beginPath(); x.moveTo(cx - 36 * u, cy + 6 * u); x.bezierCurveTo(cx - 44 * u, cy - 40 * u, cx + 44 * u, cy - 40 * u, cx + 36 * u, cy + 6 * u); x.lineTo(cx + 24 * u, cy + 18 * u); x.lineTo(cx + 25 * u, cy + 34 * u); x.lineTo(cx - 25 * u, cy + 34 * u); x.lineTo(cx - 24 * u, cy + 18 * u); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#110c10'; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(cx + s * 15 * u, cy - 1 * u, 10 * u, 11.5 * u, s * .12, 0, TAU); x.fill(); }); x.beginPath(); x.moveTo(cx, cy + 6 * u); x.lineTo(cx - 5 * u, cy + 18 * u); x.lineTo(cx + 5 * u, cy + 18 * u); x.fill();
      x.fillStyle = '#fffdf2'; for (let k = 0; k < 6; k++) { x.fillRect(cx - 21 * u + k * 7.2 * u, cy + 21 * u, 5.4 * u, 12 * u); } x.strokeStyle = '#4a4438'; x.lineWidth = 1.5 * u; for (let k = 0; k <= 6; k++) { x.beginPath(); x.moveTo(cx - 21.6 * u + k * 7.2 * u, cy + 21 * u); x.lineTo(cx - 21.6 * u + k * 7.2 * u, cy + 33 * u); x.stroke(); } x.beginPath(); x.moveTo(cx - 22 * u, cy + 27 * u); x.lineTo(cx + 22 * u, cy + 27 * u); x.stroke(); };
  const tFla = lienzo(512, 320, (x, w, h) => jolly(x, w, h, '#1b1a22', '#c9b36a'));
  const mFla = ondea({ tex: tFla, tinte: [1.5, 1.5, 1.5], lados: 1, cueva: 1, brillo: .1, rep: 1 }, 'lp.xyz+=ln*(sin(uT*4.4+uv.x*6.5+lp.y*1.3)*.1+sin(uT*7.1+uv.x*13.+lp.y*2.9)*.025)*uv.x; lp.y-=uv.x*uv.x*.05;');
  /* telaraña de esquina: hilos blancos sobre negro (el negro se descarta) */
  const tWeb = lienzo(256, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9dde0'; x.lineWidth = 2; x.lineCap = 'round'; const n = 7; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * w * 1.05, Math.sin(a) * h * 1.05); x.stroke(); }
    for (let r = 1; r <= 8; r++) { const R0 = r * w * .125; x.beginPath(); for (let k = 0; k <= n; k++) { const a = k / n * Math.PI / 2, rr0 = R0 * (k % 2 ? .93 : 1); const px = Math.cos(a) * rr0, py = Math.sin(a) * rr0; if (k) x.quadraticCurveTo(Math.cos(a - Math.PI / 4 / n) * R0 * .8, Math.sin(a - Math.PI / 4 / n) * R0 * .8, px, py); else x.moveTo(px, py); } x.stroke(); } });
  const mWeb = c.objeto({ tex: tWeb, recorte: 1, tinte: [1.5, 1.55, 1.6], lados: 1, cueva: 1, brillo: .1 });
  { const LF = [], LB = [];
    /* mástil con bandera en el poste de cada muelle; el paño sale hacia un lado */
    [['guardia', -1, 3.4], ['duelo', 1, 3.8], ['capitan', 1, 3.6]].forEach(a => { const U = MU[a[0]], x = a[1] * (U.w / 2 - .12), z = -U.d / 2 + .2; U.Lm.push(P(cil(.05, .06, 1.5, 6), MAD2, x, a[2] + .7, z)); SKP.push([a[0], x, a[2] + 1.62, z, (a[1] > 0 ? -.5 : .5), .34, 0]); const g = new T.PlaneGeometry(1.5, .95, 18, 8); g.translate(.75, -.475, 0); const p = U.mundo(x, z); LF.push(P(g, [1, 1, 1], p.x, .55 + a[2] + 1.35, p.z, 0, U.ry - a[1] * Math.PI / 2, 0)); });
    /* banderolas verticales colgadas del techo: entrada, tesoro y salida del tesoro */
    [[30.9, 4.6, 0], [32.0, -3.8, .3], [33.6, 4.2, 0]].forEach(a => { const i = R.iDe(sK(a[0])), o = enI(i, a[1], 0), g = new T.PlaneGeometry(1.4, 3.0, 4, 8); g.translate(.7, -1.5, 0); const yT = 1.3 + R.RH[i] * Math.sqrt(Math.max(0, 1 - Math.pow(a[1] / R.RW[i], 2))) * .86; LF.push(P(g, [1, 1, 1], o.x, yT - .2, o.z, 0, mira2(o, R.P[i]) + Math.PI / 2 + a[2], 0)); });
    const i0 = R.iDe(sK(32)), mF = new T.Mesh(c.fusion(T, K, LF, true), mFla); geos.push(mF.geometry); mF.frustumCulled = false; c.pon(mF, R.P[i0].x, R.P[i0].z, 90, 1); GRUPOS.push(mF);
    /* telarañas en las esquinas de los marcos */
    const web = (U, lx, ly, lz, dir, s) => { const g = new T.PlaneGeometry(s, s); g.translate(s / 2, -s / 2, 0); const p = U.mundo(lx, lz); LB.push(P(g, [1, 1, 1], p.x, ly + .55, p.z, 0, U.ry, 0, dir, 1, 1)); };
    [['guardia', 3.3, 1.2], ['guardia', 2.7, 1.0], ['duelo', 3.7, 1.4], ['duelo', 3.6, 1.1], ['capitan', 3.5, 1.3], ['capitan', 3.5, 1.0]].forEach((a, n) => { const U = MU[a[0]]; web(U, n % 2 ? U.w / 2 - .12 : -U.w / 2 + .12, a[1], -U.d / 2 + .3, n % 2 ? -1 : 1, a[2]); });
    const mw = new T.Mesh(c.fusion(T, K, LB, true), mWeb); geos.push(mw.geometry); mw.frustumCulled = false; c.pon(mw, R.P[i0].x, R.P[i0].z, 90, 1); GRUPOS.push(mw); }

  /* ============================================================ v53.19 · P10 · LOS TRAMOS MUERTOS: CUATRO PUESTOS PIRATAS MÁS ============================================================
     t ≈ 192-196 y 202-210 eran ~12 s de agua con manchas rosas y verdes. Ahora, alternando orillas: el polvorín (barriles, pólvora, cañón y pirámide de balas), la horca (jaula colgante con su preso),
     la avanzada que le dispara al kraken (dos cañones apuntando al otro lado) y la guardia del fondo. Cada uno con antorchas: su luz cálida desplaza de las seis luces más cercanas a los cristales
     verde/magenta, que eran los que pintaban las manchas en el agua. Banderas rotas (desgarros recortados), telarañas y calaveras de ZOMBIELAND con ojos de rubí (se ponen en calaveras()). */
  const RUB = [];   /* [muelle, x, y, z, ry, escala, alta] */
  const tFlaR = lienzo(512, 320, (x, w, h) => { jolly(x, w, h, '#1b1a22', '#c9b36a'); const r = c.semilla(733); x.fillStyle = '#000';
    x.beginPath(); x.moveTo(w, 0); for (let y = 0; y <= h; y += 14) x.lineTo(w - 24 - r() * 78, y); x.lineTo(w, h); x.closePath(); x.fill();   /* el borde libre, deshilachado */
    [[.2, .2], [.78, .78], [.3, .86]].forEach(q => { const px = w * q[0], py = h * q[1], rad = 16 + r() * 18; x.beginPath(); for (let a = 0; a < TAU; a += .45) { const r0 = rad * (.55 + r() * .7); x.lineTo(px + Math.cos(a) * r0, py + Math.sin(a) * r0); } x.closePath(); x.fill(); });
    x.beginPath(); x.moveTo(w * .58, h); x.lineTo(w * .66, h * .64); x.lineTo(w * .74, h); x.closePath(); x.fill(); });
  const mFlaR = ondea({ tex: tFlaR, recorte: 1, tinte: [1.5, 1.5, 1.5], lados: 1, cueva: 1, brillo: .1, rep: 1 }, 'lp.xyz+=ln*(sin(uT*3.1+uv.x*6.5+lp.y*1.3)*.09+sin(uT*6.3+uv.x*13.+lp.y*2.9)*.025)*uv.x; lp.y-=uv.x*uv.x*.05;');
  const mRubi = emi(1.6, .04, .07, 1);
  /* antorcha de poste: palo, cesto de hierro y llama; su luz es cálida y algo trémula (quieta en modo confort) */
  const antorcha = (U, lx, lz, h) => { U.Lm.push(P(cil(.06, .08, h, 6), MAD2, lx, h / 2, lz)); U.Lc.push(P(cil(.17, .09, .28, 7), HIERRO, lx, h + .1, lz), P(new T.TorusGeometry(.17, .025, 4, 10), HIERRO, lx, h + .24, lz, Math.PI / 2));
    const w = U.mundo(lx, lz); fuego(w.x, .55 + h + .42, w.z, .45); return c.luz(w.x, .55 + h + 1.0, w.z, [2.0, .95, .3], 12, CONF ? 0 : 2.6); };
  /* horca con jaula colgante: poste, brazo hacia la vía con tornapunta, cadena y jaula de nueve barrotes con tapa; devuelve el centro del suelo de la jaula */
  const horca = (U, lx, lz, h, br) => { U.Lm.push(P(cil(.1, .13, h, 7), MAD2, lx, h / 2, lz), P(caja(.15, .15, br + .3), MAD2, lx, h - .08, lz + br / 2), P(caja(.1, .1, 1.25), MAD2, lx, h - .5, lz + .42, -Math.PI / 4, 0, 0));
    const zc = lz + br - .1, y0 = h - .2, nL = 8; for (let k = 0; k < nL; k++) U.Lc.push(P(new T.TorusGeometry(.065, .017, 4, 8), HIERRO, lx, y0 - .08 - k * .11, zc, 0, k % 2 ? Math.PI / 2 : 0, 0));
    const yJ = y0 - nL * .11 - .78; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; U.Lc.push(P(cil(.018, .018, 1.3, 4), HIERRO, lx + Math.cos(a) * .42, yJ, zc + Math.sin(a) * .42)); }
    [-.64, 0, .64].forEach(dy => U.Lc.push(P(new T.TorusGeometry(.42, .026, 4, 16), HIERRO, lx, yJ + dy, zc, Math.PI / 2)));
    U.Lc.push(P(new T.ConeGeometry(.47, .34, 9), HIERRO, lx, yJ + .8, zc), P(cil(.43, .43, .05, 9), HIERRO, lx, yJ - .66, zc));
    U.Lc.push(...mueve(hueso(), lx + .1, yJ - .6, zc + .05, .4, .9), ...mueve(hueso(), lx - .12, yJ - .58, zc - .1, 2.1, .8)); return [lx, yJ - .63, zc]; };
  /* bandera rota en mástil propio (se funde con el muelle: el mástil sale en su malla) */
  const LFR = [], LWR = [];
  const banderaRota = (U, lx, lz, h, lado) => { U.Lm.push(P(cil(.05, .07, h, 6), MAD2, lx, h / 2, lz)); const g = new T.PlaneGeometry(1.6, 1.0, 18, 8); g.translate(.8, -.5, 0); const p = U.mundo(lx, lz); LFR.push(P(g, [1, 1, 1], p.x, .55 + h - .05, p.z, 0, U.ry - lado * Math.PI / 2, 0)); };
  const telar = (U, lx, ly, lz, dir, sz) => { const g = new T.PlaneGeometry(sz, sz); g.translate(sz / 2, -sz / 2, 0); const p = U.mundo(lx, lz); LWR.push(P(g, [1, 1, 1], p.x, ly + .55, p.z, 0, U.ry, 0, dir, 1, 1)); };
  const balas = (x, z) => { const L = []; [[0, 0, 0], [.22, 0, 0], [-.22, 0, 0], [.11, 0, .19], [-.11, 0, .19], [0, 0, -.19], [.11, .18, .06], [-.11, .18, .06], [0, .18, -.12], [0, .34, 0]].forEach(q => L.push(P(esf(.11, 1, 1, 1, 7), HIERRO, x + q[0], .11 + q[1], z + q[2]))); return L; };
  const PUESTOS = [];
  /* D · el polvorín (derecha, t ≈ 195): barriles apilados, barrilitos de pólvora, cañón a la vía con su pirámide de balas, cofre cerrado con calavera de rubíes */
  { const U = muelle('polvorin', 32.72, 6.0, 4.4, 3.6, { vis: 50, alto: 3.3, farol: [1.6, 2.7, -1.4] });
    U.Lm.push(...barril(-1.5, 0, -1.1, 1.15), ...barril(-.92, 0, -1.3, 1.0), ...barril(-1.25, .8, -1.2, .95), ...barril(-1.85, 0, -.45, .9), ...barril(-1.6, 0, .35, .6), ...barril(-1.25, 0, .55, .6), ...cofre(1.3, 0, -1.0, -.4, false));
    U.Lc.push(...canon(.15, 0, .35, -.12), ...balas(.95, .9), P(cil(.012, .012, 1.4, 4), 0x2a2018, -1.0, .03, .25, Math.PI / 2, 0, .5));   /* la mecha que va al barril */
    RUB.push(['polvorin', 1.3, .62, -1.0, -.4, .3, 0], ['polvorin', -1.25, 1.62, -1.2, .3, .26, 0]);
    banderaRota(U, 2.08, -1.6, 4.6, -1); telar(U, -2.08, 3.2, -1.6, 1, 1.4); antorcha(U, 2.0, 1.3, 1.9); PUESTOS.push(U); cierra(U); }
  /* E · la horca (izquierda, t ≈ 197): jaula colgante con su preso y ojos de rubí, cofre abierto con oro, un esqueleto de guardia (en personajes()) */
  { const U = muelle('horca', 32.9, -6.3, 4.4, 3.8, { vis: 50, alto: 3.4, farol: [-1.6, 2.8, -1.6] });
    const pj = horca(U, 1.3, -.6, 4.6, 1.7); RUB.push(['horca', pj[0], pj[1] + .3, pj[2], .2, .3, 0]);
    U.Lm.push(...cofre(-1.4, 0, -1.1, .5, true), ...barril(-1.9, 0, .2, 1.0), ...barril(.0, 0, -1.4, 1.05));
    U.Lc.push(...mueve(hueso(), -.6, .06, .9, 1.1, 1), ...mueve(hueso(), -.3, .06, 1.1, 2.4, .9));
    RUB.push(['horca', .0, .9, -1.4, -.3, .28, 0]); banderaRota(U, -2.1, -1.7, 4.4, 1); telar(U, 2.08, 3.3, -1.7, -1, 1.5); antorcha(U, -2.0, 1.2, 2.0); PUESTOS.push(U); cierra(U);
    malla([P(esf(.42, 1, .45, .8, 8), 0xffffff, -1.4, .55, -1.1)], mOroC, U.G); }
  /* F · la avanzada (derecha, t ≈ 203): dos cañones apuntando al kraken, al otro lado, balas, barriles, un artillero esqueleto (en personajes()) y una calavera de rubíes en una pica */
  { const U = muelle('avanzada', 33.45, 6.3, 4.6, 3.8, { vis: 50, alto: 3.5, farol: [0, 2.9, -1.6] });
    U.Lc.push(...canon(-1.0, 0, .45, .35), ...canon(1.25, 0, .35, -.2), ...balas(.15, -.6), ...balas(-1.9, -.9));
    U.Lm.push(...barril(1.85, 0, -1.3, 1.1), ...barril(1.35, 0, -1.5, .95), ...cofre(-1.6, 0, -1.25, .3, false), P(cil(.035, .035, 2.4, 5), MAD2, 2.15, 1.2, .9));
    RUB.push(['avanzada', 2.15, 2.5, .9, -.5, .32, 0], ['avanzada', -1.6, .62, -1.25, .3, .28, 0]); banderaRota(U, -2.2, -1.7, 4.8, 1); telar(U, 2.18, 3.4, -1.7, -1, 1.3);
    antorcha(U, -2.1, 1.35, 1.9); antorcha(U, 2.1, -.3, 2.3); PUESTOS.push(U); cierra(U); }
  /* G · la guardia del fondo (izquierda, t ≈ 208, ya con la luz de la salida): dos esqueletos de guardia, horca vacía con cadena, cofre abierto con oro y calaveras */
  { const U = muelle('guardia2', 34.15, -6.0, 4.4, 3.6, { vis: 50, alto: 3.3, farol: [1.6, 2.7, -1.4] });
    U.Lm.push(...barril(1.4, 0, -1.0, 1.1), ...barril(-1.7, 0, -1.2, 1.0), ...cofre(.0, 0, -1.2, 0, true)); U.Lc.push(...canon(-1.5, 0, .6, .2));
    RUB.push(['guardia2', -1.7, .78, -1.2, .4, .28, 0]); const pj = horca(U, 2.0, -.9, 4.3, 1.3); RUB.push(['guardia2', pj[0], pj[1] + .3, pj[2], -.5, .28, 0]);
    banderaRota(U, -2.1, -1.6, 4.4, 1); telar(U, 2.08, 3.1, -1.6, -1, 1.3); antorcha(U, -2.0, 1.2, 2.0); PUESTOS.push(U); cierra(U);
    malla([P(esf(.42, 1, .45, .8, 8), 0xffffff, .0, .55, -1.2)], mOroC, U.G); }
  { const i0 = R.iDe(sK(33.3)), mF = new T.Mesh(c.fusion(T, K, LFR, true), mFlaR); geos.push(mF.geometry); mF.frustumCulled = false; c.pon(mF, R.P[i0].x, R.P[i0].z, 90, 1); GRUPOS.push(mF);
    const mw = new T.Mesh(c.fusion(T, K, LWR, true), mWeb); geos.push(mw.geometry); mw.frustumCulled = false; c.pon(mw, R.P[i0].x, R.P[i0].z, 90, 1); GRUPOS.push(mw); }

  /* huesos y calaveras por los muelles y a los pies del ídolo (una malla instanciada de cada) */
  const gHue = c.fusion(T, K, hueso()); geos.push(gHue);
  { const LC = [], LH = [], enM = (U, lx, lz, y) => { const p = U.mundo(lx, lz); return [p.x, .55 + y, p.z, rnd() * TAU, rnd()]; };
    [['guardia', 5], ['duelo', 7], ['capitan', 5], ['polvorin', 3], ['horca', 4], ['avanzada', 3], ['guardia2', 4]].forEach(a => { const U = MU[a[0]]; for (let j = 0; j < a[1]; j++) { const lx = rr(-U.w / 2 + .3, U.w / 2 - .3), lz = rr(-U.d / 2 + .6, U.d / 2 - .5); if (j < 2) LC.push(enM(U, lx, lz, .05 + .12)); LH.push(enM(U, lx, lz, .08)); LH.push(enM(U, rr(-U.w / 2, U.w / 2), rr(-U.d / 2, U.d / 2 - .5), .08)); } });
    SKI.LC = LC; c.siembra(LH, gHue, mColC, o => ({ e: .9 + o[4] * .5, rz: 0 }), null, 1); }

  /* ============================================================ el ídolo: una calavera de roca con sombrero de capitán y sables cruzados (donde estaba el mono de oro) ============================================================ */
  function idolo(x, z, ry) { const G = grupo(x, .9, z, ry, 10, 1), L = [P(caja(3.2, .9, 2.8), 0x59564e, 0, -.35, 0), P(caja(2.6, .7, 2.3), 0x6a665c, 0, .35, 0)];
    SKI.push({ G, x: 0, y: 2.2, z: 0, s: 1.5 });   /* el cráneo (GLB) llega en calaveras() */
    L.push(...mueve(tricornio(0x1a1a22), 0, 3.55, 0, 0, 2.1));
    [-1, 1].forEach(s => { const sb = sable(2.2).map(p => { const f = p[2]; return [p[0], p[1], o => { f(o); o.quaternion.premultiply(qy.setFromAxisAngle(V3(0, 0, 1), s * .75)); o.position.applyAxisAngle(V3(0, 0, 1), s * .75); o.position.y += 1.1; o.position.z += -.7; }]; }); L.push(...sb); });
    malla(L, mColC, G); GRUPOS.push(G);
    /* ojos de rubí que alumbran */
    /* v53.19 · P8 · reajustados a la calavera de ZOMBIELAND (escala 1,5 sobre y = 2,2): sus órbitas están en x = ±.19, y = 0 y fondo z = .22 (en unidades de la malla) → el rubí queda hundido en la cuenca, con la luz por delante */
    const mRu = emi(.8, 0, .015, 1); [-1, 1].forEach(s => { const e = new T.Mesh(esf(.105, 1, 1.12, .9, 10), mRu); geos.push(e.geometry); e.position.set(s * .285, 2.2 + .01, .5); G.add(e); const hl = new T.Mesh(esf(.028, 1, 1, 1, 6), emi(6, 4.5, 4, 1)); geos.push(hl.geometry); hl.position.set(s * .285 - .035, 2.2 + .05, .6); G.add(hl); }); c.luz(x, 4.5, z, [.9, .2, .15], 13, 2.2); return G; }

  /* ============================================================ personajes: esqueletos y capitán ============================================================ */
  const Q = c.q || '';   /* el mismo ?v= que el motor: un solo número de versión */
  let fin = false;       /* se pone al quitar el viaje: lo que llegue tarde se descarta */
  const CARGA = new Promise(ok => { const ini = () => { try { const L = new T.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder); const gl = (u, n) => new Promise(r => L.load(c.raiz + u + Q, r, undefined, e => { if ((n || 0) < 2 && !fin) { setTimeout(() => gl(u, (n || 0) + 1).then(r), 700 * ((n || 0) + 1)); return; } console.warn('WILD WATERS · cueva: falta', u); r(null); }));   /* v53.19 · red floja: hasta 3 intentos antes de rendirse (los esqueletos pueden llegar tarde; no hay que salir sin ellos) */
      Promise.all([gl('packs/onride/holidayworld/personajes.glb'), gl('packs/modelos/a3D-herrero-lite.glb'), gl('packs/wonderwalk/mixamo-clips.glb'), gl('packs/onride/wildwaters/modelos/calavera-zombie.glb')]).then(ok); } catch (e) { console.warn('WILD WATERS · cueva', e); ok(null); } };
    if (window.MeshoptDecoder) ini(); else { const s = document.createElement('script'); s.src = c.raiz + 'lib/meshopt.js' + Q; s.onload = ini; s.onerror = () => ok(null); document.head.appendChild(s); } });


  /* ============================================================ v53.5 · P7 · LA CALAVERA DE LOS ZOMBIES ============================================================
     Josep: «la que tenemos para los zombies, no la simple». Es el cráneo de packs/modelos/a3D-esqueleto.glb (el 💀 de ZOMBIELAND/PALOTERAPIA, Meshy): 50.000 triángulos con textura de 1024²,
     aquí cortado a cráneo y mandíbula, soldado, decimado con meshoptimizer y con el color del hueso en los vértices: calavera_alta (4,6 k tri, ídolo) y calavera_baja (1,1 k, el resto).
     Si el GLB no llega, se vuelve al cráneo procedural de siempre. Todo lo que la usa se coloca aquí, cuando ya está cargada. */
  const hash3 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
  /* v53.19 · P8 · hueso de cartón-piedra, no esponja: el color se calcula en el espacio LOCAL de la malla (la variación es de baja frecuencia respecto al cráneo, ya no depende de dónde se coloque ni de su escala),
     con oclusión de cavidades por vértice (órbitas, nariz, dientes y juntas más oscuras y sucias) y un matiz marfil cálido como el esqueleto cartoon de ZOMBIELAND. El color se sirve por orden de vértice (fusion lo pide uno a uno). */
  const cavidad = g => { if (g.userData.cav) return g.userData.cav; const p = g.attributes.position, nn = g.attributes.normal, n = p.count, sx = new Float32Array(n * 3), cn = new Float32Array(n), ix = g.index.array;
    for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k], b = ix[i + (k + 1) % 3], d = ix[i + (k + 2) % 3]; sx[a * 3] += p.getX(b) + p.getX(d); sx[a * 3 + 1] += p.getY(b) + p.getY(d); sx[a * 3 + 2] += p.getZ(b) + p.getZ(d); cn[a] += 2; }
    const cv = new Float32Array(n); for (let i = 0; i < n; i++) { const m = cn[i] || 1; cv[i] = (sx[i * 3] / m - p.getX(i)) * nn.getX(i) + (sx[i * 3 + 1] / m - p.getY(i)) * nn.getY(i) + (sx[i * 3 + 2] / m - p.getZ(i)) * nn.getZ(i); }
    return (g.userData.cav = cv); };
  const colHueso = (g, b, k) => { const cv = cavidad(g), p = g.attributes.position, nn = g.attributes.normal, n = p.count, col = new Float32Array(n * 3), bb = b || [.86, .79, .64];
    for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = nn.getY(i),
        lf = .5 + .5 * Math.sin(x * 4.1 + y * 2.3 + 1.7) * Math.sin(z * 3.7 - y * 3.1 + .6),   /* manchas grandes y suaves */
        mf = .5 + .5 * Math.sin(x * 9.3 - z * 7.1) * Math.sin(y * 8.7 + x * 4.9),            /* un poco más fino, muy tenue */
        ao = ss(.0016, .0105, cv[i]),                                                           /* 0 plano … 1 cavidad profunda */
        su = ss(.1, -.8, ny) * (k === undefined ? .22 : k),                                      /* mugre en la parte de abajo */
        m = .93 + .09 * lf + .03 * mf, s = 1 - .52 * ao - su;
      col[i * 3] = bb[0] * m * s + .07 * ao * (1 - lf); col[i * 3 + 1] = bb[1] * m * s * (1 - .05 * ao) + .045 * ao * (1 - lf); col[i * 3 + 2] = bb[2] * m * s * (1 - .12 * ao - .06 * su); }
    let c = 0; return () => { const r = [col[c], col[c + 1], col[c + 2]]; c += 3; return r; }; };
  function calaveras(res) {
    if (fin) { if (res) descarta(res.scene); return; }
    let GA = null, GB = null; if (res) res.scene.traverse(o => { if (o.isMesh && o.name === 'calavera_alta') GA = o.geometry; else if (o.isMesh && o.name === 'calavera_baja') GB = o.geometry; });
    if (res) tira.push({ dispose() { descarta(res.scene); } });
    const ok = !!(GA && GB); DBG.calavera = ok ? 'GLB' : 'procedural';
    if (!ok) console.warn('WILD WATERS · cueva: sin calavera-zombie.glb, cráneo procedural');
    const tono = [.82, .75, .6];
    /* piezas de una calavera (alta o baja) con su color; si no hay GLB, la procedural */
    const cra = (alta, b) => ok ? [[alta ? GA : GB, colHueso(alta ? GA : GB, b || tono), () => {}]] : calavera(BLANCO, alta ? 10 : 7);
    const por = {};   /* por muelle: lista de piezas */
    const poner = (nom, L) => { (por[nom] = por[nom] || []).push(...L); };
    SKP.forEach(q => poner(q[0], mueve(cra(!!q[6]), q[1], q[2], q[3], q[4], q[5] * (ok ? 1 : .27 / .3))));
    /* montones de huesos con calaveras sobre los tablados: huesos cruzados y cráneos a distinta altura */
    const monton = (nom, x, z, ry, e, n) => { const L = [], U = MU[nom], r2 = c.semilla(Math.floor(x * 97 + z * 53) + 7), q = () => r2();
      for (let k = 0; k < 7; k++) { const a = q() * TAU, d = q() * .34 * e; L.push(...mueve(hueso(), x + Math.cos(a) * d, .06 + q() * .14 * e, z + Math.sin(a) * d, q() * TAU, .8 * e)); }
      for (let k = 0; k < n; k++) { const a = k / n * TAU + q(), d = (.12 + q() * .22) * e, alto = k === 0 ? .17 : .09; L.push(...mueve(cra(false, [.78 + q() * .06, .71 + q() * .06, .56]), x + Math.cos(a) * d, alto * e + .1, z + Math.sin(a) * d, ry + a + q(), e * (.26 + q() * .08) * (ok ? 1 : .9))); }
      poner(nom, L); };
    monton('guardia', -.55, .95, .4, 1.15, 3); monton('guardia', 1.5, 0, 2.2, .8, 2);
    monton('duelo', 1.55, .75, .9, 1.2, 3); monton('duelo', -.2, -1.75, 0, 1.0, 3); monton('duelo', -1.75, 1.1, 2.5, .8, 2);
    monton('capitan', 1.15, 1.1, .3, 1.15, 3); monton('capitan', -1.95, .5, 1.2, .9, 2);
    /* una calavera sobre cada barril, con vela en el del duelo */
    [['guardia', 1.15, .78, -.9, 1.1], ['duelo', 2.2, .78, -1.8, 2.5], ['duelo', -1.75, .7, -1.95, 1.2], ['capitan', -1.0, .74, 1.5, -.4]].forEach(a => poner(a[0], mueve(cra(false), a[1], a[2] + .14, a[3], a[4], .27)));
    /* v53.19 · P10 · las calaveras de ZOMBIELAND con ojos de rubí de los puestos nuevos: el rubí en la órbita (x ±0,19 · z 0,33 en unidades de la malla, como en el ídolo) */
    const LR = {}; RUB.forEach(q => { poner(q[0], mueve(cra(!!q[6]), q[1], q[2], q[3], q[4], q[5])); (LR[q[0]] = LR[q[0]] || []).push(...mueve([P(esf(.078, 1, 1.12, .85, 8), [1, 1, 1], -.19, .01, .3), P(esf(.078, 1, 1.12, .85, 8), [1, 1, 1], .19, .01, .3)], q[1], q[2], q[3], q[4], q[5] * (ok ? 1 : .9))); });
    Object.keys(LR).forEach(nom => { const m = malla(LR[nom], mRubi, MU[nom].G); m.name = 'rubies-' + nom; });
    monton('polvorin', .9, -.2, .5, .8, 2); monton('horca', -.5, .7, 1.1, 1.0, 3); monton('avanzada', -.2, 1.1, 2.0, .9, 2); monton('guardia2', .9, .9, .3, 1.0, 3);
    Object.keys(por).forEach(nom => { const m = malla(por[nom], mColC, MU[nom].G); m.name = 'calaveras-' + nom; });
    /* el ídolo: la calavera grande (alta) con la luz de los ojos */
    SKI.forEach(q => { if (!q.G) return; const m = malla(mueve(cra(true, [.76, .7, .58]), q.x, q.y, q.z, 0, q.s), mColC, q.G); m.name = 'calavera-idolo'; });
    /* las calaveritas sueltas de los tablados (instanciadas, las de poco detalle) */
    if (SKI.LC && SKI.LC.length) { const gC = ok ? c.fusion(T, K, [[GB, colHueso(GB, tono), () => {}]]) : c.fusion(T, K, calavera(BLANCO, 7)); geos.push(gC); c.siembra(SKI.LC, gC, mColC, o => ({ e: (ok ? .26 : .2) + o[4] * .08, dy: 0 }), null, 1); } }

  const accion = (A, nom) => { let a = A.acc[nom]; if (!a) { const cp = A.clips[nom]; if (!cp) return null; a = A.acc[nom] = A.mx.clipAction(cp); a.play(); a.paused = true; a.enabled = false; a.weight = 0; } return a; };
  /* pose por horario: seg = [[desde, clip, { l: bucle, v: velocidad, o: desfase }], …] en un ciclo de P s; u = segundos dentro del ciclo */
  function posa(A, u) { const S = A.seg; let i = S.length - 1; while (i > 0 && S[i][0] > u) i--; const s = S[i], ts = u - s[0], fad = .25, F = (sg, tt) => { const cp = A.clips[sg[1]]; if (!cp) return 0; const o = sg[2] || {}, d = cp.duration, x = tt * (o.v || 1) + (o.o || 0); return o.l ? ((x % d) + d) % d : Math.min(d - .001, Math.max(0, x)); };
    const prev = i > 0 ? S[i - 1] : S[S.length - 1], wc = Math.min(1, ts / fad); for (const k in A.acc) { A.acc[k].enabled = false; A.acc[k].weight = 0; }
    const a = accion(A, s[1]); if (a) { a.enabled = true; a.weight = wc; a.time = F(s, ts); }
    if (wc < 1) { const ap = accion(A, prev[1]); if (ap && prev[1] !== s[1]) { ap.enabled = true; ap.weight = 1 - wc; ap.time = F(prev, (u - prev[0] + (i > 0 ? 0 : A.P)) ); } else if (a) a.weight = 1; }
    A.mx.update(0); }
  /* brazo de la espada: apunta hacia delante (z del personaje) con k = 0 … 1, por encima de lo que ponga el clip; el sable cambia de la guardia al empuje */
  const mt = new T.Matrix4(), qA = new T.Quaternion(), qB = new T.Quaternion(), qRest = {};
  /* el empuje: brazo y antebrazo se orientan hacia delante del personaje (hacia el rival) y el sable sigue el antebrazo; k de 0 a 1 mezcla con la animación */
  const eD = V3(0, 0, 0), eP = V3(0, 0, 0), eC = V3(0, 0, 0), eQa = new T.Quaternion(), eQb = new T.Quaternion(), eQc = new T.Quaternion(), eY = V3(0, 1, 0);
  function apunta(b, hijo, D, k) { b.parent.updateWorldMatrix(true, false); b.updateWorldMatrix(false, true); b.getWorldPosition(eP); hijo.getWorldPosition(eC); eC.sub(eP).normalize(); eQa.setFromUnitVectors(eC, D); b.getWorldQuaternion(eQb); eQa.multiply(eQb); b.parent.getWorldQuaternion(eQc).invert(); eQc.multiply(eQa); b.quaternion.slerp(eQc, k); b.updateMatrixWorld(true); }
  function empuja(A, k) { if (!A.brazo || !A.sable) return; if (k <= .001) { A.sable.quaternion.copy(A.qGuardia); return; }
    A.G.getWorldQuaternion(eQb); eD.set(0, -.12, 1).normalize().applyQuaternion(eQb);
    apunta(A.brazo, A.ante, eD, k); apunta(A.ante, A.mano, eD, k);
    /* el sable: su eje y (hoja) sigue a la dirección del empuje */
    A.mano.updateWorldMatrix(true, false); A.mano.getWorldQuaternion(eQa).invert(); eQb.setFromUnitVectors(eY, eD).premultiply(eQa);
    A.sable.quaternion.slerpQuaternions(A.qGuardia, eQb, k); }

  const ACT = [];   /* todos los personajes animados: { G, mx, ... } */
  /* v53 pasada 3 · liberación: motor.quita() recorre `tira` y llama a dispose() de cada uno; esto suelta lo que three.js no ve colgando de W (huesos, mezcladores, clips, geometrías y texturas de los GLB) */
  const descarta = G => { if (!G) return; G.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); };
  tira.push({ dispose() { fin = true; } });
  const unaVez = { hecho: false };
  function personajes(res) {
    if (fin) { (res || []).forEach(r => r && descarta(r.scene)); return; }   /* el viaje se cerró mientras cargaba: no se añade nada a un mundo ya descartado */
    if (!res || !res[0]) { console.warn('WILD WATERS · sin esqueletos: la cueva queda con el atrezo'); return; }
    const PG = res[0], HG = res[1], CP = res[2], clipsP = {}, clipsH = {};
    PG.animations.forEach(a => { clipsP[a.name] = a; }); if (CP) CP.animations.forEach(a => { clipsH[a.name] = a; });
    /* material de los esqueletos: textura de paleta de KayKit, con el sombreado de la gruta */
    let mapa = null; PG.scene.traverse(o => { if (o.isSkinnedMesh && o.name === 'Skeleton_Minion_1') mapa = o.material.map; });
    if (mapa) { mapa.encoding = T.LinearEncoding; mapa.needsUpdate = true; tira.push(mapa); }
    /* v53.5 · P7 · los esqueletos ya no son blancos quemados y lisos: hueso viejo con manchas, grietas y mugre (textura propia por triplanar en el espacio local del modelo, así sigue a los huesos) y menos luz */
    /* v53.19 · P8 · hueso mate y limpio (el de antes, con 300 manchas, grietas y 900 motas, se leía como cortezas de pan arrugadas): base marfil, manchas muy grandes y suaves de poca opacidad y solo un puñado de pelos de grieta */
    const tHueso = lienzo(256, 256, (x, w, h) => { const r = c.semilla(4411); x.fillStyle = '#d6ccb0'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const px = r() * w, py = r() * h, rad = 40 + r() * 70, osc = r() < .6, g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, osc ? 'rgba(112,88,52,' + (.05 + r() * .07) + ')' : 'rgba(255,248,226,' + (.07 + r() * .08) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g;
        for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { x.save(); x.translate(dx, dy); x.fillRect(px - rad, py - rad, rad * 2, rad * 2); x.restore(); } }
      x.lineCap = 'round'; for (let i = 0; i < 5; i++) { let px = r() * w, py = r() * h, an = r() * TAU; x.strokeStyle = 'rgba(80,58,34,' + (.12 + r() * .1) + ')'; x.lineWidth = .8; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { an += (r() - .5) * .7; px += Math.cos(an) * (5 + r() * 8); py += Math.sin(an) * (5 + r() * 8); x.lineTo(px, py); } x.stroke(); } });
    tHueso.wrapS = tHueso.wrapT = T.RepeatWrapping;
    const mSk = (t) => piel({ tex: tHueso, tri: 1, local: 1, rep: .7, tinte: t || [.5, .46, .4], cueva: 1, brillo: .1 }), mSkA = [mSk([.43, .39, .33]), mSk([.4, .4, .42]), mSk([.45, .4, .34])]   /* v53.19 · P10 · marfil sucio (~0,5): con el farol y el foco de proa el hueso ya no se quema en blanco y se leen costillas y cuencas */   /* hueso con un matiz distinto por esqueleto */, mOjo = piel({ emi: [3.0, 2.3, .35], tinte: [0, 0, 0], cueva: 1 });
    const mBase = () => c.objeto({ vcol: 1, cueva: 1, brillo: .6 });
    /* molde de un esqueleto: el grafo con solo sus dos mallas (cuerpo y ojos) */
    const MOL = {}; const molde = n => { if (MOL[n]) return MOL[n]; const b = T.SkeletonUtils.clone(PG.scene), sobra = []; b.traverse(o => { if (o.isSkinnedMesh && o.name.indexOf(n) !== 0) sobra.push(o); }); sobra.forEach(o => o.parent.remove(o)); return (MOL[n] = b); };
    const hueso = (o, n) => { let h = null; o.traverse(b => { if (!h && b.isBone && b.name === n) h = b; }); return h; };
    /* un personaje: raíz con sus mallas, mezclador, huesos y complementos */
    function esqueleto(n, esc, vari) { const o = T.SkeletonUtils.clone(molde(n)), G = new T.Group(), mx = new T.AnimationMixer(o); o.traverse(m => { if (m.isSkinnedMesh) { m.frustumCulled = false; m.material = m.name.slice(-2) === '_2' ? mOjo : mSkA[vari || 0]; } }); G.add(o); G.scale.setScalar(esc || 1);
      const A = { G, o, mx, acc: {}, cab: hueso(o, 'head'), mano: hueso(o, 'handslotr'), brazo: hueso(o, 'upperarmr'), ante: hueso(o, 'lowerarmr'), clips: clipsP, esc: esc || 1, esqueleto: 1 }; if (!A.cab || !A.mano) console.warn('WILD WATERS · huesos del esqueleto', !!A.cab, !!A.mano); return A; }
    /* captura la orientación de reposo (en el espacio local del personaje) de brazo y antebrazo y prepara el sable */
    const prepara = A => { A.o.updateMatrixWorld(true); const Qi = A.o.getWorldQuaternion(new T.Quaternion()).invert(); A.qr = [A.brazo, A.ante].map(b => b ? b.getWorldQuaternion(new T.Quaternion()).premultiply(Qi) : null); A.P = 12; };
    /* un sable en la mano derecha: en guardia hacia arriba (eje y de la mano), al empujar a lo largo del antebrazo (eje x de la mano) */
    const daSable = (A, col) => { const g = new T.Group(), m = malla(sable(1.0), mColC, g); m.scale.setScalar(1.15); A.mano.add(g); A.sable = g; A.qGuardia = new T.Quaternion().setFromEuler(eu.set(0, 0, 0)); A.qEmpuje = new T.Quaternion().setFromEuler(eu.set(0, 0, -Math.PI / 2)); g.quaternion.copy(A.qGuardia); g.position.set(0, 0, 0); };
    /* complementos de la cabeza: un soporte que anula la orientación del hueso en reposo, para colocarlos con los ejes del personaje (y arriba, z al frente) */
    const sube = (L, dy) => L.map(p => { const f = p[2]; return [p[0], p[1], o => { f(o); o.position.y += dy; }]; });
    const daCabeza = (A, L, y, e) => { A.o.updateMatrixWorld(true); const Qi = A.o.getWorldQuaternion(new T.Quaternion()).invert(), H = new T.Group(); H.quaternion.copy(A.cab.getWorldQuaternion(new T.Quaternion()).premultiply(Qi)).invert(); A.cab.add(H); const m = malla(L, mNeg, H); m.position.y = y; m.scale.setScalar(e || 1); return m; };

    /* v53.19 · P10 · capa de pirata colgada del pecho (mismo soporte que los complementos de la cabeza): media campana abierta por delante, con ribete dorado */
    const daCapa = (A, col, e) => { const b = hueso(A.o, 'chest') || hueso(A.o, 'spine'); if (!b) return; A.o.updateMatrixWorld(true); const Qi = A.o.getWorldQuaternion(new T.Quaternion()).invert(), H = new T.Group(); H.quaternion.copy(b.getWorldQuaternion(new T.Quaternion()).premultiply(Qi)).invert(); b.add(H);
      const gC = new T.CylinderGeometry(.3, .52, 1.05, 12, 3, true, Math.PI * .5 + .32, Math.PI - .64); gC.translate(0, -.42, -.05); const gR = new T.CylinderGeometry(.53, .53, .06, 12, 1, true, Math.PI * .5 + .32, Math.PI - .64); gR.translate(0, -.93, -.05);
      const m = malla([[gC, col, () => {}], [gR, ORO, () => {}], P(caja(.62, .07, .1), ORO, 0, .1, .1)], mNeg, H); m.scale.setScalar(e || 1); return m; };

    /* ---------------- instancias ---------------- */
    const pon = (A, U, lx, lz, ly, ry, vis) => { const p = U.mundo(lx, lz); A.G.position.set(p.x, .55 + (ly || 0), p.z); A.G.rotation.y = U.ry + (ry || 0); A.G.userData.base = A.G.scale.x; A.r = vis || 40; ACT.push(A); GRUPOS.push(A.G); c.pon(A.G, p.x, p.z, 4, 1); A.x = p.x; A.z = p.z; return A; };
    DBG.act = ACT; DBG.grupos = GRUPOS;

    /* guardia: un esqueleto sentado en el barril con pañuelo rojo y parche */
    { const A = esqueleto('Skeleton_Minion', 1.15, 0); daCabeza(A, sube(panuelo(ROJO), .32).concat(parche()), .42, 1); prepara(A); A.seg = [[0, 'Sit_Chair_Idle', { l: 1 }]]; A.P = 12; A.sin = 1; pon(A, MU.guardia, 1.15, -.9, .12, Math.PI * .9); A.off = rnd() * 3; }

    /* duelo: A (sable, pañuelo azul) y B (tricornio, parche); ciclo de 12 s sincronizado con el paso de la barca */
    const U = MU.duelo, LZ = .8, YD = Math.atan2(.7, 1.6);   /* v53.3 · P5: la barca llega por el lado +x y los ve en un ángulo de 30-70° respecto al tablado: la víctima (B) va delante, junto a la vía, y el espadachín (A) 1,6 m más atrás y al otro lado; la línea que los une queda siempre cruzada a la visual */
    /* v53.19 · P10 · a escala legible (1,2 → 1,6), con tricornio grande de color (granate con galón y negro con galón: se recortan sobre la roca) y capa */
    const ESD = 1.3,   /* v53.75 · Josep 17-12: piratas demasiado grandes (1,6 → 1,3; guardias 1,3-1,4 → 1,05-1,1) */  dA = esqueleto('Skeleton_Minion', ESD, 0), dB = esqueleto('Skeleton_Minion', ESD, 1);
    daCabeza(dA, sube(tricornio(0x6e1c24), .3).concat(parche()), .42, 1.25); daCabeza(dB, sube(tricornio(0x1d1a26), .28).concat([P(esf(.17, 1, 1, .35, 8), 0x0a0a0c, -.16, 0, .35)]), .42, 1.25);
    daCapa(dA, 0x8e1d1d, 1); daCapa(dB, 0x23345e, 1);
    daSable(dA); daSable(dB); prepara(dA); prepara(dB);
    dA.P = dB.P = 12;
    dA.seg = [[0, 'Taunt', { l: 1 }], [1.6, 'Idle_B', { l: 1, v: 1.5 }], [2.6, '2H_Melee_Attack_Spin', { v: 2.2, o: .6 }], [4.2, 'Block', { l: 1 }], [5.0, 'Idle', { l: 1 }], [5.85, 'Taunt', { l: 1 }], [6.3, 'Cheer', { l: 1 }], [8.4, 'Idle_B', { l: 1 }]];
    dB.seg = [[0, 'Idle_B', { l: 1 }], [2.4, 'Block', { l: 1 }], [3.6, 'Idle', { l: 1 }], [4.6, '2H_Melee_Attack_Spin', { v: 2.0, o: .5 }], [5.45, 'Hit_A', { v: 1.1 }], [6.1, 'Idle', { l: 1 }], [8.5, 'Spawn_Ground_Skeletons', { v: 1.12 }], [11.9, 'Idle', { l: 1 }]];
    pon(dA, U, -.35, 0, 0, YD, 70); pon(dB, U, .35, 1.6, 0, YD + Math.PI, 70);   /* frente a frente a lo largo del embarcadero y pegados al borde de la vía (a 3,3 m del eje): de lado desde la barca */
    /* B queda frente a A; A empuja el sable en [5,2 … 5,75] y B se deshace en 5,75 */
    const tD = MU.duelo.i; dA.duelo = 'A'; dB.duelo = 'B'; DBG.duelo = { A: dA, B: dB };
    /* v53.19 · P10 · la estocada cae 3,3 s antes de pasar el muelle (antes 1,55): a 11-12 m, con el tablado a un tercio del encuadre, y la desaparición (1,8 s) acaba aún dentro del cuadro */
    const DU = { U, t0: tK(32.2) - 3.3 - 5.75, tKill: 5.75, ult: -1, luz: c.luz(U.mundo(0, 0).x, 1.6, U.mundo(0, 0).z, [0, 0, 0], 9, 0) };
    DU.luz.c[0] = DU.luz.c[1] = DU.luz.c[2] = 0;
    /* v53.19 · P10 · luz de hueso, no foco blanco: clave cálida de farol por delante y de lado, contraluz frío por detrás y el farol del muelle más bajo (antes 1,9/1,7/1,4 en vertical: el hueso se quemaba en blanco) */
    { const w = U.mundo(1.9, LZ + 3.0); c.luz(w.x, .55 + 2.3, w.z, [1.0, .7, .42], 9, 0); const w2 = U.mundo(-1.6, -1.2); c.luz(w2.x, .55 + 2.9, w2.z, [.28, .48, 1.05], 8, 0); if (U.luz) U.luz.c = [1.5, .78, .26]; }
    /* un tercer esqueleto mira desde el barril y vitorea */
    { const A = esqueleto('Skeleton_Minion', 1.35, 2); daCabeza(A, panuelo(0x2a6a3a), .74, 1); prepara(A); A.seg = [[0, 'Cheer', { l: 1, v: .9 }]]; A.P = 12; pon(A, U, -2.0, -1.3, .0, Math.PI * .25 + .2); A.off = 1.3; A.sin = 1; }
    DBG.DU = DU;

    /* v53.19 · P10 · esqueletos de guardia de los puestos nuevos: el de la horca de pie con sable y tricornio, el artillero de la avanzada, y en el fondo uno sentado y otro que se burla de la barca */
    DBG.clips = Object.keys(clipsP);
    const guarda = (nom, lx, lz, ly, ry, esc, vari, seg, cab, off) => { const A = esqueleto('Skeleton_Minion', esc, vari); if (cab) daCabeza(A, cab, .42, 1.2); prepara(A); A.seg = seg; A.P = 12; A.sin = 1; A.off = off || 0; pon(A, MU[nom], lx, lz, ly || 0, ry || 0, 40); return A; };
    { const A = guarda('horca', -.3, .5, 0, .35, 1.1, 0, [[0, 'Idle_B', { l: 1, v: .7 }], [6, 'Taunt', { l: 1, v: .8 }], [8.5, 'Idle_B', { l: 1, v: .7 }]], sube(tricornio(0x3a2416), .3), .4); daSable(A); daCapa(A, 0x5a1414, .95); }
    guarda('avanzada', .0, .1, 0, -.6, 1.08, 2, [[0, 'Idle', { l: 1 }], [3, 'Cheer', { l: 1, v: .8 }], [5.5, 'Idle', { l: 1 }]], sube(panuelo(ROJO), .32).concat(parche()), 2.1);
    guarda('guardia2', 1.4, -1.0, .85, Math.PI * .85, 1.05, 1, [[0, 'Sit_Chair_Idle', { l: 1 }]], sube(panuelo(AZUL), .32), 0);
    { const A = guarda('guardia2', -.4, .5, 0, .2, 1.1, 0, [[0, 'Taunt', { l: 1, v: .9 }], [4, 'Idle_B', { l: 1 }], [7, 'Cheer', { l: 1 }], [9.5, 'Idle_B', { l: 1 }]], sube(tricornio(0x1d1a26), .28), 3.3); daSable(A); }

    /* el capitán: el herrero con otra pintura (casaca roja y camisa de rayas, barba y pelo negros), sombrero de tres picos, parche y sable; sentado en su trono */
    if (HG) { const H = T.SkeletonUtils.clone(HG.scene), G = new T.Group(); let sm = null; H.traverse(o => { if (o.isSkinnedMesh) sm = o; });
      if (sm) { const g0 = sm.geometry, g = g0.clone(), co = g.attributes.color; if (co) { const N = g.attributes.position; for (let i = 0; i < co.count; i++) { const r = co.getX(i), gg = co.getY(i), b = co.getZ(i), y = N.getY(i), mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), alto = y > .45;
            if (mn > .72) { const rayas = Math.floor((y + 1) * 9) % 2; co.setXYZ(i, rayas ? .78 : .86, rayas ? .1 : .84, rayas ? .1 : .8); }   /* camisa blanca → rayas rojas */
            else if (r > gg && gg > b && mx < .62 && mx > .06 && mx - mn > .03) { if (alto) co.setXYZ(i, .05, .04, .045); else co.setXYZ(i, r * .9 + .22, gg * .15, gg * .15); }   /* marrones: pelo y barba negros, delantal → casaca roja */ } co.needsUpdate = true; }
        sm.geometry = g; geos.push(g); }
      const mH = piel({ vcol: 1, cueva: 1, brillo: .5 }); H.traverse(o => { if (o.isSkinnedMesh) { o.material = mH; o.frustumCulled = false; } }); G.add(H);
      const mx = new T.AnimationMixer(H), A = { G, o: H, mx, acc: {}, clips: {}, cab: hueso(H, 'mixamorigHead'), mano: hueso(H, 'mixamorigRightHand'), P: 12, humano: 1 };
      /* los clips de Mevi/Mixamo, con la cadera a la medida del herrero */
      const hip = hueso(H, 'mixamorigHips'), hue = {}; H.traverse(b => { if (b.isBone) hue[b.name] = 1; });
      /* la escala de la cadera sale de la postura de pie (Idle_A): así las sedentes conservan su caída */
      const idl = clipsH.Idle_A && clipsH.Idle_A.tracks.find(t => /Hips\.position$/.test(t.name)), fH = idl && idl.values[1] ? hip.position.y / idl.values[1] : 1;
      Object.keys(clipsH).forEach(nm => { const c2 = clipsH[nm].clone(); c2.tracks = c2.tracks.filter(t => hue[t.name.split('.')[0]]); const tr = c2.tracks.find(t => /Hips\.position$/.test(t.name)); if (tr && hip) { const v = tr.values, x0 = v[0], z0 = v[2]; for (let j = 0; j < v.length; j += 3) { v[j] = hip.position.x; v[j + 1] *= fH; v[j + 2] = hip.position.z; } } A.clips[nm] = c2; });
      /* a su altura y con los pies en el suelo */
      H.updateMatrixWorld(true); { const bx = new T.Box3().setFromObject(H), k = 1.5 / Math.max(.01, bx.max.y - bx.min.y); H.scale.setScalar(k); H.position.y = -bx.min.y * k; DBG.capK = [bx.min.y, bx.max.y, k, fH]; }
      DBG.cap = A; if (A.cab) { daCabeza(A, tricornio(0x1c1218).concat(parche().map(p => { const f = p[2]; return [p[0], p[1], o => { f(o); o.position.y -= .22; }]; })), .22, 1.0); }
      if (A.mano) { const g = new T.Group(), m = malla(sable(.8), mColC, g); g.rotation.set(0, 0, -Math.PI / 2); A.mano.add(g); }
      A.seg = [[0, 'Sit_Chair_Idle', { l: 1 }]]; A.esc = 1; A.sin = 1; pon(A, MU.capitan, 0, -.8, -.36, 0, 40); A.off = 0; }

    ACT.forEach(A => { if (A.seg) posa(A, 0); A.G.updateMatrixWorld(true); });
    tira.push({ dispose() {
      ACT.forEach(A => { try { A.mx.stopAllAction(); A.mx.uncacheRoot(A.o); A.o.traverse(m => { if (m.isSkinnedMesh && m.skeleton) m.skeleton.dispose(); }); } catch (e) { /* ya liberado */ } });
      unaVez.hecho = false; ACT.length = 0; Object.keys(MOL).forEach(n => descarta(MOL[n])); res.forEach(r => r && descarta(r.scene)); } });
    unaVez.hecho = true;
  }

  /* ============================================================ el duelo, el tiempo ============================================================ */
  const wp = V3(0, 0, 0), ESC = () => (DBG.duelo && DBG.duelo.A.esc) || 1;
  ANI.push((est, dt, t, tr) => {
    for (const nom in MU) { const Z = MU[nom]; if (Z.G.visible && Math.hypot(est.pos.x - Z.o.x, est.pos.z - Z.o.z) > (Z.vis || 78)) Z.G.visible = false; }   /* los embarcaderos lejanos no se dibujan (cuida las llamadas de dibujo a la entrada) */
    if (!unaVez.hecho) return; const DU = DBG.DU, dA = DBG.duelo.A, dB = DBG.duelo.B;
    for (let i = 0; i < ACT.length; i++) { const A = ACT[i], d = Math.hypot(est.pos.x - A.x, est.pos.z - A.z), s = A.G.userData.base || 1; const vis = A.G.visible && d < A.r + 8; A.G.visible = vis; if (!vis) continue; const f = 1 - ss(A.r - 6, A.r + 6, d); A.G.scale.setScalar(s * Math.max(.001, f)) ; if (A.duelo || d > A.r) continue;
      if (A.sin) { A.seg && posa(A, ((tr + (A.off || 0)) % (A.P || 12))); } }
    if (!dA.G.visible && !dB.G.visible) return;
    const u = (((t - DU.t0) % 12) + 12) % 12;
    /* A: empuje del sable de 5,1 a 5,85 (ida y vuelta) */
    { const k = u > 5.0 && u < 6.1 ? Math.sin(Math.PI * cl((u - 5.0) / 1.1, 0, 1)) : 0; posa(dA, u); posa(dB, u); empuja(dA, k); empuja(dB, 0); dA.G.position.copy(dA.G.userData.p0 || (dA.G.userData.p0 = dA.G.position.clone())); const fw = v1.set(Math.sin(dA.G.rotation.y), 0, Math.cos(dA.G.rotation.y)); dA.G.position.addScaledVector(fw, .32 * k);
      /* B vuelve a su sitio y se retrae un poco al ser atravesado */
      dB.G.position.copy(dB.G.userData.p0 || (dB.G.userData.p0 = dB.G.position.clone())); const kk = ss(5.4, 5.85, u) * (1 - ss(5.9, 6.2, u)); dB.G.position.addScaledVector(v2.set(-Math.sin(dA.G.rotation.y), 0, -Math.cos(dA.G.rotation.y)), -.18 * kk);
      /* v53.19 · P10 · B se deshace en 1,8 s (5,85 → 7,65): sube 0,9 m y se encoge dentro de una columna de humo morado; vuelve a levantarse del suelo en 8,5 */
      const vivo = u < 5.85 || u >= 8.5; dB.G.userData.vivo = vivo; const ap = ss(8.5, 8.8, u), des = ss(5.95, 7.65, u), es = dB.G.userData.base * Math.max(.001, u < 5.85 ? 1 : u < 7.65 ? 1 - des * (.35 + .65 * des) : u < 8.5 ? .001 : ap);
      dB.G.position.y += u >= 5.85 && u < 8.5 ? .9 * ss(5.9, 7.65, u) : 0; dB.G.rotation.y = dB.G.userData.ry0 === undefined ? (dB.G.userData.ry0 = dB.G.rotation.y) : dB.G.userData.ry0 + (u >= 5.85 && u < 8.5 ? 2.2 * des * des : 0);
      dB.G.scale.setScalar(es * (dB.G.visible ? 1 : 0.001)); }
    /* el choque de los sables: chispas doradas cortas en el punto de contacto (ataque de A contra la guardia de B, el de B contra A y la estocada) */
    const pA = dA.G.position, pB = dB.G.position, salto = !(DU.ult >= 0 && u - DU.ult < .5 && u >= DU.ult), cruza = a => !salto && DU.ult < a && u >= a;
    if (dt > 0) { for (const ag of [3.15, 3.55, 5.05, 5.5]) if (cruza(ag)) { const fin = ag === 5.5; v1.set(mz(pA.x, pB.x, .55), pA.y + (fin ? 1.15 : 1.5) * ESC(), mz(pA.z, pB.z, .55)); for (let n = 0; n < (CONF ? 8 : 22); n++) { const a = rnd() * TAU, e = rnd() * 2 - 1; v2.set(Math.cos(a) * (1.2 + rnd() * 2.2), e * 1.6 + .8, Math.sin(a) * (1.2 + rnd() * 2.2)); c.CHI.emite({ p: v1, w: v2, d: .25 + rnd() * .25, g: 6, r0: .09 + rnd() * .05, r1: .01, c: [2.6, 1.7, .55], a: CONF ? .6 : 1 }); } DU.choque = u; }
      /* la desaparición: humo morado que sube en columna, motas de luz lila que ascienden despacio (no confeti) y una luz morada que sube con él */
      if (!salto && u >= 5.85 && u < 7.7) { DU.acH = (DU.acH || 0) + dt * (CONF ? 20 : 42); DU.acM = (DU.acM || 0) + dt * (CONF ? 6 : 16);
        while (DU.acH > 1) { DU.acH -= 1; const a = rnd() * TAU, r = rnd() * .45, k = ss(5.85, 7.65, u); v1.set(pB.x + Math.cos(a) * r, pB.y - .3 + rnd() * 1.6 + k * .8, pB.z + Math.sin(a) * r); v2.set((rnd() - .5) * .35, .7 + rnd() * .9, (rnd() - .5) * .35); c.PAR.emite({ p: v1, w: v2, d: 1.7 + rnd() * .7, g: -.25, r0: .35 + rnd() * .2, r1: 1.3 + rnd() * .6, c: rnd() < .5 ? [.8, .46, 1.2] : [.6, .38, 1.0], a: CONF ? .32 : .55 }); }
        while (DU.acM > 1) { DU.acM -= 1; const a = rnd() * TAU, r = rnd() * .5; v1.set(pB.x + Math.cos(a) * r, pB.y + .2 + rnd() * 1.4, pB.z + Math.sin(a) * r); v2.set((rnd() - .5) * .25, .9 + rnd() * 1.1, (rnd() - .5) * .25); c.CHI.emite({ p: v1, w: v2, d: 1.1 + rnd() * .6, g: -.3, r0: .1 + rnd() * .06, r1: .02, c: [1.5, .9, 2.4], a: CONF ? .45 : .85 }); } }
      /* al volver (8,5) se levanta del suelo entre un poco de humo bajo */
      if (cruza(8.5)) for (let n = 0; n < (CONF ? 8 : 18); n++) { const a = rnd() * TAU, r = .2 + rnd() * .5; v1.set(pB.x + Math.cos(a) * r, pB.y + .1, pB.z + Math.sin(a) * r); v2.set(Math.cos(a) * .5, .3 + rnd() * .5, Math.sin(a) * .5); c.PAR.emite({ p: v1, w: v2, d: 1.5 + rnd() * .6, g: 0, r0: .3, r1: 1.2, c: [.36, .3, .6], a: CONF ? .2 : .32 }); } }
    DU.ult = u;
    { const f = ss(5.8, 6.15, u) * (1 - ss(7.1, 8.0, u)), ch = DU.choque !== undefined && u >= DU.choque ? Math.exp(-(u - DU.choque) * 14) : 0, kc = CONF ? .35 : 1;
      DU.luz.p.set(pB.x, pB.y + 1.1 + 1.4 * ss(5.85, 7.65, u), pB.z); DU.luz.c[0] = (1.25 * f + 1.6 * ch) * kc; DU.luz.c[1] = (.5 * f + 1.0 * ch) * kc; DU.luz.c[2] = (2.1 * f + .3 * ch) * kc; }
  });
  REI.push(() => { if (DBG.DU) { DBG.DU.ult = -1; DBG.DU.flash = undefined; DBG.DU.choque = undefined; DBG.DU.acH = DBG.DU.acM = 0; } });

  /* ============================================================ el kraken ============================================================ */
  function kraken(Q) { const kK = 33.05, sKk = sK(kK), iK = R.iDe(sKk), tA = tK(kK) - 6, tF = tK(kK) + .8;
    /* v53.19 · P10 · el kraken sale 22 m más adelante y más cerca del eje (antes 6 m y 0,62 del ancho): la barca lo ve venir de frente, en el tercio central del encuadre, entre t ≈ 194 y 200,
       y se hunde antes de que la barca llegue a su altura (nunca invade el gálibo) */
    const AD = 22, lat0 = -R.RW[iK + AD] * .55;
    const piel2 = (x, y, z, nx, ny, nz) => { const m = .5 + .5 * Math.sin(x * 3.1 + y * 2.3) * Math.sin(z * 2.7 + y), bajo = ss(.1, -.6, ny); return [mz(.07, .13, m) + bajo * .1, .02 + .025 * m + bajo * .03, mz(.05, .1, m) + bajo * .03]; };
    /* v53 pasada 3 · PIEL: relieve (granos, arrugas y poros) en normal y color, repetible, que se proyecta en triplanar sobre las coordenadas locales de cada pieza; húmeda (rugosidad baja)
       para que el foco de proa la haga brillar. Las cabezas y los tentáculos comparten textura y ya no son lisos ni planos. */
    const pielTx = (() => { const N = 256, P8 = 8, h = new Float32Array(N * N), col = new Uint8Array(N * N * 4), nor = new Uint8Array(N * N * 4), K8 = v => Math.max(0, Math.min(255, Math.round(v)));
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, g = c.fbm(u * P8, v * P8, 311, 4, P8), w = c.fbm(u * 24, v * 24, 77, 3, 24), a = 1 - Math.abs(2 * c.fbm(u * 12 + .3, v * 6, 123, 3, 12) - 1), po = c.fbm(u * 48, v * 48, 9, 2, 48);
        h[j * N + i] = g * .5 + w * .22 + Math.pow(a, 3) * .3 + po * .18; }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, hh = h[j * N + i], dx = h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N], dy = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i], gr = K8(150 + (hh - .5) * 210);
        col[k] = gr; col[k + 1] = K8(gr * .93); col[k + 2] = K8(gr * .96); col[k + 3] = K8(46 + (1 - hh) * 70);                       /* alfa = rugosidad: húmeda, más mate en los surcos */
        nor[k] = K8(128 - dx * 520); nor[k + 1] = K8(128 - dy * 520); nor[k + 2] = K8(120 + hh * 135); nor[k + 3] = 255; }
      const dt = d => { const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; tira.push(t); return t; };
      return [dt(col), dt(nor)]; })();
    const matK = (extra, rep) => { const m = ondea(Object.assign({ tex: pielTx, tri: 1, local: 1, rep, tinte: [1.9, 1.85, 1.9], vcol: 1, cueva: 1, brillo: 1.6, lados: 1 }, extra.o || {}), extra.f || ''); return m; };
    const mK = matK({ o: { emi: [.03, .004, .01] }, f: 'float lg=length(lp.yz)*.1;lp.x+=sin(uT*2.3+lg*5.+modelMatrix[3].x*.7+modelMatrix[3].z*.9)*.55*lg*lg;lp.z+=sin(uT*1.7+lg*4.2+modelMatrix[3].z*.5)*.35*lg*lg;' }, .55);
    const mC = matK({ o: { emi: [.02, .003, .008] } }, .3);   /* cabeza */
    const mPico = c.objeto({ vcol: 1, cueva: 1, brillo: 2.2, lados: 1 }), mNeg2 = c.objeto({ tinte: [.012, .01, .012], cueva: 1, brillo: 2.5, lados: 1 });
    const mEsc = c.objeto({ vcol: 1, cueva: 1, brillo: 2.4, lados: 1 }), mIris = c.objeto({ vcol: 1, cueva: 1, emi: [.9, .42, .03], tinte: [1, 1, 1], brillo: 1.5, lados: 1 }), mBri = emi(5, 5, 4.5, 1);
    const pc = enI(iK + AD, lat0, 0), ryC = mira2(pc, R.P[iK]), Gk = new T.Group(); Gk.position.set(pc.x, -14, pc.z); c.pon(Gk, pc.x, pc.z, 18, 1); GRUPOS.push(Gk);
    /* cabeza: mucha más resolución (icosfera de detalle 14 en vez de 3) y normales suaves */
    const gC = c.bola(T, 14, (x, y, z) => { const n = c.fbm(x * 1.7 + 3, y * 1.7 + z, 91, 3), a = y > 0 ? 1 + y * .75 : 1; return [x * 4.2 * (1 + n * .18), y * 4.4 * a + (y > 0 ? -z * y * 1.6 : 0), z * 3.9 * (1 + n * .18) - (y > 0 ? y * 2.8 : 0)]; });
    const LH = [P(gC, piel2, 0, 0, 0)];
    /* ceño: dos arcadas de hueso blando (elipsoides), no cajas; el ojo queda bajo ellas */
    [-1, 1].forEach(s => { LH.push(P(esf(1, 1.25, .72, .82, 20), piel2, s * 2.0, 1.55, 3.3, 0, s * .42, s * .5), P(esf(1, 1.45, .42, .8, 18), [.13, .035, .07], s * 2.1, 2.2, 3.0, .1, s * .3, s * .6)); });   /* párpado pesado y ceja: el lado de dentro más bajo = ceño */
    /* dorsal con púas: conos de 12 caras */
    for (let j = 0; j < 7; j++) LH.push(P(new T.ConeGeometry(.35, 1.4 + (j % 2) * .5, 12, 2), [.08, .02, .04], (j - 3) * .6, 4.3 - Math.abs(j - 3) * .35, -1.8 + Math.abs(j - 3) * .2, -.55, 0, (j - 3) * .12));
    const cab = malla(LH, mC, Gk);
    /* ojos: esclerótica húmeda, iris ámbar que alumbra (casquete con degradado), pupila rasgada y un brillo; todo con volumen */
    const casquete = (rad, th, sx, sy, f) => { const g = new T.SphereGeometry(rad, 28, 8, 0, TAU, 0, th); g.rotateX(Math.PI / 2); g.scale(sx, sy, 1); const p = g.attributes.position, cc = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const a = Math.acos(Math.min(1, Math.max(-1, p.getZ(i) / rad))) / th, k = f(a); cc[i * 3] = k[0]; cc[i * 3 + 1] = k[1]; cc[i * 3 + 2] = k[2]; } g.setAttribute('color', new T.BufferAttribute(cc, 3)); geos.push(g); return g; };
    const gEsc = esf(.86, 1, 1.05, .85, 28), gIris = casquete(.88, .98, 1, 1.05, a => a < .3 ? [1.0, .62, .06] : a < .85 ? [mz(1.0, .75, ss(.3, .85, a)), mz(.55, .26, ss(.3, .85, a)), .02] : [.3, .1, .01]), gPup = casquete(.9, .8, .2, 1.05, a => [.005, .003, .003]);
    const gBri = esf(.1, 1, 1, .6, 8);
    { const cc = new Float32Array(gEsc.attributes.position.count * 3); for (let i = 0; i < gEsc.attributes.position.count; i++) { const z = gEsc.attributes.position.getZ(i) / .76, k = mz(.52, .86, ss(-.2, .8, z)); cc[i * 3] = k * .9; cc[i * 3 + 1] = k * .8; cc[i * 3 + 2] = k * .5; } gEsc.setAttribute('color', new T.BufferAttribute(cc, 3)); geos.push(gEsc); }
    [-1, 1].forEach(s => { const O = new T.Group(); O.position.set(s * 2.0, .85, 3.25); O.rotation.set(0, s * .42, 0); Gk.add(O);
      const e1 = new T.Mesh(gEsc, mEsc), e2 = new T.Mesh(gIris, mIris), e3 = new T.Mesh(gPup, mNeg2), e4 = new T.Mesh(gBri, mBri); e2.scale.set(1, 1, .86); e3.scale.set(1, 1, .865); e4.position.set(-s * .22, .34, .7); e4.rotation.y = -s * .2; O.add(e1, e2, e3, e4); });
    /* pico y colmillos: curvas suaves (icosferas deformadas) y conos de 12 caras en lugar de cuñas de 7 */
    const pico = new T.Group(); pico.position.set(0, -.9, 3.9); Gk.add(pico);
    const gUp = c.bola(T, 9, (x, y, z) => [x * .95, y * .5 - Math.max(0, z) * .34 - Math.pow(Math.max(0, z), 2) * .22 + .05, z * 1.35 + .85]), gLo = c.bola(T, 8, (x, y, z) => [x * .78, y * .38 - .3 + Math.max(0, z) * .12, z * 1.05 + .65]);
    geos.push(gUp, gLo);
    const LP = [P(gUp, [.24, .14, .08], 0, 0, 0)], LQ = [P(gLo, [.19, .11, .065], 0, 0, 0)];
    for (let j = 0; j < 7; j++) { const a = (j / 6 - .5) * 2.4; LP.push(P(new T.ConeGeometry(.12, .62, 12, 1), [.93, .91, .84], Math.sin(a) * .95, -.3, 1.3 + Math.cos(a) * .12, Math.PI, 0, 0)); LQ.push(P(new T.ConeGeometry(.1, .46, 12, 1), [.93, .91, .84], Math.sin(a) * .75, -.1, 1.15 + Math.cos(a) * .1, 0, 0, 0)); }
    malla(LP, mPico, pico); const mand = malla(LQ, mPico, pico); mand.name = 'mandibula';
    Gk.traverse(o => { o.frustumCulled = false; });
    /* luces del kraken: el brillo de los ojos, rojo */
    const lK = c.luz(pc.x - (pc.x - R.P[iK].x) * .45, 3.2, pc.z - (pc.z - R.P[iK].z) * .45, [0, 0, 0], 24, CONF ? 0 : 5), lK2 = c.luz(R.P[iK].x, 6, R.P[iK].z, [0, 0, 0], 26, CONF ? 0 : 2.3);
    /* v53.19 · P10 · relleno para que se lea: luna fría desde arriba y por delante (lado de la barca) y un rebote cálido de antorcha desde abajo a la derecha */
    const pF = enI(iK + AD - 9, lat0 * .35, 0), lF = c.luz(pF.x, 9, pF.z, [0, 0, 0], 22, 0), pF2 = enI(iK + AD - 6, lat0 * .1, 0), lF2 = c.luz(pF2.x, 1.6, pF2.z, [0, 0, 0], 16, 0);
    /* tentáculos: tubo liso (24 lados, 48 tramos) con ventosas de verdad en dos hileras por la cara de abajo; la onda va en el sombreado */
    const tentaculo = (L, r0, rizo, N) => { const cen = []; let y = 0, z = 0; for (let i = 0; i <= N; i++) { const u = i / N, th = rizo * u * u; cen.push([y, z, th]); y += Math.cos(th) * L / N; z -= Math.sin(th) * L / N; }
      const rad = u => r0 * Math.pow(1 - u, .75) + .05, NA = 24, qz = new T.Quaternion(), ZZ = V3(0, 0, 1);
      const cuerpo = c.rejilla(T, N, NA, (u, v) => { const q = cen[Math.round(u * N)], an = v * TAU, r = rad(u); return [Math.cos(an) * r, q[0] + Math.sin(an) * r * Math.sin(q[2]), q[1] + Math.sin(an) * r * Math.cos(q[2])]; }, true);
      const Lt = [[cuerpo, (x, y, z, nx, ny, nz) => piel2(x, y, z, nx, ny, nz), null]];
      const gCup = new T.SphereGeometry(1, 9, 3, 0, TAU, 0, Math.PI / 2), gPit = new T.CircleGeometry(.6, 9); gCup.scale(1, 1, .45); gPit.translate(0, 0, .45);
      let s = .06 * L; while (s < L * .93) { const u = s / L, i = Math.min(N, Math.round(u * N)), q = cen[i], r = rad(u), rc = Math.max(.08, r * .42);
        [-.4, .4].forEach((da, h) => { const an = -Math.PI / 2 + da * (1 + .25 * (1 - u)), ca = Math.cos(an), sa = Math.sin(an), th = q[2], d = V3(ca, sa * Math.sin(th), sa * Math.cos(th)), ph = h * .5 * rc * 2.2; const o = [ca * r * 1.03, q[0] + sa * r * 1.03 * Math.sin(th) + ph * Math.cos(th), q[1] + sa * r * 1.03 * Math.cos(th) - ph * Math.sin(th)]; qz.setFromUnitVectors(ZZ, d);
          const mk = o2 => { o2.position.set(o[0], o[1], o[2]); o2.quaternion.copy(qz); o2.scale.setScalar(rc); };
          Lt.push([gCup.clone(), [.36, .15, .2], mk], [gPit.clone(), [.03, .006, .012], mk]); });
        s += rc * 2.3 + .12; }
      const g = c.fusion(T, K, Lt); geos.push(g); return g; };
    const gTL = tentaculo(17, 1.15, 2.9, 48), gTM = tentaculo(12, .85, 2.3, 40);
    const TEN = [];
    /* [desplazamiento en s, lateral, giro hacia la vía (rad), tamaño, grande] */
    [[-8, -9.5, 0, 1, 1], [-2.5, -11, .1, .95, 1], [4, -10.5, -.1, 1.05, 1], [10, -9, .15, .9, 1], [-6, -15, 0, .8, 0], [16, -14, 0, .85, 0], [2, 9.5, 0, .9, 1], [-5, 11, 0, .85, 0], [11, 10.5, 0, .85, 0], [18, 9, 0, .8, 0]].forEach((q, n) => { const i = R.iDe(sKk + q[0] + 8), o = enI(i, q[1], 0), G = new T.Group(); G.position.set(o.x, -17, o.z);
      /* la punta del tentáculo curva hacia −z local: se gira para que apunte a la vía (a la izquierda, desde −x hacia +x) */
      const hacia = mira2(o, R.P[i]) + Math.PI; G.rotation.y = hacia + q[2] + (q[1] > 0 ? .0 : 0); const m = new T.Mesh(q[4] ? gTL : gTM, mK); m.frustumCulled = false; m.scale.setScalar(q[3]); G.add(m); c.pon(G, o.x, o.z, 16, 1); GRUPOS.push(G); TEN.push({ G, f: rnd() * 9, ret: n * .3, y0: G.rotation.y, azota: n === 3, gr: q[4], o, lat: q[1] }); });
    let rugio = 0, azo = 0, hund = 0, salto = 0, tLunge = tA + 5.0; REI.push(t => { hund = t > tF + 5 ? 1 : 0; rugio = t > tLunge ? 1 : 0; azo = t > tK(kK) + .5 ? 1 : 0; salto = 0; });
    const tAz = tK(kK) - .9, dir = V3(0, 0, 0), pHead = V3(0, 0, 0);
    ANI.push((est, dt, t, tr) => { if (t < tA - 2.5 || t > tF + 9) { Gk.visible = false; TEN.forEach(o => { o.G.visible = false; }); return; }   /* fuera de su escena no se dibuja (estaba bajo el agua) */
      if (!Gk.visible && !(t > tA - 8 && t < tF + 9)) return;
      const sube = ss(tA, tA + 2.8, t) * (1 - ss(tF + 1, tF + 7, t));
      /* acomete hacia la barca al pasar: se adelanta unos 5 m hacia la vía con un tirón */
      const ac = ss(tLunge - .6, tLunge + .5, t) * (1 - ss(tF + 1, tF + 4.5, t)) * .9 + ss(tA + 2, tLunge - 1.5, t) * .15;
      dir.set(R.P[iK + 4].x - pc.x, 0, R.P[iK + 4].z - pc.z).normalize(); pHead.set(pc.x + dir.x * 3.2 * ac, 0, pc.z + dir.z * 3.2 * ac);
      Gk.position.set(pHead.x + Math.sin(tr * .9) * .2, mz(-14, 1.1, sube) + Math.sin(tr * 1.3) * .25 + ac * 1.1, pHead.z + Math.cos(tr * .8) * .2);
      let d = Math.atan2(est.pos.x - Gk.position.x, est.pos.z - Gk.position.z) - Gk.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); Gk.rotation.y += d * Math.min(1, (dt || 0) * 3 + (dt ? 0 : 1)); Gk.rotation.x = -ac * .18 + Math.sin(tr * 1.1) * .03; Gk.rotation.z = Math.sin(tr * .7) * .05;
      /* mandíbula: se abre al rugir y mordisquea */
      const ab = (ss(tLunge - .4, tLunge + .3, t) * (1 - ss(tLunge + 1.8, tLunge + 3, t))) * .9 + .06 * Math.sin(tr * 3); pico.children[1] && (pico.children[1].rotation.x = ab);
      const pu = 1 + (CONF ? 0 : Math.sin(tr * 5.3) * .15) + ac * (CONF ? .2 : .5), kl = sube * pu; lF.c[0] = .42 * sube; lF.c[1] = .6 * sube; lF.c[2] = 1.15 * sube; lF2.c[0] = 1.1 * sube; lF2.c[1] = .55 * sube; lF2.c[2] = .2 * sube; lK.c[0] = .7 * kl; lK.c[1] = .12 * kl; lK.c[2] = .06 * kl; lK2.c[0] = .25 * sube * pu; lK2.c[1] = .04 * sube * pu; lK2.c[2] = .06 * sube * pu;
      if (!hund && dt > 0 && t > tF + 5 && t < tF + 9) { hund = 1; v1.set(pHead.x, .05, pHead.z); c.salpica(v1, 3.0, 30); const sn = c.sonido(); if (sn) sn.chof(1.6, -.6); }
      if (!rugio && dt > 0 && t > tLunge - .1 && t < tLunge + 2.5) { rugio = 1; const sn = c.sonido(); if (sn) { sn.rugido(-.95); sn.chof(2, -.6); } v1.set(pHead.x, .05, pHead.z); c.salpica(v1, 4.2, 54); }
      TEN.forEach(o => { const s2 = ss(tA + .6 + o.ret, tA + 3.4 + o.ret, t) * (1 - ss(tF + o.ret * .5, tF + 6 + o.ret * .5, t)), esp = o.gr ? ss(tLunge - 1.5, tLunge + .8, t) : 0;
        o.G.position.y = mz(-17, -1.5, s2) - esp * .0; o.G.rotation.x = Math.sin(tr * 1.25 + o.f) * .14 - esp * .1; o.G.rotation.z = Math.sin(tr * .95 + o.f * 2) * .12; o.G.rotation.y = o.y0 + Math.sin(tr * .6 + o.f) * .08;
        if (o.azota) { const u = cl((t - tAz) / 1.1, 0, 1), cae = u < .45 ? -.5 * ss(0, .45, u) : mz(-.5, 1.25, ss(.45, .8, u)), vuelve = ss(tAz + 2, tAz + 4.5, t); o.G.rotation.x += cae * (1 - vuelve) * .5;
          if (!azo && dt > 0 && u > .8 && t < tAz + 2) { azo = 1; const q = R.en(est.s + 9, -7.2, 0, v1); q.y = .05; c.salpica(q, 3.6, 44); R.en(est.s + 5.5, -6.8, 0, v2); v2.y = .05; c.salpica(v2, 2.4, 20); const sn = c.sonido(); if (sn) sn.chof(2.4, .7); } } }); });
    DBG.kraken = Gk; return { cab, TEN, Gk, tA, tF, tLunge }; }

  /* ============================================================ API ============================================================ */
  const H = { res: (x, z) => { for (let i = 0; i < RES.length; i++) if (Math.hypot(x - RES[i][0], z - RES[i][1]) < RES[i][2]) return true; return false; }, idolo, kraken,
    /* compila los sombreados de lo nuestro antes de entrar (así nada se atasca al aparecer) */
    compila(Rn, cam) { GRUPOS.forEach(g => { try { Rn.compile(g, cam); } catch (e) { console.warn('WILD WATERS · compila', e); } }); },
    espera: CARGA.then(r => { try { calaveras(r && r[3]); } catch (e) { console.warn('WILD WATERS · cueva · calaveras', e); } return personajes(r); }).catch(e => { console.warn('WILD WATERS · cueva', e); }), muelles: MU, act: ACT };
  return H;   /* v53.19 · el motor lo recibe por ESC.cueva (sin globales colgando tras el viaje) */
};
