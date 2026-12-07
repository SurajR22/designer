'use strict';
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
    position =
      Math.abs(difference) < 0.65 ? target : position + difference * (1 - Math.exp(-dt / 82));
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
      if (
        event.target.closest?.(
          'dialog,textarea,select,[contenteditable="true"],[data-native-scroll]',
        )
      )
        return;
      const delta =
        event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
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
  for (const type of [
    'pointerdown',
    'touchstart',
    'keydown',
    'portfolio:viewer',
    'visibilitychange',
  ])
    document.addEventListener(type, stop, { passive: true });
  window.addEventListener('hashchange', stop);
  window.addEventListener('resize', stop);
  reducedMotion.addEventListener('change', stop);
}
// Content is visible immediately. Reveals only enhance elements as they approach the viewport.
const revealObserver =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            revealObserver.unobserve(entry.target);
            if (!reducedMotion.matches) entry.target.classList.add('show');
          }
        },
        { rootMargin: '0px 0px 105px' },
      )
    : null;
function observeReveals(root = document) {
  root.querySelectorAll('.reveal:not(.show)').forEach((el) => revealObserver?.observe(el));
}
function setupDepth() {
  const depth = byId('depth');
  depth.className = 'depth';
  const ticks = element('div', 'depth-ticks');
  for (let n = 0; n < 26; n++) ticks.append(element('i'));
  const output = element('span', 'depth-output', '0%');
  depth.append(ticks, output);
  const bars = [...ticks.children];
  const links = [...document.querySelectorAll('.nav-link[data-section]')];
  const sections = links.map((a) => byId(a.dataset.section)).filter(Boolean);
  const stages = [...document.querySelectorAll('.process-stage')];
  const process = document.querySelector('.process-path');
  const stack = [...document.querySelectorAll('.project-card')];
  const header = byId('site-header');
  let frame = 0,
    extent = 0,
    offset = 0;
  function update() {
    frame = 0;
    const top = Math.max(0, scrollY);
    const ratio = extent ? clamp(top / extent, 0, 1) : 0;
    const value = Math.round(ratio * 100) + '%';
    if (output.textContent !== value) output.textContent = value;
    bars.forEach((b, i) => b.classList.toggle('passed', i / (bars.length - 1) <= ratio));
    header.classList.toggle('past', top > 10);
    let current = homePage ? '' : 'certificates';
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= offset + Math.min(innerHeight * 0.26, 160))
        current = s.id;
    }
    if (ratio > 0.992 && extent > 0) current = 'contact';
    for (const a of links) {
      const on = a.dataset.section === current;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
        if (stack.length > 1 && !reducedMotion.matches) {
      const positions = stack.map((card) => ({
        top: card.getBoundingClientRect().top,
        pin: parseFloat(card.style.getPropertyValue('--pin-top')),
        height: card.offsetHeight,
      }));

      let depth = 0;
      for (let i = stack.length - 2; i >= 0; i--) {
        const current = positions[i];
        const next = positions[i + 1];
        const start = current.pin + current.height;
        depth += clamp((start - next.top) / Math.max(1, start - next.pin), 0, 1);

        stack[i].style.setProperty('--stack-scale', Math.max(0.8, 1 - depth * 0.05).toFixed(3));
        stack[i].style.setProperty('--stack-brightness', (0.65 ** depth).toFixed(3));
      }
    }
    if (process) {
      const r = process.getBoundingClientRect();
      const progress = reducedMotion.matches
        ? 1
        : clamp((innerHeight * 0.83 - r.top) / (r.height + innerHeight * 0.27), 0, 1);
      stages.forEach((el, i) => {
        const amount = clamp(progress * stages.length - i, 0, 1);
        el.style.setProperty('--progress', amount.toFixed(3));
        el.classList.toggle('current', amount > 0.02);
      });
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function measure() {
    offset = header.offsetHeight;
    extent = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    stack.forEach((card, i) => {
      const ideal = offset + 12 + Math.min(i, 3) * 20;
      card.style.setProperty(
        '--pin-top',
        Math.min(ideal, innerHeight - card.offsetHeight - 12) + 'px',
      );
    });
    queue();
  }
  new ResizeObserver(measure).observe(document.body);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', queue, { passive: true });
  reducedMotion.addEventListener('change', queue);
  document.fonts.ready.then(measure);
  measure();
}
function setupCursor() {
  const fine = matchMedia('(pointer:fine) and (hover:hover)'),
    root = document.documentElement,
    modal = byId('lightbox');
  const pointer = element('div', 'custom-pointer');
  pointer.setAttribute('aria-hidden', 'true');
  const tag = element('span', 'cursor-tag', ui.cursor);
  pointer.append(element('i', 'pointer-tip'), tag);
  document.body.append(pointer);
  let x = 0,
    y = 0,
    shown = false,
    frame = 0;
  function hide() {
    shown = false;
    cancelAnimationFrame(frame);
    frame = 0;
    root.classList.remove('with-pointer');
  }
  function draw() {
    frame = 0;
    if (!shown) return;
    const host = modal.open ? modal : document.body;
    if (pointer.parentNode !== host) host.append(pointer);
    const target = document.elementFromPoint(x, y);
    if (!target) {
      hide();
      return;
    }
    if (target.closest('[data-native-cursor]')) {
      root.classList.remove('with-pointer');
      return;
    }
    const label = target.closest('[data-cursor]')?.dataset.cursor || ui.cursor;
    if (tag.textContent !== label) tag.textContent = label;
    pointer.style.transform = `translate3d(${x}px,${y}px,0)`;
    pointer.classList.toggle('left', x + tag.offsetWidth + 18 > innerWidth);
    pointer.classList.toggle('above', y + tag.offsetHeight + 20 > innerHeight);
    root.classList.add('with-pointer');
  }
  function queue() {
    if (shown && !frame) frame = requestAnimationFrame(draw);
  }
  function track(e) {
    if (e.pointerType !== 'mouse' || !fine.matches) {
      hide();
      return;
    }
    shown = true;
    x = e.clientX;
    y = e.clientY;
    queue();
  }
  ['pointermove', 'pointerover', 'pointerdown', 'pointerup'].forEach((k) =>
    document.addEventListener(k, track, { passive: true }),
  );
  document.addEventListener('scroll', queue, { capture: true, passive: true });
  document.addEventListener('portfolio:viewer', queue);
  document.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget) hide();
  });
  ['keydown', 'visibilitychange', 'pointercancel'].forEach((k) =>
    document.addEventListener(k, hide),
  );
  window.addEventListener('blur', hide);
  fine.addEventListener('change', hide);
}
