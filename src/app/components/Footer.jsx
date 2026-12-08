import { useSiteData } from '../hooks/useSiteData.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logoWhite from '../../assets/logo-white.png';

export default function Footer() {
  const { settings } = useSiteData();
  const year = new Date().getFullYear();
  const [cfg, setCfg] = useState({
    businessName: 'ED MEDIA PRO',
    tagline: '{settings.tagline}',
    phoneDisplay: '{settings.phoneDisplay}',
    whatsappNumber: '260775948814',
    email: '{settings.email}',
    locations: 'Mansa, Kabwe & Lusaka, Zambia',
    hours: 'Mon â€“ Sat: 08:00 â€“ 18:00 CAT',
    linkedinUrl: 'https://www.linkedin.com/in/edward-jr-kasongo-b0a852259',
    instagramUrl: 'https://www.instagram.com/edwardjrkasongo',
    githubUrl: 'https://github.com/AstroTechZM'
  });

  useEffect(() => {
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) setCfg((prev) => ({ ...prev, ...data.settings }));
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="site-footer">
      <div className="section-container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="footer-brand-link" aria-label={`${cfg.businessName} home`}>
              <img src={logoWhite} alt={`${cfg.businessName} logo`} className="brand-logo-img" width="36" height="36" />
              <span className="brand-lockup">
                <span className="brand-name">{cfg.businessName}</span>
                <span className="brand-sub">{cfg.tagline}</span>
              </span>
            </Link>
            <p className="footer-tagline">
              Commercial printing, document services, graphic design, and custom web &amp; software engineering led by Edward Jr. Kasongo.
            </p>
            <div className="footer-socials" aria-label="Social Media Links">
              <a href={`https://wa.me/${cfg.whatsappNumber}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                <i className="fab fa-whatsapp" />
              </a>
              <a href={cfg.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <i className="fab fa-linkedin-in" />
              </a>
              <a href={cfg.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <i className="fab fa-instagram" />
              </a>
              <a href={cfg.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <i className="fab fa-github" />
              </a>
            </div>
          </div>
          <div className="footer-col">
            <h3>Quick Links</h3>
            <ul className="footer-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/work">Selected Work</Link></li>
              <li><Link to="/about">About &amp; Credentials</Link></li>
              <li><Link to="/contact">Request a Quote</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Core Services</h3>
            <ul className="footer-list">
              <li><Link to="/services#printing-documents">Printing &amp; Document Shop</Link></li>
              <li><Link to="/services#graphic-design">Graphic Design &amp; Branding</Link></li>
              <li><Link to="/services#web-software">Web, Mobile &amp; Software</Link></li>
              <li><Link to="/contact">Bulk &amp; Corporate Orders</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h3>Contact &amp; Hours</h3>
            <ul className="footer-list footer-contact-list">
              <li>
                <i className="fab fa-whatsapp" />
                <a href={`https://wa.me/${cfg.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                  {cfg.phoneDisplay}
                </a>
              </li>
              <li>
                <i className="fas fa-envelope" />
                <a href={`mailto:${cfg.email}`}>{cfg.email}</a>
              </li>
              <li>
                <i className="fas fa-location-dot" />
                <span>{cfg.locations}</span>
              </li>
              <li>
                <i className="fas fa-clock" />
                <span>{cfg.hours}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {year} {cfg.businessName} â€” Edward Jr. Kasongo. All rights reserved.</p>
          <a href="#hero" className="footer-top-link" aria-label="Back to top">
            <i className="fas fa-arrow-up" /> Back to Top
          </a>
        </div>
      </div>
    </footer>
  );
}