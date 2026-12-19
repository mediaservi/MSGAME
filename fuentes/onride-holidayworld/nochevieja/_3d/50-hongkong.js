
    /* =====================================================================================================
       1 · HONG KONG · Victoria Harbour. Se entra alto sobre Kowloon, se baja a ras de agua entre las barcazas de fuegos,
       se pasa junto a la noria y el Two IFC y se remonta sobre los tejados hacia el Bank of China y el Pico.
       ===================================================================================================== */
    CIUDAD({
      id: 'hk', n: { es: 'HONG KONG', en: 'HONG KONG', ca: 'HONG KONG' }, s: 'Sun nin faai lok', dur: 34, sem: 11, espejo: true, R: 1400,
      amb: { hor: [.2, .1, .1], top: [.004, .006, .02], nie: [.006, .008, .02, .0005], far: [1, .66, .34], agua: [.004, .014, .03], luna: .6 },
      camino: [[-620, 150, -430], [-430, 92, -300], [-230, 30, -150], [-40, 8, -30], [140, 7, 70], [330, 14, 120], [470, 52, 230], [450, 120, 400], [300, 170, 500], [110, 205, 500], [-80, 232, 520], [-300, 250, 600]],
      foco: [{ u0: .0, u1: .3, p: [200, 120, 320], k: .7 }, { u0: .34, u1: .56, p: [260, 150, 250], k: .5 }, { u0: .78, u1: 1, p: [-70, 200, 420], k: .35 }],
      paleta: [[1, .12, .08], [1, .7, .16], [.2, 1, .35], [.25, .45, 1], [1, .3, .7], [1, .95, .8]],
      pasos: [
        K => {   /* tierra, agua y monte */
          const m = K.mas;
          m.tierra([[-1400, 1400], [-1400, 210], [-720, 196], [-470, 188], [-455, 96], [-250, 92], [-236, 186], [20, 180], [40, 150], [370, 150], [384, 182], [900, 190], [1400, 230], [1400, 1400]]);
          m.tierra([[-1400, -1400], [1400, -1400], [1400, -470], [640, -450], [200, -430], [-260, -392], [-520, -420], [-1400, -480]]);
          m.esp([[-900, 640], [1400, 640], [1400, 1400], [-900, 1400]], .8);
          m.via([[-1400, 205], [-470, 196], [-236, 194], [20, 190], [384, 192], [1400, 240]], 16, 1);
          m.via([[-1400, -474], [-520, -428], [-260, -400], [200, -438], [1400, -478]], 14, 1);
          K.pico = (x, zz) => { const k = cl((zz - 560) / 380, 0, 1); return Math.pow(k, .85) * (175 + 60 * Math.sin(x * .0042 + 1) + 34 * Math.sin(x * .0113 + 2) + 16 * Math.sin(x * .031)); };
          K.monte(-1400, 560, 1400, 1380, 70, 24, K.pico, hexL(0x0a1410), 1100, (x, zz, y) => zz < 980);
        },
        K => {   /* barrios de la isla y de Kowloon */
          const azul = [[.3, .36, .5], [.36, .34, .46], [.26, .38, .48], [.42, .4, .42]];
          const centro = x => Math.exp(-Math.pow((x - 150) / 330, 2)) + .75 * Math.exp(-Math.pow((x + 420) / 200, 2));
          K.barrio({ x: 0, z: 400, w: 2400, d: 380, manzana: [36, 34], calle: 12, tintes: azul, enc: .62, torreDesde: 95,
            h: (x, zz, r) => { const c = centro(x), fr = 1 - .35 * cl((zz - 230) / 300, 0, 1); return (26 + 150 * c * fr * r(.45, 1.2) + (r() < .08 ? 60 * c : 0)) * (Math.abs(x) > 1000 ? .6 : 1); },
            est: (h, r) => h > 80 ? (r() < .55 ? 1 : 3) : r() < .35 ? 3 : 0, tipos: (h, r) => h > 110 ? elige(['esc', 'pico', 'caja', 'losa', 'oct']) : elige(['caja', 'losa', 'caja', 'esc']),
            veta: (x, zz) => (Math.hypot(x - 260, zz - 250) < 60) || (Math.hypot(x + 70, zz - 420) < 55) || (Math.hypot(x + 420, zz - 380) < 48) || (Math.hypot(x - 195, zz - 290) < 36) });
          /* Mid-Levels: torres finas de viviendas trepando por la ladera */
          K.barrio({ x: 0, z: 690, w: 2200, d: 200, manzana: [22, 22], calle: 30, tintes: [[.42, .4, .38], [.36, .38, .44]], enc: .7, calles: false, y0: K.pico,
            h: (x, zz, r) => r() < .55 ? r(60, 120) : 0, est: 0, tipos: ['caja', 'losa'], div: () => 1 });
          K.barrio({ x: 0, z: -640, w: 2600, d: 400, manzana: [44, 40], calle: 14, tintes: azul, enc: .55, torreDesde: 90,
            h: (x, zz, r) => 24 + 90 * Math.exp(-Math.pow((x + 200) / 600, 2)) * r(.4, 1.2), est: (h, r) => h > 70 ? 1 : r() < .4 ? 3 : 0, tipos: ['caja', 'losa', 'esc'],
            veta: (x, zz) => Math.hypot(x + 500, zz + 560) < 60 });
        },
        K => {   /* Two IFC, One IFC y el Bank of China */
          const G = K.MON, vid = hexL(0x9fb4c8), ac = hexL(0xdfe8f0);
          const ifc = (x, zz, H, B) => {
            let y = 0; [[.37, 1], [.27, .93], [.2, .86], [.11, .78]].forEach((q, i) => { const h = H * q[0], w = B * q[1];
              G.caja(w, h, w, { p: [x, y + h / 2, zz] }, vid, [.9, 3, 2.1, .12]); G.caja(w + 1, 1.2, w + 1, { p: [x, y + h, zz] }, ac, [2.2, 0, 1, 0]); y += h; });
            for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, rr = B * .78 * .5 * (1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))), alto = H * .05 * (1 + .6 * (i % 2));
              G.caja(1.6, alto, 1.6, { p: [x + Math.cos(a) * rr * .96, y + alto / 2, zz + Math.sin(a) * rr * .96], r: [0, -a, 0] }, ac, [2.6, 0, 1, 0]); }
            K.brillo(x, y + H * .09, zz, [1, .2, .15], 5, .8);
            return y;
          };
          K.ifcTop = ifc(260, 250, 300, 46); ifc(195, 290, 150, 34);
          /* Bank of China: cuatro prismas triangulares de alturas distintas, aristas y aspas blancas */
          const bx = -70, bz = 420, B = 26, hs = [250, 195, 140, 85], q = [[B, B], [-B, B], [-B, -B], [B, -B]];
          for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], h = hs[i];
            G.prisma([[0, 0], a, b], h - 14, { p: [bx, 0, bz] }, hexL(0x5f7890), [.7, 3, 2.4, .1]);
            /* remate inclinado */
            const gg = new T.BufferGeometry(), top = [0, h, 0], A = [a[0], h - 14, a[1]], Bv = [b[0], h - 14, b[1]], C0 = [0, h - 14, 0];
            gg.setAttribute('position', new T.Float32BufferAttribute([].concat(A, Bv, top, C0, A, top, Bv, C0, top), 3)); gg.computeVertexNormals();
            G.pon(gg, { p: [bx, 0, bz] }, hexL(0x7f98b0), [.5, 3, 2.4, .1]);
            /* aristas de luz */
            [[a, b]].forEach(e => { for (let k = 0; k < 2; k++) { const p = k ? e[0] : e[1]; G.caja(.9, h - 14, .9, { p: [bx + p[0], (h - 14) / 2, bz + p[1]] }, [1, 1, 1], [2.4, 0, 1, 0]); } });
            const tr = Math.floor((h - 14) / 52);
            for (let k = 0; k < tr; k++) { const y0 = k * 52, y1 = y0 + 52;
              G.tubo([[bx + a[0], y0, bz + a[1]], [bx + b[0], y1, bz + b[1]]], .45, 1, 4, null, [1, 1, 1], [2.2, 0, 1, 0]);
              G.tubo([[bx + b[0], y0, bz + b[1]], [bx + a[0], y1, bz + a[1]]], .45, 1, 4, null, [1, 1, 1], [2.2, 0, 1, 0]); }
          }
          [-1, 1].forEach(s => { G.cil(.25, .8, 46, 6, { p: [bx + s * 9, 250 + 23 - 14, bz] }, [1, 1, 1], [1.6, 0, 1, 0]); K.brillo(bx + s * 9, 284, bz, [1, .2, .15], 4, .8); });
          /* Central Plaza: torre triangular con aguja dorada y neón que cambia */
          const cxp = -420, czp = 380;
          G.cil(25, 27, 215, 3, { p: [cxp, 107, czp], r: [0, .5, 0] }, hexL(0xa89868), [.9, 3, 2.2, .12]);
          G.cil(2, 25, 30, 3, { p: [cxp, 230, czp], r: [0, .5, 0] }, hexL(0xffd070), [1.8, 0, 1, 0]);
          G.cil(.3, 1, 44, 6, { p: [cxp, 267, czp] }, hexL(0xffe9a0), [2.4, 0, 1, 0]);
          for (let k = 0; k < 4; k++) G.cil(25.6, 25.6, 1.4, 3, { p: [cxp, 60 + k * 44, czp], r: [0, .5, 0] }, tonoJS(.08 + k * .22), [2.2, 0, 1, 0]);
          /* ICC, al otro lado del puerto */
          G.caja(44, 330, 44, { p: [-500, 165, -560] }, vid, [.8, 3, 2.1, .1]); G.caja(45, 5, 45, { p: [-500, 332, -560] }, ac, [2.4, 0, 1, 0]);
        },
        K => {   /* frente marítimo: centro de convenciones, muelles, noria, paseo, barcazas y barcos */
          const G = K.MON, bl = hexL(0xdfe9ff), cal = hexL(0xffc880);
          /* centro de convenciones: zócalo acristalado y cubiertas curvas como alas */
          G.caja(170, 16, 78, { p: [-352, 8, 140] }, hexL(0xa0c0e0), [1.3, 3, 2.6, .2]);
          [[0, 0, 1], [-52, 6, .8], [52, 6, .8], [0, 14, .55]].forEach(q => G.esf(1, { p: [-352 + q[0], 15, 132 + q[1]], s: [62 * q[2], 13 * q[2], 44 * q[2]] }, hexL(0x8fa8c0), [.02, 0, 1, .16], 36, 12));
          for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; K.brillo(-352 + Math.cos(a) * 88, 17, 140 + Math.sin(a) * 41, [.7, .85, 1], 2.2, 0); }
          G.caja(176, 1.2, 84, { p: [-352, 1, 140] }, bl, [1.6, 0, 1, 0]);
          /* muelles de Central: naves largas iluminadas */
          for (let i = 0; i < 6; i++) { const x = 70 + i * 52; G.caja(42, 7, 22, { p: [x, 3.5, 160] }, hexL(0xd8ccb0), [1.1, 1, 2.6, .35]); G.caja(44, .8, 24, { p: [x, 7.4, 160] }, hexL(0x9fb0c0), [.6, 0, 1, .1]); }
          /* noria: soportes fijos; la rueda gira aparte */
          const nx = 140, nz = 198, NR = 31;
          [-1, 1].forEach(s => [-1, 1].forEach(t => G.tubo([[nx + t * 16, 0, nz + s * 5], [nx, NR + 4, nz + s * 2]], .7, 1, 6, null, hexL(0xe8f0ff), [.9, 0, 1, .4])));
          const W = Geo(); W.toro(NR, .45, null, bl, [2.2, 5, 1.6, 0], 6, 64); W.toro(NR - 2.2, .3, null, hexL(0xff7fd0), [2, 0, 1, 0], 6, 64);
          for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; W.caja(.22, NR, .22, { p: [Math.cos(a) * NR / 2, Math.sin(a) * NR / 2, 0], r: [0, 0, a - PI / 2] }, bl, [1.5, 5, 1.2, 0]);
            if (i % 1 === 0) W.caja(2.6, 2.4, 2.2, { p: [Math.cos(a) * (NR + 1.6), Math.sin(a) * (NR + 1.6), 0] }, hexL(0xfff0c8), [1.6, 0, 1, 0]); }
          const rueda = K.suelta(W, true); rueda.position.set(nx, NR + 4, nz); K.vivo(t => { rueda.rotation.z = t * .07; });
          /* paseo: farolas a lo largo de las dos orillas */
          for (let x = -1300; x < 1300; x += 13) { K.brillo(x, 6, x < -470 ? 200 : x < -236 ? 98 : x < 20 ? 184 : x < 384 ? 148 : 188, cal, 2.2, 0); K.brillo(x, 6, -432 + 20 * Math.sin(x * .004), cal, 2.2, 0); }
          /* barcazas de fuegos */
          K.barcazas = [[-360, -70], [-60, -150], [250, -120], [520, -40], [-640, -130]];
          K.barcazas.forEach(b => { G.caja(34, 2.2, 11, { p: [b[0], .9, b[1]] }, hexL(0x2a3038), [0, 0, 1, .3]); for (let i = -3; i <= 3; i++) G.cil(.6, .6, 2.2, 8, { p: [b[0] + i * 4, 3, b[1]] }, hexL(0x3a3a3a), [0, 0, 1, .4]);
            K.brillo(b[0] - 16, 3, b[1], [1, .2, .1], 2, .6); K.brillo(b[0] + 16, 3, b[1], [.2, 1, .3], 2, .6); });
          /* transbordadores y barcos de paseo con las luces encendidas */
          const r = K.r;
          for (let i = 0; i < 16; i++) { const x = r(-900, 900), zz = r(-360, 120), ry = r(0, TAU), L = r(18, 30);
            if (K.barcazas.some(b => Math.hypot(b[0] - x, b[1] - zz) < 60) || !K.libre(x, zz, 20, 12)) continue;
            const m = { p: [x, 0, zz], r: [0, ry, 0] }, co = Math.cos(ry), si = Math.sin(ry), at = (lx, y, lz) => [x + lx * co + lz * si, y, zz - lx * si + lz * co];
            G.caja(L, 2.4, 6.4, { p: at(0, .8, 0), r: [0, ry, 0] }, hexL(0x1c5a3a), [0, 0, 1, .5]);
            G.caja(L * .8, 2.6, 5.6, { p: at(0, 3.2, 0), r: [0, ry, 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]);
            G.caja(L * .5, 2.2, 4.8, { p: at(0, 5.6, 0), r: [0, ry, 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]);
            for (let k = -3; k <= 3; k++) K.brillo(...at(k * L / 7, 7.4, 0), tonoJS(r()), 1.5, .3); }
          /* un junco de velas rojas */
          const jx = -180, jz = 30; G.caja(22, 3, 6, { p: [jx, 1.2, jz] }, hexL(0x4a2a18), [0, 0, 1, .6]);
          [[-6, 15], [1, 19], [8, 12]].forEach(v => { K.MON2.caja(.3, v[1], .3, { p: [jx + v[0], 3 + v[1] / 2, jz] }, hexL(0x3a2010), [0, 0, 1, .5]);
            const sh = new T.ShapeGeometry(new T.Shape([[0, 0], [7, 1], [8.5, v[1] * .55], [6, v[1] * .95], [0, v[1] * .9]].map(p => new T.Vector2(p[0], p[1]))));
            K.MON2.pon(sh, { p: [jx + v[0], 4, jz], r: [0, .25, 0] }, hexL(0xd01818), [.5, 0, 1, .9]); });
        },
        K => K.cierra()
      ],
      /* pirotecnia: cohetes desde las barcazas, salvas desde las azoteas y abanicos dorados a ras de agua */
      show(K, t, dt) {
        const P = this.paleta, bz = K.barcazas;
        cada(K, 'alto', () => .42 + rnd() * .35, () => { const b = elige(bz), x = b[0] + (rnd() - .5) * 120, zz = b[1] + 90 + rnd() * 230;
          PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'destellos', 'peonia']), b[0], 3, b[1], x, 150 + rnd() * 130, zz, elige(P), 2.4 + rnd() * 1.8, { c2: elige(P) }); });
        cada(K, 'azotea', 1.9, () => { PIRO.carcasa('palma', 260, K.ifcTop + 30, 250, elige(P), 1.6, { c2: [1, .9, .6] }); if (rnd() < .6) PIRO.carcasa('cometas', -70, 262, 420, [1, .85, .5], 1.3); });
        cada(K, 'abanico', .08, () => { const b = bz[Math.floor(t * .7) % bz.length], a = Math.sin(t * 2.2) * .9;
          PIRO.chorro(b[0] + (rnd() - .5) * 26, 3, b[1], Math.sin(a) * .5, 1, .25, 44, .08, [1, .78, .38], 1.3, 2.1, 3, 9, .7, 2, 5); });
      }
    });
