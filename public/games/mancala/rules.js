/* Mancala (Kalah rules, 6 pits, 4 seeds). Pits 0–5 and store 6 belong to player 0, pits 7–12 and store 13 to player 1. */
(function (root) {
  'use strict';
  function setup() { return [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0]; }
  function store(p) { return p ? 13 : 6; }
  function legal(b, p) { var o = []; for (var i = p * 7; i < p * 7 + 6; i++) if (b[i]) o.push(i); return o; }
  /** Sows pit i. Mutates b. Returns { path, again, capture: null | [last pit, opposite pit], over, swept } */
  function sow(b, p, i) {
    var n = b[i], path = [], k = i, r = { path: path, again: false, capture: null, over: false, swept: 0 };
    b[i] = 0;
    while (n) { k = (k + 1) % 14; if (k === store(1 - p)) continue; b[k]++; path.push(k); n--; }
    r.again = k === store(p);
    if (k >= p * 7 && k < p * 7 + 6 && b[k] === 1 && b[12 - k]) { r.capture = [k, 12 - k]; b[store(p)] += 1 + b[12 - k]; b[k] = b[12 - k] = 0; }
    if (!legal(b, 0).length || !legal(b, 1).length) {
      r.over = true;
      for (var q = 0; q < 2; q++) for (var j = q * 7; j < q * 7 + 6; j++) { r.swept += b[j]; b[store(q)] += b[j]; b[j] = 0; }
    }
    return r;
  }
  function search(b, p, me, depth, alpha, beta) {
    var m = legal(b, p); if (!m.length || !depth) return b[store(me)] - b[store(1 - me)];
    var best = p === me ? -99 : 99;
    for (var k = m.length - 1; k >= 0; k--) {
      var c = b.slice(), r = sow(c, p, m[k]), v = r.over ? (c[store(me)] - c[store(1 - me)]) * 1.01 : search(c, r.again ? p : 1 - p, me, depth - 1, alpha, beta);
      if (p === me) { if (v > best) best = v; if (v > alpha) alpha = v; } else { if (v < best) best = v; if (v < beta) beta = v; }
      if (alpha >= beta) break;
    }
    return best;
  }
  /** level: 0 easy, 1 medium, 2 hard */
  function choose(b, p, level) {
    var m = legal(b, p), best = -999, pick = m[0];
    if (level === 0 && Math.random() < 0.45) return m[Math.random() * m.length | 0];
    m.forEach(function (i) { var c = b.slice(), r = sow(c, p, i), v = search(c, r.again ? p : 1 - p, p, [1, 3, 9][level], -99, 99) + Math.random() * 0.3; if (v > best) { best = v; pick = i; } });
    return pick;
  }
  root.Mancala = { setup: setup, store: store, legal: legal, sow: sow, choose: choose };
})(typeof window !== 'undefined' ? window : globalThis);
