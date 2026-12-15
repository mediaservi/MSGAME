/* MSGAME · OnRide · MODO GAFAS · parte b (v53.19) · mediaservi.com · GPL-3.0
   Herramientas comunes de MADMINE, CYBERTRIP y HOLIDAY WORLD para llegar a 150 llamadas y 500 000 triángulos por fotograma con las gafas puestas (o con ?q=gafas).
   Se carga solo desde esos tres viajes y solo en modo gafas (ORQ.gafas); en pantalla no se descarga ni cambia nada. Necesita onride-gafas.js (ORQ).
     ORQ.b.activa(M, S, op)   → engancha el viaje: cada 90 fotogramas repasa la escena y quita triángulos (meshoptimizer, en su sitio, solo índices: mismos vértices, pieles, colores y UV)
                                a las geometrías pesadas que se hayan sembrado desde el último repaso. op: { raiz, id, ratio: { inst, piel, malla }, minimo: { inst, piel, malla }, error, salvo(obj) → true para no tocar }.
     ORQ.b.alivia(raiz3d)     → un repaso ahora (síncrono; devuelve [geometrías, triángulos antes, después]); no hace nada hasta que el simplificador está cargado.
     ORQ.b.lejos(lista, dist) → { avanza(pos) }: oculta las piezas de la lista (con .position mundial) a más de dist de pos.
   Cada geometría se aligera UNA vez (se recuerda por su índice: las copias de un mismo modelo comparten el resultado). Se salta lo transparente de alfa-cortado, lo que lleva grupos de material, lo que
   cambia de índice cada fotograma, lo que ya tiene drawRange y lo marcado con userData.sinSimp. */
