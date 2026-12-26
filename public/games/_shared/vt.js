/* VOLTARA Originals runtime — tiny shared helpers for every in-house game.
 * Handles: host handshake, settings (sound / reduced motion), best scores,
 * HiDPI canvas sizing, a pausable RAF loop, overlays, keyboard state and
 * WebAudio blips. No dependencies. */
(function () {
  'use strict';
  var slug = (location.pathname.match(/games\/([^/]+)\//) || [])[1] || 'game';
  var embedded = window.parent !== window;
  var settingsListeners = [];
  var pauseListeners = [];

  var VT = {
    slug: slug,
    embedded: embedded,
    sound: true,
    reducedMotion: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
    keys: new Set(),
    /** ?preview=1: used to capture catalog thumbnails. Skips the intro card, starts play, stays silent. */
    preview: /[?&]preview=1/.test(location.search),
  };
  if (VT.preview) VT.reducedMotion = true; // captures must not catch a half-finished transition
  var introSkipped = false;

  function post(msg) {
    if (embedded) {
      try {
        window.parent.postMessage(msg, location.origin);
      } catch (e) {}
    }
  }

  // ── Host settings ────────────────────────────────────────────
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'voltara:settings') return;
    VT.sound = !!e.data.sound;
    VT.reducedMotion = !!e.data.reducedMotion || VT.reducedMotion;
    document.documentElement.classList.toggle('reduced-motion', VT.reducedMotion);
    settingsListeners.forEach(function (fn) { fn(VT); });
  });
  VT.onSettings = function (fn) { settingsListeners.push(fn); };

  // Read the host's stored prefs directly when same-origin (standalone tab or first paint).
  try {
    var prefs = JSON.parse(localStorage.getItem('voltara:prefs') || '{}');
    if (prefs.sound === false) VT.sound = false;
    if (prefs.motion === 'reduced') VT.reducedMotion = true;
  } catch (e) {}

  // ── Keyboard ─────────────────────────────────────────────────
  var GAME_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
  window.addEventListener('keydown', function (e) {
    VT.keys.add(e.code);
    if (GAME_KEYS.indexOf(e.code) !== -1 && !/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault();
    if (e.key === 'Escape') post({ type: 'voltara:escape' });
  });
  window.addEventListener('keyup', function (e) { VT.keys.delete(e.code); });
  window.addEventListener('blur', function () { VT.keys.clear(); });

  // ── Visibility → pause ───────────────────────────────────────
  VT.onPause = function (fn) { pauseListeners.push(fn); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseListeners.forEach(function (fn) { fn(); });
  });
  window.addEventListener('blur', function () { pauseListeners.forEach(function (fn) { fn(); }); });

  // ── Best scores (per game, on this device) ───────────────────
  VT.getBest = function (key) {
    try {
      var v = localStorage.getItem('voltara:best:' + slug + ':' + (key || 'score'));
      return v === null ? null : Number(v);
    } catch (e) { return null; }
  };
  /** Stores value if it beats the record. Returns { best, isNew }. */
  VT.submit = function (value, opts) {
    opts = opts || {};
    var key = opts.key || 'score';
    var lower = !!opts.lowerIsBetter;
    var prev = VT.getBest(key);
    var isNew = prev === null || (lower ? value < prev : value > prev);
    if (isNew) {
      try { localStorage.setItem('voltara:best:' + slug + ':' + key, String(value)); } catch (e) {}
    }
    return { best: isNew ? value : prev, isNew: isNew, first: prev === null };
  };

  // ── Audio ────────────────────────────────────────────────────
  var actx = null;
  VT.beep = function (freq, dur, type, vol) {
    if (!VT.sound || VT.preview) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator();
      var g = actx.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      g.gain.setValueAtTime((vol || 0.05), actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (dur || 0.08));
      o.connect(g).connect(actx.destination);
      o.start();
      o.stop(actx.currentTime + (dur || 0.08) + 0.02);
    } catch (e) {}
  };

  /** A short tap of vibration on phones that support it. Follows the sound setting. */
  VT.buzz = function (ms) {
    var u = navigator.userActivation;
    if (!VT.sound || VT.preview || !navigator.vibrate || (u && !u.hasBeenActive)) return;
    try { navigator.vibrate(ms || 12); } catch (e) {}
  };

  // ── HiDPI canvas ─────────────────────────────────────────────
  /** Sizes the canvas to its CSS box. cb(w, h) runs on every resize. */
  /** Highest pixel ratio to draw at. VT.loop lowers it when the device cannot keep up. */
  VT.quality = 2;
  var refits = [];
  VT.canvas = function (canvas, cb) {
    var ctx = canvas.getContext('2d');
    var state = { ctx: ctx, w: 0, h: 0, dpr: 1 };
    function fit(silent) {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, VT.quality);
      state.w = Math.max(1, r.width);
      state.h = Math.max(1, r.height);
      state.dpr = dpr;
      canvas.width = Math.round(state.w * dpr);
      canvas.height = Math.round(state.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (cb && silent !== true) cb(state.w, state.h);
    }
    // Initial sizing is silent; the ResizeObserver fires cb asynchronously once the caller is set up.
    fit(true);
    new ResizeObserver(function () { fit(); }).observe(canvas);
    refits.push(fit);
    if (window.VTThemes) VTThemes.onChange(function () { fit(); });
    return state;
  };

  // ── Loop ─────────────────────────────────────────────────────
  /** Fixed-cap delta RAF loop. update(dt seconds) then render(). */
  VT.loop = function (update, render) {
    var raf = 0;
    var last = 0;
    var running = false;
    var warmed = false;
    var slow = 0;
    function frame(t) {
      if (!running) return;
      // 240 Hz screens gain nothing from drawing every refresh, but lose battery.
      if (t - last < 5) { raf = requestAnimationFrame(frame); return; }
      // Sustained low frame rate: trade sharpness for smoothness, once per step.
      slow = t - last > 24 && t - last < 200 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 50 && VT.quality > 1 && refits.length) { VT.quality -= 0.5; slow = 0; refits.forEach(function (f) { f(); }); }
      var dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      update(dt);
      if (render) render();
      raf = requestAnimationFrame(frame);
    }
    return {
      start: function () {
        if (running) return;
        running = true;
        // Preview captures: simulate ~6 s up front so thumbnails show a game in progress.
        if (VT.preview && !warmed) {
          warmed = true;
          for (var i = 0; i < 360 && running; i++) update(1 / 60);
          if (render) render();
        }
        last = performance.now();
        raf = requestAnimationFrame(frame);
      },
      stop: function () {
        running = false;
        cancelAnimationFrame(raf);
      },
      get running() { return running; },
    };
  };

  // ── Overlay ──────────────────────────────────────────────────
  /** opts: { eyebrow, title, sub, stats: [[label, value]], button, onAction, hint, secondary: {label, onAction} } */
  VT.overlay = function (el, opts) {
    if (VT.preview) {
      el.hidden = true;
      if (!introSkipped) { introSkipped = true; if (opts.onAction) setTimeout(opts.onAction, 0); }
      return;
    }
    var html = '<div class="vt-card">';
    if (opts.eyebrow) html += '<div class="vt-eyebrow">' + opts.eyebrow + '</div>';
    html += '<h1 class="vt-title">' + opts.title + '</h1>';
    if (opts.sub) html += '<p class="vt-sub">' + opts.sub + '</p>';
    if (opts.stats && opts.stats.length) {
      html += '<div class="vt-stats">';
      opts.stats.forEach(function (s) {
        html += '<div class="vt-stat' + (s[2] ? ' accent' : '') + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      });
      html += '</div>';
    }
    html += '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">';
    if (opts.button) html += '<button class="vt-btn vt-btn--primary" data-act="main">' + opts.button + '</button>';
    if (opts.secondary) html += '<button class="vt-btn" data-act="alt">' + opts.secondary.label + '</button>';
    html += '</div>';
    if (opts.hint) html += '<div class="vt-hint">' + opts.hint + '</div>';
    html += '</div>';
    el.innerHTML = html;
    el.hidden = false;
    var main = el.querySelector('[data-act="main"]');
    var alt = el.querySelector('[data-act="alt"]');
    if (main) {
      main.addEventListener('click', function (e) { e.stopPropagation(); opts.onAction && opts.onAction(); });
      setTimeout(function () { main.focus({ preventScroll: true }); }, 30);
    }
    if (alt) alt.addEventListener('click', function (e) { e.stopPropagation(); opts.secondary.onAction(); });
  };
  VT.hide = function (el) { el.hidden = true; el.innerHTML = ''; };

  /** Overlay with several choices (modes, sizes, opponents).
   *  opts: { eyebrow, title, sub, stats, hint, options: [{ label, note, onAction }] } — the first option is the default. */
  VT.menu = function (el, opts) {
    var first = opts.options[0];
    VT.overlay(el, { eyebrow: opts.eyebrow, title: opts.title, sub: opts.sub, stats: opts.stats, hint: opts.hint, button: first.label, onAction: function () { VT.hide(el); first.onAction(); } });
    if (VT.preview) return;
    var row = el.querySelector('[data-act="main"]').parentNode;
    row.className = 'vt-options';
    row.removeAttribute('style');
    opts.options.slice(1).forEach(function (o) {
      var b = document.createElement('button');
      b.className = 'vt-btn';
      b.textContent = o.label;
      b.addEventListener('click', function (e) { e.stopPropagation(); VT.hide(el); o.onAction(); });
      row.appendChild(b);
    });
  };

  // ── Utilities ────────────────────────────────────────────────
  VT.rand = function (a, b) { return a + Math.random() * (b - a); };
  VT.randInt = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  VT.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  VT.shuffle = function (arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  };
  VT.fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  VT.$ = function (sel) { return document.querySelector(sel); };

  // ── Touch gestures ───────────────────────────────────────────
  /** Swipes on el. fn(dx, dy, startEvent) runs with one of dx, dy as ±1, as soon as
   *  the finger has moved far enough. opts.step (px or function) repeats it while the
   *  finger keeps moving; opts.tap(e) runs for a touch that did not move; opts.flick(dx, dy)
   *  runs on a fast release. */
  VT.swipe = function (el, fn, opts) {
    opts = opts || {};
    var id = null, x = 0, y = 0, x0 = 0, y0 = 0, t0 = 0, first = null, fired = false, axis = '';
    el.style.touchAction = 'none'; VT.taps(el);
    el.addEventListener('pointerdown', function (e) {
      if (id !== null || e.button > 0) return;
      id = e.pointerId; x = x0 = e.clientX; y = y0 = e.clientY; t0 = e.timeStamp; first = e; fired = false; axis = '';
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      var step = typeof opts.step === 'function' ? opts.step() : opts.step, need = fired && step ? step : Math.min(step || 24, 24);
      if (fired && !step) return;
      for (var guard = 0; guard < 12; guard++) {
        var dx = e.clientX - x, dy = e.clientY - y, h = axis ? axis === 'x' : Math.abs(dx) > Math.abs(dy), d = h ? dx : dy;
        if (Math.abs(d) < need) break;
        fired = true; axis = h ? 'x' : 'y'; need = step || need;
        if (h) { x += Math.sign(d) * need; y = e.clientY; } else { y += Math.sign(d) * need; x = e.clientX; }
        fn(h ? Math.sign(d) : 0, h ? 0 : Math.sign(d), first);
        if (!step) break;
      }
    });
    window.addEventListener('pointerup', function (e) {
      if (e.pointerId !== id) return; id = null;
      var dt = e.timeStamp - t0, dx = e.clientX - x0, dy = e.clientY - y0, far = Math.max(Math.abs(dx), Math.abs(dy));
      if (fired) swallowClick(); else if (far < 12 && dt < 400 && opts.tap) opts.tap(e);
      if (opts.flick && far > 40 && far / dt > 0.7) opts.flick(Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, Math.abs(dx) > Math.abs(dy) ? 0 : Math.sign(dy));
    });
    window.addEventListener('pointercancel', function (e) { if (e.pointerId === id) id = null; });
  };
  /** Chrome drops the tap that follows a drag, so surfaces with gestures make their own
   *  click for a touch that stayed put. Mouse, pen and keyboard clicks are untouched. */
  VT.taps = function (root) {
    if (root.vtTaps) return; root.vtTaps = true;
    root.addEventListener('touchstart', function (e) {
      if (e.touches.length > 1 || e.vtTap) return; e.vtTap = true;
      var node = e.target, id = e.changedTouches[0].identifier, x = e.changedTouches[0].clientX, y = e.changedTouches[0].clientY;
      if (node.closest('input, select, textarea, a')) return;
      // Listen on the touched node itself: it still hears the end of the touch if a redraw removes it.
      function off() { node.removeEventListener('touchend', end); node.removeEventListener('touchcancel', off); }
      function end(ev) {
        var t = ev.changedTouches[0]; if (t.identifier !== id) return; off();
        if (ev.cancelable) ev.preventDefault();
        var b = node.closest('button');
        if (Math.hypot(t.clientX - x, t.clientY - y) > 12 || !node.isConnected || (b && b.disabled)) return;
        node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY }));
      }
      node.addEventListener('touchend', end, { passive: false }); node.addEventListener('touchcancel', off);
    }, { passive: true });
  };
  /** The click a browser sends after a drag would undo what the drag just did. */
  function swallowClick() {
    function stop(e) { e.stopPropagation(); e.preventDefault(); }
    window.addEventListener('click', stop, true);
    setTimeout(function () { window.removeEventListener('click', stop, true); }, 60);
  }
  /** Drag a piece and drop it. opts.grab(target) returns the element to carry, or null;
   *  opts.lift() runs once the drag starts; opts.drop(target) gets the element under the finger.
   *  Taps still arrive as clicks, so tap-to-move keeps working. */
  VT.drag = function (root, opts) {
    var id = null, node = null, ghost = null, x0 = 0, y0 = 0, box = null;
    root.style.touchAction = 'none'; VT.taps(root);
    function end() { if (ghost) ghost.remove(); ghost = node = null; id = null; }
    root.addEventListener('pointerdown', function (e) {
      if (id !== null || e.button > 0) return;
      node = opts.grab(e.target); if (!node) return;
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY;
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (!ghost) {
        if (Math.hypot(dx, dy) < 8) return;
        box = node.getBoundingClientRect(); var cs = getComputedStyle(node);
        ghost = node.cloneNode(true); ghost.classList.add('vt-ghost');
        ghost.style.cssText = 'left:' + box.left + 'px;top:' + box.top + 'px;width:' + box.width + 'px;height:' + box.height + 'px;font-size:' + cs.fontSize + ';color:' + cs.color;
        (root.parentNode || document.body).appendChild(ghost); opts.lift(); VT.buzz(8);
      }
      ghost.style.transform = 'translate(' + dx + 'px,' + (dy - (e.pointerType === 'touch' ? box.height * 0.35 : 0)) + 'px) scale(1.18)';
    });
    window.addEventListener('pointerup', function (e) {
      if (e.pointerId !== id) return; var was = ghost; end();
      if (was) { swallowClick(); opts.drop(document.elementFromPoint(e.clientX, e.clientY)); }
    });
    window.addEventListener('pointercancel', function (e) { if (e.pointerId === id) end(); });
  };
  /** Flick a card or tile upwards to play it: same as tapping it. */
  VT.flickUp = function (root, sel) {
    root.style.touchAction = 'none'; VT.taps(root);
    var el = null, y = 0, x = 0;
    root.addEventListener('pointerdown', function (e) { el = e.target.closest(sel); x = e.clientX; y = e.clientY; });
    window.addEventListener('pointerup', function (e) {
      var b = el; el = null; if (!b || y - e.clientY < 34 || y - e.clientY < Math.abs(x - e.clientX)) return;
      b.click(); swallowClick(); VT.buzz(10);
    });
  };

  /** Games refresh their score panel every frame; only real changes should reach the page. */
  function quietHud() {
    var d = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    document.querySelectorAll('.vt-hud [id]').forEach(function (e) {
      if (e.children.length) return;
      var last;
      Object.defineProperty(e, 'textContent', { configurable: true, get: function () { return d.get.call(e); }, set: function (v) { v = String(v); if (v !== last) { last = v; d.set.call(e, v); } } });
    });
  }

  // ── Theme picker ─────────────────────────────────────────────
  function mountThemePicker() {
    var hud = document.querySelector('.vt-hud');
    if (!hud || !window.VTThemes || VT.preview) return;
    var btn = document.createElement('button');
    btn.className = 'vt-theme-btn';
    btn.type = 'button';
    btn.title = 'Change theme';
    btn.setAttribute('aria-label', 'Change theme');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor"/></svg>';
    hud.appendChild(btn);
    var panel = null;
    function close() { if (panel) { panel.remove(); panel = null; btn.setAttribute('aria-expanded', 'false'); } }
    function open() {
      pauseListeners.forEach(function (fn) { fn(); });
      panel = document.createElement('div');
      panel.className = 'vt-themes';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', 'Theme');
      VTThemes.list().forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(t.id === VTThemes.current()));
        b.innerHTML = '<i style="background:#' + t.p.bg + ';border-color:#' + t.p.line2 + '"><u style="background:#' + t.p.lime + '"></u><u style="background:#' + t.p.violet + '"></u><u style="background:#' + t.p.cyan + '"></u></i>' + t.name;
        b.addEventListener('click', function () { VTThemes.set(t.id); close(); btn.focus(); });
        panel.appendChild(b);
      });
      document.body.appendChild(panel);
      btn.setAttribute('aria-expanded', 'true');
      panel.querySelector('[aria-pressed="true"]').focus();
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel) close(); else open(); });
    document.addEventListener('pointerdown', function (e) { if (panel && !panel.contains(e.target) && !btn.contains(e.target)) close(); }, true);
    window.addEventListener('keydown', function (e) { if (panel) { if (e.key === 'Escape') { close(); btn.focus(); } e.stopImmediatePropagation(); } }, true);
  }

  // ── Handshake ────────────────────────────────────────────────
  /** Each game calls VT.ready() once its init code has run without errors.
   *  If it never does (crash, missing file), the host shows an error state. */
  VT.ready = function () {
    if (VT.reducedMotion) document.documentElement.classList.add('reduced-motion');
    mountThemePicker();
    post({ type: 'voltara:ready', slug: slug });
  };

  // Every button on the page, so “Play again” works straight after a swipe too.
  VT.taps(document.body);
  quietHud();
  window.VT = VT;
})();
