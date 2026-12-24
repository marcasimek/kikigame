// Hudba a zvuky. Koledy hraje hrací skříňka a rolničky cinkají, všechno se počítá přímo v telefonu bez zvukových souborů.
// Zápis not: malé písmeno = oktáva 4, velké = 5, s apostrofem = 6. + křížek, - béčko, r pomlka, číslo = počet dob (bez čísla jedna).

const Sound = (() => {
  const twice = s => `${s} ${s}`;
  const SONGS = { // key = posun v půltónech, home = základní tón po posunu (0 = C), all = lidové nebo volné melodie z 15. až 19. století
    rolnicky: { bpm: 176, bar: 4, key: 0, home: 0,
      m: 'g E D C g3 g.5 g.5 g E D C a4 a F E D b4 G G F D E4 g E D C g4 g E D C a3 a a F E D G G G G A G F D C2 G2 ' + 'E E E2 E E E2 E G C1.5 D.5 E4 F F F1.5 F.5 F E E E.5 E.5 E D D E D2 G2 E E E2 E E E2 E G C1.5 D.5 E4 F F F1.5 F.5 F E E E.5 E.5 G G F D C4',
      c: 'C4 C4 C4 F4 F4 G4 G4 C4 C4 C4 C4 F4 F4 G4 G4 C2 G2 ' + 'C4 C4 C4 C4 F4 C4 D4 G4 C4 C4 C4 C4 F4 C4 G4 C4' },
    noc: { bpm: 92, bar: 3, key: -7, home: 5,
      m: "G1.5 A.5 G E3 G1.5 A.5 G E3 D'2 D' B3 C'2 C' G3 A2 A C'1.5 B.5 A G1.5 A.5 G E3 A2 A C'1.5 B.5 A G1.5 A.5 G E3 D'2 D' F'1.5 D'.5 B C'3 E'3 C'1.5 G.5 E G1.5 F.5 D C3 r3",
      c: 'C3 C3 C3 C3 G3 G3 C3 C3 F3 F3 C3 C3 F3 F3 C3 C3 G3 G3 C3 C3 C3 G3 C3 C3' },
    nesem: { bpm: 104, bar: 3, key: 7, home: 0,
      m: twice('C C.5 a.5 D.5 b-.5 C C.5 a.5 D.5 b-.5 C a.5 C.5 g.5 a.5 f3') + ' f a.5 f.5 a.5 C.5 f a.5 f.5 g.5 c.5 f a.5 f.5 a.5 C.5 f a.5 f.5 g.5 c.5 C a.5 C.5 g.5 a.5 f3',
      c: twice('F2 B-1 F2 B-1 F2 C1 F3') + ' F1 d1 F1 B-1 F1 C1 d2 F1 d2 C1 F2 C1 F3' },
    narodil: { bpm: 112, bar: 4, key: 7, home: 0,
      m: 'f f a b C C C2 b C D2 C4 C C b- b- a a g2 a b- a g f4 a g a b- C2 f2 a g a b- C2 f2 f2 D2 C b- a g f4',
      c: 'F2 F1 G1 C4 G4 C4 F2 B-2 F2 C2 F2 C2 F4 F4 F4 F4 F4 B-4 F2 C2 F4' },
    wish: { bpm: 150, bar: 3, up: 1, key: 0, home: 0,
      m: 'g C C.5 D.5 C.5 b.5 a a a D D.5 E.5 D.5 C.5 b g g E E.5 F.5 E.5 D.5 C a g.5 g.5 a D b C2 g C C C b2 b C b a g2 D E D C G g g.5 g.5 a D b C2',
      c: 'r1 C3 F3 D3 G3 E3 a3 F1 G2 C3 C3 G3 D3 G3 C3 G3 F1 G2 C2' },
    deck: { bpm: 138, bar: 4, key: 0, home: 0,
      m: twice('G1.5 F.5 E D C D E C D.5 E.5 F.5 D.5 E1.5 D.5 C b C2') + " D1.5 E.5 F D E1.5 F.5 G D E.5 F+.5 G A.5 B.5 C' B A G2 G1.5 F.5 E D C D E C A.5 A.5 A.5 A.5 G1.5 F.5 E D C2",
      c: twice('C4 C4 G2 C2 C1 G1 C2') + ' G4 C2 G2 C4 G1 D1 G2 C4 C4 F2 C2 C1 G1 C2' },
    auld: { bpm: 96, bar: 4, up: 1, key: 7, home: 0,
      m: 'c f1.5 f.5 f a g1.5 f.5 g a f1.5 f.5 a C D3 D C1.5 a.5 a f g1.5 f.5 g a f1.5 d.5 d c f3 D C1.5 a.5 a f g1.5 f.5 g D C1.5 a.5 a C D3 D C1.5 a.5 a f g1.5 f.5 g a f1.5 d.5 d c f3',
      c: 'r1 F4 C4 F4 B-4 F4 C4 B-2 C2 F4 F4 C4 F4 B-4 F4 C4 B-2 C2 F3' },
  };
  const SCENES = { // co kde hraje; bells = rolničky do taktu
    menu: { list: ['noc', 'narodil', 'nesem', 'deck'], vol: .8 },
    gifts: { list: ['rolnicky', 'wish'], bells: 1 }, jigsaw: { list: ['deck', 'nesem', 'wish'] }, sudoku: { list: ['narodil', 'noc', 'nesem'], vol: .75 }, memory: { list: ['nesem', 'deck', 'noc'] },
    word: { list: ['noc', 'nesem', 'narodil'], vol: .8 }, tango: { list: ['wish', 'nesem', 'narodil'], vol: .8 }, sweets: { list: ['deck', 'wish', 'nesem'], bells: 1 }, sled: { list: ['rolnicky'], bells: 1, speed: 1.12 }, silvestr: { list: ['auld', 'noc', 'narodil'] },
  };
  const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, PENTA = [0, 2, 4, 7, 9];
  const read = text => { let at = 0; return text.trim().split(/\s+/).map(w => { const [, n, s, up, d] = w.match(/^([a-grA-G])([+-]?)('?)([\d.]*)$/), len = d ? +d : 1, low = n.toLowerCase(), o = { at, len, n, midi: n === 'r' ? null : 60 + STEP[low] + (s === '+' ? 1 : s === '-' ? -1 : 0) + (n !== low ? 12 : 0) + (up ? 12 : 0) }; at += len; return o; }); };
  for (const s of Object.values(SONGS)) { s.notes = read(s.m); s.chords = read(s.c); const e = s.notes.at(-1); s.beats = e.at + e.len; }

  /* ---------- nástroje ---------- */
  const build = ctx => {
    const R = ctx.sampleRate, buf = (sec, fill) => { const b = ctx.createBuffer(1, Math.ceil(sec * R), R), d = b.getChannelData(0); fill(d); return b; };
    const tone = (f, sec, parts, attack) => buf(sec, d => { for (const [r, a, tau] of parts) for (let i = 0, w = 2 * Math.PI * f * r / R; i < d.length; i++) d[i] += a * Math.sin(w * i) * Math.exp(-i / R / tau); for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, i / R / attack, (d.length - i) / R / .05); });
    const level = (b, peak) => { const d = b.getChannelData(0); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= peak / m; return b; };
    const kit = {
      box: level(tone(523.25, 2.4, [[1, 1, .75], [2, .3, .4], [3.01, .2, .22], [5.42, .14, .09], [8.2, .07, .04]], .002), .9), // hrací skříňka
      harp: level(tone(261.63, 2, [[1, 1, .7], [2, .45, .4], [3, .16, .22], [4, .06, .12]], .006), .9),
      bells: Array.from({ length: 4 }, () => level(buf(.42, d => { // rolnička: hrst malých plíšků, které se rozcinkají těsně po sobě
        for (let n = 0; n < 8; n++) { const from = Math.random() * (n < 3 ? .012 : .1) * R | 0, f = 2900 + Math.random() * 3400, amp = n < 3 ? 1 : .3 + Math.random() * .5, tau = .035 + Math.random() * .06; for (const [r, a] of [[1, 1], [1.52, .6], [2.13, .35]]) if (f * r < R * .46) for (let i = from, w = 2 * Math.PI * f * r / R; i < d.length; i++) { const t = (i - from) / R; d[i] += a * amp * Math.sin(w * (i - from)) * Math.exp(-t / tau) * Math.min(1, t / .001); } }
        for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / R / .05);
      }), .8)),
      knock: level(buf(.3, d => { let p = 0; for (let i = 0; i < d.length; i++) { const t = i / R; p += 2 * Math.PI * (150 + 230 * Math.exp(-t / .03)) / R; d[i] = Math.sin(p) * Math.exp(-t / .07) + (Math.random() - .5) * .8 * Math.exp(-t / .008); } }), .9), // dřevěné ťuknutí do sněhu
      boom: level(buf(1.1, d => { let l = 0, l2 = 0; for (let i = 0; i < d.length; i++) { const t = i / R, n = Math.random() * 2 - 1; l += (n - l) * (.03 + .16 * Math.exp(-t / .08)); l2 += (l - l2) * .3; d[i] = l2 * 3 * Math.exp(-t / .22) + (Math.random() < .004 * Math.exp(-t / .5) ? n * .5 : 0); } for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, i / R / .004, (d.length - i) / R / .1); }), .9), // ohňostroj s praskáním
    };
    const master = ctx.createGain(), squeeze = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain(), echo = ctx.createBuffer(2, 1.5 * R | 0, R);
    for (const ch of [0, 1]) { const d = echo.getChannelData(ch); for (let i = 0, l = 0; i < d.length; i++) { l += ((Math.random() * 2 - 1) - l) * .5; d[i] = l * Math.exp(-i / R / .35); } }
    master.gain.value = .78; squeeze.threshold.value = -12; squeeze.ratio.value = 8; squeeze.attack.value = .002; room.buffer = echo; wet.gain.value = .3; room.connect(wet).connect(squeeze); squeeze.connect(master).connect(ctx.destination);
    const bus = v => { const g = ctx.createGain(); g.gain.value = v; g.connect(squeeze); g.connect(room); return g; };
    const hit = (b, at, vol, to, rate = 1) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(to); s.start(Math.max(at, ctx.currentTime)); return s; };
    const box = (midi, at, vol, to) => hit(kit.box, at, vol, to, 2 ** ((midi - 72) / 12)), harp = (midi, at, vol, to) => hit(kit.harp, at, vol, to, 2 ** ((midi - 60) / 12));
    return { ctx, kit, bus, hit, box, harp };
  };

  /* ---------- jedna doba skladby: melodie, doprovod a rolničky ---------- */
  const beat = (k, song, b, at, len, to, opt) => { // b = kolikátá doba, len = její délka ve vteřinách
    const soft = () => .92 + Math.random() * .16;
    for (const n of song.notes) if (n.at >= b && n.at < b + 1 && n.midi !== null) { const t = at + (n.at - b) * len; k.box(n.midi + song.key, t, .5 * soft(), to); if (opt.round % 2) k.box(n.midi + song.key + 12, t, .1, to); } // napodruhé zní i o oktávu výš
    const c = song.chords.find(c => b >= c.at && b < c.at + c.len), pos = ((b - (song.up || 0)) % song.bar + song.bar) % song.bar;
    if (c && c.midi !== null) {
      const minor = c.n === c.n.toLowerCase(), root = 48 + ((c.midi + song.key) % 12), third = root + 12 + (minor ? 3 : 4), fifth = root + 7;
      if (pos === 0 || b === c.at) k.harp(root, at, .42 * soft(), to); else if (song.bar === 4 && pos === 2) k.harp(fifth, at, .32, to);
      if (pos % (song.bar === 4 ? 2 : 3)) for (const m of [third, fifth + 12 > 72 ? fifth : fifth + 12]) k.harp(m, at, .16 * soft(), to);
    }
    if (opt.bells) k.hit(k.kit.bells[b % 4], at, pos === 0 ? .26 : .15, to, .92);
  };

  /* ---------- přehrávání ---------- */
  let k = null, fx = null, on = true, scene = null, cur = null, home = 0;
  try { on = localStorage.getItem('kika-zvuk') !== '0'; } catch {}
  const ready = () => on && k && k.ctx.state === 'running';
  const halt = () => { if (!cur) return; const g = cur.to; g.gain.cancelScheduledValues(k.ctx.currentTime); g.gain.setTargetAtTime(0, k.ctx.currentTime, .16); setTimeout(() => g.disconnect(), 1300); cur = null; };
  const pump = () => { // plánuje kousek dopředu, takže hudba nezadrhne, ani když má hra práci
    if (!ready() || !scene) return; const s = SCENES[scene.name], now = k.ctx.currentTime;
    if (!cur) { cur = { to: k.bus(.36 * (s.vol || 1)) /* hudba je jen podkres, zvuky ve hře musí být slyšet nad ní */, song: 0, b: 0, round: 0, at: now + .12 + scene.wait }; scene.wait = 0; }
    if (cur.at < now - .5) cur.at = now + .1; // po návratu do hry naváže, nic nedohání
    while (cur.at < now + .7) { const song = SONGS[s.list[cur.song]], len = 60 / song.bpm / (s.speed || 1); home = song.home; beat(k, song, cur.b, cur.at, len, cur.to, { round: cur.round, bells: s.bells }); cur.at += len; if (++cur.b >= song.beats) { cur.b = 0; if (++cur.round % 2 === 0 && s.list.length > 1) { cur.song = (cur.song + 1) % s.list.length; cur.at += len * 2; } } } // každá koleda zazní dvakrát, pak přijde další
  };
  const make = () => { const C = window.AudioContext || window.webkitAudioContext; if (k || !C) return; k = build(new C()); fx = k.bus(.8); };
  const wake = () => { // iOS pustí zvuk až po dotyku a po hovoru ho sám nevrátí
    if (!on) return; try { make(); if (!k) return; if (k.ctx.state !== 'running') k.ctx.resume().then(pump, () => {}); else pump(); } catch {}
  };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, true);
  document.addEventListener('visibilitychange', () => { if (!k || !on) return; if (document.hidden) k.ctx.suspend().catch(() => {}); else k.ctx.resume().then(pump, () => {}); });
  setInterval(pump, 200); setTimeout(() => { try { if (on) make(); } catch {} }, 900); // nástroje se připraví předem, ať první klepnutí neškubne
  const later = s => k.ctx.currentTime + s, tune = f => { const m = 69 + 12 * Math.log2(f / 440); let best = m; for (let i = Math.floor(m) - 3; i <= m + 3; i++) if (PENTA.includes(((i - home) % 12 + 12) % 12) && (best === m || Math.abs(i - m) < Math.abs(best - m))) best = i; return best; }; // zvuky ve hře ladí s koledou

  return {
    SONGS, SCENES, build, beat, wake, get on() { return on; }, get playing() { return cur && SCENES[scene.name].list[cur.song]; }, get state() { return k ? k.ctx.state : 'nic'; },
    scene(name, wait = 0) { if (scene?.name === name) return; halt(); scene = name ? { name, wait } : null; pump(); }, // null = ticho
    toggle() { on = !on; try { localStorage.setItem('kika-zvuk', on ? '1' : '0'); } catch {} if (on) wake(); else { halt(); k?.ctx.suspend().catch(() => {}); } return on; },
    note(f, vol = .08) { if (ready()) k.box(tune(f), later(0), vol * 4, fx); },
    play(midi, wait = 0, vol = .5) { if (ready()) k.box(midi, later(wait), vol, fx); },
    knock(vol = .6) { if (ready()) k.hit(k.kit.knock, later(0), vol, fx); },
    boom(vol = .3) { if (ready()) k.hit(k.kit.boom, later(0), vol, fx, .8 + Math.random() * .5); },
    jingle(n = 1) { // rolnička za sebraný dárek, kost nebo dvojici; víc zatřesení = větší radost
      if (!ready()) return; const top = 84 + home % 12 - (home > 6 ? 12 : 0);
      for (let i = 0; i < n; i++) k.hit(k.kit.bells[Math.random() * 4 | 0], later(i * .1), 1, fx, .92 + Math.random() * .18);
      if (n > 2) [0, 4, 7, 12].forEach((d, i) => k.box(top - 12 + d, later(i * .08), .3, fx)); else k.box(top + PENTA[Math.random() * 5 | 0] - 12, later(0), .16, fx);
    },
    win() { // začátek Rolniček jako znělka výhry
      if (!ready()) return; let t = .1; for (const [m, d] of [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4]]) { k.box(m, later(t), .5, fx); k.box(m - 12, later(t), .2, fx); if (d >= 1) k.hit(k.kit.bells[t * 10 % 4 | 0], later(t), .6, fx); t += d * .19; }
      [60, 64, 67, 72].forEach(m => k.harp(m, later(t - .76), .25, fx));
    },
  };
})();
