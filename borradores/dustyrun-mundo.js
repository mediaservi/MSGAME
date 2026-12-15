/* MSGAME · DUSTY RUN · el mundo de cada etapa (GPL-3.0 · mediaservi.com)
   Luz, cielo, niebla, firme, color del terreno y decorado (instanciado y recortado a lo que hay delante del coche) de BOSQUE, PUEBLO, GRANJA y MONTAÑA.
   Todo es de formas propias (código) salvo el todoterreno, la policía y los conos del Car Kit (Kenney, CC0). */
(function () {
  "use strict";
  const T = THREE,
    U = DR_PISTA.u,
    cl = U.cl,
    mix = U.mix,
    sm = U.sm,
    fbm = U.fbm,
    PZ = window.DR_PIEZAS;
  const col = (h, k) => {
    const c = new T.Color(h);
    return k ? [c.r * k, c.g * k, c.b * k] : [c.r, c.g, c.b];
  };
  const mezcla = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const rnd = DR_JUEGO.rnd;

  /* ---------- ambientes ---------- */
  const AMB = {
    bosque: {
      cielo: [0x3f78c8, 0xffc47a, 0xffe7b0],
      solDir: [-0.55, 0.26, 0.79],
      sol: 0xffa648,
      solI: 3.1,
      hemi: [0x8fa6d8, 0x5a3c1a, 0.62],
      niebla: 0xe0a463,
      nd: [25, 380],
      expo: 1.12,
      polvo: 0xd9b27a,
      polvoA: 0.6,
    },
    pueblo: {
      cielo: [0x3f78c8, 0xffd9a0, 0xfff0d0],
      solDir: [0.5, 0.34, 0.8],
      sol: 0xffc27a,
      solI: 2.8,
      hemi: [0xa9bfe8, 0x7a5f3c, 0.8],
      niebla: 0xf0c99a,
      nd: [50, 520],
      expo: 1.08,
      polvo: 0xcdbb9c,
      polvoA: 0.5,
    },
    granja: {
      cielo: [0x2f6fcf, 0xf7d9a8, 0xffeec8],
      solDir: [-0.4, 0.34, 0.7],
      sol: 0xffcf8a,
      solI: 2.9,
      hemi: [0xa9c4ec, 0x8a6a2c, 0.85],
      niebla: 0xf2d7a8,
      nd: [60, 600],
      expo: 1.1,
      polvo: 0xd6bf8c,
      polvoA: 0.5,
    },
    montana: {
      cielo: [0x39407a, 0xf29a86, 0xffd2a8],
      solDir: [0.7, 0.18, 0.68],
      sol: 0xffa77a,
      solI: 2.6,
      hemi: [0x8f9be0, 0x5a4a50, 0.8],
      niebla: 0xc9a6a0,
      nd: [30, 360],
      expo: 1.05,
      polvo: 0x8b7a68,
      polvoA: 0.6,
    },
  };

  /* texturas de camino */
  function texCamino(id, cv) {
    return cv(256, 256, (q, w, h) => {
      const base = { bosque: "#b98a5a", pueblo: "#9b958a", granja: "#c9a36c", montana: "#8a7358" }[id];
      q.fillStyle = base;
      q.fillRect(0, 0, w, h);
      const R = rnd(33);
      for (let i = 0; i < 6500; i++) {
        const v = R();
        q.fillStyle =
          id === "pueblo"
            ? `rgba(${(60 + v * 90) | 0},${(60 + v * 90) | 0},${(60 + v * 90) | 0},.18)`
            : `rgba(${v < 0.5 ? "70,45,22" : "230,200,150"},${0.06 + R() * 0.12})`;
        const r = 0.6 + R() * 2.2;
        q.beginPath();
        q.arc(R() * w, R() * h, r, 0, 6.3);
        q.fill();
      }
      if (id === "pueblo") {
        q.strokeStyle = "rgba(40,36,30,.5)";
        q.lineWidth = 2;
        for (let y = 0; y < h; y += 21) {
          q.beginPath();
          q.moveTo(0, y);
          q.lineTo(w, y);
          q.stroke();
          const off = (y / 21) % 2 ? 17 : 0;
          for (let x = off; x < w; x += 34) {
            q.beginPath();
            q.moveTo(x, y);
            q.lineTo(x, y + 21);
            q.stroke();
          }
        }
      } else {
        for (const cx of [0.34, 0.66]) {
          const g = q.createLinearGradient((cx - 0.07) * w, 0, (cx + 0.07) * w, 0);
          g.addColorStop(0, "rgba(60,36,16,0)");
          g.addColorStop(0.5, "rgba(60,36,16,.34)");
          g.addColorStop(1, "rgba(60,36,16,0)");
          q.fillStyle = g;
          q.fillRect((cx - 0.07) * w, 0, 0.14 * w, h);
        }
      }
    });
  }

  /* ---------- sistema de instancias recortado por s ---------- */
  function Dispersa(escena, geo, mat, items, cap, opc) {
    opc = opc || {};
    opc.color = true;
    const im = new T.InstancedMesh(geo, mat, cap);
    im.frustumCulled = false;
    im.count = 0;
    im.castShadow = !!opc.sombra;
    im.receiveShadow = false;
    escena.add(im);
    items.sort((a, b) => a.s - b.s);
    const m4 = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Euler(),
      v = new T.Vector3(),
      sc = new T.Vector3(),
      cc = new T.Color();
    let ult = -1e9;
    if (opc.color) im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    return {
      im,
      items,
      actualiza(s, a0, a1, forzar) {
        if (!forzar && Math.abs(s - ult) < (opc.paso || 14)) return;
        ult = s;
        if (opc.win) {
          a0 = opc.win[0];
          a1 = opc.win[1];
        }
        let lo = 0,
          hi = items.length;
        const s0 = s - a0;
        while (lo < hi) {
          const m = (lo + hi) >> 1;
          if (items[m].s < s0) lo = m + 1;
          else hi = m;
        }
        let n = 0;
        for (let i = lo; i < items.length && items[i].s < s + a1 && n < cap; i++) {
          const it = items[i];
          if (opc.ex && it.s > s - opc.ex[0] && it.s < s + opc.ex[1]) continue;
          e.set(it.rx || 0, it.ry || 0, it.rz || 0);
          q.setFromEuler(e);
          v.set(it.x, it.y, it.z);
          sc.set(it.sx || it.sc, it.sy || it.sc, it.sz || it.sx || it.sc);
          m4.compose(v, q, sc);
          im.setMatrixAt(n, m4);
          if (opc.color) {
            const k3 = it.c || [1, 1, 1];
            cc.setRGB(k3[0], k3[1], k3[2]);
            im.setColorAt(n, cc);
          }
          n++;
        }
        im.count = n;
        im.instanceMatrix.needsUpdate = true;
        if (opc.color && im.instanceColor) im.instanceColor.needsUpdate = true;
      },
    };
  }

  /* ---------- crea el mundo ---------- */
  function crea(ctx) {
    const RS = DR_JUEGO.rnd((ctx.def.id + "~" + "m").split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 11));
    const { P, def, O } = ctx,
      id = def.id,
      A = AMB[id],
      escena = ctx.escena,
      cv = ctx.cvTex,
      cal = ctx.calidad || "alta",
      dens = (cal === "baja" ? 0.5 : cal === "media" ? 0.75 : 1) * (id === "bosque" ? 0.7 : 1);
    const R = rnd(id.length * 977 + 5),
      W = {};
    W.A = A;
    W.disp = [];
    const sol = new T.Vector3(...A.solDir).normalize();
    W.solDir = sol;
    escena.fog = new T.Fog(A.niebla, A.nd[0], A.nd[1]);
    escena.background = new T.Color(A.niebla);
    // luz
    const hemi = new T.HemisphereLight(A.hemi[0], A.hemi[1], A.hemi[2]);
    escena.add(hemi);
    const dl = new T.DirectionalLight(A.sol, A.solI);
    dl.castShadow = cal !== "baja";
    dl.shadow.mapSize.set(cal === "alta" ? 2048 : 1024, cal === "alta" ? 2048 : 1024);
    const sc = dl.shadow.camera;
    sc.left = -22;
    sc.right = 22;
    sc.top = 22;
    sc.bottom = -22;
    sc.near = 1;
    sc.far = 140;
    dl.shadow.bias = -0.0007;
    dl.shadow.normalBias = 0.04;
    escena.add(dl, dl.target);
    W.dl = dl;
    // cielo
    const skyMat = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        cA: { value: new T.Color(A.cielo[0]) },
        cB: { value: new T.Color(A.cielo[1]) },
        cC: { value: new T.Color(A.cielo[2]) },
        sol: { value: sol.clone() },
      },
      vertexShader:
        "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader:
        "varying vec3 vP; uniform vec3 cA,cB,cC,sol; void main(){ float y = clamp(vP.y, -.2, 1.); vec3 c = mix(cB, cA, smoothstep(0., .55, y)); float d = max(0., dot(normalize(vP), sol)); c = mix(c, cC, pow(d, 5.) * .85); c += cC * pow(d, 64.) * 1.4; c += vec3(1., .96, .86) * smoothstep(.9992, .9998, d) * 3.; c = mix(c, c * .75, smoothstep(0., -.2, vP.y)); gl_FragColor = vec4(c, 1.); }",
    });
    const cielo = new T.Mesh(new T.SphereGeometry(420, 32, 16), skyMat);
    cielo.frustumCulled = false;
    cielo.renderOrder = -10;
    escena.add(cielo);
    W.cielo = cielo;
    // nubes (sprites)
    W.nubes = [];
    {
      const tn = cv(256, 128, (q, w, h) => {
        for (let i = 0; i < 26; i++) {
          const x = 50 + RS() * (w - 100),
            y = 40 + RS() * 40,
            r = 18 + RS() * 30,
            g = q.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, "rgba(255,255,255,.55)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          q.fillStyle = g;
          q.beginPath();
          q.arc(x, y, r, 0, 6.3);
          q.fill();
        }
      });
      const n = id === "granja" ? 16 : id === "montana" ? 9 : 8;
      for (let i = 0; i < n; i++) {
        const sp = new T.Sprite(
          new T.SpriteMaterial({
            map: tn,
            color: id === "bosque" ? 0xffd9a0 : id === "montana" ? 0xf0b9c0 : 0xffffff,
            transparent: true,
            depthWrite: false,
            fog: false,
            opacity: id === "granja" ? 0.9 : 0.6,
          }),
        );
        const a = R() * 6.28,
          d = 650;
        sp.position.set(Math.cos(a) * d, 90 + R() * 200, Math.sin(a) * d);
        sp.scale.set(330 + R() * 240, 120 + R() * 70, 1);
        sp.renderOrder = -9;
        escena.add(sp);
        W.nubes.push(sp);
      }
    }
    // materiales de pista
    const tc = texCamino(id, cv);
    tc.wrapS = tc.wrapT = T.RepeatWrapping;
    tc.anisotropy = 6;
    const mCar = new T.MeshStandardMaterial({ map: tc, vertexColors: true, roughness: 0.95, metalness: 0 }),
      mTer = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
    W.mat = { carretera: mCar, terreno: mTer };
    // entorno de la pista
    const palet = {
      bosque: { sueloA: col(0x3b4a20), sueloB: col(0x6a4d28), sueloC: col(0x2c3a18), nieve: null },
      pueblo: { sueloA: col(0x5e8a3a), sueloB: col(0x8f8a5c), sueloC: col(0x4c7230), nieve: null },
      granja: { sueloA: col(0x7a9a2e), sueloB: col(0xd2ad3a), sueloC: col(0x8a5a2c), nieve: null },
      montana: { sueloA: col(0x6b6a66), sueloB: col(0x5a4636), sueloC: col(0x4a5560), nieve: col(0xf2f5fb) },
    }[id];
    const sMed = def.puente ? (def.puente[0] + def.puente[1]) / 2 : -1;
    const E = {
      entorno: (s, d) => ({
        relieve: { bosque: 15, pueblo: 7, granja: 4.5, montana: 34 }[id],
        talud: { bosque: 2.6, pueblo: 1.6, granja: 0.7, montana: 3.4 }[id],
        pared: ent_pared(id, P, def, sMed),
      }),
      firme: (s, c) => {
        const a = Math.abs(c),
          r = fbm(s * 0.08, c * 2 + 5);
        let t = a > 1 ? 0.72 + r * 0.25 : 1 - sm(0.8, 1, a) * 0.18 + (r - 0.5) * 0.22 + (a < 0.25 ? -0.05 : 0);
        let q = [t, t, t];
        const rs = def.resbala || [];
        for (const [a0, a1] of rs)
          if (s > a0 - 30 && s < a1 + 30) {
            const k = sm(a0 - 30, a0 + 10, s) * (1 - sm(a1 - 10, a1 + 30, s));
            q =
              id === "montana"
                ? mezcla(q, [2.3, 2.35, 2.5], k * (a > 1 ? 0.5 : 0.8))
                : mezcla(q, [0.5, 0.38, 0.3], k * 0.7);
          }
        if (id === "bosque" && a > 1) q = mezcla(q, [0.5, 0.62, 0.3], 0.55);
        if (a > 1 && id !== "montana") q = [q[0] * 0.75, q[1] * 1.0, q[2] * 0.6];
        return q;
      },
      suelo: (s, d, rel, x, z) => {
        const n = fbm(x * 0.06, z * 0.06),
          n2 = fbm(x * 0.02 + 9, z * 0.02 + 3),
          a = Math.abs(d);
        let c;
        if (id === "bosque") {
          c = mezcla(palet.sueloA, palet.sueloB, sm(0.35, 0.8, n));
          c = mezcla(c, palet.sueloC, sm(0.5, 0.2, n2) * 0.6);
          c = mezcla(c, [0.55, 0.45, 0.25], 1 - sm(0, 6, a - 4) * 0.0 - sm(4, 12, a));
        } else if (id === "pueblo") {
          c = mezcla(palet.sueloA, palet.sueloB, sm(0.45, 0.85, n));
          c = mezcla(c, [0.58, 0.56, 0.5], 1 - sm(4.4, 13, a));
        } else if (id === "granja") {
          const rayas = Math.floor((x * 0.94 + z * 0.34) / 11),
            par = ((rayas % 3) + 3) % 3,
            camp = fbm(Math.floor(x / 90) * 7.3, Math.floor(z / 90) * 3.1);
          const base = camp < 0.38 ? palet.sueloC : camp < 0.62 ? palet.sueloA : palet.sueloB;
          const fa = par === 0 ? 0.9 : par === 1 ? 1 : 1.08;
          c = [base[0] * fa, base[1] * fa, base[2] * fa];
          c = mezcla(c, [0.38, 0.5, 0.2], 0.4 * (1 - sm(0, 40, a - 5)));
          c = mezcla(c, [0.62, 0.52, 0.36], 1 - sm(4.4, 8, a));
        } else {
          const alt = P.at(s).y + rel,
            nv = sm(8, 26, alt + n * 22 - 8) * 0.9 + sm(0.58, 0.72, n) * 0.5;
          c = mezcla(palet.sueloA, palet.sueloB, sm(0.3, 0.7, n));
          c = mezcla(c, palet.nieve, cl(nv, 0, 1));
          c = mezcla(c, [0.36, 0.3, 0.26], 1 - sm(4.4, 10, a));
        }
        const k = 0.88 + n * 0.24;
        return [c[0] * k, c[1] * k, c[2] * k];
      },
    };
    W.E = E;
    // mallas de pista
    ctx.progreso && ctx.progreso("terreno");
    W.pista = DR_PISTA.mallas(P, E, W.mat);
    escena.add(W.pista);
    {
      const g = mezcla(palet.sueloA, palet.sueloB, 0.35),
        sk = new T.Mesh(
          new T.CircleGeometry(1400, 40),
          new T.MeshStandardMaterial({
            color: new T.Color().setRGB(Math.pow(g[0], 2.2), Math.pow(g[1], 2.2), Math.pow(g[2], 2.2)),
            roughness: 1,
            metalness: 0,
          }),
        );
      sk.rotation.x = -Math.PI / 2;
      sk.renderOrder = -5;
      escena.add(sk);
      W.faldon = sk;
    }
    // --------- decorado ---------
    const sitio = (s, d, dy) => {
      const p = P.mundo(s, d),
        e = E.entorno(s, d),
        y = p.y + P.rel(s, d, e) + (dy || 0);
      return { x: p.x, y, z: p.z, hd: p.hd };
    };
    const items = (n, f) => {
      const o = [];
      for (let i = 0; i < n; i++) {
        const r = f(i);
        if (r) o.push(r);
      }
      return o;
    };
    const lado = () => (R() < 0.5 ? -1 : 1),
      enCurva = (s, d) => {
        const k = P.at(s).k;
        return k * d < 0 && Math.abs(k) > 1 / 70 && Math.abs(d) < 40;
      }; // el interior de una curva cerrada se deja libre
    const matV = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    const L = P.L;
    ctx.progreso && ctx.progreso("decorado");
    const poblar = (geo, mat, n, cap, gen, opc) => {
      const it = items(n, gen);
      if (!it.length) return null;
      const d = Dispersa(escena, geo, mat, it, cap, opc);
      W.disp.push(d);
      return d;
    };
    const tintaG = (g, hex, f) => PZ.tinta(g, hex, f);
    // decorado modelado en Blender: copas y enebros con normales suaves (luz de follaje) y material con alfa
    const DE = ctx.deco && ctx.deco.g && ctx.deco.g.pino0_copa ? ctx.deco : null,
      G = DE ? DE.g : {};
    let matCopa = null,
      matHoja = null;
    if (DE && DE.hoja) matHoja = new T.MeshStandardMaterial({ map: DE.hoja, vertexColors: true, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, roughness: 1, metalness: 0 });
    if (DE) {
      matCopa = new T.MeshStandardMaterial({ map: DE.tex, vertexColors: true, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide, roughness: 1, metalness: 0 });
      Object.keys(G).forEach((k) => {
        const g = G[k];
        if (!/copa|arbusto/.test(k) || g.userData.suave) return;
        g.userData.suave = true;
        const P0 = g.attributes.position,
          N0 = g.attributes.normal;
        for (let i = 0; i < P0.count; i++) {
          const x = P0.getX(i),
            z = P0.getZ(i),
            l = Math.hypot(x, z) || 1,
            nx = (x / l) * 0.55,
            ny = 0.85,
            nz = (z / l) * 0.55,
            m = Math.hypot(nx, ny, nz);
          N0.setXYZ(i, nx / m, ny / m, nz / m);
        }
      });
    }
    if (id === "bosque" || id === "montana") {
      window.DR_PINO_SEG = cal === "baja" ? 8 : 12;
const genPino = (i) => {
            const s = R() * L,
              sg = lado(),
              a = id === "bosque" ? (R() < 0.5 ? 9.6 + R() * 7 : 16 + R() * R() * 60) : 14 + R() * 70;
            if (enCurva(s, sg * a) || Math.abs(P.at(s).y) > 900) return null;
            const d = sg * a;
            if (id === "montana") {
              const q = P.rel(s, d, E.entorno(s, d));
              if (q > 8 || (sg > 0 && q < -6)) return null;
            }
            const p = sitio(s, d, -0.25),
              k = id === "bosque" ? (a < 18 ? 1.15 + R() * 0.6 : 1 + R() * 0.9) : 0.8 + R() * 0.6;
            const v = 0.8 + R() * 0.35;
            return {
              s,
              x: p.x,
              y: p.y,
              z: p.z,
              ry: R() * 6.28,
              sc: k,
              c: id === "montana" ? [v * 0.9, v, v * 1.05] : [v, v * 1.02, v * 0.9],
            };
          };
      const pinos = DE ? [] : [1, 2, 3].map((i) => {
        const p = PZ.pinoGeo(17 * i + 5),
          cp = p.copa,
          n = cp.attributes.position.count,
          cc = cp.attributes.color.array;
        for (let j = 0; j < n; j++) {
          cc[j * 3] *= id === "montana" ? 0.55 : 0.42;
          cc[j * 3 + 1] *= id === "montana" ? 0.75 : 0.72;
          cc[j * 3 + 2] *= id === "montana" ? 0.62 : 0.36;
        }
        const tr = tintaG(p.tronco, id === "montana" ? 0x4a3a30 : 0x5b3d22, (j) => 0.8 + RS() * 0.3);
        tr.deleteAttribute("uv");
        return PZ.junta([cp, tr]);
      });
      const nT = Math.round((id === "bosque" ? 3300 : 900) * dens);
      if (DE) {
        [0, 1, 2].forEach((gi) => {
          const it = items(Math.round(nT / 3), genPino),
            win = id === "bosque" ? [22, 62] : [22, 70],
            col = id === "montana" ? 0.8 : 1;
          it.forEach((q) => {
            q.c = q.c.map((x) => x * col * 0.82);
            q.sc *= 0.86;
          });
          [
            [G["pino" + gi + "_tr"], matV, G["pinoL" + gi + "_tr"], matV],
            [G["pino" + gi + "_copa"], matCopa, G["pinoL" + gi + "_copa"], matCopa],
          ].forEach(([gn, mn, gf, mf]) => {
            W.disp.push(Dispersa(escena, gn, mn, it, 160, { color: true, paso: 12, win }));
            W.disp.push(Dispersa(escena, gf, mf, it, id === "bosque" ? 460 : 200, { color: true, paso: 12, ex: win }));
          });
        });
      } else
      pinos.forEach((g, gi) =>
        poblar(
          g,
          matV,
          (nT / 3) | 0,
          id === "bosque" ? 420 : 160,
          (i) => {
            const s = R() * L,
              sg = lado(),
              a = id === "bosque" ? (R() < 0.5 ? 9.6 + R() * 7 : 16 + R() * R() * 60) : 14 + R() * 70;
            if (enCurva(s, sg * a) || Math.abs(P.at(s).y) > 900) return null;
            const d = sg * a;
            if (id === "montana") {
              const q = P.rel(s, d, E.entorno(s, d));
              if (q > 8 || (sg > 0 && q < -6)) return null;
            }
            const p = sitio(s, d, -0.25),
              k = id === "bosque" ? (a < 18 ? 1.15 + R() * 0.6 : 1 + R() * 0.9) : 0.8 + R() * 0.6;
            const v = 0.8 + R() * 0.35;
            return {
              s,
              x: p.x,
              y: p.y,
              z: p.z,
              ry: R() * 6.28,
              sc: k,
              c: id === "montana" ? [v * 0.9, v, v * 1.05] : [v, v * 1.02, v * 0.9],
            };
          },
          { color: true, paso: 20 },
        ),
      );
      // sotobosque: helechos y arbustos
      const arb = new T.IcosahedronGeometry(1, 1);
      {
        const pp = arb.attributes.position;
        for (let i = 0; i < pp.count; i++) {
          pp.setY(i, Math.max(pp.getY(i), -0.05) * 0.62);
          pp.setX(i, pp.getX(i) * (1 + Math.sin(i * 12.9) * 0.18));
        }
        arb.computeVertexNormals();
        tintaG(arb, 0xffffff, (i) => 0.85 + (0.3 * (i % 7)) / 7);
      }
      const genArb = (i) => {
          const s = R() * L,
            sg = lado(),
            a = 5.6 + R() * R() * 22;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, -0.1),
            k = 0.7 + R() * 1.4;
          const v = id === "montana" ? [0.5, 0.62, 0.58] : mezcla([0.22, 0.4, 0.12], [0.55, 0.6, 0.18], R());
          return { s, x: p.x, y: p.y, z: p.z, ry: R() * 6, sc: k, sy: k * 0.8, c: v };
        };
      if (DE)
        [0, 1].forEach((gi) => {
          const it = items(Math.round((Math.round((id === "bosque" ? 1900 : 500) * dens)) / 2), genArb);
          it.forEach((q) => {
            const k = 0.85 + R() * 0.3;
            q.c = id === "montana" ? [k * 0.8, k, k * 0.95] : [k, k * 1.04, k * 0.88];
          });
          W.disp.push(Dispersa(escena, G["arbusto" + gi], matCopa, it, 130, { color: true, paso: 12 }));
        });
      else
      poblar(
        arb,
        matV,
        Math.round((id === "bosque" ? 1900 : 500) * dens),
        240,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = 5.6 + R() * R() * 22;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, -0.1),
            k = 0.7 + R() * 1.4;
          const v = id === "montana" ? [0.5, 0.62, 0.58] : mezcla([0.22, 0.4, 0.12], [0.55, 0.6, 0.18], R());
          return { s, x: p.x, y: p.y, z: p.z, ry: R() * 6, sc: k, sy: k * 0.8, c: v };
        },
        { color: true, paso: 12 },
      );
      // rocas y troncos
      const roca = new T.IcosahedronGeometry(1, 1);
      {
        const pp = roca.attributes.position;
        for (let i = 0; i < pp.count; i++) {
          const f = 1 + (Math.sin(i * 7.7) * 0.5 + Math.sin(i * 3.1) * 0.5) * 0.22;
          pp.setXYZ(i, pp.getX(i) * f, pp.getY(i) * f * 0.78, pp.getZ(i) * f);
        }
        roca.computeVertexNormals();
        tintaG(roca, 0xffffff);
      }
      const genRoca = (i) => {
          const s = R() * L,
            sg = lado(),
            a = id === "bosque" ? 6.4 + R() * 28 : 6.2 + R() * 45;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, id === "montana" ? 0.1 : -0.15),
            k = id === "montana" ? 0.8 + R() * R() * 4.2 : 0.5 + R() * 1.2,
            v = id === "montana" ? 0.36 + R() * 0.2 : 0.4 + R() * 0.15;
          return {
            s,
            x: p.x,
            y: p.y,
            z: p.z,
            ry: R() * 6,
            sc: k,
            sy: k * 0.9,
            c: id === "montana" ? [v, v * 1.0, v * 1.06] : [v * 1.1, v * 1.06, v * 0.95],
          };
        };
      if (DE)
        [0, 1, 2].forEach((gi) => {
          const it = items(Math.round((Math.round((id === "bosque" ? 420 : 1100) * dens)) / 3), genRoca),
            win = [18, 75];
          it.forEach((q) => {
            const k = 0.8 + R() * 0.4;
            q.c = id === "montana" ? [k * 0.9, k * 0.95, k * 1.05] : [k, k * 0.97, k * 0.92];
          });
          W.disp.push(Dispersa(escena, G["roca" + gi], matV, it, 60, { color: true, paso: 12, win }));
          W.disp.push(Dispersa(escena, G["rocaL" + gi], matV, it, id === "bosque" ? 90 : 200, { color: true, paso: 12, ex: win }));
        });
      else
      poblar(
        roca,
        matV,
        Math.round((id === "bosque" ? 420 : 1100) * dens),
        id === "bosque" ? 90 : 220,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = id === "bosque" ? 6.4 + R() * 28 : 6.2 + R() * 45;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, id === "montana" ? 0.1 : -0.15),
            k = id === "montana" ? 0.8 + R() * R() * 4.2 : 0.5 + R() * 1.2,
            v = id === "montana" ? 0.36 + R() * 0.2 : 0.4 + R() * 0.15;
          return {
            s,
            x: p.x,
            y: p.y,
            z: p.z,
            ry: R() * 6,
            sc: k,
            sy: k * 0.9,
            c: id === "montana" ? [v, v * 1.0, v * 1.06] : [v * 1.1, v * 1.06, v * 0.95],
          };
        },
        { color: true, paso: 16 },
      );
      if (id === "bosque") {
        const tr = new T.CylinderGeometry(0.34, 0.4, 4.6, 8, 1);
        tr.rotateZ(Math.PI / 2);
        tintaG(tr, 0x6b4a2a, (i) => 0.7 + 0.5 * RS());
        poblar(
          tr,
          matV,
          90,
          24,
          (i) => {
            const s = 120 + R() * (L - 240),
              sg = lado(),
              a = 6.2 + R() * 18;
            if (enCurva(s, sg * a)) return null;
            const p = sitio(s, sg * a, 0.12);
            return { s, x: p.x, y: p.y, z: p.z, ry: R() * 6, sc: 0.8 + R() * 0.8, c: [1, 1, 1] };
          },
          { color: true, paso: 20 },
        );
      }
      // hierba junto al camino
      const hierba = (() => {
        const t = cv(256, 256, (q, w, h) => {
          for (let i = 0; i < 90; i++) {
            const x = 14 + R() * (w - 28),
              l = 80 + R() * 150,
              a = (R() - 0.5) * 0.6;
            const gr = q.createLinearGradient(0, h, 0, h - l);
            gr.addColorStop(0, `hsl(${70 + R() * 20},60%,${18 + R() * 10}%)`);
            gr.addColorStop(1, `hsl(${78 + R() * 30},65%,${44 + R() * 22}%)`);
            q.strokeStyle = gr;
            q.lineWidth = 2.4 + R() * 3.2;
            q.beginPath();
            q.moveTo(x, h);
            q.quadraticCurveTo(x + a * 60, h - l * 0.6, x + a * 140, h - l);
            q.stroke();
          }
        });
        t.anisotropy = 4;
        const m = new T.MeshStandardMaterial({
          map: t,
          alphaTest: 0.35,
          side: T.DoubleSide,
          roughness: 1,
          transparent: false,
        });
        const g1 = new T.PlaneGeometry(1.5, 1.2).translate(0, 0.6, 0),
          g2 = g1.clone().rotateY(Math.PI / 2);
        return { g: PZ.junta([g1, g2]), m };
      })();
      if (id === "bosque")
      poblar(
        hierba.g,
        hierba.m,
        Math.round(1900 * dens),
        260,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = P.mitad + 0.2 + R() * 6;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, 0);
          const k = 0.8 + R() * 1.1;
          return { s, x: p.x, y: p.y, z: p.z, ry: R() * 6, sc: k, c: id === "bosque" ? [0.66, 0.72, 0.42] : [0.78, 0.86, 0.58] };
        },
        { paso: 10 },
      );
    }
    if (id === "pueblo") {
      const pared = (colr) =>
        cv(256, 256, (q, w, h) => {
          q.fillStyle = colr;
          q.fillRect(0, 0, w, h);
          for (let i = 0; i < 1500; i++) {
            q.fillStyle = `rgba(0,0,0,${RS() * 0.06})`;
            q.fillRect(RS() * w, RS() * h, 2, 2);
          }
          for (let fy = 0; fy < 2; fy++)
            for (let fx = 0; fx < 3; fx++) {
              const x = 22 + fx * 78,
                y = 30 + fy * 110;
              q.fillStyle = "#3d2a1c";
              q.fillRect(x - 5, y - 5, 54, 74);
              q.fillStyle = RS() < 0.35 ? "#ffd57a" : "#27384a";
              q.fillRect(x, y, 44, 64);
              q.fillStyle = "#3d2a1c";
              q.fillRect(x + 20, y, 4, 64);
              q.fillRect(x, y + 28, 44, 4);
              q.fillStyle = "#b4472f";
              q.fillRect(x - 6, y + 66, 56, 8);
            }
        });
      const colores = ["#e8d6b0", "#d9a679", "#cfc3a4", "#e8c9a0", "#d8b4a0", "#c9d3c0"];
      const casa = (w, h, d, i) => {
        const m = new T.MeshStandardMaterial({ map: pared(colores[i % colores.length]), roughness: 0.9 });
        m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
        m.map.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 4.5)));
        const cuerpo = new T.BoxGeometry(w, h, d).translate(0, h / 2, 0),
          sh = new T.Shape();
        sh.moveTo(-w / 2 - 0.5, 0);
        sh.lineTo(w / 2 + 0.5, 0);
        sh.lineTo(0, 2 + w * 0.32);
        sh.closePath();
        const te = new T.ExtrudeGeometry(sh, { depth: d + 1, bevelEnabled: false });
        te.translate(0, h, -d / 2 - 0.5);
        const tej = tintaG(te, 0xa8452c, () => 0.85 + RS() * 0.25);
        const ch = tintaG(new T.BoxGeometry(0.7, 2, 0.7).translate(w * 0.25, h + 2.2, 0), 0x7a6a5a);
        return { cuerpo, m, resto: PZ.junta([tej, ch]) };
      };
      const tipos = [
        [8, 8, 9, 0],
        [7, 6.4, 8, 1],
        [9, 9.6, 10, 2],
        [6.5, 7.2, 7, 3],
        [8.4, 6.4, 8, 4],
        [7, 10.4, 7.5, 5],
      ].map(([w, h, d, i]) => casa(w, h, d, i));
      const matTe = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
      const hayC = DE && [0, 1, 2, 3, 4, 5].every((i) => DE.g["casa" + i] && DE.g["casaL" + i]),
        matCasa = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: T.DoubleSide });
      tipos.forEach((t0, ti) => {
        const t = hayC ? { cuerpo: DE.g["casa" + ti], m: matCasa, resto: null } : t0,
          winC = [10, 48];
        poblar(
          t.cuerpo,
          t.m,
          140,
          52,
          (i) => {
            const s = 20 + ((i * 17.3 + ti * 6.1) % (L - 60)),
              sg = i % 2 ? 1 : -1,
              a = P.mitad + 3.4 + [9, 8, 10, 7, 8, 7.5][ti] / 2 + R() * 2;
            if (enCurva(s, sg * a) || (i + ti) % 5 === 0) return null;
            const p = sitio(s, sg * a, 0);
            return {
              s,
              x: p.x,
              y: p.y - 0.4,
              z: p.z,
              ry: p.hd + (sg > 0 ? -Math.PI / 2 : Math.PI / 2) + (R() - 0.5) * 0.08,
              sc: 1,
              c: [1, 1, 1],
            };
          },
          hayC ? { paso: 12, win: winC } : { paso: 18 },
        );
        const it = W.disp[W.disp.length - 1];
        if (it && hayC)
          W.disp.push(
            Dispersa(escena, DE.g["casaL" + ti], matCasa, it.items.map((o) => Object.assign({}, o)), 90, { paso: 12, ex: winC }),
          );
        if (it && t.resto) {
          const rest = Dispersa(
            escena,
            t.resto,
            matTe,
            it.items.map((o) => Object.assign({}, o)),
            52,
            { paso: 18 },
          );
          W.disp.push(rest);
        }
      });
      // farolas y muretes
      const fa = PZ.junta([
        tintaG(new T.CylinderGeometry(0.08, 0.11, 4.6, 8).translate(0, 2.3, 0), 0x2a2a30),
        tintaG(new T.SphereGeometry(0.28, 10, 8).translate(0, 4.7, 0), 0xffe9a8),
      ]);
      poblar(
        hayC && DE.g.farola ? DE.g.farola : fa,
        matV,
        200,
        40,
        (i) => {
          const s = 16 + i * 22,
            sg = i % 2 ? 1 : -1;
          if (s > L - 60) return null;
          const p = sitio(s, sg * (P.mitad + 1.2), 0);
          return { s, x: p.x, y: p.y, z: p.z, ry: hayC && DE.g.farola ? p.hd + (sg > 0 ? -Math.PI / 2 : Math.PI / 2) : 0, sc: 1, c: [1, 1, 1] };
        },
        { paso: 16 },
      );
      const mur = tintaG(new T.BoxGeometry(4, 0.9, 0.6).translate(0, 0.45, 0), 0xb9ad98, () => 0.85 + RS() * 0.3);
      poblar(
        hayC && DE.g.murete ? DE.g.murete : mur,
        matV,
        260,
        90,
        (i) => {
          const s = 12 + i * 8,
            sg = i % 2 ? 1 : -1,
            a = P.mitad + 1.1;
          if (s > L - 40 || enCurva(s, sg * a) || R() < 0.35) return null;
          const p = sitio(s, sg * a, 0);
          return { s, x: p.x, y: p.y - (hayC ? 0.06 : 0), z: p.z, ry: p.hd, sc: 1, c: [1, 1, 1] };
        },
        { paso: 12 },
      );
      // árboles de jardín
      const copa = new T.IcosahedronGeometry(1.8, 1).translate(0, 5.3, 0);
      tintaG(copa, 0x4c8a30, () => 0.8 + RS() * 0.4);
      const tru = tintaG(new T.CylinderGeometry(0.25, 0.35, 4, 7).translate(0, 2, 0), 0x5b3d22);
      poblar(
        PZ.junta([copa, tru.deleteAttribute("uv") || tru]),
        matV,
        200,
        60,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = P.mitad + 12 + R() * 36;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, 0);
          return { s, x: p.x, y: p.y, z: p.z, sc: 0.9 + R() * 0.8, c: [1, 1, 1] };
        },
        { paso: 18 },
      );
    }
    if (id === "granja") {
      const genRoble = (i) => {
          const s = R() * L,
            sg = lado(),
            a = P.mitad + 9 + R() * R() * 90;
          if (enCurva(s, sg * a)) return null;
          if (def.puente && s > def.puente[0] - 30 && s < def.puente[1] + 30 && Math.abs(sg * a) < 45) return null;
          const p = sitio(s, sg * a, -0.2);
          return {
            s,
            x: p.x,
            y: p.y,
            z: p.z,
            ry: R() * 6,
            sc: 0.9 + R() * 1.1,
            c: ((v) => [v, v * 1.02, v * 0.92])(0.8 + R() * 0.4),
          };
        };
      const HR = !!(DE && matHoja && G.roble0_copa);
      if (HR)
        [0, 1, 2].forEach((gi) => {
          const it = items(Math.round(520 * dens / 3), genRoble),
            win = [22, 80];
          it.forEach((q) => {
            q.sc *= 0.85;
            q.c = q.c.map((x) => x * 0.95);
          });
          [
            [G["roble" + gi + "_tr"], matV, G["robleL" + gi + "_tr"], matV],
            [G["roble" + gi + "_copa"], matHoja, G["robleL" + gi + "_copa"], matHoja],
          ].forEach(([gn, mn, gf, mf]) => {
            W.disp.push(Dispersa(escena, gn, mn, it, 90, { color: true, paso: 12, win }));
            W.disp.push(Dispersa(escena, gf, mf, it, 220, { color: true, paso: 12, ex: win }));
          });
        });
      else {
      const roble = (() => {
        const g = [];
        for (let k = 0; k < 4; k++) {
          const c = new T.IcosahedronGeometry(2 + RS() * 1.2, 1);
          c.translate((RS() - 0.5) * 2.6, 5 + RS() * 2, (RS() - 0.5) * 2.6);
          tintaG(c, 0x5a9a30, () => 0.75 + RS() * 0.5);
          g.push(c);
        }
        const t = tintaG(new T.CylinderGeometry(0.3, 0.45, 5, 7).translate(0, 2.5, 0), 0x5b3d22);
        t.deleteAttribute("uv");
        g.push(t);
        return PZ.junta(g);
      })();
      poblar(
        roble,
        matV,
        Math.round(520 * dens),
        160,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = P.mitad + 9 + R() * R() * 90;
          if (enCurva(s, sg * a)) return null;
          if (def.puente && s > def.puente[0] - 30 && s < def.puente[1] + 30 && Math.abs(sg * a) < 45) return null;
          const p = sitio(s, sg * a, -0.2);
          return {
            s,
            x: p.x,
            y: p.y,
            z: p.z,
            ry: R() * 6,
            sc: 0.9 + R() * 1.1,
            c: ((v) => [v, v * 1.02, v * 0.92])(0.8 + R() * 0.4),
          };
        },
        { color: true, paso: 20 },
      );
      }
      // vallas de madera
      const poste = PZ.junta([
        tintaG(new T.BoxGeometry(0.16, 1.25, 0.16).translate(0, 0.62, 0), 0x6a4a2a),
        tintaG(new T.BoxGeometry(3, 0.1, 0.06).translate(1.5, 1.0, 0), 0x8a6a45),
        tintaG(new T.BoxGeometry(3, 0.1, 0.06).translate(1.5, 0.55, 0), 0x8a6a45),
      ]);
      poblar(
        poste,
        matV,
        2000,
        280,
        (i) => {
          const s = 14 + i * 3,
            sg = i % 2 ? 1 : -1;
          if (s > L - 40) return null;
          const a = P.mitad + 2.4;
          if (enCurva(s, sg * a) || (def.puente && s > def.puente[0] - 14 && s < def.puente[1] + 14)) return null;
          const p = sitio(s, sg * a, 0);
          return { s, x: p.x, y: p.y, z: p.z, ry: p.hd + Math.PI / 2, sc: 1, c: [1, 1, 1] };
        },
        { paso: 12 },
      );
      // pacas redondas, graneros
      const paca = G.paca0 || tintaG(
        new T.CylinderGeometry(0.9, 0.9, 1.3, 14).rotateZ(Math.PI / 2).translate(0, 0.9, 0),
        0xdcbb5a,
        () => 0.85 + RS() * 0.3,
      );
      poblar(
        paca,
        matV,
        Math.round(420 * dens),
        100,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = P.mitad + 6 + R() * 50;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, 0);
          return { s, x: p.x, y: p.y, z: p.z, ry: R() * 6, sc: 1.1 + R() * 0.5, c: [1, 1, 1] };
        },
        { paso: 20 },
      );
      const granero = PZ.junta([
          tintaG(new T.BoxGeometry(10, 6, 14).translate(0, 3, 0), 0xa8321f),
          (() => {
            const sh = new T.Shape();
            sh.moveTo(-5.4, 0);
            sh.lineTo(5.4, 0);
            sh.lineTo(0, 4);
            sh.closePath();
            const g = new T.ExtrudeGeometry(sh, { depth: 14.6, bevelEnabled: false });
            g.translate(0, 6, -7.3);
            return tintaG(g, 0x4a3c34);
          })(),
        ]),
        silo = PZ.junta([
          tintaG(new T.CylinderGeometry(2, 2, 11, 14).translate(0, 5.5, 0), 0xcfd6dc),
          tintaG(new T.SphereGeometry(2, 14, 8, 0, 6.3, 0, 1.57).translate(0, 11, 0), 0x9aa3ab),
        ]);
      poblar(
        G.granero0 || granero,
        matV,
        22,
        8,
        (i) => {
          const s = 120 + i * 130 + R() * 60,
            sg = i % 2 ? 1 : -1,
            a = P.mitad + 24 + R() * 40;
          if (s > L - 100 || (def.puente && Math.abs(s - sMed) < 100)) return null;
          const p = sitio(s, sg * a, -0.3);
          return {
            s,
            x: p.x,
            y: p.y,
            z: p.z,
            ry: p.hd + (sg > 0 ? 1.5708 : -1.5708) + (R() - 0.5) * 0.5,
            sc: 1,
            c: [1, 1, 1],
          };
        },
        { paso: 30 },
      );
      poblar(
        G.silo0 || silo,
        matV,
        12,
        5,
        (i) => {
          const s = 200 + i * 230 + R() * 70,
            sg = i % 2 ? -1 : 1,
            a = P.mitad + 40 + R() * 30;
          if (s > L - 100) return null;
          const p = sitio(s, sg * a, -0.3);
          return { s, x: p.x, y: p.y, z: p.z, sc: 1 + R() * 0.3, c: [1, 1, 1] };
        },
        { paso: 30 },
      );
      // molino
      const mp = P.mundo(L * 0.32, -48),
        mol = new T.Group();
      mol.position.set(mp.x, sitio(L * 0.32, -48).y, mp.z);
      {
        const to = G.molino_torre || tintaG(new T.CylinderGeometry(0.8, 1.6, 15, 10).translate(0, 7.5, 0), 0xe8e2d4);
        const m = new T.Mesh(to, matV);
        mol.add(m);
        const asp = new T.Group();
        asp.position.set(0, 14, 1.4);
        if (G.molino_aspas) {
          const ma = new T.Mesh(G.molino_aspas, matV);
          ma.rotation.y = Math.PI;
          asp.add(ma);
        } else
        for (let i = 0; i < 4; i++) {
          const b = new T.Mesh(tintaG(new T.BoxGeometry(1.1, 7.5, 0.12).translate(0, 4.2, 0), 0xf3efe3), matV);
          b.rotation.z = i * 1.5708;
          asp.add(b);
        }
        mol.add(asp);
        mol.rotation.y = 1.2;
        W.molino = asp;
        escena.add(mol);
      }
      // río bajo el puente
      if (def.puente) {
        const ps = def.puente,
          pm = P.at(sMed),
          rr = P.lado(pm.hd),
          w = new T.Mesh(
            new T.PlaneGeometry(260, 30),
            new T.MeshStandardMaterial({
              color: 0x4aa8d8,
              roughness: 0.12,
              metalness: 0.1,
              transparent: true,
              opacity: 0.82,
              envMapIntensity: 1.2,
            }),
          );
        w.rotation.x = -Math.PI / 2;
        w.rotation.z = -pm.hd + Math.PI / 2;
        w.rotation.order = "YXZ";
        w.rotation.set(-Math.PI / 2, 0, 0);
        w.position.set(pm.x, pm.y - 2.1, pm.z);
        const yaw = new T.Group();
        yaw.position.copy(w.position);
        w.position.set(0, 0, 0);
        yaw.rotation.y = pm.hd;
        w.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
        yaw.add(w);
        escena.add(yaw);
        W.rio = w;
      }
    }
    if (id === "montana") {
      // guardarraíles en el lado del precipicio
      const gr = PZ.junta([
        tintaG(new T.BoxGeometry(0.12, 1.0, 0.12).translate(0, 0.5, 0), 0x808790),
        tintaG(new T.BoxGeometry(3.2, 0.28, 0.06).translate(1.6, 0.8, 0), 0xc9ced4),
      ]);
      poblar(
        gr,
        matV,
        900,
        140,
        (i) => {
          const s = 20 + i * 3,
            sg = 1,
            a = P.mitad + 1.7;
          if (s > L - 40 || enCurva(s, a)) return null;
          const p = sitio(s, a, 0);
          return { s, x: p.x, y: p.y, z: p.z, ry: p.hd + Math.PI / 2, sc: 1, c: [1, 1, 1] };
        },
        { paso: 12 },
      );
      // montones de nieve
      const mont = new T.IcosahedronGeometry(1, 1);
      {
        const pp = mont.attributes.position;
        for (let i = 0; i < pp.count; i++) pp.setY(i, Math.max(pp.getY(i), -0.1) * 0.5);
        mont.computeVertexNormals();
        tintaG(mont, 0xf4f7fb);
      }
      poblar(
        mont,
        matV,
        Math.round(420 * dens),
        90,
        (i) => {
          const s = R() * L,
            sg = lado(),
            a = P.mitad + 1.3 + R() * 10;
          if (enCurva(s, sg * a)) return null;
          const p = sitio(s, sg * a, -0.05);
          return { s, x: p.x, y: p.y, z: p.z, sc: 0.8 + R() * 1.6, sy: 0.5 + R() * 0.6, ry: R() * 6, c: [1, 1, 1] };
        },
        { color: true, paso: 12 },
      );
    }
    // espectadores (todos los mundos: salida, meta y curvas)
    ctx.progreso && ctx.progreso("gente");
    const gen = new T.CapsuleGeometry(0.24, 0.9, 3, 8).translate(0, 0.8, 0),
      cab = new T.SphereGeometry(0.2, 8, 6).translate(0, 1.85, 0);
    const gente = PZ.junta([tintaG(gen, 0xffffff), tintaG(cab, 0xe8bf9a)]);
    const cuerpos = [];
    const grupo = (s0, n, sg) => {
      for (let i = 0; i < Math.ceil(n * 0.55); i++) {
        const s = s0 + (R() - 0.5) * 18,
          a = P.mitad + 2.6 + R() * 2.4;
        if (enCurva(s, sg * a)) continue;
        const p = sitio(s, sg * a, 0),
          c = mezcla([0.5, 0.13, 0.09], [0.1, 0.22, 0.45], R());
        const cr = R() < 0.33 ? [0.7, 0.55, 0.08] : R() < 0.5 ? [0.12, 0.38, 0.2] : c;
        cuerpos.push({
          s,
          x: p.x,
          y: p.y,
          z: p.z,
          ry: p.hd + (sg > 0 ? -1.57 : 1.57) + (R() - 0.5) * 0.8,
          sc: 0.9 + R() * 0.22,
          c: cr,
        });
      }
    };
    for (const s0 of [24, P.L - 70, P.L - 46]) {
      grupo(s0, 22, 1);
      grupo(s0, 22, -1);
    }
    O.curvas.forEach((c) => {
      if (Math.abs(c.ang) > 1.2 && R() < 0.8) grupo((c.s0 + c.s1) / 2, 7 + ((R() * 7) | 0), c.lado > 0 ? 1 : -1);
    });
    if (id === "pueblo") for (let s = 60; s < L - 80; s += 70) grupo(s, 8, R() < 0.5 ? 1 : -1);
    if (cuerpos.length) {
      const hayG = DE && [0, 1, 2, 3, 4, 5].every((i) => DE.g["gente" + i]);
      if (hayG) {
        // seis personas de Blender (ropa y pelo en el color de vértice), repartidas por las gradas
        for (let v = 0; v < 6; v++) {
          const its = cuerpos.filter((_, i) => i % 6 === v).map((q) => Object.assign({}, q, { c: [1, 1, 1] }));
          if (its.length) W.disp.push(Dispersa(escena, DE.g["gente" + v], matV, its, 60, { color: true, paso: 16 }));
        }
      } else {
        const g = Dispersa(escena, gente, matV, cuerpos, 260, { color: true, paso: 16 });
        W.disp.push(g);
      }
    }
    W.sitio = sitio;
    W.dens = dens;
    return W;
  }

  /* ---------- relieve especial de cada etapa (puente de la granja, precipicio y pared de la montaña) ---------- */
  function ent_pared(id, P, def, sMed) {
    if (id === "granja" && sMed > 0)
      return (s, d, a, sg) => -3.1 * Math.exp(-Math.pow((s - sMed) / 11, 2)) * sm(P.mitad - 1.5, P.mitad + 2, a);
    if (id === "montana")
      return (s, d, a, sg) => {
        const f = sm(P.mitad + 1.5, P.mitad + 15, a);
        if (sg > 0) {
          const caida = sm(0.1, 0.45, Math.sin(s * 0.0042 + 1.1) * 0.5 + 0.5);
          return -34 * caida * f;
        }
        const pared = sm(0.35, 0.7, Math.sin(s * 0.0051 + 3.4) * 0.5 + 0.5);
        const fw = sm(P.mitad + 1, P.mitad + 8, a),
          // roca real: estratos y desprendimientos (no un plano liso)
          rug = Math.sin(s * 0.19 + a * 0.83) * 0.5 + Math.sin(s * 0.43 - a * 1.37) * 0.32 + Math.sin(a * 2.1 + s * 0.11) * 0.18,
          est = Math.round(a * 0.45) * 0.55 - a * 0.45 * 0.55;
        return 22 * pared * fw * (0.6 + 0.4 * Math.sin(s * 0.07)) + pared * fw * (rug * 2.6 + est * 1.6) * sm(P.mitad + 3, P.mitad + 7, a);
      };
    return null;
  }

  window.DR_MUNDO = { crea, AMB, Dispersa };
})();
