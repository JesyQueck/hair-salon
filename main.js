(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Restore the original wordmark loading animation without blocking first paint indefinitely.
  const preloadName = $('.preload-name');
  if (preloadName && !reduceMotion) preloadName.innerHTML = [...preloadName.textContent].map((letter, index) => `<span style="--i:${index}">${letter === ' ' ? '&nbsp;' : letter}</span>`).join('');
  const dismissPreloader = () => $('.preloader')?.classList.add('is-done');
  if (!reduceMotion) {
    window.addEventListener('load', () => setTimeout(dismissPreloader, 900), { once: true });
    setTimeout(dismissPreloader, 2400);
  } else dismissPreloader();

  // Edit service pricing, reviews, or portfolio items here without changing layout.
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
      { title: 'Blonde Transformation', category: 'color', image: 'https://plus.unsplash.com/premium_photo-1661587367973-dfa3876e92f8?w=1000&auto=format&fit=crop&q=85', alt: 'Blonde transformation with dimensional colour' },
      { title: 'Bridal Styling', category: 'styling', image: 'https://images.unsplash.com/photo-1760220006440-4b98ad942c53?w=1000&auto=format&fit=crop&q=85', alt: 'Romantic bridal hair styling' },
      { title: "Men's Cut", category: 'cut', image: 'https://images.unsplash.com/photo-1654097800183-574ba7368f74?w=1000&auto=format&fit=crop&q=85', alt: "Modern precision men's haircut" }
    ]
  };

  // Lenis 1.0.42 requires an explicit animation-frame driver.
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    let candidate;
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

  function scrollToTarget(target) {
    if (!target) return;
    try {
      if (lenis) lenis.scrollTo(target, { offset: -72 });
      else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    } catch (_) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  // Main navigation and mobile overlay.
  const nav = $('.navbar');
  const menuButton = $('.menu-toggle');
  const menu = $('.nav-menu');
  const mobileBook = $('.mobile-book-bar');
  const hero = $('.hero');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    menuButton?.setAttribute('aria-expanded', String(open));
    menuButton?.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    menu?.classList.toggle('is-open', open);
    nav?.classList.toggle('menu-active', open);
    document.body.classList.toggle('menu-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  menuButton?.addEventListener('click', () => setMenu(!menuOpen));
  $('.brand')?.addEventListener('click', event => {
    event.preventDefault();
    if (menuOpen) setMenu(false);
    scrollToTarget($('#top'));
  });
  $$('.nav-links a').forEach(link => link.addEventListener('click', event => {
    const target = $(link.getAttribute('href'));
    setMenu(false);
    if (target) { event.preventDefault(); scrollToTarget(target); }
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuOpen) { setMenu(false); menuButton?.focus(); }
  });
  window.addEventListener('resize', () => { if (innerWidth > 900 && menuOpen) setMenu(false); });

  let previousY = window.scrollY;
  let scrollTick = false;
  function updateScrollUI() {
    const y = window.scrollY;
    nav?.classList.toggle('scrolled', y > 40);
    if (!menuOpen && y > 170 && y > previousY + 3) nav?.classList.add('nav-hidden');
    else if (y < previousY - 3 || y < 70) nav?.classList.remove('nav-hidden');
    mobileBook?.classList.toggle('is-visible', innerWidth <= 900 && y > (hero?.offsetHeight ?? innerHeight));
    const activeSection = $$('main section[id]').filter(section => section.getBoundingClientRect().top <= 170).at(-1);
    $$('.nav-links a').forEach(link => link.classList.toggle('active', !!activeSection && link.getAttribute('href') === `#${activeSection.id}`));
    previousY = y;
    scrollTick = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollTick) { requestAnimationFrame(updateScrollUI); scrollTick = true; }
  }, { passive: true });
  updateScrollUI();

  // Category tabs and price list.
  const serviceImages = {
    haircuts: ['layered-cut.webp', 'Soft, layered cut with movement'],
    rituals: ['profile.webp', 'A restorative in-salon hair ritual'],
    foils: ['balagaye-highlight.webp', 'Dimensional balayage highlights'],
    colour: ['color-correction.webp', 'A considered colour correction'],
    styling: ['https://images.unsplash.com/photo-1760220006440-4b98ad942c53?w=1000&auto=format&fit=crop&q=85', 'Romantic occasion styling']
  };
  $$('.service-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.service-tab').forEach(item => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    $$('.service-panel').forEach(panel => {
      const active = panel.id === `panel-${tab.dataset.tab}`;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    const image = $('.service-preview');
    const [src, alt] = serviceImages[tab.dataset.tab] || serviceImages.haircuts;
    if (image && image.getAttribute('src') !== src) {
      image.style.opacity = '0';
      window.setTimeout(() => {
        image.src = src;
        image.alt = alt;
        image.onload = () => { image.style.opacity = '1'; };
      }, 160);
    }
  }));
  $$('.service-row').forEach(row => {
    const name = $('h3', row)?.textContent.trim();
    if (name && SITE_CONTENT.prices[name]) $('.service-price', row).textContent = SITE_CONTENT.prices[name];
  });
  $$('.testimonial-card').forEach((card, index) => {
    const review = SITE_CONTENT.testimonials[index];
    if (review) {
      $('blockquote', card).textContent = review.quote;
      $('.testimonial-client', card).textContent = `— ${review.client}`;
    }
  });
  $$('.portfolio-card').forEach((card, index) => {
    const item = SITE_CONTENT.portfolio[index];
    if (!item) return;
    card.dataset.category = item.category;
    card.dataset.title = item.title;
    const image = $('img', card);
    image.src = item.image;
    image.alt = item.alt;
    $('b', card)?.replaceChildren(document.createTextNode(item.title));
  });

  // Business hours in Melbourne local time: weekdays 9–7, Saturday 9–5, Sunday closed.
  function updateHours() {
    const status = $('.open-status');
    if (!status) return;
    const parts = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Melbourne', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const value = Object.fromEntries(parts.map(part => [part.type, part.value]));
    const day = value.weekday;
    const time = Number(value.hour) * 60 + Number(value.minute);
    const saturday = day === 'Sat';
    const open = (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day) && time >= 540 && time < 1140) || (saturday && time >= 540 && time < 1020);
    const message = open
      ? `Open now · until ${saturday ? '5' : '7'}:00 pm`
      : day === 'Sun' ? 'Closed today'
        : time < 540 ? 'Opens at 9:00 am'
          : saturday ? 'Closed · opens Monday at 9:00 am' : 'Closed · opens tomorrow at 9:00 am';
    $('.open-status b', status).textContent = message;
    $('.open-status small', status).textContent = `${value.hour}:${value.minute} Melbourne`;
    status.classList.toggle('is-closed', !open);
  }
  updateHours();
  window.setInterval(updateHours, 60000);

  // Blur-up for lazy images, retaining their final warm color treatment.
  $$('img[loading="lazy"]').forEach(image => {
    image.style.setProperty('--loaded-filter', getComputedStyle(image).filter);
    image.classList.add('blur-up');
    const settle = () => image.classList.add('image-ready');
    if (image.complete && image.naturalWidth) settle();
    else {
      image.addEventListener('load', settle, { once: true });
      image.addEventListener('error', settle, { once: true });
    }
  });

  // Defer hero video playback until it is near the viewport and pause it offscreen.
  const heroVideo = $('.hero-video');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const canPlayVideo = !reduceMotion && !connection?.saveData && !(connection?.effectiveType && /2g/.test(connection.effectiveType));
  if (heroVideo && canPlayVideo) {
    const play = () => heroVideo.play().catch(() => {});
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => entry.isIntersecting ? play() : heroVideo.pause()), { rootMargin: '150px' });
      observer.observe(heroVideo);
    } else play();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroVideo.pause();
      else if (heroVideo.getBoundingClientRect().bottom > 0) play();
    });
  }

  // Subtle reveal on entry; no parallax or cursor effects.
  const revealNodes = $$('.section-heading, .about-copy, .booking-embed');
  revealNodes.forEach(node => node.classList.add('reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealNodes.forEach(node => observer.observe(node));
  } else revealNodes.forEach(node => node.classList.add('in-view'));
})();
