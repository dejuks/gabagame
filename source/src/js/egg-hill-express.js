{
  const { store, sfx, stat } = Play, W = 640, H = 440, R = 19, BASE = 86, GAP = 420;
  const cv = Play.canvas(W, H, 'Egg Hill Express: a small truck on steep hills'), x = cv.x, p = Play.pen(x);
  let A, B, C, spin, eggs, fuel, score, state = 'ready', far, bits, cans, stop, cam, seed, air, hurt, said, loose;
  const mark = d => Math.floor(d / 10), hill = d => { const k = Math.min(1.35, .3 + d / 9000), s = seed; return 300 - k * (62 * Math.sin(d / 170 + s) + 31 * Math.sin(d / 93 + s * 2) * Math.min(1, d / 2600) + 74 * Math.sin(d / 390 + s * 3)) * Math.min(1, Math.max(0, (d - 260) / 500)) * flat(d); };
  const flat = d => { const n = Math.round(d / (GAP * 10)) * GAP * 10, q = Math.abs(d - n); return n < 1 ? 1 : Math.min(1, Math.max(0, (q - 130) / 260)); };
  const node = (a, b) => ({ x: a, y: b, ox: a, oy: b, g: 0 });
  function setup() { seed = Math.random() * 6; const y = hill(150) - R; A = node(150, y); B = node(150 + BASE, y); C = node(150 + BASE / 2, y - 58); spin = 0; eggs = 6; fuel = 100; score = 0; far = 0; bits = []; loose = []; cans = []; for (let i = 1; i < 110; i++) cans.push({ x: 700 + i * 700 + Math.sin(i * 9) * 200, k: i % 3 ? 'coin' : 'can' }); stop = 1; cam = 0; air = 0; hurt = 0; said = null; show(); }
  const show = () => { stat('score', score + mark(far)); stat('eggs', eggs); Play.best(score + mark(far)); };
  function begin() { Play.hide(); setup(); state = 'run'; }
  function end(why) { if (state !== 'run') return; state = 'over'; sfx('lose'); const m = mark(far); setTimeout(() => state === 'over' && Play.message(why, `You drove ${m} meters and made ${stop - 1} ${stop === 2 ? 'delivery' : 'deliveries'}. Score ${score + m}.`, 'Drive again', begin), 900); }
  const h = Play.hold({ ArrowRight: 'gas', d: 'gas', ArrowUp: 'gas', w: 'gas', ' ': 'gas', ArrowLeft: 'brake', a: 'brake', ArrowDown: 'brake', s: 'brake' }, [['brake', 'Brake', 'Brake'], ['gas', 'Gas', 'Gas']]);
  const say = (s, c = '#fff') => { said = { s, c, t: 1.8 }; };
  function drop(n) { if (hurt > 0 || !eggs) return; eggs--; hurt = 1; sfx('bad'); loose.push({ x: C.x, y: C.y, a: -60, b: -230, r: 0 }); say('Egg down!', '#ffc93c'); show(); if (!eggs) end('No eggs left'); }
  function sub(dt) {
    for (const n of [A, B, C]) { const vx = (n.x - n.ox) * .9994, vy = (n.y - n.oy) * .9994; n.ox = n.x; n.oy = n.y; n.x += vx; n.y += vy + 1150 * dt * dt; n.g -= dt; }
    const go = state === 'run' ? (h.gas && fuel > 0 ? 1 : 0) - (h.brake ? 1 : 0) : 0; spin += (go * 30 - spin) * dt * 3;
    if (go && A.g <= 0 && B.g <= 0) { const dx = B.x - A.x, dy = B.y - A.y, k = go * 300 * dt * dt / BASE; A.x += dy * k; A.y -= dx * k * -1; B.x -= dy * k; B.y -= dx * k; }
    for (let i = 0; i < 5; i++) for (const [a, b, d, s] of [[A, B, BASE, 1], [A, C, 72, .5], [B, C, 72, .5]]) { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, k = (l - d) / l * .5 * s; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; }
    for (const n of [A, B]) {
      const y = hill(n.x), sl = (hill(n.x + 2) - hill(n.x - 2)) / 4, nx = sl / Math.hypot(sl, 1), ny = -1 / Math.hypot(sl, 1), pen = R - (y - n.y) * -ny; if (pen < 0) continue; const vx = n.x - n.ox, vy = n.y - n.oy, hit = -(vx * nx + vy * ny) / dt; if (hit > 215 && n.g < -.12) drop(); if (hit > 120 && n.g < -.1) { sfx('drop', .7); for (let i = 0; i < 6; i++) bits.push({ x: n.x, y: y, a: Math.random() * 160 - 80, b: -Math.random() * 90, t: .5 }); }
      n.x += nx * pen; n.y += ny * pen; const tx = -ny, ty = nx, vt = (n.x - n.ox) * tx + (n.y - n.oy) * ty, lim = 410 * dt, want = go > 0 ? lim : go < 0 ? -lim * .45 : vt * .997, acc = (go ? 1250 : 0) * dt * dt, nv = go ? vt + Math.max(-acc * 1.5, Math.min(acc, want - vt)) : want; n.ox = n.x - tx * nv; n.oy = n.y - ty * nv; n.g = .06;
    }
    if (C.y > hill(C.x) - 12) { const y = hill(C.x) - 12; C.y = y; C.ox += (C.x - C.ox) * .2; if (state === 'run' && (B.y - A.y) ** 2 < 1e9 && C.y > (A.y + B.y) / 2 - 24) end('Upside down'); }
    for (const n of [A, C]) if (n.x < 30) { n.x = 30; n.ox = 30; }
  }
  function tick(dt) {
    for (let i = 0; i < 8; i++) sub(dt / 8); hurt -= dt; const m = (A.x + B.x) / 2; if (state !== 'run') return; const f0 = mark(far); if (m - 190 > far) far = m - 190; if (mark(far) !== f0) show();
    fuel -= dt * (h.gas ? 5 : 1.8); if (fuel <= 0) { fuel = 0; if (Math.abs(A.x - A.ox) * 8 / dt < 14) return end('Out of fuel'); } const flying = A.g <= 0 && B.g <= 0; if (flying) air += dt; else { if (air > .7) { const b = Math.round(air * 20); score += b; say('Air time +' + b, '#8fe6e0'); sfx('good', 1.3); show(); } air = 0; }
    for (const c of cans) if (!c.got && Math.abs(c.x - m) < 56 && Math.abs(hill(c.x) - 40 - (A.y + B.y) / 2) < 74) { c.got = true; if (c.k === 'can') { fuel = Math.min(100, fuel + 45); say('Fuel!', '#ff9a6a'); sfx('great'); } else { score += 15; say('+15', '#ffe14d'); sfx('good'); } show(); }
    if (m > stop * GAP * 10) { const b = eggs * 25; score += b; stop++; say(`Delivered! +${b}`, '#ffe14d'); eggs = 6; fuel = Math.min(100, fuel + 60); sfx('win'); show(); }
  }
  function egg(a, b, r = 0) { p.at(a, b, 1, r, () => { p.e(0, 0, 8, 10.5, '#fff6e6'); p.e(-2, -3, 2.6, 4, '#ffffff'); p.e(3, 3, 1.6, 1.6, '#e8c9a0'); }); }
  function truck(t) {
    const a = Math.atan2(B.y - A.y, B.x - A.x), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; p.at(mx, my, 1, a, () => {
      const q = Math.sin(t * 30) * (h.gas ? 1 : .3); x.translate(0, q); p.r(-68, -22, 136, 14, 6, '#8a2a1a'); p.r(-70, -46, 82, 28, 6, '#b5702e'); p.r(-70, -46, 82, 7, 3, '#d9954a'); p.r(-70, -30, 82, 4, 0, '#8a4f1a');
      for (let i = 0; i < eggs; i++) egg(-60 + i * 12.6, -51 - (i % 2 ? 4 : 0) + Math.sin(t * 20 + i) * (h.gas ? 1.2 : 0), (i - 3) * .06);
      p.d('#e8412e', 'M14-18V-66Q14-74 22-74H46Q54-74 58-64L64-42Q76-40 76-28V-14H14z'); p.d('#bff0f4', 'M24-46V-62Q24-66 28-66H43Q48-66 50-60L55-46z'); p.r(68, -34, 9, 9, 4, '#ffe48a'); p.r(14, -16, 64, 5, 2, '#fff3df');
      p.c(38, -52, 9, '#ffc93c'); p.c(41, -54, 1.8, '#2b1238'); p.p('#f28a24', 46, -54, 53, -51, 46, -49); p.p('#e63b23', 32, -60, 36, -66, 39, -60, 43, -65, 44, -59);
    });
    for (const n of [A, B]) p.at(n.x, n.y, 1, (n.x) / R, () => { p.c(0, 0, R, '#2b2433'); p.c(0, 0, 10, '#d8d3e6'); for (let i = 0; i < 5; i++) p.c(Math.cos(i * 1.257) * 6, Math.sin(i * 1.257) * 6, 1.8, '#6b6480'); });
  }
  function draw(t) {
    const m = (A.x + B.x) / 2, spd = (A.x - A.ox) * 480; cam += (m - 215 + Math.max(-40, Math.min(70, spd * .18)) - cam) * .12; const cy = Math.min(0, (hill(m) - 300) * .55) + Math.max(0, (hill(m) - 330) * .7);
    p.sky(W, H, '#7fd0ee', '#d6f3e4', '#fff3c4'); p.c(520, 84, 40, '#fff6d8'); for (let i = 0; i < 5; i++) { const a = ((i * 190 - cam * .06) % 950 + 950) % 950 - 130, b = 54 + i * 37 % 90; p.c(a, b, 18, '#fff'); p.c(a + 24, b - 9, 24, '#fff'); p.c(a + 50, b, 18, '#fff'); p.r(a, b, 50, 18, 0, '#fff'); }
    for (const [k, y, hh, w, c] of [[.12, 300, 90, 130, '#a9d8b0'], [.3, 330, 70, 84, '#7cc07a']]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 12) x.lineTo(a, y - cy * k - hh * (.5 + .5 * Math.sin((a + cam * k) / w))); x.lineTo(W, H); x.fill(); }
    x.save(); x.translate(-cam, -cy); const path = o => { x.beginPath(); x.moveTo(cam - 10, cy + H + 10); for (let a = cam - 10; a <= cam + W + 10; a += 7) x.lineTo(a, hill(a) + o); x.lineTo(cam + W + 10, cy + H + 10); };
    for (let i = Math.floor(cam / 170); i < (cam + W) / 170 + 1; i++) { const a = i * 170 + 60, y = hill(a); if (i % 3 === 0) { p.r(a - 5, y - 46, 10, 50, 2, '#8a5a2c'); p.c(a, y - 62, 26, '#4d9a48'); p.c(a - 14, y - 50, 18, '#5cab52'); p.c(a + 14, y - 52, 18, '#438a40'); } else if (i % 3 === 1) for (const q of [-16, 0, 16]) { p.l('#3f8a40', 3, a + q, hill(a + q), a + q, hill(a + q) - 20); p.c(a + q, hill(a + q) - 23, 6, ['#ff6a8a', '#fff', '#ffc93c'][Math.abs(i + q) % 3]); } }
    for (let n = Math.max(1, stop - 1); n <= stop; n++) { const a = n * GAP * 10, y = hill(a); p.r(a - 40, y - 82, 100, 86, 4, '#fff3df'); p.p('#e63b23', a - 52, y - 78, a + 10, y - 126, a + 72, y - 78); p.r(a - 6, y - 44, 32, 48, 4, '#8a4f1a'); p.r(a - 32, y - 62, 20, 18, 3, '#8fd6f0'); p.r(a + 32, y - 62, 20, 18, 3, '#8fd6f0'); egg(a + 10, y - 94); p.l('#5a3214', 5, a + 96, y, a + 96, y - 90); p.p(n < stop ? '#6fb23a' : '#ffc93c', a + 96, y - 92, a + 134, y - 78, a + 96, y - 64); }
    path(0); x.fillStyle = '#6fb23a'; x.fill(); path(13); x.fillStyle = '#a8683a'; x.fill(); path(46); x.fillStyle = '#8f5530'; x.fill();
    for (const c of cans) if (!c.got && c.x > cam - 40 && c.x < cam + W + 40) { const y = hill(c.x) - 40 + Math.sin(t * 4 + c.x) * 4; if (c.k === 'can') { p.r(c.x - 14, y - 16, 28, 34, 5, '#e63b23'); p.r(c.x - 6, y - 23, 14, 9, 3, '#a82413'); p.t('F', c.x, y + 9, 20, '#fff3df'); } else { p.c(c.x, y, 14, '#e09a10'); p.c(c.x, y - 1, 12, '#ffd23c'); p.d('#fff3a6', `M${c.x - 6} ${y - 5}l4-3 1 10-4 1z`); } }
    truck(t); for (const e of loose) egg(e.x, e.y, e.r); for (const b of bits) { x.globalAlpha = b.t * 1.6; p.c(b.x, b.y, 5, '#d9b48a'); } x.globalAlpha = 1; x.restore();
    p.r(16, 16, 176, 30, 12, '#2b1238c0'); p.r(24, 24, 160, 14, 7, '#ffffff2c'); p.r(24, 24, 160 * fuel / 100, 14, 7, fuel < 25 ? '#ff5a4d' : '#ffb01f'); p.t('Fuel', 104, 36, 13, '#fff'); const left = Math.max(0, mark(stop * GAP * 10 - m)); p.r(W - 176, 16, 160, 30, 12, '#2b1238c0'); p.t('Next stall ' + left + ' m', W - 96, 37, 16, '#fff3df');
    if (said) { x.globalAlpha = Math.min(1, said.t * 2); p.t(said.s, W / 2, 130 - (1.8 - said.t) * 16, 36, said.c, 'center', '#2b1238'); x.globalAlpha = 1; }
  }
  setup();
  Play.loop((dt, t) => { if (state !== 'ready' && dt) tick(dt); if (said && (said.t -= dt) <= 0) said = null; loose = loose.filter(e => { e.b += 900 * dt; e.x += e.a * dt; e.y += e.b * dt; e.r += dt * 7; return e.y < hill(e.x) + 200; }); bits = bits.filter(b => { b.x += b.a * dt; b.y += b.b * dt; return (b.t -= dt) > 0; }); draw(t); });
  Play.on('new', begin); Play.message('Load the eggs!', 'Hold gas to climb and brake to steady the truck. Hard landings break eggs.', 'Start', begin, { ad: false });
  window.game = { get s() { return { A, B, C, eggs, fuel, score, state, far, stop }; }, h, tick, begin, hill };
}
