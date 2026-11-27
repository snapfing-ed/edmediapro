// src/js/render.js
import { projects as staticProjects } from '../data/projects.js';
import { skillCategories } from '../data/skills.js';
import { certifications } from '../data/certifications.js';

let mergedProjects = [...staticProjects];
let activeFilter = 'all';

export async function syncDynamicProjects() {
  try {
    const res = await fetch('/api/projects');
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data?.projects) || data.projects.length === 0) return;

    const existingIds = new Set(staticProjects.map((p) => p.id));
    const dynamicItems = data.projects.filter((p) => !existingIds.has(p.id));

    mergedProjects = [...dynamicItems, ...staticProjects];
    renderProjects(activeFilter);
  } catch {
    // Graceful fallback to static projects when hosted without /api serverless runtime
  }
}

export function renderSkills() {
  const container = document.getElementById('skillsContent');
  if (!container) return;

  container.innerHTML = skillCategories
    .map(
      (cat) => `
      <div class="skill-category-block">
        <div class="skill-category-header">
          <i class="${cat.icon}" aria-hidden="true"></i>
          <h3>${cat.label}</h3>
        </div>
        <div class="skills-grid">
          ${cat.skills
            .map(
              (skill) => `
              <div class="skill-card">
                <div class="skill-top">
                  <span class="skill-name-wrap">
                    <i class="${skill.icon}" style="color: ${skill.color};" aria-hidden="true"></i>
                    <span>${skill.name}</span>
                  </span>
                  <span class="skill-tier">${skill.tier}</span>
                </div>
                <p class="skill-context">${skill.context}</p>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    `
    )
    .join('');
}

export function renderProjects(filter = 'all') {
  activeFilter = filter;
  const grid = document.getElementById('projectsGrid');
  if (!grid) return;

  const filtered =
    filter === 'all'
      ? mergedProjects
      : mergedProjects.filter((project) => project.category === filter);

  grid.innerHTML = filtered
    .map((project) => {
      const mediaHTML = project.image
        ? `<img src="${project.image}" alt="${project.title}" class="project-thumb" loading="lazy">`
        : `<div class="project-placeholder"><i class="${project.icon}" aria-hidden="true"></i></div>`;

      const techHTML = (project.tech || []).map((t) => `<span>${t}</span>`).join('');

      const links = [];
      if (project.gallery && project.gallery.length > 0) {
        links.push(
          `<button type="button" class="project-link" data-open-gallery="${project.id}" style="background:none;border:none;cursor:pointer;padding:0;">
            <i class="fas fa-images" aria-hidden="true"></i> View Gallery (${project.gallery.length})
          </button>`
        );
      }
      if (project.links?.live) {
        links.push(
          `<a href="${project.links.live}" target="_blank" rel="noopener noreferrer" class="project-link">
            <i class="fas fa-external-link-alt" aria-hidden="true"></i> ${project.category === 'design' ? 'View Live' : 'Live Demo'}
          </a>`
        );
      }
      if (project.links?.repo) {
        links.push(
          `<a href="${project.links.repo}" target="_blank" rel="noopener noreferrer" class="project-link">
            <i class="fab fa-github" aria-hidden="true"></i> Source
          </a>`
        );
      }
      if (project.links?.caseStudy) {
        links.push(
          `<a href="${project.links.caseStudy}" target="_blank" rel="noopener noreferrer" class="project-link">
            <i class="fas fa-file-alt" aria-hidden="true"></i> Case Study
          </a>`
        );
      }

      return `
        <article class="project-card" data-category="${project.category}">
          <div class="project-image">
            <div class="project-overlay">
              <span class="project-tag">${project.tag}</span>
            </div>
            ${mediaHTML}
          </div>
          <div class="project-info">
            <h3>${project.title}</h3>
            <p>${project.description}</p>
            <div class="project-tech">${techHTML}</div>
            ${links.length ? `<div class="project-links">${links.join('')}</div>` : ''}
          </div>
        </article>
      `;
    })
    .join('');
}

export function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects(btn.dataset.filter || 'all');
    });
  });
}

export function initGalleryModal() {
  const modal = document.getElementById('galleryModal');
  const modalTitle = document.getElementById('galleryModalTitle');
  const modalBody = document.getElementById('galleryModalBody');
  const closeBtn = document.getElementById('closeGalleryModal');
  const projectsGrid = document.getElementById('projectsGrid');

  if (!modal || !modalBody || !projectsGrid) return;

  const openModal = (projectId) => {
    const project = mergedProjects.find((p) => p.id === projectId);
    if (!project || !project.gallery) return;

    if (modalTitle) modalTitle.textContent = project.title;
    modalBody.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1rem;margin-top:1.25rem;">
        ${project.gallery
          .map(
            (item) => `
            <figure style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;overflow:hidden;">
              <img src="${item.src}" alt="${item.title}" loading="lazy" style="width:100%;height:240px;object-fit:cover;">
              <figcaption style="padding:0.65rem 0.85rem;font-size:0.85rem;color:#cbd5e1;font-weight:600;">
                ${item.title}
              </figcaption>
            </figure>
          `
          )
          .join('')}
      </div>
    `;
    modal.classList.add('open');
  };

  const closeModal = () => modal.classList.remove('open');

  projectsGrid.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-gallery]');
    if (trigger) {
      openModal(trigger.dataset.openGallery);
    }
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
}

export function renderCertifications() {
  const grid = document.getElementById('certGrid');
  if (!grid) return;

  grid.innerHTML = certifications
    .map(
      (cert) => `
      <article class="cert-card">
        <div class="cert-header">
          <i class="${cert.icon} cert-icon" aria-hidden="true"></i>
          <span class="cert-badge ${cert.badgeType}">${cert.status}</span>
        </div>
        <h3>${cert.title}</h3>
        <p class="cert-org">${cert.organization}</p>
        ${
          cert.credentialUrl
            ? `<a href="${cert.credentialUrl}" target="_blank" rel="noopener noreferrer" class="project-link" style="margin-top:auto;">
                <i class="fas fa-external-link-alt" aria-hidden="true"></i> Verify Credential
              </a>`
            : ''
        }
      </article>
    `
    )
    .join('');
}
