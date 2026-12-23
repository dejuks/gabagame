{
  const { $, store, sfx, stat, say } = Play;
  const N = 8, C = 56, M = 16, W = N * C + M * 2, TY = W + 6, H = TY + 142, S = 27;
  const cv = Play.canvas(W, H, 'Block Burrow board, 8 by 8 squares, with three pieces to place below it'), x = cv.x;
  const COL = [null, ['#f28a24', '#ffb35c', '#b85c0c'], ['#d43f6a', '#f27b9b', '#96224a'], ['#8fb93a', '#bfe069', '#5e8219'], ['#4aa6c4', '#8ad3e8', '#26728c'], ['#f2c53d', '#ffe388', '#b98d12'], ['#a873d1', '#cfa6ee', '#734499']];
  const SHAPES = ['1', '11', '1/1', '111', '1/1/1', '1111', '1/1/1/1', '11/11', '11/11', '111/111/111', '111/111', '11/11/11', '10/11', '01/11', '11/10', '11/01', '100/111', '001/111', '111/100', '111/001', '11/10/10', '11/01/01', '10/10/11', '01/01/11', '110/011', '011/110', '10/11/01', '01/11/10', '111/010', '010/111', '10/11/10', '01/11/01', '100/100/111', '001/001/111', '11111', '1/1/1/1/1'];
  const make = () => {
    const rows = SHAPES[Math.floor(Math.random() * SHAPES.length)].split('/');
    const cells = []; rows.forEach((r, y) => [...r].forEach((v, i) => v === '1' && cells.push([i, y])));
    return { cells, w: rows[0].length, h: rows.length, color: 1 + Math.floor(Math.random() * 6) };
  };
  let grid, tray, score, streak, undo, over, drag = null, sel = -1, cur = [3, 3], fx = [], pops = [];

  const fits = (p, cx, cy, g = grid) => p.cells.every(([a, b]) => { const i = cx + a, j = cy + b; return i >= 0 && j >= 0 && i < N && j < N && !g[j * N + i]; });
  const any = p => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (fits(p, i, j)) return true; return false; };
  function deal() {
    let t = 0; do tray = [make(), make(), make()]; while (!tray.some(any) && ++t < 60);
  }
  function save() { store.set('game', over ? null : { grid, tray, score, streak }); }
  function start(saved) {
    over = false; undo = null; drag = null; sel = -1; fx = []; pops = [];
    if (saved?.grid?.length === N * N) ({ grid, tray, score, streak } = saved);
    else { grid = Array(N * N).fill(0); score = 0; streak = 0; deal(); }
    Play.hide(); show(); draw();
  }
  function show() { stat('score', score); Play.best(score); $('undo').disabled = !undo; }
  function place(i, cx, cy) {
    const p = tray[i]; if (!p || !fits(p, cx, cy)) { sfx('bad'); return false; }
    undo = JSON.stringify({ grid, tray, score, streak });
    p.cells.forEach(([a, b]) => { grid[(cy + b) * N + cx + a] = p.color; });
    tray[i] = null; score += p.cells.length;
    const lines = [], idx = [...Array(N).keys()];
    for (const k of idx) { if (idx.every(q => grid[k * N + q])) lines.push(idx.map(q => k * N + q)); if (idx.every(q => grid[q * N + k])) lines.push(idx.map(q => q * N + k)); }
    if (lines.length) {
      streak++; const gain = lines.length * lines.length * 10 * streak; score += gain;
      for (const c of new Set(lines.flat())) { fx.push({ c, color: grid[c], t: 0 }); grid[c] = 0; }
      pops.push({ t: 0, text: '+' + gain, x: M + (cx + p.w / 2) * C, y: M + (cy + p.h / 2) * C });
      sfx(lines.length > 1 ? 'great' : 'good', 1 + streak * .05); say(lines.length + ' lines cleared. Score ' + score);
    } else { streak = 0; sfx('drop'); }
    if (tray.every(t => !t)) deal();
    sel = -1;
    if (!tray.some(t => t && any(t))) { over = true; sfx('lose'); setTimeout(() => over && Play.message('The burrow is full', 'You scored ' + score + '. None of the pieces left will fit.', 'Play again', () => start()), 500); }
    save(); show(); return true;
  }
  function block(px, py, s, c, a = 1) {
    const [base, hi, lo] = COL[c]; x.globalAlpha = a;
    const r = s * .2, g = s * .04;
    x.fillStyle = lo; x.beginPath(); x.roundRect(px + g, py + g, s - 2 * g, s - 2 * g, r); x.fill();
    x.fillStyle = base; x.beginPath(); x.roundRect(px + g, py + g, s - 2 * g, s * .82, r); x.fill();
    x.fillStyle = hi; x.beginPath(); x.roundRect(px + s * .16, py + s * .13, s * .68, s * .16, s * .08); x.fill();
    x.globalAlpha = 1;
  }
  const slot = i => M + (W - 2 * M) / 3 * (i + .5);
  function target() {
    if (!drag) return null;
    const p = tray[drag.i], cx = Math.round((drag.x - p.w * C / 2 - M) / C), cy = Math.round((drag.y - p.h * C / 2 - M) / C);
    return fits(p, cx, cy) ? [cx, cy] : null;
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    x.fillStyle = '#4a2410'; x.beginPath(); x.roundRect(0, 0, W, W, 22); x.fill();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      x.fillStyle = (i + j) % 2 ? '#5d3018' : '#66371c'; x.beginPath(); x.roundRect(M + i * C + 2, M + j * C + 2, C - 4, C - 4, 10); x.fill();
      const v = grid[j * N + i]; if (v) block(M + i * C, M + j * C, C, v);
    }
    const g = target(); if (g) tray[drag.i].cells.forEach(([a, b]) => block(M + (g[0] + a) * C, M + (g[1] + b) * C, C, tray[drag.i].color, .42));
    if (sel >= 0 && tray[sel]) {
      const p = tray[sel], ok = fits(p, ...cur);
      p.cells.forEach(([a, b]) => { block(M + (cur[0] + a) * C, M + (cur[1] + b) * C, C, p.color, ok ? .75 : .35); });
      x.strokeStyle = ok ? '#fff' : '#ff6a4d'; x.lineWidth = 3; x.strokeRect(M + cur[0] * C, M + cur[1] * C, p.w * C, p.h * C);
    }
    for (const f of fx) { const k = 1 - f.t / .35, s = C * k; block(M + (f.c % N) * C + (C - s) / 2, M + Math.floor(f.c / N) * C + (C - s) / 2, s, f.color, k); }
    x.fillStyle = '#4a2410'; x.beginPath(); x.roundRect(0, TY, W, H - TY, 22); x.fill();
    tray.forEach((p, i) => {
      if (!p || drag?.i === i) return;
      const ox = slot(i) - p.w * S / 2, oy = TY + (H - TY) / 2 - p.h * S / 2, a = any(p) ? 1 : .35;
      p.cells.forEach(([c, d]) => block(ox + c * S, oy + d * S, S, p.color, a));
      if (sel === i) { x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.roundRect(slot(i) - 70, TY + 4, 140, H - TY - 8, 16); x.stroke(); }
    });
    if (drag) { const p = tray[drag.i]; p.cells.forEach(([a, b]) => block(drag.x + (a - p.w / 2) * C, drag.y + (b - p.h / 2) * C, C, p.color)); }
    x.textAlign = 'center'; x.font = '34px "Bagel Fat One",sans-serif';
    for (const p of pops) { x.globalAlpha = 1 - p.t; x.lineWidth = 6; x.strokeStyle = '#2b1238'; x.fillStyle = '#ffe388'; x.strokeText(p.text, p.x, p.y - p.t * 40); x.fillText(p.text, p.x, p.y - p.t * 40); x.globalAlpha = 1; }
  }
  cv.redraw = () => grid && draw();
  cv.c.addEventListener('pointerdown', e => {
    if (over || Play.open) return;
    const p = cv.at(e); if (p.y < TY) return;
    const i = Math.min(2, Math.max(0, Math.floor((p.x - M) / ((W - 2 * M) / 3)))); if (!tray[i]) return;
    const lift = e.pointerType === 'mouse' ? 0 : 90; sel = -1;
    drag = { i, x: p.x, y: p.y - lift, lift, id: e.pointerId }; cv.c.setPointerCapture(e.pointerId); sfx('tap'); draw();
  });
  cv.c.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const p = cv.at(e); drag.x = p.x; drag.y = p.y - drag.lift; draw(); });
  cv.c.addEventListener('pointerup', () => { if (!drag) return; const g = target(), i = drag.i; drag = null; if (g) place(i, ...g); draw(); });
  cv.c.addEventListener('pointercancel', () => { drag = null; draw(); });
  Play.keys(k => {
    if (over) return;
    if (/^[123]$/.test(k)) { const i = +k - 1; if (tray[i]) { sel = i; move(0, 0); } return true; }
    if (sel < 0) return;
    const d = Play.arrows[k];
    if (d) { move(d === 'right' ? 1 : d === 'left' ? -1 : 0, d === 'down' ? 1 : d === 'up' ? -1 : 0); return true; }
    if (k === 'Enter' || k === ' ') { place(sel, ...cur); draw(); return true; }
  });
  function move(a, b) { const p = tray[sel]; cur = [Math.max(0, Math.min(N - p.w, cur[0] + a)), Math.max(0, Math.min(N - p.h, cur[1] + b))]; draw(); }
  Play.on('new', () => { store.set('game', null); start(); });
  Play.on('undo', () => { if (!undo) return; over = false; Play.hide(); ({ grid, tray, score, streak } = JSON.parse(undo)); undo = null; save(); show(); draw(); });
  Play.loop(dt => {
    if (!fx.length && !pops.length) return;
    fx = fx.filter(f => (f.t += dt) < .35); pops = pops.filter(p => (p.t += dt * 1.2) < 1); draw();
  });
  start(store.get('game', null));
  window.game = { get s() { return { grid, tray, score, over }; }, place: (...a) => { const r = place(...a); draw(); return r; }, fits };
}
