// EDIT HERE. Image paths start at index.html. Copy one object to add another entry.
// Tool names in heroTools and workflow refer to the icons array below.
const portfolio = {
  name: "Suraj Ramesh",
  shortName: "Suraj R.",
  avatar: "images/hero/profile.jpg",
  resumeUrl: "resume/surajresume.pdf",
  navigation: [
    { label: "Work", url: "#work" },
    { label: "Experience", url: "#experience" },
    { label: "Contact", url: "#contact" },
    { label: "Resume", resume: true }
  ],
  heroPhotos: [
    { image: "images/hero/design-the-path.jpg", caption: "i design the path", alt: "Suraj in a mauve sweatshirt", tilt: 0 },
    { image: "images/hero/cubbon-park.jpg", caption: "cubbon park", alt: "Suraj under the trees at Cubbon Park", tilt: 13 },
    { image: "images/hero/motorcycle.jpg", caption: "unfinished ideas", alt: "Suraj wearing a helmet beside his motorcycle", tilt: 8 }
  ],
  icons: [
    { id: "figma", name: "Figma", image: "images/icons/figma.png" },
    { id: "framer", name: "Framer", image: "images/icons/framer.png" },
    { id: "photoshop", name: "Adobe Photoshop", image: "images/icons/photoshop.png" },
    { id: "xd", name: "Adobe XD", image: "images/icons/xd.png" },
    { id: "sketch", name: "Sketch", image: "images/icons/sketch.png" },
    { id: "illustrator", name: "Adobe Illustrator", image: "images/icons/illustrator.png" },
    { id: "miro", name: "Miro", image: "images/icons/miro.png" },
    { id: "stitch", name: "Google Stitch", image: "images/icons/stitch.png" },
    { id: "chatgpt", name: "ChatGPT", image: "images/icons/chatgpt.png" },
    { id: "dribbble", name: "Dribbble", image: "images/icons/dribbble.png" },
    { id: "behance", name: "Behance", image: "images/icons/behance.png" },
    { id: "claude", name: "Claude", image: "images/icons/claude.png" }
  ],
  heroTools: ["figma", "framer", "photoshop", "xd", "sketch", "illustrator", "miro", "stitch", "chatgpt", "dribbble", "behance", "claude"],
  workflow: ["figma", "framer", "stitch", "photoshop", "miro", "chatgpt"],
  skills: [
    "User Research", "Wireframing", "Prototyping", "Design Systems", "Interaction Design",
    "Usability Testing", "Figma", "Visual Design", "UX Design", "Information Architecture",
    "User Flows", "UI Design", "Mobile App Design", "Dashboard Design", "Responsive Design",
    "Accessibility", "Developer Handoff"
  ],
  // Project thumbnails and destinations are independent. Use an empty url for a project without a link.
  projects: [
    {
      title: "Holi Dash", subtitle: "Colour meets play",
      description: "A colour-catching game concept for Freshpick’s Holi campaign. I shaped the flow, playful visuals and reward moments to make a grocery run feel like part of the celebration.",
      tags: ["UI/UX Design", "Game Art", "Gamification"], role: "UI/UX Designer",
      images: ["images/projects/holi-dash.gif","images/projects/image2.jpg"], alt: "Skid artwork with a red car on a green background",
      url: "https://www.behance.net/"
    },
    {
      title: "Mango Rush", subtitle: "Summer rewards",
      description: "A summer harvest game concept for Freshpick. I paired a simple fruit-catching loop with bright illustrations and timely rewards, bringing a little seasonal delight to everyday grocery shopping.",
      tags: ["Game Art", "UI/UX Design", "Interaction"], role: "UI/UX Designer",
      images: ["images/projects/mango-rush.jpg"], alt: "Freshpick Summer Harvest Game artwork and mobile game screen",
      url: "https://dribbble.com/"
    },
    {
      title: "Diya Quest", subtitle: "Light up Diwali",
      description: "A festive puzzle game concept for Freshpick’s Diwali season. I designed the journey, glowing visuals and reward reveals to turn a familiar shopping moment into a joyful daily ritual.",
      tags: ["Game Art", "UI/UX Design", "Interaction"], role: "UI/UX Designer",
      images: ["images/projects/diya-quest.jpg","images/projects/image3.jpg","images/projects/image4.jpg"], alt: "Freshpick Diya Quest artwork and mobile interface",
      url: "https://www.linkedin.com/"
    }
  ],
  experience: [
    {
      company: "White House Business Solution", title: "UI/UX Designer", dates: "2023 – Present", location: "Chennai",
      logo: "images/experience/white-house-business-solution.png",
      description: [
        "Designed user interfaces for web and mobile applications across learning management, collection management, and garment factory domains.",
        "Created wireframes, high-fidelity mockups, and interactive prototypes in Figma and Framer.",
        "Designed responsive landing pages optimized for clarity, conversion, and cross-device consistency.",
        "Designed marketing collateral including brochures and newsletters, maintaining brand consistency across touchpoints.",
        "Collaborated with developers to ensure accurate design implementation and smooth handoff.",
        "Built and maintained reusable components and design patterns to ensure consistency across products."
      ]
    },
    {
      company: "OMNiON PreMedia", title: "Freelance Graphic Designer", dates: "2020 – 2023", location: "Bengaluru",
      logo: "images/experience/omnion-premedia.png",
      description: [
        "Delivered upfront retouching, color correction, and product swatch matching to ensure accurate, consistent color across client imagery.",
        "Created silos, masking, and clipping paths for clean product cutouts and background isolation.",
        "Retouched and edited product photography for e-commerce and digital use."
      ]
    }
  ],
  // Optional on any certificate: thumbnail: "images/certificates/small-preview.jpg".
  // Without a separate thumbnail, replacing the image updates both views.
  certificates: [
    { title: "Accessibility: How to Design for All", image: "images/certificates/01-accessibility-how-to-design-for-all.jpg" },
    { title: "Become a UX Designer from Scratch", image: "images/certificates/02-become-a-ux-designer-from-scratch.jpg" },
    { title: "Conducting Usability Testing", image: "images/certificates/03-conducting-usability-testing.jpg" },
    { title: "Data-Driven Design: Quantitative Research for UX", image: "images/certificates/04-data-driven-design-quantitative-research-for-ux.jpg" },
    { title: "Design for the 21st Century with Don Norman", image: "images/certificates/05-design-for-the-21st-century-with-don-norman.jpg" },
    { title: "Human-Computer Interaction: The Foundations of UX Design", image: "images/certificates/06-human-computer-interaction-the-foundations-of-ux-design.jpg" },
    { title: "How to Design for Augmented and Virtual Reality", image: "images/certificates/07-how-to-design-for-augmented-and-virtual-reality.jpg" },
    { title: "Mobile User Experience (UX) Design", image: "images/certificates/08-mobile-user-experience-ux-design.jpg" },
    { title: "The Ultimate Guide to Visual Perception and Design", image: "images/certificates/09-the-ultimate-guide-to-visual-perception-and-design.jpg" },
    { title: "User Experience: The Beginner’s Guide", image: "images/certificates/10-user-experience-the-beginners-guide.jpg" },
    { title: "UX Management: Strategy and Tactics", image: "images/certificates/11-ux-management-strategy-and-tactics.jpg" },
    { title: "Visual Design: The Ultimate Guide", image: "images/certificates/12-visual-design-the-ultimate-guide.jpg" },
    { title: "Web Design for Usability", image: "images/certificates/13-web-design-for-usability.jpg" }
  ],
  process: [
    {
      title: "Empathize", question: "Who are we actually building for, and what slows them down?",
      description: "Before jumping into pixels, I step into the user’s shoes to uncover real pain points, motivations, and behavioral blockers. This stage grounds every design decision in actual human context rather than assumptions.",
      methods: ["User interviews", "Contextual inquiry", "Heuristic audits", "Personas"]
    },
    {
      title: "Define", question: "What are we really trying to fix, and how will we measure success?",
      description: "Raw research is only useful once it is distilled into clear direction. Here, I synthesize findings to pinpoint the core friction, align business goals with user needs, and frame the exact problem worth solving.",
      methods: ["Insight clustering", "Problem framing", "Journey mapping", "User stories"]
    },
    {
      title: "Ideate", question: "Is this already here somewhere, or is there a smarter way to solve it?",
      description: "With a sharp problem statement in place, I explore multiple angles before locking into a single path. I look at existing mental models, sketch rapid concepts, and structure intuitive flows that simplify complex interactions.",
      methods: ["Pattern benchmarking", "Information architecture", "User flows", "Wireframing"]
    },
    {
      title: "Prototype", question: "How does this actually feel to tap, scroll, and navigate?",
      description: "Static screens rarely tell the full story. I translate wireframes into high-fidelity, interactive prototypes, complete with visual hierarchy, design systems, and micro-interactions, so the product feels real before a single line of production code is written.",
      methods: ["Hi-fi UI design", "Component libraries", "Interactive prototyping", "Developer handoff"]
    },
    {
      title: "Test", question: "Where do real users hesitate, and what still needs refinement?",
      description: "A design is only as strong as its performance in the wild. I put prototypes in front of real users to catch friction early, validate assumptions, and iterate until the experience feels effortless.",
      methods: ["Usability testing", "Friction analysis", "Design critiques", "Iterative refinement"]
    }
  ],
  footer: {
    email: "surajramesh2210@gmail.com", phone: "+91 89460 82923", year: "2026",
    // Replace these example destinations with your own profiles and public CV.
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/surajramesh22/", icon: "images/icons/linkedin.svg" },
      { label: "Resume", url: "resume/surajresume.pdf", icon: "images/icons/resume.svg" }
    ],
    socials: [
      { label: "Dribbble", url: "https://dribbble.com/", icon: "images/icons/dribbble.png" },
      { label: "Behance", url: "https://www.behance.net/", icon: "images/icons/behance.png" },
      { label: "Figma", url: "https://www.figma.com/", icon: "images/icons/figma.png" },
      { label: "GitHub", url: "https://github.com/", icon: "images/icons/github.svg" }
    ]
  }
};
