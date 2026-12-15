/* OnRide · VULKAN — la estación a lo tiki: celosías de cerámica verde esmaltada sobre bastidor de bambú quemado atado con cuerda (tiki-decor.glb, fuentes/onride-volcan/tiki_decor.py)
   y el grupo de luau (bailarina de hula, bailarín de falda de hojas, ukelelista y percusionista con ipu) vestidos sobre el esqueleto común de 22 huesos (luau.glb, luau.py).
   Lo carga onride-vulkan-isla.js (como la fauna) y llama a `avanza(st, dt, t, quieto)` en cada fotograma: solo se dibuja lo que queda cerca de la estación. */
(function () {
  'use strict';
  const SRC0 = (document.currentScript && document.currentScript.src) || '';   /* de dónde se cargó: de ahí salen lib/ y packs/modelos/ */
  async function monta(k) {
    const { T, W, c, R, UG, cl, rr, rnd, ixs, Lr, sRel, altT, MAR, SOLC, G_V, G_F, FX } = k;
    const EI = 12, EP = R.P[EI], EF = R.F[EI], S_EST = EI * R.paso;
    const raiz = new T.Group(); raiz.position.copy(EP); raiz.rotation.y = Math.atan2(-EF.x, -EF.z); raiz.updateMatrix(); raiz.visible = false; W.add(raiz);   /* mismo marco que la estación: z a lo largo de la vía (−z, hacia delante), x al través */
    const mats = [], geos = [];
    /* sombreado común de la fauna con brillo de esmalte (el alfa del color): sol, luz de volumen y niebla de la isla */
    const LUZ = `vE=luzVol(p,.5+.4*n.y)*(.8+.2*n.y)+fuera(p)*${SOLC}*(max(nl,0.)*.85+max(-nl,0.)*.2+.06);`;
    const DEC_V = G_V + `attribute vec4 color;varying vec3 vE;varying vec3 vCol;varying vec4 vF;varying float vG;varying vec3 vN;varying vec3 vV;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vec3 p=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*normal);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;float nl=dot(n,uSol);
${LUZ}vCol=color.rgb;vG=color.a;vN=n;vV=normalize(cam-p);vF=niebla(p,cam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
    const DEC_F = `varying vec3 vE;varying vec3 vCol;varying vec4 vF;varying float vG;varying vec3 vN;varying vec3 vV;uniform vec3 uSol;` + G_F + `void main(){vec3 n=normalize(vN);vec3 col=vCol*vE;
float sp=pow(max(dot(reflect(-uSol,n),normalize(vV)),0.),36.)*vG;float fr=pow(1.-max(dot(n,normalize(vV)),0.),3.)*vG;col+=vec3(2.6,1.3,.6)*sp*.8*step(.02,vG)+vec3(.35,.5,.5)*fr*.25;
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
    const mDec = c.mat(DEC_V, DEC_F, {}, { side: T.DoubleSide }); mats.push(mDec);

    /* ---------- A · paneles de celosía en las paredes de la estación ---------- */
    const gd = await c.glb('tiki-decor.glb'), P = {}; gd.scene.traverse(o => { if (o.isMesh) P[o.name] = o.geometry; });
    const A = { p: [], n: [], c: [], i: [] }, m4 = new T.Matrix4(), mn = new T.Matrix3(), v3 = new T.Vector3(), q4 = new T.Quaternion(), e3 = new T.Euler(), s3 = new T.Vector3(), p3 = new T.Vector3();
    /* pon(pieza, x, y, z, giroX, giroY, escalaX, escalaY, escalaZ): copia la pieza ya colocada en la malla fundida */
    const pon = (g, x, y, z, rx, ry, sx, sy, sz) => { if (!g) return; e3.set(rx, ry, 0, 'YXZ'); q4.setFromEuler(e3); m4.compose(p3.set(x, y, z), q4, s3.set(sx, sy, sz)); mn.getNormalMatrix(m4);
      const a = g.attributes, n = a.position.count, b0 = A.p.length / 3;
      for (let i = 0; i < n; i++) { v3.set(a.position.getX(i), a.position.getY(i), a.position.getZ(i)).applyMatrix4(m4); A.p.push(v3.x, v3.y, v3.z); v3.set(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)).applyMatrix3(mn).normalize(); A.n.push(v3.x, v3.y, v3.z); A.c.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i), a.color.itemSize > 3 ? a.color.getW(i) : 0); }
      const ix = g.index; for (let i = 0; i < ix.count; i++) A.i.push(b0 + ix.getX(i)); };
    /* una pared: sd = lado (±1), zc = centro en z, filas = filas de paneles. Marco local de la estación (x al través, y arriba, z a lo largo); la cara de la pared que mira a la vía está en x = sd·4,80.
       Paneles de 1,17 m cada 1,38 m, verticales de bambú por detrás y largueros por delante, un nudo de cuerda en cada cruce y un lazo que cuelga de cada larguero por un calado. */
    const pared = (sd, zc, filas) => {
      const PIT = 1.38, ESC = 1.3, ry = -sd * Math.PI / 2, xw = sd * 4.80, dv = -sd * .085, dh = -sd * .145, dp = -sd * .06, y0 = .15, nC = 4;
      const H = filas * PIT + .30, nv = Math.max(1, Math.round(H)), L = nC * PIT + .45, nh = Math.max(1, Math.round(L));
      for (let j = 0; j <= nC; j++) for (let i = 0; i < nv; i++) pon(P.cana, xw + dv, y0 - .15 + i * H / nv, zc + (j - nC / 2) * PIT, 0, 0, 1, H / nv, 1);
      for (let f = 0; f <= filas; f++) for (let i = 0; i < nh; i++) pon(P.cana, xw + dh, y0 + f * PIT, zc - L / 2 + i * L / nh, Math.PI / 2, 0, 1, L / nh, 1);
      for (let f = 0; f < filas; f++) for (let j = 0; j < nC; j++) { const z = zc + (j - (nC - 1) / 2) * PIT;
        pon(P.panel, xw + dp, y0 + (f + .5) * PIT, z, 0, ry, ESC, ESC, ESC); pon(P.lazo, xw + dh - sd * .03, y0 + (f + 1) * PIT - .04, z + (j % 2 ? .24 : -.24), 0, ry, 1.15, 1.15, 1.15); }
      for (let f = 0; f <= filas; f++) for (let j = 0; j <= nC; j++) pon(P.nudo, xw + dv, y0 + f * PIT, zc + (j - nC / 2) * PIT, 0, ry, 1.25, 1.25, 1.25);
    };
    [-1, 1].forEach(sd => { pared(sd, -9, 2); pared(sd, 9, 1); });
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(A.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(A.c, 4)); g.setIndex(A.i);
      g.computeBoundingSphere(); geos.push(g); const m = new T.Mesh(g, mDec); m.frustumCulled = false; raiz.add(m); k.dec = { tris: A.i.length / 3 }; if (window.ORVULKAN_DEBUG) console.log('VULKAN · tiki-decor', A.i.length / 3, 'triángulos', A.p.length / 3, 'vértices'); }

    /* ---------- B · el grupo de luau: personajes base de 22 huesos, recoloreados y vestidos, movidos por cinemática inversa ---------- */
    const RAIZ = SRC0 ? SRC0.split('borradores/')[0] : '', Q = c.q || '';
    const cargaScript = (src, listo) => new Promise(ok => { if (listo()) return ok(); const s_ = document.createElement('script'); s_.src = RAIZ + src; s_.onload = ok; s_.onerror = ok; document.head.appendChild(s_); });
    if (!T.GLTFLoader) await cargaScript('lib/gltf.js', () => T.GLTFLoader && T.SkeletonUtils); await cargaScript('lib/meshopt.js', () => window.MeshoptDecoder);
    const LD = new T.GLTFLoader(); if (window.MeshoptDecoder && LD.setMeshoptDecoder) LD.setMeshoptDecoder(window.MeshoptDecoder);
    const gl = u => new Promise((ok, ko) => LD.load(RAIZ + u + Q, ok, undefined, ko));
    const BASES = { aldeana: 'packs/modelos/a3D-aldeana-lite.glb', aldeano: 'packs/modelos/a3D-aldeano-lite.glb', herrero: 'packs/modelos/a3D-herrero-lite.glb' };
    const lig = u => u;   /* gafas (fase 3, norma de calidad 15-12): las bases COMPLETAS también en gafas (la ligera de 3 500 tri desdibujaba caras y ojos de cerca); el coste lo baja ORQ.lodDist por distancia */
    const [gLu, gAna, gAno, gHer] = await Promise.all([c.glb('luau.glb'), gl(lig(BASES.aldeana)), gl(lig(BASES.aldeano)), gl(lig(BASES.herrero))]), GB = { aldeana: gAna, aldeano: gAno, herrero: gHer };
    const uTs = { value: 0 };
    /* sombreado de los personajes: piel y ropa por vértice con luz de volumen, sol bajo del atardecer y niebla; con esqueleto (cuerpo y piezas vestidas) y meneo de las hojas y el pelo (alfa del color) */
    const CH_V = (sway) => G_V + `attribute vec4 color;uniform float uTs;varying vec3 vCol;varying vec3 vN;varying vec3 vV;varying vec4 vF;varying vec3 vL;varying float vFu;varying float vG;
#include <skinning_pars_vertex>
void main(){vec3 objectNormal=vec3(normal);
#include <skinbase_vertex>
vec3 transformed=vec3(position);
${sway ? `float sw=color.a;float ph=position.x*9.+position.z*11.+position.y*3.;vec2 rd=normalize(position.xz+vec2(1e-4,0.));transformed.xz+=rd*sin(uTs*2.6+ph)*sw*.035+vec2(cos(uTs*1.9+ph*1.3),sin(uTs*2.1+ph))*sw*.022;transformed.y-=abs(sin(uTs*2.6+ph))*sw*.012;vG=0.;` : `vG=color.a;`}
#include <skinning_vertex>
#include <skinnormal_vertex>
vec4 wp=modelMatrix*vec4(transformed,1.);vec3 p=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*objectNormal);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;
vL=luzVol(p,.5+.4*n.y)*(.8+.2*n.y);vFu=fuera(p);vCol=color.rgb;vN=n;vV=normalize(cam-p);vF=niebla(p,cam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
    const CH_F = `varying vec3 vCol;varying vec3 vN;varying vec3 vV;varying vec4 vF;varying vec3 vL;varying float vFu;varying float vG;uniform vec3 uSol;` + G_F + `void main(){vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);float nl=dot(n,uSol);
