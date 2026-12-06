'use strict';
function imageList(entry) {
  return list(entry?.images || (entry?.image ? [entry.image] : []))
    .map((image) => (typeof image === 'string' ? { src: clean(image) } : image))
    .filter((image) => clean(image?.src));
}
function hasMedia(entry) {
  return !!clean(entry?.video) || imageList(entry).length > 0;
}

function fitMobileVideoFrame(host, video) {
  const device = host.closest('.mobile-device');
  if (!device || !video.videoWidth || !video.videoHeight) return;

  const frame = device.getBoundingClientRect();
  const screen = host.getBoundingClientRect();
  if (!frame.width || !frame.height || !screen.width || !screen.height) return;

  const previousRatio = device.style.aspectRatio;
  const island = device.querySelector('.phone-island');
  const islandWasHidden = island?.hidden;
  // Account for the bezel so the inner screen matches the video.
  const bezelRatio = (frame.width / screen.width) * (screen.height / frame.height);
  device.style.aspectRatio = String((video.videoWidth / video.videoHeight) * bezelRatio);
  if (island) island.hidden = true;

  return () => {
    device.style.aspectRatio = previousRatio;
    if (island) island.hidden = islandWasHidden;
  };
}

// The same player is used by cards and the viewer. Only visible multi-image entries run a timer.
function mountMedia(host, entry, options = {}) {
  const images = imageList(entry),
    failures = new Set();
  const nodes = [],
    cleanups = [];
  let current = clamp(Number(options.index) || 0, 0, Math.max(0, images.length - 1));
  let visible = false,
    initialized = false,
    destroyed = false,
    timer = 0,
    observer,
    video,
    restoreMobileFrame;
  const seconds = Number(entry.switchSeconds);
  const interval = Number.isFinite(seconds) && seconds > 0 ? Math.max(0.15, seconds) * 1000 : 4000;
  host.classList.add('media-surface');
  function show(index) {
    current = index;
    nodes.forEach((img, i) => {
      img.hidden = i !== current;
    });
  }
  function available() {
    return nodes.map((_, i) => i).filter((i) => !failures.has(i));
  }
  function nextReady() {
    for (let step = 1; step <= nodes.length; step++) {
      const i = (current + step) % nodes.length;
      if (!failures.has(i) && nodes[i].complete && nodes[i].naturalWidth > 0) {
        show(i);
        return;
      }
    }
  }
  function stopTimer() {
    clearTimeout(timer);
    timer = 0;
  }
  function tick() {
    stopTimer();
    if (!destroyed && visible && !document.hidden && available().length > 1) {
      timer = setTimeout(() => {
        nextReady();
        tick();
      }, interval);
    }
  }
  function fallback() {
    host.classList.add('media-missing');
    if (!host.querySelector('.media-fallback'))
      host.append(element('span', 'media-fallback', entry.alt || entry.title || ''));
  }
  function loadImages() {
    if (!images.length) {
      fallback();
      return;
    }
    for (const [i, asset] of images.entries()) {
      const img = new Image();
      img.className = 'media-image';
      img.alt = asset.alt || entry.alt || entry.title || '';
      img.draggable = false;
      img.style.objectPosition = asset.position || entry.position || 'center';
      img.hidden = i !== current;
      const src = options.full && asset.full ? asset.full : asset.src;
      img.addEventListener('error', () => {
        if (destroyed) return;
        if (src !== asset.src && !img.dataset.retried) {
          img.dataset.retried = '1';
          img.src = asset.src;
          return;
        }
        failures.add(i);
        img.hidden = true;
        const valid = available();
        if (!valid.length) fallback();
        else if (current === i) show(valid[0]);
        tick();
      });
      img.src = src;
      nodes.push(img);
      host.append(img);
    }
    tick();
  }
  function initialize() {
    if (initialized || destroyed) return;
    initialized = true;
    if (!clean(entry.video)) {
      loadImages();
      return;
    }
    video = element('video', 'media-video');
    video.loop = true;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.controls = false;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.preload = 'metadata';
    video.disablePictureInPicture = true;
    video.setAttribute('aria-label', entry.alt || entry.title || ui.videoLabel);
    if (entry.poster) video.poster = entry.poster;
    const v = video;
    v.addEventListener(
      'loadedmetadata',
      () => {
        if (destroyed) return;
        restoreMobileFrame = fitMobileVideoFrame(host, v);
        if (options.time && Number.isFinite(v.duration))
          v.currentTime = Math.min(options.time, v.duration);
      },
      { once: true },
    );
    v.addEventListener(
      'error',
      () => {
        if (destroyed) return;
        restoreMobileFrame?.();
        restoreMobileFrame = undefined;
        v.remove();
        video = null;
        loadImages();
      },
      { once: true },
    );
    host.append(v);
    v.src = entry.video;
  }
  function update() {
    if (destroyed) return;
    if (visible) initialize();
    if (video) {
      if (visible && !document.hidden) video.play().catch(() => {});
      else video.pause();
    } else tick();
  }
  if (options.full) {
    visible = true;
    update();
  } else if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting;
      update();
    });
    observer.observe(host);
  } else {
    visible = true;
    update();
  }
  document.addEventListener('visibilitychange', update);
  cleanups.push(() => document.removeEventListener('visibilitychange', update));
  return {
    state: () => ({ index: current, time: video?.currentTime || 0 }),
    destroy() {
      destroyed = true;
      restoreMobileFrame?.();
      stopTimer();
      observer?.disconnect();
      cleanups.forEach((fn) => fn());
      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      host.replaceChildren();
    },
  };
}

