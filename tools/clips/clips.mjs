#!/usr/bin/env node
/* CLIPS DEL MONITOR · aviso de clips desfasados (MSGAME). Sin dependencias, solo lee archivos.
   Cada clip de juegos/demo/*.mp4 está en tools/clips/clips.json con qué juego enseña y qué fuentes visuales lo definen
   (modelos .glb, packs, scripts de cada viaje…). Al grabarlo se «sella»: versión de la app + huella de esas fuentes + rev.
   · comprobar  [raíz] [--estricto]  lista los clips DESFASADOS (la huella cambió, la rev subió, falta el sello o el mp4,
                                      o el clip es muy antiguo). «Suave»: sale con 0 salvo --estricto; lo usa la puerta de publicación.
   · sellar     <clave,clave|todas> [raíz]   guarda versión + huella + rev actuales (tras regrabar el clip)
   · subir      <clave> "motivo"  [raíz]     sube la rev: para cambios visuales grandes dentro de index.html (personaje, escena,
                                              versión mayor del juego) que ninguna huella de archivo detecta
   Antigüedad: un clip grabado hace más de ANTIG versiones de la app (53.59 → 5359) se lista como «antiguo» aunque nada haya cambiado. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const args = process.argv.slice(2), estricto = args.includes('--estricto'), pos = args.filter(a => !a.startsWith('--'));
const cmd = pos[0] || 'comprobar'; const ANTIG = 60;
const raizArg = pos.slice(1).find(a => fs.existsSync(a) && fs.statSync(a).isDirectory()); const raiz = path.resolve(raizArg || path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..'));
const J = path.join(raiz, 'tools/clips/clips.json'), M = JSON.parse(fs.readFileSync(J, 'utf8'));
const app = (fs.readFileSync(path.join(raiz, 'index.html'), 'utf8').match(/APP_VERSION\s*=\s*'(\d+\.\d+)'/) || [])[1];
const num = v => { const [a, b] = String(v || '0.0').split('.').map(Number); return a * 100 + (b || 0); };
let TODOS = null; const lista = () => { if (TODOS) return TODOS; TODOS = []; const rec = d => { for (const e of fs.readdirSync(path.join(raiz, d), { withFileTypes: true })) { if (['.git', 'node_modules'].includes(e.name)) continue; const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) rec(r); else TODOS.push(r); } }; rec(''); return TODOS; };
const re = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*') + '$');
function huella(fuentes) { const h = crypto.createHash('sha256'), fs2 = new Set(); (fuentes || []).forEach(g => { const r = re(g); lista().forEach(f => { if (r.test(f)) fs2.add(f); }); });
  [...fs2].sort().forEach(f => { h.update(f + '\0'); const b = fs.readFileSync(path.join(raiz, f)); h.update(/\.(js|html|json|css)$/.test(f) ? Buffer.from(b.toString('utf8').replace(/(VERM? = ')\d+\.\d+/g, '$1X').replace(/\?v=[0-9.]+/g, '?v=X')) : b); }); return { sha: h.digest('hex').slice(0, 16), n: fs2.size }; }
const claves = Object.keys(M.clips);
if (cmd === 'sellar') { const q = (pos[1] || '').split(',').filter(Boolean), objetivo = q.length && q[0] !== 'todas' && !fs.existsSync(q[0]) ? q : claves;
  objetivo.forEach(k => { const c = M.clips[k]; if (!c) { console.log('✗ clave desconocida', k); return; } const h = huella(c.fuentes); c.grabado = { v: app, huella: h.sha, ficheros: h.n, rev: c.rev, fecha: new Date().toISOString().slice(0, 10) }; console.log('sellado', k, 'v' + app, h.sha, h.n + ' ficheros'); });
  fs.writeFileSync(J, JSON.stringify(M, null, 1)); process.exit(0); }
if (cmd === 'subir') { const c = M.clips[pos[1]]; if (!c) { console.log('✗ clave desconocida', pos[1]); process.exit(1); } c.rev = (c.rev || 1) + 1; (c.motivos = c.motivos || []).push({ rev: c.rev, v: app, motivo: pos[2] || '' }); fs.writeFileSync(J, JSON.stringify(M, null, 1)); console.log(pos[1], '→ rev', c.rev); process.exit(0); }
const mal = []; claves.forEach(k => { const c = M.clips[k], g = c.grabado, f = path.join(raiz, 'juegos/demo', k + '.mp4'), why = [];
  if (!fs.existsSync(f)) why.push('falta juegos/demo/' + k + '.mp4'); else if (!g) why.push('sin sello (no se sabe con qué versión se grabó)');
  else { if (huella(c.fuentes).sha !== g.huella) why.push('las fuentes visuales cambiaron desde que se grabó (v' + g.v + ')'); if ((c.rev || 1) > (g.rev || 1)) why.push('cambio visual grande declarado (rev ' + g.rev + ' → ' + c.rev + ': ' + ((c.motivos || []).slice(-1)[0] || {}).motivo + ')'); if (num(app) - num(g.v) > ANTIG) why.push('clip antiguo: grabado en v' + g.v + ', la app va por v' + app); }
  if (why.length) mal.push([k, why]); });
console.log('Clips del monitor: ' + (claves.length - mal.length) + ' al día · ' + mal.length + ' para regrabar');
mal.forEach(([k, w]) => console.log('  △ ' + k + ' — ' + w.join('; ')));
if (mal.length) console.log('  → regrabar: node tools/clips/grabar.mjs <clave> --out /tmp/clips, copiar a juegos/demo/ y node tools/clips/clips.mjs sellar <clave>');
process.exit(mal.length && estricto ? 1 : 0);
