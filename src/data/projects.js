// src/data/projects.js
export const projects = [
  {
    id: 'agritech-smart-service',
    title: 'AgriTech Smart Service',
    category: 'fullstack',
    tag: 'Full-Stack Web App',
    icon: 'fas fa-seedling',
    image: null, // Add 'src/assets/images/projects/agritech.webp' when ready
    description:
      "Built for the ZAMREN Hackathon to modernize Zambia's FISP agricultural workflow. Enables farmer registration, real-time agro-dealer stock lookup, mobile money payments, moisture-graded harvest logging, and AI crop advisory.",
    tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Vite', 'Google AI'],
    links: {
      live: 'https://AstroTechZM.github.io/agritech-smart-service',
      repo: null,
      caseStudy: null
    }
  },
  {
    id: 'library-management-system',
    title: 'Library Management System',
    category: 'desktop',
    tag: 'Desktop Application',
    icon: 'fas fa-book',
    image: null,
    description:
      'Role-based desktop application (Admin, Librarian, Student) automating book inventory, borrow/return lifecycles, overdue fine calculation, encrypted authentication, audit logging, and one-click PDF reporting.',
    tech: ['Java Swing', 'MySQL', 'HikariCP', 'iText PDF', 'Maven', 'jBCrypt'],
    links: {
      live: null,
      repo: null,
      caseStudy: null
    }
  },
  {
    id: 'selah-church-app',
    title: 'Selah Church App',
    category: 'fullstack',
    tag: 'System Architecture',
    icon: 'fas fa-church',
    image: null,
    description:
      'End-to-end microservices architecture, relational data modeling, and go-to-market blueprint for a church management platform covering event scheduling, member engagement, and digital ministry operations.',
    tech: ['Microservices', 'System Design', 'Data Modeling', 'GTM Strategy'],
    links: {
      live: null,
      repo: null,
      caseStudy: null
    }
  },
  {
    id: 'saferide',
    title: 'SafeRide',
    category: 'fullstack',
    tag: 'Mobile & Web Platform',
    icon: 'fas fa-car',
    image: null,
    description:
      'Safety-first ride-hailing platform engineered with real-time trip tracking, passenger identity verification workflows, and comprehensive API developer documentation.',
    tech: ['Full-Stack', 'Real-Time', 'REST API', 'Technical Docs'],
    links: {
      live: null,
      repo: null,
      caseStudy: null
    }
  },
  {
    id: 'id-generator',
    title: 'Institutional ID Generator',
    category: 'fullstack',
    tag: 'Automation Tool',
    icon: 'fas fa-id-card',
    image: null,
    description:
      'Batch-processing utility that automates institutional ID card generation using customizable templates, shell scripting workflows, and print-ready export formats.',
    tech: ['Java', 'Automation', 'Shell Scripts'],
    links: {
      live: null,
      repo: null,
      caseStudy: null
    }
  },
  {
    id: 'ed-media-pro',
    title: 'ED MEDIA PRO — Brand & Campaign Design',
    category: 'design',
    tag: 'Creative Agency',
    icon: 'fas fa-palette',
    image: 'src/assets/images/design/campaign_flyer.webp',
    gallery: [
      { src: 'src/assets/images/design/campaign_flyer.webp', title: 'Campaign Flyer' },
      { src: 'src/assets/images/design/event_flyer.webp', title: 'Event Poster' },
      { src: 'src/assets/images/design/book_lauch.webp', title: 'Book Launch Promo' },
      { src: 'src/assets/images/design/ad.webp', title: 'Commercial Social Ad' },
      { src: 'src/assets/images/design/ads.webp', title: 'Digital Ad Suite' }
    ],
    description:
      'Delivered 20+ visual identity, social media campaign, book launch, and print collateral projects helping Zambian businesses and creators stand out with high-impact storytelling.',
    tech: ['Adobe Photoshop', 'Brand Identity', 'Campaign Design', 'Print Media'],
    links: {
      live: 'https://www.instagram.com/edwardjrkasongo',
      repo: null,
      caseStudy: null
    }
  }
];
