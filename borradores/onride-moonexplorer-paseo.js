/* OnRide · MOON EXPLORER · acto 3: el paseo libre por la superficie y por dentro de la base (v53.76, BETA) · mediaservi.com · GPL-3.0
   ORMUNDOS.moonexplorer.paseo(ctx) → { avanza(dt, t, corre, activo), reinicia(), estado, quita() }
   · Se anda con baja gravedad, se vuela a saltos con el propulsor y se conduce el todoterreno. No hay forma de perder: nada hace daño ni se acaba el tiempo.
   · Tres tareas, en el orden que se quiera: limpiar el panel solar, regar el huerto y enchufar la batería. Con las tres, el mirador y el final.
   · Quien no toca nada no se queda parado: a los pocos segundos Mevi guía (piloto automático) y el paseo se completa solo, como un viaje más de OnRide.
   · Mandos · gafas: palanca izquierda andar, derecha girar a saltos de 30° y propulsor (arriba), B/Y subir y bajar del vehículo (gatillo, agarre y A/X son del menú de OnRide)
            · teclado: W A S D, Espacio, F · táctil: mando en pantalla, ▲ y ●.
   · Confort: sin balanceo ni cabeceo de cámara, giro a saltos, viñeta al girar el piloto automático, parpadeo en los cambios de sitio.
   · Por dónde se puede pisar sale del plano que escribe Blender (modelos.json → plano: salas, pasillos, obstáculos). */
