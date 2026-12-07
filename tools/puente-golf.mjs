#!/usr/bin/env node
/* MSGAME · KRAZYGOLF · puente local para monitores de lanzamiento (v38.0; blindado en v38.2) · mediaservi.com · GPL-3.0
   Node 18 o posterior, sin dependencias:  node tools/puente-golf.mjs  [--tcp 921] [--ws 9210] [--host 127.0.0.1] [--token CLAVE] [--origen https://otro.sitio]
   · TCP (921): el software del monitor envía aquí sus golpes en JSON (formato habitual en inglés: BallData / ClubData / ShotDataOptions).
     Se contesta a cada mensaje con {"Code":200,...} y, cuando el juego cambia de palo, con {"Code":201,"Player":{...}}.
   · HTTP (9210): POST /golpe con el JSON de un golpe (en español o en inglés) — para pruebas con curl o integraciones propias.
     GET / devuelve el estado.
   · WebSocket (9210): el juego (KRAZYGOLF, modo SIMULADOR, botón MONITOR o &sensor=1) se conecta aquí y recibe los golpes.
   v38.2 · seguridad: escucha solo en 127.0.0.1 si no se pide otra cosa; HTTP y WebSocket piden el TOKEN (?token=… en la URL o cabecera
   x-token); solo se aceptan páginas de la lista blanca de orígenes (sin «Access-Control-Allow-Origin: *»); cada mensaje, como mucho 64 KB;
   un mensaje raro (null, un número, una lista, JSON roto) se descarta sin tumbar el proceso.
   Formato completo en tools/puente-golf.md. */
import net from 'node:net';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : d; };
const HOST = arg('host', '127.0.0.1'), TCP = +arg('tcp', 921), WSP = +arg('ws', 9210), MAX = 64 * 1024;
/* el token: --token, la variable KG_PUENTE_TOKEN o uno aleatorio que se guarda en ~/.krazygolf-puente-token (solo lo lee el usuario) para que no cambie en cada arranque */
function leeToken() {
  const t = arg('token', process.env.KG_PUENTE_TOKEN || ''); if (t) return String(t);
  const f = path.join(os.homedir(), '.krazygolf-puente-token');
  try { const v = fs.readFileSync(f, 'utf8').trim(); if (v.length >= 16) return v; } catch (e) {}
  const v = crypto.randomBytes(18).toString('base64url'); try { fs.writeFileSync(f, v + '\n', { mode: 0o600 }); } catch (e) {} return v; }
