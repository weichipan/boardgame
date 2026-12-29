// The bell is a single struck object. Sound is only created on a user gesture.
let sound;
function chime(){
 if(!window.AudioContext)return;
 sound??=new AudioContext();
 if(sound.state==='suspended')sound.resume().catch(()=>{});
 const t=sound.currentTime;
 for(const [hz,gain,tail] of [[1148,.047,.88],[2352,.022,.46],[3771,.011,.26],[5105,.005,.13]]){
  const partial=sound.createOscillator(),envelope=sound.createGain();
  partial.frequency.value=hz;
  envelope.gain.setValueAtTime(0,t);
  envelope.gain.linearRampToValueAtTime(gain,t+.004);
  envelope.gain.exponentialRampToValueAtTime(.00001,t+tail);
  partial.connect(envelope).connect(sound.destination);
  partial.start(t);partial.stop(t+tail+.02);
 }
}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const $=id=>document.getElementById(id);
export function controls({canvas,state,eye,render,pick,seatPlan,cast,player}){
 const home={...state},hint=$('hint');
 let dest={...home},motion=null,action=null,frame=0,timer,drag=null,hover=null;
 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const ui=()=>{
  $('wide').setAttribute('aria-pressed',String(!!dest.wide));
  $('near').setAttribute('aria-pressed',String(!dest.wide));
  $('card').setAttribute('aria-pressed',String(!!dest.lift));
 };
 function say(text='',duration=0){
   clearTimeout(timer);hint.textContent=text;
   if(duration)timer=setTimeout(()=>say(),duration);
 }
 const label=i=>String(i+1).padStart(2,'0')+'　'+cast[i][0];
 function bearing(i){
  const [x,z]=seatPlan[i];
  return Math.atan2(x-eye.x,eye.z-z);
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 function draw(now){
   frame=0;
   if(motion){
    const t=clamp((now-motion.start)/motion.ms,0,1),ease=t*t*(3-2*t);
    for(const key in dest)state[key]=motion.from[key]+(dest[key]-motion.from[key])*ease;
    if(t===1)motion=null;
   }
   if(action&&now-action.start>2260)action=null;
   if(action)render(action.who,Math.max(0,now-action.start));
   else render();
   if(action||motion)request();
 }
 function move(where,ms=305){
  dest={...dest,...where};
  dest.yaw=clamp(dest.yaw,-1.48,1.48);dest.pitch=clamp(dest.pitch,-.238,.61);
  if(ms===0||smallMotion.matches){
   motion=null;Object.assign(state,dest);
  }else motion={start:performance.now(),ms,from:{...state}};
  ui();request();
 }
 function cancel(){action=null;hover=null;say()}
 function reset(){cancel();move(home,370)}
 function glance(direction){
   cancel();
   const id=(player-direction+seatPlan.length)%seatPlan.length;
   move({...home,yaw:bearing(id),pitch:.105},365);
   say((direction<0?'左邻　':'右邻　')+label(id),1500);
 }
 function lens(wide){
   cancel();
   const pitch=dest.pitch===home.pitch||dest.pitch===.103?(wide?home.pitch:.103):dest.pitch;
   move(dest.lift?{...home,wide}:{wide,pitch});
 }
 function activate(id){
  if(id===null){if(dest.lift)reset();return}
  cancel();
  if(id==='card'||id===player){
   move(dest.lift?home:{wide:0,yaw:-.225,pitch:.245,lift:1},410);
   if(dest.lift)say('05 大扇　·　再次点击夜班证收起',2400);
   return;
  }
  if(id==='bell'){
   move(home);action={start:performance.now(),who:id};
   say('七位同事都在看你',2000);
   chime();return;
  }
  move({yaw:bearing(id),pitch:.103,wide:Math.abs(id-player)===1?1:0,lift:0},385);
  say(label(id)+'　·　发言中',2130);
  action={start:performance.now()+205,who:id};
 }
 function hide(){document.body.classList.toggle('clean');canvas.focus({preventScroll:true})}
 async function fullscreen(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  }catch{say('当前浏览器未能切换全屏',2100)}
 }
 $('screen').hidden=!document.fullscreenEnabled;
 document.addEventListener('fullscreenchange',()=>{
  const msg=document.fullscreenElement?'退出全屏':'全屏';
  $('screen').title=msg+' (F)';$('screen').setAttribute('aria-label',msg);
 });
 for(const [k,fn] of Object.entries({wide:()=>lens(1),near:()=>lens(0),home:reset,left:()=>glance(-1),right:()=>glance(1),
   card:()=>activate('card'),screen:fullscreen,hide})){
   $(k).addEventListener('click',()=>{fn();canvas.focus({preventScroll:true})});
 }
 const hintTimer=setTimeout(()=>{if(hint.querySelector('span'))say()},7000);
 canvas.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   clearTimeout(hintTimer);
   canvas.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,yaw:state.yaw,pitch:state.pitch,moved:false};
   canvas.style.cursor='grabbing';
 });
 function hoverAt(x,y){
   const id=pick(x,y);
   canvas.style.cursor=id===null?'grab':'pointer';
   if(action||hover===id)return;
   hover=id;
   if(id===null)say();
   else if(id==='bell')say('按铃　·　让大家看向你');
   else if(id==='card')say(dest.lift?'收起夜班证':'查看夜班证');
   else say(label(id)+'　·　点击看发言动作');
 }
 canvas.addEventListener('pointermove',e=>{
   if(!e.isPrimary)return;
   if(!drag){
    if(!motion&&e.pointerType==='mouse')hoverAt(e.clientX,e.clientY);
    return;
   }
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   if(!drag.moved){cancel();drag.moved=true}
   move({yaw:drag.yaw-dx*2.13/Math.max(590,innerWidth),pitch:drag.pitch-dy*1.15/Math.max(480,innerHeight),lift:0},0);
 });
 canvas.addEventListener('pointerup',e=>{
   if(!e.isPrimary||!drag)return;
   const wasClick=!drag.moved;drag=null;
   canvas.style.cursor='grab';
   if(wasClick)activate(pick(e.clientX,e.clientY));
 });
 canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.style.cursor='grab'});
 canvas.addEventListener('dblclick',()=>{if(document.body.classList.contains('clean'))hide();reset()});
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();
   if(e.deltaY&&Number(e.deltaY>0)!==dest.wide)lens(e.deltaY>0?1:0);
 },{passive:false});
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
   const key=e.key.toLowerCase();
   const arrows={arrowleft:[-.17,0],arrowright:[.17,0],arrowup:[0,-.086],arrowdown:[0,.086]};
   if(Object.hasOwn(arrows,key)){
    const [x,y]=arrows[key];cancel();move({yaw:dest.yaw+x,pitch:dest.pitch+y,lift:0},116);
   }else if(e.repeat)return;
   else if(/^[1-8]$/.test(key))activate(+key-1);
   else if(key===' '||key==='escape'||key==='home')reset();
   else if(key==='q'||key==='e')glance(key==='q'?-1:1);
   else if(key==='c')activate('card');
   else if(key==='h')hide();
   else if(key==='b')activate('bell');
   else if(key==='f'&&!$('screen').hidden)fullscreen();
   else return;
   e.preventDefault();
 });
 if(location.hash==='#clean')hide();
 ui();
}
