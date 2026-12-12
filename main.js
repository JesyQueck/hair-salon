(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // EDITABLE CONTENT: update prices, client quotes, and portfolio metadata here.
  // The existing markup remains the presentation layer; these records keep routine updates out of the layout.
  const SITE_CONTENT = {
    prices: {
      'Signature Cut & Finish': '$180+', 'Restyle / Transformation': '$220+', 'Maintenance Trim': '$95+',
      'Deep Conditioning & Repair': '$85+', 'K.Revive Therapy': '$120+', 'Scalp & Moisture': '$75+',
      'Full Head Foils': '$280+', 'Partial Foils': '$220+', 'Balayage': '$250+',
      'Root Retouch': '$120+', 'All-Over Color': '$150+', 'Toner & Gloss': '$65+',
      'Color Correction': 'Consultation', 'Classic Blow Wave': '$65+', 'Styled Finish': '$85+', 'Special Occasion': '$120+'
    },
    testimonials: [
      { quote: "Madison is a true artist! She transformed my damaged hair into the healthiest it's ever been. Worth every penny.", client: 'Sarah M.' },
      { quote: "The best color I've ever had. Madison's attention to detail is unmatched. I get compliments daily!", client: 'Jessica T.' },
      { quote: 'Not just a stylist, but a true professional. The entire experience from start to finish was exceptional.', client: 'Michaela R.' }
    ],
    portfolio: [
      { title: 'Balayage Highlights', category: 'color', image: 'balagaye-highlight.webp', alt: 'Dimensional balayage highlights' },
      { title: 'Layered Cut', category: 'cut', image: 'layered-cut.webp', alt: 'Soft, flowing layered haircut' },
      { title: 'Color Correction', category: 'color', image: 'color-correction.webp', alt: 'Colour correction transformation' },
      { title: 'Blonde Transformation', category: 'color', image: 'https://plus.unsplash.com/premium_photo-1661587367973-dfa3876e92f8?w=1000&auto=format&fit=crop&q=85', alt: 'Blonde transformation with bright, dimensional colour' },
      { title: 'Bridal Styling', category: 'styling', image: 'https://images.unsplash.com/photo-1760220006440-4b98ad942c53?w=1000&auto=format&fit=crop&q=85', alt: 'Romantic bridal hair styling' },
      { title: "Men's Cut", category: 'cut', image: 'https://images.unsplash.com/photo-1654097800183-574ba7368f74?w=1000&auto=format&fit=crop&q=85', alt: "Modern precision men's haircut" }
    ]
  };

  // The preload wordmark is authored as plain text and split here for the letter reveal.
  const preloadName = $('.preload-name');
  if (preloadName && !reduceMotion) preloadName.innerHTML = [...preloadName.textContent].map((letter, index) => `<span style="--i:${index}">${letter === ' ' ? '&nbsp;' : letter}</span>`).join('');

  // Keep the first paint useful even if an optional animation library is offline.
  window.addEventListener('load', () => setTimeout(() => $('.preloader')?.classList.add('is-done'), 900), { once: true });
  setTimeout(() => $('.preloader')?.classList.add('is-done'), 2400);

  // Lenis 1.0.42 needs an explicit RAF loop; without it, wheel events are
  // intercepted but never animated. Keep it independent of optional GSAP scripts.
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    let candidate = null;
    try {
      candidate = new window.Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.85 });
      if (window.gsap && window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        candidate.on('scroll', window.ScrollTrigger.update);
      }
      lenis = candidate;
      const raf = time => {
        if (lenis !== candidate) return;
        candidate.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    } catch (_) {
      candidate?.destroy?.();
      lenis = null;
    }
  }
  const scrollToTarget = (target) => {
    if (!target) return;
    try {
      if (lenis) lenis.scrollTo(target, { offset: -72 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    } catch (_) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  // Navigation: mobile overlay, current section, frosted state and scroll direction.
  const nav = $('.navbar');
  const menuButton = $('.menu-toggle');
  const menu = $('.nav-menu');
  const mobileBook = $('.mobile-book-bar');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    menuButton?.setAttribute('aria-expanded', String(open));
    menuButton?.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    menu?.classList.toggle('is-open', open);
    nav?.classList.toggle('menu-active', open);
    document.body.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) setTimeout(() => $('.nav-links a', menu)?.focus(), 350);
  }
  menuButton?.addEventListener('click', () => setMenu(!menuOpen));
  $$('.nav-links a').forEach(link => link.addEventListener('click', event => {
    setMenu(false);
    const target = $(link.getAttribute('href'));
    if (target) { event.preventDefault(); scrollToTarget(target); }
  }));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menuOpen) { setMenu(false); menuButton?.focus(); } });
  window.addEventListener('resize', () => { if (innerWidth > 760 && menuOpen) setMenu(false); });
  let previousY = window.scrollY;
  let scrollTick = false;
  function updateScrollUI() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.min(1, y / max) : 0;
    $('.scroll-progress').style.width = `${progress * 100}%`;
    const ring = $('.back-to-top circle');
    if (ring) { ring.style.strokeDasharray = '132'; ring.style.strokeDashoffset = String(132 * (1 - progress)); }
    nav?.classList.toggle('scrolled', y > 40);
    if (!menuOpen && y > 170 && y > previousY + 3) nav?.classList.add('nav-hidden');
    else if (y < previousY - 3 || y < 70) nav?.classList.remove('nav-hidden');
    mobileBook?.classList.toggle('is-visible', y > innerHeight * .7);
    $('.floating-book')?.classList.toggle('is-visible', y > innerHeight * .82 && innerWidth > 760);
    const activeSection = $$('main section[id]').filter(section => section.getBoundingClientRect().top <= 170).at(-1);
    $$('.nav-links a').forEach(link => link.classList.toggle('active', !!activeSection && link.getAttribute('href') === `#${activeSection.id}`));
    previousY = y;
    scrollTick = false;
  }
  window.addEventListener('scroll', () => { if (!scrollTick) { requestAnimationFrame(updateScrollUI); scrollTick = true; } }, { passive: true });
  updateScrollUI();

  // Service tabs swap both price menu and editorial image.
  const serviceImages = {
    haircuts: ['layered-cut.webp', 'Soft, layered cut with movement'],
    rituals: ['profile.webp', 'A restorative in-salon hair ritual'],
    foils: ['balagaye-highlight.webp', 'Dimensional balayage highlights'],
    colour: ['color-correction.webp', 'A considered colour correction'],
    styling: ['https://images.unsplash.com/photo-1760220006440-4b98ad942c53?w=1000&auto=format&fit=crop&q=85', 'Romantic occasion styling']
  };
  $$('.service-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.service-tab').forEach(item => { const active = item === tab; item.classList.toggle('is-active', active); item.setAttribute('aria-selected', String(active)); });
    $$('.service-panel').forEach(panel => { const active = panel.id === `panel-${tab.dataset.tab}`; panel.hidden = !active; panel.classList.toggle('is-active', active); });
    const img = $('.service-preview');
    const [src, alt] = serviceImages[tab.dataset.tab] || serviceImages.haircuts;
    if (img && img.getAttribute('src') !== src) {
      img.style.opacity = '0';
      window.setTimeout(() => { img.src = src; img.alt = alt; img.onload = () => { img.style.opacity = '1'; }; }, 180);
    }
  }));

  // Apply the edit-friendly content records without changing card / menu layout.
  $$('.service-row').forEach(row => {
    const name = $('h3', row)?.textContent.trim();
    if (name && SITE_CONTENT.prices[name]) $('.service-price', row).textContent = SITE_CONTENT.prices[name];
  });
  $$('.testimonial-slide').forEach((slide, index) => {
    const review = SITE_CONTENT.testimonials[index];
    if (review) { $('blockquote', slide).textContent = review.quote; $('p', slide).textContent = `— ${review.client}`; }
  });
  $$('.portfolio-card').forEach((card, index) => {
    const item = SITE_CONTENT.portfolio[index];
    if (!item) return;
    card.dataset.category = item.category; card.dataset.title = item.title; card.dataset.image = item.image;
    card.setAttribute('aria-label', `View ${item.title}`);
    const image = $('img', card); image.src = item.image; image.alt = item.alt;
    $('b', card)?.replaceChildren(document.createTextNode(item.title));
  });

  // Portfolio filtering uses GSAP Flip when available, with a clean CSS fallback.
  $$('.filter-button').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    $$('.filter-button').forEach(item => item.classList.toggle('active', item === button));
    const cards = $$('.portfolio-card');
    const state = window.gsap?.Flip ? window.gsap.Flip.getState(cards) : null;
    cards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !show);
      card.setAttribute('aria-hidden', String(!show));
      card.tabIndex = show ? 0 : -1;
    });
    if (state && !reduceMotion) window.gsap.Flip.from(state, { duration: .55, ease: 'power2.inOut', absolute: true, stagger: .025 });
  }));

  // Work viewer: click, keyboard arrows, Escape, and swipe on touch screens.
  const lightbox = $('.lightbox');
  const lightboxImg = $('figure img', lightbox);
  const lightboxCaption = $('figcaption', lightbox);
  let currentCard = 0;
  let visibleCards = [];
  let returnFocus = null;
  function syncCards() { visibleCards = $$('.portfolio-card:not(.is-hidden)'); }
  function showLightbox(index) {
    syncCards();
    if (!visibleCards.length) return;
    currentCard = (index + visibleCards.length) % visibleCards.length;
    const card = visibleCards[currentCard];
    lightboxImg.src = card.dataset.image;
    lightboxImg.alt = card.querySelector('img')?.alt || card.dataset.title;
    lightboxCaption.textContent = card.dataset.title;
    $('.lightbox-counter').textContent = `${String(currentCard + 1).padStart(2, '0')} / ${String(visibleCards.length).padStart(2, '0')}`;
  }
  function openLightbox(card) {
    syncCards(); returnFocus = card;
    showLightbox(visibleCards.indexOf(card));
    lightbox.classList.add('is-open'); lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; $('.lightbox-close').focus();
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open'); lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; lightboxImg.src = '';
    returnFocus?.focus();
  }
  $$('.portfolio-card').forEach(card => card.addEventListener('click', () => openLightbox(card)));
  $('.lightbox-close').addEventListener('click', closeLightbox);
  $('.lightbox-prev').addEventListener('click', () => showLightbox(currentCard - 1));
  $('.lightbox-next').addEventListener('click', () => showLightbox(currentCard + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showLightbox(currentCard - 1);
    if (event.key === 'ArrowRight') showLightbox(currentCard + 1);
  });
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].screenX; }, { passive: true });
  lightbox.addEventListener('touchend', event => {
    const delta = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(delta) > 55) showLightbox(currentCard + (delta < 0 ? 1 : -1));
  }, { passive: true });

  // Before / after comparison uses a native range control for keyboard and touch accessibility.
  $$('[data-before-after]').forEach(slider => {
    const range = $('input[type="range"]', slider), after = $('.ba-after', slider), divider = $('.ba-divider', slider);
    const update = () => { const value = Number(range.value); after.style.clipPath = `inset(0 0 0 ${value}%)`; divider.style.left = `${value}%`; };
    range.addEventListener('input', update); update();
  });

  // Three-review slider with progress / autoplay, pauses on hover and when tab is inactive.
  const reviewSlides = $$('.testimonial-slide');
  let reviewIndex = 0, reviewTimer = null, progressFrame = null, reviewStart = 0;
  const reviewDuration = 6000;
  function setReview(index, reset = true) {
    reviewIndex = (index + reviewSlides.length) % reviewSlides.length;
    reviewSlides.forEach((slide, i) => slide.classList.toggle('is-current', i === reviewIndex));
    $('.slider-count b').textContent = String(reviewIndex + 1).padStart(2, '0');
    if (reset) startReviewTimer();
  }
  function startReviewTimer() {
    clearTimeout(reviewTimer); cancelAnimationFrame(progressFrame);
    const bar = $('.slider-progress span'); if (!bar) return;
    bar.style.width = '0%'; reviewStart = performance.now();
    const animate = now => {
      const percent = Math.min(100, ((now - reviewStart) / reviewDuration) * 100);
      bar.style.width = `${percent}%`;
      if (percent < 100) progressFrame = requestAnimationFrame(animate);
    };
    if (!reduceMotion) progressFrame = requestAnimationFrame(animate);
    reviewTimer = setTimeout(() => setReview(reviewIndex + 1), reviewDuration);
  }
  $('.prev-testimonial')?.addEventListener('click', () => setReview(reviewIndex - 1));
  $('.next-testimonial')?.addEventListener('click', () => setReview(reviewIndex + 1));
  const reviewArea = $('.testimonial-stage');
  reviewArea?.addEventListener('mouseenter', () => { clearTimeout(reviewTimer); cancelAnimationFrame(progressFrame); });
  reviewArea?.addEventListener('mouseleave', startReviewTimer);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(reviewTimer); cancelAnimationFrame(progressFrame); } else startReviewTimer(); });
  startReviewTimer();
  let reviewTouch = 0;
  reviewArea?.addEventListener('touchstart', event => { reviewTouch = event.changedTouches[0].clientX; }, { passive: true });
  reviewArea?.addEventListener('touchend', event => { const dx = event.changedTouches[0].clientX - reviewTouch; if (Math.abs(dx) > 45) setReview(reviewIndex + (dx < 0 ? 1 : -1)); }, { passive: true });

  // Melbourne-local opening status. Hours: Mon–Fri 09–19, Sat 09–17, Sun closed.
  function updateHours() {
    const status = $('.open-status'); if (!status) return;
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
    const value = Object.fromEntries(parts.map(part => [part.type, part.value]));
    const day = value.weekday, hour = Number(value.hour), minute = Number(value.minute), time = hour * 60 + minute;
    const weekendSaturday = day === 'Sat';
    const open = (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day) && time >= 540 && time < 1140) || (weekendSaturday && time >= 540 && time < 1020);
    const nextClose = weekendSaturday ? 1020 : 1140;
    const text = open ? `Open now · until ${nextClose === 1020 ? '5' : '7'}:00 pm` : day === 'Sun' || (!weekendSaturday && !['Mon','Tue','Wed','Thu','Fri'].includes(day)) ? 'Closed today' : time < 540 ? 'Opens at 9:00 am' : weekendSaturday ? 'Closed · opens Monday at 9:00 am' : 'Closed · opens tomorrow at 9:00 am';
    $('.open-status b', status).textContent = text;
    $('.open-status small', status).textContent = `${value.hour}:${value.minute} Melbourne`;
    status.classList.toggle('is-closed', !open);
  }
  updateHours(); setInterval(updateHours, 60000);

  // Light blur-up on deferred local photography; retain each image's warm final grade.
  $$('img[loading="lazy"]').forEach(img => {
    const originalFilter = getComputedStyle(img).filter;
    img.style.setProperty('--loaded-filter', originalFilter);
    img.classList.add('blur-up');
    const settle = () => img.classList.add('image-ready');
    if (img.complete && img.naturalWidth) settle();
    else { img.addEventListener('load', settle, { once: true }); img.addEventListener('error', settle, { once: true }); }
  });

  // Video starts only when the hero is close to view, and pauses offscreen / on data saver.
  const heroVideo = $('.hero-video');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const canPlayVideo = !reduceMotion && !connection?.saveData && !(connection?.effectiveType && /2g/.test(connection.effectiveType));
  if (heroVideo && canPlayVideo) {
    const startVideo = () => heroVideo.play().catch(() => {});
    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.isIntersecting ? startVideo() : heroVideo.pause()), { rootMargin: '150px' });
      videoObserver.observe(heroVideo);
    } else startVideo();
    document.addEventListener('visibilitychange', () => { if (document.hidden) heroVideo.pause(); else if (heroVideo.getBoundingClientRect().bottom > 0) startVideo(); });
  }

  // Gentle reveals, signature draw and process line. Native observer is the fallback to GSAP.
  const revealNodes = $$('.section-heading, .service-row, .consult-card, .portfolio-card, .about-copy, .step, .booking-card, .booking-embed, .testimonial-head, .before-after-block');
  revealNodes.forEach(node => node.classList.add('reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
    }), { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    revealNodes.forEach(node => revealObserver.observe(node));
    const steps = $('.steps');
    if (steps) new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { steps.classList.add('is-active'); entry.target.querySelector('.signature')?.classList.add('is-drawn'); } }), { threshold: .25 }).observe(steps);
    const signature = $('.signature');
    if (signature) new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) signature.classList.add('is-drawn'); }), { threshold: .5 }).observe(signature);
  } else { revealNodes.forEach(node => node.classList.add('in-view')); $('.steps')?.classList.add('is-active'); $('.signature')?.classList.add('is-drawn'); }
  // If GSAP is present, use its ScrollTrigger for an extra soft hero parallax.
  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    try {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.gsap.to('.hero-content', { y: -50, opacity: .55, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    } catch (_) { /* Native scroll experience remains available. */ }
  }

  // Subtle magnetic pull on primary calls to action (fine pointers only).
  if (matchMedia('(pointer:fine)').matches && !reduceMotion) {
    $$('.magnetic').forEach(button => {
      button.addEventListener('mousemove', event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * .08;
        const dy = (event.clientY - rect.top - rect.height / 2) * .1;
        button.style.translate = `${Math.max(-6, Math.min(6, dx))}px ${Math.max(-5, Math.min(5, dy))}px`;
      });
      button.addEventListener('mouseleave', () => { button.style.translate = '0 0'; });
    });
  }

  // Custom cursor is limited to fine pointers; interaction label follows actionable imagery.
  if (matchMedia('(pointer:fine)').matches && !reduceMotion) {
    document.body.classList.add('has-custom-cursor');
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    document.addEventListener('mousemove', event => { x = event.clientX; y = event.clientY; dot.style.transform = `translate(${x - 2.5}px,${y - 2.5}px)`; dot.classList.add('on'); ring.classList.add('on'); });
    const follow = () => { rx += (x - rx) * .16; ry += (y - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(follow); }; follow();
    $$('a,button,.service-visual').forEach(el => {
      el.addEventListener('mouseenter', () => { ring.classList.add('is-large'); const text = el.classList.contains('portfolio-card') ? 'View' : (el.matches('.button') || el.closest('.service-visual') ? 'Book' : ''); $('span', ring).textContent = text; });
      el.addEventListener('mouseleave', () => { ring.classList.remove('is-large'); $('span', ring).textContent = ''; });
    });
  }
})();
