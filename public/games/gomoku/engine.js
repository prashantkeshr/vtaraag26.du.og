/* Gomoku rules and computer player. Board: Int8Array(225), 0 empty, 1 black, 2 white. Five or more in a row wins. */
(function (root) {
  'use strict';
  var N = 15, DIR = [[1, 0], [0, 1], [1, 1], [1, -1]];
  function win(b, i) {
    var x = i % N, y = i / N | 0, c = b[i]; if (!c) return null;
    for (var d = 0; d < 4; d++) {
      var line = [i], k, u, v;
      for (k = 1; (u = x + DIR[d][0] * k) >= 0 && u < N && (v = y + DIR[d][1] * k) >= 0 && v < N && b[v * N + u] === c; k++) line.push(v * N + u);
      for (k = 1; (u = x - DIR[d][0] * k) >= 0 && u < N && (v = y - DIR[d][1] * k) >= 0 && v < N && b[v * N + u] === c; k++) line.unshift(v * N + u);
      if (line.length > 4) return line;
    }
    return null;
  }
  // Worth of a stone at i for colour c, from the shape it makes in each direction.
  var OPEN = [0, 2, 24, 420, 12000, 200000], HALF = [0, 0.5, 6, 70, 2200, 200000];
  function cell(b, i, c) {
    var x = i % N, y = i / N | 0, sum = 0, threes = 0, fours = 0;
    for (var d = 0; d < 4; d++) {
      var dx = DIR[d][0], dy = DIR[d][1], best = 0, n = 1, ends = 0, gapped = 0, k, u, v, s, run, gap;
      var arms = [1, -1].map(function (g) {
        run = 0; gap = 0; var after = 0, open = false;
        for (k = 1; k < 6; k++) {
          u = x + dx * k * g; v = y + dy * k * g; s = u < 0 || v < 0 || u >= N || v >= N ? 3 : b[v * N + u];
          if (s === c) { if (gap) after++; else run++; } else if (s === 0) { if (gap) { open = true; break; } gap = 1; if (k === 5) open = true; } else break;
        }
        return { run: run, end: gap ? 1 : 0, after: after, open2: open };
      });
      n = 1 + arms[0].run + arms[1].run; ends = arms[0].end + arms[1].end;
      best = n > 4 ? OPEN[5] : ends === 2 ? OPEN[n] : ends === 1 ? HALF[n] : 0;
      arms.forEach(function (a) { if (!a.after || n > 4) return; var t = n + a.after; gapped = Math.max(gapped, t > 3 ? HALF[4] : ends === 2 && a.open2 ? OPEN[t] * 0.8 : HALF[t]); });
      best = Math.max(best, gapped);
      if (best >= OPEN[4]) fours += 2; else if (best >= HALF[4]) fours++; else if (best >= OPEN[3] * 0.8) threes++;
      sum += best;
    }
    if (fours > 1) sum += 9000; else if (fours && threes) sum += 7000; else if (threes > 1) sum += 2600;
    return sum;
  }
  function near(b) {
    var out = [], any = false;
    for (var i = 0; i < 225; i++) {
      if (b[i]) { any = true; continue; }
      var x = i % N, y = i / N | 0, ok = false;
      for (var dy = -2; dy < 3 && !ok; dy++) for (var dx = -2; dx < 3; dx++) { var u = x + dx, v = y + dy; if (u >= 0 && v >= 0 && u < N && v < N && b[v * N + u]) { ok = true; break; } }
      if (ok) out.push(i);
    }
    if (any && !out.length) for (i = 0; i < 225; i++) if (!b[i]) out.push(i); // only far crossings left
    return any ? out : [112];
  }
  function ranked(b, c, w, n) {
    var l = near(b).map(function (i) { var a = cell(b, i, c), d = cell(b, i, 3 - c); return { i: i, a: a, d: d, v: a * 1.1 + d * w }; });
    l.sort(function (p, q) { return q.v - p.v; }); return l.slice(0, n);
  }
  function search(b, c, depth, alpha, beta) {
    var l = ranked(b, c, 0.9, 7); if (!l.length) return 0;
    if (l[0].a >= 200000 || l.some(function (m) { return m.a >= 200000; })) return 1e6 + depth;
    if (!depth) return l[0].a - l[0].d * 0.55;
    var must = l.filter(function (m) { return m.d >= 200000; }); if (must.length) l = must;
    var best = -1e9;
    for (var k = 0; k < l.length; k++) { b[l[k].i] = c; var v = -search(b, 3 - c, depth - 1, -beta, -alpha); b[l[k].i] = 0; if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break; }
    return best;
  }
  /** level: 0 easy, 1 medium, 2 hard */
  function choose(b, c, level) {
    var l = ranked(b, c, level ? 0.95 : 0.6, level === 2 ? 10 : 12), k;
    if (l.length === 1) return l[0].i;
    for (k = 0; k < l.length; k++) if (l[k].a >= 200000) return l[k].i;
    var stop = l.filter(function (m) { return m.d >= 200000; }); if (stop.length) return stop[0].i;
    if (level === 0) { l = l.slice(0, 6); var t = l.filter(function (m) { return m.v >= l[0].v * 0.25; }); return t[Math.random() * t.length | 0].i; }
    if (level === 1) { l = l.filter(function (m) { return m.v >= l[0].v * 0.9; }); return l[Math.random() * l.length | 0].i; }
    var best = -1e9, pick = l[0].i;
    l.forEach(function (m) { b[m.i] = c; var v = -search(b, 3 - c, 4, -1e9, -best) + m.v * 0.001; b[m.i] = 0; if (v > best) { best = v; pick = m.i; } });
    return pick;
  }
  root.Gomoku = { N: N, win: win, choose: choose, cell: cell };
})(typeof window !== 'undefined' ? window : globalThis);
