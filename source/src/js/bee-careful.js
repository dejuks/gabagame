{
  const { $, store, sfx, stat, say } = Play;
  const SIZE = { small: [8, 9, 10], medium: [10, 12, 22], large: [12, 14, 34] }, W = 520, H = 560;
  const cv = Play.canvas(W, H, 'Bee Careful honeycomb'), x = cv.x;
  let cols, rows, bees, cells, state, time, flags, marking = false, size, R, OX, OY, cur = null, fx;
  const id = (c, r) => r * cols + c;
  // Honeycomb rows are offset, so each cell has six neighbors instead of eight.
  const near = i => { const c = i % cols, r = Math.floor(i / cols), o = r % 2; return [[c - 1, r], [c + 1, r], [c - 1 + o, r - 1], [c + o, r - 1], [c - 1 + o, r + 1], [c + o, r + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows).map(([a, b]) => id(a, b)); };
  const mid = i => { const c = i % cols, r = Math.floor(i / cols); return [OX + (c + .5 + (r % 2) / 2) * R * 1.732, OY + R + r * R * 1.5]; };
  const show = () => { stat('bees', bees - flags); stat('time', Play.clock(time)); const b = store.get('best-' + size, 0); stat('best', b ? Play.clock(b) : '–'); };
  function start(s = $('size').value) {
    size = s; [cols, rows, bees] = SIZE[s]; R = Math.min((W - 24) / ((cols + .5) * 1.732), (H - 24) / (rows * 1.5 + .5)); OX = (W - (cols + .5) * 1.732 * R) / 2; OY = (H - (rows * 1.5 + .5) * R) / 2;
    cells = Array.from({ length: cols * rows }, () => ({ bee: false, open: false, flag: false, n: 0, s: 0 })); state = 'fresh'; time = 0; flags = 0; fx = []; Play.hide(); show();
  }
  // Bees move in after the first tap, and never next to it.
  function hide(first) { const safe = new Set([first, ...near(first)]); Play.shuffle(cells.map((_, i) => i).filter(i => !safe.has(i))).slice(0, bees).forEach(i => { cells[i].bee = true; }); cells.forEach((c, i) => { c.n = near(i).filter(j => cells[j].bee).length; }); state = 'run'; }
  function open(i) {
    if (state === 'over' || Play.open) return; const c = cells[i]; if (c.flag) return; if (state === 'fresh') hide(i);
    if (c.open) { const nb = near(i); if (c.n && nb.filter(j => cells[j].flag).length === c.n) { const rest = nb.filter(j => !cells[j].open && !cells[j].flag); if (rest.length) { const b = rest.find(j => cells[j].bee); if (b !== undefined) return sting(b); rest.forEach(flood); sfx('good'); return check(); } } return; }
    if (c.bee) return sting(i); flood(i); sfx('tap', 1 + c.n * .1); say(c.n + ' bees nearby'); check();
  }
  function flood(i) { const q = [i]; let k = 0; for (const j of q) { const c = cells[j]; if (c.open || c.flag) continue; c.open = true; c.s = -Math.min(.5, k++ * .012); if (!c.n) q.push(...near(j).filter(m => !cells[m].open)); } }
  function flag(i) { if (state === 'over' || state === 'fresh' || Play.open) return; const c = cells[i]; if (c.open) return; c.flag = !c.flag; c.s = 0; flags += c.flag ? 1 : -1; sfx('move'); show(); }
  function sting(i) { state = 'over'; cells.forEach(c => { if (c.bee) { c.open = true; c.s = -Math.random() * .4; } }); cells[i].hit = true; sfx('lose'); setTimeout(() => state === 'over' && Play.message('Bzzz! Wrong cell', `You opened ${cells.filter(c => c.open && !c.bee).length} safe cells before waking the hive.`, 'Try again', () => start(size)), 1100); }
  function check() { if (cells.every(c => c.bee || c.open)) { state = 'over'; cells.forEach(c => { if (c.bee) c.flag = true; }); flags = bees; const k = 'best-' + size, b = store.get(k, 0); if (!b || time < b) store.set(k, time); show(); sfx('win'); setTimeout(() => state === 'over' && Play.message('Honey for everyone!', `You found all ${bees} bees in ${Play.clock(time)}.`, 'New hive', () => start(size)), 700); } }
  const hex = (a, b, r) => { x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(a + r * Math.sin(k * 1.0472), b - r * Math.cos(k * 1.0472)); x.closePath(); };
  function bee(a, b, r, t) { x.save(); x.translate(a, b + Math.sin(t * 12 + a) * r * .06); x.scale(r / 22, r / 22); x.fillStyle = '#ffffffd0'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 7, -9, 6, 9, s * .6, 0, 7); x.fill(); } x.fillStyle = '#ffc93c'; x.beginPath(); x.ellipse(0, 2, 13, 10, 0, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#2b1238'; x.fillRect(-4, -9, 4, 24); x.fillRect(4, -9, 4, 24); x.restore(); x.fillStyle = '#2b1238'; x.beginPath(); x.arc(-8, 0, 1.8, 0, 7); x.fill(); x.beginPath(); x.moveTo(12, 0); x.lineTo(18, 2); x.lineTo(12, 5); x.fill(); x.restore(); }
  const INK = ['', '#1f64b0', '#1d7a3c', '#c22a2a', '#6a2fb0', '#8a3f0c', '#2b1238'];
  function draw(t, dt) {
    x.fillStyle = '#a8620a'; x.beginPath(); x.roundRect(0, 0, W, H, 22); x.fill();
    cells.forEach((c, i) => {
      const [a, b] = mid(i); c.s = Math.min(.2, c.s + dt); const shut = !c.open || c.s < 0;
      if (shut) { hex(a, b + R * .07, R * .95); x.fillStyle = '#cf8408'; x.fill(); hex(a, b - R * .04, R * .92); x.fillStyle = '#ffb81f'; x.fill(); x.fillStyle = '#ffd977'; x.beginPath(); x.ellipse(a - R * .28, b - R * .46, R * .28, R * .13, -.5, 0, 7); x.fill(); }
      else { hex(a, b, R * .94); x.fillStyle = c.hit ? '#e63b23' : c.bee ? '#7a4405' : '#fff1c9'; x.fill(); }
      if (shut && c.flag) { const s = R / 24; x.save(); x.translate(a, b - 1); x.scale(s, s); x.strokeStyle = '#2f7a3a'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, 15); x.stroke(); x.fillStyle = '#e6315c'; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(Math.cos(k * 1.257 - 1.57) * 7, -3 + Math.sin(k * 1.257 - 1.57) * 7, 5.4, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.beginPath(); x.arc(0, -3, 4, 0, 7); x.fill(); x.restore(); }
      if (!shut && c.bee) bee(a, b, R * .82, t); else if (!shut && c.n) { x.fillStyle = INK[c.n]; x.font = `800 ${R * .95}px Figtree,sans-serif`; x.textAlign = 'center'; x.fillText(c.n, a, b + R * .34); }
      if (cur === i) { hex(a, b, R * .92); x.strokeStyle = '#2b1238'; x.lineWidth = 4; x.stroke(); }
    });
  }
  const pick = p => { let best = null, d = R * R; cells.forEach((_, i) => { const [a, b] = mid(i), q = (a - p.x) ** 2 + (b - p.y) ** 2; if (q < d) { d = q; best = i; } }); return best; };
  let press = null;
  cv.c.addEventListener('contextmenu', e => e.preventDefault());
  cv.c.addEventListener('pointerdown', e => { if (Play.open) return; cur = null; const i = pick(cv.at(e)); if (i === null) return; if (e.button === 2) { flag(i); return; } press = { i, t: setTimeout(() => { press = null; flag(i); navigator.vibrate?.(15); }, 380) }; });
  cv.c.addEventListener('pointerup', e => { if (!press) return; clearTimeout(press.t); const i = press.i; press = null; if (pick(cv.at(e)) !== i) return; marking && !cells[i].open ? flag(i) : open(i); }); cv.c.addEventListener('pointercancel', () => { if (press) clearTimeout(press.t); press = null; });
  const mode = () => { marking = !marking; $('mark').setAttribute('aria-pressed', marking); };
  Play.keys(k => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (d) { const c = cur ?? id(cols >> 1, rows >> 1), a = Math.max(0, Math.min(cols - 1, c % cols + d[0])), b = Math.max(0, Math.min(rows - 1, Math.floor(c / cols) + d[1])); cur = id(a, b); say(`Row ${b + 1}, cell ${a + 1}: ${cells[cur].open ? cells[cur].n + ' nearby' : cells[cur].flag ? 'marked' : 'closed'}`); return true; } if ((k === 'Enter' || k === ' ') && cur !== null) { open(cur); return true; } if (k === 'f') { cur !== null ? flag(cur) : mode(); return true; } });
  Play.on('new', () => start()); Play.on('mark', mode); $('size').addEventListener('change', () => { store.set('size', $('size').value); $('size').blur(); start(); });
  setInterval(() => { if (state === 'run' && !document.hidden && !Play.paused) { time++; show(); } }, 1000);
  $('size').value = store.get('size', 'small'); start(); Play.loop((dt, t) => draw(t, dt));
  window.game = { get s() { return { cells, state, bees, cols, rows, flags }; }, open, flag, near, mid, start };
}
