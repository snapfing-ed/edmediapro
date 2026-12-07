// src/js/render.js
import { projects as staticProjects } from '../data/projects.js';
import { skillCategories } from '../data/skills.js';
import { certifications } from '../data/certifications.js';

let mergedProjects = [...staticProjects];
let activeFilter = 'all';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url, allowRelativeAsset = false) {
  const raw = String(url ?? '').trim();
  if (!raw) return null;
  if (allowRelativeAsset && /^src\/assets\/[a-zA-Z0-9_./-]+$/.test(raw) && !raw.includes('..')) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

export async function syncDynamicProjects() {
  try {
    const res = await fetch('/api/projects');
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data?.projects) || data.projects.length === 0) return;

    const existingIds = new Set(staticProjects.map((p) => p.id));
    const dynamicItems = data.projects.filter((p) => p && !existingIds.has(p.id));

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
          <i class="${escapeHtml(cat.icon)}" aria-hidden="true"></i>
          <h3>${escapeHtml(cat.label)}</h3>
        </div>
        <div class="skills-grid">
          ${cat.skills
            .map(
              (skill) => `
              <div class="skill-card">
                <div class="skill-top">
                  <span class="skill-name-wrap">
                    <i class="${escapeHtml(skill.icon)}" style="color: ${escapeHtml(skill.color)};" aria-hidden="true"></i>
                    <span>${escapeHtml(skill.name)}</span>
                  </span>
                  <span class="skill-tier">${escapeHtml(skill.tier)}</span>
                </div>
                <p class="skill-context">${escapeHtml(skill.context)}</p>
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
      const safeImg = safeUrl(project.image, true);
      const mediaHTML = safeImg
        ? `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(project.title)}" class="project-thumb" loading="lazy">`
        : `<div class="project-placeholder"><i class="${escapeHtml(project.icon ?? 'fas fa-code')}" aria-hidden="true"></i></div>`;
      const techHTML = (project.tech ?? []).map((t) => `<span>${escapeHtml(t)}</span>`).join('');

      const links = [];
      if (Array.isArray(project.gallery) && project.gallery.length > 0) {
        links.push(
          `<button type="button" class="project-link" data-open-gallery="${escapeHtml(project.id)}" style="background:none;border:none;cursor:pointer;padding:0;">
            <i class="fas fa-images" aria-hidden="true"></i> View Gallery (${project.gallery.length})
          </button>`
        );
      }

      if (project.architecture) {
        links.push(
          `<button type="button" class="project-link" data-open-specs="${escapeHtml(project.id)}" style="background:none;border:none;cursor:pointer;padding:0;">
            <i class="fas fa-diagram-project" aria-hidden="true"></i> System Specs
          </button>`
        );
      }

      const liveHref = safeUrl(project.links?.live);
      if (liveHref) {
        links.push(
          `<a href="${escapeHtml(liveHref)}" target="_blank" rel="noopener noreferrer" class="project-link">
            <i class="fas fa-external-link-alt" aria-hidden="true"></i> ${project.category === 'design' ? 'View Live' : 'Live Demo'}
          </a>`
        );
      }

      const repoHref = safeUrl(project.links?.repo);
      if (repoHref) {
        links.push(
          `<a href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer" class="project-link">
            <i class="fab fa-github" aria-hidden="true"></i> Source
          </a>`
        );
      }

      const caseHref = safeUrl(project.links?.caseStudy);
      if (caseHref) {
        links.push(
          `<a href="${escapeHtml(caseHref)}" target="_blank" rel="noopener noreferrer" class="project-link">
            <i class="fas fa-file-alt" aria-hidden="true"></i> Case Study
          </a>`
        );
      }

      return `
        <article class="project-card" data-category="${escapeHtml(project.category)}">
          <div class="project-image">
            <div class="project-overlay">
              <span class="project-tag">${escapeHtml(project.tag)}</span>
            </div>
            ${mediaHTML}
          </div>
          <div class="project-info">
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.description)}</p>
            <div class="project-tech">${techHTML}</div>${links.length ? `<div class="project-links">${links.join('')}</div>` : ''}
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

  let lastTrigger = null;

  const getFocusableElements = () =>
    Array.from(
      modal.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );

  const finalizeOpen = (triggerEl) => {
    lastTrigger = triggerEl || document.activeElement;
    modal.removeAttribute('hidden');
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      closeBtn?.focus();
    });
  };

  const openGallery = (projectId, triggerEl) => {
    const project = mergedProjects.find((p) => p.id === projectId);
    if (!project || !Array.isArray(project.gallery)) return;

    if (modalTitle) modalTitle.textContent = project.title;
    modalBody.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1rem;margin-top:1.25rem;">
        ${project.gallery
          .map((item) => {
            const imgSrc = safeUrl(item.src, true);
            if (!imgSrc) return '';
            return `
              <figure style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;overflow:hidden;">
                <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.title)}" loading="lazy" style="width:100%;height:240px;object-fit:cover;">
                <figcaption style="padding:0.65rem 0.85rem;font-size:0.85rem;color:#cbd5e1;font-weight:600;">
                  ${escapeHtml(item.title)}
                </figcaption>
              </figure>
            `;
          })
          .join('')}
      </div>
    `;
    finalizeOpen(triggerEl);
  };

  const openSpecs = (projectId, triggerEl) => {
    const project = mergedProjects.find((p) => p.id === projectId);
    if (!project || !project.architecture) return;

    if (modalTitle) modalTitle.textContent = `${project.title} — Technical Architecture`;
    const highlights = (project.architecture.highlights || [])
      .map((h) => `<li style="margin-bottom:0.5rem;">${escapeHtml(h)}</li>`)
      .join('');

    modalBody.innerHTML = `
      <div style="margin-top:1.15rem;display:flex;flex-direction:column;gap:1rem;color:#cbd5e1;font-size:0.94rem;line-height:1.6;">
        <div style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.35rem 0.75rem;border-radius:999px;background:rgba(99,102,241,0.16);border:1px solid rgba(99,102,241,0.35);width:fit-content;font-size:0.8rem;font-weight:600;color:#c7d2fe;">
          Stage: ${escapeHtml(project.architecture.stage || 'Implementation')}
        </div>
        <p>${escapeHtml(project.architecture.overview)}</p>${highlights ? `<div><h4 style="color:#f8fafc;margin-bottom:0.5rem;font-size:0.98rem;">Key Engineering Highlights</h4><ul style="list-style:disc;padding-left:1.3rem;">${highlights}</ul></div>` : ''}
      </div>
    `;
    finalizeOpen(triggerEl);
  };

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  projectsGrid.addEventListener('click', (e) => {
    const galleryBtn = e.target.closest('[data-open-gallery]');
    if (galleryBtn) {
      openGallery(galleryBtn.dataset.openGallery, galleryBtn);
      return;
    }
    const specsBtn = e.target.closest('[data-open-specs]');
    if (specsBtn) {
      openSpecs(specsBtn.dataset.openSpecs, specsBtn);
    }
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;

    if (e.key === 'Escape') {
      closeModal();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = getFocusableElements();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

export function renderCertifications() {
  const grid = document.getElementById('certGrid');
  if (!grid) return;

  grid.innerHTML = certifications
    .map((cert) => {
      const verifyUrl = safeUrl(cert.credentialUrl);
      return `
        <article class="cert-card">
          <div class="cert-header">
            <i class="${escapeHtml(cert.icon)} cert-icon" aria-hidden="true"></i>
            <span class="cert-badge ${escapeHtml(cert.badgeType)}">${escapeHtml(cert.status)}</span>
          </div>
          <h3>${escapeHtml(cert.title)}</h3>
          <p class="cert-org">${escapeHtml(cert.organization)}</p>${
            verifyUrl
              ? `<a href="${escapeHtml(verifyUrl)}" target="_blank" rel="noopener noreferrer" class="project-link" style="margin-top:auto;">
                  <i class="fas fa-external-link-alt" aria-hidden="true"></i> Verify Credential
                </a>`
              : ''
          }
        </article>
      `;
    })
    .join('');
}
