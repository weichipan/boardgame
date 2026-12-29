import * as T from 'three';
import {box,tube,group,thing,ink,print,sheet,shade,batch,tau} from './watch-tools.mjs';
import {cast,loft} from './birds.mjs';
export const Y=.69,player=4;
const radius=.935,chairRadius=1.22,ph=tau/8;
// Place settings, chairs and players all use the same angle from the window.
export const seatPlan=Array.from({length:8},(_,i)=>{
 const angle=(i-player)*ph;
 return [-Math.sin(angle)*chairRadius,Math.cos(angle)*chairRadius];
});
const bronze=0xbb7134,oak=0x5a2e25,inkBlue=0x112331,cream=0xffedbc;
export function arc(g,r,stroke,width){
 g.beginPath();g.arc(0,0,r,0,tau);g.lineWidth=width;g.strokeStyle=stroke;g.stroke();
}
function line(g,x,y,a,b,c,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function anchor(g,x,y,s,c){
 g.save();g.translate(x,y);g.scale(s,s);
 g.lineJoin='round';g.lineCap='round';
 g.translate(0,-31);arc(g,10,c,6);g.translate(0,31);
 line(g,0,-21,0,37,c,7);line(g,-20,-13,20,-13,c,6);
 g.beginPath();g.moveTo(-34,7);g.quadraticCurveTo(-36,24,0,39);g.quadraticCurveTo(36,24,34,7);g.lineWidth=7;g.strokeStyle=c;g.stroke();
 for(const d of [-1,1]){line(g,d*42,14,d*34,3,c,6);line(g,d*34,3,d*23,14,c,6)}
 g.restore();
}
function felt(){
 const t=ink(2048,2048,(g,w,h)=>{
   const field=g.createRadialGradient(w/2,h/2,10,w/2,h/2,1080);
   field.addColorStop(0,'#247674');field.addColorStop(.7,'#134e52');field.addColorStop(1,'#103844');
   g.fillStyle=field;g.fillRect(0,0,w,h);
   let seed=231;
   const rand=()=>((seed=16807*seed%2147483647)/2147483647);
   for(let i=0;i<65000;i++){
     g.fillStyle=i%2?'#16424a45':'#d7c8991c';
     g.fillRect(rand()*w,rand()*h,1+rand()*3,1);
   }
   g.translate(w/2,h/2);
   arc(g,993,'#d39952',5);arc(g,980,'#caab6c',1.8);arc(g,886,'#73a28a',2);
   for(let i=0;i<144;i++){
    line(g,0,975,0,i%6?961:943,i%6?'#bfac72':'#fed58e',i%6?2:4);
    g.rotate(tau/144);
   }
   for(let i=0;i<8;i++){
    g.save();g.rotate(ph/2+i*ph);
    line(g,0,682,0,858,'#7d9e82',2);
    g.translate(0,660);g.rotate(Math.PI/4);g.fillStyle='#a6bb91';g.fillRect(-6,-6,12,12);g.restore();
   }
   for(let i=0;i<16;i++){
    g.save();g.rotate(i*ph*.5);
    const end=i%2?212:i%4?296:370;
    for(const s of [-1,1]){
     g.beginPath();g.moveTo(0,0);g.lineTo(0,end);g.lineTo(49*s,114);g.closePath();
     g.fillStyle=s<0?'#145052':'#508c75';g.fill();
    }
    g.restore();
   }
   arc(g,241,'#b6b17b',3);arc(g,252,'#b6b17b',1);
   for(let i=0;i<64;i++){line(g,0,246,0,247+(i%4?7:17),'#cabc7a',2);g.rotate(tau/64)}
   for(let i=0;i<8;i++){g.save();g.rotate(i*ph+ph*.5);g.translate(0,326);arc(g,4,'#bfae70',5);g.restore()}
 });
 return print(t);
}
function pattern(player){
 return ink(384,512,(c,w,h)=>{
 const dark='#183648',white='#ffedbf',red='#cb3e24',brass='#f1b35d';
 c.fillStyle=player?white:dark;c.fillRect(0,0,w,h);
 c.lineWidth=7;c.strokeStyle=player?dark:brass;c.strokeRect(15,15,354,482);
 c.lineWidth=2;c.strokeRect(27,27,330,458);
 c.translate(192,256);
 if(player){
   c.fillStyle=dark;c.fillRect(-163,-226,326,90);
   c.fillStyle=white;c.font='900 47px "Microsoft YaHei",sans-serif';c.textAlign='center';c.fillText('夜 班 证',0,-164);
   c.translate(0,-7);arc(c,110,dark,5);arc(c,98,dark,1.5);anchor(c,0,0,1.8,dark);
   c.fillStyle=dark;c.font='bold 24px monospace';c.fillText('N I G H T   /   0 5',0,196);
   c.translate(92,97);c.rotate(-.23);arc(c,53,red,6);
   c.fillStyle=red;c.font='900 39px "Microsoft YaHei"';c.fillText('渡',0,14);
 }else{
  for(let i=0;i<5;i++){
    for(const s of [-1,1])for(const d of [-1,1]){
      line(c,s*108,d*(154+i*12),s*130,d*(132+i*12),brass,4)
    }
  }
  arc(c,114,brass,4);arc(c,101,brass,2);anchor(c,0,0,1.68,white);
  for(const d of [-1,1])for(let i=0;i<2;i++){
   c.save();c.translate(0,d*(163+i*17));c.beginPath();c.moveTo(-63,0);
   for(let j=0;j<3;j++){c.quadraticCurveTo(-42+j*42,-18,-21+j*42,0)}
   c.strokeStyle=brass;c.lineWidth=5;c.stroke();c.restore();
  }
 }
 });
}
let papers;
export function slip(p,owner=false){
 if(!papers)papers=[print(pattern(false)),print(pattern(true))];
 const g=group(p);
 box(g,cream,0,0,0,.119,.004,.159);
 sheet(g,papers[+owner],0,.0025,0,.118,.158).rotation.x=-Math.PI/2;
 return g;
}
function letter(base){
 const tex=ink(512,320,(c,w,h)=>{
 c.fillStyle='#fce0aa';c.fillRect(0,0,w,h);
 c.strokeStyle='#c18e54';c.lineWidth=3;c.strokeRect(10,10,492,300);
 for(const i of [0,512])line(c,i,320,256,120,'#c28c51',4);
 c.beginPath();c.moveTo(0,0);c.lineTo(256,189);c.lineTo(512,0);
 c.fillStyle='#ffefc3';c.fill();c.strokeStyle='#a8774f';c.lineWidth=5;c.stroke();
 });
 const g=group(base,.237,Y+.009,.17);g.rotation.y=-.32;
 shade(g,0,-.008,.01,.44,.3,.83);
 box(g,0xd4a367,0,0,0,.228,.011,.142);
 sheet(g,print(tex),0,.006,0,.228,.142).rotation.x=-Math.PI/2;
 tube(g,0xa02916,0,.013,.003,.031,.034,.016,10);
 tube(g,0xe84c2a,0,.023,.003,.024,.024,.007,10);
 for(const x of [-.007,.007])box(g,0xa72e15,x,.027,.003,.008,.004,.022).rotation.y=-.22;
}
const gold=new T.MeshStandardMaterial({color:0xffba36,roughness:.33,metalness:.35});
function bell(p){
 const g=group(p,0,Y+.001,0);
 shade(g,0,0,.015,.545,.46,.88);
 tube(g,inkBlue,0,.016,0,.139,.147,.032,16);
 tube(g,bronze,0,.036,0,.137,.139,.013,16);
 tube(g,0x472525,0,.051,0,.115,.132,.019,16);
 thing(g,loft([[.066,.116,.116],[.073,.123,.123],[.084,.103,.103],[.136,.085,.085],[.158,.057,.057],[.164,.027,.027]],18,1),gold);
 const cap=group(g,0,.164);
 tube(cap,bronze,0,.02,0,.013,.016,.052,10);
 tube(cap,gold,0,.046,0,.039,.036,.013,12);
 tube(cap,gold,0,.055,0,.029,.039,.006,12);
 return {bell:g,cap};
}
export function tableSet(scene){
 const p=group(scene);
 function disc(c,y,h,r){
  return tube(p,c,0,y,0,r*radius,r*radius,h,64);
 }
 disc(oak,Y-.087,.158,1.012);
 disc(oak,.276,.56,.314);
 disc(inkBlue,.079,.133,.478);
 disc(bronze,.129,.045,.485);
 shade(p,0,.001,0,3.26,3.26,.92);
 disc(0x3e2321,Y-.025,.029,1.024);
 disc(bronze,Y-.028,.011,1.026);
 disc(0x97543b,Y-.015,.025,1.016);
 disc(0xc58c52,Y-.008,.015,.939);
 const face=thing(p,new T.CircleGeometry(radius*.93,64),felt(),0,Y,0);
 face.rotation.x=-Math.PI*.5;
 for(let i=0;i<40;i++){
    const a=i*tau/40;
    tube(p,i%5?bronze:0xffcc76,.972*radius*Math.sin(a),Y,.972*radius*Math.cos(a),.011,.014,.006,8);
 }
 for(const [i,[x,z]] of seatPlan.entries()){
   const r=.758*radius/chairRadius;
   const setting=group(p,x*r,Y+.001,z*r);
   setting.rotation.y=Math.atan2(-x,-z);
   const g=group(setting,.088,0,0);
   shade(g,0,0,0,.29,.236,.67);
   tube(g,inkBlue,0,.009,0,.08,.087,.018,10);
   tube(g,cast[i][2],0,.022,0,.068,.071,.019,10);
   const num=ink(128,128,c=>{
    c.textAlign='center';c.fillStyle='#fff4c8';c.font='bold 86px Consolas,monospace';
    c.fillText(String(i+1),64,90);
   });
   const n=sheet(g,print(num,{transparent:true}),0,.032,0,.10,.10);n.rotation.x=-Math.PI/2;
   if(i===player)n.rotateZ(Math.PI);
   if(i!==player){
     const cards=group(setting,-.088,.009,-.007);
     cards.rotation.y=[-.18,.09,.08,.27,0,-.06,.04,-.17][i];
     shade(cards,0,-.008,0,.26,.26,.77);
     slip(cards);
   }
 }
 for(let i=0;i<4;i++){
   const c=slip(p);c.position.set(-.302+i*.005,Y+.004+.006*i,.042);
   c.rotation.y=.21+i*.092;
 }
 shade(p,-.28,Y+.001,.058,.33,.36,.75);letter(p);
 batch(p);
 return bell(scene);
}
