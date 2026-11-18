/* Citadel Corporation website: shared behaviour for every page.
   Plain behaviour first (look panel, menu, clocks, form, verticals index), then the GSAP motion layer.
   If GSAP fails to load, the loader is removed and every element stays visible. */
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

  /* ---------- look panel: palette, typeface, navigation layout ---------- */
  const panel = $('#themePanel'), toggle = $('#themeToggle');
  const mark = () => $$('.theme__opts').forEach((g) => $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(root.dataset[g.dataset.group] === b.dataset.v))));
  let themingTimer;
  let previewLoader = null;
  function setLook(group, value) {
    if (root.dataset[group] === value) return;
    root.classList.add('theming');
    root.dataset[group] = value;
    try { localStorage.setItem('citadel-' + group, value); } catch (e) {}
    mark();
    clearTimeout(themingTimer);
    themingTimer = setTimeout(() => root.classList.remove('theming'), 900);
    if (group === 'loader' && previewLoader) { openPanel(false); previewLoader(); }
    if (group === 'font') { (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(refresh, 60)); setTimeout(refresh, 700); }
  }
  $$('.theme__opts').forEach((g) => g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setLook(g.dataset.group, b.dataset.v); }));
  const openPanel = (open) => { panel.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); $('span', toggle).textContent = open ? 'Close' : 'Change look'; };
  toggle.addEventListener('click', () => openPanel(panel.hidden));
  mark();

  /* ---------- mobile menu ---------- */
  const menuBtn = $('#menuBtn');
  const setMenu = (open) => { root.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); $('span', menuBtn).textContent = open ? 'Close' : 'Menu'; document.body.style.overflow = open ? 'hidden' : ''; };
  menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!panel.hidden) { openPanel(false); toggle.focus(); }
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
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).find((f) => !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)));
    if (bad) { bad.focus(); $('#formNote').textContent = 'Please fill in your name, a valid email address and a message.'; return; }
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

  /* ---------- loader and page transitions: six styles built on the Citadel symbol ---------- */
  const loader = $('#loader');
  const lines = $$('.sym-line path', loader);
  const lineSvg = $('.sym-line', loader);
  const fillSvg = $('.sym-fill', loader);
  const marks = $$('.sym-fill .sym-l', loader);
  const letters = $$('.loader__word span', loader);
  const bar = $('.loader__bar i', loader);
  const bgLayer = $('.loader__bg', loader);
  const gates = $$('.loader__gate', loader);
  const burst = $('.loader__burst', loader);
  const pct = $('.loader__pct span', loader);
  const count = $('.loader__count span', loader);
  const strip = $('.loader__strip', loader);
  const inner = $('.loader__inner', loader);
  const style = () => root.dataset.loader || 'mark';
  let first = true;
  try { first = !sessionStorage.getItem('citadel-seen'); sessionStorage.setItem('citadel-seen', '1'); } catch (e) {}
  const loaded = new Promise((res) => { if (document.readyState === 'complete') res(); else addEventListener('load', res, { once: true }); setTimeout(res, 3200); });
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const R = gsap.utils.random;
  const scatter = { x: () => R(-0.45, 0.45) * innerWidth, y: () => R(-0.4, 0.4) * innerHeight, rotation: () => R(-140, 140), scale: () => R(0.4, 2.4), opacity: 0 };

  /* banknotes for the cash burst, drawn in code: three Citadel notes, not a real currency */
  /* the C of the wordmark is the monogram on each note */
  const symPaths = marks[0].getAttribute('d');
  const cb = marks[0].getBBox();
  const symVB = [cb.x, cb.y, cb.width, cb.height];
  const NOTES = [['#3f6b52', '#e4eddc', '#c8913a', '100'], ['#b3946b', '#221c14', '#111d2b', '500'], ['#29434a', '#eae4d9', '#c8913a', '1000']];
  const wave = (y, a, f, ph) => { let d = 'M12 ' + y; for (let x = 12; x <= 228; x += 6) d += ' L' + x + ' ' + (y + a * Math.sin(x / f + ph)).toFixed(1); return d; };
  const sc = 46 / symVB[3];
  const font = 'font-family="TikTok Sans,Arial,sans-serif"';
  const noteSvg = ([b, ink, acc, val]) => '<svg viewBox="0 0 240 112">'
    + `<rect width="240" height="112" rx="5" fill="${b}"/><rect x="7" y="7" width="226" height="98" rx="3" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width="1.4"/>`
    + [0, 1, 2, 3, 4].map((i) => `<path d="${wave(30 + i * 13, 5, 9 + i, i)}" fill="none" stroke="${ink}" stroke-opacity=".16" stroke-width="1"/>`).join('')
    + `<circle cx="62" cy="56" r="31" fill="${b}" stroke="${ink}" stroke-opacity=".45" stroke-width="1.2"/><circle cx="62" cy="56" r="26" fill="none" stroke="${ink}" stroke-opacity=".25" stroke-dasharray="2 3"/>`
    + `<path transform="translate(${62 - (symVB[2] * sc) / 2 - symVB[0] * sc} ${56 - 23 - symVB[1] * sc}) scale(${sc})" fill="${acc}" d="${symPaths}"/>`
    + `<text x="224" y="34" text-anchor="end" ${font} font-weight="800" font-size="22" fill="${ink}">${val}</text>`
    + `<text x="224" y="96" text-anchor="end" ${font} font-weight="700" font-size="9" letter-spacing="3" fill="${ink}" fill-opacity=".8">CITADEL</text>`
    + `<text x="16" y="99" ${font} font-weight="800" font-size="11" fill="${ink}" fill-opacity=".7">${val}</text></svg>`;
  burst.innerHTML = Array.from({ length: 24 }, (_, i) => `<div class="note">${noteSvg(NOTES[i % 3])}</div>`).join('');
  const notes = $$('.note', burst);

  const setCount = (o, withFill) => () => {
    const v = Math.round(o.v);
    if (count) count.textContent = v;
    if (pct) pct.textContent = v;
    if (withFill) fillSvg.style.clipPath = `inset(${100 - o.v}% 0 0 0)`;
  };
  function resetLoader() {
    const st = style();
    gsap.set(loader, { clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set([bgLayer, inner], { autoAlpha: 1 });
    gsap.set(inner, { scale: 1 });
    gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(lineSvg, { autoAlpha: st === 'assemble' ? 0 : 1 });
    gsap.set(marks, { x: 0, y: 0, rotation: 0, opacity: 1 });
    gsap.set(fillSvg, { autoAlpha: st === 'fill' || st === 'assemble' ? 1 : 0 });
    fillSvg.style.clipPath = st === 'fill' ? 'inset(100% 0 0 0)' : 'inset(0 0 0 0)';
    gsap.set(letters, { yPercent: 0, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
    gsap.set(gates, { xPercent: 0 });
    gsap.set(notes, { opacity: 0, x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 0, scale: 0.2 });
    gsap.set(bar, { scaleX: 0 });
    gsap.set(strip, { clipPath: 'inset(100% 0% 0% 0%)' });
    if (pct) pct.textContent = '0';
    if (count) count.textContent = '0';
  }
  /* what plays while the page loads */
  function buildIn(slow) {
    const tl = gsap.timeline(), d = slow ? 1 : 0.45, st = style(), o = { v: 0 };
    tl.counter = o;
    if (st === 'assemble') {
      tl.from(marks, { y: (i) => (i % 2 ? 160 : -160), opacity: 0, duration: 0.95 * d, stagger: 0.08 * d, ease: 'power4.out' }, 0);
    } else if (st === 'fill') {
      tl.to(lines, { strokeDashoffset: 0, duration: 0.8 * d, stagger: 0.08 * d, ease: 'power2.inOut' }, 0);
    } else {
      tl.to(lines, { strokeDashoffset: 0, duration: 1.1 * d, stagger: 0.14 * d, ease: 'power2.inOut' }, 0)
        .to(fillSvg, { autoAlpha: 1, duration: 0.6 * d, ease: 'power1.inOut' }, 0.95 * d)
        .to(lineSvg, { autoAlpha: 0, duration: 0.5 * d }, 1.2 * d);
    }
    if (st === 'burst') tl.from(letters, Object.assign({ duration: 1.4 * d, stagger: { each: 0.07, from: 'random' }, ease: 'power3.out' }, scatter), 0.1);
    else tl.from(letters, { yPercent: 110, duration: 0.8 * d, stagger: 0.05, ease: 'power3.out' }, 0.45 * d);
    tl.to(o, { v: 86, duration: 1.7 * d, ease: 'power2.out', onUpdate: setCount(o, st === 'fill') }, 0)
      .to(bar, { scaleX: 0.86, duration: 1.7 * d, ease: 'power2.out' }, 0);
    if (st === 'counter') tl.to(strip, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3 * d, ease: 'power3.inOut' }, 0.2 * d)
      .fromTo($('img', strip), { scale: 1.3 }, { scale: 1, duration: 1.9 * d, ease: 'power2.out' }, 0.2 * d);
    return tl;
  }
  /* how the loader leaves the screen */
  function buildOut(from) {
    const tl = gsap.timeline(), st = style();
    const o = (from && from.counter) || { v: 86 };
    tl.to(o, { v: 100, duration: 0.4, ease: 'power1.out', onUpdate: setCount(o, st === 'fill') }).to(bar, { scaleX: 1, duration: 0.4, ease: 'power2.out' }, '<');
    if (reduce) return tl.to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.01 });
    if (st === 'burst') {
      tl.addLabel('boom', '+=0.1')
        .set(notes, { opacity: 1 }, 'boom')
        .to(notes, { x: () => R(-0.6, 0.6) * innerWidth, y: () => R(-0.55, 0.35) * innerHeight, rotation: () => R(-260, 260), rotationX: () => R(-70, 70), rotationY: () => R(-70, 70), scale: () => R(0.8, 1.3), duration: 1.1, ease: 'power3.out', stagger: { each: 0.018, from: 'random' } }, 'boom')
        .to(notes, { y: '+=' + innerHeight * 0.75, rotation: '+=90', rotationX: '+=180', duration: 1.6, ease: 'power1.in', stagger: { each: 0.02, from: 'random' } }, 'boom+=0.9')
        .to(notes, { opacity: 0, duration: 0.5, stagger: { each: 0.015, from: 'random' } }, 'boom+=1.6')
        .to(inner, { scale: 1.25, autoAlpha: 0, duration: 0.55, ease: 'power2.in' }, 'boom')
        .to(bgLayer, { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut' }, 'boom+=0.25');
    } else if (st === 'gates') {
      tl.to(inner, { scale: 0.9, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, '+=0.15')
        .to(gates[0], { xPercent: -101, duration: 1.2, ease: 'power4.inOut' }, '-=0.15')
        .to(gates[1], { xPercent: 101, duration: 1.2, ease: 'power4.inOut' }, '<');
    } else if (st === 'assemble') {
      tl.to(marks, { y: (i) => (i % 2 ? -60 : 60), opacity: 0, duration: 0.45, stagger: 0.04, ease: 'power2.in' }, '+=0.1')
        .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power4.inOut' }, '-=0.25');
    } else {
      tl.to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power4.inOut' }, '+=0.1');
    }
    return tl;
  }
  /* covering the screen before going to another page */
  function buildCover() {
    const tl = gsap.timeline(), st = style(), q = reduce ? 0.01 : 1;
    resetLoader();
    gsap.set(fillSvg, { autoAlpha: 1 });
    gsap.set(lineSvg, { autoAlpha: 0 });
    if (st === 'fill') fillSvg.style.clipPath = 'inset(100% 0 0 0)';
    if (st === 'gates') {
      gsap.set(gates[0], { xPercent: -101 }); gsap.set(gates[1], { xPercent: 101 }); gsap.set(inner, { autoAlpha: 0 });
      tl.to(gates, { xPercent: 0, duration: 0.8 * q, ease: 'power4.inOut' }).to(inner, { autoAlpha: 1, duration: 0.3 * q });
    } else if (st === 'burst') {
      gsap.set(bgLayer, { autoAlpha: 0 });
      tl.to(bgLayer, { autoAlpha: 1, duration: 0.6 * q, ease: 'power2.inOut' })
        .from(letters, Object.assign({ duration: 0.7 * q, stagger: { each: 0.04, from: 'random' }, ease: 'power3.out' }, scatter), '-=0.25');
    } else {
      gsap.set(loader, { clipPath: 'inset(100% 0% 0% 0%)' });
      tl.to(loader, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8 * q, ease: 'power4.inOut' });
      if (st === 'assemble') tl.from(marks, { y: (i) => (i % 2 ? 90 : -90), opacity: 0, duration: 0.5 * q, stagger: 0.04, ease: 'power3.out' }, '-=0.3');
    }
    const o = { v: 0 };
    tl.to(o, { v: 100, duration: 0.55 * q, onUpdate: setCount(o, st === 'fill') }, '-=0.2').to(bar, { scaleX: 1, duration: 0.55 * q, ease: 'power2.inOut' }, '<');
    if (st === 'counter') tl.to(strip, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55 * q, ease: 'power3.inOut' }, '<');
    return tl;
  }
  function intro() {
    resetLoader();
    const tl = buildIn(first && !reduce);
    const played = new Promise((r) => tl.eventCallback('onComplete', r));
    return Promise.all([played, loaded, fontsReady]).then(() => new Promise((res) => { buildOut(tl).eventCallback('onComplete', () => { ready(); res(); }); }));
  }
  function leave(url) {
    root.classList.remove('is-ready');
    buildCover().eventCallback('onComplete', () => { location.href = url; });
  }
  /* choosing a loading screen in the look panel plays it once */
  previewLoader = () => {
    root.classList.remove('is-ready');
    buildCover().eventCallback('onComplete', () => { buildOut(null).eventCallback('onComplete', ready); });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    setMenu(false);
    leave(url.href);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) ready(); });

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

  /* entrance of the first screen, played after the loader lifts */
  const entrance = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  /* safety: if animation frames are throttled (background tab), never leave the page behind the loader */
  const failsafe = setTimeout(() => { if (!root.classList.contains('is-ready')) { ready(); entrance.progress(1); refresh(); } }, 7000);

  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 821px)' }, (ctx) => {
    const { motion, desk } = ctx.conditions;
    const nav = $('#nav');

    /* nav: solid after the first screen, hides on the way down, returns on the way up */
    const firstScreen = $('.hero, .phero, .abhero');
    ScrollTrigger.create({ trigger: firstScreen, start: 'bottom 90px', onEnter: () => nav.classList.add('is-solid'), onLeaveBack: () => nav.classList.remove('is-solid') });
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
          .from('.hero__title .line > span', { yPercent: 112, duration: 1.3, stagger: 0.14, ease: 'power4.out' }, 0.2)
          .from('.hero__foot > *', { y: 28, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.8)
          .from('.hero__stats li', { y: 22, opacity: 0, duration: 0.8, stagger: 0.09 }, 1.0)
          .from('.hero__dots i', { opacity: 0, x: 12, duration: 0.6, stagger: 0.06 }, 1.1);
        $$('.hero__stats [data-count]', sec).forEach((el, i) => entrance.add(() => countUp(el, {}), 1.05 + i * 0.09));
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
          .fromTo('.abhero__shade', { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, 0.55)
          .fromTo('.abhero__copy', { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, 0.75)
          .fromTo('.abhero__copy > *', { y: 40 }, { y: 0, stagger: 0.1, duration: 0.4, immediateRender: false }, 0.75);
      },
      manifesto(sec) {
        const words = wrapWords($('#manifesto', sec));
        gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: 0.5 } });
        $$('.manifesto__f', sec).forEach((f) => {
          gsap.fromTo(f, { yPercent: -(+f.dataset.speed) }, { yPercent: +f.dataset.speed, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
          gsap.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 90%' } });
        });
      },
      promises(sec) {
        const ps = $$('.panel', sec);
        const open = (p) => ps.forEach((x) => x.classList.toggle('is-on', x === p));
        ps.forEach((p) => { p.addEventListener('mouseenter', () => open(p)); p.addEventListener('focus', () => open(p)); p.addEventListener('click', () => open(p)); });
        gsap.from(ps, { y: 80, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '#panels', start: 'top 85%' } });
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
      'pillars-sec'(sec) {
        const cols = $$('.pillar__col', sec);
        gsap.fromTo(cols, { scaleY: 0 }, { scaleY: 1, stagger: 0.15, ease: 'power2.out', scrollTrigger: { trigger: '#pillars', start: 'top 85%', end: 'bottom 60%', scrub: 0.8 } });
        gsap.from($$('.pillar__cap', sec), { scaleX: 0.3, opacity: 0, stagger: 0.15, ease: 'none', scrollTrigger: { trigger: '#pillars', start: 'top 70%', end: 'bottom 55%', scrub: 0.8 } });
        gsap.from($$('.pillar h3, .pillar p', sec), { y: 24, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: '#pillars', start: 'bottom 85%' } });
        gsap.from('.plinth', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.plinth', start: 'top 92%' } });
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
    if (fine) $$('.btn, .nav__cta, .theme__toggle').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' }), yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.32); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  });

  intro().then(() => { clearTimeout(failsafe); entrance.play(0); refresh(); });
  document.fonts && document.fonts.ready.then(refresh);
  addEventListener('load', refresh);
})();