const TOKEN = leeToken();
/* lista blanca de orígenes: la web de MSGAME, GitHub Pages, raw.githack (revisión de la beta) y localhost / 127.0.0.1 en cualquier puerto; --origen añade más (separados por comas) */
const ORIGENES = ['https://msgame.mediaservi.com', 'https://mediaservi.github.io', 'https://raw.githack.com'].concat(String(arg('origen', '')).split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean));
const origenOk = o => { if (!o) return true; if (ORIGENES.includes(o)) return true; try { const u = new URL(o); return (u.protocol === 'http:' || u.protocol === 'https:') && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname); } catch (e) { return false; } };
const tokenOk = t => { if (typeof t !== 'string') return false; const a = Buffer.from(t), b = Buffer.from(TOKEN); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const tokenDe = q => { try { return new URL(q.url, 'http://x').searchParams.get('token') || q.headers['x-token'] || ''; } catch (e) { return ''; } };
const juegos = new Set(), monitores = new Set();
let estado = { conectado: false, listo: false, bola: false }, n = 0;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const esObj = m => m !== null && typeof m === 'object' && !Array.isArray(m);
const lee = t => { try { const m = JSON.parse(t); return esObj(m) ? m : null; } catch (e) { return null; } };

/* ---------- WebSocket mínimo (RFC 6455, solo texto) ---------- */
function marco(txt, op) { const d = Buffer.from(txt), l = d.length, o = op || 0x81; let h; if (l < 126) h = Buffer.from([o, l]); else if (l < 65536) { h = Buffer.alloc(4); h[0] = o; h[1] = 126; h.writeUInt16BE(l, 2); } else { h = Buffer.alloc(10); h[0] = o; h[1] = 127; h.writeBigUInt64BE(BigInt(l), 2); } return Buffer.concat([h, d]); }
function aJuegos(o) { const f = marco(JSON.stringify(o)); for (const s of juegos) try { s.write(f); } catch (e) {} }
function aMonitores(o) { const t = JSON.stringify(o); for (const s of monitores) try { s.write(t); } catch (e) {} }
function cierraWs(s, cod) { try { const c = Buffer.alloc(2); c.writeUInt16BE(cod || 1000); s.write(marco(c, 0x88)); } catch (e) {} try { s.end(); } catch (e) {} juegos.delete(s); }
function leeMarcos(s, buf, cb) {
  while (buf.length >= 2) { const op = buf[0] & 15, mk = buf[1] & 128; let l = buf[1] & 127, o = 2; if (l === 126) { if (buf.length < 4) break; l = buf.readUInt16BE(2); o = 4; } else if (l === 127) { if (buf.length < 10) break; l = Number(buf.readBigUInt64BE(2)); o = 10; }
    if (l > MAX) { log('mensaje del juego demasiado grande (' + l + ' bytes): se cierra'); cierraWs(s, 1009); return Buffer.alloc(0); }   /* v38.2 · tope de 64 KB */
    const tot = o + (mk ? 4 : 0) + l; if (buf.length < tot) break; let d = buf.subarray(o + (mk ? 4 : 0), tot); if (mk) { const k = buf.subarray(o, o + 4); d = Buffer.from(d.map((b, i) => b ^ k[i & 3])); }
    if (op === 8) { cierraWs(s, 1000); return Buffer.alloc(0); } else if (op === 9) { if (d.length <= 125) s.write(Buffer.concat([Buffer.from([0x8a, d.length]), d])); } else if (op === 1) { try { cb(d.toString()); } catch (e) { log('mensaje descartado:', e.message); } } buf = buf.subarray(tot); }
  if (buf.length > MAX + 14) { cierraWs(s, 1009); return Buffer.alloc(0); }
  return buf; }

/* ---------- mensajes ---------- */
function golpe(m, origen) {
  if (!esObj(m)) return { Code: 400, Message: 'Invalid message' };   /* v38.2 · null, números o listas no tumban el puente */
  const op = esObj(m.ShotDataOptions) ? m.ShotDataOptions : {}; if (op.LaunchMonitorIsReady !== undefined || op.LaunchMonitorBallDetected !== undefined) { estado.listo = !!op.LaunchMonitorIsReady; estado.bola = !!op.LaunchMonitorBallDetected; aJuegos(Object.assign({ tipo: 'estado' }, estado)); }
  if (op.IsHeartBeat) return { Code: 200, Message: 'Heartbeat received' };
  const tiene = esObj(m.BallData) || esObj(m.bola) || m.tipo === 'golpe'; if (!tiene) return { Code: 200, Message: 'Status received' };
  n++; log('golpe', n, 'de', origen, JSON.stringify(m.BallData || m.bola || m).slice(0, 300)); aJuegos(Object.assign({}, m, { tipo: 'golpe' })); return { Code: 200, Message: 'Shot received successfully' }; }
/* varios objetos JSON seguidos en el mismo flujo TCP: se separan contando acceso */
function trocea(txt, cb) { let p = 0, ini = -1, str = false, esc = false; for (let i = 0; i < txt.length; i++) { const c = txt[i]; if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; continue; } if (c === '"') str = true; else if (c === '{') { if (!p) ini = i; p++; } else if (c === '}') { p--; if (p < 0) p = 0; if (!p && ini >= 0) { try { cb(txt.slice(ini, i + 1)); } catch (e) { log('mensaje descartado:', e.message); } ini = -1; } } } return p > 0 && ini >= 0 ? txt.slice(ini) : ''; }

/* ---------- TCP del monitor ---------- */
net.createServer(s => { monitores.add(s); estado.conectado = true; aJuegos(Object.assign({ tipo: 'estado' }, estado)); log('monitor conectado', s.remoteAddress); let resto = '';
  s.on('data', d => { try { resto = trocea(resto + d.toString(), t => { const m = lee(t); if (!m) return; const r = golpe(m, 'monitor'); try { s.write(JSON.stringify(r)); } catch (e) {} });
    if (resto.length > MAX) { log('mensaje del monitor demasiado grande: se descarta'); resto = ''; s.destroy(); } } catch (e) { resto = ''; log('error con el monitor:', e.message); } });   /* v38.2 · tope de 64 KB */
  const fin = () => { monitores.delete(s); estado.conectado = monitores.size > 0; if (!estado.conectado) estado.listo = estado.bola = false; aJuegos(Object.assign({ tipo: 'estado' }, estado)); log('monitor desconectado'); };
  s.on('close', fin); s.on('error', () => {}); }).on('error', e => log('TCP:', e.message)).listen(TCP, HOST, () => log('TCP del monitor en', HOST + ':' + TCP));

