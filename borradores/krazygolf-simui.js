/* MSGAME · KRAZYGOLF · interfaz del SIMULADOR (v38.0) · mediaservi.com · GPL-3.0
   Capa HTML por encima del 3D, solo de imagen (no recoge el ratón ni el dedo: los botones se registran en BOT y la pulsación
   la recibe el lienzo, igual que con el cursor del móvil). Cuatro zonas fijas y paneles que aparecen cuando toca:
   · tarjeta del hoyo (arriba a la izquierda): hoyo, par, metros, golpe, distancia al hoyo, lie, viento y estado del monitor;
   · plano del hoyo (a la derecha);
   · bolsa de palos y medidor de swing (abajo), con la marca de la fuerza que hace falta;
   · panel de datos del golpe, como el de un monitor de lanzamiento (12 datos en dos filas; tres columnas en vertical);
   · en directo mientras vuela, mensajes, sobrevuelo del hoyo, sesión del campo de prácticas, marcador y resultados de los retos.
   Todos los rótulos miden al menos 11 px. */
(function () {
  'use strict';
  const CSS = `
  #kgs{position:fixed;inset:0;z-index:2;pointer-events:none;font-family:system-ui,"Segoe UI",Roboto,Arial,sans-serif;color:#fff;--u:clamp(11px,1.5vmin + 2.2px,30px);--pan:rgba(9,11,17,.74);--bor:rgba(255,255,255,.14);--am:#ffd23f;--ci:#37e0ff;--ma:#ff5ad9;--ve:#7dff4a;display:none;-webkit-font-smoothing:antialiased}
  #kgs.on{display:block}#kgs *{box-sizing:border-box}
  #kgs .p{background:var(--pan);border:1px solid var(--bor);border-radius:calc(var(--u)*.8);backdrop-filter:blur(10px) saturate(1.25);-webkit-backdrop-filter:blur(10px) saturate(1.25);box-shadow:0 8px 28px rgba(0,0,0,.35)}
  #kgs .lb{font-size:max(11px,calc(var(--u)*.68));font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:#9aa6bd;white-space:nowrap}
  #kgs .hoyo{position:absolute;left:58px;top:10px;width:clamp(196px,calc(var(--u)*19),560px);padding:calc(var(--u)*.6) calc(var(--u)*.8)}
  #kgs .hoyo .t1{display:flex;align-items:baseline;gap:calc(var(--u)*.5);white-space:nowrap}
  #kgs .hoyo .num{font:400 calc(var(--u)*2.3)/1 "Lilita One",system-ui;color:var(--am)}#kgs .hoyo .par{font-weight:900;font-size:calc(var(--u)*1.05)}#kgs .hoyo .lon{font-weight:700;font-size:max(11px,calc(var(--u)*.95));color:#cfd6e6;margin-left:auto}
  #kgs .hoyo .nom{font-weight:700;font-size:max(11px,calc(var(--u)*.82));color:#cfd6e6;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #kgs .hoyo .fil{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:calc(var(--u)*.5);border-top:1px solid var(--bor);padding-top:calc(var(--u)*.45)}
  #kgs .hoyo .fil b{display:block;font-size:calc(var(--u)*1.15);font-weight:900;font-variant-numeric:tabular-nums;white-space:nowrap}
  #kgs .hoyo .vi{display:flex;align-items:center;gap:calc(var(--u)*.5);margin-top:calc(var(--u)*.4);white-space:nowrap}#kgs .hoyo .vi svg{width:calc(var(--u)*1.7);height:calc(var(--u)*1.7);flex:none}#kgs .hoyo .vi b{font-size:max(11px,calc(var(--u)*.95))}
  #kgs .sen{font-size:max(11px,calc(var(--u)*.66));font-weight:800;letter-spacing:.06em;padding:2px 7px;border-radius:99px;margin-left:auto;border:1px solid currentColor}
  #kgs .plano{position:absolute;right:10px;top:10px;padding:5px;display:flex;flex-direction:column;align-items:center;gap:3px}
  #kgs .plano canvas{display:block;border-radius:8px}#kgs .plano .lb{font-size:11px}
  #kgs .bolsa{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px}
  #kgs .bt{width:max(44px,calc(var(--u)*2.8));height:max(44px,calc(var(--u)*2.8));display:grid;place-items:center;font-size:max(16px,calc(var(--u)*1.2));font-weight:900;color:#fff;background:linear-gradient(#2a2f3d,#151821);border:1px solid rgba(255,255,255,.3);border-radius:calc(var(--u)*.7);box-shadow:0 3px 0 #05060a}
  #kgs .palo{min-width:clamp(140px,calc(var(--u)*13),380px);padding:calc(var(--u)*.35) calc(var(--u)*.8);display:flex;align-items:center;gap:calc(var(--u)*.7)}
  #kgs .palo .cod{font:400 calc(var(--u)*2)/1 "Lilita One",system-ui;color:var(--am);min-width:2.2em;text-align:center}
  #kgs .palo .nm{font-weight:900;font-size:max(12px,calc(var(--u)*1));white-space:nowrap}#kgs .palo .al{font-size:max(11px,calc(var(--u)*.78));color:#cfd6e6;font-weight:700;white-space:nowrap}
  #kgs .apunta{position:absolute;left:10px;bottom:10px;display:flex;flex-direction:column;align-items:center;gap:4px}#kgs .apunta .fl{display:flex;gap:8px}
  #kgs .med{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(44px,calc(var(--u)*2.8)) + 24px);width:min(46vw,calc(var(--u)*34));text-align:center}
  #kgs .med .bar{position:relative;height:max(16px,calc(var(--u)*1.05));border-radius:99px;background:rgba(9,11,17,.8);border:1px solid rgba(255,255,255,.35);overflow:hidden}
  #kgs .med .ll{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#1fb35a,#ffd23f 70%,#ff3b5c)}
  #kgs .med .ne{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 6px #fff}
  #kgs .med .zv{position:absolute;top:0;bottom:0;background:rgba(125,255,74,.35)}
  #kgs .med .ay{margin-top:6px;font-size:max(11px,calc(var(--u)*.78));font-weight:700;color:#e8ecf5;text-shadow:0 1px 3px #000;line-height:1.25}
  #kgs .med .fz{display:flex;justify-content:space-between;margin-bottom:3px}#kgs .med .fz .lb{color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.8)}
  #kgs .datos{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:min(97vw,calc(var(--u)*72));display:grid;grid-template-columns:repeat(6,1fr);gap:5px;padding:5px}
  #kgs .tile{position:relative;padding:calc(var(--u)*.35) calc(var(--u)*.55) calc(var(--u)*.4) calc(var(--u)*.75);background:rgba(255,255,255,.045);border-radius:calc(var(--u)*.5);overflow:hidden;min-width:0}
  #kgs .tile:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c,var(--am))}
  #kgs .tile .v{font-weight:900;font-size:clamp(18px,calc(var(--u)*1.85),46px);font-variant-numeric:tabular-nums;line-height:1.08;white-space:nowrap;letter-spacing:-.01em}
  #kgs .tile .v small{font-size:max(11px,calc(var(--u)*.7));font-weight:700;color:#aab4c8;margin-left:3px;letter-spacing:0}
  #kgs .tile.gr .v{color:var(--am)}#kgs .tile .lb{font-size:max(11px,calc(var(--u)*.6))}
  #kgs .vivo{position:absolute;left:50%;top:10px;transform:translateX(-50%);padding:6px 14px;display:flex;gap:calc(var(--u)*1.1);white-space:nowrap}
  #kgs .vivo div{text-align:center}#kgs .vivo b{display:block;font-size:calc(var(--u)*1.5);font-weight:900;font-variant-numeric:tabular-nums}
  #kgs .msg{position:absolute;left:50%;top:26%;transform:translate(-50%,-50%);padding:calc(var(--u)*.5) calc(var(--u)*1.4);font-weight:900;font-size:clamp(18px,calc(var(--u)*1.75),44px);text-align:center;max-width:94vw;transition:opacity .25s;text-shadow:0 2px 6px rgba(0,0,0,.5)}
  #kgs .sobre{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;bottom:16%;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;text-shadow:0 3px 14px rgba(0,0,0,.6)}
  #kgs .sobre .a{font:400 clamp(34px,calc(var(--u)*4.2),110px)/1 "Lilita One",system-ui;color:var(--am)}#kgs .sobre .b{font-weight:900;font-size:clamp(16px,calc(var(--u)*1.5),40px)}#kgs .sobre .c{font-weight:700;font-size:max(12px,calc(var(--u)*.85));color:#e3e8f2}
  #kgs .ses{position:absolute;left:58px;padding:calc(var(--u)*.5) calc(var(--u)*.7);width:clamp(196px,calc(var(--u)*19),560px)}
  #kgs .ses table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}#kgs .ses td,#kgs .ses th{font-size:max(11px,calc(var(--u)*.72));padding:2px 3px;text-align:right;white-space:nowrap}#kgs .ses th{color:#9aa6bd;font-weight:800}#kgs .ses td:first-child,#kgs .ses th:first-child{text-align:left;color:var(--am);font-weight:900}
  #kgs .ses .res{display:flex;justify-content:space-between;gap:6px;margin-bottom:4px}#kgs .ses .res>div{display:flex;flex-direction:column}#kgs .ses .res b{font-size:calc(var(--u)*1.2);font-weight:900}
  #kgs .marc{position:absolute;left:50%;top:10px;transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:52vw}
  #kgs .marc span{font-size:max(11px,calc(var(--u)*.72));font-weight:900;padding:4px 9px;border-radius:99px;background:rgba(9,11,17,.74);border:2px solid var(--c);white-space:nowrap}#kgs .marc span.on{background:var(--c);color:#111}
  #kgs .rep{position:absolute;padding:0 12px;width:auto;font-size:max(11px,calc(var(--u)*.72));letter-spacing:.06em}
  #kgs .salir{position:absolute;right:10px;bottom:10px;padding:0 12px;width:auto;font-size:max(11px,calc(var(--u)*.72));letter-spacing:.06em}
  #kgs .reto{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,640px);padding:calc(var(--u)*1)}
  #kgs .reto h2{margin:0 0 8px;font:400 clamp(24px,calc(var(--u)*2.2),56px)/1 "Lilita One",system-ui;color:var(--am);text-align:center}
  #kgs .reto ol{margin:0;padding:0;list-style:none}#kgs .reto li{display:flex;justify-content:space-between;gap:10px;padding:6px 4px;border-bottom:1px solid var(--bor);font-weight:900;font-size:max(14px,calc(var(--u)*1.1))}#kgs .reto li b{color:var(--am)}
  #kgs .reto p{text-align:center;margin:10px 0 0;font-weight:700;font-size:max(12px,calc(var(--u)*.8));color:#cfd6e6}
  /* v38.6 · tira de controles: transparente, encima de los botones de apuntar; se oculta y se muestra con su propia pestaña */
  #kgs .guia{position:absolute;left:10px;bottom:calc(max(44px,calc(var(--u)*2.8)) + 40px);max-width:min(330px,44vw);padding:calc(var(--u)*.45) calc(var(--u)*.6);background:rgba(9,11,17,.42);border:1px solid rgba(255,255,255,.12);border-radius:calc(var(--u)*.6);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
  #kgs .guia .gh{display:flex;align-items:center;gap:8px;white-space:nowrap}#kgs .guia .gh .lb{font-size:11px;color:#cfd6e6}
  #kgs .guia .gx{margin-left:auto;width:auto;height:auto;min-width:28px;min-height:28px;padding:0 8px;font-size:12px;border-radius:8px}
  #kgs .guia ul{list-style:none;margin:6px 0 0;padding:0;display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center}
  #kgs .guia li{display:contents}#kgs .guia kbd{font:800 12px/1.2 system-ui,sans-serif;color:#0d0a1a;background:rgba(255,255,255,.88);border-radius:6px;padding:3px 7px;white-space:nowrap;justify-self:start}
  #kgs .guia span.tx{font-size:12px;font-weight:700;color:#eef2fa;line-height:1.25}
  #kgs .guia.min{padding:0;background:none;border:0;backdrop-filter:none;-webkit-backdrop-filter:none}#kgs .guia.min ul,#kgs .guia.min .gh .lb{display:none}#kgs .guia.min .gx{min-width:44px;min-height:44px;font-size:15px}
  #kgs.port .guia{bottom:calc(max(44px,calc(var(--u)*2.8)) + 96px);max-width:calc(100vw - 20px)}
  #kgs.baj .guia ul{gap:2px 8px;margin-top:3px}#kgs.baj .guia{bottom:calc(max(44px,calc(var(--u)*2.8)) + 64px);padding:4px 8px}#kgs.baj .guia kbd{font-size:11px;padding:2px 6px}#kgs.baj .guia span.tx{font-size:11px}
  #kgs .oc{display:none!important}
  /* vertical */
  #kgs.port .hoyo{width:calc(100vw - 20px - 38vw - 8px)}#kgs.port .plano{max-width:38vw}
  #kgs.port .datos{grid-template-columns:repeat(3,1fr);width:calc(100vw - 16px)}
  #kgs.port .bolsa{left:auto;right:10px;transform:none}#kgs.port .palo{min-width:0;width:calc(100vw - 54px - 4*max(44px,calc(var(--u)*2.8)))}
  #kgs.port .med{width:calc(100vw - 20px);bottom:calc(max(44px,calc(var(--u)*2.8)) + 30px)}
  #kgs.port .apunta .lb{display:none}#kgs.port .ses{width:calc(100vw - 20px - 38vw - 8px)}#kgs.port .msg{top:40%}#kgs.port .marc{max-width:92vw;top:auto;bottom:calc(max(44px,calc(var(--u)*2.8)) + 100px)}
  #kgs.port .vivo{top:auto;bottom:calc(max(44px,calc(var(--u)*2.8)) + 24px)}
  /* apaisado bajito (móvil tumbado) */
  #kgs.baj .hoyo .fil{margin-top:4px;padding-top:3px}#kgs.baj .hoyo .nom{display:none}#kgs.baj .med .ay{display:none}#kgs.baj .ses .tb{display:none}#kgs.baj .apunta .lb{display:none}
  `;
  const $ = (s, r) => (r || document).querySelector(s), K = {}, cache = new Map();
  const KGUI = window.KGUI = { on: false };
  const T_ = s => (typeof TL === 'function' ? TL(s) : s);
  const pon = (el, txt) => { if (!el) return; const k = el; if (cache.get(k) !== txt) { cache.set(k, txt); el.textContent = txt; } };
  const ponH = (el, h) => { if (cache.get(el) !== h) { cache.set(el, h); el.innerHTML = h; } };
  const ve = (el, on) => { if (!el) return; const v = on ? '' : 'oc'; if (cache.get(el.__k || (el.__k = {})) !== v) { cache.set(el.__k, v); el.classList.toggle('oc', !on); } };
  KGUI.monta = () => {
    if (K.raiz) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    try { const f = new FontFace('Lilita One', 'url(../fuentes/lilita-one.woff2)'); f.load().then(ff => document.fonts.add(ff)).catch(() => {}); } catch (e) {}
    const d = document.createElement('div'); d.id = 'kgs';
    d.innerHTML = `<div class="hoyo p"><div class="t1"><span class="lb hl">HOYO</span><span class="num"></span><span class="par"></span><span class="lon"></span></div><div class="nom"></div>
      <div class="fil"><div><span class="lb l1">GOLPE</span><b class="v1"></b></div><div><span class="lb l2">AL HOYO</span><b class="v2"></b></div><div><span class="lb l3">LIE</span><b class="v3"></b></div></div>
      <div class="vi"><svg viewBox="-12 -12 24 24"><circle r="11" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)"/><path class="fv" d="M0-9 L5 4 L0 1 L-5 4Z" fill="#37e0ff"/></svg><span class="lb vil">VIENTO</span><b class="vv"></b><span class="sen oc"></span></div></div>
      <div class="plano p"><canvas></canvas><span class="lb pl">PLANO</span></div>
      <div class="ses p oc"><div class="res"><div><span class="lb s1">BOLAS</span><b class="sb"></b></div><div><span class="lb s2">PUNTOS</span><b class="sp"></b></div><div><span class="lb s3">ÚLTIMO</span><b class="su"></b></div></div><table class="tb"><thead><tr><th class="h0">PALO</th><th class="h1">N.º</th><th class="h2">VUELO</th><th class="h3">TOTAL</th><th class="h4">±</th></tr></thead><tbody></tbody></table></div>
      <div class="marc"></div>
      <div class="vivo p oc"><div><span class="lb w1">VUELO</span><b class="x1"></b></div><div><span class="lb w2">ALTURA</span><b class="x2"></b></div><div><span class="lb w3">VEL. BOLA</span><b class="x3"></b></div></div>
      <div class="msg p oc"></div>
      <div class="sobre oc"><div class="a"></div><div class="b"></div><div class="c"></div></div>
      <div class="med oc"><div class="fz"><span class="lb m1">FUERZA</span><span class="lb m2"></span></div><div class="bar"><div class="zv oc"></div><div class="ll"></div><div class="ne"></div></div><div class="ay"></div></div>
      <div class="apunta oc"><span class="lb ap">APUNTAR</span><div class="fl"><div class="bt" data-id="izq">◀</div><div class="bt" data-id="der">▶</div></div></div>
      <div class="bolsa oc"><div class="bt" data-id="p-">−</div><div class="palo p"><span class="cod"></span><div><div class="nm"></div><div class="al"></div></div></div><div class="bt" data-id="p+">+</div></div>
      <div class="datos p oc"></div>
      <div class="reto p oc"><h2></h2><ol></ol><p></p></div>
      <div class="guia oc"><div class="gh"><span class="lb gt"></span><div class="bt gx" data-id="guia"></div></div><ul></ul></div>
      <div class="bt rep" data-id="rep">↺ REPETICIÓN</div>
      <div class="bt salir" data-id="salir">MENÚ</div>`;
    document.body.appendChild(d); K.raiz = d; K.plano = $('.plano canvas', d); KGUI.plano = K.plano;
    const tiles = []; for (let i = 0; i < 12; i++) tiles.push('<div class="tile"><div class="lb"></div><div class="v"></div></div>'); $('.datos', d).innerHTML = tiles.join(''); K.tiles = [...d.querySelectorAll('.datos .tile')];
    ['hl', 'num', 'par', 'lon', 'nom', 'l1', 'l2', 'l3', 'v1', 'v2', 'v3', 'vv', 'fv', 'sen', 'pl', 'res', 'sb', 'sp', 'su', 's1', 's2', 's3', 'x1', 'x2', 'x3', 'w1', 'w2', 'w3', 'm1', 'm2', 'ay', 'ap', 'cod', 'nm', 'al', 'll', 'ne', 'zv', 'h0', 'h1', 'h2', 'h3', 'h4', 'vil'].forEach(k => K[k] = $('.' + k, d));
    ['hoyo', 'plano', 'ses', 'marc', 'vivo', 'msg', 'sobre', 'med', 'apunta', 'bolsa', 'datos', 'reto', 'salir', 'rep', 'guia'].forEach(k => K['_' + k] = $('.' + k, d)); K.tbody = $('.ses tbody', d); };
  KGUI.ve = on => { if (!K.raiz) { if (!on) return; KGUI.monta(); } if (KGUI.on !== on) { KGUI.on = on; K.raiz.classList.toggle('on', on); } };
  /* botones: su rectángulo va a BOT para que la pulsación del lienzo (o del cursor del móvil) los encuentre */
  KGUI.botones = BOT => { if (!KGUI.on) return; K.raiz.querySelectorAll('[data-id]').forEach(b => { if (b.closest('.oc')) return; const r = b.getBoundingClientRect(); if (r.width > 0) BOT.push([r.left, r.top, r.width, r.height, b.dataset.id]); }); };
  const f0 = n => Math.round(n).toLocaleString('es-ES'), f1 = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ','), sg = (n, d) => (n > 0.05 ? '+' : n < -0.05 ? '−' : '') + (d ? f1(Math.abs(n)) : f0(Math.abs(n)));
  const lado = n => Math.abs(n) < .5 ? '0' : n > 0 ? f1(n) + ' →' : '← ' + f1(-n);
  /* el panel de datos del golpe */
  KGUI.tilesDe = D => {
    const A = D.ant, dl = (v, w, k) => { if (!A || w === undefined || w !== w) return ''; const m = 10 ** k, d = Math.round(v * m) / m - Math.round(w * m) / m; return Math.abs(d) < .5 / m ? ' =' : ' ' + (d > 0 ? '+' : '−') + Math.abs(d).toFixed(k).replace('.', ','); };   /* v52.88 · diferencia con el golpe anterior */
    if (D.putt) return [['VELOCIDAD', f1(D.vb * 3.6), 'km/h', 'ci'], ['DISTANCIA', f1(D.total), 'm' + dl(D.total, A && A.total, 1), 'gr'], ['DIRECCIÓN', sg(D.hla, 1), '°', 'ci'], ['AL HOYO', D.alHoyo === undefined ? '–' : D.alHoyo < 1 ? Math.round(D.alHoyo * 100) + '' : f1(D.alHoyo), D.alHoyo < 1 ? 'cm' : 'm', 'gr']];
    return [['VEL. BOLA', f0(D.vb * 3.6), 'km/h' + (A ? dl(D.vb * 3.6, A.vb * 3.6, 0) : ''), 'ci'], ['VEL. PALO', D.vc ? f0(D.vc * 3.6) : '–', 'km/h', 'ma'], ['SMASH', D.sm ? D.sm.toFixed(2).replace('.', ',') : '–', '', 'ma'], ['SALIDA', f1(D.vla), '°', 'ci'], ['DIRECCIÓN', sg(D.hla, 1), '°', 'ci'], ['SPIN', f0(D.spin), 'rpm', 'ci'],
      ['EJE SPIN', sg(D.eje, 1), '°', 'ci'], ['VUELO', f0(D.carry), 'm' + dl(D.carry, A && A.carry, 0), 'gr'], ['TOTAL', f0(D.total), 'm' + dl(D.total, A && A.total, 0), 'gr'], ['ALTURA', f0(D.apex), 'm' + dl(D.apex, A && A.apex, 0), 'gr'], ['CAÍDA', f1(D.caida), '°', 'gr'], ['DESVÍO', lado(D.desvio), 'm', 'gr']]; };
  const COL = { ci: '#37e0ff', ma: '#ff5ad9', gr: '#ffd23f' };
  KGUI.pinta = o => {
    if (!K.raiz) KGUI.monta(); const R = K.raiz; R.classList.toggle('port', !!o.port); R.classList.toggle('baj', !o.port && innerHeight < 470);
    /* tarjeta del hoyo */
    pon(K.hl, T_(o.hoyo.etq || 'HOYO')); pon(K.num, o.hoyo.num); pon(K.par, o.hoyo.par); pon(K.lon, o.hoyo.lon); pon(K.nom, o.hoyo.nom);
    pon(K.l1, T_(o.hoyo.c1[0])); pon(K.v1, o.hoyo.c1[1]); pon(K.l2, T_(o.hoyo.c2[0])); pon(K.v2, o.hoyo.c2[1]); pon(K.l3, T_(o.hoyo.c3[0])); pon(K.v3, o.hoyo.c3[1]);
    pon(K.vil, T_('VIENTO')); pon(K.vv, o.viento.txt); K.fv.setAttribute('transform', 'rotate(' + o.viento.ang.toFixed(1) + ')');
    ve(K.sen, !!o.sensor); if (o.sensor) { pon(K.sen, T_(o.sensor.t)); K.sen.style.color = o.sensor.c; }
    pon(K.pl, T_('PLANO')); ve(K._plano, !!o.plano);
    /* v39.0 · en vertical, la tarjeta del hoyo se estrecha hasta el plano (antes, en móviles de 360-390 px, el plano tapaba los metros); sigue a 58 px de la ✕ de MSGAME */
    { const hy = K._hoyo; let mw = ''; if (o.port && o.plano) { const rp = K._plano.getBoundingClientRect(); if (rp.width) mw = Math.max(150, Math.floor(rp.left - 8 - 58)) + 'px'; } if (hy.style.maxWidth !== mw) hy.style.maxWidth = mw; }
    /* palo y medidor */
    ve(K._bolsa, o.apunta); ve(K._apunta, o.apunta && !o.bloqueo); ve(K._med, o.apunta || o.swing);
    if (o.apunta || o.swing) { pon(K.cod, o.palo.c); pon(K.nm, T_(o.palo.n)); pon(K.al, o.palo.al); pon(K.ap, T_('APUNTAR')); pon(K.m1, T_('FUERZA')); pon(K.m2, o.med.txt || '');
      K.ll.style.width = (Math.max(0, Math.min(1, o.med.v)) * 100).toFixed(1) + '%'; K.ne.style.left = (Math.max(0, Math.min(1, o.med.nec)) * 100).toFixed(1) + '%'; K.ne.style.display = o.med.nec > 0 ? '' : 'none';
      ve(K.zv, !!o.med.zona); if (o.med.zona) { K.zv.style.left = (o.med.zona[0] * 100) + '%'; K.zv.style.width = ((o.med.zona[1] - o.med.zona[0]) * 100) + '%'; } pon(K.ay, T_(o.med.ayuda)); }
    /* datos del golpe */
    ve(K._datos, !!o.datos); if (o.datos) { const L = KGUI.tilesDe(o.datos); K.tiles.forEach((t, i) => { const q = L[i]; if (!q) { ve(t, false); return; } ve(t, true); pon(t.children[0], T_(q[0])); ponH(t.children[1], q[1] + (q[2] ? '<small>' + q[2] + '</small>' : '')); t.style.setProperty('--c', COL[q[3]]); t.classList.toggle('gr', q[3] === 'gr' && (q[0] === 'VUELO' || q[0] === 'TOTAL' || q[0] === 'DISTANCIA')); });
      K._datos.style.gridTemplateColumns = o.datos.putt ? 'repeat(' + (o.port ? 2 : 4) + ',1fr)' : ''; K._datos.style.width = o.datos.putt && !o.port ? 'min(80vw,760px)' : ''; }
    /* en directo */
    ve(K._vivo, !!o.vivo); if (o.vivo) { pon(K.w1, T_('VUELO')); pon(K.w2, T_('ALTURA')); pon(K.w3, T_('VEL. BOLA')); pon(K.x1, f0(o.vivo.d) + ' m'); pon(K.x2, f0(o.vivo.h) + ' m'); pon(K.x3, f0(o.vivo.v * 3.6) + ' km/h'); }
    /* mensaje */
    ve(K._msg, !!o.msg); if (o.msg) { pon(K._msg, o.msg.t); K._msg.style.opacity = Math.min(1, o.msg.a).toFixed(2); }
    /* sobrevuelo */
    ve(K._sobre, !!o.sobre); if (o.sobre) { pon($('.a', K._sobre), o.sobre.a); pon($('.b', K._sobre), o.sobre.b); pon($('.c', K._sobre), o.sobre.c); }
    /* sesión de prácticas */
    ve(K._ses, !!o.ses); if (o.ses) { K._ses.style.top = (K._hoyo.offsetTop + K._hoyo.offsetHeight + 8) + 'px'; pon(K.s1, T_(o.ses.l1 || 'BOLAS')); pon(K.s2, T_(o.ses.l2 || 'PUNTOS')); pon(K.s3, T_(o.ses.l3 || 'ÚLTIMO')); pon(K.sb, o.ses.v1); pon(K.sp, o.ses.v2); pon(K.su, o.ses.v3);
      pon(K.h0, T_('PALO')); pon(K.h1, T_('N.º')); pon(K.h2, T_('VUELO')); pon(K.h3, T_('TOTAL')); pon(K.h4, '±');
      const hh = o.ses.filas.map(f => '<tr><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + f[2] + '</td><td>' + f[3] + '</td><td>' + f[4] + '</td></tr>').join(''); ponH(K.tbody, hh || '<tr><td colspan="5" style="text-align:center;color:#9aa6bd">–</td></tr>');
      const maxH = innerHeight - (K._ses.offsetTop) - (o.port ? 200 : 80); K._ses.style.maxHeight = Math.max(60, maxH) + 'px'; K._ses.style.overflow = 'hidden'; }
    /* marcador */
    ve(K._marc, !!(o.marc && o.marc.length)); if (o.marc) ponH(K._marc, o.marc.map(m => '<span style="--c:' + m.c + '" class="' + (m.on ? 'on' : '') + '">' + m.t + '</span>').join(''));
    /* resultados de un reto */
    ve(K._reto, !!o.reto); if (o.reto) { pon($('h2', K._reto), o.reto.tit); ponH($('ol', K._reto), o.reto.filas.map((f, i) => '<li><span>' + (i + 1) + '. ' + f[0] + '</span><b>' + f[1] + '</b></li>').join('')); pon($('p', K._reto), T_(o.reto.pie)); }
    /* v38.6 · tira de controles según el mando con el que se juega */
    ve(K._guia, !!o.guia); if (o.guia) { const G = o.guia, m = !G.on; K._guia.classList.toggle('min', m); pon($('.gt', K._guia), T_('CONTROLES') + ' · ' + T_(G.ent)); pon($('.gx', K._guia), m ? '?' : '✕');
      ponH($('ul', K._guia), G.filas.map(f => '<li><kbd>' + T_(f[0]) + '</kbd><span class="tx">' + T_(f[1]) + '</span></li>').join('')); }
    ve(K._rep, !!o.rep); ve(K._salir, !!o.salir); if (o.salir) { pon(K._salir, T_('MENÚ')); if (o.port) { const r = K._plano.getBoundingClientRect(); K._salir.style.top = (r.bottom + 8) + 'px'; K._salir.style.bottom = 'auto'; } else { K._salir.style.top = ''; K._salir.style.bottom = ''; } }
    if (o.rep) { pon(K._rep, '↺ ' + T_('REPETICIÓN')); const r = K._salir.getBoundingClientRect(); K._rep.style.top = r.top + 'px'; K._rep.style.right = (innerWidth - r.left + 8) + 'px'; K._rep.style.height = r.height + 'px'; K._rep.style.display = 'grid'; K._rep.style.placeItems = 'center'; }
  };
  KGUI.medidas = () => K.raiz ? { hoyo: K._hoyo.getBoundingClientRect(), plano: K._plano.getBoundingClientRect() } : null;
})();
