
    /* =====================================================================================================
       5 · LONDRES · el Támesis. Vuelo muy bajo sobre el río con la gran noria a la izquierda lanzando fuegos radiales,
       salto sobre el puente de Westminster y pasada pegada a la esfera del reloj mientras suenan las campanadas.
       ===================================================================================================== */
    CIUDAD({
      id: 'lon', n: { es: 'LONDRES', en: 'LONDON', ca: 'LONDRES' }, s: 'Happy New Year', dur: 34, sem: 53, espejo: true, R: 1400,
      amb: { hor: [.17, .1, .08], top: [.005, .006, .016], nie: [.012, .011, .014, .0007], far: [1, .68, .36], agua: [.006, .012, .018], luna: .35 },
      camino: [[-940, 150, 70], [-700, 80, 30], [-500, 34, 6], [-300, 13, -12], [-80, 10, 0], [110, 13, 8], [215, 30, 18], [292, 54, 96], [300, 62, 178], [272, 74, 270], [180, 124, 420], [0, 190, 580]],
      foco: [{ u0: .05, u1: .42, p: [-150, 70, -150], k: .3 }, { u0: .5, u1: .74, p: [250, 62, 175], k: .55 }],
      paleta: [[1, .2, .5], [.3, .5, 1], [1, .8, .35], [1, 1, .95], [.7, .3, 1], [.3, 1, .7]],
      pasos: [
        K => {
          const m = K.mas;
          m.tierra([[-1400, 1400], [-1400, 150], [-600, 130], [0, 120], [600, 128], [1400, 170], [1400, 1400]]);
          m.tierra([[-1400, -1400], [1400, -1400], [1400, -110], [600, -124], [0, -120], [-600, -118], [-1400, -100]]);
          m.via([[-1400, 164], [-600, 144], [0, 134], [600, 142], [1400, 184]], 12, 1); m.via([[-1400, -114], [-600, -132], [0, -134], [600, -138], [1400, -124]], 12, 1);
          m.via([[220, -1400], [220, 1400]], 18, 1); m.via([[-640, -1400], [-640, 1400]], 14, 1); m.via([[820, -1400], [820, 1400]], 14, 1);
          m.esp([[-330, -200], [-40, -200], [-40, -124], [-330, -124]], .6); m.esp([[330, 240], [560, 240], [560, 420], [330, 420]], .8);
        },
        K => {   /* barrios de ladrillo y piedra, y las torres de la City al fondo */
          const lad = [[.46, .38, .3], [.5, .44, .36], [.42, .4, .38], [.52, .48, .42]];
          K.barrio({ x: 0, z: 700, w: 2700, d: 1000, manzana: [50, 42], calle: 13, tintes: lad, enc: .5, h: (x, zz, r) => 16 + 14 * r(), est: (h, r) => r() < .75 ? 2 : 0, tipos: ['man', 'caja', 'man', 'losa'],
            veta: (x, zz) => (x > 235 && x < 560 && zz < 440) || Math.abs(x - 220) < 16 });
          K.barrio({ x: 0, z: -720, w: 2700, d: 1000, manzana: [50, 42], calle: 13, tintes: lad, enc: .52, torreDesde: 80,
            h: (x, zz, r) => 16 + 16 * r() + (r() < .1 ? 110 * Math.exp(-Math.pow((x + 800) / 300, 2)) : 0), est: (h, r) => h > 60 ? 1 : r() < .7 ? 2 : 0, tipos: (h, r) => h > 60 ? elige(['pico', 'esc', 'oct']) : elige(['man', 'caja', 'losa']),
            veta: (x, zz) => (x > -340 && x < -30 && zz > -260) || Math.abs(x - 220) < 16 });
          /* rascacielos lejanos */
          const G = K.MON; G.cono(34, 300, 4, { p: [-1100, 150, -620], r: [0, PI / 4, 0] }, hexL(0x9fb4c8), [.8, 3, 2.2, .1]); K.brillo(-1100, 302, -620, [1, 1, 1], 5, .8);
          [[-1250, -900, 180], [-1180, -980, 220], [-1300, -1040, 160]].forEach(q => { G.caja(40, q[2], 40, { p: [q[0], q[2] / 2, q[1]] }, hexL(0x9fb4c8), [.8, 3, 2.2, .1]); K.brillo(q[0], q[2] + 3, q[1], [1, .2, .15], 4, .8); });
        },
        K => {   /* la gran noria y el edificio de la ribera */
          const G = K.MON;
          K.eye = PZ.noria(K, -150, -128, 62, PI / 2 * 0, hexL(0xd8e4ff), hexL(0xff4fa0), .035, 32);
          for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; K.brillo(-150 + Math.cos(a) * 62, 66 + Math.sin(a) * 62, -128, i % 2 ? [1, .3, .6] : [.5, .6, 1], 2.4, .25); }
          G.caja(230, 30, 46, { p: [40, 15, -178] }, hexL(0xcbbfa6), [.9, 2, 3, .75]); G.caja(232, 3, 48, { p: [40, 31.5, -178] }, hexL(0x8a9088), [0, 0, 1, .4]);
          G.torno([[0, 44], [3, 42], [7, 36], [8, 30]], 16, { p: [40, 0, -178] }, hexL(0x8a9088), [0, 0, 1, .6]);
          K.gentio([[-326, -196], [-44, -196], [-44, -126], [-326, -126]], .3, [.8, .75, .7], .9, 1);
          for (let x = -330; x < 400; x += 9) K.brillo(x, 5.5, -121, x % 18 ? [1, .3, .6] : [.5, .6, 1], 2, 0);
        },
        K => {   /* puente de Westminster: siete arcos verdes sobre pilas de piedra */
          const G = K.MON, X0 = 220, ver = hexL(0x4a7a58), pie = hexL(0xb8ac94), NA = 7, Z0 = -122, Z1 = 126, an = (Z1 - Z0) / NA;
          G.caja(26, 2.2, Z1 - Z0 + 60, { p: [X0, 11.2, 2] }, hexL(0x5a5e62), [0, 0, 1, .4]);
          [-13.2, 13.2].forEach(dx => { G.caja(.6, 1.6, Z1 - Z0 + 60, { p: [X0 + dx, 13, 2] }, ver, [.2, 0, 1, .8]);
            for (let i = 0; i < NA; i++) { const zc = Z0 + (i + .5) * an, pts = []; for (let k = 0; k <= 10; k++) { const a = PI * k / 10; pts.push([X0 + dx, 2 + Math.sin(a) * 7.4, zc - Math.cos(a) * (an / 2 - 2)]); }
              G.tubo(pts, .7, 20, 5, null, ver, [.2, 0, 1, .9]); G.caja(.5, 3.4, an - 4, { p: [X0 + dx, 10.2 - 1.2, zc] }, ver, [.15, 2, 1.1, .8]); } });
          for (let i = 0; i <= NA; i++) { const zz = Z0 + i * an; G.caja(30, 12, 4.6, { p: [X0, 5, zz] }, pie, [0, 0, 1, .75]); [-14.4, 14.4].forEach(dx => { G.cil(.18, .24, 6, 6, { p: [X0 + dx, 15, zz] }, hexL(0x2a2a2a), [0, 0, 1, .4]); K.brillo(X0 + dx, 18.4, zz, [1, .85, .6], 2.4, 0); }); }
          K.gentio([[X0 - 12, Z0 - 20], [X0 + 12, Z0 - 20], [X0 + 12, Z1 + 20], [X0 - 12, Z1 + 20]], 12.4, [.8, .75, .7], .9, 1);
        },
        K => {   /* el palacio: fachada gótica al río, torre del reloj, torre cuadrada y aguja central */
          const G = K.MON, pd = hexL(0xd0b078), or = hexL(0xffd890), LP = [1.1, 2, 2.3, .85], LG = [.15, 0, 1, 1];
          G.caja(262, 24, 46, { p: [394, 12, 172] }, pd, LP); G.caja(262, 5, 30, { p: [394, 26.5, 176] }, hexL(0x5a5a52), [0, 0, 1, .4]);
          for (let x = 268; x <= 522; x += 9.4) { G.caja(1.5, 30, 1.5, { p: [x, 15, 148.6] }, pd, LG); G.cono(1.3, 5, 4, { p: [x, 32.5, 148.6], r: [0, PI / 4, 0] }, pd, LG); }
          [[300, 14], [394, 20], [488, 14]].forEach(q => { G.caja(q[1], 34, 14, { p: [q[0], 17, 152] }, pd, LP); [-1, 1].forEach(s => { G.caja(2.4, 44, 2.4, { p: [q[0] + s * q[1] / 2, 22, 146] }, pd, LG); G.cono(2.2, 9, 4, { p: [q[0] + s * q[1] / 2, 48.5, 146], r: [0, PI / 4, 0] }, pd, LG); }); });
          /* torre del reloj */
          const bx = 250, bz = 175, B = 12;
          G.caja(B, 55, B, { p: [bx, 27.5, bz] }, pd, [.5, 2, 1.5, .95]); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; G.caja(1.6, 62, 1.6, { p: [bx + Math.cos(a) * B * .7, 31, bz + Math.sin(a) * B * .7] }, pd, LG); }
          G.caja(B + 2.4, 13, B + 2.4, { p: [bx, 61.5, bz] }, pd, LG);
          for (let i = 0; i < 4; i++) { const a = i * PI / 2, cx = bx + Math.cos(a) * (B / 2 + 1.25), cz = bz + Math.sin(a) * (B / 2 + 1.25);
            G.cil(4.6, 4.6, .3, 40, { p: [cx, 61.5, cz], r: [0, -a, PI / 2] }, hexL(0xfff6d8), [2.6, 0, 1, 0]); G.toro(4.7, .28, { p: [cx + Math.cos(a) * .2, 61.5, cz + Math.sin(a) * .2], r: [0, -a + PI / 2, 0] }, or, [1.2, 0, 1, .5], 6, 40);
            for (let k = 0; k < 12; k++) { const h = k / 12 * TAU; G.caja(.16, .9, .2, { p: [cx + Math.cos(a) * .3 - Math.sin(a) * Math.sin(h) * 3.8, 61.5 + Math.cos(h) * 3.8, cz + Math.sin(a) * .3 + Math.cos(a) * Math.sin(h) * 3.8], r: [0, -a + PI / 2, -h] }, hexL(0x1a1a1a), [0, 0, 1, 0]); }
            /* las dos agujas, juntas en lo alto: medianoche */
            G.caja(.34, 4.2, .2, { p: [cx + Math.cos(a) * .42, 61.5 + 2, cz + Math.sin(a) * .42], r: [0, -a + PI / 2, 0] }, hexL(0x101010), [0, 0, 1, 0]); G.caja(.5, 2.8, .2, { p: [cx + Math.cos(a) * .5, 61.5 + 1.3, cz + Math.sin(a) * .5], r: [0, -a + PI / 2, 0] }, hexL(0x101010), [0, 0, 1, 0]);
            K.brillo(cx + Math.cos(a) * 2, 61.5, cz + Math.sin(a) * 2, [1, .92, .7], 16, 0); }
          G.caja(B + 1, 6, B + 1, { p: [bx, 71, bz] }, pd, [1.4, 2, 1.2, .9]); G.cono((B + 3) * .72, 12, 4, { p: [bx, 80, bz], r: [0, PI / 4, 0] }, hexL(0x4a4a44), [0, 0, 1, .6]);
          G.caja(5, 4, 5, { p: [bx, 86, bz] }, or, [1.8, 2, .8, .5]); G.cono(3.6, 9, 4, { p: [bx, 92.5, bz], r: [0, PI / 4, 0] }, hexL(0x4a4a44), [0, 0, 1, .6]); G.cil(.1, .2, 5, 6, { p: [bx, 99, bz] }, or, [1.4, 0, 1, .5]); K.brillo(bx, 88, bz, [1, .85, .5], 12, 0);
          /* torre cuadrada del sur y aguja central */
          G.caja(22, 86, 22, { p: [520, 43, 186] }, pd, LP); [-1, 1].forEach(s => [-1, 1].forEach(t => { G.caja(3.4, 98, 3.4, { p: [520 + s * 11, 49, 186 + t * 11] }, pd, LG); G.cono(3, 10, 4, { p: [520 + s * 11, 103, 186 + t * 11], r: [0, PI / 4, 0] }, pd, LG); })); G.cil(.12, .2, 16, 6, { p: [520, 96, 186] }, or, LG);
          G.cil(5, 7, 30, 8, { p: [394, 39, 178] }, pd, LP); G.cono(5, 34, 8, { p: [394, 71, 178] }, pd, LG);
          /* la abadía, detrás */
          G.caja(110, 30, 26, { p: [440, 15, 330] }, hexL(0xcfc6b0), [.8, 2, 2.6, .7]); [-1, 1].forEach(s => { G.caja(11, 62, 11, { p: [382, 31, 330 + s * 9] }, hexL(0xcfc6b0), [.5, 2, 1.6, .85]); });
          K.gentio([[334, 244], [556, 244], [556, 300], [334, 300]], .3, [.8, .75, .7], .9, 1);
          K.reloj0 = [bx, 62, bz];
        },
        K => {   /* barcazas tras la noria, barcos de río y farolas del malecón */
          K.barcazas = [[-420, -40], [-240, -50], [-60, -50], [60, 40], [-560, 30]]; K.barcazas.forEach(b => PZ.barcaza(K, b[0], b[1]));
          const r = K.r; for (let i = 0; i < 14; i++) { const x = r(-1200, 1100), zz = r(-80, 90); if (Math.abs(x - 220) < 40 || K.barcazas.some(b => Math.hypot(b[0] - x, b[1] - zz) < 55) || !K.libre(x, zz, 20, 10)) continue; PZ.barco(K, x, zz, r(-.15, .15) + (r() < .5 ? PI : 0), r(20, 34), hexL(0x1c2a4a)); }
          for (let x = -1380; x < 1380; x += 12) { K.brillo(x, 6, 126 + 40 * Math.pow(Math.abs(x) / 1400, 2), [1, .82, .5], 2.2, 0); K.brillo(x, 6, -119, [1, .82, .5], 2.2, 0); }
        },
        K => K.cierra()
      ],
      /* pirotecnia: la noria dispara en radios y en giro, salvas tras ella desde el río y una corona en cada campanada */
      show(K, t, dt) {
        const P = this.paleta, e = K.eye, S = SN();
        cada(K, 'radios', .09, () => { const n = 16, f = Math.floor(t * 1.4), c = P[f % P.length]; for (let j = 0; j < 4; j++) { const a = ((f * 3 + j * 4) % n) / n * TAU + t * .2; PIRO.chorro(e.x + Math.cos(a) * e.R, e.y + Math.sin(a) * e.R, e.z, Math.cos(a), Math.sin(a), 0, 52, .07, c, 1.3, 1.3, 3, 5, .9, 2, 6); } });
        cada(K, 'corona', 2.2, () => { const c = elige(P); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; PIRO.cohete('peonia', e.x + Math.cos(a) * e.R, e.y + Math.sin(a) * e.R, e.z, e.x + Math.cos(a) * (e.R + 70), e.y + Math.sin(a) * (e.R + 70), e.z, c, 1.4, { tv: .5, mudo: i > 1 }); } });
        cada(K, 'rio', () => .4 + rnd() * .35, () => { const b = elige(K.barcazas); PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'destellos']), b[0], 3, b[1], b[0] + (rnd() - .5) * 120, 140 + rnd() * 140, b[1] - 60 - rnd() * 120, elige(P), 2.6 + rnd() * 1.8, { c2: elige(P) }); });
        /* campanadas graves del gran reloj al pasar junto a él */
        if (t > 15 && t < 30) cada(K, 'bong', 3.2, () => { if (S && S.campanaD) S.campanaD(82, 1.3, 0); const q = K.reloj0; PIRO.carcasa('crisantemo', q[0] + 20, q[1] + 120, q[2] + 160, [1, .85, .45], 3.6, { c2: [1, 1, .9] }); PIRO.carcasa('anillo', q[0] + 20, q[1] + 120, q[2] + 160, [1, 1, .95], 2.4, { mudo: true }); });
      }
    });
