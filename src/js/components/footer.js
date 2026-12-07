export function renderFooter() {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="section-container">
      <div class="footer-grid">
        <div class="footer-col">
          <a href="index.html" class="footer-brand-link" aria-label="ED MEDIA PRO home">
            <img src="src/assets/logo-white.png" alt="" class="brand-logo-img" width="36" height="36">
            <span class="brand-lockup">
              <span class="brand-name">ED MEDIA PRO</span>
              <span class="brand-sub">Quality Our Priority</span>
            </span>
          </a>
          <p class="footer-tagline">
            Commercial printing, document services, graphic design, and custom web &amp; software engineering led by Edward Jr. Kasongo.
          </p>
          <div class="footer-socials" aria-label="Social Media Links">
            <a href="https://wa.me/260775948814" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i class="fab fa-whatsapp" aria-hidden="true"></i></a>
            <a href="https://www.linkedin.com/in/edward-jr-kasongo-b0a852259" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i class="fab fa-linkedin-in" aria-hidden="true"></i></a>
            <a href="https://www.instagram.com/edwardjrkasongo" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i class="fab fa-instagram" aria-hidden="true"></i></a>
            <a href="https://github.com/AstroTechZM" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><i class="fab fa-github" aria-hidden="true"></i></a>
          </div>
        </div>

        <div class="footer-col">
          <h3>Quick Links</h3>
          <ul class="footer-list">
            <li><a href="index.html">Home</a></li>
            <li><a href="services.html">Services</a></li>
            <li><a href="work.html">Selected Work</a></li>
            <li><a href="about.html">About &amp; Credentials</a></li>
            <li><a href="contact.html">Request a Quote</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Core Services</h3>
          <ul class="footer-list">
            <li><a href="services.html#printing">Printing &amp; Document Shop</a></li>
            <li><a href="services.html#design">Graphic Design &amp; Branding</a></li>
            <li><a href="services.html#software">Web, Mobile &amp; Software Dev</a></li>
            <li><a href="contact.html">Bulk &amp; Corporate Orders</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3>Contact &amp; Hours</h3>
          <ul class="footer-list footer-contact-list">
            <li><i class="fab fa-whatsapp" aria-hidden="true"></i><a href="https://wa.me/260775948814" target="_blank" rel="noopener noreferrer">+260 775 948 814</a></li>
            <li><i class="fas fa-envelope" aria-hidden="true"></i><a href="mailto:edmediapro7@gmail.com">edmediapro7@gmail.com</a></li>
            <li><i class="fas fa-location-dot" aria-hidden="true"></i><span>Mansa, Kabwe &amp; Lusaka, Zambia (Remote Worldwide)</span></li>
            <li><i class="fas fa-clock" aria-hidden="true"></i><span>Mon &ndash; Sat: 08:00 &ndash; 18:00 CAT</span></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; <span id="currentYear">2026</span> ED MEDIA PRO &bull; Edward Jr. Kasongo. All rights reserved.</p>
        <a href="#hero" class="footer-top-link" aria-label="Back to top"><i class="fas fa-arrow-up" aria-hidden="true"></i> Back to Top</a>
      </div>
    </div>
  `;

  const yearEl = footer.querySelector('#currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}
