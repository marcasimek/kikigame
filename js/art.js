// Kresba stromku, baněk, číslic a psa. Vše se kreslí kódem, bez obrázků.
// x, y, průměr
const POS = [[200, 124, 110], [142, 312, 58], [247, 324, 58], [68, 458, 62], [196, 440, 54], [326, 470, 58], [92, 676, 60], [214, 636, 62], [332, 692, 58]];
// Barvy baněk: základ, stín, světlo
const RED = ['#ee1509', '#6d0508', '#ff6a4a'], GREEN = ['#0b7d34', '#023318', '#35ad58'], PINE = ['#04401f', '#001a0d', '#1d7a43'], GOLD = ['#f4b02b', '#a35a06', '#fff0a3'];
const SKIN = [GOLD, GREEN, RED, RED, PINE, GREEN, GREEN, RED, PINE];

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = v => Math.max(0, Math.min(1, v));
let seed = 24; // stálé semínko: kresba vypadá pokaždé stejně
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);
let u, ox, oy, dpr;
const SOFT = TEST; // měkké přechody místo teček, zatím jen v testovací verzi

/* ---------- vánoční číslice: jeden tah šikmým perem ---------- */
const DIGIT = {
  0: 'M30 8C8 10 5 90 30 92C55 90 53 10 30 8',
  1: 'M13 30C24 26 31 17 35 6C33 34 31 62 31 92M15 93C24 87 36 97 48 90',
  2: 'M21 31C12 34 7 24 13 15C20 4 40 4 45 18C50 38 26 62 9 91C20 79 34 97 46 91C53 87 56 81 55 74',
  3: 'M19 27C10 27 11 14 20 9C32 3 46 10 45 24C44 38 33 44 24 45C42 43 53 54 51 70C48 95 18 99 10 82C7 72 17 67 21 76',
  4: 'M36 5C32 28 20 48 6 64C20 57 40 69 57 60M44 38C41 58 39 78 41 95',
  5: 'M53 7C42 15 30 6 20 11C19 22 17 33 16 45C30 34 53 41 51 65C49 94 18 99 10 82C7 72 17 67 21 76',
  6: 'M50 14C30 2 9 34 9 64C9 91 30 99 43 87C57 73 50 48 33 50C21 51 12 62 10 72',
  7: 'M9 27C8 8 22 14 33 15C42 16 49 13 54 6C46 36 28 60 25 95M19 55C28 49 37 60 47 51',
  8: 'M45 23C38 1 10 8 15 29C20 47 50 51 49 74C47 98 10 98 10 75C11 53 48 48 45 23',
  9: 'M49 31C44 6 11 8 11 33C12 57 45 55 49 31C52 56 45 86 23 94C17 95 12 91 13 85',
};
const GLYPH = Object.fromEntries(Object.entries(DIGIT).map(([k, d]) => [k, new Path2D(d)]));
function number(g, n, x, y, h, color) {
  const s = String(n), k = h / 100, step = 54;
  g.save(); g.translate(x, y); g.scale(k, k); g.transform(1, 0, -.09, 1, 0, 0); g.translate(-(s.length * step) / 2 - 3, -50);
  g.strokeStyle = color; g.lineWidth = 6.5; g.lineCap = g.lineJoin = 'round';
  for (const ch of s) {
    for (let i = -4; i <= 4; i++) { g.save(); g.translate(i * 1.05, -i * .62); g.stroke(GLYPH[ch]); g.restore(); }
    g.translate(step, 0);
  }
  g.restore();
}

/* ---------- papírový stromek se zrnem ---------- */
const TIERS = [[186, 160, 162], [242, 240, 236], [350, 322, 324], [500, 424, 416], [680, 540, 520], [890, 700, 650]]; // vrchol, půlšířka, výška
const tierPath = ([y, w, h], dy = 0) => {
  const half = [[1, 1], [.5, .84], [.6, 1.2], [0, .74]], p = new Path2D();
  p.moveTo(200, y + dy);
  half.forEach(([a, b]) => p.lineTo(200 + a * w, y + b * h + dy));
  half.slice(0, 3).reverse().forEach(([a, b]) => p.lineTo(200 - a * w, y + b * h + dy));
  p.closePath(); return p;
};
function paintTree() {
  const c = $('tree'), g = c.getContext('2d');
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr);
  const L = -ox / u, T = -oy / u, W = innerWidth / u, H = innerHeight / u;
  seed = 24;
  const grain = (n, color, prob, size = [.5, 1.15]) => {
    if (SOFT) { // hustota teček se spočítá v hrubé mřížce a roztáhne se, takže vznikne plynulý přechod; navrch jen náznak zrna
      const q = 7, w = Math.ceil(W / q) + 1, h = Math.ceil(H / q) + 1, m = document.createElement('canvas'), mg = m.getContext('2d'), d = mg.createImageData(w, h), c3 = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)), full = Math.min(1, n * .72 / (W * H)) * 1.15; m.width = w; m.height = h;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { d.data[i] = c3[0]; d.data[i + 1] = c3[1]; d.data[i + 2] = c3[2]; d.data[i + 3] = 255 * clamp(full * clamp(prob(L + (x - .5) * q, T + (y - .5) * q))); }
      mg.putImageData(d, 0, 0); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, L - q, T - q, w * q, h * q); g.globalAlpha = .22; g.fillStyle = color;
      for (let i = 0; i < n * .5; i++) { const x = L + rnd() * W, y = T + rnd() * H, s = R(.4, .8); if (rnd() < prob(x, y)) g.fillRect(x, y, s, s); }
      g.restore(); return;
    }
    g.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = L + rnd() * W, y = T + rnd() * H, s = R(size[0], size[1]);
      if (rnd() < prob(x, y)) g.fillRect(x, y, s, s);
    }
  };
  const N = Math.min(150000, W * H * .42);

  g.fillStyle = '#04522a'; g.fillRect(L, T, W, H);
  grain(N, '#012c18', (x, y) => .08 + .75 * clamp((y - 180) / 420));
  grain(N * .3, '#0c7a3e', (x, y) => .5 * clamp(1 - Math.hypot(x - 200, y - 124) / 330));
  // Zlatý prach kolem hvězdy
  if (SOFT) { const f = g.createRadialGradient(200, 124, 20, 200, 124, 160); f.addColorStop(0, '#e0a020b0'); f.addColorStop(.45, '#c98f1c55'); f.addColorStop(1, '#c98f1c00'); g.fillStyle = f; g.fillRect(30, -40, 340, 330); }
  g.fillStyle = '#d99a1c';
  for (let i = 0; i < (SOFT ? 1100 : 5200); i++) {
    const a = rnd() * TAU, d = 34 + Math.pow(rnd(), 1.7) * 128, s = R(.5, 1.5);
    g.globalAlpha = clamp(1.15 - d / 165); g.fillRect(200 + Math.cos(a) * d, 124 + Math.sin(a) * d, s, s);
  }
  g.globalAlpha = 1;

  for (let i = TIERS.length - 1; i >= 0; i--) {
    const t = TIERS[i], up = TIERS[i - 1], path = tierPath(t);
    g.save(); g.clip(path);
    g.fillStyle = '#fbf3cf'; g.fillRect(L, T, W, H);
    if (up) {
      // Tyrkysový pás a stín pod horním patrem
      g.fillStyle = '#14d3a4'; g.fill(tierPath(up, 46));
      const peak = up[0] + up[2] * .74 + 34, k = up[2] * .46 / (up[1] * .6);
      grain(N * .9, '#14d3a4', (x, y) => .85 * Math.pow(clamp(1 - (y - peak - Math.abs(x - 200) * k) / 105), 1.6));
      grain(N * .5, '#fbf3cf', (x, y) => .3 * clamp((y - peak + 10 - Math.abs(x - 200) * k) / 60));
      g.fillStyle = '#077f5b'; g.fill(tierPath(up, 17));
    } else {
      grain(N * .7, '#f3c95c', (x, y) => .8 * Math.pow(clamp(1 - Math.hypot(x - 200, y - 180) / 105), 1.4));
    }
    // Zrno na okrajích větví
    grain(N * .8, '#14d3a4', (x, y) => .6 * Math.pow(clamp((y - t[0] - t[2] * .56) / (t[2] * .6)) * clamp(Math.abs(x - 200) / (t[1] * .8)), 1.3));
    g.restore();
  }
}

