// Shared helpers for every game: saved data, sounds, messages, canvas and keys.
const Play = (() => {
  const $ = id => document.getElementById(id);
  const game = document.body.dataset.game, stage = $('stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Saved data stays in this browser only.
  const store = {
    get(k, d) { try { const v = localStorage.getItem(game + '.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(game + '.' + k, JSON.stringify(v)); } catch {} }
  };

  const tunes = {
    tap: [[420, .05]], move: [[300, .06]], drop: [[190, .09]], bad: [[170, .1], [130, .16]],
    good: [[523, .08], [659, .1]], great: [[523, .07], [659, .07], [784, .14]],
    win: [[523, .1], [659, .1], [784, .1], [1047, .28]], lose: [[392, .14], [330, .14], [262, .28]]
  };
  let ac, sound = true, paused = false;
  try { sound = localStorage.getItem('sound') !== 'off'; } catch {}
  function sfx(name, pitch = 1) {
    if (!sound || paused) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      let t = ac.currentTime;
      for (const [f, d] of tunes[name]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f * pitch;
        g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * .8;
      }
    } catch {}
  }
  // For the 3D games, which build their own sounds: runs fn(audio context, time) only while sound is on.
  function audio(fn) {
    if (!sound || paused) return;
    try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); fn(ac, ac.currentTime); } catch {}
  }
  const sb = $('sound');
  const paintSound = () => { sb.textContent = sound ? 'Sound on' : 'Sound off'; };
  sb.addEventListener('click', () => { sound = !sound; try { localStorage.setItem('sound', sound ? 'on' : 'off'); } catch {} paintSound(); sfx('tap'); if (ads) adConfig({ sound: sound ? 'on' : 'off' }); });
  paintSound();

  let note = null;
  function hide() { note?.remove(); note = null; }
  // Google H5 Games Ads. Does nothing unless the page was built with h5Ads set (see site.config.mjs).
  // Every path ends in the game carrying on, with or without an ad.
  const ads = 'ads' in document.body.dataset && typeof adBreak === 'function';
  let ready = false;
  const adStart = () => { paused = true; stage.inert = true; ac?.suspend(); };
  const adEnd = () => { paused = false; stage.inert = false; ac?.resume(); };
  if (ads) adConfig({ preloadAdBreaks: 'on', sound: sound ? 'on' : 'off', onReady: () => { ready = true; } });

  // Between rounds: the button waits for the ad, or for the answer that there is none.
  function roundBreak(done) {
    if (!ready) return done();
    let timer, open = true;
    const finish = () => { if (!open) return; open = false; clearTimeout(timer); if (paused) adEnd(); done(); };
    timer = setTimeout(finish, 3000);
    try { adBreak({ type: 'next', name: game + '-next', beforeAd: () => { clearTimeout(timer); adStart(); }, afterAd: adEnd, adBreakDone: finish }); } catch { finish(); }
  }
  // An extra the player can choose to watch an ad for. The button only appears when an ad is available.
  function offer(mine, box, { label, give }) {
    if (!ready) return;
    let taken = false;
    try {
      adBreak({
        type: 'reward', name: game + '-reward', beforeAd: adStart, afterAd: adEnd,
        beforeReward: show => {
          if (note !== mine) return;
          const b = document.createElement('button'); b.type = 'button'; b.className = 'extra'; b.textContent = 'Watch an ad: ' + label;
          b.addEventListener('click', () => { box.querySelectorAll('button').forEach(e => { e.disabled = true; }); taken = true; show(); }); box.append(b);
        },
        adViewed: () => { if (note === mine) { hide(); give(); } },
        adDismissed: () => { if (note === mine) { box.querySelector('.extra')?.remove(); box.querySelector('.go').disabled = false; } },
        adBreakDone: () => { if (!taken) return; if (paused) adEnd(); if (note === mine) box.querySelector('.go').disabled = false; }
      });
    } catch {}
  }

  // extra: { ad: false } for messages in the middle of a round, { reward } to offer something for watching an ad.
  function message(title, text, button, action, extra = {}) {
    hide();
    const mine = note = document.createElement('div'); note.className = stage.clientHeight < 300 ? 'note slim' : 'note';
    const box = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), b = document.createElement('button');
    h.textContent = title; p.textContent = text; b.textContent = button; b.className = 'go'; b.type = 'button';
    b.addEventListener('click', () => {
      if (!action || extra.ad === false) { hide(); return action?.(); }
      b.disabled = true; roundBreak(() => { if (note === mine) { hide(); action(); } });
    });
    box.append(h, p, b); note.append(box); stage.append(note); say(title + '. ' + text);
    if (extra.reward) offer(mine, box, extra.reward);
    if (stage.contains(document.activeElement) || document.activeElement === document.body) b.focus({ preventScroll: true });
  }
  const say = t => { $('say').textContent = t; };
  const stat = (id, v) => { const e = $('s-' + id); if (e) e.textContent = v; };

  // A canvas drawn in fixed game units, sharp on any screen.
  function canvas(w, h, label) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); c.tabIndex = 0;
    stage.style.setProperty('--ratio', w / h); stage.prepend(c);
    c.style.aspectRatio = w + '/' + h;
    const fit = () => {
      const k = Math.max(1, Math.min(3, (c.clientWidth || w) * (devicePixelRatio || 1) / w));
      c.width = Math.round(w * k); c.height = Math.round(h * k); x.setTransform(k, 0, 0, k, 0, 0); api.redraw?.();
    };
    const at = e => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; };
    const api = { c, x, at, redraw: null };
    fit(); new ResizeObserver(fit).observe(c);
    return api;
  }

  function loop(fn) {
    let last = 0;
    const step = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!paused) fn(dt, t / 1000); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // Keys only act while the game is on screen, so the arrows still scroll the article.
  function keys(fn) {
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || note || paused) return;
      const tag = e.target.tagName;
      if (/SELECT|INPUT|TEXTAREA|SUMMARY/.test(tag)) return;
      if (/^(BUTTON|A)$/.test(tag) && /^(Enter| )$/.test(e.key)) return;
      const r = stage.getBoundingClientRect(), seen = Math.min(innerHeight, r.bottom) - Math.max(0, r.top);
      if (seen < Math.min(r.height, innerHeight) * .5) return;
      if (fn(e.key.length === 1 ? e.key.toLowerCase() : e.key, e)) e.preventDefault();
    });
  }
  function swipe(el, fn) {
    let s = null;
    el.addEventListener('pointerdown', e => { s = [e.clientX, e.clientY]; });
    addEventListener('pointermove', e => {
      if (!s) return;
      const dx = e.clientX - s[0], dy = e.clientY - s[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
      if (fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')) === 'once') s = null; else s = [e.clientX, e.clientY];
    });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { s = null; });
  }
  // Short names for common shapes, so the drawing code in each game stays readable.
  const pen = x => {
    const p = {
      c(a, b, r, f) { x.fillStyle = f; x.beginPath(); x.arc(a, b, Math.max(0, r), 0, 7); x.fill(); },
      e(a, b, rx, ry, f, rot = 0) { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); x.fill(); },
      r(a, b, w, h, q, f) { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, q); x.fill(); },
      p(f, ...v) { x.fillStyle = f; x.beginPath(); for (let i = 0; i < v.length; i += 2) x.lineTo(v[i], v[i + 1]); x.fill(); },
      l(f, w, ...v) { x.strokeStyle = f; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i < v.length; i += 2) x.lineTo(v[i], v[i + 1]); x.stroke(); },
      d(f, path) { x.fillStyle = f; x.fill(new Path2D(path)); },
      s(f, w, path) { x.strokeStyle = f; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(path)); },
      t(str, a, b, size, f, al = 'center', edge) { x.font = size + 'px "Bagel Fat One",sans-serif'; x.textAlign = al; if (edge) { x.lineWidth = size / 5; x.lineJoin = 'round'; x.strokeStyle = edge; x.strokeText(str, a, b); } x.fillStyle = f; x.fillText(str, a, b); },
      at(a, b, k, rot, fn) { x.save(); x.translate(a, b); if (rot) x.rotate(rot); Array.isArray(k) ? x.scale(...k) : k !== 1 && x.scale(k, k); fn(); x.restore(); },
      sky(w, h, ...cs) { const g = x.createLinearGradient(0, 0, 0, h); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    };
    return p;
  };
  // Held controls. map: key to name. pads: [name, label, spoken name] buttons shown on touch screens.
  function hold(map, pads = [], down = () => {}) {
    const h = {}, press = n => { if (h[n]) return; h[n] = true; down(n); }, clear = () => { for (const k in h) if (k !== 'clear') h[k] = false; };
    keys((k, e) => { const n = map[k]; if (!n) return false; if (!e.repeat) press(n); return true; });
    addEventListener('keyup', e => { const n = map[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (n) h[n] = false; }); addEventListener('blur', clear);
    if (pads.length) {
      const box = document.createElement('div'); box.className = 'pads'; stage.append(box);
      for (const [n, label, name] of pads) {
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = label; b.setAttribute('aria-label', name); b.dataset.n = n; box.append(b);
        b.addEventListener('pointerdown', e => { e.preventDefault(); if (note || paused) return; b.setPointerCapture(e.pointerId); press(n); });
        for (const v of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(v, () => { h[n] = false; });
        b.addEventListener('contextmenu', e => e.preventDefault());
      }
    }
    h.clear = clear; return h;
  }
  // After a mouse or touch press on a button, Enter and Space go back to the game.
  document.querySelector('.btns').addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); });
  const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };
  const on = (id, fn) => $(id)?.addEventListener('click', e => { fn(e); });
  const best = v => { const b = Math.max(v, store.get('best', 0)); store.set('best', b); stat('best', b); return b; };
  function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  return { $, stage, reduced, store, sfx, audio, message, hide, say, stat, canvas, loop, keys, swipe, pen, hold, arrows, on, best, rng, shuffle, clock, get open() { return !!note; }, get paused() { return paused; }, get loud() { return sound && !paused; } };
})();
