/* MSGAME · OnRide · RENDIMIENTO COMÚN de los viajes 3D (v47.4) · mediaservi.com · GPL-3.0
   Herramienta común para que todos los viajes quepan en unas Meta Quest 3 (auditoría 08-12: todos pasaban de ~150 llamadas o ~500 k triángulos en algún tramo).
   Presupuesto por fotograma (un ojo; en las gafas cada ojo vuelve a dibujar): ORREND.TOPE = { llamadas: 150, triangulos: 500000 }.

   Lo que hace sola, sin tocar los viajes:
     · Un solo KTX2Loader para todo OnRide (antes cada viaje y cada vehículo creaba el suyo con sus hilos: aviso «Multiple active KTX2 loaders»).
       `new THREE.KTX2Loader()` devuelve siempre el mismo; su dispose() ya no mata los hilos que usa el siguiente.
     · Mide cada fotograma (renderer.info) y guarda el pico de llamadas y de triángulos con el segundo del viaje en que ocurre.
     · Con ?rend=1 en la dirección, un marcador encima del viaje: llamadas y triángulos del fotograma (verde si cabe, rojo si no) y el pico.

   Lo que cada viaje puede usar (ORREND.*), para bajar sus cifras:
     instancia(grupo, {min, sombras})  → junta en InstancedMesh las mallas estáticas que comparten geometría y material (≥ min copias, 4 por defecto).
                                         Devuelve { antes, despues } en llamadas. No toca mallas con esqueleto, morph ni las que se animan por su cuenta (userData.anima).
     lod(cerca, lejos, dist)           → THREE.LOD con dos niveles (lejos puede ser null: desaparece pasada la distancia).
     recorte(raiz, cam, {max, cada})   → oculta los hijos directos de `raiz` cuya esfera queda más lejos que `max` m de la cámara (cada `cada` fotogramas).
                                         Vale con el mundo que se mueve al revés (W.matrix) porque mide en coordenadas de mundo. Devuelve { tic(), quita() }.
     zona(obj, sA, sB, metro)          → visible solo entre los metros sA y sB del recorrido (metro() = metro actual): para interiores (grutas, club, mina).
     informe()                         → { id, pico: {llamadas, triangulos, t}, medio, fotogramas, cabe } del viaje que está sonando.
   Cifras de cada viaje medidas el 08-12 (v47.4): ver fuentes/onride-rendimiento/CIFRAS.md. */
