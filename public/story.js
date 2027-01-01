// The pixel world behind the page. Scenery is drawn in blocks of P css pixels, on two small canvases the browser
// enlarges. The portraits lie in the page between them, so the browser scrolls them itself and they stay sharp.
// Main-layer positions come from the sections' real offsets, so scenery and text stay together.
import * as heroes from './heroes.js';

const R = 2; // canvas pixels per block: the characters stand on half blocks
const [view, over] = document.querySelectorAll('.view'), far = view.firstChild, near = over.firstChild;
const behind = far.getContext('2d', { alpha: false }), front = near.getContext('2d');
let cx = behind;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
root.classList.add('js');

const C = {
  n0: '#05030f', n1: '#0d0824', n2: '#160d38', n3: '#21134f', v1: '#33197a', v2: '#5022b8', violet: '#7a2cfc',
  lilac: '#b58cff', pale: '#efe6ff', amber: '#ffb45e', skin: '#f0904a', pcb: '#1d5247', pcb2: '#2f7a66', red: '#ff4f5e',
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const snap = v => Math.round(v * R) / R;
const ease = t => t * t * (3 - 2 * t);
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const painter = g => (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const fresh = [];
const layer = (w, h, paint) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
  const g = c.getContext('2d');
  paint(painter(g), g, c.width, c.height);
  fresh.push(c);
  return c;
};
const sprite = (rows, colours) => layer(Math.max(...rows.map(r => r.length)), rows.length, r =>
  rows.forEach((row, y) => [...row].forEach((k, x) => colours[k] && r(x, y, 1, 1, colours[k]))));

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (w, h, stops) => layer(w, h, (_, g, W, H) => {
  const rgb = stops.map(s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)));
  const img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = y / H * (stops.length - 1), i = Math.floor(t);
    const c = rgb[t - i > (BAYER[(y % 4) * 4 + x % 4] + .5) / 16 ? i + 1 : i];
    img.data.set([...c, 255], (y * W + x) * 4);
  }
  g.putImageData(img, 0, 0);
});

const MAKER = sprite([
  '...hhhhhh', '..hhhhhhhh', '.hhhhhhhhhh', '.hhhhhhhsss', '.hhhssgggsg', '.hhssssgsgss', '..hsssssssss', '..hsssshhhs', '...sshhhhh', '....sshh',
  '...pqpwwp', '..pqpqpwpq', '..qpqpqpqp', '..pqpqpqpppp', '..qpqpqpqqqqss', '..pqpqpqp', '..qpqpqpq', '..jjjjjjjjj', '..jjjjjjjjjj', '........jjj', '........jjj', '........jjj', '........nnnn',
], { h: '#17102b', s: C.skin, g: C.n0, p: '#2c2547', q: '#9384bd', w: C.pale, j: '#41319a', n: C.n0 });
const AUTO = sprite([
  '......kkkkkkkkkkkk', '....kkkkkkkkkkkkkkkk', '...kk..kk......kkkkkk', '..kk...kk......kkkkkk', '..k....kk......kkkkkk', '.kk....kk......kkkkkk',
  '.yyyyyyyy......yyyyyyy', 'yyyyyyyyyyyyyyyyyyyyyyy', 'Lyyyyyyyyyyyyyyyyyyyyyy', 'yyyyyyyyyyyyyyyyyyyyyyy', '.yywwwyyyyyyyyyywwwwyy', '..wwwww........wwwww', '...www..........www',
], { k: '#1b1238', y: '#e08a2e', L: C.pale, w: C.n0 });
// A pale outline lifts the characters off the dark scenery.
const hero = (key, swap, flip) => {
  const c = sprite(heroes[key][0], { ...heroes[key][1], ...swap });
  return layer(c.width + 2, c.height + 2, (_, g, w, h) => {
    if (flip) { g.translate(0, h); g.scale(1, -1); }
    for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(c, x, y);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = C.pale; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; g.drawImage(c, 1, 1);
  });
};
const IRON = hero('IRON'), SPIDER = hero('SPIDER', {}, true), THOR = hero('THOR'), HULK = hero('HULK'), LOKI = hero('LOKI'), DOOM = hero('DOOM'), DOOM_BLINK = hero('DOOM', { E: '#0b0716' });
const CHIP = layer(27, 27, r => {
  for (let i = 0; i < 4; i++) {
    const p = 6 + i * 4;
    r(p, 0, 2, 27, C.lilac); r(0, p, 27, 2, C.lilac);
  }
  r(4, 4, 19, 19, C.violet); r(5, 5, 17, 17, C.n0); r(8, 8, 11, 11, C.v2); r(9, 9, 9, 9, C.violet); r(10, 10, 3, 2, C.pale);
});

