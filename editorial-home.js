/* Native scrolling; one transform-only frame per scroll event. No spring lag,
   scroll interception, sticky remeasurement during scrolling, or layout writes. */
(() => {
  const stage = document.querySelector('.campaign-stage');
  if (!stage) return;
  const sticky = stage.querySelector('.campaign-sticky');
  const word = stage.querySelector('.campaign-word');
  const textile = stage.querySelector('.campaign-textile');
  const photo = stage.querySelector('.campaign-photo');
  const image = photo.querySelector('img');
  const caption = stage.querySelector('.campaign-caption');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:900px)');
  let start = 0, span = 0, height = 0, frame = 0, last = -1, enabled = false;
  const clamp = p => Math.min(1, Math.max(0, p));
  const reset = () => [word, photo, image, caption, textile].forEach(el => el.style.removeProperty('transform'));
  function draw() {
    frame = 0;
    if (!enabled) return;
    const p = clamp((scrollY - start) / span);
    if (p === last) return;
    last = p;
    if (mobile.matches) {
      textile.style.transform = 'translate3d(0,' + (-p * height * .035).toFixed(2) + 'px,0) scale(1.025)';
      word.style.transform = 'translate3d(0,' + (-p * height * .085).toFixed(2) + 'px,0)';
      photo.style.transform = 'scale(' + (1 + .045 * p).toFixed(4) + ')';
      image.style.transform = 'scale(' + (1 + .07 * p).toFixed(4) + ')';
    } else {
      textile.style.transform = 'translate3d(0,' + (-p * height * .075).toFixed(2) + 'px,0) scale(' + (1.025 + .035*p).toFixed(4) + ')';
      word.style.transform = 'translate3d(0,' + (-p * height * .29).toFixed(2) + 'px,0) scale(' + (1 + .06*p).toFixed(4) + ')';
      photo.style.transform = 'translate3d(0,' + (-p * height * .13).toFixed(2) + 'px,0) scale(' + (1 + .115*p).toFixed(4) + ')';
      image.style.transform = 'scale(' + (1 + .045*p).toFixed(4) + ')';
      caption.style.transform = 'translate3d(0,' + (-p * height * .06).toFixed(2) + 'px,0)';
    }
  }
  function request() { if (enabled && !frame) frame = requestAnimationFrame(draw); }
  function measure() {
    const top = parseFloat(getComputedStyle(sticky).top) || 0;
    start = stage.getBoundingClientRect().top + scrollY - top;
    span = stage.offsetHeight - sticky.offsetHeight;
    height = sticky.clientHeight;
    enabled = !reduced.matches && span > 1 && getComputedStyle(sticky).position === 'sticky';
    last = -1;
    if (!enabled) { if (frame) cancelAnimationFrame(frame); frame=0; reset(); }
    else request();
  }
  addEventListener('scroll', request, {passive:true});
  addEventListener('resize', measure, {passive:true});
  reduced.addEventListener?.('change', measure);
  mobile.addEventListener?.('change', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
  measure();
})();