vec3 lum=vL*1.25+vFu*${SOLC}*(max(nl,0.)*.8+max(-nl,0.)*.18+.10);vec3 col=vCol*lum;
float sp=pow(max(dot(reflect(-uSol,n),normalize(vV)),0.),30.)*vG;col+=vec3(2.4,1.2,.55)*sp*vFu;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
    const mCuerpo = c.mat(CH_V(false), CH_F, { uTs }, { side: T.FrontSide }), mHoja = c.mat(CH_V(true), CH_F, { uTs }, { side: T.DoubleSide }), mProp = c.mat(CH_V(false), CH_F, { uTs }, { side: T.DoubleSide }); mats.push(mCuerpo, mHoja, mProp);

    /* los accesorios de luau.glb por personaje: «<id>_<parte>@<Hueso>» */
    const ACC = {}; gLu.scene.traverse(o => { if (!o.isMesh) return; const m = /^(\w+?)_(\w+)@(\w+)$/.exec(o.name) || /^(ukelele|ipu)@(-)$/.exec(o.name); if (!m) return; const id = m.length === 4 ? m[1] : m[1], hueso = m.length === 4 ? m[3] : '-'; (ACC[id] = ACC[id] || []).push({ g: o.geometry, hueso, nombre: o.name }); });
    const prop = (nom) => { const o = gLu.scene.getObjectByName(nom); return o ? o.geometry : null; };

    /* paleta de recolor: piel tostada, pelo, camisa floral, taparrabos… */
    const hash3 = (x, y, z) => { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); };
    const camisa = (x, y, z, out) => { const f = 5.2, X = x * f, Y = y * f, Z = z * f, ix = Math.floor(X), iy = Math.floor(Y), iz = Math.floor(Z); let m = 9, cx = 0, cy = 0, cz = 0;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const hx = ix + a + .15 + .7 * hash3(ix + a, iy + b, iz + d), hy = iy + b + .15 + .7 * hash3(iy + b + 7, iz + d, ix + a), hz = iz + d + .15 + .7 * hash3(iz + d + 3, ix + a + 5, iy + b), dd = (X - hx) ** 2 + (Y - hy) ** 2 + (Z - hz) ** 2; if (dd < m) { m = dd; cx = hash3(ix + a, iy + b + 2, iz + d); cy = hash3(ix + a + 9, iy + b, iz + d); cz = hash3(ix + a, iy + b, iz + d + 4); } }
      const r = Math.sqrt(m); out[0] = .03; out[1] = .24; out[2] = .36;   /* fondo turquesa */
      if (r < .46) { if (cx < .34) { out[0] = .82; out[1] = .28; out[2] = .04; } else if (cx < .68) { out[0] = .85; out[1] = .72; out[2] = .46; } else { out[0] = .78; out[1] = .09; out[2] = .14; } if (r < .13) { out[0] = .95; out[1] = .78; out[2] = .14; } }
      else if (r < .62 && cz < .5) { out[0] = .04; out[1] = .30; out[2] = .08; } return out; };
    /* en la tarima del lado izquierdo (a la derecha, la cola y el operador), de cara a la vía; de cerca a lejos desde donde se queda la vagoneta */
    const DEF = [
      { id: 'hula', base: 'aldeana', x: -3.1, z: 0.9, lado: -1, rot: -.75, tipo: 'hula' },
      { id: 'falda', base: 'herrero', x: -3.25, z: -2.3, lado: -1, rot: -.65, tipo: 'falda' },
      { id: 'uke', base: 'aldeano', x: -3.3, z: -5.3, lado: -1, rot: -.55, tipo: 'uke' },
      { id: 'ipu', base: 'aldeano', x: -3.2, z: -8.3, lado: -1, rot: -.5, tipo: 'ipu' }];
    /* un grupo pequeño en la playa, junto a la vía, poco después de salir de la estación: s = metros de recorrido, lat = distancia al eje, en = metros por delante (+) o por detrás (−) */
    const ISL = [{ s: 52, ys: [{ id: 'hula', base: 'aldeana', tipo: 'hula', lat: 3.4, en: 0 }, { id: 'uke', base: 'aldeano', tipo: 'uke', lat: 3.9, en: -3.4 }] }];
    /* instrumentos: se cuelgan del marco de Spine2 (ancla en el espacio del personaje en reposo); las manos van a puntos del instrumento */
    const ANC = { uke: { p: [.084, -.269, .318], e: 0.369, esc: 1.374, prop: 'ukelele@-', izq: () => [.27, 0, .03], der: s => [.06, s * .075 - .074, .101] }   /* v53.62 · más bajo y hacia la izquierda y un 8 % más pequeño: el antebrazo derecho ya no cruza el cuerpo del ukelele (prueba_luau: separación ≥ .07 m) */, ipu: { p: [-.028, -.393, .387], e: .003, esc: .99, prop: 'ipu@-', izq: s => [.052, .734 - .15 * s, -.015], der: () => [-.148, .244, -.049] }   /* v53.61 · brazos del percusionista fuera del ipu (antebrazos a ≥ .13 m de la superficie) */ };
    const KESC = .88, grupoL = new T.Group(); raiz.add(grupoL); grupoL.visible = false;
    const wq = new T.Quaternion(), wq2 = new T.Quaternion(), wp1 = new T.Vector3(), wp2 = new T.Vector3(), wp3 = new T.Vector3(), wv1 = new T.Vector3(), wv2 = new T.Vector3(), wm = new T.Matrix4(), wm2 = new T.Matrix4(), wm3 = new T.Matrix4();
    const crea = (d, padre) => {
      const g = new T.Group(), cc = T.SkeletonUtils.clone(GB[d.base].scene); g.add(cc); cc.scale.setScalar(KESC); cc.position.y = KESC * 1.0;
      let sm = null; const H = {}; cc.traverse(o => { if (o.isSkinnedMesh) sm = o; if (o.isBone) H[o.name.replace(/^mixamorig:?/, '')] = o; });
      const nombres = sm.skeleton.bones.map(b => b.name.replace(/^mixamorig:?/, ''));
      /* --- recolor del cuerpo --- */
      const ge = sm.geometry = sm.geometry.clone(), pa = ge.attributes.position, co = ge.attributes.color, si = ge.attributes.skinIndex, sw = ge.attributes.skinWeight, n = pa.count, col = new Float32Array(n * 4);
      const dom = i => { let bi = si.getX(i), w = sw.getX(i); [['Y', si.getY(i), sw.getY(i)], ['Z', si.getZ(i), sw.getZ(i)], ['W', si.getW(i), sw.getW(i)]].forEach(a => { if (a[2] > w) { w = a[2]; bi = a[1]; } }); return nombres[bi]; };
      const zona = nm => /Head|Neck/.test(nm) ? 'cab' : /Hand/.test(nm) ? 'mano' : /Arm|Shoulder/.test(nm) ? 'brazo' : /Spine/.test(nm) ? 'torso' : /Hips/.test(nm) ? 'cadera' : /Foot|Toe/.test(nm) ? 'pie' : 'pierna';
      let sr = 0, sg = 0, sb = 0, sn_ = 0; for (let i = 0; i < n; i++) if (zona(dom(i)) === 'mano') { sr += co.getX(i); sg += co.getY(i); sb += co.getZ(i); sn_++; } sn_ = sn_ || 1; sr /= sn_; sg /= sn_; sb /= sn_;
      const tono = d.base === 'aldeana' ? [.88, .72, .60] : [.80, .64, .52], piel = [sr * tono[0], sg * tono[1], sb * tono[2]], lum = (r, g_, b) => .3 * r + .59 * g_ + .11 * b, pl = lum(sr, sg, sb), tmp = [0, 0, 0];
      const esPiel = (r, g_, b) => Math.hypot(r - sr, g_ - sg, b - sb) < .26 && r > g_ && g_ > b * .9;
      for (let i = 0; i < n; i++) { const nm = dom(i), z = zona(nm), r = co.getX(i), g_ = co.getY(i), b = co.getZ(i), l = lum(r, g_, b), y = pa.getY(i); let o = [r, g_, b], sk = esPiel(r, g_, b);
        const mod = (c0, k) => { const f = Math.max(.55, Math.min(1.25, (l + .04) / (pl + .04))) * (k === undefined ? 1 : k); return [c0[0] * f, c0[1] * f, c0[2] * f]; };
        if (z === 'cab') { if (sk) o = [r * tono[0], g_ * tono[1], b * tono[2]]; else if (pa.getZ(i) > .1 && y < .72) { o = [r, g_, b]; if (l > .42 && Math.max(r, g_, b) - Math.min(r, g_, b) < .4) o = [piel[0] * 1.02, piel[1] * 1.02, piel[2] * 1.02]; }   /* v52.86 · los manchones blancos/grises de la cara (blanco del ojo, sombra pálida) pasan a tono de piel: ojos limpios */   /* v52.25 · la cara (ojos, boca, cejas) conserva su color: antes todo lo que no era piel se volvía negro y los ojos salían manchados */
          else if (l < .12 || (r > g_ * 1.8 && r > b * 2)) { o = d.tipo === 'hula' ? [.03, .022, .026] : [.045, .03, .025]; if (d.tipo === 'falda') o = [r, g_, b]; } else if (d.base === 'herrero') o = [r, g_, b]; else o = d.tipo === 'hula' ? [.035, .025, .028] : [.05, .033, .026]; }
        else if (z === 'mano') o = [r * tono[0], g_ * tono[1], b * tono[2]];
        else if (z === 'pie') o = mod(piel, .92);
        else if (z === 'pierna') { if (d.tipo === 'uke' && y > -.62) { o = mod([.10, .20, .34]); } else o = mod(piel); }
        else if (z === 'cadera') { o = d.tipo === 'uke' ? mod([.10, .20, .34]) : d.tipo === 'hula' || d.tipo === 'falda' ? mod([.05, .20, .04]) : mod([.30, .12, .05], .9); if (sk) o = mod(piel); }
        else if (z === 'torso' || z === 'brazo') { if (sk) o = mod(piel); else if (d.tipo === 'uke') { camisa(pa.getX(i), pa.getY(i), pa.getZ(i), tmp); const f = Math.max(.6, Math.min(1.15, l / .5)) * 1.0; o = [tmp[0] * f, tmp[1] * f, tmp[2] * f]; } else o = mod(piel, .98); }
        col[i * 4] = o[0]; col[i * 4 + 1] = o[1]; col[i * 4 + 2] = o[2]; col[i * 4 + 3] = 0; }
      ge.setAttribute('color', new T.BufferAttribute(col, 4)); sm.material = mCuerpo; sm.frustumCulled = false;
      /* --- piezas vestidas (hojas, flores, cuerdas): un solo SkinnedMesh sobre el mismo esqueleto --- */
      const piezas = (ACC[d.id] || []).filter(a => a.hueso !== '-'), P = [], Nn = [], C = [], I = [], SI = [], SW = []; let off = 0;
      piezas.forEach(a => { const A = a.g.attributes, m = A.position.count, bi = Math.max(0, nombres.indexOf(a.hueso)); for (let i = 0; i < m; i++) { P.push(A.position.getX(i), A.position.getY(i), A.position.getZ(i)); Nn.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); C.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i), A.color.getW(i)); SI.push(bi, 0, 0, 0); SW.push(1, 0, 0, 0); }
        const ix = a.g.index; for (let i = 0; i < ix.count; i++) I.push(off + ix.getX(i)); off += m; });
      let acc = null; if (P.length) { const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ga.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); ga.setAttribute('color', new T.Float32BufferAttribute(C, 4)); ga.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); ga.setAttribute('skinWeight', new T.Float32BufferAttribute(SW, 4)); ga.setIndex(I); geos.push(ga);
        acc = new T.SkinnedMesh(ga, mHoja); acc.frustumCulled = false; cc.add(acc); acc.bind(sm.skeleton, sm.bindMatrix); }
      /* gafas (fase 3): cuerpo y piezas vestidas en UNA malla con esqueleto (una llamada por personaje en vez de dos). El cuerpo lleva alfa 0 en su color, así que con el sombreado
         de las hojas no se menea ni brilla distinto: mismo dibujo (las caras de atrás del cuerpo, cerrado, quedan tapadas). En pantalla, como siempre. */
      if (acc && window.ORQ && ORQ.gafas) try { const gb = sm.geometry, gc = acc.geometry, nb = gb.attributes.position.count, nc = gc.attributes.position.count, nv = nb + nc, gm = new T.BufferGeometry();
        [['position', 3, Float32Array], ['normal', 3, Float32Array], ['color', 4, Float32Array], ['skinIndex', 4, Uint16Array], ['skinWeight', 4, Float32Array]].forEach(([nm, sz, Ty]) => { const o = new Ty(nv * sz);
          [[gb, 0, nb], [gc, nb, nc]].forEach(([g, v0, n]) => { const A = g.attributes[nm], F = [A.getX, A.getY, A.getZ, A.getW]; for (let i = 0; i < n; i++) for (let k = 0; k < sz; k++) o[(v0 + i) * sz + k] = F[k].call(A, i); });
          gm.setAttribute(nm, new T.BufferAttribute(o, sz)); });
        const ib = gb.index, ic = gc.index, ix = new Uint32Array(ib.count + ic.count); for (let i = 0; i < ib.count; i++) ix[i] = ib.getX(i); for (let i = 0; i < ic.count; i++) ix[ib.count + i] = ic.getX(i) + nb;
        gm.setIndex(new T.BufferAttribute(ix, 1)); gm.computeBoundingSphere(); geos.push(gm); sm.geometry = gm; sm.material = mHoja; cc.remove(acc); acc = null; } catch (e) { console.warn('VULKAN · luau gafas', e); }
      geos.push(ge);
      (padre || grupoL).add(g); if (d.x !== undefined) { g.position.set(d.x, -.38, d.z); g.rotation.y = -d.lado * Math.PI / 2 + (d.rot || 0); } else { g.position.copy(d.pos); g.rotation.y = d.ry; }
      const ch = { d, g, cc, sm, acc, H, props: [], fase: rnd() * 6.28, tipo: d.tipo, anM: new T.Matrix4() }; iniciaRig(ch);
      const an = ANC[d.tipo]; if (an) { const gp = prop(an.prop); if (gp) { const m = new T.Mesh(gp, mProp); m.frustumCulled = false; m.matrixAutoUpdate = false; cc.add(m); ch.prop = m; }
        /* ancla en reposo respecto a Spine2 */
        wm.copy(cc.matrixWorld).invert().multiply(H.Spine2.matrixWorld).invert(); wm2.compose(wp1.set(an.p[0], an.p[1], an.p[2]), wq.setFromEuler(new T.Euler(0, 0, an.e)), wp2.set(an.esc, an.esc, an.esc)); ch.anBase = wm.clone(); ch.anRel = wm.clone().multiply(wm2); ch.an = an; }
      return ch; };

    /* ---------- esqueleto: reposo, huesos y cinemática inversa ---------- */
    function iniciaRig(ch) { const H = ch.H; ch.bq = {}; ch.bp = {}; ch.bwq = {}; for (const nm in H) { ch.bq[nm] = H[nm].quaternion.clone(); ch.bp[nm] = H[nm].position.clone(); }
      ch.g.updateMatrixWorld(true); wm.copy(ch.cc.matrixWorld).invert(); ch.pc = {}; for (const nm in H) { ch.bwq[nm] = H[nm].getWorldQuaternion(new T.Quaternion()); ch.pc[nm] = H[nm].getWorldPosition(new T.Vector3()).applyMatrix4(wm); }
      const L = (a, b) => ch.pc[a].distanceTo(ch.pc[b]); ch.len = {}; ['Left', 'Right'].forEach(s => { ch.len[s + 'Arm'] = [L(s + 'Arm', s + 'ForeArm'), L(s + 'ForeArm', s + 'Hand')]; ch.len[s + 'UpLeg'] = [L(s + 'UpLeg', s + 'Leg'), L(s + 'Leg', s + 'Foot')]; });
      ch.rest = () => { for (const nm in H) { H[nm].quaternion.copy(ch.bq[nm]); H[nm].position.copy(ch.bp[nm]); } }; }
    /* de un punto del espacio del personaje (el del esqueleto en reposo) al mundo */
    const aMundo = (ch, x, y, z, out) => out.set(x, y, z).applyMatrix4(ch.cc.matrixWorld);
    const aim = (b, hijo, tg) => { b.getWorldPosition(wp1); hijo.getWorldPosition(wp2); wv1.subVectors(wp2, wp1).normalize(); wv2.subVectors(tg, wp1).normalize(); wq.setFromUnitVectors(wv1, wv2); b.getWorldQuaternion(wq2); wq2.premultiply(wq); b.parent.getWorldQuaternion(wq); b.quaternion.copy(wq.invert().multiply(wq2)); b.updateMatrixWorld(true); };
    const giraW = (b, eje, ang) => { b.getWorldQuaternion(wq2); wq.setFromAxisAngle(eje, ang); wq2.premultiply(wq); b.parent.getWorldQuaternion(wq); b.quaternion.copy(wq.invert().multiply(wq2)); b.updateMatrixWorld(true); };
    const fijaQ = (b, q) => { b.parent.getWorldQuaternion(wq); b.quaternion.copy(wq.invert().multiply(q)); b.updateMatrixWorld(true); };
    const pA = new T.Vector3(), pB = new T.Vector3(), pC = new T.Vector3(), uD = new T.Vector3(), pp = new T.Vector3(), codo = new T.Vector3();
    /* IK de dos huesos: A (hombro/cadera), B (codo/rodilla), C (mano/tobillo) llega a tg (mundo); el codo mira hacia «polo» */
    function ik2(A, B, C, l1, l2, tg, polo) { A.getWorldPosition(pA); uD.subVectors(tg, pA); let dist = uD.length(); if (dist < 1e-5) return; uD.divideScalar(dist); const dm = (l1 + l2) * .995; if (dist > dm) dist = dm; if (dist < Math.abs(l1 - l2) * 1.05 + 1e-3) dist = Math.abs(l1 - l2) * 1.05 + 1e-3;
      const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(l1 * l1 - x * x, 0)); pp.subVectors(polo, pA); pp.addScaledVector(uD, -pp.dot(uD)); if (pp.lengthSq() < 1e-8) pp.set(0, 0, 1).addScaledVector(uD, -uD.z); pp.normalize();
      codo.copy(pA).addScaledVector(uD, x).addScaledVector(pp, h); aim(A, B, codo); pC.copy(pA).addScaledVector(uD, dist); aim(B, C, pC); }
    const sCl = (v, a, b) => Math.max(a, Math.min(b, v));
    /* --- las poses: todo en el espacio del personaje (x a su izquierda, y arriba, z al frente, en unidades del esqueleto en reposo) --- */
    const EJ = { x: new T.Vector3(1, 0, 0), y: new T.Vector3(0, 1, 0), z: new T.Vector3(0, 0, 1) }, ejW = new T.Vector3();
    const dirW = (ch, v, out) => out.copy(v).transformDirection(ch.cc.matrixWorld);
    const ptoW = (ch, x, y, z, out) => aMundo(ch, x, y, z, out);
    function posa(ch, t, dt) {
      const H = ch.H, P0 = ch.pc, tt = t + ch.fase, T0 = ch.tipo; ch.rest(); ch.cc.updateMatrixWorld(true);
      const w = 2 * Math.PI / 1.7, s1 = Math.sin(tt * w), c1 = Math.cos(tt * w);
      let hx = 0, hy = 0, hz = 0, roll = 0, yaw = 0, inc = 0, spR = 0, cabR = 0, cabY = 0, cabX = 0;
      /* objetivos: pies y manos en el espacio del personaje, con sus polos */
      const T_ = { pie: [[0, 0, 0], [0, 0, 0]], mano: [null, null], polM: [[0, -1, -.4], [0, -1, -.4]], polP: [[0, 0, 1], [0, 0, 1]] };
      const fp = (s) => P0[(s < 0 ? 'Right' : 'Left') + 'Foot'], PL = P0.LeftUpLeg, PR = P0.RightUpLeg;
      if (T0 === 'hula') {
        const ww = 2 * Math.PI / 1.5, a = Math.sin((t + ch.fase) * ww), b = Math.cos((t + ch.fase) * ww);
        hx = .07 * a; hy = -.065 + .018 * Math.cos(2 * (t + ch.fase) * ww); roll = .13 * a; yaw = .22 * b; spR = -.10 * a; cabR = .14 * Math.sin((t + ch.fase) * ww * .5 + 1); cabY = .12 * Math.sin((t + ch.fase) * ww * .5);
        T_.pie = [[fp(1).x + .04, fp(1).y, fp(1).z + .02], [fp(-1).x - .04, fp(-1).y, fp(-1).z + .02]];
        const hr = P0.RightArm, hl = P0.LeftArm;   /* derecha del personaje (−x) en alto y ondulando; la izquierda en el pecho */
        T_.mano[1] = [hr.x - .33 + .02 * Math.sin((t + ch.fase) * ww * 2), hr.y + .20 + .07 * Math.sin((t + ch.fase) * ww + 1), hr.z + .16 + .05 * Math.cos((t + ch.fase) * ww * 2)]; T_.polM[1] = [hr.x - .1, hr.y - .6, hr.z - .5];
        T_.mano[0] = [.15 + .02 * a, P0.Spine2.y - .02 + .02 * b, .30]; T_.polM[0] = [hl.x + .3, hl.y - .6, hl.z - .3];
      } else if (T0 === 'falda') {
        const ww = 2 * Math.PI / 1.2, a = Math.sin((t + ch.fase) * ww), b = Math.cos((t + ch.fase) * ww), ab = Math.abs(a);
        hx = .05 * a; hy = -.035 - .04 * ab; roll = .08 * a; yaw = .20 * Math.sin((t + ch.fase) * ww * .5); inc = .12; spR = -.08 * a; cabR = .09 * a; cabY = .15 * Math.sin((t + ch.fase) * ww * .5);
        T_.pie = [[fp(1).x + .04, fp(1).y + Math.max(0, a) * .05, fp(1).z + .02], [fp(-1).x - .04, fp(-1).y + Math.max(0, -a) * .05, fp(-1).z + .02]];
        const hr = P0.RightArm, hl = P0.LeftArm;
        T_.mano[1] = [hr.x - .42, hr.y + .02 + .06 * Math.sin((t + ch.fase) * ww * 2), hr.z + .30 + .08 * Math.cos((t + ch.fase) * ww)]; T_.polM[1] = [hr.x - .2, hr.y - .6, hr.z - .4];
        T_.mano[0] = [.17, P0.Spine2.y + .0, .31]; T_.polM[0] = [hl.x + .3, hl.y - .6, hl.z - .3];
      } else if (T0 === 'uke') {
        const ww = 2 * Math.PI / 1.0, a = Math.sin((t + ch.fase) * ww);
        hx = .0; hy = -.50 + .008 * Math.abs(a); hz = .02; inc = .15; spR = .04 * Math.sin((t + ch.fase) * ww * .5); cabR = .12 * Math.sin((t + ch.fase) * ww * .5 + .5); cabY = -.12;
        T_.pie = [[.10, P0.LeftFoot.y - .13, .27], [-.10, P0.RightFoot.y - .13, .27]]; T_.polP = [[1.2, .6, .2], [-1.2, .6, .2]];
        const strum = Math.sin((t + ch.fase) * ww * 2) * .5 + .5 * Math.sin((t + ch.fase) * ww * 4), hl = P0.LeftArm, hr = P0.RightArm;
        T_.mano[0] = 'uke-izq'; T_.mano[1] = 'uke-der'; T_.strum = strum; T_.polM = [[hl.x + .5, hl.y - .5, hl.z - .2], [hr.x - .247, hr.y - .849, hr.z + .949]];
      } else {
        const ww = 2 * Math.PI / .9, a = Math.sin((t + ch.fase) * ww), ab = Math.abs(a);
        hx = .03 * Math.sin((t + ch.fase) * ww * .5); hy = -.045 - .05 * ab; roll = .06 * a; yaw = .15 * Math.sin((t + ch.fase) * ww * .5); inc = .1; spR = -.06 * a; cabR = .10 * Math.sin((t + ch.fase) * ww * .5); cabY = .1 * Math.sin((t + ch.fase) * ww * .25);
        T_.pie = [[fp(1).x + .05, fp(1).y + Math.max(0, a) * .04, fp(1).z + .02], [fp(-1).x - .05, fp(-1).y + Math.max(0, -a) * .04, fp(-1).z + .02]];
        T_.mano[0] = 'ipu-izq'; T_.mano[1] = 'ipu-der'; T_.strum = Math.max(0, Math.sin((t + ch.fase) * ww)); T_.polM = [[.728, -.107, .335], [-.287, -.82, -1.129]];
      }
      /* cadera y columna */
      H.Hips.position.x += hx; H.Hips.position.y += hy; H.Hips.position.z += hz; H.Hips.updateMatrixWorld(true);
      dirW(ch, EJ.z, ejW); if (roll) giraW(H.Hips, ejW, roll); dirW(ch, EJ.y, ejW); if (yaw) giraW(H.Hips, ejW, yaw); dirW(ch, EJ.x, ejW); if (inc) { giraW(H.Spine, ejW, inc * .5); giraW(H.Spine1, ejW, inc * .3); giraW(H.Spine2, ejW, inc * .2); }
      dirW(ch, EJ.z, ejW); if (spR) { giraW(H.Spine, ejW, spR * .5); giraW(H.Spine1, ejW, spR * .35); giraW(H.Spine2, ejW, spR * .25); } dirW(ch, EJ.y, ejW); if (yaw) { giraW(H.Spine1, ejW, -yaw * .5); giraW(H.Spine2, ejW, -yaw * .4); }
      dirW(ch, EJ.z, ejW); if (cabR) giraW(H.Head, ejW, cabR); dirW(ch, EJ.y, ejW); if (cabY) giraW(H.Head, ejW, cabY); dirW(ch, EJ.x, ejW); if (cabX) giraW(H.Head, ejW, cabX);
      /* piernas: IK a los pies fijos; pie plano */
      [['Left', 0], ['Right', 1]].forEach(([s, i]) => { const f = T_.pie[i], pl = T_.polP[i], kn = P0[s + 'Leg'], k = ch.len[s + 'UpLeg']; ptoW(ch, f[0], f[1], f[2], wp3); const polo = ptoW(ch, kn.x + pl[0] * 1.5, kn.y + pl[1] * 1.5, kn.z + pl[2] * 1.5, new T.Vector3());
        ik2(H[s + 'UpLeg'], H[s + 'Leg'], H[s + 'Foot'], k[0] * ch.cc.scale.x, k[1] * ch.cc.scale.x, wp3, polo); fijaQ(H[s + 'Foot'], ch.bwq[s + 'Foot']); });
      /* instrumento: ancla en c-local a partir de la columna ya movida */
      if (ch.an) { const ao = window.ORVULKAN_DEBUG && window.ORVULKAN_ANCOFF && window.ORVULKAN_ANCOFF[ch.tipo]; if (ao) ch.anRel = ch.anBase.clone().multiply(wm2.compose(wp1.set(ch.an.p[0] + ao[0], ch.an.p[1] + ao[1], ch.an.p[2] + ao[2]), wq.setFromEuler(new T.Euler(0, 0, ch.an.e + (ao[3] || 0))), wp2.setScalar(ch.an.esc * (ao[4] || 1))));
        wm.copy(ch.cc.matrixWorld).invert().multiply(H.Spine2.matrixWorld).multiply(ch.anRel); ch.anM.copy(wm); if (ch.prop) { ch.prop.matrix.copy(wm); ch.prop.matrixWorldNeedsUpdate = true; } }
      /* manos */
      [['Left', 0], ['Right', 1]].forEach(([s, i]) => { let m = T_.mano[i]; const k = ch.len[s + 'Arm'];
        if (ch.an && typeof m === 'string') { const o = (i === 0 ? ch.an.izq(T_.strum) : ch.an.der(T_.strum)).slice(), of = window.ORVULKAN_DEBUG && window.ORVULKAN_OFF && window.ORVULKAN_OFF[ch.tipo + i]; o[2] -= .08; if (of) { o[0] += of[0]; o[1] += of[1]; o[2] += of[2]; }   /* v52.93 · el agarre se apoya 8 cm hacia el jugador: la mano queda sobre el instrumento, no dentro */ wp3.set(o[0], o[1], o[2]).applyMatrix4(ch.anM).applyMatrix4(ch.cc.matrixWorld); H[s + 'Arm'].getWorldPosition(wp1); wv1.subVectors(wp3, wp1).normalize(); wp3.addScaledVector(wv1, -.055 * ch.cc.scale.x); }   /* v52.86 · la muñeca se queda un poco antes del punto de agarre: la palma queda SOBRE el instrumento, no dentro */
        else ptoW(ch, m[0], m[1], m[2], wp3);
        const pl = T_.polM[i].slice(), pd = window.ORVULKAN_DEBUG && window.ORVULKAN_POLO && window.ORVULKAN_POLO[ch.tipo + i]; if (pd) { pl[0] += pd[0]; pl[1] += pd[1]; pl[2] += pd[2]; } const polo = ptoW(ch, pl[0], pl[1], pl[2], new T.Vector3()); ik2(H[s + 'Arm'], H[s + 'ForeArm'], H[s + 'Hand'], k[0] * ch.cc.scale.x, k[1] * ch.cc.scale.x, wp3, polo); });
      ch.cc.updateMatrixWorld(true);
    }
    const chars = DEF.map(d => crea(d)), grupos = [{ g: grupoL, s: S_EST, a: -26, b: 75, chars }];
    ISL.forEach(gi => { const i = ixs(gi.s), P0 = R.P[i], Fw = R.F[i], Lx = Lr[i], g = new T.Group(); W.add(g); g.visible = false; const cs = [];
      /* el lado de la vía con más suelo firme (sobre el mar) */
      let sd = 1, mejor = -1e9; [1, -1].forEach(q => { const y = altT(P0.x + Lx.x * q * gi.ys[0].lat, P0.z + Lx.z * q * gi.ys[0].lat); if (y !== null && y > mejor) { mejor = y; sd = q; } });
      gi.ys.forEach(d => { const i2 = ixs(gi.s + d.en), q = R.P[i2], l2 = Lr[i2], f2 = R.F[i2], x = q.x + l2.x * sd * d.lat, z = q.z + l2.z * sd * d.lat, y = altT(x, z); if (y === null) return;
        const fx = -sd * l2.x * .8 - f2.x * .6, fz = -sd * l2.z * .8 - f2.z * .6; cs.push(crea({ id: d.id, base: d.base, tipo: d.tipo, pos: new T.Vector3(x, y, z), ry: Math.atan2(fx, fz) }, g)); });
      grupos.push({ g, s: gi.s, a: -20, b: 85, chars: cs }); });
    function avanza(st, dt, t, quieto) { const d = sRel(S_EST, st.s); raiz.visible = d > -40 && d < 120; uTs.value = t;
      grupos.forEach(gr => { const dd = sRel(gr.s, st.s), on = dd > gr.a && dd < gr.b; gr.g.visible = on; if (on) gr.chars.forEach(ch => posa(ch, t, dt)); }); }
    if (window.ORVULKAN_DEBUG) { window.ORVULKAN_LUAU.dbgGrupos = grupos; window.ORVULKAN_LUAU.dbgPosa = posa; }   /* v53.62 · para la prueba de penetraciones brazo/instrumento (prueba_luau.js) */
    return { avanza, quita() { if (raiz.parent) raiz.parent.remove(raiz); grupos.forEach(gr => { if (gr.g.parent) gr.g.parent.remove(gr.g); }); geos.forEach(g => g.dispose()); } };
  }
  window.ORVULKAN_LUAU = { monta };
})();
