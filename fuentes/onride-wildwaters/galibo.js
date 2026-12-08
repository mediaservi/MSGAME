(()=>{const T=THREE,R=M.R,rc=new T.Raycaster(),hits=[],objs=[];M.W.updateMatrixWorld(true);
const inv=new T.Matrix4().copy(M.W.matrixWorld).invert();
M.W.traverse(o=>{if(o.isMesh&&!o.material.transparent&&o.geometry.attributes.position.count>3){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();objs.push(o)}});
const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
for(let s=0;s<R.L;s+=2.5){for(const dy of [-.75,0,.8,1.5]){R.en(s,-1.25,dy,a);R.en(s,1.25,dy,b);a.applyMatrix4(M.W.matrixWorld);b.applyMatrix4(M.W.matrixWorld);d.copy(b).sub(a);const L=d.length();d.normalize();rc.set(a,d);rc.far=L;rc.near=0;const h=rc.intersectObjects(objs,false);if(h.length){const o=h[0].object;hits.push([Math.round(s),dy,+(R.kDe[R.iDe(s)]).toFixed(2),o.isInstancedMesh?'I':'M',Math.round(o.geometry.attributes.position.count),+h[0].distance.toFixed(2)]);break;}}}
return objs.length+' objs; L='+Math.round(R.L)+'; hits='+hits.length+' '+JSON.stringify(hits.slice(0,60));})()
