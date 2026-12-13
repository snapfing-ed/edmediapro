import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { useSiteData } from '../hooks/useSiteData.js';

export default function Services() {
  const { services, orderSteps, pages, settings } = useSiteData();
  const [activePillarId, setActivePillarId] = useState('all');

  const whatsappNum = settings.whatsappNumber || '260775948814';
  const buildWhatsAppLink = (serviceName, price) => {
    const msg = price
      ? `Hello ED MEDIA PRO, I would like to order / inquire about: ${serviceName} (${price}).`
      : `Hello ED MEDIA PRO, I would like to request a quote for: ${serviceName}.`;
    return `https://wa.me/${whatsappNum}?text=${encodeURIComponent(msg)}`;
  };

  const visiblePillars =
    activePillarId === 'all'
      ? services
      : services.filter((p) => p.id === activePillarId);

  const faqs = Array.isArray(pages?.faqs) ? pages.faqs : [];

  return (
    <AppLayout>
      <section className="page-banner">
        <div className="page-banner-inner">
          <span className="section-eyebrow">Master Service Catalog &amp; Rate Card (ZMW)</span>
          <h1>Printing, Statutory Cafe, Design &amp; Custom Software</h1>
          <p>
            Transparent Zambian Kwacha rates — walk-in production at our Mansa–Chembe Road shop and 100% digital delivery nationwide.
          </p>
          <div className="banner-actions">
            <a href="#rate-card" className="btn btn-light">
              <i className="fas fa-table" aria-hidden="true" /> View ZMW Rate Card
            </a>
            <a
              href={buildWhatsAppLink('General Service / Rate Card Inquiry')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-light"
            >
              <i className="fab fa-whatsapp" aria-hidden="true" /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* 1. Clean Compact Division Cards (No Cramped Checklists) */}
      <section className="section">
        <div className="section-container">
          <div className="services-grid">
            {services.map((pillar) => (
              <article className="service-pillar-card" id={pillar.id} key={pillar.id}>
                <div className="service-card-top">
                  <div className="service-icon-box">
                    <i className={pillar.icon || 'fas fa-briefcase'} aria-hidden="true" />
                  </div>
                  {pillar.pricingNote && (
                    <span className="service-turnaround service-turnaround-solid">
                      {pillar.pricingNote}
                    </span>
                  )}
                </div>

                <div>
                  <span className="section-eyebrow eyebrow-sm">{pillar.badge}</span>
                  <h3>{pillar.title}</h3>
                </div>

                <p className="service-pillar-summary">{pillar.summary}</p>

                <div className="pillar-meta-row">
                  <span><i className="fas fa-clock" aria-hidden="true" /> {pillar.turnaround}</span>
                  <span><i className="fas fa-list-ul" aria-hidden="true" /> {(pillar.items || []).length} services</span>
                </div>

                <div className="pillar-card-actions">
                  <a
                    href="#rate-card"
                    onClick={() => setActivePillarId(pillar.id)}
                    className="btn btn-secondary btn-block"
                  >
                    See {(pillar.items || []).length} Rates &darr;
                  </a>
                  <Link
                    to={`/contact?service=${encodeURIComponent(pillar.quoteCategory || pillar.title)}`}
                    className="btn btn-primary btn-block"
                  >
                    {pillar.ctaText || 'Request a Quote'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Wide Tabbed ZMW Rate Card Tables */}
      <section className="section section-alt" id="rate-card">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">Official ZMW Price List</span>
            <h2 className="section-title">Master Service Catalog &amp; Rate Card</h2>
          </div>

          <div className="rate-tabs" role="tablist" aria-label="Filter rate card by service division">
            <button
              type="button"
              role="tab"
              aria-selected={activePillarId === 'all'}
              className={`rate-tab-btn ${activePillarId === 'all' ? 'active' : ''}`}
              onClick={() => setActivePillarId('all')}
            >
              All Services ({services.reduce((acc, s) => acc + (s.items?.length || 0), 0)})
            </button>
            {services.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={activePillarId === pillar.id}
                className={`rate-tab-btn ${activePillarId === pillar.id ? 'active' : ''}`}
                onClick={() => setActivePillarId(pillar.id)}
              >
                <i className={pillar.icon || 'fas fa-tag'} aria-hidden="true" /> {pillar.title}
              </button>
            ))}
          </div>

          <div className="rate-tables-stack">
            {visiblePillars.map((pillar) => (
              <div className="rate-table-card" key={pillar.id}>
                <div className="rate-table-header">
                  <div>
                    <span className="section-eyebrow eyebrow-sm">{pillar.badge}</span>
                    <h3>
                      <i className={pillar.icon || 'fas fa-briefcase'} aria-hidden="true" /> {pillar.title}
                    </h3>
                  </div>
                  {pillar.turnaround && <span className="service-turnaround">{pillar.turnaround}</span>}
                </div>

                <div className="rate-table-wrap" role="region" aria-label={`${pillar.title} rates`} tabIndex="0">
                  <table className="rate-table">
                    <thead>
                      <tr>
                        <th>Service / Solution</th>
                        <th>Specification &amp; Deliverables</th>
                        <th>Rate (ZMW)</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(pillar.items || []).map((item, idx) => (
                        <tr key={idx}>
                          <td className="rate-cell-name" data-label="Service">
                            <strong>{item.name}</strong>
                          </td>
                          <td className="rate-cell-detail" data-label="Details">{item.detail || 'Standard specification'}</td>
                          <td className="rate-cell-price" data-label="Rate (ZMW)">
                            <span className="service-price">{item.price || 'Custom Quote'}</span>
                          </td>
                          <td className="rate-cell-action" data-label="Order or inquire">
                            <div className="rate-action-group">
                              <a
                                href={buildWhatsAppLink(item.name, item.price)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-rate-wa"
                              >
                                <i className="fab fa-whatsapp" aria-hidden="true" /> Order
                              </a>
                              <Link
                                to={`/contact?service=${encodeURIComponent(pillar.quoteCategory || pillar.title)}`}
                                className="btn-rate-quote"
                              >
                                Quote
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>

          {/* 3. Payment Terms & Domain/Hosting Policy */}
          <div className="policy-grid">
            <article className="policy-card">
              <h3><i className="fas fa-wallet" aria-hidden="true" /> Standard Terms &amp; Payment Notes</h3>
              <ul>
                <li><strong>Currency:</strong> All rates are quoted in Zambian Kwacha (ZMW / K).</li>
                <li><strong>Walk-In &amp; Cafe Filings:</strong> Full payment upon service at our Mansa–Chembe Road shop.</li>
                <li><strong>Design &amp; Software:</strong> 50% deposit to commence, with the 50% balance due prior to final file handover or live launch.</li>
                <li><strong>Bulk &amp; Institutional Discounts:</strong> Custom discounted rates available for schools, churches, NGOs, and corporate bulk print orders (20+ ID cards).</li>
              </ul>
            </article>

            <article className="policy-card">
              <h3><i className="fas fa-server" aria-hidden="true" /> Domain, Hosting &amp; Infrastructure Policy</h3>
              <ul>
                <li><strong>Domains:</strong> ED MEDIA PRO does not offer direct domain registration; clients register and retain full ownership of their domain names.</li>
                <li><strong>Cloud Hosting &amp; Billing Split:</strong> For clients without an internal technical team, ED MEDIA PRO deploys applications to the required cloud providers on their behalf. Clients pay all ongoing cloud/hosting bills directly to the provider, while ED MEDIA PRO bills separately for engineering, deployment, and requested support work.</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* 4. Ordering Workflow & Desk Info */}
      <section className="section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">Simple Workflow</span>
            <h2 className="section-title">How Ordering &amp; Delivery Works</h2>
          </div>
          <div className="steps-grid">
            {orderSteps.map((s) => (
              <div className="step-card" key={s.step}>
                <span className="step-number">STEP {s.step}</span>
                <h3>
                  <i className={s.icon} style={{ marginRight: '0.4rem' }} aria-hidden="true" />
                  {s.title}
                </h3>
                <p>{s.description}</p>
              </div>
            ))}
          </div>

          <div className="centre-info-strip">
            <div className="centre-info-item">
              <h4><i className="fas fa-map-marker-alt" /> Service Areas</h4>
              <p>{settings.locations}</p>
            </div>
            <div className="centre-info-item">
              <h4><i className="fas fa-clock" /> Operating Hours</h4>
              <p>{settings.hours}</p>
            </div>
            <div className="centre-info-item">
              <h4><i className="fab fa-whatsapp" /> Direct Desk</h4>
              <p>
                <a
                  href={buildWhatsAppLink('General Service Inquiry')}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'underline' }}
                >
                  {settings.phoneDisplay}
                </a>{' '}
                · {settings.email}
              </p>
            </div>
            <div className="centre-info-item">
              <h4><i className="fas fa-shield-alt" /> Data Privacy</h4>
              <p>Confidential bank statements &amp; legal documents purged immediately after printing.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQs */}
      {faqs.length > 0 && (
        <section className="section section-alt">
          <div className="section-container">
            <div className="section-header">
              <span className="section-eyebrow">Common Questions</span>
              <h2 className="section-title">Service &amp; Billing FAQs</h2>
            </div>
            <div className="faq-grid">
              {faqs.map((faq) => (
                <article className="faq-card" key={faq.id}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </AppLayout>
  );
}
