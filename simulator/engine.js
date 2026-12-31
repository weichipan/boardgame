/* 八份口供 v1.2. All game state is serializable. Only play() accepts input.
   Seat 0 is reserved for "none" and for the director's unrestricted view. */
(() => {
  'use strict';
  const cards = {
    探听: [3, '主动', '查看一人的全部手牌。若有两张，可接着盘查，令其弃一张。'],
    透光镜: [3, '主动', '偷看当前备址。夺信后旧备址作废。'],
    对暗号: [2, '主动', '与一人私下互看阵营，职务保密。'],
    改址: [2, '主动', '交换主址和备址，公开新主址。每程全桌限一次。'],
    缴枪: [2, '主动', '收回一把已瞄准的枪，对方保留子弹。'],
    护送: [3, '反应', '有人付牌支援后阻止夺信，已经弃掉的牌不退。'],
    挡板: [3, '反应', '挡下一枪，保护目标。枪手仍然消耗子弹。'],
    顶包: [2, '反应', '替另一人中弹，自己放下枪并公开一栏。不能替自己或自己开的枪。'],
    抄送: [2, '反应', '别人查证时，私看同一栏身份。'],
    抢先: [2, '反应', '在开火前把自己的枪提到首位，原本第一的人不能用。']
  };
  const fields = {team:'阵营', job:'职务'};
  const ids = s => s.ps.slice(1).map(p => p.id);
  const order = (s, first) => ids(s).map(i => (first + i - 2) % s.n + 1);
  const hidden = p => Object.keys(fields).filter(f => !p.role.open[f]);
  const unique = xs => [...new Set(xs)];
  const log = (s, text, viewer = 0) =>
    s.log.push({leg:s.leg, step:s.step, text, viewer});
  function random(s) {
    let x = s.rng;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    s.rng = x >>> 0;
    return s.rng / 4294967296;
  }
  function shuffle(s, xs) {
    for (let i = xs.length - 1; i > 0; i--) {
      const j = Math.floor(random(s) * (i+1));
      [xs[i],xs[j]] = [xs[j],xs[i]];
    }
    return xs;
  }
  function draw(s, id, count) {
    const p = s.ps[id];
    while (count-- > 0 && p.hand.length < 2) {
      if (!s.deck.length) {
        if (!s.discard.length) break;
        s.deck = shuffle(s, s.discard.splice(0));
        log(s,'牌堆已空，洗回弃牌。');
      }
      p.hand.push(s.deck.pop());
    }
  }
  function drop(s, id, card) {
    const h = s.ps[id].hand;
    s.discard.push(...h.splice(h.indexOf(card),1));
  }
  function known(s, viewer, id) {
    const r = s.ps[id].role;
    const seen = viewer === id || !viewer || s.winner ? r : s.ps[viewer].memory[r.code];
    return {team:r.open.team ? r.team : seen?.team || '', job:r.open.job ? r.job : seen?.job || ''};
  }
  function backup(s, viewer) {
    return !viewer || s.winner || s.ps[viewer].knows ? s.backup : 0;
  }
  function learn(s, viewer, id, ...keys) {
    const r = s.ps[id].role;
    const data = s.ps[viewer].memory[r.code] ??= {};
    for (const f of keys) data[f] = r[f];
    log(s, viewer+' 号看到 '+id+' 号的 '+r.code+' 号身份包 · '+
      keys.map(f => r[f]+(f==='team'?'方':'')).join(''),viewer);
  }
  function go(s, phase, actor) {
    s.phase = phase;
    s.actor = actor;
  }
  function startLeg(s, id) {
    Object.assign(s, {leg:s.leg+1, start:id, holder:id, formal:null, main:0, backup:0,
      writer:0, shift:0, taken:false, swapped:false, guns:[], queue:[], responders:[],
      from:0, subject:0, field:'', ask:0, shooter:0, target:0, victim:0,
      turn:id, used:false, search:0, refused:[], declined:[]});
    for (const p of s.ps.slice(1)) Object.assign(p,{aim:0, hit:false, knows:false});
    go(s,'declare',id);
    log(s,'第 '+s.leg+' 程开始，'+id+' 号持信。');
  }
  function create(n, seed = Math.floor(Math.random()*4294967295)+1) {
    if (!Number.isInteger(n) || n < 4 || n > 8) throw Error('请选择 4–8 人');
    seed = (seed >>> 0) || 1;
    const s = {n,seed,rng:Math.imul(seed,0x9e3779b1)>>>0,ps:[null],step:0,leg:0,log:[],deliveries:[],winner:'',discard:[]};
    const roles = Array.from({length:n}, (_,i) => ({
      team:(i===n-1 && n%2 ? random(s)<.5 : i%2===0) ? '红':'蓝',
      job:i<2?'交信人':'队员', open:{team:false,job:false}
    }));
    shuffle(s,roles).forEach((r,i)=>r.code=i+1);
    s.deck = shuffle(s,Object.keys(cards).flatMap(c => Array(cards[c][0]).fill(c)));
    for (const role of shuffle(s,roles)) {
      const id = s.ps.length;
      s.ps.push({id,role,ammo:true,hand:[],memory:{}});
      draw(s,id,2);
    }
    startLeg(s, 1+Math.floor(random(s)*n));
    return s;
  }
  const reactions = {copy:['抄送'],guard:['护送'],first:['抢先'],defend:['挡板','顶包']};
  function available(s, phase, i) {
    const p = s.ps[i];
    if (p.hit) return [];
    return reactions[phase].filter(c => p.hand.includes(c) &&
      (c!=='顶包' || i!==s.target) && (c!=='抢先' || i!==s.queue[0]));
  }
  function moves(s) {
    if (s.phase === 'end') return [];
    const list = [], a = s.actor, p = s.ps[a], others = ids(s).filter(i=>i!==a);
    const add = (kind, args={}) => list.push({kind,...args});
    const targets = (kind, choices, extra={}) => choices.forEach(target=>add(kind,{target,...extra}));
    switch(s.phase) {
      case 'declare':
        if (s.leg < 3) targets('declare',others,{formal:false});
        if (s.leg > 1) targets('declare',others,{formal:true});
        break;
      case 'write':
        for (const field of Object.keys(fields))
          targets('delegate',others.filter(i=>!s.declined.includes(i)),{field});
        // A delegate may put their own name inside the envelope.
        // fall through
      case 'seal':
        targets('write',ids(s).filter(i=>i!==s.holder && i!==s.main));
        break;
      case 'delegate':
        for (const field of Object.keys(fields)) add('accept',{field});
        add('decline');
        break;
      case 'turn':
        if (!s.used) for (const card of unique(p.hand)) {
          if (card==='探听' || card==='对暗号') targets('card',others,{card});
          if (card==='透光镜' || (card==='改址' && !s.swapped)) add('card',{card});
          if (card==='缴枪') targets('card',s.guns,{card});
        }
        if (a!==s.start) {
          for (const target of others) for (const field of hidden(s.ps[target])) add('inspect',{target,field});
          if (p.ammo) {
            const unopened = hidden(p);
            if (!unopened.length) targets('aim',others);
            for (const field of unopened) targets('aim',others,{field});
          }
          if (p.hand.length < 2) add('refill');
          for (const card of unique(p.hand)) add('refill',{card});
          if (!s.taken) targets('seize',others.filter(i=>i!==s.holder && s.ps[i].hand.length && !s.refused.includes(i)));
          if (s.leg===1 && !s.shift) add('shift');
          if (s.search) add('search');
        }
        add('pass');
        break;
      case 'support':
        for (const card of unique(p.hand)) add('pay',{card});
        add('decline');
        break;
      case 'search':
        for (const card of unique(p.hand)) add('discard',{card});
        break;
      case 'copy': case 'guard': case 'first': case 'defend':
        for (const card of available(s,s.phase,a)) add('react',{card});
        add('pass');
        break;
      case 'fire': add('fire'); add('lower'); break;
      case 'reveal':
        for (const field of hidden(s.ps[s.victim])) add('reveal',{field});
        break;
      case 'deliver': add('deliver'); break;
      default: throw Error('未知阶段 '+s.phase);
    }
    return list;
  }

  function nextTurn(s) {
    const next = s.turn % s.n + 1;
    s.search = 0;
    if (next===s.start) {
      s.queue = [...s.guns].reverse();
      respond(s,'first',s.guns);
    } else {
      s.turn = next;
      s.used = false;
      s.refused = [];
      go(s,'turn',next);
    }
  }
  // Only the first legal response in priority order can resolve an event.
  function respond(s, event, candidates) {
    s.responders = candidates.filter(i => available(s,event,i).length);
    if (s.responders.length) go(s,event,s.responders.shift());
    else finishResponse(s,event,'');
  }
  const clockwise = (s,id) => order(s,id).slice(1);
  function finishResponse(s,event,card) {
    const a = s.actor;
    if (card) {
      drop(s,a,card);
      log(s,a+' 号打出【'+card+'】。');
    }
    s.responders = [];
    switch(event) {
      case 'copy':
        if (card) learn(s,a,s.subject,s.field);
        nextTurn(s);
        break;
      case 'guard':
        if (card) {
          log(s,'夺信被拦下，原地址保留。');
          nextTurn(s);
        } else {
          if (s.main===s.from) s.main=s.holder;
          s.holder = s.from;
          s.backup = s.writer = 0;
          for (const p of s.ps.slice(1)) p.knows=false;
          log(s,s.from+' 号夺信成功，主址为 '+s.main+' 号，旧备址作废。');
          go(s,'seal',s.from);
        }
        break;
      case 'first':
        if (card) s.queue = [a,...s.queue.filter(id=>id!==a)];
        nextGun(s);
        break;
      case 'defend':
        if (card==='挡板') {
          log(s,s.target+' 号被保护，子弹已消耗。');
          nextGun(s);
        } else {
          s.victim=card==='顶包'?a:s.target;
          const unseen = hidden(s.ps[s.victim]);
          if (unseen.length>1) go(s,'reveal',s.shooter);
          else hit(s,unseen[0]);
        }
    }
  }
  function disarm(s,id) {
    s.ps[id].aim = 0;
    s.guns = s.guns.filter(i=>i!==id);
    s.queue = s.queue.filter(i=>i!==id);
  }
  function nextGun(s) {
    while(s.queue.length) {
      const i = s.queue[0], p = s.ps[i];
      if (!s.ps[p.aim].hit) {
        s.shooter=i;
        s.target=p.aim;
        s.victim=0;
        go(s,'fire',i);
        return;
      }
      log(s,i+' 号的目标已经中弹，自动收枪留弹。');
      disarm(s,i);
    }
    s.shooter=s.target=s.victim=0;
    go(s,'deliver',s.holder);
  }
  function hit(s,field) {
    const id = s.victim, p=s.ps[id];
    let text = id+' 号中弹';
    if (field) {
      p.role.open[field]=true;
      text+='，公开'+fields[field]+'「'+p.role[field]+'」';
    }
    if (p.aim) text+='，放下枪并保留子弹';
    if (s.main===id) text+='，信将改投备址';
    p.hit = true;
    disarm(s,id);
    log(s,text+'。');
    nextGun(s);
  }
  function deliver(s) {
    const rerouted = s.ps[s.main].hit, to = rerouted ? s.backup:s.main, from=s.holder;
    const p=s.ps[from], q=s.ps[to];
    if (rerouted) for (const player of s.ps.slice(1)) player.knows=true;
    const sent={leg:s.leg,from,to,main:s.main,backup:s.backup,formal:s.formal,rerouted,shift:s.shift};
    s.deliveries.push(sent);
    log(s,from+' 号'+(rerouted?'改投备址':'按主址')+'，信送到 '+to+' 号。');
    if (s.formal) {
      const success = p.role.team===q.role.team && p.role.job!==q.role.job;
      s.winner = success?p.role.team:(p.role.team==='红'?'蓝':'红');
      s.reason = success?'同色异职，配对成功':p.role.team!==q.role.team?'双方阵营不同，配对失败':'双方职务相同，配对失败';
      log(s,s.reason+'，'+s.winner+'方获胜。');
      go(s,'end',0);
      return;
    }
    learn(s,from,to,'team','job');
    if (s.shift && s.shift!==to) {
      const r=s.ps[s.shift];
      for (const person of [r,q]) {
        const {code,team,job}=person.role;
        person.memory[code]={team,job};
      }
      [r.role,q.role]=[q.role,r.role];
      log(s,s.shift+' 号与 '+to+' 号换班，身份包互换。');
    } else if (s.shift) log(s,'押换班者自己收到信，身份不变。');
    for (const id of order(s,to)) draw(s,id,1);
    startLeg(s,to);
  }
  function active(s,a,card,t) {
    drop(s,a,card);
    s.used=true;
    log(s,a+' 号'+(t?'对 '+t+' 号':'')+'使用【'+card+'】。');
    switch(card) {
      case '探听': {
        const hand=s.ps[t].hand;
        s.search=hand.length===2 && a!==s.holder?t:0;
        log(s,'探听时 '+t+' 号手牌 · '+(hand.join('、') || '空手'),a);
        break;
      }
      case '透光镜':
        s.ps[a].knows=true;
        log(s,'透光镜看到备址为 '+s.backup+' 号。',a);
        break;
      case '对暗号':
        learn(s,a,t,'team'); learn(s,t,a,'team');
        break;
      case '改址':
        [s.main,s.backup]=[s.backup,s.main];
        s.writer=a;
        s.swapped=true;
        for (const p of s.ps.slice(1)) p.knows=true;
        log(s,'主备交换，主址为 '+s.main+' 号，备址为 '+s.backup+' 号。');
        break;
      case '缴枪': disarm(s,t); break;
    }
    if (a===s.start) nextTurn(s);
  }
  function play(s, input) {
    const m=moves(s).find(x=>Object.keys(x).length===Object.keys(input).length &&
      Object.keys(x).every(k=>x[k]===input[k]));
    if (!m) throw Error('当前步骤不允许该行动');
    s.step++;
    const a=s.actor, p=s.ps[a], {kind,target:t,field:f,card}=m;
    const say=text=>log(s,a+' 号'+text);
    switch(kind) {
      case 'declare':
        s.formal=m.formal; s.main=t;
        say('宣布'+(s.formal?'正式交信':'普通递信')+'，主址为 '+t+' 号。');
        go(s,'write',a);
        break;
      case 'delegate':
        s.from=a; s.ask=t; s.field=f;
        say('请 '+t+' 号代盖。');
        go(s,'delegate',t);
        break;
      case 'accept':
        say('接受代盖，双方各私看一栏。');
        learn(s,s.from,a,s.field); learn(s,a,s.from,f);
        go(s,'seal',a);
        break;
      case 'decline':
        if (s.phase==='delegate') {
          s.declined.push(a); say('婉拒代盖。'); go(s,'write',s.from);
        } else {
          s.refused.push(a); say('拒绝支援。'); go(s,'turn',s.from);
        }
        break;
      case 'write':
        s.backup=t; s.writer=a; p.knows=true;
        say('封好备址。');
        log(s,'写入备址 '+t+' 号。',a);
        if (s.taken) nextTurn(s);
        else {
          go(s,'turn',s.start);
          if (!moves(s).some(x=>x.kind==='card')) nextTurn(s);
        }
        break;
      case 'card': active(s,a,card,t); break;
      case 'inspect':
        s.from=a; s.subject=t; s.field=f;
        say('查证 '+t+' 号的'+fields[f]+'。');
        learn(s,a,t,f);
        respond(s,'copy',clockwise(s,a));
        break;
      case 'aim':
        if (f) p.role.open[f]=true;
        p.aim=t;
        s.guns.push(a);
        say((f?'亮出「'+p.role[f]+'」，':'')+'举枪瞄准 '+t+' 号。');
        nextTurn(s);
        break;
      case 'refill':
        if (card) drop(s,a,card);
        say((card?'弃【'+card+'】，':'')+'补充手牌。');
        draw(s,a,2);
        nextTurn(s);
        break;
      case 'seize':
        s.from=a; s.ask=t;
        say('想夺信，请 '+t+' 号支援。');
        go(s,'support',t);
        break;
      case 'pay':
        drop(s,a,card); s.taken=true;
        say('弃【'+card+'】支援 '+s.from+' 号，消耗本程夺信机会。');
        respond(s,'guard',clockwise(s,s.from).concat(s.from));
        break;
      case 'shift':
        s.shift=a; say('押换班，将与收件人交换身份。');
        nextTurn(s);
        break;
      case 'search':
        s.from=a; s.subject=s.search;
        say('盘查 '+s.subject+' 号，要求弃一张牌。');
        go(s,'search',s.subject);
        break;
      case 'discard':
        drop(s,a,card);
        say('弃掉【'+card+'】。');
        nextTurn(s);
        break;
      case 'pass':
        if (s.phase==='turn') {
          say(a===s.start?'结束写信，不出主动牌。':'跳过主行动。');
          nextTurn(s);
        } else {
          log(s,a+' 号放弃响应。',a);
          if (s.responders.length) go(s,s.phase,s.responders.shift());
          else finishResponse(s,s.phase,'');
        }
        break;
      case 'react': finishResponse(s,s.phase,card); break;
      case 'fire':
        p.ammo=false; disarm(s,a);
        say('向 '+s.target+' 号开枪，子弹耗尽。');
        respond(s,'defend',clockwise(s,a));
        break;
      case 'lower':
        say('收枪留弹。');
        disarm(s,a);
        nextGun(s);
        break;
      case 'reveal': hit(s,f); break;
      case 'deliver': deliver(s); break;
    }
    return s;
  }
  globalThis.Harbor = {create, moves, play, known, backup, cards, fields};
})();