// Old tech buried in the walls on the way down.
const RELICS = [
  layer(30, 26, r => { r(1, 0, 28, 21, '#8d7fb5'); r(1, 0, 28, 1, C.pale); r(4, 3, 19, 14, C.n0); r(5, 4, 17, 12, C.pcb); r(7, 6, 9, 1, '#7dffc4'); r(7, 9, 12, 1, '#7dffc4'); r(7, 12, 5, 1, '#7dffc4'); r(25, 5, 2, 2, C.amber); r(6, 21, 18, 2, '#5b4d85'); r(3, 23, 24, 3, '#8d7fb5'); }),
  layer(22, 22, r => { r(0, 0, 22, 22, C.v2); r(0, 0, 22, 1, C.lilac); r(5, 0, 12, 8, '#9d93bd'); r(12, 1, 3, 6, C.n1); r(3, 11, 16, 11, C.pale); r(5, 14, 12, 1, C.v2); r(5, 17, 9, 1, C.v2); }),
  layer(32, 20, r => { r(0, 0, 32, 20, '#c9743a'); r(0, 0, 32, 1, C.amber); r(3, 3, 26, 10, C.pale); r(7, 6, 5, 5, C.n0); r(20, 6, 5, 5, C.n0); r(12, 7, 8, 3, C.n2); r(7, 16, 18, 4, '#6e3a2a'); }),
  layer(14, 28, r => { r(9, 0, 3, 5, '#5b4d85'); r(0, 3, 14, 25, '#41319a'); r(0, 3, 14, 1, C.lilac); r(2, 6, 10, 7, '#9fd06a'); r(3, 8, 5, 1, C.n0); for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) r(2 + x * 4, 15 + y * 3, 2, 2, C.pale); }),
];

const load = src => new Promise(done => { const i = new Image(); i.onload = () => i.decode().then(() => done(i), () => done(i)); i.onerror = () => done(null); i.src = src; });
const photos = Promise.all([load('portrait-open.webp'), load('portrait-placed.webp')]);

const S = 1.5; // character scale
let P, W, H, Y, wide, T, w, tick = 0, time = 0, look = 0, seen = [0, 0];

function skyline(seed, tallest, body, edge, lamps) {
  const rnd = random(seed), width = W + 24, lit = [], roofs = [];
  const wins = [];
  const base = layer(width, tallest, r => {
    for (let x = -4; x < width;) {
      const bw = 14 + rnd() * 22 | 0, bh = tallest * (.45 + rnd() * .5) | 0, top = tallest - bh;
      r(x, top, bw, bh, body); r(x, top, bw, 1, edge); r(x, top, 1, bh, edge);
      roofs.push([x + bw / 2, top, bw]);
      if (rnd() > .5) { r(x + bw / 2, top - 9, 1, 9, edge); r(x + bw / 2 - 2, top - 7, 5, 1, edge); }
      else if (rnd() > .4) { r(x + 4, top - 6, 7, 4, body); r(x + 4, top - 6, 7, 1, edge); r(x + 5, top - 2, 1, 2, edge); r(x + 9, top - 2, 1, 2, edge); }
      for (let wy = top + 5; wy < tallest - 6; wy += 6) for (let wx = x + 4; wx < x + bw - 3; wx += 5) {
        r(wx, wy, 2, 3, C.n1);
        if (rnd() > .35) wins.push([wx, wy, lamps[rnd() * lamps.length | 0], rnd() * 5 | 0]);
      }
      x += bw + (rnd() > .7 ? 2 : 0);
    }
  });
  // One finished picture for each step of the lights coming on.
  for (let i = 0; i < 6; i++) lit.push(layer(width, tallest, (r, g) => { g.drawImage(base, 0, 0); wins.forEach(([x, y, c, k]) => k < i && r(x, y, 2, 3, c)); }));
  return { base, lit, roofs };
}

function deadBoard(r, x, y, rnd) {
  r(x, y, 34, 17, C.pcb); r(x, y, 34, 1, C.pcb2); r(x + 1, y + 15, 32, 1, C.n1);
  for (let i = 0; i < 4; i++) r(x + 3 + i * 7, y + 3 + rnd() * 8, 4, 3, C.n1);
  for (let i = 0; i < 3; i++) r(x + 2, y + 5 + i * 4, 10 + rnd() * 18, 1, C.pcb2);
  const b = 10 + rnd() * 12;
  r(x + b, y + 4, 7, 6, C.n0); r(x + b + 2, y + 2, 3, 10, C.n0); r(x + b + 3, y + 6, 1, 2, C.red);
  for (let i = 0; i < 6; i++) r(x + b + 5 + i, y + 9 + i + (i % 2), 1, 2, C.n0);
}

