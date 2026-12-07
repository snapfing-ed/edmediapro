const loginPanel = document.getElementById('loginPanel');
const loginForm = document.getElementById('loginForm');
const tokenInput = document.getElementById('adminToken');
const workspace = document.getElementById('adminWorkspace');
const storageStatus = document.getElementById('storageStatus');
const projectForm = document.getElementById('projectForm');
const projectList = document.getElementById('projectList');
const projectCount = document.getElementById('projectCount');
const formFeedback = document.getElementById('formFeedback');
const globalFeedback = document.getElementById('globalFeedback');
const editorTitle = document.getElementById('editorTitle');
const formEyebrow = document.getElementById('formEyebrow');
const saveButton = document.getElementById('saveButton');
const cancelEdit = document.getElementById('cancelEdit');

let adminToken = '';
let projects = [];
let persistentStorage = false;

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function setMessage(element, message, type = '') {
  element.textContent = message;
  element.className = `${element.id === 'formFeedback' ? 'feedback' : 'global-feedback'} ${type}`.trim();
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (adminToken) headers.set('Authorization', `Bearer ${adminToken}`);
  if (options.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

function renderProjects() {
  projectCount.textContent = String(projects.length);
  if (!projects.length) {
    projectList.innerHTML = '<p class="empty-state">No projects found. Add your first project with the form.</p>';
    return;
  }

  projectList.innerHTML = projects.map((project) => `
    <article class="project-item">
      <div class="project-item-head">
        <div>
          <h3>${escapeHtml(project.title)}</h3>
          <span class="project-category">${escapeHtml(project.category || 'project')}${String(project.id).startsWith('cms-') ? ' · Added in admin' : ' · Portfolio entry'}</span>
        </div>
        <div class="project-actions">
          <button class="button button-quiet" type="button" data-action="edit" data-id="${escapeHtml(project.id)}"><i class="fas fa-pen" aria-hidden="true"></i> Edit</button>
          <button class="button button-danger" type="button" data-action="delete" data-id="${escapeHtml(project.id)}"><i class="fas fa-trash" aria-hidden="true"></i> Delete</button>
        </div>
      </div>
      <p>${escapeHtml(project.description)}</p>
      <span class="project-tech-list">${escapeHtml((project.tech || []).join(' · '))}</span>
    </article>
  `).join('');
}

function fillForm(project) {
  projectForm.elements.id.value = project.id || '';
  projectForm.elements.title.value = project.title || '';
  projectForm.elements.category.value = project.category || 'fullstack';
  projectForm.elements.tag.value = project.tag || '';
  projectForm.elements.tech.value = (project.tech || []).join(', ');
  projectForm.elements.description.value = project.description || '';
  projectForm.elements.image.value = project.image || '';
  projectForm.elements.liveUrl.value = project.links?.live || '';
  projectForm.elements.repoUrl.value = project.links?.repo || '';
  projectForm.elements.caseStudyUrl.value = project.links?.caseStudy || '';
  projectForm.elements.gallery.value = (project.gallery || []).map((item) => `${item.src}${item.title ? ` | ${item.title}` : ''}`).join('\n');
  editorTitle.textContent = 'Edit project';
  formEyebrow.textContent = 'UPDATE PORTFOLIO CONTENT';
  saveButton.innerHTML = '<i class="fas fa-floppy-disk" aria-hidden="true"></i> Save changes';
  cancelEdit.hidden = false;
  projectForm.elements.title.focus();
}

function clearForm() {
  projectForm.reset();
  projectForm.elements.id.value = '';
  editorTitle.textContent = 'Add a project';
  formEyebrow.textContent = 'PROJECT EDITOR';
  saveButton.innerHTML = '<i class="fas fa-floppy-disk" aria-hidden="true"></i> Save project';
  cancelEdit.hidden = true;
  setMessage(formFeedback, '');
}

function showWorkspace(data) {
  projects = data.projects || [];
  persistentStorage = Boolean(data.persistentStorage);
  loginPanel.hidden = true;
  workspace.hidden = false;
  storageStatus.className = `storage-status ${persistentStorage ? 'ready' : 'warning'}`;
  storageStatus.textContent = persistentStorage
    ? 'Persistent storage connected. Changes are saved across deployments.'
    : 'Persistent storage is not configured. Connect a Redis REST store in Vercel before saving; changes are disabled to prevent data loss.';
  saveButton.disabled = !persistentStorage;
  renderProjects();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = loginForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  setMessage(globalFeedback, 'Connecting…');
  adminToken = tokenInput.value.trim();
  try {
    const data = await request('/api/projects');
    if (!data.authenticated) throw new Error('Admin access is not configured. Check ADMIN_SECRET_TOKEN in Vercel.');
    tokenInput.value = '';
    setMessage(globalFeedback, 'Connected.', 'success');
    showWorkspace(data);
  } catch (error) {
    adminToken = '';
    setMessage(globalFeedback, error.message, 'error');
    tokenInput.focus();
  } finally {
    submit.disabled = false;
  }
});

document.getElementById('logoutButton').addEventListener('click', () => {
  adminToken = '';
  projects = [];
  workspace.hidden = true;
  loginPanel.hidden = false;
  clearForm();
  setMessage(globalFeedback, 'Signed out.');
  tokenInput.focus();
});

document.getElementById('refreshButton').addEventListener('click', async () => {
  try {
    const data = await request('/api/projects');
    showWorkspace(data);
    setMessage(globalFeedback, 'Project list refreshed.', 'success');
  } catch (error) {
    setMessage(globalFeedback, error.message, 'error');
  }
});

document.getElementById('resetButton').addEventListener('click', clearForm);
cancelEdit.addEventListener('click', clearForm);

projectForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!persistentStorage) return;
  const values = new FormData(projectForm);
  const gallery = String(values.get('gallery') || '').split('\n').map((line) => {
    const [src, ...caption] = line.split('|');
    return { src: src.trim(), title: caption.join('|').trim() || String(values.get('title')).trim() };
  }).filter((item) => item.src);

  const payload = {
    id: String(values.get('id') || ''),
    title: String(values.get('title') || '').trim(),
    category: String(values.get('category') || 'fullstack'),
    tag: String(values.get('tag') || '').trim(),
    tech: String(values.get('tech') || '').split(',').map((item) => item.trim()).filter(Boolean),
    description: String(values.get('description') || '').trim(),
    image: String(values.get('image') || '').trim(),
    gallery,
    liveUrl: String(values.get('liveUrl') || '').trim(),
    repoUrl: String(values.get('repoUrl') || '').trim(),
    caseStudyUrl: String(values.get('caseStudyUrl') || '').trim()
  };

  saveButton.disabled = true;
  setMessage(formFeedback, 'Saving project…');
  try {
    const data = await request('/api/projects', { method: 'POST', body: JSON.stringify(payload) });
    projects = data.projects || [];
    renderProjects();
    clearForm();
    setMessage(formFeedback, 'Project saved and published to the portfolio.', 'success');
  } catch (error) {
    setMessage(formFeedback, error.message, 'error');
  } finally {
    saveButton.disabled = !persistentStorage;
  }
});

projectList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const project = projects.find((item) => item.id === button.dataset.id);
  if (!project) return;

  if (button.dataset.action === 'edit') {
    fillForm(project);
    return;
  }
  if (!window.confirm(`Remove “${project.title}” from the portfolio?`)) return;

  button.disabled = true;
  try {
    const data = await request(`/api/projects?id=${encodeURIComponent(project.id)}`, { method: 'DELETE' });
    projects = data.projects || [];
    renderProjects();
    if (projectForm.elements.id.value === project.id) clearForm();
    setMessage(globalFeedback, 'Project removed from the portfolio.', 'success');
  } catch (error) {
    setMessage(globalFeedback, error.message, 'error');
    button.disabled = false;
  }
});
