/* Carrom rules and computer player. Units are millimetres on a 740 mm board.
 * Player 0 sits at the bottom with white, player 1 at the top with black.
 * Balls: 0 striker, 1 queen, 2–10 white, 11–19 black. */
(function (root) {
  'use strict';
  var World = root.DiscWorld;
  var S = 740, CR = 15.9, SR = 20.65, BASE = 622.6, LO = 151, HI = 589, PC = 24, VMAX = 2700;
  var OPT = { friction: 900, eBall: 0.93, eWall: 0.72, slide: 0,
    segs: [[0, 0, S, 0], [S, 0, S, S], [S, S, 0, S], [0, S, 0, 0]], bounds: [-5, -5, S + 5, S + 5], play: [0, 0, S, S],
    pockets: [[PC, PC], [S - PC, PC], [S - PC, S - PC], [PC, S - PC]].map(function (p) { return { x: p[0], y: p[1], r: 19 }; }) };

  function setup(rot) {
    var b = [{ x: S / 2, y: BASE, r: SR, m: 2.7 }, { x: S / 2, y: S / 2, r: CR }], W = [], K = [], d = CR * 2 + 0.3;
    rot = rot || 0;
    for (var i = 0; i < 6; i++) {
      var a = rot + i * Math.PI / 3, a2 = a + Math.PI / 3, c = [Math.cos(a), Math.sin(a)], e = [Math.cos(a2), Math.sin(a2)];
      (i % 2 ? K : W).push([c[0] * d, c[1] * d]);
      W.push([c[0] * 2 * d, c[1] * 2 * d]);
      K.push([(c[0] + e[0]) * d, (c[1] + e[1]) * d]);
    }
    W.concat(K).forEach(function (p) { b.push({ x: S / 2 + p[0], y: S / 2 + p[1], r: CR }); });
    b.forEach(function (x, i) { x.id = i; });
    return new World(Object.assign({ balls: b }, OPT));
  }
  function color(i) { return i === 0 ? 's' : i === 1 ? 'q' : i < 11 ? 0 : 1; }
  function left(w, p) { var n = 0; for (var i = 2 + p * 9; i < 11 + p * 9; i++) if (w.balls[i].on) n++; return n; }
  function newState() { return { turn: 0, queen: null, pending: null, over: null, debt: [0, 0] }; }
  function baseY(p) { return p ? S - BASE : BASE; }
  function free(w, x, p) { return !w.balls.some(function (b, i) { return i && b.on && Math.hypot(b.x - x, b.y - baseY(p)) < b.r + SR + 0.5; }); }
  /** Closest legal striker position to x on the player's baseline. */
  function spot(w, x, p) { for (var d = 0; d < HI - LO; d += 2) { if (x + d <= HI && x + d >= LO && free(w, x + d, p)) return x + d; if (x - d >= LO && x - d <= HI && free(w, x - d, p)) return x - d; } return S / 2; }
  /** Puts a pocketed coin back as near the centre as it fits. */
  function respot(w, i) {
    var b = w.balls[i];
    for (var r = 0; r < 300; r += 6) for (var a = 0; a < 6.28; a += r ? 0.4 : 7) {
      var x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r;
      if (!w.balls.some(function (o, k) { return k && k !== i && o.on && Math.hypot(o.x - x, o.y - y) < o.r + b.r + 0.3; })) { b.x = x; b.y = y; b.vx = b.vy = 0; b.on = true; return; }
    }
  }
  function returnOne(w, p) { for (var i = 2 + p * 9; i < 11 + p * 9; i++) if (!w.balls[i].on) { respot(w, i); return true; } return false; }

  /** Applies the rules once everything has stopped. pots: ids in the order they fell.
   *  Mutates world and state. Returns { again, note, foul }. */
  function judge(w, st, pots) {
    var p = st.turn, o = 1 - p, own = pots.filter(function (i) { return color(i) === p; }), opp = pots.filter(function (i) { return color(i) === o; });
    var foul = pots.indexOf(0) >= 0, queen = pots.indexOf(1) >= 0, note = '', again = own.length > 0, had = 9 - left(w, p) - own.length;
    if (foul) {
      own.forEach(function (i) { respot(w, i); });
      if (queen) { respot(w, 1); queen = false; }
      if (st.pending === p) { respot(w, 1); st.pending = null; }
      if (!returnOne(w, p)) st.debt[p]++;
      again = false; note = 'Foul: striker pocketed. One coin goes back.';
    } else {
      if (queen) {
        if (own.length) { st.queen = p; note = 'Queen pocketed and covered!'; }
        else if (had < 1) { respot(w, 1); note = 'Pocket one of your own coins before the queen.'; }
        else { st.pending = p; again = true; note = 'Queen pocketed. Now cover it with your own coin.'; }
      } else if (st.pending === p) {
        st.pending = null;
        if (own.length) { st.queen = p; note = 'Queen covered!'; } else { respot(w, 1); note = 'Queen not covered. It returns to the centre.'; }
      }
      while (own.length && st.debt[p] > 0 && left(w, p) < 9) { returnOne(w, p); st.debt[p]--; }
      if (!note && opp.length && !own.length) note = 'That was the other player’s coin.';
    }
    // The last coin cannot go before the queen has been covered.
    [p, o].forEach(function (q) {
      if (left(w, q) === 0 && st.queen === null) { returnOne(w, q); if (q === p) again = false; note = 'The queen must be covered before the last coin. One coin goes back.'; }
    });
    if (left(w, p) === 0) finish(p); else if (left(w, o) === 0) finish(o);
    function finish(q) { st.over = { winner: q, points: left(w, 1 - q) + (st.queen === q ? 3 : 0) }; }
    if (!again && !st.over) { st.turn = o; if (st.pending !== null) st.pending = null; }
    return { again: again, note: note, foul: foul };
  }

  function shoot(w, x, p, ang, pow) { var s = w.balls[0]; s.on = true; s.x = x; s.y = baseY(p); var v = 250 + pow * (VMAX - 250); s.vx = Math.cos(ang) * v; s.vy = Math.sin(ang) * v; }

  /** Candidate shots: direct ghost-coin aims at every coin and pocket, from several baseline positions. */
  function candidates(w, st) {
    var p = st.turn, y = baseY(p), out = [], ids = [];
    for (var i = 2 + p * 9; i < 11 + p * 9; i++) if (w.balls[i].on) ids.push(i);
    if (w.balls[1].on && left(w, p) < 9) ids.push(1);
    for (var x = LO; x <= HI; x += 36) {
      if (!free(w, x, p)) continue;
      ids.forEach(function (i) {
        var c = w.balls[i];
        OPT.pockets.forEach(function (k) {
          var dx = k.x - c.x, dy = k.y - c.y, d = Math.hypot(dx, dy); if (d < 1) return;
          dx /= d; dy /= d;
          var gx = c.x - dx * (CR + SR), gy = c.y - dy * (CR + SR), ax = gx - x, ay = gy - y, a = Math.hypot(ax, ay), cut = (ax * dx + ay * dy) / a;
          if (cut < 0.35) return;
          var ang = Math.atan2(ay, ax), t = w.trace(x, y, SR, ang, w.balls[0]);
          if (t.ball !== c) return;
          var need = Math.min(1, Math.sqrt(2 * 900 * (d * 1.5 / (cut * cut) + a)) * 1.02 / VMAX);
          out.push({ x: x, ang: ang, pow: Math.max(0.2, need), h: cut * 2 - d / 500 - a / 1500 });
          out.push({ x: x, ang: ang, pow: Math.min(1, need * 1.35 + 0.08), h: cut * 2 - d / 500 - a / 1500 - 0.2 });
        });
      });
    }
    out.sort(function (a, b) { return b.h - a.h; }); out = out.slice(0, 70);
    for (var n = 0; n < 24; n++) {
      var i2 = ids[Math.floor(Math.random() * ids.length)] || 1, b = w.balls[i2], x2 = spot(w, LO + Math.random() * (HI - LO), p);
      out.push({ x: x2, ang: Math.atan2(b.y - y, b.x - x2) + (Math.random() - 0.5) * 0.12, pow: 0.4 + Math.random() * 0.6 });
    }
    return out;
  }
  function score(w, st, c) {
    var q = w.clone(), s2 = JSON.parse(JSON.stringify(st)), p = st.turn; shoot(q, c.x, p, c.ang, c.pow);
    var pots = q.settle().filter(function (e) { return e[0] === 'pot'; }).map(function (e) { return e[1].id; });
    var r = judge(q, s2, pots), v = 0;
    if (s2.over) return s2.over.winner === p ? 1000 : -1000;
    v += (left(w, p) - left(q, p)) * 20 - (left(w, 1 - p) - left(q, 1 - p)) * 14 + (r.again ? 12 : 0) + (r.foul ? -30 : 0);
    if (s2.queen === p && st.queen !== p) v += 35; if (s2.pending === p) v += 8;
    // Prefer leaving own coins near pockets.
    for (var i = 2; i < 20; i++) if (q.balls[i].on) { var b = q.balls[i], near = Math.min(b.x, S - b.x) + Math.min(b.y, S - b.y); v += (color(i) === p ? 1 : -0.7) * Math.max(0, 300 - near) / 300; }
    return v;
  }
  var api = { S: S, CR: CR, SR: SR, LO: LO, HI: HI, OPT: OPT, setup: setup, color: color, left: left, newState: newState, baseY: baseY, free: free, spot: spot, judge: judge, shoot: shoot, candidates: candidates, score: score };
  root.Carrom = api;
})(typeof window !== 'undefined' ? window : globalThis);
