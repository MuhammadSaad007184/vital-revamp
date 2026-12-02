/* =========================================================
   AFTER-HERO SECTIONS – scroll choreography
   ========================================================= */
(() => {
  const site = document.querySelector('.site');
  if (!site) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const vh = () => window.innerHeight;

  /* ---------- Header: show after hero, follow theme ---------- */
  const hero = document.querySelector('.hero');
  const header = site.querySelector('.site-header');
  header.querySelector('.site-header__logo').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({top: 0, behavior: reduce.matches ? 'auto' : 'smooth'});
  });

  /* ---------- Headline: line reveal ---------- */
  const headline = site.querySelector('.headline');
  const headlineText = headline.querySelector('.headline__text');
  headline.querySelectorAll('.hw').forEach((w, i) => w.style.setProperty('--i', i));
  // play when it scrolls in, reset when it leaves below so it replays from the hero
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) headline.classList.add('is-in');
    else if (entry.boundingClientRect.top > 0) headline.classList.remove('is-in');
  }, {threshold: 0.3}).observe(headline);
  // rotating accent word (people -> users -> culture ...)
  const rot = headline.querySelector('.hw--rot');
  const rotWords = rot.dataset.words.split(',');
  let rotIndex = 0;
  setInterval(() => {
    if (reduce.matches || !headline.classList.contains('is-in') || document.hidden) return;
    const current = rot.querySelector('span:not(.rot-out)');
    rotIndex = (rotIndex + 1) % rotWords.length;
    const next = document.createElement('span');
    next.className = 'rot-swap rot-in';
    next.innerHTML = `${rotWords[rotIndex]}<span class="hw-dot">.</span>`;
    rot.style.width = `${rot.offsetWidth}px`;
    rot.append(next);
    const width = next.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      rot.style.width = `${width}px`;
      next.classList.remove('rot-in');
      current.classList.add('rot-swap', 'rot-out');
    }));
    setTimeout(() => current.remove(), 800);
    headlineText.setAttribute('aria-label', `We make things that matter to ${rotWords[rotIndex]}.`);
  }, 2200);
  window.addEventListener('resize', () => { rot.style.width = ''; });

  /* ---------- Headline: image "bubble" trail that follows the cursor ---------- */
  const trail = headline.querySelector('.trail');
  const trailImages = [
    'relay.webp', 'tidepool.webp', 'form-and-field.webp', 'northline.webp',
    'common-ground.webp', 'ideas-prototypes.webp', 'defaults-editorial.webp',
    'studio-reel.webp', 'northline-campaign.webp', 'form-field-campaign.webp',
    'relay-campaign.webp', 'common-ground-campaign.webp', 'tidepool-campaign.webp'
  ].map((f) => f);
  const trailShapes = ['', 'trail__item--tall', 'trail__item--wide', 'trail__item--circle', '', 'trail__item--tall', 'trail__item--wide'];
  // warm the cache so bubbles never pop in empty
  trailImages.forEach((src) => { const i = new Image(); i.src = src; i.decode && i.decode().catch(() => {}); });

  let trailIndex = 0;
  let trailZ = 1;
  let last = null;          // last spawn point
  let prev = null;          // previous pointer sample (for direction)

  function spawnBubble(x, y, dx, dy) {
    if (reduce.matches) return;
    const el = document.createElement('div');
    const shape = trailShapes[trailIndex % trailShapes.length];
    el.className = `trail__item ${shape}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.zIndex = String(trailZ++);
    const img = document.createElement('img');
    img.src = trailImages[trailIndex % trailImages.length];
    img.alt = '';
    img.decoding = 'async';
    el.append(img);
    trail.append(el);
    trailIndex++;

    // card size -> clip-path geometry for the bubble -> card morph
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const m = Math.min(w, h);
    const radius = shape === 'trail__item--circle' ? m / 2 : Math.max(10, w * 0.06);
    const circle = (d) => `inset(${(h - d) / 2}px ${(w - d) / 2}px round ${d / 2}px)`;

    // a little 3D lean in the direction of travel
    const len = Math.hypot(dx, dy) || 1;
    const ry = clamp(-(dx / len) * 22, -22, 22);
    const rx = clamp((dy / len) * 14, -14, 14);
    const rz = (Math.random() - 0.5) * 6;
    const nx = (dx / len) * w * 0.12;
    const ny = (dy / len) * h * 0.12;
    const pose = (tx, ty, s, k) =>
      `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(${s}) rotateX(${rx * k}deg) rotateY(${ry * k}deg) rotateZ(${rz}deg)`;

    // 1) tiny bubble pops at the cursor  2) inflates to a full circle  3) morphs into the card
    el.animate([
      {clipPath: circle(m * 0.14), transform: pose(0, 0, .55, 1.4), opacity: 0},
      {clipPath: circle(m * 0.3), transform: pose(0, 0, .7, 1.2), opacity: 1, offset: .12},
      {clipPath: circle(m), transform: pose(nx * .4, ny * .4, .96, .9), opacity: 1, offset: .5},
      {clipPath: `inset(0px 0px round ${radius}px)`, transform: pose(nx, ny, 1, .5), opacity: 1}
    ], {duration: 900, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards'});
    img.animate([
      {transform: 'scale(1.6)'},
      {transform: 'scale(1)'}
    ], {duration: 1100, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards'});

    // hold, then sink away: shrink back into a bubble and fade
    const leave = el.animate([
      {clipPath: `inset(0px 0px round ${radius}px)`, transform: pose(nx, ny, 1, .5), opacity: 1, filter: 'brightness(1)'},
      {clipPath: circle(m * .7), transform: pose(nx * 1.3, ny * 1.3 + 20, .82, .2), opacity: 0, filter: 'brightness(.55)'}
    ], {duration: 700, delay: 1500, easing: 'cubic-bezier(.55, 0, .7, .2)', fill: 'forwards'});
    leave.finished.then(() => el.remove()).catch(() => el.remove());

    // keep the DOM light
    const items = trail.children;
    if (items.length > 26) items[0].remove();
  }

  function trailMove(clientX, clientY) {
    const r = headline.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    const gap = Math.max(55, window.innerWidth * 0.045);
    if (!last) { last = {x, y}; prev = {x, y}; return; }
    const dx = x - prev.x;
    const dy = y - prev.y;
    prev = {x, y};
    if (Math.hypot(x - last.x, y - last.y) < gap) return;
    last = {x, y};
    spawnBubble(x, y, dx, dy);
  }

  headline.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    trailMove(e.clientX, e.clientY);
  });
  headline.addEventListener('pointerleave', () => { last = null; prev = null; });

  // touch screens have no hover: play a short looping demo path while in view
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  let demoRaf = 0;
  let demoOn = false;
  function demo(t0) {
    const loop = (now) => {
      if (!demoOn) return;
      const t = (now - t0) / 1000;
      const r = headline.getBoundingClientRect();
      const x = r.left + r.width * (0.5 + Math.sin(t * 1.3) * 0.36);
      const y = r.top + r.height * (0.5 + Math.sin(t * 2.1) * 0.18);
      trailMove(x, y);
      demoRaf = requestAnimationFrame(loop);
    };
    demoRaf = requestAnimationFrame(loop);
  }
  new IntersectionObserver(([entry]) => {
    const want = entry.isIntersecting && !canHover.matches && !reduce.matches;
    if (want && !demoOn) { demoOn = true; last = null; demo(performance.now()); }
    if (!want && demoOn) { demoOn = false; cancelAnimationFrame(demoRaf); }
  }, {threshold: 0.4}).observe(headline);

  /* ---------- Statement: word-by-word colour reveal ---------- */
  const statement = site.querySelector('[data-reveal-words]');
  const words = [];
  if (statement) {
    const parts = statement.textContent.trim().split(/\s+/);
    statement.setAttribute('aria-label', statement.textContent.trim());
    statement.textContent = '';
    parts.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = word;
      statement.append(span, i < parts.length - 1 ? ' ' : '');
      words.push(span);
    });
  }
  // gray -> light blue -> brand blue (#0074b0) -> deep navy -> ink
  const stops = [[214, 210, 210], [158, 204, 232], [0, 116, 176], [8, 44, 72], [14, 12, 10]];
  const mix = (t) => {
    t = clamp(t) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(t));
    const f = t - i;
    const [a, b] = [stops[i], stops[i + 1]];
    return `rgb(${a.map((c, k) => Math.round(c + (b[k] - c) * f)).join(',')})`;
  };
  const SPREAD = 7;
  const art = site.querySelector('.statement__art');
  function paintArt() {
    if (!art || reduce.matches) return;
    const r = art.getBoundingClientRect();
    // -1 below the fold .. 0 centred .. 1 above
    const t = clamp(((r.top + r.height / 2) - vh() / 2) / vh(), -1, 1);
    const enter = clamp((vh() - r.top) / (vh() * 0.6));
    art.style.setProperty('--art-y', `${(t * 60).toFixed(1)}px`);
    art.style.setProperty('--art-r', `${(t * 4).toFixed(2)}deg`);
    art.style.setProperty('--art-s', (0.9 + enter * 0.1).toFixed(3));
    art.style.setProperty('--art-o', enter.toFixed(3));
  }

  function paintWords() {
    if (!words.length) return;
    if (reduce.matches) { words.forEach(w => (w.style.color = '')); return; }
    const r = statement.getBoundingClientRect();
    const p = clamp((vh() * 0.88 - r.top) / (vh() * 0.62));
    const head = p * (words.length + SPREAD);
    words.forEach((w, i) => (w.style.color = mix((head - i) / SPREAD)));
  }

  /* ---------- Brand grid ---------- */
  const grid = site.querySelector('[data-brand-grid]');
  const mobilePointer = matchMedia('(hover: none), (pointer: coarse)');
  const visibleBrandCount = 8;
  let brandTimer;
  let brandGridVisible = false;
  let keyboardBrowsing = false;
  let openPreview = null;

  function swapBrand() {
    if (grid.matches(':hover, :focus-within')) return;
    const outgoing = grid.children[Math.floor(Math.random() * visibleBrandCount)];
    const incoming = grid.children[visibleBrandCount];
    outgoing.before(incoming);
    grid.append(outgoing);
    incoming.querySelector('.bm').animate(
      [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 450, easing: 'ease-out' }
    );
  }

  function updateBrandTimer() {
    clearInterval(brandTimer);
    if (brandGridVisible && grid.hasAttribute('data-rotates')) {
      brandTimer = setInterval(swapBrand, 1700);
    }
  }

  function configureBrandGrid() {
    grid.toggleAttribute('data-rotates', !reduce.matches && !mobilePointer.matches && !keyboardBrowsing);
    updateBrandTimer();
  }

  grid.addEventListener('focusin', (event) => {
    if (keyboardBrowsing || !event.target.matches(':focus-visible')) return;
    keyboardBrowsing = true;
    configureBrandGrid();
  });
  configureBrandGrid();
  reduce.addEventListener('change', configureBrandGrid);
  mobilePointer.addEventListener('change', configureBrandGrid);
  new IntersectionObserver(([entry]) => {
    brandGridVisible = entry.isIntersecting;
    updateBrandTimer();
  }).observe(grid);

  document.addEventListener('click', (event) => {
    const card = event.target.closest('.brand-card');
    if (card === openPreview) return;
    openPreview?.removeAttribute('data-preview-open');
    openPreview = null;
    if (event.pointerType !== 'touch' || !card?.querySelector('.brand-card__page')) return;
    event.preventDefault();
    card.setAttribute('data-preview-open', '');
    openPreview = card;
  });

  /* ---------- Services: sideways scroll while pinned ---------- */
  const services = site.querySelector('.services');
  const svcViewport = services.querySelector('.services__viewport');
  const svcTrack = services.querySelector('.services__track');
  const svcPinned = window.matchMedia('(min-width: 901px)');
  let svcDistance = 0;
  new IntersectionObserver(([entry], obs) => {
    if (entry.isIntersecting) { services.classList.add('is-in'); obs.disconnect(); }
  }, {threshold: 0.3}).observe(services);
  function sizeServices() {
    if (reduce.matches || !svcPinned.matches) {
      services.style.height = ''; svcDistance = 0;
      svcTrack.style.transform = '';
      return;
    }
    svcTrack.style.transform = '';
    svcDistance = Math.max(0, svcTrack.scrollWidth - svcViewport.clientWidth);
    // slower than 1:1 so the icons glide
    services.style.height = `${vh() + svcDistance * 1.8}px`;
  }
  function paintServices() {
    if (!svcDistance) return;
    const r = services.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh()));
    svcTrack.style.transform = `translate3d(${(-p * svcDistance).toFixed(1)}px,0,0)`;
  }

  /* ---------- Our work: pinned horizontal track ---------- */
  const work = site.querySelector('.work');
  const workPin = work.querySelector('.work__pin');
  const workViewport = workPin.querySelector('.work__viewport');
  const track = workViewport.querySelector('.work__track');
  const cards = Array.from(track.children);
  const workImages = cards.map(card => card.querySelector('.wcard__media img'));
  const workUsesSwipe = window.matchMedia('(max-width: 650px), (max-height: 540px), (prefers-reduced-motion: reduce)');
  let trackDistance = 0;
  let workRunway = 0;
  function sizeWork() {
    if (workUsesSwipe.matches) {
      workViewport.tabIndex = 0;
      work.style.height = '';
      track.style.transform = '';
      workImages.forEach(img => { img.style.transform = ''; });
      return;
    }
    workViewport.removeAttribute('tabindex');
    const pinHeight = workPin.clientHeight;
    trackDistance = Math.max(0, track.scrollWidth - workViewport.clientWidth);
    workRunway = Math.min(trackDistance, pinHeight * (cards.length - 1) * .9);
    work.style.height = `${workRunway + pinHeight}px`;
  }
  function paintWork() {
    if (workUsesSwipe.matches) return;
    const r = work.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, workRunway));
    track.style.transform = `translate3d(${-p * trackDistance}px,0,0)`;
    // inner parallax: the artwork drifts slightly against the card
    cards.forEach((card, index) => {
      const r = card.getBoundingClientRect();
      const t = clamp((r.left + r.width / 2) / window.innerWidth, -0.5, 1.5) - 0.5;
      workImages[index].style.transform = `translate3d(${(-t * 1.2).toFixed(2)}%,0,0) scale(1.035)`;
    });
  }

  /* ---------- Approach: rotating wheel ---------- */
  const wheel = site.querySelector('.wheel');
  const tcards = Array.from(wheel.querySelectorAll('.tcard'));
  const STEP = 24; // degrees between cards
  function sizeWheel() {
    wheel.style.height = reduce.matches ? '' : `${vh() + (tcards.length - 1) * vh() * 0.55}px`;
  }
  function paintWheel() {
    if (reduce.matches) return;
    const r = wheel.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh()));
    const turn = p * (tcards.length - 1);
    const step = window.innerWidth < 900 ? 34 : STEP;
    tcards.forEach((card, i) => {
      const a = (i - turn) * step;
      card.style.setProperty('--a', `${a}deg`);
      card.style.visibility = Math.abs(a) > 80 ? 'hidden' : '';
    });
  }

  /* ---------- Solutions: stacked sticky cards ---------- */
  const scards = Array.from(site.querySelectorAll('.scard'));
  function paintStack() {
    if (reduce.matches) return;
    const cover = scards.map((card) => {
      const r = card.getBoundingClientRect();
      const stickyTop = parseFloat(getComputedStyle(card).top) || 0;
      return clamp(1 - (r.top - stickyTop) / Math.max(1, r.height));
    });
    scards.forEach((card, i) => {
      let depth = 0;
      for (let j = i + 1; j < scards.length; j++) depth += cover[j];
      card.style.transform = depth ? `scale(${1 - depth * 0.025})` : '';
      card.style.filter = depth ? `brightness(${Math.max(0.35, 1 - depth * 0.2)})` : '';
    });
  }

  /* ---------- Ideas: image zoom ---------- */
  const feature = site.querySelector('.feature');
  function paintFeature() {
    const r = feature.getBoundingClientRect();
    const p = clamp((vh() - r.top) / (vh() + r.height));
    feature.style.setProperty('--zoom', (1.14 - p * 0.14).toFixed(4));
  }

  /* ---------- Theme switch (light -> dark at "Our work.") ---------- */
  function paintTheme() {
    const dark = work.getBoundingClientRect().top < vh() * 0.55;
    site.dataset.theme = dark ? 'dark' : 'light';
    header.classList.toggle('is-visible', hero.getBoundingClientRect().bottom <= 1);
  }

  /* ---------- Global footprint: entrance ---------- */
  const reach = site.querySelector('.reach');
  if (reach) {
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) { reach.classList.add('is-in'); obs.disconnect(); }
    }, {threshold: 0.25}).observe(reach);
  }

  /* ---------- Footer: globe + hello entrance ---------- */
  const footer = document.querySelector('.footer');
  if (footer) {
    new IntersectionObserver(([entry], obs) => {
      if (entry.isIntersecting) { footer.classList.add('is-in'); obs.disconnect(); }
    }, {threshold: 0.35}).observe(footer);
  }

  /* ---------- Loop ---------- */
  let ticking = false;
  function frame() {
    ticking = false;
    paintTheme();
    paintWords();
    paintArt();
    paintServices();
    paintWork();
    paintWheel();
    paintStack();
    paintFeature();
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  function resize() { sizeServices(); sizeWork(); sizeWheel(); request(); }

  window.addEventListener('scroll', request, {passive: true});
  window.addEventListener('resize', resize);
  reduce.addEventListener('change', resize);
  window.addEventListener('load', resize);
  document.fonts && document.fonts.ready.then(resize);
  resize();
})();
