'use strict';
function heroSection(data) {
  const section = element('section', 'hero');
  section.id = 'hero';
  const frame = element('div', 'hero-frame shell');
  addBackground(frame, content.site.heroGuides);
  const copy = element('div', 'hero-copy');
  const meta = element('p', 'hero-meta');
  for (const str of list(data.meta)) meta.append(element('span', '', str));
  if (meta.childNodes.length) copy.append(meta);
  const heading = element('h1', 'hero-title');
  const lines = list(data.lines);
  for (const [i, line] of lines.entries()) {
    const span = element('span', 'hero-line', line);
    if (i === lines.length - 1 && data.accent) span.append(' ', element('em', '', data.accent));
    heading.append(span);
  }
  if (!lines.length) heading.append(element('em', '', data.accent || content.site.name));
  copy.append(heading);
  optional(copy, 'p', 'hero-intro', data.introduction);
  const actions = element('div', 'hero-actions');
  for (const [i, action] of list(data.actions).entries()) {
    const url = action.section ? localSection(action.section) : destination(action);
    if (!url) continue;
    const a = link(
      action.label,
      url,
      'pill ' + (i === 0 ? 'soft' : 'outline'),
      !!action.contact || /^https?:/i.test(url),
    );
    if (action.section) a.dataset.anchor = action.section;
    if (action.icon) a.append(icon(action.icon));
    actions.append(a);
  }
  copy.append(actions);
  const home = element('div', 'photo-zone');
  home.setAttribute('aria-hidden', 'true');
  const stage = element('div', 'photo-stage');
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', ui.photoGroup);
  const help = element('p', 'sr-only', ui.photoHelp);
  help.id = 'photo-help';
  for (const [i, photo] of list(data.photos)
    .filter((p) => p.image)
    .entries()) {
    const card = button('', 'polaroid');
    card.dataset.tilt = Number(photo.tilt) || 0;
    card.dataset.cursor = ui.drag;
    card.setAttribute(
      'aria-label',
      [ui.drag, photo.alt || photo.caption].filter(Boolean).join(' · '),
    );
    card.setAttribute('aria-describedby', help.id);
    const img = picture(photo.image, photo.alt || photo.caption || '', true);
    img.fetchPriority = i === 0 ? 'high' : 'auto';
    img.style.objectPosition = photo.position || 'center';
    img.addEventListener('error', () => {
      card.classList.add('photo-missing');
    });
    card.append(img, element('span', 'photo-caption', photo.caption || ''));
    const selection = element('span', 'selection');
    selection.setAttribute('aria-hidden', 'true');
    for (let j = 0; j < 4; j++) selection.append(element('i'));
    card.append(selection);
    stage.append(card);
  }
  if (!stage.children.length) frame.classList.add('no-photos');
  const actor = element('div', 'figma-actor');
  actor.setAttribute('aria-hidden', 'true');
  actor.append(element('i', 'pointer-tip'), element('span', 'actor-tag', data.cursorName || ''));
  stage.append(actor);
  frame.append(copy, home, stage, help);
  section.append(frame);
  return section;
}
function worksSection(group, index) {
  const projects = list(group.projects).filter((p) => p.title || hasMedia(p));
  if (!projects.length) return;
  const section = makeSection('work');
  section.append(renderHeading(section, group, index));
  const stack = element('div', 'work-stack');
  projects.forEach((item, i) => {
    const card = element('article', 'project-card');
    card.style.zIndex = i + 1;
    card.dataset.cursor = group.action;
    const copy = element('div', 'project-copy');
    const heading = element('h3', 'project-title', item.title || '');
    if (item.subtitle) heading.append(' ', element('span', 'project-subtitle', item.subtitle));
    copy.append(heading);
    const tags = element('ul', 'tags');
    for (const tag of list(item.tags)) tags.append(element('li', 'tag', tag));
    if (tags.childElementCount) copy.append(tags);
    optional(copy, 'p', 'project-description', item.description);
    const a = item.url
      ? link(group.action, item.url, 'project-action pill soft', true)
      : button(group.action, 'project-action pill soft');
    a.append(icon('right'));
    a.setAttribute('aria-label', group.action + ' · ' + (item.title || ''));
    copy.append(a);
    const art = element('div', 'project-art');
    let player;
    if (hasMedia(item)) {
      player = mountMedia(art, item);
    } else card.classList.add('text-only');
    card.append(copy);
    if (player) card.append(art);
    if (!item.url)
      a.addEventListener('click', () => {
        const details = list(item.detailImages).length
          ? { ...item, images: item.detailImages }
          : item;
        imageViewer.open(
          [details],
          0,
          a,
          ui.previewLabel,
          details === item ? player?.state() : null,
        );
      });
    card.addEventListener('click', (e) => {
      if (!e.target.closest('a,button') && !window.getSelection()?.toString()) a.click();
    });
    stack.append(card);
  });
  section.append(stack);
  return section;
}
function experienceSection(group, index) {
  const companies = list(group.companies).filter((c) => c.company || list(c.roles).length);
  if (!companies.length) return;
  const section = makeSection('experience');
  section.append(renderHeading(section, group, index));
  const labels = element('div', 'job-columns eyebrow');
  for (const value of list(group.columns)) labels.append(element('span', '', value));
  section.append(labels);
  for (const c of companies) {
    const entry = element('article', 'job');
    const meta = element('div', 'company');
    if (c.logo) {
      const logo = picture(c.logo, '');
      logo.className = 'employer-logo';
      logo.addEventListener('error', () => logo.remove());
      meta.append(logo);
    }
    optional(meta, 'h3', '', c.company);
    optional(meta, 'p', 'company-dates', c.dates);
    optional(meta, 'p', 'company-location', c.location);
    const roles = element('div', 'roles');
    for (const r of list(c.roles)) {
      const block = element('div', 'role');
      optional(block, 'h4', '', r.title);
      optional(block, 'p', 'role-intro', r.highlights);
      const bullets = element('ul', 'role-points');
      for (const text of list(r.bullets)) bullets.append(element('li', '', text));
      if (bullets.childElementCount) block.append(bullets);
      roles.append(block);
    }
    entry.append(meta, roles);
    section.append(entry);
  }
  return section;
}
function processSection(group, index) {
  const stages = list(group.stages).filter((s) => s.title || s.image || s.description);
  if (!stages.length) return;
  const section = makeSection('process');
  section.append(renderHeading(section, group, index));
  const flow = element('ol', 'process-path');
  for (const s of stages) {
    const item = element('li', 'process-stage');
    const media = element('div', 'process-media');
    if (s.image) {
      const im = picture(s.image, s.alt || '');
      im.addEventListener('error', () => media.remove());
      media.append(im);
      item.append(media);
    }
    const dot = element('i', 'path-dot');
    dot.setAttribute('aria-hidden', 'true');
    item.append(dot);
    optional(item, 'h3', '', s.title);
    optional(item, 'p', '', s.description);
    if (list(s.methods).length) {
      const methods = element('ul', 'tags');
      list(s.methods).forEach((t) => methods.append(element('li', 'tag', t)));
      item.append(methods);
    }
    flow.append(item);
  }
  section.append(flow);
  return section;
}
function skillsSection(group, index) {
  const categories = list(group.categories).filter((c) => list(c.items).length);
  if (!categories.length) return;
  const section = makeSection('skills');
  section.append(renderHeading(section, group, index));
  categories.forEach((c) => {
    const row = element('div', 'skills-row');
    optional(row, 'h3', '', c.title);
    const ul = element('ul', 'skill-list');
    list(c.items).forEach((raw, i) => {
      const s = typeof raw === 'string' ? { name: raw } : raw;
      if (!s.name) return;
      const li = element('li', 'tag skill reveal');
      li.style.setProperty('--stagger', i % 4);
      if (s.icon) {
        const im = picture(s.icon, '');
        im.addEventListener('error', () => im.remove());
        li.append(im);
      }
      li.append(s.name);
      ul.append(li);
    });
    row.append(ul);
    section.append(row);
  });
  return section;
}
function screensSection(group, index) {
  const mobile = list(group.mobile).filter(hasMedia),
    web = list(group.web).filter(hasMedia);
  if (!mobile.length && !web.length) return;
  const section = makeSection('screens');
  section.append(renderHeading(section, group, index));
  const switches = element('div', 'switcher');
  switches.setAttribute('role', 'tablist');
  switches.setAttribute('aria-label', ui.screenMode);
  const grid = element('div', 'screen-grid');
  grid.setAttribute('role', 'tabpanel');
  grid.id = 'screen-results';
  let players = [],
    active = '';
  const tabs = [];
  const modes = [
    { id: 'mobile', label: group.mobileLabel, items: mobile },
    { id: 'web', label: group.webLabel, items: web },
  ];
  function select(mode) {
    if (active === mode.id) return;
    active = mode.id;
    players.forEach((p) => p.destroy());
    players = [];
    grid.replaceChildren();
    grid.className = 'screen-grid ' + mode.id + '-grid';
    grid.setAttribute('aria-labelledby', 'tab-' + mode.id);
    for (const t of tabs) {
      const on = t.dataset.mode === active;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    }
    for (const item of mode.items) {
      const device = button('', 'showcase ' + mode.id + '-device');
      device.setAttribute('aria-haspopup', 'dialog');
      device.setAttribute('aria-label', [ui.enlarge, item.title].filter(Boolean).join(' · '));
      device.dataset.cursor = ui.enlarge;
      const viewport = element('span', 'inner-screen');
      const pl = mountMedia(viewport, item);
      players.push(pl);
      device.append(viewport);
      if (active === 'mobile' && group.island) {
        const island = picture(group.island, '', true);
        island.className = 'phone-island';
        device.append(island);
      }
      device.addEventListener('click', () => {
  const groups = mode.items.map((screen) =>
    clean(screen.video)
      ? [screen]
      : imageList(screen).map((image) => ({ ...screen, images: [image] })),
  );

  const entry = mode.items.indexOf(item);
  const state = pl.state();
  const slide = clamp(state.index, 0, groups[entry].length - 1);
  const start = groups.slice(0, entry).flat().length + slide;

  imageViewer.open(groups.flat(), start, device, mode.label, state);
});
      grid.append(device);
    }
  }
  for (const mode of modes) {
    const b = button(mode.label, 'chip');
    b.id = 'tab-' + mode.id;
    b.dataset.mode = mode.id;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', grid.id);
    b.disabled = !mode.items.length;
    b.append(element('small', '', mode.items.length));
    b.addEventListener('click', () => select(mode));
    tabs.push(b);
    switches.append(b);
  }
  switches.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const usable = tabs.filter((t) => !t.disabled);
    let i = usable.indexOf(document.activeElement);
    i =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? usable.length - 1
          : (i + (e.key === 'ArrowLeft' ? -1 : 1) + usable.length) % usable.length;
    usable[i]?.click();
    usable[i]?.focus();
  });
  section.append(switches, grid);
  select(mobile.length ? modes[0] : modes[1]);
  return section;
}
function validProviders(group) {
  return list(group?.providers)
    .map((p) => ({
      ...p,
      certificates: list(p.certificates).filter((c) => c.title || c.id || c.url || c.image),
    }))
    .filter((p) => p.certificates.length);
}
function providerMark(provider) {
  const wrap = element('span', 'provider-mark');
  wrap.setAttribute('aria-hidden', 'true');
  const abbr = provider.shortName || provider.name || '';
  wrap.textContent = abbr.slice(0, 2);
  if (provider.logo) {
    const img = picture(provider.logo, '');
    img.addEventListener('error', () => img.remove());
    wrap.append(img);
  }
  return wrap;
}
function issuedDate(value) {
  if (!value) return '';
  const parts = String(value).match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (!parts) return String(value);
  const date = new Date(Date.UTC(+parts[1], +parts[2] - 1, +(parts[3] || 1)));
  return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
function certificateCard(p, c, group, i) {
  const card = element('article', 'certificate-card reveal');
  card.style.setProperty('--stagger', i % 3);
  const badge = element('div', 'provider-badge');
  badge.append(
    providerMark(p),
    element(
      'span',
      '',
      [p.shortName, p.name].filter((v, i, arr) => v && arr.indexOf(v) === i).join(' – '),
    ),
  );
  card.append(badge);
  if (c.image && c.title) {
    const heading = element('h3');
    const preview = button(c.title, 'certificate-title');
    preview.dataset.cursor = ui.enlarge;
    preview.setAttribute('aria-haspopup', 'dialog');
preview.addEventListener('click', () => {
  const gallery = validProviders(group).flatMap((provider) =>
    provider.certificates.filter((certificate) => certificate.image),
  );

  const items = gallery.map((certificate) => ({
    ...certificate,
    description: [
      certificate.description,
    ].filter(Boolean).join(' · '),
  }));

  imageViewer.open(items, gallery.indexOf(c), preview, group.label);
});
    heading.append(preview);
    card.append(heading);
  } else {
    optional(card, 'h3', '', c.title);
  }
  if (c.date) optional(card, 'p', 'issued', group.issuedLabel + ' ' + issuedDate(c.date));
  if (c.id) optional(card, 'p', 'credential-id', group.idLabel + ' ' + c.id);
  if (c.url || c.image) {
    const a = link(group.verifyLabel, c.url || c.image, 'pill soft credential-link', true);
    a.append(icon('external'));
    card.append(a);
  }
  return card;
}
function shuffled(source) {
  const result = [...source];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function certificatesSection(group, index) {
  const providers = validProviders(group);
  if (!providers.length) return;
  const section = makeSection('certificates');
  section.append(renderHeading(section, { ...group, intro: '' }, index));
  const row = element('div', 'cert-cta-row');
  optional(row, 'p', '', group.intro);
  const all = link(group.allAction, 'certifications.html', 'pill dark');
  all.append(icon('external'));
  row.append(all);
  section.append(row);
  const pools = shuffled(providers).map((p) => ({ p, items: shuffled(p.certificates) })),
    grid = element('div', 'certificate-grid');
  const limit = Math.max(0, Math.floor(Number(group.previewCount ?? 3)));
  while (grid.childElementCount < limit && pools.some((pool) => pool.items.length))
    for (const pool of pools) {
      if (!pool.items.length || grid.childElementCount >= limit) continue;
      grid.append(certificateCard(pool.p, pool.items.pop(), group, grid.childElementCount));
    }
  section.append(grid);
  return section;
}
function certificationPage(group) {
  const page = element('div', 'certificate-page');
  const providers = validProviders(group);
  const all = providers.flatMap((p) => p.certificates),
    years = all
      .map((c) => String(c.date || '').match(/\b(\d{4})\b/)?.[1])
      .filter(Boolean)
      .sort();
  const hero = element('section', 'archive-hero');
  const frame = element('div', 'archive-frame shell');
  addBackground(frame, content.site.heroGuides);
  const intro = element('div', 'archive-intro');
  const crumbs = element('div', 'crumbs eyebrow');
  crumbs.append(link(group.backLabel, 'index.html#certificates'), ' / ', group.pageLabel || '');
  intro.append(crumbs, titleWithAccent('h1', group.title, group.italic));
  optional(intro, 'p', '', group.intro);
  frame.append(intro);
  const stats = element('dl', 'stats');
  const period = years.length
    ? years[0] === years.at(-1)
      ? years[0]
      : years[0] + '–' + years.at(-1)
    : null;
  [all.length, providers.length, period].forEach((val, i) => {
    if (val === null) return;
    const block = element('div');
    block.append(element('dt', 'eyebrow', group.stats?.[i] || ''), element('dd', '', val));
    stats.append(block);
  });
  frame.append(stats);
  hero.append(frame);
  page.append(hero);
  const archive = element('section', 'archive shell');
  archive.setAttribute('aria-label', group.pageLabel);
  const filters = element('div', 'provider-filters');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', ui.providerFilter);
  const results = element('div', 'cert-results');
  const options = [null, ...providers];
  function choose(selected) {
    [...filters.children].forEach((b, i) =>
      b.setAttribute('aria-pressed', String(options[i] === selected)),
    );
    results.replaceChildren();
    for (const p of selected ? [selected] : providers) {
      const block = element('section', 'provider-block');
      const heading = element('h2', 'provider-heading');
      heading.append(providerMark(p), p.name || p.shortName || '');
      block.append(heading);
      const grid = element('div', 'certificate-grid');
      p.certificates.forEach((c, i) => grid.append(certificateCard(p, c, group, i)));
      block.append(grid);
      results.append(block);
    }
    if (!providers.length) results.append(element('p', '', ui.emptyCertificates));
    if (typeof observeReveals === 'function') observeReveals(results);
  }
  for (const p of options) {
    const b = button('', 'chip filter');
    if (p) b.append(providerMark(p));
    b.append(
      p ? p.shortName || p.name || '' : group.allFilter,
      element('small', '', p ? p.certificates.length : all.length),
    );
    b.addEventListener('click', () => choose(p));
    filters.append(b);
  }
  archive.append(filters, results);
  page.append(archive);
  choose(null);
  return page;
}
function playgroundSection(group, index) {
  if (!list(group.items).some((i) => i.image)) return;
  const section = element('section', 'play-area');
  section.id = 'playground';
  const outer = element('div', 'shell');
  outer.append(renderHeading(section, group, index));
  const board = element('div', 'playground-board');
  const toolbar = element('div', 'playground-toolbar'),
    dots = element('span', 'playground-dots');
  dots.setAttribute('aria-hidden', 'true');
  dots.append(element('i'), element('i'), element('i'));
  const instructions = element('p', 'playground-instructions');
  instructions.append(
    element('span', 'mouse-instruction', group.instructions),
    element('span', 'touch-instruction', group.touchInstructions),
  );
  const controls = element('div', 'playground-actions');
  for (const key of ['scatter', 'tidy']) {
    const b = button(group[key], '');
    b.id = 'playground-' + key;
    b.setAttribute('aria-pressed', String(key === 'scatter'));
    controls.append(b);
  }
  toolbar.append(dots, instructions, controls);
  const floor = element('div', 'playground-floor');
  floor.setAttribute('role', 'group');
  floor.setAttribute('aria-label', group.label);
  board.append(toolbar, floor);
  const status = element('span', 'sr-only');
  status.id = 'playground-status';
  status.setAttribute('role', 'status');
  outer.append(board, status);
  section.append(outer);
  if (group.texture)
    section.style.setProperty('--paper-texture', 'url(' + JSON.stringify(group.texture) + ')');
  return section;
}
