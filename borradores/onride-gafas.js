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
  const VER = '53.59';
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

  /* ---------- RECORTE POR VISTA en gafas (fase 2) ----------
     Muchos viajes ponen frustumCulled = false a casi todo (sobre todo a las InstancedMesh, cuya esfera en three r149 es la de UNA pieza y no la de todas las copias),
     así que se dibuja también lo que queda a la espalda. ORQ.recorta(raiz, op) → { tic(), deshaz(), n() }: en gafas, las mallas fijas de `raiz` que no se recortaban
     pasan a recortarse contra la vista con una esfera CORRECTA (la unión de todas las copias en las instanciadas, rehecha si cambian sus matrices o su número) y un margen
     para lo que el sombreador mueve (viento, olas). No toca `visible` (lo sigue mandando el viaje). tic() repasa cada `cada` fotogramas lo que se siembra después.
     No entran: esqueletos, puntos, líneas, sprites, geometrías instanciadas a mano (halos, fuego: su posición va en atributos), lo que se pinta antes que nada
     (renderOrder < 0: cielos) ni lo enorme (radio > op.maxR, 700 m). op: { excluye(o) → true no entra (ni su rama), margen (m, 2), cada (90) }. */
  let FRQ = false;
  const parcheFrustum = () => { if (FRQ || !window.THREE) return; FRQ = true; const T = THREE, F = T.Frustum.prototype, orig = F.intersectsObject, s = new T.Sphere();
    F.intersectsObject = function (o) { const q = o.userData && o.userData.esQ; if (!q) return orig.call(this, o);
      if (o.isInstancedMesh) { if (q.v !== o.instanceMatrix.version || q.n !== o.count || q.g !== o.geometry) esferaInst(o, q); if (!q.ok) return true; s.copy(q.s); }
      else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); s.copy(g.boundingSphere); s.radius += q.m + s.radius * .08; }
      s.applyMatrix4(o.matrixWorld); return this.intersectsSphere(s); }; };
  const esferaInst = (o, q) => { const T = THREE, g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere, m = new T.Matrix4(), c = new T.Vector3(), B = new T.Box3();
    q.v = o.instanceMatrix.version; q.n = o.count; q.g = g; q.ok = false; if (!bs || !o.count) { q.s = new T.Sphere(new T.Vector3(), 0); q.ok = !o.count; return; }
    const cs = [], rs = []; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); c.copy(bs.center).applyMatrix4(m); const r = bs.radius * m.getMaxScaleOnAxis(); cs.push(c.x, c.y, c.z); rs.push(r); B.expandByPoint(c); }
    const ce = B.getCenter(new T.Vector3()); let R = 0; for (let i = 0; i < rs.length; i++) R = Math.max(R, Math.hypot(cs[i * 3] - ce.x, cs[i * 3 + 1] - ce.y, cs[i * 3 + 2] - ce.z) + rs[i]);
    q.s = new T.Sphere(ce, R + q.m + bs.radius * .08); q.ok = isFinite(R); };
  /* ORQ.aligera(raiz, op) → Promise<[geometrías, antes, después]>: en gafas, las geometrías pesadas de `raiz` con menos triángulos (ORQ.simplifica, cada geometría UNA vez para
     todas sus mallas e instancias; respeta las costuras de textura y color). Como en WILD WATERS (fase 1): instanciadas de ≥ minI (600) tri a ratioI (0,5, error 2 %),
     sueltas de ≥ minM (4 000) a ratioM (0,45, error 1 %); también las instanciadas cuyas copias juntas pasan de minTI (8 000) tri (cajas de muchos tramos: el error
     relativo deja quietas las formas y las uv lineales). No entran: esqueletos, transparentes, geometrías instanciadas a mano ni las que llevan atributos que no
     sean posición, normal, uv, uv2, color (o los de op.atributos; op.todos: cualquiera, los vértices no cambian, solo se quitan triángulos), ni lo que diga op.excluye(o). Fuera de gafas no hace nada. */
  ORQ.aligera = async (raiz, op) => { op = op || {}; if (!ORQ.gafas || !raiz) return [0, 0, 0]; const ok = await ORQ.simplificador(op.raiz); if (!ok) return [0, 0, 0];
    const OKS = Object.assign({ position: 1, normal: 1, uv: 1, uv2: 1, color: 1 }, op.atributos || {}), hechas = new Set(); let a0 = 0, a1 = 0, nG = 0;
    const ver = o => { if (o !== raiz && op.excluye && op.excluye(o)) return; for (let i = 0; i < o.children.length; i++) ver(o.children[i]);
      if (!o.isMesh || o.isSkinnedMesh || !o.geometry || hechas.has(o.geometry)) return; const g = o.geometry, m = o.material; if (Array.isArray(m) || !m || m.transparent || !g.index || (g.isInstancedBufferGeometry && !o.isInstancedMesh)) return;
      if ((g.groups && g.groups.length) || g.drawRange.start || g.drawRange.count !== Infinity || g.userData.ini) return;   /* tramos por grupos o por rango (raíles, mechas): sus índices los usa el viaje */
      if (!op.todos) for (const k in g.attributes) if (!OKS[k]) return; if (g.morphAttributes && Object.keys(g.morphAttributes).length) return; const n = g.index.count / 3; if (o.isInstancedMesh ? n < (op.minI || 600) && n * o.count < (op.minTI || 8000) : n < (op.minM || 4000)) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); const esc = o.getWorldScale(new THREE.Vector3()), rW = (g.boundingSphere ? g.boundingSphere.radius : 1) * Math.max(esc.x, esc.y, esc.z) || 1;
      /* el error de meshoptimizer es relativo al tamaño de la pieza: en las grandes (relieve, tiras a lo largo de la vía) se limita a op.errAbs metros (6 cm) */
      hechas.add(g); const r = ORQ.simplifica(g, o.isInstancedMesh ? (op.ratioI || .5) : (op.ratioM || .45), Math.min(o.isInstancedMesh ? (op.errI || .02) : (op.errM || .01), (op.errAbs || .06) / rW)); if (r) { a0 += r[0]; a1 += r[1]; nG++; } };
    ver(raiz); return [nG, Math.round(a0), Math.round(a1)]; };
  /* ORQ.unePiel(raiz) → nº de llamadas ahorradas: en gafas, las mallas con esqueleto de un modelo (p. ej. los de Quaternius: una pieza por color, 5-7 llamadas por
     personaje o pez) se juntan en UNA SkinnedMesh con el color de cada material horneado en el color de vértice. Solo si todas comparten esqueleto, padre y bindMatrix,
     sus materiales son del mismo tipo, sin texturas, opacos y sin morph. Mismo esqueleto: la animación (AnimationMixer sobre los huesos) sigue igual. */
  ORQ.unePiel = raiz => { if (!ORQ.gafas || !raiz) return 0; const T = THREE, L = []; raiz.traverse(o => { if (o.isSkinnedMesh) L.push(o); }); if (L.length < 2) return 0;
    const a = L[0], sk = a.skeleton; for (const o of L) { const m = o.material; if (o.skeleton !== sk && !(o.skeleton && o.skeleton.bones.length === sk.bones.length && o.skeleton.bones.every((b, i) => b === sk.bones[i]))) return 0;
      if (o.parent !== a.parent || !o.bindMatrix.equals(a.bindMatrix) || !o.matrix.equals(a.matrix) || Array.isArray(m) || !m || m.type !== a.material.type || m.map || m.transparent || m.vertexColors || !m.color) return 0;
      const g = o.geometry; if (!g.attributes.skinIndex || !g.attributes.skinWeight || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return 0; }
    const NOM = ['position', 'normal', 'skinIndex', 'skinWeight']; let nv = 0, ni = 0; L.forEach(o => { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; });
    const at = { position: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), skinIndex: new Uint16Array(nv * 4), skinWeight: new Float32Array(nv * 4), color: new Float32Array(nv * 3) }, idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let v0 = 0, i0 = 0; L.forEach(o => { const g = o.geometry, n = g.attributes.position.count, c = o.material.color;
      NOM.forEach(nm => { const A = g.attributes[nm], sz = nm === 'skinIndex' || nm === 'skinWeight' ? 4 : 3; if (!A) return; const G4 = [A.getX, A.getY, A.getZ, A.getW]; for (let i = 0; i < n; i++) for (let k = 0; k < sz; k++) at[nm][(v0 + i) * sz + k] = G4[k].call(A, i); });   /* getX… deshacen la cuantización (KHR_mesh_quantization) */
      for (let i = 0; i < n; i++) { at.color[(v0 + i) * 3] = c.r; at.color[(v0 + i) * 3 + 1] = c.g; at.color[(v0 + i) * 3 + 2] = c.b; }
      const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) idx[i0 + i] = ix.getX(i) + v0; else for (let i = 0; i < n; i++) idx[i0 + i] = i + v0; v0 += n; i0 += ix ? ix.count : n; });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(at.position, 3)); g.setAttribute('normal', new T.BufferAttribute(at.normal, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(at.skinIndex, 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(at.skinWeight, 4)); g.setAttribute('color', new T.BufferAttribute(at.color, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeBoundingSphere();
    const m = a.material.clone(); m.color.setRGB(1, 1, 1); m.vertexColors = true; m.needsUpdate = true; const s = new T.SkinnedMesh(g, m); s.name = 'pielQ'; s.position.copy(a.position); s.quaternion.copy(a.quaternion); s.scale.copy(a.scale);
    s.frustumCulled = a.frustumCulled; s.renderOrder = a.renderOrder; s.castShadow = a.castShadow; s.bind(sk, a.bindMatrix); a.parent.add(s); L.forEach(o => { o.visible = false; o.parent.remove(o); }); s.userData.pielQ = { g, m };
    return L.length - 1; };
  /* ORQ.aligeraPiel(raiz, ratio, error) → Promise: en gafas, las mallas con esqueleto de ≥ 4 000 tri (p. ej. Mevi, 24 k, siempre a tu lado) con menos triángulos.
     Solo se quitan triángulos: huesos, pesos, morph y texturas siguen igual. */
  ORQ.aligeraPiel = async (raiz, ratio, error, rz) => { if (!ORQ.gafas || !raiz) return 0; if (!(await ORQ.simplificador(rz))) return 0; let n = 0;
    raiz.traverse(o => { if (o.isSkinnedMesh && o.geometry && o.geometry.index && o.geometry.index.count / 3 >= 4000 && ORQ.simplifica(o.geometry, ratio || .5, error || .008)) n++; }); return n; };
  /* ORQ.fundeGrupos(raiz, op) → api de funde: en gafas, cada grupo hijo directo de `raiz` (una casa, una isla, un avión, un racimo…) es una UNIDAD y sus mallas fijas y opacas
     que comparten material se juntan en una (con la guardia de ORQ.funde: lo que se mueve, cambia o se apaga sale solo). op: { excluye(nodo), maxTri (6 000: lo que pase de ahí
     se deja suelto para que se siga recortando por vista), min (2) }. Las unidades con menos de 3 mallas no se tocan. */
  ORQ.fundeGrupos = (raiz, op) => { op = op || {}; if (!ORQ.gafas || !raiz) return null; const U = [];
    raiz.children.forEach(g => { if (g.isMesh || !g.children.length || (op.excluye && op.excluye(g))) return; let n = 0; g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) n++; }); if (n >= 3) U.push(g); });
    if (!U.length) return null; return funde(U, { auto: true, min: op.min || 2, maxTri: op.maxTri || 6000, excluye: op.excluye, elegible: o => !o.material.transparent && o.material.depthTest !== false && o.renderOrder >= 0 }); };
  ORQ.recorta = (raiz, op) => { op = op || {}; const ya = new WeakSet(), L = [], maxR = op.maxR || 700, m = op.margen === undefined ? 2 : op.margen, cada = op.cada || 90; let k = 0;
    if (!ORQ.gafas || !raiz) return { tic() {}, deshaz() {}, n: () => 0 }; parcheFrustum();
    const apto = o => { if (!o.isMesh || o.isSkinnedMesh || o.frustumCulled || o.renderOrder < 0) return false; const g = o.geometry; if (!g || !g.attributes || !g.attributes.position) return false;
      if (g.isInstancedBufferGeometry && !o.isInstancedMesh) return false; if (g.morphAttributes && Object.keys(g.morphAttributes).length) return false;
      if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingSphere || !isFinite(g.boundingSphere.radius)) return false; if (!o.isInstancedMesh && g.boundingSphere.radius > maxR) return false; return true; };
    const repasa = () => { const ver = n => { if (n !== raiz && op.excluye && op.excluye(n)) return; if (!ya.has(n)) { ya.add(n);
        if (apto(n)) { const q = { m, v: -1 }; if (n.isInstancedMesh) { esferaInst(n, q); if (!q.ok || q.s.radius > maxR) q.no = 1; } if (!q.no) { n.userData.esQ = q; n.frustumCulled = true; L.push(n); } } }
      for (let i = 0; i < n.children.length; i++) ver(n.children[i]); }; ver(raiz); };
    repasa();
    /* op.aligera: lo que nace tarde (p. ej. conejos de la granja por instancias, montados al acercarse) también se aligera: ORQ.aligera en cada repaso (cada geometría UNA vez) */
    let ocu = 0; const tarde = () => { if (ocu || !op.aligera) return; ocu = 1; ORQ.aligera(raiz, op.aligera).then(r => { ocu = 0; if (r[0] && window.ORDEBUG) console.log('ORQ · aligera tardía', r); }, () => { ocu = 0; }); };
    return { tic() { if (++k % cada === 0) { repasa(); tarde(); } }, n: () => L.length,
      deshaz() { L.forEach(o => { delete o.userData.esQ; o.frustumCulled = false; }); L.length = 0; } }; };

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
      por.forEach(({ conCol, L }) => { if (L.length < min) return; if (op.maxTri && L.reduce((t, o) => t + (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3, 0) > op.maxTri) return;   /* fase 2: op.maxTri, no juntar lo que dejaría de recortarse siendo pesado */ const g0 = L[0].geometry, nombres = Object.keys(g0.attributes), tam = {}, nor = {};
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
