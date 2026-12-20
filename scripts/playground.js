'use strict';

function setupPlayground() {
  const section = byId('playground');
  if (!section) return;

  const group = content.playground;

  // VR HOVER FONTS — edit the title and description settings separately.
  // Font size is in pixels. Weight: 400 = regular, 500 = medium, 700 = bold.
  // Letter spacing: '0em' = normal, '-0.02em' = tighter, '0.02em' = wider.
  // Use a font already loaded by your website, such as Outfit or Urbanist.
  const vrHoverFonts = {
    title: {
      family: "'Urbanist', sans-serif",
      size: 14,
      weight: 500,
      lineHeight: 1.25,
      letterSpacing: '0em',
    },
    description: {
      family: "'Urbanist', sans-serif",
      size: 14,
      weight: 300,
      lineHeight: 1.50,
      letterSpacing: '0em',
    },
  };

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
    prepareLens();
    requestPaint();
  }

// Medium visor lens. Soft images are built only when the layout changes.
const vrLens = {
  edge: 0.4,
  stretch: 0.35,
  curve: 0.045,
  bend: 0.15,
  blur: 1.25,
};
let lensProjection;
let lensGeneration = 0;
const lensImages = new Map();

// Disable the old blur overlays without requiring a CSS-file replacement.
const lensStyle = document.createElement('style');
lensStyle.textContent = `
  #playground .playground-vr-visor::before,
  #playground .playground-vr-visor::after { content: none; display: none; }
`;
section.append(lensStyle);

function prepareLens() {
  if (!layout || lensProjection?.layout === layout) return;
  const { width, height, scale, top, bow, cards, length } = layout;
  const band = Math.max(1, Math.round(height - 2 * (top + bow)));
  const edge = Math.max(1, Math.round(width * clamp(vrLens.edge, 0.05, 0.45)));
  const step = Math.max(2, Math.ceil(width / 240));
  const edgeAt = (x) => clamp(
    (Math.abs(x - width / 2) - (width / 2 - edge)) / edge, 0, 1,
  );
  const sourceX = (x) => x - Math.sign(x - width / 2) * edge *
    clamp(vrLens.stretch, 0, 0.9) * edgeAt(x) ** 3 / 3;
  const columns = [];

  for (let x = 0; x < width;) {
    const end = Math.min(width, x + step);
    const middle = (x + end) / 2;
    const p = edgeAt(middle);
    const amount = p * p * (3 - 2 * p);
    const across = Math.abs(middle / width * 2 - 1);
    const h = band * (1 + 2 * vrLens.curve * across ** 4 + vrLens.bend * amount ** 2);
    const left = sourceX(x);
    const right = sourceX(end);
    columns.push({ x, left, right, h, y: (height - h) / 2,
      ratio: (end - x) / (right - left), soft: amount ** 2,
      overlap: across > 0.65 ? 0.25 : 0 });
    x = end;
  }
  lensProjection = { layout, columns, band };

  const generation = ++lensGeneration;
  for (const cached of lensImages.values()) cached.image?.close?.();
  lensImages.clear();
  if (vrLens.blur <= 0) return;

  const unique = new Map(cards.map((card) => [card.image, card]));
  const budget = Math.min(750000, 4000000 / unique.size);
  const gap = length - cards[cards.length - 1].start - cards[cards.length - 1].width;

  for (const card of unique.values()) {
    const resolution = Math.min(1, 1 / scale,
      Math.sqrt(budget / (card.width * band)), 2048 / card.width, 2048 / band);
    const w = Math.max(1, Math.round(card.width * resolution));
    const h = Math.max(1, Math.round(band * resolution));
    const sigma = Math.max(0.1, Math.round(vrLens.blur * scale * resolution * 10) / 10);
    const pad = Math.min(Math.ceil(sigma * 3) + 1,
      Math.max(1, Math.floor(gap * resolution * 0.4)));
    const surface = document.createElement('canvas');
    surface.width = w + pad * 2;
    surface.height = h + pad * 2;
    const ctx = surface.getContext('2d', { alpha: false });
    if (!ctx || !('filter' in ctx)) continue;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, surface.width, surface.height);
    ctx.filter = `blur(${sigma}px)`;
    ctx.drawImage(card.image, pad, pad, w, h);
    ctx.filter = 'none';

    const cached = { image: null, w, h, pad, sx: w / card.width, sy: h / band };
    lensImages.set(card.image, cached);
    cached.ready = Promise.resolve().then(() =>
      typeof createImageBitmap === 'function' ? createImageBitmap(surface) : surface,
    ).catch(() => surface).then((image) => {
      if (generation !== lensGeneration) {
        image.close?.();
        return;
      }
      cached.image = image;
      requestPaint();
    });
  }
}

