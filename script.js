(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  // mobile menu
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // reveal on scroll
  const items = document.querySelectorAll('.reveal, .reveal-img');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // counter
  const counter = document.querySelector('[data-count]');
  if (counter && !reduce) {
    const target = parseFloat(counter.dataset.count);
    const dec = parseInt(counter.dataset.dec || '0', 10);
    const fmt = (v) => v.toFixed(dec).replace('.', ',');
    let started = false;
    const co = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || started) return;
      started = true;
      const t0 = performance.now(), dur = 1600;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        counter.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    co.observe(counter);
  }

  // header state + parallax
  const par = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  const update = () => {
    ticking = false;
    header.classList.toggle('scrolled', scrollY > 8);
    if (reduce) return;
    const vh = innerHeight;
    par.forEach((img) => {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -50 || box.top > vh + 50) return;
      const k = parseFloat(img.dataset.parallax);
      const lim = box.height * 0.055;
      const off = Math.max(-lim, Math.min(lim, (box.top + box.height / 2 - vh / 2) * -k));
      img.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
    });
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
