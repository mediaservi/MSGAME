
    /* =====================================================================================================
       3 · TOKIO · bahía de Odaiba. Se entra por la isla, se enfila el Rainbow Bridge y se vuela a lo largo del tablero,
       entre los cables y por dentro de las dos torres, con la Torre de Tokio al fondo. Hanabi gigantes sobre el agua.
       ===================================================================================================== */
    CIUDAD({
      id: 'tok', n: { es: 'TOKIO', en: 'TOKYO', ca: 'TÒQUIO' }, s: 'Akemashite omedetō', dur: 34, sem: 31, espejo: true, R: 1400,
      amb: { hor: [.2, .08, .2], top: [.006, .004, .022], nie: [.012, .006, .022, .0005], far: [1, .66, .5], agua: [.008, .01, .03], luna: .4 },
      camino: [[640, 170, -420], [770, 112, -200], [690, 78, -44], [520, 69, 0], [285, 68, 0], [0, 66, 0], [-285, 68, 0], [-430, 72, 0], [-520, 100, -10], [-610, 160, -40], [-740, 230, -60], [-880, 285, 20]],
      foco: [{ u0: 0, u1: .2, p: [285, 100, 0], k: .5 }, { u0: .62, u1: 1, p: [-720, 260, 80], k: .35 }],
      paleta: [[1, .75, .3], [1, .2, .7], [.2, .9, 1], [1, 1, .95], [1, .2, .15], [.4, 1, .4]],
      pasos: [
        K => {
          const m = K.mas;
          m.tierra([[-1400, -1400], [-420, -1400], [-405, -600], [-470, -300], [-400, -60], [-400, 60], [-450, 300], [-410, 700], [-430, 1400], [-1400, 1400]]);
          m.tierra([[1400, -1400], [520, -1400], [480, -520], [400, -470], [400, 520], [470, 600], [460, 1400], [1400, 1400]]);
          m.via([[-1400, 0], [-400, 0]], 22, 1); m.via([[400, 0], [1400, 0]], 22, 1); m.via([[-436, -1400], [-436, 1400]], 14, 1); m.via([[440, -480], [440, 1400]], 14, 1);
          m.esp([[420, -460], [560, -460], [560, -60], [420, -60]], .7);
        },
        K => {   /* Minato al oeste (neón) y Odaiba al este */
          const tin = [[.32, .3, .46], [.4, .34, .44], [.26, .36, .5], [.44, .4, .44]];
          K.barrio({ x: -920, z: 0, w: 900, d: 2600, manzana: [36, 34], calle: 11, tintes: tin, enc: .68, torreDesde: 80,
            h: (x, zz, r) => 24 + 170 * Math.exp(-Math.pow(zz / 620, 2)) * r(.35, 1.2) * (.6 + .4 * ss(-1350, -700, x) * 1), est: (h, r) => r() < .42 ? 3 : h > 70 ? 1 : 0,
            tipos: (h, r) => h > 100 ? elige(['esc', 'pico', 'caja', 'losa', 'oct']) : elige(['caja', 'losa', 'esc']), veta: (x, zz) => Math.hypot(x + 720, zz - 80) < 70 || Math.abs(zz) < 18 });
          K.barrio({ x: 930, z: 60, w: 880, d: 2500, manzana: [48, 44], calle: 16, tintes: tin, enc: .6, torreDesde: 80,
            h: (x, zz, r) => r() < .7 ? 20 + 90 * r(.3, 1.1) * Math.exp(-Math.pow(zz / 800, 2)) : 0, est: (h, r) => r() < .3 ? 3 : h > 60 ? 1 : 0, tipos: ['caja', 'losa', 'esc', 'oct'],
            veta: (x, zz) => Math.hypot(x - 820, zz + 330) < 90 || Math.hypot(x - 600, zz - 170) < 80 || Math.abs(zz) < 18 || (x < 570 && zz < -50 && zz > -470) });
        },
        K => {   /* Rainbow Bridge: dos torres blancas, cables principales, péndolas y tablero de dos pisos */
          const G = K.MON, bl = hexL(0xf0f4ff), LT = [.25, 0, 1, .95], TX = 285, HT = 126, YD = 52, ZC = 15;
          const cab = x => { const ax = Math.abs(x); return ax <= TX ? 60 + (HT - 60) * Math.pow(ax / TX, 2) : mz(HT, YD + 3, (ax - TX) / (400 - TX)); };
          [-TX, TX].forEach(x => { [-ZC, ZC].forEach(zz => { G.caja(7, HT, 5, { p: [x, HT / 2, zz] }, bl, LT); G.caja(9, 6, 7, { p: [x, 3, zz] }, hexL(0x9aa0a8), [0, 0, 1, .4]); K.brillo(x, HT + 3, zz, [1, .2, .15], 4, .8); });
            [38, 96, 121].forEach(y => G.caja(5, y === 38 ? 7 : 4.5, ZC * 2, { p: [x, y, 0] }, bl, LT)); });
          [-ZC, ZC].forEach(zz => {
            const pts = []; for (let x = -400; x <= 400; x += 10) pts.push([x, cab(x), zz]);
            for (let i = 1; i < pts.length; i++) G.tubo([pts[i - 1], pts[i]], .55, 1, 6, null, bl, [.6, 0, 1, .5]);
            for (let x = -390; x <= 390; x += 12) { if (Math.abs(Math.abs(x) - TX) < 6) continue; const y = cab(x); if (y > YD + 4) G.tubo([[x, y, zz], [x, YD + 2, zz]], .14, 1, 4, null, bl, [.5, 0, 1, .4]);
              K.brillo(x, y + .8, zz, tonoJS((x + 400) / 800 * .85), 1.3, .15); }
          });
          G.caja(1400, 2.4, 29, { p: [0, YD, 0] }, hexL(0x50545c), [0, 0, 1, .35]); for (let x = -696; x < 700; x += 9) { [-4.5, 4.5].forEach(zz => G.caja(3.6, .1, .22, { p: [x, YD + 1.26, zz] }, [1, 1, 1], [.5, 0, 1, .6])); } [-9.5, 0, 9.5].forEach(zz => G.caja(1400, .1, .18, { p: [0, YD + 1.25, zz] }, [1, .85, .4], [.35, 0, 1, .5])); [-14, 14].forEach(zz => G.caja(1400, 1.3, .5, { p: [0, YD + 1.8, zz] }, hexL(0xe8ecf4), [.1, 0, 1, .7])); G.caja(1400, 1.6, 26, { p: [0, YD - 8, 0] }, hexL(0xb0b4bc), [0, 0, 1, .4]);
          for (let x = -690; x <= 690; x += 10) { if (x % 40 === 0) { G.caja(.8, 8, .8, { p: [x, YD - 4, -13] }, bl, [0, 0, 1, .4]); G.caja(.8, 8, .8, { p: [x, YD - 4, 13] }, bl, [0, 0, 1, .4]); }
            K.brillo(x, YD + 4.5, -13.6, [1, .92, .8], 1.1, 0); K.brillo(x, YD + 4.5, 13.6, [1, .92, .8], 1.1, 0); }
          [-400, 400].forEach(x => G.caja(26, YD, 34, { p: [x + Math.sign(x) * 4, YD / 2 - 1, 0] }, hexL(0xc8ccd4), [0, 0, 1, .6]));
          for (let x = 470; x < 1300; x += 60) { G.caja(5, YD - 2, 5, { p: [x, YD / 2 - 1, 0] }, hexL(0x9aa0a8), [0, 0, 1, .3]); G.caja(5, YD - 2, 5, { p: [-x, YD / 2 - 1, 0] }, hexL(0x9aa0a8), [0, 0, 1, .3]); }
        },
        K => {   /* Torre de Tokio, noria de Odaiba y el edificio de la esfera */
          const G = K.MON, nar = hexL(0xff6a1a), bla = hexL(0xfff2e0), tx = -720, tz = 80, H = 333, rad = y => 2 + 46 * Math.pow(1 - y / H, 2.1), NV = 17;
          const esq = (y, i) => { const a = PI / 4 + i * PI / 2, r = rad(y); return [tx + Math.cos(a) * r, y, tz + Math.sin(a) * r]; };
          for (let k = 0; k < NV; k++) { const y0 = k / NV * 250, y1 = (k + 1) / NV * 250, c = k % 4 === 3 ? bla : nar, L = [2.2, 0, 1, 0];
            for (let i = 0; i < 4; i++) { G.tubo([esq(y0, i), esq(y1, i)], 1.1 - k * .04, 1, 5, null, c, L); G.tubo([esq(y1, i), esq(y1, (i + 1) % 4)], .6, 1, 4, null, c, L); G.tubo([esq(y0, i), esq(y1, (i + 1) % 4)], .4, 1, 4, null, c, L); G.tubo([esq(y0, (i + 1) % 4), esq(y1, i)], .4, 1, 4, null, c, L); } }
          G.cil(2.2, 3.4, 60, 8, { p: [tx, 280, tz] }, nar, [2.2, 0, 1, 0]); G.cil(.4, 2, 24, 6, { p: [tx, 321, tz] }, bla, [2.4, 0, 1, 0]);
          G.caja(34, 11, 34, { p: [tx, 150, tz] }, bla, [2, 1, 1.4, 0]); G.caja(16, 7, 16, { p: [tx, 250, tz] }, bla, [2.2, 1, 1.2, 0]);
          K.brillo(tx, 150, tz, [1, .6, .25], 70, 0); K.brillo(tx, 250, tz, [1, .6, .25], 40, 0); K.brillo(tx, 80, tz, [1, .45, .15], 80, 0);
          K.nor = PZ.noria(K, 820, -330, 56, PI / 2, hexL(0x9ff0ff), hexL(0xff60d0), .06, 32);
          for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; K.brillo(820, 60 + Math.sin(a) * 56, -330 + Math.cos(a) * 56, tonoJS(i / 32), 3, .3); }
          /* edificio de la esfera: dos bloques unidos por pasarelas y una bola plateada */
          const fx = 600, fz = 170, gr = hexL(0xb8c0c8);
          [-34, 34].forEach(d => G.caja(22, 118, 30, { p: [fx, 59, fz + d] }, gr, [.9, 3, 2.2, .3]));
          [26, 52, 78, 104].forEach(y => G.caja(16, 6, 40, { p: [fx, y, fz] }, gr, [.9, 3, 2.2, .3]));
          G.esf(15, { p: [fx, 92, fz + 8] }, hexL(0xdfe6ee), [.25, 0, 1, .8], 28, 18); K.brillo(fx, 92, fz + 8, [.7, .85, 1], 34, 0);
          /* paseo de Odaiba con su gentío */
          K.gentio([[424, -456], [556, -456], [556, -64], [424, -64]], .3, [.8, .75, .8], .9, 1);
        },
        K => {   /* barcazas de hanabi, yakatabune de farolillos rojos y luces de las orillas */
          K.barcazas = [[150, -260], [-120, -330], [-60, 260], [200, 320], [-250, -190], [300, -420], [0, 420]];
          K.barcazas.forEach(b => PZ.barcaza(K, b[0], b[1]));
          const r = K.r; for (let i = 0; i < 26; i++) { const x = r(-380, 380), zz = r(-800, 800); if (Math.abs(zz) < 40 || K.barcazas.some(b => Math.hypot(b[0] - x, b[1] - zz) < 60)) continue; PZ.barco(K, x, zz, r(0, TAU), r(14, 22), hexL(0x3a2418), [1, .25, .1]); }
          for (let zz = -1300; zz < 1300; zz += 13) { K.brillo(-398 - (zz < -60 ? 40 * ss(-60, -300, zz) * (1 - ss(-300, -600, zz)) : 0), 5, zz, [1, .7, .5], 2.2, 0); K.brillo(402, 5, zz, [.8, .9, 1], 2.2, 0); }
        },
        K => K.cierra()
      ],
      /* hanabi: crisantemos y sauces enormes, ráfagas rápidas (starmine) y cascada de colores desde el tablero */
      show(K, t, dt) {
        const P = this.paleta;
        cada(K, 'gran', () => .55 + rnd() * .4, () => { const b = elige(K.barcazas); PIRO.cohete(elige(['crisantemo', 'crisantemo', 'sauce', 'doble', 'peonia', 'anillo']), b[0], 3, b[1], b[0] + (rnd() - .5) * 90, 190 + rnd() * 150, b[1] + (rnd() - .5) * 90, elige(P), 3.2 + rnd() * 1.6, { c2: elige(P) }); });
        cada(K, 'star', 2.6, () => { const b = elige(K.barcazas), c = elige(P); for (let j = 0; j < 7; j++) PIRO.cohete('peonia', b[0], 3, b[1], b[0] + (j - 3) * 26, 90 + 20 * Math.abs(j - 3) + rnd() * 20, b[1] + (rnd() - .5) * 30, j % 2 ? c : elige(P), 1.5, { t0: j * .09 }); });
        cada(K, 'tablero', .07, () => { const x = mz(-280, 280, rnd()); PIRO.chorro(x, 44, rnd() < .5 ? -14 : 14, 0, -.2, 0, 5, .6, tonoJS((x + 280) / 560 * .85 + t * .1), 1.2, 2.4, 2, 11, .5, 2, 6); });
        cada(K, 'torres', .9, () => { const x = rnd() < .5 ? -285 : 285; PIRO.carcasa(elige(['palma', 'cometas']), x, 150 + rnd() * 20, 0, elige(P), 1.5, { c2: [1, .95, .8] }); });
      }
    });
