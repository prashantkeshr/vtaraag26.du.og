/* VOLTARA game themes. Loaded before vt.js.
 *
 * Every game is written against the "volt" palette. A theme supplies the same
 * tokens with different values: DOM games pick them up as CSS variables, and
 * canvas games are remapped at draw time (any base-palette hex or rgba triple
 * assigned to a canvas style is translated). Game code never needs to know
 * which theme is active. */
(function () {
  'use strict';
  var BASE = {
    bg: '07080a', ink: '0a0b0c', well: '0d0f11', panel: '111315', raise: '181b1e', raise2: '1f2327',
    line: '25292e', line2: '353b42', dim: '5d656d', muted: '8d959e', text: 'eef0f2', hi: 'ffffff',
    lime: 'c8ff2e', violet: '8b7dff', cyan: '3ee6ff', amber: 'ffb547', red: 'ff5c5c',
  };
  var KEYS = Object.keys(BASE);
  // Near-duplicates used by older games fold into the closest token.
  var ALIAS = { '0b0c0e': 'well', '101214': 'well', '0f1113': 'well', '131619': 'panel', '0f1512': 'panel', '15181b': 'raise', '1b1e22': 'raise', '1c1f23': 'raise', '1d2024': 'raise', '24282d': 'raise2', '262a2f': 'raise2' };
  function pal(s) { var o = {}; s.split(' ').forEach(function (v, i) { o[KEYS[i]] = v; }); return o; }

  var THEMES = {
    volt: { name: 'Volt', p: BASE },
    ocean: { name: 'Ocean', p: pal('04121c 04121c 07202e 0a283a 0f3348 154159 164359 226080 5d8ba3 94b8ca e8f6fc ffffff 2ee6c5 a78bfa 5cc8ff ffc857 ff6b7a') },
    ember: { name: 'Ember', p: pal('150a08 1a0b06 1f100c 281510 351d16 45271d 482a20 6f4233 a17361 cfa593 fff1ea ffffff ff8a3d e0557a ffd9a0 ffc14d ff4848') },
    felt: { name: 'Felt', p: pal('07170f 14210f 0b2117 0e2a1d 143625 1b4430 1d4a34 2c6a4b 6a9a80 a0c4b0 f1f7ee ffffff f2d16b e8795a 7fd6c2 f4a950 ff6f61') },
    walnut: { name: 'Walnut', p: pal('17100b 1d1209 20160f 291c13 35251a 432f21 46321f 6b4c33 9a7a5e c4a88c f8efe4 ffffff f0b45b c9754b 9cc5a1 e9c46a e76f51') },
    synth: { name: 'Synth', p: pal('0f0620 1a0618 160a2e 1c0d3a 28134f 341a65 3a1d70 55309a 8a6cbb b79fdc f6efff ffffff ff4fb8 9d6bff 34e4ff ffd23f ff5577') },
    paper: { name: 'Paper', light: true, p: pal('f4f1ea ffffff fbf9f4 ffffff ece7db e0d9c9 d9d2c2 b9b09c 7a7160 655d4f 1d1a16 1d1a16 2f6b4f 5b4bc4 1f7a99 b5680c c23b33') },
    candy: { name: 'Candy', light: true, p: pal('fff3f6 ffffff ffffff ffffff ffe3ea ffd1dd f7ccd8 e59fb3 9a6a7c 7f5363 3a1d28 3a1d28 7048e8 2f9e44 1c7ed6 e67700 e03131') },
  };

  var root = document.documentElement;
  var slug = (location.pathname.match(/games\/([^/]+)\//) || [])[1] || 'game';
  var STORE = 'voltara:theme:' + slug;
  var fallback = root.getAttribute('data-vt-theme') || 'volt';
  // Games whose rules depend on fixed bright colours opt out of light themes.
  var darkOnly = root.hasAttribute('data-vt-dark-only');
  // Illustrated games paint their own scenery; themes restyle only the frame around it.
  var scene = root.hasAttribute('data-vt-scene');
  var hexMap = {}, rgbMap = {}, cache = {}, listeners = [];
  var current = fallback;

  function rgb(h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }

  function apply(id) {
    var t = THEMES[id] || THEMES.volt;
    current = THEMES[id] ? id : 'volt';
    hexMap = {}; rgbMap = {}; cache = {};
    KEYS.forEach(function (k) {
      root.style.setProperty('--' + k, '#' + t.p[k]);
      hexMap[BASE[k]] = t.p[k];
      rgbMap[rgb(BASE[k]).join(',')] = rgb(t.p[k]).join(',');
    });
    Object.keys(ALIAS).forEach(function (h) { hexMap[h] = current === 'volt' ? h : t.p[ALIAS[h]]; });
    root.style.colorScheme = t.light ? 'light' : 'dark';
    root.classList.toggle('vt-light', !!t.light);
    listeners.forEach(function (fn) { fn(current); });
  }

  function map(v) {
    if (typeof v !== 'string' || current === 'volt' || scene) return v;
    if (cache[v] !== undefined) return cache[v];
    var out = v, m;
    if (v[0] === '#') {
      var h = v.slice(1).toLowerCase();
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      if (hexMap[h.slice(0, 6)]) out = '#' + hexMap[h.slice(0, 6)] + h.slice(6);
    } else if ((m = v.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(.*)$/))) {
      var to = rgbMap[m[1] + ',' + m[2] + ',' + m[3]];
      if (to) out = 'rgba(' + to + m[4];
    } else return v; // hsl() etc: not cached, may be generated per frame
    return (cache[v] = out);
  }

  // Translate palette colours as canvases draw.
  ['fillStyle', 'strokeStyle', 'shadowColor'].forEach(function (prop) {
    var d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, prop);
    Object.defineProperty(CanvasRenderingContext2D.prototype, prop, {
      configurable: true, enumerable: d.enumerable, get: d.get,
      set: function (v) { d.set.call(this, map(v)); },
    });
  });

  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  if (saved && (!THEMES[saved] || (darkOnly && THEMES[saved].light))) saved = null;
  apply(/[?&]preview=1/.test(location.search) ? fallback : saved || fallback);

  window.VTThemes = {
    list: function () { return Object.keys(THEMES).filter(function (k) { return !darkOnly || !THEMES[k].light; }).map(function (k) { return { id: k, name: THEMES[k].name, p: THEMES[k].p }; }); },
    current: function () { return current; },
    isLight: function () { return !!THEMES[current].light; },
    set: function (id) { apply(id); try { localStorage.setItem(STORE, id); } catch (e) {} },
    onChange: function (fn) { listeners.push(fn); },
    map: map,
  };
})();
