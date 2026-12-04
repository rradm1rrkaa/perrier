/*
 * Perrier 330 мл — процедурная WebGL-модель бутылки.
 * Профиль снят с пропорций реальной бутылки «булава»: широкое дно,
 * плавное сужение к горлышку, золотая крышка с накаткой, этикетка-медальон
 * на жёлтой ленте, тиснёная монограмма у дна, конденсат и пузырьки внутри.
 */
(function (global) {
  'use strict';

  // y — высота, r — радиус (единицы модели). Основание в y = 0.
  var GLASS_PROFILE = [
    [0.0, 0.035], [0.18, 0.03], [0.34, 0.0], [0.44, 0.012], [0.50, 0.05], [0.525, 0.12], [0.532, 0.25],
    [0.530, 0.42], [0.518, 0.68], [0.494, 0.98], [0.458, 1.30], [0.415, 1.60], [0.375, 1.84],
    [0.330, 2.06], [0.272, 2.30], [0.222, 2.46], [0.192, 2.56], [0.184, 2.61], [0.186, 2.645]
  ];
  var CAP_PROFILE = [
    [0.180, 2.60], [0.212, 2.605], [0.222, 2.625], [0.223, 2.69], [0.216, 2.705], [0.224, 2.72],
    [0.224, 2.855], [0.218, 2.882], [0.203, 2.898], [0.11, 2.905], [0.0, 2.907]
  ];
  var LABEL_Y = 1.83;      // центр медальона
  var LABEL_H = 0.72;      // высота области текстуры
  var LABEL_W = 2.0;       // ширина области текстуры (по дуге)
  var CENTER_Y = 1.45;

  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s;
    }
    return o;
  }
  function ident() { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function trans(x, y, z) { var m = ident(); m[12] = x; m[13] = y; m[14] = z; return m; }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function rotZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function persp(fov, asp, n, f) {
    var t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]);
  }

  // Catmull-Rom по точкам профиля
  function sampleProfile(pts, per) {
    var out = [];
    function P(i) { return pts[Math.max(0, Math.min(pts.length - 1, i))]; }
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (var s = 0; s < per; s++) {
        var t = s / per, t2 = t * t, t3 = t2 * t;
        var f = function (a, b, c, d) { return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3); };
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function lathe(pts, seg) {
    var pos = [], nor = [], uv = [], idx = [], n = pts.length;
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      var nr = b[1] - a[1], ny = -(b[0] - a[0]);
      var l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (var j = 0; j <= seg; j++) {
        var ang = (j / seg) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
        pos.push(pts[i][0] * c, pts[i][1], pts[i][0] * s);
        nor.push(nr * c, ny, nr * s);
        uv.push(j / seg, pts[i][1]);
      }
    }
    for (i = 0; i < n - 1; i++) for (j = 0; j < seg; j++) {
      var q = i * (seg + 1) + j, w = q + seg + 1;
      idx.push(q, w, q + 1, w, w + 1, q + 1);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), idx: new Uint16Array(idx) };
  }

  var VS = [
    'attribute vec3 aPos; attribute vec3 aNor; attribute vec2 aUV;',
    'uniform mat4 uModel; uniform mat4 uVP; uniform mat3 uNM;',
    'varying vec3 vW; varying vec3 vN; varying vec3 vObj; varying vec3 vNo; varying vec2 vUV;',
    'void main(){ vec4 w = uModel*vec4(aPos,1.0); vW=w.xyz; vN=uNM*aNor; vObj=aPos; vNo=aNor; vUV=aUV; gl_Position=uVP*w; }'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'uniform vec3 uCam; uniform int uMode; uniform sampler2D uLabel; uniform sampler2D uEmb; uniform mat3 uNM;',
    'uniform float uLabelY; uniform float uLabelH; uniform float uLabelW;',
    'varying vec3 vW; varying vec3 vN; varying vec3 vObj; varying vec3 vNo; varying vec2 vUV;',
    'float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }',
    // студийное окружение: два вертикальных софтбокса, верхний свет, тёплый пол
    'vec3 env(vec3 r){',
    '  float a = exp(-pow((r.x-0.58)*5.0,2.0)) * smoothstep(-0.6,0.25,r.y);',
    '  float b = exp(-pow((r.x+0.70)*7.0,2.0)) * 0.75 * smoothstep(-0.7,0.3,r.y);',
    '  float top = smoothstep(0.6,1.0,r.y)*0.5;',
    '  vec3 c = vec3(a+b+top);',
    '  c += vec3(1.0,0.84,0.5)*exp(-pow((r.x+0.1)*2.5,2.0))*(1.0-smoothstep(-0.9,-0.1,r.y))*0.3;',
    '  return c;',
    '}',
    // капли конденсата: x,y — смещение от центра, z — квадрат радиуса
    'vec4 drop(vec2 g, float dens, float rmin, float rvar){',
    '  vec2 id = floor(g); vec2 f = fract(g);',
    '  if (h1(id) > dens) return vec4(0.0);',
    '  vec2 c = 0.3 + 0.4*vec2(h1(id+3.7), h1(id+9.1));',
    '  float rad = rmin + rvar*h1(id+5.3);',
    '  vec2 d = (f-c)/vec2(rad, rad*1.12);',
    '  float l = dot(d,d);',
    '  if (l > 1.0) return vec4(0.0);',
    '  return vec4(d, l, 1.0);',
    '}',
    'void main(){',
    '  vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); float fd = dot(N,V);',
    '  if (uMode == 0) { if (fd > 0.0) discard; N = -N; } else { if (fd < 0.0) discard; }',
    '  vec3 L1 = normalize(vec3(0.6,0.7,0.8)); vec3 L2 = normalize(vec3(-0.8,0.3,0.4));',
    '  float ang = vUV.x*6.2831853;',
    '  vec3 T = normalize(uNM*vec3(-sin(ang),0.0,cos(ang)));',
    '  vec3 B = normalize(uNM*vec3(0.0,1.0,0.0));',
    // ---------- крышка ----------
    '  if (uMode == 2) {',
    '    float side = 1.0 - smoothstep(0.35,0.75,abs(vNo.y));',
    '    float knurl = smoothstep(2.715,2.73,vObj.y) * (1.0 - smoothstep(2.85,2.865,vObj.y));',
    '    float rid = sin(vUV.x*6.2831853*84.0) * smoothstep(0.12,0.45,abs(dot(N,V)));',
    '    vec3 Nc = normalize(N + T*rid*0.32*side*knurl);',
    '    float topf = smoothstep(0.6,0.9,vNo.y);',
    '    float ring = sin(length(vObj.xz)*160.0)*0.06*topf;',
    '    Nc = normalize(Nc + vec3(ring));',
    '    vec3 Rc = reflect(-V,Nc);',
    '    vec3 gold = vec3(0.84,0.64,0.26);',
    '    float dif = max(dot(Nc,L1),0.0)*0.6 + max(dot(Nc,L2),0.0)*0.25;',
    '    vec3 col = gold*(0.14+dif*0.5) + env(Rc)*gold*1.55;',
    '    col += vec3(1.0,0.93,0.72)*(pow(max(dot(Rc,L1),0.0),70.0)*1.3 + pow(max(dot(Rc,L2),0.0),40.0)*0.45);',
    '    col *= 0.86 + 0.14*rid*side*knurl;',
    '    col *= 1.0 - 0.35*(1.0-knurl)*side*smoothstep(2.70,2.712,vObj.y)*(1.0-smoothstep(2.712,2.725,vObj.y));',
    '    gl_FragColor = vec4(col,1.0); return;',
    '  }',
    // ---------- стекло ----------
    '  float r = length(vObj.xz);',
    '  float a2 = atan(vObj.x, vObj.z);',            // 0 — фронт (к камере), шов сзади
    '  float s = a2 * r;',                             // длина дуги от центра этикетки
    // тиснёная монограмма у дна (только фронт)
    '  vec2 eUV = vec2(s/0.26 + 0.5, (0.42 - vObj.y)/0.26 + 0.5);',
    '  float eIn = step(0.0,eUV.x)*step(eUV.x,1.0)*step(0.0,eUV.y)*step(eUV.y,1.0);',
    '  vec2 eC = clamp(eUV,0.0,1.0);',
    '  float e0 = texture2D(uEmb, eC).r;',
    '  float ex = texture2D(uEmb, eC+vec2(0.006,0.0)).r - texture2D(uEmb, eC-vec2(0.006,0.0)).r;',
    '  float ey = texture2D(uEmb, eC+vec2(0.0,0.006)).r - texture2D(uEmb, eC-vec2(0.0,0.006)).r;',
    '  if (uMode == 1) N = normalize(N + (T*ex + B*ey)*2.2*eIn);',
    '  float ndv = clamp(dot(N,V),0.0,1.0); vec3 R = reflect(-V,N);',
    '  float fres = 0.04 + 0.96*pow(1.0-ndv,4.0);',
    '  vec3 deep = vec3(0.0,0.13,0.02); vec3 mid = vec3(0.10,0.55,0.08); vec3 glow = vec3(0.55,0.95,0.2);',
    '  vec3 col; float alpha;',
    '  if (uMode == 0) { col = mix(deep, mid*0.75, pow(ndv,1.6)) + env(R)*0.07; alpha = 0.62; }',
    '  else {',
    '    float thick = pow(ndv,1.3);',
    '    vec3 trans = mix(deep, mid, thick) + glow*0.2*pow(ndv,6.0);',
    '    vec3 refl = env(R);',
    '    float spec = pow(max(dot(R,L1),0.0),160.0)*1.7 + pow(max(dot(R,L2),0.0),90.0)*0.6;',
    '    col = trans + refl*(0.2+fres*1.05)*vec3(0.9,1.0,0.92) + spec;',
    '    alpha = 0.78 + fres*0.2;',
    '    col += vec3(0.25,0.5,0.2)*e0*eIn*0.12;',
    // жёлтая лента вокруг бутылки + белые кромки
    '    float bt = uLabelY + 0.10, bb = uLabelY - 0.166;',
    '    float band = smoothstep(bb-0.003,bb+0.003,vObj.y)*(1.0-smoothstep(bt-0.003,bt+0.003,vObj.y));',
    '    float edge = band*(1.0 - smoothstep(bb+0.010,bb+0.016,vObj.y)*(1.0-smoothstep(bt-0.016,bt-0.010,vObj.y)));',
    '    float by = (vObj.y-bb)/(bt-bb);',
    '    vec3 yel = mix(vec3(0.80,0.58,0.06), vec3(0.98,0.80,0.22), smoothstep(0.0,0.75,by)) ;',
    '    vec3 bandCol = mix(yel, vec3(0.97,0.96,0.92), edge);',
    '    float dif = 0.45 + 0.55*max(dot(N,L1),0.0) + 0.15*max(dot(N,L2),0.0);',
    '    vec3 paperSpec = refl*0.10 + spec*0.25;',
    '    col = mix(col, bandCol*dif + paperSpec, band);',
    '    alpha = mix(alpha, 1.0, band);',
    // медальон из текстуры
    '    vec2 lUV = vec2(0.5 + s/uLabelW, (uLabelY + uLabelH*0.5 - vObj.y)/uLabelH);',
    '    float lIn = step(0.0,lUV.x)*step(lUV.x,1.0)*step(0.0,lUV.y)*step(lUV.y,1.0)*step(0.0,vObj.z+0.2);',
    '    vec4 Lb = texture2D(uLabel, clamp(lUV,0.0,1.0)) * lIn;',
    '    col = mix(col, Lb.rgb*dif + paperSpec, Lb.a);',
    '    alpha = mix(alpha, 1.0, Lb.a);',
    // конденсат: мелкая морось + крупные капли
    '    float circ = 6.2831853;',
    '    vec4 d1 = drop(vec2(vUV.x*circ*r*95.0, vObj.y*95.0), 0.5, 0.10, 0.2);',
    '    vec4 d2 = drop(vec2(vUV.x*circ*r*34.0 + 0.5, vObj.y*34.0 + 0.3), 0.12, 0.12, 0.22);',
    '    vec4 d = d2.w > 0.0 ? d2 : d1;',
    '    float nf = 1.0 - smoothstep(2.25,2.5,vObj.y);',
    '    if (d.w > 0.0 && nf > 0.01) {',
    '      vec3 Nd = normalize(N*sqrt(max(1.0-d.z,0.0)) + T*d.x*0.9 + B*d.y*0.9);',
    '      vec3 Rd = reflect(-V,Nd);',
    '      float rim = smoothstep(0.5,1.0,d.z);',
    '      float body = 1.0 - rim;',
    '      vec3 dc = col*mix(1.06,0.62,rim) + env(Rd)*0.28*rim + vec3(1.0)*pow(max(dot(Rd,L1),0.0),80.0)*1.6;',
    '      dc += vec3(0.5,0.9,0.5)*0.08*body*(1.0-smoothstep(-0.6,0.2,d.y));',
    '      col = mix(col, dc, nf*0.85); alpha = mix(alpha, min(1.0,alpha+0.12), nf);',
    '    }',
    '  }',
    '  gl_FragColor = vec4(col*alpha, alpha);',
    '}'
  ].join('\n');

  var BVS = [
    'attribute vec4 aSeed;',
    'uniform mat4 uModel; uniform mat4 uVP; uniform float uTime; uniform float uPx;',
    'varying float vA;',
    'void main(){',
    '  float y = 0.1 + mod(aSeed.w + uTime*(0.1+aSeed.z*0.2), 2.35);',
    '  float rmax = mix(0.47, 0.17, smoothstep(0.55, 2.5, y));',
    '  float ang = aSeed.x + sin(uTime*1.5 + aSeed.w*9.0)*0.12;',
    '  vec4 c = uVP*(uModel*vec4(cos(ang)*rmax*aSeed.y, y, sin(ang)*rmax*aSeed.y, 1.0));',
    '  gl_Position = c; gl_PointSize = uPx*(0.35+aSeed.z*0.8)/c.w;',
    '  vA = smoothstep(0.1,0.3,y)*(1.0-smoothstep(2.25,2.45,y));',
    '}'
  ].join('\n');

  var BFS = [
    'precision mediump float;',
    'varying float vA;',
    'void main(){',
    '  vec2 q = gl_PointCoord-0.5; float d = length(q)*2.0;',
    '  if (d > 1.0) discard;',
    '  float ring = smoothstep(1.0,0.8,d)*(0.2+0.8*smoothstep(0.45,0.95,d));',
    '  float hl = smoothstep(0.32,0.0,length(q-vec2(-0.16,-0.16)));',
    '  float a = (ring*0.55 + hl*0.7)*vA*0.8;',
    '  gl_FragColor = vec4(vec3(0.85,1.0,0.86)*a, a);',
    '}'
  ].join('\n');

  function paintLabel(c) {
    // 1536 × 552 → 2.0 × 0.72 ед. (768 px на единицу)
    c.width = 1536; c.height = 552;
    var x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    var cx = 768, cy = 276, R = 250;
    var serif = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
    var sans = 'Manrope, "Helvetica Neue", Arial, sans-serif';
    x.save(); x.translate(cx, cy);
    // белая окантовка
    x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.fillStyle = '#f7f5ee'; x.fill();
    // тёмно-зелёный медальон
    var rg = x.createRadialGradient(-70, -90, 20, 0, 0, R);
    rg.addColorStop(0, '#16603a'); rg.addColorStop(0.6, '#0a4426'); rg.addColorStop(1, '#063018');
    x.beginPath(); x.arc(0, 0, R - 22, 0, Math.PI * 2); x.fillStyle = rg; x.fill();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#f7f5ee';
    // SOURCE
    x.font = '800 30px ' + sans;
    if ('letterSpacing' in x) x.letterSpacing = '6px';
    x.fillText('SOURCE', 0, -118);
    if ('letterSpacing' in x) x.letterSpacing = '0px';
    // Perrier — крупный высокий шрифт
    x.save(); x.scale(1, 1.25);
    x.font = '700 150px ' + serif;
    x.lineWidth = 3; x.strokeStyle = '#f7f5ee';
    x.fillText('Perrier', 0, 4); x.strokeText('Perrier', 0, 4);
    x.restore();
    // VERGÈZE / FRANCE / 1863
    x.font = '600 27px ' + sans;
    if ('letterSpacing' in x) x.letterSpacing = '4px';
    x.fillText('VERGÈZE', 0, 58); x.fillText('FRANCE', 0, 92); x.fillText('1863', 0, 126);
    if ('letterSpacing' in x) x.letterSpacing = '0px';
    // дуговая надпись снизу
    var txt = 'Water Captured at the Source';
    x.font = '700 25px ' + sans;
    var rr = R - 50, total = 0, ws = [];
    for (var i = 0; i < txt.length; i++) { ws.push(x.measureText(txt[i]).width + 0.6); total += ws[i]; }
    var a = Math.PI / 2 + total / rr / 2;
    for (i = 0; i < txt.length; i++) {
      var w = ws[i]; a -= w / 2 / rr;
      x.save(); x.rotate(a); x.translate(rr, 0); x.rotate(-Math.PI / 2); x.fillText(txt[i], 0, 8); x.restore();
      a -= w / 2 / rr;
    }
    x.restore();
  }

  function paintEmboss(c) {
    c.width = 256; c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256);
    x.filter = 'blur(2px)';
    x.strokeStyle = '#fff'; x.fillStyle = '#fff';
    x.lineWidth = 7; x.beginPath(); x.arc(128, 128, 104, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 90, 0, Math.PI * 2); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = 'italic 700 110px "Cormorant Garamond", Georgia, serif';
    x.fillText('S', 98, 132); x.fillText('P', 160, 124);
    x.filter = 'none';
  }

  function create(cv) {
    if (!cv) return null;
    var gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;

    function mkMesh(g) {
      var m = { count: g.idx.length };
      m.pos = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.pos); gl.bufferData(gl.ARRAY_BUFFER, g.pos, gl.STATIC_DRAW);
      m.nor = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.nor); gl.bufferData(gl.ARRAY_BUFFER, g.nor, gl.STATIC_DRAW);
      m.uv = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.bufferData(gl.ARRAY_BUFFER, g.uv, gl.STATIC_DRAW);
      m.idx = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.idx, gl.STATIC_DRAW);
      return m;
    }
    var glass = mkMesh(lathe(sampleProfile(GLASS_PROFILE, 10), 160));
    var cap = mkMesh(lathe(sampleProfile(CAP_PROFILE, 6), 160));

    function compile(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s));
      return s;
    }
    function program(vs, fs) {
      var p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.warn(gl.getProgramInfoLog(p));
      return p;
    }
    var P = program(VS, FS), BP = program(BVS, BFS);
    var loc = {};
    ['aPos', 'aNor', 'aUV'].forEach(function (k) { loc[k] = gl.getAttribLocation(P, k); });
    ['uModel', 'uVP', 'uNM', 'uCam', 'uMode', 'uLabel', 'uEmb', 'uLabelY', 'uLabelH', 'uLabelW'].forEach(function (k) { loc[k] = gl.getUniformLocation(P, k); });
    var bloc = { aSeed: gl.getAttribLocation(BP, 'aSeed') };
    ['uModel', 'uVP', 'uTime', 'uPx'].forEach(function (k) { bloc[k] = gl.getUniformLocation(BP, k); });

    var NB = 150, seeds = new Float32Array(NB * 4);
    for (var i = 0; i < NB; i++) {
      seeds[i * 4] = Math.random() * 6.283; seeds[i * 4 + 1] = Math.sqrt(Math.random()) * 0.9;
      seeds[i * 4 + 2] = Math.random(); seeds[i * 4 + 3] = Math.random() * 2.35;
    }
    var bbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bbuf); gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

    function upload(tex, canvas) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    var labelTex = gl.createTexture(), embTex = gl.createTexture();
    function paint() {
      var c1 = document.createElement('canvas'); paintLabel(c1); upload(labelTex, c1);
      var c2 = document.createElement('canvas'); paintEmboss(c2); upload(embTex, c2);
    }
    paint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);

    function bindMesh(m) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.pos); gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.nor); gl.enableVertexAttribArray(loc.aNor); gl.vertexAttribPointer(loc.aNor, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.uv); gl.enableVertexAttribArray(loc.aUV); gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
    }

    // t — время, rot — поворот вокруг оси, tilt/lean — наклоны, bob — покачивание, camZ — дистанция камеры
    function draw(t, rot, tilt, lean, bob, camZ) {
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      var model = mul(trans(0, bob, 0), mul(rotZ(lean), mul(rotX(tilt), mul(rotY(rot), trans(0, -CENTER_Y, 0)))));
      var nm = new Float32Array([model[0], model[1], model[2], model[4], model[5], model[6], model[8], model[9], model[10]]);
      var vp = mul(persp(0.5, w / h, 0.1, 50), trans(0, 0, -camZ));
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(P);
      gl.uniformMatrix4fv(loc.uModel, false, model); gl.uniformMatrix4fv(loc.uVP, false, vp); gl.uniformMatrix3fv(loc.uNM, false, nm);
      gl.uniform3f(loc.uCam, 0, 0, camZ);
      gl.uniform1f(loc.uLabelY, LABEL_Y); gl.uniform1f(loc.uLabelH, LABEL_H); gl.uniform1f(loc.uLabelW, LABEL_W);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, labelTex); gl.uniform1i(loc.uLabel, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, embTex); gl.uniform1i(loc.uEmb, 1);

      // задняя стенка → пузырьки → передняя стенка → крышка
      bindMesh(glass); gl.uniform1i(loc.uMode, 0); gl.drawElements(gl.TRIANGLES, glass.count, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(loc.aNor); gl.disableVertexAttribArray(loc.aUV);

      gl.useProgram(BP);
      gl.uniformMatrix4fv(bloc.uModel, false, model); gl.uniformMatrix4fv(bloc.uVP, false, vp);
      gl.uniform1f(bloc.uTime, t); gl.uniform1f(bloc.uPx, h * 0.09);
      gl.bindBuffer(gl.ARRAY_BUFFER, bbuf); gl.enableVertexAttribArray(bloc.aSeed); gl.vertexAttribPointer(bloc.aSeed, 4, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, NB); gl.disableVertexAttribArray(bloc.aSeed);

      gl.useProgram(P);
      bindMesh(glass); gl.uniform1i(loc.uMode, 1); gl.drawElements(gl.TRIANGLES, glass.count, gl.UNSIGNED_SHORT, 0);
      bindMesh(cap); gl.uniform1i(loc.uMode, 2); gl.drawElements(gl.TRIANGLES, cap.count, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(loc.aNor); gl.disableVertexAttribArray(loc.aUV);
    }

    return { cv: cv, draw: draw };
  }

  global.PerrierBottle = { create: create, GLASS_PROFILE: GLASS_PROFILE, CAP_PROFILE: CAP_PROFILE, sampleProfile: sampleProfile };
})(window);
