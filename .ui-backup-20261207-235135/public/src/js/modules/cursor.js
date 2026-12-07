// src/js/modules/cursor.js
export function initCursorGlow() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  if (prefersReduced || isTouch) {
    glow.style.display = 'none';
    return;
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    },
    { passive: true }
  );
}
