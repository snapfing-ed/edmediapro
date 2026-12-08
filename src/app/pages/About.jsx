import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { skillCategories } from '../../data/skills.js';

export default function About() {
  const [testimonials, setTestimonials] = useState([]);
  const [pages, setPages] = useState(null);

  useEffect(() => {
    fetch('/api/site')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.testimonials)) setTestimonials(data.testimonials);
        if (data?.pages) setPages(data.pages);
      })
      .catch(() => {});
  }, []);

  const faqs = Array.isArray(pages?.faqs) ? pages.faqs : [];

  return (
    <AppLayout>
      <section className="page-banner">
        <div className="page-banner-inner">
          <span className="section-eyebrow">{pages?.aboutEyebrow || 'About Us'}</span>
          <h1>{pages?.aboutBannerTitle || 'Engineering Logic Meets Creative Design'}</h1>
          <p>
            {pages?.aboutBannerSubtitle ||
              'How ED MEDIA PRO combines reliable software engineering, brand storytelling, and everyday document services for Zambian businesses and institutions.'}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-container about-grid">
          <div className="about-narrative">
            <span className="section-eyebrow">Our Story</span>
            <h2 className="section-title">{pages?.aboutHeading || 'Built for Practical, Real-World Impact'}</h2>
            <p className="body-copy">
              {pages?.aboutBody1 ||
                'ED MEDIA PRO is a multidisciplinary digital studio, software engineering practice, and document service centre serving businesses, schools, churches, authors, and individuals across Zambia.'}
            </p>
            <p className="body-copy body-copy-last">
              {pages?.aboutBody2 ||
                'Instead of splitting your brand across separate printers, designers, and developers, ED MEDIA PRO delivers cohesive print, visual, and digital systems under one roof.'}
            </p>
            <div className="actions-row">
              <Link to="/services" className="btn btn-primary">Explore Our Services</Link>
              <Link to="/contact" className="btn btn-secondary">Request a Quote</Link>
            </div>
          </div>
          <div className="about-pillars">
            <article className="pillar-card">
              <div className="pillar-icon"><i className="fas fa-bullseye" /></div>
              <h3>Our Mission</h3>
              <p>
                {pages?.missionText ||
                  'To equip organizations and everyday clients with fast document services, standout visuals, and dependable digital tools.'}
              </p>
            </article>
            <article className="pillar-card">
              <div className="pillar-icon"><i className="fas fa-shield-alt" /></div>
              <h3>Our Standards</h3>
              <p>
                {pages?.standardsText ||
                  'Strict confidentiality, clear timelines, and clean engineering built for long-term reliability.'}
              </p>
            </article>
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section section-alt">
          <div className="section-container">
            <div className="section-header">
              <span className="section-eyebrow">Client Feedback</span>
              <h2 className="section-title">Trusted by Organizations &amp; Creators</h2>
            </div>
            <div className="featured-grid">
              {testimonials.map((t) => (
                <article className="featured-card" key={t.id}>
                  <div className="featured-card-top">
                    <span className="featured-icon"><i className="fas fa-quote-left" /></span>
                    <span className="featured-tag">{t.serviceCategory}</span>
                  </div>
                  <p style={{ fontStyle: 'italic' }}>&ldquo;{t.quote}&rdquo;</p>
                  <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '0.15rem' }}>{t.clientName}</h3>
                    {t.organization && (
                      <span style={{ fontSize: '0.84rem', opacity: 0.8 }}>{t.organization}</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="section">
          <div className="section-container">
            <div className="section-header">
              <span className="section-eyebrow">Common Questions</span>
              <h2 className="section-title">Frequently Asked Questions</h2>
            </div>
            <div className="featured-grid">
              {faqs.map((faq) => (
                <article className="featured-card" key={faq.id}>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: '0.5rem' }}>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-alt">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">Technical &amp; Creative Capabilities</span>
            <h2 className="section-title">Tools &amp; Technologies We Deliver With</h2>
          </div>
          <div>
            {skillCategories.map((category) => (
              <div className="skill-category-block" key={category.id}>
                <div className="skill-category-header">
                  <div className="icon-box icon-box-md"><i className={category.icon} /></div>
                  <h3>{category.label}</h3>
                </div>
                <div className="skills-grid">
                  {category.skills.map((skill) => (
                    <div className="skill-card" key={skill.name}>
                      <div className="skill-top">
                        <span className="skill-name-wrap">
                          <i className={skill.icon} />
                          <span>{skill.name}</span>
                        </span>
                        <span className="skill-tier">{skill.tier}</span>
                      </div>
                      <p className="skill-context">{skill.context}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppLayout>
  );
}