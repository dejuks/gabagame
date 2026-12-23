{
  const { $, store, sfx, stat } = Play, N = 20, C = 25, W = N * C;
  const cv = Play.canvas(W, W, 'Neon Serpent playing field'), x = cv.x;
  const DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  let body, old, dir, queue, food, star, starT, score, eaten, state = 'ready', acc, sparks = [];
  $('walls').value = store.get('walls', 'solid');
  const solid = () => $('walls').value === 'solid';
  const free = () => { let p; do p = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; while (body.some(b => b[0] === p[0] && b[1] === p[1]) || (food && p[0] === food[0] && p[1] === food[1])); return p; };
  function reset() {
    body = [[9, 10], [8, 10], [7, 10], [6, 10]]; old = body.map(b => [...b]); dir = 'right'; queue = []; food = null; food = [14, 10]; star = null; starT = 0; score = 0; eaten = 0; acc = 0; sparks = [];
    stat('score', 0); stat('length', body.length); showBest();
  }
  const bk = () => 'best-' + $('walls').value;
  const showBest = () => { const b = Math.max(score, store.get(bk(), 0)); store.set(bk(), b); stat('best', b); };
  function begin() { Play.hide(); reset(); state = 'run'; $('pause').textContent = 'Pause'; }
  const speed = () => Math.min(15, 6.5 + eaten * .16);
  function turn(d) {
    if (state === 'ready' && !Play.open) begin();
    if (state !== 'run') return;
    const last = queue.at(-1) || dir, a = DIR[last], b = DIR[d];
    if (a[0] + b[0] === 0 && a[1] + b[1] === 0 || last === d || queue.length > 1) return;
    queue.push(d);
  }
  function burst(p, c) { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 120; sparks.push({ x: (p[0] + .5) * C, y: (p[1] + .5) * C, a: Math.cos(a) * v, b: Math.sin(a) * v, t: .5, c }); } }
  function step() {
    dir = queue.shift() || dir; const d = DIR[dir]; let h = [body[0][0] + d[0], body[0][1] + d[1]];
    const out = h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N;
    if (out && !solid()) h = [(h[0] + N) % N, (h[1] + N) % N];
    if (out && solid() || body.slice(0, -1).some(b => b[0] === h[0] && b[1] === h[1])) return end();
    old = body.map(b => [...b]); body.unshift(h);
    if (h[0] === food[0] && h[1] === food[1]) {
      old.push([...old.at(-1)]); eaten++; score += 10; sfx('good', 1 + (eaten % 8) * .06); burst(h, '#ff4fa3'); food = free();
      if (eaten % 5 === 0) { star = free(); starT = 6; }
    } else body.pop();
    if (star && h[0] === star[0] && h[1] === star[1]) { score += 20 + Math.ceil(starT) * 5; burst(h, '#ffe14d'); star = null; sfx('great'); }
    stat('score', score); stat('length', body.length); showBest();
  }
  function end() { state = 'over'; sfx('lose'); burst(body[0], '#b6ff3c'); setTimeout(() => state === 'over' && Play.message('Tangled up', `You scored ${score} with a serpent ${body.length} squares long.`, 'Play again', begin), 600); }
  function pause(f) { if (state === 'run' && f !== false) { state = 'pause'; $('pause').textContent = 'Resume'; Play.message('Paused', 'Take your time.', 'Resume', () => pause(false), { ad: false }); } else if (state === 'pause') { Play.hide(); state = 'run'; $('pause').textContent = 'Pause'; } }
  const P = (p, q, t) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1 ? q : [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  function path(pts) { x.beginPath(); let l = null; for (const p of pts) { const a = (p[0] + .5) * C, b = (p[1] + .5) * C; !l || Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) > 1.6 ? (x.moveTo(a, b), x.lineTo(a + .01, b)) : x.lineTo(a, b); l = p; } }
  function draw(t) {
    x.fillStyle = '#12041f'; x.fillRect(0, 0, W, W);
    x.strokeStyle = '#2f1149'; x.lineWidth = 1; x.beginPath(); for (let i = 1; i < N; i++) { x.moveTo(i * C, 0); x.lineTo(i * C, W); x.moveTo(0, i * C); x.lineTo(W, i * C); } x.stroke();
    x.lineWidth = 6; x.strokeStyle = solid() ? '#ff4fa3' : '#5b2a86'; x.setLineDash(solid() ? [] : [12, 14]); x.beginPath(); x.roundRect(3, 3, W - 6, W - 6, 20); x.stroke(); x.setLineDash([]);
    const glow = (p, r, c) => { const a = (p[0] + .5) * C, b = (p[1] + .5) * C, g = x.createRadialGradient(a, b, 0, a, b, r * 2.8); g.addColorStop(0, c); g.addColorStop(1, c + '00'); x.globalAlpha = .55; x.fillStyle = g; x.fillRect(a - r * 3, b - r * 3, r * 6, r * 6); x.globalAlpha = 1; return [a, b]; };
    let [a, b] = glow(food, 9 + Math.sin(t * 5), '#ff4fa3'); x.fillStyle = '#ff4fa3'; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); x.fillStyle = '#ffc4e0'; x.beginPath(); x.arc(a - 3, b - 3, 2.6, 0, 7); x.fill();
    if (star) { [a, b] = glow(star, 11, '#ffe14d'); x.fillStyle = '#ffe14d'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 11, q = i * .628 - 1.57 + t; x.lineTo(a + Math.cos(q) * r, b + Math.sin(q) * r); } x.fill(); x.strokeStyle = '#ffe14d'; x.lineWidth = 2; x.beginPath(); x.arc(a, b, 15, -1.57, -1.57 + 6.28 * starT / 6); x.stroke(); }
    const k = state === 'run' ? Math.min(1, acc * speed()) : 1, pts = [P(old[0], body[0], k), ...body.slice(1), P(old.at(-1), body.at(-1), k)];
    if (k < 1 && Math.abs(pts[0][0] - body[1][0]) + Math.abs(pts[0][1] - body[1][1]) < .02) pts.shift();
    x.lineCap = x.lineJoin = 'round'; const dead = state === 'over';
    for (const [w, c] of [[34, '#7dff3c1c'], [26, '#7dff3c30'], [17, dead ? '#6d7a62' : '#8dff3a'], [6, dead ? '#9aa58f' : '#e6ffc4']]) { path(pts); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }
    const h = pts[0], d = DIR[dir], hx = (h[0] + .5) * C, hy = (h[1] + .5) * C; x.fillStyle = dead ? '#6d7a62' : '#8dff3a'; x.beginPath(); x.arc(hx, hy, 11.5, 0, 7); x.fill();
    for (const s of [-1, 1]) { const ex = hx + d[0] * 3 - d[1] * 5 * s, ey = hy + d[1] * 3 + d[0] * 5 * s; x.fillStyle = '#fff'; x.beginPath(); x.arc(ex, ey, 4, 0, 7); x.fill(); x.fillStyle = '#12041f'; x.beginPath(); x.arc(ex + d[0] * 1.5, ey + d[1] * 1.5, 2.1, 0, 7); x.fill(); }
    for (const s of sparks) { x.globalAlpha = s.t * 2; x.fillStyle = s.c; x.fillRect(s.x - 2, s.y - 2, 4, 4); } x.globalAlpha = 1;
  }
  reset();
  Play.loop((dt, t) => {
    if (state === 'run') { acc += dt; if (star && (starT -= dt) <= 0) star = null; const iv = 1 / speed(); if (acc >= iv) { acc -= iv; step(); } }
    sparks = sparks.filter(s => { s.x += s.a * dt; s.y += s.b * dt; return (s.t -= dt) > 0; }); draw(t);
  });
  Play.keys(k => { if (k === 'p' || k === ' ') { state === 'ready' ? begin() : pause(); return true; } const d = Play.arrows[k]; if (d) { turn(d); return true; } });
  Play.swipe(cv.c, d => { turn(d); });
  const pad = document.createElement('div'); pad.className = 'pad';
  pad.innerHTML = [['left', 'M15 5 7 12l8 7z'], ['up', 'M5 15l7-8 7 8z'], ['down', 'M5 9l7 8 7-8z'], ['right', 'M9 5l8 7-8 7z']].map(([d, p]) => `<button type="button" data-d="${d}" aria-label="Turn ${d}"><svg viewBox="0 0 24 24" width="30" fill="currentColor"><path d="${p}"/></svg></button>`).join('');
  const css = document.createElement('style'); css.textContent = '.pad{display:none;gap:8px;margin-top:10px}.pad button{flex:1;height:58px;border:0;border-radius:14px;background:#4a1f6e;color:#b6ff3c;display:grid;place-items:center;touch-action:none}@media(pointer:coarse){.pad{display:flex}}'; document.head.append(css);
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b) turn(b.dataset.d); }); $('stage').after(pad); pad.style.width = '100%';
  Play.on('new', begin); Play.on('pause', () => pause());
  $('walls').addEventListener('change', () => { store.set('walls', $('walls').value); $('walls').blur(); state = 'ready'; reset(); ready(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'run') pause(); });
  const ready = () => Play.message('Ready?', 'Swipe or use the arrow keys to steer. Eat the pink lights and avoid your own tail.', 'Start', begin, { ad: false });
  ready();
  window.game = { get s() { return { body, food, score, state, dir }; }, turn, begin };
}
