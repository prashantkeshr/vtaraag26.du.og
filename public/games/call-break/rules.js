/* Call Break rules and computer players. Cards { s, r }: suits 0 spades (always trump), 1 hearts, 2 clubs, 3 diamonds; r 2–14. */
(function (root) {
  'use strict';
  function deal() {
    for (;;) {
      var d = [], h = [[], [], [], []], i, j, t; for (var s = 0; s < 4; s++) for (var r = 2; r < 15; r++) d.push({ s: s, r: r });
      for (i = 51; i > 0; i--) { j = Math.random() * (i + 1) | 0; t = d[i]; d[i] = d[j]; d[j] = t; }
      d.forEach(function (c, i) { h[i % 4].push(c); });
      h.forEach(function (x) { x.sort(function (a, b) { return order(a.s) - order(b.s) || b.r - a.r; }); });
      // A hand with no spade is thrown in and dealt again.
      if (h.every(function (x) { return x.some(function (c) { return c.s === 0; }); })) return h;
    }
  }
  function order(s) { return [0, 1, 2, 3][s]; }
  function beats(a, b) { return a.s === b.s ? a.r > b.r : a.s === 0; }
  /** trick: [{ p, c }]. Returns the index in the trick that is winning. */
  function winning(trick) { var w = 0; for (var i = 1; i < trick.length; i++) if (beats(trick[i].c, trick[w].c)) w = i; return w; }
  /** Follow suit and beat the best card if you can; with none of the suit, trump if that would win. */
  function legal(hand, trick) {
    if (!trick.length) return hand.slice();
    var lead = trick[0].c.s, top = trick[winning(trick)].c, same = hand.filter(function (c) { return c.s === lead; });
    if (same.length) { var up = same.filter(function (c) { return beats(c, top); }); return up.length ? up : same; }
    var tr = hand.filter(function (c) { return c.s === 0 && beats(c, top); });
    return tr.length ? tr : hand.slice();
  }
  function bid(hand) {
    var n = 0, sp = hand.filter(function (c) { return c.s === 0; });
    for (var s = 1; s < 4; s++) { var x = hand.filter(function (c) { return c.s === s; }), l = x.length; x.forEach(function (c) { if (c.r === 14) n += l < 6 ? 0.95 : 0.7; else if (c.r === 13) n += l > 1 && l < 6 ? 0.7 : 0.3; else if (c.r === 12) n += l > 2 && l < 5 ? 0.3 : 0.05; }); if (l < 3 && sp.length > 2) n += (3 - l) * 0.45; }
    sp.forEach(function (c) { n += c.r === 14 ? 1 : c.r === 13 ? 0.95 : c.r === 12 ? 0.75 : c.r > 9 ? 0.45 : 0.15; });
    n += Math.max(0, sp.length - 3) * 0.6;
    return Math.max(1, Math.min(8, Math.floor(n + 0.15)));
  }
  /** seen: cards already played (including this trick). need: tricks still wanted. */
  function choose(hand, trick, seen, need) {
    var ok = legal(hand, trick), low = ok.slice().sort(function (a, b) { return (a.s === 0) - (b.s === 0) || a.r - b.r; });
    function boss(c) { for (var r = c.r + 1; r < 15; r++) if (!has(seen, c.s, r) && !has(hand, c.s, r)) return false; return true; }
    if (ok.length === 1) return ok[0];
    if (!trick.length) {
      var top = ok.filter(function (c) { return c.s && boss(c); }); if (top.length && need > 0) return top.sort(function (a, b) { return len(a.s) - len(b.s); })[0];
      var ts = ok.filter(function (c) { return c.s === 0 && boss(c); }); if (ts.length && need > 0 && hand.length < 8) return ts[0];
      var side = low.filter(function (c) { return c.s; }); if (!side.length) return low[0];
      return side.sort(function (a, b) { return len(a.s) - len(b.s) + (a.r - b.r) * 0.25; })[0];
    }
    var wins = ok.filter(function (c) { return beats(c, trick[winning(trick)].c); });
    if (!wins.length) return low[0];
    wins.sort(function (a, b) { return a.r - b.r; });
    if (trick.length === 3 || wins[0].s === 0) return wins[0];
    var b = wins.filter(boss); return b.length ? b[0] : wins[0];
    function len(s) { return hand.filter(function (c) { return c.s === s; }).length; }
  }
  function has(l, s, r) { return l.some(function (c) { return c.s === s && c.r === r; }); }
  /** Scores in tenths, so 4 bid and 6 won is 42. */
  function score(bid, won) { return won < bid ? -bid * 10 : bid * 10 + (won - bid); }
  root.CallBreak = { deal: deal, beats: beats, winning: winning, legal: legal, bid: bid, choose: choose, score: score };
})(typeof window !== 'undefined' ? window : globalThis);
