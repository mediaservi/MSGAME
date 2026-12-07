/* MSGAME · KRAZYGOLF · física del SIMULADOR (v38.0) · mediaservi.com · GPL-3.0
   Vuelo de la bola con arrastre y sustentación por spin, botes, rodado y copa, todo calculado AL GOLPEAR a paso fijo (1/240 s),
   independiente de los fotogramas: la cámara sabe dónde caerá y dónde parará, y el panel de datos sale en cuanto aterriza.
   · Aire: S = r·ω/v; Cd = 0,2415 + 0,2819·S; Cl = mín(0,35; 0,1171 + 0,7622·S); el spin decae con τ = 53,6 s; ρ = 1,204 kg/m³.
   · Viento con perfil logarítmico con la altura.
   · Bote: restitución por superficie (baja con la velocidad normal) y frenada tangencial por el ángulo de caída y el spin.
   · Rodado: deceleración por superficie; en el green, la del stimp (a = 1,83² / (2·S·0,3048)); pendiente con el 5/7 de la esfera que rueda.
   · Copa reglamentaria (108 mm): entra si pasa por encima a menos de 1,31 m/s en el centro (menos cuanto más al borde); si no, labio.
   · REALISTA sin ayudas; FIESTA con imán suave, copa más generosa y medio viento.
   Ejes: x a la derecha, y arriba; con el apunte «a», la bola sale hacia (sin a, 0, −cos a). Sin DOM: se prueba también con Node. */
