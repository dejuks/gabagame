{
  const { $, store, sfx, stat } = Play, W = 440, H = 640, L = 22, RT = W - 22, FL = H - 22, TOP = 128;
  const cv = Play.canvas(W, H, 'Planet Plop: drop planets into the box'), x = cv.x;
  const RAD = [15, 21, 27, 34, 42, 51, 61, 72, 84, 97, 112];
  const NAME = ['Comet', 'Moon', 'Mercury', 'Mars', 'Venus', 'Earth', 'Neptune', 'Uranus', 'Saturn', 'Jupiter', 'Sun'];
  const COL = [['#c9f2ff', '#7cc3e6'], ['#e6e3ee', '#a9a3bf'], ['#c79a78', '#8d6246'], ['#f0643c', '#b33a1c'], ['#ffd27a', '#d9973a'], ['#3f9ae8', '#1f64b0'], ['#5a6cf0', '#3440ae'], ['#8fe6e0', '#4fb0b4'], ['#f2cf8a', '#c99a4e'], ['#f0a878', '#c06f45'], ['#ffd633', '#ff9416']];
  const sprite = COL.map(([a, b], i) => {
    const r = RAD[i], c = document.createElement('canvas'), s = 2.5; c.width = c.height = Math.ceil(r * 2 * s); const q = c.getContext('2d'); q.scale(s, s); q.translate(r, r);
    q.beginPath(); q.arc(0, 0, r - .5, 0, 7); q.clip(); q.fillStyle = a; q.fillRect(-r, -r, 2 * r, 2 * r); q.fillStyle = b;
    const dot = (u, v, k) => { q.beginPath(); q.arc(u * r, v * r, k * r, 0, 7); q.fill(); }, band = (v, h, c) => { q.fillStyle = c; q.fillRect(-r, v * r, 2 * r, h * r); };
    if (i < 3) { dot(-.5, -.45, .2); dot(.5, -.5, .14); dot(.45, .55, .22); dot(-.55, .45, .13); }
    if (i === 3) { dot(-.6, -.5, .25); dot(.6, .5, .3); q.fillStyle = '#ffe6dc'; q.beginPath(); q.ellipse(0, -r, r * .5, r * .22, 0, 0, 7); q.fill(); }
    if (i === 4) { band(-.6, .2, '#f7b95a'); band(.5, .22, '#f7b95a'); }
    if (i === 5) { q.fillStyle = '#4fb85a'; for (const [u, v, w, h] of [[-.55, -.5, .42, .3], [.6, .1, .3, .45], [-.4, .62, .45, .2]]) { q.beginPath(); q.ellipse(u * r, v * r, w * r, h * r, .4, 0, 7); q.fill(); } }
    if (i === 6) { band(-.7, .12, '#8b9aff'); band(.6, .1, '#8b9aff'); } if (i === 7) band(-.72, .2, '#c2f5f0');
    if (i === 8) { band(-.75, .16, '#dcb066'); band(.48, .14, '#dcb066'); q.strokeStyle = '#fff0cc'; q.lineWidth = r * .1; q.beginPath(); q.ellipse(0, r * .1, r * .97, r * .24, -.2, 0, 7); q.stroke(); }
    if (i === 9) { band(-.78, .16, '#ffd2ac'); band(-.5, .1, '#c9774b'); band(.5, .14, '#ffd2ac'); band(.74, .1, '#c9774b'); q.fillStyle = '#d9533a'; q.beginPath(); q.ellipse(r * .5, r * .4, r * .24, r * .13, 0, 0, 7); q.fill(); }
    if (i === 10) { q.fillStyle = '#ffe97a'; q.beginPath(); q.arc(0, 0, r * .8, 0, 7); q.fill(); }
    q.fillStyle = '#1a0f4030'; q.beginPath(); q.arc(0, 0, r, 0, 7); q.arc(-r * .22, -r * .22, r * .98, 0, 7, true); q.fill();
    // a small face, always the right way up on the planet
    const e = Math.max(1.6, r * .09); q.fillStyle = '#2b1238'; for (const k of [-1, 1]) { q.beginPath(); q.arc(k * r * .27, -r * .02, e, 0, 7); q.fill(); }
    q.strokeStyle = '#2b1238'; q.lineWidth = Math.max(1.4, r * .055); q.lineCap = 'round'; q.beginPath(); q.arc(0, r * .1, r * .15, .3, 2.84); q.stroke();
    q.fillStyle = '#ff6a8a70'; for (const k of [-1, 1]) { q.beginPath(); q.arc(k * r * .46, r * .14, e * 1.1, 0, 7); q.fill(); } return c;
  });
  const stars = Array.from({ length: 60 }, () => [Math.random() * W, Math.random() * H, Math.random() * 2 + .6]);
  let P, cur, next, px = W / 2, wait, score, state, fx, pops, over, top, extra;
  const roll = () => Math.floor(Math.random() * 5);
  const body = (a, b, n) => ({ x: a, y: b, ox: a, oy: b, vx: 0, vy: 0, n, r: RAD[n], m: RAD[n] ** 2, a: 0, age: 0 });
  function show() { stat('score', score); Play.best(score); stat('top', NAME[top]); }
  function start() { Play.hide(); P = []; extra = false; fx = []; pops = []; cur = roll(); next = roll(); wait = 0; score = 0; over = 0; top = 0; state = 'run'; show(); }
  const clamp = v => Math.max(L + RAD[cur] + 1, Math.min(RT - RAD[cur] - 1, v));
  function drop() {
    if (state !== 'run' || wait > 0 || Play.open) return;
    P.push(body(clamp(px), TOP - 46, cur)); cur = next; next = roll(); wait = .55; sfx('tap');
  }
  function merge(a, b) {
    b.dead = a.dead = true; const n = a.n + 1; score += (n * (n + 1)) / 2;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    for (let i = 0; i < 12; i++) fx.push({ x: cx, y: cy, a: i * .52, r: a.r, t: 0, c: COL[a.n][0] });
    if (n < RAD.length) { const p = body(cx, cy, n); p.vx = (a.vx + b.vx) / 2; p.vy = (a.vy + b.vy) / 2; p.age = 1; p.grow = 0; P.push(p); top = Math.max(top, n); if (n === 10) { sfx('win'); pops.push({ t: 0, s: 'You made the Sun!', x: W / 2, y: 200 }); } else sfx(n > 5 ? 'great' : 'good', .8 + n * .05); }
    else { score += 100; sfx('win'); pops.push({ t: 0, s: 'Supernova! +100', x: W / 2, y: 200 }); }
    show();
  }
  // Position-based physics: move, then push overlapping circles apart a few times, then read the speed back.
  function sub(dt) {
    for (const p of P) { p.vy += 1500 * dt; p.ox = p.x; p.oy = p.y; p.x += p.vx * dt; p.y += p.vy * dt; if (p.grow < 1) p.grow = Math.min(1, p.grow + dt * 7); p.r = RAD[p.n] * (p.grow === undefined ? 1 : .72 + .28 * p.grow); }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j]; if (a.dead || b.dead) continue; const dx = b.x - a.x, dy = b.y - a.y, R = a.r + b.r, d2 = dx * dx + dy * dy; if (d2 >= R * R) continue;
        if (a.n === b.n) { merge(a, b); continue; }
        const d = Math.sqrt(d2) || .01, o = (R - d) * .92, s = a.m + b.m, ux = dx / d, uy = dy / d; a.x -= ux * o * b.m / s; a.y -= uy * o * b.m / s; b.x += ux * o * a.m / s; b.y += uy * o * a.m / s; a.hit = b.hit = true;
      }
      for (const p of P) { if (p.x < L + p.r) p.x = L + p.r; if (p.x > RT - p.r) p.x = RT - p.r; if (p.y > FL - p.r) { p.y = FL - p.r; p.hit = true; } }
    }
    for (const p of P) { p.vx = (p.x - p.ox) / dt; p.vy = (p.y - p.oy) / dt; const v = Math.hypot(p.vx, p.vy); if (v > 1300) { p.vx *= 1300 / v; p.vy *= 1300 / v; } if (p.hit) { p.vx *= .985; p.vy *= .985; p.a += p.vx * dt / p.r; } p.hit = false; p.age += dt; }
    P = P.filter(p => !p.dead);
  }
  function draw(t) {
    x.fillStyle = '#160b3d'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; for (const [a, b, r] of stars) { x.globalAlpha = .35 + .35 * Math.sin(t * 1.5 + a); x.fillRect(a, b, r, r); } x.globalAlpha = 1;
    x.fillStyle = '#2f1f78'; x.beginPath(); x.roundRect(L - 4, TOP - 10, RT - L + 8, FL - TOP + 14, [0, 0, 18, 18]); x.fill();
    x.strokeStyle = '#b9a8ff'; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath(); x.moveTo(L - 4, TOP - 14); x.lineTo(L - 4, FL - 12); x.quadraticCurveTo(L - 4, FL + 4, L + 12, FL + 4); x.lineTo(RT - 12, FL + 4); x.quadraticCurveTo(RT + 4, FL + 4, RT + 4, FL - 12); x.lineTo(RT + 4, TOP - 14); x.stroke();
    x.strokeStyle = over > .3 && Math.sin(t * 14) > 0 ? '#ff5a4d' : '#b9a8ff90'; x.lineWidth = 3; x.setLineDash([10, 9]); x.beginPath(); x.moveTo(L, TOP); x.lineTo(RT, TOP); x.stroke(); x.setLineDash([]);
    if (state === 'run') {
      const cx = clamp(px); if (wait <= 0) { x.strokeStyle = '#ffffff40'; x.lineWidth = 2; x.setLineDash([4, 8]); x.beginPath(); x.moveTo(cx, TOP - 40); x.lineTo(cx, FL); x.stroke(); x.setLineDash([]); body1(cx, TOP - 46, cur, 0, 1); }
      x.fillStyle = '#ff9e4a'; x.beginPath(); x.ellipse(cx, 26, 40, 11, 0, 0, 7); x.fill(); x.fillStyle = '#c9f2ff'; x.beginPath(); x.ellipse(cx, 21, 20, 15, 0, Math.PI, 0); x.fill(); x.fillStyle = '#fff3a6'; for (const k of [-24, 0, 24]) { x.beginPath(); x.arc(cx + k, 28, 3, 0, 7); x.fill(); }
      const nx = cx > W / 2 ? 46 : W - 46; x.fillStyle = '#ffffff1c'; x.beginPath(); x.roundRect(nx - 34, 8, 68, 74, 14); x.fill(); x.fillStyle = '#fff'; x.font = '600 14px Figtree,sans-serif'; x.textAlign = 'center'; x.fillText('Next', nx, 24); const k = Math.min(1, 22 / RAD[next]); body1(nx, 52, next, 0, k);
    }
    for (const p of P) body1(p.x, p.y, p.n, p.a, p.r / RAD[p.n]);
    for (const f of fx) { x.globalAlpha = 1 - f.t / .4; x.fillStyle = f.c; const d = f.r + f.t * 110; x.beginPath(); x.arc(f.x + Math.cos(f.a) * d, f.y + Math.sin(f.a) * d, 4 * (1 - f.t), 0, 7); x.fill(); } x.globalAlpha = 1;
    x.font = '32px "Bagel Fat One",sans-serif'; x.textAlign = 'center'; for (const p of pops) { x.globalAlpha = Math.min(1, 2 - p.t); x.fillStyle = '#ffe14d'; x.fillText(p.s, p.x, p.y - p.t * 20); } x.globalAlpha = 1;
  }
  function body1(a, b, n, r, k) { x.save(); x.translate(a, b); x.rotate(r); if (n === 10) { x.fillStyle = '#ffb02e50'; x.beginPath(); x.arc(0, 0, RAD[n] * k * 1.08, 0, 7); x.fill(); } const s = RAD[n] * k; x.drawImage(sprite[n], -s, -s, 2 * s, 2 * s); x.restore(); }
  const key = { l: 0 };
  function tick(dt) {
    for (let i = 0; i < 4; i++) sub(dt / 4); wait -= dt; px = clamp(px + key.l * 330 * dt);
    over = P.some(p => p.age > 1.4 && p.y - p.r < TOP && Math.abs(p.vy) < 90) ? over + dt : 0;
    if (over > 1.6) { state = 'over'; sfx('lose'); setTimeout(() => state === 'over' && Play.message('The box is full', `You scored ${score}. Your biggest body was ${NAME[top] === 'Sun' ? 'the Sun' : NAME[top]}.`, 'Play again', start, extra ? {} : { reward: { label: 'clear the top half', give: () => { extra = true; P = P.filter(p => p.y > (TOP + FL) / 2); over = 0; wait = 0; state = 'run'; } } }), 500); }
  }
  Play.loop((dt, t) => {
    if (state === 'run' && dt) tick(dt);
    fx = fx.filter(f => (f.t += dt) < .4); pops = pops.filter(p => (p.t += dt) < 2); draw(t);
  });
  cv.c.addEventListener('pointerdown', e => { if (Play.open) return; px = cv.at(e).x; cv.c.setPointerCapture(e.pointerId); });
  cv.c.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pressure) px = cv.at(e).x; });
  cv.c.addEventListener('pointerup', e => { px = cv.at(e).x; drop(); });
  Play.keys((k, e) => { if (k === 'ArrowLeft') { key.l = -1; return true; } if (k === 'ArrowRight') { key.l = 1; return true; } if (k === ' ' || k === 'ArrowDown') { if (!e.repeat) drop(); return true; } });
  addEventListener('keyup', e => { if (/Arrow(Left|Right)/.test(e.key)) key.l = 0; }); addEventListener('blur', () => { key.l = 0; });
  Play.on('new', start); start();
  window.game = { get s() { return { P, score, state, cur, top, wait }; }, set px(v) { px = v; }, drop, tick, RAD };
}
