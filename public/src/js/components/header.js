export function renderHeader() {
  const header = document.getElementById('navbar');
  if (!header) return;

  const path = window.location.pathname;
  const isActive = (name) => {
    if (name === 'index') return path === '/' || path.endsWith('/index.html') || path === '';
    return path.endsWith(`/${name}.html`) || path.endsWith(`/${name}`);
  };

  header.innerHTML = `
    <div class="nav-container">
      <a href="index.html" class="nav-brand" aria-label="ED MEDIA PRO home">
        <img src="src/assets/logo.png" alt="" class="brand-logo-img" width="36" height="36">
        <span class="brand-lockup">
          <span class="brand-name">ED MEDIA PRO</span>
          <span class="brand-sub">Quality Our Priority</span>
        </span>
      </a>

      <button
        type="button"
        class="nav-toggle"
        id="navToggle"
        aria-label="Toggle navigation"
        aria-expanded="false"
        aria-controls="navLinks"
      >
        <i class="fas fa-bars" aria-hidden="true"></i>
      </button>

      <nav class="nav-links" id="navLinks" aria-label="Primary Navigation">
        <a href="index.html" class="nav-link${isActive('index') ? ' active' : ''}">Home</a>
        <a href="services.html" class="nav-link${isActive('services') ? ' active' : ''}">Services</a>
        <a href="work.html" class="nav-link${isActive('work') ? ' active' : ''}">Work</a>
        <a href="about.html" class="nav-link${isActive('about') ? ' active' : ''}">About</a>
        <a href="contact.html" class="btn btn-primary nav-cta">Request a Quote</a>
      </nav>
    </div>
  `;
}
