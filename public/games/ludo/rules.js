/* Ludo rules, kept apart from the board so they can be tested on their own.
 *
 * Progress of a token: -1 in the yard, 0–50 on the shared track (0 is the
 * player's own start square), 51–55 in the home column, 56 finished.
 * Players: 0 red, 1 green, 2 yellow, 3 blue, clockwise. */
(function (root) {
  'use strict';
  var HOME = 56;
  var TRACK = [];
  function run(x, y, dx, dy, n) { for (var i = 0; i < n; i++) TRACK.push([x + dx * i, y + dy * i]); }
  run(1, 6, 1, 0, 5); run(6, 5, 0, -1, 6); run(7, 0, 1, 0, 1); run(8, 0, 0, 1, 6); run(9, 6, 1, 0, 6); run(14, 7, 0, 1, 1);
  run(14, 8, -1, 0, 6); run(8, 9, 0, 1, 6); run(7, 14, -1, 0, 1); run(6, 14, 0, -1, 6); run(5, 8, -1, 0, 6); run(0, 7, 0, -1, 2);
  var LANE = [[1, 7, 1, 0], [7, 1, 0, 1], [13, 7, -1, 0], [7, 13, 0, -1]];
  var SAFE = {};
  [0, 8, 13, 21, 26, 34, 39, 47].forEach(function (i) { SAFE[i] = true; });

  /** Shared-track index of a token, or -1 when it is off the shared track. */
  function abs(p, prog) { return prog < 0 || prog > 50 ? -1 : (prog + p * 13) % 52; }
  /** Board cell [column, row] for a token on the track or in its home column. */
  function cell(p, prog) { if (prog <= 50) return TRACK[abs(p, prog)]; var l = LANE[p], k = prog - 51; return [l[0] + l[2] * k, l[1] + l[3] * k]; }

  function legal(tokens, p, roll) {
    var out = [];
    tokens[p].forEach(function (t, i) { if (t < 0 ? roll === 6 : t < HOME && t + roll <= HOME) out.push(i); });
    return out;
  }

  /** Applies a move. Returns { from, to, captured: [[player, token]], home, again }. Mutates tokens. */
  function move(tokens, p, i, roll) {
    var from = tokens[p][i], to = from < 0 ? 0 : from + roll, captured = [], a = abs(p, to);
    tokens[p][i] = to;
    if (a >= 0 && !SAFE[a]) tokens.forEach(function (ts, q) { if (ts && q !== p) ts.forEach(function (t, k) { if (abs(q, t) === a) { ts[k] = -1; captured.push([q, k]); } }); });
    var home = to === HOME;
    return { from: from, to: to, captured: captured, home: home, again: roll === 6 || home || captured.length > 0 };
  }

  /** How many opposing tokens could hit this square with one roll. */
  function danger(tokens, p, prog) {
    var a = abs(p, prog), n = 0;
    if (a < 0 || SAFE[a]) return 0;
    tokens.forEach(function (ts, q) { if (ts && q !== p) ts.forEach(function (t) { if (t < 0 || t > 50) return; var gap = (a - abs(q, t) + 52) % 52; if (gap >= 1 && gap <= 6 && t + gap <= 50) n++; }); });
    return n;
  }

  /** Computer player: weighs captures, safety, finishing and progress. */
  function choose(tokens, p, roll) {
    var best = null, top = -Infinity;
    legal(tokens, p, roll).forEach(function (i) {
      var copy = tokens.map(function (t) { return t && t.slice(); }), lost = 0;
      tokens.forEach(function (ts, q) { if (ts && q !== p) ts.forEach(function (t) { var a = abs(q, t); if (a >= 0 && !SAFE[a] && a === abs(p, tokens[p][i] < 0 ? 0 : tokens[p][i] + roll)) lost = Math.max(lost, t); }); });
      var r = move(copy, p, i, roll), v = r.to * 0.3;
      if (r.captured.length) v += 60 + lost;
      if (r.home) v += 45;
      if (r.from < 0) v += 40;
      if (r.from <= 50 && r.to > 50) v += 28;
      if (r.to <= 50 && SAFE[abs(p, r.to)]) v += 14;
      v += danger(tokens, p, r.from) * (12 + r.from * 0.5) - danger(copy, p, r.to) * (12 + r.to * 0.5);
      v += Math.random() * 3;
      if (v > top) { top = v; best = i; }
    });
    return best;
  }

  var api = { HOME: HOME, TRACK: TRACK, SAFE: SAFE, LANE: LANE, abs: abs, cell: cell, legal: legal, move: move, danger: danger, choose: choose };
  if (typeof module !== 'undefined') module.exports = api; else root.Ludo = api;
})(this);
