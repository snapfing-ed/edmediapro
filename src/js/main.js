// src/js/main.js
import {
  renderServices,
  renderOrderSteps,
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

document.addEventListener('DOMContentLoaded', () => {
  // 1. Render sections present on the active route
  renderServices();
  renderOrderSteps();
  renderSkills();
  renderProjects('all');
  syncDynamicProjects();
  initProjectFilters();
  initGalleryModal();
  renderCertifications();

  // 2. Pre-fill service dropdown on contact.html if ?service=... is in URL
  const serviceSelect = document.getElementById('senderSubject');
  if (serviceSelect) {
    const requested = new URLSearchParams(window.location.search).get('service');
    if (requested) {
      const match = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === requested.toLowerCase()
      );
      if (match) serviceSelect.value = match.value;
    }
  }

  // 3. Initialize shared UI, ambient effects & AI Client Assistant
  initNavbar();
  initTyping();
  initAnimations();
  initParticles();
  initCursorGlow();
  initContact();
  initAIChat();

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});