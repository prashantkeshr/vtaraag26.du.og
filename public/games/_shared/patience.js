/* Patience engine for Spider and FreeCell: piles of cards, drag or tap to move, undo, hints, clock.
 * Needs vt.js, table.js and cards.js. The game supplies the rules:
 *   rows, cols            table size in cards
 *   pile(p)               { x, y, fan } position in card units; piles are numbered from 0
 *   canPick(P, p, k)      may the cards from k to the end of pile p be lifted?
 *   fits(P, cards, p)     may they be put on pile p?
 *   target(P, p, k)       best pile for a tap, or -1
 *   after(P)              automatic follow-up: { from, k, to } moves, or null
 *   won(P), tapPile(p)    finish test; taps on empty or special piles */
(function () {
  'use strict';
  window.Patience = function (o) {
    var $ = VT.$, table = $('#table'), ov = $('#ov'), T = TT.timer(), G = { P: [], moves: 0, secs: 0, live: false }, hist = [], drag = null, cw = 80, ch = 112, gx = 8, x0 = 0, slots = [];
    function svgSlot(p) { var d = document.createElement(o.tapPile ? 'button' : 'div'); d.className = 'slot'; d.innerHTML = o.slot ? o.slot(p) : ''; if (!d.innerHTML && !o.pile(p).box) d.className += ' bare'; d.addEventListener('click', function () { if (ov.hidden && G.live && !G.busy && o.tapPile) o.tapPile(p); }); table.appendChild(d); return d; }
    function layout() {
      var r = table.getBoundingClientRect(); if (r.width < 40) return; gx = VT.clamp(r.width * 0.012, 3, 14);
      cw = Math.floor(Math.min((r.width - 12 - gx * (o.cols - 1)) / o.cols, (r.height - 24) / (o.rows * 1.4), 118)); ch = Math.floor(cw * 1.4); x0 = (r.width - cw * o.cols - gx * (o.cols - 1)) / 2;
      table.style.setProperty('--cw', cw + 'px'); table.style.setProperty('--ch', ch + 'px'); table.classList.toggle('minis', cw < 62); draw();
    }
    function at(p) { var q = o.pile(p); return [x0 + q.x * (cw + gx), 12 + q.y * (ch + 14)]; }
    function draw() {
      var H = table.clientHeight;
      G.P.forEach(function (pl, p) {
        var q = o.pile(p), a = at(p), y = a[1], dn = pl.filter(function (c) { return !c.up; }).length, up = pl.length - dn, fd = ch * 0.13, fu = ch * (cw < 62 ? 0.33 : 0.27);
        if (!slots[p]) slots[p] = svgSlot(p); slots[p].style.transform = 'translate(' + a[0] + 'px,' + a[1] + 'px)';
        var need = dn * fd + Math.max(0, up - 1) * fu, room = H - y - ch - 8; if (q.fan && need > room) { fd *= room / need; fu *= room / need; }
        pl.forEach(function (c, i) { c.x = a[0] + (q.dx ? q.dx(i, pl.length) * cw : 0); c.y = y; if (q.fan) y += c.up ? fu : fd; var pick = c.up && o.canPick(G.P, p, i); c.el.className = 'pc' + (c.up ? '' : ' down') + (pick ? ' can' : ''); c.el.style.zIndex = i + 1; c.el.style.transform = 'translate(' + c.x + 'px,' + c.y + 'px)'; c.el.setAttribute('aria-label', c.up ? Cards.name(c) : 'Face-down card'); });
      });
      $('#moves').textContent = G.moves; $('#wins').textContent = VT.getBest('wins') || 0; $('#undo').disabled = !hist.length || !G.live; if (o.hud) o.hud(G);
    }
    function find(c) { for (var p = 0; p < G.P.length; p++) { var k = G.P[p].indexOf(c); if (k >= 0) return [p, k]; } }
    function snap() { hist.push(G.P.map(function (p) { return p.map(function (c) { return [c, c.up]; }); })); if (hist.length > 400) hist.shift(); }
    function shift(m) { G.P[m.to] = G.P[m.to].concat(m.rev ? G.P[m.from].splice(m.k).reverse() : G.P[m.from].splice(m.k)); var t = G.P[m.from][G.P[m.from].length - 1]; if (t) t.up = true; }
    function move(p, k, to) { snap(); shift({ from: p, k: k, to: to }); G.moves++; VT.beep(360 + to * 12, 0.05, 'triangle', 0.06); draw(); chain(); }
    function chain() {
      if (o.won(G.P)) return win(); var m = G.live && o.after(G.P); G.busy = !!m; if (!m) return save();
      T.wait(m.wait || 150, function () { if (!G.live) return; shift(m); VT.beep(620, 0.05, 'triangle', 0.06); draw(); chain(); });
    }
    function save() { if (G.live) TT.save({ m: G.moves, t: G.secs, x: o.extra ? o.extra() : null, P: G.P.map(function (p) { return p.map(function (c) { return [c.s, c.r, c.up ? 1 : 0]; }); }) }); }
    function clock(s) { return (s / 60 | 0) + ':' + ('0' + s % 60).slice(-2); }
    function win() {
      G.live = false; TT.save(null); TT.win(); TT.confetti(); TT.fanfare(); var r = VT.submit(G.secs, { key: 'time' + (o.bestKey ? o.bestKey() : ''), lowerIsBetter: true }); draw();
      VT.overlay(ov, { eyebrow: 'Solved', title: 'You win!', stats: [['Moves', G.moves], ['Time', clock(G.secs)], ['Best time', clock(r.best), true]], button: 'New deal', onAction: o.menu });
    }
    setInterval(function () { if (G.live && ov.hidden && !document.hidden && G.moves) { G.secs++; $('#time').textContent = clock(G.secs); if (G.secs % 5 === 0) save(); } }, 1000);
    table.addEventListener('pointerdown', function (e) {
      var el = e.target.closest('.pc'); if (!el || drag || !ov.hidden || !G.live || G.busy) return; var c = el._c, f = find(c); if (!f) return; clearHint();
      if (o.tapCard && o.tapCard(f[0], f[1])) return; if (!c.up || !o.canPick(G.P, f[0], f[1])) { VT.beep(150, 0.05, 'triangle', 0.04); return; }
      drag = { c: c, p: f[0], k: f[1], x: e.clientX, y: e.clientY, m: G.P[f[0]].slice(f[1]), id: e.pointerId, moved: false }; table.setPointerCapture(e.pointerId);
    });
    table.addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 6) return; drag.moved = true; drag.m.forEach(function (c, i) { c.el.classList.add('lift'); c.el.style.zIndex = 100 + i; c.el.style.transform = 'translate(' + (c.x + dx) + 'px,' + (c.y + dy) + 'px)'; }); });
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return; var D = drag, to = -1; drag = null;
      if (!D.moved) { to = o.target(G.P, D.p, D.k); if (to < 0) VT.beep(150, 0.05, 'triangle', 0.04); }
      else if (e.type === 'pointerup') { var x = D.c.x + e.clientX - D.x, y = D.c.y + e.clientY - D.y, best = cw * 0.9; G.P.forEach(function (pl, p) { if (p === D.p || !o.fits(G.P, D.m, p)) return; var a = at(p), t = pl[pl.length - 1], ty = o.pile(p).fan ? VT.clamp(y, a[1] - ch * 0.4, (t ? t.y : a[1]) + ch) : a[1], q = Math.hypot(a[0] - x, (ty - y) * 0.7); if (q < best) { best = q; to = p; } }); }
      if (to >= 0) move(D.p, D.k, to); else draw();
    }
    table.addEventListener('pointerup', up); table.addEventListener('pointercancel', up);
    function clearHint() { table.querySelectorAll('.hint').forEach(function (e) { e.classList.remove('hint'); }); }
    $('#hint').addEventListener('click', function () { if (!G.live) return; clearHint(); var h = o.hint(G.P); if (!h) return VT.beep(150, 0.08, 'triangle', 0.05); G.P[h.p].slice(h.k).forEach(function (c) { c.el.classList.add('hint'); }); if (h.to !== undefined && h.to >= 0) { var t = G.P[h.to][G.P[h.to].length - 1]; (t ? t.el : slots[h.to]).classList.add('hint'); } });
    $('#undo').addEventListener('click', function () { var h = hist.pop(); if (!h || !G.live) return; T.cancel(); G.busy = false; clearHint(); G.P = h.map(function (p) { return p.map(function (q) { q[0].up = q[1]; return q[0]; }); }); G.moves++; if (o.onUndo) o.onUndo(); draw(); save(); });
    new ResizeObserver(layout).observe(table);
    /** piles: [[ [suit, rank, up] ]] */
    G.load = function (piles, m, t) { T.cancel(); G.busy = false; table.querySelectorAll('.pc,.slot').forEach(function (e) { e.remove(); }); slots = []; hist = []; drag = null; G.P = piles.map(function (p) { return p.map(function (q) { var c = { s: q[0], r: q[1], up: !!q[2] }; c.el = Cards.el(c); c.el._c = c; return c; }); }); G.moves = m || 0; G.secs = t || 0; G.live = true; $('#time').textContent = clock(G.secs); layout(); G.P.forEach(function (p) { p.forEach(function (c) { table.appendChild(c.el); }); }); save(); };
    G.snap = snap; G.draw = draw; G.chain = chain; G.move = move; G.cancel = T.cancel; G.pop = function () { hist.pop(); };
    return G;
  };
})();