/* ---------- baňky a hvězda ---------- */
function canvasFor(size, cls) { // čtvercové plátno se středem v nule
  const c = document.createElement('canvas'), px = Math.round(size * u * dpr), g = c.getContext('2d');
  c.className = cls; c.width = c.height = px;
  c.style.cssText = `width:${size * u}px;height:${size * u}px;margin:${-size * u / 2}px 0 0 ${-size * u / 2}px`;
  g.setTransform(px / size, 0, 0, px / size, px / 2, px / 2);
  return [c, g];
}
function ball(g, r, [base, shade, light], n, numColor) {
  // Závěs a čepička
  g.strokeStyle = '#c98a1a'; g.lineWidth = r * .045;
  g.beginPath(); g.moveTo(0, -r * 1.42); g.lineTo(0, -r * 2.05); g.stroke();
  g.lineWidth = r * .07; g.beginPath(); g.arc(0, -r * 1.34, r * .13, 0, TAU); g.stroke();
  const cap = [['#8f4f08', -.22, .1], ['#ffe9a0', -.12, .13], ['#f2a922', .01, .12], ['#a65f0b', .13, .09]];
  for (const [col, x, w] of cap) { g.fillStyle = col; g.fillRect(x * r, -r * 1.22, w * r + .2, r * .27); }
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
  g.fillStyle = base; g.fillRect(-r, -r, 2 * r, 2 * r);
  if (SOFT) { // totéž světlo a stín plynule
    const f = g.createRadialGradient(-r * .38, -r * .42, 0, -r * .38, -r * .42, r * 1.62), hex = (c, a) => c + Math.round(a * 255).toString(16).padStart(2, '0');
    f.addColorStop(0, hex(light, .62)); f.addColorStop(.34, hex(light, 0)); f.addColorStop(.341, hex(shade, 0)); for (const d of [.45, .55, .7, .85, 1]) f.addColorStop(d, hex(shade, Math.min(.92, Math.pow(clamp((d * 1.62 - .68) / .8), 1.3)))); g.fillStyle = f; g.fillRect(-r, -r, 2 * r, 2 * r); g.globalAlpha *= .2;
  }
  // Tečkovaný stín vpravo dole a světlo vlevo nahoře
  for (let i = 0; i < 5200; i++) {
    const x = R(-1, 1), y = R(-1, 1), d = Math.hypot(x + .38, y + .42), q = rnd(), s = R(.45, 1);
    if (q < Math.pow(clamp((d - .72) / .72), 1.35)) g.fillStyle = shade;
    else if (q < .5 * clamp(1 - d / .55)) g.fillStyle = light;
    else continue;
    g.fillRect(x * r, y * r, s, s);
  }
  g.restore();
  if (n) number(g, n, 0, r * .03, r * 1.02, numColor);
}
function starArt(g, r) {
  const pt = (a, q) => [Math.sin(a) * q, -Math.cos(a) * q];
  g.lineJoin = 'round';
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8, tip = pt(a, i % 2 ? r * .74 : i % 4 ? r * .98 : r * 1.16);
    for (const s of [-1, 1]) {
      const inn = pt(a + s * TAU / 16, r * .43), n = a + s * 1.25, b = Math.cos(n + .75); // světlo zleva shora
      const col = b > .45 ? ['#fff3b0', '#f6c549'] : b > -.35 ? ['#f9bd37', '#d98a12'] : ['#d17f0d', '#8d4a04'];
      const p = new Path2D(`M0 0L${tip.join(' ')}L${inn.join(' ')}Z`);
      g.fillStyle = g.strokeStyle = col[0]; g.lineWidth = .4; g.fill(p); g.stroke(p);
      g.save(); g.clip(p); g.fillStyle = col[1];
      for (let k = 0; k < 420; k++) {
        const e = rnd(), f = rnd(), x = (tip[0] * e + inn[0] * f) * .9, y = (tip[1] * e + inn[1] * f) * .9, z = R(.45, 1.05);
        if (rnd() < .75 - e * .6) g.fillRect(x, y, z, z);
      }
      g.restore();
    }
  }
}
function paintDay(n, i) {
  const [x, y, s0] = POS[i], now = i === focusDay(), done = isDone(i), s = s0 * (now ? (i ? 1.2 : 1.1) : 1), r = s / 2;
  n.style.cssText = `--x:${x};--y:${y};--s:${s}`;
  seed = 100 + i; n.replaceChildren();
  if (now) { // zlatý prach kolem dnešní baňky
    const [c, g] = canvasFor(s * 2.9, 'halo');
    if (i) {
      const f = g.createRadialGradient(0, 0, r * .8, 0, 0, r * 2.1);
      f.addColorStop(0, '#ffc62fd9'); f.addColorStop(1, '#ffc62f00');
      g.fillStyle = f; g.fillRect(-s * 1.45, -s * 1.45, s * 2.9, s * 2.9);
    }
    for (let k = 0; k < 2600; k++) {
      const a = rnd() * TAU, d = r * (1 + Math.pow(rnd(), 1.6) * 1.8), z = R(.6, 1.7);
      g.fillStyle = rnd() < .5 ? '#ffd75e' : '#e08e08'; g.globalAlpha = clamp(1.25 - d / (r * 2.6));
      g.fillRect(Math.cos(a) * d, Math.sin(a) * d, z, z);
    }
    n.append(c);
  }
  const [c, g] = canvasFor(i ? s * 2.4 : s * 1.9, 'art');
  if (i) {
    g.save(); g.translate(-r * .42, r * .5); g.rotate(-.6); g.fillStyle = '#056b4c'; // vržený stín
    g.beginPath(); g.ellipse(0, 0, r * 1.12, r * .88, 0, 0, TAU); g.fill(); g.restore();
    const skin = now ? RED : done ? GOLD : SKIN[i];
    ball(g, r, skin, DAYS[i].d, done ? '#4a2203' : '#fff7da');
  } else {
    starArt(g, r * 1.42);
    number(g, 24, 0, 0, r * .7, '#3a1a02');
  }
  n.append(c);
}

