/* DUSTY RUN · pruebas de física y jugabilidad (sin navegador).  Uso: node borradores/dustyrun-tests/fisica.test.js
   Sale con código 1 si algo falla. Umbrales: el piloto automático (nivel .9, y con retardo de mando de 150 ms y dirección de teclado) completa
   las 4 etapas dentro del tiempo; rozar un muro no deja el coche parado; girar a fondo no provoca trompos; el freno de mano sí deriva. */
global.THREE = {}; global.window = global;
const D = __dirname + '/..';
require(D + '/dustyrun-pista.js'); require(D + '/dustyrun-juego.js');
const P = DR_PISTA, J = DR_JUEGO; let fallos = 0;
const ok = (c, msg) => { console.log((c ? 'OK     ' : 'FALLO  ') + msg); if (!c) fallos++; };

for (const e of P.ETAPAS) {
  const p = P.construye(e), r = J.simula(e, p, .9, 260), c = r.c;
  ok(c.fin && !c.agotado, `${e.id}: el piloto (.9) llega a meta en ${c.t.toFixed(1)} s, ${c.hits} choques`);
  ok(c.hits < 30, `${e.id}: menos de 30 choques (${c.hits})`);
}
for (const e of P.ETAPAS) { // piloto con retardo de 150 ms y dirección de teclado suavizada (aproxima a un humano)
  const p = P.construye(e), O = J.coloca(p, e), c = J.nuevo(p), ev = [], buf = []; let st = 0, t = 0;
  for (; t < e.limite + 60 && !c.fin; t += 1 / 60) { J.mueveDin(O, c, p, e, 1 / 60); buf.push(J.piloto(c, p, O, e, .9)); const d = buf.length > 9 ? buf.shift() : { steer: 0, gas: 1 };
    st += (Math.round(d.steer * 2) / 2 - st) * Math.min(1, 1 / 60 / .14); d.steer = st; J.paso(c, d, p, e, O, 1 / 60, ev); }
  ok(c.fin && t < e.limite + c.puertas * e.bonus, `${e.id}: con retardo humano llega a meta en ${t.toFixed(0)} s (límite ${e.limite} + ${c.puertas} puertas × ${e.bonus} s)`);
}
{ const e = P.ETAPAS[0], p = P.construye(e), O = J.coloca(p, e); O.obst.length = 0; O.dyn.length = 0; const c = J.nuevo(p), ev = [];
  for (let t = 0; t < 12; t += 1 / 60) J.paso(c, { steer: t < 5 ? .12 : 0, gas: 1, brake: false }, p, e, O, 1 / 60, ev);
  ok(c.spd > 12, `roce con el muro: sigue a ${c.spd.toFixed(1)} m/s (>12)`); ok(c.hits <= 3, `roce con el muro: ${c.hits} choques (≤3)`); }
function giro(v0, inp, seg) { const e = P.ETAPAS[0], p = P.construye(e), O = J.coloca(p, e); O.obst.length = 0; O.dyn.length = 0; const c = J.nuevo(p), ev = []; c.vx = Math.sin(c.hd) * v0; c.vz = Math.cos(c.hd) * v0; let ms = 0;
  for (let t = 0; t < seg; t += 1 / 60) { J.paso(c, inp(t), p, e, O, 1 / 60, ev); ms = Math.max(ms, c.slip); } return ms; }
for (const v of [10, 15, 25, 35]) ok(giro(v, () => ({ steer: 1, gas: 1 }), 1.1) < .35, `volante a fondo a ${v} m/s no provoca trompo`);
ok(giro(25, t => ({ steer: .9, gas: 1, mano: t > .5 && t < 1.2 }), 3) > .5, 'el freno de mano provoca derrape');
ok(giro(38, t => ({ steer: -1, gas: 0, brake: true }), 3) < .9, 'frenar girando a 38 m/s no es un trompo');
console.log(fallos ? `\n${fallos} fallos` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
