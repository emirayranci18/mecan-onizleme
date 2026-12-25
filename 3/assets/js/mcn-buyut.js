// click a photo: it opens in a card that looks like the rest of the site, with its story beside it
(() => {
  const box = document.createElement('dialog');
  box.className = 'mcn-buyuk';
  box.setAttribute('aria-labelledby', 'mcn-buyuk-baslik');
  box.innerHTML = `<div class="mcn-kart">
    <button type="button" class="mcn-kapat" aria-label="Kapat">✕</button>
    <div class="mcn-kare"><img alt=""></div>
    <div class="mcn-bilgi">
      <h3 id="mcn-buyuk-baslik"></h3><span></span><p></p><ul></ul>
      <div class="mcn-alt">
        <button type="button" data-git="-1" aria-label="Önceki fotoğraf">←</button>
        <button type="button" data-git="1" aria-label="Sonraki fotoğraf">→</button>
        <a class="mcn-dugme" href="#iletisim">Teklif al</a>
      </div>
    </div>
  </div>`;
  document.body.append(box);
  const $ = s => box.querySelector(s);
  const text = el => el?.textContent.trim() || '';
  let group = [], at = 0;

  const show = i => {
    at = (i + group.length) % group.length;
    const d = group[at].read();
    $('img').src = d.src;
    $('img').alt = d.title;
    $('h3').textContent = d.title;
    $('.mcn-bilgi > span').textContent = d.tag || '';
    $('p').textContent = d.text || '';
    $('ul').replaceChildren(...(d.list || []).map(t => Object.assign(document.createElement('li'), { textContent: t })));
    box.querySelectorAll('[data-git]').forEach(b => { b.hidden = group.length < 2; });
  };

  const items = [];
  const add = (el, read) => {
    const item = { el, read, set: el.closest('section') };
    items.push(item);
    el.classList.add('mcn-buyur');
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.addEventListener('click', () => {
      group = items.filter(x => x.set === item.set);
      show(group.indexOf(item));
      box.showModal();
    });
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
    });
  };

  // each kind of photo takes its words from what is already on the page
  document.querySelectorAll('main img').forEach(img => {
    const src = () => img.currentSrc || img.src;
    const crane = img.closest('.mcn-vinc'), shot = img.closest('figure'), section = img.closest('section');
    add(img, () => {
      if (crane) {
        const h = crane.querySelector('h2');
        return { src: src(), title: h.firstChild.textContent.trim(), tag: text(h.querySelector('span')), text: text(crane.querySelector('p')), list: [...crane.querySelectorAll('li')].map(text) };
      }
      const intro = text(section.querySelector(':scope > p'));
      if (shot) return { src: src(), title: text(shot.querySelector('figcaption')), tag: 'Sahadan', text: intro };
      return { src: src(), title: text(section.querySelector('h2')), text: intro, list: [...section.querySelectorAll('li')].map(li => [...li.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(' · ')) };
    });
  });
  document.querySelectorAll('.mcn-liste div').forEach(card => {
    const url = getComputedStyle(card).backgroundImage.match(/url\("(.+?)"\)/)?.[1];
    if (url) add(card, () => ({ src: url, title: text(card.querySelector('dt')), tag: 'Hizmet', text: text(card.querySelector('dd')) }));
  });

  box.addEventListener('click', e => {
    const step = e.target.closest('[data-git]');
    if (step) return show(at + +step.dataset.git);
    if (e.target === box || e.target.closest('.mcn-kapat, a')) box.close();
  });
  box.addEventListener('keydown', e => {
    if (group.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) show(at + (e.key === 'ArrowLeft' ? -1 : 1));
  });
})();
