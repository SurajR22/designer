/**
 * ============================================================================
 * CASE_STUDIES_CONFIG - Centralized 11-Section Portfolio Case Study Data
 * ============================================================================
 * Covers all 11 chapters:
 * 01 Overview · 02 B2B product model · 03 Challenge · 04 My ownership ·
 * 05 Product structure · 06 User journeys · 07 Design system · 08 Components ·
 * 09 Product experience · 10 Responsive design · 11 Handoff & impact
 */

const PORTFOLIO_PROFILE = {
  designerName: "Suraj R.",
  fullName: "Suraj Ramesh",
  portfolioUrl: "https://surajr22.github.io/designer/index.html",
  email: "surajramesh.ux@gmail.com",
  location: "Chennai, India"
};

const CASE_STUDIES_CONFIG = {
  defaultStudyId: "nexalearn-lms",
  studies: [
    {
      id: "nexalearn-lms",
      shortLabel: "NexaLearn LMS",
      eyebrow: "01 / OVERVIEW - ENTERPRISE B2B LMS",
      titleBefore: "NexaLearn: Enterprise Employee Learning & Skills Portal",
      titleAccent: "",
      titleAfter: "",
      subtitle:
        "An end-to-end B2B employee learning portal that unifies course discovery, structured learning paths, and skill-gap tracking in one workspace. Backed by a modular design system, it turns fragmented corporate training and competency metrics into clear, self-directed learner workflows.",
      meta: [
        { label: "Role", value: "UI/UX Designer" },
        { label: "Product", value: "NexaLearn Employee Portal" },
        { label: "Scope", value: "End-to-End UX, Design System & Code" },
        { label: "Tools", value: "Figma, HTML, CSS, JavaScript" }
      ],
      heroImage: {
        src: "assets/nexalearn-dashboard.webp",
        alt: "NexaLearn Employee Portal Dashboard with 4 KPI cards, Continue Learning card, Upcoming Deadlines, and 8-item indigo sidebar",
        figureLabel: "EMPLOYEE PORTAL DASHBOARD",
        caption:
          "Live NexaLearn Employee Portal Dashboard built with Outfit typography and indigo/violet design tokens - uniting 4 KPI cards, Continue Learning, Upcoming Deadlines, and Overall Learning Progress."
      },
      heroPins: [
        {
          id: "01",
          x: 9,
          y: 31,
          title: "Flat 8-Item Navigation",
          body: "Collapsible 256px sidebar anchoring Acme Global Technologies tenant context with Dashboard, My Learning, Skills & Development, Learning Paths, My Progress, Certificates, Notifications, and My Profile."
        },
        {
          id: "02",
          x: 47,
          y: 31,
          title: "4-Card KPI Telemetry Row",
          body: "Glanceable stat cards for Assigned Courses (4), In Progress (2), Completed (1), and Due This Week (1) with semantic indigo, emerald, and amber icons."
        },
        {
          id: "03",
          x: 42,
          y: 74,
          title: "One-Click Continue Learning",
          body: "Featured active course card (Enterprise Information Security & Zero Trust · 50% complete) jumping directly into the dedicated full-page course player."
        },
        {
          id: "04",
          x: 82,
          y: 56,
          title: "Upcoming Deadlines & Announcements",
          body: "Prioritized 3 Pending due-date list with inline Resume actions paired with company-wide certification announcements."
        }
      ],
      b2bModel: {
        title: "Built for multi-tenant B2B enterprises, focused squarely on the employee experience.",
        intro:
          "In enterprise B2B SaaS, administrators buy the platform, but retention depends on whether employees actually finish assigned training without friction.",
        pillars: [
          {
            num: "TENANT CONTEXT",
            title: "Organization-Branded Portals",
            body: "Each client (e.g., Acme Global Technologies) gets a dedicated Employee Portal banner, assigned compliance tracks, and verifiable corporate credentials."
          },
          {
            num: "ROLE FRAMEWORKS",
            title: "Competency-Mapped Upskilling",
            body: "Courses and certification tracks tie directly into job-level skill targets (such as Senior Product Engineer) rather than acting as isolated checklists."
          },
          {
            num: "COMPLIANCE RIGOR",
            title: "Auditable Assessments & CPD",
            body: "Timed exams track attempt caps, passing thresholds, and expiring certificates so L&D teams stay audit-ready automatically."
          }
        ],
        calloutEyebrow: "STRATEGIC PRODUCT SCOPING",
        calloutText:
          "Rather than cramming admin authoring controls into the learner workspace, we intentionally scoped NexaLearn's primary surface around the Employee Portal - keeping daily learning calm, fast, and distraction-free."
      },
      challenge: {
        title: "Legacy corporate portals bury employees in compliance noise and disconnected menus.",
        summary:
          "Employees frequently opened their LMS only when overdue notices arrived - facing repetitive 'Mandatory' warning flags, dense tables, and zero visibility into how training built career skills.",
        detail:
          "The challenge was balancing strict enterprise requirements (attempt tracking, passing thresholds, certificate expiry dates, SCORM simulations) with consumer-grade visual calm.",
        frictions: [
          {
            title: "Badge & Alert Fatigue",
            severity: "Visual Noise",
            desc: "Stacked 'Mandatory', 'Overdue', and category tags cluttered course thumbnails and slowed down visual scanning."
          },
          {
            title: "Siloed Progress & Role Gaps",
            severity: "Core Friction",
            desc: "Learners couldn't see how finishing a Zero Trust or GDPR module closed specific competency gaps for their role."
          },
          {
            title: "Opaque Exam & Credential States",
            severity: "Task Friction",
            desc: "Duration limits, remaining exam attempts, and printable PDF certificates lived behind inconsistent legacy tables."
          }
        ],
        hmw:
          "How might we transform mandatory B2B compliance and technical upskilling into an intuitive, motivating portal where every employee's next action is effortless?"
      },
      ownership: {
        title: "End-to-end design ownership from product scoping to interactive front-end delivery.",
        intro:
          "I owned the full UX lifecycle for the NexaLearn Employee Portal, bridging information architecture, high-craft UI systems, and a working data-driven HTML/CSS/JS prototype.",
        tags: [
          "Product Scoping",
          "Information Architecture",
          "Design System & Tokens",
          "Component Library",
          "Interactive Prototype",
          "Front-End Handoff"
        ],
        items: [
          {
            num: "01 · UX STRATEGY",
            title: "Scope & Status Taxonomy",
            body: "Defined the Employee Portal boundaries, removed redundant mandatory flags, and standardized the 3-state course status model across Dashboard and My Learning."
          },
          {
            num: "02 · VISUAL CRAFT",
            title: "Ambient Surface & Visual Hierarchy",
            body: "Crafted the #F8F8FC canvas, Urbanist typographic scale, deep indigo (#25285B) & brand violet (#5758D6) tokens, 12px/8px radii, and semantic status system."
          },
          {
            num: "03 · INTERACTION",
            title: "Full-Page Learning & Exam Flows",
            body: "Architected the expandable Learning Paths timeline, dedicated full-page course player layout, timed assessment ledger, and verified credential cards."
          },
          {
            num: "04 · ENGINEERING BRIDGE",
            title: "Modular Data-Driven Prototype",
            body: "Built a clean, zero-base64 front-end architecture driven by a centralized js/data.js configuration file for effortless stakeholder demos and dev handoff."
          }
        ]
      },
      structure: {
        title: "A flat, predictable navigation architecture organized around learner intent.",
        intro:
          "Every portal view sits one click deep in the persistent left Learning Menu - eliminating hidden sub-menus while preserving tenant identity and global search.",
        tabs: [
          {
            id: "nav",
            label: "01. Primary Learning Menu",
            summary:
              "<strong>Structure:</strong> Persistent left rail housing Tenant Card -> Dashboard, My Learning (with active count badge), Learning Paths, Assessments, Training Calendar, My Certificates, My Skills, and AI Learning Assistant."
          },
          {
            id: "header",
            label: "02. Global Utility Bar",
            summary:
              "<strong>Structure:</strong> Collapsible sidebar toggle, unified search bar across assigned courses/paths/assessments, notification drawer trigger, and role-anchored employee profile switcher."
          },
          {
            id: "canvas",
            label: "03. Modular Card Canvas",
            summary:
              "<strong>Structure:</strong> Responsive content canvas floating white cards on a subtle mist-to-sky gradient - adapting seamlessly between 3-column course grids, two-column timelines, and data tables."
          }
        ],
        modules: [
          {
            num: "MODULE 01",
            title: "Dashboard & My Learning",
            body: "Immediate lesson resumption, 3 KPI telemetry cards, weekly focus bar chart, Ask NexaLearn AI coach, and filterable course grid."
          },
          {
            num: "MODULE 02",
            title: "Learning Paths & Player",
            body: "Assigned certification tracks with expandable 6-module timelines, SCORM simulations, track progress donut, streaks, and CPD rewards."
          },
          {
            num: "MODULE 03",
            title: "Exams, Credentials & Skills",
            body: "Timed evaluation table with attempt tracking, verified print-ready PDF certificates, and Senior Product Engineer competency gap bars."
          }
        ]
      },
      journeys: {
        title: "Designing around real daily study windows and certification milestones.",
        intro:
          "Each primary journey minimizes clicks between intent and completion - whether an employee has 15 minutes between meetings or is preparing for a formal compliance exam.",
        personas: [
    {
      id: "meera",
      badge: "PERSONA",
      label: "Meera Krishnan (Compliance Learner)",
      name: "Meera Krishnan",
      roleTag: "COMPLIANCE LEARNER",
      subtitle: "Senior Operations Analyst · 6+ Years · Desktop & Mobile",
      image: "assets/persona-meera-krishnan.webp",
      imageAlt: "Meera Krishnan Senior Operations Analyst persona card detailing Core Goals, Pain Points, and UX Design Implication",
      implication: "Prioritize a dedicated Upcoming Deadlines rail and a one-click Continue Learning card directly on the Dashboard, supported by 3-state filters (Assigned, In Progress, Completed) in My Learning so urgent training requires zero searching.",
      goals: [
        "Spot mandatory compliance courses (Security, GDPR, DPDP) and urgent deadlines the moment she logs in.",
        "Resume partially completed modules in one click without losing her place.",
        "Download completion certificates quickly for internal audits and manager check-ins."
      ],
      painPoints: [
        "Wastes time digging through massive course catalogs to separate mandatory assignments from optional content.",
        "Misses approaching due dates when reminders are buried in email threads instead of the portal.",
        "Loses momentum when courses require multiple steps just to return to the last active lesson."
      ]
    }
  ],
        image: {
          src: "assets/nexalearn-paths.webp",
          alt: "NexaLearn Learning Paths screen showing Enterprise Security & Cloud Resilience Track and Staff Engineering & Technical Leadership Track",
          figureLabel: "LEARNING PATHS & CERTIFICATION TRACKS",
          caption:
            "Role-aligned Learning Paths pairing Required Track (Enterprise Security & Cloud Resilience, 67% complete) and Career Growth (Staff Engineering & Technical Leadership) with clear course counts and time estimates."
        }
      },
      designSystem: {
        title: "A calm, high-contrast indigo & violet token system engineered for daily enterprise use.",
        intro:
          "Built on Outfit typography, Lucide icons, Chart.js analytics, deep indigo (#25285B) primary anchors, electric indigo (#5758D6) brand actions, soft violet surfaces (#F8F8FC / #F0EFFF), and 12px card / 8px button geometry.",
        swatches: [
          { name: "Primary Indigo", hex: "#25285B" },
          { name: "Brand / Info", hex: "#5758D6" },
          { name: "Violet Accent", hex: "#9278E8" },
          { name: "Success", hex: "#23966B" }
        ],
        specs: [
          {
            num: "BRAND & SURFACES",
            title: "Indigo Hierarchy on Soft Violet Canvas",
            body: "Primary (#25285B) and Brand (#5758D6) drive focus and actions over #F8F8FC backgrounds, pure #FFFFFF surfaces, #F0EFFF muted fills, and #E7E6F2 hairline borders."
          },
          {
            num: "TYPOGRAPHY & RADII",
            title: "Outfit Type Scale + 12px / 8px Geometry",
            body: "Primary ink (#24243A) and secondary ink (#6B6B85) pair with tabular figures, 12px card corners (--radius-card), and 8px button corners (--radius-button)."
          },
          {
            num: "SEMANTIC TOKENS",
            title: "Zero-Ambiguity Status System",
            body: "Success (#23966B) signals Completed / Passed; Info (#5758D6) signals In Progress; Warning (#E6A23C) flags due-soon exams; Error (#D9535D) highlights validation or overdue states."
          }
        ]
      },
      components: {
        title: "Reusable, data-driven UI components built for consistency across every module.",
        intro:
          "Every button, status badge, filter tab, KPI card, and credential module follows the exact spacing, color, and Outfit typography grammar used across the NexaLearn Employee Portal.",
        categories: [
          {
            id: "controls",
            label: "Buttons, Badges & Filters",
            items: [
              {
                num: "COMP 01",
                title: "5-Variant Action Buttons",
                body: "8px-radius button hierarchy pairing Primary Indigo (#5758D6), Deep Indigo Dark (#25285B), Secondary bordered white, Ghost text, and Danger red (#D9535D) for unambiguous action priority."
              },
              {
                num: "COMP 02",
                title: "Soft & Solid Status Badges",
                body: "Dual-weight pill system: soft tinted category and metadata pills (Brand, Success, Warning, Error, Neutral) paired with solid status badges (Completed, In Progress, Not Started) on course cards."
              },
              {
                num: "COMP 03",
                title: "My Learning Filter Tabs",
                body: "Horizontal pill filter bar (All Courses, Assigned, In Progress, Completed, Recommended) with inline counts and active deep-indigo (#25285B) fill for instant catalog slicing."
              }
            ]
          },
          {
            id: "cards",
            label: "KPI & Progress Cards",
            items: [
              {
                num: "COMP 04",
                title: "Dashboard KPI Stat Cards",
                body: "Four 12px-radius summary tiles (Assigned Courses, In Progress, Completed, Due This Week) combining tabular Outfit numerals with semantic 40×40 Lucide icon badges."
              },
              {
                num: "COMP 05",
                title: "Priority Skill Gap Bar",
                body: "Compact competency row showing current vs. target proficiency (Gap: 3 · Cur 2 / Tgt 5) with a semantic red gap pill and horizontal progress track linked to recommended courses."
              },
              {
                num: "COMP 06",
                title: "Upcoming Deadlines Row",
                body: "Scannable compliance reminder strip surfacing due date, completion percentage, and a right-aligned Resume CTA so employees act on urgent training in one click."
              }
            ]
          },
          {
            id: "modules",
            label: "Courses, Skills & Credentials",
            items: [
              {
                num: "COMP 07",
                title: "3-State Course Card",
                body: "12px-radius card uniting category badge, solid status pill, duration metadata, completion progress bar, and paired Details / Continue actions across the My Learning catalog."
              },
              {
                num: "COMP 08",
                title: "Development Goal Card",
                body: "Self-directed career goal module displaying target proficiency milestone, deadline date, active status pill, and live completion progress inside the Skills & Development hub."
              },
              {
                num: "COMP 09",
                title: "Verified Certificate Card",
                body: "Framed credential showcase with Verified badge, unique Credential ID (NL-ACME-2026-8841), issue date, and one-click Download Certificate button."
              }
            ]
          }
        ]
      },
      experience: {
        title: "Complete end-to-end product experience across all 13 screens.",
        intro:
          "Every screen of the NexaLearn Employee Portal - from SSO login and daily dashboard telemetry to the full-page multi-format course player, timed assessments, Skills & Development hub, and verified certificates. Click any screen to inspect full-size.",
        screens: [
          {
            id: "login",
            label: "Employee SSO Login",
            figureLabel: "Employee SSO Login",
            src: "assets/nexalearn-login.png",
            alt: "NexaLearn Employee Portal SSO Login screen with brand identity and one-click sign in",
            caption:
              "Clean enterprise sign-in entry point branded for Acme Global Technologies, guiding employees straight into their personalized learning workspace with zero setup friction."
          },
          {
            id: "dashboard",
            label: "Employee Dashboard",
            figureLabel: "Employee Dashboard",
            src: "assets/nexalearn-dashboard.webp",
            alt: "NexaLearn Employee Dashboard with 4 KPI cards, Continue Learning card, Upcoming Deadlines, and Overall Learning Progress",
            caption:
              "Action-first home screen pairing 4 KPI stat cards (Assigned Courses, In Progress, Completed, Due This Week) with one-click Continue Learning, Upcoming Deadlines, and Company Announcements."
          },
          {
            id: "mylearning",
            label: "My Learning Catalog",
            figureLabel: "My Learning Catalog",
            src: "assets/nexalearn-mylearning.webp",
            alt: "NexaLearn My Learning course catalog with status filter pills and 3-state course cards",
            caption:
              "Filterable library of assigned and recommended courses using calm 3-state status badges (In Progress, Completed, Not Started), category chips, progress bars, and instant Resume/Details actions."
          },
          {
            id: "course-details",
            label: "Course Details & Syllabus",
            figureLabel: "Course Details & Syllabus",
            src: "assets/nexalearn-course-details.webp",
            alt: "NexaLearn Course Details overview showing learning objectives, module breakdown, and downloadable resources",
            caption:
              "Structured pre-enrollment and syllabus overview clarifying learning objectives, lesson durations, completion progress, downloadable resources, and assessment passing requirements."
          },
          {
            id: "video-player",
            label: "Course Video Learning Player",
            figureLabel: "Course Video Learning Player",
            src: "assets/nexalearn-video-player.webp",
            alt: "NexaLearn full-page video learning player with closed captions, playback speed, scrubber bar, and collapsible course curriculum sidebar",
            caption:
              "Distraction-free video learning workspace featuring resume timestamps, live [CC] captions, playback speed & fullscreen controls, Overview/Notes/Resources tabs, and a collapsible lesson sidebar."
          },
          {
            id: "player",
            label: "Course Text & Reading Player",
            figureLabel: "Course Text & Reading Player",
            src: "assets/nexalearn-player.webp",
            alt: "NexaLearn full-page Course Text and Reading Player with scannable lesson sections, syllabus sidebar, bookmark toggle, and assessment launch",
            caption:
              "Structured text lesson view inside the full-page course player featuring scannable reading sections, Previous/Next and Mark as Complete controls, a collapsible Course Content syllabus, Bookmark toggle, and a direct Start Assessment handoff."
          },
          {
            id: "assessment",
            label: "Timed Assessment",
            figureLabel: "Timed Assessment",
            src: "assets/nexalearn-assessment.webp",
            alt: "NexaLearn Timed Assessment screen with question counter, passing score threshold, and interactive options",
            caption:
              "Focused evaluation interface displaying passing threshold (80%), question progress, and clear option cards with automatic scoring and instant pass/retry feedback."
          },
          {
            id: "skills",
            label: "Skills & Development",
            figureLabel: "Skills & Development",
            src: "assets/nexalearn-skills.webp",
            alt: "NexaLearn Skills & Development hub showing 10 skills, Priority Skill Gaps, and Active Development Goals",
            caption:
              "Dedicated growth workspace spanning Overview, My Skills, Skill Gap Analysis, Recommended Learning, Development Goals, and Skills Progress to connect daily courses with role mastery."
          },
          {
            id: "paths",
            label: "Learning Paths",
            figureLabel: "Learning Paths",
            src: "assets/nexalearn-paths.webp",
            alt: "NexaLearn Learning Paths screen showing Required Compliance and Career Growth tracks",
            caption:
              "Role-aligned certification tracks distinguishing Required Compliance tracks from Career Growth sequences, complete with ordered course counts, estimated hours, and track progress bars."
          },
          {
            id: "progress",
            label: "My Progress & Analytics",
            figureLabel: "My Progress & Analytics",
            src: "assets/nexalearn-progress.webp",
            alt: "NexaLearn My Progress analytics view with learning hours, completion velocity, and course status breakdown",
            caption:
              "Consolidated telemetry dashboard summarizing logged learning hours, completion rate, active streaks, and individual course readiness for quarterly self-reviews."
          },
          {
            id: "certificates",
            label: "Verified Certificates",
            figureLabel: "Verified Certificates",
            src: "assets/nexalearn-certificates.webp",
            alt: "NexaLearn Verified Certificates library displaying earned corporate credentials with IDs and PDF download actions",
            caption:
              "Audit-ready credential gallery showcasing earned corporate certificates with crisp previews, unique verification IDs, issue dates, and one-click PDF download."
          },
          {
            id: "notifications",
            label: "Notifications & Alerts",
            figureLabel: "Notifications & Alerts",
            src: "assets/nexalearn-notifications.webp",
            alt: "NexaLearn Notifications center with unread badge, deadline reminders, and mark-all-read controls",
            caption:
              "Calm notification feed organizing upcoming compliance deadlines, newly assigned tracks, and certificate issuance alerts with read/unread filtering."
          },
          {
            id: "profile",
            label: "My Profile & Preferences",
            figureLabel: "My Profile & Preferences",
            src: "assets/nexalearn-profile.webp",
            alt: "NexaLearn My Profile view showing employee role details, learning preferences, and notification settings",
            caption:
              "Employee profile hub uniting role metadata (Senior Product Engineer · Acme Global Technologies), weekly study preferences, and granular notification toggles."
          }
        ],
        highlights: [
          {
            num: "EXPERIENCE 01",
            title: "Transparent Exam Readiness",
            body: "Learners see exact time limits (10-20 mins), passing thresholds (80-85%), and remaining attempts before clicking Start Exam."
          },
          {
            num: "EXPERIENCE 02",
            title: "Audit-Ready Credentials",
            body: "Each earned certificate displays its verification score, unique ID, and expiration date with instant PDF print/export."
          },
          {
            num: "EXPERIENCE 03",
            title: "Role-Aligned Skill Clarity",
            body: "Translating completed modules into visual competency gaps bridges compliance training with real career growth."
          }
        ]
      },
      responsive: {
        title: "One experience across different screens.",
        intro:
          "Responsive design is more than scaling a desktop layout. Content hierarchy, navigation and component behaviour need to adapt while keeping the essential learning tasks clear.",
        breakpoints: [
          {
            id: "desktop",
            label: "Desktop",
            dims: "1280px - 1440px+ · PERSISTENT RAIL + 3-COL GRID",
            cards: [
              {
                num: "NAVIGATION",
                title: "Persistent 240px Sidebar",
                body: "Left Learning Menu stays docked alongside the main canvas with a one-click collapse toggle for extra horizontal breathing room."
              },
              {
                num: "DASHBOARD & CARDS",
                title: "3-Column Course & KPI Grids",
                body: "KPI cards sit alongside the Continue Learning bar, Learning Activity pairs 60/40 with Ask NexaLearn, and courses flow in 3 crisp columns."
              },
              {
                num: "DATA TABLES",
                title: "Full 8-Column Exam Ledger",
                body: "Assessments display all metadata inline with generous row padding and right-aligned Start Exam / Retake pill buttons."
              }
            ]
          },
          {
            id: "tablet",
            label: "Tablet",
            dims: "768px - 1024px · COLLAPSIBLE DRAWER + 2-COL GRID",
            cards: [
              {
                num: "NAVIGATION",
                title: "Slide-Over Menu Drawer",
                body: "Sidebar collapses into the top-left hamburger button, freeing full canvas width for Learning Paths and course grids."
              },
              {
                num: "DASHBOARD & CARDS",
                title: "2-Column Adaptive Reflow",
                body: "Course cards and Certificates reflow into balanced 2-column grids; Learning Paths stacks the Track Progress telemetry neatly above modules."
              },
              {
                num: "INTERACTION",
                title: "44px Touch-Target Floor",
                body: "Category filter pills scroll smoothly horizontally with generous tap targets for touch navigation."
              }
            ]
          },
          {
            id: "mobile",
            label: "Mobile",
            dims: "375px - 480px · SINGLE-COLUMN STACK",
            cards: [
              {
                num: "PRIORITY FIRST",
                title: "Resume Lesson Above the Fold",
                body: "Greeting, Weekly Goal progress pill, and Continue Learning card anchor immediately at the top for thumb-friendly resumption."
              },
              {
                num: "TABLES -> CARDS",
                title: "Stacked Assessment Cards",
                body: "Multi-column assessment rows transform into vertical summary cards keeping Duration, Passing %, and Start Exam legible without horizontal clipping."
              },
              {
                num: "CREDENTIALS",
                title: "Full-Width Certificate Previews",
                body: "Certificate cards and skill gap bars span 100% width with full-width View / Print PDF buttons."
              }
            ]
          }
        ]
      },
      impact: {
        title: "Clean design-to-engineering handoff and measurable UX clarity.",
        kpis: [
          {
            value: "8 Core",
            label: "Unified Portal Modules",
            note: "Dashboard, My Learning, Skills, Paths, Progress, Certificates, Alerts, Profile"
          },
          {
            value: "4 Formats",
            label: "Full-Page Course Player",
            note: "Video, Text, PDF & External lessons with integrated assessments"
          },
          {
            value: "Dev Mode",
            label: "Figma Dev Handoff",
            note: "Tokenized variables, Auto Layout components & redlined specs ready for engineering"
          }
        ],
        benchmarkTitle: "Employee Portal Usability & Handoff Benchmarks",
        benchmarkLegend: "LEGACY PORTAL vs. NEXALEARN",
        benchmarks: [
          {
            label: "Clicks to Resume Assigned Lesson",
            delta: "4 clicks -> 1 click",
            beforePct: 80,
            afterPct: 20
          },
          {
            label: "Course Card Visual Noise (Badge Count)",
            delta: "6 tags -> 3 states",
            beforePct: 86,
            afterPct: 38
          },
          {
            label: "Exam & Credential Status Clarity",
            delta: "58% -> 96%",
            beforePct: 58,
            afterPct: 96
          }
        ],
        quote:
          "“Delivering both the structured design system and a clean, modular HTML/CSS/JS prototype with centralized data configuration eliminated guesswork during engineering handoff.”",
        quoteAuthor: "HANDOFF NOTE · SURAJ RAMESH",
        learnings: [
          "Narrowing scope strictly to the Employee Portal unlocked far higher visual calm than trying to merge admin and learner workflows.",
          "Eliminating redundant 'Mandatory' banners improved course scannability immediately while keeping compliance deadlines clear inside Assessments.",
          "Next step: Extend the prototype with an interactive timed-exam runner and live manager skill-gap heatmaps."
        ]
      },
      nextProjectId: null
    }
  ]
};


