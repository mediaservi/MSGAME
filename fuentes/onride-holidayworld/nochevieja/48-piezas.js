
    /* =====================================================================================================
       PIEZAS COMUNES · norias, barcos, puentes colgantes y celosías que usan varias ciudades.
       ===================================================================================================== */
    const PZ = {
      /* noria: soportes fijos y rueda que gira (eje a lo largo de ry) */
      noria(K, x, zz, R, ry, c1, c2, vel, nc) {
        const G = K.MON, co = Math.cos(ry), si = Math.sin(ry), at = (lx, y, lz) => [x + lx * co + lz * si, y, zz - lx * si + lz * co];
        [-1, 1].forEach(s => [-1, 1].forEach(t => G.tubo([at(t * R * .5, 0, s * R * .16), at(0, R + 4, s * R * .05)], R * .022, 1, 6, null, hexL(0xe8f0ff), [.9, 0, 1, .4])));
        const W = Geo(), n = nc || 24; W.toro(R, R * .014, null, c1, [2.2, 5, 1.6, 0], 6, 72); W.toro(R * .93, R * .01, null, c2, [2, 0, 1, 0], 6, 72); W.cil(R * .05, R * .05, R * .12, 12, { r: [PI / 2, 0, 0] }, c1, [1.6, 0, 1, 0]);
        for (let i = 0; i < n; i++) { const a = i / n * TAU; W.caja(R * .008, R, R * .008, { p: [Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0], r: [0, 0, a - PI / 2] }, c1, [1.5, 5, 1.2, 0]);
          W.esf(R * .026, { p: [Math.cos(a) * R * 1.035, Math.sin(a) * R * 1.035, 0], s: [1.5, 1, 1] }, hexL(0xcfe4ff), [1.1, 0, 1, 0], 10, 8); }
        const m = K.suelta(W, true); m.position.set(x, R + 4, zz); m.rotation.y = -ry; K.vivo(t => { m.rotation.z = t * (vel || .06); });
        return { x, y: R + 4, z: zz, R, co, si };
      },
      /* barco de paseo iluminado */
      barco(K, x, zz, ry, L, casco, guirnalda) {
        const G = K.MON, co = Math.cos(ry), si = Math.sin(ry), at = (lx, y, lz) => [x + lx * co + lz * si, y, zz - lx * si + lz * co];
        G.caja(L, 2.4, L * .24, { p: at(0, .8, 0), r: [0, ry, 0] }, casco || hexL(0x1c2a3a), [0, 0, 1, .5]);
        G.caja(L * .8, 2.6, L * .2, { p: at(0, 3.2, 0), r: [0, ry, 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]);
        G.caja(L * .5, 2.2, L * .17, { p: at(-L * .05, 5.6, 0), r: [0, ry, 0] }, hexL(0xfff4dc), [1.5, 1, 1.5, .5]);
        for (let k = -3; k <= 3; k++) K.brillo(...at(k * L / 7, 7.4, 0), guirnalda || tonoJS(K.r()), 1.5, .3);
      },
      /* barcaza de fuegos con sus morteros y luces de posición */
      barcaza(K, x, zz) {
        const G = K.MON; G.caja(34, 2.2, 11, { p: [x, .9, zz] }, hexL(0x2a3038), [0, 0, 1, .3]);
        for (let i = -3; i <= 3; i++) G.cil(.6, .6, 2.2, 8, { p: [x + i * 4, 3, zz] }, hexL(0x3a3a3a), [0, 0, 1, .4]);
        K.brillo(x - 16, 3, zz, [1, .2, .1], 2, .6); K.brillo(x + 16, 3, zz, [.2, 1, .3], 2, .6);
      },
      /* celosía entre dos cordones: lista de puntos a[] y b[] (misma longitud) unidos con montantes y diagonales */
      celosia(G, a, b, r, c, l) {
        for (let i = 0; i < a.length; i++) { G.tubo([a[i], b[i]], r * .8, 1, 5, null, c, l);
          if (i) { G.tubo([a[i - 1], a[i]], r, 1, 5, null, c, l); G.tubo([b[i - 1], b[i]], r, 1, 5, null, c, l); G.tubo([i % 2 ? a[i - 1] : b[i - 1], i % 2 ? b[i] : a[i]], r * .7, 1, 5, null, c, l); } }
      },
      /* hilera de puntos de luz entre dos puntos */
      hilera(K, p, q, n, c, tam, parp) { for (let i = 0; i <= n; i++) { const k = i / n; K.brillo(mz(p[0], q[0], k), mz(p[1], q[1], k), mz(p[2], q[2], k), typeof c === 'function' ? c(k, i) : c, tam, parp || 0); } }
    };
