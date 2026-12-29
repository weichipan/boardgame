import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeBird,cast,countTris} from './birds.mjs';
import {clipsFor} from './motion.mjs';
if(typeof FileReader==='undefined'){
 globalThis.FileReader=class{
   readAsArrayBuffer(blob){blob.arrayBuffer().then(result=>{this.result=result;this.onloadend?.({target:this})})}
 }
}
const dir=resolve(process.argv[2]||'models');
mkdirSync(dir,{recursive:true});
(async()=>{
for(let i=0;i<cast.length;i++){
 const model=makeBird(i);
 const path=join(dir,'0'+(i+1)+'-'+cast[i][1]+'.glb');
 const animations=clipsFor(model);
 model.traverse(o=>{if(o.isMesh)o.geometry=mergeVertices(o.geometry,.00001);});
 const glb=await new GLTFExporter().parseAsync(model,{binary:true,animations});
 writeFileSync(path,new Uint8Array(glb));
 console.log(cast[i][1],countTris(model),'triangles',glb.byteLength,'bytes');
}
})().catch(e=>{console.error(e);process.exitCode=1});
