// api/site.js
import { randomUUID } from 'node:crypto';
import { servicePillars as defaultPillars } from '../src/data/services.js';

const SITE_KEY = 'edmedia_site_config';

export const DEFAULT_SETTINGS = {
  businessName: 'ED MEDIA PRO',
  tagline: 'Quality Our Priority',
  phoneDisplay: '+260 762 062 641 / +260 775 948 814',
  whatsappNumber: '260775948814',
  email: 'edmediapro7@gmail.com',
  locations: 'Mansa – Chembe Road, Mansa (On-Site) | Nationwide Online (Design & Software)',
  hours: 'Mon – Fri: 08:00 – 18:00 CAT',
  linkedinUrl: 'https://www.linkedin.com/in/edward-jr-kasongo-b0a852259',
  instagramUrl: 'https://www.instagram.com/edwardjrkasongo',
  githubUrl: 'https://github.com/AstroTechZM',
  seoTitle: 'ED MEDIA PRO | Printing, Graphic Design & Custom Software in Zambia',
  seoDescription:
    'Commercial printing, document services, graphic design, and custom web & mobile software under one roof in Mansa, Kabwe & Lusaka, Zambia.',
  seoKeywords: 'ED MEDIA PRO, printing Zambia, graphic design Mansa, software development Kabwe, Lusaka web design',
  ogImageUrl: 'https://edmediapro.vercel.app/og-banner.png',
    accentColor: '#0f2544',
  pageSeo: {
    '/': {
      title: 'ED MEDIA PRO | Print, Design & Software in Zambia',
      description:
        'Commercial printing, branding & graphic design, and custom web & software systems under one roof in Mansa, Kabwe & Lusaka, Zambia.',
      ogImage: 'https://edmediapro.vercel.app/og-banner.png'
    },
    '/services': {
      title: 'Services & Pricing | ED MEDIA PRO Zambia',
      description:
        'Same-day printing, document services, graphic design packages, and custom software development with transparent turnaround times.',
      ogImage: 'https://edmediapro.vercel.app/og-banner.png'
    },
    '/work': {
      title: 'Selected Work & Case Studies | ED MEDIA PRO',
      description:
        'Explore completed print runs, brand campaigns, and full-stack software systems built by ED MEDIA PRO across Zambia.',
      ogImage: 'https://edmediapro.vercel.app/og-banner.png'
    },
    '/about': {
      title: 'About Us & Capabilities | ED MEDIA PRO',
      description:
        'Learn how ED MEDIA PRO combines software engineering, visual storytelling, and confidential document services under one roof.',
      ogImage: 'https://edmediapro.vercel.app/og-banner.png'
    },
    '/contact': {
      title: 'Request a Quote or Order via WhatsApp | ED MEDIA PRO',
      description:
        'Send your print files, design brief, or software project requirements online or directly on WhatsApp (+260 775 948 814).',
      ogImage: 'https://edmediapro.vercel.app/og-banner.png'
    }
  }
};

