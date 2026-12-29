import * as T from "three";

// Each entry changes one feather profile, one badge and the coat dye.
// No field is linked to a player's private team, vote or role.
export const cast = [
  ["一撇","sweep",0xe24a32,"一根向左倒的长羽","眼睛一高一低，脸侧两道引号朝着嘴尖。"],
  ["燕尾","fork",0x26aa91,"两根分开的尖羽","脸窄，喙长。胸前的 V 形是头顶的缩影。"],
  ["平头","flat",0xf2bb26,"像一把小刷子的平顶","头最宽，喙像一把小铲子，眼睛只有一条缝。"],
  ["卷毛","curl",0x9672d2,"一根卷回来的羽毛","短喙配圆眼，头顶的空洞从背后也看得到。"],
  ["大扇","fan",0x307ed6,"从同一点散开的扇形羽","宽脸配细喙，扇形外沿留着三道深缺口。"],
  ["锯齿","saw",0xf27b28,"向后掠的锯齿边","短粗的喙和闪电形胸标，都有折角。"],
  ["弯钩","hook",0xe35f8e,"一根向侧面垂下的弯羽","羽尖和头顶之间留着空隙，和卷毛的闭环区分。"],
  ["三根","reeds",0xa9bf32,"三根长短不一的窄羽","脸细，嘴最长，胸口也竖着三道杠。"]
];
// Small proportion changes, same vertices, attachment points and actions.
// [head width, head height, beak width, beak length, left eye, right eye]
const profiles=[
 [1,1,1,1,1,.81],[.92,1.05,.88,1.13,1.05,1.05],[1.12,.9,1.24,.82,.69,.69],
 [.96,.98,.89,.78,1.24,1.24],[1.08,.97,.86,1.08,.86,1.08],[1,.94,1.12,.8,.95,.95],
 [1.02,.97,.94,.97,1.11,.88],[.89,1.04,.91,1.22,.78,.78]
];
const ink=0x17263a, black=0x0b1321, cream=0xfff5ce, bill=0xffae19, rust=0xe46614;
const crests = [
 [[-.105,-.06],[-.19,.05],[-.48,.38],[-.27,.37],[-.035,.29],[.085,.14],[.11,-.06]],
 [[-.13,-.045],[-.33,.29],[-.31,.37],[-.11,.30],[0,.075],[.13,.33],[.34,.4],[.18,-.045]],
 [[-.21,-.05],[-.33,.26],[-.17,.26],[-.115,.14],[-.118,.26],[.11,.26],[.155,.16],[.17,.26],[.34,.26],[.24,-.05]],
 [[-.09,-.04],[-.19,.13],[-.175,.30],[-.05,.435],[.153,.439],[.285,.34],[.30,.203],[.208,.106],[.092,.112],[.048,.192],[.16,.199],[.172,.275],[.087,.319],[-.021,.29],[-.054,.20],[.118,-.04]],
 [[-.138,-.05],[-.40,.18],[-.33,.31],[-.175,.16],[-.23,.388],[-.08,.44],[-.012,.196],[.055,.44],[.236,.39],[.177,.16],[.33,.31],[.40,.18],[.138,-.05]],
 [[-.255,-.055],[-.225,.175],[.03,.43],[.035,.25],[.32,.365],[.21,.19],[.56,.21],[.22,-.055]],
 [[-.135,-.035],[-.13,.24],[-.01,.4],[.23,.42],[.385,.324],[.42,.10],[.34,.03],[.26,.175],[.14,.222],[.047,.136],[.044,-.035]],
 [[-.133,-.04],[-.224,.288],[-.122,.327],[-.065,.105],[-.078,.49],[.056,.49],[.05,.108],[.196,.365],[.28,.318],[.127,-.04]]
];
const badges = [
 [[-.107,-.08],[.025,.098],[.109,.098],[-.018,-.08]],
 [[-.12,.08],[-.05,.08],[0,-.005],[.05,.08],[.12,.08],[.024,-.093],[-.024,-.093]],
 [[-.115,.048],[.115,.048],[.115,-.045],[-.115,-.045]],
 [[-.095,.012],[-.052,.086],[.05,.086],[.096,.012],[.05,-.082],[-.05,-.082]],
 [[0,.106],[-.116,-.079],[.116,-.079]],
 [[.012,.111],[-.11,-.013],[-.014,-.013],[-.05,-.12],[.106,.024],[.019,.024],[.065,.111]],
 [[-.103,.064],[-.034,.064],[-.034,-.026],[.044,-.026],[.044,.10],[.115,.10],[.115,-.051],[.062,-.091],[-.057,-.091],[-.103,-.035]],
 [[-.119,-.069],[-.119,.065],[-.058,.065],[-.058,-.021],[-.031,-.021],[-.031,.105],[.033,.105],[.033,-.021],[.06,-.021],[.06,.065],[.12,.065],[.12,-.069]]
];
const group=(name,parent,x=0,y=0,z=0)=>{
 const o=new T.Group();o.name=name;o.position.set(x,y,z);parent?.add(o);return o;
};
const mesh=(p,name,g,m,x=0,y=0,z=0)=>{
 const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);p.add(o);return o;
};
function faceted(pts){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
 g.computeVertexNormals();
 return g;
}
function sgnPow(x,p){return Math.sign(x)*Math.pow(Math.abs(x),p)}
// Cross-sections [height, radiusX, radiusZ, offsetZ, offsetX]. Y up, beak points to +Z.
export function loft(rows,n=12,p=.78){
 const vertices=[];
 const rings=rows.map(([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
   const a=(i+.5)*Math.PI*2/n;
   return [x+w*sgnPow(Math.sin(a),p),y,z+d*sgnPow(Math.cos(a),p)];
 }));
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){
   const a=rings[r],b=rings[r+1],k=(i+1)%n;
   vertices.push(a[i],a[k],b[k],a[i],b[k],b[i]);
 }
 for(let i=1;i<n-1;i++){
   const top=rings.at(-1);
   vertices.push(rings[0][0],rings[0][i+1],rings[0][i],top[0],top[i],top[i+1]);
 }
 return faceted(vertices);
}
function panel(outline,thickness){
 const p=outline.map(([x,y])=>new T.Vector2(x,y));
 if(T.ShapeUtils.isClockWise(p)) p.reverse();
 const front=p.map(({x,y})=>[x,y,thickness*.5]), back=p.map(({x,y})=>[x,y,-thickness*.5]);
 const tris=[];
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(p,[]))tris.push(front[a],front[b],front[c],back[c],back[b],back[a]);
 for(let i=0;i<p.length;i++){
   const k=(i+1)%p.length;
   tris.push(back[i],back[k],front[k],back[i],front[k],front[i]);
 }
 return faceted(tris);
}
function ellipse(rx,ry,n=18){
 return Array.from({length:n},(_,i)=>[rx*Math.cos(i*2*Math.PI/n),ry*Math.sin(i*2*Math.PI/n)]);
}
// Vary the rake and thickness so the side views also read differently.
function plumeProfile(i){
 const thickness=[.17,.158,.214,.163,.143,.197,.145,.132][i];
 const g=panel(crests[i],thickness);
 const p=g.attributes.position;
 for(let k=0;k<p.count;k++){
   const y=p.getY(k);
   p.setZ(k,p.getZ(k)-y*[.82,.21,.48,.31,.52,.61,.18,.18][i]);
 }
 g.computeVertexNormals();
 return g;
}
function beak(upper){
 // Octagonal cross sections along the length. Flat lips meet at the jaw pivot.
 const rows=upper?[[0,.305,.137],[.235,.272,.119],[.498,.141,.066],[.631,.029,.022]]
                 :[[.004,.274,.076],[.234,.246,.102],[.465,.137,.062],[.589,.033,.017]];
 const rings=rows.map(([z,w,h])=>[[-w,0,z],[-w*.8,h*.72,z],[0,h,z],[w*.8,h*.72,z],[w,0,z]]);
 const pts=[];
 for(let r=0;r<rings.length-1;r++){
   const a=rings[r],b=rings[r+1];
   for(let j=0;j<5;j++){
     const k=(j+1)%5;
     pts.push(a[j],b[j],b[k],a[j],b[k],a[k]);
   }
 }
 for(let j=1;j<4;j++){
   const t=rings.at(-1);
   pts.push(rings[0][0],rings[0][j],rings[0][j+1],t[0],t[j+1],t[j]);
 }
 const g=faceted(upper?pts:pts.map(([x,y,z])=>[-x,-y,z]));
 return g;
}
export function makeBird(i){
 const [label,key,color]=cast[i];
 const mats=new Map();
 function mat(c,name){
   if(!mats.has(c)){
    const m=new T.MeshStandardMaterial({roughness:.96,metalness:0,color:c});
    m.name=name;mats.set(c,m);
   }
   return mats.get(c);
 }
 const blue=mat(ink,'Ink'), shadow=mat(black,'Charcoal'), ivory=mat(cream,'Sailcloth'),
       yellow=mat(bill,'Ochre'), orange=mat(rust,'Boots'), cloth=mat(color,'Oilskin');
 const root=group('Witness_'+key),body=group('Chest',root,0,.18);
 mesh(body,'Raincoat',loft([[-.006,.395,.339],[.048,.456,.372],[.245,.446,.362],[.52,.378,.31],[.625,.274,.228]],12,.8),cloth);
 mesh(body,'Hem',loft([[.036,.454,.372],[.063,.462,.378]],12,.8),blue);
 mesh(body,'Collar',loft([[.43,.35,.325],[.494,.505,.447],[.601,.566,.49],[.62,.537,.452]],12,.78),cloth);
 mesh(body,'CollarPiping',loft([[.57,.556,.485],[.602,.573,.496]],12,.78),ivory);
 mesh(body,'Mark',panel(badges[i],.02),ivory,0,.275,.359).rotation.x=-.13;
 const head=group('Head',body,0,.67,.015);
 const [width,height,bw,bl,lidL,lidR]=profiles[i];
 head.scale.set(width,height,1);
 mesh(head,'Crown',loft([[-.08,.365,.32],[.035,.534,.44],[.227,.581,.497],[.543,.551,.486,-.025],[.702,.456,.406,-.06],[.8,.265,.283,-.083]],14,.74),blue);
 const tuft=group('Plume',head,0,.79,-.068);
 mesh(tuft,'Crest_'+key,plumeProfile(i),cloth).rotation.y=[-.4,.32,-.24,.25,-.25,.39,-.3,.34][i];
 const jaw=group('Jaw',head,0,.208,.368);
 mesh(jaw,'LowerBill',beak(false),orange).scale.set(bw,1,bl);
 mesh(head,'UpperBill',beak(true),yellow,0,.229,.363).scale.set(bw,1,bl);
 mesh(head,'Mouth',panel([[-.245,0],[-.207,-.074],[0,-.105],[.207,-.074],[.245,0]],.039),shadow,0,.228,.475);
 for(const side of [-1,1]){
   const tag=side===-1?'L':'R';
   const socket=group('Socket_'+tag,head,side*.205,.45,.454);
   socket.scale.y=side===-1?lidL:lidR;
   const eye=group('Eye_'+tag,socket);
   eye.rotation.y=side*.22;
   const shape=[[-.157,.046],[-.154,-.022],[-.128,-.086],[-.079,-.129],[-.011,-.145],[.067,-.135],[.127,-.085],[.153,-.021],[.156,.046]];
   mesh(eye,'Sclera_'+tag,panel(shape,.087),ivory,0,0,-.0245);
   mesh(eye,'Pupil_'+tag,panel(ellipse(.043,.059,14),.016),shadow,-side*.028,-.032,.028);
   // Two quotation marks on each cheek. The same geometry and tint on both teams.
   const cheek=group('Quotes_'+tag,head,side*.543,.281,.161);
   cheek.rotation.y=side*1.415;
   cheek.rotation.x=-.115;
   for(let j=0;j<2;j++){
    const mark=mesh(cheek,'Quote_'+tag+j,panel([[-.031,.058],[.029,.058],[.027,.001],[-.027,-.056]],.035),ivory,(j-.5)*.087,0,0);
    mark.rotation.z=side*.18;
   }
   const wing=group('Wing_'+tag,body,side*.388,.502,.003);
   mesh(wing,'Sleeve_'+tag,loft([[-.29,.125,.179,.042,side*.111],[-.07,.148,.206,.005,side*.06],[.045,.1,.14,0,side*.024]],8,.72),cloth);
   mesh(wing,'Cuff_'+tag,loft([[-.31,.139,.19,.047,side*.113],[-.249,.144,.195,.039,side*.104]],8,.72),ivory);
   mesh(wing,'Pinion_'+tag,loft([[-.544,.033,.055,.148,side*.119],[-.427,.094,.153,.112,side*.134],[-.302,.114,.17,.047,side*.115],[-.257,.109,.155,.031,side*.1]],8,.85),blue);
   const foot=group('Foot_'+tag,root,side*.208,0,.034);
   foot.rotation.y=side*.17;
   mesh(foot,'Leg_'+tag,loft([[.05,.063,.062],[.255,.063,.062]],8),orange);
   mesh(foot,'Web_'+tag,panel([[-.069,.096],[-.166,-.217],[-.074,-.177],[0,-.263],[.076,-.179],[.171,-.214],[.071,.097]],.061),orange,0,.031).rotation.x=-Math.PI*.5;
 }
 // Uniform scaling keeps the same hinge clearances in the exported models.
 root.scale.setScalar(.46);
 return root;
}
export function countTris(o){
 let n=0;o.traverse(v=>{if(v.isMesh)n+=(v.geometry.index||v.geometry.attributes.position).count/3;});return n;
}
