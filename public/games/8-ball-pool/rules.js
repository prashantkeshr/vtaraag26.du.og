/* 8-ball rules and computer player. Table units: 1000 × 500 playing area.
 * Balls: 0 cue, 1–7 solids, 8 eight, 9–15 stripes. */
(function (root) {
  'use strict';
  var World = root.DiscWorld;
  var W = 1000, H = 500, R = 12.2, VMAX = 2500, c = 36, m = 27, SEG = [];
  function add(a, b, d, e) { SEG.push([a, b, d, e]); }
  // Cushions, with angled jaws at every pocket.
  [[0, -1], [H, 1]].forEach(function (q) {
    var y = q[0], s = q[1];
    add(c, y, W / 2 - m, y); add(W / 2 + m, y, W - c, y);
    add(c, y, c - 24, y + s * 24); add(W - c, y, W - c + 24, y + s * 24);
    add(W / 2 - m, y, W / 2 - m + 6, y + s * 28); add(W / 2 + m, y, W / 2 + m - 6, y + s * 28);
  });
  [[0, -1], [W, 1]].forEach(function (q) { var x = q[0], s = q[1]; add(x, c, x, H - c); add(x, c, x + s * 24, c - 24); add(x, H - c, x + s * 24, H - c + 24); });
  var POCKETS = [[-6, -6, 24], [W / 2, -16, 21], [W + 6, -6, 24], [W + 6, H + 6, 24], [W / 2, H + 16, 21], [-6, H + 6, 24]].map(function (p) { return { x: p[0], y: p[1], r: p[2] }; });
  // Where to aim an object ball so it drops cleanly.
  var AIM = [[8, 8], [W / 2, -2], [W - 8, 8], [W - 8, H - 8], [W / 2, H + 2], [8, H - 8]];
  var OPT = { segs: SEG, pockets: POCKETS, bounds: [-26, -26, W + 26, H + 26], play: [0, 0, W, H], friction: 95, eBall: 0.96, eWall: 0.78, slide: 900 };
  var HEAD = 250, FOOT = 730;

  function setup() {
    var b = [{ x: HEAD, y: H / 2, r: R, id: 0 }], ids = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15], spots = [], i, j;
    for (i = ids.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); var t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    for (i = 0; i < 5; i++) for (j = 0; j <= i; j++) spots.push([FOOT + i * R * 1.742, H / 2 + (j - i / 2) * R * 2.012]);
    // The eight sits in the middle; the back corners hold one solid and one stripe.
    var solid = ids.filter(function (x) { return x < 8; }), stripe = ids.filter(function (x) { return x > 8; }), order = [];
    order[4] = 8; order[10] = solid.pop(); order[14] = stripe.pop();
    var rest = solid.concat(stripe); for (i = rest.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
    for (i = 0; i < 15; i++) if (order[i] === undefined) order[i] = rest.pop();
    order.forEach(function (id, k) { b[id] = { x: spots[k][0], y: spots[k][1], r: R, id: id }; });
    return new World(Object.assign({ balls: b }, OPT));
  }
  function group(i) { return i === 0 || i === 8 ? -1 : i < 8 ? 0 : 1; }
  /** st.groups: null while the table is open, else [group of player 0, group of player 1] */
  function newState() { return { turn: 0, groups: null, breaking: true, hand: true, over: null }; }
  function left(w, g) { return w.balls.filter(function (b) { return b.on && group(b.id) === g; }).length; }
  function free(w, x, y, ignore) { return x >= R && y >= R && x <= W - R && y <= H - R && !w.balls.some(function (b) { return b.id !== 0 && b.id !== ignore && b.on && Math.hypot(b.x - x, b.y - y) < 2 * R + 0.2; }); }
  function place(w, id, x, y) { for (var d = 0; d < 700; d += 4) for (var a = 0; a < 6.28; a += d ? 0.35 : 7) { var nx = x + Math.cos(a) * d, ny = y + Math.sin(a) * d; if (free(w, nx, ny, id)) { var b = w.balls[id]; b.x = nx; b.y = ny; b.vx = b.vy = b.wx = b.wy = 0; b.on = true; return; } } }
  function targets(w, st) {
    var p = st.turn, open = w.balls.filter(function (b) { return b.on && b.id > 0; }).map(function (b) { return b.id; });
    if (!st.groups) return st.breaking ? open : open.filter(function (i) { return i !== 8; });
    var g = open.filter(function (i) { return group(i) === st.groups[p]; });
    return g.length ? g : [8];
  }
  /** Judges a finished shot from its event log. before: legal targets when the shot was played. */
  function judge(w, st, log, before) {
    var p = st.turn, o = 1 - p, first = null, pots = [], foul = '', note = '', again = false;
    log.forEach(function (e) { if (e[0] === 'hit' && first === null && (e[1].id === 0 || e[2].id === 0)) first = e[1].id === 0 ? e[2].id : e[1].id; if (e[0] === 'pot') pots.push(e[1].id); });
    var scratch = pots.indexOf(0) >= 0, eight = pots.indexOf(8) >= 0, objs = pots.filter(function (i) { return i && i !== 8; });
    if (scratch) foul = 'Cue ball pocketed'; else if (first === null) foul = 'No ball was hit'; else if (before.indexOf(first) < 0) foul = first === 8 ? 'The 8 was hit first' : 'Wrong ball hit first';
    if (eight) {
      if (st.breaking) { place(w, 8, FOOT, H / 2); note = 'The 8 dropped on the break and is back on its spot.'; }
      else { st.over = { winner: !foul && before.length === 1 && before[0] === 8 ? p : o, early: !!foul || before[0] !== 8 }; return { foul: foul, note: '', again: false }; }
    }
    if (!foul) {
      if (!st.breaking && !st.groups && objs.length) { var g = group(objs[0]); st.groups = p === 0 ? [g, 1 - g] : [1 - g, g]; note = 'groups'; }
      again = st.groups ? objs.some(function (i) { return group(i) === st.groups[p]; }) : objs.length > 0;
    }
    if (scratch) place(w, 0, HEAD, H / 2);
    st.hand = !!foul; st.breaking = false;
    if (!again) st.turn = o;
    return { foul: foul, note: note, again: again };
  }
  /** spin: -1 draw, 0 stun, 1 follow */
  function shoot(w, ang, pow, spin) { var b = w.balls[0], v = 90 + pow * pow * 0.45 * (VMAX - 90) + pow * 0.55 * (VMAX - 90); b.vx = Math.cos(ang) * v; b.vy = Math.sin(ang) * v; b.wx = b.vx * spin; b.wy = b.vy * spin; }

  function clear(w, x0, y0, x1, y1, skip) { var dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy; return !w.balls.some(function (b) { if (!b.on || skip.indexOf(b.id) >= 0) return false; var t = ((b.x - x0) * dx + (b.y - y0) * dy) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(b.x - x0 - dx * t, b.y - y0 - dy * t) < 2 * R - 0.3; }); }
  /** Pots available from a cue position: [{ ang, pow, h }] */
  function pots(w, st, cx, cy) {
    var out = [];
    targets(w, st).forEach(function (i) {
      var b = w.balls[i];
      AIM.forEach(function (k, z) {
        var dx = k[0] - b.x, dy = k[1] - b.y, d = Math.hypot(dx, dy); dx /= d; dy /= d;
        if ((z === 1 || z === 4) && Math.abs(dy) < 0.45) return;
        var gx = b.x - dx * 2 * R, gy = b.y - dy * 2 * R, ax = gx - cx, ay = gy - cy, a = Math.hypot(ax, ay) || 1, cut = (ax * dx + ay * dy) / a;
        if (cut < 0.22 || gx < R * 0.7 || gy < R * 0.7 || gx > W - R * 0.7 || gy > H - R * 0.7) return;
        if (!clear(w, b.x, b.y, k[0], k[1], [0, i]) || !clear(w, cx, cy, gx, gy, [0, i])) return;
        out.push({ ang: Math.atan2(ay, ax), need: Math.sqrt(2 * 95 * (d + 60)) / cut + a * 0.25, h: cut * 2 - d / 600 - a / 1400 });
      });
    });
    return out.sort(function (a, b) { return b.h - a.h; });
  }
  function powFor(v) { var lo = 0, hi = 1; for (var i = 0; i < 14; i++) { var p = (lo + hi) / 2, s = 90 + p * p * 0.45 * (VMAX - 90) + p * 0.55 * (VMAX - 90); if (s < v) lo = p; else hi = p; } return Math.max(0.06, lo); }
  function candidates(w, st) {
    var out = [], q = w.balls[0], places = [[q.x, q.y]];
    if (st.breaking) { for (var n = 0; n < 6; n++) out.push({ x: HEAD, y: H / 2 + (Math.random() - 0.5) * 120, ang: null, pow: 1, spin: 0 }); out.forEach(function (o) { o.ang = Math.atan2(H / 2 - o.y, FOOT - o.x) + (Math.random() - 0.5) * 0.01; }); return out; }
    if (st.hand) for (n = 0; n < 60; n++) { var x = R + Math.random() * (W - 2 * R), y = R + Math.random() * (H - 2 * R); if (free(w, x, y)) places.push([x, y]); }
    places.forEach(function (p) { pots(w, st, p[0], p[1]).slice(0, st.hand ? 2 : 9).forEach(function (s) { [[1.1, 0.4], [1.5, 0], [2.2, -0.6], [1.7, 1]].forEach(function (k) { out.push({ x: p[0], y: p[1], ang: s.ang, pow: powFor(Math.min(VMAX, s.need * k[0])), spin: k[1], h: s.h }); }); }); });
    out.sort(function (a, b) { return b.h - a.h; }); out = out.slice(0, 44);
    // Fallback: play at each legal ball, directly or off the cushions.
    targets(w, st).forEach(function (i) { var b = w.balls[i]; [[b.x, b.y], [b.x, -b.y], [b.x, 2 * H - b.y], [-b.x, b.y], [2 * W - b.x, b.y]].forEach(function (t) { out.push({ x: q.x, y: q.y, ang: Math.atan2(t[1] - q.y, t[0] - q.x), pow: 0.25 + Math.random() * 0.3, spin: 0 }); }); });
    return out;
  }
  function score(w, st, k) {
    var a = w.clone(), s2 = JSON.parse(JSON.stringify(st)), p = st.turn, before = targets(w, st);
    a.balls[0].x = k.x; a.balls[0].y = k.y; shoot(a, k.ang, k.pow, k.spin);
    var r = judge(a, s2, a.settle(), before), v = 0;
    if (s2.over) return s2.over.winner === p ? 1000 : -1000;
    if (r.foul) v -= 60;
    if (r.again) { v += 50; var next = pots(a, s2, a.balls[0].x, a.balls[0].y)[0]; v += next ? 12 + next.h * 8 : 0; }
    else if (!r.foul) { var opp = pots(a, s2, a.balls[0].x, a.balls[0].y)[0]; v -= opp ? 10 + opp.h * 6 : 0; }
    if (s2.groups) v += (left(w, s2.groups[p]) - left(a, s2.groups[p])) * 6 - (left(w, 1 - s2.groups[p]) - left(a, 1 - s2.groups[p])) * 8;
    return v;
  }
  var api = { W: W, H: H, R: R, HEAD: HEAD, SEG: SEG, POCKETS: POCKETS, OPT: OPT, setup: setup, newState: newState, group: group, left: left, free: free, place: place, targets: targets, judge: judge, shoot: shoot, candidates: candidates, score: score };
  root.Pool = api;
})(typeof window !== 'undefined' ? window : globalThis);
