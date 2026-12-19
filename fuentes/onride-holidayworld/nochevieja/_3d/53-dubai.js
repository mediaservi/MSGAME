
    /* =====================================================================================================
       4 · DUBÁI · Downtown. Se llega sobre el lago de las fuentes y se sube en hélice alrededor de la gran torre,
       mientras los fuegos la recorren en espiral y los haces de luz barren el cielo del desierto.
       ===================================================================================================== */
    CIUDAD({
      id: 'dub', n: { es: 'DUBÁI', en: 'DUBAI', ca: 'DUBAI' }, s: 'Sana saeida', dur: 36, sem: 43, R: 1400, margen: 12,
      amb: { hor: [.24, .15, .08], top: [.006, .006, .018], nie: [.02, .013, .01, .00055], far: [1, .72, .36], agua: [.01, .03, .05], luna: .5, cen: [.008, .007, .006] },
      camino: (() => { const L = [[-640, 210, -520], [-430, 120, -330], [-270, 80, -180]]; for (let i = 0; i <= 13; i++) { const a = -2.4 + i * .78, k = i / 13, r = mz(170, 92, k); L.push([Math.cos(a) * r, 70 + 410 * Math.pow(k, 1.1), Math.sin(a) * r]); }
        const a = -2.4 + 13 * .78; L.push([Math.cos(a + .6) * 190, 520, Math.sin(a + .6) * 190], [Math.cos(a + 1) * 420, 560, Math.sin(a + 1) * 420]); return L; })(),
      foco: [{ u0: 0, u1: .14, p: [0, 300, 0], k: .6 }, { u0: .16, u1: .9, p: [0, 0, 0], k: .3, sube: 1 }],
      paleta: [[1, .8, .4], [1, 1, .95], [.3, .6, 1], [1, .25, .2], [.3, 1, .6], [.9, .4, 1]],
      pasos: [
        K => {
          const m = K.mas, lago = [[-60, 90], [-200, 60], [-330, 130], [-380, 260], [-300, 380], [-120, 420], [60, 380], [200, 300], [330, 300], [420, 220], [380, 120], [240, 110], [120, 170], [20, 150]];
          m.tierra([[-1400, -1400], [1400, -1400], [1400, 1400], [-1400, 1400]]); m.agua(lago); K.lago = lago;
          m.via([[-1400, -760], [1400, -700]], 46, 1); m.via([[-1400, -800], [1400, -740]], 46, 1); m.via([[-520, -700], [-520, 1400]], 22, 1); m.via([[560, -700], [560, 1400]], 22, 1); m.via([[-1400, 560], [1400, 560]], 22, 1);
          m.esp([[-140, -120], [140, -120], [140, 60], [-140, 60]], .5);
        },
        K => {   /* Downtown, la gran avenida de torres y los barrios bajos hacia el desierto */
          const tin = [[.34, .4, .5], [.42, .42, .44], [.3, .4, .48], [.5, .44, .36]];
          K.barrio({ x: 0, z: 100, w: 1100, d: 1000, manzana: [46, 44], calle: 20, tintes: tin, enc: .62, torreDesde: 70,
            h: (x, zz, r) => { const d = Math.hypot(x, zz); return d < 190 ? 0 : r() < .62 ? 40 + 190 * r(.25, 1.1) * Math.exp(-Math.pow((d - 380) / 300, 2)) : 14; }, est: (h, r) => h > 60 ? 1 : r() < .2 ? 3 : 0,
            tipos: (h, r) => h > 90 ? elige(['esc', 'pico', 'oct', 'caja', 'losa']) : elige(['caja', 'losa']), veta: (x, zz) => enPol(K.lago, x, zz) || enPol(K.lago, x + 30, zz) || enPol(K.lago, x - 30, zz) || enPol(K.lago, x, zz + 30) || enPol(K.lago, x, zz - 30) });
          K.barrio({ x: 0, z: -880, w: 2700, d: 190, manzana: [50, 46], calle: 26, tintes: tin, enc: .66, torreDesde: 60, h: (x, zz, r) => 120 + 240 * r(.2, 1), est: 1, tipos: ['esc', 'pico', 'oct', 'caja'], div: () => 1 });
          K.barrio({ x: 0, z: -630, w: 2700, d: 100, manzana: [50, 46], calle: 26, tintes: tin, enc: .66, torreDesde: 60, h: (x, zz, r) => Math.abs(x) < 520 ? 0 : 100 + 220 * r(.2, 1), est: 1, tipos: ['esc', 'pico', 'oct', 'caja'], div: () => 1 });
          K.barrio({ x: -960, z: 300, w: 760, d: 1500, manzana: [44, 40], calle: 12, tintes: [[.5, .44, .36], [.46, .42, .38]], enc: .5, h: (x, zz, r) => 9 + 14 * r(), est: 0, tipos: ['caja', 'losa'] });
          K.barrio({ x: 990, z: 300, w: 760, d: 1500, manzana: [44, 40], calle: 12, tintes: [[.5, .44, .36], [.46, .42, .38]], enc: .5, h: (x, zz, r) => 9 + 30 * r() * r(), est: 0, tipos: ['caja', 'losa'] });
          K.barrio({ x: 0, z: 1000, w: 2700, d: 700, manzana: [44, 40], calle: 12, tintes: [[.5, .44, .36], [.46, .42, .38]], enc: .5, h: (x, zz, r) => 9 + 16 * r(), est: 0, tipos: ['caja', 'losa'] });
        },
        K => {   /* la gran torre: tres alas que se retranquean en espiral, fuste y aguja */
          const G = K.MON, H = 640, HB = H * .76, vid = hexL(0x9fb4c8), ac = hexL(0xe8eef4), LV = [.75, 3, 2, .2];
          const cima = (i, j) => HB * Math.pow((j * 3 + i + 1) / 27, .9);
          K.gradas = [];
          for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2, ca = Math.cos(a), sa = Math.sin(a); let y0 = 0;
            for (let j = 0; j < 9; j++) { const y1 = cima(i, j), L = 58 * (1 - j / 9.6) + 9, w = 25 * (1 - j / 15);
              G.caja(L, y1 - y0, w, { p: [ca * L / 2, (y0 + y1) / 2, sa * L / 2], r: [0, -a, 0] }, vid, LV);
              G.cil(w / 2, w / 2, y1 - y0, 14, { p: [ca * L, (y0 + y1) / 2, sa * L] }, vid, LV);
              G.cil(w / 2 + .5, w / 2 + .5, 1, 14, { p: [ca * L, y1, sa * L] }, ac, [2.2, 0, 1, 0]);
              K.gradas.push([ca * (L + w / 2), y1, sa * (L + w / 2), ca, sa]); K.brillo(ca * (L + w / 2), y1 + 2, sa * (L + w / 2), [1, 1, 1], 4, .9); y0 = y1; } }
          K.gradas.sort((p, q) => p[1] - q[1]);
          G.cil(13, 16, HB, 18, { p: [0, HB / 2, 0] }, vid, LV); G.cil(5, 12, H * .1, 14, { p: [0, HB + H * .05, 0] }, vid, LV); G.cil(1.6, 5, H * .09, 10, { p: [0, HB + H * .145, 0] }, ac, [1.2, 0, 1, .2]); G.cil(.3, 1.6, H * .05, 8, { p: [0, HB + H * .215, 0] }, ac, [2.2, 0, 1, 0]);
          K.Hb = HB; K.H = H; K.brillo(0, H + 2, 0, [1, .2, .15], 6, .9);
          /* podio y galería comercial */
          G.torno([[0, 14], [70, 14], [82, 9], [90, 0]], 48, null, hexL(0xc8b89a), [.9, 1, 2.6, .3]);
          G.caja(300, 20, 150, { p: [300, 10, -90], r: [0, .2, 0] }, hexL(0xd0c0a0), [.8, 2, 3.4, .5]); G.caja(120, 26, 90, { p: [330, 13, 30], r: [0, .2, 0] }, hexL(0xd0c0a0), [.8, 2, 3.4, .5]);
          /* hotel de las fuentes: bloque escalonado con torre de reloj */
          G.caja(70, 60, 40, { p: [-150, 30, 470] }, hexL(0xd8c4a0), [1, 1, 2.6, .5]); G.caja(22, 120, 22, { p: [-150, 60, 470] }, hexL(0xd8c4a0), [1, 1, 2.6, .5]); G.cono(16, 26, 4, { p: [-150, 133, 470], r: [0, PI / 4, 0] }, hexL(0x8a6a48), [0, 0, 1, .6]);
          /* haces de luz desde la torre y las azoteas */
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.haz([Math.cos(a) * 30, 180 + (i % 3) * 110, Math.sin(a) * 30], [Math.cos(a), .9 + (i % 3) * .5, Math.sin(a)], 700, 16, i % 2 ? [.6, .8, 1] : [1, 1, 1], .16, 1.2 + i * .2); }
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; K.haz([Math.cos(a) * 330, 60, Math.sin(a) * 330 + 100], [Math.cos(a + 2) * .5, 1, Math.sin(a + 2) * .5], 800, 14, [.7, .85, 1], .12, .9 + i * .17); }
        },
        K => {   /* lago de las fuentes: surtidores iluminados, paseo y gentío */
          const G = K.MON; K.surt = [];
          for (let i = 0; i < 46; i++) { const k = i / 45, x = mz(-310, 330, k), zz = 250 + 70 * Math.sin(k * PI * 2.2) + 40 * Math.sin(k * 9); if (!enPol(K.lago, x, zz)) continue; K.surt.push([x, zz]); K.brillo(x, 1, zz, [.7, .9, 1], 5, .2); }
          for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = -200 + Math.cos(a) * 62, zz = 240 + Math.sin(a) * 62; if (enPol(K.lago, x, zz)) { K.surt.push([x, zz]); K.brillo(x, 1, zz, [1, .85, .6], 5, .2); } }
          const L = K.lago; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9); for (let k = 0; k < n; k++) K.brillo(mz(p[0], q[0], k / n), 4, mz(p[1], q[1], k / n), [1, .8, .5], 2, 0); }
          K.gentio([[-420, 400], [-300, 440], [-110, 470], [80, 430], [220, 350], [340, 350], [460, 240], [520, 280], [360, 420], [220, 420], [90, 500], [-120, 540], [-330, 500], [-470, 440]], .3, [.85, .8, .75], .9, 1);
          for (let i = 0; i < 90; i++) { const x = K.r(-500, 520), zz = K.r(60, 560); if (!enPol(K.lago, x, zz) && Math.hypot(x, zz) > 120) { G.cil(.25, .35, 9, 6, { p: [x, 4.5, zz] }, hexL(0x6a5038), [0, 0, 1, .5]); G.esf(3.2, { p: [x, 10, zz], s: [1, .5, 1] }, hexL(0x1c4a22), [0, 0, 1, .5], 8, 5); K.brillo(x, 3, zz, [1, .8, .4], 2.4, 0); } }
        },
        K => K.cierra()
      ],
      /* pirotecnia: los fuegos trepan la torre en espiral, corona en la aguja, fuentes danzantes y salvas en el horizonte */
      show(K, t, dt) {
        const P = this.paleta, g = K.gradas, n = g.length;
        cada(K, 'espiral', .11, () => { K.ie = ((K.ie || 0) + 1) % (n * 2); const q = g[K.ie % n], c = tonoJS((K.ie % n) / n * .25 + .08);
          PIRO.chorro(q[0], q[1], q[2], q[3], .45, q[4], 46, .12, K.ie >= n ? [1, 1, .95] : c, 1.3, 1.6, 9, 9, .9, 2, 5); });
        cada(K, 'anillo', 1.7, () => { const y = K.Hb * (.25 + .7 * rnd()), c = elige(P); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; PIRO.cohete(elige(['peonia', 'crisantemo']), Math.cos(a) * 20, y, Math.sin(a) * 20, Math.cos(a) * 150, y + 50, Math.sin(a) * 150, c, 1.8, { tv: .7, t0: i * .03, mudo: i > 1 }); } });
        cada(K, 'aguja', 1.1, () => PIRO.carcasa(elige(['palma', 'sauce', 'crisantemo', 'cometas']), 0, K.H + 20 + rnd() * 30, 0, elige(P), 3.4, { c2: [1, .95, .8] }));
        cada(K, 'fuente', .06, () => { const s = K.surt; for (let j = 0; j < 4; j++) { const i = Math.floor(rnd() * s.length), q = s[i], h = .5 + .5 * Math.sin(t * 2.4 + i * .5); PIRO.chorro(q[0], 1, q[1], Math.sin(t * 1.3 + i * .3) * .25, 1, Math.cos(t * 1.1 + i * .2) * .2, 16 + 26 * h, .05, [.75, .9, 1], .9, 1.9, 2, 14, .25, 2, 3); } });
        cada(K, 'lejos', .6, () => { const a = rnd() * TAU, d = 420 + rnd() * 500; PIRO.cohete(elige(['peonia', 'anillo', 'doble', 'destellos']), Math.cos(a) * d, 60, Math.sin(a) * d, Math.cos(a) * d, 220 + rnd() * 160, Math.sin(a) * d, elige(P), 2.6 + rnd() * 1.6, { c2: elige(P) }); });
      }
    });
