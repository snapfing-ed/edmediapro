// src/js/modules/typing.js
export function initTyping() {
  const target = document.getElementById('typingText');
  if (!target) return;

  const roles = [
    'Software Engineering & Web Development',
    'Printing Shop & Document Service Centre',
    'Graphic Design & Brand Identity Studio',
    'Mobile Apps & Custom Business Systems'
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
    charIndex = isDeleting ? charIndex - 1 : charIndex + 1;
    target.textContent = current.slice(0, charIndex);

    let delay = isDeleting ? 38 : 72;
    if (!isDeleting && charIndex === current.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 320;
    }
    setTimeout(tick, delay);
  };

  setTimeout(tick, 1800);
}