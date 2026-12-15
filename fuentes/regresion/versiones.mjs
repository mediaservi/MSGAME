#!/usr/bin/env node
/* COMPROBACIÓN DE VERSIONES · MSGAME (puerta previa a main)
   Uso:  node fuentes/regresion/versiones.mjs [raíz-del-repo] [--arregla]
   Exige que TODAS estas cifras valgan lo mismo que APP_VERSION de index.html, para que el service worker (stale-while-revalidate)
   no sirva una copia vieja de un script que ha cambiado:
     · sw.js            CACHE = 'msgame-feria-vX.Y'
     · borradores/onride.html   cada  onride-*.js?v=X.Y   y   borradores/dustyrun.html  cada  dustyrun-*.js?v=X.Y
     · borradores/onride-*.js   const VER = 'X.Y'  /  const VERM = 'X.Y'
   Excepciones a propósito (no se tocan): lib/msxr.js?v= y las imágenes ?v= (cambian solo con su fichero).
   Con --arregla las pone todas a la de APP_VERSION. Código de salida 1 si algo no coincide (y no se arregla). */
import fs from 'node:fs'; import path from 'node:path';
const args = process.argv.slice(2), arregla = args.includes('--arregla');
const raiz = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const L = f => fs.readFileSync(path.join(raiz, f), 'utf8'), E = (f, s) => fs.writeFileSync(path.join(raiz, f), s);
const app = (L('index.html').match(/APP_VERSION\s*=\s*'(\d+\.\d+)'/) || [])[1];
if (!app) { console.error('✗ no encuentro APP_VERSION en index.html'); process.exit(1); }
const mal = [];
function compr(f, re, rep) {
  let s = L(f), n = 0;
  s = s.replace(re, (m, a, v, b) => { n++; if (v !== app) { mal.push(`${f}: ${m.trim().slice(0, 70)} → debería ser ${app}`); return a + app + b; } return m; });
  if (arregla && mal.length) E(f, s); return n;
}
let total = 0;
/* lib/msxr.js: todas las páginas que lo cargan deben llevar la MISMA ?v= (se sube cuando cambia el fichero) */
{ const vs = new Set(); const rec = d => { for (const e of fs.readdirSync(path.join(raiz, d), { withFileTypes: true })) { if (e.name === '.git' || e.name === 'node_modules') continue; const r = d ? d + '/' + e.name : e.name; if (e.isDirectory()) { if (!/^(packs|juegos|fuentes)/.test(r)) rec(r); } else if (/\.html$/.test(e.name)) { for (const m of fs.readFileSync(path.join(raiz, r), 'utf8').matchAll(/msxr\.js\?v=([0-9.]+)/g)) vs.add(m[1] + ' (' + r + ')'); } } }; rec('');
  const solo = new Set([...vs].map(x => x.split(' ')[0])); if (solo.size > 1) mal.push('lib/msxr.js?v= distinto entre páginas: ' + [...vs].join(', ')); }
total += compr('sw.js', /(CACHE\s*=\s*'msgame-feria-v)(\d+\.\d+)(')/g);
total += compr('borradores/dustyrun.html', /(dustyrun-[a-z-]+\.js\?v=)(\d+\.\d+)()/g);
total += compr('borradores/onride.html', /(onride-[a-z-]+\.js\?v=)(\d+\.\d+)()/g);
for (const f of fs.readdirSync(path.join(raiz, 'borradores')).filter(f => /^onride-.*\.js$/.test(f)))
  total += compr('borradores/' + f, /(const (?:[A-Za-z]+ = '[a-z]+', )?VERM? = ')(\d+\.\d+)(')/g);
console.log(`versiones: APP_VERSION ${app} · ${total} cifras revisadas · ${mal.length} distintas`);
mal.forEach(m => console.log('  ✗ ' + m));
if (mal.length && arregla) { console.log('  (arregladas; vuelve a comprobar)'); process.exit(0); }
process.exit(mal.length ? 1 : 0);