(function (raiz) {
  'use strict';
  const G = 9.81, RB = .02135, MB = .04593, CUP = .054, DT = 1 / 240, MUESTRA = 4, RAD = Math.PI / 180;
  const AIRE = { rho: 1.204, tau: 53.6, k: 0 }; AIRE.k = AIRE.rho * Math.PI * RB * RB / (2 * MB);
  /* palos: vc velocidad de palo (m/s), sm smash, vla salida (°), spin (rpm), aa ángulo de ataque (°), lo loft (°), anim del golfista */
  const PALOS = [
    { id: 'dr', n: 'Driver', c: 'DR', vc: 51.2, sm: 1.49, vla: 10.6, spin: 2350, aa: 2, lo: 10.5, cur: 1, anim: 'driver' },
    { id: 'm3', n: 'Madera 3', c: '3M', vc: 47.8, sm: 1.48, vla: 9.4, spin: 3650, aa: -1, lo: 15, cur: 1, anim: 'driver' },
    { id: 'm5', n: 'Madera 5', c: '5M', vc: 46.0, sm: 1.47, vla: 9.8, spin: 4350, aa: -1.5, lo: 18, cur: .95, anim: 'driver' },
    { id: 'hi', n: 'Híbrido', c: 'HY', vc: 44.7, sm: 1.46, vla: 10.4, spin: 4450, aa: -2, lo: 21, cur: .9, anim: 'driver' },
    { id: 'h4', n: 'Hierro 4', c: '4H', vc: 42.9, sm: 1.43, vla: 11.0, spin: 4840, aa: -3, lo: 22, cur: .85, anim: 'driver' },
    { id: 'h5', n: 'Hierro 5', c: '5H', vc: 42.0, sm: 1.41, vla: 12.1, spin: 5360, aa: -3.1, lo: 25, cur: .8, anim: 'driver' },
    { id: 'h6', n: 'Hierro 6', c: '6H', vc: 41.1, sm: 1.38, vla: 14.1, spin: 6230, aa: -3.7, lo: 28, cur: .75, anim: 'driver' },
    { id: 'h7', n: 'Hierro 7', c: '7H', vc: 40.2, sm: 1.33, vla: 16.3, spin: 7100, aa: -3.9, lo: 32, cur: .7, anim: 'driver' },
    { id: 'h8', n: 'Hierro 8', c: '8H', vc: 38.9, sm: 1.32, vla: 18.1, spin: 8000, aa: -4.2, lo: 36, cur: .65, anim: 'hierro' },
    { id: 'h9', n: 'Hierro 9', c: '9H', vc: 38.0, sm: 1.28, vla: 20.4, spin: 8650, aa: -4.3, lo: 41, cur: .6, anim: 'hierro' },
    { id: 'pw', n: 'Pitching', c: 'PW', vc: 37.1, sm: 1.23, vla: 24.2, spin: 9300, aa: -5, lo: 46, cur: .55, anim: 'hierro' },
    { id: 'gw', n: 'Wedge 52', c: 'GW', vc: 35.8, sm: 1.2, vla: 27.5, spin: 9800, aa: -5, lo: 52, cur: .5, anim: 'hierro' },
    { id: 'sw', n: 'Sand wedge', c: 'SW', vc: 34.4, sm: 1.17, vla: 30.5, spin: 10200, aa: -5, lo: 56, cur: .45, anim: 'hierro' },
    { id: 'lw', n: 'Lob wedge', c: 'LW', vc: 33.1, sm: 1.13, vla: 33.5, spin: 10400, aa: -5, lo: 60, cur: .4, anim: 'hierro' },
    { id: 'pt', n: 'Putter', c: 'PT', vc: 4, sm: 1, vla: 0, spin: 0, aa: 0, lo: 3, putt: 1, anim: 'putter' }];
  /* superficies: e0 restitución base, mu fricción del bote, fs eficacia del spin al botar, ar deceleración al rodar (m/s²) */
  const SUP = {
    green: { e0: .42, fs: 1, ar: 0, k2: .8 }, ante: { e0: .44, fs: .9, ar: 1.1, k2: .8 }, calle: { e0: .45, fs: 1, ar: 1.5, k2: .8 }, tee: { e0: .45, fs: 1, ar: 1.5, k2: .8 },
    rough: { e0: .32, fs: .5, ar: 2.4, k2: .72 }, alto: { e0: .18, fs: .3, ar: 5, k2: .55 }, arena: { e0: .04, fs: .2, ar: 11, k2: .2 }, agua: { e0: 0, fs: 0, ar: 99, k2: 0 } };
  /* el lie cambia el golpe: velocidad de bola y spin (en el rough, bola «volada» con menos spin) */
  const LIE = { tee: [1, 1], calle: [1, 1], green: [1, 1], ante: [.98, .95], rough: [.94, .7], alto: [.8, .5], arena: [.86, .75] };
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const aGreen = stimp => 1.83 * 1.83 / (2 * stimp * .3048);
  /* viento a la altura y (m): perfil logarítmico, referencia a 10 m */
  const kViento = y => lim(Math.log((Math.max(0, y) + .6) / .03) / Math.log(10 / .03), .35, 1.2);
  /* un paso de vuelo */
  function aire(s, w, dt) {
    const kw = kViento(s.y - (s.ys || 0)), rx = s.vx - w[0] * kw, ry = s.vy, rz = s.vz - w[1] * kw, v = Math.hypot(rx, ry, rz) || 1e-6, S = RB * s.om / v,
      cd = .2415 + .2819 * S, cl = s.om > 1 ? Math.min(.35, .1171 + .7622 * S) : 0, k = AIRE.k * v;
    let lx = s.ay * rz - s.az * ry, ly = s.az * rx - s.ax * rz, lz = s.ax * ry - s.ay * rx; const ll = Math.hypot(lx, ly, lz) || 1; lx /= ll; ly /= ll; lz /= ll;
    s.vx += (-cd * k * rx + cl * k * v * lx) * dt; s.vy += (-cd * k * ry + cl * k * v * ly - G) * dt; s.vz += (-cd * k * rz + cl * k * v * lz) * dt;
    s.om *= Math.exp(-dt / AIRE.tau); s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; }
  /* estado inicial a partir de los datos de lanzamiento: vb (m/s), vla y hla (°), spin (rpm), eje (°, positivo = curva a la derecha) */
  function estado(L, x0, y0, z0, a) {
    const h = a + (L.hla || 0) * RAD, th = (L.vla || 0) * RAD, ti = (L.eje || 0) * RAD, dx = Math.sin(h), dz = -Math.cos(h);
    return { x: x0, y: y0, z: z0, ys: y0, vx: L.vb * Math.cos(th) * dx, vy: L.vb * Math.sin(th), vz: L.vb * Math.cos(th) * dz, om: (L.spin || 0) * Math.PI / 30,
      ax: -dz * Math.cos(ti), ay: -Math.sin(ti), az: dx * Math.cos(ti) }; }
  /* el golpe a partir de un swing (ratón, dedo, tres pulsaciones o móvil): p fuerza (0–1,05), e efecto (−1 izquierda … 1 derecha), lie y opciones */
  function golpe(palo, p, e, lie, o) {
    o = o || {}; const c = typeof palo === 'number' ? PALOS[palo] : palo, L0 = LIE[lie] || LIE.calle, r = o.azar === false ? () => 0 : () => (Math.random() - .5);
    p = lim(p, .05, 1.08); e = lim(e || 0, -1, 1);
    if (c.putt) { const vb = o.vPutt || 1; return { putt: 1, vb, vla: 0, hla: e * 1.2 + r() * (o.realista ? .25 : .1), spin: 0, eje: 0, vc: vb / 1.3, sm: 1.3, cara: e * 1.2, camino: 0, aa: 0, palo: c.id }; }
    const vc = (o.vc || c.vc * (.18 + .82 * p)), cal = o.calidad === undefined ? 1 : lim(o.calidad, 0, 1), sm = c.sm * (1 - .07 * (1 - cal)) + r() * (o.realista ? .012 : .004);
    const vb = vc * sm * L0[0] * (lie === 'arena' && c.vla > 26 ? .85 : 1), cara = o.cara !== undefined ? o.cara : e * 2.6 * c.cur + r() * (o.realista ? .9 : .3), camino = o.camino !== undefined ? o.camino : cara - e * 5 * c.cur;
    const spin = c.spin * (.62 + .38 * Math.min(1, vc / c.vc)) * L0[1] * (1 + r() * .06), vla = c.vla + (1 - Math.min(1, vc / c.vc)) * 2.2 + r() * .5;
    const eje = lim((cara - camino) * 2.5 + r() * (o.realista ? 2 : .8), -45, 45), hla = cara * .82 + camino * .18;
    return { vb, vla, hla, spin, eje, vc, sm: vb / vc, cara, camino, aa: c.aa, palo: c.id }; }
  /* superficie y pendiente bajo la bola */
  function suelo(E, x, z) { const f = E.suelo(x, z); return f; }
  function grad(E, x, z) { const e = .5; return [(E.suelo(x + e, z).y - E.suelo(x - e, z).y) / (2 * e), (E.suelo(x, z + e).y - E.suelo(x, z - e).y) / (2 * e)]; }
  /* EL GOLPE ENTERO: devuelve las muestras para reproducirlo, los sucesos y los datos del monitor.
     E = { x, z, y, a, suelo(x,z)→{t,y}, viento:[wx,wz], pin:[x,z]|null, stimp, fiesta, fuera(x,z)→bool, agua:'agua' } */
  function simula(L, E) {
    const pts = [], ev = [], W = E.viento ? (E.fiesta ? [E.viento[0] * .5, E.viento[1] * .5] : E.viento) : [0, 0], pin = E.pin, ag = aGreen(E.stimp || 10.5);
    const s = estado(L, E.x, E.y + RB, E.z, E.a); let t = 0, n = 0, fase = L.putt ? 'rueda' : 'aire', bote = 0, carry = null, apex = 0, tCaida = 0, angCaida = 0, vCaida = 0, fin = 'quieta', labioT = -9, latC = 0;
    const ux = Math.sin(E.a), uz = -Math.cos(E.a), y0 = E.y;
    if (L.putt) { s.vy = 0; s.y = E.y + RB; s.om = 0; }
    const graba = () => pts.push(t, s.x, s.y - RB, s.z);
    graba();
    while (t < 60) {
      t += DT; n++;
      if (fase === 'aire') {
        aire(s, W, DT); apex = Math.max(apex, s.y - RB - y0);
        const f = suelo(E, s.x, s.z), ys = Math.max(f.t === 'agua' ? (E.nivelAgua || -.9) : -99, f.y);
        if (s.y - RB <= ys && s.vy < 0) {
          const vh = Math.hypot(s.vx, s.vz), vn = -s.vy;
          if (carry === null) { carry = Math.hypot(s.x - E.x, s.z - E.z); tCaida = t; angCaida = Math.atan2(vn, vh) / RAD; vCaida = Math.hypot(vh, vn); latC = (s.x - E.x) * -uz + (s.z - E.z) * ux; }
          bote++; ev.push({ t, tipo: 'bote', sup: f.t, x: s.x, z: s.z, v: vn });
          if (f.t === 'agua') { fin = 'agua'; s.y = ys + RB; graba(); break; }
          if (E.soloVuelo) { graba(); break; }
          if (pin && Math.hypot(s.x - pin[0], s.z - pin[1]) < CUP * (E.fiesta ? 1.6 : 1) && vn < 6 && vh < 3) { fin = 'dentro'; s.x = pin[0]; s.z = pin[1]; s.y = ys + RB; graba(); break; }
          const S0 = SUP[f.t] || SUP.calle, e = S0.e0 / (1 + vn / 18);
          let nvx = s.vx, nvz = s.vz;
          if (bote === 1) {   /* primer bote: el cráter (ángulo de caída) y el spin frenan; el wedge se para o recula */
            const sinT = vn / (Math.hypot(vh, vn) || 1), K = lim(1 - .72 * sinT * (f.t === 'arena' ? 1.5 : 1), .02, 1), wr = s.om * RB, nv = Math.max(-.1 * vh, vh * K - .36 * wr * S0.fs);
            const k = vh > 1e-6 ? nv / vh : 0; nvx = s.vx * k; nvz = s.vz * k; }
          else { nvx *= S0.k2; nvz *= S0.k2; }
          s.vx = nvx; s.vz = nvz; s.om *= .25; s.y = ys + RB;
          if (vn * e > 1.1 && f.t !== 'arena') { s.vy = vn * e; } else { s.vy = 0; fase = 'rueda'; }
        }
      } else {
        const f = suelo(E, s.x, s.z);
        if (f.t === 'agua') { fin = 'agua'; graba(); break; }
        const S0 = SUP[f.t] || SUP.calle, a = f.t === 'green' ? ag : S0.ar, gg = grad(E, s.x, s.z);
        s.vx -= gg[0] * G * 5 / 7 * DT; s.vz -= gg[1] * G * 5 / 7 * DT;
        let v = Math.hypot(s.vx, s.vz); const v2 = Math.max(0, v - a * DT); if (v > 0) { s.vx *= v2 / v; s.vz *= v2 / v; } v = v2;
        if (pin && E.fiesta) { const dx = pin[0] - s.x, dz = pin[1] - s.z, d = Math.hypot(dx, dz); if (d < 1.2 && d > .01 && v < 2.2) { s.vx += dx / d * 1.1 * DT; s.vz += dz / d * 1.1 * DT; } }
        s.x += s.vx * DT; s.z += s.vz * DT; s.y = f.y + RB;
        if (pin) { const d = Math.hypot(s.x - pin[0], s.z - pin[1]), R = CUP * (E.fiesta ? 1.5 : 1);
          if (d < R && !s.enCopa) { s.enCopa = 1; const b = v > 1e-6 ? Math.abs((s.x - pin[0]) * s.vz - (s.z - pin[1]) * s.vx) / v : 0, vmax = 1.31 * Math.sqrt(Math.max(0, 1 - (b / R) * (b / R))) + (E.fiesta ? .6 : 0);   /* se decide al entrar, por el parámetro de impacto */
            if (v <= vmax) { fin = 'dentro'; s.x = pin[0]; s.z = pin[1]; ev.push({ t, tipo: 'dentro' }); graba(); break; }
            labioT = t; ev.push({ t, tipo: 'labio' }); const lado = ((s.x - pin[0]) * s.vz - (s.z - pin[1]) * s.vx) > 0 ? 1 : -1, g2 = lado * .5 * (1 - b / R) * Math.min(1, 1.4 / v), c = Math.cos(g2), sn = Math.sin(g2), nx = s.vx * c - s.vz * sn; s.vz = (s.vx * sn + s.vz * c) * .8; s.vx = nx * .8; }
          else if (d >= R) s.enCopa = 0; }
        if (v < .04) { const sl = Math.hypot(gg[0], gg[1]) * G * 5 / 7; if (sl < Math.max(a, .35) * .9 || v < .005) { s.vx = s.vz = 0; graba(); ev.push({ t, tipo: 'para', sup: f.t }); break; } }
      }
      if (E.fuera && E.fuera(s.x, s.z)) { fin = 'fuera'; graba(); break; }
      if (n % MUESTRA === 0) graba();
    }
    if (carry === null) { carry = 0; tCaida = 0; }
    const tot = Math.hypot(s.x - E.x, s.z - E.z), lat = (s.x - E.x) * -uz + (s.z - E.z) * ux;
    /* datos del monitor */
    const D = { vb: L.vb, vc: L.vc, sm: L.sm, vla: L.vla, hla: L.hla, spin: L.spin, eje: L.eje, aa: L.aa, cara: L.cara, camino: L.camino,
      carry, total: fin === 'agua' || fin === 'fuera' ? carry : tot, apex, desvio: lat, desvioC: latC, caida: angCaida, vCaida, vuelo: tCaida, putt: !!L.putt, fin, rueda: Math.max(0, tot - carry) };
    return { pts: new Float32Array(pts), ev, fin, x: s.x, z: s.z, y: s.y - RB, t, D }; }
  /* vuelo en llano sin viento (para la bolsa de palos y la marca de fuerza): vuelo y total */
  const LLANO = { suelo: () => ({ t: 'calle', y: 0 }) };
  function carryLlano(c, p, lie) { const L = golpe(c, p, 0, lie || 'calle', { azar: false }); const r = simula(L, Object.assign({ x: 0, z: 0, y: 0, a: 0, stimp: 10.5, soloVuelo: 1 }, LLANO)); return r.D; }
  /* fuerza que hace falta para volar «d» metros con el palo c (bisección) */
  function fuerzaPara(c, d, lie) { let a = .05, b = 1.05; if (carryLlano(c, b, lie).carry <= d) return b; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (carryLlano(c, m, lie).carry < d) a = m; else b = m; } return (a + b) / 2; }
  /* putt: velocidad de salida para que ruede «d» metros en llano */
  const vPutt = (d, stimp) => Math.sqrt(2 * aGreen(stimp || 10.5) * Math.max(.1, d));
  /* mensaje de un monitor (formato propio en español o el habitual en inglés con mph) → datos de lanzamiento */
  function desdeMonitor(m) {
    if (!m || typeof m !== 'object') return null; const MPH = .44704;
    if (m.BallData || m.ballData) { const b = m.BallData || m.ballData, cl = m.ClubData || m.clubData || {}, u = String(m.Units || m.units || 'Yards').toLowerCase(), k = /met/.test(u) ? 1 / 3.6 : MPH;
      const sp = +b.Speed || 0; if (!(sp > 0)) return null; const tot = +b.TotalSpin || Math.hypot(+b.BackSpin || 0, +b.SideSpin || 0), eje = b.SpinAxis !== undefined ? +b.SpinAxis : (b.SideSpin ? Math.atan2(+b.SideSpin, +b.BackSpin || 1) / RAD : 0);
      return { vb: sp * k, vla: +b.VLA || 0, hla: +b.HLA || 0, spin: tot, eje, vc: cl.Speed ? +cl.Speed * k : null, sm: cl.Speed ? sp / +cl.Speed : null, cara: cl.FaceToTarget !== undefined ? +cl.FaceToTarget : null, camino: cl.Path !== undefined ? +cl.Path : null, aa: cl.AngleOfAttack !== undefined ? +cl.AngleOfAttack : null, putt: sp * k < 12 && (+b.VLA || 0) < 4 ? 1 : 0, ext: 1 }; }
    const b = m.bola || m; const u = String(m.unidades || 'metrico').toLowerCase(), k = /imp|mph/.test(u) ? MPH : /km/.test(u) ? 1 / 3.6 : 1;
    const sp = +(b.velocidad ?? b.vb) || 0; if (!(sp > 0)) return null; const pa = m.palo || {};
    return { vb: sp * k, vla: +(b.vla ?? b.salida ?? 0), hla: +(b.hla ?? b.direccion ?? 0), spin: +(b.spin ?? 0), eje: +(b.eje ?? 0), vc: pa.velocidad ? +pa.velocidad * k : null, sm: pa.velocidad ? sp / +pa.velocidad : null, cara: pa.cara ?? null, camino: pa.camino ?? null, aa: pa.ataque ?? null, putt: sp * k < 12 && +(b.vla ?? 0) < 4 ? 1 : 0, ext: 1 }; }
  const KGF = { PALOS, SUP, AIRE, DT, CUP, golpe, simula, carryLlano, fuerzaPara, vPutt, aGreen, desdeMonitor, estado };
  raiz.KGF = KGF; if (typeof module === 'object' && module.exports) module.exports = KGF;
})(typeof window !== 'undefined' ? window : globalThis);