/* ---------- HTTP + WebSocket del juego ---------- */
const srv = http.createServer((q, r) => { try {
  const org = q.headers.origin; if (org && origenOk(org)) { r.setHeader('Access-Control-Allow-Origin', org); r.setHeader('Vary', 'Origin'); r.setHeader('Access-Control-Allow-Headers', 'content-type, x-token'); r.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); }
  if (!origenOk(org)) { r.writeHead(403); return r.end('Origen no permitido'); }
  if (q.method === 'OPTIONS') { r.writeHead(204); return r.end(); }
  if (!tokenOk(tokenDe(q))) { r.writeHead(401, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ puente: 'KRAZYGOLF', error: 'token' })); }
  if (q.method === 'POST' && q.url.startsWith('/golpe')) { let b = '', corto = false; q.on('data', d => { if (corto) return; b += d; if (b.length > MAX) { corto = true; r.writeHead(413); r.end('Mensaje demasiado grande'); q.destroy(); } });
    q.on('end', () => { if (corto) return; try { const m = lee(b); if (!m) { r.writeHead(400); return r.end('JSON no válido'); } const res = golpe(m, 'http'); r.writeHead(res.Code === 400 ? 400 : 200, { 'content-type': 'application/json' }); r.end(JSON.stringify(Object.assign(res, { juegos: juegos.size }))); } catch (e) { log('error HTTP:', e.message); try { r.writeHead(500); r.end(); } catch (e2) {} } }); q.on('error', () => {}); return; }
  r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ puente: 'KRAZYGOLF', juegos: juegos.size, monitores: monitores.size, golpes: n, estado }));
} catch (e) { log('error HTTP:', e.message); try { r.writeHead(500); r.end(); } catch (e2) {} } });
srv.on('upgrade', (q, s) => { try { s.on('error', () => juegos.delete(s));
  const k = q.headers['sec-websocket-key']; if (!k) return s.destroy();
  if (!origenOk(q.headers.origin)) { log('WebSocket rechazado: origen', q.headers.origin); s.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); return; }   /* v38.2 · lista blanca de orígenes */
  if (!tokenOk(tokenDe(q))) { log('WebSocket rechazado: token incorrecto'); s.end('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n'); return; }   /* v38.2 · token en la URL del puente */
  const a = crypto.createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + a + '\r\n\r\n'); juegos.add(s); log('juego conectado'); s.write(marco(JSON.stringify(Object.assign({ tipo: 'estado' }, estado))));
  let buf = Buffer.alloc(0); s.on('data', d => { try { buf = leeMarcos(s, Buffer.concat([buf, d]), t => { const m = lee(t); if (!m) return;
    if (m.tipo === 'jugador') aMonitores({ Code: 201, Message: 'Player information', Player: { Handed: m.diestro === false ? 'LH' : 'RH', Club: typeof m.palo === 'string' ? m.palo.slice(0, 8) : 'DR', DistanceToTarget: +m.distancia || 0 } });
    else if (m.tipo === 'golpe') golpe(m, 'juego'); }); } catch (e) { buf = Buffer.alloc(0); log('error con el juego:', e.message); } });
  s.on('close', () => { juegos.delete(s); log('juego desconectado'); });
} catch (e) { log('error WebSocket:', e.message); try { s.destroy(); } catch (e2) {} } });
srv.on('clientError', (e, s) => { try { s.end('HTTP/1.1 400 Bad Request\r\n\r\n'); } catch (e2) {} });
srv.on('error', e => log('HTTP:', e.message));
srv.listen(WSP, HOST, () => { const h = HOST === '0.0.0.0' || HOST === '::' ? 'IP-DE-ESTE-EQUIPO' : HOST.includes(':') ? '[' + HOST + ']' : HOST;
  log('juego (WebSocket) y pruebas (HTTP POST /golpe) en', HOST + ':' + WSP);
  log('token:', TOKEN); log('en el juego, una vez:', 'https://msgame.mediaservi.com/borradores/krazygolf.html?modo=sim&sensor=' + encodeURIComponent('ws://' + h + ':' + WSP) + '&token=' + TOKEN);
  if (HOST !== '127.0.0.1' && HOST !== 'localhost' && HOST !== '::1') log('AVISO: el puente escucha fuera de este equipo; el TCP del monitor (' + TCP + ') no lleva token: úsalo solo en una red de confianza'); });
/* red de seguridad: un fallo inesperado se apunta y el puente sigue */
process.on('uncaughtException', e => log('error inesperado:', e && e.message));
