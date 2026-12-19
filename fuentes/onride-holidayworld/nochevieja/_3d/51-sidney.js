
    /* =====================================================================================================
       2 · SÍDNEY · Port Jackson. Se llega bajo sobre el agua, se da una vuelta completa a las velas de la Ópera
       y se cruza bajo el tablero del puente, a través de su cascada dorada de fuegos.
       ===================================================================================================== */
    CIUDAD({
      id: 'syd', n: { es: 'SÍDNEY', en: 'SYDNEY', ca: 'SYDNEY' }, s: 'Happy New Year', dur: 38, sem: 23, espejo: true, R: 1400,
      amb: { hor: [.17, .1, .12], top: [.004, .006, .02], nie: [.006, .008, .02, .0005], far: [1, .7, .4], agua: [.004, .013, .028], luna: .5 },
      camino: [[-560, 150, -330], [-330, 60, -150], [-190, 30, -40], [-100, 26, -18], [-5, 27, 25], [38, 30, 120], [-5, 36, 215], [-100, 40, 258], [-195, 36, 215], [-238, 30, 120], [-195, 26, 25], [-90, 23, -24], [80, 21, -62], [260, 21, -70], [420, 23, -60], [600, 50, -40], [800, 140, 40], [950, 210, 120]],
      foco: [{ u0: 0, u1: .16, p: [-100, 40, 120], k: .6 }, { u0: .2, u1: .56, p: [-100, 45, 120], k: .32 }, { u0: .6, u1: .8, p: [420, 100, -50], k: .5 }],
      paleta: [[1, .8, .35], [1, 1, .9], [1, .2, .15], [.25, .5, 1], [.3, 1, .5], [.8, .35, 1]],
      pasos: [
        K => {
          const m = K.mas;
          m.tierra([[-1400, 1400], [-1400, 230], [-430, 225], [-420, 330], [-280, 330], [-270, 225], [-172, 215], [-158, 70], [-100, 28], [-42, 70], [-28, 215], [300, 220], [380, 198], [470, 198], [520, 230], [1400, 260], [1400, 1400]]);
          m.tierra([[-1400, -1400], [1400, -1400], [1400, -380], [520, -330], [470, -298], [380, -298], [300, -340], [-200, -400], [-1400, -420]]);
          m.via([[-1400, 244], [-440, 240], [-260, 240], [300, 236], [1400, 276]], 14, 1); m.via([[420, 198], [420, 1400]], 20, 1); m.via([[420, -298], [420, -1400]], 20, 1);
          m.esp([[-168, 212], [-150, 76], [-100, 40], [-50, 76], [-32, 212]], .5); m.esp([[-900, 250], [-460, 250], [-460, 520], [-900, 520]], .9);
        },
        K => {   /* centro financiero, The Rocks y la orilla norte */
          const tin = [[.3, .36, .5], [.4, .4, .46], [.28, .4, .48], [.46, .42, .4]];
          const c = (x, zz) => Math.exp(-(Math.pow((x - 60) / 330, 2) + Math.pow((zz - 560) / 300, 2)));
          K.barrio({ x: 150, z: 640, w: 2400, d: 700, manzana: [40, 38], calle: 13, tintes: tin, enc: .6, torreDesde: 90,
            h: (x, zz, r) => 22 + 230 * c(x, zz) * r(.45, 1.15), est: (h, r) => h > 80 ? (r() < .75 ? 1 : 3) : r() < .2 ? 3 : 0, tipos: (h, r) => h > 110 ? elige(['esc', 'pico', 'caja', 'losa', 'oct']) : elige(['caja', 'losa', 'esc']),
            veta: (x, zz) => (x < -440 && zz < 540) || Math.hypot(x - 20, zz - 520) < 40 || (Math.abs(x - 420) < 26) });
          K.barrio({ x: 0, z: -680, w: 2600, d: 520, manzana: [42, 40], calle: 13, tintes: tin, enc: .55, torreDesde: 90,
            h: (x, zz, r) => 18 + 120 * Math.exp(-Math.pow((x - 320) / 380, 2)) * r(.4, 1.2), est: (h, r) => h > 70 ? 1 : r() < .2 ? 3 : 0, tipos: ['caja', 'losa', 'esc'], veta: (x, zz) => Math.abs(x - 420) < 26 });
          /* jardín botánico: arboleda oscura con farolas */
          for (let i = 0; i < 260; i++) { const x = K.r(-890, -470), zz = K.r(260, 510); K.brillo(x, 5, zz, [1, .75, .4], 1.8, 0); }
          /* torre mirador */
          const G = K.MON; G.cil(3, 4, 230, 12, { p: [20, 115, 520] }, hexL(0xb0b6c0), [.1, 0, 1, .2]); G.torno([[3, 0], [15, 8], [15, 24], [11, 30], [4, 34]], 24, { p: [20, 226, 520] }, hexL(0xd8b060), [1.4, 1, 2.4, .2]); G.cil(.5, 1.2, 42, 8, { p: [20, 281, 520] }, hexL(0xe0e0e0), [.6, 0, 1, .2]); K.brillo(20, 304, 520, [1, .2, .15], 5, .8);
        },
        K => {   /* la Ópera: zócalo y tres grupos de velas */
          const G = K.MON, V = K.MON2, bl = [.93, .92, .86], LV = [.03, 0, 1, .95];
          G.prisma([[-166, 212], [-152, 74], [-100, 34], [-48, 74], [-34, 212]], 7, null, hexL(0x8a7a70), [0, 8, 3, .5]);
          K.gentio([[-160, 208], [-148, 80], [-100, 44], [-52, 80], [-40, 208]], 7.25, [.8, .75, .7], .8, 1);
          const vela = (x, zz, R, ry, sx) => { const g = new T.SphereGeometry(R, 18, 12, PI / 2 - .78, 1.56, 0, PI / 2); V.pon(g, { p: [x, 7, zz], r: [0, ry, 0], s: [sx || .62, 1.2, 1] }, v => { const k = cl((v.y - 7) / (R * 1.2), 0, 1); return [bl[0] * (.75 + .25 * k), bl[1] * (.75 + .25 * k), bl[2] * (.8 + .2 * k)]; }, LV); };
          [[-124, 1], [-78, .92]].forEach(q => { for (let k = 0; k < 4; k++) vela(q[0], 170 - k * 27, (48 - k * 9) * q[1], PI, .6); vela(q[0], 176, 27 * q[1], 0, .7); });
          for (let k = 0; k < 2; k++) vela(-150, 200 - k * 16, 17 - k * 5, PI, .7);
          /* focos de color que barren las velas */
          for (let i = 0; i < 26; i++) K.brillo(-100 + 66 * Math.cos(i / 26 * TAU), 8.5, 122 + 92 * Math.sin(i / 26 * TAU), i % 2 ? [.5, .7, 1] : [1, .8, .5], 2.6, 0);
        },
        K => {   /* el puente del puerto: arco de acero en celosía, tablero y cuatro pilonos de granito */
          const G = K.MON, X0 = 420, ZA = 198, ZB = -298, ac = hexL(0x55606c), LA = [.05, 0, 1, .55], N = 28;
          const zs = k => mz(ZA, ZB, k / N), s = k => k / N * 2 - 1, yb = k => 8 + 104 * (1 - s(k) * s(k)), yt = k => 60 + 76 * (1 - s(k) * s(k));
          [-12, 12].forEach(dx => {
            const a = [], b = []; for (let k = 0; k <= N; k++) { a.push([X0 + dx, yt(k), zs(k)]); b.push([X0 + dx, yb(k), zs(k)]); }
            PZ.celosia(G, a, b, 1.1, ac, LA);
            for (let k = 1; k < N; k++) if (yb(k) > 55) G.tubo([[X0 + dx, yb(k), zs(k)], [X0 + dx, 52, zs(k)]], .35, 1, 4, null, ac, LA);
            for (let k = 0; k <= N; k += 1) K.brillo(X0 + dx, yt(k) + 1.5, zs(k), [1, .9, .7], 2.4, 0);
          });
          for (let k = 0; k <= N; k++) { G.tubo([[X0 - 12, yt(k), zs(k)], [X0 + 12, yt(k), zs(k)]], .6, 1, 4, null, ac, LA); if (k % 2 === 0) G.tubo([[X0 - 12, yb(k), zs(k)], [X0 + 12, yb(k), zs(k)]], .6, 1, 4, null, ac, LA); }
          G.caja(30, 3.4, 1500, { p: [X0, 51, -50] }, hexL(0x4a5058), [0, 0, 1, .4]);
          for (let zz = -790; zz <= 690; zz += 12) { K.brillo(X0 - 14, 55.5, zz, [1, .82, .5], 2.2, 0); K.brillo(X0 + 14, 55.5, zz, [1, .82, .5], 2.2, 0); }
          [ZA + 16, ZB - 16].forEach(zz => [-17, 17].forEach(dx => { G.caja(13, 89, 17, { p: [X0 + dx, 44.5, zz] }, hexL(0xcdbb9c), [0, 0, 1, .85]); G.caja(14.5, 4, 18.5, { p: [X0 + dx, 91, zz] }, hexL(0xd8c8a8), [0, 0, 1, .9]); K.brillo(X0 + dx, 96, zz, [1, .2, .15], 3, .7); }));
          for (let zz = ZA + 60; zz < 900; zz += 46) G.caja(4, 50, 4, { p: [X0, 25, zz] }, hexL(0x6a6a6a), [0, 0, 1, .3]);
          for (let zz = ZB - 60; zz > -900; zz -= 46) G.caja(4, 50, 4, { p: [X0, 25, zz] }, hexL(0x6a6a6a), [0, 0, 1, .3]);
          K.arco = k => [X0, yt(k), zs(k)]; K.N = N;
          /* parque de atracciones al pie del puente: cara iluminada y noria pequeña */
          PZ.noria(K, 300, -352, 20, 0, hexL(0xffd070), hexL(0xff5090), .1, 16);
          for (let i = 0; i < 60; i++) K.brillo(K.r(230, 370), K.r(3, 16), K.r(-372, -346), tonoJS(K.r()), 2, .4);
        },
        K => {   /* barcazas, transbordadores y veleros iluminados */
          K.barcazas = [[-420, -190], [-320, 60], [120, -210], [250, 90], [640, -150], [700, 60]];
          K.barcazas.forEach(b => PZ.barcaza(K, b[0], b[1]));
          const r = K.r; for (let i = 0; i < 26; i++) { const x = r(-1000, 1000), zz = r(-330, 170); if (K.barcazas.some(b => Math.hypot(b[0] - x, b[1] - zz) < 60) || !K.libre(x, zz, 22, 12) || K.tierra(x, zz) || Math.abs(x - 420) < 40) continue; PZ.barco(K, x, zz, r(0, TAU), r(16, 30), i % 3 ? hexL(0x1c5a3a) : hexL(0xd8d0b0)); }
          for (let x = -1300; x < 1300; x += 13) { K.brillo(x, 5, x > -430 && x < -270 ? 334 : x > -172 && x < -28 ? 9999 : 222, [1, .78, .45], 2.2, 0); K.brillo(x, 5, -345 - 50 * ss(300, -200, x) - 20 * ss(-200, -1400, x), [1, .78, .45], 2.2, 0); }
        },
        K => K.cierra()
      ],
      /* pirotecnia: cascada dorada desde el tablero, abanicos desde el arco, salvas desde las barcazas y las azoteas */
      show(K, t, dt) {
        const P = this.paleta;
        cada(K, 'cascada', .045, () => { for (let i = 0; i < 3; i++) PIRO.chorro(420 + (rnd() < .5 ? -15 : 15), 50, mz(190, -290, rnd()), 0, -.3, 0, 5, .6, [1, .8, .45], 1.25, 2.8, 1, 11, .5, 2, 7); });
        cada(K, 'arco', .5, () => { const k = Math.floor(rnd() * (K.N + 1)), a = K.arco(k), c = elige(P); for (let j = -1; j <= 1; j++) PIRO.cohete(elige(['peonia', 'crisantemo', 'palma']), a[0], a[1], a[2], a[0] + j * 70 + (rnd() - .5) * 30, a[1] + 110 + rnd() * 90, a[2] + (rnd() - .5) * 60, c, 2 + rnd(), { c2: elige(P), t0: Math.abs(j) * .12 }); });
        cada(K, 'barc', () => .45 + rnd() * .4, () => { const b = elige(K.barcazas); PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'destellos', 'corazon']), b[0], 3, b[1], b[0] + (rnd() - .5) * 140, 150 + rnd() * 150, b[1] + (rnd() - .5) * 140, elige(P), 2.6 + rnd() * 1.8, { c2: elige(P) }); });
        cada(K, 'azotea', 1.3, () => { const x = -100 + rnd() * 500, zz = 420 + rnd() * 300; PIRO.cohete('palma', x, 200, zz, x, 330 + rnd() * 60, zz, elige(P), 2.2, { c2: [1, .9, .6] }); });
        cada(K, 'opera', .1, () => { const a = rnd() * TAU; PIRO.chorro(-100 + Math.cos(a) * 70, 8, 122 + Math.sin(a) * 95, 0, 1, 0, 30, .12, elige([[1, .9, .7], [.6, .8, 1]]), 1.1, 1.5, 2, 12, .8, 2, 4); });
      }
    });
