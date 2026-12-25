// Single page, separate screens: the #hash picks which sections are on show. Without JS everything stays on one long page.
(() => {
  const pages = ['hakkimizda', 'filo', 'hizmetler', 'platform', 'sahadan', 'iletisim'];
  const sections = document.querySelectorAll('main > section');
  const show = () => {
    const hash = location.hash.slice(1);
    if (hash === 'icerik' && document.documentElement.dataset.sayfa) return;   // skip link stays on the screen you are on
    const page = pages.includes(hash) ? hash : 'anasayfa';
    document.documentElement.dataset.sayfa = page;
    sections.forEach(s => { s.hidden = page === 'anasayfa' ? pages.includes(s.id) : s.id !== page; });
    document.querySelectorAll('.mcn-ust nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + page));
    scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('resize'));   // the 3D yard re-hangs itself under the home button
  };
  addEventListener('hashchange', show);
  show();
})();
