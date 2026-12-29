// Pixel art, drawn on small canvases and scaled up with hard edges
const C = { g: '#0a4a33', d: '#063322', p: '#f7bed2', l: '#ffeef4', r: '#d10f5f', y: '#e9b44c', w: '#ffffff', k: '#2b1620', s: '#b5713f', t: '#8c5230', m: '#ef8fb2', o: '#f4d08a', n: '#2f7a55' };
const unit = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 4;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pen = c => (x, y, w, h, f) => { c.fillStyle = C[f] || f; c.fillRect(Math.round(x), Math.round(y), w, h); };
const stamp = (c, rows, x, y, flip) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') { c.fillStyle = C[q]; c.fillRect(Math.round(x) + (flip ? r.length - 1 - i : i), Math.round(y) + j, 1, 1); } }));
const palm = ['...nn..nn....', '.nnnnnnnnnn..', 'nn.ngnnngn.n.', 'n..nn.tn.nn..', '..n...t...n..', '......t......', '.....tt......', '.....t.......', '.....t.......', '....tt.......', '....t........'];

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

// Reel with notes that follow the video
(() => {
  const $ = id => document.getElementById(id), v = $('vid'), scrub = $('scrub'), play = $('play'), cover = $('cover'), END = 43;
  const beats = [
    [0, 'The hook', 'Job, salary and city are on screen in the first second. A salary that sounds too high makes people stop, because they want to argue with it.'],
    [1, 'Fast cuts', 'Kitchen, mirror, car. The shot changes about every second, so nobody gets long enough to feel bored and swipe.'],
    [6, 'The product appears', "The budget sheet opens at six seconds. It's already being used, so it feels like part of the story and not an ad."],
    [13, 'Numbers land on the voice', 'Each amount is typed as the voice says it. People stay to see what is left at the end.'],
    [19, 'A quick break', 'A gym clip drops in for two seconds, so the sheet never sits still for too long.'],
    [35, 'A line that feels real', '"For my Mom" sits between the Bali trip and the emergency fund. Small lines like this make people believe the sheet.'],
    [40, 'One next step', 'A single line says where to find the template. Asking for a like, a follow and a click together would lose all three.']
  ];
  let cur = -1, raf = 0;
  const pct = t => Math.min(100, t / END * 100) + '%';
  function show(t) {
    let b = 0; beats.forEach((x, i) => { if (t >= x[0]) b = i; });
    $('sec').textContent = Math.floor(t); scrub.style.setProperty('--p', pct(t));
    scrub.setAttribute('aria-valuetext', Math.floor(t) + ' seconds, ' + beats[b][1]);
    if (b !== cur) { cur = b; $('bt').textContent = beats[b][1]; $('bp').textContent = beats[b][2]; }
  }
  const tick = () => { scrub.value = v.currentTime; show(v.currentTime); raf = requestAnimationFrame(tick); };
  const toggle = () => { if (v.paused) { if (v.ended) v.currentTime = 0; hush(v); v.play(); } else v.pause(); };
  v.addEventListener('play', () => { cancelAnimationFrame(raf); tick(); play.textContent = 'Pause'; cover.classList.add('on'); cover.setAttribute('aria-label', 'Pause the Reel'); });
  v.addEventListener('pause', () => { cancelAnimationFrame(raf); play.textContent = 'Play'; cover.classList.remove('on'); cover.setAttribute('aria-label', 'Play the Reel'); });
  play.onclick = cover.onclick = toggle;
  const seek = t => { v.currentTime = t; scrub.value = t; show(+t); };
  scrub.addEventListener('input', () => seek(+scrub.value));
  beats.slice(2).forEach(b => {
    const e = document.createElement('button'); e.type = 'button'; e.textContent = b[0] + 's'; e.style.left = pct(b[0]);
    e.setAttribute('aria-label', 'Go to ' + b[0] + ' seconds, ' + b[1]); e.onclick = () => seek(b[0] + .05); $('ticks').append(e);
  });
  show(0);
  new IntersectionObserver(e => { if (!e[0].isIntersecting) v.pause(); }).observe(document.querySelector('.stage'));

  // Shelf: plays silently while you can see it, one tap gives sound
  const taps = [...document.querySelectorAll('.tap')];
  function hush(keep) { taps.forEach(t => { const x = t.firstElementChild; if (x !== keep) { x.muted = true; t.lastElementChild.textContent = 'Tap for sound'; } }); if (keep !== v) v.pause(); }
  const seen = new IntersectionObserver(es => es.forEach(e => { const x = e.target.firstElementChild; if (e.intersectionRatio > .6 && !still) x.play().catch(() => {}); else x.pause(); }), { threshold: [0, .61] });
  taps.forEach(t => { seen.observe(t); const x = t.firstElementChild; t.onclick = () => { if (x.muted || x.paused) { hush(x); x.muted = false; x.currentTime = 0; x.play(); t.lastElementChild.textContent = 'Sound on'; } else { x.muted = true; t.lastElementChild.textContent = 'Tap for sound'; } }; });

  // Real screenshots open full size
  const box = $('box'), big = $('big');
  document.querySelectorAll('.proof').forEach(p => p.onclick = () => { big.src = p.dataset.img; big.alt = p.dataset.alt; box.showModal(); });
  $('shut').onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); });
})();

// Story video loads only when asked for
document.getElementById('watch').addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = 'https://drive.google.com/file/d/1ziuh4nQcmHI-VaA_kl2RNioZ59xL25Aa/preview';
  f.title = 'Gopal Halder, my story'; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true;
  document.getElementById('video').replaceChildren(f);
});
document.getElementById('see').addEventListener('click', e => {
  e.preventDefault();
  document.getElementById('watch')?.click();
  // Pictures above load late and push the page down, so settle on the video a few times
  const go = () => document.getElementById('video').scrollIntoView({ block: 'center', behavior: 'instant' });
  go(); [150, 500, 1100].forEach(t => setTimeout(go, t));
});
