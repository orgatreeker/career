// Pixel art, drawn on small canvases and scaled up with hard edges
const C = { g: '#0a4a33', d: '#063322', p: '#f7bed2', l: '#ffeef4', r: '#d10f5f', y: '#e9b44c', w: '#ffffff', k: '#2b1620', s: '#b5713f', t: '#8c5230', m: '#ef8fb2', o: '#f4d08a', n: '#2f7a55' };
const unit = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 4;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pen = c => (x, y, w, h, f) => { c.fillStyle = C[f] || f; c.fillRect(Math.round(x), Math.round(y), w, h); };
const stamp = (c, rows, x, y, flip) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') { c.fillStyle = C[q]; c.fillRect(Math.round(x) + (flip ? r.length - 1 - i : i), Math.round(y) + j, 1, 1); } }));
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y, v) => v * 16 > B[(x & 3) + (y & 3) * 4] + .5;
const palm = ['...nn..nn....', '.nnnnnnnnnn..', 'nn.ngnnngn.n.', 'n..nn.tn.nn..', '..n...t...n..', '......t......', '.....tt......', '.....t.......', '.....t.......', '....tt.......', '....t........'];

// Sunset sea behind the portrait
(() => {
  const cv = document.getElementById('sea'), hero = cv.parentElement; let W, H, sx, sy, hz, base;
  function paint() {
    const u = unit(); W = Math.ceil(hero.clientWidth / u); H = Math.ceil(hero.clientHeight / u);
    cv.width = W; cv.height = H; cv.style.width = W * u + 'px'; cv.style.height = H * u + 'px';
    const c = cv.getContext('2d'), r = pen(c), narrow = innerWidth <= 860;
    hz = narrow ? H - 46 : Math.round(H * .83); sx = narrow ? Math.round(W * .5) : Math.round(W - 62); sy = narrow ? H - 78 : Math.round(H * .46);
    const R = narrow ? 52 : 60;
    for (let y = 0; y < hz; y++) for (let x = 0; x < W; x++) {
      let f = dither(x, y, Math.max(0, (y / hz - .76) * 2.2)) ? 'l' : 'p';
      const q = Math.hypot(x - sx, y - sy);
      if (q < R) f = dither(x, y, (y - (sy - R)) / (2 * R) * .9) ? 'y' : 'o';
      c.fillStyle = C[f]; c.fillRect(x, y, 1, 1);
    }
    const isle = (x0, w, h) => { for (let i = 0; i < w; i++) { const k = Math.round(h * Math.pow(Math.sin(Math.PI * i / w), .7)); r(x0 + i, hz - k, 1, k, 'g'); if (k > 2 && i % 3) r(x0 + i, hz - k, 1, 1, 'n'); } };
    const ix = narrow ? 2 : Math.round(W * .37); isle(ix, 46, 7); isle(ix + 30, narrow ? 20 : 48, 4); stamp(c, palm, ix + 12, hz - 17); stamp(c, palm, ix + 27, hz - 15, true);
    for (let y = hz; y < H; y++) for (let x = 0; x < W; x++) { c.fillStyle = dither(x, y, (y - hz) / (H - hz) * .8) ? C.r : C.m; c.fillRect(x, y, 1, 1); }
    base = c.getImageData(0, 0, W, H); waves(0);
  }
  function waves(t) {
    const c = cv.getContext('2d'); c.putImageData(base, 0, 0);
    for (let y = hz + 1; y < H; y += 3) for (let k = 0; k < W / 22; k++) {
      const seed = (y * 73 + k * 131) % 97, x = (seed * 7 + k * 22 + Math.round(t * (1 + (y - hz) / 18)) + y) % (W + 10) - 8, near = Math.abs(x - sx) < 40;
      c.fillStyle = near ? C.o : seed % 3 ? C.p : C.l; c.fillRect(x, y, 2 + seed % 6, 1);
    }
  }
  paint(); let w0 = innerWidth, t = 0; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; paint(); } });
  if (!still) { let on = true; new IntersectionObserver(e => on = e[0].isIntersecting).observe(hero); setInterval(() => on && waves(++t), 260); }
})();

