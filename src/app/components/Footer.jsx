import { Link } from 'react-router-dom';
import logoWhite from '../../assets/logo-white.png';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="section-container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="footer-brand-link" aria-label="ED MEDIA PRO home">
              <img src={logoWhite} alt="ED MEDIA PRO logo" className="brand-logo-img" width="36" height="36" />
              <span className="brand-lockup"><span className="brand-name">ED MEDIA PRO</span><span className="brand-sub">Quality Our Priority</span></span>
            </Link>
            <p className="footer-tagline">Commercial printing, document services, graphic design, and custom web & software engineering led by Edward Jr. Kasongo.</p>
            <div className="footer-socials" aria-label="Social Media Links">
              <a href="https://wa.me/260775948814" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i className="fab fa-whatsapp" /></a>
              <a href="https://www.linkedin.com/in/edward-jr-kasongo-b0a852259" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i className="fab fa-linkedin-in" /></a>
              <a href="https://www.instagram.com/edwardjrkasongo" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fab fa-instagram" /></a>
              <a href="https://github.com/AstroTechZM" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><i className="fab fa-github" /></a>
            </div>
          </div>
          <div className="footer-col"><h3>Quick Links</h3><ul className="footer-list"><li><Link to="/">Home</Link></li><li><Link to="/services">Services</Link></li><li><Link to="/work">Selected Work</Link></li><li><Link to="/about">About & Credentials</Link></li><li><Link to="/contact">Request a Quote</Link></li></ul></div>
          <div className="footer-col"><h3>Core Services</h3><ul className="footer-list"><li><Link to="/services#printing">Printing & Document Shop</Link></li><li><Link to="/services#design">Graphic Design & Branding</Link></li><li><Link to="/services#software">Web, Mobile & Software</Link></li><li><Link to="/contact">Bulk & Corporate Orders</Link></li></ul></div>
          <div className="footer-col"><h3>Contact & Hours</h3><ul className="footer-list footer-contact-list"><li><i className="fab fa-whatsapp" /><a href="https://wa.me/260775948814" target="_blank" rel="noopener noreferrer">+260 775 948 814</a></li><li><i className="fas fa-envelope" /><a href="mailto:edmediapro7@gmail.com">edmediapro7@gmail.com</a></li><li><i className="fas fa-location-dot" /><span>Mansa, Kabwe & Lusaka, Zambia</span></li><li><i className="fas fa-clock" /><span>Mon – Sat: 08:00 – 18:00 CAT</span></li></ul></div>
        </div>
        <div className="footer-bottom"><p>&copy; {year} ED MEDIA PRO — Edward Jr. Kasongo. All rights reserved.</p><a href="#hero" className="footer-top-link" aria-label="Back to top"><i className="fas fa-arrow-up" /> Back to Top</a></div>
      </div>
    </footer>
  );
}