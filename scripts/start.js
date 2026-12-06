'use strict';
(() => {
  const main = byId('main');
  document.title =
    (homePage ? content.site.title : content.site.certificateTitle) || content.site.name;
  if (content.site.favicon) byId('favicon').href = content.site.favicon;
  document.querySelector('meta[name="description"]').content = content.site.description || '';
  document.querySelector('.skip-link').textContent = ui.skip;
  if (homePage) {
    if (
      !location.hash &&
      !reducedMotion.matches &&
      performance.getEntriesByType('navigation')[0]?.type !== 'back_forward'
    ) {
      document.documentElement.classList.add('intro-sequence');
      setTimeout(() => document.documentElement.classList.remove('intro-sequence'), 2250);
    }
    const renderers = {
      hero: heroSection,
      work: worksSection,
      experience: experienceSection,
      process: processSection,
      skills: skillsSection,
      screens: screensSection,
      certificates: certificatesSection,
      playground: playgroundSection,
    };
    let number = 1;
    for (const key of new Set(list(content.site.homeOrder))) {
      if (!renderers[key] || !content[key]) continue;
      const section = renderers[key](content[key], number);
      if (section) {
        main.append(section);
        if (key !== 'hero') number++;
      }
    }
    document.querySelectorAll('[data-anchor]').forEach((a) => {
      if (!byId(a.dataset.anchor)) a.remove();
    });
  } else {
    main.append(certificationPage(content.certificates || {}));
  }
  renderFooter();
  renderNav();
  if (homePage) {
    setupPhotos();
    setupPlayground();
  }
  observeReveals();
  setupDepth();
  setupWheelInertia();
  setupCursor();
  // Browsers may resolve an incoming bookmark before the data-driven sections are inserted.
  if (location.hash) {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const anchor = byId(id);
    if (anchor && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward')
      requestAnimationFrame(() => anchor.scrollIntoView({ behavior: 'instant' }));
  }
})();

(() => {
  const config = window.PORTFOLIO?.hero?.accentReveal;
  const heading = document.querySelector('#hero .hero-title');
  const phrases = list(config?.phrases)
    .map(item => typeof item === 'string' ? { text: item } : item)
    .filter(item => clean(item?.text));
  if (!heading || !phrases.length || heading.querySelector('.scramble-accent')) return;

  let accent = heading.querySelector('em');
  if (!accent) {
    accent = element('em');
    (heading.lastElementChild || heading).append(' ', accent);
  }
  accent.classList.add('scramble-accent');
  accent.replaceChildren(element('span', 'sr-only', phrases[0].text));

  // Stack the real phrases in one grid cell. Only the temporary ink changes.
  const style = element('style', '', `
    .hero-title em.scramble-accent {
      display: inline-grid; position: relative; max-inline-size: 100%;
      white-space: normal; overflow-wrap: anywhere;
    }
    .scramble-accent > .accent-phrase { grid-area: 1 / 1; visibility: hidden; }
    .scramble-accent .accent-phrase > span { position: relative; }
    .scramble-accent [data-glyph] { color: transparent; }
    .scramble-accent [data-glyph]::after {
      content: attr(data-glyph); position: absolute; inset-inline-start: 0;
      color: var(--accent); user-select: none;
    }
  `);
  document.head.append(style);

  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;
  const layers = phrases.map(({ text }) => {
    const layer = element('span', 'accent-phrase');
    layer.setAttribute('aria-hidden', 'true');
    const chars = segmenter
      ? Array.from(segmenter.segment(text), part => part.segment)
      : Array.from(text);
    for (const char of chars) {
      layer.append(/[\p{L}\p{N}]/u.test(char) ? element('span', '', char) : char);
    }
    accent.append(layer);
    return layer;
  });

  const glyphs = 'aceinorsuvxz';
  const ms = (value, fallback) => Number.isFinite(value) ? Math.max(0, value) : fallback;
  const tick = Math.max(16, ms(config.tickMs, 50));
  const reveal = ms(config.revealMs, 650);
  const hold = ms(config.holdMs, 2400);
  const delay = ms(config.startDelayMs, 0);
  let timer;

  function show(index) {
    layers.forEach((layer, i) => {
      layer.style.visibility = i === index ? 'visible' : 'hidden';
    });
    const letters = Array.from(layers[index].children);
    const duration = reducedMotion.matches ? 0 : ms(phrases[index].revealMs, reveal);
    const start = performance.now();

    function draw() {
      const elapsed = performance.now() - start;
      const progress = duration ? Math.min(1, elapsed / duration) : 1;
      const locked = Math.floor(progress * letters.length);
      letters.forEach((letter, i) => {
        if (i < locked) letter.removeAttribute('data-glyph');
        else letter.dataset.glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
      });
      if (progress < 1) {
        timer = setTimeout(draw, Math.min(tick, duration - elapsed));
      } else if (!reducedMotion.matches && layers.length > 1 &&
                 (index + 1 < layers.length || config.loop !== false)) {
        const next = (index + 1) % layers.length;
        timer = setTimeout(() => show(next), ms(phrases[index].holdMs, hold));
      }
    }
    draw();
  }

  function start() {
    clearTimeout(timer);
    if (reducedMotion.matches || delay === 0) show(0);
    else timer = setTimeout(() => show(0), delay);
  }
  reducedMotion.addEventListener('change', start);
  start();
})();
