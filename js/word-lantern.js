{
  const { $, stage, store, sfx, stat, say } = Play, TRIES = 7;
  const cut = (s, n) => s.match(new RegExp('.{' + n + '}', 'g'));
  const lists = {}; for (const n in WORDS) lists[n] = { answers: cut(WORDS[n].answers, n), all: new Set(cut(WORDS[n].all, n)) };
  const css = document.createElement('style');
  css.textContent = `#lan{background:#072733;border-radius:22px;padding:0 4% 16px;container-type:inline-size;overflow:hidden}
#lan .row{display:flex;justify-content:center;gap:2%;border-top:5px solid #7a4a22;margin:0 -5%;padding:0 5%}
#lan .lamp{flex:0 1 92px}#lan .lamp svg{width:100%;overflow:visible}#lan .lamp text{font:400 40px var(--head);text-anchor:middle;fill:#e9f4ee}
#lan .lamp .glass{fill:#164756;stroke:#e0a04a;stroke-width:4}#lan .lamp.on .glass{fill:#ffc545}#lan .lamp.on text{fill:#3b1d00}#lan .lamp.ghost text{opacity:.35}#lan .lamp .halo{opacity:0}#lan .lamp.on .halo{opacity:1}
#lan .shake{animation:sh .3s}@keyframes sh{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
#lan .oil{display:flex;gap:6px;justify-content:center;align-items:center;margin:8px 0 10px;color:#cfe6e0;font-size:15px;font-weight:600}#lan .oil i{width:13px;height:18px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:#ffc545}#lan .oil i.no{background:#1f5261}
#log{display:grid;grid-template-columns:1fr 1fr;gap:7px 5%;min-height:calc(4*clamp(30px,8.4cqw,38px) + 21px);align-content:start}
#log div{display:flex;gap:3px;justify-content:center}#log span{flex:0 1 36px;height:clamp(30px,8.4cqw,38px);border-radius:50%;display:grid;place-items:center;font:700 clamp(15px,4.3cqw,19px)/1 var(--body);color:#8fb0b3;border:2px solid transparent}
#log .hit{background:#ffc545;color:#3b1d00}#log .near{border-color:#ffc545;color:#ffdf94}#log .miss{background:#0e3644}
#kb{margin-top:12px;display:grid;gap:6px}#kb div{display:flex;gap:5px;justify-content:center}#kb button{flex:1 1 0;max-width:54px;height:50px;padding:0;border:2px solid transparent;border-radius:10px;background:#1f5968;color:#fff;font:700 18px/1 var(--body);cursor:pointer;touch-action:manipulation}#kb .big{flex:1.7;max-width:86px;font-size:15px;background:#2f7486}
#kb .hit{background:#ffc545;color:#3b1d00}#kb .near{border-color:#ffc545;color:#ffdf94}#kb .miss{background:#0b303d;color:#7fa0a5}`;
  document.head.append(css); stage.style.setProperty('--ratio', .9);
  const root = document.createElement('div'); root.id = 'lan';
  root.innerHTML = '<div class="row"></div><div class="oil"></div><div id="log"></div><div id="kb">' + ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'].map(r => '<div>' + [...r].map(k => `<button type="button" data-k="${k}"${k === '>' ? ' class="big">Enter' : k === '<' ? ' class="big" aria-label="Delete">Del' : '>' + k.toUpperCase()}</button>`).join('') + '</div>').join('') + '</div>';
  stage.prepend(root); const [row, oil, log, kb] = root.children;
  let n, word, tries, typed, over, lit;
  const key = s => s + '-' + n;
  function mark(g) {
    const r = Array(n).fill('miss'), rest = {}; for (let i = 0; i < n; i++) g[i] === word[i] ? r[i] = 'hit' : rest[word[i]] = (rest[word[i]] || 0) + 1;
    for (let i = 0; i < n; i++) if (r[i] === 'miss' && rest[g[i]]) { r[i] = 'near'; rest[g[i]]--; } return r;
  }
  function start(saved) {
    Play.hide(); n = +$('len').value; over = false; typed = '';
    if (saved?.word?.length === n) ({ word, tries } = saved);
    else { const L = lists[n].answers, seen = store.get(key('seen'), []).slice(-Math.floor(L.length * .7)); const pool = L.filter(w => !seen.includes(w)); word = pool[Math.floor(Math.random() * pool.length)]; store.set(key('seen'), [...seen, word]); tries = []; }
    row.innerHTML = '<div class="lamp"><svg viewBox="0 0 80 132"><path d="M40 0v24" stroke="#7a4a22" stroke-width="4"/><circle class="halo" cx="40" cy="76" r="56" fill="#ffc54530"/><path d="M26 34q14-20 28 0z" fill="#e0a04a"/><path class="glass" d="M20 36h40q16 38 0 78H20q-16-40 0-78z"/><path d="M22 116h36v8H22z" fill="#e0a04a"/><text x="40" y="90"></text></svg></div>'.repeat(n);
    save(); draw();
  }
  const save = () => store.set('game', over ? null : { word, tries, n });
  function draw(flash) {
    lit = Array(n).fill(''); const ks = {};
    tries.forEach(g => mark(g).forEach((m, i) => { if (m === 'hit') lit[i] = g[i]; const o = ['miss', 'near', 'hit']; if (!ks[g[i]] || o.indexOf(m) > o.indexOf(ks[g[i]])) ks[g[i]] = m; }));
    [...row.children].forEach((l, i) => { const c = typed[i] || (over || !typed ? lit[i] : ''); l.querySelector('text').textContent = (typed[i] || lit[i] || '').toUpperCase(); l.className = 'lamp' + (lit[i] && (!typed[i] || typed[i] === lit[i]) ? ' on' : '') + (!typed[i] && typed ? ' ghost' : ''); });
    oil.innerHTML = 'Oil left ' + [...Array(TRIES).keys()].map(i => `<i class="${i < TRIES - tries.length ? '' : 'no'}"></i>`).join('');
    log.innerHTML = tries.map(g => { const m = mark(g); return '<div>' + [...g].map((c, i) => `<span class="${m[i]}" aria-label="${c} ${{ hit: 'right place', near: 'in the word, wrong place', miss: 'not in the word' }[m[i]]}">${c.toUpperCase()}</span>`).join('') + '</div>'; }).join('');
    kb.querySelectorAll('[data-k]').forEach(b => { if (!b.classList.contains('big')) b.className = ks[b.dataset.k] || ''; });
    stat('streak', store.get('streak', 0)); stat('best', store.get('beststreak', 0)); stat('solved', store.get('solved', 0));
  }
  function shake(t) { say(t); sfx('bad'); row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); oil.textContent = t; clearTimeout(shake.t); shake.t = setTimeout(draw, 1400); }
  function enter() {
    if (typed.length < n) return shake('That word needs ' + n + ' letters'); if (!lists[n].all.has(typed)) return shake('Not in the word list'); if (tries.includes(typed)) return shake('You already tried that');
    clearTimeout(shake.t); const g = typed, m = mark(g); tries.push(g); typed = ''; say(g + ': ' + m.join(', '));
    if (g === word || tries.length === TRIES) {
      over = true; const win = g === word, st = win ? store.get('streak', 0) + 1 : 0; store.set('streak', st); if (win) store.set('solved', store.get('solved', 0) + 1); if (st > store.get('beststreak', 0)) store.set('beststreak', st);
      sfx(win ? 'win' : 'lose'); const w = word; setTimeout(() => over && w === word && Play.message(win ? 'All lanterns lit!' : 'Out of oil', win ? `You found “${word}” in ${tries.length} ${tries.length === 1 ? 'guess' : 'guesses'}.` : `The word was “${word}”.`, 'Next word', () => start()), 900);
    } else sfx(m.includes('hit') ? 'good' : 'move');
    save(); draw();
  }
  function press(k) { if (over || Play.open) return; if (k === '>') return enter(); if (k === '<') typed = typed.slice(0, -1); else if (typed.length < n) { typed += k; sfx('tap'); } clearTimeout(shake.t); draw(); }
  kb.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { press(b.dataset.k); if (e.detail) b.blur(); } });
  Play.keys(k => { if (k === 'Enter') press('>'); else if (k === 'Backspace') press('<'); else if (/^[a-z]$/.test(k)) press(k); else return; return true; });
  $('len').addEventListener('change', () => { $('len').blur(); store.set('len', $('len').value); start(); });
  Play.on('new', () => { if (tries.length && !over) store.set('streak', 0); start(); });
  const saved = store.get('game', null); $('len').value = saved?.n || store.get('len', 5); start(saved);
  window.game = { get s() { return { word, tries, typed, over, n }; }, press, mark };
}
