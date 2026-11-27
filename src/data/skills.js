// src/data/skills.js
export const skillCategories = [
  {
    id: 'development',
    label: 'Development',
    icon: 'fas fa-code',
    skills: [
      { name: 'HTML5', icon: 'fab fa-html5', color: '#e44d26', tier: 'Core Stack', context: 'Semantic & Accessible UI' },
      { name: 'CSS3', icon: 'fab fa-css3-alt', color: '#264de4', tier: 'Core Stack', context: 'Responsive Layouts & Animations' },
      { name: 'JavaScript (ES6+)', icon: 'fab fa-js-square', color: '#f7df1e', tier: 'Core Stack', context: 'Modular Frontend & Async APIs' },
      { name: 'React & TypeScript', icon: 'fab fa-react', color: '#61dafb', tier: 'Frontend', context: 'AgriTech Smart Service' },
      { name: 'Node.js & Express', icon: 'fab fa-node-js', color: '#68a063', tier: 'Backend', context: 'REST APIs & Serverless' },
      { name: 'Java', icon: 'fab fa-java', color: '#f89820', tier: 'Software Dev', context: 'Swing Desktop & Automation' },
      { name: 'SQL (PostgreSQL / MySQL)', icon: 'fas fa-database', color: '#336791', tier: 'Database', context: 'Schema Design & HikariCP' },
      { name: 'Python', icon: 'fab fa-python', color: '#3776ab', tier: 'Scripting & AI', context: 'Automation & Data Workflows' }
    ]
  },
  {
    id: 'design',
    label: 'Design & Media',
    icon: 'fas fa-paint-brush',
    skills: [
      { name: 'Graphic Design', icon: 'fas fa-paint-brush', color: '#ff6b6b', tier: 'ED MEDIA PRO', context: '20+ Commercial Client Projects' },
      { name: 'Digital Branding', icon: 'fas fa-bullhorn', color: '#ff4f81', tier: 'ED MEDIA PRO', context: 'Visual Identities & Campaigns' },
      { name: 'Adobe Photoshop', icon: 'fas fa-image', color: '#31a8ff', tier: 'Production', context: 'Posters, Flyers & Print Media' },
      { name: 'UI/UX Design', icon: 'fas fa-layer-group', color: '#a259ff', tier: 'Product Design', context: 'Design Systems & Prototypes' },
      { name: 'Figma', icon: 'fab fa-figma', color: '#1abcfe', tier: 'Wireframing', context: 'Interactive App Flows' },
      { name: 'Photography', icon: 'fas fa-camera', color: '#ff9a44', tier: 'Visual Media', context: 'Event & Brand Storytelling' }
    ]
  },
  {
    id: 'tools',
    label: 'Tools & Infrastructure',
    icon: 'fas fa-wrench',
    skills: [
      { name: 'Git & GitHub', icon: 'fab fa-git-alt', color: '#f05032', tier: 'Version Control', context: 'Branching & Pages Deployment' },
      { name: 'AI / LLM Integration', icon: 'fas fa-brain', color: '#4285f4', tier: 'Applied AI', context: 'Google AI / Gemini APIs' },
      { name: 'Postman', icon: 'fas fa-paper-plane', color: '#ff6c37', tier: 'API Testing', context: 'Endpoint Verification' },
      { name: 'Vite & Maven', icon: 'fas fa-cubes', color: '#a855f7', tier: 'Build Tools', context: 'Web & Java Dependency Builds' },
      { name: 'VS Code', icon: 'fas fa-laptop-code', color: '#007acc', tier: 'Environment', context: 'Primary IDE & Debugging' },
      { name: 'Microsoft Office', icon: 'fab fa-microsoft', color: '#2b579a', tier: 'Documentation', context: 'Technical Specs & GTM Decks' }
    ]
  }
];