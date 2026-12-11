'use strict';
(() => {
  const credits = document.querySelector('#contact .signature');
  if (!credits) return;

  const game = document.createElement('section');
  game.className = 'footer-runner';
  game.setAttribute('aria-label', 'Help me to dodge the tools');
  game.setAttribute('data-native-cursor', '');
  game.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <button class="runner-input" type="button" disabled>
      <span class="runner-prompt" aria-hidden="true">
        <strong></strong><small></small>
      </span>
    </button>
    <div class="runner-hud">
      <span>SCORE<b>00000</b></span>
      <span>BEST<b>00000</b></span>
    </div>`;

  const canvas = game.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = game.querySelector('button');
  const prompt = game.querySelector('.runner-prompt');
  const [title, hint] = prompt.children;
  const [scoreLabel, bestLabel] = game.querySelectorAll('.runner-hud b');
  credits.before(game);

  const ruler = document.getElementById('depth');
  if (ruler) {
    let rulerFrame = 0;
    const updateRuler = () => {
      rulerFrame = 0;
      const region = game.getBoundingClientRect();
      const indicator = ruler.getBoundingClientRect();
      ruler.classList.toggle('depth-over-game',
        region.top < indicator.bottom && region.bottom > indicator.top &&
        region.left < indicator.right && region.right > indicator.left);
    };
    const queueRuler = () => {
      if (!rulerFrame) rulerFrame = requestAnimationFrame(updateRuler);
    };
    window.addEventListener('scroll', queueRuler, { passive: true });
    window.addEventListener('resize', queueRuler);
    new ResizeObserver(queueRuler).observe(document.body);
    updateRuler();
  }

  // Sprite rectangles are x, y, width and height on the supplied sheets.
  const poses = [[222, 44, 240, 616], [788, 72, 405, 579], [1500, 14, 389, 506]];
  const runCycle = [[47, 20, 228, 267], [347, 20, 228, 267],
    [48, 334, 228, 267], [347, 335, 228, 267]];
  const tools = [
    [43, 87, 117, 156],   // Figma
    [201, 87, 102, 153],  // Framer
    [616, 87, 137, 137],  // Photoshop
    [472, 85, 137, 139],  // Claude
    [322, 87, 138, 143],  // ChatGPT
    [623, 285, 130, 127], // Illustrator
    [165, 278, 142, 144], // VS Code
  ];
  const groups = [[0], [1], [2], [3, 4], [5], [6]];
  const clouds = [[24, 45, 532, 292], [624, 103, 454, 181],
    [1087, 440, 438, 210], [1096, 77, 420, 250]];
  const sun = [104, 92, 1046, 1072];
  const hillLayers = [
    {
      color: '#ebeaff', step: 14, speed: 0.13,
      heights: [8, 8, 17, 28, 42, 54, 66, 66, 54, 42, 33, 20, 11, 8,
        16, 23, 34, 45, 45, 34, 26, 15, 8],
    },
    {
      color: '#dfdef8', step: 12, speed: 0.32,
      heights: [5, 12, 12, 22, 32, 39, 39, 31, 20, 12, 5, 5,
        8, 16, 26, 31, 26, 16, 8, 5],
    },
  ];
  const previewX = [0.22, 0.385, 0.52, 0.665, 0.807, 0.928];
  const screens = {
    ready: ['HELP ME TO DODGE THE TOOLS', 'SPACE / TAP TO JUMP', 'Start Dodge the Tools'],
    running: ['', '', 'Jump'],
    hit: ['', '', 'Hit an obstacle'],
    paused: ['PAUSED', 'SPACE / TAP TO RESUME', 'Resume Dodge the Tools'],
    over: ['GAME OVER', 'SPACE / TAP TO RETRY', 'Game over. Retry Dodge the Tools'],
  };

  const jumpSpeed = 520;
  const gravity = 1230;
  const hitDuration = 0.56;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sparks = [[-1, -0.45], [-0.52, -1], [0.16, -1.1],
    [0.78, -0.77], [1.05, -0.12], [0.66, 0.54], [-0.53, 0.5]];
  const bestKey = 'suraj-dodge-tools-best';
  const obstacles = [];
  let art, loading = false, spaceInView = false;
  let width, height, playerX, playerHeight, toolHeight, speed, sky;
  let state, distance = 0, lift = 0, velocity = 0;
  let nextX = 0, groupIndex = 0, frame = 0, last = 0, best = 0;
  let hit = null;

  try {
    const saved = Number(localStorage.getItem(bestKey));
    if (Number.isSafeInteger(saved) && saved >= 0) best = saved;
  } catch {}

  function setState(next) {
    state = next;
    game.dataset.state = next;
    const [heading, help, action] = screens[next];
    prompt.hidden = next === 'running' || next === 'hit';
    title.textContent = heading;
    hint.textContent = help;
    button.setAttribute('aria-label', action);
  }

  function stamp(sheet, crop, x, bottom, h) {
    const w = h * crop[2] / crop[3];
    ctx.drawImage(sheet, ...crop, Math.round(x - w / 2),
      Math.round(bottom - h), Math.round(w), Math.round(h));
  }

  function drawTools(group, x, ground) {
    group.forEach((tool, i) =>
      stamp(art[1], tools[tool], x, ground - i * (toolHeight + 4), toolHeight));
  }

  function drawHills(ground) {
    const scale = Math.min(1, height / 350);
    for (const layer of hillLayers) {
      const period = layer.heights.length * layer.step;
      const offset = Math.floor(distance * layer.speed) % period;
      ctx.fillStyle = layer.color;
      for (let tile = -offset; tile < width; tile += period) {
        layer.heights.forEach((stepHeight, i) => {
          const h = Math.round(stepHeight * scale);
          ctx.fillRect(tile + i * layer.step, ground - h, layer.step, h);
        });
      }
    }
  }

  function drawHit(ground) {
    const progress = Math.min(1, hit.elapsed / 0.2);
    const recoil = 1 - (1 - progress) ** 3;
    const settle = Math.max(0, (hit.elapsed - 0.2) / (hitDuration - 0.2));
    const h = playerHeight * (0.84 - 0.09 * settle);
    const x = Math.max(h * 0.58, playerX - 15 * recoil);
    const hop = 10 * Math.sin(Math.PI * progress);

    ctx.save();
    if (reduceMotion.matches) {
      stamp(art[0], poses[2], playerX, ground, playerHeight * 0.75);
    } else {
      ctx.translate(x, ground - h / 2 - hop - hit.lift * (1 - progress) - 3 * recoil);
      ctx.rotate(-0.38 * recoil + 0.18 * settle);
      stamp(art[0], poses[2], 0, h / 2, h);
    }
    ctx.restore();

    const scatter = hit.elapsed / 0.38;
    if (scatter >= 1 || reduceMotion.matches) return;
    ctx.save();
    ctx.globalAlpha = 1 - scatter;
    const radius = 6 + 28 * scatter;
    sparks.forEach(([dx, dy], i) => {
      const size = i % 2 ? 3 : 4;
      ctx.fillStyle = i % 2 ? '#ffbd42' : '#f36b55';
      ctx.fillRect(Math.round(hit.x + dx * radius),
        Math.round(ground - hit.height + dy * radius + 6 * scatter), size, size);
    });
    ctx.restore();
  }

  function draw() {
    if (!width || !height) return;
    const ground = height - 16;
    const preview = state === 'ready';
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    drawHills(ground);
    if (art) {
      ctx.globalAlpha = 0.8;
      const compact = width <= 640;
      stamp(art[3], sun, width * (compact ? 0.58 : 0.69),
        height * (compact ? 0.52 : 0.45), Math.min(59, width * 0.11));
      ctx.globalAlpha = 0.57;
      const span = width + 96;
      clouds.forEach((cloud, i) => {
        const offset = distance * (0.12 + i * 0.02) % span;
        const x = ((width * (0.18 + i * 0.2) + 48 - offset + span) % span) - 48;
        stamp(art[2], cloud, x, height * (i % 2 ? 0.52 : 0.44), i === 1 ? 25 : 34);
      });
      ctx.globalAlpha = 1;
      if (preview) {
        groups.forEach((group, i) => drawTools(group, width * previewX[i], ground));
      } else {
        obstacles.forEach(({ x, group }) => drawTools(group, x - distance, ground));
      }
      const pose = preview ? 0 : lift > 0 ? 2 : 1;
      const h = playerHeight * poses[pose][3] / poses[0][3];
      if (hit) {
        drawHit(ground);
      } else if (pose === 1 && art[4]) {
        const stride = runCycle[Math.floor(distance / 25) % runCycle.length];
        stamp(art[4], stride, playerX, ground, h);
      } else {
        stamp(art[0], poses[pose], playerX, ground - (preview ? 0 : lift), h);
      }
    }

    ctx.fillStyle = '#f2f0fb';
    ctx.fillRect(0, ground, width, 16);
    ctx.fillStyle = '#afb5cd';
    ctx.fillRect(0, ground, width, 1);
    ctx.fillStyle = '#a4adc7';
    for (let x = -(distance % 144); x < width; x += 144) {
      ctx.fillRect(x + 6, ground + 6, 8, 1);
      ctx.fillRect(x + 45, ground + 10, 4, 1);
      ctx.fillRect(x + 92, ground + 7, 11, 1);
    }

    const score = Math.floor(distance / 24);
    const labels = [scoreLabel, bestLabel];
    [score, Math.max(score, best)].forEach((points, i) => {
      const value = String(points).padStart(5, '0');
      if (labels[i].textContent !== value) labels[i].textContent = value;
    });
  }

  function resize() {
    width = game.clientWidth;
    height = game.clientHeight;
    playerX = Math.max(29, width * 0.089);
    playerHeight = Math.min(86, 53 + width * 0.023);
    toolHeight = Math.min(36, 23 + width * 0.015);
    speed = Math.min(285, 185 + width * 0.1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#f3f3ff');
    sky.addColorStop(0.6, '#fcfaff');
    sky.addColorStop(1, '#fff6f1');
    draw();
  }

  function saveBest() {
    const score = Math.floor(distance / 24);
    if (score <= best) return;
    best = score;
    try { localStorage.setItem(bestKey, String(best)); } catch {}
  }

  function advance(dt) {
    distance += speed * dt;
    if (lift || velocity) {
      lift = Math.max(0, lift + velocity * dt - gravity * dt * dt / 2);
      velocity = lift > 0 ? velocity - gravity * dt : 0;
    }
    while (nextX < distance + width + 48) {
      obstacles.push({ x: nextX, group: groups[groupIndex] });
      groupIndex = (groupIndex + 1) % groups.length;
      nextX += speed * (1.12 + Math.random() * 0.35);
    }
    while (obstacles[0]?.x < distance - 48) obstacles.shift();
    for (const { x, group } of obstacles) {
      const hitWidth = toolHeight * 0.38 + playerHeight * 0.13;
      const hitHeight = group.length * (toolHeight + 4) - 9;
      if (Math.abs(x - distance - playerX) < hitWidth && lift < hitHeight) {
        saveBest();
        hit = {
          elapsed: 0,
          x: (x - distance + playerX) / 2,
          height: Math.min(hitHeight, lift + 15),
          lift,
        };
        setState('hit');
        break;
      }
    }
  }

  function tick(now) {
    let elapsed = Math.max(0, Math.min((now - last) / 1000, 0.2));
    last = now;
    while (elapsed > 0 && state === 'running') {
      const step = Math.min(elapsed, 1 / 60);
      advance(step);
      elapsed -= step;
    }
    if (state === 'hit') {
      hit.elapsed = Math.min(hitDuration, hit.elapsed + elapsed);
      if (hit.elapsed >= hitDuration) setState('over');
    }
    draw();
    if (state === 'running' || state === 'hit') frame = requestAnimationFrame(tick);
  }

  function playOrJump() {
    if (!art || state === 'hit') return;
    if (state === 'running') {
      if (!lift && !velocity) velocity = jumpSpeed;
      return;
    }
    if (state !== 'paused') {
      distance = lift = groupIndex = 0;
      velocity = jumpSpeed;
      hit = null;
      obstacles.length = 0;
      nextX = playerX + speed * 1.45;
    }
    setState('running');
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (state !== 'running' && state !== 'hit') return;
    cancelAnimationFrame(frame);
    if (state === 'hit') {
      hit.elapsed = hitDuration;
      setState('over');
    } else {
      saveBest();
      setState('paused');
    }
    draw();
  }

  function loadImage(name) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = 'assets/images/footer-game-' + name + '.webp';
    });
  }

  button.addEventListener('click', playOrJump);
  document.addEventListener('keydown', (event) => {
    const focused = document.activeElement === button;
    if (event.key === 'Escape' && focused) pause();
    if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!art || (!focused && !(spaceInView && event.target === document.body))) return;
    event.preventDefault();
    if (event.repeat) return;
    if (!focused) button.focus({ preventScroll: true });
    playOrJump();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  new IntersectionObserver(([entry]) => {
    spaceInView = entry.intersectionRatio >= 0.5;
    if (!entry.isIntersecting) {
      pause();
      return;
    }
    if (loading) return;
    loading = true;
    const images = ['runner', 'tools', 'clouds', 'sun'].map(loadImage);
    images.push(loadImage('run-cycle').catch(() => null));
    Promise.all(images)
      .then((images) => {
        art = images;
        button.disabled = false;
        draw();
      })
      .catch(() => {
        title.textContent = 'GAME IMAGES MISSING';
        hint.textContent = 'CHECK THE GAME IMAGE FILES';
      });
  }, { threshold: [0, 0.5] }).observe(game);
  setState('ready');
  new ResizeObserver(resize).observe(game);
  resize();
})();
