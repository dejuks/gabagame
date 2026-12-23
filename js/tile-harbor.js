{
  const { $, stage, store, sfx, stat, say } = Play, DOCK = 7, T = 100 / 7.6;
  const s = (c, d, e = '') => `<path d="${d}" fill="${c}"/>${e}`, l = (c, d, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ICON = {
    anchor: l('#1d4f91', 'M32 20v36M14 38c0 24 36 24 36 0M22 27h20', 6) + '<circle cx="32" cy="13" r="6" fill="none" stroke="#1d4f91" stroke-width="5"/>',
    fish: s('#f58a1f', 'M6 32c12-20 32-18 40-4l12-10v28L46 36C38 50 18 52 6 32z', '<circle cx="19" cy="29" r="3.5" fill="#fff"/><path d="M29 21q6 11 0 22" stroke="#fff" stroke-width="3" fill="none"/>'),
    boat: s('#fff', 'M34 8v30h20z', '') + s('#e63b23', 'M30 14v24H14z') + s('#7a4a22', 'M8 42h48l-8 14H16z') + l('#7a4a22', 'M32 6v36', 3),
    lighthouse: s('#e63b23', 'M25 20h14l5 38H20z') + s('#fff', 'M23.5 30h17l1.2 9H22.3zM21.5 47h21l1 8H20.5z') + s('#ffc928', 'M25 10h14v10H25z') + s('#1d3a6b', 'M22 10 32 2l10 8z'),
    shell: s('#ff9ab8', 'M32 56C10 50 4 30 12 20c6-8 14-8 20-12 6 4 14 4 20 12 8 10 2 30-20 36z') + l('#d6557f', 'M32 52V14M30 52 17 22M34 52l13-30', 3),
    crab: l('#d8331f', 'M14 40 6 48M18 46l-6 9M50 40l8 8M46 46l6 9M16 30 9 20M48 30l7-10', 4) + '<ellipse cx="32" cy="38" rx="19" ry="13" fill="#ee4b35"/><circle cx="8" cy="15" r="7" fill="#ee4b35"/><circle cx="56" cy="15" r="7" fill="#ee4b35"/><circle cx="26" cy="33" r="3" fill="#fff"/><circle cx="38" cy="33" r="3" fill="#fff"/>',
    ring: '<circle cx="32" cy="32" r="19" fill="none" stroke="#fff" stroke-width="13"/><circle cx="32" cy="32" r="19" fill="none" stroke="#e63b23" stroke-width="13" stroke-dasharray="15 14.84"/><circle cx="32" cy="32" r="26" fill="none" stroke="#8b1c0c" stroke-width="1.5"/>',
    wheel: l('#8a5226', 'M32 4v56M4 32h56M12 12l40 40M52 12 12 52', 4) + '<circle cx="32" cy="32" r="17" fill="none" stroke="#b3703a" stroke-width="7"/><circle cx="32" cy="32" r="6" fill="#ffc928"/>',
    star: s('#ffb52e', 'M32 5c4 0 6 16 9 18s18 0 19 4-14 11-15 15 7 16 4 18-13-8-17-8-14 10-17 8 5-14 4-18S3 31 4 27s16-2 19-4 5-18 9-18z') + '<g fill="#d9780c"><circle cx="32" cy="32" r="3"/><circle cx="32" cy="18" r="2"/><circle cx="46" cy="29" r="2"/><circle cx="18" cy="29" r="2"/><circle cx="24" cy="46" r="2"/><circle cx="40" cy="46" r="2"/></g>',
    whale: s('#3f7fd0', 'M4 36c0-18 34-22 42 0 2 4 6 2 6-4-6 0-8-6-8-10 6 0 8 2 10 5 2-3 4-5 8-5 0 6-2 10-6 11 2 16-8 23-22 23C14 56 4 50 4 36z') + '<circle cx="16" cy="36" r="2.8" fill="#fff"/>' + l('#7cc6ee', 'M22 18V9M22 9q-6-6-10 0M22 9q6-6 10 0', 3.5),
    bottle: s('#3aa37a', 'M26 4h12v14c8 4 10 8 10 16v18q0 8-8 8H24q-8 0-8-8V34c0-8 2-12 10-16z') + s('#fff3d0', 'M22 32h20v18H22z') + l('#a06a2a', 'M26 38h12M26 44h8', 2.5),
    gull: s('#fff', 'M4 24c12-8 20-4 28 6 8-10 16-14 28-6-10 0-16 4-20 14-3 7-13 7-16 0C20 28 14 24 4 24z', '<path d="M4 24c12-8 20-4 28 6 8-10 16-14 28-6-10 0-16 4-20 14-3 7-13 7-16 0C20 28 14 24 4 24z" fill="none" stroke="#5c7690" stroke-width="2.5"/>') + s('#f58a1f', 'M30 43h4l-2 7z'),
    map: s('#e8c37a', 'M6 14l17-6 18 6 17-6v42l-17 6-18-6-17 6z') + l('#7a4a22', 'M15 42q8-14 16-8t12-10', 3) + l('#e63b23', 'M42 18l8 8M50 18l-8 8', 4),
    drop: s('#2aa9c9', 'M32 5c12 16 18 24 18 35a18 18 0 0 1-36 0c0-11 6-19 18-35z') + l('#fff', 'M24 40a9 9 0 0 0 8 9', 4)
  };
  const KEYS = Object.keys(ICON);
  const css = document.createElement('style');
  css.textContent = `#sea{position:relative;border-radius:22px;background:#6fc3dd;overflow:hidden;aspect-ratio:7.6/9.7}#sea .bg{position:absolute;inset:0;width:100%;height:100%}
#sea .tile{position:absolute;width:${T}%;aspect-ratio:1;padding:0;border:0;border-radius:14%;background:#fff4d9;box-shadow:0 .28em 0 #c79a55,0 .5em .5em #06264a55;cursor:pointer;transition:left .22s,top .22s,transform .22s,opacity .2s;display:grid;place-items:center;font-size:clamp(9px,2.6cqw,15px)}
#sea .tile svg{width:78%}#sea .tile.no{background:#a9b0a6;cursor:default}#sea .tile.no svg{opacity:.55}#sea .tile.gone{transform:scale(0);opacity:0;pointer-events:none}#sea .tile.in{z-index:900!important;cursor:default}#sea .tile.bad{animation:sh .25s}@keyframes sh{30%{transform:translateX(-5px)}70%{transform:translateX(5px)}}
#sea .dock{position:absolute;left:1.5%;right:1.5%;bottom:1.5%;height:14.2%;background:#7a4a22;border-radius:16px;display:grid;grid-template-columns:repeat(7,1fr);gap:1%;padding:1.3%}#sea .dock i{background:#5a3214;border-radius:12px}#stage{container-type:inline-size}`;
  document.head.append(css); stage.style.setProperty('--ratio', 7.6 / 9.7);
  const sea = document.createElement('div'); sea.id = 'sea';
  sea.innerHTML = '<svg class="bg" viewBox="0 0 76 97" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h76v97H0z" fill="#8fd6e8"/><path d="M0 18q10-5 19 0t19 0 19 0 19 0v79H0z" fill="#5bb8d6"/><path d="M0 40q10-5 19 0t19 0 19 0 19 0v57H0z" fill="#3a9dc4"/><path d="M0 63q10-5 19 0t19 0 19 0 19 0v34H0z" fill="#2580ad"/></svg><div class="dock">' + '<i></i>'.repeat(7) + '</div>';
  stage.prepend(sea);
  let tiles, dock, level, past, over, shuffles, extra;
  const free = (t, set = tiles) => !set.some(o => o.on && o.z > t.z && Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1);
  // Lays out mirrored layers, then hands out pictures three at a time to tiles that can be reached in that order.
  function build(l) {
    const r = Play.rng(l * 77 + 5), goal = Math.min(84, 18 + (l - 1) * 6), types = Math.min(KEYS.length, 4 + l), layers = Math.min(5, 2 + Math.floor((l + 1) / 2)); let set = [];
    for (let z = 0; z < layers; z++) {
      const o = z % 2 ? .5 : 0, w = z % 2 ? 6 : 7, h = z % 2 ? 6 : 7, pairs = []; for (let y = 0; y < h; y++) for (let x = 0; x < Math.ceil(w / 2); x++) pairs.push([x, y]);
      pairs.sort((a, b) => Math.hypot(a[0] - (w - 1) / 2, a[1] - (h - 1) / 2) - Math.hypot(b[0] - (w - 1) / 2, b[1] - (h - 1) / 2) + (r() - .5) * 2.4);
      const want = Math.round(goal * (z === layers - 1 ? 1 - set.length / goal : (layers - z) / (layers * (layers + 1) / 2))); let n = 0;
      for (const [x, y] of pairs) { if (n >= want) break; set.push({ x: x + o, y: y + o, z }); n++; if (x !== w - 1 - x) { set.push({ x: w - 1 - x + o, y: y + o, z }); n++; } }
    }
    while (set.length % 3) set.pop(); set.forEach((t, i) => { t.on = true; t.i = i; });
    const names = Play.shuffle([...KEYS], r).slice(0, types); let k = 0;
    while (set.some(t => t.on)) { const name = names[k++ % names.length]; for (let j = 0; j < 3; j++) { const f = set.filter(t => t.on && free(t, set)), t = f[Math.floor(r() * f.length)]; t.on = false; t.k = name; } }
    set.forEach(t => { t.on = true; }); return set;
  }
  function open(l) {
    level = l; store.set('level', l); if (l > store.get('best', 1)) store.set('best', l); Play.hide(); sea.querySelectorAll('.tile').forEach(e => e.remove());
    tiles = build(l); dock = []; past = []; over = false; extra = false; shuffles = 2;
    for (const t of tiles) { const e = document.createElement('button'); e.type = 'button'; e.className = 'tile'; e.dataset.i = t.i; t.el = e; sea.append(e); } draw();
  }
  function draw() {
    for (const t of tiles) {
      const e = t.el, f = t.on && free(t); if (e._k !== t.k) { e.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[t.k]}</svg>`; e._k = t.k; }
      const d = dock.indexOf(t); e.className = 'tile' + (t.on ? f ? '' : ' no' : d >= 0 ? ' in' : ' gone');
      if (t.on) { e.style.left = 4 + t.x * T * .998 + '%'; e.style.top = 2.5 + t.y * T * 7.6 / 9.7 + '%'; e.style.zIndex = t.z * 100 + Math.round(t.y * 10); } else if (d >= 0) { e.style.left = 2.55 + d * 13.62 + '%'; e.style.top = 85.7 + '%'; }
      e.disabled = !t.on; e.tabIndex = f ? 0 : -1; e.setAttribute('aria-label', t.k + (f ? '' : ', covered'));
    }
    stat('level', level); stat('left', tiles.filter(t => t.on).length); stat('best', store.get('best', 1)); $('undo').disabled = !past.length || over; $('shuffle').disabled = !shuffles || over; $('shuffle').textContent = `Shuffle (${shuffles})`;
  }
  function pick(t) {
    if (over || Play.open || !t.on) return; if (!free(t)) { t.el.classList.remove('bad'); void t.el.offsetWidth; t.el.classList.add('bad'); return sfx('bad'); }
    t.on = false; const j = dock.findLastIndex(d => d.k === t.k); j < 0 ? dock.push(t) : dock.splice(j + 1, 0, t); past.push(t); sfx('tap');
    const same = dock.filter(d => d.k === t.k);
    if (same.length === 3) { draw(); past = []; dock = dock.filter(d => d.k !== t.k); sfx('good'); say('Matched three: ' + t.k); setTimeout(draw, 230); }
    if (!tiles.some(q => q.on) && !dock.length) { over = true; sfx('win'); setTimeout(() => over && Play.message('Harbor cleared!', `Every tile on level ${level} is matched.`, 'Next level', () => open(level + 1)), 600); }
    else if (dock.length >= DOCK) { over = true; sfx('lose'); setTimeout(() => over && Play.message('The dock is full', 'All seven berths are taken and nothing matches.', 'Try again', () => open(level), extra ? {} : { reward: { label: 'three tiles back', give: () => { extra = true; over = false; past = []; dock.splice(-3).forEach(t => { t.on = true; }); draw(); } } }), 450); }
    if (same.length !== 3) draw();
  }
  sea.addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) pick(tiles[+b.dataset.i]); });
  Play.on('new', () => open(level));
  Play.on('undo', () => { const t = past.pop(); if (!t || over) return; dock.splice(dock.indexOf(t), 1); t.on = true; sfx('move'); draw(); });
  Play.on('shuffle', () => { if (!shuffles || over) return; shuffles--; const on = tiles.filter(t => t.on), ks = Play.shuffle(on.map(t => t.k)); on.forEach((t, i) => { t.k = ks[i]; }); sfx('move'); draw(); });
  open(store.get('level', 1));
  window.game = { get s() { return { tiles, dock, level, over }; }, pick, free, open, build };
}
