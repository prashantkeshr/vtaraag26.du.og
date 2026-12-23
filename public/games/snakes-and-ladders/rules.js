/* Snakes and Ladders: squares 1–100, position 0 is off the board. */
(function (root) {
  'use strict';
  var LADDER = { 3: 24, 8: 30, 21: 42, 28: 76, 50: 67, 63: 81, 71: 92, 80: 99 };
  var SNAKE = { 98: 65, 95: 56, 88: 36, 74: 47, 62: 18, 49: 11, 40: 22, 27: 5, 93: 72 };
  /** Column and row (row 0 at the top) of a square. */
  function cell(n) { var r = Math.floor((n - 1) / 10), c = (n - 1) % 10; return [r % 2 ? 9 - c : c, 9 - r]; }
  /** exact throw needed to finish; otherwise the token stays put */
  function move(from, roll) {
    var to = from + roll; if (to > 100) return { path: [], jump: null, end: from };
    var path = []; for (var i = from + 1; i <= to; i++) path.push(i);
    var j = LADDER[to] || SNAKE[to] || null;
    return { path: path, jump: j, up: !!LADDER[to], end: j || to };
  }
  root.Snakes = { LADDER: LADDER, SNAKE: SNAKE, cell: cell, move: move };
})(typeof window !== 'undefined' ? window : globalThis);