export const DEFAULT_PAGES = {
  announcementEnabled: false,
  announcementText: 'Same-day document printing & WhatsApp ordering available Monâ€“Sat (08:00â€“18:00 CAT).',
  announcementLinkText: 'Order on WhatsApp',
  announcementLinkUrl: '/contact',
  heroEyebrow: 'Print  â€”  Design  â€”  Software',
  heroHeadline: 'Print, design & software for the businesses Zambia is building.',
  heroSubline:
    'From a same-day print job to a custom business system, ED MEDIA PRO handles printing, branding and software under one roof â€” serving organizations in Mansa, Kabwe, Lusaka and clients worldwide.',
  heroPrimaryCta: 'Explore Services',
  heroSecondaryCta: 'Request a Quote',
  aboutEyebrow: 'About Us',
  aboutBannerTitle: 'Engineering Logic Meets Creative Design',
  aboutBannerSubtitle:
    'How ED MEDIA PRO combines reliable software engineering, brand storytelling, and everyday document services for Zambian businesses and institutions.',
  aboutHeading: 'Built for Practical, Real-World Impact',
  aboutBody1:
    'ED MEDIA PRO is a multidisciplinary digital studio, software engineering practice, and document service centre serving businesses, schools, churches, authors, and individuals across Zambia.',
  aboutBody2:
    'Instead of splitting your brand across separate printers, designers, and developers, ED MEDIA PRO delivers cohesive print, visual, and digital systems under one roof.',
  missionText:
    'To equip organizations and everyday clients with fast document services, standout visuals, and dependable digital tools.',
  standardsText:
    'Strict confidentiality, clear timelines, and clean engineering built for long-term reliability.',
  faqs: [
    {
      id: 'faq-1',
      question: 'How do I send documents for printing or design?',
      answer:
        'Send your PDF, Word, or design brief directly via WhatsApp (+260 775 948 814), email edmediapro7@gmail.com, or submit a request on our Contact page.',
      active: true
    },
    {
      id: 'faq-2',
      question: 'Are confidential documents like bank statements and legal contracts kept private?',
      answer:
        'Yes. All bank statements, academic records, legal contracts, and corporate rosters are processed discreetly with strict confidentiality.',
      active: true
    },
    {
      id: 'faq-3',
      question: 'Do you work with clients outside Mansa and Kabwe?',
      answer:
        'Yes. Print orders can be dispatched via courier nationwide across Zambia, while graphic design, websites, and custom software are delivered remotely worldwide.',
      active: true
    }
  ]
};

function hasPersistentStorage() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

function isAuthorized(req) {
  const expected = process.env.ADMIN_SECRET_TOKEN;
  if (!expected) return false;
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const customHeader = String(req.headers['x-admin-token'] || '').trim();
  return bearer === expected || customHeader === expected;
}

async function readSiteConfig() {
  if (!hasPersistentStorage()) return {};
  const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/get/${encodeURIComponent(SITE_KEY)}`, {
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` }
  });
  if (!response.ok) return {};
  const data = await response.json();
  if (!data?.result) return {};
  let parsed = data.result;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
      if (typeof parsed === 'string') parsed = JSON.parse(parsed);
    } catch {
      return {};
    }
  }
  return parsed && typeof parsed === 'object' ? parsed : {};
}

async function writeSiteConfig(config) {
  const base = process.env.KV_REST_API_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/set/${encodeURIComponent(SITE_KEY)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(JSON.stringify(config))
  });
  if (!response.ok) throw new Error('Failed to save website configuration.');
}

function mergeServices(storedServices) {
  if (!Array.isArray(storedServices) || storedServices.length === 0) {
    return defaultPillars.map((p, idx) => ({
      active: true,
      pricingNote: 'Custom Quote',
      sortOrder: idx + 1,
      ...p
    }));
  }
  return storedServices
    .map((s, idx) => ({
      active: s.active !== false,
      pricingNote: s.pricingNote || 'Custom Quote',
      sortOrder: Number(s.sortOrder) || idx + 1,
      ...s
    }))
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));
}

