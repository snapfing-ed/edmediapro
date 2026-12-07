// src/js/modules/animations.js
export function initAnimations() {
  const animatedEls = document.querySelectorAll('[data-animate]');
  if (animatedEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    animatedEls.forEach((el) => revealObserver.observe(el));
  }

  // Smooth hero stat counters
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  counters.forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 24));

    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = `${target}+`;
        clearInterval(timer);
      } else {
        el.textContent = `${current}+`;
      }
    }, 45);
  });
}
