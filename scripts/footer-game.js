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
    </div>
`;

  const canvas = game.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = game.querySelector('.runner-input');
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
  const toolIds = tools.map((_, index) => index);
  const previewGroups = [[0], [1], [2], [3, 4], [5], [6]];
  const clouds = [[24, 45, 532, 292], [624, 103, 454, 181],
    [1087, 440, 438, 210], [1096, 77, 420, 250]];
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
  let nextX = 0, frame = 0, last = 0, best = 0;
  let previousGroup = [], singlesBeforeStack = 0;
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

  function stampSprite(image, x, bottom, h) {
    stamp(image, [0, 0, image.naturalWidth, image.naturalHeight], x, bottom, h);
  }

  function stackInterval() {
    return 2 + Math.floor(Math.random() * 2);
  }

  function nextObstacleGroup() {
    const choices = toolIds.filter((tool) => !previousGroup.includes(tool));
    const firstIndex = Math.floor(Math.random() * choices.length);
    const group = choices.splice(firstIndex, 1);
    if (singlesBeforeStack === 0) {
      group.push(choices[Math.floor(Math.random() * choices.length)]);
      singlesBeforeStack = stackInterval();
    } else {
      singlesBeforeStack -= 1;
    }
    previousGroup = group;
    return group;
  }

  function drawTools(group, x, ground) {
    group.forEach((tool, i) =>
      stamp(art.tools, tools[tool], x, ground - i * (toolHeight + 4), toolHeight));
  }

  function drawSun() {
    const compact = width <= 640;
    const diameter = Math.min(45, Math.max(27, width * 0.085));
    const x = width * 0.69;
    const y = height * (compact ? 0.48 : 0.45) - diameter / 2;
    const glow = diameter * 0.8;
    const halo = ctx.createRadialGradient(x, y, diameter * 0.21, x, y, glow);
    halo.addColorStop(0, 'rgba(255, 196, 83, 0.2)');
    halo.addColorStop(0.55, 'rgba(255, 177, 96, 0.06)');
    halo.addColorStop(1, 'rgba(255, 177, 96, 0)');
    ctx.save();
    ctx.fillStyle = halo;
    ctx.fillRect(x - glow, y - glow, glow * 2, glow * 2);
    ctx.globalAlpha = 0.76;
    stampSprite(art.sun, x, y + diameter / 2, diameter);
    ctx.restore();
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
      stamp(art.runner, poses[2], playerX, ground, playerHeight * 0.75);
    } else {
      ctx.translate(x, ground - h / 2 - hop - hit.lift * (1 - progress) - 3 * recoil);
      ctx.rotate(-0.38 * recoil + 0.18 * settle);
      stamp(art.runner, poses[2], 0, h / 2, h);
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

  const rewardConfig = {
    firstShakeDelay: 3.5,
    shakePoints: 10,
    shakesForBike: 3,
    boostSeconds: 15,
    boostMultiplier: 1.25,
    wheeliePoints: 5,
  };
  const wheelieDuration = 0.5;
  const wheelieWindow = 34;
  const bikeRetryDelay = 3;
  // Rim centers, radii, and foreground frame masks in sprite coordinates.
  const riderWheels = [
    [39, 141, 25, [[51, 112], [60, 115], [50, 131], [68, 136], [72, 156], [39, 145], [35, 139]]],
    [189, 141, 26, [[170, 112], [177, 110], [192, 139], [194, 144], [185, 147], [180, 136]]],
  ];
  const pickupRange = 20;
  const shakeHeight = 39;
  const pointsDuration = 1.05;
  const bikeHud = document.createElement('span');
  bikeHud.className = 'runner-bike-hud';
  bikeHud.hidden = true;
  const bikeLabel = document.createElement('b');
  bikeHud.append(bikeLabel);
  game.querySelector('.runner-hud').append(bikeHud);

  let runTime, bonusPoints, shakes, shakeX, lastShakeX;
  let boostLeft, wheelieLeft, wheelieX, wheelieAfterX;
  let bikeOffer, nextOfferAt;
  let pointsPopup = null;

  function resetRewards() {
    runTime = bonusPoints = shakes = nextOfferAt = 0;
    shakeX = bikeOffer = null;
    stopRide();
    pointsPopup = null;
    lastShakeX = -Infinity;
  }

  function stopRide() {
    boostLeft = wheelieLeft = 0;
    wheelieX = wheelieAfterX = null;
  }

  function awardPoints(points, kind) {
    bonusPoints += points;
    pointsPopup = { points, kind, lift, elapsed: 0 };
  }

  function currentScore() {
    return Math.floor(distance / 24) + bonusPoints;
  }

  function shakeBottom() {
    return Math.max(85, playerHeight + 6);
  }

  function startRide() {
    velocity = lift = 0;
    bikeOffer = null;
    shakes = 0;
    boostLeft = rewardConfig.boostSeconds;
    wheelieAfterX = distance + playerX + speed * 1.5;
    button.focus({ preventScroll: true });
    draw();
  }

  function advanceRewards(dt) {
    runTime += dt;
    if (pointsPopup) {
      pointsPopup.elapsed += dt;
      if (pointsPopup.elapsed >= pointsDuration) pointsPopup = null;
    }

    const runnerX = distance + playerX;
    if (boostLeft > 0) {
      boostLeft = Math.max(0, boostLeft - dt);
      wheelieLeft = Math.max(0, wheelieLeft - dt);
      if (!boostLeft) {
        stopRide();
      } else if (wheelieAfterX !== null) {
        const earliest = Math.max(wheelieAfterX, runnerX + speed * 0.72);
        const gap = obstacles.find(({ x, spacing }) => x + spacing / 2 >= earliest);
        if (gap) {
          wheelieX = gap.x + gap.spacing / 2;
          wheelieAfterX = null;
        }
      } else if (wheelieX !== null && runnerX > wheelieX + wheelieWindow) {
        wheelieX = null;
      }
      return;
    }

    if (shakes >= rewardConfig.shakesForBike) {
      // Keep the bike at a fixed road coordinate and reserve a clear landing zone.
      if (!bikeOffer && runTime >= nextOfferAt) {
        bikeOffer = { x: nextX };
        nextX += speed * 1.6;
      }
      if (bikeOffer) {
        const gap = bikeOffer.x - runnerX;
        const reach = riderWidth() * 0.28;
        const seat = riderWidth() * art.bike.naturalHeight / art.bike.naturalWidth;
        if (Math.abs(gap) <= reach && lift <= seat) {
          startRide();
        } else if (gap < -playerX - riderWidth()) {
          bikeOffer = null;
          nextOfferAt = runTime + bikeRetryDelay;
        }
      }
      return;
    }

    if (shakeX === null) {
      const firstShake = lastShakeX === -Infinity;
      if (firstShake && runTime < rewardConfig.firstShakeDelay) return;
      const lead = width - playerX + 24;
      const earliest = Math.max(runnerX + lead, lastShakeX + speed * 0.8);
      const target = obstacles.find(({ x, group }) =>
        x >= earliest && (firstShake || group.length === 1));
      if (target) shakeX = lastShakeX = target.x;
      return;
    }

    const gap = shakeX - runnerX;
    if (gap < -pickupRange) {
      shakeX = null;
      return;
    }
    if (gap > pickupRange) return;

    const jumpHeight = playerHeight * poses[2][3] / poses[0][3];
    if (lift < toolHeight || lift + jumpHeight < shakeBottom()) return;
    shakes += 1;
    shakeX = null;
    awardPoints(rewardConfig.shakePoints, 'shake');
  }

  function wheelieInReach() {
    return !lift && !velocity && boostLeft > 0 && wheelieX !== null &&
      Math.abs(wheelieX - distance - playerX) <= wheelieWindow;
  }

  function drawRewards(ground) {
    if (shakeX !== null) {
      const x = Math.round(shakeX - distance);
      const bob = reduceMotion.matches ? 0 : Math.round(Math.sin(distance / 25) * 3);
      const bottom = ground - shakeBottom() + bob;
      stampSprite(art.shake, x, bottom, shakeHeight);
      ctx.fillStyle = '#ffbc42';
      ctx.fillRect(x - 15, bottom - 28, 3, 3);
      ctx.fillRect(x + 13, bottom - 17, 3, 3);
    }

    if (wheelieX === null) return;
    const x = Math.round(wheelieX - distance);
    if (x < -48 || x > width + 48) return;
    ctx.save();
    const inReach = wheelieInReach();
    ctx.fillStyle = inReach ? '#217351' : '#5752ba';
    ctx.fillRect(x - 3, ground - 17, 6, 13);
    ctx.fillRect(x - 7, ground - 19, 14, 4);
    ctx.fillRect(x - 5, ground - 22, 10, 3);
    ctx.fillRect(x - 2, ground - 25, 4, 3);
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(inReach ? 'SPACE / TAP' : 'WHEELIE', Math.max(33, x), ground - 31);
    ctx.restore();
  }

  function drawPointsPopup(ground) {
    if (!pointsPopup) return;
    const progress = pointsPopup.elapsed / pointsDuration;
    const rise = reduceMotion.matches ? 0 : Math.round(22 * (1 - (1 - progress) ** 2));
    const y = Math.round(ground - playerHeight * 0.77 - pointsPopup.lift - 10 - rise);
    ctx.save();
    ctx.globalAlpha = 1 - Math.max(0, (progress - 0.58) / 0.42);
    if (pointsPopup.kind === 'shake') {
      const x = Math.max(84, Math.min(width - 84, playerX + 24));
      const top = Math.max(48, y - 23);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#603812';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.fillText('BISCOFF MILKSHAKE!', x, top, 154);
      ctx.font = '13px "Press Start 2P", monospace';
      ctx.fillText(`+${pointsPopup.points}`, x, top + 20);
    } else {
      const saved = pointsPopup.kind === 'bike-save';
      const x = Math.round(Math.max(saved ? 72 : 22, Math.min(width - 22, playerX + 21)));
      const label = saved ? 'BIKE SAVED YOU' : `+${pointsPopup.points}`;
      ctx.font = saved ? '8px "Press Start 2P", monospace' : 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fff5db';
      ctx.fillStyle = saved ? '#236347' : '#875017';
      ctx.strokeText(label, x, y);
      ctx.fillText(label, x, y);
    }
    ctx.restore();
  }

  function drawSpinningWheel(sprite, [x, y, radius, mask], scale) {
    const turn = Math.PI * 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((distance / (radius * scale * 1.22)) % turn);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, turn);
    ctx.fillStyle = '#201b2c';
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 7; i += 1) {
      const angle = i * turn / 7;
      ctx.moveTo(Math.cos(angle) * radius * 0.24, Math.sin(angle) * radius * 0.24);
      ctx.lineTo(Math.cos(angle) * radius * 0.84, Math.sin(angle) * radius * 0.84);
    }
    ctx.strokeStyle = '#bcb6ca';
    ctx.lineWidth = radius * 0.14;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.43, 0, turn);
    ctx.strokeStyle = '#928ca1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.9, 0.38, 1.36);
    ctx.strokeStyle = '#b8df39';
    ctx.stroke();
    ctx.restore();

    // Keep the fork, suspension, and exhaust in front of the rotating rim.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(...mask[0]);
    for (const point of mask.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(sprite, 0, 0);
    ctx.restore();
  }

  function drawBikeSprite(sprite, wheels, x, bottom, w, angle = 0) {
    const scale = w / sprite.naturalWidth;
    const rearWheel = wheels?.[0][0] ?? 0;
    ctx.save();
    ctx.translate(Math.round(x - w / 2 + rearWheel * scale), Math.round(bottom));
    if (angle) ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.translate(-rearWheel, -sprite.naturalHeight);
    ctx.drawImage(sprite, 0, 0);
    if (sprite === art.rider && boostLeft > 0 && !reduceMotion.matches) {
      for (const wheel of wheels) drawSpinningWheel(sprite, wheel, scale);
    }
    ctx.restore();
  }

  function drawOfferedBike(ground) {
    if (!bikeOffer) return;
    const x = bikeOffer.x - distance;
    const w = riderWidth();
    if (x + w / 2 < 0 || x - w / 2 > width) return;
    drawBikeSprite(art.bike, null, x, ground, w);

    // A lightweight reward cue, anchored above the parked bike.
    const bikeHeight = w * art.bike.naturalHeight / art.bike.naturalWidth;
    const bounce = reduceMotion.matches ? 0 : 3 * Math.sin(runTime * 6);
    const y = Math.max(27, ground - bikeHeight - 12 + bounce);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillStyle = '#285d35';
    ctx.fillText('RIDE ME!', x, y - 18);
    ctx.fillStyle = '#45a85c';
    ctx.shadowColor = '#72d98a';
    ctx.shadowBlur = reduceMotion.matches ? 4 : 7 + 3 * Math.sin(runTime * 6);
    ctx.fillRect(Math.round(x - 2), Math.round(y - 13), 4, 8);
    ctx.fillRect(Math.round(x - 7), Math.round(y - 6), 14, 3);
    ctx.fillRect(Math.round(x - 5), Math.round(y - 3), 10, 3);
    ctx.fillRect(Math.round(x - 2), Math.round(y), 4, 3);
    ctx.restore();
  }

  function riderWidth() {
    return Math.round(Math.min(playerHeight * 1.25, playerX * 2 - 6));
  }

  function drawRider(ground) {
    const angle = !reduceMotion.matches && wheelieLeft > 0
      ? -0.34 * Math.sin(Math.PI * wheelieLeft / wheelieDuration)
      : 0;
    drawBikeSprite(art.rider, riderWheels, playerX, ground - lift, riderWidth(), angle);
  }

  function updateBikeHud() {
    let value = `${shakes}/${rewardConfig.shakesForBike}`;
    if (boostLeft > 0) {
      value = `BOOST ${Math.ceil(boostLeft)}s`;
    } else if (shakes >= rewardConfig.shakesForBike) {
      value = 'READY';
    }
    if (bikeLabel.textContent !== value) bikeLabel.textContent = value;
  }

  resetRewards();

  function draw() {
    if (!width || !height) return;
    const ground = height - 16;
    const preview = state === 'ready';
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
    drawHills(ground);
    if (art) {
      drawSun();
      ctx.globalAlpha = 0.57;
      const span = width + 96;
      clouds.forEach((cloud, i) => {
        const offset = distance * (0.12 + i * 0.02) % span;
        const x = ((width * (0.18 + i * 0.2) + 48 - offset + span) % span) - 48;
        stamp(art.clouds, cloud, x, height * (i % 2 ? 0.52 : 0.44), i === 1 ? 25 : 34);
      });
      ctx.globalAlpha = 1;
      drawOfferedBike(ground);
      if (preview) {
        previewGroups.forEach((group, i) => drawTools(group, width * previewX[i], ground));
      } else {
        obstacles.forEach(({ x, group }) => drawTools(group, x - distance, ground));
      }
      drawRewards(ground);
      const pose = preview ? 0 : lift > 0 ? 2 : 1;
      const h = playerHeight * poses[pose][3] / poses[0][3];
      if (hit) {
        drawHit(ground);
      } else if (boostLeft > 0) {
        drawRider(ground);
      } else if (pose === 1 && art.runCycle) {
        const stride = runCycle[Math.floor(distance / 25) % runCycle.length];
        stamp(art.runCycle, stride, playerX, ground, h);
      } else {
        stamp(art.runner, poses[pose], playerX, ground - (preview ? 0 : lift), h);
      }
      drawPointsPopup(ground);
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

    updateBikeHud();
    const score = currentScore();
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
    const score = currentScore();
    if (score <= best) return;
    best = score;
    try { localStorage.setItem(bestKey, String(best)); } catch {}
  }

  function advance(dt) {
    const multiplier = boostLeft > 0 ? rewardConfig.boostMultiplier : 1;
    distance += speed * multiplier * dt;
    if (lift || velocity) {
      lift = Math.max(0, lift + velocity * dt - gravity * dt * dt / 2);
      velocity = lift > 0 ? velocity - gravity * dt : 0;
    }
    while (nextX < distance + width + 48) {
      const spacing = speed * (1.18 + Math.random() * 0.34);
      obstacles.push({ x: nextX, group: nextObstacleGroup(), spacing });
      nextX += spacing;
    }
    while (obstacles[0]?.x < distance - 48) obstacles.shift();
    advanceRewards(dt);
    for (const [index, { x, group }] of obstacles.entries()) {
      const hitWidth = toolHeight * 0.38 + playerHeight * 0.13;
      const hitHeight = group.length * (toolHeight + 4) - 9;
      if (Math.abs(x - distance - playerX) < hitWidth && lift < hitHeight) {
        if (boostLeft > 0) {
          stopRide();
          obstacles.splice(index, 1);
          pointsPopup = { kind: 'bike-save', lift, elapsed: 0 };
          break;
        }
        saveBest();
        shakeX = bikeOffer = pointsPopup = null;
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
      if (lift || velocity) return;
      if (wheelieInReach()) {
        awardPoints(rewardConfig.wheeliePoints);
        wheelieLeft = wheelieDuration;
        wheelieX = null;
      } else {
        velocity = jumpSpeed;
      }
      return;
    }
    if (state !== 'paused') {
      distance = lift = 0;
      velocity = jumpSpeed;
      hit = null;
      resetRewards();
      obstacles.length = 0;
      previousGroup = [];
      singlesBeforeStack = stackInterval();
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
      image.src = 'assets/images/game/footer-game-' + name + '.webp';
    });
  }

  button.addEventListener('click', playOrJump);
  document.addEventListener('keydown', (event) => {
    const focused = document.activeElement === button;
    if (event.key === 'Escape' && focused) pause();
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const inGame = focused || (spaceInView && event.target === document.body);
    if (event.code !== 'Space' || !art || !inGame) return;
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
    const images = ['runner', 'tools', 'clouds', 'sun', 'shake', 'bike', 'rider'].map(loadImage);
    images.push(loadImage('run-cycle').catch(() => null));
    Promise.all(images)
      .then(([runner, tools, clouds, sun, shake, bike, rider, runCycle]) => {
        art = { runner, tools, clouds, sun, shake, bike, rider, runCycle };
        bike.alt = '';
        bikeHud.prepend(bike);
        bikeHud.hidden = false;
        button.disabled = false;
        draw();
      })
      .catch(() => {
        title.textContent = 'GAME IMAGES MISSING';
        hint.textContent = 'EXTRACT THE FULL PORTFOLIO ZIP';
      });
  }, { threshold: [0, 0.5] }).observe(game);
  setState('ready');
  new ResizeObserver(resize).observe(game);
  resize();
})();
