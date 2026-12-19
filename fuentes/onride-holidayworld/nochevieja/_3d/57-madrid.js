
    /* =====================================================================================================
       8 · MADRID · Puerta del Sol. Se llega sobre los tejados, se baja a la plaza abarrotada y el dragón se queda casi
       quieto frente al reloj de la Real Casa de Correos mientras suenan las doce campanadas, cada una con su salva.
       ===================================================================================================== */
    CIUDAD({
      id: 'mad', n: { es: 'MADRID', en: 'MADRID', ca: 'MADRID' }, s: '¡Feliz Año Nuevo!', dur: 46, sem: 83, todoTierra: true, R: 1400, margen: 8,
      suelo: { especial: [.1, .085, .07], paso: 22 },
      amb: { hor: [.2, .12, .07], top: [.005, .006, .016], nie: [.012, .009, .009, .0007], far: [1, .74, .42], luna: .5, cen: [.008, .007, .006] },
      camino: [[760, 170, -420], [540, 110, -300], [330, 62, -190], [170, 42, -112], [72, 31, -64], [14, 26, -38], [-2, 24.5, -16], [-6, 24, 0], [-40, 27, 5], [-110, 38, -4], [-240, 80, 10], [-420, 150, 60], [-600, 220, 160]],
      paradas: { i0: 5, i1: 7, k0: .28, k1: .84 }, camp: { t0: 13.6, paso: 2, n: 12 },
      foco: [{ u0: .2, u1: .62, p: [0, 31, 46], k: .85 }],
      paleta: [[1, .2, .15], [1, .82, .3], [1, 1, .95], [.3, 1, .5], [1, .4, .8], [.35, .6, 1]],
      pasos: [
        K => {
          const m = K.mas, el = K.el = (th, da, db) => [Math.cos(th) * (105 + (da || 0)), 40 + Math.sin(th) * (72 + (db === undefined ? da || 0 : db))];
          const pl = []; for (let i = 0; i <= 32; i++) pl.push(el(PI + i / 32 * PI, 2)); K.plaza = pl; m.esp(pl, .9);
          K.calles = [188, 214, 240, 268, 296, 322, 350].map(g => g * PI / 180);
          K.calles.forEach((th, i) => { const a = el(th, 0), b = [a[0] + Math.cos(th) * 900, a[1] + Math.sin(th) * 900 * (i === 0 || i === 6 ? .25 : 1)]; m.via([a, b], i === 5 ? 22 : 12, 1); });
          m.via([[-1400, 96], [1400, 96]], 10, 1); m.via([[-66, 40], [-66, 900]], 9, 1); m.via([[66, 40], [66, 900]], 9, 1);
        },
        K => {   /* caserío del viejo Madrid: manzanas prietas de cinco plantas con mansardas */
          const cre = [[.62, .54, .42], [.66, .6, .5], [.58, .48, .4], [.6, .56, .5], [.68, .56, .44]];
          K.barrio({ x: 0, z: 0, w: 2700, d: 2700, manzana: [44, 38], calle: 9, tintes: cre, enc: .6, brillo: .7, h: (x, zz, r) => 19 + 9 * r(), est: (h, r) => r() < .85 ? 2 : 0, tipos: ['man', 'man', 'caja', 'losa'],
            veta: (x, zz) => (zz < 46 && Math.pow(x / 156, 2) + Math.pow((zz - 40) / 124, 2) < 1) || (Math.abs(x) < 118 && zz > 30 && zz < 100) });
          /* el anillo de fachadas iguales que cierra la plaza */
          const el = K.el, n = 15; for (let i = 0; i < n; i++) { const th = PI + (i + .5) / n * PI; if (K.calles.some(c => Math.abs(c - th) < .058)) continue; const p = el(th, 17), tg = Math.atan2(Math.cos(th) * 72, -Math.sin(th) * 105);
            K.edif('man', p[0], p[1], 21, 27, 30, tg, 2, cre[i % 5], .78, 1); }
          [-1, 1].forEach(s => { K.edif('man', s * 92, 62, 40, 26, 40, 0, 2, cre[1], .75, 1); K.edif('man', s * 142, 60, 46, 25, 44, 0, 2, cre[3], .7, 1); });
        },
        K => {   /* Real Casa de Correos: ladrillo y piedra, frontón, torre del reloj con templete y bola */
          const G = K.MON, lad = hexL(0xd89a80), pie = hexL(0xf0e2c8), LF = [.95, 1, 3.3, .85], LP = [.05, 0, 1, 1];
          G.caja(112, 21, 44, { p: [0, 10.5, 62] }, lad, LF); G.caja(114, 1.4, 46, { p: [0, 21.6, 62] }, pie, LP); G.caja(114, 1, 45.4, { p: [0, 7.2, 62] }, pie, LP);
          G.caja(108, 4, 40, { p: [0, 24, 62] }, hexL(0x4a4a50), [0, 0, 1, .3]);
          [-56, -28, 28, 56].forEach(x => G.caja(2.2, 21, 1.2, { p: [x, 10.5, 39.6] }, pie, LP));
          G.caja(27, 24.5, 5, { p: [0, 12.25, 38.4] }, pie, [.9, 1, 3.3, 1]);
          { const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute([-14.5, 24.5, 35.8, 14.5, 24.5, 35.8, 0, 30, 35.8, -14.5, 24.5, 35.8, 0, 30, 35.8, 0, 30, 41, -14.5, 24.5, 35.8, 0, 30, 41, -14.5, 24.5, 41, 14.5, 24.5, 35.8, 14.5, 24.5, 41, 0, 30, 41, 14.5, 24.5, 35.8, 0, 30, 41, 0, 30, 35.8], 3)); gg.computeVertexNormals(); K.MON2.pon(gg, null, pie, LP); }
          /* balcón corrido con colgaduras y la puerta */
          G.caja(22, .5, 1.6, { p: [0, 8.2, 35.2] }, hexL(0x2a2a2a), [0, 0, 1, .5]); G.caja(4.4, 6.4, .6, { p: [0, 3.2, 35.8] }, hexL(0x3a2414), [0, 0, 1, .7]); G.caja(18, 1.6, .2, { p: [0, 7.2, 34.5] }, hexL(0xc01818), [.25, 0, 1, .9]);
          /* torre del reloj */
          const tz = 47, ty = 26;
          G.caja(8.6, 10, 8.6, { p: [0, ty + 5, tz] }, pie, LP); G.caja(9.6, .8, 9.6, { p: [0, ty + 10.2, tz] }, pie, LP);
          for (let i = 0; i < 4; i++) { const a = i * PI / 2 - PI / 2, cx = Math.cos(a) * 4.42, cz = tz + Math.sin(a) * 4.42;
            G.cil(2.5, 2.5, .25, 40, { p: [cx, ty + 5.4, cz], r: [0, -a, PI / 2] }, hexL(0xfff8e0), [2.8, 0, 1, 0]); G.toro(2.62, .2, { p: [cx, ty + 5.4, cz], r: [0, -a + PI / 2, 0] }, hexL(0x2a2a2a), [0, 0, 1, .4], 6, 40);
            for (let k = 0; k < 12; k++) { const h = k / 12 * TAU, lx = Math.sin(h) * 2.1; G.caja(.12, .5, .12, { p: [cx + Math.cos(a) * .16 - Math.sin(a) * lx, ty + 5.4 + Math.cos(h) * 2.1, cz + Math.sin(a) * .16 + Math.cos(a) * lx], r: [0, -a + PI / 2, -h] }, hexL(0x101010), [0, 0, 1, 0]); }
            G.caja(.2, 2.2, .12, { p: [cx + Math.cos(a) * .22, ty + 6.5, cz + Math.sin(a) * .22], r: [0, -a + PI / 2, 0] }, hexL(0x101010), [0, 0, 1, 0]); G.caja(.3, 1.5, .12, { p: [cx + Math.cos(a) * .28, ty + 6.15, cz + Math.sin(a) * .28], r: [0, -a + PI / 2, 0] }, hexL(0x101010), [0, 0, 1, 0]); }
          K.brillo(0, ty + 5.4, tz - 5.4, [1, .95, .8], 9, 0);
          for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; G.cil(.3, .3, 4.4, 8, { p: [Math.cos(a) * 3, ty + 12.8, tz + Math.sin(a) * 3] }, pie, LP); }
          G.cil(.9, .9, 3.6, 12, { p: [0, ty + 12.4, tz] }, hexL(0x6a5a30), [.6, 0, 1, .8]);   /* la campana */
          G.cil(3.5, 3.5, .5, 20, { p: [0, ty + 15.2, tz] }, pie, LP); G.esf(3.2, { p: [0, ty + 15.4, tz], s: [1, .9, 1] }, hexL(0x56606a), [0, 0, 1, .7], 20, 10);
          G.cil(.12, .16, 7, 6, { p: [0, ty + 21.5, tz] }, hexL(0xd8c070), [.5, 0, 1, .8]);
          const Bg = Geo(); Bg.esf(.95, null, hexL(0xffd870), [1.6, 0, 1, .6], 16, 12); const bola = K.suelta(Bg); K.vivo(t => { const tl = t - K.def.t0; bola.position.set(0, ty + mz(24.4, 19.2, ss(4, 13.4, tl)), tz); });
          K.brillo(0, ty + 13, tz, [1, .8, .5], 10, 0);
          [-1, 1].forEach(s => { G.cil(.08, .1, 9, 6, { p: [s * 9, 30, 37.4] }, hexL(0xd0d0d0), [0, 0, 1, .7]); K.MON2.caja(3.4, 2.1, .05, { p: [s * 9 + 1.8, 33.2, 37.4] }, s < 0 ? hexL(0xc01818) : hexL(0xc02020), [.3, 0, 1, .9]); });
          K.reloj0 = [0, ty + 5.4, tz];
        },
        K => {   /* la plaza: gentío, estatua ecuestre, árbol de luces, farolas y guirnaldas en las calles */
          const G = K.MON, el = K.el, pol = []; for (let i = 0; i <= 28; i++) pol.push(el(PI + i / 28 * PI, -3)); K.gentio(pol, .3, [.85, .78, .72], .8, 1);
          /* estatua ecuestre de bronce sobre pedestal de piedra */
          const ex = 40, ez = 4, br = hexL(0x3a4a40), LB = [0, 0, 1, .7];
          G.caja(3.2, 6.6, 5.4, { p: [ex, 3.3, ez] }, hexL(0xd8d0c0), [0, 0, 1, .9]); G.caja(4, .5, 6.2, { p: [ex, 6.8, ez] }, hexL(0xd8d0c0), [0, 0, 1, .9]);
          G.esf(1, { p: [ex, 9.5, ez], s: [.75, .95, 2] }, br, LB, 16, 12); G.esf(1, { p: [ex, 10.8, ez - 2.1], s: [.4, 1, .55], r: [-.5, 0, 0] }, br, LB, 12, 10); G.esf(1, { p: [ex, 11.5, ez - 2.75], s: [.33, .42, .8], r: [.5, 0, 0] }, br, LB, 12, 10);
          [[-.45, 1.3], [.45, 1.3], [-.45, -1.3], [.45, -1.3]].forEach((q, i) => G.cil(.16, .13, 2.5, 8, { p: [ex + q[0], 8.1, ez + q[1]], r: [i === 2 ? .5 : 0, 0, 0] }, br, LB));
          G.esf(1, { p: [ex, 11.3, ez + .1], s: [.42, .95, .45] }, br, LB, 12, 10); G.esf(.34, { p: [ex, 12.6, ez] }, br, LB, 10, 8); G.cil(.12, .1, 1.7, 6, { p: [ex + .75, 11.4, ez - .4], r: [-1, 0, -.5] }, br, LB); G.tubo([[ex, 10.2, ez + 1.9], [ex, 9.6, ez + 2.5], [ex, 8.4, ez + 2.6]], .14, 8, 6, null, br, LB);
          /* árbol de luces */
          const ax = -58, az = -34; G.cono(7.5, 30, 28, { p: [ax, 16, az] }, hexL(0xffd27a), [2.1, 5, .7, 0]); G.cil(.5, .7, 1.2, 8, { p: [ax, .6, az] }, hexL(0x3a2a1a), [0, 0, 1, .5]); G.esf(1.2, { p: [ax, 32, az] }, [1, 1, .9], [2.6, 0, 1, 0], 10, 8); K.brillo(ax, 32, az, [1, .95, .7], 12, .4); K.brillo(ax, 14, az, [1, .8, .4], 40, 0);
          /* farolas fernandinas alrededor y guirnaldas de calle a calle */
          for (let i = 0; i <= 30; i++) { const p = el(PI + i / 30 * PI, -5); G.cil(.1, .16, 5.4, 6, { p: [p[0], 2.7, p[1]] }, hexL(0x1a1a1a), [0, 0, 1, .4]); K.brillo(p[0], 5.8, p[1], [1, .86, .6], 2.6, 0); }
          for (let x = -100; x <= 100; x += 10) K.brillo(x, 5.8, 33.4, [1, .86, .6], 2.6, 0);
          K.calles.forEach((th, i) => { for (let d = 24; d < 330; d += 26) { const c = el(th, d, d), tx = -Math.sin(th), tz2 = Math.cos(th); PZ.hilera(K, [c[0] - tx * 6, 15, c[1] - tz2 * 6], [c[0] + tx * 6, 15, c[1] + tz2 * 6], 8, k => [1, .85 - .3 * Math.abs(k - .5), .4 + .6 * Math.abs(k - .5)], 1.1, .5); } });
          /* rótulo luminoso en una azotea (sin letras): marco de neón */
          const p = el(296 * PI / 180, 17); G.caja(15, 7.5, .5, { p: [p[0] - 14, 32.5, p[1] + 6], r: [0, .9, 0] }, [1, 1, 1], [1.5, 5, .55, 0]);
        },
        K => K.cierra()
      ],
      /* pirotecnia: una salva enorme detrás de la Casa de Correos con cada campanada; entre ellas, surtidores en la cornisa */
      show(K, t, dt) {
        const P = this.paleta, q = this.camp, S = SN(), kq = Math.floor((t - q.t0) / q.paso);
        if (kq >= 0 && kq < q.n && K.kc !== kq) { K.kc = kq; z._camp = kq + 1; if (S && S.campanaD) S.campanaD(196, 1.5, 0);
          const c = P[kq % P.length], x = (kq % 2 ? 1 : -1) * (20 + 14 * (kq % 3)); PIRO.carcasa(elige(['crisantemo', 'peonia', 'doble', 'palma']), x, 118 + (kq % 3) * 18, 150, c, 4, { c2: P[(kq + 2) % P.length] });
          [-1, 1].forEach(s => PIRO.cohete('peonia', s * 60, 24, 84, s * (90 + kq * 4), 96 + rnd() * 30, 130, P[(kq + 1) % P.length], 2, { tv: .5, mudo: true }));
          if (kq === q.n - 1) for (let i = 0; i < 9; i++) PIRO.carcasa(elige(['crisantemo', 'sauce', 'doble', 'anillo', 'corazon']), (rnd() - .5) * 240, 110 + rnd() * 110, 120 + rnd() * 120, P[i % P.length], 3.6, { t0: UNI.uT.value + .5 + i * .22, c2: elige(P) }); }
        cada(K, 'cornisa', .09, () => { const x = (rnd() - .5) * 104; PIRO.chorro(x, 26, 80, 0, 1, .15, 30, .1, [1, .82, .45], 1.1, 1.5, 3, 12, .8, 2, 4); });
        if (t > q.t0 + q.n * q.paso + .6 || t < q.t0 - 1) cada(K, 'libre', .42, () => { const a = rnd() * TAU, d = 150 + rnd() * 320; PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'destellos']), Math.cos(a) * d, 26, 40 + Math.sin(a) * d, Math.cos(a) * d, 130 + rnd() * 130, 40 + Math.sin(a) * d, elige(P), 2.6 + rnd() * 1.6, { c2: elige(P) }); });
      }
    });