const UX_ARTIFACTS_DATA = {
  cardSorting: {
    rawItems: [
      "Continue Active Lesson", "Assigned Courses KPI", "Upcoming Deadlines", "Company Announcements",
      "My Learning Catalog", "3-State Status Filters", "Full-Page Course Player", "Video / Text / PDF Lessons",
      "Skills & Development Hub", "Priority Skill Gaps", "Development Goals", "Learning Paths",
      "My Progress Analytics", "Timed Course Assessments", "Verified Certificates", "Notifications & My Profile"
    ],
    clusters: [
      {
        title: "Core Learning",
        agreement: "95%",
        items: ["Dashboard Overview", "My Learning Catalog", "Learning Paths", "Full-Page Course Player"]
      },
      {
        title: "Skills & Growth",
        agreement: "92%",
        items: ["Skills & Development", "Priority Skill Gaps", "Development Goals", "Recommended Learning"]
      },
      {
        title: "Progress & Proof",
        agreement: "93%",
        items: ["My Progress Analytics", "Timed Assessments", "Verified Certificates", "Downloadable PDFs"]
      },
      {
        title: "Workspace & Account",
        agreement: "96%",
        items: ["Tenant Context Banner", "Global Course Search", "Notifications (Badge)", "My Profile & Prefs"]
      }
    ]
  },
  iaTree: {
    root: "NexaLearn Employee Portal (Acme Global Technologies)",
    branches: [
      {
        l1: "01. Dashboard & My Learning",
        l2: ["4 KPI Summary Cards", "Continue Learning Hero", "Upcoming Deadlines (3 Pending)", "3-State Course Catalog", "Full-Page Course Player"]
      },
      {
        l1: "02. Skills & Development",
        l2: ["Overview & Skill KPIs", "My Skills Matrix", "Skill Gap Analysis", "Recommended Learning", "Development Goals"]
      },
      {
        l1: "03. Learning Paths",
        l2: ["Required Compliance Tracks", "Career Growth Tracks", "Ordered Course Sequences", "Track Progress Bars"]
      },
      {
        l1: "04. Progress, Certificates & Profile",
        l2: ["My Progress Analytics", "Timed Assessments & Results", "Verified Certificates", "Notifications & My Profile"]
      }
    ]
  },
  personas: [
    {
      id: "meera",
      badge: "PERSONA",
      label: "Meera Krishnan (Compliance Learner)",
      name: "Meera Krishnan",
      roleTag: "COMPLIANCE LEARNER",
      subtitle: "Senior Operations Analyst · 6+ Years · Desktop & Mobile",
      image: "assets/persona-meera-krishnan.webp",
      imageAlt: "Meera Krishnan Senior Operations Analyst persona card detailing Core Goals, Pain Points, and UX Design Implication",
      implication: "Prioritize a dedicated Upcoming Deadlines rail and a one-click Continue Learning card directly on the Dashboard, supported by 3-state filters (Assigned, In Progress, Completed) in My Learning so urgent training requires zero searching.",
      goals: [
        "Spot mandatory compliance courses (Security, GDPR, DPDP) and urgent deadlines the moment she logs in.",
        "Resume partially completed modules in one click without losing her place.",
        "Download completion certificates quickly for internal audits and manager check-ins."
      ],
      painPoints: [
        "Wastes time digging through massive course catalogs to separate mandatory assignments from optional content.",
        "Misses approaching due dates when reminders are buried in email threads instead of the portal.",
        "Loses momentum when courses require multiple steps just to return to the last active lesson."
      ]
    }
  ],
  userFlow: {
    steps: [
      { tag: "ENTRY", title: "SSO Portal Login", desc: "Employee enters Acme Global Technologies portal" },
      { tag: "DASHBOARD", title: "Resume or Browse", desc: "1-click Resume Lesson or filter 3-state course grid" },
      { tag: "LEARN", title: "Path & Course Player", desc: "Complete video lessons, notes & SCORM labs" },
      { tag: "DECISION", title: "Timed Exam >= 80%?", desc: "Automatic scoring with attempt cap (e.g. 1/3)", type: "decision" }
    ],
    branches: [
      {
        tag: "PASS PATH (>= 80%)",
        title: "Verified Credential & Skill Gap Closed",
        desc: "Issues verifiable PDF certificate (ID + Expiry), adds 18 CPD credits, and updates My Skills bar to Target Met.",
        type: "outcome"
      },
      {
        tag: "RETRY PATH (< 80%)",
        title: "Ask NexaLearn Review & Retake",
        desc: "AI study coach summarizes weak topics from missed questions; learner uses remaining attempt cleanly from Assessments.",
        type: "decision"
      }
    ]
  },
  expandedColors: [
    { name: "Primary", hex: "#25285B", role: "Deep Indigo Anchor" },
    { name: "Brand / Info", hex: "#5758D6", role: "Interactive" },
    { name: "Accent", hex: "#9278E8", role: "Violet Highlights" },
    { name: "Brand Light", hex: "#F0EFFF", role: "Muted Surface" },
    { name: "Background", hex: "#F8F8FC", role: "App Canvas" },
    { name: "Surface", hex: "#FFFFFF", role: "Card Container (12px)" },
    { name: "Text Primary", hex: "#24243A", role: "Headings & Body" },
    { name: "Text Secondary", hex: "#6B6B85", role: "Supporting Copy" },
    { name: "Border", hex: "#E7E6F2", role: "Hairline Dividers" },
    { name: "Success", hex: "#23966B", role: "Completed & Passed" },
    { name: "Warning", hex: "#E6A23C", role: "Due Soon & Alerts" },
    { name: "Error", hex: "#D9535D", role: "Overdue & Validation" }
  ],
  typographyScale: [
    { name: "Display / Hero H1", font: "Outfit · 800 · 40px / 1.1", sample: "Designing NexaLearn for clarity.", style: "font-family: 'Outfit', sans-serif; font-weight: 800; font-size: 1.65rem; letter-spacing: -0.03em;" },
    { name: "Section & Card Heading", font: "Outfit · 700 · 20px / 1.3", sample: "Enterprise Security & Cloud Resilience", style: "font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 1.12rem; letter-spacing: -0.015em;" },
    { name: "UI Body Copy", font: "Outfit · 500 · 15px / 1.6", sample: "Timed employer evaluations with automatic scoring and attempt tracking.", style: "font-family: 'Outfit', sans-serif; font-weight: 500; font-size: 0.94rem; color: var(--ink-muted);" },
    { name: "Eyebrows & Tabular Data", font: "Outfit · 600 · 12px / 1.4 · Tabular", sample: "ID: NL-ACME-2026-8841 · 94% VERIFIED · 15 MINS", style: "font-family: 'Outfit', sans-serif; font-weight: 600; font-size: 0.78rem; letter-spacing: 0.06em; font-variant-numeric: tabular-nums; color: var(--accent-blue);" }
  ],
  icons: [
    { label: "Dashboard", path: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
    { label: "My Learning", path: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
    { label: "Paths", path: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>' },
    { label: "Assessments", path: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>' },
    { label: "Calendar", path: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>' },
    { label: "Certificates", path: '<circle cx="12" cy="8" r="5"/><path d="M8.5 12.5L7 22l5-3 5 3-1.5-9.5"/>' },
    { label: "My Skills", path: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>' },
    { label: "AI Coach", path: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>' },
    { label: "Search", path: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>' },
    { label: "Alerts", path: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>' },
    { label: "Bookmark", path: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>' },
    { label: "Export PDF", path: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' }
  ]
};