function room(r, x, y, rw) {
  r(x - 3, y - 3, rw + 6, 72, C.v1); r(x, y, rw, 62, '#2a1445'); r(x, y + 62, rw, 4, C.v2);
  for (let i = 0; i < rw; i += 12) r(x + i, y, 1, 62, '#341a55');
  for (let i = 0; i < 26; i++) r(x + rw * .55 - 6 - i * .9, y + 15 + i, 13 + i * 1.8, 1, i % 2 ? '#5a3050' : '#4a2650');
  r(x + rw * .55, y, 1, 11, C.n0); r(x + rw * .55 - 5, y + 11, 11, 4, C.amber);
  r(x + 6, y + 18, 26, 2, C.v2); [C.pcb2, C.violet, C.amber, C.lilac].forEach((c, i) => r(x + 8 + i * 6, y + 12 - i % 2 * 2, 4, 6 + i % 2 * 2, c));
  r(x + 8, y + 26, 18, 12, C.pcb); r(x + 10, y + 28, 5, 4, C.n0); r(x + 17, y + 30, 7, 1, C.pcb2); r(x + 12, y + 34, 11, 1, C.pcb2);
  const d = x + rw * .5;
  r(d, y + 44, rw * .44, 3, '#a05a34'); r(d + 3, y + 47, 2, 15, '#6e3a2a'); r(d + rw * .44 - 5, y + 47, 2, 15, '#6e3a2a');
  r(d + rw * .44 - 20, y + 29, 17, 12, C.n0); r(d + rw * .44 - 13, y + 41, 3, 3, C.n0);
  r(d + 4, y + 42, 11, 2, C.pcb2);
  r(d - 16, y + 51, 11, 2, C.v2); r(d - 17, y + 38, 2, 15, C.v2); r(d - 11, y + 53, 1, 9, C.v2);
}

// Walks a trace pixel by pixel: steps are [dx, dy, length].
function route(x, y, steps) {
  const pts = [];
  for (const [dx, dy, n] of steps) for (let i = 0; i < n; i++) pts.push([x += dx, y += dy]);
  return pts;
}

