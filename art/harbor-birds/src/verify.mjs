import fs from 'node:fs';
import path from 'node:path';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {makeBird,cast,countTris} from './birds.mjs';
import {pose} from './motion.mjs';
let maxError=0,checks=0;
for(let i=0;i<8;i++){
 const file=fs.readFileSync(path.join(process.argv[2]||'models','0'+(i+1)+'-'+cast[i][1]+'.glb'));
 const gltf=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
 const model=gltf.scene,src=makeBird(i);
 if(countTris(model)!==countTris(src)||gltf.animations.length!==4)throw Error('asset mismatch');
 for(const clip of gltf.animations){
  const mixer=new T.AnimationMixer(model),player=mixer.clipAction(clip);
  player.play();
  for(const frame of [0,4,8,12,16,20,24,28,31]){
   const t=frame/32;mixer.setTime(t);pose(src,clip.name,t);
   model.updateMatrixWorld(true);src.updateMatrixWorld(true);
   src.traverse(o=>{
    if(!o.isMesh)return;
    const other=model.getObjectByName(o.name);
    if(!other)throw Error(o.name+' is missing');
    const err=Math.max(...o.matrixWorld.elements.map((n,j)=>Math.abs(n-other.matrixWorld.elements[j])));
    if(err>.00001)throw Error('Mismatch '+i+' '+clip.name+' '+o.name+' '+t+' '+err);
    maxError=Math.max(err,maxError);checks++;
   });
  }
  player.stop();
 }
}
console.log('8 files, 32 clips, '+checks+' compared mesh transforms, max error '+maxError);
