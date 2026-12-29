import * as T from 'three';
import {box,tube,group,unlit,thing,sheet,glow,beam,paint,batch,ink,shade,tau} from './watch-tools.mjs';
import {harborTexture} from './harbor.mjs';
import {portProps} from './port-props.mjs';

const wood=0x744033,lightWood=0xa0613b,oak=0x462a29,inkBlue=0x132936;
const brass=0xcc8741,cream=0xffe4aa,darkTeal=0x264351;

function lantern(base,x,y,z,lamps){
 const g=group(base,x,y,z);
 box(g,oak,0,0,0,.24,.56,.045);
 box(g,brass,0,0,.055,.12,.31,.086);
 tube(g,inkBlue,0,.216,.17,.083,.175,.105,8);
 tube(g,brass,0,.165,.17,.171,.166,.023,8);
 tube(g,unlit(0xffeaad),0,.002,.17,.122,.10,.32,8).castShadow=false;
 tube(g,inkBlue,0,-.184,.17,.144,.105,.07,8);
 tube(g,brass,0,-.148,.17,.139,.13,.022,8);
 for(let i=-1;i<=1;i+=2)beam(g,inkBlue,[i*.115,-.16,.23],[i*.14,.16,.25],.012);
 glow(g,0,0,.30,1.16,0xff8637,.54);
 glow(g,0,0,.32,.56,0xffbc54,.42);
 lamps.push(g);
}
function lifeRing(w){
 const p=group(w,.586,2.003,.12);p.scale.setScalar(.735);
 thing(p,new T.TorusGeometry(.4,.018,5,36),0xd39351,0,0,-.048);
 for(let j=0;j<8;j++){
   const arc=(j%2?.31:.69)*Math.PI/2;
   const seg=thing(p,new T.TorusGeometry(.316,.088,7,j%2?4:8,arc),j%2?cream:0xe14921);
   seg.rotation.z=Math.floor(j/2)*Math.PI*.5+(j%2?.69*Math.PI*.5:0)+.18;
 }
 for(let j=0;j<4;j++){
  const q=group(p,0,0,0);q.rotation.z=j*Math.PI/2;
  box(q,oak,.37,0,-.029,.103,.048,.065);
 }
}
function porthole(w,harbor,s){
 const p=group(w,.385*s,1.71,.093);
 const ring=(outer,inner,z,c)=>{
  const part=thing(p,new T.RingGeometry(inner,outer,24),c,0,0,z);part.castShadow=false;
 };
 // Frame the two quays. Only the front window should show the moon and beacon.
 const tex=harbor.clone();tex.repeat.set(.266,.634);tex.offset.set(s<0?.01:.734,.09);tex.needsUpdate=true;
 thing(p,new T.CircleGeometry(.477,24),unlit(0xaec8ef,tex),0,0,.016);
 ring(.59,.458,0,inkBlue);ring(.565,.46,.019,brass);ring(.492,.453,.023,oak);
 for(let k=0;k<12;k++){
  const a=tau*k/12;
  tube(p,lightWood,.527*Math.sin(a),.527*Math.cos(a),.032,.021,.027,.022,6).rotation.x=Math.PI/2;
 }
}
function clock(w){
 const p=group(w,-.603,2.025,.095);p.scale.setScalar(.686);
 const tex=ink(512,512,c=>{
  c.fillStyle='#ffe3aa';c.fillRect(0,0,512,512);c.translate(256,256);
  for(let i=0;i<60;i++){c.fillStyle='#182a36';c.fillRect(i%5?-2:-6,-237,i%5?4:12,i%5?14:42);c.rotate(tau/60)}
  c.fillRect(-9,-193,18,201);c.rotate(-.64);c.fillRect(-14,-130,28,139);c.rotate(2.77);c.fillStyle='#bd401f';c.fillRect(-4,-198,8,225);
 });
 tube(p,0x142537,0,0,0,.43,.43,.097,24).rotation.x=Math.PI/2;
 tube(p,brass,0,0,.047,.40,.41,.061,24).rotation.x=Math.PI/2;
 thing(p,new T.CircleGeometry(.365,36),unlit(0xddba87,tex),0,0,.08);
}
function pendulum(office){
 const g=group(office,0,2.062,0);
 tube(g,inkBlue,0,.55,0,.018,.018,.78,10);
 tube(g,brass,0,.262,0,.066,.071,.21,12);
 tube(g,0x23474b,0,.191,0,.135,.166,.098,12);
 tube(g,0x1b4650,0,.08,0,.16,.448,.148,18);
 tube(g,brass,0,0,0,.452,.457,.027,18);
 tube(g,unlit(0xffdf90),0,-.016,0,.427,.398,.013,18).castShadow=false;
 tube(g,unlit(0xfffbc6),0,-.04,0,.222,.152,.056,14).castShadow=false;
 glow(g,0,-.058,.075,1.48,0xffb047,.30);
 return g;
}
export function officeSet(scene){
 const root=group(scene),harbor=harborTexture();
 const lamps=[];
 box(root,0x282235,0,1.445,0,6.84,2.91,6.44).material=paint(0x271f25).clone();
 root.children[0].material.side=T.BackSide;root.children[0].castShadow=false;
 for(let i=-13;i<=13;i++)box(root,i%2?wood:0x6a4031,i*.25,-.028,0,.247,.05,6.2);
 for(let i=-6;i<=6;i++)box(root,i%2?0x4b2d27:0x4f3027,i*.51,2.825,0,.498,.06,6.2);
 for(let i=-2;i<=2;i++)box(root,oak,0,2.716,i*1.18,6.55,.171,.125);
 function wall(x,z,rot,width,opening=false){
   const w=group(root,x,0,z);w.rotation.y=rot;
   if(!opening){
    box(w,darkTeal,0,1.79,-.047,width,2.05,.09);
    const n=Math.round(width/.255);
    for(let i=0;i<n;i++)box(w,i%3===0?0x28515a:0x274955,(i+.5-n*.5)*width/n,1.813,0,width/n-.011,1.94,.035);
   }
   box(w,wood,0,.46,-.03,width,.96,.082);
   const n=Math.round(width/.206);
   for(let i=0;i<n;i++)box(w,i%3?0x694235:0x60352d,(i+.5-n*.5)*width/n,.474,.025,width/n-.013,.904,.044);
   box(w,oak,0,.9,.052,width,.115,.115);
   box(w,lightWood,0,.962,.083,width,.035,.126);
   box(w,0x382326,0,2.61,.035,width,.275,.143);
   box(w,lightWood,0,2.47,.113,width,.032,.105);
   for(const s of [-1,1])box(w,oak,width*.5*s,1.4,.047,.148,2.8,.184);
   return w;
 }
 const front=wall(0,-3,0,4.37,true);
 sheet(front,unlit(0xf5f7ff,harbor),0,1.679,-.025,3.858,1.622);
 for(const s of [-1,1]){
   box(front,wood,s*2.071,1.69,0,.33,1.66,.14);
   box(front,lightWood,s*1.915,1.69,.065,.062,1.64,.174);
   box(front,oak,s*1.875,1.69,.043,.042,1.64,.122);
   lantern(front,s*2.09,1.925,.126,lamps);
 }
 for(const x of [-.957,0,.957]){
   box(front,0x2c2c34,x,1.7,.014,.064,1.62,.145);
   box(front,0x835341,x,1.7,.09,.019,1.62,.01);
 }
 box(front,oak,0,1.01,.045,3.87,.09,.213);
 box(front,lightWood,0,1.048,.068,3.91,.014,.229);
 for(const s of [-1,1]){
   const corner=wall(2.735*s,-2.45,-s*Math.PI*.25,1.56);
   const prop=portProps(s===-1?'chart':'radio');
   const size=s===-1?.79:.78;
   prop.scale.setScalar(size);prop.position.set(s*.06,1.906,.061);corner.add(prop);
   const left=wall(3.28*s,-.965,-s*Math.PI/2,1.88);
   if(s===-1)lifeRing(left);else clock(left);
   const side=wall(3.28*s,1.36,-s*Math.PI*.5,2.86);
   porthole(side,harbor,s);
   lantern(side,-.568*s,1.81,.145,lamps);
   const pipe=group(left,0,2.388,.19);
   beam(pipe,0xbd7942,[-.9,0,0],[.9,0,0],.034,9);
   for(const x of [-.61,.61])box(pipe,inkBlue,x,0,-.054,.068,.104,.212);
 }
 const back=wall(0,2.82,Math.PI,6.6);lifeRing(back);
 const lamp=pendulum(root);
 root.updateMatrixWorld(true);
 lamps.forEach((g,i)=>{
   const o=new T.PointLight(0xff8c3f,i<2?1.18:.84,1.64,1.8);
   o.position.copy(g.localToWorld(new T.Vector3(0,0,.40)));scene.add(o);
 });
 batch(root);
 return root;
}
