
    /* =====================================================================================================
       PORTAL PIROTÉCNICO · al final de cada ciudad un cohete revienta delante y su humo denso cubre toda la vista
       durante medio segundo; en ese instante se cambia de ciudad.
       ===================================================================================================== */
    const PORTAL = (() => {
      const m = hazMat(`varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, `
        uniform float uA; uniform vec3 uC; varying vec3 vD;
        void main(){ vec3 d=normalize(vD); float fr=max(-d.z,0.); float ang=atan(d.y,d.x), rr=acos(clamp(-d.z,-1.,1.));
          float hum=fbm(vec2(ang*2.2,rr*3.-uT*1.6))*.6+fbm(d.xy*5.+uT*.7)*.4;
          float rayo=pow(.5+.5*cos(ang*18.+hum*6.),6.)*exp(-rr*2.2);
          float nuc=exp(-rr*rr*3.5);
          vec3 col=mix(vec3(.55,.5,.6),vec3(1.,.93,.8),nuc)*(.55+.6*hum)+uC*(rayo*1.4+nuc*.8);
          float a=clamp(uA*(1.15+.5*hum)-.5*(1.-uA)*(1.-nuc)*hum*2.,0.,1.);
          gl_FragColor=vec4(aPantalla(col*(.6+.8*uA)),a); }`,
      { uni: { uA: { value: 0 }, uC: { value: new T.Vector3(1, .7, .3) } }, op: { transparent: true, depthTest: false, depthWrite: false, side: T.BackSide } });
      const e = new T.Mesh(new T.SphereGeometry(4, 24, 16), m); e.frustumCulled = false; e.renderOrder = 996; e.visible = false; C.add(e); tira.push(e.geometry);
      const cortes = [T_EMB].concat(DEFS.slice(1).map(d => d.t0)).filter(v => v > 0);
      let ult = -1;
      return {
        cortes,
        apaga() { e.visible = false; },
        tic(f, tl, d, dv, corre) {
          let a = 0, kc = -1; for (let i = 0; i < cortes.length; i++) { const b = cortes[i], q = f < b ? ss(b - .34, b - .05, f) : 1 - ss(b + .12, b + .6, f); if (q > a) { a = q; kc = i; } }
          m.uniforms.uA.value = a; e.visible = a > .003;
          if (!corre) return;
          /* cohete frontal: sale de abajo, cruza por delante y revienta justo antes del corte */
          for (let i = 0; i < cortes.length; i++) { const b = cortes[i]; if (f > b - 1.5 && f < b - 1.3 && ult !== i) { ult = i; const c = elige([[1, .75, .3], [.4, 1, .7], [1, .4, .8], [.5, .7, 1]]); m.uniforms.uC.value.fromArray(c);
            const fx = Math.cos(LOC.h), fz = Math.sin(LOC.h), v = LOC.v || 40, x1 = LOC.x + fx * (v * 1.2 + 30), z1 = LOC.z + fz * (v * 1.2 + 30), y1 = LOC.y + 4 + Math.sin(LOC.p || 0) * v * 1.2;
            PIRO.cohete('crisantemo', x1 - fx * 20, y1 - 60, z1 - fz * 20, x1, y1, z1, c, 2.6, { tv: 1.05, c2: [1, 1, .9] });
            PIRO.despues(1.05, () => { PIRO.carcasa('destellos', x1, y1, z1, [1, .95, .8], 3.2, { mudo: true }); }); } }
          if (ult >= 0 && f < cortes[ult] - 3) ult = -1;
        }
      };
    })();
