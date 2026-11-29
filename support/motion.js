'use strict';
function setupNavigation() {
  const header = byId('site-header'),
    menu = header.querySelector('.menu-button');
  let lastY = Math.max(0, scrollY);
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
    if (open) header.classList.remove('is-hidden');
  }
  function update() {
    const y = Math.max(0, scrollY);
    header.classList.toggle('is-past', y > 12);
    if (y < 12 || y < lastY) header.classList.remove('is-hidden');
    else if (y > header.offsetHeight && y > lastY && !header.classList.contains('menu-open'))
      header.classList.add('is-hidden');
    lastY = y;
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  header.querySelector('nav').addEventListener('click', () => setOpen(false));
  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('menu-open')) {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:575px)').addEventListener('change', () => setOpen(false));
}
// Ease desktop wheel movement through the native document scroll position. Touch, pinch,
// keyboard, anchors and nested scroll areas keep their browser-native behavior.
function setupWheelInertia() {
  let frame = 0,
    target = 0,
    direction = 0,
    previousTime = 0,
    lastWritten = 0,
    position = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    direction = 0;
  }
  function step(now) {
    if (Math.abs(scrollY - lastWritten) > 2 || reducedMotion.matches || byId('lightbox').open) {
      stop();
      return;
    }
    const dt = clamp(now - previousTime, 1, 48);
    previousTime = now;
    target = clamp(target, 0, document.documentElement.scrollHeight - innerHeight);
    const difference = target - position;
    position = Math.abs(difference) < 0.65 ? target : position + difference * (1 - Math.exp(-dt / 82));
    window.scrollTo({ top: position, behavior: 'instant' });
    lastWritten = scrollY;
    if (position === target) stop();
    else frame = requestAnimationFrame(step);
  }
  window.addEventListener(
    'wheel',
    (event) => {
      if (
        reducedMotion.matches ||
        !event.cancelable ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        byId('lightbox').open
      )
        return;
      // A horizontal marquee accepts a vertical wheel for the page, except in keyboard / reduced-motion browsing.
      if (event.target.closest?.('dialog,textarea,select,[contenteditable="true"],.keyboard-list')) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      const newDirection = Math.sign(delta);
      const limit = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      if (
        (!frame || direction !== newDirection) &&
        ((scrollY <= 0 && delta < 0) || (scrollY >= limit && delta > 0))
      )
        return;
      event.preventDefault();
      if (!frame || direction !== newDirection) {
        target = position = lastWritten = scrollY;
      }
      direction = newDirection;
      target = clamp(target + delta, 0, limit);
      if (!frame) {
        previousTime = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
    { passive: false },
  );
  for (const type of ['pointerdown', 'touchstart', 'keydown', 'portfolio:viewer', 'visibilitychange'])
    document.addEventListener(type, stop, { passive: true });
  window.addEventListener('hashchange', stop);
  window.addEventListener('resize', stop);
  reducedMotion.addEventListener('change', stop);
}
function setupReveals() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.remove('await-reveal');
          entry.target.dataset.revealed = 'true';
          observer.unobserve(entry.target);
        }
    },
    { rootMargin: '0px 0px -3% 0px' },
  );
  function sync() {
    observer.disconnect();
    for (const item of items) {
      item.classList.remove('await-reveal');
      if (
        reducedMotion.matches ||
        item.dataset.revealed ||
        item.getBoundingClientRect().top < innerHeight * 0.96
      )
        continue;
      item.classList.add('can-reveal', 'await-reveal');
      observer.observe(item);
    }
  }
  sync();
  reducedMotion.addEventListener('change', sync);
}
function setupScrollEffects() {
  const pipeline = document.querySelector('.pipeline');
  const rows = [...pipeline.querySelectorAll('.process-step')];
  const base = pipeline.querySelector('.pipeline-track'),
    progress = pipeline.querySelector('.pipeline-progress');
  const art = [...document.querySelectorAll('.project-art')];
  const mobileLine = matchMedia('(max-width:780px)');
  const visibleArt = new Set();
  let timelineVisible = false,
    frame = 0;
  let length = 0,
    table = [],
    nodes = [],
    stepLength = 1;
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  // A lookup by Y makes the visible tip meet the node exactly, including on the bends.
  function lengthAt(y) {
    if (y <= table[0]) return 0;
    if (y >= table[table.length - 1]) return length;
    let low = 0,
      high = table.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (table[mid] < y) low = mid;
      else high = mid;
    }
    return (low + (y - table[low]) / (table[high] - table[low] || 1)) * stepLength;
  }
  function syncLine() {
    if (!length) return;
    const top = pipeline.getBoundingClientRect().top;
    const y = innerHeight * 0.62 - top;
    const drawn = reducedMotion.matches ? length : lengthAt(y);
    progress.style.strokeDashoffset = String(length - drawn);
    rows.forEach((row, index) =>
      row.classList.toggle('is-lit', reducedMotion.matches || nodes[index].y <= y),
    );
  }
  function measure() {
    if (!rows.length) return;
    const bounds = pipeline.getBoundingClientRect();
    nodes = rows.map((row) => {
      const pin = row.querySelector('.process-pin').getBoundingClientRect();
      return { x: pin.left + pin.width / 2 - bounds.left, y: pin.top + pin.height / 2 - bounds.top };
    });
    const last = nodes[nodes.length - 1];
    const endX = mobileLine.matches || nodes.length === 1 ? last.x : (nodes[0].x + nodes[1].x) / 2;
    const points = [...nodes, { x: endX, y: Math.max(last.y + 1, bounds.height - 6) }];
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        middle = (a.y + b.y) / 2;
      path += mobileLine.matches
        ? ` L ${b.x} ${b.y}`
        : ` C ${a.x} ${middle}, ${b.x} ${middle}, ${b.x} ${b.y}`;
    }
    base.setAttribute('d', path);
    progress.setAttribute('d', path);
    length = progress.getTotalLength();
    const samples = Math.max(1, Math.ceil(length / 5));
    stepLength = length / samples;
    table = Array.from({ length: samples + 1 }, (_, i) => progress.getPointAtLength(i * stepLength).y);
    progress.style.strokeDasharray = `${length} ${length}`;
    pipeline.classList.add('timeline-ready');
    syncLine();
  }
  function update() {
    frame = 0;
    if (timelineVisible) syncLine();
    for (const frame of visibleArt) {
      const rect = frame.getBoundingClientRect();
      const distance = clamp(
        (innerHeight / 2 - rect.top - rect.height / 2) / ((innerHeight + rect.height) / 2),
        -1,
        1,
      );
      frame.style.setProperty(
        '--pan',
        (reducedMotion.matches ? 0 : distance * Math.min(10, rect.height * 0.025)) + 'px',
      );
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === pipeline) {
          timelineVisible = entry.isIntersecting;
          syncLine();
        } else if (entry.isIntersecting) visibleArt.add(entry.target);
        else visibleArt.delete(entry.target);
      }
      queue();
    },
    { rootMargin: '80px' },
  );
  observer.observe(pipeline);
  art.forEach((item) => observer.observe(item));
  new ResizeObserver(measure).observe(pipeline);
  document.fonts.ready.then(measure);
  mobileLine.addEventListener('change', measure);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  reducedMotion.addEventListener('change', () => {
    syncLine();
    queue();
  });
  measure();
}
setupNavigation();
setupWheelInertia();
setupReveals();
setupScrollEffects();
