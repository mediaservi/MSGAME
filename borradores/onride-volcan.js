/* OnRide · VULKAN (id «volcan») — atraviesa la isla volcán: circuito cerrado con estación tiki, selva, volcán por dentro y vuelta por el mar (v42.4)
   Se cuelga de ORMUNDOS (onride-mundos.js): ORMUNDOS.monta('volcan', escena, { raiz, R, cam, mevi }) → { ctrl, avanza(dt, bandas), recentra(yaw), quita() }
   Recursos en packs/onride/volcan/ (los generan los scripts de fuentes/onride-volcan/):
     cueva.glb   caverna troceada; cada vértice lleva la LUZ HORNEADA (lava, faroles, cristales, luna del cráter y un rebote), la oclusión,
                 la dirección dominante de la luz, el calor de la lava y la mezcla de materiales
     luz.png     volumen de luz (rejilla 3D de 2,4 m): alumbra la vagoneta, el atrezo y la niebla
     ruta.json   muestras del recorrido cada 0,5 m, eventos (salto, botes, derrumbe, descarrila, freno), faroles, cristales, caballetes…
     atrezo.glb  farol, barriles, caja, pico y llanta (CC0, Poly Haven)      tex/*.ktx2  texturas CC0 (Poly Haven y ambientCG) en KTX2
   Un solo sombreado propio para todo (sin luces dinámicas de three.js): luz horneada + foco de la vagoneta + niebla con la luz del volumen + curva de cine.
   Sonido 3D (HRTF) con reverberación de cueva, generado en el momento con WebAudio; TRONIK FM baja mientras dura el viaje. */
