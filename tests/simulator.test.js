'use strict';

// Run from the repo root: node --test tests/simulator.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
require('../simulator/engine.js');
require('../simulator/bot.js');
const { create, moves, play, known, backup } = globalThis.Harbor;

// The published rulebook is the reference deck, independent of the engine.
const readme = readFileSync(join(__dirname, '..', 'README.md'), 'utf8');
const cardTable = readme.split('## 功能牌一览')[1].split('## ')[0];
const rows = [...cardTable.matchAll(/^\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|\s*(主动|反应)。/gm)];
const pack = rows.flatMap(([,name,n]) => Array(Number(n)).fill(name));

test('模拟器的牌名、数量和使用时机与 README 一致', () => {
  const {cards} = globalThis.Harbor;
  assert.equal(pack.length, 24);
  assert.equal(rows.length, 10);
  assert.deepEqual(Object.keys(cards).sort(), rows.map(row => row[1]).sort());
  for (const [,name,n,kind] of rows) assert.deepEqual(cards[name].slice(0,2), [Number(n),kind]);
});
const find = (s, kind, props = {}) => moves(s).find(m =>
  m.kind === kind && Object.entries(props).every(([key, value]) => m[key] === value));

function act(s, kind, props) {
  const m = find(s, kind, props);
  assert.ok(m, `P${s.actor} ${s.phase}: ${kind} ${JSON.stringify(props)} not in ${JSON.stringify(moves(s))}`);
  play(s, m);
}

function turn(s, seat, kind = 'pass', props) {
  assert.equal(s.phase, 'turn');
  assert.equal(s.actor, seat);
  act(s, kind, props);
}

// Fix just the hands needed for a scenario, filling other slots from the real pack.
// Put active cards first so no random reaction interrupts a scripted turn.
function setup(hands = {}, n = 4, leg = 1) {
  let s;
  for (let seed = 1; seed < 10000; seed++) {
    s = create(n, seed);
    if (s.start === 1) break;
  }
  assert.equal(s.start, 1);
  s.leg = leg;
  s.deck = [...pack];
  for (const p of s.ps.slice(1)) {
    p.hand = [...(hands[p.id] || [])];
    for (const name of p.hand) {
      const index = s.deck.indexOf(name);
      assert.notEqual(index, -1);
      s.deck.splice(index, 1);
    }
  }
  for (const p of s.ps.slice(1)) while (p.hand.length < 2) p.hand.push(s.deck.shift());
  return s;
}

function address(s, main = 2, reserve = 3, formal = false) {
  act(s, 'declare', { target: main, formal });
  act(s, 'write', { target: reserve });
  if (s.phase === 'turn' && s.actor === s.start) act(s, 'pass');
}

function hit(s) {
  act(s, 'fire');
  if (s.phase === 'reveal') act(s, 'reveal');
}

function checkPack(s) {
  const actual = [...s.deck, ...s.discard, ...s.ps.slice(1).flatMap(p => p.hand)];
  assert.deepEqual(actual.sort(), [...pack].sort());
}

test('4–8 人开局、每程行动顺序、交信时机与终局配对', () => {
  for (let n = 4; n <= 8; n++) {
    const redSizes = new Set();
    for (let seed = 1; seed <= 32; seed++) {
      const s = create(n, Math.imul(seed, 0x9e3779b1) >>> 0);
      const players = s.ps.slice(1);
      const red = players.filter(p => p.role.team === '红').length;
      redSizes.add(red);
      assert.equal(Math.abs(n - 2 * red), n % 2);
      for (const team of ['红', '蓝']) {
        assert.equal(players.filter(p => p.role.team === team && p.role.job === '交信人').length, 1);
      }
      assert.equal(new Set(players.map(p => p.role.code)).size, n);
      assert.ok(players.every(p => p.ammo && !p.hit && p.hand.length === 2));
      assert.equal(s.deck.length, 24 - 2 * n);
      checkPack(s);
      for (let leg = 1; leg <= 3; leg++) {
        const start = s.start, main = start % n + 1, reserve = main % n + 1;
        assert.equal(s.leg, leg);
        assert.equal(s.holder, start);
        assert.equal(Boolean(find(s, 'declare', { formal: true })), leg >= 2);
        assert.equal(Boolean(find(s, 'declare', { formal: false })), leg < 3);
        assert.ok(!find(s, 'declare', { target: start }));
        act(s, 'declare', { target: main, formal: leg === 3 });
        for (const target of [start, main]) assert.ok(!find(s, 'write', { target }));
        act(s, 'write', { target: reserve });
        if (s.actor === start) {
          assert.ok(moves(s).every(m => ['pass', 'card'].includes(m.kind)));
          turn(s, start);
        }
        for (let i = 1; i < n; i++) {
          assert.equal(Boolean(find(s, 'shift')), leg === 1);
          turn(s, (start + i - 1) % n + 1);
        }
        const a = s.ps[start].role, b = s.ps[main].role;
        act(s, 'deliver');
        if (leg < 3) {
          assert.equal(s.winner || null, null);
          assert.equal(s.start, main);
        } else {
          const match = a.team === b.team && a.job !== b.job;
          assert.equal(s.winner, match ? a.team : (a.team === '红' ? '蓝' : '红'));
          assert.equal(s.phase, 'end');
          assert.deepEqual(moves(s), []);
        }
      }
    }
    assert.equal(redSizes.size, 1 + n % 2);
  }
});

