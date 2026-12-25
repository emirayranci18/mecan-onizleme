// quote form: no server. The chosen partner's button opens WhatsApp with the message already written.
(() => {
  const form = document.querySelector('.mcn-teklif');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const date = d.get('tarih').split('-').reverse().join('.');
    const lines = [['Ad', d.get('ad')], ['Yer', d.get('yer')], ['Tarih', date], ['Tonaj', d.get('tonaj')], ['İş', d.get('is')]]
      .filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v.trim()}`);
    const message = ['Merhaba, teklif almak istiyorum.', ...lines].join('\n');
    window.open(`https://wa.me/${e.submitter.value}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });
  // Enter in a field must not silently pick the first partner
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('input, select')) e.preventDefault();
  });
})();
