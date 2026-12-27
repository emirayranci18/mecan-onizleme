// Single page, separate screens: the #hash picks which sections are on show. Without JS everything stays on one long page.
(() => {
  const pages = ['hakkimizda', 'filo', 'hizmetler', 'platform', 'sahadan', 'iletisim'];
  const sections = document.querySelectorAll('main > section');
  // phones: the links live in a panel behind the menu button
  const head = document.querySelector('.mcn-ust'), menu = head.querySelector('.mcn-menu');
  const toggle = open => { head.classList.toggle('mcn-acik', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => toggle(!head.classList.contains('mcn-acik')));
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false); });

  const show = () => {
    const hash = location.hash.slice(1);
    if (hash === 'icerik' && document.documentElement.dataset.sayfa) return;   // skip link stays on the screen you are on
    const page = pages.includes(hash) ? hash : 'anasayfa';
    document.documentElement.dataset.sayfa = page;
    sections.forEach(s => { s.hidden = page === 'anasayfa' ? pages.includes(s.id) : s.id !== page; });
    document.querySelectorAll('.mcn-ust nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (page === 'platform' ? 'filo' : page)));
    scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('resize'));   // the 3D yard re-hangs itself under the home button
  };
  addEventListener('hashchange', show);
  show();
})();
