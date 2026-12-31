(() => {
'use strict';
const {create, moves, play, cards, fields, known, backup} = Harbor;
const $ = id => document.getElementById(id);
const unique = list => [...new Set(list)];
const no = i => String(i).padStart(2,'0');
const icons={
  new:'M3 11a9 9 0 1 1 2.5 7M3 4v7h7',
  help:'M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21',
  next:'m9 5 7 7-7 7', undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',redo:'M15 5l6 6-6 6m5 6H10q-7 0-7 8',
  play:'M6 4v16l13-8Z',stop:'M8 5v14M16 5v14',step:'M4 5v14l11-7ZM19 5v14',
  close:'m6 6 12 12M6 18 18 6',
  hand:'M8 5h12v16H8zM5 17l-3-13 9-2',round:'M9 17V8q0-4 3-6 3 2 3 6v9M8 17h8v4H8zM9 9h6',
  know:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  aim:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M2 12h5m10 0h5M12 2v5m0 10v5m0-10h.1',
  shift:'m3 7 4-4M3 7l4 4M3 7h18m0 10-4-4m4 4-4 4m4-4H3',
  shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 12l3 3 5-6',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  seize:'M3 6h18v13H3zM3 6l9 7 9-7',
  ear:'M5 10a7 7 0 1 1 12 5q-2 2-3 5-4 4-7 0M9 10a3 3 0 1 1 5 2l-3 3',
  shield2:'M8 21v-5a4 4 0 0 1 8 0v5M15 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 15h4m12 0h4M3 13l2 2-2 2m18-4-2 2 2 2',
  fast:'m3 6 9 6-9 6zm9 0 9 6-9 6z',
  stopgun:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12',
  code:'M3 4h18v13H9l-5 4v-4H3ZM7 10h1m4 0h1m4 0h1',
  pass:'M5 12h14m-6-6 6 6-6 6'
};
const glyphs={探听:'ear',透光镜:'search',对暗号:'code',改址:'shift',缴枪:'stopgun',护送:'shield',挡板:'shield',顶包:'shield2',抄送:'hand',抢先:'fast'};
const icon=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const bird='<svg aria-hidden="true" class="bird" viewBox="-32 -34 64 58"><use href="#bird"/></svg>';
const letter='<svg aria-hidden="true" class="letter" viewBox="0 0 80 53"><use href="#letter"/></svg>';
const btn=(cmd,label,cls='btn',disabled=false,tip='')=>'<button data-do="'+cmd+'" class="'+cls+'"'+(disabled?' disabled':'')+(tip?' title="'+tip+'" aria-label="'+tip+'"':'')+'>'+label+'</button>';
const option=(val,text,active)=>'<option value="'+val+'"'+(active?' selected':'')+'>'+text+'</option>';
const select=(name,label,data,val,cls='')=>'<select id="'+name+'" class="'+cls+'" aria-label="'+label+'">'+data.map(([v,t])=>option(v,t,v===val)).join('')+'</select>';
const bar=content=>'<div class="bar">'+content+'</div>';
const label=text=>'<span class="label">'+text+'</span>';
const choices=content=>'<div class="choices">'+content+'</div>';
const choice=(cmd,text,on)=>btn(cmd,text,'choice'+(on?' chosen':''));
const team=t=>t==='红'?'r':t==='蓝'?'b':'';
const title=(t,desc='')=>'<h2>'+t+'</h2>'+(desc?'<p class="help">'+desc+'</p>':'');
const num=i=>i?i+' 号':'待定';
const modes=[4,5,6,7,8].map(i=>[i,i+' 人桌']);
const storage='harbor-v12-play-v1';
let s, journal=[], cursor=0, view=0, speed=1200, running=false, timer, newCount, saved=true;
let draft = {}, legal=[], viewer, seats;
const modal = $('modal');
const autoSeat=()=>view>0 && s.actor!==view && !s.winner;
const visibleLog=()=>s.log.filter(e=>!e.viewer || !viewer || e.viewer===viewer);
const last=xs=>xs[xs.length-1];
function restart(n,seed) {
  pause();
  if(view>n) view=0;
  s=create(n,seed);
  journal=[]; cursor=0; draft={};
}
function demo() {
  view=0;
  restart(6,11);
}
function persist() {
  try{localStorage.setItem(storage,JSON.stringify({n:s.n,seed:s.seed,journal,cursor,view,speed}));}
  catch { saved=false; }
}
function rebuild(n=s.n,seed=s.seed) {
  s=create(n,seed);
  for (const m of journal.slice(0,cursor)) play(s,m);
  draft={};
}
function resume() {
  const data=JSON.parse(localStorage.getItem(storage));
  if (!data) return demo();
  journal=data.journal;cursor=data.cursor;
  if (!Array.isArray(journal)||cursor<0||cursor>journal.length||journal.length>500) throw Error();
  view=Number(data.view)||0; speed=Number(data.speed)||1200;
  rebuild(data.n,data.seed);
}
function pause(){ clearTimeout(timer); running=false; }
function schedule() {
  clearTimeout(timer);
  if(s.winner || (view>0 && !autoSeat())) running=false;
  if(running) timer=setTimeout(()=>step(HarborBot.choose(s,legal),false),speed);
}
function step(m,manual=true) {
  if(!m) return;
  const previous=s.actor;
  play(s,m);
  journal.splice(cursor,journal.length-cursor,{...m});
  cursor++; draft={};
  if(manual && autoSeat()) running=true;
  schedule();
  render();
  if (view===-1 && previous!==s.actor && !running && !s.winner) {
    const intel=s.log.filter(e=>e.step===s.step && previous===e.viewer &&
      !e.text.includes('放弃响应') && !e.text.includes('写入备址'));
    if(intel.length) show(num(previous)+' 的私密情报',entries(intel)+bar(btn('close','继续到 '+num(s.actor),'btn dark')));
  }
}
const nameOf=(i,who=viewer)=>{
  const k=known(s,who,i);
  return (k.team?k.team+'方':'未知')+' · '+(k.job||'未知');
};
const response=()=>['copy','defend','first','guard'].includes(s.phase);
function toolbar() {
  $('tools').innerHTML= select('count','选择人数',modes,s.n)+btn('new',icon('new')+'新一局','btn')
    +btn('help',icon('help')+'<span class="wide">玩法与牌库</span><span class="phone">玩法</span>','plain');
  const stage = ['declare','write','delegate','seal'].includes(s.phase)?0:
    ['first','defend','fire','reveal'].includes(s.phase)?2:['deliver','end'].includes(s.phase)?3:1;
  const route=['写地址','行动','开火',s.winner?'判胜':'送达'].map((t,i)=>'<span class="'+(i===stage?'here':'')+'">'+t+'</span>').join(icon('next'));
  $('status').innerHTML='<div class="phases"><b class="leg">第 '+s.leg+' 程</b>'+route+'</div>'+
    select('view','操作视角',[[0,'全知 · 操作全桌'],[-1,'跟随行动玩家'],...seats.map(i=>[i,'只玩 '+i+' 号'])],view);
  $('controls').innerHTML=btn('undo',icon('undo'),'iconOnly',!cursor,'撤回上一步')+btn('redo',icon('redo'),'iconOnly',cursor===journal.length,'重做下一步')+
    '<span class="spacer"></span>'+(s.winner?btn('restart','同局重试','btn dark'):
    select('speed','自动推演速度',[[2400,'慢速'],[1200,'正常'],[450,'快速']],speed,'speed')+
    btn('step',icon('step')+'模拟一步','btn',running)+
    btn('run',icon(running?'stop':'play')+(running?'暂停推演':view>0?(autoSeat()?'到我行动':'代走此步'):'自动推演'),'btn dark'));
  $('serial').textContent='局号 '+s.seed+' · 第 '+cursor+' 步';
  if(!saved) document.querySelector('footer span').textContent='当前进度仅保留在本页';
}
const stageClosed=()=>['defend','first','reveal','fire','deliver'].includes(s.phase);
function board() {
  const addr=backup(s,viewer), redirected=s.main && s.ps[s.main].hit;
  const mode=s.formal===null?(s.leg===1?'普通递信':s.leg===3?'正式交信':'准备写信'):s.formal?'正式交信':'普通递信';
  let stage='<div class="rim"></div>', lines='';
  const point=i=>{const t=2*Math.PI*(i-1)/s.n;return [50+38.3*Math.sin(t),50-36.6*Math.cos(t)]};
  function arrow(i,j,color) {
    const [ax,ay]=point(i),[bx,by]=point(j),x=(bx-ax)*7.5,y=(by-ay)*5;
    const cut=Math.min(.41, 1/Math.max(Math.abs(x)/73,Math.abs(y)/57));
    const dx=x*cut,dy=y*cut;
    const bend=(i<j?1:-1)*Math.min(64,Math.hypot(x,y)*.11);
    const cx=(ax+bx)*3.75+Math.sin((i+j)*Math.PI/s.n)*bend,cy=(ay+by)*2.5-Math.cos((i+j)*Math.PI/s.n)*bend;
    lines+='<path d="M'+(ax*7.5+dx)+' '+(ay*5+dy)+' Q'+cx+' '+cy+' '+(bx*7.5-dx)+' '+(by*5-dy)+'" stroke="'+(color?'#ffcc72':'#fff0db')+'" stroke-width="'+(color?4:3)+'" fill="none" marker-end="url(#'+(color?'tip':'aim')+')" '+(color?'':'stroke-dasharray="8 4"')+'/>';
  }
  const actual=redirected?addr:s.main;
  if(actual) arrow(s.holder,actual,true);
  for(const i of s.guns) arrow(i,s.ps[i].aim,false);
  if(['defend','reveal'].includes(s.phase)) arrow(s.shooter,s.target,false);
  const eligible=validTargets();
  for (const i of seats) {
    const p=s.ps[i], [x,y]=point(i), k=known(s,viewer,i), markers=[];
    if(i===s.holder) markers.push('持信');
    if(i===s.main) markers.push('主址');
    if(i===addr) markers.push('备址');
    if(i===s.shift) markers.push('换班');
    if(p.hit) markers.push('中弹');
    const active=s.actor===i && !s.winner;
    const cls='seat '+team(k.team)+(active?' current':'')+(eligible.includes(i)?' eligible':'')+(draft.target===i?' picked':'')+(p.hit?' hit':'');
    const text = nameOf(i).replaceAll(' · ','·');
    stage+='<button class="'+cls+'" style="left:'+x+'%;top:'+y+'%" data-do="seat:'+i+'" aria-label="'+num(i)+' '+text+' '+markers.join(' ')+'" title="'+(eligible.includes(i)?'选择 '+num(i):'查看 '+num(i)+' 信息')+'">'+
      (markers.length?'<span class="pin '+(p.hit?'burst':i!==s.holder?'mark':'')+'">'+markers.join('·')+'</span>':'')+
      '<span class="seatTop">'+bird+'<b>'+no(i)+'</b></span><span class="idText">'+text+'</span>'+
      '<span class="counter"><span title="手牌数">'+icon('hand')+p.hand.length+'</span><span title="剩余子弹">'+icon('round')+(p.ammo?1:0)+'</span>'+
      (p.aim?'<span>'+icon('aim')+p.aim+'</span>':'')+'</span></button>';
  }
  const center=s.winner?s.winner+'方获胜':redirected?'改投备址':mode;
  stage+='<svg class="routes" viewBox="0 0 750 500" preserveAspectRatio="none">'+lines+'</svg>'+
    '<div class="envelope">'+letter+'<b>'+center+'</b><small>主址 '+(s.main||'—')+'　备址 '+(addr||(s.backup?'密封':'—'))+'</small></div>';
  const guns=s.queue.length?s.queue:[...s.guns].reverse();
  const flight= s.winner?'终局亮牌':['defend','reveal'].includes(s.phase)?s.shooter+' 号向 '+s.target+' 号开枪':guns.length?'开火顺序　'+guns.join(' → '):(stageClosed()?'枪口已结算':'未举枪');
  $('table').innerHTML='<div class="meta"><span>'+icon('hand')+'牌堆 '+s.deck.length+' · 弃牌 '+s.discard.length+'</span><span>换班 <b>'+(s.shift?num(s.shift)+'已押':s.leg>1?'结束':'可押')+'</b></span></div><div class="ring">'+stage+'</div>'+
    '<div class="tableFoot"><span>'+icon('aim')+flight+'</span><strong>'+(s.winner?'配对结算':stageClosed()?'行动结束':s.taken?'已尝试夺信':'还可夺信 1 次')+'</strong><span>'+icon('round')+'每人全局一发</span></div>';
}
function entries(list, rewind=false) {
  const seen=new Set();
  return '<ul class="entries">'+list.map(e=>{
    const jump=rewind && e.step>0 && !seen.has(e.step);
    seen.add(e.step);
    const owner=e.viewer?icon('lock')+(e.text.startsWith(num(e.viewer))?'':num(e.viewer)+' · '):'';
    return '<li class="'+(e.viewer?'private':'')+'"><b>'+no(e.step)+'</b><span>'+owner+e.text+'</span>'+
      (jump?btn('jump:'+e.step,icon('undo')+'重选','jump'):'')+'</li>';
  }).join('')+'</ul>';
}
function historyPanel(){
  const list=visibleLog().slice(-3).reverse();
  $('log').innerHTML='<div class="between"><h3 class="sectionTitle">行动记录<span class="tail">最新在前</span></h3>'+btn('history','完整记录 '+icon('next'),'plain')+'</div>'+entries(list);
}
const actions={
  inspect:['查证','私看一栏身份','search'],
  aim:['举枪','公开一栏并瞄准','aim'],
  refill:['补牌','可弃一张再补满','hand'],
  seize:['夺信','请另一人弃牌支援','seize'],
  shift:['押换班','与收件人交换身份','shift'],
  search:['盘查','让被探听者弃牌','ear'],
  pass:['跳过','结束这一手','pass']
};
function activeMoves(){
  return legal.filter(m=>m.kind===draft.kind && (draft.card===undefined || m.card===draft.card)
    && (draft.formal===undefined || draft.formal===m.formal));
}
function validTargets(){
  return autoSeat() || running ? []:unique(activeMoves().map(m=>m.target).filter(Boolean));
}
function direct(m,text,style='btn dark'){
  return btn('move:'+legal.indexOf(m),text,style,!m);
}
function cardFace(card,enabled=false,qty=0) {
  const [count,kind,desc]=cards[card];
  const cls='card'+(kind==='反应'?' guard':'')+(enabled?' live':'');
  const availableNow=legal.find(m=>m.card===card && ['card','react','pay','discard'].includes(m.kind));
  let inner='<span class="tag">'+kind+(qty?'　× '+count:'')+'</span><strong>'+icon(glyphs[card])+card+'</strong><p>'+desc+'</p>';
  if (enabled && availableNow) {
    inner+='<span class="use">'+(['pay','discard'].includes(availableNow.kind)?'弃掉此牌':'打出此牌')+icon('next')+'</span>';
    return btn('use:'+card,inner,cls);
  }
  return '<div class="'+cls+'">'+inner+'</div>';
}
function hand(i,allow){
  const p=s.ps[i];
  const hint = !allow?'':s.phase==='turn' && s.used?'本手已出主动牌':
    s.phase==='declare'||s.phase==='write'?'写完地址后可出主动牌':response()?'可响应当前事件':'反应牌在触发时使用';
  return '<div class="hand"><div class="between"><h3 class="sectionTitle">'+num(i)+'的手牌 · '+p.hand.length+'/2</h3><small>'+hint+'</small></div><div class="cards">'+
    p.hand.map(c=>cardFace(c,allow)).join('')+'<div class="card ghost">空牌位</div>'.repeat(2-p.hand.length)+'</div></div>';
}
function actor(i,headline){
  const k=known(s,viewer,i),p=s.ps[i];
  return '<div class="person '+team(k.team)+'"><div class="avatar">'+bird+'</div><div><h2>'+headline+'</h2><small>'+nameOf(i)+'　'+(p.ammo?'剩 1 发':'无子弹')+'</small></div>'+btn('info:'+i,icon('know')+'情报','plain')+'</div>';
}
function targetPanel(){
  const {kind:k,card}=draft, list=activeMoves();
  const nums=unique(list.map(m=>m.target).filter(Boolean));
  const desc={
    declare:['写下公开主址',s.leg===1?'第一程只传信。选一名玩家收信，接着再写一个秘密备址。':s.leg===2?'可以继续传信，也可以现在决胜。先选递信方式，再选主址。':'第三程必须决胜。要找同一阵营、职务不同的人。','确认主址'],
    write:['封好秘密备址',s.taken?'夺信成功。公开主址保留，必须自己重写备址。':s.writer===0&&s.phase==='seal'?'你受托代盖，只能由你查看备址。允许写自己。':'主址中弹后，信会交给这个人。备址不能是持信人或主址。','封好备址'],
    delegate:['请人代盖','选一人代写备址。若同意，你们互看一栏。只有对方知道写了谁。','发出邀请'],
    inspect:['查证身份','私看一名玩家尚未公开的一栏。其他人只知道你查了谁、查了哪一栏。','确认查证'],
    aim:['举枪瞄准','选择公开自己的一栏，再指定目标。全部人行动后才决定是否开枪。','确认举枪'],
    seize:['寻找支援','支援者须弃一张牌。被拒绝可以改请别人或换一个行动。','请求支援'],
    card:['使用【'+card+'】',cards[card]?.[2],'确认出牌']
  }[k];
  let html=title(desc[0],desc[1]);
  if(k==='declare' && s.leg===2)
    html+=label('本程类型')+choices(choice('formal:0','普通递信',!draft.formal)+choice('formal:1','正式交信',draft.formal));
  if (['delegate','aim'].includes(k)) {
    const fs=unique(list.map(m=>m.field).filter(Boolean));
    if(fs.length) html+=label(k==='aim'?'公开自己的哪一栏':'想看对方的哪一栏')+choices(fs.map(f=>choice('field:'+f,fields[f]+(k==='aim'?' · '+s.ps[s.actor].role[f]:''),draft.field===f)).join(''));
  }
  if(nums.length){
    const prompt={declare:'选择主址',write:'选择备址',delegate:'选择代盖人',seize:'选择支援者',aim:'选择目标',inspect:'选择查证对象',card:'选择目标'}[k];
    html+=label(prompt+' · 也可点桌上座位')+'<div class="choices seats">'+nums.map(i=>choice('target:'+i,num(i),i===draft.target)).join('')+'</div>';
  }
  if(k==='inspect'&&draft.target){
    const fs=list.filter(m=>m.target===draft.target).map(m=>m.field);
    html+=label('私看哪一栏')+choices(fs.map(f=>choice('field:'+f,fields[f],draft.field===f)).join(''));
  }
  const chosen=list.find(m=>(!m.target||m.target===draft.target)&&(!m.field||m.field===draft.field));
  html+=bar((['declare','write'].includes(k)?'':btn('back','返回','btn narrow'))+
    direct(chosen,desc[2]+(draft.target?' · '+num(draft.target):'')));
  if(k==='write' && legal.some(m=>m.kind==='delegate')) html+=bar(btn('pick:delegate',icon('shift')+'请人代盖'));
  return html;
}
function turnPanel(){
  const start=s.actor===s.start;
  let html=title(start?'写信完成，是否出牌？':'选择主行动',start?'可以使用一张主动牌，或直接让下一位行动。':
    s.used?'已使用主动牌，接下来做一次主行动。':'可先用一张主动牌，再做一次主行动。');
  if (s.used) {
    const note=last(s.log.filter(x=>x.step===s.step && x.viewer===s.actor));
    if(note)html+='<div class="dash">'+icon('lock')+' '+note.text+'</div>';
  }
  if(start) return html+bar(direct(legal.find(m=>m.kind==='pass'),'不出牌，下一位','btn'));
  return html+'<div class="actions">'+Object.entries(actions).map(([k,[text,hint,ic]])=>{
    if(k==='search' && !s.search || k==='shift' && s.leg>1) return '';
    const ok=legal.some(m=>m.kind===k);
    const why={shift:'已有玩家押换班',aim:'已用完子弹',inspect:'没有可查的身份',seize:s.taken?'机会已用完':'无人能支援'};
    return btn('pick:'+k,icon(ic)+'<span>'+text+'<small>'+(ok?hint:why[k]||'暂不可用')+'</small></span>','action',!ok);
  }).join('')+'</div>';
}
function deliveryPanel(){
  const hit=s.ps[s.main].hit, to=hit?backup(s,viewer):s.main;
  return title(s.formal?'正式交信，准备判胜':'普通递信，准备交接',hit?'主址已中弹，必须改投备址。即使备址也中弹仍能收信。':'主址未中弹，信按公开地址送达。')+
    '<div class="dash">'+num(s.holder)+' 持信　→　'+(to?num(to):'拆开备址')+' 收信</div>'+
    '<p class="help">'+(s.formal?'同阵营且职务互补，持信方获胜。其他情况由对方获胜。':'递出者先私查收件人的完整身份。'+(s.shift?num(s.shift)+'押了换班，随后处理交换。':'')+'收件人开启下一程。')+'</p>'+
    bar(direct(legal[0],s.formal?'交信并判胜':'送达，进入下一程'));
}
function chooseMove(){
  const only=k=>legal.find(m=>m.kind===k);
  if(draft.kind==='refill')return title('补充手牌','可先弃一张，再抽到两张。新牌可以用于接下来的响应。')+
    '<div class="bar stack">'+legal.filter(m=>m.kind==='refill').map(m=>direct(m,m.card?'弃【'+m.card+'】再补牌':'直接补牌')).join('')+btn('back','返回','plain')+'</div>';
  if(draft.kind) return targetPanel();
  if(s.phase==='turn')return turnPanel();
  if(s.phase==='deliver')return deliveryPanel();
  if(s.phase==='delegate')return title(num(s.from)+' 请你代盖','接受后双方互看一栏，你来写秘密备址。选择想看对方的身份信息。')+
    bar(legal.filter(m=>m.kind==='accept').map(m=>direct(m,'看'+fields[m.field]+'并代盖')).join(''))+bar(direct(only('decline'),'拒绝代盖','btn'));
  if(s.phase==='support'||s.phase==='search'){
    const pay=s.phase==='support';
    return title(pay?num(s.from)+' 请求支援':num(s.from)+' 发起盘查',pay?'弃一张手牌协助夺信。即使被护送拦下，也不能收回这张牌。':'请从自己的手牌中选一张弃掉，牌面效果不会触发。')+
      bar(legal.filter(m=>m.card).map(m=>direct(m,'弃【'+m.card+'】')).join(''))+(pay?bar(direct(only('decline'),'不支援','btn')):'');
  }
  if(response()){
    const message={
      copy:[num(s.from)+' 查证了 '+num(s.subject),'现在可以抄送，私看同一栏'+fields[s.field]+'。'],
      guard:[num(s.from)+' 正在夺信',num(s.ask)+' 已弃牌支援。你可以打出护送，保住原持信人及两份地址。'],
      first:['抢先开枪？','原定顺序为 '+s.queue.join(' → ')+'。打出抢先可以第一个决定是否开枪。'],
      defend:[num(s.shooter)+' 向 '+num(s.target)+' 开枪','子弹已消耗。挡板会挡住这枪，顶包则由你代替目标中弹。']
    }[s.phase];
    return title(...message)+bar(legal.filter(m=>m.kind==='react').map(m=>direct(m,'打出【'+m.card+'】')).join(''))+bar(direct(only('pass'),'不响应','btn'));
  }
  if(s.phase==='fire')return title('是否向 '+num(s.target)+' 开枪？',(s.main===s.target?'目标是主址，命中后信会改投备址。':'命中后目标不能再出牌，尚未结算的枪也会放下。')+'每人整局只有一发。')+
    bar(direct(only('lower'),'收枪留弹','btn')+direct(only('fire'),icon('aim')+'开枪','btn red'));
  if(s.phase==='reveal')return title(num(s.victim)+' 中弹','请选择要向全桌公开的身份栏。这条信息将跟着身份包保留到终局。')+
    bar(legal.map(m=>direct(m,'公开'+fields[m.field])).join(''));
}
function finish(){
  return '<div class="person '+team(s.winner)+'"><div class="avatar">'+bird+'</div><div><h2>'+s.winner+'方获胜</h2><small>'+s.reason+'</small></div></div><div class="decision">'+
    title('交信复盘','共 '+s.leg+' 程，'+s.step+' 步。最后一程收件人和持信人亮出完整身份。')+
    s.deliveries.map(x=>'<div class="road"><b>第 '+x.leg+' 程</b><span>'+num(x.from)+' → '+num(x.to)+'</span><small>主址 '+x.main+' · 备址 '+x.backup+(x.rerouted?' · 改投':'')+(x.shift?' · '+num(x.shift)+'押换班':'')+'</small></div>').join('')+
    '<div class="dash">'+num(s.holder)+' '+nameOf(s.holder)+'　→　'+num(last(s.deliveries).to)+' '+nameOf(last(s.deliveries).to)+'</div>'+
    seats.map(i=>'<div class="road"><b>'+num(i)+'</b>'+nameOf(i)+'<small>'+s.ps[i].role.code+' 号身份包</small><span class="spacer"></span>'+(s.ps[i].role.team===s.winner?'胜':'负')+'</div>').join('')+'</div>';
}
function guide(i){
  const r=s.ps[i].role;
  const goal='找'+r.team+'方'+(r.job==='队员'?'交信人':'队员');
  const tips={
    declare:s.leg===1?'普通递信不判胜。送达后，递出者可以私看收件人的完整身份。':'正式交信时，两人必须同色异职。配错会让对手直接获胜。',
    write:'公开的主址是诱饵也可以。只有主址中弹，信才会改投备址。',
    support:'弃掉的牌不会触发牌效。若护送生效，支援花掉的牌也不退。',
    fire:'后举枪的人先决定。打中一个还没开枪的人，可以让他当场收枪。',
    deliver:'备址也可以中弹。送信只会改道一次，不会再弹回主址。'
  };
  const tip=tips[s.phase]||'正式交信时，你和同阵营、不同职务的人配对才能赢。点击「情报」查看你已经查到的线索。';
  return '<div class="guide"><b>'+num(i)+'的目标 · '+goal+'</b>'+tip+'</div>';
}
function controls(){
  if(s.winner) return finish();
  const a=s.actor;
  if(autoSeat())return actor(view,'你是 '+num(view))+'<div class="decision">'+title('轮到 '+num(a)+' 行动','你只控制 '+num(view)+'。其他玩家由电脑处理，你可逐步观察或直接等到自己的行动。')+
    '</div>'+hand(view,false)+guide(view);
  const t= s.phase==='deliver'?'递信':response()?'响应':s.phase==='fire'?'开火':s.phase==='reveal'?'揭示':'行动';
  return actor(a,num(a)+' '+t)+'<div class="decision">'+chooseMove()+'</div>'+hand(a,true)+guide(a);
}
function render(){
  legal=moves(s);
  seats=s.ps.slice(1).map(p=>p.id);
  viewer=s.winner?0:view<0?s.actor:view;
  if(!draft.kind && !autoSeat()){
    if(s.phase==='declare') draft={kind:'declare',formal:s.leg===3};
    if(['write','seal'].includes(s.phase)) draft={kind:'write'};
  }
  const fs=unique(activeMoves().filter(m=>!m.target || !draft.target || m.target===draft.target).map(m=>m.field).filter(Boolean));
  if(fs.length===1) draft.field=fs[0];
  else if(!fs.includes(draft.field))delete draft.field;
  toolbar(); board(); historyPanel();
  $('action').innerHTML=controls();
  persist();
}
function show(t,content){
  pause(); render();
  modal.innerHTML='<div class="modalHead"><h2 id="modalTitle">'+t+'</h2>'+btn('close',icon('close'),'iconOnly',false,'关闭')+'</div><div class="content">'+content+'</div>';
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function help(){
  show('玩法与牌库','<h3>先试一手</h3><p>选主址，再写备址。点击「模拟一步」让电脑替当前决策者选一次。自动推演可随时暂停，撤回后可以换个选择。</p><p>默认全知，所有人由你控制。切换「跟随行动玩家」只显示当前一席掌握的信息。选择「只玩某号」，电脑会在轮到你时停下。</p>'+
    '<h3>怎样获胜</h3><ol><li>红蓝双方各有一名交信人，其余都是队员。同一阵营的一名交信人和一名队员配对，持信方获胜。否则对方获胜。</li>'+
    '<li>第一程普通递信，第二程可选正式交信，第三程必须正式交信。只有正式交信判胜。普通递信后，递出者私看收件人身份，手牌不足者各补一张。</li>'+
    '<li>持信人写主址和备址，可请人代盖。其余玩家顺时针各做一次主行动。每手可以先打至多一张主动牌。夺信需第三人弃牌支援，每程限一次。</li>'+
    '<li>举枪要公开自己一栏。后举的枪先决定开火。命中会公开目标一栏，令其放下未开的枪并禁用手牌至本程结束。只有主址中弹才改投备址，备址中弹仍能收信。</li>'+
    '<li>反应按优先级依次询问有牌的人，第一张生效。模拟不计时。首程可以押换班，普通递信后与实际收件人交换身份包。已公开和已查到的情报跟着编号走。</li></ol>'+
    '<h3>功能牌 · 10 种，24 张</h3><p>起手每人 2 张。手牌区显示可用时机，也可点击桌上座位查看情报。牌堆用空后洗回弃牌。</p><div class="cards">'+Object.keys(cards).map(c=>cardFace(c,false,true)).join('')+'</div>'+
    '<h3>公开弃牌 · '+s.discard.length+' 张</h3><p>'+(s.discard.join('、')||'暂无弃牌')+'</p>'+
    '<details><summary>模拟方式</summary><p>电脑根据当前座位的已知情报和手牌做简单判断。演示局固定为 6 人，选择新一局即可随机发牌。单机切换视角用于试规则，不提供多人保密或联机。</p></details>'+
    '<p><a href="https://weichipan.github.io/boardgame/#rules" target="_blank" rel="noopener">查看完整 v1.2 规则 ↗</a></p>');
}
function details(i){
  const p=s.ps[i], r=p.role, open=Object.values(fields).filter((f,k)=>r.open[Object.keys(fields)[k]]);
  const can=!viewer||viewer===i;
  const whose=viewer||i;
  const intel=visibleLog().filter(e=>e.viewer===i);
  const info=seats.filter(j=>j!==i).map(j=>{
    const k=known(s,i,j);
    return k.team||k.job?'<div class="road"><b>'+num(j)+'</b>'+nameOf(j,i)+'<small>'+s.ps[j].role.code+' 号身份包</small></div>':'';
  }).join('');
  show(num(i)+' · '+nameOf(i),'<p>'+r.code+' 号身份包　公开信息 · '+(open.join('、')||'尚未公开')+'</p><div class="tagline"><span>'+p.hand.length+' 张手牌</span><span>'+(p.ammo?'还剩一发':'子弹已用')+'</span>'+
    (p.hit?'<span>本程中弹</span>':'')+(p.aim?'<span>瞄准 '+num(p.aim)+'</span>':'')+(s.holder===i?'<span>持信人</span>':'')+'</div>'+
    (can?'<div class="cards" style="margin-top:14px">'+p.hand.map(c=>cardFace(c)).join('')+'</div><div class="facts"><h3>该席掌握的身份线索</h3>'+(info||'暂时没有其他人的身份线索。')+'<p>当前备址 · '+(backup(s,whose)?num(backup(s,whose)):s.backup?'未知':'未填写')+'</p></div><h3>私密记录</h3>'+(intel.length?entries(intel):'还没有记录。'):''));
}
function history(){
  show('行动记录 · '+cursor+' 步','<p class="readout">最新行动在前。点「重选」可回到这一步之前，尝试另一种选择。带锁的是私密情报。</p>'+
    Array.from({length:s.leg},(_,j)=>s.leg-j).map(l=>'<h3>第 '+l+' 程</h3>'+entries(visibleLog().filter(e=>e.leg===l).reverse(),true)).join('')+
    '<h3>弃牌堆</h3><p>'+(s.discard.join('、')||'暂无弃牌')+'</p>');
}
function setup(n) {
  newCount=n;
  show('开始新一局','<p>每人两张功能牌、一发子弹。新局会替换当前进度。</p>'+
    label('人数')+choices(modes.map(([i])=>choice('count:'+i,i+' 人',newCount===i)).join(''))+
    '<p class="help">奇数局会随机决定多一名队员的阵营。</p>'+bar(btn('deal','随机发牌','btn dark'))+
    bar(btn('restart','同局重试')+btn('demo','六人示范局')));
}
function pick(kind,card){
  if(['pass','shift','search'].includes(kind))return step(legal.find(m=>m.kind===kind));
  draft={kind,card};
  const list=activeMoves();
  if(list.length===1 && !list[0].target && kind!=='refill')return step(list[0]);
  render();
}
function advanceOne(){
  pause();step(HarborBot.choose(s,legal),false);
}
function handle(cmd,arg) {
  const i=Number(arg);
  switch(cmd) {
    case 'run':
      if(running){pause();render();return;}
      if(view>0 && s.actor===view)return advanceOne();
      running=true;step(HarborBot.choose(s,legal),false);return;
    case 'step':return advanceOne();
    case 'close':modal.close();return;
    case 'help':return help();
    case 'history':return history();
    case 'new':return setup(s.n);
    case 'count':return setup(i);
    case 'info':return details(i);
    case 'seat':
      if(!validTargets().includes(i))return details(i);
      break;
  }
  pause();
  switch(cmd) {
    case 'seat':case 'target':
      draft.target=i;break;
    case 'field':draft.field=arg;break;
    case 'formal':draft.formal=!!i;break;
    case 'move':return step(legal[i]);
    case 'use': {
      const m=legal.find(m=>m.card===arg && ['react','card','discard','pay'].includes(m.kind));
      if(m?.kind==='card')return pick('card',arg);
      return step(m);
    }
    case 'pick':return pick(arg);
    case 'back':draft={};break;
    case 'jump':
      modal.close();cursor=i-1;rebuild();break;
    case 'undo':case 'redo':
      cursor+=cmd==='undo'?-1:1;rebuild();break;
    case 'deal':case 'restart':case 'demo':
      modal.close();
      if(cmd==='demo')demo();
      else if(cmd==='restart')restart(s.n,s.seed);
      else restart(newCount);
      if(autoSeat()){running=true;schedule();}
      break;
  }
  render();
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button[data-do]');
  if(b&&!b.disabled)handle(...b.dataset.do.split(':'));
  if(event.target===modal && !event.target.closest('.content,.modalHead'))modal.close();
});
document.addEventListener('change',e=>{
  const val=Number(e.target.value);
  if(e.target.id==='count'){
    if(cursor)return setup(val);
    restart(val);
    if(autoSeat()){running=true;schedule();}
  }
  if(e.target.id==='speed'){speed=val;schedule();}
  if(e.target.id==='view'){
    pause();view=val;draft={};
    if(autoSeat()){running=true;schedule();}
  }
  render();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&running){pause();render();}
});
try{resume()}catch{demo()}
render();
})();
