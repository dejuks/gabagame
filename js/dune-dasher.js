{
  const { $, stage, sfx, stat } = Play, W = 760, H = 440, G = H - 86, PX = 130;
  const cv = Play.canvas(W, H, 'Dune Dasher: a fox running across the desert'), x = cv.x;
  let y, v, duck, hold, obs, figs, dist, got, state = 'ready', bits, nextAt, down = false, air;
  const SKY = [['#ffcf70', '#fff0c4', '#f0a04a', '#e2843a'], ['#ff9a6a', '#ffd9a0', '#d9703f', '#bf552c'], ['#7a4a9c', '#f08a7a', '#8a3f5c', '#6b2c4a'], ['#1d1b4e', '#5a3f8c', '#3b2a63', '#2a1d4d'], ['#8fd0ee', '#ffeccb', '#eab25c', '#d9923c']];
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const speed = () => Math.min(680, 330 + dist * .22), score = () => Math.floor(dist) + got * 10;
  function reset() { y = 0; v = 0; duck = 0; hold = 0; obs = []; figs = []; dist = 0; got = 0; bits = []; nextAt = 420; air = false; stat('score', 0); stat('figs', 0); Play.best(0); }
  function begin() { Play.hide(); reset(); state = 'run'; }
  function jump() { if (state === 'ready' && !Play.open) return begin(); if (state !== 'run') return; if (!air) { v = 720; air = true; hold = .22; duck = 0; sfx('move', 1.3); } }
  function release() { hold = 0; if (v > 330) v = 330; }
  function slide(on) { down = on; if (on && state === 'run') { if (air) v = Math.min(v, -700); else sfx('drop'); } }
  function spawn() {
    const r = Math.random(), k = dist > 250 && r < .24 ? 'bird' : dist > 120 && r < .45 ? 'weed' : r < .75 ? 'rock' : 'bush', wide = k === 'rock' && dist > 350 && Math.random() < .35 ? 2 : 1;
    obs.push({ k, x: W + 60, w: k === 'bird' ? 46 : k === 'weed' ? 40 : 40 * wide + 6, h: k === 'rock' ? 42 : k === 'bush' ? 58 : 40, y: k === 'bird' ? 48 : 0, n: wide });
    if (Math.random() < .6) for (let i = 0; i < 3; i++) figs.push({ x: W + 60 + (k === 'bird' ? 160 : -34) + i * 34, y: k === 'bird' ? 24 : 105 + (i === 1 ? 18 : 0) });
    nextAt = speed() * (1.05 + Math.random() * .75);
  }
  function end() { state = 'over'; sfx('lose'); setTimeout(() => state === 'over' && Play.message('What a tumble', `You ran ${Math.floor(dist)} meters and picked ${got} ${got === 1 ? 'fig' : 'figs'}.`, 'Run again', begin), 650); for (let i = 0; i < 14; i++) bits.push({ x: PX + 20, y: 20, a: Math.random() * 300 - 150, b: Math.random() * 260, t: .8 }); }
  function tick(dt) {
    const s = speed(); dist += s * dt / 22; if (air) { if (hold > 0) { hold -= dt; v += 700 * dt; } v -= 2150 * dt; y += v * dt; if (y <= 0) { y = 0; v = 0; air = false; for (let i = 0; i < 5; i++) bits.push({ x: PX, y: 2, a: -Math.random() * 120, b: Math.random() * 80, t: .4 }); } }
    duck = down && !air ? 1 : 0; const fh = duck ? 26 : 50;
    for (const o of obs) { o.x -= (o.k === 'weed' ? 1.22 : o.k === 'bird' ? 1.12 : 1) * s * dt; const yy = o.k === 'weed' ? Math.abs(Math.sin(o.x * .018)) * 16 : o.y; if (PX + 24 > o.x + 7 && PX - 24 < o.x + o.w - 7 && y < yy + o.h - 7 && y + fh > yy + 5) return end(); }
    for (const f of figs) { f.x -= s * dt; if (!f.got && Math.abs(f.x - PX) < 34 && f.y > y - 12 && f.y < y + fh + 16) { f.got = true; got++; stat('figs', got); sfx('good', 1.2); } }
    obs = obs.filter(o => o.x > -120); figs = figs.filter(f => f.x > -30 && !f.got); nextAt -= s * dt; if (nextAt <= 0) spawn(); stat('score', score()); if (Math.floor(dist) % 5 === 0) Play.best(score()); if (Math.random() < dt * 14 && !air) bits.push({ x: PX - 26, y: 3, a: -60, b: Math.random() * 40, t: .35 });
  }
  function fox(t) {
    const run = state === 'run', p = dist * 1.1, by = G - y; x.save(); x.translate(PX, by); if (state === 'over') x.rotate(-.35); x.fillStyle = '#00000022'; if (!air) { x.beginPath(); x.ellipse(0, 2, 36, 5, 0, 0, 7); x.fill(); }
    if (duck) { x.translate(0, 6); x.scale(1.15, .62); } const sw = air ? .8 : run ? Math.sin(p) : 0; x.strokeStyle = '#8a3a14'; x.lineWidth = 7; x.lineCap = 'round';
    for (const [a, k] of [[-16, 1], [-9, -1], [13, -1], [20, 1]]) { x.beginPath(); x.moveTo(a, -18); x.lineTo(a + sw * k * 13, -3 - (run && !air ? Math.max(0, Math.cos(p) * k) * 6 : 0)); x.stroke(); }
    x.fillStyle = '#f07a2c'; x.beginPath(); x.moveTo(-20, -28); x.bezierCurveTo(-44, -30, -60, -52 + Math.sin(t * 9) * 4, -66, -34 + Math.sin(t * 9) * 5); x.bezierCurveTo(-62, -14, -36, -12, -18, -18); x.fill(); x.fillStyle = '#fff3df'; x.beginPath(); x.ellipse(-60, -33 + Math.sin(t * 9) * 5, 8, 7, .4, 0, 7); x.fill();
    x.fillStyle = '#f07a2c'; x.beginPath(); x.ellipse(1, -25, 27, 13, -.06, 0, 7); x.fill(); x.fillStyle = '#fff3df'; x.beginPath(); x.ellipse(10, -18, 15, 6, -.2, 0, 7); x.fill();
    x.fillStyle = '#f07a2c'; x.beginPath(); x.moveTo(18, -44); x.lineTo(20, -72); x.lineTo(33, -52); x.lineTo(44, -70); x.lineTo(46, -44); x.fill(); x.fillStyle = '#ffd0b0'; x.beginPath(); x.moveTo(22, -50); x.lineTo(23, -64); x.lineTo(30, -52); x.fill(); x.fillStyle = '#f07a2c'; x.beginPath(); x.ellipse(32, -41, 15, 13, 0, 0, 7); x.fill();
    x.fillStyle = '#fff3df'; x.beginPath(); x.moveTo(26, -36); x.quadraticCurveTo(44, -46, 58, -35); x.quadraticCurveTo(44, -26, 26, -31); x.fill(); x.fillStyle = '#2b1238'; x.beginPath(); x.arc(57, -36, 3.4, 0, 7); x.fill(); x.beginPath(); x.arc(37, -44, 2.6, 0, 7); x.fill(); x.fillStyle = '#e63b23'; x.beginPath(); x.moveTo(14, -36); x.lineTo(30, -26); x.lineTo(26, -21); x.lineTo(11, -30); x.fill(); x.beginPath(); x.moveTo(14, -32); x.lineTo(-6, -40 + Math.sin(t * 12) * 3); x.lineTo(-4, -30 + Math.sin(t * 12) * 3); x.fill(); x.restore();
  }
  function draw(t) {
    const q = dist / 320, k = Math.floor(q) % SKY.length, n = (k + 1) % SKY.length, u = Math.max(0, (q % 1 - .6) / .4), C = SKY[k].map((c, i) => mix(c, SKY[n][i], u)), night = (k === 3 ? 1 - u : 0) + (n === 3 ? u : 0);
    const g = x.createLinearGradient(0, 0, 0, G); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); x.fillStyle = g; x.fillRect(0, 0, W, H); if (night) { x.fillStyle = '#fff'; x.globalAlpha = night; for (let i = 0; i < 40; i++) x.fillRect(i * 97 % W, i * 53 % 190, 2.4, 2.4); x.globalAlpha = 1; }
    x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(590, 110, 44, 0, 7); x.fill(); const d = dist * 22;
    const hill = (o, h, w, k2, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W + 10; a += 10) x.lineTo(a, G - o - h * (.5 + .5 * Math.sin((a + d * k2) / w) * Math.cos((a + d * k2) / (w * 2.7)))); x.lineTo(W, H); x.fill(); };
    x.fillStyle = mix(C[2], C[1], .55); for (let i = 0; i < 3; i++) { const a = ((i * 430 - d * .05) % 1290 + 1290) % 1290 - 260; x.beginPath(); x.moveTo(a, G); x.lineTo(a + 95, G - 130 + i * 14); x.lineTo(a + 190, G); x.fill(); }
    hill(26, 80, 120, .12, mix(C[2], C[1], .3)); hill(6, 60, 90, .28, C[2]); x.fillStyle = C[3]; x.fillRect(0, G - 4, W, H); x.fillStyle = mix(C[3], '#2b1238', .16); for (let i = 0; i < 9; i++) { const a = ((i * 110 - d) % 990 + 990) % 990 - 90; x.beginPath(); x.roundRect(a, G + 18 + i * 29 % 48, 54, 6, 3); x.fill(); }
    for (const f of figs) { const b = G - f.y + Math.sin(t * 5 + f.x * .02) * 3; x.fillStyle = '#7a2f86'; x.beginPath(); x.moveTo(f.x, b - 13); x.quadraticCurveTo(f.x + 14, b - 2, f.x + 9, b + 7); x.quadraticCurveTo(f.x, b + 14, f.x - 9, b + 7); x.quadraticCurveTo(f.x - 14, b - 2, f.x, b - 13); x.fill(); x.fillStyle = '#c47bd0'; x.fillRect(f.x - 5, b - 3, 3, 8); x.fillStyle = '#5fa83a'; x.fillRect(f.x - 1.5, b - 18, 4, 7); }
    for (const o of obs) {
      x.save(); x.translate(o.x, G);
      if (o.k === 'rock') for (let i = 0; i < o.n; i++) { x.translate(i * 40, 0); x.fillStyle = '#7d5a56'; x.beginPath(); x.moveTo(0, 0); x.lineTo(5, -28); x.lineTo(20, -44); x.lineTo(38, -30); x.lineTo(46, 0); x.fill(); x.fillStyle = '#5c3e40'; x.beginPath(); x.moveTo(20, -44); x.lineTo(38, -30); x.lineTo(46, 0); x.lineTo(28, 0); x.lineTo(24, -26); x.fill(); }
      if (o.k === 'bush') { x.strokeStyle = '#3f7a46'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); for (const [a, b] of [[23, -52], [6, -40], [40, -40], [2, -20], [44, -20]]) { x.moveTo(23, -4); x.quadraticCurveTo(23, b * .6, a, b); } x.stroke(); x.fillStyle = '#ff6a8a'; for (const [a, b] of [[23, -55], [5, -43], [41, -43]]) { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); } }
      if (o.k === 'weed') { x.translate(20, -20 - Math.abs(Math.sin(o.x * .018)) * 16); x.rotate(-(W - o.x) / 26); x.strokeStyle = '#8a5a2c'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(0, 0, 20, 8 + i * 2, i * .63, 0, 7); x.stroke(); } }
      if (o.k === 'bird') { x.translate(23, -o.y - 20); const w = Math.sin(t * 11) * 16; x.fillStyle = '#3a2740'; x.beginPath(); x.ellipse(0, 0, 21, 9, 0, 0, 7); x.fill(); x.beginPath(); x.arc(-20, -5, 8, 0, 7); x.fill(); x.fillStyle = '#ffc93c'; x.beginPath(); x.moveTo(-26, -7); x.lineTo(-38, -1); x.lineTo(-25, 0); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(-22, -7, 2.4, 0, 7); x.fill(); x.fillStyle = '#5a3f63'; x.beginPath(); x.moveTo(-8, -2); x.lineTo(8, -8 - w * 1.5); x.lineTo(18, -1); x.fill(); } x.restore();
    }
    fox(t); x.fillStyle = mix(C[2], '#ffffff', .5); for (const b of bits) { x.globalAlpha = Math.min(1, b.t * 2); x.beginPath(); x.arc(b.x, G - b.y, 4, 0, 7); x.fill(); } x.globalAlpha = 1;
  }
  reset();
  Play.loop((dt, t) => { if (state === 'run') tick(dt); else if (state === 'over' && y > 0) { v -= 2150 * dt; y = Math.max(0, y + v * dt); } bits = bits.filter(b => { b.x += b.a * dt; b.y += b.b * dt; b.b -= 300 * dt; return (b.t -= dt) > 0; }); draw(t); });
  let sy = null; cv.c.addEventListener('pointerdown', e => { e.preventDefault(); sy = e.clientY; cv.c.setPointerCapture(e.pointerId); if (cv.at(e).x < W * .3) slide(true); else jump(); });
  cv.c.addEventListener('pointermove', e => { if (sy !== null && e.clientY - sy > 24) slide(true); }); for (const n of ['pointerup', 'pointercancel']) cv.c.addEventListener(n, () => { sy = null; release(); slide(false); });
  Play.keys((k, e) => { if (k === ' ' || k === 'ArrowUp' || k === 'w') { if (!e.repeat) jump(); return true; } if (k === 'ArrowDown' || k === 's') { if (!e.repeat) slide(true); return true; } });
  addEventListener('keyup', e => { if (/^( |ArrowUp|w)$/i.test(e.key)) release(); if (/^(ArrowDown|s)$/i.test(e.key)) slide(false); }); addEventListener('blur', () => slide(false));
  Play.on('new', begin); Play.message('Ready to run?', 'Tap to jump and hold to jump higher. Press the left side, or the down arrow, to duck.', 'Start', begin, { ad: false });
  window.game = { get s() { return { y, obs, dist, state, got, air, speed: speed() }; }, jump, slide, release, tick, begin, PX };
}
