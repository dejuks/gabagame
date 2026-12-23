{
  const { $, sfx, stat } = Play, W = 440, H = 620;
  const cv = Play.canvas(W, H, 'Starling Squadron: a small plane against tin beetles'), x = cv.x, p = Play.pen(x);
  let me, shots, foes, bolts, gifts, bits, wave, score, lives, state = 'ready', gun, rate, safe, shield, queue, wait, said, boss, aim = null, extra, hits;
  const show = () => { stat('score', score); stat('wave', wave); stat('lives', lives); Play.best(score); };
  function setup() { me = { x: W / 2, y: H - 100, t: 0, b: 0 }; shots = []; foes = []; bolts = []; gifts = []; bits = []; wave = 0; score = 0; lives = 3; gun = 1; rate = 0; safe = 0; shield = 0; queue = []; wait = .6; boss = null; extra = false; aim = null; hits = 0; show(); }
  function begin() { Play.hide(); setup(); state = 'run'; }
  const say = s => { said = { s, t: 1.7 }; };
  function next() {
    wave++; show(); if (wave % 5 === 0) { const hp = 60 + wave * 14; boss = { k: 'boss', x: W / 2, y: -90, hp, max: hp, t: 0, r: 62, s: 1 }; foes.push(boss); say('Queen Beetle!'); sfx('bad'); return; } say('Wave ' + wave); const n = 7 + Math.min(16, wave * 2), f = wave % 4;
    for (let i = 0; i < n; i++) { const k = wave > 2 && i % 5 === 4 ? 'gun' : wave > 1 && i % 4 === 3 ? 'dive' : 'bug'; queue.push({ at: i * (f === 1 ? .34 : .46), k, x: f === 1 ? 60 + (i % 5) * 80 : f === 2 ? (i % 2 ? 90 : W - 90) : f === 3 ? 50 + Math.random() * (W - 100) : W / 2 + Math.sin(i) * 130, m: f }); }
  }
  function add(q) { const hp = { bug: 2, dive: 2, gun: 6 }[q.k] + Math.floor(wave / 5); foes.push({ k: q.k, x: q.x, x0: q.x, y: -30, hp, t: Math.random() * 2, r: q.k === 'gun' ? 24 : 18, m: q.m, v: q.k === 'gun' ? 60 : 92 + wave * 4 }); }
  function boom(a, b, n, c) { for (let i = 0; i < n; i++) { const r = Math.random() * 6.28, s = 40 + Math.random() * 190; bits.push({ x: a, y: b, a: Math.cos(r) * s, b: Math.sin(r) * s, t: .3 + Math.random() * .5, c: c[i % c.length], r: 2 + Math.random() * 5 }); } }
  function hurt() { if (safe > 0 || state !== 'run') return; if (shield > 0) { shield = 0; safe = 1; sfx('drop'); return; } lives--; safe = 2.2; gun = Math.max(1, gun - 1); boom(me.x, me.y, 24, ['#ffc93c', '#ff6a4d', '#fff']); show(); if (lives) { sfx('bad'); return; } state = 'over'; sfx('lose'); setTimeout(() => state === 'over' && Play.message('Back to the nest', `You reached wave ${wave} and scored ${score}.`, 'Fly again', begin, extra ? {} : { reward: { label: 'one more life', give: () => { extra = true; lives = 1; safe = 3; bolts = []; state = 'run'; show(); } } }), 800); }
  function kill(f) { f.dead = true; hits++; const pts = { bug: 10, dive: 15, gun: 30, boss: 400 }[f.k]; score += pts; boom(f.x, f.y, f.k === 'boss' ? 90 : 14, f.k === 'boss' ? ['#ffc93c', '#e63b23', '#fff', '#8fe6e0'] : ['#8fe6e0', '#fff', '#5a8f9a']); sfx(f.k === 'boss' ? 'win' : 'good', .9 + Math.random() * .3); if (f.k === 'boss') { boss = null; bolts = []; gifts.push({ x: f.x - 30, y: f.y, k: 'gun' }, { x: f.x + 30, y: f.y, k: 'life' }); } else if (f.k === 'gun' && Math.random() < .5 || Math.random() < .07) gifts.push({ x: f.x, y: f.y, k: Math.random() < .55 ? 'gun' : Math.random() < .8 ? 'shield' : 'life' }); show(); }
  const h = Play.hold({ ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' });
  const bolt = (f, a, s) => bolts.push({ x: f.x, y: f.y + f.r * .5, a: Math.cos(a) * s, b: Math.sin(a) * s });
  function tick(dt) {
    const k = 330 * dt; if (h.left || h.right || h.up || h.down) aim = null; let dx = ((h.right ? 1 : 0) - (h.left ? 1 : 0)) * k, dy = ((h.down ? 1 : 0) - (h.up ? 1 : 0)) * k; if (aim) { dx = (aim.x - me.x) * Math.min(1, dt * 16); dy = (aim.y - me.y) * Math.min(1, dt * 16); }
    me.x = Math.max(24, Math.min(W - 24, me.x + dx)); me.y = Math.max(120, Math.min(H - 34, me.y + dy)); me.b += (Math.max(-1, Math.min(1, dx / k)) - me.b) * Math.min(1, dt * 10); safe -= dt; shield -= dt; rate -= dt;
    if (rate <= 0) { rate = .15; const a = [[0], [-7, 7], [-13, 0, 13], [-18, -6, 6, 18], [-22, -11, 0, 11, 22]][gun - 1]; for (const o of a) shots.push({ x: me.x + o, y: me.y - 24, a: o * 2.6 }); sfx('tap', 2.2); }
    if (!foes.length && !queue.length) { wait -= dt; if (wait <= 0) { wait = 1.3; next(); } } queue = queue.filter(q => { if ((q.at -= dt) > 0) return true; add(q); return false; });
    for (const s of shots) { s.y -= 640 * dt; s.x += s.a * dt; for (const f of foes) if (!f.dead && Math.hypot(f.x - s.x, f.y - s.y) < f.r + 6) { s.dead = true; f.f = .07; if (--f.hp <= 0) kill(f); else boom(s.x, s.y, 2, ['#fff3a6']); break; } }
    for (const f of foes) {
      f.t += dt; f.f -= dt;
      if (f.k === 'boss') { f.y += (120 - f.y) * dt * 1.2; f.x = W / 2 + Math.sin(f.t * .8) * 130; f.c = (f.c ?? 2) - dt; if (f.c <= 0) { const rage = f.hp < f.max / 2, n = 6 + Math.floor(wave / 5); f.q = (f.q || 0) + 1; f.c = rage ? 1 : 1.5; if (f.q % 3) for (let i = 0; i < n; i++) bolt(f, .5 + i * 2.14 / (n - 1), 150 + wave * 2); else { const a = Math.atan2(me.y - f.y, me.x - f.x); for (const o of [-.16, 0, .16]) bolt(f, a + o, 230); } sfx('move', .6); } }
      else if (f.k === 'dive') { if (f.y > 130 && !f.go) { f.go = true; const a = Math.atan2(me.y - f.y, me.x - f.x); f.a = Math.cos(a) * 270; f.b = Math.max(140, Math.sin(a) * 270); } if (f.go) { f.x += f.a * dt; f.y += f.b * dt; } else f.y += f.v * dt; }
      else { f.y += f.v * dt; f.x = f.x0 + Math.sin(f.t * 2.2) * (f.k === 'gun' ? 26 : 44); if (f.k === 'gun') { f.c = (f.c ?? 1) - dt; if (f.c <= 0 && f.y < H * .6) { f.c = 1.7; bolt(f, Math.atan2(me.y - f.y, me.x - f.x), 180 + wave * 3); } } }
      if (Math.hypot(f.x - me.x, f.y - me.y) < f.r + 13) { if (f.k !== 'boss' && safe <= 0) { f.dead = true; boom(f.x, f.y, 10, ['#8fe6e0']); } hurt(); }
    }
    for (const b of bolts) { b.x += b.a * dt; b.y += b.b * dt; if (Math.hypot(b.x - me.x, b.y - me.y) < 14) { b.dead = true; hurt(); } }
    for (const g of gifts) { g.y += 105 * dt; if (Math.hypot(g.x - me.x, g.y - me.y) < 34) { g.dead = true; sfx('great'); score += 20; if (g.k === 'gun') { gun = Math.min(5, gun + 1); say('More seeds!'); } if (g.k === 'shield') { shield = 9; say('Shield up!'); } if (g.k === 'life') { lives = Math.min(5, lives + 1); say('Extra life!'); } show(); } }
    shots = shots.filter(s => !s.dead && s.y > -20); foes = foes.filter(f => !f.dead && f.y < H + 40 && f.x > -60 && f.x < W + 60); bolts = bolts.filter(b => !b.dead && b.y < H + 20 && b.y > -40 && b.x > -20 && b.x < W + 20); gifts = gifts.filter(g => !g.dead && g.y < H + 30);
  }
  function plane(t) {
    if (safe > 0 && Math.sin(t * 40) > .2) return; p.at(me.x, me.y, [1 - Math.abs(me.b) * .18, 1], me.b * .12, () => {
      p.p('#ffb01f', -5, 26, 5, 26, 0, 38 + Math.random() * 10); p.d('#d98a00', 'M-6 2-36 16-34 24-6 18zM6 2 36 16 34 24 6 18z'); p.d('#ffb01f', 'M-6-2-36 12-34 18-6 14zM6-2 36 12 34 18 6 14z'); p.d('#d98a00', 'M-4 20-16 30-14 34H14L16 30 4 20z'); p.d('#ffc93c', 'M0-34Q14-16 10 14L6 28H-6L-10 14Q-14-16 0-34'); p.d('#e63b23', 'M0-40-6-26H6z'); p.e(0, -8, 5.5, 9, '#bff0f4'); for (const k of [-24, 24]) { p.c(k, 14, 3, '#e63b23'); }
    }); if (shield > 0) { x.globalAlpha = shield < 2 && Math.sin(t * 16) > 0 ? .2 : .5; x.strokeStyle = '#8fe6e0'; x.lineWidth = 5; x.beginPath(); x.arc(me.x, me.y, 42, 0, 7); x.stroke(); x.globalAlpha = 1; }
  }
  function beetle(f, t) {
    const c = f.f > 0 ? ['#fff', '#fff', '#fff'] : { bug: ['#e8573a', '#b33a1c', '#ffc93c'], dive: ['#a05ae0', '#6a2fa8', '#8fe6e0'], gun: ['#5a7a8a', '#38515e', '#ff6a8a'], boss: ['#d8a02a', '#a06a10', '#e63b23'] }[f.k], s = f.r / 18;
    p.at(f.x, f.y, s, f.go ? Math.atan2(f.b, f.a) - 1.57 : Math.sin(f.t * 2.2) * .12, () => { const w = Math.sin(t * 40) * 4; x.globalAlpha = .65; p.e(-20, -4 + w, 13, 6, '#e8fbff', -.5); p.e(20, -4 + w, 13, 6, '#e8fbff', .5); x.globalAlpha = 1; for (const k of [-1, 1]) p.l('#2b1238', 2.4, k * 9, 8, k * 17, 15, k * 14, 21); p.e(0, 0, 15, 17, c[1]); p.e(0, -2, 14, 15, c[0]); p.l(c[1], 2.4, 0, -16, 0, 8); p.c(-6, -5, 3, c[2]); p.c(6, -5, 3, c[2]); p.c(-7, 3, 2.2, c[2]); p.c(7, 3, 2.2, c[2]); p.e(0, 13, 10, 7, '#3a2740'); p.c(-4, 14, 3, '#fff'); p.c(4, 14, 3, '#fff'); p.c(-4, 15, 1.4, '#2b1238'); p.c(4, 15, 1.4, '#2b1238'); if (f.k === 'boss') p.d('#ffe14d', 'M-10-18-12-30-5-24 0-32 5-24 12-30 10-18z'); if (f.k === 'gun') p.r(-3, 17, 6, 9, 2, '#23202c'); });
    if (f.k === 'boss') { p.r(70, 14, 300, 12, 6, '#2b123890'); p.r(72, 16, 296 * Math.max(0, f.hp / f.max), 8, 4, '#ff5a4d'); }
  }
  function draw(t) {
    const q = (Math.max(0, wave - 1) % 15) / 15, S = [['#4aa8e0', '#bfe8f4'], ['#f0705a', '#ffd9a0'], ['#241a5c', '#7a4a9c']][Math.floor((Math.max(1, wave) - 1) / 5) % 3]; p.sky(W, H, ...S); const d = t * 60;
    for (let i = 0; i < 6; i++) { const y = ((i * 170 + d * 1.1) % 1020) - 200, a = i * 131 % 380 - 30, c = '#ffffff' + (S[0] === '#241a5c' ? '30' : '90'); p.c(a, y, 30, c); p.c(a + 40, y - 14, 40, c); p.c(a + 84, y, 28, c); } if (S[0] === '#241a5c') for (let i = 0; i < 50; i++) p.c(i * 89 % W, (i * 61 + d * .5) % H, 1.4, '#fff');
    for (const g of gifts) { const c = { gun: '#ffb01f', shield: '#38b8b8', life: '#ff5a7a' }[g.k]; p.c(g.x, g.y, 19, '#fff'); p.c(g.x, g.y, 16, c); if (g.k === 'life') p.d('#fff', `M${g.x} ${g.y + 9}c-15-9-11-19-4-18q3 0 4 4q1-4 4-4c7-1 11 9-4 18`); else if (g.k === 'gun') for (const o of [-6, 0, 6]) p.e(g.x + o, g.y + Math.abs(o) * .5, 2.4, 6, '#fff'); else p.d('#fff', `M${g.x} ${g.y - 10}l9 4q0 11-9 16q-9-5-9-16z`); }
    for (const s of shots) p.e(s.x, s.y, 3.2, 9, '#fff3a6'); for (const f of foes) beetle(f, t); if (state !== 'over') plane(t); for (const b of bolts) { p.c(b.x, b.y, 8, '#e63b23'); p.c(b.x, b.y, 4.5, '#ffe48a'); }
    for (const b of bits) { x.globalAlpha = Math.min(1, b.t * 2); p.c(b.x, b.y, b.r, b.c); } x.globalAlpha = 1; if (said) { x.globalAlpha = Math.min(1, said.t * 2); p.t(said.s, W / 2, 230, 44, '#fff', 'center', '#2b1238'); x.globalAlpha = 1; }
  }
  setup(); let off = null;
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); cv.c.setPointerCapture(e.pointerId); const a = cv.at(e); off = e.pointerType === 'mouse' ? { x: 0, y: 0 } : { x: me.x - a.x, y: me.y - a.y }; aim = { x: a.x + off.x, y: a.y + off.y }; });
  cv.c.addEventListener('pointermove', e => { const a = cv.at(e); if (e.pointerType === 'mouse') aim = a; else if (off) aim = { x: a.x + off.x, y: a.y + off.y }; }); for (const n of ['pointerup', 'pointercancel']) cv.c.addEventListener(n, () => { off = null; });
  Play.loop((dt, t) => { if (state === 'run') tick(dt); if (said && (said.t -= dt) <= 0) said = null; bits = bits.filter(b => { b.x += b.a * dt; b.y += b.b * dt; return (b.t -= dt) > 0; }); draw(t); });
  Play.on('new', begin); Play.message('Ready for takeoff?', 'Slide your finger or mouse to fly. Your plane shoots seeds by itself.', 'Start', begin, { ad: false });
  window.game = { get s() { return { me, foes, bolts, gifts, wave, score, lives, state, gun, safe, boss }; }, set aim(a) { aim = a; }, tick, begin };
}
