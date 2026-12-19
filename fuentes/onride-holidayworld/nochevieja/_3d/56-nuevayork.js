
    /* =====================================================================================================
       7 · NUEVA YORK · Times Square. Picado desde lo alto de Midtown al cañón de pantallas, vuelo sobre el gentío
       bajo una lluvia de confeti hasta la torre de la bola, y remontada por encima de ella. Sin cifras en ningún sitio.
       ===================================================================================================== */
    CIUDAD({
      id: 'nyc', n: { es: 'NUEVA YORK', en: 'NEW YORK', ca: 'NOVA YORK' }, s: 'Happy New Year', dur: 32, sem: 71, todoTierra: true, R: 1400, margen: 6,
      amb: { hor: [.2, .12, .2], top: [.008, .006, .02], nie: [.016, .01, .02, .0007], far: [1, .86, .74], luna: .25, cen: [.01, .008, .012] },
      camino: [[-960, 430, -250], [-700, 310, -130], [-470, 160, -36], [-280, 62, -4], [-90, 36, 0], [120, 33, 0], [270, 42, 0], [350, 84, -3], [432, 152, 0], [570, 220, 36], [780, 320, 130]],
      foco: [{ u0: .08, u1: .62, p: [425, 96, 0], k: .3 }],
      paleta: [[1, .25, .7], [.3, .8, 1], [1, .85, .35], [1, 1, .95], [.6, .35, 1], [.3, 1, .6]],
      pasos: [
        K => {
          const m = K.mas; m.via([[-1400, 0], [405, 0]], 50, 1); m.via([[405, -14], [1400, -22]], 20, 1); m.via([[405, 14], [1400, 22]], 20, 1);
          for (let x = -1320; x <= 1340; x += 118) m.via([[x, -1400], [x, 1400]], 14, 1); [-520, -300, -104, 104, 300, 520, 800, -800, 1100, -1100].forEach(zz => m.via([[-1400, zz], [1400, zz]], zz % 2 ? 18 : 22, 1));
          m.esp([[-760, -25], [404, -25], [404, 25], [-760, 25]], .25);
        },
        K => {   /* el cañón: dos filas de edificios con pantallas gigantes en la parte baja */
          const G = K.MON, r = K.r, lad = [[.42, .36, .32], [.46, .44, .42], [.36, .38, .44], [.5, .44, .38]]; K.azoteas = [];
          [-1, 1].forEach(s => { let x = -770; while (x < 1380) {
            const w = r(40, 62); if (Math.abs(((x + w / 2 + 1320) % 118)) < 16 || Math.abs(((x + w / 2 + 1320) % 118) - 118) < 16) { x += 8; continue; }
            if (x > 400 && x < 452) { x = 452; continue; }
            const enCanon = x < 400, h = r(80, 240) * (enCanon ? 1 : .8), d = r(40, 62), zc = s * ((enCanon ? 28 : 34) + d / 2), xc = x + w / 2, est = r() < .3 ? 1 : 0;
            K.edif(h > 170 ? elige(['esc', 'pico', 'losa']) : elige(['caja', 'losa', 'esc']), xc, zc, w, h, d, 0, est, lad[Math.floor(r() * 4)], r(.5, .8), 1); K.azoteas.push([xc, h, zc]);
            if (enCanon || r() < .5) { const zf = s * ((enCanon ? 28 : 34) - .7); let y = 7; const n = 1 + Math.floor(r() * 3);
              for (let k = 0; k < n && y < 70; k++) { const sh = r(12, 30), sw = w * r(.55, .92); G.caja(sw, sh, 1.2, { p: [xc + (w - sw) * r(-.4, .4), y + sh / 2, zf] }, [1, 1, 1], [1.7, 4, r(1.1, 3.2), 0]); G.caja(sw + 1.2, sh + 1.2, .8, { p: [xc, y + sh / 2, zf + s * .5] }, hexL(0x16161a), [0, 0, 1, .2]); y += sh + r(2, 6); }
              if (r() < .6) { const bh = r(20, 46); G.caja(1, bh, 5, { p: [xc + w * .46, y + bh / 2 + 4, s * 24.4] }, tonoJS(r()), [2.2, 5, 1, 0]); }
              G.caja(w * .96, 5.4, 3.4, { p: [xc, 5.2, s * 26.6] }, hexL(0x20202a), [1.6, 5, .9, .3]); }
            x += w + r(1, 5); } });
          K.gentio([[-766, -24], [404, -24], [404, 24], [-766, 24]], .3, [.85, .8, .8], .85, 1);
          for (let x = -760; x < 400; x += 15) { K.brillo(x, 9, -25.6, [1, .9, .75], 2.4, 0); K.brillo(x, 9, 25.6, [1, .9, .75], 2.4, 0); }
        },
        K => {   /* Midtown a los dos lados y dos rascacielos con remate iluminado */
          const tin = [[.4, .36, .32], [.44, .42, .42], [.34, .38, .46], [.48, .42, .36]];
          [-1, 1].forEach(s => K.barrio({ x: 0, z: s * 745, w: 2700, d: 1200, manzana: [98, 40], calle: 20, tintes: tin, enc: .58, torreDesde: 110, calles: false,
            h: (x, zz, r) => 36 + 250 * r() * r() * (.5 + .5 * Math.exp(-Math.pow(x / 900, 2))), est: (h, r) => h > 130 ? (r() < .55 ? 1 : 0) : r() < .1 ? 3 : 0, tipos: (h, r) => h > 120 ? elige(['esc', 'pico', 'esc', 'losa', 'oct']) : elige(['caja', 'losa', 'esc']),
            veta: (x, zz) => Math.hypot(x - 330, zz - 560) < 70 || Math.hypot(x + 260, zz + 620) < 60 }));
          const G = K.MON, pd = hexL(0xb0a898), LW = [.9, 1, 2.2, .25];
          let y = 0; [[62, 46, 250], [44, 34, 60], [26, 22, 44], [12, 12, 30]].forEach(q => { G.caja(q[0], q[2], q[1], { p: [330, y + q[2] / 2, 560] }, pd, LW); y += q[2]; }); G.cil(.6, 3, 60, 8, { p: [330, y + 30, 560] }, hexL(0xe8e8e8), [1.2, 0, 1, .2]);
          [[.2, .5, 1], [1, 1, 1], [1, .2, .2]].forEach((c, i) => K.brillo(330, 300 + i * 34, 560, c, 46 - i * 8, 0)); K.brillo(330, y + 62, 560, [1, .2, .15], 5, .8);
          y = 0; [[44, 44, 200], [30, 30, 40]].forEach(q => { G.caja(q[0], q[2], q[1], { p: [-260, y + q[2] / 2, -620] }, hexL(0xc0c4cc), [.9, 3, 2, .2]); y += q[2]; });
          for (let k = 0; k < 6; k++) G.cil(15 - k * 2.4, 17.4 - k * 2.4, 9, 12, { p: [-260, y + 4.5 + k * 9, -620] }, hexL(0xe0e4ea), [1.6, 1, 1.4, .3]); G.cil(.3, 2.4, 50, 8, { p: [-260, y + 79, -620] }, hexL(0xe8e8e8), [1.6, 0, 1, .2]); K.brillo(-260, y + 30, -620, [1, .95, .85], 50, 0);
        },
        K => {   /* la torre de la bola, cubierta de pantallas, con el mástil y los focos de la plaza */
          const G = K.MON, X = 426;
          G.caja(22, 112, 18, { p: [X, 56, 0] }, hexL(0x26262c), [0, 0, 1, .2]);
          let y = 8; [22, 16, 20, 14, 18, 12].forEach((h, i) => { G.caja(1, h, 16.4, { p: [X - 11.4, y + h / 2, 0] }, [1, 1, 1], [1.9, 4, 1 + i * .45, 0]); G.caja(19, h, 1, { p: [X, y + h / 2, -9.3] }, [1, 1, 1], [1.5, 4, 1.6 + i * .3, 0]); G.caja(19, h, 1, { p: [X, y + h / 2, 9.3] }, [1, 1, 1], [1.5, 4, 1.3 + i * .35, 0]); y += h + 1.6; });
          G.cil(.35, .45, 27, 8, { p: [X - 4, 125.5, 0] }, hexL(0xd8d8d8), [.6, 0, 1, .5]); G.caja(10, 3, 10, { p: [X - 4, 113.5, 0] }, [1, 1, 1], [1.8, 5, .6, 0]);
          const Bg = Geo(); Bg.esf(3.1, null, [1, 1, 1], [2.3, 5, .42, 0], 28, 20); const bola = K.suelta(Bg); K.vivo(t => { const tl = t - K.def.t0, k = ss(9, 21, tl); bola.position.set(X - 4, mz(137, 118, k), 0); bola.rotation.y = t * .5; });
          K.brillo(X - 4, 128, 0, [1, 1, 1], 30, .2); K.bolaX = X - 4;
          for (let i = 0; i < 14; i++) { const x = mz(-600, 400, i / 13), s = i % 2 ? 1 : -1; K.haz([x, 4, s * 20], [Math.sin(i * 1.3) * .35, 1, -s * .3 + Math.cos(i * 2.1) * .2], 420, 9, i % 3 === 0 ? [1, 1, 1] : i % 3 === 1 ? [.8, .4, 1] : [1, .4, .8], .13, 1.1 + i * .23); }
        },
        K => K.cierra()
      ],
      /* pirotecnia: surtidores dorados en las azoteas del cañón, salvas sobre la torre y confeti todo el tiempo */
      show(K, t, dt) {
        const P = this.paleta, A = K.azoteas;
        cada(K, 'conf', .03, () => { const fx = Math.cos(LOC.h), fz = Math.sin(LOC.h); for (let i = 0; i < 7; i++) { const d = 6 + rnd() * 90, l = (rnd() - .5) * 54; PIRO.pon(LOC.x + fx * d - fz * l, LOC.y - 14 + rnd() * 46, LOC.z + fz * d + fx * l, (rnd() - .5) * 3, -1.6 - rnd() * 1.4, (rnd() - .5) * 3, UNI.uT.value, 4.5, .6, .5, tonoJS(rnd()).map(v => v * .55 + .25), .2, 2, 1, 0); } });
        cada(K, 'surt', .07, () => { for (let j = 0; j < 3; j++) { const a = A[Math.floor(rnd() * A.length)]; if (a[0] < -700 || a[0] > 520 || Math.abs(a[2]) > 70) continue; PIRO.chorro(a[0], a[1], a[2] * .8, 0, 1, 0, 38, .1, [1, .84, .5], 1.2, 1.6, 4, 12, .8, 2, 5); } });
        cada(K, 'torre', .7, () => PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'palma', 'destellos']), K.bolaX + 6, 114, (rnd() - .5) * 10, K.bolaX + 30 + (rnd() - .5) * 160, 210 + rnd() * 130, (rnd() - .5) * 200, elige(P), 2.6 + rnd() * 1.6, { c2: elige(P) }));
        cada(K, 'lados', .5, () => { const a = A[Math.floor(rnd() * A.length)]; PIRO.cohete(elige(['peonia', 'crisantemo', 'sauce']), a[0], a[1], a[2], a[0], a[1] + 90 + rnd() * 90, a[2] * 1.5, elige(P), 2.2 + rnd(), { c2: elige(P) }); });
        if (t > 21 && !K.caida) { K.caida = 1; for (let i = 0; i < 5; i++) PIRO.carcasa(elige(['crisantemo', 'doble', 'anillo']), K.bolaX + (rnd() - .5) * 60, 180 + i * 22, (rnd() - .5) * 80, P[i % P.length], 3.6, { t0: UNI.uT.value + i * .14 }); }
      }
    });
