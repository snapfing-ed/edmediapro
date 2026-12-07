export function renderAboutPage() {
  const main = document.getElementById('main');
  if (!main) return;

  main.innerHTML = `
    <section class="page-banner">
      <div class="page-banner-inner">
        <span class="section-eyebrow">About Us</span>
        <h1>Engineering Logic Meets Creative Design</h1>
        <p>How ED MEDIA PRO combines reliable software engineering, brand storytelling, and everyday document services for Zambian businesses and institutions.</p>
      </div>
    </section>

    <section class="section">
      <div class="section-container about-grid" data-animate>
        <div class="about-narrative">
          <span class="section-eyebrow">Our Story</span>
          <h2 class="section-title">Built for Practical, Real-World Impact</h2>
          <p class="body-copy"><strong>ED MEDIA PRO</strong> is a multidisciplinary digital studio, software engineering practice, and document service centre serving businesses, schools, churches, authors, and individuals across Zambia.</p>
          <p class="body-copy body-copy-last">Instead of splitting your brand across separate printers, designers, and developers, ED MEDIA PRO delivers cohesive print, visual, and digital systems under one roof.</p>
          <div class="actions-row"><a href="services.html" class="btn btn-primary">Explore Our Services</a><a href="contact.html" class="btn btn-secondary">Request a Quote</a></div>
        </div>
        <div class="about-pillars">
          <article class="pillar-card"><div class="pillar-icon"><i class="fas fa-bullseye" aria-hidden="true"></i></div><h3>Our Mission</h3><p>To equip organizations and everyday clients with fast document services, standout visuals, and dependable digital tools.</p></article>
          <article class="pillar-card"><div class="pillar-icon"><i class="fas fa-shield-alt" aria-hidden="true"></i></div><h3>Our Standards</h3><p>Strict confidentiality, clear timelines, and clean engineering built for long-term reliability.</p></article>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="section-container">
        <div class="section-header" data-animate><span class="section-eyebrow">Technical &amp; Creative Capabilities</span><h2 class="section-title">Tools &amp; Technologies We Deliver With</h2></div>
        <div id="skillsContent" data-animate></div>
      </div>
    </section>
  `;
}
