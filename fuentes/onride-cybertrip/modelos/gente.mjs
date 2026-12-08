// Público del club y la plaza: la familia de MSGAME (juegos/diana/fam-1…5.glb, esqueleto común de 22 huesos) aligerada a ~7k triángulos y textura de 512,
// y una biblioteca solo de animaciones sacada de Mevi (packs/comun/mevi/mevi.glb): baila, aplaude, feliz, saluda, emocion.
// Uso (desde la raíz del repo, con @gltf-transform/core, extensions, functions, meshoptimizer y sharp instalados): node fuentes/onride-cybertrip/modelos/gente.mjs
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,prune,dedup,textureCompress} from '@gltf-transform/functions';import {MeshoptSimplifier,MeshoptDecoder} from 'meshoptimizer';import sharp from 'sharp';
await MeshoptSimplifier.ready; await MeshoptDecoder.ready;
const R=process.env.REPO||process.cwd(), D=R+'/packs/onride/cybertrip/modelos/';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const tris=d=>d.getRoot().listMeshes().reduce((a,m)=>a+m.listPrimitives().reduce((b,p)=>b+(p.getIndices()?p.getIndices().getCount():p.getAttribute('POSITION').getCount())/3,0),0);
for(let i=1;i<=5;i++){ const d=await io.read(R+'/juegos/diana/fam-'+i+'.glb'), a=tris(d);
  d.getRoot().listAnimations().forEach(x=>x.dispose());
  await d.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:.47,error:.004,lockBorder:false}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[512,512],quality:82}),prune(),dedup());
  await io.write(D+'gente-'+i+'.glb',d); console.log('fam-'+i,a,'→',tris(d)); }
{ const d=await io.read(R+'/packs/comun/mevi/mevi.glb'), QUIERO=['baila','aplaude','feliz','saluda','emocion'];
  d.getRoot().listAnimations().forEach(x=>{ if(!QUIERO.includes(x.getName())) x.dispose(); });
  d.getRoot().listNodes().forEach(n=>{ n.setMesh(null); n.setSkin(null); }); d.getRoot().listSkins().forEach(s=>s.dispose()); d.getRoot().listMeshes().forEach(m=>m.dispose()); d.getRoot().listMaterials().forEach(m=>m.dispose()); d.getRoot().listTextures().forEach(t=>t.dispose());
  await d.transform(prune({keepLeaves:true}),dedup());
  d.getRoot().listExtensionsUsed().forEach(e=>{ if(/meshopt|webp|quantization/.test(e.extensionName)) e.dispose(); });
  await io.write(D+'gente-clips.glb',d); console.log('clips',d.getRoot().listAnimations().map(x=>x.getName()).join(' ')); }
