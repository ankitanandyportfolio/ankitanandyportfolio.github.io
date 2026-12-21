/* The case study as pages of the same diary as the portfolio.
   1. every line of text stands on a ruled line  2. the prototype fits its phone */
(function () {
  'use strict';
  var ROW = 30, ON = ROW - 2.5;                       // the space between two ruled lines (--row in case-study.css); text stands just above the line

  // 1. all heights in the layout are whole rows, so each text only moves a few pixels
  var TEXTS = '.label, h1, h2, h3, p, li, dt, dd, .num, .pill, .tag, .node, .arrow, .step > *, .topbar > *, .foot > *, .toc a, table';
  function sit() {
    var all = Array.prototype.filter.call(document.querySelectorAll(TEXTS), function (e) { e.style.top = ''; return e.offsetParent && e.closest('.page'); });
    var marks = all.map(function (e) {
      var i = document.createElement('i'), at = e.tagName === 'TABLE' ? e.querySelector('td') : e; i.style.cssText = 'display:inline-block;width:0;height:0;margin:0;padding:0';
      at.insertBefore(i, at.firstChild); return i;
    });
    var ys = marks.map(function (m, k) { var y = 0, e = m, page = all[k].closest('.page'); for (; e && e !== page; e = e.offsetParent) y += e.offsetTop + (e === m ? 0 : e.clientTop); return y; });
    marks.forEach(function (m) { m.remove(); });
    all.forEach(function (e, k) { var y = ys[k] - ON; e.style.top = (Math.round(y / ROW) * ROW - y).toFixed(1) + 'px'; });
  }

  // 2. the 390 x 844 prototype inside the phone frame, at any width
  var frames = document.querySelectorAll('.device-screen iframe');
  function fit() { frames.forEach(function (f) { f.style.transform = 'scale(' + f.parentNode.clientWidth / 390 + ')'; }); }

  function all() { fit(); sit(); }
  var wait; addEventListener('resize', function () { fit(); clearTimeout(wait); wait = setTimeout(sit, 120); });
  all(); addEventListener('load', all); if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
})();
