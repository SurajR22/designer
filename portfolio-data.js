/* SURAJ RAMESH · PORTFOLIO CONTENT
   This is the one file to edit for both pages. Open it in a plain-text editor.
   Copy a whole entry, including its braces, and put a comma between entries.
   List order is display order. Remove an entry to remove its card. Empty optional fields are hidden.
   File paths start beside index.html. Use forward slashes and match the filename's capitalization.
*/
window.PORTFOLIO = {
  // Shared identity and navigation. Reorder links or homepage sections by moving their entries.
  site: {
    name: 'Suraj Ramesh',
    signature: 'Suraj R.',
    title: 'Suraj R - UI/UX Designer',
    description:
      'Interface design for learning platforms, enterprise workflows and data-heavy dashboards. Selected work by Suraj Ramesh in Chennai.',
    certificateTitle: 'Certifications — Suraj Ramesh',
    favicon: 'assets/images/hero/favicon.svg',
    homeOrder: [
      'hero',
      'work',
      'experience',
      'process',
      'skills',
      'screens',
      'certificates',
      'playground',
    ],
    navigation: [
      { label: 'Work', section: 'work' },
      { label: 'Experience', section: 'experience' },
      { label: 'Certifications', section: 'certificates' },
      { label: 'Contact', section: 'contact' },
      { label: 'Resume', contact: 'resume' },
    ],
    heroGuides: 'assets/images/backgrounds/hero-guides.svg',
    footerGuides: 'assets/images/backgrounds/footer-guides.svg',
  },

  // Hero. Change either headline line or its italic ending. Copy a photo entry to add a print.
  // Tilt is in degrees. Adjust position to choose the crop, e.g. '50% 30%'.
  hero: {
    meta: ['Suraj Ramesh', 'UI/UX Designer', '3.5+ years', 'Chennai, India'],
    lines: ['I turn complex ideas into digital experiences that feel'],
    accent: 'simple',
    accentReveal: {
      phrases: ['simple', 'seamless', 'intuitive'],
      startDelayMs: 0, // Wait before the first reveal.
      revealMs: 650,   // Time for all letters to settle.
      holdMs: 2400,    // Time to read each finished phrase.
      tickMs: 50,      // Time between character changes.
      loop: true,      // Set to false to finish on the last phrase.
    },
    introduction:
      'I specialize in LMS, CMS, e-learning platforms, and data-heavy dashboards. I own the full design process, from discovery and user flows to responsive UI design, interactive prototyping, and developer handoff.',
    actions: [
      { label: 'Resume', contact: 'resume', icon: 'right' },
      { label: 'Works', section: 'work', icon: 'work' },
    ],
    cursorName: 'suraj',
    photos: [
      {
        image: 'assets/images/hero/design-the-path.jpg',
        caption: 'i design the path',
        alt: 'Suraj in a mauve sweatshirt',
        tilt: 0,
        position: '50% 44%',
      },
      {
        image: 'assets/images/hero/cubbon-park.jpg',
        caption: 'cubbon park',
        alt: 'Suraj under the trees at Cubbon Park',
        tilt: 13,
        position: '50% 42%',
      },
      {
        image: 'assets/images/hero/motorcycle.jpg',
        caption: 'unfinished ideas',
        alt: 'Suraj beside his motorcycle',
        tilt: 8,
        position: '50% 46%',
      },
    ],
  },

  // Selected Works. Copy a project below. One image stays still; several cut at switchSeconds.
  // Put the case-study address in url. Leave it empty to open detailImages, or the card images if omitted.
  work: {
    label: 'Selected works',
    title: 'Proof of',
    italic: 'thinking.',
    intro:
      'A collection of projects where creativity, strategy, and user-centered thinking come together.',
    action: 'View project',
    projects: [
      /* {
        title: 'PulseGrid LMS:',
        subtitle: 'Unified Enterprise Learning & Skill Analytics Ecosystem',
        role: 'UI/UX Designer',
        description:
          'Redesigned a legacy corporate learning management system into a modular, role-based workspace. Streamlined course authoring, reduced learner drop-off through adaptive progress tracking, and introduced high-contrast data dashboards for L&D managers.',
        tags: ['UI/UX Design', 'Game Art', 'Gamification'],
        url: 'https://www.behance.net/',
        switchSeconds: 4.5,
        images: [
          'assets/images/projects/glass-orbit.jpg',
          'assets/images/projects/holi-dash-cover.webp',
        ],
        detailImages: [
          'assets/images/projects/holi-dash-cover.webp',
          'assets/images/projects/holi-full.webp',
        ],
        alt: 'Holi Dash project artwork',
      }, */
      {
        title: 'NexaLearn:',
        subtitle: 'Enterprise Employee Learning & Skills Portal',
        role: 'UI/UX Designer',
        description:
          'An end-to-end B2B employee learning portal that unifies course discovery, structured learning paths, and skill-gap tracking in one workspace. Backed by a modular design system, it turns fragmented corporate training and competency metrics into clear, self-directed learner workflows.',
        tags: ['Enterprise UX', 'B2B SaaS', 'Design System', 'Data Visualization'],
        url: 'selected works/nexalearn-lms/nexalearn.html',
        switchSeconds: 4.5,
        images: ['assets/images/projects/lms.webp',
        ],
        detailImages: [
          'assets/images/projects/holi-dash-cover.webp',
          'assets/images/projects/holi-full.webp',
        ],
        alt: 'Holi Dash project artwork',
      },
      {
        title: 'Mango Rush',
        subtitle: 'Summer rewards',
        role: 'UI/UX Designer',
        description:
          'A summer harvest game concept for Freshpick. I paired fruit-catching with bright illustrations and timely rewards to bring a little seasonal delight to everyday shopping.',
        tags: ['Game Art', 'UI/UX Design', 'Interaction'],
        url: '',
        switchSeconds: 5,
        images: ['assets/images/projects/lms.webp'],
        detailImages: [
          'assets/images/projects/mango-rush-cover.webp',
          'assets/images/projects/mango-full.webp',
        ],
        alt: 'Mango Rush project artwork',
      },
      {
        title: 'Diya Quest',
        subtitle: 'Light up Diwali',
        role: 'UI/UX Designer',
        description:
          'A festive puzzle game concept for Freshpick’s Diwali season. I designed the journey, glowing visuals and reward reveals around a familiar shopping moment.',
        tags: ['Game Art', 'UI/UX Design', 'Interaction'],
        url: '',
        switchSeconds: 6,
        images: ['assets/images/projects/lms.webp',],
        detailImages: [
          'assets/images/projects/diya-quest-cover.webp',
          'assets/images/projects/diya-full.webp',
        ],
        alt: 'Diya Quest project artwork',
      },
    ],
  },

  // Experience. Copy a company or add another role inside roles. Each line of bullets is one responsibility.
  experience: {
    label: 'Experience',
    title: 'Years of',
    italic: 'showing up.',
    intro:
      'Teams, deadlines, and mistakes that taught faster than any course. Read them in order, or jump to the one that surprises you.',
    columns: ['Company', 'Role'],
    companies: [
      {
        company: 'White House Business Solution',
        dates: '2023 – Present',
        location: 'Chennai',
        logo: 'assets/icons/company/white-house-business-solution.png',
        roles: [
          {
            title: 'UI/UX Designer',
            highlights:
              'ilearnbay LMS platform, collection management system, and garment factory workflows.',
            bullets: [
              'Designed web and mobile interfaces across learning management, collection management, and garment factory domains.',
              'Created wireframes, high-fidelity mockups, and interactive prototypes in Figma and Framer.',
              'Designed responsive landing pages for clarity and consistency across devices.',
              'Designed brochures and newsletters to keep marketing materials consistent across touchpoints.',
              'Collaborated with developers on design implementation and handoff.',
              'Built and maintained reusable components and design patterns across products.',
            ],
          },
        ],
      },
      {
        company: 'OMNiON PreMedia',
        dates: '2020 – 2023',
        location: 'Chennai',
        logo: 'assets/icons/company/omnion-premedia.png',
        roles: [
          {
            title: 'Freelance Graphic Designer',
            highlights: 'Product retouching, masking, and colour work for e-commerce.',
            bullets: [
              'Retouched product imagery and matched swatches for consistent, accurate colour.',
              'Created masks and clipping paths for clean product cutouts and background isolation.',
              'Prepared product photography for e-commerce and digital use.',
            ],
          },
        ],
      },
    ],
  },

  // How I Work. Copy one stage with its artwork and description. The progress path adapts to the list.
  process: {
    label: 'How I work',
    title: 'Design process',
    italic: 'I follow.',
    intro: '',
    stages: [
      {
        title: 'Discovery & Architecture',
        image: 'assets/images/process/discovery-architecture.gif',
        alt: 'Translucent research and user journey shapes in lavender',
        description:
          'Before exploring visual solutions, I immerse myself in the problem space to align business objectives with user needs. Interviews, task flows and journey maps give the product a clear structure.',
      },
      {
        title: 'Iterative Design',
        image: 'assets/images/process/iterative-design.gif',
        alt: 'Layered glass interface panels in blue',
        description:
          'With the structure in place, I explore layouts that turn complex enterprise workflows into clear, accessible interfaces. Wireframes and prototypes help me test the hierarchy and refine the details.',
      },
      {
        title: 'Validation & Handoff',
        image: 'assets/images/process/validation-handoff.gif',
        alt: 'Glass prototype and handoff components in blush pink',
        description:
          'I build interactive prototypes to evaluate usability and accessibility, then document the states, components and edge cases engineers need to bring the experience to life.',
      },
    ],
  },

  // Skills & Tools. Copy a category or add a quoted skill name. A tool can also have a small icon.
  skills: {
    label: 'Skills',
    title: 'Skills I',
    italic: 'reach for.',
    intro:
      'Some daily, some now and then, all of them honest. No logos I can’t actually use on a Monday.',
    categories: [
      {
        title: 'Product design',
        items: [
          'User-Centered Design',
          'User Interface (UI) Design',
          'Interaction Design',
          'Visual Design',
          'Information Architecture',
          'User Flows',
          'Wireframing (Low & High Fidelity)',
          'Prototyping',
          'Design Systems',
          'Design Principles & Patterns',
        ],
      },
      {
        title: 'Research',
        items: [
          'User Research',
          'Data-Driven Design',
          'Strategic Product Thinking',
          'Journey Mapping',
        ],
      },
      {
        title: 'Tools',
        items: [
          { name: 'Figma', icon: 'assets/icons/tools/figma.svg' },
          { name: 'FigJam', icon: 'assets/icons/tools/figjam.svg' },
          { name: 'Framer', icon: 'assets/icons/tools/framer.svg' },
          { name: 'Photoshop', icon: 'assets/icons/tools/photoshop.svg' },
          { name: 'Claude', icon: 'assets/icons/tools/claude.png' },
          { name: 'Lovable', icon: 'assets/icons/tools/lovable.png' },
          { name: 'HTML', icon: 'assets/icons/tools/html.svg' },
          { name: 'CSS', icon: 'assets/icons/tools/css.svg' },
          { name: 'JavaScript', icon: 'assets/icons/tools/javascript.svg' },
        ],
      },
    ],
  },

  // Mobile & Web. Each entry creates one device/card. Add an unframed file in images/screens or videos.
  // For a video, set video:'assets/videos/your-clip.mp4'. For a still, put one path in images.
  // For instant cuts, list several images and set switchSeconds. For a separate full-size original,
  // an image can be {src:'assets/images/screens/preview.webp', full:'assets/images/screens/original.png'}.
  screens: {
    label: 'Mobile & web',
    title: 'Built for',
    italic: 'both thumbs.',
    intro:
      'Apps and sites that behave on a phone, a tablet, and a projector. Small screens, stubborn standards.',
    mobileLabel: 'Mobile',
    webLabel: 'Web',
    island: 'assets/images/screens/iphone-dynamic-island.svg',
    mobile: [
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/cms.mp4',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/hotstar.mp4',
        images: [''],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/cms.mp4',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/parkly.mp4',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: '',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/cms.mp4',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/hotstar.mp4',
        images: [''],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/cms.mp4',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: 'assets/videos/parkly.mp4',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
      {
        title: 'PawScout · Milo’s home',
        alt: 'PawScout mobile dashboard for Milo',
        video: '',
        images: ['assets/images/screens/pawscout-home.webp'],
        switchSeconds: 4,
      },
    ],
    web: [
      {
        title: 'StitchBetter · LMS interface study',
        alt: 'StitchBetter learning dashboard and course screens',
        video: '',
        images: ['assets/images/screens/stitchbetter-lms.webp'],
        switchSeconds: 5,
      },
      {
        title: 'StitchBetter · LMS interface study',
        alt: 'StitchBetter learning dashboard and course screens',
        video: '',
        images: ['assets/images/screens/stitchbetter-lms.webp'],
        switchSeconds: 5,
      },
      {
        title: 'StitchBetter · LMS interface study',
        alt: 'StitchBetter learning dashboard and course screens',
        video: '',
        images: ['assets/images/screens/stitchbetter-lms.webp'],
        switchSeconds: 5,
      },
      {
        title: 'StitchBetter · LMS interface study',
        alt: 'StitchBetter learning dashboard and course screens',
        video: '',
        images: ['assets/images/screens/stitchbetter-lms.webp'],
        switchSeconds: 5,
      },
      {
        title: 'StitchBetter · LMS interface study',
        alt: 'StitchBetter learning dashboard and course screens',
        video: '',
        images: ['assets/images/screens/stitchbetter-lms.webp'],
        switchSeconds: 5,
      },
    ],
  },

  // Certifications. Copy a provider with its logo, or add a certificate inside that provider.
  // Use YYYY-MM-DD for the date; counts, filters and award years update on both pages.
  // url opens the issuer's verification page. The image is a fallback if a verification link is unavailable.
  certificates: {
    label: 'Certificates',
    title: 'Paper with',
    italic: 'proof.',
    intro: 'Courses I finished, not just started. Each one left something behind I still use.',
    previewCount: 3,
    allAction: 'View all',
    backLabel: 'Back',
    pageLabel: 'Certificates',
    allFilter: 'All certificates',
    stats: ['Certifications', 'Providers', 'Awarded between'],
    issuedLabel: 'Issued',
    idLabel: 'Credential ID',
    verifyLabel: 'Show credential',
    providers: [
      {
        name: 'Interaction Design Foundation',
        shortName: 'IxDF',
        logo: 'assets/icons/providers/ixdf.png',
        certificates: [
          {
            title: 'Accessibility: How to Design for All',
            date: '2022-04-30',
            id: '126888-2022-735663',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/01-accessibility-how-to-design-for-all.jpg',
          },
          {
            title: 'Become a UX Designer from Scratch',
            date: '2022-04-21',
            id: '126888-2022-735627',
            url: 'https://ixdf.org/members/suraj-ramesh/certificate/course/26cf9f6b-2807-461c-ae8e-322ce0f00b1b',
            image: 'assets/images/certificates/02-become-a-ux-designer-from-scratch.jpg',
          },
          {
            title: 'Conducting Usability Testing',
            date: '2022-04-30',
            id: '126888-2022-743339',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/03-conducting-usability-testing.jpg',
          },
          {
            title: 'Data-Driven Design: Quantitative Research for UX',
            date: '2022-04-29',
            id: '126888-2022-736209',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image:
              'assets/images/certificates/04-data-driven-design-quantitative-research-for-ux.jpg',
          },
          {
            title: 'Design for the 21st Century with Don Norman',
            date: '2022-04-02',
            id: '126888-2022-735659',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/05-design-for-the-21st-century-with-don-norman.jpg',
          },
          {
            title: 'Human-Computer Interaction: The Foundations of UX Design',
            date: '2022-12-13',
            id: '126888-2022-826173',
            url: 'https://www.interaction-design.org/members/suraj-ramesh',
            image:
              'assets/images/certificates/06-human-computer-interaction-the-foundations-of-ux-design.jpg',
          },
          {
            title: 'How to Design for Augmented and Virtual Reality',
            date: '2022-04-30',
            id: '126888-2022-736216',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image:
              'assets/images/certificates/07-how-to-design-for-augmented-and-virtual-reality.jpg',
          },
          {
            title: 'Mobile User Experience (UX) Design',
            date: '2022-04-30',
            id: '126888-2022-735660',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/08-mobile-user-experience-ux-design.jpg',
          },
          {
            title: 'The Ultimate Guide to Visual Perception and Design',
            date: '2022-04-23',
            id: '126888-2022-736217',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image:
              'assets/images/certificates/09-the-ultimate-guide-to-visual-perception-and-design.jpg',
          },
          {
            title: 'User Experience: The Beginner’s Guide',
            date: '2022-04-30',
            id: '126888-2022-735841',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/10-user-experience-the-beginners-guide.jpg',
          },
          {
            title: 'UX Management: Strategy and Tactics',
            date: '2022-04-16',
            id: '126888-2022-735842',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/11-ux-management-strategy-and-tactics.jpg',
          },
          {
            title: 'Visual Design: The Ultimate Guide',
            date: '2022-04-10',
            id: '126888-2022-736214',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/12-visual-design-the-ultimate-guide.jpg',
          },
          {
            title: 'Web Design for Usability',
            date: '2022-06-03',
            id: '126888-2022-743340',
            url: 'https://www.interaction-design.org/suraj-ramesh',
            image: 'assets/images/certificates/13-web-design-for-usability.jpg',
          },
        ],
      },
    ],
  },

  // Creative Playground. Add or reorder images in items. The visor displays the whole artwork.
  playground: {
    label: 'Creative Playground',
    title: 'No brief,',
    italic: 'just curiosity.',
    intro:
      'Experiments, side quests, and ideas that never found a client. Made mostly for the fun of making them.',
    headset: 'assets/images/playground/vr-headset-turn-front.webp',
    headsetTurn: {
      image: 'assets/images/playground/vr-headset-turn.webp',
      columns: 4,
      rows: 4,
      frames: 16,
      focusX: 0.5,
      focusY: 0.535,
    },
    // Visor speed in pixels per second. 60 is slower, 120 is faster, and 0 turns autoplay off.
    marqueeSpeed: 90,
    items: [
      {
        image: 'assets/images/playground/pawscout.webp',
        title: 'PawScout · Pet monitoring app',
        alt: 'PawScout mobile app concept',
        position: '50% 51%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter',
        alt: 'Learning dashboard design for StitchBetter Learning dashboard design for StitchBetterLearning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
      {
        image: 'assets/images/screens/stitchbetter-lms.webp',
        title: 'StitchBetter · Learning dashboard',
        alt: 'Learning dashboard design for StitchBetter',
        position: '50% 50%',
      },
    ],
  },

  // Footer & contact. Set the values here once. All Resume links and both footers use these same destinations.
  contact: {
    title: 'Let’s build something',
    secondLine: 'together!',
    intro: 'Open to full-time UI/UX roles and select design collaborations.',
    availability: 'Available for work',
    heading: 'Connect with me',
    email: 'surajramesh2210@gmail.com',
    phone: '+91 89460 82923',
    linkedin: 'https://www.linkedin.com/in/surajramesh22/',
    resume: 'assets/documents/surajresume.pdf',
    year: '2026',
    links: [
      { key: 'email', icon: 'mail' },
      { key: 'phone', icon: 'phone' },
      { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
      { key: 'resume', label: 'Resume', icon: 'resume' },
    ],
    credits: [
      { text: 'Designed on', name: 'Figma', icon: 'figma' },
      // { text: 'built with', name: 'ChatGPT', icon: 'chatgpt' },
    ],
  },

  // Shared labels, feedback and icons. These also apply to the dedicated certifications page.
  ui: {
    menu: 'Menu',
    skip: 'Skip to content',
    backTop: 'Back to top',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Select and copy',
    cursor: 'you.',
    drag: 'Drag and toss',
    enlarge: 'Click to open',
    playgroundCursor: 'Double click to open',
    close: 'Close',
    previous: 'Previous',
    next: 'Next',
    photoHelp:
      'Drag and release to throw a photo. Use the arrow keys to move it, or Home to restore it.',
    mainNav: 'Main navigation',
    photoGroup: 'Draggable photographs',
    screenMode: 'Screen format',
    providerFilter: 'Filter by provider',
    videoLabel: 'Video',
    openItem: 'Open',
    arranged: 'Images arranged.',
    scattered: 'Images scattered.',
    previewLabel: 'Project preview',
    emptyCertificates: 'No certificates to display.',
    icons: {
      right: 'assets/icons/interface/arrow-right.svg',
      up: 'assets/icons/interface/arrow-up.svg',
      external: 'assets/icons/interface/arrow-external.svg',
      work: 'assets/icons/interface/work.svg',
      mail: 'assets/icons/interface/email.svg',
      phone: 'assets/icons/interface/phone.svg',
      linkedin: 'assets/icons/interface/linkedin.svg',
      resume: 'assets/icons/interface/resume.svg',
      copy: 'assets/icons/interface/copy.svg',
      figma: 'assets/icons/interface/figma.svg',
      chatgpt: 'assets/icons/interface/chatgpt.svg',
    },
  },
};
