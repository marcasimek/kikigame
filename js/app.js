// Stromek, úvod ke hře, výhra a ukládání.

const store = (() => { // localStorage nemusí být v náhledu dostupné
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem('kika-vanoce') || '{}'); } catch {}
  return { all: mem, save() { try { localStorage.setItem('kika-vanoce', JSON.stringify(mem)); } catch {} } };
})();

const opensAt = i => new Date(YEAR, 11, 24 + i);
const isOpen = i => TEST || new Date() >= opensAt(i);
const isDone = i => !!store.all[i];
const focusDay = () => { // zářící baňka: dnešní, jinak první nedohraná
  const free = DAYS.map((_, i) => i).filter(i => isOpen(i) && !isDone(i));
  return free.length ? (TEST ? free[0] : free.at(-1)) : -1;
};
const minutesFor = (day, v) => {
  const [ten, fifteen] = day.marks, ok = m => day.unit === 'points' ? v >= m : v <= m;
  return ok(fifteen) ? 15 : ok(ten) ? 10 : 5;
};
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const mark = (day, m) => day.unit === 'time' ? `do ${clock(m)}` : day.unit === 'points' ? `od ${m} b.` : `do ${m} ${m === 1 ? 'chyby' : 'chyb'}`;
const result = (day, v) => v === null ? 'Nedohráno' : day.unit === 'time' ? `Čas ${clock(v)}` : day.unit === 'points' ? `${v} ${v === 1 ? 'bod' : v > 1 && v < 5 ? 'body' : 'bodů'}` : v === 0 ? 'Bez chyby' : `${v} ${v === 1 ? 'chyba' : v < 5 ? 'chyby' : 'chyb'}`;
const photoOf = day => (window.PHOTOS && PHOTOS[day.photo]) || `photos/${day.photo}.jpg`;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

/* ---------- zvuky ---------- */
const ding = (f = 880, len, vol) => Sound.note(f, vol); // tón hrací skříňky naladěný do právě hrané koledy
const fanfare = () => Sound.jingle(3);
const soundButton = () => { // zapne nebo vypne hudbu i zvuky, telefon si to pamatuje
  const b = el('button', 'snd'), paint = () => { b.classList.toggle('off', !Sound.on); b.setAttribute('aria-label', Sound.on ? 'Vypnout zvuk' : 'Zapnout zvuk'); };
  b.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19V6l12-2.500V16.500"/><circle cx="6" cy="19" r="3" fill="currentColor"/><circle cx="18" cy="16.500" r="3" fill="currentColor"/><path class="slash" d="M3 3l20 20"/></svg>';
  b.onclick = () => { Sound.toggle(); paint(); }; paint(); return b;
};