(function () {
  'use strict';
  if (!window.ORMUNDOS) return;
  const TOPE = { llamadas: 150, triangulos: 500000 };
  const HUD = /[?&]rend=1\b/.test(location.search);

  /* ---------- un solo KTX2Loader ---------- */
  let K = null;
  function comparteKTX2(T) { if (!T || T.__ktx2Comun) return; T.__ktx2Comun = 1; let Clase = T.KTX2Loader || null, Unico = null;
    const envuelve = C => { if (!C || C.__unico) return C; const U = function () { if (!K) { K = new C(); const d = K.dispose.bind(K); K.dispose = function () { return this; }; K.__dispose = d; } return K; };
      U.prototype = C.prototype; Object.setPrototypeOf(U, C); U.__unico = 1; return U; };
    try { Object.defineProperty(T, 'KTX2Loader', { configurable: true, enumerable: true, get() { return Unico; }, set(v) { Clase = v; Unico = envuelve(v); } }); if (Clase) Unico = envuelve(Clase); } catch (e) {} }

  /* ---------- medición por fotograma ---------- */
  let ACT = null;   /* { id, R, ctrl, pico, suma, n } */
  function mide() { if (!ACT || !ACT.R || !ACT.R.info) return; const r = ACT.R.info.render; if (!r || !r.calls) return;
    const c = r.calls, tr = r.triangles, t = +(ACT.ctrl && ACT.ctrl.currentTime) || 0; ACT.n++; ACT.suma.llamadas += c; ACT.suma.triangulos += tr;
    if (c > ACT.pico.llamadas) { ACT.pico.llamadas = c; ACT.pico.tl = t; } if (tr > ACT.pico.triangulos) { ACT.pico.triangulos = tr; ACT.pico.tt = t; }
    if (c > TOPE.llamadas || tr > TOPE.triangulos) { const s = Math.floor(t / 5) * 5; ACT.fuera[s] = Math.max(ACT.fuera[s] || 0, c, 0); }
    if (HUD) pintaHUD(c, tr); }
  let hud = null;
  function pintaHUD(c, tr) { if (!hud) { hud = document.createElement('div'); hud.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:99;font:12px/1.35 "Share Tech Mono",monospace;background:#000c;color:#9f9;padding:6px 9px;border-radius:8px;pointer-events:none;white-space:pre'; document.body.appendChild(hud); }
    const ok = c <= TOPE.llamadas && tr <= TOPE.triangulos; hud.style.color = ok ? '#8f8' : '#f77';
    hud.textContent = `${ACT.id}  ${c} llamadas · ${(tr / 1000).toFixed(0)} k tri\npico ${ACT.pico.llamadas} (${ACT.pico.tl.toFixed(0)} s) · ${(ACT.pico.triangulos / 1000).toFixed(0)} k (${ACT.pico.tt.toFixed(0)} s)`; }
  function informe() { if (!ACT) return null; const n = Math.max(1, ACT.n);
    return { id: ACT.id, pico: { llamadas: ACT.pico.llamadas, tLlamadas: +ACT.pico.tl.toFixed(1), triangulos: ACT.pico.triangulos, tTriangulos: +ACT.pico.tt.toFixed(1) },
      medio: { llamadas: Math.round(ACT.suma.llamadas / n), triangulos: Math.round(ACT.suma.triangulos / n) }, fotogramas: ACT.n,
      fuera: Object.keys(ACT.fuera).map(Number).sort((a, b) => a - b), cabe: ACT.pico.llamadas <= TOPE.llamadas && ACT.pico.triangulos <= TOPE.triangulos }; }

  /* ---------- herramientas para los viajes ---------- */
  function instancia(G, o) { o = o || {}; const T = THREE, min = o.min || 4, grupos = new Map(); let antes = 0;
    G.updateMatrixWorld(true); const inv = new T.Matrix4().copy(G.matrixWorld).invert();
    G.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.morphTargetInfluences || (m.userData && m.userData.anima) || Array.isArray(m.material) || !m.visible) return; antes++;
      const k = m.geometry.uuid + '|' + m.material.uuid; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(m); });
    let quitadas = 0;
    grupos.forEach(L => { if (L.length < min) return; const I = new T.InstancedMesh(L[0].geometry, L[0].material, L.length), mm = new T.Matrix4();
      L.forEach((m, i) => { mm.multiplyMatrices(inv, m.matrixWorld); I.setMatrixAt(i, mm); if (m.parent) m.parent.remove(m); });
      I.instanceMatrix.needsUpdate = true; I.castShadow = !!(o.sombras && L[0].castShadow); I.receiveShadow = L[0].receiveShadow; I.frustumCulled = L.length < 64; I.name = 'inst:' + (L[0].name || L[0].geometry.type);
      if (I.computeBoundingSphere) I.computeBoundingSphere(); G.add(I); quitadas += L.length - 1; });
    return { antes, despues: antes - quitadas }; }
  function lod(cerca, lejos, dist) { const L = new THREE.LOD(); L.addLevel(cerca, 0); L.addLevel(lejos || new THREE.Object3D(), dist || 60); return L; }
  function recorte(raiz, cam, o) { o = o || {}; const T = THREE, max = o.max || 250, cada = o.cada || 8, esf = new Map(), pc = new T.Vector3(), pw = new T.Vector3(); let k = 0;
    const radio = h => { if (esf.has(h)) return esf.get(h); const b = new T.Box3().setFromObject(h), s = b.getBoundingSphere(new T.Sphere()); h.worldToLocal(s.center); const r = { c: s.center.clone(), r: s.radius }; esf.set(h, r); return r; };
    return { tic() { if (++k % cada) return; cam.getWorldPosition(pc); raiz.children.forEach(h => { if (h.userData && h.userData.siempre) return; const e = radio(h); pw.copy(e.c); h.localToWorld(pw); h.visible = pw.distanceTo(pc) - e.r < max; }); },
      quita() { raiz.children.forEach(h => { h.visible = true; }); esf.clear(); } }; }
  function zona(obj, sA, sB, metro) { const f = () => { const s = metro(); obj.visible = s >= sA && s <= sB; }; f(); return f; }

  /* ---------- se cuelga de ORMUNDOS.monta ---------- */
  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => { op = op || {}; try { comparteKTX2(window.THREE); } catch (e) {}
    const V = montaAntes(id, S, op); if (!V) return V;
    const yo = { id, R: op.R || null, ctrl: V.ctrl, pico: { llamadas: 0, triangulos: 0, tl: 0, tt: 0 }, suma: { llamadas: 0, triangulos: 0 }, n: 0, fuera: {} }; ACT = yo;
    const av = V.avanza, qu = V.quita;
    V.avanza = function () { if (ACT === yo) mide(); return av.apply(this, arguments); };   /* renderer.info guarda el fotograma anterior: se lee antes de pintar el siguiente */
    V.quita = function () { if (ACT === yo) { ORREND.ultimo = informe(); ACT = null; if (hud) { hud.remove(); hud = null; } } return qu.apply(this, arguments); };
    return V; };
  window.ORREND = { TOPE, instancia, lod, recorte, zona, informe, ultimo: null, get ktx2() { return K; }, get ctrl() { return ACT && ACT.ctrl; }, get R() { return ACT && ACT.R; } };
})();
