// Sparks on hover, and a power burst on press. Links to other sites dissolve the screen, then open in a new tab.
const P = 4, CELL = 6, COLOURS = ['#ffb45e', '#ffb45e', '#b58cff', '#7a2cfc', '#efe6ff'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const cv = document.createElement('canvas'), cx = cv.getContext('2d');
cv.className = 'fx';
cv.setAttribute('aria-hidden', 'true');
cv.hidden = true;
document.body.append(cv);

let bits = [], rings = [], wipe = null, busy = false, frame = 0, last = 0, W = 0, H = 0;
const px = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };

function start() {
  if (frame) return;
  cv.hidden = false;
  const w = Math.ceil(innerWidth / P), h = Math.ceil(innerHeight / P);
  if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; }
  last = performance.now();
  frame = requestAnimationFrame(draw);
}

function sparks(x, y, count, force) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 6.283, v = force * (.3 + Math.random() * .7);
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - force * .35, life: 1, fade: 1.4 + Math.random() * 1.6, size: 1 + Math.random() * 2.4 | 0, c: COLOURS[Math.random() * COLOURS.length | 0] });
  }
  start();
}

function dissolve(x, y) {
  const cells = [], far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
  for (let cy = 0; cy < H; cy += CELL) for (let ccx = 0; ccx < W; ccx += CELL)
    cells.push([ccx, cy, Math.hypot(ccx - x, cy - y) / far * .6 + Math.random() * .28]);
  wipe = { cells, t: 0, out: false };
}

function draw(now) {
  // A capped step means a hidden tab resumes where it stopped, so the page rebuilds when you return.
  const dt = Math.min(now - last, 40) / 1000;
  last = now;
  cx.clearRect(0, 0, W, H);
  if (wipe) {
    wipe.t = Math.min(1, wipe.t + dt / (wipe.out ? .55 : .4));
    for (const [x, y, at] of wipe.cells) {
      const age = wipe.t - at;
      if (wipe.out ? age < .1 : age > 0) px(x, y, CELL, CELL, (wipe.out ? age > 0 : age < .06) ? '#b58cff' : (wipe.out ? age > -.06 : age < .12) ? '#7a2cfc' : '#05030f');
    }
    if (wipe.out && wipe.t === 1) wipe = null;
  }
  rings = rings.filter(r => (r.t += dt / .45) < 1);
  for (const r of rings) {
    const R = r.r * (1 - (1 - r.t) ** 3), size = Math.ceil(3 * (1 - r.t));
    for (let a = 0; a < 6.283; a += 1 / Math.max(R, 1)) px(r.x + Math.cos(a) * R, r.y + Math.sin(a) * R, size, size, r.t < .4 ? '#efe6ff' : '#b58cff');
  }
  bits = bits.filter(b => (b.life -= dt * b.fade) > 0);
  for (const b of bits) {
    b.vy += 130 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.life > .3 || Math.random() > .4) px(b.x, b.y, b.size, b.size, b.c);
  }
  frame = wipe || rings.length || bits.length ? requestAnimationFrame(draw) : 0;
  cv.hidden = !frame; // an idle full-screen layer still costs the GPU
}

function open(url) {
  const tab = window.open(url, '_blank');
  if (tab) tab.opener = null; else location.href = url;
}

for (const link of document.querySelectorAll('a')) {
  link.addEventListener('pointerenter', e => {
    if (reduce.matches || e.pointerType !== 'mouse' || busy || !link.matches('.btn')) return;
    const b = link.getBoundingClientRect();
    for (const x of [b.left, b.right]) sparks(x / P, (b.top + b.height / 2) / P, 7, 45);
  });
  link.addEventListener('click', e => {
    // Modified clicks and reduced motion keep the browser's own behaviour.
    if (reduce.matches || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (busy) return e.preventDefault();
    const b = link.getBoundingClientRect(), x = (e.detail ? e.clientX : b.left + b.width / 2) / P, y = (e.detail ? e.clientY : b.top + b.height / 2) / P;
    sparks(x, y, 46, 110);
    rings.push({ x, y, r: 46, t: 0 }, { x, y, r: 90, t: -.18 });
    link.classList.add('zap');
    setTimeout(() => link.classList.remove('zap'), 420);
    const away = link.protocol.startsWith('http') && link.host !== location.host;
    if (!away && link.protocol !== 'mailto:') return;
    e.preventDefault();
    busy = true;
    if (away) setTimeout(() => { dissolve(x, y); start(); }, 160);
    // Well inside the time browsers still count this as the visitor's own click.
    setTimeout(() => {
      busy = false;
      if (wipe) { wipe.out = true; wipe.t = 0; }
      if (away) open(link.href); else location.href = link.href;
    }, away ? 600 : 320);
  });
}
