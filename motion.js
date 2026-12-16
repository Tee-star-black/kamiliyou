/* Keep shopping interactions still. Motion is reserved for intentional
   editorial reveals and confirmation of successful customer actions. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function pulse(el, cls='ky-feedback') {
    if (!el || reduced.matches) return;
    el.classList.remove(cls);
    requestAnimationFrame(() => {
      if (reduced.matches || !el.isConnected) return;
      el.classList.add(cls);
      el.addEventListener('animationend', () => el.classList.remove(cls), {once:true});
    });
  }
  addEventListener('kamiliyou:bag-added', () => pulse(document.querySelector('.bag-action svg')));
  addEventListener('kamiliyou:wishlist-change', e => {
    document.querySelectorAll('[data-save]').forEach(b => {
      if (b.dataset.save === e.detail?.id) pulse(b.querySelector('svg'));
    });
    pulse(document.querySelector('.wishlist-action svg'));
  });
  addEventListener('kamiliyou:gallery-change', e => {
    const image = e.detail?.image;
    if (image && !reduced.matches) image.decode?.().then(() => pulse(image, 'ky-photo-change')).catch(()=>{});
  });
})();
