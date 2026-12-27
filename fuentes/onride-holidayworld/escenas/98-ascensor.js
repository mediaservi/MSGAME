  /* ================================================================ EL ASCENSOR DE LEONARDO: jaula de madera con cuerdas, poleas y contrapeso. El viaje empieza (y cada vuelta termina) bajando por él al salón ================================================================ */
  ES.ascensor = X => { const { T, Z, mat, TAU, cl, ss, HALL, FASE, rnd } = X, z = Z.puertas; if (!z) return;
    const AX = HALL.x + 11.5, AZ = HALL.z, ALTO = 9, TOP = 14.3;   /* igual que ASC del motor; TOP = viga de las poleas bajo la bóveda */
    const madera = mat({ tex: 'tablas', color: 0x9a7650, vcol: false, rough: .9 }), vieja = mat({ tex: 'tablas', color: 0x5e4328, vcol: false, rough: .95 }), hierro = mat({ color: 0x2b2622, metal: .55, rough: .55, vcol: false }),
      cuerda = mat({ color: 0xb59a66, rough: 1, vcol: false }), piedra = mat({ tex: 'piedra', color: 0x8a8480, vcol: false }), luzM = mat({ color: 0xffc070, emis: 0xffa648, emisInt: 1.6, vcol: false, basico: true });
    const caja = (g, m, w, h, d, x, y, zz, ry, rz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, zz); if (ry) o.rotation.y = ry; if (rz) o.rotation.z = rz; g.add(o); return o; };
    /* jaula (el origen es el suelo del caldero); v52.8: más ancha para que el caldero y Mevi quepan sin tocar la madera */
    const Q = 2.3, QL = 2 * Q + .3, jaula = new T.Group(); jaula.position.set(AX, ALTO, AZ); z.g.add(jaula);
    caja(jaula, madera, QL, .16, QL, 0, -.08, 0);
    caja(jaula, vieja, QL + .2, .1, .12, 0, -.2, Q), caja(jaula, vieja, QL + .2, .1, .12, 0, -.2, -Q); caja(jaula, vieja, .12, .1, QL + .2, Q, -.2, 0); 
    [[Q, Q], [Q, -Q], [-Q, Q], [-Q, -Q]].forEach(p => { caja(jaula, vieja, .14, 3.1, .14, p[0], 1.55, p[1]); caja(jaula, hierro, .2, .08, .2, p[0], 3.12, p[1]); caja(jaula, hierro, .2, .08, .2, p[0], .1, p[1]); });
    [Q, -Q].forEach(c => { caja(jaula, vieja, 2 * Q, .1, .1, 0, 3.1, c); caja(jaula, vieja, .1, .1, 2 * Q, c, 3.1, 0); caja(jaula, madera, 2 * Q, .08, .08, 0, 1.0, c); if (c > 0) caja(jaula, madera, .08, .08, 2 * Q, c, 1.0, 0); });   /* el lado hacia el salón (−x) queda libre: por ahí sale la olla */
    caja(jaula, vieja, 2 * Q, .06, .06, 0, 1.6, Q, 0, .5); caja(jaula, vieja, 2 * Q, .06, .06, 0, 1.6, Q, 0, -.5);   /* tornapuntas */
    const lamp = new T.Mesh(new T.SphereGeometry(.09, 8, 6), luzM); lamp.position.set(Q, 2.85, Q); jaula.add(lamp);
    /* viga de poleas, ruedas de madera y engranajes */
    const viga = new T.Group(); viga.position.set(AX, TOP, AZ); z.g.add(viga);
    caja(viga, vieja, .5, .5, 7.5, 0, 0, 0); caja(viga, vieja, 5.6, .42, .42, 0, -.02, 0); caja(viga, vieja, .4, 1.4, .4, 0, -.9, 3.5); caja(viga, vieja, .4, 1.4, .4, 0, -.9, -3.5);
    const rueda = (zz, r) => { const g = new T.Group(); g.position.set(0, 0, zz); const aro = new T.Mesh(new T.TorusGeometry(r, .09, 6, 28), vieja); g.add(aro); for (let k = 0; k < 6; k++) { const a = k * TAU / 6, rd = caja(g, madera, r * 2, .1, .12, 0, 0, 0); rd.rotation.z = a; } const cub = new T.Mesh(new T.CylinderGeometry(.16, .16, .3, 10), hierro); cub.rotation.x = Math.PI / 2; g.add(cub);
      for (let k = 0; k < 14; k++) { const a = k * TAU / 14, d = caja(g, vieja, .16, .22, .16, Math.cos(a) * (r + .14), Math.sin(a) * (r + .14), 0); d.rotation.z = a; } g.rotation.y = Math.PI / 2; viga.add(g); return g; };
    const r1 = rueda(2.2, 1.1), r2 = rueda(-2.2, .8);
    /* cuerdas: se estiran cada fotograma entre la jaula (o el contrapeso) y la viga */
    const gC = new T.CylinderGeometry(.035, .035, 1, 6); gC.translate(0, .5, 0);
    const cuer = (x, zz) => { const o = new T.Mesh(gC, cuerda); o.position.set(x, 0, zz); z.g.add(o); return o; };
    const cj = [[Q, Q], [Q, -Q], [-Q, Q], [-Q, -Q]].map(p => ({ o: cuer(AX + p[0], AZ + p[1]), p })); const cp = cuer(AX + 2.9, AZ - 3.5);
    const contra = new T.Group(); contra.position.set(AX + 2.9, 2, AZ - 3.5); z.g.add(contra); const bl = new T.Mesh(new T.BoxGeometry(1, 1.5, 1), piedra); bl.position.y = -.75; contra.add(bl); caja(contra, hierro, 1.08, .1, 1.08, 0, -.1, 0);
    let cy = ALTO, rot = 0, cyPrev = ALTO;
    z.fusU = (z.fusU || []).concat([r1, r2, viga, jaula, contra]);   /* gafas: cada pieza que se mueve de una pieza (la jaula, las ruedas, el contrapeso) se funde en SU espacio y viaja con ella */
    z.ani.push((t, dv) => { const baja = FASE.m === 'libre' && FASE.tipo === 'baja'; if (baja) cy = FASE.y; else if (FASE.m === 'libre' && FASE.tipo === 'llega' && cy < 0.01) cy = Math.max(0, cy); else { cy = Math.min(ALTO, cy + dv * 2.2); if (FASE.m === 'espera' && FASE.t < .1) cy = Math.min(cy, 0); }
      if (!baja && FASE.m === 'espera' && FASE.t > 3) cy = Math.min(ALTO, cy + dv * 2.2);
      jaula.position.y = cy; contra.position.y = 2 + (ALTO - cy); rot += (cy - cyPrev) * -.9; cyPrev = cy; r1.rotation.z = rot; r2.rotation.z = -rot * 1.35;
      cj.forEach(c => { c.o.position.y = cy + 3.15; c.o.scale.y = Math.max(.01, TOP - cy - 3.15); }); cp.position.y = contra.position.y; cp.scale.y = Math.max(.01, TOP - contra.position.y); });
  };
