
    /* =====================================================================================================
       EL VUELO · coloca al viajero en cada instante, activa la ciudad que toca y mueve todo lo demás.
       ===================================================================================================== */
    const ruta = z.ruta = {
      T: DUR, TA: T_EMB, DEFS,
      pon(F, t) {
        const f = LOC; this.loc(f, t, F.t);
        F.x = f.x + OFS.x; F.y = f.y + OFS.y; F.z = f.z + OFS.z; F.h = f.h; F.p = f.p; F.v = f.v; F.u = f.u; F.ciu = f.ciu; F.resto = Math.max(0, DUR - t);
      },
      loc(f, t, tF) {
        if (t < T_EMB) { EMBARQUE.pon(f, t); f.ciu = 0; f.u = 0; return; }
        const i = cualEs(t), d = DEFS[i], tl = t - d.t0, u = uDe(d, tl);
        d.curva.getPointAt(u, PA); d.curva.getPointAt(Math.min(1, u + 18 / d.largo), PB);
        if (u > .985) { d.curva.getTangentAt(1, PB); PB.multiplyScalar(18).add(PA); }
        let dx = PB.x - PA.x, dy = PB.y - PA.y, dz = PB.z - PA.z;
        /* la mirada se inclina hacia el monumento de cada tramo */
        for (let k = 0; d.foco && k < d.foco.length; k++) { const q = d.foco[k], w = ss(q.u0, q.u0 + .06, u) * (1 - ss(q.u1 - .06, q.u1, u)) * q.k;
          if (w > 0) { const fx = q.p[0] - PA.x, fy = q.sube ? 30 : q.p[1] - PA.y, fz = q.p[2] - PA.z, fl = Math.hypot(fx, fy, fz) || 1, l = Math.hypot(dx, dy, dz) || 1;
            dx = dx / l * (1 - w) + fx / fl * w; dy = dy / l * (1 - w) + fy / fl * w; dz = dz / l * (1 - w) + fz / fl * w; } }
        const hh = Math.atan2(dz, dx), pp = Math.atan2(dy, Math.hypot(dx, dz)) * .75, salto = f._ci !== i;
        f.x = PA.x; f.y = PA.y; f.z = PA.z;
        f.h = salto ? hh : f.h + Math.atan2(Math.sin(hh - f.h), Math.cos(hh - f.h)) * .1;
        f.p = salto ? pp : f.p + (pp - f.p) * .1; f._ci = i;
        f.v = (uDe(d, tl + .1) - u) * d.largo / .1; f.u = u; f.ciu = i;
      }
    };

    /* ---------- ciudades: se construyen por pasos (uno por fotograma) y solo viven la actual y la siguiente ---------- */
    const VIVAS = {};
    const prepara = (i, yaMismo) => {
      const d = DEFS[i]; if (!d) return null; let v = VIVAS[i];
      if (!v) { v = VIVAS[i] = { K: nuevaCiudad(d), paso: 0, lista: false, t0tira: tira.length }; }
      while (!v.lista) { d.pasos[v.paso++](v.K); if (v.paso >= d.pasos.length) v.lista = true; if (!yaMismo) break; }
      return v;
    };
    const libera = i => { const v = VIVAS[i]; if (!v) return; delete VIVAS[i]; if (v.K.alSoltar) v.K.alSoltar();
      v.K.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.uniforms && o.material.uniforms.uMas && o.material.uniforms.uMas.value) o.material.uniforms.uMas.value.dispose(); });
      z.g.remove(v.K.g); };
    let activa = -1;
    const activar = i => {
      if (activa === i) return; const v = prepara(i, true), d = DEFS[i], a = d.amb;
      Object.keys(VIVAS).forEach(k => { VIVAS[k].K.g.visible = +k === i; if (+k !== i && +k !== i + 1) libera(+k); });
      UNI.uHor.value.fromArray(a.hor); UNI.uTop.value.fromArray(a.top); UNI.uNie.value.fromArray(a.nie); UNI.uFar.value.fromArray(a.far); UNI.uAgua.value.fromArray(a.agua || [.004, .012, .03]); UNI.uCen.value.fromArray(a.cen || [.004, .005, .008]);
      MAT_CIELO.uniforms.uLuna.value = a.luna === undefined ? 1 : a.luna;
      PIRO.limpia(); HUMO.limpia(); apagaLuces(); activa = i; v.K.reloj = {};
      DRAGON.salta();
    };

    /* ---------- rótulo con el nombre de la ciudad, pegado a la cabeza del viajero ---------- */
    const TXT = { med: { es: 'Medianoche', en: 'Midnight', ca: 'Mitjanit' }, camp: { es: 'campanadas', en: 'chimes', ca: 'campanades' },
      fin: { es: '★ Feliz Año Nuevo ★', en: '★ Happy New Year ★', ca: '★ Bon Any Nou ★' } };
    const rot = (() => {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const tx = new T.CanvasTexture(cv); tx.encoding = T.sRGBEncoding; tira.push(tx);
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
      m.renderOrder = 998; m.visible = false; m.frustumCulled = false; m.scale.set(2.5, .625, 1); m.position.set(0, 1.2, -2.4); C.add(m);
      return { cv, tx, m, k: '' };
    })();
    const pintaRot = (d, a, ex) => {
      const L = IDI(), k = d.id + L + (ex || '');
      if (rot.k !== k) {
        rot.k = k; const x = rot.cv.getContext('2d'); x.clearRect(0, 0, 1024, 256);
        x.fillStyle = 'rgba(8,10,26,.72)'; x.beginPath(); x.roundRect ? x.roundRect(60, 20, 904, 216, 36) : x.rect(60, 20, 904, 216); x.fill();
        x.strokeStyle = '#e8c060'; x.lineWidth = 4; x.stroke(); x.textAlign = 'center';
        x.fillStyle = '#ffe9a8'; x.font = 'bold 70px Georgia,serif'; x.fillText(d.n[L] || d.n.es, 512, 96);
        let st = TXT.med[L] + '  ·  ' + d.s, fs = 44; do { x.font = 'italic ' + fs + 'px Georgia,serif'; fs -= 2; } while (x.measureText(st).width > 840 && fs > 28);
        x.fillStyle = '#ffffff'; x.fillText(st, 512, 152);
        if (ex) { x.fillStyle = '#ffd96a'; x.font = 'bold 46px Georgia,serif'; x.fillText(ex, 512, 212); }
        rot.tx.needsUpdate = true;
      }
      rot.m.material.opacity = a;
    };
    z.oculta = () => { rot.m.visible = false; PORTAL.apaga(); };
    z.dbg = () => ({ activa, vivas: Object.keys(VIVAS), calls: VIVAS[activa] && VIVAS[activa].K.calls, tris: VIVAS[activa] && VIVAS[activa].K.tris, nCamp: z._camp || 0 });

    const INV = new T.Matrix4();
    z.ani.push((t, dv, s, corre) => {
      if (FASE.tipo !== 'dragon') { rot.m.visible = false; return; }
      const f = FASE.t, i = FASE.ciu || 0, d = DEFS[i], tl = f - d.t0;
      X.W.updateMatrixWorld(true); UNI.uDir.value.copy(z.g.matrixWorld); UNI.uInv.value.copy(INV.copy(z.g.matrixWorld).invert());
      UNI.uT.value = f; UNI.uCam.value.copy(X.posV).sub(OFS); CIELO.position.copy(UNI.uCam.value); if (X.uPx) UNI.uPx.value = X.uPx.value / .62 * .6;
      if (f >= T_EMB || typeof EMBARQUE === 'undefined') activar(i);
      z.zonaM = f < T_EMB ? 'nv-emb' : 'nv-' + d.id;   /* una música por ciudad: el motor de música funde de una a otra */
      const v = VIVAS[activa];
      /* la ciudad siguiente se va construyendo durante el vuelo, un paso cada pocos fotogramas */
      if (v && tl > 6 && i < ULT && corre) { const sig = VIVAS[i + 1]; if (!sig || !sig.lista) { z._np = (z._np || 0) + 1; if (z._np % 6 === 0) prepara(i + 1, false); } }
      if (v) { v.K.VIVOS.forEach(q => q(f, dv)); if (corre && tl > .3 && d.show) d.show(v.K, tl, dv); }
      EMBARQUE.tic(f, dv, corre);
      DRAGON.tic(f, dv, t);
      PORTAL.tic(f, tl, d, dv, corre);
      PIRO.tic(); HUMO.tic(); ticLuces();
      rot.m.visible = f >= T_EMB;
      if (rot.m.visible) { let a = ss(.8, 2.2, tl) * (1 - ss(7, 9, tl)), ex = ''; const q = d.camp, L = IDI();
        if (q && tl > q.t0 - 1.5 && tl < q.t0 + q.n * q.paso + 2) { const kq = cl(Math.floor((tl - q.t0) / q.paso) + 1, 0, q.n); a = Math.max(a, ss(q.t0 - 1.5, q.t0 - .5, tl) * (1 - ss(q.t0 + q.n * q.paso + 1, q.t0 + q.n * q.paso + 2, tl))); ex = kq > 0 ? kq + ' / ' + q.n + '  ' + (TXT.camp[L] || TXT.camp.es) : '…'; }
        if (i === ULT && tl > d.dur - 12) { a = Math.max(a, ss(d.dur - 12, d.dur - 10.5, tl)); ex = TXT.fin[L] || TXT.fin.es; }
        pintaRot(d, a, ex); }
    });
  };
