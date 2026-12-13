// OnRide · WILD WATERS v50.7 — comprobación automática de suelo: ningún animal/objeto colocado puede flotar ni quedar enterrado.
// Cada colocación se apunta en window.ORWILD_FAUNA = [{ n: nombre, x, y, z, r: radio de apoyo, agua?: 1 }] (lo hace onride-wildwaters-escenas.js).
// Aquí se lanza un rayo vertical contra la malla REAL del relieve (la que se dibuja) en el centro y en cuatro puntos del radio de apoyo
// y se compara con la y de la pieza. Sale con código 1 si algo flota (ninguna pata a menos de 0,3 m del relieve), tiene una pata a más de 1,1 m en el aire o está hundido (> 0,9 m).
// uso: node suelo_fauna.js [--max=0.3] [--aire=1.1] [--hundido=0.9] [--lista]      (necesita playwright; sirve el repo y _pv.html desde esta carpeta)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../..');
const mime = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', glb: 'model/gltf-binary', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', ktx2: 'image/ktx2', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
(async () => {
  const op = {}; process.argv.slice(2).forEach(a => { const m = /^--(\w+)(?:=(.*))?$/.exec(a); if (m) op[m[1]] = m[2] === undefined ? true : m[2]; });
  const MAX = +(op.max || .3), HUND = +(op.hundido || .9), AIRE = +(op.aire || 1.1);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
  const pg = await b.newPage({ viewport: { width: 640, height: 360 } }); pg.on('pageerror', e => console.log('[pageerror]', e.message));
  await pg.route('http://ww/**', r => { const u = new URL(r.request().url()); let f = path.join(RAIZ, decodeURIComponent(u.pathname)); if (u.pathname === '/borradores/_pv.html') f = path.join(__dirname, '_pv.html');
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'no' }); r.fulfill({ status: 200, contentType: mime[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  await pg.goto('http://ww/borradores/_pv.html?sinmevi=1'); await pg.waitForFunction('window.listo', null, { timeout: 240000 });
  const res = await pg.evaluate(({ MAX, HUND, AIRE }) => {
    const T = THREE, ter = []; S.children[0].traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.aMix) ter.push(o); });
    for (let i = 0; i < 3; i++) M.avanza(0, null); S.children[0].matrix.identity(); S.children[0].matrixWorldNeedsUpdate = true; S.updateMatrixWorld(true); const rc = new T.Raycaster(), dn = new T.Vector3(0, -1, 0), o = new T.Vector3(), W0 = S.children[0];
    const alt = (x, z) => { o.set(x, 400, z); rc.set(o, dn); rc.far = 900; const h = rc.intersectObjects(ter, false); return h.length ? h[0].point.y : null; };
    const L = window.ORWILD_FAUNA || [], mal = [], por = {}; let n = 0;
    L.forEach(e => { if (e.agua) return; n++; por[e.n] = por[e.n] || { n: 0, flota: 0, aire: 0, hundido: 0 }; por[e.n].n++; const r = e.r || .5;
      /* con patas (e.pies = cuatro puntos de apoyo ya inclinados): hueco entre cada pata y el relieve real */
      const Pt = e.pies || [[e.x, e.y, e.z], [e.x + r, e.y, e.z], [e.x - r, e.y, e.z], [e.x, e.y, e.z + r], [e.x, e.y, e.z - r]];
      const G = Pt.map(p => { const h = alt(p[0], p[2]); return h === null ? null : p[1] - h; }).filter(v => v !== null);
      if (!G.length) { mal.push({ n: e.n, x: +e.x.toFixed(1), z: +e.z.toFixed(1), y: +e.y.toFixed(2), motivo: 'sin relieve debajo' }); return; }
      const lo = Math.min(...G), hi = Math.max(...G), b = { n: e.n, x: +e.x.toFixed(1), z: +e.z.toFixed(1), y: +e.y.toFixed(2) };
      if (lo > MAX) { mal.push(Object.assign(b, { flota: +lo.toFixed(2) })); por[e.n].flota++; }
      else if (hi > AIRE) { mal.push(Object.assign(b, { pata_al_aire: +hi.toFixed(2) })); por[e.n].aire++; }
      else if (lo < -HUND) { mal.push(Object.assign(b, { hundido: +(-lo).toFixed(2) })); por[e.n].hundido++; } });
    return { total: n, mallas: ter.length, mal, por };
  }, { MAX, HUND, AIRE });
  console.log('colocados', res.total, '· mallas de relieve', res.mallas, '· fuera de norma', res.mal.length);
  if (op.lista) console.log(JSON.stringify(res.por));
  res.mal.slice(0, 80).forEach(m => console.log(' ', JSON.stringify(m)));
  await b.close(); process.exit(res.mal.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
