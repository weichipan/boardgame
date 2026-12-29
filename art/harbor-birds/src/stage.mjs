import * as T from 'three';
import {cast,makeBird,loft,countTris} from './birds.mjs';
import {pose} from './motion.mjs';
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
const stage=$('#stage'),frame=$('#frame'),grid=$('#grid'),panel=$('#inspect');
const renderer=new T.WebGLRenderer({canvas:frame,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,150);
const sun=new T.DirectionalLight(0xfff3db,2.15),rim=new T.DirectionalLight(0xe0faff,1.7);
sun.position.set(-4,8,5);rim.position.set(3,4,-5);
scene.add(sun,rim,new T.HemisphereLight(0xf8f8ff,0xedd4b8,1.85));
const mono=new T.MeshBasicMaterial({color:0x172535});
const wire=new T.MeshBasicMaterial({color:0x213746,wireframe:true});
const wingColor=cast.map(([,,c])=>'#'+c.toString(16).padStart(6,'0'));
const actors=cast.map((_,i)=>{
 const obj=makeBird(i);scene.add(obj);
 obj.traverse(o=>{if(o.isMesh)o.original=o.material;});
 const cell=document.createElement('button');
 cell.className='slot';cell.style.setProperty('--dye',wingColor[i]);
 cell.setAttribute('aria-label','查看'+cast[i][0]);
 cell.innerHTML='<span>0'+(i+1)+'</span><b>'+cast[i][0]+'</b>';
 cell.onclick=()=>{selected=i;mode('actor')};
 grid.appendChild(cell);
 return obj;
});
const shadows=actors.map(()=>{
 const g=new T.PlaneGeometry(.78,.127);
 const el=document.createElement('canvas');el.width=128;el.height=64;
 const ctx=el.getContext('2d');ctx.scale(1,.5);
 const grad=ctx.createRadialGradient(64,64,0,64,64,63);
 grad.addColorStop(0,'rgba(49,39,22,.36)');grad.addColorStop(.46,'rgba(72,60,45,.17)');grad.addColorStop(1,'rgba(76,63,40,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const s=new T.Mesh(g,new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,depthWrite:false}));
 scene.add(s);return s;
});
const table=new T.Group();scene.add(table);
const base=shadows[0].clone();base.position.y=-.04;base.rotation.x=-Math.PI/2;
base.material=shadows[0].material.clone();base.scale.set(4.9,29,1);table.add(base);
function part(name,geom,color,x=0,y=0,z=0){
 const o=new T.Mesh(geom,new T.MeshStandardMaterial({color,roughness:.9}));
 o.name=name;o.position.set(x,y,z);table.add(o);return o;
}
part('apron',loft([[.128,.90,.90],[.229,.932,.932],[.252,.932,.932]],40,1),0x824939);
part('brass',loft([[.229,.937,.937],[.247,.937,.937]],40,1),0xf3b349);
part('cloth',loft([[.249,.929,.929],[.258,.922,.922]],40,1),0x225451);
for(const radius of [.786,.811,.344]){
 const g=new T.RingGeometry(radius,radius+(radius>.8?.008:.0028),72);
 part('Inlay',g,0xcfac6e,0,.259,0).rotation.x=-Math.PI/2;
}
const markers=cast.map(([,,color])=>part('Seat',new T.CylinderGeometry(.039,.039,.004,8),color));
part('bell base',loft([[.26,.095,.095],[.278,.095,.095]],16,1),0x17263a);
part('bell',loft([[.28,.08,.08],[.299,.078,.078],[.324,.06,.06],[.339,.03,.03],[.3395,.012,.012],[.353,.012,.012],[.354,.025,.025],[.364,.025,.025]],16,1),0xf2a12d);
for(let i=0;i<3;i++){
 const paper=part('ballot',new T.BoxGeometry(.096,.005,.15),0xf9e4bc,.147+i*.04,.262+i*.006,.008+i*.033);
 paper.rotation.y=-.59+i*.45;
}
const state={mode:'all',paint:'paint',move:'Rest',count:8,yaw:0,pitch:.135,paused:false};
let selected=0,target=2,viewWidth=1,viewHeight=1,phase=.43,last=0,request=0;
const positions=[.73,-.095,-.15,-.64,.68,.27,-.3,-.58];
const poses=['Doubt','Point','Rest','Speak','Speak','Deny','Doubt','Rest'];
const tilt=[-.045,.032,-.055,.058,-.056,-.025,.048,-.085];
const glances=[.01,.012,-.042,-.046,.036,.032,-.018,-.045];
const label=n=>'0'+(n+1)+' / 08';
function setButtons(selector,predicate){for(const b of all(selector))b.setAttribute('aria-pressed',String(predicate(b)))}
function text(){
 const gridMode=state.mode==='all',groupMode=state.mode==='table';
 grid.hidden=!gridMode;panel.hidden=state.mode!=='actor';
 $('#count').hidden=!groupMode;
 $('#pick').hidden=!groupMode||state.move!=='Point';
 if(target===selected||target>=state.count)target=(selected+1)%state.count;
 const selector=$('#target');
 if(selector.dataset.for!==selected+'-'+state.count){
   selector.dataset.for=selected+'-'+state.count;selector.replaceChildren();
   for(let j=0;j<state.count;j++)if(j!==selected)selector.add(new Option(cast[j][0],String(j)));
 }
 selector.value=String(target);
 $('#hint').textContent=gridMode?'点选一只鸟，检查轮廓与动作':groupMode?'拖动转桌，点击场中角色试动作　·　当前为'+cast[selected][0]:'拖动模型或用左右方向键旋转';
 $('#name').textContent=cast[selected][0];$('#name').style.setProperty('--dye',wingColor[selected]);
 $('#num').textContent=label(selected);
 $('#species').textContent=cast[selected][3]+'。'+cast[selected][4];
 $('#tri').textContent=countTris(actors[selected]).toLocaleString('en-US');
 $('#download').href='models/0'+(selected+1)+'-'+cast[selected][1]+'.glb';
 $('#hold').textContent=state.paused?'播放动作':'暂停动作';
 $('#hold').hidden=state.move==='Rest';
 $('#reset').textContent=gridMode?'还原合影':'还原视角';
 setButtons('[data-mode]',b=>b.dataset.mode===state.mode);
 setButtons('[data-paint]',b=>b.dataset.paint===state.paint);
 setButtons('[data-yaw]',b=>Math.abs(state.yaw-Number(b.dataset.yaw)*Math.PI/180)<.001);
 const portrait=gridMode&&!state.neutral&&state.move==='Rest';
 $('#portrait').setAttribute('aria-pressed',String(portrait));
 setButtons('[data-gesture]',b=>!portrait&&b.dataset.gesture===state.move);
 setButtons('#count button',b=>Number(b.textContent)===state.count);
}
function resize(){
 viewWidth=stage.clientWidth;viewHeight=stage.clientHeight;renderer.setSize(viewWidth,viewHeight,false);invalidate();
}
function defaultView(){
 state.yaw=state.mode==='actor'?32*Math.PI/180:0;
 state.pitch=state.mode==='table'?.59:state.mode==='actor'?.105:.137;
}
function mode(value){
 state.mode=value;
 if(value==='table'&&selected>=state.count)state.count=8;
 document.body.dataset.mode=value;
 state.move='Rest';state.paused=false;state.neutral=false;phase=.43;
 defaultView();text();resize();
}
function appearance(p){
 state.paint=p;document.body.dataset.paint=p;
 frame.style.filter=p==='gray'?'grayscale(1)':'none';
 for(const actor of actors)actor.traverse(o=>{
  if(o.isMesh)o.material=p==='shadow'?mono:p==='wire'?wire:o.original;
 });
 text();invalidate();
}
function setCamera(w,h,pitch,y){
 camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;
 camera.position.set(0,y+12*Math.sin(pitch),12*Math.cos(pitch));camera.lookAt(0,y,0);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function draw(){
 const {mode,move,pitch,yaw,count}=state,aspect=viewWidth/viewHeight;
 const roster=mode==='all',single=mode==='actor';
 const cols=window.innerWidth<=650?2:4,rows=8/cols,unit=Math.max(1.31*rows,.995*cols/aspect);
 let h=roster?unit:single?Math.max(1.23,1.25/aspect):Math.max(2.67,3.32/aspect);
 let w=h*aspect;
 setCamera(w,h,pitch,roster?0:single?.489:.425);
 table.visible=mode==='table';table.scale.setScalar([0,0,0,0,.839,.839,.925,1,1][count]);
 table.rotation.y=yaw;
 markers.forEach((m,i)=>{
   const angle=i*2*Math.PI/count;
   m.visible=i<count&&state.paint!=='shadow';
   m.position.set(.69*Math.sin(angle),.261,-.69*Math.cos(angle));
 });
 for(const [i,a] of actors.entries()){
  const sh=shadows[i];
  sh.visible=false;
  a.visible=roster||single&&selected===i||mode==='table'&&i<count;
  if(!a.visible)continue;
  a.rotation.set(0,0,0);
  if(roster||single){
   let x=0,y=0;
   if(roster){
    x=((i%cols)+.5-cols*.5)*w/cols;
    y=((rows*.5-.5-Math.floor(i/cols))*h/rows+.038-.469)/Math.cos(pitch);
   }
   a.position.set(x,y,0);
   a.rotation.y=yaw+(roster?positions[i]:0);
   const sample=roster&&move==='Rest'&&!state.neutral;
   pose(a,sample?poses[i]:move,sample?.49:phase,sample?tilt[i]:0,sample?glances[i]:0);
   sh.visible=state.paint!=='shadow'&&state.paint!=='wire';
   sh.position.set(x,y-.002,-.055);sh.quaternion.copy(camera.quaternion);sh.scale.set(1,1,1);
  }else{
   const phi=2*Math.PI*i/count-yaw;
   const radius=[0,0,0,0,1,1,1.08,1.15,1.15][count];
   a.position.set(Math.sin(phi)*radius,table.scale.y*.258-.28,-Math.cos(phi)*radius);
   a.rotation.y=-phi;
   const aim=Math.PI/2-((target-selected+count)%count)*Math.PI/count;
   pose(a,i===selected?move:'Rest',phase,tilt[i]*.52,i===selected?0:glances[i]*.7,aim);
   sh.visible=state.paint!=='wire';sh.position.set(a.position.x,a.position.y-.01,a.position.z);
   sh.rotation.x=-Math.PI/2;sh.scale.set(1.14,5.5,1);
  }
 }
 renderer.render(scene,camera);
}
function tick(now){
 request=0;
 const running=state.move!=='Rest'&&!state.paused;
 if(running){phase=(phase+Math.min((now-last)/1000,.07))%1;}
 last=now;draw();
 if(running)invalidate();
}
function invalidate(){if(!request)request=requestAnimationFrame(tick)}
for(const btn of all('[data-mode]'))btn.onclick=()=>mode(btn.dataset.mode);
$('#target').onchange=e=>{target=Number(e.target.value);phase=.5;invalidate()};
$('#portrait').onclick=()=>mode('all');
for(const btn of all('[data-paint]'))btn.onclick=()=>appearance(btn.dataset.paint);
for(const btn of all('#count button'))btn.onclick=()=>{
 state.count=Number(btn.textContent);selected=selected%state.count;text();invalidate();
};
for(const btn of all('[data-gesture]'))btn.onclick=()=>{
 state.neutral=true;state.move=btn.dataset.gesture;
 state.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;phase=.49;
 text();invalidate();
};
for(const btn of all('[data-yaw]'))btn.onclick=()=>{
 state.yaw=Number(btn.dataset.yaw)*Math.PI/180;state.pitch=0;text();invalidate();
};
$('#prev').onclick=()=>{selected=(selected+7)%8;text();invalidate()};
$('#next').onclick=()=>{selected=(selected+1)%8;text();invalidate()};
$('#hold').onclick=()=>{state.paused=!state.paused;text();invalidate()};
$('#reset').onclick=()=>{state.neutral=false;mode(state.mode);appearance('paint')};
let press=null;
frame.onpointerdown=e=>{
 press={x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch};
 frame.setPointerCapture(e.pointerId);
};
frame.onpointermove=e=>{
 if(!press)return;
 state.yaw=press.yaw+(e.clientX-press.x)*.009;
 if(state.mode==='actor')state.pitch=T.MathUtils.clamp(press.pitch+(e.clientY-press.y)*.005,-.38,.72);
 text();invalidate();
};
frame.onpointerup=e=>{
 if(!press)return;
 if(state.mode==='table'&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<6){
   const r=frame.getBoundingClientRect(),ray=new T.Raycaster();
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,-(e.clientY-r.top)*2/r.height+1),camera);
   const hit=ray.intersectObjects(actors.slice(0,state.count),true)[0];
   if(hit){
     let p=hit.object;while(p&&p.parent!==scene)p=p.parent;
     if(actors.includes(p)){
       selected=actors.indexOf(p);
       if(state.move==='Rest')state.move='Speak';
       state.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;phase=.5;text();invalidate();
     }
   }
 }
 press=null;
};
frame.onpointercancel=()=>{press=null};
frame.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();state.yaw+=(e.key==='ArrowLeft'?-1:1)*Math.PI/12;text();invalidate();
 }
};
new ResizeObserver(resize).observe(stage);
window.addEventListener('resize',resize);
mode('all');
