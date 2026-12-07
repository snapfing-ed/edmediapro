export function renderContactPage() {
  const main = document.getElementById('main');
  if (!main) return;

  main.innerHTML = `
    <section class="page-banner">
      <div class="page-banner-inner">
        <span class="section-eyebrow">Quote &amp; Order Desk</span>
        <h1>Start Your Print, Design, or Software Project</h1>
        <p>Reach out directly on WhatsApp for urgent document printing, or send your design and software specifications below.</p>
      </div>
    </section>

    <section class="section">
      <div class="section-container contact-grid" data-animate>
        <div class="contact-stack">
          <div class="contact-card"><div class="contact-card-head"><div class="icon-box"><i class="fab fa-whatsapp" aria-hidden="true"></i></div><h3>Fast WhatsApp Order Desk</h3></div><p>Best for print documents, flyer briefs, or quick service inquiries.</p><a href="https://wa.me/260775948814?text=Hello%20ED%20MEDIA%20PRO%2C%20I%20would%20like%20to%20request%20a%20quote." target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-block"><i class="fab fa-whatsapp" aria-hidden="true"></i> Chat on WhatsApp (+260 775 948 814)</a></div>
          <div class="contact-card"><div class="contact-card-head"><div class="icon-box"><i class="fas fa-envelope" aria-hidden="true"></i></div><h3>Official Email</h3></div><div class="contact-mono-value" id="emailAddress">edmediapro7@gmail.com</div><button type="button" id="copyEmailBtn" class="btn btn-secondary btn-sm"><i class="fas fa-copy" aria-hidden="true"></i> Copy Email Address</button></div>
          <div class="contact-card"><div class="contact-card-head"><div class="icon-box"><i class="fas fa-map-marker-alt" aria-hidden="true"></i></div><h3>Service Coverage</h3></div><p class="mb-0"><strong>Mansa &amp; Kabwe, Zambia</strong><br><strong>Nationwide &amp; International</strong></p></div>
        </div>

        <form class="contact-form" id="contactForm">
          <h3>Request a Service Quote</h3>
          <div class="form-group"><label for="senderName">Your Name or Organization</label><input type="text" id="senderName" name="name" class="form-control" placeholder="e.g. Chanda Mwila / Kabwe Enterprises" required></div>
          <div class="form-group"><label for="senderEmail">Email Address or Phone / WhatsApp</label><input type="text" id="senderEmail" name="email" class="form-control" placeholder="you@example.com or +260..." required></div>
          <div class="form-group"><label for="senderSubject">Service Needed</label><select id="senderSubject" name="subject" class="form-control"><option value="Printing & Document Services">Printing &amp; Document Services</option><option value="Graphic Design & Branding">Graphic Design &amp; Branding</option><option value="Web, Mobile & Custom Software">Web, Mobile &amp; Custom Software Development</option><option value="General / Combined Package">Combined Brand + Web / Print Package</option></select></div>
          <div class="form-group"><label for="senderMessage">Project Details, Quantities &amp; Timeline</label><textarea id="senderMessage" name="message" class="form-control" rows="5" placeholder="Describe what you need printed, designed, or built..." required></textarea></div>
          <div class="form-actions-row"><button type="submit" class="btn btn-primary" id="contactSubmitBtn"><i class="fas fa-envelope" aria-hidden="true"></i> Send via Email</button><button type="button" class="btn btn-secondary" id="sendWhatsAppBtn"><i class="fab fa-whatsapp" aria-hidden="true"></i> Send via WhatsApp</button></div>
          <p class="form-feedback" id="formFeedback" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>
  `;
}
