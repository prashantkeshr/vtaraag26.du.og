/* Compact chess engine for VOLTARA Chess: full legal move generation
 * (castling, en passant, promotion), draw detection and an alpha-beta search
 * with quiescence. Board is a 64-char array, index 0 = a8, 63 = h1.
 * White pieces are upper case. */
(function (root) {
  'use strict';
  var N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  var DI = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var OR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var ALL = DI.concat(OR);
  var START = 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR';

  function isW(p) { return p !== '.' && p < 'a'; }

  function create() {
    return { b: START.split(''), w: true, c: 'KQkq', ep: -1, half: 0, reps: {} };
  }

  function fromFen(fen) {
    var f = fen.split(' ');
    var b = [];
    f[0].split('/').forEach(function (r) {
      r.split('').forEach(function (ch) { if (/\d/.test(ch)) for (var i = 0; i < +ch; i++) b.push('.'); else b.push(ch); });
    });
    return { b: b, w: f[1] === 'w', c: f[2] === '-' ? '' : f[2], ep: f[3] === '-' ? -1 : (8 - +f[3][1]) * 8 + f[3].charCodeAt(0) - 97, half: +(f[4] || 0), reps: {} };
  }

  function attacked(b, sq, byWhite) {
    var x = sq & 7, y = sq >> 3, i, nx, ny, p, d;
    var dy = byWhite ? 1 : -1, pawn = byWhite ? 'P' : 'p';
    for (d = -1; d <= 1; d += 2) {
      nx = x + d; ny = y + dy;
      if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && b[ny * 8 + nx] === pawn) return true;
    }
    var kn = byWhite ? 'N' : 'n', kg = byWhite ? 'K' : 'k', q = byWhite ? 'Q' : 'q';
    for (i = 0; i < 8; i++) {
      nx = x + N[i][0]; ny = y + N[i][1];
      if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8 && b[ny * 8 + nx] === kn) return true;
      nx = x + ALL[i][0]; ny = y + ALL[i][1];
      var sl = i < 4 ? (byWhite ? 'B' : 'b') : (byWhite ? 'R' : 'r');
      var step = 1;
      while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        p = b[ny * 8 + nx];
        if (p !== '.') { if (p === sl || p === q || (step === 1 && p === kg)) return true; break; }
        nx += ALL[i][0]; ny += ALL[i][1]; step++;
      }
    }
    return false;
  }

  function inCheck(s, white) { return attacked(s.b, s.b.indexOf(white ? 'K' : 'k'), !white); }

  /** Move: { f, t, p: promotion piece (lower case) | '', e: en passant, k: castling } */
  function pseudo(s, capsOnly) {
    var out = [], b = s.b, w = s.w;
    for (var i = 0; i < 64; i++) {
      var p = b[i];
      if (p === '.' || isW(p) !== w) continue;
      var x = i & 7, y = i >> 3, k = p.toLowerCase(), j, nx, ny, t;
      if (k === 'p') {
        var dy = w ? -1 : 1, last = w ? 0 : 7;
        ny = y + dy; t = ny * 8 + x;
        if (b[t] === '.') {
          if (ny === last) { out.push({ f: i, t: t, p: 'q' }); if (!capsOnly) ['r', 'b', 'n'].forEach(function (q) { out.push({ f: i, t: t, p: q }); }); }
          else if (!capsOnly) {
            out.push({ f: i, t: t, p: '' });
            if (y === (w ? 6 : 1) && b[t + dy * 8] === '.') out.push({ f: i, t: t + dy * 8, p: '' });
          }
        }
        for (var d = -1; d <= 1; d += 2) {
          nx = x + d;
          if (nx < 0 || nx > 7) continue;
          t = ny * 8 + nx;
          if (b[t] !== '.' && isW(b[t]) !== w) {
            if (ny === last) ['q', 'r', 'b', 'n'].forEach(function (q) { out.push({ f: i, t: t, p: q }); });
            else out.push({ f: i, t: t, p: '' });
          } else if (t === s.ep) out.push({ f: i, t: t, p: '', e: true });
        }
      } else {
        var dirs = k === 'n' ? N : k === 'b' ? DI : k === 'r' ? OR : ALL;
        var one = k === 'n' || k === 'k';
        for (j = 0; j < dirs.length; j++) {
          nx = x + dirs[j][0]; ny = y + dirs[j][1];
          while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
            t = ny * 8 + nx;
            if (b[t] === '.') { if (!capsOnly) out.push({ f: i, t: t, p: '' }); }
            else { if (isW(b[t]) !== w) out.push({ f: i, t: t, p: '' }); break; }
            if (one) break;
            nx += dirs[j][0]; ny += dirs[j][1];
          }
        }
        if (k === 'k' && !capsOnly && i === (w ? 60 : 4)) {
          if (s.c.indexOf(w ? 'K' : 'k') !== -1 && b[i + 1] === '.' && b[i + 2] === '.' && !attacked(b, i, !w) && !attacked(b, i + 1, !w)) out.push({ f: i, t: i + 2, p: '', k: true });
          if (s.c.indexOf(w ? 'Q' : 'q') !== -1 && b[i - 1] === '.' && b[i - 2] === '.' && b[i - 3] === '.' && !attacked(b, i, !w) && !attacked(b, i - 1, !w)) out.push({ f: i, t: i - 2, p: '', k: true });
        }
      }
    }
    return out;
  }

  /** Returns a new state (states are immutable, which keeps undo trivial). */
  function make(s, m) {
    var b = s.b.slice(), p = b[m.f], w = s.w, cap = b[m.t] !== '.' || m.e;
    b[m.t] = m.p ? (w ? m.p.toUpperCase() : m.p) : p;
    b[m.f] = '.';
    if (m.e) b[m.t + (w ? 8 : -8)] = '.';
    if (m.k) { if (m.t > m.f) { b[m.t - 1] = b[m.t + 1]; b[m.t + 1] = '.'; } else { b[m.t + 1] = b[m.t - 2]; b[m.t - 2] = '.'; } }
    var c = s.c;
    if (c) {
      if (p === 'K') c = c.replace('K', '').replace('Q', '');
      if (p === 'k') c = c.replace('k', '').replace('q', '');
      if (m.f === 63 || m.t === 63) c = c.replace('K', '');
      if (m.f === 56 || m.t === 56) c = c.replace('Q', '');
      if (m.f === 7 || m.t === 7) c = c.replace('k', '');
      if (m.f === 0 || m.t === 0) c = c.replace('q', '');
    }
    var pawn = p === 'P' || p === 'p';
    return { b: b, w: !w, c: c, ep: pawn && Math.abs(m.t - m.f) === 16 ? (m.t + m.f) / 2 : -1, half: pawn || cap ? 0 : s.half + 1, reps: s.reps };
  }

  function legal(s, capsOnly) {
    return pseudo(s, capsOnly).filter(function (m) { return !inCheck(make(s, m), s.w); });
  }

  function key(s) { return s.b.join('') + s.w + s.c + s.ep; }

  /** Plays a move for real: also records the position for threefold repetition. */
  function play(s, m) {
    var n = make(s, m), k = key(n);
    n.reps = Object.assign({}, s.reps);
    n.reps[k] = (n.reps[k] || 0) + 1;
    return n;
  }

  function status(s) {
    if (!legal(s).length) return inCheck(s, s.w) ? 'checkmate' : 'stalemate';
    if (s.half >= 100) return 'fifty';
    if (s.reps[key(s)] >= 3) return 'repetition';
    var left = s.b.join('').replace(/[.kK]/g, '');
    if (left.length === 0 || /^[bBnN]$/.test(left)) return 'material';
    return inCheck(s, s.w) ? 'check' : 'play';
  }

  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  };

  function evaluate(s) {
    var v = 0;
    for (var i = 0; i < 64; i++) {
      var p = s.b[i];
      if (p === '.') continue;
      var k = p.toLowerCase();
      if (isW(p)) v += VAL[k] + PST[k][i]; else v -= VAL[k] + PST[k][i ^ 56];
    }
    return s.w ? v : -v;
  }

  function order(s, ms) {
    ms.forEach(function (m) { var c = s.b[m.t]; m.o = (c !== '.' ? 10 * VAL[c.toLowerCase()] - VAL[s.b[m.f].toLowerCase()] + 1000 : 0) + (m.p === 'q' ? 9000 : 0); });
    return ms.sort(function (a, b) { return b.o - a.o; });
  }

  function quiesce(s, a, be, d) {
    var e = evaluate(s);
    if (e >= be) return be;
    if (e > a) a = e;
    if (d <= 0) return a;
    var ms = order(s, pseudo(s, true));
    for (var i = 0; i < ms.length; i++) {
      var n = make(s, ms[i]);
      if (inCheck(n, s.w)) continue;
      var v = -quiesce(n, -be, -a, d - 1);
      if (v >= be) return be;
      if (v > a) a = v;
    }
    return a;
  }

  function search(s, depth, a, be, ply) {
    if (depth <= 0) return quiesce(s, a, be, 4);
    var ms = order(s, pseudo(s)), any = false;
    for (var i = 0; i < ms.length; i++) {
      var n = make(s, ms[i]);
      if (inCheck(n, s.w)) continue;
      any = true;
      var v = -search(n, depth - 1, -be, -a, ply + 1);
      if (v >= be) return be;
      if (v > a) a = v;
    }
    if (!any) return inCheck(s, s.w) ? -100000 + ply : 0;
    return a;
  }

  /** level 1–3. Level 1 searches one ply and often picks a second-best move. */
  function best(s, level) {
    var ms = order(s, legal(s));
    if (!ms.length) return null;
    var spread = level === 1 ? 90 : level === 2 ? 25 : 8, top = -Infinity;
    ms.forEach(function (m) {
      var n = play(s, m);
      if (s.half >= 99 || n.reps[key(n)] >= 3) m.s = 0;
      else m.s = -search(n, [0, 0, 2, 3][level], -Infinity, -top + spread, 1);
      if (m.s > top) top = m.s;
    });
    var good = ms.filter(function (m) { return m.s > top - spread; });
    if (top > 50000) good = ms.filter(function (m) { return m.s === top; });
    return good[Math.floor(Math.random() * good.length)];
  }

  var api = { create: create, fromFen: fromFen, legal: legal, make: make, play: play, status: status, best: best, isW: isW, inCheck: inCheck };
  if (typeof module !== 'undefined') module.exports = api; else root.ChessEngine = api;
})(this);
