/* ==========================================================================
   Splash: a diary on its feet, with only my name on it. A small penguin leans against it, legs crossed, laughing at its phone;
   it opens the heart button by hand, and the first page of the diary is Home. About 3 seconds in all.

   Click, tap or press a key to skip. ?splash=1 replays it, &at=2.4 holds it there for checking.
   Everything on screen is worked out from three objects (cam, book, P) in draw(). Needs GSAP 3.
   Events: splash:open (the page fills the screen, Home begins) and splash:done.
   ========================================================================== */
(function () {
  'use strict';
  var html = document.documentElement, q = new URLSearchParams(location.search);
  if (!html.classList.contains('splash-on')) return;
  var splash, opened = false, done = false, tl;
  // after a refresh the browser wants to jump back to where the page was; the splash opens on Home, so that waits (the gate in index.html turns it off)
  var fresh = history.scrollRestoration === 'manual';
  function top() { scrollTo({ top: 0, behavior: 'instant' }); }
  function free() { history.scrollRestoration = 'auto'; }
  function open() { if (opened) return; opened = true; if (fresh) top(); html.classList.add('splash-open'); dispatchEvent(new Event('splash:open')); }
  function finish() {
    if (done) return; done = true;
    if (tl) tl.kill();
    html.classList.remove('splash-on', 'splash-open'); if (splash) splash.remove();
    if (fresh) { top(); if (document.readyState === 'complete') setTimeout(free, 400); else addEventListener('load', function () { setTimeout(free, 400); }); }
    dispatchEvent(new Event('splash:done'));
  }
  if (!window.gsap || !window.AN) { finish(); return; }            // never trap the visitor behind the splash

  var W = 300, H = 400, D = 66, LIP = 5, NAVY = AN.NAVY, CREAM = AN.CREAM, SKY = '#B7D9FE';
  function box(cls, parent, inner) { var e = document.createElement('div'); e.className = cls; if (inner) e.innerHTML = inner; if (parent) parent.appendChild(e); return e; }

  // ---------- The penguin: round, with a bold outline, legs crossed, a phone in its hand. It stands on (130, 300) ----------
  var COAT = NAVY, INK = '#050C13', MILK = '#FCF8F2', ROSE = '#B0455F', GOLD = '#EDB45C', LINE = 4.6;
  function limb(a, m, b, w0, w1) {                                 // an arm or a leg: a bent, tapering tube with a round end, open where it meets the body
    var up = [], down = [];
    for (var i = 0; i <= 12; i++) {
      var t = i / 12, u = 1 - t, x = u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * m[1] + t * t * b[1];
      var dx = u * (m[0] - a[0]) + t * (b[0] - m[0]), dy = u * (m[1] - a[1]) + t * (b[1] - m[1]), l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * t;
      up.push((x + dy / l * w).toFixed(1) + ' ' + (y - dx / l * w).toFixed(1)); down.unshift((x - dy / l * w).toFixed(1) + ' ' + (y + dx / l * w).toFixed(1));
    }
    return 'M' + up.join('L') + 'A' + w1 + ' ' + w1 + ' 0 0 1 ' + down.join('L');
  }
  function penguin() {
    var ink = 'stroke="' + INK + '" stroke-width="' + LINE + '" stroke-linecap="round" stroke-linejoin="round"', thick = 'fill="' + INK + '" stroke="' + INK + '" stroke-width="' + LINE * 2 + '" stroke-linejoin="round"';
    var HEAD = 'M136 20C180 20 212 52 212 94C212 134 180 158 136 158C92 158 60 134 60 94C60 52 92 20 136 20Z', BODY = 'M62 130C42 156 30 192 39 226C50 264 94 273 134 273C176 273 219 264 229 226C237 192 228 156 208 130Z';      // head and body run into one egg, no neck
    var foot = '<path d="M-20 1C-24 -13 -9 -19 6 -17C23 -16 34 -8 31 1C28 7 -16 7 -20 1Z" fill="' + GOLD + '" ' + ink + '/><path d="M13 -2C18 -3 22 -2 25 1M4 -1C8 -2 11 -1 14 2" fill="none" ' + ink + ' style="stroke-width:2.6"/>';
    function eye(x) { return '<ellipse cx="' + x + '" cy="92" rx="7" ry="8.4" fill="' + INK + '"/><circle cx="' + (x + 2.2) + '" cy="88.6" r="2.8" fill="#fff"/>'; }
    function lid(x) { return '<ellipse cx="' + (x + 3) + '" cy="95" rx="5.6" ry="6.4" fill="' + INK + '"/><circle cx="' + (x + 4.8) + '" cy="96.8" r="1.9" fill="#fff"/>'; }      // two dots, looking down at the phone
    function arc(x) { return 'M' + (x - 9) + ' 96C' + (x - 6) + ' 83 ' + (x + 6) + ' 83 ' + (x + 9) + ' 96'; }
    var feed = ''; for (var i = 0; i < 7; i++) feed += '<g transform="translate(0 ' + i * 24 + ')"><rect x="-10" y="-30" width="20" height="13" rx="2" fill="' + [SKY, '#E7B4BE', CREAM][i % 3] + '"/><path d="M-10 -13H4" stroke="' + SKY + '" stroke-opacity=".6" stroke-width="2.4"/></g>';
    function arm(n) { return '<path data-p="' + n + '" fill="' + COAT + '" ' + ink + '/>'; }
    var e = box('sp-pen', null, '<svg viewBox="0 0 260 310"><defs><clipPath id="sp-face"><path d="' + HEAD + '"/></clipPath><clipPath id="sp-tum"><path d="' + BODY + '"/></clipPath><clipPath id="sp-feed"><rect x="-11.5" y="-27" width="23" height="54" rx="3"/></clipPath></defs>' +
      arm('legA') + '<g data-p="shoeA">' + foot + '</g>' + arm('legB') + '<g data-p="shoeB">' + foot + '</g><g data-p="lean">' +
      '<g data-p="bodyO"><path d="' + BODY + '" ' + thick + '/></g><g data-p="headO"><path d="' + HEAD + '" ' + thick + '/></g>' +
      '<g data-p="body"><path d="' + BODY + '" fill="' + COAT + '"/><g clip-path="url(#sp-tum)"><path data-p="tummy" d="M118 166C90 180 70 210 82 240C94 264 148 265 184 261C226 254 234 220 224 196C216 178 202 170 188 162Z" fill="' + MILK + '"/></g></g>' +
      '<g data-p="head"><path d="' + HEAD + '" fill="' + COAT + '"/><g clip-path="url(#sp-face)"><path data-p="mask" d="M150 64C162 44 200 46 206 84C211 124 186 160 148 160C108 160 84 126 87 88C91 48 138 42 150 64Z" fill="' + MILK + '"/></g>' +
        '<g data-p="face"><g data-p="cheeks" fill="#F0A3B1"><ellipse cx="110" cy="112" rx="12.5" ry="7.5"/><ellipse cx="194" cy="112" rx="11.5" ry="7.5"/></g><g data-p="open">' + eye(127) + eye(177) + '</g><g data-p="chill">' + lid(127) + lid(177) + '</g><path data-p="glad" d="' + arc(127) + arc(177) + '" fill="none" ' + ink + ' style="stroke-width:5.2"/>' +
        '<path data-p="beak" d="M142 102C146 94 158 94 162 102C159 110 145 110 142 102Z" fill="' + GOLD + '" ' + ink + ' style="stroke-width:3.6"/>' +
        '<g data-p="mouth"><path d="M140 103C144 92 160 92 164 103C163 115 158 121 152 121C146 121 141 115 140 103Z" fill="' + GOLD + '" ' + ink + ' style="stroke-width:3.6"/><path d="M145.500 104C149 100.500 155 100.500 158.500 104C158 111 155.500 115.500 152 115.500C148.500 115.500 146 111 145.500 104Z" fill="' + ROSE + '"/></g></g></g>' +
      '<ellipse data-p="neck" cx="153" cy="186" rx="32" ry="13" fill="' + MILK + '"/>' + arm('far') + '<g data-p="phone"><rect x="-13.5" y="-31" width="31" height="62" rx="6" fill="' + NAVY + '" ' + ink + '/><g clip-path="url(#sp-feed)"><rect x="-12" y="-28" width="24" height="56" fill="#fff"/><g data-p="feed">' + feed + '</g></g></g>' + arm('thumb') + arm('near') +
      '<g data-p="likes" fill="' + ROSE + '"><path d="M0 8C-9 1 -11 -3 -8 -7C-6 -10 -1 -9 0 -5C1 -9 6 -10 8 -7C11 -3 9 1 0 8Z"/><path d="M0 8C-9 1 -11 -3 -8 -7C-6 -10 -1 -9 0 -5C1 -9 6 -10 8 -7C11 -3 9 1 0 8Z"/></g></g></svg>');
    var part = {}; e.querySelectorAll('[data-p]').forEach(function (n) { part[n.dataset.p] = n; });
    var last = {};
    function put(n, a, v) { var id = n + a; if (last[id] !== v) { last[id] = v; part[n].setAttribute(a, v); } }                // only what really changed is drawn again
    function set(n, t) { put(n, 'transform', t); }
    function mix(a, b, t) { return a + (b - a) * t; }
    var love = part.likes.children;
    e.pose = function (p) {
      // legs: one straight, the other crossed over it, standing on its toe
      var x = p.cross; put('legA', 'd', limb([156, 250], [146, 272], [mix(160, 126, x), 288], 15, 11)); set('shoeA', 'translate(' + mix(160, 124, x) + ' 298)');
      put('legB', 'd', limb([108, 250], [mix(106, 134, x), 270], [mix(104, 172, x), mix(288, 282, x)], 15, 11)); set('shoeB', 'translate(' + mix(102, 174, x) + ' ' + mix(298, 286, x) + ') rotate(' + (58 * x + p.toe) + ')');
      set('lean', 'rotate(' + p.tip + ' 132 262)'); var b = 'translate(132 266) scale(1 ' + p.puff + ') translate(-132 -266)'; set('body', b); set('bodyO', b);
      var h = 'translate(0 ' + (36 + (1 - p.puff) * 100) + ') rotate(' + p.nod + ' 136 136)'; set('head', h); set('headO', h);
      set('mask', 'translate(' + -10 * p.front + ' 0)'); set('tummy', 'translate(' + -8 * p.front + ' 0)'); set('neck', 'translate(' + -8 * p.front + ' 0)'); set('face', 'translate(' + (-17 * p.front) + ' ' + p.look + ')');
      part.chill.style.opacity = p.eye === 0 ? 1 : 0; part.open.style.opacity = p.eye === 1 ? 1 : 0; part.glad.style.opacity = p.eye === 2 ? 1 : 0; set('open', 'translate(152 92) scale(1 ' + p.blink + ') translate(-152 -92)');
      part.mouth.style.opacity = p.mouth > .05 ? 1 : 0; part.beak.style.opacity = p.mouth > .05 ? 0 : 1; set('mouth', 'translate(152 100) scale(' + (.7 + .3 * p.mouth) + ' ' + Math.max(.3, p.mouth) + ') translate(-152 -100)');
      // the hand with the phone, and the other one, which scrolls
      put('far', 'd', limb([214, 194], [mix(226, 230, p.away), mix(222, 210, p.away)], [p.px + 12, p.py + 22], 18, 14)); set('phone', 'translate(' + p.px + ' ' + p.py + ') rotate(' + p.pr + ') skewY(-8) scale(.86)');
      set('feed', 'translate(0 ' + -p.feed * 24 + ')'); put('thumb', 'd', limb([p.px + 14, p.py + 23], [p.px + 12, p.py + 17], [p.px + 8, p.py + 12], 7, 6));
      put('near', 'd', limb([64, 194], [p.ex, p.ey], [p.hx, p.hy], 21, 15.5));
      [0, 1].forEach(function (i) { var t = Math.max(0, Math.min(1, p.like * 1.35 - i * .35)); love[i].setAttribute('transform', 'translate(' + (p.lx + 20 * t + i * 20 + Math.sin(t * 6 + i) * 5) + ' ' + (176 - i * 8 - 118 * t) + ') scale(' + (.9 + .8 * t + i * .25) + ')'); love[i].style.opacity = t <= 0 || t >= 1 ? 0 : Math.min(1, (1 - t) * 3); });
    };
    return e;
  }
  // ---------- The scene: the diary (3D), and the penguin on a flat sheet in front of it ----------

  splash = box(''); splash.id = 'splash'; splash.setAttribute('aria-hidden', 'true');
  splash.style.setProperty('--w', W + 'px'); splash.style.setProperty('--h', H + 'px'); splash.style.setProperty('--d', D + 'px'); splash.style.setProperty('--lip', LIP + 'px');
  var world = box('sp-cam', splash), turn = box('sp-turn', world), diary = box('sp-book', turn);
  ['sp-floor', 'sp-page', 'sp-side front', 'sp-side right', 'sp-side left', 'sp-side top'].forEach(function (c) { box(c, diary); });
  var cover = box('sp-cover', diary); box('sp-in', cover); box('sp-front', cover, '<p class="sp-name">Ankita</p>');
  ['sp-lip front', 'sp-lip right', 'sp-lip top'].forEach(function (c) { box(c, cover); });
  var strap = box('sp-strap', diary), heart = document.querySelector('.clasp .heart'); if (heart) strap.appendChild(heart.cloneNode(true));
  var actors = box('sp-cam', splash), dark = box('sp-dark', actors), who = penguin(); actors.appendChild(who);
  document.body.appendChild(splash);

  // cam: where you look from. book: how far it is open. P: the penguin; eye 1 open, 2 laughing; front: turned to you; (px, py) the phone, (ex, ey) and (hx, hy) elbow and hand of the free arm, reach 1: hand on the heart
  var cam = { x: W / 2, y: H / 2, z: D / 2, s: 1, tilt: -9, spin: -17, ox: 0, oy: 0 }, book = { open: 0, strap: 0, press: 1 }, fit = 1, full = 1;
  var P = { x: 221, y: H / 2 + 26, k: .75, tip: -9, nod: 7, look: 5, front: 0, eye: 2, mouth: .75, blink: 1, cross: 1, toe: 0, puff: 1, feed: 0, like: 0, lx: 226, away: 0, px: 186, py: 206, pr: 9, ex: 88, ey: 230, hx: 150, hy: 222, reach: 0 };
  function measure() { fit = Math.min(innerHeight * .62 / H, innerWidth * .93 / (innerWidth < innerHeight ? 500 : 640)); full = Math.max(innerWidth / W, innerHeight / H) * 1.14; }
  // ---------- How the diary is turned, and where a point of it is on the screen ----------
  function lean() { return 'rotateX(' + cam.tilt + 'deg) rotateY(' + cam.spin + 'deg) translate3d(' + -cam.x + 'px,' + -cam.y + 'px,' + -cam.z + 'px)'; }
  function spot(m, x, y, z) { var p = m.transformPoint(new DOMPoint(x, y, z)), f = 1900 / (1900 - p.z * cam.s); return { x: (p.x + cam.ox) * f - cam.ox, y: (p.y + cam.oy) * f - cam.oy }; }
  function draw() {
    var move = lean(), frame = 'translate3d(' + cam.ox * cam.s + 'px,' + cam.oy * cam.s + 'px,0) scale3d(' + [cam.s, cam.s, cam.s] + ')', k = P.k;
    world.style.transform = frame; actors.style.transform = frame; turn.style.transform = move;
    cover.style.transform = 'translateZ(' + D + 'px) rotateY(' + -book.open + 'deg)'; strap.style.transform = 'translateZ(' + (D + 1) + 'px) rotateY(' + book.strap + 'deg) scale(' + book.press + ')';
    // P.reach: its hand goes from where it is to the heart on the diary
    var a = P.tip * Math.PI / 180, lock = spot(new DOMMatrix(move), W - 33, H * .73 + 32, D + 2), q = Object.assign({}, P);
    if (P.reach) {
      var u = (lock.x - P.x) / k + 130 - 132, v = (lock.y - P.y) / k + 300 - 262, lx = u * Math.cos(a) + v * Math.sin(a) + 132, ly = -u * Math.sin(a) + v * Math.cos(a) + 262;
      q.hx += (lx + 8 - q.hx) * P.reach; q.hy += (ly - q.hy) * P.reach; q.ex += (44 - q.ex) * P.reach; q.ey += (200 - q.ey) * P.reach;
    }
    who.style.transform = 'translate(' + P.x + 'px,' + P.y + 'px) scale(' + k + ')'; who.pose(q);
    dark.style.transform = 'translate(' + (P.x + 8) + 'px,' + P.y + 'px) scale(' + k * 1.12 + ',' + k * .8 + ')'; dark.style.opacity = .2;
  }

  // ---------- The story ----------
  function enter(t) {                                              // through the first page, into Home
    tl.to(cam, { x: W / 2, y: H / 2, z: D - LIP, tilt: 0, spin: 0, duration: .75, ease: 'power2.inOut' }, t)
      .to(cam, { s: function () { return full; }, duration: .85, ease: 'power3.in' }, t)
      .call(open, null, t + .8).to(splash, { opacity: 0, duration: .3, ease: 'none' }, t + .86).call(finish, null, t + 1.18);
  }

  function story() {
    var tall = innerWidth < innerHeight;
    Object.assign(cam, { s: fit * (tall ? 1.02 : 1.34), ox: tall ? -86 : -120, oy: tall ? -14 : -46 });
    // it laughs at something on its phone, and hearts fly up. Nobody waits for a splash, so everything flows into the next thing
    tl.to(cam, { s: function () { return fit * (tall ? .97 : 1.12); }, ox: tall ? -82 : -90, oy: -6, duration: 2, ease: 'sine.inOut' }, 0)
      .to(P, { feed: 1, duration: .55, ease: 'power2.out' }, .16).to(P, { hy: 212, duration: .16, ease: 'sine.inOut', yoyo: true, repeat: 1 }, .08)
      .to(P, { like: 1, duration: 1.35, ease: 'sine.out' }, .1).to(P, { nod: 11, puff: 1.025, duration: .17, ease: 'sine.inOut', yoyo: true, repeat: 3 }, .1);
    // still laughing it stretches one arm to the heart, and the diary opens
    var c = .82;
    tl.to(P, { front: 1, look: 0, nod: -6, mouth: 1, duration: .46, ease: 'sine.inOut' }, c).to(P, { away: 1, px: 236, py: 212, pr: 28, duration: .5, ease: 'sine.inOut' }, c)
      .to(P, { reach: 1, duration: .42, ease: 'sine.inOut' }, c + .04).to(P, { tip: -14, x: 216, duration: .42, ease: 'sine.inOut' }, c + .04)
      .to(book, { press: .86, duration: .1, ease: 'sine.inOut', yoyo: true, repeat: 1 }, c + .4).set(P, { hx: 16, hy: 162, ex: 36, ey: 192 }, c + .47)
      .to(book, { strap: 172, duration: .42, ease: 'power2.inOut' }, c + .54).to(P, { reach: 0, tip: -9, x: 221, duration: .5, ease: 'sine.inOut' }, c + .54)
      .to(book, { open: 172, duration: .9, ease: 'sine.inOut' }, c + .64);
    tl.to(cam, { ox: 0, oy: 0, duration: .75, ease: 'power2.inOut' }, c + 1.26); enter(c + 1.26);
  }

  // ---------- Run ----------
  var waits = ['pointerdown', 'keydown'];                          // a tap or a key skips it; scrolling does not, it happens by accident
  function skip() { waits.forEach(function (e) { removeEventListener(e, skip); }); if (done) return; tl.pause(); open(); gsap.to(splash, { opacity: 0, duration: .25, onComplete: finish }); }
  function begin() {
    if (done) return;
    measure(); tl = gsap.timeline({ paused: true, onUpdate: draw });
    if (AN.REDUCED) {                                              // no motion: the diary and the laughing penguin, then Home
      Object.assign(cam, { s: fit, ox: -50 }); Object.assign(P, { front: 1, nod: 0, look: 0, mouth: 1 });
      tl.call(open, null, 1.6).to(splash, { opacity: 0, duration: .3 }, 1.65).call(finish, null, 2);
    } else story();
    draw(); splash.classList.add('ready');
    addEventListener('resize', measure);
    window.Splash = { timeline: tl, draw: draw };
    if (q.get('at')) { tl.pause(+q.get('at')); draw(); return; }
    waits.forEach(function (e) { addEventListener(e, skip, { passive: true }); });
    tl.play();
  }
  var ready = false; function go() { if (!ready) { ready = true; begin(); } }
  setTimeout(go, 900); if (document.fonts && document.fonts.load) document.fonts.load('40px "Ankita Pen"').then(go, go); else go();
})();
