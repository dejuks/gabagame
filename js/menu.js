{
  const b = document.getElementById('menu-btn'), m = document.getElementById('menu');
  const set = o => { m.hidden = !o; b.setAttribute('aria-expanded', o); };
  b.addEventListener('click', () => set(m.hidden));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
  document.addEventListener('click', e => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) set(false); });
}