test('代盖可写自己，双方只知所选栏，持信人要用透光镜才能看备址', () => {
  const s = setup({ 1: ['透光镜', '改址'] });
  act(s, 'declare', { target: 2, formal: false });
  act(s, 'delegate', { target: 3, field: 'team' });
  assert.equal(s.actor, 3);
  act(s, 'accept', { field: 'job' });
  assert.equal(known(s, 1, 3).team, s.ps[3].role.team);
  assert.ok(!known(s, 1, 3).job);
  assert.equal(known(s, 3, 1).job, s.ps[1].role.job);
  assert.ok(!known(s, 3, 1).team);
  act(s, 'write', { target: 3 });
  assert.equal(backup(s, 3), 3);
  assert.equal(backup(s, 1), 0);
  turn(s, 1, 'card', { card: '透光镜' });
  assert.equal(backup(s, 1), 3);
  assert.equal(backup(s, 2), 0);
  assert.deepEqual(s.ps[1].hand, ['改址']);
  turn(s, 2);
  turn(s, 3);
});

test('拒绝越界人数、非法地址与重复邀请，拒绝时不泄漏身份', () => {
  for (const n of [3, 4.5, 9]) assert.throws(() => create(n));
  const s = setup();
  const reject = move => {
    const before = structuredClone(s);
    assert.throws(() => play(s, move));
    assert.deepEqual(s, before);
  };
  reject({ kind: 'declare', target: 1, formal: false });
  reject({ kind: 'declare', target: 2, formal: true });
  act(s, 'declare', { target: 2, formal: false });
  for (const target of [1, 2, 5]) reject({ kind: 'write', target });
  act(s, 'delegate', { target: 4, field: 'job' });
  act(s, 'decline');
  assert.ok(!known(s, 1, 4).job && !known(s, 4, 1).team);
  assert.ok(!find(s, 'delegate', { target: 4 }));
  assert.ok(find(s, 'write', { target: 4 }));
});

test('探听后盘查由对方弃牌，补牌重洗后保留 24 张且不能补打主动牌', () => {
  const s = setup({ 2: ['探听', '改址'], 3: ['挡板', '对暗号'] });
  address(s);
  assert.ok(!find(s, 'search'));
  turn(s, 2, 'card', { card: '探听', target: 3 });
  assert.ok(!find(s, 'card'));
  turn(s, 2, 'search');
  assert.equal(s.actor, 3);
  act(s, 'discard', { card: '挡板' });
  assert.deepEqual(s.ps[3].hand, ['对暗号']);
  s.discard.push(...s.deck.splice(0));
  turn(s, 3, 'refill', { card: '对暗号' });
  assert.equal(s.ps[3].hand.length, 2);
  assert.equal(s.actor, 4);
  checkPack(s);
});

test('对暗号只互看颜色，抄送按查证者下家顺序且仅成功一次', () => {
  const s = setup({ 2: ['对暗号'], 3: ['抄送'], 4: ['抄送'] });
  address(s);
  turn(s, 2, 'card', { card: '对暗号', target: 1 });
  assert.equal(known(s, 2, 1).team, s.ps[1].role.team);
  assert.equal(known(s, 1, 2).team, s.ps[2].role.team);
  assert.ok(!known(s, 2, 1).job);
  turn(s, 2, 'inspect', { target: 1, field: 'job' });
  assert.equal(s.actor, 3);
  act(s, 'react', { card: '抄送' });
  assert.equal(known(s, 3, 1).job, s.ps[1].role.job);
  assert.ok(!known(s, 4, 1).job);
  assert.ok(s.ps[4].hand.includes('抄送'));
  turn(s, 3);
});

