/* ============================================================
   CRAFTY — Scroll animations (GSAP + ScrollTrigger)
   ============================================================ */
(() => {
  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 920px)').matches;

  // ============================================================
  // Util — split into words (no paid SplitText plugin)
  // ============================================================
  const splitWords = (el) => {
    const text = el.textContent.trim();
    const words = text.split(/\s+/);
    el.innerHTML = words
      .map(w => `<span class="word"><span class="word-inner">${w}</span></span>`)
      .join(' ');
    return el.querySelectorAll('.word-inner');
  };

  // ============================================================
  // 1. NAV — solid on scroll
  // ============================================================
  const nav = document.getElementById('nav');
  ScrollTrigger.create({
    start: 'top -10',
    end: 99999,
    onUpdate: (self) => {
      nav.classList.toggle('is-stuck', self.scroll() > 20);
    }
  });

  // ============================================================
  // 2. HERO — entrance + scroll-driven card parallax
  // ============================================================
  if (!reduceMotion) {
    const heroLines = document.querySelectorAll('.hero__title .line > *, .hero__title .line');
    // Entrance
    const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTL
      .from('.hero .eyebrow', { y: 24, opacity: 0, duration: .6 })
      .from('.hero__title .line', {
        yPercent: 110, opacity: 0, duration: 1.0, stagger: .08,
        // mask via overflow:hidden on .line, child translates from below
      }, '-=.2')
      .from('.hero__sub', { y: 20, opacity: 0, duration: .7 }, '-=.5')
      .from('.hero__ctas .btn', { y: 14, opacity: 0, duration: .5, stagger: .08 }, '-=.4')
      .from('.hero__chips li', { y: 10, opacity: 0, duration: .4, stagger: .06 }, '-=.3')
      .from('.hero-card', {
        yPercent: 30, opacity: 0, scale: .92, duration: 1.0,
        stagger: .12, ease: 'power4.out'
      }, '-=.9')
      .from('.hero__scroll', { y: -10, opacity: 0, duration: .6 }, '-=.4');

    // Subtle cursor parallax on hero cards
    const cards = document.querySelectorAll('.hero-card');
    const heroStage = document.querySelector('.hero__cards');
    if (heroStage && !isMobile) {
      heroStage.addEventListener('mousemove', (e) => {
        const rect = heroStage.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - .5);
        const y = ((e.clientY - rect.top) / rect.height - .5);
        cards.forEach((c, i) => {
          const depth = (i + 1) * 8;
          gsap.to(c, {
            x: x * depth, y: y * depth,
            rotateY: x * 6,
            rotateX: -y * 6,
            duration: .8, ease: 'power2.out',
            overwrite: 'auto'
          });
        });
      });
      heroStage.addEventListener('mouseleave', () => {
        cards.forEach((c) => gsap.to(c, { x: 0, y: 0, rotateY: 0, rotateX: 0, duration: 1.2, ease: 'power3.out' }));
      });
    }

    // Scroll parallax: cards drift up/out as hero exits
    gsap.to('.hero-card', {
      yPercent: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
    gsap.to('.hero__glow', {
      yPercent: 40,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  // ============================================================
  // 3. MANIFESTO — split-words reveal
  // ============================================================
  document.querySelectorAll('.split-words').forEach((el) => {
    const inners = splitWords(el);
    gsap.set(inners, { yPercent: 110, opacity: 0 });
    gsap.to(inners, {
      yPercent: 0,
      opacity: 1,
      duration: .8,
      stagger: .04,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
        end: 'bottom 50%',
        toggleActions: 'play none none reverse'
      }
    });
  });

  // ============================================================
  // 4. CARDSTAGE — pin + leque (fan) animation
  // ============================================================
  const cardstage = document.querySelector('.cardstage');
  if (cardstage) {
    const fanCards = gsap.utils.toArray('.fan-card');
    const states = gsap.utils.toArray('.cardstage__state');
    const dots = gsap.utils.toArray('.cardstage__dots .dot-ind');

    // Initial stack (centered)
    gsap.set(fanCards, {
      xPercent: -50, yPercent: -50,
      top: '50%', left: '50%',
      rotation: (i) => -2 + i * 2,
      zIndex: (i) => i + 1
    });

    const fanTL = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: cardstage,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1
      }
    });

    // Phase 1: stacked → fan
    fanTL
      .to(fanCards[0], { x: -220, rotation: -22, duration: 1 }, 0)
      .to(fanCards[1], { x: 0,    rotation: 0,   duration: 1 }, 0)
      .to(fanCards[2], { x: 220,  rotation: 22,  duration: 1 }, 0);

    // Phase 2: fan → row aligned
    fanTL
      .addLabel('row')
      .to(fanCards[0], { x: -260, y: 0, rotation: -6, scale: .95, duration: 1 }, 'row')
      .to(fanCards[1], { x: 0, y: -20, rotation: 0, scale: 1.05, duration: 1 }, 'row')
      .to(fanCards[2], { x: 260, y: 0, rotation: 6, scale: .95, duration: 1 }, 'row');

    // Phase 3: focus on middle (zoom + others dim)
    fanTL
      .addLabel('focus')
      .to(fanCards[0], { x: -340, opacity: .25, scale: .85, duration: 1 }, 'focus')
      .to(fanCards[2], { x: 340, opacity: .25, scale: .85, duration: 1 }, 'focus')
      .to(fanCards[1], { scale: 1.15, y: -10, rotateY: -8, duration: 1 }, 'focus');

    // State switcher tied to scroll progress
    ScrollTrigger.create({
      trigger: cardstage,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress;
        let idx = 0;
        if (p > .33 && p <= .66) idx = 1;
        else if (p > .66) idx = 2;
        states.forEach((s, i) => s.classList.toggle('is-active', i === idx));
        dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      }
    });
  }

  // ============================================================
  // 5. APPSHOW — phone parallax + cascade build of UI
  // ============================================================
  const appshow = document.querySelector('.appshow');
  if (appshow && !reduceMotion) {
    // Copy reveal
    gsap.from('.appshow__copy > *', {
      y: 40, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out',
      scrollTrigger: { trigger: '.appshow', start: 'top 70%' }
    });

    // Phone enters with subtle tilt correction
    gsap.from('.phone', {
      y: 80, opacity: 0, scale: .94, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.appshow', start: 'top 65%' }
    });

    // Cascade UI build
    gsap.from('[data-ui]', {
      y: 24, opacity: 0, duration: .55, stagger: .12, ease: 'power2.out',
      scrollTrigger: { trigger: '.phone', start: 'top 70%' }
    });

    // Phone subtle scroll parallax
    gsap.to('.phone', {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: '.appshow',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });

    // Animated balance count-up (synced with cascade)
    const num = document.querySelector('.appui__amount .num');
    if (num) {
      const target = parseFloat(num.dataset.count);
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: '.phone',
        start: 'top 60%',
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            v: target, duration: 1.6, ease: 'power2.out',
            onUpdate: () => {
              num.textContent = obj.v.toLocaleString('pt-BR', {
                minimumFractionDigits: 2, maximumFractionDigits: 2
              });
            }
          });
        }
      });
    }
  }

  // ============================================================
  // 6. STATS — count-up + entrance
  // ============================================================
  gsap.utils.toArray('.stat').forEach((stat, i) => {
    gsap.from(stat, {
      y: 30, opacity: 0, duration: .8, ease: 'power3.out',
      delay: i * .08,
      scrollTrigger: { trigger: '.stats__grid', start: 'top 75%' }
    });
  });

  gsap.utils.toArray('.stat .num').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        if (target === 0) { el.textContent = '0'; return; }
        gsap.to(obj, {
          v: target, duration: 1.8, ease: 'power2.out',
          onUpdate: () => {
            el.textContent = obj.v.toLocaleString('pt-BR', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals
            });
          }
        });
      }
    });
  });

  // ============================================================
  // 7. FEATURES — staggered reveal + cursor glow
  // ============================================================
  gsap.utils.toArray('.feature--reveal').forEach((card, i) => {
    gsap.set(card, { y: 40, opacity: 0 });
    gsap.to(card, {
      y: 0, opacity: 1, duration: .8, ease: 'power3.out',
      delay: (i % 3) * .08,
      scrollTrigger: { trigger: card, start: 'top 85%' }
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });

  // Features head + trust + cta reveals
  gsap.utils.toArray('.features__head > *, .stats__head > *, .trust__copy > *, .trust__badges, .cta__inner > *').forEach((el, i) => {
    gsap.from(el, {
      y: 30, opacity: 0, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  // Trust badges stagger
  gsap.from('.badge', {
    y: 20, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out',
    scrollTrigger: { trigger: '.trust__badges', start: 'top 80%' }
  });

  // ============================================================
  // 8. CTA — pulsing glow + parallax
  // ============================================================
  gsap.to('.cta__glow', {
    scale: 1.15, opacity: .9, duration: 2.4,
    yoyo: true, repeat: -1, ease: 'sine.inOut'
  });

  // ============================================================
  // 9. Refresh on resize (defensive)
  // ============================================================
  let resizeRaf;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
  });

  // Mark ready (in case we want CSS hooks later)
  document.documentElement.classList.add('is-ready');
})();
