{
  const { $, stage, store, sfx, stat, say } = Play, CAP = 4;
  const COL = ['#e8352e', '#2b7de0', '#ffc928', '#2fa35a', '#8d4fd6', '#ff8a2a', '#ff86b8', '#27c4c9', '#7a4a2a', '#a8d63c'];
  const NAME = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'pink', 'aqua', 'brown', 'lime'], MARK = ['●', '▲', '■', '◆', '✚', '★', '♥', '☾', '✖', '▬'];
  const css = document.createElement('style');
  css.textContent = `#lab{background:#fff;border-radius:22px;padding:34px 3% 20px;min-height:min(560px,125cqw);display:flex;flex-direction:column;justify-content:space-evenly;gap:34px;background:linear-gradient(#fff4f9 0 0)}#stage{container-type:inline-size}
#lab .shelf{display:flex;justify-content:center;gap:clamp(8px,3cqw,22px);border-bottom:12px solid #b8763f;padding:0 2%}
#lab .tube{position:relative;flex:0 1 66px;height:clamp(150px,40cqw,214px);background:none;border:0;padding:0;cursor:pointer;transition:transform .22s;touch-action:manipulation;z-index:1}
#lab .glass{position:absolute;inset:0 6% 0;border:4px solid #4a1030;border-top:0;border-radius:0 0 40px 40px;overflow:hidden;background:#ffffffb0}
#lab .tube::before{content:"";position:absolute;top:-5px;left:-2%;right:-2%;height:12px;border-radius:7px;background:#4a1030}
#lab .l{position:absolute;left:0;right:0;height:22.5%;display:grid;place-items:center;font:700 19px/1 var(--body);color:#fffc}#lab .l.dk{color:#4a1030b0}#lab .new{animation:rise .3s}@keyframes rise{from{transform:scaleY(0);transform-origin:bottom}}
#lab .glass::after{content:"";position:absolute;left:14%;top:8%;bottom:16%;width:9%;border-radius:9px;background:#fff8}
#lab .up{transform:translateY(-22px)}#lab .done::after{content:"";position:absolute;top:-17px;left:16%;right:16%;height:24px;border-radius:8px 8px 4px 4px;background:#d99a5b}`;
  document.head.append(css); stage.style.setProperty('--ratio', .92);
  const lab = document.createElement('div'); lab.id = 'lab'; stage.prepend(lab);
  let tubes, start0, level, sel = -1, past = [], extra, busy = false, moves;
  const top = t => { let n = 0; const c = t.at(-1); while (n < t.length && t[t.length - 1 - n] === c) n++; return [c, n]; };
  const can = (a, b) => a !== b && a.length && b.length < CAP && (!b.length || b.at(-1) === a.at(-1));
  const full = t => t.length === CAP && t.every(c => c === t[0]), won = T => T.every(t => !t.length || full(t));
  function flow(a, b) { let n = Math.min(top(a)[1], CAP - b.length); const k = n; while (n--) b.push(a.pop()); return k; }
  // Every level is checked by this search before it is shown, so each one can be finished.
  function solve(T, limit = 30000) {
    const seen = new Set(), stack = [[T.map(t => [...t]), null]]; let n = 0;
    while (stack.length && n++ < limit) {
      const [s, path] = stack.pop(); if (won(s)) { const out = []; for (let p = path; p; p = p[1]) out.unshift(p[0]); return out; }
      const k = s.map(t => t.join('.')).sort().join('|'); if (seen.has(k)) continue; seen.add(k);
      const opts = []; s.forEach((a, i) => { if (!a.length || full(a)) return; let emp = false; s.forEach((b, j) => { if (!can(a, b)) return; if (!b.length) { if (emp || top(a)[1] === a.length) return; emp = true; } opts.push([i, j, b.length ? 1 : 0]); }); });
      opts.sort((p, q) => p[2] - q[2]); for (const [i, j] of opts) { const m = s.map(t => [...t]); flow(m[i], m[j]); stack.push([m, [[i, j], path]]); }
    } return null;
  }
  const count = l => Math.min(10, l < 3 ? 2 + l : 4 + Math.floor((l - 1) / 3));
  function build(l) {
    const n = count(l); for (let k = 0; ; k++) { const r = Play.rng(l * 1000 + k), pool = Play.shuffle([...Array(n * CAP).keys()].map(i => i % n), r), T = []; for (let i = 0; i < n; i++) T.push(pool.slice(i * CAP, i * CAP + CAP)); T.push([], []); if (!T.some(full) && solve(T)) return T; }
  }
  function open(l) { level = l; start0 = build(l); store.set('level', l); if (l > store.get('best', 1)) store.set('best', l); reset(); }
  function reset() { tubes = start0.map(t => [...t]); past = []; sel = -1; extra = false; moves = 0; busy = false; Play.hide(); draw(); }
  function draw(fresh) {
    const n = tubes.length, per = n > 6 ? Math.ceil(n / 2) : n, wide = stage.clientWidth > 560 ? per : Math.min(per, 6), shelves = []; for (let i = 0; i < n; i += wide) shelves.push([i, Math.min(n, i + wide)]);
    lab.innerHTML = shelves.map(([a, b]) => '<div class="shelf">' + tubes.slice(a, b).map((t, q) => { const i = a + q; return `<button type="button" class="tube${i === sel ? ' up' : ''}${full(t) ? ' done' : ''}" data-i="${i}" aria-label="Tube ${i + 1}: ${t.length ? t.map(c => NAME[c]).reverse().join(', ') : 'empty'}"><span class="glass">${t.map((c, k) => `<span class="l${[2, 6, 7, 9].includes(c) ? ' dk' : ''}${fresh && fresh.i === i && k >= t.length - fresh.n ? ' new' : ''}" style="bottom:${k * 22.4}%;background:${COL[c]}">${MARK[c]}</span>`).join('')}</span></button>`; }).join('') + '</div>').join('');
    stat('level', level); stat('moves', moves); stat('best', store.get('best', 1)); $('undo').disabled = !past.length; $('tube').disabled = extra;
  }
  function tap(i) {
    if (busy || Play.open) return; const t = tubes[i];
    if (sel < 0) { if (t.length && !full(t)) { sel = i; sfx('tap'); } else sfx('bad'); return draw(); }
    if (sel === i) { sel = -1; return draw(); }
    if (!can(tubes[sel], t)) { sel = t.length && !full(t) ? i : -1; sfx(sel < 0 ? 'bad' : 'tap'); return draw(); }
    const from = sel; busy = true; const A = lab.querySelector(`[data-i="${from}"]`), B = lab.querySelector(`[data-i="${i}"]`), a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), right = b.left >= a.left;
    const pour = () => { past.push(JSON.stringify([tubes, extra])); const n = flow(tubes[from], tubes[i]); moves++; sel = -1; busy = false; sfx(full(tubes[i]) ? 'good' : 'drop'); say(`Poured into tube ${i + 1}`); draw({ i, n }); lab.querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true }); if (won(tubes)) { const l = level; sfx('win'); setTimeout(() => l === level && won(tubes) && Play.message('Perfectly sorted', `Level ${level} finished in ${moves} pours.`, 'Next level', () => open(level + 1)), 550); } };
    if (Play.reduced) return pour();
    A.style.zIndex = 5; A.style.transform = `translate(${b.left - a.left + (right ? -a.width * .75 : a.width * .75)}px,${b.top - a.top - a.height * .42}px) rotate(${right ? 62 : -62}deg)`; const tk = tubes; setTimeout(() => { if (tk === tubes) pour(); }, 270);
  }
  lab.addEventListener('click', e => { const b = e.target.closest('.tube'); if (b) tap(+b.dataset.i); });
  Play.keys(k => { const i = '1234567890'.indexOf(k); if (i >= 0 && i < tubes.length) { tap(i); return true; } if (k === 'u') { undo(); return true; } });
  function undo() { if (busy || !past.length) return; [tubes, extra] = JSON.parse(past.pop()); moves++; sel = -1; Play.hide(); sfx('move'); draw(); }
  Play.on('undo', undo); Play.on('new', reset); Play.on('tube', () => { if (extra || busy) return; past = []; extra = true; tubes.push([]); sfx('good'); draw(); });
  // Keeps following one worked-out route, so hints never send you in circles.
  let route = [];
  const id = T => JSON.stringify(T);
  function plan() {
    const k = route.findIndex(r => r.at === id(tubes)); if (k >= 0) return route.slice(k).map(r => r.move);
    const p = solve(tubes), T = tubes.map(t => [...t]); route = (p || []).map(m => { const at = id(T); flow(T[m[0]], T[m[1]]); return { at, move: m }; }); return p;
  }
  Play.on('hint', () => { if (busy) return; const p = plan(); if (!p?.length) { say('No way forward from here. Undo a few pours.'); const b = $('hint'); b.textContent = 'Stuck: undo'; setTimeout(() => { b.textContent = 'Hint'; }, 1800); return; } sel = p[0][0]; draw(); const t = lab.querySelector(`[data-i="${p[0][1]}"]`); t.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'none' }], { duration: 450, iterations: 2 }); });
  open(store.get('level', 1)); let lw = stage.clientWidth; new ResizeObserver(() => { if (stage.clientWidth !== lw && !busy) { lw = stage.clientWidth; draw(); } }).observe(stage);
  window.game = { get s() { return { tubes, level, moves }; }, tap, plan, solve, build, open, won };
}
