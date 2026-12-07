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
import { initNavbar } from './modules/navbar.js';
import { initAnimations } from './modules/animations.js';
import { initContact } from './modules/contact.js';
import { initAIChat } from './modules/ai-chat.js';
import { renderHeader } from './components/header.js';
import { renderFooter } from './components/footer.js';
import { renderHomePage } from '../pages/home.js';
import { renderServicesPage } from '../pages/services.js';
import { renderWorkPage } from '../pages/work.js';
import { renderAboutPage } from '../pages/about.js';
import { renderContactPage } from '../pages/contact.js';

document.addEventListener('DOMContentLoaded', () => {
  // 0. Render the shared header and footer components once for every page
  renderHeader();
  renderFooter();

  const path = window.location.pathname;
  if (path.endsWith('/services.html') || path.endsWith('/services')) renderServicesPage();
  else if (path.endsWith('/work.html') || path.endsWith('/work')) renderWorkPage();
  else if (path.endsWith('/about.html') || path.endsWith('/about')) renderAboutPage();
  else if (path.endsWith('/contact.html') || path.endsWith('/contact')) renderContactPage();
  else renderHomePage();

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

  // 3. Initialize shared UI and the client assistant
  initNavbar();
  initAnimations();
  initContact();
  initAIChat();

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});