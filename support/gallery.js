'use strict';
// Call imageViewer.open(items, index, opener, label) for any {image, title, alt} collection.
const imageViewer = (() => {
  const dialog = byId('lightbox');
  const image = byId('lightbox-image');
  const close = dialog.querySelector('.lightbox-close');
  const previous = dialog.querySelector('.viewer-prev');
  const next = dialog.querySelector('.viewer-next');
  let collection = [],
    index = 0,
    opener = null,
    swipe = null;
  function show(nextIndex) {
    index = (nextIndex + collection.length) % collection.length;
    const item = collection[index];
    image.alt = item.alt || item.title;
    image.src = item.image;
    byId('lightbox-title').textContent = item.title;
    dialog.querySelector('.lightbox-count').textContent = index + 1 + ' / ' + collection.length;
  }
  function open(items, start, origin, kind) {
    if (!items.length || dialog.open) return;
    collection = items;
    opener = origin;
    dialog.querySelector('.lightbox-kind').textContent = kind;
    previous.hidden = next.hidden = items.length < 2;
    show(start);
    document.documentElement.classList.add('viewer-open');
    dialog.showModal();
    close.focus({ preventScroll: true });
    document.dispatchEvent(new Event('portfolio:viewer'));
  }
  close.dataset.cursor = 'Close';
  previous.dataset.cursor = 'Previous';
  next.dataset.cursor = 'Next';
  close.addEventListener('click', () => dialog.close());
  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    swipe = null;
    document.dispatchEvent(new Event('portfolio:viewer'));
  });
  dialog.addEventListener('click', (event) => {
    if (event.target.matches('.lightbox-shell,.lightbox-stage')) dialog.close();
  });
  image.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
    image.setPointerCapture(event.pointerId);
  });
  image.addEventListener('pointerup', (event) => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x,
      dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
  });
  image.addEventListener('pointercancel', () => {
    swipe = null;
  });
  return { open };
})();

// The physical width of one complete group defines a cycle. Clones fill even a very wide screen.
function makeMarquee(track, items, speed) {
  const band = track.closest('.motion-band');
  if (!items.length) {
    band.hidden = true;
    return;
  }
  const viewport = track.parentElement;
  const group = element('div', 'marquee-group');
  group.append(...items);
  track.append(group);
  function measure() {
    const cycle = group.getBoundingClientRect().width;
    if (!cycle) return;
    const copies = Math.max(1, Math.ceil(viewport.clientWidth / cycle));
    while (track.children.length > copies + 1) track.lastElementChild.remove();
    while (track.children.length < copies + 1) {
      const copy = group.cloneNode(true);
      copy.classList.add('marquee-copy');
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('button').forEach((button) => {
        button.tabIndex = -1;
      });
      track.append(copy);
    }
    track.style.setProperty('--start', -cycle + 'px');
    track.style.setProperty('--duration', cycle / speed + 's');
    track.classList.add('ready');
  }
  const resize = new ResizeObserver(measure);
  resize.observe(group);
  resize.observe(viewport);
  measure();
  document.fonts.ready.then(measure);
  const visibility = new IntersectionObserver(
    ([entry]) => band.classList.toggle('out-of-view', !entry.isIntersecting),
    { rootMargin: '90px' },
  );
  visibility.observe(band);
}
function setupMarquees() {
  const skills = portfolio.skills.map((skill) => {
    const item = element('span', 'skill-item', skill);
    item.append(picture('images/details/star.svg'));
    return item;
  });
  byId('skills-text').textContent = portfolio.skills.join(', ');
  makeMarquee(document.querySelector('.skill-track'), skills, 42);
  const items = portfolio.certificates;
  const viewport = document.querySelector('.cert-window');
  const tiles = items.map((certificate, index) => {
    const tile = element('button', 'cert-tile');
    tile.type = 'button';
    tile.dataset.index = index;
    tile.dataset.cursor = 'Click to open';
    tile.setAttribute('aria-haspopup', 'dialog');
    tile.setAttribute('aria-label', 'Open ' + certificate.title);
    const img = picture(certificate.thumbnail || certificate.image);
    img.loading = 'lazy';
    img.decoding = 'async';
    tile.append(img);
    return tile;
  });
  makeMarquee(viewport.firstElementChild, tiles, 32);
  viewport.addEventListener('click', (event) => {
    const tile = event.target.closest('.cert-tile');
    if (tile) imageViewer.open(items, Number(tile.dataset.index), tile, 'Certifications');
  });
  // Keyboard users browse a stationary, horizontally scrollable row of unique originals.
  viewport.addEventListener('focusin', (event) => {
    if (!event.target.matches('.cert-tile:focus-visible') || event.target.tabIndex < 0) return;
    viewport.classList.add('keyboard-list');
    const rect = event.target.getBoundingClientRect(),
      box = viewport.getBoundingClientRect();
    if (rect.right > box.right) viewport.scrollLeft += rect.right - box.right;
    if (rect.left < box.left) viewport.scrollLeft -= box.left - rect.left;
  });
  viewport.addEventListener('focusout', (event) => {
    if (viewport.contains(event.relatedTarget)) return;
    viewport.classList.remove('keyboard-list');
    viewport.scrollLeft = 0;
  });
}
setupMarquees();
