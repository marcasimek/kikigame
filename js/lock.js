// Úvodní heslo. Fotky, slovo i vzkaz jsou v data.bin zašifrované (AES-GCM, klíč z hesla přes PBKDF2) a bez hesla se hra nenačte.
(() => {
  const form = document.getElementById('lock'), input = form.querySelector('input'), button = form.querySelector('button'), note = form.querySelector('p');
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 400; g.fillStyle = '#00000038'; // zrnitý papír jako na ostatních obrazovkách
  for (let i = 0; i < 9000; i++) g.fillRect(Math.random() * 400, Math.random() * 400, 1.6, 1.6);
  document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()}) 0 0/200px`);
  const KEY = 'kika-klic', ROUNDS = 6000000; // stejný počet má tools/build.js
  const file = fetch('data.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => new Uint8Array(b));
  file.catch(() => {});
  const open = async raw => {
    const d = await file, key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(16, 28) }, key, d.slice(28))));
  };
  const start = async ({ content, photos }) => {
    window.PHOTOS = photos;
    const s = document.createElement('script'); s.textContent = content; document.body.append(s);
    for (const f of ['art', 'games', 'app']) await new Promise((ok, no) => document.body.append(Object.assign(document.createElement('script'), { src: `js/${f}.js`, onload: ok, onerror: no })));
    form.remove();
  };
  const ask = () => { form.hidden = false; };
  form.onsubmit = async e => {
    e.preventDefault(); if (button.disabled) return;
    const word = input.value.toLowerCase().replace(/[\s.,\-/]/g, '').replace(/^(\d{4})20(\d\d)$/, '$1$2'); // datum jde napsat s tečkami i s celým rokem
    if (!word) return;
    button.disabled = true; button.textContent = 'Otevírám'; note.textContent = ''; input.blur();
    let d; try { d = await file; } catch { note.textContent = 'Nejde načíst. Zkontroluj internet a otevři hru znovu.'; button.disabled = false; button.textContent = 'Otevřít'; return; }
    try {
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveBits']);
      const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: d.slice(0, 16), iterations: ROUNDS }, base, 256));
      const data = await open(raw);
      try { localStorage.setItem(KEY, btoa(String.fromCharCode(...raw))); } catch {} // příště už se heslo nezadává
      await start(data);
    } catch {
      note.textContent = 'Tohle to není, zkus to znovu.'; button.disabled = false; button.textContent = 'Otevřít'; input.value = '';
      form.classList.remove('wrong'); form.getBoundingClientRect(); form.classList.add('wrong');
    }
  };
  let saved = null; try { saved = localStorage.getItem(KEY); } catch {}
  if (saved) open(Uint8Array.from(atob(saved), c => c.charCodeAt(0))).then(start, ask); else ask();
})();
