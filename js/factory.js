/*
 * Цех розлива: пошаговый конвейер. Каждый такт бутылки сдвигаются на одну позицию
 * и стоят под станциями. Порядок операций задаётся позициями станций и не может
 * нарушиться: ополаскивание → налив воды + газ → крышка → этикетка → упаковка.
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var svgRoot = document.querySelector('#pg-fac svg');
  if (!svgRoot) return;

  var PITCH = 120, X0 = 60, BELT_Y = 440;
  var MOVE = 0.85, DWELL = 1.75, CYCLE = MOVE + DWELL;
  var ST = { rinse: 2, fill: 4, cap: 6, label: 8, pack: 10 };
  var FIRST = -1, LAST = 10, N = LAST - FIRST + 1;
  var S = 150 / 2.907;          // px на единицу модели
  var LEVEL_MAX = 2.46 * S;     // уровень налива — до горлышка

  // силуэт из того же профиля, что и 3D-модель
  var prof = (window.PerrierBottle && window.PerrierBottle.GLASS_PROFILE) || [[0.53, 0], [0.53, 0.4], [0.46, 1.3], [0.33, 2.06], [0.19, 2.56], [0.186, 2.645]];
  var pts = prof.filter(function (p) { return p[0] > 0.05; });
  if (window.PerrierBottle && window.PerrierBottle.sampleProfile) pts = window.PerrierBottle.sampleProfile(pts, 4);
  var right = pts.map(function (p) { return (p[0] * S).toFixed(2) + ' ' + (-p[1] * S).toFixed(2); });
  var left = pts.slice().reverse().map(function (p) { return (-p[0] * S).toFixed(2) + ' ' + (-p[1] * S).toFixed(2); });
  var SHAPE = 'M' + right.join(' L') + ' L' + left.join(' L') + ' Z';
  document.getElementById('fbShapeClip').setAttribute('d', SHAPE);

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  var host = document.getElementById('fx-bottles');
  var capY = -2.907 * S, capH = (2.907 - 2.6) * S, capR = 0.224 * S;
  var labY = -1.83 * S, bandT = -1.93 * S, bandB = -1.664 * S, labR = 0.325 * S;
  var bottles = [];
  for (var i = 0; i < N; i++) {
    var g = el('g', {}, host);
    var shadow = el('ellipse', { cx: 0, cy: 2, rx: 26, ry: 4, fill: 'rgba(0,0,0,.35)' }, g);
    var body = el('g', { 'clip-path': 'url(#fbClip)' }, g);
    el('path', { d: SHAPE, fill: 'url(#fGlass)', opacity: '.62' }, body);
    var water = el('rect', { x: -30, width: 60, y: 0, height: 0, fill: '#0c5a22', opacity: '.55' }, body);
    var surf = el('rect', { x: -30, width: 60, y: 0, height: 2, fill: '#d8ffd6', opacity: '0' }, body);
    var bubs = el('g', { opacity: '0' }, body);
    for (var b = 0; b < 6; b++) el('circle', { class: 'fbub', cx: (-14 + b * 5.6).toFixed(1), cy: -8, r: (1 + (b % 3) * 0.5).toFixed(1), style: 'animation-delay:' + (-b * 0.37).toFixed(2) + 's' }, bubs);
    el('path', { d: SHAPE, fill: 'none', stroke: 'rgba(210,255,210,.45)', 'stroke-width': '1.2' }, g);
    el('path', { d: 'M-14 -12 C-17 -40 -16 -70 -10 -100', fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': '3', 'stroke-linecap': 'round' }, g);
    var label = el('g', { transform: 'scale(0 1)' }, g);
    el('rect', { x: -20, y: bandT, width: 40, height: bandB - bandT, fill: 'url(#fBand)', stroke: '#f7f5ee', 'stroke-width': '1' }, label);
    el('circle', { cx: 0, cy: labY, r: labR, fill: '#0a4426', stroke: '#f7f5ee', 'stroke-width': '2' }, label);
    el('text', { x: 0, y: labY + 3, 'font-size': '8.5', 'font-weight': '700', 'font-family': 'Cormorant Garamond, serif', fill: '#f7f5ee', 'text-anchor': 'middle' }, label).textContent = 'Perrier';
    var cap = el('rect', { x: -capR, y: capY, width: capR * 2, height: capH, rx: 2, fill: 'url(#fKnurl)', opacity: '0' }, g);
    bottles.push({ g: g, water: water, surf: surf, bubs: bubs, label: label, cap: cap, base: FIRST + i, shadow: shadow });
  }

  var belt = document.getElementById('fx-belt');
  var spray = document.getElementById('fx-spray');
  var noz = document.getElementById('fx-noz'), jet = document.getElementById('fx-jet');
  var head = document.getElementById('fx-head'), hcap = document.getElementById('fx-hcap');
  var roll1 = document.getElementById('fx-roll1'), roll2 = document.getElementById('fx-roll2');
  var countEl = document.getElementById('pg-faccount');
  var playBtn = document.getElementById('pg-facplay');

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var simT = 0, running = true, visible = false, last = 0, lastCycle = -1, poured = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render() {
    var cyc = Math.floor(simT / CYCLE), ct = simT - cyc * CYCLE;
    var moving = ct < MOVE;
    var mv = moving ? ease(ct / MOVE) : 1;
    var p = moving ? 0 : (ct - MOVE) / DWELL;

    if (cyc !== lastCycle) {
      // бутылка дошла до упаковки
      if (lastCycle >= 0) poured += Math.max(1, cyc - lastCycle);
      lastCycle = cyc;
      if (countEl) countEl.textContent = poured.toLocaleString('ru-RU');
    }

    for (var i = 0; i < bottles.length; i++) {
      var bt = bottles[i];
      var k = ((bt.base - FIRST + cyc) % N) + FIRST;           // позиция, к которой бутылка едет / на которой стоит
      var x = X0 + (k - 1) * PITCH + mv * PITCH;
      if (k === FIRST && moving) x = X0 + (FIRST - 1) * PITCH;  // новая бутылка ждёт за кадром
      var dw = !moving;
      // налив
      var lvl = k > ST.fill ? 1 : (k === ST.fill && dw ? seg(p, 0.18, 0.82) : 0);
      var h = lvl * LEVEL_MAX;
      bt.water.setAttribute('y', (-h).toFixed(1)); bt.water.setAttribute('height', h.toFixed(1));
      bt.surf.setAttribute('y', (-h - 1).toFixed(1)); bt.surf.setAttribute('opacity', lvl > 0.02 ? '.7' : '0');
      bt.bubs.setAttribute('opacity', lvl > 0.98 ? '1' : '0');
      // крышка
      var capped = k > ST.cap || (k === ST.cap && dw && p >= 0.36);
      bt.cap.setAttribute('opacity', capped ? '1' : '0');
      if (k === ST.cap && dw && p >= 0.36 && p < 0.7) bt.cap.setAttribute('x', (-capR + Math.sin(p * 60) * 0.8).toFixed(2));
      else bt.cap.setAttribute('x', (-capR).toFixed(2));
      // этикетка
      var lab = k > ST.label ? 1 : (k === ST.label && dw ? ease(seg(p, 0.2, 0.75)) : 0);
      bt.label.setAttribute('transform', 'scale(' + lab.toFixed(3) + ' 1)');
      bt.label.setAttribute('opacity', lab > 0 ? '1' : '0');
      // упаковка: опускаем в ящик
      var drop = k === ST.pack && dw ? ease(seg(p, 0.1, 0.6)) : 0;
      var op = k === ST.pack && dw ? 1 - seg(p, 0.35, 0.65) : (k === FIRST ? 0 : 1);
      bt.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (BELT_Y + drop * 70).toFixed(1) + ')');
      bt.g.setAttribute('opacity', op.toFixed(2));
      bt.shadow.setAttribute('opacity', drop > 0 ? '0' : '1');
    }

    // лента
    var shift = ((cyc * PITCH + mv * PITCH) % 24);
    belt.setAttribute('transform', 'translate(' + (-shift).toFixed(1) + ' 0)');
    // ополаскивание
    spray.setAttribute('opacity', !moving && p > 0.1 && p < 0.85 ? '1' : '0');
    // налив: опустить сопло → лить → поднять
    var nd = moving ? 0 : (p < 0.15 ? seg(p, 0, 0.15) : p < 0.85 ? 1 : 1 - seg(p, 0.85, 1));
    noz.setAttribute('transform', 'translate(0 ' + (nd * 54).toFixed(1) + ')');
    var pour = !moving && p >= 0.18 && p <= 0.82;
    if (pour) {
      var lvlNow = seg(p, 0.18, 0.82) * LEVEL_MAX;
      var jh = Math.max(0, (BELT_Y - lvlNow) - 300);
      jet.setAttribute('height', jh.toFixed(1));
      jet.setAttribute('transform', 'scale(1 1)');
    } else jet.setAttribute('transform', 'scale(1 0)');
    // крышка: опустить с колпачком → закрутить → поднять пустую голову
    var hd = moving ? 0 : (p < 0.3 ? ease(seg(p, 0, 0.3)) : p < 0.7 ? 1 : 1 - ease(seg(p, 0.7, 1)));
    head.setAttribute('transform', 'translate(0 ' + (hd * 46).toFixed(1) + ')');
    hcap.setAttribute('opacity', !moving && p >= 0.36 ? '0' : '1');
    // этикетировщик
    var ra = simT * (moving ? 40 : 260);
    roll1.setAttribute('transform', 'rotate(' + (ra % 360).toFixed(1) + ' 61 300)');
    roll2.setAttribute('transform', 'rotate(' + (-ra % 360).toFixed(1) + ' 61 372)');
  }

  function frame(now) {
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (running && visible) simT += dt * (reduce ? 0.5 : 1);
    if (visible) render();
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(svgRoot);
  } else visible = true;

  if (playBtn) playBtn.addEventListener('click', function () {
    running = !running;
    playBtn.setAttribute('aria-label', running ? 'Пауза' : 'Запустить линию');
    playBtn.innerHTML = running
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14"></rect><rect x="14" y="5" width="4" height="14"></rect></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5l12 7-12 7z"></path></svg>';
  });

  // подсветка станции при наведении на шаг
  var fac = document.getElementById('pg-fac');
  document.querySelectorAll('#pg-facsteps li').forEach(function (li) {
    li.addEventListener('mouseenter', function () { fac.setAttribute('data-hl', li.getAttribute('data-st')); });
    li.addEventListener('mouseleave', function () { fac.removeAttribute('data-hl'); });
  });

  // номера этапов — слева от подписи станции
  function placeNums() {
    svgRoot.querySelectorAll('.fnum').forEach(function (n) { n.remove(); });
    svgRoot.querySelectorAll('.fsign[data-n]').forEach(function (t) {
      var bb; try { bb = t.getBBox(); } catch (e) { return; }
      if (!bb.width) return;
      var g = el('g', { class: 'fnum', transform: 'translate(' + (bb.x - 16).toFixed(1) + ' ' + (bb.y + bb.height / 2).toFixed(1) + ')' }, t.parentNode);
      el('circle', { r: 12 }, g);
      el('text', { y: 4.5 }, g).textContent = t.getAttribute('data-n');
    });
  }
  placeNums();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeNums);

  render();
  requestAnimationFrame(frame);
})();
