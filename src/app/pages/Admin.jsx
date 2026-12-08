import { useEffect, useState } from 'react';
import logo from '../../assets/logo.png';
import { servicePillars as defaultPillars } from '../../data/services.js';
import '../../styles/admin.css';

const BUSINESS_CATEGORIES = [
  { value: 'printing', label: 'Printing & Document Services', defaultTag: 'Print & Docs' },
  { value: 'design', label: 'Graphic Design & Branding', defaultTag: 'ED MEDIA PRO' },
  { value: 'software', label: 'Web & Software Solutions', defaultTag: 'Software Solution' },
  { value: 'business', label: 'Business & Admin Services', defaultTag: 'Business Solution' }
];

const EMPTY_WORK_FORM = {
  id: '',
  title: '',
  category: 'printing',
  tag: 'Print & Docs',
  client: '',
  completionDate: '',
  image: '',
  summary: '',
  description: '',
  tech: '',
  liveUrl: '',
  repoUrl: '',
  showRepoPublic: false,
  featured: false,
  sortOrder: 1,
  status: 'published'
};

export default function Admin() {
  const [token, setToken] = useState('');
  const [activeToken, setActiveToken] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState(defaultPillars);
  const [settings, setSettings] = useState({
    businessName: 'ED MEDIA PRO',
    tagline: 'Quality Our Priority',
    phoneDisplay: '+260 775 948 814',
    whatsappNumber: '260775948814',
    email: 'edmediapro7@gmail.com',
    locations: 'Mansa, Kabwe & Lusaka, Zambia',
    hours: 'Mon – Sat: 08:00 – 18:00 CAT',
    heroHeadline: '',
    heroSubline: '',
    linkedinUrl: '',
    instagramUrl: '',
    githubUrl: ''
  });
  const [auditLogs, setAuditLogs] = useState([]);
  const [persistentStorage, setPersistentStorage] = useState(false);

  const [workForm, setWorkForm] = useState(EMPTY_WORK_FORM);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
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

  const loadAllData = async (overrideToken = activeToken) => {
    setLoading(true);
    try {
      const [projData, siteData] = await Promise.all([
        apiRequest('/api/projects', {}, overrideToken),
        apiRequest('/api/site', {}, overrideToken)
      ]);
      if (!projData.authenticated) throw new Error('Invalid admin token.');
      setProjects(Array.isArray(projData.projects) ? projData.projects : []);
      setPersistentStorage(Boolean(projData.persistentStorage));
      if (Array.isArray(siteData.services)) setServices(siteData.services);
      if (siteData.settings) setSettings((prev) => ({ ...prev, ...siteData.settings }));
      if (Array.isArray(siteData.auditLogs)) setAuditLogs(siteData.auditLogs);
      return true;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = sessionStorage.getItem('edmedia_admin_token');
    if (!saved) return;
    loadAllData(saved)
      .then(() => setActiveToken(saved))
      .catch(() => sessionStorage.removeItem('edmedia_admin_token'));
  }, []);

  const handleConnect = async (event) => {
    event.preventDefault();
    const candidate = token.trim();
    if (!candidate) return;
    setAuthMessage('');
    try {
      await loadAllData(candidate);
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
    setWorkForm(EMPTY_WORK_FORM);
    setFeedback({ type: '', text: '' });
  };

  // Portfolio / Work Handlers
  const handleCategoryChange = (category) => {
    const found = BUSINESS_CATEGORIES.find((c) => c.value === category);
    const defaultTags = BUSINESS_CATEGORIES.map((c) => c.defaultTag);
    setWorkForm((prev) => ({
      ...prev,
      category,
      tag: !prev.tag || defaultTags.includes(prev.tag) ? found?.defaultTag || 'ED MEDIA PRO' : prev.tag
    }));
  };

  const startEditWork = (item) => {
    const normalizedCat = BUSINESS_CATEGORIES.some((c) => c.value === item.category)
      ? item.category
      : item.category === 'fullstack' || item.category === 'desktop'
      ? 'software'
      : 'design';

    setWorkForm({
      id: item.id || '',
      title: item.title || '',
      category: normalizedCat,
      tag: item.tag || '',
      client: item.client || '',
      completionDate: item.completionDate || '',
      image: item.image || '',
      summary: item.summary || '',
      description: item.description || '',
      tech: Array.isArray(item.tech) ? item.tech.join(', ') : '',
      liveUrl: item.links?.live || '',
      repoUrl: item.links?.repo || '',
      showRepoPublic: Boolean(item.showRepoPublic),
      featured: Boolean(item.featured),
      sortOrder: Number(item.sortOrder) || 10,
      status: item.status === 'draft' ? 'draft' : 'published'
    });
    setFeedback({ type: '', text: '' });
    setActiveTab('portfolio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveWork = async (event, overrideStatus = null) => {
    if (event) event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });

    const payload = {
      ...workForm,
      status: overrideStatus || workForm.status
    };
    const isUpdate = Boolean(payload.id);

    try {
      const data = await apiRequest('/api/projects', {
        method: isUpdate ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      if (Array.isArray(data.projects)) setProjects(data.projects);
      setWorkForm(EMPTY_WORK_FORM);
      setPreviewOpen(false);
      setFeedback({
        type: 'success',
        text:
          payload.status === 'draft'
            ? 'Saved as Draft (hidden from public website).'
            : isUpdate
            ? 'Entry updated on the live website.'
            : 'Entry published to the live website.'
      });
      loadAllData().catch(() => {});
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteWork = async (item) => {
    if (!window.confirm(`Remove "${item.title}" from the portfolio?`)) return;
    setFeedback({ type: '', text: '' });
    try {
      const data = await apiRequest(`/api/projects?id=${encodeURIComponent(item.id)}`, {
        method: 'DELETE'
      });
      if (Array.isArray(data.projects)) setProjects(data.projects);
      if (workForm.id === item.id) setWorkForm(EMPTY_WORK_FORM);
      setFeedback({ type: 'success', text: `"${item.title}" removed.` });
      loadAllData().catch(() => {});
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  // Services Handlers
  const updateServiceField = (idx, field, value) => {
    setServices((prev) => prev.map((srv, i) => (i === idx ? { ...srv, [field]: value } : srv)));
  };

  const updateServiceItem = (srvIdx, itemIdx, field, value) => {
    setServices((prev) =>
      prev.map((srv, i) => {
        if (i !== srvIdx) return srv;
        const nextItems = (srv.items || []).map((it, j) => (j === itemIdx ? { ...it, [field]: value } : it));
        return { ...srv, items: nextItems };
      })
    );
  };

  const addServiceItem = (srvIdx) => {
    setServices((prev) =>
      prev.map((srv, i) =>
        i === srvIdx
          ? { ...srv, items: [...(srv.items || []), { name: 'New Deliverable', detail: 'Description' }] }
          : srv
      )
    );
  };

  const removeServiceItem = (srvIdx, itemIdx) => {
    setServices((prev) =>
      prev.map((srv, i) =>
        i === srvIdx ? { ...srv, items: (srv.items || []).filter((_, j) => j !== itemIdx) } : srv
      )
    );
  };

  const addNewServicePillar = () => {
    setServices((prev) => [
      ...prev,
      {
        id: `service-${Date.now()}`,
        badge: 'Business Service',
        title: 'New Service Category',
        icon: 'fas fa-briefcase',
        summary: 'Describe what ED MEDIA PRO delivers under this service pillar.',
        turnaround: '24 – 48 Hours',
        pricingNote: '',
        ctaText: 'Request a Quote',
        quoteCategory: 'General / Combined Package',
        active: true,
        items: [{ name: 'Core Deliverable', detail: 'Fast turnaround and professional execution' }]
      }
    ]);
  };

  const handleSaveServices = async () => {
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const data = await apiRequest('/api/site', {
        method: 'PUT',
        body: JSON.stringify({ services })
      });
      if (Array.isArray(data.services)) setServices(data.services);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      setFeedback({ type: 'success', text: 'Services catalog saved and synced to /services.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  // Settings Handler
  const handleSaveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const data = await apiRequest('/api/site', {
        method: 'PUT',
        body: JSON.stringify({ settings })
      });
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      setFeedback({ type: 'success', text: 'Website contact details & settings updated.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const publishedCount = projects.filter((p) => p.status !== 'draft').length;
  const draftCount = projects.filter((p) => p.status === 'draft').length;
  const activeServicesCount = services.filter((s) => s.active !== false).length;

  return (
    <>
      <header className="admin-topbar">
        <a className="admin-brand" href="/">
          <img src={logo} alt="ED MEDIA PRO" className="brand-logo-img" width="34" height="34" />
          <span>ED MEDIA PRO · Website CMS</span>
        </a>
        <div className="topbar-actions">
          <a className="site-link" href="/services">Services &rarr;</a>
          <a className="site-link" href="/work">Work &rarr;</a>
          <a className="site-link" href="/">Home &rarr;</a>
        </div>
      </header>

      <main className="admin-main">
        <section className="intro">
          <p className="eyebrow">ED MEDIA PRO · CONTENT MANAGEMENT SYSTEM</p>
          <h1>Website &amp; Service Operations</h1>
          <p className="intro-copy">
            Manage business service offerings, publish client deliverables, preview drafts, and update company contact settings.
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
                  onChange={(e) => setToken(e.target.value)}
                  required
                />
                <button className="button button-primary" type="submit" disabled={loading}>
                  {loading ? 'Connecting...' : 'Sign In'}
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
                    <i className="fas fa-check-circle" aria-hidden="true" /> Upstash Redis Connected (
                    <code>KV_REST_API_URL</code>)
                  </>
                ) : (
                  <>
                    <i className="fas fa-exclamation-triangle" aria-hidden="true" /> Redis not connected
                  </>
                )}
              </div>
              <button className="button button-quiet" type="button" onClick={handleSignOut}>
                Sign out
              </button>
            </div>

            <nav className="cms-nav" aria-label="CMS Modules">
              <button
                type="button"
                className={`cms-tab ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => { setActiveTab('overview'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-chart-line" /> Overview
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'services' ? 'active' : ''}`}
                onClick={() => { setActiveTab('services'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-concierge-bell" /> Services <span className="cms-tab-badge">{activeServicesCount}</span>
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'portfolio' ? 'active' : ''}`}
                onClick={() => { setActiveTab('portfolio'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-briefcase" /> Portfolio &amp; Work <span className="cms-tab-badge">{projects.length}</span>
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => { setActiveTab('settings'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-sliders-h" /> Website Settings
              </button>
            </nav>

            {feedback.text && (
              <p className={`global-feedback ${feedback.type}`} role="status" style={{ marginBottom: '1rem' }}>
                {feedback.text}
              </p>
            )}

            {/* ==============================================================
                TAB 1: OVERVIEW & ACTIVITY LOGS
               ============================================================== */}
            {activeTab === 'overview' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <span className="kpi-label">Active Services</span>
                    <div className="kpi-value">{activeServicesCount}</div>
                    <p className="kpi-sub">Published service pillars on /services</p>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-label">Published Work</span>
                    <div className="kpi-value">{publishedCount}</div>
                    <p className="kpi-sub">Live case studies &amp; campaigns on /work</p>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-label">Saved Drafts</span>
                    <div className="kpi-value">{draftCount}</div>
                    <p className="kpi-sub">Entries queued for review before publishing</p>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-label">Service Locations</span>
                    <div className="kpi-value" style={{ fontSize: '1.2rem', paddingTop: '0.45rem' }}>
                      {settings.locations}
                    </div>
                    <p className="kpi-sub">{settings.hours}</p>
                  </div>
                </div>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">AUDIT TRAIL</p>
                      <h2>Recent CMS Activity</h2>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" className="button button-primary" onClick={() => setActiveTab('portfolio')}>
                        + Add Work Entry
                      </button>
                      <button type="button" className="button button-quiet" onClick={() => setActiveTab('services')}>
                        Edit Services
                      </button>
                    </div>
                  </div>

                  {auditLogs.length === 0 ? (
                    <div className="empty-state">No recent CMS edits recorded yet. Updates to Services, Work, or Settings will appear here.</div>
                  ) : (
                    <div className="audit-list">
                      {auditLogs.map((log) => (
                        <div className="audit-item" key={log.id}>
                          <div>
                            <strong>{log.action}:</strong> {log.detail}
                          </div>
                          <span className="audit-time">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ==============================================================
                TAB 2: SERVICES MANAGEMENT
               ============================================================== */}
            {activeTab === 'services' && (
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">BUSINESS OFFERINGS</p>
                    <h2>Services &amp; Packages Catalog</h2>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="button button-quiet" onClick={addNewServicePillar}>
                      + Add Service Pillar
                    </button>
                    <button type="button" className="button button-primary" onClick={handleSaveServices} disabled={saving}>
                      {saving ? 'Saving...' : 'Save All Services'}
                    </button>
                  </div>
                </div>

                <div className="services-editor-grid">
                  {services.map((srv, idx) => (
                    <div className="service-editor-card" key={srv.id}>
                      <div className="panel-heading" style={{ marginBottom: '0.8rem' }}>
                        <h3 style={{ margin: 0, color: 'var(--color-navy)' }}>
                          {idx + 1}. {srv.title || 'Untitled Service'}
                        </h3>
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={srv.active !== false}
                            onChange={(e) => updateServiceField(idx, 'active', e.target.checked)}
                          />
                          Visible on Public Site
                        </label>
                      </div>

                      <div className="field-row">
                        <div className="field">
                          <label>Service Title</label>
                          <input
                            type="text"
                            value={srv.title}
                            onChange={(e) => updateServiceField(idx, 'title', e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label>Turnaround / Pricing Badge</label>
                          <input
                            type="text"
                            value={srv.turnaround}
                            onChange={(e) => updateServiceField(idx, 'turnaround', e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label>Service Description</label>
                        <textarea
                          rows="2"
                          value={srv.summary}
                          onChange={(e) => updateServiceField(idx, 'summary', e.target.value)}
                        />
                      </div>

                      <div className="field" style={{ marginBottom: 0 }}>
                        <label>Included Deliverables / Bullet Items</label>
                        <div className="service-items-list">
                          {(srv.items || []).map((item, itemIdx) => (
                            <div className="service-subitem-row" key={itemIdx}>
                              <input
                                type="text"
                                placeholder="Deliverable name"
                                value={item.name}
                                onChange={(e) => updateServiceItem(idx, itemIdx, 'name', e.target.value)}
                              />
                              <input
                                type="text"
                                placeholder="Short detail"
                                value={item.detail}
                                onChange={(e) => updateServiceItem(idx, itemIdx, 'detail', e.target.value)}
                              />
                              <button
                                type="button"
                                className="button button-danger"
                                onClick={() => removeServiceItem(idx, itemIdx)}
                                title="Remove item"
                              >
                                &times;
                              </button>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          className="button button-quiet"
                          style={{ marginTop: '0.6rem' }}
                          onClick={() => addServiceItem(idx)}
                        >
                          + Add Deliverable Line
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ==============================================================
                TAB 3: PORTFOLIO & WORK (WITH DRAFT/PUBLISH & PREVIEW)
               ============================================================== */}
            {activeTab === 'portfolio' && (
              <div className="workspace-grid">
                <section className="panel editor-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">{workForm.id ? 'EDITING ENTRY' : 'NEW DELIVERABLE'}</p>
                      <h2>{workForm.id ? 'Update Work Entry' : 'Add Work / Case Study'}</h2>
                    </div>
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={() => setPreviewOpen(true)}
                      disabled={!workForm.title}
                    >
                      <i className="fas fa-eye" /> Preview
                    </button>
                  </div>

                  <form onSubmit={(e) => handleSaveWork(e)}>
                    <div className="field">
                      <label htmlFor="wTitle">
                        Title <span>*</span>
                      </label>
                      <input
                        id="wTitle"
                        type="text"
                        placeholder="e.g. Kabwe Corporate Stationery & Print Rollout"
                        value={workForm.title}
                        onChange={(e) => setWorkForm({ ...workForm, title: e.target.value })}
                        required
                      />
                    </div>

                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="wCategory">Business Category</label>
                        <select
                          id="wCategory"
                          value={workForm.category}
                          onChange={(e) => handleCategoryChange(e.target.value)}
                        >
                          {BUSINESS_CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field">
                        <label htmlFor="wTag">Badge Tag</label>
                        <input
                          id="wTag"
                          type="text"
                          value={workForm.tag}
                          onChange={(e) => setWorkForm({ ...workForm, tag: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="wClient">Client / Organization (Optional)</label>
                        <input
                          id="wClient"
                          type="text"
                          placeholder="e.g. Mulungushi / Local SME"
                          value={workForm.client}
                          onChange={(e) => setWorkForm({ ...workForm, client: e.target.value })}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="wDate">Completion Date (Optional)</label>
                        <input
                          id="wDate"
                          type="text"
                          placeholder="e.g. Dec 2026"
                          value={workForm.completionDate}
                          onChange={(e) => setWorkForm({ ...workForm, completionDate: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="wImage">Cover Image HTTPS URL (Cloudinary / Hosted)</label>
                      <input
                        id="wImage"
                        type="text"
                        placeholder="https://res.cloudinary.com/..."
                        value={workForm.image}
                        onChange={(e) => setWorkForm({ ...workForm, image: e.target.value })}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="wSummary">Short Summary (Optional)</label>
                      <input
                        id="wSummary"
                        type="text"
                        placeholder="One-line highlight of the deliverable"
                        value={workForm.summary}
                        onChange={(e) => setWorkForm({ ...workForm, summary: e.target.value })}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="wDesc">
                        Full Description <span>*</span>
                      </label>
                      <textarea
                        id="wDesc"
                        rows="3"
                        placeholder="Describe the scope, execution, and client outcome..."
                        value={workForm.description}
                        onChange={(e) => setWorkForm({ ...workForm, description: e.target.value })}
                        required
                      />
                    </div>

                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="wStatus">Publication Status</label>
                        <select
                          id="wStatus"
                          value={workForm.status}
                          onChange={(e) => setWorkForm({ ...workForm, status: e.target.value })}
                        >
                          <option value="published">Published (Live on /work)</option>
                          <option value="draft">Draft (Hidden from public)</option>
                        </select>
                      </div>

                      <div className="field">
                        <label htmlFor="wOrder">Display Order (1 = First)</label>
                        <input
                          id="wOrder"
                          type="number"
                          min="1"
                          max="999"
                          value={workForm.sortOrder}
                          onChange={(e) => setWorkForm({ ...workForm, sortOrder: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="wLive">Live / Demo URL (Optional)</label>
                        <input
                          id="wLive"
                          type="url"
                          placeholder="https://..."
                          value={workForm.liveUrl}
                          onChange={(e) => setWorkForm({ ...workForm, liveUrl: e.target.value })}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="wTech">Tools / Stack (Optional)</label>
                        <input
                          id="wTech"
                          type="text"
                          placeholder="e.g. React, Print Production, Photoshop"
                          value={workForm.tech}
                          onChange={(e) => setWorkForm({ ...workForm, tech: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="wRepo">Private / Optional Repository URL</label>
                      <input
                        id="wRepo"
                        type="url"
                        placeholder="https://github.com/... (Hidden publicly unless checked below)"
                        value={workForm.repoUrl}
                        onChange={(e) => setWorkForm({ ...workForm, repoUrl: e.target.value })}
                      />
                    </div>

                    <div className="checkbox-row">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={workForm.featured}
                          onChange={(e) => setWorkForm({ ...workForm, featured: e.target.checked })}
                        />
                        Featured Project
                      </label>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={workForm.showRepoPublic}
                          onChange={(e) => setWorkForm({ ...workForm, showRepoPublic: e.target.checked })}
                        />
                        Show Repo Link Publicly
                      </label>
                    </div>

                    <div className="form-actions">
                      <button className="button button-primary" type="submit" disabled={saving}>
                        {saving
                          ? 'Saving...'
                          : workForm.status === 'draft'
                          ? 'Save Draft'
                          : workForm.id
                          ? 'Update Published'
                          : 'Publish Now'}
                      </button>
                      {workForm.status !== 'draft' && (
                        <button
                          type="button"
                          className="button button-quiet"
                          disabled={saving}
                          onClick={() => handleSaveWork(null, 'draft')}
                        >
                          Save as Draft
                        </button>
                      )}
                      {workForm.id && (
                        <button
                          type="button"
                          className="button button-quiet"
                          onClick={() => setWorkForm(EMPTY_WORK_FORM)}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>
                </section>

                <section className="project-list-section">
                  <div className="list-heading">
                    <h2>
                      All Portfolio Entries <span>({projects.length})</span>
                    </h2>
                  </div>

                  <div className="project-list">
                    {projects.map((item) => (
                      <article
                        className={`project-item ${item.status === 'draft' ? 'is-draft' : ''}`}
                        key={item.id}
                      >
                        <div className="project-item-head">
                          <div>
                            <h3>{item.title}</h3>
                            <div className="badge-row">
                              <span className={`pill ${item.status === 'draft' ? 'draft' : 'published'}`}>
                                {item.status === 'draft' ? 'Draft' : 'Published'}
                              </span>
                              {item.featured && <span className="pill featured">Featured</span>}
                              <span className="pill">{item.category}</span>
                              <span className="pill">#{item.sortOrder || 10}</span>
                            </div>
                          </div>
                          <div className="project-actions">
                            <button type="button" className="button button-quiet" onClick={() => startEditWork(item)}>
                              Edit
                            </button>
                            <button type="button" className="button button-danger" onClick={() => handleDeleteWork(item)}>
                              Delete
                            </button>
                          </div>
                        </div>
                        <p>{item.summary || item.description}</p>
                        {(item.client || item.completionDate) && (
                          <div className="project-tech-list">
                            {[item.client, item.completionDate].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ==============================================================
                TAB 4: WEBSITE SETTINGS
               ============================================================== */}
            {activeTab === 'settings' && (
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">GLOBAL CONFIGURATION</p>
                    <h2>Business Contact, Hours &amp; Social Links</h2>
                  </div>
                </div>

                <form onSubmit={handleSaveSettings}>
                  <div className="field-row">
                    <div className="field">
                      <label>Business Name</label>
                      <input
                        type="text"
                        value={settings.businessName}
                        onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Brand Tagline</label>
                      <input
                        type="text"
                        value={settings.tagline}
                        onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>Display Phone / WhatsApp</label>
                      <input
                        type="text"
                        value={settings.phoneDisplay}
                        onChange={(e) => setSettings({ ...settings, phoneDisplay: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>WhatsApp Digits Only (for wa.me links)</label>
                      <input
                        type="text"
                        value={settings.whatsappNumber}
                        onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>Official Email</label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Operating Hours</label>
                      <input
                        type="text"
                        value={settings.hours}
                        onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label>Service Cities / Locations</label>
                    <input
                      type="text"
                      value={settings.locations}
                      onChange={(e) => setSettings({ ...settings, locations: e.target.value })}
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>Instagram URL</label>
                      <input
                        type="url"
                        value={settings.instagramUrl}
                        onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>LinkedIn URL</label>
                      <input
                        type="url"
                        value={settings.linkedinUrl}
                        onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <button type="submit" className="button button-primary" disabled={saving}>
                    {saving ? 'Saving Settings...' : 'Save Website Settings'}
                  </button>
                </form>
              </section>
            )}
          </>
        )}
      </main>

      {/* Draft / Entry Preview Modal */}
      {previewOpen && (
        <div className="preview-backdrop" onClick={() => setPreviewOpen(false)}>
          <div className="preview-card" onClick={(e) => e.stopPropagation()}>
            <div className="panel-heading">
              <div>
                <p className="eyebrow">PUBLIC CARD PREVIEW ({workForm.status.toUpperCase()})</p>
                <h2 style={{ margin: 0 }}>{workForm.title}</h2>
              </div>
              <button type="button" className="button button-quiet" onClick={() => setPreviewOpen(false)}>
                Close
              </button>
            </div>
            <div className="badge-row">
              <span className="pill">{workForm.tag}</span>
              {workForm.featured && <span className="pill featured">Featured</span>}
              {workForm.client && <span className="pill">Client: {workForm.client}</span>}
              {workForm.completionDate && <span className="pill">{workForm.completionDate}</span>}
            </div>
            {workForm.image && <img src={workForm.image} alt={workForm.title} className="preview-media" />}
            <p style={{ marginTop: '0.9rem', color: 'var(--color-charcoal-body)' }}>{workForm.description}</p>
            <div className="form-actions" style={{ marginTop: '1.25rem' }}>
              <button
                type="button"
                className="button button-primary"
                onClick={() => handleSaveWork(null, 'published')}
              >
                Approve &amp; Publish Live
              </button>
              <button
                type="button"
                className="button button-quiet"
                onClick={() => handleSaveWork(null, 'draft')}
              >
                Keep as Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}