async function build() {
  const [open, placed] = await photos;
  const vw = view.clientWidth, full = view.clientHeight, css = getComputedStyle(view), vh = full - parseFloat(css.paddingBottom);
  P = vw < 700 ? 3 : Math.max(3, Math.round(Math.max(vh / 220, vw / 440)));
  W = Math.ceil(vw / P); H = Math.ceil(vh / P); Y = Math.ceil(full / P); // scenes are composed for H and painted down to Y
  for (const g of [behind, front]) {
    g.canvas.width = W * R; g.canvas.height = Y * R;
    g.canvas.style.width = W * P + 'px'; g.canvas.style.height = Y * P + 'px';
    g.scale(R, R); g.imageSmoothingEnabled = false;
  }
  wide = vw >= 960;
  T = Object.fromEntries([...document.querySelectorAll('section')].map(s => [s.id, s.offsetTop / P]));
  const end = root.scrollHeight / P, G = T.dig, B = T.board, rnd = random(7);
  w = { G, B, end, lift: -parseFloat(css.top) / P, last: Math.max(0, root.scrollHeight - full) / P, floor: document.querySelector('footer').offsetTop / P };

  w.sky = dither(W, H * 1.4 + Y - H, [C.n0, C.n1, C.n2, '#2d1668', '#5e2590', '#b04a86', '#ff9a5e']);
  const text = document.querySelector('#sky p').getBoundingClientRect(), textTop = (text.top + scrollY) / P;
  w.stars = Array.from({ length: W * H / 420 | 0 }, () => [rnd() * W, rnd() * H * .85, rnd() > .85 ? 2 : 1, rnd() * 40 | 0])
    .filter(([x, y]) => x > text.right / P + 4 || y < textTop - 6 || y > textTop + text.height / P + 6);
  w.clouds = Array.from({ length: 6 }, (_, i) => ({ x: rnd() * W, y: H * (.35 + i * .2), c: layer(70, 12, r => {
    for (let k = 0; k < 6; k++) { const cw = 18 + rnd() * 26; r(rnd() * (70 - cw), 2 + k * 1.6, cw, 3, k < 2 ? '#4b2a8c' : '#2d1a63'); }
  }) }));

  const M = w.M = Math.round(wide ? Math.min(W * .4, H * .64) : Math.min(W * .74, H * .36));
  // Drawn once, at the exact size of the screen's pixels, and placed in page coordinates.
  const dpr = Math.min(devicePixelRatio, 3);
  const portrait = (img, [x, y], halo) => {
    const el = document.createElement('div'), c = layer(M * P * dpr, M * P * dpr, (_, g, size) => { if (img) { g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, size, size); } });
    el.className = 'portrait';
    el.style.cssText = `left: ${snap(x - M / 2) * P}px; top: ${snap(y - M / 2) * P}px; width: ${M * P}px; height: ${M * P}px`;
    if (halo) el.append(halo);
    el.append(c); over.before(el);
    return el;
  };
  document.querySelectorAll('.portrait').forEach(e => e.remove());
  const halo = layer(M * 1.34, M * 1.34, (_, g, size) => {
    g.fillStyle = C.violet;
    for (const [R, a] of [[1.32, .1], [1.18, .16], [1.07, .25]]) { g.globalAlpha = a; g.beginPath(); g.arc(size / 2, size / 2, M / 2 * R, 0, 7); g.fill(); }
  });
  w.moonAt = wide ? [W * .74, H * .47] : [W * .5, H * .74];
  w.faceAt = [wide ? W * .72 : W * .5, T.end + H * (wide ? .5 : .3)];
  halo.className = 'halo';
  w.moon = portrait(open, w.moonAt, halo); w.face = portrait(placed, w.faceAt);

  w.city = [
    { s: .45, ...skyline(11, H * 1.2, '#2a1560', '#3d2085', [C.lilac, '#8a5cf0']) },
    { s: .7, ...skyline(23, H * .9, '#1c0f45', '#33197a', [C.amber, C.lilac, C.amber]) },
    { s: 1, ...skyline(42, H * .72, C.n1, C.n3, [C.amber, C.amber, C.pale]) },
  ];

  // On narrow screens the portrait sits low, so the far row starts beneath it.
  const [row] = w.city, roof = Math.min(...row.roofs.map(q => q[1]));
  if (!wide) row.s = clamp((w.moonAt[1] + M * .42 - H + row.base.height - roof) / (G - H), row.s, .68);

  const sag = x => 12 - ((x / W - .5) ** 2) * 46;
  w.sag = sag;
  w.wires = layer(W, 28, r => { for (let k = 0; k < 3; k++) for (let x = 0; x < W; x++) r(x, k * 7 + sag(x), 1, 1, C.n0); });

  // Thor takes the free rooftop nearest his side of the middle row.
  const spot = W * (wide ? .3 : .22) + 12;
  w.thor = w.city[1].roofs.filter(q => q[2] > 17 && q[0] > 20 && q[1] > 34).sort((a, b) => Math.abs(a[0] - spot) - Math.abs(b[0] - spot))[0];

  // The chip's path across the screen, by scroll depth.
  w.F = { x: Math.round(W * .5), y: Math.round(B + H * (wide ? 1.35 : 1.5)) };
  w.dust = Array.from({ length: 70 }, () => [rnd() * W, rnd() * H, .4 + rnd() * 1.3]);
  w.land = w.F.y - H * .45;
  // The dead boards sit low enough for Hulk to jump clear of the text box, and on phones the chip swings round him.
  const box = document.querySelector('#dig .box').getBoundingClientRect(), pile = 65, leap = 45;
  const ly = Math.round(wide ? H * 1.02 : Math.max(H * 1.6, (box.bottom + scrollY) / P - G + leap + pile + 12));
  w.hulk = [Math.round(W * .03 + 46), ly - pile];
  const meet = G + w.hulk[1] - 14 - H * .45;
  w.path = [[0, wide ? .47 : .86], [T.city + H * .4, .6], [G - H * .45, .5], ...(wide ? [[G + H * .6, .46]] : [[meet - H * .2, .82], [meet + H * .25, .82]]), [T.lab + H * .5, wide ? .47 : .5], [T.lab + H * (wide ? .8 : .95), wide ? .47 : .89], [w.land - H * .4, .5]];

  const deep = B - G;
  w.back = layer(W + 24, deep + Y, (r, g, bw, bh) => {
    r(0, 0, bw, bh, C.n1);
    for (let y = 0; y < bh; y += 9 + rnd() * 14) r(0, y, bw, 2 + rnd() * 5, rnd() > .5 ? '#110a2e' : '#0a061c');
    for (let i = 0; i < 26; i++) route(rnd() * bw | 0, rnd() * bh | 0, [[0, 1, 20 + rnd() * 50], [rnd() > .5 ? 1 : -1, 1, 8 + rnd() * 20], [0, 1, 20 + rnd() * 60]]).forEach(([x, y]) => r(x, y, 1, 1, '#2f1b70'));
  });
  const walls = (seed, reach, body, edge, speck, height) => layer(W + 24, height, (r, g, ww, wh) => {
    const n = random(seed);
    let a = reach, b = reach;
    for (let y = 0; y < wh; y += 3) {
      a = clamp(a + (n() - .5) * 7, reach * .5, reach * 1.7); b = clamp(b + (n() - .5) * 7, reach * .5, reach * 1.7);
      r(0, y, a, 3, body); r(a - 2, y, 2, 3, edge); r(ww - b, y, b, 3, body); r(ww - b, y, 2, 3, edge);
      if (n() > .6) { r(n() * a * .8, y, 2 + n() * 4, 2, speck); r(ww - n() * b * .8, y, 2 + n() * 4, 2, speck); }
    }
  });
  w.mid = walls(5, W * .19, '#150c36', '#22135a', '#1c1047', deep + Y);
  w.front = walls(9, W * .08, C.n3, C.v1, '#2c1a66', deep);

  // Street, dead boards and workshop sit on the main layer.
  const hole = 25, roomW = Math.min(124, W - 24);
  w.room = { x: Math.round(wide ? W * .92 - roomW : (W - roomW) / 2), y: Math.round(T.lab - G + H * (wide ? .72 : 1.2)), w: roomW };
  w.under = layer(W, deep, (r, g) => {
    r(0, 0, W, 13, '#3b2380'); r(0, 0, W, 2, C.lilac); r(0, 5, W, 1, C.v1); r(0, 13, W, 3, C.n3);
    for (let x = 0; x < W; x += 16) r(x, 2, 1, 4, C.v1);
    g.clearRect(Math.round(W * .5 - hole), 0, hole * 2, 16);
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) r(W * .5 + s * hole - 3, 2 + i * 2, 3 + rnd() * 4, 2, '#3b2380');
    for (const f of [.05, .11, .9, .96]) for (let y = 14; y < deep; y++) r(W * f + Math.sin(y / 31 + f * 40) * 3, y, 1, 1, C.v2);
    const lw = W * (wide ? .36 : .8);
    for (let i = 0; i < 12; i++) r(0, ly + i, lw - i * i * .35 - rnd() * 3, 1, i < 2 ? C.v2 : C.n3);
    for (let row = 0; row < 4; row++) for (let k = 0; k < 3 - row * .7; k++) deadBoard(r, W * .03 + row * 9 + k * 37 + rnd() * 5, ly - 17 - row * 16, rnd);
    // Alternate sides, skipping any spot taken by the boards, the workshop or a text box.
    const boxes = [...document.querySelectorAll('#dig .box, #lab .box')].map(b => { const q = b.getBoundingClientRect(); return [q.left / P, (q.top + scrollY) / P - G, q.right / P, (q.bottom + scrollY) / P - G]; });
    boxes.push([0, ly - 104, lw, ly + 14], [w.room.x - 6, w.room.y - 6, w.room.x + roomW + 6, w.room.y + 72]);
    for (let y = 44, k = 0; y < deep - 40; y += 30) for (const side of [k % 2, 1 - k % 2]) {
      const c = RELICS[k % 4], sw = c.width + (wide ? 26 : 8), x = side ? W - sw : 0, cx0 = side ? x + 6 : sw - c.width - 6;
      if (boxes.some(q => x < q[2] + 4 && q[0] < x + sw + 4 && y < q[3] + 8 && q[1] < y + c.height + 14)) continue;
      for (let i = 0; i < 8; i++) r(side ? x + i * i * .3 : 0, y + c.height + i, sw - i * i * .3, 1, i < 1 ? C.v2 : C.n3);
      if (k === 3) w.loki = { x: Math.round(cx0 + c.width / 2), y: y + c.height, c }; else g.drawImage(c, Math.round(cx0), y);
      y += 34; k++; break;
    }
    room(r, w.room.x, w.room.y, roomW);
    g.drawImage(MAKER, Math.round(w.room.x + roomW * .5 - 14), w.room.y + 34);
  });

  // Traces leave the empty footprint and run to the edges of the board.
  const { F } = w, tall = end - B, fy = F.y - B;
  w.traces = [];
  for (let i = 0; i < 4; i++) {
    const o = -7 + i * 4, s = i < 2 ? -1 : 1, k = i < 2 ? 1 - i : i - 2, turn = 14 + k * 20;
    for (const d of [-1, 1]) {
      w.traces.push(route(F.x + o, fy + d * 13, [[0, d, 8 + k * 7], [s, d, turn], [0, d, H * .35], [-s, d, turn * .6], [0, d, H]]));
      w.traces.push(route(F.x + d * 13, fy + o, [[d, 0, 8 + k * 6], [d, s, 12 + k * 14], [d, 0, W]]));
    }
  }
  const fc = [w.faceAt[0], w.faceAt[1] - B];
  for (let i = -3; i < 4; i++) for (const d of [-1, 1]) w.traces.push(route(fc[0] + i * 7, fc[1] + d * (M / 2 - Math.abs(i) * 3), [[0, d, 14 + Math.abs(i) * 5], [Math.sign(i), d, 22], [0, d, H * .4]]));
  const board = (mask, dot, trace, finger) => layer(W, tall, (r) => {
    r(0, 0, W, tall, mask);
    for (let y = 26; y < tall; y += 12) for (let x = 6; x < W; x += 12) r(x, y, 1, 1, dot);
    r(0, 0, W, 2, C.lilac);
    for (let x = 3; x < W; x += 9) r(x, 4, 5, 14, finger);
    w.traces.forEach(t => { t.forEach(([x, y]) => r(x, y, 1, 1, trace)); const [x, y] = t.at(-1); r(x - 2, y - 2, 5, 5, trace); r(x - 1, y - 1, 3, 3, mask); });
    for (let i = 0; i < 4; i++) for (const d of [-13, 11]) { r(F.x - 7 + i * 4, fy + d, 2, 4, finger); r(F.x + d, fy - 7 + i * 4, 4, 2, finger); }
  });
  w.dim = board('#120a33', '#22145a', '#3d2492', '#8a5a2a');
  w.lit = board('#1a0d4a', '#38209a', C.violet, C.amber);

  // Components, placed where nothing else is.
  w.parts = [{ x: Math.round(W * (wide ? .2 : .1)), y: Math.round(B + H * (wide ? .62 : 1.02)), w: 32, h: 16, z: 9, led: true, doom: true }];
  for (let i = 0; i < 900 && w.parts.length < W * tall / 2600; i++) {
    const [pw, ph, z] = [[18, 18, 9], [9, 9, 16], [12, 6, 4], [26, 14, 7], [5, 5, 5]][rnd() * 5 | 0];
    const p = { x: rnd() * (W - pw) | 0, y: B + 26 + rnd() * (tall - 60) | 0, w: pw, h: ph, z, led: rnd() > .4 };
    const mx = p.x + pw / 2, my = p.y + ph / 2;
    if (Math.hypot(mx - F.x, my - F.y) < 44 || Math.hypot(mx - w.faceAt[0], my - w.faceAt[1]) < M / 2 + 22) continue;
    if (w.parts.some(q => p.x < q.x + q.w + 7 && q.x < p.x + pw + 7 && p.y < q.y + q.h + 9 && q.y < p.y + ph + 9)) continue;
    w.parts.push(p);
  }
  w.parts.sort((a, b) => a.y - b.y);
  for (const c of fresh.splice(0)) behind.drawImage(c, 0, 0); // first use is slow on phones, so get it over with here
  draw(); // background tabs get no animation frames
  wake();
}

