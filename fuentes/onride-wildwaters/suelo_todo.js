// OnRide · WILD WATERS v50.8 — comprobación automática de suelo de TODO el decorado (no solo fauna).
// Recorre la escena real: cada instancia de las mallas sembradas (árboles, rocas, cajas, cristales, fauna…) y cada malla pequeña suelta,
// calcula su base (el punto más bajo de su caja) y lanza rayos hacia abajo (centro + cuatro puntos de la huella) contra el relieve, la tarima,
// los raíles, la roca de la gruta y el agua (todas las mallas grandes no instanciadas). Vuelca el hueco bajo cada pieza.
// FLOTA   = ni el centro ni ningún punto de la huella tiene suelo a menos de --max (0,05 m) bajo la base (o no hay nada debajo).
// HUNDIDA = piezas bajas (< --bajo, 2,5 m) con el centro de la base más de --hunde (0,05 m) por debajo del suelo y cuya cima queda bajo el suelo (enterradas del todo);
//           y piezas «apoyadas» (cajas, barriles) con la base > --hunde bajo la superficie (se ven cortadas).
// uso: node suelo_todo.js [--max=0.05] [--hunde=0.05] [--ignora=regex de nombres] [--max_lista=60] [--lista] [--json=ruta]      (necesita playwright; sirve el repo y _pv.html desde esta carpeta)
// Sale con código 1 si algo flota. Complementa a suelo_fauna.js (que mira las patas de los animales, uno a uno).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..');
const mime = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', glb: 'model/gltf-binary', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', ktx2: 'image/ktx2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const MAX = +(op.max || .05), HUN = +(op.hunde || .05), BAJO = +(op.bajo || 2.5);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const pg = await b.newPage({ viewport: { width: 640, height: 360 } }); pg.on('pageerror', e => console.log('[pageerror]', e.message));
  await pg.route('http://ww/**', r => { const u = new URL(r.request().url()); let f = path.join(RAIZ, decodeURIComponent(u.pathname)); if (u.pathname === '/borradores/_pv.html') f = path.join(__dirname, '_pv.html');
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'no' }); r.fulfill({ status: 200, contentType: mime[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await pg.goto('http://ww/borradores/_pv.html?sinmevi=1'); await pg.waitForFunction('window.listo', null, { timeout: 240000 });
  const res = await pg.evaluate(({ MAX, HUN, BAJO, IGNORA }) => {
    const T = THREE; for (let i = 0; i < 3; i++) M.avanza(0, null); if (M.revela) M.revela(); const W0 = S.children[0]; W0.matrix.identity(); W0.matrixWorldNeedsUpdate = true; S.updateMatrixWorld(true);
    const nomDe = new Map(); Object.keys(window.ORWILD_PZ || {}).forEach(k => { const g = window.ORWILD_PZ[k]; if (g && g.isBufferGeometry) nomDe.set(g, k); });
    const bb = new T.Box3(), sz = new T.Vector3(), sop = [], piezas = [];
    W0.traverse(o => { if (!o.isMesh || !o.geometry || o.isSkinnedMesh) return; if (o.material && o.material.transparent && o.renderOrder >= 8) return;   /* partículas */
      if (o.isInstancedMesh) { piezas.push(o); if (/^riel_|^(caja|barril)/.test(o.name || nomDe.get(o.geometry) || '')) sop.push(o); return; }   /* cajas y barriles sirven de apoyo a los apilados */
      bb.setFromObject(o); if (bb.isEmpty()) return; bb.getSize(sz); if (!isFinite(sz.x) || sz.x > 900) return;   /* cielo y similares */
      sop.push(o); if (!(sz.x > 12 || sz.z > 12 || sz.y > 12) && !o.geometry.attributes.aMix) piezas.push(o); });
    sop.forEach(o => { if (!o.isInstancedMesh && !o.geometry.attributes.aMix) o.geometry.computeBoundingSphere(); });   /* algunas mallas (gruta, cintas de agua) guardan una esfera vieja y el rayo no las vería */
    const rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0), og = new T.Vector3(); rc.far = 900;
    const sup = (x, y, z, yo, id) => { og.set(x, y, z); rc.set(og, dn); const h = rc.intersectObjects(sop, false); for (const q of h) if (q.object !== yo || (id !== undefined && q.instanceId !== id)) return q.point.y; return null; };   /* una caja puede apoyar en otra instancia de la misma malla */
    const ter = sop.filter(o => o.geometry.attributes.aMix), supT = (x, y, z) => { og.set(x, y, z); rc.set(og, dn); const h = rc.intersectObjects(ter, false); return h.length ? h[0].point.y : null; };   /* solo relieve: el tejado de la caseta no entierra nada */
    /* EXCEPCIONES DOCUMENTADAS (por diseño, no son fallos): VEG = vegetación arraigada (el tronco/matas van enterrados ~.4 m en el centro; en pendiente la sonda de la huella baja hasta MAXV);
         EXC = piezas sueltas a propósito en el aire: lianas, carteles del hastial, velos de agua (PlaneGeometry), monos colgados de lianas, mariposas y aves (BufferGeometry sin nombre, instanciadas o sueltas) */
    const VEG = /^(arbol_tronco|arbol_tronco_ramas_l|pachira_tronco|palma_tronco|calatea|anturio|helecho)/, MAXV = .5, NENU = /^nenufar/, EXC = /^(BufferGeometry(\*|$|:)|PlaneGeometry|ConeGeometry|SphereGeometry|orangutan_0|chimpance_0|capuchino_0|BufferGeometry\*)/;
    const IGN = new RegExp(IGNORA), g = new T.Box3(), m4 = new T.Matrix4(); const mal = [], por = {}; let n = 0;
    const evalua = (nombre, box, yo, id) => { if (IGN.test(nombre) || EXC.test(nombre)) return;   /* copas y ramas cuelgan de su tronco, que sí se comprueba */
      const x0 = box.min.x, x1 = box.max.x, z0 = box.min.z, z1 = box.max.z, base = box.min.y, alto = box.max.y - box.min.y, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = Math.min((x1 - x0) / 2, 4) * .6, hz = Math.min((z1 - z0) / 2, 4) * .6;
      const Pt = [[cx, cz], [cx + hx, cz], [cx - hx, cz], [cx, cz + hz], [cx, cz - hz]]; n++; const P = por[nombre] = por[nombre] || { n: 0, flota: 0, hundida: 0, oculta: 0 }; P.n++;
      const info = { n: nombre, x: +cx.toFixed(1), y: +base.toFixed(2), z: +cz.toFixed(1), alto: +alto.toFixed(2) };
      /* ¿queda enterrada del todo (invisible)? el primer suelo visto desde muy arriba pasa de su cima */
      const hc = supT(cx, base + alto + 80, cz); if (hc !== null && hc > base + alto + .1) { P.oculta++; info.oculta = +(hc - base - alto).toFixed(2); { const R = M.R, f = M.campo.de(cx, cz); info.gruta = (R.zona[f.i] >= 4 || R.dentro[f.i] > 0) && f.d < R.RW[f.i] * 1.3 + 3 ? 1 : 0; } mal.push(info); return; }   /* gruta = vive DENTRO del hueco de la gruta, bajo el relieve (monedas, estalagmitas…): se ve desde dentro, no es una siembra perdida */
      const H = Pt.map(p => sup(p[0], base + 2.0, p[1], yo, id)), ok = H.filter(v => v !== null);
      if (!ok.length) { mal.push(Object.assign(info, { flota: 'nada debajo' })); P.flota++; return; }
      const gap = Math.min(...ok.map(v => base - v)), c0 = H[0] === null ? null : base - H[0];   /* hueco mínimo bajo la huella */
      if (gap > (VEG.test(nombre) ? MAXV : NENU.test(nombre) ? .1 : MAX) && !EXC.test(nombre)) { mal.push(Object.assign(info, { flota: +gap.toFixed(2) })); P.flota++; }
      else if (alto >= .3 && alto < BAJO && c0 !== null && c0 < -HUN * 4) { mal.push(Object.assign(info, { hundida: +(-c0).toFixed(2) })); P.hundida++; } };
    piezas.forEach(o => { const gg = o.geometry; if (!gg.boundingBox) gg.computeBoundingBox();
      const nom = (o.name || nomDe.get(gg) || gg.name || gg.type || 'malla') + (o.userData.src ? '@' + o.userData.src : '') + (o.isInstancedMesh ? '' : '*');
      if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); g.copy(gg.boundingBox).applyMatrix4(m4.premultiply(o.matrixWorld)); evalua(nom, g, o, i); } }
      else { bb.setFromObject(o); evalua(nom + (o.geometry.attributes.position ? ':' + o.geometry.attributes.position.count + 'v' : '') + (o.parent && o.parent !== W0 ? '^' + (o.parent.name || 'g') : ''), bb, o); } });
    return { total: n, soportes: sop.length, mal, por };
  }, { MAX, HUN, BAJO, IGNORA: op.ignora || '^(arbol_hojas|arbol_ramas|pachira_hojas)(_l[23]?)?(@\\d+)?$|^palma_penacho(@\\d+)?\\*?$|^riel_' });
  const grupos = {}; res.mal.forEach(m => { const k = m.n + (m.flota !== undefined ? ' FLOTA' : m.oculta !== undefined ? ' OCULTA' : ' HUNDIDA'); grupos[k] = (grupos[k] || 0) + 1; });
  { const oc = res.mal.filter(m => m.oculta !== undefined), og = oc.filter(m => m.gruta), hu = res.mal.filter(m => m.hundida !== undefined), hp = hu.filter(m => m.hundida > 1.2);
    console.log('OCULTA ' + oc.length + ': dentro de la gruta (bajo el relieve, visibles desde dentro) ' + og.length + ' · ENTERRADAS DE VERDAD fuera de la gruta ' + (oc.length - og.length) + ' · HUNDIDA ' + hu.length + ' (de ellas > 1,2 m: ' + hp.length + ')');
    res.enterradas = oc.length - og.length; }
  console.log('piezas', res.total, '· soportes (relieve/tarima/agua…)', res.soportes, '· fuera de norma', res.mal.length, '· flotan', res.mal.filter(m => m.flota !== undefined).length);
  if (op.lista) console.log(JSON.stringify(res.por));
  console.log(JSON.stringify(grupos)); res.mal.slice(0, +(op.max_lista || 60)).forEach(m => console.log(' ', JSON.stringify(m)));
  if (op.json) fs.writeFileSync(op.json, JSON.stringify(res, null, 1));
  await b.close(); process.exit(res.mal.some(m => m.flota !== undefined) ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
