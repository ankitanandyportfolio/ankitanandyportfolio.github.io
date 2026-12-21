/* ==========================================================================
   Most things between the hero and the project wheel ("What I can do" is in can.js), plus the contact line:
   tabs, reveals, the scroll line, and the dots that become an envelope.
   Needs hero.js (window.AN) and GSAP 3.
   ========================================================================== */
(function () {
  'use strict';
  var REDUCED = AN.REDUCED, HAS_GSAP = !!window.gsap, TAU = Math.PI * 2;
  function $(s, p) { return (p || document).querySelector(s); }
  function $$(s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }
  var resizers = [], rz;
  addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { resizers.forEach(function (f) { f(); }); }, 150); });

  // ---------- Resume and Contact: the one clicked last is the filled one ----------
  $$('.btns .btn').forEach(function (b, i, all) {
    b.addEventListener('click', function () { all.forEach(function (o) { o.classList.toggle('line', o !== b); }); });
  });

  // ---------- Reveals, and the tab of the section you are in ----------
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
  }, { threshold: .2 });
  $$('.reveal').forEach(function (e) { seen.observe(e); });

  var tabs = $$('.tabs a'), marks = ['home', 'about', 'work', 'contact'].map(function (id) { return document.getElementById(id); });
  var bar = $('.tabs');
  function tab() {
    bar.classList.toggle('stuck', bar.getBoundingClientRect().top < 1);
    var cur = 0;
    marks.forEach(function (m, i) { if (i && m.getBoundingClientRect().top < innerHeight * .45) cur = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = 3;
    tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

  // ---------- The line above the projects: its ball rolls along as you scroll ----------
  var work = $('#work'), thread = $('#thread'), tp = $('path', thread), tball = $('#threadBall'), total = byHand(), at = 0, to = 0, rolling = 0;
  function byHand() {
    var long = tp.getTotalLength(), n = 150, again = tp.cloneNode(), pts = [], i; for (i = 0; i <= n; i++) pts.push(tp.getPointAtLength(long * i / n));
    function pen(seed, amp, off) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + (p.x).toFixed(1) + ' ' + (p.y + off + amp * AN.shake(i * .23, seed)).toFixed(1); }).join(''); }
    tp.setAttribute('d', pen(3, 4.2, 0)); again.setAttribute('d', pen(8, 5, 1.5)); thread.appendChild(again); return tp.getTotalLength();
  }
  function aim() { to = AN.clamp((innerHeight - work.getBoundingClientRect().top) / (innerHeight * 1.15)); if (!rolling) rolling = requestAnimationFrame(roll); }
  function roll() {
    at += REDUCED ? to - at : (to - at) * .11;
    var p = tp.getPointAtLength(total * (.03 + at * .9));
    tball.style.transform = 'translate(' + p.x / 1440 * thread.clientWidth + 'px,' + p.y / 260 * thread.clientHeight + 'px)';
    rolling = Math.abs(to - at) > .0005 ? requestAnimationFrame(roll) : 0;
  }
  function onScroll() { tab(); aim(); }
  addEventListener('scroll', onScroll, { passive: true }); resizers.push(onScroll); onScroll();

  // ---------- Contact: the dots get connected into an envelope, and a paper plane, the send icon, comes in from your side of the screen and bumps it ----------
  var box = $('#contact'), lcv = $('#land'), foot = $('.fine span', box), lc = AN.fit(lcv), live = 0, was = 0, hand = { x: -999, y: -999 }, PACE = 1.65, LOOP = 13.4, HIT = 5, spot = null, top = 0, held = false;
  // where each dot sits on the envelope (half its height = 1), where it waits before that (share of the canvas), and the order the line goes round
  var DOTS = [[-1.5, -1], [-.75, -.42], [0, .16], [.75, -.42], [1.5, -1], [.5, -1], [-.5, -1], [-1.5, 0], [-1.5, 1], [-.5, 1], [.5, 1], [1.5, 1], [1.5, 0]];
  var WAIT = [[.36, .3], [.47, .72], [.6, .2], [.72, .62], [.93, .22], [.8, .12], [.53, .42], [.28, .66], [.4, .92], [.62, .9], [.76, .86], [.95, .8], [.87, .48]];
  var TOUR = [0, 1, 2, 3, 4, 5, 6, 0, 7, 8, 9, 10, 11, 12, 4], BODY = [0, 6, 5, 4, 12, 11, 10, 9, 8, 7], FLAP = [0, 1, 2, 3, 4];
  var loose = DOTS.concat([0]).map(function () { return { x: 0, y: 0, vx: 0, vy: 0 }; });                        // the last one is the plane
  resizers.push(function () { lc = AN.fit(lcv); if (REDUCED) connect(1.5); });
  function reach(e) { var b = lcv.getBoundingClientRect(); hand = { x: e.clientX - b.left, y: e.clientY - b.top - top }; }
  function leave() { hand = { x: -999, y: -999 }; }
  function onMail(e) { var b = lcv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top - top; return spot && x > spot[0] && x < spot[2] && y > spot[1] && y < spot[3] && !e.target.closest('a'); }
  box.addEventListener('pointermove', function (e) { reach(e); box.style.cursor = onMail(e) ? 'pointer' : ''; }); box.addEventListener('pointerleave', leave);
  box.addEventListener('touchmove', function (e) { reach(e.touches[0]); }, { passive: true }); box.addEventListener('touchend', leave);
  box.addEventListener('click', function (e) { if (onMail(e)) $('.mail', box).click(); });                          // the envelope writes to me too
  function connect(t) {
    if (Math.abs(lcv.clientWidth - lc.w) > 1 || Math.abs(lcv.clientHeight - lc.h) > 1) lc = AN.fit(lcv);      // the section changed size
    var x = lc.x, w = lc.w, dt = Math.min(.04, Math.max(0, t - was)), wide = w > 860, h = wide ? 400 : 320, i; was = t; top = Math.round(foot.getBoundingClientRect().top - lcv.getBoundingClientRect().top) - h - 6;      // just above the words at the very end, however many lines they take
    if (lcv.getBoundingClientRect().top + top < innerHeight * .8 && !held) live += dt;               // starts when you can see it
    var T = REDUCED ? 9 : live * PACE % LOOP, ease = AN.smooth, cl = AN.clamp;
    var S = Math.min(h * .27, (w - 44) / 3.9, 112), side = Math.max(w * .045, (w - 1280) / 2 + 72), cx = wide ? w - side - 2.2 * S : w / 2 - .3 * S, cy = h * .5;
    var fill = ease((T - 3.5) / .65) * (1 - ease((T - 11) / .65)), from = ease((T - 11.3) / 1.2), to = ease((T - 1.35) / 2.1), sway = ease((T - 6.4) / 1.6) * (1 - ease((T - 10.1) / .9));
    var tau = Math.max(0, T - HIT) / PACE, d = 1.75 * Math.exp(-3.9 * tau) * Math.sin(8.5 * tau), rot = -.13 * d + .018 * Math.sin(live * 1.3) * sway, lift = Math.sin(live * 1.7) * 4 * sway, ox = .2 * S * d, oy = -.3 * S * d;      // d: how far the bump has pushed it
    function push(o, X, Y, f0) {                      // things move out of the way of a hand and come back softly
      var dx = X + o.x - hand.x, dy = Y + o.y - hand.y, q = Math.hypot(dx, dy) || 1, f = Math.exp(-q * q / 12000) * f0;
      o.vx += (dx / q * f - o.x) * 120 * dt; o.vy += (dy / q * f - o.y) * 120 * dt; o.vx *= Math.exp(-dt * 7); o.vy *= Math.exp(-dt * 7); o.x += o.vx * dt; o.y += o.vy * dt;
    }
    var push1 = d, p = DOTS.map(function (a0, i) {                // from where they wait to their place in the envelope, and back before it starts again
      var g = ease((T - .25 - i * .045) / 1.1) * (1 - ease((T - 11.9 - i * .025) / 1.15)), c = Math.cos(rot), q = Math.sin(rot), z = (1 - push1 * (.13 + .055 * a0[0] + .05 * a0[1])) * S, ex = cx + ox + (a0[0] * c - a0[1] * q) * z, ey = cy + oy + lift + (a0[0] * q + a0[1] * c) * z;
      var a = WAIT[i], ax = (wide ? a[0] : (a[0] - .28) * 1.3 + .06) * w + Math.sin(live * .6 + i * 2) * 9, ay = a[1] * h + Math.cos(live * .5 + i * 3) * 9, bend = Math.sin(g * Math.PI) * 26 * (i % 2 ? 1 : -1), X = ax + (ex - ax) * g, Y = ay + (ey - ay) * g + bend;
      push(loose[i], X, Y, 38); return [X + loose[i].x, Y + loose[i].y];
    });
    spot = fill > .5 ? [cx - 1.5 * S, cy - S, cx + 2.2 * S, cy + 1.4 * S] : null;
    x.clearRect(0, 0, w, lc.h); x.save(); x.translate(0, top); x.lineCap = x.lineJoin = 'round';
    function path(list, close) {
      var q0, k0; x.beginPath(); (close ? list.concat([list[0]]) : list).forEach(function (k, i) {
        var q = k.length ? k : p[k]; if (!i) x.moveTo(q[0], q[1]); else if (k.length || k0.length) AN.bend(x, q0, q, 3); else if (k0 < k) AN.bend(x, q0, q, k0 * 13 + k); else { var dx = q[0] - q0[0], dy = q[1] - q0[1], l = Math.hypot(dx, dy) || 1, s = Math.sin((k * 13 + k0) * 7.3 + 1) * Math.min(4, l * .028); x.quadraticCurveTo((q0[0] + q[0]) / 2 + dy / l * s, (q0[1] + q[1]) / 2 - dx / l * s, q[0], q[1]); }
        q0 = q; k0 = k;
      }); if (close) x.closePath();
    }

    // paper: spreads from the tip of the flap
    if (fill > 0) {
      x.save(); x.beginPath(); x.arc(p[2][0], p[2][1], fill * S * 2.1, 0, TAU); x.clip();
      path(BODY, true); x.fillStyle = AN.CREAM; x.fill();
      x.strokeStyle = AN.WINE; x.lineWidth = Math.max(2, S * .03); path([8, [p[2][0] - S * .3, p[2][1] - S * .1]]); x.stroke(); path([11, [p[2][0] + S * .3, p[2][1] - S * .1]]); x.stroke();
      path(FLAP, true); x.fillStyle = AN.SKY; x.fill(); path(FLAP); x.stroke(); x.restore();
      x.save(); x.globalAlpha = fill * .35; x.strokeStyle = AN.CREAM; x.lineWidth = 1.5; x.beginPath();                 // a loose pen line round it
      [[0, -8, -9], [5, 2, -6], [4, 9, -8], [12, 6, 1], [11, 8, 9], [9, -3, 6], [8, -9, 8], [7, -6, -1], [0, -7, -12]].forEach(function (q, i) { var X = p[q[0]][0] + q[1], Y = p[q[0]][1] + q[2]; if (i) AN.bend(x, was1, [X, Y], i + 2); else x.moveTo(X, Y); was1 = [X, Y]; }); x.stroke(); x.restore();
    }
    // the line that connects the dots
    var was1, len = 0, stops = [0]; for (i = 1; i < TOUR.length; i++) { len += Math.hypot(p[TOUR[i]][0] - p[TOUR[i - 1]][0], p[TOUR[i]][1] - p[TOUR[i - 1]][1]); stops.push(len); }
    if (to - from > .002 && fill < 1) {
      x.save(); x.strokeStyle = AN.SKY; x.lineWidth = Math.max(2.4, S * .034); x.globalAlpha = 1 - fill; x.setLineDash([(to - from) * len, len * 3]); x.lineDashOffset = -from * len; path(TOUR); x.stroke(); x.restore();
    }
    // the dots: each one swells as the line gets to it; on the finished envelope only the tip stays, as its seal
    p.forEach(function (q, i) {
      var at = stops[TOUR.indexOf(i)] / len, d = to * len - at * len, hit = to > 0 && to < 1 ? Math.exp(-d * d / 900) : 0, r = (i === 2 ? 5.5 + fill * S * .12 : 5.5 * (1 - fill)) + hit * 5, born = REDUCED ? 1 : ease((live - i * .05) / .5);
      if (r * born < .2) return; AN.loop(x, q[0], q[1], r * born, r * born, i * 5 + 2, r * born * .15); x.fillStyle = i === 2 && fill > .5 ? AN.WINE : to >= at && to > 0 && from < at + .001 ? '#fff' : AN.CREAM; x.fill();
    });

    // the plane: starts huge, close to you, flies into the screen, bumps the envelope and settles at its corner
    var come = cl((T - HIT + 1.25) / 1.25), rest = 1 - ease((T - 10.65) / .6);
    if (come > 0 && rest > .01) {
      var near = 1 / (.14 + .86 * come), set = ease(tau / .75), o = loose[13], k = S * .056 * near * (1 - .12 * d) * rest;       // near: how big it looks from where you sit
      var px = cx + S * (1.12 + .48 * set) - (near - 1) * S * .62 + ox * 1.1, py = cy + S * (.66 + .2 * set) + (near - 1) * S * .98 + oy * 1.1;
      push(o, px, py, 30);
      x.save(); x.translate(px + o.x, py + o.y + lift + Math.sin(live * 1.9 + 1) * 3 * sway); x.rotate((1 - come) * .5 - .1 * (1 - set) - .16 * d + Math.sin(live * 1.6) * .04 * sway); x.scale(k, k);
      x.strokeStyle = AN.WINE; x.lineWidth = 4; x.beginPath(); x.moveTo(10.5, -10.5); x.lineTo(-10.5, -3); x.lineTo(-1.2, 1.2); x.lineTo(3, 10.5); x.closePath(); x.stroke(); x.lineWidth = 1.1;      // an edge, so it stays clear in front of the envelope
      x.fillStyle = x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(10.5, -10.5); x.lineTo(-10.5, -3); x.lineTo(-1.2, 1.2); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = x.strokeStyle = AN.SKY; x.beginPath(); x.moveTo(10.5, -10.5); x.lineTo(-1.2, 1.2); x.lineTo(3, 10.5); x.closePath(); x.fill(); x.stroke(); x.restore();
    }
    x.restore();
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { if (!e[e.length - 1].isIntersecting) live = 0; }).observe(lcv);      // come back to it and it is drawn again
  AN.whileVisible(box, connect);
  AN.contact = { seek: function (s, stop) { live = s; held = stop; } };                               // for checking a moment

})();