/* ---------- třpyt: zlatý prach se snáší z hvězdy, kolem padá papírový sníh ---------- */
const GLINT = Array.from({ length: 90 }, () => ({ a: rnd() * TAU, d: R(44, 150), ph: rnd() * TAU, sp: R(.8, 2.4), r: R(.8, 2.1) }));
const FALL = Array.from({ length: 60 }, () => ({ x: R(-1, 1), t: rnd(), v: R(.035, .075), ph: rnd() * TAU, r: R(.8, 2) }));
const SNOW = Array.from({ length: 110 }, (_, i) => { const z = i < 60 ? 0 : i < 96 ? 1 : 2; return { x: rnd(), y: rnd(), z, v: [R(16, 28), R(30, 46), R(54, 78)][z], r: [R(1.3, 2.2), R(2.4, 3.8), R(5, 9)][z], a: [.75, .9, .5][z], sway: [8, 16, 26][z], ph: rnd() * TAU }; }); // tři vrstvy: daleko, uprostřed a blízko
let flake;
function drawFlake(g, x, y, r) { // měkká vločka: střed bílý, okraj se rozplývá
  if (!flake) { flake = document.createElement('canvas'); flake.width = flake.height = 64; const q = flake.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, '#ffffff'); f.addColorStop(.35, '#fffffff0'); f.addColorStop(.62, '#f3fffa80'); f.addColorStop(1, '#d8fff000'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }
  g.drawImage(flake, x - r * 1.5, y - r * 1.5, r * 3, r * 3);
}
function frame(ms) {
  if (!calm) requestAnimationFrame(frame);
  if ($('screen').open && !calm) return; // pod otevřenou hrou se stromek nekreslí
  const t = ms / 1000, c = $('dust'), g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const s of SNOW) { g.globalAlpha = s.a; drawFlake(g, s.x * innerWidth + Math.sin(t * (.35 + s.z * .15) + s.ph) * s.sway, (s.y * (innerHeight + 40) + t * s.v) % (innerHeight + 40) - 20, s.r); }
  g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr);
  g.fillStyle = '#ffd968';
  for (const s of GLINT) {
    g.globalAlpha = Math.pow(.5 + .5 * Math.sin(t * s.sp + s.ph), 3) * clamp(1.2 - s.d / 170); g.beginPath();
    g.arc(200 + Math.cos(s.a + t * .03) * s.d, 124 + Math.sin(s.a + t * .03) * s.d, s.r, 0, TAU); g.fill();
  }
  g.fillStyle = '#eda41a';
  for (const s of FALL) {
    const p = (s.t + t * s.v) % 1, y = 195 + p * 600;
    g.globalAlpha = Math.sin(p * Math.PI) * (.45 + .55 * Math.sin(t * 3 + s.ph)); if (g.globalAlpha <= 0) continue;
    g.beginPath(); g.arc(200 + s.x * p * 290 + Math.sin(t + s.ph) * 7, y, s.r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}

/* ---------- Nox: jedna celá fotka, kterou plynule ohýbáme. Sedí v košíku, takže stačí horní část ----------
   Souřadnice fotky jsou v pixelech photos/nox.webp (498×677), kresba má počátek na zemi pod košíkem. */
const NOX = { x: 118, w: 344, h: 440, s: .335, n: 16 }; // výřez z fotky, měřítko a počet snímků pohybu
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
function noxFrames(im) { // snímky se počítají postupně, ať hra nezadrhne; frame(i, wild) vrátí hotový nebo poslední známý
  const q = .78, w = Math.round(NOX.w * q), h = Math.round(NOX.h * q), cache = {};
  const base = document.createElement('canvas'), bg = base.getContext('2d', { willReadFrequently: true });
  base.width = w; base.height = h; bg.imageSmoothingQuality = 'high'; bg.drawImage(im, NOX.x, 0, NOX.w, NOX.h, 0, 0, w, h);
  const src = bg.getImageData(0, 0, w, h).data, pm = new Float32Array(src.length);
  for (let i = 0; i < src.length; i += 4) { const a = src[i + 3] / 255; pm[i] = src[i] * a; pm[i + 1] = src[i + 1] * a; pm[i + 2] = src[i + 2] * a; pm[i + 3] = src[i + 3]; }
  const make = (i, wild) => {
    const ph = i / NOX.n * TAU, head = Math.sin(ph) * (wild ? .06 : .05), ear = wild ? .13 + .15 * Math.sin(ph * 2) : .05 * Math.sin(ph * 2 + 1), pant = Math.sin(ph * 3), breath = Math.sin(ph) * .01;
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h;
    const out = g.createImageData(w, h), o = out.data; let x, y;
    const turn = (cx, cy, a, m) => { if (m <= 0) return; const t = -a * m, C = Math.cos(t), S = Math.sin(t), dx = x - cx, dy = y - cy; x = cx + dx * C - dy * S; y = cy + dx * S + dy * C; };
    for (let py = 0, k = 0; py < h; py++) for (let px = 0; px < w; px++, k += 4) {
      x = px / q + NOX.x; y = py / q;
      if (y < 285) turn(325, 240, head, ease((285 - y) / 130)); // hlava i krk, dole plynule přechází do hrudníku
      if (y < 185) { turn(396, 50, -ear, ease((x - 386) / 36) * ease((185 - y) / 60)); turn(254, 44, ear, ease((256 - x) / 22) * ease((140 - y) / 45)); } // uši
      if (y > 150 && y < 240 && x > 255 && x < 315) { const m = ease((y - 150) / 60) * ease((x - 255) / 10) * ease((315 - x) / 12); x -= (pant * 1.6 - head * 30) * m; y -= pant * 3 * m; } // jazyk
      if (y > 240) x -= (x - 330) * breath * ease((y - 240) / 60); // dýchání
      const X = (x - NOX.x) * q, Y = y * q, x0 = Math.floor(X), y0 = Math.floor(Y); if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) continue;
      const fx = X - x0, fy = Y - y0, A = (y0 * w + x0) * 4, B = A + 4, D = A + w * 4, E = D + 4, a = (1 - fx) * (1 - fy), b = fx * (1 - fy), d = (1 - fx) * fy, e = fx * fy;
      const al = pm[A + 3] * a + pm[B + 3] * b + pm[D + 3] * d + pm[E + 3] * e; if (al < 1) continue;
      for (let n = 0; n < 3; n++) o[k + n] = (pm[A + n] * a + pm[B + n] * b + pm[D + n] * d + pm[E + n] * e) * 255 / al;
      o[k + 3] = al;
    }
    g.putImageData(out, 0, 0); return c;
  };
  let last = cache[0] = make(0, false), job = 1;
  const work = () => { if (job >= NOX.n * 2) return; cache[job] = make(job % NOX.n, job >= NOX.n); job++; setTimeout(work, 12); };
  setTimeout(work, 12);
  return (i, wild) => last = cache[i + (wild ? NOX.n : 0)] || last;
}
/* Proutěný košík, počátek uprostřed otvoru. Zadní a přední část zvlášť, dárky padají mezi ně. */
const BW = 53, BH = 11, BD = 38;
function basketBack(g) {
  const r = g.createLinearGradient(0, -BH, 0, BH); r.addColorStop(0, '#7a4a1c'); r.addColorStop(1, '#2c1707');
  g.fillStyle = r; g.beginPath(); g.ellipse(0, 0, BW, BH, 0, 0, TAU); g.fill();
  braid(g, Math.PI, TAU);
}
function braid(g, a, b) { // zapletený okraj
  for (let t = a; t < b; t += .085) {
    const x = Math.cos(t) * BW, y = Math.sin(t) * BH, l = .55 + .45 * Math.cos(t + 2.5);
    g.save(); g.translate(x, y); g.rotate(Math.atan2(Math.cos(t) * BH, -Math.sin(t) * BW) + .55);
    g.fillStyle = '#5b340f'; g.beginPath(); g.ellipse(0, .7, 4.3, 2.3, 0, 0, TAU); g.fill();
    g.fillStyle = `hsl(33 ${48 + l * 12}% ${42 + l * 24}%)`; g.beginPath(); g.ellipse(0, 0, 4, 1.8, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffe9bd66'; g.beginPath(); g.ellipse(-.4, -.7, 2.6, .5, 0, 0, TAU); g.fill(); g.restore();
  }
}
function basketFront(g) {
  const half = y => BW - 3 - 11 * Math.pow(y / BD, 1.3), front = y => BH * (1 - y / BD * .25), shape = new Path2D(`M${-BW + 1} 0C${-BW + 4} 18 ${-BW + 9} 30 ${-39} ${BD - 2}C-28 ${BD + 9} 28 ${BD + 9} 39 ${BD - 2}C${BW - 9} 30 ${BW - 4} 18 ${BW - 1} 0C${BW - 8} ${BH + 3} ${-BW + 8} ${BH + 3} ${-BW + 1} 0Z`);
  g.save(); g.fillStyle = '#4a2a0c'; g.fill(shape); g.clip(shape);
  for (let row = 0, y = 0; y < BD + 2; row++, y += 4.1) { // vodorovné pruty střídavě před a za svislými
    for (let i = 0; i < 20; i++) {
      const a0 = Math.PI - (i + (row % 2 ? .5 : 0)) / 20 * Math.PI, a1 = a0 - Math.PI / 20 * 1.02, am = (a0 + a1) / 2, W = half(y), F = front(y);
      const p = a => [Math.cos(a) * W, y + Math.sin(a) * F], [x0, y0] = p(a0), [x1, y1] = p(a1), [xm, ym] = p(am), l = clamp(.62 - Math.cos(am - 2.2) * -.38 - y / BD * .22);
      g.lineCap = 'round'; g.strokeStyle = '#4a2809'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xm, ym + 1.4, x1, y1); g.stroke();
      g.strokeStyle = `hsl(${31 + (i * 7 + row * 5) % 6} ${50 + l * 10}% ${26 + l * 34}%)`; g.lineWidth = 3.1; g.beginPath(); g.moveTo(x0, y0 - .2); g.quadraticCurveTo(xm, ym + 1, x1, y1 - .2); g.stroke();
      g.strokeStyle = `rgba(255,236,196,${.12 + l * .32})`; g.lineWidth = .8; g.beginPath(); g.moveTo(x0 + (x1 - x0) * .25, y0 - .9); g.quadraticCurveTo(xm, ym, x1 - (x1 - x0) * .25, y1 - .9); g.stroke();
    }
  }
  const sh = g.createLinearGradient(-BW, 0, BW, 0); sh.addColorStop(0, '#0000002e'); sh.addColorStop(.3, '#0000'); sh.addColorStop(.65, '#0000'); sh.addColorStop(1, '#0000006b'); g.fillStyle = sh; g.fillRect(-BW, -2, BW * 2, BD + 14);
  g.restore(); braid(g, .06, Math.PI - .06);
  // Mašle
  const R = (d, a, b) => { const q = g.createLinearGradient(0, 10, 0, 40); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(new Path2D(d)); };
  R('M-2 21L-13 39L-8 37L-5 41L2 23Z', '#d3180f', '#8c0a08'); R('M2 21L13 38L8 37L6 41L-2 23Z', '#c2130c', '#7d0806');
  R('M0 20C-9 8-20 10-20 18C-20 27-9 29 0 21Z', '#f23a2b', '#a80f0a'); R('M0 20C9 8 20 10 20 18C20 27 9 29 0 21Z', '#e52a1d', '#930b08');
  g.strokeStyle = '#6d0604aa'; g.lineWidth = 1; g.stroke(new Path2D('M-3 20C-8 17-12 16-16 17M3 20C8 17 12 16 16 17')); g.fillStyle = '#ff5a48'; g.beginPath(); g.ellipse(0, 20.500, 4, 4.600, 0, 0, TAU); g.fill();
}
let basketArt;
const sprite4 = (w, h, ox, oy, draw) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w * 6; c.height = h * 6; g.scale(6, 6); g.translate(ox, oy); draw(g); return c; };
/* run = −1…1 rychlost do strany, hop = 1→0 po chycení, inside(g) kreslí dárky padající do košíku (počátek ve středu otvoru) */
const BZ = 1.12, RIM = (BD + 9) * BZ; // zvětšení košíku a výška jeho okraje nad zemí
function nox(g, frame, t, run, hop, inside) {
  basketArt ??= [basketBack, basketFront].map(f => sprite4(124, 72, 62, 16, f));
  const pace = Math.min(1, Math.abs(run)), wild = pace > .35 || hop > .45, i = Math.floor(t * (wild ? 22 : 13)) % NOX.n, s = NOX.s;
  const jump = Math.abs(Math.sin(t * 11)) * 9 * pace, part = n => g.drawImage(basketArt[n], -62 * BZ, -16 * BZ, 124 * BZ, 72 * BZ);
  g.save(); g.fillStyle = '#04331b'; g.globalAlpha *= .24 - jump * .01; g.beginPath(); g.ellipse(0, -1, 50 - jump, 6 - jump * .2, 0, 0, TAU); g.fill(); g.restore();
  g.save(); g.translate(0, -jump); g.rotate(run * .08); g.scale(1 + hop * .03, 1 - hop * .04); g.translate(0, -RIM); part(0);
  g.save(); g.beginPath(); g.rect(-BW * BZ * .9, -240, BW * BZ * 1.8, 240); g.ellipse(0, 0, BW * BZ * .95, BH * BZ, 0, 0, Math.PI); g.clip(); // Nox je vidět jen nad okrajem
  g.translate(0, hop * 5 - Math.abs(Math.sin(t * 11 - .7)) * 4 * pace); g.rotate(-run * .05);
  g.drawImage(frame(i, wild), (NOX.x - 326) * s, -392 * s, NOX.w * s, NOX.h * s); g.restore();
  g.save(); g.beginPath(); g.rect(-BW * BZ * 1.3, -240, BW * BZ * 2.6, 240); g.ellipse(0, 0, BW * BZ * .95, BH * BZ + 2, 0, 0, Math.PI); g.clip(); inside?.(g); g.restore(); // pod okraj nikdy nic nepřečnívá
  part(1); g.restore();
}

