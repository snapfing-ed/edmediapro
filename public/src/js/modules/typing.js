// src/js/modules/typing.js
export function initTyping() {
  const target = document.getElementById('typingText');
  if (!target) return;

  const roles = [
    'Full-stack engineer · systems builder',
    'Software developer · problem solver',
    'Creative designer · brand builder',
    'Founder · ED MEDIA PRO'
  ];

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].length;
  let isDeleting = true;

  const tick = () => {
    const current = roles[roleIndex];

    if (isDeleting) {
      charIndex--;
      target.textContent = current.slice(0, charIndex);
    } else {
      charIndex++;
      target.textContent = current.slice(0, charIndex);
    }

    let delay = isDeleting ? 42 : 78;

    if (!isDeleting && charIndex === current.length) {
      delay = 1900;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 350;
    }

    setTimeout(tick, delay);
  };

  setTimeout(tick, 1800);
}
