{
  const { store, sfx, stat } = Play, W = 440, H = 640, CY = 486;
  const cv = Play.canvas(W, H, 'Otter Canoe Canyon: an otter paddling down a river'), x = cv.x, p = Play.pen(x);
  let state = 'ready', me, dist, speed, things, next, falls, hearts, fish, score, seed, safe, fx = [], said, wake = [], jump, chain;
  const mid = d => { const k = Math.min(1, d / 1500); return W / 2 + (Math.sin(d / 310 + seed) * 58 + Math.sin(d / 137 + seed * 2) * 24) * k; }, half = d => 150 - Math.min(44, d / 420) + Math.sin(d / 230 + seed) * 16;
  const show = () => { stat('score', score + Math.floor(dist / 10)); stat('hearts', hearts); stat('fish', fish); Play.best(score + Math.floor(dist / 10)); };
  function setup() { seed = Math.random() * 6; me = { x: W / 2, vx: 0, a: 0 }; dist = 0; speed = 150; things = []; next = 520; falls = 3200; hearts = 3; fish = 0; score = 0; safe = 0; jump = 0; chain = 0; fx = []; wake = []; said = null; while (next < 900) spawn(); show(); }
  function begin() { Play.hide(); setup(); state = 'run'; }
  const word = (s, c = '#fff') => { said = { s, c, t: 1.1 }; };
  // Things are placed by distance along the river. Every row keeps a gap that is wide enough for the canoe.
  function spawn() {
    const d = next, c = mid(d), w = half(d) - 26, r = Math.random(), hard = Math.min(1, d / 13000), at = (u, k, o = {}) => things.push({ d: d + (o.dy || 0), x: c + u * w, k, r: 22, ph: Math.random() * 6, ...o });
    if (d > falls - 260 && d < falls + 200) { if (d < falls) { const u = Math.random() * 1.1 - .55; things.push({ d: falls, k: 'falls', x: mid(falls) + u * (half(falls) - 40), gap: 66 - hard * 14 }); for (let i = 1; i < 4; i++) things.push({ d: falls + 90 + i * 46, x: mid(falls) + u * (half(falls) - 40), k: 'fish', r: 16, ph: i }); next = falls + 330; falls += 3000 + Math.random() * 900; } else next = falls + 200; return; }
    if (r < .3) { const g = Math.random() * 1.4 - .7, n = 3 + (hard > .4); for (let i = 0; i < n; i++) { const u = -1 + 2 * (i + .5) / n; if (Math.abs(u - g) * w > 52) at(u, 'rock', { r: 21 + Math.random() * 8 }); } at(g, 'fish', { r: 16 }); }
    else if (r < .52) { const u = Math.random() * 1.6 - .8; for (let i = 0; i < 5; i++) at(u + Math.sin(i * .8) * .3, 'fish', { dy: i * 42, r: 16 }); next += 130; }
    else if (r < .7) at(0, 'log', { sway: .55 + hard * .3, sp: .9 + hard * .9, r: 17, w: 44 + hard * 12 });
    else if (r < .84) { at(Math.random() < .5 ? -.55 : .55, 'swirl', { r: 58 }); at(Math.random() - .5, 'fish', { r: 16, dy: 90 }); }
    else { const s = Math.random() < .5 ? -1 : 1; at(s * .75, 'rock', { r: 30 }); at(s * -.1, 'rock', { r: 22, dy: 120 }); at(s * .4, d > 1800 && Math.random() < .3 ? 'duck' : 'fish', { r: 17, dy: 60 }); }
    next += 235 - hard * 50 + Math.random() * 60;
  }
  function hurt(why) { if (safe > 0) return; hearts--; safe = 2; chain = 0; speed = Math.max(130, speed * .7); sfx('bad'); word(why, '#ff9a8a'); splash(me.x, CY, 16); show(); if (hearts < 1) { state = 'over'; sfx('lose'); setTimeout(() => state === 'over' && Play.message('Swamped!', `You paddled ${Math.floor(dist / 10)} meters and caught ${fish} fish. Score ${score + Math.floor(dist / 10)}.`, 'Paddle again', begin), 1000); } }
  const splash = (a, b, n) => { for (let i = 0; i < n; i++) fx.push({ x: a, y: b, a: Math.random() * 260 - 130, b: Math.random() * 200 - 160, t: .6, c: i % 3 ? '#fff' : '#bff0f8' }); };
  function tick(dt) {
    if (state !== 'run') return; const m = Math.floor(dist / 10); speed += (142 + Math.min(210, dist / 85) - speed) * dt * .8; dist += speed * dt; safe -= dt; jump = Math.max(0, jump - dt); if (Math.floor(dist / 10) !== m) show();
    let go = (h.right ? 1 : 0) - (h.left ? 1 : 0); if (aim !== null && !go) go = Math.max(-1, Math.min(1, (aim - me.x) / 30)); me.vx += (go * 270 - me.vx) * dt * 5.500; me.x += me.vx * dt; me.a += (me.vx / 270 * .5 - me.a) * dt * 8;
    const c = mid(dist), w = half(dist) - 20; if (Math.abs(me.x - c) > w) { const s = Math.sign(me.x - c); me.x = c + s * w; me.vx = -s * 120; if (safe <= 0) hurt('Mind the bank!'); }
    while (next < dist + 760) spawn(); for (const q of things) {
      const y = CY - (q.d - dist); if (q.k === 'log') q.x = mid(q.d) + Math.sin(q.ph + dist * .004 * q.sp) * q.sway * (half(q.d) - 40); if (q.gone) continue; const dx = q.x - me.x, dy = y - CY;
      if (q.k === 'falls') { if (q.d < dist + 6) { q.gone = true; if (Math.abs(dx) < q.gap - 8) { score += 30; jump = .75; word('Down the slide! +30', '#ffe14d'); sfx('great'); splash(me.x, CY - 20, 20); show(); } else hurt('Rough drop!'); } continue; }
      if (q.k === 'swirl') { const d = Math.hypot(dx, dy); if (d < 88 && jump <= 0) { me.x += dx / (d || 1) * (88 - d) * 1.7 * dt; if (d < 22) { q.gone = true; hurt('Whirlpool!'); } } continue; }
      const near = q.k === 'log' ? Math.abs(dx) < q.w + 13 && Math.abs(dy) < 34 : Math.abs(dx) < q.r + 14 && Math.abs(dy) < q.r + 24; if (!near) continue;
      if (q.k === 'fish') { q.gone = true; fish++; chain++; const n = 5 + Math.min(15, Math.floor(chain / 5) * 5); score += n; sfx('good', 1 + chain % 10 * .05); splash(q.x, y, 5); if (chain % 5 === 0) word(`${chain} fish in a row`, '#ffe14d'); show(); } else if (q.k === 'duck') { q.gone = true; if (hearts < 5) hearts++; word('Lucky duck! +1 heart', '#ffe14d'); sfx('great'); show(); } else if (jump <= 0 && safe <= 0) { hurt(q.k === 'log' ? 'Log!' : 'Rock!'); me.vx = -Math.sign(dx || 1) * 190; }
    }
    for (const q of things) if (q.k === 'fish' && !q.gone && CY - (q.d - dist) > H - 90 && !q.miss) { q.miss = true; chain = 0; } things = things.filter(q => q.d > dist - 200 && !(q.gone && q.k !== 'falls')); wake.push([me.x, dist]); if (wake.length > 26) wake.shift();
  }
  function otter(t) { p.d('#8a4a22', 'M0-58Q22-34 22 4T0 56Q-22 34-22 4T0-58'); p.d('#d98a4a', 'M0-50Q17-30 17 4T0 47Q-17 32-17 4T0-50'); p.r(-16, -14, 32, 5, 2, '#8a4a22'); p.r(-15, 24, 30, 5, 2, '#8a4a22'); const s = Math.sin(t * 6), k = s > 0 ? 1 : -1; p.at(0, 0, 1, s * .5, () => { p.r(-38, -2, 76, 4, 2, '#ffe3a0'); p.e(-40, 0, 9, 6, '#e63b23'); p.e(40, 0, 9, 6, '#e63b23'); }); p.e(0, 12, 13, 17, '#7a4a2c'); p.r(-12, 4, 24, 16, 6, '#ffb01f'); p.c(0, -5, 13, '#8a5a38'); p.c(-10, -11, 4, '#8a5a38'); p.c(10, -11, 4, '#8a5a38'); p.e(0, -11, 8, 6, '#e8c8a0'); p.e(0, -15, 3, 2, '#2b1238'); p.c(-5, -6, 1.800, '#2b1238'); p.c(5, -6, 1.800, '#2b1238'); p.c(-13 * k, 3, 4, '#7a4a2c'); }
  function thing(q, y, t) {
    if (q.k === 'rock') { p.e(q.x, y + 6, q.r + 7, q.r * .8 + 5, '#ffffff70'); p.e(q.x, y + 2, q.r, q.r * .85, '#5f5a78'); p.e(q.x - 3, y - 4, q.r * .8, q.r * .6, '#8a84a8'); p.e(q.x - 7, y - 8, q.r * .3, q.r * .2, '#b8b2d0'); }
    if (q.k === 'log') { p.r(q.x - q.w - 4, y - 14, q.w * 2 + 8, 34, 16, '#ffffff60'); p.r(q.x - q.w, y - 15, q.w * 2, 28, 14, '#7a4a26'); p.r(q.x - q.w + 6, y - 11, q.w * 2 - 16, 5, 2, '#a8703c'); p.r(q.x - q.w + 14, y + 1, q.w * 1.3, 4, 2, '#5a3418'); p.e(q.x + q.w - 8, y - 1, 9, 13, '#e0b070'); p.e(q.x + q.w - 8, y - 1, 5, 7, '#b5803a'); }
    if (q.k === 'swirl') p.at(q.x, y, 1, t * 3, () => { p.c(0, 0, 56, '#1a7a9a60'); for (let i = 0; i < 3; i++) p.at(0, 0, 1, i * 2.09, () => p.s('#ffffffb0', 4, 'M8 0Q10 24-14 30T-44-10')); p.c(0, 0, 11, '#0e4a66'); });
    if (q.k === 'fish') { const s = Math.sin(t * 5 + q.ph); p.e(q.x, y + 10, 16, 5, '#ffffff50'); p.at(q.x, y + s * 3, 1, s * .2, () => { p.p('#ff7a2a', -11, 0, -21, -8, -21, 8); p.e(0, 0, 14, 9, '#ff9a3c'); p.e(2, 3, 9, 4, '#ffd08a'); p.c(8, -2, 2, '#2b1238'); }); }
    if (q.k === 'duck') { const s = Math.sin(t * 4); p.at(q.x, y + s * 2, 1.200, 0, () => { p.e(0, 6, 18, 5, '#ffffff70'); p.d('#ffe14d', 'M-18-2Q-14 10 2 10T18-4Q8 0 2-6L-10-4z'); p.c(8, -10, 9, '#ffe14d'); p.p('#ff8a1f', 15, -11, 25, -8, 15, -5); p.c(10, -12, 1.900, '#2b1238'); p.d('#e63b23', 'M-7-16q-5-6-9-1 0 5 9 10 9-5 9-10-4-5-9 1z'); }); }
    if (q.k === 'falls') { const c = mid(q.d), w = half(q.d) + 14; p.r(c - w, y - 8, w * 2, 50, 0, '#eafcff'); for (let i = 0; i < 22; i++) p.r(c - w + i * w / 11, y - 8 + (i * 17 + t * 90) % 24, 6, 26, 3, '#a8e4f2'); for (let i = 0; i < 9; i++) { const a = c - w + (i + .5) * w * 2 / 9; if (Math.abs(a - q.x) > q.gap) p.e(a, y - 6, 20, 13, i % 2 ? '#5f5a78' : '#7a7496'); } p.r(q.x - q.gap + 8, y - 12, q.gap * 2 - 16, 56, 8, '#3ab4d8'); for (let i = 0; i < 3; i++) { const z = y - 46 - i * 24 + (t * 40) % 24; p.p('#ffe14d', q.x - 18, z - 12, q.x, z, q.x + 18, z - 12, q.x + 18, z - 3, q.x, z + 9, q.x - 18, z - 3); } }
  }
  function draw(t) {
    p.r(0, 0, W, H, 0, '#d98a52'); for (let i = 0; i < 40; i++) { const a = i * 83 % W, b = ((i * 67 + dist) % 700 + 700) % 700 - 30; p.e(a, b, 24, 9, i % 2 ? '#c8743c' : '#e8a068', .2); }
    const edge = (o, c) => { x.fillStyle = c; x.beginPath(); for (let y = -10; y <= H + 10; y += 14) { const d = dist + CY - y; x.lineTo(mid(d) - half(d) - o - Math.sin(d / 23) * 3, y); } for (let y = H + 10; y >= -10; y -= 14) { const d = dist + CY - y; x.lineTo(mid(d) + half(d) + o + Math.sin(d / 19) * 3, y); } x.fill(); }; edge(30, '#8a4a28'); edge(17, '#6fae4a'); edge(7, '#f2d79a'); edge(0, '#e8fbff'); edge(-5, '#2ba6cc');
    for (let i = 0; i < 26; i++) { const b = ((i * 61 + dist * 1.15) % 720 + 720) % 720 - 40, d = dist + CY - b, a = mid(d) + ((i * 73 % 100) / 50 - 1) * (half(d) - 34); p.l('#ffffff60', 3, a, b, a + Math.sin(i) * 3, b + 24); }
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, b = ((i * 97 + dist) % 860 + 860) % 860 - 90, d = dist + CY - b, a = mid(d) + s * (half(d) + 40); p.e(a + 4, b + 12, 28, 10, '#0002'); p.p('#2a7a4a', a - 27, b + 10, a, b - 46, a + 27, b + 10); p.p('#3a9a5a', a - 21, b - 10, a, b - 62, a + 21, b - 10); }
    for (const q of things) if (q.k === 'swirl' || q.k === 'falls') thing(q, CY - (q.d - dist), t); wake.forEach(([a, d], i) => { x.globalAlpha = i / 60; p.c(a, CY + 34 + dist - d, 18 - i * .5, '#fff'); }); x.globalAlpha = 1; for (const q of things) if (!q.gone && q.k !== 'swirl' && q.k !== 'falls') thing(q, CY - (q.d - dist), t);
    const j = Math.sin(jump / .75 * 3.14); if (jump) p.e(me.x + 6, CY + 24, 20, 44, '#0003'); if (safe <= 0 || Math.sin(t * 30) > -.3 || state === 'over') p.at(me.x, CY - j * 26, 1 + j * .22, me.a + (state === 'over' ? t * 3 : 0), () => otter(t)); for (const q of fx) { x.globalAlpha = Math.min(1, q.t * 2); p.c(q.x, q.y, 5, q.c); } x.globalAlpha = 1;
    if (said) { x.globalAlpha = Math.min(1, said.t * 2.5); p.t(said.s, W / 2, 250, 31, said.c, 'center', '#123a52'); x.globalAlpha = 1; }
  }
  let aim = null; const h = Play.hold({ ArrowLeft: 'left', ArrowRight: 'right', a: 'left', d: 'right', ArrowUp: 'still', ArrowDown: 'still', ' ': 'still' });
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); aim = cv.at(e).x; cv.c.setPointerCapture(e.pointerId); }); cv.c.addEventListener('pointermove', e => { if (aim !== null || e.pointerType === 'mouse') aim = cv.at(e).x; }); for (const n of ['pointerup', 'pointercancel']) cv.c.addEventListener(n, e => { if (e.pointerType !== 'mouse') aim = null; }); addEventListener('keydown', () => { aim = null; });
  Play.loop((dt, t) => { if (dt) tick(dt); fx = fx.filter(q => { q.b += 420 * dt; q.x += q.a * dt; q.y += q.b * dt; return (q.t -= dt) > 0; }); if (said && (said.t -= dt) <= 0) said = null; draw(t); });
  setup(); Play.on('new', begin); Play.message('Into the canyon', 'Steer with the arrow keys or your finger. Catch fish, dodge rocks and aim for the yellow arrows at waterfalls.', 'Start', begin, { ad: false });
  window.game = { get s() { return { state, me, dist, speed, things, hearts, fish, score, jump }; }, h, mid, half, tick, begin, set aim(v) { aim = v; }, CY };
}
