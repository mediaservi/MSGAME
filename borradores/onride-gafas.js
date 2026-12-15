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
  const VER = '53.74';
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
    const ver = o => { if (o !== raiz && op.excluye && op.excluye(o)) return; if (o.userData.noAligeraQ) return; for (let i = 0; i < o.children.length; i++) ver(o.children[i]);
      if (!o.isMesh || o.isSkinnedMesh || !o.geometry || hechas.has(o.geometry)) return;   /* fase 3 (norma 15-12): lo marcado noAligeraQ (la estación) no entra; lo fundido (fusQ: piezas pequeñas juntas) con el error real limitado a 2 cm para no facetarlas */ const g = o.geometry, m = o.material; if (Array.isArray(m) || !m || m.transparent || !g.index || (g.isInstancedBufferGeometry && !o.isInstancedMesh)) return;
      if ((g.groups && g.groups.length) || g.drawRange.start || g.drawRange.count !== Infinity || g.userData.ini) return;   /* tramos por grupos o por rango (raíles, mechas): sus índices los usa el viaje */
      if (!op.todos) for (const k in g.attributes) if (!OKS[k]) return; if (g.morphAttributes && Object.keys(g.morphAttributes).length) return; const n = g.index.count / 3; if (o.isInstancedMesh ? n < (op.minI || 600) && n * o.count < (op.minTI || 8000) : n < (op.minM || 4000)) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); const esc = o.getWorldScale(new THREE.Vector3()), rW = (g.boundingSphere ? g.boundingSphere.radius : 1) * Math.max(esc.x, esc.y, esc.z) || 1;
      /* el error de meshoptimizer es relativo al tamaño de la pieza: en las grandes (relieve, tiras a lo largo de la vía) se limita a op.errAbs metros (6 cm) */
      hechas.add(g); const r = ORQ.simplifica(g, o.isInstancedMesh ? (op.ratioI || .5) : (op.ratioM || .45), Math.min(o.isInstancedMesh ? (op.errI || .02) : (op.errM || .01), (o.userData.fusQ ? Math.min(.02, op.errAbs || .06) : (op.errAbs || .06)) / rW)); if (r) { a0 += r[0]; a1 += r[1]; nG++; } };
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
    if (!U.length) return null; return funde(U, { auto: true, color: !!op.color, min: op.min || 2, maxTri: op.maxTri || 6000, excluye: op.excluye, elegible: o => !o.material.transparent && o.material.depthTest !== false && o.renderOrder >= 0 }); };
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

  /* ---------- LOD POR DISTANCIA (fase 3 · norma de calidad 15-12: nada facetado de cerca) ----------
     En vez de quitar triángulos para siempre, cada malla pesada guarda VERSIONES por tramos de distancia a la cámara que comparten TODOS sus atributos (posición, normales
     suaves, uv, piel, color…): solo cambia la lista de triángulos (meshoptimizer, error acotado). De cerca se ve el modelo completo; de lejos, el ligero, con la misma textura,
     las mismas normales y el mismo esqueleto (no se desdibujan caras ni costuras). Fuera de gafas no hace nada.
     ORQ.geoLigera(g, ratio, error) → geometría nueva con los MISMOS atributos y menos triángulos (o g si no compensa). Necesita ORQ.simplificador() resuelto.
     ORQ.lodDist(raiz, op) → { tic(), deshaz(), n() }: op.piel (tramos de las mallas con esqueleto, p. ej. [[5, 1], [12, .5], [1e9, .25]] = completo hasta 5 m, mitad hasta 12 m,
       un cuarto más allá), op.fijo (tramos de las mallas fijas, por defecto [[22, 1], [1e9, .4]]; null = no se tocan), op.minTri (1 500), op.excluye(o), op.cada (6 fotogramas).
       La distancia es desde la cámara (ORQ.cam) al borde de la esfera de la pieza. Las fundidas (fusQ), instanciadas, transparentes y calcas no entran. Lo que nace tarde se
       repasa cada 90 fotogramas. Se pasa sola en cada fotograma del viaje (V.avanza).
     ORQ.lodInst(im, op) → { tic(), deshaz() }: para una InstancedMesh con muchas copias pequeñas repartidas (piedras, flores): las copias a menos de op.cerca (18 m) se pintan con
       su geometría completa; las de op.cerca a op.max (160 m), con una versión ligera (op.ratio .35) en una segunda InstancedMesh; más allá, ninguna. Dos llamadas como mucho. */
  const TICS = []; ORQ.cam = null; ORQ.TICS = TICS;
  const posPlano = g => { const P = g.attributes.position; if (P.array instanceof Float32Array && !P.isInterleavedBufferAttribute && !P.normalized && P.itemSize === 3) return P.array;
    const a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { a[i * 3] = P.getX(i); a[i * 3 + 1] = P.getY(i); a[i * 3 + 2] = P.getZ(i); } return a; };
  /* fase 3 · ORQ.hornea(lista) → una BufferGeometry con las piezas fijas [{ g, m, c }] (geometría, matriz y color opcional de la copia) ya colocadas: lo que se pintaba
     como N copias por instancias de varias geometrías con el mismo material pasa a una sola malla (mismas mallas, UV y normales; el color de copia va al color de vértice).
     null si no casan los atributos. */
  ORQ.hornea = lista => { const T = THREE; if (!lista || !lista.length) return null; const g0 = lista[0].g, nom = g => Object.keys(g.attributes).filter(k => k !== 'color').sort(), nombres = nom(g0), v = new T.Vector3(), nM = new T.Matrix3();
    if (lista.some(x => nom(x.g).join() !== nombres.join() || nombres.some(nm => x.g.attributes[nm].itemSize !== g0.attributes[nm].itemSize || x.g.attributes[nm].isInterleavedBufferAttribute) || (x.g.morphAttributes && Object.keys(x.g.morphAttributes).length))) return null;
    const conC = lista.some(x => x.c || x.g.attributes.color); let nv = 0, ni = 0; lista.forEach(x => { nv += x.g.attributes.position.count; ni += x.g.index ? x.g.index.count : x.g.attributes.position.count; });
    const A = {}; nombres.forEach(nm => { A[nm] = new Float32Array(nv * g0.attributes[nm].itemSize); }); if (conC) A.color = new Float32Array(nv * 3); const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v0 = 0, i0 = 0;
    lista.forEach(({ g, m, c }) => { const n = g.attributes.position.count; nM.getNormalMatrix(m); nombres.forEach(nm => { const a = g.attributes[nm], sz = a.itemSize, d = A[nm];
        if (nm === 'position') for (let i = 0; i < n; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m); d.set([v.x, v.y, v.z], (v0 + i) * 3); }
        else if (nm === 'normal') for (let i = 0; i < n; i++) { v.fromBufferAttribute(a, i).applyMatrix3(nM).normalize(); d.set([v.x, v.y, v.z], (v0 + i) * 3); }
        else { const gx = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < n; i++) for (let k = 0; k < sz; k++) d[(v0 + i) * sz + k] = a[gx[k]](i); } });
      if (conC) { const gc = g.attributes.color, d = A.color, r = c ? c.r : 1, gg = c ? c.g : 1, b = c ? c.b : 1; for (let i = 0; i < n; i++) { d[(v0 + i) * 3] = r * (gc ? gc.getX(i) : 1); d[(v0 + i) * 3 + 1] = gg * (gc ? gc.getY(i) : 1); d[(v0 + i) * 3 + 2] = b * (gc ? gc.getZ(i) : 1); } }
      const ix = g.index; if (ix) for (let i = 0; i < ix.count; i++) I[i0 + i] = ix.getX(i) + v0; else for (let i = 0; i < n; i++) I[i0 + i] = i + v0; v0 += n; i0 += ix ? ix.count : n; });
    const h = new T.BufferGeometry(); for (const nm in A) h.setAttribute(nm, new T.BufferAttribute(A[nm], nm === 'color' ? 3 : g0.attributes[nm].itemSize)); h.setIndex(new T.BufferAttribute(I, 1)); h.computeBoundingSphere(); h.computeBoundingBox(); return h; };
  /* fase 3 · ORQ.horneaInst(raiz, op) → { tic, deshaz }: en gafas, las mallas por instancias QUIETAS (su instanceMatrix no cambia entre dos repasos) que cuelgan del mismo padre
     y comparten material se hornean en UNA malla (ORQ.hornea). Si alguna se mueve después, se deshace ese horneado y vuelven las originales. op: { maxTri (60 000), excluye(o) }.
     Las de ShaderMaterial (bola, nubes…) no se tocan. */
  ORQ.horneaInst = (raiz, op) => { op = op || {}; const api = { tic() {}, deshaz() {}, H: [] }; if (!ORQ.gafas || !raiz || !ORQ.hornea) return api; const T = THREE, visto = new Map(), hecho = new WeakSet(), maxTri = op.maxTri || 60000, M = new T.Matrix4(), C = new T.Color(); let k = 0;
    const triDe = o => (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * o.count;
    const repasa = () => { const por = new Map(); let nuevo = 0;
      raiz.traverse(o => { if (!o.isInstancedMesh || hecho.has(o) || no.has(o) || !o.visible || !(o.layers.mask & 1) || o.material.isShaderMaterial || Array.isArray(o.material) || o.material.transparent || o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || o.userData.fusQ || /Q(-lejos)?$/.test(o.name) || (op.excluye && op.excluye(o))) return;
        const v = o.instanceMatrix.version + '|' + o.count + '|' + (o.instanceColor ? o.instanceColor.version : '-'), a = visto.get(o); visto.set(o, v); if (a !== v || !o.count) return;
        const kk = o.parent.uuid + '|' + o.material.uuid; if (!por.has(kk)) por.set(kk, []); por.get(kk).push(o); });
      por.forEach(L => { if (L.length < 2) return; L.sort((a, b) => triDe(a) - triDe(b)); let t = 0; const Lm = L.filter(o => (t += triDe(o)) <= maxTri); if (Lm.length < 2) return; const lista = [];
        Lm.forEach(o => { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); lista.push({ g: o.geometry, m: M.clone(), c: o.instanceColor ? (o.getColorAt(i, C), C.clone()) : null }); } });
        const h = ORQ.hornea(lista); if (!h) return; let mat = Lm[0].material; const conC = !!h.attributes.color; if (conC && !mat.vertexColors) { mat = mat.clone(); mat.vertexColors = true; mat.needsUpdate = true; }
        const mf = new T.Mesh(h, mat); mf.name = 'hornoQ'; mf.renderOrder = Lm[0].renderOrder; mf.castShadow = Lm[0].castShadow; mf.receiveShadow = Lm[0].receiveShadow; Lm[0].parent.add(mf);
        Lm.forEach(o => { hecho.add(o); o.visible = false; }); api.H.push({ mf, L: Lm, v: Lm.map(o => visto.get(o)), mc: mat !== Lm[0].material ? mat : null }); nuevo = 1; }); if (nuevo) TICS.forEach(t => { if (t.repasa) try { t.repasa(); } catch (e) {} }); };
    const no = new WeakSet(), quita = r => { r.L.forEach(o => { o.visible = true; hecho.delete(o); }); if (r.mf.parent) r.mf.parent.remove(r.mf); r.mf.geometry.dispose(); if (r.mc) r.mc.dispose(); };
    api.tic = () => { ++k; if (k % 10 === 0) for (let i = api.H.length - 1; i >= 0; i--) { const r = api.H[i]; if (r.L.some(o => o.visible)) { r.L.forEach(o => no.add(o)); quita(r); api.H.splice(i, 1); } }   /* alguien la vuelve a encender por su cuenta: se deshace y no se repite */
      if (k % 150 && k !== 20 && k !== 45) return; for (let i = api.H.length - 1; i >= 0; i--) { const r = api.H[i]; if (r.L.some((o, j) => o.instanceMatrix.version + '|' + o.count + '|' + (o.instanceColor ? o.instanceColor.version : '-') !== r.v[j] || !o.parent)) { quita(r); api.H.splice(i, 1); } } repasa(); };
    api.deshaz = () => { api.H.forEach(quita); api.H.length = 0; const j = TICS.indexOf(api); if (j >= 0) TICS.splice(j, 1); }; TICS.push(api); return api; };
  ORQ.geoLigera = (g, ratio, error) => { const MS = window.MeshoptSimplifier; if (!MS || !g || !g.index || !g.attributes.position) return g; const ix = g.index, n0 = ix.count; if (n0 < 90) return g;
    try { const I = ix.array instanceof Uint32Array ? ix.array : Uint32Array.from(ix.array), r = MS.simplify(I, posPlano(g), 3, Math.max(3, Math.floor(n0 * ratio / 3) * 3), error || .01, []), J = r[0];
      if (!J || J.length >= n0 * .85) return g; const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
      if (g.morphAttributes) for (const k in g.morphAttributes) h.morphAttributes[k] = g.morphAttributes[k]; h.morphTargetsRelative = g.morphTargetsRelative;
      h.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(J) : new Uint16Array(J), 1)); if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox();
      h.boundingSphere = g.boundingSphere.clone(); h.boundingBox = g.boundingBox.clone(); h.userData.lodQ = 1; h.name = g.name; return h; } catch (e) { console.warn('ORQ · geoLigera', e); return g; } };
  const vC = () => ORQ.cam && ORQ.cam.matrixWorld ? (ORQ._vc || (ORQ._vc = new THREE.Vector3())).setFromMatrixPosition(ORQ.cam.matrixWorld) : null;
  ORQ.lodDist = (raiz, op) => { op = op || {}; const api = { tic() {}, deshaz() {}, n: () => 0 }; if (!ORQ.gafas || !raiz) return api;
    const TP = op.piel || [[5, 1], [12, .5], [1e9, .25]], TF = op.fijo === undefined ? [[22, 1], [1e9, .4]] : op.fijo, minTri = op.minTri || 1500, cada = op.cada || 6;
    const L = [], ya = new WeakSet(), cache = new Map(), s = new THREE.Sphere(); let listo = false, k = 0, vivo = true;
    const vers = (g, T, err) => { let v = cache.get(g); if (!v) { v = T.map(([d, r]) => r >= .999 ? g : ORQ.geoLigera(g, r, err)); cache.set(g, v); } return v; };
    const repasa = () => { const ver = o => { if (o !== raiz && ((op.excluye && op.excluye(o)) || o.userData.noAligeraQ)) return; if (!ya.has(o)) { ya.add(o);
        if (o.isMesh && !o.isInstancedMesh && !o.userData.fusQ && !o.userData.dec && (o.layers.mask & 1) && o.geometry && o.geometry.index && !o.geometry.userData.lodQ && !(o.geometry.drawRange.start || o.geometry.drawRange.count !== Infinity) && !(o.geometry.groups && o.geometry.groups.length) && !Array.isArray(o.material) && o.material && !o.material.transparent && o.geometry.index.count / 3 >= minTri) {
          const T = o.isSkinnedMesh ? TP : TF; if (T) { const g0 = o.geometry; if (!g0.boundingSphere) g0.computeBoundingSphere(); const ew = o.getWorldScale(s.center.clone()), rW = (g0.boundingSphere ? g0.boundingSphere.radius : 1) * Math.max(ew.x, ew.y, ew.z) || 1, v = vers(g0, T, Math.min(o.isSkinnedMesh ? .008 : .015, .05 / rW));   /* el error, como mucho 5 cm reales: en las piezas grandes no se facetan las partes pequeñas */ if (v.some(x => x !== g0)) L.push({ o, g0, v, T, k: 0 }); } } }
        for (let i = 0; i < o.children.length; i++) ver(o.children[i]); }; ver(raiz); };
    ORQ.simplificador(op.raiz).then(ok => { if (!ok || !vivo) return; repasa(); listo = true; });
    const cw = new THREE.Vector3();
    api.repasa = () => { if (listo) repasa(); };   /* lo que nace después (p. ej. lo horneado por ORQ.horneaInst) entra en su tramo sin esperar al repaso */
    api.tic = () => { if (!listo || ++k % cada) return; if (k % 90 === 0) repasa(); const c = vC(); if (!c) return;
      for (let i = 0; i < L.length; i++) { const e = L[i], o = e.o; if (o.geometry !== e.v[e.k]) { if (o.geometry !== e.g0) continue; e.k = 0; }   /* el viaje cambió la geometría por su cuenta: no se toca */
        let d; if (o.isSkinnedMesh) { o.getWorldPosition(cw); d = cw.distanceTo(c) - 1; } else { s.copy(e.g0.boundingSphere).applyMatrix4(o.matrixWorld); d = s.center.distanceTo(c) - s.radius; }
        let t = 0; while (t < e.T.length - 1 && d > e.T[t][0]) t++; if (t !== e.k) { e.k = t; o.geometry = e.v[t]; } } };
    api.n = () => L.length; api.deshaz = () => { vivo = false; L.forEach(e => { e.o.geometry = e.g0; }); cache.forEach(v => v.forEach(g => { if (g.userData.lodQ) g.dispose(); })); L.length = 0; const i = TICS.indexOf(api); if (i >= 0) TICS.splice(i, 1); };
    TICS.push(api); return api; };
  ORQ.lodInst = (im, op) => { op = op || {}; const api = { tic() {}, deshaz() {} }; if (!ORQ.gafas || !im || !im.isInstancedMesh) return api;
    const N = im.count, M0 = im.instanceMatrix.array.slice(0, N * 16), C0 = im.instanceColor ? im.instanceColor.array.slice(0, N * 3) : null, cerca = op.cerca || 18, max = op.max || 160, cada = op.cada || 10;
    im.geometry.userData.simpQ = 1;   /* la cercana no la aligera nadie más */ let far = null, k = 0, vivo = true; const inv = new THREE.Matrix4(), lc = new THREE.Vector3();
    ORQ.simplificador(op.raiz).then(ok => { if (!ok || !vivo || !im.parent) return; const gL = ORQ.geoLigera(im.geometry, op.ratio || .35, op.error || .03); gL.userData.simpQ = 1;
      far = new THREE.InstancedMesh(gL, im.material, N); far.name = (im.name || 'inst') + '-lejos'; far.frustumCulled = false; far.renderOrder = im.renderOrder; far.count = 0;
      far.position.copy(im.position); far.quaternion.copy(im.quaternion); far.scale.copy(im.scale); if (C0) { far.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); } im.parent.add(far); });
    api.tic = () => { if (!far || ++k % cada) return; const c = vC(); if (!c) return; im.updateMatrixWorld(); inv.copy(im.matrixWorld).invert(); lc.copy(c).applyMatrix4(inv);
      const A = im.instanceMatrix.array, B = far.instanceMatrix.array, CA = im.instanceColor && im.instanceColor.array, CB = far.instanceColor && far.instanceColor.array, c2 = cerca * cerca, m2 = max * max; let a = 0, b = 0;
      for (let i = 0; i < N; i++) { const o = i * 16, dx = M0[o + 12] - lc.x, dy = M0[o + 13] - lc.y, dz = M0[o + 14] - lc.z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < c2) { A.set(M0.subarray(o, o + 16), a * 16); if (C0 && CA) CA.set(C0.subarray(i * 3, i * 3 + 3), a * 3); a++; } else if (d2 < m2) { B.set(M0.subarray(o, o + 16), b * 16); if (C0 && CB) CB.set(C0.subarray(i * 3, i * 3 + 3), b * 3); b++; } }
      im.count = a; far.count = b; im.instanceMatrix.needsUpdate = far.instanceMatrix.needsUpdate = true; if (C0) { if (im.instanceColor) im.instanceColor.needsUpdate = true; if (far.instanceColor) far.instanceColor.needsUpdate = true; } };
    api.deshaz = () => { vivo = false; if (far) { if (far.parent) far.parent.remove(far); far.geometry.dispose(); far = null; } im.instanceMatrix.array.set(M0); if (C0 && im.instanceColor) im.instanceColor.array.set(C0); im.count = N; im.instanceMatrix.needsUpdate = true; const i = TICS.indexOf(api); if (i >= 0) TICS.splice(i, 1); };
    TICS.push(api); return api; };

  /* ORQ.rebano(raiz, grupos, op) → { tic(), deshaz() }: criaturas hechas de piezas que se mueven (cuerpo, alas, aletas, pinzas: una llamada por pieza y criatura) se pintan
     con UNA InstancedMesh por pieza distinta (misma geometría y material) para todas las criaturas, dos si la pieza es pesada: completa a < op.lejos (22 m) y ligera más lejos.
     Las piezas originales siguen moviéndose igual (las anima el viaje) pero no se pintan (capa 31); en cada fotograma se copian sus matrices (solo las visibles y dentro de la vista).
     El material se copia con el mismo sombreado y los mismos uniformes, añadiendo instanceMatrix a modelMatrix. Fuera de gafas no hace nada. */
  const matInst = new Map();
  const instMat = m => { if (!m.isShaderMaterial) return m; let c = matInst.get(m); if (c) return c; const vs = m.vertexShader, i = vs.lastIndexOf('void main(){'); if (i < 0) return null;
    c = m.clone(); c.uniforms = m.uniforms; c.vertexShader = vs.slice(0, i) + 'void main(){mat4 mMq=modelMatrix;\n#ifdef USE_INSTANCING\nmMq=modelMatrix*instanceMatrix;\n#endif\n' + vs.slice(i + 12).replace(/\bmodelMatrix\b/g, 'mMq'); matInst.set(m, c); return c; };
  ORQ.rebano = (raiz, grupos, op) => { op = op || {}; const api = { tic() {}, deshaz() {} }; if (!ORQ.gafas || !raiz || !grupos || !grupos.length) return api;
    const B = new Map(), lejos = op.lejos || 22, inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), sp = new THREE.Sphere(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), c = new THREE.Vector3(); let n = 0;
    grupos.forEach(g => g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.material || Array.isArray(o.material) || !o.geometry || o.material.transparent) return; const mi = instMat(o.material); if (!mi) return;
      const k = o.geometry.uuid + '|' + o.material.uuid; let b = B.get(k); if (!b) { b = { geo: o.geometry, mat: mi, L: [], im: null, imL: null }; B.set(k, b); } b.L.push({ o, g }); n++; }));
    if (!n) return api;
    B.forEach(b => { if (!b.geo.boundingSphere) b.geo.computeBoundingSphere(); b.im = new THREE.InstancedMesh(b.geo, b.mat, b.L.length); b.im.frustumCulled = false; b.im.count = 0; b.im.name = 'rebanoQ'; raiz.add(b.im); b.L.forEach(x => x.o.layers.set(31)); });
    ORQ.simplificador(op.raiz).then(ok => { if (!ok || !api.vivo) return; B.forEach(b => { if (b.geo.index && b.geo.index.count / 3 >= 1500) { const gL = ORQ.geoLigera(b.geo, op.ratio || .4, .02); if (gL !== b.geo) { b.imL = new THREE.InstancedMesh(gL, b.mat, b.L.length); b.imL.frustumCulled = false; b.imL.count = 0; b.imL.name = 'rebanoQ-lejos'; raiz.add(b.imL); } } }); });
    api.vivo = true; const vis = (o, g) => { for (let p = o.parent; p && p !== raiz; p = p.parent) if (!p.visible) return false; return o.visible; };
    api.tic = () => { const cm = ORQ.cam; raiz.updateMatrixWorld(); inv.copy(raiz.matrixWorld).invert(); if (cm) { cm.updateMatrixWorld(); pm.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse); fr.setFromProjectionMatrix(pm); c.setFromMatrixPosition(cm.matrixWorld); }
      grupos.forEach(g => { if (g.visible && g.parent) g.updateMatrixWorld(true); });
      B.forEach(b => { let a = 0, l = 0; const A = b.im.instanceMatrix.array, AL = b.imL && b.imL.instanceMatrix.array, bs = b.geo.boundingSphere;
        for (let i = 0; i < b.L.length; i++) { const x = b.L[i]; if (!x.g.visible || !vis(x.o, x.g)) continue; sp.copy(bs).applyMatrix4(x.o.matrixWorld); if (cm && !fr.intersectsSphere(sp)) continue;
          rel.multiplyMatrices(inv, x.o.matrixWorld); if (AL && cm && sp.center.distanceTo(c) - sp.radius > lejos) { rel.toArray(AL, l * 16); l++; } else { rel.toArray(A, a * 16); a++; } }
        b.im.count = a; b.im.visible = a > 0; b.im.instanceMatrix.needsUpdate = true; if (b.imL) { b.imL.count = l; b.imL.visible = l > 0; b.imL.instanceMatrix.needsUpdate = true; } }); };
    api.deshaz = () => { api.vivo = false; B.forEach(b => { b.L.forEach(x => x.o.layers.set(0)); [b.im, b.imL].forEach(m => { if (m && m.parent) m.parent.remove(m); }); if (b.imL) b.imL.geometry.dispose(); }); const i = TICS.indexOf(api); if (i >= 0) TICS.splice(i, 1); };
    TICS.push(api); return api; };

  /* ---------- fusión profunda con guardia ---------- */
  function funde(unidades, op) { op = op || {}; const T = THREE, REC = [], min = op.min || 2, mI = new T.Matrix4(), nM = new T.Matrix3(), v = new T.Vector3(), colL = new T.Color();
    const matsColor = new Map();   /* material de color horneado, uno por (tipo, matcap, mapa, lado) */
    const matColor = m => { const k = m.type + '|' + (m.matcap ? m.matcap.uuid : '') + '|' + (m.map ? m.map.uuid : '') + '|' + m.side + '|' + m.roughness + '|' + m.metalness + '|' + (m.emissive ? m.emissive.getHex() : '') + '|' + m.emissiveIntensity + '|' + (m.envMap ? m.envMap.uuid : '') + '|' + m.flatShading; let r = matsColor.get(k); if (!r) { r = m.clone(); r.color.setRGB(1, 1, 1); r.vertexColors = true; r.needsUpdate = true; matsColor.set(k, r); } return r; };
    const pasa = (o, U, inv) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o.children.length || Array.isArray(o.material) || !o.material || o.userData.fusQ) return false;
      if (!(o.layers.mask & 1)) return false;   /* fase 3: lo que está en otra capa (31: lo pintan por instancias lote/rebano) no se pinta: fundirlo lo duplicaba (globos de MEVI SKY) */
      if (o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || o.onAfterRender !== T.Object3D.prototype.onAfterRender) return false;
      const g = o.geometry; if (!g || !g.attributes.position || g.isInstancedBufferGeometry || (g.morphAttributes && Object.keys(g.morphAttributes).length)) return false;
      for (const k in g.attributes) if (g.attributes[k].isInterleavedBufferAttribute) return false; return op.elegible ? op.elegible(o, U, inv) : true; };
    /* cada fuente guarda sus vértices ya colocados en el espacio de la unidad: si una se mueve, sale ella sola y la fundida se rehace con las demás */
    const hornea = (o, inv, nombres, conCol) => { mI.multiplyMatrices(inv, o.matrixWorld); nM.getNormalMatrix(mI); const ga = o.geometry.attributes, n = ga.position.count, A = {};
      nombres.forEach(nm => { const a = ga[nm], sz = a.itemSize, d = A[nm] = new Float32Array(n * sz);
        if (nm === 'position') for (let i = 0; i < n; i++) { v.fromBufferAttribute(a, i).applyMatrix4(mI); d[i * 3] = v.x; d[i * 3 + 1] = v.y; d[i * 3 + 2] = v.z; }
        else if (nm === 'normal') for (let i = 0; i < n; i++) { v.fromBufferAttribute(a, i).applyMatrix3(nM).normalize(); d[i * 3] = v.x; d[i * 3 + 1] = v.y; d[i * 3 + 2] = v.z; }
        else { const gx = ['getX', 'getY', 'getZ', 'getW']; for (let i = 0; i < n; i++) for (let c = 0; c < sz; c++) d[i * sz + c] = a[gx[c]](i); } });   /* fase 3: con getX…getW (ya normalizado): los atributos de 8/16 bits normalizados (aMix del relieve de VULKAN) se copiaban en crudo (0–255) y el suelo salía blanco */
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
        if (n !== U && n.isMesh && pasa(n, U, inv)) { const m = n.material, g = n.geometry, pbr = /^Mesh(Standard|Lambert|Phong)Material$/.test(m.type) && !m.map && !m.emissiveMap && !m.normalMap && !m.roughnessMap && !m.alphaMap && !m.aoMap && !m.lightMap && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && !m.userData.shader /* fase 3: también los de luz sin texturas (solo cambia el color) */,
            conCol = !!(op.color && m.color && !m.vertexColors && !g.attributes.color && !m.transparent && (m.type === 'MeshMatcapMaterial' || (m.type === 'MeshBasicMaterial' && !m.map) || pbr));
          const at = Object.keys(g.attributes).sort().map(a => a + g.attributes[a].itemSize + (g.attributes[a].normalized ? 'n' : '')).join(',');
          const k = (conCol ? 'C|' + m.type + '|' + (m.matcap ? m.matcap.uuid : '') + '|' + (m.map ? m.map.uuid : '') + '|' + m.side + '|' + m.transparent + '|' + m.opacity + (pbr ? '|' + m.roughness + '|' + m.metalness + '|' + (m.emissive ? m.emissive.getHex() : '') + '|' + m.emissiveIntensity + '|' + (m.envMap ? m.envMap.uuid : '') + '|' + m.envMapIntensity + '|' + m.flatShading + '|' + m.fog + '|' + m.toneMapped + '|' + (m.specular ? m.specular.getHex() + '|' + m.shininess : '') : '') : m.uuid) + '|' + n.frustumCulled + '|' + at + '|' + n.renderOrder + (op.clave ? '|' + op.clave(n, U, inv) : '');
          if (!por.has(k)) por.set(k, { conCol, L: [] }); por.get(k).L.push(n); }
        if (n.isMesh && n !== U) return; for (let i = 0; i < n.children.length; i++) recorre(n.children[i]); };
      recorre(U);
      por.forEach(({ conCol, L }) => { if (L.length < min) return; if (op.maxTri && L.reduce((t, o) => t + (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3, 0) > op.maxTri) return;   /* fase 2: op.maxTri, no juntar lo que dejaría de recortarse siendo pesado */ const g0 = L[0].geometry, nombres = Object.keys(g0.attributes), tam = {}, nor = {};
        nombres.forEach(nm => { tam[nm] = g0.attributes[nm].itemSize; nor[nm] = false; }); if (conCol) { tam.color = 3; nor.color = false; }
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
  ORMUNDOS.monta = (id, S, op) => { op = op || {}; const g = !!op.gafas || ORQ.detecta(op.R); ORQ.gafas = g; ORQ.nivel = g ? 'gafas' : 'alto'; op.gafas = g; TICS.length = 0; ORQ.cam = op.cam || null;
    if (g && op.R && op.R.xr && op.R.xr.isPresenting && op.R.xr.setFoveation) try { op.R.xr.setFoveation(1); } catch (e) {}   /* menos píxeles en los bordes de cada ojo, donde no se nota */
    const V = montaAntes(id, S, op); if (!g || !V || !V.avanza) return V;
    /* en gafas, lo transparente de doble cara se pinta en UNA pasada (three lo parte en dos: caras de atrás y de delante); se repasa de vez en cuando
       porque el viaje siembra cosas nuevas mientras avanza. Fuera de gafas no se toca nada. */
    const vistos = new WeakSet(); let k = 0; const unaPasada = () => S.traverse(o => { const ms = o.material; if (!ms) return; (Array.isArray(ms) ? ms : [ms]).forEach(m => {
      if (vistos.has(m)) return; vistos.add(m); if (m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass) m.forceSinglePass = true; }); });
    const av = V.avanza; V.avanza = function () { if (k++ % 120 === 1) try { unaPasada(); } catch (e) {} const r = av.apply(this, arguments);
      for (let i = 0; i < TICS.length; i++) try { TICS[i].tic(); } catch (e) { console.warn('ORQ · lod', e); TICS.splice(i--, 1); }   /* fase 3: LOD por distancia */ return r; };
    return V; };
  window.ORQ = ORQ;
})();
