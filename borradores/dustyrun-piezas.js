/* MSGAME · DUSTY RUN · piezas del rally (GPL-3.0 · mediaservi.com)
   El todoterreno modelado a mano, el pino, los fardos, las vallas y los premios vienen de packs/racer/racer3d.js (v18.77–v26.9) y se reutilizan aquí. */
(function () {
  "use strict";
  const T = THREE;
  let MD = { co: null };
  function todoterreno(opc) {
    const g = new T.Group(),
      cl = (v, a, b) => Math.max(a, Math.min(b, v)),
      mix = (a, b, t) => a + (b - a) * t,
      sm = (a, b, v) => {
        const t = cl((v - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
      };
    const PF = [
      [0.25, 0.79, -1.96, 1.97, 0.3],
      [0.32, 0.87, -2.09, 2.1, 0.33],
      [0.44, 0.895, -2.16, 2.16, 0.34],
      [0.6, 0.9, -2.18, 2.175, 0.34],
      [0.78, 0.912, -2.175, 2.16, 0.33],
      [0.92, 0.918, -2.15, 2.12, 0.32],
      [0.985, 0.905, -2.125, 1.96, 0.31],
      [1.02, 0.892, -2.105, 1.56, 0.3],
      [1.055, 0.876, -2.085, 1.16, 0.29],
      [1.17, 0.838, -2.02, 0.95, 0.27],
      [1.3, 0.79, -1.95, 0.72, 0.25],
      [1.42, 0.74, -1.875, 0.5, 0.24],
      [1.5, 0.69, -1.8, 0.37, 0.23],
      [1.54, 0.63, -1.72, 0.27, 0.22],
    ];
    const Y0 = PF[0][0],
      Y1 = PF[PF.length - 1][0],
      perfil = (y) => {
        let k = 0;
        while (k < PF.length - 2 && y > PF[k + 1][0]) k++;
        const a = PF[k],
          b = PF[k + 1],
          f = cl((y - a[0]) / (b[0] - a[0]), 0, 1);
        return [mix(a[1], b[1], f), mix(a[2], b[2], f), mix(a[3], b[3], f), mix(a[4], b[4], f)];
      };
    const SEG = [0.08, 0.05, 0.26, 0.05, 0.12, 0.05, 0.26, 0.05, 0.08],
      COL = [4, 6, 14, 6, 8, 6, 14, 6, 4];
    const pt = (t, y) => {
      const [W, Zr, Zf, r] = perfil(y);
      let k = 0,
        a = t;
      while (k < 8 && a > SEG[k]) {
        a -= SEG[k];
        k++;
      }
      const f = cl(a / SEG[k], 0, 1),
        q = (f * Math.PI) / 2;
      let x, z, c;
      if (k === 0) {
        x = f * (W - r);
        z = Zr;
        c = 1;
      } else if (k === 1) {
        x = W - r + Math.sin(q) * r;
        z = Zr + r - Math.cos(q) * r;
        c = f < 0.5 ? 1 : 0;
      } else if (k === 2) {
        x = W;
        z = Zr + r + f * (Zf - Zr - 2 * r);
        c = 0;
      } else if (k === 3) {
        x = W - r + Math.cos(q) * r;
        z = Zf - r + Math.sin(q) * r;
        c = f < 0.5 ? 0 : 2;
      } else if (k === 4) {
        x = (W - r) * (1 - 2 * f);
        z = Zf;
        c = 2;
      } else if (k === 5) {
        x = -(W - r) - Math.sin(q) * r;
        z = Zf - r + Math.cos(q) * r;
        c = f < 0.5 ? 2 : 0;
      } else if (k === 6) {
        x = -W;
        z = Zf - r - f * (Zf - Zr - 2 * r);
        c = 0;
      } else if (k === 7) {
        x = -(W - r) - Math.cos(q) * r;
        z = Zr + r - Math.sin(q) * r;
        c = f < 0.5 ? 0 : 1;
      } else {
        x = -(W - r) * (1 - f);
        z = Zr;
        c = 1;
      }
      const zc = (Zr + Zf) / 2,
        hl = (Zf - Zr) / 2,
        fz = (z - zc) / hl,
        fx = x / W;
      x *= 1 - 0.03 * fz * fz;
      z += Math.sign(fz) * 0.05 * (1 - fx * fx) * Math.pow(Math.abs(fz), 6);
      return [x, z, c];
    };
    /* la piel: filas por altura (más juntas donde el capó dobla) y columnas repartidas por tramos, para que las esquinas salgan redondas */
    const ys = [];
    PF.forEach((p, i) => {
      if (!i) return;
      const a = PF[i - 1][0],
        n = p[0] - a > 0.1 ? 4 : 2;
      for (let k = 0; k < n; k++) ys.push(a + ((p[0] - a) * k) / n);
    });
    ys.push(Y1);
    const ts = [];
    {
      let t0 = 0;
      SEG.forEach((s, k) => {
        for (let i = 0; i < COL[k]; i++) ts.push(t0 + (s * i) / COL[k]);
        t0 += s;
      });
      ts.push(1);
    }
    const NA = ts.length,
      NR = ys.length,
      pos = [],
      uv = [],
      idx = [];
    ys.forEach((y) =>
      ts.forEach((t) => {
        const [x, z] = pt(Math.min(t, 0.99999), y);
        pos.push(x, y, z);
        uv.push(t, (y - Y0) / (Y1 - Y0));
      }),
    );
    for (let j = 0; j < NR - 1; j++)
      for (let i = 0; i < NA - 1; i++) {
        const a = j * NA + i,
          b = a + 1,
          c = a + NA,
          d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    const piel = new T.BufferGeometry();
    piel.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    piel.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    piel.setIndex(idx);
    piel.computeVertexNormals();
    {
      const n = piel.attributes.normal,
        p = piel.attributes.position;
      let s = 0;
      for (let i = 0; i < p.count; i += 7) s += n.getX(i) * p.getX(i) + n.getZ(i) * p.getZ(i);
      if (s < 0) {
        for (let i = 0; i < idx.length; i += 3) {
          const t = idx[i + 1];
          idx[i + 1] = idx[i + 2];
          idx[i + 2] = t;
        }
        piel.setIndex(idx);
        piel.computeVertexNormals();
      }
      /* la costura (t = 0 y t = 1 son el mismo sitio): misma normal a los dos lados */ for (let j = 0; j < NR; j++) {
        const a = j * NA,
          b = a + NA - 1,
          x = n.getX(a) + n.getX(b),
          y = n.getY(a) + n.getY(b),
          z = n.getZ(a) + n.getZ(b),
          l = Math.hypot(x, y, z) || 1;
        n.setXYZ(a, x / l, y / l, z / l);
        n.setXYZ(b, x / l, y / l, z / l);
      }
    }
    /* la pintura: cada punto de la textura se decide por dónde cae en el coche (altura, cara y distancia a las ruedas), así los despieces quedan donde tocan */
    const ZW = 1.33,
      RW = 0.39,
      LIFT = 0.075,
      YW = RW - LIFT,
      TW = 2048,
      TH = 512,
      mk = () => {
        const c = document.createElement("canvas");
        c.width = TW;
        c.height = TH;
        return c;
      },
      cC = mk(),
      cE = mk(),
      cR = mk(),
      qC = cC.getContext("2d"),
      qE = cE.getContext("2d"),
      qR = cR.getContext("2d"),
      dC = qC.createImageData(TW, TH),
      dE = qE.createImageData(TW, TH),
      dR = qR.createImageData(TW, TH);
    const NAR = (opc && opc.nar) || [188, 78, 28],
      NEG = [15, 15, 17],
      regla = (x, y, z, c) => {
        const ax = Math.abs(x);
        let col = NAR,
          ro = 0.42,
          me = 0.12,
          em = 0;
        const cristal = () => {
            const k = sm(1.08, 1.45, y);
            col = [12 + 16 * k, 17 + 22 * k, 24 + 30 * k];
            ro = 0.2;
            me = 0.25;
          },
          negro = (r2) => {
            col = NEG;
            ro = r2 || 0.6;
            me = 0.1;
          };
        if (y > 1.065) {
          negro(0.4);
          me = 0.2;
          if (y < 1.46) {
            if (
              c === 0 &&
              z > -1.6 + (y - 1.1) * 0.55 &&
              z < 1.02 - (y - 1.1) * 1.75 &&
              y > 1.1 &&
              !(z > -0.07 && z < 0.03) &&
              !(z > -1.03 && z < -0.95)
            )
              cristal();
            else if (c === 2 && ax < 0.78 - (y - 1.1) * 0.4 && y > 1.095) cristal();
            else if (c === 1 && ax < 0.7 - (y - 1.12) * 0.42 && y > 1.13 && y < 1.44) cristal();
          }
        } else if (c === 1 || (c === 0 && z < -1.9)) {
          // la trasera y su vuelta a los costados
          if (y < 0.6) {
            negro(0.7);
            if (ax < 0.56 && y > 0.33 && y < 0.42 && c === 1) {
              col = [150, 154, 160];
              ro = 0.32;
              me = 0.85;
            } else if (ax > 0.6 && ax < 0.8 && y > 0.46 && y < 0.515) {
              col = [110, 16, 14];
              ro = 0.25;
            }
          } else if (y > 0.95 && y < 1.065 && (ax > 0.5 || c === 0)) {
            col = [58, 8, 8];
            ro = 0.16;
            me = 0.2;
            if (
              (Math.abs(y - 1.008) < 0.016 && (ax > 0.6 || c === 0)) ||
              (c === 1 && ax > 0.515 && ax <= 0.61 && Math.abs(Math.abs(y - 1.008) - (0.61 - ax) * 0.46) < 0.013)
            ) {
              col = [255, 44, 28];
              em = 1;
            }
          } else if (c === 1 && ax < 0.5 && y > 0.955 && y < 1.0) {
            negro(0.2);
            me = 0.5;
          } else if (c === 1 && ax < 0.35 && y > 0.655 && y < 0.87) {
            col = [NAR[0] * 0.78, NAR[1] * 0.78, NAR[2] * 0.78];
          } else if (c === 1 && (Math.abs(y - 0.9) < 0.004 || (Math.abs(ax - 0.5) < 0.004 && y > 0.6 && y < 0.955))) {
            col = [NAR[0] * 0.5, NAR[1] * 0.5, NAR[2] * 0.5];
          }
        } else if (c === 2 || (c === 0 && z > 1.92)) {
          // el morro
          if (y < 0.5) {
            negro(0.7);
            if (ax < 0.56 && y > 0.3 && y < 0.39 && c === 2) {
              col = [150, 154, 160];
              ro = 0.32;
              me = 0.85;
            }
          } else if (c === 2 && ax < 0.6 && y > 0.6 && y < 0.9) {
            negro(0.45);
            if (Math.floor(y * 28) % 2) col = [34, 34, 38];
          } else if (ax > 0.5 && y > 0.8 && y < 0.915 && (c === 2 || z > 2.02)) {
            col = [226, 232, 238];
            ro = 0.1;
            me = 0.6;
            em = 0.35;
          }
        } else {
          // los costados
          const dw = Math.min(Math.hypot(z - ZW, y - YW), Math.hypot(z + ZW, y - YW));
          if (dw < RW + 0.06) {
            col = [6, 6, 7];
            ro = 0.95;
            me = 0;
          } else if (dw < RW + 0.16 && y < 0.98) negro(0.8);
          else if (y < 0.45) negro(0.8);
          else if (
            Math.abs(z - 1.02) < 0.008 ||
            Math.abs(z + 0.02) < 0.008 ||
            (Math.abs(z + 1.0) < 0.008 && y > 0.86)
          ) {
            col = [NAR[0] * 0.45, NAR[1] * 0.45, NAR[2] * 0.45];
          } else if (Math.abs(y - 0.985) < 0.017 && ((z > -0.2 && z < -0.05) || (z > 0.82 && z < 0.97))) {
            negro(0.3);
          } else {
            const k = 1 + 0.12 * sm(0.9, 1.0, y) - 0.1 * sm(0.7, 0.52, y);
            col = [NAR[0] * k, NAR[1] * k, NAR[2] * k];
          }
        }
        const ao = mix(0.72, 1, sm(0.24, 0.62, y));
        return [col[0] * ao, col[1] * ao, col[2] * ao, ro, me, em];
      };
    for (let j = 0; j < TH; j++) {
      const y = Y0 + (1 - (j + 0.5) / TH) * (Y1 - Y0);
      for (let i = 0; i < TW; i++) {
        const [x, z, c] = pt((i + 0.5) / TW, y),
          [r, g2, b, ro, me, em] = regla(x, y, z, c),
          o = (j * TW + i) * 4;
        dC.data[o] = r;
        dC.data[o + 1] = g2;
        dC.data[o + 2] = b;
        dC.data[o + 3] = 255;
        dR.data[o] = 255;
        dR.data[o + 1] = ro * 255;
        dR.data[o + 2] = me * 255;
        dR.data[o + 3] = 255;
        dE.data[o] = em * r;
        dE.data[o + 1] = em * g2;
        dE.data[o + 2] = em * b;
        dE.data[o + 3] = 255;
      }
    }
    qC.putImageData(dC, 0, 0);
    qE.putImageData(dE, 0, 0);
    qR.putImageData(dR, 0, 0);
    const tex = (c, srgb) => {
        const t = new T.CanvasTexture(c);
        if (srgb) t.encoding = T.sRGBEncoding;
        t.anisotropy = 8;
        t.wrapS = T.RepeatWrapping;
        return t;
      },
      tR = tex(cR);
    const mPiel = new T.MeshStandardMaterial({
      map: tex(cC, 1),
      roughnessMap: tR,
      metalnessMap: tR,
      roughness: 1,
      metalness: 1,
      emissive: 0xffffff,
      emissiveMap: tex(cE, 1),
      emissiveIntensity: 1.1,
      envMapIntensity: 0.8,
    });
    const cj = new T.Group();
    cj.position.y = LIFT;
    g.add(cj);
    const cuerpo = new T.Mesh(piel, mPiel);
    cuerpo.castShadow = true;
    cj.add(cuerpo);
    const brillo = new T.MeshStandardMaterial({
        color: 0x0b0b0d,
        roughness: 0.42,
        metalness: 0.2,
        envMapIntensity: 0.55,
      }),
      mate = new T.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.85, metalness: 0, envMapIntensity: 0.25 }),
      goma = new T.MeshStandardMaterial({ color: 0x060607, roughness: 0.95, metalness: 0, envMapIntensity: 0.15 }),
      plata = new T.MeshStandardMaterial({ color: 0x5c6168, roughness: 0.36, metalness: 0.9, envMapIntensity: 0.7 });
    /* techo: tapa abombada sobre el último corte, y bajos: tapa plana */
    {
      const p2 = [],
        i2 = [],
        K = [1, 0.82, 0.58, 0.3, 0],
        [W, Zr, Zf] = perfil(Y1),
        zc = (Zr + Zf) / 2;
      K.forEach((k, r) =>
        ts.forEach((t) => {
          const [x, z] = pt(Math.min(t, 0.99999), Y1);
          p2.push(x * k, Y1 + 0.05 * (1 - k * k), zc + (z - zc) * k);
        }),
      );
      for (let r = 0; r < K.length - 1; r++)
        for (let i = 0; i < NA - 1; i++) {
          const a = r * NA + i,
            b = a + 1,
            c = a + NA,
            d = c + 1;
          i2.push(a, b, c, b, d, c);
        }
      const tg = new T.BufferGeometry();
      tg.setAttribute("position", new T.Float32BufferAttribute(p2, 3));
      tg.setIndex(i2);
      tg.computeVertexNormals();
      {
        const n = tg.attributes.normal;
        let s = 0;
        for (let i = 0; i < n.count; i++) s += n.getY(i);
        if (s < 0) {
          for (let i = 0; i < i2.length; i += 3) {
            const t = i2[i + 1];
            i2[i + 1] = i2[i + 2];
            i2[i + 2] = t;
          }
          tg.setIndex(i2);
          tg.computeVertexNormals();
        }
      }
      const techo = new T.Mesh(tg, brillo);
      techo.castShadow = true;
      cj.add(techo);
      const sh = new T.Shape();
      ts.forEach((t, i) => {
        const [x, z] = pt(Math.min(t, 0.99999), Y0);
        i ? sh.lineTo(x, z) : sh.moveTo(x, z);
      });
      const bj = new T.Mesh(new T.ShapeGeometry(sh), mate);
      bj.rotation.x = Math.PI / 2;
      bj.position.y = Y0;
      cj.add(bj);
    }
    const rcaja = (w, h, d, r) => {
      const s = new T.Shape(),
        a = w / 2 - r,
        b = h / 2 - r;
      s.absarc(a, b, r, 0, Math.PI / 2);
      s.absarc(-a, b, r, Math.PI / 2, Math.PI);
      s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
      s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
      const e = new T.ExtrudeGeometry(s, {
        depth: d - 2 * r,
        bevelEnabled: true,
        bevelSize: r,
        bevelThickness: r,
        bevelSegments: 4,
        curveSegments: 8,
      });
      e.translate(0, 0, -(d - 2 * r) / 2);
      return e;
    };
    const pon = (geo, m, x, y, z, rx, ry, rz) => {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      o.rotation.set(rx || 0, ry || 0, rz || 0);
      o.castShadow = true;
      cj.add(o);
      return o;
    };
    pon(rcaja(1.22, 0.045, 0.26, 0.02), brillo, 0, 1.56, -1.78, -0.16); // alerón
    [-1, 1].forEach((s) => {
      pon(new T.CapsuleGeometry(0.019, 1.36, 6, 12), brillo, s * 0.53, 1.612, -0.78, Math.PI / 2);
      [-0.14, -1.42].forEach((z) => pon(rcaja(0.045, 0.05, 0.1, 0.016), brillo, s * 0.53, 1.588, z)); // barras de techo
      pon(rcaja(0.1, 0.13, 0.2, 0.04), brillo, s * 1.0, 1.1, 1.0, 0, s * 0.25);
      pon(rcaja(0.14, 0.035, 0.07, 0.015), brillo, s * 0.93, 1.06, 1.0); // retrovisores
      const al = new T.TorusGeometry(RW + 0.095, 0.05, 12, 30, Math.PI);
      [ZW, -ZW].forEach((z) => {
        const o = pon(al, mate, s * 0.905, YW, z, 0, Math.PI / 2);
        o.scale.z = 0.7;
      }); // aletas de los pasos de rueda
      pon(new T.CylinderGeometry(0.036, 0.036, 0.1, 16), plata, s * 0.46, 0.3, -2.17, Math.PI / 2);
    }); // escapes
    pon(rcaja(0.44, 0.012, 0.02, 0.005), mate, 0.1, 1.19, -2.03, 0.5, 0, 0.45); // limpia trasero
    {
      const a = pon(new T.ConeGeometry(0.035, 0.13, 12), brillo, 0, 1.63, -1.35, -0.9);
      a.scale.x = 0.5;
    } // antena
    /* ruedas: neumático de sección redonda, llanta negra de doce radios con su aro y el disco detrás */
    const perf = [];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI * 0.5 + (i / 14) * Math.PI,
        sx = Math.sin(a),
        k = Math.pow(Math.abs(sx), 0.45) * Math.sign(sx);
      perf.push(new T.Vector2(RW - 0.15 + Math.pow(Math.cos(a), 0.55) * 0.15, k * 0.12));
    }
    const gNeu = new T.LatheGeometry(perf, 40);
    gNeu.rotateZ(Math.PI / 2);
    const gBar = new T.CylinderGeometry(0.238, 0.238, 0.19, 36, 1, true);
    gBar.rotateZ(Math.PI / 2);
    const gDis = new T.CylinderGeometry(0.17, 0.17, 0.02, 28);
    gDis.rotateZ(Math.PI / 2);
    const gRad = new T.BoxGeometry(0.016, 0.205, 0.03),
      gAro = new T.TorusGeometry(0.232, 0.009, 8, 40);
    gAro.rotateY(Math.PI / 2);
    const gBuj = new T.CylinderGeometry(0.05, 0.058, 0.04, 20);
    gBuj.rotateZ(Math.PI / 2);
    const gTac = new T.BoxGeometry(0.13, 0.035, 0.06),
      mTac = new T.MeshStandardMaterial({ color: 0x3d3833, roughness: 0.95 });
    const mLl = new T.MeshStandardMaterial({
        color: 0x101013,
        roughness: 0.28,
        metalness: 0.7,
        envMapIntensity: 1.1,
        side: T.DoubleSide,
      }),
      ruedas = [];
    [
      [1, ZW],
      [-1, ZW],
      [1, -ZW],
      [-1, -ZW],
    ].forEach(([s, z]) => {
      const w = new T.Group();
      w.position.set(s * 0.795, RW, z);
      const m = (ge, ma, x) => {
        const o = new T.Mesh(ge, ma);
        o.position.x = x || 0;
        o.castShadow = true;
        w.add(o);
        return o;
      };
      m(gNeu, goma);
      m(gBar, mLl);
      m(gDis, plata, s * 0.02);
      m(gAro, plata, s * 0.1);
      m(gBuj, mLl, s * 0.1);
      for (let i = 0; i < 12; i++) {
        const r = m(gRad, mLl, s * 0.085),
          a = (i / 12) * Math.PI * 2;
        r.position.y = Math.cos(a) * 0.135;
        r.position.z = Math.sin(a) * 0.135;
        r.rotation.x = a;
      }
      for (let i = 0; i < 24; i++) {
        const t = m(gTac, mTac),
          a = (i / 24) * Math.PI * 2;
        t.position.y = Math.cos(a) * (RW - 0.004);
        t.position.z = Math.sin(a) * (RW - 0.004);
        t.rotation.x = a;
        t.position.x = i % 2 ? 0.035 : -0.035;
      } /* v26.9 · tacos de la banda de rodadura: desde atrás se ve girar la rueda */
      g.add(w);
      ruedas.push(w);
    });
    g.userData.ruedas = ruedas;
    return g;
  }
  let M = null,
    P = null;
  const sm = (a, b, t) => {
    t = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  function piezas(C) {
    const mat = (o) =>
      new T.MeshStandardMaterial(
        Object.assign({ roughness: 0.45, metalness: 0, envMap: C.T3.env, envMapIntensity: 0.8 }, o),
      );
    const oro = mat({ color: 0xffc83a, metalness: 0.85, roughness: 0.28 }),
      rojo = mat({ color: 0xe8202a }),
      blanco = mat({ color: 0xf6f6f6, roughness: 0.5 });
    const lath = (pts, seg) =>
      new T.LatheGeometry(
        pts.map((p) => new T.Vector2(p[0], p[1])),
        seg || 40,
      );
    const G = {};
    // refresco: vaso con tapa y pajita
    G["🥤"] = () => {
      const g = new T.Group(),
        v = new T.Mesh(
          lath([
            [0, 0],
            [0.11, 0],
            [0.14, 0.34],
            [0.15, 0.36],
            [0, 0.36],
          ]),
          mat({ color: 0xff2e63 }),
        ),
        t = new T.Mesh(new T.CylinderGeometry(0.155, 0.155, 0.03, 32), blanco),
        p = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.26, 10), mat({ color: 0x3bf3ff }));
      t.position.y = 0.375;
      p.position.set(0.04, 0.5, 0);
      p.rotation.z = -0.25;
      const fr = new T.Mesh(new T.CylinderGeometry(0.142, 0.147, 0.07, 32, 1, true), blanco);
      fr.position.y = 0.2;
      g.add(v, t, p, fr);
      return g;
    };
    // zumo: tetrabrik con pajita
    G["🧃"] = () => {
      const g = new T.Group(),
        b = new T.Mesh(new T.BoxGeometry(0.2, 0.3, 0.13, 2, 2, 2), mat({ color: 0x56d12a })),
        e = new T.Mesh(new T.BoxGeometry(0.205, 0.1, 0.135), mat({ color: 0xffd23f })),
        p = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.16, 8), blanco);
      b.position.y = 0.15;
      e.position.y = 0.14;
      p.position.set(0.05, 0.36, 0);
      p.rotation.z = 0.3;
      g.add(b, e, p);
      return g;
    };
    // medalla: disco dorado con cinta
    G["🏅"] = () => {
      const g = new T.Group(),
        d = new T.Mesh(new T.CylinderGeometry(0.16, 0.16, 0.035, 40), oro),
        c1 = new T.Mesh(new T.BoxGeometry(0.07, 0.3, 0.01), mat({ color: 0x1e88e5 })),
        c2 = c1.clone();
      d.rotation.x = Math.PI / 2;
      d.position.y = 0.2;
      c1.position.set(-0.05, 0.45, -0.01);
      c1.rotation.z = 0.35;
      c2.position.set(0.05, 0.45, -0.01);
      c2.rotation.z = -0.35;
      c2.material = mat({ color: 0xe53935 });
      g.add(d, c1, c2);
      return g;
    };
    // copa
    G["🏆"] = () => {
      const g = new T.Group(),
        c = new T.Mesh(
          lath(
            [
              [0, 0],
              [0.16, 0],
              [0.16, 0.04],
              [0.05, 0.07],
              [0.035, 0.18],
              [0.05, 0.22],
              [0.17, 0.3],
              [0.2, 0.5],
              [0.19, 0.5],
              [0.155, 0.32],
              [0, 0.27],
            ],
            48,
          ),
          oro,
        );
      [-1, 1].forEach((s) => {
        const a = new T.Mesh(new T.TorusGeometry(0.07, 0.014, 10, 24, Math.PI), oro);
        a.position.set(s * 0.2, 0.4, 0);
        a.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        g.add(a);
      });
      g.add(c);
      return g;
    };
    // bomba: esfera negra con mecha
    G["💣"] = () => {
      const g = new T.Group(),
        b = new T.Mesh(new T.SphereGeometry(0.3, 32, 20), mat({ color: 0x1a1a22, roughness: 0.3, metalness: 0.4 })),
        k = new T.Mesh(new T.CylinderGeometry(0.08, 0.09, 0.08, 20), mat({ color: 0x55565e, metalness: 0.7 })),
        m = new T.Mesh(
          new T.TubeGeometry(
            new T.CatmullRomCurve3([
              new T.Vector3(0, 0.34, 0),
              new T.Vector3(0.05, 0.45, 0),
              new T.Vector3(0.12, 0.5, 0),
            ]),
            10,
            0.015,
            6,
          ),
          mat({ color: 0xd9b46b }),
        );
      b.position.y = 0.3;
      k.position.y = 0.6;
      m.position.y = 0.25;
      g.add(b, k, m);
      g.userData.mecha = new T.Vector3(0.12, 0.75, 0);
      return g;
    };
    // plátano tirado en el suelo
    G["🍌"] = () => {
      const cu = new T.CatmullRomCurve3([
          new T.Vector3(-0.26, 0.1, 0),
          new T.Vector3(-0.12, 0.04, 0),
          new T.Vector3(0.06, 0.04, 0),
          new T.Vector3(0.22, 0.1, 0.02),
          new T.Vector3(0.27, 0.14, 0.02),
        ]),
        b = new T.Mesh(new T.TubeGeometry(cu, 24, 0.055, 12), mat({ color: 0xffd400, roughness: 0.55 })),
        g = new T.Group();
      [
        [-0.27, 0.1],
        [0.28, 0.145],
      ].forEach(([x, y]) => {
        const t = new T.Mesh(new T.SphereGeometry(0.03, 10, 8), mat({ color: 0x4a3418 }));
        t.position.set(x, y, x > 0 ? 0.02 : 0);
        g.add(t);
      });
      g.add(b);
      g.scale.setScalar(1.6);
      return g;
    };
    /* v21.8 · CITY RUNNER: lo que hay que esquivar en el suelo */
    // pastel: bizcocho con nata, cobertura rosa que chorrea y una guinda
    G["🍰"] = () => {
      const g = new T.Group(),
        b = new T.Mesh(
          new T.CylinderGeometry(0.3, 0.31, 0.2, 36),
          mat({ color: 0xb9782f, roughness: 0.9, envMapIntensity: 0.15 }),
        ),
        n = new T.Mesh(
          new T.CylinderGeometry(0.305, 0.305, 0.05, 36),
          mat({ color: 0xe8d9c4, roughness: 0.7, envMapIntensity: 0.15 }),
        ),
        c = new T.Mesh(
          new T.CylinderGeometry(0.315, 0.315, 0.07, 36),
          mat({ color: 0xe8327c, roughness: 0.5, envMapIntensity: 0.2 }),
        ),
        gu = new T.Mesh(
          new T.SphereGeometry(0.06, 16, 12),
          mat({ color: 0xb00d22, roughness: 0.3, envMapIntensity: 0.3 }),
        );
      b.position.y = 0.1;
      n.position.y = 0.1;
      c.position.y = 0.235;
      gu.position.y = 0.32;
      g.add(b, n, c, gu);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283,
          d = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), c.material);
        d.position.set(Math.cos(a) * 0.3, 0.2 - (i % 3) * 0.025, Math.sin(a) * 0.3);
        d.scale.y = 1.5 + (i % 3) * 0.4;
        g.add(d);
        const m = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), n.material);
        m.position.set(Math.cos(a + 0.35) * 0.22, 0.285, Math.sin(a + 0.35) * 0.22);
        g.add(m);
      }
      g.scale.setScalar(1.25);
      return g;
    };
    // botella de licor: vidrio verde, etiqueta crema y tapón
    G["🍾"] = () => {
      const g = new T.Group(),
        v = new T.Mesh(
          lath(
            [
              [0, 0],
              [0.12, 0],
              [0.125, 0.02],
              [0.125, 0.36],
              [0.11, 0.43],
              [0.05, 0.52],
              [0.042, 0.7],
              [0.05, 0.71],
              [0.05, 0.74],
              [0, 0.74],
            ],
            32,
          ),
          mat({ color: 0x0c4a1e, roughness: 0.18, metalness: 0.1, envMapIntensity: 0.35 }),
        ),
        et = new T.Mesh(
          new T.CylinderGeometry(0.128, 0.128, 0.16, 32, 1, true),
          mat({ color: 0xf3e6c0, roughness: 0.8 }),
        ),
        fr = new T.Mesh(
          new T.CylinderGeometry(0.13, 0.13, 0.03, 32, 1, true),
          mat({ color: 0xa3121c, roughness: 0.6 }),
        ),
        tp = new T.Mesh(new T.CylinderGeometry(0.045, 0.04, 0.07, 16), mat({ color: 0xc9a05a, roughness: 0.9 }));
      et.position.y = 0.2;
      fr.position.y = 0.2;
      tp.position.y = 0.775;
      g.add(v, et, fr, tp);
      g.rotation.z = 0.12;
      g.scale.setScalar(1.25);
      return g;
    };
    // caca de perro: tres rosquillas marrones en espiral y su puntita
    G["💩"] = () => {
      const g = new T.Group(),
        m = mat({ color: 0x3a2110, roughness: 0.8, envMapIntensity: 0.1 });
      [
        [0.2, 0.085, 0.075],
        [0.14, 0.07, 0.2],
        [0.08, 0.058, 0.305],
      ].forEach(([r, tb, y]) => {
        const a = new T.Mesh(new T.TorusGeometry(r, tb, 14, 28), m);
        a.rotation.x = Math.PI / 2;
        a.position.y = y;
        g.add(a);
        const c = new T.Mesh(new T.SphereGeometry(r, 16, 10), m);
        c.scale.y = tb / r;
        c.position.y = y;
        g.add(c);
      });
      const p = new T.Mesh(new T.ConeGeometry(0.06, 0.13, 14), m);
      p.position.y = 0.42;
      p.rotation.z = 0.25;
      g.add(p);
      g.scale.setScalar(1.2);
      return g;
    };
    // muro: barrera de hormigón con franjas rojas y blancas y un filo de neón
    const fr = C.cvTex(512, 128, (q, w, h) => {
      q.fillStyle = "#d9d6cf";
      q.fillRect(0, 0, w, h);
      for (let i = -1; i < 9; i++) {
        q.fillStyle = "#d7262b";
        q.beginPath();
        q.moveTo(i * 64, h);
        q.lineTo(i * 64 + 32, h);
        q.lineTo(i * 64 + 64, 0);
        q.lineTo(i * 64 + 32, 0);
        q.closePath();
        q.fill();
      }
      for (let i = 0; i < 2500; i++) {
        q.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
        q.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    });
    G.muro = (w) => {
      const g = new T.Group(),
        s = new T.Shape();
      s.moveTo(-0.32, 0);
      s.lineTo(0.32, 0);
      s.lineTo(0.3, 0.12);
      s.lineTo(0.12, 0.3);
      s.lineTo(0.1, 0.9);
      s.lineTo(-0.1, 0.9);
      s.lineTo(-0.12, 0.3);
      s.lineTo(-0.3, 0.12);
      s.closePath();
      const geo = new T.ExtrudeGeometry(s, {
        depth: w,
        bevelEnabled: true,
        bevelSize: 0.02,
        bevelThickness: 0.02,
        bevelSegments: 2,
        steps: 1,
      });
      geo.translate(0, 0, -w / 2);
      const t = fr.clone();
      t.needsUpdate = true;
      t.wrapS = T.RepeatWrapping;
      t.repeat.set(w / 1.6, 1);
      const m = new T.Mesh(geo, mat({ map: t, roughness: 0.8 }));
      m.rotation.y = Math.PI / 2;
      const n = new T.Mesh(
        new T.BoxGeometry(w, 0.04, 0.06),
        new T.MeshBasicMaterial({ color: 0xff2a6d, toneMapped: false }),
      );
      n.position.y = 0.93;
      g.add(m, n);
      g.userData.neon = n.material;
      return g;
    };
    return G;
  }
  function junta(gs) {
    gs = gs.map((g) => (g.index ? g.toNonIndexed() : g));
    const out = new T.BufferGeometry();
    ["position", "normal", "uv", "color"]
      .filter((k) => gs.every((g) => g.attributes[k]))
      .forEach((k) => {
        const n = gs[0].attributes[k].itemSize,
          a = new Float32Array(gs.reduce((s, g) => s + g.attributes[k].count, 0) * n);
        let o = 0;
        gs.forEach((g) => {
          a.set(g.attributes[k].array, o);
          o += g.attributes[k].count * n;
        });
        out.setAttribute(k, new T.BufferAttribute(a, n));
      });
    return out;
  }
  const tinta = (g, hex, k) => {
    const c = new T.Color(hex),
      n = g.attributes.position.count,
      a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const f = k ? k(i) : 1;
      a[i * 3] = c.r * f;
      a[i * 3 + 1] = c.g * f;
      a[i * 3 + 2] = c.b * f;
    }
    g.setAttribute("color", new T.BufferAttribute(a, 3));
    return g;
  };

  /* pino: tronco y copa de capas cónicas con sombreado suave (normales hacia fuera y arriba, sin facetas) */
  function pinoGeo(sem) {
    let s = sem;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
      hs = (x, y, z) => {
        const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
        return v - Math.floor(v);
      };
    const capas = [],
      n = 8,
      base =
        4.2 +
        r() *
          1.2; /* v18.68 · más capas, con las puntas de las ramas marcadas y caídas, y tonos distintos entre ramas (antes, conos lisos) */
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        rad = i === n ? 0.45 : 2.3 - k * 1.7 + r() * 0.25,
        h = i === n ? 1.8 : 2.3 - k * 0.7,
        y = base + k * 6.9,
        c = new T.ConeGeometry(rad, h, window.DR_PINO_SEG || 12, 2),
        fase = r() * 6.283,
        np = 9;
      c.rotateY(r() * 6.283);
      c.translate(0, y + h / 2, 0);
      /* 16 lados (sin aristas a la vista) y cada capa girada */ const p = c.attributes.position,
        nr = c.attributes.normal,
        col = new Float32Array(p.count * 3);
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j),
          yy = p.getY(j),
          z = p.getZ(j),
          d = Math.hypot(x, z),
          abajo = nr.getY(j) < -0.9;
        if (d > 0.01) {
          const f = 1 + (hs(Math.round(x * 40), Math.round(yy * 40), Math.round(z * 40)) - 0.5) * 0.32,
            dy = (hs(Math.round(z * 40), Math.round(x * 40), 7) - 0.5) * 0.3;
          const q2 = d / rad,
            es = 1 + Math.sin(Math.atan2(z, x) * np + fase) * 0.2 * q2;
          p.setXYZ(j, x * f * es, yy + dy * q2 - q2 * q2 * h * 0.16 * (0.6 + es * 0.5), z * f * es);
        }
        const v = abajo
          ? new T.Vector3(0, -1, 0)
          : d < 0.01
            ? new T.Vector3(0, 1, 0)
            : new T.Vector3(x / d, 0.62, z / d).normalize();
        nr.setXYZ(j, v.x, v.y, v.z);
        const hn = hs(Math.round(x * 23), Math.round(yy * 23), Math.round(z * 23)),
          dentro = d > 0.01 && Math.sin(Math.atan2(z, x) * np + fase) < 0,
          t =
            (abajo ? 0.34 : 0.46 + 0.54 * Math.max(0, Math.min(1, (yy - y) / h))) *
            (dentro ? 0.72 : 1) *
            (0.86 + hn * 0.28);
        col[j * 3] = t * (0.92 + hn * 0.1);
        col[j * 3 + 1] = t;
        col[j * 3 + 2] = t * (0.82 + hn * 0.1);
      }
      c.setAttribute("color", new T.BufferAttribute(col, 3));
      c.deleteAttribute("uv");
      capas.push(c);
    }
    const tr = new T.CylinderGeometry(0.13, 0.34, base + 7.5, 12, 3, true);
    {
      const p = tr.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const yy = p.getY(j),
          k = yy < -(base + 7.5) / 2 + 0.1 ? 1.45 : 1;
        p.setX(j, p.getX(j) * k);
        p.setZ(j, p.getZ(j) * k);
      }
    }
    /* tronco redondo y con la base más ancha */ tr.translate(0, (base + 7.5) / 2, 0);
    return { copa: junta(capas), tronco: tr };
  }

  /* lo que hay en el camino: premios (⚡ 🏁 🏆 💸), obstáculos (🚧 conos, 🚔 policía) y muros (fardos de paja o vallas de rally) */
  function piezasD(C, PZ, uT) {
    const mat = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.5, metalness: 0 }, o)),
      G = {};
    // rayo
    {
      const s = new T.Shape();
      [
        [-0.05, 0.5],
        [0.2, 0.5],
        [0.05, 0.08],
        [0.22, 0.08],
        [-0.12, -0.5],
        [-0.02, -0.06],
        [-0.18, -0.06],
      ].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      s.closePath();
      const geo = new T.ExtrudeGeometry(s, {
        depth: 0.09,
        bevelEnabled: true,
        bevelSize: 0.025,
        bevelThickness: 0.025,
        bevelSegments: 3,
      });
      geo.translate(0, 0, -0.045);
      const m = mat({ color: 0xffd21f, emissive: 0xff9a00, emissiveIntensity: 0.55, metalness: 0.25, roughness: 0.3 });
      G["⚡"] = () => {
        const g = new T.Group(),
          b = new T.Mesh(geo, m);
        b.scale.setScalar(1.15);
        b.position.y = 0.62;
        g.add(b);
        return g;
      };
    }
    // bandera de cuadros que ondea
    {
      const t = C.cvTex(128, 88, (q, w, h) => {
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 6; j++) {
            q.fillStyle = (i + j) % 2 ? "#121214" : "#f6f6f2";
            q.fillRect((i * w) / 8, (j * h) / 6, w / 8 + 1, h / 6 + 1);
          }
      });
      const geo = new T.PlaneGeometry(0.9, 0.6, 16, 4);
      geo.translate(0.45, 0, 0);
      const m = mat({ map: t, side: T.DoubleSide, roughness: 0.85 });
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uT = uT;
        sh.vertexShader =
          "uniform float uT;\n" +
          sh.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n  { float k = clamp(position.x / .9, 0., 1.); transformed.z += sin(position.x * 7. - uT * 9.) * .1 * k; transformed.y += sin(position.x * 5. - uT * 7.) * .035 * k; }",
          );
      };
      m.customProgramCacheKey = () => "msg-bandera";
      const palo = new T.CylinderGeometry(0.025, 0.03, 1.6, 10),
        pm = mat({ color: 0x2b2c31, metalness: 0.7, roughness: 0.35 }),
        bola = new T.SphereGeometry(0.055, 14, 10),
        bm = mat({ color: 0xffc83a, metalness: 0.85, roughness: 0.25 });
      G["🏁"] = () => {
        const g = new T.Group(),
          p = new T.Mesh(palo, pm),
          f = new T.Mesh(geo, m),
          b = new T.Mesh(bola, bm);
        p.position.y = 0.8;
        f.position.set(0, 1.28, 0);
        b.position.y = 1.63;
        g.add(p, f, b);
        g.userData.bandera = f;
        return g;
      };
    }
    // copa (la de RUNNER)
    G["🏆"] = () => {
      const g = new T.Group(),
        c = PZ["🏆"]();
      c.scale.setScalar(1.25);
      c.position.y = 0.2;
      g.add(c);
      return g;
    };
    // billetes con alas
    {
      const t = C.cvTex(256, 128, (q, w, h) => {
        q.fillStyle = "#2f8a4c";
        q.fillRect(0, 0, w, h);
        q.strokeStyle = "#bfe8b0";
        q.lineWidth = 6;
        q.strokeRect(8, 8, w - 16, h - 16);
        q.fillStyle = "#3fa65c";
        q.beginPath();
        q.ellipse(w / 2, h / 2, 38, 38, 0, 0, 6.283);
        q.fill();
        q.fillStyle = "#e9ffd8";
        q.font = '900 60px "Arial Black",sans-serif';
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.fillText("€", w / 2, h / 2 + 3);
        q.font = '900 30px "Arial Black",sans-serif';
        q.fillText("500", 44, 34);
        q.fillText("500", w - 44, h - 30);
      });
      const nota = new T.BoxGeometry(0.66, 0.014, 0.32),
        nm = mat({ map: t, roughness: 0.7 }),
        faja = new T.BoxGeometry(0.1, 0.085, 0.335),
        fm = mat({ color: 0xf2e6c4, roughness: 0.6 });
      const ws = new T.Shape();
      ws.moveTo(0, 0);
      ws.bezierCurveTo(0.12, 0.26, 0.45, 0.34, 0.64, 0.24);
      ws.bezierCurveTo(0.52, 0.17, 0.54, 0.1, 0.42, 0.08);
      ws.bezierCurveTo(0.48, 0.02, 0.42, -0.04, 0.3, -0.02);
      ws.bezierCurveTo(0.28, -0.08, 0.16, -0.08, 0, 0);
      const ala = new T.ExtrudeGeometry(ws, {
          depth: 0.02,
          bevelEnabled: true,
          bevelSize: 0.01,
          bevelThickness: 0.01,
          bevelSegments: 2,
        }),
        am = mat({ color: 0xf8f8f8, emissive: 0xffffff, emissiveIntensity: 0.12, roughness: 0.55, side: T.DoubleSide });
      G["💸"] = () => {
        const g = new T.Group(),
          fajo = new T.Group();
        [
          [-0.16, 0],
          [0.04, 0.02],
          [0.22, 0.04],
        ].forEach(([r, y]) => {
          const n2 = new T.Mesh(nota, nm);
          n2.rotation.y = r;
          n2.position.y = y;
          fajo.add(n2);
        });
        const f2 = new T.Mesh(faja, fm);
        f2.position.y = 0.025;
        fajo.add(f2);
        const alas = [-1, 1].map((sd) => {
          const pv = new T.Group(),
            a2 = new T.Mesh(ala, am);
          a2.rotation.x = -Math.PI / 2;
          a2.scale.set(sd, 1, 1);
          pv.add(a2);
          pv.position.set(sd * 0.2, 0.05, 0.05);
          fajo.add(pv);
          return pv;
        });
        fajo.position.y = 0.5;
        fajo.rotation.x = 0.25;
        g.add(fajo);
        g.userData.alas = alas;
        g.userData.fajo = fajo;
        return g;
      };
    }
    // 🚧 dos conos (Car Kit) con un larguero de rayas
    {
      const cono = MD.co.scene.getObjectByName("cono"),
        rt = C.cvTex(256, 32, (q, w, h) => {
          q.fillStyle = "#f6f6f2";
          q.fillRect(0, 0, w, h);
          q.fillStyle = "#ff7a1a";
          for (let i = -1; i < 9; i++) {
            q.beginPath();
            q.moveTo(i * 32, h);
            q.lineTo(i * 32 + 16, h);
            q.lineTo(i * 32 + 32, 0);
            q.lineTo(i * 32 + 16, 0);
            q.closePath();
            q.fill();
          }
        });
      const lg = new T.BoxGeometry(1.5, 0.13, 0.06),
        lm = mat({ map: rt, roughness: 0.5 }),
        rp = mat({ color: 0xffffff, emissive: 0xff3b1a, emissiveIntensity: 0, roughness: 0.4 });
      G["🚧"] = () => {
        const g = new T.Group();
        [-1, 1].forEach((sd) => {
          const c = cono.clone(true);
          c.scale.setScalar(1.3);
          c.position.x = sd * 0.58;
          g.add(c);
        });
        const l = new T.Mesh(lg, lm);
        l.position.y = 0.72;
        g.add(l);
        const luz = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), rp.clone());
        luz.position.set(-0.58, 0.86, 0);
        g.add(luz);
        g.userData.luz = luz.material;
        return g;
      };
    }
    // 🚔 coche de policía (Car Kit) que viene de frente con las luces encendidas
    G["🚔"] = () => {
      const g = new T.Group(),
        p = MD.co.scene.getObjectByName("policia").clone(true);
      p.scale.setScalar(0.92);
      g.add(p);
      g.userData.ruedas = [];
      p.traverse((o) => {
        if (/^wheel-(front|back)-(left|right)/.test(o.name)) g.userData.ruedas.push(o);
      });
      return g;
    };
    // muros: fardos de paja (st 0) o vallas de rally de plástico rojas y blancas (st 1); una sola malla por muro
    const paja = C.cvTex(256, 256, (q, w, h) => {
      q.fillStyle = "#d8b25a";
      q.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        const v = Math.random();
        q.strokeStyle = v < 0.33 ? "rgba(150,105,40,.55)" : v < 0.66 ? "rgba(250,225,140,.6)" : "rgba(190,150,70,.5)";
        q.lineWidth = 1 + Math.random() * 1.5;
        const x0 = Math.random() * w,
          y0 = Math.random() * h,
          l = 10 + Math.random() * 30,
          a = (Math.random() - 0.5) * 0.5;
        q.beginPath();
        q.moveTo(x0, y0);
        q.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l);
        q.stroke();
      }
    });
    paja.wrapS = paja.wrapT = T.RepeatWrapping;
    const pajaM = mat({ map: paja, roughness: 0.95 }),
      cuerdaM = mat({ color: 0x5a3b1c, roughness: 0.9 }),
      vallaM = mat({ vertexColors: true, roughness: 0.42, metalness: 0 });
    const cache = {};
    function muro(w, st) {
      const k = st + "|" + w.toFixed(2);
      if (!cache[k]) {
        if (!st) {
          const nb = Math.max(2, Math.round(w / 1.08)),
            bw = w / nb,
            bl = [],
            cu = [];
          const fardo = (x, y) => {
            const s = new T.Shape(),
              a = bw - 0.08,
              b = 0.44,
              rr = 0.08;
            s.moveTo(-a / 2 + rr, -b / 2);
            s.lineTo(a / 2 - rr, -b / 2);
            s.quadraticCurveTo(a / 2, -b / 2, a / 2, -b / 2 + rr);
            s.lineTo(a / 2, b / 2 - rr);
            s.quadraticCurveTo(a / 2, b / 2, a / 2 - rr, b / 2);
            s.lineTo(-a / 2 + rr, b / 2);
            s.quadraticCurveTo(-a / 2, b / 2, -a / 2, b / 2 - rr);
            s.lineTo(-a / 2, -b / 2 + rr);
            s.quadraticCurveTo(-a / 2, -b / 2, -a / 2 + rr, -b / 2);
            const g = new T.ExtrudeGeometry(s, {
              depth: 0.5,
              bevelEnabled: true,
              bevelSize: 0.035,
              bevelThickness: 0.035,
              bevelSegments: 2,
              curveSegments: 4,
            });
            g.translate(x, y + b / 2 + 0.035, -0.25);
            const uv = g.attributes.uv;
            for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 0.9);
            bl.push(g);
            [-0.26, 0.26].forEach((dx) => {
              const c = new T.BoxGeometry(0.035, b + 0.085, 0.585);
              c.translate(x + dx * a, y + b / 2 + 0.035, 0);
              cu.push(c);
            });
          };
          for (let i = 0; i < nb; i++) fardo(-w / 2 + bw * (i + 0.5), 0);
          for (let i = 0; i < nb - 1; i++) fardo(-w / 2 + bw * (i + 1), 0.5);
          cache[k] = [junta(bl), junta(cu)];
        } else {
          const ns = Math.max(2, Math.round(w / 1.05)),
            sw = w / ns,
            ps = [],
            sh = new T.Shape();
          sh.moveTo(-0.27, 0);
          sh.lineTo(0.27, 0);
          sh.lineTo(0.25, 0.16);
          sh.lineTo(0.13, 0.25);
          sh.lineTo(0.11, 0.72);
          sh.quadraticCurveTo(0, 0.8, -0.11, 0.72);
          sh.lineTo(-0.13, 0.25);
          sh.lineTo(-0.25, 0.16);
          sh.closePath();
          for (let i = 0; i < ns; i++) {
            const g = new T.ExtrudeGeometry(sh, {
              depth: sw - 0.06,
              bevelEnabled: true,
              bevelSize: 0.025,
              bevelThickness: 0.025,
              bevelSegments: 2,
            });
            g.rotateY(Math.PI / 2);
            g.translate(-w / 2 + i * sw + 0.03, 0, 0);
            ps.push(tinta(g, i % 2 ? 0xeeeeea : 0xc4140f));
          }
          const cin = new T.BoxGeometry(w - 0.04, 0.06, 0.3);
          cin.translate(0, 0.64, 0);
          ps.push(tinta(cin, 0xffcc00));
          cache[k] = [junta(ps)];
        }
      }
      const g = new T.Group(),
        gs = cache[k];
      if (!st) {
        g.add(new T.Mesh(gs[0], pajaM), new T.Mesh(gs[1], cuerdaM));
      } else g.add(new T.Mesh(gs[0], vallaM));
      return g;
    }
    G.muro = muro;
    return G;
  }

  window.DR_PIEZAS = {
    todoterreno,
    piezas,
    piezasD,
    pinoGeo,
    junta,
    tinta,
    setCoches: (co) => {
      MD.co = co;
    },
  };
})();
