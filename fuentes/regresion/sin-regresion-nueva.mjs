#!/usr/bin/env node
/* Compara los fallos que BLOQUEAN de la regresión entre el árbol a publicar y la base (origin/main).
   Uso: node fuentes/regresion/sin-regresion-nueva.mjs <raíz-a-publicar> <raíz-de-main>
   Los fallos que ya tiene main son peticiones aún pendientes de sus hilos y no bloquean; un fallo NUEVO sí (regresión). Salida 1 si hay nuevos. */
import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), motor = path.join(aqui, 'regresion.mjs');
const corre = r => { let o; try { o = execFileSync('node', [motor, r, '--json'], { encoding: 'utf8', maxBuffer: 1e8 }); } catch (e) { o = e.stdout; } return JSON.parse(o); };
const a = corre(path.resolve(process.argv[2])), b = corre(path.resolve(process.argv[3]));
const ids = j => new Set(j.fallos.filter(f => f.nivel !== 'aviso').map(f => f.id));
const A = ids(a), B = ids(b), nuevos = [...A].filter(i => !B.has(i)), arreglados = [...B].filter(i => !A.has(i));
console.log(`regresión: ${a.total} reglas · bloquean en el árbol ${A.size} · en main ${B.size} · nuevos ${nuevos.length} · arreglados ${arreglados.length}`);
if (arreglados.length) console.log('  ✓ arregla: ' + arreglados.join(' '));
if (nuevos.length) { console.log('  ✗ NUEVOS: ' + nuevos.join(' ')); a.fallos.filter(f => nuevos.includes(f.id)).forEach(f => console.log(`    ${f.id}: ${f.msg || ''}`.slice(0, 220))); process.exit(1); }
console.log('  OK: ninguna regresión nueva (los ' + A.size + ' que quedan ya fallaban en main: peticiones pendientes de sus hilos)');
