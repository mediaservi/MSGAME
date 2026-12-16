/* MSGAME · DINO SKY / SAUROVAL · FÍSICA Y COLISIONES (v53.60 beta) · mediaservi.com · GPL-3.0
   Mundo estático de colisión: cilindros verticales (troncos, postes, torres), esferas (copas, rocas), cajas giradas en Y (paredes, cubiertas, escalones, vallas)
   y el terreno (función de altura). Sin dependencias: rejilla uniforme de 16 m para no probar cientos de objetos por cuadro.
     F = DS.Fis(alturaFn)         F.cil(x,z,r,y0,y1) · F.esf(x,y,z,r) · F.caja(x,z,hx,hz,rot,y0,y1,{pisa}) · F.listo()
     F.suelo(x,z,yRef,paso)       altura del suelo pisable (terreno o cubierta de una caja «pisa» por debajo de yRef+paso)
     F.pie(p, dx, dz, r, alto)    mueve a pie (p = {x,y,z}), desliza por paredes, sigue el suelo y devuelve true si tocó algo
     F.vuela(esferas, p, v)       resuelve esferas de vuelo contra todo y deja la velocidad deslizando; devuelve {n, pen, nx, ny, nz} */
(function () {
  'use strict';
  const DS = window.DS = window.DS || {};
  const C = 16;
  DS.Fis = function (H) {
    const cel = new Map(), todos = [], K = (i, j) => i * 73856093 ^ j * 19349663;
    const celdas = (x0, z0, x1, z1, fn) => { for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) fn(i, j); };
    const alta = (o, x0, z0, x1, z1) => { todos.push(o); celdas(x0, z0, x1, z1, (i, j) => { const k = K(i, j); let a = cel.get(k); if (!a) cel.set(k, a = []); a.push(o); }); return o; };
    const cerca = (x, z, r, fn) => { const vistos = new Set(); celdas(x - r, z - r, x + r, z + r, (i, j) => { const a = cel.get(K(i, j)); if (a) for (const o of a) if (!vistos.has(o)) { vistos.add(o); fn(o); } }); };
    const F = {
      todos, H,
      cil(x, z, r, y0, y1, ex) { return alta(Object.assign({ t: 0, x, z, r, y0, y1 }, ex), x - r, z - r, x + r, z + r); },
      esf(x, y, z, r, ex) { return alta(Object.assign({ t: 1, x, y, z, r }, ex), x - r, z - r, x + r, z + r); },
      caja(x, z, hx, hz, rot, y0, y1, ex) { const c = Math.cos(rot), s = Math.sin(rot), R = Math.abs(c) * hx + Math.abs(s) * hz, R2 = Math.abs(s) * hx + Math.abs(c) * hz;
        return alta(Object.assign({ t: 2, x, z, hx, hz, c, s, y0, y1 }, ex), x - R, z - R2, x + R, z + R2); },
      listo() { return todos.length; },
      /* altura del suelo bajo (x,z): el terreno o la cubierta más alta de una caja «pisa» cuyo techo no esté más de `paso` por encima de yRef */
      suelo(x, z, yRef, paso) { let h = H(x, z); paso = paso === undefined ? .5 : paso;
        cerca(x, z, 1, o => { if (o.t === 2 && o.pisa) { const dx = x - o.x, dz = z - o.z, lx = dx * o.c + dz * o.s, lz = -dx * o.s + dz * o.c; if (Math.abs(lx) <= o.hx && Math.abs(lz) <= o.hz && o.y1 <= yRef + paso && o.y1 > h) h = o.y1; }
          else if (o.t === 0 && o.pisa) { if (Math.hypot(x - o.x, z - o.z) <= o.r && o.y1 <= yRef + paso && o.y1 > h) h = o.y1; } });
        return h; },
      /* círculo en el plano horizontal contra lo que ocupe de yLo a yHi: suma el empuje a out */
      _empuja(o, x, z, r, yLo, yHi, out) {
        if (o.t !== 1 && (o.y1 <= yLo || o.y0 >= yHi)) return false;
        if (o.t === 0) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = r + o.r; if (d >= m) return false; const n = d > 1e-6 ? 1 / d : 0; out.x += (n ? dx * n : 1) * (m - d); out.z += (n ? dz * n : 0) * (m - d); return true; }
        if (o.t === 2) { const dx = x - o.x, dz = z - o.z, lx = dx * o.c + dz * o.s, lz = -dx * o.s + dz * o.c, cx = Math.max(-o.hx, Math.min(o.hx, lx)), cz = Math.max(-o.hz, Math.min(o.hz, lz)), ex = lx - cx, ez = lz - cz, d2 = ex * ex + ez * ez;
          if (d2 >= r * r) return false; let nx, nz, pen; if (d2 > 1e-10) { const d = Math.sqrt(d2); nx = ex / d; nz = ez / d; pen = r - d; } else { const a = o.hx - Math.abs(lx), b = o.hz - Math.abs(lz); if (a < b) { nx = Math.sign(lx) || 1; nz = 0; pen = a + r; } else { nx = 0; nz = Math.sign(lz) || 1; pen = b + r; } }
          out.x += (nx * o.c - nz * o.s) * pen; out.z += (nx * o.s + nz * o.c) * pen; return true; }
        if (o.t === 1) { const dy = Math.max(yLo - o.y, 0, o.y - yHi), dx = x - o.x, dz = z - o.z, rr = Math.sqrt(Math.max(0, o.r * o.r - dy * dy)); if (rr <= 0) return false; const d = Math.hypot(dx, dz), m = r + rr; if (d >= m) return false; const n = d > 1e-6 ? 1 / d : 0; out.x += (n ? dx * n : 1) * (m - d); out.z += (n ? dz * n : 0) * (m - d); return true; }
        return false; },
      /* a pie: p.y son los pies; r radio; alto 1,7; paso 0,5. Devuelve true si tocó algo */
      pie(p, dx, dz, r, alto, paso) { r = r || .35; alto = alto || 1.7; paso = paso === undefined ? .5 : paso; let choque = false;
        const prueba = (x, z) => { const y = F.suelo(x, z, p.y, paso); if (y - p.y > paso + 1e-3) return false; return true; };
        let nx = p.x + dx, nz = p.z + dz;
        for (let it = 0; it < 3; it++) { const out = { x: 0, z: 0 }; let hit = false; cerca(nx, nz, r + 1.5, o => { if (o.pisa && o.t === 2 && o.y1 <= p.y + paso + .01) return; if (F._empuja(o, nx, nz, r, p.y + paso, p.y + alto, out)) hit = true; });
          if (!hit) break; choque = true; nx += out.x; nz += out.z; }
        if (!prueba(nx, nz)) { if (prueba(nx, p.z)) nz = p.z; else if (prueba(p.x, nz)) nx = p.x; else { nx = p.x; nz = p.z; } choque = true; }
        p.x = nx; p.z = nz; p.y = F.suelo(p.x, p.z, p.y, paso); return choque; },
      /* esferas de vuelo [{x,y,z,r}] relativas al cuerpo p: empuja p y deja v deslizando */
      vuela(esf, p, v, rebote) { let n = 0, pen = 0, ax = 0, ay = 0, az = 0; rebote = rebote === undefined ? .12 : rebote;
        const aplica = (nx, ny, nz, d) => { p.x += nx * d; p.y += ny * d; p.z += nz * d; const vn = v.x * nx + v.y * ny + v.z * nz; if (vn < 0) { v.x -= (1 + rebote) * vn * nx; v.y -= (1 + rebote) * vn * ny; v.z -= (1 + rebote) * vn * nz; } n++; pen = Math.max(pen, d); ax += nx; ay += ny; az += nz; };
        for (let it = 0; it < 4; it++) { const n0 = n;
          for (const s of esf) { const sx = s.x + p.x, sy = s.y + p.y, sz = s.z + p.z, r = s.r;
            const hh = Math.max(H(sx, sz), H(sx + r * .7, sz), H(sx - r * .7, sz), H(sx, sz + r * .7), H(sx, sz - r * .7));
            if (sy - r < hh) { const e = .6, gx = H(sx + e, sz) - H(sx - e, sz), gz = H(sx, sz + e) - H(sx, sz - e), l = Math.hypot(gx, 2 * e, gz); aplica(-gx / l, 2 * e / l, -gz / l, hh - (sy - r)); }
            cerca(sx, sz, r + 1, o => { let px, py, pz, lim = r;
              if (o.t === 1) { px = sx - o.x; py = sy - o.y; pz = sz - o.z; lim = r + o.r; }
              else if (o.t === 0) { const ddx = sx - o.x, ddz = sz - o.z, dd = Math.hypot(ddx, ddz), k = dd > o.r ? o.r / dd : 1, cy = Math.max(o.y0, Math.min(o.y1, sy)); px = sx - (o.x + ddx * k); py = sy - cy; pz = sz - (o.z + ddz * k); if (dd < o.r && cy === sy) { px = ddx; pz = ddz; py = 0; lim = o.r + r; const l0 = Math.hypot(px, pz) || 1e-6; if (l0 >= lim) return; aplica(px / l0, 0, pz / l0, lim - l0); return; } }
              else { const dx = sx - o.x, dz = sz - o.z, lx = dx * o.c + dz * o.s, lz = -dx * o.s + dz * o.c, cx = Math.max(-o.hx, Math.min(o.hx, lx)), cz = Math.max(-o.hz, Math.min(o.hz, lz)), cy = Math.max(o.y0, Math.min(o.y1, sy)), ex = lx - cx, ey = sy - cy, ez = lz - cz;
                if (ex === 0 && ey === 0 && ez === 0) { aplica(0, 1, 0, (o.y1 - sy) + r); return; } px = ex * o.c - ez * o.s; pz = ex * o.s + ez * o.c; py = ey; }
              const l = Math.hypot(px, py, pz) || 1e-6; if (l >= lim) return; aplica(px / l, py / l, pz / l, lim - l); }); }
          if (n === n0) break; }
        return { n, pen, nx: ax, ny: ay, nz: az }; }
    };
    return F;
  };
})();
