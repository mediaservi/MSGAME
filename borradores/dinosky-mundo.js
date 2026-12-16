/* MSGAME · DINO SKY / SAUROVAL · EL MUNDO (v53.60 beta) · mediaservi.com · GPL-3.0
   Terreno de la isla Sauroval (malla en 25 trozos, normales suaves, altura exacta para la física), agua con profundidad y espuma de orilla,
   cielo con sol, nubes, árboles de 3 especies con viento (instancias por trozos), rocas, y la ESTACIÓN BASE: plaza empedrada, Casa del Valle,
   muelle de carga y descarga con dos Pteranodon, torre-mirador con escalera de caracol transitable y vallas.
   DS.mundo(THREE, escena, { cal: 'alta'|'media'|'baja' }) → { H, F, spawn, dock, pois, torre, actualiza(t, cam) } */
(function () {
  'use strict';
  const DS = window.DS = window.DS || {};
  const TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), SS = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function hash2(i, j) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn(x, z) { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function fbm(x, z, o) { let s = 0, a = .5, f = 1, n = 0; for (let k = 0; k < o; k++) { s += a * vn(x * f, z * f); n += a; f *= 2.03; a *= .5; } return s / n; }

  /* ---------- altura del mundo ---------- */
  const PH = 18, SEA = 0, VOL = { x: -250, z: -210 }, CAN = { x: 215, z: -185 }, LAG = { x: 120, z: 170 };
  function alturaBase(x, z) {
    const r = Math.hypot(x, z), warp = (fbm(x / 150 + 7, z / 150, 3) - .5) * 150, isla = 1 - SS(300, 440, r + warp);
    let h = 5 + (fbm(x / 170, z / 170, 4) - .5) * 30 + (fbm(x / 55, z / 55, 3) - .5) * 6 + (fbm(x / 15, z / 15, 2) - .5) * 1.3;
    const dv = Math.hypot(x - VOL.x, z - VOL.z), cono = Math.max(0, 1 - dv / 190); h += 120 * Math.pow(cono, 1.55) * (.92 + .16 * fbm(x / 40, z / 40, 2)); h -= 62 * SS(46, 14, dv) * Math.pow(cono, .4);
    const dc = Math.hypot(x - CAN.x, z - CAN.z); h -= 24 * SS(120, 96, dc); h += 9 * (SS(150, 118, dc) - SS(118, 100, dc)) * isla;
    const dl = Math.hypot(x - LAG.x, z - LAG.z); h -= 17 * SS(92, 48, dl);
    h = mix(-22, h, isla);
    const dm = Math.hypot(x, z), m = SS(96, 50, dm); h = mix(h, PH, m);   /* meseta de la estación: plana de r<50, falda hasta r=96 */
    return h;
  }
  const HALF = 500, NC = 250, DX = HALF * 2 / NC, NV = NC + 1, G = new Float32Array(NV * NV);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) G[j * NV + i] = alturaBase(-HALF + i * DX, -HALF + j * DX);
  function H(x, z) { let u = (x + HALF) / DX, v = (z + HALF) / DX; if (u < 0 || v < 0 || u >= NC || v >= NC) return -22; const i = u | 0, j = v | 0, fx = u - i, fz = v - j, a = G[j * NV + i], b = G[j * NV + i + 1], c = G[(j + 1) * NV + i + 1], d = G[(j + 1) * NV + i];
    return fx >= fz ? a + (b - a) * fx + (c - b) * fz : a + (c - d) * fx + (d - a) * fz; }
  function normal(x, z, out) { const e = DX * .6, gx = H(x + e, z) - H(x - e, z), gz = H(x, z + e) - H(x, z - e), l = Math.hypot(gx, 2 * e, gz); out[0] = -gx / l; out[1] = 2 * e / l; out[2] = -gz / l; return out; }

  /* ---------- texturas por código ---------- */
  function lienzo(n) { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; }
  function textura(T, c, rep) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; if (rep) t.repeat.set(rep, rep); return t; }
  function texMadera(T) { const [c, x] = lienzo(512), R = rng(11); const N = 8; for (let k = 0; k < N; k++) { const w = 512 / N, g = 120 + R() * 40, col = `rgb(${g + 40},${g * .66 + 22},${g * .38 + 10})`; x.fillStyle = col; x.fillRect(k * w, 0, w, 512);
      for (let l = 0; l < 46; l++) { x.strokeStyle = `rgba(40,22,10,${.05 + R() * .12})`; x.lineWidth = .6 + R() * 1.6; x.beginPath(); const px = k * w + R() * w; x.moveTo(px, 0); for (let y = 0; y <= 512; y += 32) x.lineTo(px + Math.sin(y * .02 + l) * 3 + (R() - .5) * 2, y); x.stroke(); }
      x.fillStyle = 'rgba(30,16,8,.85)'; x.fillRect(k * w, 0, 2.5, 512); x.fillStyle = 'rgba(20,10,5,.7)'; for (let y = 40; y < 512; y += 170) { x.beginPath(); x.arc(k * w + 10, y, 2.2, 0, TAU); x.arc(k * w + w - 10, y + 60, 2.2, 0, TAU); x.fill(); } }
    return textura(T, c); }
  function texPiedra(T) { const [c, x] = lienzo(512), R = rng(7); x.fillStyle = '#3d372f'; x.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 120; k++) { const cx = R() * 512, cy = R() * 512, rx = 20 + R() * 20, ry = 14 + R() * 14, g = 120 + R() * 55; for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { x.fillStyle = `rgb(${g + 14},${g + 4},${g - 14})`; x.beginPath(); x.ellipse(cx + ox, cy + oy, rx, ry, R() * 3, 0, TAU); x.fill(); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.stroke(); } }
    const d = x.getImageData(0, 0, 512, 512), D = d.data; for (let i = 0; i < D.length; i += 4) { const n = (hash2(i >> 2 & 511, i >> 11) - .5) * 26; D[i] += n; D[i + 1] += n; D[i + 2] += n; } x.putImageData(d, 0, 0); return textura(T, c); }
  function texTejas(T) { const [c, x] = lienzo(512), R = rng(5); x.fillStyle = '#4a2418'; x.fillRect(0, 0, 512, 512); const fil = 14, w = 512 / 10;
    for (let f = fil; f >= 0; f--) for (let k = -1; k < 11; k++) { const px = k * w + (f % 2) * w / 2, py = f * (512 / fil) * .9, g = 118 + R() * 36; x.fillStyle = `rgb(${g + 62},${g * .55 + 20},${g * .35 + 8})`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + w, py); x.lineTo(px + w, py + 26); x.arc(px + w / 2, py + 26, w / 2, 0, Math.PI); x.closePath(); x.fill(); x.strokeStyle = 'rgba(30,10,6,.55)'; x.lineWidth = 1.6; x.stroke(); }
    return textura(T, c); }
  function texDetalle(T) { const [c, x] = lienzo(256), d = x.createImageData(256, 256), D = d.data; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const n = .5 * hash2(i, j) + .3 * vn(i / 4, j / 4) + .2 * vn(i / 16, j / 16), g = 150 + n * 90; const k = (j * 256 + i) * 4; D[k] = D[k + 1] = D[k + 2] = g; D[k + 3] = 255; } x.putImageData(d, 0, 0); return textura(T, c); }
  function texNube(T) { const [c, x] = lienzo(128), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return textura(T, c); }
  /* iconos de los carteles (sin texto): 0 vuelo, 1 torre/escalera, 2 casa, 3 salida */
  function texIcono(T, k) { const [c, x] = lienzo(256); x.fillStyle = '#1f3a4a'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#f2d27a'; x.lineWidth = 10; x.strokeRect(10, 10, 236, 236); x.fillStyle = '#f2d27a'; x.strokeStyle = '#f2d27a'; x.lineJoin = 'round'; x.lineCap = 'round';
    if (k === 0) { x.beginPath(); x.moveTo(30, 150); x.quadraticCurveTo(80, 90, 128, 128); x.quadraticCurveTo(176, 90, 226, 150); x.quadraticCurveTo(176, 120, 128, 156); x.quadraticCurveTo(80, 120, 30, 150); x.fill(); x.fillRect(118, 120, 20, 70); x.beginPath(); x.moveTo(128, 82); x.lineTo(176, 70); x.lineTo(130, 104); x.fill(); }
    else if (k === 1) { x.lineWidth = 14; x.beginPath(); for (let i = 0; i < 5; i++) { x.moveTo(50 + i * 34, 210 - i * 34); x.lineTo(84 + i * 34, 210 - i * 34); x.lineTo(84 + i * 34, 176 - i * 34); } x.stroke(); }
    else if (k === 2) { x.beginPath(); x.moveTo(40, 130); x.lineTo(128, 56); x.lineTo(216, 130); x.lineTo(196, 130); x.lineTo(196, 206); x.lineTo(60, 206); x.lineTo(60, 130); x.closePath(); x.fill(); x.fillStyle = '#1f3a4a'; x.fillRect(110, 150, 36, 56); }
    else { x.lineWidth = 16; x.beginPath(); x.moveTo(50, 128); x.lineTo(190, 128); x.moveTo(140, 80); x.lineTo(196, 128); x.lineTo(140, 176); x.stroke(); }
    return textura(T, c); }

  /* ---------- acumulador de geometría por material (para fundir la estación en pocas mallas) ---------- */
  function Acum(T) { const L = {};
    const get = k => L[k] || (L[k] = { p: [], n: [], u: [], c: [], i: [], cnt: 0 });
    const tmp = new T.Vector3(), m3 = new T.Matrix3(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(1, 1, 1), P = new T.Vector3();
    function mete(k, g, m, col, uvs) { const a = get(k), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; m3.getNormalMatrix(m);
      for (let v = 0; v < p.count; v++) { tmp.fromBufferAttribute(p, v).applyMatrix4(m); a.p.push(tmp.x, tmp.y, tmp.z); tmp.fromBufferAttribute(n, v).applyMatrix3(m3).normalize(); a.n.push(tmp.x, tmp.y, tmp.z); const uv = uvs ? uvs(v) : [u.getX(v), u.getY(v)]; a.u.push(uv[0], uv[1]); if (col) a.c.push(col[0], col[1], col[2]); else a.c.push(1, 1, 1); }
      const ix = g.index; for (let v = 0; v < ix.count; v++) a.i.push(ix.getX(v) + a.cnt); a.cnt += p.count; }
    const A = { L,
      /* caja redondeada centrada en (x,y,z), tamaño (w,h,d), giro Euler (rx,ry,rz), radio r, color opcional, mosaico de textura cada `tile` metros */
      caja(k, x, y, z, w, h, d, ry, o) { o = o || {}; const r = Math.min(o.r === undefined ? .05 : o.r, w / 2 - .001, h / 2 - .001, d / 2 - .001), g = new T.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position, n = g.attributes.normal, hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, tl = o.tile || 2;
        for (let v = 0; v < p.count; v++) { const px = p.getX(v), py = p.getY(v), pz = p.getZ(v), ix = cl(px, -hx, hx), iy = cl(py, -hy, hy), iz = cl(pz, -hz, hz); let nx = px - ix, ny = py - iy, nz = pz - iz; const l = Math.hypot(nx, ny, nz) || 1; if (r > 0) { p.setXYZ(v, ix + nx / l * r, iy + ny / l * r, iz + nz / l * r); n.setXYZ(v, nx / l, ny / l, nz / l); } }
        const per = 9; E.set(o.rx || 0, ry || 0, o.rz || 0, 'YXZ'); Q.setFromEuler(E); M.compose(P.set(x, y, z), Q, S);
        mete(k, g, M, o.col, v => { const f = (v / per) | 0, px = p.getX(v), py = p.getY(v), pz = p.getZ(v); return f < 2 ? [pz / tl + .5 * d / tl, py / tl + .5 * h / tl] : f < 4 ? [px / tl + .5 * w / tl, pz / tl + .5 * d / tl] : [px / tl + .5 * w / tl, py / tl + .5 * h / tl]; }); g.dispose(); },
      cil(k, x, y, z, r0, r1, h, seg, o) { o = o || {}; const g = new T.CylinderGeometry(r1, r0, h, seg || 14, 1); E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); Q.setFromEuler(E); M.compose(P.set(x, y, z), Q, S); mete(k, g, M, o.col); g.dispose(); },
      esf(k, x, y, z, r, o) { o = o || {}; const g = new T.SphereGeometry(r, o.seg || 14, o.seg ? o.seg * .7 | 0 : 10); S.set(o.sx || 1, o.sy || 1, o.sz || 1); Q.identity(); M.compose(P.set(x, y, z), Q, S); mete(k, g, M, o.col); S.set(1, 1, 1); g.dispose(); },
      /* tejado a dos aguas: cumbrera a lo largo de X local, ancho d, alto alt, vuelo extra */
      tejado(k, x, y, z, largo, ancho, alt, ry, esp) { esp = esp || .18; const ang = Math.atan2(alt, ancho / 2), lado = Math.hypot(alt, ancho / 2) + .5;
        for (const s of [-1, 1]) { const cy = Math.cos(ry), sy = Math.sin(ry), lx = 0, lz = s * (ancho / 4 + .02); const px = x + lx * cy + lz * sy, pz = z - lx * sy + lz * cy; A.caja(k, px, y + alt / 2 - Math.cos(ang) * esp * .5, pz, largo + 1.2, esp, lado, ry, { rx: -s * ang, r: .04, tile: 3 }); } },
      malla(mats) { const out = new T.Group(); for (const k in L) { const a = L[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(a.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(a.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(a.c, 3)); g.setIndex(a.i); const m = new T.Mesh(g, mats[k]); m.name = 'est_' + k; out.add(m); } return out; } };
    return A; }

  /* ---------- árboles, palmeras y rocas (geometría base; se instancian por trozos) ---------- */
  function Kc(T, h) { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; }
  function geoBase(T) {
    const col = (arr, c, k) => { arr.push(c.r * k, c.g * k, c.b * k); };
    const unir = gs => { const P = [], N = [], C = [], I = []; let o = 0; for (const g of gs) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); const ix = g.index.array; for (let i = 0; i < ix.length; i++) I.push(ix[i] + o); o += g.attributes.position.count; } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); return G; };
    const tubo = (pts, rad, seg, c0, c1) => { const P = [], C = [], I = [], n = pts.length; for (let i = 0; i < n; i++) { const t = i / (n - 1), r = rad(t), a = pts[i], b = pts[Math.min(n - 1, i + 1)], b0 = pts[Math.max(0, i - 1)], dir = new T.Vector3().subVectors(b, b0).normalize(), u = new T.Vector3(1, 0, 0).cross(dir).normalize(); if (u.lengthSq() < .01) u.set(0, 0, 1); const w = new T.Vector3().crossVectors(dir, u).normalize(); const cc = c0.clone().lerp(c1, t);
        for (let s = 0; s <= seg; s++) { const an = s / seg * TAU, v = u.clone().multiplyScalar(Math.cos(an) * r).addScaledVector(w, Math.sin(an) * r).add(a); P.push(v.x, v.y, v.z); col(C, cc, .85 + .3 * hash2(s, i)); } }
      for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, c, b, b, c, d); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const blob = (cx, cy, cz, r, sc, cbase, cluz, seed, seg) => { const g = new T.SphereGeometry(r, seg || 16, (seg || 16) * .72 | 0), p = g.attributes.position, C = []; const nv = new T.Vector3();
      for (let v = 0; v < p.count; v++) { nv.fromBufferAttribute(p, v).normalize(); const d = 1 + (fbm(nv.x * 2.6 + seed, nv.y * 2.6 + nv.z * 2.1, 3) - .5) * .5 + (hash2(v, seed) - .5) * .03; p.setXYZ(v, cx + nv.x * r * d * (sc[0] || 1), cy + nv.y * r * d * (sc[1] || 1), cz + nv.z * r * d * (sc[2] || 1));
        const top = cl(nv.y * .5 + .5, 0, 1), k = .52 + .62 * top, c = cbase.clone().lerp(cluz, Math.pow(top, 1.4) * .85); col(C, c, k * (.9 + .2 * hash2(v, seed + 3))); }
      g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; };
    const cono = (cy, r, h, seg, cbase, cluz, seed) => { const P = [], C = [], I = [], rows = 3; for (let f = 0; f <= rows; f++) { const t = f / rows; for (let s = 0; s <= seg; s++) { const an = s / seg * TAU, rr = r * (1 - t) * (1 + (hash2(s % seg, seed + f) - .5) * .32 * (f === 0 ? 1 : .5)), y = cy + h * t - (f === 0 ? 0 : Math.sin(an * 3 + seed) * .12); P.push(Math.cos(an) * rr, y + (f === 0 ? -.5 : 0) * (.5 + .5 * Math.sin(an * 5 + seed)), Math.sin(an) * rr); col(C, cbase.clone().lerp(cluz, t * .8), .55 + .6 * t); } }
      for (let f = 0; f < rows; f++) for (let s = 0; s < seg; s++) { const a = f * (seg + 1) + s, b = a + 1, c = a + seg + 1, d = c + 1; I.push(a, b, c, b, d, c); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const corteza = Kc(T, 0x5a3b22), corteza2 = Kc(T, 0x8a6a46);
    const G = {};
    { const tr = tubo([0, 1, 2, 3, 4, 5.2].map(i => new T.Vector3(Math.sin(i * .5) * .18, i, Math.cos(i * .4) * .1)), t => .46 * (1 - t * .55), 8, corteza, corteza2);
      const v1 = Kc(T, 0x2f8a3a), v2 = Kc(T, 0x8cd44a);
      const gr = [tr, blob(0, 5.9, 0, 2.9, [1, .86, 1], v1, v2, 1, 22), blob(1.8, 5.1, .6, 2.1, [1, .9, 1], Kc(T, 0x3b9b3e), v2, 2, 18), blob(-1.6, 5.3, -.9, 2.3, [1, .9, 1], Kc(T, 0x2a7c34), Kc(T, 0x7cc044), 3, 18)];
      for (let q = 0; q < 9; q++) { const a = q * 2.4 + .5, h = 4.6 + hash2(q, 7) * 2.6, rr = 2.2 + hash2(q, 9) * 1.3; gr.push(blob(Math.cos(a) * rr, h, Math.sin(a) * rr, .95 + hash2(q, 11) * .5, [1, .8, 1], Kc(T, q % 2 ? 0x3aa043 : 0x2c8a3a), Kc(T, 0xa4e056), 20 + q, 10)); }
      G.latifolio = unir(gr); }
    { const tr = tubo([0, 1.5, 3, 4.5, 6].map(i => new T.Vector3(0, i, 0)), t => .5 * (1 - t * .6), 8, Kc(T, 0x4a2f1c), corteza);
      const a = Kc(T, 0x1d5a3a), b = Kc(T, 0x56a560);
      G.conifera = unir([tr, cono(2.2, 3.7, 4.4, 20, a, b, 1), cono(4.6, 3.0, 4.2, 20, a, b, 2), cono(6.9, 2.3, 4.0, 18, a, b, 3), cono(9.0, 1.5, 3.6, 16, a, b, 4)]); }
    { const pts = []; for (let i = 0; i <= 8; i++) pts.push(new T.Vector3(Math.sin(i * .22) * 1.0 * (i / 8), i * .9, 0)); const tr = tubo(pts, t => .3 * (1 - t * .45), 7, Kc(T, 0x6b5033), Kc(T, 0x9a7a52)); const top = pts[8], P = [], C = [], I = [];
      for (let f = 0; f < 10; f++) { const an = f / 10 * TAU, base = P.length / 3; for (let i = 0; i <= 7; i++) { const t = i / 7, w = Math.sin(Math.PI * Math.pow(t, .6)) * .5 + .02, rr = 2.9 * t, y = top.y + Math.sin(t * 1.6) * .8 - t * t * 1.9, bx = top.x + Math.cos(an) * rr, bz = Math.sin(an) * rr;
          for (const s of [-1, 1]) { P.push(bx - Math.sin(an) * w * s, y, bz + Math.cos(an) * w * s); col(C, Kc(T, 0x3fa24a).lerp(Kc(T, 0xa8d85a), t * .6), .7 + .4 * (1 - t)); } }
        for (let i = 0; i < 7; i++) { const a = base + i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const gf = new T.BufferGeometry(); gf.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gf.setAttribute('color', new T.Float32BufferAttribute(C, 3)); gf.setIndex(I); gf.computeVertexNormals(); G.palmera = unir([tr, gf]); }
    { const g = new T.SphereGeometry(1, 16, 12), p = g.attributes.position, C = [], nv = new T.Vector3(); for (let v = 0; v < p.count; v++) { nv.fromBufferAttribute(p, v).normalize(); const d = .74 + fbm(nv.x * 1.8 + 9, nv.y * 1.8 + nv.z * 1.6, 3) * .55; const ang = Math.abs(nv.y) > .98 ? 0 : 1; p.setXYZ(v, nv.x * d * 1.15, nv.y * d * .72 + .26, nv.z * d); const est = Math.sin((nv.y * d) * 9) * .5 + .5, top = nv.y > .55 ? (nv.y - .55) * 1.8 : 0; const c = Kc(T, 0x7d7468).lerp(Kc(T, 0xa49a88), est * .55).lerp(Kc(T, 0x4f8a3c), Math.min(1, top) * .7); col(C, c, .62 + .5 * (nv.y * .5 + .5)); }
      g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); G.roca = g; }
    return G; }

  /* ---------- el mundo ---------- */
  DS.mundo = function (T, escena, op) {
    op = op || {}; const cal = op.cal || 'alta', UT = { value: 0 }, F = DS.Fis(H), R = rng(20260);
    const lumens = { alta: 1, media: .62, baja: .4 }[cal] || 1;
    const sRGB = T.sRGBEncoding;
    /* cielo, luces y niebla */
    const horiz = Kc(T, 0xcfe6f2); escena.background = horiz.clone(); escena.fog = new T.FogExp2(horiz.getHex(), cal === 'baja' ? .0019 : .00125);
    const hemi = new T.HemisphereLight(0xd8ecff, 0x8f7c52, .95), sol = new T.DirectionalLight(0xfff0d2, 1.45); sol.position.set(-.55, .7, -.45).multiplyScalar(400); escena.add(hemi, sol, sol.target);
    const cielo = new T.Mesh(new T.SphereGeometry(1800, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uSol: { value: sol.position.clone().normalize() } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uSol; void main(){ float h = clamp(vD.y,-.2,1.); vec3 hor = vec3(.81,.9,.95), zen = vec3(.2,.43,.82), pie = vec3(.62,.72,.8);
        vec3 c = mix(hor, zen, pow(clamp(h,0.,1.),.55)); c = mix(c, pie, smoothstep(0.,-.2,vD.y)); float s = max(dot(normalize(vD), uSol),0.); c += vec3(1.,.82,.5)*pow(s,8.)*.35 + vec3(1.,.95,.8)*pow(s,400.)*1.6; c += vec3(.4,.3,.2)*pow(s,2.)*.12*(1.-clamp(vD.y*2.,0.,1.));
        gl_FragColor = vec4(pow(c, vec3(2.2)), 1.); 
#include <encodings_fragment>
 }` }));
    cielo.renderOrder = -10; cielo.frustumCulled = false; escena.add(cielo);
    { const NN = 70, pos = new Float32Array(NN * 3), tam = new Float32Array(NN), col = new Float32Array(NN * 3), r2 = rng(3); for (let i = 0; i < NN; i++) { const g = (i / 6 | 0), an = hash2(g, 5) * TAU, d = 250 + hash2(g, 9) * 650, bx = Math.cos(an) * d, bz = Math.sin(an) * d, by = 150 + hash2(g, 2) * 120; pos.set([bx + (r2() - .5) * 90, by + (r2() - .5) * 18, bz + (r2() - .5) * 90], i * 3); tam[i] = 90 + r2() * 90; const k = .94 + r2() * .06; col.set([k, k, 1], i * 3); }
      const gn = new T.BufferGeometry(); gn.setAttribute('position', new T.BufferAttribute(pos, 3)); gn.setAttribute('size', new T.BufferAttribute(tam, 1)); gn.setAttribute('color', new T.BufferAttribute(col, 3));
      const tn = texNube(T), mn = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: tn }, uH: { value: 520 } }, vertexColors: true,
        vertexShader: 'attribute float size; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = size * (520. / -mv.z); gl_Position = projectionMatrix*mv; }',
        fragmentShader: 'uniform sampler2D map; varying vec3 vC; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC, t.a*.85); }' }); const nubes = new T.Points(gn, mn); nubes.frustumCulled = false; nubes.renderOrder = -5; escena.add(nubes); }

    /* terreno en 5×5 trozos con normales suaves y color por altura/pendiente */
    const tDet = texDetalle(T), tPlaza = texPiedra(T), cuerpo = new T.Group(); escena.add(cuerpo);
    const nrm = [0, 1, 0], cSand = Kc(T, 0xe3cf9a), cGr1 = Kc(T, 0x4f9a3c), cGr2 = Kc(T, 0x86c24a), cRock = Kc(T, 0x8a8174), cAsh = Kc(T, 0x4a4540), cSoil = Kc(T, 0xb9774a), cPaved = Kc(T, 0xb4ab9a), cLava = Kc(T, 0x7a3a22), cWet = Kc(T, 0xb7a470);
    const matT = new T.MeshStandardMaterial({ vertexColors: true, map: tDet, roughness: .95, metalness: 0 }); matT.map.repeat.set(1, 1);
    matT.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'); };
    const TR = 5, per = NC / TR, plazaR = 36;
    for (let cj = 0; cj < TR; cj++) for (let ci = 0; ci < TR; ci++) { const P = [], N = [], U = [], Cc = [], I = [], w = per + 1;
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const gi = ci * per + i, gj = cj * per + j, x = -HALF + gi * DX, z = -HALF + gj * DX, y = G[gj * NV + gi]; P.push(x, y, z); normal(x, z, nrm); N.push(nrm[0], nrm[1], nrm[2]); U.push(x / 7, z / 7);
        const pen = 1 - nrm[1], rn = fbm(x / 30, z / 30, 3), c = new T.Color();
        const dv = Math.hypot(x - VOL.x, z - VOL.z), dc = Math.hypot(x - CAN.x, z - CAN.z), dm = Math.hypot(x, z);
        c.copy(cGr1).lerp(cGr2, rn * 1.2 - .1); if (y > 26) c.lerp(cRock, SS(26, 70, y) * .8); if (dv < 190) c.lerp(cAsh, SS(190, 90, dv) * .85); if (dv < 40) c.lerp(cLava, SS(40, 20, dv));
        if (dc < 120) c.lerp(cSoil, SS(124, 96, dc) * .9); if (y < 3.2) c.lerp(cSand, SS(3.2, 1.0, y)); if (y < .5) c.lerp(cWet, SS(.5, -1.5, y)); if (pen > .22) c.lerp(cRock, SS(.22, .5, pen));
        if (dm < plazaR + 2) c.lerp(cPaved, SS(plazaR + 2, plazaR - 3, dm)); const k = .92 + .16 * hash2(gi, gj); Cc.push(c.r * k * 1.25, c.g * k * 1.25, c.b * k * 1.25); }
      for (let j = 0; j < per; j++) for (let i = 0; i < per; i++) { const a = j * w + i, b = a + 1, c = a + w + 1, d = a + w; I.push(a, d, c, a, c, b); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeBoundingSphere();
      const m = new T.Mesh(g, matT); m.name = 'terreno'; cuerpo.add(m); }
    /* la plaza empedrada: disco por encima del terreno plano */
    { const g = new T.CircleGeometry(plazaR, 72); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 5, p.getZ(i) / 5); tPlaza.repeat.set(1, 1);
      const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tPlaza, roughness: .9, color: 0xd8d0c0 })); m.position.y = PH + .03; m.receiveShadow = true; escena.add(m); }

    /* el agua con profundidad (espuma en la orilla, turquesa somero y azul hondo) */
    { const dt = new Uint8Array(NV * NV * 4); for (let i = 0; i < NV * NV; i++) { const d = cl((G[i] + 26) / 70, 0, 1); dt[i * 4] = d * 255 | 0; dt[i * 4 + 3] = 255; } const tx = new T.DataTexture(dt, NV, NV, T.RGBAFormat); tx.magFilter = tx.minFilter = T.LinearFilter; tx.needsUpdate = true;
      const U = { uT: UT, uH: { value: tx }, uSol: { value: sol.position.clone().normalize() }, fogColor: { value: horiz.clone() }, fogDensity: { value: escena.fog.density } };
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
        vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
        fragmentShader: `varying vec3 vW; uniform float uT; uniform sampler2D uH; uniform vec3 uSol, fogColor; uniform float fogDensity;
          float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
          void main(){ vec2 uv = (vW.xz + ${HALF}.) / ${(HALF * 2).toFixed(1)}; float dh = texture2D(uH, uv).r * 70. - 26.; float prof = max(0., -dh);
            vec2 q = vW.xz * .09 + vec2(uT*.05, uT*.03); float w = n(q*3.) + n(q*7.+uT*.1)*.5 + n(vW.xz*.4 + uT*.2)*.25; vec3 N = normalize(vec3((n(q*6.+1.7)-.5)*.35, 1., (n(q*6.+9.3)-.5)*.35));
            vec3 V = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(N,V),0.), 3.); vec3 hor = vec3(.62,.76,.88);
            vec3 sh = vec3(.12,.7,.72), dp = vec3(.02,.2,.42); vec3 c = mix(sh, dp, smoothstep(.2, 11., prof)); c = mix(c, hor, fr*.55);
            float spec = pow(max(dot(reflect(-normalize(uSol), N), V),0.), 90.); c += vec3(1.,.95,.8)*spec*.9;
            float esp = smoothstep(.9, 0., prof + (w-.9)*.5) * (.65 + .35*sin(uT*1.6 + w*8.)); c = mix(c, vec3(1.), clamp(esp,0.,1.)*.85);
            float al = clamp(.35 + prof*.5 + fr*.35 + esp, 0., .94); float df = length(vW - cameraPosition); float ff = 1. - exp(-fogDensity*fogDensity*df*df); c = mix(pow(c, vec3(2.2)), fogColor, ff);
            gl_FragColor = vec4(c, al); 
#include <encodings_fragment>
 }` });
      const ag = new T.Mesh(new T.PlaneGeometry(2400, 2400, 1, 1), mat); ag.rotation.x = -Math.PI / 2; ag.position.y = SEA; ag.name = 'agua'; ag.renderOrder = 2; escena.add(ag); }

    /* ---------- flora por trozos ---------- */
    const GB = geoBase(T), mats = {};
    const matArb = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0, side: T.DoubleSide });
    matArb.onBeforeCompile = sh => { sh.uniforms.uT = UT; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float ph = instanceMatrix[3].x*.07 + instanceMatrix[3].z*.05; float sw = clamp(position.y/9., 0., 1.); sw *= sw;
      transformed.x += sin(uT*1.2 + ph + position.y*.3)*.16*sw*4.; transformed.z += cos(uT*.9 + ph*1.3)*.12*sw*4.;
      #endif`); };
    const matRoca = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
    const cuentas = { alta: [330, 280, 70, 150], media: [210, 180, 45, 100], baja: [120, 110, 28, 70] }[cal] || [330, 280, 70, 150];
    const pois = [], bosque = [], trozosIM = [], fr = new T.Frustum(), mpv = new T.Matrix4();
    const pon = (nombre, geo, mat, n, reglas, colis) => {
      const trozos = new Map(); let hechos = 0, intentos = 0;
      while (hechos < n && intentos++ < n * 40) { const x = (R() - .5) * 940, z = (R() - .5) * 940, y = H(x, z); const r0 = Math.hypot(x, z); if (r0 < 66 || y < reglas.ymin || y > reglas.ymax) continue; normal(x, z, nrm); if (nrm[1] < reglas.pend) continue;
        if (reglas.fuera && reglas.fuera(x, z, y)) continue; let bien = true; for (const q of bosque) { if (Math.abs(q.x - x) < 6 && Math.abs(q.z - z) < 6 && Math.hypot(q.x - x, q.z - z) < q.r + reglas.r) { bien = false; break; } } if (!bien) continue;
        const s = reglas.s0 + R() * (reglas.s1 - reglas.s0), yaw = R() * TAU; bosque.push({ x, z, r: reglas.r * s }); hechos++;
        const k = ((x + HALF) / 200 | 0) + ((z + HALF) / 200 | 0) * 5; let tz = trozos.get(k); if (!tz) trozos.set(k, tz = []); tz.push({ x, y: y - .15, z, s, yaw }); colis(x, y, z, s, yaw); }
      const dummy = new T.Object3D(), color = new T.Color();
      trozos.forEach(arr => { const im = new T.InstancedMesh(geo, mat, arr.length); arr.forEach((a, i) => { dummy.position.set(a.x, a.y, a.z); dummy.rotation.set(0, a.yaw, 0); dummy.scale.setScalar(a.s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); const t = hash2(i, a.x | 0); color.setRGB(.88 + t * .24, .9 + (1 - t) * .16, .88 + t * .2); im.setColorAt(i, color); });
        im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; { const bs = new T.Sphere(); const pts = arr.map(a => new T.Vector3(a.x, a.y + 4, a.z)); new T.Box3().setFromPoints(pts).getBoundingSphere(bs); bs.radius += 16; im.userData.bs = bs; trozosIM.push(im); } im.name = nombre; cuerpo.add(im); }); return hechos; };
    const rot = (ox, oz, yaw) => [ox * Math.cos(yaw) + oz * Math.sin(yaw), -ox * Math.sin(yaw) + oz * Math.cos(yaw)];
    const fueraV = (x, z, y) => Math.hypot(x - VOL.x, z - VOL.z) < 60 || Math.hypot(x - CAN.x, z - CAN.z) < 108 || Math.hypot(x - LAG.x, z - LAG.z) < 55 && y < 2;
    const nLat = pon('latifolios', GB.latifolio, matArb, cuentas[0], { ymin: 2.4, ymax: 40, pend: .86, s0: .85, s1: 1.45, r: 3.6, fuera: fueraV }, (x, y, z, s, yaw) => { F.cil(x, z, .5 * s, y, y + 5.2 * s);
      for (const [ox, oy, oz, r] of [[0, 5.9, 0, 2.75], [1.8, 5.1, .6, 1.95], [-1.6, 5.3, -.9, 2.15]]) { const [rx, rz] = rot(ox * s, oz * s, yaw); F.esf(x + rx, y + oy * s, z + rz, r * s); } });
    const nCon = pon('coniferas', GB.conifera, matArb, cuentas[1], { ymin: 12, ymax: 80, pend: .8, s0: .85, s1: 1.5, r: 3.2, fuera: fueraV }, (x, y, z, s) => { F.cil(x, z, .5 * s, y, y + 6 * s); F.esf(x, y + 4 * s, z, 3.1 * s); F.esf(x, y + 7.4 * s, z, 2.1 * s); F.esf(x, y + 10 * s, z, 1.1 * s); });
    const nPal = pon('palmeras', GB.palmera, matArb, cuentas[2], { ymin: 1.0, ymax: 4.2, pend: .93, s0: .9, s1: 1.4, r: 3, fuera: (x, z, y) => Math.hypot(x, z) < 90 }, (x, y, z, s, yaw) => { const [rx, rz] = rot(.78 * s, 0, yaw); F.cil(x + rx * .5, z + rz * .5, .32 * s, y, y + 7.2 * s); F.esf(x + rx, y + 7.6 * s, z + rz, 2.4 * s); });
    const nRoc = pon('rocas', GB.roca, matRoca, cuentas[3], { ymin: 0, ymax: 110, pend: .0, s0: .8, s1: 3.6, r: 2.2, fuera: (x, z) => Math.hypot(x - CAN.x, z - CAN.z) < 100 || Math.hypot(x, z) < 70 }, (x, y, z, s) => { F.esf(x, y + .3 * s, z, .86 * s); });

    /* ---------- la estación base ---------- */
    const A = Acum(T), tM = texMadera(T), tP = texPiedra(T), tT = texTejas(T);
    const mM = new T.MeshStandardMaterial({ map: tM, vertexColors: true, roughness: .78 }), mP = new T.MeshStandardMaterial({ map: tP, vertexColors: true, roughness: .92 }), mT = new T.MeshStandardMaterial({ map: tT, vertexColors: true, roughness: .8, side: T.DoubleSide }), mL = new T.MeshStandardMaterial({ vertexColors: true, color: 0xd8a63a, metalness: .85, roughness: .32 });
    const mCl = new T.MeshStandardMaterial({ vertexColors: true, color: 0x2b6a8a, roughness: .85 }), mLuz = new T.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffd27a, emissiveIntensity: 2.2, vertexColors: true });
    const estMats = { madera: mM, piedra: mP, tejas: mT, laton: mL, tela: mCl, luz: mLuz };
    const col = (h, k) => { const c = Kc(T, h), kk = k || 1; return [c.r * kk, c.g * kk, c.b * kk]; };
    const cm = col(0xd9b98a, 1), cm2 = col(0xb88a58), cp = col(0xd5cbb6), ct = col(0xffffff);
    const ESTA = { x: 0, z: 0 };
    /* Casa del Valle (recepción): cimiento de piedra, paredes de tablas, vigas, porche con postes y tejado a dos aguas */
    { const cx = -20, cz = -9, w = 20, d = 12, alt = 5.4, y0 = PH;
      A.caja('piedra', cx, y0 + .5, cz, w + .6, 1.0, d + .6, 0, { r: .15, col: cp, tile: 3 }); A.caja('madera', cx, y0 + 1 + (alt - 1) / 2, cz, w, alt - 1, d, 0, { r: .12, col: cm, tile: 2.4 });
      for (let i = -3; i <= 3; i++) A.caja('madera', cx + i * (w / 6), y0 + alt / 2 + .5, cz + d / 2 + .08, .34, alt - 1, .3, 0, { r: .08, col: cm2 }), A.caja('madera', cx + i * (w / 6), y0 + alt / 2 + .5, cz - d / 2 - .08, .34, alt - 1, .3, 0, { r: .08, col: cm2 });
      A.caja('madera', cx, y0 + alt - .15, cz + d / 2 + .1, w + .4, .4, .4, 0, { r: .1, col: cm2 }); A.caja('madera', cx, y0 + alt - .15, cz - d / 2 - .1, w + .4, .4, .4, 0, { r: .1, col: cm2 });
      A.tejado('tejas', cx, y0 + alt, cz, w, d + 1.8, 3.6, 0, .22);
      A.caja('madera', cx + w / 2 + 3, y0 + 1.1, cz, 6, .25, 9, 0, { r: .06, col: cm, tile: 1.5 });   /* porche: suelo de tablas hacia el este */
      for (const dz of [-4, 4]) for (const dx of [1, 5.5]) A.cil('madera', cx + w / 2 + dx, y0 + 2.7, cz + dz, .22, .26, 3.2, 10, { col: cm2 });
      A.caja('madera', cx + w / 2 + 3.3, y0 + 4.35, cz, 6.6, .35, 9.6, 0, { r: .08, col: cm2 }); A.tejado('tejas', cx + w / 2 + 3.3, y0 + 4.5, cz, 8.8, 7.6, 1.6, Math.PI / 2, .16);
      A.caja('madera', cx + w / 2 + .05, y0 + 2.8, cz, .2, 3.6, 2.8, 0, { r: .06, col: col(0x6a3a1e) }); A.cil('laton', cx + w / 2 + .2, y0 + 2.7, cz + 1.0, .07, .07, .06, 10, { rz: Math.PI / 2 });
      for (const dz of [-3.5, 3.5]) { A.caja('madera', cx + w / 2 + .05, y0 + 3.1, cz + dz, .16, 1.4, 1.5, 0, { r: .05, col: col(0x365b73) }); A.cil('luz', cx + w / 2 + 6.1, y0 + 3.3, cz + dz * 1.15, .22, .22, .5, 12); }
      F.caja(cx, cz, w / 2 + .3, d / 2 + .3, 0, y0, y0 + alt + 3.6); F.caja(cx + w / 2 + 3, cz, 3, 4.5, 0, y0, y0 + 1.1 + .125, { pisa: true }); for (const dz of [-4, 4]) for (const dx of [1, 5.5]) F.cil(cx + w / 2 + dx, cz + dz, .26, y0, y0 + 4.4); }
    /* el muelle de carga y descarga: tablas, pilotes, barandillas y dos puestos de montura */
    const DOCK = { x0: 14, x1: 42, zc: 2, an: 11, y: PH + .75 };
    { const cx = (DOCK.x0 + DOCK.x1) / 2, L = DOCK.x1 - DOCK.x0, y = DOCK.y;
      for (let i = 0; i < Math.floor(L / 1.0); i++) A.caja('madera', DOCK.x0 + .5 + i, y - .12, DOCK.zc, .96, .24, DOCK.an, 0, { r: .03, col: i % 2 ? cm : col(0xcaa476), tile: 2.2 });
      for (const zz of [-DOCK.an / 2 + .6, 0, DOCK.an / 2 - .6]) A.caja('madera', cx, y - .6, DOCK.zc + zz, L, .32, .3, 0, { r: .06, col: cm2 });
      for (let x = DOCK.x0 + 3; x <= DOCK.x1 - 2; x += 6) for (const zz of [-DOCK.an / 2 + .6, DOCK.an / 2 - .6]) { const gy = Math.min(H(x, DOCK.zc + zz), y - 2); A.cil('madera', x, (y - .75 + gy) / 2, DOCK.zc + zz, .3, .34, y - .75 - gy, 10, { col: cm2 }); }
      for (const zz of [-1, 1]) { const z = DOCK.zc + zz * (DOCK.an / 2 - .08); for (let x = DOCK.x0 + 4; x <= DOCK.x1 - 3; x += 3) A.cil('madera', x, y + .55, z, .09, .1, 1.1, 8, { col: cm2 }); A.caja('madera', cx + 2, y + 1.08, z, L - 8, .1, .14, 0, { r: .04, col: cm2 }); A.caja('madera', cx + 2, y + .6, z, L - 8, .08, .1, 0, { r: .03, col: cm2 });
        F.caja(cx + 2, z, (L - 8) / 2, .12, 0, y, y + 1.15); }
      F.caja(cx, DOCK.zc, L / 2, DOCK.an / 2, 0, y - .35, y, { pisa: true });
      /* postes de embarque con farol y rampa de entrada */
      for (const [px, pz] of [[DOCK.x0 + .6, DOCK.zc - 3.8], [DOCK.x0 + .6, DOCK.zc + 3.8]]) { A.cil('madera', px, y + 1.4, pz, .16, .2, 2.8, 10, { col: cm2 }); A.esf('luz', px, y + 3.0, pz, .26); A.caja('laton', px, y + 2.78, pz, .5, .06, .5, 0, { r: .02 }); }
      for (let k = 0; k < 4; k++) { A.caja('madera', DOCK.x0 - 1.2 - k * .9, PH + .75 - (k + 1) * .17, DOCK.zc, .9, .17, 6, 0, { r: .02, col: cm, tile: 1.5 }); F.caja(DOCK.x0 - 1.2 - k * .9, DOCK.zc, .45, 3, 0, PH + .75 - (k + 1) * .34, PH + .75 - (k + 1) * .17, { pisa: true }); }
      /* percheros: dos posadas de madera con cartel */
      for (const zz of [-3.2, 3.8]) { const px = 28, pz = DOCK.zc + zz; A.caja('madera', px, y + .06, pz, 4.2, .1, 3.4, 0, { r: .04, col: col(0x8a5a30), tile: 1.4 }); for (const s of [-1, 1]) A.cil('madera', px + 1.9 * s, y + .6, pz - 1.5, .07, .08, 1.2, 8, { col: cm2 }); } }
    /* torre-mirador con escalera de caracol transitable (para el lomo del Brachiosaurus) */
    const TORRE = { x: -8, z: -48, rC: 3.4, alto: 14, rE: 5.2, y0: PH };
    { const { x, z, rC, alto, y0 } = TORRE; A.cil('piedra', x, y0 + alto / 2, z, rC + .5, rC, alto, 24, { col: cp }); F.cil(x, z, rC + .1, y0, y0 + alto);
      A.cil('piedra', x, y0 + .5, z, rC + 1.2, rC + 1.4, 1.0, 24, { col: cp });
      A.cil('madera', x, y0 + alto + .2, z, rC + 2.0, rC + 2.0, .4, 28, { col: cm }); F.cil(x, z, rC + 2.0, y0 + alto - .1, y0 + alto + .4, { pisa: true });
      const n = 62, giro = TAU * 1.75, dz = giro / n;
      for (let i = 0; i < n; i++) { const an = Math.PI * .1 + i * dz, y1 = y0 + .22 * (i + 1), rm = 4.45, px = x + Math.cos(an) * rm, pz = z + Math.sin(an) * rm, ry = -an;
        A.caja('madera', px, y1 - .11, pz, 1.55, .22, 2.1, ry + Math.PI / 2, { r: .02, col: cm, tile: 1.6 }); F.caja(px, pz, .78, 1.05, ry + Math.PI / 2, y1 - .22, y1, { pisa: true });
        if (i % 3 === 0) { const rx = x + Math.cos(an) * 6.25, rz = z + Math.sin(an) * 6.25; A.cil('madera', rx, y1 + .55, rz, .07, .08, 1.1, 8, { col: cm2 }); F.cil(rx, rz, .1, y1, y1 + 1.15); } if (i % 3 === 0 && i + 3 < n) { const an2 = Math.PI * .1 + (i + 3) * dz, a1 = x + Math.cos(an) * 6.25, b1 = z + Math.sin(an) * 6.25, a2 = x + Math.cos(an2) * 6.25, b2 = z + Math.sin(an2) * 6.25, len = Math.hypot(a2 - a1, b2 - b1);
          A.caja('madera', (a1 + a2) / 2, y1 + 1.15 + .33, (b1 + b2) / 2, len, .07, .1, -Math.atan2(b2 - b1, a2 - a1), { r: .02, col: cm2, rz: Math.atan2(.66, len) }); } }
      for (let k = 0; k < 8; k++) { const an = k / 8 * TAU, rr = rC + 1.85; A.cil('madera', x + Math.cos(an) * rr, y0 + alto + 1.6, z + Math.sin(an) * rr, .08, .09, 2.4, 8, { col: cm2 }); }
      for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7]]) { const an = (a + .5) / 8 * TAU; }
      A.cil('madera', x, y0 + alto + 3.4, z, 0.01, rC + 2.6, 1.6, 24, { col: cm });
      A.cil('madera', x, y0 + alto + 4.4, z, .02, .3, .6, 8, { col: cm2 }); A.esf('luz', x, y0 + alto + 4.9, z, .3);
      F.esf(x, y0 + alto + 4, z, 0.01); pois.push({ tipo: 'torre', x, z }); }
    /* vallas del borde de la meseta (con huecos) y carteles con iconos */
    { const rr = 42; for (let k = 0; k < 44; k++) { const an = k / 44 * TAU; if (Math.cos(an) > .6 && Math.abs(Math.sin(an)) < .35) continue; if (Math.abs(an - Math.PI * 1.5) < .22) continue; const px = Math.cos(an) * rr, pz = Math.sin(an) * rr, gy = Math.max(H(px, pz), PH - .6);
        const nx = Math.cos(an + TAU / 88), nz = Math.sin(an + TAU / 88); A.cil('madera', px, gy + .55, pz, .08, .1, 1.1, 8, { col: cm2 }); const qx = Math.cos(an + TAU / 44) * rr, qz = Math.sin(an + TAU / 44) * rr, len = Math.hypot(qx - px, qz - pz), mx = (px + qx) / 2, mz = (pz + qz) / 2, ang = -Math.atan2(qz - pz, qx - px);
        A.caja('madera', mx, gy + .95, mz, len, .08, .1, ang, { r: .02, col: cm2 }); A.caja('madera', mx, gy + .6, mz, len, .07, .1, ang, { r: .02, col: cm2 }); F.caja(mx, mz, len / 2, .1, ang, gy, gy + 1.1); F.cil(px, pz, .1, gy, gy + 1.1); } }
    const carteles = []; [[10, -18, 0, 0], [12, 20, 1, 0], [-4, -26, 2, 1], [8, 30, 3, 0]].forEach(([x, z, ico, _], i) => { const yaw = Math.atan2(-x, -z) + Math.PI; carteles.push({ x, z, ico, yaw }); A.cil('madera', x, PH + 1.5, z, .09, .11, 3, 8, { col: cm2 }); F.cil(x, z, .12, PH, PH + 3); });
    const estGrupo = A.malla(estMats); escena.add(estGrupo);
    for (const c of carteles) { const m = new T.Mesh(new T.BoxGeometry(1.7, 1.7, .1), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new T.MeshBasicMaterial({ map: texIcono(T, c.ico) }) : new T.MeshStandardMaterial({ color: 0x6a4a2a }))); m.position.set(c.x, PH + 2.8, c.z); m.rotation.y = Math.atan2(c.x, c.z) + Math.PI * 0 + (c.ico === 1 ? 0 : 0); m.lookAt(0, PH + 2.8, 0); m.rotateY(Math.PI); escena.add(m); }
    /* luz cálida de los faroles (pocas luces reales: Quest) */
    const faros = []; if (cal !== 'baja') for (const p of [[DOCK.x0 + .6, DOCK.zc - 3.8], [DOCK.x0 + .6, DOCK.zc + 3.8]]) { const l = new T.PointLight(0xffd08a, 0.0, 12, 2); l.position.set(p[0], PH + 3.2, p[1]); escena.add(l); faros.push(l); }
    pois.push({ tipo: 'estacion', x: 0, z: 0 }, { tipo: 'muelle', x: 28, z: 2 });
    F.cil(0, 0, .01, 0, 0);
    const spawn = { x: 4, y: PH, z: -6, yaw: -Math.PI / 2 * 0 };
    const dock = { A: { x: 30, y: DOCK.y + .06, z: DOCK.zc - 3.2, yaw: 0 }, B: { x: 30, y: DOCK.y + .06, z: DOCK.zc + 3.8, yaw: 0 }, y: DOCK.y, x0: DOCK.x0, x1: DOCK.x1 };
    return { H, F, G, NV, DX, HALF, PH, SEA, spawn, dock, pois, torre: TORRE, normal, sol, hemi, cielo, estGrupo, UT, faros, cuentas: { latifolios: nLat, coniferas: nCon, palmeras: nPal, rocas: nRoc },
      actualiza(t, cam) { UT.value = t; cam.updateMatrixWorld(); cielo.position.setFromMatrixPosition(cam.matrixWorld); mpv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(mpv); for (const im of trozosIM) im.visible = fr.intersectsSphere(im.userData.bs); const noche = 0; for (const l of faros) l.intensity = 14 * lumens; } };
  };
  DS.altura = H; DS.PH = PH;
})();
