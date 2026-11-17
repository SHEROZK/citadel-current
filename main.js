/* Citadel Corporation homepage.
   Plain behaviour first (look switcher, clocks, hero slides), then the GSAP motion layer.
   Nothing is hidden by CSS: GSAP sets the "from" states only after it has loaded. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const refresh = () => window.ScrollTrigger && ScrollTrigger.refresh();

  /* ---------- look switcher: palette and typeface ---------- */
  const panel = $('#themePanel'), toggle = $('#themeToggle');
  const mark = () => $$('.theme__opts').forEach((g) => $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(root.dataset[g.dataset.group] === b.dataset.v))));
  let themingTimer;
  function setLook(group, value) {
    if (root.dataset[group] === value) return;
    root.classList.add('theming');
    root.dataset[group] = value;
    try { localStorage.setItem('citadel-' + group, value); } catch (e) {}
    mark();
    clearTimeout(themingTimer);
    themingTimer = setTimeout(() => root.classList.remove('theming'), 900);
    if (group === 'font') { (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(refresh, 60)); setTimeout(refresh, 700); }
  }
  $$('.theme__opts').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setLook(g.dataset.group, b.dataset.v); }));
  const openPanel = (open) => { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? 'Close' : 'Change look'; };
  toggle.addEventListener('click', () => openPanel(panel.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { openPanel(false); toggle.focus(); } });
  mark();

  /* ---------- live office clocks ---------- */
  const clocks = $$('#clocks li').map((li) => ({ el: $('time', li), fmt: new Intl.DateTimeFormat('en-GB', { timeZone: li.dataset.tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }) }));
  const tick = () => { const now = new Date(); clocks.forEach((c) => { c.el.textContent = c.fmt.format(now); }); };
  tick(); setInterval(tick, 1000);

  /* ---------- hero slides ---------- */
  const heroImgs = $$('#heroMedia img'), dots = $$('#heroDots i');
  let hi = 0;
  const showSlide = (n) => {
    heroImgs[hi].classList.remove('is-on'); dots[hi] && dots[hi].classList.remove('is-on');
    hi = n % heroImgs.length;
    heroImgs[hi].classList.add('is-on'); dots[hi] && dots[hi].classList.add('is-on');
    if (window.gsap && !reduce) gsap.fromTo(heroImgs[hi], { scale: 1.14 }, { scale: 1, duration: 8, ease: 'power1.out', overwrite: true });
  };
  if (!reduce) setInterval(() => { if (!document.hidden) showSlide(hi + 1); }, 6000);

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- helpers ---------- */
  const splitWords = (el) => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w) => `<span aria-hidden="true" style="display:inline-block;overflow:clip;vertical-align:top;padding-bottom:.1em;margin-bottom:-.1em"><span class="mi" style="display:inline-block">${w}</span></span>`).join(' ');
    return $$('.mi', el);
  };
  const wrapWords = (el) => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    return $$('.w', el);
  };
  const countUp = (el, trigger, delay = 0) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '', o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, delay, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suffix; }, scrollTrigger: trigger ? { trigger, start: 'top 88%', once: true } : undefined });
  };

  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 821px)' }, (ctx) => {
    const { motion, desk } = ctx.conditions;
    const nav = $('#nav');
    const navWatch = () => ScrollTrigger.create({ trigger: '.hero', start: 'bottom 90px', onEnter: () => nav.classList.add('is-solid'), onLeaveBack: () => nav.classList.remove('is-solid') });
    if (!motion) { navWatch(); return; }

    /* generic reveals, applied section by section so triggers are created in page order */
    const generic = (sec) => {
      $$('[data-split]', sec).forEach((h) => gsap.from(splitWords(h), { yPercent: 118, duration: 1.1, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
      $$('[data-pic]', sec).forEach((pic) => {
        gsap.fromTo(pic, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: pic, start: 'top 86%' } });
        gsap.fromTo($('img', pic), { yPercent: 0, scale: 1.12 }, { yPercent: -13, scale: 1, ease: 'none', scrollTrigger: { trigger: pic, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      const rs = $$('[data-r]', sec);
      if (rs.length) {
        gsap.set(rs, { y: 30, opacity: 0 });
        ScrollTrigger.batch(rs, { start: 'top 90%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true }) });
      }
    };

    const special = {
      hero(sec) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('#heroMedia', { scale: 1.22, duration: 2.6, ease: 'power2.out' }, 0)
          .from('.hero__scrim', { opacity: 0, duration: 1.4 }, 0)
          .from('.nav > *', { y: -18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.3)
          .from('.hero__title .line > span', { yPercent: 112, duration: 1.3, stagger: 0.14, ease: 'power4.out' }, 0.35)
          .from('.hero__foot > *', { y: 28, opacity: 0, duration: 0.9, stagger: 0.12 }, 1.0)
          .from('.hero__stats li', { y: 22, opacity: 0, duration: 0.8, stagger: 0.09 }, 1.25)
          .from('.hero__dots i', { opacity: 0, x: 12, duration: 0.6, stagger: 0.06 }, 1.4);
        $$('.hero__stats [data-count]').forEach((el, i) => countUp(el, null, 1.3 + i * 0.09));
        gsap.to('#heroMedia', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.hero__body', { yPercent: -14, opacity: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: '70% top', scrub: true } });
        navWatch();
      },
      marquee(sec) {
        const track = $('#marquee');
        track.innerHTML += track.innerHTML;
        const loop = gsap.to(track, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
        ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: (self) => { gsap.to(loop, { timeScale: 1 + Math.min(6, Math.abs(self.getVelocity()) / 220), duration: 0.3, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 }); } });
      },
      statement() {
        const p = $('#statement');
        gsap.fromTo(wrapWords(p), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: 0.4 } });
      },
      numbers(sec) {
        gsap.from($$('li', sec), { y: 44, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 82%' } });
        $$('[data-count]', sec).forEach((el, i) => countUp(el, sec, i * 0.09));
      },
      verticals(sec) {
        const cards = $$('.card', sec);
        gsap.set(cards, { y: 70, opacity: 0, clipPath: 'inset(18% 0% 0% 0%)' });
        ScrollTrigger.batch(cards, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: 0.1, ease: 'power3.out', overwrite: true }) });
      },
      approach(sec) {
        const track = $('#approachTrack');
        if (desk) {
          const dist = () => Math.max(0, track.scrollWidth - innerWidth);
          const ht = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'center center', end: () => '+=' + dist(), pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 } });
          $$('.principle', sec).forEach((p) => gsap.from(p, { y: 80, opacity: 0.12, ease: 'none', scrollTrigger: { containerAnimation: ht, trigger: p, start: 'left 98%', end: 'left 64%', scrub: true } }));
        } else {
          gsap.from($$('.principle', sec), { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: track, start: 'top 78%' } });
        }
        gsap.from('.approach .lead', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 72%' } });
      },
      quote(sec) {
        gsap.fromTo('.quote__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from(wrapWords($('#quote')), { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '#quote', start: 'top 80%' } });
        gsap.from('.quote footer', { opacity: 0, y: 20, duration: 0.9, delay: 0.5, scrollTrigger: { trigger: '#quote', start: 'top 80%' } });
      },
      offices(sec) {
        $$('#clocks li').forEach((li) => {
          gsap.from($('.city', li), { xPercent: -5, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 92%' } });
          gsap.from($$('time, .country', li), { opacity: 0, y: 12, duration: 0.7, delay: 0.2, stagger: 0.08, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 92%' } });
        });
      },
      foot(sec) {
        gsap.from('#footMark span', { yPercent: 105, duration: 1.2, stagger: 0.06, ease: 'power4.out', scrollTrigger: { trigger: '#footMark', start: 'top 96%' } });
      },
    };

    [...$$('main > *'), $('.foot')].forEach((sec) => {
      generic(sec);
      const fn = special[sec.classList[0]];
      if (fn) fn(sec);
    });
  });

  document.fonts && document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
