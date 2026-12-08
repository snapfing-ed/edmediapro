// api/site.js
import { randomUUID } from 'node:crypto';
import { servicePillars as defaultPillars } from '../src/data/services.js';

const SITE_KEY = 'edmedia_site_config';

export const DEFAULT_SETTINGS = {
  businessName: 'ED MEDIA PRO',
  tagline: 'Quality Our Priority',
  phoneDisplay: '+260 775 948 814',
  whatsappNumber: '260775948814',
  email: 'edmediapro7@gmail.com',
  locations: 'Mansa, Kabwe & Lusaka, Zambia',
  hours: 'Mon – Sat: 08:00 – 18:00 CAT',
  heroHeadline: 'Print, design & software for the businesses Zambia is building.',
  heroSubline:
    'From a same-day print job to a custom business system, ED MEDIA PRO handles printing, branding and software under one roof — serving organizations in Mansa, Kabwe, Lusaka and clients worldwide.',
  linkedinUrl: 'https://www.linkedin.com/in/edward-jr-kasongo-b0a852259',
  instagramUrl: 'https://www.instagram.com/edwardjrkasongo',
  githubUrl: 'https://github.com/AstroTechZM'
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
    return defaultPillars.map((p) => ({ ...p, active: true }));
  }
  return storedServices.map((s) => ({
    active: s.active !== false,
    ...s
  }));
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');

  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method === 'GET') {
    try {
      const stored = await readSiteConfig();
      const authed = isAuthorized(req);
      const allServices = mergeServices(stored.services);
      const allTestimonials = Array.isArray(stored.testimonials) ? stored.testimonials : [];

      return res.status(200).json({
        services: authed ? allServices : allServices.filter((s) => s.active !== false),
        testimonials: authed ? allTestimonials : allTestimonials.filter((t) => t.approved !== false),
        settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
        auditLogs: authed ? (Array.isArray(stored.auditLogs) ? stored.auditLogs : []) : [],
        persistentStorage: hasPersistentStorage()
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

  if (req.method === 'PUT') {
    try {
      const body = req.body || {};
      const current = await readSiteConfig();
      const logs = Array.isArray(current.auditLogs) ? current.auditLogs : [];

      let nextServices = mergeServices(current.services);
      let nextTestimonials = Array.isArray(current.testimonials) ? current.testimonials : [];
      let nextSettings = { ...DEFAULT_SETTINGS, ...(current.settings || {}) };
      let logAction = 'Updated Site Config';
      let logDetail = 'Saved configuration';

      if (Array.isArray(body.services)) {
        nextServices = body.services.slice(0, 12).map((srv, idx) => ({
          id: String(srv.id || `service-${idx + 1}`).trim(),
          badge: String(srv.badge || 'ED MEDIA PRO').trim().slice(0, 60),
          title: String(srv.title || '').trim().slice(0, 120),
          icon: String(srv.icon || 'fas fa-briefcase').trim().slice(0, 50),
          summary: String(srv.summary || '').trim().slice(0, 600),
          turnaround: String(srv.turnaround || '24 – 48 Hrs').trim().slice(0, 50),
          pricingNote: String(srv.pricingNote || '').trim().slice(0, 120),
          ctaText: String(srv.ctaText || 'Request a Quote').trim().slice(0, 60),
          quoteCategory: String(srv.quoteCategory || srv.title || 'General Inquiry').trim().slice(0, 80),
          active: srv.active !== false,
          items: Array.isArray(srv.items)
            ? srv.items
                .filter((i) => String(i?.name || '').trim())
                .slice(0, 15)
                .map((i) => ({
                  name: String(i.name).trim().slice(0, 100),
                  detail: String(i.detail || '').trim().slice(0, 200)
                }))
            : []
        }));
        logAction = 'Updated Services';
        logDetail = `${nextServices.length} service pillars saved`;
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
          heroHeadline: String(body.settings.heroHeadline || nextSettings.heroHeadline).trim().slice(0, 180),
          heroSubline: String(body.settings.heroSubline || nextSettings.heroSubline).trim().slice(0, 500),
          linkedinUrl: String(body.settings.linkedinUrl || nextSettings.linkedinUrl).trim().slice(0, 200),
          instagramUrl: String(body.settings.instagramUrl || nextSettings.instagramUrl).trim().slice(0, 200),
          githubUrl: String(body.settings.githubUrl || nextSettings.githubUrl).trim().slice(0, 200)
        };
        logAction = 'Updated Settings';
        logDetail = `${nextSettings.businessName} · ${nextSettings.locations}`;
      }

      const updatedLogs = [
        { id: randomUUID(), action: logAction, detail: logDetail, timestamp: new Date().toISOString() },
        ...logs
      ].slice(0, 30);

      await writeSiteConfig({
        ...current,
        services: nextServices,
        testimonials: nextTestimonials,
        settings: nextSettings,
        auditLogs: updatedLogs
      });

      return res.status(200).json({
        services: nextServices,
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