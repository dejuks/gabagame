{
  const { $, sfx, stat } = Play, W = 440, H = 640, JUMP = 760, GR = 1450;
  const cv = Play.canvas(W, H, 'Lily Leap: a frog bouncing up a waterfall'), x = cv.x;
  let fx, fy, vx, vy, cam, pads, flies, best, score, ate, state = 'ready', bits, tx = null, key = 0, topY, squash, face;
  const drops = Array.from({ length: 46 }, () => [Math.random() * W, Math.random() * H, 30 + Math.random() * 70, 240 + Math.random() * 260]);
  // World heights grow upward. The highest pad always stays inside one jump of the next.
  function grow() {
    while (topY < cam + H + 120) {
      const h = Math.min(1, topY / 14000), step = 62 + h * 70 + Math.random() * (24 + h * 14); topY += step; const r = Math.random();
      const k = topY > 900 && r < .1 + h * .22 ? 'move' : topY > 500 && r > .93 ? 'spring' : 'pad', w = 84 - h * 24; const p = { x: 46 + Math.random() * (W - 92), y: topY, k, w, s: Math.random() * 6, v: 1 + h }; pads.push(p);
      if (topY > 1200 && Math.random() < .16 + h * .2) pads.push({ x: (p.x + 110 + Math.random() * 180) % W, y: topY + 24 + Math.random() * 20, k: 'dry', w });
      if (Math.random() < .16) flies.push({ x: 40 + Math.random() * (W - 80), y: topY + 58, s: Math.random() * 6 });
    }
  }
  function reset() { fx = W / 2; fy = 60; vx = 0; vy = 0; cam = 0; pads = [{ x: W / 2, y: 40, k: 'pad', w: 130, s: 0 }]; flies = []; best = 0; score = 0; ate = 0; bits = []; topY = 40; squash = 0; face = 1; grow(); stat('score', 0); stat('flies', 0); Play.best(0); }
  function begin() { Play.hide(); reset(); state = 'run'; vy = JUMP; tx = null; }
  function end() { state = 'over'; sfx('lose'); setTimeout(() => state === 'over' && Play.message('Splash!', `You climbed ${Math.floor(best / 40)} meters and caught ${ate} ${ate === 1 ? 'fly' : 'flies'}.`, 'Leap again', begin), 350); }
  const padX = (p, t) => p.k === 'move' ? Math.max(p.w / 2, Math.min(W - p.w / 2, W / 2 + Math.sin(t * p.v + p.s) * (W / 2 - p.w / 2))) : p.x;
  let clock = 0;
  function tick(dt) {
    clock += dt; const want = key ? key * 370 : tx !== null ? Math.max(-430, Math.min(430, (tx - fx) * 9)) : 0; vx += (want - vx) * Math.min(1, dt * 12); if (Math.abs(vx) > 30) face = Math.sign(vx); fx += vx * dt; if (tx === null) { if (fx < -20) fx = W + 20; if (fx > W + 20) fx = -20; } else fx = Math.max(16, Math.min(W - 16, fx));
    const o = fy; vy -= GR * dt; fy += vy * dt; squash -= dt;
    if (vy < 0) for (const p of pads) if (!p.gone && o >= p.y - 1 && fy <= p.y && Math.abs(fx - padX(p, clock)) < p.w / 2 + 15) {
      if (p.k === 'dry') { p.gone = true; sfx('drop', .8); for (let i = 0; i < 8; i++) bits.push({ x: p.x + Math.random() * 60 - 30, y: p.y, a: Math.random() * 80 - 40, b: 40, t: .8, c: '#a8793a' }); continue; }
      fy = p.y; vy = p.k === 'spring' ? JUMP * 1.62 : JUMP; p.dip = .18; squash = .14; sfx(p.k === 'spring' ? 'great' : 'move', 1.2); for (let i = 0; i < 5; i++) bits.push({ x: fx + Math.random() * 30 - 15, y: p.y - 4, a: Math.random() * 140 - 70, b: 90, t: .4, c: '#d6fbff' }); break;
    }
    for (const f of flies) if (!f.got && Math.hypot(f.x + Math.sin(clock * 3 + f.s) * 16 - fx, f.y - fy - 20) < 36) { f.got = true; ate++; sfx('good', 1.4); stat('flies', ate); bits.push({ x: f.x, y: f.y, a: 0, b: 30, t: .7, s: '+25' }); }
    best = Math.max(best, fy - 60); const sc = Math.floor(best / 40) + ate * 25; if (sc !== score) { score = sc; stat('score', score); Play.best(score); }
    cam = Math.max(cam, fy - H * .46); grow(); pads = pads.filter(p => p.y > cam - 40); flies = flies.filter(f => !f.got && f.y > cam - 40); if (fy < cam - 50) end();
  }
  const Y = v => H - (v - cam);
  function lily(p, t) {
    const a = padX(p, t), d = p.dip > 0 ? Math.sin((.18 - p.dip) * 17) * 7 : 0, b = Y(p.y) + 4 + d, w = p.w / 2; x.save(); x.translate(a, b);
    if (p.k === 'dry') { x.fillStyle = '#7a5426'; x.beginPath(); x.ellipse(0, 4, w, 11, 0, 0, 7); x.fill(); x.fillStyle = '#c79a52'; x.beginPath(); x.ellipse(0, 0, w, 11, 0, 0, 7); x.fill(); x.strokeStyle = '#7a5426'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-w * .6, -4); x.lineTo(-8, 2); x.lineTo(4, -3); x.lineTo(w * .7, 4); x.stroke(); x.restore(); return; }
    const c = p.k === 'move' ? ['#c9542f', '#ff8a4a', '#ffb37a'] : ['#22713a', '#4fb848', '#85d868']; x.fillStyle = c[0]; x.beginPath(); x.ellipse(0, 6, w, 13, 0, 0, 7); x.fill(); x.fillStyle = c[1]; x.beginPath(); x.moveTo(0, 0); x.ellipse(0, 0, w, 13, 0, .42, 6.1); x.closePath(); x.fill(); x.strokeStyle = c[2]; x.lineWidth = 2; x.beginPath(); for (const q of [-.75, -.35, .1, .5]) { x.moveTo(0, 0); x.lineTo(q * w, -9 + Math.abs(q) * 5); } x.moveTo(0, 0); x.lineTo(-w * .7, 6); x.stroke();
    if (p.k === 'spring') { for (let k = 0; k < 7; k++) { x.fillStyle = k % 2 ? '#ffc4e0' : '#ff8ac2'; x.beginPath(); x.ellipse(-24 + k * 8, -9 - Math.sin(k * .52) * 6, 7, 14, (k - 3) * .3, 0, 7); x.fill(); } x.fillStyle = '#ffd83c'; x.beginPath(); x.ellipse(0, -10, 11, 7, 0, 0, 7); x.fill(); } x.restore();
  }
  function frog() {
    const s = squash > 0 ? 1 - squash * 2.2 : 1, up = vy > 120; x.save(); x.translate(fx, Y(fy)); x.scale((2 - s) * face, s); x.strokeStyle = '#3c8f3f'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.beginPath(); for (const k of [-1, 1]) { if (up) { x.moveTo(k * 12, -14); x.lineTo(k * 19, 4); x.lineTo(k * 15, 19); } else { x.moveTo(k * 14, -12); x.lineTo(k * 25, -14); x.lineTo(k * 21, -3); } } x.stroke();
    x.fillStyle = '#6cc84a'; x.beginPath(); x.ellipse(0, -21, 22, 20, 0, 0, 7); x.fill(); x.fillStyle = '#e8ffc9'; x.beginPath(); x.ellipse(2, -13, 14, 11, 0, 0, 7); x.fill(); for (const k of [-1, 1]) { x.fillStyle = '#6cc84a'; x.beginPath(); x.arc(k * 12, -39, 9.5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(k * 12 + 1, -40, 6.4, 0, 7); x.fill(); x.fillStyle = '#2b1238'; x.beginPath(); x.arc(k * 12 + 2.6, -40 + (up ? -1.5 : 1.5), 3.4, 0, 7); x.fill(); }
    x.strokeStyle = '#2b1238'; x.lineWidth = 2.6; x.beginPath(); x.arc(3, -28, 9, .3, 2.7); x.stroke(); x.fillStyle = '#ff9ab8'; x.beginPath(); x.arc(-13, -25, 3.4, 0, 7); x.arc(18, -25, 3.4, 0, 7); x.fill(); x.fillStyle = '#e63b23'; x.beginPath(); x.moveTo(-12, -9); x.quadraticCurveTo(2, -3, 17, -10); x.lineTo(16, -5); x.quadraticCurveTo(2, 2, -12, -4); x.fill(); x.restore();
  }
  function draw(t, dt) {
    const h = Math.min(1, cam / 9000), g = x.createLinearGradient(0, 0, 0, H), m = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * h))})`; g.addColorStop(0, m([38, 150, 160], [72, 60, 150])); g.addColorStop(1, m([14, 98, 118], [30, 120, 160])); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.lineCap = 'round'; for (const d of drops) { d[1] += d[3] * dt; const y = ((d[1] + cam * .5) % (H + 120) + H + 120) % (H + 120) - 100; x.strokeStyle = '#ffffff2e'; x.lineWidth = 5; x.beginPath(); x.moveTo(d[0], y); x.lineTo(d[0], y + d[2]); x.stroke(); }
    for (const s of [0, 1]) for (let i = 0; i < 9; i++) { const y = ((i * 96 + cam * .8 + s * 40) % 864) - 100, r = 30 + (i * 17 + s * 9) % 22; x.fillStyle = i % 2 ? '#2f5d4c' : '#274f45'; x.beginPath(); x.ellipse(s ? W + 6 : -6, y, r, 58, 0, 0, 7); x.fill(); x.fillStyle = '#5aa84a'; x.beginPath(); x.ellipse(s ? W + 4 : -4, y - 44, r * .8, 13, 0, 0, 7); x.fill(); }
    if (cam < 80) { x.fillStyle = '#9be8e4'; x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W; a += 20) x.lineTo(a, H - 18 + cam + Math.sin(a * .05 + t * 3) * 4); x.lineTo(W, H + 80); x.lineTo(0, H + 80); x.fill(); }
    for (const p of pads) { if (p.dip > 0) p.dip -= dt; if (!p.gone) lily(p, clock); }
    for (const f of flies) { const a = f.x + Math.sin(clock * 3 + f.s) * 16, b = Y(f.y); x.fillStyle = '#ffe14d50'; x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); x.fillStyle = '#ffffffd0'; const w = Math.sin(t * 40) * 2; x.beginPath(); x.ellipse(a - 6, b - 5, 7, 3 + w, .5, 0, 7); x.ellipse(a + 6, b - 5, 7, 3 + w, -.5, 0, 7); x.fill(); x.fillStyle = '#2b1238'; x.beginPath(); x.ellipse(a, b, 4.5, 6, 0, 0, 7); x.fill(); x.fillStyle = '#ffe14d'; x.beginPath(); x.arc(a, b + 4, 3, 0, 7); x.fill(); }
    if (state !== 'over') frog(); for (const b of bits) { x.globalAlpha = Math.min(1, b.t * 2); x.fillStyle = b.c || '#ffe14d'; if (b.s) { x.font = '24px "Bagel Fat One",sans-serif'; x.textAlign = 'center'; x.fillText(b.s, b.x, Y(b.y)); } else { x.beginPath(); x.arc(b.x, Y(b.y), 4, 0, 7); x.fill(); } } x.globalAlpha = 1;
  }
  reset();
  Play.loop((dt, t) => { if (state === 'run') tick(dt); bits = bits.filter(b => { if (!b.s) b.b -= 400 * dt; b.x += b.a * dt; b.y += b.b * dt; return (b.t -= dt) > 0; }); draw(t, dt); });
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'ready' && !Play.open) begin(); tx = cv.at(e).x; cv.c.setPointerCapture(e.pointerId); }); cv.c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || tx !== null) tx = cv.at(e).x; }); for (const n of ['pointerup', 'pointercancel']) cv.c.addEventListener(n, e => { if (e.pointerType !== 'mouse') tx = null; }); cv.c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') tx = null; });
  Play.keys(k => { const d = Play.arrows[k]; if (d === 'left' || d === 'right') { key = d === 'left' ? -1 : 1; tx = null; return true; } if (k === ' ' || d === 'up') { if (state === 'ready') begin(); return true; } });
  addEventListener('keyup', e => { if (/Arrow(Left|Right)|^[ad]$/i.test(e.key)) key = 0; }); addEventListener('blur', () => { key = 0; });
  Play.on('new', begin); Play.message('Ready to leap?', 'The frog jumps by itself. Slide your finger or mouse, or use the arrow keys, to steer.', 'Start', begin, { ad: false });
  window.game = { get s() { return { fx, fy, vy, pads, state, score, cam }; }, set tx(v) { tx = v; }, tick, begin, padX, get clock() { return clock; } };
}
