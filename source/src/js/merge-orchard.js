{
  const { $, stage, store, sfx, stat } = Play, N = 4;
  stage.style.setProperty('--ratio', 1);
  const leaf = '<path d="M50 26q4-16 22-15-3 16-22 15" fill="#5fa83a"/><path d="M50 30V16" stroke="#6b4020" stroke-width="5" stroke-linecap="round"/>';
  const shine = '<ellipse cx="38" cy="45" rx="6" ry="10" fill="#fff" opacity=".45" transform="rotate(25 38 45)"/>';
  const FRUIT = [null,
    ['Cherry', '#ffe1dc', `<path d="M36 60Q40 30 58 14Q62 40 66 62" fill="none" stroke="#4d7a2c" stroke-width="4"/><circle cx="34" cy="66" r="17" fill="#d3203a"/><circle cx="67" cy="69" r="17" fill="#b5122c"/>`],
    ['Plum', '#e8dcf7', `<ellipse cx="50" cy="57" rx="27" ry="30" fill="#6b3fa0"/><path d="M50 28q-10 28 0 58" stroke="#4c2878" stroke-width="3" fill="none"/>${leaf}${shine}`],
    ['Lemon', '#fff6b8', `<path d="M14 58q8-4 10-10c14-26 40-26 52 0q2 6 10 10-8 4-10 10c-12 24-38 24-52 0q-2-6-10-10" fill="#f6cf1f"/>${shine}`],
    ['Orange', '#ffe2bd', `<circle cx="50" cy="58" r="30" fill="#f58a1f"/>${leaf}${shine}`],
    ['Apple', '#ffd0c9', `<path d="M50 34c-14-10-34-2-34 20 0 20 14 36 26 36 5 0 5-2 8-2s3 2 8 2c12 0 26-16 26-36 0-22-20-30-34-20" fill="#e23a2a"/>${leaf}${shine}`],
    ['Pear', '#e6f3bd', `<path d="M50 24c-12 0-15 12-17 22-3 12-13 16-13 28 0 12 14 18 30 18s30-6 30-18c0-12-10-16-13-28-2-10-5-22-17-22" fill="#a5c634"/>${leaf}`],
    ['Peach', '#ffd9cf', `<circle cx="50" cy="58" r="31" fill="#ff9a76"/><path d="M52 27q-16 28 2 62" stroke="#e06a4c" stroke-width="4" fill="none"/>${leaf}${shine}`],
    ['Grapes', '#dcd3f5', `<g fill="#5a3bb0"><circle cx="32" cy="42" r="12"/><circle cx="68" cy="42" r="12"/><circle cx="41" cy="60" r="12"/><circle cx="50" cy="79" r="12"/></g><g fill="#7858d1"><circle cx="50" cy="42" r="12"/><circle cx="59" cy="60" r="12"/></g>${leaf}`],
    ['Pineapple', '#fff0a8', `<path d="M50 30 30 10l14 5 6-13 6 13 14-5z" fill="#3f8f3a"/><ellipse cx="50" cy="61" rx="25" ry="32" fill="#eba91b"/><path d="M30 45l36 40M70 45 34 85M26 62l22 28M74 62 52 90M40 34l32 34M60 34 28 68" stroke="#b87710" stroke-width="3"/>`],
    ['Watermelon', '#cdf0cf', `<path d="M8 40h84a42 42 0 0 1-84 0" fill="#2f8f46"/><path d="M15 40h70a35 35 0 0 1-70 0" fill="#eafbe0"/><path d="M20 40h60a30 30 0 0 1-60 0" fill="#ee3f4e"/><g fill="#3a1420"><circle cx="38" cy="50" r="3"/><circle cx="50" cy="56" r="3"/><circle cx="62" cy="50" r="3"/></g>`],
    ['Golden apple', '#ffc93c', `<path d="M50 34c-14-10-34-2-34 20 0 20 14 36 26 36 5 0 5-2 8-2s3 2 8 2c12 0 26-16 26-36 0-22-20-30-34-20" fill="#fff0a0" stroke="#a86b00" stroke-width="4"/>${leaf}${shine}`]];
  const css = document.createElement('style');
  css.textContent = `#orchard{position:relative;aspect-ratio:1;background:#1c4a27;border-radius:22px;padding:2.4%}
#orchard .bed{position:relative;width:100%;height:100%;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr)}
#orchard .bed i{margin:5%;border-radius:16px;background:#2b6336}
#orchard .t{position:absolute;left:0;top:0;width:25%;height:25%;padding:1.25%;transition:transform .13s ease-out;container-type:inline-size}
#orchard .t div{height:100%;border-radius:16px;display:grid;place-items:center;align-content:center;color:#2b1238;box-shadow:inset 0 -6px 0 #2b123826}
#orchard .t svg{width:58cqw;height:58cqw}#orchard .t b{font:900 22cqw/1 var(--body)}
#orchard .new div{animation:grow .18s .09s backwards}#orchard .pop div{animation:pop .2s}
@keyframes grow{from{transform:scale(0)}}@keyframes pop{50%{transform:scale(1.14)}}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'orchard'; box.innerHTML = '<div class="bed">' + '<i></i>'.repeat(16) + '</div>'; stage.prepend(box);
  const bed = box.firstChild;
  let tiles = [], score = 0, won = false, over = false, past = [];
  const at = (r, c) => tiles.find(t => t.r === r && t.c === c);
  function paint(t, how = '') {
    if (!t.el) { t.el = document.createElement('div'); bed.append(t.el); }
    t.el.className = 't ' + how; t.el.style.transform = `translate(${t.c * 100}%,${t.r * 100}%)`;
    if (t.shown !== t.n) { const f = FRUIT[Math.min(11, t.n)]; t.el.innerHTML = `<div style="background:${f[1]}"><svg viewBox="0 0 100 100" role="img" aria-label="${f[0]}">${f[2]}</svg><b>${2 ** t.n}</b></div>`; t.shown = t.n; }
  }
  function sprout() {
    const free = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!at(r, c)) free.push([r, c]);
    if (!free.length) return;
    const [r, c] = free[Math.floor(Math.random() * free.length)], t = { r, c, n: Math.random() < .9 ? 1 : 2 }; tiles.push(t); paint(t, 'new');
  }
  const pack = () => ({ tiles: tiles.map(({ r, c, n }) => ({ r, c, n })), score, won });
  function load(s) { tiles.forEach(t => t.el.remove()); tiles = s.tiles.map(t => ({ ...t })); score = s.score; won = s.won; over = false; tiles.forEach(t => paint(t)); show(); }
  function show() { stat('score', score); Play.best(score); $('undo').disabled = !past.length; stat('top', FRUIT[Math.min(11, Math.max(1, ...tiles.map(t => t.n)))][0]); }
  function start(saved) {
    Play.hide(); past = [];
    if (saved?.tiles?.length) return load(saved);
    load({ tiles: [], score: 0, won: false }); sprout(); sprout(); show(); store.set('game', pack());
  }
  const stuck = () => tiles.length === 16 && !tiles.some(t => at(t.r, t.c + 1)?.n === t.n || at(t.r + 1, t.c)?.n === t.n);
  function move(dir) {
    if (over || Play.open) return false;
    const before = pack(), v = dir === 'left' || dir === 'right', back = dir === 'right' || dir === 'down', gone = [], grown = [];
    let moved = false, gain = 0;
    for (let k = 0; k < N; k++) {
      const line = tiles.filter(t => (v ? t.r : t.c) === k).sort((a, b) => (v ? a.c - b.c : a.r - b.r) * (back ? -1 : 1));
      let pos = 0, last = null;
      for (const t of line) {
        if (last && last.n === t.n && !last.m) { last.m = true; last.n++; gain += 2 ** last.n; t.c = last.c; t.r = last.r; gone.push(t); grown.push(last); moved = true; last = null; continue; }
        const p = back ? N - 1 - pos : pos; if ((v ? t.c : t.r) !== p) moved = true;
        if (v) t.c = p; else t.r = p; pos++; last = t;
      }
    }
    tiles.forEach(t => delete t.m);
    if (!moved) return false;
    past.push(before); if (past.length > 20) past.shift();
    tiles = tiles.filter(t => !gone.includes(t));
    gone.forEach(t => { t.el.style.transform = `translate(${t.c * 100}%,${t.r * 100}%)`; t.el.style.zIndex = -1; setTimeout(() => t.el.remove(), 130); });
    tiles.forEach(t => paint(t, grown.includes(t) ? 'pop' : ''));
    score += gain; sprout(); gain ? sfx(gain >= 128 ? 'great' : 'good') : sfx('move');
    show(); store.set('game', pack());
    if (!won && tiles.some(t => t.n >= 11)) { won = true; store.set('game', pack()); sfx('win'); Play.message('Golden apple!', 'You merged all the way to 2048. Keep going for a higher score.', 'Keep playing'); }
    else if (stuck()) { over = true; store.set('game', null); sfx('lose'); Play.message('No moves left', 'You scored ' + score + '. Undo a step or start a new orchard.', 'New game', () => start()); }
    return true;
  }
  Play.keys(k => { const d = Play.arrows[k]; if (d) { move(d); return true; } });
  Play.swipe(stage, d => { move(d); return 'once'; });
  Play.on('new', () => start());
  Play.on('undo', () => { if (past.length) { Play.hide(); load(past.pop()); store.set('game', pack()); } });
  start(store.get('game', null));
  window.game = { get s() { return { ...pack(), over }; }, move, load };
}