// Walk through the timeline
(() => {
  const cv = document.getElementById('path'), list = document.getElementById('stops'), li = [...list.children], GH = 22, SH = 86;
  const head = ['....kkkkkk....', '...kkkkkkkk...', '..kkkkkkkkkk..', '..kksssssskk..', '..ksssssssks..', '..sskssskssk..', '..ssssssssss..', '..kskkkkkksk..', '..kkkwwwwkkk..', '...kkkkkkkk...', '.....ssss.....'];
  const torso = ['...gggggggg...', '..gggnwwnggg..', '..ggggggggggg.', '.gg.gggggg.gg.', '.ss.gggggg.ss.', '....gggggg....'];
  const legs = [['....kkkkkk....', '....kkkkkk....', '....kk..kk....', '....kk..kk....', '....ww..ww....'], ['....kkkkkk....', '...kkk.kkk....', '..kkk...kkk...', '..kk.....kk...', '..ww.....ww...'], ['....kkkkkk....', '....kkkkk.....', '.....kkkk.....', '.....kkk......', '.....wwww.....']];
  const props = [
    r => { r(2, 18, 18, 4, 'y'); r(5, 14, 12, 4, 'y'); r(9, 7, 4, 7, 'y'); r(5, 4, 12, 3, 'y'); r(10, 0, 2, 4, 'r'); r(10, 1, 2, 2, 'o'); },
    r => { r(2, 2, 18, 20, 'k'); r(4, 4, 14, 16, 'p'); r(8, 9, 6, 6, 'r'); r(7, 8, 3, 3, 'r'); r(12, 8, 3, 3, 'r'); r(9, 14, 4, 3, 'r'); },
    r => { r(5, 10, 12, 2, 'y'); r(3, 12, 2, 6, 'y'); r(17, 12, 2, 6, 'y'); r(5, 18, 12, 3, 'y'); r(8, 3, 6, 7, 'r'); r(6, 5, 10, 3, 'r'); r(8, 4, 2, 2, 'p'); },
    r => { r(1, 6, 20, 4, 'k'); r(5, 3, 12, 3, 'k'); r(5, 10, 12, 5, 'k'); r(19, 8, 2, 9, 'y'); r(18, 16, 4, 4, 'y'); },
    r => { r(5, 0, 12, 22, 'k'); r(6, 2, 10, 17, 'l'); r(7, 4, 8, 3, 'g'); r(7, 13, 2, 4, 'g'); r(10, 11, 2, 6, 'r'); r(13, 9, 2, 8, 'y'); },
    r => { r(1, 3, 20, 14, 'w'); r(1, 3, 20, 1, 'g'); r(1, 16, 20, 1, 'g'); r(1, 3, 1, 14, 'g'); r(20, 3, 1, 14, 'g'); r(5, 7, 12, 1, 'g'); r(5, 10, 8, 1, 'g'); r(14, 12, 4, 4, 'r'); r(14, 16, 1, 4, 'r'); r(17, 16, 1, 4, 'r'); },
    r => { r(3, 8, 16, 14, 'r'); r(5, 10, 12, 10, 'p'); r(6, 2, 2, 6, 'k'); r(14, 2, 2, 6, 'k'); r(6, 1, 10, 2, 'k'); r(10, 13, 2, 5, 'r'); },
    r => { r(0, 20, 22, 2, 'k'); [2, 2, 3, 6, 19, 9, 3].forEach((h, i) => r(1 + i * 3, 20 - h, 2, h, i === 4 ? 'r' : 'g')); },
    r => { r(9, 4, 2, 18, 't'); r(2, 2, 18, 8, 'y'); r(20, 4, 2, 4, 'y'); r(4, 4, 12, 1, 'k'); r(4, 7, 9, 1, 'k'); }
  ];
  let W, u, frame = 0, last = -1, face = false, idle;
  const size = () => { u = unit(); W = Math.ceil(innerWidth / u); cv.width = W; cv.height = SH; cv.style.width = W * u + 'px'; cv.style.height = SH * u + 'px'; };
  function draw(walking) {
    const c = cv.getContext('2d'), r = pen(c), cam = list.scrollLeft / u, gy = SH - GH; c.clearRect(0, 0, W, SH);
    for (let i = -1; i < W / 70 + 2; i++) { const x = i * 70 - (cam * .25) % 70; for (let k = 0; k < 56; k++) { const h = Math.round(12 * Math.sin(Math.PI * k / 56)); r(x + k, gy - h - 4, 1, h + 4, 'p'); } }
    for (let i = -1; i < W / 94 + 2; i++) { const x = i * 94 - (cam * .6) % 94 + 52; stamp(c, palm.map(q => q), x, gy - 11); r(x + 20, gy - 3, 10, 3, 'n'); r(x + 22, gy - 5, 5, 2, 'n'); }
    r(0, gy, W, GH, 'g'); r(0, gy, W, 2, 'n');
    for (let i = 0; i < W / 9 + 2; i++) { const x = i * 9 - cam % 9; r(x, gy + 5 + (Math.round((i * 9 + cam - cam % 9) / 9) * 5) % 13, 2, 1, 'n'); }
    const mid = W / 2;
    li.forEach((e, i) => { const x = (e.offsetLeft + e.offsetWidth / 2) / u - cam + 15; if (x > -30 && x < W + 30) { c.save(); c.translate(Math.round(x), gy - 22); props[i](pen(c)); c.restore(); } });
    const y = gy - 22, f = walking ? 1 + frame % 2 : 0, bob = f === 2 ? 0 : f;
    stamp(c, head, mid - 14, y + bob - bob, face); stamp(c, torso, mid - 14, y + 11, face); stamp(c, legs[f], mid - 14, y + 17, face);
  }
  const at = () => { let b = 0, d = 1e9; li.forEach((e, i) => { const q = Math.abs(e.offsetLeft + e.offsetWidth / 2 - list.scrollLeft - list.clientWidth / 2); if (q < d) { d = q; b = i; } }); return b; };
  const go = i => list.scrollTo({ left: li[i].offsetLeft + li[i].offsetWidth / 2 - list.clientWidth / 2, behavior: still ? 'auto' : 'smooth' });
  const back = document.getElementById('back'), next = document.getElementById('next'), btn = () => { const i = at(); back.disabled = i === 0; next.disabled = i === li.length - 1; };
  let acc = 0;
  list.addEventListener('scroll', () => { const s = list.scrollLeft; if (last >= 0) { acc += Math.abs(s - last); if (s !== last) face = s < last; } last = s; frame = Math.floor(acc / (u * 5)); draw(true); clearTimeout(idle); idle = setTimeout(() => { draw(false); btn(); }, 130); });
  back.onclick = () => go(Math.max(0, at() - 1)); next.onclick = () => go(Math.min(li.length - 1, at() + 1));
  list.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); back.click(); } });
  let drag = null;
  list.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { drag = [e.clientX, list.scrollLeft]; list.style.scrollSnapType = 'none'; } });
  addEventListener('pointermove', e => { if (drag) list.scrollLeft = drag[1] - (e.clientX - drag[0]); });
  addEventListener('pointerup', () => { if (drag) { drag = null; go(at()); setTimeout(() => list.style.scrollSnapType = '', 600); } });
  size(); draw(false); btn(); addEventListener('resize', () => { size(); draw(false); });
})();

