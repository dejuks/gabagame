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
  let ac, sound = true;
  try { sound = localStorage.getItem('sound') !== 'off'; } catch {}
  function sfx(name, pitch = 1) {
    if (!sound) return;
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
  const sb = $('sound');
  const paintSound = () => { sb.textContent = sound ? 'Sound on' : 'Sound off'; };
  sb.addEventListener('click', () => { sound = !sound; try { localStorage.setItem('sound', sound ? 'on' : 'off'); } catch {} paintSound(); sfx('tap'); });
  paintSound();

  let note = null;
  function hide() { note?.remove(); note = null; }
  function message(title, text, button, action) {
    hide();
    note = document.createElement('div'); note.className = stage.clientHeight < 300 ? 'note slim' : 'note';
    const box = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), b = document.createElement('button');
    h.textContent = title; p.textContent = text; b.textContent = button; b.className = 'go'; b.type = 'button';
    b.addEventListener('click', () => { hide(); action?.(); });
    box.append(h, p, b); note.append(box); stage.append(note); say(title + '. ' + text);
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
    const step = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; fn(dt, t / 1000); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  // Keys only act while the game is on screen, so the arrows still scroll the article.
  function keys(fn) {
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || note) return;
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
  // After a mouse or touch press on a button, Enter and Space go back to the game.
  document.querySelector('.btns').addEventListener('click', e => { if (e.detail) e.target.closest('button')?.blur(); });
  const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };
  const on = (id, fn) => $(id)?.addEventListener('click', e => { fn(e); });
  const best = v => { const b = Math.max(v, store.get('best', 0)); store.set('best', b); stat('best', b); return b; };
  function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  return { $, stage, reduced, store, sfx, message, hide, say, stat, canvas, loop, keys, swipe, arrows, on, best, rng, shuffle, clock, get open() { return !!note; } };
})();
