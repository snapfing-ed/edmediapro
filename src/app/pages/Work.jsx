import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../components/AppLayout.jsx';
import { projects as staticProjects } from '../../data/projects.js';

function resolveImageSrc(image) {
  if (!image) return null;
  if (/^https?:\/\//i.test(image) || image.startsWith('/')) return image;
  return `/${image}`;
}

function normalizeCategory(cat) {
  if (cat === 'fullstack' || cat === 'desktop') return 'software';
  return cat || 'design';
}

export default function Work() {
  const [filter, setFilter] = useState('all');
  const [projects, setProjects] = useState(staticProjects);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.projects) && data.projects.length) {
          setProjects(data.projects);
        }
      })
      .catch(() => {});
  }, []);

  const visible =
    filter === 'all'
      ? projects
      : projects.filter((project) => normalizeCategory(project.category) === filter);

  return (
    <AppLayout>
      <section className="page-banner">
        <div className="page-banner-inner">
          <span className="section-eyebrow">Proven Delivery</span>
          <h1>Printing, Brand Campaigns &amp; Software Systems</h1>
          <p>
            Explore commercial printing work, visual brand campaigns, custom management software, and digital platforms delivered by ED MEDIA PRO.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="section-container">
          <div className="project-filters" role="group" aria-label="Filter portfolio work">
            {[
              ['all', 'All Work'],
              ['printing', 'Printing & Docs'],
              ['design', 'Design & Branding'],
              ['software', 'Web & Software'],
              ['business', 'Business Solutions']
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={`filter-btn ${filter === value ? 'active' : ''}`}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="projects-grid">
            {visible.map((project) => {
              const imageSrc = resolveImageSrc(project.image);
              const metaLine = [project.client, project.completionDate].filter(Boolean).join(' · ');
              return (
                <article className="work-row" data-category={normalizeCategory(project.category)} key={project.id}>
                  <div className="work-media">
                    {imageSrc ? (
                      <img src={imageSrc} alt={project.title} className="project-thumb" loading="lazy" />
                    ) : (
                      <div className="project-placeholder">
                        <i className={project.icon || 'fas fa-briefcase'} />
                      </div>
                    )}
                  </div>
                  <div className="work-body">
                    <span className="work-eyebrow">
                      {project.featured ? '★ Featured · ' : ''}
                      {project.tag}
                    </span>
                    <h3>{project.title}</h3>
                    {metaLine && (
                      <p style={{ fontSize: '0.82rem', fontWeight: 600, opacity: 0.78, marginBottom: '0.4rem' }}>
                        {metaLine}
                      </p>
                    )}
                    <p>{project.description}</p>
                    {project.tech?.length > 0 && (
                      <div className="project-tech">
                        {project.tech.map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                    )}
                    {(project.links?.live || (project.showRepoPublic && project.links?.repo)) && (
                      <div className="project-links">
                        {project.links?.live && (
                          <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="project-link">
                            <i className="fas fa-external-link-alt" />{' '}
                            {normalizeCategory(project.category) === 'design' ? 'View Live' : 'Live Demo'}
                          </a>
                        )}
                        {project.showRepoPublic && project.links?.repo && (
                          <a href={project.links.repo} target="_blank" rel="noopener noreferrer" className="project-link">
                            <i className="fab fa-github" /> Source
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <div className="cta-banner">
            <h2>Want Similar Results for Your Organization?</h2>
            <p>Whether you need urgent document printing, an event campaign kit, or custom software, let&apos;s scope your project.</p>
            <div className="cta-actions">
              <Link to="/contact" className="btn btn-primary">Start Your Project</Link>
              <Link to="/services" className="btn btn-secondary">View All Services</Link>
            </div>
          </div>
        </div>
      </section>
    </AppLayout>
  );
}