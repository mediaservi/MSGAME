#!/usr/bin/env node
/* REGRESIÓN DE INSTRUCCIONES DE JOSEP · MSGAME
   Uso:  node fuentes/regresion/regresion.mjs [raíz-del-repo] [--area madmine] [--json] [--solo-bloquea]
   Lee reglas.json (misma carpeta) y comprueba el código tal como está en la raíz indicada (por defecto, el directorio actual).
   Código de salida 1 si alguna regla que BLOQUEA falla. No modifica nada ni abre el juego: solo lee archivos. Sin dependencias. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const raiz = path.resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--area' && args[i - 1] !== '--reglas') || '.');
const reglasFiles = val('--reglas') ? [val('--reglas')] : fs.readdirSync(aqui).filter((f) => /^reglas.*\.json$/.test(f)).sort().map((f) => path.join(aqui, f));
const soloArea = val('--area');

const R = { reglas: reglasFiles.flatMap((f) => JSON.parse(fs.readFileSync(f, 'utf8')).reglas.map((r) => ({ ...r, _f: path.basename(f) }))) };
const ids = new Set(); for (const r of R.reglas) { if (ids.has(r.id)) { console.error('id de regla duplicado: ' + r.id); process.exit(2); } ids.add(r.id); }
const cacheLista = {};
function todos(dir = '') {
  if (cacheLista[dir]) return cacheLista[dir];
  const out = [];
  (function rec(d) {
    let es; try { es = fs.readdirSync(path.join(raiz, d), { withFileTypes: true }); } catch { return; }
    for (const e of es) {
      if (e.name === '.git' || e.name === 'node_modules') continue;
      const rel = d ? d + '/' + e.name : e.name;
      if (e.isDirectory()) rec(rel); else out.push(rel);
    }
  })(dir);
  return (cacheLista[dir] = out);
}
function globRe(g) {
  const s = g.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*\*\//g, '\u0001').replace(/\*\*/g, '\u0002').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0001/g, '(?:.*/)?').replace(/\u0002/g, '.*');
  return new RegExp('^' + s + '$');
}
function expande(archivos) {
  const set = new Set();
  for (const g of archivos) {
    if (!/[*?]/.test(g)) { if (fs.existsSync(path.join(raiz, g))) set.add(g); continue; }
    const re = globRe(g); const base = g.split(/[*?]/)[0].replace(/[^/]*$/, '');
    for (const f of todos(base.replace(/\/$/, ''))) if (re.test(f)) set.add(f);
  }
  return [...set];
}
const leer = (f) => fs.readFileSync(path.join(raiz, f), 'utf8');
function sinComentarios(t) { return t.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (m, p) => p); }
function lineaDe(t, idx) { return t.slice(0, idx).split('\n').length; }
function cuentaFichero(f, re, nc) { const t0 = leer(f); const t = nc ? sinComentarios(t0) : t0; const hits = []; let m; const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); while ((m = g.exec(t))) { hits.push({ f, l: lineaDe(t, m.index), s: t.slice(Math.max(0, m.index - 30), m.index + 80).replace(/\s+/g, ' ') }); if (m[0] === '') g.lastIndex++; } return hits; }

