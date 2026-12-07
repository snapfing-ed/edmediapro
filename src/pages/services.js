export function renderServicesPage() {
  const main = document.getElementById('main');
  if (!main) return;

  main.innerHTML = `
    <section class="page-banner">
      <div class="page-banner-inner">
        <span class="section-eyebrow">Service Centre &amp; Digital Studio</span>
        <h1>Commercial Printing, Graphic Design &amp; Software Engineering</h1>
        <p>Everything your business, school, church, or organization needs to communicate professionally and operate digitally&mdash;handled with speed and confidentiality.</p>
      </div>
    </section>

    <section class="section">
      <div class="section-container">
        <div class="services-grid" id="servicesGrid" data-animate></div>
        <div class="centre-info-strip" data-animate>
          <div class="centre-info-item"><h4><i class="fas fa-map-marker-alt" aria-hidden="true"></i> Service Locations</h4><p>Mansa &amp; Kabwe, Zambia &mdash; with courier and remote delivery.</p></div>
          <div class="centre-info-item"><h4><i class="fas fa-clock" aria-hidden="true"></i> Operating Hours</h4><p>Monday &ndash; Saturday: 08:00 &ndash; 18:00 CAT.</p></div>
          <div class="centre-info-item"><h4><i class="fas fa-shield-alt" aria-hidden="true"></i> Strict Confidentiality</h4><p>Sensitive documents and records are handled privately.</p></div>
          <div class="centre-info-item"><h4><i class="fab fa-whatsapp" aria-hidden="true"></i> Quick File Submission</h4><p>Send files to <strong>+260 775 948 814</strong> or <strong>edmediapro7@gmail.com</strong>.</p></div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="section-container">
        <div class="section-header" data-animate><span class="section-eyebrow">Workflow</span><h2 class="section-title">4-Step Order &amp; Delivery Process</h2></div>
        <div class="steps-grid" id="orderStepsGrid" data-animate></div>
      </div>
    </section>
  `;
}
