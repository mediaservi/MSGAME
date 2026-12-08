// LOD y normalizado de los modelos: node lod.mjs
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,flatten,prune,dedup} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS), D=process.cwd()+'/packs/onride/cybertrip/modelos/';
await MeshoptSimplifier.ready;
const tris=d=>d.getRoot().listMeshes().reduce((a,m)=>a+m.listPrimitives().reduce((b,p)=>b+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0),0);
for(const [f,o,ratio,err] of [['androide','androide_lod',.1,.04],['aerocoche','aerocoche_lod',.13,.03]]){
  const d=await io.read(D+f+'.glb'); const a=tris(d);
  await d.transform(weld({tolerance:f==='gaviota'?1e-5:1e-4}),simplify({simplifier:MeshoptSimplifier,ratio,error:err,lockBorder:false}),prune(),dedup());
  await io.write(D+o+'.glb',d); console.log(f,a,'→',tris(d)); }
