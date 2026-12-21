/* ==========================================================================
   The ruled page: every line of text stands on a ruled line, like writing in an exercise book.
   Line heights are whole rows (--row in site.css), so it is enough to move each text
   a few pixels until its first line stands right; the layout itself does not change.
   Needs hero.js (window.AN). AN.sit(section) does one section again.
   ========================================================================== */
(function () {
  'use strict';
  var ROW = AN.ROW, ON = ROW - 2.5;                   // text stands just above the line
  // what moves : what stands on the line (when that is something inside it)
  var TEXTS = {
    about: ['.iam'],                                  // the rest follows it: see column()
    can: ['h2', '.bold > .line', '.mark : .line', '.note', '.pick : .lab'],
    work: ['h2', '#workBlurb', '.wheel-hint', '.wheel-info : .cat', '.blurb', '.count', '.card : h3', '.card .line', '.card .tools'],
    contact: ['h2', '.mail', '.links : a', '.fine : span']
  };
  function each(sel, root, f) { Array.prototype.forEach.call(root.querySelectorAll(sel), f); }
  function sit(sec) {
    var list = TEXTS[sec.id]; if (!list) return;
    each('h2, .iam, .bold, .cat', sec, function (e) { var size = parseFloat(getComputedStyle(e).fontSize); e.style.lineHeight = Math.max(1, Math.ceil((size * .86 + (e.className === 'bold' ? 3 : 0)) / ROW)) * ROW + 'px'; });      // capitals only, so a row can be tight
    list.forEach(function (s) {
      s = s.split(' : ');
      each(s[0], sec, function (e) {
        var t = s[1] ? e.querySelector(s[1]) : e; if (!t || !t.offsetParent) return;
        if (getComputedStyle(e).position === 'static') e.style.position = 'relative';
        var abs = e.classList.contains('wheel-info'), prop = abs ? 'marginBottom' : 'top'; e.style[prop] = '';
        var y = AN.baseline(t, sec) - ON, d = Math[abs ? 'floor' : 'round'](y / ROW + (abs ? .02 : 0)) * ROW - y; e.style[prop] = (abs ? -d : d).toFixed(1) + 'px';
      });
    });
    if (sec.id === 'about') column(sec);
  }
  // About: the same number of rows between the lines on every screen: the name, one empty row, the words, then room before the buttons
  function column(sec) {
    var q = function (s) { return sec.querySelector(s); }, name = q('h2 em'), ps = sec.querySelectorAll('.about-text > p'), y = AN.baseline(q('.iam'), sec);
    function put(e, t, rows) { e.style.position = 'relative'; e.style.top = ''; y += rows * ROW; e.style.top = (y - AN.baseline(t, sec)).toFixed(1) + 'px'; }
    put(name, name, Math.ceil((parseFloat(getComputedStyle(name).fontSize) * .72 + 14) / ROW));
    Array.prototype.forEach.call(ps, function (p) { put(p, p, 2); y += Math.round(p.offsetHeight / ROW - 1) * ROW; });
    put(q('.btns'), q('.btns .btn'), 3);
  }
  function all() { Object.keys(TEXTS).forEach(function (id) { sit(document.getElementById(id)); }); }
  var wait; addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(all, 120); });
  AN.sit = sit; all(); addEventListener('load', all); if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
})();
