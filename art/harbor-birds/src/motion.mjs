import * as T from 'three';

// Times are local to the clip. These inputs describe public gestures only.
export const gestures=['Speak','Doubt','Point','Deny'];
const animated=['Head','Plume','Jaw','Wing_L','Wing_R','Eye_L','Eye_R','Pupil_L','Pupil_R'];
const cache=new WeakMap();
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const env=t=>smooth(t/.22)*smooth((1-t)/.26);
function bones(bird){
 if(!cache.has(bird))cache.set(bird,Object.fromEntries(animated.map(n=>[n,bird.getObjectByName(n)])));
 return cache.get(bird);
}
export function pose(bird,action='Rest',t=0,lean=0,gaze=0,aim=null){
 const b=bones(bird);
 const k=env(t), pulse=Math.sin(t*Math.PI*2);
 const talk=action==='Speak'?k:0, doubt=action==='Doubt'?k:0, point=action==='Point'?k:0, deny=action==='Deny'?k:0;
 const voice=talk*(.53-.36*Math.cos(6*Math.PI*t)+.1*Math.sin(12*Math.PI*t));
 const angle=aim??.69;
 const look=.064*doubt+(aim===null?.056*point:0)+gaze;
 b.Head.rotation.set(-.067*voice-.045*doubt+.045*point, -.275*doubt+angle*point+deny*.405*Math.sin(t*4*Math.PI),-.13*doubt+.055*point+.051*voice+lean,'YXZ');
 b.Jaw.rotation.x=.41*voice+.06*point+.08*deny;
 b.Plume.rotation.set(-.13*voice+.09*point,0,.13*deny*pulse+.14*doubt-.07*point+.055*voice);
 for(const s of [-1,1]){
   const id=s<0?'L':'R',eye=b['Eye_'+id],pupil=b['Pupil_'+id];
   eye.scale.y=1+.14*voice-.32*doubt*(s===1?1:.21)-.1*point;
   eye.rotation.z=s*(-.122*point+.11*deny-.12*doubt);
   pupil.position.x=T.MathUtils.clamp(-s*.019+look,-.082,.082);
   pupil.position.y=-.033+.007*talk+.007*deny;
   const wing=b['Wing_'+id],left=s===-1,indicate=angle<0?left:!left;
   const forward=.025+(left?.21:1.65)*doubt+(indicate?.13:.12)*point+(left?.83:.5)*talk+.25*deny;
   const out=.04+(left?.12:-.055)*doubt+(indicate?1.43:.18)*point+(left?.24:.51)*talk+1.62*deny;
   wing.rotation.set(-forward,0,s*out,'ZXY');
   if(indicate && point>0){
     wing.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s*(Math.abs(angle)-1.38)*point));
   }
 }
}
// Rigid node animations survive import without drivers, shape keys, textures or an armature.
export function clipsFor(bird){
 const nodes=bones(bird);
 const clips=gestures.map(name=>{
   const tracks=[], frames=32,times=Array.from({length:frames+1},(_,i)=>i/frames);
   const fields=animated.map(n=>[n,n.startsWith('Pupil')?'position':'quaternion']);
   fields.push(['Eye_L','scale'],['Eye_R','scale']);
   const samples=fields.map(()=>[]);
   times.forEach(t=>{
     pose(bird,name,t);
     fields.forEach(([n,prop],i)=>samples[i].push(...nodes[n][prop].toArray()));
   });
   fields.forEach(([n,prop],i)=>{
    const size=prop==='quaternion'?4:3,data=samples[i];
    if(data.every((v,j)=>Math.abs(v-data[j%size])<1e-7))return;
    const Track=prop==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
    tracks.push(new Track(n+'.'+prop,times,data));
   });
   return new T.AnimationClip(name,1,tracks).optimize();
 });
 pose(bird);return clips;
}
