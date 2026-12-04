class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(p) { Object.assign(this.state, p); if (this.update) this.update(); }
}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: 'demo', el: 0, src: 0 };
    this.EL = [
      { sym: 'Ca', name: 'Кальций', ion: 'Ca²⁺', val: '150', z: 20, mass: '40,078', cat: 'metal', role: 'Главный катион Perrier. Нужен костям, зубам и мышцам.', note: 'По французским правилам вода называется «кальциевой», если кальция больше 150 мг/л — Perrier прямо на пороге.' },
      { sym: 'C', name: 'Углерод', ion: 'HCO₃⁻', val: '420', z: 6, mass: '12,011', cat: 'non', role: 'Гидрокарбонаты — самый крупный компонент. Смягчают кислотность и дают округлый вкус.', note: 'Появляются, когда вулканический CO₂ растворяется в воде.' },
      { sym: 'S', name: 'Сера', ion: 'SO₄²⁻', val: '25,3', z: 16, mass: '32,06', cat: 'non', role: 'Сульфаты участвуют в пищеварении. В Perrier их немного.', note: 'Сульфатной вода считается, если сульфатов больше 200 мг/л.' },
      { sym: 'Cl', name: 'Хлор', ion: 'Cl⁻', val: '19,5', z: 17, mass: '35,45', cat: 'non', role: 'Хлориды вместе с натрием держат водно-солевой баланс.', note: 'Хлоридной вода считается от 200 мг/л — здесь в десять раз меньше.' },
      { sym: 'Na', name: 'Натрий', ion: 'Na⁺', val: '9,6', z: 11, mass: '22,990', cat: 'metal', role: 'Натрия мало, поэтому Perrier подходит тем, кто следит за солью.', note: 'Для сравнения: «натриевой» вода становится от 200 мг/л.' },
      { sym: 'N', name: 'Азот', ion: 'NO₃⁻', val: '7,3', z: 7, mass: '14,007', cat: 'non', role: 'Нитраты — природный показатель чистоты источника.', note: 'Предел стандарта Codex для минеральной воды — 50 мг/л.' },
      { sym: 'Mg', name: 'Магний', ion: 'Mg²⁺', val: '3,9', z: 12, mass: '24,305', cat: 'metal', role: 'Магний важен для мышц и нервной системы. В Perrier его немного.', note: 'Магниевой вода считается от 50 мг/л.' },
      { sym: 'Si', name: 'Кремний', ion: 'SiO₂', val: '≈12', z: 14, mass: '28,085', cat: 'semi', role: 'Кремнезём вымывается из горных пород, через которые проходит вода.', note: 'На этикетке не указан; значение из независимого анализа FineWaters.' },
      { sym: 'K', name: 'Калий', ion: 'K⁺', val: '<1', z: 19, mass: '39,098', cat: 'metal', role: 'Калий нужен сердцу и мышцам. В Perrier — следовые количества.', note: 'На этикетке: менее 1 мг/л.' }
    ];
    this.SRC = [
      { t: 'Дождь над холмами', x: 'Осадки падают на холмы между Нимом и Монпелье и уходят в трещиноватый известняк.' },
      { t: 'Фильтрация известняком', x: 'Проходя сквозь породу, вода набирает кальций и гидрокарбонаты и очищается.' },
      { t: 'Встреча с вулканическим газом', x: 'Из глубины поднимается CO₂ вулканического происхождения и насыщает воду естественными пузырьками.' },
      { t: 'Скважины', x: 'Воду и газ поднимают раздельно. Точные места скважин держат в секрете, чтобы источник не загрязнили.' },
      { t: 'Завод в Вержезе', x: 'Воду очищают, а при розливе возвращают газ из того же источника — столько же, сколько было в природе.' }
    ];
  }

  renderVals() {
    const t = this.state.tab, ei = this.state.el, si = this.state.src;
    const act = this.EL[ei];
    const cells = this.EL.map((e, i) => ({
      sym: e.sym, name: e.name, ion: e.ion, val: e.val, z: e.z, mass: e.mass,
      cls: 'cell ' + e.cat + (i === ei ? ' on' : ''),
      label: e.name + ', ' + e.val + ' миллиграммов на литр',
      pick: () => this.pickEl(i)
    }));
    const hs = (i) => (i === si ? 'hot on' : 'hot');
    const s = this.SRC[si];
    return {
      cells, act, actIndex: ei + 1,
      prevEl: () => this.pickEl((ei + this.EL.length - 1) % this.EL.length),
      nextEl: () => this.pickEl((ei + 1) % this.EL.length),
      isDemo: t === 'demo', isPsy: t === 'psy', isGeo: t === 'geo',
      selDemo: t === 'demo' ? 'true' : 'false', selPsy: t === 'psy' ? 'true' : 'false', selGeo: t === 'geo' ? 'true' : 'false',
      tabDemoCls: t === 'demo' ? 'tab on' : 'tab', tabPsyCls: t === 'psy' ? 'tab on' : 'tab', tabGeoCls: t === 'geo' ? 'tab on' : 'tab',
      showDemo: () => this.setState({ tab: 'demo' }), showPsy: () => this.setState({ tab: 'psy' }), showGeo: () => this.setState({ tab: 'geo' }),
      hs0: hs(0), hs1: hs(1), hs2: hs(2), hs3: hs(3), hs4: hs(4),
      src0: () => this.setState({ src: 0 }), src1: () => this.setState({ src: 1 }), src2: () => this.setState({ src: 2 }), src3: () => this.setState({ src: 3 }), src4: () => this.setState({ src: 4 }),
      srcNum: si + 1, srcTitle: s.t, srcText: s.x,
      histPrev: () => this.histMove(-1), histNext: () => this.histMove(1)
    };
  }

  pickEl(i) {
    if (this.ring) {
      const step = 360 / this.EL.length;
      const cur = this.ring.ang;
      let tgt = -i * step;
      tgt += Math.round((cur - tgt) / 360) * 360;
      this.ring.target = tgt;
      this.ring.last = performance.now();
    }
    this.setState({ el: i });
  }

  histMove(dir) {
    const tr = document.getElementById('pg-hist');
    if (!tr) return;
    const card = tr.querySelector('.pc');
    const w = card ? card.getBoundingClientRect().width + 28 : 360;
    tr.scrollBy({ left: dir * w, behavior: 'smooth' });
  }

  componentDidMount() {
    this.alive = true;
    this.boot();
  }

  componentWillUnmount() {
    this.alive = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.io) this.io.disconnect();
    if (this.tb) clearTimeout(this.tb);
  }

  boot() {
    if (!this.alive) return;
    const c1 = document.getElementById('pg-bottle');
    const ringEl = document.getElementById('pg-ring');
    if (!c1 || !ringEl || !ringEl.querySelector('.cell')) { this.tb = setTimeout(() => this.boot(), 150); return; }
    this.initReveal();
    this.b1 = this.makeBottle(c1);
    this.b2 = this.makeBottle(document.getElementById('pg-bottle2'));
    this.plx = Array.prototype.slice.call(document.querySelectorAll('.pg .plx'));
    this.initHero(c1);
    this.initRing();
    this.initHist();
    const t0 = performance.now();
    const loop = (now) => {
      if (!this.alive) return;
      const t = (now - t0) / 1000;
      this.tick(t, now);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  initReveal() {
    const els = document.querySelectorAll('.pg .rv');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    this.io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); this.io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    els.forEach((e) => this.io.observe(e));
  }

  initHero(cv) {
    const h = this.hero = { spin: 0, vel: 0, tilt: 0, drag: false, lx: 0, ly: 0 };
    cv.addEventListener('pointerdown', (e) => { h.drag = true; h.lx = e.clientX; h.ly = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', (e) => {
      if (!h.drag) return;
      const dx = e.clientX - h.lx, dy = e.clientY - h.ly; h.lx = e.clientX; h.ly = e.clientY;
      h.vel = dx * 0.012; h.spin += h.vel; h.tilt = Math.max(-0.5, Math.min(0.5, h.tilt + dy * 0.004));
    });
    const up = () => { h.drag = false; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }

  initRing() {
    const scene = document.getElementById('pg-scene');
    const r = this.ring = { ang: 0, target: 0, drag: false, lx: 0, last: performance.now(), lastAuto: performance.now(), moved: 0 };
    scene.addEventListener('pointerdown', (e) => { r.drag = true; r.lx = e.clientX; r.moved = 0; r.last = performance.now(); });
    window.addEventListener('pointermove', (e) => {
      if (!r.drag) return;
      const dx = e.clientX - r.lx; r.lx = e.clientX; r.moved += Math.abs(dx);
      r.ang += dx * 0.28; r.target = r.ang; r.last = performance.now();
    });
    window.addEventListener('pointerup', () => {
      if (!r.drag) return;
      r.drag = false;
      const step = 360 / this.EL.length;
      if (r.moved > 4) { r.target = Math.round(r.ang / step) * step; }
      r.last = performance.now();
    });
  }

  initHist() {
    const tr = document.getElementById('pg-hist');
    if (!tr) return;
    let down = false, sx = 0, sl = 0;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = tr.scrollLeft; });
    window.addEventListener('pointermove', (e) => { if (!down) return; tr.scrollLeft = sl - (e.clientX - sx); });
    window.addEventListener('pointerup', () => { down = false; });
  }

  tick(t, now) {
    const vh = window.innerHeight || 900;
    const vis = (el) => { const b = el.getBoundingClientRect(); return b.bottom > -100 && b.top < vh + 100; };
    // parallax
    for (let i = 0; i < this.plx.length; i++) {
      const el = this.plx[i];
      const svg = el.ownerSVGElement; if (!svg) continue;
      const b = svg.getBoundingClientRect();
      if (b.bottom < -200 || b.top > vh + 200) continue;
      const sp = parseFloat(el.getAttribute('data-speed')) || 0;
      const off = (b.top + b.height / 2 - vh / 2) * sp * 0.5;
      el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
    }
    // hero bottle
    const h = this.hero;
    if (this.b1 && vis(this.b1.cv)) {
      if (!h.drag) { h.vel *= 0.95; h.spin += h.vel; h.tilt *= 0.96; }
      const sc = Math.max(0, -this.b1.cv.getBoundingClientRect().top) / 600;
      this.b1.draw(t, t * 0.45 + h.spin + sc * 2.5 - 0.9, 0.1 + Math.sin(t * 0.7) * 0.04 + h.tilt, Math.sin(t * 0.5) * 0.05, Math.sin(t * 1.1) * 0.05, 7.0);
    }
    // ring
    const r = this.ring, ringEl = document.getElementById('pg-ring');
    if (r && ringEl && vis(ringEl.parentNode.parentNode)) {
      const N = this.EL.length, step = 360 / N;
      if (!r.drag) {
        if (now - r.last > 4200 && now - r.lastAuto > 3600) { r.target -= step; r.lastAuto = now; }
        r.ang += (r.target - r.ang) * 0.07;
      }
      const cells = ringEl.querySelectorAll('.cell');
      const sw = ringEl.parentNode.getBoundingClientRect().width;
      const R = Math.max(220, Math.min(470, sw * 0.36));
      for (let i = 0; i < cells.length; i++) {
        const a = i * step + r.ang;
        const rad = a * Math.PI / 180, z = Math.cos(rad);
        const s = 0.78 + 0.22 * (z + 1) / 2;
        cells[i].style.transform = 'rotateY(' + a.toFixed(2) + 'deg) translateZ(' + R.toFixed(0) + 'px) rotateY(' + (-a).toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
        cells[i].style.opacity = (0.35 + 0.65 * (z + 1) / 2).toFixed(3);
      }
      let idx = Math.round(-(r.drag ? r.ang : r.target) / step) % N; if (idx < 0) idx += N;
      if (idx !== this.state.el && !r.drag) this.setState({ el: idx });
      if (this.b2) this.b2.draw(t, -r.ang * Math.PI / 180 + 0.0, 0.05 + Math.sin(t * 0.6) * 0.03, 0, Math.sin(t * 1.1) * 0.04, 6.6);
    }
    // history coverflow
    const tr = document.getElementById('pg-hist');
    if (tr && vis(tr)) {
      const tb = tr.getBoundingClientRect(), cx = tb.left + tb.width / 2;
      const pcs = tr.querySelectorAll('.pc');
      for (let i = 0; i < pcs.length; i++) {
        const b = pcs[i].getBoundingClientRect();
        let d = (b.left + b.width / 2 - cx) / (tb.width / 2);
        d = Math.max(-1.4, Math.min(1.4, d));
        pcs[i].style.transform = 'rotateY(' + (-d * 16).toFixed(2) + 'deg) translateZ(' + (-Math.abs(d) * 60).toFixed(1) + 'px) translateY(' + (Math.abs(d) * 18).toFixed(1) + 'px)';
      }
      const bar = document.getElementById('pg-hbar');
      if (bar) {
        const max = Math.max(1, tr.scrollWidth - tr.clientWidth);
        bar.style.width = (10 + 90 * tr.scrollLeft / max).toFixed(1) + '%';
      }
    }
  }

  makeBottle(cv) {
    return window.PerrierBottle ? window.PerrierBottle.create(cv) : null;
  }
}

