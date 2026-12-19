
    /* =====================================================================================================
       9 · BARCELONA · Montjuïc, con su geografía real. Se entra entre las dos Torres Venecianas, se recorre la avenida
       llana (sin fuentes), se sube la primera escalinata hasta la Font Màgica, se pasa entre las Cuatro Columnas que
       hay detrás y se remonta la cascada hasta el Palau Nacional, coronado por su abanico de haces azules.
       ===================================================================================================== */
    CIUDAD({
      id: 'bcn', n: { es: 'BARCELONA', en: 'BARCELONA', ca: 'BARCELONA' }, s: 'Bon Any Nou', dur: 48, sem: 97, todoTierra: true, R: 1400, margen: 8,
      suelo: { especial: [.085, .075, .065], paso: 24 },
      amb: { hor: [.17, .11, .1], top: [.004, .006, .02], nie: [.008, .01, .018, .0006], far: [1, .76, .44], luna: .6, cen: [.008, .008, .01] },
      camino: [[-720, 200, -280], [-480, 120, -150], [-270, 62, -56], [-110, 34, -6], [0, 24, 0], [200, 15, 0], [380, 15, 0], [470, 27, 0], [526, 44, 0], [578, 27, 0], [604, 19.5, 0], [650, 31, 0], [730, 56, 0], [796, 80, 0], [834, 94, 0]],
      foco: [{ u0: .0, u1: .2, p: [900, 90, 0], k: .5 }],
      paleta: [[1, .82, .3], [.35, .6, 1], [1, .2, .2], [1, 1, .95], [1, .4, .8], [.3, 1, .6], [.7, .4, 1]],
      pasos: [
        K => {
          const m = K.mas;
          m.via([[-1400, 0], [-150, 0]], 30, 1); m.via([[-110, -1400], [-110, 1400]], 34, 1); m.disco(-110, 0, 66, 'g', 1); m.disco(-110, 0, 34, 'b', .7);
          m.esp([[14, -30], [432, -30], [432, 30], [14, 30]], .9); m.via([[-60, 0], [14, 0]], 40, 1);
          [-1, 1].forEach(s => { m.via([[20, s * 138], [620, s * 138]], 10, .8); m.via([[20, s * 138], [-60, s * 60]], 10, .8); });
          K.alto = (x, zz) => (52 * ss(560, 900, x) + 44 * ss(900, 1300, x)) * (.5 + .5 * ss(110, 270, Math.abs(zz))) + 30 * ss(430, 700, x) * ss(240, 420, Math.abs(zz)) - 4;
          K.monte(380, -1500, 1500, 1500, 46, 100, K.alto, hexL(0x0e1a12), 500, (x, zz, y) => y > 6 && (Math.abs(zz) > 200 || x > 1010));
        },
        K => {   /* Eixample tras la plaza y barrios a los lados de la feria */
          const cre = [[.6, .54, .44], [.56, .5, .44], [.62, .58, .5], [.5, .48, .46]];
          K.barrio({ x: -790, z: 0, w: 1260, d: 2700, manzana: [84, 84], calle: 22, tintes: cre, enc: .58, h: (x, zz, r) => 21 + 5 * r(), est: (h, r) => r() < .7 ? 2 : 0, tipos: ['man', 'caja', 'man'], div: () => 4,
            veta: (x, zz) => Math.hypot(x + 110, zz) < 120 || Math.hypot(x + 250, zz + 160) < 80 || Math.abs(zz) < 20 });
          [-1, 1].forEach(s => K.barrio({ x: 180, z: s * 800, w: 760, d: 1240, manzana: [60, 50], calle: 13, tintes: cre, enc: .55, h: (x, zz, r) => 17 + 8 * r(), est: (h, r) => r() < .6 ? 2 : 0, tipos: ['man', 'caja', 'losa'],
            veta: (x, zz) => x > 330 && Math.abs(zz) < 330 + (x - 330) * 1.2 }));
          K.edif('losa', -210, 190, 40, 96, 40, .4, 1, [.4, .46, .56], .7, 1); K.edif('esc', -40, -210, 34, 70, 34, 0, 1, [.4, .46, .56], .65, 1);
        },
        K => {   /* plaza de entrada, las dos Torres Venecianas y la antigua plaza de toros */
          const G = K.MON, lad = hexL(0xb0643c), pie = hexL(0xe8dcc4), LT = [.03, 0, 1, .9];
          [-26, 26].forEach(zz => { G.caja(7.6, 37, 7.6, { p: [0, 18.5, zz] }, lad, LT); G.caja(9.2, 3, 9.2, { p: [0, 1.5, zz] }, pie, LT); G.caja(8.8, 1.2, 8.8, { p: [0, 37.4, zz] }, pie, LT);
            for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; G.caja(1.3, 5.4, 1.3, { p: [Math.cos(a) * 4.6, 40.7, zz + Math.sin(a) * 4.6] }, pie, LT); } for (let i = 0; i < 4; i++) { const a = i * PI / 2; G.caja(1, 5.4, 1, { p: [Math.cos(a) * 3.4, 40.7, zz + Math.sin(a) * 3.4] }, pie, LT); }
            G.caja(9.4, 1, 9.4, { p: [0, 43.9, zz] }, pie, LT); G.cono(6.4, 9.5, 4, { p: [0, 49.1, zz], r: [0, PI / 4, 0] }, hexL(0x5a8a78), [0, 0, 1, .8]); G.cil(.1, .18, 3, 6, { p: [0, 55.3, zz] }, hexL(0xd8c070), LT);
            for (let k = 0; k < 5; k++) G.caja(7.7, .35, 7.7, { p: [0, 6 + k * 6.6, zz] }, hexL(0x8a4a2c), LT);
            K.brillo(0, 41, zz, [1, .8, .5], 9, 0); [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(q => K.brillo(q[0], 1.2, zz + q[1], [1, .85, .6], 3.4, 0)); });
          /* monumento central de la plaza */
          G.torno([[0, 0], [26, 0], [26, 2], [18, 3], [9, 12], [6, 13], [5, 30], [3.4, 32], [0, 34]], 32, { p: [-110, 0, 0] }, pie, [.05, 0, 1, .8]); K.brillo(-110, 16, 0, [1, .85, .6], 30, 0);
          for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; K.brillo(-110 + Math.cos(a) * 68, 7, Math.sin(a) * 68, [1, .82, .55], 2.6, 0); }
          /* plaza de toros redonda de ladrillo con su anillo mirador */
          G.cil(56, 56, 24, 48, { p: [-250, 12, -160] }, hexL(0xa8583a), [1, 2, 2.6, .7]); G.cil(60, 60, 2.4, 48, { p: [-250, 26, -160] }, hexL(0xe0e0e0), [1.6, 5, 1.4, .3]); G.esf(50, { p: [-250, 26, -160], s: [1, .14, 1] }, hexL(0xd8d8d8), [0, 0, 1, .4], 32, 8);
        },
        K => {   /* la avenida llana: gentío, columnas de luz y pabellones de la feria */
          const G = K.MON, pie = hexL(0xe0d2b8);
          K.gentio([[16, -28], [430, -28], [430, -7], [16, -7]], .3, [.85, .78, .72], .85, 1); K.gentio([[16, 7], [430, 7], [430, 28], [16, 28]], .3, [.85, .78, .72], .85, 1); K.gentio([[16, -7], [430, -7], [430, 7], [16, 7]], .3, [.8, .74, .7], 1.3, 1);
          for (let x = 34; x < 430; x += 22) [-31, 31].forEach(zz => { G.caja(.9, 10, .9, { p: [x, 5, zz] }, hexL(0xfff0c0), [2.3, 0, 1, 0]); G.caja(1.5, .6, 1.5, { p: [x, .3, zz] }, pie, [0, 0, 1, .8]); K.brillo(x, 6, zz, [1, .9, .65], 5, 0); });
          [-1, 1].forEach(s => { [[112, 170], [318, 190]].forEach(q => { G.caja(q[1], 17, 62, { p: [q[0], 8.5, s * 80] }, pie, [.9, 2, 3.2, .7]); G.caja(q[1] + 2, 1.2, 64, { p: [q[0], 17.6, s * 80] }, hexL(0xc8baa0), [0, 0, 1, .8]);
              [-1, 1].forEach(e => { G.caja(11, 27, 11, { p: [q[0] + e * (q[1] / 2 - 6), 13.5, s * 54] }, pie, [.7, 2, 2.2, .85]); G.cono(8.4, 7, 4, { p: [q[0] + e * (q[1] / 2 - 6), 30.5, s * 54], r: [0, PI / 4, 0] }, hexL(0x8a5a40), [0, 0, 1, .7]); }); });
            /* palacios laterales junto a la fuente */
            G.caja(130, 22, 76, { p: [540, 19, s * 185] }, pie, [.9, 2, 3.2, .75]); G.caja(132, 1.4, 78, { p: [540, 30.6, s * 185] }, hexL(0xc8baa0), [0, 0, 1, .8]); [-1, 1].forEach(e => { G.caja(12, 40, 12, { p: [540 + e * 58, 28, s * 150] }, pie, [.6, 2, 2.2, .9]); G.cono(9, 9, 4, { p: [540 + e * 58, 52.5, s * 150], r: [0, PI / 4, 0] }, hexL(0x8a5a40), [0, 0, 1, .7]); }); });
        },
        K => {   /* terrazas, escalinatas y cascada central */
          const G = K.MON, pie = hexL(0xd4c6aa), LP = [0, 8, 2.4, .5], ag = [.45, .7, 1];
          const T2 = [[440, 612, 8, 128], [612, 706, 16, 104], [706, 796, 28, 92], [796, 866, 40, 112], [866, 1010, 50, 176]];
          T2.forEach((q, i) => { G.caja(q[1] - q[0], q[2] + 6, q[3] * 2, { p: [(q[0] + q[1]) / 2, (q[2] - 6) / 2, 0] }, pie, LP);
            const h0 = i ? T2[i - 1][2] : 0, n = 8, run = i ? 16 : 18, x0 = q[0] - run; for (let k = 0; k < n; k++) G.caja(run / n + .05, (q[2] - h0) * (k + 1) / n, (i ? Math.min(q[3], T2[i - 1][3]) : 100) * 2 - 6, { p: [x0 + (k + .5) * run / n, h0 + (q[2] - h0) * (k + 1) / n / 2, 0] }, pie, [0, 0, 1, .6]);
            for (let zz = -q[3]; zz <= q[3]; zz += 8) { if (Math.abs(zz) < 12 && i) continue; G.caja(.5, 1.2, .5, { p: [q[0] + .6, q[2] + .6, zz] }, pie, [0, 0, 1, .9]); K.brillo(q[0] + .6, q[2] + 2, zz, [1, .85, .55], 2.4, 0); }
            G.caja(.4, .3, q[3] * 2, { p: [q[0] + .6, q[2] + 1.3, 0] }, pie, [0, 0, 1, .9]);
            /* cascada: lámina de agua iluminada en el frente de cada terraza y estanque a su pie */
            if (i) { G.caja(.5, q[2] - h0 + .4, 20, { p: [q[0] - run - .2, (q[2] + h0) / 2, 0] }, ag, [1.5, 6, 1, 0]); G.caja(run + 1, .5, 20, { p: [q[0] - run / 2, h0 + .4 + (q[2] - h0) * .5, 0], r: [0, 0, Math.atan2(q[2] - h0, run)] }, ag, [1.3, 6, 1, 0]); G.caja(26, .4, 24, { p: [q[0] - run - 14, h0 + .3, 0] }, [.25, .45, .8], [.9, 0, 1, .3]); K.brillo(q[0] - run - 6, h0 + 2, 0, [.5, .75, 1], 26, 0); } });
          K.gentio([[444, -124], [498, -124], [498, 124], [444, 124]], 8.3, [.85, .78, .72], .85, 1); K.gentio([[556, -124], [596, -124], [596, -22], [556, -22]], 8.3, [.85, .78, .72], .85, 1); K.gentio([[556, 22], [596, 22], [596, 124], [556, 124]], 8.3, [.85, .78, .72], .85, 1);
          K.gentio([[870, -170], [896, -170], [896, 170], [870, 170]], 50.3, [.85, .78, .72], .85, 1);
        },
        K => {   /* la Font Màgica (elevada tras la primera escalinata) y, detrás, las Cuatro Columnas */
          const G = K.MON, pie = hexL(0xe8dcc8), FX = 526, FY = 8;
          G.torno([[0, 1.3], [33, 1.3], [35, .7], [37.5, 0]], 56, { p: [FX, FY, 0], s: [1, 1, 1.2] }, pie, [.05, 0, 1, .9]); G.torno([[0, .6], [32, .6]], 56, { p: [FX, FY + .8, 0], s: [1, 1, 1.2] }, [.2, .45, .9], [1.1, 0, 1, .2]);
          G.torno([[0, 3.4], [19, 3.4], [21, 2.6], [22, 1.3]], 48, { p: [FX, FY, 0], s: [1, 1, 1.2] }, pie, [.05, 0, 1, .9]); G.torno([[0, 5.6], [9, 5.6], [10.6, 4.8], [11.4, 3.4]], 40, { p: [FX, FY, 0], s: [1, 1, 1.2] }, pie, [.05, 0, 1, .9]);
          K.fuente = [FX, FY, 0]; K.chorros = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; K.chorros.push([FX + Math.cos(a) * 27, FY + 1.5, Math.sin(a) * 27 * 1.2, a]); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; K.chorros.push([FX + Math.cos(a) * 15, FY + 3.6, Math.sin(a) * 15 * 1.2, a]); }
          for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; K.brillo(FX + Math.cos(a) * 30, FY + 2, Math.sin(a) * 36, tonoJS(i / 48), 5, .3); } K.brillo(FX, FY + 9, 0, [.8, .6, 1], 60, .2);
          /* las Cuatro Columnas jónicas en fila, sobre su basamento */
          const CX = 604; G.caja(4.4, 1.6, 40, { p: [CX, FY + .8, 0] }, pie, [0, 0, 1, 1]);
          [-14.4, -4.8, 4.8, 14.4].forEach(zz => { G.cil(1.12, 1.28, 17.4, 24, { p: [CX, FY + 1.6 + 8.7, zz] }, pie, [.06, 0, 1, 1]); G.toro(1.34, .26, { p: [CX, FY + 1.9, zz], r: [PI / 2, 0, 0] }, pie, [.06, 0, 1, 1], 8, 24); G.caja(2.5, .5, 2.9, { p: [CX, FY + 19.25, zz] }, pie, [.06, 0, 1, 1]); G.caja(3, .5, 3.4, { p: [CX, FY + 20.4, zz] }, pie, [.06, 0, 1, 1]);
            [-1, 1].forEach(s => G.cil(.56, .56, 2.7, 14, { p: [CX, FY + 19.7, zz + s * 1.5], r: [0, 0, PI / 2] }, pie, [.06, 0, 1, 1])); K.brillo(CX - 2.4, FY + 1.2, zz, [1, .9, .7], 4, 0); K.brillo(CX, FY + 12, zz, [1, .88, .66], 14, 0); });
        },
        K => {   /* el Palau Nacional: cuerpo largo, cúpula central, dos cúpulas menores y cuatro torres; abanico de haces */
          const G = K.MON, pie = hexL(0xe6cf9c), cob = hexL(0x7a8a84), Y = 50, LP = [1, 2, 2.5, .95], LM = [.1, 0, 1, 1];
          G.caja(62, 26, 230, { p: [948, Y + 13, 0] }, pie, LP); G.caja(64, 1.6, 232, { p: [948, Y + 26.8, 0] }, pie, LM); G.caja(56, 5, 222, { p: [948, Y + 29, 0] }, cob, [0, 0, 1, .4]);
          [-1, 1].forEach(s => { G.caja(70, 32, 34, { p: [946, Y + 16, s * 112] }, pie, LP); G.esf(11, { p: [946, Y + 34, s * 112], s: [1, .8, 1] }, cob, [0, 0, 1, .7], 20, 10); G.cil(12, 12, 4, 20, { p: [946, Y + 32, s * 112] }, pie, LM);
            G.esf(10, { p: [944, Y + 44, s * 50], s: [1, .9, 1] }, cob, [0, 0, 1, .7], 20, 10); G.cil(10.6, 10.6, 9, 20, { p: [944, Y + 38.5, s * 50] }, pie, [.8, 2, 1.6, 1]); });
          G.caja(50, 36, 76, { p: [940, Y + 18, 0] }, pie, LP); G.caja(12, 30, 60, { p: [912, Y + 15, 0] }, pie, [1.3, 2, 3.4, 1]);
          for (let zz = -27; zz <= 27; zz += 9) G.cil(1.2, 1.4, 24, 12, { p: [904.5, Y + 12, zz] }, pie, LM); G.caja(6, 2.4, 64, { p: [906, Y + 25.2, 0] }, pie, LM);
          G.cil(24, 24, 12, 32, { p: [944, Y + 42, 0] }, pie, [.9, 2, 1.8, 1]); G.esf(24, { p: [944, Y + 48, 0], s: [1, .92, 1] }, cob, [0, 0, 1, .8], 36, 14); G.cil(4, 4.6, 8, 12, { p: [944, Y + 73, 0] }, pie, [1.2, 2, .9, 1]); G.esf(4.2, { p: [944, Y + 77, 0] }, cob, [0, 0, 1, .8], 12, 8); G.cil(.2, .3, 8, 6, { p: [944, Y + 85, 0] }, pie, LM);
          [[914, -32], [914, 32], [968, -32], [968, 32]].forEach(q => { G.caja(7.4, 40, 7.4, { p: [q[0], Y + 46, q[1]] }, pie, [.5, 2, 1.5, 1]); G.caja(8.6, 1, 8.6, { p: [q[0], Y + 66.5, q[1]] }, pie, LM); G.caja(5.4, 7, 5.4, { p: [q[0], Y + 70.5, q[1]] }, pie, [1.3, 2, 1, 1]); G.cono(4.6, 12, 8, { p: [q[0], Y + 80, q[1]] }, pie, LM); K.brillo(q[0], Y + 71, q[1], [1, .85, .5], 9, 0); });
          K.brillo(944, Y + 60, 0, [1, .85, .55], 60, 0);
          for (let i = -4; i <= 4; i++) { const a = i * .235; K.haz([985, Y + 34, i * 9], [-.3, Math.cos(a), Math.sin(a)], 1250, 30, [.5, .72, 1], .34, .5 + Math.abs(i) * .13); }
          K.palau = [944, Y, 0];
          /* torre de comunicaciones blanca en lo alto del monte */
          K.SECO.tubo([[1150, K.alto(1150, 330), 330], [1162, K.alto(1150, 330) + 60, 322], [1150, K.alto(1150, 330) + 126, 330]], 2, 10, 8, null, [1, 1, 1], [.7, 0, 1, .4]); K.brillo(1150, K.alto(1150, 330) + 128, 330, [1, .2, .15], 5, .8);
        },
        K => K.cierra()
      ],
      /* pirotecnia: la fuente baila y cambia de color; salvas tras el Palau, surtidores en las terrazas y gran traca final */
      show(K, t, dt) {
        const P = this.paleta, F = K.fuente, pal = K.palau, fin = t > this.dur - 16, col = tonoJS(t * .07).map(v => v * .75 + .25);
        cada(K, 'fuente', .05, () => { const h = .55 + .45 * Math.sin(t * 1.7);
          PIRO.chorro(F[0], F[1] + 5.6, 0, 0, 1, 0, 17 + 6 * h, .05, [.9, .95, 1], 1, 1.5, 4, 14, .2, 2, 3);
          for (let j = 0; j < 9; j++) { const q = K.chorros[Math.floor(rnd() * K.chorros.length)], al = .5 + .5 * Math.sin(t * 2.3 + q[3] * 3); PIRO.chorro(q[0], q[1], q[2], -Math.cos(q[3]) * .45, 1, -Math.sin(q[3]) * .45, 11 + 8 * al, .04, tonoJS(t * .07 + q[3] / TAU * .3).map(v => v * .7 + .3), .85, 1.5, 1, 14, .2, 2, 3); } });
        cada(K, 'palau', () => fin ? .22 : .5, () => { const zz = (rnd() - .5) * 420; PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'palma', 'destellos', 'corazon']), pal[0] + 40, pal[1] + 30, zz, pal[0] + 60 + rnd() * 80, pal[1] + 150 + rnd() * 150, zz + (rnd() - .5) * 80, elige(P), 2.8 + rnd() * 1.8, { c2: elige(P) }); });
        cada(K, 'terr', .08, () => { const q = elige([[612, 16, 104], [706, 28, 92], [796, 40, 112], [866, 50, 176]]), zz = (rnd() < .5 ? -1 : 1) * (14 + rnd() * (q[2] - 14)); PIRO.chorro(q[0] + 1, q[1] + 1.5, zz, 0, 1, 0, 26, .1, [1, .82, .45], 1.1, 1.5, 3, 12, .8, 2, 4); });
        cada(K, 'torres', 1.4, () => [-26, 26].forEach(zz => PIRO.carcasa(elige(['palma', 'cometas']), 0, 60, zz, elige(P), 1.5, { c2: [1, .95, .8], mudo: zz > 0 })));
        if (fin) cada(K, 'traca', .16, () => { const a = rnd() * PI - PI / 2, d = 160 + rnd() * 240; PIRO.cohete(elige(['crisantemo', 'sauce', 'doble', 'peonia']), pal[0], pal[1] + 30, Math.sin(a) * 120, pal[0] + 30 + Math.cos(a) * 40, pal[1] + 100 + Math.cos(a) * d, Math.sin(a) * d * 1.4, elige(P), 3.2 + rnd() * 1.6, { c2: elige(P), mudo: rnd() < .5 }); });
      }
    });
