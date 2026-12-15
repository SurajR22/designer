'use strict';

function setupPlayground() {
  const section = byId('playground');
  if (!section) return;

  const group = content.playground;
  const sequence = section.querySelector('.playground-vr-sequence');
  const stage = section.querySelector('.playground-vr-stage');
  const product = section.querySelector('.playground-vr-product');
  const headset = product.querySelector('.playground-vr-headset');
  const visor = section.querySelector('.playground-vr-visor');
  const strip = section.querySelector('.playground-vr-art');
  const stripContext = strip.getContext('2d', { alpha: false });
  if (!stripContext) return;

  const turnConfig = group.headsetTurn;
  const focusX = Number.isFinite(turnConfig?.focusX) ? clamp(turnConfig.focusX, 0, 1) : 0.43;
  const focusY = Number.isFinite(turnConfig?.focusY) ? clamp(turnConfig.focusY, 0, 1) : 0.56;
  headset.style.setProperty('--vr-focus-x', focusX * 100 + '%');
  headset.style.setProperty('--vr-focus-y', focusY * 100 + '%');

  const speed = Number.isFinite(group.marqueeSpeed) ? Math.max(0, group.marqueeSpeed) : 90;
  if (!speed) {
    strip.setAttribute(
      'aria-label',
      'Playground artwork. Use the left and right arrow keys to move the images.',
    );
  }

  let scrollFrame = null;
  let marqueeFrame = null;
  let previousTime = null;
  let travel = 1;
  let fillScale = 1;
  let moveX = 0;
  let moveY = 0;
  let offset = 0;
  let layout;
  let images = [];
  let drag = null;
  let inView = false;
  let dirty = false;
  let paused = false;
  let shownProgress = null;
  let lastRenderTime = 0;
  let headsetFrames;
  let shownFrame = -1;

  const wrap = (value, length) => ((value % length) + length) % length;

  function ease(value, start, end) {
    const fraction = clamp((value - start) / (end - start), 0, 1);
    return fraction * fraction * (3 - 2 * fraction);
  }

  function bendAt(x, width, bow) {
    const distanceFromCenter = x / width * 2 - 1;
    return bow * (1 - distanceFromCenter ** 4);
  }

  function resizeMarquee() {
    const cssWidth = visor.clientWidth;
    const cssHeight = visor.clientHeight;
    if (!images.length || !cssWidth || !cssHeight) return;

    const scale = Math.min(devicePixelRatio || 1, 1.65, Math.sqrt(1700000 / (cssWidth * cssHeight)));
    const width = Math.max(1, Math.round(cssWidth * scale));
    const height = Math.max(1, Math.round(cssHeight * scale));
    const widest = Math.max(...images.map((image) => image.naturalWidth / image.naturalHeight));
    const centerHeight = Math.max(
      1,
      Math.floor(Math.min(height * 0.81, width * 0.8 / widest, height - 124 * scale)),
    );
    const bow = centerHeight * 0.046;
    const top = (height - centerHeight) / 2 - bow;
    const gap = Math.round(clamp(cssWidth * 0.018, 10, 34) * scale);
    let length = 0;
    const cards = images.map((image) => {
      const cardWidth = Math.max(1, Math.round(centerHeight * image.naturalWidth / image.naturalHeight));
      const card = { image, width: cardWidth, start: length };
      length += cardWidth + gap;
      return card;
    });

    if (drag) releaseDrag();
    offset = layout ? offset / layout.length * length : wrap((cards[0].width - width) / 2, length);
    layout = { width, height, scale, bow, top, cards, length, slice: Math.max(4, Math.ceil(width / 175)) };
    strip.width = width;
    strip.height = height;
    const exitBottom = cssHeight > cssWidth ? Math.max(14, top / scale - 52) : 14;
    visor.style.setProperty('--vr-exit-bottom', exitBottom + 'px');
    requestPaint();
  }

  function paintMarquee() {
    if (!layout) return;
    const { width, height, bow, top, cards, length, slice } = layout;
    const bottom = height - top;

    stripContext.fillStyle = '#000';
    stripContext.fillRect(0, 0, width, height);

    // Keep the curve shallow through the center and bend toward each edge.
    stripContext.save();
    stripContext.beginPath();
    stripContext.moveTo(0, top);
    for (let x = slice; x < width; x += slice) {
      stripContext.lineTo(x, top + bendAt(x, width, bow));
    }
    stripContext.lineTo(width, top);
    stripContext.lineTo(width, bottom);
    for (let x = width - slice; x > 0; x -= slice) {
      stripContext.lineTo(x, bottom - bendAt(x, width, bow));
    }
    stripContext.lineTo(0, bottom);
    stripContext.closePath();
    stripContext.clip();

    // Repeat the same strip with the same gap at the join.
    for (let copy = -offset; copy < width; copy += length) {
      for (const card of cards) {
        const left = Math.round(copy + card.start);
        const end = Math.min(width, left + card.width);
        const samplesPerPixel = card.image.naturalWidth / card.width;

        for (let x = Math.max(0, left); x < end; x += slice) {
          const sampleWidth = Math.min(slice, end - x);
          const curve = bendAt(x + sampleWidth / 2, width, bow);
          stripContext.drawImage(
            card.image, (x - left) * samplesPerPixel, 0,
            sampleWidth * samplesPerPixel, card.image.naturalHeight,
            x, top + curve, sampleWidth, bottom - top - 2 * curve
          );
        }
      }
    }
    stripContext.restore();
  }

  function autoMoves() {
    return speed > 0 && !paused && !drag && !reducedMotion.matches;
  }

  function syncMarquee() {
    const running = inView && layout && !document.hidden && (dirty || autoMoves());
    if (running && marqueeFrame === null) marqueeFrame = requestAnimationFrame(tickMarquee);
    if (!running) {
      if (marqueeFrame !== null) cancelAnimationFrame(marqueeFrame);
      marqueeFrame = null;
      previousTime = null;
    }
  }

  function requestPaint() {
    dirty = true;
    syncMarquee();
  }

  function tickMarquee(timestamp) {
    marqueeFrame = null;
    if (autoMoves()) {
      const seconds = previousTime === null ? 0 : clamp((timestamp - previousTime) / 1000, 0, 0.05);
      offset = wrap(offset + speed * layout.scale * seconds, layout.length);
      previousTime = timestamp;
    } else {
      previousTime = null;
    }
    dirty = false;
    paintMarquee();
    syncMarquee();
  }

  function releaseDrag(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const id = drag.id;
    drag = null;
    strip.removeAttribute('data-dragging');
    if (strip.hasPointerCapture(id)) strip.releasePointerCapture(id);
    syncMarquee();
  }

  strip.addEventListener('pointerdown', (event) => {
    if (!layout || !inView || drag || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, offset };
    strip.setAttribute('data-dragging', '');
    strip.setPointerCapture(event.pointerId);
    syncMarquee();
  });

  strip.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (event.pointerType === 'touch' && !drag.horizontal) {
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return;
      drag.horizontal = true;
    }
    offset = wrap(drag.offset - dx * layout.scale, layout.length);
    requestPaint();
  });

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    strip.addEventListener(type, releaseDrag);
  }

  strip.addEventListener('keydown', (event) => {
    if (!layout || !inView) return;
    if (event.key === ' ' && speed > 0 && !reducedMotion.matches) {
      event.preventDefault();
      paused = !paused;
      syncMarquee();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      offset = wrap(offset + direction * 96 * layout.scale, layout.length);
      requestPaint();
    }
  });

  function paintHeadset(turn) {
    if (!headsetFrames) return;
    const { context, image, columns, frames, width, height } = headsetFrames;
    const frame = Math.round(turn * (frames - 1));
    if (frame === shownFrame) return;
    if (frame === 0) {
      headset.removeAttribute('data-turn-ready');
      shownFrame = 0;
      return;
    }
    context.clearRect(0, 0, width, height);
    context.drawImage(
      image,
      (frame % columns) * width, Math.floor(frame / columns) * height, width, height,
      0, 0, width, height,
    );

    if (shownFrame <= 0) headset.setAttribute('data-turn-ready', '');
    shownFrame = frame;
  }

  function loadHeadsetTurn() {
    const { image: source, columns, rows, frames } = turnConfig || {};
    const validGrid = [columns, rows, frames].every((value) => Number.isSafeInteger(value) && value > 0);
    if (!clean(source) || !validGrid || frames > columns * rows) return;

    const image = picture(source, '', true);
    image.decode().then(() => {
      const width = image.naturalWidth / columns;
      const height = image.naturalHeight / rows;
      if (!Number.isInteger(width) || !Number.isInteger(height) || !width || !height) return;
      const canvas = element('canvas', 'playground-vr-turn');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) return;

      headsetFrames = { context, image, columns, frames, width, height };
      headset.append(canvas);
      scheduleRender();
    }).catch(() => {});
  }

  function render(timestamp) {
    scrollFrame = null;
    const still = reducedMotion.matches;
    const targetProgress = still ? 0 : clamp(-sequence.getBoundingClientRect().top / travel, 0, 1);
    const gap = targetProgress - (shownProgress ?? targetProgress);
    const elapsed = clamp(timestamp - lastRenderTime, 0, 32);
    if (still || Math.abs(gap) < 0.0004 || Math.abs(gap) > 0.5) {
      shownProgress = targetProgress;
    } else {
      const limit = elapsed * 0.0006;
      const advance = gap * (1 - Math.exp(-elapsed / 54));
      shownProgress += clamp(advance, -limit, limit);
    }
    lastRenderTime = timestamp;

    const galleryStart = 0.41;
    const galleryTrim = (0.755 - galleryStart) / 2;
    const scroll = shownProgress * (1 - galleryTrim);
    const progress = scroll + clamp(scroll - galleryStart, 0, galleryTrim);
    const turn = ease(progress, 0.02, 0.23) * (1 - ease(progress, 0.89, 0.99));
    const portal = ease(progress, 0.23, 0.39) * (1 - ease(progress, 0.76, 0.89));
    const base = (0.92 + 0.19 * turn) * 1.40;
    const zoom = base * Math.pow(fillScale / base, portal);
    const enteringCopy = 1 - ease(progress, 0.08, 0.22);
    const darkness = still ? 1 : ease(progress, 0.365, 0.41) * (1 - ease(progress, 0.755, 0.79));
    const inside = darkness >= 0.97;
    const bounds = visor.getBoundingClientRect();
    const visible = inside && bounds.top < innerHeight / 2 && bounds.bottom > innerHeight / 2;

    stage.style.setProperty('--vr-x', moveX * turn + 'px');
    stage.style.setProperty('--vr-y', moveY * turn + 'px');
    stage.style.setProperty('--vr-tilt', -6 * (1 - turn) + 'deg');
    stage.style.setProperty('--vr-zoom', zoom);
    stage.style.setProperty('--vr-glass', ease(portal, 0.15, 0.8));
    stage.style.setProperty('--vr-enter', enteringCopy);
    stage.style.setProperty('--vr-copy', Math.max(enteringCopy, ease(progress, 0.9, 0.995)));
    stage.style.setProperty('--vr-black', darkness);
    stage.toggleAttribute('data-immersive', visible);
    visor.inert = !inside;
    visor.toggleAttribute('data-open', inside);
    paintHeadset(turn);

    if (visible !== inView) {
      inView = visible;
      if (!visible) releaseDrag();
      requestPaint();
    }
    if (shownProgress !== targetProgress) scheduleRender();
  }

  function scheduleRender() {
    if (scrollFrame === null) scrollFrame = requestAnimationFrame(render);
  }

  function measure() {
    const stageHeight = stage.clientHeight;
    const stageWidth = stage.clientWidth;
    const stageBounds = stage.getBoundingClientRect();
    const productBounds = product.getBoundingClientRect();
    travel = Math.max(1, sequence.offsetHeight - stageHeight);
    moveX = stageWidth * 0.5 - (productBounds.left - stageBounds.left + productBounds.width * focusX);
    moveY = stageHeight * 0.55 - (productBounds.top - stageBounds.top + productBounds.height * focusY);
    fillScale = 1.25 * Math.max(
      stageWidth / Math.max(1, productBounds.width * 0.48),
      stageHeight / Math.max(1, productBounds.height * 0.34),
    );
    resizeMarquee();
    scheduleRender();
  }

  function loadPlayground() {
    loadHeadsetTurn();
    const paths = list(group.items).map((item) => clean(item.image)).filter(Boolean);
    const artwork = new Map([...new Set(paths)].map((path) => [path, picture(path, '', true)]));
    Promise.allSettled([...artwork.values()].map((image) => image.decode())).then(() => {
      images = paths.map((path) => artwork.get(path)).filter((image) => image.naturalWidth);
      resizeMarquee();
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadPlayground();
    }, { rootMargin: '600px 0px' });
    observer.observe(sequence);
  } else {
    loadPlayground();
  }

  addEventListener('scroll', scheduleRender, { passive: true });
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  addEventListener('blur', () => releaseDrag());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) releaseDrag();
    syncMarquee();
  });
  reducedMotion.addEventListener('change', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(product);
  measure();
}
