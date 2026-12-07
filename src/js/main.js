// src/js/main.js
import { inject } from '@vercel/analytics';
import {
  renderSkills,
  renderProjects,
  syncDynamicProjects,
  initProjectFilters,
  initGalleryModal,
  renderCertifications
} from './render.js';
import { initParticles } from './modules/particles.js';
import { initCursorGlow } from './modules/cursor.js';
import { initNavbar } from './modules/navbar.js';
import { initTyping } from './modules/typing.js';
import { initAnimations } from './modules/animations.js';
import { initContact } from './modules/contact.js';
import { initAIChat } from './modules/ai-chat.js';

// Initialize Vercel Web Analytics
inject();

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
  initTyping();
  initAnimations();
  initParticles();
  initCursorGlow();
  initContact();
  initAIChat();

  // 3. Keep footer copyright year current
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
