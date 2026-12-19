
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