function evalua(r) {
  const archivos = expande(r.archivos || []);
  const re = r.patron ? new RegExp(r.patron, r.flags || '') : null;
  switch (r.tipo) {
    case 'ausente': { // el patrón NO debe aparecer en ninguno de los archivos
      if (!archivos.length && !r.permiteSinArchivos) return { ok: false, msg: 'no hay archivos que comprobar (¿cambió la ruta?)' };
      const hits = archivos.flatMap((f) => cuentaFichero(f, re, r.sinComentarios));
      return hits.length ? { ok: false, msg: `aparece ${hits.length}× · ${hits.slice(0, 3).map((h) => `${h.f}:${h.l} «${h.s}»`).join(' | ')}` } : { ok: true };
    }
    case 'presente': { // debe aparecer al menos `min` veces (suma de todos los archivos)
      const min = r.min ?? 1; const hits = archivos.flatMap((f) => cuentaFichero(f, re, r.sinComentarios));
      return hits.length >= min ? { ok: true } : { ok: false, msg: `aparece ${hits.length}× y se esperaba ≥ ${min} (${archivos.length} archivos)` };
    }
    case 'maximo': { const hits = archivos.flatMap((f) => cuentaFichero(f, re, r.sinComentarios)); return hits.length <= r.max ? { ok: true } : { ok: false, msg: `aparece ${hits.length}× y el máximo es ${r.max} · ${hits.slice(0, 3).map((h) => `${h.f}:${h.l}`).join(', ')}` }; }
    case 'existe': { const falta = (r.archivos || []).filter((f) => !fs.existsSync(path.join(raiz, f))); return falta.length ? { ok: false, msg: 'falta: ' + falta.join(', ') } : { ok: true }; }
    case 'noExiste': { const hay = (r.archivos || []).filter((f) => fs.existsSync(path.join(raiz, f))); return hay.length ? { ok: false, msg: 'existe: ' + hay.join(', ') } : { ok: true }; }
    case 'jsonAusente': { // ninguna clave o valor string del JSON coincide con el patrón
      const bad = []; for (const f of archivos) { let j; try { j = JSON.parse(leer(f)); } catch (e) { bad.push(f + ' (JSON inválido)'); continue; } (function rec(o, p) { if (typeof o === 'string') { if (re.test(o)) bad.push(`${f}:${p}=«${o.slice(0, 60)}»`); } else if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (re.test(k)) bad.push(`${f}:${p}.${k}`); rec(o[k], p + '.' + k); } })(j, ''); }
      return bad.length ? { ok: false, msg: bad.slice(0, 4).join(' | ') } : { ok: true };
    }
    case 'exprJs': { // r.expr se evalúa con (leer, expande, raiz) y debe devolver true o un texto de fallo
      const fn = new Function('leer', 'expande', 'raiz', 'fs', 'path', '"use strict";' + r.expr); const v = fn(leer, expande, raiz, fs, path); return v === true ? { ok: true } : { ok: false, msg: String(v) };
    }
    default: return { ok: false, msg: 'tipo de regla desconocido: ' + r.tipo };
  }
}

const reglas = R.reglas.filter((r) => !soloArea || r.area === soloArea);
const res = reglas.map((r) => { let e; try { e = evalua(r); } catch (x) { e = { ok: false, msg: 'error al evaluar: ' + x.message }; } return { r, ...e }; });
const falla = res.filter((x) => !x.ok), bloquea = falla.filter((x) => x.r.nivel !== 'aviso');
if (flag('--json')) console.log(JSON.stringify({ raiz, total: res.length, fallan: falla.length, bloquean: bloquea.length, fallos: falla.map((x) => ({ id: x.r.id, area: x.r.area, nivel: x.r.nivel || 'bloquea', cita: x.r.cita, msg: x.msg })) }, null, 1));
else {
  const porArea = {}; for (const x of res) (porArea[x.r.area] ||= []).push(x);
  for (const a of Object.keys(porArea)) {
    const l = porArea[a]; console.log(`\n== ${a.toUpperCase()} · ${l.filter((x) => x.ok).length}/${l.length} OK`);
    for (const x of l) if (!x.ok || flag('--todo')) console.log(`  ${x.ok ? '✓' : (x.r.nivel === 'aviso' ? '△' : '✗')} ${x.r.id} · ${x.r.cita ? '«' + x.r.cita.slice(0, 90) + '»' : ''}${x.ok ? '' : '\n      → ' + x.msg}`);
  }
  console.log(`\nRESUMEN: ${res.length} reglas · ${res.length - falla.length} OK · ${bloquea.length} FALLAN (bloquean) · ${falla.length - bloquea.length} avisos · raíz ${raiz}`);
}
process.exit(bloquea.length ? 1 : 0);