function draw() {
  const still = reduce.matches, cam = Math.max(0, scrollY / P), t = still ? 0 : tick, m = still ? 0 : time, { G, B, F } = w;
  const speed = s => still ? 1 : s, drift = s => still ? 0 : look * 10 * s;
  // Rows of canvas above the top of the window: behind the iPhone's clock, and where the page ends.
  const up = snap(cam - clamp(cam - w.lift, 0, w.last));
  for (const g of [behind, front]) g.setTransform(R, 0, 0, R, 0, up * R);
  const r = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(snap(x), snap(y), Math.round(w), Math.round(h)); };
  const img = (c, x, y) => cx.drawImage(c, snap(x), snap(y));
  // Characters are placed by their feet: x is the column `mid` of the drawing, y the ground they stand on.
  const stand = (c, x, y, mid = c.width / 2) => cx.drawImage(c, snap(x - mid * S), snap(y - (c.height - 1) * S), c.width * S, c.height * S);
  const ground = G - cam, edge = B - cam;
  const inside = (top, bottom, paint) => {
    if (bottom <= -up || top >= Y) return;
    cx.save(); cx.beginPath(); cx.rect(0, snap(top), W, snap(bottom) - snap(top)); cx.clip(); paint(); cx.restore();
  };

  front.clearRect(0, -up, W, Y);
  cx = behind;
  // On wide screens the moon sinks slower than the page. Phones let the browser scroll it, which never stutters.
  if (wide && !still) w.moon.style.transform = `translate3d(${drift(.15) * P}px, ${Math.min(cam, G) * .7 * P}px, 0)`;
  else w.moon.style.transform = '';
  if (ground > -up) {
    img(w.sky, 0, -w.lift - (still ? 0 : clamp(cam / G) * H * .4));
    for (const [x, y, s, k] of w.stars) if ((t + k) % 40 > 3) r(x + drift(.1), y - cam * speed(.1), s, s, k > 30 ? C.lilac : C.pale);
    w.clouds.forEach((c, i) => img(c.c, (c.x + m * .12 * (1 + i % 3)) % (W + 80) - 75 + drift(.3), c.y - cam * speed(.38 + i % 3 * .08)));
    const fly = still ? .2 : (cam / H - .12) / 1.05;
    if (fly > 0 && fly < 1) {
      const x = mix(-20, W + 6, fly), y = still ? T.city + H * .12 - cam : mix(H * .8, H * .1, fly) + Math.sin(m / 6) * 2;
      for (let i = 0; i < 9; i++) for (const f of [3, 6]) r(x + (f - i * .9) * S + (i + t) % 2, y + (16 + i * 2) * S, 3, 3, i < 3 ? '#d9fbff' : i < 6 ? C.amber : '#b04a86');
      stand(IRON, x + 5.5 * S, y + 16 * S);
    }
    cx = front;
    const glow = clamp((cam - H * .35) / (G - H * 1.2)) * 6;
    for (const c of w.city) {
      const top = H + (G - H - cam) * speed(c.s) - c.base.height, x = -12 + drift(c.s);
      img(c.lit[still ? 5 : Math.min(5, Math.ceil(glow))], x, top);
      if (c === w.city[1] && w.thor) {
        const tx = x + w.thor[0], ty = top + w.thor[1] - 16 * S;
        if (t % 45 < 5 && !still) { let bx = tx + 7 * S; for (let y = ty - 2; y > Math.max(-4, ty - 90); y -= 4) { r(bx, y - 3, 3, 5, t % 2 ? C.pale : '#9fd8ff'); bx += (y * 7 + t) % 5 - 2; } r(tx + 5 * S - 2, ty - 3, 13, 11, '#9fd8ff'); }
        stand(THOR, tx, top + w.thor[1], 7);
      }
    }
    // Power lines and birds, closest to the viewer.
    const line = H * .75 + (G - H * 1.35 - cam) * speed(1.35);
    if (line > -40 - up && line < Y + 40) for (let k = 0; k < 3; k++) {
      if (!k) img(w.wires, 0, line);
      const bx = W * (.2 + k * .27), by = line + k * 7 + w.sag(bx);
      if (k === 1) {
        const sx = W * (wide ? .34 : .74), sy = line + 7 + w.sag(sx), drop = 16 + Math.sin(m / 9) * 5, sway = Math.sin(m / 7) * 2;
        for (let i = 0; i < 4; i++) r(sx + sway * i / 4, sy + drop * i / 4, 1, drop / 4 + 1, C.pale);
        stand(SPIDER, sx + sway, sy + drop + 17 * S);
      }
      r(bx, by - 4, 4, 3, C.n0); r(bx + 3, by - 5, 2, 2, C.n0); r(bx - 2, by - 2, 2, 1, C.n0);
    }
  }

  cx = front;
  inside(ground, edge, () => {
    img(w.back, -12 + drift(.3), (ground + up) * speed(.5) - up - (still ? 0 : 1));
    img(w.mid, -12 + drift(.6), (ground + up) * speed(.75) - up);
    img(w.front, -12, ground);
    img(w.under, 0, ground);
    for (const [x, y, s] of w.dust) r(x + Math.sin(m / 20 + y) * 3, (((y * Y / H - cam * speed(s) + m * .15) % Y) + Y) % Y - up, s > 1.3 ? 2 : 1, s > 1.3 ? 2 : 1, s > 1 ? C.v2 : '#3a2380');
    const jump = Math.abs(Math.sin(m / 5)) * 12;
    stand(HULK, w.hulk[0], ground + w.hulk[1] - jump);
    if (jump < 2.5 && !still) for (const s of [-1, 1]) r(w.hulk[0] + s * 17 - 1, ground + w.hulk[1] - 3 - t % 3, 3, 2, C.pcb2);
    if (w.loki) {
      // He passes for old tech, then shows himself.
      const { x, y, c } = w.loki, k = t % 70, self = still || k > 24, lx = Math.min(x, W - 12);
      if (self) stand(LOKI, lx, ground + y); else img(c, x - c.width / 2, ground + y - c.height);
      if (!still && (k < 3 || (k > 23 && k < 28))) for (let i = 0; i < 20; i++) r(lx - 14 + (i * 7 + t * 3) % 27, ground + y - 3 - (i * 5 + t) % 28, 3, 3, i % 2 ? '#7dffc4' : C.amber);
    }
    const { x, y, w: rw } = w.room, ry = ground + y, d = x + rw * .94;
    for (let i = 0; i < 4; i++) r(d - 18, ry + 31 + i * 2, 4 + (i * 7 + (t >> 3)) % 9, 1, i % 2 ? C.lilac : C.pcb2);
    r(x + rw * .5 + 2, ry + 41, 4, 1, C.lilac);
    if (t % 6 < 3) { r(x + rw * .5 + 6, ry + 40, 2, 2, C.pale); r(x + rw * .5 + 8, ry + 38, 1, 1, C.amber); }
    for (let i = 0; i < 4; i++) r(x + rw * .5 + 6 + Math.sin(i + t / 5) * 2, ry + 36 - i * 4 - t % 4, 1, 1, '#8d7fb5');
  });
  if (ground > -up && ground < Y + 20) {
    for (const f of [.12, .84]) { r(W * f, ground - 34, 1, 34, C.v1); r(W * f, ground - 34, 7, 1, C.v1); r(W * f + 5, ground - 33, 3, 2, C.amber); }
    const go = still ? 1 : ease(clamp((H * 1.02 - ground) / (H * .5)));
    img(AUTO, mix(W + 10, W * .5 + 32, go), ground - 13);
  }

  // The board. `power` is the radius the current has reached since the chip landed.
  const down = still || cam >= w.land, power = still ? 1e4 : Math.max(0, cam - w.land) * 2.1;
  const fy = F.y - cam;
  // Once the ring has left the screen there is nothing to clip and nothing to draw.
  const all = power > W + H * 2.5, [ax, ay] = w.faceAt;
  w.face.style.opacity = mix(.35, 1, clamp((power - Math.hypot(ax - F.x, ay - F.y)) / w.M + .5));
  if (edge < Y) {
    cx = behind;
    if (!all) img(w.dim, 0, edge);
    if (power) {
      if (!all) { cx.save(); cx.beginPath(); cx.arc(F.x, fy, power, 0, 7); cx.clip(); }
      img(w.lit, 0, edge);
      if (!all) cx.restore();
      if (!still) {
        if (!all) for (let a = 0; a < 6.284; a += 1 / Math.max(power, 1)) { const x = F.x + Math.cos(a) * power, y = fy + Math.sin(a) * power; if (x > -3 && x < W && y > -3 && y < H) r(x - 1, y - 1, 3, 3, C.pale); }
        w.traces.forEach((p, i) => { for (let k = 0; k < 2; k++) { const [x, y] = p[(t * 3 + i * 37 + k * 90) % p.length]; if (Math.hypot(x - F.x, y + B - F.y) < power) r(x - 1, y + edge - 1, 3, 3, C.pale); } });
      }
    }
    cx = front;
    for (const p of w.parts) {
      const y = p.y - cam;
      if (y < -40 - up || y > Y + 40) continue;
      const on = Math.hypot(p.x - F.x, p.y - F.y) < power;
      const ox = still ? 0 : (p.x + p.w / 2 - W / 2) / W * p.z * 1.1 + look * p.z * .8, oy = still ? -p.z / 2 : (y - H * .5) / H * p.z * 1.8;
      r(p.x - 2, y + 2, p.w + 4, p.h - 4, on ? C.amber : '#4a3020');
      const deep = Math.ceil(Math.max(Math.abs(ox), Math.abs(oy)));
      for (let i = 0; i < deep; i++) r(p.x + ox * i / deep, y + oy * i / deep, p.w, p.h, on ? C.v1 : '#0b0622');
      r(p.x + ox, y + oy, p.w, p.h, on ? C.v2 : '#2a1970'); r(p.x + ox, y + oy, p.w, 1, on ? C.lilac : C.v1);
      if (p.doom) stand(t % 30 > 3 || still ? DOOM : DOOM_BLINK, p.x + ox + p.w / 2 - 2, y + oy + 6);
      if (p.led) r(p.x + ox + p.w - 4, y + oy + p.h - 4, 2, 2, on ? (t + p.x) % 24 > 3 ? C.amber : C.v2 : C.n0);
    }
    if (!down) { const c = t % 12 < 6 ? C.lilac : C.v2; r(F.x - 9, fy - 9, 5, 1, c); r(F.x - 9, fy - 9, 1, 5, c); r(F.x + 5, fy - 9, 5, 1, c); r(F.x + 9, fy - 9, 1, 5, c); r(F.x - 9, fy + 9, 5, 1, c); r(F.x - 9, fy + 5, 1, 5, c); r(F.x + 5, fy + 9, 5, 1, c); r(F.x + 9, fy + 5, 1, 5, c); }
  }

  // Solid ground under the footer, so a bouncing scroll never shows the board beneath it.
  const floor = w.floor - cam;
  if (floor < Y) { r(0, floor, W, Y - floor + 1, C.n0); r(0, floor, W, 1, C.violet); }

  // The falling chip. It holds its place on screen until the footprint rises to meet it.
  let x = F.x, y = fy;
  if (!down) {
    const k = w.path.findIndex(([c]) => c > cam), a = w.path[k - 1], b = w.path[k];
    x = W * (b ? mix(a[1], b[1], ease((cam - a[0]) / (b[0] - a[0]))) : .5);
    x += Math.sin(m / 9 + cam / 40) * 4 * clamp((w.land - cam) / H - .3);
    y = mix(H * (wide ? .12 : .5), H * .45, ease(clamp(cam / (H * .8))));
    for (let i = 0; i < 12; i++) r(x - 1 + Math.sin(i * 2.4 + t * .7) * (9 - i * .6), y - 17 - i * 5, i < 4 ? 3 : 2, i < 6 ? 4 : 2, i < 3 ? C.pale : i < 7 ? C.lilac : C.v2);
  }
  if (y > -30 && y < H + 30) img(CHIP, x - 13, y - 13);
}

// Ambient motion stops four seconds after the last scroll or pointer move.
let frame = 0, until = 0, last = 0;
function loop(now) {
  frame = 0;
  time = now / 80; // movement runs on this, blinking on whole ticks
  tick = Math.floor(time);
  if (scrollY !== seen[0] || look !== seen[1] || now - last > 30) { draw(); last = now; seen = [scrollY, look]; }
  if (now < until) frame = requestAnimationFrame(loop);
}
function wake() {
  if (!w) return;
  until = performance.now() + (reduce.matches ? 100 : 4000);
  frame ||= requestAnimationFrame(loop);
}
addEventListener('scroll', wake, { passive: true });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { look = .5 - e.clientX / innerWidth; wake(); } }, { passive: true });
reduce.addEventListener('change', wake);

let size = '', timer;
const resized = () => {
  // Phones resize as the address bar hides; only rebuild when the scenery would really be wrong.
  const now = `${view.clientWidth}x${view.clientHeight}x${root.scrollHeight}`;
  if (now !== size) { size = now; clearTimeout(timer); timer = setTimeout(build, 60); }
};
new ResizeObserver(resized).observe(document.body);
addEventListener('resize', resized);
