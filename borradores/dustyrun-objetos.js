/* MSGAME · DUSTY RUN · los objetos del juego en pantalla (GPL-3.0 · mediaservi.com)
   Fardos, vallas, conos, troncos, rocas, cajas y barriles; vacas, tractores, policía y rocas que ruedan; rayos, billetes y copa;
   cintas de turbo, puertas de tiempo, arcos de salida y meta, y la plataforma de cada rampa. Todo se recorta por s (solo lo que hay cerca) y se reutiliza. */
(function () {
  "use strict";
  const T = THREE,
    PZ = window.DR_PIEZAS,
    U = DR_PISTA.u,
    cl = U.cl;
  const M = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o));

  function crea(ctx) {
    const RS = DR_JUEGO.rnd((ctx.def.id + "~" + "o").split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 11));
    const { escena, P, def, O, W, cv } = ctx,
      G = {},
      raiz = new T.Group();
    escena.add(raiz);
    const uT = { value: 0 },
      vis = []; // vis: { s, g, vive }
    const C = { cvTex: cv, T3: { env: ctx.env } };
    let PD = null;
    try {
      PD = PZ.piezasD(C, PZ.piezas(C), uT);
    } catch (e) {
      console.warn("DUSTY piezas", e);
    }
    const hd2 = (p) => p.hd;
    const colocar = (g, s, d, dy, ry) => {
      const p = P.mundo(s, d);
      g.position.set(p.x, p.y + (dy || 0), p.z);
      g.rotation.y = p.hd + (ry || 0);
    };
    // ---- construcciones sueltas ----
    const mArr = {
      madera: M({ color: 0x8a5a2c, roughness: 0.9 }),
      corteza: M({ color: 0x5a3b20, roughness: 1 }),
      roca: M({ color: 0x77757a, roughness: 0.95 }),
      azul: M({ color: 0x2a6ac8, roughness: 0.5, metalness: 0.2 }),
      rojo: M({ color: 0xc83a2a, roughness: 0.5, metalness: 0.2 }),
      acero: M({ color: 0xb7bcc4, roughness: 0.4, metalness: 0.8 }),
    };
    const caja = () => {
      const g = new T.Group();
      [
        [0, 0.45, 0, 1],
        [0.05, 1.4, 0.05, 0.85],
      ].forEach(([x, y, z, k]) => {
        const m = new T.Mesh(
          new T.BoxGeometry(0.9 * k, 0.9 * k, 0.9 * k),
          M({
            map: cv(64, 64, (q, w, h) => {
              q.fillStyle = "#b07a42";
              q.fillRect(0, 0, w, h);
              q.strokeStyle = "#6a4220";
              q.lineWidth = 5;
              q.strokeRect(2, 2, w - 4, h - 4);
              q.beginPath();
              q.moveTo(2, 2);
              q.lineTo(w - 2, h - 2);
              q.moveTo(w - 2, 2);
              q.lineTo(2, h - 2);
              q.stroke();
            }),
          }),
        );
        m.position.set(x, y * k + (k < 1 ? 0.0 : 0), z);
        m.castShadow = true;
        g.add(m);
      });
      return g;
    };
    const barril = () => {
      const g = new T.Group(),
        c = RS() < 0.5 ? mArr.azul : mArr.rojo,
        b = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, 0.95, 16), c);
      b.position.y = 0.48;
      b.castShadow = true;
      g.add(b);
      [0.2, 0.75].forEach((y) => {
        const a = new T.Mesh(new T.CylinderGeometry(0.47, 0.47, 0.06, 16), mArr.acero);
        a.position.y = y;
        g.add(a);
      });
      return g;
    };
    const tronco = (w) => {
      const g = new T.Group(),
        l = new T.Mesh(new T.CylinderGeometry(0.36, 0.4, w, 10), mArr.corteza);
      l.rotation.z = Math.PI / 2;
      l.position.y = 0.42;
      l.castShadow = true;
      g.add(l);
      return g;
    };
    const roca = (r) => {
      const ge = new T.IcosahedronGeometry(r, 1),
        p = ge.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const f = 1 + (Math.sin(i * 7.7) * 0.5 + Math.sin(i * 3.1) * 0.5) * 0.2;
        p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.85, p.getZ(i) * f);
      }
      ge.computeVertexNormals();
      const m = new T.Mesh(ge, mArr.roca);
      m.position.y = r * 0.7;
      m.castShadow = true;
      const g = new T.Group();
      g.add(m);
      g.userData.rueda = m;
      return g;
    };
    const vaca = () => {
      const g = new T.Group(),
        pat = M({
          map: cv(128, 64, (q, w, h) => {
            q.fillStyle = "#f4f1ea";
            q.fillRect(0, 0, w, h);
            q.fillStyle = "#1a1a1c";
            for (let i = 0; i < 7; i++) {
              q.beginPath();
              q.ellipse(RS() * w, RS() * h, 8 + RS() * 16, 6 + RS() * 10, RS() * 3, 0, 6.3);
              q.fill();
            }
          }),
          roughness: 0.9,
        });
      const cu = new T.Mesh(new T.BoxGeometry(0.8, 0.8, 1.9), pat);
      cu.position.y = 1.05;
      cu.castShadow = true;
      g.add(cu);
      const ca = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.55), pat);
      ca.position.set(0, 1.2, 1.15);
      g.add(ca);
      const ho = new T.Mesh(new T.BoxGeometry(0.4, 0.24, 0.22), M({ color: 0xe8a0a0 }));
      ho.position.set(0, 1.12, 1.45);
      g.add(ho);
      [
        [-0.32, 1.0],
        [0.32, 1.0],
        [-0.32, -0.8],
        [0.32, -0.8],
      ].forEach(([x, z], i) => {
        const l = new T.Mesh(new T.BoxGeometry(0.18, 0.8, 0.18), pat);
        l.position.set(x, 0.4, z);
        g.add(l);
        (g.userData.patas = g.userData.patas || []).push(l);
      });
      const co = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.5), mArr.corteza);
      co.position.set(0, 1.2, -1.1);
      co.rotation.x = 0.6;
      g.add(co);
      g.scale.setScalar(1.12);
      return g;
    };
    const tractor = () => {
      const g = new T.Group(),
        ro = M({ color: 0x3f8a3f, roughness: 0.5, metalness: 0.3 }),
        ne = M({ color: 0x151515, roughness: 0.9 });
      const cu = new T.Mesh(new T.BoxGeometry(1.3, 1.1, 2.6), ro);
      cu.position.set(0, 1.15, 0.5);
      cu.castShadow = true;
      g.add(cu);
      const ca = new T.Mesh(new T.BoxGeometry(1.3, 1.25, 1.3), M({ color: 0x2f6a30, roughness: 0.5 }));
      ca.position.set(0, 2.1, -0.6);
      g.add(ca);
      const ve = new T.Mesh(new T.BoxGeometry(1.34, 0.8, 1.2), M({ color: 0x4a6a80, roughness: 0.2, metalness: 0.5 }));
      ve.position.set(0, 2.2, -0.6);
      g.add(ve);
      [
        [-0.9, -0.8, 0.75],
        [0.9, -0.8, 0.75],
        [-0.75, 1.3, 0.48],
        [0.75, 1.3, 0.48],
      ].forEach(([x, z, r]) => {
        const w = new T.Mesh(new T.CylinderGeometry(r, r, 0.45, 16), ne);
        w.rotation.z = Math.PI / 2;
        w.position.set(x, r, z);
        w.castShadow = true;
        g.add(w);
      });
      return g;
    };
    const policia = () => {
      const g = new T.Group();
      try {
        const src = ctx.coches && ctx.coches.scene.getObjectByName("policia");
        if (src) {
          const p = src.clone(true);
          p.scale.setScalar(0.95);
          g.add(p);
        }
      } catch (e) {}
      if (!g.children.length) {
        const b = new T.Mesh(new T.BoxGeometry(1.8, 1.2, 4), M({ color: 0xf0f0f4 }));
        b.position.y = 0.9;
        g.add(b);
      }
      const r = new T.Mesh(
          new T.BoxGeometry(0.4, 0.16, 0.3),
          M({ color: 0xff2a2a, emissive: 0xff2a2a, emissiveIntensity: 1.4 }),
        ),
        az = new T.Mesh(
          new T.BoxGeometry(0.4, 0.16, 0.3),
          M({ color: 0x2a6aff, emissive: 0x2a6aff, emissiveIntensity: 1.4 }),
        );
      r.position.set(-0.3, 1.85, 0.1);
      az.position.set(0.3, 1.85, 0.1);
      g.add(r, az);
      g.userData.luces = [r, az];
      return g;
    };
    // ---- versiones Blender (objetos.glb / decorado.glb); si no cargan, quedan las primitivas de abajo ----
    const DG = ctx.deco && ctx.deco.g,
      mV = M({ vertexColors: true, roughness: 0.85 }),
      ms = (n) => {
        const m = new T.Mesh(DG[n], mV);
        m.castShadow = true;
        return m;
      };
    const mRocaO = M({ vertexColors: true, color: 0x8f8a84, roughness: 0.95 });
    const B = {
      caja: () => {
        const g = new T.Group(),
          a = ms("caja0"),
          b = ms("caja1");
        b.position.set(0.05, 0.9, 0.05);
        b.rotation.y = 0.35;
        g.add(a, b);
        return g;
      },
      barril: () => {
        const g = new T.Group();
        g.add(ms(RS() < 0.5 ? "barril_azul" : "barril_rojo"));
        return g;
      },
      tronco: (w) => {
        const g = new T.Group(),
          m = ms("tronco_c");
        m.scale.x = w;
        g.add(m);
        return g;
      },
      roca: (r) => {
        const g = new T.Group(),
          m = ms("roca" + Math.floor(RS() * 3));
        m.geometry.computeBoundingSphere();
        m.material = mRocaO;
        m.scale.set(1, 1.3, 1).multiplyScalar(r / m.geometry.boundingSphere.radius);
        g.add(m);
        g.userData.rueda = m;
        return g;
      },
      vaca: () => {
        const g = new T.Group();
        g.add(ms("vaca_cuerpo"));
        g.userData.patas = [0, 1, 2, 3].map((i) => {
          const l = ms("vaca_pata" + i),
            p = DG["vaca_pata" + i].userData.pos || [0, 0, 0];
          l.position.set(p[0], p[1], p[2]);
          g.add(l);
          return l;
        });
        g.scale.setScalar(1.12);
        return g;
      },
      tractor: () => {
        const g = new T.Group();
        g.add(ms("tractor"));
        return g;
      },
    };
    const ok = (n) => DG && DG[n];
    const tieneB = {
      caja: ok("caja0") && ok("caja1"),
      barril: ok("barril_azul") && ok("barril_rojo"),
      tronco: ok("tronco_c"),
      roca: ok("roca0") && ok("roca1") && ok("roca2"),
      vaca: ok("vaca_cuerpo") && ok("vaca_pata3"),
      tractor: ok("tractor"),
    };
    // ---- construcción por tipo ----
    const proto = (o) => {
      let g;
      if (tieneB[o.k]) g = B[o.k](o.k === "tronco" ? o.rd * 2 + 1.2 : o.rd * 0.95);
      else if (o.k === "fardo" && PD) g = PD.muro(o.w, 0);
      else if (o.k === "valla" && PD) g = PD.muro(o.w, 1);
      else if (o.k === "cono") {
        const c = ctx.coches && ctx.coches.scene.getObjectByName("cono");
        g = new T.Group();
        if (c) {
          const k = c.clone(true);
          k.scale.setScalar(1.3);
          g.add(k);
        } else g.add(new T.Mesh(new T.ConeGeometry(0.3, 0.7, 12), M({ color: 0xff7a1a })));
      } else if (o.k === "tronco") g = tronco(o.rd * 2 + 1.2);
      else if (o.k === "roca") g = roca(o.rd * 0.95);
      else if (o.k === "caja") g = caja();
      else if (o.k === "barril") g = barril();
      else if (o.k === "vaca") g = vaca();
      else if (o.k === "tractor") g = tractor();
      else if (o.k === "policia") g = policia();
      else g = new T.Group();
      g.traverse((m) => {
        if (m.isMesh) {
          m.castShadow = o.k !== "valla";
        }
      });
      return g;
    };
    O.obst.concat(O.dyn).forEach((o) => {
      const g = proto(o);
      g.visible = false;
      raiz.add(g);
      o.vis = g;
      if (o.dyn === undefined) o.dyn = O.dyn.includes(o);
      o.base = o.dyn ? 0 : 0;
      const gira =
        o.k === "tronco" || o.k === "fardo" || o.k === "valla" || o.k === "caja" || o.k === "barril" || o.k === "cono"
          ? 0
          : 0;
      o.ryo =
        (o.k === "tronco" ? Math.PI / 2 : 0) +
        (o.k === "fardo" || o.k === "valla" ? Math.PI / 2 : 0) +
        (o.dyn ? 0 : (((o.s * 7.13) % 1) - 0.5) * 0.25);
    });
    // premios
    const crP = (k) => {
      if (!PD) return new T.Group();
      const f = { rayo: "⚡", billete: "💸", copa: "🏆" }[k];
      const g = PD[f]();
      return g;
    };
    O.picks.forEach((p) => {
      const g = crP(p.k);
      g.visible = false;
      raiz.add(g);
      p.vis = g;
      if (p.k === "copa") g.scale.setScalar(1.6);
      p.ph = RS() * 6;
    });
    // cintas de turbo
    const tPad = cv(128, 256, (q, w, h) => {
      q.fillStyle = "rgba(255,200,40,.0)";
      q.clearRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const y = h - 20 - i * 50;
        q.fillStyle = i % 2 ? "#ffd23f" : "#ff8a1f";
        q.beginPath();
        q.moveTo(w / 2, y - 34);
        q.lineTo(w - 10, y + 6);
        q.lineTo(w - 38, y + 6);
        q.lineTo(w / 2, y - 22);
        q.lineTo(38, y + 6);
        q.lineTo(10, y + 6);
        q.closePath();
        q.fill();
      }
    });
    O.pads.forEach((p) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(5.6, 11),
        new T.MeshBasicMaterial({
          map: tPad,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          fog: true,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      const g = new T.Group();
      g.add(m);
      m.position.y = 0.08;
      m.rotation.z = 0;
      colocar(g, p.s, p.d, 0, Math.PI);
      const a = P.at(p.s - 5),
        b = P.at(p.s + 5);
      g.rotation.order = "YXZ";
      g.rotation.x = -Math.atan2(b.y - a.y, 10) * 1;
      g.visible = false;
      raiz.add(g);
      p.vis = g;
    });
    // arcos: salida, puertas y meta
    const arco = (txt, sub, c1, c2, w) => {
      const g = new T.Group(),
        ancho = P.mitad + 2.2,
        pm = M({ color: 0x23242b, roughness: 0.5, metalness: 0.5 });
      [-ancho, ancho].forEach((x) => {
        const p = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 6.4, 10), pm);
        p.position.set(x, 3.2, 0);
        p.castShadow = true;
        g.add(p);
      });
      const tx = cv(1024, 160, (q, w2, h) => {
        const gr = q.createLinearGradient(0, 0, w2, 0);
        gr.addColorStop(0, c1);
        gr.addColorStop(1, c2);
        q.fillStyle = gr;
        q.fillRect(0, 0, w2, h);
        q.fillStyle = "rgba(255,255,255,.2)";
        for (let i = -2; i < 20; i++) {
          q.beginPath();
          q.moveTo(i * 90, 0);
          q.lineTo(i * 90 + 40, 0);
          q.lineTo(i * 90 - 20, h);
          q.lineTo(i * 90 - 60, h);
          q.fill();
        }
        const LG0 = window.DR_LOGO;
        if (txt === "DUSTY RUN" && LG0 && LG0.complete && LG0.naturalWidth) {
          q.fillStyle = "rgba(14,10,24,.82)";
          q.fillRect(0, 0, w2, h);
          const hh = h * 0.94,
            ww = (hh * LG0.naturalWidth) / LG0.naturalHeight;
          q.drawImage(LG0, w2 / 2 - ww / 2, (h - hh) / 2, ww, hh);
          q.fillStyle = "#ffd23f";
          for (let i = 0; i < 2; i++) {
            q.fillRect(i ? w2 - 140 : 20, h * 0.42, 120, h * 0.16);
          }
          return;
        }
        q.fillStyle = "#fff";
        q.strokeStyle = "#111";
        q.lineWidth = 12;
        q.font = '400 92px RS,"Arial Black",sans-serif';
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.strokeText(txt, w2 / 2, h / 2 + 4);
        q.fillText(txt, w2 / 2, h / 2 + 4);
      });
      const bn = new T.Mesh(new T.BoxGeometry(ancho * 2 + 0.6, 1.6, 0.24), [
        M({ color: 0x23242b }),
        M({ color: 0x23242b }),
        M({ color: 0x23242b }),
        M({ color: 0x23242b }),
        M({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.45 }),
        M({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.25 }),
      ]);
      bn.position.y = 6.2;
      bn.castShadow = true;
      g.add(bn);
      g.userData.banner = bn;
      return g;
    };
    const meta = arco("META", "", "#111", "#111");
    {
      const t = cv(512, 160, (q, w, h) => {
        for (let i = 0; i < 16; i++)
          for (let j = 0; j < 5; j++) {
            q.fillStyle = (i + j) % 2 ? "#111" : "#f6f6f2";
            q.fillRect((i * w) / 16, (j * h) / 5, w / 16 + 1, h / 5 + 1);
          }
        q.fillStyle = "rgba(255,210,63,.95)";
        q.strokeStyle = "#111";
        q.lineWidth = 10;
        q.font = '400 96px RS,"Arial Black",sans-serif';
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.strokeText("META", w / 2, h / 2 + 4);
        q.fillText("META", w / 2, h / 2 + 4);
      });
      meta.userData.banner.material[4] = M({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 });
      meta.userData.banner.material[5] = meta.userData.banner.material[4];
    }
    colocar(meta, P.L - 62, 0, 0, 0);
    raiz.add(meta);
    G.meta = meta;
    const sal = arco("DUSTY RUN", "", "#ff8a1f", "#7b3fe4");
    colocar(sal, 22, 0, 0, 0);
    raiz.add(sal);
    O.puertas.forEach((g, i) => {
      const a = arco("+" + def.bonus + " s", "", "#12a85a", "#0b6b3a");
      colocar(a, g.s, 0, 0, 0);
      raiz.add(a);
      g.vis = a;
    });
    // rampas (plataforma de tablones + flechas)
    P.rampas.forEach((r) => {
      const g = new T.Group();
      const tx = cv(128, 256, (q, w, h) => {
        q.fillStyle = "#9b6a3a";
        q.fillRect(0, 0, w, h);
        for (let i = 0; i < 16; i++) {
          q.fillStyle = i % 2 ? "rgba(0,0,0,.14)" : "rgba(255,230,180,.1)";
          q.fillRect(0, i * 16, w, 16);
          q.fillStyle = "rgba(0,0,0,.3)";
          q.fillRect(0, i * 16, w, 2);
        }
        for (let i = 0; i < 3; i++) {
          const y = 70 + i * 60;
          q.fillStyle = "#ffd23f";
          q.beginPath();
          q.moveTo(w / 2, y - 22);
          q.lineTo(w - 24, y + 10);
          q.lineTo(w - 52, y + 10);
          q.lineTo(w / 2, y - 6);
          q.lineTo(52, y + 10);
          q.lineTo(24, y + 10);
          q.fill();
        }
      });
      const n = 10,
        pos = [],
        uv = [],
        ind = [];
      for (let i = 0; i <= n; i++) {
        const s = r.s + (i / n) * r.l * 1.0,
          p = P.at(s),
          rr = P.lado(p.hd);
        [-1, 1].forEach((sg, j) => {
          pos.push(p.x + rr[0] * sg * 2.6, p.y + 0.06, p.z + rr[1] * sg * 2.6);
          uv.push(j, (i / n) * 2.2);
        });
        if (i < n) {
          const a = i * 2;
          ind.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const ge = new T.BufferGeometry();
      ge.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      ge.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      ge.setIndex(ind);
      ge.computeVertexNormals();
      const m = new T.Mesh(ge, M({ map: tx, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3 }));
      m.receiveShadow = true;
      g.add(m);
      const sg = new T.Group();
      colocar(sg, r.s - 22, P.mitad + 1.3, 0, 0);
      const pl = new T.Mesh(
        new T.BoxGeometry(2, 1.6, 0.12),
        M({
          map: cv(128, 100, (q, w, h) => {
            q.fillStyle = "#ffd23f";
            q.fillRect(0, 0, w, h);
            q.fillStyle = "#111";
            q.beginPath();
            q.moveTo(w * 0.2, h * 0.78);
            q.lineTo(w * 0.8, h * 0.78);
            q.lineTo(w * 0.62, h * 0.3);
            q.closePath();
            q.fill();
            q.strokeStyle = "#111";
            q.lineWidth = 8;
            q.strokeRect(4, 4, w - 8, h - 8);
          }),
        }),
      );
      pl.position.y = 2;
      sg.add(pl);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 8), mArr.acero);
      pole.position.y = 1.2;
      sg.add(pole);
      g.add(sg);
      g.visible = false;
      raiz.add(g);
      r.vis = g;
    });
    // ventana
    const WIN = 330,
      ATRAS = 70,
      VIS = [].concat(O.obst, O.dyn, O.picks, O.pads, O.puertas, P.rampas);
    const info = { t: 0 };
    function actualiza(c, dt, t, cam) {
      uT.value = t;
      info.t = t;
      const s = c.s;
      for (const o of VIS) {
        const g = o.vis;
        if (!g) continue;
        const dist = o.s - s,
          ver =
            dist > -ATRAS &&
            dist < WIN &&
            !o.oculta &&
            !(o.ok === true) &&
            !(o.hecha === true && o.vis && o.vis.userData.pad);
        if (g.visible !== ver) g.visible = ver;
        if (!ver) continue;
      }
      // posición de cada visible
      for (const o of O.obst) {
        if (!o.vis || !o.vis.visible) continue;
        if (o.vuela) {
          const v = o.vuela,
            g = o.vis,
            p = P.mundo(o.s, o.d);
          g.position.set(p.x, p.y + Math.max(0, 3.4 * v.t - 7 * v.t * v.t), p.z);
          g.rotation.y = p.hd + o.ryo + v.t * 3;
          g.rotation.x = v.t * 4;
          o.s += v.vs * dt;
          o.d += v.vd * dt;
          v.vs *= 0.98;
          v.t += dt;
          if (v.t > 1.6) o.oculta = true;
        } else if (!o.pos) {
          colocar(o.vis, o.s, o.d, 0, o.ryo);
          o.pos = true;
        }
      }
      for (const o of O.dyn) {
        if (!o.vis || !o.vis.visible) continue;
        const g = o.vis,
          p = P.mundo(o.s, o.d);
        g.position.set(p.x, p.y + (o.vuela ? Math.max(0, 3.4 * o.vuela.t - 7 * o.vuela.t * o.vuela.t) : 0), p.z);
        if (o.k === "vaca") {
          const mueve = o.estado === "cruza" || o.estado === "cruza2";
          g.rotation.y =
            p.hd +
            (mueve
              ? (((o.lado > 0 ? 1 : -1) * -Math.PI) / 2) * 1
              : (((o.lado > 0 ? -1 : 1) * Math.PI) / 2) * 0 + (o.lado > 0 ? Math.PI / 2 : -Math.PI / 2));
          if (o.estado === "cruza" || o.estado === "cruza2")
            g.rotation.y = p.hd + (o.lado > 0 ? -Math.PI / 2 : Math.PI / 2) * -1;
          const pa = g.userData.patas;
          if (pa)
            pa.forEach((l, i) => {
              l.rotation.x = mueve ? Math.sin(t * 7 + i * 1.6) * 0.6 : 0;
            });
          if (o.vuela) {
            g.rotation.x = o.vuela.t * 4;
          }
        } else if (o.k === "policia") {
          g.rotation.y = p.hd + Math.sin(t * 0.5 + o.s * 0.01) * 0.05;
          const ls = g.userData.luces;
          if (ls) {
            const on = Math.floor(t * 7) % 2;
            ls[0].material.emissiveIntensity = on ? 2 : 0.1;
            ls[1].material.emissiveIntensity = on ? 0.1 : 2;
          }
          if (o.vuela) {
            g.rotation.x = o.vuela.t * 3;
          }
        } else if (o.k === "tractor") g.rotation.y = p.hd + Math.sin(t * 0.4) * 0.03;
        else if (o.k === "roca") {
          g.rotation.y = p.hd;
          const m = g.userData.rueda;
          if (m) m.rotation.z = -(o.lado > 0 ? -1 : 1) * (o.rodar || 0);
        }
      }
      for (const p of O.picks) {
        const g = p.vis;
        if (!g || !g.visible) continue;
        const q = P.mundo(p.s, p.d);
        const bob = Math.sin(t * 3 + p.ph) * 0.12 + (p.k === "billete" ? 0.55 : p.k === "copa" ? 0.15 : 0.55);
        g.position.set(q.x, q.y + bob, q.z);
        g.rotation.y = t * (p.k === "billete" ? 2.2 : 1.6) + p.ph;
        if (p.k === "billete" && g.userData.alas)
          g.userData.alas.forEach((a, i) => {
            a.rotation.z = (i ? -1 : 1) * Math.sin(t * 14) * 0.55;
          });
      }
      for (const r of P.rampas) {
      }
      const b = meta.userData.banner;
      if (b) b.material.forEach((m) => {});
    }
    return { actualiza, uT, raiz, G, rompe: (o) => {} };
  }
  window.DR_OBJETOS = { crea };
})();
