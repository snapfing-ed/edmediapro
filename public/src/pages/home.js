export function renderHomePage() {
  const main = document.getElementById('main');
  if (!main) return;

  main.innerHTML = `
    <section class="hero-fullbleed" id="hero">
      <div class="hero-inner">
        <h1 class="hero-headline">Print, design &amp; software for the <span>businesses Zambia is building.</span></h1>
        <p class="hero-subline">From a same-day print job to a custom business system, ED MEDIA PRO handles printing, branding and software under one roof &mdash; serving organizations in Mansa, Kabwe, Lusaka and clients worldwide.</p>
        <div class="hero-cta-row">
          <a href="services.html" class="hero-btn-primary">Explore Services</a>
          <a href="contact.html" class="hero-btn-outline">Request a Quote</a>
        </div>
      </div>
    </section>

    <section class="stats-band" aria-label="ED MEDIA PRO at a glance">
      <div class="stats-inner">
        <div class="stat-item"><span class="stat-value">20+</span><span class="stat-label">Businesses, schools &amp; ministries served</span></div>
        <div class="stat-item"><span class="stat-value">24h</span><span class="stat-label">Print &amp; document turnaround</span></div>
        <div class="stat-item"><span class="stat-value">3</span><span class="stat-label">Cities served: Mansa, Kabwe &amp; Lusaka</span></div>
        <div class="stat-item"><span class="stat-value">24&ndash;72h</span><span class="stat-label">Design turnaround</span></div>
      </div>
    </section>

    <section class="section" id="featured-services">
      <div class="section-container">
        <div class="section-header">
          <span class="section-eyebrow">What We Deliver</span>
          <h2 class="section-title">Featured Services &amp; Solutions</h2>
          <p class="section-subtitle">Order print jobs, commission brand visuals, or launch custom software directly with our team.</p>
        </div>
        <div class="featured-grid">
          ${[
            ['fa-print', 'Print &amp; Docs', 'Printing &amp; Document Shop', 'Fast, crisp colour and monochrome printing, scanning, photocopying, and confidential document handling.', 'services.html#printing', 'View Print Services'],
            ['fa-pen-nib', 'Creative Studio', 'Graphic Design &amp; Branding', 'Commercial visual identities and promotional graphics built for print and social media.', 'services.html#design', 'View Design Packages'],
            ['fa-code', 'Engineering', 'Web, Mobile &amp; Software Dev', 'Reliable websites, mobile platforms, and internal management systems tailored to your workflow.', 'services.html#software', 'View Software Solutions'],
            ['fa-briefcase', 'All-In-One', 'Business Launch &amp; Bulk Packs', 'Brand identity, printed marketing materials, and a live website in one coordinated package.', 'contact.html', 'Request Bundle Quote']
          ].map(([icon, tag, title, copy, href, link]) => `
            <article class="featured-card">
              <div class="featured-card-top"><span class="featured-icon"><i class="fas ${icon}" aria-hidden="true"></i></span><span class="featured-tag">${tag}</span></div>
              <h3>${title}</h3><p>${copy}</p>
              <a href="${href}" class="featured-link">${link} <i class="fas fa-arrow-right" aria-hidden="true"></i></a>
            </article>`).join('')}
        </div>
      </div>
    </section>

    <section class="open-band" aria-labelledby="howWeWorkHeading">
      <div class="section-container">
        <div class="section-header"><span class="section-eyebrow">Why ED MEDIA PRO</span><h2 class="section-title" id="howWeWorkHeading">Practical Execution, Zero Friction</h2></div>
        <div class="editorial-rows">
          <div class="editorial-item"><span class="editorial-num">01 / ONE PARTNER</span><h3>Design, Print &amp; Code Together</h3><p>Your brand guidelines flow directly from design into print and web production.</p></div>
          <div class="editorial-item"><span class="editorial-num">02 / STRICT CONFIDENTIALITY</span><h3>Trusted Document Handling</h3><p>Sensitive documents are processed discreetly and purged immediately on request.</p></div>
          <div class="editorial-item"><span class="editorial-num">03 / DIRECT ACCESS</span><h3>Fast Quotes via Web or WhatsApp</h3><p>Request clear deliverables through the quote form or WhatsApp.</p></div>
        </div>
      </div>
    </section>

    <section class="cta-fullbleed">
      <div class="section-container cta-fullbleed-inner">
        <div><h2>Ready to start a print, design, or software project?</h2><p>Send your project details in the browser or chat directly on WhatsApp.</p></div>
        <div class="hero-cta-row"><a href="contact.html" class="hero-btn-primary">Send a Message</a><a href="work.html" class="hero-btn-outline">See Selected Work</a></div>
      </div>
    </section>
  `;
}
