// Only rank moves that the engine has already declared legal for this seat.
(() => {
  'use strict';

  const cost = { 探听: 1, 抄送: 1, 抢先: 2, 对暗号: 2, 透光镜: 2,
    改址: 3, 护送: 3, 缴枪: 3, 顶包: 4, 挡板: 5 };

  function choose(s, moves) {
    if (moves.length < 2) return moves[0];
    const { actor: me, holder, main, formal, ps, n } = s;
    const info = ps.map((p, i) => i ? Harbor.known(s, me, i) : {});
    const backup = Harbor.backup(s, me);
    const self = info[me];

    // Break close ties without consuming the game's RNG or looking at its seed.
    const context = [me, n, s.leg, holder, main, ps[me].hand.join('')].join('/');
    const roll = key => {
      let h = 2166136261;
      for (const c of context + '/' + key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
      h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
      return (h >>> 0) / 4294967296;
    };
    const side = i => {
      if (info[i].team) return info[i].team === self.team ? 1 : -1;
      if (i !== me && self.job === '交信人' && info[i].job === self.job) return -1;
      return 0;
    };

    // Estimate whether two players could fill the two different jobs.
    function fit(a, b) {
      const x = info[a].job, y = info[b].job;
      if (x && y) return x !== y ? 1 : 0;
      if (x || y) return (x || y) === '交信人' ? 0.85 : 2 / (n - 1);
      return 0.45;
    }
    function partner(i) {
      if (side(i) < 0 || !fit(me, i)) return -2;
      return 3 * side(i) + 4 * fit(me, i);
    }

    // Positive means this delivery helps us. A mismatched pair loses for the sender.
    function route(to) {
      if (!to) return 0;
      const send = side(holder), receive = side(to);
      if (!formal) return receive;
      if (send && receive && send !== receive) return -send;
      return (send + receive) * fit(holder, to) - send;
    }
    const reroute = route(backup) - route(main);
    function hit(i) {
      if (!i) return 0;
      const aimed = ps[i].aim;
      let gain = -side(i) + (aimed ? 0.5 * side(aimed) : 0);
      if (i === main) gain += 4 * reroute;
      else if (aimed === main) gain -= 4 * reroute;
      return gain;
    }
    function learn(i, field) {
      if (info[i][field]) return -3;
      return field === 'team' ? 1 : side(i) > 0 ? 1.5 : 0;
    }

    function score({ kind, target: t, field, card, formal: finish }) {
      const variety = roll(kind);
      switch (kind) {
        case 'declare':
          return partner(t) + (finish ? partner(t) - 4 + variety : 0);
        case 'delegate':
          return 5 * variety + side(t) + learn(t, field) - 1;
        case 'accept':
          return 3 + learn(holder, field);
        case 'write':
          if (me === holder) return partner(t);
          return 4 * route(t) + (me === t ? 0.5 : 0);
        case 'card':
          switch (card) {
            case '对暗号':
              return info[t].team ? -1 : 10 + (t === holder || t === main ? 1 : 0);
            case '透光镜':
              return backup ? -1 : 9 + Number(formal);
            case '探听':
              return ps[t].hand.length ? 6 + ps[t].hand.length - side(t) : -1;
            case '改址':
              return reroute > 0 ? 10 + reroute : -1;
            case '缴枪':
              return hit(ps[t].aim) <= 0 ? 9 - hit(ps[t].aim) : -1;
          }
          break;
        case 'inspect':
          return (formal ? 0 : 2) + learn(t, field) + (t === holder || t === main ? 1 : 0);
        case 'refill':
          if (!card) return ps[me].hand.length ? 1 : formal ? 3 : 4;
          return 2 + variety - cost[card];
        case 'aim':
          return (formal ? 3 : 0) + 3 * variety + hit(t)
            + (t === main || ps[t].aim ? 1 : 0) + (field === 'job' ? 0.25 : 0);
        case 'shift':
          return 5 * variety - side(main);
        case 'seize':
          return 4 * variety + side(t) - side(holder) + partner(main) / 2;
        case 'pay':
          return 2 + 2 * side(s.from) - side(holder) - cost[card] / 2;
        case 'search':
          return 4 + variety - 3 * side(s.search);
        case 'discard':
          return -cost[card];
        case 'react':
          switch (card) {
            case '护送': return 2 * (side(holder) - side(s.from)) + variety - 0.5;
            case '抄送': return 2 + learn(s.subject, s.field);
            case '抢先': return 1 + hit(ps[me].aim);
            case '挡板': return 0.5 - hit(s.target);
            case '顶包': return hit(me) - hit(s.target) - 0.5;
          }
          break;
        case 'fire':
          return hit(ps[me].aim || s.target) + (formal ? 0.5 : variety - 0.45);
        case 'reveal':
          return learn(s.victim, field);
        case 'pass':
        case 'decline':
        case 'lower':
          return 0;
      }
      return -10;
    }

    let best, highest = -Infinity;
    for (const move of moves) {
      const value = score(move) + roll(JSON.stringify(move)) * 0.12;
      if (value > highest) {
        best = move;
        highest = value;
      }
    }
    return best || moves[0];
  }

  globalThis.HarborBot = { choose };
})();