/* ---------- dárky a uhlí (jednotky ±30) ---------- */
const WRAP = [['#ee1509', '#a30d08', '#ffe9a0'], ['#14c79a', '#078661', '#fffaf0'], ['#fbf3cf', '#d9c88c', '#ee1509'], ['#0b7d34', '#045222', '#f4b02b']];
function giftBox(g, [a, b, c]) {
  g.fillStyle = a; g.fillRect(-24, -12, 48, 38); g.fillStyle = b; g.fillRect(4, -12, 20, 38);
  g.fillStyle = c; g.fillRect(-5, -12, 10, 38);
}
function giftLid(g, [a, b, c]) {
  g.fillStyle = a; g.fillRect(-28, -22, 56, 13); g.fillStyle = b; g.fillRect(4, -22, 24, 13); g.fillStyle = c; g.fillRect(-5, -22, 10, 13);
  g.fill(new Path2D('M0-21C-22-42-30-20 0-21C30-20 22-42 0-21Z'));
  g.fillStyle = b; g.beginPath(); g.arc(0, -22, 4, 0, TAU); g.fill();
}
function coal(g) {
  const p = (d, f) => { g.fillStyle = f; g.fill(new Path2D(d)); };
  g.strokeStyle = '#fbf3cf'; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(new Path2D('M-22 8L-14-16L8-21L24-4L18 18L-10 22Z'));
  p('M-22 8L-14-16L8-21L24-4L18 18L-10 22Z', '#2c2d35'); p('M-14-16L8-21L2-3L-22 8Z', '#6d6f7c'); p('M8-21L24-4L2-3Z', '#4a4b57'); p('M2-3L24-4L18 18Z', '#1c1d24');
}

