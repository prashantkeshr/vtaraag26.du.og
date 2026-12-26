/* Arcade kit: the frame shared by the canvas action games. Needs vt.js.
 * The game describes itself in world units; the kit handles scaling, menus,
 * scores, pausing, particles, floating text and screen shake. */
(function () {
  'use strict';
  /** o: { w, h (smallest visible world), title, sub, hint, eyebrow, button, options: [{label, arg}],
   *       hud: [[label, fn]], tools: [[label, fn]], label, score(), reset(arg), update(dt), draw(ctx), size(), format(v), best (key), lower } */
  window.AK = function (o) {
    var $ = VT.$, cv = $('#c'), ov = $('#ov'), A = { W: o.w, H: o.h, k: 1, t: 0, over: true }, parts = [], pops = [], shake = 0, loop = null, arg, ended = 0;
    var bar = $('#hud'), fmt = o.format || VT.fmt, cells = [];
    function key() { return typeof o.best === 'function' ? o.best(arg) : o.best || 'score'; }
    function best() { var b = VT.getBest(key()); return b === null ? '–' : fmt(b); }
    (o.score ? [[o.label || 'Score', function () { return fmt(o.score()); }]] : []).concat(o.hud || [], o.score ? [['Best', best]] : []).forEach(function (q, i) {
      if (q[0] === 'Best') { var sp = document.createElement('div'); sp.className = 'vt-spacer'; bar.appendChild(sp); }
      var d = document.createElement('div'); d.className = 'vt-stat' + (i ? '' : ' accent'); d.innerHTML = '<b>' + q[0] + '</b><span></span>'; bar.appendChild(d);
      cells.push({ e: d.lastChild, f: q[1], v: null });
    });
    (o.tools || []).forEach(function (q, i) {
      if (!i && !o.score) { var sp = document.createElement('div'); sp.className = 'vt-spacer'; bar.appendChild(sp); }
      var b = document.createElement('button'); b.className = 'vt-btn vt-btn--sm'; b.textContent = q[0]; b.addEventListener('click', function () { b.blur(); if (A.live()) q[1](); }); bar.appendChild(b);
    });
    function hud() { cells.forEach(function (c) { var v = String(c.f()); if (v !== c.v) { c.v = v; c.e.textContent = v; } }); }

    var view = VT.canvas(cv, function () { size(); if (loop && !loop.running) render(); }), ctx = view.ctx;
    A.ctx = ctx; A.canvas = cv;
    // o.size(dW, dH) lets a game move anything it placed by screen position when the area changes.
    function size() { var pw = A.W, ph = A.H; A.k = Math.min(view.w / o.w, view.h / o.h); A.W = view.w / A.k; A.H = view.h / A.k; if (o.size && pw && (pw !== A.W || ph !== A.H)) o.size(A.W - pw, A.H - ph); }

    function render() {
      var q = view.dpr * A.k, dx = shake ? VT.rand(-1, 1) * shake * q : 0, dy = shake ? VT.rand(-1, 1) * shake * q : 0;
      ctx.setTransform(q, 0, 0, q, dx, dy); ctx.globalAlpha = 1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      o.draw(ctx);
      parts.forEach(function (p) { ctx.globalAlpha = Math.max(0, p.l / p.m); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * p.l / p.m), 0, 7); ctx.fill(); });
      pops.forEach(function (p) { ctx.globalAlpha = Math.min(1, p.l * 2.5); ctx.font = '700 ' + p.s + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.strokeText(p.t, p.x, p.y); ctx.fillStyle = p.c; ctx.fillText(p.t, p.x, p.y); });
      ctx.globalAlpha = 1;
    }
    function update(dt) {
      A.t += dt; shake = shake > 0.3 ? shake * Math.pow(0.0015, dt) : 0;
      if (!A.over) o.update(dt); else if (o.after) o.after(dt);
      for (var i = parts.length; i--;) { var p = parts[i]; p.l -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0) parts.splice(i, 1); }
      for (i = pops.length; i--;) { pops[i].l -= dt; pops[i].y -= 46 * dt; if (pops[i].l <= 0) pops.splice(i, 1); }
      hud();
      if (A.over && (ended -= dt) <= 0 && loop.running) { loop.stop(); card(); }
    }
    loop = VT.loop(update, render);

    A.live = function () { return !A.over && loop.running; };
    A.burst = function (x, y, c, n, v, g) {
      if (VT.reducedMotion) n = Math.min(n || 10, 4);
      for (var i = 0; i < (n || 10) && parts.length < 160; i++) { var a = Math.random() * 6.283, s = (v || 150) * VT.rand(0.25, 1), m = VT.rand(0.3, 0.7); parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: g === undefined ? 320 : g, l: m, m: m, r: VT.rand(2, 5), c: Array.isArray(c) ? c[i % c.length] : c }); }
    };
    A.pop = function (x, y, t, c, s) { pops.push({ x: x, y: y, t: say(t), c: c || '#fff', s: s || 22, l: 0.8 }); };
    A.shake = function (n) { if (!VT.reducedMotion) shake = Math.max(shake, n); };
    A.at = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / A.k, y: (e.clientY - r.top) / A.k }; };
    /** fn(point, event) for presses while the game is live. */
    A.down = function (fn) { cv.addEventListener('pointerdown', function (e) { if (e.button > 0 || !A.live()) return; fn(A.at(e), e); }); };
    A.key = function (map) { window.addEventListener('keydown', function (e) { if (!A.live() || !map[e.code]) return; if (e.repeat && !map.repeat) return; map[e.code](e); }); };

    /** Boards made of points (or slots). o: { list() → [[x, y]], r, tap(i), drag }.
     *  Press picks the nearest point; with drag on, letting go over another point taps that too.
     *  A.hold is { i, x, y } while something is being carried. Arrow keys and Enter work as well. */
    A.points = function (q) {
      A.hold = null; A.cur = -1;
      function find(p) { var b = -1, d = 1e9; q.list().forEach(function (z, i) { var e = q.dist ? q.dist(p, z) : Math.hypot(p.x - z[0], p.y - z[1]); if (e < d) { d = e; b = i; } }); return d <= (typeof q.r === 'function' ? q.r() : q.r) ? b : -1; }
      A.down(function (p, e) { var i = find(p); A.cur = -1; if (i < 0) return; q.tap(i, false); if (q.drag) A.hold = { i: i, id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, on: false }; });
      window.addEventListener('pointermove', function (e) { var h = A.hold; if (!h || e.pointerId !== h.id) return; var p = A.at(e); h.x = p.x; h.y = p.y; if (Math.hypot(p.x - h.x0, p.y - h.y0) * A.k > 9) h.on = true; });
      window.addEventListener('pointerup', function (e) { var h = A.hold; if (!h || e.pointerId !== h.id) return; A.hold = null; if (h.on && A.live()) { var i = find(A.at(e)); if (i >= 0 && i !== h.i) q.tap(i, true); } });
      window.addEventListener('pointercancel', function (e) { if (A.hold && e.pointerId === A.hold.id) A.hold = null; });
      var K = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      window.addEventListener('keydown', function (e) {
        if (!A.live()) return; var l = q.list(), k = K[e.code]; if (e.target.closest && e.target.closest('button')) return;
        if (k) { if (A.cur < 0 || !l[A.cur]) { A.cur = 0; return; } var c = l[A.cur], b = -1, d = 1e9; l.forEach(function (z, i) { var dx = z[0] - c[0], dy = z[1] - c[1], f = dx * k[0] + dy * k[1], s = Math.abs(dx * k[1]) + Math.abs(dy * k[0]); if (f > 1 && f + s * 2.2 < d) { d = f + s * 2.2; b = i; } }); if (b >= 0) A.cur = b; }
        else if ((e.code === 'Enter' || e.code === 'Space') && A.cur >= 0) { e.preventDefault(); q.tap(A.cur, false); }
      });
    };
    A.ring = function (c, r) { return function (z) { c.strokeStyle = '#1d6fd6'; c.lineWidth = 3; c.beginPath(); c.arc(z[0], z[1], r, 0, 7); c.stroke(); }; };

    var last = null;
    A.end = function (eyebrow, stats, title) {
      if (VT.preview || A.over) return;
      A.over = true; ended = VT.reducedMotion ? 0.15 : 0.7; last = { eyebrow: eyebrow, stats: stats || [], title: title }; VT.buzz(30);
    };
    function card() {
      var r = o.score ? VT.submit(o.score(), { key: key(), lowerIsBetter: o.lower }) : null; hud();
      VT.overlay(ov, { eyebrow: r && r.isNew && !r.first ? 'New best' : last.eyebrow, title: last.title || fmt(o.score()), stats: last.stats.concat(r ? [['Best', fmt(r.best), true]] : []), button: 'Play again', onAction: function () { start(arg); }, secondary: o.options ? { label: 'Change mode', onAction: menu } : undefined, hint: 'Enter to play again' });
    }
    function start(a) { arg = a; VT.hide(ov); parts = []; pops = []; shake = 0; A.over = false; A.t = 0; size(); o.reset(a); hud(); loop.start(); }
    function menu() {
      if (o.options) VT.menu(ov, { eyebrow: o.eyebrow || 'Play free', title: o.title, sub: o.sub, options: o.options.map(function (q) { return { label: q.label, onAction: function () { start(q.arg); } }; }) });
      else VT.overlay(ov, { eyebrow: o.eyebrow || 'Play free', title: o.title, sub: o.sub, button: 'Start', onAction: function () { start(); }, hint: o.hint });
    }
    A.menu = menu; A.start = start;
    VT.onPause(function () { if (!A.live()) return; loop.stop(); VT.overlay(ov, { eyebrow: 'Paused', title: o.title, button: 'Resume', onAction: function () { VT.hide(ov); loop.start(); } }); });
    /** Call once the game is set up. */
    A.boot = function () { size(); arg = o.options ? o.options[0].arg : undefined; o.reset(arg); hud(); render(); menu(); VT.ready(); };
    return A;
  };

  /** Canvas text never reaches the page, so it is translated here (see i18n.js). */
  function say(t) { return window.VTLang && typeof t === 'string' && /[A-Za-z]{2}/.test(t) ? VTLang.tr(t) : t; }

  /** Shared drawing helpers. */
  AK.disc = function (c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  AK.rr = function (c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  AK.poly = function (c, pts, fill) { c.fillStyle = fill; c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.closePath(); c.fill(); };
  AK.text = function (c, t, x, y, size, col, weight) { c.font = (weight || 600) + ' ' + size + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(say(t), x, y); };
  AK.wood = function (c, x, y, w, h, r, a, b) { AK.rr(c, x, y, w, h, r, a); c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); c.strokeStyle = b; c.lineWidth = 2; c.beginPath(); for (var i = 0; i * 13 < h + 30; i++) { var q = y + i * 13; c.moveTo(x, q); c.bezierCurveTo(x + w * 0.3, q - 8, x + w * 0.65, q + 10, x + w, q - 3); } c.stroke(); c.restore(); };
  /** A vertical gradient, rebuilt only when the height changes. */
  AK.sky = function (stops) { var h0 = 0, g = null; return function (c, w, h) { if (h !== h0) { h0 = h; g = c.createLinearGradient(0, 0, 0, h); stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); } c.fillStyle = g; c.fillRect(-20, -20, w + 40, h + 40); }; };
})();
