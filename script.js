{
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Paint brush: every stroke is a bundle of bristles that skip and streak */
const NS = 'http://www.w3.org/2000/svg';
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function plan(d, w, seed) {
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
  const L = p.getTotalLength(), st = Math.max(1.5, w / 9), n = Math.ceil(L / st), pts = [], r = rnd(seed), q = Math.round(Math.min(34, Math.max(7, w * .62)));
  for (let i = 0; i <= n; i++) { const a = p.getPointAtLength(i * st), b = p.getPointAtLength(Math.min(L, i * st + 1)), c = p.getPointAtLength(Math.max(0, i * st - 1)), h = Math.hypot(b.x - c.x, b.y - c.y) || 1; pts.push([a.x, a.y, -(b.y - c.y) / h, (b.x - c.x) / h]); }
  const hair = [...Array(q)].map((_, i) => { const o = (i + .5) / q * 2 - 1; return { o: o * w / 2, edge: Math.abs(o), from: r() * (1 + Math.abs(o) * 5), to: n - r() * (1 + Math.abs(o) * 6), f: .05 + r() * .09, ph: r() * 9, c: ['#fffdf8', '#fff8ee', '#f6ecdf', '#efe3d4'][Math.floor(r() * 4)], lw: w / q * (1.15 + r() * .8) }; });
  return { pts, hair, n };
}
function lay(c, s, a, b) {
  c.lineCap = 'round';
  for (const h of s.hair) {
    c.strokeStyle = h.c; c.lineWidth = h.lw; c.beginPath(); let on = false;
    for (let i = Math.max(a, Math.ceil(h.from)); i <= Math.min(b, h.to); i++) {
      const dry = Math.sin(i * h.f + h.ph) + Math.sin(i * h.f * 2.7 + h.ph * 3) * .6 + i / s.n * .35 > 1.5 - h.edge * .75;
      const p = s.pts[i], x = p[0] + p[2] * h.o, y = p[1] + p[3] * h.o;
      if (dry) on = false; else if (on) c.lineTo(x, y); else { c.moveTo(x, y); on = true; }
    }
    c.stroke();
  }
}
function paint(cv, view, strokes, speed, fit) {
  const plans = strokes.map(([d, w], i) => plan(d, w, 77 + i * 131)); let done = false, raf = 0, W = 0;
  const ready = () => { const b = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; cv.width = Math.round(b.width * k); cv.height = Math.round(b.height * k); const c = cv.getContext('2d'); let sx = cv.width / view[0], sy = cv.height / view[1]; if (!fit) sx = sy = Math.min(sx, sy); c.setTransform(sx, 0, 0, sy, (cv.width - view[0] * sx) / 2, (cv.height - view[1] * sy) / (fit === 'name' ? 1 : 2)); return c; };
  const all = () => { const c = ready(); plans.forEach(s => lay(c, s, 0, s.n)); done = true; };
  const go = () => {
    if (done || raf) return; if (still) return all();
    const c = ready(); let k = 0, at = 0, last = 0;
    const tick = t => { const dt = Math.min(50, t - (last || t)); last = t; let left = Math.max(1, dt * speed); while (left > 0 && k < plans.length) { const s = plans[k], unit = Math.max(1.5, strokes[k][1] / 9), to = Math.min(s.n, at + Math.ceil(left / unit)); lay(c, s, at, to); left -= (to - at + 1) * unit; at = to; if (at >= s.n) { k++; at = 0; } } if (k < plans.length) raf = requestAnimationFrame(tick); else { done = true; raf = 0; } };
    raf = requestAnimationFrame(tick);
  };
  new ResizeObserver(() => { if ((done || raf) && Math.abs(cv.getBoundingClientRect().width - W) > 1) { cancelAnimationFrame(raf); raf = 0; all(); } }).observe(cv);
  return go;
}
const seenOnce = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.go(); seenOnce.unobserve(e.target); } }), { threshold: .3 });