// Necklace: 191 beads, 75 in pink
(() => {
  const c = document.getElementById('strand').getContext('2d'), r = pen(c); let n = 0;
  [[49, 27, 32], [63, 15, 56], [79, 2, 92]].forEach(([count, x0, drop]) => {
    const at = t => [x0 + (124 - 2 * x0) * t, 1 + drop * (1 - Math.pow(Math.abs(2 * t - 1), 2.6))], L = [[0, at(0)]]; let len = 0;
    for (let i = 1; i <= 900; i++) { const p = at(i / 900), q = L[i - 1][1]; len += Math.hypot(p[0] - q[0], p[1] - q[1]); L.push([len, p]); }
    for (let i = 0, j = 0; i < count; i++) { while (j < 900 && L[j][0] < i * len / (count - 1) - .01) j++; const [x, y] = L[j][1], mine = n++ < 75; r(x, y, 3, 3, mine ? 'r' : 'g'); r(x + 1, y + 1, 1, 1, mine ? 'p' : 'w'); if (mine) r(x, y, 1, 1, 'p'); }
  });
})();

// 579 squares of about 1,678 views. One of them is followers.
(() => {
  const cv = document.getElementById('crowd'), n = 579;
  const paint = () => { const cols = innerWidth <= 860 ? 26 : 66, rows = Math.ceil(n / cols); cv.width = cols * 6 - 1; cv.height = rows * 6 - 1; const r = pen(cv.getContext('2d')); for (let i = 0; i < n; i++) { const x = i % cols * 6, y = Math.floor(i / cols) * 6; r(x, y, 5, 5, i ? 'g' : 'r'); if (i) r(x + 1, y + 1, 1, 1, 'n'); } };
  paint(); addEventListener('resize', paint);
})();

