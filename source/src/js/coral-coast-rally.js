{
  const { $, store, sfx, stat } = Play, W = 640, H = 460, SEG = 200, ROAD = 2000, LAPS = 3, DRAW = 110, DEPTH = 1 / Math.tan(.87), CAM = 1000, MAX = 11400;
  const cv = Play.canvas(W, H, 'Coral Coast Rally: a road race along the sea'), x = cv.x, p = Play.pen(x);
  const THEME = [
    { n: 'Coral Bay', sky: ['#4fc3e8', '#c9f2f0', '#fff1c9'], g: ['#f3d58c', '#ecca78'], r: ['#6b6473', '#655e6d'], sea: '#2ba6c4', k: 'palm' },
    { n: 'Pine Pass', sky: ['#7db7ee', '#d9ecff', '#f2ffe0'], g: ['#79b85a', '#6fae51'], r: ['#5e6472', '#585e6c'], sea: '#6f8fb0', k: 'pine' },
    { n: 'Sunset Mesa', sky: ['#6a3a8c', '#f0705a', '#ffcf70'], g: ['#d98a4a', '#cf7f40'], r: ['#5a4660', '#54405a'], sea: '#a8447c', k: 'cactus' },
    { n: 'Neon Harbor', sky: ['#140f3a', '#3a2370', '#c2408c'], g: ['#2a2456', '#251f4e'], r: ['#3c3866', '#37335f'], sea: '#4a2f86', k: 'lamp' }];
  const CARS = ['#3f9ae8', '#ffc62e', '#6fb23a', '#a05ae0', '#ff8ac2', '#f28a24', '#e6e3ee'];
  let track, segs, len, pos, px, v, cars, state = 'ready', count, time, boost, fuel, place, lean, shells, shake, bg, finish;
  function build(t) {
    const r = Play.rng(t * 91 + 7); segs = []; let y = 0; const ease = (a, b, u) => a + (b - a) * (.5 - Math.cos(u * Math.PI) / 2);
    const add = (a, h, b, c, hill) => { const y0 = y, n = a + h + b; for (let i = 0; i < n; i++) { const q = i < a ? c * (i / a) ** 2 : i < a + h ? c : ease(c, 0, (i - a - h) / b); segs.push({ c: q, y: ease(y0, y0 + hill, i / n), d: [] }); } y = y0 + hill; };
    add(30, 30, 20, 0, 0); for (let i = 0; i < 9; i++) { const c = (r() < .5 ? -1 : 1) * (1.6 + r() * (2 + t * .5)); add(24, 24 + Math.floor(r() * 26), 24, r() < .22 ? 0 : c, (r() - .5) * 2600); if (r() < .4) add(16, 20, 16, -c * .8, 0); } add(30, 20, 30, 0, -y);
    segs.forEach((s, i) => { if (i % 7 === 0) s.d.push([r() < .5 ? -1.35 - r() * 1.6 : 1.35 + r() * 1.6, THEME[t].k]); if (i % 38 === 20) s.d.push([r() < .5 ? -1.5 : 1.5, 'sign', s.c]); if (i % 46 === 34) { const a = (r() - .5) * 1.3; for (let k = 0; k < 3; k++) if (segs[i + k * 3]) segs[i + k * 3].shell = a; } if (i % 160 === 90) s.boost = (r() - .5) * 1.1; });
    len = segs.length * SEG;
  }
  function setup(t) {
    track = t; build(t); pos = 0; px = 0; v = 0; boost = 0; fuel = 1; time = 0; lean = 0; shells = 0; shake = 0; bg = 0; finish = 0; count = 3.6;
    cars = CARS.map((c, i) => ({ c, z: (7 - i) * SEG * 2.4 + 900, x: i % 2 ? .45 : -.45, w: i % 2 ? .45 : -.45, v: MAX * (.83 + t * .02 + (6 - i) * .013), s: 0, k: i * 1.7 })); place = 8; $('track').value = t; stat('shells', 0); stat('boost', 1); show();
  }
  const show = () => { stat('place', place + '/8'); stat('lap', Math.min(LAPS, Math.floor(pos / len) + 1) + '/' + LAPS); stat('time', time.toFixed(1)); };
  function begin() { Play.hide(); state = 'run'; }
  function open(t) { setup(t); state = 'ready'; store.set('track', t); Play.message(THEME[t].n, 'Three laps against seven cars. Finish in the top three to open the next road.', 'Start', begin, { ad: false }); }
  const h = Play.hold({ ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowDown: 'brake', s: 'brake', ArrowUp: 'boost', w: 'boost', ' ': 'boost' }, [['left', '◀', 'Steer left'], ['brake', 'Brake', 'Brake'], ['boost', 'Boost', 'Boost'], ['right', '▶', 'Steer right']], n => { if (n === 'boost' && state === 'run' && fuel >= 1 && count <= 0) { fuel--; boost = 1.7; sfx('great', .8); stat('boost', fuel); } });
  function tick(dt) {
    if (count > 0) { const a = Math.ceil(count); count -= dt; if (Math.ceil(count) !== a && a <= 4) sfx(count <= 0 ? 'great' : 'tap', count <= 0 ? 1.2 : 1); if (count > 0) return; }
    if (!finish) time += dt; boost -= dt; const seg = segs[Math.floor(pos / SEG) % segs.length], k = v / MAX, off = Math.abs(px) > 1.02, top = finish ? MAX * .5 : boost > 0 ? MAX * 1.24 : off ? MAX * .38 : MAX;
    const steer = finish ? -px * .8 : (h.right ? 1 : 0) - (h.left ? 1 : 0); lean += (steer - lean) * Math.min(1, dt * 9); px += steer * dt * 2.1 * Math.min(1, k * 1.4) - seg.c * k * k * dt * .27; px = Math.max(-2, Math.min(2, px));
    v += v < top ? (boost > 0 ? 9000 : 4700) * dt : -(off ? 9500 : 4200) * dt; if (v < 0) v = 0; if (h.brake && !finish) v = Math.max(0, v - 13000 * dt); bg += seg.c * k * dt * 46; if (off && k > .3) shake = .12;
    const z0 = pos; pos += v * dt; const me = pos + 900;
    for (let i = Math.floor(z0 / SEG); i < Math.floor(pos / SEG); i++) { const s = segs[(i + 5) % segs.length], lap = Math.floor((i + 5) / segs.length); if (s.shell !== undefined && s.sl !== lap && Math.abs(s.shell - px) < .3) { s.sl = lap; shells++; stat('shells', shells); sfx('good', 1.2); if (shells % 10 === 0) { fuel++; stat('boost', fuel); } } if (s.boost !== undefined && s.bl !== lap && Math.abs(s.boost - px) < .36) { s.bl = lap; boost = Math.max(boost, 1.2); sfx('great', .8); } }
    for (const c of cars) {
      const ahead = c.z - me, want = c.v * (1 + Math.max(-.05, Math.min(.16, -ahead / 90000))); c.s += (Math.min(want, MAX * (count > -2 ? .9 : 1.16)) - c.s) * dt * 1.2; c.z += c.s * dt;
      const q = segs[Math.floor(c.z / SEG) % segs.length]; for (const o of cars) if (o !== c && o.z > c.z && o.z - c.z < 1500 && Math.abs(o.x - c.x) < .4 && o.s < c.s + 400) c.w = o.x > 0 ? -.5 : .5; if (Math.random() < dt * .2) c.w = (Math.random() - .5) * 1.3; c.x += (c.w - c.x) * dt * 1.1 - q.c * dt * .006;
      const d = c.z - me; if (Math.abs(d) < 330 && Math.abs(c.x - px) < .36) { if (d > 0 && v > c.s) { v = c.s * .86; c.s *= 1.06; sfx('bad', 1.4); shake = .25; } px += (px >= c.x ? 1 : -1) * dt * 2; }
    }
    const was = place; place = finish || 1 + cars.filter(c => c.z > me).length; if (place < was && !finish) sfx('good', 1.4);
    if (!finish && pos >= len * LAPS) {
      finish = place; const b = store.get('time-' + track, 0), good = finish < 4; if (!b || time < b) store.set('time-' + track, +time.toFixed(1)); if (good && track < 3) store.set('open', Math.max(store.get('open', 0), track + 1)); opens(); sfx(good ? 'win' : 'lose'); const t = track, f = finish;
      setTimeout(() => { if (finish && t === track && state === 'run') { state = 'over'; Play.message(['', 'You won the rally!', 'Second place!', 'Third place!'][f] || 'Finished in place ' + f, `${THEME[t].n} in ${time.toFixed(1)} seconds with ${shells} shells.${!b || time < b ? ' That is your best time here.' : ''}`, good && t < 3 ? 'Next road' : 'Race again', () => open(good && t < 3 ? t + 1 : t)); } }, 1800);
    }
    shake -= dt; show();
  }
  const opens = () => { [...$('track').options].forEach((o, i) => { o.disabled = i > store.get('open', 0); }); };
  const mixc = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  function car(a, b, w, c, tilt, me) {
    p.at(a, b, w / 100, 0, () => {
      p.e(0, 0, 54, 8, '#0004'); p.r(-48, -24, 20, 26, 6, '#23202c'); p.r(28, -24, 20, 26, 6, '#23202c'); x.transform(1, 0, tilt * .12, 1, 0, 0); const dk = mixc(c, '#1a1030', .35);
      p.r(-46, -40, 92, 30, 12, dk); p.r(-46, -44, 92, 24, 12, c); p.d(c, 'M-34-42Q-30-70-20-70H20Q30-70 34-42z'); p.d('#1f2a44', 'M-27-44Q-24-64-17-64H17Q24-64 27-44z'); p.d('#8fd6f0', 'M-24-46Q-21-61-15-61H-2L-9-46z');
      p.r(-50, -58, 100, 8, 4, dk); p.r(-42, -36, 17, 10, 4, h.brake && me ? '#ff2a2a' : '#ff6a5a'); p.r(25, -36, 17, 10, 4, h.brake && me ? '#ff2a2a' : '#ff6a5a'); p.r(-18, -34, 36, 12, 4, '#fff3df'); if (me) { p.r(-5, -70, 10, 28, 2, '#fff3df'); if (boost > 0) for (const k of [-22, 22]) { p.p('#ffb01f', k - 8, -12, k + 8, -12, k, 12 + Math.random() * 16); p.p('#fff3a6', k - 4, -12, k + 4, -12, k, 2 + Math.random() * 8); } }
    });
  }
  function deco(k, a, b, s, arg) {
    p.at(a, b, s, 0, () => {
      if (k === 'palm') { p.s('#8a5a2c', 14, 'M0 0Q-10-90 10-170'); for (const [q, w] of [[-80, -140], [-60, -205], [20, -225], [85, -195], [90, -130]]) p.s('#2f9a56', 16, `M10-170Q${q * .6} ${w - 30} ${q} ${w + 18}`); p.c(2, -160, 9, '#7a3e1d'); p.c(20, -158, 9, '#7a3e1d'); }
      if (k === 'pine') { p.r(-8, -40, 16, 40, 2, '#6b4020'); for (const [q, w] of [[60, -30], [48, -85], [34, -138]]) p.p('#2c6b46', -q, w, q, w, 0, w - 90); p.p('#3f8a58', 0, -228, 34, -138, 6, -138); }
      if (k === 'cactus') { p.s('#3f7a46', 30, 'M0 0V-120'); p.s('#3f7a46', 20, 'M0-50Q-50-50-48-95M0-65Q50-65 46-120'); p.c(0, -138, 9, '#ff6a8a'); }
      if (k === 'lamp') { p.r(-5, -190, 10, 190, 4, '#8a7ad0'); p.r(-34, -204, 68, 16, 8, '#57f0e0'); x.globalAlpha = .25; p.c(0, -196, 60, '#57f0e0'); x.globalAlpha = 1; }
      if (k === 'sign') { p.r(-6, -60, 12, 60, 2, '#5a4660'); p.r(-62, -130, 124, 74, 10, '#fff3df'); p.r(-54, -122, 108, 58, 6, '#e63b23'); const f = arg > .4 ? 1 : arg < -.4 ? -1 : 0; if (f) for (const q of [-24, 8]) p.l('#fff', 11, (q) * f, -112, (q + 18) * f, -93, q * f, -74); else p.t('GO', 0, -80, 38, '#fff'); }
    });
  }
  function draw(t) {
    const T = THEME[track], HZ = 206; x.save(); if (shake > 0 && !Play.reduced) x.translate(0, Math.sin(t * 90) * 3);
    p.sky(W, HZ + 30, ...T.sky); if (track === 3) for (let i = 0; i < 40; i++) p.c(i * 97 % W, i * 41 % 130, 1.4, '#fff'); p.c(470 - bg * .12 % 100, 96, 38, track === 3 ? '#f6e9ff' : '#fff6d8');
    for (const [k, c, hh] of [[.4, mixc(T.sky[2], T.sea, .5), 60], [.8, T.sea, 34]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, HZ + 40); for (let a = 0; a <= W; a += 16) x.lineTo(a, HZ + 12 - hh * (.55 + .45 * Math.sin((a + bg * k * 3) / 74) * Math.cos((a + bg * k * 3) / 41))); x.lineTo(W, HZ + 40); x.fill(); }
    p.r(0, HZ + 6, W, H, 0, T.g[0]); const bi = Math.floor(pos / SEG), base = segs[bi % segs.length], pc = pos % SEG / SEG, ey = CAM + base.y + ((segs[(bi + 1) % segs.length].y - base.y) * pc); let max = H + 60, cx = 0, dx = -base.c * pc; const P = [], byS = new Map();
    for (const c of cars) { const i = Math.floor(c.z / SEG); if (i >= bi && i < bi + DRAW) byS.has(i) ? byS.get(i).push(c) : byS.set(i, [c]); }
    const pj = (wx, y, z) => { const s = DEPTH / Math.max(1, z); return { x: W / 2 + s * wx * W / 2, y: HZ - s * (y - ey) * H / 2 * 1.1, w: s * ROAD * W / 2 }; };
    for (let n = 0; n < DRAW; n++) {
      const i = bi + n, s = segs[i % segs.length], s2 = segs[(i + 1) % segs.length], z1 = i * SEG - pos, a = pj(cx - px * ROAD * .5, s.y, z1), b = pj(cx + dx - px * ROAD * .5, s2.y, z1 + SEG); P.push({ a, b, s, i, clip: max }); cx += dx; dx += s.c; if (z1 < 60 || b.y >= max || b.y >= a.y) continue;
      const m = Math.min(a.y, max), g = Math.floor(i / 4) % 2; p.r(0, b.y - 1, W, m - b.y + 1, 0, T.g[g]); const quad = (l, r, c) => p.p(c, a.x + a.w * l, a.y, a.x + a.w * r, a.y, b.x + b.w * r, b.y - 1, b.x + b.w * l, b.y - 1);
      quad(-.58, .58, g ? '#fff3df' : track === 3 ? '#57f0e0' : '#e63b23'); quad(-.5, .5, T.r[g]); if (g) { quad(-.175, -.16, '#fff9'); quad(.16, .175, '#fff9'); } if (i % segs.length < 3 && i > 5) for (let k = 0; k < 8; k++) quad(-.5 + k / 8, -.375 + k / 8, (k + i) % 2 ? '#fff' : '#23202c'); if (s.boost !== undefined) quad(s.boost / 2 - .09, s.boost / 2 + .09, '#ffb01f'); max = Math.min(max, b.y);
    }
    for (let n = DRAW - 1; n > 0; n--) {
      const { a, s, i, clip } = P[n]; if (a.w <= 0 || i * SEG - pos < 300) continue; const k = a.w / 1500; x.save(); if (clip < H) { x.beginPath(); x.rect(0, 0, W, clip); x.clip(); }
      for (const [o, d, r] of s.d) if (a.x + a.w * o / 1.6 > -200 && a.x + a.w * o / 1.6 < W + 200) deco(d, a.x + a.w * o / 1.7, a.y, k * 2.1, r); if (s.shell !== undefined && s.sl !== Math.floor(i / segs.length)) p.at(a.x + a.w * s.shell / 2, a.y - k * 60, k * 2, 0, () => { p.d('#ff8ac2', 'M0 16C-34 4-30-28 0-28S34 4 0 16'); p.s('#fff3df', 4, 'M0 12V-20M-4 12-16-14M4 12 16-14'); });
      for (const c of byS.get(i) || []) { const f = c.z % SEG / SEG, b = P[n].b, q = a.y + (b.y - a.y) * f, w = a.w + (b.w - a.w) * f; if (c.z - pos > 620) car(a.x + (b.x - a.x) * f + w * c.x / 2, q, w * .2, c.c, 0); } x.restore();
    }
    car(W / 2 + lean * 14, H - 26 + (v > 500 ? Math.sin(t * 40) * 1.2 : 0), 128, '#e8412e', lean, true); x.restore();
    if (boost > 0) for (let i = 0; i < 12; i++) { const a = i * .52 + t; p.l('#ffffff70', 3, W / 2 + Math.cos(a) * 260, 220 + Math.sin(a) * 190, W / 2 + Math.cos(a) * 340, 220 + Math.sin(a) * 250); }
    p.r(14, 14, 132, 40, 14, '#2b1238c0'); p.t(Math.round(v / 52) + ' km/h', 80, 42, 23, '#fff3df'); p.r(W - 146, 14, 132, 40, 14, '#2b1238c0'); p.t(place + ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th'][place], W - 112, 43, 27, '#ffc93c'); p.r(W - 78, 30, 52, 8, 4, '#ffffff30'); p.r(W - 78, 30, 52 * Math.min(1, pos / len / LAPS), 8, 4, '#ffc93c');
    if (state === 'run' && count > -.8) p.t(count > 3 ? 'Ready' : count > 0 ? Math.ceil(count) : 'Go!', W / 2, 176, 88, '#ffc93c', 'center', '#2b1238');
  }
  opens(); $('track').addEventListener('change', () => { $('track').blur(); open(+$('track').value); }); open(Math.min(store.get('track', 0), store.get('open', 0)));
  Play.loop((dt, t) => { if (state === 'run' || state === 'over') tick(state === 'over' ? 0 : dt); draw(t); });
  Play.on('new', () => open(track));
  window.game = { get s() { return { pos, px, v, place, state, time, cars, len, count, finish, track, segs, shells }; }, h, tick, open, begin };
}
