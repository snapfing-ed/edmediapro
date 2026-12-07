export function renderWorkPage() {
  const main = document.getElementById('main');
  if (!main) return;

  main.innerHTML = `
    <section class="page-banner">
      <div class="page-banner-inner">
        <span class="section-eyebrow">Proven Delivery</span>
        <h1>Software Systems &amp; Creative Campaigns</h1>
        <p>Explore full-stack platforms, desktop management software, automation tools, and commercial brand campaigns delivered by ED MEDIA PRO.</p>
      </div>
    </section>

    <section class="section">
      <div class="section-container">
        <div class="project-filters" role="group" aria-label="Filter portfolio work">
          <button type="button" class="filter-btn active" data-filter="all">All Work</button>
          <button type="button" class="filter-btn" data-filter="design">Design &amp; Branding</button>
          <button type="button" class="filter-btn" data-filter="fullstack">Full-Stack &amp; Systems</button>
          <button type="button" class="filter-btn" data-filter="desktop">Desktop Apps</button>
        </div>
        <div class="projects-grid" id="projectsGrid" data-animate></div>
        <div class="cta-banner" data-animate>
          <h2>Want Similar Results for Your Organization?</h2>
          <p>Whether you need an event campaign kit or a custom management system, let's scope your project.</p>
          <div class="cta-actions"><a href="contact.html" class="btn btn-primary">Start Your Project</a><a href="services.html" class="btn btn-secondary">View All Services</a></div>
        </div>
      </div>
    </section>

    <div class="modal-backdrop" id="galleryModal" role="dialog" aria-modal="true" aria-labelledby="galleryModalTitle">
      <div class="modal-dialog">
        <button type="button" class="modal-close" id="closeGalleryModal" aria-label="Close gallery"><i class="fas fa-times" aria-hidden="true"></i></button>
        <h3 id="galleryModalTitle">ED MEDIA PRO &mdash; Campaign Gallery</h3>
        <div id="galleryModalBody"></div>
      </div>
    </div>
  `;
}
