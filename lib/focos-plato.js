/* MSGAME · focos del plató de TV SHOW (v36.1 · v37.7) · GPL-3.0 · mediaservi.com
   Haces de luz que barren el plató y destellos, para VERDAD o MENTIRA, LA CLAVE, LETRA A LETRA y EL GRAN SHOW.
   Van en una capa propia (lienzo en modo «screen») entre el decorado y los paneles, sin tocar el juego.
   v37.7 · «plató de concurso»:
   · mientras se juega, barridos suaves;
   FOCOS.acierto(quien) → los haces se vuelven dorados y apuntan al jugador que acierta (quien: un elemento, un punto {x, y}
                          en píxeles del plató o una lista de ellos; sin nada, al centro), con un círculo de luz sobre él;
   FOCOS.fallo() → destello rojo breve (sin apagón ni parpadeo);
   FOCOS.fiesta() → al ganar: barrido rápido de colores.
   Con «reducir movimiento» del sistema, los haces se mueven despacio, los colores cambian sin prisa y no hay estroboscopio. */
(function () {
  'use strict';
  if (window.FOCOS) return;
  var RED = false; try { RED = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var LITE = /[?&]lite=1/.test(location.search);
  var cv = null, x = null, ap = null, W = 0, H = 0, DPR = 1, raf = 0, t0 = 0, ult = 0, fase = 0;
  var modo = '', mt = 0, mdur = 0, flashes = [], obj = [];   /* obj: dónde apuntan los focos al acertar (píxeles del plató) */
  /* cada foco: posición en el techo (0–1), color base, fase y velocidad del barrido */
  var F = [
    { x: .08, c: [59, 243, 255], ph: 0, v: .55, a: .42 },
    { x: .3, c: [255, 79, 154], ph: 1.7, v: .47, a: .36 },
    { x: .5, c: [255, 210, 63], ph: 3.1, v: .38, a: .28 },
    { x: .7, c: [168, 107, 255], ph: 4.4, v: .51, a: .36 },
    { x: .92, c: [59, 243, 255], ph: 2.2, v: .6, a: .42 }
  ];
  var ORO = [255, 196, 70], ROJO = [255, 40, 40];
  function hsl(h) { h = ((h % 1) + 1) % 1; var f = function (n) { var k = (n + h * 12) % 12; return 255 * (.5 - .5 * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; }   /* tono puro (saturación 100 %, luz 50 %) */
  /* v37.7 · a quién apuntar: elementos (su centro), puntos {x, y} o listas; en píxeles del lienzo de los focos */
  function apuntes(q) { var L = [], r0 = cv ? cv.getBoundingClientRect() : null; (Array.isArray(q) ? q : q ? [q] : []).forEach(function (o) {
      if (!o) return; if (o.getBoundingClientRect) { var r = o.getBoundingClientRect(); if (!r.width || !r.height || !r0) return; L.push({ x: r.left + r.width / 2 - r0.left, y: r.top + r.height * .45 - r0.top, r: Math.min(r.width, r.height * 2) * .6 }); }
      else if (isFinite(o.x) && isFinite(o.y)) L.push({ x: +o.x, y: +o.y, r: +o.r || 0 }); });
    return L.slice(0, 8); }
  function mezcla(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')'; }
  function mide() { if (!cv) return; var r = cv.parentNode.getBoundingClientRect(); DPR = Math.min(LITE ? 1 : 1.5, window.devicePixelRatio || 1); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); }
  function monta(cont) {
    if (cv) return;
    cont = cont || document.getElementById('st') || document.body;
    cv = document.createElement('canvas'); cv.className = 'fp-focos'; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;mix-blend-mode:screen';
    ap = document.createElement('div'); ap.className = 'fp-apagon'; ap.setAttribute('aria-hidden', 'true');
    ap.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;background:#05020c;opacity:0';
    /* justo encima del decorado (el lienzo del plató o la puerta) y por debajo de los paneles */
    var ref = cont.querySelector(':scope > #cv') || cont.querySelector(':scope > #puerta');
    if (ref && ref.nextSibling) { cont.insertBefore(cv, ref.nextSibling); cont.insertBefore(ap, cv.nextSibling); }
    else { cont.insertBefore(ap, cont.firstChild); cont.insertBefore(cv, cont.firstChild); }
    x = cv.getContext('2d'); mide(); window.addEventListener('resize', mide);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { ult = performance.now(); raf = requestAnimationFrame(bucle); } });
    t0 = ult = performance.now(); raf = requestAnimationFrame(bucle);
  }
  function haz(X, ang, len, ancho, c, a) {
    x.save(); x.translate(X, -H * .04); x.rotate(ang);
    var g = x.createLinearGradient(0, 0, 0, len); g.addColorStop(0, rgba(c, a)); g.addColorStop(.55, rgba(c, a * .45)); g.addColorStop(1, rgba(c, 0));
    x.fillStyle = g; x.beginPath(); x.moveTo(-ancho * .07, 0); x.lineTo(ancho * .07, 0); x.lineTo(ancho, len); x.lineTo(-ancho, len); x.closePath(); x.fill();
    /* el foco en el techo */
    var b = x.createRadialGradient(0, 0, 0, 0, 0, ancho * .32); b.addColorStop(0, rgba([255, 255, 255], Math.min(1, a * 2.2))); b.addColorStop(.4, rgba(c, a * 1.4)); b.addColorStop(1, rgba(c, 0));
    x.fillStyle = b; x.beginPath(); x.arc(0, 0, ancho * .32, 0, 6.2832); x.fill();
    x.restore();
    /* el círculo de luz donde cae en el suelo */
    var fx2 = X + Math.sin(-ang) * len * .86, fy = Math.min(H * .97, -H * .04 + Math.cos(ang) * len * .86);
    x.save(); x.translate(fx2, fy); x.scale(1, .28); var p = x.createRadialGradient(0, 0, 0, 0, 0, ancho * .9); p.addColorStop(0, rgba(c, a * .9)); p.addColorStop(1, rgba(c, 0)); x.fillStyle = p; x.beginPath(); x.arc(0, 0, ancho * .9, 0, 6.2832); x.fill(); x.restore();
  }
  function bucle(n) {
    raf = requestAnimationFrame(bucle); var dt = Math.min(.1, (n - ult) / 1000); ult = n; var t = (n - t0) / 1000;
    if (!x) return; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H);
    var k = 0, kOro = 0, kRojo = 0, apagon = 0, kFi = 0;
    if (modo) { mt += dt; k = Math.min(1, mt / mdur); if (mt >= mdur) { modo = ''; obj = []; } }
    /* al acertar: suben a dorado, apuntan al jugador y vuelven solos a barrer */
    if (modo === 'ok') kOro = Math.min(1, k * 6) * Math.min(1, (1 - k) * 3.2);
    /* al fallar: destello rojo breve, sin apagón */
    if (modo === 'ko') kRojo = Math.min(1, k * 8) * (1 - k);
    /* al ganar: barrido rápido de colores */
    if (modo === 'fiesta') kFi = Math.min(1, k * 5) * Math.min(1, (1 - k) * 4);
    if (ap) ap.style.opacity = apagon.toFixed(3);
    var vel = (RED ? .35 : 1) * (1 + kFi * (RED ? 1 : 3.2)), len = H * 1.15, base = Math.max(W, H * 1.2) * .085, yT = -H * .04;
    if (kFi) fase += dt * (RED ? .15 : .9); else fase += dt * .02;
    for (var i = 0; i < F.length; i++) {
      var f = F[i]; f.t = (f.t || 0) + dt * vel; var sw = Math.sin(f.t * f.v + f.ph) * .42 + Math.sin(f.t * f.v * .37 + f.ph * 2) * .12;
      var X = W * f.x, L = len, ang = sw;
      if (kOro) { var o = obj.length ? obj[i % obj.length] : { x: W / 2, y: H * .62 }, dy = o.y - yT, ab = Math.atan2(X - o.x, dy), lb = Math.sqrt((o.x - X) * (o.x - X) + dy * dy) / .86;
        ang = sw * (1 - kOro) + ab * kOro + (RED ? 0 : Math.sin(t * 7 + i) * .012 * kOro); L = len * (1 - kOro) + lb * kOro; }
      var c = mezcla(f.c, ORO, kOro); c = mezcla(c, ROJO, kRojo);
      if (kFi) c = mezcla(c, hsl(fase + i / F.length), kFi);
      var a = f.a * (1 + kOro * .9 + kFi * .5) * (1 + kRojo * .35);
      haz(X, ang, L, base * (1 + kOro * .2), c, Math.min(.85, a));
    }
    /* el círculo de luz dorada sobre quien acierta */
    if (kOro && obj.length) obj.forEach(function (o) { var R = Math.max(o.r || 0, Math.min(W, H) * .09) * (1.1 + (RED ? 0 : Math.sin(t * 5) * .06)), g = x.createRadialGradient(o.x, o.y, 0, o.x, o.y, R);
      g.addColorStop(0, rgba([255, 236, 170], .42 * kOro)); g.addColorStop(.55, rgba(ORO, .22 * kOro)); g.addColorStop(1, rgba(ORO, 0)); x.fillStyle = g; x.beginPath(); x.arc(o.x, o.y, R, 0, 6.2832); x.fill(); });
    /* destellos: estrellas de luz que estallan y se apagan */
    for (var j = flashes.length - 1; j >= 0; j--) {
      var d = flashes[j]; d.t += dt; var q = d.t / d.d; if (q >= 1) { flashes.splice(j, 1); continue; }
      var al = Math.sin(Math.PI * q), R = d.r * (.5 + q * .8);
      var gg = x.createRadialGradient(d.x, d.y, 0, d.x, d.y, R); gg.addColorStop(0, rgba([255, 255, 255], .95 * al)); gg.addColorStop(.25, rgba(d.c, .7 * al)); gg.addColorStop(1, rgba(d.c, 0));
      x.fillStyle = gg; x.beginPath(); x.arc(d.x, d.y, R, 0, 6.2832); x.fill();
      x.save(); x.translate(d.x, d.y); x.rotate(d.rot + q * .6); x.fillStyle = rgba([255, 255, 255], .85 * al);
      for (var s = 0; s < 4; s++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, -R * 1.5); x.lineTo(R * .07, 0); x.lineTo(-R * .07, 0); x.closePath(); x.fill(); }
      x.restore();
    }
    if (modo === 'ok' && !RED && Math.random() < dt * 7) destello(ORO, obj.length ? obj[(Math.random() * obj.length) | 0] : null);
    if (modo === 'fiesta' && !RED && Math.random() < dt * 14) destello(hsl(Math.random()));
    /* el destello rojo: un velo rojo que se apaga en un tercio de segundo */
    if (modo === 'ko' && mt < .35) { x.fillStyle = 'rgba(255,30,30,' + ((RED ? .12 : .22) * (1 - mt / .35)).toFixed(3) + ')'; x.fillRect(0, 0, W, H); }
  }
  function destello(c, en) { flashes.push({ x: en ? en.x + (Math.random() - .5) * Math.max(60, (en.r || 0) * 2) : W * (.06 + Math.random() * .88), y: en ? en.y - Math.random() * Math.max(50, (en.r || 0)) : H * (.04 + Math.random() * .4), r: Math.max(W, H) * (.025 + Math.random() * .035), d: .45 + Math.random() * .4, t: 0, c: c || ORO, rot: Math.random() * 3 }); }
  function pon(m, d) { if (!cv) monta(); modo = m; mt = 0; mdur = d; }
  window.FOCOS = {
    monta: monta,
    acierto: function (quien) { pon('ok', 2.2); obj = apuntes(quien); if (!RED) for (var i = 0; i < 5; i++) destello(ORO, obj.length ? obj[i % obj.length] : null); },
    fallo: function () { if (modo === 'fiesta') return; pon('ko', .7); },
    fiesta: function () { pon('fiesta', 4.5); if (!RED) for (var i = 0; i < 10; i++) destello(hsl(i / 10)); },
    get modo() { return modo; }, get objetivos() { return obj.slice(); }
  };
  /* se monta solo en cuanto exista el plató (#st) */
  function auto() { try { monta(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
