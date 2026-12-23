{
  const { $, store, sfx, stat, say } = Play, C = 72, M = 18, TOP = 84, W = C * 7 + M * 2, H = TOP + C * 6 + M * 2 + 16;
  const cv = Play.canvas(W, H, 'Totem Four board: 7 columns and 6 rows'), x = cv.x;
  let B, turn, state, hover = 3, falls, line, timer, last;
  const at = (c, r) => c < 0 || c > 6 || r < 0 || r > 5 ? -1 : B[c][r] || 0, vs = () => $('foe').value;
  const LINES = []; for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(k => [c + a * k, r + b * k]); if (l.every(([p, q]) => p < 7 && q >= 0 && q < 6)) LINES.push(l); }
  function won(c, p) { const r = B[c].length - 1; for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [[c, r]]; for (const s of [1, -1]) for (let k = 1; at(c + a * k * s, r + b * k * s) === p; k++) l.push([c + a * k * s, r + b * k * s]); if (l.length > 3) return l; } return null; }
  function rate(p) { let s = 0; for (const l of LINES) { let a = 0, b = 0; for (const [c, r] of l) { const v = B[c][r]; if (v === p) a++; else if (v) b++; } if (a && b) continue; s += a === 3 ? 40 : a === 2 ? 6 : a; s -= b === 3 ? 46 : b === 2 ? 6 : b; } return s + B[3].filter(v => v === p).length * 4; }
  const ORD = [3, 2, 4, 1, 5, 0, 6];
  // Looks a set number of moves ahead and assumes the other side plays its best reply.
  function look(p, d, a, b) {
    let any = false; for (const c of ORD) { if (B[c].length > 5) continue; any = true; B[c].push(p); let v; if (won(c, p)) v = 10000 + d; else v = d ? -look(3 - p, d - 1, -b, -a) : rate(p); B[c].pop(); if (v > a) a = v; if (a >= b) return a; } return any ? a : 0;
  }
  function choose(p, level) {
    const depth = { easy: 1, medium: 3, hard: 7 }[level], opts = []; let top = -1e7;
    for (const c of ORD) { if (B[c].length > 5) continue; B[c].push(p); const v = won(c, p) ? 1e6 : -look(3 - p, depth - 1, -1e7, level === 'hard' ? 2 - top : 1e7); B[c].pop(); top = Math.max(top, v); opts.push([v + (level === 'easy' ? Math.random() * 60 : level === 'medium' ? Math.random() * 6 : Math.random()), c]); }
    return opts.sort((a, b) => b[0] - a[0])[0][1];
  }
  const tally = () => { const k = vs(); stat('wins', store.get('w-' + k, 0)); stat('losses', store.get('l-' + k, 0)); $('s-losses').previousElementSibling.textContent = k === 'friend' ? 'Eagle wins' : 'Losses'; $('s-wins').previousElementSibling.textContent = k === 'friend' ? 'Frog wins' : 'Wins'; };
  const note = () => stat('turn', state === 'over' ? '–' : turn === 1 ? 'Frog' : 'Eagle');
  function start() { clearTimeout(timer); Play.hide(); B = Array.from({ length: 7 }, () => []); falls = []; line = null; last = null; state = 'run'; turn = 1; if (vs() !== 'friend') { const f = store.get('first', 1); store.set('first', 3 - f); if (f === 2) { turn = 2; timer = setTimeout(reply, 500); } } tally(); note(); }
  function drop(c) {
    if (state !== 'run' || B[c].length > 5) return sfx('bad'); const p = turn; B[c].push(p); last = [c, B[c].length - 1]; falls.push({ c, r: B[c].length - 1, y: TOP - 40, v: 0 }); sfx('tap'); say(`${p === 1 ? 'Frog' : 'Eagle'} in column ${c + 1}`); const l = won(c, p);
    if (l || B.every(q => q.length > 5)) {
      state = 'over'; const k = vs(); if (l) { const w = (p === 1 ? 'w-' : 'l-') + k; store.set(w, store.get(w, 0) + 1); } note(); timer = setTimeout(() => { line = l; tally(); sfx(!l ? 'move' : p === 1 || k === 'friend' ? 'win' : 'lose'); timer = setTimeout(() => Play.message(!l ? 'A perfect tie' : k === 'friend' ? (p === 1 ? 'Frog wins!' : 'Eagle wins!') : p === 1 ? 'You win!' : 'Eagle wins', !l ? 'All 42 places are carved and nobody has four.' : k === 'friend' ? 'Four in a row. Ready for a rematch?' : p === 1 ? 'Four frogs in a row. Nicely done.' : 'Four eagles in a row. Look for the line it was building.', 'Play again', start), 1300); }, 450); return;
    }
    turn = 3 - p; note(); if (turn === 2 && vs() !== 'friend') timer = setTimeout(reply, 620);
  }
  function reply() { if (state === 'run' && turn === 2) drop(choose(2, vs())); }
  const human = () => state === 'run' && !Play.open && (turn === 1 || vs() === 'friend');
  function disc(a, b, p, r = 29) {
    x.save(); x.translate(a, b); x.scale(r / 29, r / 29); x.fillStyle = p === 1 ? '#2f7a2a' : '#a8280f'; x.beginPath(); x.arc(0, 2, 29, 0, 7); x.fill(); x.fillStyle = p === 1 ? '#7fd04a' : '#f0552e'; x.beginPath(); x.arc(0, -1, 28, 0, 7); x.fill();
    if (p === 1) { x.fillStyle = '#d9ffa8'; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * 11, -10, 8.5, 0, 7); x.fill(); } x.fillStyle = '#17330f'; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * 11, -9, 4, 0, 7); x.fill(); } x.strokeStyle = '#17330f'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-15, 7); x.quadraticCurveTo(0, 19, 15, 7); x.stroke(); }
    else { x.fillStyle = '#fff3df'; x.beginPath(); x.moveTo(-22, -12); x.lineTo(-3, -4); x.lineTo(-6, 4); x.lineTo(-20, 0); x.fill(); x.beginPath(); x.moveTo(22, -12); x.lineTo(3, -4); x.lineTo(6, 4); x.lineTo(20, 0); x.fill(); x.fillStyle = '#3b0f08'; for (const k of [-1, 1]) { x.beginPath(); x.arc(k * 12, -3, 3.4, 0, 7); x.fill(); } x.fillStyle = '#ffc93c'; x.beginPath(); x.moveTo(-8, 2); x.lineTo(8, 2); x.lineTo(5, 13); x.lineTo(0, 21); x.lineTo(-5, 13); x.fill(); } x.restore();
  }
  const px = c => M + (c + .5) * C, py = r => TOP + M + (5.5 - r) * C;
  function draw(t) {
    x.clearRect(0, 0, W, H); if (human()) disc(px(hover), 40 + Math.sin(t * 4) * 3, turn);
    x.fillStyle = '#062f38'; x.beginPath(); x.roundRect(6, TOP + 4, W - 12, C * 6 + M * 2 - 8, 20); x.fill();
    if (human() && B[hover].length < 6) { x.fillStyle = '#ffffff1a'; x.fillRect(px(hover) - C / 2, TOP + 8, C, C * 6 + 20); }
    B.forEach((q, c) => q.forEach((p, r) => { const f = falls.find(v => v.c === c && v.r === r); disc(px(c), f ? f.y : py(r), p); }));
    x.fillStyle = '#b5702e'; x.beginPath(); x.roundRect(0, TOP, W, C * 6 + M * 2, 24); for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) { x.moveTo(px(c) + 28, py(r)); x.arc(px(c), py(r), 28, 0, 6.2832, true); } x.fill('evenodd');
    x.strokeStyle = '#8a4f1a'; x.lineWidth = 3; for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) { x.beginPath(); x.arc(px(c), py(r), 29, 0, 7); x.stroke(); } x.fillStyle = '#d9954a'; x.beginPath(); x.roundRect(14, TOP + 5, W - 28, 6, 3); x.fill(); x.fillStyle = '#8a4f1a'; x.fillRect(24, H - 18, 60, 18); x.fillRect(W - 84, H - 18, 60, 18);
    if (last && !line) { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(px(last[0]), py(last[1]), 31, 0, 7); x.stroke(); }
    if (line) for (const [c, r] of line) { x.strokeStyle = '#ffe14d'; x.lineWidth = 6 + Math.sin(t * 9) * 2; x.beginPath(); x.arc(px(c), py(r), 30, 0, 7); x.stroke(); }
  }
  Play.loop((dt, t) => { falls = falls.filter(f => { f.v += 3600 * dt; f.y += f.v * dt; if (f.y >= py(f.r)) { if (f.v > 500 && !f.b) { f.y = py(f.r); f.v *= -.24; f.b = 1; sfx('drop'); return true; } return false; } return true; }); draw(t); });
  const col = e => Math.max(0, Math.min(6, Math.floor((cv.at(e).x - M) / C)));
  cv.c.addEventListener('pointermove', e => { hover = col(e); }); cv.c.addEventListener('pointerdown', e => { if (Play.open) return; hover = col(e); cv.c.setPointerCapture(e.pointerId); }); cv.c.addEventListener('pointerup', e => { hover = col(e); if (human()) drop(hover); });
  Play.keys(k => { if (k === 'ArrowLeft' || k === 'ArrowRight') { hover = (hover + (k === 'ArrowLeft' ? 6 : 1)) % 7; say('Column ' + (hover + 1)); return true; } if (/^[1-7]$/.test(k)) { hover = +k - 1; if (human()) drop(hover); return true; } if (k === ' ' || k === 'Enter' || k === 'ArrowDown') { if (human()) drop(hover); return true; } });
  Play.on('new', start); $('foe').value = store.get('foe', 'easy'); $('foe').addEventListener('change', () => { store.set('foe', $('foe').value); $('foe').blur(); start(); }); start();
  window.game = { get s() { return { B, turn, state }; }, set B(v) { B = v; }, drop, choose, won };
}
