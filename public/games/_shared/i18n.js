/* In-game text in other languages, chosen with ?lang=xx.
 * Games keep writing English; this swaps each piece of text as it reaches the
 * page, before it is painted. Words live in lang-<xx>.js:
 *   VTLang.add({ common: 'a|b|…' (same order as COMMON), '<slug>': { 'English {0}': 'Other {0}' } })
 * {0} takes the first gap in the English text, itself translated; {0~} prefers
 * the entry 'Word~', for languages where a word changes form inside a sentence. */
(function () {
  'use strict';
  var COMMON = 'Turn|Wins|New|Undo|Time|Move|Moves|Points|Shots|Round|You|Computer|White|Black|Red|Green|Yellow|Blue|Easy|Medium|Hard|Computer · Easy|2 players|3 players|4 players|1 vs 1 computer|1 vs computer|1 vs 3 computers|Resume game|Play again|New game|Next round|Change opponent|Change players|Play free|Play the computer or a friend|You win!|You win|{0} wins|Draw|Computer is thinking…|Your move|Your turn|Rolling…|Move taken back|Roll the dice|Change theme|Theme|Volt|Ocean|Ember|Felt|Walnut|Synth|Paper|Candy'.split('|');
  var lang = (location.search.match(/[?&]lang=(hi|ne|zh|ja|tr|fa|es|ar)(?:&|$)/) || [])[1];
  if (!lang) return;
  var STOP = { hi: '।', ne: '।', zh: '。', ja: '。' }[lang] || '.', GAP = lang === 'zh' || lang === 'ja' ? '' : ' ';
  var slug = (location.pathname.match(/games\/([^/]+)\//) || [])[1], exact = new Map(), forms = [], memo = new Map();

  function put(en, to) {
    if (en.indexOf('{') < 0) { if (!exact.has(en)) exact.set(en, to); return; }
    forms.push([new RegExp('^' + en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '([^.!?]+?)') + '$'), to]);
  }
  /** One phrase, or undefined when it is not known. */
  function phrase(s) {
    if (exact.has(s)) return exact.get(s);
    for (var i = 0; i < forms.length; i++) {
      var m = s.match(forms[i][0]);
      if (m) return forms[i][1].replace(/\{(\d)(~?)\}/g, function (_, n, bend) { var w = m[+n + 1]; return (bend && exact.get(w + '~')) || phrase(w) || w; });
    }
  }
  function sentence(s) {
    var t = phrase(s), end = s.slice(-1);
    if (t === undefined && /[.!]/.test(end)) { t = phrase(s.slice(0, -1)); if (t !== undefined) t += end === '.' ? STOP : end; }
    return t;
  }
  function tr(s) {
    if (memo.has(s)) return memo.get(s);
    var t = sentence(s);
    if (t === undefined) t = s.replace(/([.!?…]) (?=\S)/g, '$1\n').split('\n').map(function (x) { var y = sentence(x); return y === undefined ? x : y; }).join(GAP);
    if (memo.size > 4000) memo.clear();
    memo.set(s, t);
    return t;
  }

  function text(n) {
    var p = n.parentNode, s = n.data, k = s.trim();
    if (!/[A-Za-z]/.test(k) || (p && /^(SCRIPT|STYLE)$/i.test(p.nodeName))) return;
    var t = tr(k);
    if (t !== k) n.data = s.replace(k, function () { return t; });
  }
  function attrs(e) {
    ['aria-label', 'title'].forEach(function (a) { var v = e.getAttribute(a), t = v && /[A-Za-z]/.test(v) ? tr(v) : v; if (t !== v) e.setAttribute(a, t); });
  }
  function walk(n) {
    if (n.nodeType === 3) return text(n);
    if (n.nodeType !== 1) return;
    attrs(n);
    for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
  }

  window.VTLang = { id: lang, tr: tr, COMMON: COMMON, add: function (d) {
    var own = d[slug] || {}, c = d.common.split('|');
    Object.keys(own).forEach(function (k) { put(k, own[k]); });
    COMMON.forEach(function (k, i) { put(k, c[i]); });
    Object.keys(d.extra || {}).forEach(function (k) { put(k, d.extra[k]); });
    var root = document.documentElement;
    root.lang = lang; root.setAttribute('data-lang', lang);
    new MutationObserver(function (l) {
      l.forEach(function (m) { if (m.type === 'attributes') attrs(m.target); else if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(walk); });
    }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title'] });
    walk(root);
  } };
  // Written into the page so the words are ready before the game draws anything.
  document.write('<script src="../_shared/lang-' + lang + '.js"><\/script>');
})();
