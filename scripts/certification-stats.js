'use strict';

(() => {
  const stats = document.querySelector('.archive-hero .stats');
  if (!stats || reducedMotion.matches) return;

  const tickMs = 55;
  const rollSteps = 8;
  const settleGap = 2;

  function play() {
    if (reducedMotion.matches) return;

    const values = [...stats.querySelectorAll('dd')]
      .map((node) => ({ node, value: node.textContent }))
      .filter(({ value }) => /\d/.test(value));
    if (!values.length) return;

    const style = element('style', '', `
      .archive-hero .stat-running-digit { position: relative; }
      .stat-running-digit[data-glyph] > span { visibility: hidden; }
      .stat-running-digit[data-glyph]::after {
        content: attr(data-glyph);
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        user-select: none;
      }
    `);
    document.head.append(style);

    const digits = [];
    for (const { node, value } of values) {
      const display = element('span');
      display.setAttribute('aria-hidden', 'true');
      let digitsToRight = value.replace(/\D/g, '').length;

      for (const char of value) {
        if (!/\d/.test(char)) {
          display.append(char);
          continue;
        }
        const slot = element('span', 'stat-running-digit');
        slot.append(element('span', '', char));
        display.append(slot);
        digitsToRight--;
        // The rightmost digit lands first. Each digit counts down to its own value.
        digits.push({ slot, target: Number(char), settleAt: rollSteps + digitsToRight * settleGap });
      }

      node.replaceChildren(element('span', 'sr-only', value), display);
    }

    const endStep = Math.max(...digits.map(({ settleAt }) => settleAt));
    const start = performance.now();
    const timer = setInterval(draw, tickMs);
    reducedMotion.addEventListener('change', finish);
    draw();

    function draw() {
      const step = Math.floor((performance.now() - start) / tickMs);
      if (step >= endStep) {
        finish();
        return;
      }
      for (const { slot, target, settleAt } of digits) {
        const remaining = settleAt - step;
        if (remaining > 0) slot.dataset.glyph = String((target + remaining) % 10);
        else slot.removeAttribute('data-glyph');
      }
    }

    function finish() {
      clearInterval(timer);
      reducedMotion.removeEventListener('change', finish);
      for (const { node, value } of values) node.textContent = value;
      style.remove();
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      play();
    }, { threshold: 0.2 });
    observer.observe(stats);
  } else {
    play();
  }
})();
