// Clean scroll-trigger logic using IntersectionObserver
(function () {
  const reveals = Array.from(document.querySelectorAll('.reveal'));

  if (!('IntersectionObserver' in window)) {
    // Fallback: reveal everything
    reveals.forEach(r => r.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      // small stagger based on overall index for pleasing sequence
      const index = reveals.indexOf(el);
      const delay = (index % 6) * 80; // up to ~480ms stagger

      window.setTimeout(() => {
        el.classList.add('in-view');
        // if this is a row, also reveal its circle slightly after for emphasis
        const circle = el.querySelector && el.querySelector('.circle');
        if (circle) circle.classList.add('in-view');
      }, delay);

      // unobserve after revealed to keep things simple and performant
      obs.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });

  reveals.forEach(r => observer.observe(r));
})();

// Click-to-open modal: show full image + text from the related `.row`.
(function () {
  function buildModal({ imgSrc, title, text }) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const content = document.createElement('div');
    content.className = 'modal-content';

    const imgWrap = document.createElement('div');
    imgWrap.className = 'modal-image';
    const img = document.createElement('img');
    img.src = imgSrc || '';
    img.alt = title || '';
    imgWrap.appendChild(img);

    const txt = document.createElement('div');
    txt.className = 'modal-text';
    const h = document.createElement('h2');
    h.textContent = title || '';
    const p = document.createElement('p');
    p.innerHTML = text || '';
    txt.appendChild(h);
    txt.appendChild(p);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'modal-close';
    closeBtn.innerHTML = '\u2715';

    content.appendChild(imgWrap);
    content.appendChild(txt);
    overlay.appendChild(content);
    overlay.appendChild(closeBtn);

    // Close handlers
    function close() {
      document.body.removeChild(overlay);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    }

    function onOverlayClick(e) {
      if (e.target === overlay) close();
    }

    function onKey(e) { if (e.key === 'Escape') close(); }

    overlay.addEventListener('click', onOverlayClick);
    closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', onKey);

    return { overlay, close };
  }

  function openForCircle(circleEl) {
    const row = circleEl.closest('.row');
    const imgEl = circleEl.querySelector('img');
    const textEl = row ? row.querySelector('.text') : null;
    const title = textEl ? (textEl.querySelector('h2')?.textContent || '') : '';
    const text = textEl ? (textEl.querySelector('p')?.innerHTML || '') : '';
    const imgSrc = imgEl ? imgEl.src : '';

    const modal = buildModal({ imgSrc, title, text });
    document.body.appendChild(modal.overlay);
    // lock scroll
    document.body.style.overflow = 'hidden';
  }

  // attach listeners
  const circles = Array.from(document.querySelectorAll('.circle'));
  circles.forEach(c => {
    c.addEventListener('click', (e) => {
      e.stopPropagation();
      openForCircle(c);
    });
    // pointer feedback already via CSS; add keyboard support
    c.setAttribute('tabindex', '0');
    c.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openForCircle(c); } });
  });
})();
