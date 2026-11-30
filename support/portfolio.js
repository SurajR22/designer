'use strict';
// Render the editable content. Motion and input handling live in the other scripts.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const byId = (id) => document.getElementById(id);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function picture(source, alt = '') {
  const image = new Image();
  image.alt = alt;
  image.draggable = false;
  image.src = source;
  return image;
}
function linkTo(link, url) {
  link.href = url;
  if (!url.startsWith('#')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}
function itemsList(values) {
  const list = element('ul');
  for (const value of values || []) list.append(element('li', '', value));
  return list;
}
function fillHero() {
  const brand = document.querySelector('.brand');
  brand.lastElementChild.textContent = portfolio.shortName;
  brand.setAttribute('aria-label', portfolio.name + ', home');
  byId('hero-name').textContent = portfolio.name;
  byId('brand-avatar').src = byId('favicon').href = portfolio.avatar;
  for (const item of portfolio.navigation) {
    const link = element('a', '', item.label);
    linkTo(link, item.resume ? portfolio.resumeUrl : item.url);
    if (item.resume) {
      const arrow = picture('images/details/arrow-diagonal-dark.svg');
      arrow.className = 'icon-arrow diagonal';
      link.append(arrow);
    }
    byId('site-nav').append(link);
  }
  document.querySelectorAll('[data-resume]').forEach((link) => linkTo(link, portfolio.resumeUrl));
  for (const photo of portfolio.heroPhotos) {
    const card = element('button', 'polaroid');
    card.type = 'button';
    card.dataset.cursor = 'Drag';
    card.setAttribute('aria-label', 'Move photo: ' + photo.caption);
    card.setAttribute('aria-describedby', 'photo-help');
    card.style.setProperty('--tilt', (Number(photo.tilt) || 0) + 'deg');
    const image = picture(photo.image, photo.alt || photo.caption);
    image.fetchPriority = 'high';
    card.append(image, element('span', '', photo.caption));
    document.querySelector('.photo-stage').append(card);
  }
  const icons = new Map(portfolio.icons.map((icon) => [icon.id, icon]));
  function fillTools(selector, keys) {
    const list = document.querySelector(selector);
    for (const key of keys) {
      const icon = icons.get(key);
      if (!icon) continue;
      const item = element('li');
      item.title = icon.name;
      item.append(picture(icon.image, icon.name));
      list.append(item);
    }
  }
  fillTools('.hero-tools', portfolio.heroTools);
  fillTools('.workflow-tools', portfolio.workflow);
  for (const image of document.querySelectorAll('[data-icon]')) {
    const icon = icons.get(image.dataset.icon);
    if (icon) image.src = icon.image;
    else image.replaceWith(document.createTextNode(image.alt));
  }
}
function fillProjects() {
  const template = byId('project-template');
  portfolio.projects.forEach((project, index) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('.number').textContent = '/' + String(index + 1).padStart(2, '0');
    card.querySelector('h3').textContent = [project.title, project.subtitle].filter(Boolean).join(' · ');
    card.querySelector('.project-description').textContent = project.description;
    const frame = card.querySelector('.project-art img');
    frame.src = project.image;
    frame.alt = project.alt || project.title;
    if (project.position) frame.style.objectPosition = project.position;
    for (const tag of project.tags || []) card.querySelector('.tags').append(element('li', '', tag));
    const link = card.querySelector('.project-link');
    if (project.url) {
      linkTo(link, project.url);
      link.setAttribute('aria-label', 'View project: ' + project.title);
      card.classList.add('linked');
      link.dataset.cursor = 'Click to open';
    } else link.remove();
    byId('projects').append(card);
  });
  byId('work').hidden = !portfolio.projects.length;
}
function fillExperience() {
  for (const role of portfolio.experience) {
    const job = element('article', 'job');
    job.dataset.reveal = '';
    const employer = element('div', 'employer');
    if (role.logo) employer.append(picture(role.logo));
    employer.append(element('p', 'company-name', role.company), element('span', 'job-date', role.dates));
    if (role.location) employer.append(element('span', 'job-location', role.location));
    const details = element('div', 'job-details');
    for (const position of role.roles ?? [role]) {
    details.append(element('h3', '', position.title));
    if (Array.isArray(position.description)) {
    details.append(itemsList(position.description));
    } else {
    details.append(element('p', '', position.description));
  }
}
    job.append(employer, details);
    byId('job-list').append(job);
  }
  byId('experience').hidden = !portfolio.experience.length && !portfolio.workflow.length;
}
function fillProcess() {
  portfolio.process.forEach((stage, index) => {
    const row = element('li', 'process-step');
    const pin = element('span', 'process-pin');
    pin.setAttribute('aria-hidden', 'true');
    const card = element('article', 'step-card');
    card.append(
      element('span', 'number', '/' + String(index + 1).padStart(2, '0')),
      element('h3', '', stage.title),
      element('p', '', stage.description),
      itemsList(stage.methods),
    );
    row.append(pin, element('p', 'process-question', stage.question), card);
    document.querySelector('.process-steps').append(row);
  });
  byId('process').hidden = !portfolio.process.length;
}
function fillFooter() {
  const footer = portfolio.footer;
  const rows = byId('contact-rows');
  const status = document.querySelector('.copy-status');
  let statusTimer;
  async function copy(value, label, button) {
    let copied = false;
    try {
      await navigator.clipboard.writeText(value);
      copied = true;
    } catch {
      const input = element('textarea');
      input.value = value;
      input.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.append(input);
      input.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        /* The address remains selectable. */
      }
      input.remove();
      button.focus({ preventScroll: true });
    }
    if (!copied) {
      const range = document.createRange();
      range.selectNodeContents(button.closest('.contact-row').querySelector('.contact-value'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    status.textContent = copied ? label + ' copied.' : label + ' selected. Use your device’s copy command.';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      status.textContent = '';
    }, 2600);
  }
  for (const [label, value, icon] of [
    ['Email', footer.email, 'images/icons/mail.svg'],
    ['Phone', footer.phone, 'images/icons/phone.svg'],
  ]) {
    if (!value) continue;
    const row = element('div', 'contact-row');

const link = element('a', 'contact-value', value);
link.href = label === 'Email'
  ? `mailto:${value.trim()}`
  : `tel:${value.replace(/[\s().-]/g, '')}`;

const button = element('button', 'row-action');
button.type = 'button';
button.dataset.cursor = 'Click to copy';
button.setAttribute('aria-label', `Copy ${label.toLowerCase()}`);
button.append(picture('images/icons/copy.svg'));
button.addEventListener('click', () => copy(value, label, button));

row.append(picture(icon), link, button);
rows.append(row);
  }
  for (const item of footer.links) {
    const link = element('a', 'contact-row');
    linkTo(link, item.url);
    const arrow = picture('images/details/arrow-diagonal-dark.svg');
    arrow.className = 'icon-arrow diagonal row-action';
    if (item.icon) link.append(picture(item.icon));
    link.append(element('span', '', item.label), arrow);
    rows.append(link);
  }
  for (const item of footer.socials) {
    const link = element('a');
    linkTo(link, item.url);
    link.setAttribute('aria-label', item.label);
    link.title = item.label;
    if (item.icon) link.append(picture(item.icon));
    else link.textContent = item.label;
    byId('footer-socials').append(link);
  }
  byId('copyright').textContent = '© ' + footer.year + ' ' + portfolio.name;
}
fillHero();
fillProjects();
fillExperience();
fillProcess();
fillFooter();
(() => {
  // Type the name from portfolio-settings.js.
  const heading = byId('hero-name');
  const name = portfolio.name;
  const ink = element('span', 'name-ink');
  ink.setAttribute('aria-hidden', 'true');
  heading.setAttribute('aria-label', name);
  heading.replaceChildren(ink);

  let n = document.documentElement.classList.contains('hero-entrance') ? 0 : name.length;
  function type() {
    if (reducedMotion.matches) n = name.length;
    ink.textContent = name.slice(0, n);
    heading.dataset.rest = name.slice(n);
    if (n < name.length) {
      n++;
      setTimeout(type, 90); // Milliseconds per letter
    }
  }
  type();

  // Stack the existing project cards as the visitor scrolls.
  const list = byId('projects');
  const cards = [...list.children];
  if (cards.length < 2) return;

  let base, spans, shrink, last, frame = 0;

  function draw() {
    frame = 0;
    let y = base - list.getBoundingClientRect().top;
    let level = 0;
    for (const span of spans) {
      level += clamp(y / span, 0, 1);
      y -= span;
    }
    if (level === last) return;
    last = level;

    cards.forEach((card, i) => {
      card.style.setProperty('--deck-scale', 1 - shrink * clamp(level - i, 0, 3));
    });
  }

  function queue() {
    if (!frame && list.classList.contains('is-deck')) frame = requestAnimationFrame(draw);
  }

  function layout() {
    const phone = window.innerWidth <= 780;
    const gap = Math.min(phone ? 6 : 12, 48 / (cards.length - 1));
    base = byId('site-header').offsetHeight + 8;
    shrink = phone ? 0.018 : 0.028;

    const heights = cards.map(card => card.offsetHeight);
    const viewportHeight = document.documentElement.clientHeight;
    heights.forEach((height, index) => {
    base = Math.min(base, viewportHeight - height - index * gap - 8);
    });
    list.classList.toggle('is-deck', !reducedMotion.matches);
    spans = heights.slice(0, -1).map(h => Math.max(1, h - gap));
    cards.forEach((card, i) => card.style.setProperty('--deck-top', (base + i * gap) + 'px'));
    last = -1;
    queue();
  }

  const observer = new ResizeObserver(layout);
  cards.forEach(card => observer.observe(card));
  window.addEventListener('resize', layout);
  window.addEventListener('scroll', queue, { passive: true });
  reducedMotion.addEventListener('change', layout);
  layout();
})();