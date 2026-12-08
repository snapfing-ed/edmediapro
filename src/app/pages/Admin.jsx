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
  gallery: [],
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

const EMPTY_TESTIMONIAL_FORM = {
  id: '',
  clientName: '',
  organization: '',
  serviceCategory: 'Printing & Document Services',
  quote: '',
  rating: 5,
  approved: true,
  featured: false
};

export default function Admin() {
  const [token, setToken] = useState('');
  const [activeToken, setActiveToken] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState(defaultPillars);
  const [pages, setPages] = useState({
    announcementEnabled: false,
    announcementText: '',
    announcementLinkText: 'Request Quote',
    announcementLinkUrl: '/contact',
    heroEyebrow: 'Print Â· Design Â· Software',
    heroHeadline: '',
    heroSubline: '',
    heroPrimaryCta: 'Explore Services',
    heroSecondaryCta: 'Request a Quote',
    aboutEyebrow: 'About Us',
    aboutBannerTitle: '',
    aboutBannerSubtitle: '',
    aboutHeading: '',
    aboutBody1: '',
    aboutBody2: '',
    missionText: '',
    standardsText: '',
    faqs: []
  });

  const [mediaList, setMediaList] = useState([]);
  const [mediaFilter, setMediaFilter] = useState('All');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaFolder, setMediaFolder] = useState('Portfolio');
  const [mediaExternalUrl, setMediaExternalUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const [inquiries, setInquiries] = useState([]);
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialForm, setTestimonialForm] = useState(EMPTY_TESTIMONIAL_FORM);

  const [settings, setSettings] = useState({
    businessName: 'ED MEDIA PRO',
    tagline: 'Quality Our Priority',
    phoneDisplay: '+260 775 948 814',
    whatsappNumber: '260775948814',
    email: 'edmediapro7@gmail.com',
    locations: 'Mansa, Kabwe & Lusaka, Zambia',
    hours: 'Mon â€“ Sat: 08:00 â€“ 18:00 CAT',
    linkedinUrl: '',
    instagramUrl: '',
    githubUrl: '',
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    ogImageUrl: '',
    accentColor: '#0f2544'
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
      const [projData, siteData, inqData] = await Promise.all([
        apiRequest('/api/projects', {}, overrideToken),
        apiRequest('/api/site', {}, overrideToken),
        apiRequest('/api/contact', {}, overrideToken).catch(() => ({ inquiries: [] }))
      ]);
      if (!projData.authenticated) throw new Error('Invalid admin token.');
      setProjects(Array.isArray(projData.projects) ? projData.projects : []);
      setPersistentStorage(Boolean(projData.persistentStorage));
      if (Array.isArray(siteData.services)) setServices(siteData.services);
      if (siteData.pages) setPages((prev) => ({ ...prev, ...siteData.pages }));
      if (Array.isArray(siteData.media)) setMediaList(siteData.media);
      if (Array.isArray(siteData.testimonials)) setTestimonials(siteData.testimonials);
      if (Array.isArray(inqData.inquiries)) setInquiries(inqData.inquiries);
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
    setTestimonialForm(EMPTY_TESTIMONIAL_FORM);
    setFeedback({ type: '', text: '' });
  };

  // ============================================================================
  // 1. Services Management Handlers (Add, Edit, Pricing, Reorder, Publish)
  // ============================================================================
  const updateServiceField = (idx, field, value) => {
    setServices((prev) => prev.map((srv, i) => (i === idx ? { ...srv, [field]: value } : srv)));
  };

  const moveServicePillar = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= services.length) return;
    const copy = [...services];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setServices(copy);
  };

  const removeServicePillar = (idx) => {
    if (!window.confirm('Remove this service pillar from your catalog?')) return;
    setServices((prev) => prev.filter((_, i) => i !== idx));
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
          ? {
              ...srv,
              items: [...(srv.items || []), { name: 'New Deliverable', detail: 'Scope details', price: 'From ZMW ...' }]
            }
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
        turnaround: '24 â€“ 48 Hours',
        pricingNote: 'Starting from ZMW 250 / Custom Quote',
        ctaText: 'Request a Quote',
        quoteCategory: 'General / Combined Package',
        active: true,
        items: [{ name: 'Standard Package', detail: 'Fast turnaround & quality guarantee', price: 'From ZMW 250' }]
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
      setFeedback({ type: 'success', text: 'Services catalog, pricing & display order published to /services.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  // ============================================================================
  // 2. Pages & Content Handlers (Homepage, About, FAQs, Announcements)
  // ============================================================================
  const updatePageField = (field, value) => {
    setPages((prev) => ({ ...prev, [field]: value }));
  };

  const addFaqItem = () => {
    setPages((prev) => ({
      ...prev,
      faqs: [
        ...(prev.faqs || []),
        { id: `faq-${Date.now()}`, question: '', answer: '', active: true }
      ]
    }));
  };

  const updateFaqItem = (idx, field, value) => {
    setPages((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).map((f, i) => (i === idx ? { ...f, [field]: value } : f))
    }));
  };

  const removeFaqItem = (idx) => {
    setPages((prev) => ({
      ...prev,
      faqs: (prev.faqs || []).filter((_, i) => i !== idx)
    }));
  };

  const handleSavePages = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const data = await apiRequest('/api/site', {
        method: 'PUT',
        body: JSON.stringify({ pages })
      });
      if (data.pages) setPages(data.pages);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      setFeedback({ type: 'success', text: 'Homepage, About page, FAQs & Announcement banner published.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  // ============================================================================
  // 3. Media Library Handlers (Upload, Preview, Copy URL, Delete)
  // ============================================================================
  const compressImageToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (!file.type.startsWith('image/')) {
          resolve({ url: reader.result, fileType: 'document', sizeLabel: `${Math.ceil(file.size / 1024)} KB` });
          return;
        }
        const img = new Image();
        img.onload = () => {
          const maxDim = 1280;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const webpUrl = canvas.toDataURL('image/webp', 0.82);
          const approxKb = Math.max(1, Math.round((webpUrl.length * 3) / 4 / 1024));
          resolve({ url: webpUrl, fileType: 'image', sizeLabel: `${approxKb} KB WebP` });
        };
        img.onerror = () => reject(new Error('Could not process image file.'));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.readAsDataURL(file);
    });

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    setFeedback({ type: '', text: '' });

    try {
      const processed = await compressImageToDataUrl(file);
      const data = await apiRequest('/api/site', {
        method: 'POST',
        body: JSON.stringify({
          title: mediaTitle.trim() || file.name.replace(/\.[^/.]+$/, ''),
          url: processed.url,
          fileType: processed.fileType,
          folder: mediaFolder,
          sizeLabel: processed.sizeLabel
        })
      });
      if (Array.isArray(data.media)) setMediaList(data.media);
      if (Array.isArray(data.auditLogs)) setAuditLogs(data.auditLogs);
      setMediaTitle('');
      event.target.value = '';
      setFeedback({ type: 'success', text: `"${file.name}" uploaded to Media Library.` });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveExternalMediaUrl = async (event) => {
    event.preventDefault();
    if (!mediaExternalUrl.trim()) return;
    setUploadingMedia(true);
    setFeedback({ type: '', text: '' });
    try {
      const isDoc = /\.(pdf|docx?|xlsx?|pptx?)($|\?)/i.test(mediaExternalUrl);
      const data = await apiRequest('/api/site', {
        method: 'POST',
        body: JSON.stringify({
          title: mediaTitle.trim() || 'Hosted Media Asset',
          url: mediaExternalUrl.trim(),
          fileType: isDoc ? 'document' : 'image',
          folder: mediaFolder,
          sizeLabel: 'External URL'
        })
      });
      if (Array.isArray(data.media)) setMediaList(data.media);
      setMediaTitle('');
      setMediaExternalUrl('');
      setFeedback({ type: 'success', text: 'Media URL saved to Media Library.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleDeleteMedia = async (asset) => {
    if (!window.confirm(`Delete "${asset.title}" from Media Library?`)) return;
    try {
      const data = await apiRequest(`/api/site?id=${encodeURIComponent(asset.id)}`, { method: 'DELETE' });
      if (Array.isArray(data.media)) setMediaList(data.media);
      setFeedback({ type: 'success', text: 'Media asset deleted.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const copyMediaUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ type: 'success', text: 'Asset URL copied to clipboard â€” ready to paste into Portfolio or Settings.' });
    } catch {
      setFeedback({ type: 'error', text: 'Could not copy automatically.' });
    }
  };

  // ============================================================================
  // 4. Portfolio / Work Handlers
  // ============================================================================
    const addGallerySlide = () => {
    setWorkForm((prev) => ({
      ...prev,
      gallery: [...(prev.gallery || []), { src: '', title: '' }]
    }));
  };

  const updateGallerySlide = (idx, field, value) => {
    setWorkForm((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).map((g, i) => (i === idx ? { ...g, [field]: value } : g))
    }));
  };

  const removeGallerySlide = (idx) => {
    setWorkForm((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, i) => i !== idx)
    }));
  };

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
      gallery: Array.isArray(item.gallery) ? item.gallery : [],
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

    const payload = { ...workForm, status: overrideStatus || workForm.status };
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
    try {
      const data = await apiRequest(`/api/projects?id=${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      if (Array.isArray(data.projects)) setProjects(data.projects);
      if (workForm.id === item.id) setWorkForm(EMPTY_WORK_FORM);
      setFeedback({ type: 'success', text: `"${item.title}" removed.` });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  // ============================================================================
  // 5. Inquiries & Testimonials Handlers
  // ============================================================================
  const handleInquiryStatus = async (id, status) => {
    try {
      const data = await apiRequest('/api/contact', {
        method: 'PUT',
        body: JSON.stringify({ id, status })
      });
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
      setFeedback({ type: 'success', text: `Inquiry marked as ${status.toUpperCase()}.` });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const handleDeleteInquiry = async (inq) => {
    if (!window.confirm(`Delete quote request from "${inq.name}"?`)) return;
    try {
      const data = await apiRequest(`/api/contact?id=${encodeURIComponent(inq.id)}`, { method: 'DELETE' });
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
      setFeedback({ type: 'success', text: 'Inquiry deleted.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const getReplyHref = (inq) => {
    const contact = String(inq.contact || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
      const sub = encodeURIComponent(`Re: ${inq.service} â€” ED MEDIA PRO Quote`);
      const body = encodeURIComponent(`Hello ${inq.name},\n\nThank you for reaching out to ED MEDIA PRO regarding ${inq.service}.\n\n`);
      return { href: `mailto:${contact}?subject=${sub}&body=${body}`, label: 'Reply via Email', icon: 'fas fa-envelope' };
    }
    const digits = contact.replace(/[^\d]/g, '');
    const waDigits = digits.startsWith('0') ? `260${digits.slice(1)}` : digits || settings.whatsappNumber;
    const text = encodeURIComponent(`Hello ${inq.name}, thank you for requesting a quote from ED MEDIA PRO regarding ${inq.service}.`);
    return { href: `https://wa.me/${waDigits}?text=${text}`, label: 'Reply on WhatsApp', icon: 'fab fa-whatsapp' };
  };

  const handleSaveTestimonial = async (event) => {
    event.preventDefault();
    setSaving(true);
    const isUpdate = Boolean(testimonialForm.id);
    const entry = {
      ...testimonialForm,
      id: testimonialForm.id || `test-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const nextList = isUpdate
      ? testimonials.map((t) => (t.id === entry.id ? entry : t))
      : [entry, ...testimonials];

    try {
      const data = await apiRequest('/api/site', {
        method: 'PUT',
        body: JSON.stringify({ testimonials: nextList })
      });
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      setTestimonialForm(EMPTY_TESTIMONIAL_FORM);
      setFeedback({ type: 'success', text: isUpdate ? 'Client review updated.' : 'Client review saved.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const toggleTestimonialApproved = async (target) => {
    const nextList = testimonials.map((t) =>
      t.id === target.id ? { ...t, approved: t.approved === false } : t
    );
    try {
      const data = await apiRequest('/api/site', {
        method: 'PUT',
        body: JSON.stringify({ testimonials: nextList })
      });
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      setFeedback({ type: 'success', text: 'Review visibility updated.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  const handleDeleteTestimonial = async (target) => {
    if (!window.confirm(`Delete review from "${target.clientName}"?`)) return;
    const nextList = testimonials.filter((t) => t.id !== target.id);
    try {
      const data = await apiRequest('/api/site', {
        method: 'PUT',
        body: JSON.stringify({ testimonials: nextList })
      });
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
      setFeedback({ type: 'success', text: 'Testimonial removed.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  };

  // ============================================================================
  // 6. Website Settings & SEO Handler
  // ============================================================================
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
      setFeedback({ type: 'success', text: 'Contact details, hours, social links, SEO & branding saved.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const publishedCount = projects.filter((p) => p.status !== 'draft').length;
  const draftCount = projects.filter((p) => p.status === 'draft').length;
  const activeServicesCount = services.filter((s) => s.active !== false).length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;
  const approvedReviewsCount = testimonials.filter((t) => t.approved !== false).length;

  const visibleInquiries =
    inquiryFilter === 'all' ? inquiries : inquiries.filter((i) => i.status === inquiryFilter);
  const visibleMedia =
    mediaFilter === 'All' ? mediaList : mediaList.filter((m) => m.folder === mediaFilter);

  return (
    <>
      <header className="admin-topbar">
        <a className="admin-brand" href="/">
          <img src={logo} alt="ED MEDIA PRO" className="brand-logo-img" width="34" height="34" />
          <span>ED MEDIA PRO Â· Website CMS</span>
        </a>
        <div className="topbar-actions">
          <a className="site-link" href="/">Home &rarr;</a>
          <a className="site-link" href="/services">Services &rarr;</a>
          <a className="site-link" href="/work">Work &rarr;</a>
          <a className="site-link" href="/about">About &rarr;</a>
        </div>
      </header>

      <main className="admin-main">
        <section className="intro">
          <p className="eyebrow">ED MEDIA PRO Â· CONTENT &amp; OPERATIONS SYSTEM</p>
          <h1>Website &amp; Business Operations</h1>
          <p className="intro-copy">
            Manage business services &amp; pricing, pages &amp; FAQs, media assets, quote inquiries, testimonials, and SEO settings.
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
                <i className="fas fa-concierge-bell" /> Services &amp; Pricing{' '}
                <span className="cms-tab-badge">{activeServicesCount}</span>
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'pages' ? 'active' : ''}`}
                onClick={() => { setActiveTab('pages'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-file-alt" /> Pages &amp; Content
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'media' ? 'active' : ''}`}
                onClick={() => { setActiveTab('media'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-photo-video" /> Media Library{' '}
                <span className="cms-tab-badge">{mediaList.length}</span>
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'portfolio' ? 'active' : ''}`}
                onClick={() => { setActiveTab('portfolio'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-briefcase" /> Portfolio <span className="cms-tab-badge">{projects.length}</span>
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'inquiries' ? 'active' : ''}`}
                onClick={() => { setActiveTab('inquiries'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-inbox" /> Inquiries{' '}
                <span className="cms-tab-badge">
                  {newInquiriesCount > 0 ? `${newInquiriesCount} New` : inquiries.length}
                </span>
              </button>
              <button
                type="button"
                className={`cms-tab ${activeTab === 'testimonials' ? 'active' : ''}`}
                onClick={() => { setActiveTab('testimonials'); setFeedback({ type: '', text: '' }); }}
              >
                <i className="fas fa-star" /> Reviews <span className="cms-tab-badge">{approvedReviewsCount}</span>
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
                TAB 1: OVERVIEW
               ============================================================== */}
            {activeTab === 'overview' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <span className="kpi-label">Active Services</span>
                    <div className="kpi-value">{activeServicesCount}</div>
                    <p className="kpi-sub">Published service pillars &amp; pricing</p>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-label">Quote Requests</span>
                    <div className="kpi-value">{newInquiriesCount}</div>
                    <p className="kpi-sub">{inquiries.length} total client inquiries</p>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-label">Media Assets</span>
                    <div className="kpi-value">{mediaList.length}</div>
                    <p className="kpi-sub">Images &amp; documents in library</p>
                  </div>
                  <div className="kpi-card">
                    <span className="kpi-label">Published Work</span>
                    <div className="kpi-value">{publishedCount}</div>
                    <p className="kpi-sub">{draftCount} draft(s) Â· {approvedReviewsCount} review(s)</p>
                  </div>
                </div>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">AUDIT TRAIL</p>
                      <h2>Recent CMS &amp; Operations Activity</h2>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <button type="button" className="button button-primary" onClick={() => setActiveTab('services')}>
                        Manage Services &amp; Pricing
                      </button>
                      <button type="button" className="button button-quiet" onClick={() => setActiveTab('pages')}>
                        Edit Pages &amp; FAQs
                      </button>
                      <button type="button" className="button button-quiet" onClick={() => setActiveTab('media')}>
                        Open Media Library
                      </button>
                    </div>
                  </div>

                  {auditLogs.length === 0 ? (
                    <div className="empty-state">No recent CMS edits recorded yet.</div>
                  ) : (
                    <div className="audit-list">
                      {auditLogs.map((log) => (
                        <div className="audit-item" key={log.id}>
                          <div>
                            <strong>{log.action}:</strong> {log.detail}
                          </div>
                          <span className="audit-time">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* ==============================================================
                TAB 2: SERVICES MANAGEMENT (Add, Edit, Pricing, Organize, Publish)
               ============================================================== */}
            {activeTab === 'services' && (
              <section className="panel">
                <div className="panel-heading" style={{ flexWrap: 'wrap' }}>
                  <div>
                    <p className="eyebrow">BUSINESS OFFERINGS &amp; PRICING</p>
                    <h2>Services Management ({services.length})</h2>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <button type="button" className="button button-quiet" onClick={addNewServicePillar}>
                      + Add Service Pillar
                    </button>
                    <button type="button" className="button button-primary" onClick={handleSaveServices} disabled={saving}>
                      {saving ? 'Publishing...' : 'Save & Publish Services'}
                    </button>
                  </div>
                </div>

                <div className="services-editor-grid">
                  {services.map((srv, idx) => (
                    <div className="service-editor-card" key={srv.id}>
                      <div className="panel-heading" style={{ marginBottom: '0.85rem', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, color: 'var(--color-navy)' }}>
                          #{idx + 1} Â· {srv.title || 'Untitled Service'}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="button button-quiet"
                            style={{ minHeight: '30px', padding: '0.2rem 0.5rem' }}
                            disabled={idx === 0}
                            onClick={() => moveServicePillar(idx, -1)}
                            title="Move Up"
                          >
                            &uarr;
                          </button>
                          <button
                            type="button"
                            className="button button-quiet"
                            style={{ minHeight: '30px', padding: '0.2rem 0.5rem' }}
                            disabled={idx === services.length - 1}
                            onClick={() => moveServicePillar(idx, 1)}
                            title="Move Down"
                          >
                            &darr;
                          </button>
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              checked={srv.active !== false}
                              onChange={(e) => updateServiceField(idx, 'active', e.target.checked)}
                            />
                            Published
                          </label>
                          <button
                            type="button"
                            className="button button-danger"
                            style={{ minHeight: '30px', padding: '0.2rem 0.55rem' }}
                            onClick={() => removeServicePillar(idx)}
                          >
                            Remove
                          </button>
                        </div>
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
                          <label>Category Badge</label>
                          <input
                            type="text"
                            placeholder="e.g. Service Centre Â· Fast Turnaround"
                            value={srv.badge || ''}
                            onChange={(e) => updateServiceField(idx, 'badge', e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="field-row">
                        <div className="field">
                          <label>Starting Price / Rate Guide</label>
                          <input
                            type="text"
                            placeholder="e.g. From ZMW 5 / page or Custom Quote"
                            value={srv.pricingNote || ''}
                            onChange={(e) => updateServiceField(idx, 'pricingNote', e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label>Turnaround Time</label>
                          <input
                            type="text"
                            placeholder="e.g. Same-Day / 24 Hrs"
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
                        <label>Deliverables, Descriptions &amp; Item Pricing</label>
                        <div className="service-items-list">
                          {(srv.items || []).map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1.1fr 1.4fr 0.85fr auto',
                                gap: '0.5rem',
                                alignItems: 'center'
                              }}
                            >
                              <input
                                type="text"
                                placeholder="Item name"
                                value={item.name}
                                onChange={(e) => updateServiceItem(idx, itemIdx, 'name', e.target.value)}
                              />
                              <input
                                type="text"
                                placeholder="Description"
                                value={item.detail}
                                onChange={(e) => updateServiceItem(idx, itemIdx, 'detail', e.target.value)}
                              />
                              <input
                                type="text"
                                placeholder="Price (e.g. ZMW 150)"
                                value={item.price || ''}
                                onChange={(e) => updateServiceItem(idx, itemIdx, 'price', e.target.value)}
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
                          + Add Deliverable &amp; Price Line
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ==============================================================
                TAB 3: PAGES & CONTENT (Homepage, About, Company Info, FAQs, Announcements)
               ============================================================== */}
            {activeTab === 'pages' && (
              <form onSubmit={handleSavePages}>
                {/* Announcements Banner */}
                <section className="panel" style={{ marginBottom: '1.5rem' }}>
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">SITE-WIDE NOTICE</p>
                      <h2>Top Announcement Banner</h2>
                    </div>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={Boolean(pages.announcementEnabled)}
                        onChange={(e) => updatePageField('announcementEnabled', e.target.checked)}
                      />
                      Show Banner Live
                    </label>
                  </div>

                  <div className="field">
                    <label>Announcement Message</label>
                    <input
                      type="text"
                      placeholder="e.g. Same-day printing & WhatsApp ordering open Monâ€“Sat (08:00â€“18:00 CAT)."
                      value={pages.announcementText || ''}
                      onChange={(e) => updatePageField('announcementText', e.target.value)}
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>Action Link Label</label>
                      <input
                        type="text"
                        value={pages.announcementLinkText || ''}
                        onChange={(e) => updatePageField('announcementLinkText', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Action Link URL</label>
                      <input
                        type="text"
                        value={pages.announcementLinkUrl || ''}
                        onChange={(e) => updatePageField('announcementLinkUrl', e.target.value)}
                      />
                    </div>
                  </div>
                </section>

                {/* Homepage Hero Section */}
                <section className="panel" style={{ marginBottom: '1.5rem' }}>
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">HOME PAGE (/)</p>
                      <h2>Homepage Hero &amp; Call-to-Action Copy</h2>
                    </div>
                  </div>

                  <div className="field">
                    <label>Hero Eyebrow Tag</label>
                    <input
                      type="text"
                      value={pages.heroEyebrow || ''}
                      onChange={(e) => updatePageField('heroEyebrow', e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>Main Hero Headline</label>
                    <input
                      type="text"
                      value={pages.heroHeadline || ''}
                      onChange={(e) => updatePageField('heroHeadline', e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>Hero Subheadline</label>
                    <textarea
                      rows="3"
                      value={pages.heroSubline || ''}
                      onChange={(e) => updatePageField('heroSubline', e.target.value)}
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>Primary Button Text</label>
                      <input
                        type="text"
                        value={pages.heroPrimaryCta || ''}
                        onChange={(e) => updatePageField('heroPrimaryCta', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Secondary Button Text</label>
                      <input
                        type="text"
                        value={pages.heroSecondaryCta || ''}
                        onChange={(e) => updatePageField('heroSecondaryCta', e.target.value)}
                      />
                    </div>
                  </div>
                </section>

                {/* About Page & Company Story */}
                <section className="panel" style={{ marginBottom: '1.5rem' }}>
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">ABOUT PAGE (/about)</p>
                      <h2>Company Profile, Mission &amp; Standards</h2>
                    </div>
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>About Banner Title</label>
                      <input
                        type="text"
                        value={pages.aboutBannerTitle || ''}
                        onChange={(e) => updatePageField('aboutBannerTitle', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Story Section Heading</label>
                      <input
                        type="text"
                        value={pages.aboutHeading || ''}
                        onChange={(e) => updatePageField('aboutHeading', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label>About Banner Subtitle</label>
                    <input
                      type="text"
                      value={pages.aboutBannerSubtitle || ''}
                      onChange={(e) => updatePageField('aboutBannerSubtitle', e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>Company Overview â€” Paragraph 1</label>
                    <textarea
                      rows="2"
                      value={pages.aboutBody1 || ''}
                      onChange={(e) => updatePageField('aboutBody1', e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>Company Overview â€” Paragraph 2</label>
                    <textarea
                      rows="2"
                      value={pages.aboutBody2 || ''}
                      onChange={(e) => updatePageField('aboutBody2', e.target.value)}
                    />
                  </div>

                  <div className="field-row">
                    <div className="field">
                      <label>Our Mission</label>
                      <textarea
                        rows="2"
                        value={pages.missionText || ''}
                        onChange={(e) => updatePageField('missionText', e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label>Our Standards</label>
                      <textarea
                        rows="2"
                        value={pages.standardsText || ''}
                        onChange={(e) => updatePageField('standardsText', e.target.value)}
                      />
                    </div>
                  </div>
                </section>

                {/* Frequently Asked Questions */}
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">CLIENT HELP &amp; FAQS</p>
                      <h2>Frequently Asked Questions ({(pages.faqs || []).length})</h2>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" className="button button-quiet" onClick={addFaqItem}>
                        + Add FAQ
                      </button>
                      <button type="submit" className="button button-primary" disabled={saving}>
                        {saving ? 'Publishing...' : 'Publish All Page Content'}
                      </button>
                    </div>
                  </div>

                  <div className="services-editor-grid">
                    {(pages.faqs || []).map((faq, idx) => (
                      <div className="service-editor-card" key={faq.id || idx}>
                        <div className="panel-heading" style={{ marginBottom: '0.65rem' }}>
                          <strong style={{ color: 'var(--color-navy)' }}>FAQ #{idx + 1}</strong>
                          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                            <label className="checkbox-label">
                              <input
                                type="checkbox"
                                checked={faq.active !== false}
                                onChange={(e) => updateFaqItem(idx, 'active', e.target.checked)}
                              />
                              Visible
                            </label>
                            <button
                              type="button"
                              className="button button-danger"
                              style={{ minHeight: '30px', padding: '0.2rem 0.55rem' }}
                              onClick={() => removeFaqItem(idx)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="field">
                          <label>Question</label>
                          <input
                            type="text"
                            placeholder="e.g. What is the turnaround time for flyers?"
                            value={faq.question}
                            onChange={(e) => updateFaqItem(idx, 'question', e.target.value)}
                          />
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Answer</label>
                          <textarea
                            rows="2"
                            placeholder="Provide a clear, helpful answer..."
                            value={faq.answer}
                            onChange={(e) => updateFaqItem(idx, 'answer', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </form>
            )}

            {/* ==============================================================
                TAB 4: MEDIA LIBRARY (Upload, Preview, Copy URL & Delete)
               ============================================================== */}
            {activeTab === 'media' && (
              <div className="workspace-grid">
                <section className="panel editor-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">ASSET UPLOAD</p>
                      <h2>Upload Image or Document</h2>
                    </div>
                  </div>

                  <div className="field">
                    <label htmlFor="mTitle">Asset Title / Label</label>
                    <input
                      id="mTitle"
                      type="text"
                      placeholder="e.g. Company Profile Brochure or Event Poster"
                      value={mediaTitle}
                      onChange={(e) => setMediaTitle(e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="mFolder">Folder / Category</label>
                    <select id="mFolder" value={mediaFolder} onChange={(e) => setMediaFolder(e.target.value)}>
                      <option value="Portfolio">Portfolio &amp; Flyers</option>
                      <option value="Branding">Branding &amp; Logos</option>
                      <option value="Documents">Documents &amp; Brochures</option>
                      <option value="General">General Website Media</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="mFile">Select File from Computer (Auto-compressed WebP or PDF)</label>
                    <input
                      id="mFile"
                      type="file"
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      disabled={uploadingMedia}
                    />
                  </div>

                  <hr style={{ border: 0, borderTop: '1px solid var(--color-border-subtle)', margin: '1.25rem 0' }} />

                  <form onSubmit={handleSaveExternalMediaUrl}>
                    <div className="field">
                      <label htmlFor="mExtUrl">Or Save Hosted Image / Document URL</label>
                      <input
                        id="mExtUrl"
                        type="url"
                        placeholder="https://res.cloudinary.com/... or https://..."
                        value={mediaExternalUrl}
                        onChange={(e) => setMediaExternalUrl(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="button button-primary" disabled={uploadingMedia}>
                      {uploadingMedia ? 'Saving...' : 'Add URL to Media Library'}
                    </button>
                  </form>
                </section>

                <section className="project-list-section">
                  <div className="list-heading" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h2>
                      Central Media Library <span>({visibleMedia.length})</span>
                    </h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {['All', 'Portfolio', 'Branding', 'Documents', 'General'].map((f) => (
                        <button
                          key={f}
                          type="button"
                          className={`button ${mediaFilter === f ? 'button-primary' : 'button-quiet'}`}
                          style={{ minHeight: '32px', padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
                          onClick={() => setMediaFilter(f)}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {visibleMedia.length === 0 ? (
                    <div className="empty-state">
                      No assets in this folder yet. Upload an image or PDF on the left to generate a reusable link.
                    </div>
                  ) : (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                        gap: '1rem'
                      }}
                    >
                      {visibleMedia.map((asset) => (
                        <article className="project-item" key={asset.id} style={{ padding: '0.9rem' }}>
                          {asset.fileType === 'image' ? (
                            <img
                              src={asset.url}
                              alt={asset.title}
                              style={{
                                width: '100%',
                                height: '140px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                marginBottom: '0.65rem',
                                border: '1px solid var(--color-border-subtle)'
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                height: '140px',
                                borderRadius: '8px',
                                marginBottom: '0.65rem',
                                background: 'var(--color-surface-cool)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--color-navy)',
                                fontSize: '2rem'
                              }}
                            >
                              <i className="fas fa-file-pdf" />
                            </div>
                          )}
                          <h3 style={{ fontSize: '0.95rem', marginBottom: '0.35rem' }}>{asset.title}</h3>
                          <div className="badge-row" style={{ marginBottom: '0.65rem' }}>
                            <span className="pill">{asset.folder}</span>
                            {asset.sizeLabel && <span className="pill">{asset.sizeLabel}</span>}
                          </div>
                          <div className="project-actions">
                            <button
                              type="button"
                              className="button button-quiet"
                              onClick={() => copyMediaUrl(asset.url)}
                            >
                              Copy URL
                            </button>
                            <button
                              type="button"
                              className="button button-danger"
                              onClick={() => handleDeleteMedia(asset)}
                            >
                              Delete
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* ==============================================================
                TAB 5: PORTFOLIO & WORK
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
                        <label htmlFor="wClient">Client / Organization</label>
                        <input
                          id="wClient"
                          type="text"
                          value={workForm.client}
                          onChange={(e) => setWorkForm({ ...workForm, client: e.target.value })}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="wDate">Completion Date</label>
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
                      <label htmlFor="wImage">Cover Image URL (Paste from Media Library or HTTPS)</label>
                      <input
                        id="wImage"
                        type="text"
                        placeholder="https://... or data:image/webp..."
                        value={workForm.image}
                        onChange={(e) => setWorkForm({ ...workForm, image: e.target.value })}
                      />
                    </div>

                    <div className="field">
                      <label>Project Gallery Images (Optional — Multi-Image Lightbox)</label>
                      {(workForm.gallery || []).map((slide, gIdx) => (
                        <div
                          key={gIdx}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1.3fr 1fr auto',
                            gap: '0.45rem',
                            marginBottom: '0.45rem',
                            alignItems: 'center'
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Image URL (paste from Media Library)"
                            value={slide.src}
                            onChange={(e) => updateGallerySlide(gIdx, 'src', e.target.value)}
                          />
                          <input
                            type="text"
                            placeholder="Caption (e.g. Flyer Front)"
                            value={slide.title}
                            onChange={(e) => updateGallerySlide(gIdx, 'title', e.target.value)}
                          />
                          <button
                            type="button"
                            className="button button-danger"
                            onClick={() => removeGallerySlide(gIdx)}
                            title="Remove gallery image"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="button button-quiet"
                        style={{ minHeight: '34px', fontSize: '0.8rem' }}
                        onClick={addGallerySlide}
                      >
                        + Add Gallery Image
                      </button>
                    </div>

                    <div className="field">
                      <label htmlFor="wDesc">
                        Full Description <span>*</span>
                      </label>
                      <textarea
                        id="wDesc"
                        rows="3"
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

                    <div className="checkbox-row">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={workForm.featured}
                          onChange={(e) => setWorkForm({ ...workForm, featured: e.target.checked })}
                        />
                        Featured Project
                      </label>
                    </div>

                    <div className="form-actions">
                      <button className="button button-primary" type="submit" disabled={saving}>
                        {saving ? 'Saving...' : workForm.id ? 'Update Entry' : 'Publish Entry'}
                      </button>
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
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ==============================================================
                TAB 6: INQUIRIES
               ============================================================== */}
            {activeTab === 'inquiries' && (
              <section className="panel">
                <div className="panel-heading" style={{ flexWrap: 'wrap' }}>
                  <div>
                    <p className="eyebrow">CLIENT LEAD DESK</p>
                    <h2>Quote Requests &amp; Contact Submissions ({visibleInquiries.length})</h2>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {['all', 'new', 'quoted', 'completed', 'archived'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`button ${inquiryFilter === st ? 'button-primary' : 'button-quiet'}`}
                        style={{ minHeight: '34px', padding: '0.35rem 0.7rem', fontSize: '0.78rem', textTransform: 'capitalize' }}
                        onClick={() => setInquiryFilter(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {visibleInquiries.length === 0 ? (
                  <div className="empty-state">No customer inquiries in this view yet.</div>
                ) : (
                  <div className="project-list">
                    {visibleInquiries.map((inq) => {
                      const reply = getReplyHref(inq);
                      return (
                        <article
                          className={`project-item ${inq.status === 'new' ? 'is-draft' : ''}`}
                          key={inq.id}
                        >
                          <div className="project-item-head">
                            <div>
                              <h3>{inq.name}</h3>
                              <div className="badge-row">
                                <span
                                  className={`pill ${
                                    inq.status === 'new'
                                      ? 'draft'
                                      : inq.status === 'completed'
                                      ? 'published'
                                      : 'featured'
                                  }`}
                                >
                                  {inq.status}
                                </span>
                                <span className="pill">{inq.service}</span>
                                <span className="pill">{inq.contact}</span>
                              </div>
                            </div>
                            <div className="project-actions" style={{ flexWrap: 'wrap' }}>
                              <a href={reply.href} target="_blank" rel="noopener noreferrer" className="button button-primary">
                                <i className={reply.icon} /> {reply.label}
                              </a>
                              <select
                                aria-label="Update inquiry status"
                                value={inq.status}
                                onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                                style={{ width: 'auto', minHeight: '32px', padding: '0.25rem 0.55rem', fontSize: '0.78rem' }}
                              >
                                <option value="new">New</option>
                                <option value="quoted">Quoted</option>
                                <option value="completed">Completed</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button type="button" className="button button-danger" onClick={() => handleDeleteInquiry(inq)}>
                                Delete
                              </button>
                            </div>
                          </div>
                          <p style={{ marginTop: '0.75rem', whiteSpace: 'pre-wrap' }}>{inq.message}</p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* ==============================================================
                TAB 7: TESTIMONIALS
               ============================================================== */}
            {activeTab === 'testimonials' && (
              <div className="workspace-grid">
                <section className="panel editor-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">SOCIAL PROOF</p>
                      <h2>{testimonialForm.id ? 'Edit Client Review' : 'Add Client Testimonial'}</h2>
                    </div>
                  </div>

                  <form onSubmit={handleSaveTestimonial}>
                    <div className="field">
                      <label htmlFor="tName">
                        Client Name <span>*</span>
                      </label>
                      <input
                        id="tName"
                        type="text"
                        value={testimonialForm.clientName}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, clientName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="tOrg">Organization / Role</label>
                        <input
                          id="tOrg"
                          type="text"
                          value={testimonialForm.organization}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, organization: e.target.value })}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="tService">Service Delivered</label>
                        <select
                          id="tService"
                          value={testimonialForm.serviceCategory}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, serviceCategory: e.target.value })}
                        >
                          <option>Printing &amp; Document Services</option>
                          <option>Graphic Design &amp; Branding</option>
                          <option>Web &amp; Software Solutions</option>
                          <option>Business &amp; Admin Services</option>
                        </select>
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="tQuote">
                        Client Review / Quote <span>*</span>
                      </label>
                      <textarea
                        id="tQuote"
                        rows="4"
                        value={testimonialForm.quote}
                        onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                        required
                      />
                    </div>

                    <div className="checkbox-row">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={testimonialForm.approved !== false}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, approved: e.target.checked })}
                        />
                        Approved (Show on /about)
                      </label>
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="button button-primary" disabled={saving}>
                        {saving ? 'Saving...' : testimonialForm.id ? 'Update Review' : 'Save Review'}
                      </button>
                    </div>
                  </form>
                </section>

                <section className="project-list-section">
                  <div className="list-heading">
                    <h2>
                      Client Testimonials <span>({testimonials.length})</span>
                    </h2>
                  </div>

                  <div className="project-list">
                    {testimonials.map((t) => (
                      <article className={`project-item ${t.approved === false ? 'is-draft' : ''}`} key={t.id}>
                        <div className="project-item-head">
                          <div>
                            <h3>{t.clientName}</h3>
                            <div className="badge-row">
                              <span className={`pill ${t.approved === false ? 'draft' : 'published'}`}>
                                {t.approved === false ? 'Hidden' : 'Approved'}
                              </span>
                              {t.organization && <span className="pill">{t.organization}</span>}
                            </div>
                          </div>
                          <div className="project-actions">
                            <button type="button" className="button button-quiet" onClick={() => toggleTestimonialApproved(t)}>
                              {t.approved === false ? 'Approve' : 'Hide'}
                            </button>
                            <button type="button" className="button button-quiet" onClick={() => setTestimonialForm(t)}>
                              Edit
                            </button>
                            <button type="button" className="button button-danger" onClick={() => handleDeleteTestimonial(t)}>
                              Delete
                            </button>
                          </div>
                        </div>
                        <p>&ldquo;{t.quote}&rdquo;</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ==============================================================
                TAB 8: WEBSITE SETTINGS (Contact, Hours, Socials, SEO & Branding)
               ============================================================== */}
            {activeTab === 'settings' && (
              <form onSubmit={handleSaveSettings}>
                <section className="panel" style={{ marginBottom: '1.5rem' }}>
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">BRANDING &amp; IDENTITY</p>
                      <h2>Business Identity, Contact &amp; Hours</h2>
                    </div>
                  </div>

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

                  <div className="field-row">
                    <div className="field">
                      <label>Service Cities / Locations</label>
                      <input
                        type="text"
                        value={settings.locations}
                        onChange={(e) => setSettings({ ...settings, locations: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Primary Brand Accent Color (Hex)</label>
                      <input
                        type="text"
                        value={settings.accentColor || '#0f2544'}
                        onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                      />
                    </div>
                  </div>
                </section>

                <section className="panel" style={{ marginBottom: '1.5rem' }}>
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">SOCIAL CHANNELS</p>
                      <h2>Social Media &amp; Profile Links</h2>
                    </div>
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

                  <div className="field">
                    <label>GitHub / Portfolio Repo URL</label>
                    <input
                      type="url"
                      value={settings.githubUrl}
                      onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
                    />
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">SEARCH ENGINE OPTIMIZATION</p>
                      <h2>SEO Title, Meta Description &amp; Social Share Banner</h2>
                    </div>
                  </div>

                  <div className="field">
                    <label>Default Browser / Google Search Title</label>
                    <input
                      type="text"
                      value={settings.seoTitle || ''}
                      onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                    />
                  </div>

                  <div className="field">
                    <label>Meta Description (150â€“160 characters recommended)</label>
                    <textarea
                      rows="2"
                      value={settings.seoDescription || ''}
                      onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                    />
                  </div>

                                    <div className="field-row">
                    <div className="field">
                      <label>SEO Keywords (comma-separated)</label>
                      <input
                        type="text"
                        value={settings.seoKeywords || ''}
                        onChange={(e) => setSettings({ ...settings, seoKeywords: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Open Graph Social Preview Image URL</label>
                      <input
                        type="text"
                        value={settings.ogImageUrl || ''}
                        onChange={(e) => setSettings({ ...settings, ogImageUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <hr style={{ border: 0, borderTop: '1px solid var(--color-border-subtle)', margin: '1.35rem 0' }} />
                  <h3 style={{ marginBottom: '0.35rem', color: 'var(--color-navy)' }}>Per-Page SEO Metadata</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-charcoal-muted)', marginBottom: '1rem' }}>
                    Customize search titles and social link descriptions for each public page.
                  </p>

                  {[
                    { path: '/', label: 'Home Page (/)' },
                    { path: '/services', label: 'Services & Pricing (/services)' },
                    { path: '/work', label: 'Selected Work (/work)' },
                    { path: '/about', label: 'About Us (/about)' },
                    { path: '/contact', label: 'Contact & Quote Desk (/contact)' }
                  ].map((rt) => {
                    const currentRouteSeo = settings.pageSeo?.[rt.path] || { title: '', description: '', ogImage: '' };
                    const updateRouteSeo = (field, val) => {
                      setSettings({
                        ...settings,
                        pageSeo: {
                          ...(settings.pageSeo || {}),
                          [rt.path]: { ...currentRouteSeo, [field]: val }
                        }
                      });
                    };
                    return (
                      <div className="service-editor-card" key={rt.path} style={{ marginBottom: '0.9rem' }}>
                        <strong style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--color-navy)' }}>
                          {rt.label}
                        </strong>
                        <div className="field-row">
                          <div className="field" style={{ marginBottom: '0.5rem' }}>
                            <label>Page SEO Title</label>
                            <input
                              type="text"
                              value={currentRouteSeo.title || ''}
                              onChange={(e) => updateRouteSeo('title', e.target.value)}
                            />
                          </div>
                          <div className="field" style={{ marginBottom: '0.5rem' }}>
                            <label>Social Preview Image URL (Optional)</label>
                            <input
                              type="text"
                              value={currentRouteSeo.ogImage || ''}
                              onChange={(e) => updateRouteSeo('ogImage', e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="field" style={{ marginBottom: 0 }}>
                          <label>Meta Description</label>
                          <input
                            type="text"
                            value={currentRouteSeo.description || ''}
                            onChange={(e) => updateRouteSeo('description', e.target.value)}
                          />
                        </div>
                      </div>
                    );
                  })}

                  <button type="submit" className="button button-primary" disabled={saving}>
                    {saving ? 'Saving Settings...' : 'Save Website Settings & SEO'}
                  </button>
                </section>
              </form>
            )}
          </>
        )}
      </main>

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
              <button type="button" className="button button-primary" onClick={() => handleSaveWork(null, 'published')}>
                Approve &amp; Publish Live
              </button>
              <button type="button" className="button button-quiet" onClick={() => handleSaveWork(null, 'draft')}>
                Keep as Draft
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}