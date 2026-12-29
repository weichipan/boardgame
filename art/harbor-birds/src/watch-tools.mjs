import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const tau=Math.PI*2;
const materials=new Map();
export function paint(c){
 if(c.isMaterial)return c;
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.89}));
 return materials.get(c);
}
export function group(root,x=0,y=0,z=0){
 const o=new T.Group();root.add(o);o.position.set(x,y,z);return o;
}
export function thing(root,geometry,c,x=0,y=0,z=0){
 const obj=new T.Mesh(geometry,paint(c));root.add(obj);
 obj.position.set(x,y,z);obj.receiveShadow=true;obj.castShadow=true;return obj;
}
const cube=new T.BoxGeometry(1,1,1);
export function box(p,c,x,y,z,w,h,d){
 const o=thing(p,cube,c,x,y,z);o.scale.set(w,h,d);return o;
}
export function tube(p,c,x,y,z,a,b,h,n=16){
 return thing(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z);
}
export function beam(p,c,A,B,r,n=7){
 const a=new T.Vector3(...A),b=new T.Vector3(...B),mid=a.clone().lerp(b,.5);
 const o=tube(p,c,...mid.toArray(),r,r,a.distanceTo(b),n);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return o;
}
export function sheet(p,mat,x,y,z,w,h){
 const o=thing(p,new T.PlaneGeometry(w,h),mat,x,y,z);o.castShadow=false;return o;
}
export function ink(w,h,fn){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 fn(el.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex;
}
export function print(tex,opts={}){return new T.MeshStandardMaterial({map:tex,roughness:.94,...opts})}
export function unlit(color=0xffffff,map=null){return new T.MeshBasicMaterial({color,map,toneMapped:false})}
let soft;
export function dot(){
 if(!soft)soft=ink(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,63.6);
 for(const [r,a] of [[0,1],[.28,.64],[.55,.24],[.8,.052],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128)});
 return soft;
}
export function shade(p,x,y,z,w,h,opacity=.65){
 const mat=new T.MeshBasicMaterial({map:dot(),transparent:true,opacity,depthWrite:false,color:0x090e1a});
 const o=sheet(p,mat,x,y,z,w,h);o.rotation.x=-Math.PI*.5;o.renderOrder=1;return o;
}
export function glow(p,x,y,z,size,color=0xff9a42,opacity=.40){
 const o=new T.Sprite(new T.SpriteMaterial({transparent:true,map:dot(),opacity,depthWrite:false,blending:T.AdditiveBlending,color}));
 p.add(o);o.position.set(x,y,z);o.scale.set(size,size,1);return o;
}
// Collapse opaque, single-material details in the static set into a few batches.
// The interactive parts keep their original pivots and hierarchy.
export function batch(p){
 p.updateWorldMatrix(true,true);
 const inv=p.matrixWorld.clone().invert(),sets=new Map();
 p.traverse(o=>{
   if(!o.isMesh||!o.visible||o.isInstancedMesh||Array.isArray(o.material))return;
   const m=o.material;
   if(m.map||m.transparent||m.vertexColors||!m.color||(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial&&!m.isMeshLambertMaterial))return;
   if(m.emissive?.getHex()>0)return;
   const key=[m.type,m.roughness,m.metalness,m.flatShading,m.side,o.castShadow,o.receiveShadow].join(':');
   if(!sets.has(key))sets.set(key,[]);
   sets.get(key).push(o);
 });
 for(const set of sets.values()){
   if(set.length<3)continue;
   const list=set.map(o=>{
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
     for(const key of Object.keys(g.attributes))if(key!=='position'&&key!=='normal')g.deleteAttribute(key);
     if(!g.attributes.normal)g.computeVertexNormals();
     const n=g.attributes.position.count,c=new Float32Array(n*3);
     for(let j=0;j<n;j++)o.material.color.toArray(c,j*3);
     g.setAttribute('color',new T.BufferAttribute(c,3));
     g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
     o.removeFromParent();return g;
   });
   const m=set[0].material.clone();m.color.set(0xffffff);m.vertexColors=true;
   const g=mergeGeometries(list);const merged=thing(p,g,m);merged.castShadow=set[0].castShadow;merged.receiveShadow=set[0].receiveShadow;
   list.forEach(x=>x.dispose());
 }
}
