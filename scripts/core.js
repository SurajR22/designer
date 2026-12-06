'use strict';
const content = window.PORTFOLIO;
const byId = (id) => document.getElementById(id);
const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const homePage = document.body.dataset.page === 'home';
const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
const clean = (value) => (typeof value === 'string' ? value.trim() : '');
const ui = content.ui || {};
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function optional(parent, tag, className, value) {
  if (clean(value)) parent.append(element(tag, className, value));
}
function picture(source, alt = '', eager = false) {
  const img = new Image();
  img.alt = alt;
  img.draggable = false;
  img.decoding = 'async';
  if (!eager) img.loading = 'lazy';
  if (source) img.src = source;
  return img;
}
function icon(key) {
  const url = ui.icons?.[key];
  if (!url) return document.createDocumentFragment();
  const img = picture(url, '', true);
  img.className = 'icon icon-' + key;
  img.addEventListener('error', () => img.remove(), { once: true });
  return img;
}
function button(label, cls) {
  const node = element('button', cls, label);
  node.type = 'button';
  return node;
}
function link(label, url, cls, newTab = false) {
  const a = element('a', cls, label);
  a.href = url;
  if (newTab) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  return a;
}
function titleWithAccent(tag, title, accent, cls) {
  const node = element(tag, cls, title || '');
  if (accent) {
    if (title) node.append(' ');
    node.append(element('em', '', accent));
  }
  return node;
}
function renderHeading(parent, group, index) {
  const header = element('header', 'section-head reveal');
  const copy = element('div', 'heading-copy');
  if (group.label)
    copy.append(element('p', 'eyebrow', String(index).padStart(2, '0') + '/ ' + group.label));
  const h = titleWithAccent('h2', group.title, group.italic);
  h.id = parent.id + '-title';
  parent.setAttribute('aria-labelledby', h.id);
  copy.append(h);
  header.append(copy);
  optional(header, 'p', 'section-intro', group.intro);
  return header;
}
function makeSection(id) {
  const node = element('section', 'section shell');
  node.id = id;
  return node;
}
function localSection(id) {
  return (homePage || id === 'contact' ? '' : 'index.html') + '#' + id;
}
function destination(item) {
  if (item.contact) return clean(content.contact?.[item.contact]);
  if (item.section) {
    if (item.section === 'certificates' && !homePage) return '#top';
    if (
      item.section !== 'contact' &&
      !(homePage ? byId(item.section) : list(content.site?.homeOrder).includes(item.section))
    )
      return '';
    return localSection(item.section);
  }
  return clean(item.url);
}
function addBackground(host, file) {
  if (!file) return;
  const img = picture(file, '', true);
  img.className = 'guides';
  img.setAttribute('aria-hidden', 'true');
  host.prepend(img);
}
function renderNav() {
  const wrap = element('div', 'shell nav-inner');
  const brand = link(
    content.site.signature || content.site.name,
    homePage ? '#top' : 'index.html',
    'brand',
  );
  const menu = button(ui.menu || 'Menu', 'menu-button');
  menu.setAttribute('aria-controls', 'main-nav');
  menu.setAttribute('aria-expanded', 'false');
  const nav = element('nav', 'nav-links');
  nav.id = 'main-nav';
  nav.setAttribute('aria-label', ui.mainNav);
  for (const item of list(content.site.navigation)) {
    const url = destination(item);
    if (!url || !item.label) continue;
    const a = link(
      item.label,
      url,
      item.contact === 'resume' ? 'nav-resume pill' : 'nav-link',
      !!item.contact || /^https?:/.test(url),
    );
    if (item.contact === 'resume') a.append(icon('right'));
    if (item.section) a.dataset.section = item.section;
    nav.append(a);
  }
  function setOpen(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', () => setOpen(false));
  document.addEventListener('pointerdown', (e) => {
    if (!wrap.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 670px)').addEventListener('change', () => setOpen(false));
  wrap.append(brand, menu, nav);
  byId('site-header').append(wrap);
}
async function copyValue(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      /* Local file or restricted browser. */
    }
  }
  const field = element('textarea', 'clipboard-field');
  field.value = value;
  field.readOnly = true;
  const focus = document.activeElement;
  document.body.append(field);
  field.select();
  let result = false;
  try {
    result = document.execCommand('copy');
  } catch {
    /* Let the visitor select the contact text. */
  }
  field.remove();
  focus?.focus({ preventScroll: true });
  return result;
}
function renderFooter() {
  const f = content.contact || {},
    host = byId('contact');
  const inn = element('div', 'footer-main shell');
  addBackground(inn, content.site.footerGuides);
  const copy = element('div', 'footer-copy');
  const title = element('h2', '', f.title || '');
  if (f.secondLine) title.append(element('br'), document.createTextNode(f.secondLine));
  copy.append(title);
  optional(copy, 'p', 'footer-desc', f.intro);
  optional(copy, 'p', 'availability', f.availability);
  const back = link('', '#top', 'back-top');
  back.setAttribute('aria-label', ui.backTop);
  back.append(icon('up'));
  copy.append(back);
  const links = element('div', 'footer-links');
  optional(links, 'h3', 'eyebrow', f.heading);
  for (const item of list(f.links)) {
    const val = clean(f[item.key]);
    if (!val) continue;
    const row = element('div', 'contact-row');
    const direct = ['email', 'phone'].includes(item.key);
    const url =
      item.key === 'email'
        ? 'mailto:' + val
        : item.key === 'phone'
          ? 'tel:' + val.replace(/[^\d+]/g, '')
          : val;
    const a = link('', url, 'contact-link', !direct);
    a.append(icon(item.icon), element('span', '', direct ? val : item.label || item.key));
    if (!direct) a.append(icon('external'));
    row.append(a);
    if (direct) {
      const b = button('', 'copy-button');
      b.setAttribute('aria-label', ui.copy + ' ' + item.key);
      b.append(icon('copy'));
      const feedback = element('span', 'copy-tip');
      feedback.setAttribute('role', 'status');
      let timer;
      b.addEventListener('click', async () => {
        clearTimeout(timer);
        const ok = await copyValue(val);
        feedback.textContent = ok ? ui.copied : ui.copyFailed;
        row.classList.add('copied');
        timer = setTimeout(() => {
          feedback.textContent = '';
          row.classList.remove('copied');
        }, 2000);
      });
      row.append(b, feedback);
    }
    links.append(row);
  }
  inn.append(copy, links);
  const foot = element('div', 'signature shell');
  foot.append(element('span', '', '© ' + [f.year, content.site.name].filter(Boolean).join(' ')));
  const credits = element('span', 'credits');
  for (const credit of list(f.credits)) {
    credits.append(document.createTextNode(credit.text + ' '));
    const mark = icon(credit.icon);
    if (mark.tagName === 'IMG') mark.alt = credit.name || '';
    credits.append(mark);
  }
  if (credits.childNodes.length) foot.append(credits);
  host.append(inn, foot);
}
