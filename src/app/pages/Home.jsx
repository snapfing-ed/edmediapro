import { useSiteData } from '../hooks/useSiteData.js';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';

export default function Home() {
  const { pages, services } = useSiteData();
  const cards = [
    ['fa-print', 'Print & Docs', 'Printing & Document Shop', 'Fast, crisp colour and monochrome printing, scanning, photocopying, and confidential document handling.', '/services#printing-documents', 'View Print Services'],
    ['fa-pen-nib', 'Creative Studio', 'Graphic Design & Branding', 'Commercial visual identities and promotional graphics built for print and social media.', '/services#graphic-design', 'View Design Packages'],
    ['fa-code', 'Engineering', 'Web, Mobile & Software Development', 'Reliable websites, mobile platforms, and internal management systems tailored to your workflow.', '/services#web-software', 'View Software Solutions'],
    ['fa-briefcase', 'All-In-One', 'Business Launch & Bulk Packs', 'Brand identity, printed marketing materials, and a live website in one coordinated package.', '/contact', 'Request Bundle Quote']
  ];

  return (
    <AppLayout>
      <section className="hero-fullbleed" id="hero">
        <div className="hero-inner">
          <h1 className="hero-headline">Print, design & software for the <span>businesses Zambia is building.</span></h1>
          <p className="hero-subline">From a same-day print job to a custom business system, ED MEDIA PRO handles printing, branding and software under one roof — serving organizations in Mansa, Kabwe, Lusaka and clients worldwide.</p>
          <div className="hero-cta-row"><Link to="/services" className="hero-btn-primary">{pages.heroPrimaryCta || "Explore Services"}</Link><Link to="/contact" className="hero-btn-outline">{pages.heroSecondaryCta || "Request a Quote"}</Link></div>
        </div>
      </section>
      <section className="stats-band" aria-label="ED MEDIA PRO at a glance">
        <div className="stats-inner">
          <div className="stat-item"><span className="stat-value">20+</span><span className="stat-label">Businesses, schools & ministries served</span></div>
          <div className="stat-item"><span className="stat-value">24h</span><span className="stat-label">Print & document turnaround</span></div>
          <div className="stat-item"><span className="stat-value">3</span><span className="stat-label">Cities served: Mansa, Kabwe & Lusaka</span></div>
          <div className="stat-item"><span className="stat-value">24-72h</span><span className="stat-label">Design turnaround</span></div>
        </div>
      </section>
      <section className="section" id="featured-services">
        <div className="section-container">
          <div className="section-header"><span className="section-eyebrow">What We Deliver</span><h2 className="section-title">Featured Services & Solutions</h2><p className="section-subtitle">Order print jobs, commission brand visuals, or launch custom software directly with our team.</p></div>
          <div className="featured-grid">{cards.map(([icon, tag, title, copy, href, label]) => (
            <article className="featured-card" key={title}><div className="featured-card-top"><span className="featured-icon"><i className={`fas ${icon}`} /></span><span className="featured-tag">{tag}</span></div><h3>{title}</h3><p>{copy}</p><Link to={href} className="featured-link">{label} <i className="fas fa-arrow-right" /></Link></article>
          ))}</div>
        </div>
      </section>
      <section className="open-band"><div className="section-container"><div className="section-header"><span className="section-eyebrow">Why ED MEDIA PRO</span><h2 className="section-title">Practical Execution, Zero Friction</h2></div><div className="editorial-rows">
        <div className="editorial-item"><span className="editorial-num">01 / ONE PARTNER</span><h3>Design, Print & Code Together</h3><p>Your brand guidelines flow directly from design into print and web production.</p></div>
        <div className="editorial-item"><span className="editorial-num">02 / STRICT CONFIDENTIALITY</span><h3>Trusted Document Handling</h3><p>Sensitive documents are processed discreetly and purged immediately on request.</p></div>
        <div className="editorial-item"><span className="editorial-num">03 / DIRECT ACCESS</span><h3>Fast Quotes via Web or WhatsApp</h3><p>Request clear deliverables through the quote form or WhatsApp.</p></div>
      </div></div></section>
      <section className="cta-fullbleed"><div className="section-container cta-fullbleed-inner"><div><h2>Ready to start a print, design, or software project?</h2><p>Send your project details in the browser or chat directly on WhatsApp.</p></div><div className="hero-cta-row"><Link to="/contact" className="hero-btn-primary">Send a Message</Link><Link to="/work" className="hero-btn-outline">See Selected Work</Link></div></div></section>
    </AppLayout>
  );
}
