/**
 * ============================================================================
 * Suraj Ramesh - 11-Section Interactive UX Case Study Controller
 * ============================================================================
 * Renders all 11 chapters from CASE_STUDIES_CONFIG, drives the sliding blue
 * "ON THIS PAGE" vertical position indicator, Figma UX pins, multi-screen
 * galleries, component/breakpoint switchers, lightbox, and one-click copy.
 */

(function () {
  "use strict";

  const SECTION_IDS = [
    "overview",
    "b2b-model",
    "challenge",
    "ownership",
    "structure",
    "journeys",
    "design-system",
    "components",
    "experience",
    "responsive",
    "impact"
  ];

  const state = {
    activeStudyId: CASE_STUDIES_CONFIG.defaultStudyId,
    pinsVisible: true,
    activePinId: null,
    activeStructureTabId: null,
    activePersonaId: null,
    activeComponentCatId: null,
    activeUiScreenIndex: 0,
    activeBreakpointId: null,
    cardSortView: "clusters",
    lightboxOpen: false,
    lightboxIndex: 0,
    lastActiveSectionId: null
  };

  const els = {
    topNav: document.getElementById("site-header"),
    scrollProgressBar: document.getElementById("scrollProgressBar"),
    brandLink: document.getElementById("brandLink"),
    chapterRailNav: document.getElementById("chapterRailNav"),
    railActiveBar: document.getElementById("railActiveBar"),

    // 01 Overview
    heroTitle: document.getElementById("heroTitle"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    metaStrip: document.getElementById("metaStrip"),
    heroFigureLabel: document.getElementById("heroFigureLabel"),
    heroImage: document.getElementById("heroImage"),
    heroCaption: document.getElementById("heroCaption"),
    heroPinsLayer: document.getElementById("heroPinsLayer"),
    togglePinsBtn: document.getElementById("togglePinsBtn"),
    pinPopover: document.getElementById("pinPopover"),
    pinPopoverBadge: document.getElementById("pinPopoverBadge"),
    pinPopoverTitle: document.getElementById("pinPopoverTitle"),
    pinPopoverBody: document.getElementById("pinPopoverBody"),
    pinCloseBtn: document.getElementById("pinCloseBtn"),
    openHeroLightboxBtn: document.getElementById("openHeroLightboxBtn"),
    expandHeroBtn: document.getElementById("expandHeroBtn"),

    // 02 B2B product model
    b2bTitle: document.getElementById("b2bTitle"),
    b2bIntro: document.getElementById("b2bIntro"),
    b2bPillars: document.getElementById("b2bPillars"),
    b2bCalloutEyebrow: document.getElementById("b2bCalloutEyebrow"),
    b2bCalloutText: document.getElementById("b2bCalloutText"),

    // 03 Challenge
    challengeTitle: document.getElementById("challengeTitle"),
    challengeSummary: document.getElementById("challengeSummary"),
    challengeDetail: document.getElementById("challengeDetail"),
    frictionCards: document.getElementById("frictionCards"),
    hmwQuote: document.getElementById("hmwQuote"),

    // 04 My ownership
    ownershipTitle: document.getElementById("ownershipTitle"),
    ownershipIntro: document.getElementById("ownershipIntro"),
    ownershipTags: document.getElementById("ownershipTags"),
    ownershipGrid: document.getElementById("ownershipGrid"),

    // 05 Product structure
    structureTitle: document.getElementById("structureTitle"),
    structureIntro: document.getElementById("structureIntro"),
    structureTabs: document.getElementById("structureTabs"),
    structureDetail: document.getElementById("structureDetail"),
    structureModules: document.getElementById("structureModules"),
    cardSortToggle: document.getElementById("cardSortToggle"),
    cardSortingBody: document.getElementById("cardSortingBody"),
    iaTreeBody: document.getElementById("iaTreeBody"),
    userFlowBody: document.getElementById("userFlowBody"),
    dsTypography: document.getElementById("dsTypography"),
    dsIcons: document.getElementById("dsIcons"),
    componentLiveStage: document.getElementById("componentLiveStage"),

    // 06 User journeys
    journeysTitle: document.getElementById("journeysTitle"),
    journeysIntro: document.getElementById("journeysIntro"),
    personaTabs: document.getElementById("personaTabs"),
    personaPanel: document.getElementById("personaPanel"),
    journeyFigureLabel: document.getElementById("journeyFigureLabel"),
    journeyImage: document.getElementById("journeyImage"),
    journeyCaption: document.getElementById("journeyCaption"),
    expandJourneyBtn: document.getElementById("expandJourneyBtn"),

    // 07 Design system
    dsTitle: document.getElementById("dsTitle"),
    dsIntro: document.getElementById("dsIntro"),
    dsSwatches: document.getElementById("dsSwatches"),
    dsSpecs: document.getElementById("dsSpecs"),

    // 08 Components
    componentsTitle: document.getElementById("componentsTitle"),
    componentsIntro: document.getElementById("componentsIntro"),
    componentFilterTabs: document.getElementById("componentFilterTabs"),
    componentsGrid: document.getElementById("componentsGrid"),

    // 09 Product experience
    expTitle: document.getElementById("expTitle"),
    expIntro: document.getElementById("expIntro"),
    allScreensGallery: document.getElementById("allScreensGallery"),
    uiScreenTabs: document.getElementById("uiScreenTabs"),
    uiScreenThumbs: document.getElementById("uiScreenThumbs"),
    uiFigureLabel: document.getElementById("uiFigureLabel"),
    uiImage: document.getElementById("uiImage"),
    uiCaption: document.getElementById("uiCaption"),
    expandUiBtn: document.getElementById("expandUiBtn"),
    expHighlights: document.getElementById("expHighlights"),

    // 10 Responsive design
    respTitle: document.getElementById("respTitle"),
    respIntro: document.getElementById("respIntro"),
    breakpointTabs: document.getElementById("breakpointTabs"),
    breakpointDimLabel: document.getElementById("breakpointDimLabel"),
    responsiveDetailGrid: document.getElementById("responsiveDetailGrid"),

    // 11 Handoff & impact
    impactTitle: document.getElementById("impactTitle"),
    impactKpis: document.getElementById("impactKpis"),
    benchmarkTitle: document.getElementById("benchmarkTitle"),
    benchmarkLegend: document.getElementById("benchmarkLegend"),
    benchmarkBars: document.getElementById("benchmarkBars"),
    impactQuote: document.getElementById("impactQuote"),
    impactQuoteAuthor: document.getElementById("impactQuoteAuthor"),
    impactLearnings: document.getElementById("impactLearnings"),

    // Footer & Lightbox
    footerYear: document.getElementById("footerYear"),
    lightboxModal: document.getElementById("lightboxModal"),
    lightboxCounter: document.getElementById("lightboxCounter"),
    lightboxTitle: document.getElementById("lightboxTitle"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxCaption: document.getElementById("lightboxCaption"),
    lightboxCloseBtn: document.getElementById("lightboxCloseBtn"),
    lightboxPrevBtn: document.getElementById("lightboxPrevBtn"),
    lightboxNextBtn: document.getElementById("lightboxNextBtn"),
    toast: document.getElementById("toast")
  };

  function getStudy(id) {
    return (
      CASE_STUDIES_CONFIG.studies.find((s) => s.id === id) ||
      CASE_STUDIES_CONFIG.studies[0]
    );
  }

  function getGalleryItems(study) {
    const items = [
      {
        title: study.heroImage.figureLabel,
        src: study.heroImage.src,
        alt: study.heroImage.alt,
        caption: study.heroImage.caption
      },
      {
        title: "B2B Product Model - Licensing Flow",
        src: "assets/b2b-product-model.webp",
        alt: "B2B product model flow from LMS product provider through Product Licensing to Client organization and through Learning Access to Employee / learner",
        caption: "B2B licensing flow: LMS product provider licenses the platform to client organizations, who provision the Employee / Learner Portal for their workforce."
      },
      {
        title: "Product Structure - End-to-End User Flow",
        src: "assets/product-structure-userflow.webp",
        alt: "NexaLearn Employee Portal end-to-end user flow mapped across Core Learning, Learning Paths, Skills and Development, Full-Page Course Player, Timed Assessment, and Verified Certificates",
        caption: "Task-centered portal flow mapping the learner journey across Core Learning, Skills & Growth, Progress & Proof, and Workspace & Account."
      },
      {
        title: "Card Sorting - Open & Closed Synthesis (FigJam)",
        src: "assets/card-sorting-figjam.webp",
        alt: "FigJam open and closed card sorting synthesis board grouping 16 portal items into 4 IA clusters",
        caption: "Open & closed card sorting conducted on FigJam with 4 participants, achieving 94% average agreement across 4 primary IA clusters."
      }
    ];
    UX_ARTIFACTS_DATA.personas.forEach((p) => {
      items.push({
        title: `${p.badge} · ${p.name} (${p.roleTag})`,
        src: p.image,
        alt: p.imageAlt,
        caption: `${p.subtitle} - ${p.implication}`
      });
    });
    study.experience.screens.forEach((sc, idx) => {
      const num = String(idx + 1).padStart(2, "0");
      items.push({
        title: `${num} · ${sc.figureLabel}`,
        src: sc.src,
        alt: sc.alt,
        caption: sc.caption
      });
    });
    items.push({
      title: "Responsive Design - Desktop, Tablet & Mobile",
      src: "assets/responsive-dashboard-mockup.webp",
      alt: "Responsive layout wireframes across desktop, tablet, and mobile screens",
      caption: "Adaptive layout hierarchy across desktop (1440px), tablet (768px), and mobile (375px) viewports keeping core learner tasks clear."
    });
    items.push({
      title: "Figma Dev Mode - Developer Handoff",
      src: "assets/figma-dev-handoff.jpg",
      alt: "Figma Dev Mode developer handoff showing Auto Layout sizing, Outfit typography tokens, and hex color values for the NexaLearn Employee Dashboard",
      caption: "Engineering-ready Figma Dev Mode handoff exposing Auto Layout constraints (Fill × Hug), Outfit typography scales, spacing metrics, and semantic hex color tokens for direct front-end build."
    });
    return items;
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function updateRailIndicator(activeId, forceScroll) {
    let activeLink = null;
    document.querySelectorAll(".rail-link").forEach((link) => {
      const isMatch = link.dataset.section === activeId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) activeLink = link;
    });

    const isHorizontal = window.innerWidth <= 1024;
    if (activeLink && els.railActiveBar && !isHorizontal) {
      const top = activeLink.offsetTop;
      const height = activeLink.offsetHeight;
      els.railActiveBar.style.transform = `translateY(${top}px)`;
      els.railActiveBar.style.height = `${height}px`;
    }

    if (activeLink && isHorizontal && els.chapterRailNav && (forceScroll || state.lastActiveSectionId !== activeId)) {
      const nav = els.chapterRailNav;
      const targetLeft = activeLink.offsetLeft - (nav.clientWidth / 2) + (activeLink.offsetWidth / 2);
      nav.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }

    state.lastActiveSectionId = activeId;
  }


  function renderHeroPins(study) {
    els.heroPinsLayer.classList.toggle("is-hidden", !state.pinsVisible);
    els.togglePinsBtn.classList.toggle("is-active", state.pinsVisible);
    els.togglePinsBtn.setAttribute("aria-pressed", String(state.pinsVisible));
    els.togglePinsBtn.innerHTML = `<span class="pin-dot" aria-hidden="true"></span> UX Pins: ${state.pinsVisible ? "On" : "Off"}`;

    els.heroPinsLayer.innerHTML = study.heroPins
      .map(
        (pin) => `
        <button
          type="button"
          class="ux-pin ${state.activePinId === pin.id ? "is-selected" : ""}"
          style="left: ${pin.x}%; top: ${pin.y}%;"
          data-pin-id="${pin.id}"
          aria-label="Inspect UX note ${pin.id}: ${pin.title}"
        >
          ${pin.id}
        </button>
      `
      )
      .join("");

    if (!state.pinsVisible || !state.activePinId) {
      els.pinPopover.hidden = true;
      return;
    }

    const pin = study.heroPins.find((p) => p.id === state.activePinId);
    if (!pin) {
      els.pinPopover.hidden = true;
      return;
    }
    els.pinPopoverBadge.textContent = pin.id;
    els.pinPopoverTitle.textContent = pin.title;
    els.pinPopoverBody.textContent = pin.body;
    els.pinPopover.hidden = false;
    positionPinPopover(pin);
  }

  function positionPinPopover(pin) {
    const pop = els.pinPopover;
    const wrap = pop && pop.parentElement;
    if (!pop || !wrap || pop.hidden || !pin) return;

    const wrapW = wrap.clientWidth;
    const wrapH = wrap.clientHeight;
    if (wrapW <= 640) {
      pop.style.left = "8px";
      pop.style.right = "8px";
      if (pin.y > 52) {
        pop.style.top = "8px";
        pop.style.bottom = "auto";
      } else {
        pop.style.top = "auto";
        pop.style.bottom = "8px";
      }
      return;
    }

    const px = (pin.x / 100) * wrapW;
    const py = (pin.y / 100) * wrapH;
    const popW = pop.offsetWidth || 340;
    const popH = pop.offsetHeight || 130;
    const pad = 12;
    const gap = 22;

    let left;
    if (px + gap + popW <= wrapW - pad) {
      left = px + gap;
    } else if (px - gap - popW >= pad) {
      left = px - gap - popW;
    } else {
      left = Math.max(pad, Math.min(wrapW - popW - pad, px - popW / 2));
    }

    let top = py - 24;
    top = Math.max(pad, Math.min(wrapH - popH - pad, top));

    pop.style.right = "auto";
    pop.style.bottom = "auto";
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  }

  function renderStructureTabs(study) {
    if (!els.structureTabs || !els.structureDetail) return;
    const tabs = study.structure.tabs;
    if (!state.activeStructureTabId || !tabs.some((t) => t.id === state.activeStructureTabId)) {
      state.activeStructureTabId = tabs[0].id;
    }

    els.structureTabs.innerHTML = tabs
      .map(
        (t) => `
        <button
          type="button"
          class="stage-tab ${t.id === state.activeStructureTabId ? "is-active" : ""}"
          data-structure-id="${t.id}"
          role="tab"
          aria-selected="${t.id === state.activeStructureTabId}"
        >
          ${t.label}
        </button>
      `
      )
      .join("");

    const active = tabs.find((t) => t.id === state.activeStructureTabId) || tabs[0];
    els.structureDetail.innerHTML = active.summary;
  }

  function renderCardSorting() {
    if (!els.cardSortingBody) return;
    els.cardSortingBody.innerHTML = `
      <div class="figjam-board-wrap">
        <img
          id="cardSortingFigJamImg"
          src="assets/card-sorting-figjam.webp"
          alt="FigJam open and closed card sorting synthesis board grouping 16 portal items into 4 IA clusters: Core Learning (94%), Skills & Growth (88%), Progress & Proof (94%), and Workspace & Account (100%)"
          class="showcase-img figjam-board-img"
        />
      </div>
    `;
    const fjImg = document.getElementById("cardSortingFigJamImg");
    if (fjImg) {
      fjImg.addEventListener("click", () => openLightbox(3));
    }
  }

  function renderIaTree() {
    const ia = UX_ARTIFACTS_DATA.iaTree;
    els.iaTreeBody.innerHTML = `
      <div class="ia-root-node">${ia.root}</div>
      <div class="ia-connector-v" aria-hidden="true"></div>
      <div class="ia-branches-grid">
        ${ia.branches
          .map(
            (b) => `
            <div class="ia-branch">
              <div class="ia-l1-node">${b.l1}</div>
              <ul class="ia-l2-list">
                ${b.l2.map((child) => `<li>${child}</li>`).join("")}
              </ul>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }

  function renderUserFlow() {
    const uf = UX_ARTIFACTS_DATA.userFlow;
    els.userFlowBody.innerHTML = `
      <div class="flow-track">
        ${uf.steps
          .map(
            (st, i) => `
            <div class="flow-node ${st.type ? "is-" + st.type : ""}">
              <div class="flow-step-tag">${st.tag}</div>
              <div class="flow-node-title">${st.title}</div>
              <div class="flow-node-desc">${st.desc}</div>
            </div>
            ${i < uf.steps.length - 1 ? '<span class="flow-arrow" aria-hidden="true"><img class="flow-arrow-icon" src="assets/icons/arrow-right.svg" alt="" /></span>' : ""}
          `
          )
          .join("")}
      </div>
      <div class="flow-branches">
        ${uf.branches
          .map(
            (br) => `
            <div class="flow-node is-${br.type}">
              <div class="flow-step-tag">${br.tag}</div>
              <div class="flow-node-title">${br.title}</div>
              <div class="flow-node-desc">${br.desc}</div>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }

  function renderDesignSystemArtifacts() {
    els.dsSwatches.innerHTML = UX_ARTIFACTS_DATA.expandedColors
      .map(
        (tk) => `
        <button type="button" class="swatch-card" data-copy-hex="${tk.hex}" aria-label="Copy ${tk.name} ${tk.hex}">
          <div class="swatch-color" style="background: ${tk.hex};"></div>
          <div class="swatch-meta">
            <div class="swatch-name">${tk.name}</div>
            <div class="swatch-hex">${tk.hex}</div>
            <div class="swatch-role">${tk.role}</div>
          </div>
        </button>
      `
      )
      .join("");

    els.dsTypography.innerHTML = UX_ARTIFACTS_DATA.typographyScale
      .map(
        (t) => `
        <div class="type-row">
          <div class="type-meta">
            <strong>${t.name}</strong>
            ${t.font}
          </div>
          <div style="${t.style}">${t.sample}</div>
        </div>
      `
      )
      .join("");

    els.dsIcons.innerHTML = UX_ARTIFACTS_DATA.icons
      .map(
        (ic) => `
        <div class="icon-tile">
          <svg viewBox="0 0 24 24" aria-hidden="true">${ic.path}</svg>
          <span>${ic.label}</span>
        </div>
      `
      )
      .join("");
  }

  function renderLiveComponentSpecimen(catId) {
    if (catId === "cards") {
      els.componentLiveStage.innerHTML = `
        <div class="nl-spec-section">
          <div class="spec-label">LIVE SPECIMEN - DASHBOARD KPI STAT CARDS</div>
          <div class="nl-kpi-grid">
            <div class="nl-kpi-card">
              <div class="nl-kpi-icon is-brand" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              </div>
              <div class="nl-kpi-meta">
                <div class="nl-kpi-value">4</div>
                <div class="nl-kpi-label">Assigned Courses</div>
              </div>
            </div>
            <div class="nl-kpi-card">
              <div class="nl-kpi-icon is-info" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div class="nl-kpi-meta">
                <div class="nl-kpi-value">2</div>
                <div class="nl-kpi-label">In Progress</div>
              </div>
            </div>
            <div class="nl-kpi-card">
              <div class="nl-kpi-icon is-success" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
              </div>
              <div class="nl-kpi-meta">
                <div class="nl-kpi-value">1</div>
                <div class="nl-kpi-label">Completed</div>
              </div>
            </div>
            <div class="nl-kpi-card">
              <div class="nl-kpi-icon is-warning" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <div class="nl-kpi-meta">
                <div class="nl-kpi-value">1</div>
                <div class="nl-kpi-label">Due This Week</div>
              </div>
            </div>
          </div>
        </div>

        <div class="nl-spec-two-col">
          <div class="nl-spec-section">
            <div class="spec-label">LIVE SPECIMEN - PRIORITY SKILL GAP BAR</div>
            <div class="nl-surface-card">
              <div class="nl-row-head">
                <div class="nl-card-title">Zero-Trust Security Architecture</div>
                <span class="nl-pill-soft is-error">Gap: 3 (Cur 2 / Tgt 5)</span>
              </div>
              <div class="nl-progress-track" aria-label="40% proficiency toward target">
                <div class="nl-progress-fill is-brand" style="width: 40%;"></div>
              </div>
              <div class="nl-sub-meta">Role Target: Level 5 · Linked Course: Enterprise Information Security &amp; Zero Trust</div>
            </div>
          </div>

          <div class="nl-spec-section">
            <div class="spec-label">LIVE SPECIMEN - UPCOMING DEADLINES ROW</div>
            <div class="nl-surface-card nl-deadline-row">
              <div class="nl-deadline-info">
                <div class="nl-card-title">Enterprise Information Security &amp; Zero Trust</div>
                <div class="nl-deadline-meta">
                  <span class="nl-pill-soft is-warning">Due 2026-12-29</span>
                  <span class="nl-sub-meta">50% complete · Mandatory</span>
                </div>
              </div>
              <button type="button" class="nl-btn nl-btn-dark nl-btn-sm" data-spec-toast="Resumed Enterprise Information Security & Zero Trust">Resume</button>
            </div>
          </div>
        </div>
      `;
    } else if (catId === "modules") {
      els.componentLiveStage.innerHTML = `
        <div class="nl-modules-grid">
          <div class="nl-spec-section">
            <div class="spec-label">3-STATE COURSE CARD</div>
            <div class="nl-module-card">
              <div class="nl-row-head">
                <span class="nl-pill-soft is-brand">Security &amp; Compliance</span>
                <span class="nl-pill-solid is-brand">In Progress</span>
              </div>
              <div class="nl-module-title">Enterprise Information Security &amp; Zero Trust</div>
              <div class="nl-sub-meta">4 Modules · 2h 15m · Due 2026-12-29</div>
              <div class="nl-progress-block">
                <div class="nl-progress-labels">
                  <span>Progress</span>
                  <strong>50%</strong>
                </div>
                <div class="nl-progress-track"><div class="nl-progress-fill is-brand" style="width: 50%;"></div></div>
              </div>
              <div class="nl-card-actions">
                <button type="button" class="nl-btn nl-btn-secondary nl-btn-sm" data-spec-toast="Opened Course Details syllabus">Details</button>
                <button type="button" class="nl-btn nl-btn-primary nl-btn-sm" data-spec-toast="Resumed Course Player">Continue</button>
              </div>
            </div>
          </div>

          <div class="nl-spec-section">
            <div class="spec-label">DEVELOPMENT GOAL CARD</div>
            <div class="nl-module-card">
              <div class="nl-row-head">
                <span class="nl-pill-soft is-brand">Active Goal</span>
                <span class="nl-sub-meta">Target: 2026-12-31</span>
              </div>
              <div class="nl-module-title">Advance Zero-Trust Security Architecture to Level 5</div>
              <div class="nl-sub-meta">Current: Level 2 · 1 of 2 linked courses active</div>
              <div class="nl-progress-block">
                <div class="nl-progress-labels">
                  <span>Goal Attainment</span>
                  <strong>40%</strong>
                </div>
                <div class="nl-progress-track"><div class="nl-progress-fill is-brand" style="width: 40%;"></div></div>
              </div>
              <div class="nl-card-actions">
                <button type="button" class="nl-btn nl-btn-secondary nl-btn-sm" data-spec-toast="Updated goal milestone progress">Update Progress</button>
              </div>
            </div>
          </div>

          <div class="nl-spec-section">
            <div class="spec-label">VERIFIED CERTIFICATE CARD</div>
            <div class="nl-module-card nl-cert-card">
              <div class="nl-row-head">
                <span class="nl-pill-soft is-success">Verified</span>
                <span class="nl-cert-id">ID: NL-ACME-2026-8841</span>
              </div>
              <div class="nl-module-title">Multi-Tenant Cloud Architecture &amp; Resilience</div>
              <div class="nl-sub-meta">Issued 2026-11-18 · Score: 94% · Acme Global Technologies</div>
              <div class="nl-cert-ribbon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                <span>Official Enterprise Completion Credential</span>
              </div>
              <div class="nl-card-actions">
                <button type="button" class="nl-btn nl-btn-dark nl-btn-sm" data-spec-toast="Downloaded certificate NL-ACME-2026-8841">Download Certificate</button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      els.componentLiveStage.innerHTML = `
        <div class="nl-spec-section">
          <div class="spec-label">LIVE SPECIMEN - 5-VARIANT ACTION BUTTONS (8PX RADIUS · OUTFIT)</div>
          <div class="live-spec-row">
            <button type="button" class="nl-btn nl-btn-primary" data-spec-toast="Primary Indigo (#5758D6) action clicked">Continue Learning</button>
            <button type="button" class="nl-btn nl-btn-dark" data-spec-toast="Deep Indigo Dark (#25285B) step clicked">Next &rarr;</button>
            <button type="button" class="nl-btn nl-btn-secondary" data-spec-toast="Secondary outlined button clicked">Details</button>
            <button type="button" class="nl-btn nl-btn-ghost" data-spec-toast="Ghost text action clicked">Review Lessons First</button>
            <button type="button" class="nl-btn nl-btn-danger" data-spec-toast="Danger (#D9535D) logout action clicked">Logout</button>
          </div>
        </div>

        <div class="nl-spec-section">
          <div class="spec-label">LIVE SPECIMEN - SOFT &amp; SOLID STATUS BADGES</div>
          <div class="live-spec-row">
            <span class="nl-pill-soft is-brand">Security &amp; Compliance</span>
            <span class="nl-pill-soft is-success">Completed</span>
            <span class="nl-pill-soft is-warning">3 Pending</span>
            <span class="nl-pill-soft is-error">Gap: 3 (Cur 2 / Tgt 5)</span>
            <span class="nl-pill-soft is-neutral">Optional</span>
            <span class="nl-badge-divider" aria-hidden="true"></span>
            <span class="nl-pill-solid is-success">Completed</span>
            <span class="nl-pill-solid is-brand">In Progress</span>
            <span class="nl-pill-solid is-neutral">Not Started</span>
          </div>
        </div>

        <div class="nl-spec-section">
          <div class="spec-label">LIVE SPECIMEN - MY LEARNING FILTER TABS (INTERACTIVE)</div>
          <div class="nl-filter-tabs" role="tablist" aria-label="My Learning catalog filters">
            <button type="button" class="nl-filter-pill is-active" data-nl-filter="all" role="tab" aria-selected="true">All Courses (6)</button>
            <button type="button" class="nl-filter-pill" data-nl-filter="assigned" role="tab" aria-selected="false">Assigned Courses (4)</button>
            <button type="button" class="nl-filter-pill" data-nl-filter="inprogress" role="tab" aria-selected="false">In Progress (2)</button>
            <button type="button" class="nl-filter-pill" data-nl-filter="completed" role="tab" aria-selected="false">Completed (1)</button>
            <button type="button" class="nl-filter-pill" data-nl-filter="recommended" role="tab" aria-selected="false">Recommended (2)</button>
          </div>
        </div>
      `;

      const filterBar = els.componentLiveStage.querySelector(".nl-filter-tabs");
      if (filterBar) {
        filterBar.addEventListener("click", (e) => {
          const pill = e.target.closest(".nl-filter-pill");
          if (!pill) return;
          filterBar.querySelectorAll(".nl-filter-pill").forEach((b) => {
            b.classList.remove("is-active");
            b.setAttribute("aria-selected", "false");
          });
          pill.classList.add("is-active");
          pill.setAttribute("aria-selected", "true");
        });
      }
    }
  }

  function renderPersonas() {
    const personas = UX_ARTIFACTS_DATA.personas;
    if (!state.activePersonaId || !personas.some((p) => p.id === state.activePersonaId)) {
      state.activePersonaId = personas[0].id;
    }

    if (personas.length <= 1) { els.personaTabs.style.display = "none"; } else { els.personaTabs.style.display = ""; }
    els.personaTabs.innerHTML = personas
      .map(
        (p) => `
        <button
          type="button"
          class="persona-tab ${p.id === state.activePersonaId ? "is-active" : ""}"
          data-persona-id="${p.id}"
          role="tab"
          aria-selected="${p.id === state.activePersonaId}"
        >
          ${p.label}
        </button>
      `
      )
      .join("");

    const activeIndex = Math.max(0, personas.findIndex((p) => p.id === state.activePersonaId));
    const active = personas[activeIndex] || personas[0];
    const lightboxOffset = 4 + activeIndex;

    els.personaPanel.innerHTML = `
      <div class="persona-visual-wrap">
        <img
          src="${active.image}"
          alt="${active.imageAlt}"
          class="persona-visual-img"
          data-open-lightbox="${lightboxOffset}"
        />
        <div class="persona-visual-bar">
          <span class="mono-caption">${active.badge} · ${active.roleTag} - ${active.name}</span>
        </div>
      </div>
    `;
  }

  function renderComponents(study) {
    const cats = study.components.categories;
    if (!state.activeComponentCatId || !cats.some((c) => c.id === state.activeComponentCatId)) {
      state.activeComponentCatId = cats[0].id;
    }

    els.componentFilterTabs.innerHTML = cats
      .map(
        (c) => `
        <button
          type="button"
          class="seg-btn ${c.id === state.activeComponentCatId ? "is-active" : ""}"
          data-comp-cat="${c.id}"
          role="tab"
          aria-selected="${c.id === state.activeComponentCatId}"
        >
          ${c.label}
        </button>
      `
      )
      .join("");

    const active = cats.find((c) => c.id === state.activeComponentCatId) || cats[0];
    renderLiveComponentSpecimen(active.id);
    els.componentsGrid.innerHTML = active.items
      .map(
        (item) => `
        <article class="decision-card">
          <div class="decision-num">${item.num}</div>
          <h3>${item.title}</h3>
          <p>${item.body}</p>
        </article>
      `
      )
      .join("");
  }

  function renderExperienceScreens(study) {
    if (!els.allScreensGallery) return;
    const screens = study.experience.screens || [];
    els.allScreensGallery.innerHTML = screens
      .map(
        (sc, idx) => `
        <article class="screen-showcase-card" data-screen-index="${idx}">
          <div class="screen-card-head">
            <div class="screen-card-meta">
              <span class="screen-num-pill">${String(idx + 1).padStart(2, "0")}</span>
              <div>
                <h3 class="screen-card-title">${sc.label}</h3>
                <p class="screen-card-desc">${sc.caption}</p>
              </div>
            </div>
          </div>
          <div class="showcase-media-wrap screen-card-media">
            <img src="${sc.src}" alt="${sc.alt}" class="showcase-img" loading="lazy" />
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderResponsive(study) {
    const bps = study.responsive.breakpoints;
    if (!state.activeBreakpointId || !bps.some((b) => b.id === state.activeBreakpointId)) {
      state.activeBreakpointId = bps[0].id;
    }

    els.breakpointTabs.innerHTML = bps
      .map(
        (bp) => `
        <button
          type="button"
          class="seg-btn ${bp.id === state.activeBreakpointId ? "is-active" : ""}"
          data-bp-id="${bp.id}"
          role="tab"
          aria-selected="${bp.id === state.activeBreakpointId}"
        >
          ${bp.label}
        </button>
      `
      )
      .join("");

    const active = bps.find((b) => b.id === state.activeBreakpointId) || bps[0];
    els.breakpointDimLabel.textContent = active.dims;
    els.responsiveDetailGrid.innerHTML = active.cards
      .map(
        (c) => `
        <article class="decision-card">
          <div class="decision-num">${c.num}</div>
          <h3>${c.title}</h3>
          <p>${c.body}</p>
        </article>
      `
      )
      .join("");
  }

  function renderStudy(studyId) {
    state.activeStudyId = studyId;
    state.activePinId = null;
    state.activeStructureTabId = null;
    state.activePersonaId = null;
    state.activeComponentCatId = null;
    state.activeUiScreenIndex = 0;
    state.activeBreakpointId = null;

    const study = getStudy(studyId);

    document.title = `${study.shortLabel} - UX Case Study | ${PORTFOLIO_PROFILE.fullName}`;

    // 01 Overview
    els.heroTitle.innerHTML = study.titleAccent ? `${study.titleBefore}<span class="serif-accent">${study.titleAccent}</span>${study.titleAfter}` : `${study.titleBefore}${study.titleAfter}`;
    els.heroSubtitle.textContent = study.subtitle;
    els.metaStrip.innerHTML = study.meta
      .map(
        (m) => `
        <div>
          <div class="meta-item-label">${m.label}</div>
          <div class="meta-item-value">${m.value}</div>
        </div>
      `
      )
      .join("");
    els.heroFigureLabel.textContent = study.heroImage.figureLabel;
    els.heroImage.src = study.heroImage.src;
    els.heroImage.alt = study.heroImage.alt;
    els.heroCaption.textContent = study.heroImage.caption;
    renderHeroPins(study);

    // 02 B2B product model
    els.b2bTitle.textContent = study.b2bModel.title;
    els.b2bIntro.textContent = study.b2bModel.intro;
    if (els.b2bPillars) els.b2bPillars.innerHTML = study.b2bModel.pillars
      .map(
        (p) => `
        <article class="decision-card">
          <div class="decision-num">${p.num}</div>
          <h3>${p.title}</h3>
          <p>${p.body}</p>
        </article>
      `
      )
      .join("");
    if (els.b2bCalloutEyebrow) els.b2bCalloutEyebrow.textContent = study.b2bModel.calloutEyebrow;
    if (els.b2bCalloutText) els.b2bCalloutText.textContent = study.b2bModel.calloutText;

    // 03 Challenge
    if (els.challengeTitle) els.challengeTitle.textContent = study.challenge.title;
    if (els.challengeSummary) els.challengeSummary.textContent = study.challenge.summary;
    if (els.challengeDetail) els.challengeDetail.textContent = study.challenge.detail;
    if (els.frictionCards) els.frictionCards.innerHTML = study.challenge.frictions
      .map(
        (f) => `
        <article class="friction-card">
          <div class="friction-card-top">
            <span class="friction-title">${f.title}</span>
            <span class="severity-tag">${f.severity}</span>
          </div>
          <p class="friction-desc">${f.desc}</p>
        </article>
      `
      )
      .join("");
    if (els.hmwQuote) els.hmwQuote.textContent = study.challenge.hmw;

    // 04 My ownership
    els.ownershipTitle.textContent = study.ownership.title;
    els.ownershipIntro.textContent = study.ownership.intro;
    els.ownershipTags.innerHTML = study.ownership.tags
      .map((t) => `<span class="method-pill">${t}</span>`)
      .join("");
    els.ownershipGrid.innerHTML = study.ownership.items
      .map(
        (item) => `
        <article class="decision-card">
          <div class="decision-num">${item.num}</div>
          <h3>${item.title}</h3>
          <p>${item.body}</p>
        </article>
      `
      )
      .join("");

    // 05 Product structure
    if (els.structureTitle) els.structureTitle.textContent = study.structure.title;
    if (els.structureIntro) els.structureIntro.textContent = study.structure.intro;
    renderStructureTabs(study);
    if (els.structureModules) els.structureModules.innerHTML = study.structure.modules
      .map(
        (m) => `
        <article class="decision-card">
          <div class="decision-num">${m.num}</div>
          <h3>${m.title}</h3>
          <p>${m.body}</p>
        </article>
      `
      )
      .join("");

    // 06 User journeys
    els.journeysTitle.textContent = study.journeys.title;
    els.journeysIntro.textContent = study.journeys.intro;
    renderPersonas(study);

    renderCardSorting();
    renderIaTree();
    renderUserFlow();

    // 07 Design system
    els.dsTitle.textContent = study.designSystem.title;
    els.dsIntro.textContent = study.designSystem.intro;
    renderDesignSystemArtifacts();
    els.dsSpecs.innerHTML = study.designSystem.specs
      .map(
        (sp) => `
        <article class="decision-card">
          <div class="decision-num">${sp.num}</div>
          <h3>${sp.title}</h3>
          <p>${sp.body}</p>
        </article>
      `
      )
      .join("");

    // 08 Components
    els.componentsTitle.textContent = study.components.title;
    els.componentsIntro.textContent = study.components.intro;
    renderComponents(study);

    // 09 Product experience
    els.expTitle.textContent = study.experience.title;
    els.expIntro.textContent = study.experience.intro;
    renderExperienceScreens(study);
    els.expHighlights.innerHTML = study.experience.highlights
      .map(
        (h) => `
        <article class="decision-card">
          <div class="decision-num">${h.num}</div>
          <h3>${h.title}</h3>
          <p>${h.body}</p>
        </article>
      `
      )
      .join("");

    // 10 Responsive design
    els.respTitle.textContent = study.responsive.title;
    els.respIntro.textContent = study.responsive.intro;
    renderResponsive(study);

    // 11 Handoff & impact
    els.impactTitle.textContent = study.impact.title;
    els.impactKpis.innerHTML = study.impact.kpis
      .map(
        (k) => `
        <div class="kpi-card">
          <div class="kpi-value">${k.value}</div>
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-note">${k.note}</div>
        </div>
      `
      )
      .join("");
    if (els.benchmarkTitle) els.benchmarkTitle.textContent = study.impact.benchmarkTitle;
    if (els.benchmarkLegend) els.benchmarkLegend.textContent = study.impact.benchmarkLegend;
    if (els.benchmarkBars) els.benchmarkBars.innerHTML = study.impact.benchmarks
      .map(
        (b) => `
        <div>
          <div class="bench-row-head">
            <span>${b.label}</span>
            <span class="bench-delta">${b.delta}</span>
          </div>
          <div class="bench-track" aria-label="${b.label}: ${b.delta}">
            <div class="bench-bar-before" style="width: ${b.beforePct}%;"></div>
            <div class="bench-bar-after" style="width: ${b.afterPct}%;"></div>
          </div>
        </div>
      `
      )
      .join("");
    els.impactQuote.textContent = study.impact.quote;
    els.impactQuoteAuthor.textContent = study.impact.quoteAuthor;
    els.impactLearnings.innerHTML = study.impact.learnings
      .map((l) => `<li>${l}</li>`)
      .join("");


  }

  function openLightbox(index) {
    const gallery = getGalleryItems(getStudy(state.activeStudyId));
    state.lightboxIndex = (index + gallery.length) % gallery.length;
    state.lightboxOpen = true;
    const item = gallery[state.lightboxIndex];

    els.lightboxCounter.textContent = `${String(state.lightboxIndex + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
    els.lightboxTitle.textContent = item.title;
    els.lightboxImg.src = item.src;
    els.lightboxImg.alt = item.alt;
    els.lightboxCaption.textContent = item.caption;
    els.lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    state.lightboxOpen = false;
    els.lightboxModal.hidden = true;
    document.body.style.overflow = "";
  }

  function copyEmailToClipboard() {
    const email = PORTFOLIO_PROFILE.email;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(email)
        .then(() => showToast(`Copied ${email}`))
        .catch(() => fallbackCopy(email));
    } else {
      fallbackCopy(email);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      showToast(`Copied ${text}`);
    } catch (err) {
      showToast("Copy unavailable - select email directly");
    }
    document.body.removeChild(textarea);
  }

  let depthBars = [];
  let depthOutput = null;

  function initDepthIndicator() {
    const depthEl = document.getElementById("depth");
    if (!depthEl || depthEl.dataset.ready === "1") return;
    depthEl.dataset.ready = "1";
    const ticks = document.createElement("div");
    ticks.className = "depth-ticks";
    for (let i = 0; i < 26; i++) {
      ticks.appendChild(document.createElement("i"));
    }
    const output = document.createElement("span");
    output.className = "depth-output";
    output.textContent = "0%";
    depthEl.append(ticks, output);
    depthBars = Array.from(ticks.children);
    depthOutput = output;
  }

  function updateDepthIndicator(ratio) {
    if (!depthOutput) initDepthIndicator();
    if (!depthOutput || !depthBars.length) return;
    const clamped = Math.max(0, Math.min(1, ratio || 0));
    const pct = Math.round(clamped * 100);
    depthOutput.textContent = `${pct}%`;
    const activeCount = Math.round(clamped * (depthBars.length - 1));
    depthBars.forEach((bar, idx) => {
      bar.classList.toggle("passed", idx <= activeCount);
    });
  }

  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (els.topNav) els.topNav.classList.toggle("past", scrollY > 18);

    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
    if (els.scrollProgressBar) els.scrollProgressBar.style.width = `${progress}%`;
    updateDepthIndicator(progress / 100);

    const triggerY = window.innerWidth <= 1024 ? 190 : 170;
    let current = SECTION_IDS[0];
    for (const id of SECTION_IDS) {
      const sec = document.getElementById(id);
      if (sec && sec.getBoundingClientRect().top <= triggerY) {
        current = id;
      }
    }
    if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      current = SECTION_IDS[SECTION_IDS.length - 1];
    }
    updateRailIndicator(current);
  }

  function bindEvents() {
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", () => {
      handleScroll();
      if (state.pinsVisible && state.activePinId) {
        const pin = getStudy(state.activeStudyId).heroPins.find((p) => p.id === state.activePinId);
        if (pin) positionPinPopover(pin);
      }
    }, { passive: true });


    els.togglePinsBtn.addEventListener("click", () => {
      state.pinsVisible = !state.pinsVisible;
      if (!state.pinsVisible) state.activePinId = null;
      renderHeroPins(getStudy(state.activeStudyId));
    });

    els.heroPinsLayer.addEventListener("click", (e) => {
      const pinBtn = e.target.closest("[data-pin-id]");
      if (!pinBtn) return;
      const id = pinBtn.dataset.pinId;
      state.activePinId = state.activePinId === id ? null : id;
      renderHeroPins(getStudy(state.activeStudyId));
    });

    els.pinCloseBtn.addEventListener("click", () => {
      state.activePinId = null;
      renderHeroPins(getStudy(state.activeStudyId));
    });

    if (els.structureTabs) els.structureTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-structure-id]");
      if (!tab) return;
      state.activeStructureTabId = tab.dataset.structureId;
      renderStructureTabs(getStudy(state.activeStudyId));
    });

    els.personaTabs.addEventListener("click", (e) => {
      const tab = e.target.closest("[data-persona-id]");
      if (!tab) return;
      state.activePersonaId = tab.dataset.personaId;
      renderPersonas();
    });

    els.personaPanel.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-lightbox]");
      if (!trigger) return;
      openLightbox(Number(trigger.dataset.openLightbox) || 0);
    });

    els.componentFilterTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-comp-cat]");
      if (!btn) return;
      state.activeComponentCatId = btn.dataset.compCat;
      renderComponents(getStudy(state.activeStudyId));
    });

    const handleUiScreenPick = (e) => {
      const btn = e.target.closest("[data-ui-screen-idx]");
      if (!btn) return;
      state.activeUiScreenIndex = Number(btn.dataset.uiScreenIdx) || 0;
      renderExperienceScreens(getStudy(state.activeStudyId));
    };
    if (els.uiScreenTabs) els.uiScreenTabs.addEventListener("click", handleUiScreenPick);
    if (els.uiScreenThumbs) els.uiScreenThumbs.addEventListener("click", handleUiScreenPick);

    els.breakpointTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-bp-id]");
      if (!btn) return;
      state.activeBreakpointId = btn.dataset.bpId;
      renderResponsive(getStudy(state.activeStudyId));
    });

    els.openHeroLightboxBtn.addEventListener("click", () => openLightbox(0));
    if (els.expandHeroBtn) els.expandHeroBtn.addEventListener("click", () => openLightbox(0));

    // Unified page-wide image click -> Lightbox gallery (01..N)
    const heroMediaWrap = document.querySelector("#heroShowcaseFrame .showcase-media-wrap");
    if (heroMediaWrap) {
      heroMediaWrap.addEventListener("click", (e) => {
        if (e.target.closest(".ux-pin, .pin-popover")) return;
        openLightbox(0);
      });
    }
    const b2bImg = document.getElementById("b2bModelImage");
    if (b2bImg) {
      b2bImg.style.cursor = "zoom-in";
      b2bImg.addEventListener("click", () => openLightbox(1));
    }
    const structImg = document.getElementById("structureImage");
    if (structImg) {
      structImg.addEventListener("click", () => openLightbox(2));
    }
    if (els.personaPanel) {
      els.personaPanel.addEventListener("click", (e) => {
        if (e.target.closest(".persona-photo-img")) {
          const pIdx = Math.max(0, UX_ARTIFACTS_DATA.personas.findIndex((p) => p.id === state.activePersonaId)); openLightbox(4 + pIdx);
        }
      });
    }
    const respImg = document.getElementById("responsiveWireframeImg");
    if (respImg) {
      respImg.addEventListener("click", () => {
        const study = getStudy(state.activeStudyId);
        const idx = 4 + UX_ARTIFACTS_DATA.personas.length + study.experience.screens.length;
        openLightbox(idx);
      });
    }
    const devHandoffImg = document.getElementById("devHandoffImg");
    if (devHandoffImg) {
      devHandoffImg.addEventListener("click", () => {
        const study = getStudy(state.activeStudyId);
        const idx = getGalleryItems(study).length - 1;
        openLightbox(idx);
      });
    }

    if (els.expandJourneyBtn) els.expandJourneyBtn.addEventListener("click", () => openLightbox(1));
    if (els.allScreensGallery) {
      els.allScreensGallery.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-expand-screen]");
        const img = e.target.closest(".screen-card-media img");
        if (!btn && !img) return;
        const card = (btn || img).closest(".screen-showcase-card");
        const idx = parseInt(
          (btn && btn.getAttribute("data-expand-screen")) ||
          (card && card.getAttribute("data-screen-index")) ||
          "0",
          10
        );
        const offset = 4 + UX_ARTIFACTS_DATA.personas.length;
        openLightbox(offset + idx);
      });
    }

    if (els.expandUiBtn) els.expandUiBtn.addEventListener("click", () => openLightbox(2 + state.activeUiScreenIndex));

    els.lightboxCloseBtn.addEventListener("click", closeLightbox);
    els.lightboxPrevBtn.addEventListener("click", () =>
      openLightbox(state.lightboxIndex - 1)
    );
    els.lightboxNextBtn.addEventListener("click", () =>
      openLightbox(state.lightboxIndex + 1)
    );

    // Touch swipe navigation inside lightbox on mobile
    const lightboxStage = els.lightboxModal ? els.lightboxModal.querySelector(".lightbox-stage") : null;
    if (lightboxStage) {
      let touchStartX = 0;
      let touchStartY = 0;
      lightboxStage.addEventListener("touchstart", (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });
      lightboxStage.addEventListener("touchend", (e) => {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          openLightbox(state.lightboxIndex + (dx < 0 ? 1 : -1));
        }
      }, { passive: true });
    }
    els.lightboxModal.addEventListener("click", (e) => {
      if (e.target === els.lightboxModal) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!state.lightboxOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
    });


    // Top Nav NexaLearn Logo -> Smooth Scroll to Top
    const navProjectTopLink = document.getElementById("navProjectTopLink");
    if (navProjectTopLink) {
      navProjectTopLink.addEventListener("click", (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
        const navEl = document.getElementById("main-nav");
        const hdrEl = document.getElementById("site-header");
        const btnEl = document.getElementById("menuButton");
        if (navEl && navEl.classList.contains("open")) {
          navEl.classList.remove("open");
          if (hdrEl) hdrEl.classList.remove("menu-open");
          if (btnEl) btnEl.setAttribute("aria-expanded", "false");
        }
      });
    }

    // Mobile Menu Toggle (exact version 7.3 behavior)
    const siteHeader = document.getElementById("site-header");
    const menuBtn = document.getElementById("menuButton") || document.querySelector(".menu-button");
    const mainNav = document.getElementById("main-nav");
    if (menuBtn && mainNav) {
      const setOpen = (open) => {
        mainNav.classList.toggle("open", open);
        if (siteHeader) siteHeader.classList.toggle("menu-open", open);
        menuBtn.setAttribute("aria-expanded", String(open));
      };
      menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(!mainNav.classList.contains("open"));
      });
      mainNav.addEventListener("click", (e) => {
        if (e.target.closest("a")) setOpen(false);
      });
      document.addEventListener("click", (e) => {
        if (mainNav.classList.contains("open") && siteHeader && !siteHeader.contains(e.target)) {
          setOpen(false);
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mainNav.classList.contains("open")) {
          setOpen(false);
          menuBtn.focus();
        }
      });
    }

    // Version 7.3 Inline Copy Buttons for Email & Phone
    document.querySelectorAll("[data-copy-value]").forEach((btn) => {
      let timer;
      btn.addEventListener("click", () => {
        const val = btn.dataset.copyValue;
        const row = btn.closest("[data-copy-row]");
        const tip = row ? row.querySelector(".copy-tip") : null;
        const done = () => {
          clearTimeout(timer);
          if (tip) tip.textContent = "Copied";
          if (row) row.classList.add("copied");
          showToast(`Copied ${val}`);
          timer = setTimeout(() => {
            if (tip) tip.textContent = "";
            if (row) row.classList.remove("copied");
          }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(done).catch(() => { fallbackCopy(val); done(); });
        } else {
          fallbackCopy(val);
          done();
        }
      });
    });

    if (els.cardSortToggle) els.cardSortToggle.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sort-view]");
      if (!btn) return;
      state.cardSortView = btn.dataset.sortView;
      renderCardSorting();
    });

    els.dsSwatches.addEventListener("click", (e) => {
      const card = e.target.closest("[data-copy-hex]");
      if (!card) return;
      const hex = card.dataset.copyHex;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(() => showToast(`Copied ${hex}`)).catch(() => fallbackCopy(hex));
      } else {
        fallbackCopy(hex);
      }
    });

    els.componentLiveStage.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-spec-toast]");
      if (!btn) return;
      showToast(btn.dataset.specToast);
    });
  }


  function initScrollReveal() {
    if (
      typeof window.IntersectionObserver !== "function" ||
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }

    const targets = new Set();
    const mark = (el, type, delayMs = 0) => {
      if (!el || targets.has(el) || el.closest("#overview") || el.closest("[data-reveal]")) return;
      el.setAttribute("data-reveal", type);
      if (delayMs > 0) el.style.setProperty("--reveal-delay", `${delayMs}ms`);
      targets.add(el);
    };

    // Option 2: Apple-style subtle scale-in for product screens, diagrams, mockups & showcase frames
    const visualSelectors = [
      ".showcase-frame",
      ".all-screens-stack > *",
      ".responsive-wireframe-card",
      ".persona-sheet",
      ".ui-explorer"
    ];
    document.querySelectorAll(visualSelectors.join(",")).forEach((el) => {
      mark(el, "scale-in", 0);
    });

    // Option 1: Staggered editorial fade-up for card grids (60ms stagger, capped at 360ms)
    const gridSelectors = [
      ".challenge-grid",
      ".two-col-grid",
      ".token-swatch-grid",
      ".icon-specimen-grid",
      ".ds-spec-grid",
      ".kpi-grid",
      ".reflection-grid"
    ];
    document.querySelectorAll(gridSelectors.join(",")).forEach((grid) => {
      if (grid.closest("#overview") || grid.closest("#componentLiveStage") || grid.closest("[data-reveal]")) return;
      Array.from(grid.children).forEach((child, idx) => {
        mark(child, "fade-up", Math.min(idx * 60, 360));
      });
    });

    // Option 1: Editorial fade-up for section headers, callouts, quotes, panels & footer blocks
    const blockSelectors = [
      ".section-header",
      ".scope-callout",
      ".ia-tree",
      ".type-scale-list",
      ".responsive-explorer",
      ".editorial-quote",
      "#contact .footer-copy",
      "#contact .footer-contact"
    ];
    document.querySelectorAll(blockSelectors.join(",")).forEach((el) => {
      mark(el, "fade-up", 0);
    });

    if (!targets.size) return;

    const remaining = new Set(targets);

    const revealEl = (el) => {
      if (!remaining.has(el)) return;
      el.classList.add("is-revealed");
      remaining.delete(el);
      if (observer) observer.unobserve(el);
    };

    const sweepVisible = () => {
      if (!remaining.size) return;
      const cutoff = (window.innerHeight || 900) * 0.96;
      remaining.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          revealEl(el);
        }
      });
    };

    let observer = null;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealEl(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -24px 0px" }
    );

    sweepVisible();
    document.body.classList.add("has-scroll-reveal");

    remaining.forEach((el) => observer.observe(el));

    // Lightweight scroll sweep ensures fast jump-scrolls never leave any passed element hidden
    let sweepQueued = false;
    window.addEventListener("scroll", () => {
      if (sweepQueued || !remaining.size) return;
      sweepQueued = true;
      requestAnimationFrame(() => {
        sweepQueued = false;
        sweepVisible();
      });
    }, { passive: true });
  }

  function init() {
    els.brandLink.textContent = PORTFOLIO_PROFILE.designerName;
    els.footerYear.textContent = String(new Date().getFullYear());

    renderStudy(state.activeStudyId);
    initScrollReveal();
    bindEvents();
    handleScroll();
  }

  init();
})();
