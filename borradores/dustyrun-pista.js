/* MSGAME · DUSTY RUN · la pista (GPL-3.0 · mediaservi.com)
   Cada etapa es una lista de tramos [largo m, curvatura 1/m (+ izquierda, − derecha)] suavizada como clotoide; de ahí salen el eje (x, z, y), el relieve,
   el firme y el terreno (una malla de rejilla que sigue al camino, sin plegarse en las horquillas) y las consultas que usa el motor:
   proyectar un punto sobre el eje (s, d), la altura del suelo en (s, d) y la posición del mundo de cualquier (s, d). */
(function () {
  "use strict";
  const T = THREE,
    DS = 2,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t,
    sm = (a, b, v) => {
      const t = cl((v - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
  const hash = (x, y) => {
    const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const ruido = (x, y) => {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      fx = x - xi,
      fy = y - yi,
      u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy);
    return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
  };
  const fbm = (x, y) =>
    ruido(x, y) * 0.55 + ruido(x * 2.1 + 5, y * 2.1 + 9) * 0.3 + ruido(x * 4.3 + 11, y * 4.3 + 3) * 0.15;
  const K = (r) => 1 / r;

  /* ---------- etapas: trazado, relieve y retos ---------- */
  const ETAPAS = [
    {
      id: "bosque",
      nom: { es: "BOSQUE", en: "FOREST", ca: "BOSC" },
      sub: { es: "Hora dorada entre pinos", en: "Golden hour among the pines", ca: "Hora daurada entre pins" },
      ancho: 9.4,
      limite: 90,
      objetivo: 108,
      bonus: 11,
      tramos: [
        [150, 0],
        [90, -K(110)],
        [60, 0],
        [110, K(80)],
        [80, -K(60)],
        [50, K(60)],
        [150, 0],
        [110, -K(55)],
        [60, 0],
        [100, K(45)],
        [120, -K(70)],
        [190, 0],
        [107, K(34)],
        [90, 0],
        [100, -K(50)],
        [100, K(50)],
        [100, -K(50)],
        [170, 0],
        [100, -K(60)],
        [90, K(90)],
        [140, 0],
        [120, K(60)],
        [140, -K(80)],
        [190, 0],
      ],
      onda: [
        [3.2, 260, 0.4],
        [1.6, 118, 2.1],
        [0.8, 57, 5],
      ],
      sube: 0,
      rampas: [380, 1010, 1900],
      puertas: [610, 1240, 1830, 2330],
      resbala: [],
      retos: [
        { k: "tiempo", v: 108 },
        { k: "derrape", v: 1800 },
        { k: "saltos", v: 3 },
      ],
    },
    {
      id: "pueblo",
      nom: { es: "PUEBLO", en: "VILLAGE", ca: "POBLE" },
      sub: {
        es: "Calles de piedra y esquinas cerradas",
        en: "Stone streets and tight corners",
        ca: "Carrers de pedra i cantonades tancades",
      },
      ancho: 8,
      limite: 90,
      objetivo: 104,
      bonus: 10,
      tramos: [
        [120, 0],
        [46, K(29)],
        [90, 0],
        [46, -K(29)],
        [70, 0],
        [46, -K(29)],
        [80, 0],
        [60, K(38)],
        [60, -K(38)],
        [90, 0],
        [46, K(29)],
        [50, 0],
        [46, K(29)],
        [100, 0],
        [50, -K(32)],
        [70, K(60)],
        [90, -K(60)],
        [120, 0],
        [46, K(29)],
        [60, 0],
        [46, -K(29)],
        [90, 0],
        [70, K(50)],
        [70, -K(50)],
        [140, 0],
        [46, -K(29)],
        [90, 0],
        [150, 0],
      ],
      onda: [
        [1.8, 200, 1.1],
        [0.7, 70, 3],
      ],
      sube: 0,
      rampas: [760, 1560],
      puertas: [520, 1010, 1500, 2000],
      resbala: [],
      retos: [
        { k: "sinchoque", v: 2 },
        { k: "billetes", v: 10 },
        { k: "tiempo", v: 98 },
      ],
    },
    {
      id: "granja",
      nom: { es: "GRANJA", en: "FARM", ca: "GRANJA" },
      sub: {
        es: "Campos abiertos, vacas y un puente",
        en: "Open fields, cows and a bridge",
        ca: "Camps oberts, vaques i un pont",
      },
      ancho: 9.6,
      limite: 94,
      objetivo: 112,
      bonus: 12,
      tramos: [
        [140, 0],
        [130, K(120)],
        [120, -K(100)],
        [180, 0],
        [110, K(75)],
        [90, 0],
        [130, -K(70)],
        [100, K(55)],
        [210, 0],
        [150, -K(85)],
        [100, 0],
        [90, K(42)],
        [90, -K(42)],
        [190, 0],
        [130, K(90)],
        [120, -K(90)],
        [170, 0],
        [100, K(50)],
        [90, 0],
        [120, -K(65)],
        [210, 0],
        [130, K(80)],
        [150, 0],
      ],
      onda: [
        [2.4, 300, 1.7],
        [1.2, 130, 3.4],
        [0.5, 52, 1],
      ],
      sube: 0,
      rampas: [900, 2100],
      puertas: [650, 1180, 1790, 2400],
      resbala: [],
      puente: [1420, 1520],
      retos: [
        { k: "vacas", v: 0 },
        { k: "derrape", v: 2200 },
        { k: "tiempo", v: 110 },
      ],
    },
    {
      id: "montana",
      nom: { es: "MONTAÑA", en: "MOUNTAIN", ca: "MUNTANYA" },
      sub: { es: "Barro, nieve y precipicios", en: "Mud, snow and cliffs", ca: "Fang, neu i precipicis" },
      ancho: 8.8,
      limite: 104,
      objetivo: 124,
      bonus: 12,
      tramos: [
        [120, 0],
        [80, K(60)],
        [60, 0],
        [90, -K(48)],
        [80, K(50)],
        [50, 0],
        [94, -K(30)],
        [80, 0],
        [100, K(55)],
        [100, -K(55)],
        [140, 0],
        [88, K(28)],
        [60, 0],
        [94, -K(30)],
        [90, 0],
        [100, K(45)],
        [100, -K(45)],
        [150, 0],
        [107, K(34)],
        [70, 0],
        [100, -K(60)],
        [100, K(60)],
        [180, 0],
        [120, -K(40)],
        [90, 0],
        [230, 0],
      ],
      onda: [
        [2.6, 280, 2.5],
        [1.4, 120, 0.9],
      ],
      sube: 38,
      rampas: [820, 1470, 2430],
      puertas: [560, 1120, 1700, 2200],
      resbala: [
        [900, 1250],
        [1800, 2150],
      ],
      retos: [
        { k: "tiempo", v: 126 },
        { k: "turbos", v: 8 },
        { k: "sinchoque", v: 3 },
      ],
    },
  ];

  /* ---------- construcción de una pista ---------- */
  function construye(def, seed) {
    // curvatura por muestra, suavizada
    const kk = [];
    def.tramos.forEach(([l, k]) => {
      const n = Math.round(l / DS);
      for (let i = 0; i < n; i++) kk.push(k);
    });
    const N = kk.length + 1,
      suave = (a, r) => {
        const o = a.slice();
        for (let i = 0; i < a.length; i++) {
          let s = 0,
            c = 0;
          for (let j = -r; j <= r; j++) {
            const q = a[cl(i + j, 0, a.length - 1)];
            s += q;
            c++;
          }
          o[i] = s / c;
        }
        return o;
      };
    const k2 = suave(suave(kk, 7), 5);
    const X = new Float32Array(N),
      Z = new Float32Array(N),
      Y = new Float32Array(N),
      HD = new Float32Array(N),
      KU = new Float32Array(N);
    let hd = 0;
    for (let i = 0; i < N; i++) {
      HD[i] = hd;
      KU[i] = k2[Math.min(i, k2.length - 1)];
      if (i < N - 1) {
        X[i + 1] = X[i] + Math.sin(hd) * DS;
        Z[i + 1] = Z[i] + Math.cos(hd) * DS;
        hd += KU[i] * DS;
      }
    }
    const L = (N - 1) * DS,
      ancho = def.ancho;
    // relieve: ondas + subida + rampas + puente
    const alt = (s) => {
      let y = 0;
      def.onda.forEach(([a, lam, f]) => {
        y += a * Math.sin((s * 6.2832) / lam + f);
      });
      y += (def.sube || 0) * sm(0, L, s) * (1 + 0.25 * Math.sin(s * 0.0105));
      return y;
    };
    const a0 = alt(0);
    for (let i = 0; i < N; i++) {
      const s = i * DS;
      Y[i] = (alt(s) - a0) * sm(0, 110, s);
    }
    const rampas = (def.rampas || []).map((s0) => ({ s: s0, l: 10, h: 2.1 }));
    rampas.forEach((r) => {
      for (let i = 0; i < N; i++) {
        const s = i * DS,
          u = (s - r.s) / r.l;
        if (u > 0 && u < 1.0) Y[i] += r.h * Math.pow(u, 1.35);
        else if (u >= 1.0 && u < 1.12) Y[i] += r.h * (1 - (u - 1) / 0.12);
      }
    });
    if (def.puente) {
      const [a, b] = def.puente,
        ya = Y[Math.round(a / DS)],
        yb = Y[Math.round(b / DS)];
      for (let i = 0; i < N; i++) {
        const s = i * DS;
        if (s >= a - 10 && s <= b + 10) {
          const k = sm(a - 10, a + 6, s) * (1 - sm(b - 6, b + 10, s));
          Y[i] = mix(Y[i], mix(ya, yb, cl((s - a) / (b - a), 0, 1)) + 0.15, k);
        }
      }
    }
    // utilidades
    const at = (s) => {
      const f = cl(s / DS, 0, N - 1.0001),
        i = Math.floor(f),
        t = f - i,
        j = i + 1;
      return {
        x: mix(X[i], X[j], t),
        z: mix(Z[i], Z[j], t),
        y: mix(Y[i], Y[j], t),
        hd: mix(HD[i], HD[j], t),
        k: mix(KU[i], KU[j], t),
      };
    };
    const lado = (hd2) => [-Math.cos(hd2), Math.sin(hd2)]; // derecha del sentido de la marcha
    const mundo = (s, d) => {
      const p = at(s),
        r = lado(p.hd);
      return { x: p.x + r[0] * d, z: p.z + r[1] * d, y: p.y, hd: p.hd };
    };
    const proy = (x, z, sh, ven) => {
      const w = ven || 24,
        i0 = Math.max(0, Math.floor((sh - w * 2) / DS)),
        i1 = Math.min(N - 1, Math.ceil((sh + w * 2) / DS));
      let bi = i0,
        bd = 1e12;
      for (let i = i0; i <= i1; i++) {
        const dx = x - X[i],
          dz = z - Z[i],
          q = dx * dx + dz * dz;
        if (q < bd) {
          bd = q;
          bi = i;
        }
      }
      let best = { s: bi * DS, q: bd };
      for (const j of [bi - 1, bi]) {
        if (j < 0 || j >= N - 1) continue;
        const ax = X[j],
          az = Z[j],
          bx = X[j + 1] - ax,
          bz = Z[j + 1] - az,
          t = cl(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz), 0, 1),
          px = ax + bx * t,
          pz = az + bz * t,
          q = (x - px) * (x - px) + (z - pz) * (z - pz);
        if (q < best.q) best = { s: (j + t) * DS, q };
      }
      const p = at(best.s),
        r = lado(p.hd),
        d = (x - p.x) * r[0] + (z - p.z) * r[1];
      return { s: best.s, d, y: p.y, hd: p.hd, k: p.k };
    };
    // terreno relativo a la altura del eje en (s, d); e = { relieve, talud, pared }
    const rel = (s, d, e) => {
      const a = Math.abs(d),
        sg = d > 0 ? 1 : -1,
        sub = ancho / 2;
      let h = -0.06;
      if (a > sub + 0.3) h -= cl(a - sub - 0.3, 0, 2.2) * 0.13;
      const f = sm(sub + 3, sub + 55, a),
        n = fbm(s * 0.012 + (sg > 0 ? 40 : 0), a * 0.02 + 3);
      h += f * (e.relieve * (n - 0.25)) + sm(sub + 1.2, sub + 7, a) * e.talud * (fbm(s * 0.03, a * 0.05) + 0.2);
      if (e.pared) h += e.pared(s, d, a, sg);
      return h;
    };
    return {
      def,
      L,
      N,
      X,
      Z,
      Y,
      HD,
      KU,
      ds: DS,
      ancho,
      mitad: ancho / 2,
      at,
      mundo,
      proy,
      rel,
      rampas,
      lado,
      sem: seed || 1,
    };
  }

  /* ---------- mallas: carretera y terreno ---------- */
  function mallas(P, E, mat) {
    const g = new T.Group();
    g.name = "pista";
    const colsR = [-1.35, -1, -0.5, 0, 0.5, 1, 1.35],
      RN = colsR.length;
    const lidx = [];
    for (let i = 0; i < P.N; i += 3) lidx.push(i);
    if (lidx[lidx.length - 1] !== P.N - 1) lidx.push(P.N - 1);
    const CH = 18;
    for (let c0 = 0; c0 < lidx.length - 1; c0 += CH) {
      const c1 = Math.min(lidx.length - 1, c0 + CH),
        n = c1 - c0 + 1,
        pos = new Float32Array(n * RN * 3),
        uv = new Float32Array(n * RN * 2),
        col = new Float32Array(n * RN * 3),
        ind = [];
      for (let r = 0; r < n; r++) {
        const i = lidx[c0 + r],
          s = i * P.ds,
          p = P.at(s),
          rr = P.lado(p.hd);
        for (let c = 0; c < RN; c++) {
          const d = colsR[c] * P.mitad,
            o = r * RN + c;
          pos[o * 3] = p.x + rr[0] * d;
          pos[o * 3 + 1] = p.y + (Math.abs(colsR[c]) > 1 ? -0.04 : 0.02);
          pos[o * 3 + 2] = p.z + rr[1] * d;
          uv[o * 2] = c / (RN - 1);
          uv[o * 2 + 1] = s / 6;
          const q = E.firme(s, colsR[c]);
          col[o * 3] = q[0];
          col[o * 3 + 1] = q[1];
          col[o * 3 + 2] = q[2];
        }
      }
      for (let r = 0; r < n - 1; r++)
        for (let c = 0; c < RN - 1; c++) {
          const a = r * RN + c,
            b = a + 1,
            c2 = a + RN,
            d2 = c2 + 1;
          ind.push(a, b, c2, b, d2, c2);
        }
      const ge = new T.BufferGeometry();
      ge.setAttribute("position", new T.BufferAttribute(pos, 3));
      ge.setAttribute("uv", new T.BufferAttribute(uv, 2));
      ge.setAttribute("color", new T.BufferAttribute(col, 3));
      ge.setIndex(ind);
      ge.computeVertexNormals();
      ge.computeBoundingSphere();
      const m = new T.Mesh(ge, mat.carretera);
      m.receiveShadow = true;
      g.add(m);
    }
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (let i = 0; i < P.N; i++) {
      x0 = Math.min(x0, P.X[i]);
      x1 = Math.max(x1, P.X[i]);
      z0 = Math.min(z0, P.Z[i]);
      z1 = Math.max(z1, P.Z[i]);
    }
    const R = 150,
      CS = 5,
      TILE = 20;
    x0 = Math.floor((x0 - R) / CS / TILE) * CS * TILE;
    z0 = Math.floor((z0 - R) / CS / TILE) * CS * TILE;
    const gx = Math.ceil((x1 + R - x0) / CS / TILE) * TILE,
      gz = Math.ceil((z1 + R - z0) / CS / TILE) * TILE;
    const nx = gx + 1,
      nz = gz + 1,
      H = new Float32Array(nx * nz),
      Cc = new Float32Array(nx * nz * 3),
      D = new Float32Array(nx * nz).fill(1e3);
    const HI = 60,
      hi = new Map();
    for (let i = 0; i < P.N; i += 6) {
      const k = Math.floor(P.X[i] / HI) + "," + Math.floor(P.Z[i] / HI);
      let l = hi.get(k);
      if (!l) hi.set(k, (l = []));
      l.push(i);
    }
    const HC = 40,
      hh = new Map();
    for (let i = 0; i < P.N; i += 2) {
      const k = Math.floor(P.X[i] / HC) + "," + Math.floor(P.Z[i] / HC);
      let l = hh.get(k);
      if (!l) hh.set(k, (l = []));
      l.push(i);
    }
    for (let iz = 0; iz < nz; iz++)
      for (let ix = 0; ix < nx; ix++) {
        const x = x0 + ix * CS,
          z = z0 + iz * CS;
        let best = -1,
          bq = 1e12;
        const cx = Math.floor(x / HC),
          cz = Math.floor(z / HC);
        for (let ring = 0; ring <= 4 && (best < 0 || ring <= 1 + Math.floor(Math.sqrt(bq) / HC)); ring++)
          for (let dz = -ring; dz <= ring; dz++)
            for (let dx = -ring; dx <= ring; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
              const l = hh.get(cx + dx + "," + (cz + dz));
              if (!l) continue;
              for (const i of l) {
                const q = (x - P.X[i]) * (x - P.X[i]) + (z - P.Z[i]) * (z - P.Z[i]);
                if (q < bq) {
                  bq = q;
                  best = i;
                }
              }
            }
        const o = iz * nx + ix;
        if (best < 0) {
          D[o] = 1e3;
          H[o] = -30;
          continue;
        }
        const pr = P.proy(x, z, best * P.ds, 14);
        D[o] = Math.abs(pr.d);
        const e = E.entorno(pr.s, pr.d);
        /* altura del fondo: media ponderada de los tramos cercanos (sin crestas donde cambia el más próximo) y, pegado al camino, la del eje */
        let sw = 0,
          sy = 0;
        const ix2 = Math.floor(x / HI),
          iz2 = Math.floor(z / HI);
        for (let dz = -2; dz <= 2; dz++)
          for (let dx = -2; dx <= 2; dx++) {
            const l = hi.get(ix2 + dx + "," + (iz2 + dz));
            if (!l) continue;
            for (const i of l) {
              const q = (x - P.X[i]) * (x - P.X[i]) + (z - P.Z[i]) * (z - P.Z[i]);
              if (q > 14400) continue;
              const w = Math.exp(-q / 2450);
              sw += w;
              sy += w * P.Y[i];
            }
          }
        const yBase = sw > 1e-6 ? sy / sw : pr.y,
          k = sm(7, 46, Math.abs(pr.d)),
          yRef = mix(pr.y, yBase, k),
          h = yRef + P.rel(pr.s, pr.d, e);
        H[o] = h;
        const q = E.suelo(pr.s, pr.d, h - yRef, x, z);
        Cc[o * 3] = Math.pow(q[0], 2.2);
        Cc[o * 3 + 1] = Math.pow(q[1], 2.2);
        Cc[o * 3 + 2] = Math.pow(q[2], 2.2);
      }
    const NR = new Float32Array(nx * nz * 3);
    for (let iz = 0; iz < nz; iz++)
      for (let ix = 0; ix < nx; ix++) {
        const o = iz * nx + ix,
          hl = H[iz * nx + Math.max(0, ix - 1)],
          hr = H[iz * nx + Math.min(nx - 1, ix + 1)],
          hd2 = H[Math.max(0, iz - 1) * nx + ix],
          hu = H[Math.min(nz - 1, iz + 1) * nx + ix];
        const a = hl - hr,
          b = 2 * CS,
          c = hd2 - hu,
          m = Math.hypot(a, b, c);
        NR[o * 3] = a / m;
        NR[o * 3 + 1] = b / m;
        NR[o * 3 + 2] = c / m;
      }
    for (let tz = 0; tz < gz / TILE; tz++)
      for (let tx = 0; tx < gx / TILE; tx++) {
        let cerca = false;
        for (let iz = tz * TILE; iz <= (tz + 1) * TILE && !cerca; iz += 4)
          for (let ix = tx * TILE; ix <= (tx + 1) * TILE; ix += 4)
            if (D[iz * nx + ix] < R * 0.94) {
              cerca = true;
              break;
            }
        if (!cerca) continue;
        const nv = (TILE + 1) * (TILE + 1),
          pos = new Float32Array(nv * 3),
          nor = new Float32Array(nv * 3),
          col = new Float32Array(nv * 3),
          ind = [];
        for (let j = 0; j <= TILE; j++)
          for (let i = 0; i <= TILE; i++) {
            const gxI = tx * TILE + i,
              gzI = tz * TILE + j,
              o = gzI * nx + gxI,
              v = j * (TILE + 1) + i;
            pos[v * 3] = x0 + gxI * CS;
            pos[v * 3 + 1] = H[o];
            pos[v * 3 + 2] = z0 + gzI * CS;
            nor[v * 3] = NR[o * 3];
            nor[v * 3 + 1] = NR[o * 3 + 1];
            nor[v * 3 + 2] = NR[o * 3 + 2];
            col[v * 3] = Cc[o * 3];
            col[v * 3 + 1] = Cc[o * 3 + 1];
            col[v * 3 + 2] = Cc[o * 3 + 2];
          }
        for (let j = 0; j < TILE; j++)
          for (let i = 0; i < TILE; i++) {
            const a = j * (TILE + 1) + i,
              b = a + 1,
              c = a + TILE + 1,
              d = c + 1;
            ind.push(a, c, b, b, c, d);
          }
        const ge = new T.BufferGeometry();
        ge.setAttribute("position", new T.BufferAttribute(pos, 3));
        ge.setAttribute("normal", new T.BufferAttribute(nor, 3));
        ge.setAttribute("color", new T.BufferAttribute(col, 3));
        ge.setIndex(ind);
        ge.computeBoundingSphere();
        const m = new T.Mesh(ge, mat.terreno);
        m.receiveShadow = true;
        g.add(m);
      }
    return g;
  }

  window.DR_PISTA = { ETAPAS, construye, mallas, u: { cl, mix, sm, hash, ruido, fbm } };
})();
