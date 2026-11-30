'use strict';
function setupCursor() {
  const capable = matchMedia('(any-hover:hover) and (any-pointer:fine) and (forced-colors:none)');
  const root = document.documentElement,
    dialog = byId('lightbox');
  const cursor = element('div', 'portfolio-cursor');
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `<svg class="cursor-mark" viewBox="0 0 32 32" aria-hidden="true" fill="var(--outline-blue)" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 2.6c-.8-.3-1.5.5-1.2 1.3L12 28.5c.4 1 1.6 1.1 2.1.1l4.5-9.1 9.4-4.6c1-.5.9-1.8-.2-2.2Z"/></svg><span class="cursor-label">you.</span>`;
  document.body.append(cursor);
  const label = cursor.querySelector('.cursor-label');
  let x = 0,
    y = 0,
    active = false,
    frame = 0,
    captured = null;
  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    active = false;
    captured = null;
    root.classList.remove('custom-cursor');
  }
  function draw() {
    frame = 0;
    if (!active) return;
    if (x < 0 || y < 0 || x >= root.clientWidth || y >= innerHeight) {
      hide();
      return;
    }
    const host = dialog.open ? dialog : document.body;
    if (cursor.parentNode !== host) host.append(cursor);
    const target = document.elementFromPoint(x, y) ?? captured;
    let text = target?.closest('.project-link[href]') ? 'View project' : 'you.';

    if (target?.closest('.hero .polaroid')) {
    text = 'Drag and toss';
    } else if (target?.closest('.cert-tile')) {
    text = 'Click to open';
    } else if (target?.closest('.playground-print')) {
    text = 'Double click to open';
    }
    if (label.textContent !== text) label.textContent = text;
    root.classList.add('custom-cursor');
    cursor.classList.toggle('label-left', x + label.offsetWidth + 3 > root.clientWidth);
    cursor.classList.toggle('label-above', y + 35 + label.offsetHeight > innerHeight);
    cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
  }
  function queue() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function track(event) {
    if (event.pointerType !== 'mouse' || !capable.matches) {
      hide();
      return;
    }
    x = event.clientX;
    y = event.clientY;
    active = true;
    queue();
  }
  for (const type of ['pointermove', 'pointerover', 'pointerdown', 'pointerup'])
    document.addEventListener(type, track, { passive: true });
  document.addEventListener('gotpointercapture', (event) => {
    captured = event.target;
    queue();
  });
  document.addEventListener('lostpointercapture', () => {
    captured = null;
    queue();
  });
  document.addEventListener('pointerout', (event) => {
    if (event.pointerType === 'mouse' && !event.relatedTarget) hide();
  });
  document.addEventListener('scroll', queue, { capture: true, passive: true });
  document.addEventListener('portfolio:viewer', queue);
  for (const type of ['pointercancel', 'keydown', 'visibilitychange']) document.addEventListener(type, hide);
  window.addEventListener('blur', hide);
  window.addEventListener('pagehide', hide);
  window.addEventListener('resize', queue);
  capable.addEventListener('change', hide);
}
setupCursor();
