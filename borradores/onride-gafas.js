/* MSGAME · OnRide · MODO GAFAS común de los viajes 3D (v53.18) · mediaservi.com · GPL-3.0
   Un solo interruptor para todos los viajes: cuando el viaje se monta DENTRO de unas gafas (sesión WebXR pedida o en marcha) o con ?q=gafas en la dirección
   (para medir en el escritorio con el mismo dibujo que verían las gafas), ORQ.gafas = true y cada módulo baja su coste por fotograma hacia el tope de Meta Quest 3
   (ORQ.TOPE: 150 llamadas de dibujo y 500 000 triángulos por ojo). Sin gafas (escritorio, móvil, sala) nada cambia: ORQ.gafas = false y el dibujo es el de siempre.
   Se carga DESPUÉS de onride-rendimiento.js: su envoltura de ORMUNDOS.monta es la de fuera, así que el modo ya está decidido cuando el viaje, la estación y el
   vehículo empiezan a montarse (lo leen al empezar y lo guardan para todo el viaje).
     ORQ.gafas / ORQ.nivel        → el modo del viaje que se está montando ('gafas' | 'alto').
     ORQ.detecta(R)               → true si hay ?q=gafas o el renderer R tiene WebXR activado o presentando.
     ORQ.modelo(url)              → en gafas, la versión ligera de un modelo con personas (…-gafas.glb, mismo esqueleto y clips, ≤ 4 000 triángulos); si no, la misma url.
     ORQ.K                        → factores del modo gafas para los viajes (alcance de la vegetación, partículas, distancia de detalle del relieve…).
     ORQ.funde(unidades, op)      → FUSIÓN PROFUNDA con guardia: dentro de cada unidad (un grupo que se enciende y apaga entero) junta en una malla todas las mallas
                                    fijas que comparten material (aunque cuelguen de subgrupos distintos), con su posición horneada respecto a la unidad.
                                    Las fuentes quedan ocultas en su sitio; cada 15 fotogramas guarda() comprueba que ni ellas ni sus padres se han movido, mostrado,
                                    cambiado de material o de padre: la que lo haga sale sola de la fundida (vuelve a verse) y la fundida se rehace con las demás. Devuelve { guarda(), deshaz(), n(), REC }.
                                    op: { elegible(malla, unidad, inversaUnidad) → bool, excluye(nodo) → bool (no entra en ese subárbol), color: true (hornea material.color en el color
                                    de vértice para fundir materiales matcap de distinto color), clave(malla, unidad, inversaUnidad) → texto: solo se funden las que dan la misma clave (p. ej. la celda de 40 m
                                    en que cae cada una: la fundida conserva el recorte por visión), min: 2, auto: true (la propia fundida se vigila al pintarse: para quien no tiene bucle propio, como el vehículo) }. */
