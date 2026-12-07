// src/data/services.js
export const servicePillars = [
  {
    id: 'printing-documents',
    badge: 'Service Centre â€¢ Fast Turnaround',
    title: 'Printing Shop & Document Services',
    icon: 'fas fa-print',
    summary:
      'High-clarity commercial, office, legal, and personal document production with strict confidentiality and same-day walk-in or WhatsApp turnaround.',
    turnaround: 'Same-Day / 24 Hrs',
    items: [
      { name: 'Business Document Printing', detail: 'Reports, proposals, company profiles, manuals & presentations' },
      { name: 'Full-Colour & Mono Printing', detail: 'Sharp colour charts, certificates, flyers & visual layouts' },
      { name: 'High-Speed Photocopying', detail: 'Single- and double-sided bulk copying for offices & schools' },
      { name: 'Document Scanning', detail: 'Clean PDF/image digitization of contracts, IDs & physical records' },
      { name: 'Flyers, Brochures & Forms', detail: 'Promotional handbills, tri-fold brochures, receipt books & forms' },
      { name: 'Legal & Bank Statement Printing', detail: 'Confidential, accurate printing of agreements, affidavits & statements' },
      { name: 'Letterheads & Business Cards', detail: 'Branded corporate stationery and executive cards' }
    ],
    ctaText: 'Order Print / Document Job',
    quoteCategory: 'Printing & Document Services'
  },
  {
    id: 'graphic-design',
    badge: 'Creative Studio',
    title: 'Graphic Design & Brand Identity',
    icon: 'fas fa-palette',
    summary:
      'Bold, print-ready and social-ready visual branding crafted to help Zambian businesses, churches, authors, and events stand out.',
    turnaround: '24 â€“ 72 Hours',
    items: [
      { name: 'Logos & Brand Identity Kits', detail: 'Custom logos, colour palettes, typography guides & brand assets' },
      { name: 'Event & Church Campaign Flyers', detail: 'High-converting posters, banners & social media promo graphics' },
      { name: 'Book Launch & Product Collateral', detail: 'Book launch promos, packaging mockups & product labels' },
      { name: 'Institutional ID Card Design', detail: 'Custom student & staff ID templates with batch print-ready exports' },
      { name: 'Event & Brand Photography', detail: 'Corporate coverage, portraits & commercial visual storytelling' }
    ],
    ctaText: 'Request Design Quote',
    quoteCategory: 'Graphic Design & Branding'
  },
  {
    id: 'web-software',
    badge: 'Software Engineering',
    title: 'Web, Mobile & Custom Software',
    icon: 'fas fa-laptop-code',
    summary:
      'Led by Founder Edward Jr. Kasongoâ€”modern business websites, mobile apps, and custom management software engineered for real operational workflows.',
    turnaround: '1 â€“ 4 Weeks (Scoped)',
    items: [
      { name: 'Business Websites & Landing Pages', detail: 'Fast, mobile-responsive, SEO-ready websites & online portfolios' },
      { name: 'Full-Stack Web Applications', detail: 'Client portals, booking platforms, e-commerce & REST APIs' },
      { name: 'Mobile App Development', detail: 'Cross-platform Android & iOS applications built for daily usability' },
      { name: 'Custom Management Software', detail: 'Desktop & cloud systems for schools, libraries, churches & SMEs' },
      { name: 'Database & AI Automation', detail: 'PostgreSQL/MySQL systems, batch document tools & Google AI integration' }
    ],
    ctaText: 'Scope a Software Project',
    quoteCategory: 'Web, Mobile & Custom Software'
  }
];

export const orderSteps = [
  {
    step: '01',
    title: 'Send Brief or File',
    icon: 'fab fa-whatsapp',
    description: 'Message us on WhatsApp (+260 775 948 814), email your document, or submit the online quote form.'
  },
  {
    step: '02',
    title: 'Confirm Quote & Timeline',
    icon: 'fas fa-file-invoice',
    description: 'We review your print quantity, design specs, or software scope and confirm pricing and delivery time.'
  },
  {
    step: '03',
    title: 'Production or Development',
    icon: 'fas fa-cogs',
    description: 'Your documents are printed confidentially, designs crafted in high resolution, or software built with milestone updates.'
  },
  {
    step: '04',
    title: 'Pickup, Delivery or Launch',
    icon: 'fas fa-check-circle',
    description: 'Collect in Mansa/Kabwe, arrange Zambia-wide courier delivery, or receive final digital/cloud handoff.'
  }
];