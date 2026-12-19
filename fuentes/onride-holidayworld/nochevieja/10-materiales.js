
    /* =====================================================================================================
       MATERIALES · fachadas con ventanas calculadas en el sombreador (nítidas a cualquier distancia), monumentos
       iluminados por focos, suelo con calles y farolas, agua con reflejo real (la ciudad se dibuja invertida debajo)
       y cielo con humo que se enciende con cada fuego.
       ===================================================================================================== */
    const VS_EDIF = `
      attribute vec4 aA; attribute vec3 aC; uniform float uEsp;
      varying vec3 vP; varying vec3 vN; varying vec3 vNw; varying vec3 vW; varying vec4 vA; varying vec3 vC; varying vec3 vE;
      void main(){
        vec3 esc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vP=position*esc; vE=esc; vN=normal; vA=aA; vC=aC; vNw=normalize(mat3(instanceMatrix)*(normal/esc));
        vec4 w=instanceMatrix*vec4(position,1.); if(uEsp<0.){ w.y=-w.y*2.; vNw.y=-vNw.y; }
        vW=w.xyz; gl_Position=projectionMatrix*modelViewMatrix*w;
      }`;
    const FS_EDIF = `
      uniform float uEsp; varying vec3 vP; varying vec3 vN; varying vec3 vNw; varying vec3 vW; varying vec4 vA; varying vec3 vC; varying vec3 vE;
      void main(){
        float sem=floor(vA.x*4096.+.5)/4096., est=floor(vA.y+.5), y=vP.y; vec3 n=normalize(vN); vec3 col;
        float eVid=step(.5,est)*step(est,1.5), eHis=step(1.5,est)*step(est,2.5), eNeo=step(2.5,est);
        if(n.y>.6){
          vec2 q=vP.xz; float c=h21(floor(q/3.5)+sem);
          col=vC*.008*(.5+c)+uHor*.006;
          col+=vec3(1.,.78,.5)*step(.94,c)*.5*sst(.4,.1,length(fract(q/3.5)-.5));
          col+=vec3(1.,.08,.05)*step(70.,vE.y)*sst(1.4,.3,length(q))*(.6+.4*sin(uT*3.+sem*40.))*3.;
        } else if(n.y>.2){
          /* cubierta inclinada: pizarra o cobre con buhardillas encendidas */
          float u=(abs(n.x)>abs(n.z)?vP.z:vP.x)+sem*37.; vec2 g=vec2(u/3.4,y/2.6), f=fract(g); float r=h21(floor(g)+sem);
          col=mix(vec3(.02,.025,.035),vC*.06,.4)*(.7+.6*ruido(vW.xz*.7));
          col+=vec3(1.,.72,.4)*step(.8,r)*sst(.34,.3,abs(f.x-.5))*sst(.3,.26,abs(f.y-.5))*.8;
          col+=uFar*.03;
        } else {
          float ancho=abs(n.x)>.5?vE.z:vE.x, ul=abs(n.x)>.5?vP.z:vP.x, u=ul+ancho*.5;
          float yy=y;
          if(uEsp<0.){ float rz=ruido(vW.xz*vec2(.35,.09)+uT*.5)-.5; u+=rz*9.; yy+=rz*14.; }
          float fw=mix(mix(3.1,1.55,eVid),2.7,eHis)*vA.w, fh=mix(3.3,3.9,eHis)*vA.w;
          float nv=max(1.,floor(ancho/fw+.5)); fw=ancho/nv;
          vec2 g=vec2(u/fw,yy/fh), id=floor(g), f=fract(g);
          float mx=mix(mix(.2,.06,eVid),.3,eHis), my=mix(mix(.24,.1,eVid),.2,eHis);
          vec2 aa=fwidth(g)*1.2+1e-4;
          float win=sst(mx-aa.x,mx+aa.x,f.x)*sst(mx-aa.x,mx+aa.x,1.-f.x)*sst(my-aa.y,my+aa.y,f.y)*sst(.1-aa.y,.1+aa.y,1.-f.y);
          float lod=sst(.1,.45,max(aa.x,aa.y)); if(uEsp<0.) lod=max(lod,.7);
          float r=h21(id+sem*91.), rp=h21(vec2(id.y*1.7,sem*13.)), rb=h21(id*1.31+sem*7.), car=h11(sem*7.3), frio=step(.6,h11(sem*1.9))*(1.-eHis);
          float p=clamp(vA.z*mix(.25,1.5,car)*mix(.3,1.7,rp*rp),.02,.92), on=step(r,p), b=.25+.75*rb*rb;
          float tc=h21(id.yx*2.3+sem*5.3);
          vec3 cw=mix(mix(vec3(1.,.56,.24),vec3(1.,.8,.5),tc),mix(vec3(.62,.8,1.),vec3(.9,.95,1.),tc),frio*.85+eVid*.15);
          cw=mix(cw,tono(tc*13.),step(.97,tc)*.8);
          float per=step(f.y,1.-.55*h21(id+9.3+sem)*step(.6,rb)), cor=h21(id+4.1+sem);
          float lamp=1.-sst(.0,.55,length(vec2((f.x-.3-.4*cor)*1.3,f.y-.62)));
          float dent=(.35+.4*f.y+.7*lamp)*(1.-.75*sst(.035,.0,abs(f.x-.5))*(1.-eVid))*step(cor*.3*step(.7,cor),abs(f.x-.5)+.0);
          float area=(1.-2.*mx)*(.9-my);
          float em=mix(win*on*b*per*dent, p*.3*area*(.5+rp), lod);
          vec3 emis=cw*em*mix(1.9,1.5,eVid);
          /* muro: luz de calle que sube desde abajo y, en lo histórico, focos cálidos */
          float calle=exp(-y/mix(8.,22.,eHis)), ft=.75+.5*ruido(vec2(u*.4,yy*.9)+sem);
          vec3 muro=vC*ft*(.006+uFar*(.035+.3*eHis)*calle+uHor*.012);
          muro=mix(muro,vec3(.003,.005,.01)+uHor*.02*(.3+.7*f.y),eVid*.85);
          muro*=1.-.5*eHis*sst(.07,.0,f.y);
          muro*=(.8+.2*abs(n.x))*(.7+.6*sst(mx,.0,min(f.x,1.-f.x))*(1.-eVid))*(1.+1.4*sst(.05,.0,f.y)*(1.-lod))*(1.-.5*sst(my,my*.5,f.y)*step(.05,f.y));
          vec3 apag=(vec3(.004,.006,.011)+uHor*.03*f.y*f.y)*(1.+eVid);
          col=mix(muro,apag,mix(win,area,lod)*(1.-on*(1.-lod)))+emis;
          /* planta baja: escaparates */
          float bajo=sst(4.6,3.9,yy)*sst(.3,.9,yy);
          float rs=h21(vec2(floor(u/5.),sem));
          col+=bajo*mix(vec3(1.,.8,.5),tono(rs*7.),.35*step(.5,rs))*(.5+.9*rs)*mix(.9,.4,eVid)*sst(.1,.25,abs(fract(u/5.)-.5)*-1.+.5);
          /* coronación y aristas de neón */
          float hs=h11(sem*3.7);
          float corona=sst(2.6,2.,vE.y-y)*step(55.,vE.y)*step(.35,hs)*(eVid+eNeo);
          float arista=sst(.55,.2,ancho*.5-abs(ul))*step(.7,hs)*eNeo*step(40.,vE.y);
          float rot=step(.93,h21(vec2(id.x,sem*2.1)))*eNeo*step(y,vE.y*.7)*step(8.,y)*sst(.5,.3,abs(f.x-.5));
          vec3 cn=tono(hs*5.+.02*sin(uT*.7+sem));
          col+=cn*(corona*1.6+arista*1.2)+tono(h21(vec2(id.x,sem))*9.)*rot*1.3*(.8+.2*sin(uT*2.+id.x));
          col+=destellos(vW,vNw)*(vC*.5+.08);
        }
        if(uEsp<0.) col*=.75;
        gl_FragColor=vec4(aPantalla(bruma(col,vW)),1.);
      }`;
    const MAT_EDIF = hazMat(VS_EDIF, FS_EDIF, { uni: { uEsp: { value: 1 } } });
    const MAT_EDIF_E = hazMat(VS_EDIF, FS_EDIF, { uni: { uEsp: { value: -1 } }, op: { side: T.BackSide } });

    /* ---------- monumentos y piezas modeladas: color por vértice + aL = [emisión, patrón, escala, foco] ---------- */
    const VS_MON = `
      attribute vec4 aL; uniform float uEsp;
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec4 vL;
      void main(){
        #ifdef USE_INSTANCING
          mat4 mm=uInv*modelMatrix*instanceMatrix;
        #else
          mat4 mm=uInv*modelMatrix;
        #endif
        vec4 w=mm*vec4(position,1.); vN=normalize(mat3(mm)*normal);
        if(uEsp<0.){ w.y=-w.y*2.; vN.y=-vN.y; }
        vW=w.xyz; vC=color; vL=aL; gl_Position=projectionMatrix*viewMatrix*uDir*w;
      }`;
    const FS_MON = `
      uniform float uEsp;
      varying vec3 vW; varying vec3 vN; varying vec3 vC; varying vec4 vL;
      void main(){
        if(uEsp<0.&&vW.y>-.02) discard;
        vec3 n=normalize(vN); float pat=floor(vL.y+.5), ez=floor(vL.z*64.+.5)/64., esc=max(ez,.05);
        vec2 tg=normalize(vec2(-n.z,n.x)+1e-5); float u=dot(vW.xz,tg), v=vW.y;
        if(uEsp<0.){ float rz=ruido(vW.xz*.13+uT*.35)-.5; u+=rz*5.; v+=rz*9.; }
        float gr=.8+.4*fbm(vec2(u*.5,v*.5)+vW.xz*.11);
        float forma=(.6+.4*abs(dot(normalize(n.xz+1e-4),vec2(.8,.6))))*(1.-.6*max(n.y,0.))*(1.+.25*max(-n.y,0.));
        vec3 col=vC*gr*(.008+uHor*.015+vL.w*forma*vec3(1.,.84,.62)+uCen*(.25+.75*max(n.y,0.)));
        vec3 em=vC*vL.x;
        if(pat==1.||pat==3.){               /* ventanas (1 cálidas, 3 muro cortina) */
          vec2 g=vec2(u/esc,v/(esc*1.15)), id=floor(g), f=fract(g); vec2 aa=fwidth(g)*1.2+1e-4; float m=pat==1.?.22:.07;
          float win=sst(m-aa.x,m+aa.x,f.x)*sst(m-aa.x,m+aa.x,1.-f.x)*sst(m-aa.y,m+aa.y,f.y)*sst(m-aa.y,m+aa.y,1.-f.y);
          float r=h21(id+ez*7.1), lod=sst(.1,.45,max(aa.x,aa.y)), p=(pat==1.?.55:.34)*mix(.4,1.6,h21(vec2(id.y,ez)));
          vec3 cw=pat==1.?mix(vec3(1.,.7,.36),vec3(1.,.88,.66),h21(id+3.)):mix(vec3(.7,.85,1.),vec3(1.,.9,.7),step(.7,h21(id+3.)));
          float e=mix(win*step(r,p)*(.35+.65*h21(id+5.)),p*.28,lod);
          col=col*(1.-mix(win,.5,lod)*.85)+cw*e*1.4*vL.x; em=vec3(0.);
        } else if(pat==2.){                 /* arquería: huecos con arco, luz interior cálida */
          vec2 g=vec2(u/esc,v/(esc*1.6)), f=fract(g); float ax=abs(f.x-.5);
          float hueco=max(step(ax,.3)*step(f.y,.6)*step(.06,f.y), step(length(vec2(ax,(f.y-.6)*1.6)),.3));
          col=mix(col,vec3(1.,.6,.26)*vL.x*(.5+.5*f.y),hueco*.85); em=vec3(0.);
        } else if(pat==4.){                 /* pantalla LED: fuegos y color en movimiento */
          vec2 g=vec2(u,v)/esc; float tt=uT*.6+ez*3.;
          vec2 c0=floor(g*.25+vec2(0.,tt*.15)); float k=h21(c0);
          vec2 pp=fract(g*.25+vec2(0.,tt*.15))-.5; float ang=atan(pp.y,pp.x), rr=length(pp), fase=fract(tt*.5+k);
          float est=sst(.06,.0,abs(rr-fase*.45))*(0.5+.5*cos(ang*14.))*(1.-fase);
          float banda=sst(.35,.5,fbm(g*vec2(.05,.22)+vec2(tt*.35,ez*9.))); vec3 sc=tono(k*5.+tt*.05)*est*4.+tono(fbm(g*.1+tt*.15)*.45+ez*4.7)*(.05+.4*banda);
          float px=sst(.5,.3,abs(fract(g.x*4.)-.5))*sst(.5,.3,abs(fract(g.y*4.)-.5));
          em=sc*vL.x*mix(1.,px,.35*(1.-sst(.2,.8,fwidth(g.x*4.))));
          col*=.2;
        } else if(pat==5.){                 /* bombillas en hilera */
          vec2 g=vec2(u,v)/esc; float d=length(fract(g)-.5); float lod=sst(.3,1.,fwidth(g.x));
          em=vC*vL.x*mix(sst(.4,.1,d)*2.2,.5,lod)*(.75+.25*sin(uT*3.+floor(g.x)*1.7+floor(g.y)));
        } else if(pat==7.){                 /* gentío: motas claras que se mueven y móviles que destellan */
          vec2 g=vW.xz/esc; vec2 id=floor(g); vec2 f=fract(g)-.5; float r=h21(id);
          f+=(h22(id)-.5)*.5+vec2(sin(uT*1.7+r*40.),cos(uT*1.3+r*31.))*.06;
          float lod=sst(.3,1.2,fwidth(g.x));
          float cab=sst(.3,.14,length(f))*step(r,.82);
          vec3 ropa=mix(vC,vC*tono(r*9.),.35*step(.5,vL.w))*(.5+.8*h21(id+7.));
          float movil=step(.965,h21(id+floor(uT*1.5+r*5.)))*sst(.16,.02,length(f));
          col=mix(col*.5,ropa*(.25+uFar*.9),mix(cab,.5,lod))+vec3(.9,.95,1.)*movil*2.5*(1.-lod); em=vec3(0.);
        }
        if(pat==6.){                        /* agua que cae: hilos brillantes que resbalan */
          float hil=fbm(vec2(vW.z*1.6+vW.x*.3,vW.y*.4+vW.x*.25+uT*2.6)), esp2=fbm(vec2(vW.z*.5,vW.y*1.3+uT*4.));
          em=vC*vL.x*(.22+1.2*hil*hil+.5*sst(.62,.8,esp2));
        }
        if(pat==8.){                        /* losas de piedra: juntas, vetas y charcos que devuelven el cielo */
          vec2 g=vW.xz/esc; vec2 id=floor(g), f=fract(g); vec2 aa=fwidth(g)+1e-4; float j=sst(.0,.04+aa.x,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
          float lod=sst(.25,.9,max(aa.x,aa.y)); col*=mix((.72+.5*h21(id))*mix(.45,1.,j),.9,lod);
          float charco=sst(.56,.7,fbm(vW.xz*.09))*max(n.y,0.); col+=charco*(uHor*.06+uCen*.5+vec3(.02));
        }
        col+=em+destellos(vW,n)*vC*.5;
        if(uEsp<0.) col*=.5;
        gl_FragColor=vec4(aPantalla(bruma(col,vW)),1.);
      }`;
    const MAT_MON = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: 1 } }, op: { vertexColors: true } });
    const MAT_MON_E = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: -1 } }, op: { vertexColors: true, side: T.BackSide } });
    const MAT_MON_2 = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: 1 } }, op: { vertexColors: true, side: T.DoubleSide } });
    const MAT_MON_2E = hazMat(VS_MON, FS_MON, { uni: { uEsp: { value: -1 } }, op: { vertexColors: true, side: T.DoubleSide } });
    /* luz pura (haces, halos, neón): suma sobre lo que haya detrás */
    const MAT_LUZ = hazMat(`
      attribute vec4 aL; varying vec3 vC; varying vec4 vL; varying vec3 vW; varying vec3 vO; varying float vF;
      void main(){ vec4 w=uInv*modelMatrix*vec4(position,1.); vW=w.xyz; vC=color; vL=aL; vO=position; vF=abs(dot(normalize(mat3(uInv*modelMatrix)*normal),normalize(w.xyz-uCam))); gl_Position=projectionMatrix*viewMatrix*uDir*w; }`, `
      varying float vF;
      varying vec3 vC; varying vec4 vL; varying vec3 vW; varying vec3 vO;
      void main(){ float d=length(vW-uCam); float a=vL.x*exp(-d*uNie.w*.5)*mix(1.,vF*vF*1.6,step(.5,vL.w+step(.5,vL.y)));
        if(vL.y>.5) a*=.6+.4*sin(uT*vL.z+vW.x*.05+vW.z*.07);
        gl_FragColor=vec4(aPantalla(vC*a),1.); }`, { op: { vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide } });

    /* ---------- suelo: tierra (calles, farolas, plazas) y agua (se ve la ciudad invertida que hay debajo) ---------- */
    const VS_SUELO = `varying vec3 vW; void main(){ vec4 w=uInv*modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*uDir*w; }`;
    const hazSuelo = (mas, R, op) => {
      op = op || {};
      const uni = { uMas: { value: mas }, uR: { value: R }, uSue: { value: new T.Vector3().fromArray(op.suelo || [.012, .013, .018]) },
        uEspC: { value: new T.Vector3().fromArray(op.especial || [.01, .03, .012]) }, uPaso: { value: op.paso || 26 }, uOla: { value: op.ola === undefined ? 1 : op.ola } };
      const tierra = hazMat(VS_SUELO, `
        uniform sampler2D uMas; uniform float uR; uniform vec3 uSue; uniform vec3 uEspC; uniform float uPaso; varying vec3 vW;
        void main(){
          vec2 uv=vW.xz/(2.*uR)+.5; vec4 m=texture2D(uMas,uv); if(m.r<.5) discard; m.gb*=step(abs(uv.x-.5),.499)*step(abs(uv.y-.5),.499);
          float rui=fbm(vW.xz*.045), fino=ruido(vW.xz*1.3);
          vec3 col=uSue*(.55+.9*rui)+uHor*.012;
          float cx=pow(.5+.5*cos(vW.x*6.2832/uPaso),12.), cz=pow(.5+.5*cos(vW.z*6.2832/uPaso),12.), far=max(cx,cz);
          float lod=sst(.15,.6,fwidth(vW.x)/uPaso*6.); far=mix(far,.28,lod);
          vec3 asf=vec3(.014,.014,.017)*(.8+.4*fino)+uFar*(.035+.55*far);
          col=mix(col,asf,m.g);
          float car=step(.992,h21(floor(vW.xz/2.5+vec2(floor(uT*3.),0.))))*(1.-lod);
          col+=m.g*car*mix(vec3(1.,.95,.8),vec3(1.,.1,.05),step(.5,h21(floor(vW.xz/2.5))))*.9;
          col=mix(col,uEspC*(.6+.8*rui)*(.8+.4*fino),m.b);
          col+=uFar*.5*sst(.64,.5,m.r);
          col+=destellos(vW,vec3(0.,1.,0.))*(.04+.1*m.g+.12*m.b);
          col=bruma(col,vW); col=mix(col,uNie.rgb+uHor*.06,sst(uR*1.05,uR*1.5,length(vW.xz)));
          gl_FragColor=vec4(aPantalla(col),1.);
        }`, { uni });
      const agua = hazMat(VS_SUELO, `
        uniform sampler2D uMas; uniform float uR; uniform float uOla; varying vec3 vW;
        void main(){
          vec2 uv=vW.xz/(2.*uR)+.5; float tierra=texture2D(uMas,uv).r; if(tierra>.6) discard;
          vec3 v=vW-uCam; float d=length(v); vec3 dir=v/d; float t=uT;
          vec2 q=vW.xz; float lejos=sst(60.,700.,d);
          vec2 ej=normalize(v.xz+1e-3); vec2 qa=vec2(dot(q,vec2(-ej.y,ej.x)),dot(q,ej));   /* olas estiradas hacia quien mira */
          float n1=ruido(q*.035+vec2(t*.2,t*.12)), n2=ruido(q*vec2(.16,.3)-vec2(t*.42,t*.31)), n3=ruido(q*vec2(.55,1.25)+vec2(t*.8,-t*.6)), n4=mix(ruido(q*2.7+vec2(-t,t*.7)),.5,sst(10.,90.,d));
          float rz=mix(n1*.2+n2*.3+n3*.3+n4*.2,n1*.35+n2*.65,lejos)*uOla+.5*(1.-uOla);
          float F=.05+.95*pow(1.-clamp(-dir.y,0.,1.),4.);
          float espejo=F*(.25+.75*sst(.3,.6,rz));
          vec3 col=uAgua*(.25+.9*rz)+uHor*.03*F*rz;
          /* reflejo alargado de cada fuego sobre las olas */
          for(int i=0;i<${NLUZ};i++){ vec3 L=uLuz[i].xyz; if(uLuz[i].w<=0.) continue;
            vec3 Lm=vec3(L.x,-L.y,L.z), c2l=Lm-uCam; float k=uCam.y/max(uCam.y-Lm.y,1.); vec2 Q=uCam.xz+c2l.xz*k;
            vec2 eje=normalize(uCam.xz-Q+1e-3); vec2 o=q-Q; float al=dot(o,eje), pe=dot(o,vec2(-eje.y,eje.x));
            float largo=30.+length(c2l)*.3, anc=3.+largo*.035;
            float s=exp(-pe*pe/(anc*anc)-al*al/(largo*largo));
            col+=uLuzC[i]*uLuz[i].w*s*(.1+.9*rz*rz)*.012; }
          col+=uFar*.25*sst(.3,.6,tierra)*(.5+rz);
          float alfa=clamp(1.-espejo*.92,0.,1.);
          col=bruma(col,vW); float bor=sst(uR*1.05,uR*1.5,length(vW.xz)); col=mix(col,uNie.rgb+uHor*.06,bor);
          gl_FragColor=vec4(aPantalla(col),max(mix(alfa,1.,sst(500.,1400.,d)*.6),bor));
        }`, { uni, op: { transparent: true, depthWrite: false } });
      const g = new T.PlaneGeometry(2 * (op.RA || R * 1.6), 2 * (op.RA || R * 1.6)); g.rotateX(-PI / 2); tira.push(g);
      const mt = new T.Mesh(g, tierra), ma = new T.Mesh(g, agua);
      mt.frustumCulled = ma.frustumCulled = false; ma.renderOrder = 3;
      return { tierra: mt, agua: ma };
    };

    /* ---------- cielo ---------- */
    const MAT_CIELO = hazMat(`varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.9999; }`, `
      uniform float uLuna; uniform vec3 uLunaD; varying vec3 vD;
      void main(){
        vec3 d=normalize(vD); float h=d.y;
        vec3 col=mix(uHor*.5,uTop,pow(clamp(h*1.2+.03,0.,1.),.4));
        col+=uHor*.85*exp(-max(h,0.)*10.);
        vec2 sp=vec2(atan(d.z,d.x),asin(clamp(h,-1.,1.)))*260.; vec2 id=floor(sp), f=fract(sp)-.5; float r=h21(id);
        float st=step(.988,r)*sst(.17,.0,length(f+(h22(id)-.5)*.5))*(.55+.45*sin(uT*2.3+r*90.))*(.3+.7*h21(id+2.));
        col+=vec3(.8,.87,1.)*st*sst(.06,.4,h)*.6;
        vec2 cp=d.xz/(max(h,0.)+.2)*1.3; float nub=sst(.4,.78,fbm(cp+uT*.008))*sst(-.01,.1,h)*sst(.95,.25,h);
        col+=uHor*nub*.2;
        vec3 lm=(d-uLunaD)/.0125; float lr=length(lm), lu=dot(d,uLunaD); float mar=fbm(lm.xy*1.6+3.)*.6+fbm(lm.zy*3.1)*.4;
        col+=uLuna*(vec3(1.,.96,.84)*sst(1.,.93,lr)*(.75+.5*sst(.35,.7,mar))*sqrt(max(1.-lr*lr*.8,0.))*1.25+vec3(.5,.55,.7)*pow(max(lu,0.),90.)*.1);
        for(int i=0;i<${NLUZ};i++){ vec3 l=uLuz[i].xyz-uCam; float ld=length(l);
          col+=uLuzC[i]*uLuz[i].w*pow(max(dot(d,l/max(ld,1.)),0.),9.)*(.0015+.004*nub)/(1.+ld*.003); }
        col=mix(uNie.rgb+uHor*.06,col,sst(-.004,.07,h));   /* el horizonte se funde con la bruma: el suelo no acaba en un borde */
        gl_FragColor=vec4(aPantalla(col),1.);
      }`, { uni: { uLuna: { value: 1 }, uLunaD: { value: new T.Vector3(.35, .5, -.6).normalize() } }, op: { side: T.BackSide, depthWrite: false, depthTest: true } });
    const CIELO = new T.Mesh(new T.SphereGeometry(1600, 32, 20), MAT_CIELO);
    CIELO.frustumCulled = false; CIELO.renderOrder = -9;   /* después del cielo del motor (-10), que si no lo tapa */ z.g.add(CIELO); tira.push(CIELO.geometry);
