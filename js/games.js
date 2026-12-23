// Devět miniher. Každá dostane místo na obrazovce (box) a api: photo, stat, onStop, later, stopClock, finish.

const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sheet = (cls, ratio, reserve) => { // plocha s daným poměrem stran, která se vždy vejde na displej
  const e = el('div', `sheet ${cls}`);
  e.style.cssText = `width:min(100vw - 24px, 440px, (100dvh - ${reserve}px) * ${ratio});aspect-ratio:${ratio}`;
  return e;
};
const backdrop = src => Object.assign(el('img', 'photo'), { src, alt: '', draggable: false });

const GAMES = {
  /* ----- 24. chytání dárečků ----- */
  gifts(box, api) {
    const c = el('canvas', 'cover'); box.append(c);
    const g = fit(c), W = innerWidth, H = innerHeight, k = Math.min(W / 390, H / 760) * .95, ground = H - 34, rim = ground - RIM * k, fx = sparks();
    const sprite = (w, h, ox, oy, s, draw) => { const e = document.createElement('canvas'), q = 3, x = e.getContext('2d'); e.width = w * s * q; e.height = h * s * q; x.scale(s * q, s * q); x.translate(ox, oy); draw(x); return e; };
    let dog = null; const pic = new Image(); pic.onload = () => { dog = noxFrames(pic); }; pic.src = (window.PHOTOS && PHOTOS.nox) || 'photos/nox.webp';
    const gi = k * .82, sink = [], pile = [[-24, -3, -.3, 0], [22, -4, .25, 1], [-2, 1, .1, 2]]; // sink = dárky právě padající do košíku, pile = dárky vykukující po 8, 20 a 35 bodech
    const boxes = WRAP.map(w => sprite(72, 80, 36, 46, gi, x => { giftBox(x, w); giftLid(x, w); }));
    const gold = sprite(72, 80, 36, 46, gi, x => { giftBox(x, ['#ffd75e', '#d98a12', '#fff7da']); giftLid(x, ['#ffd75e', '#d98a12', '#fff7da']); });
    const lump = sprite(72, 80, 36, 46, gi, coal);
    const big = WRAP[0];
    // Krajina
    const bg = document.createElement('canvas'); bg.width = c.width; bg.height = c.height;
    const b = bg.getContext('2d'); b.scale(c.width / W, c.width / W);
    b.fillStyle = '#04522a'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { b.fillStyle = '#012c18'; b.globalAlpha = Math.random(); b.fillRect(Math.random() * W, Math.pow(Math.random(), .6) * H, 1.2, 1.2); }
    b.globalAlpha = 1;
    const hill = (y, a, col, ph) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) b.lineTo(x, y + Math.sin(x / 74 + ph) * a); b.lineTo(W, H); b.fill(); };
    hill(H * .66, 16, '#077f5b', 1);
    for (let i = 0; i < 9; i++) { const x = (i + .3 + Math.random() * .4) * W / 9, s = 26 + Math.random() * 26, y = H * .73; b.fillStyle = '#033a1d'; b.beginPath(); b.moveTo(x, y - s * 1.7); b.lineTo(x + s * .55, y + 14); b.lineTo(x - s * .55, y + 14); b.fill(); }
    hill(H * .73, 13, '#14d3a4', 2.6); hill(H * .78, 9, '#fbf3cf', .3);
    for (let i = 0; i < 6000; i++) { const y = H * .77 + Math.random() * H * .23; b.fillStyle = Math.random() < .5 ? '#14d3a4' : '#e9dfae'; b.globalAlpha = .7 * Math.pow(1 - (y - H * .77) / (H * .23), 1.5); b.fillRect(Math.random() * W, y, 1.3, 1.3); }

    const barY = api.box.querySelector('.bar').getBoundingClientRect().bottom + 6, LEN = 60, items = [], texts = [];
    let deck = [], x = W / 2, goal = x, lean = 0, squash = 0, clock = 0, t = 0, next = .5, score = 0, lastX = W / 2, present = null, ended = false;
    const aim = e => { goal = Math.max(60 * k, Math.min(W - 60 * k, e.clientX)); };
    c.style.touchAction = 'none'; c.onpointerdown = aim; c.onpointermove = aim;
    api.stat('0');
    const step = dt => {
      if (!document.hidden) t += dt;
      if (present) goal = W * .2;
      const px = x; x += (goal - x) * Math.min(1, dt * 16); lean += (Math.max(-.22, Math.min(.22, (x - px) / Math.max(dt, .001) / 2600)) - lean) * Math.min(1, dt * 12);
      squash = Math.max(0, squash - dt * 5);
      if (t < LEN && t > next) {
        if (!deck.length) deck = shuffle(['coal', 'coal', 'coal', 'gold', ...Array(7).fill('gift')]); // každá jedenáctka má stejné složení
        const p = t / LEN, kind = deck.pop(), reach = W * .62; // další dárek je vždy v dosahu
        lastX = Math.max(34, Math.min(W - 34, lastX + (Math.random() * 2 - 1) * reach));
        items.push({ x: lastX, y: -30, v: H * (.36 + .34 * p) * (.85 + Math.random() * .35), a: Math.random() * TAU, kind, img: kind === 'coal' ? lump : kind === 'gold' ? gold : pick(boxes) });
        next = t + .9 - .42 * p;
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i], y0 = o.y; o.y += o.v * dt; o.x += (o.vx || 0) * dt;
        if (y0 < rim + 6 && o.y >= rim - 6 && Math.abs(o.x - x) < 54 * k) {
          const add = o.kind === 'coal' ? -2 : o.kind === 'gold' ? 3 : 1;
          score = Math.max(0, score + add); api.stat(String(score)); squash = 1;
          texts.push({ x: o.x, y: rim - 14, s: add > 0 ? `+${add}` : '−2', c: add > 0 ? '#0b7d34' : '#cf120c', life: 1 });
          ding(add < 0 ? 170 : add === 3 ? 1175 : 700 + Math.random() * 180, .18);
          sink.push({ img: o.img, x: (o.x - x) / k, y: -6, life: 1 }); if (add > 0) fx.burst(o.x, rim, add === 3 ? 26 : 9, 130);
          items.splice(i, 1);
        } else if (y0 < rim + 6 && o.y >= rim - 6 && !o.vx && Math.abs(o.x - x) < 84 * k) { o.vx = Math.sign(o.x - x) * 150; ding(240, .08, .05); // jen škrtl o okraj: odskočí stranou
        } else if (o.y > ground - 14 * k) { o.vx = 0; o.gone = (o.gone || 0) + dt; o.v = 0; if (o.gone > .5) items.splice(i, 1); }
      }
      if (t >= LEN && !items.length && !present) present = { y: -90, v: 0, open: 0, wait: 0 };
      if (present) { // poslední velký dárek dopadne a otevře se
        const s = 2.2 * k, floor = ground - 26 * s;
        if (!present.landed) { present.v += 900 * dt; present.y += present.v * dt; if (present.y >= floor) { present.y = floor; if (present.v > 160) { present.v *= -.38; ding(150, .15, .14); } else present.landed = true; } }
        else { present.wait += dt; if (present.wait > .7) { if (!present.open) { fx.burst(W * .58, floor - 30, 150, 520, ['#ffd75e', '#fff3c0']); fanfare(); } present.open += dt; } if (present.open > 1.1 && !ended) { ended = true; api.finish(score); } }
      }
    };
    const draw = dt => {
      g.globalAlpha = 1; g.drawImage(bg, 0, 0, W, H);
      const img = (im, x, y, a, sx = 1, sy = 1, ax = 36, ay = 46, s = gi) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); g.drawImage(im, -ax * s, -ay * s, im.width / 3, im.height / 3); g.restore(); };
      if (t < LEN) { g.lineCap = 'round'; g.lineWidth = 7; for (const [col, f] of [['#01301b', 1], ['#f4b02b', 1 - t / LEN]]) { g.strokeStyle = col; g.beginPath(); g.moveTo(20, barY); g.lineTo(20 + (W - 40) * f, barY); g.stroke(); } }
      const fall = o => { g.globalAlpha = o.gone ? Math.max(0, 1 - o.gone * 2) : 1; img(o.img, o.x, o.y, o.gone ? 0 : Math.sin(o.a + t * 2.4) * .28); g.globalAlpha = 1; };
      for (const o of items) if (o.y >= rim) fall(o); // co minulo košík, je za ním
      if (dog) {
        g.save(); g.translate(x, ground); g.scale(k, k);
        nox(g, dog, clock += dt, lean / .22, squash, q => {
          const put = (im, X, Y, a, z) => { q.save(); q.translate(X, Y); q.rotate(a); q.scale(z, z); q.drawImage(im, -36, -46, 72, 80); q.restore(); };
          pile.forEach(([X, Y, a, n], i) => { if (score >= [8, 20, 35][i]) put(boxes[n], X, Y, a, .5); });
          for (let i = sink.length - 1; i >= 0; i--) { const o = sink[i]; put(o.img, o.x * .8, o.y, 0, .7 - (1 - o.life) * .25); o.y += dt * 120; o.life -= dt * 5; if (o.life <= 0) sink.splice(i, 1); }
        });
        g.restore();
      }
      for (const o of items) if (o.y < rim) fall(o); // dokud padají, jsou před Noxem
      if (present) {
        const s = 2.2 * k, X = W * .58, o = Math.min(1, present.open), sh = present.landed && present.wait < .7 ? Math.sin(present.wait * 60) * 3 : 0;
        g.save(); g.translate(X + sh, present.y); g.scale(s, s);
        if (o) { const r = g.createRadialGradient(0, -10, 2, 0, -10, 70 + o * 160); r.addColorStop(0, '#fff6c9'); r.addColorStop(1, '#ffd75e00'); g.fillStyle = r; g.fillRect(-260, -260, 520, 520); }
        giftBox(g, big); g.translate(o * 46, -o * 70); g.rotate(o * 1.6); giftLid(g, big); g.restore();
      }
      fx.draw(g, dt);
      g.textAlign = 'center'; g.font = `${30 * k}px "Berkshire Swash", serif`;
      for (let i = texts.length - 1; i >= 0; i--) { const s = texts[i]; s.life -= dt * 1.3; s.y -= 60 * dt; if (s.life <= 0) { texts.splice(i, 1); continue; } g.globalAlpha = Math.min(1, s.life * 2); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#fbf3cf'; g.strokeText(s.s, s.x, s.y); g.fillStyle = s.c; g.fillText(s.s, s.x, s.y); }
      g.globalAlpha = 1;
    };
    api.debug = { skip: () => { t = LEN; items.length = 0; }, step, draw, items, move: v => { goal = v; }, state: () => ({ t, score, x, rim, present }) };
    api.onStop(loop(dt => { step(dt); draw(dt); }));
  },

  /* ----- 25. skládačka ----- */
  jigsaw(box, api) {
    const C = 5, R = 7, N = C * R, s = sheet('jig', 3 / 4, 150), at = [...Array(N).keys()];
    do shuffle(at); while (at.some((v, i) => v === i)); // žádný dílek nezačíná na svém místě
    box.append(s);
    const tiles = at.map((_, id) => { // id = správné místo dílku, at[místo] = id
      const b = el('b'); b.style.cssText = `width:${100 / C}%;height:${100 / R}%;background-image:url("${api.photo}");background-size:${C * 100}% ${R * 100}%;background-position:${id % C / (C - 1) * 100}% ${(id / C | 0) / (R - 1) * 100}%`;
      s.append(b); return b;
    });
    const put = (b, p) => { b.style.transform = `translate(${p % C * 100}%, ${(p / C | 0) * 100}%)`; };
    const settle = () => at.forEach((id, p) => { put(tiles[id], p); tiles[id].classList.toggle('ok', id === p); });
    settle();
    let sel = null, drag = null, done = false;
    const swap = (a, b) => {
      [at[a], at[b]] = [at[b], at[a]]; settle();
      ding(at[a] === a || at[b] === b ? 880 : 440, .15);
      if (at.every((v, i) => v === i)) { done = true; api.stopClock(); api.later(() => api.finish(), 900); }
    };
    const slot = e => { const r = s.getBoundingClientRect(), x = Math.floor((e.clientX - r.x) / r.width * C), y = Math.floor((e.clientY - r.y) / r.height * R); return x < 0 || x >= C || y < 0 || y >= R ? -1 : y * C + x; };
    s.onpointerdown = e => { const p = slot(e); if (done || p < 0 || at[p] === p) return; s.setPointerCapture(e.pointerId); drag = { p, x: e.clientX, y: e.clientY, b: tiles[at[p]] }; drag.b.classList.add('held'); };
    s.onpointermove = e => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 7) drag.moved = true;
      drag.b.style.transform = `translate(calc(${drag.p % C * 100}% + ${dx}px), calc(${(drag.p / C | 0) * 100}% + ${dy}px)) scale(1.06)`;
    };
    const mark = p => { tiles.forEach(t => t.classList.remove('sel')); sel = p; if (p !== null) tiles[at[p]].classList.add('sel'); };
    s.onpointerup = s.onpointercancel = e => {
      if (!drag) return; const d = drag, q = slot(e); drag = null; d.b.classList.remove('held');
      if (!d.moved) { put(d.b, d.p); if (sel === null) mark(d.p); else if (sel === d.p) mark(null); else { const a = sel; mark(null); swap(a, d.p); } return; }
      mark(null); if (e.type === 'pointerup' && q >= 0 && q !== d.p && at[q] !== q) swap(d.p, q); else put(d.b, d.p);
    };
    api.debug = { solve() { for (let i = 0; i < N && !done; i++) if (at[i] !== i) swap(i, at.indexOf(i)); }, at };
  },

  /* ----- 26. sudoku 6×6 ----- */
  sudoku(box, api) {
    const names = ['tree', 'star', 'gift', 'flake', 'cane', 'bell'], n = 6;
    const ok = (b, i, v) => { const r = i / n | 0, c = i % n; for (let j = 0; j < 36; j++) if (j !== i && b[j] === v) { const R = j / n | 0, C = j % n; if (R === r || C === c || ((R >> 1) === (r >> 1) && (C / 3 | 0) === (c / 3 | 0))) return false; } return true; };
    const count = (b, lim = 2) => { let best = -1, opts; for (let i = 0; i < 36; i++) if (b[i] < 0) { const o = [0, 1, 2, 3, 4, 5].filter(v => ok(b, i, v)); if (best < 0 || o.length < opts.length) { best = i; opts = o; } } if (best < 0) return 1; let k = 0; for (const v of opts) { b[best] = v; k += count(b, lim - k); b[best] = -1; if (k >= lim) break; } return k; };
    // Vyřešená mřížka: zamíchané řady, sloupce a obrázky
    const rows = shuffle([0, 1, 2]).flatMap(b => shuffle([0, 1]).map(r => b * 2 + r)), cols = shuffle([0, 1]).flatMap(b => shuffle([0, 1, 2]).map(c => b * 3 + c)), map = shuffle([0, 1, 2, 3, 4, 5]);
    const full = rows.flatMap(r => cols.map(c => map[(r % 2 * 3 + (r >> 1) + c) % 6])), b = [...full];
    let left = 36; for (const i of shuffle([...Array(36).keys()])) { if (left <= 13) break; const v = b[i]; b[i] = -1; if (count([...b]) !== 1) b[i] = v; else left--; }
    const given = b.map(v => v >= 0), s = sheet('sud', 1, 260), grid = el('div', 'grid'); grid.style.gridTemplate = 'repeat(6, 1fr) / repeat(6, 1fr)';
    s.append(backdrop(api.photo), grid);
    let cur = -1, done = false;
    const cells = b.map((v, i) => { const e = el('button', `${given[i] ? 'given ' : ''}${i % 6 === 2 ? 'r ' : ''}${(i / 6 | 0) % 2 && i < 30 ? 'b' : ''}`); e.setAttribute('aria-label', `Řada ${(i / 6 | 0) + 1}, sloupec ${i % 6 + 1}`); e.onclick = () => { if (given[i] || done) return; cur = i; paint(); }; grid.append(e); return e; });
    const paint = () => cells.forEach((e, i) => { e.innerHTML = b[i] < 0 ? '' : ICON[names[b[i]]]; e.classList.toggle('pick', i === cur); e.classList.toggle('bad', b[i] >= 0 && !given[i] && !ok(b, i, b[i])); });
    const set = v => {
      if (cur < 0 || done) return; b[cur] = b[cur] === v ? -1 : v; ding(b[cur] >= 0 && !ok(b, cur, v) ? 200 : 620, .12); paint();
      if (b.every((v, i) => v >= 0 && ok(b, i, v))) { // celé vyřešené: políčka se rozletí a pod nimi je fotka
        done = true; cur = -1; paint(); api.stopClock(); shuffle([...cells]).forEach((e, i) => api.later(() => e.classList.add('gone'), 300 + i * 45)); api.later(() => api.finish(), 3300);
      }
    };
    const keys = el('div', 'keys'); names.forEach((x, v) => { const e = el('button', '', ICON[x]); e.setAttribute('aria-label', x); e.onclick = () => set(v); keys.append(e); });
    const wipe = el('button', '', '<svg viewBox="0 0 48 48"><path d="M12 12l24 24M36 12L12 36" stroke="#a81710" stroke-width="6" stroke-linecap="round"/></svg>'); wipe.setAttribute('aria-label', 'Smazat'); wipe.onclick = () => { if (cur >= 0 && !done) { b[cur] = -1; paint(); } }; keys.append(wipe);
    box.append(s, keys); paint();
    api.debug = { solve() { full.forEach((v, i) => { if (b[i] !== v && !done) { cur = i; set(v); } }); }, given, unique: () => count(b.map((v, i) => given[i] ? v : -1)) };
  },

  /* ----- 27. pexeso ----- */
  memory(box, api) {
    const s = sheet('', 3 / 4, 150), grid = el('div', 'grid mem'), deck = shuffle([...Object.keys(ICON), ...Object.keys(ICON)]);
    grid.style.gridTemplate = 'repeat(5, 1fr) / repeat(4, 1fr)'; s.append(backdrop(api.photo), grid); box.append(s); s.style.background = '#01301b';
    let up = [], pairs = 0, timer;
    const down = () => { clearTimeout(timer); up.forEach(c => c.classList.remove('up')); up = []; };
    const cards = deck.map((name, i) => {
      const e = el('button', '', `<span class="back"><svg viewBox="0 0 48 48"><path d="M24 2l5 17 17 5-17 5-5 17-5-17-17-5 17-5z" fill="currentColor"/></svg></span><span class="front">${ICON[name]}</span>`);
      e.dataset.name = name; e.setAttribute('aria-label', `Karta ${i + 1}`);
      e.onclick = () => {
        if (up.includes(e) || e.classList.contains('gone')) return; if (up.length === 2) down();
        e.classList.add('up'); up.push(e); ding(560, .1);
        if (up.length < 2) return;
        if (up[0].dataset.name === name) { const two = up; up = []; pairs++; ding(990, .3); api.later(() => two.forEach(c => c.classList.add('gone')), 300); if (pairs === 10) { api.stopClock(); api.later(() => api.finish(), 2300); } }
        else timer = setTimeout(down, 850);
      };
      grid.append(e); return e;
    });
    api.onStop(() => clearTimeout(timer));
    api.debug = { solve() { for (const n of Object.keys(ICON)) cards.filter(c => c.dataset.name === n).forEach(c => c.click()); }, cards };
  },

  /* ----- 28. hádání slova ----- */
  word(box, api) {
    const split = w => w.match(/CH|./g), word = split(SECRET), abc = split('AÁBCČDĎEÉĚFGHCHIÍJKLMNŇOÓPRŘSŠTŤUÚŮVXYÝZŽ'), LIVES = 8;
    const pic = el('div', 'sheet guess'), img = backdrop(api.photo); pic.append(img);
    const bulbs = el('div', 'bulbs', '<i></i>'.repeat(LIVES)), slots = el('div', 'slots', word.map(() => '<b></b>').join('')), keys = el('div', 'abc');
    let miss = 0, hit = 0, over = false;
    const blur = () => { img.style.filter = `blur(${18 * (1 - hit / word.length)}px)`; img.style.transform = `scale(${1 + .12 * (1 - hit / word.length)})`; }; // odhalená fotka je vidět celá
    const guess = (l, b) => {
      if (over || b.className) return; const n = word.filter(x => x === l).length;
      b.className = n ? 'yes' : 'no'; ding(n ? 880 : 170, .2);
      if (n) { word.forEach((x, i) => { if (x === l) slots.children[i].textContent = l; }); hit += n; blur(); } else { bulbs.children[LIVES - ++miss].className = 'off'; api.stat(String(miss)); }
      if (hit === word.length || miss === LIVES) { over = true; word.forEach((x, i) => { if (!slots.children[i].textContent) { slots.children[i].textContent = x; slots.children[i].className = 'miss'; } }); hit = word.length; blur(); api.later(() => api.finish(miss), 2200); }
    };
    abc.forEach(l => { const b = el('button', '', l); b.onclick = () => guess(l, b); keys.append(b); });
    blur(); box.append(pic, bulbs, slots, keys);
    api.debug = { press: l => [...keys.children].find(b => b.textContent === l).click(), word };
  },

  /* ----- 29. vánoční tango: 0 = kousající Nox, 1 = kadící Nox ----- */
  tango(box, api) {
    const n = 6, lines = [...Array(n).keys()].flatMap(a => [[...Array(n).keys()].map(k => a * n + k), [...Array(n).keys()].map(k => k * n + a)]); // všechny řady a sloupce
    const mine = lines.reduce((m, l) => { l.forEach(i => m[i].push(l)); return m; }, Array.from({ length: 36 }, () => []));
    const ok = (b, i, v, signs) => { // smí na políčko i přijít v?
      for (const l of mine[i]) { const s = l.map(j => j === i ? v : b[j]); if (s.filter(x => x === v).length > 3) return false; for (let k = 0; k < 4; k++) if (s[k] === v && s[k + 1] === v && s[k + 2] === v) return false; }
      return signs.every(([p, q, same]) => { const o = p === i ? q : q === i ? p : -1; return o < 0 || b[o] < 0 || (b[o] === v) === same; });
    };
    const count = (b, signs, lim = 2) => { let best = -1, opts; for (let i = 0; i < 36; i++) if (b[i] < 0) { const o = shuffle([0, 1]).filter(v => ok(b, i, v, signs)); if (best < 0 || o.length < opts.length) { best = i; opts = o; } if (!o.length) break; } if (best < 0) return 1; let k = 0; for (const v of opts) { b[best] = v; k += count(b, signs, lim - k); if (k >= lim) { if (lim > 1) b[best] = -1; break; } b[best] = -1; } return k; };
    const full = Array(36).fill(-1); count(full, [], 1); // s limitem 1 zůstane v poli hotové řešení
    const edges = shuffle([...Array(36).keys()].flatMap(i => [i % n < n - 1 ? [i, i + 1] : null, i < 30 ? [i, i + n] : null]).filter(Boolean));
    const signs = edges.slice(0, 9).map(([p, q]) => [p, q, full[p] === full[q]]), b = [...full];
    let left = 36; for (const i of shuffle([...Array(36).keys()])) { if (left <= 8) break; const v = b[i]; b[i] = -1; if (count([...b], signs) !== 1) b[i] = v; else left--; }
    const given = b.map(v => v >= 0), start = [...b], s = sheet('tango', 1, 330), grid = el('div', 'grid'), src = (window.PHOTOS && PHOTOS.tango) || new URL('photos/tango.webp', location).href;
    grid.style.gridTemplate = 'repeat(6, 1fr) / repeat(6, 1fr)'; s.style.setProperty('--nox', `url("${src}")`); s.append(backdrop(api.photo), grid);
    let done = false, timer;
    const cells = b.map((_, i) => { const e = el('button', '', '<i></i>'); e.onclick = () => { if (given[i] || done) return; b[i] = b[i] === 1 ? -1 : b[i] + 1; ding(b[i] < 0 ? 330 : b[i] ? 520 : 680, .1); paint(); check(); }; grid.append(e); return e; });
    const tags = signs.map(([p, q, same]) => { const e = el('span', 'sign', same ? '=' : '×'), side = q === p + 1; e.style.left = `${(p % n + (side ? 1 : .5)) / n * 100}%`; e.style.top = `${((p / n | 0) + (side ? .5 : 1)) / n * 100}%`; grid.append(e); return e; });
    const paint = () => cells.forEach((e, i) => { e.className = `${given[i] ? 'given ' : ''}${b[i] < 0 ? '' : b[i] ? 'poop' : 'bite'}`; e.setAttribute('aria-label', `Řada ${(i / n | 0) + 1}, sloupec ${i % n + 1}: ${b[i] < 0 ? 'prázdné' : b[i] ? 'kadí' : 'kouše'}`); });
    const wrong = () => { // políčka a znaménka, která porušují pravidla
      const bad = new Set(); for (const l of lines) { for (let k = 0; k < 4; k++) { const t = l.slice(k, k + 3); if (b[t[0]] >= 0 && t.every(i => b[i] === b[t[0]])) t.forEach(i => bad.add(i)); } for (const v of [0, 1]) { const t = l.filter(i => b[i] === v); if (t.length > 3) t.forEach(i => bad.add(i)); } }
      return [bad, signs.map(([p, q, same]) => b[p] >= 0 && b[q] >= 0 && (b[p] === b[q]) !== same)];
    };
    const check = () => {
      clearTimeout(timer); const [bad, sg] = wrong(); tags.forEach((e, i) => { if (!sg[i]) e.classList.remove('bad'); });
      if (!bad.size && !sg.includes(true) && b.every(v => v >= 0)) { // vyřešeno: políčka se rozletí a pod nimi je fotka
        done = true; api.stopClock(); fanfare(); tags.forEach(e => e.remove()); shuffle([...cells]).forEach((e, i) => api.later(() => e.classList.add('gone'), 500 + i * 45)); api.later(() => api.finish(), 3500); return;
      }
      timer = setTimeout(() => { cells.forEach((e, i) => e.classList.toggle('bad', bad.has(i))); tags.forEach((e, i) => e.classList.toggle('bad', sg[i])); if (bad.size || sg.includes(true)) ding(200, .12, .05); }, 700); // chvíli počká, ať jde figurka v klidu přepnout
    };
    api.onStop(() => clearTimeout(timer));
    const help = el('div', 'rules', '<p><i class="bite"></i><i class="bite"></i><i class="bite"></i> + <i class="poop"></i><i class="poop"></i><i class="poop"></i> v řadě i sloupci</p><p>Nejvýš dva stejní vedle sebe</p><p><b>=</b> stejní <b>×</b> různí</p>'); help.style.setProperty('--nox', `url("${src}")`);
    box.append(s, help); paint();
    api.debug = { solve() { full.forEach((v, i) => { while (b[i] !== v && !done) cells[i].click(); }); }, given, signs, full, b, unique: () => count([...start], signs) };
  },

  /* ----- 30. osmisměrka ----- */
  search(box, api) {
    const C = 9, R = 10, N = C * R, words = WORDS.map(w => w.match(/CH|./g)), msg = MESSAGE.replace(/ /g, '').match(/CH|./g), dirs = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
    let g, free;
    for (let tries = 0; ; tries++) { // rozmisťuje slova, dokud nezbude místo pro celý vzkaz
      g = Array(N).fill(''); let ok = true;
      for (const w of [...words].sort((a, b) => b.length - a.length)) {
        const spots = []; for (let i = 0; i < N; i++) for (const [dx, dy] of dirs) { const x = i % C, y = i / C | 0, X = x + dx * (w.length - 1), Y = y + dy * (w.length - 1); if (X < 0 || Y < 0 || X >= C || Y >= R) continue; if (w.every((l, k) => { const c = g[(y + dy * k) * C + x + dx * k]; return !c || c === l; })) spots.push([x, y, dx, dy]); }
        if (!spots.length) { ok = false; break; } const [x, y, dx, dy] = pick(spots); w.forEach((l, k) => { g[(y + dy * k) * C + x + dx * k] = l; });
      }
      free = g.map((l, i) => l ? -1 : i).filter(i => i >= 0); if (ok && free.length >= msg.length) break; if (tries > 3000) throw Error('Slova se do osmisměrky nevejdou');
    }
    const hidden = shuffle([...free]).slice(0, msg.length).sort((a, b) => a - b); free.forEach(i => { g[i] = '♥'; }); hidden.forEach((i, k) => { g[i] = msg[k]; });
    const s = sheet('', C / R, 250), pad = el('div', 'letters'), list = el('div', 'list'); pad.style.gridTemplate = `repeat(${R}, 1fr) / repeat(${C}, 1fr)`;
    const cells = g.map(l => { const b = el('b', '', l); pad.append(b); return b; }), tags = WORDS.map(w => { const e = el('span', '', w); list.append(e); return e; });
    const marks = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); marks.setAttribute('viewBox', `0 0 ${C * 40} ${R * 40}`); marks.setAttribute('class', 'marks'); s.append(pad, marks); box.append(s, list);
    const line = col => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('stroke', col); marks.append(l); return l; };
    const lay = (l, a, b) => { l.setAttribute('x1', a[0] * 40 + 20); l.setAttribute('y1', a[1] * 40 + 20); l.setAttribute('x2', b[0] * 40 + 20); l.setAttribute('y2', b[1] * 40 + 20); };
    let start = null, live, end, found = 0;
    const cell = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.x) / r.width * C - .5, (e.clientY - r.y) / r.height * R - .5]; };
    const test = (a, b) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), t = Array.from({ length: n + 1 }, (_, k) => g[(a[1] + dy * k) * C + a[0] + dx * k]), f = t.join(''), r = [...t].reverse().join(''); return WORDS.findIndex((w, i) => (w === f || w === r) && !tags[i].className); };
    const select = (a, b, l) => {
      const i = test(a, b); if (i < 0) { l.remove(); return; }
      tags[i].className = 'hit'; found++; ding(880, .25); l.setAttribute('stroke', ['#9df0d2', '#ffd873', '#ffb3a6'][found % 3]);
      if (found === WORDS.length) { api.stopClock(); marks.style.opacity = 0; cells.forEach((c, i) => c.classList.add(hidden.includes(i) ? 'msg' : 'fade')); list.innerHTML = `<span style="font:27px var(--festive)">${MESSAGE}</span>`; fanfare(); api.later(() => api.finish(), 4200); }
    };
    pad.onpointerdown = e => { const p = cell(e).map(Math.round); if (found === WORDS.length || p[0] < 0 || p[1] < 0 || p[0] >= C || p[1] >= R) return; pad.setPointerCapture(e.pointerId); start = end = p; live = line('#ffd873'); lay(live, start, end); };
    pad.onpointermove = e => { // tah se přichytí k nejbližšímu z osmi směrů
      if (!start) return; const [x, y] = cell(e), dx = x - start[0], dy = y - start[1], a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(a)), uy = Math.round(Math.sin(a)); let n = Math.round(Math.max(Math.abs(dx), Math.abs(dy)));
      while (n && (start[0] + ux * n < 0 || start[0] + ux * n >= C || start[1] + uy * n < 0 || start[1] + uy * n >= R)) n--; end = [start[0] + ux * n, start[1] + uy * n]; lay(live, start, end);
    };
    pad.onpointerup = pad.onpointercancel = () => { if (!start) return; const a = start; start = null; select(a, end, live); };
    api.debug = { solve() { for (let i = 0; i < N; i++) for (const [dx, dy] of dirs) for (let n = 3; n < 10; n++) { const a = [i % C, i / C | 0], b = [a[0] + dx * n, a[1] + dy * n]; if (found < WORDS.length && b[0] >= 0 && b[1] >= 0 && b[0] < C && b[1] < R && test(a, b) >= 0) { const l = line('#fff'); lay(l, a, b); select(a, b, l); } } }, text: () => hidden.map(i => g[i]).join('') };
  },

  /* ----- 31. ohňostroj ----- */
  rockets(box, api) {
    const c = el('canvas', 'cover'), pad = el('div', 'pad'), fx = sparks(), g = fit(c), sky = nightSky(c); box.append(c, pad);
    api.onStop(loop(dt => { g.drawImage(sky, 0, 0, innerWidth, innerHeight); fx.draw(g, dt); }));
    let next = 1;
    const boom = (x, y, col, big = 1) => { fx.burst(x, y, 70 * big, 270 * big, [col]); fx.burst(x, y, 30 * big, 130 * big, ['#fff3c0', '#ffd75e']); };
    const all = shuffle([...Array(25).keys()].map(i => i + 1)).map((n, i) => {
      const b = el('button', '', '<i></i>'), art = document.createElement('canvas'), a = art.getContext('2d'), k = (i + (i / 5 | 0) * 2) % 5; // barvy se v řadách střídají
      art.width = 216; art.height = 336; a.scale(3, 3); rocket(a, k, n); b.append(art); b.setAttribute('aria-label', `Raketa ${n}`);
      b.onclick = () => {
        if (n !== next) { b.classList.remove('bad'); b.getBoundingClientRect(); b.classList.add('bad'); return ding(170, .15); }
        next++; b.classList.add('fly'); b.disabled = true; ding(420 + n * 24, .15);
        const r = b.getBoundingClientRect(), x = r.x + r.width / 2;
        for (let q = 1; q < 11; q++) api.later(() => { const t = art.getBoundingClientRect(); if (t.bottom > 0) fx.burst(t.x + t.width / 2, t.bottom, 5, 70, ['#ffd75e', '#ff9a3c', '#fff3c0']); }, 60 + q * 55); // jiskry za raketou
        api.later(() => boom(x, innerHeight * (.1 + Math.random() * .24), ROCKET[k][k === 2 ? 0 : 2]), 620);
        if (next > 25) { api.stopClock(); for (let q = 0; q < 14; q++) api.later(() => { boom(innerWidth * (.12 + Math.random() * .76), innerHeight * (.12 + Math.random() * .5), pick(ROCKET)[2], 1.25); ding(300 + Math.random() * 500, .3); }, 800 + q * 200); api.later(() => api.finish(), 4500); }
      };
      pad.append(b); return [n, b];
    });
    api.debug = { solve() { all.sort((a, b) => a[0] - b[0]).forEach(([, b]) => b.click()); } };
  },

  /* ----- 1. ledna: kvíz ----- */
  quiz(box, api) {
    const wrap = el('div', 'quiz'), dots = el('div', 'dots', '<i></i>'.repeat(QUIZ.length)); let n = 0, pts = 0; box.append(wrap);
    const ask = () => {
      const [q, right, ...rest] = QUIZ[n]; let locked = false; wrap.replaceChildren(dots, el('h2', '', q));
      const btns = shuffle([right, ...rest]).map(a => { const b = el('button', '', a); b.onclick = () => {
        if (locked) return; locked = true; const ok = a === right; b.className = ok ? 'yes' : 'no'; if (!ok) btns.find(x => x.textContent === right).className = 'yes';
        dots.children[n].className = ok ? 'yes' : 'no'; if (ok) pts += 10; ding(ok ? 880 : 180, .25); api.stat(String(pts));
        api.later(() => ++n < QUIZ.length ? ask() : api.finish(pts), ok ? 900 : 1700);
      }; return b; });
      wrap.append(...btns);
    };
    api.stat('0'); ask();
  },
};
