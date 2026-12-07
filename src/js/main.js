// src/js/main.js
import {
  renderSkills,
  renderProjects,
  syncDynamicProjects,
  initProjectFilters,
  initGalleryModal,
  renderCertifications
} from './render.js';
import { initNavbar } from './modules/navbar.js';
import { initAnimations } from './modules/animations.js';
import { initContact } from './modules/contact.js';
import { initAIChat } from './modules/ai-chat.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Render dynamic data sections & merge CMS items
  renderSkills();
  renderProjects('all');
  syncDynamicProjects();
  initProjectFilters();
  initGalleryModal();
  renderCertifications();

  // 2. Initialize interactive UI, ambient effects & AI Resume Assistant
  initNavbar();
  initAnimations();
  initContact();
  initAIChat();

  // 3. Keep footer copyright year current
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