(function () {
  'use strict';
  if (!window.ORMUNDOS || !ORMUNDOS.moonexplorer) return;
  const ME = ORMUNDOS.moonexplorer, cl = ME.cl, ss = ME.ss, mz = ME.mz, TAU = Math.PI * 2, G = Math.PI / 180, H = Math.hypot;
  const ang = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const dseg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, u = cl(((x - ax) * dx + (z - az) * dz) / l2, 0, 1); return H(x - ax - dx * u, z - az - dz * u); };

  ME.paseo = function (ctx) { const T = ctx.T, W = ctx.W, C = ctx.C, L = ctx.L, B = ctx.B, P = ctx.P, U = ctx.U, D = ctx.D, RR = ctx.R, op = ctx.op, MOD = ctx.MOD, PL = MOD.plano, LG = MOD.lugares, BX = LG.base[0], BZ = LG.base[1], SUELO = PL.suelo, OJO = ME.CFG.ojo, tira = ctx.tira, TM = ME.TM;
    const son = (n, p, v, r) => { if (ctx.SN) ctx.SN.fx(n, p, v, r); }, tx = U.tx, MEVI = D.mevi, N = B.nodos;

    /* ---------- el plano, en coordenadas del mundo (x este, z sur) ---------- */
    const SAL = {}; Object.keys(PL.salas).forEach(k => { const s = PL.salas[k]; SAL[k] = { k, x: BX + s.x, z: BZ - s.y, r: s.r, tipo: s.tipo, inv: s.tipo === 'invernadero' }; });
    const er = PL.salas.esclusa.rect, ESC = { x0: BX + er[0], x1: BX + er[2], z0: BZ - er[3], z1: BZ - er[1] }, EC = { x: BX, z: (ESC.z0 + ESC.z1) / 2 }, FUERA = { x: BX, z: ESC.z1 + 3.9 }, LINEA = ESC.z1 - 1.4;
    const salas = Object.keys(SAL).map(k => SAL[k]).filter(s => s.tipo !== 'esclusa');
    const PASI = PL.pasillos.map(p => { const o = { ax: BX + p.a[0], az: BZ - p.a[1], bx: BX + p.b[0], bz: BZ - p.b[1] }, l = H(o.bx - o.ax, o.bz - o.az), ux = (o.bx - o.ax) / l, uz = (o.bz - o.az) / l; o.l = l; o.ux = ux; o.uz = uz;
      /* tramo pisable: el pasillo y lo que entra en cada sala (cruza el anillo de bancales en los invernaderos) */
      o.px = o.ax - ux * 2.8; o.pz = o.az - uz * 2.8; o.qx = o.bx + ux * 2.8; o.qz = o.bz + uz * 2.8; return o; });
    const OBI = PL.obstaculos.map(o => [BX + o[0], BZ - o[1], o[2]]), cr = N.consola_riego, hb = N.hueco_bateria, RIE = { x: BX + cr.position.x, z: BZ + cr.position.z }, HUE = { x: BX + hb.position.x, z: BZ + hb.position.z };
    OBI.forEach(o => { if (H(o[0] - RIE.x, o[1] - RIE.z) < .6) o[2] = .45; });   /* la consola de riego ocupa menos que su reserva: se pasa junto a ella */
    const aPl = (s, x, z) => Math.atan2(-(z - s.z), x - s.x), dePl = (s, a, r) => ({ x: s.x + Math.cos(a) * r, z: s.z - Math.sin(a) * r });
    const PAN = { x: BX + 56.9, z: BZ + 24.5 }, MAST = { x: BX + 57.5, z: BZ + 24 }, hs = new T.Vector3(L.SOL.x, 0, L.SOL.z).normalize(), PANP = { x: MAST.x + hs.x * 5.4, z: MAST.z + hs.z * 5.4 };   /* la tarea del panel se hace por su cara al sol, a unos pasos: desde ahí se ve cómo se va el polvo */
    /* todo se hace por fuera: la consola de riego está pegada al invernadero este (se riega mirando el huerto a través del cristal), el armario de baterías a unos pasos, y el mirador es un llano despejado con la Tierra de frente */
    const sn = SAL.inv_e, aR = aPl(sn, RIE.x, RIE.z), RIEP = dePl(sn, aR, H(RIE.x - sn.x, RIE.z - sn.z) + 2.5), HUEP = { x: HUE.x + 2.5, z: HUE.z }, MIR = { x: BX + 41, z: BZ + 43 };
    const OBX = [[LG.modulo[0], LG.modulo[1], 5.5], [D.POSA[0], D.POSA[1], 2.7], [LG.bandera[0], LG.bandera[1], .5], [LG.instrumentos[0], LG.instrumentos[1], 3.2], [BX - 30, BZ - 34, 2.8], [BX - 52, BZ + 40, 3.7], [PAN.x, PAN.z, .6], [RIE.x, RIE.z, 1.3], [HUE.x - .45, HUE.z, 1.2]];
    for (let fx = 0; fx < 3; fx++) for (let fy = 0; fy < 4; fy++) { const px = BX + 50 + fx * 7.5 + (fy % 2) * 1.2, pz = BZ + 24 - fy * 13; OBX.push([px, pz, .55]); for (let k = -2; k <= 2; k++) if (k) OBX.push([px + hs.x * .35 - hs.z * k * 1.9, pz + hs.z * .35 + hs.x * k * 1.9, 1.15]); }   /* la placa (8,4 m de ancho, casi hasta el suelo) tampoco se atraviesa */

    /* ¿se puede estar aquí? dentro de la base … */
    function dentroOK(x, z) { for (let i = 0; i < OBI.length; i++) if (H(x - OBI[i][0], z - OBI[i][1]) < OBI[i][2] + .3) return false;
      if (x > ESC.x0 + .35 && x < ESC.x1 - .35 && z > ESC.z0 - .2 && z < ESC.z1 + .1) return true; if (Math.abs(x - BX) < .8 && z >= ESC.z1 - .2 && z < ESC.z1 + 4.2) return true;
      for (let i = 0; i < PASI.length; i++) { const p = PASI[i]; if (dseg(x, z, p.px, p.pz, p.qx, p.qz) < .72) return true; }
      for (let i = 0; i < salas.length; i++) { const s = salas[i], d = H(x - s.x, z - s.z); if (d > (s.inv ? s.r * .8 - .35 : s.r - 1)) continue; if (!s.inv) return true;
        if (d > s.r * .42 - .2 && d < s.r * .58 + .15) { const q = Math.PI / 2, m = ((aPl(s, x, z) % q) + q) % q; return Math.min(m, q - m) < .13; } return true; }
      return false; }
    /* … y fuera (m = lo que abulta quien pregunta: a pie .3, el todoterreno 1.7) */
    function fueraOK(x, z, m, sinRover) { if (H(x, z + 80) > 240) return false; for (let i = 0; i < OBX.length; i++) if (H(x - OBX[i][0], z - OBX[i][1]) < OBX[i][2] + m) return false;
      if (!sinRover && E.modo === 'pie' && H(x - RV.x, z - RV.z) < 2.1 + m) return false;
      if (m < 1 && Math.abs(x - BX) < .8 && z >= ESC.z1 - .2 && z < ESC.z1 + 4.4) return true;
      if (x > ESC.x0 - .7 - m && x < ESC.x1 + .7 + m && z > ESC.z0 - .7 - m && z < ESC.z1 + .5 + m) return false;
      for (let i = 0; i < salas.length; i++) if (H(x - salas[i].x, z - salas[i].z) < salas[i].r + 1.3 + m) return false;
      for (let i = 0; i < PASI.length; i++) { const p = PASI[i]; if (dseg(x, z, p.ax, p.az, p.bx, p.bz) < 2.6 + m) return false; }
      return true; }
    /* mueve (x, z) lo que se pueda de (dx, dz): entero, por ejes o resbalando alrededor de lo redondo que tenga cerca */
    const CEN = salas.map(s => [s.x, s.z]).concat(OBI.map(o => [o[0], o[1]]), OBX.map(o => [o[0], o[1]])), res = { x: 0, z: 0, ok: true };
    function mover(x, z, dx, dz, ok) { res.ok = true; if (ok(x + dx, z + dz)) { res.x = x + dx; res.z = z + dz; return res; }
      let mr = 1e9, bx = 0, bz = 0; for (let i = 0; i < CEN.length; i++) { const cx = CEN[i][0], cz = CEN[i][1], rx = x - cx, rz = z - cz, r = H(rx, rz); if (r < .2 || r > 16 || r > mr) continue; const k = (dx * -rz + dz * rx) / r / r, c = Math.cos(k), s = Math.sin(k), nx = cx + rx * c - rz * s, nz = cz + rx * s + rz * c; if (Math.abs(k) > 1e-5 && ok(nx, nz)) { mr = r; bx = nx; bz = nz; } }
      if (mr < 1e9) { res.x = bx; res.z = bz; return res; }
      if (ok(x + dx, z)) { res.x = x + dx; res.z = z; return res; } if (ok(x, z + dz)) { res.x = x; res.z = z + dz; return res; } res.x = x; res.z = z; res.ok = false; return res; }

    /* ---------- rutas por dentro: nudos en las puertas de cada sala, y arcos alrededor del centro ---------- */
    const DN = []; PASI.forEach((p, i) => { [[p.ax, p.az, -p.ux, -p.uz], [p.bx, p.bz, p.ux, p.uz]].forEach((e, j) => { let s = null; salas.forEach(q => { if (Math.abs(H(e[0] - q.x, e[1] - q.z) - q.r) < 1.6) s = q; });
        if (!s) { DN.push({ x: EC.x, z: EC.z, s: 'esclusa', c: i, j }); return; } const m = Math.min(2.9, s.r * .45), x = e[0] + e[2] * m, z = e[1] + e[3] * m; DN.push({ x, z, s: s.k, c: i, j }); }); });
    const CUL = ['inv_n', 'inv_o', 'inv_e'].map(k => ({ o: N['cultivo_' + k], x: SAL[k].x, z: SAL[k].z })).filter(c => c.o);
    const salaDe = (x, z) => { if (x > ESC.x0 && x < ESC.x1 && z > ESC.z0 - .3 && z < ESC.z1 + 4.4) return 'esclusa'; for (let i = 0; i < salas.length; i++) if (H(x - salas[i].x, z - salas[i].z) < salas[i].r - .6) return salas[i].k; return null; };
    /* camino entre dos puntos de la misma sala: recto si están cerca; si no, por el arco, esquivando lo que haya en el anillo */
    const recto = (a, b) => { const d = H(a.x - b.x, a.z - b.z), n = Math.ceil(d / .4); for (let i = 1; i < n; i++) if (!dentroOK(mz(a.x, b.x, i / n), mz(a.z, b.z, i / n))) return false; return true; };
    /* ¿hay algo plantado en el anillo entre a y b (por el lado corto)? Entonces por ahí no se pasa */
    const tapado = (s, a, b) => { if (!s || s.tipo === 'esclusa' || recto(a, b)) return false; const t0 = aPl(s, a.x, a.z), dt = ang(aPl(s, b.x, b.z) - t0), rm = (H(a.x - s.x, a.z - s.z) + H(b.x - s.x, b.z - s.z)) / 2; return OBI.some(o => { const ro = H(o[0] - s.x, o[1] - s.z); if (ro < 1.5 || ro > s.r || Math.abs(ro - rm) > o[2] + 1) return false; const u = ang(aPl(s, o[0], o[1]) - t0) / (dt || 1e-6); return u > -.05 && u < 1.05; }); };
    function arco(s, a, b, out) { if (!s || s.tipo === 'esclusa' || H(a.x - b.x, a.z - b.z) < 2.4 || recto(a, b)) { out.push(b); return; } const t0 = aPl(s, a.x, a.z), t1 = t0 + ang(aPl(s, b.x, b.z) - t0), r0 = H(a.x - s.x, a.z - s.z), r1 = H(b.x - s.x, b.z - s.z), n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / .3));
      for (let i = 1; i < n; i++) { const u = i / n, t = mz(t0, t1, u); let r = mz(r0, r1, u); if (s.inv) r = cl(r, s.r * .58 + .45, s.r * .8 - .6); else r = Math.max(r, 2.6);
        OBI.forEach(o => { const ro = H(o[0] - s.x, o[1] - s.z); if (ro < 1.5 || ro > s.r) return; const da = Math.abs(ang(aPl(s, o[0], o[1]) - t)) * ro; if (da < o[2] + 1 && Math.abs(r - ro) < o[2] + .5) r = ro - o[2] - .36; }); out.push(dePl(s, t, r)); }
      out.push(b); }
    function rutaDentro(x, z, g) { const sa = salaDe(x, z), sg = salaDe(g.x, g.z), nod = DN.map(d => ({ x: d.x, z: d.z, s: d.s, c: d.c, d: 1e9, de: -1 })), ini = { x, z, s: sa, d: 0, de: -1 }, fin = { x: g.x, z: g.z, s: sg, d: 1e9, de: -1 }, todo = nod.concat([ini, fin]), iI = todo.length - 2, iF = todo.length - 1;
      let pc = -1; if (!sa) { let m = 1.6; PASI.forEach((p, i) => { const d = dseg(x, z, p.px, p.pz, p.qx, p.qz); if (d < m) { m = d; pc = i; } }); }
      const vec = (i, j) => { const a = todo[i], b = todo[j]; if (i < iI && j < iI) return a.c === b.c || (a.s === b.s && a.s !== null && !tapado(SAL[a.s], a, b)); if (i === iI && j === iF || j === iI && i === iF) return sa && sa === sg && !tapado(SAL[sa], a, b); const n = i < iI ? a : b, e = i < iI ? b : a; return e === ini ? (sa ? n.s === sa && !tapado(SAL[sa], a, b) : n.c === pc) : n.s === sg && !tapado(SAL[sg], a, b); };
      const hecho = new Set(); for (;;) { let k = -1, m = 1e9; todo.forEach((n, i) => { if (!hecho.has(i) && n.d < m) { m = n.d; k = i; } }); if (k < 0 || k === iF) break; hecho.add(k); todo.forEach((n, j) => { if (hecho.has(j) || !vec(k, j)) return; const d = todo[k].d + H(todo[k].x - n.x, todo[k].z - n.z) * (todo[k].s === n.s && k < iI && j < iI ? 1.3 : 1); if (d < n.d) { n.d = d; n.de = k; } }); }
      const cad = []; for (let k = iF; k >= 0 && cad.length < 40; k = todo[k].de) cad.unshift(todo[k]); if (cad[0] !== ini) return [g];
      const out = []; for (let i = 1; i < cad.length; i++) { const a = cad[i - 1], b = cad[i]; if (a.s && a.s === b.s && SAL[a.s] && !(a.c != null && a.c === b.c)) arco(SAL[a.s], a, { x: b.x, z: b.z }, out); else out.push({ x: b.x, z: b.z }); } return out; }

    /* ---------- lo que se mueve: todoterreno, batería, puerta, panel, baliza, visitas del final ---------- */
    const rov = N.rover, ruedas = [0, 1, 2, 3].map(i => N['rueda' + i]), bat = N.rover_bateria, puerta = N.esclusa_puerta, rOjo = N.rover_ojo.position.clone(), rMev = N.rover_mevi.position.clone(), cult = N.cultivo_inv_e, plato = N.antena_plato;
    const R0 = { x: rov.position.x, z: rov.position.z, h: -rov.rotation.y, y: rov.position.y }, bat0 = { p: bat.position.clone(), q: bat.quaternion.clone(), padre: bat.parent }, py0 = puerta.position.y, RV = { x: R0.x, z: R0.z, h: R0.h, v: 0, gi: 0 };
    rov.rotation.order = 'YXZ';
    /* la capa de polvo del panel de la tarea: se retira de un lado a otro, como con una rasqueta */
    const nP = hs.clone().multiplyScalar(Math.cos(22 * G)).add(new T.Vector3(0, Math.sin(22 * G), 0)), ySuelo = L.altura(MAST.x, MAST.z);
    const cvp = document.createElement('canvas'); cvp.width = cvp.height = 256; { const x = cvp.getContext('2d'); x.fillStyle = '#8d8a84'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 110 + Math.random() * 70 | 0; x.fillStyle = 'rgba(' + v + ',' + (v - 3) + ',' + (v - 8) + ',.5)'; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 5, 0, TAU); x.fill(); } }
    const txp = new T.CanvasTexture(cvp); txp.encoding = T.sRGBEncoding; txp.wrapS = txp.wrapT = T.RepeatWrapping; tira.push(txp);
    const capa = new T.Mesh(new T.PlaneGeometry(8.4, 4.1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tP: { value: txp }, uK: { value: 0 }, uL: { value: 2.2 } },
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 vU; uniform sampler2D tP; uniform float uK, uL; void main() { vec4 c = texture2D(tP, vU * vec2(4., 2.)); float g = texture2D(tP, vU * vec2(.7, .35) + .31).g; float b = smoothstep(uK - .02, uK + .02, vU.x + (c.r - .5) * .06); float filo = smoothstep(.05, 0., abs(vU.x + (c.r - .5) * .06 - uK - .03)) * step(.001, uK); /* polvo fino: deja entrever las células y se amontona en el filo de la rasqueta */ gl_FragColor = vec4(c.rgb * uL * vec3(1.03, 1., .94) * (1. + filo * .5), min(1., b * (.5 + .3 * g + .12 * c.g) + filo * b * .4)); if (gl_FragColor.a < .01) discard; }' }));
    { const ex = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), hs).normalize(), ey = new T.Vector3().crossVectors(nP, ex).normalize(), m = new T.Matrix4().makeBasis(ex, ey, nP); capa.quaternion.setFromRotationMatrix(m); capa.position.set(MAST.x, ySuelo + 3, MAST.z).addScaledVector(hs, .35).addScaledVector(nP, .075); capa.renderOrder = 4; W.add(capa); }
    const piloto = new T.Mesh(new T.SphereGeometry(.09, 12, 8), new T.MeshBasicMaterial({ color: 0xff3020, toneMapped: false })); piloto.position.set(PAN.x, ySuelo + 1.42, PAN.z); W.add(piloto);
    /* baliza: un rombo que flota sobre lo siguiente que hay que hacer */
    const bal = new T.Group(), rombo = new T.Mesh(new T.OctahedronGeometry(.26), new T.MeshBasicMaterial({ color: 0x38e6ff, toneMapped: false, transparent: true, opacity: .95 })), haz = new T.Mesh(new T.CylinderGeometry(.035, .035, 1, 8, 1, true), new T.MeshBasicMaterial({ color: 0x38e6ff, toneMapped: false, transparent: true, opacity: .3, depthWrite: false })); rombo.scale.y = 1.5; bal.add(rombo, haz); bal.visible = false; W.add(bal);
    /* quienes vienen a despedirse al final */
    const VIS = D.visitas || [], VIS0 = VIS.map(o => ({ p: o.parent, pos: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible }));

    /* ---------- mandos ---------- */
    const K = {}, tec = e => { K[e.code] = e.type === 'keydown'; if (E.activo && e.code === 'Space') e.preventDefault(); }; addEventListener('keydown', tec); addEventListener('keyup', tec); const sinTeclas = () => { for (const k in K) K[k] = false; }; addEventListener('blur', sinTeclas);   /* al perder el foco no se queda ninguna tecla pulsada */
    const tactil = ('ontouchstart' in window || navigator.maxTouchPoints > 0), TJ = { x: 0, y: 0, sube: 0, acc: 0 }; let dom = null;
    if (tactil) { dom = document.createElement('div'); dom.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:0;z-index:60;display:none;touch-action:none;-webkit-user-select:none;user-select:none';
      const bt = (css, s) => { const b = document.createElement('div'); b.textContent = s; b.style.cssText = 'position:absolute;display:flex;align-items:center;justify-content:center;border-radius:50%;border:2px solid #7fe9ffaa;background:#0a182099;color:#dff8ff;font:700 26px system-ui,sans-serif;touch-action:none;' + css; dom.appendChild(b); return b; };
      const base = bt('left:max(18px,env(safe-area-inset-left));bottom:max(64px,calc(env(safe-area-inset-bottom) + 64px));width:118px;height:118px', ''), pomo = bt('left:35px;top:35px;width:48px;height:48px;background:#38e6ffcc;border:0;pointer-events:none', ''); base.appendChild(pomo);
      const suelta = () => { TJ.x = TJ.y = 0; pomo.style.transform = ''; }, mueve = e => { const r = base.getBoundingClientRect(), x = cl((e.clientX - r.left - 59) / 46, -1, 1), y = cl((e.clientY - r.top - 59) / 46, -1, 1); TJ.x = x; TJ.y = y; pomo.style.transform = 'translate(' + x * 34 + 'px,' + y * 34 + 'px)'; e.preventDefault(); };
      base.addEventListener('pointerdown', e => { base.setPointerCapture(e.pointerId); mueve(e); }); base.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') mueve(e); }); ['pointerup', 'pointercancel'].forEach(n => base.addEventListener(n, suelta));
      const bs = bt('right:max(18px,env(safe-area-inset-right));bottom:max(64px,calc(env(safe-area-inset-bottom) + 64px));width:74px;height:74px', '▲'), ba = bt('right:max(104px,calc(env(safe-area-inset-right) + 104px));bottom:max(64px,calc(env(safe-area-inset-bottom) + 64px));width:62px;height:62px', '●');
      const pul = (b, k) => { b.addEventListener('pointerdown', e => { TJ[k] = 1; b.setPointerCapture(e.pointerId); e.preventDefault(); }); ['pointerup', 'pointercancel'].forEach(n => b.addEventListener(n, () => { TJ[k] = 0; })); }; pul(bs, 'sube'); pul(ba, 'acc');
      (document.getElementById('capaMundo') || document.body).appendChild(dom); }
    const xrOn = () => !!(RR && RR.xr && RR.xr.isPresenting);
    let gAnt = 0, aAnt = 0; const IN = { mx: 0, mz: 0, giro: 0, sube: 0, acc: 0 };
    function entrada() { let mx = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0) + TJ.x, mv = (K.KeyW ? 1 : 0) - (K.KeyS ? 1 : 0) - TJ.y, gx = 0, sube = K.Space || TJ.sube ? 1 : 0, acc = K.KeyF || K.Enter || TJ.acc ? 1 : 0;
      if (xrOn()) { const ses = RR.xr.getSession(); if (ses) for (const src of ses.inputSources) { const gp = src.gamepad; if (!gp) continue; const a = gp.axes, x = a.length > 3 ? a[2] : a[0] || 0, y = a.length > 3 ? a[3] : a[1] || 0;
          if (src.handedness === 'right') { if (Math.abs(x) > .6) gx = x > 0 ? 1 : -1; if (y < -.6) sube = 1; } else { if (Math.abs(x) > .18) mx += x; if (Math.abs(y) > .18) mv -= y; } if (gp.buttons[5] && gp.buttons[5].pressed) acc = 1; } }
      IN.mx = cl(mx, -1, 1); IN.mz = cl(mv, -1, 1); IN.giro = gx && !gAnt ? gx : 0; gAnt = gx; IN.sube = sube; IN.acc = acc && !aAnt ? 1 : 0; aAnt = acc; return IN; }
    /* hacia dónde mira la cabeza, como rumbo en el mundo */
    const hCab = () => { let e = op.cam ? op.cam.matrixWorld.elements : null; if (xrOn()) { const cs = RR.xr.getCamera().cameras; if (cs && cs[0]) e = cs[0].matrix.elements; } return P.rumbo + ctx.yaw() + (e ? Math.atan2(-e[8], e[10]) : 0); };

    /* ---------- estado ---------- */
    const E = { activo: false, modo: 'pie', dentro: false, vy: 0, tMan: -99, auto: false, mis: { panel: 0, riego: 0, bat: 0 }, pr: { panel: 0, riego: 0, bat: 0, sube: 0 }, lleva: false, abre: 0, ciclo: -1, aire: false, fin: -1, dicho: {}, ruta: [], obj: '', tPaso: 0, vel: 0, parp: -1, parpFn: null, atasco: 0, dAnt: 0, saltos: 0, tRiego: -1, tLuz: -1, mx: 0, mz: 0, tAuto: 0, t: 0, rRuta: null, tSub: 0, tCoge: -1, pegado: false };
    const dice = id => { if (E.dicho[id]) return false; E.dicho[id] = 1; U.dice(id); return true; };
    const parpadea = fn => { if (E.parp >= 0) { fn(); return; } E.parp = 0; E.parpFn = fn; };
    /* local del todoterreno (x a su derecha, z hacia atrás) → mundo */
    const aMx = (lx, lz) => RV.x + lx * Math.cos(RV.h) - lz * Math.sin(RV.h), aMz = (lx, lz) => RV.z + lx * Math.sin(RV.h) + lz * Math.cos(RV.h), alt = (lx, lz) => L.altura(aMx(lx, lz), aMz(lx, lz));
    function ponRover() { const cab = (alt(0, -1.2) - alt(0, 1.2)) / 2.4, bl = (alt(1, 0) - alt(-1, 0)) / 2; rov.position.set(RV.x, L.altura(RV.x, RV.z), RV.z); rov.rotation.set(Math.atan(cab) * .7, -RV.h, Math.atan(bl) * .7); }
    function reinicia() { E.modo = 'pie'; E.dentro = false; (B.rocas || []).forEach(r => { r.visible = true; }); ['modulo', 'capsula', 'bandera', 'instrumentos'].forEach(k => { if (N[k]) N[k].visible = true; }); E.mx = E.mz = 0; E.atRov = E.dAnt = E.vinS = E.tSalto = 0; E.qBaja = false; for (const k in K) K[k] = false; E.vy = 0; E.tMan = -99; E.auto = false; E.mis.panel = E.mis.riego = E.mis.bat = 0; E.pr.panel = E.pr.riego = E.pr.bat = E.pr.sube = 0; E.lleva = false; E.abre = 0; E.ciclo = -1; E.aire = false; E.fin = -1; E.dicho = {}; E.ruta = []; E.obj = ''; E.parp = -1; E.saltos = 0; E.tRiego = E.tLuz = -1; E.activo = false; E.rRuta = null;
      RV.x = R0.x; RV.z = R0.z; RV.h = R0.h; RV.v = 0; ponRover(); bat0.padre.add(bat); bat.position.copy(bat0.p); bat.quaternion.copy(bat0.q); bat.scale.setScalar(1); puerta.position.y = py0; capa.material.uniforms.uK.value = 0; capa.visible = true; if (B.pla) B.pla.lleno = false; piloto.material.color.setHex(0xff3020); if (cult) cult.scale.set(1, 1, 1);
      B.int.visible = false; bal.visible = false; U.tareas(null); ctx.luzMat.color.setRGB(3.2, 3.2, 3.2); VIS.forEach((o, i) => { if (o.parent === W) { const z = VIS0[i]; if (z.p) z.p.add(o); o.position.copy(z.pos); o.quaternion.copy(z.q); o.scale.copy(z.s); o.visible = z.v; } }); E.tCoge = -1; E.pegado = false; E.ciega = false; bat.visible = true; if (E.ter) E.ter.forEach(o => { o.visible = true; }); B.sinSombra = false; if (dom) dom.style.display = 'none'; if (ctx.SN) { ctx.SN.motor(0, false); ctx.SN.chorro(0); } }
    const enPuerta = () => false, okPie = (x, z) => enPuerta(x, z) || (E.dentro ? dentroOK(x, z) : fueraOK(x, z, .3)), okRov = (x, z) => fueraOK(x, z, 1.7, true);

    /* ---------- el guía: adónde ir ahora y por dónde ---------- */
    const RP = [[20, -113], [38, -121], [49, -134], [52.5, -145.5]], APARCA = [6.5, -121.5], PASEO = MOD.rutas.acto3_paseo;
    function objetivo() { const m = E.mis; if (!m.panel) return 'panel'; if (!m.bat && !E.lleva) return 'coge'; if (!m.bat) return 'bat'; if (!m.riego) return 'riego'; return 'mirador'; }
    const META = { panel: PANP, riego: RIEP, bat: HUEP, mirador: MIR };
    function trazaRuta() { const o = objetivo(), out = []; E.obj = o; E.atasco = 0;
      if (E.modo === 'rover' && o !== 'panel') { E.ruta = [{ x: RV.x, z: RV.z, baja: 1 }]; return; }   /* lo demás queda a un paseo: se baja donde esté */
      if (E.modo === 'rover') { const ida = true, pts = RP; let k = 0, m = 1e9; pts.forEach((p, i) => { const d = H(p[0] - RV.x, p[1] - RV.z); if (d < m) { m = d; k = i; } }); if (m < 9 && k < pts.length - 1) k++; for (let i = k; i < pts.length; i++) out.push({ x: pts[i][0], z: pts[i][1] }); out[out.length - 1].baja = 1; E.ruta = out; return; }
      const fuera = o === 'panel' || o === 'coge';
      if (E.dentro) { if (fuera) { rutaDentro(P.x, P.z, EC).forEach(p => out.push(p)); out.push({ x: FUERA.x, z: FUERA.z }); } else rutaDentro(P.x, P.z, META[o]).forEach(p => out.push(p)); E.ruta = out; return; }
      if (!fuera) { const g = META[o]; if (o === 'mirador' && P.z < BZ + 36) out.push({ x: BX + 40.5, z: BZ + 37 });   /* rodea el invernadero por el este */ out.push({ x: g.x, z: g.z }); E.ruta = out; return; }
      if (o === 'panel' && H(P.x - PANP.x, P.z - PANP.z) < 34 && H(RV.x - PANP.x, RV.z - PANP.z) < 40) { out.push({ x: PANP.x, z: PANP.z }); E.ruta = out; return; }
      /* a por el todoterreno: por el camino balizado si se viene del alunizaje */
      let k = -1, m = 30; PASEO.forEach((p, i) => { const d = H(p[0] - P.x, p[1] - P.z); if (d < m) { m = d; k = i; } }); if (k >= 0 && H(RV.x - R0.x, RV.z - R0.z) < 6) for (let i = k + 1; i < PASEO.length - 1; i++) out.push({ x: PASEO[i][0], z: PASEO[i][1], salto: i === 6 || i === 7 });
      out.push({ x: aMx(-2.5, 0), z: aMz(-2.5, 0), sube: o === 'panel' }); E.ruta = out; }

    function sube() { parpadea(() => { E.modo = 'rover'; E.vy = 0; P.vuelo = 0; RV.v = 0; E.pr.sube = 0; E.ruta = []; son('caja', 0, .6); }); }
    function baja() { parpadea(() => { E.modo = 'pie'; RV.v = 0; let ok = false; [[-2.5, 0], [2.5, 0], [0, 3], [-2.6, 1.5], [2.6, 1.5], [0, -3.2]].some(q => { const x = aMx(q[0], q[1]), z = aMz(q[0], q[1]); if (fueraOK(x, z, .3)) { P.x = x; P.z = z; ok = true; } return ok; }); if (!ok) { P.x = aMx(-2.6, 0); P.z = aMz(-2.6, 0); } E.mx = E.mz = 0; E.ruta = []; E.pegado = true; if (ctx.SN) ctx.SN.motor(0, false); }); }

    const mvp = { x: 0, z: 0, y: 0, ok: false };
    const PS = { estado: E, rover: RV, reinicia, dentroOK, fueraOK, rutaDentro, SAL, metas: { PANP, RIEP, HUEP, MIR, FUERA, EC },
      avanza(dt, t, corre, activo) { if (plato) plato.rotation.y = Math.sin(t * .05) * .8;
        if (!activo) { if (E.activo) reinicia(); CUL.forEach(c => { c.o.visible = false; }); return; }   /* durante el viaje guiado los cultivos (a 170 m, tras el cristal) no se pintan */
        if (!E.activo) { E.activo = true; E.rel = t; E.relT = t; E.tMan = t - 2; E.t0 = t; ponRover(); if (dom) dom.style.display = 'block'; if (ctx.SN) ctx.SN.musica('espacio', .5); D.ponCasco(true); MEVI.casco(true); P.alto = OJO; P.vuelo = 0; }
        /* reloj propio: el del viaje se para al llegar a su duración y el paseo sigue */ if (corre) E.rel = (E.rel || t) + dt; if (t < E.relT - .01 || t > E.rel || !E.rel) E.rel = t; E.relT = t; t = E.rel;
        const ta = t - E.t0; E.t = t; if (!corre) return; const I = entrada(), fuerza = H(I.mx, I.mz);
        U.cartel('', 0); U.tareas(ta > 1.5 && E.fin < 0 ? [[tx('h_panel'), E.mis.panel], [tx('h_bat'), E.mis.bat], [tx('h_riego'), E.mis.riego]] : null);   /* las tareas salen cuando se ha ido el cartel del acto */
        if (ta > 1.2) dice('a3_mandas'); if (ta > 7.5 && !E.dicho.ct) { E.dicho.ct = 1; U.dice(tx(xrOn() ? 'ct_vr' : tactil ? 'ct_tactil' : 'ct_pc'), 0, 7); } if (ta > 15.5) dice('m_lista');
        /* parpadeo: se cierra, pasa lo que tenga que pasar y se abre */
        if (E.parp >= 0) { const a = E.parp; E.parp += dt; if (a < .2 && E.parp >= .2 && E.parpFn) { E.parpFn(); E.parpFn = null; } U.fundido(E.parp < .2 ? E.parp / .2 : 1 - (E.parp - .2) / .25); if (E.parp > .45) { E.parp = -1; U.fundido(0); } }
        if (E.fin >= 0) { final(dt, t); mevi(dt, t, 0); return; }
        if (fuerza > .15 || I.giro || I.sube || I.acc) { if (E.auto) { E.auto = false; E.ruta = []; } E.tMan = t; }
        if (!E.auto && t - E.tMan > (ta < 20 ? 11 : 6.5) && E.parp < 0) { E.auto = true; E.ruta = []; E.tAuto = t; }
        if (E.auto && t - E.tAuto < 2.4 && ta > 20 && !U.hablando) U.aviso(tx('h_guia'));
        let gira = 0, vx = 0, vz = 0;

        /* ===== en el todoterreno ===== */
        if (E.modo === 'rover') { let ac = 0, gi = 0, bajar = I.acc;
          if (E.auto) { if (!E.ruta.length) trazaRuta(); const w = E.ruta[0]; if (w) { const d = H(w.x - RV.x, w.z - RV.z), da = ang(Math.atan2(w.x - RV.x, -(w.z - RV.z)) - RV.h); gi = cl(da * 1.6, -1, 1); ac = Math.abs(da) > 1 ? .22 : (w.baja ? cl(d / 7, .25, 1) : 1) * (1 - Math.min(.6, Math.abs(da))); if (d < (w.baja ? 1.3 : 3.2)) { E.ruta.shift(); if (w.baja) E.qBaja = true; }
              E.atRov = Math.abs(RV.v) < .35 ? (E.atRov || 0) + dt : 0; if (E.atRov > 6 && E.parp < 0) { E.atRov = 0; const q = w; parpadea(() => { RV.x = q.x; RV.z = q.z; RV.v = 0; ponRover(); }); } } }
          else { ac = I.mz; gi = I.mx; E.qBaja = false; }
          if (E.qBaja) ac = 0;   /* ha llegado: frena y se baja en cuanto va despacio (antes, si llegaba rápido, la orden se perdía) */
          RV.v += (ac * 6.8 - RV.v) * Math.min(1, dt * (Math.abs(ac) > .05 ? 1.1 : 2)); RV.gi += (gi - RV.gi) * Math.min(1, dt * 4); const w = RV.gi * .75 * cl(Math.abs(RV.v) / 2.2, 0, 1) * (RV.v < 0 ? -1 : 1); RV.h += w * dt; gira = w;
          const m = mover(RV.x, RV.z, Math.sin(RV.h) * RV.v * dt, -Math.cos(RV.h) * RV.v * dt, okRov); if (!m.ok) RV.v *= .5; RV.x = m.x; RV.z = m.z; ponRover(); ruedas.forEach(r => { if (r) r.rotation.x -= RV.v * dt / .42; });
          P.x = aMx(rOjo.x, rOjo.z); P.z = aMz(rOjo.x, rOjo.z); P.rumbo = RV.h; P.alto += (rOjo.y - P.alto) * Math.min(1, dt * 8); P.vuelo = 0;
          if (ctx.SN) ctx.SN.motor(RV.v, true); if (Math.abs(RV.v) > 1.2 && Math.random() < dt * 24) [-1, 1].forEach(k => U.emite(aMx(k, 1.3), alt(k, 1.3) + .1, aMz(k, 1.3), 2, { v: 1.1 + Math.abs(RV.v) * .16, arr: 1, tam: .2, vida: 1.6, vx: -Math.sin(RV.h) * RV.v * .25, vz: Math.cos(RV.h) * RV.v * .25 }));
          if ((bajar || E.qBaja) && Math.abs(RV.v) < 2.5) { E.qBaja = false; baja(); } }

        /* ===== a pie ===== */
        else { if (I.giro) P.rumbo += I.giro * 30 * G; let vel = E.dentro ? (E.auto ? 2.3 : 1.75) : (E.auto ? 3.5 : 2.5);   /* llevado por el guía se va más ligero: menos tiempo de trayecto sin nada que hacer */
          if (E.auto) { if (!E.ruta.length || objetivo() !== E.obj) trazaRuta(); const w = E.ruta[0];
            if (w) { const d = H(w.x - P.x, w.z - P.z), rb = Math.atan2(w.x - P.x, -(w.z - P.z)), da = ang(rb - P.rumbo), lim = 42 * G * dt; let g = 0; if (xrOn()) { E.tSalto = (E.tSalto || 0) - dt; if (Math.abs(da) > 24 * G && E.tSalto <= 0) { g = Math.sign(da) * Math.min(Math.abs(da), 30 * G); E.tSalto = .45; E.vinS = 1; } P.rumbo += g; } else { g = cl(da, -lim, lim); P.rumbo += g; gira = g / dt; }
              const k = Math.abs(da) > 1.2 ? 0 : 1 - Math.abs(da) * .5, ult = E.ruta.length === 1, v = vel * k * (ult ? cl(d / 1.6, .25, 1) : 1); vx = Math.sin(rb) * v; vz = -Math.cos(rb) * v;
              if (w.salto && d < 7 && P.vuelo <= 0 && E.saltos < 2 && !E.dentro) { E.saltos++; E.vy = 3.4; dice('m_salto'); son('whoosh', 0, .5, 1.3); }
              if (d < (ult ? .45 : 1.1) || (w.sube && H(P.x - RV.x, P.z - RV.z) < 2.9)) { E.ruta.shift(); if (w.sube) { dice('m_rover'); sube(); } }
              /* si algo lo frena demasiado, replantea; y si aun así no sale, se le lleva al siguiente punto con un parpadeo */
              E.atasco += dt; if (Math.abs(d - E.dAnt) > .5 * dt) { E.dAnt = d; if (E.atasco > 0 && Math.abs(da) < 1.2) E.atasco = Math.max(0, E.atasco - dt * 1.6); } if (E.atasco > 7) { E.atasco = 0; const q = w; parpadea(() => { P.x = q.x; P.z = q.z; }); } } }
          else { const h = hCab(), c = Math.cos(h), s = Math.sin(h); vx = (s * I.mz + c * I.mx) * vel; vz = (-c * I.mz + s * I.mx) * vel; }
          /* propulsor: solo fuera; la gravedad lunar hace el resto */
          const sub = !E.dentro && (I.sube || 0) && P.vuelo < 11; if (sub) { E.vy = Math.min(4.2, E.vy + 6.4 * dt); if (ctx.SN) ctx.SN.chorro(1); if (Math.random() < dt * 30) U.emite(P.x, L.altura(P.x, P.z) + Math.max(.1, P.vuelo - .9), P.z, 1, { v: .5, arr: -2.4, tam: .13, vida: .7, col: [.9, .95, 1], g: 0 }); } else if (ctx.SN) ctx.SN.chorro(0);
          if (P.vuelo > 0 || E.vy > 0) { E.vy -= 1.62 * dt; P.vuelo += E.vy * dt; if (P.vuelo <= 0) { if (E.vy < -1.2) { son('bum', 0, .35); U.emite(P.x, L.altura(P.x, P.z) + .04, P.z, 22, { v: 1.5, arr: .45, tam: .22, vida: 1.8 }); } P.vuelo = 0; E.vy = 0; } vx *= 1.5; vz *= 1.5; }
          E.mx += (vx - E.mx) * Math.min(1, dt * 5); E.mz += (vz - E.mz) * Math.min(1, dt * 5); const m = mover(P.x, P.z, E.mx * dt, E.mz * dt, okPie); P.x = m.x; P.z = m.z; const anda = H(E.mx, E.mz);
          if (anda > .5 && P.vuelo <= 0) { E.tPaso -= dt * anda / 2.2; if (E.tPaso <= 0) { E.tPaso = .62; son('paso', 0, E.dentro ? .7 : 1); if (!E.dentro) U.emite(P.x, L.altura(P.x, P.z) + .03, P.z, 6, { v: .8, arr: .7, tam: .15, vida: 1.3 }); } }
          const rampa = Math.abs(P.x - BX) < 2.2 ? ss(ESC.z1 + 3.8, ESC.z1 + .3, P.z) : 0; P.alto += (OJO + (E.dentro ? SUELO : SUELO * rampa) - P.alto) * Math.min(1, dt * 8);
          /* subir al todoterreno: con el botón, o quedándose un momento a su lado */
          const dr = H(P.x - RV.x, P.z - RV.z); if (dr > 4.2) E.pegado = false; if (!E.dentro && dr < 3.1 && P.vuelo <= 0 && E.parp < 0) { const coge = E.mis.panel && !E.lleva && !E.mis.bat;   /* si toca recoger la batería, el botón la coge: no se sube al coche con ella en la mano */ if (I.acc && !coge) sube(); else if (!E.auto && !E.pegado && anda < .35 && !coge) { E.pr.sube += dt / 1.8; U.aviso(tx('h_sube'), E.pr.sube); if (E.pr.sube >= 1) sube(); } else E.pr.sube = 0;
            if (E.mis.panel && !E.lleva && !E.mis.bat) { E.lleva = true; C.add(bat); bat.position.set(.3, -.32, -1.1); bat.rotation.set(1.15, .35, .12); bat.scale.setScalar(.3); E.tCoge = 0; dice('m_bat_coge'); son('caja', .3, .7); E.ruta = []; } } else E.pr.sube = 0;
          if (E.tCoge >= 0) { E.tCoge += dt; const k = ss(.5, 1.3, E.tCoge); bat.position.set(.3 + .25 * k, -.32 - .75 * k, -1.1 + .5 * k); bat.scale.setScalar(.3 * (1 - .6 * k)); if (k >= 1) { bat.visible = false; E.tCoge = -1; } }
          tareas(dt, t, anda); }

        /* la puerta de la esclusa se abre al acercarse; al entrar, la esclusa se llena de aire y fuera el casco */
        const dp = H(P.x - BX, P.z - ESC.z1), cerca = false; const a0 = E.abre; E.abre = cl(E.abre + (cerca ? 1 : -1) * dt / 1.1, 0, 1); if ((a0 === 0 && E.abre > 0) || (a0 === 1 && E.abre < 1)) son('puerta', 0, .6, 1.2); puerta.position.y = py0 + 3.05 * ss(0, 1, E.abre);
        if (E.dentro && !E.aire) { if (E.ciclo < 0) { E.ciclo = 0; dice('m_esclusa'); son('siseo', 0, 1, 3); } E.ciclo += dt; if (E.ciclo > 3.2) { E.aire = true; D.ponCasco(false); MEVI.casco(false); dice('m_casco'); son('ding'); if (ctx.SN) ctx.SN.musica('base', .5); } }
        if (!E.dentro && (E.aire || E.ciclo >= 0)) { E.aire = false; E.ciclo = -1; D.ponCasco(true); MEVI.casco(true); if (ctx.SN) ctx.SN.musica('espacio', .5); }
        B.int.visible = E.dentro || (dp < 16 && E.abre > 0); if (B.pla) B.pla.rovVis = E.modo !== 'rover';
        const lejos = E.dentro && H(P.x, P.z + 178) < 60; (B.rocas || []).forEach(r => { r.visible = !lejos; }); ['modulo', 'capsula', 'bandera', 'instrumentos'].forEach(k => { if (N[k]) N[k].visible = !lejos; });   /* bien dentro de la base no se pinta el lugar del alunizaje (a 170 m) ni las piedras */   /* desde fuera el interior solo se ve por la puerta de la esclusa, y solo si está abierta */
        { /* en las salas sin ventanas no se pinta el terreno lunar (es la mitad de los triángulos); en los pasillos se mantiene lo último */
          const sa = E.dentro ? salaDe(P.x, P.z) : 'fuera'; if (sa) E.ciega = sa === 'plaza' || sa === 'energia' || sa === 'nudo_n';
          if (!E.ter) { E.ter = []; W.traverse(o => { if (/^terreno\d/.test(o.name)) E.ter.push(o); }); }
          E.ter.forEach(o => { o.visible = !E.ciega; }); B.sinSombra = !!E.ciega; }
        CUL.forEach(c => { c.o.visible = H(P.x - c.x, P.z - c.z) < 34; });   /* los cultivos de cada invernadero solo se pintan de cerca: son un tercio de los triángulos */
        /* efectos de las tareas ya hechas */
        if (E.tRiego >= 0) { E.tRiego += dt; if (E.tRiego < 9) { for (let i = 0; i < 5; i++) { const a = Math.random() * TAU, r = sn.r * (.3 + Math.random() * .62); U.emite(sn.x + Math.cos(a) * r, L.altura(sn.x, sn.z) + SUELO + 3.3, sn.z + Math.sin(a) * r, 1, { v: .25, arr: -.6, tam: .05, vida: 2, col: [.7, .88, 1] }); } } if (cult) { const k = 1 + .14 * ss(.5, 7, E.tRiego); cult.scale.set(1, k, 1); } }
        if (E.tLuz >= 0) { E.tLuz += dt; const k = 3.2 + 2.6 * Math.exp(-E.tLuz * .5) * (.75 + .25 * Math.sin(E.tLuz * 20)) + .5; ctx.luzMat.color.setRGB(k, k, k); }
        /* viñeta de confort al girar el mundo (solo en gafas) */
        const vq = U.vin.material.uniforms.uA; E.vinS = Math.max(0, (E.vinS || 0) - dt * 2.2); const vel2 = E.modo === 'rover' ? Math.abs(RV.v) / 6.8 : H(E.mx, E.mz) / 2.5; vq.value += ((xrOn() ? cl(Math.max(Math.abs(gira) * .55, E.vinS * .5, vel2 * (E.auto ? .42 : .3)), 0, .55) : 0) - vq.value) * Math.min(1, dt * 5);
        mevi(dt, t, H(E.mx, E.mz)); baliza(dt, t); },
      quita() { removeEventListener('keydown', tec); removeEventListener('keyup', tec); removeEventListener('blur', sinTeclas); if (dom && dom.parentNode) dom.parentNode.removeChild(dom); } };

    /* las tres tareas: basta con quedarse junto a cada cosa */
    function tareas(dt, t, anda) { const m = E.mis, cerca = (p, r) => H(P.x - p.x, P.z - p.z) < (r || 1.9) && P.vuelo <= 0;
      const mira = q => { if (E.auto && anda < .4 && !xrOn()) P.rumbo += cl(ang(Math.atan2(q.x - P.x, -(q.z - P.z)) - P.rumbo), -1.4 * dt, 1.4 * dt); };
      if (!m.panel && !E.dentro && cerca(PANP, 2.3)) { if (dice('m_panel')) { } mira(MAST); E.pr.panel += dt / 4.2; capa.material.uniforms.uK.value = E.pr.panel * 1.06; U.aviso(tx('h_limpia'), E.pr.panel); if (Math.random() < dt * 22) { const u = E.pr.panel - .5; U.emite(capa.position.x + hs.z * u * 8.4, capa.position.y - 1 + Math.random() * 2, capa.position.z - hs.x * u * 8.4, 2, { v: .9, arr: .3, tam: .2, vida: 1.6 }); }
        if (E.pr.panel >= 1) { m.panel = 1; capa.visible = false; piloto.material.color.setHex(0x30ff70); son('ok'); U.dice('m_panel_ok'); MEVI.gesto('feliz'); E.ruta = []; } }
      if (!m.riego && cerca(RIEP, 2.1)) { dice('m_riego'); mira(RIE); E.pr.riego += dt / 3.2; U.aviso(tx('h_riega'), E.pr.riego); if (E.pr.riego >= 1) { m.riego = 1; E.tRiego = 0; son('ok'); son('burbuja', 0, .8); son('siseo', 0, .5, 6); U.dice('m_riego_ok'); MEVI.gesto('feliz'); E.ruta = []; } }
            if (!m.bat && E.lleva && cerca(HUEP, 2.1)) { mira(HUE); E.pr.bat += dt / 3; U.aviso(tx('h_enchufa'), E.pr.bat); if (E.pr.bat >= 1) { m.bat = 1; if (B.pla) B.pla.lleno = true; E.lleva = false; E.tCoge = -1; bat.visible = true; hb.parent.add(bat); bat.position.copy(hb.position); bat.rotation.set(0, Math.PI / 2, 0); bat.scale.setScalar(.5); E.tLuz = 0; son('ok'); son('runa', 0, .8); U.dice('m_bat_ok'); MEVI.gesto('feliz'); E.ruta = []; } }
      if (m.panel && m.riego && m.bat) { if (dice('m_mirador')) son('victoria', 0, .5); if (H(P.x - MIR.x, P.z - MIR.z) < 2.2 && P.vuelo <= 0 && E.modo === 'pie') { E.fin = 0; E.auto = false; E.ruta = []; } } }

    /* el final, en el mirador: la Tierra, las visitas y el cartel */
    function final(dt, t) { const a = E.fin; E.fin += dt; const f = E.fin, una = te => a < te && f >= te, s = MIR, yb = L.altura(s.x, s.z);
      { const vq = U.vin.material.uniforms.uA; vq.value *= 1 - Math.min(1, dt * 5); }
      if (xrOn()) { if (a === 0) parpadea(() => { P.rumbo = 0; P.x = MIR.x; P.z = MIR.z; }); } else { P.rumbo += ang(0 - P.rumbo) * Math.min(1, dt * 1.2); const m = mover(P.x, P.z, (MIR.x - P.x) * Math.min(1, dt), (MIR.z - P.z) * Math.min(1, dt), (x, z) => fueraOK(x, z, .3)); P.x = m.x; P.z = m.z; } E.mx = E.mz = 0;
      if (una(.6)) U.dice('fin1'); if (una(7.5)) { U.dice('fin2'); son('sorpresa', 0, .6); MEVI.gesto('saluda'); } if (una(13.5)) { U.dice('fin3'); MEVI.gesto('feliz'); }
      VIS.forEach((o, i) => { if (f > 5.5) { if (o.parent !== W) W.add(o); o.visible = true; const k = ss(5.5, 9.5, f), bx = s.x + (i ? 7.2 : 1.2), bz = s.z - 13 - i * 2.5; o.position.set(bx + Math.sin(f * .5 + i) * .6, yb + mz(-7, 3.6 + i * 1.3, k) + Math.sin(f * 1.3 + i * 2) * .25, bz); o.rotation.set(0, Math.atan2(P.x - bx, P.z - bz), Math.sin(f * 1.1 + i) * (i ? .14 : .05)); const k2 = i ? .8 : 1; o.scale.set(-o.userData.an * k2, o.userData.al * k2, 1); } });
      D.saluda(f); if (una(9.6)) son('pato', .5, .7);
      U.cartel('cf', ss(17, 18.2, f)); if (una(17)) { son('victoria', 0, .6); } if (f > 23.5) ctx.acaba(); }

    /* Mevi: delante cuando guía, al lado cuando mandas tú; a saltitos lentos */
    function mevi(dt, t, anda) { if (!MEVI.lista) return; if (E.modo === 'rover') { MEVI.pon(rov, rMev.x, rMev.y - .12, rMev.z, .78, 0, -1); mvp.ok = false; return; }
      const h = P.rumbo, fx = Math.sin(h), fz = -Math.cos(h), del = anda > .4 ? 4.6 : 3.3, lad = anda > .4 ? 2.3 : 1.9; let x = P.x + fx * del + Math.cos(h) * lad, z = P.z + fz * del + Math.sin(h) * lad;   /* siempre a un lado (unos 38°) y a más de tres metros: nunca entre los ojos y lo que se mira */
      const ok = (a, b) => fueraOK(a, b, .25); if (!ok(x, z)) { x = P.x + fx * del - Math.cos(h) * lad; z = P.z + fz * del - Math.sin(h) * lad; if (!ok(x, z) && mvp.ok && H(mvp.x - P.x, mvp.z - P.z) > 2.2) { x = mvp.x; z = mvp.z; } }   /* sin sitio a ningún lado: se queda donde estaba mientras no esté encima */
      if (!mvp.ok || H(mvp.x - P.x, mvp.z - P.z) > 9) { mvp.x = x; mvp.z = z; mvp.ok = true; } const k = Math.min(1, dt * 2.6), dx = x - mvp.x, dz = z - mvp.z, v = H(dx, dz); mvp.x += dx * k; mvp.z += dz * k;
      const y = L.altura(mvp.x, mvp.z) + (E.dentro ? SUELO : SUELO * (Math.abs(mvp.x - BX) < 2.2 ? ss(ESC.z1 + 3.8, ESC.z1 + .3, mvp.z) : 0)) + Math.abs(Math.sin(t * (E.dentro ? 3.2 : 2))) * (E.dentro ? .05 : .13 + Math.min(.3, v * .25)) + Math.min(P.vuelo * .8, 6);
      const mira = v > .5; MEVI.pon(W, mvp.x, y, mvp.z, 1.02, mira ? dx : P.x - mvp.x, mira ? dz : P.z - mvp.z); }

    function baliza(dt, t) { const o = objetivo(); let p = null, y = 2.6; if (E.fin >= 0) { bal.visible = false; return; }
      if (o === 'panel') p = E.modo === 'pie' && H(P.x - PANP.x, P.z - PANP.z) > 36 && H(RV.x - PANP.x, RV.z - PANP.z) > 30 ? { x: RV.x, z: RV.z } : PAN; else if (o === 'coge') p = { x: RV.x, z: RV.z }; else p = o === 'riego' ? RIE : o === 'bat' ? HUE : MIR;
      if (p === PAN || (p.x === RV.x && p.z === RV.z)) y = 3.3; bal.visible = H(P.x - p.x, P.z - p.z) > (E.dentro ? 3.2 : 4.5); const yb = L.altura(p.x, p.z) + (E.dentro ? SUELO : 0); bal.position.set(p.x, yb, p.z); rombo.position.y = y + Math.sin(t * 2.4) * .12; rombo.rotation.y = t * 1.6; haz.scale.y = y - .5; haz.position.y = (y - .5) / 2 + .1; }

    reinicia(); return PS; };
})();
