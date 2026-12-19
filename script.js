// Necklace: 191 beads on three hanging strands, 75 filled
(() => {
  const s = document.getElementById('strand'), ns = 'http://www.w3.org/2000/svg';
  const add = (n, a) => { const e = document.createElementNS(ns, n); for (const k in a) e.setAttribute(k, a[k]); s.append(e); return e; };
  const strands = [[47, 150, 170], [63, 70, 330], [81, 8, 510]];
  let n = 0;
  strands.forEach(([count, x0, drop]) => {
    const x1 = 640 - x0, y0 = 14, pts = [], N = 600;
    const at = t => { const x = x0 + (x1 - x0) * t, u = 2 * t - 1; return [x, y0 + drop * (1 - Math.pow(Math.abs(u), 2.5))]; };
    let len = 0, prev = at(0); const L = [[0, prev]];
    for (let i = 1; i <= N; i++) { const p = at(i / N); len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); L.push([len, p]); prev = p; }
    add('path', { d: 'M' + L.map(l => l[1].map(v => v.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: '#e9b44c', 'stroke-width': 2 });
    const step = len / (count - 1), r = Math.min(step * .46, 8.6);
    for (let i = 0, j = 0; i < count; i++) {
      while (j < L.length - 1 && L[j][0] < i * step - .01) j++;
      const mine = n < 75; n++;
      add('circle', { cx: L[j][1][0].toFixed(1), cy: L[j][1][1].toFixed(1), r: r.toFixed(1), fill: mine ? '#d10f5f' : '#fff', stroke: mine ? '#d10f5f' : '#0a4a33', 'stroke-width': 1.6 });
    }
  });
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