test('改址后夺信，拒绝不扣牌，成功后保留主址并让旧备址情报过期', () => {
  const s = setup({ 2: ['改址'], 3: ['改址'], 4: ['护送', '挡板'] });
  address(s);
  turn(s, 2, 'card', { card: '改址' });
  assert.equal(s.main, 3);
  assert.equal(s.backup, 2);
  assert.ok(!find(s, 'seize', { target: 1 }));
  turn(s, 2, 'seize', { target: 3 });
  act(s, 'decline');
  assert.ok(!s.taken && !find(s, 'seize', { target: 3 }));
  turn(s, 2, 'seize', { target: 4 });
  act(s, 'pay', { card: '护送' });
  assert.equal(s.holder, 2);
  assert.equal(s.main, 3);
  assert.ok(!find(s, 'delegate'));
  act(s, 'write', { target: 4 });
  assert.equal(backup(s, 1), 0);
  assert.equal(backup(s, 2), 4);
  assert.ok(!find(s, 'card', { card: '改址' }));
  assert.ok(!find(s, 'seize'));
  turn(s, 3);
  turn(s, 4);
  act(s, 'deliver');
  assert.equal(s.start, 3);
  assert.ok(!s.taken && !s.swapped);
  assert.equal(s.ps[4].hand.length, 2);
  checkPack(s);
});

test('主址夺信改投原持信人，护送则保留原地址，支援牌不退', () => {
  for (const block of [false, true]) {
    const s = setup({ 1: ['护送'], 4: ['顶包'] }, 4, 2);
    address(s, 2, 3, true);
    turn(s, 2, 'seize', { target: 4 });
    act(s, 'pay', { card: '顶包' });
    if (block) act(s, 'react', { card: '护送' });
    else {
      act(s, 'pass');
      act(s, 'write', { target: 4 });
    }
    assert.equal(s.holder, block ? 1 : 2);
    assert.equal(s.main, block ? 2 : 1);
    assert.equal(s.backup, block ? 3 : 4);
    assert.equal(s.ps[4].hand.length, 1);
    assert.ok(s.formal && s.taken && !find(s, 'seize'));
    turn(s, 3);
    turn(s, 4);
    act(s, 'deliver');
    assert.equal(s.phase, 'end');
    checkPack(s);
  }
});

test('首程换班整包移动，私查先于换班，手牌和已用子弹留在原座', () => {
  const s = setup();
  const old = structuredClone(s.ps[2]);
  const nextCode = s.ps[3].role.code;
  address(s);
  turn(s, 2, 'aim', { target: 4, field: 'team' });
  turn(s, 3, 'shift');
  assert.ok(!find(s, 'shift'));
  turn(s, 4);
  hit(s);
  act(s, 'deliver');
  assert.equal(s.holder, 2);
  assert.equal(s.ps[2].role.code, nextCode);
  assert.equal(s.ps[3].role.code, old.role.code);
  assert.ok(s.ps[3].role.open.team && !s.ps[2].role.open.team);
  assert.equal(known(s, 1, 3).job, old.role.job);
  assert.deepEqual(s.ps[2].hand, old.hand);
  assert.ok(!s.ps[2].ammo && s.ps[3].ammo);
  assert.ok(!s.ps[4].hit);
});

test('缴枪后保留子弹，抢先只允许仍在队列且非首位者申请，余下仍按倒序', () => {
  const s = setup({ 3: ['抢先'], 4: ['抢先'], 5: ['缴枪'] }, 5);
  address(s);
  for (const i of [2, 3, 4]) turn(s, i, 'aim', { target: 1, field: 'job' });
  turn(s, 5, 'card', { card: '缴枪', target: 2 });
  assert.ok(!s.ps[2].aim && s.ps[2].ammo);
  turn(s, 5, 'aim', { target: 1, field: 'job' });
  assert.equal(s.actor, 3);
  act(s, 'react', { card: '抢先' });
  for (const shooter of [3, 5, 4]) {
    assert.equal(s.actor, shooter);
    act(s, 'lower');
    assert.ok(s.ps[shooter].ammo);
  }
  assert.equal(s.phase, 'deliver');
  assert.ok(s.ps[4].hand.includes('抢先'));
});

test('原目标可自挡但不能顶包，中弹者不能再出牌，枪手可响应下一枪', () => {
  const s = setup({ 3: ['挡板', '顶包'], 4: ['抢先', '顶包'] });
  address(s);
  turn(s, 2, 'aim', { target: 1, field: 'job' });
  turn(s, 3);
  turn(s, 4, 'aim', { target: 3, field: 'job' });
  assert.equal(s.phase, 'fire');
  act(s, 'fire');
  assert.equal(s.actor, 3);
  assert.ok(find(s, 'react', { card: '挡板' }));
  assert.ok(!find(s, 'react', { card: '顶包' }));
  const branch = JSON.parse(JSON.stringify(s));
  act(branch, 'react', { card: '挡板' });
  assert.ok(!branch.ps[3].hit && !branch.ps[4].ammo);
  act(s, 'pass');
  act(s, 'reveal', { field: 'team' });
  assert.ok(s.ps[3].hit && s.ps[3].role.open.team && !s.ps[3].role.open.job);
  act(s, 'fire');
  assert.equal(s.actor, 4);
  act(s, 'react', { card: '顶包' });
  assert.ok(!s.ps[1].hit && s.ps[4].hit);
  assert.equal(s.phase, 'deliver');
  checkPack(s);
});

