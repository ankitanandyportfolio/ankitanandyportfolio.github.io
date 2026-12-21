/* ==========================================================================
   Project section: skills wheel, project grid, hover previews, video player.
   ========================================================================== */
(function () {
  'use strict';
  var REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HAS_GSAP = !!window.gsap;
  var CATS = window.CATEGORIES, PROJECTS = window.PROJECTS;
  var $ = function (s) { return document.querySelector(s); };

  // ---------- Projects for a category ----------
  function projectsFor(cat) {
    if (cat === 'featured') return PROJECTS.filter(function (p) { return p.featured; }).sort(function (a, b) { return a.featured - b.featured; });
    return PROJECTS.filter(function (p) { return p.cat === cat; });
  }
  function catLabel(id) { return CATS.filter(function (c) { return c.id === id; })[0].label; }

  // ---------- Skills wheel: a ring of segments, only the top half shows ----------
  var SEG_COLORS = {                                  // fill, label colour
    featured: ['#6B2138', '#F4E7D7'], motion: ['#B7D9FE', '#15293A'], interactivity: ['#15293A', '#F4E7D7'],
    'ui-ux': ['#FFFFFF', '#6B2138'], playground: ['#111111', '#B7D9FE']
  };
  var N_SEG = CATS.length * 2, STEP = 360 / N_SEG, R = 240, r = 150, NS = 'http://www.w3.org/2000/svg';
  var segCat = [];                                    // category id for each segment
  function pt(a, rad) { var t = a * Math.PI / 180; return [rad * Math.sin(t), -rad * Math.cos(t)]; }
  function byHand(a0, a1, seed, amp, grow) {          // the same piece, cut or drawn by hand
    var R1 = R + grow, r1 = r - grow, da = grow / 3.6, n = 10, i, p = [];
    a0 -= da; a1 += da;
    function add(a, rad) { var k = p.length * .42, q = pt(a, rad + amp * AN.shake(k, seed)); p.push([q[0] + amp * .5 * AN.shake(k, seed + 4), q[1] + amp * .5 * AN.shake(k, seed + 7)]); }
    for (i = 0; i <= n; i++) add(a0 + (a1 - a0) * i / n, R1);
    for (i = 1; i < 6; i++) add(a1, R1 + (r1 - R1) * i / 6);
    for (i = 0; i <= n; i++) add(a1 + (a0 - a1) * i / n, r1);
    for (i = 1; i < 6; i++) add(a0, r1 + (R1 - r1) * i / 6);
    return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z';
  }
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-250 -250 500 500');
  var ring = document.createElementNS(NS, 'g');
  svg.appendChild(ring);
  for (var i = 0; i < N_SEG; i++) {
    var c = CATS[i % CATS.length], a = i * STEP, col = SEG_COLORS[c.id];
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'seg'); g.dataset.i = i; segCat.push(c.id);
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', byHand(a - STEP / 2 + 1.5, a + STEP / 2 - 1.5, i, 1.7, 0)); path.setAttribute('fill', col[0]);
    var line = path.cloneNode();                                        // a loose pen line round the paper
    line.setAttribute('class', 'line'); line.setAttribute('d', byHand(a - STEP / 2 + 1.5, a + STEP / 2 - 1.5, i + 20, 1.8, 1.5));
    var lp = pt(a, (R + r) / 2);
    var tx = document.createElementNS(NS, 'text');
    tx.setAttribute('x', lp[0]); tx.setAttribute('y', lp[1]);
    tx.setAttribute('text-anchor', 'middle'); tx.setAttribute('dominant-baseline', 'central');
    tx.setAttribute('fill', col[1]); tx.setAttribute('transform', 'rotate(' + a + ' ' + lp[0] + ' ' + lp[1] + ')');
    tx.textContent = c.label;
    g.appendChild(path); g.appendChild(line); g.appendChild(tx); ring.appendChild(g);
  }
  $('#wheel').appendChild(svg);
  function fitLabels() { ring.querySelectorAll('text').forEach(function (t) { t.removeAttribute('textLength'); if (t.getComputedTextLength() > 103) { t.setAttribute('textLength', 103); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } }); }      // long words stay inside their piece
  fitLabels(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLabels); addEventListener('resize', fitLabels);

  var rot = 0, current = -1;                          // ring rotation (deg); selected segment index
  function setRot(v, animate) {
    rot = v;
    if (animate && HAS_GSAP && !REDUCED) gsap.to(ring, { rotation: v, svgOrigin: '0 0', duration: .7, ease: 'back.out(1.4)', overwrite: true });
    else if (HAS_GSAP) gsap.set(ring, { rotation: v, svgOrigin: '0 0' });
    else ring.setAttribute('transform', 'rotate(' + v + ')');
  }
  function indexAtTop(v) { return ((Math.round(-v / STEP) % N_SEG) + N_SEG) % N_SEG; }
  function highlight(idx) {
    ring.querySelectorAll('.seg').forEach(function (s) { s.style.opacity = segCat[+s.dataset.i] === segCat[idx] ? 1 : .72; });
  }
  function select(idx, animate) {
    // turn the shortest way so segment idx sits under the pointer
    var target = -idx * STEP, d = ((target - rot) % 360 + 540) % 360 - 180;
    setRot(rot + d, animate);
    highlight(idx);
    if (idx === current) return;
    current = idx;
    var cat = segCat[idx], info = CATS.filter(function (c) { return c.id === cat; })[0], list = projectsFor(cat);
    $('#wheelCat').textContent = info.label;
    $('#wheelBlurb').textContent = info.blurb;
    $('#wheelCount').textContent = '[ ' + list.length + (list.length === 1 ? ' project' : ' projects') + ' ]';
    $('#workBlurb').textContent = cat === 'featured' ? (matchMedia('(hover: hover)').matches ? 'A curated few. Hover to preview, click for the full story.' : 'A curated few. Tap one for the full story.') : info.blurb;
    renderGrid(list);
  }

  // drag to spin (snaps to the nearest segment on release); a tap on a segment selects it
  var win = $('#wheelWindow'), drag = null;
  function angleOf(e) {
    var b = $('#wheel').getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    return Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180 / Math.PI;
  }
  win.addEventListener('pointerdown', function (e) {
    drag = { a: angleOf(e), rot: rot, moved: 0, x: e.clientX, y: e.clientY, seg: e.target.closest('.seg') };
    win.setPointerCapture(e.pointerId);
    if (HAS_GSAP) gsap.killTweensOf(ring);
  });
  win.addEventListener('pointermove', function (e) {
    if (!drag) return;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
    if (drag.moved > 4) { setRot(drag.rot + (angleOf(e) - drag.a), false); highlight(indexAtTop(rot)); }
  });
  function endDrag() {
    if (!drag) return;
    var idx = drag.moved > 4 || !drag.seg ? indexAtTop(rot) : +drag.seg.dataset.i;
    drag = null;
    select(idx, true);
  }
  win.addEventListener('pointerup', endDrag);
  win.addEventListener('pointercancel', endDrag);
  win.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select((current + 1) % N_SEG, true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select((current - 1 + N_SEG) % N_SEG, true); }
  });

  // ---------- Project grid ----------
  var grid = $('#grid');
  var PLAY = '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M.5 .6C3.6 1.8 7 4 9.8 5.8 7.2 8.1 3.7 10.3 .3 11.7 .9 8 .1 4 .5 .6Z"/></svg>';
  var ARROW = '<svg class="go" viewBox="0 0 14 12" aria-hidden="true"><path d="M1 6.5C4 5.4 8 6.6 12.2 5.9M7.6 1.4C9 3.3 10.4 4.7 12.3 5.9 10.6 7.2 8.9 8.8 7.9 10.7"/></svg>';
  // Case studies show their screens (they float gently); films show a still and play on hover
  function mediaHTML(p) {
    if (p.screens) {
      return '<div class="media screens">' + p.screens.map(function (s, i) {
        return '<span class="phone p' + (i + 1) + '"><img src="' + s + '" alt="' + (i ? '' : p.title) + '" loading="lazy"></span>';
      }).join('');
    }
    return '<div class="media"><img src="' + p.still + '" alt="' + p.title + '" loading="lazy">' + (p.peek ? '<video muted loop playsinline preload="none"></video>' : '');
  }
  function cardHTML(p) {
    if (p.soon) {
      return '<div class="card soon"><div class="media"><span class="mono">[ in progress ]</span><span class="tag mono">' + catLabel(p.cat) + '</span></div>' +
             '<div class="meta"><h3>' + p.title + '</h3><span class="fmt mono">' + p.format + '</span></div>' +
             '<p class="line">' + p.line + '</p><div class="tools mono">' + p.tools.join(' · ') + '</div></div>';
    }
    return '<a class="card" href="' + (p.link || p.video) + '" data-id="' + p.id + '">' +
           mediaHTML(p) +
           '<span class="tag mono">' + catLabel(p.cat) + '</span><span class="play">' + (p.screens ? ARROW : PLAY) + '</span></div>' +
           '<div class="meta"><h3>' + p.title + '</h3><span class="fmt mono">' + p.format + '</span></div>' +
           '<p class="line">' + p.line + '</p><div class="tools mono">' + p.tools.join(' · ') + '</div></a>';
  }
  function renderGrid(list) {
    var draw = function () {
      grid.innerHTML = list.length ? list.map(cardHTML).join('') : '<p class="empty">Nothing here yet.</p>';
      if (AN.sit) AN.sit($('#work'));
      watch();
      if (HAS_GSAP && !REDUCED) gsap.fromTo(grid.children, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out', stagger: .08 });
    };
    if (HAS_GSAP && !REDUCED && grid.children.length) {
      gsap.to(grid.children, { y: -16, opacity: 0, duration: .2, ease: 'power2.in', stagger: .03, onComplete: draw });
    } else draw();
  }

  // the card's film plays silently: under the mouse on a computer, and on a phone or tablet while the card is in view
  var canHover = matchMedia('(hover: hover)').matches, net = navigator.connection || {}, SAVE = !!net.saveData;
  function byId(id) { return PROJECTS.filter(function (p) { return p.id === id; })[0]; }
  function peek(card, on) {
    var v = card.querySelector('.media video'); if (!v) return;                 // case study card: no film
    if (!on) { v.pause(); card.classList.remove('playing'); return; }
    if (!v.src) { v.muted = true; v.src = byId(card.dataset.id).peek; v.addEventListener('playing', function () { if (!v.paused) card.classList.add('playing'); }); }      // the still stays until the film really moves
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  grid.addEventListener('mouseover', function (e) {
    var card = e.target.closest('.card[data-id]');
    if (canHover && card && !card.contains(e.relatedTarget)) peek(card, true);
  });
  grid.addEventListener('mouseout', function (e) {
    var card = e.target.closest('.card[data-id]');
    if (canHover && card && !card.contains(e.relatedTarget)) peek(card, false);
  });
  var view = canHover || REDUCED || SAVE || !window.IntersectionObserver ? null : new IntersectionObserver(function (es) {
    es.forEach(function (e) { peek(e.target.closest('.card'), e.isIntersecting && !player.open); });
  }, { threshold: .7 });
  function watch() { if (!view) return; view.disconnect(); grid.querySelectorAll('.card[data-id] .media').forEach(function (m) { if (m.querySelector('video')) view.observe(m); }); }

  // click or tap: the film, and the story behind it
  var player = $('#player'), pv = $('#playerVideo'), lost = $('#playerLost');
  function part(name, text) {
    var d = document.createElement('div'), h = document.createElement('h4'), b; d.className = 'part'; h.textContent = name; d.appendChild(h);
    if (Array.isArray(text)) { b = document.createElement('ul'); text.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; b.appendChild(li); }); }
    else { b = document.createElement('p'); b.textContent = text; }
    d.appendChild(b); return d;
  }
  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.card[data-id]');
    if (!card) return;
    var p = byId(card.dataset.id);
    if (p.link) return;              // case studies open as their own page
    if (!player.showModal) return;   // a very old browser just opens the film
    e.preventDefault();
    var little = SAVE || matchMedia('(max-width: 860px)').matches, story = $('#playerStory');
    lost.hidden = true; pv.hidden = false; $('#playerLink').href = p.small;
    pv.poster = p.still; pv.src = little ? p.small : p.video;
    player.classList.toggle('tall', !!p.tall);
    $('#playerTitle').textContent = p.title; $('#playerTools').textContent = p.tools.join(' · ');
    $('#playerNote').textContent = p.note || ''; $('#playerNote').hidden = !p.note;
    story.textContent = '';
    [['What', p.what], ['Why', p.why], ['How', p.how]].forEach(function (s) { if (s[1]) story.appendChild(part(s[0], s[1])); });
    grid.querySelectorAll('.card[data-id]').forEach(function (c) { peek(c, false); });
    player.showModal(); $('#playerBox').scrollTop = 0;
    var pr = pv.play(); if (pr && pr.catch) pr.catch(function () {});
  });
  pv.addEventListener('error', function () { if (!pv.getAttribute('src')) return; if (pv.getAttribute('src') !== $('#playerLink').getAttribute('href')) { pv.src = $('#playerLink').getAttribute('href'); pv.play().catch(function () {}); } else lost.hidden = false; });      // try the light film before giving up
  function closePlayer() { if (player.open) player.close(); }
  $('#playerClose').addEventListener('click', closePlayer);
  player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
  player.addEventListener('close', function () { pv.pause(); pv.removeAttribute('src'); pv.load(); watch(); });

  // ---------- Start: featured first ----------
  select(0, false);
  if (HAS_GSAP && !REDUCED) gsap.fromTo(ring, { rotation: rot - 120 }, { rotation: rot, svgOrigin: '0 0', duration: 1.2, ease: 'back.out(1.2)' });   // wheel spins in
})();
