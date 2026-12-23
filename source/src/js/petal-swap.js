{
  const { $, store, sfx, stat, say } = Play, N = 8, C = 60, M = 10, W = N * C + 2 * M;
  const cv = Play.canvas(W, W, 'Petal Swap board of flowers, 8 by 8'), x = cv.x;
  const F = [['#ff5a6e', '#ffd23c', 5], ['#ffffff', '#ffb01f', 9], ['#8a5be0', '#ffe14d', 4], ['#ffb01f', '#8a3f0c', 12], ['#3f9ae8', '#fff', 6], ['#ff8ad0', '#c2307c', 3]];
  // Each flower has its own number of petals and its own shape, so color is never the only clue.
  const sprites = F.map(([a, b, n], i) => {
    const c = document.createElement('canvas'); c.width = c.height = 168; const q = c.getContext('2d'); q.scale(2.8, 2.8); q.translate(30, 30);
    const petals = (r, w, l, col, off = 0) => { q.fillStyle = col; for (let k = 0; k < n; k++) { q.save(); q.rotate(k * 6.283 / n + off); q.beginPath(); if (i === 2) { q.moveTo(0, 0); q.quadraticCurveTo(w, -l * .5, 0, -l); q.quadraticCurveTo(-w, -l * .5, 0, 0); } else if (i === 5) { q.moveTo(0, 0); q.bezierCurveTo(w * 1.7, -l * .3, w * 1.2, -l * 1.15, 0, -l * .82); q.bezierCurveTo(-w * 1.2, -l * 1.15, -w * 1.7, -l * .3, 0, 0); } else q.ellipse(0, -r, w, l, 0, 0, 7); q.fill(); q.restore(); } };
    const dark = ['#c22a44', '#cfc4e6', '#5a30a8', '#d97f0a', '#1f64b0', '#d0519f'][i], g = [[13, 8.5, 11], [15, 4.6, 9], [0, 15, 25], [16, 4, 8], [13, 7, 10.5], [0, 12, 27]][i];
    q.save(); q.translate(0, 2); petals(...g, dark); q.restore(); petals(...g, a); if (i === 2) { petals(0, 7, 16, '#b796f5'); } q.fillStyle = b; q.beginPath(); q.arc(0, 0, i === 3 ? 10.5 : i === 1 ? 8 : 6.5, 0, 7); q.fill(); q.fillStyle = '#ffffff70'; q.beginPath(); q.arc(-2, -2, 2.4, 0, 7); q.fill(); return c;
  });
  let G, level, score, goal, moves, sel, phase, drag, fx, tip, timer, combo, cursor = null, extra;
  const at = (c, r) => c >= 0 && r >= 0 && c < N && r < N ? G[r * N + c] : null, kinds = () => level < 3 ? 5 : 6;
  const piece = (k, c, r) => ({ k, x: c, y: r, s: 1, sp: '' });
  function runs(g = G) {
    const out = []; for (const v of [0, 1]) for (let a = 0; a < N; a++) for (let b = 0; b < N;) { const id = q => v ? q * N + a : a * N + q, k = g[id(b)]?.k; let e = b + 1; while (e < N && k !== undefined && g[id(e)]?.k === k) e++; if (e - b > 2) out.push({ k, v, cells: Array.from({ length: e - b }, (_, i) => id(b + i)) }); b = e; } return out;
  }
  const swapIn = (g, i, j) => { [g[i], g[j]] = [g[j], g[i]]; };
  function findMove() { const ok = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [a, b] of [[1, 0], [0, 1]]) { const p = c + a, q = r + b; if (p >= N || q >= N) continue; const i = r * N + c, j = q * N + p; if (G[i].sp === 'sun' || G[j].sp === 'sun') { ok.push([i, j, 9]); continue; } swapIn(G, i, j); const m = runs(); swapIn(G, i, j); if (m.length) ok.push([i, j, Math.max(...m.map(t => t.cells.length))]); } return ok.sort((a, b) => b[2] - a[2])[0] || null; }
  function fill() { do { G = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { let k; do k = Math.floor(Math.random() * kinds()); while (c > 1 && G[r * N + c - 1].k === k && G[r * N + c - 2].k === k || r > 1 && G[(r - 1) * N + c].k === k && G[(r - 2) * N + c].k === k); G.push(piece(k, c, r)); } } while (!findMove()); G.forEach(p => { p.y -= 9; }); }
  const show = () => { stat('score', score); stat('goal', goal); stat('moves', moves); $('new').textContent = 'Restart level ' + level; };
  function open(l) { level = l; store.set('level', l); score = 0; extra = false; goal = Math.min(3000, 1000 + l * 150); moves = 22; sel = null; drag = null; fx = []; tip = null; combo = 0; phase = 'fall'; fill(); Play.hide(); show(); }
  function attempt(i, j) {
    if (phase !== 'idle' || Play.open) return; const a = G[i], b = G[j]; sel = null; tip = null; swapIn(G, i, j); phase = 'swap'; combo = 0; moves--; sfx('move');
    if (a.sp === 'sun' || b.sp === 'sun') { const s = a.sp === 'sun' ? a : b, o = s === a ? b : a; timer = { t: .18, f: () => { const kill = new Set(G.map((p, q) => p === s || o.sp === 'sun' || p.k === o.k ? q : -1).filter(q => q >= 0)); burst(kill); } }; show(); return; }
    if (!runs().length) { timer = { t: .18, f: () => { swapIn(G, i, j); moves++; sfx('bad'); show(); phase = 'fall'; } }; show(); return; }
    timer = { t: .18, f: () => resolve([i, j]) }; show();
  }
  function resolve(from = []) {
    const R = runs(); if (!R.length) return settle(); const kill = new Set(), make = [];
    for (const r of R) { r.cells.forEach(c => kill.add(c)); if (r.cells.length > 3) { const c = r.cells.find(q => from.includes(q)) ?? r.cells[1]; make.push([c, r.cells.length > 4 ? 'sun' : r.v ? 'col' : 'row', r.k]); } }
    for (const a of R) for (const b of R) if (a.v < b.v && a.k === b.k) { const c = a.cells.find(q => b.cells.includes(q)); if (c !== undefined && !make.some(m => m[0] === c)) make.push([c, 'cross', a.k]); }
    burst(kill, make);
  }
  function burst(kill, make = []) {
    const q = [...kill]; for (const i of q) { const p = G[i], r = Math.floor(i / N), c = i % N; if (!p?.sp || p.sp === 'sun') continue; for (let k = 0; k < N; k++) { if (p.sp !== 'col' && !kill.has(r * N + k)) { kill.add(r * N + k); q.push(r * N + k); } if (p.sp !== 'row' && !kill.has(k * N + c)) { kill.add(k * N + c); q.push(k * N + c); } } fx.push({ line: p.sp, c, r, t: 0 }); }
    combo++; const gain = kill.size * 10 * combo; score += gain; const cs = [...kill].map(i => [i % N, Math.floor(i / N)]); fx.push({ s: '+' + gain + (combo > 1 ? '  ×' + combo : ''), x: cs.reduce((a, b) => a + b[0], 0) / cs.length, y: cs.reduce((a, b) => a + b[1], 0) / cs.length, t: 0 });
    for (const i of kill) { const p = G[i]; for (let k = 0; k < 4; k++) fx.push({ p: 1, x: p.x, y: p.y, a: Math.random() * 6 - 3, b: -Math.random() * 4, c: p.sp === 'sun' ? '#ffc93c' : F[p.k][0], t: 0 }); G[i] = null; }
    for (const [i, sp, k] of make) { G[i] = piece(k, i % N, Math.floor(i / N)); G[i].sp = sp; if (sp === 'sun') G[i].k = 90 + i; G[i].s = .3; }
    sfx(combo > 1 || make.length ? 'great' : 'good', 1 + Math.min(.6, combo * .1)); show(); phase = 'pop'; timer = { t: .16, f: collapse };
  }
  function collapse() { for (let c = 0; c < N; c++) { let w = N - 1; for (let r = N - 1; r >= 0; r--) { const p = G[r * N + c]; if (p) { G[r * N + c] = null; G[w-- * N + c] = p; } } for (let k = 0; w >= 0; w--, k++) G[w * N + c] = piece(Math.floor(Math.random() * kinds()), c, -1 - k); } phase = 'fall'; }
  function settle() {
    if (score >= goal) { phase = 'over'; const l = level; sfx('win'); if (l + 1 > store.get('level', 1)) store.set('level', l + 1); setTimeout(() => phase === 'over' && Play.message('In full bloom!', `Level ${l} done with ${moves} ${moves === 1 ? 'move' : 'moves'} to spare.`, 'Next level', () => open(l + 1)), 450); return; }
    if (moves <= 0) { phase = 'over'; sfx('lose'); setTimeout(() => phase === 'over' && Play.message('Out of moves', `You reached ${score} of ${goal} points.`, 'Try again', () => open(level), extra ? {} : { reward: { label: 'five more moves', give: () => { extra = true; moves = 5; phase = 'fall'; show(); } } }), 450); return; }
    phase = 'idle'; if (!findMove()) { say('No moves left, reshuffling'); fx.push({ s: 'Fresh flowers', x: 3.5, y: 3.5, t: 0 }); fill(); phase = 'fall'; }
  }
  function tick(dt) {
    if (timer && (timer.t -= dt) <= 0) { const f = timer.f; timer = null; f(); } let moving = false;
    G.forEach((p, i) => { if (!p) return; const c = i % N, r = Math.floor(i / N); if (phase === 'fall') { p.v = (p.v || 0) + 55 * dt; if (p.y < r) { p.y = Math.min(r, p.y + p.v * dt); moving = true; } else { p.y = r; p.v = 0; } p.x += (c - p.x) * Math.min(1, dt * 20); } else { p.x += (c - p.x) * Math.min(1, dt * 20); p.y += (r - p.y) * Math.min(1, dt * 20); } p.s += (1 - p.s) * Math.min(1, dt * 12); });
    if (phase === 'fall' && !moving) { phase = 'check'; resolve(); }
  }
  const pos = p => [M + (p.x + .5) * C, M + (p.y + .5) * C];
  function draw(t) {
    x.fillStyle = '#4a2f86'; x.beginPath(); x.roundRect(0, 0, W, W, 22); x.fill(); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { x.fillStyle = (r + c) % 2 ? '#5b3da0' : '#6546ad'; x.beginPath(); x.roundRect(M + c * C + 2, M + r * C + 2, C - 4, C - 4, 12); x.fill(); }
    x.save(); x.beginPath(); x.rect(M, M, N * C, N * C); x.clip();
    G.forEach((p, i) => {
      if (!p) return; const [a, b] = pos(p), on = i === sel || tip?.includes(i); if (on) { x.fillStyle = '#ffe14d80'; x.beginPath(); x.roundRect(M + (i % N) * C + 2, M + Math.floor(i / N) * C + 2, C - 4, C - 4, 12); x.fill(); }
      x.save(); x.translate(a, b); const s = p.s * (on ? 1.06 + Math.sin(t * 8) * .06 : 1); x.scale(s, s);
      if (p.sp === 'sun') { x.rotate(t); x.fillStyle = '#ffc93c'; for (let k = 0; k < 12; k++) { x.rotate(.5236); x.beginPath(); x.moveTo(-5, -14); x.lineTo(0, -28); x.lineTo(5, -14); x.fill(); } x.rotate(-t); x.fillStyle = '#fff3a6'; x.beginPath(); x.arc(0, 0, 16, 0, 7); x.fill(); F.forEach((f, k) => { x.fillStyle = f[0]; x.beginPath(); x.arc(Math.cos(k * 1.047) * 9, Math.sin(k * 1.047) * 9, 4, 0, 7); x.fill(); }); }
      else { if (p.sp) { x.fillStyle = '#fff'; x.globalAlpha = .55 + .3 * Math.sin(t * 5); if (p.sp !== 'col') x.fillRect(-28, -5, 56, 10); if (p.sp !== 'row') x.fillRect(-5, -28, 10, 56); x.globalAlpha = 1; } x.drawImage(sprites[p.k], -29, -29, 58, 58); if (p.sp) { x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); if (p.sp !== 'col') { x.moveTo(-22, -5); x.lineTo(-28, 0); x.lineTo(-22, 5); x.moveTo(22, -5); x.lineTo(28, 0); x.lineTo(22, 5); } if (p.sp !== 'row') { x.moveTo(-5, -22); x.lineTo(0, -28); x.lineTo(5, -22); x.moveTo(-5, 22); x.lineTo(0, 28); x.lineTo(5, 22); } x.stroke(); } } x.restore();
    });
    for (const f of fx) { if (f.line) { x.globalAlpha = 1 - f.t / .4; x.fillStyle = '#fff'; const h = 26 * (1 - f.t / .4); if (f.line !== 'col') x.fillRect(M, M + (f.r + .5) * C - h / 2, N * C, h); if (f.line !== 'row') x.fillRect(M + (f.c + .5) * C - h / 2, M, h, N * C); } else if (f.p) { x.globalAlpha = 1 - f.t / .6; x.fillStyle = f.c; x.beginPath(); x.ellipse(M + (f.x + .5 + f.a * f.t) * C, M + (f.y + .5 + f.b * f.t + 9 * f.t * f.t) * C, 6, 4, f.t * 9 + f.a, 0, 7); x.fill(); } } x.globalAlpha = 1; x.restore();
    if (cursor !== null) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.roundRect(M + (cursor % N) * C + 2, M + Math.floor(cursor / N) * C + 2, C - 4, C - 4, 12); x.stroke(); }
    x.font = '30px "Bagel Fat One",sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; for (const f of fx) if (f.s) { x.globalAlpha = Math.min(1, 2 - f.t * 2.2); const a = Math.max(80, Math.min(W - 80, M + (f.x + .5) * C)), b = M + (f.y + .6) * C - f.t * 34; x.lineWidth = 7; x.strokeStyle = '#2e1360'; x.fillStyle = '#ffe14d'; x.strokeText(f.s, a, b); x.fillText(f.s, a, b); } x.globalAlpha = 1;
  }
  Play.loop((dt, t) => { if (dt) tick(dt); fx = fx.filter(f => (f.t += dt) < (f.s ? .9 : f.line ? .4 : .6)); draw(t); });
  const cell = e => { const p = cv.at(e), c = Math.floor((p.x - M) / C), r = Math.floor((p.y - M) / C); return c >= 0 && r >= 0 && c < N && r < N ? r * N + c : null; }, next = (a, b) => Math.abs(a % N - b % N) + Math.abs(Math.floor(a / N) - Math.floor(b / N)) === 1;
  cv.c.addEventListener('pointerdown', e => { if (phase !== 'idle' || Play.open) return; cursor = null; const i = cell(e); if (i === null) return; if (sel !== null && next(sel, i)) return attempt(sel, i); sel = sel === i ? null : i; drag = i; sfx('tap'); cv.c.setPointerCapture(e.pointerId); });
  cv.c.addEventListener('pointermove', e => { if (drag === null || phase !== 'idle') return; const i = cell(e); if (i !== null && i !== drag) { const d = drag, dc = i % N - d % N, dr = Math.floor(i / N) - Math.floor(d / N); drag = null; attempt(d, Math.abs(dc) >= Math.abs(dr) ? d + Math.sign(dc) : d + Math.sign(dr) * N); } });
  for (const n of ['pointerup', 'pointercancel']) cv.c.addEventListener(n, () => { drag = null; });
  Play.keys(k => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[k]; if (d) { const c = cursor ?? 27, n = c + d, ok = n >= 0 && n < N * N && (Math.abs(d) === N || Math.floor(n / N) === Math.floor(c / N)); if (sel !== null && cursor === sel) { if (ok) attempt(sel, n); } if (ok) cursor = n; return true; } if (k === ' ' || k === 'Enter') { if (cursor !== null) sel = sel === cursor ? null : cursor; return true; } });
  Play.on('new', () => open(level)); Play.on('first', () => open(1)); Play.on('hint', () => { if (phase !== 'idle') return; tip = findMove()?.slice(0, 2) || null; });
  open(store.get('level', 1));
  window.game = { get s() { return { G, score, goal, moves, phase, level }; }, attempt, findMove, tick, open, runs };
}