(function () {
  'use strict';
  if (!window.ORQ || ORQ.b) return;
  const T = THREE, B = ORQ.b = {}, CACHE = new WeakMap(), ST = { geo: 0, antes: 0, despues: 0 };
  const REG = { ratio: { inst: .5, piel: .5, malla: .5 }, minimo: { inst: 250, piel: 1200, malla: 2500 }, error: .02 };
  const trisDe = g => g.index ? g.index.count / 3 : 0;

  function una(o, op) { const g = o.geometry; if (!g || !g.index || !g.attributes.position || g.userData.simpQ || g.userData.sinSimp || o.userData.sinSimp || g.isInstancedBufferGeometry && !o.isInstancedMesh) return null;
    if (g.groups && g.groups.length > 1) return null; if (Array.isArray(o.material)) return null; if (g.drawRange && (g.drawRange.start !== 0 || g.drawRange.count !== Infinity)) return null;
    if (g.index.usage === T.DynamicDrawUsage || g.index.usage === T.StreamDrawUsage) return null; if (op.salvo && op.salvo(o)) return null;
    const cl = o.isInstancedMesh ? 'inst' : o.isSkinnedMesh ? 'piel' : 'malla', n = trisDe(g), min = (op.minimo && op.minimo[cl]) || REG.minimo[cl]; if (n < min) return null;
    const ratio = (op.ratio && op.ratio[cl]) || REG.ratio[cl], err = op.error || REG.error, ix = g.index, c = CACHE.get(ix);
    if (c && c.pos === g.attributes.position && c.ratio === ratio) { g.userData.simpQ = 1; if (c.res) { g.setIndex(c.res); g.setDrawRange(0, Infinity); return [n, c.res.count / 3]; } return null; }
    const r = ORQ.simplifica(g, ratio, err); CACHE.set(ix, { pos: g.attributes.position, ratio, res: r && r[1] < r[0] ? g.index : null }); return r; }

  B.alivia = function (raiz3d, op) { op = op || {}; if (!window.MeshoptSimplifier) return null; const t0 = performance.now(); let n = 0, a = 0, d = 0;
    const ver = o => { if (o.userData.noAligeraQ) return; if (o.isMesh) { const r = una(o, op); if (r) { n++; a += r[0]; d += r[1]; } } for (let i = 0; i < o.children.length; i++) ver(o.children[i]); }; ver(raiz3d);   /* fase 3 (norma 15-12): la estación (noAligeraQ) no se toca: su gente lleva LOD por distancia y el encargado va siempre completo */
    ST.geo += n; ST.antes += a; ST.despues += d; if (n && window.ORDEBUG) console.log('ORQ.b · ' + (op.id || '') + ' · aligeradas', n, 'geometrías:', Math.round(a), '→', Math.round(d), 'triángulos', Math.round(performance.now() - t0), 'ms'); return [n, a, d]; };

  /* LEJOS: oculta por distancia al ojo lo que el viaje deja siempre encendido (cada billboard son 1 llamada de dibujo aunque sea un punto a 200 m). Se hace alrededor de M.avanza:
     antes de que el viaje actualice se devuelve a cada pieza el `visible` que el viaje quería (visQ) y después se vuelve a medir y ocultar, así el viaje nunca nota que se le oculta.
     op.lejos = { sprite: 90, piel: 60 } (en metros); op.niebla = true oculta también las mallas enteras que quedan más allá de la niebla (≤ 2 % de color propio); op.cam = la cámara. Las piezas con userData.siempre no se tocan. */
  function lejosEnlaza(M, S, op) { const L = op.lejos, cam = op.cam; if (!cam || (!L && !op.niebla)) return; const v = new T.Vector3(), eye = new T.Vector3(), sph = new T.Sphere(); let lista = [], k = 0;
    const reune = () => { lista = []; S.traverse(o => { if (o.userData.siempre) return; const d = L && (o.isSprite ? L.sprite : o.isSkinnedMesh ? L.piel : 0);
      if (d) lista.push([o, d * d, 0]); else if (op.niebla && o.isMesh && !o.isSkinnedMesh && o.frustumCulled && o.geometry && o.material && !Array.isArray(o.material) && o.material.fog === true && !o.material.isShaderMaterial) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere) lista.push([o, 0, 1]); } }); };
    const av = M.avanza; M.avanza = function () { if (k++ % 30 === 0) reune();
      for (let i = 0; i < lista.length; i++) { const o = lista[i][0], u = o.userData; if (u.lejosQ) { u.lejosQ = 0; o.visible = u.visQ; } }
      const r = av.apply(this, arguments); cam.getWorldPosition(eye); const fg = S.fog, dN = !op.niebla || !fg ? 0 : fg.isFogExp2 ? 2.2 / Math.max(1e-5, fg.density) : fg.far;   /* niebla: a partir de aquí lo que queda es el color de la niebla (≤ 2 %) */
      for (let i = 0; i < lista.length; i++) { const o = lista[i][0]; if (!o.visible) continue;
        if (lista[i][2]) { if (!dN) continue; o.updateWorldMatrix(true, false); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (Math.sqrt(sph.center.distanceToSquared(eye)) - sph.radius <= dN) continue; }
        else { o.updateWorldMatrix(true, false); v.setFromMatrixPosition(o.matrixWorld); if (v.distanceToSquared(eye) <= lista[i][1]) continue; }
        o.userData.lejosQ = 1; o.userData.visQ = true; o.visible = false; }
      return r; }; }

  B.activa = function (M, S, op) { op = Object.assign({}, op || {}); let ok = false, k = 0; lejosEnlaza(M, S, op);
    ORQ.simplificador(op.raiz).then(v => { ok = !!v; if (ok) { try { B.alivia(S, op); } catch (e) { console.warn('ORQ.b', e); } } });
    const av = M.avanza; M.avanza = function () { if (ok && k++ % 90 === 45) try { B.alivia(S, op); } catch (e) { console.warn('ORQ.b', e); } return av.apply(this, arguments); };
    if (window.ORDEBUG) { window.ORQ_B = ST; }
    return B; };

  B.lejos = function (lista, dist) { const d2 = dist * dist, v = new T.Vector3(); return { avanza(pos) { for (let i = 0; i < lista.length; i++) { const o = lista[i]; o.getWorldPosition(v); o.visible = v.distanceToSquared(pos) <= d2; } } }; };
})();
