/* MSGAME · KRAZYGOLF · modo KRAZY: palos ridículos, potenciadores y travesuras entre jugadores (v38.6) · mediaservi.com · GPL-3.0
   Un palo absurdo por hoyo (escobilla, baguette, matamoscas, flotador) además de la pelota absurda; dos o tres potenciadores flotando
   sobre el hoyo (imán, fantasma, golpe doble, hoyo gigante y, con varios jugadores, travesura). Se recogen al pasar la bola por encima
   y se gastan en el golpe siguiente. Todo el texto va en español, inglés y catalán. Se engancha en krazygolf.html con KRZ.hoyo, turno, tira, paso, hud y anima. */
'use strict';
const KRZ = (() => {
  const PALOSK = {
    escobilla: { k: 'ESCOBILLA', n: 'la escobilla (barre de lado)', c: '#d9a441' },
    baguette: { k: 'BAGUETTE', n: 'la baguette (se dobla si pegas fuerte)', c: '#e6b86a' },
    matamoscas: { k: 'MATAMOSCAS', n: 'el matamoscas (poca fuerza, mucha puntería)', c: '#ff5a5a' },
    flotador: { k: 'FLOTADOR', n: 'el flotador (pega flojo y da efecto)', c: '#37a0ff' } };
  const POTS = {
    iman: { k: 'IMÁN', c: '#ff3b5c', d: 'el hoyo atrae la bola' },
    fantasma: { k: 'FANTASMA', c: '#e9f6ff', d: 'la bola atraviesa los muros' },
    doble: { k: 'GOLPE DOBLE', c: '#ffd23f', d: 'la bola sale dos veces' },
    gigante: { k: 'HOYO GIGANTE', c: '#56f700', d: 'el hoyo se hace enorme' },
    trav: { k: 'TRAVESURA', c: '#b05cff', d: 'fastidia al siguiente jugador' } };
  const D = [
    ['ESCOBILLA', 'BROOM', 'ESCOMBRA'], ['BAGUETTE', 'BAGUETTE', 'BAGUET'], ['MATAMOSCAS', 'FLY SWATTER', 'MATA-MOSQUES'], ['FLOTADOR', 'POOL FLOAT', 'FLOTADOR'],
    ['la escobilla (barre de lado)', 'the broom (sweeps sideways)', 'l’escombra (escombra de costat)'], ['la baguette (se dobla si pegas fuerte)', 'the baguette (bends if you hit hard)', 'la baguet (es doblega si pegues fort)'],
    ['el matamoscas (poca fuerza, mucha puntería)', 'the fly swatter (weak but accurate)', 'el mata-mosques (poca força, molta punteria)'], ['el flotador (pega flojo y da efecto)', 'the pool float (soft hit, lots of spin)', 'el flotador (pega fluix i dona efecte)'],
    ['IMÁN', 'MAGNET', 'IMANT'], ['FANTASMA', 'GHOST', 'FANTASMA'], ['GOLPE DOBLE', 'DOUBLE SHOT', 'COP DOBLE'], ['HOYO GIGANTE', 'GIANT HOLE', 'FORAT GEGANT'], ['TRAVESURA', 'PRANK', 'ENTREMALIADURA'],
    ['el hoyo atrae la bola', 'the hole pulls the ball in', 'el forat atrau la bola'], ['la bola atraviesa los muros', 'the ball goes through walls', 'la bola travessa els murs'], ['la bola sale dos veces', 'the ball goes twice', 'la bola surt dues vegades'],
    ['el hoyo se hace enorme', 'the hole gets huge', 'el forat es fa enorme'], ['fastidia al siguiente jugador', 'mess with the next player', 'fastigueja el jugador següent'],
    ['POTENCIADOR', 'POWER-UP', 'POTENCIADOR'], ['PALO', 'CLUB', 'PAL'], ['EN USO', 'ACTIVE', 'EN ÚS'],
    ['La escobilla barre de lado.', 'The broom sweeps sideways.', 'L’escombra escombra de costat.'], ['La baguette se dobla: ¡menos fuerza y a saber adónde!', 'The baguette bends: less power and who knows where!', 'La baguet es doblega: menys força i a saber on!'],
    ['El matamoscas apunta casi solo.', 'The fly swatter nearly aims itself.', 'El mata-mosques apunta gairebé sol.'], ['El flotador da efecto.', 'The pool float adds spin.', 'El flotador dona efecte.'],
    ['Hoy juegas con {b} y {p}.', 'Today you play with {b} and {p}.', 'Avui jugues amb {b} i {p}.'], ['¡Potenciador! {p}: se gasta en tu próximo golpe.', 'Power-up! {p}: used on your next shot.', 'Potenciador! {p}: es gasta en el cop següent.'],
    ['{p} en marcha.', '{p} on!', '{p} en marxa!'], ['Golpe doble: ¡sale otra vez!', 'Double shot: it goes again!', 'Cop doble: surt una altra vegada!'],
    ['Travesura para {j}: ¡tendrá el mando al revés!', 'Prank for {j}: reversed controls!', 'Entremaliadura per a {j}: comandament al revés!'], ['Travesura para {j}: ¡le cambias el palo por un flotador!', 'Prank for {j}: you swap their club for a pool float!', 'Entremaliadura per a {j}: li canvies el pal per un flotador!'],
    ['¡Ráfaga de la nada! La cocina tiene corrientes.', 'A gust out of nowhere! This kitchen has drafts.', 'Una ràfega de no-res! Aquesta cuina té corrents.'], ['¡Hipo! La bola ha pegado un saltito sin permiso.', 'Hiccup! The ball hopped without asking.', 'Singlot! La bola ha fet un saltet sense permís.'],
    ['Embocado con una escobilla. Mi abuela limpia así.', 'Holed with a broom. My grandma cleans like that.', 'Embocat amb una escombra. La meva àvia neteja així.'], ['Embocado con una baguette. Y aún está crujiente.', 'Holed with a baguette. And it is still crusty.', 'Embocat amb una baguet. I encara és cruixent.'],
    ['Embocado con un matamoscas. Las moscas están en shock.', 'Holed with a fly swatter. The flies are in shock.', 'Embocat amb un mata-mosques. Les mosques estan en xoc.'], ['Embocado con un flotador. Ahora a la piscina.', 'Holed with a pool float. Now to the pool.', 'Embocat amb un flotador. Ara a la piscina.'],
    ['¡Atravesó el muro! La física ha pedido un abogado.', 'Through the wall! Physics has asked for a lawyer.', 'Ha travessat el mur! La física ha demanat un advocat.'], ['Con el hoyo gigante, hasta mi tía emboca.', 'With the giant hole, even my aunt scores.', 'Amb el forat gegant, fins i tot la meva tia encistella.'],
    ['Travesura: este hoyo el mando va AL REVÉS.', 'Prank: this hole your controls are REVERSED.', 'Entremaliadura: aquest forat el comandament va AL REVÉS.'], ['Travesura: te han cambiado el palo por un flotador.', 'Prank: they swapped your club for a pool float.', 'Entremaliadura: t’han canviat el pal per un flotador.'] ];
  D.forEach(q => { KDIC.en[q[0]] = q[1]; KDIC.ca[q[0]] = q[2]; });
  const tf = (k, o) => TF(k, o), dice = t => { E.frase = t; E.fraseT = 3.6; };
  const K = { palo: null, picks: [], grupo: null, trav: null };
  K.PALOSK = PALOSK; K.POTS = POTS;
  const libre = (x, y, m) => HOYOS[E.h].muros.every(w => !(x > w[0] - m && x < w[0] + w[2] + m && y > w[1] - m && y < w[1] + w[3] + m));
  /* al empezar el hoyo: palo ridículo al azar y sitio de los potenciadores (lejos de muros, salida, hoyo, topes y entre sí) */
  K.hoyo = () => {
    const h = HOYOS[E.h], ks = Object.keys(PALOSK); E.palo = E.paloBase = elige(ks); E.curva = Math.random() < .5 ? -1 : 1; E.escAng = (Math.random() < .5 ? -1 : 1) * (.16 + Math.random() * .1); E.reves = false; E.pot = E.act = null; K.trav = null;
    const tipos = ['iman', 'fantasma', 'doble', 'gigante'].concat(J.length > 1 ? ['trav'] : []), n = h.par >= 4 ? 3 : 2, L = []; let guard = 0;
    while (L.length < n && guard++ < 400) { const x = 90 + Math.random() * (FW - 180), y = 60 + Math.random() * (FH - 120);
      if (!libre(x, y, 40) || Math.hypot(x - h.tee[0], y - h.tee[1]) < 130 || Math.hypot(x - h.hoyo[0], y - h.hoyo[1]) < 120 || L.some(p => Math.hypot(p.x - x, p.y - y) < 170)) continue;
      if ((h.topes || []).some(t => Math.hypot(x - t[0], y - t[1]) < t[2] + 40)) continue; if (h.robot && Math.abs(y - h.robot.y) < h.robot.r + 40 && x > h.robot.x0 - 40 && x < h.robot.x1 + 40) continue;
      let t = elige(tipos); if (L.some(p => p.t === t) && Math.random() < .7) t = elige(tipos); L.push({ x, y, t, on: true }); }
    K.picks = L; K.monta(); };
  K.monta = () => { const T = G3.T; G3.gigante = null; if (!G3.ok || !G3.hoyo) return; K.grupo = new T.Group(); G3.hoyo.add(K.grupo); const S = .01;
    K.picks.forEach(p => { const g = new T.Group(), col = POTS[p.t].c, mat = new T.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: .55, shininess: 90 }), core = new T.Mesh(new T.OctahedronGeometry(.3, 0), mat);
      const anillo = new T.Mesh(new T.TorusGeometry(.5, .035, 8, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .85 })); anillo.rotation.x = Math.PI / 2; const haz = new T.Mesh(new T.CylinderGeometry(.07, .22, 1.5, 12, 1, true), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })); haz.position.y = -.1; g.add(core, anillo, haz); g.scale.setScalar(1.35); g.position.set(p.x * S, .62, p.y * S); g.userData = { core, anillo }; p.m = g; K.grupo.add(g); }); };
  /* el turno de un jugador: potenciadores otra vez en su sitio y, si le toca, la travesura que le han preparado */
  K.turno = () => { K.picks.forEach(p => { p.on = true; if (p.m) p.m.visible = true; }); E.pot = E.act = null; E.reves = false; E.palo = E.paloBase;
    let msg = null; if (K.trav && K.trav.j === E.tj) { if (K.trav.k === 'reves') { E.reves = true; msg = 'Travesura: este hoyo el mando va AL REVÉS.'; } else { E.palo = 'flotador'; msg = 'Travesura: te han cambiado el palo por un flotador.'; } K.trav = null; }
    dice(msg ? TL(msg) : tf('Hoy juegas con {b} y {p}.', { b: TL(BOLAS[E.tipo].n), p: TL(PALOSK[E.palo].n) })); };
  /* el golpe: efecto del palo ridículo y gasto del potenciador guardado */
  const gira = (T0, a) => { const c = Math.cos(a), s = Math.sin(a), x = T0.vx * c - T0.vy * s; T0.vy = T0.vx * s + T0.vy * c; T0.vx = x; };
  K.tira = T0 => { const h = HOYOS[E.h], b = E.bola; let msg = null;
    if (E.palo === 'escobilla') { gira(T0, E.escAng); msg = 'La escobilla barre de lado.'; }
    else if (E.palo === 'baguette' && T0.fu > .7) { T0.vx *= .7; T0.vy *= .7; gira(T0, (Math.random() < .5 ? -1 : 1) * (.12 + Math.random() * .14)); msg = 'La baguette se dobla: ¡menos fuerza y a saber adónde!'; }
    else if (E.palo === 'matamoscas') { T0.vx *= .66; T0.vy *= .66; const a = Math.atan2(T0.vy, T0.vx), t = Math.atan2(h.hoyo[1] - b.y, h.hoyo[0] - b.x); let d = t - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; gira(T0, d * .5); msg = 'El matamoscas apunta casi solo.'; }
    else if (E.palo === 'flotador') { T0.vx *= .82; T0.vy *= .82; msg = 'El flotador da efecto.'; }
    if (E.reves) { T0.vx = -T0.vx; T0.vy = -T0.vy; }
    E.act = E.pot; E.pot = null; E.v0x = T0.vx; E.v0y = T0.vy; E.golpeT = E.t; E.dobleUsado = false;
    E.caos = Math.random() < .35 ? { t: E.t + .5 + Math.random() * .8, k: elige(['rafaga', 'hipo']), ok: false } : null; E.fantI = false;
    { const c = PALOSK[E.palo].c, n = E.palo === 'baguette' ? 22 : E.palo === 'flotador' ? 16 : 10; polvo(b.x, b.y, c, n, E.palo === 'matamoscas' ? 1.6 : 1); }
    if (E.act) dice(tf('{p} en marcha.', { p: TL(POTS[E.act].k) })); else if (msg) dice(TL(msg)); };
  /* la física: recoger potenciadores, imán, golpe doble y efecto del flotador */
  K.paso = dt => { const h = HOYOS[E.h], b = E.bola, v = Math.hypot(b.vx, b.vy);
    for (const p of K.picks) if (p.on && Math.hypot(b.x - p.x, b.y - p.y) < 34 + BOLAS[E.tipo].r) { p.on = false; if (p.m) p.m.visible = false; suena('puntos', { v: .55 }); confeti(p.x, p.y, 14);
      if (p.t === 'trav' && E.tj >= J.length - 1) { E.pot = 'iman'; dice(tf('¡Potenciador! {p}: se gasta en tu próximo golpe.', { p: TL(POTS.iman.k) })); }
      else if (p.t === 'trav') { const j = (E.tj + 1) % J.length, k = Math.random() < .5 ? 'reves' : 'palo'; K.trav = { j, k }; dice(tf(k === 'reves' ? 'Travesura para {j}: ¡tendrá el mando al revés!' : 'Travesura para {j}: ¡le cambias el palo por un flotador!', { j: nomJ(J[j], j) })); }
      else { E.pot = p.t; dice(tf('¡Potenciador! {p}: se gasta en tu próximo golpe.', { p: TL(POTS[p.t].k) })); } }
    if (E.caos && !E.caos.ok && E.t >= E.caos.t && v > 60) { E.caos.ok = true; if (E.caos.k === 'rafaga') { const a = Math.random() * 6.28; b.vx += Math.cos(a) * 140; b.vy += Math.sin(a) * 140; suena('golpe', { v: .25 }); polvo(b.x, b.y, '#ffffff', 16, 1.2); dice(TL('¡Ráfaga de la nada! La cocina tiene corrientes.')); } else { b.vx *= 1.28; b.vy *= 1.28; suena('golpe', { v: .3 }); polvo(b.x, b.y, '#ffd23f', 10, .8); dice(TL('¡Hipo! La bola ha pegado un saltito sin permiso.')); } }
    if (E.act && v > 30 && Math.random() < .5) polvo(b.x, b.y, POTS[E.act].c, 1, .35);
    if (E.act === 'fantasma' && v > 20 && !E.fantI && h.muros.some(m => b.x > m[0] - 4 && b.x < m[0] + m[2] + 4 && b.y > m[1] - 4 && b.y < m[1] + m[3] + 4)) { E.fantI = true; dice(TL('¡Atravesó el muro! La física ha pedido un abogado.')); }
    if (E.palo === 'flotador' && v > 30) { const c = E.curva * 1.15 * dt, co = Math.cos(c), si = Math.sin(c), nx = b.vx * co - b.vy * si; b.vy = b.vx * si + b.vy * co; b.vx = nx; }
    if (E.act === 'iman') { const dh = Math.hypot(h.hoyo[0] - b.x, h.hoyo[1] - b.y); if (dh > 6 && dh < 330) { const kk = 1 - dh / 330; b.vx += (h.hoyo[0] - b.x) / dh * 900 * kk * dt; b.vy += (h.hoyo[1] - b.y) / dh * 900 * kk * dt; } }
    if (E.act === 'doble' && !E.dobleUsado && v < 16 && E.t - E.golpeT > .35) { E.dobleUsado = true; b.vx = E.v0x * .85; b.vy = E.v0y * .85; suena('swing', { v: .5 }); polvo(b.x, b.y, '#ffd23f', 12, .8); dice(TL('Golpe doble: ¡sale otra vez!')); } };
  /* al embocar: réplica según el palo (o el hoyo gigante) */
  K.dentro = () => { const t = E.act === 'gigante' ? 'Con el hoyo gigante, hasta mi tía emboca.' : { escobilla: 'Embocado con una escobilla. Mi abuela limpia así.', baguette: 'Embocado con una baguette. Y aún está crujiente.', matamoscas: 'Embocado con un matamoscas. Las moscas están en shock.', flotador: 'Embocado con un flotador. Ahora a la piscina.' }[E.palo]; if (t && E.golpes > 1) dice(TL(t)); };
  /* rótulos: palo y potenciador, bajo el marcador */
  K.hud = y0 => { const fs = Math.max(13, Math.min(H * .026, W * .02)), pot = E.fase === 'rueda' && E.act ? E.act : E.pot, txt = TL('PALO') + ': ' + TL(PALOSK[E.palo].k) + (E.reves ? '  ·  ↔' : '') + (pot ? '  ·  ' + TL('POTENCIADOR') + ': ' + TL(POTS[pot].k) + (E.fase === 'rueda' && E.act ? ' (' + TL('EN USO') + ')' : '') : '');
    x.font = `800 ${fs}px system-ui`; const w = Math.min(W - 16, x.measureText(txt).width + fs * 2), hh = fs * 1.7, Y = y0 + 2; x.fillStyle = 'rgba(13,10,26,.62)'; x.beginPath(); x.roundRect(W / 2 - w / 2, Y, w, hh, hh / 2); x.fill(); x.strokeStyle = pot ? POTS[pot].c : PALOSK[E.palo].c; x.lineWidth = Math.max(2, fs * .12); x.stroke();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, Y + hh / 2 + 1, w - fs); x.textAlign = 'left'; };
  /* los potenciadores giran y flotan; el hoyo gigante se ve mientras dura */
  K.anima = () => { const t = E.t; const mt = G3.bola && G3.bola.material; if (mt && mt.opacity !== undefined) { if (mt.userData.op0 === undefined) mt.userData.op0 = mt.opacity; const f = E.fase === 'rueda' && E.act === 'fantasma'; if (mt.userData.f !== f) { mt.userData.f = f; mt.transparent = f || mt.userData.op0 < 1; mt.opacity = f ? .45 : mt.userData.op0; mt.needsUpdate = true; } } K.picks.forEach((p, i) => { if (!p.m || !p.on) return; const u = p.m.userData; p.m.position.y = .62 + Math.sin(t * 2.4 + i) * .08; u.core.rotation.y = t * 1.8; u.core.rotation.x = t * .9; u.anillo.rotation.z = t * 1.2; u.anillo.scale.setScalar(1 + Math.sin(t * 4 + i) * .06); });
    const g = G3.gigante; if (E.fase === 'rueda' && E.act === 'gigante') { if (!g && G3.ok) { const T = G3.T, h = HOYOS[E.h], m = new T.Mesh(new T.RingGeometry(HR * .01 * 2.1 - .03, HR * .01 * 2.1 + .03, 40), new T.MeshBasicMaterial({ color: '#56f700', transparent: true, opacity: .8, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(h.hoyo[0] * .01, .035, h.hoyo[1] * .01); G3.hoyo.add(m); G3.gigante = m; } if (G3.gigante) G3.gigante.visible = true; } else if (g) g.visible = false; };
  window.KRZ = K;
  return K;
})();
