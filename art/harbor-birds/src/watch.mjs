import * as T from 'three';
import {cast,makeBird,loft} from './birds.mjs';
import {pose} from './motion.mjs';
import {seatPlan,tableSet,slip,player} from './watch-table.mjs';
import {officeSet} from './office.mjs';
import {seatCamera} from './seat-camera.mjs';
import {box,tube,group,thing,shade,batch} from './watch-tools.mjs';
import {controls} from './watch-controls.mjs';

const canvas=document.querySelector('#harbor');
if(!canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'})){
 document.getElementById('fallback').hidden=false;
 throw Error('WebGL 2 required');
}
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
const scene=new T.Scene(),view=seatCamera(renderer,scene);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
scene.background=new T.Color(0x173044);
officeSet(scene);
const {bell,cap}=tableSet(scene);
const key=new T.SpotLight(0xffd7a2,9.7,5.2,1.26,.62,1.8);
key.position.set(0,1.989,.08);key.target.position.set(0,.63,0);
key.castShadow=true;
key.shadow.mapSize.set(1536,1536);
key.shadow.camera.near=.36;
key.shadow.normalBias=.005;
key.shadow.bias=-.00038;
scene.add(key,key.target);
const hemi=new T.HemisphereLight(0xd8eaff,0xd38984,.86);
const rim=new T.DirectionalLight(0x71d1ff,2.55);rim.position.set(.18,1,-3.0);
const fill=new T.DirectionalLight(0xffe0ae,.80);fill.position.set(-2,3,2);
scene.add(hemi,rim,fill);
const state={yaw:0,pitch:.166,wide:1,lift:0};
const scale=.48,seatY=.483;
const eye=new T.Vector3(seatPlan[player][0],seatY+scale*1.30,seatPlan[player][1]);
const deck=group(scene);
const reactions=[];
// A thin blue bounce from the windows separates the ink silhouettes from the timber.
function outline(mat){
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5);
     float sky = smoothstep(-.27,.56,normal.y);
     outgoingLight += vec3(.049,.256,.48)*edge*sky;
     #include <opaque_fragment>`);
 };
}
const birds=seatPlan.map(([x,z],i)=>{
 const yaw=Math.atan2(-x,-z),chair=group(deck,x,.49,z);chair.rotation.y=yaw;
 box(chair,0x6a3630,0,.035,-.005,.474,.07,.387);
 box(chair,0x7e4333,0,.295,-.198,.443,.326,.075);
 shade(chair,0,-.488,0,.99,.82,.84);
 for(const s of [-1,1]){
  for(const z of [-.15,.144]){
   box(chair,0x5e3024,s*.183,-.235,z,.066,.518,.064);
   tube(chair,0xb46d37,s*.183,-.434,z,.048,.047,.041,8);
  }
  box(chair,0x532d25,s*.183,-.274,0,.042,.043,.31);
  box(chair,0x512c29,s*.211,.242,-.19,.048,.532,.067);
  tube(chair,0xc98034,s*.211,.508,-.19,.032,.04,.032,8);
 }
 if(i===player)return null;
 const a=makeBird(i);
 a.scale.setScalar(scale);
 a.position.set(x,seatY,z);a.rotation.y=yaw;
 scene.add(a);
 a.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material.name==='Ink')outline(o.material)}});
 const h=a.getObjectByName('Head');
 const action=['Speak','Doubt','Rest','Rest','Rest','Speak','Deny','Point'][i];
 pose(a,action,i===6?.098:.49,[.045,.049,.085,-.068,0,-.037,-.05,.07][i],[.017,-.01,-.042,-.023,0,.028,.043,.012][i],.36);
 h.rotation.y+=[-.05,.22,.056,.91,0,-.97,-.26,-.294][i];
 if(i===5)a.getObjectByName('Wing_R').rotation.x=-1.09;
 if(i===6)a.getObjectByName('Wing_L').rotation.z=-.172;
 const start=h.rotation.clone(),jaw=a.getObjectByName('Jaw');
 const open=jaw.rotation.x;
 const glance=Math.atan2(-x,eye.z-z)-yaw;
 const pupils=['L','R'].map(id=>a.getObjectByName('Pupil_'+id));
 const resting=pupils.map(p=>p.position.x);
 const plume=a.getObjectByName('Plume'),tilt=plume.rotation.x;
 reactions.push((time,who)=>{
   const talk=who===i,all=who==='bell';
   const t=time-(all?(i*71)%210:0);
   const w=(!talk&&!all)?0:T.MathUtils.smoothstep(t,0,310)*(1-T.MathUtils.smoothstep(t,1420,2000));
   const voice=talk?(.46+.36*Math.sin(t*.019)+.09*Math.cos(t*.036)):0;
   h.rotation.y=T.MathUtils.lerp(start.y,glance,w);
   h.rotation.z=start.z+w*(.05*Math.cos(t*.008+i)-start.z);
   h.rotation.x=start.x-w*(.09+.1*voice);
   jaw.rotation.x=T.MathUtils.lerp(open,voice*.51,w);
   plume.rotation.x=tilt-w*(.14*voice+.044*Math.cos(.013*t));
   pupils.forEach((p,j)=>p.position.x=T.MathUtils.lerp(resting[j],j?-.02:.02,w));
 });
 return a;
});
batch(deck);
const ticket=slip(scene,true);
ticket.position.set(-.26,.899,.74);
ticket.rotation.set(.84,-.23,.19,'YXZ');
function sleeve(s){
 const base=group(scene,s*.273,.793,.82);base.rotation.y=s*-.08;
 const m=cast[player][2];
 // Continue each folded sleeve back to the shoulder, also visible in profile.
 const arm=s>0
  ?[[-.505,.135,.105,-.073,-.494],[-.462,.144,.122,-.039,-.348],[-.352,.149,.127,-.004,-.186],[-.223,.126,.118,.038,-.047]]
  :[[-.340,.135,.116,.311,.483],[-.300,.153,.137,.282,.339],[-.214,.151,.141,.170,.152],[-.153,.121,.118,.081,.039]];
 thing(base,loft([...arm,[-.072,.096,.097],[-.044,.083,.083]],10),m);
 thing(base,loft([[-.065,.103,.104],[-.028,.098,.095]],10),0xffe8aa);
 thing(base,loft([[-.04,.082,.081],[.036,.086,.084],[.134,.067,.05,.027],[.202,.019,.023,.051]],8),0x142436);
 base.scale.setScalar(.855);return base;
}
const firstL=sleeve(-1),firstR=sleeve(1);
firstL.position.set(-.359,.788,.847);firstL.rotation.set(-.65,-.08,-.46);
firstR.position.set(.343,.771,.802);firstR.rotation.set(-1.43,.18,.45);
const hand=group(scene,-.26,.899,.74),rest=hand.position.clone(),lifted=new T.Vector3(-.075,1.022,.886);
hand.attach(ticket);hand.attach(firstL);
const grip=firstL.position.clone();
let prevLift=0,acted=false;
function render(who=null,ms=0){
 if(acted||who!==null){
   for(const react of reactions)react(ms,who);
   cap.position.y=.164-(who==='bell'?.025*Math.sin(Math.PI*Math.min(ms/210,1)):0);
   renderer.shadowMap.needsUpdate=true;
   acted=who!==null;
 }
 if(state.lift!==prevLift){
   hand.position.lerpVectors(rest,lifted,state.lift);
   hand.rotation.set(state.lift*.291,state.lift*.342,-state.lift*.118,'YXZ');
   firstL.position.copy(grip);
   firstL.position.x-=.022*state.lift;
   firstL.position.y-=.029*state.lift;
   prevLift=state.lift;
   renderer.shadowMap.needsUpdate=true;
 }
 view.project(eye,state.yaw,state.pitch,state.wide);
 view.render();
}
function resize(){
 const w=innerWidth,h=innerHeight;
 view.resize(w,h,Math.min(devicePixelRatio,1.55,2400/w));
 render();
}
addEventListener('resize',resize);resize();
// Pick with the same perspective camera used to render the current view.
const hits=birds.map((bird,i)=>[bird,i]).filter(([a])=>a);
hits.push([bell,'bell'],[ticket,'card']);
const targets=new Map();
for(const [obj,id] of hits)obj.traverse(part=>{if(part.isMesh&&!part.material.transparent)targets.set(part,id)});
const meshes=[...targets.keys()];
function pick(x,y){
 const ray=view.ray(x/innerWidth*2-1,1-y/innerHeight*2);
 const first=ray.intersectObjects(meshes,false)[0];
 return first?targets.get(first.object):null;
}
controls({canvas,state,eye,render,pick,seatPlan,cast,player});
