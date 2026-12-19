    /* =====================================================================================================
       1–8 · LAS OCHO CIUDADES EN DECORADO. Cada una es su imagen proyectada sobre volúmenes sencillos (suelo,
       telón redondo, cajas, muros y recortes: 34-decorado-datos.js y 35-decorado.js). El dragón entra junto al
       punto de vista de la imagen y avanza despacio, balanceándose, mientras los fuegos vivos estallan delante
       del telón. En Madrid suenan las doce campanadas, cada una con su salva.
       ===================================================================================================== */
    const NV_TIPOS = ['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'palma', 'destellos'];
    const NV_SHOW = function (K, t, dt) {
      const P = this.paleta, f = this.fu, fin = t > this.dur - 9;
      cada(K, 'alto', () => fin ? f.cad * .45 : f.cad, () => { const a = (rnd() - .5) * f.ab, d = f.d0 + rnd() * (f.d1 - f.d0), x = Math.cos(a) * d, zz = Math.sin(a) * d;
        PIRO.cohete(elige(NV_TIPOS), x, f.y0, zz, x + (rnd() - .5) * 30, f.y1 + rnd() * f.dy, zz + (rnd() - .5) * 30, elige(P), f.k * (.8 + rnd() * .5), { c2: elige(P) }); });
    };
    const NV_DEC = o => CIUDAD(Object.assign({ decorado: true, todoTierra: true, R: 1400, margen: 8, suelo: { especial: [.03, .028, .026], paso: 24 }, pasos: [K => K.cierra(), K => DECORADO(K, o.id)], show: NV_SHOW }, o));
    const NV_AMB = (hor, far) => ({ hor: hor.map(v => v * .45), top: [.001, .0015, .004], nie: [.004, .005, .009, .0002], far, luna: 0, cen: [.008, .008, .01] });

    NV_DEC({ id: 'hk', n: { es: 'HONG KONG', en: 'HONG KONG', ca: 'HONG KONG' }, s: 'Sun nin faai lok', dur: 34, sem: 11, amb: NV_AMB([.014, .012, .022], [1, .66, .34]),
      camino: [[4, 27, 0], [30, 26, 4], [58, 24.5, -4], [86, 23, 3], [112, 22, 0], [130, 21.5, -1]],
      paleta: [[1, .2, .15], [1, .82, .3], [1, 1, .95], [1, .4, .8], [.35, .6, 1], [.3, 1, .6]], fu: { cad: 1.1, ab: 1.5, d0: 420, d1: 760, y0: 4, y1: 150, dy: 150, k: 4.2 } });

    NV_DEC({ id: 'syd', n: { es: 'SÍDNEY', en: 'SYDNEY', ca: 'SYDNEY' }, s: 'Happy New Year', dur: 38, sem: 23, amb: NV_AMB([.014, .012, .022], [1, .7, .4]),
      camino: [[4, 27, 0], [28, 26.5, -3], [56, 26, -1], [80, 25.5, -6], [100, 25, -10], [112, 25, -12]],
      paleta: [[1, .82, .3], [1, 1, .95], [.35, .6, 1], [1, .4, .8], [.3, 1, .6], [1, .3, .2]], fu: { cad: 1.1, ab: 1.4, d0: 420, d1: 760, y0: 4, y1: 170, dy: 150, k: 4.2 } });

    NV_DEC({ id: 'tok', n: { es: 'TOKIO', en: 'TOKYO', ca: 'TÒQUIO' }, s: 'Akemashite omedetō', dur: 34, sem: 31, amb: NV_AMB([.016, .01, .024], [1, .66, .5]),
      camino: [[4, 27, 0], [30, 26, -4], [58, 25, 4], [86, 24, -3], [112, 23, 0], [130, 22.5, 1]],
      paleta: [[1, .4, .8], [.7, .4, 1], [1, 1, .95], [.35, .6, 1], [1, .82, .3], [1, .2, .3]], fu: { cad: 1.1, ab: 1.5, d0: 480, d1: 900, y0: 4, y1: 170, dy: 170, k: 4.8 } });

    NV_DEC({ id: 'dub', n: { es: 'DUBÁI', en: 'DUBAI', ca: 'DUBAI' }, s: 'Sana saeida', dur: 36, sem: 43, amb: NV_AMB([.016, .013, .014], [1, .72, .36]),
      camino: [[4, 63, 0], [24, 62, 3], [46, 60.5, -3], [68, 59, 3], [88, 58, 0], [102, 57.5, -1]],
      paleta: [[1, .82, .3], [1, 1, .95], [1, .55, .2], [.35, .6, 1], [.3, 1, .6], [1, .3, .7]], fu: { cad: 1.1, ab: 1.5, d0: 430, d1: 800, y0: 20, y1: 210, dy: 190, k: 4.6 } });

    NV_DEC({ id: 'lon', n: { es: 'LONDRES', en: 'LONDON', ca: 'LONDRES' }, s: 'Happy New Year', dur: 34, sem: 53, amb: NV_AMB([.014, .012, .016], [1, .68, .36]),
      camino: [[4, 46, 0], [28, 45, 4], [54, 43.5, -4], [80, 42, 3], [104, 41, 0], [120, 40.5, -1]],
      paleta: [[1, .2, .15], [1, 1, .95], [.3, .45, 1], [1, .82, .3], [1, .4, .8], [.3, 1, .6]], fu: { cad: 1.1, ab: 1.5, d0: 430, d1: 780, y0: 4, y1: 180, dy: 160, k: 4.4 } });

    NV_DEC({ id: 'rio', n: { es: 'RÍO DE JANEIRO', en: 'RIO DE JANEIRO', ca: 'RIO DE JANEIRO' }, s: 'Feliz Ano Novo', dur: 34, sem: 61, amb: NV_AMB([.013, .013, .018], [1, .86, .62]),
      camino: [[4, 43, 0], [22, 42.5, 3], [42, 42, -3], [60, 41.5, 2], [76, 41, 0], [88, 41, -1]],
      paleta: [[1, .82, .3], [.3, 1, .5], [1, 1, .95], [.35, .6, 1], [1, .4, .8], [1, .5, .2]], fu: { cad: 1.1, ab: 1.4, d0: 430, d1: 780, y0: 6, y1: 180, dy: 160, k: 4.4 } });

    NV_DEC({ id: 'nyc', n: { es: 'NUEVA YORK', en: 'NEW YORK', ca: 'NOVA YORK' }, s: 'Happy New Year', dur: 32, sem: 71, amb: NV_AMB([.016, .012, .02], [1, .86, .74]),
      camino: [[2, 12, 0], [5, 13.4, .8], [8, 15, -.8], [11, 16.8, .6], [14, 18.4, 0], [16, 19.4, -.3]],
      paleta: [[1, 1, .95], [1, .82, .3], [.35, .6, 1], [1, .3, .25], [1, .4, .8], [.7, .4, 1]], fu: { cad: 1.2, ab: .5, d0: 260, d1: 520, y0: 60, y1: 190, dy: 120, k: 3.6 } });

    NV_DEC({ id: 'mad', n: { es: 'MADRID', en: 'MADRID', ca: 'MADRID' }, s: '¡Feliz Año Nuevo!', dur: 46, sem: 83, amb: NV_AMB([.016, .012, .012], [1, .74, .42]),
      camino: [[3, 26, 0], [9, 25.8, 1.5], [16, 25.5, -1.5], [23, 25.2, 1.2], [29, 25, 0], [34, 25, -.5]],
      camp: { t0: 13.6, paso: 2, n: 12 },
      paleta: [[1, .2, .15], [1, .82, .3], [1, 1, .95], [.3, 1, .5], [1, .4, .8], [.35, .6, 1]],
      /* una salva sobre la plaza con cada campanada; antes y después, cohetes sueltos */
      show(K, t, dt) {
        const P = this.paleta, q = this.camp, S = SN(), D = K.dec.D, kq = Math.floor((t - q.t0) / q.paso);
        if (kq >= 0 && kq < q.n && K.kc !== kq) { K.kc = kq; z._camp = kq + 1; if (S && S.campanaD) S.campanaD(196, 1.5, 0);
          const c = P[kq % P.length], zz = (kq % 2 ? 1 : -1) * (14 + 10 * (kq % 3)); PIRO.carcasa(elige(['crisantemo', 'peonia', 'doble', 'palma']), D - 22, 62 + (kq % 3) * 10, zz, c, 2.6, { c2: P[(kq + 2) % P.length] });
          [-1, 1].forEach(s => PIRO.cohete('peonia', D - 30, 30, s * 40, D - 26, 58 + rnd() * 16, s * (52 + kq * 2), P[(kq + 1) % P.length], 1.5, { tv: .5, mudo: true }));
          if (kq === q.n - 1) for (let i = 0; i < 9; i++) PIRO.carcasa(elige(['crisantemo', 'sauce', 'doble', 'anillo', 'corazon']), D - 30 + rnd() * 16, 56 + rnd() * 50, (rnd() - .5) * 150, P[i % P.length], 2.4, { t0: UNI.uT.value + .5 + i * .22, c2: elige(P) }); }
        if (t > q.t0 + q.n * q.paso + .6 || t < q.t0 - 1) cada(K, 'libre', .6, () => { const zz = (rnd() - .5) * 170; PIRO.cohete(elige(NV_TIPOS), D - 30, 30, zz, D - 26, 58 + rnd() * 46, zz + (rnd() - .5) * 20, elige(P), 1.8 + rnd() * .9, { c2: elige(P) }); });
      }
    });
