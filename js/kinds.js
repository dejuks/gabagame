// Search and kinds on the home page. Both work together, and the choice is kept in the address, so Back and shared links work.
(() => {
  const $ = id => document.getElementById(id), box = document.querySelector('.kinds'), list = $('all'), items = [...list.children], note = $('shown'), find = $('find'), wider = $('wider'); let kind = '';
  const show = move => {
    const button = box.querySelector(`[data-kind="${CSS.escape(kind)}"]`) || box.firstElementChild, text = find.value.trim(); kind = button.dataset.kind;
    const found = findGames(items, text), hit = new Set(found.filter(li => !kind || li.dataset.cats.split(' ').includes(kind))), n = hit.size, more = kind && text ? found.length - n : 0;
    for (const li of items) li.hidden = !hit.has(li); for (const b of box.children) b.setAttribute('aria-pressed', b === button);
    list.classList.toggle('few', !!(kind || text));
    note.textContent = !kind && !text ? '' : `${n || 'No'} ${n === 1 ? 'game' : 'games'}${text ? ` for \u201c${text}\u201d` : ''}${kind ? ` in ${button.textContent}` : ''}${n || more ? '' : '. Try another word, such as puzzle or cars.'}`;
    wider.hidden = !more && !!n || !kind && !text; wider.textContent = more ? `Show ${more} more in all kinds` : 'Show all games';
    if (move !== 'type') box.scrollLeft += button.getBoundingClientRect().left - box.getBoundingClientRect().left - 60;
    if (move) history.replaceState(null, '', kind || text ? `#kind-${kind}${text ? '~' + encodeURIComponent(text) : ''}` : '#games');
  };
  box.hidden = $('finder').hidden = false;
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kind = b.dataset.kind; show('pick'); } });
  wider.addEventListener('click', () => { if (wider.textContent === 'Show all games') find.value = ''; kind = ''; show('pick'); find.focus({ preventScroll: true }); });
  find.addEventListener('input', () => show('type')); find.addEventListener('keydown', e => { if (e.key === 'Enter') find.blur(); });
  document.querySelector('.hero .go').addEventListener('click', () => { if (matchMedia('(hover:hover)').matches) setTimeout(() => find.focus({ preventScroll: true })); });
  const start = () => { const m = location.hash.match(/^#kind-(\w*)(?:~(.*))?$/); if (!m) return; kind = m[1]; try { find.value = decodeURIComponent(m[2] || ''); } catch { find.value = ''; } show(); $('games').scrollIntoView(); }; addEventListener('hashchange', start); start();
})();
