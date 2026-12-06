'use strict';
// Fit both a scattered pile and a complete Tidy grid. The same paper dimensions are used in both modes.
function playgroundLayout(width, count) {
  const density = Math.sqrt(Math.max(1, count));
  const baseHeight = clamp(width * 0.39, 315, 540);
  const height = Math.round(baseHeight);
  const gapRatio = 0.065;
  const ratio = 1.58;
  const preferred = Math.min(338, width * 0.46) / (1 + 0.15 * (density - 1));
  let best = 0;
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    // Size against the fixed base height so adding a row can never enlarge a thumbnail.
    const fit = Math.min(
      width / (columns + (columns + 1) * gapRatio),
      baseHeight / (rows / ratio + (rows + 1) * gapRatio),
    );
    best = Math.max(best, fit);
  }
  const paperWidth = Math.min(preferred, (best * 0.985) / (1 + 0.012 * (density - 1)));
  const gap = Math.min(12, paperWidth * gapRatio);
  const columns = Math.max(1, Math.min(count, Math.floor((width - gap) / (paperWidth + gap))));
  return { width, height, paperWidth, paperHeight: paperWidth / ratio, gap, columns };
}
function setupPlayground() {
  const section = byId('playground');
  if (!section) return;
  const items = (content.playground?.items || [])
    .filter((item) => item && item.image)
    .map((item) => ({
      ...item,
      thumbnail: item.thumbnail || item.image,
      position: item.position || 'center',
      alt: item.alt || item.title || '',
    }));
  if (!items.length) {
    section.hidden = true;
    return;
  }
  const floor = section.querySelector('.playground-floor'),
    scatter = byId('playground-scatter'),
    tidy = byId('playground-tidy');
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = Matter;
  const engine = Engine.create({
    enableSleeping: true,
    positionIterations: 7,
    velocityIterations: 6,
  });
  engine.gravity.y = 0.76;
  const ROOF = 2,
    PAPER = 1,
    STEP = 1000 / 60;
  const prints = items.map((item, index) => {
    const card = element('button', 'playground-print');
    card.type = 'button';
    card.hidden = true;
    card.dataset.cursor = ui.playgroundCursor;
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-label', [ui.openItem, item.title].filter(Boolean).join(' '));
    card.dataset.index = index;
    const image = picture(item.thumbnail, item.alt);
    image.style.objectPosition = item.position;
    image.loading = 'lazy';
    image.decoding = 'async';
    card.append(image);
    floor.append(card);
    return { index, card, body: null, entered: false, lastDrag: -Infinity, lastTap: null };
  });
  let bounds,
    walls = [],
    lanes = [],
    visible = false,
    started = false,
    mode = 'scatter';
  let frame = 0,
    before = 0,
    accumulator = 0,
    released = 0,
    nextDrop = 0,
    z = 0,
    grip = null,
    tidyTimer;
  const random = (min, max) => min + Math.random() * (max - min);
  function present(print) {
    if (!print.body) return;
    const { position, angle } = print.body;
    print.card.style.transform = `translate3d(${position.x - bounds.paperWidth / 2}px,${position.y - bounds.paperHeight / 2}px,0) rotate(${angle}rad)`;
  }
  function rebuildWalls() {
    for (const body of walls) Composite.remove(engine.world, body);
    const { width: w, height: h, paperHeight } = bounds,
      thick = Math.max(160, paperHeight * 2);
    const wall = (x, y, width, height, category = PAPER) =>
      Bodies.rectangle(x, y, width, height, {
        isStatic: true,
        friction: 0.72,
        restitution: 0.18,
        collisionFilter: { category },
      });
    walls = [
      wall(w / 2, h + thick / 2, w + 2 * thick, thick),
      wall(-thick / 2, h / 2, thick, h + 4 * thick),
      wall(w + thick / 2, h / 2, thick, h + 4 * thick),
      wall(w / 2, -thick / 2, w + 2 * thick, thick, ROOF),
    ];
    Composite.add(engine.world, walls);
    const laneCount = Math.max(
      1,
      Math.min(prints.length, Math.floor(w / (bounds.paperWidth * 0.9))),
    );
    lanes = Array.from({ length: laneCount }, (_, i) =>
      laneCount === 1 ? 0.5 : i / (laneCount - 1),
    );
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }
  }
  function createBody(print, x, y, angle, entering) {
    const body = Bodies.rectangle(x, y, bounds.paperWidth, bounds.paperHeight, {
      angle,
      density: 0.00075,
      friction: 0.65,
      frictionStatic: 0.85,
      frictionAir: 0.017,
      restitution: 0.17,
      slop: 0.055,
      sleepThreshold: 38,
      collisionFilter: { category: PAPER, mask: entering ? PAPER : PAPER | ROOF },
    });
    Composite.add(engine.world, body);
    print.body = body;
    print.entered = !entering;
    print.card.hidden = false;
    print.card.style.zIndex = ++z;
    present(print);
    return body;
  }
  function dropNext() {
    const print = prints[released],
      { width, paperWidth, paperHeight } = bounds;
    const edge = paperWidth * 0.55 + 2;
    const t = clamp(lanes[released % lanes.length] + random(-0.04, 0.04), 0, 1);
    const x = edge + t * (width - 2 * edge);
    const body = createBody(print, x, -paperHeight * 0.57, random(-0.13, 0.13), true);
    Body.setVelocity(body, { x: random(-0.7, 0.7), y: random(0.45, 1) });
    Body.setAngularVelocity(body, random(-0.005, 0.005));
    released++;
    nextDrop = engine.timing.timestamp + clamp(1000 / Math.sqrt(prints.length), 85, 310);
  }
  // Rotated bounds include all four corners. The ceiling activates after a newly dropped print enters.
  function contain(print) {
    const body = print.body;
    if (!body || body.isStatic) return;
    const cosine = Math.abs(Math.cos(body.angle)),
      sine = Math.abs(Math.sin(body.angle));
    const rx = (bounds.paperWidth * cosine + bounds.paperHeight * sine) / 2;
    const ry = (bounds.paperWidth * sine + bounds.paperHeight * cosine) / 2;
    if (!print.entered && body.position.y >= ry + 0.5) {
      print.entered = true;
      body.collisionFilter.mask = PAPER | ROOF;
    }
    const x = clamp(body.position.x, rx, bounds.width - rx);
    const y = clamp(body.position.y, print.entered ? ry : -bounds.paperHeight, bounds.height - ry);
    // Matter handles normal contact impulses. Only recover a body that traveled beyond a wall.
    if (Math.abs(x - body.position.x) > 0.8 || Math.abs(y - body.position.y) > 0.8) {
      const vx = body.velocity.x,
        vy = body.velocity.y;
      Body.setVelocity(body, {
        x: x !== body.position.x ? -vx * 0.17 : vx,
        y: y !== body.position.y ? -vy * 0.17 : vy,
      });
      Body.setPosition(body, { x, y });
    }
  }
  function runnable() {
    return (
      visible &&
      started &&
      !document.hidden &&
      !byId('lightbox').open &&
      !reducedMotion.matches &&
      mode !== 'tidy'
    );
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    before = 0;
    accumulator = 0;
  }
  function wake() {
    if (!frame && runnable()) {
      before = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function tick(now) {
    frame = 0;
    if (!runnable()) return;
    accumulator += Math.min(4 * STEP, now - before);
    before = now;
    while (accumulator >= STEP) {
      if (released < prints.length && engine.timing.timestamp >= nextDrop) dropNext();
      Engine.update(engine, STEP);
      for (const print of prints) if (print.body && !print.body.isSleeping) contain(print);
      accumulator -= STEP;
    }
    for (const print of prints) if (print.body) present(print);
    if (
      released < prints.length ||
      grip ||
      prints.some((p) => p.body && !p.body.isSleeping && !p.body.isStatic)
    )
      frame = requestAnimationFrame(tick);
  }
  function buttons() {
    scatter.setAttribute('aria-pressed', String(mode === 'scatter'));
    tidy.setAttribute('aria-pressed', String(mode === 'tidy'));
  }
  function gridPosition(index) {
    const { columns, gap, paperWidth, paperHeight, width, height } = bounds;
    const row = Math.floor(index / columns),
      countInRow = Math.min(columns, prints.length - row * columns);
    const rows = Math.ceil(prints.length / columns);
    return {
      x: width / 2 + ((index % columns) - (countInRow - 1) / 2) * (paperWidth + gap),
      y: height / 2 + (row - (rows - 1) / 2) * (paperHeight + gap),
    };
  }
  function endGrip() {
    if (!grip) return;
    const old = grip;
    grip = null;
    if (old.constraint) Composite.remove(engine.world, old.constraint);
    old.print.card.classList.remove('is-held');
    if (old.print.card.hasPointerCapture(old.id)) old.print.card.releasePointerCapture(old.id);
  }
  function arrangeGrid(animate = false) {
    endGrip();
    pause();
    mode = 'tidy';
    started = true;
    released = prints.length;
    buttons();
    clearTimeout(tidyTimer);
    floor.classList.toggle('arranging', animate && !reducedMotion.matches);
    for (const print of prints) {
      const target = gridPosition(print.index);
      const body = print.body || createBody(print, target.x, target.y, 0, false);
      Body.setStatic(body, false);
      Body.setAngle(body, 0);
      Body.setPosition(body, target);
      Body.setVelocity(body, { x: 0, y: 0 });
      Body.setAngularVelocity(body, 0);
      Body.setStatic(body, true);
      print.entered = true;
      body.collisionFilter.mask = PAPER | ROOF;
      present(print);
    }
    tidyTimer = setTimeout(() => floor.classList.remove('arranging'), 460);
  }
  function rain() {
    if (reducedMotion.matches) {
      arrangeGrid();
      return;
    }
    endGrip();
    pause();
    floor.classList.remove('arranging');
    mode = 'scatter';
    started = true;
    buttons();
    for (const print of prints) {
      if (print.body) Composite.remove(engine.world, print.body);
      print.body = null;
      print.card.hidden = true;
      print.lastTap = null;
    }
    Engine.clear(engine);
    released = 0;
    nextDrop = engine.timing.timestamp;
    rebuildWalls();
    wake();
  }
  function resize() {
    const width = floor.clientWidth;
    if (!width || width === bounds?.width) return;
    endGrip();
    const old = bounds;
    bounds = playgroundLayout(width, prints.length);
    floor.style.setProperty('--board-height', bounds.height + 'px');
    floor.style.setProperty('--print-width', bounds.paperWidth + 'px');
    floor.style.setProperty('--print-height', bounds.paperHeight + 'px');
    rebuildWalls();
    if (!old) return;
    for (const print of prints) {
      const body = print.body;
      if (!body) continue;
      const pos = {
        x: (body.position.x * width) / old.width,
        y: (body.position.y * bounds.height) / old.height,
      };
      const angle = body.angle;
      Body.setAngle(body, 0);
      Body.scale(body, bounds.paperWidth / old.paperWidth, bounds.paperHeight / old.paperHeight);
      Body.setAngle(body, angle);
      Body.setPosition(body, pos);
      Sleeping.set(body, false);
      contain(print);
      present(print);
    }
    if (mode === 'tidy') arrangeGrid();
    else wake();
  }
  function boardPoint(event) {
    const rect = floor.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function startDragging(point) {
    const { print, start } = grip,
      body = print.body;
    if (mode === 'tidy') {
      clearTimeout(tidyTimer);
      floor.classList.remove('arranging');
      mode = 'manual';
      buttons();
      if (!reducedMotion.matches)
        for (const item of prints)
          if (item.body) {
            Body.setStatic(item.body, false);
            Sleeping.set(item.body, false);
          }
    }
    print.card.classList.add('is-held');
    grip.dragged = true;
    grip.offset = { x: start.x - body.position.x, y: start.y - body.position.y };
    if (!reducedMotion.matches) {
      Sleeping.set(body, false);
      grip.constraint = Constraint.create({
        pointA: point,
        bodyB: body,
        pointB: { ...grip.offset },
        length: 0,
        stiffness: 0.26,
        damping: 0.22,
        angularStiffness: 0.63,
      });
      Composite.add(engine.world, grip.constraint);
      wake();
    }
  }
  function follow(event) {
    if (!grip || event.pointerId !== grip.id) return;
    const point = boardPoint(event),
      { print, start } = grip;
    if (!grip.dragged && Math.hypot(point.x - start.x, point.y - start.y) > 5) startDragging(point);
    if (grip.dragged) {
      if (grip.constraint) {
        grip.constraint.pointA.x = clamp(point.x, 0, bounds.width);
        grip.constraint.pointA.y = clamp(point.y, 0, bounds.height);
        Sleeping.set(print.body, false);
        wake();
      } else {
        Body.setPosition(print.body, {
          x: clamp(
            point.x - grip.offset.x,
            bounds.paperWidth / 2,
            bounds.width - bounds.paperWidth / 2,
          ),
          y: clamp(
            point.y - grip.offset.y,
            bounds.paperHeight / 2,
            bounds.height - bounds.paperHeight / 2,
          ),
        });
        present(print);
      }
    }
    grip.samples.push({ ...point, time: event.timeStamp });
    grip.samples = grip.samples.filter((s) => event.timeStamp - s.time <= 115);
  }
  function finish(event) {
    if (!grip || grip.id !== event.pointerId) return;
    if (event.type === 'pointerup') follow(event);
    const { print, dragged, samples, start } = grip;
    endGrip();
    if (dragged) {
      print.lastDrag = performance.now();
      print.lastTap = null;
      if (!reducedMotion.matches && event.type === 'pointerup' && samples.length > 1) {
        const first = samples[0],
          last = samples[samples.length - 1],
          dt = Math.max(14, last.time - first.time);
        const vx = ((last.x - first.x) * STEP) / dt,
          vy = ((last.y - first.y) * STEP) / dt;
        const factor = Math.min(1, 19 / (Math.hypot(vx, vy) || 1));
        Body.setVelocity(print.body, { x: vx * factor, y: vy * factor });
        Body.setAngularVelocity(print.body, clamp(print.body.angularVelocity, -0.075, 0.075));
        Sleeping.set(print.body, false);
        wake();
      }
    } else if (event.type === 'pointerup' && event.pointerType !== 'mouse') {
      const now = performance.now(),
        prior = print.lastTap;
      if (
        prior &&
        now - prior.time < 420 &&
        Math.hypot(start.x - prior.x, start.y - prior.y) < 28
      ) {
        print.lastTap = null;
        open(print);
      } else print.lastTap = { ...start, time: now };
    }
  }
  function open(print) {
    imageViewer.open(items, print.index, print.card, content.playground.label);
  }
  for (const print of prints) {
    const card = print.card;
    card.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || !event.isPrimary || grip || !print.body) return;
      const point = boardPoint(event);
      grip = {
        id: event.pointerId,
        print,
        start: point,
        dragged: false,
        constraint: null,
        samples: [{ ...point, time: event.timeStamp }],
      };
      card.style.zIndex = ++z;
      card.focus({ preventScroll: true });
      card.setPointerCapture(event.pointerId);
    });
    card.addEventListener('pointermove', follow);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      card.addEventListener(type, finish);
    card.addEventListener('dblclick', () => {
      if (performance.now() - print.lastDrag > 340) open(print);
    });
    card.addEventListener('click', (event) => {
      if (event.detail === 0) open(print);
    });
  }
  scatter.addEventListener('click', () => {
    rain();
    byId('playground-status').textContent = reducedMotion.matches ? ui.arranged : ui.scattered;
  });
  tidy.addEventListener('click', () => {
    arrangeGrid(true);
    byId('playground-status').textContent = ui.arranged;
  });
  resize();
  new ResizeObserver(resize).observe(floor);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      endGrip();
      pause();
      return;
    }
    if (!started) {
      started = true;
      if (reducedMotion.matches) arrangeGrid();
    }
    wake();
  }).observe(floor);
  function visibilityChange() {
    if (document.hidden || byId('lightbox').open) {
      endGrip();
      pause();
    } else wake();
  }
  document.addEventListener('visibilitychange', visibilityChange);
  document.addEventListener('portfolio:viewer', visibilityChange);
  window.addEventListener('blur', endGrip);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && started) arrangeGrid();
    else wake();
  });
}