/* ---------- cukroví (jednotky ±24) ---------- */
const grain = (g, path, r, shade, light, n = 1500) => { // tečkovaný stín vpravo dole a světlo vlevo nahoře
  g.save(); g.clip(path);
  for (let i = 0; i < n; i++) { const x = R(-1, 1), y = R(-1, 1), d = Math.hypot(x + .4, y + .45), q = rnd(); if (q < Math.pow(clamp((d - .6) / .8), 1.3)) g.fillStyle = shade; else if (q < .5 * clamp(1 - d / .6)) g.fillStyle = light; else continue; g.fillRect(x * r, y * r, .8, .8); }
  g.restore();
};
const petals = (n, r, q) => { let d = ''; for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, z = r + q * Math.cos(a * n); d += `${i ? 'L' : 'M'}${(Math.sin(a) * z).toFixed(2)} ${(-Math.cos(a) * z).toFixed(2)}`; } return new Path2D(d + 'Z'); };
const SWEETS = [
  g => { const o = petals(8, 19.5, 1.8), h = new Path2D('M0 11C-14 2-10-9-4-8.500C-1.500-8 0-6 0-4.500C0-6 1.500-8 4-8.500C10-9 14 2 0 11Z'); g.fillStyle = '#f3cf8e'; g.fill(o); grain(g, o, 21, '#b8792a', '#fff6df', 2400); g.strokeStyle = '#a5601c'; g.lineWidth = 1.6; g.fillStyle = '#e3170c'; g.fill(h); grain(g, h, 12, '#7d0806', '#ff7a5c', 700); g.stroke(h); }, // linecké se srdíčkem
  g => { const o = new Path2D('M-19 9C-23-14 5-26 19-9C24-1 22 9 17 13C13 15 11 11 12 6C12-3 3-6-4 0C-8 4-7 11-11 14C-15 16-18 14-19 9Z'); g.fillStyle = '#fff6e2'; g.fill(o); grain(g, o, 23, '#c99a55', '#ffffff', 2000); g.strokeStyle = '#c99a5588'; g.lineWidth = 1; g.stroke(new Path2D('M-12-5L-7 1M-3-11L-1-4M8-11L6-4M15-5L11 0')); }, // vanilkový rohlíček
  g => { const o = new Path2D('M0 20C-28 2-23-19-10-18C-4-18-1-14 0-10C1-14 4-18 10-18C23-19 28 2 0 20Z'), i = new Path2D('M0 14.500C-21 0-17-14-9.500-13.500C-4-13 0-9 0-4.500C0-9 4-13 9.500-13.500C17-14 21 0 0 14.500Z'); g.fillStyle = '#98501c'; g.fill(o); grain(g, o, 22, '#4b2208', '#cf8241', 2200); g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.stroke(i); g.fillStyle = '#ffd75e'; for (const [x, y] of [[-5, -4], [5, -4], [0, 4]]) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); } }, // perníkové srdce
  g => { const o = new Path2D('M0-22L12-7H7L17 6H11L20 18H-20L-11 6H-17L-7-7H-12Z'); g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.lineWidth = 3.4; g.stroke(o); g.fillStyle = '#17a457'; g.fill(o); grain(g, o, 22, '#04522a', '#7be08f', 2200); for (const [x, y, c] of [[0, -11, '#ffd75e'], [-5, 0, '#ff5a48'], [6, 2, '#ffd75e'], [-9, 13, '#ffd75e'], [1, 11, '#ff5a48'], [11, 14, '#fff3c0']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.1, 0, TAU); g.fill(); } }, // stromeček
  g => { const q = (r, i) => { let d = ''; for (let n = 0; n < 10; n++) { const a = n / 10 * TAU, z = n % 2 ? i : r; d += `${n ? 'L' : 'M'}${(Math.sin(a) * z).toFixed(2)} ${(1.5 - Math.cos(a) * z).toFixed(2)}`; } return new Path2D(d + 'Z'); }, o = q(22, 12.5); g.lineJoin = 'round'; g.strokeStyle = '#2ba3df'; g.lineWidth = 3; g.fillStyle = '#2ba3df'; g.fill(o); g.stroke(o); grain(g, o, 22, '#0a4f86', '#a6e4ff', 2200); g.strokeStyle = '#fffaf0'; g.lineWidth = 1.8; g.stroke(q(15, 8)); }, // modrá hvězda
  g => { g.fillStyle = '#ffd75e'; const w = new Path2D('M-10-4L-23-12L-21-2L-24 9L-10 4ZM10-4L23-12L21-2L24 9L10 4Z'); g.fill(w); grain(g, w, 24, '#b56b0c', '#fff3c0', 1400); const o = new Path2D('M-14 0A14 13 0 1 0 14 0A14 13 0 1 0-14 0Z'); g.fillStyle = '#a035c8'; g.fill(o); g.save(); g.clip(o); g.strokeStyle = '#fbe6ff'; g.lineWidth = 3.6; for (const x of [-12, -1, 10]) { g.beginPath(); g.moveTo(x - 5, 15); g.quadraticCurveTo(x + 5, 0, x + 3, -15); g.stroke(); } g.restore(); grain(g, o, 15, '#4c1066', '#e59bff', 1100); }, // bonbon
];

