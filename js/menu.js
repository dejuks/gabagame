// Search shared by the menu and the home page. Every word typed must begin a word of the game, in any order.
// If nothing fits, one wrong, missing or extra letter is forgiven.
window.findGames = (items, text) => {
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2019]/g, ''), skip = new Set(['game', 'games', 'the', 'a', 'and', 'with', 'for']);
  const all = plain(text).split(/[^a-z0-9]+/).filter(Boolean), words = all.filter(w => !skip.has(w)); if (!words.length) return [...items];
  const near = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; const l = a.slice(i), r = b.slice(i); return r.startsWith(l.slice(1)) || r.slice(1).startsWith(l.slice(1)) || r.slice(1).startsWith(l) || (l[0] === r[1] && l[1] === r[0] && r.slice(2).startsWith(l.slice(2))); };
  const pick = test => [...items].filter(li => { const has = li.dataset.find.split(/[^a-z0-9]+/); return words.every(w => has.some(h => test(w, h))); });
  const exact = pick((w, h) => h.startsWith(w) || (w.length > 3 && w.endsWith('s') && h === w.slice(0, -1))); return exact.length ? exact : pick((w, h) => h.startsWith(w) || (w.length > 3 && h.length > 3 && near(w, h)));
};
{
  const b = document.getElementById('menu-btn'), m = document.getElementById('menu'), f = document.getElementById('menu-find'), list = document.getElementById('menu-list'), none = document.getElementById('menu-none');
  let items = [];
  // The games are added the first time the menu opens
  const fill = () => { list.innerHTML = GAMES.map(([slug, , , art]) => `<li><a href="${slug}.html"><img src="${art}" alt="" width="58" height="44" loading="lazy"></a></li>`).join(''); items = [...list.children]; items.forEach((li, i) => { li.dataset.find = GAMES[i][2]; li.firstChild.append(GAMES[i][1]); }); };
  const filter = () => { const hit = new Set(findGames(items, f.value)); for (const li of items) li.hidden = !hit.has(li); none.textContent = !f.value.trim() ? '' : hit.size ? `${hit.size} ${hit.size === 1 ? 'game' : 'games'} found` : 'No game found. Try another word.'; };
  const set = o => { m.hidden = !o; b.setAttribute('aria-expanded', o); if (!o) return; if (!items.length) fill(); f.value = ''; filter(); m.scrollTop = 0; if (matchMedia('(hover:hover)').matches) f.focus(); };
  b.addEventListener('click', () => set(m.hidden)); f.addEventListener('input', filter);
  // Letters typed here must not reach the game behind the menu. Enter opens the first game found.
  f.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter' && f.value.trim()) [...items].find(li => !li.hidden)?.querySelector('a').click(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
  document.addEventListener('click', e => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) set(false); });
}
