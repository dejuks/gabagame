// The filter on the home page: shows the games of one kind. The choice is kept in the address, so it can be shared.
(() => {
  const box = document.querySelector('.kinds'), items = [...document.querySelectorAll('#all > li')], note = document.getElementById('shown');
  const show = (kind, move) => {
    const button = box.querySelector(`[data-kind="${CSS.escape(kind)}"]`) || box.firstElementChild; kind = button.dataset.kind; let n = 0;
    for (const li of items) { const on = !kind || li.dataset.cats.split(' ').includes(kind); li.hidden = !on; n += on; }
    for (const b of box.children) b.setAttribute('aria-pressed', b === button);
    document.getElementById('all').classList.toggle('few', !!kind); note.textContent = kind ? `${n} ${n === 1 ? 'game' : 'games'} in ${button.textContent}` : '';
    box.scrollLeft += button.getBoundingClientRect().left - box.getBoundingClientRect().left - 60;
    if (move) history.replaceState(null, '', kind ? '#kind-' + kind : '#games');
  };
  box.hidden = false; box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.kind, true); });
  const start = () => { const m = location.hash.match(/^#kind-(\w+)$/); if (m) { show(m[1]); document.getElementById('games').scrollIntoView(); } }; addEventListener('hashchange', start); start();
})();