(function () {
  'use strict';
  if (!window.ORMUNDOS || window.ORQ) return;
  const VER = '53.18';
  const URLG = /[?&]q=gafas\b/.test(location.search);
  /* personas con su versión ligera en packs/modelos/gafas/ (hechas con meshoptimizer: misma piel, huesos, clips y coordenadas de textura) */
  const LIGEROS = /(juegos\/diana\/fam-[1-5]|packs\/modelos\/a3D-(aldeano|aldeana|sirvienta|herrero|bufon|robot)-lite|packs\/modelos\/krazygolf-golfista)\.glb/;

  const ORQ = {
    VER, TOPE: { llamadas: 150, triangulos: 500000 }, gafas: false, nivel: 'alto', url: URLG,
    K: { alcance: .65, particulas: .5, relieve: [-30, 40, 120], bandada: 1 },
    detecta(R) { if (URLG) return true; try { return !!(R && R.xr && (R.xr.isPresenting || R.xr.enabled)); } catch (e) { return false; } },
    modelo(u) { if (!ORQ.gafas || typeof u !== 'string') return u; const m = LIGEROS.exec(u); if (!m) return u; const base = u.slice(0, m.index), nom = m[1].split('/').pop();
      return base + 'packs/modelos/gafas/' + nom + '-gafas.glb?v=' + VER; },
    funde,
    /* SIMPLIFICADOR (meshoptimizer, lib/meshopt-simplifier.js, 70 kB, solo se carga en gafas): ORQ.simplificador(raiz) → Promise (listo o no, nunca falla);
       ORQ.simplifica(geo, ratio, error) → quita triángulos a la geometría EN SU SITIO (mismo objeto: todas las mallas e instancias que la usan se benefician), respetando
       las costuras de color y de textura; error relativo al tamaño de la pieza. Devuelve [antes, después] en triángulos. Si no hay simplificador o no compensa, no toca nada. */
    simplificador(raiz) { if (SIMP) return SIMP; SIMP = (window.MeshoptSimplifier ? Promise.resolve() : new Promise(ok => { const s = document.createElement('script'); s.src = (raiz || '../') + 'lib/meshopt-simplifier.js?v=' + VER; s.onload = s.onerror = () => ok(); document.head.appendChild(s); }))
        .then(() => window.MeshoptSimplifier ? window.MeshoptSimplifier.ready : null).then(() => !!window.MeshoptSimplifier, () => false); return SIMP; },
    simplifica(g, ratio, error) { const MS = window.MeshoptSimplifier; if (!MS || !g || !g.index || !g.attributes.position || g.userData.simpQ) return null; g.userData.simpQ = 1;
      const ix = g.index, n0 = ix.count; if (n0 < 300) return null; try { const P = g.attributes.position; let pos = P.array;
        if (!(pos instanceof Float32Array) || P.isInterleavedBufferAttribute || P.normalized) { pos = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { pos[i * 3] = P.getX(i); pos[i * 3 + 1] = P.getY(i); pos[i * 3 + 2] = P.getZ(i); } }
        const I = ix.array instanceof Uint32Array ? ix.array : Uint32Array.from(ix.array), obj = Math.max(3, Math.floor(n0 * ratio / 3) * 3), r = MS.simplify(I, pos, 3, obj, error || .01, []), J = r[0];
        if (!J || J.length >= n0 * .92) return [n0 / 3, n0 / 3]; g.setIndex(new THREE.BufferAttribute(P.count > 65535 ? new Uint32Array(J) : new Uint16Array(J), 1)); g.setDrawRange(0, Infinity); return [n0 / 3, J.length / 3]; } catch (e) { console.warn('ORQ · simplifica', e); return null; } }
  };
  let SIMP = null;

  /* ---------- fusión profunda con guardia ---------- */
  function funde(unidades, op) { op = op || {}; const T = THREE, REC = [], min = op.min || 2, mI = new T.Matrix4(), nM = new T.Matrix3(), v = new T.Vector3(), colL = new T.Color();
    const matsColor = new Map();   /* material de color horneado, uno por (tipo, matcap, mapa, lado) */
    const matColor = m => { const k = m.type + '|' + (m.matcap ? m.matcap.uuid : '') + '|' + (m.map ? m.map.uuid : '') + '|' + m.side; let r = matsColor.get(k); if (!r) { r = m.clone(); r.color.setRGB(1, 1, 1); r.vertexColors = true; r.needsUpdate = true; matsColor.set(k, r); } return r; };
    const pasa = (o, U, inv) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o.children.length || Array.isArray(o.material) || !o.material || o.userData.fusQ) return false;
      if (o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || o.onAfterRender !== T.Object3D.prototype.onAfterRender) return false;
      const g = o.geometry; if (!g || !g.attributes.position || g.isInstancedBufferGeometry || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return false;
      for (const k in g.attributes) if (g.attributes[k].isInterleavedBufferAttribute) return false; return op.elegible ? op.elegible(o, U, inv) : true; };
    /* cada fuente guarda sus vértices ya colocados en el espacio de la unidad: si una se mueve, sale ella sola y la fundida se rehace con las demás */
    const hornea = (o, inv, nombres, conCol) => { mI.multiplyMatrices(inv, o.matrixWorld); nM.getNormalMatrix(mI); const ga = o.geometry.attributes, n = ga.position.count, A = {};
      nombres.forEach(nm => { const a = ga[nm], sz = a.itemSize, d = A[nm] = new Float32Array(n * sz);
        if (nm === 'position') for (let i = 0; i < n; i++) { v.fromBufferAttribute(a, i).applyMatrix4(mI); d[i * 3] = v.x; d[i * 3 + 1] = v.y; d[i * 3 + 2] = v.z; }
        else if (nm === 'normal') for (let i = 0; i < n; i++) { v.fromBufferAttribute(a, i).applyMatrix3(nM).normalize(); d[i * 3] = v.x; d[i * 3 + 1] = v.y; d[i * 3 + 2] = v.z; }
        else for (let i = 0; i < n; i++) for (let c = 0; c < sz; c++) d[i * sz + c] = a.getComponent ? a.getComponent(i, c) : a.array[i * sz + c]; });
      if (conCol) { const d = A.color = new Float32Array(n * 3); colL.copy(o.material.color); for (let i = 0; i < n; i++) { d[i * 3] = colL.r; d[i * 3 + 1] = colL.g; d[i * 3 + 2] = colL.b; } }
      const ix = o.geometry.index, I = new Uint32Array(ix ? ix.count : n); if (ix) for (let i = 0; i < ix.count; i++) I[i] = ix.getX(i); else for (let i = 0; i < n; i++) I[i] = i; return { A, I, n }; };
    const arma = r => { const vivas = r.f.filter(x => !x.fuera); if (r.mf.geometry && r.mf.geometry.attributes.position) r.mf.geometry.dispose();
      if (!vivas.length) { if (r.mf.parent) r.mf.parent.remove(r.mf); r.on = false; return; }
      let nv = 0, ni = 0; vivas.forEach(x => { nv += x.h.n; ni += x.h.I.length; }); const gm = new T.BufferGeometry(), nombres = Object.keys(vivas[0].h.A), at = {};
      nombres.forEach(nm => { at[nm] = new Float32Array(nv * r.tam[nm]); }); const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0;
      vivas.forEach(x => { nombres.forEach(nm => at[nm].set(x.h.A[nm], v0 * r.tam[nm])); const I = x.h.I; for (let i = 0; i < I.length; i++) idx[i0 + i] = I[i] + v0; v0 += x.h.n; i0 += I.length; });
      nombres.forEach(nm => gm.setAttribute(nm, new T.BufferAttribute(at[nm], r.tam[nm], !!r.nor[nm]))); gm.setIndex(new T.BufferAttribute(idx, 1)); gm.computeBoundingSphere();
      if (op.margen && gm.boundingSphere) gm.boundingSphere.radius += op.margen; r.mf.geometry = gm; };
    unidades.forEach(U => { if (!U) return; U.updateMatrixWorld(true); const inv = new T.Matrix4().copy(U.matrixWorld).invert(), por = new Map();
      const recorre = n => { if (n !== U && op.excluye && op.excluye(n)) return; if (n !== U && !n.visible) return; if (n !== U && (n.isInstancedMesh || n.isSkinnedMesh || n.isBone || n.isPoints || n.isLine || n.isSprite)) return;
        if (n !== U && n.isMesh && pasa(n, U, inv)) { const m = n.material, g = n.geometry, conCol = !!(op.color && m.color && !m.vertexColors && !g.attributes.color && !m.transparent && (m.type === 'MeshMatcapMaterial' || (m.type === 'MeshBasicMaterial' && !m.map)));
          const at = Object.keys(g.attributes).sort().map(a => a + g.attributes[a].itemSize + (g.attributes[a].normalized ? 'n' : '')).join(',');
          const k = (conCol ? 'C|' + m.type + '|' + (m.matcap ? m.matcap.uuid : '') + '|' + (m.map ? m.map.uuid : '') + '|' + m.side + '|' + m.transparent + '|' + m.opacity : m.uuid) + '|' + n.frustumCulled + '|' + at + '|' + n.renderOrder + (op.clave ? '|' + op.clave(n, U, inv) : '');
          if (!por.has(k)) por.set(k, { conCol, L: [] }); por.get(k).L.push(n); }
        if (n.isMesh && n !== U) return; for (let i = 0; i < n.children.length; i++) recorre(n.children[i]); };
      recorre(U);
      por.forEach(({ conCol, L }) => { if (L.length < min) return; const g0 = L[0].geometry, nombres = Object.keys(g0.attributes), tam = {}, nor = {};
        nombres.forEach(nm => { tam[nm] = g0.attributes[nm].itemSize; nor[nm] = g0.attributes[nm].normalized; }); if (conCol) { tam.color = 3; nor.color = false; }
        const f = L.map(o => { const ch = []; for (let p = o; p && p !== U; p = p.parent) ch.push({ o: p, pa: p.parent, p: p.position.clone(), q: p.quaternion.clone(), s: p.scale.clone(), vis: p.visible });
          return { o, m: o.material, c: o.material.color ? o.material.color.getHex() : 0, ch, h: hornea(o, inv, nombres, conCol), fuera: false }; });
        const mf = new T.Mesh(new T.BufferGeometry(), conCol ? matColor(L[0].material) : L[0].material); mf.name = 'fusQ'; mf.frustumCulled = L[0].frustumCulled; mf.renderOrder = L[0].renderOrder; mf.userData.fusQ = 1;
        const r = { U, mf, f, tam, nor, conCol, on: true, fuera: 0 }; arma(r); U.add(mf); if (op.auto) { let k = 0; mf.onBeforeRender = () => { if (++k % 15 === 0) api.guarda(1); }; } L.forEach(o => { o.visible = false; }); f.forEach(x => { x.ch[0].vis = false; }); REC.push(r); }); });
    let cu = 0;
    const malo = (r, x) => { if (x.o.material !== x.m) return 'material'; if (r.conCol && x.m.color.getHex() !== x.c) return 'color';
      for (let k = 0; k < x.ch.length; k++) { const c = x.ch[k], o = c.o; if (o.parent !== c.pa) return 'padre'; if (o.visible !== c.vis) return 'visible'; if (!o.position.equals(c.p) || !o.quaternion.equals(c.q) || !o.scale.equals(c.s)) return 'mueve'; } return ''; };
    const saca = x => { x.fuera = true; if (x.o.parent === x.ch[0].pa && !x.o.visible) x.o.visible = true; };
    const api = { REC, n: () => [REC.filter(r => r.on).length, REC.reduce((s, r) => s + (r.on ? r.f.filter(x => !x.fuera).length : 0), 0)],
      guarda(cada) { if (++cu % (cada || 15)) return;
        for (let i = 0; i < REC.length; i++) { const r = REC[i]; if (!r.on) continue; if (r.mf.parent !== r.U) { r.on = false; r.f.forEach(x => { if (!x.fuera) saca(x); }); continue; }
          let cambia = 0; for (let j = 0; j < r.f.length; j++) { const x = r.f[j]; if (x.fuera) continue; const w = malo(r, x); if (w) { x.why = w; saca(x); cambia++; r.fuera++; } } if (cambia) arma(r); } },   /* la que se mueve sale sola; las demás siguen fundidas */
      deshaz() { REC.forEach(r => { if (!r.on) return; r.on = false; r.f.forEach(x => { if (!x.fuera) saca(x); }); if (r.mf.parent) r.mf.parent.remove(r.mf); if (r.mf.geometry) r.mf.geometry.dispose(); }); matsColor.forEach(m => m.dispose()); } };
    return api; }

  /* ---------- se cuelga de ORMUNDOS.monta (la envoltura de fuera): decide el modo antes de montar nada ---------- */
  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => { op = op || {}; const g = !!op.gafas || ORQ.detecta(op.R); ORQ.gafas = g; ORQ.nivel = g ? 'gafas' : 'alto'; op.gafas = g;
    if (g && op.R && op.R.xr && op.R.xr.isPresenting && op.R.xr.setFoveation) try { op.R.xr.setFoveation(1); } catch (e) {}   /* menos píxeles en los bordes de cada ojo, donde no se nota */
    const V = montaAntes(id, S, op); if (!g || !V || !V.avanza) return V;
    /* en gafas, lo transparente de doble cara se pinta en UNA pasada (three lo parte en dos: caras de atrás y de delante); se repasa de vez en cuando
       porque el viaje siembra cosas nuevas mientras avanza. Fuera de gafas no se toca nada. */
    const vistos = new WeakSet(); let k = 0; const unaPasada = () => S.traverse(o => { const ms = o.material; if (!ms) return; (Array.isArray(ms) ? ms : [ms]).forEach(m => {
      if (vistos.has(m)) return; vistos.add(m); if (m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass) m.forceSinglePass = true; }); });
    const av = V.avanza; V.avanza = function () { if (k++ % 120 === 1) try { unaPasada(); } catch (e) {} return av.apply(this, arguments); };
    return V; };
  window.ORQ = ORQ;
})();
