'use strict';
(() => {
  const main = byId('main');
  document.title =
    (homePage ? content.site.title : content.site.certificateTitle) || content.site.name;
  if (content.site.favicon) byId('favicon').href = content.site.favicon;
  document.querySelector('meta[name="description"]').content = content.site.description || '';
  document.querySelector('.skip-link').textContent = ui.skip;
  if (homePage) {
    if (
      !location.hash &&
      !reducedMotion.matches &&
      performance.getEntriesByType('navigation')[0]?.type !== 'back_forward'
    ) {
      document.documentElement.classList.add('intro-sequence');
      setTimeout(() => document.documentElement.classList.remove('intro-sequence'), 2250);
    }
    const renderers = {
      hero: heroSection,
      work: worksSection,
      experience: experienceSection,
      process: processSection,
      skills: skillsSection,
      screens: screensSection,
      certificates: certificatesSection,
      playground: playgroundSection,
    };
    let number = 1;
    for (const key of new Set(list(content.site.homeOrder))) {
      if (!renderers[key] || !content[key]) continue;
      const section = renderers[key](content[key], number);
      if (section) {
        main.append(section);
        if (key !== 'hero') number++;
      }
    }
    document.querySelectorAll('[data-anchor]').forEach((a) => {
      if (!byId(a.dataset.anchor)) a.remove();
    });
  } else {
    main.append(certificationPage(content.certificates || {}));
  }
  renderFooter();
  renderNav();
  if (homePage) {
    setupPhotos();
    setupPlayground();
  }
  observeReveals();
  setupDepth();
  setupWheelInertia();
  setupCursor();
  // Browsers may resolve an incoming bookmark before the data-driven sections are inserted.
  if (location.hash) {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const anchor = byId(id);
    if (anchor && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward')
      requestAnimationFrame(() => anchor.scrollIntoView({ behavior: 'instant' }));
  }
})();
