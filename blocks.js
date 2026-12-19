// About 7,000 blocks. They start as my face and turn into each chapter as you scroll.
(async () => {
  const cv = document.getElementById('gl'), root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, stencil: true, premultipliedAlpha: false });
  if (!gl) return;
  let raw;
  try { raw = new Uint8Array(await (await fetch(document.body.dataset.face || '/assets/face.bin')).arrayBuffer()); await document.fonts.load('800 50px Hanken', '₹'); } catch (e) { return; }
  const F = raw.length / 6 | 0, N = 7400;
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const K = { g: '#0a4a33', d: '#063322', p: '#f7bed2', l: '#ffeef4', r: '#d10f5f', y: '#e9b44c', o: '#f6d68e', w: '#ffffff', k: '#2b1620', n: '#2f7a55', b: '#c98f2b' };
  for (const k in K) K[k] = hex(K[k]);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  // ---- shapes: lists of [x, y, z, phase, colour]
  const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); f(x); return x.getImageData(0, 0, w, h).data; };
  const shapes = {
    face: () => Array.from({ length: F }, (_, i) => { const o = i * 6; return [raw[o] - 63, raw[o + 1] - 62, raw[o + 2] - 26, 0, [raw[o + 3], raw[o + 4], raw[o + 5]]]; }),
    wave: () => { const s = Math.ceil(Math.sqrt(N)), L = []; for (let i = 0; i < N; i++) { const x = (i % s - s / 2) * 1.75, z = ((i / s | 0) - s / 2) * 1.75, d = Math.hypot(x, z); L.push([x, 0, z, d * .155, K['yorrpplppl'[Math.min(9, d / 9 | 0)]]]); } return L; },
    beads: () => {
      const L = []; let n = 0; const ball = []; for (let x = -2; x < 3; x++) for (let y = -2; y < 3; y++) for (let z = -2; z < 3; z++) if (x * x + y * y + z * z <= 4.1) ball.push([x, y, z]);
      [[49, 30, 34], [63, 38, 56], [79, 46, 82]].forEach(([c, R, D]) => {
        const at = a => [R * Math.sin(a), 44 - D * Math.pow((1 + Math.cos(a)) / 2, 1.5), R * .62 * Math.cos(a)]; const T = [[0, at(Math.PI)]]; let len = 0;
        for (let i = 1; i <= 1500; i++) { const p = at(Math.PI + i / 1500 * 2 * Math.PI), q = T[i - 1][1]; len += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); T.push([len, p]); }
        for (let i = 0, j = 0; i < c; i++) { while (T[j][0] < i * len / c) j++; const p = T[j][1], mine = n++ < 75; for (const b of ball) L.push([p[0] + b[0], p[1] + b[1], p[2] + b[2], 0, b[0] < 0 && b[1] > 0 ? (mine ? K.p : K.n) : mine ? K.r : K.g]); }
      });
      for (let a = 0; a < 240; a++) for (const q of [0, 1]) { const t = a / 240 * 6.283, r = 8.5 + q; L.push([r * Math.cos(t), -50 + r * Math.sin(t), 30, 0, q ? K.y : K.b]); }
      return L;
    },
    coin: () => {
      const L = [], R = 31, S = 63, T = 2, m = draw(S, S, x => { x.font = '800 46px Hanken'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('₹', S / 2, S / 2 + 3); });
      for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d > R + .3) continue; const s = m[((R - y) * S + x + R) * 4 + 3] > 120, s2 = m[((R - y) * S + R - x) * 4 + 3] > 120, rim = d > R - 3.2;
        L.push([x, y, T + (s || rim ? 1.4 : 0), 0, s ? K.g : rim ? K.o : K.y]); L.push([x, y, -T - (s2 || rim ? 1.4 : 0), 0, s2 ? K.g : rim ? K.o : K.y]); if (d > R - .8) for (let z = -T + 1; z < T; z++) L.push([x, y, z, 0, (x + y) & 1 ? K.b : K.y]); }
      return L;
    },
    towers: () => {
      const per = 971327 / N, A = Math.round(618000 / per), B = Math.round(337000 / per), P = Math.round(1678 / per), L = [], b = 10;
      const el = document.getElementById('pinkcount'); if (el) el.textContent = P;
      const tw = (n, x0, c) => { for (let i = 0; i < n; i++) { const y = i / (b * b) | 0; L.push([x0 + i % b, y - 24, (i / b | 0) % b - 5, 0, y % 6 === 5 ? K.n : c]); } };
      tw(A, -15, K.g); tw(B, 1, K.g);
      for (let i = 0; i < N - A - B - P; i++) L.push([17 + i % 6, (i / 36 | 0) - 24, (i / 6 | 0) % 6 - 3, 0, K.g]);
      for (let i = 0; i < P; i++) L.push([-12 + i * 2.6, -24, 11, 0, K.r]);
      return L;
    },
    phone: () => {
      const W = 40, H = 80, L = [], s = draw(W, H, x => {
        const r = (a, b, c, d, f) => { x.fillStyle = f; x.fillRect(a, b, c, d); };
        r(0, 0, W, H, '#2b1620'); r(2, 2, 36, 76, '#ffeef4'); r(2, 2, 36, 13, '#0a4a33'); r(14, 2, 12, 3, '#2b1620'); r(5, 8, 14, 3, '#ffffff'); r(29, 8, 6, 3, '#f7bed2');
        for (let i = 0; i < W; i++) for (let j = 16; j < 48; j++) { const d = Math.hypot(i - 19.5, j - 31.5), a = (Math.atan2(i - 19.5, 31.5 - j) + 6.283) % 6.283; if (d < 13 && d > 6.6) r(i, j, 1, 1, a < 3.14 ? '#0a4a33' : a < 5.03 ? '#d10f5f' : '#e9b44c'); }
        [['#0a4a33', 30], ['#d10f5f', 20], ['#e9b44c', 12]].forEach(([c, w], i) => { r(5, 51 + i * 7, 30, 4, '#f7bed2'); r(5, 51 + i * 7, w, 4, c); }); r(14, 74, 12, 2, '#2b1620');
      });
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { if ((x === 0 || x === W - 1) && (y === 0 || y === H - 1)) continue; const o = (y * W + x) * 4, c = [s[o], s[o + 1], s[o + 2]], ring = y > 15 && y < 49 && Math.hypot(x - 19.5, y - 31.5) < 13 && Math.hypot(x - 19.5, y - 31.5) > 6.6, bar = y > 50 && y < 70 && (y - 51) % 7 < 4 && x > 4 && x < 35;
        L.push([x - 19.5, 39.5 - y, ring ? 5 : bar ? 4 : 3, 0, c]); L.push([x - 19.5, 39.5 - y, -2, 0, x > 25 && x < 36 && y > 4 && y < 15 ? K.k : K.r]); if (!x || !y || x === W - 1 || y === H - 1) for (let z = -1; z < 3; z++) L.push([x - 19.5, 39.5 - y, z, 0, K.k]); }
      return L;
    },
    mail: () => {
      const L = [], n = 100, wd = 10, ht = 7;
      for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n), R = 58 * q, cx = R * Math.cos(a), cy = R * Math.sin(a) * .95, cz = 34 * Math.sin(i * 1.7), ya = (rnd() - .5) * 1.3, ro = (rnd() - .5) * .8, c1 = Math.cos(ya), s1 = Math.sin(ya), c2 = Math.cos(ro), s2 = Math.sin(ro);
        for (let x = 0; x < wd; x++) for (let y = 0; y < ht; y++) { const v = y < 5 && (x === y || x === wd - 1 - y), seal = y === 4 && (x === 4 || x === 5), X = x - 4.5, Y = 3 - y, x2 = X * c2 - Y * s2, y2 = X * s2 + Y * c2; L.push([cx + x2 * c1, cy + y2, cz + x2 * s1 + (v ? .5 : 0), i * .9, seal ? K.r : v ? K.n : (y === 0 || y === ht - 1 || !x || x === wd - 1) ? K.p : K.w]); } }
      return L;
    },
    dust: () => Array.from({ length: N }, () => { const a = rnd() * 6.283, u = rnd() * 2 - 1, R = 90 + rnd() * 120, s = Math.sqrt(1 - u * u); return [R * s * Math.cos(a), R * u, R * s * Math.sin(a) - 60, 0, K['rpgyl'[rnd() * 5 | 0]]]; })
  };
  // look: size w/h used to fit the screen, block size, wave height, tilt, spin
  const look = {
    dust: { w: 126, h: 125, e: [.9, .9, .9] }, face: { w: 126, h: 125, e: [1.02, 1.02, 10], yaw: 0 }, wave: { w: 158, h: 92, e: [1.25, 1.25, 1.25], amp: 5.5, rx: .62, yaw: .6, spin: .5 },
    beads: { w: 100, h: 122, cy: 6, e: [1, 1, 1], yaw: -.35, spin: .7 }, coin: { w: 66, h: 66, e: [1.02, 1.02, 1.02], yaw: -.5, spin: 5.6, rx: .12 }, towers: { w: 54, h: 62, e: [.94, .94, .94], rx: .34, yaw: -.75, spin: .5 },
    phone: { w: 56, h: 84, e: [1.02, 1.02, 1.02], yaw: -.5, spin: .4, rx: .08 }, mail: { w: 128, h: 118, e: [.98, .98, .98], amp: 2.4, yaw: -.3, spin: .6 }
  };
  const bufs = {};
  for (const k in shapes) {
    let L = shapes[k](); for (let i = L.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; }
    const n0 = L.length; L.length = Math.min(n0, N); while (L.length < N) L.push(L[rnd() * n0 | 0]);
    L = L.map(p => [p, p[1] + rnd() * 50]).sort((a, b) => a[1] - b[1]).map(p => p[0]);
    const P = new Float32Array(N * 4), Cc = new Uint8Array(N * 4); L.forEach((p, i) => { P.set(p.slice(0, 4), i * 4); Cc.set(p[4], i * 4); });
    const mk = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    bufs[k] = [mk(P), mk(Cc)];
  }

  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 v; layout(location=1) in vec3 n; layout(location=2) in vec4 a; layout(location=3) in vec4 b; layout(location=4) in vec3 ca; layout(location=5) in vec3 cb;
  uniform mat3 RA,RB; uniform vec3 OA,OB,EA,EB; uniform vec2 V,S,W,M; uniform float t,T,mf,bf,fl; uniform mediump float sh; uniform vec2 bm; out vec3 c;
  float h(float x){return fract(sin(x*12.9898)*43758.5453);}
  mat3 rot(vec3 u,float a){float s=sin(a),q=cos(a),o=1.-q;return mat3(o*u.x*u.x+q,o*u.x*u.y-u.z*s,o*u.z*u.x+u.y*s,o*u.x*u.y+u.z*s,o*u.y*u.y+q,o*u.y*u.z-u.x*s,o*u.z*u.x-u.y*s,o*u.y*u.z+u.x*s,o*u.z*u.z+q);}
  void main(){
    float id=float(gl_InstanceID), r=h(id), r2=h(id+3.1), r3=h(id+9.7);
    float k=clamp(t*1.65-r*.65,0.,1.); k=k*k*(3.-2.*k); float air=sin(k*3.14159)*fl;
    vec3 A=a.xyz, B=b.xyz; A.y+=W.x*sin(a.w-T); B.y+=W.y*sin(b.w-T);
    vec3 p=mix(OA+S.x*(RA*A),OB+S.y*(RB*B),k);
    vec3 dir=vec3(r-.5,r2-.5,r3-.2); p+=air*dir*vec3(70.,60.,90.);
    float per=300./(300.-p.z); vec2 q=p.xy*per;
    float f=exp(-dot(q-M,q-M)/230.)*mf; p.z+=f*(5.+16.*r); 
    vec2 w=q-bm; float e=exp(-dot(w,w)/2600.)*bf; p+=e*vec3(normalize(w+.01)*(18.+40.*r),30.+70.*r2);
    mat3 sp=rot(normalize(dir+.01),air*5.+e*4.);
    vec3 ey=sh>.5?vec3(-.34,.42,1.):vec3(0.,0.,300.)-p; mat3 ax=sp*mat3(mix(RA[0],RB[0],k),mix(RA[1],RB[1],k),mix(RA[2],RB[2],k));
    vec3 g=vec3(dot(ax[0],ey)<0.?-1.:1.,dot(ax[1],ey)<0.?-1.:1.,dot(ax[2],ey)<0.?-1.:1.), vv=v*g;
    vec3 o=sp*mix(RA*(vv*EA*S.x),RB*(vv*EB*S.y),k)*(1.+f*.28), nn=ax*(n*g);
    p+=o;
    if(sh>.5){ p+=vec3(.34,-.42,-1.)*(p.z+62.); }
    float li=.6+.46*max(dot(normalize(nn),normalize(vec3(-.32,.5,.95))),0.); 
    c=mix(ca,cb,smoothstep(.2,.8,k))*li;
    float z=min(p.z,260.); gl_Position=vec4(p.x*2./V.x*300.,p.y*2./V.y*300.,-z/700.*(300.-z),300.-z);
  }`;
  const FS = `#version 300 es
  precision mediump float; in vec3 c; uniform float sh; uniform vec4 sc; out vec4 o; void main(){ o=sh>.5?sc:vec4(min(c,1.),1.); }`;
  const pr = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return; } gl.attachShader(pr, s); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; } gl.useProgram(pr); const U = {}; for (const u of ['RA', 'RB', 'OA', 'OB', 'EA', 'EB', 'V', 'S', 'W', 'M', 't', 'T', 'mf', 'bf', 'sh', 'fl', 'bm', 'sc']) U[u] = gl.getUniformLocation(pr, u);
  const cube = []; for (const ax of [0, 1, 2]) for (const s of [1]) { const n = [0, 0, 0]; n[ax] = s; const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [i, j] of q) { const p = [0, 0, 0]; p[ax] = s * .5; p[(ax + 1) % 3] = i * .5; p[(ax + 2) % 3] = j * .5 * s; cube.push(...p, ...n); } }
  const cb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cube), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  for (const i of [2, 3, 4, 5]) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); }
  const bind = (k, p, c) => { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k][0]); gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k][1]); gl.vertexAttribPointer(c, 3, gl.UNSIGNED_BYTE, true, 4, 0); };
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  // ---- page
  const ch = [...document.querySelectorAll('.ch')].map(e => ({ e, k: e.dataset.shape, bg: hex(e.dataset.bg), big: e.querySelector('.big b'), hero: e.classList.contains('hero'), end: e.classList.contains('end') }));
  const bgEl = document.getElementById('bg'), nm = [...document.querySelectorAll('.giant span')], VH = 150, NAV = 56; let vw, vh, AW, narrow, sayH = 0, sv = 0, low = 0, slow = 0;
  const size = () => { vw = root.clientWidth; vh = cv.clientHeight; sv = document.getElementById('sv').offsetHeight || vh; const d = low ? 1 : Math.min(devicePixelRatio || 1, vw > 1500 ? 1.5 : 2); cv.width = vw * d; cv.height = vh * d; gl.viewport(0, 0, cv.width, cv.height); AW = VH * vw / vh; narrow = vw <= 860; sayH = document.querySelector('.say').offsetHeight; ch.forEach(c => { const r = c.e.getBoundingClientRect(); c.top = r.top + scrollY; c.h = r.height; const k = c.e.querySelector('.card'); c.card = k ? k.offsetHeight : 0; }); };
  const R = (y, x) => { const a = Math.cos(y), b = Math.sin(y), c = Math.cos(x), d = Math.sin(x); return [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; };
  const place = c => {
    const l = look[c.k]; let s, x = 0, y = 0;
    const at = px => VH / 2 - px / vh * VH, see = sv / vh * VH;
    if (c.hero) { s = narrow ? Math.min(AW * 1.1 / l.w, (sv - sayH - NAV) / vh * VH * .66 / l.h) : Math.min(AW * .62 / l.w, see * .84 / l.h); y = at(sv - (narrow ? sayH : 0)) + l.h * s / 2 - 2 * s; }
    else if (narrow) { const free = sv - c.card - 26 - NAV; s = Math.min(AW * .84 / l.w, free / vh * VH * .86 / l.h); y = at(NAV + free / 2); }
    else { s = Math.min(AW * .42 / l.w, see * .76 / l.h); x = AW * (c.e.dataset.side === 'l' ? -.235 : .235); y = at((sv + NAV) / 2); }
    return { s, o: [x, y + (l.cy || 0) * s, 0] };
  };
  const inr = n => Math.round(n).toLocaleString('en-IN'), us = n => Math.round(n).toLocaleString('en-US');
  ch.forEach(c => { if (c.big) { c.to = +c.big.dataset.n; c.f = c.big.dataset.in ? inr : us; } });
  let mx = 0, my = 0, sx = 0, sy = 0, mf = 0, seen = 0, bf = 0, dead = 0, bm = [0, 0], S = scrollY, t0 = performance.now(), T = 0, last = t0;
  const move = e => { mx = e.clientX / vw * 2 - 1; my = 1 - e.clientY / vh * 2; if (!seen) { sx = mx; sy = my; } seen = performance.now(); };
  addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', () => seen = 1);
  addEventListener('pointerdown', e => { move(e); if (!e.target.closest('a,button,input,#stops') && !still) { bf = 1; bm = [mx * AW / 2, my * VH / 2]; } }, { passive: true });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = 1; root.classList.remove('gl'); }); root.classList.add('gl'); let w0 = 0; const rs = () => { if (innerWidth !== w0 || innerWidth > 860) { w0 = innerWidth; size(); } }; addEventListener('resize', rs); size(); w0 = innerWidth; new ResizeObserver(() => ch.forEach(c => { const r = c.e.getBoundingClientRect(); c.top = r.top + scrollY; c.h = r.height; const k = c.e.querySelector('.card'); c.card = k ? k.offsetHeight : 0; })).observe(document.body);
  const opaque = [...document.querySelectorAll('.solid')];
  const bgmix = k => Math.max(0, Math.min(1, (k - .42) / .16));
  function frame(now) {
    if (dead) return; requestAnimationFrame(frame); const gap = now - last, dt = Math.min(50, gap); last = now; if (!low && now - t0 > 3000 && gap < 400) { slow = gap > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { low = 1; size(); } } if (!still) T += dt * .0013;
    S += (scrollY - S) * (still ? 1 : 1 - Math.exp(-dt / 90)); if (Math.abs(scrollY - S) > vh * 4) S = scrollY;
    if (opaque.some(o => { const r = o.getBoundingClientRect(); return r.top <= 0 && r.bottom >= vh; })) return;
    let i = 0; while (i < ch.length - 1 && S >= ch[i + 1].top) i++;
    let A = ch[i], B = ch[Math.min(i + 1, ch.length - 1)], t = B === A ? 0 : Math.max(0, Math.min(1, (S - (B.top - vh)) / vh));
    const T0 = t;
    const prog = c => Math.max(0, Math.min(1, (S - c.top) / Math.max(1, c.h - vh)));
    const intro = still ? 1 : Math.min(1, (now - t0) / 2100);
    let ka = A.k, pa = place(A), kb = B.k, pb = place(B), bg = [0, 1, 2].map(j => A.bg[j] + (B.bg[j] - A.bg[j]) * bgmix(t));
    if (intro < 1 && i === 0 && t === 0) { kb = ka; pb = pa; ka = 'dust'; t = 1 - Math.pow(1 - intro, 2); }
    bgEl.style.background = `rgb(${bg.map(Math.round)})`;
    const live = seen > 1 && now - seen < (matchMedia('(hover:hover)').matches ? 1e9 : 1200); sx += ((live ? mx : 0) - sx) * .08; sy += ((live ? my : 0) - sy) * .08; mf += ((live ? 1 : 0) - mf) * .08; bf *= Math.exp(-dt / 420);
    const rotOf = (c, k) => { const l = look[k], face = k === 'face' || k === 'dust', sway = still ? 0 : Math.sin(T * .7) * (face ? .16 : .08) * (1 - mf), p = prog(c); return R((l.yaw || 0) + (l.spin || 0) * (p - .5) + sx * (face ? .55 : .35) + sway, (l.rx || 0) - sy * (face ? .26 : .2)); };
    const la = look[ka], lb = look[kb];
    bind(ka, 2, 4); bind(kb, 3, 5);
    gl.uniformMatrix3fv(U.RA, false, rotOf(A, ka)); gl.uniformMatrix3fv(U.RB, false, rotOf(intro < 1 && ka === 'dust' ? A : B, kb));
    gl.uniform3fv(U.OA, pa.o); gl.uniform3fv(U.OB, pb.o); gl.uniform3fv(U.EA, la.e); gl.uniform3fv(U.EB, lb.e); gl.uniform2f(U.V, AW, VH); gl.uniform2f(U.S, pa.s, pb.s); gl.uniform2f(U.W, la.amp || 0, lb.amp || 0);
    gl.uniform2f(U.M, sx * AW / 2, sy * VH / 2); gl.uniform1f(U.t, t); gl.uniform1f(U.T, T * 1.6); gl.uniform1f(U.mf, mf * (still ? 0 : 1)); gl.uniform1f(U.bf, bf); gl.uniform2fv(U.bm, bm); gl.uniform1f(U.fl, still ? 0 : narrow ? .5 : 1);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (!low) { gl.uniform1f(U.sh, 1); gl.uniform4f(U.sc, .02, .1, .07, .2); gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, N); }
    gl.uniform1f(U.sh, 0); gl.enable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, N);
    // type that grows and counts with the scroll
    const hp = Math.min(1.2, S / vh); if (nm[0]) nm[0].parentElement.style.visibility = i > 0 || t > .5 && intro === 1 ? 'hidden' : ''; if (nm.length && hp < 1.2) nm.forEach((e, j) => e.style.transform = `translate3d(${(narrow ? 0 : (j ? 1 : -1) * hp * 16)}vw,${-hp * 8}vh,0) scale(${1 + hp * (narrow ? .03 : .55)})`);
    ch.forEach((c, j) => { if (!c.card) return; const o = j === i ? 1 - Math.min(1, T0 * 2.4) : j === i + 1 ? Math.max(0, Math.min(1, (T0 - .5) * 2.6)) : 1; if (c.o !== o) { c.o = o; c.e.querySelector('.card').style.opacity = o; } });
    ch.forEach(c => { if (!c.big) return; const k = still ? 1 : Math.max(0, Math.min(1, (S - c.top + vh * .75) / (vh * .75))), q = 1 - Math.pow(1 - k, 3); if (c.q === q) return; c.q = q; c.big.textContent = c.f(c.to * q); c.big.parentElement.style.transform = `scale(${.35 + .65 * q})`; });
  }
  requestAnimationFrame(frame);
})();