test('主备址都中弹仍只改投一次，重复瞄准同一伤者的枪自动保留子弹', () => {
  const s = setup({}, 6);
  address(s);
  turn(s, 2, 'aim', { target: 1, field: 'job' });
  turn(s, 3);
  turn(s, 4, 'aim', { target: 3, field: 'team' });
  turn(s, 5, 'aim', { target: 2, field: 'job' });
  turn(s, 6, 'aim', { target: 3, field: 'job' });
  hit(s);
  hit(s);
  assert.ok(s.ps[3].hit && s.ps[2].hit);
  assert.ok(s.ps[4].ammo && s.ps[2].ammo && !s.ps[6].ammo && !s.ps[5].ammo);
  act(s, 'deliver');
  assert.equal(s.start, 3);
});

for (const [block, cover, winner] of [[false, false, '红'], [true, false, '蓝'], [true, true, '红']]) {
  const tactic = cover ? '先挡板再顶包' : block ? '仅挡板' : '无人响应';
  test(`README 六人残局 · ${tactic} · ${winner}方赢`, () => {
    const s = setup({ 5: ['透光镜', '顶包'], 6: ['对暗号', '挡板'] }, 6, 2);
    for (const p of s.ps.slice(1)) {
      p.role.team = [1, 2, 5].includes(p.id) ? '红' : '蓝';
      p.role.job = [2, 4].includes(p.id) ? '交信人' : '队员';
    }
    address(s, 2, 4, true);
    turn(s, 2, 'inspect', { target: 1, field: 'team' });
    turn(s, 3, 'aim', { target: 2, field: 'job' });
    turn(s, 4, 'inspect', { target: 2, field: 'job' });
    turn(s, 5, 'card', { card: '透光镜' });
    turn(s, 5, 'aim', { target: 3, field: 'job' });
    turn(s, 6, 'card', { card: '对暗号', target: 3 });
    turn(s, 6, 'inspect', { target: 5, field: 'team' });
    assert.equal(s.actor, 5);
    act(s, 'fire');
    assert.equal(s.actor, 6);
    if (block) {
      act(s, 'react', { card: '挡板' });
      assert.equal(s.actor, 3);
      act(s, 'fire');
      assert.equal(s.actor, 5);
      if (cover) act(s, 'react', { card: '顶包' });
      else act(s, 'pass');
    } else act(s, 'pass');
    if (s.phase === 'reveal') act(s, 'reveal');
    assert.ok(s.ps[!block ? 3 : cover ? 5 : 2].hit);
    assert.equal(s.ps[3].ammo, !block);
    assert.ok(!s.ps[5].ammo);
    act(s, 'deliver');
    assert.equal(s.winner, winner);
    checkPack(s);
  });
}

test('4–8 人连续代走及混合手动选择，牌、子弹和行动机会不会丢失或重复', () => {
  for (let n = 4; n <= 8; n++) {
    for (let seed = 1; seed <= 30; seed++) {
      const s = create(n, seed);
      let random = seed, actions = 0;
      const acted = new Set(), cardsPlayed = new Set();
      const where = () => `n=${n} seed=${seed} leg=${s.leg} P${s.actor} ${s.phase}`;
      while (s.phase !== 'end') {
        assert.ok(++actions < 200, where());
        const choices = moves(s);
        assert.ok(choices.length, where());
        random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
        const m = seed % 2 || random % 3 === 0
          ? HarborBot.choose(s, choices) : choices[random % choices.length];
        assert.ok(choices.includes(m), where());
        // A request to seize the letter consumes the turn only when paid for.
        const mainAction = s.phase === 'turn' && s.actor !== s.start &&
          m.kind !== 'seize' && m.kind !== 'card';
        if (mainAction || m.kind === 'declare' || m.kind === 'pay') {
          const key = s.leg + '/' + (m.kind === 'pay' ? s.from : s.actor);
          assert.ok(!acted.has(key), where());
          acted.add(key);
        }
        if (m.kind === 'card') {
          const key = s.leg + '/' + s.actor;
          assert.ok(!cardsPlayed.has(key), where());
          cardsPlayed.add(key);
        }
        const before = s.ps.slice(1).map(p => p.ammo);
        const shooter = m.kind === 'fire' ? s.actor : 0;
        play(s, m);
        for (const p of s.ps.slice(1)) {
          assert.equal(p.ammo, p.id === shooter ? false : before[p.id - 1], where());
          assert.ok(p.hand.length <= 2, where());
        }
        checkPack(s);
      }
      assert.ok(s.winner === '红' || s.winner === '蓝', where());
      assert.ok([2, 3].includes(s.leg), where());
      assert.equal(s.deliveries.length, s.leg, where());
      assert.equal(acted.size, s.leg * n, where());
    }
  }
});
