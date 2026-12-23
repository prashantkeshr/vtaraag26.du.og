/* Backgammon rules and computer player.
 * Points 1–24. Player 0 moves down (24 → 1, home 1–6), player 1 moves up.
 * s.p[i] > 0 counts player 0's checkers, < 0 player 1's. bar and off are [p0, p1]. */
(function (root) {
  'use strict';
  function setup() { var p = new Array(25).fill(0); p[24] = 2; p[13] = 5; p[8] = 3; p[6] = 5; p[1] = -2; p[12] = -5; p[17] = -3; p[19] = -5; return { p: p, bar: [0, 0], off: [0, 0] }; }
  function clone(s) { return { p: s.p.slice(), bar: s.bar.slice(), off: s.off.slice() }; }
  function sg(w) { return w ? -1 : 1; }
  /** A point as seen by player w: 1 is always the last point before bearing off. */
  function rel(w, i) { return w ? 25 - i : i; }
  function count(s, w, i) { return Math.max(0, s.p[i] * sg(w)); }
  function allHome(s, w) { if (s.bar[w]) return false; for (var r = 7; r < 25; r++) if (count(s, w, rel(w, r))) return false; return true; }
  /** Destination of one checker: point number, 'off', or null when blocked. from: point or 'bar'. */
  function dest(s, w, from, d) {
    if (s.bar[w] && from !== 'bar') return null;
    var r = from === 'bar' ? 25 : rel(w, from), t = r - d;
    if (from !== 'bar' && !count(s, w, from)) return null;
    if (from === 'bar' && !s.bar[w]) return null;
    if (t > 0) return s.p[rel(w, t)] * sg(w) < -1 ? null : rel(w, t);
    if (!allHome(s, w)) return null;
    if (t < 0) for (var k = r + 1; k < 7; k++) if (count(s, w, rel(w, k))) return null;
    return 'off';
  }
  function apply(s, w, from, to) {
    var g = sg(w), hit = false;
    if (from === 'bar') s.bar[w]--; else s.p[from] -= g;
    if (to === 'off') s.off[w]++;
    else { if (s.p[to] === -g) { s.p[to] = 0; s.bar[1 - w]++; hit = true; } s.p[to] += g; }
    return hit;
  }
  function singles(s, w, d) {
    var out = [];
    if (s.bar[w]) { var t = dest(s, w, 'bar', d); if (t !== null) out.push(['bar', t]); return out; }
    for (var i = 1; i < 25; i++) if (count(s, w, i)) { t = dest(s, w, i, d); if (t !== null) out.push([i, t]); }
    return out;
  }
  function key(s) { return s.p.join() + '|' + s.bar + '|' + s.off; }
  /** Every distinct complete turn: [{ moves: [[from, to, die]], s }]. Uses as many dice as the rules demand. */
  function turns(s, w, dice) {
    var best = 0, out = [], seen = {};
    function walk(s, dice, moves) {
      var any = false;
      dice.forEach(function (d, i) {
        if (dice.indexOf(d) !== i) return;
        singles(s, w, d).forEach(function (m) { any = true; var n = clone(s); apply(n, w, m[0], m[1]); walk(n, dice.filter(function (_, k) { return k !== i; }), moves.concat([[m[0], m[1], d]])); });
      });
      if (any || !moves.length) return;
      best = Math.max(best, moves.length);
      var k = moves.length + key(s) + (moves.length === 1 ? moves[0][2] : ''); if (!seen[k]) { seen[k] = 1; out.push({ moves: moves, s: s }); }
    }
    walk(s, dice, []);
    out = out.filter(function (o) { return o.moves.length === best; });
    // If only one die can be played it must be the larger one when possible.
    if (best === 1 && dice.length === 2) { var hi = Math.max(dice[0], dice[1]), h = out.filter(function (o) { return o.moves[0][2] === hi; }); if (h.length) out = h; }
    return out;
  }
  /** Moves allowed next, given that the whole turn must still use as many dice as possible: [[from, to, die]] */
  function legal(s, w, dice) {
    var need = 0, list = [], full = turns(s, w, dice); if (!full.length) return [];
    need = full[0].moves.length;
    var only = need === 1 && dice.length === 2 ? full[0].moves[0][2] : 0;
    dice.forEach(function (d, i) {
      if (dice.indexOf(d) !== i || (only && d !== only)) return;
      singles(s, w, d).forEach(function (m) { var n = clone(s); apply(n, w, m[0], m[1]); var rest = dice.filter(function (_, k) { return k !== i; }), t = turns(n, w, rest); if ((t.length ? t[0].moves.length : 0) + 1 === need) list.push([m[0], m[1], d]); });
    });
    return list;
  }
  function pips(s, w) { var n = s.bar[w] * 25; for (var r = 1; r < 25; r++) n += r * count(s, w, rel(w, r)); return n; }
  /** Chance out of 36 that a blot at rel point r (player w) is hit next turn, roughly, blocks included. */
  function shots(s, w, i) {
    var o = 1 - w, n = 0, src = {}, t = rel(o, i);
    for (var r = t + 1; r < 26; r++) if (r === 25 ? s.bar[o] : count(s, o, rel(o, r))) src[r - t] = 1;
    function open(r) { return s.p[rel(o, r)] * sg(o) > -2; }
    for (var a = 1; a < 7; a++) for (var b = 1; b < 7; b++) {
      if (src[a] || src[b]) { n++; continue; }
      if (a !== b) { if (src[a + b] && (open(t + a) || open(t + b))) n++; }
      else if ((src[2 * a] && open(t + a)) || (src[3 * a] && open(t + a) && open(t + 2 * a)) || (src[4 * a] && open(t + a) && open(t + 2 * a) && open(t + 3 * a))) n++;
    }
    return n / 36;
  }
  function contact(s) { var a = s.bar[0] ? 25 : 0, b = s.bar[1] ? 0 : 25, i; for (i = 1; i < 25; i++) { if (s.p[i] > 0) a = Math.max(a, i); if (s.p[i] < 0) b = Math.min(b, i); } return a > b; }
  function value(s, w) {
    var o = 1 - w, v = pips(s, o) - pips(s, w) + s.off[w] * 6 - s.off[o] * 6, r, c;
    if (s.off[w] === 15) return 1e5;
    if (!contact(s)) { for (r = 1; r < 7; r++) if (!count(s, w, rel(w, r))) v -= 1.5; return v; }
    [w, o].forEach(function (q) {
      var g = q === w ? 1 : -1, run = 0, home = 0;
      for (r = 1; r < 25; r++) {
        c = count(s, q, rel(q, r));
        if (c > 1) { run++; if (r < 7) home++; v += g * (r < 7 ? 5 + (r > 3 ? 3 : 0) : r < 12 ? 4 : r > 17 ? 3 + (r < 22 ? 4 : 0) : 1.5); if (run > 2) v += g * run * 1.6; } else run = 0;
        if (c > 4) v -= g * (c - 4) * 1.6;
      }
      v += g * s.bar[1 - q] * (6 + home * 5);
    });
    var strong = 0; for (r = 1; r < 7; r++) if (count(s, o, rel(o, r)) > 1) strong++;
    for (r = 1; r < 25; r++) if (count(s, w, rel(w, r)) === 1) v -= shots(s, w, rel(w, r)) * ((25 - r) * 0.9 + 7 + strong * 4);
    return v;
  }
  function choose(s, w, dice, noise) {
    var t = turns(s, w, dice), best = null, bv = -1e9;
    t.forEach(function (x) { var v = value(x.s, w) + (Math.random() - 0.5) * 2 * (noise || 0); if (v > bv) { bv = v; best = x; } });
    return best;
  }
  root.Backgammon = { setup: setup, clone: clone, rel: rel, count: count, allHome: allHome, dest: dest, apply: apply, singles: singles, turns: turns, legal: legal, pips: pips, value: value, choose: choose };
})(typeof window !== 'undefined' ? window : globalThis);
