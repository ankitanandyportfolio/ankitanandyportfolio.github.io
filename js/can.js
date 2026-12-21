/* ==========================================================================
   What I can do: four pieces of work rise and set behind the hills like the sun and the moon.
   A layout puts itself together, a graph gets its curve, a state machine runs on its timeline,
   and the pen tool draws a bird, which then flies off the page.
   The logos are not in the scenes: they come in beside the bold line, and on the buttons below it.
   Needs hero.js (window.AN) and GSAP 3.
   ========================================================================== */
(function () {
  'use strict';
  var G = window.gsap, CALM = AN.REDUCED || !G, TAU = Math.PI * 2, WINE = AN.WINE, NAVY = AN.NAVY, CREAM = AN.CREAM, SKY = AN.SKY;
  function $(s, p) { return (p || document).querySelector(s); }
  function $$(s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); }
  var arch = $('#arch'), say = $('#canSay'), list = $('#canPick');

  // ---------- Pieces ----------
  function block(x, y, w, h, a, b, c, d) {            // a rounded rectangle; corners: top left, top right, bottom right, bottom left
    var k = .4477;
    return 'M' + [x + a, y] + 'L' + [x + w - b, y] + 'C' + [x + w - b * k, y, x + w, y + b * k, x + w, y + b] + 'L' + [x + w, y + h - c] +
      'C' + [x + w, y + h - c * k, x + w - c * k, y + h, x + w - c, y + h] + 'L' + [x + d, y + h] + 'C' + [x + d * k, y + h, x, y + h - d * k, x, y + h - d] +
      'L' + [x, y + a] + 'C' + [x, y + a * k, x + a * k, y, x + a, y] + 'Z';
  }
  function dia(x, y, r) { return 'M' + [x, y - r] + 'L' + [x + r, y] + 'L' + [x, y + r] + 'L' + [x - r, y] + 'Z'; }
  function cursor(dark, light) { return '<g class="cur"><path d="M0 0V30L8 23L13.5 35L19 32.5L13.5 21H24Z" fill="' + dark + '" stroke="' + light + '" stroke-width="2.5" stroke-linejoin="round"/></g>'; }

  // ---------- The four scenes, each in a 300 x 420 window; the hills hide everything below 350 ----------
  var FIG = [                                         // colour, piece of the layout
    [WINE, block(66, 128, 168, 88, 12, 44, 12, 12)],
    [SKY, block(66, 106, 74, 12, 6, 6, 6, 6)],
    [NAVY, block(66, 226, 79, 62, 12, 12, 12, 31)],
    [WINE, block(155, 226, 79, 62, 12, 31, 12, 12)],
    [SKY, block(66, 298, 108, 24, 12, 12, 12, 12)]
  ], LOW = block(176, 254, 79, 62, 12, 31, 12, 12);
  var NODES = [[70, 268], [140, 150], [210, 178]], BIRD = 'M70 268C100 258 96 180 140 150C170 130 208 144 210 178C212 236 168 276 70 268Z';

  var SCENES = [
    { bg: CREAM, hills: [WINE, NAVY], art:
      '<rect class="frame" x="52" y="92" width="196" height="246" rx="18" fill="#fff"/>' + FIG.map(function (f) { return '<path class="fig" fill="' + f[0] + '" d="' + f[1] + '"/>'; }).join('') +
      '<g class="pic" fill="' + CREAM + '"><circle cx="196" cy="160" r="13" fill="' + SKY + '"/><path d="M66 204C92 170 112 170 132 190S176 200 234 178V204A12 12 0 0 1 222 216H78A12 12 0 0 1 66 204Z"/></g>' +
      '<path class="guide" d="M54 226H246M54 288H246" fill="none" stroke="' + WINE + '" stroke-width="1.5" stroke-dasharray="4 4"/>' +
      '<g class="sel" fill="#fff" stroke="' + NAVY + '" stroke-width="2"><path fill="none" d="M155 226H234V288H155Z"/>' + [[155, 226], [234, 226], [155, 288], [234, 288]].map(function (p) { return '<rect x="' + (p[0] - 4) + '" y="' + (p[1] - 4) + '" width="8" height="8"/>'; }).join('') + '</g>' +
      cursor(NAVY, '#fff') },
    { bg: NAVY, hills: [WINE, CREAM], art:
      '<rect x="42" y="94" width="216" height="234" rx="26" fill="' + SKY + '"/>' +
      '<g class="graph" transform="translate(0 26)"><path d="M65 207H238M65 163H238M122 112V250M179 112V250" fill="none" stroke="' + NAVY + '" stroke-width="1.5" opacity=".18"/><path d="M65 112V250H238" fill="none" stroke="' + NAVY + '" stroke-width="2.5" stroke-linecap="round"/><path class="cv" fill="none" stroke="' + WINE + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path class="arms" fill="none" stroke="' + NAVY + '" stroke-width="2"/><circle class="h1" r="6.5" fill="' + NAVY + '"/><circle class="h2" r="6.5" fill="' + NAVY + '"/><path class="stops" fill="' + NAVY + '"/></g>' + cursor(NAVY, '#fff') },
    { bg: CREAM, hills: [NAVY, WINE], art:
      '<g class="petals" fill="' + SKY + '">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<circle cx="' + (150 + 46 * Math.cos(i / 8 * TAU)).toFixed(1) + '" cy="' + (134 + 46 * Math.sin(i / 8 * TAU)).toFixed(1) + '" r="19"/>'; }).join('') + '</g>' +
      '<g class="face"><circle cx="150" cy="134" r="44" fill="' + WINE + '"/><g fill="none" stroke="' + CREAM + '" stroke-width="4" stroke-linecap="round">' +
      '<path class="s0" d="M124 130Q131 137 138 130M162 130Q169 137 176 130M143 150H157"/></g>' +
      '<g class="s2" fill="' + CREAM + '"><circle cx="132" cy="124" r="8"/><circle cx="168" cy="124" r="8"/><path d="M130 142H170A20 20 0 0 1 130 142Z"/><g fill="' + WINE + '"><circle cx="134" cy="125" r="3.5"/><circle cx="170" cy="125" r="3.5"/></g></g></g>' +
      '<g class="machine"><path d="M128 224H160" stroke="' + NAVY + '" stroke-width="2.5"/><path d="M168 224L157 217V231Z" fill="' + NAVY + '"/>' +
      ['idle', 'tap'].map(function (w, i) { var x = 52 + i * 120; return '<g class="state"><rect x="' + x + '" y="208" width="76" height="32" rx="16" fill="' + CREAM + '" stroke="' + NAVY + '" stroke-width="2.5"/><text x="' + (x + 38) + '" y="229.500" text-anchor="middle" font-size="15" fill="' + NAVY + '">' + w + '</text></g>'; }).join('') + '</g>' +
      '<g class="keys"><path fill="' + NAVY + '" d="' + block(36, 252, 228, 86, 10, 28, 10, 10) + '"/><path d="M58 273H242M58 295H242M58 317H242" stroke="' + CREAM + '" stroke-width="1.500" opacity=".3"/>' +
      '<path d="M60 273H150M150 295H240M60 317H240" stroke="' + SKY + '" stroke-width="5" stroke-linecap="round"/>' + [[60, 273], [150, 273], [150, 295], [240, 295], [60, 317], [240, 317]].map(function (p) { return '<path class="key" fill="' + CREAM + '" d="' + dia(p[0], p[1], 7) + '"/>'; }).join('') +
      '<g class="play"><path d="M60 258V332" stroke="#fff" stroke-width="2"/><path d="M53 253H67V260L60 267L53 260Z" fill="#fff"/></g></g>' + cursor(NAVY, '#fff') },
    { bg: WINE, hills: [CREAM, NAVY], art:
      '<rect x="46" y="90" width="208" height="244" rx="16" fill="' + CREAM + '"/>' +
      '<g class="paper"><circle class="sun" cx="106" cy="150" r="34" fill="' + SKY + '"/><g class="branch"><path d="M58 300C110 288 180 306 242 290" fill="none" stroke="' + NAVY + '" stroke-width="7" stroke-linecap="round"/><path fill="' + NAVY + '" d="M206 294C212 270 232 264 244 266C242 284 228 294 206 294Z"/></g>' +
      '<g class="bird"><path class="legs" d="M142 262V293M160 254V294" fill="none" stroke="' + NAVY + '" stroke-width="4" stroke-linecap="round"/><path class="beak" fill="' + NAVY + '" d="M204 164L234 178L207 190Z"/><path class="body" fill="' + WINE + '" d="' + BIRD + '"/>' +
      '<g class="wing"><path fill="' + SKY + '" d="M108 248C110 210 138 190 174 196C174 234 148 252 108 248Z"/></g><g class="eye"><circle cx="184" cy="168" r="8" fill="' + CREAM + '"/><circle cx="186" cy="168" r="4" fill="' + NAVY + '"/></g></g>' +
      '<path class="ink" fill="none" stroke="' + NAVY + '" stroke-width="3.500" stroke-linecap="round" d="' + BIRD + '"/>' +
      '<g class="nodes" stroke="' + NAVY + '" stroke-width="2"><g><path d="M42 277L100 258"/><circle cx="42" cy="277" r="4" fill="#fff"/><circle cx="100" cy="258" r="4" fill="#fff"/></g><g><path d="M108 174L172 126"/><circle cx="108" cy="174" r="4" fill="#fff"/><circle cx="172" cy="126" r="4" fill="#fff"/></g><g><path d="M209 142L211 220"/><circle cx="209" cy="142" r="4" fill="#fff"/><circle cx="211" cy="220" r="4" fill="#fff"/></g>' +
      NODES.map(function (p) { return '<rect x="' + (p[0] - 5) + '" y="' + (p[1] - 5) + '" width="10" height="10" fill="#fff"/>'; }).join('') + '</g>' +
      '<g class="nib"><g transform="rotate(-18)"><path d="M0 0L-13 -27Q-14 -36 -9 -42H9Q14 -36 13 -27Z" fill="' + SKY + '" stroke="' + NAVY + '" stroke-width="2.500" stroke-linejoin="round"/><path d="M0 -3V-20" stroke="' + NAVY + '" stroke-width="2"/><circle cy="-23" r="3.500" fill="' + NAVY + '"/><rect x="-10" y="-55" width="20" height="13" rx="3" fill="' + NAVY + '"/></g></g></g>' }
  ];
  var HILLS = [
    ['M-10 372C40 340 96 344 150 364S258 378 320 350V440H-10Z', 'M-10 396C60 372 120 404 190 388S290 372 320 386V440H-10Z'],
    ['M-10 352C50 378 100 372 160 356S262 344 320 372V440H-10Z', 'M-10 384C50 404 130 376 190 392S280 404 320 380V440H-10Z']
  ];
  var W = 'M0 420V150A150 150 0 0 1 300 150V420Z';
  arch.innerHTML = '<svg viewBox="0 0 300 420"><defs><clipPath id="archClip"><path d="' + W + '"/></clipPath></defs><g filter="url(#hand)"><g clip-path="url(#archClip)"><g class="sky">' +
    '<g class="half"><rect x="-700" y="-700" width="1700" height="1101"/></g><g class="half" transform="rotate(180 150 400)"><rect x="-700" y="-700" width="1700" height="1101"/></g></g>' +
    HILLS.map(function (h) { return '<g class="land">' + h.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>'; }).join('') + '</g><path d="M-7 426V149A157 157 0 0 1 307 151L306 427L-9 425" fill="none" stroke="' + NAVY + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g class="store" visibility="hidden">' + SCENES.map(function (s) { return '<g class="scene">' + s.art + '</g>'; }).join('') + '</g></svg>';
  var groups = $$('.scene', arch), halves = $$('.half', arch), store = $('.store', arch), lands = $$('.land', arch), sky = $('.sky', arch);

  // ---------- The bold line beside it: letters, one line of words over another ----------
  var lines = $$('p', say).map(function (p) {
    var letters = [], words = [];
    $$('.line', p).forEach(function (l) {
      var t = l.textContent; l.textContent = '';
      t.split(' ').forEach(function (w, i) {
        if (i) l.appendChild(document.createTextNode(' '));
        var b = document.createElement('span'); b.className = 'word';
        w.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; b.appendChild(s); letters.push(s); });
        l.appendChild(b); words.push(b);
      });
    });
    return { p: p, ch: letters, words: words, extra: $('.extra', p), chip: $('.chip', p), note: $('.note', p) };
  });
  say.addEventListener('pointerover', function (e) {  // every letter hops when you touch it
    if (CALM || !e.target.classList.contains('ch') || G.isTweening(e.target)) return;
    G.timeline().to(e.target, { y: '-.22em', rotation: Math.random() * 24 - 12, duration: .16, ease: 'power2.out' }).to(e.target, { y: 0, rotation: 0, duration: .6, ease: 'bounce.out' });
  });
  function arrive(n) {                                // each line comes in the manner of its tool
    var L = lines[n], t = G.timeline(), all = [].concat(L.ch, L.words);
    G.killTweensOf(all.concat(L.chip)); G.set(all.concat(L.chip), { clearProps: 'all' }); G.set(L.p, { visibility: 'visible' });
    if (n === 0) {                                    // Figma: words slide into place like blocks, then get selected
      L.words.forEach(function (w, i) { t.from(w, { x: [-140, 160, 0, 200, -160][i % 5], y: [0, 0, -110, 0, 90][i % 5], opacity: 0, duration: .75, ease: 'back.out(1.3)' }, i * .1); });
      t.fromTo(L.extra, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: .35, ease: 'power3.out' }, .95);
    } else if (n === 1) {                             // After Effects: letters fall and settle, perfectly spaced in time
      t.from(L.ch, { y: '-.62em', opacity: 0, rotation: function (i) { return i % 2 ? 14 : -14; }, duration: .95, ease: 'bounce.out', stagger: .035 }, 0);
      t.fromTo(L.extra, { scaleX: 0 }, { scaleX: 1, duration: .8, ease: 'power4.inOut' }, .8);
    } else if (n === 2) {                             // Rive: letters pop up out of order, as if you had tapped them
      t.from(L.ch, { scale: 0, rotation: function (i) { return i % 2 ? 60 : -60; }, duration: 1, ease: 'elastic.out(1, .55)', stagger: { each: .04, from: 'random' } }, 0);
    } else {                                          // Procreate: written from left to right, then underlined by hand
      t.fromTo(L.words, { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% -6% -20% -4%)', duration: .42, ease: 'power1.inOut', stagger: .28, clearProps: 'clipPath' }, 0);
      G.set(L.extra, { opacity: 1 }); t.fromTo($('path', L.extra), { strokeDashoffset: 1.02 }, { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut' }, .95);
    }
    t.from(L.chip, { scale: 0, rotation: -120, duration: .8, ease: 'back.out(1.7)' }, n === 3 ? .55 : .35);                  // its logo rolls in
    return t.fromTo(L.note, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }, .6);
  }
  function leave(n) {
    var L = lines[n], t = G.timeline({ onComplete: function () { if (cur !== n) G.set(L.p, { visibility: 'hidden' }); } });
    G.killTweensOf(L.ch.concat(L.chip));
    if (L.extra) t.to(L.extra, n === 1 ? { scaleX: 0, duration: .2 } : n === 3 ? { opacity: 0, duration: .15 } : { opacity: 0, duration: .15 }, 0);
    return t.to(L.ch, { y: '-.7em', opacity: 0, duration: .24, ease: 'power2.in', stagger: .01 }, 0).to(L.chip, { scale: 0, rotation: 90, duration: .26, ease: 'power2.in' }, 0).to(L.note, { opacity: 0, duration: .2 }, 0);
  }

  // ---------- What happens once each one has risen ----------
  var acts = [];
  if (G) {
    G.set(sky, { svgOrigin: '150 400' });
    G.set($$('.cur', arch), { x: 250, y: 440, opacity: 0 });
    acts = [layout, graph, machine, drawing].map(function (f, i) { var t = G.timeline({ paused: true, onComplete: function () { done(i); } }); f(groups[i], t); var c = $$('.cur', groups[i]); if (c.length) t.set(c, { opacity: 1 }, .1).set(c, { opacity: 0 }, t.duration() - .1); return t; });
  }
  function press(t, cur, at) { t.to(cur, { scale: .8, duration: .1, yoyo: true, repeat: 1 }, at); }

  function layout(s, t) {
    var fig = $$('.fig', s), cur = $('.cur', s), sel = $('.sel', s);
    G.set([sel, $('.guide', s)], { opacity: 0 }); G.set(sel, { x: 21, y: 28 }); G.set(fig, { scale: 0, transformOrigin: '50% 50%' }); G.set($$('.pic > *', s), { scale: 0, transformOrigin: '50% 100%' });
    fig[3].setAttribute('d', LOW);
    t.to(fig, { scale: 1, duration: .6, stagger: .07, ease: 'power3.out' }, 0).to($$('.pic > *', s), { scale: 1, duration: .5, stagger: .08, ease: 'power3.out' }, .3)
      .to(cur, { x: 212, y: 284, duration: .55, ease: 'power3.out' }, .35).to(sel, { opacity: 1, duration: .12 }, .9)                       // the last card is a little off; the cursor puts it right
      .to(sel, { x: 0, y: 0, duration: .65, ease: 'power2.inOut' }, 1).to(fig[3], { attr: { d: FIG[3][1] }, duration: .65, ease: 'power2.inOut' }, 1).to(cur, { x: 191, y: 256, duration: .65, ease: 'power2.inOut' }, 1)
      .to($('.guide', s), { opacity: 1, duration: .2 }, 1.35).to([$('.guide', s), sel], { opacity: 0, duration: .3 }, 1.9).to(cur, { x: 320, y: 330, duration: .55, ease: 'power2.in' }, 1.85).to({}, { duration: .2 });
  }

  function graph(s, t) {
    var bend = { k: 0 }, cur = $('.cur', s);
    function stop(x, y, k) {                          // a keyframe: a diamond that turns into the hourglass of an easy ease
      return 'M' + [[0, -11, -10, -11], [0, -11, 10, -11], [11, 0, 3, 0], [0, 11, 10, 11], [0, 11, -10, 11], [-11, 0, -3, 0]].map(function (q) { return [x + q[0] + (q[2] - q[0]) * k, y + q[1] + (q[3] - q[1]) * k]; }).join('L') + 'Z';
    }
    function shape() {
      var k = bend.k, ax = 121 + 34 * k, ay = 207 + 43 * k, bx = 179 - 34 * k, by = 163 - 43 * k;
      $('.cv', s).setAttribute('d', 'M65 250C' + [ax, ay, bx, by] + ' 235 120'); $('.arms', s).setAttribute('d', 'M65 250L' + [ax, ay] + 'M235 120L' + [bx, by]);
      $('.h1', s).setAttribute('cx', ax); $('.h1', s).setAttribute('cy', ay); $('.h2', s).setAttribute('cx', bx); $('.h2', s).setAttribute('cy', by); $('.stops', s).setAttribute('d', stop(65, 250, Math.min(1, k)) + stop(235, 120, Math.min(1, k)));
    }
    shape();
    t.to(cur, { x: 121, y: 233, duration: .5, ease: 'power3.out' }, .05); press(t, cur, .5);     // pull the handles: a straight line becomes an easy ease
    t.to(bend, { k: 1, duration: .95, ease: 'power2.inOut', onUpdate: shape }, .66).to(cur, { x: 155, y: 276, duration: .95, ease: 'power2.inOut' }, .66).to(cur, { x: 320, y: 350, duration: .55, ease: 'power2.in' }, 1.75).to({}, { duration: .2 });
  }

  function machine(s, t) {
    var face = $('.face', s), petals = $('.petals', s), states = $$('.state', s), cur = $('.cur', s), play = $('.play', s), GO = .35, RUN = 1.7, TAP = GO + RUN / 2;
    G.set(face, { svgOrigin: '150 134' }); G.set(petals, { svgOrigin: '150 134', scale: 0, rotation: -60 }); G.set(states, { transformOrigin: '50% 50%' }); G.set($$('.key', s), { scale: 0, transformOrigin: '50% 50%' }); G.set($$('.s2', s), { opacity: 0 });
    t.to($$('.key', s), { scale: 1, duration: .35, stagger: .04, ease: 'power3.out' }, 0);
    function state(n, at) {
      states.forEach(function (g, i) { t.to(g.firstChild, { attr: { fill: i === n ? NAVY : CREAM }, duration: .12 }, at).to(g.lastChild, { attr: { fill: i === n ? CREAM : NAVY }, duration: .12 }, at); });
      t.to(states[n], { scale: 1.14, duration: .12, yoyo: true, repeat: 1 }, at);
      t.set($$('.s0', s), { opacity: n ? 0 : 1 }, at + .05).set($$('.s2', s), { opacity: n ? 1 : 0 }, at + .05);
    }
    state(0, GO - .25); t.to(play, { x: 180, duration: RUN, ease: 'none' }, GO)                 // the playhead reaches the key, the state changes, the face reacts
      .to(cur, { x: 172, y: 150, duration: .7, ease: 'power3.out' }, TAP - .75); press(t, cur, TAP - .1); state(1, TAP);
    t.to(face, { keyframes: [{ scale: .9, duration: .1, ease: 'sine.out' }, { scale: 1.06, duration: .45, ease: 'back.out(1.6)' }] }, TAP).to(petals, { scale: 1, duration: .6, ease: 'back.out(1.3)' }, TAP + .08).to(petals, { rotation: 70, duration: 1.5, ease: 'power2.out' }, TAP + .08)
      .to(cur, { x: 320, y: 300, duration: .55, ease: 'power2.in' }, TAP + .75).to({}, { duration: .1 });
  }

  function drawing(s, t) {
    var ink = $('.ink', s), nib = $('.nib', s), len = ink.getTotalLength(), pen = { t: 0 }, nodes = $('.nodes', s), marks = $$('rect', nodes), arms = $$('g', nodes), wing = $('.wing', s), near = [0, .34, .57];
    function move() { var p = ink.getPointAtLength(len * pen.t); nib.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')'); ink.setAttribute('stroke-dashoffset', len * (1 - pen.t) + 1); }
    ink.setAttribute('stroke-dasharray', len + ' ' + (len + 10)); move();
    G.set([nib.firstChild, ink], { opacity: 0 }); G.set(marks, { scale: 0, transformOrigin: '50% 50%' }); G.set(arms, { opacity: 0 });
    G.set($('.body', s), { svgOrigin: '140 205', scale: 0 }); G.set([$('.beak', s)], { svgOrigin: '204 178', scale: 0 }); G.set($('.eye', s), { svgOrigin: '184 168', scale: 0 }); G.set(wing, { svgOrigin: '172 198', scale: 0 }); G.set($('.sun', s), { scale: 0, transformOrigin: '50% 50%' });
    G.set($('.branch', s), { svgOrigin: '58 300', scaleX: 0 }); G.set($('.legs', s), { svgOrigin: '150 293', scaleY: 0 }); G.set($('.bird', s), { svgOrigin: '150 290' });
    t.to(nib.firstChild, { opacity: 1, duration: .2 }, .05).to(ink, { opacity: 1, duration: .05 }, .15)
      .to(pen, { t: 1, duration: 1.35, ease: 'sine.inOut', onUpdate: move }, .2);                // pen tool: a point, a curve, a point
    near.forEach(function (n, i) { var at = .2 + 1.35 * (Math.acos(1 - 2 * n) / Math.PI); t.to(marks[i], { scale: 1, duration: .3, ease: 'back.out(3)' }, at).to(arms[i], { opacity: 1, duration: .15 }, at + .05); });
    t.to(nib.firstChild, { opacity: 0, duration: .25 }, 1.58).to(nodes, { opacity: 0, duration: .25 }, 1.60).to($('.body', s), { scale: 1, duration: .45, ease: 'back.out(1.2)' }, 1.58).to(ink, { opacity: 0, duration: .2 }, 1.83)
      .to($('.sun', s), { scale: 1, duration: .55, ease: 'back.out(1.6)' }, 1.68).to($('.branch', s), { scaleX: 1, duration: .45, ease: 'power3.out' }, 1.68).to($('.legs', s), { scaleY: 1, duration: .25 }, 1.83)
      .to(wing, { scale: 1, duration: .4, ease: 'back.out(1.8)' }, 1.83).to($('.beak', s), { scale: 1, duration: .3, ease: 'back.out(2)' }, 1.90).to($('.eye', s), { scale: 1, duration: .32, ease: 'back.out(2)' }, 1.96)
      .to($('.eye', s), { scaleY: .1, duration: .08, yoyo: true, repeat: 1 }, 2.43).to(wing, { rotation: 32, duration: .13, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 2.38)
      .add(function () { fly(); }, 3.18).set($('.bird', s), { opacity: 0 }, 3.18)                  // no ducking: it rises from where it sits
      .to($('.branch', s), { keyframes: [{ rotation: 4, duration: .16 }, { rotation: -3, duration: .24 }, { rotation: 1.5, duration: .24 }, { rotation: 0, duration: .3 }], ease: 'sine.inOut' }, 3.23).to({}, { duration: 3.6 }, 3.18);
  }

  // the bird leaves the window, rises past the words (letters it touches hop) and grows small in the distance
  var flying = null;
  function fly() {
    if (flying) flying();
    var m = arch.querySelector('svg').getScreenCTM(), box = document.createElement('div'), w = innerWidth, h = innerHeight, y0 = scrollY, letters = lines[3].ch.map(function (e) { var b = e.getBoundingClientRect(); return { e: e, x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    var X = m.e + 140 * m.a, Y = m.f + 205 * m.d, T = $('.bold', lines[3].p).getBoundingClientRect(), P = [[X, Y]], way = [], n = 240;
    var dx = w * .93 - X, dy = Y - Math.min(Y - 60, Math.max(100, Math.min(T.top - h * .17, Y - h * .22)));          // from the branch, always rising, to the far sky
    [[.3, .4], [.65, .74], [1, 1]].forEach(function (q) { P.push([X + dx * q[0], Y - dy * q[1]]); });
    (function () {                                    // the way there: one soft curve, with its points evenly spaced so the speed never jumps
      var raw = [], i, k, t, c = P.length - 1;
      for (i = 0; i <= 600; i++) { t = i / 600 * c; k = Math.min(c - 1, Math.floor(t)); t -= k; var A = P[Math.max(0, k - 1)], B = P[k], D = P[k + 1], E = P[Math.min(c, k + 2)]; raw.push([0, 1].map(function (q) { return .5 * (2 * B[q] + (D[q] - A[q]) * t + (2 * A[q] - 5 * B[q] + 4 * D[q] - E[q]) * t * t + (3 * B[q] - A[q] - 3 * D[q] + E[q]) * t * t * t); })); }
      function even(L) { var len = [0], o = [], a = 0; for (i = 1; i < L.length; i++) len.push(len[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); for (i = 0; i <= n; i++) { var want = i / n * len[len.length - 1]; while (a < L.length - 2 && len[a + 1] < want) a++; var f = (want - len[a]) / ((len[a + 1] - len[a]) || 1); o.push([L[a][0] + (L[a + 1][0] - L[a][0]) * f, L[a][1] + (L[a + 1][1] - L[a][1]) * f]); } return o; }
      way = even(raw);
      for (k = 0; k < 3; k++) way = way.map(function (q, i) { var r = Math.min(14, i, n - i), x = 0, y = 0; for (var j = -r; j <= r; j++) { x += way[i + j][0]; y += way[i + j][1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; });
      way = even(way);
    })();
    function at(p) { var f = Math.max(0, Math.min(1, p)) * n, i = Math.min(n - 1, Math.floor(f)), a = way[i], b = way[i + 1]; f -= i; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    box.className = 'flight'; box.setAttribute('aria-hidden', 'true');
    var LEAF = 'M108 248C110 210 138 190 174 196C174 234 148 252 108 248Z';
    box.innerHTML = '<svg><g filter="url(#hand)"><g class="far"><path fill="' + NAVY + '" d="' + LEAF + '"/></g><path class="legs" d="M142 262V293M160 254V294" fill="none" stroke="' + NAVY + '" stroke-width="4" stroke-linecap="round"/><g class="edge" stroke="' + SKY + '" stroke-width="0" stroke-linejoin="round"><path fill="' + NAVY + '" d="M204 164L234 178L207 190Z"/><path fill="' + WINE + '" d="' + BIRD + '"/></g><path fill="url(#marker)" d="' + BIRD + '"/>' +
      '<g class="near"><path class="rim" fill="' + SKY + '" stroke="' + WINE + '" stroke-width="0" stroke-linejoin="round" d="' + LEAF + '"/></g><circle cx="184" cy="168" r="8" fill="' + CREAM + '"/><circle cx="186" cy="168" r="4" fill="' + NAVY + '"/></g></svg>';
    document.body.appendChild(box);
    var g = $('g', box), near = $('.near', box), far = $('.far', box), legs = $('.legs', box), edge = $('.edge', box), rim = $('.rim', box), run = { p: 0 }, last = 0, beat = 0, tilt = 0, work = 1;
    function soft(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * v * (v * (v * 6 - 15) + 10); }
    function step() {
      var now = t.time(), dt = Math.max(0, now - last), q = at(run.p), a = at(run.p - .02), b = at(run.p + .02), open = soft(0, .4, now); last = now;
      var lean = Math.max(-26, Math.min(22, Math.atan2(b[1] - a[1], Math.max(1, b[0] - a[0])) * 34)), climb = b[1] < a[1] - .5 ? 1 : .34;
      tilt += (lean * open - tilt) * (1 - Math.exp(-dt * 5)); work += (climb - work) * (1 - Math.exp(-dt * 3.2));      // everything eases: the lean, and how hard it beats its wings
      beat += dt * (8 + 6.5 * work);
      var wave = Math.sin(beat + .4 * Math.sin(beat)), up = 46 - 8 * work + (14 + 40 * work) * wave, k = m.a * (1 + .26 * soft(0, .34, run.p)) * Math.exp(-3.5 * Math.pow(Math.max(0, (run.p - .2) / .8), 1.7));
      var long = 1 + open * (.16 + .08 * Math.cos(beat));
      near.setAttribute('transform', 'translate(172 198) rotate(' + up * open + ') scale(' + long + ') translate(-172 -198)');
      far.setAttribute('transform', 'translate(' + 12 * open + ' ' + -5 * open + ') translate(172 198) rotate(' + (46 - 8 * work + (14 + 40 * work) * Math.sin(beat - .35 + .4 * Math.sin(beat - .35)) + 14) * open + ') scale(' + long + ') translate(-172 -198)');
      legs.setAttribute('transform', 'translate(0 262) scale(1 ' + (1 - soft(.05, .4, now)) + ') translate(0 -262)'); edge.setAttribute('stroke-width', 3.5 * open); rim.setAttribute('stroke-width', 3 * open);
      g.setAttribute('transform', 'translate(' + q[0] + ' ' + (q[1] - (scrollY - y0) + Math.cos(beat) * -4 * work * soft(.7, 1.6, now) * k) + ') rotate(' + tilt + ') scale(' + k + ') translate(-140 -205)');
      if (cur === 3 && !busy) letters.forEach(function (l) {
        if (l.done || Math.hypot(l.x - q[0], l.y - q[1]) > Math.max(34, 58 * k)) return; l.done = true;
        G.timeline().to(l.e, { y: '-.14em', rotation: Math.random() * 12 - 6, duration: .28, ease: 'sine.out' }).to(l.e, { y: 0, rotation: 0, duration: .7, ease: 'elastic.out(1, .6)' });
      });
    }
    var t = G.timeline({ onUpdate: step, onComplete: end }).to(run, { p: 1, duration: 4.3, ease: 'sine.inOut' }, 0).to(g, { opacity: 0, duration: .4 }, 3.9);
    function end() { t.kill(); box.remove(); if (flying === end) flying = null; }
    flying = end; step();
  }

  // ---------- Zoop: one sets, the next one rises ----------
  var cur = -1, want = null, busy = false, picked = false, on = false, rest = 0, turn = 0, side = 0, live = [];
  var buttons = $$('button', list);
  function mark(n) { buttons.forEach(function (b, i) { b.classList.toggle('on', i === n); b.setAttribute('aria-pressed', i === n); }); }
  function put(n, h) { var old = $('.scene', h); if (old) store.appendChild(old); h.appendChild(groups[n]); $('rect', h).setAttribute('fill', SCENES[n].bg); }
  function paint(n, g) { $$('path', g).forEach(function (h, i) { h.setAttribute('fill', SCENES[n].hills[i]); }); g.parentNode.appendChild(g); lands.forEach(function (l) { if (CALM || cur < 0 || !G) l.style.visibility = l === g ? 'visible' : 'hidden'; }); g.style.visibility = 'visible'; return $$('path', g); }
  function play(t) { live = live.filter(function (x) { return x.isActive() || x.paused(); }); live.push(t); if (on) t.play(); else t.pause(); return t; }
  function first(n) {                                 // no turning: for the first one, and for people who like less motion
    cur = n; mark(n); put(n, halves[side]); paint(n, lands[side]); lands[1 - side].style.visibility = 'hidden';
    lines.forEach(function (l, i) { l.p.style.visibility = i === n ? 'visible' : 'hidden'; });
    if (G && AN.REDUCED) acts.forEach(function (a, i) { a.pause(i === n ? [1.75, 1.7, 2.3, 2.3][i] : 0); });
  }
  function go(n) {
    if (n === cur && !busy) return;
    if (CALM) return first(n);
    if (busy) { want = n; mark(n); return; }
    var old = cur; cur = n; busy = true; side = 1 - side; turn += 180; mark(n); acts[old].pause(); G.set($$('.cur', groups[old]), { opacity: 0 }); acts[n].pause(0); G.set($$('.cur', groups[n]), { opacity: 0 }); put(n, halves[side]);
    live = []; var z = G.timeline({ onComplete: function () { busy = false; var w = want; want = null; if (w !== null && w !== cur) go(w); else mark(cur); } }), land = paint(n, lands[side]), gone = $$('path', lands[1 - side]);
    z.to(sky, { rotation: turn, duration: 1.5, ease: 'back.inOut(1.2)' }, 0)
      .fromTo(land, { y: 130 }, { y: 0, duration: .9, ease: 'back.out(1.25)', stagger: .12 }, .5)      // the land of the new one comes up over the old land
      .to(gone, { y: 130, duration: .45, ease: 'power2.in' }, .95)
      .add(leave(old), 0).add(arrive(n), .6).add(function () { play(acts[n]); }, 1);
    play(z);
  }
  function done(i) { if (i === cur && !picked && !busy) go((i + 1) % 4); }
  buttons.forEach(function (b, i) {
    b.addEventListener('click', function () { go(i); });
    b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; picked = true; clearTimeout(rest); rest = setTimeout(function () { go(i); }, 160); });
  });
  list.addEventListener('pointerleave', function () { picked = false; clearTimeout(rest); if (!CALM && !busy && acts[cur].progress() === 1) go((cur + 1) % 4); });
  arch.addEventListener('click', function () { go((cur + 1) % 4); });

  var hello = false;
  first(0); if (!CALM) lines[0].p.style.visibility = 'hidden';
  if (!CALM) {
    G.set(sky, { rotation: -100 });
    new IntersectionObserver(function (es) {
      on = es[es.length - 1].isIntersecting;
      if (on && !hello) {                             // the first one rises when you get here
        hello = true; busy = true;
        play(G.timeline({ onComplete: function () { busy = false; if (want !== null && want !== cur) { var w = want; want = null; go(w); } } }).to(sky, { rotation: 0, duration: 1.1, ease: 'back.out(1.2)' }, .1).add(arrive(0), .4).add(function () { play(acts[0]); }, .7));
      } else live.forEach(function (t) { if (on) { if (t.progress() < 1) t.play(); } else t.pause(); });
    }, { threshold: .3 }).observe(arch);
  }
  AN.can = { go: go, acts: acts };
})();
