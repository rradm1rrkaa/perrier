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
    if (!cv) return null;
    const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
    const ident = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
    const trans = (x, y, z) => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; };
    const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); };
    const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); };
    const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); };
    const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return new Float32Array([t / asp,0,0,0, 0,t,0,0, 0,0,(f + n) * nf,-1, 0,0,2 * f * n * nf,0]); };
    const sampleProfile = (pts, per) => {
      const out = []; const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
        for (let s = 0; s < per; s++) {
          const t = s / per, t2 = t * t, t3 = t2 * t;
          const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
          out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
        }
      }
      out.push(pts[pts.length - 1]); return out;
    };
    const lathe = (pts, seg) => {
      const pos = [], nor = [], uv = [], idx = []; const n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        let nr = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
        for (let j = 0; j <= seg; j++) { const ang = (j / seg) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang); pos.push(pts[i][0] * c, pts[i][1], pts[i][0] * s); nor.push(nr * c, ny, nr * s); uv.push(j / seg, pts[i][1]); }
      }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
      return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
    };
    const mkMesh = (g) => {
      const m = { count: g.idx.length };
      m.pos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.pos); gl.bufferData(gl.ARRAY_BUFFER, g.pos, gl.STATIC_DRAW);
      m.nor = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.nor); gl.bufferData(gl.ARRAY_BUFFER, g.nor, gl.STATIC_DRAW);
      m.uv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.bufferData(gl.ARRAY_BUFFER, g.uv, gl.STATIC_DRAW);
      m.idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.idx, gl.STATIC_DRAW);
      return m;
    };
    const glass = mkMesh(lathe(sampleProfile([[0,0],[0.30,0.0],[0.46,0.015],[0.55,0.06],[0.60,0.16],[0.62,0.35],[0.61,0.6],[0.57,0.9],[0.50,1.2],[0.42,1.5],[0.34,1.8],[0.28,2.05],[0.245,2.25],[0.235,2.4],[0.24,2.5],[0.255,2.52]], 10), 120));
    const cap = mkMesh(lathe(sampleProfile([[0.268,2.47],[0.281,2.5],[0.283,2.6],[0.283,2.78],[0.28,2.84],[0.262,2.868],[0.2,2.874],[0.0,2.876]], 6), 120));
    const VS = `
attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUV;
uniform mat4 uModel; uniform mat4 uVP; uniform mat3 uNM;
varying vec3 vW; varying vec3 vN; varying vec3 vObj; varying vec3 vNo; varying vec2 vUV;
void main(){ vec4 w = uModel*vec4(aPos,1.0); vW=w.xyz; vN=uNM*aNor; vObj=aPos; vNo=aNor; vUV=aUV; gl_Position=uVP*w; }`;
    const FS = `
precision highp float;
uniform vec3 uCam; uniform int uMode; uniform sampler2D uLabel; uniform mat3 uNM;
varying vec3 vW; varying vec3 vN; varying vec3 vObj; varying vec3 vNo; varying vec2 vUV;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 env(vec3 r){
  float a = exp(-pow((r.x-0.62)*6.0,2.0)) * smoothstep(-0.7,0.2,r.y);
  float b = exp(-pow((r.x+0.72)*8.0,2.0)) * 0.7 * smoothstep(-0.8,0.3,r.y);
  float top = smoothstep(0.55,1.0,r.y)*0.55;
  vec3 c = vec3(a+b+top);
  c += vec3(1.0,0.82,0.45)*exp(-pow((r.x+0.1)*2.5,2.0))*smoothstep(-0.1,-0.9,r.y)*0.35;
  return c;
}
vec4 drop(vec2 g, float dens){
  vec2 id = floor(g); vec2 f = fract(g);
  if (h1(id) > dens) return vec4(0.0);
  vec2 c = 0.25 + 0.5*vec2(h1(id+3.7), h1(id+9.1));
  float rad = 0.16 + 0.30*h1(id+5.3);
  vec2 d = (f-c)/rad; float l = dot(d,d);
  if (l > 1.0) return vec4(0.0);
  return vec4(d, l, 1.0);
}
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); float fd = dot(N,V);
  if (uMode == 0) { if (fd > 0.0) discard; N = -N; } else { if (fd < 0.0) discard; }
  vec3 L1 = normalize(vec3(0.6,0.7,0.8)); vec3 L2 = normalize(vec3(-0.8,0.3,0.4));
  float ndv = clamp(dot(N,V),0.0,1.0); vec3 R = reflect(-V,N);
  if (uMode == 2) {
    float side = 1.0 - smoothstep(0.4,0.7,abs(vNo.y));
    float ang = vUV.x*6.2831853;
    vec3 T = uNM*vec3(-sin(ang),0.0,cos(ang));
    float rid = sin(vUV.x*6.2831853*90.0);
    vec3 Nc = normalize(N + T*rid*0.28*side); vec3 Rc = reflect(-V,Nc);
    vec3 gold = vec3(0.86,0.66,0.27);
    float dif = max(dot(Nc,L1),0.0)*0.6 + max(dot(Nc,L2),0.0)*0.25;
    vec3 col = gold*(0.12+dif*0.55) + env(Rc)*gold*1.5;
    col += vec3(1.0,0.93,0.7)*(pow(max(dot(Rc,L1),0.0),60.0)*1.4 + pow(max(dot(Rc,L2),0.0),40.0)*0.5);
    col *= 0.85 + 0.15*rid*side;
    gl_FragColor = vec4(col,1.0); return;
  }
  float fres = 0.04 + 0.96*pow(1.0-ndv,4.0);
  vec3 deep = vec3(0.01,0.13,0.045); vec3 mid = vec3(0.07,0.50,0.16);
  vec3 col; float alpha;
  if (uMode == 0) { col = mix(deep, mid*0.7, pow(ndv,2.0)) + env(R)*0.08; alpha = 0.55; }
  else {
    vec3 trans = mix(deep, mid, pow(ndv,1.4)) + vec3(0.4,0.95,0.45)*0.22*pow(ndv,8.0);
    vec3 refl = env(R);
    float spec = pow(max(dot(R,L1),0.0),140.0)*1.6 + pow(max(dot(R,L2),0.0),90.0)*0.6;
    col = trans + refl*(0.22+fres*1.1)*vec3(0.92,1.0,0.94) + spec;
    alpha = 0.72 + fres*0.25;
    float lv = (vObj.y - 1.30) / 0.78;
    if (lv > 0.0 && lv < 1.0) {
      vec4 Lb = texture2D(uLabel, vec2(1.0 - vUV.x, 1.0 - lv));
      float dif = 0.5 + 0.5*max(dot(N,L1),0.0);
      col = mix(col, Lb.rgb*dif + refl*0.10 + spec*0.35, Lb.a);
      alpha = mix(alpha, 1.0, Lb.a);
    }
    vec4 d1 = drop(vec2(vUV.x*150.0, vObj.y*44.0), 0.55);
    vec4 d2 = drop(vec2(vUV.x*62.0 + 0.5, vObj.y*19.0 + 0.3), 0.22);
    vec4 d = d2.w > 0.0 ? d2 : d1;
    float nf = 1.0 - smoothstep(2.15,2.45,vObj.y);
    if (d.w > 0.0 && nf > 0.01) {
      float ang = vUV.x*6.2831853;
      vec3 T = uNM*vec3(-sin(ang),0.0,cos(ang)); vec3 B = uNM*vec3(0.0,1.0,0.0);
      vec3 Nd = normalize(N*sqrt(max(1.0-d.z,0.0)) + T*d.x*0.85 + B*d.y*0.85);
      vec3 Rd = reflect(-V,Nd);
      float rim = smoothstep(0.55,1.0,d.z);
      vec3 dc = col*mix(1.15,0.5,rim) + env(Rd)*0.55 + vec3(1.0)*pow(max(dot(Rd,L1),0.0),50.0)*2.2;
      col = mix(col, dc, nf); alpha = mix(alpha, min(1.0,alpha+0.15), nf);
    }
  }
  gl_FragColor = vec4(col*alpha, alpha);
}`;
    const BVS = `
attribute vec4 aSeed;
uniform mat4 uModel; uniform mat4 uVP; uniform float uTime; uniform float uPx;
varying float vA;
void main(){
  float y = 0.12 + mod(aSeed.w + uTime*(0.12+aSeed.z*0.22), 2.0);
  float rmax = mix(0.5, 0.17, smoothstep(0.7, 2.15, y));
  float ang = aSeed.x + sin(uTime*1.5 + aSeed.w*9.0)*0.15;
  vec4 c = uVP*(uModel*vec4(cos(ang)*rmax*aSeed.y, y, sin(ang)*rmax*aSeed.y, 1.0));
  gl_Position = c; gl_PointSize = uPx*(0.5+aSeed.z)/c.w;
  vA = smoothstep(0.12,0.3,y)*(1.0-smoothstep(1.9,2.1,y));
}`;
    const BFS = `
precision mediump float;
varying float vA;
void main(){
  vec2 q = gl_PointCoord-0.5; float d = length(q)*2.0;
  if (d > 1.0) discard;
  float ring = smoothstep(1.0,0.82,d)*(0.25+0.75*smoothstep(0.45,0.95,d));
  float hl = smoothstep(0.35,0.0,length(q-vec2(-0.15,-0.15)));
  float a = (ring*0.6 + hl*0.7)*vA;
  gl_FragColor = vec4(vec3(0.85,1.0,0.88)*a, a);
}`;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const program = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); return p; };
    const P = program(VS, FS), BP = program(BVS, BFS);
    const loc = {}; ['aPos','aNor','aUV'].forEach((k) => { loc[k] = gl.getAttribLocation(P, k); });
    ['uModel','uVP','uNM','uCam','uMode','uLabel'].forEach((k) => { loc[k] = gl.getUniformLocation(P, k); });
    const bloc = { aSeed: gl.getAttribLocation(BP, 'aSeed') };
    ['uModel','uVP','uTime','uPx'].forEach((k) => { bloc[k] = gl.getUniformLocation(BP, k); });
    const NB = 170, seeds = new Float32Array(NB * 4);
    for (let i = 0; i < NB; i++) { seeds[i * 4] = Math.random() * 6.283; seeds[i * 4 + 1] = Math.sqrt(Math.random()) * 0.9; seeds[i * 4 + 2] = Math.random(); seeds[i * 4 + 3] = Math.random() * 2.0; }
    const bbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bbuf); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const tex = gl.createTexture();
    const drawLabel = () => {
      const c = document.createElement('canvas'); c.width = 2048; c.height = 512;
      const x = c.getContext('2d'); const cx = 1536, cy = 256, sx = 1.29;
      const g = x.createLinearGradient(0, 196, 0, 316); g.addColorStop(0, '#f6dc7c'); g.addColorStop(0.5, '#e3b83a'); g.addColorStop(1, '#b98a1e');
      x.fillStyle = g; x.beginPath(); x.moveTo(cx - 640, 200); x.lineTo(cx + 640, 200); x.lineTo(cx + 600, 312); x.lineTo(cx - 600, 312); x.closePath(); x.fill();
      x.fillStyle = '#f6efdc'; x.fillRect(cx - 640, 194, 1280, 6); x.fillRect(cx - 600, 312, 1200, 6);
      x.save(); x.translate(cx, cy); x.scale(sx, 1);
      x.beginPath(); x.arc(0, 0, 232, 0, Math.PI * 2); x.fillStyle = '#f6efdc'; x.fill();
      const rg = x.createRadialGradient(-60, -80, 20, 0, 0, 224); rg.addColorStop(0, '#16703a'); rg.addColorStop(1, '#073a1b');
      x.beginPath(); x.arc(0, 0, 220, 0, Math.PI * 2); x.fillStyle = rg; x.fill();
      x.textAlign = 'center'; x.fillStyle = '#f6efdc';
      x.font = '700 34px Manrope, Arial, sans-serif'; x.fillText('S O U R C E', 0, -96);
      x.font = '700 128px "Cormorant Garamond", Georgia, serif'; x.fillText('Perrier', 0, 28);
      x.font = '600 30px Manrope, Arial, sans-serif'; x.fillText('VERGÈZE · FRANCE', 0, 92);
      x.font = 'italic 600 40px "Cormorant Garamond", Georgia, serif'; x.fillStyle = '#f2d98c'; x.fillText('1863', 0, 146);
      x.restore();
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    drawLabel();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (this.alive) drawLabel(); });
    const bindMesh = (m) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.pos); gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.nor); gl.enableVertexAttribArray(loc.aNor); gl.vertexAttribPointer(loc.aNor, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.enableVertexAttribArray(loc.aUV); gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
    };
    const draw = (t, rot, tilt, lean, bob, camZ) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const model = mul(trans(0, bob, 0), mul(rotZ(lean), mul(rotX(tilt), mul(rotY(rot), trans(0, -1.44, 0)))));
      const nm = new Float32Array([model[0], model[1], model[2], model[4], model[5], model[6], model[8], model[9], model[10]]);
      const vp = mul(persp(0.5, w / h, 0.1, 50), trans(0, 0, -camZ));
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P);
      gl.uniformMatrix4fv(loc.uModel, false, model); gl.uniformMatrix4fv(loc.uVP, false, vp); gl.uniformMatrix3fv(loc.uNM, false, nm);
      gl.uniform3f(loc.uCam, 0, 0, camZ);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc.uLabel, 0);
      bindMesh(glass); gl.uniform1i(loc.uMode, 0); gl.drawElements(gl.TRIANGLES, glass.count, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(loc.aNor); gl.disableVertexAttribArray(loc.aUV);
      gl.useProgram(BP);
      gl.uniformMatrix4fv(bloc.uModel, false, model); gl.uniformMatrix4fv(bloc.uVP, false, vp);
      gl.uniform1f(bloc.uTime, t); gl.uniform1f(bloc.uPx, h * 0.11);
      gl.bindBuffer(gl.ARRAY_BUFFER, bbuf); gl.enableVertexAttribArray(bloc.aSeed); gl.vertexAttribPointer(bloc.aSeed, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, NB); gl.disableVertexAttribArray(bloc.aSeed);
      gl.useProgram(P);
      bindMesh(glass); gl.uniform1i(loc.uMode, 1); gl.drawElements(gl.TRIANGLES, glass.count, gl.UNSIGNED_SHORT, 0);
      bindMesh(cap); gl.uniform1i(loc.uMode, 2); gl.drawElements(gl.TRIANGLES, cap.count, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(loc.aNor); gl.disableVertexAttribArray(loc.aUV);
    };
    return { cv, draw };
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
