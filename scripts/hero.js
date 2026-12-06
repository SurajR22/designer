'use strict';
function setupPhotos() {
  const stage = document.querySelector('.photo-stage'),
    zone = document.querySelector('.photo-zone');
  if (!stage || !zone) return;
  const cards = [...stage.querySelectorAll('.polaroid')].map((card, i) => ({
    card,
    index: i,
    restZ: [1, 3, 2][i] || i + 1,
    home: { x: 0, y: 0, a: Number(card.dataset.tilt) || 0 },
    x: 0,
    y: 0,
    a: 0,
    pointer: null,
    samples: [],
    flight: 0,
    timer: 0,
    ready: false,
  }));
  if (!cards.length) return;
  const actor = stage.querySelector('.figma-actor');
  let width = 0,
    height = 0,
    paper = 0,
    paperHeight = 0,
    geometry = '',
    z = cards.length + 1,
    inView = true;
  let sequence = 0,
    acting = false,
    first = true;
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const progress = (ms, start, end) => smooth((ms - start) / (end - start));
  function pose(p) {
    return { x: p.x, y: p.y, a: p.a };
  }
  function between(from, to, t) {
    return { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), a: mix(from.a, to.a, t) };
  }
  function position(p, v) {
    const angle = (v.a * Math.PI) / 180,
      c = Math.abs(Math.cos(angle)),
      s = Math.abs(Math.sin(angle));
    const rx = (paper * c + paperHeight * s) / 2 + 4,
      ry = (paper * s + paperHeight * c) / 2 + 4;
    p.x = clamp(v.x, rx, width - rx);
    p.y = clamp(v.y, ry, height - ry);
    p.a = v.a;
    p.card.style.transform = `translate3d(${p.x - paper / 2}px,${p.y - paperHeight / 2}px,0) rotate(${p.a}deg)`;
  }
  function grip(p) {
    return { x: p.x + paper * 0.16, y: p.y + paperHeight * 0.13 };
  }
  function actorAt(x, y, opacity = 1) {
    actor.style.transform = `translate3d(${x}px,${y}px,0)`;
    actor.style.opacity = opacity;
  }
  function moveActor(from, to, t, opacity = 1) {
    actorAt(mix(from.x, to.x, t), mix(from.y, to.y, t), opacity);
  }
  function select(p, on) {
    p.card.classList.toggle('actor-selected', on);
  }
  function stopActor() {
    cancelAnimationFrame(sequence);
    sequence = 0;
    acting = false;
    actor.style.opacity = 0;
    cards.forEach((p) => select(p, false));
  }
  function animate(duration, step, done) {
    acting = true;
    const begin = performance.now();
    function frame(now) {
      const ms = Math.min(duration, now - begin);
      step(ms);
      if (ms < duration) sequence = requestAnimationFrame(frame);
      else {
        stopActor();
        done?.();
      }
    }
    sequence = requestAnimationFrame(frame);
  }
  function still(p) {
    cancelAnimationFrame(p.flight);
    p.flight = 0;
  }
  function settled(p) {
    return Math.hypot(p.x - p.home.x, p.y - p.home.y) < 0.8 && Math.abs(p.a - p.home.a) < 0.15;
  }
  function schedule(p, delay = 760) {
    clearTimeout(p.timer);
    p.ready = false;
    if (p.pointer !== null || settled(p)) return;
    p.timer = setTimeout(() => {
      p.ready = true;
      drain();
    }, delay);
  }
  function drain() {
    if (acting || cards.some((p) => p.pointer !== null)) return;
    const p = cards.find((x) => x.ready);
    if (!p) return;
    p.ready = false;
    still(p);
    if (!inView || document.hidden || reducedMotion.matches || settled(p)) {
      position(p, p.home);
      drain();
      return;
    }
    const from = pose(p),
      start = grip(p),
      outside = { x: width + 12, y: clamp(start.y - 30, 5, height - 20) };
    animate(
      865,
      (ms) => {
        if (ms < 205) {
          moveActor(outside, start, progress(ms, 0, 205), clamp(ms / 70, 0, 1));
          return;
        }
        position(p, between(from, p.home, progress(ms, 205, 705)));
        select(p, ms < 705);
        const point = grip(p);
        if (ms < 705) actorAt(point.x, point.y);
        else
          moveActor(
            point,
            { x: width + 18, y: point.y - 24 },
            progress(ms, 705, 865),
            1 - progress(ms, 740, 865),
          );
      },
      () => {
        position(p, p.home);
        p.card.style.zIndex = p.restZ;
        drain();
      },
    );
  }
  function entrance() {
    const chosen = cards[Math.floor(Math.random() * cards.length)];
    const others = cards.filter((p) => p !== chosen);
    const entry = {
      x: chosen.home.x - paper * 0.17,
      y: chosen.home.y + paper * 0.16,
      a: chosen.home.a - 7,
    };
    position(chosen, entry);
    const start = pose(chosen),
      target = grip(chosen),
      outside = { x: width + 24, y: target.y - paper * 0.3 };
    for (const p of others) position(p, { x: p.home.x, y: p.home.y + 4, a: p.home.a + 0.8 });
    animate(
      2200,
      (ms) => {
        if (ms < 430)
          for (const p of others) {
            const t = progress(ms, 70, 400);
            position(p, { x: p.home.x, y: p.home.y + (1 - t) * 4, a: p.home.a + (1 - t) * 0.8 });
          }
        if (ms < 370) return;
        if (ms < 720) {
          moveActor(outside, target, progress(ms, 370, 720), progress(ms, 370, 485));
          return;
        }
        if (ms < 1320) {
          position(chosen, between(start, chosen.home, progress(ms, 720, 1320)));
          select(chosen, true);
          const point = grip(chosen);
          actorAt(point.x, point.y);
          return;
        }
        select(chosen, false);
        position(chosen, chosen.home);
        const adjust = others.slice(0, 2),
          slot = 330;
        if (ms < 1320 + adjust.length * slot) {
          const k = Math.floor((ms - 1320) / slot),
            time = (ms - 1320) % slot,
            p = adjust[k];
          if (k > 0) {
            position(adjust[k - 1], adjust[k - 1].home);
            select(adjust[k - 1], false);
          }
          const previous = grip(k ? adjust[k - 1] : chosen),
            rest = grip(p);
          if (time < 140) {
            moveActor(previous, rest, progress(time, 0, 140));
            return;
          }
          const nudge = Math.sin(Math.PI * clamp((time - 140) / 190, 0, 1));
          position(p, {
            x: p.home.x + (k ? -4 : 4) * nudge,
            y: p.home.y - 2 * nudge,
            a: p.home.a + 1.25 * nudge,
          });
          select(p, true);
          const point = grip(p);
          actorAt(point.x, point.y);
          return;
        }
        const last = adjust.at(-1) || chosen;
        position(last, last.home);
        select(last, false);
        const point = grip(last),
          begin = 1320 + adjust.length * slot;
        moveActor(
          point,
          { x: width + 25, y: point.y - 22 },
          progress(ms, begin, 2200),
          1 - progress(ms, begin + 45, 2200),
        );
      },
      () => cards.forEach((p) => position(p, p.home)),
    );
  }
  function layout() {
    const r = stage.getBoundingClientRect(),
      h = zone.getBoundingClientRect();
    if (!r.width || !h.width) return;
    const key = [r.width, r.height, h.width, h.height, h.left - r.left, h.top - r.top]
      .map(Math.round)
      .join(',');
    if (key === geometry) return;
    geometry = key;
    stopActor();
    width = r.width;
    height = r.height;
    const compact = matchMedia('(max-width: 760px)').matches;
    paper = Math.min(
      h.width * (cards.length === 1 ? 0.55 : 0.415),
      h.height * (compact ? 0.53 : 0.448),
    );
    if (cards.length > 3) paper *= Math.min(1, Math.sqrt(3 / cards.length));
    paperHeight = paper * 1.075;
    stage.style.setProperty('--paper-w', paper + 'px');
    stage.style.setProperty('--paper-h', paperHeight + 'px');
    const base = compact
      ? [
          [0.28, 0.34],
          [0.72, 0.34],
          [0.5, 0.7],
        ]
      : [
          [0.285, 0.355],
          [0.7, 0.35],
          [0.51, 0.707],
        ];
    cards.forEach((p, i) => {
      still(p);
      clearTimeout(p.timer);
      p.ready = false;
      let at =
        cards.length === 1
          ? [0.51, 0.51]
          : cards.length === 2
            ? [
                [0.32, 0.45],
                [0.69, 0.54],
              ][i]
            : base[i];
      if (!at) {
        const a = (i - 3) * 2.4;
        at = [0.5 + 0.28 * Math.cos(a), 0.51 + 0.25 * Math.sin(a)];
      }
      p.home.x = h.left - r.left + h.width * at[0];
      p.home.y = h.top - r.top + h.height * at[1];
      position(p, p.home);
      p.home.x = p.x;
      p.home.y = p.y;
      p.card.style.zIndex = p.restZ;
    });
    stage.classList.add('ready');
    if (first) {
      first = false;
      if (
        !reducedMotion.matches &&
        inView &&
        !document.hidden &&
        !location.hash &&
        scrollY < 40 &&
        performance.getEntriesByType('navigation')[0]?.type !== 'back_forward'
      )
        entrance();
    }
  }
  function record(p, t) {
    p.samples.push({ x: p.x, y: p.y, t });
    p.samples = p.samples.filter((s) => t - s.t <= 110);
  }
  function toss(p) {
    if (reducedMotion.matches || p.samples.length < 2) return;
    const a = p.samples[0],
      b = p.samples.at(-1),
      dt = Math.max(12, b.t - a.t);
    let vx = (b.x - a.x) / dt,
      vy = (b.y - a.y) / dt,
      previous = performance.now();
    const ratio = Math.min(1, 1.7 / (Math.hypot(vx, vy) || 1));
    vx *= ratio;
    vy *= ratio;
    function fly(now) {
      const dt = clamp(now - previous, 0, 40);
      previous = now;
      const drag = Math.exp(-dt / 155),
        x = p.x + vx * 155 * (1 - drag),
        y = p.y + vy * 155 * (1 - drag);
      position(p, { x, y, a: p.a });
      vx *= drag * (Math.abs(x - p.x) > 0.1 ? -0.26 : 1);
      vy *= drag * (Math.abs(y - p.y) > 0.1 ? -0.26 : 1);
      if (Math.hypot(vx, vy) > 0.016) p.flight = requestAnimationFrame(fly);
      else p.flight = 0;
    }
    p.flight = requestAnimationFrame(fly);
  }
  function interrupt(p) {
    stopActor();
    still(p);
    clearTimeout(p.timer);
    p.ready = false;
    for (const other of cards) if (other !== p && other.pointer === null) schedule(other);
  }
  for (const p of cards) {
    const card = p.card;
    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || p.pointer !== null) return;
      interrupt(p);
      p.pointer = e.pointerId;
      p.samples = [];
      p.dragged = false;
      p.dx = e.clientX - p.x;
      p.dy = e.clientY - p.y;
      p.oldX = p.x;
      p.oldY = p.y;
      record(p, e.timeStamp);
      card.setPointerCapture(e.pointerId);
      card.focus({ preventScroll: true });
      card.style.zIndex = ++z;
      card.classList.add('dragging');
    });
    function follow(e) {
      if (p.pointer !== e.pointerId) return;
      const x = e.clientX - p.dx,
        y = e.clientY - p.dy;
      p.dragged ||= Math.hypot(x - p.oldX, y - p.oldY) > 2;
      position(p, { x, y, a: p.home.a + clamp((x - p.oldX) * 0.012, -5, 5) });
      record(p, e.timeStamp);
    }
    function release(e) {
      if (p.pointer !== e.pointerId) return;
      if (e.type === 'pointerup') follow(e);
      const id = p.pointer;
      p.pointer = null;
      card.classList.remove('dragging');
      if (card.hasPointerCapture(id)) card.releasePointerCapture(id);
      if (p.dragged && e.type === 'pointerup') toss(p);
      if (!settled(p)) schedule(p);
      else card.style.zIndex = p.index + 1;
      drain();
    }
    card.addEventListener('pointermove', follow);
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      card.addEventListener(ev, release);
    card.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 40 : 12;
      const move = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      }[e.key];
      if (!move && e.key !== 'Home') return;
      e.preventDefault();
      interrupt(p);
      if (e.key === 'Home') position(p, p.home);
      else {
        position(p, { x: p.x + move[0], y: p.y + move[1], a: p.a });
        schedule(p, 950);
      }
    });
  }
  function relax() {
    stopActor();
    cards.forEach((p) => {
      still(p);
      clearTimeout(p.timer);
      p.ready = false;
      const id = p.pointer;
      p.pointer = null;
      p.card.classList.remove('dragging');
      if (id !== null && p.card.hasPointerCapture(id)) p.card.releasePointerCapture(id);
      position(p, p.home);
      p.card.style.zIndex = p.restZ;
    });
  }
  layout();
  const resize = new ResizeObserver(layout);
  resize.observe(stage);
  resize.observe(zone);
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (!inView) relax();
  }).observe(stage);
  window.addEventListener('blur', relax);
  reducedMotion.addEventListener('change', relax);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) relax();
  });
}
