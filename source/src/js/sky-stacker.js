{
  const { $, store, sfx, stat } = Play, W = 440, H = 640, FH = 36, BASE = 170;
  const cv = Play.canvas(W, H, 'Sky Stacker tower'), x = cv.x;
  const SKY = [[0, '#ff9e6d', '#ffe0a3'], [14, '#f0668a', '#ffb27d'], [28, '#6b3fa0', '#f0668a'], [45, '#1d1b52', '#5a3a94'], [70, '#07071f', '#1d1b52'], [999, '#07071f', '#12103a']];
  const PAINT = [['#fff1d6', '#d9b98c'], ['#e8523a', '#b13320'], ['#ffc53d', '#cc8f12'], ['#2f9c95', '#1c6b66'], ['#f7a8c0', '#cd7391'], ['#4a78d0', '#2f529a']];
  const stars = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.6 + .6]), clouds = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * W, y: 260 + i * 110 + Math.random() * 60, s: .6 + Math.random() * .8, v: 6 + Math.random() * 10 }));
  let floors, mv, bits, cam, score, run, state = 'ready', shake = 0, rings;
  function reset() { floors = [{ x: (W - BASE) / 2, w: BASE, c: 0 }]; bits = []; rings = []; cam = 0; score = 0; run = 0; spawn(); stat('score', 0); stat('run', 0); Play.best(0); }
  function spawn() { const t = floors.at(-1), left = floors.length % 2, v = Math.min(430, 150 + floors.length * 5.5); mv = { x: left ? -t.w * .6 : W - t.w * .4, w: t.w, v: left ? v : -v, c: floors.length % PAINT.length }; }
  function begin() { Play.hide(); reset(); state = 'run'; }
  const yOf = i => H - 90 - (i + 1) * FH + cam;
  function drop() {
    if (Play.open) return; if (state === 'ready') return begin(); if (state !== 'run') return;
    const t = floors.at(-1), d = mv.x - t.x, i = floors.length;
    if (Math.abs(d) >= t.w) { bits.push({ x: mv.x, y: yOf(i), w: mv.w, c: mv.c, vy: 0, vx: mv.v * .3, r: 0, i }); state = 'over'; mv = null; sfx('lose'); setTimeout(() => state === 'over' && Play.message('Missed the tower', `You stacked ${score} ${score === 1 ? 'floor' : 'floors'}.`, 'Build again', begin), 700); return; }
    let f;
    if (Math.abs(d) < 5) { run++; f = { x: t.x, w: t.w, c: mv.c }; if (run >= 3 && f.w < BASE) { const g = Math.min(8, BASE - f.w); f.w += g; f.x -= g / 2; } rings.push({ i, t: 0 }); sfx('good', 1 + Math.min(1, run * .08)); }
    else { run = 0; const a = Math.max(mv.x, t.x), b = Math.min(mv.x + mv.w, t.x + t.w); f = { x: a, w: b - a, c: mv.c }; bits.push({ x: d > 0 ? b : mv.x, y: yOf(i), w: Math.abs(d), c: mv.c, vy: 0, vx: d > 0 ? 50 : -50, r: 0 }); sfx('drop'); shake = .12; }
    floors.push(f); score++; stat('score', score); stat('run', run); Play.best(score); spawn();
  }
  function floor(a, y, w, c, i) {
    const [m, d] = PAINT[c]; x.fillStyle = m; x.fillRect(a, y, w, FH); x.fillStyle = d; x.fillRect(a, y + FH - 6, w, 6); x.fillRect(a + w * .82, y, w * .18, FH - 6);
    const n = Math.max(0, Math.floor((w - 8) / 22)), o = (w - n * 22) / 2; for (let k = 0; k < n; k++) { const lit = (k * 7 + i * 5) % 4; x.fillStyle = lit ? '#2b1238' : '#fff3a6'; x.beginPath(); x.roundRect(a + o + k * 22 + 5, y + 7, 12, 17, [6, 6, 1, 1]); x.fill(); }
  }
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  function draw(t) {
    const h = cam / FH; let k = 0; while (SKY[k + 1][0] <= h) k++; const u = Math.min(1, (h - SKY[k][0]) / (SKY[k + 1][0] - SKY[k][0])), g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(SKY[k][1], SKY[k + 1][1], u)); g.addColorStop(1, mix(SKY[k][2], SKY[k + 1][2], u)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const st = Math.max(0, Math.min(1, (h - 22) / 20)); if (st) { x.fillStyle = '#fff'; for (const [a, b, r] of stars) { x.globalAlpha = st * (.5 + .5 * Math.sin(t * 2 + a)); x.fillRect(a, (b + cam * .1) % H, r, r); } x.globalAlpha = 1; }
    x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(330, 150 + cam * .12, 44, 0, 7); x.fill();
    if (h > 40) { const y = -40 + (h - 40) * 6; x.fillStyle = '#f0a35c'; x.beginPath(); x.arc(90, y, 34, 0, 7); x.fill(); x.strokeStyle = '#ffd9a0'; x.lineWidth = 6; x.beginPath(); x.ellipse(90, y, 58, 13, -.3, 0, 7); x.stroke(); }
    x.fillStyle = '#ffffffb8'; for (const c of clouds) { const y = H - c.y + cam * .7; if (y < -50 || y > H + 50) continue; const a = (c.x + t * c.v) % (W + 160) - 80; x.beginPath(); x.arc(a, y, 20 * c.s, 0, 7); x.arc(a + 24 * c.s, y - 11 * c.s, 25 * c.s, 0, 7); x.arc(a + 52 * c.s, y, 20 * c.s, 0, 7); x.rect(a, y, 52 * c.s, 20 * c.s); x.fill(); }
    const far = cam * .5; if (far < 400) { x.fillStyle = '#c4506a'; [[0, 60, 150], [58, 44, 220], [110, 70, 120], [250, 60, 180], [318, 46, 250], [372, 70, 150]].forEach(([a, w, q]) => x.fillRect(a, H - q + far, w, q)); }
    if (cam < 300) { x.fillStyle = '#5a2145'; [[0, 70, 110], [70, 40, 150], [330, 50, 130], [385, 60, 90]].forEach(([a, w, q]) => x.fillRect(a, H - q + cam, w, q)); x.fillStyle = '#3b1030'; x.fillRect(0, H - 90 + cam, W, 90); x.fillStyle = '#ffc53d'; for (let i = 0; i < 8; i++) x.fillRect(14 + i * 58, H - 48 + cam, 30, 5); }
    x.save(); if (shake > 0 && !Play.reduced) x.translate(Math.sin(t * 90) * 2, 0);
    floors.forEach((f, i) => { const y = yOf(i); if (y < H + FH && y > -FH) floor(f.x, y, f.w, f.c, i); });
    if (mv && state === 'run') { const i = floors.length, y = yOf(i); floor(mv.x, y, mv.w, mv.c, i); x.strokeStyle = '#3b1030'; x.lineWidth = 3; x.beginPath(); x.moveTo(mv.x + 8, y); x.lineTo(mv.x + mv.w / 2, y - 26); x.lineTo(mv.x + mv.w - 8, y); x.moveTo(mv.x + mv.w / 2, y - 26); x.lineTo(mv.x + mv.w / 2, -10); x.stroke(); }
    for (const b of bits) { x.save(); x.translate(b.x + b.w / 2, b.y + FH / 2); x.rotate(b.r); floor(-b.w / 2, -FH / 2, b.w, b.c, 1); x.restore(); }
    for (const r of rings) { const f = floors[r.i]; if (!f) continue; x.globalAlpha = 1 - r.t / .5; x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(f.x - r.t * 50, yOf(r.i) - r.t * 24, f.w + r.t * 100, FH + r.t * 48); x.globalAlpha = 1; }
    x.restore();
    if (run > 1 && state === 'run') { x.fillStyle = '#fff'; x.strokeStyle = '#3b1030'; x.lineWidth = 6; x.font = '30px "Bagel Fat One",sans-serif'; x.textAlign = 'center'; const s = 'Perfect × ' + run; x.strokeText(s, W / 2, 60); x.fillText(s, W / 2, 60); }
  }
  reset();
  Play.loop((dt, t) => {
    if (mv && state === 'run') { mv.x += mv.v * dt; if (mv.x < -mv.w * .7 && mv.v < 0 || mv.x > W - mv.w * .3 && mv.v > 0) mv.v *= -1; }
    const want = Math.max(0, (floors.length - 8) * FH); const d = (want - cam) * Math.min(1, dt * 7); cam += d;
    bits = bits.filter(b => { b.vy += 1300 * dt; b.y += b.vy * dt + d; b.x += b.vx * dt; b.r += b.vx * dt * .02; return b.y < H + 60; }); rings = rings.filter(r => (r.t += dt) < .5); shake -= dt; draw(t);
  });
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
  Play.keys((k, e) => { if (k === ' ' || k === 'Enter' || k === 'ArrowDown') { if (!e.repeat) drop(); return true; } });
  Play.on('new', begin); Play.message('Ready to build?', 'Tap, click or press space to drop each floor on the one below.', 'Start', begin, { ad: false });
  window.game = { get s() { return { floors, mv, score, state, run }; }, drop, begin };
}
