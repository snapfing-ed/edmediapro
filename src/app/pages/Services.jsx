import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { servicePillars as defaultPillars, orderSteps } from '../../data/services.js';

export default function Services() {
  const [pillars, setPillars] = useState(defaultPillars);
  const [info, setInfo] = useState({
    locations: 'Mansa, Kabwe & Lusaka, Zambia',
    hours: 'Monday â€“ Saturday: 08:00 â€“ 18:00 CAT',
    phoneDisplay: '+260 775 948 814',
    email: 'edmediapro7@gmail.com'
  });

  useEffect(() => {
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.services) && data.services.length) setPillars(data.services);
        if (data?.settings) setInfo((prev) => ({ ...prev, ...data.settings }));
      })
      .catch(() => {});
  }, []);

  return (
    <AppLayout>
      <section className="page-banner">
        <div className="page-banner-inner">
          <span className="section-eyebrow">Service Centre &amp; Digital Studio</span>
          <h1>Commercial Printing, Graphic Design &amp; Software Engineering</h1>
          <p>
            Everything your business, school, church, or organization needs to communicate professionally and operate digitallyâ€”handled with speed and confidentiality.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="section-container">
          <div className="services-grid" id="servicesGrid">
            {pillars.map((pillar) => (
              <article className="featured-card" id={pillar.id} key={pillar.id}>
                <div className="featured-card-top">
                  <span className="featured-icon"><i className={pillar.icon || 'fas fa-briefcase'} /></span>
                  <span className="featured-tag">{pillar.turnaround}</span>
                </div>
                <h3>{pillar.title}</h3>
                <p>{pillar.summary}</p>
                <ul className="featured-bullets">
                  {(pillar.items || []).map((item) => (
                    <li key={item.name}>
                      <i className="fas fa-check" /> {item.name}
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/contact?service=${encodeURIComponent(pillar.quoteCategory || pillar.title)}`}
                  className="featured-link"
                >
                  {pillar.ctaText || 'Request a Quote'} <i className="fas fa-arrow-right" />
                </Link>
              </article>
            ))}
          </div>
          <div className="centre-info-strip">
            <div className="centre-info-item">
              <h4><i className="fas fa-map-marker-alt" /> Service Locations</h4>
              <p>{info.locations} â€” with courier and remote delivery.</p>
            </div>
            <div className="centre-info-item">
              <h4><i className="fas fa-clock" /> Operating Hours</h4>
              <p>{info.hours}.</p>
            </div>
            <div className="centre-info-item">
              <h4><i className="fas fa-shield-alt" /> Strict Confidentiality</h4>
              <p>Sensitive documents and records are handled privately.</p>
            </div>
            <div className="centre-info-item">
              <h4><i className="fab fa-whatsapp" /> Quick File Submission</h4>
              <p>Send files to <strong>{info.phoneDisplay}</strong> or <strong>{info.email}</strong>.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="section section-alt">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">Workflow</span>
            <h2 className="section-title">4-Step Order &amp; Delivery Process</h2>
          </div>
          <div className="steps-grid">
            {orderSteps.map((step) => (
              <div className="step-card" key={step.step}>
                <div className="step-header">
                  <span className="step-number">STEP {step.step}</span>
                  <div className="icon-box icon-box-sm"><i className={step.icon} /></div>
                </div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppLayout>
  );
}