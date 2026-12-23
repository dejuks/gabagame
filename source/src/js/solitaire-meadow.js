{
  const { $, stage, store, sfx, stat, say } = Play;
  const SUIT = ['M12 21C5 15 2 11.5 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3.5-3 7-10 13z', 'M12 1.5 20.5 12 12 22.5 3.5 12z', 'M12 2C8 7 2.5 10 2.5 14.5a4.6 4.6 0 0 0 8.3 2.6L9.5 22h5l-1.3-4.9a4.6 4.6 0 0 0 8.3-2.6C21.5 10 16 7 12 2z', 'M12 2a4.7 4.7 0 0 0-3.7 7.6A4.7 4.7 0 1 0 11 17l-1.3 5h4.6L13 17a4.7 4.7 0 1 0 2.7-7.4A4.7 4.7 0 0 0 12 2z'];
  const SN = ['hearts', 'diamonds', 'spades', 'clubs'], RN = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], red = s => s < 2;
  const pip = s => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SUIT[s]}" fill="${red(s) ? '#d12b2b' : '#1b2540'}"/></svg>`;
  const css = document.createElement('style');
  css.textContent = `#lawn{position:relative;border-radius:22px;background:#4f9a45;overflow:hidden;aspect-ratio:7/7.2;touch-action:none}
#lawn .slot{position:absolute;border-radius:9px;border:2px dashed #ffffff70;display:grid;place-items:center}#lawn .slot svg{width:46%;opacity:.5}#lawn .slot path{fill:#fff}
#lawn .card{position:absolute;left:0;top:0;border-radius:9px;transition:transform .16s ease-out;cursor:pointer;box-shadow:0 1px 3px #0006;background:#fffdf5;color:#1b2540;border:0;padding:0;overflow:hidden;font:800 calc(var(--w)*.27)/1 var(--body);text-align:left}
#lawn .card.red{color:#d12b2b}#lawn .card .c{position:absolute;left:7%;top:5%;display:flex;align-items:center;gap:calc(var(--w)*.05)}#lawn .card .c svg{width:calc(var(--w)*.2)}
#lawn .card .m{position:absolute;right:9%;bottom:7%;width:52%}#lawn .card .k{position:absolute;right:9%;bottom:5%;font:900 calc(var(--w)*.56)/1 var(--body)}
#lawn .down{background:#ffc93c radial-gradient(circle at 50% 50%,#e63b23 0 9%,#fff 9.5% 24%,transparent 25%) 0 0/50% 34%;border:3px solid #fff}#lawn .down>*{display:none!important}#lawn .down:not(.drag){box-shadow:none}
#lawn .drag{transition:none;box-shadow:0 10px 20px #0007}#lawn .tip{outline:4px solid #ffe14d;outline-offset:-2px}`;
  document.head.append(css); stage.style.setProperty('--ratio', 7 / 7.2);
  const lawn = document.createElement('div'); lawn.id = 'lawn'; stage.prepend(lawn);
  let S, past = [], timer = false, w, h, gap, tip = null;
  const els = {}, slots = [];
  const slotEl = html => { const d = document.createElement('div'); d.className = 'slot'; d.innerHTML = html; lawn.append(d); return d; };
  slots.push(slotEl('<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v3l6-4.5L12 1z"/></svg>'), null, ...[0, 1, 2, 3].map(s => slotEl(pip(s))), ...Array(7).fill().map(() => slotEl('')));
  for (let s = 0; s < 4; s++) for (let r = 1; r < 14; r++) {
    const id = s * 13 + r - 1, b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.className = 'card' + (red(s) ? ' red' : '');
    b.innerHTML = `<span class="c">${RN[r]}${pip(s)}</span>` + (r > 10 ? `<span class="k">${RN[r]}</span>` : `<span class="m">${pip(s)}</span>`); lawn.append(b); els[id] = b;
  }
  const rank = c => c % 13 + 1, suit = c => Math.floor(c / 13);
  // Piles: s stock, w waste, f foundations, t columns. "up" counts face-up cards in each column.
  function start() {
    const d = Play.shuffle([...Array(52).keys()]); S = { s: [], w: [], f: [[], [], [], []], t: [], up: [], n: 0, time: 0, won: false, draw: $('draw').value };
    for (let i = 0; i < 7; i++) { S.t.push(d.splice(0, i + 1)); S.up.push(1); } S.s = d; past = []; timer = true; Play.hide(); save(); render(); sfx('move');
  }
  const save = () => store.set('game', S.won ? null : S), snap = () => { past.push(JSON.stringify(S)); if (past.length > 200) past.shift(); };
  const X = i => gap + i * (w + gap);
  function size() { const W = lawn.clientWidth; gap = W * .016; w = (W - gap * 8) / 7; h = w * 1.4; lawn.style.setProperty('--w', w + 'px'); }
  const colY = i => { const t = S.t[i], top = gap * 2 + h + gap * 1.5, room = lawn.clientHeight - top - h - gap; const dn = t.length - S.up[i]; let a = h * .13, b = h * .3; const need = dn * a + (S.up[i] - 1) * b; if (need > room) { const k = room / need; a *= k; b *= k; } return t.map((_, j) => top + Math.min(j, dn) * a + Math.max(0, j - dn) * b); };
  function put(id, x, y, z, up, live) { const e = els[id]; e._x = x; e._y = y; e.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x}px,${y}px);z-index:${z}`; e.classList.toggle('down', !up); e.classList.toggle('tip', tip === id); e.tabIndex = live ? 0 : -1; e.setAttribute('aria-label', up ? `${RN[rank(id)]} of ${SN[suit(id)]}` : 'Face-down card'); }
  function render() {
    if (!S) return; size(); const y = gap;
    slots.forEach((e, i) => { if (e) e.style.cssText = `left:${i < 6 ? X(i < 2 ? i : i + 1) : X(i - 6)}px;top:${i < 6 ? y : gap * 3.5 + h}px;width:${w}px;height:${h}px`; });
    S.s.forEach((c, i) => put(c, X(0), y, i, false, i === S.s.length - 1));
    const n = S.w.length, sh = S.draw === '3' ? Math.min(2, n - 1) : 0; S.w.forEach((c, i) => put(c, X(1) + Math.max(0, i - (n - 1 - sh)) * w * .24, y, i, true, i === n - 1));
    S.f.forEach((f, k) => f.forEach((c, i) => put(c, X(k + 3), y, i, true, i === f.length - 1)));
    S.t.forEach((t, k) => { const ys = colY(k); t.forEach((c, i) => put(c, X(k), ys[i], i, i >= t.length - S.up[k], i >= t.length - S.up[k])); });
    stat('moves', S.n); stat('time', Play.clock(S.time)); stat('wins', store.get('wins', 0)); $('undo').disabled = !past.length; $('draw').value = S.draw;
    $('auto').disabled = !!S.w.length || !!S.s.length || S.t.some((t, i) => t.length > S.up[i]) || S.won;
  }
  function find(id) {
    if (S.w.at(-1) === id) return { p: 'w', cards: [id] };
    for (let k = 0; k < 4; k++) if (S.f[k].at(-1) === id) return { p: 'f', k, cards: [id] };
    for (let k = 0; k < 7; k++) { const i = S.t[k].indexOf(id); if (i >= 0 && i >= S.t[k].length - S.up[k]) return { p: 't', k, i, cards: S.t[k].slice(i) }; }
  }
  const okF = (c, k) => k === suit(c) && S.f[k].length === rank(c) - 1;
  const okT = (c, k) => { const b = S.t[k].at(-1); return b === undefined ? rank(c) === 13 : red(suit(b)) !== red(suit(c)) && rank(b) === rank(c) + 1; };
  function take(src) { if (src.p === 'w') S.w.pop(); else if (src.p === 'f') S.f[src.k].pop(); else { S.t[src.k].splice(src.i); S.up[src.k] -= src.cards.length; if (S.t[src.k].length && S.up[src.k] < 1) S.up[src.k] = 1; } }
  function go(src, p, k, quiet) {
    if (src.p === p && src.k === k) return false;
    if (p === 'f' ? src.cards.length > 1 || !okF(src.cards[0], k) : !okT(src.cards[0], k)) return false;
    snap(); take(src); if (p === 'f') S.f[k].push(src.cards[0]); else { S.t[k].push(...src.cards); S.up[k] += src.cards.length; }
    S.n++; tip = null; if (!quiet) sfx(p === 'f' ? 'good' : 'move'); check(); save(); render(); return true;
  }
  function check() { if (S.f.every(f => f.length === 13)) { S.won = true; store.set('wins', store.get('wins', 0) + 1); sfx('win'); setTimeout(() => Play.message('Meadow cleared!', `All 52 cards home in ${S.n} moves and ${Play.clock(S.time)}.`, 'Deal again', start), 500); } }
  function deal() {
    if (!S.s.length && !S.w.length) return; snap(); tip = null;
    if (!S.s.length) { S.s = S.w.reverse(); S.w = []; } else for (let i = 0; i < +S.draw && S.s.length; i++) S.w.push(S.s.pop());
    S.n++; sfx('tap'); save(); render();
  }
  function auto(id) { const s = find(id); if (!s) return; if (s.p !== 'f' && s.cards.length === 1 && go(s, 'f', suit(id))) return; const ks = [...Array(7).keys()].sort((a, b) => !!S.t[b].length - !!S.t[a].length); for (const k of ks) { if (!S.t[k].length && s.p === 't' && s.i === 0) continue; if (go(s, 't', k)) return; } sfx('bad'); }
  function hint() {
    const src = []; S.t.forEach((t, k) => { if (t.length) { src.push(find(t.at(-1))); const i = t.length - S.up[k]; if (S.up[k] > 1) src.push(find(t[i])); } }); if (S.w.length) src.push(find(S.w.at(-1)));
    for (const s of src) if (s.cards.length === 1 && okF(s.cards[0], suit(s.cards[0]))) return s.cards[0];
    for (const s of src) { if (s.p === 't' && s.i !== S.t[s.k].length - S.up[s.k]) continue; for (let k = 0; k < 7; k++) if (okT(s.cards[0], k) && !(s.p === 't' && (s.k === k || (!S.t[k].length && s.i === 0)))) return s.cards[0]; }
    return S.s.at(-1) ?? S.w[0] ?? null;
  }
  let d = null;
  const local = e => { const r = lawn.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  lawn.addEventListener('pointerdown', e => {
    if (S.won || Play.open || e.button) return; const [x, y] = local(e), b = e.target.closest('.card');
    if (x < X(0) + w && y < gap + h) { deal(); d = null; return; }
    if (!b) return; const s = find(+b.dataset.id); if (!s) return;
    d = { s, x, y, id: +b.dataset.id, moved: false, p: e.pointerId }; lawn.setPointerCapture(e.pointerId);
  });
  lawn.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.p) return; const [x, y] = local(e), dx = x - d.x, dy = y - d.y; if (!d.moved && Math.hypot(dx, dy) < 7) return; d.moved = true; d.dx = dx; d.dy = dy;
    d.s.cards.forEach((c, i) => { const q = els[c]; q.classList.add('drag'); q.style.zIndex = 100 + i; q.style.transform = `translate(${q._x + dx}px,${q._y + dy}px)`; });
  });
  lawn.addEventListener('pointerup', () => {
    if (!d) return; const m = d; d = null; m.s.cards.forEach(c => els[c].classList.remove('drag')); if (!m.moved) return auto(m.id);
    const q = els[m.s.cards[0]], cx = q._x + m.dx + w / 2, cy = q._y + m.dy; let done = false;
    if (cy < gap + h * .7) for (let k = 0; k < 4; k++) if (Math.abs(cx - X(k + 3) - w / 2) < w * .7) done ||= go(m.s, 'f', suit(m.s.cards[0]));
    if (!done) { const ks = [...Array(7).keys()].sort((a, b) => Math.abs(cx - X(a) - w / 2) - Math.abs(cx - X(b) - w / 2)).slice(0, 2); for (const k of ks) if (!done && Math.abs(cx - X(k) - w / 2) < w * .8) done = go(m.s, 't', k); }
    if (!done) render();
  });
  lawn.addEventListener('pointercancel', () => { if (d) d.s.cards.forEach(c => els[c].classList.remove('drag')); d = null; render(); });
  lawn.addEventListener('keydown', e => { const b = e.target.closest('.card'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = +b.dataset.id; S.s.includes(id) ? deal() : auto(id); } });
  Play.keys(k => { if (k === 'd') { deal(); return true; } if (k === 'u') { undo(); return true; } });
  function undo() { if (past.length && !S.won) { const t = S.time; S = JSON.parse(past.pop()); S.time = t; tip = null; sfx('tap'); save(); render(); } }
  Play.on('new', start); Play.on('undo', undo);
  Play.on('hint', () => { tip = hint(); render(); say(tip === null ? 'No moves found' : S.s.includes(tip) ? 'Try drawing a card' : 'Try moving the ' + els[tip].getAttribute('aria-label')); setTimeout(() => { tip = null; render(); }, 1800); });
  Play.on('auto', () => { const step = () => { for (let k = 0; k < 7; k++) { const c = S.t[k].at(-1); if (c !== undefined && okF(c, suit(c))) { go(find(c), 'f', suit(c)); if (!S.won) setTimeout(step, 90); return; } } }; step(); });
  $('draw').addEventListener('change', start);
  setInterval(() => { if (!S.won && !document.hidden && !Play.paused && S.n) { S.time++; stat('time', Play.clock(S.time)); if (S.time % 5 === 0) save(); } }, 1000);
  new ResizeObserver(render).observe(lawn);
  const saved = store.get('game', null); if (saved?.t?.length === 7) { S = saved; render(); } else start();
  window.game = { get s() { return S; }, set s(v) { S = v; render(); }, find, go, deal, hint, auto, suit, rank };
}