const imageViewer = (() => {
  const modal = byId('lightbox'),
    shell = element('div', 'viewer-shell'),
    bar = element('div', 'viewer-bar');
  const type = element('span', 'viewer-kind eyebrow');
  const close = button('×', 'viewer-control viewer-close');
  close.setAttribute('aria-label', ui.close);
  const prev = button('←', 'viewer-control viewer-prev'),
    next = button('→', 'viewer-control viewer-next');
  prev.setAttribute('aria-label', ui.previous);
  next.setAttribute('aria-label', ui.next);
  const stage = element('div', 'viewer-stage'),
    surface = element('div', 'viewer-media');
  const caption = element('div', 'viewer-caption');
  const title = element('h2'),
    description = element('p', 'viewer-description'),
    count = element('span', 'viewer-count');
  title.id = 'viewer-title';
  let collection = [],
    selected = 0,
    opener = null,
    player = null,
    firstState = null,
    touch = null;
  bar.append(type, close);
  stage.append(prev, surface, next);
  caption.append(title, count, description);
  shell.append(bar, stage, caption);
  modal.append(shell);
  function display(i) {
    selected = (i + collection.length) % collection.length;
    const item = collection[selected];
    player?.destroy();
    surface.classList.remove('media-missing');
surface.replaceChildren();

let target = surface;
if (opener?.classList.contains('mobile-device')) {
  const phone = element('div', 'mobile-device viewer-phone');
  target = element('span', 'inner-screen');

  const island = opener.querySelector('.phone-island')?.cloneNode();
  if (island) island.hidden = false;

  phone.append(target);
  if (island) phone.append(island);
  surface.append(phone);
}

player = mountMedia(target, item, { full: true, ...(firstState || {}) });
    firstState = null;
    title.textContent = item.title || item.alt || '';
    description.textContent = item.description || '';
    description.hidden = !description.textContent;
    prev.hidden = next.hidden = count.hidden = collection.length < 2;
    count.textContent = selected + 1 + ' / ' + collection.length;
  }
  function open(items, start, origin, label, state) {
    if (modal.open || !items?.length) return;
    collection = items;
    opener = origin;
    type.textContent = label || '';
    firstState = state;
    modal.showModal();
    document.documentElement.classList.add('viewer-open');
    display(start || 0);
    close.focus({ preventScroll: true });
    document.dispatchEvent(new Event('portfolio:viewer'));
  }
  close.addEventListener('click', () => modal.close());
  prev.addEventListener('click', () => display(selected - 1));
  next.addEventListener('click', () => display(selected + 1));
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === stage || e.target === surface) modal.close();
  });
  modal.addEventListener('keydown', (e) => {
    if (collection.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      display(selected + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  surface.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') touch = [e.clientX, e.clientY];
  });
  surface.addEventListener('pointerup', (e) => {
    if (
      touch &&
      collection.length > 1 &&
      Math.abs(e.clientX - touch[0]) > 55 &&
      Math.abs(e.clientY - touch[1]) < 45
    )
      display(selected + (e.clientX < touch[0] ? 1 : -1));
    touch = null;
  });
  modal.addEventListener('close', () => {
    player?.destroy();
    player = null;
    collection = [];
    document.documentElement.classList.remove('viewer-open');
    opener?.focus({ preventScroll: true });
    document.dispatchEvent(new Event('portfolio:viewer'));
  });
  return { open };
})();
