/* Playing cards drawn as SVG: pips for numbers, original court emblems for J, Q, K.
 * Suits: 0 spades, 1 hearts, 2 clubs, 3 diamonds. Ranks 1 (ace) to 13. */
(function () {
  'use strict';
  var P = ['M50 4C34 28 8 42 8 63c0 13 10 21 21 21 7 0 13-3 17-8-1 8-4 14-9 20h26c-5-6-8-12-9-20 4 5 10 8 17 8 11 0 21-8 21-21C92 42 66 28 50 4z', 'M50 92C20 66 6 50 6 32 6 17 17 8 28 8c10 0 18 6 22 15C54 14 62 8 72 8c11 0 22 9 22 24 0 18-14 34-44 60z', 'M50 4a21 21 0 0 0-17 33A21 21 0 1 0 46 71c-1 10-4 18-10 25h28c-6-7-9-15-10-25a21 21 0 1 0 13-34A21 21 0 0 0 50 4z', 'M50 4L88 50 50 96 12 50z'];
  var RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUIT = ['spades', 'hearts', 'clubs', 'diamonds'];
  var INK = ['#1b1d24', '#c8202f', '#1b1d24', '#c8202f'];
  var L = 31, M = 50, R = 69, PIP = {
    2: [[M, 28], [M, 112]], 3: [[M, 28], [M, 70], [M, 112]], 4: [[L, 28], [R, 28], [L, 112], [R, 112]], 5: [[L, 28], [R, 28], [M, 70], [L, 112], [R, 112]],
    6: [[L, 28], [R, 28], [L, 70], [R, 70], [L, 112], [R, 112]], 7: [[L, 28], [R, 28], [M, 49], [L, 70], [R, 70], [L, 112], [R, 112]], 8: [[L, 28], [R, 28], [M, 49], [L, 70], [R, 70], [M, 91], [L, 112], [R, 112]],
    9: [[L, 28], [R, 28], [L, 56], [R, 56], [M, 70], [L, 84], [R, 84], [L, 112], [R, 112]], 10: [[L, 28], [R, 28], [M, 42], [L, 56], [R, 56], [L, 84], [R, 84], [M, 98], [L, 112], [R, 112]] };
  function pip(s, x, y, z, flip) { return '<path d="' + P[s] + '" transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -z : z) + ') translate(-50 -50)"/>'; }
  /** One half of a court figure, drawn around x = 50 above the middle line; the other half is its rotation. */
  function court(s, r) {
    var a = INK[s], b = '#e3a92b', c = s % 2 ? '#1f4e8c' : '#b8222f', skin = '#f3d3b0', h = '';
    if (r === 12) h += '<path d="M36 40C34 52 30 56 29 62H71C70 56 66 52 64 40Z" fill="#7a4319"/>';
    h += '<path d="M24 70C25 57 36 52 50 52S75 57 76 70Z" fill="' + c + '"/><path d="M42 53L50 70 58 53Z" fill="' + b + '"/><path d="M30 60l5 10M70 60l-5 10" stroke="' + b + '" stroke-width="2.4"/>';
    h += '<path d="M40 36h20v9c0 7-5 11-10 11s-10-4-10-11z" fill="' + skin + '"/>';
    if (r === 13) h += '<path d="M39 43c2 4 6 3 11 3s9 1 11-3c1 9-4 17-11 17s-12-8-11-17z" fill="#6b3a16"/>';
    h += '<circle cx="46" cy="41" r="1.2" fill="#222"/><circle cx="54" cy="41" r="1.2" fill="#222"/>';
    if (r === 13) h += '<path d="M36 37L33 21l9 7 8-11 8 11 9-7-3 16Z" fill="' + b + '" stroke="#8a5a0a"/><path d="M36 33h28" stroke="' + a + '" stroke-width="2.5"/>';
    if (r === 12) h += '<path d="M38 36C38 26 44 25 50 19C56 25 62 26 62 36C56 32 44 32 38 36Z" fill="' + b + '" stroke="#8a5a0a"/><circle cx="50" cy="19" r="2.6" fill="' + c + '"/>';
    if (r === 11) h += '<path d="M37 37C36 27 42 23 52 23S64 28 63 37Z" fill="' + c + '" stroke="#0004"/><path d="M60 28C66 22 70 16 72 17C74 24 70 32 62 34Z" fill="' + b + '"/><path d="M37 36H63" stroke="' + b + '" stroke-width="3"/>';
    return h;
  }
  function svg(s, r) {
    var ink = INK[s], corner = '<text x="' + (r === 10 ? 1.5 : 4.5) + '" y="20" font-size="20" font-weight="700" letter-spacing="' + (r === 10 ? -2 : 0) + '">' + RANK[r] + '</text>' + pip(s, 11.5, 31, 0.13), body = '';
    if (r === 1) body = pip(s, 50, 70, s ? 0.42 : 0.56) + (s ? '' : '<path d="' + P[0] + '" fill="none" stroke="#e3a92b" stroke-width="3" transform="translate(50 70) scale(.44) translate(-50 -50)"/>');
    else if (r < 11) body = PIP[r].map(function (q) { return pip(s, q[0], q[1], 0.17, q[1] > 70); }).join('');
    else body = '<rect x="22" y="13" width="56" height="114" rx="4" fill="#fbf3df" stroke="#c9a557"/><g>' + court(s, r) + '</g><g transform="rotate(180 50 70)">' + court(s, r) + '</g><path d="M24 70H76" stroke="#e3a92b" stroke-width="2"/>' + pip(s, 30, 23, 0.12) + pip(s, 70, 117, 0.12, true);
    return '<svg class="full" viewBox="0 0 100 140" fill="' + ink + '" aria-hidden="true">' + corner + '<g transform="rotate(180 50 70)">' + corner + '</g>' + body + '</svg>' +
      '<svg class="mini" viewBox="0 0 100 140" fill="' + ink + '" aria-hidden="true"><text x="' + (r === 10 ? 3 : 7) + '" y="38" font-size="42" font-weight="700" letter-spacing="' + (r === 10 ? -5 : 0) + '">' + RANK[r] + '</text>' + pip(s, 78, 24, 0.3) + pip(s, 50, 92, 0.68) + '</svg>';
  }
  var css = document.createElement('style');
  css.textContent = '.pc{position:absolute;left:0;top:0;width:var(--cw);height:var(--ch);padding:0;border:0;border-radius:calc(var(--cw)*.075);background:linear-gradient(160deg,#fff,#f7f3ea);box-shadow:0 0 0 .5px rgba(0,0,0,.35),0 1px 3px rgba(0,0,0,.4);transition:transform .18s ease-out;font-family:var(--display);user-select:none}' +
    '.pc svg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}.pc .mini{display:none}.minis .pc .mini{display:block}.minis .pc .full{display:none}' +
    '.pc.down{background:linear-gradient(145deg,var(--cloth),var(--cloth2));border:calc(var(--cw)*.05) solid #fbf8f0}.pc.down svg{display:none!important}' +
    '.pc.down::after{content:"";position:absolute;inset:6%;border:1px solid #e9c37a;border-radius:4%;background:repeating-linear-gradient(45deg,#e9c37a55 0 1px,transparent 1px 7px),repeating-linear-gradient(-45deg,#e9c37a55 0 1px,transparent 1px 7px)}' +
    '.pc.lift{transition:none;box-shadow:0 10px 22px rgba(0,0,0,.5);cursor:grabbing}.pc.hint{outline:3px solid var(--lime);outline-offset:1px}';
  document.head.appendChild(css);
  window.Cards = {
    RANK: RANK, SUIT: SUIT, pip: function (s) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + P[s] + '"/></svg>'; },
    name: function (c) { return ({ 1: 'Ace', 11: 'Jack', 12: 'Queen', 13: 'King' }[c.r] || c.r) + ' of ' + SUIT[c.s]; },
    red: function (c) { return c.s % 2 === 1; },
    el: function (c, tag) { var e = document.createElement(tag || 'div'); e.className = 'pc'; e.innerHTML = svg(c.s, c.r); return e; },
  };
})();
