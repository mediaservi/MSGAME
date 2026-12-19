    /* =====================================================================================================
       9 · BARCELONA · Montjuïc. Se llega sobre la avenida, entre las dos Torres Venecianas, con la Font Màgica
       al frente, las Cuatro Columnas y la cascada detrás y el Palau Nacional en lo alto con su abanico de haces.
       El dragón se acerca despacio hacia la fuente, balanceándose, mientras estalla la traca final.
       ===================================================================================================== */
    CIUDAD({
      id: 'bcn', n: { es: 'BARCELONA', en: 'BARCELONA', ca: 'BARCELONA' }, s: 'Bon Any Nou', dur: 48, sem: 97, decorado: true, todoTierra: true, R: 1400, margen: 8, suelo: { especial: [.03, .028, .026], paso: 24 },
      amb: { hor: [.0055, .0055, .009], top: [.001, .0015, .004], nie: [.004, .005, .009, .0002], far: [1, .76, .44], luna: 0, cen: [.008, .008, .01] },
      camino: [[6, 57, 0], [20, 55, 3], [34, 53, -3], [48, 51, 3], [58, 49, 0], [66, 48, -1]],
      paleta: [[1, .82, .3], [.35, .6, 1], [1, .2, .2], [1, 1, .95], [1, .4, .8], [.3, 1, .6], [.7, .4, 1]],
      pasos: [
        K => K.cierra(),
        K => DECORADO(K, 'bcn')],
      show(K, t, dt) {
        const P = this.paleta, fin = t > this.dur - 16, D = K.dec.D;
        cada(K, 'alto', () => fin ? .5 : 1.3, () => { const zz = (rnd() - .5) * 300; PIRO.cohete(elige(['peonia', 'crisantemo', 'doble', 'anillo', 'sauce', 'palma']), D - 40, 20, zz, D - 60 + rnd() * 30, 150 + rnd() * 110, zz + (rnd() - .5) * 60, elige(P), 2.6 + rnd() * 1.4, { c2: elige(P) }); });
      }
    });
