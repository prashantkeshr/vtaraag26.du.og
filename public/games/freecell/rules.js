/* FreeCell rules. Piles: 0–3 free cells, 4–7 foundations (spades, hearts, clubs, diamonds), 8–15 columns. */
(function (root) {
  'use strict';
  /** Numbered deals, using the widely shared 1–32000 numbering. */
  function deal(n) {
    var MAP = [2, 3, 1, 0], deck = [], P = [], seed = n, i; for (i = 0; i < 52; i++) deck.push([MAP[i % 4], Math.floor(i / 4) + 1, 1]); for (i = 0; i < 16; i++) P.push([]);
    for (i = 0; i < 52; i++) { seed = (Math.imul(seed, 214013) + 2531011) & 0x7fffffff; var left = 52 - i, j = (seed >> 16) % left; P[8 + i % 8].push(deck[j]); deck[j] = deck[left - 1]; }
    return P;
  }
  function red(c) { return c.s % 2; }
  function run(pl, k) { for (var i = k + 1; i < pl.length; i++) if (red(pl[i]) === red(pl[i - 1]) || pl[i].r !== pl[i - 1].r - 1) return false; return k < pl.length; }
  /** How many cards can be moved at once through the free cells and empty columns. */
  function room(P, toEmpty) { var c = 1, e = 0, i; for (i = 0; i < 4; i++) if (!P[i].length) c++; for (i = 8; i < 16; i++) if (!P[i].length) e++; return c * Math.pow(2, Math.max(0, e - (toEmpty ? 1 : 0))); }
  function canPick(P, p, k) { return p < 4 ? true : p < 8 ? false : run(P[p], k) && P[p].length - k <= room(P, false); }
  function fits(P, m, p) {
    var t = P[p][P[p].length - 1], c = m[0];
    if (p < 4) return m.length === 1 && !t; if (p < 8) return m.length === 1 && c.s === p - 4 && c.r === (t ? t.r + 1 : 1);
    return t ? red(t) !== red(c) && t.r === c.r + 1 && m.length <= room(P, false) : m.length <= room(P, true);
  }
  function target(P, p, k) {
    var m = P[p].slice(k), i; for (i = 4; i < 8; i++) if (fits(P, m, i)) return i;
    for (i = 8; i < 16; i++) if (i !== p && P[i].length && fits(P, m, i)) return i;
    for (i = 8; i < 16; i++) if (i !== p && !P[i].length && k > 0 && fits(P, m, i)) return i;
    if (p > 7) for (i = 0; i < 4; i++) if (fits(P, m, i)) return i;
    if (p < 4) for (i = 8; i < 16; i++) if (fits(P, m, i)) return i;
    return -1;
  }
  /** Sends a card up only when nothing left in play could still need it. */
  function auto(P) {
    for (var p = 0; p < 16; p++) { if (p > 3 && p < 8) continue; var k = P[p].length - 1, c = P[p][k]; if (!c) continue; var f = c.s + 4; if (!fits(P, [c], f)) continue; var o = c.s % 2 ? [4, 6] : [5, 7]; if (c.r < 3 || o.every(function (q) { return P[q].length >= c.r - 1; })) return { from: p, k: k, to: f }; }
    return null;
  }
  function hint(P) {
    var best = null, bv = -1e9, empty = P.slice(0, 4).filter(function (p) { return !p.length; }).length;
    function depth(pl, i) { var lo = 99; for (var j = 0; j < i; j++) lo = Math.min(lo, pl[j].r); return lo; }
    for (var p = 0; p < 16; p++) { if (p > 3 && p < 8) continue; for (var k = 0; k < P[p].length; k++) { if (!canPick(P, p, k)) continue; var m = P[p].slice(k); for (var t = 0; t < 16; t++) { if (t === p || !fits(P, m, t)) continue; var v;
      if (t > 3 && t < 8) v = 100; else if (t < 4) { if (p < 4) continue; v = empty > 1 ? 4 - depth(P[p], k) : -30; } else if (!P[t].length) { if (k === 0 || p < 4) continue; v = 6 + m.length - depth(P[p], k); } else { var u = P[p][k - 1]; if (u && p > 7 && red(u) !== red(m[0]) && u.r === m[0].r + 1) continue; v = 30 + m.length + (k === 0 && p > 7 ? 30 : 0) + (p < 4 ? 20 : 0) - depth(P[p], k); }
      if (v > bv) { bv = v; best = { p: p, k: k, to: t }; } } } }
    return best;
  }
  root.FreeCell = { deal: deal, canPick: canPick, fits: fits, target: target, auto: auto, hint: hint, room: room };
})(typeof window !== 'undefined' ? window : globalThis);
