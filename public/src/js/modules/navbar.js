// src/js/modules/navbar.js
export function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const links = document.querySelectorAll('.nav-link');

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (toggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    links.forEach((link) => link.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  // Highlight active route (works for /, /services, /services.html, etc.)
  const normalizePath = (p) => {
    const cleaned = (p || '/').replace(/\/index\.html$/i, '/').replace(/\.html$/i, '').replace(/\/+$/, '');
    return cleaned === '' ? '/' : cleaned;
  };

  const currentPath = normalizePath(window.location.pathname);
  links.forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (href.startsWith('#')) return;
    const linkPath = normalizePath(new URL(href, window.location.origin).pathname);
    link.classList.toggle('active', linkPath === currentPath);
  });
}