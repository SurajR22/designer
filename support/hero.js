// Each photograph keeps its own grip, throw velocity and rotated boundary extents.
function setupPhotos() {
  const stage = document.querySelector('.photo-stage');
  const home = document.querySelector('.photo-home');
  const root = document.documentElement;
  const entering = root.classList.contains('hero-entrance');
  if (entering) {
    const finishEntrance = () => root.classList.remove('hero-entrance');
    window.setTimeout(finishEntrance, 1600);
    stage.closest('.hero').addEventListener('focusin', finishEntrance, { once: true });
    reducedMotion.addEventListener('change', finishEntrance, { once: true });
    window.addEventListener('pagehide', finishEntrance, { once: true });
  }

  const starts = [
    [4, 23],
    [239, 27],
    [127, 240],
  ];
  const photos = [...stage.querySelectorAll('.polaroid')].map((card, index) => ({
    card,
    index,
    start: starts[index % starts.length],
    angle: (parseFloat(card.style.getPropertyValue('--tilt')) * Math.PI) / 180,
    lift: [4, 5, 4.5][index % 3],
    moved: false,
    pointer: null,
    x: 0,
    y: 0,
    drift: null,
    flight: 0,
    samples: [],
  }));
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let z = photos.length;
  let inView = true;
  let origin;
  let scale;

  function place(photo, x, y) {
    photo.x = clamp(x, photo.minX, photo.maxX);
    photo.y = clamp(y, photo.minY, photo.maxY);
    photo.card.style.setProperty('--x', photo.x + 'px');
    photo.card.style.setProperty('--y', photo.y + 'px');
  }

  function restore(photo) {
    photo.moved = false;
    place(photo, origin.x + photo.start[0] * scale, origin.y + photo.start[1] * scale);
  }

  function layout() {
    const marker = home.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    if (!marker.width || !bounds.height) return;
    origin = { x: marker.left - bounds.left, y: marker.top - bounds.top };
    scale = marker.width / 493;
    const width = 229.21 * scale;
    const height = 242.963 * scale;
    for (const photo of photos) {
      const rx = (photo.x - photo.minX) / (photo.maxX - photo.minX || 1);
      const ry = (photo.y - photo.minY) / (photo.maxY - photo.minY || 1);
      const cosine = Math.abs(Math.cos(photo.angle));
      const sine = Math.abs(Math.sin(photo.angle));
      const insetX = Math.max(0, (width * cosine + height * sine - width) / 2) + 1;
      const insetY = Math.max(0, (width * sine + height * cosine - height) / 2) + 1;
      photo.minX = insetX;
      // Reserve the entire upward float, including at the edge of a rotated print.
      photo.minY = insetY + photo.lift;
      photo.maxX = Math.max(photo.minX, bounds.width - width - insetX);
      photo.maxY = Math.max(photo.minY, bounds.height - height - insetY);
      photo.card.style.setProperty('--card-width', width + 'px');
      if (photo.pointer !== null) {
        place(
          photo,
          photo.clientX - bounds.left - photo.gripX * scale,
          photo.clientY - bounds.top - photo.gripY * scale,
        );
      } else if (photo.moved && Number.isFinite(rx) && Number.isFinite(ry)) {
        place(
          photo,
          photo.minX + rx * (photo.maxX - photo.minX),
          photo.minY + ry * (photo.maxY - photo.minY),
        );
      } else {
        restore(photo);
      }
    }
    stage.classList.add('ready');
  }

  function updateDrift(photo) {
    if (reducedMotion.matches || !photo.card.animate) {
      photo.drift?.cancel();
      photo.drift = null;
      return;
    }
    if (!photo.drift) {
      // Independent translate leaves the entrance, drag position and tilt intact.
      photo.drift = photo.card.animate(
        [{ translate: '0px 0px' }, { translate: '0px -' + photo.lift + 'px' }],
        {
          duration: [2150, 2790, 2420][photo.index % 3],
          easing: 'ease-in-out',
          direction: 'alternate',
          iterations: Infinity,
          delay: (entering ? 1120 : 0) + photo.index * 170,
        },
      );
    }
    if (photo.pointer !== null || photo.flight || !inView || document.hidden) photo.drift.pause();
    else photo.drift.play();
  }

  function stopToss(photo) {
    cancelAnimationFrame(photo.flight);
    photo.flight = 0;
  }

  function recordPosition(photo, time) {
    photo.samples.push({ x: photo.x, y: photo.y, time });
    while (photo.samples.length > 1 && time - photo.samples[0].time > 105) photo.samples.shift();
  }

  function startToss(photo) {
    if (reducedMotion.matches || !inView || document.hidden || photo.samples.length < 2) return;
    const first = photo.samples[0];
    const last = photo.samples[photo.samples.length - 1];
    const elapsed = Math.max(12, last.time - first.time);
    let vx = (last.x - first.x) / elapsed;
    let vy = (last.y - first.y) / elapsed;
    const speed = Math.hypot(vx, vy);
    if (speed < 0.14) return;
    const gain = Math.min(1, 1.65 / speed);
    vx *= gain;
    vy *= gain;
    let previous = performance.now();
    function glide(now) {
      const dt = clamp(now - previous, 0, 48);
      previous = now;
      const damping = Math.exp(-dt / 155);
      const distance = 155 * (1 - damping);
      const nextX = photo.x + vx * distance;
      const nextY = photo.y + vy * distance;
      place(photo, nextX, nextY);
      vx *= damping;
      vy *= damping;
      if (photo.x !== nextX) vx *= -0.25;
      if (photo.y !== nextY) vy *= -0.25;
      if (Math.hypot(vx, vy) > 0.018) {
        photo.flight = requestAnimationFrame(glide);
      } else {
        photo.flight = 0;
        updateDrift(photo);
      }
    }
    photo.flight = requestAnimationFrame(glide);
  }

  function drop(photo) {
    const id = photo.pointer;
    photo.pointer = null;
    photo.card.classList.remove('dragging');
    if (id !== null && photo.card.hasPointerCapture(id)) photo.card.releasePointerCapture(id);
  }

  function syncMotion() {
    for (const photo of photos) {
      if (!inView || document.hidden || reducedMotion.matches) stopToss(photo);
      if (document.hidden && photo.pointer !== null) drop(photo);
      updateDrift(photo);
    }
  }

  for (const photo of photos) {
    const card = photo.card;
    card.style.zIndex = String(photo.index + 1);
    const image = card.querySelector('img');
    if (entering && !image.complete && image.decode) {
      card.classList.add('awaiting-image');
      const showPrint = () => card.classList.remove('awaiting-image');
      const fallback = window.setTimeout(showPrint, 650);
      const onDecoded = () => {
        window.clearTimeout(fallback);
        showPrint();
      };
      image.decode().then(onDecoded, onDecoded);
    }
    const raise = () => {
      card.style.zIndex = String(++z);
    };
    card.addEventListener('focus', raise);
    card.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || photo.pointer !== null) return;
      event.preventDefault();
      stopToss(photo);
      photo.pointer = event.pointerId;
      updateDrift(photo);
      card.focus({ preventScroll: true });
      raise();
      const bounds = stage.getBoundingClientRect();
      photo.clientX = event.clientX;
      photo.clientY = event.clientY;
      photo.gripX = (event.clientX - bounds.left - photo.x) / scale;
      photo.gripY = (event.clientY - bounds.top - photo.y) / scale;
      photo.samples.length = 0;
      recordPosition(photo, event.timeStamp);
      card.setPointerCapture(event.pointerId);
      card.classList.add('dragging');
    });
    function followPointer(event) {
      if (photo.pointer !== event.pointerId) return;
      if (photo.clientX !== event.clientX || photo.clientY !== event.clientY) {
        const bounds = stage.getBoundingClientRect();
        photo.clientX = event.clientX;
        photo.clientY = event.clientY;
        photo.moved = true;
        place(
          photo,
          event.clientX - bounds.left - photo.gripX * scale,
          event.clientY - bounds.top - photo.gripY * scale,
        );
      }
      recordPosition(photo, event.timeStamp);
    }
    card.addEventListener('pointermove', followPointer);
    function endDrag(event) {
      if (photo.pointer !== event.pointerId) return;
      if (event.type === 'pointerup') followPointer(event);
      drop(photo);
      if (event.type === 'pointerup') startToss(photo);
      updateDrift(photo);
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      card.addEventListener(type, endDrag);
    card.addEventListener('keydown', (event) => {
      const distance = event.shiftKey ? 40 : 12;
      const deltas = {
        ArrowLeft: [-distance, 0],
        ArrowRight: [distance, 0],
        ArrowUp: [0, -distance],
        ArrowDown: [0, distance],
      };
      const delta = deltas[event.key];
      if (photo.pointer !== null || (!delta && event.key !== 'Home')) return;
      event.preventDefault();
      stopToss(photo);
      updateDrift(photo);
      if (event.key === 'Home') {
        restore(photo);
        return;
      }
      raise();
      photo.moved = true;
      place(photo, photo.x + delta[0], photo.y + delta[1]);
    });
  }

  layout();
  const observer = new ResizeObserver(layout);
  observer.observe(home);
  observer.observe(stage);
  document.fonts.ready.then(layout);
  syncMotion();
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    });
    visibility.observe(stage);
  }
  reducedMotion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  window.addEventListener('blur', () => {
    for (const photo of photos) {
      if (photo.pointer !== null) {
        drop(photo);
        updateDrift(photo);
      }
    }
  });
}

setupPhotos();