// 100 envelopes of 100 emails
(() => {
  const r = pen(document.getElementById('mail').getContext('2d'));
  for (let i = 0; i < 100; i++) { const x = i % 10 * 13, y = Math.floor(i / 10) * 9; r(x, y, 11, 7, 'l'); r(x, y, 11, 1, 'g'); r(x, y + 6, 11, 1, 'g'); r(x, y, 1, 7, 'g'); r(x + 10, y, 1, 7, 'g'); [1, 2, 3, 4].forEach(k => { r(x + k, y + k, 1, 1, 'g'); r(x + 10 - k, y + k, 1, 1, 'g'); }); r(x + 5, y + 4, 1, 1, 'r'); }
})();

// Reel walkthrough
(() => {
  const $ = id => document.getElementById(id);
  const beats = [
    [0, 'The hook', 'Job, salary and city are on screen in the first second. A salary that sounds too high makes people stop, because they want to argue with it.'],
    [1, 'Three fast cuts', "Three short shots of the person's day. Nobody gets long enough to feel bored and swipe."],
    [4, 'The product appears', "The budget sheet opens at four seconds. It's already being used, so it feels like part of the story and not an ad."],
    [14, 'Numbers land on the voice', 'Each amount appears the moment the voice says it. People stay to see what is left at the end.'],
    [26, 'The odd row', "One cheeky line hides among the serious ones. People comment to check if they read it right, and comments push the Reel further."],
    [34, 'One next step', 'A single line says where to get the template. Asking for a like, a follow and a click together would lose all three.']
  ];
  const rows = [['Rent', 65000, 14], ['Investments', 90000, 17], ['Groceries', 28000, 20], ['Eating out', 32000, 23], ["My ex's Netflix", 649, 26]];
  const says = [[4, 'This is my budget sheet'], [14, 'Rent goes first'], [17, 'Then I pay future me'], [20, 'Groceries, as usual'], [23, 'Eating out. I know.'], [26, 'We don\'t talk about this one'], [30, 'And this is what\'s left']];
  const inr = n => '₹' + n.toLocaleString('en-IN');
  const phone = $('phone'), scrub = $('scrub'), play = $('play');
  $('rows').innerHTML = rows.map((r, i) => `<li${i === 4 ? ' data-odd' : ''}><span></span><b></b></li>`).join('');
  const li = [...$('rows').children];
  let cur = -1, raf = 0;
  function show(t) {
    let b = 0; beats.forEach((x, i) => { if (t >= x[0]) b = i; });
    phone.dataset.s = b;
    phone.dataset.c = t < 2 ? 1 : t < 3 ? 2 : 3;
    let left = 300000;
    rows.forEach((r, i) => {
      const on = t >= r[2], odd = i === 4; if (on) left -= r[1];
      li[i].firstChild.textContent = odd && !on ? '' : r[0];
      li[i].lastChild.textContent = on ? inr(r[1]) : '';
      li[i].classList.toggle('odd', odd && on);
    });
    $('cap').textContent = (says.filter(x => t >= x[0]).pop() || [0, ''])[1];
    $('left').textContent = inr(left);
    $('sec').textContent = Math.floor(t);
    $('prog').style.width = scrubPct(t); scrub.style.setProperty('--p', scrubPct(t));
    scrub.setAttribute('aria-valuetext', Math.floor(t) + ' seconds, ' + beats[b][1]);
    if (b !== cur) { cur = b; $('bt').textContent = beats[b][1]; $('bp').textContent = beats[b][2]; }
  }
  const scrubPct = t => (t / 41 * 100) + '%';
  const stop = () => { cancelAnimationFrame(raf); raf = 0; play.textContent = 'Play'; };
  const go = t => { scrub.value = t; show(+t); };
  scrub.addEventListener('input', () => { stop(); show(+scrub.value); });
  play.addEventListener('click', () => {
    if (raf) return stop();
    play.textContent = 'Pause';
    let t = +scrub.value >= 41 ? 0 : +scrub.value, last = performance.now();
    const tick = now => { t += (now - last) / 1000; last = now; if (t >= 41) { go(41); return stop(); } go(t); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  });
  beats.slice(2).forEach(b => {
    const e = document.createElement('button'); e.type = 'button'; e.textContent = b[0] + 's'; e.style.left = scrubPct(b[0]);
    e.setAttribute('aria-label', 'Go to ' + b[0] + ' seconds, ' + b[1]);
    e.onclick = () => { stop(); go(b[0]); }; $('ticks').append(e);
  });
  show(0);
})();

// Story video loads only when asked for
document.getElementById('watch').addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = 'https://drive.google.com/file/d/1lxS1CjvJ4qImVRP-i-BiqMJjbnVOQ6kJ/preview';
  f.title = 'Gopal Halder, my story'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
  document.getElementById('video').replaceChildren(f);
});
