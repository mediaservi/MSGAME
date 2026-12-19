
    /* =====================================================================================================
       6 · RÍO DE JANEIRO · Copacabana. Se sigue toda la curva de la playa a ras de la orilla, con el gentío vestido
       de blanco a la derecha y la línea de barcazas disparando a la vez a la izquierda, y se sube hacia el Pan de Azúcar.
       ===================================================================================================== */
    CIUDAD({
      id: 'rio', n: { es: 'RÍO DE JANEIRO', en: 'RIO DE JANEIRO', ca: 'RIO DE JANEIRO' }, s: 'Feliz Ano Novo', dur: 34, sem: 61, espejo: true, R: 1400,
      suelo: { especial: [.2, .165, .11] },
      amb: { hor: [.16, .11, .08], top: [.004, .007, .018], nie: [.008, .01, .014, .0005], far: [1, .86, .62], agua: [.004, .016, .024], luna: .7, cen: [.006, .008, .012] },
      camino: [[-990, 170, -540], [-905, 84, -370], [-833, 30, -219], [-680, 16, -20], [-481, 12, 133], [-249, 12, 229], [0, 13, 262], [249, 13, 229], [481, 14, 133], [680, 22, -20], [800, 60, -170], [900, 150, -330], [900, 262, -520]],
      foco: [{ u0: .18, u1: .7, p: [0, 30, 500], k: .16 }, { u0: .76, u1: 1, p: [1120, 250, -420], k: .4 }],
      paleta: [[1, 1, .95], [1, .82, .4], [.3, 1, .5], [1, .9, .2], [.3, .6, 1], [1, .3, .3]],
      pasos: [
        K => {
          const m = K.mas, C = [0, -700], R0 = 1000, pa = K.pa = (a, r) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r], gr = PI / 180;
          m.tierra([[-1400, -1400], [1400, -1400], [1400, 1400], [-1400, 1400]]);
          const disco = []; for (let i = 0; i < 72; i++) disco.push(pa(i / 72 * TAU, R0)); m.agua(disco);
          const arena = []; for (let a = 14; a <= 166; a += 4) arena.push(pa(a * gr, R0 - 4)); for (let a = 166; a >= 14; a -= 4) arena.push(pa(a * gr, R0 + 62)); m.esp(arena, 1);
          const av = []; for (let a = 8; a <= 172; a += 4) av.push(pa(a * gr, R0 + 80)); m.via(av, 24, 1);
          [1150, 1250, 1345].forEach(r => { const v = []; for (let a = 8; a <= 172; a += 4) v.push(pa(a * gr, r)); m.via(v, 12, .8); });
          for (let a = 20; a <= 160; a += 7) m.via([pa(a * gr, R0 + 80), pa(a * gr, 1400)], 10, .8);
          const Gs = [[1120, -420, 300, 95], [1040, -250, 150, 110], [900, 60, 120, 95], [-200, 840, 190, 125], [380, 800, 210, 135], [-650, 1150, 530, 230], [-1260, -200, 330, 150], [-1150, -430, 250, 130], [-1030, -300, 60, 80], [900, 900, 300, 260], [150, 1250, 260, 220]];
          K.mon = (x, zz) => { let h = -7; for (let i = 0; i < Gs.length; i++) { const g = Gs[i], d2 = (x - g[0]) * (x - g[0]) + (zz - g[1]) * (zz - g[1]); h += g[2] * Math.exp(-d2 / (2 * g[3] * g[3])) * (1 + .12 * Math.sin(x * .03 + zz * .021)); } return h; };
          K.monte(-1500, -1500, 1500, 1500, 76, 76, K.mon, hexL(0x0c1610), 1700, (x, zz, y) => y < 150 && y > 4);
        },
        K => {   /* hoteles y bloques de viviendas siguiendo la curva, calle a calle */
          const gr = PI / 180, r = K.r, pa = K.pa, bl = [[.62, .6, .55], [.56, .56, .56], [.64, .58, .5], [.5, .54, .58]];
          [[1112, 34, 60], [1166, 30, 54], [1200, 26, 50], [1284, 28, 60], [1318, 24, 46], [1378, 30, 70]].forEach((f, k) => {
            const paso = 33 / f[0]; for (let a = 16 * gr; a < 164 * gr; a += paso * r(.95, 1.25)) { const p = pa(a, f[0]); if (K.mon(p[0], p[1]) > 5 || Math.abs(p[0]) > 1380 || Math.abs(p[1]) > 1380) continue; if (Math.abs(((a / gr - 20) % 7) - 0) < .45 || Math.abs(((a / gr - 20) % 7) - 7) < .45) continue;
              K.edif(r() < .3 ? 'losa' : 'caja', p[0], p[1], r(24, 30), r(f[1], f[2]) * (k === 0 && r() < .12 ? 1.6 : 1), 22, a + PI / 2, r() < .12 ? 1 : 0, bl[Math.floor(r() * 4)], r(.45, .8), 1); } });
          /* quioscos y farolas blancas del paseo */
          for (let a = 15 * gr; a < 165 * gr; a += 11 / 1066) { const p = pa(a, 1066); K.brillo(p[0], 9, p[1], [1, .97, .88], 3, 0); }
          for (let a = 16 * gr; a < 164 * gr; a += 15 / 1094) { const p = pa(a, 1094); K.brillo(p[0], 8, p[1], [1, .8, .5], 2.4, 0); }
          /* escenarios en la arena */
          const G = K.MON; [50, 90, 128].forEach(ag => { const a = ag * gr, p = pa(a, 1046); G.caja(40, 14, 16, { p: [p[0], 7, p[1]], r: [0, -(a + PI / 2), 0] }, [1, 1, 1], [1.4, 4, 1.6, 0]); for (let i = 0; i < 6; i++) K.haz([p[0], 15, p[1]], [Math.cos(i * 1.1) * .5, 1, Math.sin(i * 1.7) * .5], 260, 7, tonoJS(i / 6), .12, 1 + i * .3); });
        },
        K => {   /* el gentío de blanco sobre la arena, el Cristo iluminado y las barcazas */
          const gr = PI / 180, pa = K.pa, G = K.MON;
          for (let a = 15; a < 165; a += 6) { const pol = [pa(a * gr, 1006), pa((a + 3) * gr, 1006), pa((a + 6) * gr, 1006), pa((a + 6) * gr, 1058), pa((a + 3) * gr, 1058), pa(a * gr, 1058)]; K.gentio(pol, .25, [.95, .95, .92], .8, 0); }
          const cx = -650, cz = 1150, cy = K.mon(cx, cz) - 4, bl = [1, 1, .96], LE = [2.4, 0, 1, 0];
          G.caja(8, 10, 8, { p: [cx, cy + 5, cz] }, hexL(0x8a8a80), [.4, 0, 1, .6]); G.caja(5, 26, 4, { p: [cx, cy + 23, cz] }, bl, LE); G.caja(4, 3.4, 28, { p: [cx, cy + 31, cz] }, bl, LE); G.esf(2.6, { p: [cx, cy + 38.4, cz] }, bl, LE, 12, 10);
          K.brillo(cx, cy + 26, cz, [1, 1, .95], 70, 0);
          K.barcazas = []; for (let a = 150; a >= 34; a -= 14.5) { const p = pa(a * gr, 770); K.barcazas.push(p); PZ.barcaza(K, p[0], p[1]); }
          const r = K.r; for (let i = 0; i < 16; i++) { const a = r(40, 140) * gr, p = pa(a, r(500, 700)); PZ.barco(K, p[0], p[1], r(0, TAU), r(18, 30), hexL(0xe8e8e0)); }
          [[-300, -420, 2.8], [330, -520, .4]].forEach(q => { const x = q[0], zz = q[1]; G.caja(150, 12, 24, { p: [x, 5, zz], r: [0, q[2], 0] }, hexL(0xf0f0ea), [.3, 0, 1, .7]); G.caja(120, 16, 20, { p: [x, 19, zz], r: [0, q[2], 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]); for (let k = -6; k <= 6; k++) K.brillo(x + Math.cos(q[2]) * k * 11, 29, zz - Math.sin(q[2]) * k * 11, [1, .9, .7], 2.4, 0); });
          /* teleférico del Pan de Azúcar: dos cables con luces */
          PZ.hilera(K, [1040, K.mon(1040, -250) + 3, -250], [1120, K.mon(1120, -420) + 3, -420], 24, [1, .9, .7], 1.6, 0);
        },
        K => K.cierra()
      ],
      /* pirotecnia: toda la línea de barcazas dispara a la vez la misma figura; lluvias doradas y cascadas blancas */
      show(K, t, dt) {
        const P = this.paleta, B = K.barcazas;
        cada(K, 'linea', .78, () => { const tipo = elige(['peonia', 'crisantemo', 'sauce', 'doble', 'palma', 'anillo', 'destellos']), c = elige(P), c2 = elige(P), h = 150 + rnd() * 110, k = 2.6 + rnd() * 1.4;
          B.forEach((b, i) => PIRO.cohete(tipo, b[0], 3, b[1], b[0], h + (i % 2) * 26, b[1], c, k, { c2, t0: i * .035, mudo: i % 3 > 0 })); });
        cada(K, 'bajo', .12, () => { const b = elige(B); PIRO.chorro(b[0], 3, b[1], (rnd() - .5) * .5, 1, (rnd() - .5) * .5, 62, .1, rnd() < .5 ? [1, .82, .45] : [1, 1, .95], 1.3, 2, 4, 10, .7, 2, 5); });
        cada(K, 'cerro', 1.6, () => PIRO.carcasa(elige(['sauce', 'crisantemo']), 1120, 380 + rnd() * 40, -420, elige(P), 3.4, { c2: [1, .9, .6] }));
      }
    });
