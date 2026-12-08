import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { useSiteData } from '../hooks/useSiteData.js';

export default function Services() {
  const { services, orderSteps, settings } = useSiteData();
  const waHref = `https://wa.me/${settings.whatsappNumber || '260775948814'}?text=${encodeURIComponent(
    'Hello ED MEDIA PRO, I would like to request a quote.'
  )}`;

  return (
    <AppLayout>
      <section className="page-banner">
        <div className="page-banner-inner">
          <span className="section-eyebrow">What We Deliver</span>
          <h1>Printing, Design &amp; Custom Software Under One Roof</h1>
          <p>
            Fast turnaround, transparent pricing, and reliable execution for businesses, schools, churches, and individuals.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-container">
          <div className="services-grid">
            {services.map((pillar) => (
              <article className="service-pillar-card" id={pillar.id} key={pillar.id}>
                <div className="service-card-top">
                  <div className="service-icon-box">
                    <i className={pillar.icon || 'fas fa-briefcase'} aria-hidden="true" />
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'flex-end' }}>
                    {pillar.pricingNote && (
                      <span
                        className="service-turnaround"
                        style={{ background: '#0f2544', color: '#ffffff', borderColor: '#0f2544', fontWeight: 700 }}
                      >
                        {pillar.pricingNote}
                      </span>
                    )}
                    {pillar.turnaround && <span className="service-turnaround">{pillar.turnaround}</span>}
                  </div>
                </div>

                <div>
                  <span className="section-eyebrow" style={{ fontSize: '0.74rem' }}>
                    {pillar.badge}
                  </span>
                  <h3>{pillar.title}</h3>
                </div>

                <p className="service-pillar-summary">{pillar.summary}</p>

                <ul className="service-checklist">
                  {(pillar.items || []).map((item, idx) => (
                    <li key={idx}>
                      <i className="fas fa-check-circle" aria-hidden="true" />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <strong>{item.name}</strong>
                          {item.price && (
                            <span
                              style={{
                                fontSize: '0.8rem',
                                fontWeight: 700,
                                color: '#0f2544',
                                background: '#eef2ff',
                                padding: '0.15rem 0.55rem',
                                borderRadius: '999px',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {item.price}
                            </span>
                          )}
                        </div>
                        {item.detail && <span>{item.detail}</span>}
                      </div>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/contact?service=${encodeURIComponent(pillar.quoteCategory || pillar.title)}`}
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}
                >
                  <i className="fas fa-paper-plane" aria-hidden="true" /> {pillar.ctaText || 'Request a Quote'}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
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
                <a href={waHref} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
                  {settings.phoneDisplay}
                </a>{' '}
                · {settings.email}
              </p>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}