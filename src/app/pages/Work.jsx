import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { projects as staticProjects } from '../../data/projects.js';

const FILTERS = [
  { key: 'all', label: 'All Work' },
  { key: 'printing', label: 'Printing & Docs' },
  { key: 'design', label: 'Graphic Design' },
  { key: 'software', label: 'Web & Software' },
  { key: 'business', label: 'Business Solutions' }
];

function normalizeCategory(cat) {
  if (cat === 'fullstack' || cat === 'desktop') return 'software';
  return cat || 'design';
}

export default function Work() {
  const [items, setItems] = useState(staticProjects);
  const [filter, setFilter] = useState('all');
  const [activeGallery, setActiveGallery] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    fetch('/api/projects', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.projects) && data.projects.length > 0) {
          setItems(data.projects);
        }
      })
      .catch(() => {});
  }, []);

  const visibleItems =
    filter === 'all' ? items : items.filter((p) => normalizeCategory(p.category) === filter);

  const openGallery = (project) => {
    const slides =
      Array.isArray(project.gallery) && project.gallery.length > 0
        ? project.gallery
        : project.image
        ? [{ src: project.image, title: project.title }]
        : [];
    if (!slides.length) return;
    setActiveGallery({ title: project.title, slides });
    setSlideIdx(0);
  };

  return (
    <AppLayout>
      <section className="page-banner">
        <div className="page-banner-inner">
          <span className="section-eyebrow">Selected Work</span>
          <h1>Print Campaigns, Brand Identities &amp; Software Systems</h1>
          <p>
            Explore completed print runs, commercial designs, and custom digital platforms delivered for organizations and creators.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-container">
          <div className="filter-bar" role="tablist" aria-label="Filter portfolio work">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-btn ${filter === f.key ? 'active' : ''}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="projects-grid">
            {visibleItems.map((project) => {
              const galleryCount = Array.isArray(project.gallery) ? project.gallery.length : 0;
              return (
                <article className="project-card" key={project.id}>
                  {project.image && (
                    <div
                      className="project-thumb"
                      style={{ cursor: galleryCount > 0 ? 'pointer' : 'default' }}
                      onClick={() => galleryCount > 0 && openGallery(project)}
                    >
                      <img src={project.image} alt={project.title} loading="lazy" />
                    </div>
                  )}

                  <div className="project-card-body">
                    <div className="project-card-top">
                      <span className="project-tag">{project.tag}</span>
                      {project.client && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-charcoal-muted)' }}>
                          {project.client}
                        </span>
                      )}
                    </div>

                    <h3>{project.title}</h3>
                    <p>{project.summary || project.description}</p>

                    {Array.isArray(project.tech) && project.tech.length > 0 && (
                      <div className="project-tech">
                        {project.tech.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    )}

                    <div className="project-links">
                      {galleryCount > 0 && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                          onClick={() => openGallery(project)}
                        >
                          <i className="fas fa-images" aria-hidden="true" /> View Gallery ({galleryCount})
                        </button>
                      )}
                      {project.links?.live && (
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                        >
                          <i className="fas fa-external-link-alt" aria-hidden="true" /> Live View
                        </a>
                      )}
                      {project.showRepoPublic && project.links?.repo && (
                        <a
                          href={project.links.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                        >
                          <i className="fab fa-github" aria-hidden="true" /> Source
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="section-cta" style={{ marginTop: '2.5rem' }}>
            <Link to="/contact" className="btn btn-primary">
              Start a Similar Project &rarr;
            </Link>
          </div>
        </div>
      </section>

      {activeGallery && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeGallery.title}
          onClick={() => setActiveGallery(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(11, 28, 54, 0.86)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              maxWidth: '860px',
              width: '100%',
              padding: '1.25rem',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.85rem' }}>
              <div>
                <h3 style={{ margin: 0, color: '#0f2544' }}>{activeGallery.title}</h3>
                <span style={{ fontSize: '0.84rem', color: '#5a6472' }}>
                  {activeGallery.slides[slideIdx]?.title || `Image ${slideIdx + 1}`} ({slideIdx + 1} of {activeGallery.slides.length})
                </span>
              </div>
              <button type="button" className="btn btn-secondary" onClick={() => setActiveGallery(null)}>
                Close
              </button>
            </div>

            <div style={{ textAlign: 'center', background: '#f7f9fc', borderRadius: '10px', padding: '0.5rem' }}>
              <img
                src={activeGallery.slides[slideIdx]?.src}
                alt={activeGallery.slides[slideIdx]?.title || activeGallery.title}
                style={{ maxHeight: '65vh', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
              />
            </div>

            {activeGallery.slides.length > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.9rem', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + activeGallery.slides.length) % activeGallery.slides.length)
                  }
                >
                  &larr; Previous
                </button>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  {activeGallery.slides.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '999px',
                        border: 'none',
                        cursor: 'pointer',
                        background: idx === slideIdx ? '#0f2544' : '#cbd5e1'
                      }}
                      aria-label={`View slide ${idx + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % activeGallery.slides.length)}
                >
                  Next &rarr;
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}