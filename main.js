/* Citadel Corporation website: shared behaviour for every page.
   Plain behaviour first (menu, clocks, form, verticals index), then the GSAP motion layer.
   If GSAP fails to load, every element simply stays visible. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const page = document.body.dataset.page;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const refresh = () => hasGsap && ScrollTrigger.refresh();
  const ready = () => root.classList.add('is-ready');
  if (!hasGsap) { ready(); }

  /* ---------- about: the chapter in the middle of the screen sets the photograph beside it ---------- */
  const chapters = $$('#story .chapter');
  if (chapters.length && 'IntersectionObserver' in window) {
    const pics = $$('#story .story__pic'), marks = $$('#story .story__index li');
    const show = (i) => [chapters, pics, marks].forEach((set) => set.forEach((el, k) => el.classList.toggle('is-on', k === i)));
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(chapters.indexOf(e.target))), { rootMargin: '-45% 0px -45% 0px' });
    chapters.forEach((c) => io.observe(c));
    $('#story').classList.add('is-live');
  }

  /* ---------- mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const mnav = $('#mnav');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); $('span', menuBtn).textContent = open ? 'Close' : 'Menu';
    root.style.overflow = document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  /* the current page is marked in the menu; choosing any link closes it */
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('a', mnav).forEach((a) => {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
    a.addEventListener('click', () => setMenu(false));
  });
  matchMedia('(min-width: 821px)').addEventListener('change', (e) => e.matches && setMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- buttons: size the fill circle so it covers the whole pill ---------- */
  const sizeButtons = () => $$('.btn').forEach((b) => b.style.setProperty('--grow', Math.ceil((b.offsetWidth * 2.2) / 44)));
  sizeButtons();
  addEventListener('resize', sizeButtons);
  document.fonts && document.fonts.ready.then(sizeButtons);

  /* ---------- live office clocks ---------- */
  const clocks = $$('#clocks li').map((li) => ({ el: $('time', li), fmt: new Intl.DateTimeFormat('en-GB', { timeZone: li.dataset.tz, hour: '2-digit', minute: '2-digit', second: '2-digit' }) }));
  if (clocks.length) { const tick = () => { const now = new Date(); clocks.forEach((c) => { c.el.textContent = c.fmt.format(now); }); }; tick(); setInterval(tick, 1000); }

  /* ---------- contact form: compose an email (no server behind this demo) ---------- */
  const form = $('#form');
  if (form) $('#formNote').setAttribute('aria-live', 'polite');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).find((f) => (f.type === 'checkbox' ? !f.checked : !f.value.trim()) || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)));
    if (bad) { bad.focus(); $('#formNote').textContent = bad.type === 'checkbox' ? 'Please agree to the privacy terms so we can reply.' : 'Please fill in your name, a valid corporate email address and a message.'; return; }
    const v = (n) => form.elements[n].value.trim();
    const body = `${v('message')}\n\n${v('name')}${v('company') ? ', ' + v('company') : ''}\n${v('email')}`;
    location.href = `mailto:info@citadelcorporation.com?subject=${encodeURIComponent(v('topic') + ' enquiry from ' + v('name'))}&body=${encodeURIComponent(body)}`;
    form.classList.add('is-sent');
  });

  /* ---------- partner cards: the fill grows from where the pointer enters ---------- */
  $$('.partner').forEach((c) => c.addEventListener('pointerenter', (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', `${e.clientX - r.left}px`); c.style.setProperty('--y', `${e.clientY - r.top}px`); }));

  /* ---------- verticals index ---------- */
  const vItems = $$('#vList li'), vImgs = $$('#vPic img'), vCount = $('#vCount');
  function activate(li) {
    if (!li || li.classList.contains('is-on')) return;
    const i = +li.dataset.i;
    vItems.forEach((x) => x.classList.toggle('is-on', x === li));
    vImgs.forEach((img) => img.classList.toggle('is-on', +img.dataset.i === i));
    if (vCount) vCount.textContent = $('h3', li).textContent;
  }
  vItems.forEach((li) => { li.addEventListener('mouseenter', () => activate(li)); li.addEventListener('focus', () => activate(li)); });

  /* ---------- home hero slides ---------- */
  const heroImgs = $$('#heroMedia img'), dots = $$('#heroDots i');
  let hi = 0;
  if (heroImgs.length > 1 && !reduce) setInterval(() => {
    if (document.hidden) return;
    heroImgs[hi].classList.remove('is-on'); dots[hi] && dots[hi].classList.remove('is-on');
    hi = (hi + 1) % heroImgs.length;
    heroImgs[hi].classList.add('is-on'); dots[hi] && dots[hi].classList.add('is-on');
    if (hasGsap) gsap.fromTo(heroImgs[hi], { scale: 1.09 }, { scale: 1, duration: 14, ease: 'sine.out', overwrite: true });
  }, 9500);

  if (!hasGsap) return;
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
  const countUp = (el, opts) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '', o = { v: 0 };
    gsap.to(o, Object.assign({ v: end, duration: 1.8, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suffix; } }, opts));
  };

  /* entrance of the first screen, played as soon as the page is ready */
  const entrance = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 821px)' }, (ctx) => {
    const { motion, desk } = ctx.conditions;
    const nav = $('#nav');

    /* nav: solid after the first screen, hides on the way down, returns on the way up */
    const firstScreen = $('.hero, .phero, .abhero');
    if (firstScreen) ScrollTrigger.create({ trigger: firstScreen, start: 'bottom 90px', onEnter: () => nav.classList.add('is-solid'), onLeaveBack: () => nav.classList.remove('is-solid') });
    ScrollTrigger.create({ start: 200, end: 'max', onUpdate: (s) => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 600 && !root.classList.contains('menu-open')), onLeaveBack: () => nav.classList.remove('is-hidden') });

    gsap.to('.bgart', { yPercent: -5, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 1 } });
    const watchVerticals = () => vItems.forEach((li) => ScrollTrigger.create({ trigger: li, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => s.isActive && activate(li) }));
    if (!motion) { watchVerticals(); return; }

    entrance.from('.nav > *', { y: -18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.1);

    const generic = (sec) => {
      $$('[data-split]', sec).forEach((h) => {
        const words = splitWords(h);
        if (sec.matches('.hero, .phero')) entrance.from(words, { yPercent: 118, duration: 1.2, stagger: 0.06, ease: 'power4.out' }, 0.15);
        else gsap.from(words, { yPercent: 118, duration: 1.1, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
      });
      $$('[data-pic]', sec).forEach((pic) => {
        if (!pic.closest('.company')) gsap.fromTo(pic, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: pic, start: 'top 88%' } });
        const img = $('img', pic);
        if (!pic.closest('.company, .meet')) gsap.fromTo(img, { yPercent: 0, scale: 1.12 }, { yPercent: -13, scale: 1, ease: 'none', scrollTrigger: { trigger: pic, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      const rs = $$('[data-r]', sec);
      if (!rs.length) return;
      if (sec.matches('.phero')) { entrance.from(rs, { y: 30, opacity: 0, duration: 0.9, stagger: 0.1 }, 0.7); return; }
      gsap.set(rs, { y: 34, opacity: 0 });
      ScrollTrigger.batch(rs, { start: 'top 90%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 0.95, stagger: 0.09, ease: 'power3.out', overwrite: true }) });
    };

    const special = {
      hero(sec) {
        entrance.from('#heroMedia', { scale: 1.12, duration: 4, ease: 'power2.out' }, 0)
          .from('.hero__meta', { y: 16, opacity: 0, duration: 0.9 }, 0.1)
          .from('.hero__title .line > span', { yPercent: 112, duration: 1.3, stagger: 0.14, ease: 'power4.out' }, 0.2)
          .from('.hero__foot > *', { y: 28, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.8)
          .from('.hero__dots i', { opacity: 0, x: 12, duration: 0.6, stagger: 0.06 }, 1.1);
        gsap.to('#heroMedia', { yPercent: 16, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to('.hero__body', { yPercent: -14, opacity: 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: '70% top', scrub: true } });
      },
      phero(sec) {
        entrance.from($('.phero__img', sec), { scale: 1.2, duration: 2.4, ease: 'power2.out' }, 0);
        gsap.to($('.phero__img', sec), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to($('.phero__body', sec), { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
      },
      band(sec) {
        $$('.marquee', sec).forEach((m) => {
          const track = $('.marquee__track', m), dir = +m.dataset.marquee;
          track.innerHTML += track.innerHTML;
          const loop = dir < 0
            ? gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: 80, ease: 'none', repeat: -1 })
            : gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, duration: 80, ease: 'none', repeat: -1 });
          ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { gsap.to(loop, { timeScale: 1 + Math.min(1.5, Math.abs(s.getVelocity()) / 1500), duration: 0.4, overwrite: true }); gsap.to(loop, { timeScale: 1, duration: 1.4, delay: 0.4 }); } });
        });
        gsap.from(sec, { clipPath: 'inset(0% 6% 0% 6%)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'center center', scrub: true } });
      },
      quote(sec) {
        gsap.fromTo('.quote__img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
        gsap.from(wrapWords($('#quote')), { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '#quote', start: 'top 80%' } });
        gsap.from('.quote footer', { opacity: 0, y: 20, duration: 0.9, delay: 0.5, scrollTrigger: { trigger: '#quote', start: 'top 80%' } });
      },
      cta(sec) {
        $$('.cta__ring', sec).forEach((r, i) => gsap.fromTo(r, { scale: 0.5, opacity: 0 }, { scale: 1.1 + i * 0.1, opacity: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom bottom', scrub: true } }));
      },
      /* the value chain: the gold line draws with the scroll and lights each step as it arrives */
      chain(sec) {
        const draw = $('.chain__draw', sec), steps = $$('.chain__step', sec);
        const track = $('.chain__track', sec);
        /* each step lights when the line reaches its dot: the dot's share of the track width (phones: its order) */
        const at = (st, i) => (track.clientWidth && st.offsetLeft ? st.offsetLeft / track.clientWidth : i / steps.length);
        const light = (p) => steps.forEach((st, i) => st.classList.toggle('is-lit', p >= at(st, i) - 0.005));
        const set = (p) => { draw.style.strokeDasharray = '1'; draw.style.strokeDashoffset = String(1 - p); light(p); };
        set(0);
        ScrollTrigger.create({ trigger: sec, start: 'top 60%', end: 'bottom 70%', onUpdate: (self) => set(self.progress), onLeave: () => set(1), onLeaveBack: () => set(0) });
      },
      abhero(sec) {
        const win = $('.abhero__win', sec), img = $('img', win), w1 = $('.abhero__w--1', sec), w2 = $('.abhero__w--2', sec);
        entrance.from('.abhero__title', { yPercent: 25, opacity: 0, duration: 1.5, ease: 'power4.out' }, 0.15)
          .from(win, { opacity: 0, y: 60, duration: 1.6, ease: 'power3.out' }, 0)
          .from('.abhero__hint', { opacity: 0, duration: 0.8 }, 1.2);
        ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'max', onUpdate: (s) => sec.classList.toggle('is-scrolled', s.scroll() > 40) });
        if (!desk) return;
        gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: '.abhero__stage', scrub: 0.8, anticipatePin: 1 } })
          .fromTo(win, { clipPath: 'inset(22% 33% 22% 33% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1, immediateRender: false }, 0)
          .fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'power2.inOut', duration: 1, immediateRender: false }, 0)
          .fromTo(w1, { yPercent: 0, xPercent: 0, opacity: 1 }, { yPercent: -160, xPercent: -18, opacity: 0, ease: 'power2.in', duration: 0.7, immediateRender: false }, 0.1)
          .fromTo(w2, { yPercent: 0, xPercent: 0, opacity: 1 }, { yPercent: 160, xPercent: 18, opacity: 0, ease: 'power2.in', duration: 0.7, immediateRender: false }, 0.1)
          .fromTo('.abhero__shade', { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, 0.55);
      },
      manifesto(sec) {
        const words = wrapWords($('#manifesto', sec));
        gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: 0.5 } });
        $$('.manifesto__f', sec).forEach((f) => {
          gsap.fromTo(f, { yPercent: -(+f.dataset.speed) }, { yPercent: +f.dataset.speed, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 90%' } });
        });
      },
      partnering(sec) {
        const cur = $('#plistCursor'), img = $('img', cur), rows = $$('#plist li', sec);
        if (fine && desk) {
          const xTo = gsap.quickTo(cur, 'x', { duration: 0.6, ease: 'power3.out' }), yTo = gsap.quickTo(cur, 'y', { duration: 0.6, ease: 'power3.out' }), rTo = gsap.quickTo(cur, 'rotation', { duration: 0.8, ease: 'power3.out' });
          let lastX = 0;
          addEventListener('pointermove', (e) => { xTo(e.clientX + 24); yTo(e.clientY - cur.offsetHeight / 2); rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.4)); lastX = e.clientX; });
          rows.forEach((li) => li.addEventListener('mouseenter', () => { if (!img.src.endsWith(li.dataset.img)) img.src = li.dataset.img; cur.classList.add('is-on'); }));
          $('#plist').addEventListener('mouseleave', () => cur.classList.remove('is-on'));
        }
        rows.forEach((li) => gsap.from($$('span, h3, p', li), { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 88%' } }));
      },
      /* governance: the columns rise right to left, then each gets its battlements and stands as a citadel tower */
      'pillars-sec'(sec) {
        const rtl = (each) => ({ each, from: 'end' });
        gsap.fromTo($$('.pillar__col', sec), { scaleY: 0 }, { scaleY: 1, stagger: rtl(0.15), ease: 'power2.out', scrollTrigger: { trigger: '#pillars', start: 'top 95%', end: 'top 50%', scrub: 0.8 } });
        gsap.from($$('.pillar__cap', sec), { scaleX: 0.3, opacity: 0, stagger: rtl(0.15), ease: 'none', scrollTrigger: { trigger: '#pillars', start: 'top 85%', end: 'top 48%', scrub: 0.8 } });
        gsap.from($$('.pillar__crown', sec), { scaleY: 0, opacity: 0, stagger: rtl(0.12), ease: 'none', scrollTrigger: { trigger: '#pillars', start: 'top 75%', end: 'top 46%', scrub: 0.8 } });
        gsap.from($$('.pillar', sec).reverse().flatMap((p) => $$('h3, p', p)), { y: 24, opacity: 0, duration: 0.9, stagger: 0.04, ease: 'power3.out', scrollTrigger: { trigger: '#pillars', start: 'top 80%' } });
      },
      htrack(sec) {
        const track = $('#hTrack');
        if (desk) {
          const dist = () => Math.max(0, track.scrollWidth - innerWidth);
          const ht = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'center center', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
          $$('.principle', sec).forEach((p) => {
            gsap.from(p, { y: 90, rotate: 2, opacity: 0.1, ease: 'none', scrollTrigger: { containerAnimation: ht, trigger: p, start: 'left 100%', end: 'left 62%', scrub: true } });
            gsap.from($('svg', p), { rotate: -90, scale: 0.4, ease: 'none', scrollTrigger: { containerAnimation: ht, trigger: p, start: 'left 90%', end: 'left 50%', scrub: true } });
          });
        } else {
          gsap.from($$('.principle', sec), { y: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: track, start: 'top 78%' } });
        }
        gsap.from($('.htrack .lead'), { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 72%' } });
      },
    };

    const sections = [...$$('main > *'), $('.foot')];
    sections.forEach((sec) => {
      generic(sec);
      [...sec.classList].forEach((c) => special[c] && special[c](sec));

      /* card stacks: earlier cards shrink back as the next one slides over */
      const stacked = $$('.company, .purpose__card', sec);
      if (stacked.length && desk) stacked.slice(0, -1).forEach((card, i) => {
        gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, { scale: 0.94, filter: 'brightness(0.55)', ease: 'none', immediateRender: false, scrollTrigger: { trigger: stacked[i + 1], start: 'top 85%', end: 'top 25%', scrub: true } });
      });
      /* the company legend lights the company that runs the vertical in view */
      const legend = $$('.vlegend [data-v]', sec);
      if (legend.length) $$('.company[data-v]', sec).forEach((card) => ScrollTrigger.create({ trigger: card, start: 'top 55%', end: 'bottom 45%',
        onToggle: (self) => { if (self.isActive) legend.forEach((l) => l.classList.toggle('is-on', l.dataset.v.split(' ').includes(card.dataset.v))); } }));
      stacked.forEach((c) => {
        const img = $('.pic img', c), text = $('.company__text > *, :scope > h3, :scope > p', c);
        const st = { trigger: c, start: 'top bottom', end: 'top 35%', scrub: true };
        if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: st });
        gsap.fromTo(text, { y: 46, opacity: 0.35 }, { y: 0, opacity: 1, stagger: 0.04, ease: 'none', scrollTrigger: st });
      });

      /* deal steps: the rail fills and each stage lights up */
      const steps = $('#steps', sec);
      if (steps) {
        gsap.to($('.steps__rail i', steps), { scaleY: 1, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 65%', end: 'bottom 65%', scrub: true } });
        $$('li', steps).forEach((li) => {
          ScrollTrigger.create({ trigger: li, start: 'top 65%', onEnter: () => li.classList.add('is-on'), onLeaveBack: () => li.classList.remove('is-on') });
          gsap.from($$('h3, p', li), { x: 40, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 80%' } });
        });
      }

      /* verticals index */
      if ($('#vList', sec)) {
        watchVerticals();
        gsap.fromTo('#vPic', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', scrollTrigger: { trigger: '#vPic', start: 'top 80%' } });
        gsap.from($$('#vList li'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: '#vList', start: 'top 80%' } });
      }

      /* home verticals grid */
      const cards = $$('.card', sec);
      if (cards.length) {
        gsap.set(cards, { y: 70, opacity: 0, clipPath: 'inset(18% 0% 0% 0%)' });
        ScrollTrigger.batch(cards, { start: 'top 92%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: 0.1, ease: 'power3.out', overwrite: true }) });
      }

      /* offices */
      $$('#clocks li', sec).forEach((li) => {
        gsap.from($('.city', li), { xPercent: -6, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 92%' } });
        gsap.from($$('time, .country', li), { opacity: 0, y: 12, duration: 0.7, delay: 0.2, stagger: 0.08, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 92%' } });
      });

      /* home facts count up */
      $$('.facts b', sec).forEach((b) => { const m = b.textContent.match(/^(\d+)(.*)$/); if (m) { b.dataset.count = m[1]; b.dataset.suffix = m[2]; countUp(b, { scrollTrigger: { trigger: b, start: 'top 90%', once: true } }); } });
    });

    gsap.from('.foot__top > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

    /* magnetic buttons on desktop pointers */
    if (fine) $$('.btn, .nav__cta').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.32); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  });

  ready();
  requestAnimationFrame(() => { entrance.play(0); refresh(); });
  document.fonts && document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
