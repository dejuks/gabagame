{
  const { $, store, sfx, stat, say } = Play, W = 560, H = 600, D = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
  const cv = Play.canvas(W, H, 'Parking Pickle parking lot'), x = cv.x, PAINT = [['#e8412e', '#a82413'], ['#ffc62e', '#c98a08'], ['#3f9ae8', '#1f64b0'], ['#f4f0e6', '#b9b2a2'], ['#ff8ac2', '#c44a86'], ['#8a5be0', '#5a34a6'], ['#ff8a3a', '#bf5710'], ['#35b8b0', '#1c7a76']];
  let cars, level, n, S, OX, OY, dents, state, moving, puffs, tip, start0, done, cur = null;
  const at = (g, c, r) => c >= 0 && r >= 0 && c < n && r < n ? g[r * n + c] : null;
  const body = v => Array.from({ length: v.len }, (_, k) => [v.c + D[v.d][0] * -k, v.r + D[v.d][1] * -k]); // the front square comes first
  const path = v => { const p = []; let [c, r] = [v.c + D[v.d][0], v.r + D[v.d][1]]; while (c >= 0 && r >= 0 && c < n && r < n) { p.push([c, r]); c += D[v.d][0]; r += D[v.d][1]; } return p; };
  const grid = l => { const g = Array(n * n).fill(-1); l.forEach((v, i) => { if (!v.out) body(v).forEach(([c, r]) => { g[r * n + c] = i; }); }); return g; };
  // Cars are parked one by one, each with a clear way out at that moment. Leaving in reverse order always works.
  function build(l) {
    n = Math.min(10, 6 + Math.floor(l / 3)); const goal = Math.min(34, 7 + l * 2); let best = [];
    for (let k = 0; k < 6; k++) {
      const R = Play.rng(l * 991 + k * 17), out = [], g = Array(n * n).fill(-1), ways = [];
      for (let miss = 0; out.length < goal && miss < 40;) {
        let pick = null, top = -1; for (let q = 0; q < 90; q++) {
          const v = { c: Math.floor(R() * n), r: Math.floor(R() * n), d: 'URDL'[Math.floor(R() * 4)], len: R() < .2 ? 3 : 2 }, b = body(v); if (b.some(([c, r]) => c < 0 || r < 0 || c >= n || r >= n || g[r * n + c] >= 0) || path(v).some(([c, r]) => g[r * n + c] >= 0)) continue;
          const hits = ways.filter(w => !w.shut && b.some(([c, r]) => w.has(r * n + c))).length, s = hits * 2 + Math.min(4, path(v).length) * .35 + R() * .6; if (s > top) { top = s; pick = v; } }
        if (!pick) { miss++; continue; } pick.p = Math.floor(R() * PAINT.length); out.push(pick); body(pick).forEach(([c, r]) => { g[r * n + c] = 1; ways.forEach(w => { if (w.has(r * n + c)) w.shut = true; }); }); ways.push(new Set(path(pick).map(([c, r]) => r * n + c)));
      } if (out.length > best.length) best = out; if (best.length === goal) break;
    } const p = best.find(v => v.len === 3) || best[0]; p.pickle = true; return best;
  }
  const show = () => { stat('level', level); stat('left', cars.filter(v => !v.out).length); stat('dents', '♥'.repeat(Math.max(0, 3 - dents)) || '0'); $('s-dents').setAttribute('aria-label', 3 - dents + ' bumps left'); };
  function open(l) { level = l; store.set('level', l); start0 = build(l); S = Math.floor((W - 72) / n); OX = (W - S * n) / 2; OY = (H - S * n) / 2; reset(); }
  function reset() { cars = start0.map(v => ({ ...v, out: false, o: 0 })); dents = 0; state = 'run'; moving = []; puffs = []; tip = null; cur = null; Play.hide(); show(); }
  function free(i) { const v = cars[i], g = grid(cars); let k = 0; for (const [c, r] of path(v)) { if (g[r * n + c] >= 0) return [k, g[r * n + c]]; k++; } return null; }
  function go(i) {
    const v = cars[i]; if (state !== 'run' || v.out || v.busy || Play.open) return; tip = null; const b = free(i); v.busy = true;
    if (b) { moving.push({ v, bump: b[0] * S + S * .1, hit: cars[b[1]], t: 0 }); dents++; show(); return; }
    v.out = true; moving.push({ v, s: 60 }); sfx('move', .7); say('Car away'); show(); if (cars.every(q => q.out)) { state = 'won'; const l = level; sfx('win'); store.set('level', l + 1); setTimeout(() => state === 'won' && l === level && Play.message('Lot cleared!', `Everyone is on their way home${dents ? `, with ${dents} ${dents === 1 ? 'bump' : 'bumps'}` : ' without a scratch'}.`, 'Next lot', () => open(l + 1)), 1000); }
  }
  function tick(dt) {
    moving = moving.filter(m => {
      const v = m.v; if (m.bump !== undefined) { m.t += dt; const T = .16 + m.bump / 1400, k = m.t / T; v.o = k < 1 ? m.bump * k * k : m.bump * Math.max(0, 1 - (k - 1) * .8); if (k >= 1 && !m.hitDone) { m.hitDone = true; m.hit.shake = .3; sfx('bad'); const [c, r] = body(v)[0]; for (let i = 0; i < 8; i++) puffs.push({ x: OX + (c + .5) * S + D[v.d][0] * (v.o + S * .5), y: OY + (r + .5) * S + D[v.d][1] * (v.o + S * .5), a: Math.random() * 160 - 80, b: Math.random() * 160 - 80, t: .45, c: '#ffe14d' }); if (dents >= 3) { state = 'lost'; setTimeout(() => state === 'lost' && (sfx('lose'), Play.message('Too many bumps', 'Three bumps and the attendant steps in. Check the lane in front of each car.', 'Try again', reset)), 700); } } if (k >= 2.25) { v.o = 0; v.busy = false; return false; } return true; }
      m.s = Math.min(1500, m.s + 1900 * dt); v.o += m.s * dt; if (Math.random() < dt * 30) { const [c, r] = body(v).at(-1); puffs.push({ x: OX + (c + .5) * S + D[v.d][0] * (v.o - S * .5), y: OY + (r + .5) * S + D[v.d][1] * (v.o - S * .5), a: 0, b: 0, t: .4, c: '#ffffff90' }); } return v.o < W + 200;
    }); puffs = puffs.filter(p => { p.x += p.a * dt; p.y += p.b * dt; return (p.t -= dt) > 0; }); for (const v of cars) if (v.shake > 0) v.shake -= dt;
  }
  function car(v, i, t) {
    const L = v.len * S - 8, w = S - 13, a = { R: 0, D: 1.5708, L: 3.1416, U: 4.7124 }[v.d], [m, d] = v.pickle ? ['#6fb23a', '#417a1c'] : PAINT[v.p]; x.save(); x.translate(OX + (v.c + .5) * S + D[v.d][0] * v.o + (v.shake > 0 ? Math.sin(t * 70) * 3 : 0), OY + (v.r + .5) * S + D[v.d][1] * v.o); x.rotate(a); x.translate(S / 2 - 4, 0);
    if (tip === i || cur === i) { x.strokeStyle = tip === i ? '#ffe14d' : '#fff'; x.lineWidth = 5; x.beginPath(); x.roundRect(-L - 3, -w / 2 - 3, L + 6, w + 6, 14); x.stroke(); }
    x.fillStyle = '#00000038'; x.beginPath(); x.roundRect(-L + 2, -w / 2 + 4, L, w, 12); x.fill(); x.fillStyle = '#22202c'; for (const p of [-L + 9, -23]) for (const q of [-w / 2 - 3, w / 2 - 4]) x.fillRect(p, q, 14, 7); x.fillStyle = d; x.beginPath(); x.roundRect(-L, -w / 2, L, w, 12); x.fill(); x.fillStyle = m; x.beginPath(); x.roundRect(-L + 2, -w / 2 + 2, L - 4, w - 6, 11); x.fill();
    x.fillStyle = '#fff6c4'; x.beginPath(); x.roundRect(-6, -w / 2 + 4, 5, 9, 2); x.roundRect(-6, w / 2 - 14, 5, 9, 2); x.fill(); x.fillStyle = '#c22a1a'; x.fillRect(-L + 1, -w / 2 + 5, 4, 8); x.fillRect(-L + 1, w / 2 - 14, 4, 8);
    if (v.len === 3) { x.fillStyle = '#24344e'; x.beginPath(); x.roundRect(-S * .52, -w / 2 + 6, S * .2, w - 14, 4); x.fill(); x.fillStyle = v.pickle ? '#fff3df' : d; x.beginPath(); x.roundRect(-L + 8, -w / 2 + 5, L - S * .72, w - 12, 6); x.fill(); if (v.pickle) { x.fillStyle = '#4f9a28'; x.beginPath(); x.ellipse(-L * .62, -1, L * .2, w * .2, -.12, 0, 7); x.fill(); x.fillStyle = '#9bd65c'; for (const [p, q] of [[-.72, -3], [-.62, 3], [-.54, -4]]) { x.beginPath(); x.arc(L * p, q, 2.4, 0, 7); x.fill(); } } }
    else { x.fillStyle = '#24344e'; x.beginPath(); x.roundRect(-L * .43, -w / 2 + 6, S * .22, w - 14, 5); x.roundRect(-L * .88, -w / 2 + 7, S * .14, w - 16, 4); x.fill(); x.fillStyle = '#ffffff30'; x.beginPath(); x.roundRect(-L * .72, -w / 2 + 6, L * .27, w - 14, 5); x.fill(); }
    x.fillStyle = v.pickle ? '#fff' : ['#fff', '#4b3000', '#fff', '#3b3a44', '#5a1238', '#fff', '#fff', '#fff'][v.p]; const ax = v.len === 3 ? -S * .17 : -S * .22; x.beginPath(); x.moveTo(ax + 8, -1); x.lineTo(ax - 3, -9); x.lineTo(ax - 3, 7); x.fill(); x.restore();
  }
  function draw(t) {
    x.fillStyle = '#5f9a48'; x.beginPath(); x.roundRect(0, 0, W, H, 22); x.fill(); x.save(); x.clip(); for (const [a, b] of [[18, 26], [W - 20, 30], [20, H - 24], [W - 22, H - 26], [W / 2, 14], [W / 2 + 40, H - 12]]) { x.fillStyle = '#3f7a34'; x.beginPath(); x.arc(a, b + 3, 20, 0, 7); x.fill(); x.fillStyle = '#7dbb58'; x.beginPath(); x.arc(a - 3, b, 16, 0, 7); x.fill(); }
    const s = S * n; x.fillStyle = '#d9d3c4'; x.beginPath(); x.roundRect(OX - 12, OY - 12, s + 24, s + 24, 14); x.fill(); x.fillStyle = '#555b6b'; x.beginPath(); x.roundRect(OX - 5, OY - 5, s + 10, s + 10, 10); x.fill(); x.fillStyle = '#ffffff38'; for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { x.fillRect(OX + i * S - 6, OY + j * S - 1, 12, 2.5); x.fillRect(OX + i * S - 1, OY + j * S - 6, 2.5, 12); }
    cars.forEach((v, i) => { if (!v.out && !v.busy) car(v, i, t); }); moving.forEach(m => car(m.v, cars.indexOf(m.v), t)); for (const p of puffs) { x.globalAlpha = Math.min(1, p.t * 2.5); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 7 * (1.2 - p.t), 0, 7); x.fill(); } x.globalAlpha = 1; x.restore();
  }
  Play.loop((dt, t) => { tick(dt); draw(t); });
  cv.c.addEventListener('pointerdown', e => { e.preventDefault(); cur = null; const p = cv.at(e), g = grid(cars), i = at(g, Math.floor((p.x - OX) / S), Math.floor((p.y - OY) / S)); if (i !== null && i >= 0) go(i); });
  Play.keys(k => { const l = cars.map((v, i) => i).filter(i => !cars[i].out).sort((a, b) => cars[a].r - cars[b].r || cars[a].c - cars[b].c); if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowUp') { const i = l.indexOf(cur), s = /Right|Down/.test(k) ? 1 : -1; cur = l[(i + s + l.length) % l.length] ?? null; if (cur !== null) say(`Car facing ${{ U: 'up', R: 'right', D: 'down', L: 'left' }[cars[cur].d]}, row ${cars[cur].r + 1}, column ${cars[cur].c + 1}`); return true; } if ((k === ' ' || k === 'Enter') && cur !== null) { const c = cur; cur = null; go(c); return true; } });
  Play.on('new', reset); Play.on('first', () => open(1)); Play.on('hint', () => { const i = cars.findIndex((v, i) => !v.out && !v.busy && !free(i)); if (i >= 0) { tip = i; sfx('tap'); } }); open(store.get('level', 1));
  window.game = { get s() { return { cars, level, state, dents, n, moving }; }, go, free, build, open };
}
