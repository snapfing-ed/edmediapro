import { useEffect, useState } from 'react';
import logo from '../../assets/logo.png';
import '../../styles/admin.css';

const EMPTY_FORM = {
  id: '',
  title: '',
  category: 'design',
  tag: 'ED MEDIA PRO',
  image: '',
  tech: '',
  liveUrl: '',
  repoUrl: '',
  caseStudyUrl: '',
  description: ''
};

const DEFAULT_TAGS = {
  design: 'ED MEDIA PRO',
  fullstack: 'Full-Stack Web App',
  desktop: 'Desktop Application'
};

export default function Admin() {
  const [token, setToken] = useState('');
  const [activeToken, setActiveToken] = useState('');
  const [projects, setProjects] = useState([]);
  const [persistentStorage, setPersistentStorage] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [authMessage, setAuthMessage] = useState('');
  const [formFeedback, setFormFeedback] = useState({ type: '', text: '' });
  const [globalFeedback, setGlobalFeedback] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const apiRequest = async (path, options = {}, overrideToken = activeToken) => {
    const headers = new Headers(options.headers || {});
    if (overrideToken) headers.set('Authorization', `Bearer ${overrideToken}`);
    if (options.body) headers.set('Content-Type', 'application/json');

    const response = await fetch(path, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  };

  const loadProjects = async (overrideToken = activeToken) => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/projects', {}, overrideToken);
      setProjects(Array.isArray(data.projects) ? data.projects : []);
      setPersistentStorage(Boolean(data.persistentStorage));
      return data;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('edmedia_admin_token');
    if (!saved) return;

    loadProjects(saved)
      .then((data) => {
        if (data?.authenticated) {
          setActiveToken(saved);
        } else {
          sessionStorage.removeItem('edmedia_admin_token');
        }
      })
      .catch(() => {
        sessionStorage.removeItem('edmedia_admin_token');
      });
  }, []);

  const handleConnect = async (event) => {
    event.preventDefault();
    const candidate = token.trim();
    if (!candidate) return;

    setAuthMessage('');
    try {
      const data = await loadProjects(candidate);
      if (!data.authenticated) throw new Error('Invalid admin token.');
      sessionStorage.setItem('edmedia_admin_token', candidate);
      setActiveToken(candidate);
      setToken('');
    } catch (error) {
      setActiveToken('');
      setAuthMessage(error.message);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('edmedia_admin_token');
    setActiveToken('');
    setProjects([]);
    setForm(EMPTY_FORM);
    setFormFeedback({ type: '', text: '' });
    setGlobalFeedback({ type: '', text: '' });
  };

  const handleCategoryChange = (category) => {
    setForm((prev) => {
      const isDefaultTag = !prev.tag || Object.values(DEFAULT_TAGS).includes(prev.tag);
      return {
        ...prev,
        category,
        tag: isDefaultTag ? DEFAULT_TAGS[category] || 'Project' : prev.tag
      };
    });
  };

  const startEdit = (project) => {
    setForm({
      id: project.id || '',
      title: project.title || '',
      category: project.category || 'design',
      tag: project.tag || DEFAULT_TAGS[project.category] || 'ED MEDIA PRO',
      image: project.image || '',
      tech: Array.isArray(project.tech) ? project.tech.join(', ') : '',
      liveUrl: project.links?.live || '',
      repoUrl: project.links?.repo || '',
      caseStudyUrl: project.links?.caseStudy || '',
      description: project.description || ''
    });
    setFormFeedback({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetEditor = () => {
    setForm(EMPTY_FORM);
    setFormFeedback({ type: '', text: '' });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormFeedback({ type: '', text: '' });
    setGlobalFeedback({ type: '', text: '' });

    const isUpdate = Boolean(form.id);
    try {
      const data = await apiRequest('/api/projects', {
        method: isUpdate ? 'PUT' : 'POST',
        body: JSON.stringify(form)
      });

      if (Array.isArray(data.projects)) setProjects(data.projects);
      setForm(EMPTY_FORM);
      setFormFeedback({
        type: 'success',
        text: isUpdate ? 'Project updated on the live portfolio.' : 'New project published to the portfolio.'
      });
    } catch (error) {
      setFormFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Remove "${project.title}" from the public portfolio?`)) return;

    setGlobalFeedback({ type: '', text: '' });
    try {
      const data = await apiRequest(`/api/projects?id=${encodeURIComponent(project.id)}`, {
        method: 'DELETE'
      });
      if (Array.isArray(data.projects)) setProjects(data.projects);
      if (form.id === project.id) resetEditor();
      setGlobalFeedback({ type: 'success', text: `"${project.title}" removed.` });
    } catch (error) {
      setGlobalFeedback({ type: 'error', text: error.message });
    }
  };

  return (
    <>
      <header className="admin-topbar">
        <a className="admin-brand" href="/">
          <img src={logo} alt="ED MEDIA PRO" className="brand-logo-img" width="34" height="34" />
          <span>ED MEDIA PRO · Content Manager</span>
        </a>
        <a className="site-link" href="/work">View public work &rarr;</a>
      </header>

      <main className="admin-main">
        <section className="intro">
          <p className="eyebrow">ED MEDIA PRO · CONTENT MANAGEMENT</p>
          <h1>Manage portfolio &amp; campaign entries</h1>
          <p className="intro-copy">
            Publish new design campaigns, update software project details, or remove items from the public portfolio.
          </p>
        </section>

        {!activeToken ? (
          <section className="panel login-panel">
            <form onSubmit={handleConnect} className="login-form">
              <label htmlFor="adminToken">Admin Secret Token</label>
              <div className="login-controls">
                <input
                  id="adminToken"
                  type="password"
                  placeholder="Paste ADMIN_SECRET_TOKEN"
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  required
                />
                <button className="button button-primary" type="submit" disabled={loading}>
                  {loading ? 'Connecting...' : 'Connect'}
                </button>
              </div>
            </form>
            {authMessage && <p className="feedback error">{authMessage}</p>}
          </section>
        ) : (
          <>
            <div className="workspace-bar">
              <div className={`storage-status ${persistentStorage ? 'ready' : 'warning'}`}>
                {persistentStorage ? (
                  <>
                    <i className="fas fa-check-circle" aria-hidden="true" /> Persistent Redis storage connected (
                    <code>KV_REST_API_URL</code>)
                  </>
                ) : (
                  <>
                    <i className="fas fa-exclamation-triangle" aria-hidden="true" /> Storage not connected: set{' '}
                    <code>KV_REST_API_URL</code> &amp; <code>KV_REST_API_TOKEN</code> in Vercel to save changes.
                  </>
                )}
              </div>
              <button className="button button-quiet" type="button" onClick={handleSignOut}>
                Sign out
              </button>
            </div>

            {globalFeedback.text && (
              <p className={`global-feedback ${globalFeedback.type}`} role="status">
                {globalFeedback.text}
              </p>
            )}

            <div className="workspace-grid">
              <section className="panel editor-panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">{form.id ? 'EDITING ENTRY' : 'NEW ENTRY'}</p>
                    <h2>{form.id ? 'Update Project' : 'Publish New Work'}</h2>
                  </div>
                  <i className={`fas ${form.id ? 'fa-edit' : 'fa-plus-circle'} heading-icon`} aria-hidden="true" />
                </div>

                <form onSubmit={handleSave}>
                  <div className="field">
                    <label htmlFor="projTitle">
                      Project / Campaign Title <span>*</span>
                    </label>
                    <input
                      id="projTitle"
                      type="text"
                      placeholder="e.g. Lusaka Tech Summit Brand Kit"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="projCategory">Category</label>
                      <select
                        id="projCategory"
                        value={form.category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                      >
                        <option value="design">ED MEDIA PRO (Design &amp; Branding)</option>
                        <option value="fullstack">Full-Stack &amp; Systems</option>
                        <option value="desktop">Desktop Application</option>
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="projTag">Badge Tag</label>
                      <input
                        id="projTag"
                        type="text"
                        placeholder="e.g. Creative Agency"
                        value={form.tag}
                        onChange={(e) => setForm({ ...form, tag: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="projImage">Image URL or Asset Path</label>
                    <input
                      id="projImage"
                      type="text"
                      placeholder="https://... or src/assets/images/design/campaign_flyer.webp"
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                    />
                    <small>Use an HTTPS image URL (Cloudinary/Imgur) or a path under <code>src/assets/</code>.</small>
                  </div>

                  <div className="field">
                    <label htmlFor="projTech">Tools / Tech Stack (comma-separated)</label>
                    <input
                      id="projTech"
                      type="text"
                      placeholder="Adobe Photoshop, Brand Identity, Print Media"
                      value={form.tech}
                      onChange={(e) => setForm({ ...form, tech: e.target.value })}
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label htmlFor="projLive">Live / Instagram URL</label>
                      <input
                        id="projLive"
                        type="url"
                        placeholder="https://..."
                        value={form.liveUrl}
                        onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="projRepo">Source Repo URL (Optional)</label>
                      <input
                        id="projRepo"
                        type="url"
                        placeholder="https://github.com/..."
                        value={form.repoUrl}
                        onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="projDesc">
                      Description <span>*</span>
                    </label>
                    <textarea
                      id="projDesc"
                      rows="4"
                      placeholder="Describe the client deliverable, problem solved, and business impact..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <button className="button button-primary" type="submit" disabled={saving}>
                      <i className="fas fa-cloud-upload-alt" aria-hidden="true" />
                      {saving ? 'Saving...' : form.id ? 'Save Changes' : 'Publish to Portfolio'}
                    </button>
                    {form.id && (
                      <button className="button button-quiet" type="button" onClick={resetEditor}>
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  {formFeedback.text && (
                    <p className={`feedback ${formFeedback.type}`} role="status">
                      {formFeedback.text}
                    </p>
                  )}
                </form>
              </section>

              <section className="project-list-section">
                <div className="list-heading">
                  <h2>
                    Published Portfolio <span>({projects.length})</span>
                  </h2>
                  <button
                    type="button"
                    className="button button-quiet refresh-button"
                    title="Refresh list"
                    aria-label="Refresh list"
                    onClick={() => loadProjects()}
                    disabled={loading}
                  >
                    <i className={`fas fa-sync-alt ${loading ? 'fa-spin' : ''}`} aria-hidden="true" />
                  </button>
                </div>

                {projects.length === 0 ? (
                  <div className="empty-state">No projects found. Add your first entry using the form.</div>
                ) : (
                  <div className="project-list">
                    {projects.map((project) => (
                      <article className="project-item" key={project.id}>
                        <div className="project-item-head">
                          <div>
                            <h3>{project.title}</h3>
                            <span className="project-category">
                              {project.category} · {project.tag}
                            </span>
                          </div>
                          <div className="project-actions">
                            <button
                              type="button"
                              className="button button-quiet"
                              onClick={() => startEdit(project)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="button button-danger"
                              onClick={() => handleDelete(project)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <p>{project.description}</p>
                        {project.tech?.length > 0 && (
                          <div className="project-tech-list">{project.tech.join(' · ')}</div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </>
  );
}