/* My name, painted over the photo */
paint($('name'), [1000, 430], [
  ['M214 150 C160 92 62 118 54 204 C48 288 152 296 200 222 L214 132 C224 240 224 330 190 374 C152 418 84 404 60 356', 50],
  ['M352 124 C262 120 246 284 338 290 C436 294 444 126 346 124', 50],
  ['M500 128 C506 230 504 320 498 408', 50], ['M504 190 C530 104 668 104 662 206 C656 302 540 304 504 246', 50],
  ['M856 150 C796 96 706 132 704 210 C702 296 806 298 850 216', 50], ['M860 124 C854 196 856 262 896 286', 50],
  ['M958 22 C952 120 946 214 958 284', 50]
], 2.3, 'name')();

/* Stickers on my photo: they peel off by themselves, and you can peel or move them too */
const me = $('me'), again = $('again'), K = '#260a0c';
const poly = (n, a, b) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = i * Math.PI / n - Math.PI / 2; p[i ? 'lineTo' : 'moveTo'](100 + r * Math.cos(t), 100 + r * Math.sin(t)); } p.closePath(); return p; };
const disc = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; };
const word = (c, t, y, size, f = 'Shantell') => { c.fillStyle = K; c.font = `800 ${size}px ${f},Hanken,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 100, y); };
const daisy = new Path2D(); for (let i = 0; i < 6; i++) daisy.addPath(disc(100 + 38 * Math.cos(i * 1.0472), 100 + 38 * Math.sin(i * 1.0472), 27));
const line = (c, d, w) => { c.strokeStyle = K; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const kinds = {
  cool: [disc(100, 100, 66), '#ffc931', c => { c.fillStyle = K; c.fill(new Path2D('M40 78 H160 L154 104 C150 120 116 120 110 100 L104 88 H96 L90 100 C84 120 50 120 46 104 Z')); c.fillStyle = '#fff'; c.fill(new Path2D('M56 84 H70 L62 102 H55 Z M118 84 H132 L124 102 H117 Z')); line(c, 'M72 132 C88 148 116 146 130 126', 7); }],
  views: [poly(14, 76, 62), '#ffc931', c => { word(c, '1.5M', 92, 42); word(c, 'views', 122, 23); }],
  heart: [new Path2D('M100 162 C30 112 28 82 38 62 C52 36 88 40 100 68 C112 40 148 36 162 62 C172 82 170 112 100 162 Z'), '#ff6f9c', c => { c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(new Path2D('M56 84 C54 72 60 64 68 62')); }],
  play: [new Path2D('M40 46 H160 V154 H40 Z'), '#fff8ee', c => { c.fillStyle = '#f2472f'; c.fill(new Path2D('M40 46 H160 V72 H40 Z')); c.fillStyle = K; c.fill(new Path2D('M82 84 L128 113 L82 142 Z')); c.fillStyle = '#fff8ee'; for (let i = 0; i < 4; i++) c.fillRect(50 + i * 29, 53, 15, 12); }],
  rupee: [disc(100, 100, 62), '#8fe0b8', c => { c.strokeStyle = K; c.lineWidth = 4; c.stroke(disc(100, 100, 50)); line(c, 'M78 74 H124 M78 92 H124 M88 74 C118 72 118 110 82 110 L114 134', 9); }],
  pi: [new Path2D('M100 34 L166 100 L100 166 L34 100 Z'), '#b9a5ff', c => line(c, 'M68 84 C74 74 84 78 132 78 M88 80 C88 104 84 116 74 126 M116 80 C112 108 112 126 130 124', 11)],
  daisy: [daisy, '#fff8ee', c => { c.fillStyle = '#ffd9e6'; c.fill(daisy); c.fillStyle = '#ffc931'; c.fill(disc(100, 100, 23)); line(c, 'M92 95 V98 M108 95 V98 M92 106 C97 112 104 112 108 106', 4); }],
  hi: [new Path2D('M34 48 H166 V128 H104 L76 160 L78 128 H34 Z'), '#7cc4ff', c => word(c, 'hi!', 92, 56)],
  bolt: [new Path2D('M114 26 L52 110 H94 L80 174 L150 82 H106 Z'), '#ff8a3c', () => {}]
};
/* kind, x, y, size, tilt, peel direction, leaves by itself? */
const spots = [['cool', .37, .35, .2, -12, 24, 1], ['daisy', .61, .43, .17, 10, -28, 1], ['heart', .3, .55, .16, -10, 36, 1], ['views', .47, .22, .21, 8, -16, 1], ['pi', .47, .52, .14, 12, 30, 1], ['play', .7, .55, .16, -7, -34, 1], ['rupee', .745, .73, .15, 9, 20, 1], ['hi', .69, .17, .17, 7, -22, 0], ['bolt', .9, .86, .15, 12, -30, 0]];
if (innerWidth <= 800) { Object.assign(spots[6], [, .31, .12]); Object.assign(spots[8], [, .84, .56]); }
const ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
const run = (ms, f) => new Promise(ok => { const t0 = performance.now(), go = t => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); f(p); p < 1 ? requestAnimationFrame(go) : ok(); }; requestAnimationFrame(go); });
let stuck = [], round = 0;
function sticker([kind, x, y, size, tilt, dir, auto]) {
  const el = document.createElement('button'), front = document.createElement('canvas'), back = document.createElement('canvas'), [shape, fill, art] = kinds[kind];
  el.type = 'button'; el.className = 'st'; el.setAttribute('aria-label', 'Peel off a sticker'); el.style.cssText = `left:${(x - size / 2) * 100}%;top:${y * 100}%;width:${size * 100}%;aspect-ratio:1;`;
  for (const cv of [front, back]) {
    cv.width = cv.height = 360; const c = cv.getContext('2d'); c.scale(1.8, 1.8); c.translate(100, 100); c.rotate((tilt - dir) * Math.PI / 180); c.translate(-100, -100); c.lineJoin = 'round'; c.lineWidth = 17;
    if (cv === front) { c.shadowColor = 'rgb(20 5 5/.45)'; c.shadowBlur = 9; c.shadowOffsetY = 4; c.fillStyle = c.strokeStyle = '#fff'; c.stroke(shape); c.shadowColor = 'transparent'; c.fill(shape); c.fillStyle = fill; c.fill(shape); art(c); }
    else { const g = c.createLinearGradient(0, 20, 0, 180); g.addColorStop(0, '#cfc6bd'); g.addColorStop(.5, '#f4efe9'); g.addColorStop(1, '#ffffff'); c.fillStyle = c.strokeStyle = g; c.stroke(shape); c.fill(shape); }
  }
  el.append(front, back);
  const s = { el, auto, dx: 0, dy: 0, off: false, f: 0, w: 0 };
  const set = (f, rx = 0, ry = 0, rot = 0) => { s.f = f; const S = el.clientWidth; front.style.clipPath = `inset(0 0 ${f * 100}% 0)`; back.style.clipPath = `inset(${(1 - f) * 100}% 0 0 0)`; back.style.transform = `matrix(1,0,0,-1,0,${2 * S * (1 - f)})`; back.style.opacity = f > .002 ? 1 : 0; el.style.transform = `translate(${s.dx + rx}px,calc(-50% + ${s.dy + ry}px)) rotate(${dir + rot}deg)`; };
  s.set = set; set(0);
  s.peel = async () => {
    if (s.off) return; s.off = true; el.disabled = true; const me0 = round, from = s.f, side = dir > 0 ? 1 : -1;
    await run(620, p => set(from + (1 - from) * ease(p), 0, -14 * ease(p))); if (me0 !== round) return;
    const fall = me.clientHeight * 1.25;
    await run(900, p => set(1, side * 150 * p, -14 - 90 * p + fall * p * p * 1.1, side * 200 * p));
    el.style.visibility = 'hidden'; if (me0 === round && stuck.every(q => q.off)) again.hidden = false;
  };
  let hold = null;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || s.off) return; el.setPointerCapture(e.pointerId); hold = [e.clientX - s.dx, e.clientY - s.dy, false]; set(.28); el.style.zIndex = 5; });
  el.addEventListener('pointermove', e => { if (!hold) return; const a = e.clientX - hold[0], b = e.clientY - hold[1]; if (Math.hypot(a - s.dx, b - s.dy) > 5) hold[2] = true; if (hold[2]) { s.dx = a; s.dy = b; set(.28); } });
  const drop = () => { if (hold) { s.moved = hold[2]; hold = null; if (s.moved) run(220, p => set(.28 * (1 - p))); } };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', () => { drop(); if (!s.off) set(0); });
  el.addEventListener('click', () => { if (s.moved) { s.moved = false; return; } if (still) { s.off = true; el.style.visibility = 'hidden'; if (stuck.every(q => q.off)) again.hidden = false; } else s.peel(); });
  me.append(el); return s;
}
async function stick(first) {
  const mine = ++round; again.hidden = true; stuck.forEach(s => s.el.remove());
  stuck = spots.filter(s => !still || !s[6]).map(sticker);
  if (still) return;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (!first) { stuck.forEach((s, i) => { s.el.style.visibility = 'hidden'; setTimeout(() => { if (mine === round) { s.el.style.visibility = ''; run(260, p => s.set(.5 * (1 - p))); } }, i * 110); }); await wait(1100); }
  await wait(1700);
  for (const s of stuck) { if (mine !== round) return; if (s.auto && !s.off) { s.peel(); await wait(520); } }
}
again.onclick = () => stick(false);
Promise.race([Promise.all([document.fonts.load('800 40px Shantell', '1.5M views hi!'), me.firstElementChild.decode?.().catch(() => {})]), new Promise(r => setTimeout(r, 2500))]).then(() => stick(true));

/* Rings round the numbers */
document.querySelectorAll('.ring span').forEach(s => { const c = document.createElement('canvas'); c.ariaHidden = 'true'; s.append(c); c.go = paint(c, [400, 150], [['M330 22 C210 2 40 14 18 72 C2 130 170 146 260 138 C370 128 410 86 372 46 C340 16 230 10 150 20', 7]], 1.6, 'x'); seenOnce.observe(c); });

/* Drawings */
const dot = (x, y, r) => `M${x + r} ${y} A${r} ${r} 0 1 1 ${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y}`;
const chain = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (i / 14), x = 250 - Math.cos(t) * 185, y = 40 + Math.sin(t) * 265; if (i !== 7) chain.push([dot(x, y, 12), 9]); }
const art = {
  necklace: [[500, 500], [...chain, [dot(250, 318, 13), 9], ['M250 352 C226 312 158 326 164 378 C170 424 224 446 250 478 C276 446 330 424 336 378 C342 326 274 312 250 352', 20], ['M214 372 C204 380 204 394 212 404', 9]]],
  mail: [[500, 500], [['M70 170 L432 150 L446 388 L84 404 L70 168', 20], ['M76 176 C150 236 206 276 262 296 C320 262 376 212 430 158', 18], ['M90 396 L206 282', 11], ['M440 380 L318 272', 11], ['M28 232 L52 231', 11], ['M8 290 L56 288', 11], ['M30 346 L60 344', 11], [dot(426, 128, 24), 22]]],
  /* aramandi: heels together, knees out, one arm up */
  dance: [[500, 560], [
    [dot(250, 96, 34), 14], [dot(250, 46, 13), 15], ['M250 132 L250 158', 15],
    ['M206 168 C236 158 268 158 296 168 L280 276 C262 284 240 284 222 276 L206 168', 16],
    ['M208 170 C160 176 120 160 96 128 C100 96 128 70 158 44', 17], ['M158 44 L146 22 M158 44 L164 18 M158 44 L180 30', 8],
    ['M294 170 C340 186 384 190 430 176', 17], ['M430 176 L456 160 M430 176 L460 176 M430 176 L454 192', 8],
    ['M226 282 C176 292 118 316 82 356 C124 398 180 428 226 470', 20], ['M276 282 C326 292 384 316 420 356 C378 398 322 428 276 470', 20],
    ['M250 290 C238 330 236 372 250 410 C264 372 262 330 250 290', 10], ['M250 302 L214 384 M250 302 L286 384', 8],
    ['M228 472 C196 482 162 486 130 484', 17], ['M274 472 C306 482 340 486 372 484', 17],
    ['M218 444 L238 456 M284 444 L264 456', 8], ['M40 522 C170 510 330 530 464 516', 13]]]
};
document.querySelectorAll('.art').forEach(c => { const [v, s] = art[c.dataset.art]; c.go = paint(c, v, s.flatMap(([d, w]) => d.split(/(?=M)/).map(x => [x.trim(), w])), 1.9); seenOnce.observe(c); });

/* The Reel and its notes */
const v = $('vid'), scrub = $('scrub'), play = $('play'), cover = $('cover');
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
beats.forEach(b => { const e = document.createElement('button'); e.type = 'button'; e.textContent = b[0] + 's'; e.setAttribute('aria-label', 'Go to ' + b[0] + ' seconds, ' + b[1]); e.onclick = () => seek(b[0] + .05); $('ticks').append(e); });
const show = t => { let b = 0; beats.forEach((x, i) => { if (t >= x[0]) b = i; }); $('sec').textContent = Math.floor(t); if (b !== cur) { cur = b; $('bt').textContent = beats[b][1]; $('bp').textContent = beats[b][2]; [...$('ticks').children].forEach((e, i) => e.setAttribute('aria-current', i === b)); } };
const seek = t => { v.currentTime = t; scrub.value = t; show(+t); };
const tick = () => { scrub.value = v.currentTime; show(v.currentTime); raf = requestAnimationFrame(tick); };
const taps = [...document.querySelectorAll('.tap')];
const hush = keep => { taps.forEach(t => { const x = t.firstElementChild; if (x !== keep) { x.muted = true; t.lastElementChild.textContent = 'Tap for sound'; } }); if (keep !== v) v.pause(); };
v.addEventListener('play', () => { cancelAnimationFrame(raf); tick(); play.textContent = 'Pause'; cover.classList.add('on'); cover.setAttribute('aria-label', 'Pause the Reel'); });
v.addEventListener('pause', () => { cancelAnimationFrame(raf); play.textContent = 'Play'; cover.classList.remove('on'); cover.setAttribute('aria-label', 'Play the Reel'); });
play.onclick = cover.onclick = () => { if (v.paused) { hush(v); v.play(); } else v.pause(); };
scrub.addEventListener('input', () => seek(+scrub.value)); show(0);
new IntersectionObserver(e => { if (!e[0].isIntersecting) v.pause(); }).observe(document.querySelector('.stage'));
const near = new IntersectionObserver(es => es.forEach(e => { const x = e.target.firstElementChild; if (e.intersectionRatio > .5 && !still) x.play().catch(() => {}); else x.pause(); }), { threshold: [0, .51] });
taps.forEach(t => { near.observe(t); const x = t.firstElementChild; t.onclick = () => { if (x.muted || x.paused) { iv.pause(); hush(x); x.muted = false; x.currentTime = 0; x.play(); t.lastElementChild.textContent = 'Sound on'; } else { x.muted = true; t.lastElementChild.textContent = 'Tap for sound'; } }; });

/* My intro, played right here */
const iv = $('iv'), ivgo = $('ivgo');
const parts = [[0, 'The boy who stopped dancing'], [15, "Hi, I'm Gopal"], [25, 'A jewellery page at 17'], [60, 'The mistake that taught me most'], [86, 'A template becomes a business'], [110, 'Why marketing'], [132, 'Starting again, with proof'], [150, 'What I bring to a team']];
const begin = at => { if (at !== undefined) iv.currentTime = at; hush(iv); v.pause(); ivgo.hidden = true; iv.controls = true; iv.play().catch(() => {}); };
parts.forEach(([at, name]) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}</b><span></span>`; b.lastChild.textContent = name; b.onclick = () => { begin(at); iv.parentElement.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }; li.append(b); $('jump').append(li); });
iv.addEventListener('timeupdate', () => [...$('jump').children].forEach((li, i) => li.firstChild.setAttribute('aria-current', iv.currentTime >= parts[i][0] && iv.currentTime < (parts[i + 1] || [1e9])[0])));
iv.addEventListener('ended', () => { ivgo.hidden = false; iv.controls = false; iv.currentTime = 0; });
ivgo.onclick = () => begin();
for (const x of [v, ...taps.map(t => t.firstElementChild)]) x.addEventListener('volumechange', () => { if (!x.muted && !x.paused) iv.pause(); });
v.addEventListener('play', () => iv.pause());
document.querySelectorAll('.watch').forEach(w => w.addEventListener('click', e => { e.preventDefault(); begin(); iv.parentElement.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }));

/* Real screenshots, full size */
const box = $('box');
document.querySelectorAll('.proof').forEach(p => p.onclick = () => { $('big').src = p.dataset.img; $('big').alt = p.dataset.alt; box.showModal(); });
$('shut').onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); });
}
