/* MSGAME · DUSTY RUN · la lógica del rally, sin dibujar nada (GPL-3.0 · mediaservi.com)
   Lo que hay en cada etapa (obstáculos, premios, puertas de tiempo, turbos, vacas y coches), la física arcade del todoterreno
   (agarre, derrape, turbo, saltos), el reloj, los retos y la puntuación, y un piloto automático (el DEMO y las pruebas). Corre igual en un navegador y en Node. */
(function () {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rnd = seed => { let s = (seed | 0) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  /* ---------- lo que hay en la etapa ---------- */
  function coloca(P, def) {
    const R = rnd(def.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), L = P.L, mit = P.mitad, o = { obst: [], picks: [], puertas: [], pads: [], dyn: [], curvas: [] };
    // curvas: grupos de muestras con curvatura notable
    let ini = -1, sg = 0, acc = 0; for (let s = 40; s <= L - 80; s += 4) { const k = P.at(s).k, a = Math.abs(k) > 1 / 90; if (a && ini < 0) { ini = s; sg = Math.sign(k); acc = 0; } if (ini >= 0) acc += k * 4; if ((!a || Math.sign(k) !== sg) && ini >= 0) { if (Math.abs(acc) > .5) o.curvas.push({ s0: ini, s1: s, ang: acc, lado: sg }); ini = a ? s : -1; sg = a ? Math.sign(k) : 0; acc = 0; } }
    const T = def.id, bloqueo = { bosque: ['tronco', 'fardo'], pueblo: ['caja', 'barril', 'fardo'], granja: ['fardo', 'fardo', 'tronco'], montana: ['roca', 'roca', 'fardo'] }[T];
    // en las curvas cerradas: vallas fuera del apex y fardos de aviso
    o.curvas.forEach((c, ci) => { const out = c.lado > 0 ? 1 : -1, ang = Math.abs(c.ang), mid = (c.s0 + c.s1) / 2;
      for (let s = c.s0 + 6; s < c.s1 - 4; s += 6) o.obst.push({ k: 'valla', s, d: out * (mit + .9), rs: 1.5, rd: .6, h: .8, solid: false, brk: true, w: 5.6 });
      if (ang > 1.2) for (let q = -1; q <= 1; q++) o.obst.push({ k: 'fardo', s: mid + q * 4.2, d: out * (mit + 2.4), rs: 1.6, rd: .9, h: .9, solid: false, brk: true, w: 3.8 }); });
    // estorbos en la pista, dejando siempre un hueco
    const sep = T === 'pueblo' ? 230 : 280; for (let s = 220; s < L - 220; s += sep + R() * 90) { if (o.curvas.some(c => s > c.s0 - 40 && s < c.s1 + 40)) continue; if (def.rampas.some(r => Math.abs(r - s) < 60)) continue; if ((def.puertas || []).some(g => Math.abs(g - s) < 45)) continue;
      const k = bloqueo[(R() * bloqueo.length) | 0], lado = R() < .5 ? -1 : 1, rr = { tronco: [.6, 2.3, .75, 4.4], fardo: [.8, 1.5, .95, 3.2], roca: [1.1, 1.5, 1.2, 3.0], caja: [.9, 1.0, 1.0, 2.2], barril: [.6, .6, 1.0, 1.3] }[k];
      if (k === 'barril') { for (let q = 0; q < 3; q++) o.obst.push({ k, s: s + q * 1.8, d: lado * (1.4 + q * 1.5), rs: rr[0], rd: rr[1], h: rr[2], solid: false, brk: true, w: rr[3] }); }
      else o.obst.push({ k, s, d: lado * (mit * .5 - rr[1] * .35 + .6), rs: rr[0], rd: rr[1], h: rr[2], solid: k === 'roca' || k === 'tronco', brk: k !== 'roca' && k !== 'tronco', w: rr[3] }); }
    // conos en las puertas y salidas de curva
    (def.puertas || []).forEach(g => { for (let q = 0; q < 3; q++) { o.obst.push({ k: 'cono', s: g - 9 - q * 5, d: -(mit - .4), rs: .4, rd: .4, h: .7, solid: false, brk: true, w: .8 }); o.obst.push({ k: 'cono', s: g - 9 - q * 5, d: mit - .4, rs: .4, rd: .4, h: .7, solid: false, brk: true, w: .8 }); } o.puertas.push({ s: g, hecha: false }); });
    // turbos: cintas amarillas en las rectas
    const pd = []; o.curvas.forEach(c => { pd.push(c.s1 + 18); }); pd.push(260); pd.forEach(s => { if (s > 150 && s < L - 200 && !def.rampas.some(r => Math.abs(r - s) < 40)) o.pads.push({ s, d: (R() - .5) * 2.4, hecha: false }); });
    // premios: rayos en las salidas de curva, billetes en rectas, un trofeo
    o.curvas.forEach((c, i) => { if (i % 2 === 0 && c.s1 + 40 < L - 120) for (let q = 0; q < 3; q++) o.picks.push({ k: 'rayo', s: c.s1 + 34 + q * 10, d: (q - 1) * 1.2, ok: false }); });
    for (let s = 330; s < L - 260; s += 330 + R() * 120) { if (o.curvas.some(c => s > c.s0 - 15 && s < c.s1 + 15)) continue; const n = 6, fase = R() * 6; for (let q = 0; q < n; q++) o.picks.push({ k: 'billete', s: s + q * 7, d: Math.sin(fase + q * .7) * 2.4, ok: false }); }
    o.picks.push({ k: 'copa', s: Math.round(L * .55 / 4) * 4, d: 0, ok: false });
    // dinámicos
    if (T === 'granja') [320, 640, 1010, 1330, 1700, 2200, 2540].forEach((s, i) => { if (s < L - 200 && !(def.puente && s > def.puente[0] - 40 && s < def.puente[1] + 40)) o.dyn.push({ k: 'vaca', s, d: (i % 2 ? 1 : -1) * (mit + 3.2), lado: i % 2 ? 1 : -1, vd: 0, vs: 0, estado: 'espera', rs: 1.3, rd: .7, h: 1.4, brk: false, solid: false, t: 0 });
      });
    if (T === 'granja') [560, 1800].forEach(s => o.dyn.push({ k: 'tractor', s, d: 2.2, vs: 8, estado: 'rueda', rs: 2.4, rd: 1.4, h: 2.4, solid: false, brk: false, t: 0 }));
    if (T === 'pueblo') [420, 900, 1380, 1760].forEach((s, i) => o.dyn.push({ k: 'policia', s, d: (i % 2 ? 1 : -1) * 1.8, vs: 15 + i * 1.5, estado: 'rueda', rs: 2.4, rd: 1.1, h: 1.5, solid: false, brk: false, t: 0 }));
    if (T === 'bosque') [1300, 2100].forEach(s => o.dyn.push({ k: 'policia', s, d: -2, vs: 17, estado: 'rueda', rs: 2.4, rd: 1.1, h: 1.5, solid: false, brk: false, t: 0 }));
    if (T === 'montana') [650, 1350, 1950, 2300].forEach((s, i) => o.dyn.push({ k: 'roca', s, d: (i % 2 ? 1 : -1) * (mit + 6), lado: i % 2 ? 1 : -1, vd: 0, vs: 0, estado: 'espera', rs: 1.1, rd: 1.1, h: 1.6, solid: true, brk: false, t: 0 }));
    o.obst.sort((a, b) => a.s - b.s); o.picks.sort((a, b) => a.s - b.s); return o;
  }

  /* ---------- el coche ---------- */
  const FIS = { vmax: 38, acel: 15, frena: 34, g: 22, vmaxN: 1.3, vNitro: 4.6, nitroCons: .26 };
  function nuevo(P) { const p = P.mundo(6, 0), a = P.at(6); return { x: p.x, z: p.z, y: a.y, hd: a.hd, vx: Math.sin(a.hd) * 4, vz: Math.cos(a.hd) * 4, vy: 0, air: false, airT: 0, s: 6, d: 0, ry: a.y, steer: 0, nit: .5, nitT: 0, nitUsos: 0, padT: 0, spd: 4, slip: 0, drift: false, driftT: 0, driftPts: 0, driftCombo: 1, hits: 0, vacas: 0, saltos: 0, billetes: 0, rayos: 0, trofeo: 0, puertas: 0, t: 0, reloj: 0, tope: 0, fin: false, tFin: 0, choqueT: 0, sup: 'carretera', roll: 0, pitch: 0, ult: -9, topeLim: 0 }; }
  function sup(P, def, s, d) { const a = Math.abs(d), m = P.mitad; if (a > m + 1.0) return { k: 'hierba', mu: .62, cap: .62 };
    const rs = def.resbala || []; for (const [a0, a1] of rs) if (s > a0 && s < a1) return def.id === 'montana' ? (s < a0 + (a1 - a0) / 2 ? { k: 'nieve', mu: .48, cap: .85 } : { k: 'nieve', mu: .52, cap: .88 }) : { k: 'barro', mu: .7, cap: .9 };
    return a > m ? { k: 'borde', mu: .85, cap: .9 } : { k: 'carretera', mu: 1, cap: 1 }; }

  function paso(c, inp, P, def, O, dt, ev) {
    c.t += dt; const pr = P.proy(c.x, c.z, c.s, 28); c.s = pr.s; c.d = pr.d; c.ry = pr.y; const su = sup(P, def, c.s, c.d); c.sup = su.k;
    const sn = Math.sin(c.hd), cs = Math.cos(c.hd), rx = -cs, rz = sn;
    let vf = c.vx * sn + c.vz * cs, vr = c.vx * rx + c.vz * rz; const sp = Math.abs(vf), cont = !c.air;
    const fin = c.fin, gas = fin ? 0 : (inp.gas == null ? 1 : inp.gas), brake = fin ? 1 : !!inp.brake, steer = fin ? 0 : cl(inp.steer || 0, -1, 1);
    // turbo
    c.nitT = Math.max(0, c.nitT - dt); c.padT = Math.max(0, c.padT - dt); const quiere = !fin && inp.nitro && c.nit > .02;
    if (quiere) { if (!c.nitOn) { c.nitOn = true; c.nitUsos++; ev.push({ t: 'turbo' }); } c.nit = Math.max(0, c.nit - FIS.nitroCons * dt); } else if (c.nitOn) c.nitOn = false;
    if (inp.rafaga && !fin && c.nit > .05 && c.nitT <= 0) { c.nitT = .7; c.nit = Math.max(0, c.nit - .15); c.nitUsos++; ev.push({ t: 'turbo' }); }
    const turbo = c.nitOn || c.nitT > 0 || c.padT > 0; c.turbo = turbo;
    // longitudinal
    const vmax = FIS.vmax * su.cap * (turbo ? FIS.vmaxN : 1);
    let a = 0; if (vf < vmax) a = Math.min(FIS.acel * (turbo ? 1.5 : 1) * gas * (su.k === 'hierba' ? .7 : 1), (vmax - vf) * 1.4 + 3); else a = -(vf - vmax) * 1.3;
    if (brake) a = vf > 1 ? -FIS.frena : (inp.gas === 0 || fin ? 0 : -FIS.frena * .5); if (!cont) a *= .15; if (su.k === 'hierba') a -= vf * .22;
    // dirección
    const mano = !!inp.mano || (Math.abs(steer) > .8 && sp > 21 && su.k !== 'hierba'), wDes = steer * 1.7 * Math.min(1, sp / 7) / (1 + sp / 62), mu = su.mu * (mano ? 1.1 : 1), wCap = mu * 24 / Math.max(sp, 7);
    let w = wDes; if (Math.abs(w) > wCap) { const ex = Math.abs(w) - wCap; w = Math.sign(w) * wCap; if (cont) vf -= ex * sp * .55 * dt; }
    if (mano && sp > 9) w *= 1.25; if (vf < -.5) w = -w * .8;
    if (cont) { c.hd -= w * dt; c.yaw = w; } else { c.hd -= w * dt * .25; }
    // rozamiento lateral (agarre) tras girar
    const sn2 = Math.sin(c.hd), cs2 = Math.cos(c.hd), rx2 = -cs2, rz2 = sn2; vf = c.vx * sn2 + c.vz * cs2 + a * dt; vr = c.vx * rx2 + c.vz * rz2;
    const slipA = Math.atan2(Math.abs(vr), Math.max(Math.abs(vf), 3)); c.slip = slipA;
    if (cont) { let grip = 8.2 * su.mu; if (mano) grip *= .36; grip *= mix(1, .58, sm(.28, .75, slipA)); const vr0 = vr; vr *= Math.exp(-grip * dt); vf -= Math.abs(vr0 - vr) * .22 * (turbo ? .5 : 1); }
    // deriva: cuenta puntos
    const der = cont && slipA > .24 && sp > 12 && su.k !== 'hierba'; if (der) { c.driftT += dt; c.drift = true; const k = Math.min(3, 1 + c.driftT * .35); c.driftPts += slipA * sp * dt * 9 * k; c.driftCombo = k; } else { c.driftT = Math.max(0, c.driftT - dt * 2); if (c.driftT <= 0) c.drift = false; }
    c.vx = sn2 * vf + rx2 * vr; c.vz = cs2 * vf + rz2 * vr; c.spd = Math.hypot(c.vx, c.vz); c.vf = vf; c.vr = vr;
    c.x += c.vx * dt; c.z += c.vz * dt;
    // muros invisibles junto al arcén
    const wall = P.mitad + (def.muro || 5.4), pr2 = P.proy(c.x, c.z, c.s, 28); if (Math.abs(pr2.d) > wall) { const ex = Math.abs(pr2.d) - wall, sgn = Math.sign(pr2.d), r2 = P.lado(pr2.hd); c.x -= r2[0] * sgn * ex; c.z -= r2[1] * sgn * ex; const so = c.vx * r2[0] * sgn + c.vz * r2[1] * sgn; if (so > 0) { c.vx -= r2[0] * sgn * so * 1.5; c.vz -= r2[1] * sgn * so * 1.5; c.vx *= .86; c.vz *= .86; } if (c.t - c.choqueT > .5) { c.choqueT = c.t; c.hits++; ev.push({ t: 'choque', k: 'muro', f: Math.min(1, so / 14) }); c.driftCombo = 1; } }
    // vertical
    const ry = pr2.y; c.vy -= FIS.g * dt; let yn = c.y + c.vy * dt;
    if (yn <= ry + .02) { if (c.air) { const f = -c.vy; c.air = false; if (c.airT > .4) { c.saltos++; ev.push({ t: 'aterriza', f, dur: c.airT, salto: true }); } else if (f > 3) ev.push({ t: 'aterriza', f, dur: c.airT, salto: false }); if (f > 8) { c.vx *= .92; c.vz *= .92; } c.airT = 0; } c.y = ry; c.vy = cl((ry - c.ry0) / dt, -14, 16); if (c.ry0 == null) c.vy = 0; }
    else { if (!c.air) { c.air = true; c.airT = 0; ev.push({ t: 'despega', vy: c.vy }); } c.y = yn; c.airT += dt; }
    c.ry0 = ry; c.ryA = ry;
    // objetos: obstáculos, premios, puertas, turbos y dinámicos
    colisiones(c, P, def, O, ev, dt);
    if (!c.fin && c.s >= P.L - 62) { c.fin = true; c.tFin = c.t; ev.push({ t: 'fin' }); }
    c.ult = c.s;
  }

  function choca(c, o, ev, fuerza) { if (o.vivo === false) return; const v = c.vf || 0; if (c.t - c.choqueT < .25 && !o.dyn) return; c.choqueT = c.t; c.hits++; c.driftCombo = 1; const kS = o.solid ? .35 : o.k === 'vaca' ? .5 : o.k === 'policia' || o.k === 'tractor' ? .55 : .75;
    const f = Math.min(1, Math.abs(v) / 30); const sn = Math.sin(c.hd), cs = Math.cos(c.hd); const v2 = Math.max(0, (v) * kS); c.vx = sn * v2 + c.vx * 0 + (c.vx - sn * v) * .6; c.vz = cs * v2 + (c.vz - cs * v) * .6;
    if (o.k === 'vaca') c.vacas++; if (o.brk || o.k === 'vaca' || o.dyn) { o.vivo = false; o.vuela = { t: 0, vs: Math.max(4, v * .5), vd: (o.d > c.d ? 1 : -1) * (3 + Math.random() * 5) }; }
    ev.push({ t: 'choque', k: o.k, f, o }); }

  function colisiones(c, P, def, O, ev, dt) {
    const hy = c.y - c.ry0 * 0; // altura sobre pista
    const alto = c.air ? Math.max(0, c.y - c.ryA) : 0;
    const prueba = o => { if (o.vivo === false) return; if (o.solid && o.th != null && c.t - o.th < 1.5) return; if (alto > o.h * .9 + .15) return; const ds = c.s - o.s, dd = c.d - o.d; if (Math.abs(ds) < 1.9 + o.rs && Math.abs(dd) < 1.0 + o.rd) { if (o.solid) { o.th = c.t; const sgn = ds >= 0 ? 1 : -1, sd = Math.sign(dd) || 1; if ((Math.abs(ds) - o.rs) / 1.9 > (Math.abs(dd) - o.rd) / 1.0) { c.x -= Math.sin(c.hd) * (1.9 + o.rs - Math.abs(ds)) * -sgn * .0; } } choca(c, o, ev); } };
    // estáticos cerca (ordenados por s)
    let lo = 0, hi = O.obst.length; const s0 = c.s - 16; while (lo < hi) { const m = (lo + hi) >> 1; if (O.obst[m].s < s0) lo = m + 1; else hi = m; }
    for (let i = lo; i < O.obst.length && O.obst[i].s < c.s + 16; i++) prueba(O.obst[i]);
    O.dyn.forEach(o => { if (Math.abs(o.s - c.s) < 12) prueba(o); });
    // premios
    for (const p of O.picks) { if (p.ok || Math.abs(p.s - c.s) > 3) continue; if (Math.abs(p.s - c.s) < 2.2 && Math.abs(p.d - c.d) < 2.3 && alto < 2.2) { p.ok = true; if (p.k === 'rayo') { c.nit = Math.min(1, c.nit + .28); c.rayos++; } else if (p.k === 'billete') { c.billetes++; c.driftPts += 0; } else if (p.k === 'copa') c.trofeo++; ev.push({ t: 'pick', k: p.k }); } }
    // puertas de tiempo
    for (const g of O.puertas) if (!g.hecha && c.s >= g.s) { g.hecha = true; c.puertas++; c.reloj += def.bonus; ev.push({ t: 'puerta', bonus: def.bonus, n: c.puertas }); }
    // turbos
    for (const p of O.pads) if (!p.hecha && Math.abs(p.s - c.s) < 3.4 && Math.abs(p.d - c.d) < 3.1 && !c.air) { p.hecha = true; c.padT = 1.6; c.nitUsos++; ev.push({ t: 'pad' }); }
  }

  /* dinámicos: vacas que cruzan, coches y tractores que ruedan, rocas que bajan */
  function mueveDin(O, c, P, def, dt) {
    O.dyn.forEach(o => { if (o.vuela) { o.vuela.t += dt; o.s += o.vuela.vs * dt; o.d += o.vuela.vd * dt; o.vuela.vs *= .985; if (o.vuela.t > 2.4) o.oculta = true; return; } if (o.vivo === false) return;
      if (o.k === 'vaca') { if (o.estado === 'espera' && o.s - c.s < 95 && o.s - c.s > 10) o.estado = 'cruza'; if (o.estado === 'cruza') { o.d -= o.lado * 2.3 * dt; if (Math.abs(o.d) < 1.0 && !o.para) { o.para = true; o.estado = 'para'; o.t = 0; } if (Math.abs(o.d) > P.mitad + 4) o.estado = 'listo'; } else if (o.estado === 'para') { o.t += dt; if (o.t > 2.2 || o.s - c.s < 24) o.estado = 'cruza2'; } else if (o.estado === 'cruza2') { o.d -= o.lado * 2.8 * dt; if (Math.abs(o.d) > P.mitad + 3.2) o.estado = 'listo'; } }
      else if (o.k === 'policia' || o.k === 'tractor') { o.s += o.vs * dt; const g = Math.sin(c.t * .5 + o.s * .01) * .3; o.d += g * dt * 2; o.d = cl(o.d, -P.mitad + 1.6, P.mitad - 1.6); if (o.s > P.L - 80) o.vs = 0; }
      else if (o.k === 'roca') { if (o.estado === 'espera' && o.s - c.s < 70 && o.s - c.s > 16) o.estado = 'baja'; if (o.estado === 'baja') { o.d -= o.lado * 6.5 * dt; o.rodar = (o.rodar || 0) + dt * 5; if (Math.abs(o.d) > P.mitad + 9) { o.estado = 'listo'; o.oculta = true; } } } }); }

  /* retos y puntuación */
  function retos(def, c) { return def.retos.map(r => { const v = r.k === 'tiempo' ? c.tFin : r.k === 'derrape' ? c.driftPts : r.k === 'saltos' ? c.saltos : r.k === 'sinchoque' ? c.hits : r.k === 'billetes' ? c.billetes : r.k === 'vacas' ? c.vacas : c.nitUsos;
    const ok = r.k === 'tiempo' ? v <= r.v : r.k === 'sinchoque' || r.k === 'vacas' ? v <= r.v : v >= r.v; return { k: r.k, meta: r.v, valor: v, ok }; }); }
  function puntos(def, c) { const rs = retos(def, c), resto = Math.max(0, def.limite + c.reloj - c.tFin), est = rs.filter(r => r.ok).length;
    return { retos: rs, estrellas: est, resto, total: Math.max(0, Math.round(1000 + resto * 40 + c.driftPts + c.billetes * 100 + c.puertas * 150 + c.trofeo * 500 + est * 600 - c.hits * 100)) }; }

  /* ---------- piloto automático (DEMO y pruebas) ---------- */
  function piloto(c, P, O, def, nivel) { nivel = nivel == null ? .9 : nivel; const vf = c.vf || c.spd || 0, Ld = 9 + vf * .5; let kmax = 0; for (let q = 6; q < 95; q += 6) kmax = Math.max(kmax, Math.abs(P.at(c.s + q + vf * .2).k));
    const kn = P.at(c.s + 14).k; let dt = -Math.sign(kn) * Math.min(2.4, Math.abs(kn) * 90);
    // esquivar estorbos
    for (const o of O.obst) { if (o.vivo === false || o.s < c.s + 2 || o.s > c.s + 34 + vf * .5 || o.k === 'valla') continue; if (Math.abs(o.d - c.d) < o.rd + 1.8) { dt = o.d > 0 ? o.d - o.rd - 1.8 : o.d + o.rd + 1.8; if (Math.abs(dt) > P.mitad - 1.1) dt = o.d > 0 ? -P.mitad + 1.1 : P.mitad - 1.1; if (o.d > 0 && o.d - o.rd - 1.5 < -P.mitad) dt = o.d + o.rd + 1.5; } }
    for (const o of O.dyn) { if (o.vivo === false || o.oculta || o.s < c.s + 2 || o.s > c.s + 40 + vf * .6) continue; if (Math.abs(o.d - c.d) < o.rd + 1.9) dt = o.d > 0 ? -P.mitad + 1.4 : P.mitad - 1.4; }
    dt = cl(dt, -P.mitad + 1, P.mitad - 1); const tp = P.mundo(c.s + Ld, dt), ang = Math.atan2(tp.x - c.x, tp.z - c.z), dh = Math.atan2(Math.sin(ang - c.hd), Math.cos(ang - c.hd));
    let steer = cl(-dh * 2.6 * nivel - (c.yaw || 0) * .0, -1, 1); const aLat = 19 * (c.sup === 'carretera' ? 1 : .6), vSeg = kmax > 1e-4 ? Math.sqrt(aLat / kmax) : 99, brake = vf > vSeg * 1.08 + 2 && kmax > 1 / 120; const rect = kmax < 1 / 260;
    return { steer, gas: brake ? 0 : 1, brake, nitro: rect && c.nit > .25 && vf > 24 && !c.air, rafaga: false, mano: false }; }

  /* simulación completa (pruebas en Node) */
  function simula(def, P, nivel, tmax) { const O = coloca(P, def), c = nuevo(P), ev = []; let n = 0; c.reloj = 0; while (c.t < (tmax || 200) && !(c.fin && c.t - c.tFin > 3)) { mueveDin(O, c, P, def, 1 / 60); paso(c, piloto(c, P, O, def, nivel), P, def, O, 1 / 60, ev); if (c.t > def.limite + c.reloj && !c.fin) { c.agotado = true; break; } n++; } return { c, ev, O, pts: c.fin ? puntos(def, c) : null }; }

  window.DR_JUEGO = { coloca, nuevo, paso, sup, mueveDin, retos, puntos, piloto, simula, FIS, rnd };
})();