/* ---------- sáňkařský kopec, počátek dole uprostřed na sněhu ---------- */
const HILL = {
  pine: [84, 122, g => {
    g.fillStyle = '#14856755'; g.beginPath(); g.ellipse(12, 0, 34, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#6b3710'; g.fillRect(-6, -14, 12, 16); g.fillStyle = '#4a2408'; g.fillRect(1, -14, 5, 16);
    for (const [y, w, h] of [[-12, 34, 46], [-40, 28, 42], [-66, 21, 40]]) { const o = new Path2D(`M0 ${y - h}L${w} ${y}L${w * .5} ${y - 5}L0 ${y + 3}L${-w * .5} ${y - 5}L${-w} ${y}Z`); g.fillStyle = '#0b8a43'; g.fill(o); g.fillStyle = '#045a2a'; g.fill(new Path2D(`M0 ${y - h}L${w} ${y}L${w * .5} ${y - 5}L0 ${y + 3}Z`)); g.fillStyle = '#fffaf0'; g.fill(new Path2D(`M0 ${y - h - 1}L${w * .42} ${y - h * .56}L${w * .16} ${y - h * .62}L0 ${y - h * .5}L${-w * .2} ${y - h * .64}L${-w * .42} ${y - h * .54}Z`)); g.save(); g.translate(0, y - h / 2); grain(g, new Path2D(`M0 ${-h / 2}L${w} ${h / 2}H${-w}Z`), w, '#02331a', '#35ad58', 500); g.restore(); }
  }],
  man: [70, 92, g => {
    g.fillStyle = '#14856755'; g.beginPath(); g.ellipse(9, 0, 28, 6, 0, 0, TAU); g.fill();
    g.strokeStyle = '#6b3710'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(new Path2D('M-15-38L-31-49M-27-46L-28-53M15-38L31-51M27-47L32-44'));
    for (const [y, r] of [[-18, 21], [-46, 15.5], [-66, 11.5]]) { const o = new Path2D(); o.arc(0, 0, r, 0, TAU); g.save(); g.translate(0, y); g.fillStyle = '#fffdf6'; g.fill(o); grain(g, o, r, '#3fae9a', '#fff', 1300); g.strokeStyle = '#2f9d8a'; g.lineWidth = 1; g.stroke(o); g.restore(); }
    g.fillStyle = '#d3180f'; g.fill(new Path2D('M-12-58C-5-54 5-54 12-58L13-53C5-49-5-49-13-53Z')); g.fill(new Path2D('M4-54L12-38L6-36L1-52Z')); g.fillStyle = '#04331b'; g.fillRect(-13, -76, 26, 4); g.fillRect(-8.5, -89, 17, 14); g.fillStyle = '#f4b02b'; g.fillRect(-8.5, -79, 17, 3);
    g.fillStyle = '#1c1d24'; for (const [x, y] of [[-4, -69], [4, -69], [0, -46], [0, -39]]) { g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); } g.fillStyle = '#ff7a1a'; g.fill(new Path2D('M-1-67L11-63L0-62Z'));
  }],
  stone: [70, 48, g => {
    g.fillStyle = '#14856755'; g.beginPath(); g.ellipse(7, 0, 31, 6, 0, 0, TAU); g.fill(); const o = new Path2D('M-28 0L-24-19L-8-33L12-31L26-16L29 0Z'); g.fillStyle = '#7d8794'; g.fill(o); g.fillStyle = '#525b68'; g.fill(new Path2D('M12-31L26-16L29 0H6L2-16Z')); g.save(); g.translate(0, -16); grain(g, new Path2D('M-28 16L-24-3L-8-17L12-15L26 0L29 16Z'), 28, '#2c333d', '#c3ccd6', 900); g.restore();
    g.fillStyle = '#fffdf6'; g.fill(new Path2D('M-24-18L-8-34L12-32L26-16C20-20 17-13 11-18C6-23 2-15-4-19C-11-24-16-13-24-18Z'));
  }],
  bone: [56, 40, g => { g.translate(0, -20); g.rotate(-.5); boneArt(g, '#fffaf0', '#c9a467', '#a5601c'); }],
  gold: [56, 40, g => { g.translate(0, -20); g.rotate(-.5); boneArt(g, '#ffcf3f', '#b56b0c', '#8a4b06'); }],
};
function boneArt(g, base, shade, edge) {
  const o = new Path2D('M-11-5.500H11C10-15 21-15 21-7C26-6 26 6 21 7C21 15 10 15 11 5.500H-11C-10 15-21 15-21 7C-26 6-26-6-21-7C-21-15-10-15-11-5.500Z');
  g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = 3; g.stroke(o); g.fillStyle = base; g.fill(o); grain(g, o, 23, shade, '#fff', 1500);
}
let sledArt;
function sledFront(g) { // červený předek saní se zlatým lemem, počátek na sněhu
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of [-1, 1]) { const o = new Path2D(`M${s * 33} 0C${s * 41}-2 ${s * 45}-16 ${s * 45}-32C${s * 45}-44 ${s * 56}-45 ${s * 56}-36C${s * 56}-31 ${s * 51}-31 ${s * 51}-35`); g.strokeStyle = '#6b3710'; g.lineWidth = 6.5; g.stroke(o); g.strokeStyle = '#d98a2b'; g.lineWidth = 3.6; g.stroke(o); } // skluznice
  const o = new Path2D('M-46-47C-20-38 20-38 46-47C49-26 42-10 29-6C11-1-11-1-29-6C-42-10-49-26-46-47Z');
  g.fillStyle = '#e3170c'; g.fill(o); g.save(); g.translate(0, -26); grain(g, new Path2D('M-46-21C-20-12 20-12 46-21C49 0 42 16 29 20C11 25-11 25-29 20C-42 16-49 0-46-21Z'), 47, '#6d0508', '#ff6a4a', 5200); g.restore();
  g.strokeStyle = '#8a4b06'; g.lineWidth = 5; g.stroke(o); g.strokeStyle = '#f4b02b'; g.lineWidth = 3; g.stroke(o); g.strokeStyle = '#ffe9a0'; g.lineWidth = 1; g.stroke(new Path2D('M-45-47C-20-39 20-39 44-47'));
  g.save(); g.translate(0, -21); starArt(g, 11); g.restore();
}
function sledge(g, frame, t, lean, bump) { // lean = −1…1 zatáčení, bump = 1→0 po nárazu
  sledArt ??= sprite4(130, 66, 65, 58, sledFront);
  const i = Math.floor(t * 20) % NOX.n, s = NOX.s, jolt = Math.sin(t * 23) * .7;
  g.save(); g.fillStyle = '#0b5a45'; g.globalAlpha *= .3; g.beginPath(); g.ellipse(4, 1, 54, 7, 0, 0, TAU); g.fill(); g.restore();
  g.save(); g.translate(0, jolt - Math.abs(Math.sin(bump * 9)) * 13 * bump); g.rotate(lean * .16 + Math.sin(bump * 16) * .3 * bump);
  g.fillStyle = '#5b2c0a'; g.fill(new Path2D('M-46-46C-47-62-40-68-30-68H30C40-68 47-62 46-46Z')); g.fillStyle = '#8a4b1a'; g.fill(new Path2D('M-42-46C-43-60-37-64-29-64H29C37-64 43-60 42-46Z')); // opěradlo
  g.save(); g.translate(0, -46); g.rotate(-lean * .09); g.beginPath(); g.rect(-43, -240, 100, 262); g.clip(); g.drawImage(frame(i, true), (NOX.x - 326) * s, -392 * s, NOX.w * s, NOX.h * s); g.restore();
  g.drawImage(sledArt, -65, -58, 130, 66); g.restore();
}

