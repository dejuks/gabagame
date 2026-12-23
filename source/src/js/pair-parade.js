{
  const { $, stage, store, sfx, stat, say } = Play;
  const eye = (a, b, r = 4) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#2b1238"/><circle cx="${a - r * .3}" cy="${b - r * .35}" r="${r * .35}" fill="#fff"/>`;
  const E2 = (y = 48, d = 16, r) => eye(50 - d, y, r) + eye(50 + d, y, r), C = (a, b, r, f) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${f}"/>`, P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, L = (d, w = 3, c = '#2b1238') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const FACE = {
    fox: ['#ffe1c2', P('M14 14 40 30H60L86 14 84 54Q70 88 50 88T16 54z', '#f07a2c') + P('M16 54Q34 50 50 78 66 50 84 54 74 88 50 88T16 54', '#fff3df') + C(50, 78, 6, '#2b1238') + E2(50, 17)],
    owl: ['#dcd3f5', P('M18 20Q50 6 82 20 90 88 50 90 10 88 18 20', '#7a5a3c') + C(35, 44, 18, '#fff3df') + C(65, 44, 18, '#fff3df') + eye(35, 44, 8) + eye(65, 44, 8) + P('M43 54h14l-7 14z', '#ffb01f') + L('M34 76q4 5 8 0m4 4q4 5 8 0m4-4q4 5 8 0', 3, '#fff3df')],
    bear: ['#cdeef0', C(24, 26, 14, '#8a5a34') + C(76, 26, 14, '#8a5a34') + C(24, 26, 7, '#e0b48a') + C(76, 26, 7, '#e0b48a') + C(50, 52, 36, '#8a5a34') + `<ellipse cx="50" cy="64" rx="18" ry="14" fill="#e0b48a"/><ellipse cx="50" cy="58" rx="7" ry="5" fill="#2b1238"/>` + E2(44, 17) + L('M50 63v5q-6 6-10 1m10-1q6 6 10 1')],
    frog: ['#fff2b0', C(28, 26, 15, '#5fae45') + C(72, 26, 15, '#5fae45') + `<ellipse cx="50" cy="56" rx="40" ry="31" fill="#5fae45"/>` + C(28, 25, 9, '#fff') + C(72, 25, 9, '#fff') + eye(28, 26, 5) + eye(72, 26, 5) + L('M22 58q28 24 56 0', 4) + C(20, 66, 6, '#ff9ab8') + C(80, 66, 6, '#ff9ab8')],
    rabbit: ['#f9d2e2', `<ellipse cx="34" cy="24" rx="10" ry="24" fill="#fff"/><ellipse cx="66" cy="24" rx="10" ry="24" fill="#fff"/><ellipse cx="34" cy="26" rx="5" ry="17" fill="#ff9ab8"/><ellipse cx="66" cy="26" rx="5" ry="17" fill="#ff9ab8"/>` + C(50, 62, 30, '#fff') + E2(58, 13) + P('M45 66h10l-5 6z', '#e6315c') + L('M50 72v4') + P('M45 77h10v8H45z', '#fff', 'stroke="#2b1238" stroke-width="2.5"')],
    lion: ['#cfe8a4', Array.from({ length: 12 }, (_, i) => C(50 + Math.cos(i * .5236) * 32, 52 + Math.sin(i * .5236) * 32, 13, '#c4571a')).join('') + C(50, 52, 29, '#ffc34a') + E2(46, 12) + P('M43 56h14l-7 8z', '#7a2f0c') + L('M50 64q-6 9-12 2m12-2q6 9 12 2')],
    panda: ['#ffd0c4', C(22, 26, 14, '#2b2438') + C(78, 26, 14, '#2b2438') + C(50, 54, 36, '#fff') + `<ellipse cx="34" cy="50" rx="11" ry="14" fill="#2b2438" transform="rotate(25 34 50)"/><ellipse cx="66" cy="50" rx="11" ry="14" fill="#2b2438" transform="rotate(-25 66 50)"/>` + C(35, 49, 4.5, '#fff') + C(65, 49, 4.5, '#fff') + `<ellipse cx="50" cy="65" rx="6" ry="4" fill="#2b2438"/>` + L('M42 72q8 7 16 0')],
    pig: ['#bfe6ff', P('M18 16l24 10-20 20zM82 16 58 26l20 20z', '#f0769c') + C(50, 54, 35, '#ffa3bf') + `<ellipse cx="50" cy="62" rx="16" ry="11" fill="#f0769c"/>` + C(44, 62, 3.6, '#8a2a4c') + C(56, 62, 3.6, '#8a2a4c') + E2(45, 18) + L('M40 78q10 6 20 0')],
    chick: ['#d8c8ff', L('M50 20q-8-12-14-6m14 6q0-14 6-14', 5, '#f58a1f') + C(50, 54, 35, '#ffd83c') + E2(48, 15) + P('M40 57h20L50 70z', '#f58a1f') + C(26, 62, 6, '#ffa75a') + C(74, 62, 6, '#ffa75a')],
    cat: ['#ffe48a', P('M16 12l26 18H58L84 12l-2 44Q78 88 50 88T18 56z', '#565f7a') + P('M22 24l12 9-10 9zM78 24l-12 9 10 9z', '#ff9ab8') + `<ellipse cx="34" cy="50" rx="8" ry="9" fill="#c9f07a"/><ellipse cx="66" cy="50" rx="8" ry="9" fill="#c9f07a"/><ellipse cx="34" cy="50" rx="2.6" ry="8" fill="#2b1238"/><ellipse cx="66" cy="50" rx="2.6" ry="8" fill="#2b1238"/>` + P('M45 62h10l-5 6z', '#ff9ab8') + L('M50 68q-5 7-10 2m10-2q5 7 10 2M20 64l-14-3m14 9-13 4M80 64l14-3m-14 9 13 4', 2.5, '#fff')],
    toucan: ['#ffc9a8', C(40, 50, 34, '#22263c') + C(38, 58, 20, '#fff') + P('M46 36Q96 26 96 58 96 74 84 76 82 60 46 60z', '#ffb01f') + P('M80 32Q96 40 96 58 96 74 84 76 82 60 80 56z', '#e63b23') + C(38, 38, 10, '#3fb8d8') + eye(38, 38, 5)],
    koala: ['#ffd98a', C(20, 38, 19, '#93a0b4') + C(80, 38, 19, '#93a0b4') + C(20, 38, 10, '#f3c9d6') + C(80, 38, 10, '#f3c9d6') + C(50, 54, 33, '#aeb9ca') + E2(48, 17) + `<ellipse cx="50" cy="58" rx="9" ry="13" fill="#2b2438"/>` + L('M42 76q8 6 16 0')]
  };
  const KEYS = Object.keys(FACE), SIZES = { 12: [4, 3], 16: [4, 4], 24: [6, 4] };
  const css = document.createElement('style');
  css.textContent = `#par{border-radius:22px;background:#8f1a14;padding:3%;display:grid;gap:2.2%;container-type:inline-size;aspect-ratio:var(--ar)}#stage{perspective:900px}
#par button{border:0;background:none;padding:0;cursor:pointer;position:relative;transform-style:preserve-3d;transition:transform .32s;border-radius:16px}#par button.on{transform:rotateY(180deg)}#par button.ok{cursor:default}#par button.ok .f{box-shadow:0 0 0 5px #ffc93c}#par button.ok{animation:yay .4s}@keyframes yay{40%{transform:rotateY(180deg) scale(1.1)}}
#par span{position:absolute;inset:0;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center;overflow:hidden}#par .b{background:#ffc93c}#par .b svg{width:100%;height:100%}#par .f{transform:rotateY(180deg)}#par .f svg{width:82%;height:82%}`;
  document.head.append(css); const box = document.createElement('div'); box.id = 'par'; stage.prepend(box);
  const back = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M50 50 0-20h34zM50 50 66-20h34zM50 50 130 20v30zM50 50 130 80v40zM50 50 66 130H34zM50 50 0 130-30 80zM50 50-30 50V20z" fill="#f0912a"/><circle cx="50" cy="50" r="22" fill="#e63b23"/><path d="M50 34l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff3df"/></svg>';
  let deck, up, turns, found, busy, state, run, n;
  function show() { stat('turns', turns); stat('left', deck.length / 2 - found); const b = store.get('best-' + n, 0); stat('best', b || '–'); }
  function start() {
    Play.hide(); n = +$('size').value; let [c, r] = SIZES[n]; if (n === 24 && innerWidth < 620) [c, r] = [r, c]; if (n === 12 && innerWidth < 620) [c, r] = [3, 4]; const ks = Play.shuffle([...KEYS]).slice(0, n / 2); deck = Play.shuffle([...ks, ...ks]).map(k => ({ k, up: false, ok: false })); up = []; turns = 0; found = 0; busy = false; run = 0; state = 'run';
    box.style.cssText = `--ar:${c}/${r};grid-template:repeat(${r},minmax(0,1fr))/repeat(${c},minmax(0,1fr))`; stage.style.setProperty('--ratio', c / r);
    box.innerHTML = deck.map((d, i) => `<button type="button" data-i="${i}"><span class="b">${back}</span><span class="f" style="background:${FACE[d.k][0]}"></span></button>`).join(''); paint(); show();
  }
  function paint() { [...box.children].forEach((b, i) => { const d = deck[i], f = b.querySelector('.f'); b.className = (d.up || d.ok ? 'on' : '') + (d.ok ? ' ok' : ''); if ((d.up || d.ok) && !f.firstChild) f.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${FACE[d.k][1]}</svg>`; b.setAttribute('aria-label', `Card ${i + 1}, ${d.ok ? d.k + ', matched' : d.up ? d.k : 'face down'}`); }); }
  function flip(i) {
    const d = deck[i]; if (busy || d.up || d.ok || state !== 'run' || Play.open) return; d.up = true; up.push(i); sfx('tap'); say(d.k); paint(); if (up.length < 2) return;
    turns++; const [a, b] = up.map(q => deck[q]); up = []; const D = deck;
    if (a.k === b.k) { busy = true; setTimeout(() => { if (D !== deck) return; a.ok = b.ok = true; busy = false; found++; run++; sfx(run > 1 ? 'great' : 'good', 1 + run * .06); paint(); show(); if (found === deck.length / 2) { state = 'over'; const k = 'best-' + n, o = store.get(k, 0); if (!o || turns < o) store.set(k, turns); show(); sfx('win'); setTimeout(() => D === deck && Play.message('What a parade!', `All ${n / 2} pairs in ${turns} turns.${!o || turns < o ? ' That is your best yet.' : ''}`, 'Play again', start), 700); } }, 340); }
    else { run = 0; busy = true; setTimeout(() => { if (D !== deck) return; a.up = b.up = false; busy = false; paint(); sfx('drop'); }, 950); } show();
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) flip(+b.dataset.i); });
  Play.keys(k => { const c = getComputedStyle(box).gridTemplateColumns.split(' ').length, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -c, ArrowDown: c }[k]; if (!d) return; const i = [...box.children].indexOf(document.activeElement), t = box.children[i < 0 ? 0 : i + d]; t?.focus({ preventScroll: true }); return true; });
  Play.on('new', start); $('size').addEventListener('change', () => { store.set('size', $('size').value); $('size').blur(); start(); }); $('size').value = store.get('size', '16'); start();
  window.game = { get s() { return { deck, turns, found, state, busy }; }, flip };
}
