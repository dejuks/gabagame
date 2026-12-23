{
  const { $, store, sfx, stat } = Play, R = 20, W = 480, H = 680, RH = R * 1.732, SX = W / 2, SY = H - 56, MAXR = 16;
  const cv = Play.canvas(W, H, 'Bubble Lagoon: aim bubbles at the cluster above'), x = cv.x;
  const COL = [['#ff5a4d', '#ffb3a8', '#b32318'], ['#ffc928', '#fff0a8', '#c48a00'], ['#3fae5a', '#b0eaba', '#1d6e34'], ['#8a5be0', '#d4bfff', '#5630a0'], ['#2f8df0', '#b5dcff', '#1459a8'], ['#ff8ac2', '#ffd9ec', '#c44a86']];
  let grid, par, level, score, shot, cur, next, angle = -Math.PI / 2, fall, pops, miss, state, aiming = false, undoSwap, extra;
  const cols = r => (r + par) % 2 ? 11 : 12, px = (r, c) => R + c * 2 * R + ((r + par) % 2 ? R : 0), py = r => R + r * RH;
  const colours = () => { const s = new Set(grid.flat().filter(v => v !== null)); return [...s]; };
  const pick = () => { const c = colours(); return c.length ? c[Math.floor(Math.random() * c.length)] : 0; };
  const kinds = () => Math.min(6, 3 + level), allowed = () => Math.max(3, 6 - Math.floor(level / 3));
  function newRow(r) { const a = []; for (let c = 0; c < cols(r); c++) a.push(c && Math.random() < .42 ? a[c - 1] : Math.floor(Math.random() * kinds())); return a; }
  function setup(l, s) {
    level = l; score = s; if (l === 1) extra = false; par = 0; grid = []; const n = Math.min(9, 4 + l); for (let r = 0; r < n; r++) grid.push(newRow(r));
    fall = []; pops = []; shot = null; miss = 0; cur = pick(); next = pick(); state = 'play'; Play.hide(); show();
  }
  const show = () => { stat('score', score); stat('level', level); stat('best', Play.best(score)); store.set('level', level); };
  const near = (r, c) => { const o = (r + par) % 2; return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]].filter(([a, b]) => a >= 0 && b >= 0 && b < cols(a)); };
  const get = (r, c) => grid[r]?.[c] ?? null;
  function group(r, c, same) { const v = get(r, c), seen = new Set([r + ',' + c]), q = [[r, c]]; for (const [a, b] of q) for (const [d, e] of near(a, b)) { const k = d + ',' + e; if (!seen.has(k) && get(d, e) !== null && (!same || get(d, e) === v)) { seen.add(k); q.push([d, e]); } } return q; }
  function land(bx, by, col) {
    let bestD = 1e9, at = null;
    for (let r = Math.max(0, Math.round((by - R) / RH) - 1); r <= Math.round((by - R) / RH) + 1; r++) for (let c = 0; c < cols(r); c++) { if (get(r, c) !== null || r && !near(r, c).some(([a, b]) => get(a, b) !== null)) continue; const d = Math.hypot(px(r, c) - bx, py(r) - by); if (d < bestD) { bestD = d; at = [r, c]; } }
    if (!at) return; const [r, c] = at; while (grid.length <= r) grid.push(Array(cols(grid.length)).fill(null)); grid[r][c] = col;
    const g = group(r, c, true);
    if (g.length > 2) {
      g.forEach(([a, b], i) => { pops.push({ x: px(a, b), y: py(a), c: grid[a][b], t: -i * .025 }); grid[a][b] = null; });
      const held = new Set(); for (let k = 0; k < (grid[0]?.length || 0); k++) if (get(0, k) !== null && !held.has('0,' + k)) group(0, k).forEach(p => held.add(p.join()));
      let f = 0; grid.forEach((row, a) => row.forEach((v, b) => { if (v !== null && !held.has(a + ',' + b)) { fall.push({ x: px(a, b), y: py(a), c: v, vx: Math.random() * 100 - 50, vy: -60 }); row[b] = null; f++; } }));
      score += g.length * 10 + f * 20; sfx(f > 2 ? 'great' : 'good', 1 + Math.min(.6, g.length * .04));
    } else { sfx('drop'); if (++miss >= allowed()) { miss = 0; par ^= 1; grid.unshift(null); grid[0] = newRow(0); } }
    while (grid.length && grid.at(-1).every(v => v === null)) grid.pop();
    if (!grid.length) { state = 'won'; score += 200; sfx('win'); setTimeout(() => state === 'won' && Play.message('Lagoon cleared!', `Level ${level} done. Your score is ${score}.`, 'Level ' + (level + 1), () => setup(level + 1, score)), 700); }
    else if (grid.length > MAXR) { state = 'lost'; sfx('lose'); Play.message('The lagoon is full', `You reached level ${level} with ${score} points.`, 'Play again', () => setup(1, 0), extra ? {} : { reward: { label: 'clear four rows', give: () => { extra = true; grid = grid.slice(0, -4); miss = 0; cur = pick(); next = pick(); state = 'play'; show(); } } }); }
    else { const c = colours(); if (!c.includes(cur)) cur = pick(); if (!c.includes(next)) next = pick(); }
    show();
  }
  function fire() { if (state !== 'play' || shot || Play.open) return; shot = { x: SX, y: SY, vx: Math.cos(angle) * 980, vy: Math.sin(angle) * 980, c: cur }; cur = next; next = pick(); sfx('tap'); }
  const hit = (a, b) => b <= R || grid.some((row, r) => Math.abs(py(r) - b) < 2 * R && row.some((v, c) => v !== null && Math.hypot(px(r, c) - a, py(r) - b) < R * 1.76));
  function aim(p) { const a = Math.atan2(p.y - SY, p.x - SX); angle = Math.max(-Math.PI + .16, Math.min(-.16, a > Math.PI / 2 ? -Math.PI : a > 0 ? 0 : a)); }
  // Each bubble carries its own mark, so the colours are never the only clue.
  const sprites = COL.map(([b, h, d], i) => {
    const c = document.createElement('canvas'); c.width = c.height = 120; const q = c.getContext('2d'); q.scale(3, 3); q.translate(20, 20);
    const g = q.createRadialGradient(-6, -7, 1, 0, 0, 20); g.addColorStop(0, h); g.addColorStop(.45, b); g.addColorStop(1, d); q.fillStyle = g; q.beginPath(); q.arc(0, 0, 19.2, 0, 7); q.fill();
    q.strokeStyle = q.fillStyle = '#ffffffc0'; q.lineWidth = 2.4; q.lineJoin = q.lineCap = 'round'; q.beginPath();
    if (i === 0) for (let k = 0; k < 10; k++) { const r = k % 2 ? 3.5 : 8; q.lineTo(Math.cos(k * .628 - 1.57) * r, Math.sin(k * .628 - 1.57) * r); }
    if (i === 1) q.arc(0, 0, 6.5, 0, 7); if (i === 2) { q.moveTo(0, -7); q.lineTo(7, 6); q.lineTo(-7, 6); q.closePath(); } if (i === 3) q.roundRect(-6, -6, 12, 12, 2);
    if (i === 4) for (const y of [-4, 3]) { q.moveTo(-8, y); q.quadraticCurveTo(-4, y - 6, 0, y); q.quadraticCurveTo(4, y + 6, 8, y); } if (i === 5) { q.moveTo(-6, -6); q.lineTo(6, 6); q.moveTo(6, -6); q.lineTo(-6, 6); }
    i === 0 ? q.fill() : q.stroke(); q.fillStyle = '#ffffffb0'; q.beginPath(); q.ellipse(-8, -11, 5, 2.6, -.6, 0, 7); q.fill(); return c;
  });
  const bub = (a, b, c, s = 1) => x.drawImage(sprites[c], a - R * s, b - R * s, 2 * R * s, 2 * R * s);
  function draw(t) {
    let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a5c78'); g.addColorStop(.75, '#0e8f98'); g.addColorStop(1, '#36c2b4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffffff10'; for (let i = 0; i < 4; i++) { const a = i * 130 + Math.sin(t * .3 + i) * 20; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + 60, 0); x.lineTo(a + 10, H); x.lineTo(a - 90, H); x.fill(); }
    const ly = py(MAXR - 1) + R + 4; x.strokeStyle = '#ffffff80'; x.lineWidth = 2; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(0, ly); x.lineTo(W, ly); x.stroke(); x.setLineDash([]);
    x.fillStyle = '#f3d694'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, H - 24); x.quadraticCurveTo(120, H - 50, 240, H - 22); x.quadraticCurveTo(360, H - 4, W, H - 34); x.lineTo(W, H); x.fill();
    grid.forEach((row, r) => row.forEach((c, i) => c !== null && bub(px(r, i), py(r), c)));
    if (state === 'play' && !shot) { let a = SX, b = SY, vx = Math.cos(angle) * 6, vy = Math.sin(angle) * 6; x.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { a += vx; b += vy; if (a < R || a > W - R) { vx = -vx; a += vx; } if (hit(a, b)) break; if (i % 4 === 3) { x.globalAlpha = Math.max(.15, .9 - i / 150); x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); } } x.globalAlpha = 1; }
    x.save(); x.translate(SX, SY); x.fillStyle = '#ff8f5c'; x.beginPath(); x.ellipse(0, 20, 46, 20, 0, Math.PI, 0); x.lineTo(46, 40); x.lineTo(-46, 40); x.fill(); x.fillStyle = '#ffd0b0'; x.beginPath(); x.ellipse(0, 6, 31, 28, 0, 0, 7); x.fill(); x.restore();
    if (state !== 'lost') bub(SX, SY, cur); bub(SX + 82, SY + 22, next, .74); x.fillStyle = '#5a3a08'; x.font = '600 15px Figtree,sans-serif'; x.textAlign = 'left'; x.fillText('Next', SX + 104, SY + 28);
    x.textAlign = 'right'; x.fillText('New row in', SX - 104, SY + 28); for (let i = 0; i < allowed() - miss; i++) { x.beginPath(); x.arc(SX - 92 + (i % 3) * 13, SY + 17 + Math.floor(i / 3) * 13, 4.5, 0, 7); x.fill(); }
    if (shot) bub(shot.x, shot.y, shot.c); for (const f of fall) bub(f.x, f.y, f.c);
    for (const p of pops) if (p.t < 0) bub(p.x, p.y, p.c); else { x.globalAlpha = 1 - p.t / .25; bub(p.x, p.y, p.c, 1 + p.t * 2.4); x.globalAlpha = 1; }
  }
  Play.loop((dt, t) => {
    if (shot) for (let i = 0; i < 6 && shot; i++) { shot.x += shot.vx * dt / 6; shot.y += shot.vy * dt / 6; if (shot.x < R) { shot.x = R; shot.vx *= -1; } if (shot.x > W - R) { shot.x = W - R; shot.vx *= -1; } if (hit(shot.x, shot.y)) { const s = shot; shot = null; land(s.x, s.y, s.c); } }
    fall = fall.filter(f => { f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; return f.y < H + 30; }); pops = pops.filter(p => (p.t += dt) < .25);
    if (turn) { angle = Math.max(-Math.PI + .16, Math.min(-.16, angle + turn * dt * 1.4)); } draw(t);
  });
  let turn = 0;
  const swap = () => { if (!shot && state === 'play') { [cur, next] = [next, cur]; sfx('move'); } };
  cv.c.addEventListener('pointerdown', e => { const p = cv.at(e); if (Play.open) return; if (p.y > SY - 22 && Math.abs(p.x - SX) < 150) { swap(); return; } aiming = true; aim(p); cv.c.setPointerCapture(e.pointerId); });
  cv.c.addEventListener('pointermove', e => { if (aiming || e.pointerType === 'mouse') { const p = cv.at(e); if (p.y < SY) aim(p); } });
  cv.c.addEventListener('pointerup', () => { if (aiming) { aiming = false; fire(); } }); cv.c.addEventListener('pointercancel', () => { aiming = false; });
  Play.keys(k => { if (k === 'ArrowLeft') { turn = -1; return true; } if (k === 'ArrowRight') { turn = 1; return true; } if (k === ' ' || k === 'ArrowUp') { fire(); return true; } if (k === 's') { swap(); return true; } });
  addEventListener('keyup', e => { if (/Arrow(Left|Right)/.test(e.key)) turn = 0; }); addEventListener('blur', () => { turn = 0; });
  Play.on('new', () => setup(1, 0)); Play.on('swap', swap); setup(1, 0);
  window.game = { get s() { return { grid, score, level, state, cur, next, shot }; }, aim, fire, px, py, set angle(a) { angle = a; }, SX, SY };
}