/* ---------- obrázky pro sudoku a pexeso ---------- */
/* ---------- raketa na ohňostroj, plocha 72×112 ---------- */
const ROCKET = [['#ee1509', '#6d0508', '#ff6a4a', '#fbf3cf'], ['#0b8a43', '#023318', '#4cc474', '#f4b02b'], ['#f4b02b', '#8a4b06', '#ffe08a', '#cf120c'], ['#8a2fb0', '#3b0f55', '#c673e6', '#ffd75e'], ['#1d86c8', '#07365c', '#6cc3f2', '#fbf3cf']];
function rocket(g, k, n) {
  const [base, shade, light, trim] = ROCKET[k], P = d => new Path2D(d), f = (d, col) => { g.fillStyle = col; g.fill(P(d)); };
  const hull = 'M36 3C47 13 53 27 53 42V88H19V42C19 27 25 13 36 3Z';
  f('M19 58C8 66 4 80 5 101C10 94 14 91 21 90Z', trim); f('M53 58C64 66 68 80 67 101C62 94 58 91 51 90Z', trim); f('M53 58C64 66 68 80 67 101C62 94 58 91 51 90Z', '#0003'); // křidélka
  f('M27 92H45L48 100H24Z', '#5b3208'); f('M36 92H45L48 100H36Z', '#0004');
  g.save(); g.clip(P(hull)); g.fillStyle = base; g.fillRect(0, 0, 72, 112); g.fillStyle = trim;
  if (k === 0 || k === 3) for (let y = 74; y < 130; y += 13) { g.beginPath(); g.moveTo(17, y); g.lineTo(55, y - 16); g.lineTo(55, y - 10); g.lineTo(17, y + 6); g.fill(); } // šikmé proužky
  else if (k === 1) for (const [x, y] of [[25, 72], [36, 78], [47, 72], [25, 84], [47, 84]]) { g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); } // puntíky
  else { g.beginPath(); g.moveTo(17, 74); for (let i = 0; i <= 6; i++) g.lineTo(19 + i * 5.7, i % 2 ? 68 : 76); g.lineTo(55, 82); for (let i = 6; i >= 0; i--) g.lineTo(19 + i * 5.7, i % 2 ? 75 : 83); g.fill(); } // cikcak
  f('M36 0C47 13 51 21 52 27Q36 34 20 27C21 21 25 13 36 0Z', trim); // špička
  for (let i = 0; i < 5200; i++) { // tečkovaný stín vpravo a světlo vlevo jako na baňkách
    const x = rnd(), y = rnd(), q = rnd(); if (q < Math.pow(clamp((x - .42) / .62), 1.5)) g.fillStyle = shade; else if (q < .42 * clamp(1 - Math.abs(x - .16) / .16)) g.fillStyle = light; else continue;
    g.fillRect(19 + x * 34, y * 90, .75, .75);
  }
  g.restore();
  f('M17 86H55V93H17Z', '#f4b02b'); f('M17 86H27V93H17Z', '#ffe9a0'); f('M44 86H55V93H44Z', '#a65f0b'); // zlatá obruč
  g.fillStyle = '#a65f0b'; g.beginPath(); g.arc(36.8, 50.8, 17.6, 0, TAU); g.fill(); g.fillStyle = '#ffd36a'; g.beginPath(); g.arc(36, 50, 17.2, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(36, 50, 14.8, 0, TAU); g.fill();
  number(g, n, 36, 50.4, n > 9 ? 19 : 22, '#04331b');
}
function nightSky(c) { // hvězdy, měsíc a zasněžená krajina pod ohňostrojem
  const W = innerWidth, H = innerHeight, b = document.createElement('canvas'), g = b.getContext('2d'); b.width = c.width; b.height = c.height; g.scale(c.width / W, c.width / W);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#04122b'); sky.addColorStop(.6, '#0b3350'); sky.addColorStop(1, '#0f5a55'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7000; i++) { g.fillStyle = '#010a18'; g.globalAlpha = Math.random() * .5; g.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
  for (let i = 0; i < 110; i++) { g.fillStyle = Math.random() < .3 ? '#ffe08a' : '#fff'; g.globalAlpha = .35 + Math.random() * .6; g.beginPath(); g.arc(Math.random() * W, Math.random() * H * .8, .5 + Math.random() * 1.1, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  const hill = (y, a, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, y + Math.sin(x / 74 + ph) * a); g.lineTo(W, H); g.fill(); };
  hill(H * .86, 12, '#0a4a4a', 1);
  for (let i = 0; i < 9; i++) { const x = (i + .3 + Math.random() * .4) * W / 9, s = 20 + Math.random() * 20, y = H * .9; g.fillStyle = '#032a2c'; g.beginPath(); g.moveTo(x, y - s * 1.7); g.lineTo(x + s * .55, y + 14); g.lineTo(x - s * .55, y + 14); g.fill(); }
  hill(H * .905, 9, '#2f9d93', 2.6); hill(H * .935, 7, '#e9eee0', .3);
  for (let i = 0; i < 2600; i++) { const y = H * .925 + Math.random() * H * .075; g.fillStyle = Math.random() < .5 ? '#2f9d93' : '#b9cfc6'; g.globalAlpha = .7 * (1 - (y - H * .925) / (H * .075)); g.fillRect(Math.random() * W, y, 1.3, 1.3); }
  return b;
}

const ICON = (() => {
  const w = s => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`, p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, l = (d, c, k) => p(d, 'none', `stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"`);
  return {
    tree: w(p('M21 36h6v9h-6z', '#8a4b16') + p('M24 3L37 20H31L42 38H6L17 20H11Z', '#0b8a43') + p('M24 3L37 20H31L42 38H24Z', '#045a2a')),
    star: w(p('M24 3l6 14 15 1.500-11.500 10L37 44 24 35.500 11 44l3.500-15.500L3 18.500 18 17z', '#f6b62d') + p('M24 3l6 14 15 1.500L24 25zM24 25l9.500 3.500L37 44 24 35.500z', '#c97c0b')),
    gift: w(p('M7 20h34v24H7z', '#ee1509') + p('M27 20h14v24H27zM4 13h40v8H4z', '#b30e08') + p('M20 13h8v31h-8z', '#f9c74a') + l('M24 13C10 14 12 0 24 12C36 0 38 14 24 13', '#f9c74a', 4)),
    flake: w(l('M24 4v40M6.700 14l34.600 20M41.300 14L6.700 34M18 7l6 6 6-6M18 41l6-6 6 6M7 21l8-2-2-8M41 27l-8 2 2 8M41 21l-8-2 2-8M7 27l8 2-2 8', '#2490c4', 3.2)),
    cane: w(l('M17 43V17a9 9 0 0 1 18 0v4', '#ee1509', 10) + l('M17 43V17a9 9 0 0 1 18 0v4', '#fff', 7) + p('M17 43V17a9 9 0 0 1 18 0v4', 'none', 'stroke="#ee1509" stroke-width="8" stroke-dasharray="5 6"')),
    bell: w(p('M24 7c-11 0-11 13-12 20l-5 8h34l-5-8c-1-7-1-20-12-20z', '#f6b62d') + p('M24 7c11 0 11 13 12 20l5 8H24z', '#c97c0b') + p('M18 37a6 6 0 0 0 12 0z', '#8a4b06') + l('M24 8C14 2 13 14 24 8C35 14 34 2 24 8', '#ee1509', 3.5)),
    bauble: w(p('M20 6h8v7h-8z', '#c97c0b') + `<circle cx="24" cy="28" r="16" fill="#8a2fb0"/>` + p('M24 12a16 16 0 0 1 0 32z', '#5f1a80') + l('M9 27l5-4 5 5 5-5 5 5 5-5 5 4', '#fbf3cf', 3)),
    cookie: w(p('M24 42C2 27 4 9 15 8c5 0 8 3 9 7 1-4 4-7 9-7 11 1 13 19-9 34z', '#b8661f') + l('M24 36C10 26 9 14 16 13.500c4 0 7 3 8 7 1-4 4-7 8-7 7 .5 6 12.500-8 22.500z', '#fff6e0', 2.4)),
    mitten: w(p('M13 34V18a10 10 0 0 1 20 0v3c4-5 10-1 7 4l-7 9z', '#12a98a') + p('M24 8a10 10 0 0 1 9 10v3c4-5 10-1 7 4l-7 9h-9z', '#077a62') + p('M11 34h24v9H11z', '#fff6e0', 'stroke="#d9c88c"')),
    candle: w(p('M17 20h14v24H17z', '#e8483a') + p('M24 20h7v24h-7z', '#a81710') + p('M24 2c7 8 6 15 0 16-6-1-7-8 0-16z', '#f9a21a') + p('M24 9c3 4 3 7 0 8-3-1-3-4 0-8z', '#fff0a3') + p('M9 41h30v4H9z', '#c97c0b')),
  };
})();

/* ---------- vánoční rám fotky: větvičky, baňky a světýlka ---------- */
function decorate(c) {
  const W = 236, H = W * c.offsetHeight / c.offsetWidth, g = c.getContext('2d');
  c.width = c.offsetWidth * dpr; c.height = c.offsetHeight * dpr; g.scale(c.width / W, c.width / W); g.lineCap = 'round';
  const twig = (x, y, a, len) => {
    g.save(); g.translate(x, y); g.rotate(a);
    for (const [dy, col] of [[4, '#033a1d'], [0, '#0b8a43']]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(-6, dy);
      for (let i = 0; i <= 6; i++) { const t = i / 6, w = 15 * (1 - t * .8); g.lineTo(len * t, dy - w); g.lineTo(len * (t + .1), dy - w * .35); }
      g.lineTo(len * 1.12, dy);
      for (let i = 6; i >= 0; i--) { const t = i / 6, w = 15 * (1 - t * .8); g.lineTo(len * (t + .1), dy + w * .35); g.lineTo(len * t, dy + w); }
      g.fill();
    }
    g.restore();
  };
  const L = 22, T = 26, Rr = W - 22, B = H - 32; // girlanda visí na širokém horním okraji, aby nezakrývala obličeje
  g.strokeStyle = '#033a1d'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(L, T); g.quadraticCurveTo(W / 2, T + 46, Rr, T); g.stroke();
  for (let i = 1; i < 12; i++) {
    const t = i / 12, x = L + (Rr - L) * t, y = T + 92 * t * (1 - t) + 4, col = ['#ffd75e', '#ff5a48', '#fff3c0', '#2fe0b4'][i % 4];
    const r = g.createRadialGradient(x, y, 0, x, y, 11); r.addColorStop(0, col); r.addColorStop(.3, col + '99'); r.addColorStop(1, col + '00');
    g.fillStyle = r; g.fillRect(x - 11, y - 11, 22, 22); g.fillStyle = col; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill();
  }
  twig(L, T, .04, 70); twig(L, T, 1.5, 46); twig(L, T, .6, 34); twig(Rr, T, Math.PI - .04, 70); twig(Rr, T, Math.PI - 1.5, 46); twig(Rr, T, Math.PI - .6, 34);
  twig(Rr, B, Math.PI + .12, 60); twig(Rr, B, Math.PI + 1.3, 52);
  for (const [x, y, r, skin] of [[L + 6, T + 20, 12, RED], [L + 30, T + 12, 8, GOLD], [Rr - 6, T + 20, 12, GOLD], [Rr - 32, T + 12, 8, RED], [Rr - 14, B - 4, 14, RED], [Rr - 38, B + 2, 9, GOLD]]) {
    g.save(); g.translate(x, y); ball(g, r, skin); g.restore();
  }
}

/* ---------- částice: sníh, ohňostroj, zlaté konfety ---------- */
function fit(c) { const g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * k; c.height = innerHeight * k; g.setTransform(k, 0, 0, k, 0, 0); return g; }
function loop(f) { let id, last = performance.now(), on = true; const go = n => { if (!on) return; const dt = Math.min(.05, (n - last) / 1000); last = n; f(dt, n / 1000); id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => { on = false; cancelAnimationFrame(id); }; }
function snowfall(c) {
  const g = fit(c), p = Array.from({ length: 70 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1.4 + Math.pow(Math.random(), 2) * 5, v: 20 + Math.random() * 42, a: Math.random() * TAU }));
  return loop((dt, t) => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const s of p) { s.y += (s.v + s.r * 5) * dt; if (s.y > innerHeight + 12) s.y = -12; g.globalAlpha = s.r > 4 ? .55 : .85; drawFlake(g, s.x + Math.sin(t + s.a) * 12, s.y, s.r); }
  });
}
function sparks() {
  const p = [];
  return {
    burst(x, y, n = 70, power = 260, cols = ['#ffd75e', '#ff5a48', '#2fe0b4', '#fff3c0']) {
      const c = cols[Math.random() * cols.length | 0];
      for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (.35 + Math.random() * .65); p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: Math.random() < .75 ? c : '#fff3c0', r: 1.4 + Math.random() * 2 }); }
    },
    draw(g, dt) {
      for (let i = p.length - 1; i >= 0; i--) {
        const s = p[i]; s.life -= dt * .75; if (s.life <= 0) { p.splice(i, 1); continue; }
        s.vx *= 1 - 1.6 * dt; s.vy = s.vy * (1 - 1.6 * dt) + 130 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        g.globalAlpha = Math.min(1, s.life * 1.6); g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    },
  };
}
