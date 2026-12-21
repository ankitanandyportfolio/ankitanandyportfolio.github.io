/* ==========================================================================
   Home: the first page of a childhood craft book. An origami bookmark beside PORTFOLIO.
   Left: folded paper, one sheet inside another, on a string that comes down from the corner of the page.
   The sheets keep coming out of the middle and keep changing shape: circle, square, flower, hexagon,
   star, rectangle, clover. Every fold catches the light from the top left.
   Turn it with the mouse, a finger or the left and right arrow keys; push it and it swings.
   A tap tugs the string and hurries on to the next colour.
   Right: PORTFOLIO, big, in one line. Both stand on one colour, and all the colours change together.
   Also sets up window.AN: small helpers shared with sections.js and splash.js.
   Needs word.js (the lettering).
   ========================================================================== */
(function () {
  'use strict';
  var html = document.documentElement, TAU = Math.PI * 2;
  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm/.test(location.search);
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var WINE = '#6B2138', NAVY = '#15293A', CREAM = '#F4E7D7', SKY = '#B7D9FE';

  // ---------- Shared helpers ----------
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); }
  function pop(v) { v = clamp(v); var m = v - 1; return 1 + 2.7 * m * m * m + 1.7 * m * m; }                     // arrives a little too far, then settles
  function fit(cv) {                                  // match the canvas to its box; returns a context in CSS pixels
    var w = cv.clientWidth, h = cv.clientHeight, x = cv.getContext('2d');
    cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); x.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { x: x, w: w, h: h };
  }
  function whileVisible(el, frame) {                  // runs frame(seconds) only while el is on screen
    var on = false, id = 0, t0 = performance.now();
    function tick(now) { frame(Math.max(0, now - t0) / 1000); id = on ? requestAnimationFrame(tick) : 0; }
    if (REDUCED) { frame(1.5); return; }
    new IntersectionObserver(function (es) {
      on = es[es.length - 1].isIntersecting;
      if (on && !id) id = requestAnimationFrame(tick);
    }, { rootMargin: '60px' }).observe(el);
  }
  function route(pts) {                               // a line you can travel along: at(distance) gives [x, y]
    var d = [0], i; for (i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var len = d[d.length - 1];
    function find(s) { var lo = 0, hi = d.length - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (d[m] <= s) lo = m; else hi = m; } return lo; }
    function at(s) {
      s = Math.max(0, Math.min(len, s)); var k = find(s), q = Math.min(k + 1, pts.length - 1), f = (s - d[k]) / ((d[q] - d[k]) || 1);
      return [pts[k][0] + (pts[q][0] - pts[k][0]) * f, pts[k][1] + (pts[q][1] - pts[k][1]) * f];
    }
    return { len: len, at: at, upTo: function (s) { return pts.slice(0, find(Math.max(0, Math.min(len, s))) + 1).concat([at(s)]); } };
  }
  function trace(x, pts) { x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); }
  function shake(s, seed) { return Math.sin(s * 1.9 + seed) * .5 + Math.sin(s * 3.1 + seed * 2.3) * .32 + Math.sin(s * 5.3 + seed * 1.7) * .18; }
  function loop(x, cx, cy, rx, ry, seed, amp, past) {  // a circle or oval the way a hand draws it; past: how far it runs on over its own start
    var n = Math.max(14, Math.min(64, Math.round((rx + ry) / 5))), m = n + Math.round(n * (past || 0)), i, pts = [];
    for (i = 0; i < m; i++) { var a = i / n * TAU - 1.1, k = amp * shake(a, seed) * (i < n ? 1 : 1.0) + (i >= n ? amp * 1.4 * (i - n) / (m - n || 1) : 0); pts.push([cx + (rx + k) * Math.cos(a), cy + (ry + k) * Math.sin(a)]); }
    x.beginPath(); x.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
    for (i = 1; i < m - (past ? 1 : 0); i++) { var p = pts[i], q = pts[(i + 1) % m]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    if (!past) { x.quadraticCurveTo(pts[0][0], pts[0][1], (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); x.closePath(); }
  }
  function bend(x, a, b, seed) {                      // a line by hand from a to b: never quite straight
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = Math.sin(seed * 7.3 + 1) * Math.min(4, l * .028); x.quadraticCurveTo((a[0] + b[0]) / 2 - dy / l * k, (a[1] + b[1]) / 2 + dx / l * k, b[0], b[1]);
  }
  function baseline(el, root) {                       // how far below the top of root the first line of el stands, whatever is moving at the moment
    var i = document.createElement('i'), y = 0, e; i.style.cssText = 'display:inline-block;width:0;height:0;margin:0;padding:0';
    el.insertBefore(i, el.firstChild); for (e = i; e && e !== root; e = e.offsetParent) y += e.offsetTop + (e === i ? 0 : e.clientTop); i.remove(); return y;
  }
  var ROW = 30;                                       // the space between two ruled lines, the same as --row in site.css
  window.AN = { ROW: ROW, baseline: baseline, shake: shake, loop: loop, bend: bend, REDUCED: REDUCED, clamp: clamp, smooth: smooth, pop: pop, fit: fit, whileVisible: whileVisible, route: route, trace: trace, WINE: WINE, NAVY: NAVY, CREAM: CREAM, SKY: SKY };

  // ---------- The shapes ----------
  // every shape is a distance from the middle for each of N directions, so any shape can melt into any other;
  // its folds say where the paper is creased: one side of a crease is a little lighter than the other
  var N = 48;
  function paper(f, every) {
    var d = [], fold = [], at = typeof every === 'number' ? null : every, up = 1, i;
    for (i = 0; i < N; i++) { d.push(f(i / N * TAU)); if (at ? at.indexOf(i) >= 0 : i % every === 0) up = -up; fold.push(up); }
    return { d: d, fold: fold };
  }
  function flat(n, tip, dip) {                        // straight edges from a tip to a dip and back, n times round (a dip of cos(180/n) makes a plain polygon)
    var w = TAU / n, b = w / 2; tip = tip || 1; dip = dip || Math.cos(Math.PI / n);
    return function (a) { var q = ((a % w) + w) % w; if (q > b) q = w - q; return tip * dip * Math.sin(b) / (tip * Math.sin(q) + dip * Math.sin(b - q)); };
  }
  function petals(n, c, big) {                        // n round petals; c: how far out they sit, big: their size
    return function (a) { var w = TAU / n, f = ((a % w) + w) % w; if (f > w / 2) f -= w; return c * Math.cos(f) + Math.sqrt(Math.max(0, big * big - c * c * Math.sin(f) * Math.sin(f))); };
  }
  var SHAPES = [
    paper(flat(16), 3),                               // circle, folded like a fan
    paper(flat(4), 6),                                // square
    paper(petals(8, .72, .29), 3),                    // flower
    paper(flat(6), 4),                                // hexagon
    paper(flat(12, 1, .84), 2),                       // pinwheel
    paper(function (a) { return Math.min(1 / Math.abs(Math.cos(a) || 1e-6), .577 / Math.abs(Math.sin(a) || 1e-6)) * .87; }, [0, 4, 12, 20, 24, 28, 36, 44]),       // rectangle
    paper(petals(4, .56, .44), 6),                    // clover
    paper(flat(6, 1, .6), 4)                          // star
  ], SIZE = [.93, 1, 1, .98, 1, 1.02, 1, 1];
  var LOOKS = [                                       // one colour behind everything, the word, and the rings from front to back
    { bg: WINE, word: CREAM, rings: [CREAM, WINE, SKY, WINE] },
    { bg: SKY, word: WINE, rings: [WINE, SKY, NAVY, SKY] },
    { bg: NAVY, word: SKY, rings: [SKY, NAVY, CREAM, NAVY] },
    { bg: CREAM, word: WINE, rings: [WINE, CREAM, SKY, CREAM] }
  ];
  var BEAT = 4.6, TURN = .68;                         // one colour lasts BEAT seconds; the change starts at TURN of it
  var MELT = 2.3, STEP = .75, LAG = .1, RINGS = 9;   // seconds for each shape, size of a ring next to the one in front of it, how late it follows
  var LIGHT = {}; LIGHT[WINE] = [.04, .34]; LIGHT[NAVY] = [.04, .5]; LIGHT[CREAM] = [.08, .16]; LIGHT[SKY] = [.07, .2];          // how strongly light and shade show on each paper
  function mix(a, b, t) { return a + (b - a) * t; }

  var hero = document.getElementById('hero'), cv = document.getElementById('heroCanvas'), C;
  var T = 0, last = 0, started = false, held = false, letters, texts = [], rule = 0, fx, fy, R, u, tall, wx, gx, gy, tail, edge, hole, flapW;          // fx, fy: where the bookmark rests; gx, gy: where it is now; edge: the margin line of the page
  function build() {
    C = fit(cv);
    var nav = document.querySelector('.tabs'), base = hero.getBoundingClientRect(), floor = C.h - nav.offsetHeight, phone = C.w <= 440 || (C.w <= 1100 && C.h > C.w * 1.1);
    var side = Math.max(20, Math.min(72, C.w * .045)), wrap = document.querySelector('.about .wrap'), left = wrap.getBoundingClientRect().left + parseFloat(getComputedStyle(wrap).paddingLeft), top = 0, set = WORD[C.w > 900 && C.w > C.h * 1.25 ? 0 : 1], y0;
    edge = left - parseFloat(getComputedStyle(html).getPropertyValue('--gap')); hero.classList.toggle('corner', C.w <= 900 || phone);
    var base0 = AN.baseline(nav.querySelector('a'), nav); rule = (floor + base0 + 1.5) % ROW;
    function snap(v) { return Math.round((v - rule) / ROW) * ROW + rule; }
    var line = null;
    hero.querySelectorAll('p:not(.hero-sub)').forEach(function (p) { var b = AN.baseline(p, hero) + 1, to = line !== null && hero.classList.contains('corner') ? line + ROW : snap(b); line = to; p.style.translate = '0 ' + (to - b).toFixed(1) + 'px'; });      // stacked: the title always takes the line under the name
    hero.querySelectorAll('p:not(.hero-sub)').forEach(function (p) { top = Math.max(top, p.getBoundingClientRect().bottom - base.top); });
    var long = set.letters.reduce(function (s, l) { return s + l.w; }, 0);

    // the bookmark hangs in the top left corner; PORTFOLIO stands beside it in one line
    if (phone) {                                      // no room beside it on a phone: the word goes right under the bookmark
      u = (C.w - side - left) / long; y0 = snap(floor - Math.max(26, C.h * .05) - ROW * .9) - set.h * u; wx = left;
      var heart = document.querySelector('.clasp'), hb = heart && heart.getBoundingClientRect();
      if (hb && hb.bottom + 8 > y0 && hb.top - 8 < y0 + set.h * u) { var foot = y0 + set.h * u; u = (C.w - hb.width - 10 - left) / long; y0 = foot - set.h * u; }      // a short screen: the word ends before the heart, so its last O stays free
      R = Math.min((y0 - top) / 2.7, C.w * .34); fx = edge + R * .74; fy = y0 - R * 1.72; tail = R * 1.5;
    } else {
      R = Math.min(C.h * .275, C.w * (C.w > 900 ? .155 : .17)); fx = Math.max(R + 8, edge + R * .72); fy = C.h * .43; tail = Math.min(R * 1.62, floor - 14 - fy);
      wx = fx + R + Math.max(20, C.w * .05); u = Math.min((C.w - Math.max(side, (document.querySelector('.clasp') || hero).offsetWidth % C.w + 16) - wx) / long, (floor - top) * .6 / set.h); y0 = snap(C.h * .48 + set.h * u / 2) - set.h * u;
    }
    hero.style.setProperty('--col', wx + 'px');             // the name lines up with the word
    var sub = hero.querySelector('.hero-sub'); sub.style.top = '0px'; sub.style.left = (wx + long * u * .995) + 'px';      // the small words under it end where its last letter ends, on a ruled line of their own
    sub.style.top = (y0 + set.h * u + ROW * (C.w > 900 && !phone ? 2 : 1) - 1 - AN.baseline(sub, hero)).toFixed(1) + 'px';

    flapW = Math.max(34, Math.min(60, R * .3)); hole = flapW * .57;
    texts = [];
    hero.querySelectorAll('p').forEach(function (p) { var b = p.getBoundingClientRect(); texts.push({ el: p, x: (b.left + b.right) / 2 - base.left, y: (b.top + b.bottom) / 2 - base.top }); });
    nav.querySelectorAll('a').forEach(function (a) { var b = a.getBoundingClientRect(); texts.push({ el: a, x: (b.left + b.right) / 2 - base.left, y: floor + nav.offsetHeight / 2 }); });
    letters = [];
    set.letters.reduce(function (x, w, i) {
      letters.push({ x: x, y: y0, w: w.w * u, shape: w.shape || (w.shape = new Path2D(w.d)), ox: 0, oy: 0, vx: 0, vy: 0, n: i });
      return x + w.w * u;
    }, wx);
    tall = set.h;
  }

  // ---------- Touch ----------
  var mouse = { x: -9999, y: -9999 }, hand = { x: 0, y: 0 }, fresh = true, spin = 0, whirl = 0, keys = 0, way = 0, rush = 0, skip = 0, eye = { x: 0, y: 0 };
  var swing = REDUCED ? 0 : .15, swingV = 0, dip = 0, dipV = 0, lag = 0, twist = 0;             // the angle of the string, how far it is pulled down, the tassel that follows, the turn round the string
  var past = [];                                      // where the turn was a moment ago, for the rings further in
  function springs(dt) {
    var on = mouse.x > -999, turn = 0;
    if (on) {
      if (fresh) { hand.x = mouse.x; hand.y = mouse.y; fresh = false; }
      var k = 1 - Math.exp(-dt * 22), x0 = hand.x - gx, y0 = hand.y - gy; hand.x += (mouse.x - hand.x) * k; hand.y += (mouse.y - hand.y) * k;
      var x1 = hand.x - gx, y1 = hand.y - gy, d = Math.hypot(x1, y1);
      if (d < R * 1.25) { swingV += (x1 - x0) / fy * 2.4; dipV += (y1 - y0) * 1.5; }       // a passing hand pushes it
      if (d < R * 1.7) turn = (x0 * y1 - y0 * x1) / Math.max(d * d, R * R * .09);          // the angle the hand has moved round the middle
    } else fresh = true;
    if (dt) {
      if (Math.abs(turn) > 1e-5) whirl += (turn / dt - whirl) * Math.min(1, dt * 18);         // it goes where the hand goes, then rolls on
      else whirl *= Math.exp(-dt * 3);
      whirl += keys * 13 * dt; whirl = Math.max(-9, Math.min(9, whirl)); spin += whirl * dt;
    }
    rush *= Math.exp(-dt * 2.2); way += (.62 + whirl * .34 + rush) * dt;                        // turning it also moves us along the tunnel
    if (started) {                                    // a slow swing that never quite stops, as if there is a little wind
      swingV += (-swing * 5.2 + .14 * Math.sin(T * .9) + .08 * Math.sin(T * 1.7 + 1)) * dt; swingV *= Math.exp(-dt * .75); swing = Math.max(-.42, Math.min(.42, swing + swingV * dt));
      dipV += -dip * 60 * dt; dipV *= Math.exp(-dt * 3.4); dip = Math.max(-40, Math.min(60, dip + dipV * dt)); lag += (swing - lag) * (1 - Math.exp(-dt * 3.2)); twist = .34 * Math.sin(T * .62) + swingV * .5;
    }
    hang(REDUCED ? STILL : T);
    past.unshift([T, spin]); if (past.length > 240) past.pop();
    var ex = on ? Math.max(-.16, Math.min(.16, (hand.x - gx) / R * .16)) : .07 * Math.sin(T * .7), ey = on ? Math.max(-.16, Math.min(.16, (hand.y - gy) / R * .16)) : .07 * Math.sin(T * .53);
    eye.x += (ex - eye.x) * (1 - Math.exp(-dt * 4)); eye.y += (ey - eye.y) * (1 - Math.exp(-dt * 4));                  // the far end looks towards the hand
    letters.forEach(function (l) {
      var dx = l.x + l.w / 2 - hand.x, dy = l.y + tall / 2 * u - hand.y, d = Math.hypot(dx, dy) || 1, f = on ? Math.exp(-d * d / 18000) * 24 : 0;
      l.vx += (dx / d * f - l.ox) * 190 * dt; l.vy += (dy / d * f - l.oy) * 190 * dt; l.vx *= Math.exp(-dt * 8); l.vy *= Math.exp(-dt * 8); l.ox += l.vx * dt; l.oy += l.vy * dt;
    });
  }

  function hang(T) {                                   // comes down softly on its string, then hangs there
    var t = Math.max(0, T - .25), down = 1 - Math.exp(-2.5 * t) * Math.cos(2.7 * t), L = mix(-R * 1.5, fy, down) + dip + 3 * Math.sin(T * .8);
    gx = fx + Math.sin(swing) * Math.max(0, L); gy = L * Math.cos(swing);
  }

  // ---------- Drawing ----------
  function turned(late) {                             // the turn as it was "late" seconds ago
    if (held || past.length < 2) return spin;
    var want = T - late, i = 0; while (i < past.length - 1 && past[i][0] > want) i++;
    if (!i) return past[0][1]; var a = past[i], b = past[i - 1], k = b[0] - a[0]; return k ? mix(a[1], b[1], clamp((want - a[0]) / k)) : a[1];
  }
  var PX = [], PY = [], over = null;        // over: the sheet drawn just before, which this one has to fit inside
  function trail(x, dx, dy) { x.beginPath(); for (var i = 0; i < N; i++) { if (i) x.lineTo(PX[i] + dx, PY[i] + dy); else x.moveTo(PX[i] + dx, PY[i] + dy); } x.closePath(); }
  function ring(x, t, size, cx, cy, turn, lit, gap) {          // one sheet at moment t of the story; lit: also paint its shadow and the light on its folds; gap: the margin it keeps inside the sheet before it
    var p = Math.max(0, t) / MELT, n = Math.floor(p), m = smooth((p - n - .3) / .7), A = SHAPES[n % SHAPES.length], B = SHAPES[(n + 1) % SHAPES.length];
    var a = turn + Math.max(0, t) * .22 + (n + m) * Math.PI / 4, c = Math.cos(a), q = Math.sin(a), z = size * mix(SIZE[n % SHAPES.length], SIZE[(n + 1) % SHAPES.length], m), i, d, now = [];
    for (i = 0; i < N; i++) {
      var ux = COS[i] * c - SIN[i] * q, uy = COS[i] * q + SIN[i] * c; d = mix(A.d[i], B.d[i], m) * z;
      if (gap) { var w = ((a - over.a) / TAU * N + i) % N; if (w < 0) w += N; var lo = Math.floor(w), f = w - lo; d = Math.min(d, Math.max(0, mix(over.r[lo % N], over.r[(lo + 1) % N], f) * gap - (cx - over.x) * ux - (cy - over.y) * uy)); }
      now.push(d); PX[i] = cx + d * ux; PY[i] = cy + d * uy;
    }
    if (!lit) { trail(x, 0, 0); return; }
    if (gap) { var col = x.fillStyle; x.fillStyle = 'rgba(8,10,24,.2)'; trail(x, R * .01, R * .018); x.fill(); x.fillStyle = col; }          // its shadow on the sheet below
    over = { r: now, a: a, x: cx, y: cy };
    trail(x, 0, 0); x.fill(); var from = 0, was = null;
    for (i = 0; i <= N; i++) {                        // sides that face the light are paler, the others darker; neighbours with the same light are one fold
      var v = null; if (i < N) { var e = (i + 1) % N, dx = PX[e] - PX[i], dy = PY[e] - PY[i], l = Math.hypot(dx, dy) || 1; v = (dy * -.55 + dx * .83) / l * -.6 + mix(A.fold[i], B.fold[i], m) * .3; }
      if (was !== null && (v === null || Math.abs(v - was) > .045)) {
        x.fillStyle = was > 0 ? 'rgba(255,255,255,' + (was * lit[0]).toFixed(3) + ')' : 'rgba(8,10,24,' + (-was * lit[1]).toFixed(3) + ')';
        x.beginPath(); x.moveTo(cx, cy); for (var g = from; g <= i; g++) x.lineTo(PX[g % N], PY[g % N]); x.closePath(); x.fill(); from = i; was = v;
      } else if (was === null) was = v;
    }
  }
  var COS = [], SIN = []; for (var i = 0; i < N; i++) { COS.push(Math.cos(i / N * TAU)); SIN.push(Math.sin(i / N * TAU)); }

  function draw(T) {
    hang(T);
    var x = C.x, b = Math.max(0, T - .9) / BEAT, n = Math.floor(b), f = b - n, L = LOOKS[n % LOOKS.length], M = LOOKS[(n + 1) % LOOKS.length];
    var ch = clamp((f - TURN) / (1 - TURN)), near = Math.floor(way), part = way - near;

    // one background for everything; the next colours come out of the far end of the tunnel and fill the screen
    var flood = Math.pow(clamp(ch / .92), 2.6), far = Math.hypot(C.w - gx, Math.max(gy, C.h - gy)) * 1.9 * flood, ox = gx + eye.x * R * (1 - clamp(far / R)), oy = gy + eye.y * R * (1 - clamp(far / R));
    page(L);
    if (far > 1) { x.save(); ring(x, T - .5 * (1 - flood), far, ox, oy, turned(LAG * 4 * (1 - flood))); x.clip(); page(M); x.restore(); }
    function page(O) { x.fillStyle = O.bg; x.fillRect(0, 0, C.w, C.h); lines(O); string(O); tunnel(O); clip(O); word(O); }

    function lines(O) {                               // the ruled page
      var y; x.fillStyle = O.word; x.globalAlpha = O.bg === WINE || O.bg === NAVY ? .065 : .08;
      for (y = rule; y < C.h; y += ROW) x.fillRect(0, y, C.w, 1.5);
      x.globalAlpha *= 2.4; x.fillRect(edge, 0, 1.5, C.h); x.globalAlpha = 1;            // the margin line; the bookmark lies over it
    }
    // the string goes behind the paper and ends in a tassel, like a bookmark
    function string(O) {
      var an = Math.max(-.5, Math.min(.5, lag * 1.5)), bx = gx + Math.sin(an) * tail, by = gy + Math.cos(an) * tail, k = R * .035, long = Math.max(26, R * .34), i;
      x.strokeStyle = x.fillStyle = O.word; x.lineCap = 'round'; x.lineWidth = Math.max(2, R * .014);
      x.beginPath(); x.moveTo(fx, Math.min(hole, gy)); x.lineTo(gx, gy); x.quadraticCurveTo(gx + Math.sin(swing) * tail * .5, gy + (by - gy) * .55, bx, by - long); x.stroke();
      x.save(); x.translate(bx, by - long); x.rotate(-an * 1.4);
      for (i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * k * .22, k); x.quadraticCurveTo(i * k * .7, long * .5, i * k * .85 + Math.sin(T * 1.9 + i) * k * .35 - swingV * R * .12, long * (1 - Math.abs(i) * .03)); x.stroke(); }
      x.beginPath(); x.arc(0, 0, k * 1.25, 0, TAU); x.fill(); x.fillStyle = O.rings[2] === O.word ? O.rings[0] : O.rings[2]; x.fillRect(-k * 1.05, k * 1.5, k * 2.1, k * .75); x.restore();
    }
    // what holds the bookmark: a flap of paper folded over the top edge of the page, stitched, with a hole the string is tied through
    function clip(O) {
      var w = flapW, h = w * .92, a = fx - w / 2, b = fx + w / 2, hy = hole, r = w * .1, dark = O.rings[2] === NAVY;
      function flap(d) { x.beginPath(); x.moveTo(a + d, -8); x.lineTo(a + 1.5 + d, h * .74); x.lineTo(a + w * .2 + d, h - 1); x.lineTo(b - w * .22 + d, h + 1); x.lineTo(b - 1 + d, h * .72); x.lineTo(b + 1 + d, -8); x.closePath(); }
      x.save(); x.translate(0, 3); x.fillStyle = 'rgba(8,10,24,.22)'; flap(1.5); x.fill(); x.restore();
      x.fillStyle = O.rings[2]; flap(0); x.fill();
      x.strokeStyle = dark ? 'rgba(244,231,215,.5)' : 'rgba(21,41,58,.5)'; x.lineWidth = 1.2; x.lineCap = 'round'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(a + 5, h * .2); x.lineTo(b - 5, h * .22); x.stroke(); x.setLineDash([]);
      x.fillStyle = O.bg; x.beginPath(); x.arc(fx, hy, r, 0, TAU); x.fill(); x.strokeStyle = dark ? 'rgba(244,231,215,.6)' : 'rgba(21,41,58,.6)'; x.stroke();
      x.strokeStyle = O.word; x.lineWidth = Math.max(2, R * .014); if (gy > h + 12) { var s = (h + 10 - hy) / (gy - hy), ex = fx + (gx - fx) * s, ey = h + 10; x.beginPath(); x.moveTo(fx - r * .45, hy); x.lineTo(ex, ey); x.moveTo(fx + r * .45, hy); x.lineTo(ex, ey); x.stroke(); }      // the string, double where it is tied
    }
    function tunnel(O) {
      x.save(); x.translate(gx, gy); x.rotate(-swing * .6); x.scale(Math.cos(twist), 1); x.translate(-gx, -gy);
      for (var k = 0; k < RINGS; k++) {               // from the front to the far end; every sheet slowly grows into the one before it
        var depth = k ? k - part : 0, s = Math.pow(STEP, depth), col = O.rings[(((near + k) % 4) + 4) % 4], cx = gx + eye.x * R * (1 - s), cy = gy + eye.y * R * (1 - s), a = turned(depth * LAG) + depth * .07, when = T - depth * LAG * 1.5;
        x.fillStyle = col; ring(x, when, R * s, cx, cy, a, LIGHT[col], k ? 1 - .05 * Math.min(1, depth) : 0);
        x.strokeStyle = col === WINE || col === NAVY ? 'rgba(244,231,215,.5)' : 'rgba(21,41,58,.72)'; x.lineWidth = Math.max(1.1, R * .0085 * Math.max(.5, s)); x.lineJoin = 'round';
        x.beginPath(); for (var i = 0; i <= N; i++) { var X, Y, e = i % N, off = 1 - .012 + .011 * Math.sin(e * 2.1 + 1); X = cx + (PX[e] - cx) * off; Y = cy + (PY[e] - cy) * off; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); } x.stroke();
      }
      x.restore();
    }

    // PORTFOLIO: rises in, then gets a small push with every turn
    function word(O) {
      x.fillStyle = O.word;
      letters.forEach(function (l, k) {
        var g = (T - .75 - k * .06) / .7; if (g <= 0) return;
        var rise = pop(g), h = (ch * BEAT * (1 - TURN) - .25 - l.n * .07) / .55, hop = h > 0 && h < 1 ? Math.sin(h * Math.PI) : 0, lean = h > 0 && h < 1 ? Math.sin(h * TAU) * .05 : 0;
        x.save(); x.translate(l.x + l.ox + l.w / 2, l.y + l.oy + (tall - hop * 80) * u); x.rotate(l.ox * .006 + lean); x.scale(u * (.6 + .4 * rise), u * Math.max(0, rise)); x.translate(-l.w / 2 / u, -tall);
        x.fill(l.shape); x.restore();
      });
    }

    // the name and the tabs change when the new colour reaches them
    texts.forEach(function (s) {
      var O = Math.hypot(s.x - ox, s.y - oy) < far * .9 ? M : L;
      if (s.look !== O) { s.look = O; s.el.style.setProperty('--on', O.word); s.el.style.setProperty('--under', O.bg); }
    });
  }

  // ---------- Running ----------
  var STILL = 3;
  function intro() { if (started) return; started = true; T = 0; hero.classList.add('ready'); if (REDUCED) draw(STILL); }
  function frame(t) {
    var dt = Math.min(.04, Math.max(0, t - last)); last = t;                          // a slow moment never makes it jump
    if (held || (!started && html.classList.contains('splash-on'))) return;          // nothing to see behind the splash, so all the power goes to it
    if (started && !REDUCED) {
      T += dt;
      if (skip > 0) { var j = Math.min(skip, dt * 4); skip -= j; T += j; }                  // a tap hurries on to the next colour
    }
    springs(dt); draw(!started ? 0 : REDUCED ? STILL : T);
  }
  function again() { build(); if (REDUCED && started) draw(STILL); }
  build(); whileVisible(hero, frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);       // the name may take a different width now
  new ResizeObserver(function () { if (C.w !== cv.clientWidth || C.h !== cv.clientHeight) { again(); if (held) draw(T); } }).observe(cv);

  function spot(e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  function away() { mouse = { x: -9999, y: -9999 }; }
  hero.addEventListener('pointermove', function (e) { mouse = spot(e); });
  hero.addEventListener('pointerleave', away);
  ['touchstart', 'touchmove'].forEach(function (k) { hero.addEventListener(k, function (e) { mouse = spot(e.touches[0]); }, { passive: true }); });   // keeps working while the page scrolls under the finger
  hero.addEventListener('touchend', away); hero.addEventListener('touchcancel', away);
  hero.addEventListener('pointerdown', function (e) {
    var p = spot(e);
    if (Math.hypot(p.x - gx, p.y - gy) < R * 1.1 && T > 2) {
      rush = 5; dipV += 330; var f = (T - .9) / BEAT % 1; if (f < TURN && !skip) skip = (TURN - f) * BEAT;
    }
    letters.forEach(function (l) { var d = Math.hypot(l.x + l.w / 2 - p.x, l.y + tall / 2 * u - p.y); if (d < 460) setTimeout(function () { l.vy -= 560 * Math.exp(-d / 300); }, d / 1.4); });
  });

  // left and right arrow keys turn it too, while Home is what you are looking at
  function onHome(e) { return hero.getBoundingClientRect().bottom > innerHeight * .5 && !/^(INPUT|TEXTAREA|VIDEO)$/.test(e.target.tagName || '') && !document.querySelector('dialog[open]'); }
  addEventListener('keydown', function (e) {
    var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k || e.ctrlKey || e.altKey || e.metaKey || !onHome(e)) return;
    if (!keys) whirl += k * 1.2; keys = k; e.preventDefault();
  });
  addEventListener('keyup', function (e) { if (/^Arrow(Left|Right)$/.test(e.key)) keys = 0; });
  addEventListener('blur', function () { keys = 0; });

  window.AN.hero = {                                  // for checking: seek(5) holds that moment, seek() lets it run
    intro: intro, seek: function (s) { held = s != null; if (held) { T = s; started = true; hero.classList.add('ready'); draw(s); } }
  };
  if (html.classList.contains('splash-on')) {
    addEventListener('splash:open', intro, { once: true });
    addEventListener('splash:done', intro, { once: true });
  } else if (REDUCED) intro();
  else setTimeout(intro, 150);
})();
