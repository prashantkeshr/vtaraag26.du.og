/* Dominoes (double-six): draw and block games. A tile is [a, b] with a <= b. */
(function (root) {
  'use strict';
  function deck() { var d = []; for (var a = 0; a < 7; a++) for (var b = a; b < 7; b++) d.push([a, b]); for (var i = 27; i > 0; i--) { var j = Math.random() * (i + 1) | 0, t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
  /** Chain: { ends: [left, right] | null, left: [tiles], right: [tiles], first } each placed tile stored [inner, outer]. */
  function deal(n) { var d = deck(), h = []; for (var i = 0; i < n; i++) h.push(d.splice(0, 7)); return { hands: h, bone: d, ends: null, first: null, arms: [[], []], passes: 0, knows: h.map(function () { return []; }) }; }
  function opener(g) { var best = -1, who = 0, tile = 0; g.hands.forEach(function (h, p) { h.forEach(function (t, i) { var v = t[0] === t[1] ? 100 + t[0] : t[0] + t[1]; if (v > best) { best = v; who = p; tile = i; } }); }); return { p: who, i: tile }; }
  function sides(g, t) { if (!g.ends) return [0]; var o = []; if (t[0] === g.ends[0] || t[1] === g.ends[0]) o.push(0); if (t[0] === g.ends[1] || t[1] === g.ends[1]) o.push(1); return o; }
  function moves(g, p) { var o = []; g.hands[p].forEach(function (t, i) { sides(g, t).forEach(function (s) { o.push([i, s]); }); }); return o; }
  function play(g, p, i, s) {
    var t = g.hands[p].splice(i, 1)[0]; g.passes = 0;
    if (!g.ends) { g.first = t; g.ends = [t[0], t[1]]; return t; }
    var inner = g.ends[s], outer = t[0] === inner ? t[1] : t[0]; g.arms[s].push([inner, outer]); g.ends[s] = outer; return t;
  }
  function pips(h) { return h.reduce(function (n, t) { return n + t[0] + t[1]; }, 0); }
  function choose(g, p) {
    var m = moves(g, p), h = g.hands[p], next = (p + 1) % g.hands.length, best = null, bv = -1e9;
    m.forEach(function (q) {
      var t = h[q[0]], v = (t[0] + t[1]) * 0.8 + (t[0] === t[1] ? 4 : 0), e = g.ends ? g.ends.slice() : t.slice();
      if (g.ends) e[q[1]] = t[0] === e[q[1]] ? t[1] : t[0];
      // Keep ends we can follow, and leave numbers the next player has already failed on.
      h.forEach(function (x, i) { if (i !== q[0] && e.some(function (n) { return x[0] === n || x[1] === n; })) v += 2.2; });
      e.forEach(function (n) { if (g.knows[next].indexOf(n) >= 0) v += 5; });
      v += Math.random() * 0.5; if (v > bv) { bv = v; best = q; }
    });
    return best;
  }
  /** Positions the chain in half-tile units. hw: half width of the table. Returns tiles { t, x, y, rot, id } and the two open ends. */
  function layout(g, hw) {
    var out = [], open = []; if (!g.first) return { tiles: out, open: [] };
    var dbl = g.first[0] === g.first[1];
    out.push({ t: g.first, x: 0, y: 0, rot: dbl ? 90 : 0 });
    [0, 1].forEach(function (s) {
      var g0 = s ? 1 : -1, dir = g0, cx = (dbl ? 0.5 : 1) * g0, cy = 0, down = 0;
      function put(t) {
        var d = t && t[0] === t[1], r;
        if (!down && Math.abs(cx + dir * 2) > hw && cx * dir > 0) down = 2;
        if (down) {
          // Two tiles run vertically at the edge, then the row turns back.
          if (down === 2) { r = { x: cx + dir * 0.5, y: cy + g0 * 0.5, rot: g0 > 0 ? 90 : -90 }; cx += dir * 0.5; cy += g0 * 1.5; down = 1; }
          else { r = { x: cx, y: cy + g0, rot: g0 > 0 ? 90 : -90 }; cy += g0 * 1.5; cx -= dir * 0.5; dir = -dir; down = 0; }
        } else if (d) { r = { x: cx + dir * 0.5, y: cy, rot: 90 }; cx += dir; }
        else { r = { x: cx + dir, y: cy, rot: dir > 0 ? 0 : 180 }; cx += dir * 2; }
        return r;
      }
      g.arms[s].forEach(function (t) { var r = put(t); r.t = t; out.push(r); });
      open.push(put(null));
    });
    return { tiles: out, open: open };
  }
  root.Dominoes = { deal: deal, opener: opener, sides: sides, moves: moves, play: play, pips: pips, choose: choose, layout: layout };
})(typeof window !== 'undefined' ? window : globalThis);
