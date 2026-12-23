{
  const { $, sfx, stat } = Play, W = 440, H = 640, SEA = H - 62, PX = 130;
  const cv = Play.canvas(W, H, 'Puffin Pass: fly between the sea stacks'), x = cv.x;
  let y, v, gates, score, fish, state = 'ready', dist, bits, flap = 0, shake = 0;
  const speed = () => Math.min(235, 150 + score * 2.2), gap = () => Math.max(142, 205 - score * 1.6);
  function gate(at) { const g = gap(), prev = gates.at(-1)?.y ?? H / 2 - 30, lo = 90 + g / 2, hi = SEA - 70 - g / 2, m = Math.max(lo, Math.min(hi, prev + (Math.random() - .5) * 330)); gates.push({ x: at, y: m, g, w: 74 + Math.random() * 16, fish: Math.random() < .45, seed: Math.random() * 9, move: score > 24 && Math.random() < .35 ? 26 : 0 }); }
  function reset() { y = 270; v = 0; gates = []; score = 0; fish = 0; dist = 0; bits = []; gate(W + 90); stat('score', 0); stat('fish', 0); Play.best(0); }
  function begin() { Play.hide(); reset(); state = 'run'; up(); }
  function up() { if (state === 'ready' && !Play.open) return begin(); if (state !== 'run') return; v = -392; flap = .28; sfx('move', 1.2); }
  function end() { state = 'over'; shake = .25; sfx('lose'); for (let i = 0; i < 16; i++) bits.push({ x: PX, y, a: Math.random() * 260 - 130, b: -Math.random() * 260, t: 1 }); setTimeout(() => state === 'over' && Play.message('Splash!', `You passed ${score - fish} ${score - fish === 1 ? 'gap' : 'gaps'} and caught ${fish} fish.`, 'Fly again', begin), 750); }
  const gy = g => g.y + (g.move ? Math.sin(dist * .012 + g.seed) * g.move : 0);
  function tick(dt) {
    dist += speed() * dt; v += 1250 * dt; y += v * dt; flap -= dt;
    for (const g of gates) {
      g.x -= speed() * dt; const c = gy(g);
      if (g.fish && Math.hypot(g.x + g.w / 2 - PX, c - y) < 32) { g.fish = false; fish++; score++; stat('fish', fish); stat('score', score); Play.best(score); sfx('great'); for (let i = 0; i < 8; i++) bits.push({ x: PX + 10, y: c, a: Math.random() * 160 - 80, b: Math.random() * 160 - 80, t: .6, c: '#ffe14d' }); }
      if (!g.done && g.x + g.w < PX - 14) { g.done = true; score++; stat('score', score); Play.best(score); sfx('good', 1.1); }
      if (PX + 15 > g.x + 5 && PX - 15 < g.x + g.w - 5 && (y - 14 < c - g.g / 2 || y + 14 > c + g.g / 2)) return end();
    }
    if (gates[0].x < -110) gates.shift(); if (gates.at(-1).x < W - 150 - Math.min(50, score)) gate(gates.at(-1).x + 240 + Math.random() * 30);
    if (y > SEA - 6 || y < -40) end();
  }
  function rock(a, t, b, w, s, down) {
    x.fillStyle = '#5b6170'; x.beginPath(); const n = 5, h = b - t; x.moveTo(a, down ? t : b);
    for (let i = 0; i <= n; i++) x.lineTo(a + (i % 2 ? 7 : 0) + (down ? i : n - i) * .8, down ? t + h * i / n : b - h * i / n);
    for (let i = n; i >= 0; i--) x.lineTo(a + w - (i % 2 ? 0 : 7) - (down ? i : n - i) * .8, down ? t + h * i / n : b - h * i / n); x.closePath(); x.fill();
    x.save(); x.clip(); x.fillStyle = '#474c5c'; x.fillRect(a + w * .62, t, w * .4, h); x.fillStyle = '#747b8c'; for (let i = 0; i < h / 44; i++) x.fillRect(a + ((i * 37 + s * 20) % (w * .5)), t + i * 44 + 14, 20, 5);
    if (!down) { x.fillStyle = '#69b04a'; x.beginPath(); x.moveTo(a - 4, t + 16); for (let i = 0; i <= 6; i++) x.quadraticCurveTo(a + w * (i - .5) / 6, t + 26, a + w * i / 6, t + 15); x.lineTo(a + w + 4, t - 4); x.lineTo(a - 4, t - 4); x.fill(); x.fillStyle = '#8fd065'; x.fillRect(a, t, w, 7); }
    else { x.fillStyle = '#e8eef2'; for (let i = 0; i < 4; i++) x.fillRect(a + 6 + i * w / 4, b - 12 - (i * 7 % 10), 7, 9); } x.restore();
  }
  function bird(t) {
    x.save(); x.translate(PX, y); x.rotate(state === 'over' ? 1.2 : Math.max(-.45, Math.min(.9, v / 700)));
    x.fillStyle = '#ff8a2a'; x.beginPath(); x.ellipse(-20, 8, 8, 4, .3, 0, 7); x.fill();
    x.fillStyle = '#1e2233'; x.beginPath(); x.ellipse(-3, 0, 24, 17, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-20, -6); x.lineTo(-36, -10); x.lineTo(-34, 4); x.lineTo(-20, 8); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(2, 7, 18, 10, -.15, 0, 7); x.fill(); x.beginPath(); x.arc(14, -6, 11, 0, 7); x.fill();
    x.fillStyle = '#1e2233'; x.beginPath(); x.arc(13, -10, 11, Math.PI * .95, Math.PI * 1.95); x.fill(); x.beginPath(); x.arc(16, -7, 2.7, 0, 7); x.fill();
    x.fillStyle = '#ff6a2a'; x.beginPath(); x.moveTo(22, -12); x.quadraticCurveTo(38, -8, 36, 1); x.lineTo(22, 1); x.fill(); x.fillStyle = '#ffd23c'; x.fillRect(23, -11, 4, 12);
    const w = flap > 0 ? Math.sin((.28 - flap) * 24) : Math.sin(t * 7) * .3; x.fillStyle = '#343a52'; x.beginPath(); x.moveTo(4, -3); x.quadraticCurveTo(-6, -3 - 34 * w, -24, -4 - 28 * w); x.quadraticCurveTo(-18, 6, 4, 5); x.fill(); x.restore();
  }
  function draw(t) {
    const g = x.createLinearGradient(0, 0, 0, SEA); g.addColorStop(0, '#7fc8e8'); g.addColorStop(1, '#ffe7c9'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#fff8e0'; x.beginPath(); x.arc(330, 150, 46, 0, 7); x.fill(); x.save(); if (shake > 0 && !Play.reduced) x.translate(Math.sin(t * 80) * 4, 0);
    x.fillStyle = '#ffffffc0'; for (let i = 0; i < 5; i++) { const a = ((i * 170 - dist * .15) % 700 + 700) % 700 - 120, b = 60 + i * 47 % 190; x.beginPath(); x.arc(a, b, 18, 0, 7); x.arc(a + 24, b - 10, 24, 0, 7); x.arc(a + 50, b, 18, 0, 7); x.rect(a, b, 50, 18); x.fill(); }
    x.fillStyle = '#a7bccb'; for (let i = 0; i < 6; i++) { const a = ((i * 150 - dist * .3) % 900 + 900) % 900 - 180; x.beginPath(); x.moveTo(a, SEA); x.lineTo(a + 26, SEA - 90 - i * 23 % 70); x.lineTo(a + 70, SEA - 96 - i * 23 % 70); x.lineTo(a + 104, SEA); x.fill(); }
    for (const g of gates) { const c = gy(g); rock(g.x, -10, c - g.g / 2, g.w, g.seed, true); rock(g.x, c + g.g / 2, H, g.w, g.seed, false); if (g.fish) { const a = g.x + g.w / 2, b = c + Math.sin(t * 4) * 4; x.fillStyle = '#ffd23c'; x.beginPath(); x.ellipse(a, b, 14, 8, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(a + 10, b); x.lineTo(a + 22, b - 9); x.lineTo(a + 22, b + 9); x.fill(); x.fillStyle = '#7a4a00'; x.beginPath(); x.arc(a - 7, b - 2, 2, 0, 7); x.fill(); } }
    bird(t);
    for (const [o, c, k] of [[0, '#2b8fae', .7], [18, '#1f7593', 1], [38, '#155a75', 1.4]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let a = 0; a <= W + 20; a += 20) x.lineTo(a, SEA + o + Math.sin((a + dist * k) * .035) * 6); x.lineTo(W, H); x.fill(); }
    for (const b of bits) { x.globalAlpha = Math.min(1, b.t * 1.5); x.fillStyle = b.c || '#fff'; x.beginPath(); x.arc(b.x, b.y, 4, 0, 7); x.fill(); } x.globalAlpha = 1; x.restore();
    if (state === 'run') { x.font = '54px "Bagel Fat One",sans-serif'; x.textAlign = 'center'; x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = '#1e2233'; x.fillStyle = '#fff'; x.strokeText(score, W / 2, 74); x.fillText(score, W / 2, 74); }
  }
  reset();
  Play.loop((dt, t) => { if (state === 'run') tick(dt); else if (state === 'ready') y = 270 + Math.sin(t * 3) * 8; else if (y < SEA + 10) { v += 1250 * dt; y += v * dt; } shake -= dt; bits = bits.filter(b => { b.b += 500 * dt; b.x += b.a * dt; b.y += b.b * dt; return (b.t -= dt) > 0; }); draw(t); });
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); up(); });
  Play.keys((k, e) => { if (k === ' ' || k === 'ArrowUp' || k === 'Enter') { if (!e.repeat) up(); return true; } });
  Play.on('new', begin); Play.message('Ready to fly?', 'Tap, click or press space to flap. Glide through the gaps and scoop up fish.', 'Start', begin, { ad: false });
  window.game = { get s() { return { y, v, gates, score, state }; }, up, tick, begin, gy };
}
