/* Tabletop kit: helpers shared by the board, card and cue games. Needs vt.js. */
(function () {
  'use strict';
  var TT = {}, PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  var FACE = { 1: '', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };
  var SHOW = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  var CLOTH = { volt: ['#12806f', '#07453c'], ocean: ['#1467a8', '#08335a'], ember: ['#9c2f28', '#4d110e'], felt: ['#17804f', '#0a4429'], walnut: ['#2d7a44', '#123f22'], synth: ['#5f2ea6', '#2a1157'], paper: ['#39855f', '#1d5139'], candy: ['#c74c82', '#7c2350'] };

  /** Puts the panel beside or below the board, whichever leaves the board larger.
   *  o: { ratio, tallRatio, side, below, pad, max, cb(w, h, tall) } */
  TT.fit = function (o) {
    var play = VT.$('#play'), stage = VT.$('#stage'), pad = o.pad || 14;
    function size(w, h, ratio) { var k = Math.min(w, h * ratio, (o.max || 1100) * Math.max(1, ratio)); return [Math.max(120, Math.floor(k)), Math.max(120 / ratio, Math.floor(k / ratio))]; }
    function run() {
      var r = stage.getBoundingClientRect(); if (r.width < 40) return;
      var a = size(r.width - (o.side || 262) - pad * 2, r.height - pad * 2, o.ratio);
      var tr = o.tallRatio && r.height > r.width ? o.tallRatio : o.ratio;
      var cs = getComputedStyle(play.parentNode), edge = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) || 0;
      var b = size(r.width - Math.max(pad * 1.4, edge), r.height - (o.below || 150) - pad * 1.4, tr);
      var tall = b[0] * b[1] > a[0] * a[1], s = tall ? b : a;
      play.classList.toggle('tall', tall);
      play.style.setProperty('--w', s[0] + 'px'); play.style.setProperty('--h', s[1] + 'px');
      if (o.cb) o.cb(s[0], s[1], tall);
    }
    new ResizeObserver(run).observe(stage); run();
    return run;
  };

  /** A 3D die. set(n, tumble) turns it to face n. */
  TT.die = function (parent) {
    var d = document.createElement('span'), turns = [0, 0]; d.className = 'die'; parent.appendChild(d);
    Object.keys(FACE).forEach(function (n) { var f = document.createElement('span'); f.style.transform = FACE[n] + ' translateZ(calc(var(--s) / 2))'; f.innerHTML = PIPS[n].map(function (k) { return '<s style="grid-area:' + Math.ceil(k / 3) + '/' + ((k - 1) % 3 + 1) + '"></s>'; }).join(''); d.appendChild(f); });
    return { el: d, set: function (n, tumble) {
      if (tumble) { turns[0] += VT.randInt(1, 2); turns[1] += 2; }
      d.style.transform = 'rotateX(-14deg) rotateY(18deg) rotateX(' + (SHOW[n][0] + 360 * turns[0]) + 'deg) rotateY(' + (SHOW[n][1] + 360 * turns[1]) + 'deg)';
    } };
  };
  TT.rattle = function () { for (var k = 0; k < 4; k++) setTimeout(function (k) { VT.beep(180 + k * 35, 0.03, 'triangle', 0.05); }, k * 110, k); };

  /** Timers that die when the game they belong to is replaced. */
  TT.timer = function () {
    var id = 0;
    return { cancel: function () { id++; }, wait: function (ms, fn) { var my = id; setTimeout(function () { if (my === id) fn(); }, VT.reducedMotion ? Math.min(ms, 260) : ms); } };
  };

  /** list: [{ name, cls, sub, on, tag }] */
  TT.seats = function (list) {
    var el = VT.$('#seats'); el.style.setProperty('--np', list.length);
    el.innerHTML = list.map(function (p) { return '<div class="seat ' + p.cls + (p.on ? ' on' : '') + '"><i></i><div><b>' + p.name + '</b>' + (p.sub !== undefined ? '<small>' + p.sub + '</small>' : '') + '</div>' + (p.tag !== undefined ? '<em>' + p.tag + '</em>' : '') + '</div>'; }).join('');
  };
  TT.confetti = function () {
    if (VT.reducedMotion) return;
    var C = ['#e5383b', '#1fa055', '#f2b10c', '#2476e0'];
    for (var i = 0; i < 60; i++) { var c = document.createElement('div'); c.className = 'conf'; c.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + C[i % 4] + ';animation-duration:' + VT.rand(1.8, 3.6) + 's;animation-delay:' + VT.rand(0, 0.8) + 's'; VT.$('#stage').appendChild(c); setTimeout(function (x) { x.remove(); }, 4600, c); }
  };
  TT.win = function () { VT.submit((VT.getBest('wins') || 0) + 1, { key: 'wins' }); };
  TT.fanfare = function () { [523, 659, 784].forEach(function (f, i) { setTimeout(function () { VT.beep(f, 0.22, 'triangle', 0.08); }, i * 120); }); };

  var KEY = 'voltara:save:' + VT.slug;
  TT.save = function (s) { if (VT.preview) return; try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) {} };
  TT.load = function () { if (VT.preview) return null; try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };

  /** Table cloth [light, dark] for the active theme; also exposed as --cloth / --cloth2. */
  TT.cloth = function () { return CLOTH[VTThemes.current()] || CLOTH.volt; };
  function cloth() { var c = TT.cloth(), r = document.documentElement.style; r.setProperty('--cloth', c[0]); r.setProperty('--cloth2', c[1]); }
  VTThemes.onChange(cloth); cloth();

  /** Drag the bar to set power, release to shoot. Returning to zero cancels. */
  TT.power = function (el, onChange, onShoot) {
    var p = 0, down = null; el.innerHTML = '<u></u><span></span>';
    function set(v) { p = VT.clamp(v, 0, 1); el.style.setProperty('--p', p); el.classList.toggle('live', p > 0.04); el.lastChild.textContent = p > 0.04 ? 'Power ' + Math.round(p * 100) + '%' : 'Drag, then release to shoot'; onChange(p); }
    el.addEventListener('pointerdown', function (e) { if (el.disabled) return; down = e.pointerId; el.setPointerCapture(down); move(e); });
    function move(e) { if (e.pointerId !== down) return; var r = el.getBoundingClientRect(); set((e.clientX - r.left - 14) / (r.width - 28)); }
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', function (e) { if (e.pointerId !== down) return; down = null; var v = p; set(0); if (v > 0.04 && !el.disabled) onShoot(v); });
    el.addEventListener('pointercancel', function () { down = null; set(0); });
    set(0);
    return { set: set, get: function () { return p; } };
  };
  window.TT = TT;
})();
