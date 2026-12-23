{
  const { store, sfx, stat } = Play, W = 640, H = 420, BOW = { x: 112, y: 250 }, G = 330, GY = 372;
  const cv = Play.canvas(W, H, 'Owlwood Archery: an owl with a bow aims at a round target'), x = cv.x, p = Play.pen(x);
  let state = 'ready', ang = -.12, pow = .72, pull = null, arrow = null, target, post, score, left, shot, run, wind, fx = [], stuck = [], said, cool = 0;
  const vel = () => 380 + pow * 430, show = () => { stat('score', score); stat('left', left); stat('run', run); Play.best(score); };
  // Each target has its own place and habit. They get smaller, start to move and later hide behind a swinging board.
  function place() {
    const n = shot, far = Math.min(1, n / 14), r = Math.max(23, 46 - n * 1.3), treat = n % 5 === 4;
    target = { x: 400 + Math.random() * 60 + far * 120, r: treat ? 15 : r, treat, base: 130 + Math.random() * 150, amp: n < 3 ? 0 : Math.min(84, 14 + n * 5), rate: 1 + Math.min(1.5, n * .07), t: Math.random() * 6, y: 0 };
    target.amp = Math.min(target.amp, target.base - 76, 326 - target.base - target.r * .4); target.y = target.base; wind = n < 5 ? 0 : Math.round((Math.random() * 2 - 1) * Math.min(6, 1 + n * .3)); post = n > 9 && n % 3 === 0 ? { t: Math.random() * 6 } : null; stuck = [];
  }
  function begin() { Play.hide(); score = 0; left = 8; shot = 0; run = 0; arrow = null; fx = []; said = null; place(); state = 'run'; show(); }
  const word = (s, c, a = target.x, b = target.y - target.r - 16) => { said = { s, c, t: 1.3, a, b }; };
  function shoot() { if (state !== 'run' || arrow || cool > 0) return; const v = vel(); arrow = { x: BOW.x + Math.cos(ang) * 30, y: BOW.y + Math.sin(ang) * 30, a: Math.cos(ang) * v, b: Math.sin(ang) * v, trail: [] }; left--; sfx('move', 1.6); show(); }
  function land(hit) {
    if (hit !== null) {
      const f = Math.abs(hit) / target.r, pts = target.treat ? 25 : f < .2 ? 10 : f < .4 ? 8 : f < .62 ? 6 : f < .82 ? 4 : 2, bull = pts > 9; run = bull ? run + 1 : 0; const got = pts + (bull ? Math.min(20, (run - 1) * 5) : 0); score += got; shot++;
      if (bull) { left = Math.min(15, left + (run % 3 === 0 ? 2 : 1)); sfx('great', 1 + run * .04); word(run > 1 ? `Bullseye x${run}  +${got}` : target.treat ? 'Apple! +25' : 'Bullseye! +10', '#ffe14d'); } else { sfx('good'); word('+' + got, '#fff'); }
      for (let i = 0; i < (bull ? 26 : 9); i++) fx.push({ x: target.x, y: arrow.y, a: Math.random() * 300 - 180, b: -Math.random() * 260, t: .9, c: ['#ffe14d', '#ff7a5a', '#fff', '#8fe6a0'][i % 4] }); stuck = [{ dy: hit, a: Math.atan2(arrow.b, arrow.a) }]; cool = .75;
    } else { run = 0; sfx('bad'); cool = .5; }
    arrow = null; show(); if (!left && state === 'run') { state = 'over'; setTimeout(() => state === 'over' && Play.message(score > 119 ? 'Legend of the wood!' : score > 59 ? 'Sharp shooting!' : 'Quiver empty', `You scored ${score} points and hit ${shot} ${shot === 1 ? 'target' : 'targets'}.`, 'Shoot again', begin), 900); }
  }
  function fly(a, dt) { a.a += wind * 9 * dt; a.b += G * dt; a.x += a.a * dt; a.y += a.b * dt; }
  function tick(dt) {
    if (cool > 0 && (cool -= dt) <= 0 && stuck.length && state === 'run') place(); if (!(cool > 0)) { target.t += dt * target.rate; target.y = target.base + Math.sin(target.t) * target.amp; } if (post) post.t += dt * 1.5;
    if (state === 'run' && !arrow) { const s = dt * (h.fine ? .3 : .75); if (h.up) ang -= s; if (h.down) ang += s; if (h.right) pow += s; if (h.left) pow -= s; ang = Math.max(-1.15, Math.min(.5, ang)); pow = Math.max(.1, Math.min(1, pow)); }
    if (arrow) for (let i = 0; i < 6 && arrow; i++) { const ox = arrow.x, oy = arrow.y; fly(arrow, dt / 6); if (i % 3 === 0) { arrow.trail.push([ox, oy]); if (arrow.trail.length > 12) arrow.trail.shift(); } const by = post && 200 + Math.sin(post.t) * 90; if (post && ox < 316 && arrow.x >= 316 && Math.abs(arrow.y - by) < 34) { word('Blocked', '#ffd0b0', 316, by - 46); land(null); break; } if (ox < target.x && arrow.x >= target.x) { const y = oy + (arrow.y - oy) * (target.x - ox) / (arrow.x - ox); if (Math.abs(y - target.y) <= target.r + 2) { arrow.y = y; land(y - target.y); break; } } if (arrow.y > GY - 4 || arrow.x > W + 30 || arrow.y < -500) land(null); }
  }
  const tree = (a, s, c, d) => { p.p('#5a3a2a', a - 9 * s, GY, a - 6 * s, GY - 170 * s, a + 6 * s, GY - 170 * s, a + 9 * s, GY); p.c(a, GY - 190 * s, 58 * s, d); p.c(a - 34 * s, GY - 160 * s, 42 * s, d); p.c(a + 34 * s, GY - 160 * s, 42 * s, c); p.c(a - 6 * s, GY - 206 * s, 46 * s, c); };
  function owl(t) { p.e(0, 62, 44, 8, '#0003'); p.d('#7a4a2a', 'M-34 20Q-44 62-52 66-26 70-14 54z'); p.e(-16, 60, 11, 6, '#f2a22a'); p.e(12, 60, 11, 6, '#f2a22a'); p.e(0, 14, 36, 46, '#a8683a'); p.e(6, 24, 24, 32, '#f4dcb0'); for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) p.s('#c98a4a', 2.5, `M${-8 + k * 11} ${14 + i * 12}q4 5 8 0`); p.d('#2f7a4a', 'M-34-22Q0-6 36-24L30-8Q0 4-32-8z'); p.d('#a8683a', 'M-36-30Q-44-66-34-78-22-68-12-66H12Q24-68 34-78 44-66 36-30 20-10 0-10T-36-30'); const b = t % 3.4 < .12 ? .15 : 1; for (const k of [-15, 15]) { p.c(k, -40, 17, '#f4dcb0'); p.e(k, -40, 11, 11 * b, '#fff'); if (b === 1) { p.c(k + 3, -39, 6, '#2b1238'); p.c(k + 5, -42, 2, '#fff'); } } p.p('#f2a22a', -6, -34, 6, -34, 0, -22); p.d('#2f7a4a', 'M-34-60Q0-84 34-60L30-54Q0-70-30-54z'); p.d('#e63b23', 'M22-66Q40-96 56-92 44-78 30-60z'); }
  function bow() { const k = pull || h.left || h.right ? pow : .25; p.at(BOW.x, BOW.y, 1, ang, () => { p.s('#7a3a1a', 7, 'M10-54Q46-34 40 0T10 54'); p.s('#d9954a', 2.5, 'M12-50Q43-32 37 0T12 50'); const s = 10 - (arrow ? 0 : k * 30); p.l('#fff6e0', 2, 10, -54, s, 0, 10, 54); if (!arrow && left > 0) dart(s + 46); }); p.at(BOW.x, BOW.y, 1, ang, () => { p.e(32, 0, 9, 11, '#8a5230'); p.e(-6 - k * 22, 2, 9, 9, '#8a5230'); }); }
  function dart(a) { p.l('#8a5a2c', 4, a - 48, 0, a, 0); p.p('#d8dfe8', a, -6, a + 14, 0, a, 6); p.p('#e63b23', a - 50, 0, a - 58, -7, a - 44, -7, a - 36, 0); p.p('#ff8a6a', a - 50, 0, a - 58, 7, a - 44, 7, a - 36, 0); }
  function draw(t) {
    p.sky(W, H, '#ffb27a', '#ffdca0', '#fff3cf'); p.c(500, 92, 44, '#fff8dc'); p.d('#f2b487', 'M0 250Q120 150 240 220T470 190 640 230V420H0z'); p.d('#c98a7a', 'M0 290Q160 220 330 270T640 260V420H0z'); for (const [a, s] of [[34, 1.25], [250, .8], [610, 1.1]]) tree(a, s, '#d9743a', '#b8552a'); p.r(0, GY, W, 60, 0, '#7a9a3a'); p.r(0, GY, W, 9, 0, '#97b84a'); for (let i = 0; i < 22; i++) p.e(i * 31 + 9, GY + 18 + i * 17 % 26, 7, 3, i % 2 ? '#d9743a' : '#ffb84a', i);
    for (let i = 0; i < 9; i++) { const a = ((i * 83 + t * (14 + wind * 12)) % 700 + 700) % 700 - 30, b = (i * 61 + t * 22) % 380; p.e(a, b, 6, 3, ['#d9743a', '#e8a03a', '#c8502a'][i % 3], t + i); }
    p.r(58, 314, 108, 60, 8, '#8a5a34'); p.r(50, 306, 124, 14, 6, '#a8733c'); for (let i = 0; i < 3; i++) p.r(66 + i * 34, 324, 4, 46, 0, '#6b4326');
    if (state !== 'ready' && !arrow && state === 'run' && !(cool > 0)) { const a = { x: BOW.x + Math.cos(ang) * 60, y: BOW.y + Math.sin(ang) * 60, a: Math.cos(ang) * vel(), b: Math.sin(ang) * vel() }; for (let i = 0; i < 9; i++) { for (let j = 0; j < 3; j++) fly(a, .012); x.globalAlpha = 1 - i / 10; p.c(a.x, a.y, 4 - i * .25, '#fff'); } x.globalAlpha = 1; }
    if (post) { const y = 200 + Math.sin(post.t) * 90; p.l('#6b4326', 4, 316, 0, 316, y - 34); p.r(306, y - 34, 20, 68, 5, '#8a5a34'); p.r(309, y - 28, 4, 56, 2, '#b5814a'); }
    const g = target; if (g.treat) { p.l('#6b4326', 3, g.x, 0, g.x, g.y - g.r); p.c(g.x - 5, g.y, g.r - 1, '#e0342a'); p.c(g.x + 5, g.y, g.r - 1, '#e0342a'); p.e(g.x - 8, g.y - 6, 3, 5, '#ff9a8a'); p.e(g.x + 8, g.y - g.r - 3, 8, 4, '#5a9a3a', -.4); } else { p.r(g.x + 5, g.y, 8, GY - g.y, 0, '#7a4a2a'); p.e(g.x + 8, g.y, g.r * .42, g.r + 3, '#a8733c'); [['#fff', 1], ['#2b1238', .82], ['#3a8fd0', .62], ['#e63b23', .4], ['#ffe14d', .2]].forEach(([c, k]) => p.e(g.x, g.y, g.r * k * .4, g.r * k, c)); }
    for (const s of stuck) p.at(g.x, g.y + s.dy, 1, s.a, () => dart(4)); p.at(86, 246, 1, 0, () => owl(t)); if (target) bow();
    if (arrow) { arrow.trail.forEach(([a, b], i) => { x.globalAlpha = i / 24; p.c(a, b, 3, '#fff'); }); x.globalAlpha = 1; p.at(arrow.x, arrow.y, 1, Math.atan2(arrow.b, arrow.a), () => dart(14)); }
    for (const q of fx) { x.globalAlpha = Math.min(1, q.t * 2); p.r(q.x, q.y, 7, 7, 2, q.c); } x.globalAlpha = 1;
    p.r(14, 14, 132, 34, 17, '#2b1238b0'); p.t(wind ? 'Wind ' + Math.abs(wind) : 'No wind', 72, 37, 17, '#fff3df'); if (wind) p.at(128, 31, 1, wind < 0 ? Math.PI : 0, () => p.p('#ffc93c', -8, -7, 6, 0, -8, 7)); p.r(158, 24, 110, 14, 7, '#2b123870'); p.r(158, 24, 110 * pow, 14, 7, pow > .85 ? '#e63b23' : '#ffc93c');
    if (said) { x.globalAlpha = Math.min(1, said.t * 2); p.t(said.s, Math.min(530, said.a), Math.max(74, said.b) - (1.3 - said.t) * 16, 25, said.c, 'center', '#2b1238'); x.globalAlpha = 1; }
  }
  const h = Play.hold({ ...Play.arrows, ' ': 'shoot', Enter: 'shoot', Shift: 'fine' }, [], n => { if (n === 'shoot') shoot(); });
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); if (state !== 'run' || arrow || cool > 0) return; pull = { ...cv.at(e), on: false }; cv.c.setPointerCapture(e.pointerId); });
  cv.c.addEventListener('pointermove', e => { if (!pull) return; const q = cv.at(e), dx = pull.x - q.x, dy = pull.y - q.y, l = Math.hypot(dx, dy); pull.on = l > 14; if (pull.on) { ang = Math.max(-1.15, Math.min(.5, Math.atan2(dy, Math.max(4, dx)))); pow = Math.max(.1, Math.min(1, l / 150)); } });
  cv.c.addEventListener('pointerup', () => { if (pull?.on) shoot(); pull = null; }); cv.c.addEventListener('pointercancel', () => { pull = null; });
  Play.loop((dt, t) => { if (dt && state !== 'ready') tick(dt); fx = fx.filter(q => { q.b += 500 * dt; q.x += q.a * dt; q.y += q.b * dt; return (q.t -= dt) > 0; }); if (said && (said.t -= dt) <= 0) said = null; draw(t); });
  score = 0; left = 8; shot = 0; run = 0; place(); show(); Play.on('new', begin); Play.message('Draw your bow', 'Pull back like a real bow, aim with the dots and let go. A bullseye gives you the arrow back.', 'Start', begin, { ad: false });
  window.game = { get s() { return { state, target, post, arrow, score, left, shot, wind, cool, BOW }; }, set aim([a, b]) { ang = a; pow = b; }, shoot, tick, begin, fly, vel };
}
