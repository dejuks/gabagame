{
  const { $, stage, store, sfx, stat, say } = Play;
  const box = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3), row = i => Math.floor(i / 9), col = i => i % 9;
  const PEERS = [...Array(81).keys()].map(i => [...Array(81).keys()].filter(j => j !== i && (row(i) === row(j) || col(i) === col(j) || box(i) === box(j))));
  // Counts solutions up to a limit, always filling the square with the fewest choices first.
  function solve(g, limit, random) {
    const R = Array(9).fill(0), K = Array(9).fill(0), B = Array(9).fill(0); let n = 0, out = null;
    g.forEach((v, i) => { if (v) { R[row(i)] |= 1 << v; K[col(i)] |= 1 << v; B[box(i)] |= 1 << v; } });
    (function go() {
      let bi = -1, bm = 0, bc = 10;
      for (let i = 0; i < 81; i++) if (!g[i]) { const m = 1022 & ~(R[row(i)] | K[col(i)] | B[box(i)]); let c = 0; for (let q = m; q; q &= q - 1) c++; if (c < bc) { bc = c; bi = i; bm = m; if (c < 2) break; } }
      if (bi < 0) { n++; out = [...g]; return n >= limit; }
      let o = []; for (let v = 1; v < 10; v++) if (bm >> v & 1) o.push(v); if (random) Play.shuffle(o);
      for (const v of o) { const b = 1 << v; g[bi] = v; R[row(bi)] |= b; K[col(bi)] |= b; B[box(bi)] |= b; const stop = go(); g[bi] = 0; R[row(bi)] ^= b; K[col(bi)] ^= b; B[box(bi)] ^= b; if (stop) return true; }
      return false;
    })();
    return { n, out };
  }
  function generate(clues) {
    const sol = solve(Array(81).fill(0), 1, true).out, g = [...sol]; let left = 81;
    for (const i of Play.shuffle([...Array(41).keys()])) {
      if (left <= clues) break; const j = 80 - i, a = g[i], b = g[j]; g[i] = g[j] = 0;
      if (solve([...g], 2).n > 1) { g[i] = a; g[j] = b; } else left -= i === j ? 1 : 2;
    }
    return { sol, given: g };
  }
  const CLUES = { easy: 42, medium: 34, hard: 27 };
  const css = document.createElement('style');
  css.textContent = `#sud{display:grid;grid-template-columns:repeat(9,1fr);background:#1d3a1a;border:4px solid #1d3a1a;border-radius:16px;overflow:hidden;gap:1px;aspect-ratio:1}
#sud button{border:0;border-radius:0;background:#fffef4;padding:0;font:600 clamp(18px,5cqw,30px)/1 var(--body);color:#2d7d2a;cursor:pointer;display:grid;place-items:center;outline-offset:-3px}
#sud .r{margin-right:2px}#sud .b{margin-bottom:2px}#sud .given{color:#1d3a1a;font-weight:800;background:#f3f1dc}
#sud .peer{background:#e6f3c9}#sud .same{background:#bfe08a}#sud .sel{background:#ffd257}#sud .err{color:#c5281c;text-decoration:underline wavy 2px}
#sud small{display:grid;grid-template-columns:repeat(3,1fr);width:92%;height:92%;place-items:center;font:600 clamp(9px,1.9cqw,13px)/1 var(--body);color:#4b6a42}
#keys{display:grid;grid-template-columns:repeat(9,1fr);gap:5px;margin-top:10px}
#keys button{border:0;border-radius:12px;background:#1d3a1a;color:#fff8d8;padding:3px 0 7px;font:400 23px/1 var(--head);cursor:pointer}#keys svg{width:100%;height:32px}#keys .done{opacity:.55}
#stage{container-type:inline-size}`;
  document.head.append(css); stage.style.setProperty('--ratio', .84);
  const g = document.createElement('div'); g.id = 'sud'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Sudoku grid');
  g.innerHTML = [...Array(81).keys()].map(i => `<button type="button" data-i="${i}" class="${i % 9 === 2 || i % 9 === 5 ? 'r ' : ''}${row(i) === 2 || row(i) === 5 ? 'b' : ''}"></button>`).join('');
  const keys = document.createElement('div'); keys.id = 'keys'; keys.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-n="${n}"></button>`).join('');
  stage.prepend(g, keys);
  const cells = [...g.children], base = cells.map(c => c.className);
  let S, sel = 40, noting = false, past = [], wrong = new Set();
  const save = () => store.set('game', S);
  function start(level) {
    const p = generate(CLUES[level]);
    S = { ...p, level, val: [...p.given], notes: Array(81).fill(0), time: 0, done: false, hints: 0 };
    past = []; wrong.clear(); sel = S.given.indexOf(0); Play.hide(); save(); draw();
  }
  // Each number key grows a plant: one step for every copy of that number on the grid.
  const plant = n => { const h = 28 - n * 2.4; return `<svg viewBox="0 0 30 32" aria-hidden="true"><path d="M7 31h16" stroke="#8a5a2c" stroke-width="3" stroke-linecap="round"/>${n ? `<path d="M15 30V${h}" stroke="#7cc142" stroke-width="2.4"/>` : ''}${n > 2 ? '<path d="M15 25q-8 0-8-6 8 0 8 6" fill="#7cc142"/>' : ''}${n > 5 ? '<path d="M15 20q8 0 8-6-8 0-8 6" fill="#9bd65c"/>' : ''}${n > 8 ? `<g fill="#ffd257"><circle cx="15" cy="3" r="3"/><circle cx="19" cy="7" r="3"/><circle cx="11" cy="7" r="3"/><circle cx="15" cy="10" r="3"/></g><circle cx="15" cy="7" r="2.6" fill="#e2632a"/>` : ''}</svg>`; };
  function draw() {
    const v = S.val[sel];
    cells.forEach((c, i) => {
      const a = S.val[i], bad = a && !S.given[i] && (wrong.has(i) || PEERS[i].some(j => S.val[j] === a));
      c.className = base[i] + (S.given[i] ? ' given' : '') + (i === sel ? ' sel' : a && a === v ? ' same' : PEERS[sel].includes(i) ? ' peer' : '') + (bad ? ' err' : '');
      if (a) c.textContent = a; else if (S.notes[i]) c.innerHTML = '<small>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<span>${S.notes[i] >> n & 1 ? n : ''}</span>`).join('') + '</small>'; else c.textContent = '';
      c.setAttribute('aria-label', `Row ${row(i) + 1}, column ${col(i) + 1}, ${a || 'empty'}`); c.tabIndex = i === sel ? 0 : -1;
    });
    [...keys.children].forEach((b, k) => { const n = S.val.filter(q => q === k + 1).length; b.innerHTML = plant(Math.min(9, n)) + (k + 1); b.classList.toggle('done', n >= 9); b.setAttribute('aria-label', `${k + 1}, ${n} of 9 placed`); });
    $('undo').disabled = !past.length; stat('left', S.val.filter(q => !q).length); stat('time', Play.clock(S.time)); const b = store.get('best-' + S.level, 0); stat('best', b ? Play.clock(b) : '–'); $('level').value = S.level;
  }
  function put(n) {
    if (S.done || S.given[sel]) return sfx('bad');
    past.push(JSON.stringify([S.val, S.notes])); wrong.delete(sel);
    if (noting && n) { if (S.val[sel]) { past.pop(); return; } S.notes[sel] ^= 1 << n; sfx('tap'); }
    else { S.val[sel] = S.val[sel] === n ? 0 : n; if (S.val[sel]) { S.notes[sel] = 0; PEERS[sel].forEach(j => { S.notes[j] &= ~(1 << n); }); } else if (!n) S.notes[sel] = 0; sfx('move'); }
    finish();
  }
  function finish() {
    save(); draw();
    if (S.val.every((v, i) => v === S.sol[i])) {
      S.done = true; save(); const k = 'best-' + S.level, b = store.get(k, 0); if (!S.hints && (!b || S.time < b)) store.set(k, S.time); draw(); sfx('win');
      Play.message('Full bloom!', `You solved this ${S.level} puzzle in ${Play.clock(S.time)}${S.hints ? ` with ${S.hints} hint${S.hints > 1 ? 's' : ''}` : ''}.`, 'New puzzle', () => start(S.level));
    }
  }
  g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel = +b.dataset.i; draw(); } });
  keys.addEventListener('click', e => { const b = e.target.closest('button'); if (b) put(+b.dataset.n); });
  const note = () => { noting = !noting; $('notes').setAttribute('aria-pressed', noting); };
  Play.keys(k => {
    if (/^[1-9]$/.test(k)) { put(+k); return true; }
    if (k === '0' || k === 'Backspace' || k === 'Delete') { put(0); return true; }
    if (k === 'n') { note(); return true; }
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[k];
    if (d) { sel = Math.abs(d) === 1 ? row(sel) * 9 + (col(sel) + d + 9) % 9 : (sel + d + 81) % 81; draw(); cells[sel].focus({ preventScroll: true }); return true; }
  });
  Play.on('new', () => start($('level').value)); $('level').addEventListener('change', () => start($('level').value));
  Play.on('notes', note); Play.on('erase', () => put(0));
  Play.on('undo', () => { if (past.length && !S.done) { [S.val, S.notes] = JSON.parse(past.pop()); wrong.clear(); save(); draw(); } });
  Play.on('check', () => { wrong = new Set(S.val.map((v, i) => v && v !== S.sol[i] ? i : -1).filter(i => i >= 0)); say(wrong.size ? wrong.size + ' wrong' : 'No mistakes so far'); sfx(wrong.size ? 'bad' : 'good'); draw(); const b = $('check'); b.textContent = wrong.size ? wrong.size + ' wrong' : 'All good'; setTimeout(() => { b.textContent = 'Check'; }, 1600); });
  Play.on('hint', () => { if (S.done) return; if (S.given[sel] || S.val[sel] === S.sol[sel]) sel = S.val.findIndex((v, i) => v !== S.sol[i]); past.push(JSON.stringify([S.val, S.notes])); wrong.delete(sel); S.val[sel] = S.sol[sel]; S.notes[sel] = 0; PEERS[sel].forEach(j => { S.notes[j] &= ~(1 << S.sol[sel]); }); S.hints++; sfx('good'); finish(); });
  setInterval(() => { if (!S.done && !document.hidden && !Play.paused) { S.time++; stat('time', Play.clock(S.time)); if (S.time % 5 === 0) save(); } }, 1000);
  const saved = store.get('game', null); if (saved?.val?.length === 81 && !saved.done) { S = saved; sel = S.val.indexOf(0); if (sel < 0) sel = 0; draw(); } else start('easy');
  window.game = { get s() { return S; }, solve, generate, pick: i => { sel = i; draw(); }, put };
}
