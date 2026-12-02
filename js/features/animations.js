import { qs, qsa } from '../core/escape.js';

let lenisInstance = null;

/**
 * Initialise les animations GSAP + ScrollTrigger + Lenis et la barre de progression.
 */
export function initAnimations() {
  const rprog = qs('#rprog');
  if (rprog) {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      rprog.style.transform = `scaleY(${Math.min(1, (window.scrollY || 0) / max).toFixed(4)})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const red = Boolean(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (red || !window.gsap || !window.ScrollTrigger) return;

  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  if (window.Lenis && !lenisInstance) {
    lenisInstance = new window.Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true });
    lenisInstance.on('scroll', ST.update);
    gsap.ticker.add((t) => lenisInstance?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const isPC = window.innerWidth >= 960;
  const maskH = isPC ? Math.min(310, Math.max(200, Math.round(window.innerWidth * 0.22))) : 96;
  const padX = isPC ? 24 : 16;

  if (qs('#sec-hero')) {
    const heroTl = gsap.timeline({
      scrollTrigger: { trigger: '#sec-hero', start: 'top top', end: 'bottom bottom', scrub: 1 }
    });
    heroTl
      .to(['#heroBot', '#heroDots'], { opacity: 0, y: 10, duration: 0.16, ease: 'power2.out' }, 0)
      .to('#heroBlinds i', { scaleX: 1, opacity: 1, stagger: 0.025, duration: 0.22, ease: 'power2.inOut' }, 0.06)
      .fromTo(
        '#heroFrame',
        { clipPath: 'inset(0% 0px 0% 0px)' },
        { clipPath: `inset(calc(100% - ${maskH}px) ${padX}px 0px ${padX}px)`, duration: 0.46, ease: 'power2.inOut' },
        0.16
      )
      .fromTo('#heroMask', { opacity: 0, scaleY: 1.38 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: 'power2.out' }, 0.34)
      .to('#heroBlinds i', { scaleX: 0, opacity: 0, stagger: 0.02, duration: 0.2, ease: 'power2.out' }, 0.44);

    ST.create({
      trigger: '#sec-hero',
      start: '48% top',
      onEnter: () => qs('#hdr')?.classList.add('on'),
      onLeaveBack: () => qs('#hdr')?.classList.remove('on')
    });
  }

  if (qs('.col-head') && qs('#sec-collections')) {
    gsap.fromTo(
      '.col-head',
      { y: 26, opacity: 0.4 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: '#sec-collections', start: 'top 92%', end: 'top 55%', scrub: 0.8 }
      }
    );
  }

  qsa('#colGrid .col-card, #newGridTop .prod-card, #newGridBot .prod-card, #cinGrid .cin-card').forEach(
    (card, i) => {
      const wipe = card.querySelector('.wipe');
      const im = card.querySelector('img, video');
      if (wipe) {
        gsap.to(wipe, {
          scaleX: 0,
          duration: 0.95,
          delay: (i % 2) * 0.08,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: card, start: 'top 86%', once: true }
        });
      }
      if (im) {
        gsap.fromTo(
          im,
          { scale: 1.14 },
          {
            scale: 1,
            duration: 0.95,
            delay: (i % 2) * 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: card, start: 'top 86%', once: true }
          }
        );
      }
      if (card.classList.contains('r') && !isPC) {
        gsap.to(card, {
          y: -18,
          ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
        });
      }
    }
  );

  if (qs('#sec-manifesto')) {
    gsap.from('.man-line', {
      yPercent: 110,
      duration: 0.85,
      stagger: 0.14,
      ease: 'expo.out',
      scrollTrigger: { trigger: '#sec-manifesto', start: 'top 80%', once: true }
    });
    gsap.to('#manLines', {
      y: -20,
      ease: 'none',
      scrollTrigger: { trigger: '#sec-manifesto', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
    });
  }

  qsa('.draw-oval, .draw-arr').forEach((el) => {
    gsap.to(el, {
      strokeDashoffset: 0,
      duration: 1.15,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  if (!isPC && qs('#cinStairs')) {
    gsap.from('.cin-stair', {
      yPercent: 110,
      duration: 0.85,
      stagger: 0.12,
      ease: 'expo.out',
      scrollTrigger: { trigger: '#cinStairs', start: 'top 85%', once: true }
    });
  }
}

/** Rafraîchit ScrollTrigger au retour sur l'accueil. */
export function refreshAnimations() {
  if (window.ScrollTrigger) {
    setTimeout(() => window.ScrollTrigger.refresh(), 60);
  }
}
