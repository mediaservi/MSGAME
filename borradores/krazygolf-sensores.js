/* MSGAME · KRAZYGOLF · SIMULADOR: entrada de monitores de lanzamiento (v38.0) · mediaservi.com · GPL-3.0
   El navegador no puede abrir TCP, así que un puente local (tools/puente-golf.mjs, Node sin dependencias) recibe los golpes del
   software del monitor y los reenvía por WebSocket. Aquí: conexión, reconexión, estado (conectado, listo, bola detectada) y
   el golpe, que pasa a krazygolf-fisica.js (KGF.desdeMonitor) y al SIMULADOR (simGolpeExt).
   · Se activa con &sensor=1 (puente en ws://127.0.0.1:9210), con &sensor=ws://equipo:puerto o con el botón MONITOR del menú del SIMULADOR.
   · Mensajes que entiende (JSON): el de golpe en español ({"tipo":"golpe","unidades":"metrico","bola":{...},"palo":{...}}),
     el habitual en inglés con BallData / ClubData / ShotDataOptions (mph y grados) y los de estado del puente ({"tipo":"estado",...}).
   · Al monitor le contesta, por el puente, con el jugador y el palo elegido ({"tipo":"jugador","palo":"DR","diestro":true}).
   · v38.2 · el puente pide un token: llega con &token=… (o dentro de &sensor=ws://…/?token=…), se guarda en este navegador y va en la URL del WebSocket.
   El formato completo está en tools/puente-golf.md. */
(function () {
  'use strict';
  const S = window.KGSENSOR = { on: false, ws: null, est: 'apagado', listo: false, bola: false, n: 0, ultimo: null };
  const q = (location.search.match(/[?&]sensor=([^&]+)/) || [])[1], DEF = 'ws://127.0.0.1:9210';
  let url = q && q !== '1' && q !== '0' ? decodeURIComponent(q) : DEF, re = null, pala = '';
  try { if (!q && localStorage.getItem('KG_SIM_SENSOR') === '1') S.on = true; const u = localStorage.getItem('KG_SIM_SENSOR_URL'); if (u && !q) url = u; } catch (e) {}
  if (q && q !== '0') S.on = true;
  /* v38.2 · el token del puente: de &token=, de la propia URL del puente o el que ya se guardó; se recuerda (también la URL) para el botón MONITOR y para MSGAME */
  let tok = (location.search.match(/[?&]token=([^&]+)/) || [])[1]; tok = tok ? decodeURIComponent(tok) : '';
  try { const u2 = new URL(url); if (!tok) tok = u2.searchParams.get('token') || ''; u2.searchParams.delete('token'); url = u2.href; } catch (e) {}
  try { if (tok) localStorage.setItem('KG_SIM_SENSOR_TOKEN', tok); else tok = localStorage.getItem('KG_SIM_SENSOR_TOKEN') || ''; if (q && q !== '1' && q !== '0') localStorage.setItem('KG_SIM_SENSOR_URL', url); } catch (e) {}
  const conToken = () => { if (!tok) return url; try { const u3 = new URL(url); u3.searchParams.set('token', tok); return u3.href; } catch (e) { return url; } };
  function abre() {
    if (!S.on || S.ws) return; S.est = 'buscando'; let ws; try { ws = new WebSocket(conToken()); } catch (e) { S.est = 'sin'; espera(); return; }
    S.ws = ws; ws.onopen = () => { S.est = 'conectado'; manda({ tipo: 'hola', app: 'KRAZYGOLF', version: '38.2' }); jugador(true); };
    ws.onclose = () => { S.ws = null; S.listo = S.bola = false; S.est = S.on ? 'sin' : 'apagado'; espera(); };
    ws.onerror = () => {};
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } recibe(m); };
  }
  function espera() { clearTimeout(re); if (S.on) re = setTimeout(abre, 3000); }
  function manda(o) { try { if (S.ws && S.ws.readyState === 1) S.ws.send(JSON.stringify(o)); } catch (e) {} }
  function recibe(m) {
    if (!m || typeof m !== 'object') return;
    if (m.tipo === 'estado') { if (m.listo !== undefined) S.listo = !!m.listo; if (m.bola !== undefined) S.bola = !!m.bola; if (m.conectado === false) S.listo = S.bola = false; return; }
    const op = m.ShotDataOptions || m.opciones || {}; if (op.LaunchMonitorIsReady !== undefined) S.listo = !!op.LaunchMonitorIsReady; if (op.LaunchMonitorBallDetected !== undefined) S.bola = !!op.LaunchMonitorBallDetected;
    if (op.IsHeartBeat || m.tipo === 'latido') return;
    if (m.tipo && m.tipo !== 'golpe' && !m.BallData) return;
    const L = window.KGF && KGF.desdeMonitor(m); if (!L) return; S.n++; S.ultimo = L;
    const ok = typeof window.simGolpeExt === 'function' && window.simGolpeExt(L); manda({ tipo: 'respuesta', codigo: ok ? 200 : 409, golpe: m.ShotNumber || m.n || S.n, mensaje: ok ? 'golpe recibido' : 'el simulador no espera un golpe ahora' });
  }
  /* el jugador y el palo, para el monitor (lo pide el software de algunos monitores para elegir el modo de medida) */
  function jugador(f) { const p = typeof SM === 'object' && typeof PALOS === 'object' && PALOS[SM.palo] ? PALOS[SM.palo].c : ''; if (!f && p === pala) return; pala = p; manda({ tipo: 'jugador', palo: p, diestro: true, distancia: typeof SM === 'object' && SM.obj && SM.B ? Math.round(Math.hypot(SM.obj[0] - SM.B.x, SM.obj[1] - SM.B.z)) : null }); }
  setInterval(() => { if (S.ws && S.ws.readyState === 1) jugador(false); }, 500);
  S.alterna = () => { S.on = !S.on; try { localStorage.setItem('KG_SIM_SENSOR', S.on ? '1' : '0'); } catch (e) {} if (S.on) abre(); else { clearTimeout(re); if (S.ws) try { S.ws.close(); } catch (e) {} S.est = 'apagado'; } };
  S.url = () => url; S.token = () => !!tok;
  /* la pastilla de estado de la tarjeta del hoyo */
  S.chip = () => { if (!S.on) return null; if (S.est === 'conectado') return S.bola ? { t: 'MONITOR: BOLA', c: '#7dff4a' } : S.listo ? { t: 'MONITOR LISTO', c: '#7dff4a' } : { t: 'MONITOR CONECTADO', c: '#37e0ff' }; return S.est === 'buscando' ? { t: 'BUSCANDO PUENTE', c: '#ffd23f' } : { t: 'SIN PUENTE', c: '#ff8a8a' }; };
  /* para pruebas sin monitor: KGSENSOR.prueba({...}) mete un mensaje como si llegara del puente */
  S.prueba = m => recibe(m);
  if (S.on) setTimeout(abre, 300);
})();
