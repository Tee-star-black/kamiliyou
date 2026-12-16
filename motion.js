/* Progressive motion enhancement. Nothing here intercepts navigation or
   modifies commerce data; the storefront works without this script. */
(() => {
  'use strict';
  if (typeof window.matchMedia !== 'function') return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const surfaceSelector = '.product-media,.category-photo,.editorial-art,.hero-main';
  const revealSelector = '.section-heading,.category-card,.product,.editorial-art,.editorial-copy,.service-section,.page-heading,.collection-heading,.gallery,.product-info,.summary,.order-form,.about-layout > *, .faq details,.footer-grid';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let active = null, pointer = null, pointerFrame = 0, scrollFrame = 0, scrollTimer = 0;
  let observer = null, seen = new WeakSet();
  const photoTokens = new WeakMap();
  const counterValues = new WeakMap();
  const animationTimers = new WeakMap();

  function resetSurface(surface) {
    if (!surface) return;
    surface.classList.remove('ky-active');
    ['--ky-rx','--ky-ry','--ky-gx','--ky-gy','--ky-dx','--ky-dy','--ky-x','--ky-y'].forEach(name => surface.style.removeProperty(name));
  }

  function stopPointer() {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    resetSurface(active);
    active = null;
    pointer = null;
  }

  // One DOM measurement per animation frame; angle, translation and specular
  // highlight are bounded, so the product is never distorted or made unreadable.
  function updatePointer() {
    pointerFrame = 0;
    if (reduce.matches || !fine.matches || !active || !pointer || !active.isConnected) {
      stopPointer();
      return;
    }
    const bounds = active.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = clamp((pointer.x - bounds.left) / bounds.width, 0, 1);
    const y = clamp((pointer.y - bounds.top) / bounds.height, 0, 1);
    const ax = (x - .5) * 2, ay = (y - .5) * 2;
    const hero = active.classList.contains('hero-main');
    const intensity = active.classList.contains('product-media') ? 5 : 3;
    active.classList.add('ky-active');
    active.style.setProperty('--ky-gx', x * 100 + '%');
    active.style.setProperty('--ky-gy', y * 100 + '%');
    if (hero) {
      active.style.setProperty('--ky-x', (-ax * Math.min(5, bounds.width * .007)).toFixed(2) + 'px');
      active.style.setProperty('--ky-y', (-ay * Math.min(4, bounds.height * .006)).toFixed(2) + 'px');
    } else {
      active.style.setProperty('--ky-rx', (-ay * intensity).toFixed(2) + 'deg');
      active.style.setProperty('--ky-ry', (ax * intensity).toFixed(2) + 'deg');
      active.style.setProperty('--ky-dx', (-ax * 2.5).toFixed(2) + 'px');
      active.style.setProperty('--ky-dy', (-ay * 2.5).toFixed(2) + 'px');
    }
  }

  document.addEventListener('pointermove', e => {
    if (reduce.matches || !fine.matches || e.pointerType === 'touch') return;
    const surface = e.target.closest?.(surfaceSelector);
    if (surface !== active) {
      resetSurface(active);
      active = surface;
    }
    if (!surface) {
      stopPointer();
      return;
    }
    pointer = { x:e.clientX, y:e.clientY };
    if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointer);
  }, { passive:true });
  document.addEventListener('pointerout', e => {
    if (active && !active.contains(e.relatedTarget)) stopPointer();
  }, { passive:true });
  document.addEventListener('pointercancel',stopPointer,{passive:true});
  window.addEventListener('blur',stopPointer);

  // Scroll gives the campaign depth over time, without trapping scrolling,
  // scroll-jacking or keeping a continuous animation loop alive.
  function updateScroll() {
    scrollFrame = 0;
    const hero = $('.hero-main');
    if (!hero || reduce.matches) return;
    const rect = hero.getBoundingClientRect();
    const shift = clamp(window.scrollY / Math.max(rect.height,1),0,1) * Math.min(8,rect.height*.014);
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      hero.classList.add('ky-scroll-live');
      hero.style.setProperty('--ky-scroll',shift.toFixed(2)+'px');
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => hero.classList.remove('ky-scroll-live'), 150);
    }
  }
  function requestScroll() {
    if (reduce.matches || scrollFrame || !$('.hero-main')) return;
    scrollFrame = requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll',requestScroll,{passive:true});
  window.addEventListener('resize',() => { stopPointer(); requestScroll(); },{passive:true});

  // Reveal only when approaching the viewport. Unenhanced content is never
  // hidden; dynamically filtered or sorted product cards are observed too.
  function register(root = document) {
    if (!observer || reduce.matches) return;
    const elements = [];
    if (root.nodeType === 1 && root.matches(revealSelector)) elements.push(root);
    if (root.querySelectorAll) elements.push(...$$(revealSelector,root));
    for (const el of elements) {
      if (seen.has(el) || el.classList.contains('ky-enter')) continue;
      seen.add(el);
      if (el.matches('.product,.category-card')) {
        const index = [...el.parentElement.children].indexOf(el);
        el.style.setProperty('--ky-delay',Math.min(index % 4,3)*65+'ms');
      }
      observer.observe(el);
    }
  }
  document.addEventListener('animationend', e => {
    if (e.animationName === 'ky-enter' || e.animationName === 'ky-media-enter') {
      e.target.classList.remove('ky-enter','ky-media-entry');
    }
  });
  function startObserver() {
    if (reduce.matches || typeof IntersectionObserver !== 'function' || observer) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || reduce.matches) continue;
        const element = entry.target;
        if (element.matches('.editorial-art,.gallery')) element.classList.add('ky-media-entry');
        element.classList.add('ky-enter');
        observer.unobserve(element);
      }
    }, { rootMargin:'0px 0px -6% 0px',threshold:.08 });
    register();
  }

  // Restart a finite feedback animation only when the underlying action has
  // succeeded. Retain natural keyboard focus and aria-pressed semantics.
  function pulse(el, className = 'ky-feedback') {
    if (!el || reduce.matches || !el.isConnected) return;
    el.classList.remove(className);
    const old = animationTimers.get(el);
    if (old) clearTimeout(old);
    requestAnimationFrame(() => {
      if (reduce.matches || !el.isConnected) return;
      el.classList.add(className);
      animationTimers.set(el,setTimeout(() => el.classList.remove(className),550));
    });
  }

  window.addEventListener('kamiliyou:bag-added',() => {
    pulse($('.bag-action svg'));
    pulse($('#productForm button[type="submit"]'));
  });
  window.addEventListener('kamiliyou:wishlist-change',e => {
    const id = e.detail?.id;
    if (!id) return;
    $$('[data-save]').filter(b=>b.dataset.save === id).forEach(b=>pulse(b.querySelector('svg')));
    pulse($('.wishlist-action svg'));
  });
  window.addEventListener('kamiliyou:gallery-change',e => {
    const img = e.detail?.image;
    if (!img || reduce.matches) return;
    const token = (photoTokens.get(img)||0)+1;
    photoTokens.set(img,token);
    const show = () => {
      if (photoTokens.get(img) !== token || reduce.matches || !img.isConnected) return;
      pulse(img,'ky-photo-change');
    };
    if (typeof img.decode === 'function') img.decode().then(show,show);
    else show();
  });

  function updateCounters() {
    $$('[data-cart-count],[data-wishlist-count]').forEach(el => {
      const current = el.textContent;
      const previous = counterValues.get(el);
      counterValues.set(el,current);
      if (previous !== undefined && current !== previous && !el.hidden) pulse(el,'ky-badge-pop');
    });
  }
  updateCounters();

  if (typeof MutationObserver === 'function') {
    new MutationObserver(records => {
      let countersChanged = false;
      for (const record of records) {
        const target = record.target.nodeType === 3 ? record.target.parentElement : record.target;
        if (target?.closest?.('[data-cart-count],[data-wishlist-count]')) countersChanged = true;
        record.addedNodes.forEach(node=>{ if(node.nodeType === 1) register(node); });
      }
      if (countersChanged) updateCounters();
    }).observe(document.body,{childList:true,characterData:true,subtree:true});
  }

  function preferenceChanged() {
    if (reduce.matches) {
      stopPointer();
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      clearTimeout(scrollTimer);
      const hero = $('.hero-main');
      if (hero) { hero.style.removeProperty('--ky-scroll');hero.classList.remove('ky-scroll-live'); }
      observer?.disconnect();
      observer = null;
      seen = new WeakSet();
      $$('.ky-enter,.ky-media-entry,.ky-feedback,.ky-badge-pop,.ky-photo-change').forEach(el=>el.classList.remove('ky-enter','ky-media-entry','ky-feedback','ky-badge-pop','ky-photo-change'));
    } else {
      startObserver();
      requestScroll();
    }
  }
  if (typeof reduce.addEventListener === 'function') reduce.addEventListener('change',preferenceChanged);
  else if (typeof reduce.addListener === 'function') reduce.addListener(preferenceChanged);
  if (typeof fine.addEventListener === 'function') fine.addEventListener('change',stopPointer);
  window.addEventListener('pagehide',() => { stopPointer(); if(scrollFrame)cancelAnimationFrame(scrollFrame);scrollFrame=0; });
  startObserver();
  requestScroll();
})();
