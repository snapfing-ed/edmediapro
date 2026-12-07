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
    const mobileMq = window.matchMedia('(max-width: 900px)');

    const syncMenuInert = (isOpen) => {
      if (mobileMq.matches) {
        navLinks.inert = !isOpen;
      } else {
        navLinks.inert = false;
      }
    };

    const closeMenu = (restoreFocus = false) => {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      syncMenuInert(false);
      if (restoreFocus) toggle.focus();
    };

    syncMenuInert(false);
    mobileMq.addEventListener('change', () => {
      syncMenuInert(navLinks.classList.contains('open'));
    });

    toggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      syncMenuInert(isOpen);
    });

    links.forEach((link) => link.addEventListener('click', () => closeMenu(false)));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu(true);
      }
    });
  }

  // Highlight active section link while scrolling
  const sections = document.querySelectorAll('main section[id]');
  if (sections.length && links.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            links.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
}