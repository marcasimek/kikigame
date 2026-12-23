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
const tierPath = ([y, w, h], dy = 0, cx = 200) => {
  const half = [[1, 1], [.5, .84], [.6, 1.2], [0, .74]], p = new Path2D();
  p.moveTo(cx, y + dy);
  half.forEach(([a, b]) => p.lineTo(cx + a * w, y + b * h + dy));
  half.slice(0, 3).reverse().forEach(([a, b]) => p.lineTo(cx - a * w, y + b * h + dy));
  p.closePath(); return p;
};
function paintTree() {
  const c = $('tree'), g = c.getContext('2d');
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr);
  const L = -ox / u, T = -oy / u, W = innerWidth / u, H = innerHeight / u;
  seed = 24;
  const grain = (n, color, prob, size = [.5, 1.15]) => {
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
  g.fillStyle = '#d99a1c';
  for (let i = 0; i < 5200; i++) {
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

/* ---------- papírová krajina ve stylu stromku: společné pozadí her ---------- */
const PAPER = { light: ['#fbf3cf', '#14d3a4', '#077f5b', '#14d3a4'], dark: ['#04522a', '#14d3a4', '#012c18', '#0f9a5e'] }; // papír, pás, stín, zrno
function fir(g, kind) { // malý stromek se stejnými patry jako ten velký, 96×150, počátek dole uprostřed
  const [base, band, shade, dot] = PAPER[kind], T = [[-150, 23, 40], [-131, 34, 56], [-98, 45, 78]];
  g.fillStyle = '#056b4c'; g.globalAlpha = .55; g.beginPath(); g.ellipse(-9, -3, 34, 7, -.12, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = '#a65f0b'; g.fillRect(-5, -40, 10, 40); g.fillStyle = '#6b3710'; g.fillRect(1, -40, 4, 40);
  for (let i = 2; i >= 0; i--) {
    const t = T[i], up = T[i - 1], p = tierPath(t, 0, 0); g.save(); g.clip(p); g.fillStyle = base; g.fillRect(-50, -152, 100, 160);
    if (up) { g.fillStyle = band; g.fill(tierPath(up, 10, 0)); g.fillStyle = shade; g.fill(tierPath(up, 4, 0)); }
    g.fillStyle = dot; for (let n = 0; n < 1500; n++) { const x = R(-1, 1) * t[1], y = t[0] + rnd() * t[2] * 1.2, q = up ? clamp(1 - (y - up[0] - up[2] * .85 - Math.abs(x) * .5) / 26) : 0; if (rnd() < .75 * q + .7 * clamp((y - t[0] - t[2] * .5) / (t[2] * .6)) * clamp(Math.abs(x) / (t[1] * .8))) g.fillRect(x, y, .75, .75); }
    g.restore();
  }
}
let firs;
const firAt = (g, kind, x, y, h) => { firs ??= { light: sprite4(100, 158, 50, 151, q => fir(q, 'light')), dark: sprite4(100, 158, 50, 151, q => fir(q, 'dark')) }; const k = h / 150; g.drawImage(firs[kind], x - 50 * k, y - 151 * k, 100 * k, 158 * k); };
/* sníh a kopce zabírají spodek od výšky at (0–1), nad nimi je zrnitý papír barvy sky */
function scenery(W, H, at = .86, sky = '#04522a', dot = '#012c18') {
  const c = document.createElement('canvas'), k = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = W * k; c.height = H * k; g.scale(k, k); seed = 77;
  g.fillStyle = sky; g.fillRect(0, 0, W, H); g.fillStyle = dot; for (let i = 0; i < W * H * .13; i++) { const x = rnd() * W, y = rnd() * H; if (rnd() < .12 + .6 * y / H) g.fillRect(x, y, 1.1, 1.1); }
  const z = (1 - at) * H, line = (y, a, ph) => x => y + Math.sin(x / W * 5.3 + ph) * a, hill = (f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) g.lineTo(x, f(x)); g.lineTo(W, H); g.fill(); };
  const a = line(at * H + z * .06, z * .06, 1), b = line(at * H + z * .28, z * .055, 2.6), d = line(at * H + z * .44, z * .04, .3), t = Math.min(120, z * .42);
  hill(a, '#077f5b'); for (let i = 0; i < 9; i++) { const x = (i + .25 + rnd() * .5) * W / 9; firAt(g, i % 3 === 1 ? 'light' : 'dark', x, Math.max(a(x), b(x) - 6) + 10, t * R(.75, 1.2)); }
  hill(x => b(x) - z * .035, '#077f5b'); hill(b, '#14d3a4'); hill(x => d(x) - z * .03, '#077f5b'); hill(d, '#fbf3cf');
  g.fillStyle = '#14d3a4'; for (let i = 0; i < W * z * .12; i++) { const x = rnd() * W, y = d(x) + rnd() * z * .56; if (rnd() < .8 * Math.pow(clamp(1 - (y - d(x)) / (z * .3)), 1.6)) g.fillRect(x, y, 1.1, 1.1); }
  return c;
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
const SNOW = Array.from({ length: 34 }, () => ({ x: rnd(), y: rnd(), v: R(8, 20), r: R(.8, 2.2), ph: rnd() * TAU }));
function frame(ms) {
  if (!calm) requestAnimationFrame(frame);
  if ($('screen').open && !calm) return; // pod otevřenou hrou se stromek nekreslí
  const t = ms / 1000, c = $('dust'), g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fffbe8';
  for (const s of SNOW) {
    g.globalAlpha = .75; g.beginPath();
    g.arc(s.x * innerWidth + Math.sin(t * .4 + s.ph) * 14, (s.y * innerHeight + t * s.v) % (innerHeight + 10) - 5, s.r, 0, TAU); g.fill();
  }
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
  g.fillStyle = '#8a4b06'; g.beginPath(); g.ellipse(0, 0, BW, BH, 0, 0, TAU); g.fill(); g.fillStyle = '#4a2203'; g.beginPath(); g.ellipse(0, 1.5, BW - 5, BH - 3, 0, 0, TAU); g.fill();
}
function basketFront(g) { // zlatý papír s mřížkou, krémový lem a červená mašle
  const o = new Path2D(`M${-BW} 0C${-BW + 3} 20 ${-BW + 9} 33 -38 ${BD}C-27 ${BD + 8} 27 ${BD + 8} 38 ${BD}C${BW - 9} 33 ${BW - 3} 20 ${BW} 0C${BW - 10} ${BH + 4} ${-BW + 10} ${BH + 4} ${-BW} 0Z`), f = (d, col) => { g.fillStyle = col; g.fill(new Path2D(d)); };
  g.fillStyle = '#f4b02b'; g.fill(o); g.save(); g.clip(o); g.strokeStyle = '#a65f0b'; g.lineWidth = 2.2;
  for (let i = -9; i < 10; i++) for (const q of [-1, 1]) { g.beginPath(); g.moveTo(i * 11 - 24 * q, -4); g.lineTo(i * 11 + 24 * q, 50); g.stroke(); } g.restore();
  g.save(); g.translate(0, 22); const b = new Path2D(); b.addPath(o, new DOMMatrix([1, 0, 0, 1, 0, -22])); grain(g, b, BW, '#7a3f05', '#fff0a3', 4200); g.restore();
  g.lineCap = 'round'; for (const [col, w, y] of [['#077f5b', 7, 1.6], ['#fbf3cf', 6.4, 0]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(0, y, BW - 1, BH, 0, .04, Math.PI - .04); g.stroke(); }
  f('M-2 21L-13 41L-7 38L-4 43L2 23Z', '#a30d08'); f('M2 21L13 41L7 38L4 43L-2 23Z', '#7d0806'); f('M0 20C-9 7-22 9-21 19C-21 29-9 30 0 21Z', '#ee1509'); f('M0 20C9 7 22 9 21 19C21 29 9 30 0 21Z', '#c4110a'); g.fillStyle = '#ff6a4a'; g.beginPath(); g.arc(0, 20.5, 4.3, 0, TAU); g.fill();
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
  g.fillStyle = c; g.fillRect(-5, -12, 10, 38); g.save(); g.translate(0, 7); grain(g, new Path2D('M-24-19H24V19H-24Z'), 25, '#0004', '#fff5', 900); g.restore();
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
  g => { const o = petals(8, 19.5, 1.8), h = new Path2D('M0 11C-14 2-10-9-4-8.500C-1.500-8 0-6 0-4.500C0-6 1.500-8 4-8.500C10-9 14 2 0 11Z'); g.fillStyle = '#e9b877'; g.fill(o); grain(g, o, 21, '#9c5a1c', '#ffeccb', 2400); g.strokeStyle = '#a5601c'; g.lineWidth = 1.6; g.fillStyle = '#e3170c'; g.fill(h); grain(g, h, 12, '#7d0806', '#ff7a5c', 700); g.stroke(h); }, // linecké se srdíčkem
  g => { const o = new Path2D('M-19 9C-23-14 5-26 19-9C24-1 22 9 17 13C13 15 11 11 12 6C12-3 3-6-4 0C-8 4-7 11-11 14C-15 16-18 14-19 9Z'); g.fillStyle = '#fff6e2'; g.fill(o); grain(g, o, 23, '#c99a55', '#ffffff', 2000); g.strokeStyle = '#c99a5588'; g.lineWidth = 1; g.stroke(new Path2D('M-12-5L-7 1M-3-11L-1-4M8-11L6-4M15-5L11 0')); }, // vanilkový rohlíček
  g => { const o = new Path2D('M0 20C-28 2-23-19-10-18C-4-18-1-14 0-10C1-14 4-18 10-18C23-19 28 2 0 20Z'), i = new Path2D('M0 14.500C-21 0-17-14-9.500-13.500C-4-13 0-9 0-4.500C0-9 4-13 9.500-13.500C17-14 21 0 0 14.500Z'); g.fillStyle = '#98501c'; g.fill(o); grain(g, o, 22, '#4b2208', '#cf8241', 2200); g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.stroke(i); g.fillStyle = '#ffd75e'; for (const [x, y] of [[-5, -4], [5, -4], [0, 4]]) { g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill(); } }, // perníkové srdce
  g => { const o = new Path2D('M0-22L12-7H7L17 6H11L20 18H-20L-11 6H-17L-7-7H-12Z'); g.lineJoin = 'round'; g.strokeStyle = '#fffaf0'; g.lineWidth = 3.4; g.stroke(o); g.fillStyle = '#14d3a4'; g.fill(o); grain(g, o, 22, '#056b4c', '#b9ffe9', 2200); for (const [x, y, c] of [[0, -11, '#ffd75e'], [-5, 0, '#ff5a48'], [6, 2, '#ffd75e'], [-9, 13, '#ffd75e'], [1, 11, '#ff5a48'], [11, 14, '#fff3c0']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 2.1, 0, TAU); g.fill(); } }, // stromeček
  g => { g.save(); g.translate(0, 1); starArt(g, 20); g.restore(); }, // zlatá hvězda
  g => { g.fillStyle = '#ffd75e'; const w = new Path2D('M-10-4L-23-12L-21-2L-24 9L-10 4ZM10-4L23-12L21-2L24 9L10 4Z'); g.fill(w); grain(g, w, 24, '#b56b0c', '#fff3c0', 1400); const o = new Path2D('M-14 0A14 13 0 1 0 14 0A14 13 0 1 0-14 0Z'); g.fillStyle = '#ee1509'; g.fill(o); g.save(); g.clip(o); g.strokeStyle = '#fbf3cf'; g.lineWidth = 3.6; for (const x of [-12, -1, 10]) { g.beginPath(); g.moveTo(x - 5, 15); g.quadraticCurveTo(x + 5, 0, x + 3, -15); g.stroke(); } g.restore(); grain(g, o, 15, '#6d0508', '#ff8a70', 1100); }, // bonbon
];

/* ---------- sáňkařský kopec, počátek dole uprostřed na sněhu ---------- */
const HILL = {
  pine: [92, 132, g => firAt(g, 'dark', 0, 0, 126)],
  side: [92, 132, g => firAt(g, 'light', 0, 0, 126)],
  man: [70, 92, g => {
    g.fillStyle = '#056b4c88'; g.beginPath(); g.ellipse(9, 0, 28, 6, 0, 0, TAU); g.fill();
    g.strokeStyle = '#a65f0b'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(new Path2D('M-15-38L-31-49M-27-46L-28-53M15-38L31-51M27-47L32-44'));
    for (const [y, r] of [[-18, 21], [-46, 15.5], [-66, 11.5]]) { const o = new Path2D(); o.arc(0, 0, r, 0, TAU); g.save(); g.translate(0, y); g.fillStyle = '#fbf3cf'; g.fill(o); grain(g, o, r, '#14d3a4', '#fff', 1300); g.strokeStyle = '#077f5b'; g.lineWidth = 1.4; g.stroke(o); g.restore(); }
    g.fillStyle = '#d3180f'; g.fill(new Path2D('M-12-58C-5-54 5-54 12-58L13-53C5-49-5-49-13-53Z')); g.fill(new Path2D('M4-54L12-38L6-36L1-52Z')); g.fillStyle = '#04331b'; g.fillRect(-13, -76, 26, 4); g.fillRect(-8.5, -89, 17, 14); g.fillStyle = '#f4b02b'; g.fillRect(-8.5, -79, 17, 3);
    g.fillStyle = '#1c1d24'; for (const [x, y] of [[-4, -69], [4, -69], [0, -46], [0, -39]]) { g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); } g.fillStyle = '#f4900b'; g.fill(new Path2D('M-1-67L11-63L0-62Z'));
  }],
  stone: [70, 48, g => {
    g.fillStyle = '#056b4c88'; g.beginPath(); g.ellipse(7, 0, 31, 6, 0, 0, TAU); g.fill(); const o = new Path2D('M-28 0L-24-19L-8-33L12-31L26-16L29 0Z'); g.fillStyle = '#4a8573'; g.fill(o); g.fillStyle = '#235648'; g.fill(new Path2D('M12-31L26-16L29 0H6L2-16Z')); g.save(); g.translate(0, -16); grain(g, new Path2D('M-28 16L-24-3L-8-17L12-15L26 0L29 16Z'), 28, '#04331b', '#a5dccb', 900); g.restore();
    g.fillStyle = '#14d3a4'; g.fill(new Path2D('M-24-18L-8-34L12-32L26-16C20-20 17-13 11-18C6-23 2-15-4-19C-11-24-16-13-24-18Z'));
  }],
  bone: [56, 40, g => { g.translate(0, -20); g.rotate(-.5); boneArt(g, '#fffdf0', '#d9a441', '#cf120c'); }],
  gold: [56, 40, g => { g.translate(0, -20); g.rotate(-.5); boneArt(g, '#ffcf3f', '#b56b0c', '#8a4b06'); }],
};
function boneArt(g, base, shade, edge) {
  const o = new Path2D('M-11-5.500H11C10-15 21-15 21-7C26-6 26 6 21 7C21 15 10 15 11 5.500H-11C-10 15-21 15-21 7C-26 6-26-6-21-7C-21-15-10-15-11-5.500Z');
  g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = 3; g.stroke(o); g.fillStyle = base; g.fill(o); grain(g, o, 23, shade, '#fff', 1500);
}
let sledArt;
function sledFront(g) { // červený papír se zrnem jako baňka, krémový lem, zlaté skluznice a hvězda ze stromku
  for (const q of [-1, 1]) for (const [col, w, d] of [['#8f4f08', 8, 1.6], ['#f4b02b', 6.6, 0], ['#ffe9a0', 2, -1.6]]) { g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; g.stroke(new Path2D(`M${q * 30 + d} -2C${q * 47 + d} 0 ${q * 51 + d}-14 ${q * 50 + d}-34C${q * 50 + d}-47 ${q * 61 + d}-46 ${q * 59 + d}-37`)); }
  const o = new Path2D('M-47-48C-20-39 20-39 47-48C48-28 41-13 28-8C10-3-10-3-28-8C-41-13-48-28-47-48Z'), b = new Path2D(); b.addPath(o, new DOMMatrix([1, 0, 0, 1, 0, 27]));
  g.fillStyle = RED[0]; g.fill(o); g.save(); g.translate(0, -27); grain(g, b, 48, RED[1], RED[2], 6500); g.restore();
  for (const [col, dy] of [['#6d0508', 5], ['#fbf3cf', 0]]) { let d = `M-49 ${-50 + dy}C-20 ${-41 + dy} 20 ${-41 + dy} 49 ${-50 + dy}`; for (let i = 7; i >= 0; i--) { const x = -49 + i * 12.25, y = -50 + 7 * (1 - Math.pow((x + 6) / 49, 2)) + dy; d += `Q${x + 12.25} ${y + 13} ${x + 6} ${y + 12}T${x} ${y + 5}`; } g.fillStyle = col; g.fill(new Path2D(d + 'Z')); } // vlnkovaný lem jako sníh
  g.save(); g.translate(0, -20); starArt(g, 13); g.restore();
}
function sledge(g, frame, t, lean, bump) { // lean = −1…1 zatáčení, bump = 1→0 po nárazu
  sledArt ??= sprite4(136, 70, 68, 60, sledFront);
  const i = Math.floor(t * 20) % NOX.n, s = NOX.s, jolt = Math.sin(t * 23) * .7;
  g.save(); g.fillStyle = '#077f5b'; g.beginPath(); g.ellipse(-12, 1, 58, 9, -.07, 0, TAU); g.fill(); g.restore();
  g.save(); g.translate(0, jolt - Math.abs(Math.sin(bump * 9)) * 13 * bump); g.rotate(lean * .16 + Math.sin(bump * 16) * .3 * bump);
  g.fillStyle = '#6d0508'; g.fill(new Path2D('M-46-46C-47-62-40-68-30-68H30C40-68 47-62 46-46Z')); g.fillStyle = '#a30d08'; g.fill(new Path2D('M-42-46C-43-60-37-64-29-64H29C37-64 43-60 42-46Z')); // opěradlo
  g.save(); g.translate(0, -46); g.rotate(-lean * .09); g.beginPath(); g.rect(-43, -240, 100, 262); g.clip(); g.drawImage(frame(i, true), (NOX.x - 326) * s, -392 * s, NOX.w * s, NOX.h * s); g.restore();
  g.drawImage(sledArt, -68, -60, 136, 70); g.restore();
}

/* ---------- obrázky pro sudoku a pexeso ---------- */
/* ---------- raketa na ohňostroj, plocha 72×112 ---------- */
const ROCKET = [['#ee1509', '#6d0508', '#ff6a4a', '#fbf3cf'], ['#0b8a43', '#023318', '#4cc474', '#f4b02b'], ['#f4b02b', '#8a4b06', '#ffe08a', '#cf120c'], ['#14c79a', '#045a44', '#8ff0d3', '#fbf3cf'], ['#fbf3cf', '#c7a955', '#ffffff', '#cf120c']];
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
const ICON = (() => {
  const w = s => `<svg viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`, p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, l = (d, c, k) => p(d, 'none', `stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"`);
  return {
    tree: w(p('M21 36h6v9h-6z', '#8a4b16') + p('M24 3L37 20H31L42 38H6L17 20H11Z', '#0b8a43') + p('M24 3L37 20H31L42 38H24Z', '#045a2a')),
    star: w(p('M24 3l6 14 15 1.500-11.500 10L37 44 24 35.500 11 44l3.500-15.500L3 18.500 18 17z', '#f6b62d') + p('M24 3l6 14 15 1.500L24 25zM24 25l9.500 3.500L37 44 24 35.500z', '#c97c0b')),
    gift: w(p('M7 20h34v24H7z', '#ee1509') + p('M27 20h14v24H27zM4 13h40v8H4z', '#b30e08') + p('M20 13h8v31h-8z', '#f9c74a') + l('M24 13C10 14 12 0 24 12C36 0 38 14 24 13', '#f9c74a', 4)),
    flake: w(l('M24 4v40M6.700 14l34.600 20M41.300 14L6.700 34M18 7l6 6 6-6M18 41l6-6 6 6M7 21l8-2-2-8M41 27l-8 2 2 8M41 21l-8-2 2-8M7 27l8 2-2 8', '#0a9574', 3.2)),
    cane: w(l('M17 43V17a9 9 0 0 1 18 0v4', '#ee1509', 10) + l('M17 43V17a9 9 0 0 1 18 0v4', '#fff', 7) + p('M17 43V17a9 9 0 0 1 18 0v4', 'none', 'stroke="#ee1509" stroke-width="8" stroke-dasharray="5 6"')),
    bell: w(p('M24 7c-11 0-11 13-12 20l-5 8h34l-5-8c-1-7-1-20-12-20z', '#f6b62d') + p('M24 7c11 0 11 13 12 20l5 8H24z', '#c97c0b') + p('M18 37a6 6 0 0 0 12 0z', '#8a4b06') + l('M24 8C14 2 13 14 24 8C35 14 34 2 24 8', '#ee1509', 3.5)),
    bauble: w(p('M20 6h8v7h-8z', '#c97c0b') + `<circle cx="24" cy="28" r="16" fill="#ee1509"/>` + p('M24 12a16 16 0 0 1 0 32z', '#a30d08') + l('M9 27l5-4 5 5 5-5 5 5 5-5 5 4', '#fbf3cf', 3)),
    cookie: w(p('M24 42C2 27 4 9 15 8c5 0 8 3 9 7 1-4 4-7 9-7 11 1 13 19-9 34z', '#b8661f') + l('M24 36C10 26 9 14 16 13.500c4 0 7 3 8 7 1-4 4-7 8-7 7 .5 6 12.500-8 22.500z', '#fff6e0', 2.4)),
    mitten: w(p('M13 34V18a10 10 0 0 1 20 0v3c4-5 10-1 7 4l-7 9z', '#14c79a') + p('M24 8a10 10 0 0 1 9 10v3c4-5 10-1 7 4l-7 9h-9z', '#077a62') + p('M11 34h24v9H11z', '#fff6e0', 'stroke="#d9c88c"')),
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
  const g = fit(c), p = Array.from({ length: 70 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 2.6, v: 20 + Math.random() * 42, a: Math.random() * TAU }));
  return loop((dt, t) => {
    g.clearRect(0, 0, innerWidth, innerHeight); g.fillStyle = '#fffbe8';
    for (const s of p) { s.y += s.v * dt; if (s.y > innerHeight + 5) s.y = -5; g.globalAlpha = .8; g.beginPath(); g.arc(s.x + Math.sin(t + s.a) * 12, s.y, s.r, 0, TAU); g.fill(); }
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