/* ---------- stromek ---------- */
const nodes = DAYS.map((_, i) => {
  const b = el('button'); b.addEventListener('click', () => tap(i));
  $('stage').append(b); return b;
});
function refresh() {
  const now = focusDay();
  nodes.forEach((n, k) => {
    n.className = `day ${k ? '' : 'star '}${k === now ? 'is-today' : ''}`;
    n.setAttribute('aria-label', `${DAYS[k].date}, ${isDone(k) ? 'odehráno' : isOpen(k) ? 'hra čeká' : 'zamčeno'}`);
    paintDay(n, k);
  });
}
let hintTimer;
function hint(text) {
  $('hint').textContent = text; $('hint').classList.add('on');
  clearTimeout(hintTimer); hintTimer = setTimeout(() => $('hint').classList.remove('on'), 2200);
}
function tap(i) {
  const n = nodes[i];
  if (!isOpen(i)) {
    n.classList.remove('nope'); n.getBoundingClientRect(); n.classList.add('nope');
    return hint(`Otevře se ${DAYS[i].date}`);
  }
  const b = n.getBoundingClientRect(), s = $('screen');
  from = `${b.x + b.width / 2}px ${b.y + b.height / 2}px`;
  isDone(i) ? showWin(i) : showIntro(i);
  s.showModal();
  if (!calm) s.animate({ clipPath: [`circle(${b.width / 2}px at ${from})`, `circle(150% at ${from})`] }, { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)' });
}

/* ---------- přepínání obrazovek ---------- */
let from = '50% 50%', leave = null, back = null; // back = co udělá odchod z obrazovky, když to není prosté zavření
function show(node, green) {
  leave?.(); leave = back = null;
  $('screen').className = green ? 'green' : '';
  $('screen').replaceChildren(node);
  (node.querySelector('.bar') || node).append(soundButton());
}
function closeScreen() {
  const s = $('screen'), end = () => { leave?.(); leave = back = null; s.close(); s.replaceChildren(); refresh(); Sound.scene('menu', .5); };
  if (calm) return end();
  const a = s.animate({ clipPath: [`circle(150% at ${from})`, `circle(0 at ${from})`] }, { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  setTimeout(() => { end(); a.cancel(); }, 430);
}
$('screen').addEventListener('cancel', e => { e.preventDefault(); (back || closeScreen)(); });

function showIntro(i) {
  const day = DAYS[i], box = el('div', 'intro', `<time>${day.date}</time><h1>${day.game}</h1><p>${day.how}</p><div class="prizes"></div><p class="once">Máš jeden pokus. Hraje se o minuty škrabkání nebo masáže.</p><button class="big">Hrát</button><button class="quiet">Zpět na stromek</button>`);
  [[5, 'za dohrání'], [10, mark(day, day.marks[0])], [15, mark(day, day.marks[1])]].forEach(([n, text]) => {
    const d = el('div'), c = el('canvas'), g = c.getContext('2d');
    c.width = 252; c.height = 300; g.scale(3, 3); g.translate(42, 64); ball(g, 32, GOLD, n, '#4a2203');
    d.append(c, el('span', '', text)); box.querySelector('.prizes').append(d);
  });
  box.querySelector('.big').onclick = () => { ding(660); play(i); };
  box.querySelector('.quiet').onclick = closeScreen;
  show(box);
}

function play(i) {
  const day = DAYS[i], box = el('div', 'play', `<div class="bar"><button aria-label="Ukončit hru"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 3l16 16M19 3L3 19" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg></button><output></output></div><div class="field"></div>`);
  const out = box.querySelector('output'), exit = box.querySelector('.bar button'), stops = [], counted = day.start === 'count';
  let t = 0, last = performance.now(), over = false, live = !day.start, beat; // live = pokus už začal
  const tick = () => { const n = performance.now(); if (!document.hidden && !over && !paused) t += Math.min(1000, n - last); last = n; };
  const timer = setInterval(() => { tick(); if (day.unit === 'time' && !over) out.textContent = clock(t / 1000); }, 100);
  const api = {
    photo: photoOf(day), box, marks: day.marks, stat: s => { out.textContent = s; }, onStop: f => stops.push(f),
    later: (f, ms) => { const id = setTimeout(f, ms); stops.push(() => clearTimeout(id)); },
    stopClock: () => { tick(); over = true; exit.style.visibility = 'hidden'; }, // čas se zastaví hned, výhra se ukáže až po animaci
    finish(value) {
      tick(); over = true;
      const v = day.unit === 'time' ? Math.floor(t / 1000) : value;
      store.all[i] = { v, min: minutesFor(day, v) }; store.save();
      showWin(i, true);
    },
  };
  show(box, true);
  leave = () => { clearInterval(timer); clearTimeout(beat); paused = false; stops.forEach(f => f()); };
  api.stat(day.unit === 'time' ? '0:00' : '');
  GAMES[day.run](box.querySelector('.field'), api);
  const go = () => { tick(); paused = false; live = true; Sound.scene(day.run === 'rockets' ? null : day.run); }; // rakety si Rolničky zahrají samy
  const count = () => { // 3, 2, 1: hra zatím stojí
    tick(); paused = true; Sound.scene(null); box.classList.add('waiting'); const c = el('div', `count on-${day.run}`, `<b></b><p>${day.tip}</p>`); box.append(c);
    const next = n => { if (!n) { c.remove(); box.classList.remove('waiting'); Sound.play(84); return go(); } c.firstChild.textContent = n; if (!calm) c.firstChild.animate({ transform: ['scale(1.7)', 'scale(1)'], opacity: [0, 1] }, { duration: 260, easing: 'ease-out' }); Sound.play(79, 0, .4); beat = setTimeout(next, 700, n - 1); }; next(3);
  };
  if (!day.start) go();
  if (counted) count();
  else if (day.start) { // zadání je zakryté, klepnutím se odkryje a rozběhne se čas
    paused = true; const c = el('button', 'cloak', '<span>Klepni a začni</span>'); c.onclick = () => { c.remove(); ding(660); go(); }; box.querySelector('.sheet').append(c);
  }
  const quit = () => { // odchod uprostřed hry stojí pokus, proto se nejdřív zeptá
    if (over || box.querySelector('.ask')) return; if (!live) return closeScreen();
    tick(); paused = true; clearTimeout(beat); box.querySelector('.count')?.remove(); // hra je pod otázkou schovaná, aby nešlo přemýšlet zadarmo
    const c = el('div', 'ask', '<h2>Opravdu skončit?</h2><p>Máš jen jeden pokus. Když teď skončíš, hra se zavře a zůstane ti 5 minut.</p><button class="big">Hrát dál</button><button class="quiet">Skončit</button>'); box.append(c);
    c.querySelector('.big').onclick = () => { c.remove(); counted ? count() : go(); };
    c.querySelector('.quiet').onclick = () => { over = true; store.all[i] = { v: null, min: 5 }; store.save(); showWin(i, true); };
  };
  exit.onclick = back = quit;
  if (TEST) window.hra = api; // jen pro zkoušení v konzoli
}

/* ---------- výhra: vánoční fotka a poukázka ---------- */
function showWin(i, fresh) {
  const day = DAYS[i], r = store.all[i], last = i === DAYS.length - 1;
  const total = Object.values(store.all).reduce((a, x) => a + x.min, 0);
  const box = el('div', 'win', `<canvas id="snow"></canvas><div class="frame${day.wide ? ' wide' : ''}"><img alt="Naše fotka"><i></i><canvas></canvas></div>
    <div><h2>${fresh ? 'Vyhráváš' : 'Vyhráno'} ${r.min} minut</h2><p class="what">škrabkání nebo masáže</p><p>${result(day, r.v)}${last || !fresh ? `, celkem máš ${total} minut` : ''}</p></div><button class="big">Zpět na stromek</button>`);
  box.querySelector('img').src = photoOf(day);
  if (TEST) {
    const again = el('button', 'quiet', 'Hrát znovu (jen test)');
    again.onclick = () => { delete store.all[i]; store.save(); showIntro(i); };
    box.append(again);
  }
  box.querySelector('.big').onclick = closeScreen;
  show(box);
  decorate(box.querySelector('.frame canvas'));
  if (!calm) leave = snowfall(box.querySelector('#snow'));
  if (fresh) {
    if (r.v === null) Sound.scene('menu'); else { Sound.scene(null); Sound.win(); Sound.scene(day.run === 'rockets' ? 'silvestr' : 'menu', 4); } // znělka jen za dohranou hru
    if (!calm) box.querySelector('.frame').animate({ transform: ['scale(.1) rotate(-25deg)', 'scale(1.06) rotate(2deg)', 'rotate(-1.5deg)'], opacity: [0, 1, 1] }, { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
}

/* ---------- start ---------- */
document.documentElement.style.setProperty('--grain', (() => {
  const c = document.createElement('canvas'); c.width = c.height = 400;
  const g = c.getContext('2d'); g.fillStyle = '#00000038';
  for (let i = 0; i < 9000; i++) g.fillRect(rnd() * 400, rnd() * 400, 1.6, 1.6);
  return `url(${c.toDataURL()}) 0 0/200px`;
})());
function sizePage() {
  // iOS může při spuštění z plochy odečíst stavový řádek, i když kreslíme až pod něj.
  const style = document.documentElement.style;
  if (navigator.standalone && innerWidth === screen.width && innerHeight > innerWidth) {
    style.setProperty('--app-height', screen.height + 'px');
  } else style.removeProperty('--app-height');
}
function layout() {
  // Sníh a pozadí vyplní displej, baňky se vejdou mezi systémové lišty.
  const area = $('stage').getBoundingClientRect();
  if (!area.width || !area.height) return;
  if (!viewWidth && !calm) requestAnimationFrame(frame);
  viewWidth = document.body.clientWidth; viewHeight = document.body.clientHeight;
  dpr = Math.min(3, devicePixelRatio || 1);
  u = Math.min(area.width / 400, area.height / 790);
  ox = area.left + (area.width - 400 * u) / 2; oy = area.top + (area.height - 790 * u) / 2;
  document.documentElement.style.setProperty('--u', u + 'px');
  $('dust').width = viewWidth * dpr; $('dust').height = viewHeight * dpr;
  paintTree(); refresh();
  if (calm) frame(9000);
}
sizePage();
addEventListener('resize', sizePage);
const resize = new ResizeObserver(layout);
resize.observe(document.body);
resize.observe($('stage'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  sizePage();
  if (!$('screen').open && viewWidth) refresh(); // o půlnoci se otevře další den
});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
Sound.scene('menu');