function paintMarquee() {
  if (!layout) return;
  if (lensProjection?.layout !== layout) prepareLens();
  const { width, height, cards, length } = layout;
  const { columns, band } = lensProjection;
  stripContext.save();
  stripContext.filter = 'none';
  stripContext.globalAlpha = 1;
  stripContext.fillStyle = '#000';
  stripContext.fillRect(0, 0, width, height);

  for (let copy = -offset; copy < width; copy += length) {
    for (const card of cards) {
      const left = copy + card.start;
      const cached = lensImages.get(card.image);
      const padX = cached?.image ? cached.pad / cached.sx : 0;
      if (left + card.width + padX <= 0 || left - padX >= width) continue;
      const pixels = card.image.naturalWidth / card.width;

      for (const column of columns) {
        const start = Math.max(column.left, left);
        const end = Math.min(column.right, left + card.width);
        if (end > start) {
          stripContext.drawImage(card.image,
            (start - left) * pixels, 0,
            (end - start) * pixels, card.image.naturalHeight,
            column.x + (start - column.left) * column.ratio, column.y,
            (end - start) * column.ratio + column.overlap, column.h);
        }

        if (!cached?.image || column.soft < 0.002) continue;
        const softStart = Math.max(column.left, left - padX);
        const softEnd = Math.min(column.right, left + card.width + padX);
        if (softEnd <= softStart) continue;
        const padY = cached.pad / cached.sy / band * column.h;
        stripContext.globalAlpha = column.soft;
        stripContext.drawImage(cached.image,
          (softStart - left) * cached.sx + cached.pad, 0,
          (softEnd - softStart) * cached.sx, cached.h + cached.pad * 2,
          column.x + (softStart - column.left) * column.ratio, column.y - padY,
          (softEnd - softStart) * column.ratio + column.overlap, column.h + padY * 2);
        stripContext.globalAlpha = 1;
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
  // VR image hover labels — paste inside setupPlayground(), before its last measure().
  // White grab cursors: 26px hands with a thin 0.75px black outline.
  const vrHandCursor = (outline, details) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 26 26"><g stroke="#000" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"><path fill="#fff" d="${outline}"/><path fill="none" d="${details}"/></g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 13 13`;
  };
  const vrGrabHand = vrHandCursor(
    'M8.4 12.1 7.3 6.6C7.05 5.4 7.5 4.4 8.3 4.2 9.2 3.95 9.8 4.6 10 5.6L10.8 9.1 10.1 3.7C10 2.5 10.6 1.7 11.55 1.6 12.5 1.5 13.2 2.2 13.3 3.4L13.8 8.7 14.4 3.9C14.55 2.8 15.2 2.2 16.1 2.3 17 2.4 17.5 3.2 17.4 4.3L17 9.4 18.4 5.9C18.8 4.9 19.6 4.5 20.4 4.9 21.2 5.2 21.5 6.1 21.1 7.1L19.9 11.4 20.1 14.8C20.2 17.4 18.8 19.5 17.1 21.3L17.1 24H9.3L9 21.3C7.3 20 6.2 18.8 5.4 17.5L2.8 13.5C2.2 12.6 2.4 11.5 3.2 11 4.1 10.4 5 10.7 5.7 11.6L7.9 14 8.4 12.1Z',
    'M10.8 9.1 11.3 12.1M13.8 8.7 14 11.8M17 9.4 16.6 12.1',
  );
  const vrGrabbingHand = vrHandCursor(
    'M7 12.7V8.9C7 7.6 7.65 6.9 8.7 6.9 9.6 6.9 10.2 7.5 10.3 8.3V7.5C10.3 6.25 11 5.6 12 5.6 13 5.6 13.6 6.35 13.6 7.5V7.8C13.6 6.65 14.25 6 15.25 6 16.2 6 16.9 6.7 16.9 7.9V8.6C16.9 7.5 17.55 6.9 18.5 7 19.5 7.1 20.2 7.8 20.2 9V14.3C20.2 17.1 19 19 17.1 21.2V24H9.3L9.1 21.4C7.5 20.1 6 18.5 5.1 16.8L3.9 14.8C3.2 13.6 3.4 12.5 4.4 12 5.3 11.6 6.2 11.9 7 12.7Z',
    'M7 12.7 9 15M10.3 8.3V11.7M13.6 7.8V11.6M16.9 8.6V12',
  );
  const vrHoverMedia = matchMedia('(hover: hover) and (pointer: fine)');
  const vrHoverStyle = document.createElement('style');
  vrHoverStyle.textContent = `
    #playground .playground-vr-art {
      cursor: ${vrGrabHand}, grab !important;
    }
    #playground .playground-vr-art[data-dragging] {
      cursor: ${vrGrabbingHand}, grabbing !important;
    }
    .vr-image-hover {
      position: fixed; left: 0; top: 0; z-index: 1000;
      width: min(290px, calc(100vw - 24px));
      pointer-events: none; visibility: hidden;
      font: 500 17px/1.25 'Outfit', sans-serif;
      text-align: left; letter-spacing: -.02em;
    }
    .vr-image-hover[data-show] { visibility: visible; }
    .vr-image-hover-title, .vr-image-hover-description {
      position: relative; display: block; width: fit-content;
      box-sizing: border-box; overflow-wrap: anywhere;
    }
    .vr-image-hover [hidden] { display: none; }
    .vr-image-hover-title {
      max-width: calc(100% - 24px); padding: 12px 18px;
      color: #fff; background: #181818; border-radius: 26px;
      border: 1px solid rgba(255, 255, 255, .24);
      box-shadow: 0 4px 12px rgba(0, 0, 0, .22);
      font-family: ${vrHoverFonts.title.family};
      font-size: ${vrHoverFonts.title.size}px;
      font-weight: ${vrHoverFonts.title.weight};
      line-height: ${vrHoverFonts.title.lineHeight};
      letter-spacing: ${vrHoverFonts.title.letterSpacing};
    }
    .vr-image-hover-description {
      max-width: calc(100% - 34px); margin: 12px 0 0 34px;
      padding: 12px 16px; color: #fff; background: #18aceb;
      border-radius: 24px;
      font-family: ${vrHoverFonts.description.family};
      font-size: ${vrHoverFonts.description.size}px;
      font-weight: ${vrHoverFonts.description.weight};
      line-height: ${vrHoverFonts.description.lineHeight};
      letter-spacing: ${vrHoverFonts.description.letterSpacing};
    }
    .vr-image-hover-title::after, .vr-image-hover-description::after {
      content: ''; position: absolute; width: 14px; height: 14px;
      bottom: -7px; background: inherit;
    }
    .vr-image-hover-title::after {
      left: 15px; clip-path: polygon(0 0, 100% 0, 0 100%);
    }
    .vr-image-hover-description::after {
      right: 13px; clip-path: polygon(0 0, 100% 0, 100% 100%);
    }
  `;
  section.append(vrHoverStyle);

  const vrHover = element('div', 'vr-image-hover');
  const vrHoverTitle = element('span', 'vr-image-hover-title');
  const vrHoverDescription = element('span', 'vr-image-hover-description');
  vrHover.setAttribute('aria-hidden', 'true');
  vrHover.append(vrHoverTitle, vrHoverDescription);
  document.body.append(vrHover);

  let vrHoverPoint = null, vrHoverFrame = 0, vrHoverLayout = null;
  let vrHoverItems = [], vrHoverItem = null, vrHoverWidth = 0, vrHoverHeight = 0;

  // Re-measure the bubbles when a chosen font finishes loading.
  document.fonts?.addEventListener('loadingdone', () => {
    vrHoverItem = null;
    queueVRHover();
  });

  function hideVRHover(clearPointer = false) {
    vrHover.removeAttribute('data-show');
    if (clearPointer) vrHoverPoint = null;
    cancelAnimationFrame(vrHoverFrame);
    vrHoverFrame = 0;
  }

  function drawVRHover() {
    vrHoverFrame = 0;
    if (!vrHoverPoint || !vrHoverMedia.matches || !inView || drag ||
        document.hidden || !layout || lensProjection?.layout !== layout) {
      hideVRHover();
      return;
    }

    // Keep metadata aligned with successfully loaded images, including repeated images.
    if (vrHoverLayout !== layout) {
      const loaded = new Set(images.map((image) => image.currentSrc || image.src));
      vrHoverItems = list(group.items).filter((item) => {
        if (!clean(item.image)) return false;
        try { return loaded.has(new URL(item.image, document.baseURI).href); }
        catch { return false; }
      });
      vrHoverLayout = layout;
      vrHoverItem = null;
    }

    const { x: clientX, y: clientY } = vrHoverPoint;
    const rect = strip.getBoundingClientRect();
    if (!rect.width || !rect.height || clientX < rect.left || clientX >= rect.right ||
        clientY < rect.top || clientY >= rect.bottom ||
        document.elementFromPoint(clientX, clientY) !== strip) {
      hideVRHover(true);
      return;
    }

    const x = (clientX - rect.left) / rect.width * layout.width;
    const y = (clientY - rect.top) / rect.height * layout.height;
    const columns = lensProjection.columns;
    const step = columns[1]?.x || layout.width;
    const column = columns[Math.min(columns.length - 1, Math.floor(x / step))];
    const sourceX = column.left + (x - column.x) / column.ratio;
    const position = wrap(sourceX + offset, layout.length);
    const index = layout.cards.findIndex((card) =>
      position >= card.start && position < card.start + card.width);
    const item = y >= column.y && y <= column.y + column.h ? vrHoverItems[index] : null;

    if (!item) {
      vrHover.removeAttribute('data-show');
    } else {
      if (vrHoverItem !== item || vrHoverWidth !== vrHover.offsetWidth) {
        vrHoverTitle.textContent = clean(item.title);
        vrHoverDescription.textContent = clean(item.description) || clean(item.alt);
        vrHoverTitle.hidden = !vrHoverTitle.textContent;
        vrHoverDescription.hidden = !vrHoverDescription.textContent;
        vrHoverItem = item;
        vrHoverWidth = vrHover.offsetWidth;
        vrHoverHeight = vrHover.offsetHeight;
      }
      const left = clamp(clientX + 16, 12, Math.max(12, innerWidth - vrHoverWidth - 12));
      const preferredTop = clientY + 18 + vrHoverHeight + 20 > innerHeight
        ? clientY - vrHoverHeight - 20 : clientY + 18;
      const top = clamp(preferredTop, 12, Math.max(12, innerHeight - vrHoverHeight - 20));
      vrHover.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      vrHover.toggleAttribute('data-show', !!(vrHoverTitle.textContent || vrHoverDescription.textContent));
    }

    // Only this lightweight hit test repeats; it does not redraw or blur the canvas.
    vrHoverFrame = requestAnimationFrame(drawVRHover);
  }

  function queueVRHover() {
    if (vrHoverPoint && !vrHoverFrame) vrHoverFrame = requestAnimationFrame(drawVRHover);
  }
  function trackVRHover(event) {
    if (event.pointerType !== 'mouse' || !vrHoverMedia.matches) return;
    vrHoverPoint = { x: event.clientX, y: event.clientY };
    if (!drag) queueVRHover();
  }
  for (const type of ['pointerenter', 'pointermove', 'pointerup'])
    strip.addEventListener(type, trackVRHover, { passive: true });
  strip.addEventListener('pointerdown', () => hideVRHover());
  strip.addEventListener('pointerleave', () => hideVRHover(true));
  strip.addEventListener('pointercancel', () => hideVRHover(true));
  strip.addEventListener('keydown', () => hideVRHover(true));
  addEventListener('scroll', queueVRHover, { passive: true });
  addEventListener('resize', () => { vrHoverItem = null; queueVRHover(); });
  addEventListener('blur', () => hideVRHover(true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hideVRHover(true);
  });
  vrHoverMedia.addEventListener('change', () => hideVRHover(true));

  measure();
}
