{
  const { $, store, sfx, stat } = Play, W = 480, H = 640, CW = 54, CH = 40, OX = (W - CW * 8) / 2, OY = 58, PY = H - 50;
  const cv = Play.canvas(W, H, 'Cookie Crumble: bounce the gumball off the rolling pin'), x = cv.x;
  // 1 plain, 2 iced (two hits), 3 chocolate (three hits), # baking tray (cannot break)
  const MAPS = [['11111111', '12222221', '11111111', '.111111.'], ['1.1.1.1.', '.2.2.2.2', '1.1.1.1.', '.2.2.2.2', '1.1.1.1.'], ['...11...', '..1221..', '.123321.', '12333321', '.122221.', '..1111..'], ['22222222', '#......#', '11111111', '2.2222.2', '11111111'], ['3..11..3', '.3.11.3.', '..3113..', '22222222', '..1111..', '.1.11.1.'], ['1#1111#1', '12222221', '1#2##2#1', '13333331', '11.11.11'], ['33333333', '2.2..2.2', '2222222.', '.2222222', '1.1..1.1', '11111111'], ['.33..33.', '3223322.', '32222223', '.322223.', '..3223..', '...33...']];
  let bricks, balls, pad, pw, lives, level, score, state, drops, bits, wide, slow, combo, extra;
  const base = () => Math.min(470, 300 + level * 14);
  function build() { const m = MAPS[(level - 1) % MAPS.length], up = Math.floor((level - 1) / MAPS.length); bricks = []; m.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') bricks.push({ x: OX + i * CW, y: OY + j * CH, k: c, hp: c === '#' ? Infinity : Math.min(3, +c + up), c: (i + j) % 3 }); })); }
  function serve() { balls = [{ x: pad, y: PY - 18, vx: 0, vy: 0, stuck: true }]; combo = 0; }
  const show = () => { stat('score', score); stat('level', level); stat('lives', lives); Play.best(score); };
  function setup(l, s, n) { level = l; score = s; lives = n; if (l === 1) extra = false; pad = W / 2; pw = 96; wide = slow = 0; drops = []; bits = []; build(); serve(); state = 'run'; Play.hide(); show(); }
  function launch() { if (state !== 'run' || Play.open) return; for (const b of balls) if (b.stuck) { b.stuck = false; const a = -1.57 + (Math.random() - .5) * .7; b.vx = Math.cos(a) * base(); b.vy = Math.sin(a) * base(); sfx('tap'); } }
  function crumb(b, n) { for (let i = 0; i < n; i++) bits.push({ x: b.x + CW / 2, y: b.y + CH / 2, a: Math.random() * 240 - 120, b: -Math.random() * 170, t: .7, c: b.hp > 2 ? '#5a2e18' : '#d99a55' }); }
  function hit(b) {
    if (b.k === '#') { sfx('move', 1.5); return; } b.hp--; b.f = .1; crumb(b, b.hp ? 4 : 12);
    if (b.hp <= 0) { b.gone = true; combo++; score += 10 + Math.min(10, combo - 1) * 2; sfx('good', .9 + Math.min(.8, combo * .05)); if (Math.random() < .16) drops.push({ x: b.x + CW / 2, y: b.y, k: ['wide', 'multi', 'slow', 'life'][Math.random() < .08 ? 3 : Math.floor(Math.random() * 3)] }); } else sfx('drop', 1.4); show();
  }
  function power(k) { sfx('great'); score += 15; if (k === 'wide') wide = 14; if (k === 'slow') slow = 9; if (k === 'life') lives = Math.min(5, lives + 1); if (k === 'multi') { const s = balls.find(b => !b.stuck) || balls[0]; for (const a of [-.45, .45]) if (balls.length < 7) { const v = s.stuck ? base() : Math.hypot(s.vx, s.vy), q = s.stuck ? -1.57 : Math.atan2(s.vy, s.vx); balls.push({ x: s.x, y: s.y, vx: Math.cos(q + a) * v, vy: Math.sin(q + a) * v }); } } show(); }
  function tick(dt) {
    pad = Math.max(pw / 2 + 6, Math.min(W - pw / 2 - 6, pad + key * 560 * dt)); wide -= dt; slow -= dt; pw += ((wide > 0 ? 148 : 96) - pw) * Math.min(1, dt * 9);
    for (const b of balls) {
      if (b.stuck) { b.x = pad; b.y = PY - 18; continue; } const k = slow > 0 ? .66 : 1, n = 6;
      for (let i = 0; i < n; i++) {
        const R = 9; b.x += b.vx * k * dt / n; if (b.x < R) { b.x = R; b.vx = Math.abs(b.vx); } if (b.x > W - R) { b.x = W - R; b.vx = -Math.abs(b.vx); }
        for (const c of bricks) if (!c.gone && b.x + R > c.x + 2 && b.x - R < c.x + CW - 2 && b.y + R > c.y + 2 && b.y - R < c.y + CH - 2) { hit(c); b.vx = (b.x < c.x + CW / 2 ? -1 : 1) * Math.abs(b.vx); b.x += Math.sign(b.vx) * 2; break; }
        b.y += b.vy * k * dt / n; if (b.y < R) { b.y = R; b.vy = Math.abs(b.vy); }
        for (const c of bricks) if (!c.gone && b.x + R > c.x + 2 && b.x - R < c.x + CW - 2 && b.y + R > c.y + 2 && b.y - R < c.y + CH - 2) { hit(c); b.vy = (b.y < c.y + CH / 2 ? -1 : 1) * Math.abs(b.vy); b.y += Math.sign(b.vy) * 2; break; }
        if (b.vy > 0 && b.y + R > PY - 10 && b.y < PY + 8 && Math.abs(b.x - pad) < pw / 2 + R) { const u = Math.max(-1, Math.min(1, (b.x - pad) / (pw / 2))), a = -1.57 + u * 1.05, v = Math.min(560, Math.hypot(b.vx, b.vy) * 1.006); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.y = PY - 10 - R; combo = 0; sfx('move'); }
      }
      const v = Math.hypot(b.vx, b.vy); if (Math.abs(b.vy) < v * .16) { b.vy = (b.vy < 0 ? -1 : 1) * v * .2; }
    }
    bricks = bricks.filter(b => !b.gone); balls = balls.filter(b => b.y < H + 20);
    drops = drops.filter(d => { d.y += 150 * dt; if (d.y > PY - 18 && d.y < PY + 22 && Math.abs(d.x - pad) < pw / 2 + 14) { power(d.k); return false; } return d.y < H + 20; });
    if (!bricks.some(b => b.k !== '#')) { state = 'won'; score += 100; show(); sfx('win'); const l = level; setTimeout(() => state === 'won' && Play.message('Tray cleared!', `Batch ${l} is nothing but crumbs. Your score is ${score}.`, 'Next batch', () => setup(l + 1, score, lives)), 600); }
    else if (!balls.length) { lives--; show(); if (lives) { sfx('bad'); serve(); } else { state = 'over'; sfx('lose'); setTimeout(() => state === 'over' && Play.message('All out of gumballs', `You reached batch ${level} with ${score} points.`, 'Play again', () => setup(1, 0, 3), extra ? {} : { reward: { label: 'one more life', give: () => { extra = true; lives = 1; drops = []; state = 'run'; serve(); show(); } } }), 400); } }
  }
  function cookie(b) {
    x.save(); x.translate(b.x + CW / 2, b.y + CH / 2); if (b.f > 0) x.scale(1.06, .92); const w = CW / 2 - 3, h = CH / 2 - 3;
    if (b.k === '#') { x.fillStyle = '#8d97a6'; x.beginPath(); x.roundRect(-w, -h, 2 * w, 2 * h, 6); x.fill(); x.fillStyle = '#c3ccd8'; x.beginPath(); x.roundRect(-w + 4, -h + 4, 2 * w - 8, 2 * h - 8, 4); x.fill(); x.fillStyle = '#e6ebf2'; x.fillRect(-w + 8, -h + 8, 2 * w - 16, 4); x.restore(); return; }
    const c = b.hp > 2 ? ['#5a2e18', '#7a4328'] : ['#b8702e', '#e0a45c']; x.fillStyle = c[0]; x.beginPath(); x.roundRect(-w, -h + 3, 2 * w, 2 * h, 14); x.fill(); x.fillStyle = c[1]; x.beginPath(); x.roundRect(-w, -h, 2 * w, 2 * h - 2, 14); x.fill();
    if (b.hp === 2) { x.fillStyle = ['#ff8ac2', '#8fd6f0', '#fff3df'][b.c]; x.beginPath(); x.roundRect(-w + 5, -h + 4, 2 * w - 10, 2 * h - 11, 10); x.fill(); x.fillStyle = '#ffffff'; x.globalAlpha = .7; x.beginPath(); x.roundRect(-w + 11, -h + 7, 16, 4, 2); x.fill(); x.globalAlpha = 1; const q = ['#e63b23', '#ffc93c', '#2f9c95']; for (let i = 0; i < 5; i++) { x.fillStyle = q[i % 3]; x.fillRect(-14 + i * 7, (i % 2) * 7 - 3, 5, 3); } }
    else { x.fillStyle = b.hp > 2 ? '#fff3df' : '#5a2e18'; for (const [a, d, r] of [[-12, -5, 4], [2, 2, 4.5], [13, -6, 3.5], [-6, 7, 3], [14, 6, 3]]) { x.beginPath(); x.arc(a, d, r * (b.hp > 2 ? .7 : 1), 0, 7); x.fill(); } } x.restore();
  }
  const ICON = { wide: ['#2f9c95', '↔'], multi: ['#8a5be0', '3'], slow: ['#2f8df0', '½'], life: ['#e63b23', '♥'] };
  function draw() {
    x.fillStyle = '#ffe9d2'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffdcbc'; for (let i = 0; i < 12; i += 2) x.fillRect(i * 40, 0, 40, H); x.fillStyle = '#ff8fb1'; x.fillRect(0, 0, W, 20); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#fff' : '#ff6f98'; x.beginPath(); x.arc(i * 40 + 20, 20, 20, 0, Math.PI); x.fill(); } x.fillStyle = '#c98a52'; x.fillRect(0, H - 22, W, 22); x.fillStyle = '#a86a38'; x.fillRect(0, H - 22, W, 4);
    bricks.forEach(cookie);
    x.fillStyle = '#8a4b22'; x.beginPath(); x.roundRect(pad - pw / 2 - 16, PY - 4, pw + 32, 9, 5); x.fill(); x.fillStyle = '#c47d40'; x.beginPath(); x.roundRect(pad - pw / 2, PY - 11, pw, 23, 9); x.fill(); x.fillStyle = '#e8ab6c'; x.beginPath(); x.roundRect(pad - pw / 2 + 6, PY - 8, pw - 12, 6, 3); x.fill();
    for (const d of drops) { const [c, s] = ICON[d.k]; x.fillStyle = c; x.beginPath(); x.arc(d.x, d.y, 15, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#fff'; x.font = '800 17px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText(s, d.x, d.y + 6); }
    for (const b of balls) { x.fillStyle = slow > 0 ? '#2f8df0' : '#e6315c'; x.beginPath(); x.arc(b.x, b.y, 9, 0, 7); x.fill(); x.fillStyle = '#ffffffb0'; x.beginPath(); x.arc(b.x - 3, b.y - 3, 2.8, 0, 7); x.fill(); }
    for (const b of bits) { x.globalAlpha = Math.min(1, b.t * 2); x.fillStyle = b.c; x.fillRect(b.x, b.y, 5, 5); } x.globalAlpha = 1;
    if (state === 'run' && balls.every(b => b.stuck)) { x.fillStyle = '#4b2410'; x.font = '26px "Bagel Fat One",sans-serif'; x.textAlign = 'center'; x.fillText('Tap or press space to serve', W / 2, H - 150); }
  }
  let key = 0;
  Play.loop(dt => { if (state === 'run' && !Play.open) tick(dt); for (const b of bricks) b.f -= dt; bits = bits.filter(b => { b.b += 700 * dt; b.x += b.a * dt; b.y += b.b * dt; return (b.t -= dt) > 0; }); draw(); });
  cv.c.addEventListener('pointerdown', e => { cv.c.setPointerCapture(e.pointerId); pad = cv.at(e).x; if (e.pointerType === 'mouse') launch(); }); cv.c.addEventListener('pointermove', e => { pad = cv.at(e).x; }); cv.c.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') launch(); });
  Play.keys(k => { if (k === 'ArrowLeft' || k === 'a') { key = -1; return true; } if (k === 'ArrowRight' || k === 'd') { key = 1; return true; } if (k === ' ' || k === 'ArrowUp') { launch(); return true; } });
  addEventListener('keyup', e => { if (/Arrow(Left|Right)|^[ad]$/i.test(e.key)) key = 0; }); addEventListener('blur', () => { key = 0; });
  Play.on('new', () => setup(1, 0, 3)); setup(1, 0, 3);
  window.game = { get s() { return { bricks, balls, score, level, lives, state, pad, drops }; }, set pad(v) { pad = v; }, launch, tick, setup };
}
