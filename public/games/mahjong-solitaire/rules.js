/* Mahjong Solitaire: layouts, free-tile test and a dealer that only makes solvable boards.
 * Positions are [x, y, z] in half-tile units; a tile covers 2 × 2 units. */
(function (root) {
  'use strict';
  function block(out, c0, c1, r0, r1, z) { for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) out.push([c * 2, r * 2, z]); }
  var LAYOUTS = {
    turtle: function () { var o = []; [[1, 12], [3, 10], [2, 11], [1, 12], [1, 12], [2, 11], [3, 10], [1, 12]].forEach(function (q, r) { block(o, q[0], q[1], r, r, 0); }); o.push([0, 7, 0], [26, 7, 0], [28, 7, 0]); block(o, 4, 9, 1, 6, 1); block(o, 5, 8, 2, 5, 2); block(o, 6, 7, 3, 4, 3); o.push([13, 7, 4]); return o; },
    tower: function () { var o = []; block(o, 0, 7, 0, 9, 0); block(o, 1, 6, 1, 8, 1); block(o, 2, 5, 3, 6, 2); return o; },
    bridge: function () { var o = []; block(o, 0, 11, 0, 5, 0); block(o, 0, 3, 1, 4, 1); block(o, 8, 11, 1, 4, 1); block(o, 4, 7, 2, 3, 1); block(o, 0.5, 2.5, 1, 4, 2); block(o, 8.5, 10.5, 1, 4, 2); block(o, 1, 2, 2, 3, 3); block(o, 9, 10, 2, 3, 3); return o; },
  };
  function free(pos, on, i) {
    var p = pos[i], L = false, R = false;
    for (var k = 0; k < pos.length; k++) {
      if (k === i || !on[k]) continue; var q = pos[k];
      if (q[2] === p[2] + 1 && Math.abs(q[0] - p[0]) < 2 && Math.abs(q[1] - p[1]) < 2) return false;
      if (q[2] === p[2] && Math.abs(q[1] - p[1]) < 2) { if (q[0] === p[0] - 2) L = true; else if (q[0] === p[0] + 2) R = true; }
    }
    return !(L && R);
  }
  /** Faces 0–33 come in fours; 34 is any flower, 35 any season. Returns 72 pairs of [face, variant]. */
  function pairs() { var o = []; for (var f = 0; f < 34; f++) o.push([[f, 0], [f, 0]], [[f, 0], [f, 0]]); [34, 35].forEach(function (f) { o.push([[f, 0], [f, 1]], [[f, 2], [f, 3]]); }); return o; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /** Fills the occupied positions with the given pairs by playing the board backwards, so a solution always exists. */
  function fill(pos, on, prs) {
    for (var tries = 0; tries < 400; tries++) {
      var live = on.slice(), out = new Array(pos.length).fill(null), ps = shuffle(prs.slice()), ok = true, order = [];
      while (ps.length) {
        var f = []; for (var i = 0; i < pos.length; i++) if (live[i] && free(pos, live, i)) f.push(i);
        if (f.length < 2) { ok = false; break; }
        // Taking from the highest layers first keeps the last tiles from being stacked on each other.
        f = shuffle(f).sort(function (a, b) { return pos[b][2] - pos[a][2] + (Math.random() - 0.5) * 3; });
        var p = ps.pop(); out[f[0]] = p[0]; out[f[1]] = p[1]; live[f[0]] = live[f[1]] = false; order.push([f[0], f[1]]);
      }
      if (ok) return { faces: out, order: order };
    }
    return null;
  }
  function match(a, b) { return a[0] === b[0]; }
  function moves(pos, on, faces) { var f = [], o = []; for (var i = 0; i < pos.length; i++) if (on[i] && free(pos, on, i)) f.push(i); for (i = 0; i < f.length; i++) for (var j = i + 1; j < f.length; j++) if (match(faces[f[i]], faces[f[j]])) o.push([f[i], f[j]]); return o; }
  root.Mahjong = { LAYOUTS: LAYOUTS, free: free, pairs: pairs, fill: fill, match: match, moves: moves };
})(typeof window !== 'undefined' ? window : globalThis);