(function () {
  var app = new Component({});
  var ring = document.getElementById('pg-ring');
  app.EL.forEach(function (e, i) {
    var b = document.createElement('button');
    b.className = 'cell ' + e.cat + (i === 0 ? ' on' : '');
    b.setAttribute('aria-label', e.name + ', ' + e.val + ' миллиграммов на литр');
    b.innerHTML = '<span class="z">' + e.z + '</span><span class="ion">' + e.ion + '</span><b class="sym">' + e.sym + '</b><span class="nm">' + e.name + '</span><span class="ms">' + e.mass + '</span><span class="mg">' + e.val + ' <small>мг/л</small></span>';
    b.addEventListener('click', function () { app.pickEl(i); });
    ring.appendChild(b);
  });
  app.update = function () {
    var st = this.state, N = this.EL.length, a = this.EL[st.el];
    var cells = ring.querySelectorAll('.cell');
    for (var i = 0; i < cells.length; i++) cells[i].className = 'cell ' + this.EL[i].cat + (i === st.el ? ' on' : '');
    document.getElementById('pg-a-sym').textContent = a.sym;
    document.getElementById('pg-a-name').textContent = a.name + ' · ' + a.ion;
    document.getElementById('pg-a-val').textContent = a.val;
    document.getElementById('pg-a-role').textContent = a.role;
    document.getElementById('pg-a-note').textContent = a.note;
    document.getElementById('pg-a-idx').textContent = st.el + 1;
    document.querySelectorAll('.tab').forEach(function (t) { var on = t.getAttribute('data-tab') === st.tab; t.className = on ? 'tab on' : 'tab'; t.setAttribute('aria-selected', on ? 'true' : 'false'); });
    document.querySelectorAll('.segpanel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== st.tab; });
    document.querySelectorAll('.hot').forEach(function (h) { h.className = +h.getAttribute('data-src') === st.src ? 'hot on' : 'hot'; });
    var s = this.SRC[st.src];
    if (this._src !== st.src) {
      this._src = st.src;
      document.getElementById('pg-s-num').textContent = st.src + 1;
      document.getElementById('pg-s-title').textContent = s.t;
      document.getElementById('pg-s-text').textContent = s.x;
      var pnl = document.getElementById('pg-srcpanel'); pnl.classList.remove('srcpanel'); void pnl.offsetWidth; pnl.classList.add('srcpanel');
    }
  };
  document.getElementById('pg-prev').addEventListener('click', function () { app.pickEl((app.state.el + app.EL.length - 1) % app.EL.length); });
  document.getElementById('pg-next').addEventListener('click', function () { app.pickEl((app.state.el + 1) % app.EL.length); });
  document.getElementById('pg-hprev').addEventListener('click', function () { app.histMove(-1); });
  document.getElementById('pg-hnext').addEventListener('click', function () { app.histMove(1); });
  document.querySelectorAll('.hot').forEach(function (h) { h.addEventListener('click', function () { app.setState({ src: +h.getAttribute('data-src') }); }); });
  document.querySelectorAll('.tab').forEach(function (t) { t.addEventListener('click', function () { app.setState({ tab: t.getAttribute('data-tab') }); }); });
  app.update();
  app.componentDidMount();
})();