function mergePages(storedPages) {
  const merged = { ...DEFAULT_PAGES, ...(storedPages || {}) };
  merged.faqs = Array.isArray(storedPages?.faqs) ? storedPages.faqs : DEFAULT_PAGES.faqs;
  return merged;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    try {
      const stored = await readSiteConfig();
      const authed = isAuthorized(req);
      const allServices = mergeServices(stored.services);
      const allTestimonials = Array.isArray(stored.testimonials) ? stored.testimonials : [];
      const pages = mergePages(stored.pages);
      const media = Array.isArray(stored.media) ? stored.media : [];

      return res.status(200).json({
        services: authed ? allServices : allServices.filter((s) => s.active !== false),
        testimonials: authed ? allTestimonials : allTestimonials.filter((t) => t.approved !== false),
        pages: authed
          ? pages
          : { ...pages, faqs: (pages.faqs || []).filter((f) => f.active !== false) },
        media: authed ? media : [],
        settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
        auditLogs: authed ? (Array.isArray(stored.auditLogs) ? stored.auditLogs : []) : [],
        persistentStorage: hasPersistentStorage(),
        cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET)
      });
    } catch (error) {
      console.error('Site GET error:', error);
      return res.status(500).json({ error: 'Failed to load website settings.' });
    }
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ error: 'Invalid or missing ADMIN_SECRET_TOKEN.' });
  }
  if (!hasPersistentStorage()) {
    return res.status(503).json({ error: 'Persistent Redis storage is not configured.' });
  }

  // POST: Add media item (Cloudinary URL or direct file data URL / external asset)
  if (req.method === 'POST') {
    try {
      const body = req.body || {};
      const title = String(body.title || 'Untitled Asset').trim().slice(0, 120);
      const url = String(body.url || '').trim();
      const fileType = String(body.fileType || 'image').trim().slice(0, 40);
      const folder = String(body.folder || 'General').trim().slice(0, 50);
      const sizeLabel = String(body.sizeLabel || '').trim().slice(0, 30);

      if (!url) {
        return res.status(400).json({ error: 'Media URL or uploaded file data is required.' });
      }
      if (url.length > 900000) {
        return res.status(413).json({
          error: 'File exceeds 650 KB direct storage limit. Compress image or configure Cloudinary.'
        });
      }

      const current = await readSiteConfig();
      const existingMedia = Array.isArray(current.media) ? current.media : [];
      const logs = Array.isArray(current.auditLogs) ? current.auditLogs : [];

      const newAsset = {
        id: `media-${randomUUID()}`,
        title,
        url,
        fileType,
        folder,
        sizeLabel,
        createdAt: new Date().toISOString()
      };

      const nextMedia = [newAsset, ...existingMedia].slice(0, 80);
      const updatedLogs = [
        {
          id: randomUUID(),
          action: 'Uploaded Media',
          detail: `${title} (${folder})`,
          timestamp: new Date().toISOString()
        },
        ...logs
      ].slice(0, 30);

      await writeSiteConfig({ ...current, media: nextMedia, auditLogs: updatedLogs });
      return res.status(201).json({ asset: newAsset, media: nextMedia, auditLogs: updatedLogs });
    } catch (error) {
      console.error('Media POST error:', error);
      return res.status(500).json({ error: 'Failed to save media asset.' });
    }
  }

  // DELETE: Remove media item
  if (req.method === 'DELETE') {
    try {
      const id = String(req.query?.id || req.body?.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Media id is required.' });

      const current = await readSiteConfig();
      const existingMedia = Array.isArray(current.media) ? current.media : [];
      const nextMedia = existingMedia.filter((m) => m.id !== id);
      await writeSiteConfig({ ...current, media: nextMedia });

      return res.status(200).json({ media: nextMedia });
    } catch (error) {
      console.error('Media DELETE error:', error);
      return res.status(500).json({ error: 'Failed to delete media asset.' });
    }
  }

  // PUT: Update Services, Pages/FAQs/Announcements, Testimonials, or Website Settings
  if (req.method === 'PUT') {
    try {
      const body = req.body || {};
      const current = await readSiteConfig();
      const logs = Array.isArray(current.auditLogs) ? current.auditLogs : [];

      let nextServices = mergeServices(current.services);
      let nextTestimonials = Array.isArray(current.testimonials) ? current.testimonials : [];
      let nextPages = mergePages(current.pages);
      let nextSettings = { ...DEFAULT_SETTINGS, ...(current.settings || {}) };
      let logAction = 'Updated Site Config';
      let logDetail = 'Saved configuration';

      if (Array.isArray(body.services)) {
        nextServices = body.services.slice(0, 15).map((srv, idx) => ({
          id: String(srv.id || `service-${idx + 1}`).trim(),
          badge: String(srv.badge || 'ED MEDIA PRO').trim().slice(0, 60),
          title: String(srv.title || '').trim().slice(0, 120),
          icon: String(srv.icon || 'fas fa-briefcase').trim().slice(0, 50),
          summary: String(srv.summary || '').trim().slice(0, 600),
          turnaround: String(srv.turnaround || '24 â€“ 48 Hrs').trim().slice(0, 50),
          pricingNote: String(srv.pricingNote || '').trim().slice(0, 120),
          ctaText: String(srv.ctaText || 'Request a Quote').trim().slice(0, 60),
          quoteCategory: String(srv.quoteCategory || srv.title || 'General Inquiry').trim().slice(0, 80),
          active: srv.active !== false,
          sortOrder: idx + 1,
          items: Array.isArray(srv.items)
            ? srv.items
                .filter((i) => String(i?.name || '').trim())
                .slice(0, 20)
                .map((i) => ({
                  name: String(i.name).trim().slice(0, 100),
                  detail: String(i.detail || '').trim().slice(0, 200),
                  price: String(i.price || '').trim().slice(0, 60)
                }))
            : []
        }));
        logAction = 'Updated Services';
        logDetail = `${nextServices.length} service pillars saved`;
      }

      if (body.pages && typeof body.pages === 'object') {
        const incomingFaqs = Array.isArray(body.pages.faqs) ? body.pages.faqs : nextPages.faqs;
        nextPages = {
          ...nextPages,
          announcementEnabled: Boolean(body.pages.announcementEnabled),
          announcementText: String(body.pages.announcementText || '').trim().slice(0, 240),
          announcementLinkText: String(body.pages.announcementLinkText || '').trim().slice(0, 50),
          announcementLinkUrl: String(body.pages.announcementLinkUrl || '/contact').trim().slice(0, 160),
          heroEyebrow: String(body.pages.heroEyebrow || nextPages.heroEyebrow).trim().slice(0, 80),
          heroHeadline: String(body.pages.heroHeadline || nextPages.heroHeadline).trim().slice(0, 180),
          heroSubline: String(body.pages.heroSubline || nextPages.heroSubline).trim().slice(0, 500),
          heroPrimaryCta: String(body.pages.heroPrimaryCta || nextPages.heroPrimaryCta).trim().slice(0, 40),
          heroSecondaryCta: String(body.pages.heroSecondaryCta || nextPages.heroSecondaryCta).trim().slice(0, 40),
          aboutEyebrow: String(body.pages.aboutEyebrow || nextPages.aboutEyebrow).trim().slice(0, 80),
          aboutBannerTitle: String(body.pages.aboutBannerTitle || nextPages.aboutBannerTitle).trim().slice(0, 140),
          aboutBannerSubtitle: String(body.pages.aboutBannerSubtitle || nextPages.aboutBannerSubtitle).trim().slice(0, 320),
          aboutHeading: String(body.pages.aboutHeading || nextPages.aboutHeading).trim().slice(0, 140),
          aboutBody1: String(body.pages.aboutBody1 || nextPages.aboutBody1).trim().slice(0, 600),
          aboutBody2: String(body.pages.aboutBody2 || nextPages.aboutBody2).trim().slice(0, 600),
          missionText: String(body.pages.missionText || nextPages.missionText).trim().slice(0, 350),
          standardsText: String(body.pages.standardsText || nextPages.standardsText).trim().slice(0, 350),
          faqs: incomingFaqs
            .filter((f) => String(f?.question || '').trim() && String(f?.answer || '').trim())
            .slice(0, 25)
            .map((f, idx) => ({
              id: String(f.id || `faq-${idx + 1}`).trim(),
              question: String(f.question).trim().slice(0, 200),
              answer: String(f.answer).trim().slice(0, 800),
              active: f.active !== false
            }))
        };
        logAction = 'Updated Pages & Content';
        logDetail = `Homepage, About, ${nextPages.faqs.length} FAQs & Announcement`;
      }

      if (Array.isArray(body.testimonials)) {
        nextTestimonials = body.testimonials
          .filter((t) => String(t?.clientName || '').trim() && String(t?.quote || '').trim())
          .slice(0, 40)
          .map((t) => ({
            id: String(t.id || `test-${randomUUID()}`).trim(),
            clientName: String(t.clientName).trim().slice(0, 100),
            organization: String(t.organization || '').trim().slice(0, 120),
            serviceCategory: String(t.serviceCategory || 'ED MEDIA PRO').trim().slice(0, 80),
            quote: String(t.quote).trim().slice(0, 800),
            rating: Math.max(1, Math.min(5, Number(t.rating) || 5)),
            approved: t.approved !== false,
            featured: Boolean(t.featured),
            createdAt: t.createdAt || new Date().toISOString()
          }));
        logAction = 'Updated Testimonials';
        logDetail = `${nextTestimonials.length} client reviews saved`;
      }

      if (body.settings && typeof body.settings === 'object') {
        nextSettings = {
          ...nextSettings,
          businessName: String(body.settings.businessName || nextSettings.businessName).trim().slice(0, 80),
          tagline: String(body.settings.tagline || nextSettings.tagline).trim().slice(0, 80),
          phoneDisplay: String(body.settings.phoneDisplay || nextSettings.phoneDisplay).trim().slice(0, 40),
          whatsappNumber: String(body.settings.whatsappNumber || nextSettings.whatsappNumber)
            .replace(/[^\d]/g, '')
            .slice(0, 20),
          email: String(body.settings.email || nextSettings.email).trim().slice(0, 100),
          locations: String(body.settings.locations || nextSettings.locations).trim().slice(0, 120),
          hours: String(body.settings.hours || nextSettings.hours).trim().slice(0, 100),
          linkedinUrl: String(body.settings.linkedinUrl || nextSettings.linkedinUrl).trim().slice(0, 200),
          instagramUrl: String(body.settings.instagramUrl || nextSettings.instagramUrl).trim().slice(0, 200),
          githubUrl: String(body.settings.githubUrl || nextSettings.githubUrl).trim().slice(0, 200),
          seoTitle: String(body.settings.seoTitle || nextSettings.seoTitle).trim().slice(0, 140),
          seoDescription: String(body.settings.seoDescription || nextSettings.seoDescription).trim().slice(0, 320),
          seoKeywords: String(body.settings.seoKeywords || nextSettings.seoKeywords).trim().slice(0, 260),
          ogImageUrl: String(body.settings.ogImageUrl || nextSettings.ogImageUrl).trim().slice(0, 260),
                    accentColor: String(body.settings.accentColor || nextSettings.accentColor).trim().slice(0, 20),
          pageSeo:
            body.settings.pageSeo && typeof body.settings.pageSeo === 'object'
              ? Object.fromEntries(
                  ['/', '/services', '/work', '/about', '/contact'].map((route) => {
                    const entry = body.settings.pageSeo[route] || {};
                    const fallback = DEFAULT_SETTINGS.pageSeo[route] || {};
                    return [
                      route,
                      {
                        title: String(entry.title || fallback.title || '').trim().slice(0, 140),
                        description: String(entry.description || fallback.description || '').trim().slice(0, 320),
                        ogImage: String(entry.ogImage || fallback.ogImage || '').trim().slice(0, 260)
                      }
                    ];
                  })
                )
              : nextSettings.pageSeo || DEFAULT_SETTINGS.pageSeo
        };
        logAction = 'Updated Settings & SEO';
        logDetail = `${nextSettings.businessName}  â€”  ${nextSettings.locations}`;
      }

      const updatedLogs = [
        { id: randomUUID(), action: logAction, detail: logDetail, timestamp: new Date().toISOString() },
        ...logs
      ].slice(0, 30);

      await writeSiteConfig({
        ...current,
        services: nextServices,
        pages: nextPages,
        testimonials: nextTestimonials,
        settings: nextSettings,
        auditLogs: updatedLogs
      });

      return res.status(200).json({
        services: nextServices,
        pages: nextPages,
        testimonials: nextTestimonials,
        settings: nextSettings,
        auditLogs: updatedLogs
      });
    } catch (error) {
      console.error('Site PUT error:', error);
      return res.status(500).json({ error: 'Failed to update site configuration.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed.' });
}