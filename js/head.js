// header: menu on phones, a hairline once you scroll, and the cart count on every page
(() => {
  const h = document.querySelector('.head'), m = h.querySelector('.menu'), c = document.getElementById('cartCount');
  const line = () => h.classList.toggle('on', scrollY > 8);
  addEventListener('scroll', line, { passive: true }); line();
  const set = o => { h.classList.toggle('open', o); m.setAttribute('aria-expanded', o); m.textContent = o ? 'Close' : 'Menu'; };
  m.addEventListener('click', () => set(!h.classList.contains('open')));
  h.querySelector('nav').addEventListener('click', e => e.target.closest('a') && set(false));
  try { const n = (JSON.parse(localStorage.getItem('sjCart')) || []).reduce((n, i) => n + (i.qty || 0), 0); if (c && !c.textContent) c.textContent = n || ''; } catch { }
})();