(function () {
  /* v53.81 · los ajustes de depuración (ORVULKAN_DEBUG/YAW) solo valen con ?vdebug=1 en la dirección; desde la consola de un visitante no hacen nada */
  if (!/[?&]vdebug=1/.test(location.search)) { try { Object.defineProperty(window, 'ORVULKAN_DEBUG', { get() { return false; }, set() {}, configurable: false }); } catch (e) {} }
  if (!window.ORMUNDOS) return;
  const TAU = Math.PI * 2, cl = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a);
  const VER = '53.81';
  const semilla = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function poster(raiz) { const cv = document.createElement('canvas'); cv.width = 480; cv.height = 280; const x = cv.getContext('2d');
    const rot = () => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.shadowColor = '#ff5a1a'; x.shadowBlur = 18; x.font = '900 54px Russo, sans-serif'; x.fillText('VULKAN', 240, 236); x.shadowBlur = 8; x.shadowColor = '#000'; x.font = '400 20px "Share Tech Mono", monospace'; x.fillStyle = '#ffd2a0'; x.fillText('ATRAVIESA LA ISLA VOLCÁN', 240, 262); x.shadowBlur = 0; };
    const g = x.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, '#1a0604'); g.addColorStop(.55, '#3a0d06'); g.addColorStop(1, '#ff6a1a'); x.fillStyle = g; x.fillRect(0, 0, 480, 280); rot();
    const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 480, 280); const s = x.createLinearGradient(0, 150, 0, 280); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = s; x.fillRect(0, 150, 480, 130); rot(); cv.dispatchEvent(new Event('cambio')); };
    im.src = (raiz || '../') + 'packs/onride/volcan/poster.jpg?v=' + VER; return cv; }

  /* recorrido: muestras de ruta.json → vectores, tiempos acumulados y eventos */
  function prepara(T, r) { const N = r.V.length, v3 = (a, i) => new T.Vector3(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]), fl = a => Array.isArray(a[0]) ? [].concat.apply([], a) : a;
    const rP = fl(r.P), rF = fl(r.F), rU = fl(r.U), P = [], F = [], U = [], Lt = [], tAc = new Float32Array(N); for (let i = 0; i < N; i++) { P.push(v3(rP, i)); F.push(v3(rF, i).normalize()); U.push(v3(rU, i).normalize()); Lt.push(new T.Vector3().crossVectors(F[i], U[i]).normalize()); }
    for (let i = 1; i < N; i++) tAc[i] = tAc[i - 1] + r.paso / Math.max(.4, (r.V[i] + r.V[i - 1]) / 2);
    const ev = r.ev.map(e => Object.assign({}, e)), de = t => ev.filter(e => e.t === t);
    return Object.assign({}, r, { N, P, F, U, L: Lt, tAc, dur: tAc[N - 1], ev, de, largo: r.L, zona: r.zona || r.sala }); }

  /* UV de caja: cada cara toma las dos coordenadas que no son su normal (texturas sin estirar) */
  function cajaUV(g, k, gira) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
      if (ax >= ay && ax >= az) { u = p.getZ(i); v = p.getY(i); } else if (ay >= az) { u = p.getX(i); v = p.getZ(i); } else { u = p.getX(i); v = p.getY(i); } if (gira) uv.setXY(i, v * k, u * k); else uv.setXY(i, u * k, v * k); } uv.needsUpdate = true; return g; }

  /* ---------- sombreado común ---------- */
  const G_V = `precision highp sampler3D;
uniform mat4 uCueva;uniform highp sampler3D tLuz;uniform highp sampler3D tLuz2;uniform vec3 uVLo;uniform vec3 uVInv;uniform float uNiebla;uniform float uLuzK;
uniform vec3 uSol;uniform float uLado;uniform vec3 uSal;uniform vec3 uSalN;
float fuera(vec3 p){return mix(smoothstep(23.,27.,p.z),smoothstep(-1.5,3.,dot(p-uSal,uSalN)),uLado);}
vec3 luzVol(vec3 p,float arriba){vec3 q=(p-uVLo)*uVInv;vec3 c=mix(texture(tLuz2,q).rgb,texture(tLuz,q).rgb,arriba);c=c*c*6.;return mix(c,mix(vec3(.50,.30,.26),vec3(.50,.36,.80),arriba)*1.05,fuera(p));}
/* v52 · luz ambiente mínima de la cueva: sin ella las paredes lejos de las lámparas eran negro puro y las setas y cristales parecían colgar en el aire */
vec3 piso(vec3 p,float e){return vec3(.2,.142,.115)*clamp(1.4/e,.9,3.2)*(1.-fuera(p));}   /* ... y se compensa con la exposición del ojo: donde la cueva es clara (exposición baja) el suelo de luz sube, donde es oscura se queda */
vec3 solDe(vec3 p,vec3 n){return fuera(p)*vec3(2.7,1.15,.40)*max(dot(n,uSol),0.);}
vec4 niebla(vec3 p,vec3 cam){vec3 d=p-cam;float l=length(d);float a=1.-exp(-l*uNiebla*(1.+.35*smoothstep(8.,-10.,d.y)));
vec3 c=(luzVol(cam+d*.3,.5)+luzVol(cam+d*.75,.5))*.5;float f=fuera(cam+d*.6);float hs=max(dot(normalize(d.xz+vec2(1e-4)),normalize(uSol.xz)),0.);return vec4(mix(c*.42+vec3(.002,.0018,.002),mix(vec3(.27,.15,.31),vec3(1.05,.40,.13),hs*hs*(.35+.65*hs)),f),a);}`;
  const G_F = `uniform vec3 uFaro;uniform vec3 uFaroD;uniform float uFaroK;uniform float uExp;uniform float uT;uniform vec4 uFg;
vec3 faro(vec3 p,vec3 n,vec3 v,vec3 alb,float rug,float metal){vec3 L=uFaro-p;float d2=dot(L,L);vec3 l=L*inversesqrt(d2);float cono=smoothstep(.70,.94,dot(-l,uFaroD));
float at=uFaroK*(cono+.06)/(1.+d2*.045);float nl=max(dot(n,l),0.);vec3 h=normalize(l+v);float sp=pow(max(dot(n,h),0.),mix(70.,5.,rug))*(1.-rug)*(1.-rug)*3.;
vec3 Lf=uFg.xyz-p;float df=dot(Lf,Lf);vec3 fg=vec3(1.,.42,.10)*uFg.w*(max(dot(n,Lf*inversesqrt(df)),0.)*.85+.15)*alb/(1.+df*.012);
return vec3(1.,.80,.55)*at*nl*(alb+sp*mix(vec3(.22),alb*3.,metal))+fg;}
/* v44.7 · grietas de lava: una red de líneas curvas en el espacio (vale 0 en la grieta) */
vec3 hGr(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
/* v52 · grietas como costra de basalto que se enfría: red de celdas (Voronoi), unas juntas se abren y otras se cierran; ya no hay alambres ni estrellas */
float grieta(vec3 p){vec3 i=floor(p),f=fract(p);float d1=9.,d2=9.;vec3 c1=vec3(0.),c2=vec3(0.);
for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(float(x),float(y),float(z)),id=i+g,r=g+hGr(id)-f;float d=dot(r,r);if(d<d1){d2=d1;c2=c1;d1=d;c1=id;}else if(d<d2){d2=d;c2=id;}}
float k=fract(sin(dot(c1+c2,vec3(12.9898,78.233,37.719)))*43758.5453);return (sqrt(d2)-sqrt(d1)+smoothstep(.5,.92,k)*.7)*.75;}
vec3 cine(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}`;
  const ROCA_V = G_V + `
uniform float uExp;attribute vec4 aLuz;attribute vec4 aDir;attribute vec4 aMix;
varying vec3 vP;varying vec3 vN;varying vec3 vE;varying vec3 vD;varying vec4 vMx;varying float vAO;varying vec4 vF;varying vec3 vCam;
void main(){vP=position;vN=normal;vE=aLuz.rgb*aLuz.rgb*6.+vec3(.2,.142,.115)*clamp(1.4/uExp,.9,3.2)*(.4+.6*aLuz.a);vAO=aLuz.a;vD=aDir.xyz;vMx=vec4(aMix.rgb,aDir.w);
vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(position,vCam);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const ROCA_F = `uniform sampler2D tA1;uniform sampler2D tA2;uniform sampler2D tB1;uniform sampler2D tB2;
varying vec3 vP;varying vec3 vN;varying vec3 vE;varying vec3 vD;varying vec4 vMx;varying float vAO;varying vec4 vF;varying vec3 vCam;
` + G_F + `
void main(){vec3 n0=normalize(vN);vec3 bw=pow(abs(n0),vec3(5.));
vec2 ux=vP.zy*.21,uy=vP.xz*.17,uz=vP.xy*.21;
vec4 ax=texture2D(tA1,ux),ay=texture2D(tB1,uy),az=texture2D(tA1,uz);
vec4 px=texture2D(tA2,ux),py=texture2D(tB2,uy),pz=texture2D(tA2,uz);
bw*=vec3(px.a,py.a,pz.a)+.18;bw/=bw.x+bw.y+bw.z;                          /* el relieve decide en las transiciones */
vec4 a=ax*bw.x+ay*bw.y+az*bw.z;a.rgb=pow(a.rgb,vec3(2.2));float tao=px.b*bw.x+py.b*bw.y+pz.b*bw.z,alt=px.a*bw.x+py.a*bw.y+pz.a*bw.z;
vec2 gx=px.xy*2.-1.,gy=py.xy*2.-1.,gz=pz.xy*2.-1.;gx.y=-gx.y;gy.y=-gy.y;gz.y=-gz.y;gx*=1.25;gy*=1.25;gz*=1.25;
vec3 tx=vec3(gx+n0.zy,abs(sqrt(max(0.,1.-dot(gx,gx))))*n0.x),ty=vec3(gy+n0.xz,abs(sqrt(max(0.,1.-dot(gy,gy))))*n0.y),tz=vec3(gz+n0.xy,abs(sqrt(max(0.,1.-dot(gz,gz))))*n0.z);
vec3 n=normalize(tx.zyx*bw.x+ty.xzy*bw.y+tz.xyz*bw.z);
vec3 alb=a.rgb*mix(.62,1.5,vMx.r);alb=mix(alb,vec3(.50,.36,.07)*(.5+alt),vMx.b*.55);alb*=1.55;       /* tinte por zonas y azufre junto a la lava */
float rug=clamp(a.a*mix(1.05,.55,vMx.g),.12,1.);
float k=length(vD);vec3 ld=vD/max(k,.001);float sh=mix(1.,clamp(max(dot(n,ld),0.)/max(dot(n0,ld),.3),0.,1.9),clamp(k*1.25,0.,1.));
vec3 v=normalize(vCam-vP);vec3 E=vE*sh*mix(1.,tao,.85);
vec3 col=alb*E;
vec3 h=normalize(ld+v);col+=vE*k*pow(max(dot(n,h),0.),mix(48.,6.,rug))*(1.-rug)*(1.-rug)*.7;                /* brillo de la roca húmeda */
col+=faro(vP,n,v,alb,rug,0.);
float cal=vMx.a,gr=smoothstep(.46,.16,alt),pul=.78+.22*sin(uT*1.3+vP.x*.23+vP.z*.19);                          /* grietas de lava encendidas */
col+=(vec3(1.,.24,.03)*gr*cal*cal*5.+vec3(1.,.62,.18)*gr*gr*cal*cal*cal*6.)*pul+vec3(1.,.2,.03)*cal*cal*.05*alb;
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
  const ATR_V = G_V + `
uniform float uExp;varying vec3 vP;varying vec3 vN;varying vec3 vE;varying vec2 vUv;varying vec4 vF;varying vec3 vCam;uniform vec2 uRep;
#ifdef USE_INSTANCING_COLOR
varying vec3 vCol;
#endif
#ifdef AOV
attribute vec4 color;
#endif
#ifdef LAVALUZ
varying float vAO;
#endif
void main(){vec4 lp=vec4(position,1.);vec3 ln=normal;
#ifdef USE_INSTANCING
lp=instanceMatrix*lp;ln=mat3(instanceMatrix)*ln;
#endif
#ifdef USE_INSTANCING_COLOR
vCol=instanceColor;
#endif
vec4 wp=modelMatrix*lp;vP=(uCueva*wp).xyz;vN=normalize(mat3(uCueva)*mat3(modelMatrix)*ln);vUv=uv*uRep;
#if defined(LARGO) && defined(USE_INSTANCING)
vUv=vec2(position.y*length(instanceMatrix[1].xyz)*.9,(position.x+position.z)*1.6+instanceMatrix[3].x*.37);
#endif

vE=luzVol(vP+vN*.7,vN.y*.5+.5)*uLuzK+solDe(vP,vN)+piso(vP,uExp)*.7;
#ifdef AOV
vE=luzVol(vP+vN*.7,vN.y*.5+.5)*uLuzK*(.3+.7*color.r)+solDe(vP,vN)*smoothstep(.3,.72,color.r)+piso(vP,uExp)*.7*(.4+.6*color.r);
#endif
#ifdef LAVALUZ
vAO=color.r;
#endif
#ifdef FAUCES
{float dn=length(vec2(vP.x,vP.y-1.9));float som=max(smoothstep(4.4,6.6,dn),smoothstep(25.3,26.8,vP.z));vE*=.16+.84*som;}
#endif
vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const ATR_F = `uniform sampler2D t1;uniform sampler2D t2;uniform vec3 uTinte;uniform float uMetal;uniform float uRug;uniform vec3 uEmi;uniform vec2 uGr;
#ifdef LAVALUZ
varying float vAO;
#endif
varying vec3 vP;varying vec3 vN;varying vec3 vE;varying vec2 vUv;varying vec4 vF;varying vec3 vCam;
` + G_F + `
void main(){vec4 a=texture2D(t1,vUv),b=texture2D(t2,vUv);vec3 alb=pow(a.rgb,vec3(2.2))*uTinte;float rug=clamp(a.a*uRug,.1,1.),metal=uMetal<0.?b.a:uMetal;
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
vec3 d1=dFdx(vP),d2=dFdy(vP);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 tg=d1*u2.y-d2*u1.y,bt=d2*u1.x-d1*u2.x;float il=inversesqrt(max(max(dot(tg,tg),dot(bt,bt)),1e-12));
vec2 g=b.xy*2.-1.;g.y=-g.y;n=normalize(tg*il*g.x+bt*il*g.y+n*sqrt(max(0.,1.-dot(g,g))));
vec3 v=normalize(vCam-vP);vec3 col=alb*vE*mix(1.,b.b,.8)*(1.-metal*.45);
col+=vE*mix(.04,.9,metal)*mix(vec3(1.),alb*2.,metal)*pow(1.-max(dot(n,v),0.),3.)*(1.-rug*.7);
col+=faro(vP,n,v,alb,rug,metal)+uEmi;
#ifdef LAVALUZ
col+=alb*vec3(1.,.42,.1)*uGr.y*(.4+.6*clamp(.5-n.y*.8,0.,1.))*(.08+.92*vAO*vAO);   /* v48.3 · la lava alumbra la talla desde abajo; los huecos quedan oscuros */
#endif
#ifdef GRIETAS
{float gr=grieta(vP*uGr.x);col=col*(.3+.7*smoothstep(0.,.22,gr))+vec3(1.,.26,.035)*smoothstep(.075,0.,gr)*(1.+1.7*smoothstep(.028,0.,gr))*uGr.y*(.8+.3*sin(uT*.9+vP.x+vP.z));}
#endif
#ifdef ASCUAS
{vec2 q=vP.xz*8.;vec2 ce=floor(q);float h=fract(sin(dot(ce,vec2(12.9898,78.233)))*43758.5453);float on=step(.955,h)*(.45+.55*sin(uT*(1.2+h*3.)+h*90.))*smoothstep(.5,.12,length(fract(q)-.5));col+=vec3(1.,.34,.05)*max(on,0.)*uGr.y;}
#endif
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
  const LAVA_V = G_V + `
varying vec3 vP;varying vec2 vUv;varying vec4 vF;varying vec3 vE;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vP=(uCueva*wp).xyz;vUv=uv;vE=luzVol(vP+vec3(0.,1.5,0.),1.);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,cam);vF.a*=.55;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const LAVA_F = `uniform sampler2D tC;uniform sampler2D tE;uniform vec2 uFlujo;uniform float uK;uniform float uViva;varying vec3 vP;varying vec2 vUv;varying vec4 vF;varying vec3 vE;
` + G_F + `
void main(){vec2 u=vUv;float t=uT;vec2 w=.035*vec2(sin(u.y*5.+t*.23),cos(u.x*5.-t*.19));
vec2 f1=u+uFlujo*t+w,f2=u*.57-uFlujo*t*.6-w*1.7+.37;
vec3 e1=pow(texture2D(tE,f1).rgb,vec3(2.2)),e2=pow(texture2D(tE,f2).rgb,vec3(2.2)),cr=pow(texture2D(tC,f1).rgb,vec3(2.2));
float pul=.8+.2*sin(t*.9+u.x*2.+u.y*1.7);vec3 em=e1*6.5+e2*2.4;float cal=max(em.r,max(em.g,em.b));
vec3 col=cr*vE*.6+(em*vec3(1.,.72,.5)+vec3(1.,.75,.35)*cal*cal*.22)*uK*pul;
col+=vec3(1.,.30,.035)*uViva*(.35+.65*smoothstep(.02,.5,cal))*pul;   /* v44.7 · lava viva (la de fuera): un fondo naranja bajo la costra */
col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`;
  /* v43.7 · flora luminiscente (en lugar de los cristales, que quedan para MADMINE): setas de sombrero moteado y laminillas encendidas, zarcillos que cuelgan del techo
     con pulsos de luz que bajan, hongos de repisa y manchas de liquen. Todo late despacio y se aviva cuando pasas cerca. TIPO: 0 sombrero, 1 tallo, 2 zarcillo, 3 liquen. */
  const BIO_V = G_V + `
uniform float uT;attribute vec3 aVis;uniform vec3 uVis;varying vec3 vP;varying vec3 vN;varying vec3 vL;varying vec3 vC;varying vec4 vF;varying vec3 vCam;varying float vFa;
void main(){if(!((aVis.y>uVis.x-75.&&aVis.x<uVis.x+95.)||(aVis.z>.5&&aVis.z<1.5&&uVis.y>.5)||(aVis.z>1.5&&uVis.z>.5))){gl_Position=vec4(2.,2.,2.,1.);return;}   /* v52 · cada seta solo existe mientras se dibuja el trozo de roca en que está pegada */
vec3 p=position;vec3 o=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vFa=fract(sin(dot(o,vec3(12.9898,78.233,37.719)))*43758.5453);
#if TIPO==2
float k=p.y*p.y;float b=pow(.5+.5*sin(-p.y*16.-uT*1.6+vFa*40.),8.);p.xz*=1.+2.6*b;p.x+=sin(uT*.9+vFa*30.)*.9*k;p.z+=cos(uT*.7+vFa*17.)*.7*k;
#endif
#if TIPO==0
p.y+=sin(uT*1.3+vFa*20.)*.03;
#endif
vL=position;vec4 wp=modelMatrix*instanceMatrix*vec4(p,1.);vP=(uCueva*wp).xyz;vN=normalize(mat3(uCueva)*mat3(modelMatrix)*mat3(instanceMatrix)*normal);vC=instanceColor;
vCam=(uCueva*vec4(cameraPosition,1.)).xyz;vF=niebla(vP,vCam);gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const BIO_F = `varying vec3 vP;varying vec3 vN;varying vec3 vL;varying vec3 vC;varying vec4 vF;varying vec3 vCam;varying float vFa;
` + G_F + `
void main(){vec3 n=normalize(vN),v=normalize(vCam-vP);float d=distance(vP,vCam);float cerca=1.-smoothstep(5.,24.,d);
float late=.72+.28*sin(uT*(.8+vFa*.7)+vFa*50.);float viva=late*(.5+1.15*cerca)+.35*cerca*max(0.,sin(d*.9-uT*3.2));float fr=pow(1.-abs(dot(n,v)),2.);vec3 col;float al=1.;
#if TIPO==0
float r=length(vL.xz),an=atan(vL.z,vL.x);float abajo=step(vL.y,.165)*step(r,.93);float motas=smoothstep(.55,.9,sin(an*5.+vFa*30.+r*4.)*sin(r*11.+vFa*9.));
float borde=smoothstep(.72,1.,r);col=vC*(.07+1.5*motas+.9*borde)*viva;col=mix(col,vC*(.55+.75*pow(.5+.5*sin(an*26.),2.))*viva*1.5,abajo);col+=vC*fr*.5*viva;
#elif TIPO==1
col=vC*(.05+.55*vL.y*vL.y)*viva+vC*fr*.25*viva;
#elif TIPO==2
float b=pow(.5+.5*sin(-vL.y*16.-uT*1.6+vFa*40.),8.);col=vC*(.16+2.2*b+.5*smoothstep(-.9,-1.,vL.y))*viva;
#else
float r=length(vL.xy),an=atan(vL.y,vL.x);float rr=r+.16*sin(an*3.+vFa*20.)+.08*sin(an*7.+vFa*9.);float ven=pow(.5+.5*sin(an*(5.+floor(vFa*5.))+sin(r*9.+vFa*5.)*.8+sin(an*2.+vFa*11.)*1.3),4.)*(.3+.7*r)*(.6+.4*sin(r*23.+an*3.))+.35*smoothstep(.3,0.,r);
al=(1.-smoothstep(.55,.95,rr))*(1.-vF.a);col=vC*(.18+1.1*ven)*viva*al;gl_FragColor=vec4(cine(col),1.);return;
#endif
col=mix(col,vF.rgb,vF.a*.8);gl_FragColor=vec4(cine(col),1.);}`;
  const HALO_V = G_V + `
attribute vec4 aC;attribute vec4 aK;varying vec2 vQ;varying vec4 vK;varying float vA;uniform float uT2;
void main(){vec4 mv=modelViewMatrix*vec4(aC.xyz,1.);float fl=1.;if(aK.a>0.)fl=.82+.18*sin(uT2*13.+aK.a*40.)*sin(uT2*7.3+aK.a*71.);
mv.xy+=position.xy*aC.w*(.9+.1*fl);vQ=position.xy;vK=vec4(aK.rgb*fl,1.);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;float l=length(aC.xyz-cam);vA=exp(-l*uNiebla*.8)*smoothstep(.4,2.2,l);gl_Position=projectionMatrix*mv;}`;
  const HALO_F = `varying vec2 vQ;varying vec4 vK;varying float vA;uniform float uExp;
void main(){float d=length(vQ);if(d>1.)discard;float a=pow(1.-d,2.6)+pow(max(0.,1.-d*3.5),2.)*1.5;gl_FragColor=vec4(vK.rgb*a*vA*min(uExp,1.6),1.);}`;

  /* ---------- sonido 3D ---------- */
  function sonido() { let A; try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } try { A.resume(); } catch (e) {}
    const sr = A.sampleRate, M = A.createGain(); M.gain.value = 0; M.gain.setTargetAtTime(.5, A.currentTime, .4);   /* v43.5 · antes .95: los ruidos del viaje sonaban más fuerte que la música y la tapaban */
    const comp = A.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .22;
    /* v43.5 · fuera el subgrave (< 80 Hz): en los altavoces de unas gafas no se oye y solo hace distorsionar y bombear al limitador */
    const pa1 = A.createBiquadFilter(), pa2 = A.createBiquadFilter(); pa1.type = pa2.type = 'highpass'; pa1.frequency.value = pa2.frequency.value = 80; pa1.Q.value = .6; pa2.Q.value = .9; M.connect(pa1); pa1.connect(pa2); pa2.connect(comp);
    /* v43.1 · detrás, un limitador: los golpes fuertes (juntas del raíl, explosiones) ya no saturan al sumarse con la música */
    const lim = A.createDynamicsCompressor(); lim.threshold.value = -7; lim.knee.value = 4; lim.ratio.value = 18; lim.attack.value = .004; lim.release.value = .3; const pos = A.createGain(); pos.gain.value = .46; comp.connect(lim); lim.connect(pos); pos.connect(A.destination);   /* v43.5 · el compresor y el limitador del navegador suben solos el volumen (unos 10 dB entre los dos): se devuelve a su sitio, por debajo de la música */
    /* v43.1 · sonidos grabados (rodar sobre el raíl, chapuzón, guacamayos, murciélagos): `carga` los baja, `toca` los suelta en un punto y `capaM` es un lazo pegado a la cabeza cuyo volumen se lleva con `vol` */
    const MU = {}, carga = (n, url) => fetch(url).then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).then(b => { MU[n] = b; return b; }).catch(() => null);
    const toca = (n, o) => { const b = MU[n]; if (!b) return false; const t = A.currentTime + (o.en || 0), sc = A.createBufferSource(), g = A.createGain(); sc.buffer = b; sc.playbackRate.value = o.rate || 1; g.gain.value = o.vol === undefined ? 1 : o.vol; sc.connect(g);
      const pp = pan(o.ref || 4); pon(pp, o.p[0], o.p[1], o.p[2]); sal(g, pp, o.rev === undefined ? .3 : o.rev); sc.start(t); return true; };
    const capaM = (n, url) => { const g = A.createGain(); g.gain.value = 0; g.connect(M); const c = { g, s: null }; carga(n, url).then(b => { if (!b || A.state === 'closed') return; const sc = A.createBufferSource(); sc.buffer = b; sc.loop = true; sc.connect(g); sc.start(); c.s = sc; }); return c; };
    /* reverberación de cueva: dos respuestas (galería corta, caverna larga) hechas con ruido que se apaga */
    const ir = (dur, osc) => { const b = A.createBuffer(2, sr * dur | 0, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, k = 1 - Math.exp(-t * osc - .02); lp += ((Math.random() * 2 - 1) - lp) * (1 - k * .93); d[i] = lp * Math.pow(1 - t, 2.6) * (i < sr * .012 ? i / (sr * .012) : 1); } } return b; };
    const rvC = A.createConvolver(), rvL = A.createConvolver(), gC = A.createGain(), gL = A.createGain(), envio = A.createGain(); rvC.buffer = ir(1.1, 5); rvL.buffer = ir(4.6, 3); gC.gain.value = .5; gL.gain.value = 0; envio.connect(rvC); envio.connect(rvL); rvC.connect(gC); rvL.connect(gL); gC.connect(M); gL.connect(M);
    const nb = A.createBuffer(1, sr * 2, sr), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const br = A.createBuffer(1, sr * 3, sr), e = br.getChannelData(0); let b = 0; for (let i = 0; i < e.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; e[i] = b * 3.5; }
    const pan = (ref, rol) => { const p = A.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = ref || 3; p.rolloffFactor = rol === undefined ? 1 : rol; p.maxDistance = 400; return p; };
    const pon = (p, x, y, z) => { if (p.positionX) { const t = A.currentTime; p.positionX.setValueAtTime(x, t); p.positionY.setValueAtTime(y, t); p.positionZ.setValueAtTime(z, t); } else p.setPosition(x, y, z); };
    const sal = (nodo, p, rev) => { nodo.connect(p); p.connect(M); if (rev) { const g = A.createGain(); g.gain.value = rev; p.connect(g); g.connect(envio); } };
    /* capas continuas: ruido filtrado en un punto del espacio (lava, cascada, río) o pegado a la cabeza (viento, ruedas) */
    const capa = (buf, tipo, f, q, p, rev) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = Math.random(); const fl = A.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g);
      if (p) sal(g, p, rev); else { g.connect(M); if (rev) { const r = A.createGain(); r.gain.value = rev; g.connect(r); r.connect(envio); } } s.start(0, Math.random() * 1.5); return { g, fl, p }; };
    const vol = (c, v, tc) => c.g.gain.setTargetAtTime(v, A.currentTime, tc || .08);
    /* golpes sueltos en un punto: ruido filtrado que se apaga (juntas del raíl, rocas, madera que se parte, chispas) */
    const golpe = (o) => { const t = A.currentTime + (o.en || 0), s = A.createBufferSource(); s.buffer = o.grave ? br : nb; const fl = A.createBiquadFilter(); fl.type = o.tipo || 'bandpass'; fl.frequency.setValueAtTime(o.f, t); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur); fl.Q.value = o.q || 1.4;
      const g = A.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(Math.min(o.vol, 1.1), t + (o.at || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + o.dur); s.connect(fl); fl.connect(g); const p = pan(o.ref || 2.5); pon(p, o.p[0], o.p[1], o.p[2]); sal(g, p, o.rev === undefined ? .5 : o.rev); s.start(t, Math.random() * 1.5); s.stop(t + o.dur + .1); };
    const bum = (vol_, p, f) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), pp = pan(4); pon(pp, p[0], p[1], p[2]); vol_ = Math.min(vol_, 1.2) * .7; o.frequency.setValueAtTime((f || 110) * 1.7, t); o.frequency.exponentialRampToValueAtTime(120, t + .45); g.gain.setValueAtTime(vol_, t);   /* v43.5 · el bombazo, una octava más arriba y con tope: se oye en altavoz pequeño y no satura */ g.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(g); sal(g, pp, .7); o.start(t); o.stop(t + .75);
      golpe({ p, vol: vol_ * .9, f: 380, dur: .4, ref: 4 }); golpe({ p, vol: vol_ * .5, f: 2300, dur: .2, ref: 4 }); };
    const blup = (vol_, p) => { const t = A.currentTime, o = A.createOscillator(), g = A.createGain(), pp = pan(9); pon(pp, p[0], p[1], p[2]); const f = 95 + Math.random() * 110; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.7, t + .13); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol_, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .19); o.connect(g); sal(g, pp, .8); o.start(t); o.stop(t + .22); };
    /* gota de agua con eco y campanilla de cristal */
    const tono = (o) => { const t = A.currentTime, os = A.createOscillator(), g = A.createGain(), pp = pan(o.ref || 3); pon(pp, o.p[0], o.p[1], o.p[2]); os.type = 'sine'; os.frequency.setValueAtTime(o.f, t); if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur * .3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + (o.at || .005)); g.gain.exponentialRampToValueAtTime(.0006, t + o.dur); os.connect(g); sal(g, pp, o.rev === undefined ? 1.2 : o.rev); os.start(t); os.stop(t + o.dur + .05); };
    const oye = (px, py, pz, fx, fy, fz, ux, uy, uz) => { const l = A.listener; if (l.positionX) { const t = A.currentTime; l.positionX.setValueAtTime(px, t); l.positionY.setValueAtTime(py, t); l.positionZ.setValueAtTime(pz, t); l.forwardX.setValueAtTime(fx, t); l.forwardY.setValueAtTime(fy, t); l.forwardZ.setValueAtTime(fz, t); l.upX.setValueAtTime(ux, t); l.upY.setValueAtTime(uy, t); l.upZ.setValueAtTime(uz, t); } else { l.setPosition(px, py, pz); l.setOrientation(fx, fy, fz, ux, uy, uz); } };
    /* v52.3 · rodadura común (ORMUNDOS.rodadura): rumor de ruedas, «ta-tac» de las juntas, chirrido en curva, gravilla de la isla y tablones del puente; sale por el mismo bus M */
    const rod = window.ORMUNDOS && ORMUNDOS.rodadura ? ORMUNDOS.rodadura(A, M, { tipo: 'metal', nivel: .5, junta: 40, rev: envio }) : null;
    /* v52.85 · explosión con el sonido real de Josep (fx-expl-a/b/c) en la posición del estallido, más el bombazo grave; cada estallido visible lleva su FX */
    let bK = 0; const boom = (vol_, p, ref, rate) => { const n = 'x' + 'abc'[bK++ % 3]; if (!toca(n, { p, vol: Math.min(1.6, vol_), ref: ref || 40, rev: .45, rate: rate || (.9 + Math.random() * .2) })) return false; bum(vol_ * .8, p, 70); return true; };
    return { A, M, boom, buf: n => MU[n], rod, fin: window.ORMUNDOS && ORMUNDOS.finSonido ? ORMUNDOS.finSonido(A, pos, .46) : null, nb, br, pan, pon, capa, vol, golpe, bum, blup, tono, oye, carga, toca, capaM, libre(k) { envio.gain.setTargetAtTime(1 - k * .93, A.currentTime, .35); }, sala(k) { gL.gain.setTargetAtTime(.75 * k, A.currentTime, .5); gC.gain.setTargetAtTime(.55 * (1 - k * .6), A.currentTime, .5); },
      para() { try { M.gain.setTargetAtTime(0, A.currentTime, .12); setTimeout(() => { try { A.close(); } catch (e) {} }, 500); } catch (e) {} } }; }

  const hazAcum = (T, geos) => () => { const P = [], Nn = [], Uv = [], I = [], m4 = new T.Matrix4(), e = new T.Euler(), qq = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(1, 1, 1);
      const mete = (g) => { const b = P.length / 3, p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv.array, ix = g.index.array; for (let i = 0; i < p.length; i++) { P.push(p[i]); Nn.push(n[i]); } for (let i = 0; i < u.length; i++) Uv.push(u[i]); for (let i = 0; i < ix.length; i++) I.push(ix[i] + b); g.dispose(); };
      return { caja(w, h, d, x, y, z, rx, ry, rz, k) { const g = cajaUV(new T.BoxGeometry(w, h, d), k || 1.1, h > w && h > d); e.set(rx || 0, ry || 0, rz || 0); qq.setFromEuler(e); m4.compose(v1.set(x, y, z), qq, v2); g.applyMatrix4(m4); mete(g); },
        cajaM(w, h, d, M, k) { const g = cajaUV(new T.BoxGeometry(w, h, d), k || 1.1, h > w && h > d); g.applyMatrix4(M); mete(g); }, geo(g) { mete(g); },
        malla(m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Uv, 2)); g.setIndex(I); geos.push(g); const o = new T.Mesh(g, m); o.frustumCulled = false; return o; } }; };
  /* la vagoneta, aparte, para poder reutilizarla en otros viajes: tablones con flejes, llantas (userData.ruedas), farol y punto del foco (userData.foco) */
  function hazVagoneta(T, Acum, piezas, m) { const G = new T.Group(); G.userData.ruedas = [];
    const mad = Acum(), hie = Acum(), Y0 = -.84, HL = .46, HF = .30, HB = .54, Z0 = -1.06, Z1 = .52, LZ = Z1 - Z0, ZC = (Z0 + Z1) / 2, AB = .47, AT = .58, inc = Math.atan2(AT - AB, HL);
        mad.caja(AB * 2 + .06, .05, LZ, 0, Y0, ZC, 0, 0, 0, 1.6);                                                                       /* suelo */
        [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) mad.caja(.045, HL / 3 - .008, LZ - .02, sd * (AB + (k + .5) / 3 * (AT - AB) + .02), Y0 + (k + .5) * HL / 3, ZC, 0, 0, -sd * inc, 1.6 + k * .13);        /* costados: tres tablones abiertos hacia fuera */
          hie.caja(.055, .05, LZ + .1, sd * (AT + .035), Y0 + HL + .012, ZC, 0, 0, 0, 2); [Z0 + .1, ZC, Z1 - .1].forEach(z => hie.caja(.05, HL + .06, .075, sd * ((AB + AT) / 2 + .05), Y0 + HL / 2, z, 0, 0, -sd * inc, 2)); });
        for (let k = 0; k < 2; k++) mad.caja(AB * 2 + .2 + k * .08, HF / 2 - .008, .045, 0, Y0 + (k + .5) * HF / 2, Z0 - .02 - k * .035, -.22, 0, 0, 1.6);            /* frente bajo e inclinado */
        for (let k = 0; k < 3; k++) mad.caja(AB * 2 + .14 + k * .07, HB / 3 - .008, .045, 0, Y0 + (k + .5) * HB / 3, Z1 + .02 + k * .02, .12, 0, 0, 1.6);           /* respaldo */
        hie.caja(AT * 2 + .02, .05, .055, 0, Y0 + HF + .01, Z0 - .075, 0, 0, 0, 2); hie.caja(AT * 2 + .1, .05, .055, 0, Y0 + HB + .012, Z1 + .07, 0, 0, 0, 2);
        [-1, 1].forEach(sd => { hie.caja(.05, .05, .32, sd * (AT + .02), Y0 + (HF + HL) / 2 + .02, Z0 + .09, -.5, 0, 0, 2); hie.caja(.07, .07, LZ + .34, sd * .36, Y0 - .06, ZC, 0, 0, 0, 2); });      /* largueros del bastidor */
        [Z0 + .3, Z1 - .32].forEach(z => hie.caja(1.16, .06, .06, 0, -.92, z, 0, 0, 0, 2)); [Z0 - .2, Z1 + .2].forEach(z => hie.caja(.9, .11, .07, 0, Y0 - .06, z, 0, 0, 0, 2));                             /* ejes y topes */
        hie.caja(.035, .26, .035, .5, -.70, Z0 + .04, 0, 0, 0, 2); hie.caja(.12, .02, .12, .5, -.585, Z0 + .04, 0, 0, 0, 2);                                                                               /* soporte del farol */
        const rem = new T.SphereGeometry(.016, 6, 4), rg0 = new T.BufferGeometry().copy(rem); rem.dispose(); [-1, 1].forEach(sd => [Z0 + .1, ZC, Z1 - .1].forEach(z => { for (let j = 0; j < 4; j++) { const g2 = rg0.clone(); g2.translate(sd * (AB + .075 + (j + .5) / 4 * (AT - AB)), Y0 + (j + .5) * HL / 4, z); hie.geo(g2); } }));
        for (let i = 0; i < 12; i++) [-1, 1].forEach(sd => { const g2 = rg0.clone(); g2.translate(sd * (AT + .035), Y0 + HL + .04, Z0 + .04 + i / 11 * (LZ - .08)); hie.geo(g2); }); rg0.dispose();
        G.add(mad.malla(m.mad), hie.malla(m.hie));
        const rq = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2); [[-1, Z0 + .3], [1, Z0 + .3], [-1, Z1 - .32], [1, Z1 - .32]].forEach(([sd, z]) => { const r = new T.Mesh(piezas.llanta, m.lla), piv = new T.Group(); r.quaternion.copy(rq); r.scale.set(1.02, 1.02, .75); piv.position.set(sd * .55, -.905, z); piv.add(r); G.add(piv); G.userData.ruedas.push(piv); r.frustumCulled = false; });
        const f1 = new T.Mesh(piezas.farol, m.far), mCri2 = new T.MeshBasicMaterial({ color: new T.Color(4.5, 2.9, 1.3) }), f2 = new T.Mesh(piezas.farol_cristal, mCri2); G.userData.cristal = mCri2; [f1, f2].forEach(f => { f.position.set(.5, -.575, Z0 + .04); f.scale.setScalar(1.0); f.frustumCulled = false; G.add(f); }); G.userData.foco = new T.Vector3(.5, -.44, Z0 + .04);
    return G; }
  /* v41.1 · ORMUNDOS.vagoneta(T, { raiz, R, lampara }) → Promise<Group>: la misma vagoneta con materiales normales de three.js (le afectan las luces de la escena).
     userData.ruedas = los cuatro pivotes (girar rotation.x), userData.foco = punto del farol, userData.luz = PointLight si lampara, userData.quita() libera todo. */
  function vagoneta(T, op) { op = op || {}; const raiz = op.raiz || '../', B = raiz + 'packs/onride/volcan/', q = '?v=' + VER, geos = [], texs = [], mts = [];
    const lib = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = () => { s.remove(); ok(); }; s.onerror = ko; document.head.appendChild(s); });
    return (async () => { if (!T.GLTFLoader) await lib('lib/gltf.js'); if (!T.KTX2Loader) await lib('lib/ktx2.js?v=' + VER);
      const rP = op.R ? null : new T.WebGLRenderer(), KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(op.R || rP);
      const ktx = n => new Promise((ok, ko) => KL.load(B + 'tex/' + n + '_1.ktx2' + q, tx => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 4; tx.encoding = T.sRGBEncoding; tx.needsUpdate = true; texs.push(tx); ok(tx); }, undefined, ko));
      const [at, tM, tH, tL, tF] = await Promise.all([new Promise((ok, ko) => new T.GLTFLoader().load(B + 'atrezo.glb' + q, ok, undefined, ko)), ktx('madera'), ktx('hierro'), ktx('llanta'), ktx('farol')]);
      KL.dispose(); if (rP) { rP.dispose(); if (rP.forceContextLoss) rP.forceContextLoss(); }
      const piezas = {}; at.scene.traverse(o => { if (o.isMesh) { piezas[o.name] = o.geometry; geos.push(o.geometry); } });
      const st = (map, col, rug, met) => { const m = new T.MeshStandardMaterial({ map, color: col, roughness: rug, metalness: met }); mts.push(m); return m; };
      const G = hazVagoneta(T, hazAcum(T, geos), piezas, { mad: st(tM, 0xb09a86, .85, 0), hie: st(tH, 0x8a7f78, .6, .7), lla: st(tL, 0xffffff, .6, .7), far: st(tF, 0xffffff, .5, .6) }); mts.push(G.userData.cristal);
      if (op.lampara) { const l = new T.PointLight(0xffc27a, 1.4, 9, 1.6); l.position.copy(G.userData.foco); G.add(l); G.userData.luz = l; }
      G.userData.quita = () => { if (G.parent) G.parent.remove(G); geos.forEach(g => g.dispose()); texs.forEach(t => t.dispose()); mts.forEach(m => m.dispose()); };
      return G; })(); }
  function monta(S, op) { op = op || {}; const T = THREE, raiz = op.raiz || '../', B = raiz + 'packs/onride/volcan/', q = '?v=' + VER;
    const K = h => { const c = new T.Color(h); return T.sRGBEncoding ? c.convertSRGBToLinear() : c; };
    const W = new T.Group(); W.matrixAutoUpdate = false; W.visible = false; S.add(W); const C = new T.Group(); S.add(C);
    S.background = new T.Color(0x000000); S.fog = null;
    let R = null, listo = false, fin = false, t = 0, pausa = true, yaw = 0, cuenta = 0, MV = null, VEH = null, MS = null, OX = 0, SN = null, volMus = null, expo = 1.6, rProp = null, S0E = 0, S1E = 1e9, ISLA = null, enIsla = false, FGO = null, fgK = 0, tFg = 0, tErup = 0, tEA = 6; const UHUMO = { value: .05 }; const fgP = new T.Vector3(), EXPL = [], enLaIsla = s => S0E ? Math.max(cl((S0E - 6 - s) / 16, 0, 1), cl((s - S1E - 2) / 14, 0, 1)) : 0; const soloDentro = [];
    const texs = [], mats = [], geos = [];
    let TNT = null, GAP = null; const pq2 = { x: 0, y: 0, z: 0, copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }, addScaledVector(v, k) { this.x += v.x * k; this.y += v.y * k; this.z += v.z * k; return this; } };   /* v52.25 · el barril de dinamita antes del reventón: { avanza(s, dt, t), explota() } */
    /* uniformes compartidos por todos los materiales */
    const UG = { uVis: { value: new T.Vector3() }, uCueva: { value: new T.Matrix4() }, tLuz: { value: null }, uVLo: { value: new T.Vector3() }, uVInv: { value: new T.Vector3(1, 1, 1) }, uNiebla: { value: .011 }, uSol: { value: new T.Vector3(-.45, .74, .5).normalize() }, uLuzK: { value: 1.35 }, uLado: { value: 0 }, uSal: { value: new T.Vector3(0, 0, 1e6) }, uSalN: { value: new T.Vector3(0, 0, 1) }, uFg: { value: new T.Vector4(0, 0, 0, 0) }, tLuz2: { value: null },
      uFaro: { value: new T.Vector3(0, -999, 0) }, uFaroD: { value: new T.Vector3(0, 0, -1) }, uFaroK: { value: 0 }, uExp: { value: expo }, uT: { value: 0 } };
    const mat = (vs, fs, un, ex) => { const m = new T.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, UG, un || {}), vertexShader: vs, fragmentShader: fs }, ex || {})); if (vs === ROCA_V) m.side = T.DoubleSide; m.extensions.derivatives = true; mats.push(m); return m; };

    /* ---------- texturas KTX2 (Basis Universal): comprimidas también en la memoria de las gafas ---------- */
    let KL = null;
    const cargaLib = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = raiz + src; s.onload = () => { s.remove(); ok(); }; s.onerror = ko; document.head.appendChild(s); });
    const ktx = (n, rep) => new Promise((ok, ko) => KL.load(B + 'tex/' + n + '.ktx2' + q, tx => { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = rep === 0 ? 2 : 4; tx.encoding = T.LinearEncoding; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.needsUpdate = true; texs.push(tx); ok(tx); }, undefined, ko));
    const par = n => Promise.all([ktx(n + '_1'), ktx(n + '_2')]);
    const atrezo = (tp, o) => { o = o || {}; return mat(ATR_V, ATR_F, { t1: { value: tp[0] }, t2: { value: tp[1] }, uTinte: { value: new T.Vector3().fromArray(o.tinte || [1.5, 1.5, 1.5]) }, uMetal: { value: o.metal === undefined ? 0 : o.metal }, uRug: { value: o.rug || 1 }, uRep: { value: new T.Vector2(o.rep || 1, o.rep || 1) }, uEmi: { value: new T.Vector3() }, uGr: { value: new T.Vector2(o.gr ? o.gr[0] : 1, o.gr ? o.gr[1] : 2) } }, Object.assign({}, o.ex || {}, o.largo ? { defines: { LARGO: 1 } } : {})); };

    /* acumulador de cajas: muchas piezas en una sola malla (una llamada de dibujo) */
    const Acum = hazAcum(T, geos);

    /* ---------- chispas (frenos, salida de la vía, aterrizajes): partículas en el espacio de la vagoneta ---------- */
    const NCH = 320, chP = new Float32Array(NCH * 3), chV = new Float32Array(NCH * 3), chV2 = new Float32Array(NCH); let chI = 0;
    const chG = new T.BufferGeometry(); chG.setAttribute('position', new T.BufferAttribute(chP, 3)); chG.setAttribute('vida', new T.BufferAttribute(chV2, 1)); geos.push(chG);
    const chM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float vida;varying float vV;void main(){vV=vida;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(26.*vida/-mv.z,1.,16.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying float vV;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vV<=0.)discard;gl_FragColor=vec4(mix(vec3(1.,.3,.05),vec3(1.,.9,.6),vV)*(1.-d*2.)*1.8,1.);}' }); mats.push(chM);
    const chPts = new T.Points(chG, chM); chPts.frustumCulled = false; C.add(chPts);
    const chispa = (n, x, z, fuerza) => { for (let k = 0; k < n; k++) { const i = chI = (chI + 1) % NCH; chP.set([x + (Math.random() - .5) * .1, -1.1, z], i * 3); chV.set([(Math.random() - .5) * 2.4 * fuerza, Math.random() * 2.4 * fuerza, 3 + Math.random() * 5 * fuerza], i * 3); chV2[i] = 1; } };

    /* luces solo para Mevi (su material es el estándar de three.js); siguen el color del volumen de luz */
    const hemi = new T.HemisphereLight(K(0xffd9b8), K(0x6a4a3a), .7), luzM = new T.PointLight(K(0xffd2a0), .9, 5, 1.2); luzM.position.set(.5, -.3, -1.1); C.add(hemi, luzM);
    const MVm = [];   /* v43.1 · materiales de Mevi: al sol se atenúan para que la piel y la ropa no se quemen a blanco */
    const sienta = () => { if (!MV || !VEH || MS || fin || !ORMUNDOS.sientaMevi) return; const u = VEH.userData;      /* v42.7 · en el buggy, Mevi va sentada a tu izquierda, mirando al frente, sobre su alza y agarrada a su asidero */
      try { MS = ORMUNDOS.sientaMevi(T, C, MV, { x: u.mevi.x - OX, esc: .7, asiento: u.mevi.y, z: u.mevi.z, barra: { y: u.agarreMevi.y, z: u.agarreMevi.z } }); if (!MS.ok) { MS = null; MV.piv.position.set(u.mevi.x - OX, u.mevi.y - .12, u.mevi.z); MV.piv.scale.setScalar(.7); MV.piv.rotation.y = Math.PI; } } catch (e) { MS = null; } };
    if (op.mevi) op.mevi(C).then(m => { MV = m; if (fin) m.quita(); else { if (window.ORQ && ORQ.gafas) ORQ.aligeraPiel(m.piv, .5, .008, raiz).catch(() => {});   /* gafas (fase 2): Mevi a la mitad de triángulos (error ≤ 0,8 %) */ m.piv.traverse(o => { if (o.isMesh && o.material && o.material.color) MVm.push(o.material); }); m.piv.position.set(-.33, -.80, -.80); m.piv.scale.set(-.40, .40, .40); m.gira(.25); m.gesto('emocion'); sienta(); } }).catch(() => {});

    const NU = { x: 3, z: -89, rx: 8, h: 15, ext: 10.2 };   /* v53.41 · núcleo de lava: centro, radio base, alto y radio máximo (perfil con ruido ×1,23 y costra: vértices 9,8 m, ext 10,2 de margen); delante de la vía en s 676–728 (a ~30° del rumbo) y a ≥8 m de su eje contando ext (prueba_ruta.py) */ const lamparas = [], halos = [], rocasCae = [], tablas = [], ruedas = []; let cerca = () => {}, haloG = null, haloMat = null, criMat = null, lavaMats = [], trozos = [], polvo = null, rayos = null, foco = new T.Vector3(.5, -.58, -1.02);
    const AUD = { capas: {}, pts: [] };

    const carga = (async () => {
      if (!T.GLTFLoader) await cargaLib('lib/gltf.js'); if (!T.KTX2Loader) await cargaLib('lib/ktx2.js?v=' + VER);
      rProp = op.R ? null : new T.WebGLRenderer(); KL = new T.KTX2Loader().setTranscoderPath(raiz + 'lib/basis/').detectSupport(op.R || rProp);
      try { if (op.R && op.R.xr && op.R.xr.isPresenting && op.R.xr.setFoveation) op.R.xr.setFoveation(1); } catch (e) {}      // gafas: menos píxeles en los bordes, donde no se nota
      const glb = u => new Promise((ok, ko) => new T.GLTFLoader().load(B + u + q, ok, undefined, ko));
      const img = u => new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = B + u + q; });
      const [ruta, gl, at, luz, tRA, tRB, tMad, tHie, tGra, tLav, tFar, tBa1, tBa2, tCaj, tPic, tLla] = await Promise.all([fetch(B + 'ruta.json' + q).then(r => r.json()), glb('cueva.glb'), glb('atrezo.glb'), img('luz.png'),
        par('rocaA'), par('rocaB'), par('madera'), par('hierro'), par('grava'), par('lava'), par('farol'), par('barril1'), par('barril2'), par('caja'), par('pico'), par('llanta')]);
      if (fin) return; R = prepara(T, ruta); S0E = R.ext ? R.ext.s0 : 0; if (S0E) { expo = .5; UG.uExp.value = expo; } if (R.ext && R.ext.s1) { S1E = R.ext.s1; const fi = R.isla.fin; UG.uSal.value.set(fi.sale[0], fi.sale[1] + 1.9, fi.sale[2]); UG.uSalN.value.fromArray(fi.dir); } const P = R.P, N = R.N, Lv = R.lava, HC = R.hall.c, paso = R.paso, s_ = i => i * paso, ix = s => cl(Math.round(s / paso), 0, N - 1);
      /* volumen de luz: los cortes del atlas → textura 3D */
      { const v = R.vol, nx = v.n[0], ny = v.n[1], nz = v.n[2], cv = document.createElement('canvas'); cv.width = luz.width; cv.height = luz.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(luz, 0, 0); const src = cx.getImageData(0, 0, cv.width, cv.height).data;
        const t3d = (cual) => { const dat = new Uint8Array(nx * ny * nz * 4); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) { const ox = (y % v.cols) * nx, oy = (cual * v.rows + Math.floor(y / v.cols)) * nz + z; for (let x = 0; x < nx; x++) { const a = ((oy * cv.width) + ox + x) * 4, b2 = (x + nx * (y + ny * z)) * 4; dat[b2] = src[a]; dat[b2 + 1] = src[a + 1]; dat[b2 + 2] = src[a + 2]; dat[b2 + 3] = 255; } }
          const t3 = new T.Data3DTexture(dat, nx, ny, nz); t3.format = T.RGBAFormat; t3.type = T.UnsignedByteType; t3.minFilter = t3.magFilter = T.LinearFilter; t3.wrapS = t3.wrapT = t3.wrapR = T.ClampToEdgeWrapping; t3.unpackAlignment = 1; t3.needsUpdate = true; texs.push(t3); return t3; };
        UG.tLuz.value = t3d(0); UG.tLuz2.value = t3d(1); UG.uVLo.value.set(v.lo[0] - v.paso / 2, v.lo[1] - v.paso / 2, v.lo[2] - v.paso / 2); UG.uVInv.value.set(1 / (nx * v.paso), 1 / (ny * v.paso), 1 / (nz * v.paso)); }

      /* ---------- la caverna ---------- */
      const mRoca = mat(ROCA_V, ROCA_F, { tA1: { value: tRA[0] }, tA2: { value: tRA[1] }, tB1: { value: tRB[0] }, tB2: { value: tRB[1] } });
            gl.scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry; g.setAttribute('aLuz', g.attributes.color); g.setAttribute('aDir', g.attributes._ldir); g.setAttribute('aMix', g.attributes._mix); g.deleteAttribute('color'); g.deleteAttribute('_ldir'); g.deleteAttribute('_mix');
        /* v53.66 · jueces R11: un fragmento triangular suelto de la malla horneada (s10012, plano diagonal con borde en escalera) quedaba flotando en la sala del núcleo a la izquierda de la vía; se descartan sus triángulos (caja en coordenadas locales de la malla) y se ve la cavidad real que hay detrás */
        if (o.name === 's10012' && g.index) { const p = g.attributes.position, ix = g.index.array, keep = []; for (let f = 0; f < ix.length; f += 3) { const A = ix[f], B = ix[f + 1], C = ix[f + 2], cx = (p.getX(A) + p.getX(B) + p.getX(C)) / 3, cy = (p.getY(A) + p.getY(B) + p.getY(C)) / 3, cz = (p.getZ(A) + p.getZ(B) + p.getZ(C)) / 3; if (cx > 6 && cx < 20 && cy > -35.5 && cy < -18.5 && cz > -95 && cz < -85) continue; keep.push(A, B, C); } g.setIndex(keep); }
        /* v53.71 · jueces R14: un pilar horneado de s10011 (22 m de alto, punta redondeada) se leía como una hoja marrón flotando sobre la lava a la izquierda del núcleo; se descartan sus triángulos (caja local de la malla) y queda la pared real de detrás */
        if (o.name === 's10011' && g.index) { const p = g.attributes.position, ix = g.index.array, keep = []; for (let f = 0; f < ix.length; f += 3) { const A = ix[f], B = ix[f + 1], C = ix[f + 2], cx = (p.getX(A) + p.getX(B) + p.getX(C)) / 3, cy = (p.getY(A) + p.getY(B) + p.getY(C)) / 3, cz = (p.getZ(A) + p.getZ(B) + p.getZ(C)) / 3; if (cx > 2 && cx < 8 && cy > -43.5 && cy < -21.5 && cz > -119.5 && cz < -112.8) continue; keep.push(A, B, C); } g.setIndex(keep); }
        o.material = mRoca; g.computeBoundingSphere(); const ex = o.userData || {}; const bs = g.boundingSphere, junto = (cv, k) => { const dx = (bs.center.x - cv.c[0]) / (cv.r[0] * k + bs.radius), dy = (bs.center.y - cv.c[1]) / (cv.r[1] * k + bs.radius), dz = (bs.center.z - cv.c[2]) / (cv.r[2] * k + bs.radius); return dx * dx + dy * dy + dz * dz < 1; };
        trozos.push({ o, a: (ex.a === undefined ? 0 : ex.a) + S0E, b: ex.b === undefined ? 1e9 : ex.b + S0E, sala: /^s/.test(o.name) || junto(R.cavs[0], 1.15), casc: /^c/.test(o.name) || junto(R.cavs[2], 1.15) }); geos.push(g); });
      W.add(gl.scene);
      const piezas = {}; at.scene.traverse(o => { if (o.isMesh) { piezas[o.name] = o.geometry; geos.push(o.geometry); } });

      /* ---------- materiales del atrezo ---------- */
      const mMad = atrezo(tMad, { tinte: [.62, .52, .44], rep: 1 }), mMadL = atrezo(tMad, { tinte: [.6, .5, .42], largo: 1 }), mMadV = atrezo(tMad, { tinte: [.34, .235, .17], rep: 1 }), mHie = atrezo(tHie, { tinte: [.44, .40, .38], metal: -1, rep: 1 }), mHieO = atrezo(tHie, { tinte: [.15, .14, .14], metal: -1, rep: 1 }), mRail = atrezo(tHie, { tinte: [.27, .255, .25], metal: .9, rug: .42, rep: 1 }),
        mGra = atrezo(tGra, { tinte: [.135, .12, .115], rep: 1, gr: [1, 2.4], ex: { defines: { ASCUAS: 1 } } })   /* v44.7 · balasto de grava volcánica negra con ascuas */, mFar = atrezo(tFar, { metal: -1, tinte: [1.2, 1.2, 1.2] }), mBa1 = atrezo(tBa1, { metal: -1, tinte: [1, 1, 1] }), mBa2 = atrezo(tBa2, { metal: -1, tinte: [1, 1, 1] }), mCaj = atrezo(tCaj, { metal: -1, tinte: [.9, .9, .9] }), mPic = atrezo(tPic, { metal: -1, tinte: [1, 1, 1] }), mLla = atrezo(tLla, { metal: -1, tinte: [1.1, 1.05, 1] }),
        mPied = atrezo(tRA, { tinte: [1.5, 1.45, 1.4], rep: 1.4 });
      const o3 = new T.Object3D(), mb = new T.Matrix4(), up0 = new T.Vector3(0, 1, 0), vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3();
      const marco = (i, M) => (M || mb).makeBasis(R.L[i], R.U[i], vA.copy(R.F[i]).negate());
      /* v43.1 · `pisa(x, y, z)` da la altura real del suelo de la cueva bajo un punto (rayo contra la malla; null si no hay suelo cerca): barriles, cajas, llantas, picos y postes se apoyan ahí y no en la altura de la vía */
      /* v45.3 · en vez de un rayo contra toda la malla, una rejilla de triángulos (2 m de celda): miles de consultas al montar sin que se note. Se suelta al acabar (`SUE.fin`) */
      const SUE = (() => { const CE = 2, cel = new Map(); let nt = 0; trozos.forEach(z => { const g = z.o.geometry; nt += (g.index ? g.index.count : g.attributes.position.count) / 3; }); let tri = new Float32Array(nt * 9), k = 0; const v = new T.Vector3(), triZ = new Uint16Array(nt);
        trozos.forEach((z, zi) => { const o = z.o, g = o.geometry, A = g.attributes.position, X = g.index, n = X ? X.count : A.count; o.updateMatrix();
          for (let t = 0; t < n; t += 3) { for (let e = 0; e < 3; e++) { v.fromBufferAttribute(A, X ? X.getX(t + e) : t + e).applyMatrix4(o.matrix); tri[k + e * 3] = v.x; tri[k + e * 3 + 1] = v.y; tri[k + e * 3 + 2] = v.z; }
            const x0 = Math.floor(Math.min(tri[k], tri[k + 3], tri[k + 6]) / CE), x1 = Math.floor(Math.max(tri[k], tri[k + 3], tri[k + 6]) / CE), z0 = Math.floor(Math.min(tri[k + 2], tri[k + 5], tri[k + 8]) / CE), z1 = Math.floor(Math.max(tri[k + 2], tri[k + 5], tri[k + 8]) / CE);
            if ((x1 - x0 + 1) * (z1 - z0 + 1) < 200) for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const key = a * 8192 + b; let L = cel.get(key); if (!L) cel.set(key, L = []); L.push(k); } triZ[k / 9] = zi; k += 9; } });
        return { fin() { tri = null; cel.clear(); },
          /* v52 · rayo general (paredes y techos): primer triángulo que corta el segmento o→o+d·tmax; devuelve [t, nx, ny, nz] con la normal vuelta hacia el origen */
          ray(ox, oy, oz, dx, dy, dz, tmax) { if (!tri) return null; const x0 = Math.floor(Math.min(ox, ox + dx * tmax) / CE), x1 = Math.floor(Math.max(ox, ox + dx * tmax) / CE), z0 = Math.floor(Math.min(oz, oz + dz * tmax) / CE), z1 = Math.floor(Math.max(oz, oz + dz * tmax) / CE); let bt = 1e9, bn = null;
            for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const L = cel.get(a * 8192 + b); if (!L) continue; for (let n = 0; n < L.length; n++) { const k = L[n], e1x = tri[k + 3] - tri[k], e1y = tri[k + 4] - tri[k + 1], e1z = tri[k + 5] - tri[k + 2], e2x = tri[k + 6] - tri[k], e2y = tri[k + 7] - tri[k + 1], e2z = tri[k + 8] - tri[k + 2];
              const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const id = 1 / det, sx = ox - tri[k], sy = oy - tri[k + 1], sz = oz - tri[k + 2], u = (sx * px + sy * py + sz * pz) * id; if (u < 0 || u > 1) continue;
              const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = (dx * qx + dy * qy + dz * qz) * id; if (w < 0 || u + w > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * id; if (t < 0 || t > tmax || t >= bt) continue;
              let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; } bt = t; bn = [t, nx, ny, nz, triZ[k / 9]]; } } return bn; },
          alt(x, z, yA, yB) { if (!tri) return null; const L = cel.get(Math.floor(x / CE) * 8192 + Math.floor(z / CE)); if (!L) return null; let m = null;
          for (let n = 0; n < L.length; n++) { const k = L[n], ax = tri[k], az = tri[k + 2], bx = tri[k + 3], bz = tri[k + 5], cx = tri[k + 6], cz = tri[k + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-7) continue;
            const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, w = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, t = 1 - u - w; if (u < -1e-4 || w < -1e-4 || t < -1e-4) continue; const y = u * tri[k + 1] + w * tri[k + 4] + t * tri[k + 7]; if (y < yA || y > yB) continue; if (m === null || y > m) m = y; }
          return m; } }; })();
      const pisa = (x, y, z, sube, baja) => SUE.alt(x, z, y - (baja === undefined ? 2.2 : baja), y + (sube === undefined ? .9 : sube));
      /* un objeto de radio r solo se posa donde TODA su base toca suelo: se apoya en el punto más bajo de su huella y, si el suelo está muy inclinado, no se pone */
      const asienta = (x, y, z, r, tol) => { let a = pisa(x, y, z), b = a; if (a === null) return null; for (let k = 0; k < 6; k++) { const h = pisa(x + Math.cos(k * 1.047) * r, y, z + Math.sin(k * 1.047) * r); if (h === null) return null; if (h < a) a = h; if (h > b) b = h; } return b - a > (tol || .2) ? null : a; };
      const inst = (geo, m, n) => { const im = new T.InstancedMesh(geo, m, n); im.count = 0; im.frustumCulled = false; W.add(im); return im; };
      const pone = (im, x, y, z, qt, sx, sy, sz) => { if (im.count >= im.instanceMatrix.count) return; if (R.isla && z > 12 && z < 29 && Math.abs(x) < 9) return;   /* v52 · nada de barriles ni cajas dentro de la pared de la boca */ o3.position.set(x, y, z); if (qt) o3.quaternion.copy(qt); else o3.quaternion.identity(); o3.scale.set(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz); o3.updateMatrix(); im.setMatrixAt(im.count++, o3.matrix); };
      const qY = a => new T.Quaternion().setFromAxisAngle(up0, a), qM = new T.Quaternion();
      /* una viga entre dos puntos (para riostras y largueros) */
      const viga = (im, a, b, g) => { vC.copy(b).sub(a); const l = vC.length(); qM.setFromUnitVectors(up0, vC.normalize()); pone(im, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, qM, g || 1, l, g || 1); };
      /* v52.85 · LA VÍA NUNCA SE APOYA EN LA LAVA (Josep 14-12: «las maderas que soportan los raíles están apoyadas en la lava, lo cual no tiene ningún sentido… que cuelguen mediante tirantes de hierro desde las paredes»).
         Donde el pie de un caballete cae sobre la lava (el lago de la gran sala o el río de lava), la vía cuelga: de cada lado sale una ménsula de hierro hasta la pared de roca (rayo horizontal), con un tirante en diagonal anclado más arriba;
         si ese lado no tiene pared a mano, una varilla vertical la cuelga del techo; con placa de anclaje en cada punto de roca. */
      const enLava = (x, y, z) => { if (y < R.lava + 1.4 && R.lava < 0) return true; let m = 1e9, yy = 0; for (let k = 0; k < R.rio.length; k++) { const q = R.rio[k], d = Math.hypot(x - q[0], z - q[2]); if (d < m) { m = d; yy = q[1]; } } return m < 5.5 && Math.abs(y - yy) < 2.4; };
      let HIE = null, PLA = null; const hierros = () => { if (!HIE) { HIE = inst(cajaUV(new T.BoxGeometry(.11, 1, .11), 1), mHieO, 1600);   /* v53.81 · hierro oscuro y más fino: se funde con la roca en vez de leerse como una viga roja flotando */ PLA = inst(cajaUV(new T.BoxGeometry(.5, .06, .5), 1), mHie, 600); geos.push(HIE.geometry, PLA.geometry); } return HIE; };
      const placa = (pt, nrm) => { hierros(); qM.setFromUnitVectors(up0, nrm); pone(PLA, pt.x, pt.y, pt.z, qM, 1, 1, 1); };
      const cuelga = (top, lat) => { const H = hierros(); let ok = 0;
        [-1, 1].forEach(sd => { const o = top.clone().addScaledVector(lat, sd * .95), d = lat.clone().multiplyScalar(sd), hH = SUE.ray(o.x, o.y + .2, o.z, d.x, d.y, d.z, 6), dd = d.clone().multiplyScalar(.82).addScaledVector(up0, .58).normalize(), hD = SUE.ray(o.x, o.y + .2, o.z, dd.x, dd.y, dd.z, 22)   /* v53.81 · ménsulas y tirantes de hierro más cortos (antes 48 y 60 m: lanzas atravesando la cueva); si no hay pared a mano, varilla al techo */, hU = SUE.ray(o.x, o.y, o.z, 0, 1, 0, 70);
          if (hH) { const A = o.clone().addScaledVector(d, hH[0] - .05); viga(H, o, A, 1.5); placa(A, vA.set(hH[1], hH[2], hH[3]).clone()); ok++; }   /* v53.81 · sin tirante en diagonal: eran las lanzas que cruzaban la cueva; queda la ménsula horizontal a la pared */
          else if (hU) { const C = o.clone().addScaledVector(up0, hU[0] - .05); viga(H, o, C, 1.1); placa(C, vA.set(hU[1], hU[2], hU[3]).clone()); ok++; } });
        return ok === 2; };

      /* ---------- el salto: la vía está rota de verdad; los raíles se doblan hacia el vacío ---------- */
      const sal = R.de('salto')[0], HU = sal ? [sal.a + 7.5, sal.b - 5.5] : [1e9, 1e9];
      const caida = s => { if (!sal) return null; if (s > HU[0] && s < HU[1]) return null; let u = 0, sg = 1; if (s > sal.a + 2.5 && s <= HU[0]) u = (s - sal.a - 2.5) / (HU[0] - sal.a - 2.5); else if (s >= HU[1] && s < sal.b - 2) { u = 1 - (s - HU[1]) / (sal.b - 2 - HU[1]); sg = -1; u *= .7; } return { dy: -u * u * 2.6, tw: u * u * .5 * sg, u }; };
      /* raíles: perfil barrido a lo largo de la vía (con el andén de detrás) */
      const railGeo = (lado) => { const pos = [], nor = [], uv = [], idx = [], ini = new Uint32Array(N + 1), prof = [[-.035, 0], [.035, 0], [.035, .1], [.06, .1], [.06, .14], [-.06, .14], [-.06, .1], [-.035, .1]]; let tramo = 0;
        for (let i = 0; i < N; i++) { ini[i] = idx.length; const c0 = caida(s_(i)); if (!c0) { tramo = 0; continue; }
          const c = vA.copy(P[i]).addScaledVector(R.L[i], lado * .55 * (1 + c0.u * .25 * lado)).addScaledVector(up0, c0.dy + (lado > 0 ? c0.dy * .35 : 0)).clone(), base = pos.length / 3, Lr = vB.copy(R.L[i]).applyAxisAngle(R.F[i], c0.tw * lado).clone(), Ur = vC.copy(R.U[i]).applyAxisAngle(R.F[i], c0.tw * lado).clone();
          prof.forEach(([x, y], k) => { const p = c.clone().addScaledVector(Lr, x).addScaledVector(Ur, y); pos.push(p.x, p.y, p.z); nor.push(0, 1, 0); uv.push(k / 8 * .5, s_(i) * .5); });
          if (tramo) for (let k = 0; k < 8; k++) { const a = base - 8 + k, b2 = base - 8 + (k + 1) % 8, c2 = base + k, d2 = base + (k + 1) % 8; idx.push(a, c2, b2, b2, c2, d2); } tramo = 1; }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g); ini[N] = idx.length; g.userData.ini = ini; return g; };
      /* v47.7 · de los raíles y las traviesas solo se dibuja el trozo cercano (50 m por detrás y 210 por delante): antes iban enteros, 190.000 triángulos en cada fotograma */
      const railes = [-1, 1].map(l => { const m = new T.Mesh(railGeo(l), [mRail]); m.frustumCulled = false; W.add(m); return m; }), travs = [];
      const tramoS = (sA, sB) => { const L = R.largo; if (!R.ext || !R.ext.cierra) return [[Math.max(0, sA), Math.min(L, sB)]]; if (sA < 0) return [[sA + L, L], [0, sB]]; if (sB > L) return [[sA, L], [0, sB - L]]; return [[sA, sB]]; };
      cerca = sv => { const tr = tramoS(sv - 50, sv + 210); railes.forEach(m => { const g = m.geometry, ini = g.userData.ini; g.clearGroups(); tr.forEach(([a, b]) => { const i0 = ini[Math.max(0, Math.min(N, Math.floor(a / R.paso)))], i1 = ini[Math.max(0, Math.min(N, Math.ceil(b / R.paso)))]; if (i1 > i0) g.addGroup(i0, i1 - i0, 0); }); });
        travs.forEach(o => { o.im.visible = tr.some(([a, b]) => o.b > a && o.a < b); }); };
      /* traviesas */
      /* v44.7 · como en el cartel: tablones gruesos y anchos, de madera oscura y basta, con los cantos comidos y cada uno a su aire */
      const gTrav = new T.BoxGeometry(2.04, .2, .36, 3, 1, 1); { const gp = gTrav.attributes.position, rt = semilla(31); const des = new Map(); for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i), z = gp.getZ(i), k = Math.round(x * 50) + ',' + Math.round(y * 50) + ',' + Math.round(z * 50); let d = des.get(k); if (!d) { d = [Math.abs(x) > 1 ? (rt() - .35) * .16 * Math.sign(x) : (rt() - .5) * .03, y > 0 ? (rt() - .5) * .035 : 0, (rt() - .5) * .07]; des.set(k, d); } gp.setXYZ(i, x + d[0], y + d[1], z + d[2]); } }
      const ntr = Math.floor(R.largo / .8), gTr = cajaUV(gTrav, 1.1), NTR = 150; geos.push(gTr); let trav = null; const rs = semilla(7), qT = new T.Quaternion(), eT = new T.Euler();
      for (let j = 0; j < ntr; j++) { if (!(j % NTR)) { trav = inst(gTr, mMadV, NTR); travs.push({ im: trav, a: j * .8, b: (j + NTR) * .8 }); } const i = ix(j * .8), c0 = caida(s_(i)); if (!c0) continue; marco(i); qM.setFromRotationMatrix(mb); if (c0.u > 0) qM.multiply(new T.Quaternion().setFromEuler(new T.Euler(c0.u * .5 * (rs() - .3), (rs() - .5) * c0.u, c0.tw * 2 + (rs() - .5) * c0.u)));
        qM.multiply(qT.setFromEuler(eT.set(0, (rs() - .5) * .09 + (rs() < .5 ? Math.PI : 0), 0))); pone(trav, P[i].x + (rs() - .5) * .04, P[i].y - .105 + c0.dy * 1.1, P[i].z, qM, 1 + (rs() - .5) * .1, 1, .9 + rs() * .2); }
      /* v45.3 · EL APOYO DE LA VÍA. Antes era una cinta de grava de ancho fijo a la altura de la vía: donde el suelo quedaba más bajo se veía flotar, como pegada encima.
         Ahora se mide el suelo de verdad a cada metro y a cada lado: la grava es un terraplén cuyo talud baja hasta tocar tierra; donde el suelo se va (más de 1,3 m),
         no hay grava: la vía va sobre largueros y caballetes de madera con los postes hasta el fondo; y si solo se va por un lado, ese borde lo sujeta un muro de troncos.
         Se monta al final (`apoya`), cuando ya está el relieve de la isla (`altI`). */
      const mBal = new T.Mesh(new T.BufferGeometry(), mGra); mBal.frustumCulled = false; W.add(mBal);
      const apoya = altI => { const TAL = .8, XC = 1.05, YC = -.13, XM = 2.7, NS = Math.ceil(N / 2), tx = [new Float32Array(NS), new Float32Array(NS)], zonaSin = z => z === 1 || z === 3 || z === 6, q = new T.Vector3();
        const suelo = (x, y, z, sube, baja, zn) => { let a = pisa(x, y, z, sube, baja); if (altI && (zn === 5 || zn === 6 || zn === 4 || zn === 7)) { const b = altI(x, z); if (b !== null && b <= y + sube && b >= y - baja && (a === null || b > a)) a = b; } return a; };
        /* 1 · dónde toca tierra el talud de cada lado (0 = no toca: al aire) */
        for (let j = 0; j < NS; j++) { const i = Math.min(N - 1, j * 2), zn = R.zona[i]; for (let l = 0; l < 2; l++) { const sd = l ? 1 : -1; let x = 0; if (!zonaSin(zn)) for (let xx = XC + .15; xx <= XM + 1e-3; xx += .15) { q.copy(P[i]).addScaledVector(R.L[i], sd * xx).addScaledVector(R.U[i], YC - (xx - XC) * TAL); const g = suelo(q.x, q.y, q.z, 4, .06, zn); if (g !== null) { x = xx; break; } } tx[l][j] = x; } }
        /* un hueco suelto de menos de 2 m entre tramos apoyados se salva con el talud de los vecinos; y el pie del talud no baila: se ensancha al mayor de los vecinos */
        for (let l = 0; l < 2; l++) { const a = tx[l], b = a.slice(); for (let j = 1; j < NS - 1; j++) if (!a[j] && a[j - 1] && a[j + 1]) b[j] = Math.max(a[j - 1], a[j + 1]); for (let j = 0; j < NS; j++) { if (!b[j]) { a[j] = 0; continue; } let m = b[j]; for (let d = -2; d <= 2; d++) { const v = b[Math.max(0, Math.min(NS - 1, j + d))]; if (v > m) m = v; } a[j] = Math.min(XM, m + .12); } }
        const aire = j => zonaSin(R.zona[Math.min(N - 1, j * 2)]) ? 0 : (tx[0][j] ? 0 : 1) + (tx[1][j] ? 0 : 2);
        /* 2 · el terraplén */
        { const pos = [], uv = [], idx = [], nor = []; let tramo = 0; const gpV = cajaUV(new T.BoxGeometry(.2, 1, .26), 1); geos.push(gpV); const tope = inst(gpV, mMadL, 80);
          const cabo = i => { const a = P[i].clone().addScaledVector(R.L[i], -1.25).addScaledVector(R.U[i], -.27), b = P[i].clone().addScaledVector(R.L[i], 1.25).addScaledVector(R.U[i], -.27); viga(tope, a, b, 1.15); };
          for (let j = 0; j < NS; j++) { const i = Math.min(N - 1, j * 2), zn = R.zona[i], ar = aire(j); if (zonaSin(zn) || ar === 3) { if (tramo) cabo(Math.max(0, i - 2)); tramo = 0; continue; } if (!tramo && j > 0) cabo(i);
            const xl = tx[0][j] || 1.3, xr = tx[1][j] || 1.3, pf = [[-xl, YC - (xl - XC) * TAL - .1], [-XC, YC], [XC, YC], [xr, YC - (xr - XC) * TAL - .1]], b0 = pos.length / 3;
            pf.forEach(([x, y]) => { const p = vA.copy(P[i]).addScaledVector(R.L[i], x).addScaledVector(R.U[i], y); pos.push(p.x, p.y, p.z); nor.push(0, 1, 0); uv.push(x * .45, s_(i) * .45); });
            if (tramo) for (let k = 0; k < 3; k++) { const a = b0 - 4 + k, b2 = a + 1, c2 = b0 + k, d2 = c2 + 1; idx.push(a, b2, c2, b2, d2, c2); } tramo = 1; }
          const g = mBal.geometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); geos.push(g); tope.instanceMatrix.needsUpdate = true; }
        { const k = soloDentro.indexOf(mBal); if (k >= 0) soloDentro.splice(k, 1); }
        /* 3 · madera donde no hay tierra: caballetes cada 3 m (los dos lados al aire) o muro de troncos (un lado) */
        { const gp = cajaUV(new T.BoxGeometry(.24, 1, .24, 1, 4, 1), 1), gpU = gp.attributes.uv; for (let k = 0; k < gpU.count; k++) gpU.setY(k, gpU.getY(k) * 4); geos.push(gp);
          const postes = inst(gp, mMadL, 500), riost = inst(cajaUV(new T.BoxGeometry(.12, 1, .2), 1), mMadL, 700), larg = inst(cajaUV(new T.BoxGeometry(.2, 1, .26), 1), mMadL, 900); geos.push(riost.geometry, larg.geometry);
          const hay = new Set(); R.caballetes.forEach(c => { for (let d = -5; d <= 5; d++) hay.add(c[0] + d); });
          const fondo = (a, zn) => { const g = suelo(a.x, a.y, a.z, .3, 40, zn); return g === null ? 14 : Math.max(.25, a.y - g + .25); };
          let ant = null, antM = [null, null];
          for (let j = 0; j < NS; j++) { const i = Math.min(N - 1, j * 2), zn = R.zona[i], ar = aire(j); if (!ar) { ant = null; antM[0] = antM[1] = null; continue; }
            const lat = vA.copy(R.L[i]).setY(0).normalize().clone(), top = P[i].clone().addScaledVector(up0, -.2);
            if (ar === 3) { antM[0] = antM[1] = null; const borde = !ant || aire(Math.min(NS - 1, j + 1)) !== 3; if (!borde && (j % 3)) continue; if (hay.has(i)) { ant = null; continue; }
              const pies = [-1, 1].map(sd => { const a = top.clone().addScaledVector(lat, sd * .95), d = fondo(a, zn), b = a.clone().addScaledVector(up0, -d).addScaledVector(lat, sd * Math.min(2.2, d * .07)); viga(postes, a, b, 1); return [a, b, d]; });
              viga(riost, pies[0][0].clone().addScaledVector(lat, -.3), pies[1][0].clone().addScaledVector(lat, .3), 1.6);
              const dm = Math.min(pies[0][2], pies[1][2]); for (let y = .5, k = 0; y < dm - 1.2 && k < (dm > 8 ? 0 : 2); y += 9, k++) { const f = y / pies[0][2], f2 = Math.min(1, (y + 4.2) / pies[1][2]); viga(riost, pies[0][0].clone().lerp(pies[0][1], f), pies[1][0].clone().lerp(pies[1][1], f2), 1.8); viga(riost, pies[1][0].clone().lerp(pies[1][1], y / pies[1][2]), pies[0][0].clone().lerp(pies[0][1], Math.min(1, (y + 4.2) / pies[0][2])), 1.8); }
              if (ant) [-1, 1].forEach(sd => viga(larg, ant.t.clone().addScaledVector(ant.l, sd * .55), top.clone().addScaledVector(lat, sd * .55)));
              ant = { t: top, l: lat }; }
            else { ant = null; for (let l = 0; l < 2; l++) { if (!(ar & (l + 1))) { antM[l] = null; continue; } const sd = l ? 1 : -1, c = P[i].clone().addScaledVector(R.L[i], sd * 1.36).addScaledVector(R.U[i], -.34);
                if (antM[l]) { viga(larg, antM[l], c, 1); viga(larg, antM[l].clone().addScaledVector(up0, -.3), c.clone().addScaledVector(up0, -.3), 1); }
                if (!antM[l] || !(j % 2)) { const a = c.clone().addScaledVector(R.L[i], sd * .2).addScaledVector(up0, .2), d = fondo(a, zn); viga(postes, a, a.clone().addScaledVector(up0, -d - .2).addScaledVector(lat, sd * Math.min(1.2, d * .05)), .8); }
                antM[l] = c; } } }
          [postes, riost, larg].forEach(o => { o.instanceMatrix.needsUpdate = true; let zM = -1e9; const mm = new T.Matrix4(); for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, mm); zM = Math.max(zM, mm.elements[14]); } if (R.isla && zM < 30) soloDentro.push(o); }); }
        };

      /* ---------- caballetes de madera donde la vía va en el aire (gran sala y cascada) ---------- */
      { const gp = cajaUV(new T.BoxGeometry(.24, 1, .24, 1, 6, 1), 1); const gpU = gp.attributes.uv; for (let i = 0; i < gpU.count; i++) gpU.setY(i, gpU.getY(i) * 6); geos.push(gp);
        const postes = inst(gp, mMadL, 400), riost = inst(cajaUV(new T.BoxGeometry(.12, 1, .2), 1), mMadL, 1600), larg = inst(cajaUV(new T.BoxGeometry(.2, 1, .26), 1), mMadL, 400); geos.push(riost.geometry, larg.geometry);
        let ant = null; const rc = semilla(11);
        R.caballetes.forEach(([i, dL, dR]) => { const s = s_(i), roto = sal && s > sal.a + 1.5 && s < sal.b - 1.5; if (roto) { ant = null; return; }
          const lat = vA.copy(R.L[i]).setY(0).normalize().clone(), top = P[i].clone().addScaledVector(up0, -.2), pies = [];
          if (enLava(top.x, top.y - Math.min(dL, dR) - .2, top.z) && cuelga(top, lat)) { viga(riost, top.clone().addScaledVector(lat, -1.25), top.clone().addScaledVector(lat, 1.25), 1.6); if (ant && Math.abs(ant.i - i) < 12) [-1, 1].forEach(sd => viga(larg, ant.t.clone().addScaledVector(ant.l, sd * .55), top.clone().addScaledVector(lat, sd * .55))); ant = { i, t: top, l: lat }; return; }   /* v52.85 · sobre lava: cuelga de las paredes */
          [[-1, dL], [1, dR]].forEach(([sd, d]) => { const a = top.clone().addScaledVector(lat, sd * .95), b = a.clone().addScaledVector(up0, -d).addScaledVector(lat, sd * Math.min(2.2, d * .07)); viga(postes, a, b, 1); pies.push([a, b, d]); });
          viga(riost, pies[0][0].clone().addScaledVector(lat, -.3), pies[1][0].clone().addScaledVector(lat, .3), 1.6);                                   /* cabezal */
          const dm = Math.min(dL, dR); for (let y = 1.2, k = 0; y < dm - 1.5 && k < (dm > 8 ? 0 : 2); y += 9, k++) { const f0 = y / dL, f1 = Math.min(1, (y + 4.2) / dR), g0 = y / dR, g1 = Math.min(1, (y + 4.2) / dL);
            viga(riost, pies[0][0].clone().lerp(pies[0][1], f0), pies[1][0].clone().lerp(pies[1][1], f1), 1.8); viga(riost, pies[1][0].clone().lerp(pies[1][1], g0), pies[0][0].clone().lerp(pies[0][1], g1), 1.8); }
          if (ant && Math.abs(ant.i - i) < 12) [-1, 1].forEach((sd, k) => viga(larg, ant.t.clone().addScaledVector(ant.l, sd * .55), top.clone().addScaledVector(lat, sd * .55)));
          ant = { i, t: top, l: lat }; });
        /* el puente roto: tablas que caen al acercarse la vagoneta y vigas partidas en los dos bordes */
        if (sal) { const gt = cajaUV(new T.BoxGeometry(1.5, .12, .22), 1.3); geos.push(gt); for (let k = 0; k < 16; k++) { const i = ix(sal.a + 2.5 + k * .45), m = new T.Mesh(gt, mMadV); m.frustumCulled = false; marco(i); m.quaternion.setFromRotationMatrix(mb); const c0 = caida(s_(i)) || { dy: -2.6 }; m.position.copy(P[i]).addScaledVector(up0, c0.dy - .1); W.add(m);
            tablas.push({ m, p0: m.position.clone(), q0: m.quaternion.clone(), v: new T.Vector3(rnd(-1, 1), rnd(-1, .5), rnd(-1, 1)), w: new T.Vector3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)), t0: k * .11 + rc() * .15 }); }
          [sal.a + 3, sal.b - 3].forEach((s, k) => { const i = ix(s), top = P[i].clone(); [-1, 1].forEach(sd => { const a = top.clone().addScaledVector(R.L[i], sd * .95).addScaledVector(up0, -.3), b = a.clone().addScaledVector(up0, -(5 + rc() * 4)).addScaledVector(R.F[i], (k ? -1 : 1) * (2 + rc() * 2)).addScaledVector(R.L[i], sd * rc() * 1.5); viga(postes, a, b, 1); }); }); } }

      /* ---------- galerías: cuadros de madera, faroles colgados, barriles, cajas y herramientas ---------- */
      { const cuad = Acum(), rc = semilla(23);
        for (let s = 5; s < R.largo - 2; s += 7.75) { const i = ix(s), z = R.zona[i]; if (z !== 0 && z !== 4) continue; const des = R.de('descarrila')[0]; if (des && s > des.a - 8 && s < des.b + 8) continue;
          marco(i); const M = new T.Matrix4(), an = 1.95 + rc() * .12, al = 3.05 + rc() * .15, inc = .05;
          /* v45.3 · cada pie derecho baja hasta el suelo de verdad; si a un lado no hay suelo a menos de 2,6 m, ahí no se pone cuadro */
          const baja = [-1, 1].map(sd => { const b0 = vA.copy(P[i]).addScaledVector(R.L[i], sd * (an + .1)), g = pisa(b0.x, b0.y, b0.z, 1.4, 3.2); return g === null ? null : Math.max(0, b0.y - .36 - g + .12); }); if (baja[0] === null || baja[1] === null) { rc(); rc(); rc(); continue; }
          [-1, 1].forEach((sd, k) => { M.copy(mb).setPosition(P[i]).multiply(new T.Matrix4().makeTranslation(sd * an, al / 2 - .36 - baja[k] / 2, 0)).multiply(new T.Matrix4().makeRotationZ(sd * inc)).multiply(new T.Matrix4().makeRotationY(rc() * .3)); cuad.cajaM(.24, al + .1 + baja[k], .24, M, 1); });
          M.copy(mb).setPosition(P[i]).multiply(new T.Matrix4().makeTranslation(0, al - .25, 0)).multiply(new T.Matrix4().makeRotationZ((rc() - .5) * .04)); cuad.cajaM(an * 2 + .7, .26, .26, M, 1);
          [-1, 1].forEach(sd => { M.copy(mb).setPosition(P[i]).multiply(new T.Matrix4().makeTranslation(sd * (an - .42), al - .72, 0)).multiply(new T.Matrix4().makeRotationZ(sd * .78)); cuad.cajaM(.12, 1.15, .16, M, 1); }); }
        W.add(cuad.malla(mMad));
        /* faroles (modelo CC0) con su cristal encendido y un halo; el de las grutas, sobre un poste */
        const fa = inst(piezas.farol, mFar, R.faroles.length), mCri = new T.MeshBasicMaterial({ color: new T.Color(4.2, 2.5, 1.0) }), fc = inst(piezas.farol_cristal, mCri, R.faroles.length), pst = Acum(); mats.push(mCri); mCri.toneMapped = false;
        R.faroles.forEach((f, k) => { const i = ix(f.s), z = R.zona[i], p = f.p, sc = 1.55; pone(fa, p[0], p[1] - .2, p[2], qY(k * 1.3), sc); pone(fc, p[0], p[1] - .2, p[2], qY(k * 1.3), sc);
          lamparas.push({ s: f.s, p: new T.Vector3(p[0], p[1], p[2]), f: k * .37 + .1 }); halos.push([p[0], p[1] - .03, p[2], 1.25, 1.0, .52, .2, k * .37 + .1]); halos.push([p[0], p[1] - .03, p[2], .32, 2.2, 1.5, .8, k * .37 + .1]);
          marco(i); const M = new T.Matrix4(); if (z === 2) { const b0 = P[i].clone().addScaledVector(R.L[i], f.lado * 1.55), yp = pisa(b0.x, b0.y - .4, b0.z, 1.6, 9), y0 = yp === null ? b0.y - 12 : yp - .25, hp = b0.y + 2.8 - y0; M.makeTranslation(b0.x, y0 + hp / 2, b0.z); pst.cajaM(.16, hp, .16, M, 1);   /* el poste baja hasta el suelo de verdad (o se pierde en el fondo) */ M.copy(mb).setPosition(b0.x, b0.y + 2.7, b0.z).multiply(new T.Matrix4().makeTranslation(-f.lado * .22, 0, 0)); pst.cajaM(.6, .09, .09, M, 1); }
          M.makeTranslation(p[0], p[1] + .33, p[2]); pst.cajaM(.025, .5, .025, M, 1); });
        W.add(pst.malla(mMad));
        /* atrezo junto a la vía: sobre todo en los andenes */
        const ba1 = inst(piezas.barril1, mBa1, 40), ba2 = inst(piezas.barril2, mBa2, 40), caj = inst(piezas.caja, mCaj, 60), pic = inst(piezas.pico, mPic, 30), lla = inst(piezas.llanta, mLla, 30);
        const suelo = -.36, pon2 = (i, lat, f) => { const p = P[i].clone().addScaledVector(R.L[i], lat); f(p, Math.atan2(R.F[i].x, R.F[i].z)); };
        for (let i = 2; i < N - 2; i += 3) { const z = R.zona[i]; if (z !== 4 && !(z === 0 && rc() < .09)) { rc(); continue; } const s = s_(i), des = R.de('descarrila')[0]; if (des && s > des.a - 12 && s < des.b + 10) continue; { const exT = R.de('explosion')[0]; if (exT && s > exT.a - 32 && s < exT.a - 2) continue; }   /* v52.26 · la mecha del barril de dinamita va libre: nada de barriles ni cajas atravesados */ if (z === 4 && rc() < .35) continue;
          const sd = rc() < .5 ? -1 : 1, lat = sd * (z === 4 ? 2.5 + rc() * 2.6 : 2.25 + rc() * .25), tp = rc();
          /* v45.3 · cada pieza se posa con toda su base en el suelo (`asienta`); la segunda de cada pareja mide su propio sitio; el pico ya no se queda de pie solo: va apoyado en una caja */
          pon2(i, lat, (p, a) => { const y0 = p.y + suelo;
            if (tp < .34) { const y = asienta(p.x, y0, p.z, .36); if (y === null) return; const b = rc() < .5 ? ba1 : ba2; pone(b, p.x, y, p.z, qY(rc() * 6), 1.05 + rc() * .12); if (rc() < .5 && z === 4) { const x2 = p.x + R.F[i].x * .85, z2 = p.z + R.F[i].z * .85, y2 = asienta(x2, y0, z2, .36); if (y2 !== null) pone(rc() < .5 ? ba1 : ba2, x2, y2, z2, qY(rc() * 6), 1.0); } }
            else if (tp < .7 || tp >= .85) { const sc = 1.35 + rc() * .3, y = asienta(p.x, y0, p.z, .34 * sc, .16); if (y === null) return; pone(caj, p.x, y, p.z, qY(a + (rc() - .5) * .8), sc); if (rc() < .55) pone(caj, p.x + (rc() - .5) * .15, y + .34 * sc, p.z + (rc() - .5) * .15, qY(a + (rc() - .5) * 1.4), sc * .92);
              if (rc() < .6 || tp >= .85) { const px = p.x - R.L[i].x * sd * .52, pz = p.z - R.L[i].z * sd * .52, yp = pisa(px, y0, pz); if (yp !== null && Math.abs(yp - y) < .25) { qM.setFromEuler(new T.Euler(.0, a + Math.PI / 2 * sd, sd * -.32)); pone(pic, px, yp + .42, pz, qM, 1.15); } } }
            else { const y = asienta(p.x, y0, p.z, .45, .14); if (y === null) return; qM.setFromEuler(new T.Euler(Math.PI / 2 - .12, 0, rc() * 6)); pone(lla, p.x, y + .1, p.z, qM, 1.7); if (rc() < .5) { qM.setFromEuler(new T.Euler(.2, a, .1)); pone(lla, p.x + R.F[i].x * .6, y + .33, p.z + R.F[i].z * .6, qM, 1.7); } } }); }
        [fa, fc, ba1, ba2, caj, pic, lla].forEach(o => { o.instanceMatrix.needsUpdate = true; }); }

      /* ---------- v52.25 · BARRIL DE DINAMITA justo antes del reventón del falso final (Josep 13-12): TNT estampado como un sello negro antiguo sobre madera vieja,
         y una mecha que va por el suelo hasta el barril; una salpicadura de lava la enciende, la chispa avanza mientras pasas y al final es ella la que revienta el barril ---------- */
      try { const ex0 = R.de('explosion')[0]; if (ex0) {
        const sB = ex0.a - 7, sI = sB - 22, cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const cx = cv.getContext('2d'), rq = semilla(1062);
        cx.fillStyle = '#6b4a2a'; cx.fillRect(0, 0, 512, 256);
        for (let k = 0; k < 16; k++) { cx.fillStyle = `rgba(${40 + rq() * 40 | 0},${25 + rq() * 25 | 0},${10 + rq() * 15 | 0},${.25 + rq() * .3})`; cx.fillRect(k * 32, 0, 30, 256); cx.fillStyle = 'rgba(20,10,4,.55)'; cx.fillRect(k * 32 - 1, 0, 3, 256); }
        for (let k = 0; k < 900; k++) { cx.fillStyle = `rgba(${rq() < .5 ? '25,14,6' : '150,110,70'},${rq() * .22})`; cx.fillRect(rq() * 512, rq() * 256, 1 + rq() * 3, 2 + rq() * 18); }
        /* el sello: caja y letras negras, gastadas, dos veces alrededor */
        [64, 192, 320, 448].forEach(x0 => { cx.save(); cx.translate(x0, 128); cx.rotate((rq() - .5) * .06); cx.strokeStyle = '#0b0805'; cx.lineWidth = 6; cx.strokeRect(-54, -58, 108, 116); cx.lineWidth = 2; cx.strokeRect(-47, -51, 94, 102);
          cx.fillStyle = '#0b0805'; cx.font = 'bold 66px Impact, "Arial Black", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('TNT', 0, 4); cx.restore(); });
        for (let k = 0; k < 1500; k++) { cx.fillStyle = `rgba(${95 + rq() * 30 | 0},${68 + rq() * 20 | 0},${40 + rq() * 12 | 0},${.55 + rq() * .4})`; cx.fillRect(10 + rq() * 492, 70 + rq() * 116, 1 + rq() * 2.5, 1 + rq() * 2.5); }   /* el desgaste se come parte de las letras */
        cx.fillStyle = '#1b1a1c'; [14, 84, 172, 242].forEach(y => { cx.fillRect(0, y, 512, 14); cx.fillStyle = 'rgba(120,100,85,.35)'; cx.fillRect(0, y, 512, 3); cx.fillStyle = '#1b1a1c'; });
        const tx = new T.CanvasTexture(cv); tx.wrapS = T.RepeatWrapping; tx.anisotropy = 4; texs.push(tx);
        const mT = mat(G_V + `varying vec3 vE;varying vec2 vUv;varying vec4 vF;
void main(){vec4 wp=modelMatrix*vec4(position,1.);vec3 p=(uCueva*wp).xyz;vec3 n=normalize(mat3(uCueva)*mat3(modelMatrix)*normal);vec3 cam=(uCueva*vec4(cameraPosition,1.)).xyz;vE=luzVol(p,.5+.4*n.y)*(.8+.2*n.y)*1.45;vUv=uv;vF=niebla(p,cam);gl_Position=projectionMatrix*viewMatrix*wp;}`,
          `uniform sampler2D tB;varying vec3 vE;varying vec2 vUv;varying vec4 vF;` + G_F + `void main(){vec3 col=texture2D(tB,vUv).rgb*vE;col=mix(col,vF.rgb,vF.a);gl_FragColor=vec4(cine(col),1.);}`, { tB: { value: tx } }, { side: T.DoubleSide });
        mats.push(mT);
        const sdOk = sd => { const i = ix(sB), q = P[i].clone().addScaledVector(R.L[i], sd * 2.3), y = asienta(q.x, q.y - .36, q.z, .45); return y === null ? null : { q, y }; };
        const sd0 = sdOk(1) ? 1 : sdOk(-1) ? -1 : 0, e0 = sd0 ? sdOk(sd0) : null;
        if (e0) { const gB = new T.CylinderGeometry(.4, .4, 1.04, 28, 6, false); { const pp = gB.attributes.position; for (let k = 0; k < pp.count; k++) { const yy = pp.getY(k) / .52, f = 1 + .09 * (1 - yy * yy); pp.setX(k, pp.getX(k) * f); pp.setZ(k, pp.getZ(k) * f); } gB.computeVertexNormals(); } geos.push(gB);
          const barril = new T.Mesh(gB, mT); barril.frustumCulled = false; barril.position.set(e0.q.x, e0.y + .52, e0.q.z); { const Lb = R.L[ix(sB)]; barril.rotation.y = Math.atan2(-Lb.z, Lb.x) + sd0 * .5; } barril.rotation.z = (rq() - .5) * .05;   /* el sello mira a la vía */ W.add(barril);
          /* la mecha: cuerda trenzada por el suelo desde donde cae la lava hasta la tapa del barril */
          const iF = ix(sI), pts = [], NP = 14; for (let k = 0; k <= NP; k++) { const u = k / NP, ss_ = sI + (sB - sI) * u, ii = ix(ss_), lat = sd0 * (3.3 - 1.0 * u + Math.sin(u * 7) * .18), q = P[ii].clone().addScaledVector(R.L[ii], lat), yg = pisa(q.x, q.y - .36, q.z); pts.push(new T.Vector3(q.x, (yg === null ? q.y - .36 : yg) + .045, q.z)); }
          { const pr = pts[NP - 1], dx = pr.x - e0.q.x, dz = pr.z - e0.q.z, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl, rr = (r, y) => new T.Vector3(e0.q.x + ux * r, e0.y + y, e0.q.z + uz * r);   /* v52.85 · la mecha ya no atraviesa el barril: sube pegada por fuera del costado y entra por la tapa (cuerda fina) */
            pts.length = NP; pts.push(rr(.78, .05), rr(.52, .3), rr(.5, .7), rr(.46, 1.0), rr(.2, 1.12), rr(0, 1.1)); }
          const cur = new T.CatmullRomCurve3(pts), TS = 120, gM = new T.TubeGeometry(cur, TS, .03, 5, false); geos.push(gM);
          const mM = new T.MeshBasicMaterial({ color: new T.Color(.012, .007, .003) });   /* v53.81 · cuerda parda (antes casi blanca: se veía como un trazo de dibujo) */ mats.push(mM); const mecha = new T.Mesh(gM, mM); mecha.frustumCulled = false; W.add(mecha);
          const mCh = new T.MeshBasicMaterial({ color: new T.Color(5, 3, 1.1) }); mCh.toneMapped = false; mats.push(mCh); const gCh = new T.SphereGeometry(.11, 8, 6); geos.push(gCh); const chi = new T.Mesh(gCh, mCh); chi.frustumCulled = false; chi.visible = false; W.add(chi);
          if (window.ORVULKAN_DEBUG) console.warn('VULKAN · TNT dbg', sB.toFixed(1), sI.toFixed(1), sd0, barril.position.toArray().map(x => +x.toFixed(1)).join(','), P[ix(sB)].toArray().map(x => +x.toFixed(1)).join(','));
          const RS = 5; let encendida = 0, volada = 0, tCh = 0, tSp = 0, tSq = 0; const p0 = cur.getPoint(0), pc = new T.Vector3(), pq = new T.Vector3();
          TNT = {
            avanza(s, dt, t0) { if (volada) return; const sIg = sI - 30, u = Math.max(0, Math.min(1, (s - sIg) / (ex0.a - 1.5 - sIg)));   /* v52.26 · se enciende 30 m ANTES del principio de la mecha y arde mientras pasas, llegando al barril justo al reventar */
              if (!encendida && s > sIg) { encendida = 1; if (window.ORVULKAN_DEBUG) console.warn('VULKAN · TNT enciende', s.toFixed(1)); /* la salpicadura de lava que la enciende */
                if (FGO) { for (let j = 0; j < 12; j++) { pq.copy(p0); pq.y += .2 + j * .45; pq.x += rnd(-.8, .8); pq.z += rnd(-.8, .8); FGO(pq, 3 + Math.random() * 3, 1.6 + Math.random() * .8, 1.8, 0.6); } tSp = 1.4; }
                if (SN) SN.bum(1, [p0.x, p0.y, p0.z], 70); }
              if (!encendida) { chi.visible = false; return; }
              if (tSp > 0) { tSp -= dt; if ((tSq -= dt) <= 0 && FGO) { tSq = .09; for (let j = 0; j < 2; j++) { pq.copy(p0); pq.y += .3 + Math.random() * 2.2; pq.x += rnd(-.9, .9); pq.z += rnd(-.9, .9); FGO(pq, 1.4 + Math.random() * 1.8, 1.2 + Math.random() * .8, 2.2, .5); } } }   /* chorro de lava que dura un momento: la salpicadura que enciende la mecha */
              const k0 = Math.floor(u * TS); gM.setDrawRange(k0 * RS * 6, (TS - k0) * RS * 6); cur.getPoint(u, pc); chi.position.copy(pc); chi.visible = true; chi.scale.setScalar(.8 + .5 * Math.random());
              if ((tCh -= dt) <= 0 && FGO) { tCh = .07; pq.copy(pc); pq.y += .08; FGO(pq, .22 + Math.random() * .12, .35, .8, .12); }
              /* sin sonido propio (pendiente de FX de Josep: «fuse burning hiss»); el chisporroteo es la capa de chispas */ },
            explota() { if (volada) return; volada = 1; if (window.ORVULKAN_DEBUG) console.warn('VULKAN · TNT explota'); barril.visible = false; mecha.visible = false; chi.visible = false; if (SN) { SN.boom(1.5, [barril.position.x, barril.position.y, barril.position.z], 18, .85); setTimeout(() => { if (SN && !fin) SN.boom(1.0, [barril.position.x, barril.position.y + 1, barril.position.z], 24, 1.05); }, 220); } if (FGO) { for (let j = 0; j < 9; j++) { pq.copy(barril.position); pq.x += rnd(-.7, .7); pq.y += rnd(-.2, 1.1); pq.z += rnd(-.7, .7); FGO(pq, 3.2 + Math.random() * 3.2, .9 + Math.random() * .6, .5); } } }
          }; } } } catch (e) { console.warn('VULKAN · barril TNT', e); }
      /* ---------- v52.30 · EL CORTE SE VE VENIR (Josep 13-12: «no se ve el corte ni la rampa antes de saltar»): un lago de lava que brilla en el fondo del hueco, cuatro balizas de fuego en sus bordes y llamaradas que lamen la cueva desde 50 m antes ---------- */
      try { const sj = R.de('salto')[0]; if (sj) { const g0 = sj.a + 7.5, g1 = sj.b - 5.5, im = ix((g0 + g1) / 2), pc = P[im].clone().addScaledVector(up0, -3.4), Fm = R.F[im];
          const gl = new T.PlaneGeometry(2.4, g1 - g0 + 1); geos.push(gl); const ml = new T.MeshBasicMaterial({ color: new T.Color(2.4, .62, .06), side: T.DoubleSide }); ml.toneMapped = false; mats.push(ml);
          const lago = new T.Mesh(gl, ml); lago.frustumCulled = false; lago.position.copy(pc); lago.rotation.order = 'YXZ'; lago.rotation.y = Math.atan2(Fm.x, Fm.z); lago.rotation.x = -Math.PI / 2; /* sin lago de plano: flotaba en el aire junto a la vía (franja amarilla); el fondo ya brilla con las llamaradas */
          const gb = new T.SphereGeometry(.16, 8, 6); geos.push(gb); const mbz = new T.MeshBasicMaterial({ color: new T.Color(5, 2.2, .5) }); mbz.toneMapped = false; mats.push(mbz); const bal = [];
          [g0 - .3, g1 + .3].forEach(sv => [-1, 1].forEach(sdd => { const i2 = ix(sv), m = new T.Mesh(gb, mbz); m.frustumCulled = false; m.position.copy(P[i2]).addScaledVector(R.L[i2], sdd * .95).addScaledVector(up0, .22); W.add(m); bal.push(m); }));
          const pg = P[im].clone().addScaledVector(up0, -3.2); let tG = 0, tB = 0;
          GAP = { avanza(s, dt, t0) { if (s < sj.a - 55 || s > sj.b + 12) { bal.forEach(m => { m.visible = false; }); return; }
              tB += dt; bal.forEach((m, k) => { m.visible = true; m.scale.setScalar(.7 + .6 * Math.abs(Math.sin(tB * 4.2 + k * 1.7))); });
              if (FGO && (tG -= dt) <= 0) { tG = .16; for (let j = 0; j < 2; j++) { pq2.copy(pg).addScaledVector(R.F[im], rnd(-(g1 - g0) / 2, (g1 - g0) / 2)).addScaledVector(R.L[im], rnd(-1.6, 1.6)); pq2.y += rnd(0, 1.2); FGO(pq2, 2.4 + Math.random() * 1.6, .8 + Math.random() * .5, .9, .5); } } } }; } } catch (e) { console.warn('VULKAN · hueco del salto', e); }

      /* ---------- lava: lago, charca de la cascada, río de la cornisa y la cascada ---------- */
      const lavaM = (flujo, k, viva) => { const m = mat(LAVA_V, LAVA_F, { tC: { value: tLav[0] }, tE: { value: tLav[1] }, uFlujo: { value: new T.Vector2(flujo[0], flujo[1]) }, uK: { value: k || 1 }, uViva: { value: viva || 0 } }); lavaMats.push(m); return m; };
      const disco = (c, rx, rz, y, m) => { const g = new T.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) * .06, p.getZ(i) * .06); geos.push(g); const o = new T.Mesh(g, m); o.position.set(c[0], y, c[2]); o.frustumCulled = false; W.add(o); return o; };
      disco(HC, R.hall.r[0] * 1.08, R.hall.r[2] * 1.08, Lv, lavaM([.004, .0025], 1));
      const CS = R.cascada, cav = id => R.cavs.filter(c => c.id === id)[0], cc = cav('cascada'); disco(cc.c, cc.r[0] * 1.05, cc.r[2] * 1.05, cc.lava, lavaM([.006, -.004], 1.1));
      { const pos = [], uv = [], idx = [], rio = R.rio; for (let k = 0; k < rio.length; k++) { const a = rio[Math.max(0, k - 1)], b2 = rio[Math.min(rio.length - 1, k + 1)], dx = b2[0] - a[0], dz = b2[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, p = rio[k], y = p[1] - .42;
          pos.push(p[0] - nx * 2.3, y, p[2] - nz * 2.3, p[0] + nx * 2.3, y, p[2] + nz * 2.3); uv.push(0, k * .12, .28, k * .12); if (k) { const b0 = k * 2; idx.push(b0 - 2, b0, b0 - 1, b0 - 1, b0, b0 + 1); } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); geos.push(g); const o = new T.Mesh(g, lavaM([0, -.05], 1.25)); o.material.side = T.DoubleSide; o.frustumCulled = false; W.add(o); }
      { const h = CS.y1 - CS.y0 + 2, g = new T.CylinderGeometry(CS.r * .75, CS.r * 1.25, h, 20, 12, true), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) { const y = p.getY(i); u.setXY(i, u.getX(i) * .55, y * .016); const w = 1 + .16 * Math.sin(y * .7 + u.getX(i) * 9); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); } geos.push(g);
        const o = new T.Mesh(g, lavaM([0, .26], 1.9)); o.position.set(CS.x, CS.y0 + h / 2 - 1, CS.z); o.frustumCulled = false; W.add(o);
        halos.push([CS.x, CS.y0 + 1.5, CS.z, 9, 1.0, .34, .07, 0]); halos.push([CS.x, CS.y0 + 14, CS.z, 6, .5, .16, .03, 0]); }
      /* ---------- v53.41 · EL NÚCLEO DE LAVA (jueces 15-12: «lava de frente, con foco dominante»; ya delante de la vía): domo de magma de perfil irregular que asoma del lago de la gran sala, con costra y bloques oscuros en UNA malla fundida (2 llamadas de dibujo en total) y la cámara girando hacia él (MIRA); NU.ext = radio máximo real, comprobado sobre ruta.json ---------- */
      /* v53.52 · norma Blender de Josep: domo 96×40 con tres octavas de ruido, UV equidistantes (sin vetas estiradas), costra y bloques con relieve, normales suaves y color por vértice (roca oscura + grietas incandescentes + resplandor hacia el domo); ≈26 k triángulos en 2 mallas (domo 96×40 ≈7,6 k; anillo 24×96 ≈4,6 k; 7 bloques 40×26 ≈14 k; la costra va sin índice y con MeshBasic: lo que se ve es el color horneado) */
      const FONDO_T = false;
      { const rid = (x, y, z) => { const q = Math.abs(Math.sin(x * .9 + Math.sin(z * .7) * 1.5) * Math.sin(z * 1.1 + y * .8)); return Math.pow(1 - q, 10); };
        const g = new T.SphereGeometry(1, 96, 40, 0, Math.PI * 2, 0, Math.PI / 2); { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .15 * Math.sin(x * 7 + z * 3) * Math.sin(z * 6 - y * 4) + .08 * Math.sin(x * 15 + y * 9 + z * 11) + .035 * Math.sin(x * 31 + z * 27 - y * 13) * Math.sin(z * 23 + y * 17);
            const th = Math.acos(Math.min(1, y)), az = Math.atan2(z, x); u.setXY(i, th * Math.cos(az) * NU.rx * .09, th * Math.sin(az) * NU.rx * .09); p.setXYZ(i, x * n, y * (.92 + .08 * n), z * n); } } g.scale(NU.rx, NU.h, NU.rx); g.computeVertexNormals(); geos.push(g);
        const o = new T.Mesh(g, lavaM([.01, .02], 1.2, 1)); o.position.set(NU.x, Lv - 1.5, NU.z); g.computeBoundingSphere(); W.add(o);   /* v53.68 · con culling: fuera de vista no se dibuja */
        /* costra: anillo de roca enfriada en la base y siete bloques que rompen la silueta; todo en UNA malla con color por vértice */
        const trozos_ = [], rock = (gg, cx, cy, cz, amp, fr, sd) => { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + amp * (Math.sin(x * fr + sd) * Math.sin(z * fr * 1.3 - y * fr * .7) + .5 * Math.sin((x + y + z) * fr * 2.9 + sd * 2)); const d2 = 1 + amp * .38 * Math.sin(x * fr * 5.1 + z * fr * 3.7 + sd) * Math.sin(y * fr * 4.3 - x * fr * 2.9 + sd * 3); p.setXYZ(i, x * d * d2, y * (1 + (d - 1) * .5) * d2, z * d * d2); }
          if (gg.index) gg.computeVertexNormals(); else { const pn = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y, z) || 1; pn[i * 3] = x / l; pn[i * 3 + 1] = y / l; pn[i * 3 + 2] = z / l; } gg.setAttribute('normal', new T.BufferAttribute(pn, 3)); } const n = gg.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const wx = p.getX(i) + cx, wy = p.getY(i) + cy, wz = p.getZ(i) + cz, dx = NU.x - wx, dz = NU.z - wz, dl = Math.hypot(dx, dz) || 1, lit = .3 + .7 * Math.max(0, n.getY(i) * .75 + (n.getX(i) * dx + n.getZ(i) * dz) / dl * .65), glow = Math.max(0, (n.getX(i) * dx + n.getZ(i) * dz) / dl) * Math.max(0, 1 - (wy - (Lv - 1.5)) / (NU.h * .6)), ck = rid(wx, wy, wz) * .9;
            c[i * 3] = .07 * lit + .3 * glow + 1.1 * ck; c[i * 3 + 1] = .03 * lit + .07 * glow + .32 * ck; c[i * 3 + 2] = .012 * lit + .01 * glow + .05 * ck; } gg.setAttribute('color', new T.BufferAttribute(c, 3)); const q = gg.index ? gg.toNonIndexed() : gg; if (q !== gg) gg.dispose(); return q; };
        { const gt = new T.TorusGeometry(NU.rx * .97, 2.4, 24, 96); gt.rotateX(Math.PI / 2); gt.scale(1, .55, 1); /* v53.71 · jueces R14: el anillo se desplazaba ANTES de aplicar el ruido (que escala desde el origen del mundo) y salía una falda de pinchos grises; ahora se deforma centrado y luego se coloca */ trozos_.push(rock(gt, NU.x, Lv - .2, NU.z, .09, 1.1, 1).applyMatrix4(new T.Matrix4().makeTranslation(NU.x, Lv - .2, NU.z))); }
        for (let k = 0; k < 7; k++) { const a = k * 2.4 + .6, rr = NU.rx * (.35 + .08 * (k % 3)), gl = new T.SphereGeometry(1.3 + (k % 3) * .6, 40, 26); gl.scale(1.25, .85, 1.05); gl.rotateX(k); gl.rotateY(k * 2); const cx = NU.x + Math.cos(a) * rr, cy = Lv - 1.5 + NU.h * Math.sqrt(Math.max(0, 1 - (rr / NU.rx) ** 2)) * .74, cz = NU.z + Math.sin(a) * rr; trozos_.push(rock(gl, cx, cy, cz, .15, 2.3, k).applyMatrix4(new T.Matrix4().makeTranslation(cx, cy, cz))); }
        const nV = trozos_.reduce((q, z) => q + z.attributes.position.count, 0), pp = new Float32Array(nV * 3), cc = new Float32Array(nV * 3); let off = 0; trozos_.forEach(z => { pp.set(z.attributes.position.array, off); cc.set(z.attributes.color.array, off); off += z.attributes.position.array.length; z.dispose(); });
        const gc = new T.BufferGeometry(); gc.setAttribute('position', new T.BufferAttribute(pp, 3)); gc.setAttribute('color', new T.BufferAttribute(cc, 3)); gc.computeBoundingSphere(); geos.push(gc); const mc = new T.MeshBasicMaterial({ vertexColors: true }); mats.push(mc); const oc = new T.Mesh(gc, mc); W.add(oc);
        /* v53.73 · jueces R15–R16: la malla horneada de la cueva tiene un HUECO sin caras a la izquierda del núcleo (los rayos no impactan; con la cueva anulada se ve la forma del agujero): se veía el negro del fondo. Cúpula de roca oscura y cálida (más caliente abajo, por la lava) que solo se dibuja con la cámara a menos de 85 m de ella (t≈85–115, en la sala del núcleo) */
        { const gF = new T.SphereGeometry(100, 24, 16), pF = gF.attributes.position, cF = new Float32Array(pF.count * 3); for (let i = 0; i < pF.count; i++) { const t = Math.max(0, Math.min(1, (pF.getY(i) / 100 + 1) / 2)), w = Math.pow(1 - t, 2); cF[i * 3] = FONDO_T ? 1 : .018 + .1 * w; cF[i * 3 + 1] = FONDO_T ? 0 : .009 + .034 * w; cF[i * 3 + 2] = FONDO_T ? 1 : .006 + .012 * w; } gF.setAttribute('color', new T.BufferAttribute(cF, 3)); geos.push(gF);
          const mF = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false }); mats.push(mF); const oF = new T.Mesh(gF, mF); oF.position.set(NU.x, Lv + 10, NU.z); oF.renderOrder = -5; oF.frustumCulled = false; const vA = new T.Vector3(), vB = new T.Vector3(); oF.onBeforeRender = (rr, sc, cam) => { mF.colorWrite = cam.getWorldPosition(vA).distanceTo(oF.getWorldPosition(vB)) < 85; }; W.add(oF); }
        halos.push([NU.x, Lv + 9, NU.z, 46, 1.1, .34, .06, 0]); halos.push([NU.x, Lv + 14, NU.z, 16, 1.0, .5, .15, 0]); halos.push([NU.x, Lv + 2, NU.z, 26, .8, .22, .04, 0]); }

      /* ---------- v43.7 · flora luminiscente donde antes había cristales (su luz de color sigue horneada en la roca) ---------- */
      { const CC = [[.10, .95, .85], [.70, .25, 1.0], [.45, 1.0, .25]], n = R.cristales.length, rc = semilla(31), col = new T.Color(), nn = new T.Vector3(), eje = new T.Vector3(), t1 = new T.Vector3(), t2 = new T.Vector3(), qZ = new T.Quaternion(), zz = new T.Vector3(0, 0, 1);
        const gCap = new T.LatheGeometry([[.001, .30], [.30, .285], [.62, .22], [.88, .12], [1.0, .0], [.93, -.02], [.55, .10], [.12, .16], [.001, .16]].map(a => new T.Vector2(a[0], a[1] + .02)), 14), gTal = new T.CylinderGeometry(.55, 1, 1, 6, 2, true).translate(0, .5, 0),
          gHil = new T.CylinderGeometry(1, .35, 1, 5, 14, true).translate(0, -.5, 0), gLiq = new T.CircleGeometry(1, 12); geos.push(gCap, gTal, gHil, gLiq);
        const cv0 = [0, 0, 0], poneV = (im, ...a) => { const k = im.count; pone(im, ...a); if (im.count > k) im.geometry.attributes.aVis.setXYZ(k, cv0[0], cv0[1], cv0[2]); };
        [[gCap, n * 9], [gTal, n * 7], [gHil, n * 10], [gLiq, n * 3]].forEach(([g, m]) => g.setAttribute('aVis', new T.InstancedBufferAttribute(new Float32Array(m * 3), 3)));
        const mB = k => mat(BIO_V, BIO_F, null, Object.assign({ defines: { TIPO: k } }, k === 3 ? { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide } : k === 0 ? { side: T.DoubleSide } : {}));
        const cap = inst(gCap, mB(0), n * 9), tal = inst(gTal, mB(1), n * 7), hil = inst(gHil, mB(2), n * 10), liq = inst(gLiq, mB(3), n * 3);
        const tinte = (im, c, k) => { col.setRGB(c[0] * k * (.8 + rc() * .4), c[1] * k * (.8 + rc() * .4), c[2] * k * (.8 + rc() * .4)); im.setColorAt(im.count, col); };
        const I0 = 0, esp = [];
        /* nada dentro del gálibo del buggy: una pieza de radio r en (x, y, z) vale si queda a más de 1,5 m del eje de la vía (o bien por encima o por debajo) */
        const libre = (x, y, z, r) => { for (let i = I0; i < N; i += 2) { const q = P[i], dy = y - q.y; if (dy - r > 2.5 || dy + r < -1.9) continue; const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz < (1.5 + r) * (1.5 + r)) return false; } return true; };
        /* v52 · cada grupo de setas se pega a la roca REAL: un rayo desde fuera contra la malla de la cueva da el punto y la normal; si no hay roca a mano, el grupo no se pone (antes quedaban colgando en el aire de galerías oscuras) */
        R.cristales.forEach(c0 => { const o0 = c0.p, n0 = c0.n, h0 = SUE.ray(o0[0] + n0[0] * .9, o0[1] + n0[1] * .9, o0[2] + n0[2] * .9, -n0[0], -n0[1], -n0[2], 2.0); if (!h0) return; const zt = trozos[h0[4]]; cv0[0] = zt.a; cv0[1] = zt.b; cv0[2] = zt.sala ? 1 : zt.casc ? 2 : 0; const c = Object.assign({}, c0, { p: [o0[0] + n0[0] * .9 - n0[0] * h0[0], o0[1] + n0[1] * .9 - n0[1] * h0[0], o0[2] + n0[2] * .9 - n0[2] * h0[0]], n: [h0[1], h0[2], h0[3]] }); nn.fromArray(c.n); const cc2 = CC[c.c], cc3 = CC[(c.c + 1 + (rc() < .5 ? 1 : 0)) % 3], t = c.t; t1.set(nn.y, -nn.x, 0); if (t1.lengthSq() < .01) t1.set(1, 0, 0); t1.normalize(); t2.crossVectors(nn, t1).normalize(); qZ.setFromUnitVectors(zz, nn);
          const X = (a, b, h) => c.p[0] + t1.x * a + t2.x * b + nn.x * h, Y = (a, b, h) => c.p[1] + t1.y * a + t2.y * b + nn.y * h, Z = (a, b, h) => c.p[2] + t1.z * a + t2.z * b + nn.z * h;
          /* liquen pegado a la roca */
          for (let j = 0, k = 1 + Math.floor(rc() * 2.4); j < k; j++) { const a = (rc() - .5) * t * 1.6, b = (rc() - .5) * t * 1.6, r = t * (.45 + rc() * .55); tinte(liq, j ? cc3 : cc2, .8); qM.copy(qZ).multiply(new T.Quaternion().setFromAxisAngle(zz, rc() * 6.28)); poneV(liq, X(a, b, .09), Y(a, b, .09), Z(a, b, .09), qM, r, r * (.7 + rc() * .3), 1); }
          if (nn.y > .35) {                                                             /* suelo: corro de setas */
            for (let j = 0, k = 4 + Math.floor(rc() * 4); j < k; j++) { const a = j ? (rc() - .5) * t * 1.3 : 0, b = j ? (rc() - .5) * t * 1.3 : 0, alto = t * (j ? .22 + rc() * .5 : .75 + rc() * .25), rad = alto * (.34 + rc() * .22), gro = Math.max(.025, rad * .16);
              eje.set((rc() - .5) * .5, 1, (rc() - .5) * .5).normalize(); qM.setFromUnitVectors(up0, eje); const x = X(a, b, -.08), y = Y(a, b, -.08), z = Z(a, b, -.08), cj = j % 3 === 2 ? cc3 : cc2; if (!libre(x + eje.x * alto, y + eje.y * alto, z + eje.z * alto, rad) || !libre(x, y + alto * .5, z, .1)) continue;
              tinte(tal, cj, 1); poneV(tal, x, y, z, qM, gro, alto, gro); tinte(cap, cj, 1); poneV(cap, x + eje.x * alto, y + eje.y * alto - rad * .12, z + eje.z * alto, qM, rad, rad * (.8 + rc() * .5), rad); } }
          else if (nn.y < -.35) {                                                       /* techo: cortina de zarcillos; nunca dentro del gálibo del buggy */
            let dm = 1e9, ym = -1e9; for (let i = I0; i < N; i += 2) { const dx = P[i].x - c.p[0], dz = P[i].z - c.p[2], d2 = dx * dx + dz * dz; if (d2 < dm && Math.abs(P[i].y - c.p[1]) < 14) { dm = d2; ym = P[i].y; } }
            const tope = dm < 9 ? Math.max(0, c.p[1] - (ym + 2.9)) : 99;
            for (let j = 0, k = 5 + Math.floor(rc() * 5); j < k; j++) { const a = (rc() - .5) * t * 1.5, b = (rc() - .5) * t * 1.5; let largo = Math.min(tope, t * (.7 + rc() * 1.5)); const hx = X(a, b, -.1), hy = Y(a, b, -.1) + .1, hz = Z(a, b, -.1); while (largo >= .3 && !(libre(hx, hy - largo, hz, .25) && libre(hx, hy - largo * .5, hz, .25))) largo *= .7; if (largo < .3 || !libre(hx, hy, hz, .1)) continue; const gro = .018 + rc() * .014;
              tinte(hil, j % 3 === 2 ? cc3 : cc2, 1); poneV(hil, X(a, b, -.1), Y(a, b, -.1) + .1, Z(a, b, -.1), null, gro, largo, gro); } }
          else {                                                                        /* pared: hongos de repisa escalonados */
            for (let j = 0, k = 3 + Math.floor(rc() * 4); j < k; j++) { const rad = t * (.14 + rc() * .2), a = (rc() - .5) * t * .9, h = (j - k / 2) * t * .26 + (rc() - .5) * .1;
              if (!libre(c.p[0] + t1.x * a + nn.x * rad * .45, c.p[1] + h, c.p[2] + t1.z * a + nn.z * rad * .45, rad)) continue; tinte(cap, j % 3 === 2 ? cc3 : cc2, 1); poneV(cap, c.p[0] + t1.x * a + nn.x * rad * .45, c.p[1] + h, c.p[2] + t1.z * a + nn.z * rad * .45, null, rad, rad * .5, rad); } }
          for (let j = 0; j < 12; j++) esp.push(c.p[0] + nn.x * t * .8 + (rc() - .5) * t * 3, c.p[1] + nn.y * t * .8 + (rc() - .5) * t * 2.4, c.p[2] + nn.z * t * .8 + (rc() - .5) * t * 3, cc2[0], cc2[1], cc2[2], rc());
          halos.push([c.p[0] + nn.x * c.t * .6, c.p[1] + nn.y * c.t * .6, c.p[2] + nn.z * c.t * .6, 1.7 * c.t, cc2[0] * .24, cc2[1] * .24, cc2[2] * .24, 0]); });
        [cap, tal, hil, liq].forEach(o => { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; });
        SUE.fin();
        /* esporas que flotan alrededor */
        { const ne = esp.length / 7, ep = new Float32Array(ne * 3), ec = new Float32Array(ne * 4); for (let i = 0; i < ne; i++) { ep.set(esp.slice(i * 7, i * 7 + 3), i * 3); ec.set(esp.slice(i * 7 + 3, i * 7 + 7), i * 4); }
          const eG = new T.BufferGeometry(); eG.setAttribute('position', new T.BufferAttribute(ep, 3)); eG.setAttribute('aC', new T.BufferAttribute(ec, 4)); geos.push(eG);
          const eM = new T.ShaderMaterial({ uniforms: { uT: UG.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
            vertexShader: 'uniform float uT;attribute vec4 aC;varying vec4 vK;void main(){vec3 p=position;float s=aC.a;p.x+=sin(uT*.35+s*40.)*.5;p.y+=sin(uT*.27+s*23.)*.45+fract(uT*.02+s)*.6;p.z+=cos(uT*.31+s*31.)*.5;vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;vK=vec4(aC.rgb,(.45+.55*sin(uT*(1.2+s)+s*60.))*(1.-smoothstep(22.,48.,d)));gl_PointSize=clamp(46.*(.5+s)/d,1.,7.);gl_Position=projectionMatrix*mv;}',
            fragmentShader: 'varying vec4 vK;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vK.rgb*vK.a*(1.-d*2.)*1.4,1.);}' }); mats.push(eM);
          const es = new T.Points(eG, eM); es.frustumCulled = false; W.add(es); soloDentro.push(es); } }

      /* ---------- el cráter: cielo de noche con luna arriba, haz de luz con polvo en suspensión ---------- */
      { const ch = R.chimenea, cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); let g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#9fc4ff'); g.addColorStop(.25, '#3d68b8'); g.addColorStop(.7, '#12254f'); g.addColorStop(1, '#050a18'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
        const rc = semilla(5); for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + rc() * .7) + ')'; x.fillRect(rc() * 256, rc() * 256, 1.4, 1.4); } g = x.createRadialGradient(150, 110, 0, 150, 110, 26); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#e8f1ff'); g.addColorStop(.62, 'rgba(200,220,255,.35)'); g.addColorStop(1, 'rgba(200,220,255,0)'); x.fillStyle = g; x.fillRect(100, 60, 100, 100);
        const tx = new T.CanvasTexture(cv); if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding; texs.push(tx); const mm = new T.MeshBasicMaterial({ map: tx, color: new T.Color(1.6, 1.6, 1.6), side: T.DoubleSide }); mats.push(mm); const cg = new T.CircleGeometry(ch.r * 2.6, 32); geos.push(cg);
        const cielo = new T.Mesh(cg, mm); cielo.rotation.x = Math.PI / 2; cielo.position.set(ch.c[0] + 2, 26.5, ch.c[2] - 1); cielo.frustumCulled = false; W.add(cielo);
        const h = 26 - Lv, rg = new T.CylinderGeometry(ch.r * .85, ch.r * 1.75, h, 40, 1, true); geos.push(rg);
        rayos = new T.ShaderMaterial({ uniforms: { uT: UG.uT, uCueva: UG.uCueva, uExp: UG.uExp }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
          vertexShader: 'uniform mat4 uCueva;varying vec3 vN;varying vec3 vV;varying vec2 vU;void main(){vec4 wp=modelMatrix*vec4(position,1.);vec3 cp=(uCueva*wp).xyz;vN=normalize(mat3(uCueva)*mat3(modelMatrix)*normal);vV=normalize((uCueva*vec4(cameraPosition,1.)).xyz-cp);vU=uv;gl_Position=projectionMatrix*viewMatrix*wp;}',
          fragmentShader: 'uniform float uT;uniform float uExp;varying vec3 vN;varying vec3 vV;varying vec2 vU;void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),1.6);float r=.55+.45*sin(vU.x*56.+sin(vU.x*17.+uT*.11)*2.)*sin(vU.x*23.-uT*.07);float a=e*r*smoothstep(0.,.25,vU.y)*mix(.35,1.,vU.y)*.15;gl_FragColor=vec4(vec3(.50,.70,1.)*a*min(uExp,1.5),1.);}' }); mats.push(rayos);
        const haz = new T.Mesh(rg, rayos); haz.position.set(ch.c[0] + 1, Lv + h / 2, ch.c[2] - .6); haz.rotation.z = -.05; haz.frustumCulled = false; haz.renderOrder = 5; W.add(haz); }
      /* brasas que suben del lago y de la charca, y polvo iluminado en el aire */
      { const NB = 900, bp = new Float32Array(NB * 3), bs = new Float32Array(NB); for (let i = 0; i < NB; i++) { const casc = i > 700, c = casc ? cc.c : HC, r = casc ? cc.r : R.hall.r; bp.set([c[0] + (Math.random() - .5) * r[0] * 1.8, casc ? cc.lava : Lv, c[2] + (Math.random() - .5) * r[2] * 1.8], i * 3); bs[i] = Math.random(); }
        const bG = new T.BufferGeometry(); bG.setAttribute('position', new T.BufferAttribute(bp, 3)); bG.setAttribute('semilla', new T.BufferAttribute(bs, 1)); geos.push(bG);
        const bM = new T.ShaderMaterial({ uniforms: { uT: UG.uT }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
          vertexShader: 'uniform float uT;attribute float semilla;varying float vA;void main(){vec3 p=position;float c=fract(semilla*7.3+uT*(.022+semilla*.03));p.y+=c*46.;p.x+=sin(uT*.7+semilla*40.)*2.8*c;p.z+=cos(uT*.6+semilla*31.)*2.8*c;vA=(1.-c)*smoothstep(0.,.08,c);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(70.*(.4+semilla)/-mv.z,1.,9.);gl_Position=projectionMatrix*mv;}',
          fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vec3(1.,.45,.1)*vA*(1.-d*2.)*1.7,1.);}' }); mats.push(bM);
        const brasas = new T.Points(bG, bM); brasas.frustumCulled = false; W.add(brasas); }

      /* ---------- halos (faroles, cristales, cascada): cuadros que miran siempre a la cámara ---------- */
      { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const n = halos.length + 8, aC = new Float32Array(n * 4), aK = new Float32Array(n * 4);
        halos.forEach((h, i) => { aC.set(h.slice(0, 4), i * 4); aK.set(h.slice(4, 8), i * 4); }); g.setAttribute('aC', new T.InstancedBufferAttribute(aC, 4)); g.setAttribute('aK', new T.InstancedBufferAttribute(aK, 4)); g.instanceCount = halos.length; geos.push(g); haloG = g;
        haloMat = new T.ShaderMaterial({ uniforms: { uCueva: UG.uCueva, uNiebla: UG.uNiebla, uExp: UG.uExp, uT2: UG.uT, tLuz: UG.tLuz, tLuz2: UG.tLuz2, uVLo: UG.uVLo, uVInv: UG.uVInv, uLuzK: UG.uLuzK }, vertexShader: HALO_V, fragmentShader: HALO_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending }); mats.push(haloMat);
        const o = new T.Mesh(g, haloMat); o.frustumCulled = false; o.renderOrder = 6; W.add(o); }

      /* ---------- el derrumbe: rocas que caen delante sobre el montón que tapa la vía ---------- */
      { const der = R.de('derrumbe')[0]; if (der) { const rc = semilla(41), cim = R.rocas.slice().sort((a, b2) => b2[1] - a[1]).slice(0, 9);
          cim.forEach((r, k) => { const g = new T.SphereGeometry(1, 16, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = 1 + .22 * Math.sin(x * 3.1 + k) * Math.cos(y * 2.7 + k * 2) + .14 * Math.sin(z * 5.3 + x * 2 + k); p.setXYZ(i, x * w, y * w * .85, z * w); } g.computeVertexNormals(); geos.push(g);
            const m = new T.Mesh(g, mPied), a = r[3] * (.55 + rc() * .25); m.scale.setScalar(a); m.frustumCulled = false; m.visible = false; W.add(m);
            const fin_ = new T.Vector3(r[0], r[1] + r[3] * .75, r[2]); rocasCae.push({ m, fin: fin_, alto: 7 + rc() * 2.5, s0: der.a + k * (der.b - der.a) / 9.5, t: -1, a, eje: new T.Vector3(rc() - .5, rc() - .5, rc() - .5).normalize(), sono: 0 }); }); } }

      /* ---------- la vagoneta: baja por delante para ver la vía, tablones con flejes de hierro, llantas de verdad, farol y Mevi a la izquierda ---------- */
      /* v42.7 · VULKAN ya no va en vagoneta de mina: lleva el BUGGY TIKI (ORMUNDOS.vehiculo, onride-vehiculos.js). Tú vas en la butaca derecha y Mevi en la izquierda,
         así que el asiento queda 27 cm a la derecha del eje de la vía (OX). Si el buggy no carga, sigue la vagoneta de antes. */
      /* v45.0 · el buggy se monta tal cual lo trae su modelo: aquí ya no se le añade ni se le quita nada (ni máscaras ni antorchas) */
      { let G = null; if (ORMUNDOS.vehiculo) { try { G = await ORMUNDOS.vehiculo(T, 'volcan', { raiz, R: op.R }); } catch (e) { console.warn('VULKAN · buggy', e); G = null; } if (fin) { if (G) G.userData.quita(); return; } }
        if (G) { VEH = G; OX = G.userData.ojo.x; G.position.x = -OX; C.add(G); chPts.position.x = -OX; const f = G.userData.focos; foco.set(0, -.72, -1.6); if (f.length) foco.copy(f[0]).add(f[f.length - 1]).multiplyScalar(.5); foco.x -= OX; luzM.position.set(-OX, -.2, -1.3); sienta(); }
        else { G = hazVagoneta(T, Acum, piezas, { mad: mMad, hie: mHie, lla: mLla, far: mFar }); C.add(G); G.userData.ruedas.forEach(r => ruedas.push(r)); mats.push(G.userData.cristal); foco.copy(G.userData.foco); } }

      /* ---------- sonido: fuentes fijas en la cueva ---------- */
      /* ruido que se repite (cuatro canales, cuatro octavas): da cuerpo a las llamas, al humo y a las salpicaduras */
      const tRuido = (() => { const n = 128, d = new Uint8Array(n * n * 4), rs = semilla(99);
        for (let ch = 0; ch < 4; ch++) { const oct = [4, 8, 16, 32].map(m => { const g = new Float32Array(m * m); for (let i = 0; i < g.length; i++) g[i] = rs(); return { m, g }; });
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0, a = .5, tot = 0; for (let o = 0; o < 4; o++) { const m = oct[o].m, g = oct[o].g, fx = x / n * m, fy = y / n * m, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), x1 = (x0 + 1) % m, y1 = (y0 + 1) % m;
              v += a * ((g[y0 * m + x0] * (1 - sx) + g[y0 * m + x1] * sx) * (1 - sy) + (g[y1 * m + x0] * (1 - sx) + g[y1 * m + x1] * sx) * sy); tot += a; a *= .5; } d[(y * n + x) * 4 + ch] = Math.round(cl((v / tot - .5) * 1.7 + .5, 0, 1) * 255); } }
        const tx = new T.DataTexture(d, n, n, T.RGBAFormat); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.minFilter = T.LinearMipmapLinearFilter; tx.magFilter = T.LinearFilter; tx.generateMipmaps = true; tx.needsUpdate = true; texs.push(tx); return tx; })();
      /* ---------- explosiones (v42.4): bolas de fuego con volumen. Cada una es una nube de ruido que nace blanca y amarilla, se enrojece al enfriarse
         y acaba en humo oscuro que tapa lo de detrás (mezcla premultiplicada), con pavesas que salen despedidas; su resplandor alumbra la roca (uFg) ---------- */
      { const NF = 72, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
        const aC = new Float32Array(NF * 4), aK = new Float32Array(NF * 4).fill(-99); g.setAttribute('aC', new T.InstancedBufferAttribute(aC, 4)); g.setAttribute('aK', new T.InstancedBufferAttribute(aK, 4)); g.instanceCount = NF; geos.push(g);
        const m = new T.ShaderMaterial({ uniforms: { uT2: UG.uT, uExp: UG.uExp, tN: { value: tRuido }, uHumo: UHUMO }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
          vertexShader: `attribute vec4 aC;attribute vec4 aK;uniform float uT2;varying vec2 vQ;varying float vL;varying float vS;void main(){float l=(uT2-aK.x)/aK.y;vL=l;vS=aK.z;vec4 mv=modelViewMatrix*vec4(aC.xyz+vec3(0.,l*aC.w*aK.w,0.),1.);float sz=aC.w*(.34+.76*sqrt(clamp(l,0.,1.)));if(l<0.||l>1.)sz=0.;mv.xy+=position.xy*sz;vQ=position.xy;gl_Position=projectionMatrix*mv;}`,
          fragmentShader: `uniform sampler2D tN;uniform float uT2;uniform float uExp;uniform float uHumo;varying vec2 vQ;varying float vL;varying float vS;
void main(){float l=clamp(vL,0.,1.),d=length(vQ);float an=vS*6.283+l*.9;float ca=cos(an),sa=sin(an);vec2 q=vec2(ca*vQ.x-sa*vQ.y,sa*vQ.x+ca*vQ.y);vec2 u=q*(.30+.12*vS)+vec2(vS*3.7,vS*9.1);
float n1=texture2D(tN,u+vec2(0.,-uT2*.06)).r,n2=texture2D(tN,u*2.6+vec2(uT2*.05,-uT2*.15)).g,n3=texture2D(tN,u*6.3-vec2(0.,uT2*.28)).b;float n=n1*.52+n2*.32+n3*.16;
float cuerpo=(1.-d)*1.4+(n-.5)*1.5;float dens=smoothstep(.14,.52,cuerpo)*smoothstep(1.,.5,d);
float frio=smoothstep(0.,.62,l);float calor=clamp(cuerpo*1.3-.12,0.,1.5)*(1.-frio)*(1.25-.25*l);
vec3 f=mix(vec3(.70,.04,.0),vec3(1.,.36,.03),smoothstep(.08,.42,calor));f=mix(f,vec3(1.,.78,.30),smoothstep(.42,.82,calor));f=mix(f,vec3(1.,.96,.84),smoothstep(.9,1.35,calor));
vec3 emi=f*calor*calor*3.6;
float pv=texture2D(tN,q*.9/(.28+l*1.1)+vec2(vS*5.3,vS*2.9)).a;emi+=vec3(1.,.58,.16)*smoothstep(.83,.93,pv)*(1.-l)*(1.-l)*smoothstep(1.,.5,d)*4.;
float humo=dens*smoothstep(.16,.55,l)*(1.-smoothstep(.72,1.,l))*.82*clamp(1.-calor*1.6,0.,1.);float ap=1.-smoothstep(.85,1.,l);
gl_FragColor=vec4(emi*dens*ap*min(uExp,1.3)*1.1+vec3(1.,.96,.92)*uHumo*humo*(.6+.8*n2),humo);}` }); mats.push(m);
        const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; W.add(o); let nf = 0;
        FGO = (p, tam, dur, sube, luz) => { const k = nf = (nf + 1) % NF; aC.set([p.x, p.y, p.z, tam], k * 4); aK.set([UG.uT.value, dur * 1.7, Math.random(), sube === undefined ? .35 : sube], k * 4); g.attributes.aC.needsUpdate = true; g.attributes.aK.needsUpdate = true;
          if (luz !== 0) { const kk = (luz || 1) * tam * 2.2; if (kk > fgK) { fgK = kk; fgP.copy(p); } } }; }
      /* géiseres de lava que revientan en el lago al pasar por la gran sala, y reventones en las paredes del tubo del final */
      { const rg = semilla(77), lan = R.de('lanza')[0]; let i0 = -1; for (let i = 0; i < N; i++) if (R.zona[i] === 1) { i0 = i; break; }
        if (i0 >= 0) [40, 105, 170, 250, 330].forEach(d => { const i = ix(s_(i0) + d); if (R.zona[i] !== 1) return; const L = new T.Vector3().crossVectors(R.F[i], R.U[i]).normalize(), sd = rg() < .5 ? -1 : 1, q = P[i].clone().addScaledVector(L, sd * (10 + rg() * 6)).addScaledVector(R.F[i], 16); q.y = Lv + .5; EXPL.push({ s: s_(i) - 9, p: q, tipo: 'geiser', k: .8 + rg() * .5 }); });
        if (lan) for (let s = lan.a + 34; s < lan.b - 16; s += 21 + rg() * 9) { const i = ix(s + 14), L = new T.Vector3().crossVectors(R.F[i], R.U[i]).normalize(), sd = rg() < .5 ? -1 : 1; EXPL.push({ s, p: P[i].clone().addScaledVector(L, sd * 3.1).addScaledVector(R.U[i], 1.2 + rg() * 1.6), tipo: 'pared', k: .7 + rg() * .4 }); } }
      /* lo que solo está dentro del volcán no se dibuja mientras se viaja por la isla */
      if (R.isla) { const mm = new T.Matrix4(), tz = new Set(trozos.map(z => z.o)); W.children.forEach(o => { if (!o.visible || tz.has(o)) return; let zmax = -1e9;
          if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mm); zmax = Math.max(zmax, mm.elements[14] + o.position.z); } }
          else if (o.isMesh || o.isPoints) { if (o.position.lengthSq() < 1e-6 && o.geometry && o.geometry.attributes.position) { o.geometry.computeBoundingBox(); zmax = o.geometry.boundingBox.max.z; } else zmax = o.position.z; }
          else if (o.isGroup && o.children.length) zmax = o.position.z; else return;
          if (zmax < 30) soloDentro.push(o); }); }
      if (R.isla) { await cargaLib('borradores/onride-vulkan-fauna.js?v=' + VER).catch(() => {}); await cargaLib('borradores/onride-vulkan-luau.js?v=' + VER).catch(() => {}); await cargaLib('borradores/onride-vulkan-isla.js?v=' + VER); if (fin) return; ISLA = await window.ORVULKAN_ISLA.monta({ T, W, R, UG, B, q, G_V, G_F, ATR_V, ATR_F, mat, glb, par, ktx, atrezo, lavaM, Acum, texs, geos, mats, tRA, tMad, piezas, cam: op.cam, rend: op.R , tRuido, fx: { FGO, sn: () => SN, mevi: () => MV, tiembla: k => { tiembla = Math.min(1.2, tiembla + k); } } }); if (fin) return; }
      apoya(ISLA && ISLA.altT ? ISLA.altT : null);
      /* gafas (fase 2): las piezas pesadas con menos triángulos (tallas, fauna, plantas, rocas; error ≤ 6 cm) y el buggy al 30 % (error ≤ 4,5 cm, mismas costuras de textura); en pantalla nada cambia */
      if (window.ORQ && ORQ.gafas) try { const a = await ORQ.aligera(W, { raiz, todos: 1, excluye: o => o === gl.scene }),   /* la roca de la cueva no: su luz va horneada por vértice */ b = VEH ? await ORQ.aligera(VEH, { raiz, minM: 3000, ratioM: .3, errM: .02, errAbs: .045 }) : [0, 0, 0]; if (fin) return; W.userData.fq = ORQ.fundeGrupos(W, { excluye: o => o === gl.scene });   /* y las piezas fijas de cada grupo (estación tiki, luau, criaturas…) juntas por material */
        if (window.ORDEBUG) console.log('VULKAN · gafas · simplificadas', a, b, 'fundidas', W.userData.fq ? W.userData.fq.n() : 0); } catch (e) { console.warn('VULKAN · gafas', e); }
      if (SN) montaSonido();
      if (window.ORQ && ORQ.gafas) { W.userData.rq = ORQ.recorta(W, { aligera: { raiz, excluye: o => o === gl.scene } }); if (ORQ.lodDist) W.userData.lq = ORQ.lodDist(W, { raiz, piel: [[2.5, 1], [8, .5], [1e9, .25]] }); }   /* fase 3: personas y piezas pesadas por distancia (completas de cerca) */   /* lo que nace tarde, con la lista de atributos corta: la luz horneada de la cueva (aLuz…) nunca se toca */   /* gafas (fase 2): lo que no se recortaba se recorta contra la vista con su esfera real; en pantalla nada cambia */
      W.visible = true; W.userData.listo = 1; listo = true; ctrl.dispatchEvent(new Event('canplay'));
    })().catch(e => { console.warn('volcán', e); ctrl.dispatchEvent(new Event('error')); });

    function montaSonido() { if (!SN || !R || AUD.hecho) return; AUD.hecho = 1; const c = AUD.capas, HC = R.hall.c, Lv = R.lava, cs = R.cascada, P = SN.pan, at = (p, x, y, z) => { SN.pon(p, x, y, z); return p; };
      c.retumbo = SN.capa(SN.br, 'lowpass', 340, .7, null, .15);   /* v47.7 · con el paso alto común de 100 Hz los graves de antes no se oían: todos los fondos graves suben una octava */ c.viento = SN.capa(SN.nb, 'bandpass', 650, .45, null, .1); c.volcan = SN.capa(SN.br, 'lowpass', 260, .9, null, .3);
      c.rod = SN.capaM('rodA', B + 'musica/amb-tren-a.m4a' + q); c.rodB = SN.capaM('rodB', B + 'musica/amb-tren-b.m4a' + q); c.grava = SN.capaM('grava', B + 'musica/amb-grava.m4a' + q); c.lvF = SN.capaM('lvF', B + 'musica/amb-lava-flujo.m4a' + q); c.lv1 = SN.capaM('lv1', B + 'musica/amb-lava-rio1.m4a' + q); c.lv2 = SN.capaM('lv2', B + 'musica/amb-lava-rio2.m4a' + q); SN.carga('antor', B + 'musica/amb-antorchas.m4a' + q); SN.carga('vapor', B + 'musica/fx-vapor.m4a' + q); ['a', 'b', 'c'].forEach(x => SN.carga('x' + x, B + 'musica/fx-expl-' + x + '.m4a' + q));   /* v52.16 · rodar = los dos trenes de Josep; lava = sus lazos y su flujo; explosiones = sus tres FX */
      { const LP = []; (R.isla && R.isla.rios || []).forEach(r => r.forEach((q_, k) => { if (k % 2 === 0) LP.push(q_[0], q_[1], q_[2]); })); (R.isla && R.isla.manantiales || []).forEach(q_ => LP.push(q_[0], q_[1], q_[2])); (R.rio || []).forEach(q_ => LP.push(q_[0], q_[1], q_[2])); AUD.lava = LP; }   /* puntos de lava: de aquí sale la distancia que manda el sonido del río */ SN.carga('clac', B + 'musica/fx-clac.m4a' + q); SN.carga('chir', B + 'musica/fx-chirrido.m4a' + q); SN.carga('chof', B + 'musica/fx-chapuzon.m4a' + q); SN.carga('loros', B + 'musica/fx-loros.m4a' + q); SN.carga('murc', B + 'musica/fx-murcielagos.m4a' + q);
      c.rI = SN.capa(SN.br, 'lowpass', 420, .8, P(1.2, .6), .25); c.rD = SN.capa(SN.br, 'lowpass', 420, .8, P(1.2, .6), .25); c.chir = SN.capa(SN.nb, 'bandpass', 3200, 11, P(1.2, .6), .5); c.roca = SN.capa(SN.br, 'lowpass', 800, .7, P(1.2, .6), .4);
      c.lago = [[-22, -8], [24, 18], [2, -30], [30, -18]].map(([x, z]) => SN.capa(SN.br, 'lowpass', 340, .8, at(P(16, 1), HC[0] + x, Lv + 1, HC[2] + z), .6));
      c.casc = SN.capa(SN.nb, 'lowpass', 520, .5, at(P(9, 1.1), cs.x, cs.y0 + 6, cs.z), .7); c.casc2 = SN.capa(SN.br, 'lowpass', 240, .8, at(P(9, 1.1), cs.x, cs.y0 + 1, cs.z), .7);
      const rio = R.rio[Math.floor(R.rio.length / 2)]; c.rio = SN.capa(SN.nb, 'bandpass', 900, .6, at(P(4, 1.2), rio[0], rio[1], rio[2]), .5);
      const gr = R.cavs.filter(v => v.id === 'gruta')[0]; AUD.gruta = gr.c;
      /* la isla: rompiente, cascada de la laguna, brisa en las palmeras y el fuego de los ojos de la gran cara */
      if (R.isla) { const I = R.isla, L = I.laguna, C2 = I.cascada; c.mar = SN.capa(SN.nb, 'lowpass', 620, .4, null, 0); c.mar2 = SN.capa(SN.br, 'lowpass', 300, .7, null, 0); c.brisa = SN.capa(SN.nb, 'bandpass', 2600, .5, null, 0);
        c.cascE = SN.capa(SN.nb, 'lowpass', 1100, .5, at(P(11, 1.1), C2.x + 6, L.y + 3, C2.z), 0); c.cascE2 = SN.capa(SN.br, 'lowpass', 320, .8, at(P(11, 1.1), C2.x + 8, L.y, C2.z), 0);
        c.ojos = SN.capa(SN.br, 'lowpass', 420, .7, at(P(7, 1.2), 0, I.ojos[0][1], I.ojos[0][2] + 1), .1); } }

    /* ---------- reloj del viaje (se maneja como un <video>) ---------- */
    const ctrl = new EventTarget(); Object.defineProperties(ctrl, { paused: { get: () => pausa }, ended: { get: () => !!R && t >= R.dur }, duration: { get: () => R ? R.dur : 69 }, currentTime: { get: () => t, set: v => { t = Math.max(0, Math.min(R ? R.dur : 69, v)); reinicia(); } }, readyState: { get: () => listo ? 4 : 0 } });
    const arranca = () => { if (!SN) { SN = sonido(); montaSonido(); try { if (typeof menuAud !== 'undefined' && volMus === null) { volMus = menuAud.volume; menuAud.volume = Math.min(volMus, .2); } } catch (e) {} } else try { SN.A.resume(); } catch (e) {} };
    ctrl.play = () => { pausa = false; arranca(); return carga; };
    ctrl.pause = () => { pausa = true; try { SN && SN.A.suspend(); } catch (e) {} };
    pausa = false; arranca();   /* se monta dentro del gesto de elegir: el audio puede arrancar ya */
    function reinicia() { rocasCae.forEach(r => { r.t = -1; r.sono = 0; r.m.visible = false; }); tablas.forEach(b => { b.m.position.copy(b.p0); b.m.quaternion.copy(b.q0); b.t = undefined; }); EVS.crujido = EVS.polvo = EVS.expl = EVS.fin = 0; EXPL.forEach(e => { e.hecho = 0; }); fgK = 0; flash = 0; if (ISLA && ISLA.reinicia) ISLA.reinicia(); hAnt = 0; vAnt = 0; }

    /* coreografía: dónde está el viajero en el instante tt (marco del raíl + desvíos del salto, botes y salida de la vía) */
    const mt = new T.Matrix4(), mr = new T.Matrix4(), ry = new T.Matrix4(), pos = new T.Vector3(), fw = new T.Vector3(), up = new T.Vector3(), sd = new T.Vector3(), qx = new T.Quaternion(), qz = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), m3 = new T.Matrix4();
    /* constantes de la suspensión (v53.24): amp/w = rad/m de los baches (.7 → 1,9 Hz a 17 m/s; entrada suave en 1,5 m), kChir = umbral de DON.kurv (yaw·V, rad/s) del chirrido; DON.kurv = yaw·V (rad/s), la ruta llega a ≈2,0 */ /* modo confort (como WILD WATERS): ?confort=1 o prefers-reduced-motion; ?confort=0 lo apaga. Baches, cabeceo y balanceo a ~40-60 %, viñeta más cerrada */ const CONF = (() => { const m = /[?&]confort=([01])/.exec(location.search); if (m) return m[1] === '1'; try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })(); /* viñeta de confort: base en gafas / en modo confort, aporte de curvas, salto y sacudidas, tope de opacidad, velocidad de cierre y borde (cos del ángulo) donde empieza y acaba el oscurecimiento */ const VIN = { xr: .12, conf: .4, curva: .38, aire: .3, sac: .2, tope: .85, vel: 3, c0: .45, c1: .84 };
    /* v53.36 · gafas REALES (sesión WebXR presentando), no sólo navigator.xr (existe en Chrome de escritorio) */ let XRON = false; const DON = { kurv: 0 };   /* estado que donde() deja para la viñeta y el chirrido: aceleración lateral con signo (m/s²) */  const soft = () => CONF || XRON; const SUSP = { get amp() { return (XRON ? .5 : .8) * (CONF ? .5 : 1); }, w: .7, kChir: .45 }; /* salto y descarrila suavizados (jueces R6, solo h y x: salto 1,0–1,25 g, lateral del descarrila 0,7–0,9 g con soft; sin medir con gafas) */ const SOFTK = { salto: .5, k0: .32, k0n: .14, mira: .06, miraN: .11, botes: .2, srS: 1.1, hf: .15, pulso: .5, gira: 1, giraS: .5, tope: 1.05, topeS: .4, sala: .5 }; const MIRA = [676, 700, 708, 728]; const JOIN = { n: -1, dp: new T.Vector3(), yaw: 0, L: 15 };   /* empalme interior→exterior: desfase de posición (m) y de rumbo (rad) que la cámara absorbe en L m */   /* tramo de la mirada al núcleo (s) */ let viñ = null, viñK = 0, tCh2 = 0, tBm = 0, hAnt = 0, vAnt = 0, sAnt = 0, aire = false, fuera = 0, sacude = 0, tiembla = 0, flash = 0; const EVS = { crujido: 0, polvo: 0, expl: 0, fin: 0 };
    function donde(tt) { let lo = 0, hi = R.N - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (R.tAc[m] <= tt) lo = m; else hi = m; }
      const f = cl((tt - R.tAc[lo]) / Math.max(1e-6, R.tAc[lo + 1] - R.tAc[lo]), 0, 1), j = Math.min(R.N - 1, lo + 1), s = (lo + f) * R.paso;
      pos.copy(R.P[lo]).lerp(R.P[j], f); fw.copy(R.F[lo]).lerp(R.F[j], f).normalize(); up.copy(R.U[lo]).lerp(R.U[j], f).normalize(); sd.crossVectors(fw, up).normalize(); up.crossVectors(sd, fw).normalize();
      let h = 0, x = 0, cab = 0, bal = 0, gui = 0; aire = false; fuera = 0;
      for (let k = 0; k < R.ev.length; k++) { const e = R.ev[k]; if (s < e.a || s > e.b) continue; const u = (s - e.a) / (e.b - e.a);
        if (e.t === 'salto') { h += e.h * (soft() ? SOFTK.salto : 1) * Math.pow(Math.sin(Math.PI * u), 2); cab += .05 * ss(0, .08, u) * (1 - ss(.08, .22, u)) - .15 * (soft() ? SOFTK.salto : 1) * ss(.2, .5, u) * (1 - ss(.82, 1, u));   /* v52.30 · antes la cámara se levantaba .26 rad y solo veía el techo: ahora un cabeceo mínimo al despegar y mirada hacia el hueco y la otra orilla */ bal += .07 * Math.sin(u * TAU); aire = u > .1 && u < .97; }
        else if (e.t === 'botes') { const w = Math.pow(Math.sin(u * Math.PI * 3), 2) * Math.pow(1 - u, 1.6); h += e.h * (soft() ? SOFTK.botes : 1) * w; cab += .06 * Math.sin(u * Math.PI * 6) * (1 - u); bal += .03 * Math.sin(u * Math.PI * 4.3) * (1 - u); }
        else if (e.t === 'descarrila') { const k0 = soft() ? SOFTK.k0 : SOFTK.k0n, a = ss(0, k0, u) * (1 - ss(1 - k0, 1, u)); fuera = a; x += e.x * a; const sr = s * (soft() ? SOFTK.srS : 1.9), sg = e.x < 0 ? -1 : 1; h += a * (-.2 + .10 * (.5 + .5 * Math.sin(sr)) + .06 * (soft() ? SOFTK.hf : 1) * (.5 + .5 * Math.sin(sr * 2.7 + 1))) + .5 * (soft() ? SOFTK.pulso : 1) * ss(.8, .93, u) * (1 - ss(.93, 1, u)); bal += sg * a * (.13 + .07 * Math.sin(sr * 1.3)); cab += a * .045 * Math.sin(sr * 3.1); gui += sg * (ss(0, .1, u) * (1 - ss(.1, .3, u)) - ss(.78, .9, u) * (1 - ss(.9, 1, u))) * .22; }
        else if (e.t === 'freno') { sacude = Math.max(sacude, .5 * (1 - u)); }
        else if (e.t === 'lanza') { sacude = Math.max(sacude, 1.5 * ss(0, .02, u) * (1 - ss(.8, 1, u))); cab += .09 * ss(0, .015, u) * (1 - ss(.02, .1, u)); } }
      const v = R.V[lo] + (R.V[j] - R.V[lo]) * f;
      /* v53.49 · EMPALME interior→exterior (R.ext.n1, s≈1243,5): la ruta salta 1,86 m y gira 15° en una muestra; la cámara continúa la trayectoria anterior y se funde con la nueva en JOIN.L m (antes teletransporte; jueces R9) */
      { const jn = R.ext && R.ext.n1; if (jn > 1 && jn < R.N) { if (JOIN.n !== jn) { const A = R.P[jn - 1], B = R.P[jn - 2], C = R.P[jn], Fa = R.F[jn], Fb = R.F[jn - 1]; JOIN.n = jn; JOIN.dp.set(2 * A.x - B.x - C.x, 2 * A.y - B.y - C.y, 2 * A.z - B.z - C.z); JOIN.yaw = -Math.atan2(Fa.z * Fb.x - Fa.x * Fb.z, Fa.x * Fb.x + Fa.z * Fb.z); }
          const dd = s - jn * R.paso, w = dd >= 0 && dd < JOIN.L ? 1 - ss(0, JOIN.L, dd) : 0; if (w > 0) { pos.addScaledVector(JOIN.dp, w); gui += JOIN.yaw * w; } } }
      /* v53.45 · mirada al núcleo de lava (MIRA = [inicio rampa, plena, inicio salida, fin] = s 676–728, domo delante de la vía): el cabeceo baja la vista hacia la lava (jueces 15-12: «núcleo de lava de frente»); en gafas/confort, más suave */
      { const kM = ss(MIRA[0], MIRA[1], s) * (1 - ss(MIRA[2], MIRA[3], s)); cab -= (soft() ? SOFTK.mira : SOFTK.miraN) * kM;
        if (kM > 0) { const dx = NU.x - pos.x, dz = NU.z - pos.z, th = Math.atan2(dx * fw.z - dz * fw.x, dx * fw.x + dz * fw.z); gui -= cl(th * (soft() ? SOFTK.giraS : SOFTK.gira), soft() ? -SOFTK.topeS : -SOFTK.tope, soft() ? SOFTK.topeS : SOFTK.tope) * kM; } }   /* la cámara gira hacia el núcleo (v53.36): en gafas/confort mucho menos */
      /* v53.25 · AMORTIGUACIÓN (Josep 15-12: «el vehículo apenas vibra»): baches en las juntas cada 5 m aprox.; cada uno excita la suspensión, que rebota y se apaga (h = subida, cab = cabeceo), y en las curvas el chasis se inclina hacia fuera (bal) con la aceleración lateral. Todo función de s: sirve al saltar en el tiempo */
      { const vk = cl(v / 7, 0, 1) * (1 - .6 * ss(.1, .3, fuera)), k0 = Math.floor(s / 5.3); let sh = 0, sc = 0;
        for (let k = k0 - 1; k <= k0; k++) { const r1 = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(k * 78.233) * 43758.5453) % 1, d = s - (k * 5.3 + r1 * 2.2); if (d < 0 || d > 9) continue; const a_ = SUSP.amp * (.035 + .07 * r2) * (r2 > .8 ? 1.4 : 1), en = Math.exp(-d * .5) * ss(0, 1.5, d); sh += a_ * en * Math.sin(d * SUSP.w); sc += a_ * .3 * en * Math.sin(d * SUSP.w + 1.1); }
        h += sh * vk; cab += sc * vk;
        const jn4 = R.ext && R.ext.n1 > 1 ? R.ext.n1 : R.N, j0 = lo < jn4 && lo + 4 >= jn4 ? Math.max(0, jn4 - 5) : lo, j4 = Math.min(R.N - 1, j0 + 4, lo >= jn4 ? R.N : jn4 - 1), yr = j4 > j0 ? (R.F[j0].x * R.F[j4].z - R.F[j0].z * R.F[j4].x) / ((j4 - j0) * R.paso + 1e-6) : 0; DON.kurv = yr * v;   /* v53.63 · giro de rumbo yaw·V (rad/s) con signo; no cruza el empalme n1 (daba un pico falso) */
        bal += cl(DON.kurv * .045, -.07, .07) * (1 - ss(.1, .3, fuera));
        { const zn = R.zona[lo]; const zf = soft() ? SOFTK.sala : 1; if (zn === 1 || zn === 3) bal += .075 * zf * Math.sin(s * .052); if (zn === 1 || zn === 3) cab += .035 * zf * Math.sin(s * .031 + 1.3); }   /* en el salón de lava y las galerías: peralte que se ladea a un lado y a otro y deja ver el núcleo de lava */ }
      h += (CONF ? .2 : XRON ? .45 : 1) * .007 * Math.sin(s * 11) * v / 12 + (sacude * .012 + tiembla * .02) * (soft() ? .5 : 1) * Math.sin(tt * 61); x += tiembla * .012 * (soft() ? .5 : 1) * Math.sin(tt * 47); DON.bal = bal; DON.cab = cab;   /* v53.66 · en gafas/confort la sacudida y el peralte de las salas van a la mitad y la viñeta también cuenta balanceo y cabeceo */
      pos.addScaledVector(up, 1.25 + h).addScaledVector(sd, x + OX);
      if (CONF) { cab *= .6; bal *= .6; } cab = cl(cab, -.35, .35); qx.setFromAxisAngle(sd, cab); qz.setFromAxisAngle(fw, -bal); fw.applyQuaternion(qx).applyQuaternion(qz); up.applyQuaternion(qx).applyQuaternion(qz); if (gui) { qx.setFromAxisAngle(up, -gui); fw.applyQuaternion(qx); } sd.crossVectors(fw, up).normalize();
      mt.makeBasis(sd, up, v1.copy(fw).negate()); mt.setPosition(pos); return { lo, s, h, v }; }

    const colA = new T.Color(), colB = new T.Color(); let vVeh = 0, aVeh = 0;
    const M = { ctrl, get dur() { return R ? R.dur : 69; },
      avanza(dt, B) { if (fin) return; if (W.userData.rq) W.userData.rq.tic(); if (window.ORVULKAN_DEBUG && window.ORVULKAN_YAW != null) yaw = window.ORVULKAN_YAW; UG.uT.value += dt; C.rotation.y = yaw; const T0 = UG.uT.value;
        if (MV) { MV.avanza(dt); if (MS) MS.posa(dt); else if ((cuenta += dt) > 6) { cuenta = 0; MV.gesto(['emocion', 'feliz', 'rie', 'aplaude', 'senala', 'mira'][Math.floor(Math.random() * 6)]); } }
        if (!listo || !R) return;
        /* viñeta de confort (gafas): una esfera negra alrededor de la cabeza cuyo borde se cierra con la aceleración lateral, el salto y las sacudidas; en pantalla plana solo en modo confort */
        { const cm = op.cam; if (cm && cm.matrixWorld) { if (!viñ) { const sg = new T.SphereGeometry(.7, 24, 16), sm = new T.ShaderMaterial({ uniforms: { uK: { value: 0 }, uFw: { value: new T.Vector3(0, 0, -1) } }, transparent: true, depthTest: false, depthWrite: false, side: T.BackSide, toneMapped: false, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uK;uniform vec3 uFw;varying vec3 vD;void main(){float c=dot(normalize(vD),uFw);gl_FragColor=vec4(0.,0.,0.,uK*(1.-smoothstep(' + VIN.c0.toFixed(2) + ',' + VIN.c1.toFixed(2) + ',c)));}' }); viñ = new T.Mesh(sg, sm); viñ.frustumCulled = false; viñ.renderOrder = 999; viñ.visible = false; S.add(viñ); }
            const xrOn = XRON = !!(op.R && op.R.xr && op.R.xr.isPresenting), base = CONF ? VIN.conf : xrOn ? VIN.xr : 0, mov = cl(Math.abs(DON.kurv) / 2, 0, 1) * VIN.curva + cl(Math.abs(DON.bal || 0) * 3 + Math.abs(DON.cab || 0) * 3, 0, 1) * VIN.curva * .5 + (aire ? VIN.aire : 0) + sacude * VIN.sac, objV = base ? cl(base + mov, 0, VIN.tope) : 0, ev_ = cm.matrixWorld.elements;
            viñK += (objV - viñK) * Math.min(1, dt * VIN.vel); viñ.visible = viñK > .01; if (viñ.visible) { viñ.position.set(ev_[12], ev_[13], ev_[14]); viñ.material.uniforms.uK.value = viñK; viñ.material.uniforms.uFw.value.set(-ev_[8], -ev_[9], -ev_[10]).normalize(); } } }
        if (!pausa) { t += dt; if (t >= R.dur) { t = R.dur; pausa = true; ctrl.dispatchEvent(new Event('ended')); } }
        const st = donde(t), i = st.lo, zona = R.zona[i]; ry.makeRotationY(-yaw); mr.copy(mt).multiply(ry); W.matrix.copy(mr).invert(); W.matrixWorldNeedsUpdate = true; UG.uCueva.value.copy(mr);
        /* el foco de la vagoneta, en coordenadas de la cueva */
        v1.copy(foco).applyMatrix4(mt); UG.uFaro.value.copy(v1); v2.set(-.06, -.2, -1).normalize().transformDirection(mt); UG.uFaroD.value.copy(v2); UG.uFaroK.value = 4.2 * (.94 + .06 * Math.sin(T0 * 17) * Math.sin(T0 * 9.1));
        /* solo se dibuja lo que puede verse desde este tramo */
        const enSala = zona === 1, cercaSala = R.zona[cl(i + 150, 0, R.N - 1)] === 1 || R.zona[cl(i - 60, 0, R.N - 1)] === 1 || enSala, cercaCasc = R.zona[cl(i + 200, 0, R.N - 1)] === 3 || R.zona[cl(i - 50, 0, R.N - 1)] === 3 || zona === 3;
        const MQ = window.ORQ && ORQ.gafas ? .5 : 1;   /* gafas (fase 2): lo de dentro del volcán se enciende a 65 m de la boca (en pantalla, a 130 m como siempre) */
        { const e = st.s < S0E - 130 * MQ || st.s > S1E + 150 * MQ; if (e !== enIsla) { enIsla = e; for (let k = 0; k < soloDentro.length; k++) soloDentro[k].visible = !e; } }
        cerca(st.s);
        UG.uVis.value.set(st.s, cercaSala ? 1 : 0, cercaCasc ? 1 : 0); const dentro = st.s > S0E - 130 * MQ; for (let k = 0; k < trozos.length; k++) { const z = trozos[k]; z.o.visible = dentro && ((z.sala && cercaSala) || (z.casc && cercaCasc) || (z.b > st.s - 75 && z.a < st.s + 95)); }
        UG.uLado.value = st.s > S0E + 250 ? 1 : 0;
        /* explosiones: géiseres del lago, el reventón del falso final, el fuego que persigue por el tubo y la erupción al salir */
        if (FGO && !pausa) { for (let k = 0; k < EXPL.length; k++) { const e = EXPL[k]; if (e.hecho || st.s < e.s || st.s > e.s + 30) continue; e.hecho = 1;
            if (e.tipo === 'geiser') { const H = (pos.y - e.p.y + 7) / 13; for (let j = 0; j < 14; j++) { v1.copy(e.p); v1.x += rnd(-1.4, 1.4) * (1 + j * .12); v1.z += rnd(-1.4, 1.4) * (1 + j * .12); v1.y += j * H; FGO(v1, (7.5 - j * .22) * e.k, 1.3 + j * .09, .6 + j * .06); } tiembla = Math.min(1.2, tiembla + .45); if (SN) { SN.boom(1.5 * e.k, [e.p.x, e.p.y, e.p.z], 30); SN.golpe({ p: [e.p.x, e.p.y + 4, e.p.z], vol: 1.2, f: 900, f2: 200, dur: 1.3, ref: 14, tipo: 'lowpass' }); } }
            else { for (let j = 0; j < 4; j++) { v1.copy(e.p); v1.x += rnd(-.8, .8); v1.y += rnd(-.6, .9); v1.z += rnd(-.8, .8); FGO(v1, (3.8 + j * .8) * e.k, .6 + j * .12, .5); } tiembla = Math.min(1.2, tiembla + .3); if (SN) SN.boom(1.1 * e.k, [e.p.x, e.p.y, e.p.z], 25); chispa(10, (Math.random() < .5 ? -1 : 1) * .5, -.6, 1.2); } }
          if (TNT && !pausa) TNT.avanza(st.s, dt, T0); if (GAP && !pausa) GAP.avanza(st.s, dt, T0);
          const ex = R.de('explosion')[0], lan = R.de('lanza')[0];
          if (ex) { if (st.s > ex.a - 34 && st.s < ex.a) { tiembla = Math.max(tiembla, .1 + .55 * ss(ex.a - 34, ex.a, st.s)); if (SN && Math.random() < dt * 2.2) SN.golpe({ p: [pos.x + rnd(-6, 6), pos.y - 2, pos.z + rnd(-6, 6)], vol: .8, f: 130, dur: .9, grave: 1, tipo: 'lowpass', ref: 6 }); }
            if (st.s >= ex.a && !EVS.expl) { EVS.expl = 1; tiembla = 1.2; flash = 1; if (TNT) TNT.explota(); if (MV) MV.gesto('sorpresa'); const b = v2.copy(pos).addScaledVector(fw, -11); for (let j = 0; j < 12; j++) { v1.copy(b).addScaledVector(fw, -j * 1.3); v1.x += rnd(-2.4, 2.4); v1.y += rnd(-1.2, 2.2); v1.z += rnd(-2.4, 2.4); FGO(v1, 5 + Math.random() * 4, .9 + Math.random() * .7, .25); }
              if (SN) { [0, .16, .42].forEach((en, j) => setTimeout(() => { if (SN && !fin) SN.boom(1.5 - j * .3, [b.x, b.y, b.z], 20 + j * 6, .8 + j * .12); }, en * 1000)); SN.golpe({ p: [b.x, b.y, b.z], vol: 1.6, f: 1400, f2: 120, dur: 2.2, ref: 9, tipo: 'lowpass' }); } chispa(26, 0, .6, 1.6); } }
          if (lan && st.s > lan.a + 2 && st.s < lan.b + 40) { tFg -= dt; const u = (st.s - lan.a) / (lan.b - lan.a), dis = 26 - 15 * ss(.1, .9, u), afuera = st.s > lan.b;      /* la lengua de fuego sube detrás; al salir, revienta por la boca del tubo */
            if (tFg <= 0) { tFg = .07; const i2 = cl(Math.round((afuera ? lan.b - 3 : st.s - dis) / R.paso), 0, R.N - 1), q = R.P[i2]; v1.set(q.x + rnd(-1.8, 1.8), q.y + 1.4 + rnd(-1.2, 1.6), q.z + rnd(-1.8, 1.8)); if (afuera) v1.addScaledVector(R.F[i2], rnd(0, 9)); FGO(v1, afuera ? 5 + Math.random() * 5 : 4.5 + Math.random() * 3.5, .7 + Math.random() * .5, afuera ? 1.4 : .3, afuera ? 0 : 1); if (SN && afuera && (tBm -= .07) <= 0) { tBm = .55 + Math.random() * .6; SN.boom(1.1, [v1.x, v1.y, v1.z], 22); } }   /* v52.85 · cada reventón al salir por la boca suena a explosión */
            if (!afuera) { if (Math.random() < dt * 30) chispa(2, rnd(-.7, .7), .9, 1.3); tiembla = Math.max(tiembla, .5); } }
          if (S1E < 1e8 && st.s > R.largo - 7 && !EVS.fin) { EVS.fin = 1; tiembla = 1.2; if (MV) MV.gesto('aplaude'); if (SN) { const vc = R.isla.volcan; [0, .25, .6, 1.1].forEach((en, j) => setTimeout(() => { if (SN && !fin) SN.boom(1.6 - j * .25, [vc[0], vc[1], vc[2]], 90, .7 + j * .1); }, en * 1000)); } }   /* el remate: la gran explosión al llegar */
          /* fuera, el volcán entra en erupción: truenos graves desde el cráter */
          if (SN && !pausa && enLaIsla(st.s) > .5 && st.s < S0E + 60 && (tEA -= dt) <= 0) { tEA = 13 + Math.random() * 12; const vc = R.isla.volcan; SN.toca('x' + 'abc'[Math.floor(Math.random() * 3)], { p: [vc[0], vc[1] + 60, vc[2]], vol: .35, ref: 120, rev: .6, rate: .8 + Math.random() * .25 }); tiembla = Math.min(1.2, tiembla + .15); }   /* v52.16 · se ve el volcán: de vez en cuando, una explosión lejana */
          if (st.s > S1E && SN && (tErup -= dt) <= 0) { tErup = (st.s > S1E + 230 ? 4.5 : 1.6) + Math.random() * (st.s > S1E + 230 ? 5 : 2.4); const vc = R.isla.volcan; if (Math.random() < .5) SN.toca('x' + 'abc'[Math.floor(Math.random() * 3)], { p: [vc[0], vc[1] + 60, vc[2]], vol: .5, ref: 90, rev: .5, rate: .85 + Math.random() * .25 }); SN.boom(1.2, [vc[0], vc[1], vc[2]], 90); SN.golpe({ p: [vc[0], vc[1], vc[2]], vol: 1.4, f: 300, dur: 2.4, grave: 1, tipo: 'lowpass', ref: 60, rev: 0 }); tiembla = Math.min(1.2, tiembla + .12); } }
        /* v52 · luz de evento: el derrumbe y el reventón del falso final se leen (antes quedaban en la oscuridad): un resplandor cálido delante del buggy mientras dura */
        { const dd = R.de('derrumbe')[0], ex2 = R.de('explosion')[0]; let kk = 0;
          if (dd && st.s > dd.a - 16 && st.s < dd.b + 8) { kk = 2.6 * ss(dd.a - 16, dd.a - 4, st.s) * (1 - ss(dd.b - 2, dd.b + 8, st.s)) * (.85 + .15 * Math.sin(T0 * 17)); v1.copy(pos).addScaledVector(fw, 9); v1.y += 1.2; }
          else if (ex2 && st.s > ex2.a - 2 && st.s < ex2.a + 22) { kk = 3.4 * (1 - ss(ex2.a + 2, ex2.a + 22, st.s)) * (.85 + .15 * Math.sin(T0 * 23)); v1.copy(pos).addScaledVector(fw, 5); v1.y += 1.5; }
          if (kk > fgK) { fgK = kk; fgP.copy(v1); } }
        fgK = Math.max(0, fgK - dt * fgK * 3.2 - dt * .4); UG.uFg.value.set(fgP.x, fgP.y, fgP.z, fgK * (.72 + .16 * Math.sin(T0 * 31) + .12 * Math.sin(T0 * 12.7 + 1.3) * Math.sin(T0 * 5.1)));
        UHUMO.value += ((zona >= 5 ? .30 : .014) - UHUMO.value) * Math.min(1, dt * 2); if (ISLA) ISLA.avanza(st, dt, T0, zona, expo, fgK, pausa);
        /* luz ambiente del tramo: exposición (como el ojo, se adapta), niebla y luces de Mevi */
        const am = R.amb, ar = am[i * 3], ag = am[i * 3 + 1], ab = am[i * 3 + 2], lum = ar * .3 + ag * .5 + ab * .2, obj = cl(.42 / Math.pow(lum + .012, .55), .42, 3.6); expo += (obj - expo) * Math.min(1, dt * .7); flash = Math.max(0, flash - dt * 1.7); { const gl = S1E < 1e8 ? (st.s < S1E ? ss(S1E - 40, S1E, st.s) : 1 - ss(S1E, S1E + 32, st.s)) : 0; UG.uExp.value = expo * (1 + 1.6 * flash) * (1 + 1.15 * gl * gl); }   /* v53.17 · del túnel negro al cielo lila sin salto: los últimos 40 m se va abriendo la luz hasta casi deslumbrar y, ya fuera, el ojo se readapta en unos 3 s */    /* v52 · destello del evento (reventón, impactos del derrumbe) */
        UG.uNiebla.value = (zona >= 5 ? .0026 : zona === 1 ? .0048 : zona === 3 ? .007 : .010) * (1 + (B ? (B[0] + B[1]) * .08 : 0));
        const km = 2.4 * expo; colA.setRGB(Math.min(2, ar * km + .03), Math.min(2, ag * km + .03), Math.min(2, ab * km + .03)); hemi.color.copy(colA); hemi.groundColor.setRGB(colA.r * .8, colA.g * .5, colA.b * .4); if (ar > 2.5) { hemi.color.setRGB(colA.r * .92, colA.g * .62, colA.b * .7); hemi.groundColor.setRGB(colA.r * .7, colA.g * .33, colA.b * .26); }   /* fuera: la luz del atardecer */ hemi.intensity = 1; luzM.intensity = .5 * Math.min(1.6, expo);
        
        /* el puente se rompe al acercarnos; las tablas caen a la lava */
        const sal = R.de('salto')[0]; if (sal) { const cerca = st.s > sal.a - 26; if (cerca && !EVS.crujido) { EVS.crujido = 1; if (SN) { const p = R.P[cl(Math.round((sal.a + 6) / R.paso), 0, R.N - 1)]; for (let k = 0; k < 7; k++) SN.golpe({ p: [p.x, p.y, p.z], vol: .9, f: 500 + Math.random() * 900, f2: 180, dur: .16 + Math.random() * .2, en: k * .13 + Math.random() * .1, ref: 7, q: 2.5 }); SN.golpe({ p: [p.x, p.y - 3, p.z], vol: 1, f: 160, dur: 1.4, grave: 1, tipo: 'lowpass', ref: 9 }); } if (MV) MV.gesto('sorpresa'); }
          if (cerca) for (let k = 0; k < tablas.length; k++) { const b = tablas[k]; if (b.t === undefined) b.t = -b.t0; if (!pausa) b.t += dt; if (b.t > 0 && b.t < 6) { b.m.position.set(b.p0.x + b.v.x * b.t, b.p0.y + b.v.y * b.t - 4.9 * b.t * b.t, b.p0.z + b.v.z * b.t); b.m.rotation.x += b.w.x * dt; b.m.rotation.y += b.w.y * dt; b.m.rotation.z += b.w.z * dt; } } }
        /* el derrumbe: las rocas caen delante, con polvo y estruendo */
        tiembla = Math.max(0, tiembla - dt * .9);
        for (let k = 0; k < rocasCae.length; k++) { const r = rocasCae[k]; if (r.t < 0 && st.s > r.s0 && st.s < r.s0 + 60) { r.t = 0; r.m.visible = true; } if (r.t < 0) continue; if (!pausa) r.t += dt; const tc = Math.sqrt(2 * r.alto / 14), u = r.t / tc;
          if (u < 1) { r.m.position.set(r.fin.x, r.fin.y + r.alto * (1 - u * u), r.fin.z); r.m.rotateOnAxis(r.eje, dt * 5); } else { const tb = r.t - tc, reb = Math.max(0, .5 * Math.sin(Math.min(Math.PI, tb * 5)) * Math.exp(-tb * 3)); r.m.position.set(r.fin.x, r.fin.y + reb, r.fin.z);
            if (!r.sono) { r.sono = 1; flash = Math.max(flash, .5); tiembla = Math.min(1.2, tiembla + .55); if (SN) { SN.boom(.9, [r.fin.x, r.fin.y, r.fin.z], 20, 1.1); SN.golpe({ p: [r.fin.x, r.fin.y, r.fin.z], vol: .8, f: 700, f2: 200, dur: .9, grave: 1, tipo: 'lowpass', ref: 6 }); } if (MV && k === 0) MV.gesto('sorpresa'); } } }
        /* impactos: el final de una caída (la altura deja de bajar) */
        const vh = (st.h - hAnt) / Math.max(dt, 1e-3); if (!pausa && vAnt < -1.2 && vh >= -.2 && st.h < .3) { const k = cl(-vAnt / 9, .2, 1); if (SN) SN.bum(k * 1.2, [pos.x, pos.y - 1.3, pos.z]); chispa(Math.round(50 * k), 0, -.4, 1 + k); chispa(Math.round(20 * k), .5, .3, 1); sacude = Math.max(sacude, k); if (MV) MV.gesto('rie'); } vAnt = vh; hAnt = st.h; sacude = Math.max(0, sacude - dt * 1.5);
        /* sonido: el que escucha va en la cabeza (la cámara), en coordenadas de la cueva */
        if (SN) { const c = AUD.capas, sp = st.v / 17, cam = op.cam; let e;
          if (cam && cam.matrixWorld) { cam.updateMatrixWorld && 0; e = cam.matrixWorld.elements; v1.set(e[12], e[13], e[14]).applyMatrix4(mr); v2.set(-e[8], -e[9], -e[10]).transformDirection(mr); v3.set(e[4], e[5], e[6]).transformDirection(mr); } else { v1.copy(pos); v2.copy(fw); v3.copy(up); }
          SN.oye(v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z);
          if (SN.fin) SN.fin(t >= R.dur);
          /* v53.25 · roce del metal: en cada curva el chirrido de las ruedas contra el raíl (fx-chirrido de Josep) con más fuerza cuanto más cerrada y rápida; a la altura de las ruedas */
          if (SN && !pausa && !aire && fuera < .2 && (tCh2 -= dt) <= 0 && Math.abs(DON.kurv) > SUSP.kChir && st.v > 5) { tCh2 = 1.1 + Math.random() * .8; const kk = cl((Math.abs(DON.kurv) - SUSP.kChir) / .8, 0, 1); window.ORVULKAN_CHIR = (window.ORVULKAN_CHIR || 0) + 1; m3.copy(mt); v1.set(DON.kurv > 0 ? .55 : -.55, -1.15, -.3).applyMatrix4(m3); SN.toca('chir', { p: [v1.x, v1.y, v1.z], vol: .25 + .55 * kk, ref: 3, rev: .15, rate: .9 + .25 * kk + Math.random() * .1 }); }
          if (!SN.trq && window.ORMUNDOS && ORMUNDOS.traqueteo && SN.buf('rodB') && SN.buf('grava') && SN.buf('clac')) SN.trq = ORMUNDOS.traqueteo(SN.A, SN.M, { bufs: [SN.buf('rodB'), SN.buf('grava')], clac: SN.buf('clac'), f: 2400, q: .7, pico: 13, hp: 500, nivel: 12, junta: 4, vmax: 22 }); /*  v52.86 · el traqueteo apenas se oía: +6 dB, más agudo (pico a 2,4 kHz, sin graves) y un clac cada 4 m, para el altavoz de las gafas */ if (SN.trq) SN.trq.tick(dt, { v: st.v, pausa, aire: aire ? 1 : fuera > .2 ? 1 : 0, k: 1 - fuera }); if (SN.rod) { const sl = R.de('salto')[0], ig = enLaIsla(st.s); SN.rod.tick(dt, { v: st.v, s: st.s, fx: R.F[i].x, fz: R.F[i].z, pausa, aire: aire ? 1 : fuera > .2 ? 1 : 0, suelo: { grava: ig * .85 + (zona === 4 ? .25 : 0), madera: sl && st.s > sl.a - 30 && st.s < sl.b + 14 ? 1 : 0 }, tunel: zona === 1 ? 1 : zona === 3 ? .8 : zona === 2 ? .45 : 0 }); } SN.sala(zona === 1 ? 1 : zona === 3 ? .8 : zona === 2 ? .45 : 0); const isl = enLaIsla(st.s); SN.libre(isl);
          if (c.mar) { const pl = st.s > S1E ? .3 + .7 * cl((st.s - S1E - 60) / 100, 0, 1) : .28 + .72 * cl(1 - (st.s - 60) / 120, 0, 1), ola = Math.pow(.5 + .5 * Math.sin(T0 * .62), 2.2), ola2 = Math.pow(.5 + .5 * Math.sin(T0 * .41 + 1.7), 2);
            SN.vol(c.mar, isl * pl * (.05 + .16 * ola + .08 * ola2), .3); SN.vol(c.mar2, isl * pl * (.25 + .5 * ola), .3); SN.vol(c.brisa, isl * (.012 + .012 * Math.sin(T0 * .23) + .01 * Math.sin(T0 * 1.1)), .5);
            const kc2 = isl * cl(1 - Math.abs(st.s - 215) / 110, 0, 1); SN.vol(c.cascE, kc2 * 1.5, .4); SN.vol(c.cascE2, kc2 * 1.6, .4); SN.vol(c.ojos, cl(1 - Math.abs(st.s - (R.isla.sBoca - 6)) / 60, 0, 1) * 1.6, .3);
            /* pájaros de la selva: trinos cortos de dos a cinco notas, repartidos alrededor */
            if (!pausa && isl > .5 && Math.random() < dt * .8) { const a = Math.random() * TAU, d = rnd(8, 26), px = pos.x + Math.cos(a) * d, pz = pos.z + Math.sin(a) * d, py = pos.y + rnd(3, 10), f0 = rnd(2100, 4300), nn = 2 + Math.floor(Math.random() * 4), sube = Math.random() < .5 ? 1.22 : .82, pasoT = rnd(.09, .17);
              for (let k = 0; k < nn; k++) setTimeout(() => { if (SN && !fin) SN.tono({ p: [px, py, pz], f: f0 * (1 + k * .04), f2: f0 * sube, dur: rnd(.07, .13), vol: .22, at: .012, rev: .15, ref: 6 }); }, k * pasoT * 1000); } }
          if (c.retumbo) { const rod = aire ? 0 : 1; SN.vol(c.retumbo, (rod * (.12 + sp * .3) + fuera * .25) * .45); SN.vol(c.viento, .03 + sp * sp * .3 + (aire ? .25 : 0)); SN.vol(c.volcan, (.12 + tiembla * .4) * (1 - .7 * enLaIsla(st.s) * (st.s > S1E ? 0 : 1)));
            m3.copy(mt); v1.set(-.55, -1.15, -.3).applyMatrix4(m3); SN.pon(c.rI.p, v1.x, v1.y, v1.z); SN.pon(c.roca.p, v1.x, v1.y, v1.z); v2.set(.55, -1.15, -.3).applyMatrix4(m3); SN.pon(c.rD.p, v2.x, v2.y, v2.z);
            SN.vol(c.rI, rod * (.14 + sp * .26)); SN.vol(c.rD, rod * (.14 + sp * .26)); if (c.rod) { const kr = pausa ? 0 : rod * (1 - fuera); SN.vol(c.rod, kr * (1.15 - .7 * sp), .12); if (c.rodB) SN.vol(c.rodB, kr * (.15 + 1.0 * sp * sp), .12); if (c.rod.s) c.rod.s.playbackRate.setTargetAtTime(.8 + sp * .4, SN.A.currentTime, .2); if (c.rodB && c.rodB.s) c.rodB.s.playbackRate.setTargetAtTime(.85 + sp * .35, SN.A.currentTime, .2);   /* v52.16 · tren lento abajo, tren rápido arriba */
            if (c.grava) { SN.vol(c.grava, pausa ? 0 : fuera * (.45 + sp * .6), .15); if (c.grava.s) c.grava.s.playbackRate.setTargetAtTime(.85 + sp * .3, SN.A.currentTime, .2); }   /* carreta descarrilada sobre la roca */
            if (c.lvF && AUD.lava) { let dm = 1e9; const LP = AUD.lava; for (let k = 0; k < LP.length; k += 3) { const dx = LP[k] - pos.x, dz = LP[k + 2] - pos.z, dy = LP[k + 1] - pos.y, d2 = dx * dx + dz * dz + dy * dy * .5; if (d2 < dm) dm = d2; } dm = Math.sqrt(dm); const hl = zona === 1 ? 1 : 0, kk = Math.pow(cl(1 - dm / 30, 0, 1), 1.4); SN.vol(c.lvF, pausa ? 0 : Math.max(kk, hl * .95) * .7, .35); SN.vol(c.lv1, pausa ? 0 : Math.max(kk * .6, hl * .35) * .55, .35); SN.vol(c.lv2, pausa ? 0 : hl * .3 * (1 - .5 * fuera), .35); }   /* río de lava: suena donde toca; en el centro del volcán, los lazos (el centro del volcán usa el lava-flow que eligió Josep, amb-lava-flujo) */ }   /* v43.1 · el rodar es una grabación de ruedas sobre raíl que sube y se acelera con la velocidad; el ruido sintético queda de fondo */ SN.vol(c.roca, fuera * .5);
            const curva = cl((1 - Math.abs(R.U[i].y)) * 2.4, 0, 1), lado = R.U[i].dot(v3.crossVectors(R.F[i], new T.Vector3(0, 1, 0))) > 0 ? v1 : v2; SN.pon(c.chir.p, lado.x, lado.y, lado.z); SN.vol(c.chir, aire || fuera > .2 ? 0 : curva * .35 * sp);
            const lg = zona === 1 ? 1 : R.zona[cl(i + 60, 0, R.N - 1)] === 1 || R.zona[cl(i - 40, 0, R.N - 1)] === 1 ? .5 : 0; c.lago.forEach(l => SN.vol(l, lg * 1.0, .4)); const kc = zona === 3 ? 1 : cercaCasc ? .45 : 0; SN.vol(c.casc, kc * 1.2, .4); SN.vol(c.casc2, kc * 1.4, .4); SN.vol(c.rio, fuera > .05 || (R.de('descarrila')[0] && Math.abs(st.s - (R.de('descarrila')[0].a + 25)) < 45) ? .8 : 0, .4);
            /* juntas del raíl: dos ejes, izquierda y derecha, debajo y por delante o por detrás */
            if (!pausa && !aire && fuera < .2 && Math.floor(st.s / 1.8) !== Math.floor(sAnt / 1.8)) { const g = .2 + sp * .22, ret = 1.4 / Math.max(st.v, 1);
              /* v43.5 · el «clac-clac» de cada junta es un golpe de chapa grabado: eje de delante y, al llegar, el de atrás */
              if (SN.toca('clac', { p: [v3.set(0, -1.2, -.75).applyMatrix4(m3).x, v3.y, v3.z], vol: 1.1 + sp * .7, ref: 1.2, rev: .25, rate: .92 + Math.random() * .16 })) { v3.set(0, -1.2, .25).applyMatrix4(m3); SN.toca('clac', { p: [v3.x, v3.y, v3.z], vol: .9 + sp * .6, ref: 1.2, rev: .25, rate: .86 + Math.random() * .12, en: ret }); } else   /* v43.1 · las juntas, a menos de la mitad: ocho golpes por junta saturaban a toda velocidad */ [[-.55, -.75, 0], [.55, -.75, .012], [-.55, .25, ret], [.55, .25, ret + .012]].forEach(([x, z, en]) => { v3.set(x, -1.2, z).applyMatrix4(m3); SN.golpe({ p: [v3.x, v3.y, v3.z], vol: g, f: 1500 + Math.random() * 500, dur: .05, en, ref: 1.2, rev: .35 }); SN.golpe({ p: [v3.x, v3.y, v3.z], vol: g * .8, f: 190, dur: .09, en, ref: 1.2, rev: .3, grave: 1, tipo: 'lowpass' }); }); }
            if (!pausa) { if (lg && Math.random() < dt * 5) { const a = Math.random() * TAU, rr = Math.random(); SN.blup(.5 + Math.random() * .5, [R.hall.c[0] + Math.cos(a) * R.hall.r[0] * rr * .8, R.lava, R.hall.c[2] + Math.sin(a) * R.hall.r[2] * rr * .8]); }
              if (fuera > .3 && Math.random() < dt * 7) SN.golpe({ p: [v1.x, v1.y, v1.z], vol: .7, f: 300 + Math.random() * 400, dur: .12, ref: 1.5 });
              if ((zona === 0 || zona === 4) && st.s > S0E && st.s < S1E && Math.random() < dt * .9) { const a = Math.random() * TAU; SN.tono({ p: [pos.x + Math.cos(a) * rnd(3, 9), pos.y - 1, pos.z + Math.sin(a) * rnd(3, 9)], f: rnd(1500, 2600), f2: rnd(700, 1100), dur: .09, vol: .35, rev: 2 }); }                      /* gotas */
              if (AUD.gruta && (zona === 2 || R.zona[cl(i + 40, 0, R.N - 1)] === 2) && Math.random() < dt * 5) { const g = AUD.gruta, n = [0, 3, 7, 10, 12, 15, 19][Math.floor(Math.random() * 7)]; SN.tono({ p: [g[0] + rnd(-9, 9), g[1] + rnd(-2, 4), g[2] + rnd(-9, 9)], f: 880 * Math.pow(2, n / 12), dur: rnd(1.2, 2.6), vol: .16, at: .03, rev: 2.5, ref: 5 }); } } } }
        if (!pausa && fuera > .3 && Math.random() < dt * 10) chispa(3, (Math.random() < .5 ? -1 : 1) * .55, -.4, .7);
        if (!pausa && R.de('freno').some(e => st.s > e.a && st.s < e.b - 3) && Math.random() < dt * 34) { chispa(4, (Math.random() < .5 ? -1 : 1) * .55, (Math.random() < .5 ? -.75 : .2), .9); if (SN && Math.random() < .35) { v3.set(0, -1.2, -.4).applyMatrix4(mt); SN.golpe({ p: [v3.x, v3.y, v3.z], vol: .5, f: 3400 + Math.random() * 800, dur: .3, q: 7, ref: 1.5 }); } }
        /* v44.7 · en las curvas cerradas la rueda de fuera rasca el raíl y suelta chispas */
        if (!pausa && fuera < .3) { const ia = cl(i - 5, 0, R.N - 1), ib = cl(i + 5, 0, R.N - 1), gx = R.F[ib].x - R.F[ia].x, gz = R.F[ib].z - R.F[ia].z, giro = (gx * R.L[i].x + gz * R.L[i].z) / (10 * R.paso), ag = Math.abs(giro) * st.v * st.v;   /* aceleración lateral, m/s² */
          if (ag > 3 && Math.random() < dt * Math.min(38, ag * 5)) chispa(2, (giro > 0 ? -1 : 1) * .55, Math.random() < .5 ? -.75 : .2, .55 + Math.min(.5, ag * .05)); }
        sAnt = st.s;
        /* chispas y ruedas */
        for (let k = 0; k < NCH; k++) { if (chV2[k] <= 0) continue; chV2[k] -= dt * 1.6; chV[k * 3 + 1] -= 9.8 * dt; chP[k * 3] += chV[k * 3] * dt; chP[k * 3 + 1] += chV[k * 3 + 1] * dt; chP[k * 3 + 2] += chV[k * 3 + 2] * dt; }
        chG.attributes.position.needsUpdate = true; chG.attributes.vida.needsUpdate = true;
        if (!pausa && !aire) for (let k = 0; k < ruedas.length; k++) ruedas[k].rotation.x -= st.v * dt / .2;
        if (MVm.length) { const k = Math.min(1, 1.0 / Math.max(.2, colA.r, colA.g, colA.b)); for (let i = 0; i < MVm.length; i++) MVm[i].color.setScalar(k); }
        if (VEH) { const u = VEH.userData; u.avanza(pausa ? 0 : dt, aire ? 0 : st.v); u.mat.envMapIntensity = Math.min(.8, .08 + (colA.r + colA.g + colA.b) * .22); if (MS) { MS.bote = Math.max(0, st.h) * .12; aVeh += (cl(-(st.v - vVeh) / Math.max(dt, 1e-3) * .03, -.5, .7) - aVeh) * Math.min(1, dt * 1.6); MS.inclina = aVeh; }   /* v43.1 · suavizada: la velocidad de la ruta va a escalones y Mevi daba tirones */
          vVeh = st.v; } },
      recentra(a) { yaw = a; },
      quita() { fin = true; try { if (W.userData.fq) W.userData.fq.deshaz(); if (W.userData.rq) W.userData.rq.deshaz(); if (W.userData.lq) W.userData.lq.deshaz(); } catch (e) {}   /* gafas (fase 2) */ if (MV) MV.quita(); if (VEH) VEH.userData.quita(); if (SN) SN.para(); SN = null; try { if (volMus !== null && typeof menuAud !== 'undefined') menuAud.volume = volMus; } catch (e) {}
        if (viñ) { S.remove(viñ); try { viñ.geometry.dispose(); viñ.material.dispose(); } catch (e) {} viñ = null; }
        /* v53.81 · fuga de ~190 MB por reapertura: las texturas KTX2 guardan su copia en la memoria de JS (mipmaps[].data) aunque se liberen de la GPU, y el contexto del viaje seguía referenciado. Se vacían a mano. */
        const libT = x => { try { x.dispose(); if (x.mipmaps) x.mipmaps.length = 0; x.image = null; x.source && (x.source.data = null); } catch (e) {} }, libM = m => { try { m.dispose(); ['map', 'normalMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'lightMap'].forEach(k => { if (m[k] && m[k].isTexture) libT(m[k]); }); if (m.uniforms) Object.keys(m.uniforms).forEach(k => { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture) libT(v); }); } catch (e) {} };
        const libO = o => { if (o.geometry) try { o.geometry.dispose(); } catch (e) {} if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(libM); };
        try { W.traverse(libO); if (VEH) { VEH.traverse(libO); if (VEH.userData && VEH.userData.mat) libM(VEH.userData.mat); VEH.clear(); } W.clear(); } catch (e) {}
        S.remove(W, C); S.fog = null; geos.forEach(g => { try { g.dispose(); } catch (e) {} }); mats.forEach(libM); texs.forEach(libT); geos.length = mats.length = texs.length = 0;
        try { if (KL) KL.dispose(); } catch (e) {} try { if (rProp) rProp.dispose(); } catch (e) {} ['ORVULKAN_ISLA', 'ORVULKAN_FAUNA', 'ORVULKAN_LUAU'].forEach(k => { try { delete window[k]; } catch (e) {} }); ISLA = null; } };
    return M; }

  const montaAntes = ORMUNDOS.monta;
  ORMUNDOS.monta = (id, S, op) => id === 'volcan' ? monta(S, op) : montaAntes(id, S, op);
  const ya = ORMUNDOS.lista.findIndex(m => m.id === 'volcan'); if (ya >= 0) ORMUNDOS.lista.splice(ya, 1);
  ORMUNDOS.lista.unshift({ id: 'volcan', titulo: 'VULKAN', sub: 'ATRAVIESA LA ISLA VOLCÁN', poster: poster() });
  ORMUNDOS.volcan = { monta, prepara };
  ORMUNDOS.vagoneta = vagoneta;
})();
