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
    const g = fit(c), W = innerWidth, H = innerHeight, k = Math.min(W / 390, H / 760) * .95, ground = H - Math.min(96, H * .11) /* pod Noxem zbyde místo na prst */, rim = ground - RIM * k, fx = sparks();
    const sprite = (w, h, ox, oy, s, draw) => { const e = document.createElement('canvas'), q = 3, x = e.getContext('2d'); e.width = w * s * q; e.height = h * s * q; x.scale(s * q, s * q); x.translate(ox, oy); draw(x); return e; };
    let dog = null; const pic = new Image(); pic.onload = () => { dog = noxFrames(pic); }; pic.src = (window.PHOTOS && PHOTOS.nox) || 'photos/nox.webp';
    const gi = k * .82, sink = [], pile = [[-24, -3, -.3, 0], [22, -4, .25, 1], [-2, 1, .1, 2]]; // sink = dárky právě padající do košíku, pile = dárky vykukující po 8, 20 a 35 bodech
    const boxes = WRAP.map(w => sprite(72, 80, 36, 46, gi, x => { giftBox(x, w); giftLid(x, w); }));
    const gold = sprite(72, 80, 36, 46, gi, x => { giftBox(x, ['#ffd75e', '#d98a12', '#fff7da']); giftLid(x, ['#ffd75e', '#d98a12', '#fff7da']); });
    const lump = sprite(72, 80, 36, 46, gi, coal);
    const big = [WRAP[0][0], WRAP[0][1], '#f4b02b']; // zlatá stuha, ať nesplývá se sněhem
    // Krajina
    const bg = document.createElement('canvas'); bg.width = c.width; bg.height = c.height;
    const b = bg.getContext('2d'); b.scale(c.width / W, c.width / W);
    b.fillStyle = '#04522a'; b.fillRect(0, 0, W, H);
    const dusk = b.createLinearGradient(0, 0, 0, H * .75), near = b.createLinearGradient(0, H * .77, 0, H * .93); dusk.addColorStop(0, '#012c1800'); dusk.addColorStop(1, '#012c1880'); near.addColorStop(0, '#9fe5cd'); near.addColorStop(1, '#fbf3cf'); b.fillStyle = dusk; b.fillRect(0, 0, W, H);
    const hill = (y, a, col, ph) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) b.lineTo(x, y + Math.sin(x / 74 + ph) * a); b.lineTo(W, H); b.fill(); };
    hill(H * .66, 16, '#077f5b', 1);
    for (let i = 0; i < 9; i++) { const x = (i + .3 + Math.random() * .4) * W / 9, s = 26 + Math.random() * 26, y = H * .73; b.fillStyle = '#033a1d'; b.beginPath(); b.moveTo(x, y - s * 1.7); b.lineTo(x + s * .55, y + 14); b.lineTo(x - s * .55, y + 14); b.fill(); }
    hill(H * .73, 13, '#14d3a4', 2.6); hill(H * .78, 9, near, .3);

    const barY = api.box.querySelector('.bar').getBoundingClientRect().bottom + 6, LEN = 60, items = [], texts = [], skyTop = barY + 34 * k, pace = (rim - skyTop) / (H - 4 - RIM * k); // dárky začínají až pod lištou, doba letu zůstává
    const snow = flurry(W, H, [50, 36, 9]); // padá za dárky, ať se s nimi neplete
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
        items.push({ x: lastX, y: skyTop, born: t, v: H * pace * (.36 + .34 * p) * (.85 + Math.random() * .35), a: Math.random() * TAU, kind, img: kind === 'coal' ? lump : kind === 'gold' ? gold : pick(boxes) });
        next = t + .9 - .42 * p;
      }
      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i], y0 = o.y; o.y += o.v * dt; o.x += (o.vx || 0) * dt;
        if (y0 < rim + 6 && o.y >= rim - 6 && Math.abs(o.x - x) < 54 * k) {
          const add = o.kind === 'coal' ? -2 : o.kind === 'gold' ? 3 : 1;
          score = Math.max(0, score + add); api.stat(String(score)); squash = 1;
          texts.push({ x: add > 0 ? o.x : x + (x > W / 2 ? -92 : 92) * k, y: rim - (add > 0 ? 14 : 40 * k), s: add > 0 ? `+${add}` : '−2', c: add > 0 ? '#0b7d34' : '#cf120c', life: 1 });
          if (add < 0) Sound.knock(); else Sound.jingle(add);
          sink.push({ img: o.img, x: (o.x - x) / k, y: -6, life: 1 }); if (add > 0) fx.burst(o.x, rim, add === 3 ? 26 : 9, 130);
          items.splice(i, 1);
        } else if (y0 < rim + 6 && o.y >= rim - 6 && !o.vx && Math.abs(o.x - x) < 84 * k) { o.vx = Math.sign(o.x - x) * 150; Sound.knock(.25); // jen škrtl o okraj: odskočí stranou
        } else if (o.y > ground - 14 * k) { o.vx = 0; o.gone = (o.gone || 0) + dt; o.v = 0; if (o.gone > .5) items.splice(i, 1); }
      }
      if (t >= LEN && !items.length && !present) { present = { y: -90, v: 0, open: 0, wait: 0 }; api.stopClock(); }
      if (present) { // poslední velký dárek dopadne a otevře se
        const s = 2.2 * k, floor = ground - 26 * s;
        if (!present.landed) { present.v += 900 * dt; present.y += present.v * dt; if (present.y >= floor) { present.y = floor; if (present.v > 160) { present.v *= -.38; Sound.knock(.8); } else present.landed = true; } }
        else { present.wait += dt; if (present.wait > .7) { if (!present.open) { fx.burst(W * .58, floor - 30, 150, 520, ['#ffd75e', '#fff3c0']); fanfare(); } present.open += dt; } if (present.open > 1.1 && !ended) { ended = true; api.finish(score); } }
      }
    };
    const draw = dt => {
      g.globalAlpha = 1; g.drawImage(bg, 0, 0, W, H);
      snow(g, dt);
      const img = (im, x, y, a, sx = 1, sy = 1, ax = 36, ay = 46, s = gi) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); g.drawImage(im, -ax * s, -ay * s, im.width / 3, im.height / 3); g.restore(); };
      if (t < LEN) { g.lineCap = 'round'; g.lineWidth = 7; for (const [col, f] of [['#01301b', 1], ['#f4b02b', 1 - t / LEN]]) { g.strokeStyle = col; g.beginPath(); g.moveTo(20, barY); g.lineTo(20 + (W - 40) * f, barY); g.stroke(); } }
      const fall = o => { const z = Math.min(1, .25 + (t - o.born) * 5); g.globalAlpha = o.gone ? Math.max(0, 1 - o.gone * 2) : z; img(o.img, o.x, o.y, o.gone ? 0 : Math.sin(o.a + t * 2.4) * .28, z, z); g.globalAlpha = 1; };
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
      if (at[a] === a || at[b] === b) Sound.jingle(); else ding(440);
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
      if (cur < 0 || done) return; b[cur] = b[cur] === v ? -1 : v; if (b[cur] >= 0 && !ok(b, cur, v)) Sound.knock(.4); else ding(620); paint();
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
        if (up[0].dataset.name === name) { const two = up; up = []; pairs++; Sound.jingle(2); api.later(() => two.forEach(c => c.classList.add('gone')), 300); if (pairs === 10) { api.stopClock(); api.later(() => api.finish(), 2300); } }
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
      b.className = n ? 'yes' : 'no'; if (n) Sound.jingle(); else Sound.knock();
      if (n) { word.forEach((x, i) => { if (x === l) slots.children[i].textContent = l; }); hit += n; blur(); } else { bulbs.children[LIVES - ++miss].className = 'off'; api.stat(String(miss)); }
      if (hit === word.length || miss === LIVES) { over = true; api.stopClock(); word.forEach((x, i) => { if (!slots.children[i].textContent) { slots.children[i].textContent = x; slots.children[i].className = 'miss'; } }); hit = word.length; blur(); api.later(() => api.finish(miss), 2200); }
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
    const direct = c => { for (let ch = true; ch;) { ch = false; for (let i = 0; i < 36; i++) if (c[i] < 0) { const o = [0, 1].filter(v => ok(c, i, v, signs)); if (o.length === 1) { c[i] = o[0]; ch = true; } } } return !c.includes(-1); }; // jde vyřešit krok za krokem, bez zkoušení dopředu
    let left = 36; for (const i of shuffle([...Array(36).keys()])) { if (left <= 8) break; const v = b[i]; b[i] = -1; if (!direct([...b])) b[i] = v; else left--; }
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
      timer = setTimeout(() => { cells.forEach((e, i) => e.classList.toggle('bad', bad.has(i))); tags.forEach((e, i) => e.classList.toggle('bad', sg[i])); if (bad.size || sg.includes(true)) Sound.knock(.25); }, 700); // chvíli počká, ať jde figurka v klidu přepnout
    };
    api.onStop(() => clearTimeout(timer));
    const help = el('div', 'rules', '<p><i class="bite"></i><i class="bite"></i><i class="bite"></i> + <i class="poop"></i><i class="poop"></i><i class="poop"></i> v řadě i sloupci</p><p>Nejvýš dva stejní vedle sebe</p><p><b>=</b> stejní <b>×</b> různí</p>'); help.style.setProperty('--nox', `url("${src}")`);
    box.append(s, help); paint();
    api.debug = { solve() { full.forEach((v, i) => { while (b[i] !== v && !done) cells[i].click(); }); }, given, signs, full, b, unique: () => count([...start], signs) };
  },

  /* ----- 30. sladké trojice ----- */
  sweets(box, api) {
    const C = 7, R8 = 8, N = C * R8, LEN = 90, time = el('b', 'left', clock(90)), bar = el('div', 'timebar', '<i></i>'), s = sheet('sweets', C / R8, 230), c = el('canvas'), note = el('p', 'note'); api.box.querySelector('.bar').append(time);
    const goal = () => { const [ten, top] = api.marks, need = n => `chybí ${result({ unit: 'points' }, n - score)}`; note.textContent = score >= top ? 'Odměna 15 minut' : score >= ten ? `Odměna 10 minut, na 15 ${need(top)}` : `Odměna 5 minut, na 10 ${need(ten)}`; api.stat(`${score} b.`); }; // průběžně ukazuje, o co se hraje
    s.append(backdrop(api.photo), c); box.append(bar, s, note);
    const Z = s.clientWidth / C, q = Math.min(3, devicePixelRatio || 1), g = c.getContext('2d'), fx = sparks(), texts = []; c.width = s.clientWidth * q; c.height = s.clientHeight * q; g.setTransform(q, 0, 0, q, 0, 0);
    const art = SWEETS.map(f => { const e = document.createElement('canvas'), x = e.getContext('2d'); e.width = e.height = Math.round(Z * q); x.scale(e.width / 52, e.width / 52); x.translate(26, 26); f(x); return e; });
    const tile = () => ({ k: Math.random() * SWEETS.length | 0, x: 0, y: 0, z: 1 }); let b, sel = -1, want = null, anim = null, left = LEN, score = 0, idle = 0, t = 0, over = false, out = 0;
    const runs = () => { const r = []; for (const [n, m, at] of [[R8, C, (a, i) => a * C + i], [C, R8, (a, i) => i * C + a]]) for (let a = 0; a < n; a++) for (let i = 0; i < m;) { let e = i + 1; while (e < m && b[at(a, e)].k === b[at(a, i)].k) e++; if (e - i > 2) r.push(Array.from({ length: e - i }, (_, d) => at(a, i + d))); i = e; } return r; };
    const near = (i, j) => Math.abs(i % C - j % C) + Math.abs((i / C | 0) - (j / C | 0)) === 1, flip = (i, j) => { [b[i], b[j]] = [b[j], b[i]]; };
    const moves = () => { const r = []; for (let i = 0; i < N; i++) for (const j of [i + 1, i + C]) if (j < N && near(i, j)) { flip(i, j); const m = runs(); flip(i, j); if (m.length) r.push([i, j, new Set(m.flat()).size]); } return r; };
    const deal = () => { do b = Array.from({ length: N }, tile); while (runs().length || !moves().length); }; deal();
    const run = (len, f, done) => { anim = { t: 0, len, f, done }; };
    const slide = (i, j, done) => { flip(i, j); sel = -1; const A = b[i], B = b[j], dx = (j % C) - (i % C), dy = (j / C | 0) - (i / C | 0); run(.15, p => { const e = 1 - ease(p); A.x = dx * e; A.y = dy * e; B.x = -dx * e; B.y = -dy * e; }, done); };
    const go = (i, j) => { idle = 0; slide(i, j, () => { if (runs().length) solve(1); else { Sound.knock(.4); slide(i, j, rest); } }); };
    const rest = () => { if (left <= 0) return end(); if (!moves().length) { note.textContent = 'Žádný tah nezbyl, míchám'; run(.3, p => b.forEach(o => { o.z = 1 - p; }), () => { deal(); run(.3, p => b.forEach(o => { o.z = p; }), () => { goal(); rest(); }); }); return; } if (want) { const w = want; want = null; go(...w); } };
    const solve = chain => { // zmizení, body, sesypání a případná řetězová reakce
      const r = runs(); if (!r.length) return rest(); const hit = new Set(r.flat()), add = hit.size * chain + r.reduce((a, x) => a + (x.length > 4 ? 5 : x.length > 3 ? 2 : 0), 0); score += add; goal(); idle = 0;
      ding(560 + chain * 130, .2, .1); Sound.jingle(Math.min(2, chain)); let X = 0, Y = 0; hit.forEach(i => { const x = (i % C + .5) * Z, y = ((i / C | 0) + .5) * Z; X += x; Y += y; fx.burst(x, y, 6, 110, ['#ffd75e', '#fffaf0', '#ff8a70']); }); texts.push({ x: X / hit.size, y: Y / hit.size, s: `+${add}`, life: 1, z: 24 + Math.min(18, add) });
      run(.17, p => hit.forEach(i => { b[i].z = 1 - p; }), () => {
        let deep = 0; for (let x = 0; x < C; x++) { const keep = []; for (let y = R8 - 1; y >= 0; y--) if (!hit.has(y * C + x)) keep.push([b[y * C + x], y]); for (let y = R8 - 1, n = 0, m = 1; y >= 0; y--, n++) { const [o, from] = keep[n] || [tile(), -m++]; o.d = y - from; deep = Math.max(deep, o.d); o.y = -o.d; b[y * C + x] = o; } }
        run(.12 + .05 * deep, p => b.forEach(o => { if (o.d) o.y = Math.min(0, -o.d + deep * p * p * 1.02); }), () => { b.forEach(o => { o.y = 0; o.d = 0; }); solve(chain + 1); });
      });
    };
    const end = () => { over = true; api.stopClock(); sel = -1; note.textContent = `Konec, máš ${result({ unit: 'points' }, score)}`; note.classList.add('big-note'); fanfare(); b.forEach((o, i) => { o.w = (R8 - 1 - (i / C | 0)) * .09 + Math.random() * .25; o.v = 0; }); api.later(() => api.finish(score), 4200); };
    const spot = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.x) / Z | 0, y = (e.clientY - r.y) / Z | 0; return x >= 0 && y >= 0 && x < C && y < R8 ? y * C + x : -1; }; let from = null;
    const ask = (i, j) => { if (over || left <= 0) return; if (anim) want = [i, j]; else go(i, j); };
    c.style.touchAction = 'none'; c.onpointerdown = e => { const i = spot(e); if (i < 0) return; if (sel >= 0 && near(sel, i)) { const a = sel; sel = -1; from = null; return ask(a, i); } from = [i, e.clientX, e.clientY]; try { c.setPointerCapture(e.pointerId); } catch {} };
    c.onpointermove = e => { if (!from) return; const dx = e.clientX - from[1], dy = e.clientY - from[2], [i] = from; if (Math.max(Math.abs(dx), Math.abs(dy)) < Z * .36) return; const j = Math.abs(dx) > Math.abs(dy) ? i + Math.sign(dx) : i + Math.sign(dy) * C; from = null; sel = -1; if (j >= 0 && j < N && near(i, j)) ask(i, j); };
    c.onpointerup = () => { if (from) { sel = sel === from[0] ? -1 : from[0]; from = null; } }; c.onpointercancel = () => { from = null; };
    let tip = null; const step = dt => {
      t += dt; if (over) { out = Math.min(1, out + dt * .9); b.forEach(o => { if ((o.w -= dt) < 0) { o.v += 26 * dt; o.y += o.v * dt; } }); return; }
      if (left > 0 && (left -= dt) <= 0) { left = 0; want = null; if (!anim) return end(); }
      if (anim) { const a = anim; a.t += dt; const p = Math.min(1, a.t / a.len); a.f(p); if (p === 1) { anim = null; a.done(); } } else if ((idle += dt) > 5) tip ??= pick(moves()); if (idle < 5) tip = null; // po pěti vteřinách poradí
    };
    const draw = dt => {
      bar.firstChild.style.transform = `scaleX(${left / LEN})`; time.textContent = clock(Math.ceil(left)); time.classList.toggle('last', left <= 10); g.globalAlpha = 1; g.clearRect(0, 0, C * Z, R8 * Z); g.globalAlpha = 1 - out;
      for (let i = 0; i < N; i++) { g.fillStyle = (i % C + (i / C | 0)) % 2 ? '#0a6a3b' : '#07592f'; g.fillRect(i % C * Z, (i / C | 0) * Z, Z + .5, Z + .5); } g.globalAlpha = 1;
      if (sel >= 0) { g.strokeStyle = '#ffd75e'; g.lineWidth = 3; g.beginPath(); g.roundRect(sel % C * Z + 2, (sel / C | 0) * Z + 2, Z - 4, Z - 4, 9); g.stroke(); }
      b.forEach((o, i) => { const z = Z * o.z * (sel === i ? 1.08 : 1); g.save(); g.translate((i % C + .5 + o.x) * Z, ((i / C | 0) + .5 + o.y) * Z); if (tip && (tip[0] === i || tip[1] === i)) g.rotate(Math.sin(t * 13) * .17); g.drawImage(art[o.k], -z / 2, -z / 2, z, z); g.restore(); });
      fx.draw(g, dt); g.textAlign = 'center'; g.lineJoin = 'round';
      for (let i = texts.length - 1; i >= 0; i--) { const x = texts[i]; x.life -= dt * 1.2; x.y -= 34 * dt; if (x.life <= 0) { texts.splice(i, 1); continue; } g.globalAlpha = Math.min(1, x.life * 2); g.font = `${x.z}px "Berkshire Swash", serif`; g.lineWidth = 6; g.strokeStyle = '#04331b'; g.strokeText(x.s, x.x, x.y); g.fillStyle = '#ffe08a'; g.fillText(x.s, x.x, x.y); } g.globalAlpha = 1;
    };
    goal(); api.onStop(loop(dt => { step(dt); draw(dt); }));
    api.debug = { step, draw, moves, go: ask, busy: () => !!anim, state: () => ({ left, score, over }) };
  },

  /* ----- 31. ohňostroj ----- */
  rockets(box, api) {
    const c = el('canvas', 'cover'), pad = el('div', 'pad'), fx = sparks(), g = fit(c), sky = nightSky(c); box.append(c, pad);
    api.onStop(loop(dt => { g.drawImage(sky, 0, 0, innerWidth, innerHeight); fx.draw(g, dt); }));
    const TUNE = Sound.SONGS.rolnicky.notes.filter(o => o.at >= 64).slice(0, 25).map(o => o.midi); // každá raketa zahraje další tón refrénu Rolniček
    let next = 1;
    const boom = (x, y, col, big = 1) => { Sound.boom(.5 * big); fx.burst(x, y, 70 * big, 270 * big, [col]); fx.burst(x, y, 30 * big, 130 * big, ['#fff3c0', '#ffd75e']); };
    const all = shuffle([...Array(25).keys()].map(i => i + 1)).map((n, i) => {
      const b = el('button', '', '<i></i>'), art = document.createElement('canvas'), a = art.getContext('2d'), k = (i + (i / 5 | 0) * 2) % 5; // barvy se v řadách střídají
      art.width = 216; art.height = 336; a.scale(3, 3); rocket(a, k, n); b.append(art); b.setAttribute('aria-label', `Raketa ${n}`);
      b.onclick = () => {
        if (n !== next) { b.classList.remove('bad'); b.getBoundingClientRect(); b.classList.add('bad'); return Sound.knock(); }
        next++; b.classList.add('fly'); b.disabled = true; Sound.play(TUNE[n - 1]); Sound.play(TUNE[n - 1] - 12, 0, .15); if (n === 25) Sound.play(79, .3);
        const r = b.getBoundingClientRect(), x = r.x + r.width / 2;
        for (let q = 1; q < 11; q++) api.later(() => { const t = art.getBoundingClientRect(); if (t.bottom > 0) fx.burst(t.x + t.width / 2, t.bottom, 5, 70, ['#ffd75e', '#ff9a3c', '#fff3c0']); }, 60 + q * 55); // jiskry za raketou
        api.later(() => boom(x, innerHeight * (.1 + Math.random() * .24), ROCKET[k][k === 2 ? 0 : 2]), 620);
        if (next > 25) { api.stopClock(); for (let q = 0; q < 14; q++) api.later(() => { boom(innerWidth * (.12 + Math.random() * .76), innerHeight * (.12 + Math.random() * .5), pick(ROCKET)[2], 1.25); }, 800 + q * 200); api.later(() => api.finish(), 4500); }
      };
      pad.append(b); return [n, b];
    });
    api.debug = { solve() { all.sort((a, b) => a[0] - b[0]).forEach(([, b]) => b.click()); } };
  },

  /* ----- 1. ledna: Nox na sáňkách ----- */
  sled(box, api) {
    const c = el('canvas', 'cover'); box.append(c); const g = fit(c), W = innerWidth, H = innerHeight, k = Math.min(W / 390, H / 760) * .82, LEN = 60, ny = H * .38, fx = sparks(), snowing = flurry(W, H, [44, 30, 8], 'cool'), texts = [], items = [], trail = [];
    let dog = null; const pic = new Image(); pic.onload = () => { dog = noxFrames(pic); }; pic.src = (window.PHOTOS && PHOTOS.nox) || 'photos/nox.webp';
    const art = Object.fromEntries(Object.entries(HILL).map(([n, [w, h, f]]) => { const e = document.createElement('canvas'), x = e.getContext('2d'), z = k * 3; e.width = w * z; e.height = (h + 10) * z; x.scale(z, z); x.translate(w / 2, h); f(x); return [n, { e, w: w * k, h: (h + 10) * k, oy: h * k }]; }));
    const barY = api.box.querySelector('.bar').getBoundingClientRect().bottom + 6, top = barY + 16, TH = Math.ceil(H * .9), snow = document.createElement('canvas'), sg = snow.getContext('2d'); snow.width = W * 2; snow.height = TH * 2; sg.scale(2, 2);
    const side = sg.createLinearGradient(0, 0, W, 0); [['#bfe9d6', 0], ['#e6f0d3', .14], ['#fbf3cf', .34], ['#fbf3cf', .66], ['#e6f0d3', .86], ['#bfe9d6', 1]].forEach(([q, d]) => side.addColorStop(d, q)); sg.fillStyle = side; sg.fillRect(0, 0, W, TH);
    for (let i = 0; i < 26; i++) { const x = Math.random() * W, y = 20 + Math.random() * (TH - 40), w = 14 + Math.random() * 26; sg.globalAlpha = .5; sg.strokeStyle = '#8fe0c6'; sg.lineWidth = 2; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(x, y); sg.quadraticCurveTo(x + w / 2, y - 6, x + w, y); sg.stroke(); } // závěje
    const wood = document.createElement('canvas'), wg = wood.getContext('2d'); wood.width = W * 2; wood.height = (top + 34) * 2; wg.scale(2, 2); wg.fillStyle = '#04522a'; wg.fillRect(0, 0, W, top + 16); for (const [n, y, col] of [[13, top + 12, '#076b38'], [11, top + 26, '#033a1d']]) for (let i = 0; i <= n; i++) { const x = (i + (n % 2 ? .1 : .6) + Math.random() * .3) * W / n, w = W / n * (n < 12 ? .98 : .72), h = 34 + Math.random() * 18; wg.fillStyle = col; wg.beginPath(); wg.moveTo(x, y - h); wg.lineTo(x + w, y); wg.lineTo(x - w, y); wg.fill(); } // les nahoře na kopci
    let x = W / 2, goal = x, lean = 0, t = 0, clock = 0, dist = 0, next = 0, seg = 0, path = W / 2, edge = 0, slow = 1, safe = 0, bump = 0, score = 0, gate = null, ended = false, grab = null; const SEG = H * .42, lo = 68 * k, hi = W - 68 * k;
    c.style.touchAction = 'none'; c.onpointerdown = e => { grab = [e.clientX, goal]; try { c.setPointerCapture(e.pointerId); } catch {} }; c.onpointermove = e => { if (!grab) return; const w = grab[1] + (e.clientX - grab[0]) * 1.25; goal = Math.max(lo, Math.min(hi, w)); if (w !== goal) grab = [e.clientX, goal]; }; c.onpointerup = c.onpointercancel = () => { grab = null; }; // tah prstem kdekoli
    const add = (n, X, y, r) => items.push({ n, x: X, y, r, a: Math.random() * TAU });
    const row = () => { // úsek trati: kost leží vždy na průjezdné cestě a překážky stojí mimo ni
      const p = Math.min(1, t / LEN), y0 = H + 60, was = path; path = Math.max(lo + 8, Math.min(hi - 8, path + (Math.random() * 2 - 1) * W * .5)); seg++;
      add(seg % 8 === 0 ? 'gold' : 'bone', path, y0 + SEG, 0);
      if (seg > 1) for (const [f, n] of [[.5, 1 + (Math.random() < p)], [1, Math.random() < .45 + p * .5 ? 1 : 0]]) for (let i = 0; i < n; i++) { const free = was + (path - was) * f; for (let z = 0; z < 12; z++) { const X = 24 * k + Math.random() * (W - 48 * k); if (Math.abs(X - free) < (f < 1 ? 92 : 84) * k || items.some(o => o.r && Math.abs(o.y - (y0 + SEG * f)) < 60 * k && Math.abs(o.x - X) < 66 * k)) continue; const m = pick(['pine', 'pine', 'man', 'stone']); add(m, X, y0 + SEG * f, m === 'pine' ? 17 : m === 'man' ? 20 : 25); break; } }
    };
    const step = dt => {
      t += dt; clock += dt; slow = Math.min(1, slow + dt * .9); safe = Math.max(0, safe - dt); bump = Math.max(0, bump - dt * 1.3);
      const v = H * (.42 + .4 * Math.min(1, t / LEN)) * slow * (gate?.done ? Math.max(0, 1 - gate.done * .8) : 1), d = v * dt; dist += d;
      if (t < LEN) { while (dist > next) { row(); next += SEG; } } else if (!gate) { const low = Math.max(H, ...items.map(o => o.y)); gate = { y: low + H * .3 }; }
      while (dist > edge) { for (const s of [0, 1]) if (Math.random() < .7) items.push({ n: 'pine', x: s ? W + 4 : -4, y: H + 110 + Math.random() * 40, r: 0, deco: 1, a: 0 }); edge += H * .17; }
      if (gate?.done) goal = W / 2; const px = x; x += (goal - x) * Math.min(1, dt * 13); lean += (Math.max(-1, Math.min(1, (x - px) / Math.max(dt, .001) / 480)) - lean) * Math.min(1, dt * 10);
      trail.push({ x, y: ny }); for (const o of trail) o.y -= d; while (trail.length && trail[0].y < 0) trail.shift();
      for (let i = items.length - 1; i >= 0; i--) {
        const o = items[i], y0 = o.y; o.y -= d; if (o.fall) o.fall = Math.min(1, o.fall + dt * 3.2); if (o.y < 0) { items.splice(i, 1); continue; } if (o.deco || o.fall) continue;
        const cross = y0 > ny - 8 * k && o.y <= ny + 8 * k, dx = Math.abs(o.x - x);
        if (!o.r) { if (y0 > ny - 34 * k && o.y <= ny + 14 * k && dx < 50 * k) { const n = o.n === 'gold' ? 3 : 1; score += n; api.stat(String(score)); Sound.jingle(n); fx.burst(o.x, o.y - 16 * k, n > 1 ? 24 : 9, 140, ['#ffd75e', '#ffb02e']); texts.push({ x: o.x, y: o.y - 60 * k, s: `+${n}`, c: '#0b7d34', life: 1 }); items.splice(i, 1); } }
        else if (cross && !safe && dx < (30 + o.r) * k) { o.fall = .01; o.to = Math.sign(o.x - x) || 1; score = Math.max(0, score - 3); api.stat(String(score)); slow = .25; safe = 1.2; bump = 1; Sound.knock(.9); fx.burst(o.x, o.y - 24 * k, 46, 230, ['#8fe0c6', '#ffffff']); texts.push({ x: x + (x > W / 2 ? -100 : 100) * k, y: ny - 70 * k, s: '−3', c: '#cf120c', life: 1 }); }
      }
      if (gate) { gate.y -= d; if (gate.y <= ny && !gate.done) { gate.done = .01; api.stopClock(); fanfare(); for (let i = 0; i < 5; i++) api.later(() => fx.burst(W * (.15 + Math.random() * .7), H * (.2 + Math.random() * .35), 60, 330), i * 170); } if (gate.done && (gate.done += dt) > 1.9 && !ended) { ended = true; api.finish(score); } }
    };
    const draw = dt => {
      g.globalAlpha = 1; for (let y = -(dist % TH); y < H; y += TH) g.drawImage(snow, 0, y, W, TH);
      g.lineCap = 'butt'; g.strokeStyle = '#8fdcc4'; g.lineWidth = 4 * k; for (const s of [-34, 34]) { g.beginPath(); trail.forEach((o, i) => i ? g.lineTo(o.x + s * k, o.y) : g.moveTo(o.x + s * k, o.y)); g.stroke(); }
      const put = o => { const a = art[o.n]; g.save(); g.translate(o.x, o.y); if (o.fall) { g.globalAlpha = 1 - o.fall * .55; g.rotate(o.to * ease(o.fall) * 1.35); } else if (!o.r && !o.deco) g.translate(0, Math.sin(clock * 5 + o.a) * 3); g.drawImage(a.e, -a.w / 2, -a.oy, a.w, a.h); g.restore(); };
      const flag = () => { // cílová brána
        const y = gate.y, h = 150 * k, z = 40 * k; for (const X of [14, W - 14]) { g.fillStyle = '#8a4b1a'; g.fillRect(X - 5, y - h, 10, h); g.fillStyle = '#5b2c0a'; g.fillRect(X + 1, y - h, 4, h); }
        g.fillStyle = '#d3180f'; g.fillRect(8, y - h - 4, W - 16, z); g.fillStyle = '#8c0a08'; g.fillRect(8, y - h - 4 + z * .8, W - 16, z * .2); g.fillStyle = '#fbf3cf'; g.font = `${31 * k}px "Berkshire Swash", serif`; g.textAlign = 'center'; g.fillText('Cíl', W / 2, y - h + z * .6);
      };
      const all = items.map(o => [o.y, () => put(o)]); if (gate) all.push([gate.y, flag]);
      all.push([ny, () => { if (!dog) return; g.save(); g.translate(x, ny); g.scale(k * 1.08, k * 1.08); if (safe && !bump && Math.sin(clock * 40) > 0) g.globalAlpha = .55; sledge(g, dog, clock, lean, bump); g.restore(); }]); all.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      g.drawImage(wood, 0, 0, W, top + 34); snowing(g, dt); g.lineCap = 'round'; g.lineWidth = 7; for (const [col, f] of [['#01301b', 1], ['#f4b02b', Math.max(0, 1 - t / LEN)]]) if (f) { g.strokeStyle = col; g.beginPath(); g.moveTo(20, barY); g.lineTo(20 + (W - 40) * f, barY); g.stroke(); }
      fx.draw(g, dt); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `${34 * k}px "Berkshire Swash", serif`;
      for (let i = texts.length - 1; i >= 0; i--) { const s = texts[i]; s.life -= dt * 1.3; s.y -= 60 * dt; if (s.life <= 0) { texts.splice(i, 1); continue; } g.globalAlpha = Math.min(1, s.life * 2); g.lineWidth = 6; g.strokeStyle = '#fffaf0'; g.strokeText(s.s, s.x, s.y); g.fillStyle = s.c; g.fillText(s.s, s.x, s.y); } g.globalAlpha = 1;
    };
    api.stat('0'); api.onStop(loop(dt => { step(dt); draw(dt); }));
    api.debug = { step, draw, items, ny, k, aim: v => { goal = Math.max(lo, Math.min(hi, v)); }, state: () => ({ t, x, score, seg, safe, ended, gate }) };
  },
};
