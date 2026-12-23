/* Circle physics for carrom and pool. Runs at a fixed step, so a computer
 * player that simulates a shot sees exactly what the table will do. */
(function (root) {
  'use strict';
  var DT = 1 / 240;
  /** o: { balls: [{x, y, r, m}], segs: [[x1, y1, x2, y2]], pockets: [{x, y, r}], bounds: [x0, y0, x1, y1],
   *       friction, eBall, eWall, slide }  slide > 0 turns on rolling spin (pool). */
  function World(o) {
    this.o = o; this.balls = o.balls.map(function (b) { return { x: b.x, y: b.y, r: b.r, m: b.m || 1, vx: b.vx || 0, vy: b.vy || 0, wx: b.wx || 0, wy: b.wy || 0, on: b.on !== false, id: b.id }; });
  }
  World.DT = DT;
  World.prototype.clone = function () { var w = new World(this.o); w.balls = this.balls.map(function (b) { return Object.assign({}, b); }); return w; };
  World.prototype.moving = function () { return this.balls.some(function (b) { return b.on && (b.vx || b.vy || b.wx || b.wy); }); };
  /** ev(type, a, b): 'hit' (ball, ball, speed), 'wall' (ball, null, speed), 'pot' (ball, pocket index) */
  World.prototype.step = function (ev) {
    var B = this.balls, o = this.o, n = B.length, i, j, a, b, top = 0, k;
    for (i = 0; i < n; i++) if (B[i].on) top = Math.max(top, Math.hypot(B[i].vx, B[i].vy));
    var subs = Math.max(1, Math.ceil(top * DT / (B[0].r * 0.4))), h = DT / subs;
    for (k = 0; k < subs; k++) {
      for (i = 0; i < n; i++) { a = B[i]; if (a.on) { a.x += a.vx * h; a.y += a.vy * h; } }
      for (i = 0; i < n; i++) {
        a = B[i]; if (!a.on) continue;
        for (j = i + 1; j < n; j++) {
          b = B[j]; if (!b.on) continue;
          var dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy;
          if (d2 >= R * R) continue;
          var d = Math.sqrt(d2) || 1e-6; dx /= d; dy /= d;
          var M = a.m + b.m, push = R - d;
          a.x -= dx * push * b.m / M; a.y -= dy * push * b.m / M; b.x += dx * push * a.m / M; b.y += dy * push * a.m / M;
          var rel = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy;
          if (rel <= 0) continue;
          var J = (1 + o.eBall) * rel / M;
          a.vx -= J * b.m * dx; a.vy -= J * b.m * dy; b.vx += J * a.m * dx; b.vy += J * a.m * dy;
          if (ev) ev('hit', a, b, rel);
        }
      }
      for (i = 0; i < n; i++) {
        a = B[i]; if (!a.on) continue;
        for (j = 0; j < o.pockets.length; j++) { var p = o.pockets[j]; if (Math.hypot(a.x - p.x, a.y - p.y) < p.r) { a.on = false; a.vx = a.vy = a.wx = a.wy = 0; if (ev) ev('pot', a, j); break; } }
        if (!a.on) continue;
        for (j = 0; j < o.segs.length; j++) {
          var s = o.segs[j], ex = s[2] - s[0], ey = s[3] - s[1], t = ((a.x - s[0]) * ex + (a.y - s[1]) * ey) / (ex * ex + ey * ey);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          var qx = a.x - s[0] - ex * t, qy = a.y - s[1] - ey * t, q = Math.hypot(qx, qy);
          if (q >= a.r || q === 0) continue;
          qx /= q; qy /= q; a.x += qx * (a.r - q); a.y += qy * (a.r - q);
          var vn = a.vx * qx + a.vy * qy;
          if (vn >= 0) continue;
          a.vx -= (1 + o.eWall) * vn * qx; a.vy -= (1 + o.eWall) * vn * qy;
          var wn = a.wx * qx + a.wy * qy; a.wx -= 1.6 * wn * qx; a.wy -= 1.6 * wn * qy;
          if (ev) ev('wall', a, null, -vn);
        }
        // Safety net: nothing may leave the table except into a pocket.
        var m = o.bounds;
        if (a.x < m[0] || a.y < m[1] || a.x > m[2] || a.y > m[3]) {
          var best = 0, bd = 1e9; o.pockets.forEach(function (p, z) { var g = Math.hypot(a.x - p.x, a.y - p.y); if (g < bd) { bd = g; best = z; } });
          a.on = false; a.vx = a.vy = a.wx = a.wy = 0; if (ev) ev('pot', a, best);
        }
      }
    }
    for (i = 0; i < n; i++) {
      a = B[i]; if (!a.on) continue;
      if (o.slide) {
        // Cloth friction pulls the ball's roll and travel towards each other: this is what makes follow and draw work.
        var ux = a.vx - a.wx, uy = a.vy - a.wy, u = Math.hypot(ux, uy);
        if (u > 0) { var f = Math.min(1, o.slide * DT * 3.5 / u); a.vx -= ux * f * 2 / 7; a.vy -= uy * f * 2 / 7; a.wx += ux * f * 5 / 7; a.wy += uy * f * 5 / 7; }
      }
      var v = Math.hypot(a.vx, a.vy), keep = v > o.friction * DT ? 1 - o.friction * DT / v : 0;
      a.vx *= keep; a.vy *= keep;
      if (o.slide) { a.wx *= keep || 0; a.wy *= keep || 0; if (!keep && Math.hypot(a.wx, a.wy) < 6) a.wx = a.wy = 0; }
    }
  };
  /** Runs to rest. Returns the event log. */
  World.prototype.settle = function () { var log = [], n = 0; while (this.moving() && n++ < 6000) this.step(function (t, a, b, s) { log.push([t, a, b, s]); }); return log; };
  /** First thing a disc of radius r meets from (x, y) along angle: { x, y, d, ball } */
  World.prototype.trace = function (x, y, r, ang, skip) {
    var cx = Math.cos(ang), cy = Math.sin(ang), best = { d: 1e9, ball: null };
    this.balls.forEach(function (b) {
      if (!b.on || b === skip) return;
      var dx = b.x - x, dy = b.y - y, t = dx * cx + dy * cy, p2 = dx * dx + dy * dy - t * t, R = r + b.r;
      if (t <= 0 || p2 >= R * R) return;
      var d = t - Math.sqrt(R * R - p2); if (d < best.d) best = { d: Math.max(0, d), ball: b };
    });
    var m = this.o.play;
    [[cx, m[0] + r - x, m[2] - r - x], [cy, m[1] + r - y, m[3] - r - y]].forEach(function (q) { if (!q[0]) return; var d = (q[0] < 0 ? q[1] : q[2]) / q[0]; if (d < best.d) best = { d: Math.max(0, d), ball: null }; });
    best.x = x + cx * best.d; best.y = y + cy * best.d;
    return best;
  };
  root.DiscWorld = World;
})(typeof window !== 'undefined' ? window : globalThis);

/** Scores candidate shots in short slices so the page stays responsive, then calls done(sorted). */
DiscWorld.think = function (list, score, done) {
  var i = 0;
  (function slice() {
    var t = performance.now();
    while (i < list.length && performance.now() - t < 9) { list[i].v = score(list[i]); i++; }
    if (i < list.length) setTimeout(slice, 0); else done(list.sort(function (a, b) { return b.v - a.v; }));
  })();
};
